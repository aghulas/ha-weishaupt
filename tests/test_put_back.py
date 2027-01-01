"""What a device clears or resets by itself, put back after the change that did it (`put_back.py`): the holiday years of a
room unit after Standby, slope and maximum flow temperature after a change of the type of the circuit. The simulated
devices do what the real ones did (evidence records write-tests-2 and write-tests-3 of 2026-12-27 of the definitions)."""
from __future__ import annotations

import asyncio
import json
import time
from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.helpers import issue_registry as ir
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util

from custom_components.weishaupt import put_back
from custom_components.weishaupt import writer as writer_module
from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.model import LANGUAGES
from custom_components.weishaupt.put_back import DAYS, TEXT, YEARS, Period, put_back_store
from custom_components.weishaupt.writer import ConfirmationPending, WriteFailed
from defs471 import bundled, install
from ha_common import settled, setup, wait_until
from shapes import MODES, load_as_read, opened, unload
from test_definitions_3_0 import _close
from test_ha_writes import log, writing  # noqa: F401 (the fixture)
from test_languages import _fields, _leaves
import test_definitions_3_0
from test_mqtt import _FakeMqttBus

MODE_1, MODE_2, TYPE_1, TYPE_3 = "fs1/OperatingMode", "fs2/OperatingMode", "fs1/HeatingCircuitType", "fs3/HeatingCircuitType"
SLOPE, MAXIMUM = "fs3/GradientCurve", "fs3/SupplyMaxTemp"
STANDBY, PROGRAM_1, PROGRAM_2 = 1, 11, 12
FLOOR_BASE, FLOOR, RADIATOR_60, RADIATOR_70, UNIVERSAL = 0, 1, 2, 3, 5
YEAR = dt_util.now().year - 2000 + 1  # next year: the period is ahead whenever the test runs
PERIOD = {"HolidayStartDay": "10", "HolidayStartMonth": "7", "HolidayStartYear": str(YEAR),
          "HolidayEndDay": "24", "HolidayEndMonth": "8", "HolidayEndYear": str(YEAR)}
OPEN = {MODE_1: MODES, MODE_2: MODES, TYPE_1: None, TYPE_3: None}
FACTORY = {FLOOR_BASE: "2.5", FLOOR: "5.0", RADIATOR_60: "10.0", RADIATOR_70: "12.5", 4: "12.5", UNIVERSAL: "10.0"}


def dates(circuit: str = "fs1", **other: str) -> dict[str, str]:
    return {f"{circuit}/{name}": text for name, text in (PERIOD | other).items()}


def years(reads: dict, circuit: str = "fs1") -> tuple[str, ...]:
    return tuple(str(reads[f"{circuit}/{name}"]) for name in YEARS)


def _metadata(one_mode: bool = False) -> dict:
    """The two room units with one holiday period, each with a mode of its own, or (as shipped from 5.0.0) one for both."""
    data = bundled()
    if not one_mode:
        data["messages"][MODE_2].pop("shared_with")
    for key, values in OPEN.items():
        if not one_mode or key != MODE_2:
            opened(data, key, values, install=values is None)
    return data


class Device:
    """What the devices change by themselves with a write, on the readings of the simulated ebusd or of the bridge."""

    def __init__(self, reads: dict, clears_on: str = "entering", lowers_maximum: bool = True) -> None:
        self.reads, self.clears_on, self.lowers_maximum = reads, clears_on, lowers_maximum

    def took(self, key: str, before: str) -> None:
        circuit, _, name = key.partition("/")
        after = self.reads[key]
        if name == "OperatingMode" and (after if self.clears_on == "entering" else before) == "Standby" != (
                before if self.clears_on == "entering" else after):
            for unit in ("fs1", "fs2") if circuit in ("fs1", "fs2") else (circuit,):  # one store for both
                self.reads |= {f"{unit}/{year}": "0" for year in YEARS}
        if name in YEARS and circuit == "fs1":
            self.reads[f"fs2/{name}"] = after
        if name == "HeatingCircuitType" and after != before:
            names = bundled()["messages"][key]["fields"][0]["values"]
            raw = next(int(raw) for raw, text in names.items() if text == after)
            self.reads[f"{circuit}/GradientCurve"] = FACTORY[raw]
            if raw in (FLOOR_BASE, FLOOR) and self.lowers_maximum:
                self.reads[f"{circuit}/SupplyMaxTemp"] = "50.0"


def simulate(fake, **device) -> None:
    """The devices behind the simulated ebusd."""
    found, write = Device(fake.reads, **device), fake._write

    def written(source, circuit, text):
        before = dict(fake.reads)
        answer = write(source, circuit, text)
        for key in [key for key in before if fake.reads[key] != before[key]]:
            found.took(key, before[key])
        return answer

    fake._write = written
    return found


@pytest.fixture(autouse=True)
def _no_delay(monkeypatch):
    monkeypatch.setattr(writer_module, "SIDE_EFFECT_DELAY", 0.0)


async def _start(hass, fake, log, reads: dict[str, str], levels: bool = True, one_mode: bool = False, **device):
    data = _metadata(one_mode)
    install(hass, data)
    for key, values in OPEN.items():
        load_as_read(fake, key, values)
    fake.reads |= {MODE_1: "HeatingProgram1", MODE_2: "HeatingProgram1", TYPE_3: "Radiator70", SLOPE: "21.0",
                   MAXIMUM: "70.0", "fs3/SupplyMinTemp": "8.0"} | reads
    if not levels:
        unload(fake, MAXIMUM)
    entry, writer = await writing(hass, fake, log)
    simulate(fake, **device)
    await settled(hass, entry)
    return entry, writer


async def _ask(writer, key: str, value: int, language: str = "en") -> tuple[str, str]:
    with pytest.raises(ConfirmationPending) as pending:
        await writer.async_request(key, value, None, inline=True, language=language)
    return pending.value.placeholders["note"], pending.value.pending_id


def _unhurried(writer) -> None:
    """The ten seconds between two writes of one register, which the tests do not wait for."""
    writer.guard._last_by_register.clear()


async def _change(writer, key: str, value: int, wait: bool = True) -> str:
    """Ask, confirm, and wait for what follows; the text of the confirmation."""
    _unhurried(writer)
    note, pending = await _ask(writer, key, value)
    await writer.async_confirm(pending, None)
    if wait:
        await _followed(writer)
    return note


async def _followed(writer) -> None:
    for task in list(writer.put_back._tasks.values()):
        await asyncio.wait({task}, timeout=30)
        assert task.done() and (task.cancelled() or task.exception() is None)


def _written(fake) -> list[tuple[str, str]]:
    """(address, register and value) of what was sent."""
    return [(text[:2], text[8:]) for _, _, text in fake.writes]


def _keys(writer) -> list[str]:
    return [change["key"] for change in writer.changes]


def _issues(hass) -> dict[str, dict[str, str]]:
    return {issue.translation_key: issue.translation_placeholders for issue in ir.async_get(hass).issues.values()
            if issue.domain == DOMAIN and issue.translation_key in put_back.ISSUES}


def _hold(writer, monkeypatch) -> asyncio.Event:
    """What follows a change waits until the test lets it go."""
    gate = asyncio.Event()
    monkeypatch.setattr(writer, "settle", gate.wait)
    return gate


async def _stored(hass, entry) -> dict:
    return await put_back_store(hass, entry.entry_id).async_load()


# ---- the holiday years -----------------------------------------------------------------------------------------------

@pytest.mark.parametrize("clears_on", ["entering", "leaving"])
async def test_the_years_are_put_back_after_standby(hass, fake, log, clears_on):
    """Whichever of the two changes clears them; and only what the confirmation stated, on the unit that keeps them."""
    entry, writer = await _start(hass, fake, log, dates() | dates("fs2"), clears_on=clears_on)
    note = await _change(writer, MODE_1, STANDBY)
    assert f"20{YEAR}-07-10 – 20{YEAR}-08-24" in note and "writes nothing of it now" in note
    assert _keys(writer) == [MODE_1]
    note = await _change(writer, MODE_1, PROGRAM_1)
    assert f"Holiday start year: {YEAR}, Holiday end year: {YEAR}" in note and "Room unit" in note
    assert _keys(writer) == [MODE_1, MODE_1, "fs1/HolidayStartYear", "fs1/HolidayEndYear"]
    assert {address for address, _ in _written(fake)} == {"35"}  # never the unit that repeats them
    assert years(fake.reads) == (str(YEAR),) * 2
    # in the write journal, as any write; and the unit that repeats them shows them
    assert [c["result"] for c in writer.changes] == ["ok"] * 4
    assert entry.runtime_data.reading("fs2/HolidayStartYear") == (str(YEAR),)
    assert _issues(hass) == {} and (await _stored(hass, entry))["periods"] == {}


async def test_nothing_more_than_the_mode_without_a_period(hass, fake, log):
    """No period set, before and after: no text, no write, no repair."""
    _, writer = await _start(hass, fake, log, dates(HolidayStartYear="0", HolidayEndYear="0"))
    assert await _change(writer, MODE_1, STANDBY) == ""
    assert await _change(writer, MODE_1, PROGRAM_1) == ""
    assert _keys(writer) == [MODE_1, MODE_1] and _issues(hass) == {}


async def test_a_restart_while_in_standby(hass, fake, log):
    entry, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    assert years(fake.reads) == ("0", "0")
    await hass.config_entries.async_reload(entry.entry_id)
    await settled(hass, entry)
    writer = entry.runtime_data.writer
    writer.set_switch(True)
    # asked again in Standby, the zeros read there do not replace the period
    with pytest.raises(ConfirmationPending) as pending:
        await writer.async_request(MODE_1, STANDBY, None, inline=True)
    assert pending.value.placeholders["note"] == ""
    note = await _change(writer, MODE_1, PROGRAM_2)
    assert f"Holiday start year: {YEAR}" in note
    assert years(fake.reads) == (str(YEAR),) * 2 and _issues(hass) == {}


async def test_a_restart_before_the_years_are_back(hass, fake, log, monkeypatch):
    """Writes are off after a start and nobody confirmed anything since: told, not written."""
    entry, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    _hold(writer, monkeypatch)
    await _change(writer, MODE_1, PROGRAM_1, wait=False)
    sent = len(fake.writes)
    await hass.config_entries.async_reload(entry.entry_id)
    await settled(hass, entry)
    writer = entry.runtime_data.writer
    writer.set_switch(True)
    await _followed(writer)
    assert len(fake.writes) == sent
    told = _issues(hass)["holiday_not_put_back"]
    assert "restarted" in told["reason"] and f"Holiday end year: {YEAR}" in told["values"]
    assert (await _stored(hass, entry))["periods"]["fs1"]["phase"] == "told"


@pytest.mark.parametrize("other", [
    {"HolidayStartDay": "11"},  # days changed, the years still 0
    {"HolidayStartYear": str(YEAR + 1), "HolidayEndYear": str(YEAR + 1)}], ids=["days", "years"])
async def test_a_period_entered_meanwhile_is_left_alone(hass, fake, log, monkeypatch, other):
    _, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    gate = _hold(writer, monkeypatch)
    await _change(writer, MODE_1, PROGRAM_1, wait=False)
    fake.reads |= {f"fs1/{name}": text for name, text in other.items()}
    held, sent = dict(fake.reads), len(fake.writes)
    gate.set()
    await _followed(writer)
    assert len(fake.writes) == sent and fake.reads == held and _issues(hass) == {}


async def test_another_period_entered_while_in_standby(hass, fake, log):
    """The days differ from those kept and no year is set: nothing to put back, and the confirmation says so."""
    _, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    fake.reads["fs1/HolidayEndDay"] = "25"
    note = await _change(writer, MODE_1, PROGRAM_1)
    assert "nothing is put back" in note and _keys(writer) == [MODE_1, MODE_1]


async def test_only_one_year_reads_zero(hass, fake, log, monkeypatch):
    _, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    gate = _hold(writer, monkeypatch)
    await _change(writer, MODE_1, PROGRAM_1, wait=False)
    fake.reads["fs1/HolidayEndYear"] = str(YEAR + 1)
    gate.set()
    await _followed(writer)
    assert _keys(writer) == [MODE_1, MODE_1]
    assert "only one" in _issues(hass)["holiday_not_put_back"]["reason"]


async def test_a_past_period(hass, fake, log):
    """Past before Standby: not kept. Past while in Standby: forgotten, not written."""
    past = str(YEAR - 2)
    entry, writer = await _start(hass, fake, log, dates(HolidayStartYear=past, HolidayEndYear=past))
    assert "is over" in await _change(writer, MODE_1, STANDBY)
    assert await _change(writer, MODE_1, PROGRAM_1) == ""
    assert _keys(writer) == [MODE_1, MODE_1]
    fake.reads |= dates()
    await _change(writer, MODE_1, STANDBY)
    with patch.object(Period, "over", lambda self: True):
        assert "is over" in await _change(writer, MODE_1, PROGRAM_1)
    assert _keys(writer) == [MODE_1] * 4 and _issues(hass) == {}
    assert (await _stored(hass, entry))["periods"] == {}


def test_a_period():
    today = dt_util.now().date()
    last = (today.day, today.month, today.year - 2000)
    assert not Period.of((1, 1, 20), last).over()  # its last day is still in it
    assert Period.of((1, 1, 20), (2, 1, 20)).over()
    for start, end in (((1, 1, 0), (2, 1, 0)), ((31, 2, 30), (1, 3, 30)), ((2, 1, 30), (1, 1, 30)), ((0, 0, 30), (1, 1, 30)),
                       ((None, 1, 30), (1, 1, 30)), (None, None)):
        assert Period.of(start, end) is None


async def test_writes_switched_off_in_between(hass, fake, log, monkeypatch):
    _, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    gate = _hold(writer, monkeypatch)
    await _change(writer, MODE_1, PROGRAM_1, wait=False)
    writer.set_switch(False)
    sent = len(fake.writes)
    gate.set()
    await _followed(writer)
    assert len(fake.writes) == sent
    told = _issues(hass)["holiday_not_put_back"]
    assert f"Holiday start year: {YEAR}, Holiday end year: {YEAR}" == told["values"] and "switch" in told["reason"]
    assert told["period"] == f"20{YEAR}-07-10 – 20{YEAR}-08-24"


async def test_the_second_year_is_not_taken(hass, fake, log):
    """The repair asks for the one that is missing."""
    _, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    fake.not_taken.add("fs1/HolidayEndYear")
    await _change(writer, MODE_1, PROGRAM_1)
    assert years(fake.reads) == (str(YEAR), "0")
    assert _issues(hass)["holiday_not_put_back"]["values"] == f"Holiday end year: {YEAR}"


async def test_no_answer_after_the_change(hass, fake, log, monkeypatch):
    _, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    gate = _hold(writer, monkeypatch)
    await _change(writer, MODE_1, PROGRAM_1, wait=False)
    sent = len(fake.writes)
    fake.reads["fs1/HolidayEndDay"] = "ERR: read timeout"
    gate.set()
    await _followed(writer)
    assert len(fake.writes) == sent
    assert "could not be read" in _issues(hass)["holiday_not_put_back"]["reason"]


async def test_no_answer_before_the_change(hass, fake, log):
    """Nothing is kept of what was not read: the note of before, to put the years back by hand."""
    _, writer = await _start(hass, fake, log, dates())
    fake.reads["fs1/HolidayEndDay"] = "ERR: read timeout"
    assert f"Note them (Holiday start year: {YEAR}" in await _change(writer, MODE_1, STANDBY)
    fake.reads["fs1/HolidayEndDay"] = PERIOD["HolidayEndDay"]
    assert "nothing is put back" in await _change(writer, MODE_1, PROGRAM_1)
    assert _keys(writer) == [MODE_1, MODE_1]


async def test_a_refused_change_leaves_what_was_kept(hass, fake, log, monkeypatch):
    entry, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    kept = await _stored(hass, entry)
    _, pending = await _ask(writer, MODE_1, PROGRAM_1)
    with pytest.raises(WriteRefused) as refused:  # less than ten seconds after the write before
        await writer.async_confirm(pending, None)
    assert refused.value.code == "register_interval" and await _stored(hass, entry) == kept
    # what followed the change before is not lost with a change refused while it waits
    gate = _hold(writer, monkeypatch)
    await _change(writer, MODE_1, PROGRAM_1, wait=False)
    _, pending = await _ask(writer, MODE_1, STANDBY)
    with pytest.raises(WriteRefused):
        await writer.async_confirm(pending, None)
    gate.set()
    await _followed(writer)
    assert years(fake.reads) == (str(YEAR),) * 2


async def test_standby_again_before_the_years_are_back(hass, fake, log, monkeypatch):
    _, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    gate = _hold(writer, monkeypatch)
    await _change(writer, MODE_1, PROGRAM_1, wait=False)
    await _change(writer, MODE_1, STANDBY, wait=False)  # the years read 0 here, and the period is still the one kept
    gate.set()
    await _followed(writer)
    assert _keys(writer) == [MODE_1] * 3
    await _change(writer, MODE_1, PROGRAM_1)
    assert years(fake.reads) == (str(YEAR),) * 2 and _issues(hass) == {}


async def test_standby_set_at_the_unit_before_the_years_are_back(hass, fake, log, monkeypatch):
    _, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    gate = _hold(writer, monkeypatch)
    await _change(writer, MODE_1, PROGRAM_1, wait=False)
    fake.reads[MODE_1] = "Standby"
    gate.set()
    await _followed(writer)
    assert _keys(writer) == [MODE_1] * 2 and _issues(hass) == {}
    await _change(writer, MODE_1, PROGRAM_1)
    assert years(fake.reads) == (str(YEAR),) * 2


async def test_standby_left_at_the_unit(hass, fake, log):
    """Not a change confirmed here: nothing is written, the years are told."""
    entry, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    fake.reads[MODE_1] = "HeatingProgram2"
    await entry.runtime_data.async_read_now([MODE_1])
    await wait_until(lambda: "holiday_not_put_back" in _issues(hass))
    told = _issues(hass)["holiday_not_put_back"]
    assert "at the unit itself" in told["reason"] and _keys(writer) == [MODE_1]


async def test_a_change_whose_result_is_not_known(hass, fake, log):
    """Sent, and not read back: the years are told, not written."""
    _, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    _unhurried(writer)
    _, pending = await _ask(writer, MODE_1, PROGRAM_1)
    send = writer.async_write

    async def lost(*args, **kwargs):
        await send(*args, **kwargs)
        raise WriteFailed("no_read_back", setting=MODE_1, reason="no answer")

    with patch.object(writer, "async_write", lost), pytest.raises(WriteFailed):
        await writer.async_confirm(pending, None)
    await _followed(writer)
    assert _keys(writer) == [MODE_1] * 2 and "holiday_not_put_back" in _issues(hass)


async def test_two_units_with_one_store(hass, fake, log):
    """One period for both, kept by room unit 1: written there, once, and not while one of them stands in Standby."""
    entry, writer = await _start(hass, fake, log, dates() | dates("fs2"))
    note = await _change(writer, MODE_2, STANDBY)
    assert "writes nothing of it now" in note
    # the other unit follows it into Standby, and finds the years cleared: the period from before is kept
    assert "writes nothing of it now" in await _change(writer, MODE_1, STANDBY)
    note = await _change(writer, MODE_1, PROGRAM_1)
    assert "heating circuit 2 has the same holiday period and stands in Standby" in note
    assert _keys(writer) == [MODE_2, MODE_1, MODE_1] and _issues(hass) == {}
    assert (await _stored(hass, entry))["periods"]["fs1"] | {"unit": "fs2", "phase": "standby"} \
        == (await _stored(hass, entry))["periods"]["fs1"]
    note = await _change(writer, MODE_2, PROGRAM_1)
    assert "stands in Standby" not in note
    assert _keys(writer)[3:] == [MODE_2, "fs1/HolidayStartYear", "fs1/HolidayEndYear"]
    assert years(fake.reads) == years(fake.reads, "fs2") == (str(YEAR),) * 2
    assert _issues(hass) == {} and (await _stored(hass, entry))["periods"] == {}


async def test_one_mode_for_both_units(hass, fake, log):
    """Room unit 2 repeats the mode of room unit 1 too (5.0.0): it leaves Standby with it, and holds nothing up."""
    entry, writer = await _start(hass, fake, log, dates() | dates("fs2"), one_mode=True)
    write = fake._write

    def both(source, circuit, text):
        answer = write(source, circuit, text)
        fake.reads[MODE_2] = fake.reads[MODE_1]
        return answer

    fake._write = both
    await _change(writer, MODE_1, STANDBY)
    assert fake.reads[MODE_2] == "Standby" and years(fake.reads) == ("0", "0")
    note = await _change(writer, MODE_1, PROGRAM_1)
    assert "stands in Standby" not in note and f"Holiday start year: {YEAR}" in note
    assert _keys(writer) == [MODE_1, MODE_1, "fs1/HolidayStartYear", "fs1/HolidayEndYear"]
    assert years(fake.reads) == (str(YEAR),) * 2 and _issues(hass) == {}
    assert (await _stored(hass, entry))["periods"] == {}


async def test_the_other_unit_leaves_standby_by_itself(hass, fake, log):
    """Put in Standby at the unit, unknown here: seen before the years are written, and told when it leaves."""
    entry, writer = await _start(hass, fake, log, dates() | dates("fs2"), clears_on="leaving")
    await _change(writer, MODE_1, STANDBY)
    fake.reads[MODE_2] = "Standby"
    await _change(writer, MODE_1, PROGRAM_1)
    assert _keys(writer) == [MODE_1, MODE_1] and _issues(hass) == {}
    fake.reads |= {MODE_2: "HeatingProgram1"}
    await entry.runtime_data.async_read_now([MODE_2])
    await wait_until(lambda: "holiday_not_put_back" in _issues(hass))
    assert "heating circuit 2" in _issues(hass)["holiday_not_put_back"]["device"] and _keys(writer) == [MODE_1, MODE_1]


def _then(writer, key: str, act) -> object:
    """`act` right after the put-back wrote this setting; without what `act` itself writes."""
    send = writer.async_write

    async def write(written, *args, **kwargs):
        entry = await send(written, *args, **kwargs)
        if written == key:
            writer.async_write = send
            _unhurried(writer)
            await act(send)
        return entry

    return patch.object(writer, "async_write", write)


START, END = "fs1/HolidayStartYear", "fs1/HolidayEndYear"


@pytest.mark.parametrize("where", ["at the unit", "only the days", "in Home Assistant", "Standby of the other unit"])
async def test_the_period_changed_between_the_two_years(hass, fake, log, where):
    """The end year of the old period is not written into another one, and what was written is told."""
    entry, writer = await _start(hass, fake, log, dates() | dates("fs2"))
    await _change(writer, MODE_1, STANDBY)

    async def act(send):
        if where == "at the unit":
            fake.reads |= dates(HolidayStartDay="20", HolidayStartMonth="12", HolidayEndDay="3", HolidayEndMonth="1",
                                HolidayEndYear=str(YEAR + 1))
        elif where == "only the days":
            fake.reads["fs1/HolidayStartDay"] = "11"
        elif where == "in Home Assistant":
            await send(START, YEAR + 1, None, confirmed=True)
        else:
            fake.reads[MODE_2] = "Standby"

    with _then(writer, START, act):
        await _change(writer, MODE_1, PROGRAM_1)
    assert END not in _keys(writer)
    told = _issues(hass)["holiday_not_put_back"]
    if where == "Standby of the other unit":
        assert "set to Standby again" in told["reason"] and told["values"] == f"Holiday end year: {YEAR}"
        assert (await _stored(hass, entry))["periods"]["fs1"]["unit"] == "fs2"
    else:
        assert "period was changed" in told["reason"] and "Holiday start year" in told["values"]


async def test_the_period_changed_after_both_years(hass, fake, log):
    _, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)

    async def act(send):
        fake.reads["fs1/HolidayEndDay"] = "3"

    with _then(writer, END, act):
        await _change(writer, MODE_1, PROGRAM_1)
    assert "period was changed" in _issues(hass)["holiday_not_put_back"]["reason"]


@pytest.mark.parametrize("year,taken", [(0, True), (YEAR + 1, False), (YEAR + 1, True)], ids=["0", "not taken", "taken"])
async def test_a_year_set_here_during_the_wait(hass, fake, log, monkeypatch, year, taken):
    """Neither year is written then: never an end without its start."""
    _, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    gate = _hold(writer, monkeypatch)
    await _change(writer, MODE_1, PROGRAM_1, wait=False)
    if not taken:
        fake.not_taken.add(START)
    try:
        await writer.async_write(START, year, None, confirmed=True)
    except WriteFailed:
        assert not taken
    fake.not_taken.clear()
    held, count = dict(fake.reads), len(fake.writes)
    gate.set()
    await _followed(writer)
    assert len(fake.writes) == count and fake.reads == held
    assert _issues(hass)["holiday_not_put_back"]["values"] == f"Holiday start year: {YEAR}, Holiday end year: {YEAR}"


async def test_a_period_over_only_at_the_put_back(hass, fake, log, monkeypatch):
    entry, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    gate = _hold(writer, monkeypatch)
    await _change(writer, MODE_1, PROGRAM_1, wait=False)
    with patch.object(Period, "over", lambda self: True):
        gate.set()
        await _followed(writer)
    assert _keys(writer) == [MODE_1, MODE_1] and _issues(hass) == {}
    assert (await _stored(hass, entry))["periods"] == {}


async def test_standby_left_at_the_unit_that_does_not_answer(hass, fake, log):
    """The period is not forgotten: looked at again at a later reading of the mode."""
    entry, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    fake.reads |= {MODE_1: "HeatingProgram2", "fs1/HolidayEndDay": "ERR: read timeout"}
    await entry.runtime_data.async_read_now([MODE_1])
    await wait_until(lambda: ("OperatingMode", "fs1") in writer.put_back._tasks and _done(writer))
    assert _issues(hass) == {} and writer.put_back.periods["fs1"]["phase"] == "standby"
    fake.reads["fs1/HolidayEndDay"] = PERIOD["HolidayEndDay"]
    writer.put_back._asked_left.clear()  # ten minutes later
    await entry.runtime_data.async_read_now([MODE_1])
    await wait_until(lambda: "holiday_not_put_back" in _issues(hass))


def _done(writer) -> bool:
    return all(task.done() for task in writer.put_back._tasks.values())


async def _not_put_back(writer, monkeypatch) -> None:
    """Out of Standby with the writes switched off before the years are back."""
    with monkeypatch.context() as held:
        gate = _hold(writer, held)
        await _change(writer, MODE_1, PROGRAM_1, wait=False)
        writer.set_switch(False)
        gate.set()
        await _followed(writer)
    writer.set_switch(True)


@pytest.mark.parametrize("closed", [False, True], ids=["open", "closed"])
async def test_standby_again_while_the_repair_is_open(hass, fake, log, monkeypatch, closed):
    """The years only the repair has are kept, and offered again, until the user closes it."""
    entry, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    await _not_put_back(writer, monkeypatch)
    assert "holiday_not_put_back" in _issues(hass)
    await hass.config_entries.async_reload(entry.entry_id)
    await settled(hass, entry)
    writer = entry.runtime_data.writer
    writer.set_switch(True)
    if closed:
        ir.async_delete_issue(hass, DOMAIN, writer.put_back._issue_id("holiday_not_put_back", "fs1"))
        assert await _change(writer, MODE_1, STANDBY) == ""
        assert await _change(writer, MODE_1, PROGRAM_1) == ""
        assert years(fake.reads) == ("0", "0")
        return
    assert f"Holiday start year: {YEAR}" in await _change(writer, MODE_1, STANDBY)
    assert "holiday_not_put_back" in _issues(hass)
    assert f"Holiday start year: {YEAR}" in await _change(writer, MODE_1, PROGRAM_1)
    assert years(fake.reads) == (str(YEAR),) * 2 and _issues(hass) == {}
    assert (await _stored(hass, entry))["periods"] == {}


async def test_another_period_replaces_the_one_told(hass, fake, log, monkeypatch):
    _, writer = await _start(hass, fake, log, dates())
    await _change(writer, MODE_1, STANDBY)
    await _not_put_back(writer, monkeypatch)
    fake.reads |= dates(HolidayEndDay="28")
    assert f"20{YEAR}-08-28" in await _change(writer, MODE_1, STANDBY)
    assert _issues(hass) == {}
    await _change(writer, MODE_1, PROGRAM_1)
    assert years(fake.reads) == (str(YEAR),) * 2 and _issues(hass) == {}


async def test_the_age_of_a_plan_counts_from_the_end_of_the_reading(hass, fake, log):
    """Six dates at the pace of the bus take longer than ten seconds: a confirmation given at once reads nothing again."""
    entry, writer = await _start(hass, fake, log, dates())
    _, pending = await _ask(writer, MODE_1, STANDBY)
    plan = writer.pending[pending].plan
    assert plan.asked <= entry.runtime_data.readings[START].read <= plan.read and put_back.PLAN_MAX_AGE > 30
    with patch.object(writer.put_back, "_read_again", AsyncMock()) as again:
        await writer.async_confirm(pending, None)
    assert not again.called


@pytest.mark.parametrize("key,value", [(MODE_1, PROGRAM_1), (TYPE_3, RADIATOR_70)], ids=["mode", "type"])
async def test_reloaded_while_the_change_is_written(hass, fake, log, key, value):
    """The instance that was unloaded touches neither the repairs nor the store of the new one, and writes nothing."""
    entry, writer = await _start(hass, fake, log, dates())
    await _change(writer, key, STANDBY if key == MODE_1 else UNIVERSAL)
    _unhurried(writer)
    _, pending = await _ask(writer, key, value)
    send, sent, go = writer.async_write, asyncio.Event(), asyncio.Event()

    async def slow(*args, **kwargs):
        written = await send(*args, **kwargs)
        sent.set()
        await go.wait()
        return written

    with patch.object(writer, "async_write", slow):
        confirming = asyncio.create_task(writer.async_confirm(pending, None))
        await sent.wait()
        await hass.config_entries.async_reload(entry.entry_id)
        await settled(hass, entry)
        await _followed(entry.runtime_data.writer)
        told, stored, count = _issues(hass), await _stored(hass, entry), len(fake.writes)
        assert "restarted" in told["holiday_not_put_back" if key == MODE_1 else "curve_not_put_back"]["reason"]
        go.set()
        await confirming
    await _followed(writer)
    assert _issues(hass) == told and await _stored(hass, entry) == stored and len(fake.writes) == count


async def test_the_period_is_read_again_when_the_confirmation_waited(hass, fake, log, monkeypatch):
    """Entered between the question and the answer: this one is kept. On leaving, what was not stated is not written."""
    _, writer = await _start(hass, fake, log, dates(), clears_on="leaving")
    monkeypatch.setattr(put_back, "PLAN_MAX_AGE", 0.0)
    _, pending = await _ask(writer, MODE_1, STANDBY)
    fake.reads["fs1/HolidayEndDay"] = "28"
    await writer.async_confirm(pending, None)
    await _followed(writer)
    _unhurried(writer)
    note, pending = await _ask(writer, MODE_1, PROGRAM_1)
    assert f"20{YEAR}-08-28" in note
    fake.reads["fs1/HolidayEndDay"] = "29"
    await writer.async_confirm(pending, None)
    await _followed(writer)
    assert _keys(writer) == [MODE_1] * 2
    assert f"20{YEAR}-08-29" in _issues(hass)["holiday_not_put_back"]["period"]


# ---- slope and maximum flow temperature ------------------------------------------------------------------------------

async def test_back_to_a_type_with_kept_values(hass, fake, log):
    entry, writer = await _start(hass, fake, log, {})
    note = await _change(writer, TYPE_3, UNIVERSAL)
    assert "nothing to put back for the type" in note
    assert "Heating curve gradient: 21.0" in note and "Maximum flow temperature: 70.0 °C" in note  # kept
    assert _keys(writer) == [TYPE_3]
    told = _issues(hass)["circuit_type_changed"]
    assert "Heating curve gradient: 21.0 → 10.0" in told["values"] and "70.0 °C → 70.0 °C" in told["values"]
    fake.reads[MAXIMUM] = "60.0"
    note = await _change(writer, TYPE_3, RADIATOR_70)
    assert "also writes, where they differ" in note and "Heating curve gradient: 21.0" in note
    assert _keys(writer) == [TYPE_3, TYPE_3, SLOPE, MAXIMUM]
    assert (fake.reads[SLOPE], fake.reads[MAXIMUM]) == ("21.0", "70.0")
    assert _issues(hass) == {}
    # kept for the type it was read under, and across a restart
    kept = (await _stored(hass, entry))["curves"]["fs3"]
    assert kept[str(UNIVERSAL)]["values"] == {"GradientCurve": 10.0, "SupplyMaxTemp": 60.0}
    await hass.config_entries.async_reload(entry.entry_id)
    await settled(hass, entry)
    writer = entry.runtime_data.writer
    writer.set_switch(True)
    await _change(writer, TYPE_3, UNIVERSAL)
    assert (fake.reads[SLOPE], fake.reads[MAXIMUM]) == ("10.0", "60.0")


async def test_only_what_differs_is_written(hass, fake, log):
    _, writer = await _start(hass, fake, log, {})
    await _change(writer, TYPE_3, UNIVERSAL)
    await _change(writer, TYPE_3, RADIATOR_70)
    assert _keys(writer) == [TYPE_3, TYPE_3, SLOPE]  # the maximum was not changed


async def test_a_third_type(hass, fake, log):
    """Values are kept for two types: nothing of either is written to another."""
    _, writer = await _start(hass, fake, log, {})
    await _change(writer, TYPE_3, UNIVERSAL)
    note = await _change(writer, TYPE_3, RADIATOR_60)
    assert "nothing to put back for the type" in note and _keys(writer) == [TYPE_3, TYPE_3]
    assert "circuit_type_changed" in _issues(hass)


@pytest.mark.parametrize("floor", [FLOOR_BASE, FLOOR])
@pytest.mark.parametrize("lowers", [True, False], ids=["lowered", "not lowered"])
async def test_nothing_set_for_radiators_reaches_a_floor(hass, fake, log, floor, lowers):
    """Also when the device left the maximum of the radiators in place, and the floor type is left and set again."""
    _, writer = await _start(hass, fake, log, {MAXIMUM: "70.0" if lowers else "45.0"}, lowers_maximum=lowers)
    note = await _change(writer, TYPE_3, floor)
    assert "50 °C at most" in note and _keys(writer) == [TYPE_3]
    told = _issues(hass)["circuit_type_changed"]
    assert "→" in told["values"] and told["former"] and told["type"]
    await _change(writer, TYPE_3, RADIATOR_70)
    before = list(_keys(writer))
    note = await _change(writer, TYPE_3, floor)
    kept = writer.put_back.curves["fs3"][str(floor)]["values"]
    if not lowers:  # 45 °C came with the radiators: neither kept nor offered for the floor
        assert "SupplyMaxTemp" not in kept and "no value kept under this type" in note
    assert SLOPE not in _keys(writer)[len(before):] and MAXIMUM not in _keys(writer)[len(before):]


async def test_a_kept_value_that_does_not_fit_a_floor_is_never_written(hass, fake, log):
    """Whatever the store holds: 70 °C and the slope of radiators, under the floor type."""
    _, writer = await _start(hass, fake, log, {})
    writer.put_back.curves["fs3"] = {str(FLOOR): {"when": time.time(), "values": {"GradientCurve": 21.0,
                                                                                 "SupplyMaxTemp": 70.0}}}
    note = await _change(writer, TYPE_3, FLOOR)
    assert "Not written: " in note and note.count("does not fit this type") == 2
    assert _keys(writer) == [TYPE_3]


async def test_a_floor_set_by_hand_gets_its_values_back(hass, fake, log):
    """What the user set under the floor type fits it: put back when the circuit returns to it."""
    _, writer = await _start(hass, fake, log, {TYPE_3: "FloorHeating", SLOPE: "7.0", MAXIMUM: "42.0"})
    await _change(writer, TYPE_3, RADIATOR_60)
    fake.reads[MAXIMUM] = "65.0"
    await _change(writer, TYPE_3, FLOOR)
    assert _keys(writer) == [TYPE_3, TYPE_3, SLOPE, MAXIMUM]
    assert (fake.reads[SLOPE], fake.reads[MAXIMUM]) == ("7.0", "42.0")


async def test_the_type_changed_again_before_the_values_are_back(hass, fake, log, monkeypatch):
    """To a third type, at the unit: the values of the type that was confirmed are not written to it."""
    _, writer = await _start(hass, fake, log, {})
    await _change(writer, TYPE_3, UNIVERSAL)
    gate = _hold(writer, monkeypatch)
    await _change(writer, TYPE_3, RADIATOR_70, wait=False)
    fake.reads |= {TYPE_3: "FloorHeating", SLOPE: "5.0", MAXIMUM: "50.0"}
    gate.set()
    await _followed(writer)
    assert _keys(writer) == [TYPE_3, TYPE_3] and (fake.reads[SLOPE], fake.reads[MAXIMUM]) == ("5.0", "50.0")
    assert "changed again" in _issues(hass)["curve_not_put_back"]["reason"]


async def test_the_type_changed_between_the_two_writes(hass, fake, log):
    _, writer = await _start(hass, fake, log, {})
    await _change(writer, TYPE_3, UNIVERSAL)
    fake.reads[MAXIMUM] = "60.0"
    send = writer.async_write

    async def then_floor(key, *args, **kwargs):
        entry = await send(key, *args, **kwargs)
        if key == SLOPE:
            fake.reads[TYPE_3] = "FloorHeating"
        return entry

    with patch.object(writer, "async_write", then_floor):
        await _change(writer, TYPE_3, RADIATOR_70)
    assert _keys(writer) == [TYPE_3, TYPE_3, SLOPE]
    assert _issues(hass)["curve_not_put_back"]["values"] == "Maximum flow temperature: 70.0 °C"


async def test_two_changes_of_type_in_a_row(hass, fake, log, monkeypatch):
    """The second before the device reset what the first one changes: the values read then are of no known type."""
    _, writer = await _start(hass, fake, log, {})
    gate = _hold(writer, monkeypatch)
    await _change(writer, TYPE_3, FLOOR, wait=False)
    fake.reads |= {SLOPE: "21.0", MAXIMUM: "45.0"}  # not reset yet
    await _change(writer, TYPE_3, UNIVERSAL, wait=False)
    gate.set()
    await _followed(writer)
    assert set(writer.put_back.curves["fs3"]) == {str(RADIATOR_70)}


@pytest.mark.parametrize("why", ["switch", "restart", "no answer", "not taken"])
async def test_the_values_of_the_type_that_were_not_put_back(hass, fake, log, monkeypatch, why):
    entry, writer = await _start(hass, fake, log, {})
    await _change(writer, TYPE_3, UNIVERSAL)
    gate = _hold(writer, monkeypatch)
    await _change(writer, TYPE_3, RADIATOR_70, wait=False)
    sent = len(fake.writes)
    if why == "switch":
        writer.set_switch(False)
    elif why == "no answer":
        fake.reads[MAXIMUM] = "ERR: read timeout"
    elif why == "not taken":
        fake.not_taken.add(SLOPE)
    else:
        await hass.config_entries.async_reload(entry.entry_id)
        await settled(hass, entry)
        writer = entry.runtime_data.writer
        writer.set_switch(True)
    gate.set()
    await _followed(writer)
    assert len(fake.writes) == sent + (why == "not taken")
    told = _issues(hass)["curve_not_put_back"]
    assert "Heating curve gradient: 21.0" in told["values"] and told["reason"]
    assert (await _stored(hass, entry))["changes"] == {}


async def test_without_the_installer_level(hass, fake, log):
    """An ebusd that does not list the write line of the maximum: named as not written, the slope is put back."""
    _, writer = await _start(hass, fake, log, {}, levels=False)
    assert MAXIMUM not in writer.specs
    await _change(writer, TYPE_3, UNIVERSAL)
    fake.reads[MAXIMUM] = "60.0"
    note = await _change(writer, TYPE_3, RADIATOR_70)
    assert "Not written: Maximum flow temperature: 70.0 °C (" in note
    assert _keys(writer) == [TYPE_3, TYPE_3, SLOPE]
    assert "60.0 °C → 60.0 °C" in _issues(hass)["circuit_type_changed"]["values"]


async def test_the_minimum_above_the_kept_maximum(hass, fake, log):
    """The bounds of the other setting hold for what is put back too."""
    _, writer = await _start(hass, fake, log, {})
    await _change(writer, TYPE_3, UNIVERSAL)
    fake.reads |= {MAXIMUM: "80.0", "fs3/SupplyMinTemp": "75.0"}
    await _change(writer, TYPE_3, RADIATOR_70)
    assert _keys(writer) == [TYPE_3, TYPE_3, SLOPE] and fake.reads[MAXIMUM] == "80.0"
    assert _issues(hass)["curve_not_put_back"]["values"] == "Maximum flow temperature: 70.0 °C"


async def test_the_same_type(hass, fake, log):
    _, writer = await _start(hass, fake, log, {})
    note, pending = await _ask(writer, TYPE_3, RADIATOR_70)
    assert note == ""
    await writer.async_confirm(pending, None)
    await _followed(writer)
    assert fake.writes == [] and writer.put_back.curves == {} and _issues(hass) == {}


@pytest.mark.parametrize("waited", [False, True])
async def test_the_same_type_changed_at_the_unit_before_the_confirmation(hass, fake, log, monkeypatch, waited):
    """The write changes the type after all, and the device resets the slope: told, nothing written."""
    _, writer = await _start(hass, fake, log, {})
    if waited:
        monkeypatch.setattr(put_back, "PLAN_MAX_AGE", 0.0)
    _, pending = await _ask(writer, TYPE_3, RADIATOR_70)
    fake.reads |= {TYPE_3: "FloorHeating", SLOPE: "5.0", MAXIMUM: "50.0"}
    await writer.async_confirm(pending, None)
    await _followed(writer)
    told = _issues(hass)["circuit_type_changed"]
    assert f"{'5.0' if waited else '21.0'} → 12.5" in told["values"] and _keys(writer) == [TYPE_3]
    assert "loor" in told["former"] if waited else told["former"] == "-"


async def test_the_type_changed_at_the_unit_before_the_confirmation(hass, fake, log, monkeypatch):
    """What is read then is not kept for the type the confirmation named; what was read under it is."""
    _, writer = await _start(hass, fake, log, {})
    monkeypatch.setattr(put_back, "PLAN_MAX_AGE", 0.0)
    _, pending = await _ask(writer, TYPE_3, UNIVERSAL)
    fake.reads |= {TYPE_3: "FloorHeating", SLOPE: "5.0", MAXIMUM: "50.0"}
    await writer.async_confirm(pending, None)
    await _followed(writer)
    curves = writer.put_back.curves["fs3"]
    assert set(curves) == {str(RADIATOR_70)}
    assert curves[str(RADIATOR_70)]["values"] == {"GradientCurve": 21.0, "SupplyMaxTemp": 70.0}
    assert "5.0 → 10.0" in _issues(hass)["circuit_type_changed"]["values"]


@pytest.mark.parametrize("silent", [SLOPE, TYPE_3])
async def test_no_answer_when_the_confirmation_waited(hass, fake, log, monkeypatch, silent):
    """The confirmation said that these values are kept: the ones it read are."""
    _, writer = await _start(hass, fake, log, {})
    monkeypatch.setattr(put_back, "PLAN_MAX_AGE", 0.0)
    note, pending = await _ask(writer, TYPE_3, UNIVERSAL)
    assert "Heating curve gradient: 21.0" in note
    read = writer.put_back._read

    async def one_missing(circuit, names):
        return await read(circuit, names) | ({silent.partition("/")[2]: None})

    with patch.object(writer.put_back, "_read", one_missing):
        plan = writer.pending[pending].plan
        await writer.put_back._read_again(plan)
    monkeypatch.setattr(put_back, "PLAN_MAX_AGE", 60.0)
    plan.read = time.time()
    await writer.async_confirm(pending, None)
    await _followed(writer)
    assert writer.put_back.curves["fs3"][str(RADIATOR_70)]["values"] == {"GradientCurve": 21.0, "SupplyMaxTemp": 70.0}
    assert "21.0 → 10.0" in _issues(hass)["circuit_type_changed"]["values"]


async def test_a_value_set_here_between_the_question_and_the_answer(hass, fake, log):
    _, writer = await _start(hass, fake, log, {})
    _, pending = await _ask(writer, TYPE_3, UNIVERSAL)
    await writer.async_write(SLOPE, 15.0, None, confirmed=True)
    await writer.async_confirm(pending, None)
    await _followed(writer)
    assert writer.put_back.curves["fs3"][str(RADIATOR_70)]["values"]["GradientCurve"] == 15.0
    assert "15.0 → 10.0" in _issues(hass)["circuit_type_changed"]["values"]


@pytest.mark.parametrize("result", ["ok", "not taken", "unknown"])
async def test_the_slope_set_here_during_the_wait(hass, fake, log, monkeypatch, result):
    """The user's own value stays; one the device did not take is none, and one that is not known is told."""
    _, writer = await _start(hass, fake, log, {})
    await _change(writer, TYPE_3, UNIVERSAL)
    gate = _hold(writer, monkeypatch)
    await _change(writer, TYPE_3, RADIATOR_70, wait=False)
    if result == "not taken":
        fake.not_taken.add(SLOPE)
    try:
        await writer.async_write(SLOPE, 15.0, None, confirmed=True)
    except WriteFailed:
        assert result == "not taken"
    fake.not_taken.clear()
    if result == "unknown":
        writer.changes[-1]["result"] = "no read-back"
    _unhurried(writer)
    gate.set()
    await _followed(writer)
    assert fake.reads[SLOPE] == ("21.0" if result == "not taken" else "15.0")
    if result == "unknown":
        told = _issues(hass)["curve_not_put_back"]
        assert "result is not known" in told["reason"] and "21.0" in told["values"]
    else:
        assert _issues(hass) == {}


async def test_the_type_is_not_read_between_the_two_writes(hass, fake, log):
    """Not said to be changed again."""
    _, writer = await _start(hass, fake, log, {})
    await _change(writer, TYPE_3, UNIVERSAL)
    fake.reads[MAXIMUM] = "60.0"

    async def act(send):
        fake.reads[TYPE_3] = "ERR: read timeout"

    with _then(writer, SLOPE, act):
        await _change(writer, TYPE_3, RADIATOR_70)
    assert "could not be read" in _issues(hass)["curve_not_put_back"]["reason"]


async def _slope_not_taken(writer, fake) -> None:
    """Back to radiators, with the slope of the factory left in the device and its repair open."""
    await _change(writer, TYPE_3, UNIVERSAL)
    fake.not_taken.add(SLOPE)
    await _change(writer, TYPE_3, RADIATOR_70)
    fake.not_taken.clear()
    assert fake.reads[SLOPE] == "12.5"


async def test_the_type_changed_again_while_the_repair_is_open(hass, fake, log):
    """The slope the device was left with does not replace the user's."""
    entry, writer = await _start(hass, fake, log, {})
    await _slope_not_taken(writer, fake)
    note = await _change(writer, TYPE_3, UNIVERSAL)
    assert "Still kept for the type" in note and "21.0" in note and "12.5" not in note
    assert "curve_not_put_back" in _issues(hass)
    assert "Heating curve gradient: 21.0" in await _change(writer, TYPE_3, RADIATOR_70)
    assert fake.reads[SLOPE] == "21.0" and _issues(hass) == {}
    assert "open" not in (await _stored(hass, entry))["curves"]["fs3"][str(RADIATOR_70)]


@pytest.mark.parametrize("how", ["closed", "set"])
async def test_the_slope_that_was_told_is_replaced(hass, fake, log, how):
    """By the value of the device once the user closed the repair, or set another one."""
    _, writer = await _start(hass, fake, log, {})
    await _slope_not_taken(writer, fake)
    if how == "closed":
        ir.async_delete_issue(hass, DOMAIN, writer.put_back._issue_id("curve_not_put_back", f"fs3_{RADIATOR_70}"))
    else:
        fake.reads[SLOPE] = "18.0"
    note = await _change(writer, TYPE_3, UNIVERSAL)
    assert "Still kept" not in note and "curve_not_put_back" not in _issues(hass)
    assert writer.put_back.curves["fs3"][str(RADIATOR_70)]["values"]["GradientCurve"] == (12.5 if how == "closed" else 18.0)


async def test_a_slope_outside_the_range_of_a_radiator_type(hass, fake, log):
    """The device held it under this type: kept, and put back. The ranges are for floors."""
    _, writer = await _start(hass, fake, log, {TYPE_3: "Radiator60"})
    assert "Heating curve gradient: 21.0" in await _change(writer, TYPE_3, UNIVERSAL)
    await _change(writer, TYPE_3, RADIATOR_60)
    assert fake.reads[SLOPE] == "21.0"


async def test_what_is_not_kept_of_a_floor_is_named(hass, fake, log):
    _, writer = await _start(hass, fake, log, {MAXIMUM: "45.0"}, lowers_maximum=False)
    await _change(writer, TYPE_3, FLOOR)
    fake.reads[SLOPE] = "21.0"
    note = await _change(writer, TYPE_3, RADIATOR_60)
    assert "Not kept: " in note and "21.0 (does not fit this type)" in note
    assert "45.0 °C (came along from the type before)" in note


# ---- repairs, store, texts -------------------------------------------------------------------------------------------

async def test_the_repair_is_read_and_closed(hass, fake, log):
    from homeassistant.components.repairs import repairs_flow_manager
    _, writer = await _start(hass, fake, log, {})
    await _change(writer, TYPE_3, UNIVERSAL)
    issue = next(i for i in ir.async_get(hass).issues.values() if i.translation_key == "circuit_type_changed")
    assert issue.is_fixable and issue.is_persistent
    assert await async_setup_component(hass, "repairs", {})
    flows, sent = repairs_flow_manager(hass), len(fake.writes)
    shown = await flows.async_init(DOMAIN, data={"issue_id": issue.issue_id})
    assert shown["step_id"] == "confirm" and shown["description_placeholders"] == issue.translation_placeholders
    await flows.async_configure(shown["flow_id"], {})
    assert _issues(hass) == {} and len(fake.writes) == sent


async def test_the_entry_removed(hass, fake, log, hass_storage):
    entry, writer = await _start(hass, fake, log, dates())
    await _change(writer, TYPE_3, UNIVERSAL)
    assert _issues(hass) and f"{DOMAIN}.{entry.entry_id}.put_back" in hass_storage
    await hass.config_entries.async_remove(entry.entry_id)
    assert _issues(hass) == {} and f"{DOMAIN}.{entry.entry_id}.put_back" not in hass_storage


@pytest.mark.parametrize("data", [[], {"periods": [], "curves": {"fs3": 1}, "changes": {"fs3": {}}, "carried": None},
                                  {"periods": {"fs1": {"phase": "due", "start": "x"}}}])
async def test_a_store_that_is_not_as_expected(hass, fake, log, hass_storage, data):
    entry, writer = await _start(hass, fake, log, dates())
    hass_storage[f"{DOMAIN}.{entry.entry_id}.put_back"] = {"version": 1, "minor_version": 1, "data": data,
                                                           "key": f"{DOMAIN}.{entry.entry_id}.put_back"}
    assert await hass.config_entries.async_unload(entry.entry_id)
    await setup(hass, entry)
    writer = entry.runtime_data.writer
    writer.set_switch(True)
    assert (await _ask(writer, MODE_1, STANDBY))[0]


def test_the_texts():
    for name, table in (("TEXT", TEXT), ("REASON", put_back.REASON)):
        assert set(table) == set(LANGUAGES), name
        english = dict(_leaves(table["en"]))
        for language in LANGUAGES:
            texts = dict(_leaves(table[language]))
            assert texts.keys() == english.keys(), (name, language)
            assert all(_fields(texts[key]) == _fields(text) for key, text in english.items()), (name, language)
    assert set(put_back.DATE_FORMAT) == set(LANGUAGES)


async def test_the_confirmation_in_each_language(hass, fake, log):
    _, writer = await _start(hass, fake, log, dates())
    for language, start in (("en", f"20{YEAR}-07-10"), ("fr", f"10/07/20{YEAR}"), ("de", f"10.07.20{YEAR}"),
                            ("nl", f"10-07-20{YEAR}")):
        note, _ = await _ask(writer, MODE_1, STANDBY, language)
        assert start in note and note.startswith(TEXT[language]["enter"][:20])
    assert fake.writes == []


# ---- through the bridge ----------------------------------------------------------------------------------------------

class Bridge(_FakeMqttBus):
    """The broker with a bridge that reads and writes these devices: the result first, then the state."""

    def __init__(self, reads: dict[str, str]) -> None:
        super().__init__()
        self.reads = reads
        self.device = Device(reads)
        self.silent: set[str] = set()  # settings the bridge cannot read
        self.sent: list[tuple[str, str]] = []

    async def publish(self, hass, topic, payload, qos=0, retain=False) -> None:
        await super().publish(hass, topic, payload, qos, retain)
        if topic == "weishaupt/bridge/config/set" and "refresh" in (command := json.loads(payload)):
            hass.loop.call_soon(self.refresh, command)
        elif topic.endswith("/set") and "/bridge/" not in topic:
            hass.loop.call_soon(self.write, topic.split("/")[1], json.loads(payload))

    def state(self, circuit: str) -> None:
        self.emit(f"weishaupt/{circuit}/state", {
            key.split("/")[1]: float(v) if v.replace(".", "").isdigit() else v
            for key, v in self.reads.items() if key.startswith(f"{circuit}/")})

    def refresh(self, command: dict) -> None:
        done = [key for key in command["refresh"] if key not in self.silent and key in self.reads]
        self.emit("weishaupt/bridge/result", {
            "correlation_id": command["correlation_id"], "kind": "bridge_config", "status": "ok",
            "changed": {"refreshed": done},
            "not_refreshed": [{"item": key, "reason": "read_failed", "detail": "no answer"}
                              for key in command["refresh"] if key not in done]})
        for circuit in {key.split("/")[0] for key in done}:
            self.state(circuit)

    def write(self, circuit: str, payload: dict) -> None:
        name, value = next((k, v) for k, v in payload.items() if k not in ("correlation_id", "confirm"))
        key, before = f"{circuit}/{name}", self.reads[f"{circuit}/{name}"]
        self.sent.append((key, str(value)))
        self.reads[key] = str(value)
        self.device.took(key, before)
        self.emit(f"weishaupt/{circuit}/result", {"correlation_id": payload["correlation_id"], "status": "ok",
                                                  "before": before, "read_back": value})
        self.state(circuit)


@pytest.fixture
async def bridged(hass, monkeypatch):
    install(hass, _metadata())
    reads = dates() | dates("fs2") | {MODE_1: "HeatingProgram1", MODE_2: "HeatingProgram1", TYPE_3: "Radiator70",
                                      SLOPE: "21.0", MAXIMUM: "70.0", "fs3/SupplyMinTemp": "8.0"}
    bus = Bridge(reads)
    monkeypatch.setattr(test_definitions_3_0, "_FakeMqttBus", lambda: bus)
    levels = {key: "user" if values else "installer" for key, values in OPEN.items()} | {MAXIMUM: "installer"}
    entry, _, patches = await test_definitions_3_0._mqtt(
        hass, "5.0.0", ["ka", "fs1", "fs2", "fs3", "broadcast"], levels=levels,
        info_extra={"bridge_version": "0.7.0"})
    writer = entry.runtime_data.writer
    writer.set_switch(True)
    for circuit in ("fs1", "fs2", "fs3"):
        bus.state(circuit)
    await hass.async_block_till_done()
    monkeypatch.setattr(writer, "_check_room_unit", AsyncMock())
    bus.sent.clear()
    yield entry, writer, bus
    await _close(hass, entry, patches)


async def test_the_years_through_the_bridge(hass, bridged):
    _, writer, bus = bridged
    assert "writes nothing of it now" in await _change(writer, MODE_1, STANDBY)
    assert years(bus.reads) == ("0", "0")
    assert f"Holiday start year: {YEAR}" in await _change(writer, MODE_1, PROGRAM_1)
    assert [key for key, _ in bus.sent] == [MODE_1, MODE_1, "fs1/HolidayStartYear", "fs1/HolidayEndYear"]
    assert [float(value) for _, value in bus.sent[2:]] == [YEAR, YEAR] and _issues(hass) == {}


async def test_the_type_through_the_bridge(hass, bridged):
    _, writer, bus = bridged
    await _change(writer, TYPE_3, FLOOR)
    assert [key for key, _ in bus.sent] == [TYPE_3] and "circuit_type_changed" in _issues(hass)
    await _change(writer, TYPE_3, RADIATOR_70)
    assert bus.sent[2:] == [(SLOPE, "21.0"), (MAXIMUM, "70.0")]
    assert _issues(hass) == {}


async def test_the_bridge_does_not_read_them(hass, bridged):
    """A state repeats every value it holds: only one the bridge said it read counts."""
    _, writer, bus = bridged
    await _change(writer, MODE_1, STANDBY)
    bus.silent |= {f"fs1/{name}" for name in (*DAYS, *YEARS)}
    await _change(writer, MODE_1, PROGRAM_1)
    assert [key for key, _ in bus.sent] == [MODE_1, MODE_1]
    assert "could not be read" in _issues(hass)["holiday_not_put_back"]["reason"]


async def test_the_bridge_refuses_to_put_them_back(hass, bridged):
    _, writer, bus = bridged
    await _change(writer, MODE_1, STANDBY)
    write = bus.write

    def refusing(circuit, payload):
        if set(payload) & set(YEARS):
            bus.emit(f"weishaupt/{circuit}/result", {"correlation_id": payload["correlation_id"], "status": "refused",
                                                     "reason": "rate_limit", "detail": "30 writes in the hour"})
        else:
            write(circuit, payload)

    bus.write = refusing
    await _change(writer, MODE_1, PROGRAM_1)
    told = _issues(hass)["holiday_not_put_back"]
    assert f"Holiday start year: {YEAR}, Holiday end year: {YEAR}" == told["values"] and told["reason"]
