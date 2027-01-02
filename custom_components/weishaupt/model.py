"""The metadata file of a definitions release as devices, messages and entity descriptions.

No Home Assistant dependency: the platforms, the translation generator (`scripts/vendor_metadata.py`) and the tests
all build on this module, so that names, keys and translations cannot drift apart.

The metadata file is `weishaupt-metadata-<version>.json` of a release of the definitions
(https://github.com/aghulas/ebusd-configuration, format in `docs/companion-contract.md` of
https://github.com/aghulas/weishaupt-ebus). A message is identified by `<circuit>/<name>`; these are ebusd's names.
"""
from __future__ import annotations

import json
import re
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any
from collections.abc import Iterable, Sequence

SCHEMA = 1
METADATA_FILE = Path(__file__).parent / "metadata.json"
# Definitions releases this version of the integration accepts. The second number of a definitions version changes
# when a message or a field is renamed, removed or retyped; the third only adds. 0.5.0 renamed a message of the
# system manager, so 0.4.x and 0.5.x do not expose the same names. 0.5.1 and 0.5.2 added messages: an ebusd that
# runs 0.5.0 to 0.5.2 lacks some of the messages of this metadata (0.5.3 added five reads) and the comparison would
# name them. 0.5.4 differs from 0.5.3 only by the write lines of two settings of the system manager's own circuit:
# the read lines the comparison looks at are the same, and with 0.5.3 those two settings stay read-only (their write
# definition is not loaded). 0.5.5 changes only the metadata (write ranges, risk classes), which the integration
# ships itself: what ebusd loads from 0.5.3 on is the same for reads and writes. So the range starts at 0.5.3. A
# later 0.5.x only adds messages.
# 0.6 renamed fields of HcMode, retyped MixerPump and LegionellaStartTime, renamed DHWExceeded: the second number of
# the definitions changed. With ebusd still on 0.5.x the comparison names the messages that differ (see docs/manual.md).
# 0.7, 0.8 and 1.0 keep the same 669 metadata messages, field names and types (adding composite-read carriers and
# optional metadata keys: write.below/above, stored_only, pointer, and fs2 shared_with programs). From 1.0.0 on,
# breaking changes bump the first number.
# 2.0.0 is the first breaking one: SwitchOnRuntime is published in minutes (CSV divisor -15, a multiplier: raw x 15,
# range 0 to 240, step 15). The writes and the entities handle a negative divisor as a multiplier (writes.py), so
# the range now reaches 3.0.
# 3.0.0 makes ControlVariation of the room units a value list, decodes the status broadcast as `ka/Status` under a
# system manager and as `ob/Status` on an oil boiler, and renames the holiday years (`renamed_from`). The entities
# follow (see `superseded`, `KA_STATUS_FIELDS` and `_follow_renames` in __init__.py); an ebusd still on 2.x keeps
# the messages it loads, and the comparison names those that differ.
# 4.0.0 puts ebusd access levels on its lines: `write.level` "install" on the write line of the settings of the
# installer level (an ebusd not granted that level neither lists nor writes them), and the level NOT_YET_CONFIRMED
# on every line of the hypotheses (`status: "hypothesis"`), read-only messages whose meaning is not established. The
# names and types of 3.9.0 stay; the installer tier follows `write.level` where the document has levels
# (`Model.write_levels`), the risk class before.
# 5.0.0 (planned) renames fields (`NAMES_FROM_5`) and gives `HcMode` one more in the middle. The renamed fields are read
# whichever of the two sides has the new name; `HcMode` is read only while both have the same fields.
ACCEPTED_DEFINITIONS = ">=0.6.0, <6.0"
QUESTION_LEVELS = ("display", "user", "installer")  # of the display's menus: a question never goes further
# (message, field up to 4.x) -> the name of that field from the definitions 5.0.0: the same value at the same place. The
# metadata of 5.0.0 says so (`renamed_from`); the one before cannot, and ebusd or the bridge may be updated first.
NAMES_FROM_5 = {("Status", "burnerrunning"): "burnerheating", ("Status", "ukn2_8"): "error",
                ("Status", "ukn3_5"): "frostprotection", ("Status", "ukn3_8"): "dhwoperation",
                ("PowerDemand", "ukn2"): "action",
                ("Inputs", "ukn4"): "inputh1", ("Inputs", "ukn5"): "inputh2",
                ("Outputs", "ukn5"): "mfa2", ("Outputs", "ukn6"): "pump"}
# The phases 7 to 9 of a WTC-A up to 4.x, and from 5.0.0 on: the same numbers, 7 and 8, under other names; 9 was never
# seen and is gone. ebusd or the bridge may have the other list (`_phases_of_5`, `signed_values`).
PHASES_FROM_5 = {"GasValve1Check": "GasValveCheck", "GasValve2Check": "PostPurge"}
# ebusd access levels of the definitions 4.0.0
INSTALL_LEVEL = "install"
HYPOTHESIS_LEVEL = "NOT_YET_CONFIRMED"
LOW_BITS = "BI0:7"  # type of a number in the bits 0 to 6 of a byte
TIME_OF_DAY = "TTQ"  # type of a time in quarters of an hour since midnight

# The status broadcast of a boiler (`50 0a` from its master address) as a device's own file decodes it, from
# definitions 3.0.0: `ka/Status` under a system manager (it sends it every 10 s), `ob/Status` from the oil boiler
# WTC-OB. ebusd then no longer gives it to `broadcast/KaStatus`, which stays the status of a gas boiler without a
# manager. Message -> the message it replaces, where it is read as the metadata describes it (`superseded`).
SUPERSEDES = {"ka/Status": "broadcast/KaStatus", "ob/Status": "broadcast/KaStatus"}
# From definitions 3.1.0 a single gas boiler of the WTC-A series whose automat ebusd gives a file of its own
# (`ga12`, software 12.00; `ga315`, software 03.15; device type `gas_boiler_a`) decodes the broadcast as its `Status`
# too: `KaStatus` then stays empty there.
SUPERSEDES |= {"ga12/Status": "broadcast/KaStatus", "ga315/Status": "broadcast/KaStatus"}
# Fields of `ka/Status` whose name is not the one of the `broadcast/KaStatus` field they continue (same bit or byte
# of the same telegram, a meaning established under a manager). No `renamed_from` can say it: `KaStatus` keeps its
# names for a boiler without a manager. The entities of `KaStatus` under a manager move to these (`moved_from`).
KA_STATUS_FIELDS = {"boilerdemand": "flame", "dhwload": "dhwpump", "decoupletemp": "supplytemp",
                    "heatdemandtemp": "supplysettemp"}
# Fields of the status of the gas automats of the WTC-A series (3.1.0) whose name is not the one of the `KaStatus`
# field of the same bit: `burnerrunning` is the bit `KaStatus` names `circpump` (on exactly while the burner is in
# operation on these boilers). The other fields keep their names and meaning; byte 6 (`storagetemp`) is not moved
# (see `DISABLED_WHEN_CREATED`). From 5.0.0 `burnerrunning` is `burnerheating`, and the bit `KaStatus` names `error` has
# that name here too: an installation that comes from 2.x keeps both.
GAS_A_STATUS_FIELDS = {"burnerrunning": "circpump", "burnerheating": "circpump", "error": "error",
                       "dhwoperation": "dhwpump"}
MOVES_FROM = {"ka/Status": ("broadcast/KaStatus", KA_STATUS_FIELDS),
              "ga12/Status": ("broadcast/KaStatus", GAS_A_STATUS_FIELDS),
              "ga315/Status": ("broadcast/KaStatus", GAS_A_STATUS_FIELDS)}
# Byte 6 of the boiler status, a storage tank temperature from definitions 3.1.0 (`storagetemp`, named `fluegastemp`
# and read in whole degrees before, with no `renamed_from`: it never carried the flue gas, so the entities of the
# old field are retired as stale and these are new ones). Most boilers send no value there (0xff, unknown): these
# entities are created disabled, a live value as they are; the user enables one where the boiler sends a value.
# The hot-water setpoint in `HcMode` (definitions 5.0.0, where they do not hide it) likewise: most modules get none.
DISABLED_WHEN_CREATED = frozenset(f"{message}/storagetemp" for message in (
    "broadcast/KaStatus", "ka/Boiler1Status", "ka/Boiler2Status", "ka/Boiler3Status", "ka/Boiler4Status", "ka/Status",
    "ob/Status", "ga12/Status", "ga315/Status", "wcmsol/Boiler1Status")) | {f"em{n}/HcMode/dhwsettemp" for n in range(1, 9)}
# What a `weishaupt2mqtt` bridge on definitions before 3.0 does not have: it never publishes the messages added in
# 3.0 (`SUPERSEDES`), and it reads and writes ControlVariation as a bare number, not as a name of its value list.
MESSAGES_SINCE_3 = frozenset(SUPERSEDES)
VALUES_SINCE_3 = frozenset({"ControlVariation"})
# Settings whose range first came with a later release (message name -> first definitions version with it): a bridge
# on earlier definitions has none and refuses to write them (definitions 3.9.0: the room units' holiday years, 0 to 99)
RANGES_SINCE = {"HolidayStartYear": (3, 9), "HolidayEndYear": (3, 9)}

ON_OFF = {"0": "off", "1": "on"}
NAME_SEPARATOR = " – "
BOILER_ADDRESSES = frozenset({"08", "18", "38", "78", "f8"})  # of the boilers A to E of a cascade
NO_VALUE = "-"  # what ebusd prints for the replacement value of a type
# The languages of the integration's own texts (translations, panel, notifications). A label of the metadata in
# another language, or missing in one of these (the labels of definitions 3.0.0 are in English and French only),
# is shown in English.
LANGUAGES = ("en", "fr", "de", "nl")
# The languages of the labels of the metadata (definitions 4.0.0: also Polish and Italian). Entity names and the
# panel's labels follow Home Assistant's language among these; the integration's own texts in a language it has no
# texts in are in English.
LABEL_LANGUAGES = ("en", "fr", "de", "nl", "pl", "it")
WEEKDAYS = ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")


def code_key(text: str) -> str:
    """A vendor code as compared: without case and spaces (`P 31`, `p31` and `P31` are one code)."""
    return "".join(text.split()).casefold()


@dataclass(frozen=True)
class VendorScheme:
    """A numbering of the vendor's documents (definitions 1.4.0 and later): a code means something only in its
    scheme (601 is not the same value on the system manager and on a room unit)."""

    id: str
    label: dict[str, str]
    document: str | None = None  # the vendor document number


@dataclass(frozen=True)
class VendorCode:
    """The number a vendor document prints for a value (`535`, `P112`, `i35`), and where it is printed."""

    code: str
    scheme: str  # key of `Model.vendor_schemes`; may be one this version does not know
    source: str = ""

    @property
    def key(self) -> tuple[str, str]:
        return (self.scheme, code_key(self.code))


def _vendor_codes(raw: Any) -> tuple[VendorCode, ...]:
    """`vendor_codes` of a message or a field; absent before definitions 1.4.0. Malformed entries are left out."""
    if not isinstance(raw, list):
        return ()
    return tuple(VendorCode(item["code"].strip(), item["scheme"], str(item.get("source") or ""))
                 for item in raw
                 if isinstance(item, dict) and isinstance(item.get("code"), str) and item["code"].strip()
                 and isinstance(item.get("scheme"), str) and item["scheme"])


@dataclass(frozen=True)
class CodeEntry:
    """What a fault number means: every code the manual prints for it (`F36`; `W15` and `F15` when the number is
    both a warning and a fault) and a label per language."""

    codes: tuple[str, ...]
    label: dict[str, str]


@dataclass(frozen=True)
class CodeList:
    """A list of fault numbers of a vendor manual (definitions 1.6.0 and later), keyed by the raw value."""

    id: str
    scheme: str  # key of `Model.vendor_schemes`
    label: dict[str, str]
    entries: dict[int, CodeEntry]
    source: str = ""
    status: str = ""  # "proposed" (labels may still change) or "accepted"


@dataclass(frozen=True)
class Question:
    """A question the definitions ask an owner (`questions` of the metadata): values to compare with a display."""

    id: str  # q001…, never reused
    level: str  # of the menus of the display: display, user or installer
    messages: tuple[str, ...]  # the same message on several circuits: the first one present is asked about
    fields: tuple[str, ...]
    ask: dict[str, str]
    software: tuple[str, ...] = ()  # empty: any
    until: str | None = None  # not asked after this day
    divide: dict[str, float] = field(default_factory=dict)  # field -> the display shows the value divided by this
    step: dict[str, float] = field(default_factory=dict)  # field -> the value read moves in steps of this size


def _questions(raw: Any, messages: dict[str, Message]) -> tuple[Question, ...]:
    """`questions` of the metadata, in its order (by priority); absent in older definitions. One this version cannot
    ask is left out: another kind or level, no text, a message or field the file does not have."""
    found = []
    for q in raw if isinstance(raw, list) else []:
        if not (isinstance(q, dict) and isinstance(q.get("id"), str) and q.get("kind") == "compare"
                and q.get("level") in QUESTION_LEVELS and isinstance(q.get("ask"), dict) and q["ask"].get("en")):
            continue
        asked = [messages[key] for key in q.get("messages") or () if key in messages]
        if not asked:
            continue
        shown = tuple(f.name for f in asked[0].fields if f.shown)
        fields = tuple(q.get("fields") or shown)
        if not fields or any(m.field(name) is None for m in asked for name in fields):
            continue
        scales = [{name: float(n) for name, n in (q.get(what) or {}).items() if isinstance(n, (int, float)) and n > 0}
                  for what in ("divide", "step")]
        found.append(Question(q["id"], q["level"], tuple(m.key for m in asked), fields, q["ask"],
                              tuple(q.get("software") or ()), q.get("until"), *scales))
    return tuple(found)


def _code_lists(raw: Any) -> dict[str, CodeList]:
    """`vendor_code_lists` of the metadata; absent before definitions 1.6.0. Malformed lists and entries are left
    out."""
    if not isinstance(raw, dict):
        return {}
    lists = {}
    for key, item in raw.items():
        if not isinstance(item, dict) or not isinstance(item.get("entries"), dict):
            continue
        entries = {}
        for number, entry in item["entries"].items():
            if not (isinstance(number, str) and number.isdigit() and isinstance(entry, dict)):
                continue
            codes = tuple(c for c in entry.get("codes") or () if isinstance(c, str) and c)
            label = entry.get("label")
            if codes and isinstance(label, dict) and label.get("en"):
                entries[int(number)] = CodeEntry(codes, label)
        label = item.get("label") if isinstance(item.get("label"), dict) else {"en": key}
        lists[key] = CodeList(key, str(item.get("scheme") or ""), label, entries, str(item.get("source") or ""),
                              str(item.get("status") or ""))
    return lists


def _names(raw: Any) -> tuple[str, ...]:
    """`code_lists` of a field: the ids of the lists its value is read in, in order."""
    return tuple(name for name in raw if isinstance(name, str) and name) if isinstance(raw, list) else ()


def slug(text: str) -> str:
    """`BurnerInOperation` -> `burner_in_operation`: a translation key for a value-list entry."""
    words = re.sub(r"(?<=[a-z0-9])(?=[A-Z])", "_", text)
    return re.sub(r"[^a-z0-9]+", "_", words.lower()).strip("_")


@dataclass(frozen=True)
class Field:
    name: str
    type: str
    index: int  # position in the answer of `read`
    kind: str
    label: dict[str, str] | None = None
    unit: str | None = None
    divisor: int | None = None
    values: dict[str, str] | None = None
    value_labels: dict[str, dict[str, str]] | None = None  # raw value -> label per language
    skip: bool = False
    guard: bool = False
    minimum: float | None = None
    maximum: float | None = None
    step: float | None = None
    description: dict[str, str] | None = None  # the translated comment of the definitions (shown by the panel)
    absent: float | None = None  # the value the device sends when the sensor is not fitted, when the metadata says
    renamed_from: str | None = None  # the field's former name, when a release renamed it (definitions 0.6.0 and later)
    vendor_codes: tuple[VendorCode, ...] = ()  # codes of this field of a message of several values (1.4.0 and later)
    code_lists: tuple[str, ...] = ()  # lists the fault number this field reads is looked up in (1.6.0 and later)
    # a value strictly below this one means the device sent none (no sensor, or none sent), though it varies from
    # telegram to telegram so `absent` cannot name it (definitions 3.0.2 and later); checked after `absent`
    absent_below: float | None = None
    # the value the device stores for "off", outside the range of the setting (definitions 3.9.0 and later: the
    # frost protection limit of the room units, 1.0 below the range -20 to 0): read as off, never written
    off: float | None = None
    # device type of a boiler -> the list its fault numbers are read in, on a field that holds the number of whatever
    # boiler is installed (definitions 4.7.1 and later); None: `code_lists` alone, as before
    boiler_code_lists: dict[str, str] | None = None

    def is_off(self, value: float | None) -> bool:
        """Whether `value` read from the device is this field's "off"."""
        return value is not None and self.off is not None and float(value) == self.off

    def none_sent(self, value: float | None) -> bool:
        """Whether `value` read from the device stands for none: no sensor fitted (`absent`, that exact value), or
        strictly below `absent_below`. No rule for a field the metadata does not mark."""
        if value is None:
            return False
        return (self.absent is not None and float(value) == float(self.absent)) or \
            (self.absent_below is not None and float(value) < self.absent_below)

    @property
    def shown(self) -> bool:
        return not self.skip and not self.guard


@dataclass(frozen=True)
class WriteConditions:
    """`write` of a message in the metadata: present only when a lot proves the write."""

    source: str  # "ff" or "31"
    runtime_checksum: bool
    risk: str  # "comfort" or "regulation"
    proof: str
    open: tuple[str, ...] = ()
    # range of a setting whose field has none in the CSV (fractional bounds), from metadata 0.5.5 on
    minimum: float | None = None
    maximum: float | None = None
    step: float | None = None
    range_source: str | None = None
    # linked bounds on the same circuit (definitions 0.8.0 and later): this setting must stay at or below `below`,
    # and at or above `above`
    below: str | None = None
    above: str | None = None
    # ebusd access level of the write line (definitions 4.0.0 and later): "install" for a setting of the installer
    # level, None for one any client may write
    level: str | None = None
    # the entries that may be written, raw value -> ebusd name, where they are fewer than those a read may show
    # (definitions after 4.8.0: only what the panel of the device offers); None: every entry of the field
    values: dict[str, str] | None = None
    # step of a write trial (`write_trial.py`, which holds it to its own list), None: no trial on this setting
    trial_step: float | None = None


@dataclass(frozen=True)
class Message:
    key: str
    circuit: str
    name: str
    address: str
    device: str
    menu: str
    kind: str
    label: dict[str, str]
    passive: bool
    poll: str | None
    fields: tuple[Field, ...]
    compose: bool = False
    family: str | None = None
    group: str | None = None
    position: dict[str, int] | None = None
    same_as: str | None = None
    write: WriteConditions | None = None
    renamed_from: str | None = None  # key of the message in the releases before the rename
    read: bool = True  # False: a write-only message (the date and time broadcast), which no read compares
    description: dict[str, str] | None = None  # the translated comment of the definitions (shown by the panel)
    # key of the message on another device whose store this one reads (definitions 0.5.15 and later): a write here
    # is acknowledged and not kept; the value is changed there
    shared_with: str | None = None
    vendor_codes: tuple[VendorCode, ...] = ()  # codes of a message of one value (definitions 1.4.0 and later)
    # key of the member of a family this message continues (definitions 2.4.0 and later): one entry of a fault
    # history read in two telegrams; the message is not in the group's members, its fields belong to that entry
    part_of: str | None = None
    # ebusd access level of the read line (definitions 4.0.0 and later): NOT_YET_CONFIRMED on a hypothesis
    level: str | None = None
    # a hypothesis (definitions 4.0.0 and later): `id` (h001…), `claim`, `compare` (what to compare on the panel),
    # `register` or `memory`; None for an established message
    hypothesis: dict[str, Any] | None = None

    @property
    def writable(self) -> bool:
        return self.write is not None

    @property
    def experimental(self) -> bool:
        """A hypothesis: read only, shown only when the bridge reads it (its experimental reads on), never compared
        with ebusd's definitions nor written."""
        return self.hypothesis is not None or self.level == HYPOTHESIS_LEVEL

    @property
    def guard(self) -> Field | None:
        return next((f for f in self.fields if f.guard), None)

    def field(self, name: str) -> Field | None:
        return next((f for f in self.fields if f.name == name), None)


@dataclass(frozen=True)
class Menu:
    """A menu of a type of device, as the vendor's controllers and service tool organise their values."""

    id: str
    parent: str  # "" for a top menu
    label: dict[str, str]


@dataclass(frozen=True)
class Circuit:
    circuit: str
    address: str
    file: str


@dataclass(frozen=True)
class SubsetFile:
    """A file of a circuit that holds part of its messages (`subset_files`, definitions 4.0.0: `fc..wrsol.SW2422`,
    the WRSol 2.40 at `fc`, without the collector power): ebusd loads it in place of the circuit's main file for one
    kind of device, and the messages it does not hold are left out on purpose."""

    file: str
    circuit: str
    address: str
    holds: frozenset[str]
    writes: frozenset[str]


@dataclass(frozen=True)
class Device:
    id: str
    type: str
    label: dict[str, str]
    circuits: tuple[Circuit, ...]


@dataclass(frozen=True)
class FaultPointer:
    """How a fault-history group's pointer message maps to the most recent ring-buffer slot (definitions 0.8.0+)."""

    message: str
    field: str
    base: int
    step: int


@dataclass(frozen=True)
class Group:
    """Messages shown as one object: a weekly program, the fault history of a boiler."""

    key: str  # <circuit>/<id>
    family: str
    circuit: str
    device: str
    id: str
    label: dict[str, str]
    members: tuple[str, ...]
    stored_only: bool = False  # program stored by the device but not followed by the installation (0.8.0+)
    pointer: FaultPointer | None = None  # fault_history ring-buffer pointer (0.8.0+)


@dataclass(frozen=True)
class ValueEntity:
    """One value of one message, shown as a sensor or a binary sensor."""

    message: Message
    field: Field
    translation_key: str
    name: dict[str, str]

    @property
    def key(self) -> str:
        """Identity of the entity: circuit, message and field, never a label."""
        return f"{self.message.key}/{self.field.name}"

    @property
    def platform(self) -> str:
        return "binary_sensor" if self.field.values == ON_OFF else "sensor"

    @property
    def kind(self) -> str:
        return self.field.kind

    @property
    def options(self) -> dict[str, str] | None:
        """ebusd name of each value-list entry -> state key, for an enumeration sensor."""
        if self.field.values is None or self.platform != "sensor":
            return None
        return {name: slug(name) for name in self.field.values.values()}

    def option_labels(self, language: str) -> dict[str, str]:
        """State key -> label of the value-list entry, for the translations."""
        values, labels = self.field.values or {}, self.field.value_labels or {}
        return {slug(name): in_language(labels[raw], language) for raw, name in values.items()}

    @property
    def former_key(self) -> str | None:
        """Key the entity had before its message or its field was renamed, None when neither was."""
        return former_key(self.message, self.field)

    @property
    def moved_from(self) -> str | None:
        """Key of the entity of another message this one continues (`MOVES_FROM`: `broadcast/KaStatus/flame` for
        `ka/Status/boilerdemand`); a field renamed since (`renamed_from`) is looked for under its former name."""
        return moved_from(self.message, self.field)

    @property
    def later_key(self) -> str | None:
        """Key the entity has with the definitions 5.0.0 (`NAMES_FROM_5`): it had it when their metadata was in use and
        no longer is (its file removed or refused)."""
        name = later_name(self.message, self.field)
        return f"{self.message.key}/{name}" if name else None

    @property
    def diagnostic(self) -> bool:
        """Shown in the diagnostic section of the device: everything that is not a live value or a state.
        Settings are there too in a read-only version (a sensor cannot be in the configuration section)."""
        return self.kind not in ("live", "state")

    @property
    def enabled_default(self) -> bool:
        """Enabled when created: live values, states and the operating counters. Settings, diagnostics, the
        per-fault counters and the storage tank temperature of the boiler status (`DISABLED_WHEN_CREATED`) are
        created disabled; a disabled entity is never requested from the bus."""
        if self.message.family == "fault_counter" or self.key in DISABLED_WHEN_CREATED:
            return False
        return self.kind in ("live", "state", "counter")


@dataclass(frozen=True)
class NumberDescription:
    """The entity of a writable setting: a number, a select when its field has a value list, a time when it is a time
    of day. It has the name
    and translation key of the sensor that shows the same register, and writes through its own message."""

    message: Message
    field: Field
    translation_key: str
    name: dict[str, str]

    @property
    def key(self) -> str:
        return f"{self.message.key}/{self.field.name}"

    @property
    def former_key(self) -> str | None:
        return former_key(self.message, self.field)

    @property
    def platform(self) -> str:
        if self.field.values:
            return "select"
        return "time" if self.field.type == TIME_OF_DAY else "number"

    @property
    def options(self) -> dict[str, str]:
        """Option key (slug of the ebusd name) -> raw value, for a select."""
        return {slug(name): raw for raw, name in (self.field.values or {}).items()}

    def option_labels(self, language: str) -> dict[str, str]:
        values, labels = self.field.values or {}, self.field.value_labels or {}
        return {slug(name): in_language(labels[raw], language) for raw, name in values.items()}


@dataclass(frozen=True)
class GroupEntity:
    """One sensor for a group of messages."""

    group: Group
    translation_key: str
    name: dict[str, str]

    @property
    def key(self) -> str:
        return f"{self.group.circuit}/group/{self.group.id}"

    @property
    def enabled_default(self) -> bool:
        """The fault history of a boiler is enabled when created; the weekly programs are not."""
        return self.group.family == "fault_history"


# Messages ebusd holds under a condition on a value of the device (definitions 4.3.0): it lists and reads
# `InstallerParameters9` of a boiler only while `InstallerParameters8` gives no flue gas damper, and only once it has
# read that. Not listed is no difference with the metadata where the message it depends on is listed; it is asked for
# as the others and has a value as soon as ebusd offers it. Message -> the message its condition tests.
# The same for the settings P16, P17 and P13 of their own (5.0.0), of the boilers that have them.
CONDITIONAL = {f"bc{n}/InstallerParameters9": f"bc{n}/InstallerParameters8" for n in range(1, 6)} | {
    f"bc{n}/{name}": f"bc{n}/InstallerParameters8" for n in (1, 2) for name in ("FunctionH1", "FunctionH2", "FunctionMFA1")}

# Messages ebusd holds only while its scan found an automat of the same make at another address (definitions 4.7.0): the
# third and fourth boiler as the system manager reports them, the manager's demand to a boiler that can also run alone.
# Not listed, they are not there: no difference with the metadata, and no entity. Message -> that address.
NEEDS_DEVICE_AT = {
    **{f"ka/Boiler{n}{what}": address for n, address in ((3, "38"), (4, "78")) for what in ("Status", "Power")},
    **{f"{circuit}/PowerDemand": "15" for circuit in ("ga12", "ga315", "ob")}}


# A heating module can answer at the room-unit address of its circuit (`1c`, circuit 4 of definitions 4.5.0; `3c`,
# `7c`, `fc` and `24`, circuits 5 to 8 of definitions 4.7.0). ebusd then holds only these messages of the circuit's file: the
# others are under a condition on the scan answer, which the metadata does not state. Circuit -> the names a module has.
MODULE_ANSWERS: dict[str, frozenset[str]] = dict.fromkeys((f"fs{n}" for n in range(4, 9)), frozenset({
    "PowerDemand", "SolarSetpointReduction", "SupplyHCSetTemp", "RoomSetpointTemp", "OperatingMode", "VersionMajor",
    "RoomNormalTemp", "GradientCurve", "SummerWinterChangeOverTemp", "RoomSetbackTemp", "RoomFrostProtectionTemp"}))


# The reads of the WTC-A automat 03.06 go to `f6`, an address the system manager answers at too: with one on the bus the
# answer would not be the boiler's (companion contract), and none of its messages is read.
READ_AT_F6 = "ga306"


# Circuits a heating module may answer at as well, where ebusd gives it every message and every write of a room unit (up
# to definitions 4.8.0): only the software version read from the device tells the two apart (companion contract). The
# software of the scan answer is no proof: ebusd may show that of the module at the address of a real room unit.
ROOM_OR_MODULE = {f"fs{n}": f"fs{n}/VersionMajor" for n in (2, 3)}
MODULE_VERSIONS = frozenset({"323", "372"})  # software 23.05 and 72.03; 196 and 327 are room units
MODULE_REASON = "a heating module answers at this address, not a room unit"


def is_module(circuit: str, listed: Iterable[str]) -> bool:
    """Whether what ebusd lists of `circuit` (message names) is what a module at a room-unit address gives. Nothing
    listed says nothing (a scan not finished)."""
    names = set(listed)
    return bool(names) and names <= MODULE_ANSWERS.get(circuit, frozenset())


@dataclass(frozen=True)
class Mismatch:
    """A message of the metadata that ebusd did not load, or loaded with another definition."""

    key: str
    reason: str  # "missing" or "differs"; "left_out": the bridge does not read it (`mismatched_messages`)
    detail: str = ""


# ---- heating curves of the room units ------------------------------------------------------------------------
# The definitions may give, beside the messages, a table of curve formulas (coefficients, the range the bus
# established, the range only the vendor chart supports) and one curve per room unit naming the messages of its
# inputs. The integration evaluates nothing itself: it hands both to the panel, which draws the curve from live
# readings. A formula is known by its id; its `expression` text is for people and is never evaluated. A curve whose
# formula is unknown, or whose inputs name no message of the file, is left out with the reason. The key names are
# those of definitions 3.0.1 (their `docs/companion-contract.md`, "Curves"); this is the one place that reads them.

CURVE_FORMULAS_KEY = "curve_formulas"
CURVES_KEY = "curves"
# formulas this version can evaluate (the panel implements them, frontend/src/curve.ts)
KNOWN_CURVE_FORMULAS = ("wcm_curve_empirical_1",)
CURVE_INPUTS = ("slope", "outside", "room", "computed")
CURVE_OPTIONAL_INPUTS = ("room_normal", "room_setback", "room_frost", "flow_min", "flow_max", "changeover", "boost")


@dataclass(frozen=True)
class CurveRange:
    slope: tuple[float, float]
    x: tuple[float, float]  # x = room setpoint − outside temperature, K


@dataclass(frozen=True)
class CurveFormula:
    id: str
    c0_below: float  # offset below slope 10
    c0_from: float  # offset from slope 10
    a: float
    b: float
    c: float
    established: CurveRange  # established on the bus
    chart: CurveRange  # supported by the vendor chart only
    flow_max: float | None  # the top of the vendor chart: nothing drawn above
    status: str
    evidence: tuple[str, ...]
    label: dict[str, str] = field(default_factory=dict)  # name of the curve, per language (3.0.1)
    not_established: tuple[str, ...] = ()  # ids of what neither the bus nor the chart shows

    def as_dict(self) -> dict[str, Any]:
        return {"id": self.id, "c0_below": self.c0_below, "c0_from": self.c0_from,
                "a": self.a, "b": self.b, "c": self.c,
                "established": {"slope": list(self.established.slope), "x": list(self.established.x)},
                "chart": {"slope": list(self.chart.slope), "x": list(self.chart.x), "flow_max": self.flow_max},
                "status": self.status, "evidence": list(self.evidence), "label": dict(self.label),
                "not_established": list(self.not_established)}


@dataclass(frozen=True)
class Curve:
    circuit: str
    formula: CurveFormula
    inputs: dict[str, str]  # role -> message key; optional roles only when the file has the message


def _curve_range(raw: Any) -> tuple[float, float]:
    low, high = (float(v) for v in raw)
    if low > high:
        raise ValueError("range from high to low")
    return low, high


def _curve_formula(key: str, raw: dict[str, Any]) -> CurveFormula:
    c0 = raw["c0"]
    chart = raw["chart"]
    return CurveFormula(
        key, float(c0["below_slope_10"]), float(c0["from_slope_10"]),
        float(raw["a"]), float(raw["b"]), float(raw["c"]),
        CurveRange(_curve_range(raw["established"]["slope"]), _curve_range(raw["established"]["x"])),
        CurveRange(_curve_range(chart["slope"]), _curve_range(chart["x"])),
        float(chart["flow_max"]) if chart.get("flow_max") is not None else None,
        str(raw.get("status", "")), tuple(str(e) for e in raw.get("evidence") or ()),
        {str(k): str(v) for k, v in (raw.get("label") or {}).items()},
        tuple(str(i) for i in raw.get("not_established") or ()))


def parse_curves(data: dict[str, Any], messages: set[str]) -> tuple[dict[str, Curve], dict[str, str]]:
    """The curves of the metadata whose formula is known and whose inputs exist, and the reason for each left out
    (`curves.<circuit>` or `curve_formulas.<id>` -> reason). No tables (definitions before them): nothing."""
    problems: dict[str, str] = {}
    formulas: dict[str, CurveFormula] = {}
    for key, raw in (data.get(CURVE_FORMULAS_KEY) or {}).items():
        if key not in KNOWN_CURVE_FORMULAS:
            problems[f"{CURVE_FORMULAS_KEY}.{key}"] = "unknown formula"
            continue
        try:
            formulas[key] = _curve_formula(key, raw)
        except (KeyError, TypeError, ValueError) as err:
            problems[f"{CURVE_FORMULAS_KEY}.{key}"] = f"malformed: {err!r}"
    curves: dict[str, Curve] = {}
    for circuit, raw in (data.get(CURVES_KEY) or {}).items():
        where = f"{CURVES_KEY}.{circuit}"
        if not isinstance(raw, dict):
            problems[where] = "malformed"
            continue
        formula = formulas.get(raw.get("formula"))
        if formula is None:
            problems[where] = f"formula {raw.get('formula')!r} unknown or malformed"
            continue
        missing = [role for role in CURVE_INPUTS if raw.get(role) not in messages]
        if missing:
            problems[where] = f"no message for {', '.join(missing)}"
            continue
        inputs = {role: raw[role] for role in (*CURVE_INPUTS, *CURVE_OPTIONAL_INPUTS) if raw.get(role) in messages}
        curves[circuit] = Curve(circuit, formula, inputs)
    return curves, problems


@dataclass
class Model:
    version: str
    commit: str
    languages: tuple[str, ...]
    devices: dict[str, Device]
    messages: dict[str, Message]
    groups: dict[str, Group]
    value_entities: tuple[ValueEntity, ...] = ()
    experimental_entities: tuple[ValueEntity, ...] = ()  # the values of the hypotheses (definitions 4.0.0 and later)
    group_entities: tuple[GroupEntity, ...] = ()
    setting_entities: tuple[NumberDescription, ...] = ()
    subset_files: dict[str, SubsetFile] = field(default_factory=dict)  # file name -> part of a circuit it holds

    @property
    def number_entities(self) -> tuple[NumberDescription, ...]:
        return tuple(d for d in self.setting_entities if d.platform == "number")

    @property
    def select_entities(self) -> tuple[NumberDescription, ...]:
        return tuple(d for d in self.setting_entities if d.platform == "select")

    @property
    def time_entities(self) -> tuple[NumberDescription, ...]:
        return tuple(d for d in self.setting_entities if d.platform == "time")

    @property
    def writable_programs(self) -> tuple[Group, ...]:
        """Programs whose 21 slots all have write conditions (proven on that device) and are kept by that device
        (not read from another device's store, `shared_with`)."""
        return tuple(g for g in self.groups.values() if g.family == "program"
                     and all(self.messages[k].write is not None and not self.messages[k].shared_with
                             for k in g.members))

    def shared_group(self, group: Group) -> Group | None:
        """The program of another device whose store this program reads (`shared_with` on its slots), if any."""
        other = self.messages[group.members[0]].shared_with
        if not other or other not in self.messages:
            return None
        key = f"{self.messages[other].circuit}/{self.messages[other].group}"
        return self.groups.get(key)
    _by_circuit: dict[str, Device] = field(default_factory=dict)
    menus: dict[str, tuple[Menu, ...]] = field(default_factory=dict)  # device type -> its menus, in order
    vendor_schemes: dict[str, VendorScheme] = field(default_factory=dict)  # definitions 1.4.0 and later
    code_lists: dict[str, CodeList] = field(default_factory=dict)  # fault code lists, definitions 1.6.0 and later
    curves: dict[str, Curve] = field(default_factory=dict)  # circuit -> heating curve (definitions with them)
    curve_problems: dict[str, str] = field(default_factory=dict)  # curves of the file left out, and why
    questions: tuple[Question, ...] = ()  # what the definitions ask an owner to compare with a display

    @classmethod
    def load(cls, path: Path = METADATA_FILE) -> Model:
        return cls.from_dict(json.loads(Path(path).read_text(encoding="utf-8")))

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> Model:
        if data.get("schema") != SCHEMA:
            raise ValueError(f"metadata schema {data.get('schema')!r}, this version reads schema {SCHEMA}")
        devices = {
            key: Device(key, d["type"], d["label"], tuple(Circuit(c["circuit"], c["address"], c["file"])
                                                          for c in d["circuits"]))
            for key, d in data["devices"].items()}
        messages = {key: _message(key, m) for key, m in data["messages"].items()}
        groups = {
            f"{g['circuit']}/{g['id']}": Group(
                f"{g['circuit']}/{g['id']}", g["family"], g["circuit"], g["device"],
                g["id"], g["label"], tuple(g["members"]),
                bool(g.get("stored_only")),
                FaultPointer(**g["pointer"]) if g.get("pointer") else None)
            for g in data["groups"]}
        model = cls(data["definitions"]["version"], data["definitions"].get("commit", ""),
                    tuple(data["languages"]), devices, messages, groups)
        model._by_circuit = {c.circuit: d for d in devices.values() for c in d.circuits}
        model.menus = {kind: tuple(Menu(m["id"], m.get("parent") or "", m["label"]) for m in items)
                       for kind, items in data.get("menus", {}).items()}
        model.vendor_schemes = {
            key: VendorScheme(key, s["label"], s.get("document"))
            for key, s in (data.get("vendor_schemes") or {}).items()
            if isinstance(s, dict) and isinstance(s.get("label"), dict) and s["label"].get("en")}
        model.code_lists = _code_lists(data.get("vendor_code_lists"))
        model.questions = _questions(data.get("questions"), messages)
        model.curves, model.curve_problems = parse_curves(data, set(messages))
        model.subset_files = {
            name: SubsetFile(name, f["circuit"], f["address"].lower(), frozenset(f["holds"]), frozenset(f["writes"]))
            for name, f in (data.get("subset_files") or {}).items()}
        model.value_entities = _value_entities(model)
        model.experimental_entities = _experimental_entities(model)
        model.group_entities = _group_entities(model)
        model.setting_entities = _setting_entities(model)
        return model

    @property
    def write_levels(self) -> bool:
        """Whether the writes carry ebusd access levels (definitions 4.0.0 and later): the installer tier then
        follows `write.level`, else the risk class."""
        return any(m.write is not None and m.write.level for m in self.messages.values())

    @property
    def hypotheses(self) -> dict[str, Message]:
        """The hypotheses (definitions 4.0.0 and later), by key."""
        return {key: m for key, m in self.messages.items() if m.experimental}

    def vendor_codes(self, message: Message, fld: Field) -> tuple[VendorCode, ...]:
        """The codes of one value: those of its field, else those of its message (a message of one value carries
        them itself); for a message reading the register of another (`same_as`), those of the other."""
        found = fld.vendor_codes or message.vendor_codes
        if not found and message.same_as in self.messages:
            other = self.messages[message.same_as]
            twin = other.field(fld.name)
            found = (twin.vendor_codes if twin else ()) or other.vendor_codes
        return found

    def scheme_label(self, scheme: str) -> dict[str, str]:
        """The label of a scheme in each language; its key when this version does not know it."""
        known = self.vendor_schemes.get(scheme)
        return known.label if known else {"en": scheme}

    def code_attributes(self, message: Message, fld: Field, language: str) -> dict[str, str]:
        """`vendor_code` and `vendor_scheme` (its label in `language`) of an entity, nothing for a value without a
        code. Several codes are joined by ", ", their schemes in the same order (each once)."""
        codes = self.vendor_codes(message, fld)
        if not codes:
            return {}
        labels = dict.fromkeys(_in(self.scheme_label(c.scheme), language) for c in codes)
        return {"vendor_code": ", ".join(c.code for c in codes), "vendor_scheme": ", ".join(labels)}

    def fault_code(self, fld: Field, value: Any, boilers: frozenset[str] | None = None) -> CodeEntry | None:
        """What the fault number `value` of a field means: the entry of the first of the field's lists that holds
        it (the lists of one field share no number). None for 0 (no fault), a number in no list, a field without
        lists or a value that is not a whole number.

        A field with `boiler_code_lists` holds the numbers of whatever boiler is installed, and a number means another
        fault from one type to the next (companion contract, "The list by type of boiler"). The lists that are no
        boiler's come first; then the list of each type of `boilers`, those present (`boiler_types`), all of which
        must give the number the same codes and label. None when they do not, when no boiler is known (`boilers` None
        or empty) or when one is of a type without a list."""
        if isinstance(value, bool) or not isinstance(value, int) or value == 0:
            return None
        by_boiler = fld.boiler_code_lists
        for name in fld.code_lists:
            if by_boiler is None or name not in by_boiler.values():
                if (entry := self._code_entry(name, value)) is not None:
                    return entry
        if by_boiler is None or not boilers:
            return None
        first, *others = [self._code_entry(by_boiler.get(boiler), value) for boiler in sorted(boilers)]
        return first if first is not None and all(entry == first for entry in others) else None

    def _code_entry(self, name: str | None, value: int) -> CodeEntry | None:
        known = self.code_lists.get(name) if name is not None else None
        return None if known is None else known.entries.get(value)

    def boiler_types(self, slave_addresses: set[str], loaded: dict[str, set[str]],
                     known: Iterable[str] = ()) -> frozenset[str] | None:
        """The device types of the boilers on the bus (`loaded` as for `present_devices`); None when one of them is
        not known: a boiler address answers and ebusd loaded no file of a circuit of the metadata there. Empty when
        no boiler answers.

        Beside a boiler that answers, one of `known` (the ids of the devices of the installation) whose address does
        not answer counts too: switched off, or not scanned yet after a restart of ebusd, it may have caused a fault
        number stored before, which must not get the meaning of the boiler left. A boiler that answers at the address
        takes its place."""
        types: set[str] = set()
        for address in BOILER_ADDRESSES & slave_addresses:
            found = {device.type for device in self.devices.values() for c in device.circuits
                     if c.address == address and self.answers(c, slave_addresses, loaded)}
            if not found:
                return None
            types |= found
        if types:
            for device in (self.devices[device_id] for device_id in known if device_id in self.devices):
                addresses = BOILER_ADDRESSES & {c.address for c in device.circuits}
                if addresses and not addresses & slave_addresses:
                    types.add(device.type)
        return frozenset(types)

    def fault_attributes(self, fld: Field, value: Any, language: str, kind: str | None = None,
                         boilers: frozenset[str] | None = None) -> dict[str, str]:
        """`fault_code` (`F36`) and `fault` (`F36 – System water pressure too low`, the label in `language`) of a
        fault number; nothing when it is in no list. `kind` is the letter a boiler's fault memory stores with the
        number (`warning` or `fault`): of a number that is both, the code of that kind; without it, both codes
        (`W15/F15`), since a WCM fault log does not store the letter. `boilers`: see `fault_code`."""
        entry = self.fault_code(fld, value, boilers)
        if entry is None:
            return {}
        return {"fault_code": (code := fault_codes(entry, kind)),
                "fault": f"{code}{NAME_SEPARATOR}{_in(entry.label, language)}"}

    def boiler_fault_attributes(self, value: int, language: str, boilers: frozenset[str] | None) -> dict[str, str]:
        """`fault_code` and `fault` of a number a boiler itself sends: read in the lists of the types of boiler present
        only (`boiler_code_lists`, definitions 4.7.1 and later), which must agree; else nothing."""
        lists = next((fld.boiler_code_lists for m in self.messages.values() for fld in m.fields
                      if fld.boiler_code_lists), None)
        if not lists or not boilers:
            return {}
        first, *others = [self._code_entry(lists.get(boiler), value) for boiler in sorted(boilers)]
        if first is None or any(entry != first for entry in others):
            return {}
        return {"fault_code": (code := fault_codes(first, None)),
                "fault": f"{code}{NAME_SEPARATOR}{_in(first.label, language)}"}

    def device_of(self, message: Message) -> Device:
        return self.devices[message.device]

    def continuations(self, group: Group) -> dict[str, list[Message]]:
        """Member key -> the messages that continue its entry (`part_of`, definitions 2.4.0 and later: an entry of
        the oil boiler's fault memory is read as `FaultHistoryEntry<n>` and `FaultHistoryEntry<n>Values`)."""
        out: dict[str, list[Message]] = {}
        for message in self.messages.values():
            if message.part_of and message.part_of in group.members:
                out.setdefault(message.part_of, []).append(message)
        return out

    def group_keys(self, group: Group) -> tuple[str, ...]:
        """The messages read for a group: its members, and the messages that continue them."""
        more = self.continuations(group)
        return tuple(key for member in group.members for key in (member, *(m.key for m in more.get(member, ()))))

    def former_circuits(self) -> dict[str, str]:
        """Former circuit -> circuit now, for a circuit a release renamed (definitions 3.7.0: `sol` became `wrsol`):
        a message of it carries `renamed_from` under the former circuit, which no message of this metadata has."""
        circuits = {m.circuit for m in self.messages.values()}
        out: dict[str, str] = {}
        for message in self.messages.values():
            former = (message.renamed_from or "").partition("/")[0]
            if former and former != message.circuit and former not in circuits:
                out[former] = message.circuit
        return out

    def present_devices(self, slave_addresses: set[str],
                        loaded: dict[str, set[str]] | None = None) -> dict[str, Device]:
        """Devices with at least one circuit that answers on the bus (`answers`). The device of the broadcast
        messages has no address of its own: it is present as soon as another device is, or ebusd loaded a file at
        an address of the metadata (`08..hc`: `KaStatus` decodes the broadcast of an automat the definitions do
        not cover).

        `loaded` maps an address to the circuits ebusd loaded a file of there (`loaded_circuits`, or the circuits
        `find` lists messages of), or that the bridge reads there. A scan answer alone is not enough (companion
        contract, "Whether a device is there"): at `08` ebusd loads upstream's Wolf file `08..hc` for an automat
        software without a file of its own, which decodes nothing of a Weishaupt automat, and two devices of the
        metadata may answer at one address (`bc1` and `ob` from 2.4.0, `ga12` and `ga315` from 3.1.0), of which
        ebusd loads the file of one. At an address with no file loaded yet (ebusd still scanning, or its scan of the
        device failed) no device is present: a device taken then would stay in the device registry of an
        installation that does not have it."""
        present = {key: device for key, device in self.devices.items()
                   if any(self.answers(c, slave_addresses, loaded) for c in device.circuits)}
        addresses = {c.address for d in self.devices.values() for c in d.circuits}
        if present or any(a in slave_addresses and (loaded or {}).get(a) for a in addresses):
            present.update({key: device for key, device in self.devices.items()
                            if all(c.address == "fe" for c in device.circuits)})
        return present

    def answers(self, c: Circuit, slave_addresses: set[str], loaded: dict[str, set[str]] | None = None) -> bool:
        """Whether a circuit answers on the bus: its address does, and ebusd loaded the file of this circuit there
        (`present_devices`)."""
        return c.address in slave_addresses and c.circuit in (loaded or {}).get(c.address, set())

    def subsets_loaded(self, files_by_address: dict[str, tuple[str, ...]]) -> list[SubsetFile]:
        """The files of `subset_files` ebusd loaded at their address (`files_by_address`: address -> the file names
        of `info`, `tem/fc..wrsol.SW2422.csv`)."""
        found = []
        for address, files in files_by_address.items():
            for name in files:
                subset = self.subset_files.get(name.rsplit("/", 1)[-1].removesuffix(".csv"))
                if subset is not None and subset.address == address.lower():
                    found.append(subset)
        return found

    def left_out(self, subsets: list[SubsetFile]) -> tuple[set[str], set[str]]:
        """Of the files `subsets` ebusd loaded: the keys of the messages of their circuits they do not hold, and the
        keys of the messages they hold and do not write. Neither is a mismatch: the file leaves them out on purpose
        (companion contract, "A file that holds part of its circuit")."""
        omitted, unwritten = set(), set()
        for subset in subsets:
            for key, message in self.messages.items():
                if message.circuit != subset.circuit:
                    continue
                if message.name not in subset.holds:
                    omitted.add(key)
                elif message.name not in subset.writes:
                    unwritten.add(key)
        return omitted, unwritten

    def module_left_out(self, circuits: Iterable[str]) -> set[str]:
        """Of the circuits a module answers at (`is_module`): the keys of the messages such a module does not have.
        Not a mismatch: ebusd leaves them out on purpose."""
        circuits = set(circuits)
        return {key for key, message in self.messages.items()
                if message.circuit in circuits and message.name not in MODULE_ANSWERS[message.circuit]}

    def not_for_the_boiler(self, circuits: Iterable[str], manager: bool) -> set[str]:
        """The messages of the automat read at `f6` (`READ_AT_F6`) where a system manager, or another Kromschröder device
        at its address (`manager`), may answer in its place: not to be read."""
        circuits = set(circuits)
        if READ_AT_F6 not in circuits or not (manager or "ka" in circuits):
            return set()
        return {key for key, message in self.messages.items() if message.circuit == READ_AT_F6}

    def unlisted(self, circuits: set[str], loaded: dict[str, list]) -> set[str]:
        """The messages of `NEEDS_DEVICE_AT` ebusd does not list (`loaded`, as in `compare`): not on this bus."""
        return {key for key in NEEDS_DEVICE_AT if (message := self.messages.get(key)) is not None
                and message.circuit in circuits
                and not any(d.name == message.name for d in loaded.get(message.circuit, []))}

    def compare(self, circuits: set[str], loaded: dict[str, list]) -> list[Mismatch]:
        """Compare the messages of `circuits` with the definitions ebusd loaded (`loaded`: circuit -> list of
        ebusd.Definition). ebusd cannot tell which release it runs, so this is done message by message."""
        mismatches = []
        for message in self.messages.values():
            if message.circuit not in circuits or not (message.read or message.passive) or message.experimental:
                continue  # a hypothesis: listed by ebusd only when granted its level, never compared
            candidates = [d for d in loaded.get(message.circuit, [])
                          if d.name == message.name and (d.is_passive if message.passive else d.is_read)]
            if not candidates:
                if message.key in NEEDS_DEVICE_AT:
                    continue  # `unlisted`
                tested = CONDITIONAL.get(message.key, "").rpartition("/")[2]
                if not any(d.name == tested and d.is_read for d in loaded.get(message.circuit, [])):
                    mismatches.append(Mismatch(message.key, "missing"))
                continue
            detail = _difference(message, candidates[0])
            if detail:
                mismatches.append(Mismatch(message.key, "differs", detail))
        return mismatches


def fault_codes(entry: CodeEntry, kind: str | None = None) -> str:
    """The code shown for a fault number: of a number that is both a warning and a fault, the one of `kind`
    (`warning` -> W, `fault` -> F) when given, else both, `W15/F15`."""
    letter = {"warning": "W", "fault": "F"}.get(kind or "")
    chosen = [c for c in entry.codes if letter and c[:1].upper() == letter]
    return "/".join(chosen[:1] or entry.codes)


def _number(value: Any) -> float | None:
    """A number of the metadata as a float; anything else (absent, null, not a number) as None."""
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    return float(value)


def _write_values(write: dict[str, Any]) -> dict[str, str] | None:
    """`values` of write conditions: None without the key, an empty list (which `writes.value_lists` refuses) for
    anything but an object, so that a file this version cannot read never opens the whole list of the field."""
    if "values" not in write:
        return None
    values = write["values"]
    return {str(raw): str(name) for raw, name in values.items()} if isinstance(values, dict) else {}


def _message(key: str, data: dict[str, Any]) -> Message:
    fields = tuple(
        Field(f["name"], f["type"], index, f.get("kind", data["kind"]), f.get("label"), f.get("unit"),
              f.get("divisor"), f.get("values"), f.get("value_labels"), bool(f.get("skip")), bool(f.get("guard")),
              f.get("min"), f.get("max"), f.get("step"), f.get("description"), f.get("absent"), f.get("renamed_from"),
              _vendor_codes(f.get("vendor_codes")), _names(f.get("code_lists")),
              absent_below=_number(f.get("absent_below")), off=_number(f.get("off")),
              boiler_code_lists=f["boiler_code_lists"] if isinstance(f.get("boiler_code_lists"), dict) else None)
        for index, f in enumerate(data["fields"]))
    write = data.get("write")
    hypothesis = data.get("hypothesis") if isinstance(data.get("hypothesis"), dict) else None
    if hypothesis is not None or data.get("status") == "hypothesis" or data.get("level") == HYPOTHESIS_LEVEL:
        write = None  # a hypothesis is never written, whatever the file says
        hypothesis = hypothesis or {}
    conditions = None if write is None else WriteConditions(
        write["source"], bool(write.get("runtime_checksum")), write["risk"], write.get("proof", ""),
        tuple(write.get("open", ())), write.get("min"), write.get("max"), write.get("step"), write.get("range_source"),
        write.get("below"), write.get("above"), write.get("level"), _write_values(write),
        _number(write["trial"].get("step")) if isinstance(write.get("trial"), dict) else None)
    return Message(key, data["circuit"], data["name"], data["address"], data["device"], data["menu"], data["kind"],
                   data["label"], bool(data["passive"]), data.get("poll"), fields, bool(data.get("compose")),
                   data.get("family"), data.get("group"), data.get("position"), data.get("same_as"),
                   conditions, data.get("renamed_from"), bool(data.get("read", True)), data.get("description"),
                   data.get("shared_with"), _vendor_codes(data.get("vendor_codes")), data.get("part_of"),
                   data.get("level"), hypothesis)


def language_of(code: str | None) -> str:
    """`de-CH` -> `de`; a language the integration has no texts in -> `en`."""
    base = (code or "en").split("-")[0].lower()
    return base if base in LANGUAGES else "en"


def label_language_of(code: str | None) -> str:
    """`pl-PL` -> `pl`: the language of the metadata's labels for Home Assistant's language, `en` for one the
    metadata has no labels in."""
    base = (code or "en").split("-")[0].lower()
    return base if base in LABEL_LANGUAGES else "en"


def in_language(labels: dict[str, str], language: str) -> str:
    """A label of the metadata in `language`, in English when it has none in that language."""
    return labels.get(language) or labels.get("en") or next(iter(labels.values()), "")


def joined(first: dict[str, str], second: dict[str, str]) -> dict[str, str]:
    """`<first> – <second>` in every language either has, each part in English where it lacks that language."""
    return {lang: f"{in_language(first, lang)}{NAME_SEPARATOR}{in_language(second, lang)}"
            for lang in sorted({*first, *second}, key=lambda lang: (lang not in LANGUAGES, lang))}


_in = in_language


def _base_type(name: str) -> str:
    """`BI0:1` of ebusd is the `BI0` of the metadata; other lengths (`BI0:7`, `HEX:2`) are written in both."""
    return name[:-2] if name.startswith("BI") and name.endswith(":1") else name


def later_name(message: Message, fld: Field) -> str | None:
    """The name a field of the metadata before 5.0.0 has from there on (`NAMES_FROM_5`), None when it keeps its own."""
    return NAMES_FROM_5.get((message.name, fld.name))


def _renamed_in_5(message: Message, fld: Field) -> bool:
    """Whether this is a field of the metadata from 5.0.0 on, under its new name."""
    return fld.renamed_from is not None and NAMES_FROM_5.get((message.name, fld.renamed_from)) == fld.name


def former_key(message: Message, fld: Field) -> str | None:
    """`<message>/<field>` before a release renamed the message (`renamed_from` on the message) or the field
    (`renamed_from` on the field, definitions 0.6.0 and later); None when neither was renamed."""
    if not message.renamed_from and not fld.renamed_from:
        return None
    return f"{message.renamed_from or message.key}/{fld.renamed_from or fld.name}"


def moved_from(message: Message, fld: Field) -> str | None:
    """`<message>/<field>` of the entity a field of a message of `MOVES_FROM` continues, None for any other."""
    move = MOVES_FROM.get(message.key)
    if move is None:
        return None
    other, names = move
    return f"{other}/{names.get(fld.name) or fld.renamed_from or fld.name}"


# The boilers' own decoding of the status broadcast from f1 (`ob/Status` from 2.4.0, `ga12/Status` and `ga315/Status`
# from 3.1.0). With a system manager on the same bus and definitions before 3.2.0, ebusd loads the boiler's file first
# and keeps its `Status` for the telegram, which the manager sends there: the manager's state decoded with the
# boiler's meaning, and `ka/Status` not loaded (no installation of that kind is on record). From 3.2.0 `ka/Status` is
# a message of ebusd's broadcast file, available where a system manager answered the scan ("proposal B"): ebusd lists
# it next to the boiler's `Status` (its circuit printed `Ka`) and decodes the manager's broadcast with it, the
# boiler's `Status` staying empty (companion contract of the definitions, "Who decodes the status broadcast from f1").
# Which case it is comes from ebusd (it lists `ka/Status` or not), not from the version of the metadata.
BOILER_STATUS = ("ob/Status", "ga12/Status", "ga315/Status")


def status_not_established(circuits: set[str], manager_status: bool = False) -> set[str]:
    """The status messages not read where a system manager (`ka`) and a boiler of `BOILER_STATUS` are both on the
    bus and ebusd does not list `ka/Status` (`manager_status` false: definitions before 3.2.0): the boiler's
    `Status` (what it decodes is the manager's state, with another meaning) and `ka/Status` (ebusd does not load it
    there, which is no mismatch). Empty on any other bus, and where ebusd lists `ka/Status`."""
    if "ka" not in circuits or manager_status:
        return set()
    boilers = {key for key in BOILER_STATUS if key.split("/")[0] in circuits}
    return boilers | {"ka/Status"} if boilers else set()


def manager_status_listed(circuits: set[str], ka_names: set[str]) -> bool:
    """Whether ebusd lists the manager's status (`ka/Status`, by the names of the definitions of `ka` it loaded) where
    a system manager and a boiler of `BOILER_STATUS` are both on the bus (definitions 3.2.0 and later)."""
    return "ka" in circuits and any(key.split("/")[0] in circuits for key in BOILER_STATUS) and "Status" in ka_names


def superseded(usable: set[str]) -> set[str]:
    """The messages another one replaces (`SUPERSEDES`) where that one is usable, that is loaded as the metadata
    describes it: with an ebusd (or a bridge) still on definitions 2.x, `ka/Status` is missing and `KaStatus`
    stays. And the boiler's own `Status` where `ka/Status` is usable next to it (definitions 3.2.0 and later under a
    system manager): ebusd gives the manager's broadcast to `ka/Status` and leaves the boiler's empty."""
    out = {old for new, old in SUPERSEDES.items() if new in usable}
    if "ka/Status" in usable:
        out |= set(BOILER_STATUS)
    return out


def same_fields(names: Sequence[str], message: Message) -> bool:
    """Whether values given in the order of the fields `names` are those of `message`, in its order: each field has that
    name, had it (`renamed_from`) or will have it (`NAMES_FROM_5`)."""
    return len(names) == len(message.fields) and all(
        name in (ours.name, ours.renamed_from, later_name(message, ours)) for name, ours in zip(names, message.fields))


def _difference(message: Message, definition) -> str:
    """Empty when the definition ebusd loaded is the one the metadata describes. A field renamed by a later release
    (`renamed_from`) may still carry its former name in ebusd, and one of `NAMES_FROM_5` its later one: the values are
    the same, read by position."""
    loaded = [f for f in definition.fields if not f.type.startswith("IGN")]
    if not same_fields([f.name for f in loaded], message):
        return f"fields {','.join(f.name for f in loaded)}"
    for ours, theirs in zip(message.fields, loaded):
        if not same_number(_base_type(theirs.type), _base_type(ours.type)):
            return f"{ours.name}: type {theirs.type}, expected {ours.type}"
        if theirs.name != ours.name and (later_name(message, ours) or _renamed_in_5(message, ours)) and (
                ours.skip or not theirs.divisor_or_values):
            continue  # 5.0.0 also gave it a list of values: not shown here, or named by `signed_values`
        if ours.values is not None:
            expected = ";".join(f"{raw}={name}" for raw, name in sorted(ours.values.items(), key=lambda i: int(i[0])))
        else:
            expected = "" if ours.divisor is None else str(ours.divisor)
        if theirs.divisor_or_values != expected and not _fewer_values(
                theirs.divisor_or_values, ours.values) and not _phases_of_5(ours, theirs.divisor_or_values, expected):
            return f"{ours.name}: divisor or values {theirs.divisor_or_values!r}, expected {expected!r}"
        if theirs.unit != (ours.unit or ""):
            return f"{ours.name}: unit {theirs.unit!r}, expected {ours.unit!r}"
    return ""


def same_number(loaded: str, ours: str) -> bool:
    """Whether ebusd reads a field with the type of the metadata, or with the other of the two types of a 16-bit
    number: releases of the definitions change registers from UIN to SIN (the summer/winter changeover for its "off",
    -40.0, in 4.7.0; in 4.7.1 those a device answers 0x8000 for when it has no value), and ebusd may run the release
    before or after the metadata's. Both decode 0 to 0x7fff alike; `signed_text` settles the rest. The pump run-on P41 of a
    WTC-GB was read as a whole byte up to 4.x; from 5.0.0 without its bit 7, which is another setting."""
    return loaded == ours or {loaded, ours} in ({"UIN", "SIN"}, {"UCH", LOW_BITS})


def signed_text(fld: Field, text: str) -> str:
    """What ebusd answers for a field the metadata reads signed, as the definitions of the metadata give it: ebusd on
    a release that reads the field unsigned prints 0x8000, "no value", as 32768 (3276.8 with divisor 10), here `-`,
    and a negative value as one above it (6513.6), here -40.0. SIN itself never gives such a number. Any other text,
    and every text of a field the metadata does not read signed, is returned as it is. A whole byte read for the lower seven
    bits of it loses its bit 7 (`same_number`)."""
    if fld.type == LOW_BITS and text.isdecimal() and int(text) > 0x7F:
        return str(int(text) & 0x7F)
    if _base_type(fld.type) != "SIN":
        return text
    divisor = 1 if fld.values else fld.divisor or 1  # a number a value list does not hold is printed bare
    try:
        number = float(text)
    except ValueError:
        return text
    scaled = number * divisor if divisor > 0 else number / -divisor
    if not 0x8000 <= scaled + 0.5 < 0x10000:
        return text
    raw = round(scaled)
    if raw == 0x8000:
        return NO_VALUE
    if fld.values:
        return text
    signed = raw - 0x10000
    return str(signed * -divisor if divisor < 0 else signed if divisor == 1 else signed / divisor)


def signed_values(message: Message, values: tuple[str, ...]) -> tuple[str, ...]:
    """The values of a reading of `message`, each as `signed_text` gives it; the number of a field the definitions 5.0.0
    renamed and gave a list of values, which an ebusd before prints bare, by its name in that list; a phase of the
    WTC-A under the name of the other side (`PHASES_FROM_5`) by its name in the metadata."""
    def shown(fld: Field, text: str) -> str:
        if fld.name == "operatingphase" and fld.values and text not in (names := fld.values.values()):
            return next((name for pair in PHASES_FROM_5.items() if text in pair for name in pair if name in names), text)
        return fld.values.get(text, text) if fld.values and _renamed_in_5(message, fld) else signed_text(fld, text)

    return tuple(shown(message.fields[index], text) if index < len(message.fields) else text
                 for index, text in enumerate(values))


def _phases_of_5(ours: Field, loaded: str, expected: str) -> bool:
    """Whether the two lists of phases differ only as 5.0.0 changed that of the WTC-A (`PHASES_FROM_5`)."""
    def split(text: str) -> tuple[set[str], set[str]]:
        late = {item for item in text.split(";") if item[:2] in ("7=", "8=", "9=")}
        return set(text.split(";")) - late, late

    before = {"7=GasValve1Check", "8=GasValve2Check", "9=PostPurge"}
    after = {"7=GasValveCheck", "8=PostPurge"}
    (same, late), (same_expected, late_expected) = split(loaded), split(expected)
    return ours.name == "operatingphase" and same == same_expected and {
        frozenset(late), frozenset(late_expected)} == {frozenset(before), frozenset(after)}


def _fewer_values(loaded: str, ours: dict[str, str] | None) -> bool:
    """Whether ebusd's value list (`1=Standby;3=…`) is part of the metadata's, each value under the same name: the
    definitions of an earlier release, before a value was added (the operating mode 20 in 3.7.0). A value read is
    decoded alike, and the one added is shown as ebusd gives it until ebusd loads the release."""
    if not ours or not loaded or "=" not in loaded:
        return False
    pairs = [item.partition("=") for item in loaded.split(";")]
    return all(sep and ours.get(raw) == name for raw, sep, name in pairs)


def _value_entities(model: Model) -> tuple[ValueEntity, ...]:
    """One entity per value that is not part of a group, with a name that is unique on its device.

    The translation key is `<device type>_<message>` (one value) or `<device type>_<message>_<field>`: devices of
    one type share their names. A message that reads the same register as another of its device is left out."""
    drafts = []
    for message in model.messages.values():
        if message.same_as or message.family in ("program", "fault_history") or message.experimental:
            continue  # a hypothesis: `_experimental_entities`
        if not (message.read or message.passive):  # write-only (the date and time broadcast): nothing to show
            continue
        shown = [f for f in message.fields if f.shown]
        for fld in shown:  # a time of day (TTQ, LegionellaStartTime from 0.6.0) is shown as its text, 08:30
            single = len(shown) == 1
            label = message.label if single or fld.label is None else fld.label
            composed = joined(message.label, label)
            name = label if single or not message.compose else composed
            drafts.append([message, fld, single, name, composed])
    device_type = {m.key: model.device_of(m).type for m in model.messages.values()}

    def key_of(draft) -> str:
        message, fld, single = draft[:3]
        return f"{device_type[message.key]}_{message.name.lower()}" + ("" if single else f"_{fld.name.lower()}")

    # a field whose name is already used on its device is prefixed with the label of its message; the circuits of a
    # device that ebusd loads one of (`ga12`, `ga315`) may repeat each other's names
    for _ in range(2):
        used = Counter(scope for message, _, _, name, _ in drafts for scope in _scopes(model, message, name))
        for draft in drafts:
            message, _, single, name, composed = draft
            if any(used[scope] > 1 for scope in _scopes(model, message, name)) and not single:
                draft[3] = composed
        # the devices of one type share their names: prefixed on one, prefixed on all (`MixerClosing` of the heating
        # modules 2 and 3, definitions 4.7.0, bears the name of a field of `HcMode`, which the modules 4 to 8 have too)
        prefixed = {key_of(d) for d in drafts if d[3] is d[4] and not d[2]}
        for draft in drafts:
            if key_of(draft) in prefixed:
                draft[3] = draft[4]
    entities = [ValueEntity(draft[0], draft[1], key_of(draft), draft[3]) for draft in drafts]
    _check_unique(entities, model)
    return tuple(entities)


def _experimental_entities(model: Model) -> tuple[ValueEntity, ...]:
    """One entity per shown value of a hypothesis (definitions 4.0.0 and later), named by the metadata's labels (the
    translations hold no names for them): created only when the bridge reads them, disabled, as diagnostics. The
    identity is the message key and field, as for the other values: a hypothesis later established keeps it."""
    entities = []
    for message in model.messages.values():
        if not message.experimental or not (message.read or message.passive):
            continue
        shown = [f for f in message.fields if f.shown]
        for fld in shown:
            single = len(shown) == 1
            name = message.label if single or fld.label is None else joined(message.label, fld.label)
            key = f"experimental_{model.device_of(message).type}_{message.name.lower()}" + (
                "" if single else f"_{fld.name.lower()}")
            entities.append(ValueEntity(message, fld, key, name))
    return tuple(entities)


def single_setting(message: Message) -> Field | None:
    """The field of a writable setting of one value, None for anything else (program slots, the date and time
    broadcast: several fields, not exposed by this version)."""
    shown = [f for f in message.fields if f.shown]
    if not message.writable or message.kind != "setting" or message.family or len(shown) != 1:
        return None
    return shown[0]


def _setting_entities(model: Model) -> tuple[NumberDescription, ...]:
    """One entity per writable register of a device. A writable message that reads the same register as another
    message of its device (`same_as`, e.g. the system manager's own circuit `em1` and `ka`) gets none when the
    other one is writable too, and otherwise takes the name of the other one's sensor, which is the one shown.
    A setting of a boiler gets none: it is changed in the panel only, through the bridge (`boiler_writes`)."""
    shown = {e.message.key: e for e in model.value_entities}
    numbers = []
    for message in model.messages.values():
        if single_setting(message) is None or (message.write is not None and message.write.risk == "boiler"):
            continue
        if message.same_as:
            if model.messages[message.same_as].writable:
                continue
            base = shown[message.same_as]
        else:
            base = shown[message.key]
        numbers.append(NumberDescription(message, base.field, base.translation_key, base.name))
    return tuple(numbers)


def _group_entities(model: Model) -> tuple[GroupEntity, ...]:
    entities = []
    for group in model.groups.values():
        if group.family == "fault_counter":  # its counters are value entities
            continue
        prefix = "program" if group.family == "program" else model.devices[group.device].type
        entities.append(GroupEntity(group, f"{prefix}_{group.id}", group.label))
    _check_unique(entities, model)
    return tuple(entities)


def _alternatives(device: Device) -> set[str]:
    """Circuits of a device that share their address with another circuit of it: ebusd loads the file of one of
    them, by the software the device answers the scan with (the gas boiler WTC-A, `ga12` and `ga315` at 08, from
    3.1.0). Empty for every other device."""
    at = Counter(c.address for c in device.circuits)
    return {c.circuit for c in device.circuits if at[c.address] > 1}


def _scopes(model: Model, message: Message, name: dict[str, str]) -> list[tuple[str, str | None, str]]:
    """Where a name must be unique: on the device; for a device with alternative circuits, on each of them with the
    device's other circuits (two alternatives are never loaded together)."""
    alternatives = _alternatives(model.devices[message.device])
    if message.circuit in alternatives:
        return [(message.device, message.circuit, name["en"])]
    return [(message.device, circuit, name["en"]) for circuit in sorted(alternatives)] or \
        [(message.device, None, name["en"])]


def _check_unique(entities, model: Model) -> None:
    names: dict[str, dict[str, str]] = {}
    for entity in entities:
        known = names.setdefault(entity.translation_key, entity.name)
        if known != entity.name:
            raise ValueError(f"translation key {entity.translation_key}: {known} and {entity.name}")
    per_device = Counter(scope for e in entities if isinstance(e, ValueEntity)
                         for scope in _scopes(model, e.message, e.name))
    per_device.update((e.group.device, None, e.name["en"]) for e in entities if isinstance(e, GroupEntity))
    twice = [key for key, count in per_device.items() if count > 1]
    if twice:
        raise ValueError(f"names used twice on a device: {twice}")


def loaded_circuits(files_by_address: dict[str, tuple[str, ...]]) -> dict[str, set[str]]:
    """Address -> the circuits of the files ebusd loaded for it, from the file names of `info`
    (`kromschroeder/08.w.bc1.SW1104.csv`: `ZZ.ID.CIRCUIT…`, the circuit is the third part)."""
    out: dict[str, set[str]] = {}
    for address, files in files_by_address.items():
        for name in files:
            parts = name.rsplit("/", 1)[-1].split(".")
            if len(parts) > 3:
                out.setdefault(address.lower(), set()).add(parts[2].lower())
    return out
