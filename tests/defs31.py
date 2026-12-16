"""Definitions 3.1 for the tests, until 3.1.0 is vendored: the metadata and fixtures of the release candidate 3.1.0
rc1 (`tests/data/release-3.1.0-rc1`, test data only: its labels may still change). Against 3.0.2 it renames byte 6
of the boiler status `storagetemp` (a storage tank temperature in half degrees, no `renamed_from`), adds the gas
boilers of the WTC-A series (device type `gas_boiler_a`, circuits `ga12` and `ga315` at 08) and the weekday of room
unit 1 (`fs1/SystemWeekday`). Once 3.1.0 or later is vendored, the vendored metadata is used instead.

The simulated ebusd keeps the files of 3.0.2 (`tests/data/ebusd-golden.json`); `ebusd_on_3_1` gives it what 3.1.0
changes, as ebusd answers `find -F` for the files of the release candidate."""
from __future__ import annotations

import copy
import hashlib
import json
from pathlib import Path

from custom_components.weishaupt.model import METADATA_FILE

VERSION = "3.1.0"
DATA = Path(__file__).parent / "data"
RELEASE = DATA / "release-3.1.0-rc1"
STATUS = ("broadcast/KaStatus", "ka/Boiler1Status", "ka/Boiler2Status", "ka/Status", "ob/Status")
GAS_A_STATUS = ("ga12/Status", "ga315/Status")
# byte 6 of the status as the ebusd files of 3.0.2 and of 3.1.0 define it (`find -F`)
OLD_CSV = "fluegastemp,m,UCH,,°C,flue gas temperature"
NEW_CSV = "storagetemp,m,D1C,,°C,storage tank temperature"
ADDITIONS = json.loads((RELEASE / "ebusd-find-3.1.0-additions.json").read_text(encoding="utf-8"))["definitions"]


def _vendored_3_1(data: dict) -> bool:
    return any(f["name"] == "storagetemp" for f in data["messages"]["ka/Status"]["fields"])


def metadata_3_1() -> dict:
    """The metadata of definitions 3.1: the vendored one once it is 3.1, else the release candidate's."""
    shipped = json.loads(METADATA_FILE.read_text())
    if _vendored_3_1(shipped):
        return shipped
    return copy.deepcopy(json.loads((RELEASE / f"weishaupt-metadata-{VERSION}.json").read_text()))


def fixture_text(circuit: str, message: str, case: int = 0) -> str:
    """What ebusd prints for a telegram of the fixtures of the release candidate (the `case`-th of that message)."""
    readings = json.loads((RELEASE / f"weishaupt-fixtures-{VERSION}.json").read_text())["readings"]
    return [r for r in readings if r["circuit"] == circuit and r["message"] == message][case]["text"]


def write_beside(hass, data: dict) -> None:
    """`data` as a metadata file beside the configuration, with its checksum: the integration takes it."""
    folder = Path(hass.config.path("weishaupt"))
    folder.mkdir(exist_ok=True)
    version = data["definitions"]["version"]
    text = json.dumps(data).encode()
    (folder / f"weishaupt-metadata-{version}.json").write_bytes(text)
    (folder / f"sha256sums-{version}.txt").write_text(
        f"{hashlib.sha256(text).hexdigest()}  weishaupt-metadata-{version}.json\n")


def ebusd_on_3_1(fake) -> None:
    """The simulated ebusd loads the files of 3.1.0: byte 6 of the status renamed and read as D1C, the weekday of
    room unit 1, and the definitions of the gas automats (ebusd has them for any circuit asked; which file it
    loaded at 08 is the `info` of the test)."""
    for circuit in ("ka", "broadcast"):
        if NEW_CSV not in fake.definitions[circuit]:  # a golden captured on 3.1 has it already
            assert OLD_CSV in fake.definitions[circuit]
            fake.definitions[circuit] = fake.definitions[circuit].replace(OLD_CSV, NEW_CSV)
    if ",SystemWeekday," not in fake.definitions["fs1"]:
        fake.definitions["fs1"] += "\n" + ADDITIONS["fs1"]
        fake.reads.setdefault("fs1/SystemWeekday", "Wednesday")
    for circuit in ("ga12", "ga315"):
        fake.definitions.setdefault(circuit, ADDITIONS[circuit])
