"""What may be written and the bytes of a write, against the bus captures of the definitions release and the
answers a real ebusd gave (fork build with the run-time checksum, and a stock build) to the same commands."""
import json
from collections import Counter
from dataclasses import replace
from pathlib import Path

import pytest
from defs471 import GB_KEYS

from fake_ebusd import FakeEbusd
from weishaupt_core.ebusd import Definition, FieldDefinition, parse_definitions
from weishaupt_core.model import Model
from weishaupt_core.model import single_setting
from weishaupt_core.writes import BOILER_REASON, TimeSpec, capability, crc, default_step, linked, round_half_away, write_specs


@pytest.fixture(scope="module")
def model():
    return Model.load()


@pytest.fixture(scope="module")
def loaded(golden):
    return {circuit: parse_definitions(text) for circuit, text in golden["write_definitions"].items()}


@pytest.fixture(scope="module")
def specs(model, loaded):
    specs, refused, placeholders = write_specs(model, loaded)
    # settings the definitions give no range: read only. From 3.0.0 ControlVariation is a value list (a select);
    # from 3.9.0 the holiday years have the range 0 to 99: no setting is left without one
    # 4.10.0: P42 of a boiler, and 24 settings of two WTC-GB, are written by the bridge's own sequence, never from here
    assert {r.key: r.reason for r in refused if r.exposed} == dict.fromkeys({"ga315/PumpSpeedMin", *GB_KEYS}, BOILER_REASON)
    assert specs["fs1/ControlVariation"].values == {0: "ConstantFlow", 1: "Outside", 2: "OutsideAndRoom", 3: "Room"}
    # program slots and the date and time broadcast: writable in the definitions, not offered here
    assert len([r for r in refused if not r.exposed]) == 253
    return specs


@pytest.fixture(scope="module")
def captured():
    from conftest import DATA
    return [r for r in json.loads((DATA / "fixtures.json").read_text())["readings"] if r["type"] == "write"]


# the choices, by the name of the setting: the circuits that have it
_ROOMS, _MODULES = ("fs1", "fs3"), ("em2", "em3")
CHOICES = {f"{circuit}/{name}" for name, circuits in {
    "DHWLegionellaDay": ("ka", *_ROOMS), "CircWithLegionella": ("ka", *_ROOMS), "LegionellaSolar": ("ka", *_ROOMS),
    "HolidayTempLevel": ("fs1", "fs2", "fs3"), "ControlVariation": ("fs1", "fs2", "fs3"),
    # 4.9.0, with the circuits of the settings above other than `ka`
    "OperatingMode": ("ka", *_ROOMS, *_MODULES), "DHWLoadingPriority": ("ka", "fs1", "fs2", "fs3"),
    "HeatingCircuitType": ("fs1", "fs2", "fs3"), "ReducedOperation": (*_ROOMS, *_MODULES),
    "SummerTimeStartMonth": ("ka", *_ROOMS), "SummerTimeEndMonth": ("ka", *_ROOMS), "InputH1Function": ("ka", *_ROOMS, *_MODULES),
    "BuildingConstruction": _ROOMS, "PumpSpeedVariant": _MODULES, "SolarYieldHC": _MODULES,
    "SequenceChange": ("ka",), "InputN1Signal": ("ka",), "OutputMFA1Function": ("ka",), "OutputMFA2Function": ("ka",),
    "OutputVAFunction": ("ka",), "BoilerSequence1First": ("ka",), "BoilerSequence1Second": ("ka",),
    "BoilerSequence2First": ("ka",), "BoilerSequence2Second": ("ka",)}.items() for circuit in circuits}


def test_exactly_the_settings_the_metadata_marks_writable(model, specs):
    """195 settings of one value: 135 numbers, 57 choices and 3 times of day. 87 up to definitions 4.8.0; 4.9.0 opens 97
    more, every one tried on an installation (test_definitions_4_9.py). The six holiday
    years were marked writable without a range up to 3.8.0 (read only); from 3.9.0 they take 0 to 99. From definitions 0.6.0 the setback and frost protection temperatures of room unit 2
    have no write line (the room unit shares the store of em1). The program slots and the date and time broadcast
    are writable in the definitions and not offered by this version. From 3.1.0 the de-couple maximum of the system
    manager (`ka/DeCoupleMaxTemp`, parameter 553) is writable too. From 4.0.0-rc.2 the six holiday dates of room
    unit 2 are read from room unit 1 (`shared_with`, no write line): not offered."""
    marked = {key for key, message in model.messages.items() if single_setting(message) is not None}
    assert set(specs) == marked - {"ga315/PumpSpeedMin", *GB_KEYS}  # those of a boiler, by the bridge only
    assert len(specs) == 195 and "ka/DeCoupleMaxTemp" in specs and "fs2/RoomSetbackTemp" not in specs and "fs2/RoomFrostProtectionTemp" not in specs
    assert {key for key, spec in specs.items() if spec.values} == CHOICES
    assert {key for key, spec in specs.items() if isinstance(spec, TimeSpec)} == {
        "ka/LegionellaStartTime", "fs1/LegionellaStartTime", "fs3/LegionellaStartTime"}
    # the classes of the metadata, as they are. 4.0.0: normal and setback room temperature, the room units' hot-water
    # setpoint and their holiday dates and level are comfort (29: room unit 2's six holiday dates are kept by room
    # unit 1 from 4.0.0-rc.2); the system manager's hot-water setpoint moved to
    # regulation, at the ebusd level `install` with 40 other settings; 17 regulation settings of the user level
    # (heating curves, frost protection, summer/winter change-over) stay confirmed here. 4.9.0: 97 more regulation
    # settings, 87 of them at the level `install`; the ten of the user level (the operating modes among them) are
    # confirmed too. 4.9.3: 2 more, 5.0.0: 9 more, at the level `install`
    assert Counter(spec.risk for spec in specs.values()) == {"regulation": 166, "comfort": 29}
    assert {key.split("/")[1] for key, spec in specs.items() if spec.risk == "comfort"} == {
        "RoomNormalTemp", "RoomSetbackTemp", "DHWSetpoint", "HolidayStartDay", "HolidayStartMonth",
        "HolidayStartYear", "HolidayEndDay", "HolidayEndMonth", "HolidayEndYear", "HolidayTempLevel"}
    levels = Counter((spec.risk, model.messages[key].write.level) for key, spec in specs.items())
    assert levels == {("regulation", "install"): 139, ("comfort", None): 29, ("regulation", None): 27}
    assert model.messages["ka/DHWSetpoint"].write.level == "install"
    for key, spec in specs.items():
        assert spec.risk == model.messages[key].write.risk, key
    # eleven settings have no range in the CSV (fractional bounds): the range of their write conditions in the
    # metadata, with its source; the integration holds no range of its own (the twelfth, the setback temperature
    # of room unit 2, is no longer written from definitions 0.6.0)
    from_metadata = {key: (s.minimum, s.maximum, s.step) for key, s in specs.items() if s.bounds_from == "metadata"}
    assert len(from_metadata) == 11
    for key, bounds in from_metadata.items():
        conditions = model.messages[key].write
        assert bounds == (conditions.minimum, conditions.maximum, conditions.step) and specs[key].range_source
    assert {v for k, v in from_metadata.items() if k.endswith("/RoomSetbackTemp")} == {(10.0, 21.5, 0.5)}
    assert {v for k, v in from_metadata.items() if k.endswith("/GradientCurve")} == {(2.5, 40.0, 0.5)}
    for spec in specs.values():  # every other bound and step is the field's
        fld = model.messages[spec.key].fields[0]
        if spec.bounds_from == "definitions" and spec.values is None and not isinstance(spec, TimeSpec):
            assert (spec.minimum, spec.maximum) == (fld.minimum, fld.maximum)
            assert spec.step == (fld.step or default_step(fld.divisor or 1))  # 4.9.0: fs1/RoomSensorCorrection by 0.1 K


def test_every_setting_has_the_source_of_its_metadata(model, specs):
    """The source address comes from the metadata, setting by setting; nothing in the integration decides it. The
    flow limits of the system manager's own circuit (em1) are taken from ff only, those of the heating modules
    (em2, em3) from 31."""
    for key, spec in specs.items():
        source = model.messages[key].write.source
        assert spec.source == source, key
        assert spec.ebusd_source == ("ff" if source == "ff" else None), key
    assert {key for key, spec in specs.items() if spec.source == "31"} == {
        "em2/SupplyMaxTemp", "em2/SupplyMinTemp", "em3/SupplyMaxTemp", "em3/SupplyMinTemp"}
    assert specs["em1/SupplyMaxTemp"].source == specs["em1/SupplyMinTemp"].source == "ff"


def test_the_source_follows_the_metadata_when_it_changes(model, loaded):
    """A metadata that gave another source would be followed: the integration holds no table of sources."""
    import dataclasses
    message = model.messages["em1/SupplyMaxTemp"]
    changed = dataclasses.replace(message, write=dataclasses.replace(message.write, source="31"))
    model2 = dataclasses.replace(model, messages=model.messages | {message.key: changed})
    specs, _, _ = write_specs(model2, loaded)
    assert specs["em1/SupplyMaxTemp"].ebusd_source is None and specs["em2/SupplyMaxTemp"].source == "31"


def test_every_captured_write_telegram_is_built_byte_for_byte(specs, captured):
    """The telegram built for each setting equals the ones captured on the bus (change and restore), for all 184
    settings, from the source the capture shows. A choice is given by the ebusd name of its entry, a time as `HH:MM`."""
    covered = set()
    for reading in captured:
        key = f"{reading['circuit']}/{reading['message']}"
        if key not in specs:  # a program slot or the date and time broadcast: not offered here
            continue
        spec = specs[key]
        value = reading["decoded"]["value"]
        if spec.values is not None or isinstance(spec, TimeSpec):
            value = spec.raw_of_text(value)
        expected = f"{reading['zz']}5023{len(reading['master'].split()):02x}{reading['master'].replace(' ', '')}"
        assert spec.telegram(value) == expected, key
        assert spec.source == reading["qq"] and spec.zz == reading["zz"]
        # one value written in the tests lies between two steps: 1.5 K, where the vendor tool offers 1, 2 and 3
        assert spec.on_step(value) or (key, value) == ("em2/RoomThermostatFunction", 1.5)
        covered.add(key)
    assert covered == set(specs)
    # from 3.0.0 the six captured writes of the control variation too, by the name of the entry; from 3.1.0 the two
    # of the de-couple maximum
    assert sum(1 for r in captured if f"{r['circuit']}/{r['message']}" in specs) == 395  # 5.0.0: 12 more; 4.9.3: 4 more; 4.9.0: 217 more; 3.2.1: the write test of the de-couple minimum; 3.9.0: the 12 of the holiday years (24, then 0); 4.0.0-rc.2: not the 12 of room unit 2's holiday dates


def test_the_changes_of_the_telegram_log(specs):
    """Change and restore telegrams of evidence/settings-writes.md (telegram log of the installation)."""
    log = {"ka/BlockingTime": (2, "cc25000200"), "ka/ChangeOverTime": (51, "88ecfd3300"),
           "ka/DeCoupleMinTemp": (8.5, "00e7fd5500"), "ka/CalorifierSwitchDiff": (2.5, "24e2fd1900"),
           "ka/DHWSwitchDiff": (-5.5, "774001c9ff"), "ka/DHWLoadTime": (10, "7080010a00"),
           "ka/LegionellaSetpoint": (60.5, "0287055d02"), "ka/LegionellaCirculationTime": (660, "bab1099402"),
           "ka/RegulationP": (101, "c49f026500"), "ka/RegulationI": (101, "cc9e026500"),
           "fs1/SwitchOnRuntime": (60, "1010010400"),  # register 4: 60 minutes from 2.0.0 "fs1/FrostProtectionLimitTemp": (-0.5, "e3be02fbff"),
           "fs1/BoilerMCBoostTemp": (2.5, "8011011900"), "fs1/RoomFrostProtectionTemp": (8.5, "ac140a5500"),
           "em2/RoomNormalTemp": (22, "640500dc00"), "em2/RoomSetbackTemp": (21, "c00800d200"),
           "em2/RoomFrostProtectionTemp": (10.5, "54140a6900"), "em2/GradientCurve": (10.5, "8c0e016900"),
           "em2/SummerWinterChangeOverTemp": (20.5, "ac1601cd00"), "em2/SupplyMaxTemp": (75.5, "fe2800f302"),
           "em2/SupplyMinTemp": (8.5, "002b015500"), "em3/GradientCurve": (10.5, "8c0e016900")}
    assert set(log) <= set(specs)
    for key, (value, data) in log.items():
        assert specs[key].telegram(value)[8:] == data, key


def test_encoding():
    assert round_half_away(212.5) == 213 and round_half_away(-212.5) == -213
    assert crc(bytes.fromhex("25000100")) == 0x28


def test_a_value_outside_its_type_is_not_encoded(specs):
    with pytest.raises(ValueError):
        specs["ka/RegulationP"].raw(70000)
    with pytest.raises(ValueError):
        specs["ka/BlockingTime"].raw(-32768)  # signed from definitions 4.8.0; 0x8000 means "no value"


def test_steps(specs):
    spec = specs["ka/DHWLoadTime"]
    assert spec.on_step(170) and not spec.on_step(175)
    assert specs["em2/RoomNormalTemp"].on_step(21.5) and not specs["em2/RoomNormalTemp"].on_step(21.3)


def test_linked_settings(specs, model):
    def keys(spec):
        return tuple(other and other.key for other in linked(spec, model))

    expected = {"em2/RoomNormalTemp": ("em2/RoomSetbackTemp", None), "em2/RoomSetbackTemp": (None, "em2/RoomNormalTemp"),
                "em2/SupplyMinTemp": (None, "em2/SupplyMaxTemp"), "ka/ModulationMax": ("ka/ModulationMin", None),
                "ka/ModulationMin": (None, "ka/ModulationMax"), "ka/BlockingTime": (None, None),
                "fs2/RoomNormalTemp": ("fs2/RoomSetbackTemp", None)}  # kept by fs1: only read here
    assert {key: keys(specs[key]) for key in expected} == expected
    # definitions before 0.8.0 give no link: the two pairs held here, for the settings they have
    assert keys(replace(specs["em2/RoomNormalTemp"], above=None)) == ("em2/RoomSetbackTemp", None)
    assert keys(replace(specs["em2/SupplyMinTemp"], below=None)) == (None, "em2/SupplyMaxTemp")
    assert "ka/SupplyMinTemp" not in model.messages and keys(specs["ka/SupplyMaxTemp"]) == (None, None)


def _definition(**changes) -> Definition:
    base = dict(direction="w", circuit="ka", name="BlockingTime", comment="[WCRC] x",
                fields=(FieldDefinition("value", "m", "UIN", "", "min"),), zz="15", pbsb="5023", id="4c2500")
    return Definition(**(base | changes))


@pytest.mark.parametrize("changes", [
    {"comment": "no marker"}, {"pbsb": "5022"}, {"zz": "35"}, {"id": "4c25"},
    {"fields": (FieldDefinition("value", "m", "UCH", "", "min"),)},
    {"fields": (FieldDefinition("value", "m", "UIN", "10", "min"),)}, {"direction": "r"}])
def test_a_write_definition_that_differs_leaves_the_setting_read_only(model, changes):
    specs, refused, _ = write_specs(model, {"ka": [_definition(**changes)]})
    assert "ka/BlockingTime" not in specs
    assert "ka/BlockingTime" in {r.key for r in refused}
    assert write_specs(model, {"ka": [_definition()]})[0]["ka/BlockingTime"].register == "2500"


def test_what_the_definitions_do_not_open_is_not_offered(model, specs):
    """Up to 4.8.0 the hot-water priority of the system manager was among them. Up to 4.13.1 the sequence of the boilers. From 4.9.0: the
    adaptation of a heating module (it acknowledges the write and keeps its value), the pump control, the
    screed drying, the operating mode of room unit 2 (that of heating module 2 acts)."""
    for key in ("em2/Adaptation", "em3/Adaptation", "em2/PumpControl",
                "fs1/ScreedDryingFunction", "fs2/OperatingMode"):
        assert model.messages[key].write is None and key not in specs, key
    assert model.messages["ka/DHWLoadingPriority"].writable


def test_the_order_of_two_boilers(model, specs):
    """From 5.0.0: the four places take the two boilers of the write test, and each says to change the other place too."""
    for sequence in "12":
        for place in ("First", "Second"):
            key = f"ka/BoilerSequence{sequence}{place}"
            assert specs[key].values == {0: "A", 1: "B"} and specs[key].risk == "regulation", key
            about = model.messages[key].description
            assert all(sequence in about[language] for language in ("en", "fr", "de", "nl")), key


@pytest.mark.parametrize("build", ["fork", "stock"])
def test_the_simulation_answers_writes_as_the_real_ebusd(golden, build):
    """1610 write commands asked of the real ebusd without a bus (scripts/capture_ebusd.py): the simulated ebusd
    gives the same answer to each, for the fork's build and for a stock one. Without a bus a matched telegram ends
    in `no signal`: it would have been sent."""
    fake = FakeEbusd(golden)
    fake.runtime_checksum = build == "fork"
    fake.signal = False
    recorded = golden["writes"][build]
    # 3.1.0: 8 more, the four forms of the two writes of the de-couple maximum; 3.2.1: 4 of the minimum;
    # 4.9.0: 820 more, four forms of each of the 205 different telegrams its write tests add
    assert len(recorded) == 1686
    for command, answer in recorded.items():
        assert fake.answer(command) == answer, command
    assert fake.writes == []


@pytest.mark.parametrize("build,expected", [("fork", "present"), ("stock", "absent")])
def test_the_probe_of_the_run_time_checksum(golden, specs, build, expected):
    """The two probes the integration sends, with the answers the real builds gave: neither is sent to the bus."""
    answers = golden["writes"][build]
    spec = specs["ka/BlockingTime"]
    placeholder = "4c"
    correct = f"write -c weishaupt-probe -h {spec.telegram(1)}"
    other = f"write -c weishaupt-probe -h {spec.placeholder_telegram(1, placeholder)}"
    simple = {"ERR: invalid argument": "matched", "ERR: element not found": "not found"}
    assert capability(simple[answers[correct]], simple[answers[other]]) == expected
    assert capability("matched", "matched") == capability("error", "not found") == "unknown"


def test_a_setting_without_any_range_stays_read_only(model, loaded):
    """Neither the field nor the write conditions give a range (a metadata older than 0.5.5): not writable. The
    integration supplies no range of its own."""
    import dataclasses
    message = model.messages["em2/RoomSetbackTemp"]
    write = dataclasses.replace(message.write, minimum=None, maximum=None, step=None, range_source=None)
    changed = dataclasses.replace(message, write=write)
    specs, refused, _ = write_specs(dataclasses.replace(model, messages=model.messages | {message.key: changed}),
                                    loaded)
    assert "em2/RoomSetbackTemp" not in specs
    assert ("em2/RoomSetbackTemp", "no range") in [(r.key, r.reason) for r in refused if r.exposed]


def test_a_range_of_the_field_comes_before_the_write_conditions(model, loaded):
    import dataclasses
    message = model.messages["em2/RoomSetbackTemp"]
    fld = dataclasses.replace(message.fields[0], minimum=12, maximum=20, step=0.5)
    changed = dataclasses.replace(message, fields=(fld,))
    specs, _, _ = write_specs(dataclasses.replace(model, messages=model.messages | {message.key: changed}), loaded)
    spec = specs["em2/RoomSetbackTemp"]
    assert (spec.minimum, spec.maximum, spec.bounds_from, spec.range_source) == (12, 20, "definitions", None)
