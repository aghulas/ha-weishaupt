"""Weekly programs and the clock inside a Home Assistant test instance, against the simulated ebusd."""
import asyncio
import json
import time
from contextlib import asynccontextmanager
from datetime import datetime, timedelta
from pathlib import Path

import pytest
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import device_registry as dr, entity_registry as er, issue_registry as ir
from homeassistant.util import dt as dt_util

import custom_components.weishaupt
from custom_components.weishaupt import clock
from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.panel import program_days
from custom_components.weishaupt.writer import ConfirmationPending, WriteFailed
from ha_common import make_entry, settled, setup, state_of, wait_until
from test_ha_writes import sent, switch_id, telegram_log


@pytest.fixture
def log(tmp_path):
    return telegram_log(tmp_path / "telegrams.db")


async def writing(hass, fake, log, **options):
    entry = make_entry(hass, fake, writes_enabled=True, telegram_db=log, **options)
    await setup(hass, entry)
    await hass.services.async_call("switch", "turn_on", {"entity_id": switch_id(hass, entry)}, blocking=True)
    fake.commands.clear()
    return entry, entry.runtime_data.writer


def text_id(hass, entry, program: str, day: str) -> str | None:
    return er.async_get(hass).async_get_entity_id("text", DOMAIN, f"{entry.entry_id}_{program}/{day}")


def device_id(hass, entry, device: str) -> str:
    wanted = (DOMAIN, f"{entry.entry_id}_{device}")
    return next(d.id for d in dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
                if wanted in d.identifiers)


async def test_program_entities(hass, fake, log):
    """One text per program and day where the definitions prove the slots: the 5 programs of room units 1 and 3,
    the hot-water and circulation programs of the system manager's own circuit (84 texts); nothing on room unit 2.
    Heating program 1 enabled when created (room units 1 and 3: 14), the others not."""
    entry, writer = await writing(hass, fake, log)
    registry = er.async_get(hass)
    texts = [e for e in er.async_entries_for_config_entry(registry, entry.entry_id) if e.domain == "text"]
    assert len(texts) == 12 * 7 == 84
    enabled = {e.unique_id.removeprefix(f"{entry.entry_id}_") for e in texts if not e.disabled_by}
    assert enabled == {f"{c}/heating1/{d}" for c in ("fs1", "fs3") for d in
                       ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")}
    assert not [e for e in texts if e.unique_id.removeprefix(f"{entry.entry_id}_").startswith("fs2/")]
    assert text_id(hass, entry, "em1/dhw", "monday") is not None
    await settled(hass, entry)
    monday = hass.states.get(text_id(hass, entry, "fs1/heating1", "monday"))
    # no pattern: every text reaches the integration and its translated messages (Home Assistant's own refusal of a
    # pattern shows the raw regular expression)
    assert monday.state == "06:30-18:00" and monday.attributes["pattern"] is None and monday.attributes["max"] == 255
    assert monday.attributes["last_write"] is None
    assert monday.attributes["friendly_name"].endswith("Heating program 1 – Monday (setting)")
    assert hass.states.get(text_id(hass, entry, "fs1/heating1", "sunday")).state == "-"


async def test_a_day_written_and_read_back(hass, fake, log):
    """Tuesday of heating program 1 of room unit 1, 06:30-22:30 -> 06:30-18:00, 19:00-21:00: slot 1 is the
    telegram captured on the bus (`52 20 14 48 1a` from 31), slot 2 the new range, slot 3 stays unused and is not
    written. Comfort: no confirmation."""
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    fake.commands.clear()
    entity_id = text_id(hass, entry, "fs1/heating1", "tuesday")
    await hass.services.async_call("text", "set_value", {"entity_id": entity_id, "value": "06:30-18:00, 19:00-21:00"},
                                   blocking=True)
    slot2 = writer.slot_specs["fs1/HCProgram1Tue2"].telegram(0x4C54)
    assert fake.writes == [(None, "fs1", "3550230552201448" "1a"), (None, "fs1", slot2)]
    assert sent(fake) == ["write -c fs1 -h 35502305522014481a", f"write -c fs1 -h {slot2}"]
    assert hass.states.get(entity_id).state == "06:30-18:00, 19:00-21:00"
    assert not [i for i in ir.async_get(hass).issues.values() if i.domain == DOMAIN]


async def test_a_day_starting_at_midnight(hass, fake, log):
    """ebusd answers the byte 00 of an enabled time `-:-`: the day reads back 00:00 and the write is verified."""
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    entity_id = text_id(hass, entry, "fs1/heating1", "tuesday")
    await hass.services.async_call("text", "set_value", {"entity_id": entity_id, "value": "00:00-06:30"},
                                   blocking=True)
    assert fake.reads["fs1/HCProgram1Tue1"] == "06:30;Enabled;-:-;Enabled"
    assert hass.states.get(entity_id).state == "00:00-06:30"
    assert not [i for i in ir.async_get(hass).issues.values() if i.domain == DOMAIN]


async def test_a_slot_of_no_length_is_unused(hass, fake, log, entity_registry_enabled_by_default):
    """`00 00` is no range, in the text, the sensor and the panel alike; 22:00 to the byte 00 stays visible, and is
    refused when sent back."""
    fake.reads |= {"fs1/HCProgram1Tue1": "-:-;Enabled;-:-;Enabled", "fs1/HCProgram1Tue2": "18:00;Enabled;06:30;Enabled",
                   "fs1/HCProgram1Wed1": "-:-;Enabled;22:00;Enabled"}
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    tuesday, wednesday = (text_id(hass, entry, "fs1/heating1", day) for day in ("tuesday", "wednesday"))
    assert hass.states.get(tuesday).state == "06:30-18:00"
    assert hass.states.get(wednesday).state == "22:00-00:00"
    days = state_of(hass, entry, "fs1/group/heating1").attributes
    assert (days["tuesday"], days["wednesday"]) == ("06:30-18:00", "22:00-00:00")
    shown = program_days(entry.runtime_data, "fs1/heating1")
    assert (shown["2"], shown["3"]) == ([["06:30", "18:00"]], [["22:00", "00:00"]])
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call("text", "set_value", {"entity_id": wednesday, "value": "22:00-00:00"},
                                       blocking=True)
    assert err.value.translation_key == "bad_day_order" and fake.writes == []


async def test_a_day_written_on_a_stock_ebusd_with_opt_in(hass, fake, log):
    """A program day on a stock ebusd (allow_stock_writes on): the slots are written with the checksum byte of
    their definition (the placeholder), as settings are, and read back."""
    fake.runtime_checksum = False
    entry, writer = await writing(hass, fake, log, allow_stock_writes=True)
    assert writer.capability == "absent" and writer.allow_stock_writes
    await settled(hass, entry)
    fake.commands.clear()
    entity_id = text_id(hass, entry, "fs1/heating1", "tuesday")
    await hass.services.async_call("text", "set_value", {"entity_id": entity_id, "value": "06:30-18:00, 19:00-21:00"},
                                   blocking=True)
    slot1 = writer.slot_specs["fs1/HCProgram1Tue1"]
    slot2 = writer.slot_specs["fs1/HCProgram1Tue2"]
    sent1 = slot1.placeholder_telegram(0x1A48, writer.placeholders["fs1/HCProgram1Tue1"])
    sent2 = slot2.placeholder_telegram(0x4C54, writer.placeholders["fs1/HCProgram1Tue2"])
    assert fake.writes == [(None, "fs1", sent1), (None, "fs1", sent2)]
    assert sent1 != slot1.telegram(0x1A48) and sent2 != slot2.telegram(0x4C54)
    assert hass.states.get(entity_id).state == "06:30-18:00, 19:00-21:00"


@pytest.mark.parametrize("text,code,part", [
    ("06:20-18:00", "bad_day_quarter", "06:20-18:00"),
    ("6h30 to 18h", "bad_day_format", "6h30 to 18h"),
    ("2h-3h", "bad_day_format", "2h-3h"),
    ("x" * 120, "bad_day_format", "x" * 120),
    ("18:00-06:30", "bad_day_order", "18:00-06:30"),
    ("06:30-12:00, 11:00-18:00", "bad_day_overlap", ""),
    ("00:00-01:00, 02:00-03:00, 04:00-05:00, 06:00-07:00", "bad_day_too_many", ""),
])
async def test_a_day_that_is_no_day_is_refused(hass, fake, log, text, code, part):
    """Refused before anything is read or written, with a translated message that names the day and the range at
    fault and shows the expected format."""
    entry, writer = await writing(hass, fake, log)
    with pytest.raises(WriteRefused) as err:
        await writer.async_write_day("fs1/heating1", 1, text, None)
    assert err.value.code == code and err.value.placeholders["day"] == "Monday"
    assert err.value.placeholders["part"] == part
    assert fake.writes == [] and fake.reads_of() == []
    entity_id = text_id(hass, entry, "fs1/heating1", "monday")
    # whatever is wrong, the entity gets the translated message, not Home Assistant's raw pattern refusal
    with pytest.raises(ServiceValidationError) as shown:
        await hass.services.async_call("text", "set_value", {"entity_id": entity_id, "value": text},
                                       blocking=True)
    assert shown.value.translation_key == code
    from custom_components.weishaupt import DOMAIN as _domain  # noqa: F401
    import json
    from pathlib import Path
    messages = json.loads((Path(__file__).parent.parent / "custom_components" / "weishaupt" / "translations" /
                           "en.json").read_text())["exceptions"]
    if code == "bad_day_format":
        assert "06:30-18:00, 19:00-21:00" in messages[code]["message"]


async def test_a_program_write_is_logged_day_by_day(hass, fake, log, caplog):
    """One info line per day: device, program, day, before -> after, the frames sent, the read-back."""
    import logging
    entry, writer = await writing(hass, fake, log)
    caplog.set_level(logging.INFO, logger="custom_components.weishaupt")
    await writer.async_write_day("fs1/heating1", 7, "02:00-02:15", None)
    line = next(r.getMessage() for r in caplog.records if r.getMessage().startswith("PROGRAM"))
    frame = "31" + writer.slot_specs["fs1/HCProgram1Sun1"].telegram(0x0809)
    assert line == f"PROGRAM Room unit – heating circuit 1 Heating program 1 Sunday: - -> 02:00-02:15, frames {frame}: read back ok"
    # the same facts on the entity, visible without logs
    await hass.async_block_till_done()
    last = hass.states.get(text_id(hass, entry, "fs1/heating1", "sunday")).attributes["last_write"]
    assert (last["before"], last["after"], last["frames"], last["result"]) == ("-", "02:00-02:15", [frame],
                                                                               "read back ok")


async def test_a_program_day_gives_one_logbook_entry(hass, fake, log):
    """One logbook entry for the day on its text entity, not one per slot."""
    from pytest_homeassistant_custom_component.common import async_capture_events
    from custom_components.weishaupt.const import EVENT_CHANGE
    entry, writer = await writing(hass, fake, log)
    changes = async_capture_events(hass, EVENT_CHANGE)
    await writer.async_write_day("fs1/heating1", 7, "02:00-02:15, 03:00-03:15", None)
    await hass.async_block_till_done()
    assert len(changes) == 1
    data = changes[0].data
    assert data["entity_id"] == text_id(hass, entry, "fs1/heating1", "sunday")
    assert data["message"].startswith("- → 02:00-02:15, 03:00-03:15 (31") and data["message"].endswith(
        "): read back ok")


async def test_a_failed_program_write_notifies(hass, fake, log, monkeypatch):
    """A failure or a partial write: a short persistent notification (none on success)."""
    from homeassistant.components.persistent_notification import _async_get_or_create_notifications
    entry, writer = await writing(hass, fake, log)
    await writer.async_write_day("fs1/heating1", 7, "02:00-02:15", None)
    assert _async_get_or_create_notifications(hass) == {}
    fake.not_taken.add("fs1/HCProgram1Mon2")
    with pytest.raises(WriteFailed) as err:
        await writer.async_write_day("fs1/heating1", 1, "06:30-18:00, 19:00-21:00", None)
    assert err.value.code == "program_partial"
    notes = list(_async_get_or_create_notifications(hass).values())
    assert len(notes) == 1 and notes[0]["title"] == "Weekly program not written"
    assert "0 of 1 slots written" in notes[0]["message"]


async def test_room_unit_2_is_refused(hass, fake, log):
    """Room unit 2 does not keep slot writes: the definitions give its programs no write conditions, and mark all
    five of its programs (heating 1–3, stored DHW and circulation) as kept by room unit 1 (the refusal then names
    where to change it)."""
    entry, writer = await writing(hass, fake, log)
    for program in ("heating1", "heating2", "heating3"):
        with pytest.raises(WriteRefused) as err:
            await writer.async_set_program(f"fs2/{program}", {1: "06:30-18:00"}, None)
        assert err.value.code == "not_writable"
    shown = {}
    for program in ("heating1", "heating2", "heating3"):
        with pytest.raises(ServiceValidationError) as raised:
            await hass.services.async_call(DOMAIN, "set_program", {
                "device_id": device_id(hass, entry, "room2"), "program": program, "monday": "06:30-18:00"},
                blocking=True)
        shown[program] = raised.value.translation_key
    assert shown == {"heating1": "program_shared", "heating2": "program_shared", "heating3": "program_shared"} and fake.writes == []


async def test_set_program_for_a_week(hass, fake, log):
    """The action writes the slots that change and answers what it did: here 7 days, one range each, of which
    Monday is already so: 6 slot writes for 6 days (Tuesday's slot 1, and slot 1 of the five empty days)."""
    entry, writer = await writing(hass, fake, log)
    days = {day: "06:30-18:00" for day in ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday",
                                            "sunday")}
    for key in ("fs1/HCProgram1Wed1", "fs1/HCProgram1Thu1", "fs1/HCProgram1Fri1", "fs1/HCProgram1Sat1"):
        fake.reads[key] = "00:00;Disabled;00:00;Disabled"
    result = await hass.services.async_call(DOMAIN, "set_program", {
        "device_id": device_id(hass, entry, "room1"), "program": "heating1", **days}, blocking=True,
        return_response=True)
    assert result["written"] == 6 and result["unchanged"] == 15
    assert len(fake.writes) == 6 and all(w[0] is None for w in fake.writes)  # from 31, as the metadata says
    assert writer.program_day(writer.programs["fs1/heating1"], 7) == "06:30-18:00"


async def test_set_program_within_the_hourly_limit(hass, fake, log):
    """More slots to write than writes left in the hour: nothing is written, the action says how many."""
    entry, writer = await writing(hass, fake, log, max_writes_per_hour=2)
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(DOMAIN, "set_program", {
            "device_id": device_id(hass, entry, "room1"), "program": "heating1",
            "tuesday": "06:00-08:00, 10:00-12:00, 14:00-16:00"}, blocking=True)
    assert err.value.translation_key == "program_limit"
    assert err.value.translation_placeholders == {"needed": "3", "left": "2", "limit": "2"}
    assert fake.writes == []


async def test_set_program_without_writes(hass, fake):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    with pytest.raises(ServiceValidationError) as err:
        await hass.services.async_call(DOMAIN, "set_program", {
            "device_id": device_id(hass, entry, "room1"), "program": "heating1", "monday": "-"}, blocking=True)
    assert err.value.translation_key == "writes_disabled"


# ---- the clock ----------------------------------------------------------------------------------------------


class Clock:
    """Home Assistant's time for the writer: `sleep` moves it on, by what is asked plus `overshoot`."""

    def __init__(self, start: datetime, overshoot: float = 0.0) -> None:
        self.now, self.overshoot, self.slept = start, overshoot, []

    def __call__(self) -> datetime:
        return self.now

    async def sleep(self, seconds: float) -> None:
        self.slept.append(seconds)
        self.now += timedelta(seconds=seconds + self.overshoot)


def master_broadcast(carried: datetime) -> str:
    return "f1" + clock.telegram(carried, 12.0)


async def test_clock_offset_sensor(hass, fake, log):
    """From the last broadcast ebusd holds, without a bus request: 7 s behind."""
    now = dt_util.now().replace(microsecond=0, tzinfo=None)  # ebusd's host on Home Assistant's time zone
    fake.clock_raw, fake.clock_received = master_broadcast(now - timedelta(seconds=7)), now
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    sensor = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_broadcast/Datetime/offset")
    state = hass.states.get(sensor)
    assert state.state == "-7.0" and state.attributes["master"] == "f1"
    # from ebusd's cache: one `find`, no read request of the broadcast
    assert [c for _, c in fake.reads_of("write") if "weishaupt-probe" not in c] == [] and not [c for _, c in fake.reads_of() if "Datetime" in c]
    assert any(c == "find -p -h -vvv -c broadcast Datetime" for _, c in fake.commands)


async def test_clock_offset_unknown_when_ebusd_host_disagrees(hass, fake):
    now = dt_util.now().replace(microsecond=0, tzinfo=None)
    fake.clock_raw, fake.clock_received = master_broadcast(now), now - timedelta(hours=1)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    sensor = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_broadcast/Datetime/offset")
    assert hass.states.get(sensor).state == "unknown"


async def test_set_clock_at_second_00(hass, fake, log):
    """The button asks for a confirmation; confirmed at 11:44:40, the broadcast goes out at 11:45:00 exactly:
    the telegram of the evidence record (`fe 07 00` `00 0c 00 45 11 18 11 03 26`), from ebusd's own address."""
    from homeassistant.components.repairs import repairs_flow_manager
    from homeassistant.setup import async_setup_component
    entry, writer = await writing(hass, fake, log)
    tz = dt_util.get_default_time_zone()
    fake_clock = Clock(datetime(2026, 11, 18, 11, 44, 40, tzinfo=tz))
    writer._now, writer._sleep = fake_clock, fake_clock.sleep
    fake.clock_raw = master_broadcast(datetime(2026, 11, 18, 11, 44, 4))  # 12.0 °C outside, as the master sent
    button = er.async_get(hass).async_get_entity_id("button", DOMAIN, f"{entry.entry_id}_broadcast/Datetime/set")
    await hass.services.async_call("button", "press", {"entity_id": button}, blocking=True)
    assert fake.writes == []
    issue = next(i for i in ir.async_get(hass).issues.values() if i.translation_key == "confirm_clock")
    assert issue.translation_placeholders["source"] == "31"
    assert await async_setup_component(hass, "repairs", {})
    manager = repairs_flow_manager(hass)
    result = await manager.async_init(DOMAIN, data={"issue_id": issue.issue_id})
    assert result["step_id"] == "confirm"
    # the dialog shows the time it would send, computed when it opens
    assert result["description_placeholders"]["send_at"] == "11:45:00"
    assert result["description_placeholders"]["lead"]
    result = await manager.async_configure(result["flow_id"], {})
    assert result["type"] == "create_entry" and result["description"] == "sent"
    assert result["description_placeholders"]["sent"] == "11:45:00"
    assert result["description_placeholders"]["telegram"] == "31fe070009000c00451118110326"
    assert fake.writes == [(None, "Broadcast", "fe070009000c00451118110326")]
    assert sent(fake) == ["write -c Broadcast -h fe070009000c00451118110326"]
    assert fake_clock.now == datetime(2026, 11, 18, 11, 45, 0, tzinfo=tz)  # sent at second 00, not before


async def test_set_clock_gives_up_rather_than_send_late(hass, fake, log):
    """The connection is not free within 2 s of second 00 (here the wait overran by 2.5 s): nothing is sent."""
    entry, writer = await writing(hass, fake, log)
    tz = dt_util.get_default_time_zone()
    fake_clock = Clock(datetime(2026, 11, 18, 11, 44, 45, tzinfo=tz), overshoot=2.5)
    writer._now, writer._sleep = fake_clock, fake_clock.sleep
    with pytest.raises(WriteFailed) as err:
        await writer.async_set_clock(None)
    assert err.value.code == "clock_late" and fake.writes == [] and sent(fake) == []
    assert writer.journal[-1]["result"] == "given up"


async def test_a_clock_whose_answer_is_cut_is_not_told_as_sent(hass, fake, log, monkeypatch):
    """ebusd took the command and went away, before the end of its answer: no one knows whether the time was sent."""
    entry, writer = await writing(hass, fake, log)
    fake_clock = Clock(datetime(2026, 11, 18, 11, 44, 45, tzinfo=dt_util.get_default_time_zone()))
    writer._now, writer._sleep = fake_clock, fake_clock.sleep
    client, send = entry.runtime_data.client, entry.runtime_data.client.write_broadcast

    async def cut(reader, stream):
        await reader.readline()
        stream.write(b"done broad")
        stream.close()

    async def send_there(*args):
        async with await asyncio.start_server(cut, "127.0.0.1", 0) as server:
            with monkeypatch.context() as patched:
                patched.setattr(client, "port", server.sockets[0].getsockname()[1])
                return await send(*args)

    monkeypatch.setattr(client, "write_broadcast", send_there)
    with pytest.raises(WriteFailed) as err:
        await writer.async_set_clock(None)
    assert err.value.code == "write_unknown" and writer.journal[-1]["result"] == "connection lost"


@pytest.mark.parametrize("before,phase", [(2.5, 0.0), (2.0, 0.3), (1.8, 0.5), (1.75, 0.02)])
async def test_set_clock_while_reads_are_due(hass, fake, log, before, phase):
    """Confirmed `before` seconds ahead of second 00, long before or just in time, `phase` seconds after a request of the
    reader, which always waits for its next turn: the bus is kept, the broadcast leaves at second 00, with the gap on
    either side of it."""
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    hub, gap = entry.runtime_data, 0.6
    hub.request_gap, hub.client.timeout = gap, 1.0
    fake._delay = lambda command: 0.1 if command.startswith("read") else 0
    for key in hub.listened():
        if not hub.model.messages[key].passive:
            hub._due[key] = 0.0
    fake.commands.clear()
    hub._wake.set()
    await wait_until(lambda: any(text.startswith("read") and "Status" not in text for _, text in fake.commands))
    await asyncio.sleep(phase)
    start, base = time.monotonic(), datetime(2026, 11, 18, 11, 45) - timedelta(seconds=before)
    writer._now = lambda: base + timedelta(seconds=time.monotonic() - start)
    done = await writer.async_set_clock(None)
    assert done["result"] == "sent" and done["requested"] == "11:45:00" and done["late"] < 0.15
    await wait_until(lambda: "read" in fake.commands[-1][1] and "Status" not in fake.commands[-1][1])
    bus = [(when, text.split()[0]) for when, text in fake.commands
           if text.startswith(("read", "write")) and "Status" not in text]
    at = [verb for _, verb in bus].index("write")
    assert at > 0 and min(b[0] - a[0] for a, b in zip(bus, bus[1:])) >= gap - 0.02


@pytest.mark.parametrize(("second", "sent_at"), [(49.0, "11:45:00"), (49.5, "11:46:00"), (59.9, "11:46:00")])
async def test_set_clock_with_a_request_that_waits_long(hass, fake, log, second, sent_at):
    """A request that began just before the confirmation may wait 10 s for its answer. Confirmed with less than that, and
    the gap, before second 00, the clock is sent at the minute after, not given up; the dialog shows that minute."""
    entry, writer = await writing(hass, fake, log)
    hub = entry.runtime_data
    hub.request_gap = 0.5
    tz = dt_util.get_default_time_zone()
    fake_clock = Clock(datetime(2026, 11, 18, 11, 44, tzinfo=tz) + timedelta(seconds=second))
    writer._now, writer._sleep = fake_clock, fake_clock.sleep
    ends = fake_clock.now + timedelta(seconds=hub.client.timeout)
    reserved = hub.async_bus_reserved

    @asynccontextmanager
    async def after_the_request():
        async with reserved():
            fake_clock.now = max(fake_clock.now, ends + timedelta(seconds=hub.request_gap))
            yield

    hub.async_bus_reserved = after_the_request
    with pytest.raises(ConfirmationPending) as asked:
        await writer.async_request_clock(None, inline=True)
    assert asked.value.placeholders["send_at"] == sent_at and asked.value.placeholders["lead"] == "11"
    done = await writer.async_set_clock(None)
    assert done["result"] == "sent" and done["requested"] == sent_at and len(fake.writes) == 1


@pytest.mark.parametrize(("gap", "lead"), [(1, 11), (2, 12), (10, 20), (30, 40)])
async def test_the_confirmation_of_the_clock_tells_the_time_it_needs(hass, fake, log, gap, lead):
    """It follows the gap between requests of the options: what the text says is what is used."""
    entry, writer = await writing(hass, fake, log)
    entry.runtime_data.request_gap = gap
    tz = dt_util.get_default_time_zone()
    for left, sent_at in ((lead + 1, "11:45:00"), (lead - 1, "11:46:00")):
        writer._now = Clock(datetime(2026, 11, 18, 11, 45, tzinfo=tz) - timedelta(seconds=left))
        with pytest.raises(ConfirmationPending) as asked:
            await writer.async_request_clock(None, inline=True)
        assert asked.value.placeholders["lead"] == str(lead) and asked.value.placeholders["send_at"] == sent_at
    for language in ("en", "de", "fr", "nl", "pl", "it"):
        texts = json.loads((Path(custom_components.weishaupt.__file__).parent / "translations" / f"{language}.json")
                           .read_text(encoding="utf-8"))
        text = texts["issues"]["confirm_clock"]["fix_flow"]["step"]["confirm"]["description"]
        assert "{lead} s" in text and "10 s" not in text


async def test_set_clock_needs_its_confirmation_and_the_switch(hass, fake, log):
    entry, writer = await writing(hass, fake, log)
    with pytest.raises(ConfirmationPending):
        await writer.async_request_clock(None)
    writer.set_switch(False)
    with pytest.raises(WriteRefused) as err:
        await writer.async_request_clock(None)
    assert err.value.code == "switch_off" and fake.writes == []


async def test_the_hot_water_program_of_the_manager(hass, fake, log):
    """The hot-water program the installation applies (em1, address 50): comfort in the metadata, so written
    without a confirmation, from ebusd's own address, read back; no looser than that class."""
    entry, writer = await writing(hass, fake, log)
    spec = writer.slot_specs["em1/DHWProgramMon1"]
    assert (spec.risk, spec.source, spec.zz) == ("comfort", "31", "50")
    fake.reads["em1/DHWProgramMon1"] = "00:00;Disabled;00:00;Disabled"
    result = await writer.async_write_day("em1/dhw", 1, "06:00-07:00", None)
    assert result["written"] == 1 and fake.writes == [(None, "em1", spec.telegram(0x181C))]
    assert writer.program_day(writer.programs["em1/dhw"], 1) == "06:00-07:00"
    assert not [i for i in ir.async_get(hass).issues.values() if i.domain == DOMAIN]


async def test_enabled_program_days_are_read_right_after_the_settings(hass, fake, log):
    """Every entity enabled, as on an installation where diagnostics and programs are shown, but the program texts
    as created (heating program 1 only): after a start, the 42 slots of the 14 enabled texts are read right after
    the live values and the numbers and selects, not after the whole first pass. A text stays unknown until its
    three slots are read. Measured as a count of bus requests; at the installation's pace (about 0.4 requests a
    second) it gives the time to values."""
    from unittest.mock import patch
    from homeassistant.helpers.entity import Entity
    from custom_components.weishaupt.text import ProgramDayText

    def enabled_default(self):  # everything enabled, except the program texts that are not enabled by default
        return self._attr_entity_registry_enabled_default if isinstance(self, ProgramDayText) else True

    with patch.object(Entity, "entity_registry_enabled_default", property(enabled_default)):
        entry = make_entry(hass, fake, writes_enabled=True, telegram_db=log)
        await setup(hass, entry)
    hub = entry.runtime_data
    registry = er.async_get(hass)
    texts = [registry.async_get_entity_id("text", DOMAIN, f"{entry.entry_id}_{c}/heating1/{d}")
             for c in ("fs1", "fs3") for d in ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday",
                                               "sunday")]
    assert len(texts) == 14
    # unknown until the three slots are read
    assert all(hass.states.get(t).state == "unknown" for t in texts)
    from ha_common import wait_until
    await wait_until(lambda: all(hass.states.get(t).state not in ("unknown", "unavailable") for t in texts))
    bus = [c for _, c in fake.reads_of() if not hub.model.messages[c.split()[-2] + "/" + c.split()[-1]].passive]
    listened = len(hub.listened())
    requests_until_texts = len(bus)
    await settled(hass, entry)
    total = len([c for _, c in fake.reads_of()
                 if not hub.model.messages[c.split()[-2] + "/" + c.split()[-1]].passive])
    # settings and program days first: the texts have their values after about a third of the first pass
    assert requests_until_texts < total / 2, (requests_until_texts, total)
    print(f"\nmessages listened {listened}, bus requests of the first pass {total}, "
          f"until the 14 texts have values {requests_until_texts} "
          f"(~{requests_until_texts / 0.4 / 60:.0f} min at 0.4 requests/s, against ~{total / 0.4 / 60:.0f} min)")


async def test_a_restored_program_day_is_read_again_in_the_first_pass(hass, fake, log):
    """A warm start (a reload of the entry): the enabled program days show the value kept from before, never
    unknown, and their slots are read again in the first pass, right after the settings, not a day later. A day
    changed at the room unit in between shows its new value within that pass."""
    from unittest.mock import patch
    from homeassistant.helpers.entity import Entity
    from custom_components.weishaupt.text import ProgramDayText

    def enabled_default(self):
        return self._attr_entity_registry_enabled_default if isinstance(self, ProgramDayText) else True

    with patch.object(Entity, "entity_registry_enabled_default", property(enabled_default)):
        entry = make_entry(hass, fake, writes_enabled=True, telegram_db=log)
        await setup(hass, entry)
        await settled(hass, entry)
        fake.reads["fs1/HCProgram1Sun1"] = "02:15;Enabled;02:00;Enabled"  # changed at the room unit
        fake.commands.clear()
        await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
    hub = entry.runtime_data
    sunday = text_id(hass, entry, "fs1/heating1", "sunday")
    assert hass.states.get(sunday).state == "-"  # kept from before the reload, not unknown
    texts = [text_id(hass, entry, f"{c}/heating1", d) for c in ("fs1", "fs3")
             for d in ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")]
    assert all(hass.states.get(t).state not in ("unknown", "unavailable") for t in texts)
    from ha_common import wait_until
    await wait_until(lambda: hass.states.get(sunday).state == "02:00-02:15")
    slots = {f"{c}/HCProgram1{d}{n}" for c in ("fs1", "fs3") for d in ("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun")
             for n in (1, 2, 3)}

    def key(command: str) -> str:
        return command.split()[-2] + "/" + command.split()[-1]

    await wait_until(lambda: slots <= {key(c) for _, c in fake.reads_of()})
    bus = [key(c) for _, c in fake.reads_of() if not hub.model.messages[key(c)].passive]
    last_slot = max(i for i, k in enumerate(bus) if k in slots) + 1
    await settled(hass, entry)
    total = len([c for _, c in fake.reads_of() if not hub.model.messages[key(c)].passive])
    assert last_slot < total / 2, (last_slot, total)
    print(f"\nwarm start: {total} bus requests in the first pass, the 42 slots read by request {last_slot}")
