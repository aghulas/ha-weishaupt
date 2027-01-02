"""Definitions 3.3 (3.3.0 bundled from 2.3.2): the boilers C and D of a cascade (`bc3` at 38, `bc4` at 78, the file of
`bc1` and `bc2`; devices `boiler3`, `boiler4`, type `boiler`) and the heating modules 4 to 8 (`em4` to `em8` at 53 to
57; devices `module4` to `module8`, type `module`, settings read only).

Nothing in the integration names a circuit: the devices, their entities and the write gates come from the metadata by
device type. These tests hold it for the new devices: through the bridge they get the entities of their type, only
read-only platforms, and an address of a boiler type is never written on a stock ebusd (`test_ha_writes.py`). Nothing
goes to a bus."""
from __future__ import annotations

import json
from unittest.mock import AsyncMock, patch

from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.weishaupt.const import (
    BOILER_DEVICE_TYPES,
    CONF_BASE_TOPIC,
    CONF_TRANSPORT,
    CONF_WRITES_ENABLED,
    DOMAIN,
    MODELS,
    TRANSPORT_MQTT,
)
from defs471 import GB_KEYS
from test_mqtt import _bridge_info, _FakeMqttBus
from test_oil_boiler import _entities_of
from defs31 import release_of
from weishaupt_core.model import Model
from weishaupt_core.writes import write_specs

NEW_BOILERS = {"boiler3": "bc3", "boiler4": "bc4"}
NEW_MODULES = {f"module{n}": f"em{n}" for n in range(4, 9)}
# four WTC-GB under a system manager, its own circuit and seven heating modules, three room units
LARGE = ["bc1", "bc2", "bc3", "bc4", "ka", "em1", "em2", "em3", "em4", "em5", "em6", "em7", "em8", "fs1", "fs2",
         "fs3", "broadcast"]
READ_ONLY = {"sensor", "binary_sensor"}
# read-only settings definitions 3.9.0 adds on the heating modules 2 and 3, not on 4 to 8
ADDED_3_9_MODULES = {"NormalSupplyTemp", "SetbackSupplyTemp", "ReducedOperation", "PumpControl", "SolarYieldHC"}

# definitions 4.2.0: P32 of the boilers 1 and 2 only; settings of the modules 2 and 3
ADDED_4_2 = {"FlowDifferential", "FrostProtectionTemp", "PumpSpeedMax", "PumpSpeedMin", "ScreedDryingDay",
             "RoomThermostatFunction", "SolarSetpointReduction", "RoomInfluenceP", "Adaptation",
             "OutsideSensorCorrection", "PumpSpeedVariant"}
# definitions 4.6.0: settings of the modules 2 and 3
ADDED_4_6 = {"DHWSwitchDiff", "InputH1Function", "MaxDHWChargingTime"}
# definitions 4.7.0: P34 of the boilers 1 and 2, the mixer of the modules 2 and 3; and the manufacturer settings of the
# boilers 3 and 4 are hypotheses again
ADDED_4_7 = {"ShortCycleLock", "MixerOpening", "MixerClosing", "ManufacturerSettings1", "ManufacturerSettings2"}
LATER = ADDED_3_9_MODULES | ADDED_4_2 | ADDED_4_6 | ADDED_4_7 | {"OutsideSensorConfigured"}  # 4.11.0


def test_the_new_devices_in_the_bundled_metadata():
    model = Model.load()
    assert release_of(model.version) in ("3.3.0", "3.4.0", "3.5.0", "3.7.0", "3.8.0", "3.9.0", "4.0.0", "4.1.0", "4.2.0", "4.3.0", "4.4.0", "4.5.0", "4.6.0", "4.7.0", "4.7.1", "4.8.0", "4.9.0", "4.9.1", "4.10.1", "4.11.0", "4.12.0", "4.13.0", "5.0.0")  # later releases add the WRSol, HcMode, ga reads: nothing of these
    devices = model.devices
    assert {d: devices[d].type for d in NEW_BOILERS} == {"boiler3": "boiler", "boiler4": "boiler"}
    assert {devices[d].type for d in NEW_MODULES} == {"module"}
    assert {c.address for d in NEW_BOILERS for c in devices[d].circuits} == {"38", "78"}
    # every boiler address the stock-ebusd gate refuses, taken from the device types as the writer takes them
    assert {c.address for d in devices.values() if d.type in BOILER_DEVICE_TYPES for c in d.circuits} == {
        "08", "18", "38", "78", "f8"}  # 4.7.0: a fifth
    # bc3 and em5 have the entities of bc1 and em3, under their own keys and translation keys of their type, but
    # for the read-only settings 3.9.0 adds on em2 and em3 only (read there, not on a module 4 to 8)
    for new, old in (("bc3", "bc1"), ("em5", "em3")):
        keys = {d.key.split("/", 1)[1]: d.translation_key for d in model.value_entities if d.message.circuit == new}
        assert keys and keys == {d.key.split("/", 1)[1]: d.translation_key for d in model.value_entities
                                 if d.message.circuit == old and d.message.name not in LATER
                                 and d.message.key not in GB_KEYS}, new


def test_no_write_spec_for_the_new_devices():
    """No write conditions on bc3, bc4 or em4 to em8 in 3.3.0: no spec even if ebusd loaded a write line."""
    model = Model.load()
    new = {*NEW_BOILERS.values(), *NEW_MODULES.values()}
    assert not [m.key for m in model.messages.values() if m.circuit in new and m.writable]
    specs, _, _ = write_specs(model, {})
    assert not [key for key in specs if key.split("/")[0] in new]


async def _mqtt_entry(hass, circuits: list[str], version: str = "3.3.0"):
    bus = _FakeMqttBus()
    bus.retained["weishaupt/bridge/state"] = "online"
    info = _bridge_info(circuits)
    info["definitions_version"] = version
    bus.retained["weishaupt/bridge/info"] = json.dumps(info)
    entry = MockConfigEntry(domain=DOMAIN, title="Weishaupt", unique_id="mqtt:weishaupt",
                            data={CONF_TRANSPORT: TRANSPORT_MQTT, CONF_BASE_TOPIC: "weishaupt"},
                            options={CONF_WRITES_ENABLED: True}, version=2, minor_version=3)
    entry.add_to_hass(hass)
    patches = (
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_wait_for_mqtt_client", AsyncMock(return_value=True)),
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_subscribe", side_effect=bus.subscribe),
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_publish", side_effect=bus.publish),
    )
    for p in patches:
        p.start()
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry, bus, patches


async def test_four_boilers_and_eight_circuits_with_the_bridge(hass):
    entry, bus, patches = await _mqtt_entry(hass, LARGE)
    try:
        hub = entry.runtime_data
        for device in (*NEW_BOILERS, *NEW_MODULES):
            assert device in hub.devices, device
        _, of_bc1 = _entities_of(hass, entry, "boiler1")
        for device in NEW_BOILERS:
            found, entities = _entities_of(hass, entry, device)
            assert found is not None and found.model == MODELS["boiler"]
            # the entities of boiler 1, by their keys; nothing to write to an automat
            assert sorted(e.unique_id.split("_", 1)[1].split("/", 1)[1] for e in entities) == sorted(
                e.unique_id.split("_", 1)[1].split("/", 1)[1] for e in of_bc1
                if e.unique_id.split("/")[1] not in LATER
                and e.unique_id.split("_", 1)[1].rsplit("/", 1)[0] not in GB_KEYS)
            assert {e.domain for e in entities} <= READ_ONLY
        _, of_em3 = _entities_of(hass, entry, "module3")
        for device in NEW_MODULES:
            found, entities = _entities_of(hass, entry, device)
            assert found is not None and entities
            assert {e.domain for e in entities} <= READ_ONLY, device  # settings read only in 3.3.0
            assert len(entities) == len([e for e in of_em3 if e.domain in READ_ONLY
                                         and e.unique_id.split("/")[1] not in LATER])
        # every new entity is named from the metadata
        assert not [k for k in hub.not_named if k.split("/")[0] in {*NEW_BOILERS.values(), *NEW_MODULES.values()}]
        bus.emit("weishaupt/bc3/state", {"SupplyTemp": 61.5, "ReturnTemp": 42.0})
        bus.emit("weishaupt/em5/state", {"SupplyHCTemp": 38.5})
        await hass.async_block_till_done()
        assert hub.reading("bc3/SupplyTemp") == ("61.5",)
        assert hub.reading("em5/SupplyHCTemp") == ("38.5",)
        registry = er.async_get(hass)
        entity_id = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_bc3/SupplyTemp/value")
        assert entity_id is not None and hass.states.get(entity_id).state == "61.5"
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()


async def test_a_boiler_that_does_not_answer_has_no_device(hass):
    """Three boilers of four through the bridge: no device and no entity for the fourth."""
    entry, _, patches = await _mqtt_entry(hass, [c for c in LARGE if c != "bc3"])
    try:
        assert "boiler3" not in entry.runtime_data.devices and "boiler4" in entry.runtime_data.devices
        device, entities = _entities_of(hass, entry, "boiler3")
        assert device is None and entities == []
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()
