"""Ready for the definitions 5.0.0, which are not released: their metadata, and what ebusd lists and answers with them, are
made here from the bundled release (4.x) with the changes planned.

- `Status` of the WTC-A 12.00 and 03.15 (`ga12`, `ga315`): `burnerrunning` becomes `burnerheating`, `ukn2_8` becomes
  `error`, a list of values. `PowerDemand`: `ukn2` becomes `action`, a list of values. Each names the field it was
  (`renamed_from`).
- `HcMode` of the heating modules gets `dhwsettemp` before `opmode`: every later value moves by one place.

The entity of `burnerrunning` keeps its entity id, its history and what the user set, over ebusd and over the bridge,
whichever of the two sides is updated first, and for an installation that comes from 2.x. `HcMode` is read only while both
sides have the same fields. Nothing goes to a bus."""
from __future__ import annotations

import copy
import json
import shutil
from pathlib import Path
from unittest.mock import patch

import pytest
from homeassistant.const import STATE_UNAVAILABLE
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.model import Model
from defs31 import metadata_3_1, write_beside
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_0 import _close, _mqtt
from test_gas_boiler_a import _single_gas_boiler_a

V5 = "5.0.0-rc.1"
OLD = metadata_3_1()  # the bundled release
V4 = OLD["definitions"]["version"]
ACTIONS = {"3": "CirculationOff", "4": "CirculationOn", "5": "HeatingOff", "6": "HeatingOn"}
OFF_ON = {"0": "off", "1": "on"}
WTC_A = ("ga12", "ga315")
MODULES = {"em1/HcMode", "em2/HcMode", "em3/HcMode"}  # of the golden installation
RENAMED = {("Status", "burnerrunning"): "burnerheating", ("Status", "ukn2_8"): "error", ("PowerDemand", "ukn2"): "action"}


def _changed(key: str) -> bool:
    circuit, name = key.split("/")
    return name in ("PowerDemand", "HcMode") or name == "Status" and circuit in WTC_A


def definitions_5(shown: bool = False) -> dict:
    """The metadata planned for 5.0.0. `shown`: what may stay hidden (`action`, `error`, `dhwsettemp`) is public."""
    data = copy.deepcopy(OLD)
    data["definitions"]["version"] = V5

    def become(fields: list[dict], old: str, new: str, values: dict[str, str], label: str) -> None:
        (fld,) = (f for f in fields if f["name"] == old)
        fld.update(name=new, renamed_from=old, values=dict(values), label={"en": label, "fr": label},
                   value_labels={raw: {"en": name, "fr": name} for raw, name in values.items()})
        if shown and fld.pop("skip", False):
            fld["kind"] = "state"

    for key, message in data["messages"].items():
        if not _changed(key):
            continue
        fields = message["fields"]
        if message["name"] == "PowerDemand":
            become(fields, "ukn2", "action", ACTIONS, "Action")
        elif message["name"] == "Status":
            become(fields, "ukn2_8", "error", OFF_ON, "Error")
            become(fields, "burnerrunning", "burnerheating", OFF_ON, "Burner on for heating")
        else:
            at = [f["name"] for f in fields].index("opmode")
            fields.insert(at, {"name": "dhwsettemp", "type": "D1C", "unit": "°C", "kind": "live",
                               "label": {"en": "Hot water setpoint", "fr": "Consigne ECS"}, "skip": not shown})
    return data


def _metadata(hass, version: str, shown: bool = False) -> None:
    """The metadata in use from the next set-up on: the bundled one, or 5.0.0 beside the configuration."""
    shutil.rmtree(Path(hass.config.path("weishaupt")), ignore_errors=True)
    if version == V5:
        write_beside(hass, definitions_5(shown))


class Bus:
    """The simulated ebusd, on the definitions 4.x or 5.0.0."""

    CSV = {"Status": ((",ukn2_8,m,BI7,,,", ",error,m,BI7,0=off;1=on,,"), (",burnerrunning,", ",burnerheating,")),
           "PowerDemand": ((",ukn2,m,UCH,,,", ",action,m,UCH," + ";".join(f"{r}={n}" for r, n in ACTIONS.items()) + ",,"),),
           "HcMode": ((",ign2,m,IGN:1,,,,", ",dhwsettemp,m,D1C,,°C,hot water setpoint,"),)}

    def __init__(self, fake) -> None:
        self.fake, self.definitions, self.reads = fake, dict(fake.definitions), dict(fake.reads)

    def on(self, version: str) -> None:
        self.fake.definitions, self.fake.reads = dict(self.definitions), dict(self.reads)
        if version != V5:
            return
        for key, message in OLD["messages"].items():
            circuit, name = key.split("/")
            if not _changed(key) or f",{name}," not in self.definitions.get(circuit, ""):
                continue
            for old, new in self.CSV[name]:
                before = self.fake.definitions[circuit]
                self.fake.edit_message(key, old, new)
                assert self.fake.definitions[circuit] != before, (key, old)
            if key not in self.reads:
                continue
            values, names = self.reads[key].split(";"), [f["name"] for f in message["fields"]]
            assert len(values) == len(names), key
            if name == "HcMode":
                values.insert(names.index("opmode"), "50.0")
            elif name == "PowerDemand":
                values[names.index("ukn2")] = ACTIONS.get(values[names.index("ukn2")], values[names.index("ukn2")])
            else:
                values[names.index("ukn2_8")] = OFF_ON[values[names.index("ukn2_8")]]
            self.fake.reads[key] = ";".join(values)


def _issue(hass, entry):
    return ir.async_get(hass).async_get_issue(DOMAIN, f"definitions_mismatch_{entry.entry_id}")


def _burner(hass, entry) -> list[er.RegistryEntry]:
    """Every entity of the bit, under whatever name."""
    return [e for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
            if e.unique_id.endswith(("/burnerrunning", "/burnerheating", "/circpump"))]


def _customise(hass, entity_id: str) -> str:
    """What a user sets on an entity; its entity id now."""
    er.async_get(hass).async_update_entity(entity_id, name="My burner", icon="mdi:fire", labels={"mine"},
                                           new_entity_id="binary_sensor.my_burner")
    return "binary_sensor.my_burner"


def _same(hass, entry, circuit: str, version: str) -> None:
    """The one entity of the bit is still the one the user set up, under the unique id of `version`, with its value."""
    (item,) = _burner(hass, entry)
    field = "burnerheating" if version == V5 else "burnerrunning"
    assert item.unique_id == f"{entry.entry_id}_{circuit}/Status/{field}"
    assert (item.entity_id, item.name, item.icon, item.labels, item.disabled_by) == (
        "binary_sensor.my_burner", "My burner", "mdi:fire", {"mine"}, None)
    assert hass.states.get(item.entity_id).state == "on"


# the steps of an update, (metadata, ebusd or bridge): either side first; and the metadata file taken away again
ORDERS = {
    "integration first": [(V4, V4), (V5, V4), (V5, V5)],
    "definitions first": [(V4, V4), (V4, V5), (V5, V5)],
    "both, and the metadata back": [(V4, V4), (V5, V5), (V4, V5), (V4, V4)],
}


# ---- the metadata ---------------------------------------------------------------------------------------------------

def test_the_planned_metadata_and_what_its_names_follow():
    model = Model.from_dict(definitions_5(shown=True))
    entities = {d.key: d for d in model.value_entities}
    for circuit in WTC_A:
        burner, error = entities[f"{circuit}/Status/burnerheating"], entities[f"{circuit}/Status/error"]
        assert burner.platform == "binary_sensor" and burner.enabled_default and burner.later_key is None
        assert burner.former_key == f"{circuit}/Status/burnerrunning"
        assert (burner.moved_from, error.moved_from) == ("broadcast/KaStatus/circpump", "broadcast/KaStatus/error")
    assert not entities["em1/HcMode/dhwsettemp"].enabled_default
    # with the bundled metadata nothing moves but the one field with a later name
    later = {d.key: d.later_key for d in Model.load().value_entities if d.later_key}
    assert later == {f"{c}/Status/burnerrunning": f"{c}/Status/burnerheating" for c in WTC_A}


# ---- over ebusd -----------------------------------------------------------------------------------------------------

@pytest.mark.parametrize("shown", [False, True], ids=["hidden", "shown"])
@pytest.mark.parametrize("order", ORDERS)
@pytest.mark.parametrize("circuit", WTC_A)
async def test_the_burner_keeps_its_entity_through_ebusd(hass, fake, circuit, order, shown):
    _single_gas_boiler_a(fake, circuit)
    bus, entry = Bus(fake), make_entry(hass, fake)
    for step, (metadata, ebusd) in enumerate(ORDERS[order]):
        _metadata(hass, metadata, shown)
        bus.on(ebusd)
        if step:
            assert await hass.config_entries.async_reload(entry.entry_id)
            await hass.async_block_till_done()
        else:
            await setup(hass, entry)
            _customise(hass, _burner(hass, entry)[0].entity_id)
        hub = entry.runtime_data
        await settled(hass, entry)
        assert hub.model.version == metadata and not hub.metadata_refused
        assert hub.mismatches == [] and _issue(hass, entry) is None and f"{circuit}/Status" in hub.usable
        _same(hass, entry, circuit, metadata)
        assert float(state_of(hass, entry, f"{circuit}/Status/supplytemp").state) == 38.0
        if shown and metadata == V5:  # an ebusd on 4.x prints the bit as a number
            assert state_of(hass, entry, f"{circuit}/Status/error", "binary_sensor").state == "off"


@pytest.mark.parametrize("ebusd", [V4, V5])
@pytest.mark.parametrize("metadata", [V4, V5])
async def test_from_2_x_through_ebusd(hass, fake, metadata, ebusd):
    """The status of a single WTC-A was `KaStatus` before 3.1: `circpump` is the burner's bit."""
    _single_gas_boiler_a(fake, "ga12")
    Bus(fake).on(ebusd)
    _metadata(hass, metadata, shown=True)
    entry = make_entry(hass, fake)
    registry = er.async_get(hass)
    old = {field: registry.async_get_or_create("binary_sensor", DOMAIN, f"{entry.entry_id}_broadcast/KaStatus/{field}",
                                               config_entry=entry).entity_id for field in ("circpump", "error", "flame")}
    _customise(hass, old["circpump"])
    await setup(hass, entry)
    await settled(hass, entry)
    _same(hass, entry, "ga12", metadata)
    assert registry.async_get(old["flame"]).unique_id.endswith("_ga12/Status/flame")
    if metadata == V5:
        assert registry.async_get(old["error"]).unique_id.endswith("_ga12/Status/error")
    else:  # as before: hidden there
        assert registry.async_get(old["error"]) is None


@pytest.mark.parametrize("bit,number,fault", [("1", "33", 33), ("0", "19", None)])
@pytest.mark.parametrize("ebusd", [V4, V5])
@pytest.mark.parametrize("metadata", [V4, V5])
async def test_the_fault_of_a_wtc_a_through_ebusd(hass, fake, metadata, ebusd, bit, number, fault):
    _single_gas_boiler_a(fake, "ga12")
    names = [f["name"] for f in OLD["messages"]["ga12/Status"]["fields"]]
    values = fake.reads["ga12/Status"].split(";")
    values[names.index("operatingphase")], values[names.index("ukn2_8")] = number, bit
    fake.reads["ga12/Status"] = ";".join(values)
    Bus(fake).on(ebusd)
    _metadata(hass, metadata)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert hub.phase_fault(hub.model.messages["ga12/Status"], hub.reading("ga12/Status")) == fault


@pytest.mark.parametrize("shown", [False, True], ids=["hidden", "shown"])
@pytest.mark.parametrize("ebusd", [V4, V5])
@pytest.mark.parametrize("metadata", [V4, V5])
async def test_the_whole_installation_through_ebusd(hass, fake, metadata, ebusd, shown, entity_registry_enabled_by_default):
    """With both sides on one release every value is that of today, and nothing is named. With one side on 5.0.0 only,
    `HcMode` of the modules is not read, and named; its entities stay in the registry."""
    names = [f["name"] for f in OLD["messages"]["bc1/PowerDemand"]["fields"]]
    demand = ["0"] * len(names)
    demand[names.index("ukn2")], demand[names.index("heatdemandtemp")] = "6", "45.50"
    fake.reads["bc1/PowerDemand"] = ";".join(demand)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    before = {e.unique_id: (e.entity_id, hass.states.get(e.entity_id).state)
              for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
              if "Datetime" not in e.unique_id}
    assert sum(1 for uid in before if "/HcMode/" in uid) > 20

    Bus(fake).on(ebusd)
    _metadata(hass, metadata, shown)
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await settled(hass, entry)
    hub = entry.runtime_data
    left_out = set() if metadata == ebusd else MODULES
    assert {m.key for m in hub.mismatches} == left_out and {m.reason for m in hub.mismatches} <= {"differs"}
    assert not left_out & hub.usable and "bc1/PowerDemand" in hub.usable
    issue = _issue(hass, entry)
    assert (issue is None) == (not left_out)
    if issue is not None:
        assert issue.translation_key == "definitions_mismatch" and issue.translation_placeholders["different"] == "3"
    registry = er.async_get(hass)
    for uid, (entity_id, state) in before.items():
        item = registry.async_get(entity_id)
        assert item is not None and item.unique_id == uid
        out = bool(left_out) and "/HcMode/" in uid
        assert hass.states.get(entity_id).state == (STATE_UNAVAILABLE if out else state), uid
    if metadata == V5 and shown:
        assert state_of(hass, entry, "bc1/PowerDemand/action").state == "heating_on"
        if ebusd == V5:
            assert float(state_of(hass, entry, "em1/HcMode/dhwsettemp").state) == 50.0


@pytest.mark.parametrize("first,then", [(V4, V5), (V5, V4)])
async def test_a_value_kept_over_a_reload_is_not_read_shifted(hass, fake, first, then, entity_registry_enabled_by_default):
    """The readings kept over the reload that brings the other metadata: those of `HcMode` have other fields."""
    bus, entry = Bus(fake), make_entry(hass, fake)
    _metadata(hass, first)
    bus.on(first)
    await setup(hass, entry)
    await settled(hass, entry)
    assert MODULES | {"ka/Status", "bc1/PowerDemand"} <= set(entry.runtime_data.readings)
    _metadata(hass, then)
    bus.on(then)
    assert await hass.config_entries.async_unload(entry.entry_id)
    kept = []
    with patch("custom_components.weishaupt.hub.Hub.restore", lambda self, readings: kept.append(set(readings))):
        await setup(hass, entry)
    await settled(hass, entry)
    assert not MODULES & kept[0] and {"ka/Status", "bc1/PowerDemand", "bc1/SupplyTemp"} <= kept[0]
    assert float(state_of(hass, entry, "em1/HcMode/supplyhcmintemp").state) == 8.0


# ---- over the bridge ------------------------------------------------------------------------------------------------

def _state(version: str, circuit: str) -> dict:
    """What a bridge on `version` publishes of a WTC-A: the fields its metadata shows, under their names there."""
    status = {"operatingphase": "BurnerInOperation", "flame": "on", "load": 26, "supplytemp": 38.0, "outsidetemp": 9.0}
    return {"Status": status | ({"burnerheating": "on", "error": "off"} if version == V5 else {"burnerrunning": "on"})}


def _announce(bus, version: str, circuits: list[str], left_out: list[str] | None = None) -> None:
    info = json.loads(bus.retained["weishaupt/bridge/info"]) | {"definitions_version": version, "circuits": circuits}
    if left_out is not None:
        info["mismatched_messages"] = left_out
    bus.retained["weishaupt/bridge/info"] = json.dumps(info)
    bus.emit("weishaupt/bridge/info", info)


@pytest.mark.parametrize("shown", [False, True], ids=["hidden", "shown"])
@pytest.mark.parametrize("order", ORDERS)
@pytest.mark.parametrize("circuit", WTC_A)
async def test_the_burner_keeps_its_entity_through_the_bridge(hass, circuit, order, shown):
    circuits = [circuit, "broadcast"]
    entry, bus, patches = await _mqtt(hass, V4, circuits)
    try:
        _customise(hass, _burner(hass, entry)[0].entity_id)
        for metadata, bridge in ORDERS[order]:
            _metadata(hass, metadata, shown)
            _announce(bus, bridge, circuits)
            assert await hass.config_entries.async_reload(entry.entry_id)
            await hass.async_block_till_done()
            hub = entry.runtime_data
            assert hub.model.version == metadata and hub.bridge_info["definitions_version"] == bridge
            bus.emit(f"weishaupt/{circuit}/state", _state(bridge, circuit))
            await hass.async_block_till_done()
            _same(hass, entry, circuit, metadata)
            assert float(state_of(hass, entry, f"{circuit}/Status/supplytemp").state) == 38.0
            assert hub.mismatches == [] and _issue(hass, entry) is None
    finally:
        await _close(hass, entry, patches)


@pytest.mark.parametrize("bridge", [V4, V5])
@pytest.mark.parametrize("metadata", [V4, V5])
async def test_from_2_x_through_the_bridge(hass, metadata, bridge):
    circuits = ["ga12", "broadcast"]
    entry, bus, patches = await _mqtt(hass, "2.4.1", circuits)
    try:
        (item,) = _burner(hass, entry)
        assert item.unique_id.endswith("_broadcast/KaStatus/circpump")
        _customise(hass, item.entity_id)
        _metadata(hass, metadata, shown=True)
        _announce(bus, bridge, circuits)
        assert await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
        bus.emit("weishaupt/ga12/state", _state(bridge, "ga12"))
        await hass.async_block_till_done()
        _same(hass, entry, "ga12", metadata)
    finally:
        await _close(hass, entry, patches)
