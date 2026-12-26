"""The settings the definitions prove writable, as number entities. Created only when writes are enabled in the
options of the entry; every change goes through the writer and its guard (`writer.py`).

A comfort setting is written when it is set. A regulation setting is not: setting it opens a confirmation in
Settings > Repairs, which shows the current value, the new value and the range, and writes only once confirmed. The
request is not an error: a notification says where to confirm, and the attribute `pending` shows the change
waiting for it.

Every number is enabled when created (writes are enabled by a decision in the options already); its name is the
name of the sensor of the same register with " (setting)" after it, so that the two can be told apart."""
from __future__ import annotations

from typing import Any

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .entity import WeishauptEntity, code_attributes, parse_number
from .guard import WriteRefused
from .hub import SETTING_PRIORITY, Hub, WeishauptConfigEntry
from .model import NumberDescription
from .sensor import UNITS
from .writer import ConfirmationPending, WriteFailed
from .writes import WriteSpec

# not Home Assistant's limit, which updates share with writes: a write would wait for every read asked before it, and
# the reads of one call could not be asked together. Writes go one at a time by `Writer.entity_writes`.
PARALLEL_UPDATES = 0


async def async_setup_entry(hass: HomeAssistant, entry: WeishauptConfigEntry,
                            async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    hub = entry.runtime_data
    if hub.writer is None:
        return
    async_add_entities(
        SettingNumber(hub, description, hub.writer.specs[description.message.key])
        for description in hub.model.number_entities
        if description.message.key in hub.writer.specs
        and hub.named("number", description.translation_key, description.message.device, description.name))


# What the shipped translations add to the name of a setting (scripts/translations, `number_suffix`), for a setting
# named from the metadata.
SETTING_SUFFIX = {"en": " (setting)", "fr": " (réglage)", "de": " (Einstellung)", "nl": " (instelling)"}


class SettingEntity(WeishauptEntity):
    """What a number and a select of a setting share: the spec, the attributes, the write through the writer."""

    _attr_entity_category = EntityCategory.CONFIG
    _read_priority = SETTING_PRIORITY  # read right after the live values: a setting is shown before it is changed

    def __init__(self, hub: Hub, description: NumberDescription, spec: WriteSpec) -> None:
        message = description.message
        super().__init__(hub, hub.model.device_of(message), description.key, description.translation_key,
                         (message.key,), description.name)
        self._spec = spec
        self._field = description.field
        self._codes = code_attributes(hub, message, description.field)

    def _name_suffix(self, hub: Hub) -> str:
        return hub.label(SETTING_SUFFIX)

    @property
    def available(self) -> bool:
        """Not once the writer withdrew the setting: a heating module answers for the room unit."""
        return super().available and self._spec.key in self.hub.writer.specs

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.hub.writer.entity_ids[self._spec.key] = self.entity_id

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        spec = self._spec
        pending = self.hub.writer.pending_for(spec.key) if self.hub.writer else None
        last = next((e for e in reversed(self.hub.writer.journal) if e.get("key") == spec.key), None) \
            if self.hub.writer else None
        return {"risk": spec.risk, "proof": spec.proof, "open_questions": list(spec.open),
                "source": spec.source, "bounds_from": spec.bounds_from,
                "range_source": spec.range_source,
                "pending": None if pending is None else pending.placeholders["requested"],
                "last_write": None if last is None else {
                    "time": dt_util.as_local(dt_util.utc_from_timestamp(last["time"])).isoformat(timespec="seconds"),
                    "before": last["before"], "requested": last["requested"], "read_back": last["read_back"],
                    "frame": last["frame"], "result": last["result"]},
                **self._codes}

    async def _async_write(self, value: float) -> None:
        writer = self.hub.writer
        user_id = self._context.user_id if self._context else None
        try:
            async with writer.entity_writes[self._platform()]:
                await writer.async_request(self._spec.key, value, user_id)
        except ConfirmationPending:
            pass  # not an error: the repair and a notification ask for the confirmation
        except WriteRefused as err:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key=err.code,
                                         translation_placeholders=err.placeholders) from err
        except WriteFailed as err:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key=err.code,
                                     translation_placeholders=err.placeholders) from err
        finally:
            self.async_write_ha_state()


class SettingNumber(SettingEntity, NumberEntity):
    _attr_mode = NumberMode.BOX

    def __init__(self, hub: Hub, description: NumberDescription, spec: WriteSpec) -> None:
        super().__init__(hub, description, spec)
        self._attr_native_min_value = spec.minimum
        self._attr_native_max_value = spec.maximum
        self._attr_native_step = spec.step
        unit, _device_class = UNITS.get(spec.unit or "", (spec.unit, None))
        self._attr_native_unit_of_measurement = unit

    @property
    def native_value(self) -> float | None:
        number = self._number()
        if number is None or self._field.is_off(number):
            return None  # "off" (the frost protection limit's 1.0) is outside the range: never shown as a value
        return float(number)

    def _number(self) -> int | float | None:
        values = self.hub.reading(self._spec.key)
        return parse_number(values[0]) if values else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Those of a setting, and `off: true` while the device holds the value the definitions give for "off"
        (definitions 3.9.0 and later): it is outside the range, never offered nor written."""
        attributes = super().extra_state_attributes
        if self._field.is_off(self._number()):
            attributes["off"] = True
        return attributes

    async def async_set_native_value(self, value: float) -> None:
        await self._async_write(value)
