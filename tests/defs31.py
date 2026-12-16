"""The metadata of definitions 3.1, derived for the tests from the one shipped (3.0.2) until 3.1.0 is vendored:

- byte 6 of the boiler status is `storagetemp`, a storage tank temperature in half degrees, where 3.0.2 has
  `fluegastemp` in whole degrees, with no `renamed_from` (fork branch defs31-fluegas, commit 9051822);
- with `automats`, the device of the gas boilers of the WTC-A series (type `gas_boiler_a`, circuits `ga12` and
  `ga315` at 08) and its messages, as the workbench builds them from fork branch defs31-automats (commits 3c0f188
  and e064ade): `tests/data/defs31-automats.json`, byte 6 renamed there too."""
from __future__ import annotations

import copy
import hashlib
import json
from pathlib import Path

from custom_components.weishaupt.model import METADATA_FILE

VERSION = "3.1.0"
DATA = Path(__file__).parent / "data"
STATUS = ("broadcast/KaStatus", "ka/Boiler1Status", "ka/Boiler2Status", "ka/Status", "ob/Status")
GAS_A_STATUS = ("ga12/Status", "ga315/Status")
LABEL = {"en": "Storage tank temperature", "fr": "Température du réservoir de stockage",
         "de": "Speichertemperatur", "nl": "Temperatuur opslagvat"}
DESCRIPTION = {
    "en": "storage tank temperature; which sensor it is (buffer B10 or B11 on a WTC-A) is not established; not "
          "available without one",
    "fr": "température du réservoir de stockage ; la sonde (stock tampon B10 ou B11 sur une WTC-A) n'est pas "
          "établie ; non disponible sans sonde",
    "de": "Speichertemperatur; welcher Fühler es ist (Pufferfühler B10 oder B11 bei einem WTC-A), ist nicht "
          "ermittelt; ohne Fühler nicht verfügbar",
    "nl": "temperatuur van het opslagvat; welke voeler het is (buffervoeler B10 of B11 bij een WTC-A) is niet "
          "vastgesteld; zonder voeler niet beschikbaar"}
# the field as the ebusd files of 3.0.2 and of 3.1.0 define it (`find -F` of the golden ebusd)
OLD_CSV = "fluegastemp,m,UCH,,°C,flue gas temperature"
NEW_CSV = "storagetemp,m,D1C,,°C,storage tank temperature"


def _storage(fld: dict) -> None:
    assert "renamed_from" not in fld
    fld.update(name="storagetemp", type="D1C", label=dict(LABEL), description=dict(DESCRIPTION))


def metadata_3_1(automats: bool = False) -> dict:
    """The shipped metadata as 3.1.0. Once 3.1.0 or later is shipped, that metadata as it is (with the automats'
    part added if it lacks it)."""
    data = copy.deepcopy(json.loads(METADATA_FILE.read_text()))
    if not any(f["name"] == "storagetemp" for f in data["messages"]["ka/Status"]["fields"]):
        data["definitions"]["version"] = VERSION
        for key in STATUS:
            (fld,) = [f for f in data["messages"][key]["fields"] if f["name"] == "fluegastemp"]
            _storage(fld)
    if automats and "gas-boiler-a" not in data["devices"]:
        part = json.loads((DATA / "defs31-automats.json").read_text())
        data["devices"] |= part["devices"]
        data["menus"] |= part["menus"]
        data["messages"] |= part["messages"]
        for key in GAS_A_STATUS:
            for fld in data["messages"][key]["fields"]:
                if fld["name"] == "fluegastemp":
                    _storage(fld)
        data["definitions"]["messages"] = len(data["messages"])
    return data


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
    """The simulated ebusd loads the ebusd files of 3.1.0: byte 6 of the status renamed and read as D1C."""
    for circuit in ("ka", "broadcast"):
        if NEW_CSV not in fake.definitions[circuit]:  # a golden captured on 3.1 has it already
            assert OLD_CSV in fake.definitions[circuit]
            fake.definitions[circuit] = fake.definitions[circuit].replace(OLD_CSV, NEW_CSV)
