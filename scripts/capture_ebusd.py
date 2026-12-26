#!/usr/bin/env python3
"""Record what a real ebusd answers for a definitions release, as test data for the simulated ebusd.

Development tool, not part of the integration. It runs an ebusd binary in a container WITHOUT any bus device,
loads the CSV of a definitions release, injects scan answers and telegrams as "already seen" messages
(`--inject`), and stores the text ebusd answers on its TCP command port, reached inside the container:

- `info` (version, scanned devices, loaded files),
- `find -f -c <circuit>` for every circuit of the metadata (the definitions as ebusd loaded them),
- `read -m <age> -c <circuit> <name>` for one telegram of every message, taken from the fixtures file of the
  release (bus captures); the answer must be the text the fixtures give for that telegram;
- `find -f -w -c <circuit>` (the write definitions) and, for every captured write telegram of the fixtures, the
  answers to the forms of `write -h` the integration uses or must never see accepted: the probe of the run-time
  checksum (a circuit that is not the message's: matched, then refused before sending), the same with the
  placeholder checksum of the definition, a wrong checksum. Without a bus, a telegram ebusd accepts ends in
  `ERR: no signal`: nothing can be sent. With `--stock-image`, the same answers of a stock ebusd (no run-time
  checksum) are recorded too.

Nothing is sent to a bus: there is none. Usage:

    scripts/capture_ebusd.py --ebusd /path/to/ebusd-linux-binary --config /path/to/weishaupt-ebusd-config-X.Y.Z \
        --fixtures tests/data/fixtures.json --out tests/data/ebusd-golden.json [--stock-image john30/ebusd:v26.1]
"""
from __future__ import annotations

import argparse
import csv
import io
import json
import os
import re
import select
import shutil
import subprocess
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
METADATA = ROOT / "custom_components" / "weishaupt" / "metadata.json"
CONTAINER = "weishaupt-capture"
# messages a device's own file decodes in place of a broadcast one (custom_components/weishaupt/model.py)
SUPERSEDES = {"ka/Status": "broadcast/KaStatus", "ob/Status": "broadcast/KaStatus"}
_channel: subprocess.Popen | None = None  # the connection of `command`
# The circuits of the recording: the test installation (two WTC-GB, the system manager, three heating modules, three
# room units) and the files ebusd may load at 08 in place of bc1. The devices of later definitions at other
# addresses (bc3, bc4, em4 to em8 from 3.3.0, the WRSol at 15 from 3.4.0) are left out, so that the recording keeps
# the installation the tests are written for; `--circuits all` records every circuit of the metadata.
REFERENCE = ("bc1", "bc2", "ob", "ga12", "ga315", "ka", "em1", "em2", "em3", "fs1", "fs2", "fs3", "broadcast")
# Scan answer of every device: manufacturer 0x50, identification "W", software 11.04 as the scan of the test
# installation reports; the hardware version is made up (the scan answer is all the simulated ebusd needs).
SCAN_ANSWER = "0a50570000000011040102"
CLOCK_TELEGRAM = "f1fe070009000d05471418110326/"
CLOCK_FIND = "find -p -h -vvv -c broadcast Datetime"
CLOCK_EVIDENCE = "fe070009000c00451118110326"


def command(text: str) -> str:
    """The answer of the ebusd in CONTAINER, over a connection opened inside that container. No port is published: a
    port of the host may lead to another container's ebusd, one with a bus, and these commands hold writes."""
    global _channel
    if _channel is None or _channel.poll() is not None:
        _channel = subprocess.Popen(
            ["docker", "exec", "-i", CONTAINER, "bash", "-c",
             "exec 3<>/dev/tcp/127.0.0.1/8888 || exit 1; cat <&3 & cat >&3"],
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    buf, until = b"", time.monotonic() + 10
    try:
        _channel.stdin.write(text.encode() + b"\n")
        _channel.stdin.flush()
        while not buf.endswith(b"\n\n"):
            ready, _, _ = select.select([_channel.stdout], [], [], max(0.0, until - time.monotonic()))
            chunk = os.read(_channel.stdout.fileno(), 65536) if ready else b""
            if not chunk:
                raise OSError(f"no answer to {text!r}")
            buf += chunk
    except OSError:
        close()
        raise
    return buf[:-2].decode()


def close() -> None:
    """End the connection to the container (the next one is another ebusd)."""
    global _channel
    if _channel is not None:
        _channel.kill()
        _channel.wait()
        _channel = None


def run(ebusd: Path | None, config: Path, inject: list[str], scanconfig: bool = True, image: str = "") -> None:
    """Start ebusd without a bus device: the binary `ebusd` in a plain image, or the ebusd of `image`. Granted the level
    `install`, which the installer settings carry from definitions 4.0.0: without it ebusd lists no such write line."""
    close()
    subprocess.run(["docker", "rm", "-f", CONTAINER], capture_output=True, check=False)
    start = (["-v", f"{ebusd}:/ebusd:ro", "-v", f"{config}:/cfg:ro", "debian:trixie-slim", "/ebusd"] if not image
             else ["-v", f"{config}:/cfg:ro", "--entrypoint", "ebusd", image])
    subprocess.run(
        ["docker", "run", "-d", "--name", CONTAINER, *start,
         "-f", *(["--scanconfig"] if scanconfig else []), "--configpath=/cfg", "-d", "/dev/null",
         "--accesslevel=install", "--updatecheck=off", "--inject", *inject],
        capture_output=True, check=True)
    for _ in range(40):
        time.sleep(0.5)
        try:
            info = command("info")
            if "messages: " in info and ("loaded" in info or not scanconfig):
                time.sleep(1.0)
                return
        except OSError:
            continue
    raise SystemExit("ebusd did not come up")


def scanned_config(config: Path, info: str) -> Path:
    """A copy of `config` with only the device files the scan loaded.

    Without --scanconfig ebusd loads every file at start-up, and two files of one address (definitions 2.4.0 and
    later: the gas boiler `08.w.bc1` and the oil boiler `08.w.ob`; 4.7.0: three automats at `38`, where nothing answers here) stop
    the load with a duplicate ID."""
    loaded = dict(re.findall(r'address ([0-9a-f]{2}): .*loaded "([^"]+)"', info))
    copy = Path(tempfile.mkdtemp(prefix="weishaupt-capture-", dir=Path.home()))
    shutil.copytree(config, copy, dirs_exist_ok=True)
    for path in copy.rglob("*.csv"):
        address = path.name[:2]
        relative = path.relative_to(copy).as_posix()
        if path.name[2:5] == ".w." and loaded.get(address) != relative:
            path.unlink()
    # a scan reads only the folder of the manufacturer a device answers as (`tem/` for a WRSol): the folder of a
    # manufacturer nothing on this bus answers as is left out (definitions 3.7.0: `tem/15..wrsol` and `tem/fc..wrsol`
    # share their circuit and names, and loading both stops at a duplicate name)
    manufacturers = {m.lower() for m in re.findall(r'scanned "MF=([^;"]+)', info)}
    for path in list(copy.rglob("*.csv")):
        if path.parent != copy and path.relative_to(copy).parts[0].lower() not in manufacturers:
            path.unlink()
    kromschroeder = set(re.findall(r'address ([0-9a-f]{2}): [^\n]*scanned "MF=Kromschroeder;', info))
    for path in copy.rglob("*.csv"):
        resolve_conditions(path, kromschroeder)
    return copy


CONDITION_DEFINITION = re.compile(r"^\*\[([^\]=]+)\],scan,,,,MF,([0-9a-f]{2})$", re.I)
CONDITION_USE = re.compile(r"^((?:\[[^\]]*\])+)(.*)$")


def resolve_conditions(path: Path, kromschroeder: set[str]) -> None:
    """What ebusd makes of the conditions of a file after a scan, written into the file (definitions 3.2.0 and later:
    `ka/Status` of the broadcast file with a system manager at 15, the `Status` of the boiler files with an automat at
    08). Without --scanconfig ebusd resolves no condition and a conditional message stays unavailable: a row whose
    conditions hold (a Kromschroeder device answered the scan at the address each one names) loses them, the others
    are left out. These captures never put a manager next to an automat with a status of its own, where the
    broadcast file's row would also take the telegram first (the workbench's scripts/fixtures.py handles that)."""
    lines = path.read_text(encoding="utf-8").splitlines()
    where = {m.group(1).lower(): m.group(2).lower() for m in map(CONDITION_DEFINITION.match, lines) if m}
    if not where:
        return
    out = []
    for line in lines:
        if CONDITION_DEFINITION.match(line):
            continue
        match = CONDITION_USE.match(line)
        if match:
            uses = re.findall(r"\[([^\]=]+)=([^\]]*)\]", match.group(1))
            if not all(where.get(name.lower()) in kromschroeder and value == "80" for name, value in uses):
                continue
            line = match.group(2)
        out.append(line)
    path.write_text("\n".join(out) + "\n", encoding="utf-8")


def crc(data: bytes) -> int:
    """Checksum of a Weishaupt register telegram over the bytes after it (CRC-8, polynomial 0x5C)."""
    value = data[0]
    for byte in data[1:]:
        for _ in range(8):
            value = ((value << 1) ^ 0x5C) & 0xFF if value & 0x80 else (value << 1) & 0xFF
        value ^= byte
    return value


def probe_commands(fixtures: list[dict], write_definitions: dict[str, str]) -> list[str]:
    """The `write -h` commands asked of ebusd for every captured write telegram."""
    placeholders = {}
    for circuit, text in write_definitions.items():
        for row in csv.reader(io.StringIO(text)):
            if len(row) > 8:
                placeholders[f"{circuit}/{row[2]}"] = row[7][:2]
    commands = []
    for reading in fixtures:
        key = f"{reading['circuit']}/{reading['message']}"
        if reading["type"] != "write" or key not in placeholders:
            continue
        data = bytes.fromhex(reading["master"])
        telegram = f"{reading['zz']}5023{len(data):02x}{data.hex()}"
        placeholder = f"{reading['zz']}5023{len(data):02x}{placeholders[key]}{data[1:].hex()}"
        wrong = f"{reading['zz']}5023{len(data):02x}{(data[0] ^ 1):02x}{data[1:].hex()}"
        source = "" if reading["qq"] == "31" else f"-s {reading['qq']} "
        commands += [f"write -c weishaupt-probe -h {telegram}", f"write -c weishaupt-probe -h {placeholder}",
                     f"write {source}-c {reading['circuit']} -h {telegram}",
                     f"write {source}-c {reading['circuit']} -h {wrong}"]
    # the date and time broadcast of the evidence record (2026-11-18 11:45:00, from 31): the circuit as written in
    # the files, and in lower case
    commands += [f"write -c Broadcast -h {CLOCK_EVIDENCE}", f"write -c broadcast -h {CLOCK_EVIDENCE}"]
    return list(dict.fromkeys(commands))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--ebusd", type=Path, required=True)
    parser.add_argument("--config", type=Path, required=True)
    parser.add_argument("--fixtures", type=Path, default=ROOT / "tests" / "data" / "fixtures.json")
    parser.add_argument("--out", type=Path, default=ROOT / "tests" / "data" / "ebusd-golden.json")
    parser.add_argument("--stock-image", default="", help="image of a stock ebusd, to record its write answers")
    parser.add_argument("--circuits", default=",".join(REFERENCE),
                        help="circuits to record, comma-separated (default: the test installation), or all")
    args = parser.parse_args()

    metadata = json.loads(METADATA.read_text())
    circuits = {c["circuit"]: c["address"] for d in metadata["devices"].values() for c in d["circuits"]}
    if args.circuits != "all":
        wanted = args.circuits.split(",")
        circuits = {c: a for c, a in circuits.items() if c in wanted}
    scans = [f"ff{address}070400/{SCAN_ANSWER}" for address in circuits.values() if address != "fe"]

    run(args.ebusd.resolve(), args.config.resolve(), scans)
    info = command("info")
    definitions = {circuit: command(f"find -f -c {circuit}") for circuit in circuits}
    write_definitions = {circuit: text for circuit in circuits
                         if (text := command(f"find -f -w -c {circuit}")) and not text.startswith("ERR")}
    fixtures = json.loads(args.fixtures.read_text())["readings"]
    write_commands = probe_commands(fixtures, write_definitions)
    writes = {"fork": {c: command(c) for c in write_commands}}
    if args.stock_image:
        run(None, args.config.resolve(), scans, image=args.stock_image)
        writes["stock"] = {c: command(c) for c in write_commands}
        writes["stock_version"] = command("info").splitlines()[0].removeprefix("version: ")

    # ID and addresses of every message, from what ebusd loaded
    lines: dict[str, list[str]] = {}
    for circuit, text in definitions.items():
        for row in csv.reader(io.StringIO(text)):
            if len(row) > 8:
                lines.setdefault(f"{circuit}/{row[2]}", row)
    # One telegram per message, from the fixtures of the release: bus captures, each with the text ebusd is
    # known to answer for it. A reading that is an example of an invalid answer is not the one replayed, nor that of a
    # device without a value (`-`, definitions 4.7.1: another installation's room unit) where one with a value exists.
    chosen: dict[str, dict] = {}
    for reading in sorted(json.loads(args.fixtures.read_text())["readings"],
                          key=lambda r: r.get("case") == "not-available"):
        key = f"{reading['circuit']}/{reading['message']}"
        if (reading["type"] == "write" or reading.get("case") in ("first-byte-not-zero", "refused")
                or key not in lines):
            continue
        chosen.setdefault(key, reading)
    # the status broadcast a device's own file decodes (definitions 3.0.0: `ka/Status` with the manager's file):
    # ebusd gives `broadcast/KaStatus` nothing then, and its telegram would only overwrite the other's
    superseded = {old for new, old in SUPERSEDES.items() if new in lines}
    for key in superseded:
        chosen.pop(key, None)
    # a date and time broadcast of the clock master f1 (evidence record choice-date-program-writes, 2026-11-18
    # 14:48:04): ebusd keeps it in the passive Datetime of the general broadcast file, with its source and the time
    # of receipt, which `find -p -h -vvv` gives without a bus request
    inject = scans + [reading["telegram"] for reading in chosen.values()] + [CLOCK_TELEGRAM]

    # Second run without --scanconfig: every file is loaded at start-up, before the telegrams are injected
    # (with --scanconfig the files are loaded after the scan answers, too late for the injected telegrams).
    config = scanned_config(args.config.resolve(), info)
    run(args.ebusd.resolve(), config, inject, scanconfig=False)
    reads, differ = {}, []
    for key, reading in chosen.items():
        circuit, name = key.split("/")
        reads[key] = command(f"read -m 9999 -c {circuit} {name}")
        if reads[key] != reading["text"]:
            differ.append((key, reads[key], reading["text"]))
    # A setting of which only the write telegram was captured: ebusd cannot be made to hold a read of it. Its
    # read answers the value of that write, as the fixtures give it (the evidence record has the read-back).
    written_only = {}
    for reading in json.loads(args.fixtures.read_text())["readings"]:
        key = f"{reading['circuit']}/{reading['message']}"
        if reading["type"] == "write" and key not in reads and key in lines:
            written_only[key] = reading["text"]
    reads.update(written_only)
    clock = command(CLOCK_FIND)
    subprocess.run(["docker", "rm", "-f", CONTAINER], capture_output=True, check=False)
    shutil.rmtree(config)

    version = info.splitlines()[0].removeprefix("version: ")
    args.out.write_text(json.dumps({
        "note": "Answers of a real ebusd without a bus device; see scripts/capture_ebusd.py",
        "ebusd": version, "definitions_version": metadata["definitions"]["version"],
        "info": info, "definitions": definitions, "write_definitions": write_definitions, "writes": writes,
        "clock": {"command": CLOCK_FIND, "telegram": CLOCK_TELEGRAM, "answer": clock},
        "reads": reads,
        "reads_not_decoded_here": sorted(written_only)}, indent=1, ensure_ascii=False) + "\n")
    print(f"{version}: {len(definitions)} circuits, {len(reads)} of {len(metadata['messages'])} messages read "
          f"({len(written_only)} taken from the fixtures as they are), "
          f"{len(differ)} answers that differ from the fixtures")
    for key, got, expected in differ[:10]:
        print(" ", key, repr(got), "fixtures:", repr(expected))
    # the messages of a device whose file the scan did not load (the oil boiler beside the gas boiler 1) are not read
    readable = [k for k, m in metadata["messages"].items()
                if (m.get("read") or m.get("passive")) and k in lines and k not in superseded]
    if differ or set(reads) != set(readable):  # a write-only message (the date and time broadcast) has no read
        raise SystemExit(1)


if __name__ == "__main__":
    main()
