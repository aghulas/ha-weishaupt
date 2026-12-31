"""The oil boiler's info values i30, i31, i36, i37, i19 and i16 read in one telegram (definitions 3.1.1,
`ob/SensorValues`, read only): six sensors of the oil boiler, named from the metadata. Definitions 3.2.0 renamed i19
`waterpressure` (`systempressure` before, `renamed_from`): test_definitions_3_2.py.

Its `fluegastemp` is the third field of that name on the oil boiler: `ob/FlueGasTemp` (i31 in tenths) has one, and
the status broadcast `ob/Status` had one until 3.1.0 (byte 6, retired as stale in 2.1.0, never moved). The three keep
apart by unique id and translation key, and the retired one stays retired.

ebusd's definitions at 08 are those recorded with 08 answering as a WTC-OB (`defs31.py`), and the value read is the
capture of the fixtures of the release (a third party's)."""
from __future__ import annotations

import json

from homeassistant.components.sensor import SensorDeviceClass, SensorStateClass
from homeassistant.const import ATTR_DEVICE_CLASS, ATTR_UNIT_OF_MEASUREMENT
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.model import METADATA_FILE, Model
from custom_components.weishaupt.panel import tree
from defs31 import OIL_BOILER, RELEASE, VERSION, fixture_text, metadata_3_1, oil_boiler_at_08
from ha_common import make_entry, settled, setup, state_of

KEY = "ob/SensorValues"
FIELDS = ("supplytemp", "fluegastemp", "returntemp", "combustionairtemp", "waterpressure",
          "combustionchamberpressure")
UNITS = {"supplytemp": "°C", "fluegastemp": "°C", "returntemp": "°C", "combustionairtemp": "°C",
         "waterpressure": "bar", "combustionchamberpressure": "mbar"}
OTHER_SLAVES = ("15", "18", "35", "50", "51", "52", "75", "f5")  # of the golden installation: a manager and more


def _uid(entry, key: str) -> str:
    return f"{entry.entry_id}_{key}"


def _single_oil_boiler(fake) -> None:
    """The simulated ebusd as on a single oil boiler WTC-OB: only 08 answers, with the file of `ob` loaded."""
    for address in OTHER_SLAVES:
        fake.remove_address(address)
    oil_boiler_at_08(fake)


def test_sensor_values_in_the_metadata():
    model = Model.from_dict(metadata_3_1())
    assert model.version == VERSION
    message = model.messages[KEY]
    assert message.device == "oil-boiler" and message.read and not message.writable
    entities = {d.key.split("/")[2]: d for d in model.value_entities if d.message.key == KEY}
    assert tuple(entities) == FIELDS  # the first answer byte is a guard: no entity
    for name, description in entities.items():
        assert description.platform == "sensor" and description.kind == "live", name
        assert description.enabled_default and not description.diagnostic, name
        assert description.translation_key == f"oil_boiler_sensorvalues_{name}"
    fields = {f.name: f for f in message.fields}
    assert {name: fields[name].unit for name in FIELDS} == UNITS
    assert fields["waterpressure"].divisor == fields["combustionchamberpressure"].divisor == 10
    # three flue gas temperatures on the oil boiler, of which the status's is gone since 3.1.0
    keys = {d.key: d.translation_key for d in model.value_entities if d.message.device == "oil-boiler"}
    assert keys["ob/FlueGasTemp/value"] == "oil_boiler_fluegastemp"
    assert keys["ob/SensorValues/fluegastemp"] == "oil_boiler_sensorvalues_fluegastemp"
    assert "ob/Status/fluegastemp" not in keys and "ob/Status/storagetemp" in keys
    assert len(set(keys.values())) == len(keys)  # no translation key names two entities of the oil boiler
    names = json.loads((METADATA_FILE.parent / "translations" / "en.json").read_text())["entity"]["sensor"]
    assert "oil_boiler_status_fluegastemp" not in names
    assert {name: names[f"oil_boiler_sensorvalues_{name}"]["name"] for name in FIELDS} == {
        name: entities[name].name["en"] for name in FIELDS}


def test_the_recorded_answer_is_the_capture_of_the_fixtures():
    # recorded on the files of 3.2.1; 3.2.3, 3.3.0 and 3.4.0 have the same metadata of the oil boiler
    assert OIL_BOILER["definitions_version"] == {"3.2.3": "3.2.1", "3.3.0": "3.2.1", "3.4.0": "3.2.1", "4.0.0": "3.9.0", "4.1.0": "3.9.0", "4.2.0": "3.9.0", "4.3.0": "3.9.0", "4.4.0": "3.9.0", "4.5.0": "3.9.0", "4.12.0": "4.11.0"}.get(RELEASE, VERSION)
    assert 'loaded "kromschroeder/08.w.ob.HW5103.csv"' in OIL_BOILER["info"]
    assert OIL_BOILER["reads"][KEY] == fixture_text("ob", "SensorValues") == "0;50;28;27;25;1.9;0.2"


async def test_single_oil_boiler_reads_its_sensor_values(hass, fake):
    _single_oil_boiler(fake)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert hub.model.version == VERSION
    assert set(hub.devices) == {"oil-boiler", "system"}
    assert "ob" in hub.circuits and "bc1" not in hub.circuits
    assert not hub.mismatches and not hub.scan_incomplete and KEY in hub.usable
    assert any(text.endswith("-c ob SensorValues") for _, text in fake.reads_of())  # asked of ebusd
    device = next(d for d in dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
                  if (DOMAIN, f"{entry.entry_id}_oil-boiler") in d.identifiers)
    assert device.model == "WTC-OB"
    registry = er.async_get(hass)
    values = {}
    for name in FIELDS:
        state = state_of(hass, entry, f"{KEY}/{name}")
        assert state is not None, name  # enabled by default
        values[name] = float(state.state)
        assert state.attributes[ATTR_UNIT_OF_MEASUREMENT] == UNITS[name]
        assert state.attributes.get("state_class") == SensorStateClass.MEASUREMENT
        # temperatures are temperatures, pressures (bar, mbar) pressures
        expected = SensorDeviceClass.TEMPERATURE if UNITS[name] == "°C" else SensorDeviceClass.PRESSURE
        assert state.attributes.get(ATTR_DEVICE_CLASS) == expected, name
        entity = registry.async_get(state.entity_id)
        assert entity.device_id == device.id and entity.entity_category is None
        assert entity.translation_key == f"oil_boiler_sensorvalues_{name}"
    assert values == {"supplytemp": 50.0, "fluegastemp": 28.0, "returntemp": 27.0, "combustionairtemp": 25.0,
                      "waterpressure": 1.9, "combustionchamberpressure": 0.2}
    # two flue gas sensors on the oil boiler, each of its own message
    tenths = state_of(hass, entry, "ob/FlueGasTemp/value")
    assert tenths.entity_id != state_of(hass, entry, f"{KEY}/fluegastemp").entity_id
    # the panel shows the message under the oil boiler's sensors
    (shown,) = [d for d in tree(hass, hub)["devices"] if d["id"] == "oil-boiler"]
    assert any(row["key"].startswith(KEY) for row in shown["rows"])


async def test_the_retired_flue_gas_of_the_status_stays_retired(hass, fake):
    """An oil boiler set up with 3.0.2 (its status entity of byte 6 `ob/Status/fluegastemp` in the registry, as
    that version left it), or before 2.0.0 (the status on `broadcast/KaStatus`): with 3.1.1 those entities are
    removed as stale, without a repair, and the flue gas of `ob/SensorValues` is a new entity of its own, not an old
    one moved."""
    _single_oil_boiler(fake)
    entry = make_entry(hass, fake)
    registry = er.async_get(hass)
    old = registry.async_get_or_create("sensor", DOMAIN, _uid(entry, "ob/Status/fluegastemp"), config_entry=entry,
                                       suggested_object_id="oil_boiler_flue_gas_temperature").entity_id
    older = registry.async_get_or_create("sensor", DOMAIN, _uid(entry, "broadcast/KaStatus/fluegastemp"),
                                         config_entry=entry).entity_id
    model = Model.from_dict(metadata_3_1())
    assert {d.moved_from for d in model.value_entities if d.message.key == KEY} == {None}
    await setup(hass, entry)
    assert registry.async_get(old) is None and registry.async_get(older) is None
    new = registry.async_get_entity_id("sensor", DOMAIN, _uid(entry, f"{KEY}/fluegastemp"))
    assert new is not None and new not in (old, older)
    assert registry.async_get(new).disabled_by is None
    assert registry.async_get_entity_id("sensor", DOMAIN, _uid(entry, "ob/Status/fluegastemp")) is None
    assert ir.async_get(hass).async_get_issue(DOMAIN, f"stale_entities_{entry.entry_id}") is None
    # a restart keeps the new entity and does not bring the old one back
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert registry.async_get_entity_id("sensor", DOMAIN, _uid(entry, f"{KEY}/fluegastemp")) == new
    assert registry.async_get_entity_id("sensor", DOMAIN, _uid(entry, "ob/Status/fluegastemp")) is None


async def test_an_ebusd_still_on_3_1_0(hass, fake):
    """An oil boiler whose ebusd still has the files of 3.1.0 (no `ob/SensorValues`): the message is named as missing
    in the repair on the definitions, gets no entity, and the oil boiler's other values are read as before."""
    _single_oil_boiler(fake)
    fake.remove_message(KEY)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert [(m.key, m.reason) for m in hub.mismatches] == [(KEY, "missing")]
    assert KEY not in hub.usable and "ob/FlueGasTemp" in hub.usable
    issue = ir.async_get(hass).async_get_issue(DOMAIN, f"definitions_mismatch_{entry.entry_id}")
    assert issue is not None and KEY in json.dumps(issue.translation_placeholders)
    registry = er.async_get(hass)
    assert registry.async_get_entity_id("sensor", DOMAIN, _uid(entry, f"{KEY}/fluegastemp")) is None
    assert float(state_of(hass, entry, "ob/FlueGasTemp/value").state) == float(fixture_text("ob", "FlueGasTemp"))


async def test_through_the_bridge(hass):
    """MQTT mode: the six sensors are there before the bridge publishes the message (unknown), and take its values
    once it does (an ebusd still on 3.1.0 behind the bridge never publishes it)."""
    from test_oil_boiler import _mqtt_entry
    entry, bus, patches = await _mqtt_entry(hass, ["ob", "broadcast"])
    try:
        assert KEY in entry.runtime_data.usable
        entity_id = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, _uid(entry, f"{KEY}/fluegastemp"))
        assert hass.states.get(entity_id).state == "unknown"
        bus.emit("weishaupt/ob/state", {"SensorValues": {"supplytemp": 50, "fluegastemp": 28, "returntemp": 27,
                                                         "combustionairtemp": 25, "waterpressure": 1.9,
                                                         "combustionchamberpressure": 0.2}})
        await hass.async_block_till_done()
        assert entry.runtime_data.reading(KEY) == ("0", "50", "28", "27", "25", "1.9", "0.2")
        assert float(hass.states.get(entity_id).state) == 28.0
        pressure = state_of(hass, entry, f"{KEY}/waterpressure")
        assert float(pressure.state) == 1.9 and pressure.attributes[ATTR_UNIT_OF_MEASUREMENT] == "bar"
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()
