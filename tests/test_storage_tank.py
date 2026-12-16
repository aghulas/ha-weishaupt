"""Byte 6 of the boiler status from definitions 3.1.0: `storagetemp`, a storage tank temperature in half degrees,
where 3.0.2 and earlier had `fluegastemp` in whole degrees, with no `renamed_from` (it never carried the flue gas).

The metadata of 3.1.0 is derived here from the shipped one (3.0.2) with that field renamed and retyped, in the
five status messages; nothing else changes. The entities of the old field are retired as stale, never moved onto
the new one; the new ones are created disabled (most boilers send 0xff there); a value shows once enabled, and
0xff (ebusd's `-`, the bridge's null) reads unknown. The boilers' flue gas (`bc1`/`bc2` `FlueGasTemp`, i31) and
the flue gas of `Temperatures` stay as they are."""
from __future__ import annotations

import copy
import hashlib
import json
from pathlib import Path

from homeassistant.const import STATE_UNKNOWN
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.model import DISABLED_WHEN_CREATED, METADATA_FILE
from ha_common import make_entry, settled, setup, state_of

VERSION = "3.1.0"
STATUS = ("broadcast/KaStatus", "ka/Boiler1Status", "ka/Boiler2Status", "ka/Status", "ob/Status")
LABEL = {"en": "Storage tank temperature", "fr": "Température du réservoir de stockage",
         "de": "Speichertemperatur", "nl": "Temperatuur opslagvat"}
DESCRIPTION = {
    "en": "storage tank temperature; which sensor it is (buffer B10 or B11 on a WTC-A) is not established; not "
          "available without one",
    "fr": "température du réservoir de stockage ; la sonde (stock tampon B10 ou B11 sur une WTC-A) n'est pas "
          "établie ; non disponible sans sonde",
    "de": "Speichertemperatur; welcher Fühler es ist (Pufferfühler B10 oder B11 bei einem WTC-A), ist nicht "
          "ermittelt; ohne Fühler nicht verfügbar",
    "nl": "temperatuur van het opslagvat; welke voeler het is (buffervoeler B10 of B11 bij een WTC-A) is niet "
          "vastgesteld; zonder voeler niet beschikbaar"}
# the field as the ebusd files of 3.0.2 and of 3.1.0 define it (`find -F` of the golden ebusd)
OLD_CSV = "fluegastemp,m,UCH,,°C,flue gas temperature"
NEW_CSV = "storagetemp,m,D1C,,°C,storage tank temperature"


def metadata_3_1() -> dict:
    """The shipped metadata (3.0.2) as 3.1.0: byte 6 of the five status messages renamed and in half degrees. Once
    3.1.0 or later is shipped, that metadata as it is."""
    data = copy.deepcopy(json.loads(METADATA_FILE.read_text()))
    if any(f["name"] == "storagetemp" for f in data["messages"]["ka/Status"]["fields"]):
        return data
    data["definitions"]["version"] = VERSION
    for key in STATUS:
        (fld,) = [f for f in data["messages"][key]["fields"] if f["name"] == "fluegastemp"]
        assert "renamed_from" not in fld
        fld.update(name="storagetemp", type="D1C", label=dict(LABEL), description=dict(DESCRIPTION))
    return data


def _beside(hass) -> None:
    folder = Path(hass.config.path("weishaupt"))
    folder.mkdir(exist_ok=True)
    text = json.dumps(metadata_3_1()).encode()
    (folder / f"weishaupt-metadata-{VERSION}.json").write_bytes(text)
    (folder / f"sha256sums-{VERSION}.txt").write_text(
        f"{hashlib.sha256(text).hexdigest()}  weishaupt-metadata-{VERSION}.json\n")


def _ebusd_on_3_1(fake) -> None:
    """The simulated ebusd loads the ebusd files of 3.1.0: the field renamed and read as D1C."""
    for circuit in ("ka", "broadcast"):
        if NEW_CSV not in fake.definitions[circuit]:  # a golden captured on 3.1 has it already
            assert OLD_CSV in fake.definitions[circuit]
            fake.definitions[circuit] = fake.definitions[circuit].replace(OLD_CSV, NEW_CSV)


def _index(key: str) -> int:
    return [f["name"] for f in metadata_3_1()["messages"][key]["fields"]].index("storagetemp")


def _uid(entry, key: str) -> str:
    return f"{entry.entry_id}_{key}"


def test_the_derived_metadata_changes_only_byte_6():
    shipped, derived = json.loads(METADATA_FILE.read_text()), metadata_3_1()
    for key, message in shipped["messages"].items():
        names = ["storagetemp" if n == "fluegastemp" and key in STATUS else n
                 for n in (f["name"] for f in message["fields"])]
        assert [f["name"] for f in derived["messages"][key]["fields"]] == names, key
    for key in STATUS:
        (fld,) = [f for f in derived["messages"][key]["fields"] if f["name"] == "storagetemp"]
        assert fld["type"] == "D1C" and fld.get("divisor") is None and "renamed_from" not in fld
        assert fld["label"]["en"] == "Storage tank temperature"
    # the flue gas of the boilers is still there, under its own name
    assert "fluegastemp" in [f["name"] for f in derived["messages"]["bc1/Temperatures"]["fields"]]
    assert "bc1/FlueGasTemp" in derived["messages"] and "bc2/FlueGasTemp" in derived["messages"]
    assert DISABLED_WHEN_CREATED == {f"{key}/storagetemp" for key in STATUS}


async def test_flue_gas_of_the_status_retired_storage_tank_created_disabled(hass, fake):
    """An installation set up with 3.0.2 (its status entities of `fluegastemp` in the registry) updated to 3.1.0:
    those entities are removed, not moved, without a repair; the storage tank temperature is new and disabled."""
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    registry = er.async_get(hass)
    old = {key: registry.async_get_entity_id("sensor", DOMAIN, _uid(entry, f"{key}/fluegastemp"))
           for key in ("broadcast/KaStatus", "ka/Boiler1Status", "ka/Boiler2Status", "ka/Status")}
    # ka/Status supersedes KaStatus on this bus: its entities were moved there in 2.0.0; the rest exist
    assert all(old[key] is not None for key in ("ka/Boiler1Status", "ka/Boiler2Status", "ka/Status")), old
    if old["broadcast/KaStatus"] is None:  # one left by an older version all the same
        old["broadcast/KaStatus"] = registry.async_get_or_create(
            "sensor", DOMAIN, _uid(entry, "broadcast/KaStatus/fluegastemp"), config_entry=entry).entity_id
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    _beside(hass)
    _ebusd_on_3_1(fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert hub.model.version == VERSION and not hub.mismatches
    for key, entity_id in old.items():
        assert registry.async_get(entity_id) is None, key
        assert registry.async_get_entity_id("sensor", DOMAIN, _uid(entry, f"{key}/fluegastemp")) is None
    assert ir.async_get(hass).async_get_issue(DOMAIN, f"stale_entities_{entry.entry_id}") is None
    for key in ("ka/Boiler1Status", "ka/Boiler2Status", "ka/Status"):
        entity_id = registry.async_get_entity_id("sensor", DOMAIN, _uid(entry, f"{key}/storagetemp"))
        assert entity_id is not None, key
        assert entity_id not in old.values()  # a new entity, not the old one under a new unique id
        item = registry.async_get(entity_id)
        assert item.disabled_by is er.RegistryEntryDisabler.INTEGRATION, key
        assert hass.states.get(entity_id) is None
    # superseded on this bus by ka/Status: no entity of KaStatus is created at all
    assert registry.async_get_entity_id("sensor", DOMAIN, _uid(entry, "broadcast/KaStatus/storagetemp")) is None
    # the boilers' flue gas (i31) and the flue gas of their temperatures are untouched
    assert registry.async_get_entity_id("sensor", DOMAIN, _uid(entry, "bc1/FlueGasTemp/value")) is not None


async def test_customised_flue_gas_entity_kept_with_a_repair(hass, fake):
    """As for any stale entity: one the user renamed stays, and the repair names it."""
    _beside(hass)
    _ebusd_on_3_1(fake)
    entry = make_entry(hass, fake)
    registry = er.async_get(hass)
    customised = registry.async_get_or_create(
        "sensor", DOMAIN, _uid(entry, "ka/Status/fluegastemp"), config_entry=entry).entity_id
    registry.async_update_entity(customised, name="Abgas")
    await setup(hass, entry)
    assert registry.async_get(customised) is not None
    issue = ir.async_get(hass).async_get_issue(DOMAIN, f"stale_entities_{entry.entry_id}")
    assert issue is not None and customised in issue.translation_placeholders["entities"]


async def test_storage_tank_value_and_ff(hass, fake, entity_registry_enabled_by_default):
    """Enabled: 0xff (ebusd's `-`) reads unknown, a value shows in half degrees, under the metadata's name."""
    _beside(hass)
    _ebusd_on_3_1(fake)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    for key in ("ka/Status", "ka/Boiler1Status"):
        values = hub.reading(key)
        assert values is not None and values[_index(key)] == "-"  # what the golden ebusd read: 0xff
        state = state_of(hass, entry, f"{key}/storagetemp")
        assert state.state == STATE_UNKNOWN
        assert state.attributes["unit_of_measurement"] == "°C"
        assert state.attributes["friendly_name"].endswith("Storage tank temperature")
    values = list(hub.reading("ka/Status"))
    values[_index("ka/Status")] = "48.0"
    hub.store("ka/Status", tuple(values))
    await hass.async_block_till_done()
    assert float(state_of(hass, entry, "ka/Status/storagetemp").state) == 48.0
    values[_index("ka/Status")] = "-"
    hub.store("ka/Status", tuple(values))
    await hass.async_block_till_done()
    assert state_of(hass, entry, "ka/Status/storagetemp").state == STATE_UNKNOWN


async def test_ebusd_still_on_3_0_makes_the_status_messages_differ(hass, fake):
    """The integration on 3.1.0 with an ebusd still on 3.0.2: the five status messages are not what the metadata
    describes (field name and type), so the repair names them and their entities stay unavailable; the flue gas
    of the status is not read into the storage tank temperature. Load 3.1.0 in ebusd too."""
    _beside(hass)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    differing = {m.key for m in hub.mismatches if m.reason != "missing"}
    assert {"ka/Status", "ka/Boiler1Status", "ka/Boiler2Status", "broadcast/KaStatus"} <= differing
    assert "ka/Status" not in hub.usable
    issue = ir.async_get(hass).async_get_issue(DOMAIN, f"definitions_mismatch_{entry.entry_id}")
    assert issue is not None


async def test_mqtt_storage_tank_by_its_name(hass):
    """The bridge publishes the status under the metadata's field names: `storagetemp` shows, null reads unknown,
    and a bridge still on 3.0.2 (`fluegastemp`) leaves it unknown rather than show the old byte as the tank."""
    from test_mqtt import _FakeMqttBus, _bridge_info
    from unittest.mock import AsyncMock, patch
    from pytest_homeassistant_custom_component.common import MockConfigEntry
    from custom_components.weishaupt.const import CONF_BASE_TOPIC, CONF_TRANSPORT, CONF_WRITES_ENABLED, \
        TRANSPORT_MQTT

    _beside(hass)
    bus = _FakeMqttBus()
    bus.retained["weishaupt/bridge/state"] = "online"
    info = _bridge_info()
    info["definitions_version"] = VERSION
    bus.retained["weishaupt/bridge/info"] = json.dumps(info)
    entry = MockConfigEntry(domain=DOMAIN, title="Weishaupt", unique_id="mqtt:weishaupt",
                            data={CONF_TRANSPORT: TRANSPORT_MQTT, CONF_BASE_TOPIC: "weishaupt"},
                            options={CONF_WRITES_ENABLED: False}, version=2, minor_version=3)
    entry.add_to_hass(hass)
    with (
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_wait_for_mqtt_client", AsyncMock(return_value=True)),
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_subscribe", side_effect=bus.subscribe),
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_publish", side_effect=bus.publish),
    ):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        hub = entry.runtime_data
        assert hub.model.version == VERSION
        registry = er.async_get(hass)
        entity_id = registry.async_get_entity_id("sensor", DOMAIN, _uid(entry, "ka/Status/storagetemp"))
        assert entity_id is not None
        assert registry.async_get(entity_id).disabled_by is er.RegistryEntryDisabler.INTEGRATION
        index = _index("ka/Status")
        status = {"status1": 1, "operatingphase": "BurnerOff", "supplytemp": 40.0}
        bus.emit("weishaupt/ka/state", {"Status": status | {"storagetemp": 48.5}})
        await hass.async_block_till_done()
        assert hub.reading("ka/Status")[index] == "48.5"
        bus.emit("weishaupt/ka/state", {"Status": status | {"storagetemp": None}})
        await hass.async_block_till_done()
        assert hub.reading("ka/Status")[index] == "-"
        bus.emit("weishaupt/ka/state", {"Status": status | {"fluegastemp": 49}})  # a bridge on 3.0.2
        await hass.async_block_till_done()
        assert hub.reading("ka/Status")[index] == "-"
        assert await hass.config_entries.async_unload(entry.entry_id)
