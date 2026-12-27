#!/usr/bin/env python3
"""Record what a real ebusd loads at 1c, the address of heating circuit 4 (definitions 4.5.0 and later), as test data for
the simulated ebusd: `find -f -c fs4` where a heating module WCM-EM answers the scan there (software 72.03), and where
a room unit WCM-FS does (27.26).

The `info` lines of the file are those ebusd gave on the simulated bus of the definitions' workbench; this script
stops when ebusd gives others. Development tool, not part of the integration; ebusd runs in a container without a bus
device. Usage:

    scripts/capture_circuit_4.py --ebusd /path/to/ebusd-linux-binary --config /path/to/weishaupt-ebusd-config-X.Y.Z \
        --out tests/data/ebusd-circuit-4.json
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
_spec = importlib.util.spec_from_file_location("capture_gas_boiler_a", ROOT / "scripts" / "capture_gas_boiler_a.py")
gas_boiler_a = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(gas_boiler_a)
capture = gas_boiler_a.capture

# software of the scan answer; neither device names its hardware (ffff: ebusd shows `-`)
DEVICES = {"module": "7203", "room_unit": "2726"}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--ebusd", type=Path, required=True)
    parser.add_argument("--config", type=Path, required=True)
    parser.add_argument("--out", type=Path, default=ROOT / "tests" / "data" / "ebusd-circuit-4.json")
    args = parser.parse_args()
    recorded = json.loads((ROOT / "tests" / "data" / "ebusd-circuit-4.json").read_text(encoding="utf-8"))
    release = json.loads(capture.METADATA.read_text(encoding="utf-8"))["definitions"]["version"]

    for kind, software in DEVICES.items():
        capture.run(args.ebusd.resolve(), args.config.resolve(),
                    [f"ff1c070400/{gas_boiler_a.scan_answer('W ', software, 'ffff')}"])
        line = next(row for row in capture.command("info").splitlines() if row.startswith("address 1c:"))
        if line != recorded[kind]["info"]:
            raise SystemExit(f"{kind}: ebusd answers {line!r}, recorded: {recorded[kind]['info']!r}")
        recorded[kind]["find"] = capture.command("find -f -c fs4")
        print(f"{kind}: {len(recorded[kind]['find'].splitlines())} messages")
    subprocess.run(["docker", "rm", "-f", capture.CONTAINER], capture_output=True, check=False)
    before, after = f"definitions {recorded['definitions_version']}, ebusd", f"definitions {release}, ebusd"
    recorded |= {"note": recorded["note"].replace(before, after), "definitions_version": release}
    args.out.write_text(json.dumps(recorded, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
