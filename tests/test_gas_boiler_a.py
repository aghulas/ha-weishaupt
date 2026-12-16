"""The gas boilers of the WTC-A series (definitions 3.1.0, device type `gas_boiler_a`): a single boiler whose automat
answers with software 12.00 or 03.15 gets the file `08.w.ga12.SW1200` or `08.w.ga315.SW0315` in ebusd, one device
with two circuits at 08 of which ebusd loads one. Its status broadcast is then `ga12/Status` (`ga315/Status`) and
`KaStatus` stays empty: its entities move to the boiler, as those of `ka/Status` did in 2.0.0, except byte 6.

The metadata and ebusd's definitions are derived from the fork branch defs31-automats (`tests/data/defs31-automats.json`,
see `defs31.py`); the status read is the first broadcast of a WTC 45-A of the definitions' fixtures."""
from __future__ import annotations

import json
from unittest.mock import AsyncMock, patch

from homeassistant.const import STATE_UNKNOWN
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.weishaupt.const import (CONF_BASE_TOPIC, CONF_TRANSPORT, CONF_WRITES_ENABLED, DOMAIN,
                                               TRANSPORT_MQTT)
from custom_components.weishaupt.model import Model
from custom_components.weishaupt.panel import tree
from defs31 import DATA, VERSION, ebusd_on_3_1, metadata_3_1, write_beside
from ha_common import make_entry, settled, setup, state_of

AUTOMATS = json.loads((DATA / "defs31-automats.json").read_text())
# 01 06 7f 42 1a 4c ff ff 00 09 de 0a 1f: a WTC 45-A, burner on minimum load, no flue gas sensor, no tank
STATUS_45A = "1;BurnerInOperation;1;1;1;on;on;on;on;0;0;1;0;0;0;0;on;0;26;38.0;-;-;9.000;10.867;31"
FILES = {"ga12": ("wolf/08.w.ga12.SW1200.csv", "SW=1200;HW=0302"),
         "ga315": ("wolf/08.w.ga315.SW0315.csv", "SW=0315;HW=0301")}
OTHER_SLAVES = ("15", "18", "35", "50", "51", "52", "75", "f5")  # of the golden installation: a manager and more


def _single_gas_boiler_a(fake, circuit: str) -> None:
    """The simulated ebusd as on a single gas boiler WTC-A: only 08 answers, with the file of `circuit` loaded."""
    for address in OTHER_SLAVES:
        fake.remove_address(address)
    path, versions = FILES[circuit]
    fake.info = "\n".join(
        f'address 08: slave #11, scanned "MF=Kromschroeder;ID=W;{versions}", loaded "{path}"'
        if line.startswith("address 08:") else line for line in fake.info.splitlines())
    for name, text in AUTOMATS["ebusd"].items():
        fake.definitions[name] = text
    ebusd_on_3_1(fake)
    for name in AUTOMATS["ebusd"]:
        fake.definitions[name] = fake.definitions[name].replace(
            "fluegastemp,m,UCH,,°C,flue gas temperature", "storagetemp,m,D1C,,°C,storage tank temperature")
    fake.reads[f"{circuit}/Status"] = STATUS_45A


def _device(hass, entry, device_id: str):
    return next((d for d in dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
                 if (DOMAIN, f"{entry.entry_id}_{device_id}") in d.identifiers), None)


def _uid(entry, key: str) -> str:
    return f"{entry.entry_id}_{key}"


def test_the_metadata_with_the_automats_loads():
    """Two circuits of one device repeat each other's names: allowed, since ebusd loads one of them. The fields
    keep their own names (`Flame`, not `Boiler status – Flame`)."""
    model = Model.from_dict(metadata_3_1(automats=True))
    device = model.devices["gas-boiler-a"]
    assert device.type == "gas_boiler_a" and [c.circuit for c in device.circuits] == ["ga12", "ga315"]
    names = {d.key: d.name["en"] for d in model.value_entities if d.message.device == "gas-boiler-a"}
    assert names["ga12/Status/flame"] == names["ga315/Status/flame"] == "Flame"
    assert names["ga12/Status/storagetemp"] == "Storage tank temperature"
    keys = {d.key: d.translation_key for d in model.value_entities if d.message.device == "gas-boiler-a"}
    assert keys["ga12/Status/flame"] == keys["ga315/Status/flame"] == "gas_boiler_a_status_flame"
    moved = {d.key: d.moved_from for d in model.value_entities if d.message.key == "ga12/Status"}
    assert moved["ga12/Status/burnerrunning"] == "broadcast/KaStatus/circpump"
    assert moved["ga12/Status/flame"] == "broadcast/KaStatus/flame"


async def test_single_gas_boiler_a_with_its_own_file(hass, fake, entity_registry_enabled_by_default):
    write_beside(hass, metadata_3_1(automats=True))
    _single_gas_boiler_a(fake, "ga12")
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert hub.model.version == VERSION
    assert set(hub.devices) == {"gas-boiler-a", "system"}
    # the circuit ebusd did not load is neither compared nor waited for
    assert "ga12" in hub.circuits and "ga315" not in hub.circuits
    assert not hub.mismatches and not hub.scan_incomplete
    assert "ga12/Status" in hub.usable and "broadcast/KaStatus" not in hub.usable
    assert ir.async_get(hass).async_get_issue(DOMAIN, f"definitions_mismatch_{entry.entry_id}") is None
    device = _device(hass, entry, "gas-boiler-a")
    assert device is not None and device.model == "WTC-A" and device.name == "Gas boiler WTC-A"
    assert state_of(hass, entry, "ga12/Status/operatingphase").state == "burner_in_operation"
    assert state_of(hass, entry, "ga12/Status/flame", "binary_sensor").state == "on"
    assert state_of(hass, entry, "ga12/Status/burnerrunning", "binary_sensor").state == "on"
    assert float(state_of(hass, entry, "ga12/Status/supplytemp").state) == 38.0
    assert float(state_of(hass, entry, "ga12/Status/outsidetemp").state) == 9.0
    assert state_of(hass, entry, "ga12/Status/storagetemp").state == STATE_UNKNOWN  # 0xff
    assert state_of(hass, entry, "ga12/Status/dhwtemp").state == STATE_UNKNOWN
    registry = er.async_get(hass)
    entity = registry.async_get(state_of(hass, entry, "ga12/Status/flame", "binary_sensor").entity_id)
    assert entity.device_id == device.id
    for key in ("ga315/Status/flame", "broadcast/KaStatus/flame"):
        assert registry.async_get_entity_id("binary_sensor", DOMAIN, _uid(entry, key)) is None
    # the panel shows the boiler's rows of the loaded file only, under the menus of its type
    (shown,) = [d for d in tree(hass, hub)["devices"] if d["id"] == "gas-boiler-a"]
    assert {row["key"].split("/")[0] for row in shown["rows"]} == {"ga12"}
    assert [menu["id"] for menu in shown["menus"]] == ["info", "specialist"]


async def test_storage_tank_of_the_gas_boiler_a_created_disabled(hass, fake):
    write_beside(hass, metadata_3_1(automats=True))
    _single_gas_boiler_a(fake, "ga315")
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert "ga315" in hub.circuits and "ga12" not in hub.circuits and not hub.mismatches
    registry = er.async_get(hass)
    tank = registry.async_get_entity_id("sensor", DOMAIN, _uid(entry, "ga315/Status/storagetemp"))
    assert tank is not None
    assert registry.async_get(tank).disabled_by is er.RegistryEntryDisabler.INTEGRATION
    flame = registry.async_get_entity_id("binary_sensor", DOMAIN, _uid(entry, "ga315/Status/flame"))
    assert registry.async_get(flame).disabled_by is None


async def test_kastatus_entities_move_to_the_boiler(hass, fake):
    """An installation of a single WTC-A boiler set up before 3.1 (its status was `KaStatus`, on the Installation
    device): flame and the other bits keep their entity ids on the boiler; `circpump` becomes `burnerrunning`; the
    flue gas byte and the bits the boiler's status does not have are retired."""
    write_beside(hass, metadata_3_1(automats=True))
    _single_gas_boiler_a(fake, "ga12")
    entry = make_entry(hass, fake)
    registry = er.async_get(hass)

    def add(platform: str, field: str) -> str:
        return registry.async_get_or_create(platform, DOMAIN, _uid(entry, f"broadcast/KaStatus/{field}"),
                                            config_entry=entry).entity_id

    flame, circpump = add("binary_sensor", "flame"), add("binary_sensor", "circpump")
    supply, fluegas, error = add("sensor", "supplytemp"), add("sensor", "fluegastemp"), add("binary_sensor", "error")
    await setup(hass, entry)
    assert registry.async_get(flame).unique_id == _uid(entry, "ga12/Status/flame")
    assert registry.async_get(circpump).unique_id == _uid(entry, "ga12/Status/burnerrunning")
    assert registry.async_get(supply).unique_id == _uid(entry, "ga12/Status/supplytemp")
    assert registry.async_get(fluegas) is None and registry.async_get(error) is None
    assert registry.async_get_entity_id("sensor", DOMAIN, _uid(entry, "ga12/Status/storagetemp")) not in (fluegas,)
    assert ir.async_get(hass).async_get_issue(DOMAIN, f"stale_entities_{entry.entry_id}") is None


async def test_an_unknown_device_type_does_not_break_set_up(hass, fake, entity_registry_enabled_by_default):
    """A later release may add a device type this version does not know: the device is shown with no model and no
    type-specific handling; nothing is refused."""
    data = metadata_3_1()
    data["definitions"]["version"] = "3.9.0"
    data["devices"]["boiler1"].update(type="heat_pump_z", label={"en": "Heat pump Z", "fr": "Pompe à chaleur Z"})
    write_beside(hass, data)
    ebusd_on_3_1(fake)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert not hub.metadata_refused, hub.metadata_refused
    assert hub.model.version == "3.9.0" and "boiler1" in hub.devices
    created = _device(hass, entry, "boiler1")
    assert created is not None and created.model is None  # its name: the shipped translation of its id
    state = state_of(hass, entry, "bc1/SupplyTemp/value")
    assert state is not None and float(state.state) > 0
    (shown,) = [d for d in tree(hass, hub)["devices"] if d["id"] == "boiler1"]
    assert shown["type"] == "heat_pump_z" and shown["rows"] and shown["menus"] == []


async def test_mqtt_gas_boiler_a(hass):
    """A bridge on 3.1 that reads `ga12`: the boiler is found at 08, its status comes under the metadata's names."""
    from test_mqtt import _FakeMqttBus, _bridge_info

    write_beside(hass, metadata_3_1(automats=True))
    bus = _FakeMqttBus()
    bus.retained["weishaupt/bridge/state"] = "online"
    info = _bridge_info(["ga12", "broadcast"])
    info["definitions_version"] = VERSION
    bus.retained["weishaupt/bridge/info"] = json.dumps(info)
    entry = MockConfigEntry(domain=DOMAIN, title="Weishaupt", unique_id="mqtt:weishaupt",
                            data={CONF_TRANSPORT: TRANSPORT_MQTT, CONF_BASE_TOPIC: "weishaupt"},
                            options={CONF_WRITES_ENABLED: False}, version=2, minor_version=3)
    entry.add_to_hass(hass)
    with (
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_wait_for_mqtt_client", AsyncMock(return_value=True)),
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_subscribe", side_effect=bus.subscribe),
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_publish", side_effect=bus.publish),
    ):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        hub = entry.runtime_data
        assert set(hub.devices) == {"gas-boiler-a", "system"}
        assert "ga12/Status" in hub.usable and "ga315/Status" not in hub.usable
        assert "broadcast/KaStatus" not in hub.usable
        bus.emit("weishaupt/ga12/state", {"Status": {
            "status1": 1, "operatingphase": "BurnerInOperation", "flame": "on", "burnerrunning": "on", "load": 26,
            "supplytemp": 38.0, "storagetemp": None, "dhwtemp": None, "outsidetemp": 9.0}})
        await hass.async_block_till_done()
        assert float(state_of(hass, entry, "ga12/Status/supplytemp").state) == 38.0
        assert state_of(hass, entry, "ga12/Status/flame", "binary_sensor").state == "on"
        assert state_of(hass, entry, "ga12/Status/dhwtemp").state == STATE_UNKNOWN
        assert await hass.config_entries.async_unload(entry.entry_id)
