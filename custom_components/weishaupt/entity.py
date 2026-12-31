"""Base entity: one Home Assistant device per controller on the bus, attached to the ebusd hub device."""
from __future__ import annotations

from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity import Entity

from .const import DOMAIN, MANUFACTURER, MODELS, MODELS_BY_ID
from .hub import Hub
from .model import NO_VALUE, Device, Field, Message

TEXT_TYPES = ("HEX", "STR", "NTS", "TTM", "TTH", "TTQ", "BTI", "HTI", "VTI", "BTM", "HTM", "VTM", "BDA", "HDA", "BDZ")
NOT_AVAILABLE = NO_VALUE  # what ebusd answers for the replacement value of a type



def hub_identifier(hub: Hub) -> tuple[str, str]:
    return (DOMAIN, hub.entry.entry_id)


def device_identifier(hub: Hub, device: Device) -> tuple[str, str]:
    return (DOMAIN, f"{hub.entry.entry_id}_{device.id}")


def _version(raw: str | None) -> str | None:
    """`1104` of the scan -> `11.04`."""
    if not raw or raw == NOT_AVAILABLE:
        return None
    return f"{raw[:2]}.{raw[2:]}" if len(raw) == 4 and raw.isdigit() else raw


def code_attributes(hub: Hub, message: Message, fld: Field) -> dict[str, str]:
    """`vendor_code` and `vendor_scheme` of the entity of a value that has a vendor code (definitions 1.4.0 and
    later), the scheme labelled in the language of Home Assistant; empty otherwise. Neither name nor entity id
    changes: the code is an attribute only."""
    return hub.model.code_attributes(message, fld, hub.hass.config.language.split("-")[0])


def parse_number(text: str | None) -> int | float | None:
    if text is None or text == NOT_AVAILABLE:
        return None
    try:
        return float(text) if "." in text else int(text)
    except ValueError:
        return None


class WeishauptEntity(Entity):
    """An entity fed by the readings of one or several messages."""

    _attr_has_entity_name = True
    _attr_should_poll = False
    _read_priority: int | None = None  # class of its messages in the reader (hub.SETTING_PRIORITY for settings)

    def __init__(self, hub: Hub, device: Device, key: str, translation_key: str, messages: tuple[str, ...],
                 name: dict[str, str] | None = None) -> None:
        self.hub = hub
        self._messages = messages
        self._attr_unique_id = f"{hub.entry.entry_id}_{key}"
        self._attr_translation_key = translation_key
        if name and hub.untranslated(self._platform(), translation_key):
            # a message of a newer metadata file than the translations shipped: the label of the metadata
            self._attr_translation_key = None
            self._attr_name = hub.label(name) + self._name_suffix(hub)
            hub.named_entities.add(self._attr_unique_id)
        device_name = hub.label(device.label) if hub.untranslated("device", device.id) else None
        scan = hub.address_of(device)
        self._attr_device_info = DeviceInfo(
            identifiers={device_identifier(hub, device)},
            translation_key=None if device_name else device.id,
            name=device_name,
            manufacturer=MANUFACTURER,
            # a heating module answering for a room unit is a module, not a room unit
            model=MODELS["module"] if any(c.circuit in hub.module_circuits for c in device.circuits)
            else MODELS_BY_ID.get(device.id) or MODELS.get(device.type),
            sw_version=_version(scan.software) if scan else None,
            hw_version=_version(scan.hardware) if scan else None,
            via_device_id=hub.device_id,
        )

    @classmethod
    def _platform(cls) -> str:
        """`sensor`, `number`…: the Home Assistant entity component this class belongs to."""
        return next(c.__module__.split(".")[2] for c in cls.__mro__
                    if c.__module__.startswith("homeassistant.components."))

    def _name_suffix(self, hub: Hub) -> str:
        """What the shipped translations add to the name of this kind of entity (a setting's " (setting)")."""
        return ""

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self.hub.async_listen(self._messages, self.async_write_ha_state, self._read_priority))

    async def async_update(self) -> None:
        """The action `homeassistant.update_entity`: read every message of the entity from its device now. Nothing else
        calls it: the entity is not polled (`should_poll`) and is added without an update."""
        await self.hub.async_refresh(self._messages)

    @property
    def available(self) -> bool:
        return self.hub.available
