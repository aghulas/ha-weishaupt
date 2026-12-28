"""The settings of a boiler, through a bridge that names them (`boiler_write`): the panel's dialog only, the two answers of
the bridge, the repair after a write it could not confirm. No release has such a setting yet: here one is put into the
metadata. Simulated, nothing goes to a bus."""
from __future__ import annotations

import asyncio
import copy
import json

import pytest
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt.boiler_writes import follow_block, issue_id
from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.panel import tree
from custom_components.weishaupt.repairs import async_create_fix_flow
from custom_components.weishaupt.writer import ConfirmationPending, WriteFailed
from defs471 import bundled, install
from ha_common import make_entry, setup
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
        "write": {"source": "31", "runtime_checksum": False, "risk": risk, "proof": "captured", "open": [],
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
        if code == "boiler_doubtful":
            assert told.value.placeholders["value"] == "40 %"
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
    assert not writer._journal_unsaved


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
