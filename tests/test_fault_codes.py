"""Fault code lists of the metadata (definitions 1.6.0 and later): a fault number looked up in the lists its field
names, shown with the codes the manual prints and a label; 0 and unknown numbers have none; a metadata without
the lists (1.5.0 and older) builds the same model without them."""
from __future__ import annotations

import copy
import json

import pytest

from custom_components.weishaupt import faults
from custom_components.weishaupt.model import METADATA_FILE, CodeEntry, Model, fault_codes
from defs471 import BY_BOILER, FAULT_FIELDS, bundled, by_boiler, not_by_boiler


def _data() -> dict:
    return json.loads(METADATA_FILE.read_text(encoding="utf-8"))


def _without_lists(data: dict) -> dict:
    data = copy.deepcopy(data)
    data.pop("vendor_code_lists", None)
    for message in data["messages"].values():
        for fld in message["fields"]:
            fld.pop("code_lists", None)
    return data


def _field(model: Model, key: str, name: str = "value"):
    return model.messages[key].field(name)


def test_lists_of_the_release():
    model = Model.load()
    assert sorted(model.code_lists) == [
        "wcm-faults", "wtc-a-faults", "wtc-gb-faults", "wtc-ob-faults"]  # the oil list from 3.8.0, wtc-a from 4.7.1
    boiler, wcm = model.code_lists["wtc-gb-faults"], model.code_lists["wcm-faults"]
    assert (boiler.scheme, len(boiler.entries), min(boiler.entries), max(boiler.entries)) == ("wtc-gb", 44, 11, 89)
    assert (wcm.scheme, len(wcm.entries), min(wcm.entries), max(wcm.entries)) == ("wcm", 36, 130, 202)
    assert not set(boiler.entries) & set(wcm.entries)  # the lists of one field share no number
    gas_a = model.code_lists["wtc-a-faults"]
    assert (gas_a.scheme, len(gas_a.entries), min(gas_a.entries), max(gas_a.entries)) == ("wtc-a", 45, 11, 88)
    assert not set(gas_a.entries) & set(wcm.entries)
    entry = boiler.entries[15]
    assert CodeEntry(entry.codes, {k: entry.label[k] for k in ("en", "fr")}) == CodeEntry(
        ("W15", "F15"), {"en": "Flow/return difference too large", "fr": "Écart départ/retour trop élevé"})
    # the fields that read a fault number name their lists, in order
    fields = {f"{m.key}/{f.name}": f.code_lists for m in model.messages.values() for f in m.fields if f.code_lists}
    assert len(fields) == 193  # 4.8.0: AutomatFaultCode of bc1 to bc5; 4.7.1: seven hypotheses of ga12 and ga315 at five addresses; 4.7.0: six of bc5, sixteen of each of ob_2 to ob_5; 3.3.0: bc3 and bc4, six slots each; 3.8.0: the sixteen of ob; 4.2.0: ErrorStatus of fs1-3
    assert fields["bc1/FaultHistorySlot1/number"] == fields["bc2/FaultHistorySlot6/number"] == ("wtc-gb-faults",)
    assert fields["bc3/FaultHistorySlot1/number"] == fields["bc4/FaultHistorySlot6/number"] == ("wtc-gb-faults",)
    for key in ("em1/ErrorCode", "fs1/ErrorCode", "fs2/ErrorCode", "fs3/ErrorCode", "ka/ErrorStatus"):
        assert fields[f"{key}/value"] == ("wtc-gb-faults", "wcm-faults")
    of_a = {key: lists for key, lists in fields.items() if key.startswith("ga")}
    assert len(of_a) == 70 and set(of_a.values()) == {("wtc-a-faults",)}
    assert {key.rsplit("/", 1)[0] for key in of_a} <= set(model.hypotheses)
    assert fields["ob/FaultHistoryEntry1/number"] == fields["ob/FaultHistoryEntry16/number"] == ("wtc-ob-faults",)


def test_a_number_is_looked_up_in_each_list_of_its_field():
    """Without `boiler_code_lists` (up to 4.7.0): the lists of the field in order, whatever the boilers."""
    model = Model.from_dict(not_by_boiler(bundled()))
    pending = _field(model, "ka/ErrorStatus")
    assert model.fault_code(pending, 36).codes == ("F36",)  # boiler list
    assert model.fault_code(pending, 181).label["en"]  # WCM list
    assert model.fault_attributes(pending, 36, "en") == {
        "fault_code": "F36", "fault": "F36 – System water pressure too low"}
    assert model.fault_attributes(pending, 36, "fr") == {
        "fault_code": "F36", "fault": "F36 – Pression de l'installation trop faible"}
    assert model.fault_attributes(pending, 36, "it")["fault"].startswith("F36 – Pressi")  # 4.0.0 labels in Italian
    assert model.fault_attributes(pending, 36, "es")["fault"] == "F36 – System water pressure too low"
    # a WCM fault log does not store the letter: a number that is both shows both codes
    assert model.fault_attributes(pending, 15, "en")["fault_code"] == "W15/F15"
    # a boiler slot only reads the boiler list
    slot = _field(model, "bc1/FaultHistorySlot1", "number")
    assert model.fault_code(slot, 36) is not None and model.fault_code(slot, 181) is None


def test_no_fault_unknown_numbers_and_other_fields_have_no_label():
    model = Model.load()
    pending = _field(model, "ka/ErrorStatus")
    for value in (0, 1, 99, 129, 203, None, "36", 36.0, True):
        assert model.fault_code(pending, value) is None, value
        assert model.fault_attributes(pending, value, "en") == {}
    supply = _field(model, "bc1/SupplyTemp")
    assert model.fault_attributes(supply, 36, "en") == {}  # a field that reads no fault number


def test_the_code_of_a_kind():
    both = CodeEntry(("W15", "F15"), {"en": "x"})
    assert (fault_codes(both), fault_codes(both, "warning"), fault_codes(both, "fault")) == ("W15/F15", "W15", "F15")
    assert fault_codes(CodeEntry(("F36",), {"en": "x"}), "warning") == "F36"  # the list prints F only
    assert fault_codes(CodeEntry(("181",), {"en": "x"}), "fault") == "181"


def test_history_and_fault_log_carry_the_label():
    model = Model.load()
    values = {"bc2/FaultHistorySlot1": "0;36;fault;BurnerOff;0;0;20;20;0.0;20",
              "bc2/FaultHistorySlot2": "0;99;fault;BurnerOff;0;0;20;20;0.0;20",
              "bc2/FaultHistorySlot3": "0;0;fault;BurnerOff;0;0;0;0;0.0;0"}
    for n in range(4, 7):
        values[f"bc2/FaultHistorySlot{n}"] = "0;0;fault;BurnerOff;0;0;0;0;0.0;0"
    values |= {"em1/ErrorId": "3", "em1/ErrorCode": "181", "em1/ErrorType": "10", "em1/ErrorDevice": "1",
               "em1/ErrorMinute": "30", "em1/ErrorHour": "3", "em1/ErrorDay": "7", "em1/ErrorMonth": "11",
               "em1/ErrorYear": "26"}
    reading = lambda key: tuple(values[key].split(";")) if key in values else None  # noqa: E731
    entries = faults.history(model, reading, model.groups["bc2/fault_history"], None)
    assert [(e["code"], e.get("label", {}).get("en")) for e in entries] == [
        ("F36", "System water pressure too low"), ("F99", None)]  # 99 is in no list: no label
    log = faults.log_entry(model, reading, "em1")
    assert log["code"] == 181 and log["fault"]["codes"] == "181" and log["fault"]["label"]["en"]
    values["em1/ErrorCode"] = "0"
    assert faults.log_entry(model, reading, "em1")["fault"] is None


def test_a_metadata_without_lists_builds_the_same_model():
    """1.5.0 and older: no `vendor_code_lists`, no `code_lists`; names, keys and entities are unchanged and no
    number has a label."""
    with_lists, without = Model.from_dict(_data()), Model.from_dict(_without_lists(_data()))
    assert without.code_lists == {}
    for attribute in ("value_entities", "setting_entities", "group_entities"):
        assert [(e.key, e.translation_key, e.name) for e in getattr(with_lists, attribute)] == [
            (e.key, e.translation_key, e.name) for e in getattr(without, attribute)]
    pending = _field(without, "ka/ErrorStatus")
    assert pending.code_lists == () and without.fault_attributes(pending, 36, "en") == {}
    reading = lambda key: ("0", "36", "fault", "BurnerOff", "0", "0", "0", "0", "0.0", "0")  # noqa: E731
    entries = faults.history(without, reading, without.groups["bc1/fault_history"], None)
    assert entries and all("label" not in e for e in entries)


def test_malformed_lists_and_entries_are_left_out():
    data = _data()
    data["vendor_code_lists"] = {
        "broken": "not a list",
        "partial": {"scheme": "wcm", "label": {"en": "Partial"}, "entries": {
            "140": {"codes": ["140"], "label": {"en": "Kept"}},
            "141": {"codes": [], "label": {"en": "No code"}},
            "x": {"codes": ["X"], "label": {"en": "Not a number"}},
            "142": {"codes": ["142"]}}}}
    model = Model.from_dict(data)
    assert list(model.code_lists) == ["partial"] and list(model.code_lists["partial"].entries) == [140]
    # the lists the fields name are not in this metadata: no label
    pending = _field(model, "ka/ErrorStatus")
    assert model.fault_code(pending, 140) is None  # "partial" is not one of its lists
    assert model.fault_code(pending, 36) is None  # its lists are gone


GB, A, OB = "boiler", "gas_boiler_a", "oil_boiler"


@pytest.mark.parametrize(("value", "boilers", "found"), [
    # a WCM code, whatever boilers there are, or none known
    (181, {GB}, "wcm-faults"), (181, {A, OB}, "wcm-faults"), (181, set(), "wcm-faults"), (181, None, "wcm-faults"),
    # one type of boiler: its list and no other
    (36, {GB}, "wtc-gb-faults"), (15, {GB}, "wtc-gb-faults"), (15, {A}, "wtc-a-faults"), (30, {OB}, "wtc-ob-faults"),
    (77, {A}, "wtc-a-faults"), (36, {A}, None), (77, {GB}, None),
    # several types: only what all of them say alike
    (11, {GB, A}, "wtc-gb-faults"), (15, {GB, A}, None), (36, {GB, A}, None), (77, {GB, A}, None),
    (30, {GB, OB}, None), (11, {GB, A, "heat_pump"}, None),
    # none known, or of a type without a list
    (36, None, None), (36, set(), None), (36, {"heat_pump"}, None), (0, {GB}, None)])
def test_a_number_is_read_in_the_list_of_the_boiler(value, boilers, found):
    """The lookup of the companion contract, "The list by type of boiler" (definitions 4.7.1)."""
    model = Model.from_dict(by_boiler(bundled()))
    present = None if boilers is None else frozenset(boilers)
    for key in FAULT_FIELDS:
        fld = _field(model, key)
        assert fld.boiler_code_lists and fld.code_lists == ("wtc-gb-faults", "wcm-faults")
        expected = None if found is None else model.code_lists[found].entries[value]
        assert model.fault_code(fld, value, present) == expected, key
    slot = _field(model, "bc1/FaultHistorySlot1", "number")  # the boiler's own memory: its list, as before
    assert model.fault_code(slot, 36).codes == ("F36",)


def test_the_lists_by_boiler_of_the_release():
    """The bundled metadata (4.7.1) names a list per type of boiler on the fault fields of the manager and the room
    units, and the number alone is left where the boilers are not known or do not say the same."""
    model = Model.load()
    assert {m.key for m in model.messages.values() for f in m.fields if f.boiler_code_lists} == set(FAULT_FIELDS)
    for key in FAULT_FIELDS:
        fld = _field(model, key)
        assert fld.boiler_code_lists == BY_BOILER and fld.code_lists == ("wtc-gb-faults", "wcm-faults")
        shown = {name: model.fault_attributes(fld, 37, "en", boilers=frozenset({name})).get("fault") for name in BY_BOILER}
        assert shown[GB] == "F37 – Return sensor fault" and shown[A] == "W37 – Hot-water flow meter fault"
        assert model.fault_code(fld, 36, frozenset({GB})).codes == ("F36",)
        assert model.fault_code(fld, 36, frozenset({A})).codes == ("W36",)
        for boilers in (None, frozenset(), frozenset({GB, A})):
            assert model.fault_code(fld, 37, boilers) is None and model.fault_code(fld, 181, boilers).codes
        assert model.fault_code(fld, 22, frozenset({GB, A})).codes == ("W22",)  # the same on both


def test_codes_or_labels_that_differ_between_two_boilers():
    data = by_boiler(bundled())
    entry = data["vendor_code_lists"]["wtc-a-faults"]["entries"]["11"]
    entry["codes"] = ["W11"]
    model = Model.from_dict(data)
    assert model.fault_code(_field(model, "ka/ErrorStatus"), 11, frozenset({GB, A})) is None
    assert model.fault_code(_field(model, "ka/ErrorStatus"), 11, frozenset({A})).codes == ("W11",)


def test_a_list_the_metadata_does_not_have_gives_the_number():
    data = by_boiler(bundled())
    del data["vendor_code_lists"]["wtc-a-faults"]
    model = Model.from_dict(data)
    assert model.fault_code(_field(model, "ka/ErrorStatus"), 11, frozenset({A})) is None
    assert model.fault_code(_field(model, "ka/ErrorStatus"), 11, frozenset({GB})).codes == ("F11",)


def test_without_the_key_the_boilers_change_nothing():
    model = Model.from_dict(not_by_boiler(bundled()))
    pending = _field(model, "ka/ErrorStatus")
    assert pending.boiler_code_lists is None
    for boilers in (None, frozenset(), frozenset({A}), frozenset({GB, OB})):
        assert model.fault_code(pending, 36, boilers).codes == ("F36",)


@pytest.mark.parametrize(("slaves", "loaded", "types"), [
    ({"08", "15", "50"}, {"08": {"bc1"}, "15": {"ka"}}, {GB}), ({"15", "50"}, {"15": {"ka"}}, set()),
    ({"08", "18"}, {"08": {"bc1"}, "18": {"ga12_2"}}, {GB, A}), ({"08", "f8"}, {"08": {"ob"}, "f8": {"bc5"}}, {GB, OB}),
    # a boiler address that answers without a file of the metadata: no file yet, or upstream's Wolf file
    ({"08", "18"}, {"08": {"bc1"}}, None), ({"08"}, {"08": {"hc"}}, None), ({"08", "38"}, {"38": {"bc3"}}, None)])
def test_the_types_of_the_boilers_present(slaves, loaded, types):
    assert Model.load().boiler_types(slaves, loaded) == types


@pytest.mark.parametrize(("slaves", "loaded", "known", "types"), [
    # the WTC-A at 08 does not answer, beside a WTC-GB that does; another boiler in its place; no boiler at all
    ({"18"}, {"18": {"bc2"}}, "ga12", {GB, A}), ({"08", "18"}, {"08": {"bc1"}, "18": {"bc2"}}, "ga12", {GB}),
    ({"15"}, {"15": {"ka"}}, "ga12", set()), ({"08", "18"}, {"18": {"bc2"}}, "ga12", None),
    ({"18"}, {"18": {"bc2"}}, "ka", {GB})])
def test_a_known_boiler_that_does_not_answer_counts(slaves, loaded, known, types):
    model = Model.load()
    ids = {d.id for d in model.devices.values() if any(c.circuit == known for c in d.circuits)} | {"no-such-device"}
    assert model.boiler_types(slaves, loaded, ids) == types
