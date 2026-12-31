"""Definitions 4.11.0: the solar controller WCM-SOL has a file of its own, and readings are added on three gas boilers."""
from __future__ import annotations

from pathlib import Path

from homeassistant.helpers import device_registry as dr

from custom_components.weishaupt.model import Model
from ha_common import make_entry, settled, setup

FAN = ("AutomatFlueGasTemp", "AutomatIonisation", "AutomatGasSignal", "AutomatSetpoints", "AutomatFanSpeed", "AutomatFanPWM",
       "AutomatPumpSignalRange", "AutomatPumpSignal", "AutomatIonisationSetpoint", "AutomatCycleLock")


def test_the_new_readings_are_public_and_read_only():
    model = Model.load()
    new = {f"bc{n}/OutsideSensorConfigured" for n in (1, 2)} | {f"ga216/{name}" for name in FAN} | {
        f"ga315{suffix}/Counters" for suffix in ("", "_2", "_3", "_4", "_5")} | {"wcmsol/Boiler1Status"}
    assert new <= set(model.messages) - set(model.hypotheses)
    assert not [key for key in new if model.messages[key].write]
    assert [f.name for f in model.messages["ga315/Counters"].fields if f.shown] == ["burnerhours", "burnerstarts"]


def test_the_solar_controllers_are_two_devices():
    devices = Model.load().devices
    assert devices["solar"].type == devices["solar-module"].type == "solar"
    assert [c.circuit for c in devices["solar-module"].circuits] == ["wcmsol"]


async def test_a_wcm_sol_is_not_named_wrsol(hass, fake):
    """The solar controller at 15 with its own file: ebusd lists the one message it receives."""
    line = 'address 15: slave #2, scanned "MF=Kromschroeder;ID=W;SW=4241;HW=5100", loaded "kromschroeder/15.w.wcmsol.SW4241.csv"'
    fake.info = "\n".join(line if old.startswith("address 15:") else old for old in fake.info.splitlines())
    fake.remove_address("50")
    fake.definitions["wcmsol"] = (Path(__file__).parent / "data" / "find-wcmsol-4.11.0.txt").read_text().strip()  # the line of the release, as `find -f` gives it
    fake.definitions["ka"] = fake.definitions["em1"] = "ERR: element not found"
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    assert "solar-module" in entry.runtime_data.devices and "manager" not in entry.runtime_data.devices
    found = {d.model for d in dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id) if d.model}
    assert "WCM-SOL" in found and "WRSol" not in found
