"""Definitions 4.3.0: InstallerParameters6 to 9 of the gas boilers (read-only settings) and eight more values in two
messages of the automat 03.06 (test_definitions_4_0.py). ebusd holds `InstallerParameters9` under a condition on a value
of the boiler: it lists and reads it only while `InstallerParameters8` gives no flue gas damper. The boilers of the
recording have one."""
from __future__ import annotations

import pytest
from homeassistant.helpers import entity_registry as er, issue_registry as ir

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.hub import RETRY_INTERVAL
from custom_components.weishaupt.model import CONDITIONAL, Model
from defs31 import release_of
from defs471 import GB_KEYS
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_0 import _close, _mqtt

NAMES = tuple(f"InstallerParameters{n}" for n in range(6, 10))
ADDED = frozenset(f"bc{b}/{name}" for b in range(1, 5) for name in NAMES)
HERE = frozenset(key for key in ADDED if key[:3] in ("bc1", "bc2"))
KEY = "bc1/InstallerParameters9"
VALUE = f"{KEY}/functionh1"


def _line(circuit: str, address: str) -> str:
    """The message as ebusd lists it once the condition holds: the fields of the metadata."""
    fields = "".join(
        f",{f.name},s,{f.type},{';'.join(f'{k}={v}' for k, v in f.values.items()) if f.values else ''},{f.unit or ''},"
        for f in Model.load().messages[f"{circuit}/InstallerParameters9"].fields)
    return f"r,{circuit},InstallerParameters9,,,{address},5000,f31247{fields}"


BOILER_5 = "bc5/InstallerParameters9"  # definitions 4.7.0


def test_the_release():
    model = Model.load()
    assert release_of(model.version) == "5.0.0" and ADDED <= set(model.messages) and set(CONDITIONAL) - {BOILER_5} - GB_KEYS <= ADDED
    entities = [e for e in model.value_entities if e.message.key in ADDED]
    assert {e.message.key for e in entities} == ADDED and len(entities) == 4 * 14
    assert not any(e.enabled_default for e in entities)
    assert not any(model.messages[key].writable for key in ADDED)


async def test_a_message_ebusd_does_not_offer_is_no_mismatch(hass, fake, entity_registry_enabled_by_default):
    """With a flue gas damper: no repair, no failure counted, an entity without a value."""
    assert "InstallerParameters9" not in fake.definitions["bc1"] and "InstallerParameters8" in fake.definitions["bc1"]
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert hub.mismatches == [] and HERE <= hub.usable and not ir.async_get(hass).issues
    assert hub.statistics.failed == 0
    assert state_of(hass, entry, VALUE).state in ("unknown", "unavailable")
    assert state_of(hass, entry, "bc1/InstallerParameters8/fluegasdamper", "binary_sensor").state == "on"


async def test_the_value_comes_and_goes_with_the_offer_of_ebusd(hass, fake, entity_registry_enabled_by_default):
    """Without a damper ebusd offers it some seconds after its start: the value appears without a reload, and goes when
    ebusd stops offering it."""
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    message = hub.model.messages[KEY]
    before = fake.definitions["bc1"]
    fake.definitions["bc1"] += "\n" + _line("bc1", "08")
    fake.reads[KEY] = ";".join(f.values[min(f.values, key=int)] if f.values else "0" for f in message.fields)
    await hub._read(message)
    await hass.async_block_till_done()
    assert state_of(hass, entry, VALUE).state not in ("unknown", "unavailable")
    fake.definitions["bc1"] = before
    await hub._read(message)
    await hass.async_block_till_done()
    assert state_of(hass, entry, VALUE).state in ("unknown", "unavailable")
    assert hub.statistics.failed == 0 and RETRY_INTERVAL > 0


async def test_listed_with_another_definition_it_differs(hass, fake):
    fake.definitions["bc1"] += "\n" + _line("bc1", "08").replace("BI0:4", "UCH")
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    assert [(m.key, m.reason) for m in entry.runtime_data.mismatches] == [(KEY, "differs")]


async def test_an_ebusd_still_on_4_2_is_named_in_a_repair(hass, fake):
    """All are named, the conditional one too: the message its condition tests is missing."""
    for key in HERE - set(CONDITIONAL):
        fake.remove_message(key)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert {m.key for m in hub.mismatches} == HERE | (GB_KEYS & set(CONDITIONAL)) and {m.reason for m in hub.mismatches} == {"missing"}
    issue = ir.async_get(hass).async_get_issue(DOMAIN, f"definitions_mismatch_{entry.entry_id}")
    assert issue is not None and issue.severity is ir.IssueSeverity.WARNING


@pytest.mark.parametrize("version", ["4.2.0", "4.3.0", "4.4.0"])
async def test_through_the_bridge(hass, version):
    """The bridge publishes what it reads: no value for the rest, no repair, whatever the release."""
    entry, bus, patches = await _mqtt(hass, version, ["bc1", "ka", "broadcast"])
    try:
        bus.emit("weishaupt/bc1/state", {"SupplyTemp": 40.0})
        await hass.async_block_till_done()
        registry = er.async_get(hass)
        assert registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{VALUE}") is not None
        assert not ir.async_get(hass).issues
    finally:
        await _close(hass, entry, patches)
