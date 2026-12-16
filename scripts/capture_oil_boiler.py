#!/usr/bin/env python3
"""Record what a real ebusd answers at 08 for the oil boiler WTC-OB, as test data for the simulated ebusd: the `info`
line of 08, `find -f -c ob`, and the read of every message of `ob` that the fixtures of the release captured, with 08
answering the scan as the WTC-OB of the evidence records (identification `W#`, software 05.20, hardware 51.03).

`scripts/capture_ebusd.py` answers the scan of every address as a WTC-GB (software 11.04): ebusd loads `bc1` at 08 and
not `08.w.ob.HW5103`. Development tool, not part of the integration; ebusd runs in a container without a bus device,
nothing is sent to a bus. Usage:

    scripts/capture_oil_boiler.py --ebusd /path/to/ebusd-linux-binary --config /path/to/weishaupt-ebusd-config-X.Y.Z \
        --out tests/data/ebusd-oil-boiler.json
"""
from __future__ import annotations

import argparse
import csv
import importlib.util
import io
import json
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def _load(name: str):
    spec = importlib.util.spec_from_file_location(name, ROOT / "scripts" / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


capture = _load("capture_ebusd")
gas_boiler_a = _load("capture_gas_boiler_a")

CIRCUIT = "ob"
SCAN = f"ff08070400/{gas_boiler_a.scan_answer('W#', '0520', '5103')}"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--ebusd", type=Path, required=True)
    parser.add_argument("--config", type=Path, required=True)
    parser.add_argument("--fixtures", type=Path, default=ROOT / "tests" / "data" / "fixtures.json")
    parser.add_argument("--out", type=Path, default=ROOT / "tests" / "data" / "ebusd-oil-boiler.json")
    args = parser.parse_args()
    metadata = json.loads(capture.METADATA.read_text())

    capture.run(args.ebusd.resolve(), args.config.resolve(), [SCAN])
    info = capture.command("info")
    line = next(row for row in info.splitlines() if row.startswith("address 08:"))
    if f".{CIRCUIT}." not in line:
        raise SystemExit(f"{CIRCUIT}: ebusd loaded another file at 08: {line}")
    find = capture.command(f"find -f -c {CIRCUIT}")
    names = {row[2] for row in csv.reader(io.StringIO(find)) if len(row) > 8}

    # one telegram per message of the circuit, from the fixtures of the release (as capture_ebusd.py chooses them)
    chosen: dict[str, dict] = {}
    for reading in json.loads(args.fixtures.read_text())["readings"]:
        if (reading["circuit"] != CIRCUIT or reading["type"] == "write" or reading["message"] not in names
                or reading.get("case") == "first-byte-not-zero"):
            continue
        chosen.setdefault(reading["message"], reading)
    # second run without --scanconfig, on the files the scan loaded: they are there before the telegrams are injected
    config = capture.scanned_config(args.config.resolve(), info)
    capture.run(args.ebusd.resolve(), config, [SCAN] + [r["telegram"] for r in chosen.values()], scanconfig=False)
    reads, differ = {}, []
    for name, reading in chosen.items():
        reads[f"{CIRCUIT}/{name}"] = capture.command(f"read -m 9999 -c {CIRCUIT} {name}")
        if reads[f"{CIRCUIT}/{name}"] != reading["text"]:
            differ.append((name, reads[f"{CIRCUIT}/{name}"], reading["text"]))
    subprocess.run(["docker", "rm", "-f", capture.CONTAINER], capture_output=True, check=False)
    shutil.rmtree(config)

    version = info.splitlines()[0].removeprefix("version: ")
    args.out.write_text(json.dumps({
        "note": "Answers of a real ebusd without a bus device; see scripts/capture_oil_boiler.py",
        "ebusd": version, "definitions_version": metadata["definitions"]["version"],
        "info": line, "find": find, "reads": dict(sorted(reads.items()))}, indent=1, ensure_ascii=False) + "\n")
    print(f"{version}: {CIRCUIT} {len(names)} messages, {len(reads)} read, {len(differ)} differing from the fixtures")
    for name, got, expected in differ:
        print(" ", name, repr(got), "fixtures:", repr(expected))
    if differ:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
