"""The oil boiler's heating pump rating, info value i22 (definitions 3.1.2, `ob/PumpLoad`, read only): one sensor of
the oil boiler, in %, named from the metadata.

ebusd's definitions at 08 are those recorded with 08 answering as a WTC-OB (`defs31.py`); the values read are the two
captures of the fixtures of the release (a third party's): the pump off, and just started with the burner off."""
from __future__ import annotations

import json

from homeassistant.components.sensor import SensorStateClass
from homeassistant.const import ATTR_DEVICE_CLASS, ATTR_UNIT_OF_MEASUREMENT, PERCENTAGE
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.model import METADATA_FILE, Model
from defs31 import OIL_BOILER, RELEASE, VERSION, release_of, fixture_text, metadata_3_1, oil_boiler_at_08
from ha_common import make_entry, settled, setup, state_of

KEY = "ob/PumpLoad"
OTHER_SLAVES = ("15", "18", "35", "50", "51", "52", "75", "f5")  # of the golden installation: a manager and more


def _single_oil_boiler(fake) -> None:
    for address in OTHER_SLAVES:
        fake.remove_address(address)
    oil_boiler_at_08(fake)


def test_pump_load_in_the_metadata():
    model = Model.from_dict(metadata_3_1())
    assert model.version == VERSION and release_of(VERSION) == "4.13.0"
    message = model.messages[KEY]
    assert message.device == "oil-boiler" and message.read and not message.writable
    (description,) = [d for d in model.value_entities if d.message.key == KEY]  # the first answer byte: no entity
    assert description.key == f"{KEY}/value" and description.platform == "sensor" and description.kind == "live"
    assert description.enabled_default and not description.diagnostic
    assert description.translation_key == "oil_boiler_pumpload"
    assert {f.name: f.unit for f in message.fields} == {"firstbyte": None, "value": "%"}
    names = json.loads((METADATA_FILE.parent / "translations" / "en.json").read_text())["entity"]["sensor"]
    assert names["oil_boiler_pumpload"]["name"] == description.name["en"] == "Heating pump rating (i22)"
    # no other entity of the oil boiler has its translation key
    keys = [d.translation_key for d in model.value_entities if d.message.device == "oil-boiler"]
    assert keys.count("oil_boiler_pumpload") == 1


def test_the_recorded_answer_is_the_first_capture():
    # recorded on the files of 3.2.1; 3.2.3, 3.3.0 and 3.4.0 have the same metadata of the oil boiler
    assert OIL_BOILER["definitions_version"] == {"3.2.3": "3.2.1", "3.3.0": "3.2.1", "3.4.0": "3.2.1", "4.0.0": "3.9.0", "4.1.0": "3.9.0", "4.2.0": "3.9.0", "4.3.0": "3.9.0", "4.4.0": "3.9.0", "4.5.0": "3.9.0", "4.13.0": "4.11.0"}.get(RELEASE, VERSION)
    assert OIL_BOILER["reads"][KEY] == fixture_text("ob", "PumpLoad") == "0;0"  # the pump off
    assert fixture_text("ob", "PumpLoad", 1) == "0;35"  # just started, burner off: the rating of P44


async def test_single_oil_boiler_reads_its_pump_load(hass, fake):
    _single_oil_boiler(fake)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert not hub.mismatches and KEY in hub.usable
    assert any(text.endswith("-c ob PumpLoad") for _, text in fake.reads_of())  # asked of ebusd
    state = state_of(hass, entry, f"{KEY}/value")
    assert state is not None  # enabled by default
    assert float(state.state) == 0.0
    assert state.attributes[ATTR_UNIT_OF_MEASUREMENT] == PERCENTAGE
    assert state.attributes.get(ATTR_DEVICE_CLASS) is None  # as the other ratings in %
    assert state.attributes.get("state_class") == SensorStateClass.MEASUREMENT
    entity = er.async_get(hass).async_get(state.entity_id)
    device = dr.async_get(hass).async_get(entity.device_id)
    assert (DOMAIN, f"{entry.entry_id}_oil-boiler") in device.identifiers and entity.entity_category is None
    assert entity.translation_key == "oil_boiler_pumpload"


async def test_through_the_bridge(hass):
    """MQTT mode: the sensor is there before the bridge publishes the message (unknown), and takes its value once it
    does."""
    from test_oil_boiler import _mqtt_entry
    entry, bus, patches = await _mqtt_entry(hass, ["ob", "broadcast"])
    try:
        assert KEY in entry.runtime_data.usable
        state = state_of(hass, entry, f"{KEY}/value")
        assert state.state == "unknown"
        bus.emit("weishaupt/ob/state", {"PumpLoad": 35})
        await hass.async_block_till_done()
        assert entry.runtime_data.reading(KEY) == ("0", "35")
        assert float(state_of(hass, entry, f"{KEY}/value").state) == 35.0
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()
