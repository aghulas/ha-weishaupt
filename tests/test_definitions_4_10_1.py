"""Definitions 4.10.1: four more readings say which number stands for a missing sensor. Only the metadata changed, the
files ebusd loads are those of 4.10.0.

- `RoomTemp` and `OutsideTemp` of the room units: -100.0. `DHWTemp` of the oil boiler: -40.0.
- `dhwtemp` in the fault history of the oil boiler: -60, -50 and -40. The history did not look at such a marker before."""
from __future__ import annotations

from homeassistant.const import STATE_UNKNOWN
import pytest

from custom_components.weishaupt import faults, panel
from custom_components.weishaupt.model import Model
from custom_components.weishaupt.panel_faults import _fault_entry
from ha_common import make_entry, settled, setup, state_of

HISTORY = "ob/fault_history"


def test_what_the_metadata_marks():
    messages = Model.load().messages
    for n in range(1, 9):
        for name in ("RoomTemp", "OutsideTemp"):
            assert [f.absent for f in messages[f"fs{n}/{name}"].fields if f.shown] == [-100.0], (n, name)
    assert [f.absent for f in messages["ob/DHWTemp"].fields if f.shown] == [-40.0]
    assert [f.absent for f in messages["ob/OutsideTemp"].fields if f.shown] == [None]  # never seen without its sensor
    for n in range(1, 17):
        assert messages[f"ob/FaultHistoryEntry{n}Values"].field("dhwtemp").absent_below == -39.0


@pytest.mark.parametrize(("text", "shown"), [("-60", None), ("-50", None), ("-40", None), ("-39", -39), ("0", 0),
                                             ("63", 63), ("-", None)])
def test_fault_history_of_an_oil_boiler_without_a_hot_water_sensor(text, shown):
    model = Model.load()
    group = model.groups[HISTORY]

    def reading(key: str) -> tuple[str, ...] | None:
        message = model.messages[key]
        values = {f.name: "0" if not f.values else next(iter(f.values.values())) for f in message.fields}
        if key == "ob/FaultHistoryEntry1":
            values |= {"number": "23", "kind": "fault"}
        if key == "ob/FaultHistoryEntry1Values":
            values |= {"dhwtemp": text, "supplytemp": "-60"}
        out = [""] * (max(f.index for f in message.fields) + 1)
        for f in message.fields:
            out[f.index] = values[f.name]
        return tuple(out)

    (entry,) = faults.history(model, reading, group, None)
    assert entry["code"] == "F23" and entry["dhwtemp"] == shown
    assert entry["supplytemp"] == -60  # not marked: shown as read
    fields = {f.name: f for key in ("ob/FaultHistoryEntry1", "ob/FaultHistoryEntry1Values")
              for f in model.messages[key].fields}
    label = fields["dhwtemp"].label
    (value,) = [v["value"] for v in _fault_entry(entry, fields, {})["values"] if v["label"] == label]
    assert value == (None if shown is None else str(shown))  # the panel writes "-" for None


async def test_a_room_unit_without_sensors(hass, fake, entity_registry_enabled_by_default):
    fake.reads["fs1/RoomTemp"] = "-100.0"
    fake.reads["fs1/OutsideTemp"] = "-100.0"
    fake.reads["fs2/RoomTemp"] = "-12.5"  # a real, cold value
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    for name in ("RoomTemp", "OutsideTemp"):
        state = state_of(hass, entry, f"fs1/{name}/value")
        assert state.state == STATE_UNKNOWN and state.attributes["no_sensor"] is True, name
    cold = state_of(hass, entry, "fs2/RoomTemp/value")
    assert float(cold.state) == -12.5 and "no_sensor" not in cold.attributes
    rows = {r["key"]: r for d in panel.tree(hass, entry.runtime_data)["devices"] for r in d["rows"]}
    assert rows["fs1/RoomTemp/value"]["absent"] == -100.0
