"""Definitions 4.1.0: the alternate paths at the ebusd level `service` (top-level key `alternates`), and 47 more
hypotheses. Three of those read two registers of the oil automat in one `50 22` telegram; from 4.2.0 they are
alternates (test_definitions_4_2.py), so their form is tested on a copy of the metadata that makes them hypotheses
again.

The bundled metadata is a later release: what 4.1.0 changed in the integration is tested here. The alternates are
second, read-only paths to values the definitions already read: never in `messages`, so never an entity, never
compared with ebusd's definitions, never read. The integration needs nothing of them; the vendored copy keeps the
key as released (a verbatim copy, checked against the release's sha256sums)."""
from __future__ import annotations

import copy
import hashlib
import json
from pathlib import Path

import pytest
from homeassistant.helpers import entity_registry as er, issue_registry as ir

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.model import HYPOTHESIS_LEVEL, Model
from defs31 import release_of
from ha_common import make_entry, settled, setup
from test_definitions_3_0 import _close, _mqtt

METADATA = Path(__file__).parents[1] / "custom_components" / DOMAIN / "metadata.json"
EXPERIMENTAL_ON = {"experimental_reads": {"enabled": True, "listed": 373, "of": 373}}
PAIRS = {  # hypothesis, registers asked in one `50 22`, fields in request order
    "ob/BurnerStartsPair": ("h436", [3196, 3197], ["remainder", "thousands"]),
    "ob/BurnerHoursPair": ("h437", [3198, 3199], ["remainder", "thousands"]),
    "ob/OilConsumptionPair": ("h438", [3792, 3793], ["thousands", "remainder"]),
}


@pytest.fixture(scope="module")
def data():
    return json.loads(METADATA.read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def model(data):
    return Model.from_dict(data)


def _grouped_as_hypotheses(data: dict) -> dict:
    """A copy of the metadata with the three grouped reads back among the hypotheses, as 4.1.0 released them."""
    copied = copy.deepcopy(data)
    copied["definitions"]["version"] = "5.0.1"
    for key, (ident, registers, _) in PAIRS.items():
        message = copied["alternates"].pop(key)
        del message["alternate"]
        copied["messages"][key] = message | {
            "status": "hypothesis", "level": HYPOTHESIS_LEVEL, "poll": None, "poll_basis": None,
            "hypothesis": {"id": ident, "claim": "one read of two registers", "compare": {"what": "i40 and i41"},
                           "register": registers[0], "registers": registers}}
    return copied


def _entity_keys(model: Model) -> set[str]:
    """The message keys of every entity the metadata yields."""
    return ({d.message.key for d in model.value_entities} | {d.message.key for d in model.experimental_entities}
            | {d.message.key for d in model.setting_entities})


def test_the_bundled_release(model):
    assert release_of(model.version) == "5.0.0" and model.commit == "987b381c"
    # 4.0.0: 1329 messages, 326 hypotheses; 4.1.0: 47 more hypotheses, nothing else added, removed or renamed;
    # 4.2.0: test_definitions_4_2.py
    assert len(model.messages) == 3593 and len(model.hypotheses) == 1044
    assert {m.level for m in model.hypotheses.values()} == {HYPOTHESIS_LEVEL}


def test_the_alternates_are_ignored(data, model):
    """137 alternates (5.0.0: outside and flow temperature of ga12; 4.11.0: 4 of ga216; 4.9.2: the flow temperature of the boiler at fs1 to fs3; 4.9.1: the clock of fs1 to fs3 in one register; ka 42, ob 13, bc1 and bc2 2, bc3 and bc4 1; 4.9.0: the hot-water setpoint in force of the four WTC-GB; 4.8.0: 2 of each room unit and the load of ga315; 4.7.1: 3 temperatures of ga315; 4.7.0: 11 on each of ob_2 to ob_5; 4.1.0: 54, ob 10), all at the level `service`, each naming its twin in `messages`.
    None is a message of the model, none an entity, none a member of a group; the model is the same without the
    key."""
    alternates = data["alternates"]
    assert len(alternates) == 137
    by_circuit: dict[str, int] = {}
    for key in alternates:
        by_circuit[key.split("/")[0]] = by_circuit.get(key.split("/")[0], 0) + 1
    assert by_circuit == {"ka": 42, "ob": 13, "bc1": 2, "bc2": 2, "bc3": 1, "bc4": 1, "ga315": 4, "ga216": 4, "ga12": 2, **{f"ob_{n}": 11 for n in range(2, 6)},
                          **{f"fs{n}": 4 if n <= 3 else 2 for n in range(1, 9)}}
    assert {a["level"] for a in alternates.values()} == {"service"}
    assert all(a["alternate"]["message"] in model.messages for a in alternates.values())
    assert not set(alternates) & set(model.messages)
    assert not set(alternates) & _entity_keys(model)
    assert not set(alternates) & {k for g in model.groups.values() for k in g.members}
    without = Model.from_dict({k: v for k, v in data.items() if k != "alternates"})
    assert set(without.messages) == set(model.messages)
    assert [d.key for d in without.value_entities] == [d.key for d in model.value_entities]
    assert [d.key for d in without.experimental_entities] == [d.key for d in model.experimental_entities]


def test_the_grouped_register_reads(data):
    """h436 to h438: one `50 22` of two registers of the oil automat WTC-OB, read only, by the bridge's experimental
    reads; one experimental sensor per register, the thousands scaled by the definitions (divisor -1000)."""
    model = Model.from_dict(_grouped_as_hypotheses(data))
    for key, (ident, registers, fields) in PAIRS.items():
        message = model.messages[key]
        assert message.experimental and message.read and message.write is None and message.device == "oil-boiler"
        assert message.hypothesis["id"] == ident and message.hypothesis["registers"] == registers
        assert [f.name for f in message.fields] == fields
        assert message.field("thousands").divisor == -1000 and message.field("remainder").divisor is None
        keys = {d.key for d in model.experimental_entities if d.message.key == key}
        assert keys == {f"{key}/{f}" for f in fields}
    assert not set(PAIRS) & {d.message.key for d in model.value_entities}


async def test_ebusd_granted_service_lists_alternates(hass, fake, entity_registry_enabled_by_default):
    """An ebusd started with the level `service` lists the alternates among a circuit's definitions: they are not
    compared (no mismatch, no repair), not read, and make no entity."""
    em1 = next(line for line in fake.definitions["em1"].splitlines() if line.split(",")[2] == "DHWProgramMon1")
    fake.definitions["ka"] += "\n" + em1.replace(",em1,", ",ka,", 1)
    fake.definitions["bc1"] += "\nr,bc1,BurnerHoursRegister,burner hours by register,,08,5022,2a02,value,s,UIN,,h,"
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert release_of(hub.model.version) == "5.0.0" and hub.mismatches == []
    assert not ir.async_get(hass).issues
    assert not [t for _, t in fake.reads_of() if "BurnerHoursRegister" in t or "-c ka DHWProgramMon1" in t]
    ids = [e.unique_id for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)]
    assert ids and not [u for u in ids if "BurnerHoursRegister" in u or "ka/DHWProgramMon1" in u]


async def test_a_bridge_with_alternates_in_its_metadata(hass):
    """A bridge whose `bridge/metadata` still carries the alternates (0.6.0 leaves them out): only the tiers of its
    messages are taken."""
    entry, bus, patches = await _mqtt(hass, "4.1.0", ["bc1", "ka", "em1", "fs1", "broadcast"],
                                      levels={"ka/DHWSetpoint": "installer"})
    try:
        payload = json.loads(bus.retained["weishaupt/bridge/metadata"])
        payload["alternates"] = {"ka/DHWProgramMon1": {"level": "service", "mqtt_level": "user"}}
        bus.emit("weishaupt/bridge/metadata", payload)
        await hass.async_block_till_done()
        hub = entry.runtime_data
        assert hub.bridge_levels == {"ka/DHWSetpoint": "installer"}
        assert not ir.async_get(hass).issues
    finally:
        await _close(hass, entry, patches)


async def test_the_bridge_reads_the_grouped_hypotheses(hass, data):
    """The bridge 0.6.0 reads h436 to h438 with its experimental reads on: two disabled diagnostic sensors each;
    enabled, they show the two values it publishes (the thousands already scaled)."""
    folder = Path(hass.config.path("weishaupt"))
    folder.mkdir(exist_ok=True)
    text = json.dumps(_grouped_as_hypotheses(data)).encode()
    (folder / "weishaupt-metadata-5.0.1.json").write_bytes(text)
    (folder / "sha256sums-5.0.1.txt").write_text(f"{hashlib.sha256(text).hexdigest()}  weishaupt-metadata-5.0.1.json\n")
    entry, bus, patches = await _mqtt(hass, "4.1.0", ["ob", "ka", "broadcast"], info_extra=EXPERIMENTAL_ON)
    registry = er.async_get(hass)
    try:
        hub = entry.runtime_data
        assert hub.experimental_reads and set(PAIRS) <= hub.usable
        ids = {}
        for key, (_, _, fields) in PAIRS.items():
            for name in fields:
                entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{key}/{name}")
                assert entity_id is not None, (key, name)
                assert registry.async_get(entity_id).disabled_by is er.RegistryEntryDisabler.INTEGRATION
                ids[f"{key}/{name}"] = entity_id
        for entity_id in ids.values():
            registry.async_update_entity(entity_id, disabled_by=None)
        await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
        bus.emit("weishaupt/ob/state", {
            "BurnerStartsPair": {"remainder": 117, "thousands": 104000},
            "BurnerHoursPair": {"remainder": 523, "thousands": 12000},
            "OilConsumptionPair": {"thousands": 31000, "remainder": 250},
            "_experimental": list(n.split("/")[1] for n in PAIRS)})
        await hass.async_block_till_done()
        values = {k: hass.states.get(e) for k, e in ids.items()}
        assert {k: float(s.state) for k, s in values.items()} == {
            "ob/BurnerStartsPair/remainder": 117.0, "ob/BurnerStartsPair/thousands": 104000.0,
            "ob/BurnerHoursPair/remainder": 523.0, "ob/BurnerHoursPair/thousands": 12000.0,
            "ob/OilConsumptionPair/thousands": 31000.0, "ob/OilConsumptionPair/remainder": 250.0}
        assert values["ob/BurnerHoursPair/remainder"].attributes["hypothesis"] == "h437"
        assert values["ob/BurnerHoursPair/remainder"].attributes["experimental"] is True
    finally:
        await _close(hass, entry, patches)
