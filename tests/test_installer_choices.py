"""The settings the definitions after 4.8.0 open beside those of `test_write_list` and `test_time_of_day`: the operating
mode of room unit 3, of heating module 3 and of the system manager (three modes), the inputs and outputs, the sequence of
the cascade, the type of a heating circuit. Nothing here knows them by name: they come from the metadata and from the
write lines of ebusd. What the integration does know is what else a device changes with two of them, and says so before
the confirmation."""
from __future__ import annotations

import json
from pathlib import Path
from unittest.mock import AsyncMock, patch

import custom_components.weishaupt
import pytest
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.setup import async_setup_component

from custom_components.weishaupt import writer as writer_module
from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.model import INSTALL_LEVEL, LANGUAGES, Model
from custom_components.weishaupt.panel import tree
from custom_components.weishaupt.writer import NOTE, ConfirmationPending
from custom_components.weishaupt.writes import SIDE_EFFECTS, side_effects
from defs471 import bundled, install
from ha_common import settled, wait_until
from shapes import FUNCTIONS, MANAGER_MODES, MODES, load_as_read, opened, unload
from test_definitions_3_0 import _close, _mqtt
from test_ha_writes import log, writing  # noqa: F401 (the fixture)

MODE_1, MODE_3, MODE_M3, MODE_KA = "fs1/OperatingMode", "fs3/OperatingMode", "em3/OperatingMode", "ka/OperatingMode"
# two outputs of the manager are written without the neutralisation pump, which they may read
LISTS = {MODE_1: MODES, MODE_3: MODES, MODE_M3: MODES, MODE_KA: MANAGER_MODES} | {
    f"ka/{name}": {raw: text for raw, text in bundled()["messages"][f"ka/{name}"]["fields"][0]["values"].items()
                   if text != "NeutralisationPump"} for name in ("OutputMFA1Function", "OutputVAFunction")}
USER = {MODE_1, MODE_3, MODE_M3}  # on the user level; everything else here is of the installer
START_3 = "fs3/LegionellaStartTime"
SHARED, KEPT = "fs2/InputH1Function", "fs1/InputH1Function"
KEYS = (*LISTS, *FUNCTIONS, START_3)
# register value -> the bytes after the length, as the devices took them (evidence record write-tests-3-2026-12-27 of the
# definitions, and write-tests-2 for the mode of room unit 3)
TAKEN = {"ka/OutputMFA2Function": (0, "18a4fd0000"), "ka/SequenceChange": (0, "e8edfd0000"),
         "ka/InputH1Function": (2, "40effd0200"), "ka/OutputMFA1Function": (0, "18f3fd0000"),
         "ka/OutputVAFunction": (0, "08f1fd0000"), "ka/InputN1Signal": (1, "90c2fd0100"),
         "fs1/InputH1Function": (1, "885b0a0100"), "fs3/InputH1Function": (1, "885b0a0100"),
         "fs1/HeatingCircuitType": (5, "2073090500"), "fs2/HeatingCircuitType": (5, "2073090500"),
         "fs3/HeatingCircuitType": (5, "2073090500"), MODE_KA: (5, "5c12010500"), MODE_3: (1, "7012010100")}
ADDRESS = {"ka": "15", "fs1": "35", "fs2": "75", "fs3": "f5"}


def _metadata() -> dict:
    data = bundled()
    for key in KEYS:
        opened(data, key, LISTS.get(key), install=key not in USER)
    data["messages"][SHARED].pop("write", None)
    data["messages"][SHARED]["shared_with"] = KEPT
    return data


def _prepare(hass, fake=None, levels: bool = True) -> dict:
    data = _metadata()
    install(hass, data)
    if not levels:  # an ebusd not granted `install` lists no write line of that level, whatever the setting
        for key, message in data["messages"].items():
            if (message.get("write") or {}).get("level") == INSTALL_LEVEL:
                unload(fake, key)
    for key in KEYS if fake is not None else ():
        if levels or key in USER:
            load_as_read(fake, key, LISTS.get(key))
        # the first entry that is not the one the test writes
        values = data["messages"][key]["fields"][0].get("values")
        if values:
            fake.reads[key] = next(name for raw, name in values.items() if int(raw) != TAKEN.get(key, (1,))[0])
    return data


def _id(hass, entry, key: str, platform: str = "select") -> str | None:
    return er.async_get(hass).async_get_entity_id(platform, DOMAIN, f"{entry.entry_id}_{key}/value")


async def test_every_one_is_offered_and_written_after_its_confirmation(hass, fake, log):
    data = _prepare(hass, fake)
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    assert set(KEYS) <= set(writer.specs), {key: writer.not_writable.get(key) for key in KEYS if key not in writer.specs}
    for key in KEYS:
        spec = writer.specs[key]
        assert _id(hass, entry, key, "time" if key == START_3 else "select") is not None, key
        if key != START_3:
            values = data["messages"][key]["fields"][0]["values"]
            assert spec.read_values == {int(raw): name for raw, name in values.items()}
            assert spec.values == {int(raw): name for raw, name in LISTS.get(key, values).items()}
    for key, (raw, telegram) in TAKEN.items():
        fake.writes.clear()
        with pytest.raises(ConfirmationPending) as pending:
            await writer.async_request(key, raw, None, inline=True)
        assert fake.writes == []
        done = await writer.async_confirm(pending.value.pending_id, None)
        circuit = key.partition("/")[0]
        assert done["result"] == "ok", key
        assert fake.writes == [("ff", circuit, f"{ADDRESS[circuit]}502305{telegram}")]


async def test_the_manager_takes_three_modes(hass, fake, log):
    """It may hold another one: shown, and left for one of the three."""
    _prepare(hass, fake)
    fake.reads[MODE_KA] = "HeatingProgram2"
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    entity_id = _id(hass, entry, MODE_KA)
    state = hass.states.get(entity_id)
    assert state.state == "heating_program2"
    assert state.attributes["options"] == ["standby", "holiday_summer", "heating_program1", "heating_program2"]
    for value in (3, 4, 12, 13, 20):
        with pytest.raises(WriteRefused) as refused:
            await writer.async_write(MODE_KA, value, None, confirmed=True)
        assert refused.value.code == "value_not_writable"
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call("select", "select_option", {"entity_id": entity_id, "option": "heating_program2"},
                                       blocking=True)
    assert fake.writes == []
    # the same mode of a room unit and of a module keeps its seven
    assert len(writer.specs[MODE_3].values) == len(writer.specs[MODE_M3].values) == 7


async def test_an_ebusd_without_the_installer_level(hass, fake, log):
    _prepare(hass, fake, levels=False)
    entry, writer = await writing(hass, fake, log)
    for key in KEYS:
        assert (key in writer.specs) is (key in USER), key
        if key not in USER:
            assert "level install" in writer.not_writable[key] and _id(hass, entry, key) is None


async def test_a_value_kept_by_another_room_unit(hass, fake, log):
    """`shared_with` without write conditions, as the definitions after 4.8.0 give it: read here, changed on the other."""
    _prepare(hass, fake)
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    assert KEPT in writer.specs and SHARED not in writer.specs
    assert _id(hass, entry, SHARED) is None and _id(hass, entry, SHARED, "sensor") is not None
    with pytest.raises(WriteRefused) as refused:
        await writer.async_write(SHARED, 1, None, confirmed=True)
    assert refused.value.code == "not_writable" and fake.writes == []
    rows = {row["message"]: row for device in tree(hass, entry.runtime_data)["devices"] for row in device["rows"]}
    assert rows[SHARED]["edited_on"]["key"] == KEPT and rows[SHARED]["writable"]["key"] == KEPT
    assert rows[KEPT]["edited_on"] is None and rows[KEPT]["writable"]["offered"]


# ---- through the bridge ----------------------------------------------------------------------------------------------

async def test_through_the_bridge(hass):
    _prepare(hass)
    entry, bus, patches = await _mqtt(hass, "5.0.0", ["bc1", "ka", "em2", "em3", "fs1", "fs2", "fs3", "broadcast"],
                                      levels={key: "user" if key in USER else "installer" for key in KEYS})
    try:
        writer = entry.runtime_data.writer
        entry.runtime_data.async_read_now = AsyncMock()  # this bridge does not answer a `refresh`
        writer.set_switch(True)
        await hass.async_block_till_done()
        assert set(KEYS) <= set(writer.specs) and SHARED not in writer.specs
        for key, (raw, _) in TAKEN.items():
            circuit, name = key.split("/")
            with patch.object(writer, "_check_room_unit", AsyncMock()), patch.object(
                    writer, "_publish_and_wait", AsyncMock(return_value={"status": "ok"})) as published:
                with pytest.raises(ConfirmationPending) as pending:
                    await writer.async_request(key, raw, None, inline=True)
                published.assert_not_awaited()
                await writer.async_confirm(pending.value.pending_id, None)
            text = writer.specs[key].values[raw]
            published.assert_awaited_once_with(*(
                (f"weishaupt/{circuit}/set", {name: text}) if key in USER
                else (f"weishaupt/{circuit}/installer/set", {name: text, "confirm": True})))
    finally:
        await _close(hass, entry, patches)


async def test_the_note_through_the_bridge(hass):
    _prepare(hass)
    entry, bus, patches = await _mqtt(hass, "5.0.0", ["ka", "fs1", "broadcast"])
    try:
        writer = entry.runtime_data.writer
        entry.runtime_data.async_read_now = AsyncMock()  # this bridge does not answer a `refresh`
        writer.set_switch(True)
        bus.emit("weishaupt/fs1/state", {"HolidayStartYear": 26, "HolidayEndYear": 27, "OperatingMode": "HeatingProgram1"})
        await hass.async_block_till_done()
        with pytest.raises(ConfirmationPending) as pending:
            await writer.async_request(MODE_1, 1, None, inline=True)
        assert "Holiday start year: 26, Holiday end year: 27" in pending.value.placeholders["note"]
    finally:
        await _close(hass, entry, patches)


# ---- what else the device changes ------------------------------------------------------------------------------------

def test_where_a_note_applies():
    """By what the circuit has: a module and the manager have an operating mode and no holiday dates."""
    from custom_components.weishaupt.mqtt_bridge import _mqtt_write_specs
    model = Model.from_dict(_metadata())
    specs, _ = _mqtt_write_specs(model, {m.circuit for m in model.messages.values()}, set(model.messages), 4, (4, 9, 0))
    noted = {(key, raw): [m.name for m in found] for key, spec in specs.items()
             for raw in (spec.values or {spec.minimum: ""}) if (found := side_effects(spec, raw, model))}
    years, curve = ["HolidayStartYear", "HolidayEndYear"], ["GradientCurve", "SupplyMaxTemp"]
    assert noted == {(MODE_1, 1): years, (MODE_3, 1): years} | {
        (f"fs{n}/HeatingCircuitType", raw): curve for n in (1, 2, 3) for raw in range(6)}
    assert set(NOTE) == set(LANGUAGES) and all(set(NOTE[language]) == set(SIDE_EFFECTS) for language in LANGUAGES)
    assert all(text.count("{held}") == 1 for texts in NOTE.values() for text in texts.values())


async def test_the_note_of_standby(hass, fake, log, hass_ws_client):
    """In the repair and in the dialog of the panel, in the language of each, with the years last read; none for another
    mode, for a module, or for a setting without such a record. Here the dates make no period, which leaves nothing to put
    back (`test_put_back`): the years are noted by hand."""
    _prepare(hass, fake)
    fake.reads |= {MODE_1: "HeatingProgram1", "fs1/HolidayStartYear": "26", "fs1/HolidayEndYear": "27",
                   "fs1/HolidayStartMonth": "0"}
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    # hours old here, and never read: both are read from the device before the question; one without an answer stays so
    entry.runtime_data.store("fs1/HolidayStartYear", ("24",))
    entry.runtime_data.readings.pop("fs1/HolidayEndYear", None)
    await hass.services.async_call("select", "select_option", {"entity_id": _id(hass, entry, MODE_1), "option": "standby"},
                                   blocking=True)
    issue = next(i for i in ir.async_get(hass).issues.values() if i.translation_key == "confirm_write")
    assert "Holiday start year: 26, Holiday end year: 27" in issue.translation_placeholders["note"]
    from homeassistant.components.repairs import repairs_flow_manager
    assert await async_setup_component(hass, "repairs", {})
    shown = await repairs_flow_manager(hass).async_init(DOMAIN, data={"issue_id": issue.issue_id})
    assert "clears the holiday period" in shown["description_placeholders"]["note"]
    client = await hass_ws_client(hass)
    notes = {}
    for number, (key, value, language) in enumerate((
            (MODE_1, 1, "fr"), (MODE_1, 1, "de"), (MODE_1, 1, "nl"), (MODE_1, 3, "en"), (MODE_M3, 1, "en"),
            (MODE_KA, 1, "en"), ("ka/BlockingTime", 2, "en"), ("fs3/HeatingCircuitType", 1, "en")), 1):
        await client.send_json({"id": number, "type": "weishaupt/panel/write", "entry_id": entry.entry_id, "key": key,
                                "value": value, "language": language})
        answer = (await client.receive_json())["result"]
        assert answer["status"] == "confirm", answer
        notes[key, value, language] = answer["placeholders"]["note"]
    assert "efface la période de vacances" in notes[MODE_1, 1, "fr"]
    assert "löscht den Urlaubszeitraum" in notes[MODE_1, 1, "de"]
    assert "wist de vakantieperiode" in notes[MODE_1, 1, "nl"]
    assert all("26" in notes[MODE_1, 1, language] for language in ("fr", "de", "nl"))
    assert "resets the slope of the heating curve" in notes["fs3/HeatingCircuitType", 1, "en"]
    assert {key for (key, value, _), note in notes.items() if not note} == {MODE_1, MODE_M3, MODE_KA, "ka/BlockingTime"}
    assert notes[MODE_1, 3, "en"] == ""
    assert fake.writes == []


async def _asked(writer, key: str, value: int) -> tuple[str, str]:
    with pytest.raises(ConfirmationPending) as pending:
        await writer.async_request(key, value, None, inline=True)
    return pending.value.placeholders["note"], pending.value.pending_id


async def test_the_note_when_a_unit_leaves_standby(hass, fake, log):
    """Whether the unit clears the years on entering Standby or on leaving it is not known: a unit put there at its own
    panel, which this program has not read yet, is warned of too."""
    _prepare(hass, fake)
    fake.reads |= {MODE_1: "HeatingProgram1", "fs1/HolidayStartYear": "26", "fs1/HolidayEndYear": "27"}
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    fake.reads[MODE_1] = "Standby"
    note, _ = await _asked(writer, MODE_1, 11)
    assert "Holiday start year: 26, Holiday end year: 27" in note
    fake.reads[MODE_1] = "HeatingProgram1"
    assert (await _asked(writer, MODE_1, 3))[0] == ""


async def test_the_values_of_the_note_without_an_enabled_entity_or_an_answer(hass, fake, log):
    _prepare(hass, fake)
    fake.reads |= {MODE_1: "HeatingProgram1", "fs1/HolidayStartYear": "26", "fs1/HolidayEndYear": "27"}
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    hub = entry.runtime_data
    for key in ("fs1/HolidayStartYear", "fs1/HolidayEndYear"):  # as with their entities disabled
        hub._listeners.pop(key, None)
        hub.readings.pop(key, None)
    note, _ = await _asked(writer, MODE_1, 1)
    assert "Holiday start year: 26, Holiday end year: 27" in note
    hub.readings.pop("fs1/HolidayEndYear")
    with patch.object(hub, "async_refresh", AsyncMock()):  # no answer in time: the question comes all the same
        note, _ = await _asked(writer, MODE_1, 1)
    assert "Holiday start year: 26, Holiday end year: -" in note


async def test_nothing_more_is_read_for_a_setting_without_a_note(hass, fake, log):
    _prepare(hass, fake)
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    with patch.object(entry.runtime_data, "async_read_now", AsyncMock()) as read:
        for key, value in ((MODE_M3, 1), (MODE_KA, 1), ("ka/BlockingTime", 2)):
            await _asked(writer, key, value)
    read.assert_not_awaited()


async def test_what_the_device_changed_is_read_after_the_write(hass, fake, log, monkeypatch):
    """The years after Standby, on the room unit and on the one that repeats them; the slope after a change of type."""
    monkeypatch.setattr(writer_module, "SIDE_EFFECT_DELAY", 0.0)
    _prepare(hass, fake)
    years = ("fs1/HolidayStartYear", "fs1/HolidayEndYear", "fs2/HolidayStartYear", "fs2/HolidayEndYear")
    fake.reads |= {MODE_1: "HeatingProgram1", "fs3/GradientCurve": "21.0",
                   "fs3/HeatingCircuitType": "Radiator70"} | dict.fromkeys(years, "26")
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    hub = entry.runtime_data
    _, standby = await _asked(writer, MODE_1, 1)
    note, circuit_type = await _asked(writer, "fs3/HeatingCircuitType", 5)
    assert "21.0" in note and "°C" in note and "Home Assistant writes nothing more" in note
    fake.reads |= dict.fromkeys(years, "0") | {"fs3/GradientCurve": "12.5"}
    await writer.async_confirm(standby, None)
    await wait_until(lambda: all(hub.reading(key) == ("0",) for key in years))
    assert hub.reading("fs3/GradientCurve") == ("21.0",)
    await writer.async_confirm(circuit_type, None)
    await wait_until(lambda: hub.reading("fs3/GradientCurve") == ("12.5",))
    assert len(fake.writes) == 2  # nothing is written back


async def test_what_the_device_changed_is_read_after_the_write_through_the_bridge(hass, monkeypatch):
    monkeypatch.setattr(writer_module, "SIDE_EFFECT_DELAY", 0.0)
    _prepare(hass)
    entry, bus, patches = await _mqtt(hass, "5.0.0", ["ka", "fs1", "fs2", "broadcast"])
    try:
        hub, writer = entry.runtime_data, entry.runtime_data.writer
        writer.set_switch(True)
        bus.emit("weishaupt/fs1/state", {"HolidayStartYear": 26, "HolidayEndYear": 27, "OperatingMode": "Standby"})
        await hass.async_block_till_done()
        with patch.object(hub, "async_refresh", AsyncMock()) as refresh, patch.object(
                writer, "_check_room_unit", AsyncMock()), patch.object(
                writer, "_publish_and_wait", AsyncMock(return_value={"status": "ok"})):
            note, pending = await _asked(writer, MODE_1, 11)
            assert "Holiday start year: 26" in note
            refresh.reset_mock()
            await writer.async_confirm(pending, None)
            await wait_until(lambda: refresh.await_count == 2)
            assert {key for call in refresh.await_args_list for key in call.args[0]} == {
                "fs1/HolidayEndYear", "fs1/HolidayStartYear", "fs2/HolidayEndYear", "fs2/HolidayStartYear"}
    finally:
        await _close(hass, entry, patches)


async def test_the_confirmation_says_what_the_definitions_say_of_the_setting(hass, fake, log):
    """`description` of the metadata, for any setting; left out where it is the name again."""
    data = _prepare(hass, fake)
    data["messages"][MODE_KA]["description"] = {"en": "operating mode; 5 stops the heating of all circuits",
                                                "fr": "mode de fonctionnement ; 5 arrête le chauffage de tous les circuits"}
    data["messages"][MODE_1]["description"] = {"en": "operating mode"}
    install(hass, data)
    entry, writer = await writing(hass, fake, log)

    async def about(key: str, language: str) -> str:
        with pytest.raises(ConfirmationPending) as pending:
            await writer.async_request(key, 5, None, inline=True, language=language)
        return pending.value.placeholders["about"]

    assert await about(MODE_KA, "en") == "Operating mode; 5 stops the heating of all circuits."
    assert await about(MODE_KA, "fr") == "Mode de fonctionnement ; 5 arrête le chauffage de tous les circuits."
    assert await about(MODE_KA, "nl") == "Operating mode; 5 stops the heating of all circuits."  # none in Dutch
    assert await about(MODE_1, "en") == ""
    # the repair shows it
    strings = json.loads((Path(custom_components.weishaupt.__file__).parent / "translations" / "en.json").read_text())
    text = strings["issues"]["confirm_write"]["fix_flow"]["step"]["confirm"]["description"]
    assert "{about}" in text and "{note}" in text


# ---- the names of the entries ----------------------------------------------------------------------------------------

def _clashes(model: Model) -> dict:
    """Entries of two settings that share a translation key and not the label: the later one would name both."""
    seen, clashes = {}, {}
    for entity in (*model.value_entities, *model.setting_entities):
        if not entity.field.values:
            continue
        for language in LANGUAGES:
            for state, text in entity.option_labels(language).items():
                first = seen.setdefault((entity.platform, entity.translation_key, language, state), (text, entity.key))
                if first[0] != text:
                    clashes[entity.key, language, state] = (text, *first)
    return clashes


def test_a_setting_of_the_same_name_keeps_the_labels_of_its_own_list():
    """The input H1 of the manager, of a module and of a room unit have three lists; the manager's modes are a part of
    those of a room unit."""
    model = Model.from_dict(_metadata())
    assert _clashes(model) == {}
    lists = {e.translation_key: set(e.options) for e in model.setting_entities if e.message.name == "InputH1Function"}
    assert len(lists) == 2 and len(set(map(frozenset, lists.values()))) == 2
