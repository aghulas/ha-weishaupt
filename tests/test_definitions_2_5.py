"""Definitions 2.5.x (shipped from 1.8.0): nine read-only messages of the oil boiler WTC-OB, two labels changed, the
meaning of `ControlVariation` no longer open. Against the files of 2.4.0 (`tests/data/release-2.4.0`; 2.4.1 differs
from it in Dutch and German comments only), no entity of a gas installation or of an oil boiler changes its key, so
no unique id changes: the nine new messages add one entity each. Nothing goes to a bus."""
from __future__ import annotations

import json
from pathlib import Path

import pytest
from homeassistant.components.sensor import SensorDeviceClass, SensorStateClass
from homeassistant.helpers import entity_registry as er

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.panel import _fault_entry
from defs471 import GB_KEYS
from test_oil_boiler import _mqtt_entry
from defs31 import release_of
from weishaupt_core.model import Model
from test_definitions_4_2 import PROMOTED
from test_definitions_4_3 import ADDED as ADDED_4_3
from test_definitions_4_6 import ADDED as ADDED_4_6, LONGER as LONGER_4_6
from test_definitions_4_7 import ADDED as ADDED_4_7, NEW_CIRCUITS as NEW_CIRCUITS_4_7

RELEASE = Path(__file__).resolve().parent / "data" / "release-2.4.0"
NEW = {"Load", "OutsideWeightedTemp", "HeatDemandTemp", "FlueGasTemp", "OutsideTemp", "DHWTemp", "PumpStatus",
       "ErrorStatus", "SupplyMaxTemp"}
NEW_3_3 = {"bc3", "bc4", "em4", "em5", "em6", "em7", "em8"}
NEW_3_4 = {"sol", "wrsol"}  # 3.7.0 names the circuit `wrsol`


@pytest.fixture(scope="module")
def before() -> Model:
    return Model.from_dict(json.loads((RELEASE / "weishaupt-metadata-2.4.0.json").read_text(encoding="utf-8")))


@pytest.fixture(scope="module")
def after() -> Model:
    return Model.load()


def _entities(model: Model) -> dict[str, str]:
    """Key of every entity the metadata gives (the unique id is `<entry id>_<key>`) -> its translation key."""
    out: dict[str, str] = {}
    for description in (*model.value_entities, *model.setting_entities):
        out[description.key] = description.translation_key
    for group in model.group_entities:
        out[group.key] = group.translation_key
    return out


def _of_3_0(key: str) -> bool:
    """What definitions 3.0.0 renamed (the holiday years, the two power-request bits of the boiler status) or added
    (the status broadcast as `ka/Status` and `ob/Status`): tested in test_definitions_3_0.py."""
    circuit, message, field = key.split("/")
    return message.startswith(("HolidayStartThird", "HolidayEndThird", "HolidayStartYear", "HolidayEndYear")) \
        or key.startswith(("ka/Status/", "ob/Status/")) \
        or (f"{circuit}/{message}" in ("broadcast/KaStatus", "ka/Boiler1Status", "ka/Boiler2Status")
            and field in ("fan", "burnerstatus", "powerrequested", "powerrequesttaken"))


def _of_3_1(key: str) -> bool:
    """What definitions 3.1.0 renamed (byte 6 of the boiler status: `fluegastemp` to `storagetemp`, no
    `renamed_from`) or added (the gas boilers WTC-A, the weekday of room unit 1): tested in test_storage_tank.py,
    test_gas_boiler_a.py. 3.1.1 and 3.1.2 add the oil boiler's ob/SensorValues and ob/PumpLoad:
    test_oil_boiler_sensor_values.py, test_oil_boiler_pump_load.py."""
    circuit, message, field = key.split("/")
    return field in ("fluegastemp", "storagetemp") and message.endswith("Status") \
        or circuit in ("ga12", "ga315") or key == "fs1/SystemWeekday/value" \
        or f"{circuit}/{message}" in ("ob/SensorValues", "ob/PumpLoad")


def _of_3_2(key: str) -> bool:
    """What definitions 3.2.0 renamed (the oil boiler's `SystemPressureMin`, `renamed_from`: its entity moves) or 3.2.1
    added (the input and output bits of the gas boilers): tested in test_definitions_3_2.py."""
    circuit, message, _ = key.split("/")
    return f"{circuit}/{message}" in ("ob/SystemPressureMin", "ob/WaterPressureMin") \
        or (circuit in ("bc1", "bc2") and message in ("Inputs", "Outputs"))


def _of_3_3(key: str) -> bool:
    """What definitions 3.3.0 added: the boilers C and D of a cascade (`bc3`, `bc4`) and the heating modules 4 to 8
    (`em4` to `em8`): tested in test_definitions_3_3.py."""
    return key.split("/")[0] in NEW_3_3


def _of_3_4(key: str) -> bool:
    """What definitions 3.4.0 added: the WRSol solar controller (`sol`): tested in test_definitions_3_4.py."""
    return key.split("/")[0] in NEW_3_4


# what definitions 3.9.0 added (read-only settings of the system manager, the heating modules 2 and 3 and the room
# units) or renamed (`ErrorId`, the history selector, `renamed_from`: its entity moves); tested in
# test_definitions_3_9.py
ADDED_3_9 = {"ka": {"DHWMaxTemp", "DHWMaxLoad", "OutputMFA1Function", "OutputMFA2Function", "OutputVAFunction",
                    "InputH1Function", "InputN1Signal", "SequenceChange"},
             **{em: {"NormalSupplyTemp", "SetbackSupplyTemp", "ReducedOperation", "PumpControl", "SolarYieldHC"}
                for em in ("em2", "em3")},
             "fs1": {"ReducedOperation", "BuildingConstruction", "RoomSensorConfig"}, "fs2": {"ReducedOperation"},
             "fs3": {"ReducedOperation", "BuildingConstruction", "RoomSensorConfig"}}


def _of_3_9(key: str) -> bool:
    circuit, message, _ = key.split("/")
    return message in ("ErrorId", "HistorySelector") or message in ADDED_3_9.get(circuit, ())


def _of_4_0(key: str) -> bool:
    """What definitions 4.0.0 added: the automat 03.06 of the WTC 15-A (`ga306`, read only): tested in
    test_definitions_4_0.py."""
    return key.split("/")[0] == "ga306"


def _of_4_2(key: str) -> bool:
    """What definitions 4.2.0 made public (hypotheses up to 4.1.0): test_definitions_4_2.py."""
    return key.rsplit("/", 1)[0] in PROMOTED


def _of_4_3(key: str) -> bool:
    """What definitions 4.3.0 added: InstallerParameters6 to 9 of the gas boilers: test_definitions_4_3.py."""
    return key.rsplit("/", 1)[0] in ADDED_4_3


def _of_4_4(key: str) -> bool:
    """What definitions 4.4.0 added: test_definitions_4_4.py."""
    return key == "fs1/RoomSensorCorrection/value"


def _of_4_5(key: str) -> bool:
    """What definitions 4.5.0 added: heating circuit 4 (test_definitions_4_5.py)."""
    return key.startswith("fs4/")


def _of_4_6(key: str) -> bool:
    """What definitions 4.6.0 added or made public: test_definitions_4_6.py. The messages of the automat 03.15 that got
    more settings: those they had keep their key, and are named by their field."""
    return key.rsplit("/", 1)[0] in ADDED_4_6 or key.rsplit("/", 1)[0] in LONGER_4_6


def _of_4_7(key: str) -> bool:
    """What definitions 4.7.0 added or made public: test_definitions_4_7.py."""
    return key.split("/")[0] in NEW_CIRCUITS_4_7 or key.rsplit("/", 1)[0] in ADDED_4_7


def _of_4_8(key: str) -> bool:
    """What definitions 4.8.0 added: the WTC-A of software 02.16 (test_definitions_4_8.py; ga12 and ga315: _of_3_1)."""
    return key.startswith("ga216/")


def _of_4_11(key: str) -> bool:
    """What definitions 4.11.0 added: the WCM-SOL, P10 of the WTC-GB, I40 and I41 of the 03.15 (test_definitions_4_11.py)."""
    return key.startswith("wcmsol/") or key.split("/")[1] == "OutsideSensorConfigured" \
        or key.startswith("ga315") and key.split("/")[1] == "Counters"


def _of_5_0(key: str) -> bool:
    """The settings of a WTC-GB, each in a message of its own."""
    return key.rsplit("/", 1)[0] in GB_KEYS


def test_no_entity_changes_its_key_or_translation_key(before, after):
    assert release_of(after.version) == "5.0.0"  # the bundled metadata: 2.5.x and what 3.0.x to 4.0.x changed
    old, new = _entities(before), _entities(after)
    # 5.0.0: fifteen parameters of the oil boiler have names, their entities follow (`renamed_from`)
    named = {e.former_key: e.key for e in after.value_entities if e.former_key and "/ParameterA" in e.former_key}
    assert len([key for key in named if key.startswith("ob/")]) == 15 and not set(named) & set(new)
    old = {key: value for key, value in old.items() if key not in named}
    new = {key: value for key, value in new.items() if key not in named.values()}
    later = (_of_3_0, _of_3_1, _of_3_2, _of_3_3, _of_3_4, _of_3_9, _of_4_0, _of_4_2, _of_4_3, _of_4_4, _of_4_5,
             _of_4_6, _of_4_7, _of_4_8, _of_4_11, _of_5_0)
    old = {key: value for key, value in old.items() if not any(f(key) for f in later)}
    assert {key: new.get(key) for key in old} == old  # gas installations and existing oil boilers alike
    assert {key for key in set(new) - set(old) if not any(f(key) for f in later)} == {
        f"ob/{name}/value" for name in NEW}
    assert set(after.devices) - set(before.devices) == {  # 3.1.0, 3.3.0, 3.4.0
        "gas-boiler-a", "gas-boiler-a-early", "boiler3", "boiler4", *(f"module{n}" for n in range(4, 9)), "solar", "room4",
        "boiler5", *(f"room{n}" for n in range(5, 9)),  # 4.7.0
        "solar-module",  # 4.11.0
        *(f"{automat}-{n}" for automat in ("gas-boiler-a", "oil-boiler") for n in range(2, 6))}
    assert set(before.devices) <= set(after.devices)
    # no device changes its circuits (4.0.0-rc.1 and rc.2 gave room units 1 and 2 a second file of the same
    # circuit, `35.w.fs1.HW0000`; from 4.0.0 the room unit's file holds the lines of the remote control WCM-FB)
    assert {d: [c.circuit for c in device.circuits] for d, device in before.devices.items()} == {
        d: [c.circuit for c in device.circuits] for d, device in after.devices.items() if d in before.devices}


def _en_fr(labels: dict[str, str]) -> dict[str, str]:
    """English and French of a label (German and Dutch are proposed translations since 3.0.1)."""
    return {k: v for k, v in labels.items() if k in ("en", "fr")}


def test_the_nine_messages_of_the_oil_boiler(after):
    by_key = {e.key: e for e in after.value_entities}
    names = {name: _en_fr(by_key[f"ob/{name}/value"].name) for name in NEW}
    assert names == {
        "Load": {"en": "Burner load (i11)", "fr": "Puissance du brûleur (i11)"},
        "OutsideWeightedTemp": {"en": "Weighted outside temperature (i12)",
                                "fr": "Température extérieure pondérée (i12)"},
        "HeatDemandTemp": {"en": "Flow setpoint (i13)", "fr": "Consigne de température départ (i13)"},
        "FlueGasTemp": {"en": "Flue gas temperature (i31)", "fr": "Température des fumées (i31)"},
        "OutsideTemp": {"en": "Outside temperature (i33)", "fr": "Température extérieure (i33)"},
        "DHWTemp": {"en": "Hot-water temperature (i34)", "fr": "Température ECS (i34)"},
        "PumpStatus": {"en": "Pump (register 466)", "fr": "Circulateur (registre 466)"},
        "ErrorStatus": {"en": "Fault code", "fr": "Code défaut"},
        "SupplyMaxTemp": {"en": "Maximum flow temperature (P31)", "fr": "Température de départ maximale (P31)"},
    }
    enabled = {name for name in NEW if by_key[f"ob/{name}/value"].enabled_default}
    assert enabled == NEW - {"SupplyMaxTemp"}  # a setting: disabled when created, shown read-only
    assert by_key["ob/SupplyMaxTemp/value"].diagnostic
    assert {by_key[f"ob/{name}/value"].platform for name in NEW} == {"sensor"}
    # still read only: no number, no select, no write on the oil boiler
    assert not [d for d in after.setting_entities if d.message.circuit == "ob"]
    assert not [m for m in after.messages.values() if m.circuit == "ob" and m.write is not None]
    # P31 is also a field of the parameter block: that entity keeps its key, its name now says which block it is in
    block = by_key["ob/InstallerParameters3/supplymaxtemp"]
    assert block.translation_key == "oil_boiler_installerparameters3_supplymaxtemp"
    assert block.name["en"] == "Heating curve, flow limits, burner and pump control – Maximum flow temperature (P31)"


def test_the_two_labels_of_2_5_0(before, after):
    key = "ob/OperatingStatistics1/flamelosses"
    assert {e.key: e for e in before.value_entities}[key].name["en"] == "Flame losses (by the symbol)"
    assert _en_fr({e.key: e for e in after.value_entities}[key].name) == {"en": "Flame losses", "fr": "Disparitions de flamme"}
    fields = {f.name: f for f in after.messages["ob/FaultHistoryEntry5"].fields}
    shown = _fault_entry({"slot": 5, "code": "W12", "number": 12, "operatingphase": "ControlRelease"}, fields, {})
    (phase,) = [v for v in shown["values"] if v["value"] == "ControlRelease"]
    assert _en_fr(phase["value_labels"]) == {"en": "Control release (burner in operation)",
                                     "fr": "Libération du régulateur (brûleur en service)"}


def test_the_meaning_of_control_variation_is_no_longer_open(before, after):
    for room in ("fs1", "fs2", "fs3"):
        assert before.messages[f"{room}/ControlVariation"].write.open == ("meaning",)
        assert after.messages[f"{room}/ControlVariation"].write.open == ()


async def test_the_nine_entities_in_home_assistant(hass):
    entry, bus, patches = await _mqtt_entry(hass, ["ob", "broadcast"])
    try:
        bus.emit("weishaupt/ob/state", {"Load": 25.5, "OutsideWeightedTemp": 9.6, "HeatDemandTemp": 49.0,
                                        "FlueGasTemp": 44.0, "OutsideTemp": 10.0, "DHWTemp": 54.0, "PumpStatus": 1,
                                        "ErrorStatus": 0, "SupplyMaxTemp": 75.0})
        await hass.async_block_till_done()
        registry = er.async_get(hass)

        def entity(name: str):
            entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_ob/{name}/value")
            assert entity_id is not None, name
            return registry.async_get(entity_id), hass.states.get(entity_id)

        _, load = entity("Load")
        assert (load.state, load.attributes["unit_of_measurement"]) == ("25.5", "kW")
        assert load.attributes["device_class"] == SensorDeviceClass.POWER
        assert load.attributes["state_class"] == SensorStateClass.MEASUREMENT
        for name, value in (("OutsideWeightedTemp", "9.6"), ("HeatDemandTemp", "49.0"), ("FlueGasTemp", "44.0"),
                            ("OutsideTemp", "10.0"), ("DHWTemp", "54.0")):
            _, state = entity(name)
            assert state.state == value, name
            assert state.attributes["unit_of_measurement"] == "°C"
            assert state.attributes["device_class"] == SensorDeviceClass.TEMPERATURE
            assert state.attributes["state_class"] == SensorStateClass.MEASUREMENT
        for name, value in (("PumpStatus", "1"), ("ErrorStatus", "0")):  # states: numbers, no unit, no statistics
            registered, state = entity(name)
            assert state.state == value and registered.entity_category is None
            assert "unit_of_measurement" not in state.attributes and "state_class" not in state.attributes
        registered, _ = entity("SupplyMaxTemp")
        assert registered.disabled_by is er.RegistryEntryDisabler.INTEGRATION
        assert registered.entity_category is not None
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()
