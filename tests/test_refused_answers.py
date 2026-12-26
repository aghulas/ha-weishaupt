"""An answer ebusd refuses because a value is outside the range of its definition (`ERR: argument value out of valid
range`; definitions 4.7.1 give the first answer byte of the WTC-A total counters the range 0 to 0). ebusd holds the
refusal in its cache: `read -m` repeats it, `read -f` asks the device. The last reading stays, and the device is asked
again once, not in a loop."""
from __future__ import annotations

import re

import pytest

from custom_components.weishaupt import hub as hub_module
from custom_components.weishaupt.ebusd import EbusdOutOfRange, _raise_for
from ha_common import make_entry, settled, setup, state_of

REFUSED = "ERR: argument value out of valid range"
COUNTERS = "bc1/FaultCounters6"  # its first field is the first answer byte (`guard`)
SETTING = "ka/BlockingTime"


class _Cache:
    """ebusd's cache in front of the simulated device: an answer, refused or not, is repeated for any age but 0."""

    def __init__(self, fake) -> None:
        self.held: dict[str, str] = {}
        self.fake, self.command = fake, ""
        self.asked: list[str] = []  # the keys asked of the device
        self._answer = fake.answer
        fake.answer = self.answer

    def answer(self, command: str) -> str:
        found = re.match(r"^read (-m (\d+)|-f) -c (\S+) (\S+)$", command)
        if not found:
            return self._answer(command)
        key = f"{found[3]}/{found[4]}"
        if found[1] == "-f" or found[2] == "0" or key not in self.held:
            self.asked.append(key)
            self.held[key] = self._answer(command)
        return self.held[key]


def _reads(fake, key: str) -> list[str]:
    circuit, name = key.split("/")
    return [text.split(" -c ")[0] for _, text in fake.reads_of() if text.endswith(f"-c {circuit} {name}")]


def _due_in(hub, key: str) -> float:
    return hub._due[key] - hub_module.time.monotonic()


@pytest.fixture
async def running(hass, fake, entity_registry_enabled_by_default):
    cache = _Cache(fake)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    fake.commands.clear()
    cache.asked.clear()
    return entry, entry.runtime_data, cache


def _read(hub, key: str):
    return hub._read(hub.model.messages[key])


def test_the_error_has_its_class():
    with pytest.raises(EbusdOutOfRange, match="out of valid range"):
        _raise_for(REFUSED, "read")


@pytest.mark.parametrize("wrong", [REFUSED, "5;0;0;0;0;0", "-;0;0;0;0;0"])
async def test_a_wrong_first_byte_keeps_the_value_and_is_asked_again(hass, fake, running, wrong):
    """Refused by ebusd, or read with another first byte: the same thing."""
    entry, hub, cache = running
    good = fake.reads[COUNTERS]
    before = hub.readings[COUNTERS]
    cache.held[COUNTERS] = wrong
    await _read(hub, COUNTERS)
    assert hub.readings[COUNTERS] is before and COUNTERS not in hub._failures and hub.statistics.failed == 0
    assert hub.statistics.invalid_by_message == {COUNTERS: 1} and hub.available
    assert 0 < _due_in(hub, COUNTERS) <= hub_module.RETRY_INTERVAL
    fake.reads[COUNTERS] = good.rsplit(";", 1)[0] + ";42"
    await _read(hub, COUNTERS)  # ebusd would repeat the wrong answer
    assert _reads(fake, COUNTERS) == ["read -m 3600", "read -f"]
    assert hub.reading(COUNTERS)[-1] == "42" and _due_in(hub, COUNTERS) > hub_module.RETRY_INTERVAL
    await _read(hub, COUNTERS)
    assert _reads(fake, COUNTERS)[-1] == "read -m 3600"


async def test_a_device_that_stays_wrong_is_not_asked_in_a_loop(hass, fake, running):
    entry, hub, cache = running
    before = hub.reading(COUNTERS)
    fake.reads[COUNTERS] = cache.held[COUNTERS] = REFUSED
    waits = []
    for _ in range(6):
        await _read(hub, COUNTERS)
        waits.append(_due_in(hub, COUNTERS) > hub_module.RETRY_INTERVAL)
    # one forced read per interval, whatever comes of it
    assert _reads(fake, COUNTERS) == ["read -m 3600", "read -f"] * 3 and waits == [False, True] * 3
    assert cache.asked == [COUNTERS] * 3
    assert hub.reading(COUNTERS) == before and hub.statistics.failed == 0


async def test_a_device_that_no_longer_answers_is_a_loss(hass, fake, running):
    """The forced read times out while ebusd still holds the refusal: the failures count, and the value goes."""
    entry, hub, cache = running
    fake.reads[COUNTERS] = "ERR: read timeout"
    for _ in range(hub_module.FAILURES_BEFORE_UNKNOWN):
        assert hub.reading(COUNTERS) is not None
        cache.held[COUNTERS] = REFUSED
        await _read(hub, COUNTERS)
        await _read(hub, COUNTERS)
    assert hub.reading(COUNTERS) is None
    assert state_of(hass, entry, f"{COUNTERS}/code22").state == "unknown"


async def test_a_setting_refused_is_asked_again_once_and_then_lost(hass, fake, running):
    """Without a first byte to tell a wrong answer from a value ebusd does not take, a refusal is a failure as before;
    it is asked of the device once, not repeated from the cache for the six hours of a setting."""
    entry, hub, cache = running
    good = fake.reads[SETTING]
    cache.held[SETTING] = REFUSED
    await _read(hub, SETTING)
    assert hub._failures[SETTING] == 1 and hub.reading(SETTING) is not None
    await _read(hub, SETTING)
    assert [r.split()[1] for r in _reads(fake, SETTING)] == ["-m", "-f"] and SETTING not in hub._failures
    assert hub.reading(SETTING) == (good,)
    fake.commands.clear()
    fake.reads[SETTING] = cache.held[SETTING] = REFUSED
    for _ in range(6):
        await _read(hub, SETTING)
    assert [r.split()[1] for r in _reads(fake, SETTING)] == ["-m", "-f", "-m", "-m", "-m", "-m"]
    assert hub.reading(SETTING) is None


async def test_counters_only_the_panel_asks_for(hass, fake, monkeypatch):
    """No entity listens: the read on demand is put back for its forced read, once."""
    monkeypatch.setattr(hub_module, "RETRY_INTERVAL", 0.05)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert COUNTERS in hub.usable
    hub._listeners.pop(COUNTERS, None)
    good, fake.reads[COUNTERS] = fake.reads[COUNTERS], REFUSED
    fake.commands.clear()
    message = hub.model.messages[COUNTERS]
    hub._once.add(COUNTERS)
    await hub._read(message)
    assert COUNTERS in hub._once
    fake.reads[COUNTERS] = good
    await hub._read(message)
    assert COUNTERS not in hub._once and hub.reading(COUNTERS) == tuple(good.split(";"))
    fake.reads[COUNTERS] = REFUSED
    hub._once.add(COUNTERS)
    for _ in range(2):
        await hub._read(message)
    assert COUNTERS not in hub._once
