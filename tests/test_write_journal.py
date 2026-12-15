"""The write journal: each change a user asked for (a setting, a day of a program), before -> after, the frames,
the value read back, the result, the time and the user; kept across a reload and a restart, read by administrators
only, over ebusd and over the bridge."""
from __future__ import annotations

import asyncio
import json
from typing import Any
from unittest.mock import AsyncMock, patch

from homeassistant.core import HomeAssistant

from custom_components.weishaupt.writer import JOURNAL_KEEP
from test_ha_programs import log, writing  # noqa: F401  (log is a fixture)
from test_mqtt import _FakeMqttBus, _setup_mqtt_entry


async def _ask(client, **message):
    _ask.next = getattr(_ask, "next", 0) + 1
    await client.send_json({"id": _ask.next, **message})
    return await client.receive_json()


async def test_a_setting_and_a_program_day_in_the_journal(hass, fake, log, hass_ws_client, hass_admin_user,
                                                          hass_storage):
    entry, writer = await writing(hass, fake, log)
    client = await hass_ws_client(hass)
    written = (await _ask(client, type="weishaupt/panel/write", entry_id=entry.entry_id, key="em2/RoomNormalTemp",
                          value=22))["result"]
    assert written["result"] == "ok"
    days = (await _ask(client, type="weishaupt/panel/write_days", entry_id=entry.entry_id, program="fs1/heating1",
                       days={"7": "02:00-02:15"}))["result"]
    assert days["status"] == "written"
    journal = (await _ask(client, type="weishaupt/panel/journal", entry_id=entry.entry_id, language="fr"))["result"]
    day, setting = journal  # newest first
    assert (setting["key"], setting["day"], setting["before"], setting["after"], setting["read_back"]) == (
        "em2/RoomNormalTemp", None, "21.5 °C", "22.0 °C", "22.0 °C")
    assert setting["frames"] == ["ff51502305640500dc00"] and setting["result_text"] == "relu correct"
    assert setting["user"] == hass_admin_user.name and setting["device"]["en"] == "Heating module 2"
    assert setting["label"]["en"] and setting["time"] > 0
    assert (day["key"], day["day"], day["after"], day["read_back"]) == ("fs1/heating1", 7, "02:00-02:15", "02:00-02:15")
    assert len(day["frames"]) == 1 and day["user"] == hass_admin_user.name
    # kept by user id, never by name; saved for the next start
    await hass.async_block_till_done()
    writer._journal_store._async_cleanup_delay_listener()
    await writer._journal_store._async_handle_write_data()
    stored = hass_storage[f"weishaupt.{entry.entry_id}.journal"]["data"]["changes"]
    assert [c["user_id"] for c in stored] == [hass_admin_user.id] * 2
    assert hass_admin_user.name not in json.dumps(stored)
    # after a reload, with writes disabled meanwhile: still there
    hass.config_entries.async_update_entry(entry, options={**entry.options, "writes_enabled": False})
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.runtime_data.writer is None
    again = (await _ask(client, type="weishaupt/panel/journal", entry_id=entry.entry_id))["result"]
    assert [(c["key"], c["after"]) for c in again] == [("fs1/heating1", "02:00-02:15"), ("em2/RoomNormalTemp", "22.0 °C")]


async def test_the_journal_keeps_the_newest(hass, fake, log):
    entry, writer = await writing(hass, fake, log)
    for n in range(JOURNAL_KEEP + 3):
        writer._change("em2/RoomNormalTemp", "1", str(n), [], "ok", None)
    assert len(writer.changes) == JOURNAL_KEEP and writer.changes[-1]["after"] == str(JOURNAL_KEEP + 2)


async def test_the_journal_is_for_administrators(hass, fake, log, hass_ws_client, hass_read_only_access_token):
    entry, _ = await writing(hass, fake, log)
    client = await hass_ws_client(hass, hass_read_only_access_token)
    answer = await _ask(client, type="weishaupt/panel/journal", entry_id=entry.entry_id)
    assert not answer["success"] and answer["error"]["code"] == "unauthorized"


async def test_a_write_over_the_bridge_in_the_journal(hass: HomeAssistant) -> None:
    bus = _FakeMqttBus()
    with (
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_wait_for_mqtt_client", AsyncMock(return_value=True)),
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_subscribe", side_effect=bus.subscribe),
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_publish", side_effect=bus.publish),
    ):
        entry = await _setup_mqtt_entry(hass, bus, writes_enabled=True)
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        await hass.async_block_till_done()

        async def reply(circuit: str, read_back: Any = None) -> None:
            for _ in range(50):
                await asyncio.sleep(0.01)
                for topic, payload, _, _ in reversed(bus.published):
                    data = json.loads(payload)
                    if topic.startswith(f"weishaupt/{circuit}/") and "correlation_id" in data:
                        bus.emit(f"weishaupt/{circuit}/result", {"status": "ok", "read_back": read_back,
                                                                  "correlation_id": data["correlation_id"]})
                        return

        task = asyncio.create_task(reply("fs1", 21.5))
        await writer.async_request("fs1/RoomNormalTemp", 21.5, "user-1")
        await task
        task = asyncio.create_task(reply("fs1"))
        await writer.async_write_day("fs1/heating1", 1, "06:30-18:00", "user-1")
        await task
        setting, day = writer.changes
        assert (setting["key"], setting["after"], setting["read_back"], setting["user_id"]) == (
            "fs1/RoomNormalTemp", "21.5 °C", "21.5 °C", "user-1")
        assert setting["frames"] == ["mqtt:weishaupt/fs1/set"]
        assert (day["key"], day["day"], day["after"], day["result"]) == ("fs1/heating1", 1, "06:30-18:00", "ok")
        assert day["frames"] == ["mqtt:weishaupt/fs1/program/heating1/set"]
        assert await hass.config_entries.async_unload(entry.entry_id)
