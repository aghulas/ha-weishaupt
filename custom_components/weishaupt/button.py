"""The buttons: *Prepare an installation report* on the device of ebusd (always; report.py), and the set-clock
button, on the device of the installation: created only when writes are enabled and the
definitions prove the date and time broadcast. Regulation class: pressing it sends nothing and asks for a
confirmation in Settings > Repairs; the confirmed broadcast goes out at second 00 of the next minute, or not at all
(`writer.async_set_clock`). There is no action: no automation sets the clock."""
from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import DOMAIN
from .entity import WeishauptEntity, hub_identifier
from .guard import WriteRefused
from .report import ReportRefused, async_prepare_report, check_allowed
from .hub import Hub, WeishauptConfigEntry
from .writer import CLOCK_KEY, ConfirmationPending

PARALLEL_UPDATES = 1


async def async_setup_entry(hass: HomeAssistant, entry: WeishauptConfigEntry,
                            async_add_entities: AddConfigEntryEntitiesCallback) -> None:
    hub = entry.runtime_data
    async_add_entities([ReportButton(hub)])
    if hub.writer is None or not hub.writer.clock_writable:
        return
    device = hub.model.devices[hub.model.messages[CLOCK_KEY].device]
    if device.id in hub.devices:
        async_add_entities([SetClockButton(hub, device)])


class SetClockButton(WeishauptEntity, ButtonEntity):
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, hub: Hub, device) -> None:
        super().__init__(hub, device, "broadcast/Datetime/set", "set_clock", ())

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.hub.writer.entity_ids[CLOCK_KEY] = self.entity_id

    async def async_press(self) -> None:
        user_id = self._context.user_id if self._context else None
        try:
            await self.hub.writer.async_request_clock(user_id)
        except ConfirmationPending:
            pass  # not an error: the repair and a notification ask for the confirmation
        except WriteRefused as err:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key=err.code,
                                         translation_placeholders=err.placeholders) from err


class ReportButton(ButtonEntity):
    """Reads the installation report's list once (about two minutes on a full installation) and tells the user in a
    notification where to download the report and how to open an issue. A read, never a write."""

    _attr_has_entity_name = True
    _attr_should_poll = False
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_translation_key = "prepare_report"

    def __init__(self, hub: Hub) -> None:
        self.hub = hub
        self._attr_unique_id = f"{hub.entry.entry_id}_prepare_report"
        self._attr_device_info = DeviceInfo(identifiers={hub_identifier(hub)})

    async def async_press(self) -> None:
        try:  # refused at once when one is running or too recent; the reading itself runs in the background
            check_allowed(self.hub)
        except ReportRefused as err:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key=err.code,
                                         translation_placeholders=err.placeholders) from err
        self.hub.entry.async_create_background_task(
            self.hass, _run(self.hass, self.hub), f"{DOMAIN} installation report")


async def _run(hass: HomeAssistant, hub: Hub) -> None:
    try:
        await async_prepare_report(hass, hub.entry)
    except ReportRefused:
        pass  # another press meanwhile
