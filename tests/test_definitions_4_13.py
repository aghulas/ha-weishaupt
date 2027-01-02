"""Definitions 4.13.0: two readings of the WTC-A 12.00 are public, and three settings are named for a write trial."""
from __future__ import annotations

from custom_components.weishaupt import write_trial
from custom_components.weishaupt.model import Model


def test_two_readings_of_the_wtc_a_12_00_are_public():
    model = Model.load()
    for circuit in ("ga12", "ga12_2", "ga12_3", "ga12_4", "ga12_5"):
        for message in ("AutomatFlueGasTemp", "AutomatChangeoverValve"):
            assert f"{circuit}/{message}" in model.messages and f"{circuit}/{message}" not in model.hypotheses
        # a hypothesis until 5.0.0, which shows its hot-water bit
        assert f"{circuit}/AutomatDemandBits" in model.messages and f"{circuit}/AutomatDemandBits" not in model.hypotheses


def test_the_settings_named_for_a_write_trial():
    """Room units and heating modules only, by the steps the integration knows; the hot water setpoint is lowered only."""
    trials = {m.key: m.write.trial_step for m in Model.load().messages.values() if m.write is not None and m.write.trial_step}
    assert {key.split("/")[1] for key in trials} == {"RoomNormalTemp", "RoomSetbackTemp", "DHWSetpoint"}
    assert {key.split("/")[0][:2] for key in trials} == {"fs", "em"} and not any(key.startswith("em1/") for key in trials)
    assert all(step == write_trial.TRIALS[key.split("/")[1]][0] for key, step in trials.items()) and "fs3/RoomNormalTemp" in trials
