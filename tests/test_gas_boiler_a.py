"""The gas boilers of the WTC-A series (definitions 3.1.0, device type `gas_boiler_a`): a single boiler whose automat
answers with software 12.00 or 03.15 gets the file `08.w.ga12.SW1200` or `08.w.ga315.SW0315` in ebusd, one device
with two circuits at 08 of which ebusd loads one. Its status broadcast is then `ga12/Status` (`ga315/Status`) and
`KaStatus` stays empty: its entities move to the boiler, as those of `ka/Status` did in 2.0.0, except byte 6.

The metadata is the release candidate 3.1.0 rc3's and ebusd's definitions come from its files (`defs31.py`); the
status read is the first broadcast of a WTC 45-A of its fixtures."""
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
from defs31 import VERSION, ebusd_on_3_1, fixture_text, metadata_3_1, write_beside
from ha_common import make_entry, settled, setup, state_of

# 01 06 7f 42 1a 4c ff ff 00 09 de 0a 1f: a WTC 45-A, burner on minimum load, no flue gas sensor, no tank
STATUS_45A = fixture_text("ga12", "Status")
FILES = {"ga12": ("kromschroeder/08.w.ga12.SW1200.csv", "SW=1200;HW=0302"),
         "ga315": ("kromschroeder/08.w.ga315.SW0315.csv", "SW=0315;HW=0301")}
OTHER_SLAVES = ("15", "18", "35", "50", "51", "52", "75", "f5")  # of the golden installation: a manager and more


def _single_gas_boiler_a(fake, circuit: str) -> None:
    """The simulated ebusd as on a single gas boiler WTC-A: only 08 answers, with the file of `circuit` loaded."""
    for address in OTHER_SLAVES:
        fake.remove_address(address)
    path, versions = FILES[circuit]
    fake.info = "\n".join(
        f'address 08: slave #11, scanned "MF=Kromschroeder;ID=W;{versions}", loaded "{path}"'
        if line.startswith("address 08:") else line for line in fake.info.splitlines())
    ebusd_on_3_1(fake)
    fake.reads[f"{circuit}/Status"] = STATUS_45A


def _device(hass, entry, device_id: str):
    return next((d for d in dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
                 if (DOMAIN, f"{entry.entry_id}_{device_id}") in d.identifiers), None)


def _uid(entry, key: str) -> str:
    return f"{entry.entry_id}_{key}"


def test_the_metadata_with_the_automats_loads():
    """Two circuits of one device repeat each other's names: allowed, since ebusd loads one of them. The fields
    keep their own names (`Flame`, not `Boiler status – Flame`)."""
    data = metadata_3_1()
    model = Model.from_dict(data)
    device = model.devices["gas-boiler-a"]
    assert device.type == "gas_boiler_a" and [c.circuit for c in device.circuits] == ["ga12", "ga315"]
    names = {d.key: d.name["en"] for d in model.value_entities if d.message.device == "gas-boiler-a"}
    label = {f["name"]: f["label"]["en"] for f in data["messages"]["ga12/Status"]["fields"] if "label" in f}
    assert names["ga12/Status/flame"] == names["ga315/Status/flame"] == label["flame"]
    assert names["ga12/Status/storagetemp"] == label["storagetemp"]
    keys = {d.key: d.translation_key for d in model.value_entities if d.message.device == "gas-boiler-a"}
    assert keys["ga12/Status/flame"] == keys["ga315/Status/flame"] == "gas_boiler_a_status_flame"
    moved = {d.key: d.moved_from for d in model.value_entities if d.message.key == "ga12/Status"}
    assert moved["ga12/Status/burnerrunning"] == "broadcast/KaStatus/circpump"
    assert moved["ga12/Status/flame"] == "broadcast/KaStatus/flame"


async def test_single_gas_boiler_a_with_its_own_file(hass, fake, entity_registry_enabled_by_default):
    write_beside(hass, metadata_3_1())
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
    assert device is not None and device.model == "WTC-A"
    assert device.name == metadata_3_1()["devices"]["gas-boiler-a"]["label"]["en"]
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
    write_beside(hass, metadata_3_1())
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
    write_beside(hass, metadata_3_1())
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

    write_beside(hass, metadata_3_1())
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


def _under_a_manager(fake) -> None:
    """A system manager at 15 and a WTC-A 12.00 at 08: ebusd loads `08.w.ga12.SW1200` first, then refuses
    `ka/Status`, the last line of `15.w.ka` from 3.1.0 (`duplicate entry`); every other message of `ka` loads."""
    for address in OTHER_SLAVES:
        if address != "15":
            fake.remove_address(address)
    path, versions = FILES["ga12"]
    fake.info = "\n".join(
        f'address 08: slave #11, scanned "MF=Kromschroeder;ID=W;{versions}", loaded "{path}"'
        if line.startswith("address 08:") else line for line in fake.info.splitlines())
    ebusd_on_3_1(fake)
    fake.definitions["ka"] = "\n".join(line for line in fake.definitions["ka"].splitlines()
                                       if not line.startswith("u,ka,Status,"))
    fake.reads["ga12/Status"] = STATUS_45A


async def test_under_a_system_manager_the_status_is_not_established(hass, fake):
    """Companion contract, "Who decodes the status broadcast from f1": with a system manager, the broadcast
    `ga12/Status` decodes is the manager's, with the boiler's meaning. Neither status is read, `ka/Status` not
    loaded is no mismatch, `KaStatus` stays empty, and a repair says the combination is not established."""
    _under_a_manager(fake)
    write_beside(hass, metadata_3_1())
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert {"gas-boiler-a", "manager"} <= set(hub.devices)
    assert hub.not_established == ["ga12/Status", "ka/Status"]
    assert hub.mismatches == [] and hub.scan_incomplete == []
    assert not {"ga12/Status", "ka/Status", "broadcast/KaStatus"} & hub.usable
    assert {"ka/Boiler1Status", "ka/BlockingTime", "ga12/InstallerParameters"} <= hub.usable  # the rest is read
    registry = er.async_get(hass)
    assert not [e for e in er.async_entries_for_config_entry(registry, entry.entry_id)
                if "/Status/" in e.unique_id and e.unique_id.split("_", 1)[1].split("/")[0] in ("ga12", "ka")]
    issues = [i for i in ir.async_get(hass).issues.values() if i.domain == DOMAIN]
    (issue,) = [i for i in issues if i.translation_key == "status_not_established"]
    assert issue.translation_placeholders == {"messages": "ga12/Status"}
    assert not [i for i in issues if i.translation_key == "definitions_mismatch"]
    from custom_components.weishaupt.panel import _not_usable
    reasons = {item["key"]: item["reason"] for item in _not_usable(hub)}
    assert reasons["ga12/Status"] == reasons["ka/Status"] == "not_established"
    assert reasons["broadcast/KaStatus"] == "superseded"


async def test_without_a_manager_the_status_is_the_boilers(hass, fake):
    """The single WTC-A: nothing is withheld, and no repair."""
    _single_gas_boiler_a(fake, "ga12")
    write_beside(hass, metadata_3_1())
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    assert entry.runtime_data.not_established == [] and "ga12/Status" in entry.runtime_data.usable
    assert not [i for i in ir.async_get(hass).issues.values() if i.domain == DOMAIN
                and i.translation_key == "status_not_established"]


async def test_mqtt_under_a_system_manager(hass):
    """A bridge that reads `ka` and `ga12`: the same rule, the bridge's ebusd decodes the broadcast the same way."""
    from test_mqtt import _FakeMqttBus, _bridge_info

    write_beside(hass, metadata_3_1())
    bus = _FakeMqttBus()
    bus.retained["weishaupt/bridge/state"] = "online"
    info = _bridge_info(["ka", "ga12", "broadcast"])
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
        assert {"gas-boiler-a", "manager"} <= set(hub.devices)
        assert hub.not_established == ["ga12/Status", "ka/Status"]
        assert not {"ga12/Status", "ka/Status", "broadcast/KaStatus"} & hub.usable
        assert [i for i in ir.async_get(hass).issues.values() if i.domain == DOMAIN
                and i.translation_key == "status_not_established"]
        assert await hass.config_entries.async_unload(entry.entry_id)
