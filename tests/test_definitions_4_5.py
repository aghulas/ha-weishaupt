"""Definitions 4.5.0: heating circuit 4 (`fs4`, address 1c, read only). A heating module WCM-EM answers there too, with
11 values only: its file holds back the room unit's lines, which the metadata does not say (MODULE_ANSWERS). The
collector power of the WRSol 2.40 became public (test_ha_subset_files.py).

The answers are those of ebusd on the simulated bus of the workbench (data/ebusd-circuit-4.json)."""
from __future__ import annotations

import json
from pathlib import Path

import pytest
from homeassistant.helpers import device_registry as dr, entity_registry as er, issue_registry as ir

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.model import MODULE_ANSWERS, Model, is_module
from defs31 import release_of
from ha_common import make_entry, settled, setup
from test_definitions_3_0 import _close, _mqtt

ANSWERS = json.loads((Path(__file__).parent / "data" / "ebusd-circuit-4.json").read_text(encoding="utf-8"))


def _names(kind: str) -> set[str]:
    return {line.split(",")[2] for line in ANSWERS[kind]["find"].splitlines() if line.startswith(("r", "u"))}


def _at_1c(fake, kind: str) -> None:
    fake.info += "\n" + ANSWERS[kind]["info"]
    fake.definitions["fs4"] = ANSWERS[kind]["find"]
    fake.write_definitions["fs4"] = ""
    fake._synthesize()


def _fs4_entities(hass, entry) -> set[str]:
    prefix = f"{entry.entry_id}_"
    return {item.unique_id.removeprefix(prefix).split("/")[1]
            for item in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
            if item.unique_id.startswith(f"{prefix}fs4/") and "/group/" not in item.unique_id}


def test_the_release():
    model = Model.load()
    assert release_of(model.version) == "4.11.0"
    public = {m.name for m in model.messages.values() if m.circuit == "fs4" and not m.experimental}
    assert len(public) == 168 and _names("room_unit") == public
    assert _names("module") == MODULE_ANSWERS["fs4"] and len(MODULE_ANSWERS["fs4"]) == 11
    assert not [m for m in model.messages.values() if m.circuit == "fs4" and m.writable]
    assert is_module("fs4", _names("module")) and not is_module("fs4", public)
    assert not is_module("fs4", []) and not is_module("fs1", _names("module"))


async def test_a_heating_module_at_1c(hass, fake):
    _at_1c(fake, "module")
    entry = make_entry(hass, fake, writes_enabled=True)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert "room4" in hub.devices and hub.module_circuits == {"fs4"}
    assert hub.mismatches == [] and not ir.async_get(hass).issues
    assert _fs4_entities(hass, entry) <= MODULE_ANSWERS["fs4"] and _fs4_entities(hass, entry)
    devices = dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
    (device,) = [d for d in devices if (DOMAIN, f"{entry.entry_id}_room4") in d.identifiers]
    assert "WCM-EM" in device.model
    await settled(hass, entry)
    asked = {c.split()[-1] for _, c in fake.reads_of() if " fs4 " in c}
    assert asked <= MODULE_ANSWERS["fs4"] and asked


async def test_a_room_unit_at_1c(hass, fake, entity_registry_enabled_by_default):
    _at_1c(fake, "room_unit")
    entry = make_entry(hass, fake, writes_enabled=True)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert "room4" in hub.devices and hub.module_circuits == set()
    assert hub.mismatches == [] and not ir.async_get(hass).issues
    assert len(_fs4_entities(hass, entry)) > 40
    assert not [k for k in hub.writer.specs if k.startswith("fs4/")]


@pytest.mark.parametrize("module", [True, False])
async def test_through_the_bridge(hass, module, entity_registry_enabled_by_default):
    """The bridge 0.6.2 says in `bridge/info` which circuits are modules."""
    entry, bus, patches = await _mqtt(hass, "4.5.0", ["fs4", "ka", "broadcast"],
                                      {"module_circuits": ["fs4"]} if module else None)
    try:
        assert "room4" in entry.runtime_data.devices
        found = _fs4_entities(hass, entry)
        assert found <= MODULE_ANSWERS["fs4"] if module else len(found) > 40
        assert found
        assert not ir.async_get(hass).issues
    finally:
        await _close(hass, entry, patches)
