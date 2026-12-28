"""A temperature sensor that is not fitted: the device sends a fixed value (−40.0 °C on a boiler). When the metadata
in use marks the field `absent` with that value (definitions 0.5.12 and later), the entity reads unknown, with the
attribute `no_sensor`; any other value, however close, is shown. Without a marker nothing changes. A field marked
`absent_below` (definitions 3.0.2 and later) reads the same for any value strictly below it."""
from __future__ import annotations

import copy
import hashlib
import json
from pathlib import Path

from homeassistant.const import STATE_UNKNOWN

from custom_components.weishaupt.model import METADATA_FILE
from ha_common import make_entry, settled, setup, state_of


def _metadata_beside(hass, unmarked: tuple[str, ...] | None) -> None:
    """The shipped metadata (whose boiler temperatures carry `absent` -40.0) as a newer release beside the
    configuration, without the marker on the messages `unmarked` (None: on none at all)."""
    data = copy.deepcopy(json.loads(METADATA_FILE.read_text()))
    data["definitions"]["version"] = "4.10.1"
    for key, message in data["messages"].items():
        if unmarked is None or key in unmarked:
            for fld in message["fields"]:
                fld.pop("absent", None)
    folder = Path(hass.config.path("weishaupt"))
    folder.mkdir(exist_ok=True)
    text = json.dumps(data).encode()
    (folder / "weishaupt-metadata-4.10.1.json").write_bytes(text)
    (folder / "sha256sums-4.10.1.txt").write_text(f"{hashlib.sha256(text).hexdigest()}  weishaupt-metadata-4.10.1.json\n")


async def test_absent_marker_reads_unknown_only_for_the_exact_value(hass, fake, entity_registry_enabled_by_default):
    _metadata_beside(hass, unmarked=("bc2/DHWTemp",))
    fake.reads["bc1/DHWTemp"] = "-40.0"                 # marked, equal: no sensor
    fake.reads["bc1/HydraulicSeparatorTemp"] = "-39.5"  # marked, near: a real (cold) value
    fake.reads["bc2/DHWTemp"] = "-40.0"                 # not marked: shown as read
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    assert entry.runtime_data.model.version == "4.10.1"
    absent = state_of(hass, entry, "bc1/DHWTemp/value")
    assert absent.state == STATE_UNKNOWN and absent.attributes["no_sensor"] is True
    near = state_of(hass, entry, "bc1/HydraulicSeparatorTemp/value")
    assert float(near.state) == -39.5 and "no_sensor" not in near.attributes
    unmarked = state_of(hass, entry, "bc2/DHWTemp/value")
    assert float(unmarked.state) == -40.0 and "no_sensor" not in unmarked.attributes
    # the sensor is fitted again (or the marker was wrong): the value shows, the attribute goes
    hub = entry.runtime_data
    hub.store("bc1/DHWTemp", ("48.5",))
    await hass.async_block_till_done()
    fitted = state_of(hass, entry, "bc1/DHWTemp/value")
    assert float(fitted.state) == 48.5 and "no_sensor" not in fitted.attributes


async def test_without_markers_nothing_changes(hass, fake, entity_registry_enabled_by_default):
    """A metadata without markers (definitions before 0.5.12): −40.0 is shown as read, as before."""
    _metadata_beside(hass, unmarked=None)
    fake.reads["bc1/DHWTemp"] = "-40.0"
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    state = state_of(hass, entry, "bc1/DHWTemp/value")
    assert float(state.state) == -40.0 and "no_sensor" not in state.attributes


def _room_values(message, text: str) -> tuple[str, ...]:
    values = ["0"] * len(message.fields)
    values[next(f.index for f in message.fields if f.name == "roomtemp")] = text
    return tuple(values)


# value read -> shown (None: unknown with `no_sensor`). The threshold of `HcMode` `roomtemp` is -50.0 (3.0.2):
# strictly below it, nothing was sent; equal to it, a reading
ROOM_CASES = (("-99.3", None), ("-99.9", None), ("-100.000", None), ("-50.1", None), ("-50.0", -50.0),
              ("-49.5", -49.5), ("23.301", 23.301))


async def test_a_room_unit_sending_no_room_temperature(hass, fake, entity_registry_enabled_by_default):
    """A heating module's room temperature from its room unit (`HcMode` `roomtemp`) reads about -100 when the room unit
    sends none, not always -100.0 exactly: the metadata marks the field `absent_below` -50.0 (definitions 3.0.2), and
    any value strictly below it reads unknown with `no_sensor`, in the entity and in the panel, as a value equal to
    `absent` does; a value at the threshold or above is shown."""
    from custom_components.weishaupt import panel
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    for key in ("em1/HcMode", "em2/HcMode", "em3/HcMode"):
        fields = {f.name: f for f in hub.model.messages[key].fields}
        assert fields["roomtemp"].absent_below == -50.0, key
        assert fields["outsidetemp"].absent_below is None  # its -100.0 is marked exactly, by `absent`
    message = hub.model.messages["em1/HcMode"]
    for text, shown in ROOM_CASES:
        hub.store("em1/HcMode", _room_values(message, text))
        await hass.async_block_till_done()
        state = state_of(hass, entry, "em1/HcMode/roomtemp")
        if shown is None:
            assert state.state == STATE_UNKNOWN and state.attributes["no_sensor"] is True, text
        else:
            assert float(state.state) == shown and "no_sensor" not in state.attributes, text
    tree = panel.tree(hass, hub)
    rows = {r["key"]: r for d in tree["devices"] for r in d["rows"]}
    assert rows["em1/HcMode/roomtemp"]["absent_below"] == -50.0
    assert rows["em1/HcMode/outsidetemp"]["absent_below"] is None
    await hass.config_entries.async_unload(entry.entry_id)


async def test_without_absent_below_the_value_is_shown(hass, fake, entity_registry_enabled_by_default):
    """A metadata without `absent_below` (definitions before 3.0.2; here a newer release that drops it): no threshold
    of the integration's own, only an exact `absent` applies, so -99.3 is shown as read."""
    from custom_components.weishaupt import panel
    data = copy.deepcopy(json.loads(METADATA_FILE.read_text()))
    data["definitions"]["version"] = "4.10.1"
    for message in data["messages"].values():
        for fld in message["fields"]:
            fld.pop("absent_below", None)
    folder = Path(hass.config.path("weishaupt"))
    folder.mkdir(exist_ok=True)
    text = json.dumps(data).encode()
    (folder / "weishaupt-metadata-4.10.1.json").write_bytes(text)
    (folder / "sha256sums-4.10.1.txt").write_text(f"{hashlib.sha256(text).hexdigest()}  weishaupt-metadata-4.10.1.json\n")
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert hub.model.version == "4.10.1"
    message = hub.model.messages["em1/HcMode"]
    assert next(f for f in message.fields if f.name == "roomtemp").absent_below is None
    hub.store("em1/HcMode", _room_values(message, "-99.3"))
    await hass.async_block_till_done()
    state = state_of(hass, entry, "em1/HcMode/roomtemp")
    assert float(state.state) == -99.3 and "no_sensor" not in state.attributes
    rows = {r["key"]: r for d in panel.tree(hass, hub)["devices"] for r in d["rows"]}
    assert rows["em1/HcMode/roomtemp"]["absent_below"] is None
    await hass.config_entries.async_unload(entry.entry_id)


async def test_absent_below_through_the_bridge(hass, entity_registry_enabled_by_default):
    """MQTT mode: a bridge that publishes the number (weishaupt2mqtt 0.2.0) gets the same reading as ebusd mode, and
    so does a bridge that publishes null below the threshold."""
    from homeassistant.helpers import entity_registry as er
    from test_mqtt import _FakeMqttBus, _bridge_info, _mqtt
    from custom_components.weishaupt.const import CONF_BASE_TOPIC, CONF_TRANSPORT, DOMAIN, TRANSPORT_MQTT
    from pytest_homeassistant_custom_component.common import MockConfigEntry
    bus = _FakeMqttBus()
    bus.retained["weishaupt/bridge/state"] = "online"
    bus.retained["weishaupt/bridge/info"] = json.dumps(_bridge_info(["em1"]) | {"definitions_version": "3.0.2"})
    entry = MockConfigEntry(domain=DOMAIN, title="Weishaupt", unique_id="mqtt:weishaupt", version=2, minor_version=3,
                            data={CONF_TRANSPORT: TRANSPORT_MQTT, CONF_BASE_TOPIC: "weishaupt"})
    entry.add_to_hass(hass)
    with _mqtt(bus):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        hub = entry.runtime_data
        entity_id = er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_em1/HcMode/roomtemp")
        assert entity_id is not None
        names = [f.name for f in hub.model.messages["em1/HcMode"].fields]
        for text, shown in ROOM_CASES:
            bus.emit("weishaupt/em1/state", {"HcMode": {name: 0 for name in names} | {"roomtemp": float(text)}})
            await hass.async_block_till_done()
            state = hass.states.get(entity_id)
            if shown is None:
                assert state.state == STATE_UNKNOWN and state.attributes["no_sensor"] is True, text
            else:
                assert float(state.state) == shown and "no_sensor" not in state.attributes, text
        # a bridge that publishes null for a value the device did not send (below `absent_below`, as for `absent`):
        # none sent too; null on a field with neither key stays ebusd's "-", unknown without the attribute
        bus.emit("weishaupt/em1/state", {"HcMode": {name: 0 for name in names} | {"roomtemp": None, "pump": None}})
        await hass.async_block_till_done()
        state = hass.states.get(entity_id)
        assert state.state == STATE_UNKNOWN and state.attributes["no_sensor"] is True
        values = hub.reading("em1/HcMode")
        assert values[names.index("pump")] == "-"
        assert await hass.config_entries.async_unload(entry.entry_id)
