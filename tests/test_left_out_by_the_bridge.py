"""What the bridge says it does not read (`mismatched_messages` in `bridge/info`, after bridge 0.6.9): its ebusd has these
messages with other fields than its metadata. They are named in a repair and in the panel, have no value and are not
written; their entities stay, and all of it goes without a reload once the bridge reads them again."""
from __future__ import annotations

import json
from pathlib import Path

import pytest
from homeassistant.const import STATE_UNKNOWN
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.panel import tree
from ha_common import state_of
from test_definitions_3_0 import _close, _mqtt
from test_definitions_5 import V4, _announce, _issue

HC = {"HcMode": {"supplyhctemp": 38.8, "pump": "on"}}
CIRCUITS = ["bc1", "ka", "em1", "em2", "fs1", "broadcast"]


async def test_what_the_bridge_leaves_out_is_named_and_comes_back(hass, entity_registry_enabled_by_default):
    entry, bus, patches = await _mqtt(hass, V4, CIRCUITS)
    try:
        hub = entry.runtime_data
        assert hub.mismatches == [] and hub.left_out == set()  # a bridge that does not say
        bus.emit("weishaupt/em2/state", HC | {"SupplyHCTemp": 38.5})
        await hass.async_block_till_done()
        flow = state_of(hass, entry, "em2/HcMode/supplyhctemp")
        assert float(flow.state) == 38.8
        count = len(er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id))

        _announce(bus, V4, CIRCUITS, ["em1/HcMode", "em2/HcMode"])
        await hass.async_block_till_done()
        issue = _issue(hass, entry)
        assert issue.translation_key == "bridge_mismatch" and issue.severity is ir.IssueSeverity.WARNING
        assert issue.translation_placeholders == {"count": "2", "messages": "em1/HcMode, em2/HcMode"}
        assert [(m.key, m.reason) for m in hub.mismatches] == [("em1/HcMode", "left_out"), ("em2/HcMode", "left_out")]
        assert hass.states.get(flow.entity_id).state == STATE_UNKNOWN
        assert hub.reading("em2/SupplyHCTemp") == ("38.5",)
        assert not hub._refreshable("em2/HcMode")
        shown = tree(hass, hub)
        assert [m["key"] for m in shown["definitions"]["mismatches"]] == ["em1/HcMode", "em2/HcMode"]
        assert {"key": "em2/HcMode", "reason": "mismatch"} in shown["definitions"]["not_usable"]
        assert shown["definitions"]["usable"] == len(hub.usable) - 2
        rows = {r["key"]: r for d in shown["devices"] for r in d["rows"]}
        assert not rows["em2/HcMode/supplyhctemp"]["read"] and rows["em2/SupplyHCTemp/value"]["read"]

        # a state the broker kept from before says nothing; the entities stay over a reload, without the values kept
        bus.retained["weishaupt/em2/state"] = json.dumps(HC)
        assert await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
        hub = entry.runtime_data
        assert hass.states.get(flow.entity_id).state == STATE_UNKNOWN and _issue(hass, entry) is not None
        assert len(er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)) == count
        bus.emit("weishaupt/em2/state", {"SupplyHCTemp": 38.5})  # the bridge took it out: not shown later either

        _announce(bus, V4, CIRCUITS, [])
        await hass.async_block_till_done()
        assert _issue(hass, entry) is None and hub.mismatches == [] and hub.left_out == set()
        assert hass.states.get(flow.entity_id).state == STATE_UNKNOWN
        bus.emit("weishaupt/em2/state", HC)
        await hass.async_block_till_done()
        assert float(hass.states.get(flow.entity_id).state) == 38.8
    finally:
        await _close(hass, entry, patches)


async def test_a_value_that_comes_before_the_bridge_says_so_is_shown(hass, entity_registry_enabled_by_default):
    """The bridge reads the message again: its state may come before `bridge/info`."""
    entry, bus, patches = await _mqtt(hass, V4, CIRCUITS, {"mismatched_messages": ["em2/HcMode"]})
    try:
        assert _issue(hass, entry).translation_key == "bridge_mismatch"  # known at the set-up
        bus.emit("weishaupt/em2/state", HC)
        await hass.async_block_till_done()
        assert state_of(hass, entry, "em2/HcMode/supplyhctemp").state == STATE_UNKNOWN
        _announce(bus, V4, CIRCUITS, [])
        await hass.async_block_till_done()
        assert float(state_of(hass, entry, "em2/HcMode/supplyhctemp").state) == 38.8
    finally:
        await _close(hass, entry, patches)


async def test_a_setting_or_a_program_left_out_is_not_written(hass, entity_registry_enabled_by_default):
    entry, bus, patches = await _mqtt(hass, V4, CIRCUITS)
    try:
        hub = entry.runtime_data
        program = next(p for p in hub.writer.programs.values() if p.circuit == "fs1")
        slot = program.day_keys(1)[0]
        topic = f"weishaupt/fs1/program/{program.group}"
        bus.emit(topic, {"days": {str(d): ["06:00-22:00"] for d in range(1, 8)}})
        await hass.async_block_till_done()
        assert hub.reading(slot) is not None
        setting = next(k for k, s in hub.writer.specs.items() if k.startswith("fs1/") and s.risk == "comfort"
                       and s.values is None and s.type != "TTQ")
        _announce(bus, V4, CIRCUITS, [setting, slot, "xx/Unknown"])
        await hass.async_block_till_done()
        members = hub.model.groups[program.key].members
        assert hub.left_out == {setting, *members}  # one slot: the bridge leaves the whole program out
        assert all(hub.reading(key) is None for key in members)
        assert [m.key for m in hub.mismatches] == sorted([setting, slot, "xx/Unknown"])
        hub.writer.set_switch(True)
        await hass.async_block_till_done()
        sent = len(bus.published)
        with pytest.raises(WriteRefused) as refused:
            await hub.writer.async_write(setting, hub.writer.specs[setting].minimum, None)
        assert refused.value.code == "not_writable"
        with pytest.raises(WriteRefused):
            await hub.writer.async_set_program(program.key, {1: "06:00-22:00"}, None)
        assert len(bus.published) == sent
        # a program kept by the broker, then cleared: not shown when the slot is read again
        bus.emit(topic, {"days": {str(d): ["06:00-22:00"] for d in range(1, 8)}})
        bus.emit(topic, "")
        _announce(bus, V4, CIRCUITS, [])
        await hass.async_block_till_done()
        assert hub.left_out == set() and hub.reading(slot) is None
    finally:
        await _close(hass, entry, patches)


def test_the_repair_is_worded_in_every_language():
    folder = Path(__file__).parents[1] / "custom_components" / DOMAIN / "translations"
    texts = {f.stem: json.loads(f.read_text(encoding="utf-8"))["issues"]["bridge_mismatch"] for f in folder.glob("*.json")}
    assert set(texts) == {"en", "fr", "de", "nl", "pl", "it"}
    for text in texts.values():
        assert text["title"] and "{count}" in text["description"] and "{messages}" in text["description"]
    assert len({text["title"] for text in texts.values()}) == 4  # Polish and Italian: in English, as the other texts
