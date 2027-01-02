"""The model built from the metadata file, and its comparison with what ebusd loaded."""
import json
import re
import subprocess
import sys
from pathlib import Path

import pytest
from defs471 import GB_KEYS, GB_SETTINGS

from defs31 import release_of
from weishaupt_core.ebusd import parse_definitions, parse_info
from weishaupt_core.model import ON_OFF, Model, _message, loaded_circuits, single_setting, slug
from test_definitions_4_2 import PROMOTED
from test_definitions_4_6 import ADDED as ADDED_4_6
from test_definitions_4_7 import ADDED as ADDED_4_7, NEW_CIRCUITS as NEW_CIRCUITS_4_7

ROOT = Path(__file__).resolve().parent.parent
DATA = Path(__file__).resolve().parent / "data"


@pytest.fixture(scope="module")
def model():
    return Model.load()


@pytest.fixture
def loaded(golden):
    return {circuit: parse_definitions(text) for circuit, text in golden["definitions"].items()}


def test_model_of_the_release(model):
    assert release_of(model.version) == "5.0.0"
    # 3.1.0: fs1/SystemWeekday, 2 messages of ga12 and 4 of ga315; 3.1.1: ob/SensorValues; 3.1.2: ob/PumpLoad;
    # 3.2.1: Inputs and Outputs of bc1 and bc2; 3.3.0: 162 of the boilers C and D (36 each, the file of bc1 and
    # bc2) and of the heating modules 4 to 8 (18 each); 3.4.0: 7 of the WRSol solar controller; 3.5.0: 2 of ga315
    # (InstallerParameters2 and 3, P20 and P30 from the EEPROM); 3.7.0: 5 EEPROM reads of ga12 (2, 3) and ga315
    # (0, 4, 5), the WRSol's 7 renamed (`sol` to `wrsol`, not counted again); 3.8.0: the WRSol's pump speed;
    # 3.9.0: 27 read-only messages (25 settings of ka, em2, em3 and the room units, 2 of the WRSol), `ErrorId` of
    # em1 and fs1 to fs3 renamed `HistorySelector` (not counted again)
    # 4.0.0: 326 hypotheses (status hypothesis, level NOT_YET_CONFIRMED), read by the bridge's experimental reads
    # only: 61, and from 4.0.0-rc.1 the 240 of the remote control WCM-FB (fs1, fs2) and 25 of the WTC-A automat;
    # 4.0.0: 3 read-only messages of the automat 03.06 of the WTC 15-A (ga306); 4.1.0: 47 more hypotheses, among
    # them three grouped register reads of the oil automat (ob/BurnerStartsPair, BurnerHoursPair, OilConsumptionPair)
    # 4.2.0: those three are alternates, 42 hypotheses are public, 6 new ones (em2, em3)
    # 4.3.0: InstallerParameters6 to 9 of the four gas boilers; 4.4.0: fs1/RoomSensorCorrection, 2 hypotheses (wrsol)
    # 4.5.0: 173 of fs4 (5 of them hypotheses), one WRSol hypothesis public
    # 4.7.0: heating circuits 5 to 8, boiler 5, the automats of the WTC-A and the WTC-OB at the places 2 to 5
    # 4.7.1: 27 hypotheses of the automat 03.15 are public, 3 more are alternates (not messages)
    # 4.8.0: the automat 02.16 of the WTC-A (ga216: 1 public, 44 hypotheses), 21 more hypotheses public (ga12, ga315),
    # 124 more hypotheses of the manager and the room units
    # 4.9.0: the hot-water setpoint in force of the WTC-GB (5 hypotheses) is an alternate, or gone on boiler E; one more of
    # the WRSol. Nothing public is added or removed: 97 more settings are written
    # 28 settings of the boilers WTC-GB 1 and 2, each in a message of its own
    assert len(model.messages) == 3593 and len(model.hypotheses) == 1044
    assert sorted(model.devices) == ["boiler1", "boiler2", "boiler3", "boiler4", "boiler5", "gas-boiler-a",
                                     *(f"gas-boiler-a-{n}" for n in range(2, 6)), "gas-boiler-a-early", "manager",
                                     "module2", "module3", "module4", "module5", "module6", "module7", "module8",
                                     "oil-boiler", *(f"oil-boiler-{n}" for n in range(2, 6)),
                                     *(f"room{n}" for n in range(1, 9)), "solar", "solar-module", "system"]
    assert {c.circuit for c in model.devices["manager"].circuits} == {"ka", "em1"}
    # 0.8.0 group metadata: stored_only on room-unit DHW/circulation programs and pointer on boiler fault histories
    assert model.groups["fs1/dhw_stored"].stored_only is True
    assert model.groups["fs2/circulation_stored"].stored_only is True
    assert model.groups["em1/dhw"].stored_only is False
    assert model.groups["fs1/heating1"].stored_only is False
    ptr = model.groups["bc1/fault_history"].pointer
    assert ptr is not None and (ptr.message, ptr.field, ptr.base, ptr.step) == ("FaultHistoryPointer", "value", 513, 8)


def test_real_ebusd_loaded_what_the_metadata_describes(model, loaded):
    """Every message of the metadata, compared with the release as a real ebusd loaded it: no difference. The
    recorded ebusd scanned gas boilers, so it holds no file of the oil boiler, whose address is that of boiler 1."""
    circuits = {circuit for circuit, definitions in loaded.items() if definitions}
    assert "ob" not in circuits and len(circuits) == 10
    assert model.compare(circuits, loaded) == []


def test_missing_and_different_definitions_are_found(model, fake):
    fake.remove_message("ka/BlockingTime")
    fake.edit_message("bc1/SupplyTemp", ",SIN,10,", ",UCH,10,")
    fake.edit_message("bc1/ReturnTemp", ",SIN,10,", ",SIN,,")
    fake.edit_message("bc1/Counters", "burnerstarts", "starts")
    fake.edit_message("fs1/RoomTemp", "°C", "K")
    fake.edit_message("ka/DHWLoadingPriority", "2=Parallel", "2=Other")
    loaded = {circuit: parse_definitions(text) for circuit, text in fake.definitions.items()}
    found = {m.key: (m.reason, m.detail) for m in model.compare({c for c, d in loaded.items() if d}, loaded)}
    assert sorted(found) == ["bc1/Counters", "bc1/ReturnTemp", "bc1/SupplyTemp", "fs1/RoomTemp",
                             "ka/BlockingTime", "ka/DHWLoadingPriority"]
    assert found["ka/BlockingTime"] == ("missing", "")
    assert found["bc1/SupplyTemp"] == ("differs", "value: type UCH, expected SIN")
    assert "divisor" in found["bc1/ReturnTemp"][1] and "unit" in found["fs1/RoomTemp"][1]


def test_a_circuit_ebusd_did_not_load_is_all_missing(model):
    found = model.compare({"bc2"}, {})
    assert len(found) == 46 + len(GB_SETTINGS) and {m.reason for m in found} == {"missing"}  # 3.2.1: Inputs and Outputs; 4.2.0: P32; 4.3.0: 4; 4.6.0: 3; 4.7.0: P34; 4.11.0: P10


def test_present_devices(model, golden):
    info = parse_info(golden["info"])
    slaves = {a.address for a in info.addresses.values() if a.role == "slave" and not a.own}
    loaded = loaded_circuits({a.address: a.files for a in info.addresses.values() if a.address in slaves})
    assert sorted(model.present_devices(slaves, loaded)) == ["boiler1", "boiler2", "manager", "module2", "module3",
                                                             "room1", "room2", "room3", "system"]
    # a device is there when ebusd loaded the file of its circuit at its address, not on a scan answer alone
    assert sorted(model.present_devices({"08", "15"}, {"08": {"bc1"}})) == ["boiler1", "system"]
    assert sorted(model.present_devices({"08", "15"}, {"08": {"bc1"}, "15": {"ka"}})) == ["boiler1", "manager",
                                                                                         "system"]
    assert sorted(model.present_devices({"50"}, {"50": {"em1"}})) == ["manager", "system"]  # its own circuit alone
    assert model.present_devices({"50"}) == {} and model.present_devices({"03", "99"}) == {}
    # upstream's Wolf file at 08 (an automat software without a file of its own): no Weishaupt device
    # (the broadcast's device stays: `KaStatus` decodes its status broadcast)
    assert sorted(model.present_devices({"08"}, {"08": {"hc"}})) == ["system"]
    assert model.present_devices({"08"}, {"08": set()}) == {}
    assert sorted(model.present_devices({"08", "15"}, {"08": {"hc"}, "15": {"ka"}})) == ["manager", "system"]


def test_entities(model):
    keys = [e.key for e in model.value_entities] + [e.key for e in model.group_entities]
    assert len(keys) == len(set(keys))
    by_key = {e.key: e for e in model.value_entities}
    flow = by_key["bc1/SupplyTemp/value"]
    assert (flow.platform, flow.kind, flow.enabled_default, flow.diagnostic) == ("sensor", "live", True, False)
    assert flow.translation_key == "boiler_supplytemp" and flow.name["en"] == "Flow temperature (i35)"
    flame = by_key["ka/Boiler1Status/flame"]
    assert flame.platform == "binary_sensor" and flame.field.values == ON_OFF
    assert {k: flame.name[k] for k in ("en", "fr")} == {"en": "Boiler 1 status – Flame", "fr": "État de la chaudière 1 – Flamme"}
    phase = by_key["ka/Boiler1Status/operatingphase"]
    assert phase.options["BurnerInOperation"] == "burner_in_operation"
    assert by_key["ka/BlockingTime/value"].diagnostic  # a setting, shown read-only
    assert not by_key["bc1/FaultCounters1/code57"].enabled_default
    # no entity for a guard field, a bit without meaning, a program slot, or a register read twice
    assert not [k for k in keys if k.endswith("/firstbyte") or "/ukn" in k or "HCProgram" in k]
    assert "em1/RoomNormalTemp/value" not in by_key and "ka/RoomNormalTemp/value" in by_key
    groups = {e.key: e for e in model.group_entities}
    # 22 weekly programs (4.5.0: 5 of fs4), 5 fault histories (the oil boiler's from 2.4.0, those of bc3 and bc4 from 3.3.0)
    # 4.7.0: 20 programs of fs5 to fs8, the fault histories of bc5 and ob_2 to ob_5
    assert len(groups) == 52
    assert not groups["fs1/group/heating1"].enabled_default and groups["bc1/group/fault_history"].enabled_default
    assert not by_key["ka/BlockingTime/value"].enabled_default and by_key["bc1/Counters/burnerstarts"].enabled_default
    enabled = [e for e in list(model.value_entities) + list(model.group_entities) if e.enabled_default]
    # of 720 (715 before 3.1.1): live values, states, operating counters, fault histories. 3.1.0: 12 of the status
    # of each gas boiler WTC-A (24), and the 5 flue gas sensors of the status, now the storage tank temperature,
    # created disabled. 3.1.1: the 6 values of the oil boiler's ob/SensorValues; 3.1.2: its ob/PumpLoad. 3.3.0: 128
    # of the boilers C and D and the heating modules 4 to 8, as those of bc1, bc2 and em3. 3.4.0: the 7 values of the
    # WRSol; 3.8.0: its pump speed; 3.9.0: its average pump speed and collector power (the 25 settings it adds are
    # created disabled). 4.0.0: the burner starts and hours of the automat 03.06 of the WTC 15-A (its 4 settings are
    # created disabled)
    # 4.2.0: 7 states it makes public (ka/OutputMFA1State and OutputVAState, ScreedDryingDay of em2 and em3,
    # CurrentStartOptimisation of fs1 to fs3)
    # 4.5.0: 9 of fs4 (heating circuit 4)
    # 4.6.0: the burner hours at the last service of the four WTC-GB, the three totals of the automat 03.06
    # 4.7.0: 210 of the new circuits, 44 of the boilers 3 and 4 as the manager reports them, 3 of the power demand of
    # each automat of the WTC-A and WTC-OB (9), the mixer of em2 and em3
    # 4.7.1: the three total counters of the automat 03.15, at its five addresses
    # 2.16.0: byte 6 of the boilers 3 and 4 as the manager reports them is created disabled, as for the boilers 1 and 2
    # 4.11.0: 18 of the solar controller WCM-SOL, the burner hours and starts of the automat 03.15 at its five addresses
    # 5.0.0: the error bit in the status of the automats 12.00 and 03.15
    assert len(enabled) == 754
    assert not [e.key for e in enabled if e.key.endswith("Status/storagetemp")]
    # the oil boiler's: 28 values of its own messages (3.1.1: 6 of ob/SensorValues; 3.1.2: ob/PumpLoad) and 14 of
    # its status broadcast `ob/Status` (3.0.0; 3.1.0 without byte 6)
    assert len([e for e in enabled if e.key.startswith("ob/")]) == 45  # 4.7.0: ob/PowerDemand


def test_no_written_setting_becomes_anything_else_than_a_sensor(model):
    """The value of a writable setting stays a sensor; the number entity comes on top, with writes enabled."""
    writable = [e for e in model.value_entities if e.message.writable]
    assert len(writable) == 193 + len(GB_KEYS) and {e.platform for e in writable} == {"sensor", "binary_sensor"}
    # 4.9.0: 97 more; 4.9.3: the hot-water switching differential of fs1 and fs3; 4.10.0: P42 of the WTC-A 03.15
    assert {e.message.key for e in writable if e.platform == "binary_sensor"} == {
        f"{circuit}/{name}" for circuit in ("ka", "fs1", "fs3") for name in ("CircWithLegionella", "LegionellaSolar")} | {
        "bc1/PumpContinuous", "bc2/PumpContinuous"}
    # the date and time broadcast has no read: no sensor
    assert not [e for e in model.value_entities if e.message.key == "broadcast/Datetime"]


P42 = "ga315/PumpSpeedMin"


def test_one_number_per_writable_register(model):
    """131 numbers, 51 selects and 3 times of day for 186 writable settings (4.9.0: 97 more; 4.9.3: 2; 3.1.0: ka/DeCoupleMaxTemp; 4.0.0-rc.2: the six holiday dates
    of room unit 2 kept by room unit 1, read only): the system manager's own circuit (em1, address 50) reads three registers
    of the system manager (ka, 15). Where both are writable (maximum flow temperature) the number of ka is the
    one; where only em1 is (normal and setback room temperature) the number writes through em1 and has the name
    of the sensor of ka."""
    writable = {k for k, m in model.messages.items() if m.writable and single_setting(m) is not None}
    assert P42 in writable
    assert GB_KEYS <= writable
    writable -= {P42, *GB_KEYS}  # 4.10.0: a setting of a boiler has no entity to set it, only the panel
    numbers = {n.message.key: n for n in model.number_entities}
    selects = {n.message.key: n for n in model.select_entities}
    # from 3.0.0 the control variation of the three room units is a value list: three selects, not numbers
    times = {n.message.key for n in model.time_entities}
    assert len(writable) == 195 and len(numbers) == 134 and len(selects) == 57
    assert times == {f"{circuit}/LegionellaStartTime" for circuit in ("ka", "fs1", "fs3")}
    assert {"fs1/ControlVariation", "fs2/ControlVariation", "fs3/ControlVariation"} <= set(selects)
    variation = selects["fs1/ControlVariation"]
    assert variation.options == {"constant_flow": "0", "outside": "1", "outside_and_room": "2", "room": "3"}
    assert variation.option_labels("fr")["outside_and_room"] == "Extérieur et ambiance"
    assert writable - set(numbers) - set(selects) - times == {"em1/SupplyMaxTemp"}
    day = selects["ka/DHWLegionellaDay"]
    assert day.options["monday"] == "1" and day.option_labels("fr")["off"] == "Arrêt"
    assert numbers["em1/RoomNormalTemp"].translation_key == "manager_roomnormaltemp"
    assert numbers["ka/SupplyMaxTemp"].translation_key == "manager_supplymaxtemp"


def test_slug():
    assert slug("BurnerInOperation") == "burner_in_operation"
    assert slug("off") == "off" and slug("StandbyCheckFan") == "standby_check_fan"


def test_translations_are_generated_from_the_metadata():
    """translations/*.json are exactly what scripts/vendor_metadata.py generates: no hand edit, no drift."""
    result = subprocess.run([sys.executable, str(ROOT / "scripts" / "vendor_metadata.py"), "--check"],
                            capture_output=True, text=True, check=False)
    assert result.returncode == 0, result.stdout + result.stderr


def test_translations_cover_every_entity(model):
    for language in ("en", "fr"):
        text = json.loads((ROOT / "custom_components/weishaupt/translations" / f"{language}.json").read_text())
        for entity in model.value_entities:
            item = text["entity"][entity.platform][entity.translation_key]
            assert item["name"] == entity.name[language]
            assert set(item.get("state", {})) == set((entity.options or {}).values())
        for device in model.devices:
            assert text["device"][device]["name"]
    english = json.loads((ROOT / "custom_components/weishaupt/translations/en.json").read_text())
    french = json.loads((ROOT / "custom_components/weishaupt/translations/fr.json").read_text())

    def keys(node, prefix=""):
        return {f"{prefix}{k}" if not isinstance(v, dict) else None for k, v in node.items()} | {
            key for k, v in node.items() if isinstance(v, dict) for key in keys(v, f"{prefix}{k}.")}
    assert keys(english) == keys(french)


def test_value_list_labels_come_from_the_metadata(model):
    phase = next(e for e in model.value_entities if e.key == "ka/Boiler1Status/operatingphase")
    assert phase.option_labels("en")["burner_in_operation"] == "Burner in operation"
    assert phase.option_labels("fr")["burner_in_operation"] == "Brûleur en service"
    french = json.loads((ROOT / "custom_components/weishaupt/translations/fr.json").read_text())
    priority = french["entity"]["sensor"]["manager_dhwloadingpriority"]
    assert priority["name"] == "Priorité de la charge ECS"
    assert priority["state"] == {"priority": "Priorité", "sliding": "Mobile", "parallel": "Parallèle"}


def test_renamed_message(model):
    renamed = [e for e in model.value_entities if e.former_key]
    # 3.0.0: the two power-request bits of the boiler status, on the manager's view of each boiler and the broadcast
    bits = [("powerrequesttaken", "burnerstatus"), ("powerrequested", "fan")]
    found = [(e.key, e.former_key) for e in renamed]
    parameters = [(key, former) for key, former in found if re.fullmatch(r"ob(_[2-5])?/ParameterA\d\d/value", former)]
    expected = [
        # 3.2.0: the oil boiler's water pressure, a field and a message (read only: sensors)
        ("ob/SensorValues/waterpressure", "ob/SensorValues/systempressure"),
        ("ob/WaterPressureMin/value", "ob/SystemPressureMin/value"),
        *((f"ka/Boiler{n}Status/{new}", f"ka/Boiler{n}Status/{old}") for n in (1, 2, 3, 4) for new, old in bits),
        ("ka/DHWLoadingPriority/value", "ka/DHWOperationMode/value"),
        ("ka/DHWExcessTemp/value", "ka/DHWExceeded/value"),
        # 3.9.0: register 2970 of the system manager and the room units is the history selector (read only)
        ("em1/HistorySelector/value", "em1/ErrorId/value"),
        *(entry for room in (f"fs{n}" for n in range(1, 9)) for entry in (
            (f"{room}/HistorySelector/value", f"{room}/ErrorId/value"),
            *((f"{room}/Holiday{edge}Year/value", f"{room}/Holiday{edge}Third/value") for edge in ("Start", "End")))),
        # 4.7.0: the oil boilers at the places 2 to 5 share the fields of `ob`, not the former name of its message
        *((f"ob_{n}/SensorValues/waterpressure", f"ob_{n}/SensorValues/systempressure") for n in range(2, 6)),
        # 3.7.0: the WRSol's circuit `sol` becomes `wrsol`, its tank temperatures Storage… (sensors TSO / TSU)
        *((f"wrsol/{new}/value", f"sol/{old}/value") for new, old in (
            ("StorageTopTemp", "BufferTopTemp"), ("StorageBottomTemp", "BufferBottomTemp"),
            ("CollectorTemp", "CollectorTemp"), ("YieldPartial", "YieldPartial"), ("YieldTotal", "YieldTotal"),
            ("CollectorPumpHours", "CollectorPumpHours"), ("CollectorMaxTemp", "CollectorMaxTemp"))),
        *((f"broadcast/KaStatus/{new}", f"broadcast/KaStatus/{old}") for new, old in bits),
        # 4.11.0: the solar controller WCM-SOL shares the fields of `ka/Boiler1Status`; it had no entity before
        *((f"wcmsol/Boiler1Status/{new}", f"wcmsol/Boiler1Status/{old}") for new, old in bits),
        # 5.0.0: the status of the WTC-A, and fifteen parameters of the oil boiler at its five places
        *((f"{c}/Status/{new}", f"{c}/Status/{old}") for c in ("ga12", "ga315") for new, old in (
            ("error", "ukn2_8"), ("burnerheating", "burnerrunning"), ("frostprotection", "ukn3_5"), ("dhwoperation", "ukn3_8"))),
        # 5.0.0: four bits of the gas boilers WTC-GB
        *((f"bc{n}/{new}", f"bc{n}/{old}") for n in range(1, 6) for new, old in (
            ("Inputs/inputh1", "Inputs/ukn4"), ("Inputs/inputh2", "Inputs/ukn5"),
            ("Outputs/mfa2", "Outputs/ukn5"), ("Outputs/pump", "Outputs/ukn6"))),
        *parameters]
    assert len(parameters) == 75
    assert len(found) == len(expected) and set(found) == set(expected)
    assert "ka/DHWOperationMode" not in model.messages and "ka/DHWExceeded" not in model.messages
    assert "ob/SystemPressureMin" not in model.messages


def test_fixtures_of_the_release(model, golden):
    """The fixtures file (schema 2): telegrams captured on a bus, for all 668 readable messages of 1.0.0.
    Each has as many values as the metadata has fields, the values the evidence states, and the answer the
    simulated ebusd replays for a message is the text of one of its captured telegrams, as the real ebusd
    gave it again when recorded."""
    fixtures = json.loads((DATA / "fixtures.json").read_text())
    assert fixtures["schema"] == 2 and fixtures["definitions"]["version"] == model.version
    # 4.1.0: the fixtures also hold readings of the alternates (the level `service`, not in `messages`, ignored by
    # the integration): 78 of 64 alternates (4.7.1: 4 of the 3 of ga315; 4.8.0: 6; 4.9.0: 4 more of two programs of ka; 4.9.1: 2 of the clock of fs1; 4.9.2: 4 of the flow temperature at fs1; 4.11.0: 8 of the 4 of ga216), checked against the alternates' own fields below
    metadata = json.loads((ROOT / "custom_components" / "weishaupt" / "metadata.json").read_text(encoding="utf-8"))
    alternates = {key: _message(key, a) for key, a in metadata["alternates"].items()}
    of_alternates = [r for r in fixtures["readings"] if f"{r['circuit']}/{r['message']}" in alternates]
    assert len(of_alternates) == 93 and {f"{r['circuit']}/{r['message']}" for r in of_alternates} == {
        key for key in alternates if not key.startswith("ob_")  # 4.7.0: no oil boiler 2 to 5 was read
        and not key.endswith("/AutomatDHWSetpoint")  # 4.9.0: read inside longer requests only
        and (not key.startswith("fs") or key.startswith("fs1/"))}  # 4.8.0: read on one room unit at 35
    # 4.7.1: a wrong answer of the total counters, which ebusd refuses: no text, no value
    refused = [r for r in fixtures["readings"] if "error" in r]
    assert [(r["circuit"], r["message"], r["case"]) for r in refused] == [("ga315", "TotalCounters", "refused")]
    answered = [r for r in fixtures["readings"] if r not in refused]
    readings = [r for r in answered if r not in of_alternates]
    # the date and time broadcast has no read; the hypotheses of 4.0.0 are what the experimental reads are for
    read = {k for k, m in model.messages.items() if (m.read or m.passive) and not m.experimental}
    captured = {f"{r['circuit']}/{r['message']}" for r in readings}
    # 3.1.0: 30 more telegrams (the gas boilers WTC-A, a third party's oil boiler status, the room unit's weekday,
    # writes of the de-couple maximum) of 6 more messages; 3.1.1: one of ob/SensorValues, a third party's; 3.1.2:
    # two of ob/PumpLoad (pump off, pump just started), a third party's; 3.2.1: 10 of the input and output bits of
    # the gas boilers (4 of bc1/Inputs, 5 of bc1/Outputs, 1 of bc2/Outputs), a read and a write of the de-couple
    # minimum (the write test of its new range); 3.2.0 renamed ob/SystemPressureMin, the same reading; 3.2.3: 2 of
    # ga315/SupplyMinTemp and OutsideTempCorrection, a third party's, with the corrected request (the panel's values); 3.4.0: the 7 reads of the WRSol, one per message;
    # 3.7.0: 7 more telegrams of messages already captured, the WRSol's under its new circuit; 3.8.0: 20 more, 2 of
    # the WRSol's pump speed (a new message) and 18 of messages already captured (a second WTC-OB installation)
    # 3.9.0: 11 more, 7 of the WRSol's average pump speed and collector power, 4 of settings it adds (ka/DHWMaxTemp,
    # BuildingConstruction of fs1 and fs3, fs1/ReducedOperation); the four ErrorId readings are HistorySelector's
    # 4.0.0: 6, two of each of the three messages of the automat 03.06 of the WTC 15-A (ga306), a third party's
    # 4.1.0: 5 of oil boiler messages already captured (SupplyTemp twice, OperatingStatistics1 and 2,
    # FaultHistoryPointer), a second WTC-OB read beside its panel, with the readings of the alternates
    # 4.2.0: 24 more, 7 messages it makes public (ka/OperatingMode, FlowDifferential, ErrorStatus, ScreedDryingFunction),
    # em4/SupplyHCTemp and 16 of messages already captured
    # 4.3.0: 8 more, InstallerParameters6 to 8 of bc1 and bc2 (new messages) and one of each settings message of ga306
    # 4.4.0: fs1/RoomSensorCorrection
    # 4.5.0: 16 more, of which 11 of fs4: what a heating module at 1c answers
    # 4.6.0: 23 more, the 16 new messages below among them
    # 4.7.0: 13 more, P34 of bc1 and bc2, three messages of the automat 03.06, the summer/winter changeover set to off
    # 4.7.1: 15 more: 6 of three messages of ga315 it makes public (TotalCounters, AutomatFlueGasTemp, AutomatIonisation),
    # 5 of the room units 96.22 (three of them without a value, `-`), one of a heating module 23.05, 3 heat demands
    # 4.8.0: 8 more: 7 of the three messages of ga315 it makes public (fan speed, pump signal and its range), one of
    # fs1/SupplyMinTemp
    # 4.9.0: 505 more, 395 of them the changes and read-backs of the 97 settings it opens; 51 more messages have a telegram
    # 4.9.1: 13 more: 9 of the three messages of ga315 it makes public, 3 of its status, a heat demand
    # 4.9.3: 4 writes of the hot-water switching differential of fs1 and fs3; 4.10.0: P42 and P43 of ga315
    # 4.11.0: 55 more: 20 of the ten readings of ga216 it makes public, I40 and I41 of ga315, P10 of bc1 and bc2, the status a
    # WCM-SOL receives, 14 parameters of the oil boiler,
    # 4 of the user settings of ga216 and ga315, 12 of messages already captured
    # 4.12.1: 4 of ga315 beside its panel; 4.13.0: 17 of ga12, its seven requests for stored settings and the two readings
    # it makes public, captured for the first time, and 4 of its status
    # 5.0.0: the writes of the boiler sequences (8) and of the input H1 of the modules (4), the demand bits of ga12 (3)
    assert len(readings) == 1971 and len(captured) == 920
    # the oil boiler's readings are a third party's: 29 of its messages (43 before 4.11.0) (fault memory entries, some parameters)
    # were not captured (the installer parameters of the WTC-A 12.00 are, from 4.13.0);
    # every other readable message was
    uncaptured = read - captured
    # (3.2.1: bc2/Inputs, read only on bc1 as a burner started and stopped, bc2 being off; 3.3.0: the 162 messages
    # of bc3, bc4 and em4 to em8, an installation of that size not read yet, the files of bc1, bc2 and em2 or em3)
    # 4.7.0: the circuits of a larger installation, and what ebusd holds in a cascade only
    uncaptured = {key for key in uncaptured if key.split("/")[0] not in NEW_CIRCUITS_4_7}
    assert ADDED_4_7 & uncaptured == ADDED_4_7 - {
        "bc1/ShortCycleLock", "bc2/ShortCycleLock", "ka/LegionellaSolar",  # 4.7.1: two of fs1; 4.9.0: ka, fs2 and fs3
        *(f"fs{n}/{name}" for n in (1, 2, 3) for name in ("LegionellaSolar", "CircWithLegionella"))}
    uncaptured -= ADDED_4_7
    new = {"bc3", "bc4", "em4", "em5", "em6", "em7", "em8", "fs4"}  # 4.5.0: fs4, read on a module only
    assert len([key for key in uncaptured if key.split("/")[0] in new]) == 169 + 157 + 2  # 4.6.0: 8, 6 of them hypotheses again in 4.7.0; 4.2.0: em4/SupplyHCTemp; 4.3.0: 8; 4.5.0: 157 of fs4
    uncaptured = {key for key in uncaptured if key.split("/")[0] not in new}
    # 3.5.0: the two EEPROM reads of ga315, of which the fixtures hold no telegram; 3.7.0: five more EEPROM reads
    # of the WTC-A automats (ga12 2 and 3, ga315 0, 4 and 5), none in the fixtures either
    # 3.9.0: 21 of the 25 settings it adds, read by the vendor tool's own request (`09 02`), not with the
    # definitions' (the fixtures hold 4 of them); 4.9.0: 16 more read in the write tests, 5 left
    added = {"em2/PumpControl", "em3/PumpControl", "fs1/RoomSensorConfig", "fs2/ReducedOperation", "fs3/RoomSensorConfig"}
    added |= PROMOTED - captured  # 4.2.0: 35 of its 42 had no telegram in the fixtures; 4.9.0: 12
    assert added <= uncaptured and len(PROMOTED - captured) == 12
    # 4.3.0: InstallerParameters9 of the two boilers, which ebusd does not offer with their flue gas damper
    added |= {"bc1/InstallerParameters9", "bc2/InstallerParameters9"}
    # 4.6.0: new or no longer hypotheses, not answered yet to the definitions' own request
    added_4_6 = ADDED_4_6 & uncaptured
    assert added_4_6 == {
        "bc2/BurnerHoursAtService", "fs2/DHWSwitchDiff"}  # 4.9.0: 7 more were read; 4.9.3: fs1 and fs3; 4.13.0: 8 to 11 of ga12; 4.7.0: the three of ga306 are captured (a third party's)
    uncaptured -= added | added_4_6
    # 4.6.0: the five of ga315 are captured (a third party's)
    # 4.8.0: the user settings of the WTC-A automats, of which the fixtures hold no telegram
    # (4.11.0: those of ga216 and ga315 are captured)
    settings = {"ga12/UserSettings", *GB_KEYS}  # the settings of a WTC-GB are captured with InstallerParameters1 to 8
    assert settings <= uncaptured
    uncaptured -= settings
    assert len(uncaptured) == 30 and {key.split("/")[0] for key in uncaptured} == {"ob", "bc2"}
    assert not [key for key in uncaptured if key.startswith("ga12/")]  # 4.13.0: its stored settings are captured
    assert {key for key in uncaptured if key.startswith("bc2/")} == {"bc2/Inputs"}
    texts: dict[str, set[str]] = {}
    for reading in answered:
        key = f"{reading['circuit']}/{reading['message']}"
        message = model.messages.get(key) or alternates[key]
        values = reading["text"].split(";")
        assert len(values) == len(message.fields), key
        texts.setdefault(key, set()).add(reading["text"])
        for name, expected in reading["expect"].items():
            text = values[message.field(name).index]
            if expected is None:
                assert text == "-", key
            elif isinstance(expected, (int, float)):
                assert abs(float(text) - expected) < 0.05, key  # the record's precision
            else:
                assert text == expected, key
        if reading.get("case") == "first-byte-not-zero":
            assert values[message.guard.index] != "0"
    assert set(golden["reads"]) <= captured  # every golden read has a matching captured fixture
    for key, text in golden["reads"].items():
        assert text in texts[key], key
    # 3.2.1 captured a read of the de-couple minimum (its write test): decoded here now
    assert golden["reads_not_decoded_here"] == ["fs1/DHWSwitchDiff", "fs3/DHWSwitchDiff", "ka/DHWSwitchDiff", "ka/RegulationP"]
