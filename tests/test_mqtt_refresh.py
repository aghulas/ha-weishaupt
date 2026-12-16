"""Reads on demand over MQTT: the panel's *Read now* sends the bridge's `refresh` command, in chunks, and shows what
the bridge could not read (`not_refreshed`, weishaupt2mqtt 0.2.0 and later)."""
from __future__ import annotations

import asyncio
import json
from typing import Any
from unittest.mock import patch

import pytest
from homeassistant.core import HomeAssistant

from custom_components.weishaupt import mqtt_bridge
from custom_components.weishaupt.mqtt_bridge import REFRESH_CHUNK, MqttHub

import test_mqtt
from test_mqtt import _FakeMqttBus, _mqtt, _setup_mqtt_entry

CONFIG_SET = "weishaupt/bridge/config/set"


class _Bridge(_FakeMqttBus):
    """The broker, with a bridge answering `refresh` as weishaupt2mqtt does: `bridge/result` first, then
    `<circuit>/state` of the circuits read. `version`: "0.2.0" lists what it could not read in `not_refreshed`;
    "0.1.12" leaves it out of `changed.refreshed` without a word; `answer=False`: no answer at all."""

    def __init__(self, version: str = "0.2.0", fail: set[str] | None = None) -> None:
        super().__init__()
        self.version, self.fail, self.answer = version, fail or set(), True
        self.held: list[dict[str, Any]] = []  # commands not answered (answer=False)

    def commands(self) -> list[dict[str, Any]]:
        return [json.loads(p) for t, p, _, _ in self.published if t == CONFIG_SET]

    async def publish(self, hass: HomeAssistant, topic: str, payload: str, qos: int = 0, retain: bool = False) -> None:
        await super().publish(hass, topic, payload, qos, retain)
        if topic == CONFIG_SET and "refresh" in (command := json.loads(payload)):
            if self.answer:
                hass.loop.call_soon(self.reply, command)
            else:
                self.held.append(command)

    def reply(self, command: dict[str, Any]) -> None:
        refreshed, not_refreshed, states = [], [], {}
        for item in command["refresh"]:
            if item in self.fail:
                if self.version >= "0.2.0":
                    not_refreshed.append({"item": item, "reason": "read_failed", "detail": "no answer from 15"})
                continue
            refreshed.append(item)
            circuit, name = item.split("/", 1)
            states.setdefault(circuit, {})[name] = 1
        result: dict[str, Any] = {"correlation_id": command["correlation_id"], "kind": "bridge_config",
                                  "status": "ok", "changed": {"refreshed": refreshed}}
        if not_refreshed:
            result["not_refreshed"] = not_refreshed
        self.emit("weishaupt/bridge/result", result)
        for circuit, values in states.items():
            self.emit(f"weishaupt/{circuit}/state", {**values, "_updated": "2026-12-16T10:00:00+01:00"})


def _on_definitions(version: str):
    """The bridge announces these definitions in `bridge/info` (the tests of test_mqtt announce 1.3.1)."""
    info = test_mqtt._bridge_info
    return patch.object(test_mqtt, "_bridge_info", lambda *a, **k: {**info(*a, **k), "definitions_version": version})


async def _start(hass: HomeAssistant, hass_ws_client, bus: _Bridge, **message: Any) -> tuple[Any, MqttHub, dict]:
    """Set up an entry with writes disabled and start a read on demand from the panel."""
    entry = await _setup_mqtt_entry(hass, bus)
    hub = entry.runtime_data
    assert isinstance(hub, MqttHub) and hub.writer is None
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "weishaupt/panel/read_rows", "entry_id": entry.entry_id,
                            "start": True, **message})
    answer = (await client.receive_json())["result"]
    return entry, hub, answer


async def _ended(hass: HomeAssistant, job: Any) -> None:
    """Wait for a read on demand to end: it runs as a background task of the entry."""
    for _ in range(200):
        await hass.async_block_till_done()
        if job.ended:
            return
        await asyncio.sleep(0.01)
    raise AssertionError("the read on demand did not end")


def _sent(bus: _Bridge) -> list[str]:
    return [item for command in bus.commands() for item in command["refresh"]]


@pytest.mark.parametrize("definitions", ["1.3.1", "3.0.1"])
async def test_read_now_asks_the_bridge_and_shows_what_it_could_not_read(hass: HomeAssistant, hass_ws_client,
                                                                         definitions: str) -> None:
    """Writes disabled: *Read now* of the installation sends `refresh` in chunks with their own correlation ids,
    whatever entities are enabled; the job ends with the bridge's results, and lists what it could not read. The
    bridge as released (0.2.0, definitions 3.0.1) is sent the names of now."""
    bus = _Bridge()
    with _mqtt(bus), _on_definitions(definitions):
        entry, hub, answer = await _start(hass, hass_ws_client, bus)
        assert hub.bridge_major == int(definitions[0])
        total = answer["queued"]
        assert total > REFRESH_CHUNK and answer["ahead"] == 0 and not answer["first_pass"]
        job = hub.read_jobs[answer["job"]["id"]]
        await _ended(hass, job)
        # every row the bridge reads into `<circuit>/state`, followed by an entity or not; no program slot, no
        # entry of a fault memory: the bridge publishes those on their own topics, which `refresh` does not
        assert set(job.keys) & hub.listened()
        assert not set(job.keys) & hub._own_topics
        assert all(hub.model.messages[key].read and not hub.model.messages[key].passive for key in job.keys)
        commands = bus.commands()
        assert len(commands) == -(-total // REFRESH_CHUNK)
        assert all(len(c["refresh"]) <= REFRESH_CHUNK for c in commands)
        assert len({c["correlation_id"] for c in commands}) == len(commands)
        progress = hub.job_progress(job)
        assert progress["ended"] and progress["done"] == total and progress["read"] == total
        assert progress["not_read"] is None and progress["no_answer"] == 0
        renamed = [key for key in job.keys if hub.model.messages[key].renamed_from]
        assert renamed
        if definitions >= "3":  # names of now
            assert set(_sent(bus)) == set(job.keys)
        else:  # a bridge on older definitions knows the former names
            assert {hub.model.messages[key].renamed_from for key in renamed} <= set(_sent(bus))
            assert not set(renamed) & set(_sent(bus))
        assert await hass.config_entries.async_unload(entry.entry_id)

    failing = _sent(bus)[:2]
    bus = _Bridge(fail=set(failing))
    with _mqtt(bus), _on_definitions(definitions):
        entry, hub, answer = await _start(hass, hass_ws_client, bus, device="manager")
        await _ended(hass, hub.read_jobs[answer["job"]["id"]])
        progress = hub.job_progress(hub.read_jobs[answer["job"]["id"]])
        sent = _sent(bus)
        assert progress["ended"] and progress["done"] == len(sent)
        wanted = [key for key in failing if key in sent]
        assert progress["read"] == len(sent) - len(wanted)
        assert progress["not_read"] == ([{"key": key, "reason": "read_failed", "detail": "no answer from 15"}
                                         for key in wanted] or None)
        # the values the bridge republished after its result are the readings of now
        read = next(key for key in sent if key not in failing)
        assert hub.readings[read].values
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_a_bridge_before_0_2_0(hass: HomeAssistant, hass_ws_client) -> None:
    """A bridge before 0.2.0 skips what it cannot read without a word: the job counts what it read, and `not_read`
    stays None (the panel says the bridge gave no reason). On definitions before 3.0.0 a renamed message is sent by
    its former name, and its result is counted for the message of now."""
    bus = _Bridge(version="0.1.12")
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus)
        hub = entry.runtime_data
        assert hub.bridge_major == 1
        renamed = next(key for key, m in hub.model.messages.items() if m.renamed_from)
        former = hub.model.messages[renamed].renamed_from
        assert hub._bridge_name(renamed) == former
        hub.usable.add(renamed)
        keys = [renamed, *[k for k in hub.to_read_once(sorted(hub.usable)) if k != renamed][:4]]
        bus.fail = {keys[1]}
        job = hub.async_read_job(keys)
        await _ended(hass, job)
        assert bus.commands()[0]["refresh"] == [former, *keys[1:]]
        progress = hub.job_progress(job)
        assert progress["ended"] and progress["done"] == 5 and progress["read"] == 4
        assert progress["not_read"] is None
        assert renamed in job.read and keys[1] not in job.read

        # with definitions 3.x the bridge knows the name of now (a new announcement would reload the entry)
        hub.bridge_info["definitions_version"] = "3.0.1"
        assert hub._bridge_name(renamed) == renamed
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_no_answer_and_stop(hass: HomeAssistant, hass_ws_client) -> None:
    """A chunk the bridge does not answer in time ends the read: the rest would wait as long each, and is counted as
    not answered; a stop sends no further chunk, and the chunk being read ends the job."""
    bus = _Bridge()
    bus.answer = False
    with _mqtt(bus), patch.object(mqtt_bridge, "REFRESH_TIMEOUT", 0.05):
        entry = await _setup_mqtt_entry(hass, bus)
        hub = entry.runtime_data
        keys = hub.to_read_once(sorted(hub.usable))[:REFRESH_CHUNK + 3]
        job = hub.async_read_job(keys)
        for _ in range(20):
            await asyncio.sleep(0.05)
            if job.ended:
                break
        progress = hub.job_progress(job)
        assert progress["ended"] and progress["done"] == len(keys) and progress["read"] == 0
        assert progress["no_answer"] == len(keys) and len(bus.held) == 1
        assert not hub._refreshes

    bus.held.clear()
    with _mqtt(bus):
        job = hub.async_read_job(keys)
        await asyncio.sleep(0)
        await hass.async_block_till_done(wait_background_tasks=False)
        assert len(bus.held) == 1  # the first chunk is being read
        hub.async_stop_job(job.id)
        assert hub.job_progress(job)["stopped"] == 3 and not job.ended
        bus.reply(bus.held[0])
        await _ended(hass, job)
        progress = hub.job_progress(job)
        assert progress["ended"] and progress["done"] == REFRESH_CHUNK and progress["read"] == REFRESH_CHUNK
        assert len(bus.held) == 1  # nothing sent after the stop

        # an offline bridge is asked nothing
        bus.held.clear()
        hub.available = False
        job = hub.async_read_job(keys)
        await _ended(hass, job)
        assert hub.job_progress(job)["no_answer"] == len(keys) and bus.held == []
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_a_write_waits_for_the_chunk_being_read(hass: HomeAssistant) -> None:
    """The bridge handles one command at a time: a write asked while a chunk is being read is sent once the chunk is
    answered (its own timeout does not run meanwhile), and no further chunk is sent before the write's result."""
    bus = _Bridge()
    bus.answer = False
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus, writes_enabled=True)
        hub = entry.runtime_data
        writer = hub.writer
        writer.set_switch(True)
        await hass.async_block_till_done()
        keys = hub.to_read_once(sorted(hub.usable))[:REFRESH_CHUNK * 2]
        job = hub.async_read_job(keys)
        for _ in range(20):
            await asyncio.sleep(0.01)
            if bus.held:
                break
        assert len(bus.held) == 1

        write = asyncio.create_task(writer.async_request("fs1/RoomNormalTemp", 21.5, "user-1"))
        await asyncio.sleep(0.05)
        assert not any(t == "weishaupt/fs1/set" for t, *_ in bus.published)  # behind the chunk being read
        bus.reply(bus.held[0])
        for _ in range(50):
            await asyncio.sleep(0.01)
            if sent := [json.loads(p) for t, p, *_ in bus.published if t == "weishaupt/fs1/set"]:
                break
        assert sent and len(bus.held) == 1  # the write went first; the next chunk waits for its result
        await asyncio.sleep(0.3)
        assert len(bus.held) == 1
        bus.emit("weishaupt/fs1/result", {"status": "ok", "correlation_id": sent[0]["correlation_id"],
                                           "read_back": 21.5})
        assert (await write)["result"] == "ok"
        for _ in range(50):
            await asyncio.sleep(0.05)
            if len(bus.held) == 2:
                break
        assert len(bus.held) == 2
        bus.reply(bus.held[1])
        await _ended(hass, job)
        assert hub.job_progress(job)["read"] == len(keys)
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_read_now_of_a_fault_table(hass: HomeAssistant, hass_ws_client) -> None:
    """*Read now* of a fault table asks the bridge for its counters (not the fault memory, which comes on its own
    topic) as a job the panel follows, with what the bridge could not read."""
    bus = _Bridge()
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus)
        hub = entry.runtime_data
        client = await hass_ws_client(hass)
        await client.send_json({"id": 1, "type": "weishaupt/panel/faults", "entry_id": entry.entry_id})
        table = next(t for t in (await client.receive_json())["result"] if t["to_read"])
        bus.fail = {key for key in table["keys"] if hub._refreshable(key)}
        failing = sorted(bus.fail)[0]
        bus.fail = {failing}
        await client.send_json({"id": 2, "type": "weishaupt/panel/read_faults", "entry_id": entry.entry_id,
                                "device": table["device"]})
        answer = (await client.receive_json())["result"]
        assert answer["queued"] == table["to_read"] and answer["job"]["total"] == table["to_read"]
        job = hub.read_jobs[answer["job"]["id"]]
        await _ended(hass, job)
        assert not set(job.keys) & hub._own_topics
        assert hub.job_progress(job)["not_read"] == [{"key": failing, "reason": "read_failed",
                                                       "detail": "no answer from 15"}]
        assert await hass.config_entries.async_unload(entry.entry_id)


async def test_tree_and_programs_over_mqtt(hass: HomeAssistant, hass_ws_client) -> None:
    """The tree says the values come from the bridge; a weekly program has nothing to read on demand (the bridge
    publishes it at its own pace), so *Read now* of a program sends nothing."""
    bus = _Bridge()
    with _mqtt(bus):
        entry = await _setup_mqtt_entry(hass, bus)
        client = await hass_ws_client(hass)
        await client.send_json({"id": 1, "type": "weishaupt/panel/tree", "entry_id": entry.entry_id})
        tree = (await client.receive_json())["result"]
        assert tree["ebusd"]["bridge"] is True
        programs = [p for d in tree["devices"] for p in d["programs"]]
        assert programs and all(p["to_read"] == 0 for p in programs)
        await client.send_json({"id": 2, "type": "weishaupt/panel/read_program", "entry_id": entry.entry_id,
                                "program": programs[0]["key"]})
        assert (await client.receive_json())["result"]["queued"] == 0
        await hass.async_block_till_done()
        assert bus.commands() == []
        assert await hass.config_entries.async_unload(entry.entry_id)
