"""A heating module at `75` or `f5`, the addresses of room units 2 and 3 (companion contract of the definitions,
"Which devices are there"): ebusd gives it every message and every write of a room unit. Only its software version,
`VersionMajor` read from the device, tells: 323 and 372 are modules, 196 and 327 room units. Nothing is written before
the version is read. Simulated, nothing goes to a bus."""
from __future__ import annotations

import asyncio
import json

import pytest
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.panel import tree
from custom_components.weishaupt.writer import MODULE_REASON, VERSION_MAX_AGE, ConfirmationPending
from ha_common import make_entry, setup, state_of
from test_definitions_3_0 import _close, _mqtt
from test_ha_writes import log, number_id, sent, writing  # noqa: F401 (the fixture)

SETTING, VERSION = "fs3/RoomNormalTemp", "fs3/VersionMajor"
CIRCUITS = ["bc1", "ka", "em2", "fs1", "fs3", "broadcast"]


def _asked(fake, circuit: str) -> list[str]:
    return [c for _, c in fake.commands if c.startswith("read") and c.endswith(f"-c {circuit} VersionMajor")]


@pytest.mark.parametrize("version", ["323", "372"])
async def test_a_heating_module_is_offered_no_write(hass, fake, log, version):
    fake.reads[VERSION] = version
    entry, writer = await writing(hass, fake, log)
    assert not [key for key in writer.specs if key.startswith("fs3/")]
    assert not [key for key in writer.programs if key.startswith("fs3/")]
    assert [key for key in writer.specs if key.startswith("fs2/")]  # 196: a room unit
    assert number_id(hass, entry, SETTING) is None
    registry = er.async_get(hass)
    assert registry.async_get_entity_id("text", DOMAIN, f"{entry.entry_id}_fs3/heating1/monday") is None
    for ask in (writer.async_request(SETTING, 21.0, None), writer.async_write(SETTING, 21.0, None, confirmed=True),
                writer.async_set_program("fs3/heating1", {1: "06:00-22:00"}, None)):
        with pytest.raises(WriteRefused) as refused:
            await ask
        assert refused.value.code == "heating_module" and "heating module" in str(refused.value)
    assert fake.writes == [] and sent(fake) == []
    (room,) = [d for d in tree(hass, entry.runtime_data)["devices"] if d["id"] == "room3"]
    row = next(r for r in room["rows"] if r["message"] == SETTING)
    assert row["writable"]["offered"] is False and row["writable"]["why_not"] == "heating_module"
    assert writer.not_writable[SETTING] == MODULE_REASON
    assert not any(program["writable"] for program in room["programs"])
    # the panel is told what answers there; the programs of a room unit are not said to be stored in it
    assert room["heating_module"] is True and not any(program["stored_only"] for program in room["programs"])
    others = [d for d in tree(hass, entry.runtime_data)["devices"] if d["id"] != "room3"]
    assert others and not any(d["heating_module"] for d in others)
    (second,) = [d for d in others if d["id"] == "room2"]
    assert any(program["stored_only"] for program in second["programs"])


@pytest.mark.parametrize("version", ["196", "327", "555", "-"])
async def test_a_room_unit_and_a_version_not_on_record_are_written(hass, fake, log, version):
    """Another number is not on record: it is not called a module. Asked once, at the set-up."""
    fake.reads[VERSION] = version
    entry = make_entry(hass, fake, writes_enabled=True, telegram_db=log)
    await setup(hass, entry)
    assert len(_asked(fake, "fs3")) == 1 and len(_asked(fake, "fs2")) == 1
    writer = entry.runtime_data.writer
    writer.set_switch(True)
    assert (await writer.async_write(SETTING, 21.0, None, confirmed=True))["result"] == "ok"
    assert len(_asked(fake, "fs3")) == 1


async def test_the_panel_names_the_module_with_the_writes_off_too(hass, fake):
    """Once its version is read, by its own sensor or a read of the panel."""
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    room = lambda: next(d for d in tree(hass, hub)["devices"] if d["id"] == "room3")  # noqa: E731
    assert hub.writer is None and room()["heating_module"] is False
    hub.store(VERSION, ("372",))
    assert room()["heating_module"] is True and not any(p["stored_only"] for p in room()["programs"])


async def test_a_reload_asks_for_the_version_again(hass, fake, log):
    """The device may have been replaced since."""
    entry, _ = await writing(hass, fake, log)
    fake.reads[VERSION] = "372"
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert not [key for key in entry.runtime_data.writer.specs if key.startswith("fs3/")]


async def test_a_version_not_read_is_read_before_the_write(hass, fake, log):
    """The device does not answer for its version at the set-up: the settings are there, and nothing is written until it
    has answered. It then says it is a module: its entities are no longer available."""
    fake.reads[VERSION] = "ERR: read timeout"
    entry, writer = await writing(hass, fake, log)
    number = number_id(hass, entry, SETTING)
    assert number is not None and SETTING in writer.specs and hass.states.get(number).state != "unavailable"
    with pytest.raises(WriteRefused) as refused:
        await writer.async_write(SETTING, 21.0, None, confirmed=True)
    assert refused.value.code == "version_unread" and refused.value.placeholders["version"] == VERSION
    with pytest.raises(WriteRefused) as refused:
        await writer.async_set_program("fs3/heating1", {1: "06:00-22:00"}, None)
    assert refused.value.code == "version_unread"
    fake.reads[VERSION] = "372"
    with pytest.raises(ServiceValidationError) as told:
        await hass.services.async_call("number", "set_value", {"entity_id": number, "value": 21.0}, blocking=True)
    assert told.value.translation_key == "heating_module"
    await hass.async_block_till_done()
    assert SETTING not in writer.specs and hass.states.get(number).state == "unavailable"
    assert hass.states.get(number_id(hass, entry, "fs2/RoomNormalTemp")).state != "unavailable"
    assert fake.writes == [] and sent(fake) == []


async def test_a_module_that_took_the_place_while_everything_runs(hass, fake, log):
    entry, writer = await writing(hass, fake, log)
    assert (await writer.async_write(SETTING, 21.0, None, confirmed=True))["result"] == "ok"
    asked, written = len(_asked(fake, "fs3")), len(sent(fake))
    fake.reads[VERSION] = "372"
    writer._version_read["fs3"] -= VERSION_MAX_AGE
    for ask in (writer.async_write(SETTING, 22.0, None, confirmed=True),
                writer.async_set_program("fs3/heating1", {1: "06:00-22:00"}, None)):
        with pytest.raises(WriteRefused) as refused:
            await ask
        assert refused.value.code == "heating_module"
    assert len(_asked(fake, "fs3")) == asked + 1 and len(sent(fake)) == written


async def test_a_version_too_old_that_is_not_answered_again(hass, fake, log):
    entry, writer = await writing(hass, fake, log)
    fake.reads[VERSION] = "ERR: read timeout"
    writer._version_read["fs3"] -= VERSION_MAX_AGE
    with pytest.raises(WriteRefused) as refused:
        await writer.async_write(SETTING, 21.0, None, confirmed=True)
    assert refused.value.code == "version_unread" and sent(fake) == []


async def test_what_a_module_holds_is_not_said_to_be_kept_by_room_unit_1(hass, fake, log,
                                                                         entity_registry_enabled_by_default):
    entry, _ = await writing(hass, fake, log)
    hub = entry.runtime_data
    room = lambda: next(d for d in tree(hass, hub)["devices"] if d["id"] == "room2")  # noqa: E731
    program = lambda: state_of(hass, entry, "fs2/group/heating1").attributes  # noqa: E731
    kept = {row["message"] for row in room()["rows"] if row["edited_on"]}
    assert kept and any(p["edited_on"] for p in room()["programs"])
    hub.store("fs2/VersionMajor", ("323",))
    assert not any(row["edited_on"] for row in room()["rows"])
    assert not any(p["edited_on"] for p in room()["programs"])
    assert {row["writable"]["why_not"] for row in room()["rows"] if row["writable"]} == {"heating_module"}
    for key in hub.model.groups["fs2/heating1"].members:
        hub.notify(key)
    await hass.async_block_till_done()
    assert "edited_on" not in program()


async def test_a_change_waiting_for_its_confirmation_is_withdrawn(hass, fake, log):
    entry, writer = await writing(hass, fake, log)
    with pytest.raises(ConfirmationPending):
        await writer.async_request("fs3/GradientCurve", 10.0, None, inline=True)
    entry.runtime_data.store(VERSION, ("323",))
    assert writer.pending == {} and "fs3/GradientCurve" not in writer.specs


async def test_over_the_bridge(hass, entity_registry_enabled_by_default):
    """The bridge publishes the version with the values of the circuit."""
    entry, bus, patches = await _mqtt(hass, "4.10.0", CIRCUITS)
    try:
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        assert SETTING in writer.specs and "fs3/heating1" in writer.programs
        bus.emit("weishaupt/fs3/state", {"VersionMajor": 323, "RoomNormalTemp": 20.0})
        await hass.async_block_till_done()
        assert not [key for key in [*writer.specs, *writer.programs] if key.startswith("fs3/")]
        assert hass.states.get(number_id(hass, entry, SETTING)).state == "unavailable"
        published = len(bus.published)
        for ask in (writer.async_write(SETTING, 21.0, None, confirmed=True),
                    writer.async_set_program("fs3/heating1", {1: "06:00-22:00"}, None)):
            with pytest.raises(WriteRefused) as refused:
                await ask
            assert refused.value.code == "heating_module"
        assert len(bus.published) == published
    finally:
        await _close(hass, entry, patches)


@pytest.mark.parametrize("answer", [327, 372, None])
@pytest.mark.parametrize("held", [None, 196])
async def test_over_the_bridge_the_version_is_asked_before_the_write(hass, answer, held,
                                                                     entity_registry_enabled_by_default):
    """Also when one is held: every state of the circuit repeats it, however long ago the device gave it."""
    entry, bus, patches = await _mqtt(hass, "4.10.0", CIRCUITS)
    try:
        hub = entry.runtime_data
        if held is not None:
            bus.emit("weishaupt/fs3/state", {"VersionMajor": held, "RoomNormalTemp": 20.0})
        hub.writer.set_switch(True)

        async def answering() -> None:
            answered = 0
            while True:
                await asyncio.sleep(0.01)
                for topic, payload, _, _ in bus.published[answered:]:
                    answered += 1
                    data = json.loads(payload)
                    if "refresh" in data:
                        assert data["refresh"] == [VERSION]
                        read = {"changed": {"refreshed": [VERSION]}} if answer is not None else {
                            "changed": {"refreshed": []}, "not_refreshed": [{"item": VERSION, "reason": "read_failed"}]}
                        bus.emit("weishaupt/bridge/result",
                                 {"status": "ok", "correlation_id": data["correlation_id"], **read})
                        if answer is not None:
                            bus.emit("weishaupt/fs3/state", {"VersionMajor": answer})
                    elif "RoomNormalTemp" in data:
                        bus.emit("weishaupt/fs3/result", {
                            "status": "ok", "correlation_id": data["correlation_id"], "target": "RoomNormalTemp",
                            "before": 20.0, "after": 21.0})

        task = asyncio.create_task(answering())
        try:
            if answer != 327:
                with pytest.raises(WriteRefused) as refused:
                    await hub.writer.async_write(SETTING, 21.0, None, confirmed=True)
                assert refused.value.code == ("version_unread" if answer is None else "heating_module")
                assert not [t for t, *_ in bus.published if t.startswith("weishaupt/fs3/")]
            else:
                assert (await hub.writer.async_write(SETTING, 21.0, None, confirmed=True))["result"] == "ok"
        finally:
            task.cancel()
            await asyncio.gather(task, return_exceptions=True)
    finally:
        await _close(hass, entry, patches)
