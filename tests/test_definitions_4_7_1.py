"""Definitions 4.7.1: six readings of the WTC-A automat 03.15 (`ga315`) are no longer hypotheses. `TotalCounters` is one
of them, with a range on its first answer byte: ebusd refuses a wrong answer of the automat, repeats the refusal from its
cache, and only `read -f` asks the automat again. The signed registers are in test_signed_types.py, the fault lists by
type of boiler in test_fault_codes.py and test_ha_fault_codes.py, the rule for refused answers in
test_refused_answers.py; here the message itself, with the telegrams of the release."""
from __future__ import annotations

import json
import time

import pytest
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt import hub as hub_module
from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.model import Model
from defs31 import DATA, gas_boiler_a_at_08, metadata_3_1, release_of
from defs471 import signed_keys
from ha_common import make_entry, settled, setup, state_of
from test_refused_answers import _Cache

COUNTERS = "ga315/TotalCounters"
CIRCUITS = ("ga315", "ga315_2", "ga315_3", "ga315_4", "ga315_5")
FIELDS = ("operatinghours", "burnerhours", "burnerstarts")
SECOND_PATHS = {"ga315/AutomatSupplyTemp", "ga315/AutomatDHWTemp", "ga315/AutomatOutsideTemp"}
# where the status broadcast is the manager's, the three temperatures are public too
PUBLIC = {f"{c}/{n}" for c in CIRCUITS for n in ("AutomatFlueGasTemp", "AutomatIonisation", "TotalCounters")} | {
    f"{c}/{n}" for c in CIRCUITS[1:] for n in ("AutomatSupplyTemp", "AutomatDHWTemp", "AutomatOutsideTemp")}
READINGS = [r for r in json.loads((DATA / "fixtures.json").read_text(encoding="utf-8"))["readings"]
            if (r["circuit"], r["message"]) == ("ga315", "TotalCounters")]
(REFUSED,) = [r["error"] for r in READINGS if r.get("case") == "refused"]
LATER, EARLIER = [r["text"] for r in READINGS if "text" in r]  # two reads of one automat, a start between them


def test_the_release():
    model, data = Model.load(), metadata_3_1()
    assert release_of(model.version) == "5.0.0" and model.commit == "987b381c"
    assert len(PUBLIC) == 27 and PUBLIC <= set(model.messages) and not PUBLIC & set(model.hypotheses)
    assert not any(model.messages[key].writable for key in PUBLIC)
    assert SECOND_PATHS <= set(data["alternates"]) and not SECOND_PATHS & set(model.messages)
    # the counters are enabled, as those of the other automats; the diagnostic readings are created disabled
    enabled = {e.key for e in model.value_entities if e.message.key in PUBLIC and e.enabled_default}
    assert enabled == {f"{c}/TotalCounters/{f}" for c in CIRCUITS for f in FIELDS}
    for circuit in CIRCUITS:
        guard = model.messages[f"{circuit}/TotalCounters"].guard
        assert (guard.name, guard.minimum, guard.maximum) == ("firstbyte", 0, 0)
    # what defs471.py names as signed from 4.7.1 is so in the release
    assert {model.messages[key].fields[0].type for key in signed_keys()} == {"SIN"}


def _automat_0315(fake) -> None:
    """A single WTC-A of software 03.15 at 08, and what it answered."""
    for address in ("15", "18", "35", "50", "51", "52", "75", "f5"):
        fake.remove_address(address)
    gas_boiler_a_at_08(fake, "ga315")
    fake.reads[COUNTERS] = EARLIER
    fake.reads["ga315/Counters"] = "0;166;336"  # 4.11.0: read too, not what these tests look at


async def _start(hass, fake):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    assert COUNTERS in entry.runtime_data.usable and not ir.async_get(hass).issues
    return entry, entry.runtime_data


def _shown(hass, entry) -> list[str]:
    return [state_of(hass, entry, f"{COUNTERS}/{name}").state for name in FIELDS]


def _asked(fake) -> list[str]:
    return [text.split(" -c ")[0] for _, text in fake.reads_of() if text.endswith("-c ga315 TotalCounters")]


async def test_a_refused_answer_keeps_the_counters_and_is_asked_again(hass, fake):
    """The wrong answer of the fixtures, refused by ebusd: no counter changes, and the next read goes to the automat."""
    _automat_0315(fake)
    cache = _Cache(fake)
    entry, hub = await _start(hass, fake)
    assert _shown(hass, entry) == ["161786", "36547", "561441"]
    message = hub.model.messages[COUNTERS]
    fake.commands.clear()
    cache.asked.clear()
    cache.held[COUNTERS] = REFUSED
    await hub._read(message)
    await hass.async_block_till_done()
    assert _shown(hass, entry) == ["161786", "36547", "561441"] and hub.statistics.failed == 0
    assert hub.statistics.invalid_by_message == {COUNTERS: 1} and cache.asked == []
    assert 0 < hub._due[COUNTERS] - time.monotonic() <= hub_module.RETRY_INTERVAL
    fake.reads[COUNTERS] = LATER
    await hub._read(message)
    await hass.async_block_till_done()
    assert _asked(fake)[-1] == "read -f" and cache.asked == [COUNTERS]
    assert _shown(hass, entry) == ["161787", "36547", "561442"]
    assert hub._due[COUNTERS] - time.monotonic() > hub_module.RETRY_INTERVAL


@pytest.mark.parametrize("wrong", [REFUSED, "-;161786;4129;5914399"])
async def test_a_wrong_answer_at_the_start_gives_no_counter(hass, fake, monkeypatch, wrong):
    """Nothing was read before: unknown, never the wrong numbers, until the forced read. ebusd prints a first byte ff
    as `-` and does not refuse it: the first byte is still checked here."""
    monkeypatch.setattr(hub_module, "RETRY_INTERVAL", 3600)
    _automat_0315(fake)
    cache = _Cache(fake)
    fake.reads[COUNTERS] = wrong
    entry, hub = await _start(hass, fake)
    assert _shown(hass, entry) == ["unknown"] * 3 and hub.available and hub.reading(COUNTERS) is None
    fake.reads[COUNTERS] = LATER  # the automat is right again; ebusd still holds the wrong answer
    assert cache.held[COUNTERS] == wrong
    await hub._read(hub.model.messages[COUNTERS])
    await hass.async_block_till_done()
    assert _asked(fake)[-1] == "read -f" and _shown(hass, entry) == ["161787", "36547", "561442"]


async def test_update_entity_asks_the_automat_past_the_refusal(hass, fake):
    """`homeassistant.update_entity` on a counter while ebusd holds a refused answer: one forced read, for all three."""
    from homeassistant.setup import async_setup_component
    assert await async_setup_component(hass, "homeassistant", {})
    _automat_0315(fake)
    cache = _Cache(fake)
    entry, hub = await _start(hass, fake)
    cache.held[COUNTERS], fake.reads[COUNTERS] = REFUSED, LATER
    fake.commands.clear()
    registry = er.async_get(hass)
    ids = [registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{COUNTERS}/{name}") for name in FIELDS]
    await hass.services.async_call("homeassistant", "update_entity", {"entity_id": ids}, blocking=True)
    assert _asked(fake) == ["read -f"] and _shown(hass, entry) == ["161787", "36547", "561442"]
