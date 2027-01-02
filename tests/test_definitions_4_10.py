"""Definitions 4.10.0, with what 4.9.2 and 4.9.3 changed: the integration went from 4.9.1 to 4.10.0.

- P42 and P43 of the gas boiler WTC-A 03.15 are read. P42 is written by the bridge's own sequence only, from the panel
  (test_boiler_writes.py): it has no entity to set it.
- The hot-water switching differential of the room units 1 and 3 is written (4.9.3).
- Six more settings of room unit 2 are kept by room unit 1 (4.9.3)."""
from __future__ import annotations

from custom_components.weishaupt.model import INSTALL_LEVEL, Model
from defs471 import GB_KEYS
from defs31 import release_of

MIN, MAX = "ga315/PumpSpeedMin", "ga315/PumpSpeedMax"
SHARED = {"LegionellaStartTime", "SwitchOnAdvance", "DHWSetbackTemp", "DHWMaxTemp", "ReducedOperation", "DHWSwitchDiff"}


def test_a_setting_of_a_boiler_has_no_entity_to_set_it():
    model = Model.load()
    assert release_of(model.version) == "5.0.0"
    writable = {m.key for m in model.messages.values() if m.write is not None and m.write.risk == "boiler"}
    assert writable == {MIN, *GB_KEYS} and model.messages[MAX].write is None
    assert not {MIN, MAX, *GB_KEYS} & {d.message.key for d in model.setting_entities}
    entities = {e.message.key: e for e in model.value_entities if e.message.key in {MIN, MAX, *GB_KEYS}}
    assert set(entities) == {MIN, MAX, *GB_KEYS} and not any(e.enabled_default for e in entities.values())


def test_the_room_units():
    model = Model.load()
    settings = {d.message.key for d in model.setting_entities}
    for unit in ("fs1", "fs3"):
        message = model.messages[f"{unit}/DHWSwitchDiff"]
        assert message.write.level == INSTALL_LEVEL and message.key in settings
    shared = {m.name for m in model.messages.values() if m.circuit == "fs2" and m.shared_with == f"fs1/{m.name}"}
    assert SHARED <= shared
    assert not {f"fs2/{name}" for name in SHARED} & settings
