"""The reads of the WTC-A automat 03.06 (`ga306`) go to `f6`, where a system manager answers too (companion contract of
the definitions): with one on the bus, or another Kromschröder device at its address, none of them is read. The boiler
alone is read (test_definitions_4_0.py). Simulated, nothing goes to a bus."""
from __future__ import annotations

import pytest
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt.model import Model
from ha_common import make_entry, settled, setup
from test_definitions_3_0 import _close, _mqtt
from test_definitions_4_0 import GA306_FIND, GA306_INFO


def _automat_0306(fake) -> None:
    fake.info = "\n".join(GA306_INFO if line.startswith("address 08:") else line for line in fake.info.splitlines())
    fake.definitions["bc1"] = "ERR: element not found"
    fake.definitions["ga306"] = GA306_FIND


def _read(fake) -> list[str]:
    return [c for _, c in fake.commands if c.startswith("read") and "-c ga306" in c]


@pytest.mark.parametrize("with_manager", ["ka", "another"])
async def test_not_read_with_another_device_there(hass, fake, with_manager, entity_registry_enabled_by_default):
    _automat_0306(fake)
    if with_manager == "another":  # a Kromschröder device at 15 ebusd has no file for
        for address in ("18", "35", "50", "51", "52", "75", "f5"):
            fake.remove_address(address)
        fake.definitions["ka"] = fake.definitions["em1"] = "ERR: element not found"
        fake.info = "\n".join(line.split(", loaded")[0] if line.startswith("address 15:") else line
                              for line in fake.info.splitlines())
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert "ga306" in hub.circuits and ("ka" in hub.circuits) == (with_manager == "ka")
    assert not [key for key in hub.usable if key.startswith("ga306/")] and _read(fake) == []
    assert not [e for e in hass.states.async_all() if "ga306" in str(e.attributes)]
    assert hub.mismatches == [] and not [i for i in ir.async_get(hass).issues if "definitions_mismatch" in i[1]]


@pytest.mark.parametrize(("circuits", "read"), [(["ga306", "broadcast"], True), (["ga306", "ka", "broadcast"], False)])
async def test_over_the_bridge(hass, circuits, read, entity_registry_enabled_by_default):
    entry, bus, patches = await _mqtt(hass, "4.10.0", circuits)
    try:
        hub = entry.runtime_data
        assert bool([key for key in hub.usable if key.startswith("ga306/")]) is read
        bus.emit("weishaupt/ga306/state", {"TotalBurnerStarts": {"firstbyte": 0, "value": 263090}})
        await hass.async_block_till_done()
        assert bool([s for s in hass.states.async_all() if s.state.startswith("263090")]) is read
    finally:
        await _close(hass, entry, patches)


def test_what_is_left_out():
    model = Model.load()
    own = {key for key, m in model.messages.items() if m.circuit == "ga306"}
    assert model.not_for_the_boiler({"ga306"}, False) == set() and len(own) == 9
    assert model.not_for_the_boiler({"ga306"}, True) == model.not_for_the_boiler({"ga306", "ka"}, False) == own
    assert model.not_for_the_boiler({"ga315", "ka"}, True) == set()
