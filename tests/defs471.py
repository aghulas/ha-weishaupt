"""Metadata of definitions 4.7.1 derived from the bundled 4.7.0, for the tests of what 4.7.1 changes: the 16-bit
registers without a range of the system manager, the heating modules and the room units read signed (such a device
answers 0x8000 for "no value"), and the fault lists by type of boiler. The definitions of the simulated ebusd are
changed in the same way, so that either side can be of the release before."""
from __future__ import annotations

import copy
import hashlib
import json
from pathlib import Path

from custom_components.weishaupt.model import METADATA_FILE

VERSION = "4.7.1"
WCM = ("manager", "module", "room")
UNSIGNED = ("CurrentStartOptimisation", "ConfigStatus")  # stay unsigned in 4.7.1
BY_BOILER = {"boiler": "wtc-gb-faults", "gas_boiler_a": "wtc-a-faults", "oil_boiler": "wtc-ob-faults"}
FAULT_FIELDS = ("em1/ErrorCode", "ka/ErrorStatus",
                *(f"fs{n}/{name}" for n in (1, 2, 3) for name in ("ErrorCode", "ErrorStatus")))


def bundled() -> dict:
    return json.loads(METADATA_FILE.read_text(encoding="utf-8"))


def signed(data: dict) -> dict:
    """The document with the registers of 4.7.1 read signed."""
    data = copy.deepcopy(data)
    for key in signed_keys():
        data["messages"][key]["fields"][0]["type"] = "SIN"
    return data


def signed_keys() -> set[str]:
    """The messages whose type 4.7.1 changes."""
    data = bundled()
    return {key for key, m in data["messages"].items()
            if data["devices"][m["device"]]["type"] in WCM and m["name"] not in UNSIGNED and m.get("read", True)
            and len(m["fields"]) == 1 and m["fields"][0]["type"] == "UIN" and m["fields"][0].get("min") is None}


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
    """Put the document beside the configuration as a metadata file of 4.7.1: the integration takes it."""
    data = copy.deepcopy(data)
    data["definitions"]["version"] = VERSION
    folder = Path(hass.config.path("weishaupt"))
    folder.mkdir(exist_ok=True)
    text = json.dumps(data).encode()
    name = f"weishaupt-metadata-{VERSION}.json"
    (folder / name).write_bytes(text)
    (folder / f"sha256sums-{VERSION}.txt").write_text(f"{hashlib.sha256(text).hexdigest()}  {name}\n")


def load_signed(fake, writes: bool = True) -> None:
    """The simulated ebusd loads the definitions of 4.7.1 (`writes`: the write lines too)."""
    keys = signed_keys()
    for table in (fake.definitions, fake.write_definitions) if writes else (fake.definitions,):
        for circuit, text in table.items():
            table[circuit] = "\n".join(
                line.replace(",UIN,", ",SIN,") if f"{circuit}/{(line.split(',') + ['', '', ''])[2]}" in keys else line
                for line in text.splitlines())
