"""Definitions 3.5 (3.5.0 bundled from 2.4.1).

- `HcMode` (`50 14`) of the heating modules `em1`…`em8`: the room unit's part is read one byte later. The requested
  flow setpoint `supplyhcsettemp` is whole degrees and 1/256 (`SIR`, divisor 256), the room temperature `roomtemp`
  signed whole degrees (`SCH`); same field names, `absent_below` -50 kept on `roomtemp`, and a room unit without a
  sensor now gives exactly -100. An ebusd on 3.4 (both `D2B`) differs from the bundled metadata.
- Two reads of the WTC 25-A automat 03.15 (`ga315`): `InstallerParameters2` (P20, outside sensor correction, EEPROM
  0x2e) and `InstallerParameters3` (P30, minimum flow temperature, EEPROM 0x37), menu `specialist`, kind `setting`,
  no write conditions: read-only sensors, disabled by default as the automat's other installer parameters, and no
  number entity even with writes enabled.

The HcMode readings are those ebusd answered on the files of 3.5.0 (`tests/data/ebusd-golden.json`) for the
telegrams of the fixtures. Nothing goes to a bus."""
from __future__ import annotations

from homeassistant.const import STATE_UNKNOWN
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt.const import CONF_WRITES_ENABLED, DOMAIN
from custom_components.weishaupt.panel import tree
from defs31 import fixture_text, gas_boiler_a_at_08
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_3 import _mqtt_entry
from test_gas_boiler_a import _single_gas_boiler_a
from test_oil_boiler import _entities_of
from defs31 import release_of
from weishaupt_core.model import Model
from weishaupt_core.writes import write_specs

NEW = {"InstallerParameters2": "outsidetempcorrection", "InstallerParameters3": "supplymintemp"}
# what ebusd answers for them: the values of the fixtures (from 4.6.0 with the other settings of the same request), but
# for P20, there 0 K: -1 K here; P30 8 °C
TEXTS = {"InstallerParameters2": fixture_text("ga315", "InstallerParameters2").replace("0;0;", "0;-1;", 1),
         "InstallerParameters3": fixture_text("ga315", "InstallerParameters3")}
VALUES = {"InstallerParameters2": -1, "InstallerParameters3": 8}
MODULES = [f"em{n}" for n in range(1, 9)]
# ebusd's decoding of the HcMode telegrams of the fixtures 4.7.0 (tests/data/ebusd-golden.json)
HCMODE = {"em1": (49.301, 27), "em2": (49.602, 18), "em3": (16.102, 18)}


# ---- the metadata ------------------------------------------------------------------------------------------------

def test_the_bundled_metadata_is_3_5():
    model = Model.load()
    assert release_of(model.version) in ("3.5.0", "3.7.0", "3.8.0", "3.9.0", "4.0.0", "4.1.0", "4.2.0", "4.3.0", "4.4.0", "4.5.0", "4.6.0", "4.7.0", "4.7.1", "4.8.0", "4.9.0", "4.9.1", "4.10.1", "4.11.0", "4.12.0", "4.13.0", "5.0.0")  # 3.7.0 to 3.9.0 keep the layout of 3.5.0
    for em in MODULES:
        fields = {f.name: f for f in model.messages[f"{em}/HcMode"].fields}
        assert (fields["supplyhcsettemp"].type, fields["supplyhcsettemp"].divisor) == ("SIR", 256), em
        assert (fields["roomtemp"].type, fields["roomtemp"].divisor) == ("SCH", None), em
        assert (fields["roomtemp"].absent, fields["roomtemp"].absent_below) == (None, -50.0), em


def test_the_eeprom_reads_are_read_only_sensors():
    model = Model.load()
    known = model.messages["ga315/InstallerParameters"]
    for name, field in NEW.items():
        message = model.messages[f"ga315/{name}"]
        assert (message.address, message.device, message.menu, message.kind) == (
            "08", "gas-boiler-a", "specialist", "setting"), name
        assert message.read and not message.passive and not message.writable, name
        assert message.poll == known.poll == "on_demand", name
        assert field in [f.name for f in message.fields], name
    # 4.6.0 added settings to both messages (test_definitions_4_6.py)
    entities = {d.key: d for d in model.value_entities if d.key in {f"ga315/{n}/{f}" for n, f in NEW.items()}}
    assert len(entities) == 2
    assert {d.platform for d in entities.values()} == {"sensor"}
    # disabled by default, as the automat's other installer parameters
    assert not [d for d in entities.values() if d.enabled_default]
    assert {d.translation_key for d in entities.values()} == {
        "gas_boiler_a_installerparameters2_outsidetempcorrection", "gas_boiler_a_installerparameters3_supplymintemp"}
    assert not [d for d in (*model.number_entities, *model.select_entities)
                if d.message.key in {f"ga315/{n}" for n in NEW}]
    specs, _, _ = write_specs(model, {})
    assert not [key for key in specs if key in {f"ga315/{n}" for n in NEW}]


# ---- the EEPROM reads on a WTC 25-A ------------------------------------------------------------------------------

async def test_the_eeprom_reads_through_ebusd(hass, fake, entity_registry_enabled_by_default):
    _single_gas_boiler_a(fake, "ga315")
    for name, text in TEXTS.items():
        fake.reads[f"ga315/{name}"] = text
    entry = make_entry(hass, fake, **{CONF_WRITES_ENABLED: True})
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert "ga315" in hub.circuits and not hub.mismatches
    assert {f"ga315/{n}" for n in NEW} <= hub.usable
    for name, field in NEW.items():
        assert float(state_of(hass, entry, f"ga315/{name}/{field}").state) == VALUES[name], name
    _, entities = _entities_of(hass, entry, "gas-boiler-a")
    of_new = [e for e in entities if any(e.unique_id.endswith(f"_ga315/{n}/{f}") for n, f in NEW.items())]
    assert len(of_new) == 2 and {e.domain for e in of_new} == {"sensor"}
    assert not [e for e in entities if e.domain in ("number", "select") and "/InstallerParameters" in e.unique_id]
    rows = {r["key"]: r for d in tree(hass, hub)["devices"] for r in d["rows"]}
    for name, field in NEW.items():
        row = rows[f"ga315/{name}/{field}"]
        assert row["menu"] == "specialist" and not row.get("write"), name
    await hass.config_entries.async_unload(entry.entry_id)


async def test_the_eeprom_reads_with_the_bridge(hass, entity_registry_enabled_by_default):
    """The bridge on 4.6.0 publishes each as the settings of its message; a bridge on 3.5.0 to 4.5.0, which knows one
    setting of each, as a bare number: test_definitions_4_6.py."""
    entry, bus, patches = await _mqtt_entry(hass, ["ga315", "em2", "fs1", "fs2", "broadcast"], version="4.6.0")
    try:
        bus.emit("weishaupt/ga315/state", {"InstallerParameters": {"pumploadmin": 60, "pumploadmax": 70},
                                               **{n: {NEW[n]: v} for n, v in VALUES.items()}})
        await hass.async_block_till_done()
        for name, field in NEW.items():
            assert float(state_of(hass, entry, f"ga315/{name}/{field}").state) == VALUES[name], name
        _, entities = _entities_of(hass, entry, "gas-boiler-a")
        assert not [e for e in entities if e.domain in ("number", "select") and "/InstallerParameters" in e.unique_id]
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()


# ---- HcMode with the layout of 3.5.0 -----------------------------------------------------------------------------

async def test_hcmode_decodes_with_the_new_layout(hass, fake, entity_registry_enabled_by_default):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert not [m for m in hub.mismatches if m.key.endswith("/HcMode")]
    for em, (setpoint, room) in HCMODE.items():
        assert {f"{em}/HcMode"} <= hub.usable
        state = state_of(hass, entry, f"{em}/HcMode/supplyhcsettemp")
        assert float(state.state) == setpoint, em  # the 1/256 fraction is kept
        state = state_of(hass, entry, f"{em}/HcMode/roomtemp")
        assert float(state.state) == room and float(state.state).is_integer(), em
        assert "no_sensor" not in state.attributes
    # a room unit without a sensor: exactly -100 now, below `absent_below`
    message = hub.model.messages["em1/HcMode"]
    values = ["0"] * len(message.fields)
    values[next(f.index for f in message.fields if f.name == "roomtemp")] = "-100"
    hub.store("em1/HcMode", tuple(values))
    await hass.async_block_till_done()
    state = state_of(hass, entry, "em1/HcMode/roomtemp")
    assert state.state == STATE_UNKNOWN and state.attributes["no_sensor"] is True
    await hass.config_entries.async_unload(entry.entry_id)


async def test_an_ebusd_on_3_4_differs_on_hcmode(hass, fake):
    """An ebusd still on the files of 3.4 (both values `D2B`, one ignored byte later): `em*/HcMode` differs from the
    bundled metadata, is not read, and the repair names it."""
    for em in HCMODE:
        fake.edit_message(f"{em}/HcMode", ",ign1,m,IGN:1,,,,supplyhcsettemp,m,SIR,256,", ",supplyhcsettemp,m,D2B,,")
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert sorted(m.key for m in hub.mismatches) == [f"{em}/HcMode" for em in HCMODE]
    assert {m.reason for m in hub.mismatches} == {"differs"}
    assert not {f"{em}/HcMode" for em in HCMODE} & hub.usable
    issue = ir.async_get(hass).async_get_issue(DOMAIN, f"definitions_mismatch_{entry.entry_id}")
    assert issue is not None and issue.translation_placeholders["different"] == "3"
    registry = er.async_get(hass)
    assert registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_em1/HcMode/supplyhcsettemp") is None
    await hass.config_entries.async_unload(entry.entry_id)


def test_the_gas_boiler_a_recording_holds_the_eeprom_reads(fake):
    """ebusd loads both reads with the file of the automat 03.15 (`ga315`, recorded on 3.5.0)."""
    gas_boiler_a_at_08(fake, "ga315")
    for name in NEW:
        assert f",ga315,{name}," in fake.definitions["ga315"], name
