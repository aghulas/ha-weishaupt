"""Definitions 4.2.0: 42 hypotheses of 4.1.0 are ordinary read-only messages, the three grouped reads of the oil
automat are alternates (the integration reads none of them), six hypotheses are new, and the room units are named
after their heating circuit. No message is removed or renamed, nothing changes for the writes."""
from __future__ import annotations

import pytest
from homeassistant.helpers import device_registry as dr, entity_registry as er, issue_registry as ir

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.model import Model
from defs31 import release_of
from ha_common import make_entry, settled, setup
from test_definitions_3_0 import _close, _mqtt

MODULES = ("FrostProtectionTemp", "PumpSpeedMax", "PumpSpeedMin", "PumpSpeedVariant", "ScreedDryingDay",
           "RoomThermostatFunction", "SolarSetpointReduction", "RoomInfluenceP", "Adaptation",
           "OutsideSensorCorrection")
ROOMS = ("CurrentStartOptimisation", "ErrorStatus", "InputH1Function", "WTCDelay", "ScreedDryingFunction")
PROMOTED = frozenset(
    [f"{em}/{n}" for em in ("em2", "em3") for n in MODULES] + [f"{fs}/{n}" for fs in ("fs1", "fs2", "fs3") for n in ROOMS]
    + ["fs1/SwitchOnAdvance", "fs2/SwitchOnAdvance", "bc1/FlowDifferential", "bc2/FlowDifferential",
       "ka/OperatingMode", "ka/OutputMFA1State", "ka/OutputVAState"])
# the live states among them: created enabled; the settings are created disabled, as every other setting
ENABLED = {"ka/OutputMFA1State", "ka/OutputVAState", "em2/ScreedDryingDay", "em3/ScreedDryingDay",
           *(f"{fs}/CurrentStartOptimisation" for fs in ("fs1", "fs2", "fs3"))}
PAIRS = {"ob/BurnerStartsPair", "ob/BurnerHoursPair", "ob/OilConsumptionPair"}
CIRCUITS = ["bc1", "bc2", "ka", "em1", "em2", "em3", "fs1", "fs2", "fs3", "broadcast"]


@pytest.fixture(scope="module")
def model():
    return Model.load()


def test_the_bundled_release(model):
    assert release_of(model.version) == "4.2.0" and model.commit == "4cb9275"
    assert len(model.messages) == 1379 and len(model.hypotheses) == 334


def test_the_former_hypotheses_are_ordinary_read_only_messages(model):
    assert len(PROMOTED) == 42 and PROMOTED <= set(model.messages) and not PROMOTED & set(model.hypotheses)
    for key in PROMOTED:
        message = model.messages[key]
        assert message.read and message.write is None and not message.experimental and message.level is None, key
    entities = [e for e in model.value_entities if e.message.key in PROMOTED]
    assert {e.message.key for e in entities} == PROMOTED and len(entities) == 42
    assert {e.platform for e in entities} == {"sensor", "binary_sensor"}
    assert {e.message.key for e in entities if e.enabled_default} == ENABLED
    assert not PROMOTED & {d.message.key for d in model.experimental_entities}
    assert not PROMOTED & {d.message.key for d in model.setting_entities}


def test_the_grouped_oil_reads_make_no_entity(model):
    assert not PAIRS & set(model.messages)
    assert not PAIRS & {d.message.key for d in (*model.value_entities, *model.experimental_entities)}


def test_the_new_hypotheses(model):
    assert {f"{em}/{n}" for em in ("em2", "em3") for n in ("MixerPumpPWM", "ChargingPump", "CirculationPump")} <= set(
        model.hypotheses)


async def test_an_ebusd_on_4_2_reads_them(hass, fake, entity_registry_enabled_by_default):
    """The entities of the former hypotheses exist beside the others; no mismatch, no repair."""
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert hub.mismatches == [] and PROMOTED <= hub.usable and not ir.async_get(hass).issues
    ids = {e.unique_id.removeprefix(f"{entry.entry_id}_")
           for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)}
    assert {f"{key}/value" for key in PROMOTED} <= ids


async def test_an_ebusd_still_on_4_1_is_named_in_a_repair(hass, fake):
    """ebusd hides a message of a level it was not granted, so with the files of 4.1.0 the 42 are missing: a warning
    that counts them, no entity for them, everything else as before."""
    for key in PROMOTED:
        fake.remove_message(key)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert {m.key for m in hub.mismatches} == PROMOTED and {m.reason for m in hub.mismatches} == {"missing"}
    issue = ir.async_get(hass).async_get_issue(DOMAIN, f"definitions_mismatch_{entry.entry_id}")
    assert issue is not None and issue.severity is ir.IssueSeverity.WARNING
    assert issue.translation_placeholders["count"] == "42"
    registry = er.async_get(hass)
    assert registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_ka/OperatingMode/value") is None
    assert registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_bc1/SupplyTemp/value") is not None


async def test_a_former_experimental_sensor_keeps_its_entity(hass):
    """A sensor of the experimental reads has the unique id of the ordinary one: a user who enabled it keeps the
    entity, its id and its history."""
    registry = er.async_get(hass)
    entry, bus, patches = await _mqtt(hass, "4.2.0", CIRCUITS)
    try:
        unique_id = f"{entry.entry_id}_ka/OperatingMode/value"
        entity_id = registry.async_get_entity_id("sensor", DOMAIN, unique_id)
        assert entity_id is not None and registry.async_get(entity_id).disabled_by is er.RegistryEntryDisabler.INTEGRATION
        registry.async_update_entity(entity_id, disabled_by=None)
        await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
        assert registry.async_get_entity_id("sensor", DOMAIN, unique_id) == entity_id
        assert registry.async_get(entity_id).disabled_by is None
    finally:
        await _close(hass, entry, patches)


async def test_a_bridge_on_4_1_leaves_them_without_a_value(hass):
    """The bridge says its definitions, not its messages: the entities are there, without a value until the add-on
    is updated, and no repair is raised."""
    entry, bus, patches = await _mqtt(hass, "4.1.0", CIRCUITS)
    try:
        bus.emit("weishaupt/ka/state", {"BlockingTime": 1})
        await hass.async_block_till_done()
        entity_id = er.async_get(hass).async_get_entity_id(
            "binary_sensor", DOMAIN, f"{entry.entry_id}_ka/OutputVAState/value")
        assert hass.states.get(entity_id).state in ("unknown", "unavailable")
        assert not ir.async_get(hass).issues
    finally:
        await _close(hass, entry, patches)


async def test_the_room_units_carry_their_circuit(hass, fake):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    names = {d.name for d in dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)}
    assert {f"Room unit – heating circuit {n}" for n in (1, 2, 3)} <= names
