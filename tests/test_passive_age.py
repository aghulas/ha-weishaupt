"""How old a passive value is, over ebusd and through the bridge, and the fault number a boiler sends as its phase."""
from __future__ import annotations

import json
import time
from datetime import datetime, timedelta
from types import SimpleNamespace

import pytest
from homeassistant.components import mqtt
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed

from custom_components.weishaupt.const import DOMAIN, PASSIVE_INTERVAL, PASSIVE_MAX_AGE
from custom_components.weishaupt.ebusd import parse_last_heard
from custom_components.weishaupt.panel import _reading as reading_of
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_0 import _close, _mqtt
from test_mqtt import _FakeMqttBus, _FakeMsg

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


async def test_over_ebusd_started_again_a_silent_device_expires(hass, fake, entity_registry_enabled_by_default,
                                                                monkeypatch):
    """ebusd forgets what it received when it starts again: no data stored, until the device sends."""
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub, message = entry.runtime_data, entry.runtime_data.model.messages[KEY]
    shown = state_of(hass, entry, f"{KEY}/supplytemp").state
    last, real, ahead = hub.readings[KEY].when, time.time, 0.0
    monkeypatch.setattr("custom_components.weishaupt.hub.time.time", lambda: real() + ahead)
    fake.reads[KEY] = ""
    await hub._read(message)
    await hass.async_block_till_done()
    assert shown != "unknown" and state_of(hass, entry, f"{KEY}/supplytemp").state == shown  # not too old yet
    ahead = PASSIVE_MAX_AGE + PASSIVE_INTERVAL
    await hub._read(message)
    await hass.async_block_till_done()
    state = state_of(hass, entry, f"{KEY}/supplytemp")
    assert state.state == "unknown"
    assert datetime.fromisoformat(state.attributes["last_received"]).timestamp() == int(last)
    assert state_of(hass, entry, f"{KEY}/flame", "binary_sensor").state == "unknown"


async def test_over_ebusd_a_reload_does_not_bring_a_silent_device_back(hass, fake, entity_registry_enabled_by_default,
                                                                      monkeypatch):
    fake.heard[KEY] = datetime(2026, 12, 25, 13, 12)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    first, real = entry.runtime_data.readings[KEY].when, time.time
    ahead = PASSIVE_MAX_AGE + PASSIVE_INTERVAL
    monkeypatch.setattr("custom_components.weishaupt.hub.time.time", lambda: real() + ahead)
    assert await hass.config_entries.async_reload(entry.entry_id)
    await settled(hass, entry)
    hub = entry.runtime_data
    state = state_of(hass, entry, f"{KEY}/supplytemp")
    assert state.state == "unknown" and hub.readings[KEY].when == first
    assert datetime.fromisoformat(state.attributes["last_received"]).timestamp() == int(first)
    fake.heard[KEY] = datetime(2026, 12, 25, 13, 40)
    hub._heard_at = None
    await hub._read(hub.model.messages[KEY])
    await hass.async_block_till_done()
    assert state_of(hass, entry, f"{KEY}/supplytemp").state != "unknown"


async def test_over_ebusd_started_again_a_reload_still_tells_when(hass, fake, entity_registry_enabled_by_default,
                                                                  monkeypatch):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    first, real = entry.runtime_data.readings[KEY].when, time.time
    fake.reads[KEY] = ""
    ahead = PASSIVE_MAX_AGE + PASSIVE_INTERVAL
    monkeypatch.setattr("custom_components.weishaupt.hub.time.time", lambda: real() + ahead)
    assert await hass.config_entries.async_reload(entry.entry_id)
    await settled(hass, entry)
    state = state_of(hass, entry, f"{KEY}/supplytemp")
    assert state.state == "unknown"
    assert datetime.fromisoformat(state.attributes["last_received"]).timestamp() == int(first)


async def test_over_ebusd_started_again_the_load_stays_while_the_status_comes(
        hass, fake, entity_registry_enabled_by_default, monkeypatch):
    """No heat is asked: ebusd has the status again after it started, but no load until the next demand."""
    load = "ka/Boiler2Power"
    fake.heard |= {KEY: datetime(2026, 12, 25, 13, 12), load: datetime(2026, 12, 25, 13, 0)}
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub, real, ahead = entry.runtime_data, time.time, 0.0
    status, power = hub.model.messages[KEY], hub.model.messages[load]
    entity = f"{load}/{power.fields[0].name}"
    shown = hub.reading(load)
    before = state_of(hass, entry, entity).state
    assert shown is not None and before != "unknown"
    monkeypatch.setattr("custom_components.weishaupt.hub.time.time", lambda: real() + ahead)
    fake.reads[load] = ""
    del fake.heard[load]

    async def later(seconds: float) -> None:
        nonlocal ahead
        ahead += seconds
        hub._heard_at = None
        await hub._read(status)
        await hub._read(power)
        await hass.async_block_till_done()

    for minute in range(20, 23):
        fake.heard[KEY] = datetime(2026, 12, 25, 13, minute)
        await later(PASSIVE_MAX_AGE - PASSIVE_INTERVAL)
        assert hub.reading(load) == shown and state_of(hass, entry, entity).state == before
    await later(PASSIVE_MAX_AGE + PASSIVE_INTERVAL)  # the status is silent too
    assert hub.reading(load) is None and state_of(hass, entry, entity).state == "unknown"


async def test_through_the_bridge_a_quiet_circuit_does_not_expire(hass, monkeypatch, entity_registry_enabled_by_default):
    entry, bus, patches = await _mqtt(hass, "4.11.0")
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
    entry, _, patches = await _mqtt(hass, "4.11.0")
    assert state_of(hass, entry, f"{KEY}/supplytemp").state == "unknown"
    assert state_of(hass, entry, "ka/OutsideTemp/value").state == "7.0"
    await _close(hass, entry, patches)


@pytest.mark.parametrize(("retained", "shown", "outside"), [
    ({"Boiler2Status": {**STATUS, "supplytemp": 21.0}, "OutsideTemp": 3.0, "_silent": {}}, "21.0", "3.0"),
    ({"OutsideTemp": 3.0}, "unknown", "3.0"),  # the bridge started again, and the boiler has not sent since
])
@pytest.mark.parametrize("age", [5, 3600])
async def test_through_the_bridge_set_up_again_the_retained_state_counts(
        hass, entity_registry_enabled_by_default, retained, shown, outside, age):
    """The entry turned off, then on: the values kept from before never replace those the bridge gives now."""
    entry, bus, patches = await _mqtt(hass, "4.11.0")
    bus.emit("weishaupt/ka/state", {"Boiler2Status": STATUS, "OutsideTemp": 7.0})
    await hass.async_block_till_done()
    assert state_of(hass, entry, f"{KEY}/supplytemp").state == "56.0"
    assert await hass.config_entries.async_unload(entry.entry_id)
    for reading in hass.data[DOMAIN][entry.entry_id]["readings"].values():
        reading.when, reading.read = reading.when - age, reading.read - age
    bus.retained["weishaupt/ka/state"] = json.dumps(retained)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert state_of(hass, entry, "ka/OutsideTemp/value").state == outside
    assert state_of(hass, entry, f"{KEY}/supplytemp").state == shown
    await _close(hass, entry, patches)


async def test_through_the_bridge_a_silent_device_is_unknown(hass, entity_registry_enabled_by_default):
    entry, bus, patches = await _mqtt(hass, "4.11.0")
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


def _pass(hass, seconds: float) -> None:
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=seconds), fire_all=True)


async def test_through_the_bridge_started_again_a_silent_device_expires(hass, entity_registry_enabled_by_default):
    """The boiler stopped, then ebusd and the bridge started again before they could say so: they never heard it, and
    `_silent` does not name it."""
    entry, bus, patches = await _mqtt(hass, "4.11.0")
    load = "ka/Boiler2Power"
    field = entry.runtime_data.model.messages[load].fields[0].name
    demand = {f.name: 25 for f in entry.runtime_data.model.messages[load].fields if f.shown}
    shown = lambda key: state_of(hass, entry, key).state  # noqa: E731
    first = {"Boiler2Status": STATUS, "Boiler2Power": demand, "OutsideTemp": 7.0, "_silent": {}}
    bus.emit("weishaupt/ka/state", first)
    bus.emit("weishaupt/ka/state", {"OutsideTemp": 7.5})
    await hass.async_block_till_done()
    assert shown(f"{KEY}/supplytemp") == "56.0" and shown(f"{load}/{field}") != "unknown"  # not too old yet
    bus.emit("weishaupt/ka/state", first)  # it was only starting: the boiler goes on
    _pass(hass, PASSIVE_MAX_AGE + 1)
    await hass.async_block_till_done()
    assert shown(f"{KEY}/supplytemp") == "56.0"
    bus.emit("weishaupt/ka/state", {"Boiler2Status": STATUS, "OutsideTemp": 7.5, "_silent": {}})
    _pass(hass, PASSIVE_MAX_AGE + 1)
    await hass.async_block_till_done()
    assert shown(f"{load}/{field}") != "unknown"  # no heat asked: the load is as old as the status, which comes
    bus.emit("weishaupt/ka/state", {"OutsideTemp": 7.5})
    _pass(hass, PASSIVE_MAX_AGE + 1)
    await hass.async_block_till_done()
    state = state_of(hass, entry, f"{KEY}/supplytemp")
    assert state.state == "unknown" and "last_received" in state.attributes
    assert shown(f"{load}/{field}") == "unknown" and shown("ka/OutsideTemp/value") == "7.5"
    bus.emit("weishaupt/ka/state", first)
    await hass.async_block_till_done()
    assert shown(f"{KEY}/supplytemp") == "56.0" and shown(f"{load}/{field}") != "unknown"
    bus.emit("weishaupt/ka/state", {"OutsideTemp": 7.5})  # waiting: nothing is left behind when the entry unloads
    await _close(hass, entry, patches)


@pytest.mark.parametrize("version", ["0.6.9", "0.6.8"])
@pytest.mark.parametrize(("then", "at_once", "expected"), [
    # ebusd or the bus signal was lost: the same run gives the state again, equal
    ("offline, state 1, online", True, True),
    ("offline, state 1, online, offline, state 1, online", True, True),
    ("offline, 15 minutes, state 1, online", True, True),
    # the same run, whatever came of the state it gave: it still holds it
    ("offline, online", True, True),
    ("offline, 15 minutes, online", True, True),
    # the bridge started again, and received the status
    ("offline, info 2, online, state 2", True, True),
    ("offline, 15 minutes, info 2, online, state 2", True, True),
    ("offline, info 2, online, 15 minutes, state 2", True, True),
    # started again, and nothing of the boiler came since: 15 minutes from when the bridge went
    ("offline, info 2, online", True, False),
    ("offline, 10 minutes, info 2, online", True, False),
    ("offline, 10 minutes, info 2, online, 10 minutes", False, False),
    ("offline, 15 minutes, info 2, online", False, False),
    ("offline, info 2, online, offline, online", True, False),
    ("offline, info 2, online, 15 minutes, offline, online", False, False),
    # an earlier loss does not count for a later one
    ("offline, 10 minutes, state 1, online, 10 minutes, offline, info 2, online", True, False),
    # the broker started again. Home Assistant gets the kept states before `bridge/state` and `bridge/info`, and before or
    # after the bridge is back
    ("offline, kept 1, info 1, online", True, True),
    ("offline, kept 1, info 1, state 1, online", True, True),
    ("offline, 15 minutes, kept 1, info 1, online", True, True),
    # the same, the bridge started again too
    ("offline, kept 2, info 2, online", True, True),
    ("offline, kept 2, online, info 2", True, True),
    ("offline, 15 minutes, kept 2, info 2, online", True, True),
    ("offline, kept 1, info 2, online", True, False),
    ("offline, kept 1, online, info 2", True, False),
    ("offline, 15 minutes, kept 1, online, info 2", False, False),
    # Home Assistant alone connected again, and saw no `offline`
    ("kept 1, info 1, online", True, True),
    ("kept 2, info 2, online", True, True),
    ("kept 1, info 2, online", True, False),
    # it connected again after the value was too old: what the broker kept is not new
    ("offline, info 2, online, 15 minutes, kept 1, info 2, online", False, False),
    ("offline, info 2, online, 15 minutes, kept 1, info 2, online, state 2", True, True),
    # Home Assistant is cut from the broker and connects again: what the broker kept comes in any order, also with the
    # word of the connection. The same run holds its state, however long the cut was
    ("cut, back, kept 1, info 1, online", True, True),
    ("cut, 15 minutes, kept 1, online, back, info 1", True, True),
    ("cut, 15 minutes, back, online, info 1, kept 1", True, True),
    ("cut, 15 minutes, back, offline, online", True, True),
    # another run: the 15 minutes count over the cut, from its beginning, or from when the bridge went if that was before
    ("cut, 10 minutes, back, online, kept 1, info 2", True, False),
    ("cut, 10 minutes, back, online, kept 1, info 2, 10 minutes", False, False),
    ("cut, 15 minutes, online, kept 1, info 2, back", False, False),
    ("cut, 15 minutes, back, info 2, kept 1, online", False, False),
    ("offline, 10 minutes, cut, 10 minutes, back, kept 1, info 2, online", False, False),
    ("cut, 10 minutes, back, online, cut, 10 minutes, back, info 1, kept 1, online", True, True),
    ("cut, 15 minutes, back, kept 2, info 2, online", True, True),
    # a broker without its memory: the bridge gives everything again
    ("cut, 15 minutes, back, state 1, info 1, online", True, True),
    ("cut, 15 minutes, back, state 2, info 2, online", True, True),
])
async def test_a_wtc_a_alone_after_the_bridge_was_away(hass, monkeypatch, version, then, at_once, expected,
                                                       entity_registry_enabled_by_default):
    """The only device of its circuit, sending equal values or switched off. The numbers are the runs of the bridge: what
    counts is a state of the run `bridge/info` names, in any order. `at_once`, and `expected` after 15 minutes more."""
    ahead = 0.0
    monkeypatch.setattr("custom_components.weishaupt.mqtt_bridge.time",
                        SimpleNamespace(time=time.time, monotonic=lambda: time.monotonic() + ahead))
    told = version == "0.6.9"  # a bridge before 0.6.9 names no run: nothing is concluded

    def info(run: str) -> dict:
        return {**json.loads(bus.retained["weishaupt/bridge/info"]), **({"run": run} if told else {})}

    def state(run: str) -> dict:
        status = {"status1": 1, "operatingphase": "BurnerOff", "supplytemp": 56.0}
        return {"Status": status} | ({"_silent": {}, "_run": run} if told else {})

    def later(seconds: float) -> None:
        nonlocal ahead
        ahead += seconds
        _pass(hass, ahead)

    entry, bus, patches = await _mqtt(hass, "4.11.0", ["ga315", "broadcast"])
    shown = lambda: state_of(hass, entry, "ga315/Status/supplytemp").state  # noqa: E731
    bus.emit("weishaupt/bridge/info", info("1"))
    bus.emit("weishaupt/ga315/state", state("1"))
    for step in then.split(", "):
        what, _, arg = step.partition(" ")
        if what == "info":
            bus.emit("weishaupt/bridge/info", info(arg))
        elif what == "state":
            bus.emit("weishaupt/ga315/state", state(arg))
        elif what == "kept":
            entry.runtime_data._on_circuit_state(_FakeMsg("weishaupt/ga315/state", json.dumps(state(arg)), retain=True))
        elif what in ("cut", "back"):
            async_dispatcher_send(hass, mqtt.MQTT_CONNECTION_STATE, what == "back")
            await hass.async_block_till_done()
            assert what == "back" or shown() == "unavailable"
        elif arg == "minutes":
            later(int(what) * 60 + 1)
        else:
            bus.emit("weishaupt/bridge/state", what)
    await hass.async_block_till_done()
    assert shown() == ("56.0" if at_once or not told else "unknown")
    later(PASSIVE_MAX_AGE + 1)
    await hass.async_block_till_done()
    assert shown() == ("56.0" if expected or not told else "unknown")
    await _close(hass, entry, patches)


@pytest.mark.parametrize("run", ["1", "2"])
async def test_home_assistant_started_while_the_bridge_is_away(hass, monkeypatch, run, entity_registry_enabled_by_default):
    """Only the state the broker kept is there: it counts when the same run comes back, else it stays 15 minutes."""
    state = {"Boiler2Status": STATUS, "OutsideTemp": 7.0, "_silent": {}, "_run": "1"}

    def bus_with_state():
        bus = _FakeMqttBus()
        bus.retained["weishaupt/ka/state"] = json.dumps(state)
        return bus

    monkeypatch.setattr("test_definitions_3_0._FakeMqttBus", bus_with_state)
    entry, bus, patches = await _mqtt(hass, "4.11.0", info_extra={"run": "1"}, state="offline")
    bus.emit("weishaupt/bridge/info", {**json.loads(bus.retained["weishaupt/bridge/info"]), "run": run})
    bus.emit("weishaupt/bridge/state", "online")
    await hass.async_block_till_done()
    assert state_of(hass, entry, f"{KEY}/supplytemp").state == "56.0"
    _pass(hass, PASSIVE_MAX_AGE + 1)
    await hass.async_block_till_done()
    assert state_of(hass, entry, f"{KEY}/supplytemp").state == ("56.0" if run == "1" else "unknown")
    assert state_of(hass, entry, "ka/OutsideTemp/value").state == "7.0"  # asked for by the bridge: not concerned
    await _close(hass, entry, patches)


@pytest.mark.parametrize(("phase", "error", "expected"), [
    ("36", "on", {"phase_number": 36, "fault_code": "F36", "fault": "F36 – System water pressure too low"}),
    (36, "on", {"phase_number": 36, "fault_code": "F36", "fault": "F36 – System water pressure too low"}),
    ("13", "off", {"phase_number": 13}),  # without the error bit it may be a phase that is not in the list
    ("BurnerOff", "on", {}),
    (None, "off", {}),
])
async def test_the_number_in_place_of_the_phase(hass, entity_registry_enabled_by_default, phase, error, expected):
    entry, bus, patches = await _mqtt(hass, "4.11.0")
    entry.runtime_data.boilers = frozenset({"boiler"})
    bus.emit("weishaupt/ka/state", {"Boiler2Status": {**STATUS, "operatingphase": phase, "error": error}})
    await hass.async_block_till_done()
    state = state_of(hass, entry, f"{KEY}/operatingphase")
    assert state.state == ("burner_off" if phase == "BurnerOff" else "unknown")
    assert {k: v for k, v in state.attributes.items() if k in ("phase_number", "fault_code", "fault")} == expected
    # the panel names it with the reading, which it still has when the bridge is offline and the entity is not
    fault = {"code": expected["fault_code"], "text": expected["fault"]} if "fault" in expected else None
    bus.emit("weishaupt/bridge/state", "offline")
    index = next(f.index for f in entry.runtime_data.model.messages[KEY].fields if f.name == "operatingphase")
    assert reading_of(entry.runtime_data, KEY).get("fault") == (fault and {"index": index} | fault)
    await _close(hass, entry, patches)


async def test_two_types_of_boiler_that_disagree_give_no_code(hass, entity_registry_enabled_by_default):
    entry, bus, patches = await _mqtt(hass, "4.11.0")
    model = entry.runtime_data.model
    assert model.boiler_fault_attributes(36, "en", frozenset({"boiler"}))
    assert model.boiler_fault_attributes(36, "en", None) == {}
    assert model.boiler_fault_attributes(36, "en", frozenset({"boiler", "solar"})) == {}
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


async def _wtc_a(hass, state: dict):
    entry, bus, patches = await _mqtt(hass, "4.11.0", ["ga315", "broadcast"])
    bus.emit("weishaupt/ga315/state", state)
    await hass.async_block_till_done()
    attributes = state_of(hass, entry, "ga315/Status/operatingphase").attributes
    await _close(hass, entry, patches)
    return {k: v for k, v in attributes.items() if k in ("phase_number", "fault_code", "fault")}


async def test_a_wtc_a_through_the_bridge(hass, entity_registry_enabled_by_default):
    status = {"status1": 1, "operatingphase": 33, "flame": "on"}
    named = await _wtc_a(hass, {"Status": status, "_phase_fault": {"Status": 33}})
    assert named["phase_number"] == 33 and named["fault_code"] == "W33" and named["fault"].startswith("W33 ")


async def test_a_wtc_a_through_an_older_bridge(hass, entity_registry_enabled_by_default):
    assert await _wtc_a(hass, {"Status": {"status1": 1, "operatingphase": 33}}) == {"phase_number": 33}


async def test_only_a_number_of_11_or_more_with_the_bit_is_a_fault(hass, entity_registry_enabled_by_default):
    entry, bus, patches = await _mqtt(hass, "4.11.0")
    hub = entry.runtime_data
    for key, bit_name, on in ((KEY, "error", "on"), ("ga315/Status", "ukn2_8", "1"), ("ga12/Status", "ukn2_8", "1")):
        message = hub.model.messages[key]

        def values(phase: str, bit: str) -> tuple[str, ...]:
            given = {"operatingphase": phase, bit_name: bit}
            return tuple(given.get(f.name, "0") for f in message.fields)

        assert hub.phase_fault(message, values("33", on)) == 33
        for phase, bit in (("33", "0"), ("19", "off"), ("10", on), ("BurnerOff", on), ("-", on)):
            assert hub.phase_fault(message, values(phase, bit)) is None
    await _close(hass, entry, patches)


async def test_each_boiler_of_a_mixed_cascade_has_its_own_list(hass, entity_registry_enabled_by_default):
    entry, bus, patches = await _mqtt(hass, "4.11.0")
    hub, messages = entry.runtime_data, entry.runtime_data.model.messages
    devices = hub.model.devices
    hub.devices = {name: devices[name] for name in ("gas-boiler-a", "boiler2", "oil-boiler-3")}
    hub.boilers = frozenset({"gas_boiler_a", "boiler", "oil_boiler"})
    assert [hub.boilers_of(messages[f"ka/Boiler{n}Status"]) for n in (1, 2, 3)] == [
        {"gas_boiler_a"}, {"boiler"}, {"oil_boiler"}]
    assert hub.boilers_of(messages["ka/Boiler4Status"]) == hub.boilers  # not identified: all must agree
    assert hub.boilers_of(messages["broadcast/KaStatus"]) == hub.boilers
    assert hub.boilers_of(messages["ga315/Status"]) == {"gas_boiler_a"}
    await _close(hass, entry, patches)
