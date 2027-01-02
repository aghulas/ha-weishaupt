"""The step from the definitions 4.x to 5.0.0. The bundled release and the recorded ebusd are on 5.0.0; the metadata of
4.13, and what ebusd lists and answers with them, are made here by taking the changes back.

- `Status` of the WTC-A 12.00 and 03.15 (`ga12`, `ga315`): `burnerrunning` becomes `burnerheating`, `ukn2_8` becomes
  `error`, `ukn3_5` `frostprotection` and `ukn3_8` `dhwoperation`, lists of values; the phases 7 and 8 have other names, 9 is gone. `PowerDemand`: `ukn2` becomes `action`, a list of values. Each names the field it was
  (`renamed_from`).
- `Inputs` and `Outputs` of the boilers WTC-GB (`bc1` to `bc5`): four hidden bits get a name, `inputh1`, `inputh2`, `mfa2`, `pump`.
- `HcMode` of the heating modules gets `dhwsettemp` before `opmode`: every later value moves by one place.

The entity of `burnerrunning` keeps its entity id, its history and what the user set, over ebusd and over the bridge,
whichever of the two sides is updated first, and for an installation that comes from 2.x. `HcMode` is read only while both
sides have the same fields. Nothing goes to a bus."""
from __future__ import annotations

import copy
import json
from pathlib import Path
from unittest.mock import patch

import pytest
from homeassistant.const import STATE_UNAVAILABLE
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt import metadata_file
from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.model import METADATA_FILE, Model
from defs31 import metadata_3_1
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_0 import _close, _mqtt
from test_gas_boiler_a import _single_gas_boiler_a

NEW = metadata_3_1()  # the bundled release
V5 = NEW["definitions"]["version"]
V4 = "4.13.1"
ACTIONS = {"3": "CirculationOff", "4": "CirculationOn", "5": "HeatingOff", "6": "HeatingOn"}
OFF_ON = {"0": "off", "1": "on"}
WTC_A = ("ga12", "ga315")
MODULES = {"em1/HcMode", "em2/HcMode", "em3/HcMode"}  # of the golden installation
BITS_GB = {"Inputs": {"inputh1": "ukn4", "inputh2": "ukn5"}, "Outputs": {"mfa2": "ukn5", "pump": "ukn6"}}
PHASES_4 = {"7": "GasValve1Check", "8": "GasValve2Check", "9": "PostPurge"}


def _changed(key: str) -> bool:
    circuit, name = key.split("/")
    return name in ("PowerDemand", "HcMode", *BITS_GB) or name == "Status" and circuit in WTC_A


def definitions_4() -> dict:
    """The metadata of 4.13 as far as this step goes: the bundled one without the changes of 5.0.0."""
    data = copy.deepcopy(NEW)
    data["definitions"]["version"] = V4
    for key, message in data["messages"].items():
        if not _changed(key):
            continue
        fields = {f["name"]: f for f in message["fields"]}
        if message["name"] == "HcMode":
            message["fields"].remove(fields["dhwsettemp"])
            continue
        renamed = BITS_GB.get(message["name"]) or {"action": "ukn2"} if message["name"] != "Status" else {
            "error": "ukn2_8", "burnerheating": "burnerrunning",
            "frostprotection": "ukn3_5", "dhwoperation": "ukn3_8"}
        for new, old in renamed.items():
            fld = fields[new]
            assert fld.pop("renamed_from") == old, key
            fld["name"] = old
            if old != "burnerrunning":
                for name in ("values", "value_labels", "label", "kind"):
                    fld.pop(name, None)
                fld["skip"] = True
        if message["name"] == "Status":
            phase = fields["operatingphase"]
            phase["values"] = {k: v for k, v in phase["values"].items() if k not in PHASES_4} | PHASES_4
            phase.pop("value_labels", None)
    return data


@pytest.fixture(autouse=True)
def bundled_again():
    """After a test, the bundled metadata is that of the release again (`_metadata`)."""
    yield
    metadata_file.choose.__defaults__ = (METADATA_FILE,)


def _metadata(hass, version: str) -> None:
    """The metadata the integration bundles from the next set-up on. A file beside the configuration would not do: one
    older than the bundled release is not taken."""
    path = METADATA_FILE
    if version == V4:
        path = Path(hass.config.path("metadata-4.json"))
        path.write_text(json.dumps(definitions_4()))
    metadata_file.choose.__defaults__ = (path,)


class Bus:
    """The simulated ebusd, on the definitions 4.x or 5.0.0."""

    CSV = {"Status": ((",error,m,BI7,0=off;1=on,", ",ukn2_8,m,BI7,,"), (",burnerheating,", ",burnerrunning,"),
                      (",frostprotection,m,BI4:1,0=off;1=on,", ",ukn3_5,m,BI4:1,,"),
                      (",dhwoperation,m,BI7,0=off;1=on,", ",ukn3_8,m,BI7,,"),
                      (";7=GasValveCheck;8=PostPurge,", ";7=GasValve1Check;8=GasValve2Check;9=PostPurge,")),
           "PowerDemand": ((",action,m,UCH," + ";".join(f"{r}={n}" for r, n in ACTIONS.items()) + ",", ",ukn2,m,UCH,,"),),
           "Inputs": ((",inputh1,s,BI4:1,0=off;1=on,", ",ukn4,s,BI4:1,,"), (",inputh2,s,BI5:1,0=off;1=on,", ",ukn5,s,BI5:1,,")),
           "Outputs": ((",mfa2,s,BI5:1,0=off;1=on,", ",ukn5,s,BI5:1,,"), (",pump,s,BI6:1,0=off;1=on,", ",ukn6,s,BI6:1,,")),
           "HcMode": ((",dhwsettemp,m,D1C,,°C,", ",ign2,m,IGN:1,,,"),)}

    def __init__(self, fake) -> None:
        self.fake, self.definitions, self.reads = fake, dict(fake.definitions), dict(fake.reads)

    def on(self, version: str) -> None:
        self.fake.definitions, self.fake.reads = dict(self.definitions), dict(self.reads)
        if version != V4:
            return
        for key, message in NEW["messages"].items():
            circuit, name = key.split("/")
            if not _changed(key) or f",{name}," not in self.definitions.get(circuit, ""):
                continue
            for new, old in self.CSV[name]:
                before = self.fake.definitions[circuit]
                self.fake.edit_message(key, new, old)
                assert self.fake.definitions[circuit] != before, (key, new)
            if key not in self.reads:
                continue
            values, names = self.reads[key].split(";"), [f["name"] for f in message["fields"]]
            assert len(values) == len(names), key
            if name == "HcMode":
                del values[names.index("dhwsettemp")]
            elif name == "PowerDemand":
                number = {n: raw for raw, n in ACTIONS.items()}
                values[names.index("action")] = number.get(values[names.index("action")], values[names.index("action")])
            elif name in BITS_GB:
                for at in map(names.index, BITS_GB[name]):
                    values[at] = {"off": "0", "on": "1"}[values[at]]
            else:
                phase = names.index("operatingphase")
                for at in map(names.index, ("error", "frostprotection", "dhwoperation")):
                    values[at] = {"off": "0", "on": "1"}[values[at]]
                values[phase] = {"GasValveCheck": "GasValve1Check", "PostPurge": "GasValve2Check"}.get(
                    values[phase], values[phase])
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

def test_what_the_new_names_follow():
    model = Model.load()
    entities = {d.key: d for d in model.value_entities}
    for circuit in WTC_A:
        burner, error = entities[f"{circuit}/Status/burnerheating"], entities[f"{circuit}/Status/error"]
        assert burner.platform == "binary_sensor" and burner.enabled_default and burner.later_key is None
        assert burner.former_key == f"{circuit}/Status/burnerrunning"
        frost, dhw = entities[f"{circuit}/Status/frostprotection"], entities[f"{circuit}/Status/dhwoperation"]
        assert frost.platform == dhw.platform == "binary_sensor" and frost.moved_from == "broadcast/KaStatus/ukn3_5"  # hidden there
        assert dhw.moved_from == "broadcast/KaStatus/dhwpump"
        assert (burner.moved_from, error.moved_from) == ("broadcast/KaStatus/circpump", "broadcast/KaStatus/error")
    for number in range(1, 6):
        for name, bits in BITS_GB.items():
            for new, old in bits.items():
                bit = entities[f"bc{number}/{name}/{new}"]
                assert (bit.platform, bit.enabled_default, bit.former_key) == ("binary_sensor", False, f"bc{number}/{name}/{old}")
    assert not any(key.endswith(("/PowerDemand/action", "/HcMode/dhwsettemp")) for key in entities)  # hidden
    assert not any(d.later_key for d in model.value_entities)
    # with the metadata of 4.x nothing moves but the one field with a later name
    later = {d.key: d.later_key for d in Model.from_dict(definitions_4()).value_entities if d.later_key}
    assert later == {f"{c}/Status/burnerrunning": f"{c}/Status/burnerheating" for c in WTC_A}


# ---- over ebusd -----------------------------------------------------------------------------------------------------

@pytest.mark.parametrize("order", ORDERS)
@pytest.mark.parametrize("circuit", WTC_A)
async def test_the_burner_keeps_its_entity_through_ebusd(hass, fake, circuit, order):
    _single_gas_boiler_a(fake, circuit)
    bus, entry = Bus(fake), make_entry(hass, fake)
    for step, (metadata, ebusd) in enumerate(ORDERS[order]):
        _metadata(hass, metadata)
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
        if metadata == V5:  # an ebusd on 4.x prints the bit as a number
            assert state_of(hass, entry, f"{circuit}/Status/error", "binary_sensor").state == "off"


@pytest.mark.parametrize("ebusd", [V4, V5])
@pytest.mark.parametrize("metadata", [V4, V5])
async def test_from_2_x_through_ebusd(hass, fake, metadata, ebusd):
    """The status of a single WTC-A was `KaStatus` before 3.1: `circpump` is the burner's bit."""
    _single_gas_boiler_a(fake, "ga12")
    Bus(fake).on(ebusd)
    _metadata(hass, metadata)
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
    names = [f["name"] for f in NEW["messages"]["ga12/Status"]["fields"]]
    values = fake.reads["ga12/Status"].split(";")
    values[names.index("operatingphase")], values[names.index("error")] = number, OFF_ON[bit]
    fake.reads["ga12/Status"] = ";".join(values)
    Bus(fake).on(ebusd)
    _metadata(hass, metadata)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert hub.phase_fault(hub.model.messages["ga12/Status"], hub.reading("ga12/Status")) == fault


@pytest.mark.parametrize("ebusd", [V4, V5])
async def test_the_bits_of_a_wtc_gb_through_ebusd(hass, fake, ebusd, entity_registry_enabled_by_default):
    """An ebusd on 4.x gives the four bits as numbers, under their neutral names."""
    bus = Bus(fake)
    for name, on in (("Inputs", "inputh1"), ("Outputs", "pump")):
        names, values = [f["name"] for f in NEW["messages"][f"bc1/{name}"]["fields"]], bus.reads[f"bc1/{name}"].split(";")
        for bit in BITS_GB[name]:
            values[names.index(bit)] = OFF_ON[str(int(bit == on))]
        bus.reads[f"bc1/{name}"] = ";".join(values)
    fake.reads = dict(bus.reads)
    bus.on(ebusd)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert {m.key for m in hub.mismatches} == (MODULES if ebusd == V4 else set())  # `HcMode`, nothing of the boilers
    await hub.async_read_now(["bc1/Inputs", "bc1/Outputs"])  # on demand
    await hass.async_block_till_done()
    assert {bit: state_of(hass, entry, f"bc1/{name}/{bit}", "binary_sensor").state for name in BITS_GB for bit in BITS_GB[name]} == {
        "inputh1": "on", "inputh2": "off", "mfa2": "off", "pump": "on"}


@pytest.mark.parametrize("ebusd", [V4, V5])
@pytest.mark.parametrize("metadata", [V4, V5])
async def test_the_whole_installation_through_ebusd(hass, fake, metadata, ebusd, entity_registry_enabled_by_default):
    """With both sides on one release every value is that of today, and nothing is named. With one side on 5.0.0 only,
    `HcMode` of the modules is not read, and named; its entities stay in the registry."""
    names = [f["name"] for f in NEW["messages"]["bc1/PowerDemand"]["fields"]]
    demand = ["0"] * len(names)
    demand[names.index("action")], demand[names.index("heatdemandtemp")] = "HeatingOn", "45.50"
    fake.reads["bc1/PowerDemand"] = ";".join(demand)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    before = {e.unique_id: (e.entity_id, hass.states.get(e.entity_id).state)
              for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
              if "Datetime" not in e.unique_id}
    assert sum(1 for uid in before if "/HcMode/" in uid) > 20

    Bus(fake).on(ebusd)
    _metadata(hass, metadata)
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
    named = tuple(f"/{name}/{bit}" for name, bits in BITS_GB.items() for bit in bits)
    assert sum(1 for uid in before if uid.endswith(named)) == 8  # two boilers
    for uid, (entity_id, state) in before.items():
        item = registry.async_get(entity_id)
        if metadata == V4 and uid.endswith(named):  # hidden in 4.x: nothing stands for them there
            assert item is None
            continue
        assert item is not None and item.unique_id == uid
        out = bool(left_out) and "/HcMode/" in uid
        assert hass.states.get(entity_id).state == (STATE_UNAVAILABLE if out else state), uid
@pytest.mark.parametrize("raw,name_4,name_5", [(7, "GasValve1Check", "GasValveCheck"), (8, "GasValve2Check", "PostPurge")])
@pytest.mark.parametrize("ebusd", [V4, V5])
@pytest.mark.parametrize("metadata", [V4, V5])
async def test_the_phases_7_and_8_whichever_side_names_them(hass, fake, metadata, ebusd, raw, name_4, name_5):
    _single_gas_boiler_a(fake, "ga12")
    values = fake.reads["ga12/Status"].split(";")
    values[[f["name"] for f in NEW["messages"]["ga12/Status"]["fields"]].index("operatingphase")] = name_5
    fake.reads["ga12/Status"] = ";".join(values)
    Bus(fake).on(ebusd)
    _metadata(hass, metadata)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert hub.mismatches == []
    message = hub.model.messages["ga12/Status"]
    shown = hub.reading("ga12/Status")[message.field("operatingphase").index]
    # the name PostPurge was that of 9 in 4.x and is that of 8 now: the metadata of 4.x takes it as it is
    assert shown == (name_5 if metadata == V5 or (raw, ebusd) == (8, V5) else name_4)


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


@pytest.mark.parametrize("order", ORDERS)
@pytest.mark.parametrize("circuit", WTC_A)
async def test_the_burner_keeps_its_entity_through_the_bridge(hass, circuit, order):
    circuits = [circuit, "broadcast"]
    entry, bus, patches = await _mqtt(hass, V4, circuits)
    try:
        _customise(hass, _burner(hass, entry)[0].entity_id)
        for metadata, bridge in ORDERS[order]:
            _metadata(hass, metadata)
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
        _metadata(hass, metadata)
        _announce(bus, bridge, circuits)
        assert await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
        bus.emit("weishaupt/ga12/state", _state(bridge, "ga12"))
        await hass.async_block_till_done()
        _same(hass, entry, "ga12", metadata)
    finally:
        await _close(hass, entry, patches)
