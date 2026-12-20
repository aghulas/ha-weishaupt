"""Definitions 3.1 for the tests: the vendored metadata and fixtures (3.2.1), the answers of ebusd recorded on its
files (`tests/data/ebusd-golden.json`, where 08 answers as a WTC-GB), and those recorded at 08 for the gas boilers of
the WTC-A series (`tests/data/ebusd-gas-boiler-a.json`, `scripts/capture_gas_boiler_a.py`) and for the oil boiler
WTC-OB (`tests/data/ebusd-oil-boiler.json`, `scripts/capture_oil_boiler.py`).

Against 3.0.2, 3.1 renames byte 6 of the boiler status `storagetemp` (a storage tank temperature in half degrees, no
`renamed_from`), adds the gas boilers of the WTC-A series (device type `gas_boiler_a`, circuits `ga12` and `ga315` at
08), the weekday of room unit 1 (`fs1/SystemWeekday`), and makes `ka/DeCoupleMaxTemp` writable. 3.1.1 adds the read
of the oil boiler's info values i30, i31, i36, i37, i19 and i16 in one telegram (`ob/SensorValues`), 3.1.2 that of its
heating pump rating i22 (`ob/PumpLoad`)."""
from __future__ import annotations

import copy
import hashlib
import json
from pathlib import Path

from custom_components.weishaupt.model import METADATA_FILE
from weishaupt_core.metadata_file import version_tuple

DATA = Path(__file__).parent / "data"
STATUS = ("broadcast/KaStatus", "ka/Boiler1Status", "ka/Boiler2Status", "ka/Status", "ob/Status")
GAS_A_STATUS = ("ga12/Status", "ga315/Status")
# byte 6 of the status as the ebusd files of 3.0.2 and of 3.1.0 define it (`find -F`)
OLD_CSV = "fluegastemp,m,UCH,,°C,flue gas temperature"
NEW_CSV = "storagetemp,m,D1C,,°C,storage tank temperature"
GAS_BOILER_A = json.loads((DATA / "ebusd-gas-boiler-a.json").read_text(encoding="utf-8"))["circuits"]
OIL_BOILER = json.loads((DATA / "ebusd-oil-boiler.json").read_text(encoding="utf-8"))


def metadata_3_1() -> dict:
    """The metadata vendored (3.2.1), a copy a test may change."""
    return copy.deepcopy(json.loads(METADATA_FILE.read_text()))


VERSION = metadata_3_1()["definitions"]["version"]


def release_of(version: str) -> str:
    """The release a definitions version is or comes before: `4.0.0-rc.2` -> `4.0.0` (a beta of the integration
    bundles a pre-release of the definitions; the tests name the release)."""
    return ".".join(map(str, version_tuple(version)))


RELEASE = release_of(VERSION)


def fixture_text(circuit: str, message: str, case: int = 0) -> str:
    """What ebusd prints for a telegram of the fixtures of the release (the `case`-th of that message)."""
    readings = json.loads((DATA / "fixtures.json").read_text())["readings"]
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


def gas_boiler_a_at_08(fake, circuit: str) -> None:
    """The simulated ebusd as when 08 answered the scan as a WTC-A automat: the `info` line of 08 and the definitions
    of `circuit` as recorded; the other circuits at 08 are not loaded (`find` answers `ERR: element not found`)."""
    recorded = GAS_BOILER_A[circuit]
    fake.info = "\n".join(recorded["info"] if line.startswith("address 08:") else line
                          for line in fake.info.splitlines())
    fake.definitions[circuit] = recorded["find"]
    fake.definitions["bc1"] = fake.definitions["ob"] = "ERR: element not found"


def oil_boiler_at_08(fake) -> None:
    """The simulated ebusd as when 08 answered the scan as a WTC-OB: the `info` line of 08, the definitions of `ob` and
    the answers to its messages the fixtures captured, as recorded; `bc1` is not loaded. A message of `ob` with no
    capture is answered as the other messages without one are (`FakeEbusd._synthesize`)."""
    fake.info = "\n".join(OIL_BOILER["info"] if line.startswith("address 08:") else line
                          for line in fake.info.splitlines())
    fake.definitions["ob"] = OIL_BOILER["find"]
    fake.definitions["bc1"] = "ERR: element not found"
    fake.reads.update(OIL_BOILER["reads"])
    fake._synthesize()


def ebusd_on_3_0(fake) -> None:
    """The simulated ebusd still on the files of 3.0.x: byte 6 of the status as the flue gas, in whole degrees."""
    for circuit in ("ka", "broadcast"):
        assert NEW_CSV in fake.definitions[circuit]
        fake.definitions[circuit] = fake.definitions[circuit].replace(NEW_CSV, OLD_CSV)
