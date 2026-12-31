"""A broker that was killed comes back with the `online` it had kept, and the bridge stays dead: the entities are unavailable
90 s later. What shows the bridge alive is a message that comes unretained; asked for when none does. The broker, the bridge
and the clock are simulated, and what arrives at a reconnection arrives in every order."""
from __future__ import annotations

import asyncio
import json
import time
from itertools import combinations, permutations
from types import SimpleNamespace
from unittest.mock import patch

import pytest
from homeassistant.components import mqtt
from homeassistant.core import HassJob
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.dispatcher import async_dispatcher_send
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.weishaupt import mqtt_bridge
from custom_components.weishaupt.const import CONF_BASE_TOPIC, CONF_TRANSPORT, DOMAIN, PASSIVE_MAX_AGE, TRANSPORT_MQTT
from ha_common import state_of
from test_mqtt import _bridge_info, _FakeMqttBus, _FakeMsg, _mqtt

ASK = "bridge/config/set"
WORD = "connection"  # what Home Assistant's MQTT integration says of its connection, beside the messages
LIMIT = 90
HELD = "ga315/Status/supplytemp"  # sent by the device itself
READ = "fs1/RoomNormalTemp/value"


class Clock:
    """The timers of the hub, on a clock that moves only when told."""

    def __init__(self) -> None:
        self.now, self.timers = 1000.0, []

    def later(self, _hass, delay, action):
        timer = (self.now + delay, len(self.timers), action.target if isinstance(action, HassJob) else action)
        self.timers.append(timer)
        return lambda: self.timers.remove(timer) if timer in self.timers else None

    async def run(self, seconds: float) -> None:
        end = self.now + seconds
        while due := [t for t in self.timers if t[0] <= end]:
            timer = min(due, key=lambda t: t[:2])
            self.timers.remove(timer)
            self.now = max(self.now, timer[0])
            timer[2](None)
            await settle()
        self.now = end


async def settle() -> None:
    for _ in range(4):
        await asyncio.sleep(0)


class Bridge:
    """What weishaupt2mqtt publishes, as (topic, payload, retained): docs/mqtt-contract.md."""

    def __init__(self, run: str, temp: float = 21.0, held: bool = True) -> None:
        self.run, self.temp, self.held = run, temp, held

    def info(self) -> tuple[str, str, bool]:
        return "bridge/info", json.dumps(_bridge_info(["ga315", "fs1", "broadcast"])
                                         | {"definitions_version": "4.11.0", "run": self.run}), True

    def start(self) -> list[tuple[str, str, bool]]:
        status = {"Status": {"status1": 1, "operatingphase": "BurnerOff", "supplytemp": 56.0}} if self.held else {}
        return [("ga315/state", json.dumps(status | {"_silent": {}, "_run": self.run}), True),
                ("fs1/state", json.dumps({"RoomNormalTemp": self.temp, "_silent": {}, "_run": self.run}), True),
                self.info(), ("bridge/state", "online", True)]

    def answer(self, command: str) -> list[tuple[str, str, bool]]:
        asked = json.loads(command)
        assert set(asked) == {"correlation_id"}  # nothing that changes or reads anything
        return [("bridge/result", json.dumps({**asked, "kind": "bridge_config", "status": "ok", "changed": {}}), False),
                self.info()]


class Broker(_FakeMqttBus):
    """With its memory, the last will of the bridges, and who is connected."""

    def __init__(self, hass, clock: Clock) -> None:
        super().__init__()
        self.hass, self.clock = hass, clock
        self.active: set[str] = set()  # the subscriptions of the present connection of Home Assistant
        self.bridges: dict[str, Bridge] = {}  # the connected ones, by base topic
        self.asked: list[float] = []  # when a question came
        self.lose = 0  # questions lost

    async def subscribe(self, hass, topic, callback_fn, qos=0):
        self.active.add(topic)
        return await super().subscribe(hass, topic, callback_fn, qos)

    async def publish(self, hass, topic, payload, qos=0, retain=False) -> None:
        assert topic.endswith(ASK) and (qos, retain) == (0, False)
        self.asked.append(self.clock.now)
        base = topic.removesuffix(f"/{ASK}")
        if self.lose:
            self.lose -= 1
        elif base in self.bridges:
            for message in self.bridges[base].answer(payload):
                self.send(message, base)

    def send(self, message: tuple[str, str, bool], base: str = "weishaupt") -> None:
        topic, payload, retained = f"{base}/{message[0]}", *message[1:]
        if retained:
            self.retained[topic] = payload
        for pattern, received in list(self.subs):
            if pattern in self.active and self._matches(pattern, topic):
                received(_FakeMsg(topic, payload))

    def start(self, bridge: Bridge, base: str = "weishaupt") -> None:
        self.bridges[base] = bridge
        for message in bridge.start():
            self.send(message, base)

    def dies(self, base: str = "weishaupt") -> None:
        """The bridge: the broker sends its last will."""
        del self.bridges[base]
        self.send(("bridge/state", "offline", True), base)

    def cut(self) -> None:
        """Home Assistant from the broker."""
        self.active.clear()
        async_dispatcher_send(self.hass, mqtt.MQTT_CONNECTION_STATE, False)

    def killed(self, memory: bool = True) -> None:
        self.bridges.clear()  # no last will: the broker is dead
        self.cut()
        if not memory:
            self.retained.clear()

    def back(self, step: str) -> None:
        """One step of a new connection of Home Assistant: the word of it, or a subscription, which gives what is kept."""
        if step == WORD:
            async_dispatcher_send(self.hass, mqtt.MQTT_CONNECTION_STATE, True)
            return
        self.active.add(step)
        for topic, payload in list(self.retained.items()):
            if self._matches(step, topic):
                for received in [cb for pattern, cb in self.subs if pattern == step]:
                    received(_FakeMsg(topic, payload, retain=True))

    def connect(self) -> None:
        for step in (WORD, *dict.fromkeys(pattern for pattern, _ in self.subs)):
            self.back(step)


STEPS = tuple(f"weishaupt/{t}" for t in ("bridge/state", "bridge/info", "+/state", "+/result"))
ORDERS = [order for steps in permutations(STEPS) for order in ((WORD, *steps), (*steps, WORD))]


@pytest.fixture
async def home(hass, entity_registry_enabled_by_default):
    """Home Assistant, a broker, and a function that sets up an entry."""
    clock = Clock()
    broker = Broker(hass, clock)
    entries = []

    async def entry_of(base: str = "weishaupt"):
        entry = MockConfigEntry(domain=DOMAIN, title=base, unique_id=f"mqtt:{base}", version=2, minor_version=3,
                                data={CONF_TRANSPORT: TRANSPORT_MQTT, CONF_BASE_TOPIC: base})
        entry.add_to_hass(hass)
        entries.append(entry)
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        return entry

    with (_mqtt(broker), patch.object(mqtt_bridge, "async_call_later", clock.later),
          patch.object(mqtt_bridge, "time", SimpleNamespace(time=time.time, monotonic=lambda: clock.now))):
        yield SimpleNamespace(clock=clock, broker=broker, entry=entry_of,
                              shown=lambda key: state_of(hass, entries[0], key).state)
        for entry in entries:
            assert await hass.config_entries.async_unload(entry.entry_id)
        assert not clock.timers  # nothing asks after the entry is gone


@pytest.mark.parametrize("alive", [True, False])
async def test_set_up_with_what_the_broker_kept(home, alive) -> None:
    home.broker.start(Bridge("1"))
    if not alive:
        home.broker.killed()
    hub = (await home.entry()).runtime_data
    assert hub.available and home.shown(READ) == "21.0"
    await home.clock.run(LIMIT - 1)
    assert hub.available and home.shown(READ) == "21.0"
    await home.clock.run(2)
    assert hub.available is alive and home.shown(READ) == ("21.0" if alive else "unavailable")
    await home.clock.run(60)
    # one question is enough for a bridge that answers; the others go on
    assert [round(t - 1000) for t in home.broker.asked] == ([2] if alive else [2, 7, 17, 37, 67, 97, 127])


async def test_the_bridge_stays_dead_behind_a_broker_with_its_memory(home) -> None:
    """In every order: 90 s at most, whatever comes of the memory. Then the bridge starts, and nothing is lost."""
    broker, clock = home.broker, home.clock
    broker.start(Bridge("1"))
    hub = (await home.entry()).runtime_data
    await clock.run(5)
    for order in ORDERS:
        broker.killed()
        assert not hub.available
        await clock.run(10)
        for step in order:
            broker.back(step)
        assert hub.available and home.shown(READ) == "21.0", order
        await clock.run(LIMIT - 1)
        assert hub.available, order
        await clock.run(2)
        assert not hub.available and home.shown(READ) == home.shown(HELD) == "unavailable", order
        broker.start(Bridge("1"))
        assert hub.available and home.shown(READ) == "21.0" and home.shown(HELD) == "56.0", order
        await clock.run(PASSIVE_MAX_AGE + 1)
        assert hub.available and home.shown(HELD) == "56.0", order


@pytest.mark.parametrize("memory", [True, False])
@pytest.mark.parametrize("run", ["1", "2"])
async def test_the_bridge_comes_back_before_during_or_after_home_assistant(home, memory, run) -> None:
    """The broker was killed; the bridge lives (run 1) or was started again (run 2). In every order of what Home Assistant
    gets and of what the bridge publishes, the entities are there with the values of the bridge, and stay."""
    broker, clock = home.broker, home.clock
    broker.start(Bridge("1"))
    hub = (await home.entry()).runtime_data
    count = 0
    for order in ORDERS:
        for places in combinations(range(len(order) + 4), 4):
            count += 1
            if count % 7:  # one in seven, others in each order: seconds instead of a minute
                continue
            broker.killed(memory)
            await clock.run(5)
            bridge, steps = Bridge(run, temp=15 + count % 10), iter(order)
            broker.bridges["weishaupt"] = bridge
            messages = iter(bridge.start())
            for place in range(len(order) + 4):
                if place in places:
                    broker.send(next(messages))
                else:
                    broker.back(next(steps))
            told = (order, places)
            assert hub.available, told
            await clock.run(8)  # two questions: the first may come too early for `+/result`
            assert hub._alive and not hub._doubt_timer and not hub._ask_timer, told
            await clock.run(PASSIVE_MAX_AGE + LIMIT)
            assert hub.available and home.shown(HELD) == "56.0", told
            assert float(home.shown(READ)) == bridge.temp, told


async def test_what_the_last_will_says_wins(home) -> None:
    """The bridge ended while the broker lived: unavailable at once, whether Home Assistant was there or not, and the bridge
    is not asked. A bridge that says itself `offline` (no ebusd, no bus) and answers is not available either."""
    broker, clock = home.broker, home.clock
    broker.start(Bridge("1"))
    hub = (await home.entry()).runtime_data
    await clock.run(5)
    asked = len(broker.asked)
    broker.send(("bridge/state", "offline", True))
    broker.send(Bridge("1").info())
    assert not hub.available
    broker.send(("bridge/state", "online", True))
    assert hub.available
    broker.dies()
    assert not hub.available
    for order in ORDERS:
        broker.cut()
        for step in order:
            broker.back(step)
        assert not hub.available, order
    await clock.run(2 * LIMIT)
    assert not hub.available and len(broker.asked) == asked


async def test_without_the_memory_nothing_is_shown(home) -> None:
    home.broker.start(Bridge("1"))
    hub = (await home.entry()).runtime_data
    home.broker.killed(memory=False)
    home.broker.connect()
    await home.clock.run(2 * LIMIT)
    assert not hub.available and not home.broker.asked


async def test_a_broker_that_comes_and_goes_does_not_start_the_limit_again(home) -> None:
    broker, clock = home.broker, home.clock
    broker.start(Bridge("1"))
    hub = (await home.entry()).runtime_data
    await clock.run(5)
    broker.killed()
    cut = clock.now
    await clock.run(10)
    back = clock.now
    for _ in range(6):  # connected for 25 s of each half minute
        broker.connect()
        assert hub.available is (clock.now - back < LIMIT)
        await clock.run(25)
        broker.cut()
        await clock.run(5)
    broker.connect()
    assert not hub.available
    # the 15 minutes of a device not heard again count from the first cut, not from the way back, a later cut or the limit
    broker.start(Bridge("2", held=False))
    assert hub.available and home.shown(HELD) == "56.0"
    await clock.run(cut + PASSIVE_MAX_AGE - clock.now - 1)
    assert home.shown(HELD) == "56.0"
    await clock.run(2)
    assert home.shown(HELD) == "unknown" and home.shown(READ) == "21.0"


async def test_questions_that_are_lost_are_asked_again(home) -> None:
    broker, clock = home.broker, home.clock
    broker.start(Bridge("1"))
    broker.lose = 5
    hub = (await home.entry()).runtime_data
    await clock.run(LIMIT + 1)  # all five lost: a bridge that is busy, for example
    assert not hub.available and len(broker.asked) == 5
    await clock.run(10)
    assert hub.available and home.shown(READ) == "21.0" and len(broker.asked) == 6
    await clock.run(2 * LIMIT)
    assert hub.available and len(broker.asked) == 6
    with patch.object(mqtt_bridge.mqtt, "async_publish", side_effect=HomeAssistantError("not sent")):
        broker.cut()
        broker.connect()
        await clock.run(3)
    await clock.run(5)
    assert hub._alive


@pytest.mark.parametrize("message", [
    Bridge("1").info(), Bridge("1").start()[1], ("bridge/state", "online", True), ("bridge/metadata", "{}", True),
    ("fs1/program/heating1", "{}", True), ("ga315/faults", "{}", True), ("fs1/result", "{}", False)])
async def test_any_message_of_the_bridge_spares_the_question(home, message) -> None:
    broker, clock = home.broker, home.clock
    broker.start(Bridge("1"))
    hub = (await home.entry()).runtime_data
    broker.lose = 100
    broker.send(("fs1/state", "", False))  # a client cleared the topic: not the bridge
    assert not hub._alive
    await clock.run(1)
    broker.send(message)
    await clock.run(2 * LIMIT)
    assert hub.available and not broker.asked


@pytest.mark.parametrize("step", ["_restore_kept_state", "_async_finish_entry_setup"])
async def test_an_entry_that_could_not_be_set_up_asks_nothing(hass, home, step) -> None:
    """Behind a kept `online` of a dead bridge, where the questions would go on without end."""
    home.broker.start(Bridge("1"))
    home.broker.killed()
    subscribed = len(home.broker.subs)
    with patch(f"custom_components.weishaupt.{step}", side_effect=RuntimeError("not expected")):
        with pytest.raises(AssertionError):
            await home.entry()
    await home.clock.run(300)
    assert not home.broker.asked and not home.clock.timers and len(home.broker.subs) == subscribed
    assert await hass.config_entries.async_reload(hass.config_entries.async_entries(DOMAIN)[0].entry_id)


async def test_each_bridge_answers_for_itself(home) -> None:
    broker, clock = home.broker, home.clock
    broker.start(Bridge("1"))
    broker.start(Bridge("2"), "second")
    first, second = (await home.entry()).runtime_data, (await home.entry("second")).runtime_data
    broker.killed()
    broker.connect()
    broker.start(Bridge("2"), "second")
    await clock.run(LIMIT + 1)
    assert not first.available and second.available
