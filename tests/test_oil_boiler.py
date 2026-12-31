"""The oil boiler WTC-OB (device `oil-boiler`, type `oil_boiler`, circuit `ob`, definitions 2.4.0), and the reference
installation (two WTC-GB, a system manager, two heating modules, three room units) with the same metadata. The
metadata, fixtures and checksums are the files of the release weishaupt-2.4.0 (`tests/data/release-2.4.0`); the oil
boiler's readings in the fixtures are a third party's. Nothing goes to a bus."""
from __future__ import annotations

import json
from pathlib import Path
from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.weishaupt.const import (
    BOILER_DEVICE_TYPES,
    CONF_BASE_TOPIC,
    CONF_TRANSPORT,
    CONF_WRITES_ENABLED,
    DOMAIN,
    MODELS,
    TRANSPORT_MQTT,
)
from custom_components.weishaupt.panel import ABSENT
import custom_components.weishaupt as integration
from defs31 import release_of
from ha_common import make_entry, setup
from test_mqtt import _bridge_info, _FakeMqttBus
from weishaupt_core.model import BOILER_ADDRESSES, Model, loaded_circuits

RELEASE = Path(__file__).resolve().parent / "data" / "release-2.4.0"
METADATA = RELEASE / "weishaupt-metadata-2.4.0.json"
REFERENCE = ["bc1", "bc2", "ka", "em1", "em2", "em3", "fs1", "fs2", "fs3", "broadcast"]


@pytest.fixture(scope="module")
def model() -> Model:
    return Model.from_dict(json.loads(METADATA.read_text(encoding="utf-8")))


def recorded() -> dict[str, tuple[str, ...]]:
    """`<circuit>/<message>` -> ebusd's answer, from the fixtures (the first with a first answer byte 0)."""
    out: dict[str, tuple[str, ...]] = {}
    for reading in json.loads((RELEASE / "weishaupt-fixtures-2.4.0.json").read_text(encoding="utf-8"))["readings"]:
        if reading.get("type") != "read" or "text" not in reading:
            continue
        key, values = f"{reading['circuit']}/{reading['message']}", tuple(str(reading["text"]).split(";"))
        if key not in out or (out[key][0] != "0" and values[0] == "0"):
            out[key] = values
    return out


def oil_reading(model: Model):
    """Readings of the oil boiler: the recorded ones, and an empty entry (number 0) for every other entry."""
    found = recorded()

    def reading(key: str) -> tuple[str, ...] | None:
        if key in found:
            return found[key]
        message = model.messages.get(key)
        if message is not None and message.family == "fault_history":
            return tuple("0" if not f.values else f.values[min(f.values, key=int)] for f in message.fields)
        return None
    return reading


# ---- the model ------------------------------------------------------------------------------------------------------

def test_the_loaded_file_tells_the_two_boilers_at_08_apart(model):
    loaded = loaded_circuits({"08": ("kromschroeder/08.w.ob.HW5103.csv",)})
    assert loaded == {"08": {"ob"}}
    assert set(model.present_devices({"08"}, loaded)) == {"oil-boiler", "system"}
    assert set(model.present_devices({"08"}, {"08": {"bc1"}})) == {"boiler1", "system"}
    # nothing loaded at 08 yet: neither boiler is taken (the entry waits for the scan, see test below)
    assert set(model.present_devices({"08"})) == set()
    assert set(model.present_devices({"08", "15"}, {"15": {"ka"}})) == {"manager", "system"}


def test_reference_installation_has_the_devices_it_had(model):
    files = {"08": "08.w.bc1.SW1104", "18": "18.w.bc2.SW1104", "15": "15.w.ka", "50": "50.w.em1", "51": "51.w.em2",
             "52": "52.w.em3", "35": "35.w.fs1", "75": "75.w.fs2", "f5": "f5.w.fs3"}
    loaded = loaded_circuits({a: (f"kromschroeder/{f}.csv",) for a, f in files.items()})
    assert set(model.present_devices(set(files), loaded)) == {
        "boiler1", "boiler2", "manager", "module2", "module3", "room1", "room2", "room3", "system"}


def test_the_oil_boiler_is_named_and_read_only(model):
    device = model.devices["oil-boiler"]
    assert device.type == "oil_boiler" and [c.circuit for c in device.circuits] == ["ob"]
    assert not [d for d in model.setting_entities if d.message.circuit == "ob"]
    assert not [m for m in model.messages.values() if m.circuit == "ob" and m.write is not None]
    names = [d.name for d in model.value_entities if d.message.circuit == "ob"]
    assert names and all(n.get("en") and n.get("fr") for n in names)
    # the fault memory is one entity; its second telegrams are part of it, not members
    group = model.groups["ob/fault_history"]
    assert len(group.members) == 16
    assert model.group_keys(group)[:2] == ("ob/FaultHistoryEntry1", "ob/FaultHistoryEntry1Values")
    assert len(model.group_keys(group)) == 32


def test_oil_boiler_fault_memory(model):
    from weishaupt_core import faults  # noqa: PLC0415 - loaded by conftest
    group = model.groups["ob/fault_history"]
    entries = faults.history(model, oil_reading(model), group, "ob/FaultHistoryPointer")
    assert [(e["slot"], e["code"]) for e in entries] == [(5, "W12")]
    entry = entries[0]
    assert entry["operatingphase"] == "ControlRelease" and entry["load"] == 25.5 and entry["burnerruntime"] == 93
    assert entry["combustionchamberpressure"] == 0.6 and "startssincelastfault" in entry
    assert "label" not in entry  # no list of the WTC-OB's codes in 2.4.0, and not the WTC-GB's
    assert faults.counters(model, oil_reading(model), "ob") == []
    assert faults.texts(model, "ob") == {}


def test_an_unread_second_telegram_leaves_its_values_out(model):
    from weishaupt_core import faults  # noqa: PLC0415
    base = oil_reading(model)
    entries = faults.history(model, lambda k: None if k == "ob/FaultHistoryEntry5Values" else base(k),
                             model.groups["ob/fault_history"], "ob/FaultHistoryPointer")
    assert [(e["slot"], e["code"]) for e in entries] == [(5, "W12")]
    assert "combustionchamberpressure" not in entries[0] and entries[0]["burnerruntime"] == 93


def test_the_pointer_orders_the_sixteen_entries(model):
    from weishaupt_core import faults  # noqa: PLC0415
    base = oil_reading(model)
    more = {"ob/FaultHistoryEntry16": ("0", "57", "fault", "PostPurge", "0", "12"),
            "ob/FaultHistoryPointer": ("0", "16")}
    entries = faults.history(model, lambda k: more.get(k) or base(k), model.groups["ob/fault_history"],
                             "ob/FaultHistoryPointer")
    assert [(e["slot"], e["code"]) for e in entries] == [(16, "F57"), (5, "W12")]


# ---- in Home Assistant, with the bridge Weishaupt2MQTT --------------------------------------------------------------

async def _mqtt_entry(hass, circuits: list[str], writes_enabled: bool = True):

    bus = _FakeMqttBus()
    bus.retained["weishaupt/bridge/state"] = "online"
    info = _bridge_info(circuits)
    info["definitions_version"] = "2.5.1"
    bus.retained["weishaupt/bridge/info"] = json.dumps(info)
    entry = MockConfigEntry(domain=DOMAIN, title="Weishaupt", unique_id="mqtt:weishaupt",
                            data={CONF_TRANSPORT: TRANSPORT_MQTT, CONF_BASE_TOPIC: "weishaupt"},
                            options={CONF_WRITES_ENABLED: writes_enabled}, version=2, minor_version=3)
    entry.add_to_hass(hass)
    patches = (
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_wait_for_mqtt_client", AsyncMock(return_value=True)),
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_subscribe", side_effect=bus.subscribe),
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_publish", side_effect=bus.publish),
    )
    for p in patches:
        p.start()
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry, bus, patches


def _entities_of(hass, entry, device_id: str):
    device = next((d for d in dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
                   if any(i[1].endswith(f"_{device_id}") or i[1] == device_id for i in d.identifiers)), None)
    if device is None:
        return None, []
    return device, er.async_entries_for_device(er.async_get(hass), device.id, include_disabled_entities=True)


async def test_reference_installation_with_the_bridge_has_no_oil_boiler(hass):
    entry, _, patches = await _mqtt_entry(hass, REFERENCE)
    try:
        hub = entry.runtime_data
        assert release_of(hub.model.version) == "4.12.0"  # the bundled metadata
        assert "oil-boiler" not in hub.devices
        assert {"boiler1", "boiler2", "manager", "module2", "module3", "room1", "room2", "room3",
                "system"} == set(hub.devices)
        device, entities = _entities_of(hass, entry, "oil-boiler")
        assert device is None and entities == []
        keys = [e.unique_id for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)]
        assert keys and not [k for k in keys if "_ob/" in k]
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()


async def test_oil_boiler_with_the_bridge(hass):
    entry, bus, patches = await _mqtt_entry(hass, ["ob", "broadcast"])
    try:
        hub = entry.runtime_data
        assert set(hub.devices) == {"oil-boiler", "system"}
        device, entities = _entities_of(hass, entry, "oil-boiler")
        assert device is not None and device.model == "WTC-OB"
        assert entities
        # every entity of the oil boiler has a name (the metadata's labels): none is left out for want of one
        assert not [k for k in hub.not_named if "ob/" in k], hub.not_named
        assert {k.split(".", 1)[0] for k in hub.named_from_metadata if "ob/" in k} <= {"sensor", "binary_sensor"}
        platforms = {e.domain for e in entities}
        assert platforms <= {"sensor", "binary_sensor"}, platforms  # nothing to write to an automat
        bus.emit("weishaupt/ob/state", {"SupplyTemp": 63.0, "ReturnTemp": 37.0,
                                        "FaultCounters12": {"fault": 0, "warning": 34}, "FaultHistoryPointer": 5})
        await hass.async_block_till_done()
        assert hub.reading("ob/SupplyTemp") == ("63.0",)
        assert hub.reading("ob/FaultCounters12") == ("0", "0", "34")
        assert hub.writer is None or "08" in hub.writer.boiler_addresses
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()


def test_the_panel_treats_minus_40_as_no_sensor_on_the_oil_boiler():
    assert ABSENT["oil_boiler"] == ABSENT["boiler"] == -40.0


def test_writer_counts_the_oil_boiler_as_a_boiler():
    # the WTC-A series from 3.1.0, that of software 02.16 from 4.8.0: every type of the metadata at a boiler's address
    assert {"boiler", "oil_boiler", "gas_boiler_a", "gas_boiler_a_early"} == set(BOILER_DEVICE_TYPES)
    assert set(BOILER_DEVICE_TYPES) == {d.type for d in Model.load().devices.values()
                                        if any(c.address in BOILER_ADDRESSES for c in d.circuits)}
    assert MODELS["gas_boiler_a_early"] == MODELS["gas_boiler_a"] == "WTC-A"
    assert MODELS["oil_boiler"] == "WTC-OB"


# ---- the fault memory published by the bridge (`<circuit>/faults`) --------------------------------------------------

def _state(hass, entry, unique: str):
    entity_id = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{unique}")
    assert entity_id is not None, unique
    return hass.states.get(entity_id)


async def test_oil_boiler_fault_memory_from_the_bridge(hass):
    entry, bus, patches = await _mqtt_entry(hass, ["ob", "broadcast"])
    try:
        hub = entry.runtime_data
        bus.emit("weishaupt/ob/state", {"FaultHistoryPointer": 5})
        # what the bridge publishes for the recorded memory (one entry, both telegrams)
        bus.emit("weishaupt/ob/faults", {"circuit": "ob", "counters": [], "history": [
            {"slot": 5, "code": "W12", "number": 12, "operatingphase": "ControlRelease", "load": 25.5,
             "burnerruntime": 93, "combustionchamberpressure": 0.6, "divertervalve": 1, "solenoidvalves": 1,
             "supplytemp": 94, "fluegastemp": 64, "outsidetemp": 15, "dhwtemp": 63, "combustionairtemp": 29,
             "startssincelastfault": 1}]})
        await hass.async_block_till_done()
        assert hub.reading("ob/FaultHistoryEntry5")[1:4] == ("12", "warning", "ControlRelease")
        assert hub.reading("ob/FaultHistoryEntry1")[1] == "0"  # left out by the bridge: empty
        assert hub.reading("ob/FaultHistoryEntry5Values")[1] == "0.6"
        state = _state(hass, entry, "ob/group/fault_history")
        assert state.state == "W12"
        (first,) = state.attributes["entries"]
        assert (first["slot"], first["operatingphase"], first["combustionchamberpressure"]) == (5, "ControlRelease", 0.6)
        assert state.attributes["ordered"] is True
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()


async def test_gas_boiler_fault_memory_from_the_bridge(hass):
    """bc1, with the bundled metadata: before, the companion did not take `<circuit>/faults` and the memory of the
    boilers stayed unknown with the bridge."""
    from test_mqtt import _setup_mqtt_entry
    bus = _FakeMqttBus()
    entry = await _setup_mqtt_entry(hass, bus)  # the fault memory of a boiler is enabled when created
    hub = entry.runtime_data
    bus.emit("weishaupt/bc1/state", {"FaultHistoryPointer": 561})
    bus.emit("weishaupt/bc1/faults", {"circuit": "bc1", "counters": [], "history": [
        {"slot": 6, "code": "W12", "number": 12, "operatingphase": "PostPurge", "load": 44, "pumpspeed": 100,
         "boilertemp": 94, "fluegastemp": 49, "ionisation": 0.0, "returntemp": 40},
        {"slot": 5, "code": "F11", "number": 11, "operatingphase": "BurnerOff", "load": 39, "pumpspeed": 50,
         "boilertemp": 105, "fluegastemp": 66, "ionisation": 0.0, "returntemp": 71}]})
    await hass.async_block_till_done()
    assert hub.reading("bc1/FaultHistorySlot5")[1:3] == ("11", "fault")
    state = _state(hass, entry, "bc1/group/fault_history")
    assert state.state == "W12"
    assert [e["code"] for e in state.attributes["entries"]] == ["W12", "F11"]
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_a_boiler_not_scanned_yet_is_not_taken_for_the_oil_boiler(hass, fake, monkeypatch):
    """ebusd mode, the bundled metadata (3.0.0, with the oil boiler), ebusd lists 08 before it has loaded a file for it (its
    scan of the boiler has not succeeded) and the entry stops waiting: no oil-boiler device is made, which would
    stay in the registry of an installation that has none."""
    fake.info = "\n".join("address 08: slave" if line.startswith("address 08:") else line
                           for line in fake.info.splitlines())
    fake.definitions["bc1"] = ""
    monkeypatch.setattr(integration, "SCAN_WAIT", 0)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert release_of(hub.model.version) == "4.12.0"  # the bundled metadata
    assert "oil-boiler" not in hub.devices and "boiler1" not in hub.devices
    assert "boiler2" in hub.devices
    device, entities = _entities_of(hass, entry, "oil-boiler")
    assert device is None and entities == []
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_reference_installation_through_ebusd_has_no_oil_boiler(hass, fake):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert release_of(hub.model.version) == "4.12.0"  # the bundled metadata
    assert "oil-boiler" not in hub.devices and "boiler1" in hub.devices
    keys = [e.unique_id for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)]
    assert keys and not [k for k in keys if "_ob/" in k]
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_oil_boiler_topics_on_a_gas_installation_are_ignored(hass):
    """The bundled metadata (3.0.0) has `ob`; a bridge on a gas installation does not read it. What would appear
    under `ob` there (a stray message) makes no device and no entity, and raises no error."""
    from test_mqtt import _setup_mqtt_entry
    bus = _FakeMqttBus()
    entry = await _setup_mqtt_entry(hass, bus)
    hub = entry.runtime_data
    assert "ob" in {c.circuit for d in hub.model.devices.values() for c in d.circuits}
    assert "oil-boiler" not in hub.devices
    bus.emit("weishaupt/ob/faults", {"circuit": "ob", "counters": [], "history": [
        {"slot": 5, "code": "W12", "number": 12, "operatingphase": "ControlRelease"}]})
    bus.emit("weishaupt/ob/state", {"SupplyTemp": 63.0})
    await hass.async_block_till_done()
    assert "oil-boiler" not in hub.devices
    assert not [e for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
                if "_ob/" in e.unique_id]
    assert not [d for d in dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
                if d.model == "WTC-OB"]
    assert await hass.config_entries.async_unload(entry.entry_id)
