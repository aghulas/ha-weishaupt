#!/bin/sh
# Create the test environment (once) and run the whole test suite.
#
#   scripts/test.sh              every test
#   scripts/test.sh -k reader    arguments are passed to pytest
#   scripts/test.sh --parts      every test, in as many processes at a time as half the processors
#   scripts/test.sh --parts 3    in three (first argument; others are passed to pytest)
#
# In parts, the files are handed out to the processes as they become free, pytest-xdist gives one total, and
# tests/parts.py checks from what each process recorded that every test collected has run. Several runs at a time
# can share the environment.
#
# Needs Python 3.14 (the version the pinned Home Assistant runs on). PYTHON=/path/to/python3.14 selects it,
# VENV=/some/dir puts the environment elsewhere than .venv.
set -eu
cd "$(dirname "$0")/.."
PYTHON="${PYTHON:-python3.14}"
VENV="${VENV:-.venv}"
if ! command -v "$PYTHON" >/dev/null 2>&1; then
  echo "Python 3.14 not found (looked for '$PYTHON'); set PYTHON=/path/to/python3.14" >&2
  exit 2
fi
if [ ! -x "$VENV/bin/python" ] || ! cmp -s requirements_test.txt "$VENV/requirements_test.txt"; then
  "$PYTHON" -m venv "$VENV"
  "$VENV/bin/python" -m pip install --quiet --upgrade pip
  "$VENV/bin/python" -m pip install --quiet -r requirements_test.txt
  cp requirements_test.txt "$VENV/requirements_test.txt"
fi
if [ "${1:-}" != "--parts" ]; then
  exec "$VENV/bin/python" -m pytest "$@"
fi
shift
case "${1:-}" in
  "" | *[!0-9]*) PARTS=$("$VENV/bin/python" -c 'import os; print(max(2, (os.cpu_count() or 2) // 2))') ;;
  0) echo "--parts needs at least 1" >&2; exit 2 ;;
  *) PARTS="$1"; shift ;;
esac
TESTS_RECORD=$(mktemp -d)
export TESTS_RECORD
trap 'rm -rf "$TESTS_RECORD"' EXIT
"$VENV/bin/python" -m pytest -n "$PARTS" --dist loadfile --max-worker-restart 0 "$@"
"$VENV/bin/python" tests/parts.py check "$TESTS_RECORD"
