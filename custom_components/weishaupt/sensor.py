"""Sensors built from the metadata: values, enumerations, weekly programs, fault history. Read-only."""
from __future__ import annotations

from datetime import UTC, datetime, timedelta
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorStateClass
from homeassistant.const import (
    PERCENTAGE,
    EntityCategory,
    UnitOfEnergy,
    UnitOfPower,
    UnitOfPressure,
    UnitOfTemperature,
    UnitOfTime,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.event import async_track_time_change, async_track_time_interval
from homeassistant.util import dt as dt_util

from . import clock, faults
from .ebusd import EbusdError
from .entity import NOT_AVAILABLE, TEXT_TYPES, WeishauptEntity, code_attributes, parse_number
from .hub import Hub, WeishauptConfigEntry
from .model import NAME_SEPARATOR, WEEKDAYS, Field, GroupEntity, Message, ValueEntity, in_language, language_of
from .programs import slot_time

PARALLEL_UPDATES = 0  # the hub reads, one request at a time

UNITS = {
    "°C": (UnitOfTemperature.CELSIUS, SensorDeviceClass.TEMPERATURE),
    "K": (UnitOfTemperature.KELVIN, SensorDeviceClass.TEMPERATURE_DELTA),
    "%": (PERCENTAGE, None),
    "kW": (UnitOfPower.KILO_WATT, SensorDeviceClass.POWER),  # the oil boiler's burner load (2.5.0) and ratings
    # the yields of the WRSol solar controller (definitions 3.4.0), counters: partial (kWh, reset on the controller)
    # and total (MWh, never reset)
    "kWh": (UnitOfEnergy.KILO_WATT_HOUR, SensorDeviceClass.ENERGY),
    "MWh": (UnitOfEnergy.MEGA_WATT_HOUR, SensorDeviceClass.ENERGY),
    "h": (UnitOfTime.HOURS, SensorDeviceClass.DURATION),
    "min": (UnitOfTime.MINUTES, SensorDeviceClass.DURATION),
    "s": (UnitOfTime.SECONDS, SensorDeviceClass.DURATION),
    "bar": (UnitOfPressure.BAR, SensorDeviceClass.PRESSURE),  # system pressure
    "mbar": (UnitOfPressure.MBAR, SensorDeviceClass.PRESSURE),
}


async def async_setup_entry(hass: HomeAssistant, entry: WeishauptConfigEntry,
                            async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    hub = entry.runtime_data
    entities: list[SensorEntity] = [
        ValueSensor(hub, description) for description in hub.model.value_entities
        if description.platform == "sensor" and description.message.key in hub.usable
        and hub.named("sensor", description.translation_key, description.message.device, description.name)]
    for description in hub.model.group_entities:
        if not all(member in hub.usable for member in description.group.members) or not hub.named(
                "sensor", description.translation_key, description.group.device, description.name):
            continue
        if description.group.family == "program":
            entities.append(ProgramSensor(hub, description))
        elif description.group.family == "fault_history":
            entities.append(FaultHistorySensor(hub, description))
    if hub.experimental_reads:  # the hypotheses the bridge reads (definitions 4.0.0, bridge 0.5.0 and later)
        entities.extend(ExperimentalSensor(hub, description) for description in hub.model.experimental_entities
                        if description.message.key in hub.usable)
    system = next((d for d in hub.devices.values() if d.type == "system"), None)
    if system is not None and hub.usable:
        entities.append(ClockOffsetSensor(hub, system))
    async_add_entities(entities)


def phase_number(hub: Hub, message: Message, fld: Field, values: tuple[str, ...]) -> dict[str, Any]:
    """`phase_number` of an operating phase outside its list, the state being unknown then: a boiler puts the number of a
    warning or a fault in place of the phase. `fault_code` and `fault` beside it while the boiler says it is one
    (`Hub.phase_fault`), in the list of the type of that boiler."""
    if not (message.passive and fld.name == "operatingphase") or values[fld.index] in (fld.values or {}).values():
        return {}
    number = parse_number(values[fld.index])
    if not isinstance(number, int):
        return {}
    found: dict[str, Any] = {"phase_number": number}
    if hub.phase_fault(message, values) == number:
        found |= hub.model.boiler_fault_attributes(number, hub.hass.config.language.split("-")[0],
                                                   hub.boilers_of(message))
    return found


class ValueSensor(WeishauptEntity, SensorEntity):
    """One field of one message."""

    def __init__(self, hub: Hub, description: ValueEntity) -> None:
        message, fld = description.message, description.field
        super().__init__(hub, hub.model.device_of(message), description.key, description.translation_key,
                         (message.key,), description.name)
        self._key, self._index, self._message = message.key, fld.index, message
        self._options = description.options
        self._text = fld.type.startswith(TEXT_TYPES)
        # the value the device sends when this sensor is not fitted, when the metadata marks it (definitions 0.5.12
        # and later): that exact value reads unknown, never as a temperature; no rule for unmarked fields
        self._absent = fld.absent
        # and any value strictly below this one, on the fields the metadata marks so (definitions 3.0.2 and later)
        self._below = fld.absent_below
        self._codes = code_attributes(hub, message, fld)
        self._field = fld
        self._attr_entity_registry_enabled_default = description.enabled_default
        if description.diagnostic:
            self._attr_entity_category = EntityCategory.DIAGNOSTIC
        if self._options is not None:
            self._attr_device_class = SensorDeviceClass.ENUM
            self._attr_options = list(dict.fromkeys(self._options.values()))
        elif not self._text:
            unit, device_class = UNITS.get(fld.unit or "", (fld.unit, None))
            self._attr_native_unit_of_measurement = unit
            self._attr_device_class = device_class
            if description.kind == "counter":
                self._attr_state_class = SensorStateClass.TOTAL_INCREASING
            elif description.kind == "live":
                self._attr_state_class = SensorStateClass.MEASUREMENT
            if fld.divisor is not None and fld.divisor > 1:
                self._attr_suggested_display_precision = len(str(fld.divisor)) - 1
            elif fld.type in ("D2B", "D2C"):
                self._attr_suggested_display_precision = 1

    @property
    def native_value(self) -> int | float | str | None:
        values = self.hub.reading(self._key)
        if values is None:
            return None
        text = values[self._index]
        if self._options is not None:
            return self._options.get(text)
        if self._text:
            return None if text == NOT_AVAILABLE else text
        value = parse_number(text)
        if self._none_sent(value):
            return None  # no sensor fitted (unknown, not -40.0 °C), or nothing sent (a room unit's about -100)
        if self._field.is_off(value):
            return None  # the setting is off (the frost protection limit's 1.0): no temperature, the attribute says
        return value

    def _none_sent(self, value: int | float | None) -> bool:
        if value is None:
            return False
        return (self._absent is not None and float(value) == float(self._absent)) or \
            (self._below is not None and float(value) < self._below)

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        """The vendor code of the value and its scheme, when it has one; `no_sensor: true` while the device sends
        the value the definitions give for a sensor not fitted; `off: true` while a setting reads the value the
        definitions give for "off" (definitions 3.9.0 and later, the state unknown); for a fault number that a code list of the
        definitions knows (1.6.0 and later), `fault_code` (`F36`) and `fault` (`F36 – System water pressure too
        low`). The state stays the number."""
        attributes: dict[str, Any] = dict(self._codes)
        if self._field.code_lists and (values := self.hub.reading(self._key)) is not None:
            attributes |= self.hub.model.fault_attributes(self._field, parse_number(values[self._index]),
                                                          self.hub.hass.config.language.split("-")[0],
                                                          boilers=self.hub.boilers)
        if self._absent is not None or self._below is not None:
            values = self.hub.reading(self._key)
            value = parse_number(values[self._index]) if values is not None else None
            if self._none_sent(value):
                attributes["no_sensor"] = True
        if self._field.off is not None and (values := self.hub.reading(self._key)) is not None \
                and self._field.is_off(parse_number(values[self._index])):
            attributes["off"] = True
        if self._options is not None and (values := self.hub.reading(self._key)) is not None:
            attributes |= phase_number(self.hub, self._message, self._field, values)
        if self.hub.silent(self._key):
            attributes["last_received"] = datetime.fromtimestamp(self.hub.readings[self._key].when, UTC).isoformat(
                timespec="seconds")
        return attributes or None


# what the name of an experimental read ends with, in the integration's languages (English for any other)
EXPERIMENTAL_SUFFIX = {"en": " (experimental, unverified)", "fr": " (expérimental, à vérifier)",
                       "de": " (experimentell, ungeprüft)", "nl": " (experimenteel, niet geverifieerd)"}


class ExperimentalSensor(WeishauptEntity, SensorEntity):
    """One value of a hypothesis (definitions 4.0.0 and later): a message whose meaning is not established, read by
    the bridge's experimental reads. Read only (never a number or a select), a diagnostic created disabled, its state
    the text the bridge decoded, named by the metadata's label and marked unverified; the claim, what to compare on
    the panel and the hypothesis id are attributes."""

    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_entity_registry_enabled_default = False

    def __init__(self, hub: Hub, description: ValueEntity) -> None:
        message, fld = description.message, description.field
        super().__init__(hub, hub.model.device_of(message), description.key, description.translation_key,
                         (message.key,))
        self._key, self._index, self._field = message.key, fld.index, fld
        self._attr_translation_key = None  # the translations hold no names for hypotheses: the metadata's label
        self._attr_name = hub.label(description.name) + EXPERIMENTAL_SUFFIX[language_of(hub.hass.config.language)]
        self._attr_native_unit_of_measurement = fld.unit if not fld.values else None
        self._hypothesis = message.hypothesis or {}

    @property
    def native_value(self) -> float | str | None:
        values = self.hub.reading(self._key)
        if values is None:
            return None
        text = values[self._index]
        if text in (NOT_AVAILABLE, ""):
            return None
        if self._attr_native_unit_of_measurement is None:
            return text
        try:  # a value with a unit is a number for Home Assistant
            return float(text)
        except ValueError:
            return None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        compare = self._hypothesis.get("compare") or {}
        language = self.hub.hass.config.language.split("-")[0]
        what = compare.get("what")
        return {"experimental": True, "hypothesis": self._hypothesis.get("id"),
                "claim": self._hypothesis.get("claim"),
                "compare": in_language(what, language) if isinstance(what, dict) else what,
                "compare_code": compare.get("code")}


class GroupSensor(WeishauptEntity, SensorEntity):
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, hub: Hub, description: GroupEntity, extra: tuple[str, ...] = ()) -> None:
        group = description.group
        super().__init__(hub, hub.model.devices[group.device], description.key, description.translation_key,
                         group.members + extra, description.name)
        self._group = group
        self._attr_entity_registry_enabled_default = description.enabled_default

    def _fields(self, key: str) -> dict[str, str] | None:
        """Field name -> text of the last reading of a member."""
        values = self.hub.reading(key)
        if values is None:
            return None
        return {fld.name: values[fld.index] for fld in self.hub.model.messages[key].fields}


class ProgramSensor(GroupSensor):
    """A weekly program: state = the switch times of today, one attribute per day (`06:30-18:00, 19:00-21:00`)."""

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        # the state is "today": write it again when the day changes
        self.async_on_remove(async_track_time_change(
            self.hass, lambda _now: self.schedule_update_ha_state(), hour=0, minute=0, second=10))

    def _day(self, day: int) -> str | None:
        slots = []
        for key in self._group.members:
            message = self.hub.model.messages[key]
            if (message.position or {}).get("day") != day:
                continue
            fields = self._fields(key)
            if fields is None:
                return None
            if fields.get("fromenabled") == "Enabled" and fields.get("toenabled") == "Enabled":
                slots.append((message.position["slot"], f"{slot_time(fields['fromtime'])}-{slot_time(fields['totime'])}"))
        return ", ".join(text for _, text in sorted(slots)) or "-"

    @property
    def native_value(self) -> str | None:
        return self._day(dt_util.now().isoweekday())

    @property
    def extra_state_attributes(self) -> dict[str, str]:
        days = {name: text for day, name in enumerate(WEEKDAYS, 1) if (text := self._day(day)) is not None}
        other = self.hub.model.shared_group(self._group)
        if other is not None:
            # read from another device's store: changed there (the dashboard card and the panel say so)
            label = self.hub.model.devices[other.device].label
            days["edited_on"] = self.hub.label(label)
        return days


class FaultHistorySensor(GroupSensor):
    """Fault memory of a boiler: state = the most recent entry (`W12`, `F11`), attribute `entries` = all of them,
    most recent first, each with the values the automat stored with it and, when the code list of the definitions
    knows its number (1.6.0 and later), its `label`; attribute `fault` = the most recent one with its label
    (`F36 – System water pressure too low`)."""

    def __init__(self, hub: Hub, description: GroupEntity) -> None:
        pointer_name = description.group.pointer.message if description.group.pointer else "FaultHistoryPointer"
        pointer = f"{description.group.circuit}/{pointer_name}"
        self._pointer = pointer if pointer in hub.usable else None
        # the messages that continue an entry (`part_of`, the oil boiler's) are read with the members
        more = tuple(key for key in hub.model.group_keys(description.group)
                     if key not in description.group.members and key in hub.usable)
        super().__init__(hub, description, more + ((pointer,) if self._pointer else ()))

    def _entries(self) -> list[dict[str, Any]] | None:
        entries = faults.history(self.hub.model, self.hub.reading, self._group, self._pointer)
        if entries is None:
            return None
        return [{k: self.hub.label(v) if k == "label" else v for k, v in entry.items() if k != "number"}
                for entry in entries]

    @property
    def native_value(self) -> str | None:
        entries = self._entries()
        if entries is None:
            return None
        return entries[0]["code"] if entries else "-"

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        entries = self._entries()
        if entries is None:
            return {}
        attributes: dict[str, Any] = {"entries": entries, "ordered": self._ordered()}
        if entries and "label" in entries[0]:
            attributes["fault"] = f"{entries[0]['code']}{NAME_SEPARATOR}{entries[0]['label']}"
        return attributes

    def _ordered(self) -> bool:
        """True when the pointer was read, so that the first entry is the most recent one."""
        return bool(self._pointer and self.hub.reading(self._pointer) is not None)


class ClockOffsetSensor(WeishauptEntity, SensorEntity):
    """Seconds the clock master of the installation is ahead of the clock of ebusd's host (negative: behind), from
    its last date and time broadcast, which ebusd keeps in its cache: no request to the bus. Read every minute.
    Unknown when the last broadcast came from ebusd itself, or when ebusd's host does not agree with Home Assistant
    on the time within two minutes (`clock.offset`)."""

    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_native_unit_of_measurement = UnitOfTime.SECONDS
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_suggested_display_precision = 0

    def __init__(self, hub: Hub, device) -> None:
        super().__init__(hub, device, "broadcast/Datetime/offset", "clock_offset", ())
        self._value: float | None = None
        self._broadcast: clock.Broadcast | None = None

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.async_on_remove(async_track_time_interval(self.hass, self._async_update, timedelta(seconds=60)))
        await self._async_update()

    async def async_update(self) -> None:
        """The last broadcast ebusd holds, as every minute: the clock master sends it by itself."""
        await self._async_update()

    async def _async_update(self, _now=None) -> None:
        if self.hub.client is None:
            return
        try:
            broadcast = clock.parse_find(await self.hub.client.last_broadcast_of_clock())
        except EbusdError:
            broadcast = None
        if broadcast is not None and broadcast.source == self.hub.own_address:
            return  # ebusd's own broadcast carries what was sent: keep the master's last figure
        self._broadcast = broadcast
        self._value = None if broadcast is None else clock.offset(
            broadcast, self.hub.own_address, dt_util.now().replace(tzinfo=None))
        if self.hub.writer is not None and broadcast is not None:
            self.hub.writer.last_clock = broadcast
        self.async_write_ha_state()

    @property
    def native_value(self) -> float | None:
        return self._value

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        b = self._broadcast
        return {} if b is None else {"master": b.source, "carried": b.carried.isoformat(),
                                     "received": b.received.isoformat()}
