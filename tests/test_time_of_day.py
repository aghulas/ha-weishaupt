"""A setting that is a time of day in quarters of an hour (`LegionellaStartTime`): a time entity, `HH:MM` everywhere and
never a number of quarters, the low byte of the register on the bus, a time that is not a quarter refused and not
rounded."""
from __future__ import annotations

from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er, issue_registry as ir

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.diagnostics import async_get_config_entry_diagnostics
from custom_components.weishaupt.ebusd import parse_definitions
from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.model import Model
from custom_components.weishaupt.mqtt_bridge import _mqtt_write_specs
from custom_components.weishaupt.panel import tree
from custom_components.weishaupt.writer import ConfirmationPending, WriteFailed
from custom_components.weishaupt.writes import TIME_RANGE, TimeSpec, crc, time_text, write_specs
from ha_common import settled, state_of
from shapes import FIELDS, REGISTERS, START, START_1, load, metadata, prepare
from test_definitions_3_0 import _close, _mqtt
from test_ha_writes import log, sent, writing  # noqa: F401 (the fixture)
from test_write_list import CIRCUITS, _levels


def _spec(fields: str = FIELDS[START], data: dict | None = None):
    model = Model.from_dict(data or metadata())
    line = f"w,ka,LegionellaStartTime,[WCRC] x,,15,5023,d5f4fd,{fields}"
    specs, refused, _ = write_specs(model, {"ka": parse_definitions(line)})
    bridged, why = _mqtt_write_specs(model, {"ka"}, set(model.messages), 4, (4, 9, 0))
    return specs.get(START), next((r.reason for r in refused if r.key == START), None), bridged.get(START), why.get(START)


def test_the_telegram_and_the_readings():
    spec, _, bridged, _ = _spec()
    assert isinstance(spec, TimeSpec) and isinstance(bridged, TimeSpec) and bridged.installer
    for text, raw, data in (("00:00", 0, "0000"), ("00:15", 1, "0100"), ("22:15", 89, "5900"), ("23:45", 95, "5f00")):
        body = f"f4fd{data}"
        assert spec.telegram(raw) == f"15502305{crc(bytes.fromhex(body)):02x}{body}"
        assert spec.raw_of_text(text) == raw and spec.shown(spec.value_of(raw)) == text
    # midnight as ebusd prints the byte 00, and what a device may hold though it is not written
    assert spec.raw_of_text("-:-") == 0 and spec.raw_of_text("24:00") == 96
    for text in ("-", "", "22:10", "24:15", "25:00", "22:15:00", "89", "Outside", "a22:15"):
        assert spec.raw_of_text(text) is None
    for value in (96, -1, 88.5, 89.001):
        with pytest.raises(ValueError):
            spec.telegram(value)
    assert [time_text(v) for v in (89, 1330 / 15, 89 + 30 / 900, 96, -1, float("nan"))] == [
        "22:15", "22:10", "22:15:30", "24:00", "-1", "nan"]


@pytest.mark.parametrize("fields", [
    "value,m,TTQ,,,", "value,m,TTQ,,,,ign,m,IGN:2,,,", "value,m,TTH,,,,ign,m,IGN:1,,,", "value,m,SIN,,,",
    "value,m,TTQ,2,,,ign,m,IGN:1,,,", "ign,m,IGN:1,,,,value,m,TTQ,,,", "value,m,TTQ,,,,other,m,UCH,,,"])
def test_another_write_line_opens_nothing(fields):
    spec, reason, _, _ = _spec(fields)
    assert spec is None and reason == "ebusd loaded another write definition"


@pytest.mark.parametrize("place", ["field", "write"])
def test_a_range_this_version_does_not_know_opens_nothing(place):
    data = metadata()
    message = data["messages"][START]
    (message["fields"][0] if place == "field" else message["write"]).update(min=20, max=80)
    spec, reason, bridged, why = _spec(data=data)
    assert spec is None and bridged is None and reason == why == TIME_RANGE


# ---- in Home Assistant, over ebusd ----------------------------------------------------------------------------------

def _time(hass, entry, key: str = START) -> str | None:
    return er.async_get(hass).async_get_entity_id("time", DOMAIN, f"{entry.entry_id}_{key}/value")


async def _set(hass, entity_id: str, text: str) -> None:
    await hass.services.async_call("time", "set_value", {"entity_id": entity_id, "time": text}, blocking=True)


async def test_a_time_set_and_read_back(hass, fake, log):
    prepare(hass, fake)
    fake.reads[START] = "03:30"
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    fake.commands.clear()
    entity_id = _time(hass, entry)
    assert _time(hass, entry, START_1) and er.async_get(hass).async_get(entity_id).original_name.endswith(" (setting)")
    assert hass.states.get(entity_id).state == "03:30:00"
    await _set(hass, entity_id, "22:15")
    assert fake.writes == [] and sent(fake) == []  # a regulation setting: its confirmation first
    issue = next(i for i in ir.async_get(hass).issues.values() if i.translation_key == "confirm_write")
    shown = issue.translation_placeholders
    assert (shown["current"], shown["requested"], shown["minimum"], shown["maximum"], shown["step"]) == (
        "03:30", "22:15", "00:00", "23:45", "15 minutes")
    assert shown["allowed"] == "00:00 to 23:45, step 15 minutes"
    assert hass.states.get(entity_id).attributes["pending"] == "22:15"
    waiting = (await async_get_config_entry_diagnostics(hass, entry))["writes"]["pending"]
    assert [p["value"] for p in waiting] == ["22:15"]

    from homeassistant.components.repairs import repairs_flow_manager
    from homeassistant.setup import async_setup_component
    assert await async_setup_component(hass, "repairs", {})
    manager = repairs_flow_manager(hass)
    flow = await manager.async_init(DOMAIN, data={"issue_id": issue.issue_id})
    result = await manager.async_configure(flow["flow_id"], {})
    assert result["description"] == "written" and result["description_placeholders"]["read_back"] == "22:15"
    assert [w[:2] for w in fake.writes] == [("ff", "ka")] and fake.writes[0][2].endswith("f4fd5900")
    entry.runtime_data.notify(START)  # the attribute of the last write comes with the next state
    state = hass.states.get(entity_id)
    last = state.attributes["last_write"]
    assert state.state == "22:15:00"
    assert (last["before"], last["requested"], last["read_back"], last["result"]) == ("03:30", "22:15", "22:15", "ok")
    change = writer.changes[-1]
    assert (change["before"], change["after"], change["read_back"]) == ("03:30", "22:15", "22:15")
    assert writer.guard.writes_last_hour() == 1
    with pytest.raises(WriteRefused) as err:  # the rate limit counts it as any write
        await writer.async_write(START, 90, None, confirmed=True)
    assert err.value.code == "register_interval"


@pytest.mark.parametrize(("text", "shown"), [("22:10", "22:10"), ("22:15:30", "22:15:30"), ("23:50", "23:50")])
async def test_a_time_that_is_no_quarter_is_refused(hass, fake, log, text, shown):
    prepare(hass, fake)
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    fake.commands.clear()
    with pytest.raises(ServiceValidationError) as err:
        await _set(hass, _time(hass, entry), text)
    assert err.value.translation_key == "off_step"
    assert err.value.translation_placeholders == {"value": shown, "step": "15 minutes", "minimum": "00:00"}
    assert fake.commands == [] and writer.pending == {}


async def test_the_end_of_the_day(hass, fake, log, entity_registry_enabled_by_default):
    """24:00 held by the device: its sensor shows it, the time is unknown, and another can be set, midnight included;
    24:00 itself is never written."""
    prepare(hass, fake)
    fake.reads[START] = "24:00"
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    assert state_of(hass, entry, f"{START}/value").state == "24:00"
    assert hass.states.get(_time(hass, entry)).state == "unknown"
    fake.commands.clear()
    for value in (96, -4):
        with pytest.raises(WriteRefused) as err:
            await writer.async_write(START, value, None, confirmed=True)
        assert err.value.code == "out_of_bounds"
        assert (err.value.placeholders["minimum"], err.value.placeholders["maximum"]) == ("00:00", "23:45")
    assert fake.commands == []
    done = await writer.async_write(START, 0, None, confirmed=True)
    assert (done["before"], done["requested"], done["read_back"], done["result"]) == ("24:00", "00:00", "00:00", "ok")
    await hass.async_block_till_done()
    assert hass.states.get(_time(hass, entry)).state == "00:00:00"
    assert state_of(hass, entry, f"{START}/value").state == "00:00"


@pytest.mark.parametrize("answer", ["-", "ERR: read timeout", "24:15"])
async def test_no_usable_time_before_no_write(hass, fake, log, answer):
    prepare(hass, fake)
    fake.reads[START] = answer
    entry, writer = await writing(hass, fake, log)
    assert hass.states.get(_time(hass, entry)).state == "unknown"
    with pytest.raises(WriteRefused) as err:
        await writer.async_write(START, 89, None, confirmed=True)
    assert err.value.code == "read_failed" and fake.writes == []


async def test_a_time_not_taken_over(hass, fake, log):
    prepare(hass, fake)
    fake.reads[START] = "03:30"
    fake.not_taken.add(START)
    _, writer = await writing(hass, fake, log)
    with pytest.raises(WriteFailed) as err:
        await writer.async_write(START, 89, None, confirmed=True)
    assert err.value.code == "not_taken"
    assert (err.value.placeholders["requested"], err.value.placeholders["read_back"]) == ("22:15", "03:30")


async def test_read_only_the_setting_stays_the_sensor_it_is(hass, fake, log, entity_registry_enabled_by_default):
    """With the bundled definitions, or an ebusd that lists no write line or another one: no time entity. The sensor
    has the same entity before and after the setting can be written."""
    prepare(hass, fake)
    load(fake, START, "value,m,UIN,,,")
    entry, writer = await writing(hass, fake, log)
    sensor = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{START}/value")
    assert _time(hass, entry) is None and START not in writer.specs and _time(hass, entry, START_1)
    load(fake, START)
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert _time(hass, entry)
    assert er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{START}/value") == sensor


async def test_the_panel_offers_the_quarters(hass, fake, log, hass_ws_client):
    prepare(hass, fake)
    fake.reads[START] = "03:30"
    entry, _ = await writing(hass, fake, log)
    await settled(hass, entry)
    row = next(row for device in tree(hass, entry.runtime_data)["devices"] for row in device["rows"]
               if row["message"] == START)
    writable = row["writable"]
    assert row["type"] == "TTQ" and row["entity_id"] == _time(hass, entry)
    assert (writable["offered"], writable["minimum"], writable["maximum"], writable["step"]) == (True, None, None, None)
    assert len(writable["options"]) == 96 and writable["options"][89] == {
        "raw": 89, "name": "22:15", "label": {"en": "22:15"}}
    # midnight, the byte 00, is the first of them
    entry.runtime_data.store(START, ("-:-",))
    assert entry.runtime_data.reading(START) == ("00:00",) and writable["options"][0]["name"] == "00:00"
    client = await hass_ws_client(hass)

    async def ask(number: int, **message):
        await client.send_json({"id": number, "entry_id": entry.entry_id, **message})
        return (await client.receive_json())["result"]

    french = await ask(1, type="weishaupt/panel/write", key=START, value=88.5, language="fr")
    assert (french["code"], french["message"]) == ("off_step", "22:07:30 n'est pas sur un pas de 15 minutes depuis 00:00.")
    german = await ask(2, type="weishaupt/panel/write", key=START, value=96, language="de")
    assert german["message"] == "24:00 liegt außerhalb des zulässigen Bereichs 00:00 bis 23:45."
    dutch = await ask(3, type="weishaupt/panel/write", key=START, value=89, language="nl")
    assert dutch["placeholders"]["allowed"] == "00:00 tot 23:45, stap 15 minuten"
    done = await ask(4, type="weishaupt/panel/confirm", pending_id=dutch["pending_id"])
    assert (done["status"], done["before"], done["after"], done["read_back"]) == ("written", "03:30", "22:15", "22:15")


# ---- through the bridge ---------------------------------------------------------------------------------------------

async def test_a_time_through_the_bridge(hass):
    prepare(hass)
    entry, bus, patches = await _mqtt(hass, "4.12.0", CIRCUITS, levels=_levels())
    try:
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        bus.emit("weishaupt/ka/state", {"LegionellaStartTime": "03:30"})
        await hass.async_block_till_done()
        bus.published.clear()
        entity_id = _time(hass, entry)
        assert hass.states.get(entity_id).state == "03:30:00" and set(writer.specs) >= set(REGISTERS)
        with pytest.raises(ServiceValidationError):
            await _set(hass, entity_id, "22:10")
        answers = ({"status": "ok", "before": "03:30", "after": "22:15"},
                   {"status": "not_taken", "before": "03:30", "after": "03:30"},
                   {"status": "refused", "reason": "invalid_step", "detail": "not a quarter of an hour"})
        for answer in answers:
            with pytest.raises(ConfirmationPending) as pending:
                await writer.async_request(START, 89, None, inline=True)
            assert bus.published == []
            writer.guard._last_by_register.clear()  # as if the 10 s between two writes had passed
            with patch.object(writer, "_publish_and_wait", AsyncMock(return_value=answer)) as published:
                try:
                    done = await writer.async_confirm(pending.value.pending_id, None)
                except WriteFailed as err:
                    assert (err.code, answer["status"]) in (("not_taken", "not_taken"), ("write_failed", "refused"))
                    if err.code == "not_taken":
                        assert (err.placeholders["requested"], err.placeholders["read_back"]) == ("22:15", "03:30")
                else:
                    assert (done["before"], done["requested"], done["read_back"]) == ("03:30", "22:15", "22:15")
            published.assert_awaited_once_with("weishaupt/ka/installer/set",
                                               {"LegionellaStartTime": "22:15", "confirm": True})
        assert writer.changes[0]["after"] == "22:15" and writer.guard.writes_last_hour() == 3
        # a device without a value: nothing is written over it
        bus.emit("weishaupt/ka/state", {"LegionellaStartTime": None})
        writer.guard._last_by_register.clear()
        with pytest.raises(WriteRefused) as err:
            await writer.async_write(START, 89, None, confirmed=True)
        assert err.value.code == "read_failed" and bus.published == []
    finally:
        await _close(hass, entry, patches)


# ---- the translations of a release that has them --------------------------------------------------------------------

def test_the_names_are_generated_once_a_time_is_writable(tmp_path):
    import importlib.util
    import json
    from pathlib import Path
    root = Path(__file__).resolve().parent.parent
    module = importlib.util.spec_from_file_location("vendor_metadata", root / "scripts" / "vendor_metadata.py")
    script = importlib.util.module_from_spec(module)
    module.loader.exec_module(script)
    model_module = script.load_model_module()
    (tmp_path / "metadata.json").write_text(json.dumps(metadata()), encoding="utf-8")
    script.PACKAGE = tmp_path
    names = {language: script.translations(model_module, language)["entity"] for language in
             ("en", "fr", "de", "nl", "pl", "it")}
    assert {language: entity["time"]["manager_legionellastarttime"]["name"] for language, entity in names.items()} == {
        "en": "Legionella start time (setting)", "fr": "Heure anti-légionelle (réglage)",
        "de": "Legionellen Zeitpunkt (Einstellung)", "nl": "Legionellen tijdstip (instelling)",
        "pl": "Godzina ochrony przed legionellą (setting)", "it": "Ora di inizio antilegionella (setting)"}
    for entity in names.values():  # every entry that may be read has its label in the select too
        assert set(entity["select"]["manager_dhwloadingpriority"]["state"]) == {"priority", "sliding", "parallel"}
    data = metadata("ka/DHWLoadingPriority")
    data["messages"]["fs3/LegionellaStartTime"].pop("write", None)  # the third of 4.9.0, not one of `shapes`
    (tmp_path / "metadata.json").write_text(json.dumps(data), encoding="utf-8")
    assert "time" not in script.translations(model_module, "en")["entity"]
