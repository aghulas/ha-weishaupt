"""Diagnostics download: what ebusd reported, what was compared, how the reader fares.

Nothing that identifies a site or a person: the address of ebusd, the path of the telegram log, the title of the
entry, its id and the Home Assistant user ids of the write journal are redacted, and the bus gives no serial number. The
values read are included (temperatures, counters, settings): they are what a report about another boiler model or
software version needs. A test checks that none of the redacted values appears anywhere in this data, nor in the
installation report (report.py), which is redacted the same way.

Home Assistant wraps it in a download that also holds `setup_times` (keyed by the entry id) and the domain's open
repair issues (whose ids contain the entry id); an integration has no hook on those parts."""
from __future__ import annotations

from dataclasses import asdict
from typing import Any

from homeassistant.components.diagnostics import REDACTED, async_redact_data
from homeassistant.const import CONF_HOST
from homeassistant.core import HomeAssistant

from . import endpoints
from .hub import WeishauptConfigEntry
from .const import CONF_TRANSPORT, DOMAIN, TRANSPORT_EBUSD, TRANSPORT_MQTT
from .model import ACCEPTED_DEFINITIONS

# keys redacted wherever they appear (async_redact_data walks nested dicts and lists)
DEFAULT_TITLE = "Weishaupt"  # the title config_flow.py gives an entry
TO_REDACT = {CONF_HOST, "unique_id", "entry_id", "title", "telegram_db", "user_id", "context_user_id"}


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: WeishauptConfigEntry) -> dict[str, Any]:
    return await async_redact(hass, entry, _collect(hass, entry))


async def async_redact(hass: HomeAssistant, entry: WeishauptConfigEntry, data: dict[str, Any]) -> dict[str, Any]:
    """`data` with the redacted keys replaced, and their values replaced wherever they appear in a text; the
    installation report (report.py) goes through it too."""
    # the values behind the redacted keys also appear inside texts (an error naming ebusd's address, a path):
    # replaced wherever they are found
    candidates = endpoints.endpoints_of(dict(entry.data))
    # the unique id of an entry made for the MQTT bridge is `mqtt:<base topic>`: no address, and part of the topics
    # the write journal names
    unique_id = None if entry.data.get(CONF_TRANSPORT) == TRANSPORT_MQTT else entry.unique_id
    secrets = [str(v) for v in (entry.data.get(CONF_HOST), entry.options.get("telegram_db"), unique_id,
                                entry.entry_id, *(e.host for e in candidates), *(e.telegram_db for e in candidates))
               if v and len(str(v)) > 2]
    secrets += [user.id for user in await hass.auth.async_get_users()]
    # a title the user gave the entry may name the site; the one the integration gives ("Weishaupt") does not, and
    # replacing it would blank the manufacturer's name everywhere
    if entry.title and entry.title != DEFAULT_TITLE and len(entry.title) > 2:
        secrets.append(entry.title)
    data = async_redact_data(data, TO_REDACT)
    return _scrub(data, sorted(set(secrets), key=len, reverse=True)) | {"redacted": sorted(TO_REDACT)}


def _scrub(value: Any, secrets: list[str]) -> Any:
    if isinstance(value, str):
        for secret in secrets:
            value = value.replace(secret, REDACTED)
        return value
    if isinstance(value, dict):
        return {_scrub(k, secrets): _scrub(v, secrets) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_scrub(v, secrets) for v in value]
    return value


def _collect(hass: HomeAssistant, entry: WeishauptConfigEntry) -> dict[str, Any]:
    hub = entry.runtime_data
    info = hub.info
    watch = hass.data.get(f"{DOMAIN}_device_watch", {}).get(entry.entry_id)
    return {
        "entry": async_redact_data(entry.as_dict(), TO_REDACT),
        "definitions": {
            "metadata_version": hub.model.version, "metadata_commit": hub.model.commit,
            "metadata_source": hub.metadata_source, "metadata_files_refused": hub.metadata_refused,
            "entities_named_from_metadata": sorted(hub.named_from_metadata),
            "entities_waiting_for_names": sorted(hub.not_named),
            "accepted": ACCEPTED_DEFINITIONS, "messages_in_metadata": len(hub.model.messages),
            "messages_usable": len(hub.usable),
            "mismatches": [asdict(m) for m in hub.mismatches],
            "status_not_established": hub.not_established,
            "manager_status": hub.manager_status,
        },
        "transport": entry.data.get(CONF_TRANSPORT, TRANSPORT_EBUSD),
        "bridge": getattr(hub, "bridge_info", None),  # what Weishaupt2MQTT announced (MQTT mode), else None
        "ebusd": {
            "version": info.version if info else None,
            "signal": info.signal if info else None,
            "addresses": [
                {"address": a.address, "role": a.role, "own": a.own, "manufacturer": a.manufacturer,
                 "ident": a.ident, "software": a.software, "hardware": a.hardware, "files": list(a.files)}
                for a in (info.addresses.values() if info else ())],
            "commands_sent": dict(hub.client.requests) if hub.client is not None else {},
            "run_time_checksum": hub.capability,
            "endpoint_in_use": hub.endpoint.label if hub.endpoint is not None else None,
            "mode": endpoints.mode_of(dict(entry.data)),
            "endpoints": [{"label": e.label, "addon": e.addon} for e in endpoints.endpoints_of(dict(entry.data))],
            "probe_answers": hub.writer.probe_answers if hub.writer is not None else hub.build_probe_answers,
        },
        "devices": sorted(hub.devices),
        "scan_incomplete": hub.scan_incomplete,
        "devices_absent_since": watch.snapshot() if watch is not None else {},
        "slaves_without_definitions": [a.address for a in hub.unknown_slaves],
        "reader": hub.snapshot() | asdict(hub.statistics) | {"queue": hub.queue_state(),
                                                            "read_once_queued": len(hub._once)},
        "writes": hub.writer.snapshot() if hub.writer is not None else {"enabled_in_options": False},
        "readings": {key: ";".join(reading.values) for key, reading in sorted(hub.readings.items())},
        # the last installation report (report.py), without its copy of these diagnostics; None when none was made
        "report": {k: v for k, v in hub.report.items() if k != "diagnostics"} if hub.report else None,
    }
