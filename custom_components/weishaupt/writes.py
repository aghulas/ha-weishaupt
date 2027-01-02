"""What may be written, and the bytes of a write. No Home Assistant dependency.

A setting is writable only when the metadata of the definitions release gives it write conditions (a lot proves
the write, an evidence record names it) and ebusd loaded its write definition as the release has it. Anything else in
the metadata stays read-only.

The telegram of a write is built here, byte for byte, and sent with `write -c <circuit> -h <bytes>`: ebusd sends it
only when the bytes match the write definition it loaded for that circuit, the run-time checksum included on a
build that has it (john30/ebusd#1825). A register write is `ZZ 50 23 05 <crc> <addr> <sub> <low> <high>`: one 16-bit
register per telegram, value low byte first, `<crc>` a CRC-8 (polynomial 0x5C) over the four bytes after it
(`evidence/register-write-crc.md` of the definitions).
"""
from __future__ import annotations

import math
import re
from dataclasses import dataclass

from .const import BOILER_ADDRESSES, BOILER_DEVICE_TYPES
from .ebusd import Definition
from .model import (INSTALL_LEVEL, TIME_OF_DAY, Field, Message, Model, WriteConditions, same_number,
                    single_setting)

PBSB = "5023"
WCRC_MARKER = "[WCRC]"

# Linked bounds, which no record of the definitions states yet (the contract, docs/companion-contract.md of the
# workbench, says so; the ranges are those of evidence/settings-writes.md): on one circuit the setback room
# temperature stays at or below the normal one, the minimum flow temperature at or below the maximum. (lower,
# upper) message names. Held here for this beta: when the metadata carries linked bounds, they replace these.
LINKED: tuple[tuple[str, str], ...] = (
    ("RoomSetbackTemp", "RoomNormalTemp"),
    ("SupplyMinTemp", "SupplyMaxTemp"),
)
TYPES = {"UIN": (0, 0xFFFE), "SIN": (-0x7FFF, 0x7FFF)}  # 0xffff and 0x8000 are the replacement values
OTHER_SIGN = "ebusd loaded a write definition of the other sign, and the range is not coded alike by both"
QUARTERS_PER_DAY = 96
_TIME = re.compile(r"(\d{1,2}):(\d{2})")
NOT_PART = "the entries it may take are not part of its value list"
TIME_RANGE = "a time of day with a range, which this version does not know"
RISKS = ("comfort", "regulation")  # any other class of the metadata is not written
BOILER_REASON = "it is addressed to a boiler, and nothing but the bridge's own sequence writes to a boiler"


def boiler_addresses(model: Model) -> frozenset[str]:
    """The bus addresses nothing is ever written to: those of boilers 1 to 5, and of every device of a boiler type."""
    return BOILER_ADDRESSES | {c.address.lower() for d in model.devices.values() if d.type in BOILER_DEVICE_TYPES
                               for c in d.circuits}


def crc(data: bytes) -> int:
    """CRC-8, polynomial 0x5C, initial value the first byte, over all the bytes given."""
    value = data[0]
    for byte in data[1:]:
        for _ in range(8):
            value = ((value << 1) ^ 0x5C) & 0xFF if value & 0x80 else (value << 1) & 0xFF
        value ^= byte
    return value


def round_half_away(value: float) -> int:
    """How ebusd turns a value times its divisor into an integer."""
    return int(math.floor(abs(value) + 0.5)) * (1 if value >= 0 else -1)


def default_step(divisor: int) -> float:
    """Step of a field the definitions give none: one register unit, in the unit of the value. Divisor 1: 1; a
    divisor N > 1 divides the register (step 1/N); a negative divisor -N multiplies it (step N)."""
    if divisor < 0:
        return float(-divisor)
    return 1.0 if divisor == 1 else 1.0 / divisor


def time_text(quarters: float) -> str:
    """Quarters of an hour since midnight as a time: 89 -> `22:15`, and `22:10` for a time that is not on a quarter."""
    if not 0 <= quarters < math.inf:
        return f"{quarters:g}"
    seconds = round(quarters * 900)
    text = f"{seconds // 3600:02d}:{seconds // 60 % 60:02d}"
    return f"{text}:{seconds % 60:02d}" if seconds % 60 else text


def in_order(choices: dict[int, str]) -> list[tuple[int, str]]:
    """The entries of a value list as they are offered: numbers by their value (the frost protection of a boiler holds
    -10 above 10), anything else as the device counts it."""
    try:
        return sorted(choices.items(), key=lambda entry: float(entry[1]))
    except ValueError:
        return sorted(choices.items())


@dataclass(frozen=True)
class WriteSpec:
    """A writable setting, as the metadata describes it and ebusd loaded it."""

    key: str  # <circuit>/<name>
    circuit: str
    name: str
    zz: str  # target address
    register: str  # address and sub-address, 4 hex digits ("2500")
    type: str  # "UIN", "SIN" or "TTQ" (`TimeSpec`)
    divisor: int
    minimum: float
    maximum: float
    step: float
    unit: str | None
    source: str  # "ff" or "31"
    risk: str  # "comfort" or "regulation"
    proof: str
    open: tuple[str, ...]
    bounds_from: str  # "definitions": the range of the field (CSV); "metadata": the range of the write conditions
    range_source: str | None = None  # where the metadata took a range of the write conditions from
    # value list: raw value -> ebusd name of each entry that may be written (a select), None for a number
    values: dict[int, str] | None = None
    value_labels: dict[int, dict[str, str]] | None = None  # raw value -> label per language
    below: str | None = None  # sibling message on the same circuit this setting must stay at or below (0.8.0+)
    above: str | None = None  # sibling message on the same circuit this setting must stay at or above (0.8.0+)
    # the installer tier (definitions 4.0.0 and later: `write.level` "install"; before, the risk class "regulation"):
    # a bridge takes it on `<circuit>/installer/set` only, a user-level setting on `<circuit>/set`
    installer: bool = False
    # every entry the device may hold, those that may not be written included; `values` is part of it
    read_values: dict[int, str] | None = None
    # where the value is among the fields of its message: an answer may have a byte of its own before it, never shown
    index: int = 0

    @property
    def decimals(self) -> int:
        """Decimals of a value of this setting: those of its step (0.5 -> 1, 1 or 10 -> 0)."""
        text = f"{self.step:g}"
        return len(text.split(".")[1]) if "." in text else 0

    @property
    def ebusd_source(self) -> str | None:
        """The `-s` of the write command: "ff" for a setting proven from the address of the vendor service tool,
        None (ebusd's own address) for one proven from 31. Taken from the metadata, never decided here."""
        return "ff" if self.source == "ff" else None

    @property
    def register_id(self) -> str:
        """Key of the rate limit: the device register, whatever circuit name it is reached through."""
        return f"{self.zz}:{self.register}"

    @property
    def shown_register(self) -> str:
        """The register as a person reads it: "2500" as "25 00"; through a bridge it is the name of the message, kept
        whole."""
        if len(self.register) == 4 and all(c in "0123456789abcdefABCDEF" for c in self.register):
            return f"{self.register[:2]} {self.register[2:]}"
        return self.register

    def shown(self, value: float) -> float | str:
        """A value as the journal, the events and the bridge take it: the number itself, but for a time of day."""
        return value

    def raw(self, value: float) -> int:
        """Register value for `value`. A positive divisor: the value times the divisor, rounded as ebusd does.
        A negative divisor -N is a multiplier (definitions 2.0.0): the value divided by N, and a value that is not
        a multiple of N is refused, not rounded (ebusd would round it silently to another setting)."""
        if self.divisor < 0:
            quotient = value / -self.divisor
            if abs(quotient - round(quotient)) > 1e-6:
                raise ValueError(f"{value} is not a multiple of {-self.divisor}")
            raw = int(round(quotient))
        else:
            raw = round_half_away(value * self.divisor)
        low, high = TYPES[self.type]
        if not low <= raw <= high:
            raise ValueError(f"{value} does not fit the type {self.type}")
        return raw

    def value_of(self, raw: int) -> float:
        if self.divisor < 0:
            return float(raw * -self.divisor)
        return raw / self.divisor if self.divisor > 1 else float(raw)

    def raw_of_text(self, text: str) -> int | None:
        """Register value of what ebusd answers to a read of the setting (a number, or the ebusd name of an entry
        of the value list, one that may not be written included), None when it is neither."""
        if self.read_values is not None:
            return next((raw for raw, name in self.read_values.items() if name == text), None)
        try:
            number = float(text)
        except ValueError:
            return None
        if not math.isfinite(number):
            return None
        if self.divisor < 0:  # what ebusd shows is the register times N
            return round_half_away(number / -self.divisor)
        return round_half_away(number * self.divisor)

    def raw_of_values(self, values: tuple[str, ...]) -> int | None:
        """Register value from all the fields ebusd answers."""
        return self.raw_of_text(values[self.index]) if len(values) > self.index else None

    def on_step(self, value: float) -> bool:
        if self.values is not None:
            return value == int(value) and int(value) in self.values
        steps = (value - self.minimum) / self.step
        if abs(steps - round(steps)) >= 1e-6:
            return False
        # a multiplier: the value must also be a register unit, whatever the range starts at
        return self.divisor >= 0 or abs(value / -self.divisor - round(value / -self.divisor)) < 1e-6

    def telegram(self, value: float) -> str:
        """Target, command, length and data in hex, as `write -h` takes them: `15502305282500` + `0100`."""
        raw = self.raw(value) & 0xFFFF
        body = bytes.fromhex(self.register) + raw.to_bytes(2, "little")
        return f"{self.zz}{PBSB}05{crc(body):02x}{body.hex()}"

    def placeholder_telegram(self, value: float, placeholder: str) -> str:
        """The same telegram with the checksum byte of the definition (the checksum of the address alone)."""
        telegram = self.telegram(value)
        return telegram[:8] + placeholder + telegram[10:]


@dataclass(frozen=True)
class TimeSpec(WriteSpec):
    """A time of day (`LegionellaStartTime`). Its value is the number of quarters of an hour since midnight, 0 to 95:
    the low byte of the register, the high byte being 0. Shown and exchanged as `HH:MM`, never as that number."""

    def shown(self, value: float) -> str:
        return time_text(value)

    def raw(self, value: float) -> int:
        if not self.on_step(value) or not self.minimum <= value <= self.maximum:
            raise ValueError(f"{value} is not a quarter of an hour of a day")
        return int(value)

    def value_of(self, raw: int) -> float:
        return float(raw)

    def raw_of_text(self, text: str) -> int | None:
        """What ebusd answers to a read: `22:15`; `-:-` for the byte 00, which is midnight here; `24:00`, which a
        device may hold though it is not written."""
        if text == "-:-":
            return 0
        match = _TIME.fullmatch(text)
        if match is None or int(match[2]) not in (0, 15, 30, 45):
            return None
        raw = int(match[1]) * 4 + int(match[2]) // 15
        return raw if raw <= QUARTERS_PER_DAY else None

    def on_step(self, value: float) -> bool:
        return float(value).is_integer()  # exactly: a time with seconds is never rounded to a quarter


@dataclass(frozen=True)
class NotWritable:
    key: str
    reason: str
    exposed: bool = True  # False: a kind of write this version does not offer (program slots, date and time)


def write_specs(model: Model, loaded: dict[str, list[Definition]]) -> tuple[dict[str, WriteSpec],
                                                                             list[NotWritable], dict[str, str]]:
    """Specs of the settings the metadata marks writable and ebusd loaded as expected (`loaded`: circuit -> the
    write definitions of `find -f -w`), the settings left read-only with the reason, and the checksum byte of
    each definition (the placeholder ebusd replaces when it has the run-time checksum)."""
    specs, refused, placeholders = {}, [], {}
    boilers = boiler_addresses(model)
    # ebusd lists no write line of a level it was not granted: one that is listed shows that it has the level
    installer = any(m.write is not None and m.write.level == INSTALL_LEVEL and _loaded(m, loaded.get(m.circuit, []))
                    for m in model.messages.values())
    for message in model.messages.values():
        if message.write is None:
            continue
        if message.address.lower() in boilers:
            refused.append(NotWritable(message.key, BOILER_REASON))
            continue
        if message.shared_with:
            # this device reads the value from another one's store: a write here is acknowledged and not kept
            refused.append(NotWritable(message.key, f"kept by {message.shared_with}: changed there"))
            continue
        if single_setting(message) is None:
            refused.append(NotWritable(message.key, "not offered by this version (several fields)", False))
            continue
        spec, reason, placeholder = _spec(message, loaded.get(message.circuit, []), installer)
        if spec is None:
            refused.append(NotWritable(message.key, reason))
        else:
            specs[message.key] = spec
            placeholders[message.key] = placeholder
    return specs, refused, placeholders


def value_lists(fld: Field, conditions: WriteConditions) -> tuple[dict[int, str], dict[int, str]] | None:
    """(the entries that may be written, every entry a read may show) of a setting with a value list: the same without
    `values` in its write conditions. None when those are not part of the list of the field: nothing is written then."""
    readable = fld.values or {}
    writable = readable if conditions.values is None else conditions.values
    if not writable or any(readable.get(raw) != name for raw, name in writable.items()):
        return None
    return ({int(raw): name for raw, name in writable.items()}, {int(raw): name for raw, name in readable.items()})


def time_spec(message: Message, fld: Field, conditions: WriteConditions, register: str,
              installer: bool = False) -> TimeSpec | None:
    """The spec of a time of day, 00:00 to 23:45; None with a range or entries, which no release of the definitions
    gives such a setting: nothing is written then, rather than without them."""
    if fld.values or conditions.values is not None or any(
            bound is not None for bound in (fld.minimum, fld.maximum, conditions.minimum, conditions.maximum)):
        return None
    return TimeSpec(message.key, message.circuit, message.name, message.address.lower(), register, TIME_OF_DAY, 1, 0.0,
                    QUARTERS_PER_DAY - 1.0, 1.0, None, conditions.source, conditions.risk, conditions.proof,
                    tuple(conditions.open), "definitions", below=conditions.below, above=conditions.above,
                    installer=installer)


def _loaded(message: Message, definitions: list[Definition]) -> Definition | None:
    """The write definition ebusd loaded for the message."""
    return next((d for d in definitions if d.name == message.name and d.direction == "w"), None)


def _spec(message: Message, definitions: list[Definition],
          installer: bool) -> tuple[WriteSpec | None, str, str]:
    """`installer`: ebusd has the level install, so a write line that is missing has another cause (older files)."""
    conditions = message.write
    assert conditions is not None
    if conditions.risk not in RISKS:
        return None, f"risk class {conditions.risk!r}", ""
    if conditions.source not in ("ff", "31"):
        return None, f"source {conditions.source!r}", ""
    fields = [f for f in message.fields if f.shown]
    if len(fields) != 1 or fields[0].type not in (*TYPES, TIME_OF_DAY):
        return None, "not one 16-bit number", ""
    fld = fields[0]
    definition = _loaded(message, definitions)
    if definition is None:
        if conditions.level == INSTALL_LEVEL and not installer:  # definitions 4.0.0: hidden from an ebusd not granted the level
            return None, "ebusd lists no write definition: it was not granted the level install (--accesslevel=install)", ""
        return None, "ebusd did not load its write definition", ""
    if fld.type == TIME_OF_DAY:
        if (definition.pbsb.lower() != PBSB or definition.zz.lower() != message.address.lower()
                or len(definition.id) != 6 or WCRC_MARKER not in definition.comment
                or [f.type for f in definition.fields] != [TIME_OF_DAY, "IGN:1"]  # the time, and a high byte of 0
                or definition.fields[0].divisor_or_values):
            return None, "ebusd loaded another write definition", ""
        spec = time_spec(message, fld, conditions, definition.id[2:].lower())
        return spec, "" if spec else TIME_RANGE, definition.id[:2].lower()
    loaded_fields = [f for f in definition.fields if not f.type.startswith("IGN")]
    divisor = fld.divisor or 1
    lists = None
    if fld.values or conditions.values is not None:
        lists = value_lists(fld, conditions)
        if lists is None:
            return None, NOT_PART, ""
        expected = ";".join(f"{raw}={name}" for raw, name in sorted(lists[0].items()))
    else:
        expected = "" if divisor == 1 else str(divisor)
    if (definition.pbsb.lower() != PBSB or definition.zz.lower() != message.address.lower()
            or len(definition.id) != 6 or WCRC_MARKER not in definition.comment
            or len(loaded_fields) != 1 or not same_number(loaded_fields[0].type, fld.type)
            or loaded_fields[0].divisor_or_values != expected):
        return None, "ebusd loaded another write definition", ""
    if lists is not None:  # a choice: the entries that may be written are its range
        values, read_values = lists
        labels = {int(raw): label for raw, label in (fld.value_labels or {}).items()}
        if loaded_fields[0].type != fld.type and not _coded_alike(min(values), max(values)):
            return None, OTHER_SIGN, ""
        spec = WriteSpec(message.key, message.circuit, message.name, message.address.lower(),
                         definition.id[2:].lower(), fld.type, 1, float(min(values)), float(max(values)), 1.0, None,
                         conditions.source, conditions.risk, conditions.proof, tuple(conditions.open), "definitions",
                         None, values, labels, read_values=read_values)
        return spec, "", definition.id[:2].lower()
    # The range of the field (the CSV of the definitions); where the CSV cannot hold one (fractional bounds),
    # the range of the write conditions (metadata from 0.5.5 on). No range: not writable. Nothing here supplies one.
    minimum, maximum, step, bounds_from = fld.minimum, fld.maximum, fld.step, "definitions"
    if minimum is None or maximum is None:
        if conditions.minimum is None or conditions.maximum is None:
            return None, "no range", ""
        minimum, maximum, step, bounds_from = conditions.minimum, conditions.maximum, conditions.step, "metadata"
    if step is None:
        step = default_step(divisor)
    spec = WriteSpec(message.key, message.circuit, message.name, message.address.lower(), definition.id[2:].lower(),
                     fld.type, divisor, float(minimum), float(maximum), float(step), fld.unit, conditions.source,
                     conditions.risk, conditions.proof, tuple(conditions.open), bounds_from,
                     conditions.range_source if bounds_from == "metadata" else None,
                     below=conditions.below, above=conditions.above)
    if loaded_fields[0].type != fld.type:
        try:
            alike = _coded_alike(spec.raw(spec.minimum), spec.raw(spec.maximum))
        except ValueError:  # an end of the range that is no register value
            alike = False
        if not alike:
            return None, OTHER_SIGN, ""
    return spec, "", definition.id[:2].lower()


def _coded_alike(low: int, high: int) -> bool:
    """Whether every register value from `low` to `high` is the same number signed and unsigned (`same_number`)."""
    return 0 <= low <= high <= 0x7FFF


@dataclass(frozen=True)
class LinkedSetting:
    """A setting another one is held to. It is only read, so it comes from the metadata: whether this program may write
    it (its level, a write line ebusd does not list, a value kept by another device) does not matter."""

    key: str  # <circuit>/<name>
    circuit: str
    name: str
    message: Message | None  # None: the metadata names it and does not have it

    def value(self, values: tuple[str, ...]) -> float | None:
        """The number ebusd answers to a read, None when there is none: the bound is not known then."""
        shown = [f for f in self.message.fields if f.shown] if self.message is not None else []
        if len(shown) != 1 or shown[0].type not in TYPES or shown[0].values:
            return None
        try:
            number = float(values[self.message.fields.index(shown[0])])
        except (IndexError, ValueError):
            return None
        return number if math.isfinite(number) else None


def linked(spec: WriteSpec, model: Model) -> tuple[LinkedSetting | None, LinkedSetting | None]:
    """(setting this one must stay at or above, setting it must stay at or below), on the same circuit.
    Uses `above` / `below` from the metadata (0.8.0+) when present, falling back to `LINKED` for older metadata, for the
    settings it has."""
    def setting(name: str) -> LinkedSetting:
        key = f"{spec.circuit}/{name}"
        return LinkedSetting(key, spec.circuit, name, model.messages.get(key))

    if spec.above is not None or spec.below is not None:
        return setting(spec.above) if spec.above else None, setting(spec.below) if spec.below else None
    below = above = None
    for lower, upper in LINKED:
        if spec.name == upper:
            below = setting(lower)
        if spec.name == lower:
            above = setting(upper)
    return (below if below is not None and below.message is not None else None,
            above if above is not None and above.message is not None else None)


# What else a device changes when a setting is written, for the confirmation. The metadata has no key for it (contract,
# "Write conditions"): each case is one of the evidence records write-tests-2 and write-tests-3 of 2026-12-27. Setting ->
# (the ebusd name of the entry it takes or leaves, None for any; the settings concerned, on the same circuit). Whether a
# room unit clears the years on entering Standby or on leaving it is not known: both count. It counts where the
# definitions have such a setting: a heating module and the system manager have an operating mode and no holiday dates.
SIDE_EFFECTS: dict[str, tuple[str | None, tuple[str, ...]]] = {
    "OperatingMode": ("Standby", ("HolidayStartYear", "HolidayEndYear")),
    "HeatingCircuitType": (None, ("GradientCurve", "SupplyMaxTemp")),
}


def side_effects(spec: WriteSpec, value: float, model: Model, before: float | None = None) -> tuple[Message, ...]:
    """The settings the device may change by itself when `value` is written to this one, which holds `before` (None: not
    known)."""
    entry, _ = SIDE_EFFECTS.get(spec.name, (None, ()))
    if entry is not None and not any(
            (spec.read_values or {}).get(int(v)) == entry for v in (value, before) if v is not None):
        return ()
    return concerned_by(spec, model)


def concerned_by(spec: WriteSpec, model: Model) -> tuple[Message, ...]:
    """The settings of `SIDE_EFFECTS` its circuit has, whatever is written."""
    _, names = SIDE_EFFECTS.get(spec.name, (None, ()))
    found = (model.messages.get(f"{spec.circuit}/{name}") for name in names)
    return tuple(message for message in found if message is not None)


def capability(matched_correct: str, matched_placeholder: str) -> str:
    """Whether ebusd computes the run-time checksum, from its answers to two probes of one write telegram that
    differ only in the checksum byte (`EbusdClient.probe_write`): the correct checksum and the placeholder of the
    definition. Neither probe is sent to the bus.

    - "present": the correct checksum matched, the placeholder did not (the fork's build);
    - "absent": the placeholder matched, the correct one did not (a stock ebusd compares the byte as written);
    - "unknown": anything else."""
    if matched_correct == "matched" and matched_placeholder == "not found":
        return "present"
    if matched_correct == "not found" and matched_placeholder == "matched":
        return "absent"
    return "unknown"
