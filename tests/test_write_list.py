"""A setting that reads more entries than may be written (`write.values`): the operating mode without BoilerStandby, the
hot-water priority without Sliding. The entry it may only read is shown and can be changed away from; asked for, it is
refused before anything is sent; and a write line that is not exactly the list of the metadata opens nothing."""
from __future__ import annotations

from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er, issue_registry as ir

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.ebusd import parse_definitions
from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.model import Model
from custom_components.weishaupt.mqtt_bridge import _mqtt_write_specs
from custom_components.weishaupt.panel import tree
from custom_components.weishaupt.writer import ConfirmationPending
from custom_components.weishaupt.writes import NOT_PART, write_specs
from ha_common import settled, state_of
from shapes import (FIELDS, INSTALLER, MODE, MODE_2, MODES, PRIORITIES, PRIORITY, REGISTERS, WRITE_VALUES, listed, load,
                    metadata, prepare)
from test_definitions_3_0 import _close, _mqtt
from test_ha_writes import log, sent, writing  # noqa: F401 (the fixture)

CIRCUITS = ["bc1", "ka", "em1", "em2", "fs1", "broadcast"]


def _loaded(key: str, fields: str) -> dict:
    circuit, name = key.split("/")
    address, ident = REGISTERS[key]
    return {circuit: parse_definitions(f"w,{circuit},{name},[WCRC] x,,{address},5023,{ident},{fields}")}


def _specs(data: dict, key: str, fields: str):
    """The spec over ebusd and the reason without one, the spec with the bridge and the reason."""
    model = Model.from_dict(data)
    specs, refused, _ = write_specs(model, _loaded(key, fields))
    bridged, why = _mqtt_write_specs(model, {key.split("/")[0]}, set(model.messages), 4, (4, 9, 0))
    return (specs.get(key), next((r.reason for r in refused if r.key == key), None)), (bridged.get(key), why.get(key))


@pytest.mark.parametrize("key", [PRIORITY, MODE, MODE_2])
def test_the_two_lists_of_a_setting(key):
    for spec, reason in _specs(metadata(), key, FIELDS[key]):
        assert reason is None
        assert spec.values == {int(raw): name for raw, name in WRITE_VALUES[key].items()}
        only_read = {name for raw, name in spec.read_values.items() if raw not in spec.values}
        assert only_read == {"Sliding" if key == PRIORITY else "BoilerStandby"}
        for name in only_read:  # what the device holds is known, whatever it is
            assert spec.read_values[spec.raw_of_text(name)] == name


def test_without_the_key_the_lists_are_the_same():
    model = Model.from_dict(metadata())
    _, bridged = _specs(metadata(), MODE, FIELDS[MODE])
    assert model.messages[MODE].write.values == MODES
    specs, _ = _mqtt_write_specs(model, {m.circuit for m in model.messages.values()}, set(model.messages), 4, (4, 9, 0))
    for key, spec in specs.items():
        assert (spec.values == spec.read_values) is (model.messages[key].write.values is None), key
    assert bridged[0].values != bridged[0].read_values


@pytest.mark.parametrize("fields", [
    f"value,m,SIN,{listed(MODES)};20=BoilerStandby,,",  # longer: the whole list
    "value,m,SIN,1=Standby;3=HeatingOperation,,",  # shorter
    f"value,m,SIN,{listed(MODES | {'13': 'Other'})},,",  # another name
    "value,m,SIN,,,", "value,m,TTQ,,,,ign,m,IGN:1,,,"])
def test_another_write_line_than_the_list_opens_nothing(fields):
    (spec, reason), _ = _specs(metadata(), MODE, fields)
    assert spec is None and reason == "ebusd loaded another write definition"


def test_a_shorter_line_without_the_key_opens_nothing():
    data = metadata()
    del data["messages"][MODE]["write"]["values"]
    (spec, reason), _ = _specs(data, MODE, FIELDS[MODE])
    assert spec is None and reason == "ebusd loaded another write definition"


@pytest.mark.parametrize("values", [{}, None, ["Standby"], {"2": "Standby"}, {"1": "Other"}, MODES | {"99": "New"}])
def test_a_list_that_is_not_part_of_the_field_opens_nothing(values):
    """Nor one that is no list: never taken for the whole list of the field."""
    data = metadata()
    data["messages"][MODE]["write"]["values"] = values
    line = f"value,m,SIN,{listed(values)},," if isinstance(values, dict) and values else FIELDS[MODE]
    for spec, reason in _specs(data, MODE, line):
        assert spec is None and reason == NOT_PART


def test_entries_on_a_number_open_nothing():
    data = metadata()
    data["messages"]["ka/BlockingTime"]["write"]["values"] = {"1": "One"}
    model = Model.from_dict(data)
    assert _mqtt_write_specs(model, {"ka"}, set(model.messages), 4, (4, 9, 0))[1]["ka/BlockingTime"] == NOT_PART
    assert {r.key: r.reason for r in write_specs(model, {})[1]}["ka/BlockingTime"] != NOT_PART  # no write line at all


# ---- in Home Assistant, over ebusd ----------------------------------------------------------------------------------

def _select(hass, entry, key: str) -> str:
    return er.async_get(hass).async_get_entity_id("select", DOMAIN, f"{entry.entry_id}_{key}/value")


async def _choose(hass, entity_id: str, option: str) -> None:
    await hass.services.async_call("select", "select_option", {"entity_id": entity_id, "option": option}, blocking=True)


async def test_a_mode_that_may_only_be_read_is_shown_and_left(hass, fake, log):
    prepare(hass, fake)
    fake.reads[MODE] = "BoilerStandby"
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    fake.commands.clear()
    entity_id = _select(hass, entry, MODE)
    options = ["standby", "heating_operation", "setback_operation", "holiday_summer", "heating_program1",
               "heating_program2", "heating_program3"]
    state = hass.states.get(entity_id)
    assert state.state == "boiler_standby" and state.attributes["options"] == [*options, "boiler_standby"]
    # asked for: refused, whoever asks, before any request
    with pytest.raises(ServiceValidationError) as refused:
        await _choose(hass, entity_id, "boiler_standby")
    assert refused.value.translation_key == "value_not_writable"
    assert refused.value.translation_placeholders["value"] == "Boiler standby (WTC)"
    assert refused.value.translation_placeholders["allowed"].startswith("Standby, Heating, Setback, Holiday / summer")
    assert "Boiler standby" not in refused.value.translation_placeholders["allowed"]
    for value in (20, 2, 99, 3.5):
        for confirmed in (False, True):
            with pytest.raises(WriteRefused) as err:
                await writer.async_write(MODE, value, None, confirmed=confirmed)
            assert err.value.code == "value_not_writable"
    assert fake.commands == [] and fake.writes == [] and writer.pending == {}
    # changed to one that may be written: its own confirmation, though a user-level setting, then the telegram
    await _choose(hass, entity_id, "heating_operation")
    assert fake.writes == []
    issue = next(i for i in ir.async_get(hass).issues.values() if i.translation_key == "confirm_write")
    shown = issue.translation_placeholders
    assert (shown["current"], shown["requested"]) == ("Boiler standby (WTC)", "Heating")
    assert "Boiler standby" not in shown["allowed"]
    done = await writer.async_confirm(issue.data["pending"], None)
    assert (done["result"], done["before"], done["requested"], done["read_back"]) == ("ok", 20, 3, 3)
    assert [w[:2] for w in fake.writes] == [("ff", "fs1")] and fake.writes[0][2].endswith("12010300")
    assert writer.changes[-1]["before"] == "Boiler standby (WTC)" and writer.changes[-1]["after"] == "Heating"
    await hass.async_block_till_done()
    state = hass.states.get(entity_id)
    assert state.state == "heating_operation" and state.attributes["options"] == options  # it left the options


async def test_the_sensor_keeps_its_entity_beside_the_select(hass, fake, log, entity_registry_enabled_by_default):
    """A setting that becomes writable gets a select of its own; the sensor of the reading is the one it was."""
    registry = er.async_get(hass)
    entry, _ = await writing(hass, fake, log)
    before = {key: registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{key}/value") for key in REGISTERS}
    prepare(hass, fake)
    fake.reads[PRIORITY] = "Sliding"
    await hass.config_entries.async_reload(entry.entry_id)
    await settled(hass, entry)
    for key, sensor in before.items():
        assert sensor is not None
        assert registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{key}/value") == sensor
    assert state_of(hass, entry, f"{PRIORITY}/value").state == "sliding"
    select = state_of(hass, entry, f"{PRIORITY}/value", "select")
    assert select.state == "sliding" and select.attributes["options"] == ["priority", "sliding", "parallel"]


async def test_another_line_in_ebusd_keeps_the_setting_read_only(hass, fake, log):
    prepare(hass, fake)
    load(fake, MODE, f"value,m,SIN,{listed(MODES)};20=BoilerStandby,,")
    entry, writer = await writing(hass, fake, log)
    assert MODE not in writer.specs and MODE_2 in writer.specs
    assert _select(hass, entry, MODE) is None
    with pytest.raises(WriteRefused) as err:
        await writer.async_request(MODE, 3, None)
    assert err.value.code == "not_writable" and fake.writes == []


async def test_the_panel_offers_what_may_be_written(hass, fake, log, hass_ws_client):
    prepare(hass, fake)
    fake.reads[PRIORITY] = "Sliding"
    entry, _ = await writing(hass, fake, log)
    await settled(hass, entry)
    fake.commands.clear()
    rows = {row["message"]: row for device in tree(hass, entry.runtime_data)["devices"] for row in device["rows"]}
    row = rows[PRIORITY]
    assert set(row["values"]) == {"Priority", "Sliding", "Parallel"}  # what a read may show
    assert {o["raw"]: o["name"] for o in row["writable"]["options"]} == {0: "Priority", 2: "Parallel"}
    client = await hass_ws_client(hass)
    ask = {"type": "weishaupt/panel/write", "entry_id": entry.entry_id, "key": PRIORITY}
    told = {}
    for number, (value, language) in enumerate(((1, "en"), (1, "fr"), (1, "de"), (1, "nl"), (2, "en")), 1):
        await client.send_json({"id": number, "value": value, "language": language, **ask})
        told[value, language] = (await client.receive_json())["result"]
    assert {t["code"] for (value, _), t in told.items() if value == 1} == {"value_not_writable"}
    assert told[1, "en"]["message"] == "Sliding cannot be set. Allowed values: Priority, Parallel."
    assert told[1, "fr"]["message"] == "Mobile ne peut pas être réglé. Valeurs autorisées : Priorité, Parallèle."
    assert told[1, "de"]["message"] == "Gleitend kann nicht eingestellt werden. Zulässige Werte: Vorrang, Parallel."
    assert told[1, "nl"]["message"] == "Glijdend kan niet worden ingesteld. Toegelaten waarden: Voorrang, Parallel."
    assert told[2, "en"]["status"] == "confirm"
    shown = told[2, "en"]["placeholders"]
    assert (shown["current"], shown["requested"], shown["allowed"]) == ("Sliding", "Parallel", "Priority, Parallel")
    assert sent(fake) == [] and fake.commands == []


# ---- through the bridge ---------------------------------------------------------------------------------------------

def _levels(**changed: str) -> dict[str, str]:
    return {key: "installer" if key in INSTALLER else "user" for key in REGISTERS} | changed


async def _bridge(hass, levels: dict[str, str] | None = None):
    prepare(hass)
    entry, bus, patches = await _mqtt(hass, "4.13.0", CIRCUITS, levels=levels)
    entry.runtime_data.writer.set_switch(True)
    await hass.async_block_till_done()
    bus.published.clear()
    return entry, bus, patches


async def test_a_change_through_the_bridge(hass):
    """Names both ways; `set` for the operating mode, after the confirmation of the integration; the installer topic with
    `confirm` for the priority, a setting of the installer."""
    entry, bus, patches = await _bridge(hass, _levels())
    try:
        writer = entry.runtime_data.writer
        entry.runtime_data.async_read_now = AsyncMock()  # the read before the question (`test_installer_choices`)
        bus.emit("weishaupt/fs1/state", {"OperatingMode": "BoilerStandby"})
        bus.emit("weishaupt/ka/state", {"DHWLoadingPriority": "Sliding"})
        await hass.async_block_till_done()
        for key, held, wanted, topic, payload in (
                (MODE, 20, 3, "fs1/set", {"OperatingMode": "HeatingOperation"}),
                (PRIORITY, 1, 2, "ka/installer/set", {"DHWLoadingPriority": "Parallel", "confirm": True})):
            entity_id = _select(hass, entry, key)
            name = writer.specs[key].read_values[held]
            assert hass.states.get(entity_id).state in ("boiler_standby", "sliding")
            with pytest.raises(WriteRefused) as err:
                await writer.async_write(key, held, None, confirmed=True)
            assert err.value.code == "value_not_writable"
            with pytest.raises(ConfirmationPending) as pending:
                await writer.async_request(key, wanted, None, inline=True)
            assert bus.published == [] and writer.guard.writes_last_hour() == (key == PRIORITY)
            answer = {"status": "ok", "before": name, "after": writer.specs[key].values[wanted]}
            with patch.object(writer, "_publish_and_wait", AsyncMock(return_value=answer)) as published:
                done = await writer.async_confirm(pending.value.pending_id, None)
            published.assert_awaited_once_with(f"weishaupt/{topic}", payload)
            assert (done["before"], done["read_back"], done["result"]) == (held, wanted, "ok")
    finally:
        await _close(hass, entry, patches)


async def test_a_bridge_that_does_not_take_the_setting(hass):
    """An older bridge calls it read only: refused here, nothing published. Before its metadata came, it is asked."""
    entry, bus, patches = await _bridge(hass)
    try:
        writer = entry.runtime_data.writer
        entry.runtime_data.async_read_now = AsyncMock()  # the read before the question (`test_installer_choices`)
        with pytest.raises(ConfirmationPending) as pending:
            await writer.async_request(MODE, 3, None, inline=True)
        bus.emit("weishaupt/bridge/metadata", {"messages": {
            key: {"mqtt_level": level} for key, level in _levels(**{MODE: "readonly"}).items()}})
        await hass.async_block_till_done()
        for ask in (writer.async_confirm(pending.value.pending_id, None), writer.async_request(MODE, 3, None)):
            with pytest.raises(WriteRefused) as err:
                await ask
            assert err.value.code == "not_writable" and "bridge" in err.value.placeholders["reason"]
        assert bus.published == [] and writer.guard.writes_last_hour() == 0
        with pytest.raises(ConfirmationPending):  # the others are not concerned
            await writer.async_request(MODE_2, 3, None, inline=True)
        # the slots of a program have no level of a setting there, and are written all the same
        first = writer.programs["fs1/heating1"].day_keys(1)[0]
        bus.emit("weishaupt/bridge/metadata", {"messages": {first: {"mqtt_level": "readonly"}}})
        with patch.object(writer, "_publish_and_wait", AsyncMock(return_value={"status": "ok"})) as published:
            await writer.async_set_program("fs1/heating1", {1: "06:30-18:00"}, None)
        published.assert_awaited_once()
        refused = {"status": "refused", "reason": "not_writable", "detail": "read only"}
        entry.runtime_data.bridge_levels = {}
        with patch.object(writer, "_publish_and_wait", AsyncMock(return_value=refused)):
            with pytest.raises(WriteRefused) as err:
                await writer.async_write(MODE, 3, None, confirmed=True)
        assert err.value.code == "not_writable" and err.value.placeholders["reason"] == "read only"
    finally:
        await _close(hass, entry, patches)


