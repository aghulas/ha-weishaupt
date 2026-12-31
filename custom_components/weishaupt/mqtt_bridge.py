"""MQTT transport for the Weishaupt companion: consumes `weishaupt2mqtt` topics over Home Assistant's MQTT."""
from __future__ import annotations

import asyncio
import json
import logging
import time
import uuid
from collections.abc import AsyncIterator, Callable, Iterable
from contextlib import asynccontextmanager
from dataclasses import dataclass, field
from datetime import datetime
from typing import Any

import voluptuous as vol

from homeassistant.components import mqtt
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import CALLBACK_TYPE, HassJob, HomeAssistant, callback
from homeassistant.exceptions import ConfigEntryNotReady, HomeAssistantError
from homeassistant.helpers.event import async_call_later
from homeassistant.util import dt as dt_util

from .boiler_writes import BoilerSettings, follow_block
from .const import DEFAULT_BASE_TOPIC, DOMAIN, PASSIVE_MAX_AGE
from .devices import registered
from .ebusd import BusAddress, EbusdInfo
from .guard import WriteRefused, hourly_limit
from .hub import _LOAD, Hub, Reading, ReadJob, WeishauptConfigEntry
from .metadata_file import version_tuple
from .model import (INSTALL_LEVEL, MESSAGES_SINCE_3, MODULE_ANSWERS, NEEDS_DEVICE_AT, NO_VALUE, RANGES_SINCE, ROOM_OR_MODULE,
                    TIME_OF_DAY, VALUES_SINCE_3, Message, Mismatch, Model, later_name, signed_text, single_setting,
                    status_not_established, superseded)
from .programs import (
    SLOTS,
    DayError,
    Program,
    SlotSpec,
    format_day,
    parse_day,
)
from .writer import DAY_NAMES, WriteFailed, Writer, _text, async_load_boiler_open, async_load_changes
from .writes import (BOILER_REASON, NOT_PART, RISKS, TIME_RANGE, TYPES, WriteSpec, boiler_addresses, default_step, linked,
                     time_spec, value_lists)

_LOGGER = logging.getLogger(__name__)
MQTT_STARTUP_TIMEOUT = 8.0
MQTT_WRITE_TIMEOUT = 20.0
BRIDGE_PROBE_TIMEOUT = 5.0  # seconds the config flow waits for the retained `bridge/state` and `bridge/info`
# A read on demand is sent to the bridge as `refresh` commands of a few messages each: the bridge reads them one
# after another (`read -f`), so that a chunk is answered within seconds, its result moves the panel's progress on,
# and a stop withdraws the chunks not sent yet. The bridge handles its commands one at a time: a write waits for the
# chunk being read (`MqttWriter` sends it once the chunk is answered), and no chunk is sent while a write waits for
# its result.
REFRESH_CHUNK = 5
# seconds to wait for the result of one chunk: its reads, behind a clock broadcast the bridge may be waiting for
# (up to a minute) and behind the chunks of another read on demand
REFRESH_TIMEOUT = 90.0
# what ends a command under way when Home Assistant loses its connection to the broker: its `result` is not retained and
# does not come later. The bridge may have carried it out.
LOST: dict[str, Any] = {"status": "unknown",
                        "detail": "Home Assistant lost its connection to the MQTT broker before the answer"}
# A broker that was killed can come back with an old `online` in its memory while the bridge stays dead. Any message of the
# bridge that comes unretained shows it alive (`MqttHub._heard`). Without one, seconds from `online` to a question to the
# bridge, then between the questions (the last one goes on), and how long the entities stay available meanwhile.
ALIVE_ASK = (2.0, 5.0, 10.0, 20.0, 30.0)
ALIVE_LIMIT = 90.0
REFRESH_SECONDS_PER_ITEM = 1.0  # rough time of one read by the bridge, for the price the panel shows


class NotSent(HomeAssistantError):
    """A command that surely did not leave Home Assistant."""


def valid_base_topic(topic: str) -> bool:
    """Whether `topic` can be the base topic of a bridge: a topic to publish under, so without wildcard."""
    try:
        mqtt.valid_publish_topic(topic)
    except vol.Invalid:
        return False
    return True


async def async_probe_bridge(hass: HomeAssistant, base_topic: str) -> str | None:
    """Whether a `weishaupt2mqtt` bridge is online on this base topic: None, or the error to show in the flow.

    `mqtt_not_available`: Home Assistant's MQTT integration is not set up; `bridge_offline`: `bridge/state` reads
    `offline` (the last will of a bridge that stopped); `no_bridge`: `bridge/state` did not read `online` or no
    `bridge/info` arrived in time. Both topics are retained: a running bridge answers at once. Subscribes only;
    nothing is published."""
    if not await mqtt.async_wait_for_mqtt_client(hass):
        return "mqtt_not_available"
    seen: dict[str, Any] = {}
    done = asyncio.Event()

    @callback
    def on_state(msg: mqtt.ReceiveMessage) -> None:
        seen["state"] = str(msg.payload).strip().lower()
        if "info" in seen:
            done.set()

    @callback
    def on_info(msg: mqtt.ReceiveMessage) -> None:
        try:
            data = json.loads(msg.payload)
        except (ValueError, TypeError):
            return
        if isinstance(data, dict):
            seen["info"] = data
            if "state" in seen:
                done.set()

    unsubs = [await mqtt.async_subscribe(hass, f"{base_topic}/bridge/state", on_state, qos=1),
              await mqtt.async_subscribe(hass, f"{base_topic}/bridge/info", on_info, qos=1)]
    try:
        await asyncio.wait_for(done.wait(), timeout=BRIDGE_PROBE_TIMEOUT)
    except TimeoutError:
        pass
    finally:
        for unsub in unsubs:
            unsub()
    if seen.get("state") == "offline":
        return "bridge_offline"
    if seen.get("state") != "online" or "info" not in seen:
        return "no_bridge"
    return None


def _time_of(text: Any) -> float:
    """An ISO time of the bridge as `time.time()` counts, now when it is not one."""
    try:
        return datetime.fromisoformat(text).timestamp()
    except (TypeError, ValueError):
        return time.time()


def _decode_mqtt_message(message: Message, val: Any) -> tuple[str, ...]:
    """Turn a decoded JSON value from `weishaupt2mqtt` (`<circuit>/state`) into the field tuple `Hub.reading` holds."""
    usable = [f for f in message.fields if not f.skip and not f.guard]
    out: list[str] = []
    for fld in message.fields:
        if fld.guard:
            out.append("0")
        elif fld.skip:
            out.append("")
        else:
            if len(usable) == 1 and not isinstance(val, dict):
                raw_v = val
            elif isinstance(val, dict):
                # a bridge on older definitions publishes a renamed field under its former name
                raw_v = val.get(fld.name)
                if raw_v is None and fld.renamed_from:
                    raw_v = val.get(fld.renamed_from)
                if raw_v is None and (later := later_name(message, fld)):  # and one on 5.0.0 under its later name
                    raw_v = val.get(later)
            else:
                raw_v = None
            if raw_v is None:
                # the bridge publishes null for a value the device did not send (`absent`, or below `absent_below`):
                # rebuilt as a value that reads "none sent" here too, as ebusd would give it; else ebusd's "-"
                if fld.absent is not None:
                    out.append(str(fld.absent))
                elif fld.absent_below is not None:
                    out.append(str(fld.absent_below - 1))
                else:
                    out.append("-")
            elif fld.values and not isinstance(raw_v, (str, bool)) and str(raw_v) in fld.values:
                # a bridge on definitions without this value list publishes the bare number: its name, as ebusd
                out.append(fld.values[str(raw_v)])
            else:
                out.append(str(raw_v))
    return tuple(out)


def _fault_values(message: Message, entry: dict[str, Any] | None, *, member: bool) -> tuple[str, ...]:
    """The field tuple of a reading of one message of a fault memory, from an entry of `<circuit>/faults`
    (`{"slot", "code", "number", <field>: value…}`), or of an empty entry (None: every value 0)."""
    out: list[str] = []
    for fld in message.fields:
        if fld.guard or entry is None and not fld.values:
            out.append("0")
        elif entry is None:  # an empty entry: the first name of the value list, as ebusd reads 0
            out.append(fld.values.get("0") or next(iter(fld.values.values())))
        elif member and fld.name == "number":
            out.append(str(entry.get("number", 0)))
        elif member and fld.name == "kind":
            letter = str(entry.get("code", ""))[:1].upper()
            out.append({"W": "warning", "F": "fault"}.get(letter, "-"))
        else:
            value = entry.get(fld.name)
            out.append("-" if value is None else str(value))
    return tuple(out)


def experimental_reads_on(info: dict[str, Any]) -> bool:
    """Whether a bridge reads the hypotheses (`bridge/info` `experimental_reads`, bridge 0.5.0 and later): its option
    on. Not `listed` (how many ebusd holds): a bridge just started says 0 until ebusd's definitions are listed, and
    the entities a user enabled would go with a reload on it; without the level they only stay without a value."""
    reads = info.get("experimental_reads")
    return isinstance(reads, dict) and reads.get("enabled") is True


def _mqtt_write_specs(model: Model, circuits: set[str], usable: set[str], bridge_major: int | None = None,
                      bridge_version: tuple[int, ...] | None = None) -> tuple[dict[str, WriteSpec], dict[str, str]]:
    """Build `WriteSpec` objects purely from metadata for circuits present on the MQTT bridge. A bridge on
    definitions before 3.0 (`bridge_major`) would send a name of a value list it does not have: not written. A setting
    whose range came with later definitions than the bridge's (`RANGES_SINCE`, `bridge_version`) has none there, and
    the bridge refuses it: not offered."""
    specs: dict[str, WriteSpec] = {}
    not_writable: dict[str, str] = {}
    boilers = boiler_addresses(model)
    # the installer tier as the bridge decides it, from its own definitions: by `write.level` from 4.0.0 (where this
    # metadata has levels), by the risk class before. A bridge on 3.x with this 4.x metadata still wants the
    # regulation settings on installer/set.
    by_level = model.write_levels and (bridge_major is None or bridge_major >= 4)
    for message in model.messages.values():
        if message.circuit not in circuits or message.write is None:
            continue
        if message.address.lower() in boilers:
            not_writable[message.key] = BOILER_REASON
            continue
        if message.shared_with:
            not_writable[message.key] = f"kept by {message.shared_with}: changed there"
            continue
        if single_setting(message) is None:
            continue
        if message.key not in usable:
            not_writable[message.key] = "not usable"
            continue
        if message.name in VALUES_SINCE_3 and (bridge_major is None or bridge_major < 3):
            not_writable[message.key] = "the bridge's definitions predate 3.0: a bare number there"
            continue
        since = RANGES_SINCE.get(message.name)
        if since is not None and (bridge_version is None or bridge_version[:len(since)] < since):
            not_writable[message.key] = (f"the bridge's definitions predate {'.'.join(map(str, since))}: "
                                         "no range there")
            continue
        conditions = message.write
        installer = conditions.level == INSTALL_LEVEL if by_level else conditions.risk == "regulation"
        if conditions.risk not in RISKS or conditions.source not in ("ff", "31"):
            not_writable[message.key] = f"unsupported risk/source ({conditions.risk}/{conditions.source})"
            continue
        fields = [f for f in message.fields if f.shown]
        if len(fields) != 1 or fields[0].type not in (*TYPES, TIME_OF_DAY):
            not_writable[message.key] = "not one 16-bit number"
            continue
        fld = fields[0]
        if fld.type == TIME_OF_DAY:
            spec = time_spec(message, fld, conditions, message.name, installer)
            if spec is None:
                not_writable[message.key] = TIME_RANGE
            else:
                specs[message.key] = spec
            continue
        divisor = fld.divisor or 1
        reg_id = message.name
        if fld.values or conditions.values is not None:
            lists = value_lists(fld, conditions)
            if lists is None:
                not_writable[message.key] = NOT_PART
                continue
            values, read_values = lists
            labels = {int(raw): label for raw, label in (fld.value_labels or {}).items()}
            specs[message.key] = WriteSpec(
                message.key, message.circuit, message.name, message.address.lower(),
                reg_id, fld.type, 1, float(min(values)), float(max(values)), 1.0, None,
                conditions.source, conditions.risk, conditions.proof, tuple(conditions.open),
                "definitions", None, values, labels, installer=installer, read_values=read_values,
            )
            continue
        minimum, maximum, step, bounds_from = fld.minimum, fld.maximum, fld.step, "definitions"
        if minimum is None or maximum is None:
            if conditions.minimum is None or conditions.maximum is None:
                not_writable[message.key] = "no range"
                continue
            minimum, maximum, step, bounds_from = conditions.minimum, conditions.maximum, conditions.step, "metadata"
        if step is None:
            step = default_step(divisor)
        specs[message.key] = WriteSpec(
            message.key, message.circuit, message.name, message.address.lower(),
            reg_id, fld.type, divisor, float(minimum), float(maximum), float(step), fld.unit,
            conditions.source, conditions.risk, conditions.proof, tuple(conditions.open),
            bounds_from, conditions.range_source if bounds_from == "metadata" else None,
            below=conditions.below, above=conditions.above, installer=installer,
        )
    return specs, not_writable


def _mqtt_program_specs(model: Model, circuits: set[str], usable: set[str]) -> tuple[dict[str, Program], dict[str, SlotSpec]]:
    """Build writable `Program` and `SlotSpec` objects purely from metadata for circuits present on MQTT."""
    programs: dict[str, Program] = {}
    slot_specs: dict[str, SlotSpec] = {}
    boilers = boiler_addresses(model)
    for group in model.groups.values():
        if group.family != "program" or group.circuit not in circuits:
            continue
        members = [model.messages[k] for k in group.members if k in model.messages]
        if len(members) != len(group.members):
            continue
        if any(m.shared_with or m.address.lower() in boilers for m in members):
            continue
        if not all(m.write is not None and m.write.risk == "comfort" for m in members):
            continue
        if not all(m.key in usable for m in members):
            continue
        slots: dict[int, list[str]] = {}
        group_specs: dict[str, SlotSpec] = {}
        ok = True
        for message in members:
            cond = message.write
            assert cond is not None
            pos = message.position or {}
            day, slot_num = pos.get("day"), pos.get("slot")
            if not isinstance(day, int) or not isinstance(slot_num, int) or not 1 <= slot_num <= SLOTS:
                ok = False
                break
            slots.setdefault(day, [""] * SLOTS)[slot_num - 1] = message.key
            group_specs[message.key] = SlotSpec(
                message.key, message.circuit, message.name, message.address.lower(),
                message.name, "SLOT", 1, 0.0, 65535.0, 1.0, None,
                cond.source, cond.risk, cond.proof, tuple(cond.open), "definitions",
            )
        if not ok or len(slots) != 7 or any("" in d for d in slots.values()):
            continue
        slot_specs.update(group_specs)
        programs[group.key] = Program(
            group.key, group.circuit, group.id, group.device, group.label,
            {day: tuple(keys) for day, keys in sorted(slots.items())},
        )
    return programs, slot_specs


def _refusal(setting: str, result: dict[str, Any]) -> WriteRefused | WriteFailed:
    """The refusal the bridge answers with. It has reasons of its own (`rate_limit`, `out_of_range`), and gives a
    detail in words, not the values some texts of the guard need: those are told with its detail."""
    reason = result.get("reason") or result["status"]
    detail = result.get("detail") or reason
    try:
        return WriteRefused(reason, setting=setting, reason=detail)
    except KeyError:
        return WriteFailed("write_failed", setting=setting, reason=detail)


def _failure(setting: str, result: dict[str, Any]) -> WriteFailed:
    """A write the bridge neither confirms nor refuses (`error`, a program slot `not_taken`), or does not answer: the device
    may have taken it, except that one which only could not be read back was sent for sure."""
    reason = str(result.get("reason") or "")
    return WriteFailed("no_read_back" if reason.startswith("read_back_failed") else "write_unknown", setting=setting,
                       reason=result.get("detail") or reason or result.get("status", "error"))


def _raw_of_name(spec: WriteSpec, value: Any) -> Any:
    """The raw number of a value-list entry the bridge gives by name (`Outside` -> 1), None for no value; a number, or
    a name the list does not have, as it came."""
    if isinstance(value, str):
        for raw, name in (spec.read_values or {}).items():
            if name == value:
                return raw
        if value == NO_VALUE:
            return None
        try:
            return int(value)
        except ValueError:
            return value
    return value


@dataclass
class BridgeRead(ReadJob):
    """A read on demand sent to the bridge as `refresh` commands, a chunk at a time (`MqttHub.async_read_job`)."""

    sent: int = 0  # messages of the chunks published
    asked: int = 0  # messages of the chunks answered, or given up after `REFRESH_TIMEOUT`
    read: set[str] = field(default_factory=set)  # keys the bridge says it read (`changed.refreshed`)
    # what the bridge could not read and why (`not_refreshed`, weishaupt2mqtt 0.2.0 and later); None while no result
    # carried it: every message was read, or the bridge (before 0.2.0) does not say
    not_read: list[dict[str, Any]] | None = None
    no_answer: int = 0  # messages of the chunks the bridge did not answer in time
    stop: bool = False


class MqttHub(Hub):
    """Push-based Hub backed by Home Assistant's MQTT integration and `weishaupt2mqtt`."""

    reads_listened = True  # the bridge's loop is the only reader: a read on demand asks for every row of its scope

    def __init__(self, hass: HomeAssistant, entry: WeishauptConfigEntry, base_topic: str, model: Model) -> None:
        super().__init__(hass, entry, None, model)  # type: ignore[arg-type]
        self.base_topic = (base_topic or DEFAULT_BASE_TOPIC).strip("/") or DEFAULT_BASE_TOPIC
        self._unsubs: list[CALLBACK_TYPE] = []
        # the passive messages the bridge says are no longer received (`_silent`, bridge 0.6.9), and since when
        self._silent: dict[str, float] = {}
        # those the bridge does not hold any more, started again since (`_judge`): silent when it has not given them after
        # `PASSIVE_MAX_AGE`, and when that was
        self._missing: dict[str, CALLBACK_TYPE] = {}
        self._lost: dict[str, float] = {}
        # the last state of each circuit: its text, the run of the bridge that gave it and the messages in it
        self._given: dict[str, tuple[str, str | None, set[str]]] = {}
        self._run: str | None = None  # the present run (`bridge/info`); a bridge before 0.6.9 names none
        self._away_since: float | None = None  # monotonic; None once the bridge gave a state again
        # the numbers of a fault the boilers send as their phase (`_phase_fault`, bridge 0.6.9)
        self._phase_faults: dict[str, int] = {}
        # what came for a message of `left_out`: from before the bridge left it out, or the first value of after, told
        # before `bridge/info` says so. Kept aside until that settles it
        self._held: dict[str, tuple[tuple[str, ...], float]] = {}
        self.on_left_out: Callable[[], None] | None = None  # `mismatches` changed after the set-up
        self._info_event = asyncio.Event()
        self.bridge_info: dict[str, Any] = {}
        # `available` is these: Home Assistant connected to the broker, `online` in the last `bridge/state` that came on
        # this connection (None: none yet), and the bridge heard on it, or not doubted for `ALIVE_LIMIT` yet. A connection
        # lost forgets what came: whatever the broker says next, and before or after what, is of the new one. The doubt
        # stays: only the bridge heard ends it, so that a broker that comes and goes does not start the limit again.
        self._connected = True  # nothing arrives without: the set-up waits for `bridge/info`
        self._bridge_state: str | None = None
        self._alive = False  # an unretained message of the bridge came on this connection
        self._doubt_since: float | None = None  # monotonic: the first `online` since the bridge was last heard
        self._doubt_over = False  # `ALIVE_LIMIT` has passed since
        self._doubt_timer: CALLBACK_TYPE | None = None
        self._ask_timer: CALLBACK_TYPE | None = None
        self._questions = 0  # questions sent on this connection
        self._started_up = False
        self._started_definitions: str | None = None  # the definitions the bridge announced when the entry set up
        self._reload_asked = False
        self._stop_event = asyncio.Event()
        self._former_keys = {m.renamed_from: key for key, m in model.messages.items() if m.renamed_from}
        self._former_circuits = model.former_circuits()
        self.bridge_circuits: set[str] = set()  # the circuits `bridge/info` lists, as the bridge names them
        # the tier of each setting as the bridge decides it from its own definitions (`bridge/metadata`, retained,
        # each message's `mqtt_level`: user, installer or readonly), by the key of this metadata
        self.bridge_levels: dict[str, str] = {}
        # the settings of a boiler the bridge writes (`boiler_write` there, bridge 0.8.0), and what it says of such writes
        # (`bridge/boiler_write`, retained)
        self.bridge_boiler: dict[str, dict[str, Any]] = {}
        self.boiler_state: dict[str, Any] = {}
        self._refreshes: dict[str, asyncio.Future[dict[str, Any]]] = {}  # correlation id -> its `bridge/result`
        self.device_read: dict[str, float] = {}  # messages of an entity's refresh, and when the bridge said it read them
        self._refresh_lock = asyncio.Lock()  # one chunk at a time on the bridge, writes in between
        self._refresh_task: asyncio.Task[None] | None = None  # sends what `homeassistant.update_entity` asks
        self._answered = 0.0  # time.time() of the last result of a `refresh`
        # read by the bridge, as its result says, and not published yet: who waits for the value
        self._unpublished: dict[str, list[asyncio.Future[None]]] = {}
        # messages the bridge publishes on topics of their own (`<circuit>/program/<id>`, `<circuit>/faults`), which
        # `refresh` does not publish again: a refresh of them would land in `<circuit>/state`
        self._own_topics = {key for group in model.groups.values() if group.family in ("program", "fault_history")
                            for key in model.group_keys(group)}
        # the pointer that orders the entries of a fault memory comes in `<circuit>/state`; asked without them, it would
        # name an entry from before the last fault as the most recent one
        self._pointers = {f"{g.circuit}/{g.pointer.message if g.pointer else 'FaultHistoryPointer'}"
                          for g in model.groups.values() if g.family == "fault_history"}

    def silent(self, key: str) -> bool:
        """The bridge alone knows: it publishes a state when a value changes, so that the time of a state says nothing
        of the age of a value (a quiet circuit sends none for hours). A bridge before 0.6.9 does not say."""
        return (key in self._silent or key in self._lost) and self.model.messages[key].passive

    def phase_fault(self, message: Message, values: tuple[str, ...]) -> int | None:
        """As the bridge says: it alone sees the bit of a WTC-A. A bridge before 0.6.9: from the published error bit."""
        said = self._phase_faults.get(message.key)
        return said if said is not None else super().phase_fault(message, values)

    async def async_setup(self, expected: set[str] | None = None) -> None:
        """Subscribe to `weishaupt2mqtt` topics and wait for the retained `bridge/info` message."""
        if not await mqtt.async_wait_for_mqtt_client(self.hass):
            raise ConfigEntryNotReady("MQTT integration is not connected")

        base = self.base_topic
        self._unsubs.append(mqtt.async_subscribe_connection_status(self.hass, self._on_connection))
        self._unsubs.append(await mqtt.async_subscribe(self.hass, f"{base}/bridge/state", self._on_bridge_state, qos=1))
        self._unsubs.append(await mqtt.async_subscribe(self.hass, f"{base}/bridge/info", self._on_bridge_info, qos=1))
        self._unsubs.append(await mqtt.async_subscribe(self.hass, f"{base}/bridge/metadata", self._on_bridge_metadata,
                                                       qos=1))
        self._unsubs.append(await mqtt.async_subscribe(self.hass, f"{base}/bridge/boiler_write", self._on_boiler_state,
                                                       qos=1))
        self._unsubs.append(await mqtt.async_subscribe(self.hass, f"{base}/+/state", self._on_circuit_state, qos=0))
        self._unsubs.append(await mqtt.async_subscribe(self.hass, f"{base}/+/program/+", self._on_program, qos=0))
        self._unsubs.append(await mqtt.async_subscribe(self.hass, f"{base}/+/faults", self._on_faults, qos=0))
        self._unsubs.append(await mqtt.async_subscribe(self.hass, f"{base}/+/result", self._on_result, qos=1))

        try:
            await asyncio.wait_for(self._info_event.wait(), timeout=MQTT_STARTUP_TIMEOUT)
        except TimeoutError as err:
            self.async_close()
            raise ConfigEntryNotReady(
                f"No weishaupt2mqtt bridge info received on {base}/bridge/info within {MQTT_STARTUP_TIMEOUT:.0f}s "
                "(is the bridge running, and Home Assistant connected to its MQTT broker?)"
            ) from err

        self._settle_available()
        self._started_up = True

    @property
    def bridge_major(self) -> int | None:
        """The first number of the definitions the bridge runs (`bridge/info`), None when it does not say."""
        try:
            return version_tuple(str(self.bridge_info.get("definitions_version", "")))[0]
        except ValueError:
            return None

    @property
    def bridge_version(self) -> tuple[int, ...] | None:
        """The version of the definitions the bridge runs (`bridge/info`, `3.9.0` -> (3, 9, 0), a pre-release
        `4.0.0-rc.1` -> (4, 0, 0)), None when it does not say."""
        try:
            return version_tuple(str(self.bridge_info.get("definitions_version", "")))
        except ValueError:
            return None

    def _apply_bridge_info(self, data: dict[str, Any]) -> None:
        self.bridge_info = data
        # the switch *Writes* shows the bridge's own guard, which `bridge/info` gives after each start of the bridge and
        # each change on `bridge/config/set` (from any client): a bridge restarted or switched by another client while
        # this entry runs would otherwise leave the switch on a state the bridge no longer holds
        writes = data.get("writes")
        if isinstance(self.writer, MqttWriter) and isinstance(writes, dict) and isinstance(writes.get("enabled"), bool):
            self.writer.follow_bridge(writes["enabled"])
        # and its hourly limit (`writes.max_per_hour`, the add-on option `max_writes_per_hour`), which the bridge
        # enforces: the switch's `max_writes_per_hour` and the guard here show it, not the entry's own option
        if isinstance(self.writer, MqttWriter) and isinstance(writes, dict) and "max_per_hour" in writes:
            self.writer.follow_bridge_limit(writes["max_per_hour"])
        self._follow_left_out(data.get("mismatched_messages"))
        circuits_list = list(data.get("circuits") or [])
        # a bridge on older definitions lists a circuit a release renamed under its former name (`sol` before 3.7.0):
        # it is the circuit of now; its state keys are taken under their new names (`_former_keys`), and the reads on
        # demand ask it for the former ones (`_bridge_name`)
        self.bridge_circuits = set(circuits_list)
        circuits_set = {self._former_circuits.get(c, c) for c in circuits_list}

        addresses: dict[str, BusAddress] = {"31": BusAddress("31", "master", own=True)}
        for dev in self.model.devices.values():
            for c in dev.circuits:
                if c.circuit in circuits_set and c.address != "fe":
                    addresses[c.address.lower()] = BusAddress(
                        c.address.lower(), "slave", manufacturer="Kromschroeder", ident="W",
                        # in ebusd's form (`ZZ.ID.CIRCUIT…`): the device watch tells `bc1` from `ob` at `08` by it
                        files=(f"weishaupt2mqtt/{c.file}.csv",),
                    )
        version = data.get("ebusd_version") or f"weishaupt2mqtt {data.get('bridge_version', '')}".strip()
        self.info = EbusdInfo(version=str(version), signal=bool(data.get("bus_signal", True)), addresses=addresses)
        self.build_capability = str(data.get("run_time_checksum", "unknown"))
        if self.writer is not None:
            self.writer.capability = self.build_capability

        slaves = {a.address for a in addresses.values() if a.role == "slave" and not a.own}
        # the bridge reads the circuit of the file ebusd loaded at an address two devices share (`bc1`, `ob`)
        reads_at: dict[str, set[str]] = {}
        for dev in self.model.devices.values():
            for c in dev.circuits:
                if c.circuit in circuits_set and c.address != "fe":
                    reads_at.setdefault(c.address.lower(), set()).add(c.circuit)
        present = self.model.present_devices(slaves, reads_at)
        # an address ebusd loaded no file for yet: the bridge lists the circuits it may be as waiting
        waiting = set(data.get("circuits_waiting") or [])
        # the boilers ebusd has no definitions for (bridge 0.6.5; not known before): they answer without a file of the
        # metadata, whatever circuit the bridge still lists there from before
        foreign = data.get("boilers_without_definitions")
        foreign = {a.lower() for a in foreign if isinstance(a, str)} if isinstance(foreign, list) else set()
        self.update_boilers(slaves | foreign | {c.address.lower() for dev in self.model.devices.values()
                                                for c in dev.circuits if c.circuit in waiting},
                            {a: c for a, c in reads_at.items() if a not in foreign}, registered(self.hass, self.entry))

        self.field_checks = data.get("field_checks") is True
        if not self._started_up:
            self.devices = present
            self.unknown_slaves = []
            self.circuits = circuits_set
            self.scan_incomplete = []
            # the hypotheses (definitions 4.0.0): only when the bridge reads them (its experimental reads on) and
            # ebusd lists them (granted NOT_YET_CONFIRMED)
            self.experimental_reads = experimental_reads_on(data)
            self.usable = {
                key for key, message in self.model.messages.items()
                if message.circuit in circuits_set and (message.read or message.passive)
                and (not message.experimental or self.experimental_reads)
            }
            if (self.bridge_major or 0) < 3:  # the bridge decodes the status broadcast as `broadcast/KaStatus`
                self.usable -= MESSAGES_SINCE_3
            self.usable -= superseded(self.usable)
            # where the bridge says a heating module answers for a room unit (bridge 0.6.2, circuit 4)
            self.module_circuits = set(data.get("module_circuits") or []) & set(MODULE_ANSWERS) & circuits_set
            self.omitted = self.model.module_left_out(self.module_circuits) \
                | self.model.not_for_the_boiler(circuits_set, False)  # the bridge names no other device at 15
            self.usable -= self.omitted
            # what ebusd holds only with another automat on the bus (definitions 4.7.0)
            self.usable -= {key for key, address in NEEDS_DEVICE_AT.items() if address not in slaves}
            # the bridge reads ebusd, which decodes the status broadcast as the hub's ebusd would; from 0.4.0 it says
            # whether ebusd lists `ka/Status` next to a boiler's own status (definitions 3.2.0 and later)
            self.manager_status = bool(data.get("manager_status"))
            self.not_established = sorted(status_not_established(circuits_set, self.manager_status)
                                          & set(self.model.messages))
            self.usable -= set(self.not_established)
            self._started_definitions = str(data.get("definitions_version") or "") or None
            self._info_event.set()
        else:
            # what is read and written was decided on the announcement the entry set up with: a bridge that now
            # runs other definitions (its add-on rebuilt while Home Assistant runs, 2.x -> 3.x) or found another
            # device needs the entry set up again. Once: repeated announcements wait for that reload.
            if self._reload_asked or self.entry.state is not ConfigEntryState.LOADED:
                return
            announced = str(data.get("definitions_version") or "") or None
            new_devices = set(present) - set(self.devices)
            if announced != self._started_definitions:
                _LOGGER.info("MQTT bridge now runs definitions %s (%s at set-up): reloading entry", announced,
                             self._started_definitions)
            elif new_devices:
                _LOGGER.info("MQTT bridge discovered new device(s) %s: reloading entry", ", ".join(sorted(new_devices)))
            elif experimental_reads_on(data) != self.experimental_reads and self.model.hypotheses:
                _LOGGER.info("MQTT bridge turned its experimental reads %s: reloading entry",
                             "on" if experimental_reads_on(data) else "off")
            else:
                return
            self._reload_asked = True
            self.hass.config_entries.async_schedule_reload(self.entry.entry_id)

    def _key_now(self, key: str) -> str:
        """The key of a message a bridge on older definitions names as they did (`sol/…` before 3.7.0)."""
        circuit, _, name = key.partition("/")
        key = f"{self._former_circuits.get(circuit, circuit)}/{name}"
        return self._former_keys.get(key, key)

    @callback
    def _follow_left_out(self, said: object) -> None:
        """The messages the bridge leaves out (`mismatched_messages`, after bridge 0.6.9): its ebusd has them with other
        fields than its metadata. Their entities stay, without a value, until it reads them again; it finds that by itself,
        within minutes. A weekly program with one such slot is left out whole. An older bridge does not say."""
        named = {self._key_now(key) for key in said if isinstance(key, str)} if isinstance(said, list) else set()
        mismatches = [Mismatch(key, "left_out", "the bridge's ebusd has other fields than the bridge's metadata")
                      for key in sorted(named)]
        if mismatches == self.mismatches:
            return
        self.mismatches = mismatches
        if named:
            _LOGGER.warning("The bridge does not read %s: its ebusd has other fields than its metadata",
                            ", ".join(sorted(named)))
        before, self.left_out = self.left_out, (named & set(self.model.messages)).union(
            *(group.members for group in self.model.groups.values()
              if group.family == "program" and not named.isdisjoint(group.members)))
        for key in self.left_out - before:
            self.restored.discard(key)
            self._silent.pop(key, None)
            self._phase_faults.pop(key, None)
            self._not_missing(key)
            if self.readings.pop(key, None) is not None:
                self._notify(key)
        for key in before - self.left_out:
            if (held := self._held.pop(key, None)) is not None:
                self.store(key, *held)
        if self._started_up and self.on_left_out is not None:
            self.on_left_out()
        self._tell()

    @callback
    def _on_bridge_state(self, msg: mqtt.ReceiveMessage) -> None:
        self._bridge_state = str(msg.payload).strip().lower()
        self._heard(msg)
        self._settle_available()

    @callback
    def _heard(self, msg: mqtt.ReceiveMessage) -> None:
        """A message under the topics of the bridge. Unretained, the bridge sent it on this connection: it was connected to
        this very broker, which tells its end (`offline`, the last will). One is thus enough until the connection is lost.
        Not `offline`: the broker sends it for a dead bridge. Not an empty one: any client clears a topic with it."""
        if self._alive or msg.retain or str(msg.payload).strip().lower() in ("", "offline"):
            return
        self._alive = True
        self._settle_available()

    @callback
    def _doubt(self) -> None:
        """`online`, and the bridge not heard: ask it, and give it until `ALIVE_LIMIT` after the first such `online`."""
        if self._doubt_since is None:
            self._doubt_since = time.monotonic()

            @callback
            def over(_now: datetime) -> None:
                self._doubt_timer, self._doubt_over = None, True
                self._settle_available()

            self._doubt_timer = async_call_later(
                self.hass, ALIVE_LIMIT, HassJob(over, "weishaupt bridge not heard", cancel_on_shutdown=True))
        if self._ask_timer is None:
            self._ask_timer = async_call_later(self.hass, ALIVE_ASK[min(self._questions, len(ALIVE_ASK) - 1)],
                                               HassJob(self._ask, "weishaupt ask the bridge", cancel_on_shutdown=True))

    @callback
    def _ask(self, _now: datetime) -> None:
        self._ask_timer = None
        self._questions += 1
        self.entry.async_create_background_task(self.hass, self._async_ask(), "weishaupt ask the bridge")
        self._settle_available()  # the next question

    async def _async_ask(self) -> None:
        """A command that names nothing to do: every bridge answers it, and neither changes nor reads anything."""
        try:
            await self.async_command(f"{self.base_topic}/bridge/config/set", {"correlation_id": uuid.uuid4().hex[:12]})
        except HomeAssistantError as err:
            _LOGGER.debug("the bridge could not be asked whether it is there: %s", err)

    @callback
    def _stop_asking(self) -> None:
        self._questions = 0
        if self._ask_timer is not None:
            self._ask_timer()
            self._ask_timer = None

    @callback
    def _end_doubt(self) -> None:
        self._stop_asking()
        self._doubt_since, self._doubt_over = None, False
        if self._doubt_timer is not None:
            self._doubt_timer()
            self._doubt_timer = None

    @callback
    def _on_connection(self, connected: bool) -> None:
        """Home Assistant connected to the MQTT broker, or cut from it: no message says so, not even the bridge's last
        will. What waits for an answer of the bridge ends, since the answer is lost."""
        if self.hass.is_stopping:
            return  # the values stay as they were, as those of Home Assistant's own MQTT entities do
        self._connected = connected
        if connected and isinstance(self.writer, MqttWriter):
            self.writer.connection_back()
        if not connected:
            self._bridge_state, self._alive = None, False
            for waiting in self._refreshes.values():
                if not waiting.done():
                    waiting.set_result(LOST)
            if isinstance(self.writer, MqttWriter):
                self.writer.connection_lost()
        before = self.available
        self._settle_available()
        if self.available == before:
            self._tell()  # the panel names what is missing (`away`)

    @property
    def connected(self) -> bool:
        """Whether Home Assistant is connected to the MQTT broker."""
        return self._connected

    @property
    def away(self) -> str:
        return "bridge_unavailable" if self._connected else "broker_unavailable"

    @callback
    def _settle_available(self) -> None:
        online = self._connected and self._bridge_state == "online"
        avail = online and (self._alive or not self._doubt_over)
        # the bridge went when it was last known to be there: not later because an `online` in doubt came since
        if not avail and (self._away_since is None or (self.available and self._doubt_since is None)):
            self._away_since = time.monotonic() if self._doubt_since is None else self._doubt_since
        if self._alive:
            self._end_doubt()
        elif online:
            self._doubt()
        else:
            self._stop_asking()
        if self.available != avail:
            self.available = avail
            if not avail:
                self._release(*self._waits)
            for update in list(self._availability_listeners):
                update()
            for observer in list(self._observers):  # the panel
                observer(None)

    @callback
    def _now_missing(self, key: str) -> None:
        """The bridge, started again, holds no value of this passive message: the device may have gone silent before it
        could say so. The value received before stays `PASSIVE_MAX_AGE` from when the bridge went, unless it gives one."""
        if key in self._missing or key in self._lost:
            return
        away = 0.0 if self._away_since is None else time.monotonic() - self._away_since

        @callback
        def too_old(_now: datetime | None = None) -> None:
            self._missing.pop(key, None)
            if (reading := self.readings.get(key)) is not None:
                self._lost[key] = reading.when
                self._notify(key)

        if away >= PASSIVE_MAX_AGE:
            too_old()
        else:
            self._missing[key] = async_call_later(self.hass, PASSIVE_MAX_AGE - away, too_old)

    @callback
    def _not_missing(self, key: str) -> None:
        if (cancel := self._missing.pop(key, None)) is not None:
            cancel()
        if self._lost.pop(key, None) is not None:
            self._notify(key)

    @callback
    def _judge(self, circuit: str) -> None:
        """Which passive messages of `circuit` the bridge holds: those of a state its present run gave, which are as good as
        its `_silent` says. The broker also keeps the states of an earlier run, and Home Assistant gets them, `bridge/info`
        and `bridge/state` in any order when it connects again: only the run tells them apart."""
        _, run, given = self._given[circuit]
        for key in self.readings:
            name = key.removeprefix(f"{circuit}/")
            if name == key or not self.model.messages[key].passive:
                continue
            # a boiler sends its load only while heat is asked of it: missing beside its status, it is not silent
            status = f"{circuit}/{_LOAD.sub(r'\1Status', name)}"
            if run == self._run and (key in given or status in given):
                self._not_missing(key)
            else:
                self._now_missing(key)

    @callback
    def _on_bridge_info(self, msg: mqtt.ReceiveMessage) -> None:
        self._heard(msg)
        try:
            data = json.loads(msg.payload)
        except (ValueError, TypeError):
            return
        if isinstance(data, dict):
            self._apply_bridge_info(data)
            run = data.get("run")
            if run != self._run:
                self._run = run
                for circuit in self._given:
                    self._judge(circuit)

    @callback
    def _on_bridge_metadata(self, msg: mqtt.ReceiveMessage) -> None:
        """The bridge's metadata (`bridge/metadata`, retained, every bridge version): keep the tier it gives each
        message, the topic a write must take there, whatever definitions this entry and the bridge each run."""
        self._heard(msg)
        try:
            data = json.loads(msg.payload)
        except (ValueError, TypeError):
            return
        messages = data.get("messages") if isinstance(data, dict) else None
        if not isinstance(messages, dict):
            return
        levels: dict[str, str] = {}
        self.bridge_boiler = {self._key_now(str(key)): message["boiler_write"] for key, message in messages.items()
                              if isinstance(message, dict) and isinstance(message.get("boiler_write"), dict)}
        for key, message in messages.items():
            level = message.get("mqtt_level") if isinstance(message, dict) else None
            if level not in ("user", "installer", "readonly") or "/" not in str(key):
                continue
            levels[self._key_now(str(key))] = level
        self.bridge_levels = levels

    @callback
    def _on_boiler_state(self, msg: mqtt.ReceiveMessage) -> None:
        self._heard(msg)
        try:
            data = json.loads(msg.payload)
        except (ValueError, TypeError):
            data = None
        self.boiler_state = data if isinstance(data, dict) else {}
        follow_block(self)
        if isinstance(self.writer, MqttWriter):
            self.writer.boiler.take_state(self.boiler_state)

    def installer_topic(self, spec: WriteSpec) -> bool:
        """Whether a write of `spec` goes to `<circuit>/installer/set`: as the bridge's metadata says, else as this
        entry's metadata says (`spec.installer`: write.level from 4.0.0, the risk class before)."""
        level = self.bridge_levels.get(spec.key)
        return level == "installer" if level in ("user", "installer") else spec.installer

    @callback
    def _on_circuit_state(self, msg: mqtt.ReceiveMessage) -> None:
        self._heard(msg)
        parts = msg.topic.removeprefix(f"{self.base_topic}/").split("/")
        if len(parts) != 2 or parts[1] != "state" or parts[0] == "bridge":
            return
        circuit = parts[0]
        if self._former_circuits.get(circuit) in self.bridge_circuits:
            # the former circuit a bridge also publishes for clients of the earlier release (bridge 0.4.5: `sol`
            # beside `wrsol`): the circuit of now is read, the copy is not
            return
        try:
            data = json.loads(msg.payload)
        except (ValueError, TypeError):
            return
        if not isinstance(data, dict):
            return
        run = data.get("_run")
        known = self._given.get(circuit)
        if msg.retain and known is not None and known[0] == msg.payload:
            return  # the broker repeats what it kept, when Home Assistant connects to it again
        if not msg.retain and run == self._run:
            self._away_since = None
        said = data.get("_silent")
        silent = {name: _time_of(since) for name, since in said.items()} if isinstance(said, dict) else {}
        faults = data.get("_phase_fault")
        faults = faults if isinstance(faults, dict) else {}
        given: set[str] = set()
        for msg_name, val in data.items():
            if msg_name.startswith("_"):
                continue
            key = f"{circuit}/{msg_name}"
            message = self.model.messages.get(key)
            if message is None:  # a bridge on older definitions publishes a renamed message under its former name
                key = self._former_keys.get(key, key)
                message = self.model.messages.get(key)
            if message is None:
                continue
            given.add(key)
            if message.passive and msg_name in silent:
                self._silent[key] = silent[msg_name]
            else:
                self._silent.pop(key, None)
            if isinstance(fault := faults.get(msg_name), int):
                self._phase_faults[key] = fault
            else:
                self._phase_faults.pop(key, None)
            # a silent message keeps the time of its last telegram, not that of the state that repeats it
            self.store(key, _decode_mqtt_message(message, val), self._silent.get(key))
        for key in [k for k in self._held if k.startswith(f"{circuit}/") and k not in given | self._own_topics]:
            del self._held[key]  # taken out of the state: it was from before
        self._given[circuit] = (msg.payload, run, given)
        self._judge(circuit)

    @callback
    def _on_program(self, msg: mqtt.ReceiveMessage) -> None:
        self._heard(msg)
        parts = msg.topic.removeprefix(f"{self.base_topic}/").split("/")
        if len(parts) != 3 or parts[1] != "program":
            return
        circuit, prog_id = parts[0], parts[2]
        group = self.model.groups.get(f"{circuit}/{prog_id}")
        if group is None:
            return
        if not msg.payload:  # cleared: a program the bridge leaves out
            for key in group.members:
                self._held.pop(key, None)
            return
        try:
            data = json.loads(msg.payload)
        except (ValueError, TypeError):
            return
        if not isinstance(data, dict):
            return
        days = data.get("days")
        if not isinstance(days, dict):
            return
        for slot_key in group.members:
            message = self.model.messages.get(slot_key)
            if message is None:
                continue
            pos = message.position or {}
            day = pos.get("day")
            slot_num = pos.get("slot")
            day_ranges = days.get(str(day)) if day is not None else None
            if isinstance(day_ranges, list) and isinstance(slot_num, int) and 1 <= slot_num <= len(day_ranges):
                part = str(day_ranges[slot_num - 1])
                if "-" in part:
                    from_t, to_t = (p.strip() for p in part.split("-", 1))
                    slot_map = {"totime": to_t, "toenabled": "Enabled", "fromtime": from_t, "fromenabled": "Enabled"}
                else:
                    slot_map = {"totime": "00:00", "toenabled": "Disabled", "fromtime": "00:00", "fromenabled": "Disabled"}
            else:
                slot_map = {"totime": "00:00", "toenabled": "Disabled", "fromtime": "00:00", "fromenabled": "Disabled"}
            values = tuple(slot_map.get(f.name, "0" if f.guard else "") for f in message.fields)
            self.store(slot_key, values)

    @callback
    def _on_faults(self, msg: mqtt.ReceiveMessage) -> None:
        """`<circuit>/faults` of the bridge: its fault memory, back into readings of the members of the group (and
        of the messages that continue them), so that the fault-history sensor and the panel read it as from ebusd.
        The bridge leaves empty entries out: they read number 0 here. The pointer and the counters come with
        `<circuit>/state`."""
        self._heard(msg)
        parts = msg.topic.removeprefix(f"{self.base_topic}/").split("/")
        if len(parts) != 2 or parts[1] != "faults":
            return
        group = next((g for g in self.model.groups.values()
                      if g.circuit == parts[0] and g.family == "fault_history"), None)
        try:
            data = json.loads(msg.payload)
        except (ValueError, TypeError):
            return
        if group is None or not isinstance(data, dict) or not isinstance(data.get("history"), list):
            return
        by_slot = {e["slot"]: e for e in data["history"] if isinstance(e, dict) and isinstance(e.get("slot"), int)}
        more = self.model.continuations(group)
        for key in group.members:
            message = self.model.messages[key]
            entry = by_slot.get((message.position or {}).get("n"))
            if entry is None and key in self.left_out:
                continue  # not empty: not read
            self.store(key, _fault_values(message, entry, member=True))
            for other in more.get(key, ()):
                if entry is None or any(f.name in entry for f in other.fields if f.shown):
                    self.store(other.key, _fault_values(other, entry, member=False))

    @callback
    def _on_result(self, msg: mqtt.ReceiveMessage) -> None:
        self._heard(msg)
        parts = msg.topic.removeprefix(f"{self.base_topic}/").split("/")
        if len(parts) != 2 or parts[1] != "result":
            return
        try:
            data = json.loads(msg.payload)
        except (ValueError, TypeError):
            return
        if not isinstance(data, dict):
            return
        # the result of a read on demand: a read, so whether writes are enabled or not
        if parts[0] == "bridge" and (waiting := self._refreshes.pop(str(data.get("correlation_id")), None)):
            if not waiting.done():
                self._answered = time.time()
                waiting.set_result(data)
            return
        if isinstance(self.writer, MqttWriter):
            self.writer.handle_result(parts[0], data)

    # ---- reads on demand: `refresh` of the bridge -------------------------------------------------------------------

    async def async_read_now(self, keys: Iterable[str]) -> None:
        """The bridge reads what it is asked, whether an entity listens to it or not."""
        await self.async_refresh(keys)

    def _refreshable(self, key: str) -> bool:
        """Whether `refresh` can read this message: one the bridge reads, published in `<circuit>/state`, and that
        means something without the messages it cannot read."""
        return super()._refreshable(key) and key not in self._own_topics | self._pointers | self.left_out

    def to_read_once(self, keys: tuple[str, ...] | list[str]) -> list[str]:
        """What a read on demand asks the bridge: what it can refresh, not in a read on demand running already."""
        running = {key for job in self.read_jobs.values() if job.ended is None for key in job.keys}
        return [key for key in keys if self._refreshable(key) and key not in running]

    def queue_state(self) -> dict[str, Any]:
        """The bridge reads on demand at once, between the reads of its loop: nothing to wait behind here."""
        return {"ahead": 0, "first_pass": False, "gap": REFRESH_SECONDS_PER_ITEM}

    @callback
    def async_read_once(self, keys: tuple[str, ...]) -> int:
        """Ask the bridge to read these messages now. The weekly programs and the fault memory come on their own
        topics, at the bridge's pace: `refresh` does not read them."""
        return len(self.async_read_job(list(keys)).keys)

    @callback
    def async_read_job(self, keys: list[str]) -> ReadJob:
        """Read these messages now through the bridge, as one job the panel follows and can stop."""
        queued = self.to_read_once(keys)
        for old in [j.id for j in self.read_jobs.values() if j.ended is not None and time.time() - j.ended > 600]:
            del self.read_jobs[old]
        self._job_counter += 1
        job = BridgeRead(f"read{self._job_counter}", tuple(queued), time.time())
        self.read_jobs[job.id] = job
        if queued:
            self.entry.async_create_background_task(self.hass, self._async_run_job(job), f"weishaupt {job.id}")
        else:
            job.ended = time.time()
        return job

    def job_progress(self, job: ReadJob) -> dict[str, Any]:
        if not isinstance(job, BridgeRead):
            return super().job_progress(job)
        return {"id": job.id, "total": len(job.keys), "done": job.asked, "read": len(job.read),
                "stopped": job.stopped, "ended": job.ended is not None, "not_read": job.not_read,
                "no_answer": job.no_answer}

    @callback
    def async_stop_job(self, job_id: str) -> ReadJob | None:
        """Send no further chunk; the chunk the bridge is reading finishes, and ends the job."""
        job = self.read_jobs.get(job_id)
        if not isinstance(job, BridgeRead):
            return job
        if job.ended is None and not job.stop:
            job.stop = True
            job.stopped = len(job.keys) - job.sent
        self._tell()
        return job

    def _tell(self) -> None:
        """Tell the panel how the reads on demand stand (it asks for `jobs` with each event)."""
        for observer in list(self._observers):
            observer(None)

    def _bridge_name(self, key: str) -> str:
        """The name the bridge knows a message by: its former name on definitions before 3.0.0 (a bridge before
        0.2.0 skips a name it does not know)."""
        message = self.model.messages[key]
        if (self.bridge_major or 0) < 3 and message.renamed_from:
            return message.renamed_from
        if message.renamed_from and message.circuit not in self.bridge_circuits \
                and message.renamed_from.partition("/")[0] in self.bridge_circuits:
            return message.renamed_from  # a circuit the bridge still knows by its former name (`sol`, 3.6 and older)
        return key

    @property
    def refreshing(self) -> asyncio.Lock:
        """Held while a chunk of a read on demand is with the bridge: a write waits for it (`MqttWriter`)."""
        return self._refresh_lock

    @asynccontextmanager
    async def _bridge_turn(self) -> AsyncIterator[None]:
        """The bridge for one chunk, once the writes sent meanwhile have their result: also those asked while this
        chunk waited behind another one."""
        while True:
            while isinstance(self.writer, MqttWriter) and self.writer.waiting:
                await asyncio.sleep(0.2)
            async with self._refresh_lock:
                if isinstance(self.writer, MqttWriter) and self.writer.waiting:
                    continue
                yield
                return

    async def async_command(self, topic: str, payload: dict[str, Any]) -> None:
        """Send a command: at most once, and now or never. With QoS 1 the MQTT client keeps what the broker did not
        acknowledge, also what it was given without a connection, and sends it once connected again: a write told as
        failed would be carried out later, or a second time."""
        if not self._connected:
            raise NotSent("Home Assistant is not connected to the MQTT broker: nothing sent")
        await mqtt.async_publish(self.hass, topic, json.dumps(payload), qos=0, retain=False)

    async def _async_run_job(self, job: BridgeRead) -> None:
        try:
            for start in range(0, len(job.keys), REFRESH_CHUNK):
                if job.stop or self._stop_event.is_set():
                    break
                chunk = job.keys[start:start + REFRESH_CHUNK]
                if not self.available or job.no_answer:
                    # the bridge is offline, or did not answer the last chunk: the rest would wait as long each
                    job.no_answer += len(job.keys) - start
                    job.sent = job.asked = len(job.keys)
                    break
                async with self._bridge_turn():
                    job.sent += len(chunk)
                    try:
                        await self._async_refresh(job, chunk)
                    except HomeAssistantError as err:  # the connection went while the chunk waited for its turn
                        _LOGGER.debug("refresh not sent to the bridge: %s", err)
                        job.no_answer += len(chunk)
                job.asked += len(chunk)
                if start + REFRESH_CHUNK < len(job.keys):
                    self._tell()
        finally:
            job.ended = job.ended or time.time()
            self._tell()

    def restore(self, readings: dict[str, Reading]) -> None:
        super().restore({key: reading for key, reading in readings.items() if key not in self.left_out})

    def store(self, key: str, values: tuple[str, ...], when: float | None = None) -> None:
        if key in self.left_out:
            self._held[key] = (values, when or time.time())
            return
        super().store(key, values, when)
        self._release(*self._unpublished.pop(key, ()))

    @callback
    def _serve_refresh(self) -> None:
        if self._refresh_task is None or self._refresh_task.done():
            self._refresh_task = self.entry.async_create_background_task(
                self.hass, self._async_serve_refresh(), "weishaupt refresh of entities")

    async def _async_serve_refresh(self) -> None:
        """Send what `homeassistant.update_entity` asks (`async_refresh`), a chunk at a time, between the chunks of the
        panel's reads on demand and after a write. The caller is told once the bridge has published the value."""
        await asyncio.sleep(0)  # the entities named in one call ask one after another: they go in the same chunks
        asked: dict[str, asyncio.Future[None]] = {}
        try:
            while self._refresh and self.available:
                async with self._bridge_turn():
                    if not self.available:  # gone while a chunk of the panel was being read
                        break
                    chunk = tuple(self._refresh)[:REFRESH_CHUNK]
                    asked = {key: self._refresh.pop(key) for key in chunk}
                    job = BridgeRead("entities", chunk, time.time())
                    await self._async_refresh(job, chunk)
                for item in job.not_read or ():
                    _LOGGER.debug("%s: not read by the bridge (%s)", item["key"], item["detail"] or item["reason"])
                for key in job.read:
                    self.device_read[key] = self._answered
                    # any `<circuit>/state` holds the key: only one that came after the result has the value read
                    if (reading := self.readings.get(key)) is None or reading.when < self._answered:
                        self._unpublished.setdefault(key, []).append(asked.pop(key))
                self._release(*asked.values())
                if job.no_answer:
                    break
        except HomeAssistantError as err:
            _LOGGER.warning("refresh not sent to the bridge: %s", err)
        finally:
            self._release(*asked.values(), *self._refresh.values())
            self._refresh.clear()

    async def _async_refresh(self, job: BridgeRead, chunk: tuple[str, ...]) -> None:
        """One `refresh` command and its result. The values come after the result, in `<circuit>/state`."""
        sent = {self._bridge_name(key): key for key in chunk}
        cid = uuid.uuid4().hex[:12]
        waiting: asyncio.Future[dict[str, Any]] = asyncio.get_running_loop().create_future()
        self._refreshes[cid] = waiting
        try:
            await self.async_command(f"{self.base_topic}/bridge/config/set",
                                     {"refresh": list(sent), "correlation_id": cid})
            result = await asyncio.wait_for(waiting, timeout=REFRESH_TIMEOUT)
        except TimeoutError:
            job.no_answer += len(chunk)
            _LOGGER.warning("MQTT bridge did not answer a refresh of %d message(s) within %.0f s",
                            len(chunk), REFRESH_TIMEOUT)
            return
        finally:
            self._refreshes.pop(cid, None)
        if result is LOST:
            job.no_answer += len(chunk)
            return

        def key_of(name: Any) -> str | None:
            name = str(name)
            found = name if name in chunk else sent.get(name) or self._former_keys.get(name)
            return found if found in chunk else None

        changed = result.get("changed") if isinstance(result.get("changed"), dict) else {}
        refreshed = changed.get("refreshed") if isinstance(changed.get("refreshed"), list) else []
        job.read.update(key for name in refreshed if (key := key_of(name)))
        if result.get("status") != "ok":  # the whole command refused (it should not be: the payload is ours)
            job.not_read = [*(job.not_read or ()), *({"key": key, "reason": str(result.get("reason") or "error"),
                                                      "detail": result.get("detail")}
                                                     for key in chunk if key not in job.read)]
        elif isinstance(result.get("not_refreshed"), list):
            job.not_read = [*(job.not_read or ()), *({"key": key_of(item.get("item")) or str(item.get("item")),
                                                      "reason": str(item.get("reason") or ""),
                                                      "detail": item.get("detail")}
                                                     for item in result["not_refreshed"] if isinstance(item, dict))]

    async def async_run(self) -> None:
        """Stay active while MQTT subscriptions push live updates."""
        try:
            await self._stop_event.wait()
        except asyncio.CancelledError:
            pass
        finally:
            self.async_close()

    async def async_bridge_report(self, timeout: float) -> dict[str, Any]:
        """Ask the bridge to read the installation report's list (`report` of `bridge/config/set`, bridge 0.3.0 and
        later) and return its `bridge/result`. The bridge holds its own copy of the list: nothing but `true` is
        sent. TimeoutError when it does not answer in time, or cannot: Home Assistant is cut from the broker."""
        return await self._ask_bridge({"report": True}, timeout)

    async def async_bridge_check(self, keys: list[str], timeout: float) -> dict[str, Any]:
        """Ask the bridge to read a few messages now, with their bytes (`check` of `bridge/config/set`, a bridge that
        announces `field_checks`), and return its `bridge/result`. TimeoutError as `async_bridge_report`."""
        return await self._ask_bridge({"check": keys}, timeout)

    async def _ask_bridge(self, command: dict[str, Any], timeout: float) -> dict[str, Any]:
        cid = uuid.uuid4().hex[:12]
        waiting: asyncio.Future[dict[str, Any]] = asyncio.get_running_loop().create_future()
        self._refreshes[cid] = waiting
        try:
            await self.async_command(f"{self.base_topic}/bridge/config/set", {**command, "correlation_id": cid})
            answer = await asyncio.wait_for(waiting, timeout=timeout)
        except HomeAssistantError as err:
            raise TimeoutError(str(err)) from err
        finally:
            self._refreshes.pop(cid, None)
        if answer is LOST:
            raise TimeoutError(LOST["detail"])
        return answer

    @callback
    def async_close(self) -> None:
        self._stop_event.set()
        self._end_doubt()
        for cancel in self._missing.values():
            cancel()
        self._missing.clear()
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        for waiting in self._refreshes.values():
            waiting.cancel()
        self._refreshes.clear()
        super().async_close()


class MqttWriter(Writer):
    """Writer that delegates setting and program writes to `weishaupt2mqtt` over MQTT."""

    def __init__(self, hass: HomeAssistant, hub: MqttHub, options: dict[str, Any]) -> None:
        super().__init__(hass, hub, options)
        self._mqtt_hub = hub
        self._inflight: dict[str, asyncio.Future[dict[str, Any]]] = {}
        self._queued = 0  # writes waiting for the chunk of a read on demand being read
        self.boiler: BoilerSettings = BoilerSettings(hub, self)
        self._off_owed = False  # the bridge could not be told that writes are off after a start (`start_off`)

    async def async_setup(self) -> None:
        self.guard.restore(await self._store.async_load())
        self.changes = await async_load_changes(self.hass, self.hub.entry.entry_id)
        self.specs, self.not_writable = _mqtt_write_specs(self.hub.model, self.hub.circuits, self.hub.usable,
                                                          self._mqtt_hub.bridge_major, self._mqtt_hub.bridge_version)
        self.programs, self.slot_specs = _mqtt_program_specs(self.hub.model, self.hub.circuits, self.hub.usable)
        self.clock_writable = False
        self.capability = self.hub.build_capability
        # the bridge's limit, from the `bridge/info` the hub set up with (it came before this writer existed)
        writes = self._mqtt_hub.bridge_info.get("writes")
        if isinstance(writes, dict) and "max_per_hour" in writes:
            self.follow_bridge_limit(writes["max_per_hour"])
        self._watch_versions()
        await self.put_back.async_setup()
        self.boiler.restore(await async_load_boiler_open(self.hass, self.hub.entry.entry_id))

    def read_since(self, key: str, asked: float) -> bool:
        """Every state of a circuit repeats its values: only the result of a `refresh` says that one was read, and the
        state after it holds the value read. A write is read back by the bridge."""
        read, held = self._mqtt_hub.device_read.get(key, 0.0), self.hub.readings.get(key)
        return read >= asked and held is not None and held.when >= read

    async def _read_version(self, circuit: str, starting: bool = False) -> None:
        """Ask the bridge to read the version from the device, twice when it is busy, as long as a write would wait for
        it. Every state of the circuit repeats the version: only the result of the `refresh` says it was read."""
        version, asked = ROOM_OR_MODULE[circuit], time.time()
        for _ in range(2):
            await self.hub.async_refresh([version])
            if self.read_since(version, asked):
                self._version_read[circuit] = time.monotonic()
                return

    def _check_static(self, spec: WriteSpec | None, key: str, value: float, language: str | None = None) -> WriteSpec:
        """The gates, and what the bridge says of the setting: one its own definitions do not let it write, or whose
        write definition its ebusd did not load as they have it (`mqtt_level` "readonly" in `bridge/metadata`). Only a
        setting: the slots of a program are always "readonly" there. While that metadata has not come, the bridge decides."""
        spec = super()._check_static(spec, key, value, language)
        if key in self.hub.left_out:
            raise WriteRefused("not_writable", setting=key,
                               reason="the bridge does not read it: its ebusd has other fields than its metadata")
        if key in self.specs and self._mqtt_hub.bridge_levels.get(key) == "readonly":
            raise WriteRefused("not_writable", setting=key, reason="the bridge does not accept a write of it")
        return spec

    async def async_probe(self) -> str:
        self.capability = self.hub.build_capability
        return self.capability

    def set_switch(self, on: bool) -> None:
        """Also of the bridge, now or never. Cut from the broker it is an error: nothing is switched on, neither here nor
        later on the bridge. Switched off, writes are off here at once, until the bridge says what it holds."""
        if not self._mqtt_hub.connected:
            if not on:
                super().set_switch(False)
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="switch_not_sent")
        self._off_owed = False
        super().set_switch(on)
        payload: dict[str, Any] = {"writes_enabled": on}
        if not on:
            payload["installer_writes_enabled"] = False
        self.hass.async_create_task(self._async_send_switch(payload))

    async def _async_send_switch(self, payload: dict[str, Any]) -> None:
        try:
            await self._mqtt_hub.async_command(f"{self._mqtt_hub.base_topic}/bridge/config/set", payload)
        except HomeAssistantError as err:  # the switch follows `bridge/info` once connected again
            _LOGGER.warning("The bridge was not told that its writes are %s: %s",
                            "on" if payload["writes_enabled"] else "off", err)

    def start_off(self) -> None:
        """No one asked for this one, and no one is told when it fails: owed until the connection is back."""
        try:
            self.set_switch(False)
        except HomeAssistantError:
            self._off_owed = True

    @callback
    def connection_back(self) -> None:
        if self._off_owed:
            self.set_switch(False)

    @callback
    def follow_bridge(self, on: bool) -> None:
        """Take the state of the bridge's user-level guard (`bridge/info` `writes.enabled`), publishing nothing:
        the switch follows what the bridge holds. Switched off there, the changes waiting for a confirmation are
        dropped, as when the switch is turned off here."""
        if on == self.switch_on:
            return
        _LOGGER.info("The bridge's writes are %s (bridge/info): the switch Writes follows", "on" if on else "off")
        Writer.set_switch(self, on)
        if not on:
            self.drop_all_pending()
        for update in list(self.guard_listeners):
            update()

    @callback
    def follow_bridge_limit(self, value: object) -> None:
        """Take the bridge's hourly write limit (`bridge/info` `writes.max_per_hour`). A value outside the range the
        guard accepts is ignored, and the limit kept."""
        try:
            limit = hourly_limit(value) if value is not None else None
        except ValueError as err:
            _LOGGER.warning("bridge/info writes.max_per_hour ignored (%s)", err)
            return
        if limit is None or limit == self.guard.max_per_hour:
            return
        self.guard.max_per_hour = limit
        for update in list(self.guard_listeners):
            update()

    @callback
    def handle_result(self, circuit: str, data: dict[str, Any]) -> None:
        if self.boiler.take_result(data):
            return
        cid = data.get("correlation_id")
        if cid and cid in self._inflight:
            fut = self._inflight.pop(cid)
            if not fut.done():
                fut.set_result(data)

    @callback
    def connection_lost(self) -> None:
        """End the writes under way: their results are lost with the connection."""
        for fut in self._inflight.values():
            if not fut.done():
                fut.set_result(LOST)
        self._inflight.clear()

    @property
    def waiting(self) -> bool:
        """Whether a write waits for its chance or its result: no chunk of a read on demand is sent meanwhile."""
        return bool(self._inflight) or self._queued > 0

    async def _publish_and_wait(self, topic: str, payload: dict[str, Any]) -> dict[str, Any]:
        cid = uuid.uuid4().hex[:12]
        payload = {**payload, "correlation_id": cid}
        loop = asyncio.get_running_loop()
        fut: asyncio.Future[dict[str, Any]] = loop.create_future()
        # the bridge handles one command at a time: sent while a chunk of a read on demand is being read, the write
        # would wait for it on the bridge and its timeout would run meanwhile
        self._queued += 1
        try:
            async with self._mqtt_hub.refreshing:
                self._inflight[cid] = fut
        finally:
            self._queued -= 1
        try:
            await self._mqtt_hub.async_command(topic, payload)
            return await asyncio.wait_for(fut, timeout=MQTT_WRITE_TIMEOUT)
        except TimeoutError:
            self._inflight.pop(cid, None)
            return {"status": "unknown", "detail": f"no answer from the bridge within {MQTT_WRITE_TIMEOUT:g} s"}
        except NotSent as err:
            self._inflight.pop(cid, None)
            raise WriteFailed("write_failed", setting=topic, reason=err) from err
        except HomeAssistantError as err:  # handed to the MQTT client, which failed: it may have left
            self._inflight.pop(cid, None)
            return {"status": "unknown", "detail": str(err)}
        except Exception:
            self._inflight.pop(cid, None)
            raise

    async def async_write(self, key: str, value: float, user_id: str | None,
                          confirmed: bool = False) -> dict[str, Any]:
        if key in self.boiler.specs:
            return await self.boiler.async_write(key, value, user_id, confirmed)
        spec = self._check_static(self.specs.get(key), key, value)
        if self.needs_confirmation(spec) and not confirmed:
            return await self._ask(spec, value, user_id)  # raises ConfirmationPending
        await self._check_room_unit(spec.circuit, key)

        # A register the device holds no value for is not written over, nor a bound taken from one, as over ebusd: a
        # bridge on definitions that read it unsigned takes 0x8000 for a number, and would write. A setting not read
        # yet is left to the bridge, which reads it before it writes.
        before_vals = self.hub.reading(key)
        if before_vals and before_vals[0] == NO_VALUE:
            raise WriteRefused("read_failed", setting=key, reason="the device holds no value for it")
        # Linked bounds check against latest known readings
        low, high = spec.minimum, spec.maximum
        below, above = linked(spec, self.hub.model)
        for other, is_floor in ((below, True), (above, False)):
            if other is None:
                continue
            vals = self.hub.reading(other.key)
            if other.message is None or (vals and vals[0] == NO_VALUE):
                raise WriteRefused("linked_unknown", other=other.key)
            bound = other.value(vals) if vals else None
            # A value another device keeps, written there, is read again here only at its next turn. While the two readings
            # differ, one is out of date: held to the wider bound here, and to the one the bridge reads there.
            kept = self.hub.reading(other.message.shared_with) if other.message.shared_with else None
            if bound is not None and kept and (there := other.value(kept)) is not None:
                bound = min(bound, there) if is_floor else max(bound, there)
            if bound is not None:  # else the bridge reads it, and decides
                low, high = (max(low, bound), high) if is_floor else (low, min(high, bound))

        self.guard.check(spec.register_id, value, low, high, None, None)

        # Value to send: ebusd enum name for value lists, `HH:MM` for a time of day, numeric value otherwise
        send_val: Any = spec.values[int(value)] if spec.values is not None else spec.shown(value)
        # the topic follows the bridge's tier (`installer`); a regulation setting of the user level (definitions
        # 4.0.0: the heating curves, frost and summer limits) is still confirmed here first, then sent on set
        if not self._mqtt_hub.installer_topic(spec):
            topic = f"{self._mqtt_hub.base_topic}/{spec.circuit}/set"
            payload: dict[str, Any] = {spec.name: send_val}
        else:
            topic = f"{self._mqtt_hub.base_topic}/{spec.circuit}/installer/set"
            payload = {spec.name: send_val, "confirm": True}

        before_raw = spec.raw_of_values(before_vals) if before_vals else None
        before_val = spec.shown(spec.value_of(before_raw)) if before_raw is not None else None

        self.guard.record(spec.register_id, None)
        await self._save_guard()

        res = await self._publish_and_wait(topic, payload)
        status = res.get("status", "error")
        res = res | {"read_back": res.get("read_back", res.get("after"))}  # the bridge names it `after`
        if spec.values is not None:  # a bridge on 3.x gives a value list's before and read-back by name
            res = res | {k: _raw_of_name(spec, res[k]) for k in ("before", "read_back") if k in res}
        # a bridge on definitions that read the register unsigned gives "no value" as a number (`signed_text`)
        fld = self.hub.model.messages[key].fields[0]
        res = res | {k: None for k in ("before", "read_back")
                     if res.get(k) is not None and signed_text(fld, str(res[k])) == NO_VALUE}
        entry: dict[str, Any] = {
            "time": time.time(),
            "key": key,
            "register": spec.register_id,
            "source": spec.source,
            "risk": spec.risk,
            "confirmed": confirmed,
            "user_id": user_id,
            "before": res.get("before", before_val),
            "requested": spec.shown(value),
            "telegram": res.get("telegram") or f"mqtt:{topic}",
            "read_back": res.get("read_back"),
            "result": status,
            "frame": f"mqtt:{topic}",
        }
        self._trace(spec, entry)

        if status in ("ok", "unchanged"):
            if status == "ok":
                self._read_again(spec, value, before_raw if before_raw is None else spec.value_of(before_raw))
            return entry
        if status in ("refused", "confirmation_required"):
            raise _refusal(key, res)
        if status == "not_taken":
            back = res["read_back"]
            raise WriteFailed(
                "not_taken",
                setting=key,
                requested=_text(spec, value, self._language()),
                read_back=str(back) if isinstance(back, str) else _text(spec, back, self._language()),
            )
        raise _failure(key, res)

    async def async_set_program(self, program_key: str, days: dict[int, str],
                                user_id: str | None) -> dict[str, Any]:
        program = self._program(program_key)
        if program is None:
            raise WriteRefused("not_writable", setting=program_key,
                               reason="the definitions prove no write of this program on this device")
        language = self._language()
        days_payload: dict[str, list[str]] = {}
        for day, text in sorted(days.items()):
            try:
                ranges = parse_day(text)
            except DayError as err:
                raise WriteRefused(f"bad_day_{err.code}", day=DAY_NAMES[language][day - 1], part=err.part) from err
            days_payload[str(day)] = [
                f"{s // 4:02d}:{s % 4 * 15:02d}-{e // 4:02d}:{e % 4 * 15:02d}" for s, e in ranges
            ]

        first = self.slot_specs[program.day_keys(1)[0]]
        self._check_static(first, first.key, 0)
        await self._check_room_unit(program.circuit, program_key)

        before_days = {day: self.program_day(program, day) or "?" for day in days}
        topic = f"{self._mqtt_hub.base_topic}/{program.circuit}/program/{program.group}/set"
        res = await self._publish_and_wait(topic, {"days": days_payload})
        status = res.get("status", "error")
        for day, text in sorted(days.items()):  # the logbook and the write journal, as over ebusd
            self._change((program_key, day), before_days[day], format_day(parse_day(text)), [f"mqtt:{topic}"]
                         if status == "ok" else [], status, user_id)

        now_iso = dt_util.as_local(dt_util.utcnow()).isoformat(timespec="seconds")
        for day, text in days.items():
            after = format_day(parse_day(text))
            self.last_day_writes[(program_key, day)] = {
                "time": now_iso,
                "before": before_days[day],
                "after": after,
                "frames": [f"mqtt:{topic}"] if status == "ok" else [],
                "requested": after,
                "result": status,
                "slots_written": res.get("slots_written", 0),
            }

        if status in ("ok", "unchanged"):
            # the counts under the names the writer over ebusd gives them (the panel, the action set_program)
            return res | {"program": program_key, "written": res.get("slots_written", 0),
                          "unchanged": res.get("slots_unchanged", 0)}
        if status == "refused":
            raise _refusal(program_key, res)
        raise _failure(program_key, res)
