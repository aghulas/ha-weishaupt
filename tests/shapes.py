"""Two shapes of write the definitions after 4.8.0 bring, applied to the bundled metadata and to the simulated ebusd
whatever their release: a list of entries that may be written shorter than the list a read may show (`write.values`), and
a time of day in quarter hours (type TTQ). The write lines are those ebusd lists for the prepared definitions."""
from __future__ import annotations

import copy
import csv

from defs471 import bundled, install

PRIORITY, MODE, MODE_2 = "ka/DHWLoadingPriority", "fs1/OperatingMode", "em2/OperatingMode"
START, START_1 = "ka/LegionellaStartTime", "fs1/LegionellaStartTime"
PRIORITIES = {"0": "Priority", "2": "Parallel"}  # not 1, Sliding
MODES = {"1": "Standby", "3": "HeatingOperation", "4": "SetbackOperation", "5": "HolidaySummer",
         "11": "HeatingProgram1", "12": "HeatingProgram2", "13": "HeatingProgram3"}  # not 20, BoilerStandby
INSTALLER = {PRIORITY, START, START_1}
WRITE_VALUES = {PRIORITY: PRIORITIES, MODE: MODES, MODE_2: MODES}
REGISTERS = {PRIORITY: ("15", "d82300"), MODE: ("35", "091201"), MODE_2: ("51", "091201"),
             START: ("15", "d5f4fd"), START_1: ("35", "d5f4fd")}


def listed(values: dict[str, str]) -> str:
    return ";".join(f"{raw}={name}" for raw, name in values.items())


FIELDS = {key: f"value,m,SIN,{listed(values)},," for key, values in WRITE_VALUES.items()}
FIELDS |= {key: "value,m,TTQ,,,,ign,m,IGN:1,,," for key in (START, START_1)}


def metadata(*keys: str) -> dict:
    """The bundled document with the write conditions of the settings (all five without `keys`)."""
    data = copy.deepcopy(bundled())
    for key in REGISTERS:
        data["messages"][key].pop("write", None)
    for key in keys or REGISTERS:
        write = {"source": "ff", "runtime_checksum": True, "risk": "regulation", "proof": "change-observed", "open": []}
        if key in INSTALLER:
            write["level"] = "install"
        if key in WRITE_VALUES:
            write["values"] = dict(WRITE_VALUES[key])
        data["messages"][key]["write"] = write
    return data


def load(fake, key: str, fields: str | None = None) -> None:
    """The simulated ebusd loads the write line of the setting, with other `fields` than prepared if given."""
    circuit, name = key.split("/")
    address, ident = REGISTERS[key]
    lines = [line for line in fake.write_definitions.get(circuit, "").splitlines() if line.split(",")[2] != name]
    lines.append(f"w,{circuit},{name},[WCRC] {name},,{address},5023,{ident},{fields or FIELDS[key]}")
    fake.write_definitions[circuit] = "\n".join(lines)


def prepare(hass, fake=None, data: dict | None = None) -> None:
    """The metadata beside the configuration, and the write lines in the simulated ebusd."""
    install(hass, data or metadata())
    for key in REGISTERS if fake is not None else ():
        load(fake, key)


# ---- any setting that is only read in the bundled release, made writable ---------------------------------------------

MANAGER_MODES = {"1": "Standby", "5": "HolidaySummer", "11": "HeatingProgram1"}  # the system manager has these three
# the settings of the inputs, the outputs, the cascade and the type of a circuit, written with every entry they read
FUNCTIONS = ("ka/SequenceChange", "ka/OutputMFA1Function", "ka/OutputMFA2Function", "ka/OutputVAFunction",
             "ka/InputH1Function", "ka/InputN1Signal", "fs1/HeatingCircuitType", "fs2/HeatingCircuitType",
             "fs3/HeatingCircuitType", "fs1/InputH1Function", "fs3/InputH1Function")


def opened(data: dict, key: str, values: dict[str, str] | None = None, install: bool = True) -> dict:
    """`data` with the write conditions of one more setting: every entry it reads, or `values`."""
    write = {"source": "ff", "runtime_checksum": True, "risk": "regulation", "proof": "change-observed", "open": []}
    data["messages"][key]["write"] = write | ({"level": "install"} if install else {}) | (
        {"values": dict(values)} if values else {})
    return data


def load_as_read(fake, key: str, values: dict[str, str] | None = None) -> None:
    """The write line of the setting in the simulated ebusd, from its read line: the same register and type, its value
    list or the shorter one `values`."""
    circuit, name = key.split("/")
    row = next(row for row in csv.reader(fake.definitions[circuit].splitlines()) if row[2] == name and row[0] == "r")
    fields = [("m" if part == "s" else part) for part in row[8:]]
    if values:
        fields[3] = listed(values)
    lines = [line for line in fake.write_definitions.get(circuit, "").splitlines() if line.split(",")[2] != name]
    lines.append(f"w,{circuit},{name},[WCRC] {name},,{row[5]},5023,{row[7]},"
                 + ",".join(fields[:5] + [""] + fields[6:]))
    fake.write_definitions[circuit] = "\n".join(lines)


def unload(fake, key: str) -> None:
    """The write line of the setting taken from the simulated ebusd, which is not granted its level."""
    circuit, name = key.split("/")
    fake.write_definitions[circuit] = "\n".join(line for line in fake.write_definitions.get(circuit, "").splitlines()
                                                if line.split(",")[2] != name)
