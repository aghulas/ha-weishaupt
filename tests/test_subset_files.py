"""A file that holds part of its circuit (`subset_files`, definitions 4.0.0 to 4.4.0: `fc..wrsol.SW2422`, the WRSol 2.40
at `fc`; 4.5.0 has none): read from the metadata, found among the files ebusd
loaded, and the messages it leaves out. Nothing goes to a bus."""
from __future__ import annotations

import copy
import json

from weishaupt_core.model import METADATA_FILE, Model

WRSOL_2_40 = "fc..wrsol.SW2422"
# a narrower file the definitions do not have, for what the bundled one does not show (a setting it would write)
NARROW = "35.w.fs1.SW9999"


def _data(holds=("RoomNormalTemp", "HeatDemandTemp"), writes=()) -> dict:
    data = json.loads(METADATA_FILE.read_text(encoding="utf-8"))
    data["subset_files"] = {NARROW: {"circuit": "fs1", "address": "35", "holds": list(holds), "writes": list(writes)}}
    return data


def test_the_bundled_release():
    """From 4.5.0 no file holds part of its circuit: the WRSol 2.40's at `fc` has the collector power too."""
    model = Model.load()
    assert model.subset_files == {}
    assert "wrsol/CollectorPower" in model.messages and "wrsol/CollectorPower" not in model.hypotheses
    assert model.subsets_loaded({"fc": ("tem/fc..wrsol.SW2422.csv",)}) == []


def test_read_from_the_metadata():
    model = Model.from_dict(_data())
    subset = model.subset_files[NARROW]
    assert (subset.circuit, subset.address, subset.writes) == ("fs1", "35", frozenset())
    assert subset.holds == {"RoomNormalTemp", "HeatDemandTemp"}


def test_none_in_the_metadata():
    data = json.loads(METADATA_FILE.read_text(encoding="utf-8"))
    data.pop("subset_files", None)
    assert Model.from_dict(data).subset_files == {}


def test_found_only_where_ebusd_loaded_it_at_its_address():
    model = Model.from_dict(_data())
    path = f"kromschroeder/{NARROW}.csv"
    assert [s.file for s in model.subsets_loaded({"35": (path,)})] == [NARROW]
    assert model.subsets_loaded({"35": ("kromschroeder/35.w.fs1.csv",)}) == []
    assert model.subsets_loaded({"75": (path,)}) == []


def test_left_out_and_read_only():
    model = Model.from_dict(_data(writes=("RoomNormalTemp",)))
    omitted, unwritten = model.left_out(model.subsets_loaded({"35": (f"kromschroeder/{NARROW}.csv",)}))
    fs1 = {k for k, m in model.messages.items() if m.circuit == "fs1"}
    assert omitted == fs1 - {"fs1/RoomNormalTemp", "fs1/HeatDemandTemp"}
    assert unwritten == {"fs1/HeatDemandTemp"}
    assert not {k for k in omitted | unwritten if not k.startswith("fs1/")}
    assert model.left_out([]) == (set(), set())


def test_not_a_mismatch_where_left_out():
    """`compare` still lists what the file leaves out; the hub drops it (hub.py), so a narrower file is no repair."""
    model = Model.load()
    loaded = {"wrsol": []}
    assert "wrsol/CollectorPower" in {m.key for m in model.compare({"wrsol"}, loaded)}


def test_an_unknown_key_of_a_device_circuit_is_ignored():
    """A later release may add keys to a device's circuit entry: the model is still built."""
    data = copy.deepcopy(_data())
    data["devices"]["room1"]["circuits"][0]["later"] = "x"
    assert Model.from_dict(data).devices["room1"].circuits[0].file == "35.w.fs1"
