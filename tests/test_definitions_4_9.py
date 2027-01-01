"""Definitions 4.9.0: 97 settings that were read only are written, each with the telegrams of its test on an installation.
Nothing public is renamed or removed. `ka/InputH1Function` has the choices of the later system managers: two numbers have
another name than before. The hot-water setpoint in force of a WTC-GB is a second path; one more hypothesis of the WRSol.

An ebusd or a bridge still on 4.8.0 stays usable: what it does not open is not written, and nothing is sent for it."""
from __future__ import annotations

import json
from collections import Counter
from pathlib import Path
from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt import writer as writer_module
from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.model import INSTALL_LEVEL, Model
from custom_components.weishaupt.writer import ConfirmationPending
from defs31 import metadata_3_1, release_of
from ha_common import settled, state_of
from shapes import unload
from test_definitions_3_0 import _close, _mqtt
from test_ha_writes import log, writing

DATA = Path(__file__).parent / "data"
ROOMS, MODULES = ("fs1", "fs3"), ("em2", "em3")
SUMMER_TIME = tuple(f"SummerTime{edge}{part}" for edge in ("Start", "End") for part in ("Day", "Month"))
# the settings the release opens: circuits -> names
SETTINGS = {
    ("ka",): ("DHWSetbackTemp", "DHWMaxTemp", "DHWExcessTemp", "DHWMaxLoad", "DHWLoadingPriority", "LegionellaStartTime",
              "LegionellaSolar", "CalorifierExcessTemp", "DeCoupleExcessTemp", "ModulationDiffTemp", *SUMMER_TIME,
              "OperatingMode", "SequenceChange", "InputH1Function", "InputN1Signal", "OutputMFA1Function",
              "OutputMFA2Function", "OutputVAFunction"),
    ROOMS: ("OperatingMode", "DHWSetbackTemp", "DHWMaxTemp", "LegionellaStartTime", "LegionellaSolar", "WTCDelay",
            "ReducedOperation", "BuildingConstruction", "DHWLoadingPriority", "CircWithLegionella", "DHWLegionellaDay",
            "LegionellaCirculationTime", "LegionellaSetpoint", *SUMMER_TIME, "HeatingCircuitType", "InputH1Function"),
    ("fs1",): ("RoomSensorCorrection", "SwitchOnAdvance"),
    ("fs2",): ("DHWLoadingPriority", "HeatingCircuitType"),
    MODULES: ("OperatingMode", "SolarSetpointReduction", "NormalSupplyTemp", "SetbackSupplyTemp", "FrostProtectionTemp",
              "PumpSpeedMax", "PumpSpeedMin", "PumpSpeedVariant", "RoomThermostatFunction", "RoomInfluenceP",
              "OutsideSensorCorrection", "ReducedOperation", "SolarYieldHC", "DHWSwitchDiff", "MaxDHWChargingTime",
              "CirculationReturnSetTemp", "MixerParameter")}
OPENED = {f"{circuit}/{name}" for circuits, names in SETTINGS.items() for circuit in circuits for name in names}
USER = {f"{circuit}/OperatingMode" for circuit in (*ROOMS, *MODULES)} | {
    "fs1/DHWSetbackTemp", "fs3/DHWSetbackTemp", "fs1/RoomSensorCorrection", "fs1/SwitchOnAdvance",
    "em2/SolarSetpointReduction", "em3/SolarSetpointReduction"}
# kept by room unit 1 on the unit for circuits 1 and 2
SHARED = {f"fs2/{name}" for name in ("LegionellaSolar", "CircWithLegionella", "DHWLegionellaDay",
                                     "LegionellaCirculationTime", "LegionellaSetpoint", *SUMMER_TIME, "WTCDelay",
                                     "InputH1Function")}
H1 = "ka/InputH1Function"
H1_4_8 = {"0": "HeatingRelease", "1": "DHWRelease", "2": "SystemStandby", "3": "SpecialLevel"}
CIRCUITS = ["bc1", "bc2", "ka", "em1", "em2", "em3", "fs1", "fs2", "fs3", "broadcast"]


def _written(key: str) -> list[dict]:
    """The write telegrams of the setting in the fixtures: what was written in the test, and the former value."""
    return [r for r in json.loads((DATA / "fixtures.json").read_text(encoding="utf-8"))["readings"]
            if r["type"] == "write" and f"{r['circuit']}/{r['message']}" == key]


def test_the_release():
    model, data = Model.load(), metadata_3_1()
    assert release_of(model.version) == "5.0.0" and model.commit == "b00a656b"
    assert len(OPENED) == 97 and {k for k in OPENED if model.messages[k].write.level != INSTALL_LEVEL} == USER
    assert {model.messages[k].write.risk for k in OPENED} == {"regulation"}  # each waits for a confirmation here
    assert {model.messages[k].write.proof for k in OPENED} == {"change-observed"}
    assert Counter(s.message.key in OPENED for s in model.setting_entities) == {True: 97, False: 91}
    assert {model.messages[k].shared_with for k in SHARED} == {k.replace("fs2/", "fs1/") for k in SHARED}
    assert not any(model.messages[k].write for k in SHARED)
    # the hot-water setpoint in force: a second path to a value of the heat demand; no entity of the WRSol's hypothesis
    paths = {k for k in data["alternates"] if k.endswith("/AutomatDHWSetpoint")}
    assert paths == {f"bc{n}/AutomatDHWSetpoint" for n in range(1, 5)}
    assert not [k for k in model.messages if k.endswith("/AutomatDHWSetpoint")]
    assert "wrsol/YieldTotalLow" in model.hypotheses
    assert "wrsol/YieldTotalLow" not in {e.message.key for e in model.value_entities}


def test_the_input_h1_of_the_manager_has_its_names_in_every_language():
    translations = Path(writer_module.__file__).parent / "translations"
    states = ["heating_release", "dhwrelease", "boiler_standby", "system_standby", "special_level", "boiler_lock"]
    for language in ("en", "de", "fr", "nl", "pl", "it"):
        entity = json.loads((translations / f"{language}.json").read_text(encoding="utf-8"))["entity"]
        for platform in ("sensor", "select"):
            assert list(entity[platform]["manager_inputh1function"]["state"]) == states, (language, platform)


async def test_each_setting_is_written_as_in_its_test(hass, fake, log, monkeypatch):
    """The value written on the installation, asked here: a confirmation first, the same telegram, read back."""
    monkeypatch.setattr(writer_module, "SIDE_EFFECT_DELAY", 3600)
    entry, writer = await writing(hass, fake, log)
    writer.guard.max_per_hour = 200
    await settled(hass, entry)
    assert OPENED <= set(writer.specs) and len(writer.specs) == 189
    assert not SHARED & set(writer.specs)
    for key in sorted(OPENED):
        spec, circuit = writer.specs[key], key.partition("/")[0]
        change, former = _written(key)[0], _written(key)[-1]["text"]
        if former == change["text"]:  # one of the two writes is recorded: from the next value
            assert key == "em2/DHWSwitchDiff"
            former = "-3.5"
        if not spec.on_step(value := _raw(spec, change)):  # 1.5 K, where the vendor tool offers 1, 2 and 3
            assert (key, value) == ("em2/RoomThermostatFunction", 1.5)
            change, former = _written(key)[-1], "2.0"
            value = _raw(spec, change)
        fake.reads[key] = former
        fake.writes.clear()
        with pytest.raises(ConfirmationPending) as pending:
            await writer.async_request(key, value, None, inline=True)
        assert fake.writes == [], key
        done = await writer.async_confirm(pending.value.pending_id, None)
        master = change["master"].replace(" ", "")
        assert done["result"] == "ok", key
        assert fake.writes == [("ff", circuit, f"{change['zz']}5023{len(master) // 2:02x}{master}")], key


def _raw(spec, reading: dict) -> float:
    value = reading["decoded"]["value"]
    return spec.raw_of_text(value) if isinstance(value, str) else value


# ---- an ebusd still on 4.8.0 -----------------------------------------------------------------------------------------

def _as_4_8(fake) -> None:
    """The files of 4.8.0: no write line for the 97 settings, four choices of the input H1."""
    for key in OPENED:
        unload(fake, key)
    now = ";".join(f"{raw}={name}" for raw, name in metadata_3_1()["messages"][H1]["fields"][0]["values"].items())
    before = ";".join(f"{raw}={name}" for raw, name in H1_4_8.items())
    lines = fake.definitions["ka"].splitlines()
    assert [line for line in lines if line.startswith(f"r,{H1.replace('/', ',')},")][0].count(now) == 1
    fake.definitions["ka"] = "\n".join(
        line.replace(now, before) if line.startswith(f"r,{H1.replace('/', ',')},") else line for line in lines)


async def test_an_ebusd_on_4_8(hass, fake, log, entity_registry_enabled_by_default):
    """The settings of before are written, the 97 are read only. The input H1, whose numbers have other names, is not read
    under a wrong one: a repair names it until the files are updated."""
    _as_4_8(fake)
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert len(writer.specs) == 92 and not OPENED & set(writer.specs)
    assert OPENED - set(writer.not_writable) <= {H1}
    # it has the installer level, which 41 settings of before need: the reason is its files, not the level
    assert sum(writer.hub.model.messages[key].write.level == INSTALL_LEVEL for key in writer.specs) == 46  # 41, the two of 4.9.3, the three of 5.0.0
    assert {writer.not_writable[key] for key in OPENED & set(writer.not_writable)} == {
        "ebusd did not load its write definition"}
    assert [(m.key, m.reason) for m in hub.mismatches] == [(H1, "differs")]
    issue = ir.async_get(hass).async_get_issue(DOMAIN, f"definitions_mismatch_{entry.entry_id}")
    assert issue.translation_placeholders["messages"] == H1
    # read as before, and nothing sent when one is asked for
    assert state_of(hass, entry, "fs1/OperatingMode/value").state not in ("unknown", "unavailable")
    with pytest.raises(WriteRefused) as refused:
        await writer.async_write("fs1/OperatingMode", 3, None, confirmed=True)
    assert refused.value.code == "not_writable" and fake.writes == []


# ---- through the bridge ----------------------------------------------------------------------------------------------

@pytest.mark.parametrize("bridge", ["4.8.0", "4.9.0"])
async def test_through_the_bridge(hass, bridge):
    """The bridge says of each setting whether it takes a write (`mqtt_level`). One on 4.8.0 (0.6.9) calls the 97 read only:
    refused here, before anything is published, and the settings of before are written."""
    model = Model.load()
    levels = {m.key: "readonly" if bridge == "4.8.0" and m.key in OPENED else
              "installer" if m.write.level == INSTALL_LEVEL else "user"
              for m in model.messages.values() if m.write is not None and m.kind == "setting"}
    entry, bus, patches = await _mqtt(hass, bridge, CIRCUITS, levels=levels)
    try:
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        registry = er.async_get(hass)
        assert not ir.async_get(hass).issues
        assert registry.async_get_entity_id("select", DOMAIN, f"{entry.entry_id}_em2/OperatingMode/value")
        bus.emit("weishaupt/em2/state", {"OperatingMode": "HeatingProgram1", "RoomNormalTemp": 21.0, "RoomSetbackTemp": 18.0})
        await hass.async_block_till_done()
        with patch.object(writer, "_check_room_unit", AsyncMock()), \
                patch.object(writer, "_publish_and_wait", AsyncMock(return_value={"status": "ok"})) as asked:
            if bridge == "4.8.0":
                for key in sorted(OPENED):
                    spec = writer.specs[key]
                    with pytest.raises(WriteRefused) as refused:
                        await writer.async_write(key, spec.minimum, None, confirmed=True)
                    assert refused.value.code == "not_writable", key
                asked.assert_not_awaited()
            else:
                assert (await writer.async_write("em2/OperatingMode", 3, None, confirmed=True))["result"] == "ok"
                asked.assert_awaited_once()
            asked.reset_mock()
            assert (await writer.async_write("em2/RoomNormalTemp", 21.5, None))["result"] == "ok"
            asked.assert_awaited_once()
    finally:
        await _close(hass, entry, patches)
