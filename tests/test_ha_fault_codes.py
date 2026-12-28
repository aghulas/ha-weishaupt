"""Fault numbers on the entities (definitions 1.6.0 and later): the state stays the number, the attributes
`fault_code` and `fault` say what the code list of the definitions makes of it, in the language of Home Assistant;
nothing for 0, a number in no list, or a metadata without lists."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

from homeassistant.helpers import device_registry as dr

from custom_components.weishaupt.devices import registered
from custom_components.weishaupt.model import METADATA_FILE
from custom_components.weishaupt.panel import fault_tables
from defs31 import gas_boiler_a_at_08
from defs471 import bundled, by_boiler, install
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_0 import _close, _mqtt
from test_fault_codes import _without_lists

FAULT = ("fault_code", "fault")


async def test_a_pending_fault_with_its_code_and_label(hass, fake, entity_registry_enabled_by_default):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    pending = state_of(hass, entry, "ka/ErrorStatus/value")
    assert pending.state == "0" and not set(FAULT) & set(pending.attributes)  # 0: no fault pending
    hub.store("ka/ErrorStatus", ("36",))
    await hass.async_block_till_done()
    pending = state_of(hass, entry, "ka/ErrorStatus/value")
    assert pending.state == "36"  # the raw number stays the state
    assert (pending.attributes["fault_code"], pending.attributes["fault"]) == (
        "F36", "F36 – System water pressure too low")
    hub.store("ka/ErrorStatus", ("15",))  # both a warning and a fault: the system manager stores no letter
    await hass.async_block_till_done()
    assert state_of(hass, entry, "ka/ErrorStatus/value").attributes["fault_code"] == "W15/F15"
    hub.store("em1/ErrorCode", ("181",))  # a code of the WCM list, beside the vendor code of the register
    await hass.async_block_till_done()
    log = state_of(hass, entry, "em1/ErrorCode/value")
    assert log.state == "181" and log.attributes["fault_code"] == "181" and log.attributes["fault"].startswith(
        "181 – ") and log.attributes["vendor_code"]
    hub.store("fs1/ErrorCode", ("99",))  # in no list: the number alone
    await hass.async_block_till_done()
    room = state_of(hass, entry, "fs1/ErrorCode/value")
    assert room.state == "99" and not set(FAULT) & set(room.attributes)


async def test_labels_follow_the_language_of_the_server(hass, fake, entity_registry_enabled_by_default):
    hass.config.language = "fr"
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    entry.runtime_data.store("ka/ErrorStatus", ("36",))
    await hass.async_block_till_done()
    assert state_of(hass, entry, "ka/ErrorStatus/value").attributes["fault"] == (
        "F36 – Pression de l'installation trop faible")
    history = state_of(hass, entry, "bc2/group/fault_history")
    assert history.state == "F36" and history.attributes["fault"] == "F36 – Pression de l'installation trop faible"
    assert history.attributes["entries"][0]["label"] == "Pression de l'installation trop faible"


async def test_without_lists_in_the_metadata_nothing_changes(hass, fake, entity_registry_enabled_by_default):
    """A metadata without code lists (1.5.0 and older) beside the configuration: numbers only."""
    data = _without_lists(json.loads(METADATA_FILE.read_text()))
    data["definitions"]["version"] = "4.10.1"
    folder = Path(hass.config.path("weishaupt"))
    folder.mkdir(exist_ok=True)
    text = json.dumps(data).encode()
    (folder / "weishaupt-metadata-4.10.1.json").write_bytes(text)
    (folder / "sha256sums-4.10.1.txt").write_text(f"{hashlib.sha256(text).hexdigest()}  weishaupt-metadata-4.10.1.json\n")
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    assert entry.runtime_data.model.version == "4.10.1"
    entry.runtime_data.store("ka/ErrorStatus", ("36",))
    await hass.async_block_till_done()
    pending = state_of(hass, entry, "ka/ErrorStatus/value")
    assert pending.state == "36" and not set(FAULT) & set(pending.attributes)
    history = state_of(hass, entry, "bc1/group/fault_history")
    assert history.state == "W12" and "fault" not in history.attributes
    assert all("label" not in e for e in history.attributes["entries"])


def _shown(hass, entry, key: str) -> str | None:
    """`fault_code` of the entity of a fault number, None for the number alone."""
    return state_of(hass, entry, f"{key}/value").attributes.get("fault_code")


def _log(hub) -> dict | None:
    """The fault of the selected log entry in the panel's fault tables."""
    return next(t["log"]["entry"]["fault"] for t in fault_tables(hub) if t["log"] is not None)


async def test_the_codes_follow_the_boilers_ebusd_loaded(hass, fake, entity_registry_enabled_by_default):
    """Two WTC-GB: their list. A second boiler answering without a file: the numbers alone, but for the WCM codes, and
    the entities follow without a reload."""
    install(hass, by_boiler(bundled()))
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert hub.boilers == {"boiler"}
    keys = ("ka/ErrorStatus", "em1/ErrorCode", "fs1/ErrorCode", "fs1/ErrorStatus")
    for key in keys:
        hub.store(key, ("36",))
    await hass.async_block_till_done()
    assert [_shown(hass, entry, key) for key in keys] == ["F36"] * 4
    assert _log(hub)["codes"] == "F36"
    watch = hass.data["weishaupt_device_watch"][entry.entry_id]
    info = fake.info
    fake.info = info + '\naddress 38: slave #20, scanned "MF=Kromschroeder;ID=W;SW=9999;HW=0102"'
    await watch.async_check()
    await hass.async_block_till_done()
    assert hub.boilers is None
    assert [_shown(hass, entry, key) for key in keys] == [None] * 4 and _log(hub) is None
    assert state_of(hass, entry, "ka/ErrorStatus/value").state == "36"
    hub.store("ka/ErrorStatus", ("181",))
    await hass.async_block_till_done()
    assert _shown(hass, entry, "ka/ErrorStatus") == "181"
    fake.info = info
    await watch.async_check()
    await hass.async_block_till_done()
    assert hub.boilers == {"boiler"} and _shown(hass, entry, "fs1/ErrorStatus") == "F36"


async def test_a_boiler_missing_for_a_while_keeps_its_type(hass, fake, entity_registry_enabled_by_default):
    """A WTC-A beside a WTC-GB: 36 has no code. The WTC-A off, the number it may have caused does not get the
    meaning of the WTC-GB, until its device is removed."""
    install(hass, by_boiler(bundled()))
    gas_boiler_a_at_08(fake, "ga12")
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert hub.boilers == {"boiler", "gas_boiler_a"}
    hub.store("ka/ErrorStatus", ("36",))
    await hass.async_block_till_done()
    assert _shown(hass, entry, "ka/ErrorStatus") is None
    fake.info = "\n".join(line for line in fake.info.splitlines() if not line.startswith("address 08:"))
    watch = hass.data["weishaupt_device_watch"][entry.entry_id]
    await watch.async_check()
    await hass.async_block_till_done()
    assert hub.boilers == {"boiler", "gas_boiler_a"} and _shown(hass, entry, "ka/ErrorStatus") is None
    device = next(device for device_id, device in registered(hass, entry).items()
                  if device_id in hub.model.devices and hub.model.devices[device_id].type == "gas_boiler_a")
    dr.async_get(hass).async_remove_device(device.id)
    await watch.async_check()
    await hass.async_block_till_done()
    assert hub.boilers == {"boiler"} and _shown(hass, entry, "ka/ErrorStatus") == "F36"


async def test_a_boiler_the_restarted_bridge_does_not_list_yet_keeps_its_type(hass, entity_registry_enabled_by_default):
    install(hass, by_boiler(bundled()))
    entry, bus, patches = await _mqtt(hass, "4.10.0", ["ga12", "bc2", "ka", "em1", "broadcast"])
    try:
        bus.emit("weishaupt/ka/state", {"ErrorStatus": 36})
        info = json.loads(bus.retained["weishaupt/bridge/info"])
        bus.emit("weishaupt/bridge/info", info | {"circuits": ["bc2", "ka", "em1", "broadcast"]})
        await hass.async_block_till_done()
        assert entry.runtime_data.boilers == {"boiler", "gas_boiler_a"}
        assert _shown(hass, entry, "ka/ErrorStatus") is None
    finally:
        await _close(hass, entry, patches)


async def test_the_codes_follow_the_boilers_of_the_bridge(hass, entity_registry_enabled_by_default):
    install(hass, by_boiler(bundled()))
    for circuits, waiting, shown in (
            (["bc1", "bc2"], [], {11: "F11", 15: "W15/F15", 36: "F36", 77: None, 181: "181"}),
            (["ga12"], [], {11: "F11", 15: "W15/F15", 36: None, 77: "F77", 181: "181"}),
            (["ga12", "bc2"], [], {11: "F11", 15: None, 36: None, 77: None, 181: "181"}),
            (["bc1"], ["bc2", "ga12_2", "ob_2"], {11: None, 36: None, 181: "181"}),
            ([], [], {11: None, 36: None, 181: "181"})):
        entry, bus, patches = await _mqtt(hass, "4.10.0", [*circuits, "ka", "em1", "fs1", "broadcast"],
                                          {"circuits_waiting": waiting, "manager_status": True})
        try:
            for value, code in shown.items():
                bus.emit("weishaupt/ka/state", {"ErrorStatus": value})
                bus.emit("weishaupt/fs1/state", {"ErrorCode": value, "ErrorStatus": value})
                await hass.async_block_till_done()
                for key in ("ka/ErrorStatus", "fs1/ErrorCode", "fs1/ErrorStatus"):
                    assert _shown(hass, entry, key) == code, (circuits, key, value)
        finally:
            await _close(hass, entry, patches)
            await hass.config_entries.async_remove(entry.entry_id)


async def test_a_bridge_that_finds_the_boiler_it_waited_for(hass, entity_registry_enabled_by_default):
    install(hass, by_boiler(bundled()))
    entry, bus, patches = await _mqtt(hass, "4.10.0", ["bc1", "ka", "em1", "broadcast"],
                                      {"circuits_waiting": ["bc2", "ob_2"]})
    try:
        bus.emit("weishaupt/ka/state", {"ErrorStatus": 36})
        await hass.async_block_till_done()
        assert _shown(hass, entry, "ka/ErrorStatus") is None
        info = json.loads(bus.retained["weishaupt/bridge/info"]) | {"circuits_waiting": []}
        bus.emit("weishaupt/bridge/info", info)
        await hass.async_block_till_done()
        assert _shown(hass, entry, "ka/ErrorStatus") == "F36"
    finally:
        await _close(hass, entry, patches)


async def test_a_boiler_the_bridge_has_no_definitions_for(hass, entity_registry_enabled_by_default):
    """`boilers_without_definitions` of `bridge/info` (bridge 0.6.5): the number alone, as over ebusd, and the entities
    follow it without a reload. Missing (an older bridge) or malformed, it changes nothing."""
    install(hass, by_boiler(bundled()))
    entry, bus, patches = await _mqtt(hass, "4.10.0", ["bc1", "ka", "em1", "fs1", "broadcast"],
                                      {"boilers_without_definitions": ["18"]})
    keys = ("ka/ErrorStatus", "fs1/ErrorCode", "fs1/ErrorStatus")
    try:
        hub = entry.runtime_data
        assert hub.boilers is None
        bus.emit("weishaupt/ka/state", {"ErrorStatus": 36})
        bus.emit("weishaupt/fs1/state", {"ErrorCode": 36, "ErrorStatus": 36})
        await hass.async_block_till_done()
        assert [_shown(hass, entry, key) for key in keys] == [None] * 3
        assert state_of(hass, entry, "ka/ErrorStatus/value").state == "36"
        info = json.loads(bus.retained["weishaupt/bridge/info"])
        del info["boilers_without_definitions"]
        for named, code in (([], "F36"), (["F8"], None), (None, "F36"), (["18", 7, None], None), ("18", "F36"),
                            ({"18": 1}, "F36"), (["76"], "F36"),
                            (["08"], None)):  # another boiler in the place of `bc1`, which the bridge still lists
            bus.emit("weishaupt/bridge/info", info | {"boilers_without_definitions": named})
            await hass.async_block_till_done()
            assert [_shown(hass, entry, key) for key in keys] == [code] * 3, named
        bus.emit("weishaupt/ka/state", {"ErrorStatus": 181})  # a WCM code, whatever the boiler
        await hass.async_block_till_done()
        assert _shown(hass, entry, "ka/ErrorStatus") == "181"
        bus.emit("weishaupt/bridge/info", info)
        bus.emit("weishaupt/ka/state", {"ErrorStatus": 36})
        await hass.async_block_till_done()
        assert hub.boilers == {"boiler"} and _shown(hass, entry, "ka/ErrorStatus") == "F36"
        assert entry.runtime_data is hub  # not reloaded
    finally:
        await _close(hass, entry, patches)
