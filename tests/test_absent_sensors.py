"""A temperature sensor that is not fitted: the device sends a fixed value (−40.0 °C on a boiler). When the metadata
in use marks the field `absent` with that value (definitions 0.5.12 and later), the entity reads unknown, with the
attribute `no_sensor`; any other value, however close, is shown. Without a marker nothing changes."""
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
    data["definitions"]["version"] = "3.0.2"
    for key, message in data["messages"].items():
        if unmarked is None or key in unmarked:
            for fld in message["fields"]:
                fld.pop("absent", None)
    folder = Path(hass.config.path("weishaupt"))
    folder.mkdir(exist_ok=True)
    text = json.dumps(data).encode()
    (folder / "weishaupt-metadata-3.0.2.json").write_bytes(text)
    (folder / "sha256sums-3.0.2.txt").write_text(f"{hashlib.sha256(text).hexdigest()}  weishaupt-metadata-3.0.2.json\n")


async def test_absent_marker_reads_unknown_only_for_the_exact_value(hass, fake, entity_registry_enabled_by_default):
    _metadata_beside(hass, unmarked=("bc2/DHWTemp",))
    fake.reads["bc1/DHWTemp"] = "-40.0"                 # marked, equal: no sensor
    fake.reads["bc1/HydraulicSeparatorTemp"] = "-39.5"  # marked, near: a real (cold) value
    fake.reads["bc2/DHWTemp"] = "-40.0"                 # not marked: shown as read
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    assert entry.runtime_data.model.version == "3.0.2"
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


async def test_a_room_unit_sending_no_room_temperature(hass, fake, entity_registry_enabled_by_default):
    """A heating module's room temperature from its room unit (`HcMode` `roomtemp`) reads about -100 when the room unit
    sends none (definitions 3.0.1), not always -100.0 exactly: any value below -50 reads unknown with `no_sensor`, in
    the entity and in the panel; a cold but real value is shown."""
    from custom_components.weishaupt import panel
    from custom_components.weishaupt.model import none_sent_below
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    message = hub.model.messages["em1/HcMode"]
    fields = {f.name: f for f in message.fields}
    assert none_sent_below(message, fields["roomtemp"]) == -50.0
    assert none_sent_below(message, fields["outsidetemp"]) is None  # its -100.0 is marked exactly
    index = fields["roomtemp"].index
    for text, shown in (("-99.3", None), ("-100.000", None), ("-49.5", -49.5), ("23.301", 23.301)):
        values = ["0"] * len(message.fields)
        values[index] = text
        hub.store("em1/HcMode", tuple(values))
        await hass.async_block_till_done()
        state = state_of(hass, entry, "em1/HcMode/roomtemp")
        if shown is None:
            assert state.state == STATE_UNKNOWN and state.attributes["no_sensor"] is True, text
        else:
            assert float(state.state) == shown and "no_sensor" not in state.attributes, text
    tree = panel.tree(hass, hub)
    rows = [r for d in tree["devices"] for r in d["rows"] if r["key"] == "em1/HcMode/roomtemp"]
    assert rows and rows[0]["absent_below"] == -50.0
    await hass.config_entries.async_unload(entry.entry_id)
