"""A file that holds part of its circuit (`subset_files`, from definitions 4.0.0: `fc..wrsol.SW2422`, the WRSol 2.40
at `fc`, holds 9 of the 10 messages of `wrsol` and no write): read from the metadata, found among the files ebusd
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
    """The WRSol 2.40's file at `fc` leaves out the collector power and writes nothing; the room units' files
    (`35.w.fs1`, `75.w.fs2`, loaded for an FS 2.0 and for a remote control WCM-FB alike from 4.0.0) and the files of
    the WCM-FB of 4.0.0-rc.1 and rc.2 (`35.w.fs1.HW0000`, `75.w.fs2.HW0000`) are complete files, not subsets."""
    model = Model.load()
    assert set(model.subset_files) == {WRSOL_2_40}
    subset = model.subset_files[WRSOL_2_40]
    assert (subset.circuit, subset.address, subset.writes) == ("wrsol", "fc", frozenset())
    wrsol = {m.name for m in model.messages.values() if m.circuit == "wrsol"}
    assert subset.holds < wrsol and wrsol - subset.holds == {"CollectorPower"}
    omitted, unwritten = model.left_out(model.subsets_loaded({"fc": ("tem/fc..wrsol.SW2422.csv",)}))
    assert omitted == {"wrsol/CollectorPower"}
    assert unwritten == {f"wrsol/{name}" for name in subset.holds}  # read, none written (none has a write anyway)
    assert model.subsets_loaded({"15": ("tem/15..wrsol.SW2522.csv",)}) == []
    assert model.subsets_loaded({"35": ("kromschroeder/35.w.fs1.HW0000.csv",),
                                 "75": ("kromschroeder/75.w.fs2.HW0000.csv",)}) == []
    assert model.subsets_loaded({"35": ("kromschroeder/35.w.fs1.csv",), "75": ("kromschroeder/75.w.fs2.csv",)}) == []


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
    model = Model.load()
    assert [s.file for s in model.subsets_loaded({"fc": ("tem/fc..wrsol.SW2422.csv",)})] == [WRSOL_2_40]
    assert [s.file for s in model.subsets_loaded({"FC": ("tem/fc..wrsol.SW2422.csv",)})] == [WRSOL_2_40]
    assert model.subsets_loaded({"fc": ("tem/fc..wrsol.SW2522.csv",)}) == []
    assert model.subsets_loaded({"15": ("tem/fc..wrsol.SW2422.csv",)}) == []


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
