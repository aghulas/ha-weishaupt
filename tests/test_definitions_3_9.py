"""Definitions 3.9.0 in Home Assistant: the room units' holiday years become settings (0 to 99), ErrorId is renamed
HistorySelector (same entities), the storage tank switching difference is held to 1 to 7 K, the WRSol gains its
average pump speed and collector power; and an installation updated from 2.5.0 (definitions 3.8.0) keeps its
entities. Nothing here reaches a bus: the simulated ebusd and bridge keep what they would have sent."""
from __future__ import annotations

import asyncio
import json

import pytest
from homeassistant.helpers import entity_registry as er, issue_registry as ir

from custom_components.weishaupt import panel
from custom_components.weishaupt import yielded
from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.model import Model
from custom_components.weishaupt.writer import ConfirmationPending
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_0 import _close, _mqtt
from defs31 import fixture_text, release_of
from test_definitions_3_7 import _wrsol_at_15
from test_ha_writes import log, number_id, sent, writing  # noqa: F401 (the fixture)

ROOMS = ("fs1", "fs2", "fs3")
YEARS = [f"{room}/{name}" for room in ROOMS for name in ("HolidayStartYear", "HolidayEndYear")]
# 4.0.0-rc.2: room unit 2 reads the holiday period of room unit 1 (`shared_with`, no write line): its two years are
# read only, changed on room unit 1
SHARED_YEARS = [key for key in YEARS if key.startswith("fs2/")]
WRITABLE_YEARS = [key for key in YEARS if key not in SHARED_YEARS]
HISTORY = [f"{c}/HistorySelector" for c in ("em1", *ROOMS)]


def test_bundled_release():
    model = Model.load()
    assert release_of(model.version) == "4.10.1" and len(model.messages) == 3483  # 1035 of them hypotheses
    assert not [k for k in model.messages if k.endswith("/ErrorId")]
    for key in HISTORY:
        message = model.messages[key]
        assert message.renamed_from == f"{message.circuit}/ErrorId" and message.write is None
        assert message.kind == "diagnostic"


# ---- the holiday years: settings from 3.9.0 ----------------------------------------------------------------------

def test_the_holiday_years_have_a_range():
    model = Model.load()
    for key in SHARED_YEARS:
        message = model.messages[key]
        assert message.write is None and message.shared_with == key.replace("fs2/", "fs1/")
    for key in WRITABLE_YEARS:
        message = model.messages[key]
        fld = message.fields[0]
        # 4.0.0: user level (comfort), as the holiday days and months
        assert (fld.minimum, fld.maximum) == (0, 99) and message.write.risk == "comfort" and message.write.level is None
        assert message.write.source == "ff"


async def test_holiday_years_are_numbers(hass, fake, log):
    """Four numbers (user level from 4.0.0: written at once), next to the holiday days and months; the sensors stay.
    Room unit 2's two (4.0.0-rc.2: kept by room unit 1) are sensors only."""
    fake.reads |= dict.fromkeys(YEARS, "24")
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    for key in SHARED_YEARS:
        assert key not in writer.specs
        assert er.async_get(hass).async_get_entity_id("number", DOMAIN, f"{entry.entry_id}_{key}/value") is None
        assert er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{key}/value")
    for key in WRITABLE_YEARS:
        spec = writer.specs[key]
        assert (spec.minimum, spec.maximum, spec.step, spec.risk) == (0, 99, 1, "comfort"), key
        state = hass.states.get(number_id(hass, entry, key))
        assert state.attributes["min"] == 0 and state.attributes["max"] == 99 and state.attributes["step"] == 1
        assert state.state == "24.0"
    assert number_id(hass, entry, "fs1/HolidayEndYear") == "number.room_unit_heating_circuit_1_holiday_end_year_setting"
    assert not set(WRITABLE_YEARS) & set(writer.not_writable)


async def test_holiday_end_year_written_through_ebusd(hass, fake, log):
    """fs1 holiday end year 24 -> 26 from the number (user level from 4.0.0): written at once, no confirmation; the
    telegram of fs1 from ff, read back 26."""
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    fake.commands.clear()
    entity_id = number_id(hass, entry, "fs1/HolidayEndYear")
    await hass.services.async_call("number", "set_value", {"entity_id": entity_id, "value": 26}, blocking=True)
    assert not [i for i in ir.async_get(hass).issues.values() if i.translation_key == "confirm_write"]
    assert [(s, c) for s, c, _ in fake.writes] == [("ff", "fs1")]
    frame = fake.writes[0][2]
    assert frame.startswith("35502305") and frame.endswith("1a00"), frame  # to 35, register 3d 20 01, value 26
    assert hass.states.get(entity_id).state == "26.0" and hass.states.get(entity_id).attributes["pending"] is None


async def test_holiday_end_year_from_the_panel(hass, fake, log, hass_ws_client):
    """The panel row of the holiday end year: writable 0 to 99 at user level (4.0.0), written without a
    confirmation."""
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    rows = [r for d in panel.tree(hass, entry.runtime_data)["devices"] for r in d["rows"]]
    row = next(r for r in rows if r["message"] == "fs1/HolidayEndYear")
    assert row["writable"]["offered"] and row["writable"]["risk"] == "comfort" and row["writable"]["installer"] is False
    assert (row["writable"]["minimum"], row["writable"]["maximum"]) == (0, 99)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "weishaupt/panel/write", "entry_id": entry.entry_id,
                            "key": "fs1/HolidayEndYear", "value": 27})
    answer = (await client.receive_json())["result"]
    assert answer["status"] == "written" and [c for _, c, _ in fake.writes] == ["fs1"]
    assert entry.runtime_data.reading("fs1/HolidayEndYear") == ("27",)


@pytest.mark.parametrize("value", [100, 26.5, -1])
async def test_holiday_years_outside_the_range_are_refused(hass, fake, log, value):
    entry, writer = await writing(hass, fake, log)
    with pytest.raises(WriteRefused) as err:
        await writer.async_write("fs1/HolidayEndYear", value, None, confirmed=True)
    assert err.value.code in ("out_of_bounds", "off_step")
    assert fake.writes == []


async def test_holiday_years_without_the_writes_switch(hass, fake, log):
    """The writes switch off: the numbers are there, a change is refused."""
    entry, writer = await writing(hass, fake, log, switch=False)
    with pytest.raises(WriteRefused):
        await writer.async_request("fs1/HolidayEndYear", 26, None)
    assert fake.writes == []


async def _reply(bus, topic: str, target: str, before, read_back) -> None:
    for _ in range(100):
        await asyncio.sleep(0.01)
        for published, payload, _, _ in reversed(bus.published):
            data = json.loads(payload)
            if published == topic and "correlation_id" in data:
                bus.emit(topic.rsplit("/", 2)[0] + "/result", {
                    "status": "ok", "correlation_id": data["correlation_id"], "target": target,
                    "before": before, "read_back": read_back})
                return


async def test_holiday_end_year_written_over_the_bridge(hass, entity_registry_enabled_by_default):
    """weishaupt2mqtt on 3.9.0, where the holiday years are installer settings (its `bridge/metadata`), with this
    entry on 4.0.0, where they are user settings: confirmed first all the same, then sent by name to installer/set
    with confirm, the topic the bridge takes them on; nothing before."""
    entry, bus, patches = await _mqtt(hass, "3.9.0", levels={"fs1/HolidayEndYear": "installer"})
    try:
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        bus.emit("weishaupt/fs1/state", {"HolidayEndYear": 24})
        await hass.async_block_till_done()
        assert writer.specs["fs1/HolidayEndYear"].maximum == 99
        assert hass.states.get(number_id(hass, entry, "fs1/HolidayEndYear")).state == "24.0"
        with pytest.raises(ConfirmationPending) as pending:
            await writer.async_request("fs1/HolidayEndYear", 26, "user-1", inline=True)
        assert not [t for t, *_ in bus.published if t.startswith("weishaupt/fs1/")]
        task = asyncio.create_task(_reply(bus, "weishaupt/fs1/installer/set", "HolidayEndYear", 24, 26))
        done = await writer.async_confirm(pending.value.pending_id, "user-1")
        await task
        sent_ = [json.loads(p) for t, p, _, _ in bus.published if t == "weishaupt/fs1/installer/set"]
        assert len(sent_) == 1 and sent_[0]["HolidayEndYear"] == 26 and sent_[0]["confirm"] is True
        assert not [t for t, *_ in bus.published if t == "weishaupt/fs1/set"]  # not the comfort topic
        assert (done["before"], done["read_back"], done["result"]) == (24, 26, "ok")
    finally:
        await _close(hass, entry, patches)


async def test_a_bridge_on_3_8_does_not_offer_the_holiday_years(hass, entity_registry_enabled_by_default):
    """weishaupt2mqtt on 3.8.0 (add-on 0.5.1) has no range for the years and would refuse them: not offered, with
    the reason; the other settings are; ErrorId it publishes is read as HistorySelector."""
    entry, bus, patches = await _mqtt(hass, "3.8.0")
    try:
        writer = entry.runtime_data.writer
        assert "fs1/HolidayEndYear" not in writer.specs and "fs1/HolidayEndMonth" in writer.specs
        assert writer.not_writable["fs1/HolidayEndYear"] == "the bridge's definitions predate 3.9: no range there"
        assert er.async_get(hass).async_get_entity_id(
            "number", DOMAIN, f"{entry.entry_id}_fs1/HolidayEndYear/value") is None
        bus.emit("weishaupt/fs1/state", {"ErrorId": 3, "HolidayEndYear": 24})
        await hass.async_block_till_done()
        assert entry.runtime_data.reading("fs1/HistorySelector") == ("3",)
        assert entry.runtime_data.reading("fs1/HolidayEndYear") == ("24",)
    finally:
        await _close(hass, entry, patches)


async def test_the_add_on_updated_while_running_offers_the_holiday_years(hass, entity_registry_enabled_by_default):
    """The integration 2.6.0 first, the add-on updated to 0.5.2 (definitions 3.9.0) afterwards: the bridge announces
    3.9.0, the entry sets up again once, and the six numbers appear, nothing to do by hand."""
    from unittest.mock import patch
    entry, bus, patches = await _mqtt(hass, "3.8.0", ["fs1", "fs2", "fs3"])
    try:
        assert "fs1/HolidayEndYear" not in entry.runtime_data.writer.specs
        info = json.loads(bus.retained["weishaupt/bridge/info"])
        info["definitions_version"] = "3.9.0"
        bus.retained["weishaupt/bridge/info"] = json.dumps(info)
        with patch.object(hass.config_entries, "async_schedule_reload",
                          wraps=hass.config_entries.async_schedule_reload) as reload:
            bus.emit("weishaupt/bridge/info", info)
            await hass.async_block_till_done()
            assert reload.call_count == 1
        writer = entry.runtime_data.writer
        assert set(WRITABLE_YEARS) <= set(writer.specs) and not set(WRITABLE_YEARS) & set(writer.not_writable)
        assert not set(SHARED_YEARS) & set(writer.specs)
        for key in WRITABLE_YEARS:
            assert er.async_get(hass).async_get_entity_id("number", DOMAIN, f"{entry.entry_id}_{key}/value")
    finally:
        await _close(hass, entry, patches)


# ---- HistorySelector, the storage tank switching difference, the WRSol -------------------------------------------

async def test_history_selector_is_a_disabled_diagnostic(hass, fake, log):
    entry, _ = await writing(hass, fake, log)
    registry = er.async_get(hass)
    for key in HISTORY:
        entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{key}/value")
        item = registry.async_get(entity_id)
        assert item.disabled_by == er.RegistryEntryDisabler.INTEGRATION and item.entity_category == "diagnostic"
        assert er.async_get(hass).async_get_entity_id("number", DOMAIN, f"{entry.entry_id}_{key}/value") is None


async def test_calorifier_switch_difference_is_held_to_1_to_7(hass, fake, log):
    entry, writer = await writing(hass, fake, log)
    spec = writer.specs["ka/CalorifierSwitchDiff"]
    assert (spec.minimum, spec.maximum, spec.step) == (1, 7, 0.5)
    state = hass.states.get(number_id(hass, entry, "ka/CalorifierSwitchDiff"))
    assert (state.attributes["min"], state.attributes["max"]) == (1, 7)
    for value in (8, 7.5, 0.5):
        with pytest.raises(WriteRefused) as err:
            await writer.async_write("ka/CalorifierSwitchDiff", value, None, confirmed=True)
        assert err.value.code == "out_of_bounds"
    assert fake.writes == []


async def test_the_wrsol_collector_power_and_average_pump_speed(hass, fake):
    _wrsol_at_15(fake)
    for name in ("CollectorPower", "CollectorPumpAverageSpeed"):
        fake.reads[f"wrsol/{name}"] = fixture_text("wrsol", name)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    power = state_of(hass, entry, "wrsol/CollectorPower/value")
    speed = state_of(hass, entry, "wrsol/CollectorPumpAverageSpeed/value")
    assert power.attributes["unit_of_measurement"] == "kW" and power.attributes["device_class"] == "power"
    assert speed.attributes["unit_of_measurement"] == "%"
    assert (power.state, speed.state) == ("0.9", "28.7")  # the first telegrams of the release's fixtures


# ---- an installation updated from 2.5.0 (definitions 3.8.0) ------------------------------------------------------

async def test_update_from_2_5_keeps_the_entities(hass, fake, log):
    """The registry as 2.5.0 left it: the four ErrorId sensors (disabled diagnostics, one enabled by the user), the
    six holiday-year sensors, and a holiday-year number the user had named (from before 3.0, when the years were
    offered as `HolidayStartThird`: 2.5.0 kept its entry, a setting entity of the metadata, with no entity behind
    it, as no range made it writable). After the update: the ErrorId entities are those of HistorySelector, same
    entity ids; the holiday-year sensors unchanged; the numbers new, the named one taking its entity id back; no
    repair (one left by an earlier version is withdrawn), no orphan."""
    entry = make_entry(hass, fake, writes_enabled=True, telegram_db=log)
    registry = er.async_get(hass)

    def former(platform: str, key: str, object_id: str, **extra) -> str:
        return registry.async_get_or_create(platform, DOMAIN, f"{entry.entry_id}_{key}", config_entry=entry,
                                            suggested_object_id=object_id, **extra).entity_id

    errors = {key: former("sensor", f"{key.replace('HistorySelector', 'ErrorId')}/value",
                          f"{key.split('/')[0]}_error_id", disabled_by=er.RegistryEntryDisabler.INTEGRATION,
                          entity_category=er.EntityCategory.DIAGNOSTIC) for key in HISTORY}
    registry.async_update_entity(errors["fs1/HistorySelector"], disabled_by=None)  # enabled by the user
    years = {key: former("sensor", f"{key}/value", f"{key.replace('/', '_').lower()}",
                         disabled_by=er.RegistryEntryDisabler.INTEGRATION) for key in YEARS}
    named = former("number", "fs1/HolidayStartYear/value", "holiday_start_year_room_1")
    fake.reads["fs1/HolidayStartYear"] = "24"
    registry.async_update_entity(named, name="Holiday start year, room 1")
    ir.async_create_issue(hass, DOMAIN, f"stale_entities_{entry.entry_id}", is_fixable=False,
                          severity=ir.IssueSeverity.WARNING, translation_key="stale_entities",
                          translation_placeholders={"version": "3.8.0", "entities": named})

    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    for key, entity_id in errors.items():
        assert registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{key}/value") == entity_id
        old = key.replace("HistorySelector", "ErrorId")
        assert registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{old}/value") is None
        assert registry.async_get(entity_id).entity_category == "diagnostic"
    assert hass.states.get(errors["fs1/HistorySelector"]).state == "0"  # the one the user enabled reads on
    assert registry.async_get(errors["em1/HistorySelector"]).disabled_by == er.RegistryEntryDisabler.INTEGRATION
    for key, entity_id in years.items():
        assert registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{key}/value") == entity_id
        assert registry.async_get(entity_id).disabled_by == er.RegistryEntryDisabler.INTEGRATION
    assert number_id(hass, entry, "fs1/HolidayStartYear") == named
    assert hass.states.get(named).state == "24.0"
    assert {i.translation_key for i in ir.async_get(hass).issues.values() if i.domain == DOMAIN} \
        & {"stale_entities", "old_entities", "definitions_mismatch"} == set()
    keep = yielded(hub)
    prefix = f"{entry.entry_id}_"
    orphans = [e.entity_id for e in er.async_entries_for_config_entry(registry, entry.entry_id)
               if (e.domain, e.unique_id.removeprefix(prefix)) not in keep]
    assert orphans == []
    numbers = [e for e in er.async_entries_for_config_entry(registry, entry.entry_id)
               if e.domain == "number" and any(e.unique_id.endswith(f"_{k}/value") for k in YEARS)]
    assert len(numbers) == 4  # one each of room units 1 and 3, no duplicate beside the named one


async def test_ebusd_still_on_3_8_after_the_update(hass, fake, log):
    """The integration updated, ebusd still on the files of 3.8.0 (ErrorId, no HistorySelector): HistorySelector
    is missing there (the repair names it) and no entity is removed while ebusd's view is not complete; the renamed
    entities keep their ids for when ebusd loads 3.9.0. The holiday years are written as before (same register)."""
    for circuit in ("em1", *ROOMS):
        fake.definitions[circuit] = "\n".join(
            line.replace(",HistorySelector,", ",ErrorId,") for line in fake.definitions[circuit].splitlines())
        fake.reads[f"{circuit}/ErrorId"] = fake.reads.pop(f"{circuit}/HistorySelector")
    entry = make_entry(hass, fake, writes_enabled=True, telegram_db=log)
    registry = er.async_get(hass)
    kept = registry.async_get_or_create("sensor", DOMAIN, f"{entry.entry_id}_em1/ErrorId/value", config_entry=entry,
                                        suggested_object_id="em1_error_id").entity_id
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert {m.key for m in hub.mismatches if m.reason == "missing"} >= set(HISTORY)
    assert registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_em1/HistorySelector/value") == kept
    assert "fs1/HolidayEndYear" in hub.writer.specs
