"""Settings snapshots for the Weishaupt panel: save, list, inspect, and delete."""
from __future__ import annotations

import asyncio
import time
import uuid
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .model import NO_VALUE, Model, signed_text

SNAPSHOTS_KEEP = 20  # snapshots an installation keeps; one more is refused until one is deleted
SNAPSHOT_ROWS = 5000  # settings in a snapshot, far above the largest installation's
_TEXT = vol.All(str, vol.Length(max=200))
SNAPSHOT_ROWS_SCHEMA = vol.All(
    {vol.All(str, vol.Length(min=1, max=120)): {vol.Required("raw"): _TEXT, vol.Required("value"): _TEXT,
                                                vol.Required("unit"): vol.All(str, vol.Length(max=20))}},
    vol.Length(max=SNAPSHOT_ROWS))


def snapshot_store(hass: HomeAssistant, entry_id: str) -> Store:
    return Store(hass, 1, f"{DOMAIN}.{entry_id}.snapshots")


def with_value(model: Model, rows: dict[str, dict[str, str]]) -> dict[str, dict[str, str]]:
    """The settings of a snapshot that have a value (`<circuit>/<message>/<field>` -> row): a register the device
    holds no value for is no setting to keep or to compare. A snapshot taken with older definitions has it as a
    number, 3276.8 (`signed_text`)."""
    return {key: row for key, row in rows.items() if not _missing(model, key, str(row.get("raw", "")))}


def _missing(model: Model, key: str, raw: str) -> bool:
    if raw in ("", NO_VALUE):
        return True
    message = model.messages.get(key.rpartition("/")[0])
    fld = message.field(key.rpartition("/")[2]) if message is not None else None
    return fld is not None and signed_text(fld, raw) == NO_VALUE


async def _load_snapshots(hass: HomeAssistant, entry_id: str) -> list[dict[str, Any]]:
    data = await snapshot_store(hass, entry_id).async_load()
    snapshots = data.get("snapshots") if isinstance(data, dict) else None
    return [s for s in snapshots if isinstance(s, dict) and isinstance(s.get("rows"), dict)] \
        if isinstance(snapshots, list) else []


async def _user_name(hass: HomeAssistant, user_id: str | None) -> str | None:
    user = await hass.auth.async_get_user(user_id) if user_id else None
    return user.name if user else None


async def _summary(hass: HomeAssistant, model: Model, snapshot: dict[str, Any]) -> dict[str, Any]:
    return {"id": snapshot.get("id"), "name": snapshot.get("name", ""), "time": snapshot.get("time"),
            "definitions": snapshot.get("definitions"), "count": len(with_value(model, snapshot["rows"])),
            "user": await _user_name(hass, snapshot.get("user_id"))}


def _snapshot_lock(hass: HomeAssistant, entry_id: str) -> asyncio.Lock:
    locks = hass.data.setdefault(f"{DOMAIN}_snapshot_locks", {})
    return locks.setdefault(entry_id, asyncio.Lock())


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "weishaupt/panel/snapshots", vol.Required("entry_id"): str})
@websocket_api.async_response
async def ws_snapshots(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """The settings snapshots of the installation, newest first, without their values."""
    from .panel import _hub

    hub = _hub(hass, connection, msg)
    if hub is None:
        return
    snapshots = await _load_snapshots(hass, msg["entry_id"])
    connection.send_result(msg["id"], [await _summary(hass, hub.model, s) for s in reversed(snapshots)])


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "weishaupt/panel/snapshot", vol.Required("entry_id"): str,
                                  vol.Required("snapshot_id"): str})
@websocket_api.async_response
async def ws_snapshot(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """One snapshot with its values, to compare."""
    from .panel import _hub

    hub = _hub(hass, connection, msg)
    if hub is None:
        return
    found = next((s for s in await _load_snapshots(hass, msg["entry_id"]) if s.get("id") == msg["snapshot_id"]), None)
    if found is None:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "no snapshot with this id")
        return
    connection.send_result(msg["id"], await _summary(hass, hub.model, found)
                           | {"rows": with_value(hub.model, found["rows"])})


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "weishaupt/panel/snapshot_save", vol.Required("entry_id"): str,
                                  vol.Optional("name", default=""): vol.All(str, vol.Length(max=80)),
                                  vol.Required("rows"): SNAPSHOT_ROWS_SCHEMA})
@websocket_api.async_response
async def ws_snapshot_save(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """Keep the settings the panel has read, as its report gives them. Nothing is asked from the bus: the values
    are those the panel shows; a setting not read, or without a value, is not in the snapshot."""
    from .panel import _hub

    hub = _hub(hass, connection, msg)
    if hub is None:
        return
    async with _snapshot_lock(hass, msg["entry_id"]):
        snapshots = await _load_snapshots(hass, msg["entry_id"])
        if len(snapshots) >= SNAPSHOTS_KEEP:
            connection.send_error(msg["id"], "too_many", f"{SNAPSHOTS_KEEP} snapshots kept: delete one first")
            return
        snapshot = {"id": uuid.uuid4().hex[:12], "name": msg["name"].strip(), "time": round(time.time(), 3),
                    "user_id": connection.user.id, "definitions": hub.model.version, "rows": with_value(hub.model, msg["rows"])}
        snapshots.append(snapshot)
        await snapshot_store(hass, msg["entry_id"]).async_save({"snapshots": snapshots})
    connection.send_result(msg["id"], await _summary(hass, hub.model, snapshot))


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "weishaupt/panel/snapshot_delete",
                                  vol.Required("entry_id"): str, vol.Required("snapshot_id"): str})
@websocket_api.async_response
async def ws_snapshot_delete(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    from .panel import _hub

    if _hub(hass, connection, msg) is None:
        return
    async with _snapshot_lock(hass, msg["entry_id"]):
        snapshots = await _load_snapshots(hass, msg["entry_id"])
        kept = [s for s in snapshots if s.get("id") != msg["snapshot_id"]]
        if len(kept) != len(snapshots):
            await snapshot_store(hass, msg["entry_id"]).async_save({"snapshots": kept})
    connection.send_result(msg["id"], {"deleted": len(kept) != len(snapshots)})
