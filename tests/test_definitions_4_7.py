"""Definitions 4.7.0: heating circuits 5 to 8 (`fs5` to `fs8`), a fifth boiler (`bc5`), the automats of the WTC-A and the
WTC-OB at the places 2 to 5 of a cascade, all read only. Messages ebusd holds only with another automat on the bus
(NEEDS_DEVICE_AT), and values that are hypotheses again: their entities go, without an error."""
from __future__ import annotations

import json

import pytest
from homeassistant.helpers import entity_registry as er, issue_registry as ir

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.model import CONDITIONAL, MODULE_ANSWERS, NEEDS_DEVICE_AT, Model, is_module
from custom_components.weishaupt.panel import tree
from defs31 import release_of
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_0 import _close, _mqtt
from test_definitions_4_5 import ANSWERS
from test_definitions_4_6 import AGAIN as AGAIN_HYPOTHESES


ROOMS = [f"fs{n}" for n in range(5, 9)]
AUTOMATS = [f"{automat}_{n}" for automat in ("ga12", "ga315", "ob") for n in range(2, 6)]
NEW_CIRCUITS = {"bc5", *ROOMS, *AUTOMATS}
# hypotheses up to 4.6.0
PROMOTED = {"bc1/ShortCycleLock", "bc2/ShortCycleLock", "ka/LegionellaSolar",
            *(f"{em}/{n}" for em in ("em2", "em3") for n in ("MixerOpening", "MixerClosing")),
            *(f"fs{n}/{name}" for n in (1, 2, 3) for name in ("CircWithLegionella", "LegionellaSolar"))}
# new messages of the circuits of 4.6.0
NEW = {f"ka/Boiler{n}{what}" for n in (3, 4) for what in ("Status", "Power")} | {
    f"{automat}/PowerDemand" for automat in ("ga12", "ga315", "ob")}
ADDED = PROMOTED | NEW


def _ids(hass, entry, circuit: str = "") -> set[str]:
    prefix = f"{entry.entry_id}_"
    return {item.unique_id.removeprefix(prefix)
            for item in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
            if item.unique_id.startswith(prefix + (f"{circuit}/" if circuit else ""))}


def test_the_new_circuits_are_read_only():
    model = Model.load()
    assert release_of(model.version) == "4.11.0"
    assert NEW_CIRCUITS <= {m.circuit for m in model.messages.values()}
    assert not [key for key, m in model.messages.items() if m.circuit in NEW_CIRCUITS and m.writable]
    assert set(CONDITIONAL) | set(NEEDS_DEVICE_AT) <= set(model.messages)
    assert ADDED <= set(model.messages) and not ADDED & set(model.hypotheses)
    assert AGAIN_HYPOTHESES <= {key for key, m in model.messages.items() if m.experimental}


@pytest.mark.parametrize("circuit", ROOMS)
def test_a_heating_module_at_a_room_unit_address(circuit):
    model = Model.load()
    public = {m.name for m in model.messages.values() if m.circuit == circuit and not m.experimental}
    assert MODULE_ANSWERS[circuit] == MODULE_ANSWERS["fs4"] and MODULE_ANSWERS[circuit] < public
    assert is_module(circuit, MODULE_ANSWERS[circuit]) and not is_module(circuit, public)


async def test_two_boilers_have_no_third_and_no_repair(hass, fake):
    """ebusd lists `ka/Boiler3…` and `ka/Boiler4…` only with an automat at 38 and 78."""
    for key in NEEDS_DEVICE_AT:
        if key.startswith("ka/"):
            fake.remove_message(key)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert hub.mismatches == [] and not ir.async_get(hass).issues
    assert not set(NEEDS_DEVICE_AT) & hub.usable
    assert not [i for i in _ids(hass, entry, "ka") if i.startswith(("ka/Boiler3", "ka/Boiler4"))]
    reasons = {u["key"]: u["reason"] for u in tree(hass, hub)["definitions"]["not_usable"]}
    assert reasons["ka/Boiler3Status"] == "device_absent"


async def test_through_the_bridge(hass, entity_registry_enabled_by_default):
    circuits = ["bc1", "ob_2", "ga12_3", "bc5", "ka", "fs1", "fs5", "fs6", "broadcast"]
    entry, bus, patches = await _mqtt(hass, "4.7.0", circuits, {"module_circuits": ["fs6"]})
    try:
        hub = entry.runtime_data
        assert {"oil-boiler-2", "gas-boiler-a-3", "boiler5", "room5", "room6"} <= set(hub.devices)
        # the third boiler is there, not the fourth
        assert {"ka/Boiler3Status", "ka/Boiler3Power"} <= hub.usable and "ka/Boiler4Status" not in hub.usable
        assert {i.split("/")[1] for i in _ids(hass, entry, "fs6")} <= MODULE_ANSWERS["fs6"]
        assert len(_ids(hass, entry, "fs5")) > 40
        assert not [k for k in hub.writer.specs if k.split("/")[0] in NEW_CIRCUITS]
        bus.emit("weishaupt/ob_2/state", {"SupplyTemp": 48.5})
        await hass.async_block_till_done()
        assert hub.reading("ob_2/SupplyTemp") == ("48.5",)
        assert not ir.async_get(hass).issues
    finally:
        await _close(hass, entry, patches)


@pytest.mark.parametrize("experimental", [False, True])
async def test_a_value_that_is_a_hypothesis_again(hass, experimental, entity_registry_enabled_by_default):
    """After the update from 4.6.0: the entity is gone without the experimental reads, and goes on with them."""
    entry, bus, patches = await _mqtt(hass, "4.7.0", ["bc3", "fs4", "ka", "broadcast"],
                                      {"experimental_reads": {"enabled": experimental, "circuits": ["bc3", "fs4"]}}
                                      if experimental else None)
    registry = er.async_get(hass)
    try:
        model = entry.runtime_data.model
        fields = [f"{key}/{f.name}" for key in ("fs4/DHWSwitchDiff", "bc3/ManufacturerSettings1")
                  for f in model.messages[key].fields if f.shown]
        old = {f: registry.async_get_or_create("sensor", DOMAIN, f"{entry.entry_id}_{f}", config_entry=entry).entity_id
               for f in fields}
        assert await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
        present = {f for f in fields if registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{f}")}
        assert present == (set(fields) if experimental else set())
        if experimental:
            bus.emit("weishaupt/fs4/state", {"DHWSwitchDiff": 6, "_experimental": ["DHWSwitchDiff"]})
            await hass.async_block_till_done()
            assert float(hass.states.get(old[fields[0]]).state) == 6
        assert not ir.async_get(hass).issues
    finally:
        await _close(hass, entry, patches)


async def test_a_room_unit_or_a_module_at_circuit_5(hass, fake, entity_registry_enabled_by_default):
    """Straight from ebusd, with the answers recorded for circuit 4 at the address of circuit 5."""
    answers = json.loads(json.dumps(ANSWERS["module"]).replace("fs4", "fs5").replace("1c", "3c"))
    fake.info += "\n" + answers["info"]
    fake.definitions["fs5"], fake.write_definitions["fs5"] = answers["find"], ""
    fake._synthesize()
    entry = make_entry(hass, fake, writes_enabled=True)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert "room5" in hub.devices and hub.module_circuits == {"fs5"}
    assert not [m for m in hub.mismatches if m.key.startswith("fs5/")]
    assert not [k for k in hub.writer.specs if k.startswith("fs5/")]


async def test_the_changeover_with_an_ebusd_still_on_4_6(hass, fake, entity_registry_enabled_by_default):
    """4.7.0 reads the summer/winter changeover signed, for its "off" (-40.0). An ebusd on 4.6.0 reads it unsigned: the
    same value, so the entity stays and no repair comes. Its range, 8 to 30, is coded alike by both types: it is
    written as well, by the definition ebusd loaded."""
    key = "em2/SummerWinterChangeOverTemp"
    lines = fake.definitions["em2"].splitlines()
    fake.definitions["em2"] = "\n".join(
        line.replace(",SIN,", ",UIN,") if ",SummerWinterChangeOverTemp," in line else line for line in lines)
    fake.write_definitions["em2"] = "\n".join(
        line.replace(",SIN,", ",UIN,") if ",SummerWinterChangeOverTemp," in line else line
        for line in fake.write_definitions["em2"].splitlines())
    fake.reads[key] = "19.5"
    entry = make_entry(hass, fake, writes_enabled=True)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert key in hub.usable and hub.mismatches == [] and not ir.async_get(hass).issues
    assert float(state_of(hass, entry, f"{key}/value").state) == 19.5
    assert {key, "em2/SupplyMaxTemp"} <= set(hub.writer.specs)


async def test_the_changeover_set_to_off(hass, fake, entity_registry_enabled_by_default):
    fake.reads["em2/SummerWinterChangeOverTemp"] = "-40.0"
    entry = make_entry(hass, fake, writes_enabled=True)
    await setup(hass, entry)
    await settled(hass, entry)
    state = state_of(hass, entry, "em2/SummerWinterChangeOverTemp/value")
    assert state.state == "unknown" and "off" in str(dict(state.attributes)).lower()
    spec = entry.runtime_data.writer.specs["em2/SummerWinterChangeOverTemp"]
    assert (spec.minimum, spec.maximum) == (8.0, 30.0)
