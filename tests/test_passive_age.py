"""How old a passive value is, over ebusd and through the bridge."""
from __future__ import annotations

import json
import time
from datetime import datetime

from custom_components.weishaupt.const import PASSIVE_INTERVAL, PASSIVE_MAX_AGE
from custom_components.weishaupt.ebusd import parse_last_heard
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_0 import _close, _mqtt
from test_mqtt import _FakeMqttBus

KEY = "ka/Boiler2Status"
STATUS = {"status1": 1, "operatingphase": "BurnerOff", "flame": "off", "error": "off", "supplytemp": 56.0}


def test_the_lines_of_find():
    assert parse_last_heard(
        "Ka Status = f1fe500a0d0100 /  [ZZ=fe, lastup=2026-12-26 14:07:01, passive read]\n"
        "ka Boiler3Status = no data stored [ZZ=10, passive read]") == {("ka", "Status"): "2026-12-26 14:07:01"}


async def test_over_ebusd_a_silent_device_expires(hass, fake, entity_registry_enabled_by_default, monkeypatch):
    fake.heard[KEY] = datetime(2026, 12, 25, 13, 12)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub, message = entry.runtime_data, entry.runtime_data.model.messages[KEY]
    assert hub.reading(KEY) is not None  # silent before the start: counts from the start
    first, real, ahead = hub.readings[KEY].when, time.time, 0.0
    monkeypatch.setattr("custom_components.weishaupt.hub.time.time", lambda: real() + ahead)
    ahead = PASSIVE_MAX_AGE + PASSIVE_INTERVAL
    hub._heard_at = None
    await hub._read(message)
    assert hub.readings[KEY].when == first and hub.reading(KEY) is None  # read again, not received again
    fake.heard[KEY] = datetime(2026, 12, 25, 13, 40)
    hub._heard_at = None
    await hub._read(message)
    assert hub.reading(KEY) is not None


async def test_through_the_bridge_a_quiet_circuit_does_not_expire(hass, monkeypatch, entity_registry_enabled_by_default):
    entry, bus, patches = await _mqtt(hass, "4.7.1")
    hub, real = entry.runtime_data, time.time
    bus.emit("weishaupt/ka/state", {"Boiler2Status": STATUS})
    monkeypatch.setattr("custom_components.weishaupt.hub.time.time", lambda: real() + 10 * PASSIVE_MAX_AGE)
    assert hub.reading(KEY) is not None
    await _close(hass, entry, patches)


async def test_the_retained_state_of_a_silent_device_is_unknown_from_the_start(hass, monkeypatch,
                                                                                 entity_registry_enabled_by_default):
    def bus_with_state():
        bus = _FakeMqttBus()
        bus.retained["weishaupt/ka/state"] = json.dumps(
            {"Boiler2Status": STATUS, "OutsideTemp": 7.0, "_silent": {"Boiler2Status": "2026-12-25T13:12:18+01:00"}})
        return bus

    monkeypatch.setattr("test_definitions_3_0._FakeMqttBus", bus_with_state)
    entry, _, patches = await _mqtt(hass, "4.7.1")
    assert state_of(hass, entry, f"{KEY}/supplytemp").state == "unknown"
    assert state_of(hass, entry, "ka/OutsideTemp/value").state == "7.0"
    await _close(hass, entry, patches)


async def test_through_the_bridge_a_silent_device_is_unknown(hass, entity_registry_enabled_by_default):
    entry, bus, patches = await _mqtt(hass, "4.7.1")
    since = "2026-12-25T13:12:18+01:00"
    bus.emit("weishaupt/ka/state", {"Boiler2Status": STATUS, "OutsideTemp": 7.0, "_silent": {"Boiler2Status": since}})
    await hass.async_block_till_done()
    state = state_of(hass, entry, f"{KEY}/supplytemp")
    assert state.state == "unknown"
    assert datetime.fromisoformat(state.attributes["last_received"]) == datetime.fromisoformat(since)
    assert state_of(hass, entry, f"{KEY}/flame", "binary_sensor").state == "unknown"
    assert state_of(hass, entry, "ka/OutsideTemp/value").state == "7.0"
    bus.emit("weishaupt/ka/state", {"Boiler2Status": STATUS, "OutsideTemp": 7.0, "_silent": {}})
    await hass.async_block_till_done()
    state = state_of(hass, entry, f"{KEY}/supplytemp")
    assert state.state == "56.0" and "last_received" not in state.attributes
    await _close(hass, entry, patches)


async def test_over_ebusd_the_load_is_as_old_as_the_status(hass, fake, entity_registry_enabled_by_default, monkeypatch):
    fake.heard |= {KEY: datetime(2026, 12, 25, 13, 12), "ka/Boiler2Power": datetime(2026, 12, 25, 13, 0)}
    fake.reads["ka/Boiler2Power"] = fake.reads.get("ka/Boiler2Power") or "25;23;100"
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    load, real, ahead = hub.model.messages["ka/Boiler2Power"], time.time, 0.0
    monkeypatch.setattr("custom_components.weishaupt.hub.time.time", lambda: real() + ahead)
    ahead = PASSIVE_MAX_AGE + PASSIVE_INTERVAL
    fake.heard[KEY] = datetime(2026, 12, 25, 13, 40)  # no heat asked for: the status alone goes on
    hub._heard_at = None
    await hub._read(load)
    assert hub.reading("ka/Boiler2Power") is not None
    ahead *= 2
    hub._heard_at = None
    await hub._read(load)
    assert hub.reading("ka/Boiler2Power") is None
