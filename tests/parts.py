"""The suite in parts: which test file goes to which part, and the proof that the parts together ran every test.

    TESTS_PART=2/6 pytest             the second of six parts (how GitHub runs the suite, a job for each part)
    TESTS_RECORD=dir pytest           each process writes to `dir` what it collected, what it ran and how long it took
    python tests/parts.py check dir   the records of one run: every test collected ran exactly once
    python tests/parts.py weigh dir   write durations.json from the records of a complete run
    python tests/parts.py slowest dir [30]

A file is never divided, and its part follows from the files of this folder and `durations.json` alone. A file
that is not in `durations.json` counts as an average one: a new test file needs no entry, only the balance gains
from weighing again from time to time.
"""
from __future__ import annotations

import json
import sys
from collections import Counter
from pathlib import Path

TESTS = Path(__file__).resolve().parent
DURATIONS = TESTS / "durations.json"


def parse(text: str) -> tuple[int, int]:
    """`2/6` -> (2, 6)."""
    part, count = (int(number) for number in text.split("/"))
    if not 1 <= part <= count:
        raise ValueError(f"no part {text}")
    return part, count


def assign(files: list[str], durations: dict[str, float], count: int) -> dict[str, int]:
    """File name -> part (from 1): the longest file first, each to the part that has the least to do."""
    known = [durations[file] for file in files if file in durations]
    average = sum(known) / len(known) if known else 1.0
    load = [0.0] * count
    parts = {}
    for file in sorted(files, key=lambda file: (-durations.get(file, average), file)):
        lightest = load.index(min(load))
        load[lightest] += durations.get(file, average)
        parts[file] = lightest + 1
    return parts


def files_of(part: int, count: int) -> set[str]:
    files = [path.name for path in TESTS.glob("test_*.py")]
    parts = assign(files, json.loads(DURATIONS.read_text(encoding="utf-8")), count)
    return {file for file in files if parts[file] == part}


def problems(records: list[dict]) -> list[str]:
    """What is wrong with the records of one run, one for each process; nothing if the parts make the whole suite."""
    if not records:
        return ["no record"]
    whole = Counter(records[0]["collected"])
    if not whole:
        return ["no test collected"]
    found = [f"process {number} collected other tests than process 1"
             for number, record in enumerate(records[1:], 2) if Counter(record["collected"]) != whole]
    ran = Counter(test for record in records for test in record["ran"])
    found += [f"never ran: {test}" for test in sorted((whole - ran).keys())]
    found += [f"ran more often than collected: {test}" for test in sorted((ran - whole).keys())]
    return found


def main(command: str, folder: str, number: str = "30") -> int:
    records = [json.loads(path.read_text(encoding="utf-8")) for path in sorted(Path(folder).rglob("record-*.json"))]
    found = problems(records)
    if found:
        print("\n".join(found[:50]), f"{len(found)} problem(s): the parts are not the whole suite", sep="\n")
        return 1
    ran = {test: seconds for record in records for test, seconds in record["ran"].items()}
    if command == "check":
        print(f"{len(ran)} tests collected, each ran exactly once, in {len(records)} processes")
    elif command == "weigh":
        files: Counter[str] = Counter()
        for test, seconds in ran.items():
            files[Path(test.split("::")[0]).name] += seconds
        DURATIONS.write_text(json.dumps({file: round(files[file], 1) for file in sorted(files)}, indent=1) + "\n",
                             encoding="utf-8")
    elif command == "slowest":
        for test in sorted(ran, key=ran.get, reverse=True)[:int(number)]:
            print(f"{ran[test]:7.1f} s  {test}")
    else:
        raise SystemExit(__doc__)
    return 0


if __name__ == "__main__":
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    raise SystemExit(main(*sys.argv[1:]))
