"""Definitions 4.4.0: the room sensor correction of a remote control WCM-FB (`fs1`, read only until 4.9.0) and two hypotheses of the
solar controller WRSol 2.40 (`wrsol` at fc), which stay behind the experimental reads of the bridge."""
from __future__ import annotations

from homeassistant.const import EntityCategory, UnitOfTemperature
from homeassistant.helpers import entity_registry as er, issue_registry as ir

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.model import Model
from defs31 import release_of
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_0 import _close, _mqtt

KEY = "fs1/RoomSensorCorrection"
VALUE = f"{KEY}/value"
HYPOTHESES = {"wrsol/ErrorBits"}  # 4.5.0 made the other one of 4.4.0, CollectorPowerRaw, public


def test_the_release():
    model = Model.load()
    assert release_of(model.version) == "4.13.0"
    (entity,) = [e for e in model.value_entities if e.message.key == KEY]
    assert not entity.enabled_default and model.messages[KEY].writable  # 4.9.0
    assert HYPOTHESES <= set(model.hypotheses)
    assert not HYPOTHESES & {e.message.key for e in model.value_entities}


async def test_the_correction_is_a_diagnostic_sensor(hass, fake, entity_registry_enabled_by_default):
    """The reading of the release: ef ff, -1.7 K; a difference, so no conversion to an absolute temperature."""
    fake.reads[KEY] = "-1.7"
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    state = state_of(hass, entry, VALUE)
    assert float(state.state) == -1.7 and state.attributes["unit_of_measurement"] == UnitOfTemperature.KELVIN
    registry = er.async_get(hass)
    entity = registry.async_get(registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{VALUE}"))
    assert entity.entity_category is EntityCategory.DIAGNOSTIC
    assert entry.runtime_data.mismatches == [] and not ir.async_get(hass).issues


async def test_an_ebusd_still_on_4_3_is_named_in_a_repair(hass, fake):
    fake.remove_message(KEY)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    assert [(m.key, m.reason) for m in entry.runtime_data.mismatches] == [(KEY, "missing")]
    issue = ir.async_get(hass).async_get_issue(DOMAIN, f"definitions_mismatch_{entry.entry_id}")
    assert issue is not None and issue.severity is ir.IssueSeverity.WARNING


async def test_through_a_bridge_still_on_4_3(hass):
    """The add-on 0.10.0 does not publish it: an entity without a value, no repair."""
    entry, bus, patches = await _mqtt(hass, "4.3.0", ["fs1", "ka", "broadcast"])
    try:
        bus.emit("weishaupt/fs1/state", {"RoomNormalTemp": 21.0})
        await hass.async_block_till_done()
        registry = er.async_get(hass)
        assert registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{VALUE}") is not None
        assert not ir.async_get(hass).issues
    finally:
        await _close(hass, entry, patches)
