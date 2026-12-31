"""The questions of the definitions on the page Checks: read defensively from the metadata, offered for the devices
present, their answers kept on disk. Administrators only, nothing read from the bus."""
from __future__ import annotations

import copy
import json

import pytest
from homeassistant.util import dt as dt_util

from custom_components.weishaupt import async_remove_entry, field_check, questions
from custom_components.weishaupt.model import METADATA_FILE, Model
from ha_common import make_entry, settled, setup

KEY = "ka/OutsideTemp"
HYPOTHESIS = "ga315/AutomatOutputs"


def _data() -> dict:
    data = json.loads(METADATA_FILE.read_text(encoding="utf-8"))
    data.pop("questions", None)
    return data


def _question(qid: str = "q001", **more) -> dict:
    return {"id": qid, "kind": "compare", "level": "display", "priority": 1, "messages": [KEY], "ask": {"en": "What?"}} | more


def _model(*asked) -> Model:
    return Model.from_dict(_data() | {"questions": list(asked)})


def test_definitions_without_questions():
    assert Model.from_dict(_data()).questions == ()


def test_the_key_changes_nothing_else():
    plain, asked = Model.from_dict(_data()), _model(_question())
    assert asked.messages == plain.messages and [q.id for q in asked.questions] == ["q001"]
    assert asked.questions[0].fields == tuple(f.name for f in asked.messages[KEY].fields if f.shown)


@pytest.mark.parametrize("bad", [
    "text", {}, _question(kind="write"), _question(level="manufacturer"), _question(ask={}), _question(ask={"fr": "Quoi ?"}),
    _question(messages=["ka/None"]), _question(messages=[]), _question(fields=["none"])])
def test_what_this_version_cannot_ask_is_left_out(bad):
    assert [q.id for q in _model(bad, _question("q002")).questions] == ["q002"]


def test_questions_not_a_list():
    assert Model.from_dict(_data() | {"questions": {"q001": {}}}).questions == ()


async def _hub(hass, fake, *asked):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    hub.model = copy.copy(hub.model)
    hub.model.questions = _model(*asked).questions
    return entry, hub


async def test_only_what_this_installation_can_answer(hass, fake):
    today = dt_util.now().date().isoformat()
    absent = next(m.key for m in Model.load().messages.values() if m.key.startswith("ob/") and m.fields)
    _, hub = await _hub(
        hass, fake, _question("q001"), _question("q002", messages=[absent]),
        _question("q003", messages=[HYPOTHESIS]), _question("q004", until="2020-01-01"), _question("q005", until=today),
        _question("q006", software=["9999"]), _question("q007", divide={"temp": 2}))
    found = questions.open_questions(hub, {})
    assert [q["id"] for q in found] == ["q001", "q005", "q007"]
    assert all(row.startswith(f"{KEY}/") for q in found for row in q["rows"])
    software = hub.info.slave("15").software
    hub.model.questions = _model(_question("q006", software=[software])).questions
    assert [q["id"] for q in questions.open_questions(hub, {})] == ["q006"]
    hub.left_out = {KEY}
    assert questions.open_questions(hub, {}) == []


async def test_the_first_circuit_present_is_asked(hass, fake):
    _, hub = await _hub(hass, fake)
    fields = lambda m: tuple(f.name for f in m.fields if f.shown)  # noqa: E731
    here, elsewhere = next(
        (a.key, b.key) for a in hub.model.messages.values() if a.key in hub.usable and a.read and not a.passive and fields(a)
        for b in hub.model.messages.values() if b.name == a.name and b.device not in hub.devices and fields(b) == fields(a))
    hub.model.questions = _model(_question(messages=[elsewhere, here])).questions
    assert [q["rows"][0].rsplit("/", 1)[0] for q in questions.open_questions(hub, {})] == [here]


async def test_an_answer_is_kept_and_a_weak_one_comes_back_last(hass, fake, hass_ws_client, hass_storage):
    entry, hub = await _hub(hass, fake, _question("q001"), _question("q002"))
    client = await hass_ws_client(hass)
    number = 0

    async def ask(command: str, **more):
        nonlocal number
        number += 1
        await client.send_json({"id": number, "type": f"weishaupt/panel/{command}", "entry_id": entry.entry_id, **more})
        return await client.receive_json()

    before = len(fake.reads_of())
    ids = lambda answer: [q["id"] for q in answer["result"]["open"]]  # noqa: E731
    text = {"device": "System manager", "lines": ["- q001 same"], "about": ["- definitions 1"]}
    assert ids(await ask("questions")) == ["q001", "q002"]
    weak = await ask("question_answered", question_id="q001", weak=True, **text)
    assert ids(weak) == ["q002", "q001"] and weak["result"]["open"][1]["again"] is True
    kept = await ask("question_answered", question_id="q001", weak=False, **text)
    assert ids(kept) == ["q002"]
    answered = kept["result"]["answered"][0]
    assert answered["lines"] == text["lines"] and answered["about"] == text["about"] and answered["ask"] == {"en": "What?"}
    assert set(hass_storage[f"weishaupt.{entry.entry_id}.questions"]["data"]["answers"]) == {"q001"}
    assert ids(await ask("questions")) == ["q002"]  # read back from the disk

    assert (await ask("question_answered", question_id="q999", weak=False, **text))["error"]["code"] == "not_found"
    long = text | {"lines": ["x" * 1001]}
    assert (await ask("question_answered", question_id="q002", weak=False, **long))["error"]["code"] == "invalid_format"
    assert ids(await ask("question_forget", question_id="q001")) == ["q001", "q002"]
    assert ids(await ask("question_forget", question_id="q001")) == ["q001", "q002"]
    assert len(fake.reads_of()) == before

    # the text outlives the question
    await ask("question_answered", question_id="q001", weak=False, **text)
    hub.model.questions = ()
    gone = (await ask("questions"))["result"]
    assert gone["open"] == [] and gone["answered"][0]["ask"] is None
    await async_remove_entry(hass, entry)
    assert f"weishaupt.{entry.entry_id}.questions" not in hass_storage


async def test_questions_are_for_administrators(hass, fake, hass_ws_client, hass_read_only_access_token):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    client = await hass_ws_client(hass, hass_read_only_access_token)
    more = {"question_answered": {"question_id": "q001", "weak": False, "device": "", "lines": [], "about": []},
            "question_forget": {"question_id": "q001"}, "questions": {}}
    for number, (command, fields) in enumerate(more.items(), 1):
        await client.send_json({"id": number, "type": f"weishaupt/panel/{command}", "entry_id": entry.entry_id, **fields})
        assert (await client.receive_json())["error"]["code"] == "unauthorized"


async def test_one_read_gives_every_field(hass, fake, monkeypatch):
    monkeypatch.setattr(field_check, "CHECK_PAUSE", 0.0)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    message = next(m for key, m in hub.model.messages.items()
                   if key in hub.usable and m.read and not m.passive and sum(f.shown for f in m.fields) > 1 and hub.reading(key))
    shown = [f.name for f in message.fields if f.shown]
    result = await field_check.async_check(hass, hub, f"{message.key}/{shown[0]}")
    assert set(result["reads"][0]["raws"]) == set(shown)
    assert result["reads"][0]["raw"] == result["reads"][0]["raws"][shown[0]]
