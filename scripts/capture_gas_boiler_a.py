#!/usr/bin/env python3
"""Record what a real ebusd answers at 08 for the gas boilers of the WTC-A series (definitions 3.1.0 and later), as
test data for the simulated ebusd: the `info` line of 08 and `find -f -c <circuit>`, with 08 answering the scan as an
automat with software 12.00 (`ga12`), 03.15 (`ga315`) or 02.16 (`ga216`, definitions 4.8.0).

`scripts/capture_ebusd.py` answers the scan of every address as a WTC-GB (software 11.04): ebusd loads `bc1` at 08 and
none of these. Development tool, not part of the integration; ebusd runs in a container without a bus device. Usage:

    scripts/capture_gas_boiler_a.py --ebusd /path/to/ebusd-linux-binary --config /path/to/weishaupt-ebusd-config-X.Y.Z \
        --out tests/data/ebusd-gas-boiler-a.json
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
_spec = importlib.util.spec_from_file_location("capture_ebusd", ROOT / "scripts" / "capture_ebusd.py")
capture = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(capture)

# identification, software and hardware the automats give in their scan answer (evidence records of the definitions)
AUTOMATS = {"ga12": ("W-", "1200", "0401"), "ga315": ("W ", "0315", "0301"),
            "ga216": ("W\x0f\0\0\xb1", "0216", "0101")}


def scan_answer(ident: str, software: str, hardware: str) -> str:
    """Manufacturer 0x50 (Kromschröder), the identification on 5 bytes, software and hardware: with its length."""
    body = "50" + ident.encode("latin-1").ljust(5, b"\0").hex() + software + hardware
    return f"{len(bytes.fromhex(body)):02x}{body}"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--ebusd", type=Path, required=True)
    parser.add_argument("--config", type=Path, required=True)
    parser.add_argument("--out", type=Path, default=ROOT / "tests" / "data" / "ebusd-gas-boiler-a.json")
    args = parser.parse_args()
    metadata = json.loads(capture.METADATA.read_text())
    out: dict = {"note": "Answers of a real ebusd without a bus device; see scripts/capture_gas_boiler_a.py",
                 "definitions_version": metadata["definitions"]["version"], "circuits": {}}
    for circuit, answer in AUTOMATS.items():
        capture.run(args.ebusd.resolve(), args.config.resolve(), [f"ff08070400/{scan_answer(*answer)}"])
        info = capture.command("info")
        out["ebusd"] = info.splitlines()[0].removeprefix("version: ")
        line = next(row for row in info.splitlines() if row.startswith("address 08:"))
        if f".{circuit}." not in line:
            raise SystemExit(f"{circuit}: ebusd loaded another file at 08: {line}")
        out["circuits"][circuit] = {"info": line, "find": capture.command(f"find -f -c {circuit}")}
    subprocess.run(["docker", "rm", "-f", capture.CONTAINER], capture_output=True, check=False)
    args.out.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n")
    print(f"{out['ebusd']}: " + ", ".join(f"{c} {len(v['find'].splitlines())} messages"
                                         for c, v in out["circuits"].items()))


if __name__ == "__main__":
    main()
