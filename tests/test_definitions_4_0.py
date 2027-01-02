"""Definitions 4.0.0: ebusd access levels in the metadata (`write.level`), the hypotheses (status `hypothesis`, level
`NOT_YET_CONFIRMED`) read by the bridge's experimental reads only, and labels in Polish and Italian.

What the release 4.0.0 changed in the integration is tested here, on the bundled metadata (4.1.0 from 2.7.1, whose own
additions are in test_definitions_4_1.py)."""
from __future__ import annotations

import asyncio
import json
from pathlib import Path
from unittest.mock import patch
from urllib.parse import parse_qs, urlparse

import pytest
from homeassistant.const import EntityCategory
from homeassistant.helpers import entity_registry as er, issue_registry as ir

from custom_components.weishaupt import hub as hub_module
from custom_components.weishaupt import panel
from custom_components.weishaupt import report as report_module
from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.metadata_file import accepted
from custom_components.weishaupt.model import (ACCEPTED_DEFINITIONS, HYPOTHESIS_LEVEL, INSTALL_LEVEL, Model,
                                               label_language_of, language_of, loaded_circuits)
from custom_components.weishaupt.mqtt_bridge import _mqtt_write_specs, experimental_reads_on
from custom_components.weishaupt.writer import ConfirmationPending
from defs31 import fixture_text, release_of
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_0 import _close, _mqtt
from test_ha_setup import _bus_of, _no_devices_issue, _scans
from test_ha_writes import log, writing  # noqa: F401 (the fixture)

CIRCUITS = ["bc1", "ka", "em2", "fs1", "broadcast"]
TRANSLATIONS = Path(__file__).parents[1] / "custom_components" / DOMAIN / "translations"
EXPERIMENTAL_ON = {"experimental_reads": {"enabled": True, "listed": 61, "of": 61}}


@pytest.fixture(scope="module")
def model():
    return Model.load()


# ---- the metadata -------------------------------------------------------------------------------------------------

def test_definitions_up_to_the_next_major_are_accepted():
    assert ACCEPTED_DEFINITIONS == ">=0.6.0, <6.0"
    assert accepted("3.9.0") and accepted("4.0.0") and accepted("4.9.9") and accepted("5.0.0") and not accepted("6.0.0")


def test_levels_and_hypotheses_of_the_bundled_metadata(model):
    assert release_of(model.version) == "5.0.0" and model.write_levels
    assert set(model.languages) == {"en", "de", "fr", "nl", "pl", "it"} and model.languages[0] == "en"
    hypotheses = model.hypotheses
    # 61 in the candidate of 2.7.0b1; 4.0.0-rc.1 adds 265: the stored settings and programs of the remote control
    # WCM-FB (fs1 and fs2, 120 each) and 25 automat values of the gas boilers WTC-A (ga12, ga315); 4.1.0 adds 47
    # register reads of the boilers, modules and room units (test_definitions_4_1.py); 4.2.0: 42 public, three
    # grouped reads now alternates, 6 new (test_definitions_4_2.py); 4.4.0: 2 of the WRSol 2.40; 4.5.0: 5 of fs4, 1 less;
    # 4.6.0: 14 public, 6 gone, 68 new; 4.7.0: 13 public, 6 again, the rest on the new circuits; 4.7.1: 27 public and 3
    # alternates, six readings of the automat 03.15 at five addresses (test_definitions_4_7_1.py);
    # 4.8.0: 22 public or alternates, 168 more: 44 of the automat 02.16 (test_definitions_4_8.py);
    # 4.9.0: 5 less, 1 more (test_definitions_4_9.py); 4.9.1: 15 less (test_definitions_4_9_1.py); 4.11.0: 19 less (test_definitions_4_11.py);
    # 4.13.0: 10 less, two of ga12 at its five addresses (test_definitions_4_13.py)
    assert len(hypotheses) == 1044 and {m.level for m in hypotheses.values()} == {HYPOTHESIS_LEVEL}
    # never written, never compared with ebusd's definitions, never a normal entity
    assert all(m.write is None and m.hypothesis.get("id") for m in hypotheses.values())
    assert not {d.message.key for d in model.value_entities} & set(hypotheses)
    assert not {d.message.key for d in model.setting_entities} & set(hypotheses)
    assert {d.message.key for d in model.experimental_entities} == {
        k for k, m in hypotheses.items() if m.read or m.passive}
    # the memory reads (50 00) of the boilers: h026 to h030, on bc1 to bc4; from 4.0.0-rc.1 those of the automat of
    # the gas boilers WTC-A, h031 to h055 (13 on ga315, 12 on ga12)
    memory = {m.hypothesis["id"]: m.circuit for m in hypotheses.values() if m.hypothesis.get("memory")}
    # 4.4.0: h442 and h443, two values of the WRSol 2.40; 4.5.0 made h442 public; 4.6.0: h030 public (the manufacturer settings
    # of the WTC-GB), h444 to h494 (3 automats of the WTC-A, oil automat, WTC-GB)
    # 4.7.1: six of ga315 confirmed on a boiler (flow, flue gas, ionisation, outside, hot water, total counters)
    # 4.8.0: the user settings, the fan, the pump and the load of the 03.15 and 12.00; their place on boiler E, and 44 of ga216
    confirmed = {"h039", "h040", "h043", "h445", "h448", "h478", "h450", "h468", "h479", "h530", "h537", "h538",
                 "h526",  # 4.9.0: the hot-water setpoint in force of the WTC-GB; h660, of the WRSol, is new
                 "h032", "h035", "h525",  # 4.9.1: demand bits, changeover valve and cycle lock of the 03.15
                 # 4.11.0: I41 and I40 of the 03.15; ten readings of the 02.16, four more are alternates
                 "h477", *(f"h{n}" for n in range(586, 601) if n != 590),
                 "h048", "h053",  # 4.13.0: changeover valve and flue gas temperature of the 12.00
                 "h045", "h052", "h055"}  # 5.0.0: demand bits, outside and flow temperature of the 12.00
    assert set(memory) == {f"h{n:03}" for n in range(26, 56)} - {"h030"} - confirmed | {"h443", "h660"} | {
        f"h{n}" for n in (*range(444, 495), *range(498, 531), *range(533, 541), 545, 546, *range(579, 625))} - confirmed  # 4.7.0: from h498
    assert {i for i, c in memory.items() if c.startswith("ga")} == {
        f"h{n:03}" for n in (*range(31, 56), *range(444, 480), *range(498, 516), 524, 525, *range(527, 531),
                             *range(533, 539), *range(579, 625))} - confirmed
    # the installer level: 130 settings (41 up to 4.8.0, 128 up to 4.9.2), among them the system manager's hot-water setpoint; the holiday dates are
    # user settings (comfort) from 4.0.0
    levels = {k: m.write.level for k, m in model.messages.items() if m.write is not None}
    assert sum(1 for level in levels.values() if level == INSTALL_LEVEL) == 139
    assert model.messages["ka/DHWSetpoint"].write.level == INSTALL_LEVEL
    assert model.messages["fs1/HolidayStartDay"].write.risk == "comfort"
    assert model.messages["em2/GradientCurve"].write.risk == "regulation"
    assert model.messages["em2/GradientCurve"].write.level is None


def test_the_entities_keep_their_identity(model):
    """4.0.0 adds the hypotheses and renames nothing: every entity of 3.9.0 keeps its unique id and translation key
    (test_definitions_2_5 holds the rule); a hypothesis entity is keyed by its message and field, as the others, so
    a hypothesis later established keeps its entity."""
    keys = [d.key for d in model.experimental_entities]
    assert len(keys) == len(set(keys)) and all(k.count("/") == 2 for k in keys)
    assert not set(keys) & {d.key for d in model.value_entities}
    assert all(d.translation_key.startswith("experimental_") for d in model.experimental_entities)


def test_label_languages():
    assert [label_language_of(c) for c in ("pl", "pl-PL", "it-IT", "fr-CA", "es", None)] == [
        "pl", "pl", "it", "fr", "en", "en"]
    assert [language_of(c) for c in ("pl", "it")] == ["en", "en"]  # the integration's own texts: English


# ---- the installer tier of a write over the bridge ----------------------------------------------------------------

def test_the_tier_follows_the_level_on_a_4_bridge_and_the_risk_before(model):
    circuits = {"ka", "em2", "fs1"}
    usable = {k for k, m in model.messages.items() if m.circuit in circuits}
    on_4, _ = _mqtt_write_specs(model, circuits, usable, 4, (4, 0, 0))
    on_3, _ = _mqtt_write_specs(model, circuits, usable, 3, (3, 9, 0))
    assert on_4["ka/DHWSetpoint"].installer and not on_4["em2/GradientCurve"].installer
    assert not on_4["fs1/HolidayStartDay"].installer
    # a bridge on 3.x routes by the risk class
    assert on_3["ka/DHWSetpoint"].installer and on_3["em2/GradientCurve"].installer


def test_a_bridge_on_a_pre_release_keeps_the_levels():
    """The add-on's option definitions_preview: the bridge announces `4.0.0-rc.1` and the set `preview`."""
    from custom_components.weishaupt.mqtt_bridge import MqttHub
    hub = MqttHub.__new__(MqttHub)
    hub.bridge_info = {"definitions_version": "4.0.0-rc.1", "definitions_set": "preview"}
    assert (hub.bridge_major, hub.bridge_version) == (4, (4, 0, 0))
    hub.bridge_info = {"definitions_version": "5.0.0-rc.1"}
    assert hub.bridge_major == 5
    data = dict(_summary(1), bridge_definitions="4.0.0-rc.1", bridge_definitions_set="preview")
    assert "- Bridge: 0.5.0, definitions 4.0.0-rc.1 (preview)" in report_module.summary_text(data)


async def _answer(bus, topic: str, target: str, before, read_back) -> None:
    for _ in range(200):
        await asyncio.sleep(0.01)
        for published, payload, _, _ in reversed(bus.published):
            data = json.loads(payload)
            if published == topic and "correlation_id" in data:
                bus.emit(topic.rsplit("/", 2)[0] + "/result" if topic.endswith("installer/set")
                         else topic.rsplit("/", 1)[0] + "/result", {
                             "status": "ok", "correlation_id": data["correlation_id"], "target": target,
                             "before": before, "read_back": read_back})
                return


def _published(bus, topic: str) -> list[dict]:
    return [json.loads(p) for t, p, _, _ in bus.published if t == topic]


@pytest.mark.parametrize("levels", [None, {"ka/DHWSetpoint": "installer", "em2/GradientCurve": "user",
                                           "fs1/HolidayStartDay": "user"}])
async def test_topics_on_a_bridge_on_4_0(hass, entity_registry_enabled_by_default, levels):
    """A bridge on 4.0.0, with its `bridge/metadata` or without: the hot-water setpoint of the system manager
    (level install) is confirmed, then sent to installer/set; a heating curve (regulation, user level) is confirmed
    here all the same, then sent to set; a holiday date (comfort) goes to set at once."""
    entry, bus, patches = await _mqtt(hass, "4.0.0", CIRCUITS, levels=levels)
    try:
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        bus.emit("weishaupt/ka/state", {"DHWSetpoint": 50})
        bus.emit("weishaupt/em2/state", {"GradientCurve": 12})
        bus.emit("weishaupt/fs1/state", {"HolidayStartDay": 1})
        await hass.async_block_till_done()

        with pytest.raises(ConfirmationPending) as pending:
            await writer.async_request("ka/DHWSetpoint", 52, "user-1", inline=True)
        assert not _published(bus, "weishaupt/ka/installer/set")
        task = asyncio.create_task(_answer(bus, "weishaupt/ka/installer/set", "DHWSetpoint", 50, 52))
        await writer.async_confirm(pending.value.pending_id, "user-1")
        await task
        assert [p["DHWSetpoint"] for p in _published(bus, "weishaupt/ka/installer/set")] == [52]
        assert _published(bus, "weishaupt/ka/installer/set")[0]["confirm"] is True
        assert not _published(bus, "weishaupt/ka/set")

        with pytest.raises(ConfirmationPending) as pending:
            await writer.async_request("em2/GradientCurve", 14, "user-1", inline=True)
        task = asyncio.create_task(_answer(bus, "weishaupt/em2/set", "GradientCurve", 12, 14))
        await writer.async_confirm(pending.value.pending_id, "user-1")
        await task
        assert [p["GradientCurve"] for p in _published(bus, "weishaupt/em2/set")] == [14]
        assert "confirm" not in _published(bus, "weishaupt/em2/set")[0]
        assert not _published(bus, "weishaupt/em2/installer/set")

        task = asyncio.create_task(_answer(bus, "weishaupt/fs1/set", "HolidayStartDay", 1, 2))
        await writer.async_request("fs1/HolidayStartDay", 2, "user-1", inline=True)  # no confirmation
        await task
        assert [p["HolidayStartDay"] for p in _published(bus, "weishaupt/fs1/set")] == [2]

        rows = {r["message"]: r for d in panel.tree(hass, entry.runtime_data)["devices"] for r in d["rows"]}
        assert rows["ka/DHWSetpoint"]["writable"]["installer"] is True
        assert rows["ka/DHWSetpoint"]["writable"]["level"] == INSTALL_LEVEL
        assert rows["em2/GradientCurve"]["writable"]["installer"] is False
    finally:
        await _close(hass, entry, patches)


async def test_the_bridge_decides_the_topic_when_its_definitions_differ(hass, entity_registry_enabled_by_default):
    """This entry on 4.0.0, the bridge on 3.9.0 (add-on 0.5.x): its `bridge/metadata` gives the system manager's
    hot-water setpoint as a user setting (comfort in 3.9.0). It is sent where the bridge takes it, on set, after the
    confirmation this entry's metadata asks (regulation in 4.0.0)."""
    entry, bus, patches = await _mqtt(hass, "3.9.0", CIRCUITS, levels={"ka/DHWSetpoint": "user"})
    try:
        hub, writer = entry.runtime_data, entry.runtime_data.writer
        writer.set_switch(True)
        bus.emit("weishaupt/ka/state", {"DHWSetpoint": 50})
        await hass.async_block_till_done()
        assert hub.bridge_levels == {"ka/DHWSetpoint": "user"}
        with pytest.raises(ConfirmationPending) as pending:
            await writer.async_request("ka/DHWSetpoint", 52, "user-1", inline=True)
        task = asyncio.create_task(_answer(bus, "weishaupt/ka/set", "DHWSetpoint", 50, 52))
        await writer.async_confirm(pending.value.pending_id, "user-1")
        await task
        assert [p["DHWSetpoint"] for p in _published(bus, "weishaupt/ka/set")] == [52]
        assert not _published(bus, "weishaupt/ka/installer/set")
    finally:
        await _close(hass, entry, patches)


async def test_without_the_install_level_ebusd_lists_no_installer_write(hass, fake, log):
    """Direct ebusd: the hypotheses are neither read nor compared (no mismatch, no repair); a setting of the level
    install that ebusd does not list says why."""
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert not set(hub.usable) & set(hub.model.hypotheses)
    assert hub.mismatches == [] and not hub.experimental_reads
    registry = er.async_get(hass)
    assert not [e for e in er.async_entries_for_config_entry(registry, entry.entry_id)
                if e.unique_id.removeprefix(f"{entry.entry_id}_").rsplit("/", 1)[0] in hub.model.hypotheses]


# ---- the experimental reads ---------------------------------------------------------------------------------------

def test_experimental_reads_on():
    assert experimental_reads_on(EXPERIMENTAL_ON)
    # `listed` 0: a bridge just started (ebusd's definitions not listed yet) or ebusd not granted the level: on all
    # the same, so that a restart of the add-on neither reloads the entry nor removes the sensors a user enabled
    assert experimental_reads_on({"experimental_reads": {"enabled": True, "listed": 0}})
    assert not experimental_reads_on({"experimental_reads": {"enabled": False, "listed": 61}})
    assert not experimental_reads_on({})  # a bridge before 0.5.0


async def test_without_experimental_reads_nothing_of_the_hypotheses(hass):
    entry, bus, patches = await _mqtt(hass, "4.0.0", CIRCUITS)
    try:
        hub = entry.runtime_data
        assert not hub.experimental_reads and not set(hub.usable) & set(hub.model.hypotheses)
        registry = er.async_get(hass)
        assert not [e for e in er.async_entries_for_config_entry(registry, entry.entry_id)
                    if e.unique_id.removeprefix(f"{entry.entry_id}_").rsplit("/", 1)[0] in hub.model.hypotheses]
        tree = panel.tree(hass, hub)
        assert not [r for d in tree["devices"] for r in d["rows"] if r["message"] in hub.model.hypotheses]
        reasons = {item["key"]: item["reason"] for item in panel._not_usable(hub)}
        assert reasons["bc1/AutomatDHWTemp"] == reasons["ka/BufferTopTemp"] == "experimental"
    finally:
        await _close(hass, entry, patches)


async def test_experimental_reads_make_disabled_diagnostic_sensors(hass):
    """The bridge's experimental reads on: one diagnostic sensor per value of a hypothesis of the circuits present,
    created disabled, named by the metadata and marked unverified; read only. Enabled, it shows what the bridge
    publishes, the claim and what to compare as attributes. The panel shows the rows, marked experimental."""
    entry, bus, patches = await _mqtt(hass, "4.0.0", CIRCUITS, info_extra=EXPERIMENTAL_ON)
    try:
        hub = entry.runtime_data
        assert hub.experimental_reads
        present = {k for k, m in hub.model.hypotheses.items() if m.circuit in CIRCUITS}
        assert present and present <= hub.usable
        registry = er.async_get(hass)
        unique_id = f"{entry.entry_id}_bc1/AutomatDHWTemp/dhwtemp"
        entity_id = registry.async_get_entity_id("sensor", DOMAIN, unique_id)
        item = registry.async_get(entity_id)
        assert item.disabled_by is er.RegistryEntryDisabler.INTEGRATION
        assert item.entity_category is EntityCategory.DIAGNOSTIC
        assert item.original_name.endswith("(experimental, unverified)")
        for platform in ("number", "select"):
            assert not [e for e in er.async_entries_for_config_entry(registry, entry.entry_id)
                        if e.domain == platform and e.unique_id.removeprefix(f"{entry.entry_id}_").rsplit("/", 1)[0]
                        in present]

        registry.async_update_entity(entity_id, disabled_by=None)
        await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
        # as the bridge publishes it (engine.decode_message): the one value, the guard byte left out
        bus.emit("weishaupt/bc1/state", {"AutomatDHWTemp": 47, "_experimental": ["AutomatDHWTemp"]})
        await hass.async_block_till_done()
        state = hass.states.get(entity_id)
        assert state is not None and float(state.state) == 47.0
        assert state.attributes["experimental"] is True and state.attributes["hypothesis"] == "h029"
        assert state.attributes["compare_code"] == "i34" and state.attributes["unit_of_measurement"] == "°C"

        rows = {r["message"]: r for d in panel.tree(hass, entry.runtime_data)["devices"] for r in d["rows"]}
        assert rows["bc1/AutomatDHWTemp"]["experimental"] == "h029" and rows["bc1/AutomatDHWTemp"]["writable"] is None
        assert rows["bc1/SupplyTemp"]["experimental"] is None
    finally:
        await _close(hass, entry, patches)


async def test_turning_the_experimental_reads_on_reloads_the_entry(hass):
    entry, bus, patches = await _mqtt(hass, "4.0.0", CIRCUITS)
    try:
        info = json.loads(bus.retained["weishaupt/bridge/info"]) | EXPERIMENTAL_ON
        with patch.object(hass.config_entries, "async_schedule_reload") as reload:
            bus.emit("weishaupt/bridge/info", info)
            await hass.async_block_till_done()
            assert reload.call_count == 1
    finally:
        await _close(hass, entry, patches)


async def test_a_bridge_restarting_keeps_the_experimental_sensors(hass):
    """The add-on restarted: the bridge announces its reads on with `listed` 0 until ebusd's definitions are listed,
    then 61. No reload, and the sensor the user enabled stays enabled."""
    entry, bus, patches = await _mqtt(hass, "4.0.0", CIRCUITS, info_extra=EXPERIMENTAL_ON)
    registry = er.async_get(hass)
    try:
        entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_bc1/AutomatDHWTemp/dhwtemp")
        registry.async_update_entity(entity_id, disabled_by=None)
        info = json.loads(bus.retained["weishaupt/bridge/info"])
        with patch.object(hass.config_entries, "async_schedule_reload") as reload:
            for listed in (0, 61):
                bus.emit("weishaupt/bridge/info", info | {"experimental_reads": {"enabled": True, "listed": listed}})
                await hass.async_block_till_done()
            assert reload.call_count == 0
        assert registry.async_get(entity_id).disabled_by is None
    finally:
        await _close(hass, entry, patches)


async def test_experimental_sensors_go_when_the_reads_are_off(hass):
    """Created while the reads are on; the entry set up again with them off: removed (not left behind)."""
    entry, bus, patches = await _mqtt(hass, "4.0.0", CIRCUITS, info_extra=EXPERIMENTAL_ON)
    registry = er.async_get(hass)
    unique_id = f"{entry.entry_id}_bc1/AutomatDHWTemp/dhwtemp"
    try:
        assert registry.async_get_entity_id("sensor", DOMAIN, unique_id) is not None
        info = json.loads(bus.retained["weishaupt/bridge/info"])
        info["experimental_reads"] = {"enabled": False, "listed": 0}
        bus.retained["weishaupt/bridge/info"] = json.dumps(info)
        await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
        assert not entry.runtime_data.experimental_reads
        assert registry.async_get_entity_id("sensor", DOMAIN, unique_id) is None
    finally:
        await _close(hass, entry, patches)


# ---- labels in Polish and Italian ---------------------------------------------------------------------------------

async def test_polish_server(hass, fake, log):
    """Names of the metadata in Polish; the integration's own texts in English."""
    hass.config.language = "pl"
    entry = make_entry(hass, fake, writes_enabled=True, telegram_db=log)
    await setup(hass, entry)
    hub = entry.runtime_data
    flow = hub.model.messages["bc1/SupplyTemp"]
    assert hub.label(flow.label) == flow.label["pl"] != flow.label["en"]
    registry = er.async_get(hass)
    entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_bc1/SupplyTemp/value")
    assert flow.label["pl"] in hass.states.get(entity_id).attributes["friendly_name"]
    switch = registry.async_get_entity_id("switch", DOMAIN, f"{entry.entry_id}_writes")
    english = json.loads((TRANSLATIONS / "en.json").read_text(encoding="utf-8"))
    assert hass.states.get(switch).attributes["friendly_name"].endswith(english["entity"]["switch"]["writes"]["name"])


# ---- the installation report --------------------------------------------------------------------------------------

def _summary(lines: int) -> dict:
    issue_text = "\n".join(f"- h{n:03d} bc1/AutomatDHWTemp @08: 47 °C [b50003c2a10a0b]; panel hot-water "
                           f"temperature: ?" for n in range(1, lines + 1))
    return {"companion": "2.7.0", "definitions": "4.0.0", "metadata_source": "bundled", "transport": "mqtt",
            "ebusd": "26.1", "bridge": "0.5.0", "bridge_definitions": "4.0.0", "run_time_checksum": "present",
            "devices": ["08 Kromschroeder 'W' SW 0501 HW 1104 (bc1)"] * 12, "devices_set_up": ["boiler1", "manager"],
            "slaves_without_definitions": [], "mismatches": [], "list_version": 2, "list_differs": False,
            "not_sent_over_cap": [f"x{n}" for n in range(40)], "raw_reads": "enabled", "requests_sent": 40,
            "answered": 39, "failed": [f"08:r{n}" for n in range(30)],
            "hypotheses": {"on": True, "read": lines, "answered": lines, "issue_text": issue_text}}


def test_the_report_sums_the_hypotheses():
    raw = {"hypotheses": {"experimental_reads": True, "read": 41, "answered": 3, "issue_text": "- h001 …: ?"}}
    assert report_module._hypotheses(raw["hypotheses"]) == {"on": True, "read": 41, "answered": 3,
                                                          "issue_text": "- h001 …: ?"}
    assert report_module._hypotheses({"experimental_reads": False, "available": [{}, {}]}) == {
        "on": False, "available": 2}
    assert report_module._hypotheses(None) is None
    text = report_module.summary_text(_summary(2))
    assert "- Experimental reads (hypotheses): on, 2 read, 2 answered" in text


def test_the_issue_link_keeps_the_panel_values_first():
    """The bridge's lines of the panel values go to the field Values on the displays; when the link is too long the
    summary (in the attached file too) gives way first, down to its first lines."""
    for lines in (5, 51):
        url = report_module.issue_url(_summary(lines))
        assert len(url) <= report_module.URL_LIMIT
        fields = parse_qs(urlparse(url).query)
        displays = fields[report_module.ISSUE_FIELD_DISPLAYS][0]
        assert displays.count("- h0") == lines, lines
        assert fields[report_module.ISSUE_FIELD_SUMMARY][0].startswith("- Companion: 2.7.0")


def test_the_issue_link_with_the_bridge_text_of_the_reference_installation():
    """The bridge 0.5.0's own lines for the 51 hypotheses of the reference installation (its test fake: nothing of a
    site), with a summary of five devices and a boiler in the title: every line kept, the summary down to the
    versions; 5 882 characters of the 6 000."""
    text = (Path(__file__).parent / "data" / "bridge-hypotheses-issue-text-4.0.0.txt").read_text().rstrip("\n")
    data = _summary(51) | {"hypotheses": {"on": True, "read": 51, "answered": 51, "issue_text": text}}
    data["devices"] = ["08 Kromschroeder 'W' SW 0501 HW 1104 (bc1)", "18 Kromschroeder 'W' SW 0501 HW 1104 (bc2)",
                       "15 Kromschroeder 'W' SW 0102 HW 0201 (ka, em1)", "51 Kromschroeder 'W' SW 0102 HW 0201 (em2)",
                       "35 Kromschroeder 'W' SW 0109 HW 0201 (fs1)"]
    url = report_module.issue_url(data)
    assert len(url) <= report_module.URL_LIMIT
    fields = parse_qs(urlparse(url).query)
    displays = fields[report_module.ISSUE_FIELD_DISPLAYS][0]
    assert displays == text and displays.count("\n- h") == 51
    assert fields[report_module.ISSUE_FIELD_SUMMARY][0].startswith("- Companion: 2.7.0, definitions 4.0.0")


def test_the_issue_link_prefills_the_problem_only_with_the_experimental_reads():
    query = parse_qs(urlparse(report_module.issue_url(_summary(3))).query)
    assert query[report_module.ISSUE_FIELD_PROBLEM] == [report_module.HYPOTHESES_PROBLEM]
    plain = dict(_summary(3), hypotheses={})
    assert report_module.ISSUE_FIELD_PROBLEM not in parse_qs(urlparse(report_module.issue_url(plain)).query)


# ---- 4.0.0-rc.2: one holiday period for room units 1 and 2 ---------------------------------------------------------

HOLIDAY = ("HolidayStartDay", "HolidayStartMonth", "HolidayStartYear", "HolidayEndDay", "HolidayEndMonth",
           "HolidayEndYear")


def test_room_unit_2_reads_the_holiday_period_of_room_unit_1(model):
    """The six holiday dates of room unit 2 are those of room unit 1 (`shared_with`, no write line): read only there,
    written on room unit 1, which keeps its write conditions (comfort, user level). Their labels, Polish and Italian
    included, are those of 2.7.0b1."""
    for name in HOLIDAY:
        shared, owner = model.messages[f"fs2/{name}"], model.messages[f"fs1/{name}"]
        assert shared.write is None and shared.shared_with == owner.key and not shared.writable
        assert owner.write.risk == "comfort" and owner.write.level is None and owner.shared_with is None
        assert {"pl", "it"} <= set(shared.label)
    assert not {f"fs2/{name}" for name in HOLIDAY} & {d.message.key for d in model.setting_entities}
    assert {f"fs2/{name}" for name in HOLIDAY} <= {d.message.key for d in model.value_entities}


async def test_the_former_holiday_numbers_of_room_unit_2_go(hass, fake, log, entity_registry_enabled_by_default):
    """Updated from 2.6.0 or 2.7.0b1, which offered the six as numbers: at the set-up they are stale and removed from the
    registry, as any entity the metadata no longer yields; one the user renamed stays, named in the repair
    `stale_entities`. The sensors stay; the panel rows point to room unit 1, which a change is written to."""
    entry = make_entry(hass, fake, writes_enabled=True, telegram_db=log)
    registry = er.async_get(hass)
    numbers = {name: registry.async_get_or_create(
        "number", DOMAIN, f"{entry.entry_id}_fs2/{name}/value", config_entry=entry,
        suggested_object_id=f"room_unit_2_{name.lower()}_setting").entity_id for name in HOLIDAY}
    registry.async_update_entity(numbers["HolidayEndYear"], name="Holidays end, room 2")
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert not hub.scan_incomplete and not hub.mismatches
    for name, entity_id in numbers.items():
        assert (registry.async_get(entity_id) is None) == (name != "HolidayEndYear"), name
        assert registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_fs2/{name}/value")
        assert f"fs2/{name}" not in hub.writer.specs and f"fs1/{name}" in hub.writer.specs
    issue = ir.async_get(hass).async_get_issue(DOMAIN, f"stale_entities_{entry.entry_id}")
    assert issue is not None and issue.translation_placeholders["entities"] == numbers["HolidayEndYear"]
    rows = {r["message"]: r for d in panel.tree(hass, hub)["devices"] for r in d["rows"]}
    for name in HOLIDAY:
        row = rows[f"fs2/{name}"]
        assert row["writable"]["key"] == f"fs1/{name}"  # edited there too, written on room unit 1
        assert row["edited_on"] == {"device": hub.model.devices["room1"].label, "key": f"fs1/{name}"}
        assert rows[f"fs1/{name}"]["writable"]["offered"]


async def test_a_bridge_on_3_9_does_not_get_room_unit_2_holiday_writes(hass, entity_registry_enabled_by_default):
    """The add-on 0.5.x (definitions 3.9.0) still takes the six on room unit 2 and says so in its `bridge/metadata`;
    this entry's metadata decides: not offered, nothing published to room unit 2; room unit 1's go to its set topic."""
    levels = {f"fs2/{name}": "user" for name in HOLIDAY} | {f"fs1/{name}": "user" for name in HOLIDAY}
    entry, bus, patches = await _mqtt(hass, "3.9.0", [*CIRCUITS, "fs2"], levels=levels)
    try:
        hub = entry.runtime_data
        assert not {f"fs2/{name}" for name in HOLIDAY} & set(hub.writer.specs)
        assert {f"fs1/{name}" for name in HOLIDAY} <= set(hub.writer.specs)
        assert not [e for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
                    if e.domain == "number" and e.unique_id.split("_", 1)[1].startswith("fs2/Holiday")]
        assert not [t for t, *_ in bus.published if t.startswith("weishaupt/fs2/") and t.endswith("set")]
    finally:
        await _close(hass, entry, patches)


# ---- 4.0.0: the automat 03.06 of the WTC 15-A ----------------------------------------------------------------------

GA306 = ("Counters", "InstallerParameters6", "InstallerParameters7")
# 4.6.0; the first two and the operating hours have no answer in the fixtures
GA306_4_6 = ("InstallerParameters12", "InstallerParameters13", "TotalBurnerHours", "TotalBurnerStarts",
             "TotalOperatingHours")
# `find -f -c ga306` of ebusd (v26.1-weishaupt.3, without a bus) on the file `08.w.ga306.SW0306` of 4.6.0: the reads go
# to the automat's second participant `f6`, where they were answered
GA306_FIND = (Path(__file__).parent / "data" / "ebusd-ga306.csv").read_text(encoding="utf-8")
GA306_INFO = ('address 08: slave #11, scanned "MF=Kromschroeder;ID=W ;SW=0306;HW=0301", '
              'loaded "kromschroeder/08.w.ga306.SW0306.csv"')
GA306_F6 = 'address f6: slave #9, scanned "MF=Kromschroeder;ID=WWST?;SW=0306;HW=0301"'


def test_the_automat_03_06_of_the_wtc_15_a(model):
    """A third circuit of the gas boiler WTC-A, `ga306` (file `08.w.ga306.SW0306`, selected by the software 03.06):
    three messages read on request (4.6.0: five more, and one hypothesis), nothing writable. P51 is a 3-bit field with its own list."""
    device = model.devices["gas-boiler-a"]
    assert [(c.circuit, c.address, c.file) for c in device.circuits][-1] == ("ga306", "08", "08.w.ga306.SW0306")
    assert {k for k, m in model.messages.items() if m.circuit == "ga306" and not m.experimental} == {
        f"ga306/{n}" for n in (*GA306, *GA306_4_6)}
    for name in GA306:
        message = model.messages[f"ga306/{name}"]
        assert message.device == "gas-boiler-a" and message.read and not message.experimental
        assert message.write is None and not message.writable
    p51 = model.messages["ga306/InstallerParameters6"].field("dhwswitchdiff")
    assert p51.type == "BI0:3" and p51.unit == "K"
    assert p51.values == {str(raw): f"-{raw + 3}" for raw in range(8)}
    assert hub_module.has_file(model, "08", "W ", "0306", "0301")
    assert not hub_module.has_file(model, "08", "W ", "0307", "0301")
    entities = {e.key: e for e in model.value_entities if e.message.circuit == "ga306" and e.message.name in GA306}
    assert set(entities) == {"ga306/Counters/burnerstarts", "ga306/Counters/burnerhours",
                             "ga306/InstallerParameters6/supplymaxtemp", "ga306/InstallerParameters6/pumprunonheating",
                             "ga306/InstallerParameters6/dhwswitchdiff", "ga306/InstallerParameters7/dhwloadtimemax",
                             # 4.3.0: eight more settings in the same two requests
                             *(f"ga306/InstallerParameters6/{n}" for n in ("supplyswitchdiff", "burnerblockingtime",
                                                                           "loadmin", "loadmaxheating")),
                             *(f"ga306/InstallerParameters7/{n}" for n in ("dhwboosttemp", "loadmaxdhw",
                                                                           "dhwsetbackreduction", "outsidetempcorrection"))}
    assert {k for k, e in entities.items() if e.enabled_default} == {"ga306/Counters/burnerstarts",
                                                                      "ga306/Counters/burnerhours"}
    for language in model.languages:
        names = json.loads((TRANSLATIONS / f"{language}.json").read_text(encoding="utf-8"))["entity"]
        assert all(e.translation_key in names[e.platform] for e in entities.values()), language


async def test_a_single_wtc_15_a_with_the_automat_03_06(hass, fake, entity_registry_enabled_by_default):
    """Only 08 answers, scanned as the automat 03.06: ebusd loads `08.w.ga306.SW0306` and reads at `f6`. The boiler is
    there with that circuit, its definitions are those of the metadata, and the values are those of the fixtures."""
    for address in ("15", "18", "35", "50", "51", "52", "75", "f5"):
        fake.remove_address(address)
    fake.info = "\n".join(GA306_INFO if line.startswith("address 08:") else line for line in fake.info.splitlines())
    fake.info += f"\n{GA306_F6}"  # the automat's second participant, seen by ebusd, no file of its own
    fake.definitions["ga306"] = GA306_FIND
    fake.definitions["bc1"] = fake.definitions["ob"] = "ERR: element not found"
    for name in (*GA306, "TotalBurnerHours", "TotalBurnerStarts"):
        fake.reads[f"ga306/{name}"] = fixture_text("ga306", name, 1)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert set(hub.devices) == {"gas-boiler-a", "system"} and hub.loaded_at["08"] == {"ga306"}
    assert "ga306" in hub.circuits and not {"ga12", "ga315", "bc1"} & set(hub.circuits)
    assert not hub.mismatches and not hub.scan_incomplete
    assert {f"ga306/{n}" for n in GA306} <= hub.usable
    assert ir.async_get(hass).async_get_issue(DOMAIN, f"definitions_mismatch_{entry.entry_id}") is None
    assert float(state_of(hass, entry, "ga306/Counters/burnerstarts").state) == 700
    assert float(state_of(hass, entry, "ga306/Counters/burnerhours").state) == 238
    assert float(state_of(hass, entry, "ga306/InstallerParameters6/supplymaxtemp").state) == 36
    assert float(state_of(hass, entry, "ga306/InstallerParameters7/dhwloadtimemax").state) == 60
    assert float(state_of(hass, entry, "ga306/TotalBurnerStarts/value").state) == 263090
    # `f6` is an address without definitions, as on the other automats of the series: no repair, no reload
    assert [a.address for a in hub.unknown_slaves] == ["f6"]
    assert ir.async_get(hass).async_get_issue(DOMAIN, f"no_devices_{entry.entry_id}") is None
    with patch.object(hass.config_entries, "async_schedule_reload") as reload:
        await hass.data[f"{DOMAIN}_device_watch"][entry.entry_id].async_check()
    reload.assert_not_called()
    # the panel shows the rows of the loaded file only, under the menus of the device's type; no status box
    (shown,) = [d for d in panel.tree(hass, hub)["devices"] if d["id"] == "gas-boiler-a"]
    assert {row["key"].split("/")[0] for row in shown["rows"]} == {"ga306"}
    assert [menu["id"] for menu in shown["menus"]] == ["info", "specialist"]


async def test_the_automat_03_06_not_scanned(hass, fake):
    """Alone on its bus, the automat 03.06 may not be scanned by ebusd: its identification has a file in the
    metadata, and the repair names `--scanconfig=08`."""
    _bus_of(fake, GA306_F6)
    fake.scan_answers["08"] = "08;Kromschroeder;W ;0306;0301"
    hub, issue = await _no_devices_issue(hass, fake)
    assert _scans(fake) == ["scan 08"] and hub.not_scanned == ["08"]
    assert issue.translation_key == "no_devices_not_scanned"
    assert issue.translation_placeholders == {"addresses": "f6", "address": "08", "setting": "--scanconfig=08"}


# ---- 4.0.0: one file per room unit, for the FS 2.0 and the remote control WCM-FB --------------------------------

def test_one_file_per_room_unit(model):
    """4.0.0-rc.1 and rc.2 gave the remote control WCM-FB (hardware 0000) its own file of room units 1 and 2
    (`35.w.fs1.HW0000`, `75.w.fs2.HW0000`); from 4.0.0 the room unit's file holds its lines, which ebusd keeps for
    hardware 0000 only. An FS 2.0 and a WCM-FB both load `35.w.fs1` (`75.w.fs2`): the same circuit, the same
    device, and the hypotheses of the WCM-FB still on `fs1` and `fs2` (122 of each, 147 from 4.8.0)."""
    for device_id, circuit, address in (("room1", "fs1", "35"), ("room2", "fs2", "75")):
        device = model.devices[device_id]
        assert [(c.circuit, c.address, c.file) for c in device.circuits] == [
            (circuit, address, f"{address}.w.{circuit}")]
        for software, hardware in (("9634", "0301"), ("2634", "0000"), ("2635", "0000")):  # FS 2.0, WCM-FB
            assert hub_module.has_file(model, address, "W ", software, hardware)
        loaded = loaded_circuits({address: (f"kromschroeder/{address}.w.{circuit}.csv",)})
        assert loaded == {address: {circuit}}
        assert set(model.present_devices({address}, loaded)) == {device_id, "system"}
        remote = [m for m in model.hypotheses.values() if m.circuit == circuit and m.name.startswith("Fb")]
        assert len(remote) == 147 and {model.device_of(m).id for m in remote} == {device_id}
    assert not [c.file for d in model.devices.values() for c in d.circuits if "HW0000" in c.file]
