"""The settings the definitions prove writable that are a time of day, in quarters of an hour (the start of the
legionella protection), as time entities. Created only when writes are enabled in the options; every change goes through
the writer and its guard, with the confirmation of its risk class, as the numbers (`number.py`). A time that is not a
quarter of an hour, seconds included, is refused, never rounded."""
from __future__ import annotations

from datetime import time

from homeassistant.components.time import TimeEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .hub import WeishauptConfigEntry
from .number import SettingEntity

PARALLEL_UPDATES = 0  # as the numbers: one write at a time by `Writer.entity_writes`


async def async_setup_entry(hass: HomeAssistant, entry: WeishauptConfigEntry,
                            async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    hub = entry.runtime_data
    if hub.writer is None:
        return
    async_add_entities(
        SettingTime(hub, description, hub.writer.specs[description.message.key])
        for description in hub.model.time_entities
        if description.message.key in hub.writer.specs
        and hub.named("time", description.translation_key, description.message.device, description.name))


class SettingTime(SettingEntity, TimeEntity):
    @property
    def native_value(self) -> time | None:
        """The time read; unknown for 24:00, which a device may hold and a time of Home Assistant cannot be: the sensor
        of the setting shows it, and another time can be set."""
        values = self.hub.reading(self._spec.key)
        raw = self._spec.raw_of_text(values[0]) if values else None
        return None if raw is None or raw > self._spec.maximum else time(raw // 4, raw % 4 * 15)

    async def async_set_value(self, value: time) -> None:
        minutes = value.hour * 60 + value.minute
        await self._async_write(minutes / 15 + (value.second + value.microsecond / 1e6) / 900)
