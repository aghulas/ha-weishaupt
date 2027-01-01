"""Write trial, on the page Checks: one setting moved by one step and put back, through the writer that exists. On a
simulated ebusd only. What matters most here: which settings may be used at all, the first value on disk before the write,
one way back and never over someone else's value, nothing written after a restart."""
from __future__ import annotations

import asyncio
import json
from contextlib import contextmanager

import pytest
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.storage import Store
from homeassistant.util.file import WriteError

from custom_components.weishaupt import before_after, field_check, guard, report, write_trial
from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.model import Model
from ha_common import settled, wait_until
from test_ha_writes import log, writing  # noqa: F401 - `log` is a fixture

NORMAL, SETBACK, DHW = "fs1/RoomNormalTemp", "fs1/RoomSetbackTemp", "fs1/DHWSetpoint"
KEYS = {"RoomNormalTemp": {"step": 0.5}, "RoomSetbackTemp": {"step": 0.5}, "DHWSetpoint": {"step": 1, "down": True}}


def _with_key(monkeypatch, names=KEYS, circuits=("fs1", "fs2", "fs3", "em2", "em3")) -> None:
    """The definitions with `write.trial` on these settings only (the release has it from 4.13.0), whatever the release says."""
    plain = Model.from_dict.__func__

    def from_dict(cls, data):
        data = json.loads(json.dumps(data))
        for message in data["messages"].values():
            (message.get("write") or {}).pop("trial", None)
            if message["name"] in names and message.get("write") and message["circuit"] in circuits:
                message["write"]["trial"] = names[message["name"]]
        return plain(cls, data)

    monkeypatch.setattr(Model, "from_dict", classmethod(from_dict))


@pytest.fixture(autouse=True)
def _short(monkeypatch):
    for module, name in ((field_check, "CHECK_PAUSE"), (report, "REPORT_GAP"), (before_after, "BREAK"),
                         (before_after, "BUSY_WAIT"), (guard, "MIN_INTERVAL")):
        monkeypatch.setattr(module, name, 0.0)


class Page:
    def __init__(self, hass, fake, entry, client) -> None:
        self.hass, self.fake, self.entry, self.client, self.number = hass, fake, entry, client, 0
        self.at: dict[int, object] = {}  # what happens during the n-th wait of the trial
        self.waits: list[float] = []

    @property
    def writer(self):
        return self.entry.runtime_data.writer

    async def pause(self, seconds: float) -> None:
        self.waits.append(seconds)
        if (event := self.at.pop(len(self.waits), None)) is not None:
            done = event()
            if asyncio.iscoroutine(done):
                await done

    async def ask(self, command: str = "", **more) -> dict:
        self.number += 1
        await self.client.send_json({"id": self.number, "type": f"weishaupt/panel/write_trial{command}",
                                     "entry_id": self.entry.entry_id} | more)
        return await self.client.receive_json()

    async def state(self) -> dict:
        return (await self.ask())["result"]

    async def idle(self) -> None:
        await wait_until(lambda: not write_trial._running(self.hass))

    async def done(self, command: str, **more) -> dict:
        answer = await self.ask(command, **more)
        assert answer["success"], answer
        await self.idle()
        return (await self.state())["trial"]

    async def prepare(self, key: str = NORMAL) -> dict:
        return await self.done("_start", key=key)

    async def trial(self, key: str = NORMAL) -> dict:
        """Prepared, then confirmed."""
        ready = await self.prepare(key)
        assert ready["phase"] == "ready", ready
        return await self.done("_confirm", first=ready["first"], next=ready["next"])

    def reminder(self):
        return ir.async_get(self.hass).async_get_issue(DOMAIN, write_trial.issue_id(self.entry.entry_id))

    def written(self) -> list[float]:
        """The values sent to the bus, in order."""
        return [int.from_bytes(bytes.fromhex(text)[-2:], "little", signed=True) / 10 for _, _, text in self.fake.writes]

    async def restart(self) -> None:
        ir.async_delete_issue(self.hass, DOMAIN, write_trial.issue_id(self.entry.entry_id))  # a restart keeps none
        assert await self.hass.config_entries.async_reload(self.entry.entry_id)
        await self.idle()
        await settled(self.hass, self.entry)


@pytest.fixture
async def page(hass, fake, log, hass_ws_client, monkeypatch):  # noqa: F811
    _with_key(monkeypatch)
    fake.reads |= {NORMAL: "20.0", SETBACK: "17.0", DHW: "50.0"}
    entry, _ = await writing(hass, fake, log)
    await settled(hass, entry)
    fake.reads |= {NORMAL: "20.0", SETBACK: "17.0", DHW: "50.0"}
    page = Page(hass, fake, entry, await hass_ws_client(hass))
    monkeypatch.setattr(write_trial, "pause", page.pause)
    return page


# ---- which settings ------------------------------------------------------------------------------------------------


async def test_the_closed_list(page):
    settings = {s["key"]: s for s in (await page.state())["settings"]}
    assert {k.split("/")[1] for k in settings} == set(KEYS) == set(write_trial.TRIALS)
    assert {k.split("/")[0] for k in settings} <= {"fs1", "fs2", "fs3", "em2", "em3"}
    types = {page.entry.runtime_data.devices[s["devices"][0]].type for s in settings.values()}
    assert types <= {"room", "module"} and "fs2/RoomSetbackTemp" not in settings
    assert all(s["down"] == k.endswith("DHWSetpoint") for k, s in settings.items())
    assert not page.fake.writes


async def test_without_the_key_nothing_is_offered(hass, fake, log, hass_ws_client, monkeypatch):  # noqa: F811
    """Definitions before 4.13.0."""
    _with_key(monkeypatch, {})
    entry, writer = await writing(hass, fake, log)
    page = Page(hass, fake, entry, await hass_ws_client(hass))
    assert NORMAL in writer.specs
    assert await page.state() == {"settings": [], "trial": None, "closed": False}
    assert (await page.ask("_start", key=NORMAL))["error"]["code"] == "not_offered"


async def test_a_metadata_file_cannot_add_a_setting(hass, fake, log, hass_ws_client, monkeypatch):  # noqa: F811
    """The key on every write of the file: other names, the system manager, another step."""
    names = {m.name for m in Model.load().messages.values() if m.write is not None}
    _with_key(monkeypatch, dict.fromkeys(names, {"step": 0.5}), {c.circuit for c in Model.load().messages.values()})
    entry, _ = await writing(hass, fake, log)
    page = Page(hass, fake, entry, await hass_ws_client(hass))
    offered = [s["key"] for s in (await page.state())["settings"]]
    assert {k.split("/")[1] for k in offered} == {"RoomNormalTemp", "RoomSetbackTemp"}  # hot water: not the step of the list
    assert not {k.split("/")[0] for k in offered} & {"ka", "em1"}
    for key in ("ka/DHWSetpoint", "ka/BlockingTime", "fs1/OperatingMode", "fs1/HolidayStartDay", "em1/RoomNormalTemp", "bc1/x"):
        assert (await page.ask("_start", key=key))["error"]["code"] == "not_offered", key
    assert not fake.writes


async def test_writes_closed_by_the_owner(page):
    page.writer.set_switch(False)
    assert (await page.state())["closed"] is True
    assert (await page.ask("_start", key=NORMAL))["error"]["code"] == "writes_off"
    assert not page.fake.writes


async def test_no_automation_can_start_one(page):
    assert not [s for s in page.hass.services.async_services().get(DOMAIN, {}) if "trial" in s]


async def test_administrators_only(page, hass_ws_client, hass_read_only_access_token):
    client = await hass_ws_client(page.hass, hass_read_only_access_token)
    commands = (("", {}), ("_start", {"key": NORMAL}), ("_confirm", {"first": 20, "next": 19.5}), ("_read", {}),
                ("_keep", {"value": 1}), ("_end", {}))
    for number, (command, more) in enumerate(commands, 1):
        await client.send_json({"id": number, "type": f"weishaupt/panel/write_trial{command}", "entry_id": page.entry.entry_id} | more)
        assert (await client.receive_json())["error"]["code"] == "unauthorized"


# ---- the sequence --------------------------------------------------------------------------------------------------


async def test_taken_and_put_back(page, hass_storage):
    ready = await page.prepare()
    assert (ready["phase"], ready["first"], ready["next"]) == ("ready", 20.0, 19.5)
    assert not page.fake.writes and page.reminder() is None  # nothing before the confirmation
    seen = []
    plain = page.writer.async_write

    async def write(key, value, user_id, confirmed=False):
        kept = hass_storage[f"{DOMAIN}.{page.entry.entry_id}.write_trial"]["data"]["trial"]
        seen.append((value, confirmed, user_id is not None, kept["phase"], kept["first"], page.reminder() is not None))
        return await plain(key, value, user_id, confirmed)

    page.writer.async_write = write
    trial = await page.done("_confirm", first=20, next=19.5)
    # on disk and in the repair before each write, by the owner, never confirmed for them
    assert seen == [(19.5, False, True, "open", 20.0, True), (20.0, False, True, "open", 20.0, True)]
    assert page.written() == [19.5, 20.0] and {s for s, _, _ in page.fake.writes} == {"ff"}
    assert trial["phase"] == "done" and trial["outcome"] == "put_back" and trial["held"] == 20.0 and not trial["reason"]
    assert [r["when"] for r in trial["reads"]] == ["before", "confirmed", "written", "written_later", "put_back", "put_back_later"]
    assert page.waits == [write_trial.HOLD] * 2 and write_trial.HOLD > 10
    assert trial["others"]["changed"] == [] and trial["others"]["compared"] > 20
    assert page.reminder() is None and page.entry.runtime_data.report_running is False
    assert "127.0.0.1" not in json.dumps(trial)
    assert (await page.ask("_end"))["result"]["trial"] is None


async def test_the_reminder_names_the_value_and_every_unit(page):
    page.at[1] = lambda: placeholders.update(page.reminder().translation_placeholders)
    placeholders: dict = {}
    trial = await page.trial(SETBACK)
    assert trial["outcome"] == "put_back" and trial["devices"] == ["room1", "room2"]
    assert placeholders["first"] == "17.0 °C" and placeholders["next"] == "16.5 °C" and placeholders["device"].count(",") == 1


async def test_not_taken(page):
    page.fake.not_taken.add(NORMAL)
    trial = await page.trial()
    assert trial["outcome"] == "not_taken" and trial["reason"]["code"] == "not_taken" and page.written() == [19.5]
    assert trial["phase"] == "done" and page.reminder() is None


async def test_taken_then_changed_back_by_the_device(page):
    page.at[1] = lambda: page.fake.reads.update({NORMAL: "20.0"})
    trial = await page.trial()
    assert trial["outcome"] == "changed_again" and page.written() == [19.5] and trial["phase"] == "done"


async def test_a_value_someone_else_set_is_not_written_over(page):
    page.at[1] = lambda: page.fake.reads.update({NORMAL: "22.0"})
    trial = await page.trial()
    assert (trial["phase"], trial["outcome"], trial["held"], trial["other"]) == ("open", "other_value", 22.0, True)
    assert page.written() == [19.5] and page.fake.reads[NORMAL] == "22.0" and page.reminder()
    assert (await page.ask("_start", key=DHW))["error"]["code"] == "write_trial_open"  # no other trial meanwhile
    assert (await page.ask("_end"))["error"]["code"] == "write_trial_open"
    assert (await page.ask("_keep", value=20))["error"]["code"] == "no_trial"  # only the value read
    trial = (await page.ask("_keep", value=22))["result"]["trial"]
    assert trial["phase"] == "done" and trial["kept"] and page.reminder() is None and page.written() == [19.5]


async def test_a_value_set_after_the_way_back_stays(page):
    page.at[2] = lambda: page.fake.reads.update({NORMAL: "21.0"})
    trial = await page.trial()
    assert trial["outcome"] == "other_value" and trial["held"] == 21.0 and page.written() == [19.5, 20.0] and page.reminder()
    page.fake.reads[NORMAL] = "20.0"  # put back at the unit
    trial = await page.done("_read")
    assert trial["phase"] == "done" and trial["by_hand"] and page.reminder() is None and len(page.fake.writes) == 2


async def test_a_value_changed_before_the_confirmation(page):
    ready = await page.prepare()
    page.fake.reads[NORMAL] = "21.0"
    trial = await page.done("_confirm", first=ready["first"], next=ready["next"])
    assert trial["outcome"] == "refused" and trial["reason"]["code"] == "value_changed" and not page.fake.writes
    assert trial["phase"] == "done" and page.reminder() is None


async def test_only_the_values_shown_are_confirmed_and_not_for_long(page, monkeypatch):
    await page.prepare()
    assert (await page.ask("_confirm", first=20, next=19))["error"]["code"] == "no_trial"
    monkeypatch.setattr(write_trial, "READY_TTL", -1.0)
    assert (await page.ask("_confirm", first=20, next=19.5))["error"]["code"] == "expired"
    assert not page.fake.writes


async def test_a_side_effect_ends_up_in_the_result(page):
    page.at[1] = lambda: page.fake.reads.update({SETBACK: "15.0"})
    trial = await page.trial()
    assert trial["outcome"] == "put_back" and f"{SETBACK}/value" in [i["key"] for i in trial["others"]["changed"]]


# ---- the edges of the range ----------------------------------------------------------------------------------------


@pytest.mark.parametrize(("key", "reads", "expected"), [
    (NORMAL, {NORMAL: "16.0", SETBACK: "15.0"}, 16.5),  # at the bottom: up
    (NORMAL, {NORMAL: "18.0", SETBACK: "18.0"}, 18.5),  # held by the setback temperature: up
    (SETBACK, {SETBACK: "10.0"}, 10.5), (SETBACK, {SETBACK: "10.0", NORMAL: "10.0"}, "no_room"),
    (DHW, {DHW: "40.0"}, "no_room"), (DHW, {DHW: "40.5"}, "no_room"), (DHW, {DHW: "41.0"}, 40.0),  # never hotter
    (DHW, {DHW: "65.0"}, "first_not_writable"), (NORMAL, {NORMAL: "20.3"}, "first_not_writable"),  # could not be put back
    (NORMAL, {NORMAL: "-"}, "value_unread"), (NORMAL, {SETBACK: "-"}, "bound_unread")])
async def test_the_value_of_the_trial(page, key, reads, expected):
    page.fake.reads |= reads
    trial = await page.prepare(key)
    assert (trial["error"] if isinstance(expected, str) else trial["next"]) == expected
    assert trial["phase"] == ("prepare" if isinstance(expected, str) else "ready") and not page.fake.writes


# ---- the bus, the way back, a restart ------------------------------------------------------------------------------


async def test_the_bus_lost_before_the_write(page):
    ready = await page.prepare()
    page.fake.signal = False
    trial = await page.done("_confirm", first=ready["first"], next=ready["next"])
    assert trial["outcome"] == "refused" and trial["reason"]["code"] == "trial_unread" and page.reminder() is None
    assert not page.fake.writes


async def test_the_bus_lost_for_a_moment_after_the_write(page):
    """Reads are tried again, and the way back goes once the value was read."""
    page.at |= {1: lambda: setattr(page.fake, "signal", False), 3: lambda: setattr(page.fake, "signal", True)}
    trial = await page.trial()
    assert trial["outcome"] == "put_back" and page.written() == [19.5, 20.0]


async def test_the_bus_lost_for_good_after_the_write(page):
    page.at[1] = lambda: setattr(page.fake, "signal", False)
    trial = await page.trial()
    assert (trial["phase"], trial["outcome"], trial["held"]) == ("open", "unread", None) and page.written() == [19.5]
    assert page.reminder() and page.waits == [write_trial.HOLD] + [write_trial.READ_WAIT] * 4
    assert (await page.done("_read"))["error"] == "no_answer" and page.reminder()
    page.fake.signal = True
    page.fake.reads[NORMAL] = "19.5"
    trial = await page.done("_read")
    assert trial["phase"] == "open" and not trial["other"] and page.reminder()  # still the value of the trial
    assert trial["outcome"] == "not_put_back"
    page.fake.reads[NORMAL] = "20.0"
    assert (await page.done("_read"))["phase"] == "done" and page.reminder() is None and page.written() == [19.5]


@pytest.mark.parametrize("why", ["not taken", "writes closed", "hourly limit", "ten seconds", "service tool"])
async def test_the_way_back_fails(page, monkeypatch, why):
    """Once, and never forced: the repair stays with the value to set by hand."""
    def fail():
        if why == "not taken":
            page.fake.not_taken.add(NORMAL)
        elif why == "writes closed":
            page.writer.set_switch(False)
        elif why == "hourly limit":
            page.writer.guard.max_per_hour = 1
        elif why == "ten seconds":
            monkeypatch.setattr(guard, "MIN_INTERVAL", 10.0)
        else:
            from custom_components.weishaupt import writer
            monkeypatch.setattr(writer, "read_service_tool_state", lambda path: guard.ServiceToolState(error="gone"))
    page.at[1] = fail
    trial = await page.trial()
    codes = {"not taken": "not_taken", "writes closed": "switch_off", "hourly limit": "hourly_limit",
             "ten seconds": "register_interval", "service tool": "log_unreadable"}
    assert (trial["phase"], trial["outcome"], trial["held"]) == ("open", "not_put_back", 19.5)
    assert trial["reason"]["code"] == codes[why] and trial["reason"]["message"]
    assert page.written() == ([19.5, 20.0] if why == "not taken" else [19.5])
    assert page.reminder().translation_placeholders["first"] == "20.0 °C"


async def test_no_trial_without_room_for_the_way_back(page):
    page.writer.guard.max_per_hour = 1
    assert (await page.ask("_start", key=NORMAL))["error"]["code"] == "no_writes_left"


@contextmanager
def _full(refused):
    """A disk that refuses what `refused` says of the trial, as Home Assistant meets it: logged, never raised."""
    plain = Store._async_write_data

    async def write(self, data):
        trial = (data.get("data") or {}).get("trial") if self.key.endswith(".write_trial") else None
        if trial and refused(trial):
            raise WriteError("disk full")
        await plain(self, data)

    Store._async_write_data = write
    try:
        yield
    finally:  # before the storage of the tests is taken away, which put its own there
        Store._async_write_data = plain


async def test_a_disk_that_refuses_stops_before_the_write(page):
    ready = await page.prepare()
    with _full(lambda trial: True):
        trial = await page.done("_confirm", first=ready["first"], next=ready["next"])
    assert trial["phase"] == "done" and trial["outcome"] == "refused" and trial["reason"]["code"] == "not_stored"
    assert not page.written() and page.reminder() is None and page.entry.runtime_data.report_running is False


async def test_a_disk_that_fills_after_the_write_does_not_stop_the_way_back(page):
    ready = await page.prepare()
    with _full(lambda trial: trial.get("stage") != "write"):
        trial = await page.done("_confirm", first=ready["first"], next=ready["next"])
    assert trial["outcome"] == "put_back" and len(page.written()) == 2
    # the disk still says open: after a restart the reminder is back, and a read ends it
    write_trial._unsaved(page.hass).clear()
    assert (await write_trial._load(page.hass, page.entry.entry_id))["phase"] == "open"


@pytest.mark.parametrize("step", ["prepare", "ready", "before the write", "written", "held", "back"])
async def test_a_restart_at_each_step(page, monkeypatch, step):
    """Nothing is written after it; the repair is back as soon as something may have been written."""
    reached, plain = asyncio.Event(), field_check.collect

    async def stop(*args, **kwargs):
        reached.set()
        await asyncio.Event().wait()

    if step == "prepare":
        monkeypatch.setattr(field_check, "collect", stop)
        await page.ask("_start", key=NORMAL)
    else:
        ready = await page.prepare()
        if step == "before the write":
            page.writer.async_write = stop
        elif step == "written":
            write = page.writer.async_write

            async def then_stop(*args, **kwargs):
                await write(*args, **kwargs)
                await stop()
            page.writer.async_write = then_stop
        elif step in ("held", "back"):
            page.at[1 if step == "held" else 2] = stop
        if step == "ready":
            reached.set()
        else:
            await page.ask("_confirm", first=ready["first"], next=ready["next"])
    await asyncio.wait_for(reached.wait(), 10)
    sent = list(page.written())
    monkeypatch.setattr(field_check, "collect", plain)
    await page.restart()
    state = await page.state()
    assert page.written() == sent == {"written": [19.5], "held": [19.5], "back": [19.5, 20.0]}.get(step, [])
    if step in ("prepare", "ready"):
        assert state["trial"] is None and page.reminder() is None
        return
    trial = state["trial"]
    assert trial["phase"] == "open" and trial["interrupted"] and trial["reading"] is None and trial["first"] == 20.0
    assert page.reminder().translation_placeholders["first"] == "20.0 °C"
    assert (await page.ask("_confirm", first=20, next=19.5))["error"]["code"] == "no_trial"
    page.fake.reads[NORMAL] = "20.0"
    trial = await page.done("_read")
    assert trial["phase"] == "done" and trial["stopped"] and page.reminder() is None and page.written() == sent


# ---- one at a time -------------------------------------------------------------------------------------------------


async def test_never_beside_the_other_trial(page):
    asked = {"device": "room1", "what": "x", "first": "1", "next": "2", "effect": "none"}
    hub, entry_id = page.entry.runtime_data, page.entry.entry_id
    page.at[1] = lambda: page.fake.reads.update({NORMAL: "22.0"})
    await page.trial()
    with pytest.raises(field_check.CheckRefused) as err:
        await before_after.async_start(page.hass, hub, entry_id, asked)
    assert err.value.code == "write_trial_open"
    await page.ask("_keep", value=22)
    await page.ask("_end")
    await before_after.async_start(page.hass, hub, entry_id, asked)
    assert (await page.ask("_start", key=NORMAL))["error"]["code"] == "busy"
    await wait_until(lambda: not before_after._running(page.hass))
    assert (await page.ask("_start", key=NORMAL))["error"]["code"] == "trial_open"


async def test_the_reads_before_can_be_stopped_and_nothing_after(page, monkeypatch):
    plain, reached, go = field_check.collect, asyncio.Event(), asyncio.Event()

    async def wait(hub, keys):
        reached.set()
        await go.wait()
        return await plain(hub, keys)

    monkeypatch.setattr(field_check, "collect", wait)
    await page.ask("_start", key=NORMAL)
    await asyncio.wait_for(reached.wait(), 5)
    assert (await page.ask("_end"))["result"]["trial"] is None
    go.set()
    ready = await page.prepare()
    reached.clear()
    go.clear()
    await page.ask("_confirm", first=ready["first"], next=ready["next"])
    await asyncio.wait_for(reached.wait(), 5)
    for command in (("_end", {}), ("_confirm", {"first": 20, "next": 19.5}), ("_start", {"key": DHW}), ("_read", {})):
        assert not (await page.ask(command[0], **command[1]))["success"], command
    go.set()
    await page.idle()
    assert (await page.state())["trial"]["outcome"] == "put_back"


async def test_through_the_bridge(hass, monkeypatch):
    """The same steps: the bridge writes, with its own guard, and reads."""
    from unittest.mock import AsyncMock, patch

    import test_mqtt
    from test_mqtt import _FakeMqttBus, _setup_mqtt_entry

    _with_key(monkeypatch)
    info = test_mqtt._bridge_info() | {"field_checks": True, "definitions_version": "4.11.0"}
    monkeypatch.setattr(test_mqtt, "_bridge_info", lambda: info)  # the same from the start: another one reloads the entry
    bus, held, sent = _FakeMqttBus(), {NORMAL: "20.0", SETBACK: "17.0"}, []
    entry = await _setup_mqtt_entry(hass, bus, writes_enabled=True)
    hub, page = entry.runtime_data, Page(hass, None, entry, None)
    monkeypatch.setattr(write_trial, "pause", page.pause)

    def tell(used: int) -> None:
        bus.emit("weishaupt/bridge/info", info | {"writes": {"enabled": True, "installer_enabled": False,
                                                              "used_last_hour": used, "max_per_hour": 30}})

    async def check(keys, timeout):
        return {"status": "ok", "check": {"versions": {"bridge": "x"}, "entries": [
            {"key": k, "address": "35", "device": None, "telegram": "35", "error": None,
             "reads": [{"at": "t", "decoded": held.get(k, "1"), "answer": "01", "error": None}] * 2} for k in keys]}}

    async def publish(topic, payload):
        sent.append((topic, payload["RoomNormalTemp"]))
        before, held[NORMAL] = held[NORMAL], f"{payload['RoomNormalTemp']:.1f}"
        return {"status": "ok", "before": float(before), "after": payload["RoomNormalTemp"]}

    monkeypatch.setattr(hub, "async_bridge_check", check)
    monkeypatch.setattr(hub.writer, "_publish_and_wait", publish)
    monkeypatch.setattr(hub.writer, "_check_room_unit", AsyncMock())
    with patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_publish", side_effect=bus.publish):
        tell(29)
        await hass.async_block_till_done()
        assert hub.writer.switch_on
        with pytest.raises(field_check.CheckRefused) as err:
            await write_trial.async_start(hass, hub, entry.entry_id, NORMAL)
        assert err.value.code == "no_writes_left"  # counted by the bridge, over every client
        tell(0)
        await hass.async_block_till_done()
        assert hub.bridge_info["writes"]["used_last_hour"] == 0
        await write_trial.async_start(hass, hub, entry.entry_id, NORMAL)
        await page.idle()
        await write_trial.async_confirm(hass, hub, entry.entry_id, 20.0, 19.5, None)
        await page.idle()
    trial = (await write_trial.view(hass, hub, entry.entry_id, "en"))["trial"]
    assert trial["outcome"] == "put_back" and trial["about"]["versions"]["bridge"] == "x", trial
    assert sent == [("weishaupt/fs1/set", 19.5), ("weishaupt/fs1/set", 20.0)]
