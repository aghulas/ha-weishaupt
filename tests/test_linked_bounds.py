"""A setting is held to the ones linked to it although those are only read here: an ebusd not granted the level `install`
lists no write line of the flow limits of `em2`, which bound its two flow setpoints (writable without that level after
4.8.0); the setback temperature of room unit 2 is kept by room unit 1."""
from __future__ import annotations

from unittest.mock import AsyncMock, patch

import pytest

from custom_components.weishaupt.guard import WriteRefused
from defs471 import install
from shapes import metadata
from test_definitions_3_0 import _close, _mqtt
from test_ha_writes import log, writing  # noqa: F401 (the fixture)

NORMAL, SETBACK = "em2/NormalSupplyTemp", "em2/SetbackSupplyTemp"
HIGHEST, LOWEST = "em2/SupplyMaxTemp", "em2/SupplyMinTemp"
REGISTERS = {NORMAL: "392901", SETBACK: "dd2a01"}


def _metadata(**changed: str) -> dict:
    data = metadata()
    write = {"source": "ff", "runtime_checksum": True, "risk": "regulation", "proof": "change-observed", "open": [],
             "min": 8, "max": 85, "step": 0.5}
    data["messages"][NORMAL]["write"] = write | {"below": "SupplyMaxTemp", "above": "SetbackSupplyTemp"} | changed
    data["messages"][SETBACK]["write"] = write | {"below": "NormalSupplyTemp", "above": "SupplyMinTemp"}
    return data


async def _direct(hass, fake, log, **changed: str):
    install(hass, _metadata(**changed))
    lines = [line for line in fake.write_definitions["em2"].splitlines()
             if line.split(",")[2] not in ("SupplyMaxTemp", "SupplyMinTemp")]
    lines += [f"w,em2,{key[4:]},[WCRC] flow setpoint,,51,5023,{register},value,m,SIN,10,°C,"
              for key, register in REGISTERS.items()]
    fake.write_definitions["em2"] = "\n".join(lines)
    fake.reads.update({NORMAL: "50.0", SETBACK: "30.0", HIGHEST: "60.0", LOWEST: "20.0"})
    _, writer = await writing(hass, fake, log)
    assert {NORMAL, SETBACK} <= set(writer.specs) and not {HIGHEST, LOWEST} & set(writer.specs)
    return writer


async def test_limits_without_a_write_line_hold_the_write(hass, fake, log):
    writer = await _direct(hass, fake, log)
    for key, value, low, high in ((NORMAL, 85, 30, 60), (NORMAL, 29.5, 30, 60), (SETBACK, 8, 20, 50),
                                  (SETBACK, 50.5, 20, 50)):
        with pytest.raises(WriteRefused) as refused:
            await writer.async_write(key, value, None, confirmed=True)
        assert refused.value.code == "out_of_bounds"
        assert [float(refused.value.placeholders[k]) for k in ("minimum", "maximum")] == [low, high]
    assert fake.writes == [] and writer.guard.writes_last_hour() == 0
    assert (await writer.async_write(NORMAL, 60, None, confirmed=True))["result"] == "ok"
    assert (await writer.async_write(SETBACK, 20, None, confirmed=True))["result"] == "ok"
    assert len(fake.writes) == 2


@pytest.mark.parametrize("answer", ["-", "nan", "ERR: read timeout"])
async def test_a_limit_without_a_value_refuses_the_write(hass, fake, log, answer):
    writer = await _direct(hass, fake, log)
    fake.reads[HIGHEST] = answer
    with pytest.raises(WriteRefused) as refused:
        await writer.async_write(NORMAL, 55, None, confirmed=True)
    assert (refused.value.code, refused.value.placeholders["other"]) == ("linked_unknown", HIGHEST)
    assert fake.writes == []


async def test_a_limit_the_metadata_does_not_have_refuses_the_write(hass, fake, log):
    writer = await _direct(hass, fake, log, below="NotThere")
    with pytest.raises(WriteRefused) as refused:
        await writer.async_write(NORMAL, 55, None, confirmed=True)
    assert refused.value.code == "linked_unknown" and fake.writes == []


async def test_a_setting_another_device_keeps_bounds_through_the_bridge(hass):
    """Refused here, before anything is published; not read yet, it is left to the bridge."""
    entry, bus, patches = await _mqtt(hass, "4.10.1", ["bc1", "ka", "em2", "fs1", "fs2", "broadcast"])
    try:
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        key = "fs2/RoomNormalTemp"
        assert key in writer.specs and "fs2/RoomSetbackTemp" not in writer.specs
        bus.emit("weishaupt/fs2/state", {"RoomNormalTemp": 21.0, "RoomSetbackTemp": 18.0})
        await hass.async_block_till_done()
        with patch.object(writer, "_check_room_unit", AsyncMock()), \
                patch.object(writer, "_publish_and_wait", AsyncMock(return_value={"status": "ok"})) as asked:
            with pytest.raises(WriteRefused) as refused:
                await writer.async_write(key, 17.5, None)
            assert refused.value.code == "out_of_bounds" and float(refused.value.placeholders["minimum"]) == 18
            asked.assert_not_awaited()
            entry.runtime_data.readings.pop("fs2/RoomSetbackTemp")
            assert (await writer.async_write(key, 17.5, None))["result"] == "ok"
            asked.assert_awaited_once()
    finally:
        await _close(hass, entry, patches)


@pytest.mark.parametrize("fs1, fs2, lowest", [(16.0, 19.0, 16), (19.0, 16.0, 16), (19.0, 19.0, 19)])
async def test_a_bound_just_changed_where_it_is_kept_does_not_refuse_here(hass, fs1, fs2, lowest):
    """The setback of room unit 1 lowered from 19 to 16: that of room unit 2, the same store, is still shown at 19 until
    the bridge reads it again. The bridge, which reads it before the write, decides."""
    entry, bus, patches = await _mqtt(hass, "4.10.1", ["bc1", "ka", "em2", "fs1", "fs2", "broadcast"])
    try:
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        bus.emit("weishaupt/fs1/state", {"RoomNormalTemp": 21.0, "RoomSetbackTemp": fs1})
        bus.emit("weishaupt/fs2/state", {"RoomNormalTemp": 21.0, "RoomSetbackTemp": fs2})
        await hass.async_block_till_done()
        with patch.object(writer, "_check_room_unit", AsyncMock()), \
                patch.object(writer, "_publish_and_wait", AsyncMock(return_value={"status": "ok"})) as asked:
            with pytest.raises(WriteRefused) as refused:
                await writer.async_write("fs2/RoomNormalTemp", lowest - 0.5, None)
            assert refused.value.code == "out_of_bounds"
            assert float(refused.value.placeholders["minimum"]) == lowest
            asked.assert_not_awaited()
            assert (await writer.async_write("fs2/RoomNormalTemp", lowest, None))["result"] == "ok"
            asked.assert_awaited_once()
    finally:
        await _close(hass, entry, patches)
