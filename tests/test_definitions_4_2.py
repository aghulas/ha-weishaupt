"""Definitions 4.2.0: 42 hypotheses of 4.1.0 are ordinary read-only messages, the three grouped reads of the oil
automat are alternates (the integration reads none of them), six hypotheses are new, and the room units are named
after their heating circuit. No message is removed or renamed, nothing changes for the writes."""
from __future__ import annotations

from datetime import timedelta

import pytest
from homeassistant.config_entries import RELOAD_AFTER_UPDATE_DELAY
from homeassistant.helpers import device_registry as dr, entity_registry as er, issue_registry as ir
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_fire_time_changed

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
# written from 4.9.0
OPENED = {f"{em}/{n}" for em in ("em2", "em3") for n in MODULES if n not in ("ScreedDryingDay", "Adaptation")} | {
    f"{fs}/{n}" for fs in ("fs1", "fs3") for n in ("InputH1Function", "WTCDelay")} | {
    "fs1/SwitchOnAdvance", "ka/OperatingMode"}
ENABLED = {"ka/OutputMFA1State", "ka/OutputVAState", "em2/ScreedDryingDay", "em3/ScreedDryingDay",
           *(f"{fs}/CurrentStartOptimisation" for fs in ("fs1", "fs2", "fs3"))}
PAIRS = {"ob/BurnerStartsPair", "ob/BurnerHoursPair", "ob/OilConsumptionPair"}
CIRCUITS = ["bc1", "bc2", "ka", "em1", "em2", "em3", "fs1", "fs2", "fs3", "broadcast"]


@pytest.fixture(scope="module")
def model():
    return Model.load()


def test_the_bundled_release(model):
    assert release_of(model.version) == "5.0.0" and model.commit == "7df1537e"
    assert len(model.messages) == 3482 and len(model.hypotheses) == 1006


def test_the_former_hypotheses_are_ordinary_messages(model):
    assert len(PROMOTED) == 42 and PROMOTED <= set(model.messages) and not PROMOTED & set(model.hypotheses)
    for key in PROMOTED:
        message = model.messages[key]
        assert message.read and not message.experimental and message.level is None, key
        assert (message.write is not None) is (key in OPENED), key
    entities = [e for e in model.value_entities if e.message.key in PROMOTED]
    assert {e.message.key for e in entities} == PROMOTED and len(entities) == 42
    assert {e.platform for e in entities} == {"sensor", "binary_sensor"}
    assert {e.message.key for e in entities if e.enabled_default} == ENABLED
    assert not PROMOTED & {d.message.key for d in model.experimental_entities}
    assert PROMOTED & {d.message.key for d in model.setting_entities} == OPENED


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


def _experimental(registry, entry, key: str, object_id: str, name: str = "x (experimental, unverified)") -> str:
    """The registry entry the experimental reads of 2.7 left for a hypothesis of 4.1.0."""
    return registry.async_get_or_create(
        "sensor", DOMAIN, f"{entry.entry_id}_{key}/value", config_entry=entry, suggested_object_id=object_id,
        original_name=name, disabled_by=er.RegistryEntryDisabler.INTEGRATION).entity_id


@pytest.mark.parametrize("removed", [False, True], ids=["reads still on", "reads turned off since"])
async def test_a_former_experimental_sensor_left_disabled_becomes_an_ordinary_one(hass, fake, removed):
    """Its entity id loses the experimental suffix, in any language, and it is enabled when an ordinary one is;
    Home Assistant restores a removed entry as it was, so both ways lead to the same entity."""
    entry = make_entry(hass, fake)
    registry = er.async_get(hass)
    old = {
        "fs3/CurrentStartOptimisation": "room_unit_3_current_start_optimisation_experimental_unverified",
        "fs3/WTCDelay": "room_unit_3_boiler_delay_experimental_unverified",
        "fs1/ErrorStatus": "telecommande_1_code_de_defaut_experimental_a_verifier",
        "fs2/InputH1Function": "raumgerat_2_funktion_h1_experimentell_ungepruft_2",
        "em2/RoomInfluenceP": "module_2_p_experimenteel_niet_geverifieerd",
    }
    for key, object_id in old.items():
        entity_id = _experimental(registry, entry, key, object_id)
        assert entity_id == f"sensor.{object_id}"
        if removed:
            registry.async_remove(entity_id)
    await setup(hass, entry)
    items = {key: registry.async_get(registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{key}/value"))
             for key in old}
    assert items["fs3/CurrentStartOptimisation"].entity_id == (
        "sensor.room_unit_heating_circuit_3_current_start_optimisation")
    assert items["fs3/WTCDelay"].entity_id == "sensor.room_unit_heating_circuit_3_boiler_delay"
    assert not [i.entity_id for i in items.values() if "experiment" in i.entity_id]
    assert {key for key, item in items.items() if item.disabled_by is None} == {"fs3/CurrentStartOptimisation"}
    # Home Assistant reloads the entry for the enabled one, which then has a state; nothing changes any more
    async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=RELOAD_AFTER_UPDATE_DELAY + 1))
    await hass.async_block_till_done()
    assert hass.states.get("sensor.room_unit_heating_circuit_3_current_start_optimisation") is not None
    for key, item in items.items():
        after = registry.async_get(item.entity_id)
        assert after is not None and after.disabled_by == item.disabled_by, key


async def test_a_former_experimental_sensor_the_user_changed_is_left_alone(hass, fake):
    entry = make_entry(hass, fake)
    registry = er.async_get(hass)
    suffix = "_experimental_unverified"
    enabled, disabled, named = (_experimental(registry, entry, f"{fs}/CurrentStartOptimisation", f"{fs}{suffix}")
                                for fs in ("fs1", "fs2", "fs3"))
    renamed = _experimental(registry, entry, "fs1/ErrorStatus", "my_fault_code")
    registry.async_update_entity(enabled, disabled_by=None)
    registry.async_update_entity(disabled, disabled_by=er.RegistryEntryDisabler.USER)
    registry.async_update_entity(named, name="My name")
    before = {e: registry.async_get(e).disabled_by for e in (enabled, disabled, named, renamed)}
    await setup(hass, entry)
    assert {e: registry.async_get(e).disabled_by for e in before} == before


async def test_an_experimental_sensor_of_a_hypothesis_keeps_its_marks(hass):
    """Still a hypothesis in 4.2.0: disabled, its entity id says experimental."""
    registry = er.async_get(hass)
    entry, bus, patches = await _mqtt(hass, "4.2.0", CIRCUITS, {"experimental_reads": {"enabled": True}})
    try:
        entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_em2/ChargingPump/value")
        assert entity_id.endswith("_experimental_unverified")
        assert registry.async_get(entity_id).disabled_by is er.RegistryEntryDisabler.INTEGRATION
    finally:
        await _close(hass, entry, patches)


async def test_an_ebusd_still_on_4_1_leaves_the_experimental_entity(hass, fake):
    """The message is missing from ebusd: nothing creates the ordinary entity yet, nothing is renamed or enabled."""
    fake.remove_message("fs3/CurrentStartOptimisation")
    entry = make_entry(hass, fake)
    registry = er.async_get(hass)
    old = _experimental(registry, entry, "fs3/CurrentStartOptimisation", "unit_3_experimental_unverified")
    await setup(hass, entry)
    assert registry.async_get(old).disabled_by is er.RegistryEntryDisabler.INTEGRATION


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
