"""The languages of the integration's own texts: English, French, German and Dutch. The definitions label in all
four from 3.0.1 (German and Dutch proposed); a label the definitions do not have in a language (2.x and 3.0.0 label
in English and French only) is shown in English, and a language the integration has no texts in is English
throughout. The assertions read the texts from the files and
tables, so that a native reviewer can change a word without changing a test."""
from __future__ import annotations

import dataclasses
import json
import re
import string
from pathlib import Path

from homeassistant.components.persistent_notification import _async_get_or_create_notifications
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

from custom_components.weishaupt import number, writer
from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.model import LANGUAGES, Model, in_language, joined, language_of
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_0 import fake_2_4  # noqa: F401  (a fixture)
from test_ha_writes import number_id, writing
from test_ha_programs import log  # noqa: F401  (a fixture)

ROOT = Path(__file__).resolve().parent.parent
TRANSLATIONS = ROOT / "custom_components" / "weishaupt" / "translations"
SOURCES = ROOT / "scripts" / "translations"


def _texts(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def _leaves(data, path=()):
    if isinstance(data, dict):
        for key, value in data.items():
            yield from _leaves(value, (*path, key))
    else:
        yield path, data


def _fields(text: str) -> list[str]:
    """The `{…}` placeholders of a text, as Python's format and the panel read them."""
    return sorted(name for _, name, _, _ in string.Formatter().parse(text) if name is not None)


def test_language_of_the_server():
    assert LANGUAGES == ("en", "fr", "de", "nl")
    assert [language_of(code) for code in ("de", "de-CH", "nl-BE", "fr", "it", "", None)] == [
        "de", "de", "nl", "fr", "en", "en", "en"]


def test_every_text_in_every_language_with_the_same_placeholders():
    """The integration's own texts (by hand in scripts/translations), the generated translations and the texts of
    the notifications and the logbook: the same keys in all four languages, the same placeholders as in English."""
    for folder in (SOURCES, TRANSLATIONS):
        english = dict(_leaves(_texts(folder / "en.json")))
        for language in LANGUAGES:
            texts = dict(_leaves(_texts(folder / f"{language}.json")))
            assert texts.keys() == english.keys(), (folder.name, language)
            for key, text in english.items():
                assert _fields(texts[key]) == _fields(text), (folder.name, language, key)
                assert texts[key].strip(), (folder.name, language, key)
    tables = {"RESULT_TEXT": writer.RESULT_TEXT, "SOURCE_TEXT": writer.SOURCE_TEXT, "DAY_NAMES": writer.DAY_NAMES,
              "PROGRAM_FAILURE": writer.PROGRAM_FAILURE, "NOTIFICATION": writer.NOTIFICATION,
              "RANGE_WORDS": writer.RANGE_WORDS, "CLOCK_TIME": writer.CLOCK_TIME, "TIME_STEP": writer.TIME_STEP,
              "NOTE": writer.NOTE, "SETTING_SUFFIX": number.SETTING_SUFFIX}
    for name, table in tables.items():
        assert set(table) == set(LANGUAGES), name
        english = dict(_leaves({"t": table["en"]} if isinstance(table["en"], str) else dict(enumerate(table["en"]))
                               if isinstance(table["en"], tuple) else table["en"]))
        for language in LANGUAGES:
            entry = table[language]
            texts = dict(_leaves({"t": entry} if isinstance(entry, str) else dict(enumerate(entry))
                                 if isinstance(entry, tuple) else entry))
            assert texts.keys() == english.keys(), (name, language)
            for key, text in english.items():
                assert _fields(texts[key]) == _fields(text), (name, language, key)
    assert all(len(set(writer.DAY_NAMES[language])) == 7 for language in LANGUAGES)


def test_names_of_the_metadata_in_german_and_dutch():
    """Definitions 3.0.1 label in German and Dutch: the generated translations name the devices, entities and
    states in those languages, from the labels of the metadata; the texts of the integration itself too."""
    english, french = _texts(TRANSLATIONS / "en.json"), _texts(TRANSLATIONS / "fr.json")
    model = Model.load()
    flow = _supply_temp(model)
    for language in ("de", "nl"):
        texts = _texts(TRANSLATIONS / f"{language}.json")
        assert texts["device"] == {key: {"name": device.label[language]} for key, device in sorted(model.devices.items())}
        assert texts["device"] != english["device"]
        assert texts["entity"]["sensor"][flow.translation_key]["name"] == flow.name[language] != flow.name["en"]
        assert texts["entity"]["switch"]["writes"]["name"] not in (
            english["entity"]["switch"]["writes"]["name"], french["entity"]["switch"]["writes"]["name"])
        assert texts["config"]["step"]["user"]["description"] != english["config"]["step"]["user"]["description"]
    choice = next(d for d in model.setting_entities if d.key.startswith("fs1/ControlVariation"))
    assert len({tuple(choice.option_labels(language).values()) for language in LANGUAGES}) == 4
    four = {"en": "Flow temperature", "fr": "Température de départ", "de": "Vorlauftemperatur",
            "nl": "Aanvoertemperatuur"}
    assert [in_language(four, language) for language in LANGUAGES] == list(four.values())
    assert in_language({"en": "Boiler", "fr": "Chaudière"}, "nl") == "Boiler"
    # a field labelled in German under a message that is not: each part in the language it has, else English
    assert joined({"en": "Boiler status", "fr": "État de la chaudière"}, {"en": "Fan", "de": "Gebläse"}) == {
        "en": "Boiler status – Fan", "fr": "État de la chaudière – Fan", "de": "Boiler status – Gebläse"}


def _supply_temp(model: Model):
    return next(d for d in model.value_entities if d.key == "bc1/SupplyTemp/value")


def test_a_value_list_without_dutch_names_its_states_in_english():
    """Definitions before 3.0.1 label a value list in English and French only: its states are English in Dutch."""
    choice = next(d for d in Model.load().setting_entities if d.key.startswith("fs1/ControlVariation"))
    assert set(choice.option_labels("de").values()) == {label["de"] for label in choice.field.value_labels.values()}
    labels = {raw: {k: v for k, v in label.items() if k in ("en", "fr")} for raw, label in choice.field.value_labels.items()}
    older = dataclasses.replace(choice, field=dataclasses.replace(choice.field, value_labels=labels))
    assert older.option_labels("nl") == older.option_labels("en") == choice.option_labels("en")


async def test_german_server(hass, fake, log):
    """The integration's own texts in German (the write switch) and the names of the metadata in German (definitions
    3.0.1); entity ids follow the names, unique ids do not."""
    hass.config.language = "de"
    entry = make_entry(hass, fake, writes_enabled=True, telegram_db=log)
    await setup(hass, entry)
    await settled(hass, entry)
    german, english = _texts(TRANSLATIONS / "de.json"), _texts(TRANSLATIONS / "en.json")
    description = _supply_temp(entry.runtime_data.model)
    flow = state_of(hass, entry, "bc1/SupplyTemp/value")
    assert flow.attributes["friendly_name"] == (f"{german['device'][description.message.device]['name']} "
                                                f"{german['entity']['sensor'][description.translation_key]['name']}")
    assert flow.attributes["friendly_name"] != (f"{english['device'][description.message.device]['name']} "
                                                f"{english['entity']['sensor'][description.translation_key]['name']}")
    assert flow.state == "50.0"
    switch = state_of(hass, entry, "writes", platform="switch")
    assert switch.attributes["friendly_name"].endswith(german["entity"]["switch"]["writes"]["name"])
    devices = {d.name for d in dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)}
    assert german["device"]["manager"]["name"] in devices


async def test_dutch_writes(hass, fake, log, hass_ws_client):
    """With Home Assistant in Dutch: the notification of a setting waiting for its confirmation, the logbook words
    and the journal of the panel asked in Dutch."""
    hass.config.language = "nl"
    entry, _ = await writing(hass, fake, log)
    await settled(hass, entry)
    await hass.services.async_call("number", "set_value", {"entity_id": number_id(hass, entry, "ka/BlockingTime"),
                                                           "value": 2}, blocking=True)
    note = next(iter(_async_get_or_create_notifications(hass).values()))
    assert note["title"] == writer.NOTIFICATION["nl"][0] and "/config/repairs" in note["message"]
    await hass.services.async_call("number", "set_value", {"entity_id": number_id(hass, entry, "em2/RoomNormalTemp"),
                                                           "value": 22}, blocking=True)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "weishaupt/panel/journal", "entry_id": entry.entry_id, "language": "nl"})
    journal = (await client.receive_json())["result"]
    assert journal[0]["result_text"] == writer.RESULT_TEXT["nl"]["ok"]
    await client.send_json({"id": 2, "type": "weishaupt/panel/journal", "entry_id": entry.entry_id, "language": "it"})
    assert (await client.receive_json())["result"][0]["result_text"] == writer.RESULT_TEXT["en"]["ok"]


async def test_german_with_an_ebusd_on_definitions_2_x(hass, fake_2_4):
    """ebusd still on 2.4.1 and Home Assistant in German: set up as in English, with no error."""
    hass.config.language = "de"
    entry = make_entry(hass, fake_2_4)
    await setup(hass, entry)
    await settled(hass, entry)
    assert entry.state.value == "loaded"
    registry = er.async_get(hass)
    assert er.async_entries_for_config_entry(registry, entry.entry_id)
    assert re.match(r"^sensor\.", state_of(hass, entry, "bc1/SupplyTemp/value").entity_id)
    assert DOMAIN == "weishaupt"


async def test_a_value_list_setting_asked_in_dutch(hass, fake, log):
    """A value-list setting waiting for its confirmation with Home Assistant in Dutch: the notification and the
    repair name the entry in Dutch (definitions 3.0.1)."""
    import pytest
    from homeassistant.helpers import issue_registry as ir
    from custom_components.weishaupt.writer import ConfirmationPending
    hass.config.language = "nl"
    entry, writer_ = await writing(hass, fake, log)
    await settled(hass, entry)
    spec = writer_.specs["fs1/ControlVariation"]
    with pytest.raises(ConfirmationPending):
        await writer_.async_request("fs1/ControlVariation", 3, "user-1")
    await hass.async_block_till_done()
    room = spec.value_labels[3]["nl"]
    note = next(iter(_async_get_or_create_notifications(hass).values()))
    assert note["title"] == writer.NOTIFICATION["nl"][0] and room in note["message"]
    issue = next(i for i in ir.async_get(hass).issues.values() if i.translation_key == "confirm_write")
    assert issue.translation_placeholders["requested"] == room


async def test_a_file_labelled_in_german_beside_the_configuration(hass, fake, log):
    """A newer release (`status.languages` as in 3.0.1) beside the configuration, with a new message labelled in German:
    it is used, not refused, and a message the shipped translations do not name takes its German label. The
    entities the shipped translations name keep those names until a release of the integration vendors it."""
    import hashlib
    from test_ha_writes import _newer_file_with_a_new_message
    hass.config.language = "de"
    _newer_file_with_a_new_message(hass, fake, refused=False)
    folder = Path(hass.config.path("weishaupt"))
    data = json.loads((folder / "weishaupt-metadata-4.10.1.json").read_text())
    data.setdefault("status", {})["languages"] = {"de": {"status": "proposed"}, "nl": {"status": "proposed"}}
    data["messages"]["ka/BlockingTimeCopy"]["label"].update(de="Sperrzeit Kopie", nl="Blokkeertijd kopie")
    text = json.dumps(data).encode()
    (folder / "weishaupt-metadata-4.10.1.json").write_bytes(text)
    (folder / "sha256sums-4.10.1.txt").write_text(f"{hashlib.sha256(text).hexdigest()}  weishaupt-metadata-4.10.1.json\n")
    entry = make_entry(hass, fake, writes_enabled=True, telegram_db=log)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert hub.model.version == "4.10.1" and hub.metadata_refused == {}
    registry = er.async_get(hass)
    entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_ka/BlockingTimeCopy/value")
    assert registry.async_get(entity_id).original_name == "Sperrzeit Kopie"
