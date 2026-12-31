"""The questions of the definitions on the page Checks: which of them this installation can answer, and those it has.

A question (`Question` of model.py) names a message to compare with a display. The page asks five at a time and reads
through the field check (`field_check.py`); here is only what is left to ask, and the answers, kept on disk with their
text until the owner takes them back: a question answered is not asked again, one whose answer proved little (a zero, one
state of a list) or could not be compared comes back after the others. Nothing is read from the bus here and nothing is sent anywhere."""
from __future__ import annotations

import asyncio
import time
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .hub import Hub
from .model import Question

_LINES = vol.All([vol.All(str, vol.Length(max=1000))], vol.Length(max=20))


def question_store(hass: HomeAssistant, entry_id: str) -> Store:
    return Store(hass, 1, f"{DOMAIN}.{entry_id}.questions")


async def _load(hass: HomeAssistant, entry_id: str) -> dict[str, dict[str, Any]]:
    data = await question_store(hass, entry_id).async_load()
    answers = data.get("answers") if isinstance(data, dict) else None
    return {k: v for k, v in answers.items() if isinstance(v, dict)} if isinstance(answers, dict) else {}


def _lock(hass: HomeAssistant, entry_id: str) -> asyncio.Lock:
    return hass.data.setdefault(f"{DOMAIN}_question_locks", {}).setdefault(entry_id, asyncio.Lock())


def _asked_here(hub: Hub, question: Question) -> tuple[str, str] | None:
    """The device and the message a question is about here: the first of its messages that can be read on request, on a
    device with the software it names. None when it is not for this installation."""
    if question.until and dt_util.now().date().isoformat() > question.until:
        return None
    for key in question.messages:
        message = hub.model.messages[key]
        device = hub.devices.get(message.device)
        if device is None or not message.read or message.passive or key not in hub.usable or key in hub.left_out:
            continue
        if message.experimental and not hub.experimental_reads:
            continue
        if question.software:
            circuit = next((c for c in device.circuits if c.circuit == message.circuit), None)
            scan = hub.info.slave(circuit.address) if circuit and hub.info else None
            if scan is None or scan.software not in question.software:
                continue
        return device.id, key
    return None


def open_questions(hub: Hub, answers: dict[str, dict[str, Any]]) -> list[dict[str, Any]]:
    """The questions left for this installation, in the order of the definitions (by priority), those answered weakly
    last."""
    found = []
    for question in hub.model.questions:
        answer = answers.get(question.id)
        if answer is not None and not answer.get("weak"):
            continue
        here = _asked_here(hub, question)
        if here is None:
            continue
        device, key = here
        found.append({"id": question.id, "device": device, "level": question.level, "ask": question.ask,
                      "rows": [f"{key}/{name}" for name in question.fields], "divide": question.divide,
                      "step": question.step, "again": answer is not None})
    return sorted(found, key=lambda q: q["again"])


def _answered(hub: Hub, answers: dict[str, dict[str, Any]]) -> list[dict[str, Any]]:
    """The answers kept, oldest first, with the question while the definitions still have it."""
    asks = {q.id: q.ask for q in hub.model.questions}
    return [{"id": key, "ask": asks.get(key), **answer}
            for key, answer in sorted(answers.items(), key=lambda item: item[1].get("time") or 0)]


async def _send(hass: HomeAssistant, connection, msg: dict[str, Any], hub: Hub) -> None:
    answers = await _load(hass, msg["entry_id"])
    connection.send_result(msg["id"], {"open": open_questions(hub, answers), "answered": _answered(hub, answers)})


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "weishaupt/panel/questions", vol.Required("entry_id"): str})
@websocket_api.async_response
async def ws_questions(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """The questions left to ask here, and the answers kept."""
    from .panel import _hub

    hub = _hub(hass, connection, msg)
    if hub is not None:
        await _send(hass, connection, msg, hub)


@websocket_api.require_admin
@websocket_api.websocket_command({
    vol.Required("type"): "weishaupt/panel/question_answered", vol.Required("entry_id"): str,
    vol.Required("question_id"): str, vol.Required("weak"): bool, vol.Required("device"): vol.All(str, vol.Length(max=200)),
    vol.Required("lines"): _LINES, vol.Required("about"): _LINES})
@websocket_api.async_response
async def ws_question_answered(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """Keep the answer to a question: its text as the page offers it for the issue (`lines`, `about`: the device and the
    versions), so that it is not lost when the browser reloads the page."""
    from .panel import _hub

    hub = _hub(hass, connection, msg)
    if hub is None:
        return
    if not any(q.id == msg["question_id"] for q in hub.model.questions):
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "the definitions have no such question")
        return
    async with _lock(hass, msg["entry_id"]):
        answers = await _load(hass, msg["entry_id"])
        answers[msg["question_id"]] = {"time": round(time.time(), 3), "weak": msg["weak"], "device": msg["device"],
                                       "lines": msg["lines"], "about": msg["about"]}
        await question_store(hass, msg["entry_id"]).async_save({"answers": answers})
    await _send(hass, connection, msg, hub)


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "weishaupt/panel/question_forget", vol.Required("entry_id"): str,
                                  vol.Required("question_id"): str})
@websocket_api.async_response
async def ws_question_forget(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """Forget an answer, a typing error for example: the question is asked again."""
    from .panel import _hub

    hub = _hub(hass, connection, msg)
    if hub is None:
        return
    async with _lock(hass, msg["entry_id"]):
        answers = await _load(hass, msg["entry_id"])
        if answers.pop(msg["question_id"], None) is not None:
            await question_store(hass, msg["entry_id"]).async_save({"answers": answers})
    await _send(hass, connection, msg, hub)
