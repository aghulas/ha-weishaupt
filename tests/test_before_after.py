"""Before and after, on the page Checks: what moves with a setting the owner changes at the unit and comes back with it.
Reads only, one trial at a time, the first value named until it is found again, whatever stops in between."""
from __future__ import annotations

import asyncio
import json

import pytest
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt import async_remove_entry, before_after, check_core, field_check, report
from custom_components.weishaupt.const import DOMAIN
from ha_common import make_entry, settled, setup, wait_until

SETTING = "fs1/RoomSetbackTemp"
ASKED = {"device": "room1", "what": "setback temperature", "first": "16", "next": "17", "effect": "none"}


@pytest.fixture(autouse=True)
def _short(monkeypatch):
    monkeypatch.setattr(field_check, "CHECK_PAUSE", 0.0)
    monkeypatch.setattr(report, "REPORT_GAP", 0.0)
    monkeypatch.setattr(before_after, "BREAK", 0.0)
    monkeypatch.setattr(before_after, "BUSY_WAIT", 0.0)


class Owner:
    """The page, and the owner at the unit."""

    def __init__(self, hass, fake, entry, client) -> None:
        self.hass, self.fake, self.entry, self.client, self.number = hass, fake, entry, client, 0

    async def ask(self, command: str = "", **more) -> dict:
        self.number += 1
        await self.client.send_json({"id": self.number, "type": f"weishaupt/panel/before_after{command}",
                                     "entry_id": self.entry.entry_id} | more)
        return await self.client.receive_json()

    async def trial(self) -> dict:
        return (await self.ask())["result"]["trial"]

    async def read(self, command: str, **more) -> dict:
        answer = await self.ask(command, **more)
        assert answer["success"], answer
        assert answer["result"]["trial"]["reading"]
        await self.idle()
        return await self.trial()

    async def idle(self) -> None:
        await wait_until(lambda: not before_after._running(self.hass))

    def reminder(self):
        return ir.async_get(self.hass).async_get_issue(DOMAIN, before_after.issue_id(self.entry.entry_id))


@pytest.fixture
async def owner(hass, fake, hass_ws_client):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    fake.reads[SETTING] = "16"
    return Owner(hass, fake, entry, await hass_ws_client(hass))


def _keys(trial: dict, kind: str) -> list[str]:
    return [item["key"] for item in trial["result"][kind]]


async def test_a_setting_changed_and_put_back_is_a_candidate(owner):
    fake = owner.fake
    devices = {d["id"]: d for d in (await owner.ask())["result"]["devices"]}
    assert "room1" in devices and all(owner.entry.runtime_data.devices[d].type in ("room", "module") for d in devices)
    assert devices["room1"]["effects"] == ["operating_mode", "circuit_type"]
    fake.commands.clear()
    trial = await owner.read("_start", **ASKED)
    assert trial["phase"] == "change" and trial["result"] is None and trial["error"] is None
    asked = [c.split("read -f -c ")[1] for _, c in fake.commands if c.startswith("read -f -c fs1")]
    assert asked.count("fs1 RoomSetbackTemp") == 2 and not [c for c in asked if "SystemMinute" in c]
    placeholders = owner.reminder().translation_placeholders
    assert placeholders["first"] == "16" and placeholders["what"] == "setback temperature"

    fake.reads[SETTING] = "17"
    trial = await owner.read("_read", step="after")
    assert trial["phase"] == "put_back" and _keys(trial, "unread") == [f"{SETTING}/value"] and owner.reminder()

    fake.reads[SETTING] = "16"
    fake.commands.clear()
    trial = await owner.read("_read", step="back")
    assert trial["phase"] == "done" and not trial["by_hand"] and owner.reminder() is None
    (item,) = trial["result"]["candidate"]
    assert [[r["raw"] for r in item["reads"][s]] for s in ("before", "after", "back")] == [["16"] * 2, ["17"] * 2, ["16"] * 2]
    assert item["kind"] == "setting" and item["telegram"].startswith("355022")
    # the last pass: what moved, and what a unit changes by itself
    reads = {c.split()[-1] for _, c in fake.commands if c.startswith("read -f -c fs1")}
    assert {"RoomSetbackTemp", "HolidayStartYear", "HeatingCircuitType"} <= reads and len(reads) < 15
    assert not fake.writes and "127.0.0.1" not in json.dumps(trial)
    assert (await owner.ask("_end"))["result"]["trial"] is None  # forgotten when the owner says so


async def test_a_value_that_moves_by_itself_is_set_apart(owner, monkeypatch):
    fake, plain = owner.fake, owner.fake._read
    count = iter(range(10**6))
    monkeypatch.setattr(fake, "_read", lambda c, n: str(20 + next(count) % 7 / 2) if (c, n) == ("fs1", "RoomTemp") and plain(c, n) else plain(c, n))
    await owner.read("_start", **ASKED)
    fake.reads[SETTING] = "17"
    await owner.read("_read", step="after")
    fake.reads[SETTING] = "16"
    trial = await owner.read("_read", step="back")
    assert _keys(trial, "candidate") == [f"{SETTING}/value"] and trial["phase"] == "done"
    assert [k.split("/")[1] for k in _keys(trial, "own")] == ["RoomTemp"]


async def test_a_value_not_put_back_keeps_the_reminder(owner):
    fake = owner.fake
    await owner.read("_start", **ASKED)
    fake.reads[SETTING] = "17"
    await owner.read("_read", step="after")
    trial = await owner.read("_read", step="back")
    assert trial["phase"] == "put_back" and _keys(trial, "moved") == [f"{SETTING}/value"] and owner.reminder()
    assert (await owner.ask("_start", **ASKED))["error"]["code"] == "trial_open"
    fake.reads[SETTING] = "16"
    assert (await owner.read("_read", step="back"))["phase"] == "done" and owner.reminder() is None


async def test_a_setting_the_unit_changed_by_itself_keeps_the_reminder(owner):
    """Standby and back: the mode is back, a year of the holiday period is not."""
    fake = owner.fake
    fake.reads |= {"fs1/OperatingMode": "HeatingProgram1", "fs1/HolidayStartYear": "27"}
    await owner.read("_start", **ASKED | {"effect": "operating_mode"})
    fake.reads["fs1/OperatingMode"] = "Standby"
    await owner.read("_read", step="after")
    fake.reads |= {"fs1/OperatingMode": "HeatingProgram1", "fs1/HolidayStartYear": "0"}
    trial = await owner.read("_read", step="back")
    assert [k.split("/")[1] for k in _keys(trial, "candidate")] == ["OperatingMode"]
    assert [k.split("/")[1] for k in _keys(trial, "later")] == ["HolidayStartYear"]
    assert trial["phase"] == "put_back" and owner.reminder()


async def test_nothing_moved_ends_on_the_word_of_the_owner(owner):
    await owner.read("_start", **ASKED)
    trial = await owner.read("_read", step="after")
    assert not any(trial["result"][k] for k in ("candidate", "moved", "unread", "later", "own"))
    assert (await owner.read("_read", step="back"))["phase"] == "put_back"  # the last pass proves nothing here
    trial = (await owner.ask("_end"))["result"]["trial"]
    assert trial["phase"] == "done" and trial["by_hand"] and owner.reminder() is None


async def test_a_temperature_that_came_back_is_not_the_first_value(owner):
    await owner.read("_start", **ASKED)
    kept = owner.fake.reads["fs1/RoomTemp"]
    owner.fake.reads["fs1/RoomTemp"] = "11.5"
    await owner.read("_read", step="after")
    owner.fake.reads["fs1/RoomTemp"] = kept
    trial = await owner.read("_read", step="back")
    assert [k.split("/")[1] for k in _keys(trial, "candidate")] == ["RoomTemp"]
    assert trial["phase"] == "put_back" and owner.reminder()


async def test_a_silent_device(owner, monkeypatch):
    fake, plain = owner.fake, owner.fake._read
    silent = lambda c, n: "ERR: read timeout" if c == "fs1" else plain(c, n)  # noqa: E731
    monkeypatch.setattr(fake, "_read", silent)
    trial = await owner.read("_start", **ASKED)
    assert trial["phase"] == "before" and trial["error"] == "no_answer" and owner.reminder() is None
    assert len([c for _, c in fake.commands if c == "read -f -c fs1 RoomSetbackTemp"]) <= 2  # not asked for the rest
    monkeypatch.setattr(fake, "_read", plain)
    await owner.read("_start", **ASKED)
    monkeypatch.setattr(fake, "_read", silent)  # after the change: the owner still has the value to put back
    trial = await owner.read("_read", step="after")
    assert trial["phase"] == "change" and trial["error"] == "no_answer" and owner.reminder()
    # one message without an answer is counted, and never taken for a change
    monkeypatch.setattr(fake, "_read", lambda c, n: "ERR: read timeout" if (c, n) == ("fs1", "RoomSetbackTemp") else plain(c, n))
    trial = await owner.read("_read", step="after")
    assert trial["phase"] == "put_back" and trial["result"]["silent"] == 1 and not trial["result"]["unread"]


async def test_the_page_closed_in_the_middle(owner, hass_ws_client):
    answer = await owner.ask("_start", **ASKED)
    assert answer["result"]["trial"]["reading"]["step"] == "before"
    await owner.client.close()
    await owner.idle()
    owner.client, owner.number = await hass_ws_client(owner.hass), 0
    trial = await owner.trial()
    assert trial["phase"] == "change" and trial["first"] == "16" and owner.reminder()


async def _hold(monkeypatch) -> asyncio.Event:
    """The passes from now on wait in their first request."""
    reached = asyncio.Event()

    async def collect(hub, keys):
        reached.set()
        await asyncio.Event().wait()

    monkeypatch.setattr(field_check, "collect", collect)
    return reached


@pytest.mark.parametrize("step", ["before", "after", "back"])
async def test_a_restart_in_the_middle_of_a_pass(owner, monkeypatch, step):
    hass, entry, plain = owner.hass, owner.entry, field_check.collect
    if step != "before":
        await owner.read("_start", **ASKED)
    if step == "back":
        owner.fake.reads[SETTING] = "17"
        await owner.read("_read", step="after")
    reached = await _hold(monkeypatch)
    await (owner.ask("_start", **ASKED) if step == "before" else owner.ask("_read", step=step))
    await asyncio.wait_for(reached.wait(), 5)
    ir.async_delete_issue(hass, DOMAIN, before_after.issue_id(entry.entry_id))  # a restart keeps none of them
    assert await hass.config_entries.async_reload(entry.entry_id)
    await owner.idle()
    trial = await owner.trial()
    assert trial["error"] == "interrupted" and trial["reading"] is None and trial["first"] == "16"
    assert trial["phase"] == {"before": "before", "after": "change", "back": "put_back"}[step]
    assert bool(owner.reminder()) is (step != "before")
    assert entry.runtime_data.report_running is False
    monkeypatch.setattr(field_check, "collect", plain)
    await settled(hass, entry)
    again = await owner.read("_start", **ASKED) if step == "before" else await owner.read("_read", step=step)
    assert again["error"] is None


async def test_the_first_pass_can_be_stopped(owner, monkeypatch):
    plain, reached = field_check.collect, await _hold(monkeypatch)
    await owner.ask("_start", **ASKED)
    await asyncio.wait_for(reached.wait(), 5)
    assert (await owner.ask("_end"))["result"]["trial"] is None
    assert owner.entry.runtime_data.report_running is False and not before_after._running(owner.hass)
    monkeypatch.setattr(field_check, "collect", plain)
    await owner.read("_start", **ASKED)
    reached = await _hold(monkeypatch)
    await owner.ask("_read", step="after")
    assert (await owner.ask("_end"))["error"]["code"] == "busy"  # a value is changed: nothing is forgotten in passing


async def test_refusals(owner, hass_ws_client, hass_read_only_access_token):
    hub, before = owner.entry.runtime_data, len(owner.fake.commands)
    boiler = next(d.id for d in hub.devices.values() if d.type == "boiler")
    assert (await owner.ask("_start", **ASKED | {"device": boiler}))["error"]["code"] == "not_readable"
    assert (await owner.ask("_start", **ASKED | {"effect": "circuit_type"}))["error"]["code"] == "effect_refused"
    assert (await owner.ask("_start", **ASKED | {"first": "  "}))["success"] is False
    assert (await owner.ask("_read", step="after"))["error"]["code"] == "no_trial"
    hub.report_running = True
    assert (await owner.ask("_start", **ASKED))["error"]["code"] == "busy" and hub.report_running
    hub.report_running = False
    assert not [c for _, c in owner.fake.commands[before:] if c.startswith("read -f")] and await owner.trial() is None
    await owner.read("_start", **ASKED)
    hub.model.version, version = "9.9.9", hub.model.version
    assert (await owner.ask("_read", step="after"))["error"]["code"] == "definitions_changed" and owner.reminder()
    hub.model.version = version
    client = await hass_ws_client(owner.hass, hass_read_only_access_token)
    for number, command in enumerate(("", "_end"), 1):
        await client.send_json({"id": number, "type": f"weishaupt/panel/before_after{command}", "entry_id": owner.entry.entry_id})
        assert (await client.receive_json())["error"]["code"] == "unauthorized"


async def test_an_entry_removed_leaves_nothing(owner):
    await owner.read("_start", **ASKED)
    await async_remove_entry(owner.hass, owner.entry)
    assert owner.reminder() is None and await before_after._load(owner.hass, owner.entry.entry_id) is None


async def test_through_the_bridge(hass, monkeypatch):
    """Requests of ten names at most, one after the other; a bridge that is busy for a moment is asked again."""
    from test_mqtt import _bridge_info, _FakeMqttBus, _setup_mqtt_entry

    bus = _FakeMqttBus()
    entry = await _setup_mqtt_entry(hass, bus)
    hub = entry.runtime_data
    asked = {**ASKED, "device": next(d.id for d in hub.devices.values() if d.type == "room")}
    with pytest.raises(field_check.CheckRefused) as err:
        await before_after.async_start(hass, hub, entry.entry_id, asked)
    assert err.value.code == "bridge_too_old"
    bus.emit("weishaupt/bridge/info", _bridge_info() | {"field_checks": True})
    await hass.async_block_till_done()
    requests: list[list[str]] = []

    async def check(keys, timeout):
        requests.append(keys)
        if len(requests) == 2:
            return {"status": "refused", "reason": "boiler_write_running"}
        read = {"at": "t", "decoded": "1", "answer": "0101", "error": None}
        return {"status": "ok", "check": {"versions": {"bridge": "x"}, "entries": [
            {"key": k, "address": "30", "device": None, "telegram": "30", "error": None, "reads": [read, read]} for k in keys]}}

    monkeypatch.setattr(hub, "async_bridge_check", check)
    await before_after.async_start(hass, hub, entry.entry_id, asked)
    await wait_until(lambda: not before_after._running(hass))
    trial = (await before_after.view(hass, hub, entry.entry_id))["trial"]
    assert trial["phase"] == "change" and trial["error"] is None and trial["about"]["versions"]["bridge"] == "x"
    assert max(map(len, requests)) == check_core.MAX_MESSAGES and requests[1] == requests[2]
    keys = [k for r in (requests[:1] + requests[2:]) for k in r]
    assert len(keys) == len(set(keys)) == len(before_after.messages_of(hub, hub.devices[asked["device"]]))


@pytest.mark.parametrize(("before", "after", "back", "expected"), [
    (["1", "1"], ["1", "1"], None, "still"), (["1", "2"], ["1", "1"], None, "own"), (["1"], ["2", "3"], ["1"], "own"),
    (["1", "1"], ["2", "2"], None, "unread"), (["1", "1"], ["2", "2"], ["1", "1"], "candidate"),
    (["1", "1"], ["2", "2"], ["3", "3"], "moved"), (["1", "1"], ["1", "1"], ["2", "2"], "later")])
def test_movement(before, after, back, expected):
    assert before_after._movement(before, after, back) == expected
