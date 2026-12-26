"""`homeassistant.update_entity` on the entities of the integration, with ebusd: the device is asked, not ebusd's cache,
before anything else that is due and at the pace of every other request; the action returns once the value is there."""
from __future__ import annotations

import asyncio
import re
import time

import pytest
from homeassistant.helpers import entity as ha_entity, entity_registry as er

from custom_components.weishaupt import hub as hub_module
from custom_components.weishaupt.const import DOMAIN, REFRESH_WAIT, RETRY_INTERVAL, SETTING_INTERVAL
from ha_common import make_entry, paced, settled, setup, slots_of, wait_until
from test_ha_writes import log  # noqa: F401 (fixture)

SETTING = "fs1/RoomNormalTemp"


def entity_id(hass, entry, key: str, platform: str = "sensor") -> str:
    found = er.async_get(hass).async_get_entity_id(platform, DOMAIN, f"{entry.entry_id}_{key}")
    assert found is not None, key
    return found


async def update(hass, *entity_ids: str) -> None:
    await hass.services.async_call("homeassistant", "update_entity", {"entity_id": list(entity_ids)}, blocking=True)


def reads(fake) -> list[str]:
    return [text for _, text in fake.reads_of()]


def forced(fake) -> list[str]:
    """The keys asked of the device whatever ebusd holds."""
    return [f"{m[1]}/{m[2]}" for text in reads(fake) if (m := re.match(r"read -f -c (\S+) (\S+)$", text))]


def due_in(hub, key: str) -> float:
    return hub._due[key] - time.monotonic()


@pytest.fixture
async def running(hass, fake, log, entity_registry_enabled_by_default):  # noqa: F811
    """Every entity enabled, writes enabled and switched on, the first pass done."""
    from homeassistant.setup import async_setup_component
    assert await async_setup_component(hass, "homeassistant", {})
    entry = make_entry(hass, fake, writes_enabled=True, telegram_db=log)
    await setup(hass, entry)
    await settled(hass, entry)
    await hass.services.async_call("switch", "turn_on", {"entity_id": entity_id(hass, entry, "writes", "switch")},
                                   blocking=True)
    fake.commands.clear()
    return entry


def hold(fake, seconds: float) -> None:
    """Every answer takes this long."""
    fake._delay = lambda command: seconds


async def test_nothing_is_read_twice_at_startup(hass, fake, log, entity_registry_enabled_by_default):  # noqa: F811
    entry = make_entry(hass, fake, writes_enabled=True, telegram_db=log)
    await setup(hass, entry)
    await settled(hass, entry)
    asked = [text.split(" -c ")[1] for text in reads(fake)]
    assert len(asked) == len(set(asked)) and forced(fake) == []
    entities = [e for p in ha_entity_platforms(hass) for e in p.entities.values()]
    assert entities and not any(e.should_poll for e in entities)


def ha_entity_platforms(hass):
    from homeassistant.helpers.entity_platform import async_get_platforms
    return async_get_platforms(hass, DOMAIN)


@pytest.mark.parametrize("platform", ["sensor", "number"])
async def test_a_change_at_the_device_is_shown_when_the_action_returns(hass, fake, running, platform):
    hub, entity = running.runtime_data, entity_id(hass, running, f"{SETTING}/value", platform)
    before = hass.states.get(entity).state
    fake.reads[SETTING] = "19.5"
    await update(hass, entity)
    assert before != "19.5" and float(hass.states.get(entity).state) == 19.5
    assert reads(fake) == ["read -f -c fs1 RoomNormalTemp"] and fake.writes == []
    assert SETTING_INTERVAL - 5 < due_in(hub, SETTING) <= SETTING_INTERVAL


async def test_a_value_that_did_not_change_is_a_new_reading(hass, fake, running):
    hub, entity = running.runtime_data, entity_id(hass, running, f"{SETTING}/value")
    hub.readings[SETTING].when -= 3600
    hub._due[SETTING] = time.monotonic() + 60
    old, state = hub.readings[SETTING], hass.states.get(entity)
    reported = state.last_reported
    await update(hass, entity)
    assert hub.readings[SETTING].values == old.values and hub.readings[SETTING].when > old.when + 3599
    assert due_in(hub, SETTING) > SETTING_INTERVAL - 5
    assert hass.states.get(entity).last_reported > reported and hass.states.get(entity).last_changed == state.last_changed


async def test_one_message_is_read_once_for_all_its_entities(hass, fake, running):
    """The sensor and the number of a setting, the fields of one message; calls made while it waits join it."""
    hub = running.runtime_data
    temperatures = [entity_id(hass, running, d.key, d.platform) for d in hub.model.value_entities
                    if d.message.key == "bc1/Temperatures" and d.platform == "sensor"]
    assert len(temperatures) > 1
    await update(hass, *temperatures, entity_id(hass, running, f"{SETTING}/value"),
                 entity_id(hass, running, f"{SETTING}/value", "number"))
    assert sorted(forced(fake)) == ["bc1/Temperatures", SETTING] and len(reads(fake)) == 2


async def test_repeated_calls_do_not_pile_up(hass, fake, running):
    """Ten calls while a request is on its way: one more, since that answer may be from before the calls."""
    hub, message = running.runtime_data, (SETTING,)
    hold(fake, 0.1)
    first = asyncio.create_task(hub.async_refresh(message))
    await wait_until(lambda: len(forced(fake)) == 1)
    fake.reads[SETTING] = "18.5"
    await asyncio.gather(*(hub.async_refresh(message) for _ in range(10)))
    await first
    assert forced(fake) == [SETTING] * 2 and hub.reading(SETTING) == ("18.5",)
    assert not hub._refresh and not hub._waits


async def test_before_what_is_due_and_at_the_usual_gap(hass, fake, running):
    hub = running.runtime_data
    hub.request_gap = 0.15
    taken = slots_of(hub)
    others = ["bc1/Temperatures", "bc2/Temperatures", "ka/BlockingTime"]
    for key in others:
        hub._due[key] = 0.0
    keys = [SETTING, "em2/RoomNormalTemp", "em3/RoomNormalTemp"]
    await update(hass, *(entity_id(hass, running, f"{key}/value", "number") for key in keys))
    assert sorted(forced(fake)) == sorted(keys)
    # at most the request chosen before the call goes first
    order = [text for text in reads(fake) if "Status" not in text]
    assert sum("-m" in text for text in order[:4]) <= 1
    await wait_until(lambda: all(due_in(hub, key) > 0 for key in others))
    bus = [text for text in reads(fake)
           if not hub.model.messages["/".join(text.split(" -c ")[1].split())].passive]
    assert len(taken) >= len(bus) and paced(taken, 0.15)


async def test_during_the_first_pass(hass, fake, log, entity_registry_enabled_by_default):  # noqa: F811
    """A setting asked while the first pass runs, already read or not, does not wait for its end."""
    from homeassistant.setup import async_setup_component
    assert await async_setup_component(hass, "homeassistant", {})
    entry = make_entry(hass, fake, gap=0.02, writes_enabled=True, telegram_db=log)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert hub.first_pass_done is None
    for _ in range(2):  # the second time it was read already in this pass
        count = len(fake.commands)
        await update(hass, entity_id(hass, entry, "fs3/RoomNormalTemp/value", "number"))
        assert hub.first_pass_done is None and len(fake.commands) - count <= 3
    assert forced(fake) == ["fs3/RoomNormalTemp"] * 2


async def test_broadcast_values_are_not_requested(hass, fake, running, caplog):
    hub = running.runtime_data
    description = next(d for d in hub.model.value_entities if d.message.key == "ka/Boiler1Status")
    caplog.set_level("DEBUG", logger="custom_components.weishaupt.hub")
    caplog.clear()
    await update(hass, entity_id(hass, running, description.key, description.platform))
    assert forced(fake) == []
    said = [r for r in caplog.records if "its value comes by itself" in r.message]
    assert [r.levelname for r in said] == ["DEBUG"] and "ka/Boiler1Status" in said[0].message


async def test_entities_of_several_messages_read_them_all(hass, fake, running):
    hub, writer = running.runtime_data, running.runtime_data.writer
    program = writer.programs["fs1/heating1"]
    await update(hass, entity_id(hass, running, "fs1/heating1/monday", "text"))
    assert sorted(forced(fake)) == sorted(program.day_keys(1))
    for family, count in (("program", 21), ("fault_history", None)):
        fake.commands.clear()
        description = next(d for d in hub.model.group_entities if d.group.family == family and d.group.circuit
                           == ("fs1" if family == "program" else "bc1"))
        entity = entity_id(hass, running, description.key)
        await update(hass, entity)
        wanted = {*description.group.members, *(["bc1/FaultHistoryPointer"] if count is None else [])}
        assert wanted <= set(forced(fake)) and len(forced(fake)) == len(set(forced(fake)))
        assert count is None or len(forced(fake)) == count


async def test_the_clock_offset_asks_ebusd_only(hass, fake, running):
    await update(hass, entity_id(hass, running, "broadcast/Datetime/offset"))
    assert [text for _, text in fake.commands if not text.startswith("read -m")] == [
        "find -p -h -vvv -c broadcast Datetime"]


async def test_entities_that_show_no_reading(hass, fake, running):
    await update(hass, *(entity_id(hass, running, key, platform) for key, platform in (
        ("writes", "switch"), ("prepare_report", "button"), ("broadcast/Datetime/set", "button"))))
    assert forced(fake) == [] and fake.writes == []


async def test_the_wait_is_bounded_and_the_read_kept(hass, fake, running, monkeypatch, caplog):
    assert REFRESH_WAIT < ha_entity.SLOW_UPDATE_WARNING
    monkeypatch.setattr(hub_module, "REFRESH_WAIT", 0.1)
    hub = running.runtime_data
    hub.request_gap = 0.3
    hub._last_request = time.monotonic()
    keys = [SETTING, "em2/RoomNormalTemp"]
    for key in keys:
        fake.reads[key] = "17.5"
    started = time.monotonic()
    await update(hass, *(entity_id(hass, running, f"{key}/value", "number") for key in keys))
    assert time.monotonic() - started < 0.28 and forced(fake) == []
    await wait_until(lambda: len(forced(fake)) == 2 and not hub._refresh)
    await wait_until(lambda: all(hass.states.get(entity_id(hass, running, f"{key}/value", "number")).state == "17.5"
                                 for key in keys))
    assert "is taking over" not in caplog.text


async def test_a_device_that_does_not_answer(hass, fake, running, caplog):
    """The value stays, the action ends without an error, and the device is asked again once, not ebusd's cache."""
    hub, entity = running.runtime_data, entity_id(hass, running, f"{SETTING}/value")
    good, fake.reads[SETTING] = fake.reads[SETTING], "ERR: read timeout"
    before = hass.states.get(entity).state
    await update(hass, entity)
    assert hass.states.get(entity).state == before and hub._failures[SETTING] == 1
    assert 0 < due_in(hub, SETTING) <= RETRY_INTERVAL
    for _ in range(2):
        hub._due[SETTING] = 0.0
        hub._wake.set()
        await wait_until(lambda: due_in(hub, SETTING) > 0)
    assert [text.split(" -c ")[0] for text in reads(fake)] == ["read -f", "read -f", "read -m 21600"]
    fake.reads[SETTING] = good
    await update(hass, entity)
    assert hass.states.get(entity).state == before and SETTING not in hub._failures
    assert not [r for r in caplog.records if r.levelname in ("WARNING", "ERROR") and "weishaupt" in r.name]


async def test_repeated_calls_during_a_disturbance_do_not_drop_the_value(hass, fake, running):
    """Failures within a minute of each other count as one; a minute apart they count as those of the reader."""
    hub, entity = running.runtime_data, entity_id(hass, running, f"{SETTING}/value")
    fake.reads[SETTING] = "ERR: read timeout"
    before = hass.states.get(entity).state
    for _ in range(4):
        await update(hass, entity)
    assert len(forced(fake)) == 4 and hub._failures[SETTING] == 1 and hass.states.get(entity).state == before
    for count in (2, 3):
        hub._failed_at[SETTING] -= RETRY_INTERVAL
        await update(hass, entity)
        assert hub._failures[SETTING] == count
    assert hass.states.get(entity).state == "unknown"


async def test_what_waits_is_counted(hass, fake, running, monkeypatch):
    """The wait the panel announces and the diagnostics hold the messages asked by the action."""
    monkeypatch.setattr(hub_module, "REFRESH_WAIT", 0.05)
    hub = running.runtime_data
    hub.request_gap = 30
    hub._last_request = time.monotonic()
    ahead, due = hub.queue_state()["ahead"], hub.snapshot()["due_now"]
    await hub.async_refresh((SETTING, "em2/RoomNormalTemp"))
    assert hub.queue_state()["ahead"] == ahead + 2 and hub.snapshot()["due_now"] == due + 2


async def test_a_message_ebusd_does_not_have(hass, fake, running):
    hub, entity = running.runtime_data, entity_id(hass, running, f"{SETTING}/value")
    fake.remove_message(SETTING)
    await update(hass, entity)
    assert forced(fake) == [SETTING] and hub.available
    hub.usable.discard(SETTING)
    await update(hass, entity)
    assert forced(fake) == [SETTING]


async def test_without_a_signal(hass, fake, running, monkeypatch):
    """The call that meets the loss returns at once, later ones ask nothing, and what was asked is read from the device
    when the signal is back."""
    monkeypatch.setattr(hub_module, "NO_SIGNAL_PAUSE", 0.3)
    hub = running.runtime_data
    keys = [SETTING, "em2/RoomNormalTemp"]
    entities = [entity_id(hass, running, f"{key}/value", "number") for key in keys]
    fake.signal = False
    started = time.monotonic()
    await update(hass, *entities)
    assert time.monotonic() - started < 2 and not hub.available
    assert hass.states.get(entities[0]).state == "unavailable"
    count = len(fake.commands)
    await update(hass, *entities)
    assert len(fake.commands) == count and not hub._waits
    for key in keys:
        fake.reads[key] = "20.5"
    fake.signal = True
    await wait_until(lambda: [hass.states.get(e).state for e in entities] == ["20.5"] * 2)
    assert set(forced(fake)) == set(keys)


async def test_unloading_ends_the_wait(hass, fake, running, caplog):
    entity = entity_id(hass, running, f"{SETTING}/value")
    running.runtime_data.request_gap = 30
    running.runtime_data._last_request = time.monotonic()
    call = asyncio.create_task(update(hass, entity))
    await asyncio.sleep(0.05)
    assert not call.done()
    assert await hass.config_entries.async_unload(running.entry_id)
    await asyncio.wait_for(call, 1)
    assert "Update for" not in caplog.text


async def test_a_write_meanwhile(hass, fake, running):
    """The write and its read-back, with refreshes of the same setting and of others before, between and after its
    steps: the write is taken, the value shown is the one written, and no two requests are closer than the gap."""
    hub = running.runtime_data
    hub.request_gap = 0.1
    taken = slots_of(hub)
    entity = entity_id(hass, running, f"{SETTING}/value", "number")
    others = [entity_id(hass, running, f"{key}/value", "number")
              for key in ("em2/RoomNormalTemp", "em3/RoomNormalTemp", "em2/RoomSetbackTemp")]
    write = asyncio.create_task(hass.services.async_call("number", "set_value", {"entity_id": entity, "value": 21.5},
                                                         blocking=True))
    calls = []
    while not write.done():
        calls.append(asyncio.create_task(update(hass, entity, *others)))
        await asyncio.sleep(0.05)
    await write
    await asyncio.gather(*calls)
    assert len(fake.writes) == 1 and hub.writer.journal[-1]["result"] == "ok"
    assert hass.states.get(entity).state == "21.5" and hub.reading(SETTING) == ("21.5",)
    bus = [text for _, text in fake.commands if text.startswith("read -f") or text.startswith("write")]
    assert len(taken) >= len(bus) and paced(taken, 0.1)


async def test_a_write_does_not_wait_for_the_reads_asked_before(hass, fake, running):
    hub = running.runtime_data
    hub.request_gap = 0.2
    calls = [asyncio.create_task(update(hass, *(
        entity_id(hass, running, f"{key}/value", "number") for key in sorted(hub.writer.specs)
        if key in {d.message.key for d in hub.model.number_entities})))]
    await asyncio.sleep(0.05)
    started = time.monotonic()
    await hass.services.async_call("number", "set_value", {
        "entity_id": entity_id(hass, running, f"{SETTING}/value", "number"), "value": 21.5}, blocking=True)
    assert time.monotonic() - started < 3 and not calls[0].done()
    hub._release(*hub._waits)
    await asyncio.gather(*calls)
