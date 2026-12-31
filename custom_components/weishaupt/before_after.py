"""Before and after, on the page Checks: which values of a device move when the owner changes a setting at the unit, and
come back when they put it back.

Three passes over the messages of one room unit or heating module, each message read twice (`field_check.collect`, ten
messages at a time; the usual reading goes on in between): before, after the change, after the owner put it back. Reads
only: nothing here writes, the owner changes the value at the unit. The last pass reads again only what moved, and the
settings a device is known to change by itself (`put_back.py`).

One trial at a time for each installation, kept on disk from its start: closing the page or restarting Home Assistant
loses at most the pass under way. From the moment the owner is asked to change the value until it is found again, or the
owner says so, a repair names the first value. What moved and came back is a candidate, never a meaning. Nothing is sent
anywhere."""
from __future__ import annotations

import asyncio
import math
import time
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.storage import Store
from homeassistant.loader import async_get_integration

from . import check_core, field_check, report
from .const import DOMAIN
from .ebusd import EbusdError
from .field_check import CheckRefused
from .hub import Hub
from .model import Device, Message, in_language
from .put_back import DAYS, MODE, TYPE, YEARS

DEVICES = ("room", "module")  # never a boiler: a wrong value there may stop the heating
BREAK = 5.0  # seconds between two requests of a pass: the usual reading goes on meanwhile
BUSY_TRIES, BUSY_WAIT = 6, 10.0  # a write to a boiler, or a check of someone else, in the middle of a pass
# of a room unit: they move by themselves, and their place is known
CLOCK = frozenset({"SystemMinute", "SystemHour", "SystemDay", "SystemMonth", "SystemYear", "SystemWeekday"})
# what the owner may be about to change, when it changes others by itself: refused, or told before the start
REFUSED, TOLD = "circuit_type", "operating_mode"
SIDE_EFFECTS = frozenset({MODE, TYPE, *DAYS, *YEARS, "GradientCurve", "SupplyMaxTemp", "SupplyMinTemp"})
STEPS = {"change": ("after",), "put_back": ("after", "back")}  # passes the owner may ask for in each phase
Pass = dict[str, list[dict[str, Any]]]


def trial_store(hass: HomeAssistant, entry_id: str) -> Store:
    return Store(hass, 1, f"{DOMAIN}.{entry_id}.before_after")


def issue_id(entry_id: str) -> str:
    return f"before_after_{entry_id}"


def _lock(hass: HomeAssistant, entry_id: str) -> asyncio.Lock:
    return hass.data.setdefault(f"{DOMAIN}_before_after_locks", {}).setdefault(entry_id, asyncio.Lock())


def _running(hass: HomeAssistant) -> dict[str, dict[str, Any]]:
    """The pass under way of each installation: its task, how many messages are read and how many there are."""
    return hass.data.setdefault(f"{DOMAIN}_before_after", {})


async def _load(hass: HomeAssistant, entry_id: str) -> dict[str, Any] | None:
    data = await trial_store(hass, entry_id).async_load()
    trial = data.get("trial") if isinstance(data, dict) else None
    return trial if isinstance(trial, dict) and trial.get("phase") in ("before", "change", "put_back", "done") else None


async def _save(hass: HomeAssistant, entry_id: str, trial: dict[str, Any] | None) -> None:
    await trial_store(hass, entry_id).async_save({"trial": trial})
    _remind(hass, entry_id, trial)


@callback
def _remind(hass: HomeAssistant, entry_id: str, trial: dict[str, Any] | None) -> None:
    if trial is None or trial["phase"] not in STEPS:
        ir.async_delete_issue(hass, DOMAIN, issue_id(entry_id))
        return
    ir.async_create_issue(
        hass, DOMAIN, issue_id(entry_id), is_fixable=False, severity=ir.IssueSeverity.WARNING,
        translation_key="before_after", translation_placeholders={
            "device": in_language(trial["label"], hass.config.language), "what": trial["what"], "first": trial["first"]})


async def async_restore(hass: HomeAssistant, entry_id: str) -> None:
    """At the start of the entry: the reminder of a trial left open."""
    _remind(hass, entry_id, await _load(hass, entry_id))


# ---- what is read -------------------------------------------------------------------------------------------------


def messages_of(hub: Hub, device: Device) -> list[Message]:
    """The messages of a device a pass reads: all that can be asked for, hypotheses included, but the weekly programs and
    the clock, whose places are known."""
    from .panel import _other_circuits

    other = _other_circuits(hub, device)
    return [m for m in hub.model.messages.values()
            if m.device == device.id and m.circuit not in other and m.read and not m.passive and not m.same_as
            and m.family is None and m.name not in CLOCK and any(f.shown for f in m.fields) and m.key in hub.usable and m.key not in hub.left_out
            and (not m.experimental or hub.experimental_reads)]


def seconds(count: int) -> int:
    """About how long a pass over `count` messages takes, when the device answers at once."""
    requests = math.ceil(count / check_core.MAX_MESSAGES)
    return round(count * check_core.READS * report.REPORT_GAP + requests * field_check.CHECK_PAUSE
                 + max(0, requests - 1) * BREAK)


def _devices(hub: Hub) -> list[dict[str, Any]]:
    found = []
    for device in hub.devices.values():
        if device.type not in DEVICES or not (messages := messages_of(hub, device)):
            continue
        names = {m.name for m in messages}
        effects = [effect for effect, name in ((TOLD, YEARS[0]), (REFUSED, TYPE)) if name in names]
        found.append({"id": device.id, "messages": len(messages), "seconds": seconds(len(messages)), "effects": effects})
    return found


async def _read_pass(hass: HomeAssistant, hub: Hub, keys: list[str], progress: dict[str, Any]) -> dict[str, Any]:
    """Every message of `keys` read twice. CheckRefused when the device answers none of them, or nothing answers."""
    found: dict[str, Any] = {"reads": {}, "telegrams": {}, "about": {}}
    size = check_core.MAX_MESSAGES
    for start in range(0, len(keys), size):
        if start:
            await asyncio.sleep(BREAK)
        part = keys[start:start + size]
        for attempt in range(BUSY_TRIES):
            try:
                answer = await field_check.collect(hub, part)
                break
            except CheckRefused as err:
                if err.code != "busy" or attempt == BUSY_TRIES - 1:
                    raise
                await asyncio.sleep(BUSY_WAIT)
        for entry in answer["entries"]:
            message = hub.model.messages.get(entry.get("key"))
            if message is None:
                continue
            found["reads"][message.key] = field_check.reads_of(message, entry)
            found["telegrams"][message.key] = entry.get("telegram")
            if entry.get("device"):
                found["about"] |= {"address": entry.get("address"), "device": entry["device"]}
        versions = {k: v for k, v in (answer.get("versions") or {}).items() if v}
        found["about"]["versions"] = versions
        progress["done"] = min(start + size, len(keys))
        # a device that answers nothing at all is not asked for the rest
        if not start and not any(r["raws"] for reads in found["reads"].values() for r in reads):
            raise CheckRefused("no_answer")
    found["about"]["versions"]["integration"] = str((await async_get_integration(hass, DOMAIN)).version)
    return found


# ---- what moved ---------------------------------------------------------------------------------------------------


def _values(reads: list[dict[str, Any]] | None) -> dict[str, list[str]]:
    """Field -> its values in the reads that were answered; under "", the bytes of the answers."""
    found: dict[str, list[str]] = {}
    for read in reads or []:
        for name, raw in read["raws"].items():
            found.setdefault(name, []).append(raw)
        if read["raws"] and read["answer"]:
            found.setdefault("", []).append(read["answer"])
    return found


def _movement(before: list[str], after: list[str], back: list[str] | None) -> str:
    """still; own: moves without anyone touching it; candidate: moved and came back; moved: did not come back;
    unread: moved, and not read since."""
    if any(len(set(values)) > 1 for values in (before, after, back or [])):
        return "own"
    if before[0] == after[0]:
        return "still" if not back or back[0] == before[0] else "later"
    if not back:
        return "unread"
    return "candidate" if back[0] == before[0] else "moved"


def result(hub: Hub, passes: dict[str, Pass], telegrams: dict[str, str | None] | None = None) -> dict[str, Any]:
    """What moved, by row (`<circuit>/<message>/<field>`; `<circuit>/<message>` alone when only bytes no field shows did),
    settings first. `silent`: messages not compared, for want of an answer before or after."""
    before, after, back = (passes.get(step) for step in ("before", "after", "back"))
    if before is None or after is None:
        return {}
    found: dict[str, Any] = {k: [] for k in ("candidate", "moved", "unread", "later", "own")}
    compared = silent = 0
    for key, reads in before.items():
        first, second = _values(reads), _values(after.get(key))
        third = _values(back.get(key)) if back else {}
        names = [name for name in first if name in second]
        if not names:
            silent += 1
            continue
        compared += 1
        kinds = {name: _movement(first[name], second[name], third.get(name)) for name in names}
        message = hub.model.messages.get(key)
        for name, kind in kinds.items():
            if kind == "still" or (not name and any(k != "still" for n, k in kinds.items() if n)):
                continue
            fld = message.field(name) if message and name else None
            found[kind].append({"key": f"{key}/{name}" if name else key, "kind": (fld or message).kind if message else None,
                                "telegram": (telegrams or {}).get(key),
                                "reads": {step: [{"at": r["at"], "raw": r["raws"].get(name), "answer": r["answer"],
                                                  "error": r["error"]} for r in passes[step].get(key, [])]
                                          for step in ("before", "after", "back") if passes.get(step)}})
    for items in found.values():
        items.sort(key=lambda item: item["kind"] != "setting")
    return {**found, "compared": compared, "silent": silent}


def found_again(moved: dict[str, Any]) -> bool:
    """Whether the last pass shows the first value again: a setting moved and came back, and none stayed moved. Values that
    are no settings (temperatures, states) move for other reasons, and say nothing here."""
    settings = {kind: [i for i in moved.get(kind, ()) if i["kind"] == "setting"] for kind in ("candidate", "moved", "unread", "later")}
    return bool(settings["candidate"]) and not (settings["moved"] or settings["unread"] or settings["later"])


# ---- the trial ----------------------------------------------------------------------------------------------------


async def view(hass: HomeAssistant, hub: Hub, entry_id: str) -> dict[str, Any]:
    trial = await _load(hass, entry_id)
    if trial is None:
        return {"devices": _devices(hub), "trial": None}
    progress = _running(hass).get(entry_id)
    error = trial.get("error")
    if trial.get("reading") and progress is None:
        error = "interrupted"  # Home Assistant or the integration stopped in the middle of the pass
    return {"devices": _devices(hub), "trial": {
        **{k: trial.get(k) for k in ("device", "label", "what", "first", "next", "phase", "effect", "by_hand", "time")},
        "error": error if progress is None else None,
        "reading": {k: progress[k] for k in ("step", "done", "total", "seconds")} if progress else None,
        "back_seconds": seconds(len(_back_keys(hub, trial))) if trial["phase"] == "put_back" else None,
        "about": trial.get("about"),
        "result": result(hub, trial["passes"], trial.get("telegrams")) if trial["phase"] in ("put_back", "done") else None}}


def _back_keys(hub: Hub, trial: dict[str, Any]) -> list[str]:
    """What the last pass reads: the messages that moved, and the settings a device changes by itself."""
    moved = result(hub, {k: v for k, v in trial["passes"].items() if k != "back"})
    keys = {"/".join(item["key"].split("/")[:2]) for kind in ("unread", "own") for item in moved.get(kind, ())}
    return [k for k in trial["passes"]["before"] if k in keys or k.split("/")[1] in SIDE_EFFECTS]


def _begin(hass: HomeAssistant, hub: Hub, entry_id: str, step: str, keys: list[str]) -> None:
    """Start a pass in the background: the page may be closed meanwhile."""
    hub.report_running = True  # one at a time, with the installation report and the other checks
    progress: dict[str, Any] = {"step": step, "done": 0, "total": len(keys), "seconds": seconds(len(keys))}
    _running(hass)[entry_id] = progress

    async def run() -> None:
        try:
            error, found = None, None
            try:
                found = await _read_pass(hass, hub, keys, progress)
            except CheckRefused as err:
                error = err.code
            except (EbusdError, OSError):
                error = "no_answer"
            async with _lock(hass, entry_id):
                trial = await _load(hass, entry_id)
                if trial is not None:
                    _take(hub, trial, step, found, error)
                    await _save(hass, entry_id, trial)
        finally:
            hub.report_running = False
            if _running(hass).get(entry_id) is progress:
                del _running(hass)[entry_id]

    progress["task"] = hub.entry.async_create_background_task(hass, run(), f"{DOMAIN} before and after")


def _take(hub: Hub, trial: dict[str, Any], step: str, found: dict[str, Any] | None, error: str | None) -> None:
    trial["reading"], trial["error"] = None, error
    if found is None:
        return  # the phase stays: the same pass can be asked for again, and the reminder stands
    trial["passes"][step] = found["reads"]
    if step == "after":
        trial["passes"].pop("back", None)
    trial["about"] = {**(trial.get("about") or {}), **found["about"]}
    trial["telegrams"] = {**(trial.get("telegrams") or {}), **found["telegrams"]}
    if step == "before":
        trial["phase"] = "change"
    elif step == "after":
        trial["phase"] = "put_back"
    elif found_again(result(hub, trial["passes"])):
        trial["phase"] = "done"


def _free(hass: HomeAssistant, hub: Hub, entry_id: str) -> None:
    if not hub.field_checks:
        raise CheckRefused("bridge_too_old")
    if hub.report_running or entry_id in _running(hass):
        raise CheckRefused("busy")


async def is_open(hass: HomeAssistant, entry_id: str) -> bool:
    """Whether a value is still to be put back at the unit, or about to be changed there."""
    trial = await _load(hass, entry_id)
    return trial is not None and trial["phase"] in STEPS


async def async_start(hass: HomeAssistant, hub: Hub, entry_id: str, asked: dict[str, Any]) -> None:
    from . import write_trial

    async with _lock(hass, entry_id):
        trial = await _load(hass, entry_id)
        if trial is not None and trial["phase"] in STEPS:
            raise CheckRefused("trial_open")  # its first value is not back yet
        if await write_trial.is_open(hass, entry_id):
            raise CheckRefused("write_trial_open")
        _free(hass, hub, entry_id)
        device = hub.devices.get(asked["device"])
        if device is None or device.type not in DEVICES or not (messages := messages_of(hub, device)):
            raise CheckRefused("not_readable")
        if asked["effect"] == REFUSED:
            raise CheckRefused("effect_refused")
        await _save(hass, entry_id, {
            "device": device.id, "label": device.label, "what": asked["what"], "first": asked["first"], "next": asked["next"],
            "effect": asked["effect"], "phase": "before", "reading": "before", "error": None, "by_hand": False,
            "time": round(time.time(), 3), "definitions": hub.model.version, "passes": {}})
        _begin(hass, hub, entry_id, "before", [m.key for m in messages])


async def async_read(hass: HomeAssistant, hub: Hub, entry_id: str, step: str) -> None:
    async with _lock(hass, entry_id):
        trial = await _load(hass, entry_id)
        if trial is None or step not in STEPS.get(trial["phase"], ()):
            raise CheckRefused("no_trial")
        _free(hass, hub, entry_id)
        if trial["definitions"] != hub.model.version:
            raise CheckRefused("definitions_changed")  # two decodings are not compared
        keys = _back_keys(hub, trial) if step == "back" else list(trial["passes"]["before"])
        trial["reading"], trial["error"] = step, None
        await _save(hass, entry_id, trial)
        _begin(hass, hub, entry_id, step, keys)


async def async_end(hass: HomeAssistant, entry_id: str) -> None:
    """The first pass stopped; the owner says the display shows the first value again; or a finished trial forgotten."""
    progress = _running(hass).get(entry_id)
    if progress is not None:
        if progress["step"] != "before":
            raise CheckRefused("busy")
        progress["task"].cancel()
        await asyncio.wait([progress["task"]])
    async with _lock(hass, entry_id):
        trial = await _load(hass, entry_id)
        if trial is not None and trial["phase"] == "put_back":
            trial |= {"phase": "done", "by_hand": True, "reading": None, "error": None}
            await _save(hass, entry_id, trial)
        elif trial is not None and entry_id not in _running(hass):
            await _save(hass, entry_id, None)


# ---- the page -----------------------------------------------------------------------------------------------------


async def _answer(hass: HomeAssistant, connection, msg: dict[str, Any], action=None) -> None:
    from .panel import _hub

    hub = _hub(hass, connection, msg)
    if hub is None:
        return
    try:
        if action is not None:
            await action(hub)
    except CheckRefused as err:
        connection.send_error(msg["id"], err.code, err.code)
        return
    connection.send_result(msg["id"], await view(hass, hub, msg["entry_id"]))


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "weishaupt/panel/before_after", vol.Required("entry_id"): str})
@websocket_api.async_response
async def ws_before_after(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """The devices a trial can be made on, and the trial of this installation. Asks nothing from the bus."""
    await _answer(hass, connection, msg)


def _text(length: int):
    return vol.All(str, vol.Strip, vol.Length(min=1, max=length))


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required("type"): "weishaupt/panel/before_after_start", vol.Required("entry_id"): str, vol.Required("device"): str,
    vol.Required("what"): _text(100), vol.Required("first"): _text(60), vol.Required("next"): _text(60),
    vol.Required("effect"): vol.In(("none", TOLD, REFUSED))})
@websocket_api.async_response
async def ws_before_after_start(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """Start a trial: the pass before the change."""
    await _answer(hass, connection, msg, lambda hub: async_start(hass, hub, msg["entry_id"], msg))


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "weishaupt/panel/before_after_read", vol.Required("entry_id"): str,
                                  vol.Required("step"): vol.In(("after", "back"))})
@websocket_api.async_response
async def ws_before_after_read(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """The pass after the change, or after the owner put the value back."""
    await _answer(hass, connection, msg, lambda hub: async_read(hass, hub, msg["entry_id"], msg["step"]))


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "weishaupt/panel/before_after_end", vol.Required("entry_id"): str})
@websocket_api.async_response
async def ws_before_after_end(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    await _answer(hass, connection, msg, lambda hub: async_end(hass, msg["entry_id"]))
