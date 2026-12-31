"""Connection to ebusd, start-up checks and the paced reader.

The hub reads: it owns the one `EbusdClient`, which refuses every command that is not `info`, `find`, `read` or
the one register write of `writes.py` (sent by `writer.py`, never by the hub). It keeps one queue for all messages
and sends one request at a time, never closer together than the configured gap; the writer takes its requests
from the same pacing. A message is requested only while an enabled entity listens to it.
"""
from __future__ import annotations

import asyncio
import logging
import re
import time
from collections.abc import AsyncIterator, Callable, Iterable
from contextlib import asynccontextmanager
from dataclasses import dataclass, field, replace
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.util import dt as dt_util

from .const import (
    CONF_COUNTER_INTERVAL,
    CONF_CYCLIC_INTERVAL,
    CONF_REQUEST_GAP,
    CONNECTION_RETRY,
    DEFAULT_COUNTER_INTERVAL,
    DEFAULT_CYCLIC_INTERVAL,
    DEFAULT_REQUEST_GAP,
    FAILURES_BEFORE_UNKNOWN,
    NO_SIGNAL_PAUSE,
    PASSIVE_INTERVAL,
    PASSIVE_MAX_AGE,
    PROGRAM_INTERVAL,
    REFRESH_WAIT,
    RETRY_INTERVAL,
    SETTING_INTERVAL,
)
from .ebusd import (
    BusAddress,
    Definition,
    EbusdClient,
    EbusdConnectionError,
    EbusdError,
    EbusdInfo,
    EbusdNoData,
    EbusdNoSignal,
    EbusdNotFound,
    EbusdOutOfRange,
)
from .endpoints import SWITCH_AFTER_FAILURES
from .model import (BOILER_ADDRESSES, CONDITIONAL, MODULE_VERSIONS, ROOM_OR_MODULE, Device, Message, Mismatch, Model,
                    in_language, is_module, label_language_of, loaded_circuits, manager_status_listed, signed_values,
                    status_not_established, superseded)
from .programs import slot_time

_LOGGER = logging.getLogger(__name__)

type WeishauptConfigEntry = ConfigEntry[Hub]

# Order in which due messages are served: what is cheap and what is watched first. Passive messages (ebusd's
# cache), live values, then what an entity that sets a value shows (numbers and selects, then the slots of program
# days: within one class the shorter interval goes first), then everything else.
_PRIORITY = {"passive": 0, "cyclic": 1}
SETTING_PRIORITY = 2
OTHER_PRIORITY = 3
REFRESH_PRIORITY = -2  # asked by `homeassistant.update_entity`: the caller waits for the value
URGENT_PRIORITY = -1  # of an entity just enabled
ONCE_PRIORITY = 4  # read once for the panel: after everything an entity waits for
# The first pass after a set-up: every message an enabled entity listens to is read once from the device (`read
# -m 0`: ebusd, which may have stayed up, would otherwise answer from its own cache, with a value up to a day old for
# the programs). Until every one of them has been asked once, a message already read is asked again only when its
# last reading is older than this, so that live values are not left for the whole pass and do not hold it up.
REPEAT_DURING_FIRST_PASS = 900
FIRST_READ_FROM_DEVICE = True  # False: the behaviour of 0.3.0rc5 (first pass answered from ebusd's cache), for the bench


# `ka/Boiler1Power` and so on, and the addresses the boilers A to D answer at
_LOAD = re.compile(r"^(Boiler\d+)Power$")
_BOILER_STATUS = re.compile(r"^(?:ka|wcmsol)/Boiler([1-4])Status$")  # the manager, or the solar controller WCM-SOL
_BOILER_ADDRESS = {"1": "08", "2": "18", "3": "38", "4": "78"}


@dataclass
class Reading:
    values: tuple[str, ...]
    when: float  # time.time() the value is from; of a passive message, when it was last received
    read: float  # time.time() it was read, or published by the bridge


def shown_values(message: Message, values: tuple[str, ...]) -> tuple[str, ...]:
    """The values of a reading as kept: signed where the metadata says so (`signed_values`), and the start time of the
    legionella protection at midnight as 00:00: in quarters of an hour since midnight, it is the byte 00 there. ebusd
    answers it as in a program slot (`slot_time`). Not for every TTQ: elsewhere the byte 00 may be no value."""
    values = signed_values(message, values)
    return tuple(map(slot_time, values)) if message.name == "LegionellaStartTime" else values


@dataclass
class Statistics:
    """Counters for the diagnostics download."""

    bus_requests: int = 0
    cache_reads: int = 0
    failed: int = 0
    invalid_first_byte: int = 0
    no_signal: int = 0
    connection_lost: int = 0
    last_error: str | None = None
    invalid_by_message: dict[str, int] = field(default_factory=dict)


@dataclass
class ReadJob:
    """Reads asked from the panel for a menu, a device or the installation, followed until all are asked."""

    id: str
    keys: tuple[str, ...]
    started: float
    stopped: int = 0
    ended: float | None = None



# A Weishaupt automat alone on its bus (no system manager) broadcasts its status from the master address `f1`, and
# answers at the slave address `08` (evidence `wtc-ob-third-party-reads` of the definitions: a WTC-OB 35-B, and a
# boiler with the software 11.04). Nothing on such a bus addresses `08`, and ebusd scans a slave only once it has
# seen it or its own master (`03`): with a plain `--scanconfig` it never scans `08` and loads no file there.
LONE_AUTOMAT = ("f1", "08")
KROMSCHROEDER = "kromschroeder"
# answers of `scan ZZ` that say nothing answers at ZZ; any other error (no signal, ebusd started read-only, the
# command refused) says only that the scan could not be sent
NO_ANSWER = ("read timeout", "no answer", "nak received", "syn received")


def _ident_key(ident: str) -> str:
    """The ID of a scan answer as ebusd matches it with the second part of a file name (`W#` -> `w`)."""
    return "".join(ch for ch in ident.lower() if ch.isalnum())


def has_file(model: Model, address: str, ident: str, software: str, hardware: str) -> bool:
    """Whether the metadata has a file for this identification at this address (`08.w.ob.HW5103`: ID `w`,
    hardware 5103; `08.w.bc1.SW1104`: software 11.04). A Kromschroeder answer with no file is a software the
    definitions do not cover: there the scan is not what is missing."""
    for device in model.devices.values():
        for c in device.circuits:
            parts = c.file.split(".")
            if c.address != address or len(parts) < 3 or parts[1] != _ident_key(ident):
                continue
            if all(part[2:] == {"SW": software, "HW": hardware}[part[:2]]
                   for part in parts[3:] if part[:2] in ("SW", "HW")):
                return True
    return False


def scan_candidates(model: Model, info: EbusdInfo) -> tuple[list[str], dict[str, bool]]:
    """Where ebusd loaded no file of the metadata though a Weishaupt device may answer. Asked only when no device of
    the metadata is present.

    Returns the addresses named without asking (ebusd holds a Kromschroeder identification there that the metadata
    has a file for, and loaded none: a scan after its start-up), and the addresses to ask with `scan ZZ`, each with
    whether `info` alone points to a device there: an address of the metadata listed as a slave with no scan
    answer, or, with none of them listed at all, `08` when a master broadcasts from `f1` (`LONE_AUTOMAT`); with
    none of them listed and no master at `f1`, `08` is asked all the same. An address where ebusd loaded another
    file (upstream's Wolf file `08..hc`) is neither: the scan is not what is missing there."""
    ours = {c.address for d in model.devices.values() for c in d.circuits if c.address != "fe"}
    seen = [a for a in info.addresses.values() if a.role == "slave" and not a.own and a.address in ours]
    if seen:
        known = sorted(a.address for a in seen if a.scanned and not a.files
                       and (a.manufacturer or "").lower() == KROMSCHROEDER
                       and has_file(model, a.address, a.ident or "", a.software or "", a.hardware or ""))
        return known, {a.address: True for a in seen if not a.scanned and not a.files}
    master, slave = LONE_AUTOMAT
    found = info.addresses.get(master)
    return [], ({slave: found is not None and found.role == "master"} if slave in ours else {})


def scan_setting(addresses: list[str]) -> str:
    """The ebusd option that scans `addresses` at start: ebusd takes one address, or `full` for every one."""
    return f"--scanconfig={addresses[0]}" if len(addresses) == 1 else "--scanconfig=full"


class Hub:
    # whether a read on demand also asks what enabled entities read: not with ebusd, whose reader keeps those up to
    # date; with the bridge, whose own loop is the only reader (`MqttHub`)
    reads_listened = False

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, client: EbusdClient, model: Model) -> None:
        self.hass, self.entry, self.client, self.model = hass, entry, client, model
        for where, reason in model.curve_problems.items():
            _LOGGER.warning("heating curve %s of the definitions left out: %s", where, reason)
        self.request_gap: float = entry.options.get(CONF_REQUEST_GAP, DEFAULT_REQUEST_GAP)
        self.cyclic_interval: int = entry.options.get(CONF_CYCLIC_INTERVAL, DEFAULT_CYCLIC_INTERVAL)
        self.counter_interval: int = entry.options.get(CONF_COUNTER_INTERVAL, DEFAULT_COUNTER_INTERVAL)
        self.info: EbusdInfo | None = None
        self.device_id: str | None = None  # of the hub device, set when it is registered
        self.devices: dict[str, Device] = {}
        self.unknown_slaves: list[BusAddress] = []
        self.not_scanned: list[str] = []  # addresses of the metadata ebusd has not scanned (`not_scanned`)
        self.loaded_at: dict[str, set[str]] = {}  # address -> the circuits ebusd loaded a file of there
        # the types of the boilers present, None when one is not known: which list a fault number of the system manager
        # or of a room unit is read in (`update_boilers`)
        self.boilers: frozenset[str] | None = None
        self.mismatches: list[Mismatch] = []
        # messages with entities as the others, but without a value for now: the bridge leaves them out (`MqttHub`)
        self.left_out: set[str] = set()
        # of a file ebusd loaded that holds part of its circuit (`subset_files`, the WRSol 2.40 at `fc`): the
        # messages it leaves out (not read, not a mismatch, their entities gone) and those it reads but does not write;
        # the messages of a room unit a heating module answers for are left out in the same way (`module_circuits`)
        self.omitted: set[str] = set()
        self.module_circuits: set[str] = set()
        self.unwritten: set[str] = set()
        self.not_established: list[str] = []  # status messages not read on this bus (`status_not_established`)
        self.manager_status = False  # ebusd lists `ka/Status` next to a boiler's own status (`manager_status_listed`)
        self.usable: set[str] = set()  # keys of the messages ebusd loaded as the metadata describes them
        # whether the bridge reads the hypotheses (definitions 4.0.0, bridge 0.5.0 `experimental_reads`): their
        # entities exist only then; never with a direct ebusd
        self.experimental_reads = False
        self.readings: dict[str, Reading] = {}
        # when ebusd last received each passive message, as it writes it, and when that was seen to change (time.time());
        # kept by __init__.py across a reload
        self.heard: dict[tuple[str, str], tuple[str, float]] = {}
        self._heard_at: float | None = None  # when it was last asked (monotonic)
        self.statistics = Statistics()
        self.available = True
        self._listeners: dict[str, list[CALLBACK_TYPE]] = {}
        self._availability_listeners: list[CALLBACK_TYPE] = []
        # told of each reading without causing any (the panel): key of the message, or None for the availability
        self._observers: list[Callable[[str | None], None]] = []
        self._closing: list[CALLBACK_TYPE] = []  # told when the entry unloads (the panel subscribes again)
        self._once: set[str] = set()  # asked once for the panel although no entity listens (`async_read_once`)
        # reads asked from the panel's tables (`async_read_job`): id -> the keys it queued, when it started; dropped
        # with the hub at a reload
        self.read_jobs: dict[str, ReadJob] = {}
        self._job_of: dict[str, str] = {}  # key queued once -> the job that queued it
        self._job_counter = 0
        self.circuits: set[str] = set()  # circuits of the devices present, whose definitions were compared
        # key -> (circuit, name) ebusd knows a message by, where ebusd runs definitions from before a rename of
        # its circuit (`sol` before 3.7.0, `wrsol` since): `_former_names`
        self.former_names: dict[str, tuple[str, str]] = {}
        self.named_entities: set[str] = set()  # unique ids of the entities named from the metadata
        self._due: dict[str, float] = {}
        self._failures: dict[str, int] = {}
        self._failed_at: dict[str, float] = {}  # when the last failure counted there was
        self._last_request = 0.0
        self._turn = asyncio.Lock()  # held while waiting for the gap (`_async_gap`)
        self._reserved = asyncio.Lock()  # held while the bus is kept for one request (`async_bus_reserved`)
        self._wake = asyncio.Event()
        # messages whose last answer ebusd refused, or whose first byte was not 0: ebusd holds that answer in its cache,
        # so the next read is a `read -f`, once (`_invalid`)
        self._force: set[str] = set()
        self._forced: set[str] = set()  # those without a first byte asked so already, until a valid reading
        self._urgent: set[str] = set()  # messages of an entity just enabled: read first
        # asked by `homeassistant.update_entity` and not sent yet -> done once it was read, or could not be
        self._refresh: dict[str, asyncio.Future[None]] = {}
        self._waits: set[asyncio.Future[None]] = set()  # every one not done yet, sent or not
        self._priority: dict[str, int] = {}  # class asked for by a listener
        self.restored: set[str] = set()  # messages shown from before a reload, until read again
        self._asked: set[str] = set()  # messages asked once since the set-up (the first pass)
        self.first_pass_done: float | None = None  # time.time() when the first pass ended
        # messages listened to when the entry was last unloaded (None at the first set-up since Home Assistant
        # started): kept by __init__.py across a reload
        self.previously_listened: set[str] | None = None
        # messages of entities the migration of the entry has just enabled: read first at the first set-up
        self.urgent_at_start: set[str] = set()
        self.writer = None  # writer.Writer, when writes are enabled in the options
        # whether ebusd computes the run-time checksum, probed at every set-up whether writes are enabled or not
        # (the writer's probe when there is a writer): which ebusd build answers, found without sending anything to
        # the bus
        self.endpoint = None  # endpoints.Endpoint in use, set by __init__.py
        # told after SWITCH_AFTER_FAILURES failed connections in a row (another endpoint may answer), and when ebusd
        # answers again after being unavailable; set by __init__.py
        self.on_lost: Callable[[], Any] | None = None
        self.on_back: Callable[[], Any] | None = None
        self.connection_failures = 0  # in a row
        self.build_capability = "not checked"
        self.build_probe_answers: list[str] = []
        # where the metadata comes from (metadata_file.py), and the names the bundled translations hold when it is
        # not the bundled copy: an entity whose name they do not hold is not created (see `named`)
        self.metadata_source = "bundled"
        self.metadata_refused: dict[str, str] = {}
        self.translated: set[tuple[str, str]] | None = None
        self.not_named: set[str] = set()
        self.named_from_metadata: set[str] = set()
        self.scan_incomplete: list[str] = []  # what ebusd has not scanned or loaded yet (async_setup)
        # the installation report (report.py): the last one, until the entry reloads; whether one is being read, and
        # time.monotonic() when the last one ended
        self.report: dict[str, Any] | None = None
        self.report_running = False  # or a field check of the panel (field_check.py)
        self.field_checks = True  # with the bridge: once it says that it knows them (bridge/info `field_checks`)
        self.report_done: float | None = None

    # ---- start-up -------------------------------------------------------------------------------------------

    async def async_setup(self, expected: set[str] | None = None) -> None:
        """Ask ebusd what is on the bus and what it loaded, and compare with the metadata.

        `expected`: the devices seen at an earlier start (the device registry of the entry). One of them not on
        the bus, or a device on the bus whose definitions ebusd has not loaded yet, means ebusd is still scanning
        (after its restart): `scan_incomplete` names them, and the entry waits (__init__.py).

        Raises EbusdError when ebusd cannot be asked. Sends `info` and one `find -f` per circuit: nothing goes to
        the bus, except, when no device of the metadata is present, one identification request (`scan ZZ`) to an
        address where a Weishaupt automat may answer unscanned (`_not_scanned`)."""
        self.info = await self.client.info()
        slaves = {a.address for a in self.info.addresses.values() if a.role == "slave" and not a.own}
        files = loaded_circuits({a.address: a.files for a in self.info.addresses.values() if a.address in slaves})
        loaded: dict[str, list[Definition]] = {}
        # an address `info` names no file for: the circuits of the metadata there that `find` lists messages of at
        # that address (companion contract, "Whether a device is there"); where it lists several (`bc1` and `ob` at
        # 08: ebusd loaded its files without a scan), which device is there is not known, and none is taken
        for address in sorted(slaves - set(files)):
            found = set()
            for circuit in sorted({c.circuit for d in self.model.devices.values() for c in d.circuits
                                   if c.address == address}):
                loaded[circuit] = await self.client.definitions(circuit)
                if any(d.zz.lower() == address for d in loaded[circuit]):
                    found.add(circuit)
            if len(found) == 1:
                files[address] = found
        self.former_names = self._former_names(files)
        if self.former_names:
            _LOGGER.info("ebusd runs definitions from before the renaming of %s: read under the former names",
                         ", ".join(sorted({c for c, _ in self.former_names.values()})))
        self.loaded_at = files
        self.devices = self.model.present_devices(slaves, files)
        self.update_boilers(slaves, files, expected or ())
        # of a device with two circuits at one address (the gas boiler WTC-A, `ga12` or `ga315`), the one ebusd
        # loaded: the other is not compared (it would be missing) and not waited for
        answering = [c for d in self.devices.values() for c in d.circuits
                     if c.address == "fe" or self.model.answers(c, slaves, files)]
        # an address where ebusd loaded no file of the metadata: another make, or an automat the definitions do not
        # cover yet (at `08`, upstream's Wolf file `08..hc`)
        self.unknown_slaves = [self.info.addresses[a] for a in sorted(slaves - {c.address for c in answering})]
        self.not_scanned = [] if self.devices else await self._not_scanned()
        circuits = {c.circuit for c in answering}
        loaded = {circuit: loaded.get(circuit) or [] for circuit in circuits}
        for circuit in sorted(circuits):
            if not loaded[circuit]:
                loaded[circuit] = await self._definitions(circuit)
        # a device seen before that is not present: its address does not answer yet, or answers with no file of its
        # circuit loaded there yet (ebusd still scanning it)
        waited = [self.model.devices[device_id] for device_id in sorted((expected or set()) - set(self.devices))
                  if device_id in self.model.devices]
        self.scan_incomplete = sorted(
            [f"{device.id}: not on the bus yet" for device in waited
             if not any(c.address in slaves for c in device.circuits)]
            + [f"{c.circuit} ({c.address}): definitions not loaded yet" for device in waited
               for c in device.circuits if c.address in slaves and not files.get(c.address)]
            + [f"{c.circuit} ({c.address}): definitions not loaded yet"
               for c in answering
               if c.address != "fe" and not loaded.get(c.circuit)])
        # a system manager and a boiler that decodes the status broadcast itself: with definitions before 3.2.0
        # neither status is read, and the manager's status not loaded is expected (`status_not_established`); from
        # 3.2.0 ebusd lists `ka/Status` there and the boiler's `Status` is superseded (`superseded`)
        self.manager_status = manager_status_listed(circuits, {d.name for d in loaded.get("ka") or ()})
        self.not_established = sorted(status_not_established(circuits, self.manager_status)
                                      & set(self.model.messages))
        self.omitted, self.unwritten = self.model.left_out(self.model.subsets_loaded(
            {a.address: a.files for a in self.info.addresses.values() if a.address in slaves}))
        # a heating module at a room unit's address (circuit 4): what only a room unit has is left out as well
        self.module_circuits = {c for c in circuits if is_module(c, [d.name for d in loaded.get(c) or ()])}
        self.omitted |= self.model.module_left_out(self.module_circuits)
        manager = self.info.addresses.get("15")
        self.omitted |= self.model.not_for_the_boiler(circuits, manager is not None and (
            manager.manufacturer or "").lower() == KROMSCHROEDER)
        self.mismatches = [m for m in self.model.compare(circuits, loaded)
                           if m.key not in self.not_established and m.key not in self.omitted]
        bad = {m.key for m in self.mismatches}
        self.circuits = circuits
        # the hypotheses (definitions 4.0.0) are read by the bridge's experimental reads only, never here
        self.usable = {key for key, message in self.model.messages.items()
                       if message.circuit in circuits and key not in bad and key not in self.omitted
                       and (message.read or message.passive) and not message.experimental}
        # the status broadcast as the manager's or the oil boiler's own file decodes it (definitions 3.0.0):
        # `broadcast/KaStatus` no longer gets it there, and is not read
        self.usable -= superseded(self.usable)
        self.usable -= set(self.not_established)
        # what ebusd holds only with another automat on the bus (definitions 4.7.0): nothing to read without it
        self.usable -= self.model.unlisted(circuits, loaded)

    @callback
    def update_boilers(self, slaves: set[str], loaded: dict[str, set[str]], known: Iterable[str]) -> None:
        """Which boilers are on the bus (`Model.boiler_types`), at the set-up and each time the devices are looked
        for: the entities of the fault numbers read in the list of the boiler are written again on a change. `known`:
        the devices registered for the entry; a boiler that is missing counts until its device is removed."""
        boilers = self.model.boiler_types(slaves, loaded, known)
        if boilers == self.boilers:
            return
        self.boilers = boilers
        for key, message in self.model.messages.items():
            if key in self.readings and any(fld.boiler_code_lists for fld in message.fields):
                self._notify(key)

    def _former_names(self, files: dict[str, set[str]]) -> dict[str, tuple[str, str]]:
        """Where ebusd loaded at an address the file of a circuit a later release renamed (the WRSol's `sol` of
        definitions 3.4 to 3.6, `wrsol` from 3.7.0) and not the file of its circuit now: take the circuit now there
        (`files` is changed in place) and return key -> (former circuit, former name) of its messages, from their
        `renamed_from`. The messages keep their keys, so their entities and history are those of the release now;
        where ebusd loaded both, the circuit now is read."""
        out: dict[str, tuple[str, str]] = {}
        for former, now in self.model.former_circuits().items():
            for circuits in files.values():
                if former in circuits and now not in circuits:
                    circuits.discard(former)
                    circuits.add(now)
                    for key, message in self.model.messages.items():
                        if message.circuit == now:
                            circuit, _, name = (message.renamed_from or "").partition("/")
                            out[key] = (former, name) if circuit == former and name else (former, message.name)
        return out

    def ebusd_name(self, message: Message) -> tuple[str, str]:
        """The circuit and name ebusd knows `message` by (`former_names`)."""
        return self.former_names.get(message.key, (message.circuit, message.name))

    async def _definitions(self, circuit: str) -> list[Definition]:
        """`find -f` of `circuit`; of a circuit read under its former name, the definitions of the former circuit,
        renamed to the names of now so that they compare with the metadata."""
        names = {former: self.model.messages[key].name
                 for key, (_, former) in self.former_names.items() if self.model.messages[key].circuit == circuit}
        if not names:
            return await self.client.definitions(circuit)
        former_circuit = next(c for key, (c, _) in self.former_names.items()
                              if self.model.messages[key].circuit == circuit)
        return [replace(d, circuit=circuit, name=names.get(d.name, d.name))
                for d in await self.client.definitions(former_circuit)]

    async def _not_scanned(self) -> list[str]:
        """Addresses where a Weishaupt automat answers and ebusd loaded no file, for the repair that names
        `--scanconfig=<address>` (`scan_candidates`). An address `info` does not settle is asked once for its
        identification (`scan ZZ`, a read): a Kromschroeder answer the metadata has a file for names it, no answer
        drops it, and a scan ebusd cannot send leaves what `info` points to."""
        named, ask = scan_candidates(self.model, self.info)
        for address, pointed in sorted(ask.items()):
            try:
                answer = await self.client.identify(address)
            except EbusdConnectionError:
                raise
            except EbusdError as err:
                silent = any(text in str(err).lower() for text in NO_ANSWER)
                _LOGGER.info("identification of %s: %s", address, err)
                if pointed and not silent:
                    named.append(address)
                continue
            _LOGGER.info("identification of %s: %s %s %s %s", address, answer.manufacturer, answer.ident,
                         answer.software, answer.hardware)
            if answer.manufacturer.lower() == KROMSCHROEDER and has_file(
                    self.model, address, answer.ident, answer.software, answer.hardware):
                named.append(address)
        return sorted(named)

    def named(self, platform: str, key: str, device: str | None = None,
              name: dict[str, str] | None = None) -> bool:
        """Whether this entity has a name. Always true with the bundled metadata. With a newer metadata file, the
        translations shipped with the integration name it first; when they do not hold its key, the label the
        metadata gives it (`name`, English and French) is its name (`untranslated`). An entity with neither is not
        created until a release of the integration brings its name: no entity without a name."""
        if self.translated is None:
            return True
        if (platform, key) in self.translated and (device is None or ("device", device) in self.translated):
            return True
        if name:
            self.named_from_metadata.add(f"{platform}.{key}")
            return True
        self.not_named.add(f"{platform}.{key}")
        return False

    def untranslated(self, platform: str, key: str) -> bool:
        """True when a newer metadata file is in use and the shipped translations do not hold this key."""
        return self.translated is not None and (platform, key) not in self.translated

    def label(self, text: dict[str, str]) -> str:
        """A label of the metadata in the language of Home Assistant, English when it has none in that language (the
        metadata of definitions 4.0.0 labels in English, French, German, Dutch, Polish and Italian)."""
        return in_language(text, label_language_of(self.hass.config.language))

    def installer_topic(self, spec) -> bool:
        """Whether a write of `spec` takes the bridge's installer topic: as this entry's metadata says (the MQTT hub
        asks the bridge's own metadata first)."""
        return spec.installer

    @property
    def capability(self) -> str:
        """"present", "absent", "unknown" or "not checked": the run-time checksum of the ebusd in use."""
        return self.writer.capability if self.writer is not None else self.build_capability

    @property
    def own_address(self) -> str | None:
        """Master address of ebusd itself, from `info`."""
        if self.info is None:
            return None
        return next((a.address for a in self.info.addresses.values() if a.own and a.role == "master"), None)

    async def async_bus_slot(self) -> None:
        """Wait until a request may go to the bus without breaking the gap, and take that slot. The reader and the
        writer share it."""
        await self._async_gap()
        self.statistics.bus_requests += 1

    async def _async_gap(self) -> None:
        """In turn: the reader and the writer waiting for the same end of the gap would send together, and one of them
        checking again after each request of the other could wait for as long as it has any."""
        async with self._turn:
            while True:
                async with self._reserved:  # not while the bus is kept: also when that began during the wait
                    pass
                if (wait := self._last_request + self.request_gap - time.monotonic()) <= 0:
                    break
                await asyncio.sleep(wait)
            self._last_request = time.monotonic()

    @asynccontextmanager
    async def async_bus_reserved(self) -> AsyncIterator[None]:
        """Keep the bus for one request that must go at a given time (the clock): entered once the gap after the last
        request is over, before whoever waits for its turn; until the end, nobody else takes a slot."""
        async with self._reserved:
            while (wait := self._last_request + self.request_gap - time.monotonic()) > 0:
                await asyncio.sleep(wait)
            self.statistics.bus_requests += 1
            try:
                yield
            finally:
                self._last_request = time.monotonic()

    def store(self, key: str, values: tuple[str, ...], when: float | None = None) -> None:
        """A reading obtained outside the reader (the read-back of a write, a state of the bridge): keep it and tell
        the listeners. `when` it is from, now without it."""
        self.restored.discard(key)
        now = time.time()
        self.readings[key] = Reading(shown_values(self.model.messages[key], values), when or now, now)
        self._failures.pop(key, None)
        self._notify(key)

    def read_before_the_first_pass(self, key: str) -> None:
        """A message read from its device at the set-up, before the reader starts: due again after its interval."""
        self._asked.add(key)
        self._due[key] = time.monotonic() + self.interval(self.model.messages[key])

    def address_of(self, device: Device) -> BusAddress | None:
        """Scan result of the first circuit of the device that answers."""
        assert self.info is not None
        return next((found for c in device.circuits if (found := self.info.slave(c.address))), None)

    # ---- listeners ------------------------------------------------------------------------------------------

    @callback
    def async_listen(self, keys: tuple[str, ...], update: CALLBACK_TYPE,
                     priority: int | None = None) -> CALLBACK_TYPE:
        """Call `update` after each reading of one of the messages; they are read while someone listens.

        A message nobody listened to before the last reload of the entry belongs to an entity the user has just
        enabled (Home Assistant reloads the entry for it): it is read before any other, once, instead of after the
        whole first fill.

        `priority`: the class the listener asks for (SETTING_PRIORITY for the entities that set a value); a message
        is served in the most urgent class any of its listeners asks for. It changes the order, not the load."""
        for key in keys:
            self._listeners.setdefault(key, []).append(update)
            if priority is not None:
                self._priority[key] = min(priority, self._priority.get(key, priority))
            self._due.setdefault(key, 0.0)
            if (self.previously_listened is not None and key not in self.previously_listened
                    and key not in self.readings) or key in self.urgent_at_start:
                self._urgent.add(key)
        self._availability_listeners.append(update)
        self._wake.set()

        @callback
        def remove() -> None:
            for key in keys:
                self._listeners[key].remove(update)
                if not self._listeners[key]:
                    del self._listeners[key]
            self._availability_listeners.remove(update)

        return remove

    def reading(self, key: str) -> tuple[str, ...] | None:
        """Last valid reading of a message, None when there is none (or, for a passive message, none recent)."""
        found = self.readings.get(key)
        return None if found is None or self.silent(key) else found.values

    def heating_module(self, circuit: str) -> bool:
        """Whether the device answering for this room unit said it is a heating module (`ROOM_OR_MODULE`)."""
        values = self.reading(ROOM_OR_MODULE[circuit]) if circuit in ROOM_OR_MODULE else None
        return bool(values) and values[0] in MODULE_VERSIONS

    def silent(self, key: str) -> bool:
        """Whether a passive message is no longer received: its last value is too old to be shown."""
        found = self.readings.get(key)
        return (found is not None and self.model.messages[key].passive
                and time.time() - found.when > PASSIVE_MAX_AGE)

    async def _received(self, message: Message, otherwise: float | None = None) -> float:
        """When a passive message was last received (time.time()). ebusd answers its value however old it is. The time
        ebusd gives is only compared with the one before, never with this clock (its host may run another time zone): a
        message already silent when Home Assistant starts counts from then, not again from a reload. Asked once for all of
        them, from ebusd's memory; `otherwise`, or else now, when ebusd does not say."""
        if self._heard_at is None or time.monotonic() - self._heard_at >= PASSIVE_INTERVAL / 2:
            self._heard_at = time.monotonic()
            try:
                heard = await self.client.last_heard()
            except EbusdError as err:
                _LOGGER.debug("time of receipt of the passive messages not read: %s", err)
            else:
                now = time.time()
                for name, when in heard.items():
                    if name not in self.heard or self.heard[name][0] != when:
                        self.heard[name] = (when, now)
        circuit, name = self.ebusd_name(message)
        # a boiler sends its load only while heat is asked of it: it is as old as the status of that boiler, if newer
        times = [self.heard[key][1] for key in ((circuit.lower(), name),
                                                (circuit.lower(), _LOAD.sub(r"\1Status", name))) if key in self.heard]
        return max(times, default=time.time() if otherwise is None else otherwise)

    def phase_fault(self, message: Message, values: tuple[str, ...]) -> int | None:
        """The number of a warning or a fault a boiler sends in place of its operating phase: 11 or more, while the bit
        `80` of the byte after the phase is set (`error`, still the hidden `ukn2_8` on the WTC-A, seen for 33 on a
        03.15). Without the bit such a number is a phase that is not in the list (13, 14, 16 and 19 seen;
        definitions, `evidence/broadcast-kastatus.md`)."""
        phase, bit = message.field("operatingphase"), message.field("error") or message.field("ukn2_8")
        if phase is None or bit is None or not message.passive or values[bit.index] not in ("on", "1"):
            return None
        number = values[phase.index]
        return int(number) if number.isdecimal() and int(number) >= 11 else None

    def boilers_of(self, message: Message) -> frozenset[str] | None:
        """The type of the boiler that sent `message`: that of its own circuit, or of the boiler at the address
        `ka/Boiler<n>Status` comes from. When that is not known, and for the status the manager broadcasts, the
        types of all the boilers present (`boilers`)."""
        own = self.model.device_of(message)
        if any(c.address in BOILER_ADDRESSES for c in own.circuits):
            return frozenset({own.type})
        if (which := _BOILER_STATUS.match(message.key)) is not None:
            address = _BOILER_ADDRESS[which[1]]
            types = {device.type for device in self.devices.values() if any(c.address == address for c in device.circuits)}
            if len(types) == 1:
                return frozenset(types)
        return self.boilers

    @staticmethod
    def poll_class(message: Message) -> str | None:
        """How the reader serves a message: `passive`, `cyclic`, or the class of the metadata (`on_demand`, None).
        A state the definitions give no polling class (pump, fault code, H1 release) is read as a live value: a
        state read only every few hours says little."""
        if message.passive:
            return "passive"
        if message.poll is None and message.kind == "state":
            return "cyclic"
        return message.poll

    def interval(self, message: Message) -> int:
        poll = self.poll_class(message)
        if poll == "passive":
            return PASSIVE_INTERVAL
        if poll == "cyclic":
            return self.cyclic_interval
        if message.family == "program":
            return PROGRAM_INTERVAL
        if message.kind == "counter" or message.family in ("fault_history", "fault_counter") \
                or message.name == "FaultHistoryPointer":
            return self.counter_interval
        return SETTING_INTERVAL

    # ---- the reader -----------------------------------------------------------------------------------------

    def _next(self, now: float) -> tuple[str | None, float]:
        """Key of the message to read now, or None and the delay until the next one is due."""
        due, soonest = [], None
        in_first_pass = self.first_pass_done is None and REPEAT_DURING_FIRST_PASS > 0
        wall = time.time()
        for key in [*self._listeners, *(k for k in self._once if k not in self._listeners)]:
            refresh = key in self._refresh
            when = 0.0 if refresh else self._due.get(key, 0.0)
            if when <= now:
                message = self.model.messages[key]
                poll = self.poll_class(message)
                priority = REFRESH_PRIORITY if refresh else ONCE_PRIORITY if key in self._once \
                    else URGENT_PRIORITY if key in self._urgent else min(
                        _PRIORITY.get(poll, OTHER_PRIORITY), self._priority.get(key, OTHER_PRIORITY))
                # during the first pass, what was not asked yet goes before a repeat that is not overdue
                repeat = in_first_pass and not refresh and key in self._asked and not message.passive and (
                    (reading := self.readings.get(key)) is None or wall - reading.when < REPEAT_DURING_FIRST_PASS)
                due.append((repeat, priority, self.interval(message), when, key))
            elif soonest is None or when < soonest:
                soonest = when
        if due:
            return min(due)[4], 0.0
        return None, (soonest - now if soonest is not None else 3600.0)

    async def async_run(self) -> None:
        """Read the messages that are due, for as long as the config entry is loaded."""
        while True:
            key, delay = self._next(time.monotonic())
            if key is None:
                self._wake.clear()
                try:
                    await asyncio.wait_for(self._wake.wait(), delay)
                except TimeoutError:
                    pass
                continue
            message = self.model.messages[key]
            if not message.passive:
                await self._async_gap()
            in_job = key in self._job_of
            pause = await self._read(message)
            if in_job:  # a read the panel follows was asked, whatever came of it: its progress moves on
                for observer in list(self._observers):
                    observer(None)
            if pause:
                await asyncio.sleep(pause)

    async def _read(self, message: Message) -> float:
        """Read one message, tell its listeners, then who waits for it (`async_refresh`). Returns the seconds to stay
        quiet afterwards."""
        wait = self._refresh.pop(message.key, None)
        try:
            return await self._request(message, refresh=wait is not None)
        finally:
            self._release(wait)

    async def _request(self, message: Message, refresh: bool) -> float:
        key, interval, now = message.key, self.interval(message), time.monotonic()
        self._urgent.discard(key)
        once = key in self._once
        self._once.discard(key)  # asked once for the panel: not again, even when it fails
        self._job_of.pop(key, None)
        first = key not in self._asked
        self._asked.add(key)
        if self.first_pass_done is None and self._asked >= set(self._listeners):
            self.first_pass_done = time.time()
            _LOGGER.info("first pass done: %d messages asked once from the device", len(self._asked))
        # the first reading after a set-up comes from the device, not from ebusd's cache
        max_age = PASSIVE_MAX_AGE if message.passive else (0 if first and FIRST_READ_FROM_DEVICE else interval)
        if message.passive:
            self.statistics.cache_reads += 1
        else:
            self._last_request = now
            self.statistics.bus_requests += 1
        forced = key in self._force
        self._force.discard(key)
        from_bus = forced or refresh  # ebusd's cache may hold the value from before a change at the device
        try:
            values = await (self.client.read_from_bus(*self.ebusd_name(message)) if from_bus
                            else self.client.read(*self.ebusd_name(message), max_age))
        except EbusdNoData:
            self._done(message)
            self._due[key] = now + interval  # passive message not seen yet: nothing wrong
            if message.passive and (kept := self.readings.get(key)) is not None:  # kept from before ebusd started again
                kept.when = max(kept.when, await self._received(message, kept.when))  # a load: its status goes on
            if self.silent(key):  # the value kept is too old now
                self._notify(key)
            return 0.0
        except EbusdNotFound as err:
            self._set_available(True)
            if key not in CONDITIONAL:
                self._failed(message, str(err), refresh)
                return 0.0
            # ebusd does not offer it on this boiler, or not yet: nothing wrong, no value, nothing sent to the bus
            self._done(message)
            self._due[key] = now + RETRY_INTERVAL
            if self.readings.pop(key, None) is not None:
                self._notify(key)
            return 0.0
        except EbusdConnectionError as err:
            if from_bus:
                self._force.add(key)  # not asked: still to be asked of the device
            self.connection_failures += 1
            if self.connection_failures == SWITCH_AFTER_FAILURES and self.on_lost is not None:
                self.on_lost()
            self.statistics.connection_lost += 1
            self.statistics.last_error = str(err)
            self._set_available(False, f"ebusd cannot be reached: {err}")
            self._due[key] = now + CONNECTION_RETRY
            return CONNECTION_RETRY
        except EbusdNoSignal as err:
            if from_bus:
                self._force.add(key)
            self.statistics.no_signal += 1
            self.statistics.last_error = str(err)
            self._set_available(False, "ebusd has no signal on the bus")
            self._due[key] = now + NO_SIGNAL_PAUSE
            return NO_SIGNAL_PAUSE
        except EbusdOutOfRange as err:
            self._set_available(True)
            self._done(message)
            if message.guard is not None:  # the range of the first answer byte (definitions 4.7.1)
                self._invalid(message, str(err), forced, once)
                return 0.0
            self._failed(message, str(err), refresh)
            if not message.passive and key not in self._forced:
                self._forced.add(key)  # one wrong answer must not stand for the whole interval: asked again, once
                self._force.add(key)
            return 0.0
        except EbusdError as err:
            self._set_available(True)
            self._failed(message, str(err), refresh)
            if refresh:  # tried again once from the device: ebusd would answer the former value from its cache
                self._force.add(key)
            return 0.0
        self._set_available(True)
        self._done(message)
        guard = message.guard
        if len(values) != len(message.fields):
            self._failed(message, f"{len(values)} values for {len(message.fields)} fields", refresh)
            return 0.0
        if guard is not None and values[guard.index] != "0":
            self._invalid(message, f"first answer byte {values[guard.index]}", forced, once)
            return 0.0
        read = time.time()
        received = await self._received(message) if message.passive else read
        self._failures.pop(key, None)
        self._forced.discard(key)
        self.restored.discard(key)
        self.readings[key] = Reading(shown_values(message, values), received, read)
        self._due[key] = now + interval
        self._notify(key)
        return 0.0

    def _invalid(self, message: Message, reason: str, forced: bool, once: bool) -> None:
        """An answer whose first byte is not 0, as read or as ebusd refuses it: no value of it is valid (notice of the
        definitions release). The last reading stays and no failure is counted: the device answers. ebusd holds this
        answer in its cache, so the device is asked again with `read -f`: once, and when that answer is no better,
        not before the interval of the message."""
        key = message.key
        self.statistics.invalid_first_byte += 1
        self.statistics.invalid_by_message[key] = self.statistics.invalid_by_message.get(key, 0) + 1
        _LOGGER.debug("%s: reading dropped, %s", key, reason)
        if forced or message.passive:
            self._due[key] = time.monotonic() + self.interval(message)
            return
        self._force.add(key)
        self._due[key] = time.monotonic() + RETRY_INTERVAL
        if once and key not in self._listeners:  # asked by the panel only: nobody else would ask again
            self._once.add(key)

    # ---- `homeassistant.update_entity` ----------------------------------------------------------------------

    def _refreshable(self, key: str) -> bool:
        """Whether a message can be asked of its device. A passive one cannot: the devices send it by themselves."""
        message = self.model.messages.get(key)
        return message is not None and key in self.usable and bool(message.read) and not message.passive

    async def async_refresh(self, keys: Iterable[str]) -> None:
        """Read these messages from their device now, whatever ebusd holds in its cache, and wait until each was read
        or could not be, `REFRESH_WAIT` at most: what is left then is still read, and shown when it comes.

        They go before anything else that is due, at the pace of every other request. A message asked several times
        before its turn (by the entities that share it, or by repeated calls) is read once; one whose request is
        already on its way is read again, since that answer may be from before the call."""
        if not self.available:
            _LOGGER.debug("refresh not asked: %s", self.away)
            return
        waits = []
        for key in dict.fromkeys(keys):
            if not self._refreshable(key):
                _LOGGER.debug("%s: not read on request, its value comes by itself", key)
                continue
            wait = self._refresh.get(key)
            if wait is None or wait.done():
                wait = self._refresh[key] = asyncio.get_running_loop().create_future()
                self._waits.add(wait)
                wait.add_done_callback(self._waits.discard)
            waits.append(wait)
        if waits:
            self._serve_refresh()
            await asyncio.wait(waits, timeout=REFRESH_WAIT)

    async def async_read_now(self, keys: Iterable[str]) -> None:
        """`async_refresh`, also for messages no enabled entity listens to, which the reader does not read by itself."""
        keys = tuple(keys)
        if self.available:
            self._once.update(key for key in keys if self._refreshable(key) and key not in self._listeners)
        await self.async_refresh(keys)

    @callback
    def _serve_refresh(self) -> None:
        self._wake.set()

    @staticmethod
    def _release(*waits: asyncio.Future[None] | None) -> None:
        for wait in waits:
            if wait is not None and not wait.done():
                wait.set_result(None)

    def _done(self, message: Message) -> None:
        """The gap counts from the end of a bus request: a request that waited for the connection (another command
        of the integration on it) does not shorten the next gap."""
        if not message.passive:
            self._last_request = time.monotonic()

    def _failed(self, message: Message, reason: str, refresh: bool) -> None:
        key, now = message.key, time.monotonic()
        self.statistics.failed += 1
        self.statistics.last_error = f"{key}: {reason}"
        _LOGGER.debug("%s: reading failed (%s)", key, reason)
        self._due[key] = now + RETRY_INTERVAL
        if refresh and key in self._failures and now - self._failed_at[key] < RETRY_INTERVAL:
            return  # calls close together during one disturbance do not drop a value the reader would keep
        self._failures[key] = self._failures.get(key, 0) + 1
        self._failed_at[key] = now
        if self._failures[key] == FAILURES_BEFORE_UNKNOWN and self.readings.pop(key, None) is not None:
            self._notify(key)

    def notify(self, key: str) -> None:
        """Tell the listeners of a message that something about it changed (a pending change withdrawn)."""
        self._notify(key)

    def _notify(self, key: str) -> None:
        for update in list(self._listeners.get(key, ())):
            update()
        for observer in list(self._observers):
            observer(key)

    @callback
    def async_on_close(self, closing: CALLBACK_TYPE) -> CALLBACK_TYPE:
        """Call `closing` when the entry unloads: an observer of this hub is told to look for the new one."""
        self._closing.append(closing)

        @callback
        def remove() -> None:
            if closing in self._closing:
                self._closing.remove(closing)

        return remove

    @callback
    def async_close(self) -> None:
        self._release(*self._waits)
        for closing in list(self._closing):
            closing()
        self._closing.clear()

    def to_read_once(self, keys: tuple[str, ...] | list[str]) -> list[str]:
        """What `async_read_once` would really ask: usable, not read by an enabled entity, not already queued."""
        return [key for key in keys if key in self.usable and key not in self._listeners and key not in self._once]

    def _is_due(self, key: str, now: float) -> bool:
        return key in self._refresh or self._due.get(key, 0.0) <= now

    def queue_state(self) -> dict[str, Any]:
        """What a request asked now waits behind: the messages due now, whether the first pass after a start is
        still running, and the gap between two requests."""
        now = time.monotonic()
        ahead = sum(1 for key in [*self._listeners, *self._once] if self._is_due(key, now)
                    and not self.model.messages[key].passive)
        return {"ahead": ahead, "first_pass": self.first_pass_done is None, "gap": max(self.request_gap, 1.0)}

    @callback
    def async_read_once(self, keys: tuple[str, ...]) -> int:
        """Read these messages once although no entity listens to them (a program the panel shows), at the pace of
        the reader and after what entities wait for. Returns how many are queued."""
        queued = self.to_read_once(keys)
        for key in queued:
            self._once.add(key)
            self._due[key] = 0.0
        self._wake.set()
        return len(queued)

    @callback
    def async_read_job(self, keys: list[str]) -> ReadJob:
        """Read these messages once, as `async_read_once`, as one job the panel follows and can stop."""
        queued = self.to_read_once(keys)
        for old in [j.id for j in self.read_jobs.values() if j.ended is not None and time.time() - j.ended > 600]:
            del self.read_jobs[old]
        self._job_counter += 1
        job = ReadJob(f"read{self._job_counter}", tuple(queued), time.time())
        self.read_jobs[job.id] = job
        self.async_read_once(tuple(queued))
        for key in queued:
            self._job_of[key] = job.id
        if not queued:
            job.ended = time.time()
        return job

    def job_progress(self, job: ReadJob) -> dict[str, Any]:
        """How far a job is: asked (done), with a value read since it started (read), stopped, ended. A passive value
        counts when it was read since, however long before it was received."""
        left = sum(1 for key in job.keys if self._job_of.get(key) == job.id)
        read = sum(1 for key in job.keys if (r := self.readings.get(key)) is not None and r.read >= job.started)
        if left == 0 and job.ended is None:
            job.ended = time.time()
        return {"id": job.id, "total": len(job.keys), "done": len(job.keys) - left - job.stopped, "read": read,
                "stopped": job.stopped, "ended": job.ended is not None}

    @callback
    def async_stop_job(self, job_id: str) -> ReadJob | None:
        """Withdraw what a job has not asked yet; what is being asked now finishes. Nothing else is touched: the
        job queued only keys nobody else had queued."""
        job = self.read_jobs.get(job_id)
        if job is None:
            return None
        stopped = [key for key in job.keys if self._job_of.get(key) == job.id]
        for key in stopped:
            self._once.discard(key)
            del self._job_of[key]
        job.stopped += len(stopped)
        job.ended = job.ended or time.time()
        for observer in list(self._observers):
            observer(None)
        return job

    @callback
    def async_observe(self, observer: Callable[[str | None], None]) -> CALLBACK_TYPE:
        """Call `observer` with the key of each message read (None when the availability changes). Unlike
        `async_listen`, observing asks nothing: what nobody listens to is not read (the panel shows it as such)."""
        self._observers.append(observer)

        @callback
        def remove() -> None:
            self._observers.remove(observer)

        return remove

    def _set_available(self, available: bool, reason: str = "") -> None:
        if available:
            self.connection_failures = 0  # ebusd answered, with a signal or not
        if available == self.available:
            return
        self.available = available
        for observer in list(self._observers):
            observer(None)
        if available:
            _LOGGER.info("ebusd answers again")
            if self.on_back is not None:
                self.on_back()
        else:
            _LOGGER.warning("%s; the values are unavailable until it answers", reason)
            self._release(*self._waits)  # nobody waits for it; what was asked is read when it answers again
        for update in list(self._availability_listeners):
            update()

    @property
    def away(self) -> str:
        """What is missing while `available` is False, as the refusal of a write names it (guard.py, `REASONS`)."""
        return "unavailable"

    def listened(self) -> set[str]:
        return set(self._listeners)

    def restore(self, readings: dict[str, Reading]) -> None:
        """Readings kept across a reload of the entry: still valid ones are shown at once, so that nothing reads
        unknown, and every message an enabled entity listens to is read again in the first pass, in its usual order
        (live values, settings, program days, the rest). Waiting for the end of their interval would show a value
        changed at the device itself up to a day late (the programs are read once a day). Messages no enabled
        entity listens to are not read at all, as before.

        Through the bridge no passive value is kept: only its retained states tell which are still received, and they
        come at the subscription, some before this. A value they gave is not replaced by the one kept."""
        now = time.time()
        for key, reading in readings.items():
            if key not in self.usable or (key in self.readings and self.readings[key].read >= reading.read):
                continue
            message = self.model.messages[key]
            if message.passive and self.reads_listened:
                continue
            if 0 <= now - reading.when and (message.passive or now - reading.when < self.interval(message)):
                # a passive value too old to be shown (`silent`) still tells when it was last received
                # kept from before a reload, which may have brought other metadata
                self.readings[key] = Reading(shown_values(message, reading.values), reading.when,
                                             reading.read)
                self.restored.add(key)

    def snapshot(self) -> dict[str, object]:
        """State of the reader, for the diagnostics download."""
        now = time.monotonic()
        return {
            "request_gap": self.request_gap,
            "cyclic_interval": self.cyclic_interval,
            "counter_interval": self.counter_interval,
            "available": self.available, "away": None if self.available else self.away,
            "messages_listened": len(self._listeners),
            "messages_read": len(self.readings),
            "restored_not_read_again": len(self.restored),
            "first_pass": {"asked": len(self._asked & set(self._listeners)), "listened": len(self._listeners),
                           "done": self.first_pass_done},
            "due_now": sum(1 for key in self._listeners if self._is_due(key, now)),
            "time": dt_util.utcnow().isoformat(),
        }
