"""`homeassistant.update_entity` on the entities of the integration through the bridge: its `refresh` command, one for the
entities named together, and the action returns once the bridge has published the values."""
from __future__ import annotations

import asyncio
import json
import time
from unittest.mock import patch

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.setup import async_setup_component

from custom_components.weishaupt import hub as hub_module, mqtt_bridge
from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.mqtt_bridge import REFRESH_CHUNK

from test_mqtt import _mqtt, _setup_mqtt_entry
from test_mqtt_refresh import _Bridge, _ended

SETTING = "fs1/RoomNormalTemp"


@pytest.fixture
async def core(hass: HomeAssistant, entity_registry_enabled_by_default) -> None:
    """The action, and every entity enabled."""
    assert await async_setup_component(hass, "homeassistant", {})


def entity_id(hass: HomeAssistant, entry, key: str, platform: str = "sensor") -> str:
    found = er.async_get(hass).async_get_entity_id(platform, DOMAIN, f"{entry.entry_id}_{key}")
    assert found is not None, key
    return found


async def update(hass: HomeAssistant, *entity_ids: str) -> None:
    await hass.services.async_call("homeassistant", "update_entity", {"entity_id": list(entity_ids)}, blocking=True)


async def held(bus: _Bridge, count: int) -> None:
    for _ in range(200):
        if len(bus.held) >= count:
            return
        await asyncio.sleep(0.01)
    raise AssertionError(f"{len(bus.held)} commands")


def settings(hub, count: int) -> list[str]:
    return [SETTING, *[k for k in sorted(hub.writer.specs) if k != SETTING and hub._refreshable(k)]][:count]


async def test_the_entities_named_together_go_in_one_command(hass: HomeAssistant, core) -> None:
    bus = _Bridge(version="0.2.0")
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus, writes_enabled=True)
        hub = entry.runtime_data
        bus.published.clear()
        keys = settings(hub, 3)
        numbers = [entity_id(hass, entry, f"{k}/value", "number" if k in {
            d.message.key for d in hub.model.number_entities} else "select") for k in keys]
        await update(hass, *numbers, entity_id(hass, entry, f"{SETTING}/value"))
        assert [c["refresh"] for c in bus.commands()] == [[hub._bridge_name(k) for k in keys]]
        assert hass.states.get(numbers[0]).state == "1.0"  # the value the bridge gave, there when the action returns
        when = hub.readings[SETTING].when
        await update(hass, numbers[0])  # the same value again: a new reading
        assert hub.readings[SETTING].when > when and len(bus.commands()) == 2

        # more than a command takes: several, one after another
        bus.published.clear()
        keys = settings(hub, REFRESH_CHUNK + 2)
        await hub.async_refresh(keys)
        assert [len(c["refresh"]) for c in bus.commands()] == [REFRESH_CHUNK, 2]
        assert not hub._refresh and not hub._waits
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_the_value_waited_for_is_the_one_read(hass: HomeAssistant, core) -> None:
    """`<circuit>/state` holds every value of the circuit: one published before the result is not what was asked."""
    bus = _Bridge()
    bus.answer = False
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus)
        hub = entry.runtime_data
        bus.held.clear()
        call = asyncio.create_task(update(hass, entity_id(hass, entry, f"{SETTING}/value")))
        await held(bus, 1)
        bus.emit("weishaupt/fs1/state", {"RoomNormalTemp": 22.0})
        await asyncio.sleep(0.02)
        assert not call.done()
        command = bus.held[0]
        bus.emit("weishaupt/bridge/result", {"correlation_id": command["correlation_id"], "status": "ok",
                                              "changed": {"refreshed": command["refresh"]}})
        await asyncio.sleep(0.02)
        assert not call.done()
        # calls made while the command is with the bridge or waits: one more command, not one each
        more = [asyncio.create_task(hub.async_refresh((SETTING,))) for _ in range(5)]
        await held(bus, 2)
        bus.emit("weishaupt/fs1/state", {"RoomNormalTemp": 19.5})
        await asyncio.wait_for(call, 1)
        assert hass.states.get(entity_id(hass, entry, f"{SETTING}/value")).state == "19.5"
        bus.reply(bus.held[1])
        await asyncio.wait_for(asyncio.gather(*more), 1)
        assert len(bus.held) == 2 and not hub._unpublished
        assert await hass.config_entries.async_unload(entry.entry_id)


@pytest.mark.parametrize("version", ["0.1.12", "0.2.0"])
async def test_what_the_bridge_could_not_read(hass: HomeAssistant, core, version: str, caplog) -> None:
    """Named by the bridge or left out without a word (before 0.2.0): the action returns, the value stays."""
    bus = _Bridge(version=version, fail={SETTING})
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus)
        bus.emit("weishaupt/fs1/state", {"RoomNormalTemp": 22.0})
        started = time.monotonic()
        entity = entity_id(hass, entry, f"{SETTING}/value")
        await update(hass, entity)
        assert time.monotonic() - started < 1 and hass.states.get(entity).state == "22.0"
        assert not [r for r in caplog.records if r.levelname in ("WARNING", "ERROR") and "weishaupt" in r.name]
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_a_command_refused_or_not_sent(hass: HomeAssistant, core, caplog) -> None:
    bus = _Bridge()
    bus.answer = False
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus)
        hub = entry.runtime_data
        call = asyncio.create_task(hub.async_refresh((SETTING,)))
        await held(bus, 1)
        bus.emit("weishaupt/bridge/result", {"correlation_id": bus.held[0]["correlation_id"], "status": "refused",
                                              "reason": "invalid_payload", "detail": "no"})
        await asyncio.wait_for(call, 1)
        with patch.object(mqtt_bridge.mqtt, "async_publish", side_effect=HomeAssistantError("not connected")):
            await asyncio.wait_for(hub.async_refresh((SETTING,)), 1)
        assert "refresh not sent to the bridge: not connected" in caplog.text
        assert not hub._refresh and not hub._waits
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_a_bridge_that_does_not_answer_or_is_offline(hass: HomeAssistant, core) -> None:
    bus = _Bridge()
    bus.answer = False
    with _mqtt(bus), patch.object(hub_module, "REFRESH_WAIT", 0.1), patch.object(mqtt_bridge, "REFRESH_TIMEOUT", 0.3):
        entry = await _setup_mqtt_entry(hass, bus)
        hub = entry.runtime_data
        keys = sorted(k for k in hub.usable if hub._refreshable(k))[:REFRESH_CHUNK + 2]
        started = time.monotonic()
        await hub.async_refresh(keys)  # bounded, while the command still waits for its result
        assert time.monotonic() - started < 0.25 and len(bus.held) == 1
        await asyncio.sleep(0.4)
        assert len(bus.held) == 1 and not hub._refresh and not hub._waits  # the rest is not sent to a silent bridge

    with _mqtt(bus):
        call = asyncio.create_task(hub.async_refresh((SETTING,)))
        await held(bus, 2)
        bus.emit("weishaupt/bridge/state", "offline")
        await asyncio.wait_for(call, 1)
        await asyncio.wait_for(hub.async_refresh((SETTING,)), 1)
        assert len(bus.held) == 2
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_what_refresh_does_not_publish_is_not_asked(hass: HomeAssistant, core) -> None:
    """A weekly program, a fault memory and the broadcast of the date come at the bridge's pace."""
    bus = _Bridge()
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus)
        hub = entry.runtime_data
        groups = {d.group.family: d for d in hub.model.group_entities if d.group.circuit in ("fs1", "bc1")}
        passive = next(d for d in hub.model.value_entities if d.message.passive and d.message.key in hub.usable
                       and d.platform == "sensor")
        bus.published.clear()
        await update(hass, entity_id(hass, entry, groups["program"].key), entity_id(hass, entry, passive.key),
                     entity_id(hass, entry, "broadcast/Datetime/offset"))
        assert bus.published == []
        # nor the pointer alone, by the fault memory, its own sensor or the panel: applied to entries from before a
        # fault it would show the oldest one as the most recent
        memory = entity_id(hass, entry, groups["fault_history"].key)
        history = [{"slot": slot, "number": 10 + slot, "code": f"F{10 + slot}", "kind": "fault"} for slot in range(1, 7)]
        bus.emit("weishaupt/bc1/faults", {"history": history, "counters": []})
        bus.emit("weishaupt/bc1/state", {"FaultHistoryPointer": 513 + 8 * 3})
        await hass.async_block_till_done()
        shown = hass.states.get(memory)
        await update(hass, memory, entity_id(hass, entry, "bc1/FaultHistoryPointer/value"))
        assert hub.to_read_once(["bc1/FaultHistoryPointer"]) == []
        assert bus.published == [] and hass.states.get(memory).state == shown.state == "F13"
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_between_the_panel_and_a_write(hass: HomeAssistant, core) -> None:
    """One command at a time on the bridge: after the chunk of the panel being read, before the next one; a write asked
    meanwhile goes before the refresh that waits."""
    bus = _Bridge()
    bus.answer = False
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus, writes_enabled=True)
        hub = entry.runtime_data
        hub.writer.set_switch(True)
        await hass.async_block_till_done()
        keys = [k for k in hub.to_read_once(sorted(hub.usable)) if k != SETTING][:REFRESH_CHUNK * 2]
        job = hub.async_read_job(keys)
        await held(bus, 1)
        call = asyncio.create_task(hub.async_refresh((SETTING,)))
        await asyncio.sleep(0.05)
        assert len(bus.held) == 1
        bus.reply(bus.held[0])
        await held(bus, 2)
        assert bus.held[1]["refresh"] == [SETTING]
        write = asyncio.create_task(hub.writer.async_request(SETTING, 21.5, None))
        await asyncio.sleep(0.05)
        assert not any(t == "weishaupt/fs1/set" for t, *_ in bus.published)
        bus.reply(bus.held[1])
        await asyncio.wait_for(call, 1)
        for _ in range(100):
            await asyncio.sleep(0.01)
            if sent := [json.loads(p) for t, p, *_ in bus.published if t == "weishaupt/fs1/set"]:
                break
        late = asyncio.create_task(hub.async_refresh((SETTING,)))
        await asyncio.sleep(0.1)
        count = len(bus.held)
        bus.emit("weishaupt/fs1/result", {"status": "ok", "correlation_id": sent[0]["correlation_id"], "after": 21.5})
        assert (await write)["result"] == "ok"
        await held(bus, count + 1)
        for _ in range(100):
            for command in bus.held[2:]:
                bus.reply(command)
            if job.ended and late.done():
                break
            await asyncio.sleep(0.02)
        await _ended(hass, job)
        await asyncio.wait_for(late, 1)
        assert await hass.config_entries.async_unload(entry.entry_id)
