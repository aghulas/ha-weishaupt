"""Field check of the panel: one value read at the moment the owner looks at the display, with its bytes.

The owner types what the display shows first; the panel then asks here for two reads, a few seconds apart, and compares
(`frontend/src/checks.ts`). Reads only, through a loaded definition, at the pace of the installation report and never beside
it. Nothing is kept here and nothing is sent anywhere: the panel shows the result and offers it as a text."""
from __future__ import annotations

import asyncio
import time
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration

from . import check_core, report, report_core
from .const import DOMAIN
from .ebusd import EbusdError
from .hub import Hub, shown_values

CHECK_PAUSE = check_core.PAUSE  # seconds between the two reads (tests shorten it)
# seconds the bridge has: two reads and the pause, after the request its reading loop is in; a slow device takes some 10 s each
BRIDGE_TIMEOUT = 90.0
BRIDGE_TIMEOUT_MORE = 20.0  # for each further message of the request


class CheckRefused(Exception):
    """`code`: what the panel tells the owner (`check_<code>` of its strings)."""

    def __init__(self, code: str) -> None:
        self.code = code
        super().__init__(code)


def _message(hub: Hub, row: str):
    """The message of a row (`<circuit>/<message>/<field>`) that can be read on request here, and the field: the row's own,
    or another one that reads its register."""
    key, _, name = row.rpartition("/")
    own = hub.model.messages.get(key)
    if own is not None:
        for message in [own, *(m for m in hub.model.messages.values() if m.same_as == key)]:
            fld = message.field(name)
            if fld is not None and fld.shown and message.read and not message.passive \
                    and message.key in hub.usable and message.key not in hub.left_out:
                return message, fld
    raise CheckRefused("not_readable")


async def collect(hub: Hub, keys: list[str]) -> dict[str, Any]:
    """`check_core.collect` for a few messages (`check_core.MAX_MESSAGES` at most), here or by the bridge."""
    if hub.client is None:
        try:
            answer = await hub.async_bridge_check(keys, BRIDGE_TIMEOUT + (len(keys) - 1) * BRIDGE_TIMEOUT_MORE)
        except TimeoutError as err:
            raise CheckRefused("no_answer") from err
        found = answer.get("check")
        if answer.get("reason") in ("report_running", "boiler_write_running"):
            raise CheckRefused("busy")
        if not isinstance(found, dict) or not found.get("entries"):
            raise CheckRefused("no_answer")
        return found
    hub.info = await hub.client.info()
    ebusd = report.HubEbusd(hub)
    definitions = report_core.parse_read_definitions(await ebusd.command("find -f"))

    async def pause() -> None:
        await asyncio.sleep(CHECK_PAUSE)

    entries = await check_core.collect(ebusd, keys, report.slaves_of(hub), definitions, report.paced(hub), pause)
    return {"entries": entries, "versions": {"ebusd": hub.info.version, "definitions": hub.model.version}}


def reads_of(message, entry: dict[str, Any]) -> list[dict[str, Any]]:
    """The reads of an entry of `collect`, with the values of every field shown (`raws`): a question may ask for several."""
    reads = []
    for read in entry.get("reads") or []:
        raws: dict[str, str] = {}
        if read.get("decoded") is not None:
            values = shown_values(message, tuple(read["decoded"].split(";")))
            raws = {f.name: values[f.index] for f in message.fields if f.shown and f.index < len(values)}
        reads.append({"at": read.get("at"), "raws": raws, "answer": read.get("answer"), "error": read.get("error")})
    return reads


async def async_check(hass: HomeAssistant, hub: Hub, row: str) -> dict[str, Any]:
    """Read the value of a row twice, now. CheckRefused when it cannot be."""
    if not hub.field_checks:
        raise CheckRefused("bridge_too_old")
    message, fld = _message(hub, row)
    if hub.report_running:
        raise CheckRefused("busy")
    hub.report_running = True  # one at a time, with the installation report
    try:
        found = await collect(hub, [message.key])
    except (EbusdError, OSError) as err:
        raise CheckRefused("no_answer") from err
    finally:
        hub.report_running = False
    entry = found["entries"][0]
    if entry.get("error"):
        raise CheckRefused("not_readable")
    reads = [{**read, "raw": read["raws"].get(fld.name)} for read in reads_of(message, entry)]
    versions = {k: v for k, v in (found.get("versions") or {}).items() if v}
    versions["integration"] = str((await async_get_integration(hass, DOMAIN)).version)
    return {"key": f"{message.key}/{fld.name}", "address": entry.get("address"), "device": entry.get("device"),
            "telegram": entry.get("telegram"), "reads": reads, "versions": versions, "time": time.time()}


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "weishaupt/panel/check", vol.Required("entry_id"): str,
                                  vol.Required("key"): vol.All(str, vol.Length(max=200))})
@websocket_api.async_response
async def ws_check(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    from .panel import _hub

    hub = _hub(hass, connection, msg)
    if hub is None:
        return
    try:
        connection.send_result(msg["id"], await async_check(hass, hub, msg["key"]))
    except CheckRefused as err:
        connection.send_error(msg["id"], err.code, err.code)
