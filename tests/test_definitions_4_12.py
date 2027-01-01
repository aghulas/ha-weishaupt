"""Definitions 4.12.0: the metadata has questions for owners. 4.12.1 takes out the two an owner answered (q001, q011)."""
from __future__ import annotations

from custom_components.weishaupt.model import Model

LANGUAGES = {"en", "de", "fr", "nl", "pl", "it"}


def test_the_questions_can_all_be_asked():
    """None is left out by this version, each has its text in six languages, and each message can be read on request."""
    model = Model.load()
    assert sorted(q.id for q in model.questions) == [f"q{n:03}" for n in range(1, 16) if n not in (1, 11)]
    for question in model.questions:
        assert set(question.ask) == LANGUAGES, question.id
        assert all(model.messages[key].read and not model.messages[key].passive for key in question.messages), question.id


def test_most_need_the_experimental_reads():
    """Two are on public messages, of the WTC-A 03.15 or 12.00: with the bridge, the others need its option experimental_reads."""
    model = Model.load()
    public = {q.id: q.messages[0] for q in model.questions if q.messages[0] not in model.hypotheses}
    assert public == {"q009": "ga315/UserSettings", "q010": "ga12/UserSettings"}
