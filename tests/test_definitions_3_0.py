"""Definitions 3.0.0: the status broadcast as the device's own message (`ka/Status`, `ob/Status`), ControlVariation
as a value list, the holiday years renamed. The entities follow; an ebusd or a bridge still on 2.x keeps working."""
from __future__ import annotations

import asyncio
import json
from pathlib import Path
from unittest.mock import AsyncMock, patch

import pytest
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.weishaupt.const import CONF_BASE_TOPIC, CONF_TRANSPORT, CONF_WRITES_ENABLED, DOMAIN, \
    TRANSPORT_MQTT
from custom_components.weishaupt.model import KA_STATUS_FIELDS, Model, moved_from, superseded
from defs31 import NEW_CSV, OLD_CSV, release_of
from fake_ebusd import FakeEbusd
from ha_common import make_entry, settled, setup, state_of
from test_mqtt import _bridge_info, _FakeMqttBus

DATA = Path(__file__).resolve().parent / "data"


def _former(registry, entry, platform: str, key: str, object_id: str) -> str:
    """An entity as an older version created it, enabled."""
    return registry.async_get_or_create(platform, DOMAIN, f"{entry.entry_id}_{key}", config_entry=entry,
                                        suggested_object_id=object_id).entity_id


def _device_of(hass, entity_id: str):
    entity = er.async_get(hass).async_get(entity_id)
    return dr.async_get(hass).async_get(entity.device_id)


# ---- the model ------------------------------------------------------------------------------------------------------

def test_ka_status_continues_the_broadcast_field_by_field():
    model = Model.load()
    status, broadcast = model.messages["ka/Status"], model.messages["broadcast/KaStatus"]
    # same telegram, same positions: only the four fields of KA_STATUS_FIELDS have another name
    renamed = {a.name: b.name for a, b in zip(status.fields, broadcast.fields) if a.name != b.name}
    assert renamed == KA_STATUS_FIELDS
    assert moved_from(status, status.field("boilerdemand")) == "broadcast/KaStatus/flame"
    assert moved_from(status, status.field("load")) == "broadcast/KaStatus/load"
    ob = model.messages["ob/Status"]
    assert moved_from(ob, ob.field("flame")) is None  # the oil boiler's status is a new device: nothing moves


def test_superseded_only_when_the_replacement_is_read():
    # 3.2.0: the manager's status also replaces the boilers' own, empty next to it
    assert superseded({"ka/Status", "broadcast/KaStatus"}) == {"broadcast/KaStatus", "ob/Status", "ga12/Status",
                                                               "ga315/Status"}
    assert superseded({"ob/Status"}) == {"broadcast/KaStatus"}
    assert superseded({"broadcast/KaStatus"}) == set()


# ---- with ebusd on 3.0.0 --------------------------------------------------------------------------------------------

async def test_ka_status_entities_move_to_the_manager(hass, fake, entity_registry_enabled_by_default):
    """The entities of `broadcast/KaStatus` of a former version continue as those of `ka/Status`: same entity ids
    (history and automations go on), now on the system manager's device; the four renamed fields follow."""
    entry = make_entry(hass, fake)
    registry = er.async_get(hass)
    flame = _former(registry, entry, "binary_sensor", "broadcast/KaStatus/flame", "system_status_flame")
    supply = _former(registry, entry, "sensor", "broadcast/KaStatus/supplytemp", "system_status_supply")
    load = _former(registry, entry, "sensor", "broadcast/KaStatus/load", "system_status_load")
    await setup(hass, entry)
    await settled(hass, entry)
    for old in ("flame", "supplytemp", "load"):
        assert registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_broadcast/KaStatus/{old}") is None
    assert registry.async_get_entity_id("binary_sensor", DOMAIN,
                                        f"{entry.entry_id}_broadcast/KaStatus/flame") is None
    demand = state_of(hass, entry, "ka/Status/boilerdemand", platform="binary_sensor")
    assert demand.entity_id == flame and demand.state in ("on", "off")
    decouple = state_of(hass, entry, "ka/Status/decoupletemp")
    assert decouple.entity_id == supply and decouple.attributes["unit_of_measurement"] == "°C"
    assert state_of(hass, entry, "ka/Status/load").entity_id == load
    manager = _device_of(hass, flame)
    assert any(i[1].endswith("_manager") for i in manager.identifiers)
    assert ir.async_get(hass).async_get_issue(DOMAIN, f"stale_entities_{entry.entry_id}") is None


async def test_the_two_power_request_bits_follow_their_rename(hass, fake, entity_registry_enabled_by_default):
    """3.0.0 renames two status bits, `fan` -> `powerrequested` and `burnerstatus` -> `powerrequesttaken`
    (`renamed_from`), on the broadcast `KaStatus` and the system manager's `Boiler1Status`/`Boiler2Status`;
    `ka/Status` has them under the new names. An entity of 1.x continues under the new name: a status bit of a boiler
    in place, one of `KaStatus` on `ka/Status` (renamed, then moved), with its entity id."""
    entry = make_entry(hass, fake)
    registry = er.async_get(hass)
    former = {
        ("broadcast/KaStatus/fan", "ka/Status/powerrequested"):
            _former(registry, entry, "binary_sensor", "broadcast/KaStatus/fan", "boiler_status_fan"),
        ("broadcast/KaStatus/burnerstatus", "ka/Status/powerrequesttaken"):
            _former(registry, entry, "binary_sensor", "broadcast/KaStatus/burnerstatus", "boiler_status_burner"),
        ("ka/Boiler1Status/fan", "ka/Boiler1Status/powerrequested"):
            _former(registry, entry, "binary_sensor", "ka/Boiler1Status/fan", "boiler_1_status_fan"),
        ("ka/Boiler2Status/burnerstatus", "ka/Boiler2Status/powerrequesttaken"):
            _former(registry, entry, "binary_sensor", "ka/Boiler2Status/burnerstatus", "boiler_2_status_burner"),
    }
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert release_of(hub.model.version) == "4.13.0" and hub.mismatches == []
    for (old, new), entity_id in former.items():
        assert registry.async_get_entity_id("binary_sensor", DOMAIN, f"{entry.entry_id}_{old}") is None, old
        assert state_of(hass, entry, new, platform="binary_sensor").entity_id == entity_id, new


async def test_the_power_request_bits_with_an_ebusd_still_on_2_x(hass, fake_2_4, entity_registry_enabled_by_default):
    """ebusd 2.4.1 still loads `fan` and `burnerstatus`: the same bits by position, so `KaStatus` and the boiler
    status of the manager are read under the new names, their entities renamed, nothing moved to `ka/Status`."""
    entry = make_entry(hass, fake_2_4)
    registry = er.async_get(hass)
    fan = _former(registry, entry, "binary_sensor", "broadcast/KaStatus/fan", "boiler_status_fan")
    burner = _former(registry, entry, "binary_sensor", "ka/Boiler1Status/burnerstatus", "boiler_1_status_burner")
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    found = {m.key: m.reason for m in hub.mismatches}
    assert "broadcast/KaStatus" not in found and "ka/Boiler1Status" not in found
    assert state_of(hass, entry, "broadcast/KaStatus/powerrequested", platform="binary_sensor").entity_id == fan
    assert state_of(hass, entry, "ka/Boiler1Status/powerrequesttaken", platform="binary_sensor").entity_id == burner


async def test_holiday_years_follow_their_rename(hass, fake, entity_registry_enabled_by_default):
    entry = make_entry(hass, fake)
    registry = er.async_get(hass)
    old = _former(registry, entry, "number", "fs1/HolidayStartThird/value", "room_unit_1_holiday_start_third")
    await setup(hass, entry)
    await settled(hass, entry)
    assert registry.async_get_entity_id("number", DOMAIN, f"{entry.entry_id}_fs1/HolidayStartThird/value") is None
    entity = registry.async_get(old)
    assert entity is not None and entity.unique_id == f"{entry.entry_id}_fs1/HolidayStartYear/value"


async def test_control_variation_becomes_a_select(hass, fake, entity_registry_enabled_by_default):
    """ControlVariation was a number without range: a sensor, not writable. It is a value list now: the same sensor
    (same entity id) shows a name, and a select beside it writes one of the four."""
    entry = make_entry(hass, fake, writes_enabled=True)
    registry = er.async_get(hass)
    sensor = _former(registry, entry, "sensor", "fs1/ControlVariation/value", "room_unit_1_control_variation")
    await setup(hass, entry)
    await settled(hass, entry)
    state = state_of(hass, entry, "fs1/ControlVariation/value")
    assert state.entity_id == sensor
    names = set(entry.runtime_data.model.messages["fs1/ControlVariation"].fields[0].values.values())
    assert names == {"ConstantFlow", "Outside", "OutsideAndRoom", "Room"}
    select = state_of(hass, entry, "fs1/ControlVariation/value", platform="select")
    assert len(select.attributes["options"]) == 4
    assert ir.async_get(hass).async_get_issue(DOMAIN, f"stale_entities_{entry.entry_id}") is None


# ---- with an ebusd still on 2.4.1 -----------------------------------------------------------------------------------

@pytest.fixture
async def fake_2_4(socket_enabled):
    """ebusd on 2.4.1, but for byte 6 of the boiler status, given as 3.1.0 defines it (`storagetemp`): what 3.0
    changed is tested here; byte 6 with an ebusd still on 3.0 is in test_storage_tank.py."""
    server = FakeEbusd(json.loads((DATA / "ebusd-golden-2.4.1.json").read_text(encoding="utf-8")))
    for circuit in ("ka", "broadcast"):
        server.definitions[circuit] = server.definitions[circuit].replace(OLD_CSV, NEW_CSV)
    await server.start()
    yield server
    await server.stop()


async def test_an_ebusd_still_on_2_4_keeps_the_broadcast(hass, fake_2_4, entity_registry_enabled_by_default):
    """ebusd loads 2.4.1: `ka/Status` is missing there, so `broadcast/KaStatus` stays, with its entities; the repair
    names what differs, and no entity of KaStatus is moved or removed."""
    entry = make_entry(hass, fake_2_4)
    registry = er.async_get(hass)
    flame = _former(registry, entry, "binary_sensor", "broadcast/KaStatus/flame", "system_status_flame")
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    found = {m.key: m.reason for m in hub.mismatches}
    assert found.get("ka/Status") == "missing"
    # ControlVariation is a number in 2.x: it differs, has no entity, and the repair names it with the rest
    assert found.get("fs1/ControlVariation") == "differs" and "fs1/ControlVariation" not in hub.usable
    assert "broadcast/KaStatus" in hub.usable and "ka/Status" not in hub.usable
    assert state_of(hass, entry, "broadcast/KaStatus/flame", platform="binary_sensor").entity_id == flame
    issue = ir.async_get(hass).async_get_issue(DOMAIN, f"definitions_mismatch_{entry.entry_id}")
    # the repair counts it (its list shows the first names only: the messages 3.1 and 3.2 added come first)
    assert issue is not None and issue.translation_placeholders["count"] == str(len(hub.mismatches))


# ---- with the bridge Weishaupt2MQTT ---------------------------------------------------------------------------------

async def _mqtt(hass, version: str, circuits: list[str] | None = None, info_extra: dict | None = None,
                levels: dict[str, str] | None = None, state: str = "online"):
    """An entry on a fake bridge running definitions `version`; `levels`: the `mqtt_level` of messages in the
    bridge's retained `bridge/metadata` (none published without it)."""
    bus = _FakeMqttBus()
    bus.retained["weishaupt/bridge/state"] = state
    info = _bridge_info(circuits or ["bc1", "ka", "em2", "fs1", "broadcast"])
    info["definitions_version"] = version
    info.update(info_extra or {})
    bus.retained["weishaupt/bridge/info"] = json.dumps(info)
    if levels is not None:
        bus.retained["weishaupt/bridge/metadata"] = json.dumps(
            {"schema": 1, "messages": {key: {"mqtt_level": level} for key, level in levels.items()}})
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


async def _close(hass, entry, patches):
    await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    for p in patches:
        p.stop()


async def test_a_bridge_on_2_x_keeps_the_broadcast_and_its_names(hass, entity_registry_enabled_by_default):
    entry, bus, patches = await _mqtt(hass, "2.4.1")
    try:
        hub = entry.runtime_data
        assert hub.bridge_major == 2
        assert "broadcast/KaStatus" in hub.usable and "ka/Status" not in hub.usable
        # its former names: the holiday year as HolidayStartThird, ControlVariation as a bare number
        bus.emit("weishaupt/fs1/state", {"HolidayStartThird": 2026, "ControlVariation": 1})
        await hass.async_block_till_done()
        assert hub.reading("fs1/HolidayStartYear") == ("2026",)
        assert hub.reading("fs1/ControlVariation") == ("Outside",)
        # the status bits under their names before 3.0.0, read under the new ones
        bus.emit("weishaupt/broadcast/state", {"KaStatus": {"fan": "on", "burnerstatus": "off", "flame": "on"}})
        await hass.async_block_till_done()
        fields = [f.name for f in hub.model.messages["broadcast/KaStatus"].fields]
        values = dict(zip(fields, hub.reading("broadcast/KaStatus")))
        assert (values["powerrequested"], values["powerrequesttaken"], values["flame"]) == ("on", "off", "on")
        writer = hub.writer
        assert "fs1/ControlVariation" not in writer.specs
        assert "predate 3.0" in writer.not_writable["fs1/ControlVariation"]
    finally:
        await _close(hass, entry, patches)


async def test_a_bridge_on_3_x_reads_ka_status(hass, entity_registry_enabled_by_default):
    entry, bus, patches = await _mqtt(hass, "3.0.0")
    try:
        hub = entry.runtime_data
        assert hub.bridge_major == 3
        assert "ka/Status" in hub.usable and "broadcast/KaStatus" not in hub.usable
        bus.emit("weishaupt/fs1/state", {"ControlVariation": "OutsideAndRoom"})
        await hass.async_block_till_done()
        assert hub.reading("fs1/ControlVariation") == ("OutsideAndRoom",)
        assert "fs1/ControlVariation" in hub.writer.specs
    finally:
        await _close(hass, entry, patches)


async def test_an_oil_boiler_reads_its_own_status(hass, entity_registry_enabled_by_default):
    """On a WTC-OB (bridge on 3.x) the broadcast is `ob/Status`: its entities, and none of `broadcast/KaStatus`."""
    entry, bus, patches = await _mqtt(hass, "3.0.0", ["ob", "broadcast"])
    try:
        hub = entry.runtime_data
        assert "ob/Status" in hub.usable and "broadcast/KaStatus" not in hub.usable
        registry = er.async_get(hass)
        keys = {e.unique_id.removeprefix(f"{entry.entry_id}_")
                for e in er.async_entries_for_config_entry(registry, entry.entry_id)}
        assert "ob/Status/flame" in keys and "ob/Status/supplytemp" in keys
        assert not any(k.startswith("broadcast/KaStatus/") for k in keys)
        bus.emit("weishaupt/ob/state", {"Status": {"operatingphase": "OilPreheating", "flame": "off",
                                                   "supplytemp": 61.5}})
        await hass.async_block_till_done()
        assert state_of(hass, entry, "ob/Status/supplytemp").state == "61.5"
    finally:
        await _close(hass, entry, patches)


async def test_bridge_0_2_status(hass, entity_registry_enabled_by_default):
    """weishaupt2mqtt 0.2.0 (definitions 3.x): `ka/Status` under a manager, its bits as on/off; a state that holds
    only `_updated` (the broadcast cleaned of `KaStatus` under a manager) takes nothing away."""
    entry, bus, patches = await _mqtt(hass, "3.0.0")
    try:
        hub = entry.runtime_data
        bus.emit("weishaupt/ka/state", {"Status": {"boilerdemand": "on", "dhwload": "off", "decoupletemp": 58.5,
                                                   "heatdemandtemp": 62.0, "operatingphase": "BurnerOn"}})
        bus.emit("weishaupt/fs1/state", {"ControlVariation": "Room", "_updated": "2026-12-15T10:00:00"})
        await hass.async_block_till_done()
        assert state_of(hass, entry, "ka/Status/boilerdemand", platform="binary_sensor").state == "on"
        assert state_of(hass, entry, "ka/Status/decoupletemp").state == "58.5"
        assert hub.reading("fs1/ControlVariation") == ("Room",)
        bus.emit("weishaupt/broadcast/state", {"_updated": "2026-12-15T10:00:00"})
        bus.emit("weishaupt/fs1/state", {"_updated": "2026-12-15T10:00:00"})
        await hass.async_block_till_done()
        assert hub.reading("fs1/ControlVariation") == ("Room",)
        assert state_of(hass, entry, "ka/Status/decoupletemp").state == "58.5"
    finally:
        await _close(hass, entry, patches)


async def test_a_boiler_without_a_manager_keeps_the_broadcast(hass, entity_registry_enabled_by_default):
    """Neither `ka` nor `ob` on the bridge: the bridge keeps publishing `broadcast/KaStatus`, and so it is read."""
    entry, bus, patches = await _mqtt(hass, "3.0.0", ["bc1", "broadcast"])
    try:
        assert "broadcast/KaStatus" in entry.runtime_data.usable
    finally:
        await _close(hass, entry, patches)


async def test_control_variation_written_by_name_over_the_bridge(hass, entity_registry_enabled_by_default):
    """A regulation setting: confirmed first, then sent by name to installer/set; the bridge answers before and
    read-back by name, taken back as the raw entries of the list."""
    from custom_components.weishaupt.writer import ConfirmationPending
    entry, bus, patches = await _mqtt(hass, "3.0.0")
    try:
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        await hass.async_block_till_done()
        with pytest.raises(ConfirmationPending) as pending:
            await writer.async_request("fs1/ControlVariation", 3, "user-1", inline=True)

        async def reply() -> None:
            for _ in range(50):
                await asyncio.sleep(0.01)
                for topic, payload, _, _ in reversed(bus.published):
                    data = json.loads(payload)
                    if topic == "weishaupt/fs1/installer/set" and "correlation_id" in data:
                        bus.emit("weishaupt/fs1/result", {
                            "status": "ok", "correlation_id": data["correlation_id"], "target": "ControlVariation",
                            "before": "Outside", "read_back": "Room"})
                        return

        task = asyncio.create_task(reply())
        entry_written = await writer.async_confirm(pending.value.pending_id, "user-1")
        await task
        sent = next(json.loads(p) for t, p, _, _ in bus.published if t == "weishaupt/fs1/installer/set")
        assert sent["ControlVariation"] == "Room" and sent["confirm"] is True
        assert (entry_written["before"], entry_written["read_back"], entry_written["result"]) == (1, 3, "ok")
        change = writer.changes[-1]
        assert change["key"] == "fs1/ControlVariation" and change["read_back"] == change["after"]
    finally:
        await _close(hass, entry, patches)


async def test_a_bridge_moving_to_3_x_while_running_reloads_the_entry(hass, entity_registry_enabled_by_default):
    """The add-on rebuilt with definitions 3.0.1 while Home Assistant runs: the bridge announces the new version, the
    entry sets up again (once) and reads `ka/Status`, with `ControlVariation` writable; a repeated identical
    announcement reloads nothing."""
    entry, bus, patches = await _mqtt(hass, "2.4.1")
    try:
        first = entry.runtime_data
        assert first.bridge_major == 2
        assert "ka/Status" not in first.usable
        assert "fs1/ControlVariation" not in first.writer.specs
        info = json.loads(bus.retained["weishaupt/bridge/info"])
        info["definitions_version"] = "3.0.1"
        bus.retained["weishaupt/bridge/info"] = json.dumps(info)
        with patch.object(hass.config_entries, "async_schedule_reload",
                          wraps=hass.config_entries.async_schedule_reload) as reload:
            bus.emit("weishaupt/bridge/info", info)
            bus.emit("weishaupt/bridge/info", info)  # before the reload ran: asked once
            await hass.async_block_till_done()
            assert reload.call_count == 1
            second = entry.runtime_data
            assert second is not first
            assert second.bridge_major == 3
            assert "ka/Status" in second.usable
            assert "fs1/ControlVariation" in second.writer.specs
            bus.emit("weishaupt/bridge/info", info)  # the same version again, after the reload
            await hass.async_block_till_done()
            assert reload.call_count == 1
            assert entry.runtime_data is second
    finally:
        await _close(hass, entry, patches)
