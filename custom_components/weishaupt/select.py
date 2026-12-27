"""The settings the definitions prove writable that take an entry of a value list (legionella day, circulation
during legionella protection, holiday temperature level), as select entities. Created only when writes are enabled
in the options; every change goes through the writer and its guard, with the confirmation of its risk class, as
the numbers (`number.py`). Options are the keys of the ebusd names, labelled in the translations: those of the
entries that may be written. A value the device holds and that may not be written (`BoilerStandby` of an operating
mode) is shown, as an option while it is held: Home Assistant shows nothing for a state that is no option."""
from __future__ import annotations

from homeassistant.components.select import SelectEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .hub import Hub, WeishauptConfigEntry
from .model import NumberDescription
from .number import SettingEntity
from .writes import WriteSpec

PARALLEL_UPDATES = 0  # as the numbers: one write at a time by `Writer.entity_writes`


async def async_setup_entry(hass: HomeAssistant, entry: WeishauptConfigEntry,
                            async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    hub = entry.runtime_data
    if hub.writer is None:
        return
    async_add_entities(
        SettingSelect(hub, description, hub.writer.specs[description.message.key])
        for description in hub.model.select_entities
        if description.message.key in hub.writer.specs
        and hub.named("select", description.translation_key, description.message.device, description.name))


class SettingSelect(SettingEntity, SelectEntity):
    def __init__(self, hub: Hub, description: NumberDescription, spec: WriteSpec) -> None:
        super().__init__(hub, description, spec)
        self._raw = {key: int(raw) for key, raw in description.options.items()}  # option key -> register value
        self._key_of = {(spec.read_values or {})[raw]: key for key, raw in self._raw.items()}  # ebusd name -> key
        self._writable = [key for key, raw in self._raw.items() if raw in (spec.values or {})]

    @property
    def options(self) -> list[str]:
        """The entries that may be written, and the one the device holds when it is not among them: choosing that one
        is refused by the writer before anything is sent."""
        current = self.current_option
        return [key for key in self._raw if key in self._writable or key == current]

    @property
    def current_option(self) -> str | None:
        values = self.hub.reading(self._spec.key)
        return self._key_of.get(values[0]) if values else None

    async def async_select_option(self, option: str) -> None:
        await self._async_write(self._raw[option])
