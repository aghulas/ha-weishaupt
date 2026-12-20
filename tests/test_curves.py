"""Heating curves of the room units: the tables of the definitions (3.0.1: curve formulas, one curve per room unit),
read by the model and handed to the panel with the rows of their inputs. The integration evaluates nothing itself."""
from __future__ import annotations

import copy
import json

from custom_components.weishaupt import panel
from custom_components.weishaupt.model import METADATA_FILE, Model
from ha_common import make_entry, settled, setup
from test_ha_writes import telegram_log

def _shipped() -> dict:
    return json.loads(METADATA_FILE.read_text())


def _without_curves(data: dict) -> dict:
    """The metadata as before definitions 3.0.1 carried the curve tables."""
    data = copy.deepcopy(data)
    data.pop("curve_formulas", None)
    data.pop("curves", None)
    return data


def test_no_tables_no_curve():
    """Definitions without the curve tables (before 3.0.1): nothing changes."""
    model = Model.from_dict(_without_curves(_shipped()))
    assert model.curves == {} and model.curve_problems == {}


def test_the_tables_of_the_definitions_shipped():
    """Definitions 3.0.1 carry the curves of the three room units, all on the formula `wcm_curve_empirical_1`."""
    model = Model.load()
    assert model.curve_problems == {}
    assert sorted(model.curves) == ["fs1", "fs2", "fs3"]
    curve = model.curves["fs2"]
    assert curve.inputs["slope"] == "fs2/GradientCurve" and curve.inputs["computed"] == "fs2/SupplyHCSetTemp"
    assert curve.inputs["outside"] == "fs2/OutsideMixedTemp" and curve.inputs["room"] == "fs2/RoomSetpointTemp"
    assert len(curve.inputs) == 11
    assert "boost" not in model.curves["fs1"].inputs  # a direct circuit: no boost
    f = curve.formula
    assert (f.c0_below, f.c0_from, f.a, f.b, f.c) == (0.0, 6.99, 0.12704, -0.001574, 0.0000105244)
    assert f.established.slope == (19.0, 21.0) and f.established.x == (-3.8, 18.8)
    assert f.chart.slope == (2.5, 22.5) and f.chart.x == (5.0, 55.0) and f.flow_max == 90.0
    assert f.label == {"en": "Heating curve", "fr": "Courbe de chauffe", "de": "Heizkennlinie", "nl": "Stookcurve",
                       "pl": "Krzywa grzewcza", "it": "Curva climatica"}  # 4.0.0: Polish and Italian
    assert f.status == "accepted" and "slope_scaling" in f.not_established
    assert f.as_dict()["chart"] == {"slope": [2.5, 22.5], "x": [5.0, 55.0], "flow_max": 90.0}


def test_a_curve_with_a_wrong_reference_or_formula_left_out():
    data = copy.deepcopy(_shipped())
    data["curves"]["fs1"]["outside"] = "fs1/NoSuchMessage"  # a required input: the curve goes
    data["curves"]["fs2"]["boost"] = "fs2/NoSuchMessage"  # an optional one: only the input goes
    data["curves"]["fs3"]["formula"] = "another_formula"
    data["curve_formulas"]["another_formula"] = {"expression": "flow = 42"}
    model = Model.from_dict(data)
    assert sorted(model.curves) == ["fs2"]
    assert "boost" not in model.curves["fs2"].inputs
    assert model.curve_problems == {
        "curves.fs1": "no message for outside",
        "curves.fs3": "formula 'another_formula' unknown or malformed",
        "curve_formulas.another_formula": "unknown formula"}


def test_a_malformed_formula_left_out_with_its_curves():
    data = copy.deepcopy(_shipped())
    data["curve_formulas"]["wcm_curve_empirical_1"]["chart"]["x"] = [55.0, 5.0]
    model = Model.from_dict(data)
    assert model.curves == {}
    assert "curve_formulas.wcm_curve_empirical_1" in model.curve_problems
    assert set(model.curve_problems) == {"curve_formulas.wcm_curve_empirical_1", "curves.fs1", "curves.fs2",
                                         "curves.fs3"}


async def test_the_tree_gives_each_room_unit_its_curve(hass, fake, tmp_path):
    """The room unit's device carries its curve, with the row of each input; no other device carries one."""
    entry = make_entry(hass, fake, writes_enabled=True, telegram_db=telegram_log(tmp_path / "t.db"))
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    tree = panel.tree(hass, hub)
    curves = {c["circuit"]: (d["id"], c) for d in tree["devices"] for c in d.get("curves", [])}
    present = {d["id"] for d in tree["devices"]}
    owners = {circuit: hub.model.messages[f"{circuit}/GradientCurve"].device for circuit in ("fs1", "fs2", "fs3")}
    assert set(curves) == {circuit for circuit, device in owners.items() if device in present}
    assert curves, "the simulated bus has at least one room unit"
    circuit, (device, curve) = next(iter(sorted(curves.items())))
    assert device == owners[circuit]
    rows = {row["key"] for d in tree["devices"] for row in d["rows"]}
    assert curve["inputs"]["slope"] == f"{circuit}/GradientCurve/value"
    assert set(curve["inputs"].values()) <= rows  # every input is a row the panel has, with its reading
    assert curve["formula"]["id"] == "wcm_curve_empirical_1"
    assert curve["formula"]["established"] == {"slope": [19.0, 21.0], "x": [-3.8, 18.8]}
    assert curve["formula"]["label"]["de"] == "Heizkennlinie"
    # devices without a room unit's slope carry none
    assert all(not d["curves"] for d in tree["devices"] if d["id"] not in owners.values())
