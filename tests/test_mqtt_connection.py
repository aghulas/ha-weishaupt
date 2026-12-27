"""Home Assistant cut from the MQTT broker (no message says so): the entities, what is under way, and the way back. How old
the values may be after it is in test_passive_age.py."""
from __future__ import annotations

import asyncio
import json
from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.components import mqtt
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import CoreState, HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_send
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.weishaupt import mqtt_bridge
from custom_components.weishaupt.const import CONF_BASE_TOPIC, CONF_TRANSPORT, DOMAIN, TRANSPORT_MQTT
from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.mqtt_bridge import REFRESH_CHUNK
from custom_components.weishaupt.writer import RESULT_TEXT, WriteFailed

from ha_common import state_of
from test_mqtt import _FakeMqttBus, _mqtt, _setup_mqtt_entry
from test_mqtt_refresh import _Bridge, _ended
from test_mqtt_update_entity import held

SETTING = "fs1/RoomNormalTemp"
STATE = "weishaupt/bridge/state"


def connection(hass: HomeAssistant, connected: bool) -> None:
    async_dispatcher_send(hass, mqtt.MQTT_CONNECTION_STATE, connected)


def writes(bus: _FakeMqttBus) -> list[tuple]:
    return [p for p in bus.published if p[0].endswith("/set") and "/config/" not in p[0]]


@pytest.fixture
def quick():
    """A command that waits for its answer in vain fails the test at once."""
    with patch.object(mqtt_bridge, "MQTT_WRITE_TIMEOUT", 0.5), patch.object(mqtt_bridge, "REFRESH_TIMEOUT", 0.5):
        yield


@pytest.mark.parametrize("back", ["connection, online", "online, connection"])
async def test_the_entities_while_home_assistant_is_cut_from_the_broker(
        hass: HomeAssistant, entity_registry_enabled_by_default, back: str) -> None:
    bus = _FakeMqttBus()
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus)
        told: list[bool] = []
        entry.runtime_data.async_observe(lambda key: told.append(entry.runtime_data.available) if key is None else None)
        shown = lambda: state_of(hass, entry, f"{SETTING}/value").state  # noqa: E731
        bus.emit("weishaupt/fs1/state", {"RoomNormalTemp": 21.0})
        await hass.async_block_till_done()
        assert shown() == "21.0"
        connection(hass, False)
        await hass.async_block_till_done()
        assert shown() == "unavailable" and told == [False]
        for step in back.split(", "):
            await hass.async_block_till_done()
            assert shown() == "unavailable"  # neither of the two is enough
            if step == "connection":
                connection(hass, True)
            else:
                bus.emit(STATE, "online")
        await hass.async_block_till_done()
        assert shown() == "21.0" and told[-1] is True
        connection(hass, False)  # what came on the connection before does not count
        connection(hass, True)
        bus.emit(STATE, "offline")
        await hass.async_block_till_done()
        assert shown() == "unavailable"
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_home_assistant_stopping_keeps_the_values(hass: HomeAssistant, entity_registry_enabled_by_default) -> None:
    """It disconnects from the broker itself: the last states are those kept over the restart."""
    bus = _FakeMqttBus()
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus)
        bus.emit("weishaupt/fs1/state", {"RoomNormalTemp": 21.0})
        await hass.async_block_till_done()
        hass.set_state(CoreState.stopping)
        connection(hass, False)
        hass.set_state(CoreState.running)
        await hass.async_block_till_done()
        assert state_of(hass, entry, f"{SETTING}/value").state == "21.0"
        connection(hass, False)  # not stopping
        await hass.async_block_till_done()
        assert state_of(hass, entry, f"{SETTING}/value").state == "unavailable"
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_set_up_and_reload_during_the_cut(hass: HomeAssistant) -> None:
    """Tried again by Home Assistant until the broker answers; a connection lost while it sets up counts too."""
    entry = MockConfigEntry(domain=DOMAIN, title="Weishaupt", unique_id="mqtt:weishaupt", version=2, minor_version=3,
                            data={CONF_TRANSPORT: TRANSPORT_MQTT, CONF_BASE_TOPIC: "weishaupt"})
    entry.add_to_hass(hass)
    silent = _FakeMqttBus()
    with _mqtt(silent), patch.object(mqtt_bridge, "MQTT_STARTUP_TIMEOUT", 0.01):
        await hass.config_entries.async_setup(entry.entry_id)
        assert entry.state is ConfigEntryState.SETUP_RETRY
        assert "connected to its MQTT broker" in entry.reason and not silent.subs
        connection(hass, False)  # nothing listens any more
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.config_entries.async_remove(entry.entry_id)

    bus = _FakeMqttBus()

    async def subscribe(hass_, topic, *args, **kwargs):
        if topic.endswith("/result"):  # the last one: `bridge/state` and `bridge/info` have come
            connection(hass, False)
        return await bus.subscribe(hass_, topic, *args, **kwargs)

    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus)
        with (patch.object(mqtt_bridge.mqtt, "async_subscribe", side_effect=subscribe),
              patch.object(mqtt_bridge.mqtt, "async_wait_for_mqtt_client", AsyncMock(return_value=True))):
            assert await hass.config_entries.async_reload(entry.entry_id)
        assert not entry.runtime_data.available
        connection(hass, True)
        bus.emit(STATE, "online")
        assert entry.runtime_data.available
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_what_is_missing_is_named(hass: HomeAssistant, enable_custom_integrations, hass_ws_client) -> None:
    """By the panel, a refused write and the diagnostics: the connection of Home Assistant, not the bridge."""
    bus = _FakeMqttBus()
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus, writes_enabled=True)
        hub = entry.runtime_data
        hub.writer.set_switch(True)
        await hass.async_block_till_done()
        client = await hass_ws_client(hass)
        await client.send_json({"id": 1, "type": "weishaupt/panel/subscribe", "entry_id": entry.entry_id})
        assert (await client.receive_json())["success"] and (await client.receive_json())["event"]["available"]
        assert hub.snapshot()["away"] is None
        connection(hass, False)
        for expected in ("broker_unavailable", "bridge_unavailable"):  # connected again, and the bridge not back
            assert hub.snapshot()["away"] == expected
            with pytest.raises(WriteRefused) as err:
                await hub.writer.async_request(SETTING, 21.5, "user-1")
            assert err.value.code == expected
            event = (await asyncio.wait_for(client.receive_json(), 1))["event"]
            assert event["available"] is False and event["away"] == expected
            connection(hass, True)
        assert await hass.config_entries.async_unload(entry.entry_id)


@pytest.mark.parametrize("what", ["setting", "program"])
async def test_a_write_under_way_ends_and_is_not_sent_again(hass: HomeAssistant, quick, what: str) -> None:
    bus = _FakeMqttBus()
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus, writes_enabled=True)
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        await hass.async_block_till_done()
        write = asyncio.create_task(
            writer.async_request(SETTING, 21.5, "user-1") if what == "setting"
            else writer.async_set_program("fs1/heating1", {1: "06:30-18:00"}, "user-1"))
        for _ in range(100):
            await asyncio.sleep(0)
            if writes(bus):
                break
        assert [qos for _, _, qos, _ in writes(bus)] == [0]  # with QoS 1 the client would send it again once connected
        connection(hass, False)
        with pytest.raises(WriteFailed) as err:
            await write
        assert err.value.code == "write_unknown" and "lost its connection" in err.value.placeholders["reason"]
        assert not writer.waiting and writer.changes[-1]["result"] == "unknown"
        connection(hass, True)
        bus.emit(STATE, "online")
        await hass.async_block_till_done()
        assert len(writes(bus)) == 1
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_a_read_under_way_ends_and_the_write_behind_it_is_not_sent(hass: HomeAssistant, quick) -> None:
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
        refresh = asyncio.create_task(hub.async_refresh((SETTING,)))
        write = asyncio.create_task(hub.writer.async_request(SETTING, 21.5, None))
        await asyncio.sleep(0.02)
        assert hub.writer.waiting and not writes(bus)
        connection(hass, False)
        with pytest.raises(WriteFailed) as err:
            await asyncio.wait_for(write, 0.3)
        assert err.value.code == "write_failed" and "nothing sent" in err.value.placeholders["reason"]
        await asyncio.wait_for(refresh, 0.3)
        await asyncio.wait_for(_ended(hass, job), 0.4)
        assert job.no_answer == len(keys) and len(bus.held) == 1 and not writes(bus)
        await asyncio.wait_for(hub._refresh_task, 0.5)
        assert not hub._refresh and not hub._waits and not hub._refreshes
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_a_report_under_way_ends(hass: HomeAssistant) -> None:
    bus = _FakeMqttBus()
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus)
        hub = entry.runtime_data
        report = asyncio.create_task(hub.async_bridge_report(5))
        await asyncio.sleep(0.01)
        connection(hass, False)
        with pytest.raises(TimeoutError, match="lost its connection"):
            await asyncio.wait_for(report, 0.3)
        with pytest.raises(TimeoutError, match="nothing sent"):
            await hub.async_bridge_report(5)
        assert len(bus.published) == 1
        assert await hass.config_entries.async_unload(entry.entry_id)


def switched(bus: _FakeMqttBus) -> list[tuple[bool, int]]:
    """The commands of the switch *Writes*, and their QoS."""
    return [(json.loads(p)["writes_enabled"], qos) for t, p, qos, _ in bus.published if "writes_enabled" in p]


async def test_the_writes_switch_acts_now_or_never(hass: HomeAssistant, caplog) -> None:
    bus = _FakeMqttBus()
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus, writes_enabled=True)
        writer = entry.runtime_data.writer
        entity = er.async_get(hass).async_get_entity_id("switch", DOMAIN, f"{entry.entry_id}_writes")

        async def turn(what: str) -> None:
            await hass.services.async_call("switch", f"turn_{what}", {"entity_id": entity}, blocking=True)
            await hass.async_block_till_done()

        await turn("on")
        assert switched(bus) == [(False, 0), (True, 0)] and hass.states.get(entity).state == "on"
        sent = len(bus.published)
        connection(hass, False)
        with pytest.raises(HomeAssistantError) as err:
            await turn("off")
        assert err.value.translation_key == "switch_not_sent"
        assert hass.states.get(entity).state == "off" and not writer.guard.enabled  # here at once
        with pytest.raises(HomeAssistantError):
            await turn("on")
        assert hass.states.get(entity).state == "off" and not writer.guard.enabled
        connection(hass, True)
        bus.emit(STATE, "online")
        await hass.async_block_till_done()
        assert len(bus.published) == sent  # nothing comes later
        info = json.loads(bus.retained["weishaupt/bridge/info"])
        bus.emit("weishaupt/bridge/info", info | {"writes": {"enabled": True}})
        await hass.async_block_till_done()
        assert hass.states.get(entity).state == "on"  # what the bridge holds
        with patch.object(mqtt_bridge.mqtt, "async_publish", side_effect=HomeAssistantError("lost")):
            await turn("off")
        assert "The bridge was not told that its writes are off: lost" in caplog.text and len(bus.published) == sent
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_writes_are_off_after_a_start_during_the_cut(hass: HomeAssistant) -> None:
    """No one switched them: the bridge is told as soon as the connection is back, once."""
    bus = _FakeMqttBus()

    async def subscribe(hass_, topic, *args, **kwargs):
        if topic.endswith("/result"):
            connection(hass, False)
        return await bus.subscribe(hass_, topic, *args, **kwargs)

    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus, writes_enabled=True)
        bus.published.clear()
        with (patch.object(mqtt_bridge.mqtt, "async_subscribe", side_effect=subscribe),
              patch.object(mqtt_bridge.mqtt, "async_wait_for_mqtt_client", AsyncMock(return_value=True))):
            assert await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
        assert not switched(bus) and not entry.runtime_data.writer.switch_on
        for _ in range(2):
            connection(hass, True)
            await hass.async_block_till_done()
            assert switched(bus) == [(False, 0)]
        assert await hass.config_entries.async_unload(entry.entry_id)


@pytest.mark.parametrize(("answer", "code", "reason"), [
    (None, "write_unknown", "no answer from the bridge within 0.5 s"),
    ("fails", "write_unknown", "the client failed"),  # the MQTT client, once it was handed the message
    ({"status": "error", "reason": "ebusd_error", "detail": "SYN received"}, "write_unknown", "SYN received"),
    ({"status": "error", "reason": "internal_error"}, "write_unknown", "internal_error"),
    ({"status": "error", "reason": "read_back_failed: timeout"}, "no_read_back", "read_back_failed: timeout"),
    ({"status": "refused", "reason": "a new one", "detail": "blocked"}, "write_failed", "blocked"),
])
@pytest.mark.parametrize("what", ["setting", "program"])
async def test_a_write_through_the_bridge_says_only_what_is_known(hass: HomeAssistant, quick, what, answer, code,
                                                                  reason) -> None:
    class Bus(_FakeMqttBus):
        async def publish(self, hass_, topic, payload, qos=0, retain=False):
            await super().publish(hass_, topic, payload, qos, retain)
            if "/config/" in topic or answer is None:
                return
            if answer == "fails":
                raise HomeAssistantError("the client failed")
            self.emit("weishaupt/fs1/result", {**answer, "correlation_id": json.loads(payload)["correlation_id"]})

    bus = Bus()
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus, writes_enabled=True)
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        with pytest.raises(WriteFailed) as err:
            await (writer.async_request(SETTING, 21.5, "user-1") if what == "setting"
                   else writer.async_set_program("fs1/heating1", {1: "06:30-18:00"}, "user-1"))
        assert (err.value.code, err.value.placeholders["reason"]) == (code, reason)
        assert len(writer.changes) == 1 and not writer.waiting  # kept in the journal, whatever became of it
        if code != "write_failed":
            for language in RESULT_TEXT:  # in words, in the logbook and the journal of the panel
                assert RESULT_TEXT[language][writer.changes[0]["result"]] == RESULT_TEXT[language]["unknown"]
        assert await hass.config_entries.async_unload(entry.entry_id)
