"""The settings of a boiler, through a bridge that names them (`boiler_write`): the panel's dialog only, the two answers of
the bridge, the repair after a write it could not confirm. No release has such a setting yet: here one is put into the
metadata. Simulated, nothing goes to a bus."""
from __future__ import annotations

import asyncio
import copy
import json
import time
from datetime import timedelta
from unittest.mock import patch

import pytest
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.util import dt as dt_util

from custom_components.weishaupt import boiler_writes
from custom_components.weishaupt.boiler_writes import follow_block, issue_id
from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.panel import tree
from custom_components.weishaupt.repairs import async_create_fix_flow
from custom_components.weishaupt.writer import ConfirmationPending, WriteFailed
from defs471 import bundled, install
from ha_common import make_entry, setup
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from test_definitions_3_0 import _close, _mqtt

KEY, SET = "ga315/PumpSpeedMin", "weishaupt/ga315/boiler/set"
OFFER = {"unit": "%", "min": 20, "max": 99, "step": 1, "below": "PumpSpeedMax"}
ON = {"enabled": True, "boiler_enabled": True, "boiler_blocked": False}


def _document(risk: str = "boiler") -> dict:
    data = copy.deepcopy(bundled())
    device = next(key for key, d in data["devices"].items() if any(c["circuit"] == "ga315" for c in d["circuits"]))
    other = next(m for m in data["messages"].values() if m["circuit"] == "ga315" and m.get("menu"))
    data["messages"][KEY] = {
        "circuit": "ga315", "name": "PumpSpeedMin", "address": "08", "device": device, "menu": other["menu"],
        "kind": "setting", "label": {"en": "Setting: minimum pump speed (P42)", "fr": "Réglage : vitesse mini pompe (P42)"},
        "read": True, "passive": False, "poll": "on_demand",
        "write": {"source": "31", "runtime_checksum": False, "risk": risk, "proof": "reported", "open": ["check-byte"],
                  "level": "boiler", "min": 20, "max": 99, "step": 1, "below": "PumpSpeedMax",
                  "stored": {"address": 32}},
        "fields": [{"name": "value", "type": "UCH", "unit": "%"}]}
    return data


async def _entry(hass, writes: dict | None = None, offer: dict | None = OFFER, value: int | None = 40, risk="boiler"):
    install(hass, _document(risk))
    entry, bus, patches = await _mqtt(hass, bundled()["definitions"]["version"], ["ga315", "broadcast"],
                                      {"writes": ON if writes is None else writes})
    message = {"mqtt_level": "readonly"} | ({} if offer is None else {"boiler_write": offer})
    bus.emit("weishaupt/bridge/metadata", {"schema": 1, "messages": {KEY: message}})
    if value is not None:
        bus.emit("weishaupt/ga315/state", {"PumpSpeedMin": value})
    entry.runtime_data.writer.set_switch(True)
    await hass.async_block_till_done()
    bus.published.clear()
    return entry, bus, patches


async def _confirm(writer, value: float = 41) -> asyncio.Task:
    with pytest.raises(ConfirmationPending) as asked:
        await writer.async_request(KEY, value, "user", inline=True, language="en")
    held = asked.value.placeholders
    assert (held["current"], held["requested"]) == ("40 %", f"{value} %") and "20" in held["allowed"] and "99" in held["allowed"]
    assert "burner" in held["note"]
    return asyncio.create_task(writer.async_confirm(asked.value.pending_id, "user"))


async def _command(bus) -> dict:
    for _ in range(50):
        await asyncio.sleep(0)
        if found := [json.loads(p) for t, p, *_ in bus.published if t == SET]:
            assert len(found) == 1
            return found[0]
    raise AssertionError("nothing was sent")


def _answer(bus, command: dict, **result) -> None:
    bus.emit("weishaupt/ga315/result", {"correlation_id": command["correlation_id"], **result})


async def test_a_confirmed_value_is_written_and_read_back(hass):
    entry, bus, patches = await _entry(hass)
    try:
        hub = entry.runtime_data
        writer = hub.writer
        registry = er.async_get(hass)
        assert not [e for e in er.async_entries_for_config_entry(registry, entry.entry_id)
                    if KEY in e.unique_id and e.domain in ("number", "select")]
        (row,) = [r for d in tree(hass, hub)["devices"] for r in d["rows"] if r["message"] == KEY]
        assert row["writable"]["offered"] and (row["writable"]["minimum"], row["writable"]["maximum"]) == (20, 99)
        task = await _confirm(writer)
        command = await _command(bus)
        assert command == {"setting": "PumpSpeedMin", "value": 41, "expected": 40, "confirm": True,
                           "correlation_id": command["correlation_id"]}
        _answer(bus, command, status="in_progress")
        await asyncio.sleep(0)
        assert not task.done()
        _answer(bus, command, status="ok", before=40, after=41)
        done = await task
        assert (done["before"], done["requested"], done["read_back"], done["result"]) == (40, 41, 41, "ok")
        assert writer.changes[-1]["key"] == KEY and writer.changes[-1]["user_id"] == "user"
    finally:
        await _close(hass, entry, patches)


@pytest.mark.parametrize(("result", "error", "code", "journal"), [
    ({"status": "refused", "reason": "boiler_busy", "detail": "x"}, WriteRefused, "boiler_busy", "not sent"),
    ({"status": "refused", "reason": "value_changed", "detail": "now 45"}, WriteRefused, "value_changed", "not sent"),
    ({"status": "refused", "reason": "linked_bound", "detail": "x"}, WriteFailed, "write_failed", "not sent"),
    ({"status": "error", "reason": "not_sent", "detail": "x"}, WriteFailed, "write_failed", "not sent"),
    ({"status": "not_taken", "after": 40}, WriteFailed, "not_taken", "not taken"),
    ({"status": "doubtful", "reason": "check_byte_wrong", "after": 41}, WriteFailed, "boiler_doubtful", "doubtful"),
    ({"status": "doubtful", "reason": "fault_after_write", "fault": 51, "after": 41}, WriteFailed, "boiler_fault_after", "doubtful"),
    ({"status": "doubtful", "reason": "status_lost", "after": 41}, WriteFailed, "boiler_status_lost", "doubtful"),
])
async def test_any_other_outcome_is_told(hass, result, error, code, journal):
    entry, bus, patches = await _entry(hass)
    try:
        writer = entry.runtime_data.writer
        task = await _confirm(writer)
        _answer(bus, await _command(bus), **result)
        with pytest.raises(error) as told:
            await task
        assert told.value.code == code and writer.changes[-1]["result"] == journal
        assert (writer.changes[-1]["frames"] == []) == (journal == "not sent")
        if journal == "doubtful":
            assert told.value.placeholders["value"] == "40 %"
            assert told.value.placeholders.get("fault", "None") == str(result.get("fault"))
    finally:
        await _close(hass, entry, patches)


async def test_the_retained_state_gives_an_outcome_that_was_lost(hass):
    entry, bus, patches = await _entry(hass)
    try:
        task = await _confirm(entry.runtime_data.writer)
        command = await _command(bus)
        bus.emit("weishaupt/bridge/boiler_write", {"state": "idle", "write": None, "last": {
            "correlation_id": command["correlation_id"], "status": "ok", "after": 41}})
        assert (await task)["result"] == "ok"
    finally:
        await _close(hass, entry, patches)


async def test_nothing_but_the_dialog_writes(hass):
    """No service, no repair, no write without its confirmation, and a confirmation is used once."""
    entry, bus, patches = await _entry(hass)
    try:
        writer = entry.runtime_data.writer
        for ask in (writer.async_request(KEY, 41, None), writer.async_write(KEY, 41, None),
                    writer.async_write(KEY, 41, None, confirmed=True)):
            with pytest.raises(WriteRefused) as refused:
                await ask
            assert refused.value.code == "boiler_never_written"
        for value, code in ((19, "out_of_bounds"), (100, "out_of_bounds"), (40.5, "off_step")):
            with pytest.raises(WriteRefused) as refused:
                await writer.async_request(KEY, value, None, inline=True)
            assert refused.value.code == code
        writer.set_switch(False)
        with pytest.raises(WriteRefused) as refused:
            await writer.async_request(KEY, 41, None, inline=True)
        assert refused.value.code == "switch_off" and writer.pending == {}
        assert SET not in {topic for topic, *_ in bus.published}
    finally:
        await _close(hass, entry, patches)


@pytest.mark.parametrize(("given", "code", "why"), [
    ({"writes": {"enabled": True}, "offer": None}, "boiler_never_written", "boiler_writes_disabled"),
    ({"writes": ON | {"boiler_enabled": False}}, "boiler_writes_disabled", "boiler_writes_disabled"),
    ({"writes": ON | {"boiler_blocked": True}}, "boiler_writes_blocked", "boiler_writes_blocked"),
    ({"offer": None}, "boiler_never_written", "boiler"),
    ({"offer": {"unit": "%"}}, "boiler_never_written", "boiler"),
    ({"risk": "comfort"}, "boiler_never_written", "boiler"),
    ({"value": None}, "read_failed", None),
])
async def test_what_the_bridge_does_not_offer_is_refused(hass, given, code, why):
    entry, bus, patches = await _entry(hass, **given)
    try:
        hub = entry.runtime_data
        with pytest.raises(WriteRefused) as refused:
            await hub.writer.async_request(KEY, 41, None, inline=True)
        assert refused.value.code == code and bus.published == []
        (row,) = [r for d in tree(hass, hub)["devices"] for r in d["rows"] if r["message"] == KEY]
        assert row["writable"]["why_not"] == why and row["writable"]["offered"] is (why is None)
    finally:
        await _close(hass, entry, patches)


async def test_a_direct_ebusd_writes_no_boiler_setting(hass, fake):
    install(hass, _document())
    entry = make_entry(hass, fake, writes_enabled=True)
    await setup(hass, entry)
    writer = entry.runtime_data.writer
    writer.set_switch(True)
    assert writer.boiler is None and writer.spec_of(KEY) is None
    with pytest.raises(WriteRefused) as refused:
        await writer.async_request(KEY, 41, None, inline=True)
    assert refused.value.code == "boiler_never_written" and fake.writes == []


async def test_a_reload_ends_the_wait_and_keeps_the_journal(hass):
    entry, bus, patches = await _entry(hass)
    writer = entry.runtime_data.writer
    task = await _confirm(writer)
    _answer(bus, await _command(bus), status="in_progress")
    await _close(hass, entry, patches)
    with pytest.raises(WriteFailed) as told:
        await task
    assert told.value.code == "write_unknown" and writer.changes[-1]["result"] == "unknown"
    assert not writer._journal_unsaved and len(writer.boiler.open) == 1


def _state(cid: str, **result) -> dict:
    return {"state": "idle", "write": None, "last": {"correlation_id": cid, **result}}


async def test_an_outcome_after_the_wait_completes_the_journal(hass, monkeypatch):
    """The first answer was lost: told as unknown, and the outcome is journalled when it comes."""
    monkeypatch.setattr(boiler_writes, "STARTED_TIMEOUT", 0.01)
    entry, bus, patches = await _entry(hass)
    try:
        writer = entry.runtime_data.writer
        task = await _confirm(writer)
        command = await _command(bus)
        with pytest.raises(WriteFailed) as told:
            await task
        assert told.value.code == "write_unknown"
        _answer(bus, command, status="in_progress")
        assert [c["result"] for c in writer.changes] == ["unknown"]
        for _ in range(2):  # once
            bus.emit("weishaupt/bridge/boiler_write", _state(command["correlation_id"], status="ok", after=41))
        assert [c["result"] for c in writer.changes] == ["unknown", "ok"]
        assert (writer.changes[-1]["user_id"], writer.changes[-1]["read_back"]) == ("user", "41 %")
        assert writer.boiler.open == {}
    finally:
        await _close(hass, entry, patches)


@pytest.mark.parametrize(("state", "results"), [
    ({"status": "ok", "after": 41}, ["ok"]),
    ({"status": "doubtful", "after": 41}, ["doubtful"]),
    ("blocked", ["doubtful"]),
    (None, ["unknown"]),
])
async def test_home_assistant_stops_during_a_write(hass, state, results):
    """The task of the panel is cancelled, nothing unloads: the write is in the store, and its outcome is found later."""
    entry, bus, patches = await _entry(hass)
    try:
        writer = entry.runtime_data.writer
        task = await _confirm(writer)
        command = await _command(bus)
        cid = command["correlation_id"]
        stored = (await writer._journal_store.async_load())["boiler_open"]
        assert stored[cid]["value"] == 41 and stored[cid]["expected"] == 40
        task.cancel()
        with pytest.raises(asyncio.CancelledError):
            await task
        assert writer.changes == []
        await writer.boiler.async_stop()  # its timer only: nobody waits any more
        # the next start
        later = boiler_writes.BoilerSettings(entry.runtime_data, writer)
        writer.boiler = later
        entry.runtime_data.bridge_boiler = {}  # not offered again yet
        later.restore(json.loads(json.dumps(stored)))
        if state == "blocked":
            later.take_state({"state": "blocked", "last": None, "write": {"circuit": "ga315", "setting": "PumpSpeedMin"}})
        elif state is not None:
            later.take_state(_state(cid, **state))
        else:
            later.take_state(_state("another", status="ok"))
            assert writer.changes == []
            later.open[cid]["time"] -= boiler_writes.OUTCOME_KEPT
            async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=boiler_writes.OUTCOME_KEPT + 1))
            await hass.async_block_till_done()
        assert [c["result"] for c in writer.changes] == results and later.open == {}
        await later.async_stop()
    finally:
        await _close(hass, entry, patches)


async def test_a_read_on_demand_goes_first(hass):
    entry, bus, patches = await _entry(hass)
    try:
        hub = entry.runtime_data
        async with hub.refreshing:
            task = await _confirm(hub.writer)
            for _ in range(20):
                await asyncio.sleep(0)
            assert SET not in {topic for topic, *_ in bus.published} and hub.writer.waiting
        _answer(bus, await _command(bus), status="ok", after=41)
        assert (await task)["result"] == "ok"
        async with hub.refreshing:  # turned off while it waits
            bus.published.clear()
            bus.emit("weishaupt/ga315/state", {"PumpSpeedMin": 40})
            task = await _confirm(hub.writer)
            await asyncio.sleep(0)
            hub.writer.set_switch(False)
        with pytest.raises(WriteRefused) as refused:
            await task
        assert refused.value.code == "switch_off" and SET not in {topic for topic, *_ in bus.published}
    finally:
        await _close(hass, entry, patches)


async def test_the_repair_goes_with_the_entry(hass):
    entry, bus, patches = await _entry(hass)
    bus.emit("weishaupt/bridge/boiler_write", {"state": "blocked"})
    assert ir.async_get(hass).async_get_issue(DOMAIN, issue_id(entry.entry_id))
    await _close(hass, entry, patches)
    await hass.config_entries.async_remove(entry.entry_id)
    assert ir.async_get(hass).async_get_issue(DOMAIN, issue_id(entry.entry_id)) is None


async def test_a_block_is_a_repair_until_the_bridge_agrees(hass):
    entry, bus, patches = await _entry(hass)
    try:
        hub, issues = entry.runtime_data, ir.async_get(hass)
        blocked = {"state": "blocked", "last": None, "write": {
            "setting": "PumpSpeedMin", "label": {"en": "Minimum pump speed (P42)"}, "before": 40, "requested": 41}}
        task = await _confirm(hub.writer)
        await _command(bus)
        bus.emit("weishaupt/bridge/boiler_write", blocked)  # the bridge was stopped in the middle and started again
        with pytest.raises(WriteFailed) as told:
            await task
        assert told.value.code == "boiler_doubtful"
        issue = issues.async_get_issue(DOMAIN, issue_id(entry.entry_id))
        assert issue.translation_placeholders == {"setting": "Minimum pump speed (P42)", "value": "40"}
        with pytest.raises(WriteRefused) as refused:
            await hub.writer.async_request(KEY, 41, None, inline=True)
        assert refused.value.code == "boiler_writes_blocked"

        async def confirm(**answer):
            flow = await async_create_fix_flow(hass, issue.issue_id, issue.data)
            flow.hass = hass
            shown = await flow.async_step_init()
            assert shown["type"] == "form" and shown["description_placeholders"]["value"] == "40"
            bus.published.clear()
            asked = asyncio.create_task(flow.async_step_confirm({}))
            for _ in range(5):
                await asyncio.sleep(0)
            ((topic, payload, *_),) = bus.published
            sent = json.loads(payload)
            assert topic == "weishaupt/bridge/config/set" and sent["boiler_unblock"] is True
            bus.emit("weishaupt/bridge/result", {"correlation_id": sent["correlation_id"], **answer})
            return await asked

        assert (await confirm(status="refused", reason="boiler_check_byte", detail="x"))["reason"] == "still_blocked"
        assert issues.async_get_issue(DOMAIN, issue_id(entry.entry_id))
        assert (await confirm(status="ok"))["description"] == "unblocked"
        bus.emit("weishaupt/bridge/boiler_write", {"state": "idle", "write": None, "last": None})
        assert issues.async_get_issue(DOMAIN, issue_id(entry.entry_id)) is None
        hub.boiler_state = {"state": "blocked"}  # one that names nothing
        follow_block(hub)
        assert issues.async_get_issue(DOMAIN, issue_id(entry.entry_id)).translation_placeholders["setting"] == "?"
    finally:
        await _close(hass, entry, patches)


def _slow(store) -> tuple[asyncio.Event, asyncio.Event]:
    """The next save of this store reaches the disk, and returns only once released."""
    released, inside, write = asyncio.Event(), asyncio.Event(), store._async_write_data

    async def slow(data):
        await write(data)
        if not inside.is_set():
            inside.set()
            await released.wait()
    store._async_write_data = slow
    return released, inside


@pytest.mark.parametrize("which", ["_store", "_journal_store"])
@pytest.mark.parametrize(("change", "code"), [("switch", "switch_off"), ("block", "boiler_writes_blocked")])
async def test_what_changes_while_a_write_is_stored(hass, which, change, code):
    """Between the last check and the command nothing is awaited: nothing is sent, and nothing is told as doubtful."""
    entry, bus, patches = await _entry(hass)
    try:
        writer = entry.runtime_data.writer
        released, inside = _slow(getattr(writer, which))
        task = await _confirm(writer)
        await inside.wait()
        assert writer.waiting  # no read on demand slips in between
        if change == "switch":
            writer.set_switch(False)
        else:
            bus.emit("weishaupt/bridge/boiler_write", {"state": "blocked", "last": None, "write": {
                "circuit": "ga315", "setting": "PumpSpeedMin"}})
        released.set()
        with pytest.raises(WriteRefused) as refused:
            await task
        assert refused.value.code == code and writer.boiler.open == {} and writer.changes == [] and not writer.waiting
        assert SET not in {topic for topic, *_ in bus.published}
    finally:
        await _close(hass, entry, patches)


@pytest.mark.parametrize("which", ["_store", "_journal_store"])
async def test_a_reload_while_a_write_is_stored(hass, hass_storage, which):
    entry, bus, patches = await _entry(hass)
    old = entry.runtime_data.writer
    released, inside = _slow(getattr(old, which))
    task = await _confirm(old)
    await inside.wait()
    hass.loop.call_later(0.05, released.set)
    assert await hass.config_entries.async_reload(entry.entry_id)
    with pytest.raises(WriteFailed) as told:
        await task
    assert told.value.code == "write_failed" and SET not in {topic for topic, *_ in bus.published}
    assert entry.runtime_data.writer is not old and entry.runtime_data.writer.boiler.open == {}
    old.mark_journal()
    assert old._journal_closed and not old._journal_unsaved  # the file is the next load's
    await _close(hass, entry, patches)


async def test_reads_go_on_during_the_three_minutes(hass):
    entry, bus, patches = await _entry(hass)
    try:
        writer = entry.runtime_data.writer
        task = await _confirm(writer)
        command = await _command(bus)
        assert writer.waiting
        _answer(bus, command, status="in_progress")
        for _ in range(5):
            await asyncio.sleep(0)
        assert not writer.waiting and not task.done()
        _answer(bus, command, status="ok", after=41)
        await task
        assert not writer.waiting
    finally:
        await _close(hass, entry, patches)


@pytest.mark.parametrize(("last", "write", "ends"), [
    ({"correlation_id": "other", "status": "doubtful"}, {"circuit": "ga315", "setting": "PumpSpeedMin"}, False),
    (None, {"circuit": "ga315", "setting": "PumpSpeedMax"}, False),
    (None, {"circuit": "ga315", "setting": "PumpSpeedMin", "before": 40, "requested": 42}, False),
    (None, {"circuit": "ga315", "setting": "PumpSpeedMin", "before": 40, "requested": 41}, True),
    (None, {"circuit": "ga315", "setting": "PumpSpeedMin", "before": 40, "requested": 41, "correlation_id": None}, False),
    (None, None, True),
])
async def test_a_block_ends_only_its_own_write(hass, last, write, ends):
    entry, bus, patches = await _entry(hass)
    try:
        writer = entry.runtime_data.writer
        task = await _confirm(writer)
        command = await _command(bus)
        # an earlier one with the same values, whose outcome was lost
        sent = writer.boiler.open.pop(command["correlation_id"])
        writer.boiler.open.update({"earlier": dict(sent), command["correlation_id"]: sent})
        bus.emit("weishaupt/bridge/boiler_write", {"state": "blocked", "last": last, "write": write})
        for _ in range(5):
            await asyncio.sleep(0)
        assert task.done() is ends and "earlier" in writer.boiler.open
        if not ends:
            _answer(bus, command, status="refused", reason="boiler_writes_blocked", detail="x")
        with pytest.raises(WriteFailed if ends else WriteRefused):
            await task
    finally:
        await _close(hass, entry, patches)


async def test_a_setup_that_fails_leaves_no_timer_and_no_journal_to_save(hass):
    entry, bus, patches = await _entry(hass)
    await hass.config_entries.async_unload(entry.entry_id)
    made, restore = [], boiler_writes.BoilerSettings.restore

    def kept(self, stored):
        restore(self, {"c": {"key": KEY, "offer": OFFER, "value": 41, "expected": 40, "topic": SET, "time": time.time()}})
        made.append(self)
    with patch.object(boiler_writes.BoilerSettings, "restore", kept), \
            patch("custom_components.weishaupt._async_finish_entry_setup", side_effect=RuntimeError("x")):
        await hass.config_entries.async_setup(entry.entry_id)
    (left,) = made
    assert left._give_up is None and left.writer._journal_closed
    for p in patches:
        p.stop()


async def test_a_last_without_a_status(hass):
    entry, bus, patches = await _entry(hass)
    try:
        boiler = entry.runtime_data.writer.boiler
        boiler.open["c"] = {"key": KEY, "offer": OFFER, "value": 41, "expected": 40, "topic": SET, "time": time.time()}
        boiler.take_state(_state("c"))
        assert boiler.open == {}
    finally:
        await _close(hass, entry, patches)


async def test_a_block_that_names_an_earlier_write(hass):
    entry, bus, patches = await _entry(hass)
    try:
        writer = entry.runtime_data.writer
        sent = {"key": KEY, "offer": OFFER, "value": 41, "expected": 40, "topic": SET, "time": time.time()}
        writer.boiler.open.update({"a": dict(sent), "b": dict(sent)})
        bus.emit("weishaupt/bridge/boiler_write", {"state": "blocked", "last": None, "write": {
            "circuit": "ga315", "setting": "PumpSpeedMin", "before": 40, "requested": 41, "correlation_id": "a"}})
        assert list(writer.boiler.open) == ["b"] and [c["result"] for c in writer.changes] == ["doubtful"]
    finally:
        await _close(hass, entry, patches)


@pytest.mark.parametrize("after", [float("nan"), float("inf")])
async def test_an_outcome_with_a_value_that_is_no_number(hass, after):
    entry, bus, patches = await _entry(hass)
    try:
        writer = entry.runtime_data.writer
        task = await _confirm(writer)
        _answer(bus, await _command(bus), status="ok", after=after)
        assert (await task)["read_back"] is None and [c["result"] for c in writer.changes] == ["ok"]
    finally:
        await _close(hass, entry, patches)


async def test_a_change_told_after_a_reload_goes_to_the_new_journal(hass):
    """An ordinary write that was under way."""
    entry, bus, patches = await _entry(hass)
    old = entry.runtime_data.writer
    assert await hass.config_entries.async_reload(entry.entry_id)
    new = entry.runtime_data.writer
    old._change("em2/SupplyMaxTemp", "70", "71", [], "ok")
    assert new is not old and new.changes[-1]["key"] == "em2/SupplyMaxTemp" and new._journal_unsaved
    assert not old._journal_unsaved
    await _close(hass, entry, patches)
