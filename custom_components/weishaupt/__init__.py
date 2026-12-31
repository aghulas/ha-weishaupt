"""Weishaupt WTC boilers and WCM controllers through ebusd — unofficial.

Devices, entities and names come from the metadata file of a release of the Weishaupt definitions for ebusd
(`metadata.json`). At start-up what ebusd loaded is compared with it; a difference raises a repair issue and the
messages concerned get no entity. Reading is all it does unless writes are enabled in the options: then the
settings the definitions prove writable become number entities, written through the guard (`writer.py`).
"""
from __future__ import annotations

import json
import logging
import re
from pathlib import Path
from time import monotonic  # not `import time`: the platform time.py takes that name here once loaded
from typing import Any

from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.const import CONF_HOST, CONF_PORT, Platform
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryNotReady
from homeassistant.helpers import config_validation as cv, device_registry as dr, entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration
from homeassistant.util import slugify

from . import endpoints
from .before_after import async_restore as async_restore_trial
from .write_trial import async_restore as async_restore_write_trial
from .const import (
    CONF_BASE_TOPIC,
    CONF_TELEGRAM_DB,
    CONF_TRANSPORT,
    CONF_WRITES_ENABLED,
    DEFAULT_BASE_TOPIC,
    DEFAULT_TELEGRAM_DB,
    DOCUMENTATION_URL,
    DOMAIN,
    TRANSPORT_MQTT,
)
from .devices import DeviceWatch
from .ebusd import EbusdClient, EbusdError
from .entity import device_identifier, hub_identifier
from .hub import Hub, WeishauptConfigEntry, scan_setting
from .metadata_file import FOLDER as METADATA_FOLDER, choose
from .model import ACCEPTED_DEFINITIONS, BOILER_STATUS, WEEKDAYS, same_fields, superseded
from .mqtt_bridge import MqttHub, MqttWriter
from .panel import async_setup_panel
from .report import async_register_view
from .sensor import EXPERIMENTAL_SUFFIX
from .services import async_register_services
from .supervisor import addon_states
from .put_back import async_forget
from .writer import Writer, async_probe_build

PLATFORMS = [Platform.BINARY_SENSOR, Platform.BUTTON, Platform.NUMBER, Platform.SELECT, Platform.SENSOR,
             Platform.SWITCH, Platform.TEXT, Platform.TIME]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
EXAMPLES = 8  # messages named in the repair issue
SCAN_WAIT = 300  # seconds an entry waits for ebusd to finish its scan before going on with a partial view
_LOGGER = logging.getLogger(__name__)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """The action of the integration (`services.py`) and the panel (`panel.py`), registered once whatever the
    entries."""
    async_register_services(hass)
    if getattr(hass, "http", None) is not None:  # the download of the installation report (report.py)
        async_register_view(hass)
    integration = await async_get_integration(hass, DOMAIN)
    await async_setup_panel(hass, str(integration.version))
    return True


async def _async_pick_endpoint(hass: HomeAssistant, entry: WeishauptConfigEntry) -> None:
    """In `follow` mode with several endpoints: ask each `info` (nothing reaches the bus) and use the one with a
    signal (endpoints.choose). The entry's data is updated before anything listens to it: no reload. Pinned, or
    one endpoint: the one in use, as before 0.12.0."""
    data = dict(entry.data)
    candidates = endpoints.endpoints_of(data)
    if endpoints.mode_of(data) != endpoints.MODE_FOLLOW or len(candidates) < 2:
        return
    in_use = endpoints.current(data)
    surveys = await endpoints.survey(candidates)
    chosen, with_signal = endpoints.choose(in_use, surveys)
    endpoints.update_several(hass, entry, with_signal)
    if chosen is None:
        endpoints.raise_not_running(hass, entry, surveys, addon_states(hass))
        raise ConfigEntryNotReady(translation_domain=DOMAIN, translation_key="no_ebusd",
                                  translation_placeholders={"count": str(len(candidates))})
    if chosen.key != in_use.key:
        _LOGGER.warning("ebusd %s does not answer with a signal: using %s", in_use.label, chosen.label)
        hass.config_entries.async_update_entry(entry, data=endpoints.use(data, chosen))


async def _async_lost(hass: HomeAssistant, entry: WeishauptConfigEntry) -> None:
    """The ebusd in use failed SWITCH_AFTER_FAILURES connections in a row. Following: another endpoint that answers
    with a signal is used (the entry reloads). Otherwise, or pinned: the repair that says so."""
    data = dict(entry.data)
    in_use = endpoints.current(data)
    surveys = await endpoints.survey(endpoints.endpoints_of(data))
    if entry.state is not ConfigEntryState.LOADED or entry.runtime_data.available:
        return  # unloaded meanwhile, or the ebusd in use answers again
    if endpoints.mode_of(data) == endpoints.MODE_FOLLOW:
        other = next((s.endpoint for s in surveys if s.signal and s.endpoint.key != in_use.key), None)
        if other is not None:
            _LOGGER.warning("ebusd %s no longer answers: using %s", in_use.label, other.label)
            hass.config_entries.async_update_entry(entry, data=endpoints.use(data, other))  # reloads
            return
    endpoints.raise_not_running(hass, entry, surveys, addon_states(hass))


async def _async_back(hass: HomeAssistant, entry: WeishauptConfigEntry) -> None:
    """The ebusd in use answers again: the repair goes; another build behind the same address (the add-on updated
    in place) reloads the entry, so that its definitions are compared and its build probed again."""
    endpoints.clear_not_running(hass, entry.entry_id)
    hub = entry.runtime_data
    try:
        info = await hub.client.info()
    except EbusdError:
        return
    if hub.info is not None and info.version != hub.info.version and entry.state is ConfigEntryState.LOADED:
        _LOGGER.warning("ebusd now reports version %s (was %s): reloading", info.version, hub.info.version)
        hass.config_entries.async_schedule_reload(entry.entry_id)


async def _async_apply_metadata(hass: HomeAssistant, hub: Hub, choice: Any) -> None:
    """Attach metadata source/refusal info and bundled fallback names to `hub`."""
    hub.metadata_source, hub.metadata_refused = choice.source, choice.refused
    if choice.source != "bundled":
        hub.translated = await hass.async_add_executor_job(_bundled_names)


def _restore_kept_state(hass: HomeAssistant, entry: WeishauptConfigEntry, hub: Hub) -> None:
    """Restore readings and listened keys kept across a reload, plus migration-enabled entities."""
    kept = hass.data.get(DOMAIN, {}).pop(entry.entry_id, None)
    if kept is not None:  # a reload: what was read and listened to before
        hub.previously_listened = kept["listened"]
        hub.heard = kept["heard"]
        # not those of a message whose fields are others in the metadata now in use: they would be read shifted
        hub.restore({key: reading for key, reading in kept["readings"].items()
                     if (message := hub.model.messages.get(key)) is not None
                     and same_fields(kept["fields"][key], message)})
    hub.urgent_at_start = hass.data.get(f"{DOMAIN}_enabled_by_migration", {}).pop(entry.entry_id, set())


async def _async_finish_entry_setup(
    hass: HomeAssistant,
    entry: WeishauptConfigEntry,
    hub: Hub,
    *,
    service_name: str,
    task_name: str,
    watch_devices: bool,
) -> None:
    """Register the hub service device, issues, platforms, optional device watch, and background reader."""
    entry.runtime_data = hub
    endpoints.clear_not_running(hass, entry.entry_id)
    assert hub.info is not None
    hub.device_id = dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id,
        identifiers={hub_identifier(hub)},
        name=service_name,
        manufacturer=service_name,
        sw_version=hub.info.version,
        entry_type=dr.DeviceEntryType.SERVICE,
    ).id
    _update_issues(hass, entry, hub)
    _follow_renames(hass, entry, hub)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    _update_file_issue(hass, entry, hub)
    _remove_stale(hass, entry, hub)
    _settle_established(hass, entry, hub)
    if watch_devices:
        watch = DeviceWatch(hass, entry, hub)
        hass.data.setdefault(f"{DOMAIN}_device_watch", {})[entry.entry_id] = watch
        await watch.async_start()
    await async_restore_trial(hass, entry.entry_id)
    await async_restore_write_trial(hass, entry.entry_id)
    entry.async_create_background_task(hass, hub.async_run(), f"{DOMAIN} {task_name}")
    entry.async_on_unload(entry.add_update_listener(_async_reload))


async def async_setup_entry(hass: HomeAssistant, entry: WeishauptConfigEntry) -> bool:
    if entry.data.get(CONF_TRANSPORT) == TRANSPORT_MQTT:
        return await _async_setup_mqtt_entry(hass, entry)
    await _async_pick_endpoint(hass, entry)
    in_use = endpoints.current(dict(entry.data))
    choice = await hass.async_add_executor_job(choose, Path(hass.config.path(METADATA_FOLDER)))
    hub = Hub(hass, entry, EbusdClient(in_use.host, in_use.port), choice.model)
    hub.endpoint = in_use
    await _async_apply_metadata(hass, hub, choice)

    registry = dr.async_get(hass)
    prefix = f"{entry.entry_id}_"
    expected = {identifier.removeprefix(prefix) for device in dr.async_entries_for_config_entry(registry, entry.entry_id)
                for domain, identifier in device.identifiers if domain == DOMAIN and identifier.startswith(prefix)}
    try:
        await hub.async_setup(expected)
    except EbusdError as err:
        candidates = endpoints.endpoints_of(dict(entry.data))
        surveys = await endpoints.survey(candidates)
        endpoints.raise_not_running(hass, entry, surveys, addon_states(hass))
        raise ConfigEntryNotReady(translation_domain=DOMAIN, translation_key="cannot_connect",
                                  translation_placeholders={"error": str(err)}) from err
    waiting = hass.data.setdefault(f"{DOMAIN}_waiting_for_scan", {})
    if hub.scan_incomplete:
        # ebusd answers but is still scanning the bus (after its restart): wait for it rather than compare with a
        # partial view, which would raise a mismatch, offer fewer writes and could take entities for stale. Home
        # Assistant retries with a growing delay; the entities stay in the registry, unavailable, meanwhile.
        started = waiting.setdefault(entry.entry_id, monotonic())
        if monotonic() - started < SCAN_WAIT:
            _LOGGER.info("ebusd has not finished its scan (%s): waiting", "; ".join(hub.scan_incomplete))
            raise ConfigEntryNotReady(translation_domain=DOMAIN, translation_key="scan_incomplete",
                                      translation_placeholders={"missing": "; ".join(hub.scan_incomplete)})
        _LOGGER.warning("ebusd has still not scanned everything after %d s (%s): going on with what it has",
                        SCAN_WAIT, "; ".join(hub.scan_incomplete))
    waiting.pop(entry.entry_id, None)
    _restore_kept_state(hass, entry, hub)
    if entry.options.get(CONF_WRITES_ENABLED):
        # the telegram log of the ebusd in use: each add-on has its own
        hub.writer = Writer(hass, hub, dict(entry.options) | {CONF_TELEGRAM_DB: in_use.telegram_db})
        try:
            await hub.writer.async_setup()
        except EbusdError as err:
            raise ConfigEntryNotReady(translation_domain=DOMAIN, translation_key="cannot_connect",
                                      translation_placeholders={"error": str(err)}) from err
    else:
        # which build answers, writes enabled or not: `find -f -w` and two probes ebusd refuses before sending
        try:
            hub.build_capability, hub.build_probe_answers = await async_probe_build(hub)
        except EbusdError as err:
            raise ConfigEntryNotReady(translation_domain=DOMAIN, translation_key="cannot_connect",
                                      translation_placeholders={"error": str(err)}) from err
    hub.on_lost = lambda: entry.async_create_background_task(hass, _async_lost(hass, entry), f"{DOMAIN} ebusd lost")
    hub.on_back = lambda: entry.async_create_background_task(hass, _async_back(hass, entry), f"{DOMAIN} ebusd back")
    await _async_finish_entry_setup(hass, entry, hub, service_name="ebusd", task_name="reader", watch_devices=True)
    return True


async def _async_setup_mqtt_entry(hass: HomeAssistant, entry: WeishauptConfigEntry) -> bool:
    """Set up the integration in MQTT mode, consuming `weishaupt2mqtt` topics."""
    choice = await hass.async_add_executor_job(choose, Path(hass.config.path(METADATA_FOLDER)))
    base_topic = str(entry.data.get(CONF_BASE_TOPIC) or DEFAULT_BASE_TOPIC)
    hub = MqttHub(hass, entry, base_topic, choice.model)
    await _async_apply_metadata(hass, hub, choice)

    try:
        await hub.async_setup()
        _restore_kept_state(hass, entry, hub)
        hub.on_left_out = lambda: _update_issues(hass, entry, hub)

        if entry.options.get(CONF_WRITES_ENABLED):
            hub.writer = MqttWriter(hass, hub, dict(entry.options))
            await hub.writer.async_setup()

        await _async_finish_entry_setup(
            hass, entry, hub, service_name="Weishaupt2MQTT", task_name="mqtt", watch_devices=False
        )
    except BaseException:  # an entry not set up is not unloaded: its hub would go on listening, and asking the bridge
        hub.async_close()
        if isinstance(hub.writer, MqttWriter):
            await hub.writer.boiler.async_stop()
            await hub.writer.async_close_journal()
        raise
    return True


def yielded(hub: Hub) -> set[tuple[str, str]]:
    """(platform, key) of every entity the metadata in use can yield, whatever the options and the devices on the
    bus: what is not in it was created from an older metadata, or is left out of the file ebusd loaded for a device
    (`subset_files`), and is gone for good."""
    model = hub.model
    # not the status broadcast a device's own message replaces on this bus (`ka/Status`, `ob/Status`, 3.0.0)
    # (the boiler's own status counts as read where it is not established: `KaStatus` is empty there too; the
    # entities of the status messages not established stay, they are not gone for good)
    # a boiler's own status the manager's replaces (3.2.0) stays too: an ebusd back on older files reads it again
    replaced = superseded(hub.usable | set(hub.not_established)) - set(BOILER_STATUS)
    # nor what the file ebusd loaded for a device leaves out on purpose (`subset_files`, the WRSol 2.40 at `fc`):
    # its messages, and the writes of the messages it reads only
    gone = replaced | hub.omitted
    unwritten = hub.omitted | hub.unwritten
    found = {(d.platform, d.key) for d in model.value_entities if d.message.key not in gone}
    found |= {("sensor", d.key) for d in model.group_entities if not set(d.group.members) & hub.omitted}
    # the values of the hypotheses (definitions 4.0.0) while the bridge reads them; once its experimental reads are
    # off they are gone (removed, unless the user customised one), and created again, disabled, when they are back on
    if hub.experimental_reads:
        found |= {("sensor", d.key) for d in model.experimental_entities if d.message.key not in hub.omitted}
    found |= {(d.platform, d.key) for d in model.setting_entities if d.message.key not in unwritten}
    found |= {("text", f"{group.key}/{day}") for group in model.writable_programs for day in WEEKDAYS
              if not set(group.members) & unwritten}
    found |= {("sensor", "broadcast/Datetime/offset"), ("button", "broadcast/Datetime/set"), ("switch", "writes"),
              ("button", "prepare_report")}
    return found


# Options of a registry entry the user sets in the entity's settings dialog; Home Assistant itself writes others
# (a sensor's suggested display precision, the exposure to assistants), which are not a change by the user.
USER_OPTIONS = ("display_precision", "unit_of_measurement")
OLD_ENTITIES_SHOWN = 30  # entity ids named in the repair of the older-scheme entities


def current_scheme(suffix: str) -> bool:
    """Whether a unique id (without its entry id) follows the scheme of 0.2 and later: `<circuit>/<message>/<field>`,
    `<circuit>/group/<id>`, `<circuit>/<program>/<day>`, `broadcast/Datetime/…`, `writes`, or `prepare_report` (2.2.0,
    a name 0.1 never used). Version 0.1 built
    `<device>_<key>` (and `writes_enabled`): those are never removed without the user's confirmation."""
    return suffix in ("writes", "prepare_report") or "/" in suffix


def _customised(item: er.RegistryEntry) -> bool:
    """Whether the user changed an entity: a name, an icon, an area, labels, aliases, a category, hidden or disabled
    it, or set its display precision or unit. Such an entity is never removed."""
    aliases = [alias for alias in item.aliases if isinstance(alias, str)]  # not the default "its own name"
    user_options = any(key in options for options in item.options.values() if isinstance(options, dict)
                       for key in USER_OPTIONS)
    return bool(item.name or item.icon or item.area_id or item.labels or aliases or item.categories
                or item.hidden_by == er.RegistryEntryHider.USER or item.disabled_by == er.RegistryEntryDisabler.USER
                or user_options)


def older_entities(hass: HomeAssistant, entry: ConfigEntry) -> list[str]:
    """Entity ids of this entry left by version 0.1 (another unique-id scheme)."""
    prefix = f"{entry.entry_id}_"
    return sorted(item.entity_id for item in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
                  if item.platform == DOMAIN and item.unique_id.startswith(prefix)
                  and not current_scheme(item.unique_id.removeprefix(prefix)))


def _remove_stale(hass: HomeAssistant, entry: ConfigEntry, hub: Hub) -> None:
    """Entities of this entry, in the current unique-id scheme, that the metadata in use no longer yields (a
    definitions release marked a field skip, or dropped a message): removed from the registry, as integrations do
    with stale entities, unless the user customised them; those stay, and one repair issue names them.

    Entities of another scheme (left by version 0.1) are never removed here: one repair lists them and removes them
    only when the user confirms it."""
    if hub.scan_incomplete or any(m.reason == "missing" for m in hub.mismatches):
        # a partial view of the bus (ebusd still scanning, definitions not loaded): nothing is removed from it
        _LOGGER.info("stale entities not looked for: ebusd's view of the bus is not complete")
        update_older_issue(hass, entry)
        return
    registry = er.async_get(hass)
    keep = yielded(hub)
    prefix = f"{entry.entry_id}_"
    kept = []
    for item in er.async_entries_for_config_entry(registry, entry.entry_id):
        if item.platform != DOMAIN or not item.unique_id.startswith(prefix):
            continue
        suffix = item.unique_id.removeprefix(prefix)
        if not current_scheme(suffix) or (item.domain, suffix) in keep:
            continue
        if _customised(item):
            kept.append(item.entity_id)
            continue
        _LOGGER.info("%s removed: the definitions %s no longer have it", item.entity_id, hub.model.version)
        registry.async_remove(item.entity_id)
    issue = f"stale_entities_{entry.entry_id}"
    if kept:
        ir.async_create_issue(
            hass, DOMAIN, issue, is_fixable=False, severity=ir.IssueSeverity.WARNING,
            translation_key="stale_entities", learn_more_url=DOCUMENTATION_URL,
            translation_placeholders={"version": hub.model.version, "entities": ", ".join(sorted(kept))})
    else:
        ir.async_delete_issue(hass, DOMAIN, issue)
    update_older_issue(hass, entry)


def update_older_issue(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """One fixable repair while entities of version 0.1 remain: its dialog lists them and removes them on the
    user's confirmation."""
    issue = f"old_entities_{entry.entry_id}"
    older = older_entities(hass, entry)
    if not older:
        ir.async_delete_issue(hass, DOMAIN, issue)
        return
    shown = ", ".join(older[:OLD_ENTITIES_SHOWN]) + (" …" if len(older) > OLD_ENTITIES_SHOWN else "")
    ir.async_create_issue(
        hass, DOMAIN, issue, is_fixable=True, severity=ir.IssueSeverity.WARNING, translation_key="old_entities",
        learn_more_url=DOCUMENTATION_URL, data={"entry_id": entry.entry_id, "kind": "old_entities"},
        translation_placeholders={"count": str(len(older)), "entities": shown})


def _follow_renames(hass: HomeAssistant, entry: ConfigEntry, hub: Hub) -> None:
    """A definitions release renamed a message or a field: its entity keeps its registry entry (entity id, history,
    settings of the user, automations that name it) and gets the unique id built from the new name. Sensors and
    settings alike. The entity id is not changed: renaming it would break the automations that name it.

    The same for the status broadcast a device's own file decodes from definitions 3.0.0 (`MOVES_FROM`): under a
    system manager, the entities of `broadcast/KaStatus` become those of `ka/Status`, four of them under another
    field name, once `ka/Status` is read as described (an ebusd still on 2.x keeps `KaStatus`).

    And back, for the fields 5.0.0 renames (`later_key`): a metadata file beside the configuration may go again."""
    registry = er.async_get(hass)
    moves = [(d, d.former_key) for d in [*hub.model.value_entities, *hub.model.setting_entities]]
    moves += [(d, d.later_key) for d in hub.model.value_entities]
    moves += [(d, d.moved_from) for d in hub.model.value_entities if d.message.key in hub.usable]
    for description, former in moves:
        if former is None:
            continue
        old, new = (f"{entry.entry_id}_{key}" for key in (former, description.key))
        entity_id = registry.async_get_entity_id(description.platform, DOMAIN, old)
        if entity_id is not None and registry.async_get_entity_id(description.platform, DOMAIN, new) is None:
            registry.async_update_entity(entity_id, new_unique_id=new)


# what the entity id of an experimental sensor ends with, in any language, before the number of a duplicate
EXPERIMENTAL_ID = re.compile(rf"_(?:{'|'.join(slugify(text) for text in EXPERIMENTAL_SUFFIX.values())})(?:_\d+)?$")


def _settle_established(hass: HomeAssistant, entry: ConfigEntry, hub: Hub) -> None:
    """A hypothesis a definitions release established: its sensor, created disabled by the experimental reads, gets
    the entity id and the default state (enabled or not) of an ordinary one. Its unique id is the same, so Home
    Assistant keeps the registry entry, and restores it as it was even when it had been removed since (the
    experimental reads turned off): this runs once the platforms have created the entities.

    Only an entity still disabled by the integration and not customised: one the user enabled, disabled, named or
    gave another entity id is left as it is. Home Assistant reloads the entry by itself, 30 s later, for the
    entities enabled here."""
    registry = er.async_get(hass)
    for description in hub.model.value_entities:
        if description.platform != "sensor" or description.message.key not in hub.usable:
            continue
        entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{description.key}")
        item = registry.async_get(entity_id) if entity_id is not None else None
        if (item is None or item.disabled_by is not er.RegistryEntryDisabler.INTEGRATION or _customised(item)
                or not EXPERIMENTAL_ID.search(item.entity_id)
                # not created by this start (no name for it yet): still the entity of the experimental reads
                or (item.original_name or "").endswith(tuple(EXPERIMENTAL_SUFFIX.values()))):
            continue
        updated = registry.async_update_entity(
            item.entity_id, new_entity_id=registry.async_regenerate_entity_id(item),
            disabled_by=None if description.enabled_default else item.disabled_by)
        _LOGGER.info("%s is established by the definitions %s: now %s%s", item.entity_id, hub.model.version,
                     updated.entity_id, "" if updated.disabled_by else ", enabled")


def _bundled_names() -> set[tuple[str, str]]:
    """(platform, translation key) and ("device", id) the translations shipped with the integration name."""
    names = json.loads((Path(__file__).parent / "translations" / "en.json").read_text(encoding="utf-8"))
    found = {(platform, key) for platform, items in names.get("entity", {}).items() for key in items}
    return found | {("device", key) for key in names.get("device", {})}


def _update_file_issue(hass: HomeAssistant, entry: ConfigEntry, hub: Hub) -> None:
    """A repair issue only when a metadata file beside the configuration was refused: a correct installation has
    none. Which definitions are in use, the entities named from the metadata and those waiting for a name go to an
    info line of the log and to the diagnostics."""
    _LOGGER.info("definitions in use: %s (%s); %d entities named from the metadata, %d waiting for a name%s",
                 hub.model.version, hub.metadata_source, len(hub.named_from_metadata), len(hub.not_named),
                 f" ({', '.join(sorted(hub.not_named))})" if hub.not_named else "")
    issue = f"definitions_file_{entry.entry_id}"
    if not hub.metadata_refused:
        ir.async_delete_issue(hass, DOMAIN, issue)
        return
    ir.async_create_issue(
        hass, DOMAIN, issue, is_fixable=False, severity=ir.IssueSeverity.WARNING, translation_key="definitions_file",
        learn_more_url=DOCUMENTATION_URL, translation_placeholders={
            "source": hub.metadata_source, "version": hub.model.version,
            "refused": "; ".join(f"{name}: {why}" for name, why in sorted(hub.metadata_refused.items()))})


def _update_issues(hass: HomeAssistant, entry: ConfigEntry, hub: Hub) -> None:
    """One repair issue when no known device answers, one when ebusd's definitions are not those expected."""
    no_devices, mismatch = f"no_devices_{entry.entry_id}", f"definitions_mismatch_{entry.entry_id}"
    if hub.devices:
        ir.async_delete_issue(hass, DOMAIN, no_devices)
    else:
        # a Weishaupt device ebusd has not scanned (a boiler alone on its bus): the repair names the option to add
        placeholders = {"addresses": ", ".join(a.address for a in hub.unknown_slaves) or "-"}
        if hub.not_scanned:
            placeholders |= {"address": ", ".join(hub.not_scanned), "setting": scan_setting(hub.not_scanned)}
        ir.async_create_issue(
            hass, DOMAIN, no_devices, is_fixable=False, severity=ir.IssueSeverity.WARNING,
            translation_key="no_devices_not_scanned" if hub.not_scanned else "no_devices",
            learn_more_url=DOCUMENTATION_URL, translation_placeholders=placeholders)
    _update_status_issue(hass, entry, hub)
    if not hub.mismatches:
        ir.async_delete_issue(hass, DOMAIN, mismatch)
        return
    missing = sum(1 for m in hub.mismatches if m.reason == "missing")
    names = [m.key for m in hub.mismatches[:EXAMPLES]]
    if len(hub.mismatches) > EXAMPLES:
        names.append("…")
    if all(m.reason == "left_out" for m in hub.mismatches):  # found by the bridge, which compares its own ebusd
        ir.async_create_issue(
            hass, DOMAIN, mismatch, is_fixable=False, learn_more_url=DOCUMENTATION_URL,
            severity=ir.IssueSeverity.WARNING, translation_key="bridge_mismatch",
            translation_placeholders={"count": str(len(hub.mismatches)), "messages": ", ".join(names)})
        return
    ir.async_create_issue(
        hass, DOMAIN, mismatch, is_fixable=False, learn_more_url=DOCUMENTATION_URL,
        severity=ir.IssueSeverity.ERROR if not hub.usable else ir.IssueSeverity.WARNING,
        translation_key="definitions_mismatch",
        translation_placeholders={
            "count": str(len(hub.mismatches)), "missing": str(missing),
            "different": str(len(hub.mismatches) - missing), "version": hub.model.version,
            "accepted": ACCEPTED_DEFINITIONS, "messages": ", ".join(names)})


def _update_status_issue(hass: HomeAssistant, entry: ConfigEntry, hub: Hub) -> None:
    """One repair issue where a system manager and a boiler that decodes the status broadcast itself share the bus
    (`status_not_established`): that combination is not established, and neither status is shown."""
    issue = f"status_not_established_{entry.entry_id}"
    boilers = [key for key in hub.not_established if key != "ka/Status"]
    if not boilers:
        ir.async_delete_issue(hass, DOMAIN, issue)
        return
    ir.async_create_issue(
        hass, DOMAIN, issue, is_fixable=False, severity=ir.IssueSeverity.WARNING,
        translation_key="status_not_established", learn_more_url=DOCUMENTATION_URL,
        translation_placeholders={"messages": ", ".join(boilers)})


async def async_unload_entry(hass: HomeAssistant, entry: WeishauptConfigEntry) -> bool:
    # what was read before the reload: a message missing from it after the reload is read first
    hub = entry.runtime_data
    hub.async_close()  # the panel looks for the hub of the reloaded entry
    hass.data.get(f"{DOMAIN}_device_watch", {}).pop(entry.entry_id, None)
    hass.data.setdefault(DOMAIN, {})[entry.entry_id] = {"listened": hub.listened(), "readings": dict(hub.readings),
                                                          "fields": {key: tuple(f.name for f in hub.model.messages[key].fields)
                                                                     for key in hub.readings},
                                                          "heard": dict(hub.heard)}
    if entry.runtime_data.writer is not None:
        entry.runtime_data.writer.drop_all_pending()
        if entry.runtime_data.writer.boiler is not None:
            await entry.runtime_data.writer.boiler.async_stop()
        await entry.runtime_data.writer.async_close_journal()
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    hass.data.get(DOMAIN, {}).pop(entry.entry_id, None)
    from homeassistant.helpers.storage import Store
    await Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.writes").async_remove()
    await Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.devices").async_remove()
    await Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.journal").async_remove()
    await Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.snapshots").async_remove()
    await Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.questions").async_remove()
    await Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.before_after").async_remove()
    await Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.write_trial").async_remove()
    await async_forget(hass, entry.entry_id)
    for issue in ("no_devices", "definitions_mismatch", "definitions_file", "stale_entities", "old_entities",
                  "ebusd_not_running", "ebusd_several", "status_not_established", "boiler_blocked", "before_after",
                  "write_trial"):
        ir.async_delete_issue(hass, DOMAIN, f"{issue}_{entry.entry_id}")


async def async_migrate_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Version 1 (0.1.x) kept the options of the write path of 0.1. They are dropped: writes are enabled again only
    by a decision in the options of this version.

    Version 2.1 (0.3.0b2) created the numbers of the regulation settings disabled; since 0.3.0rc1 every number is
    created enabled. 2.1 -> 2.2 enables, once, the numbers the integration itself disabled — never one a user
    disabled — and has them read first."""
    if entry.version == 1:
        hass.config_entries.async_update_entry(entry, options={}, version=2, minor_version=2)
    if entry.version == 2 and entry.minor_version < 2:
        registry = er.async_get(hass)
        enabled = set()
        for item in er.async_entries_for_config_entry(registry, entry.entry_id):
            if item.domain == "number" and item.disabled_by is er.RegistryEntryDisabler.INTEGRATION:
                registry.async_update_entity(item.entity_id, disabled_by=None)
                # unique id <entry id>_<circuit>/<name>/<field>: the message is <circuit>/<name>
                enabled.add("/".join(item.unique_id.removeprefix(f"{entry.entry_id}_").split("/")[:2]))
        hass.data.setdefault(f"{DOMAIN}_enabled_by_migration", {})[entry.entry_id] = enabled
        hass.config_entries.async_update_entry(entry, minor_version=2)
    if entry.version == 2 and entry.minor_version < 3:
        # 2.3 (0.12.0): a list of ebusd endpoints. The address of the entry becomes the one endpoint, pinned, with
        # the telegram log of the options: the entry behaves as before until the user changes it
        options = dict(entry.options)
        endpoint = endpoints.Endpoint(entry.data[CONF_HOST], int(entry.data[CONF_PORT]), "ebusd",
                                      telegram_db=options.pop(CONF_TELEGRAM_DB, None) or DEFAULT_TELEGRAM_DB)
        data = {**entry.data, endpoints.CONF_ENDPOINTS: [endpoint.as_dict()], endpoints.CONF_MODE: endpoints.MODE_PINNED}
        hass.config_entries.async_update_entry(entry, data=data, options=options, minor_version=3)
    return entry.version <= 2


async def async_remove_config_entry_device(hass: HomeAssistant, entry: WeishauptConfigEntry,
                                           device: dr.DeviceEntry) -> bool:
    """A device may be deleted by hand when it is no longer on the bus (or was created by version 0.1)."""
    hub = entry.runtime_data
    current = {hub_identifier(hub)} | {device_identifier(hub, d) for d in hub.devices.values()}
    return not current.intersection(device.identifiers)


async def _async_reload(hass: HomeAssistant, entry: WeishauptConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)
