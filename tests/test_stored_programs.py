"""The hot-water and circulation programs of a room unit: beside a system manager the unit only stores them (the ones the
installation applies are the manager's); without one the unit applies them itself, and the panel does not call them
"stored only", nor leaves them out of a copy."""
from __future__ import annotations

import pytest

from custom_components.weishaupt.panel import tree
from ha_common import make_entry, setup
from test_definitions_3_0 import _close, _mqtt

STORED = {"fs1/dhw_stored", "fs1/circulation_stored", "fs2/dhw_stored", "fs2/circulation_stored", "fs3/dhw_stored",
          "fs3/circulation_stored"}


def _stored_only(hass, hub) -> dict[str, bool]:
    return {p["key"]: p["stored_only"] for d in tree(hass, hub)["devices"] for p in d["programs"]}


def _without_a_manager(fake) -> None:
    for address, circuit in (("15", "ka"), ("50", "em1")):  # both are the manager's
        fake.remove_address(address)
        fake.definitions[circuit] = "ERR: element not found"


async def test_with_a_manager(hass, fake):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    found = _stored_only(hass, entry.runtime_data)
    assert {key for key, only in found.items() if only} == STORED and found["fs1/heating1"] is False


async def test_without_a_manager(hass, fake):
    _without_a_manager(fake)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    found = _stored_only(hass, entry.runtime_data)
    assert "manager" not in entry.runtime_data.devices
    assert STORED <= set(found) and not any(found.values())


async def test_a_manager_that_does_not_answer_still_counts(hass, fake):
    """Switched off when the integration started: not among the devices that answer, still a device of the entry."""
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    del hub.devices["manager"]
    found = _stored_only(hass, hub)
    assert {key for key, only in found.items() if only} == STORED


@pytest.mark.parametrize("manager", [True, False])
async def test_over_the_bridge(hass, manager):
    circuits = ["bc1", "fs1", "broadcast", *(["ka", "em1"] if manager else [])]
    entry, _, patches = await _mqtt(hass, "4.11.0", circuits)
    try:
        found = _stored_only(hass, entry.runtime_data)
        assert found["fs1/dhw_stored"] is manager and found["fs1/circulation_stored"] is manager
    finally:
        await _close(hass, entry, patches)
