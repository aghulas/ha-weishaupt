"""Definitions 3.8 (3.8.0 bundled from 2.5.0), compatible with 3.7.0.

- The WRSol's solar pump speed, `wrsol/CollectorPumpSpeed` (%, read only), in both WRSol files.
- The oil automat WTC-OB has a warning and fault list of its own, `wtc-ob-faults` (scheme `wtc-ob`), on the `number`
  of its sixteen fault history entries: an oil code is labelled from it, never from the gas boilers' list (F30 is
  the flow sensor on the oil automat).

Nothing goes to a bus."""
from __future__ import annotations

from weishaupt_core import faults
from defs31 import release_of
from weishaupt_core.model import Model
from weishaupt_core.writes import write_specs


def test_the_bundled_release():
    model = Model.load()
    assert release_of(model.version) in ("3.8.0", "3.9.0", "4.0.0", "4.1.0", "4.2.0", "4.3.0", "4.4.0", "4.5.0", "4.6.0", "4.7.0", "4.7.1", "4.8.0", "4.9.0", "4.9.1", "4.10.1", "4.11.0", "4.12.0", "4.13.0", "5.0.0")  # 3.9.0 keeps what 3.8.0 added (test_definitions_3_9)


def test_the_oil_list():
    model = Model.load()
    listed = model.code_lists["wtc-ob-faults"]
    assert len(listed.entries) == 55
    numbers = {name for f in model.messages["ob/FaultHistoryEntry1"].fields for name in f.code_lists}
    assert numbers == {"wtc-ob-faults"}  # not the gas boilers' list


def test_an_oil_fault_is_labelled_from_the_oil_list():
    model = Model.load()
    more = {"ob/FaultHistoryEntry16": ("0", "30", "fault", "PostPurge", "0", "12"),
            "ob/FaultHistoryEntry15": ("0", "35", "warning", "PostPurge", "0", "12"),
            "ob/FaultHistoryPointer": ("0", "16")}

    def reading(key: str) -> tuple[str, ...] | None:  # every other entry empty (number 0), as the oil tests read it
        if key in more:
            return more[key]
        message = model.messages.get(key)
        if message is not None and message.family == "fault_history":
            return tuple("0" if not f.values else f.values[min(f.values, key=int)] for f in message.fields)
        return None
    entries = faults.history(model, reading, model.groups["ob/fault_history"], "ob/FaultHistoryPointer")
    labels = {e["code"]: e.get("label") for e in entries}
    assert labels["F30"]["en"] == "Flow sensor fault" and labels["F30"]["fr"] == "Défaut de la sonde de départ"
    assert labels["W35"]["en"] == "Hot-water draw-off sensor fault (B12)"


def test_the_solar_pump_speed():
    model = Model.load()
    message = model.messages["wrsol/CollectorPumpSpeed"]
    assert message.read and not message.writable and not message.renamed_from
    assert {c.file for c in model.devices["solar"].circuits} == {"15..wrsol.SW2522", "fc..wrsol.SW2422"}
    assert [d for d in model.value_entities if d.message.key == "wrsol/CollectorPumpSpeed"]
    specs, _, _ = write_specs(model, {})
    assert "wrsol/CollectorPumpSpeed" not in specs
