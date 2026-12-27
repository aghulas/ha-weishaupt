"""Two shapes of write the definitions after 4.8.0 bring, applied to the bundled metadata and to the simulated ebusd
whatever their release: a list of entries that may be written shorter than the list a read may show (`write.values`), and
a time of day in quarter hours (type TTQ). The write lines are those ebusd lists for the prepared definitions."""
from __future__ import annotations

import copy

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
