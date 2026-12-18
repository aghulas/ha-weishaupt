"""Definitions 3.4 (3.4.0 bundled from 2.4.0): the WRSol 2.0 solar controller (file `tem/15..sol.SW2522`,
manufacturer TEM, software 2522; circuit `sol` at 15; device `solar`, type `solar`), seven values read with
`09 00` and nothing written: buffer top and bottom, collector and its maximum (live), partial yield (kWh), total
yield (MWh) and the collector pump hours (counters).

The device and its entities come from the metadata, as every other: the WRSol gets a device "Solar controller
WRSol" with seven sensors, the yields as energy and the pump hours as a duration, the counters `total_increasing`.
No number, select or switch: no value has write conditions. A system manager is at 15 too; the file ebusd loaded
there decides which device is present. The readings are those of the fixtures of the release (`sol-identification`).
Nothing goes to a bus."""
from __future__ import annotations

import json

from homeassistant.components.sensor import SensorDeviceClass, SensorStateClass
from homeassistant.const import UnitOfEnergy, UnitOfTemperature, UnitOfTime
from homeassistant.helpers import entity_registry as er

from custom_components.weishaupt.const import DOMAIN, MODELS
from custom_components.weishaupt.panel import tree
from defs31 import fixture_text
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_3 import _mqtt_entry
from test_oil_boiler import _entities_of
from weishaupt_core.model import Model, loaded_circuits
from weishaupt_core.writes import write_specs

LIVE = ("BufferTopTemp", "BufferBottomTemp", "CollectorTemp", "CollectorMaxTemp")
COUNTERS = ("YieldPartial", "YieldTotal", "CollectorPumpHours")
UNIT = {**dict.fromkeys(LIVE, (UnitOfTemperature.CELSIUS, SensorDeviceClass.TEMPERATURE)),
        "YieldPartial": (UnitOfEnergy.KILO_WATT_HOUR, SensorDeviceClass.ENERGY),
        "YieldTotal": (UnitOfEnergy.MEGA_WATT_HOUR, SensorDeviceClass.ENERGY),
        "CollectorPumpHours": (UnitOfTime.HOURS, SensorDeviceClass.DURATION)}
# what the WRSol showed on its display at the time of the reads, as ebusd decodes them
VALUES = {"BufferTopTemp": 53.5, "BufferBottomTemp": 29.1, "CollectorTemp": 28.9, "CollectorMaxTemp": 54.0,
          "YieldPartial": 7724, "YieldTotal": 107.7, "CollectorPumpHours": 22017}
SOL_LINE = ('address 15: slave #2, scanned "MF=TEM;ID=19146;SW=2522;HW=1112", loaded "tem/15..sol.SW2522.csv"')
# ebusd's `find -f` of the file tem/15..sol.SW2522.csv of the release
SOL_FIND = "\n".join(
    f"r,sol,{name},{name},,15,0900,{ident},value,s,{kind},{divisor},{unit},"
    for name, ident, kind, divisor, unit in (
        ("BufferTopTemp", "8af402", "SIN", "10", "°C"), ("BufferBottomTemp", "8ef402", "SIN", "10", "°C"),
        ("CollectorTemp", "28f502", "SIN", "10", "°C"), ("YieldPartial", "46f502", "UIN", "", "kWh"),
        ("YieldTotal", "4af502", "UIN", "10", "MWh"), ("CollectorPumpHours", "4cf502", "UIN", "", "h"),
        ("CollectorMaxTemp", "96f502", "SIN", "10", "°C")))


def test_the_solar_controller_in_the_bundled_metadata():
    model = Model.load()
    assert model.version in ("3.4.0", "3.5.0")  # 3.5.0 changes nothing of the WRSol
    device = model.devices["solar"]
    assert device.type == "solar" and MODELS["solar"] == "WRSol"
    assert [(c.circuit, c.address, c.file) for c in device.circuits] == [("sol", "15", "15..sol.SW2522")]
    assert device.label["en"] == "Solar controller WRSol" and device.label["fr"] == "Régulation solaire WRSol"
    messages = {m.name: m for m in model.messages.values() if m.circuit == "sol"}
    assert set(messages) == set(VALUES)
    assert {n for n, m in messages.items() if m.kind == "counter"} == set(COUNTERS)
    entities = {d.message.name: d for d in model.value_entities if d.message.circuit == "sol"}
    assert set(entities) == set(VALUES) and {d.platform for d in entities.values()} == {"sensor"}
    assert all(d.enabled_default for d in entities.values())
    assert {d.translation_key for d in entities.values()} == {f"solar_{n.lower()}" for n in VALUES}
    # read only: no write conditions, no write spec even if ebusd loaded a write line
    assert not [m.key for m in messages.values() if m.writable]
    specs, _, _ = write_specs(model, {})
    assert not [key for key in specs if key.startswith("sol/")]


def test_the_file_at_15_decides_between_the_wrsol_and_the_manager():
    model = Model.load()
    loaded = loaded_circuits({"15": ("tem/15..sol.SW2522.csv",)})
    assert loaded == {"15": {"sol"}}
    assert set(model.present_devices({"15"}, loaded)) == {"solar", "system"}
    loaded = loaded_circuits({"15": ("kromschroeder/15.w.ka.csv",)})
    assert "solar" not in model.present_devices({"15"}, loaded)


def _wrsol_at_15(fake) -> None:
    """The simulated ebusd as on an installation with a WRSol at 15 and no system manager: 15 answers as TEM with the
    file of 3.4.0 loaded, nothing answers at 50 (the manager's own circuit), the reads are those of the fixtures."""
    fake.info = "\n".join(SOL_LINE if line.startswith("address 15:") else line for line in fake.info.splitlines())
    fake.remove_address("50")
    fake.definitions["sol"] = SOL_FIND
    fake.definitions["ka"] = fake.definitions["em1"] = "ERR: element not found"
    for name in VALUES:
        fake.reads[f"sol/{name}"] = fixture_text("sol", name)


async def test_the_solar_controller_through_ebusd(hass, fake):
    _wrsol_at_15(fake)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert "solar" in hub.devices and "manager" not in hub.devices
    assert "sol" in hub.circuits and not [m for m in hub.mismatches if m.key.startswith("sol/")]
    device, entities = _entities_of(hass, entry, "solar")
    assert device is not None and device.model == "WRSol" and device.name == "Solar controller WRSol"
    assert {e.domain for e in entities} == {"sensor"} and len(entities) == 7  # nothing to set
    for name, value in VALUES.items():
        state = state_of(hass, entry, f"sol/{name}/value")
        assert state is not None and float(state.state) == value, name
        unit, device_class = UNIT[name]
        assert state.attributes["unit_of_measurement"] == unit, name
        assert state.attributes["device_class"] == device_class, name
        expected = SensorStateClass.TOTAL_INCREASING if name in COUNTERS else SensorStateClass.MEASUREMENT
        assert state.attributes["state_class"] == expected, name
    # the panel shows the device under its one menu, with no write
    (shown,) = [d for d in tree(hass, hub)["devices"] if d["id"] == "solar"]
    assert shown["type"] == "solar" and [menu["id"] for menu in shown["menus"]] == ["info"]
    assert {row["key"].split("/")[1] for row in shown["rows"]} == set(VALUES)
    assert not [row for row in shown["rows"] if row.get("write")]


async def test_the_solar_controller_with_the_bridge(hass):
    """A bridge 0.4.3 on 3.4.0 with the WRSol: a device with seven sensors, no entity to write, its values from
    `sol/state`."""
    circuits = ["ga315", "sol", "em2", "fs1", "fs2", "broadcast"]
    entry, bus, patches = await _mqtt_entry(hass, circuits, version="3.4.0")
    try:
        hub = entry.runtime_data
        assert "solar" in hub.devices and "manager" not in hub.devices
        device, entities = _entities_of(hass, entry, "solar")
        assert device is not None and device.model == "WRSol"
        assert {e.domain for e in entities} == {"sensor"} and len(entities) == 7
        assert not [k for k in hub.not_named if k.startswith("sol/")]
        bus.emit("weishaupt/sol/state", VALUES)
        await hass.async_block_till_done()
        registry = er.async_get(hass)
        for name, value in VALUES.items():
            entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_sol/{name}/value")
            assert entity_id is not None and float(hass.states.get(entity_id).state) == value, name
        (shown,) = [d for d in tree(hass, hub)["devices"] if d["id"] == "solar"]
        assert len(shown["rows"]) == 7
        assert json.dumps(shown)  # the panel's answer is plain JSON
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()


async def test_a_circuit_the_bundled_metadata_does_not_know(hass):
    """A newer bridge listing a circuit the bundled metadata does not know (as 2.3.2 sees `sol`): the entry sets up,
    the panel answers, and nothing is made for the unknown circuit."""
    circuits = ["ga315", "zz9", "em2", "fs1", "fs2", "broadcast"]
    entry, bus, patches = await _mqtt_entry(hass, circuits, version="3.5.0")
    try:
        hub = entry.runtime_data
        before = set(hub.devices)
        bus.emit("weishaupt/zz9/state", {"Unknown": 1.0})
        await hass.async_block_till_done()
        assert set(hub.devices) == before and "solar" not in before
        registry = er.async_get(hass)
        assert not [e for e in er.async_entries_for_config_entry(registry, entry.entry_id) if "zz9" in e.unique_id]
        shown = tree(hass, hub)["devices"]
        assert {d["id"] for d in shown} == before
        assert not [r for d in shown for r in d["rows"] if r["key"].startswith("zz9/")]
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()
