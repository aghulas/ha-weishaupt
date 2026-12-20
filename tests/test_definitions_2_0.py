"""Definitions 2.0.0: `SwitchOnRuntime` is published in minutes with the CSV divisor -15. In ebusd a negative divisor
multiplies: the value is the register times 15 and the register is the value divided by 15. The tests derive the
2.0.0 field from the bundled metadata (as the release publishes it) and, when the release files are on the machine
(WEISHAUPT_RELEASE_DIR, default ~/dev/weishaupt-ebus/out/release), run the integration's own loader on them."""
import copy
import hashlib
import json
import os
from pathlib import Path

import pytest

from weishaupt_core.ebusd import parse_definitions
from weishaupt_core.metadata_file import accepted, choose
from weishaupt_core.model import ACCEPTED_DEFINITIONS, METADATA_FILE, Model
from weishaupt_core.writes import default_step, write_specs

BUNDLED = json.loads(METADATA_FILE.read_text(encoding="utf-8"))
ROOMS = ("fs1", "fs2", "fs3")
RELEASE = Path(os.environ.get("WEISHAUPT_RELEASE_DIR", Path.home() / "dev/weishaupt-ebus/out/release"))


def as_2_0_0(data: dict) -> dict:
    """The metadata as definitions 2.0.0 publish it: the one changed field."""
    data = copy.deepcopy(data)
    data["definitions"]["version"] = "2.0.0"
    for room in ROOMS:
        fld = data["messages"][f"{room}/SwitchOnRuntime"]["fields"][0] if isinstance(data["messages"], dict) else next(
            m for m in data["messages"] if (m["circuit"], m["name"]) == (room, "SwitchOnRuntime"))["fields"][0]
        fld.update(divisor=-15, min=0, max=240, step=15)
    return data


@pytest.fixture(scope="module")
def model():
    return Model.from_dict(as_2_0_0(BUNDLED))


@pytest.fixture(scope="module")
def specs(model, golden):
    loaded = {}
    for circuit, text in golden["write_definitions"].items():
        # the CSV of 2.0.0: UIN,-15,0-240:15,min for the three fields (the divisor column of ebusd shows -15)
        text = "\n".join(line.replace(",UIN,,min,minutes", ",UIN,-15,min,minutes") if "SwitchOnRuntime" in line else line
                         for line in text.splitlines())
        loaded[circuit] = parse_definitions(text)
    return write_specs(model, loaded)[0]


@pytest.fixture(scope="module")
def spec(specs):
    return specs["fs1/SwitchOnRuntime"]


def test_the_range_reaches_the_next_major(model):
    assert ACCEPTED_DEFINITIONS == ">=0.6.0, <5.0"  # 2.0 support kept 1.x; 3.0 support keeps 2.x; 4.0 keeps 3.x
    assert accepted("1.6.0") and accepted("2.0.0") and accepted("2.9.9") and accepted("3.0.0")


def test_the_field_is_the_one_of_the_release(model):
    for room in ROOMS:
        fld = model.messages[f"{room}/SwitchOnRuntime"].fields[0]
        assert (fld.divisor, fld.minimum, fld.maximum, fld.step, fld.unit) == (-15, 0, 240, 15, "min")


def test_all_three_become_writable_with_minutes_bounds_and_step(specs):
    for room in ROOMS:
        spec = specs[f"{room}/SwitchOnRuntime"]
        assert (spec.divisor, spec.minimum, spec.maximum, spec.step, spec.unit) == (-15, 0.0, 240.0, 15.0, "min")
        assert spec.decimals == 0


def test_read_is_the_register_times_the_multiplier(spec):
    assert spec.value_of(3) == 45.0 and spec.value_of(0) == 0.0 and spec.value_of(16) == 240.0
    assert spec.raw_of_text("45") == 3 and spec.raw_of_text("240") == 16 and spec.raw_of_text("0") == 0
    assert spec.raw_of_text("-") is None
    assert spec.raw_of_values(("45",)) == 3


def test_write_is_the_value_divided_by_the_multiplier(spec):
    assert spec.raw(45) == 3 and spec.raw(240) == 16 and spec.raw(0) == 0 and spec.raw(15.0) == 1
    # the telegram carries the register value: 45 min is register 3, 60 min register 4 (low byte first)
    assert spec.telegram(45).endswith("10010300") and spec.telegram(60).endswith("10010400")


def test_a_value_that_is_not_a_multiple_is_refused_not_rounded(spec):
    for value in (3, 50, 7.5, 14.9, 16):
        with pytest.raises(ValueError, match="multiple of 15"):
            spec.raw(value)
        assert not spec.on_step(value)
    for value in (0, 15, 45, 240):
        assert spec.on_step(value)


def test_a_value_out_of_the_type_is_refused(spec):
    with pytest.raises(ValueError):
        spec.raw(15 * 70000)


def test_round_trip(spec):
    for raw in range(0, 17):
        assert spec.raw(spec.value_of(raw)) == raw


def test_the_default_step():
    assert default_step(1) == 1.0 and default_step(10) == 0.1 and default_step(-15) == 15.0


def test_an_ebusd_still_on_definitions_1_x_is_not_written_by_the_bundled_field(golden):
    """The bundled field (2.x: minutes, divisor -15) and the CSV of the same release: 45 minutes is register 3.
    The same field against the 1.x CSV (no divisor) that an ebusd not updated still loads: not written (the CSV
    differs), never a wrong write."""
    model = Model.load()
    loaded = {c: parse_definitions(t) for c, t in golden["write_definitions"].items()}
    spec = write_specs(model, loaded)[0]["fs1/SwitchOnRuntime"]
    assert (spec.divisor, spec.maximum, spec.step) == (-15, 240.0, 15.0)
    assert spec.raw(45) == 3 and spec.value_of(3) == 45.0
    old = {c: parse_definitions("\n".join(line.replace(",UIN,-15,min,", ",UIN,,min,") for line in t.splitlines()))
           for c, t in golden["write_definitions"].items()}
    mixed = write_specs(model, old)
    assert "fs1/SwitchOnRuntime" not in mixed[0]
    assert {r.key: r.reason for r in mixed[1]}["fs1/SwitchOnRuntime"] == "ebusd loaded another write definition"


def test_the_mqtt_bridge_builds_the_same_spec_from_the_metadata_alone(model):
    from weishaupt_core.mqtt_bridge import _mqtt_write_specs
    keys = {f"{room}/SwitchOnRuntime" for room in ROOMS}
    specs, not_writable = _mqtt_write_specs(model, set(ROOMS), keys)
    for key in keys:
        spec = specs[key]
        assert (spec.divisor, spec.minimum, spec.maximum, spec.step) == (-15, 0.0, 240.0, 15.0)
        assert spec.raw(45) == 3 and spec.value_of(3) == 45.0 and spec.raw_of_values(("45",)) == 3
        assert not spec.on_step(3) and spec.on_step(45)
    # a field of the metadata without a step: one register unit, 15 minutes
    data = as_2_0_0(BUNDLED)
    for message in (data["messages"].values() if isinstance(data["messages"], dict) else data["messages"]):
        if message["name"] == "SwitchOnRuntime":
            message["fields"][0].pop("step")
    specs, _ = _mqtt_write_specs(Model.from_dict(data), {"fs1"}, {"fs1/SwitchOnRuntime"})
    assert specs["fs1/SwitchOnRuntime"].step == 15.0


def test_positive_divisors_are_unchanged(model, specs):
    for key, spec in specs.items():
        if spec.divisor > 1:
            assert spec.raw(spec.minimum + spec.step) == round((spec.minimum + spec.step) * spec.divisor)
            assert spec.value_of(7) == 7 / spec.divisor
        elif spec.divisor == 1:
            assert spec.value_of(7) == 7.0


# ---- the real release files, when they are on the machine -----------------------------------------------------------

REAL = RELEASE / "weishaupt-metadata-2.0.0.json"
real = pytest.mark.skipif(not REAL.is_file() or not (RELEASE / "weishaupt-metadata-1.6.0.json").is_file(),
                          reason="release files not on this machine")


def _folder(tmp_path, version):
    folder = tmp_path / version
    folder.mkdir()
    for name in (f"weishaupt-metadata-{version}.json", f"sha256sums-{version}.txt"):
        (folder / name).write_bytes((RELEASE / name).read_bytes())
    return folder


@real
def test_the_real_2_0_0_file_is_older_than_the_bundled_one(tmp_path):
    """From 1.7.0 the integration ships 2.4.1, from 1.8.0 2.5.1: the 2.0.0 file beside the configuration is refused as not newer,
    and the bundled field is the one 2.0.0 introduced."""
    choice = choose(_folder(tmp_path, "2.0.0"))
    assert choice.source == "bundled" and "not newer" in choice.refused["weishaupt-metadata-2.0.0.json"]
    for room in ROOMS:
        fld = choice.model.messages[f"{room}/SwitchOnRuntime"].fields[0]
        assert (fld.divisor, fld.minimum, fld.maximum, fld.step, fld.unit) == (-15, 0, 240, 15, "min")


@real
def test_only_switchonruntime_differs_between_1_6_0_and_2_0_0():
    old = Model.from_dict(json.loads((RELEASE / "weishaupt-metadata-1.6.0.json").read_text(encoding="utf-8")))
    new = Model.from_dict(json.loads((RELEASE / "weishaupt-metadata-2.0.0.json").read_text(encoding="utf-8")))
    assert set(old.messages) == set(new.messages) and len(new.messages) == 692
    meaning = ("name", "type", "index", "kind", "unit", "divisor", "values", "skip", "guard", "minimum", "maximum", "step")
    changed = {}
    for key, was in old.messages.items():
        now = new.messages[key]
        assert len(was.fields) == len(now.fields)
        fields = {x.name: {a: (getattr(x, a), getattr(y, a)) for a in meaning if getattr(x, a) != getattr(y, a)}
                  for x, y in zip(was.fields, now.fields) if any(getattr(x, a) != getattr(y, a) for a in meaning)}
        if fields:
            changed[key] = fields
        if was.write != now.write:  # the 2.0.0 release also lists one more thing as open on three read-only settings
            assert key.endswith(("HolidayStartThird", "HolidayEndThird"))
            assert {f for f in was.write.__dataclass_fields__ if getattr(was.write, f) != getattr(now.write, f)} == {"open"}
    assert changed == {f"{room}/SwitchOnRuntime": {"value": {"divisor": (None, -15), "maximum": (10, 240),
                                                              "step": (None, 15)}} for room in ROOMS}
    assert old.devices == new.devices and old.groups == new.groups


@real
def test_the_real_2_0_0_write_specs_with_the_real_csv(tmp_path):
    """The write definitions of the 2.0.0 CSV (the tarball of the release) against the 2.0.0 metadata."""
    import tarfile
    archive = RELEASE / "weishaupt-ebusd-config-2.0.0.tar.gz"
    if not archive.is_file():
        pytest.skip("no tarball")
    with tarfile.open(archive) as tar:
        rows = []
        for member in tar.getmembers():
            if member.isfile() and member.name.endswith(".csv"):
                text = tar.extractfile(member).read().decode("utf-8", "replace")
                rows += [line for line in text.splitlines() if ",SwitchOnRuntime," in line]
    assert len(rows) == 6  # a read and a write definition for each of the three room units
    assert all(",UIN,-15,0-240:15,min," in line for line in rows), rows
