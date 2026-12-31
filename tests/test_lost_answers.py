"""The kinds of write the definitions after 4.8.0 bring (`shapes.py`) and the bounds of settings only read here, when the
answer is lost: what may have reached the device is told as not certain, in the words of the setting (`22:15`, the name of
the entry), and a bound whose answer is cut is not known, so that nothing is sent."""
from __future__ import annotations

import asyncio
from unittest.mock import AsyncMock, patch

import pytest

from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.mqtt_bridge import LOST
from custom_components.weishaupt.writer import ConfirmationPending, WriteFailed
from ha_common import settled
from shapes import MODE, START, prepare
from test_definitions_3_0 import _close, _mqtt
from test_ha_writes import log, writing  # noqa: F401 (the fixture)
from test_linked_bounds import HIGHEST, NORMAL, _direct
from test_write_list import CIRCUITS, _levels

# setting, what the device holds, value asked for, both in the logbook, both in the journal
WRITES = [(START, "03:30", 89, ("03:30", "22:15"), ("03:30", "22:15")),
          (MODE, "BoilerStandby", 3, ("Boiler standby (WTC)", "Heating"), (20, 3))]


def cut(client, method: str, only: str = ""):
    """`method` of the client asks an ebusd that closes the connection within its answer (for the message `only`)."""
    ask = getattr(client, method)

    async def close(reader, stream):
        await reader.readline()
        stream.write(b"0")
        stream.close()

    async def ask_there(*args):
        if only and "/".join(args[:2]) != only:
            return await ask(*args)
        async with await asyncio.start_server(close, "127.0.0.1", 0) as server:
            with patch.object(client, "port", server.sockets[0].getsockname()[1]):
                return await ask(*args)

    return patch.object(client, method, ask_there)


@pytest.mark.parametrize(("key", "held", "value", "words", "raw"), WRITES)
async def test_over_ebusd(hass, fake, log, hass_ws_client, key, held, value, words, raw):
    """In the panel too: its dialog, then the message of the error, which does not say that nothing was sent."""
    prepare(hass, fake)
    fake.reads[key] = held
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "weishaupt/panel/write", "entry_id": entry.entry_id, "key": key, "value": value})
    asked = (await ws.receive_json())["result"]
    assert (asked["placeholders"]["current"], asked["placeholders"]["requested"]) == words
    with cut(writer.hub.client, "write_register"):
        await ws.send_json({"id": 2, "type": "weishaupt/panel/confirm", "entry_id": entry.entry_id,
                            "pending_id": asked["pending_id"]})
        failed = (await ws.receive_json())["result"]
    assert failed["code"] == "write_unknown" and "not certain" in failed["message"] and "{" not in failed["message"]
    last, change = writer.journal[-1], writer.changes[-1]
    assert (last["before"], last["requested"], last["read_back"], last["result"]) == (*raw, None, "connection lost")
    assert (change["before"], change["after"]) == words and change["frames"]
    assert writer.guard.writes_last_hour() == 1


@pytest.mark.parametrize("answer", [
    LOST, {"status": "error", "reason": "unavailable", "detail": "no answer from ebusd"}])
@pytest.mark.parametrize(("key", "held", "value", "words", "raw"), WRITES)
async def test_through_the_bridge(hass, key, held, value, words, raw, answer):
    prepare(hass)
    entry, bus, patches = await _mqtt(hass, "4.11.0", CIRCUITS, levels=_levels())
    try:
        writer = entry.runtime_data.writer
        entry.runtime_data.async_read_now = AsyncMock()  # this bridge does not answer a `refresh`
        writer.set_switch(True)
        circuit, name = key.split("/")
        bus.emit(f"weishaupt/{circuit}/state", {name: held})
        await hass.async_block_till_done()
        with pytest.raises(ConfirmationPending) as pending:
            await writer.async_request(key, value, None, inline=True)

        async def publish(topic, payload):
            writer.handle_result(circuit, answer | {"correlation_id": payload["correlation_id"]})

        with patch.object(entry.runtime_data, "async_command", publish), pytest.raises(WriteFailed) as failed:
            await writer.async_confirm(pending.value.pending_id, None)
        assert (failed.value.code, failed.value.placeholders["setting"]) == ("write_unknown", key)
        last, change = writer.journal[-1], writer.changes[-1]
        assert (last["before"], last["requested"], last["read_back"], last["result"]) == (*raw, None, answer["status"])
        assert (change["before"], change["after"]) == words and change["frames"]
    finally:
        await _close(hass, entry, patches)


async def test_a_bound_whose_answer_is_cut_is_not_known(hass, fake, log):
    """`0` is what came of it: taken for the highest flow temperature, it would be a wrong refusal, or a wrong bound."""
    writer = await _direct(hass, fake, log)
    with cut(writer.hub.client, "read_from_bus", HIGHEST), pytest.raises(WriteRefused) as refused:
        await writer.async_write(NORMAL, 55, None, confirmed=True)
    assert (refused.value.code, refused.value.placeholders["other"]) == ("linked_unknown", HIGHEST)
    assert fake.writes == [] and writer.guard.writes_last_hour() == 0
