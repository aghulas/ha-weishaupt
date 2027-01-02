"""What definitions 4.7.1 change, applied to the bundled metadata whatever its release: the 16-bit registers without a
range of the system manager, the heating modules and the room units read signed (such a device answers 0x8000 for "no
value"), and the fault lists by type of boiler. `signed` and `by_boiler` give the document as from 4.7.1, `unsigned`
and `not_by_boiler` as up to 4.7.0; `load` sets the definitions of the simulated ebusd in the same way, so that either
side can be of the release before."""
from __future__ import annotations

import copy
import hashlib
import json
import re
from pathlib import Path

from custom_components.weishaupt.model import METADATA_FILE

WCM = ("manager", "module", "room")
SIGNED = frozenset("""
    Adaptation BoilerSequence1First BoilerSequence1Fourth BoilerSequence1Second BoilerSequence1Third
    BoilerSequence2First BoilerSequence2Fourth BoilerSequence2Second BoilerSequence2Third BuildingConstruction
    ChargingPump CircWithLegionella CirculationPump CirculationReturnSetTemp ControlVariation DHWExcessTemp
    DHWLegionellaDay DHWLoadingPriority DHWMaxLoad DHWMaxTemp DHWSetbackTemp DHWSetpointEnable ErrorCode ErrorDay
    ErrorDevice ErrorHour ErrorMinute ErrorMonth ErrorStatus ErrorType ErrorYear FbDHWLegionellaDay FbGradientCurve
    FbHeatDemandTemp FbRoomSetbackTemp FbSwitchOnAdvance GradientCurve H1Status HeatDemandTemp HeatingCircuitType
    HistorySelector HolidayTempLevel InputH1Function InputH1State InputN1Current InputN1Signal InputN1Voltage
    LegionellaCirculationTime LegionellaSetpoint LegionellaSolar MaxDHWChargingTime MixerClosing MixerOpening
    MixerPump MixerPumpPWM ModulationStatus NormalSupplyTemp OperatingMode OutputMFA1Function OutputMFA1State
    OutputMFA2Function OutputMFA2State OutputVAFunction OutputVAState Presence PumpControl PumpSpeedMax PumpSpeedMin
    PumpSpeedVariant ReducedOperation RoomFrostProtectionTemp RoomInfluenceP RoomNormalTemp RoomSensorConfig
    RoomSetbackTemp ScreedDryingDay ScreedDryingFunction SequenceChange SetbackSupplyTemp SolarSetpointReduction
    SolarYieldDHW SolarYieldDHWCondition SolarYieldHC SummerTimeEndDay SummerTimeEndMonth SummerTimeStartDay
    SummerTimeStartMonth SupplyMaxTemp SupplyMinTemp SwitchOnAdvance SystemDay SystemHour SystemMinute SystemMonth
    SystemSecond SystemWeekday SystemYear VersionMajor VersionMinor VoltageOutputState WTCDelay
""".split())
BY_BOILER = {"boiler": "wtc-gb-faults", "gas_boiler_a": "wtc-a-faults", "oil_boiler": "wtc-ob-faults"}
FAULT_FIELDS = ("em1/ErrorCode", "ka/ErrorStatus",
                *(f"fs{n}/{name}" for n in (1, 2, 3) for name in ("ErrorCode", "ErrorStatus")))


def bundled() -> dict:
    return json.loads(METADATA_FILE.read_text(encoding="utf-8"))


def _next_release() -> str:
    major, minor, patch = bundled()["definitions"]["version"].split("-")[0].split(".")
    return f"{major}.{minor}.{int(patch) + 1}"


VERSION = _next_release()  # of `install`: a file of a later release is taken before the bundled one


def signed_keys() -> set[str]:
    """The messages whose type 4.7.1 changes: those of a range stay unsigned."""
    data = bundled()
    return {key for key, m in data["messages"].items()
            if m["name"] in SIGNED and data["devices"][m["device"]]["type"] in WCM
            and len(m["fields"]) == 1 and m["fields"][0].get("min") is None}


def _typed(data: dict, type_: str) -> dict:
    data = copy.deepcopy(data)
    for key in signed_keys():
        data["messages"][key]["fields"][0]["type"] = type_
    return data


def signed(data: dict) -> dict:
    return _typed(data, "SIN")


def unsigned(data: dict) -> dict:
    return _typed(data, "UIN")


def not_by_boiler(data: dict) -> dict:
    data = copy.deepcopy(data)
    for key in FAULT_FIELDS:
        fld = data["messages"][key]["fields"][0]
        fld.pop("boiler_code_lists", None)
        fld["code_lists"] = ["wtc-gb-faults", "wcm-faults"]  # as up to 4.13.1; 5.0.0 names the second only
    return data


def by_boiler(data: dict) -> dict:
    """The document with `boiler_code_lists` on the fault fields, and a list of the WTC-A that has 11 as the WTC-GB
    does, 15 with another meaning, no 36, and a number of its own, 77."""
    data = copy.deepcopy(data)
    lists = data["vendor_code_lists"]
    own = {"codes": ["F77"], "label": {"en": "Only on a WTC-A", "fr": "WTC-A seulement"}}
    lists["wtc-a-faults"] = {
        "scheme": "wtc-a", "label": {"en": "WTC-A faults"}, "source": "test", "status": "proposed",
        "entries": {"11": copy.deepcopy(lists["wtc-gb-faults"]["entries"]["11"]),
                    "15": {"codes": ["W15", "F15"], "label": {"en": "Another meaning on a WTC-A"}}, "77": own}}
    for key in FAULT_FIELDS:
        data["messages"][key]["fields"][0]["boiler_code_lists"] = dict(BY_BOILER)
    return data


def install(hass, data: dict) -> None:
    """Put the document beside the configuration as the metadata file of a later release: the integration takes it."""
    data = copy.deepcopy(data)
    data["definitions"]["version"] = VERSION
    folder = Path(hass.config.path("weishaupt"))
    folder.mkdir(exist_ok=True)
    text = json.dumps(data).encode()
    name = f"weishaupt-metadata-{VERSION}.json"
    (folder / name).write_bytes(text)
    (folder / f"sha256sums-{VERSION}.txt").write_text(f"{hashlib.sha256(text).hexdigest()}  {name}\n")


def load(fake, type_: str) -> None:
    """The simulated ebusd reads and writes the registers of 4.7.1 as `type_`: SIN, or UIN as up to 4.7.0."""
    keys = signed_keys()
    for table in (fake.definitions, fake.write_definitions):
        for circuit, text in table.items():
            table[circuit] = "\n".join(
                re.sub(",(UIN|SIN),", f",{type_},", line)
                if f"{circuit}/{(line.split(',') + ['', '', ''])[2]}" in keys else line for line in text.splitlines())

# the settings of the gas boilers WTC-GB 1 and 2 that the bridge writes (the WTC-GB has no write line in ebusd)
# those no real boiler took yet; `FunctionH1`, `FunctionH2` and `FunctionMFA1` only without a flue gas damper
GB_UNTRIED = ("BurnerBlockingTime", "FunctionMFA2", "FunctionVA1", "PumpControlDiff", "FunctionH1", "FunctionH2", "FunctionMFA1",
              "FrostProtectionTemp", "LoadMin", "LoadMaxHeating", "LoadMaxDHW", "LoadHeatingDelay", "PumpLoadPrePurge")
GB_SETTINGS = frozenset({
    *GB_UNTRIED,
    "DHWBoostTemp", "DHWSwitchDiff", "FlowReturnDiffTemp", "OutsideTempCorrection", "PumpContinuous", "PumpControlInterval",
    "PumpControlMode", "PumpLoadDHW", "PumpLoadMax", "PumpLoadMin", "PumpRunOnDHW", "PumpRunOnHeating", "ServiceInterval",
    "SpecialLevelTemp", "SupplyMaxTemp", "SupplyMinTemp", "SupplySwitchDiff"})
GB_KEYS = frozenset(f"{circuit}/{name}" for circuit in ("bc1", "bc2") for name in GB_SETTINGS)
