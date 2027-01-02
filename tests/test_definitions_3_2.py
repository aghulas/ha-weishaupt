"""Definitions 3.2 (3.2.1 bundled from 2.3.0, 3.2.3 from 2.3.1, 3.3.0 from 2.3.2: the metadata of 3.2.1 for these devices).

- 3.2.0 renames two names of the oil boiler WTC-OB, with `renamed_from`: the field `systempressure` of
  `ob/SensorValues` is `waterpressure`, the message `ob/SystemPressureMin` is `ob/WaterPressureMin` (same registers).
  Their entities keep their registry entries (entity id, history, the user's settings) and take the unique id of the
  new name (`_follow_renames`), through ebusd and through the bridge.
- 3.2.0 decodes the system manager's status broadcast as `ka/Status` next to a WTC-OB or a WTC-A too ("proposal B"):
  ebusd lists `ka/Status` there (its circuit printed `Ka`) and leaves the boiler's `Status` empty. Where ebusd lists
  it, the manager's status is read and the boiler's is superseded; where it does not (files before 3.2.0), the rule
  of 3.1 holds (`test_gas_boiler_a.py`): neither is read, and a repair says so.
- 3.2.1: the de-couple minimum of the system manager is 8.0 to 78.0 °C (0 to 50 before), and the gas boilers have
  `Inputs` and `Outputs`, diagnostics polled on demand.

ebusd's definitions are those recorded on the files of 3.2.1 (`tests/data/ebusd-golden.json`,
`tests/data/ebusd-oil-boiler.json`, `tests/data/ebusd-gas-boiler-a.json`)."""
from __future__ import annotations

import json
from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.weishaupt.const import (CONF_BASE_TOPIC, CONF_TRANSPORT, CONF_WRITES_ENABLED, DOMAIN,
                                               TRANSPORT_MQTT)
from custom_components.weishaupt import yielded
from custom_components.weishaupt.model import Model, manager_status_listed, status_not_established, superseded
from custom_components.weishaupt.panel import _not_usable
from custom_components.weishaupt.writer import ConfirmationPending, WriteRefused
from defs31 import VERSION, release_of, fixture_text, gas_boiler_a_at_08, oil_boiler_at_08
from ha_common import make_entry, settled, setup, state_of
from test_ha_writes import log, number_id, writing  # noqa: F401 (log: a fixture)

OTHER_SLAVES = ("15", "18", "35", "50", "51", "52", "75", "f5")
# (platform, former key, key now): the two entities 3.2.0 renames (read only on the WTC-OB: sensors)
RENAMED = (("sensor", "ob/SensorValues/systempressure", "ob/SensorValues/waterpressure"),
           ("sensor", "ob/SystemPressureMin/value", "ob/WaterPressureMin/value"))


def _uid(entry, key: str) -> str:
    return f"{entry.entry_id}_{key}"


def _seed_former_entities(hass, entry) -> dict[str, str]:
    """The registry entries an integration on definitions 3.1.x left for the two values, with an entity id the user
    may have chosen; key now -> entity id."""
    registry = er.async_get(hass)
    out = {}
    for platform, former, now in RENAMED:
        entity = registry.async_get_or_create(platform, DOMAIN, _uid(entry, former), config_entry=entry,
                                              suggested_object_id=f"my_{former.split('/')[1].lower()}")
        out[now] = entity.entity_id
    return out


def _assert_moved(hass, entry, entity_ids: dict[str, str]) -> None:
    registry = er.async_get(hass)
    for platform, former, now in RENAMED:
        assert registry.async_get_entity_id(platform, DOMAIN, _uid(entry, former)) is None, former
        assert registry.async_get_entity_id(platform, DOMAIN, _uid(entry, now)) == entity_ids[now], now
    # one entity each, none created beside the moved one
    ids = [e.unique_id for e in er.async_entries_for_config_entry(registry, entry.entry_id)]
    assert not [uid for uid in ids if "systempressure" in uid.lower()]


def test_the_metadata_names_the_renames():
    model = Model.load()
    assert model.version == VERSION and release_of(VERSION) == "5.0.0"
    assert model.messages["ob/WaterPressureMin"].renamed_from == "ob/SystemPressureMin"
    assert "ob/SystemPressureMin" not in model.messages
    assert {(d.platform, d.former_key, d.key) for d in model.value_entities if d.message.circuit == "ob"
            and d.former_key and "/ParameterA" not in d.former_key} == set(RENAMED)  # 5.0.0 named those


# ---- the oil boiler's water pressure, through ebusd and through the bridge -----------------------------------------

async def test_renamed_entities_keep_their_entity_id_through_ebusd(hass, fake, entity_registry_enabled_by_default):
    for address in OTHER_SLAVES:
        fake.remove_address(address)
    oil_boiler_at_08(fake)
    entry = make_entry(hass, fake)
    entity_ids = _seed_former_entities(hass, entry)
    await setup(hass, entry)
    await settled(hass, entry)
    _assert_moved(hass, entry, entity_ids)
    assert entry.runtime_data.mismatches == []
    pressure = hass.states.get(entity_ids["ob/SensorValues/waterpressure"])
    assert float(pressure.state) == 1.9 and pressure.attributes["unit_of_measurement"] == "bar"
    assert pressure.attributes["device_class"] == "pressure"
    assert float(hass.states.get(entity_ids["ob/WaterPressureMin/value"]).state) == float(
        fixture_text("ob", "WaterPressureMin")) == 1.0


def _ebusd_on_3_1(fake) -> None:
    """The oil boiler's file as ebusd loads it from 3.1.x: the former names of the field and of the message."""
    fake.definitions["ob"] = (fake.definitions["ob"].replace(",WaterPressureMin,", ",SystemPressureMin,")
                              .replace(",waterpressure,", ",systempressure,"))
    fake.reads["ob/SystemPressureMin"] = fake.reads.pop("ob/WaterPressureMin")


async def test_an_ebusd_still_on_3_1(hass, fake, entity_registry_enabled_by_default):
    """The renamed field is read by position as before; the renamed message is missing from ebusd: its sensor has no
    value but keeps its registry entry (entity id, history), and the repair on the definitions names it. Loading 3.2 in ebusd
    (the Weishaupt2MQTT add-on 0.4.0 or the files of 3.2.1) ends it."""
    for address in OTHER_SLAVES:
        fake.remove_address(address)
    oil_boiler_at_08(fake)
    _ebusd_on_3_1(fake)
    entry = make_entry(hass, fake)
    entity_ids = _seed_former_entities(hass, entry)
    await setup(hass, entry)
    await settled(hass, entry)
    _assert_moved(hass, entry, entity_ids)
    hub = entry.runtime_data
    assert [m.key for m in hub.mismatches] == ["ob/WaterPressureMin"]
    assert [i for i in ir.async_get(hass).issues.values() if i.domain == DOMAIN
            and i.translation_key == "definitions_mismatch"]
    assert float(hass.states.get(entity_ids["ob/SensorValues/waterpressure"]).state) == 1.9
    # no entity this time (what ebusd lacks is not set up); the registry entry, and so the entity id, stays
    state = hass.states.get(entity_ids["ob/WaterPressureMin/value"])
    assert state is None or state.state == "unavailable"


async def _mqtt(hass, circuits: list[str], seed: bool = False, **info_more):
    """An entry on a bridge with the definitions 3.2.1; `seed`: with the registry entries of 3.1.x."""
    from test_mqtt import _FakeMqttBus, _bridge_info

    bus = _FakeMqttBus()
    bus.retained["weishaupt/bridge/state"] = "online"
    info = _bridge_info(circuits)
    info.update(definitions_version="3.2.1", **info_more)
    bus.retained["weishaupt/bridge/info"] = json.dumps(info)
    entry = MockConfigEntry(domain=DOMAIN, title="Weishaupt", unique_id="mqtt:weishaupt",
                            data={CONF_TRANSPORT: TRANSPORT_MQTT, CONF_BASE_TOPIC: "weishaupt"},
                            options={CONF_WRITES_ENABLED: False}, version=2, minor_version=3)
    entry.add_to_hass(hass)
    entity_ids = _seed_former_entities(hass, entry) if seed else {}
    patches = (
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_wait_for_mqtt_client", AsyncMock(return_value=True)),
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_subscribe", side_effect=bus.subscribe),
        patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_publish", side_effect=bus.publish),
    )
    for p in patches:
        p.start()
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry, bus, patches, entity_ids


async def test_renamed_entities_keep_their_entity_id_through_the_bridge(hass, entity_registry_enabled_by_default):
    """A bridge 0.4.0 publishes the new names; a bridge still on 3.1.x the former ones, which are read too."""
    entry, bus, patches, entity_ids = await _mqtt(hass, ["ob", "broadcast"], seed=True)
    try:
        _assert_moved(hass, entry, entity_ids)
        pressure, minimum = entity_ids["ob/SensorValues/waterpressure"], entity_ids["ob/WaterPressureMin/value"]
        bus.emit("weishaupt/ob/state", {"SensorValues": {"supplytemp": 50, "waterpressure": 1.9},
                                        "WaterPressureMin": 1.0})
        await hass.async_block_till_done()
        assert (float(hass.states.get(pressure).state), float(hass.states.get(minimum).state)) == (1.9, 1.0)
        # what a bridge on 3.1.x publishes: the former names
        bus.emit("weishaupt/ob/state", {"SensorValues": {"supplytemp": 50, "systempressure": 1.7},
                                        "SystemPressureMin": 0.8})
        await hass.async_block_till_done()
        assert (float(hass.states.get(pressure).state), float(hass.states.get(minimum).state)) == (1.7, 0.8)
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()


# ---- the manager's status next to an automat with a status of its own ---------------------------------------------

def test_the_rule_by_what_ebusd_lists():
    circuits = {"ka", "ob", "broadcast"}
    assert manager_status_listed(circuits, {"Status", "BlockingTime"})
    assert not manager_status_listed(circuits, {"BlockingTime"})
    assert not manager_status_listed({"ka", "bc1"}, {"Status"})  # no automat with a status of its own
    assert status_not_established(circuits, manager_status=True) == set()
    assert status_not_established(circuits) == {"ka/Status", "ob/Status"}
    assert superseded({"ka/Status", "ob/Status", "broadcast/KaStatus"}) == {
        "ob/Status", "ga12/Status", "ga315/Status", "broadcast/KaStatus"}
    assert superseded({"ob/Status", "broadcast/KaStatus"}) == {"broadcast/KaStatus"}  # no manager


def _manager_and(fake, automat: str) -> None:
    """A system manager at 15 and `automat` at 08, ebusd on the files of 3.2.1: `ka/Status` listed (`u,Ka,Status`)."""
    for address in OTHER_SLAVES:
        if address != "15":
            fake.remove_address(address)
    if automat == "ob":
        oil_boiler_at_08(fake)
    else:
        gas_boiler_a_at_08(fake, automat)
        fake.reads[f"{automat}/Status"] = fixture_text("ga12", "Status")
    assert "\nu,Ka,Status," in "\n" + fake.definitions["ka"]


@pytest.mark.parametrize("automat", ["ob", "ga12"])
async def test_manager_status_read_next_to_the_automat(hass, fake, entity_registry_enabled_by_default, automat):
    _manager_and(fake, automat)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert hub.manager_status and hub.not_established == [] and hub.mismatches == []
    assert "ka/Status" in hub.usable
    assert not {f"{automat}/Status", "broadcast/KaStatus"} & hub.usable
    reasons = {item["key"]: item["reason"] for item in _not_usable(hub)}
    assert reasons[f"{automat}/Status"] == reasons["broadcast/KaStatus"] == "superseded"
    assert not [i for i in ir.async_get(hass).issues.values() if i.domain == DOMAIN
                and i.translation_key in ("status_not_established", "definitions_mismatch")]
    registry = er.async_get(hass)
    assert registry.async_get_entity_id("sensor", DOMAIN, _uid(entry, "ka/Status/decoupletemp")) is not None
    assert not [e for e in er.async_entries_for_config_entry(registry, entry.entry_id)
                if e.unique_id.startswith(_uid(entry, f"{automat}/Status/"))]
    assert float(state_of(hass, entry, "ka/Status/decoupletemp").state) == 40.0
    # the boiler's own status entities a former version created are kept, not removed as gone for good
    own = {(d.platform, d.key) for d in hub.model.value_entities if d.message.key == f"{automat}/Status"}
    assert own and own <= yielded(hub)


async def test_an_ebusd_on_older_files_keeps_the_rule_of_3_1(hass, fake):
    """ebusd does not list `ka/Status` next to the WTC-OB (files before 3.2.0): neither status is read, a repair."""
    _manager_and(fake, "ob")
    fake.definitions["ka"] = "\n".join(line for line in fake.definitions["ka"].splitlines()
                                       if not line.lower().startswith("u,ka,status,"))
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert not hub.manager_status and hub.not_established == ["ka/Status", "ob/Status"]
    assert [i for i in ir.async_get(hass).issues.values() if i.domain == DOMAIN
            and i.translation_key == "status_not_established"]


async def test_manager_status_through_the_bridge(hass):
    """A bridge 0.4.0 says `manager_status`; a bridge before it says nothing, and the rule of 3.1 holds."""
    entry, _, patches, _ = await _mqtt(hass, ["ka", "ob", "broadcast"], manager_status=True)
    try:
        hub = entry.runtime_data
        assert hub.manager_status and hub.not_established == []
        assert "ka/Status" in hub.usable and "ob/Status" not in hub.usable
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()
    entry, _, patches, _ = await _mqtt(hass, ["ka", "ob", "broadcast"])
    try:
        hub = entry.runtime_data
        assert not hub.manager_status and hub.not_established == ["ka/Status", "ob/Status"]
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()


# ---- 3.2.1 ----------------------------------------------------------------------------------------------------------

async def test_de_couple_minimum_8_to_78(hass, fake, log):
    """The number takes the range of 3.2.1; 50.5, above the former bound, is the telegram of the operator's write
    test; 60 is written after the confirmation and read back."""
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    state = hass.states.get(number_id(hass, entry, "ka/DeCoupleMinTemp"))
    assert (state.attributes["min"], state.attributes["max"], state.attributes["step"]) == (8, 78, 0.5)
    spec = writer.specs["ka/DeCoupleMinTemp"]
    assert spec.telegram(50.5) == "15502305b9e7fdf901"
    for refused in (7.5, 78.5):
        with pytest.raises(WriteRefused):
            await writer.async_request("ka/DeCoupleMinTemp", refused, None)
    with pytest.raises(ConfirmationPending):
        await writer.async_request("ka/DeCoupleMinTemp", 60, None)
    assert fake.writes == []
    result = await writer.async_confirm(next(iter(writer.pending)), None)
    assert fake.writes == [("ff", "ka", spec.telegram(60))] == [("ff", "ka", "155023052ae7fd5802")]
    assert (result["before"], result["requested"], result["result"]) == (50.5, 60, "ok")


async def test_inputs_and_outputs_of_the_gas_boilers(hass, fake):
    """Diagnostics: created disabled, named from the metadata, the unknown bits and the first byte without one."""
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    registry = er.async_get(hass)
    found = {e.unique_id.removeprefix(f"{entry.entry_id}_"): e for e in
             er.async_entries_for_config_entry(registry, entry.entry_id) if "/Inputs/" in e.unique_id
             or "/Outputs/" in e.unique_id}
    for boiler in ("bc1", "bc2"):
        assert {k for k in found if k.startswith(f"{boiler}/")} == {
            f"{boiler}/Inputs/airpressureswitch", f"{boiler}/Inputs/flame", f"{boiler}/Outputs/gasvalvesbit0",
            f"{boiler}/Outputs/ignition", f"{boiler}/Outputs/gasvalvesbit2", f"{boiler}/Outputs/gasvalvesbit3",
            f"{boiler}/Outputs/mfa1",
            # named in 5.0.0
            f"{boiler}/Inputs/inputh1", f"{boiler}/Inputs/inputh2", f"{boiler}/Outputs/mfa2", f"{boiler}/Outputs/pump"}
    assert all(e.domain == "binary_sensor" and e.disabled_by is not None for e in found.values())
    assert entry.runtime_data.model.messages["bc1/Inputs"].poll == "on_demand"
