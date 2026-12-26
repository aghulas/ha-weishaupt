"""Definitions 4.7.1 read signed (SIN) what 4.7.0 read unsigned (UIN), since the WCM devices answer 0x8000 for "no
value". The definitions of ebusd and the metadata here may be of either release: every message stays read, a register
without a value shows none, and a setting is written with the same bytes."""
from __future__ import annotations

import asyncio
import json
import time
from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt.ebusd import Definition, FieldDefinition, parse_definitions
from custom_components.weishaupt.entity import parse_number
from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.hub import Reading
from custom_components.weishaupt.model import Field, Model, signed_text
from custom_components.weishaupt.panel import _reading
from custom_components.weishaupt.writer import WriteFailed
from custom_components.weishaupt.writes import OTHER_SIGN, write_specs
from defs471 import VERSION, bundled, install, load, signed, signed_keys, unsigned
from fake_ebusd import FakeEbusd
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_0 import _close, _mqtt
from test_ha_writes import telegram_log

SETBACK, SLOPE, LEVEL = "em2/RoomSetbackTemp", "em2/GradientCurve", "fs1/HolidayTempLevel"
OUTSIDE = "fs1/OutsideTemp"
WAYS = pytest.mark.parametrize("newer", ["definitions", "metadata", "both"])


def _field(type_: str = "SIN", divisor: int | None = None, values: dict | None = None) -> Field:
    return Field("value", type_, 0, "setting", divisor=divisor, values=values)


@pytest.mark.parametrize(("divisor", "text", "expected"), [
    (None, "32768", "-"), (10, "3276.8", "-"), (-10, "327680", "-"), (-15, "491520", "-"), (10, "-", "-"),
    # a negative number as an unsigned read prints it, and as a signed read does
    (10, "6513.6", "-40.0"), (None, "65535", "-1"), (None, "32769", "-32767"), (-10, "655350", "-10"),
    # genuine values, the ends of the range included
    (None, "32767", "32767"), (10, "3276.7", "3276.7"), (10, "0.0", "0.0"), (10, "-40.0", "-40.0"), (10, "21", "21"),
    (None, "-32767", "-32767"), (-15, "240", "240"), (None, "", ""), (None, "nan", "nan"), (None, "inf", "inf")])
def test_a_signed_field_read_unsigned(divisor, text, expected):
    assert signed_text(_field(divisor=divisor), text) == expected


def test_only_a_field_the_metadata_reads_signed_is_converted():
    for text in ("32768", "3276.8", "65136"):
        assert signed_text(_field("UIN", 10), text) == text and signed_text(_field("U3N"), text) == text
    chosen = _field(values={"0": "off", "1": "on"})
    assert [signed_text(chosen, text) for text in ("on", "32768", "7", "40000")] == ["on", "-", "7", "40000"]


def test_the_two_types_of_a_number_compare_as_one(golden):
    """In both directions, for every message of the recorded installation; another type still differs."""
    def loaded():
        return {circuit: parse_definitions(text) for circuit, text in fake.definitions.items()}

    fake, model = FakeEbusd(golden), Model.from_dict(unsigned(bundled()))
    load(fake, "UIN")
    present = {circuit for circuit, found in loaded().items() if found}
    newer = Model.from_dict(signed(bundled()))
    changed = [key for key in signed_keys() if key.split("/")[0] in present and not model.messages[key].experimental]
    assert len(changed) > 150
    assert newer.compare(present, loaded()) == []
    load(fake, "SIN")
    assert "SIN" in next(line for line in fake.definitions["em2"].splitlines() if ",GradientCurve," in line)
    assert model.compare(present, loaded()) == [] and newer.compare(present, loaded()) == []
    fake.edit_message(SLOPE, ",SIN,10,", ",SIN,,")
    fake.edit_message(SETBACK, ",SIN,10,", ",UCH,10,")
    assert sorted(m.key for m in newer.compare(present, loaded())) == [SLOPE, SETBACK]


def _write(name: str, type_: str, identifier: str, divisor: str = "10", unit: str = "°C") -> Definition:
    return Definition("w", "em2", name, "[WCRC] x", (FieldDefinition("value", "m", type_, divisor, unit),),
                      "51", "5023", identifier)


@pytest.mark.parametrize("loaded_type", ["UIN", "SIN"])
@pytest.mark.parametrize("newer", [False, True])
def test_a_setting_is_written_with_the_same_bytes(newer, loaded_type):
    model = Model.from_dict((signed if newer else unsigned)(bundled()))
    specs, refused, _ = write_specs(model, {"em2": [_write("RoomSetbackTemp", loaded_type, "550800")]})
    spec = specs[SETBACK]
    assert spec.type == ("SIN" if newer else "UIN")
    assert spec.telegram(21.5).endswith("0800d700") and spec.telegram(10.0).endswith("08006400")


@pytest.mark.parametrize("bounds", [(-20, 0), (0, 4000)])
def test_a_range_the_types_code_differently_is_not_written(bounds):
    data = signed(bundled())
    data["messages"][SETBACK]["write"] |= dict(zip(("min", "max"), bounds)) | {"step": 0.5}
    specs, refused, _ = write_specs(Model.from_dict(data), {"em2": [_write("RoomSetbackTemp", "UIN", "550800")]})
    assert SETBACK not in specs
    assert next(r.reason for r in refused if r.key == SETBACK) == OTHER_SIGN


async def _direct(hass, fake, newer: str, **options):
    """An entry on the simulated ebusd; `newer`: which side is of 4.7.1. Registers without a value answer as ebusd
    prints 0x8000 with the definitions it loaded."""
    absent = {SETBACK: "3276.8", SLOPE: "3276.8", LEVEL: "32768", OUTSIDE: "-"}
    install(hass, (unsigned if newer == "definitions" else signed)(bundled()))
    load(fake, "UIN" if newer == "metadata" else "SIN")
    if newer != "metadata":
        absent = dict.fromkeys(absent, "-")
    fake.reads.update(absent)
    entry = make_entry(hass, fake, **options)
    await setup(hass, entry)
    await settled(hass, entry)
    return entry


@WAYS
async def test_no_value_with_a_direct_ebusd(hass, fake, newer, entity_registry_enabled_by_default):
    """Every message is read and no repair comes; a register without a value is unknown on the number, the select and
    the sensor, and none in the panel."""
    entry = await _direct(hass, fake, newer, writes_enabled=True)
    hub = entry.runtime_data
    assert hub.model.version == VERSION and hub.mismatches == []
    assert hub.model.messages[SETBACK].fields[0].type == ("UIN" if newer == "definitions" else "SIN")
    assert len(signed_keys() & hub.usable) > 150
    assert not [i for i in ir.async_get(hass).issues if "definitions_mismatch" in i[1]]
    assert {SETBACK, SLOPE, LEVEL} <= set(hub.writer.specs)
    for key, platform in ((SETBACK, "number"), (SLOPE, "number"), (LEVEL, "select")):
        state = state_of(hass, entry, f"{key}/value", platform=platform)
        assert state is not None and state.state == "unknown", key
        assert hub.reading(key) == ("-",)
    assert "-" not in state_of(hass, entry, f"{LEVEL}/value", platform="select").attributes["options"]
    assert float(state_of(hass, entry, "em2/RoomNormalTemp/value", platform="number").state) > 0
    assert _reading(hub, SETBACK)["values"] == ["-"] and _reading(hub, LEVEL)["values"] == ["-"]


@WAYS
async def test_no_value_read_only(hass, fake, newer, entity_registry_enabled_by_default):
    """Writes off: the same settings are sensors."""
    entry = await _direct(hass, fake, newer)
    for key in (SETBACK, SLOPE, LEVEL):
        assert state_of(hass, entry, f"{key}/value").state == "unknown", key


@WAYS
async def test_a_setting_without_a_value_is_not_written(hass, fake, newer, entity_registry_enabled_by_default):
    entry = await _direct(hass, fake, newer, writes_enabled=True)
    writer = entry.runtime_data.writer
    writer.set_switch(True)
    with pytest.raises(WriteRefused) as refused:
        await writer.async_write(SETBACK, 18.0, None)
    assert refused.value.code == "read_failed"
    with pytest.raises(WriteRefused) as refused:  # its upper neighbour: the bound it must stay above is not known
        await writer.async_write("em2/RoomNormalTemp", 21.0, None)
    assert refused.value.code == "linked_unknown"
    assert fake.writes == []


@WAYS
async def test_a_setting_is_written_whatever_the_type_loaded(hass, fake, newer, tmp_path, entity_registry_enabled_by_default):
    entry = await _direct(hass, fake, newer, writes_enabled=True, telegram_db=telegram_log(tmp_path / "t.db"))
    fake.reads[SETBACK] = "18.0"
    writer = entry.runtime_data.writer
    writer.set_switch(True)
    done = await writer.async_write(SETBACK, 17.5, None)
    assert (done["before"], done["read_back"], done["result"]) == (18.0, 17.5, "ok")
    assert [telegram[-8:] for _, _, telegram in fake.writes] == ["0800af00"]
    assert float(state_of(hass, entry, f"{SETBACK}/value", platform="number").state) == 17.5


async def test_readings_kept_across_a_reload_are_read_as_the_new_metadata_says(hass, fake):
    install(hass, signed(bundled()))
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    when = time.time()
    hub.restore({SETBACK: Reading(("3276.8",), when, when + 1), SLOPE: Reading(("12.5",), when, when)})
    assert hub.reading(SETBACK) == ("-",) and hub.reading(SLOPE) == ("12.5",)
    assert (hub.readings[SETBACK].when, hub.readings[SETBACK].read) == (when, when + 1)


@pytest.mark.parametrize("newer", ["definitions", "metadata", "both"])
async def test_no_value_through_the_bridge(hass, newer, entity_registry_enabled_by_default):
    """A bridge on 4.7.1 publishes null, one on 4.7.0 the number of 0x8000."""
    install(hass, (unsigned if newer == "definitions" else signed)(bundled()))
    raw = newer == "metadata"
    entry, bus, patches = await _mqtt(hass, "4.7.0" if raw else "4.7.1", ["bc1", "ka", "em1", "em2", "fs1", "broadcast"])
    try:
        hub = entry.runtime_data
        bus.emit("weishaupt/em2/state", {"RoomSetbackTemp": 3276.8 if raw else None, "RoomNormalTemp": 21.5,
                                         "GradientCurve": 3276.8 if raw else None})
        bus.emit("weishaupt/fs1/state", {"HolidayTempLevel": "32768" if raw else None})
        await hass.async_block_till_done()
        for key, platform in ((SETBACK, "number"), (SLOPE, "number"), (LEVEL, "select")):
            assert key in hub.writer.specs and hub.reading(key) == ("-",)
            assert state_of(hass, entry, f"{key}/value", platform=platform).state == "unknown"
        assert float(state_of(hass, entry, "em2/RoomNormalTemp/value", platform="number").state) == 21.5
    finally:
        await _close(hass, entry, patches)


@WAYS
async def test_a_setting_without_a_value_is_not_sent_to_the_bridge(hass, newer, entity_registry_enabled_by_default):
    """As over ebusd, and nothing counts in the hourly limit: a bridge on 4.7.0 would take 3276.8 for a value and write.
    A setting not read yet is left to the bridge."""
    install(hass, (unsigned if newer == "definitions" else signed)(bundled()))
    raw = newer == "metadata"
    entry, bus, patches = await _mqtt(hass, "4.7.0" if raw else "4.7.1", ["bc1", "ka", "em1", "em2", "fs1", "broadcast"])
    try:
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        bus.emit("weishaupt/em2/state", {"RoomSetbackTemp": 3276.8 if raw else None, "RoomNormalTemp": 21.5})
        await hass.async_block_till_done()
        with pytest.raises(WriteRefused) as refused:
            await writer.async_write(SETBACK, 17.5, None)
        assert refused.value.code == "read_failed"
        with pytest.raises(WriteRefused) as refused:  # its upper neighbour
            await writer.async_write("em2/RoomNormalTemp", 22.0, None)
        assert refused.value.code == "linked_unknown"
        assert not [topic for topic, _, _, _ in bus.published if topic.startswith("weishaupt/em2/")]
        assert writer.guard.writes_last_hour() == 0
        assert entry.runtime_data.reading("fs1/RoomNormalTemp") is None
        with patch.object(writer, "_publish_and_wait", AsyncMock(return_value={"status": "ok"})) as asked:
            assert (await writer.async_write("fs1/RoomNormalTemp", 22.0, None))["result"] == "ok"
        asked.assert_awaited_once()
    finally:
        await _close(hass, entry, patches)


@pytest.mark.parametrize(("key", "value", "before"), [
    (SETBACK, 17.5, 3276.8), (SETBACK, 17.5, None), (LEVEL, 1, 32768), (LEVEL, 1, "-")])
async def test_a_result_of_the_bridge_without_a_value(hass, key, value, before, entity_registry_enabled_by_default):
    """What the setting held before is told as none, never as 3276.8 °C, and the journal takes it."""
    install(hass, signed(bundled()))
    entry, bus, patches = await _mqtt(hass, "4.7.0", ["bc1", "ka", "em1", "em2", "fs1", "broadcast"])
    try:
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        await hass.async_block_till_done()
        circuit, name = key.split("/")

        async def reply() -> None:
            for _ in range(100):
                await asyncio.sleep(0.01)
                for _, payload, _, _ in bus.published:
                    data = json.loads(payload)
                    if "correlation_id" in data:
                        bus.emit(f"weishaupt/{circuit}/result", {
                            "status": "ok", "correlation_id": data["correlation_id"], "target": name,
                            "before": before, "after": data[name]})
                        return

        task = asyncio.create_task(reply())
        done = await writer.async_write(key, value, None, confirmed=True)
        await task
        assert (done["before"], done["read_back"], done["result"]) == (None, value, "ok")
        assert writer.changes[-1]["before"] == "-" and writer.changes[-1]["read_back"] not in (None, "-")
    finally:
        await _close(hass, entry, patches)


@pytest.mark.parametrize(("key", "value", "after", "read_back", "told"), [
    (SETBACK, 17.5, 18.0, 18.0, "18.0 °C"), (SETBACK, 17.5, 3276.8, None, "-"), (SETBACK, 17.5, None, None, "-"),
    (LEVEL, 1, 32768, None, "-")])
async def test_a_setting_the_bridge_says_is_not_taken(hass, key, value, after, read_back, told,
                                                      entity_registry_enabled_by_default):
    """The bridge gives the value it read back as `after`: the error and the journal say it."""
    install(hass, signed(bundled()))
    entry, bus, patches = await _mqtt(hass, "4.7.0", ["bc1", "ka", "em1", "em2", "fs1", "broadcast"])
    try:
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        await hass.async_block_till_done()
        result = {"status": "not_taken", "before": after, "after": after}
        with patch.object(writer, "_publish_and_wait", AsyncMock(return_value=result)):
            with pytest.raises(WriteFailed) as failed:
                await writer.async_write(key, value, None, confirmed=True)
        assert failed.value.placeholders["read_back"] == told
        assert writer.journal[-1]["read_back"] == read_back and writer.journal[-1]["result"] == "not_taken"
        assert writer.changes[-1]["read_back"] == (None if read_back is None else told)
    finally:
        await _close(hass, entry, patches)


def test_the_text_of_no_value_is_no_number():
    assert parse_number("-") is None
