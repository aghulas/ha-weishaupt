"""An ebusd that loaded a file that holds part of its circuit (`subset_files`): the messages it leaves out are no
mismatch, no repair, not read, their entities removed as stale; the settings it reads only are not offered for
writing, without a warning. The bundled definitions have no such file from 4.5.0 (4.0.0 to 4.4.0: `fc..wrsol.SW2422`, the WRSol 2.40 at `fc`
without the collector power), so a made-up narrower room unit file shows the behaviour."""
from __future__ import annotations

import logging

import pytest
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt import model as model_module
from custom_components.weishaupt.const import DOMAIN
from ha_common import make_entry, settled, setup

NARROW = "35.w.fs1.SW9999"
LEFT_OUT = ("OutsideTemp", "RoomTemp", "SwitchOnRuntime", "PowerDemand")


@pytest.fixture
def with_subset(monkeypatch):
    """The bundled metadata with a narrower file of room unit 1, `35.w.fs1.SW9999`: every message of `fs1` but
    LEFT_OUT, none written."""
    original = model_module.Model.from_dict.__func__

    def from_dict(cls, data):
        model = original(cls, data)
        holds = frozenset(m.name for m in model.messages.values() if m.circuit == "fs1" and m.name not in LEFT_OUT)
        model.subset_files = {NARROW: model_module.SubsetFile(NARROW, "fs1", "35", holds, frozenset())}
        return model
    monkeypatch.setattr(model_module.Model, "from_dict", classmethod(from_dict))


def remote_control(fake) -> None:
    """ebusd as with that narrower file loaded at 35: its messages only, no write line."""
    fake.info = fake.info.replace("kromschroeder/35.w.fs1.csv", f"kromschroeder/{NARROW}.csv")
    for name in LEFT_OUT:
        fake.remove_message(f"fs1/{name}")
    fake.write_definitions["fs1"] = ""


def _id(hass, entry, platform: str, suffix: str):
    return er.async_get(hass).async_get_entity_id(platform, DOMAIN, f"{entry.entry_id}_{suffix}")


async def test_no_repair_no_read_no_write(hass, fake, with_subset, caplog):
    remote_control(fake)
    entry = make_entry(hass, fake, writes_enabled=True)
    with caplog.at_level(logging.WARNING):
        await setup(hass, entry)
    hub = entry.runtime_data
    assert hub.omitted == {f"fs1/{name}" for name in LEFT_OUT}
    assert "fs1/RoomNormalTemp" in hub.unwritten and "fs1/RoomNormalTemp" in hub.usable
    assert hub.mismatches == [] and not hub.omitted & hub.usable
    assert ir.async_get(hass).async_get_issue(DOMAIN, f"definitions_mismatch_{entry.entry_id}") is None
    assert _id(hass, entry, "sensor", "fs1/OutsideTemp/value") is None
    assert _id(hass, entry, "sensor", "fs1/RoomNormalTemp/value") is not None
    writer = hub.writer
    assert not [k for k in writer.specs if k.startswith("fs1/")]
    assert writer.not_writable["fs1/RoomNormalTemp"] == "read only in the file ebusd loaded for this device"
    assert _id(hass, entry, "number", "fs1/RoomNormalTemp/value") is None
    assert [k for k in writer.specs if k.startswith("fs2/")]  # the other room unit keeps its writes
    assert not [r for r in caplog.records if r.levelno >= logging.WARNING and r.name.endswith("writer")
                and str((r.args or ("",))[0]).startswith("fs1/")]
    await settled(hass, entry)
    assert not [c for _, c in fake.reads_of() if "fs1 OutsideTemp" in c]


async def test_entities_left_out_are_removed_as_stale(hass, fake, with_subset):
    """First the room unit's file, then the narrower one: the entities of what it leaves out go, and
    the stale-entity removal is not held back by a `missing` message."""
    entry = make_entry(hass, fake, writes_enabled=True)
    await setup(hass, entry)
    outside = _id(hass, entry, "sensor", "fs1/OutsideTemp/value")
    setting = _id(hass, entry, "number", "fs1/RoomNormalTemp/value")
    assert outside is not None and setting is not None
    remote_control(fake)
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    registry = er.async_get(hass)
    assert registry.async_get(outside) is None and registry.async_get(setting) is None
    assert _id(hass, entry, "sensor", "fs1/RoomNormalTemp/value") is not None
    assert ir.async_get(hass).async_get_issue(DOMAIN, f"definitions_mismatch_{entry.entry_id}") is None


WRSOL_2_40_LINE = 'address fc: slave #7, scanned "MF=TEM;ID=19146;SW=2422;HW=1112", loaded "tem/fc..wrsol.SW2422.csv"'


def wrsol_2_40(fake) -> None:
    """The simulated ebusd with a WRSol 2.40 at `fc` beside the installation: `tem/fc..wrsol.SW2422` loaded, its ten
    messages (the collector power public from definitions 4.5.0), the reads those of the fixtures."""
    from test_definitions_3_7 import _readings

    fake.info += "\n" + WRSOL_2_40_LINE
    fake.definitions["wrsol"] = "\n".join(
        f"r,wrsol,{r['message']},x,,fc,0900,{r['master'].replace(' ', '')},value,s,"
        + ("SIN,10,°C," if "Temp" in r["message"] else "UIN,10,MWh," if r["message"] == "YieldTotal"
           else "UIN,,kWh," if r["message"] == "YieldPartial"
           else "UIN,10,%," if r["message"] in ("CollectorPumpSpeed", "CollectorPumpAverageSpeed")
           else "UIN,10,kW," if r["message"] == "CollectorPower"
           else "UIN,,h,")
        for r in {r["message"]: r for r in _readings("solar")}.values())
    fake.write_definitions["wrsol"] = ""
    fake._synthesize()


async def test_the_wrsol_2_40_of_the_bundled_definitions(hass, fake, caplog):
    """No `with_subset`: the bundled metadata alone, which has no `subset_files` from definitions 4.5.0: the file
    at `fc` holds the whole circuit, the collector power included."""
    wrsol_2_40(fake)
    entry = make_entry(hass, fake, writes_enabled=True)
    with caplog.at_level(logging.WARNING):
        await setup(hass, entry)
    hub = entry.runtime_data
    assert "solar" in hub.devices
    assert hub.omitted == set() and hub.model.subset_files == {}
    assert not [m for m in hub.mismatches if m.key.startswith("wrsol/")]
    assert ir.async_get(hass).async_get_issue(DOMAIN, f"definitions_mismatch_{entry.entry_id}") is None
    held = {key for key in hub.model.messages if key.startswith("wrsol/")} - set(hub.model.hypotheses)
    assert len(held) == 10 and held <= hub.usable and "wrsol/CollectorPower" in held
    assert _id(hass, entry, "sensor", "wrsol/CollectorPower/value") is not None
    assert _id(hass, entry, "sensor", "wrsol/CollectorTemp/value") is not None
    assert not [k for k in hub.writer.specs if k.startswith("wrsol/")]
    assert not [r for r in caplog.records if r.levelno >= logging.WARNING and r.name.startswith("custom_components")
                and "wrsol" in r.getMessage()]
    await settled(hass, entry)
    asked = " ".join(c for _, c in fake.reads_of())
    assert "wrsol CollectorTemp" in asked and "wrsol CollectorPower" in asked


async def test_an_ebusd_still_on_4_4_names_the_collector_power(hass, fake):
    """The files of 4.4.0 at `fc` hold nine of the messages: with this release the collector power is missing."""
    wrsol_2_40(fake)
    fake.remove_message("wrsol/CollectorPower")
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    assert [(m.key, m.reason) for m in entry.runtime_data.mismatches if m.key.startswith("wrsol/")] == [
        ("wrsol/CollectorPower", "missing")]


async def test_the_experimental_collector_power_is_removed(hass, fake):
    """The sensor the experimental reads of definitions 4.4.0 created for `CollectorPowerRaw`."""
    wrsol_2_40(fake)
    entry = make_entry(hass, fake)
    old = er.async_get(hass).async_get_or_create(
        "sensor", DOMAIN, f"{entry.entry_id}_wrsol/CollectorPowerRaw/value", config_entry=entry).entity_id
    await setup(hass, entry)
    assert er.async_get(hass).async_get(old) is None
    assert _id(hass, entry, "sensor", "wrsol/CollectorPower/value") is not None
