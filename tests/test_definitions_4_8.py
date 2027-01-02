"""Definitions 4.8.0. The settings with a range of the system manager, the heating modules and the room units are signed
too (`-` where the device holds no value): 4.7.1 and 4.8.0 read and write alike, whichever side is newer. A gas boiler
WTC-A of software 02.16 has a file and a device type of its own, without a list of its fault numbers. New readings of
the WTC-A come disabled. 0 in a holiday date means that none is set."""
from __future__ import annotations

import pytest
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.model import Model
from custom_components.weishaupt.panel import tree
from defs31 import gas_boiler_a_at_08, metadata_3_1, release_of
from defs471 import install, signed_keys
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_0 import _close, _mqtt
from test_definitions_4_11 import FAN
from test_ha_writes import log, number_id, sent, writing  # noqa: F401 (the fixture)

OTHERS = ("ga315_2", "ga315_3", "ga315_4", "ga315_5")
NEW = {"ga12/UserSettings", "ga216/UserSettings", "ga315/UserSettings",
       *(f"{c}/{n}" for c in ("ga315", *OTHERS)
         for n in ("AutomatFanSpeed", "AutomatPumpSignalRange", "AutomatPumpSignal")),
       *(f"{c}/AutomatLoad" for c in OTHERS)}
SETBACK, NORMAL, DAY = "fs1/SupplyMinTemp", "fs1/RoomNormalTemp", "fs1/HolidayStartDay"


def _ranged() -> set[str]:
    """The settings signed from 4.8.0: those with a range, and the holiday dates, whose read range went."""
    data, before = metadata_3_1(), signed_keys()  # signed since 4.7.1 already
    return {key for key, m in data["messages"].items()
            if data["devices"][m["device"]]["type"] in ("manager", "module", "room") and len(m["fields"]) == 1
            and m["fields"][0]["type"] == "SIN" and key not in before
            and (m["fields"][0].get("min") is not None or m["name"].startswith(("Holiday", "FbHoliday")))}


def _as_4_7(data: dict) -> dict:
    for key in _ranged():
        data["messages"][key]["fields"][0]["type"] = "UIN"
    return data


def _ebusd_4_7(fake) -> None:
    keys = _ranged()
    for table in (fake.definitions, fake.write_definitions):
        for circuit, text in table.items():
            table[circuit] = "\n".join(
                line.replace(",SIN,", ",UIN,") if f"{circuit}/{(line.split(',') + ['', '', ''])[2]}" in keys else line
                for line in text.splitlines())


def test_the_release():
    model, data = Model.load(), metadata_3_1()
    assert release_of(model.version) == "5.0.0" and model.commit == "67dbe223"
    assert NEW <= set(model.messages) and not NEW & set(model.hypotheses)
    assert not any(model.messages[key].writable for key in NEW)
    assert "ga315/AutomatLoad" in data["alternates"] and "ga315/AutomatLoad" not in model.messages
    assert {"fs1/DHWSetValue", "fs1/CirculationRequest"} <= set(data["alternates"])
    values = [e for e in model.value_entities if e.message.key in NEW]
    assert {e.message.key for e in values} == NEW and not any(e.enabled_default for e in values)
    # each has a name of its own in the six languages of the definitions
    assert all(e.name.get(language) for e in values for language in ("en", "de", "fr", "nl", "pl", "it"))


async def test_a_wtc_a_0216(hass, fake):
    """Alone on the bus: its own file, no repair, its entities created disabled: the user settings, and ten
    readings from 4.11.0 (a hypothesis before)."""
    for address in ("15", "18", "35", "50", "51", "52", "75", "f5"):
        fake.remove_address(address)
    gas_boiler_a_at_08(fake, "ga216")
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert "gas-boiler-a-early" in hub.devices and "gas-boiler-a" not in hub.devices
    assert {key for key in hub.usable if key.startswith("ga")} == {"ga216/UserSettings"} | {
        f"ga216/{name}" for name in FAN}
    assert not hub.mismatches and not ir.async_get(hass).issues
    registry = er.async_get(hass)
    own = [e for e in er.async_entries_for_config_entry(registry, entry.entry_id) if "_ga216/" in e.unique_id]
    assert len(own) == 7 + 13 and all(e.disabled_by is er.RegistryEntryDisabler.INTEGRATION for e in own)


async def test_a_wtc_a_0216_with_a_manager(hass, fake):
    """The device has the model of the series; a fault number of the manager stays a number, as the boiler that caused it
    has no list."""
    gas_boiler_a_at_08(fake, "ga216")
    fake.remove_address("18")
    fake.reads["ka/ErrorStatus"] = "33"
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    (device,) = [d for d in dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
                 if d.identifiers == {("weishaupt", f"{entry.entry_id}_gas-boiler-a-early")}]
    assert device.model == "WTC-A" and device.name == "Gas boiler WTC-A"
    assert entry.runtime_data.boilers == {"gas_boiler_a_early"}
    state = state_of(hass, entry, "ka/ErrorStatus/value")
    assert state.state == "33" and not {"fault_code", "fault"} & set(state.attributes)


def test_no_fault_list_for_the_0216():
    """Its fault numbers differ from those of the later WTC-A: the number stays a number."""
    data = metadata_3_1()
    assert "gas_boiler_a_early" not in {t for m in data["messages"].values() for f in m["fields"]
                                        for t in f.get("boiler_code_lists", {})}
    model = Model.from_dict(data)
    assert not [f for m in model.messages.values() if m.circuit == "ga216" for f in m.fields if f.code_lists]


# ---- either release on either side ---------------------------------------------------------------------------------

@pytest.mark.parametrize("newer", ["definitions", "metadata"])
async def test_the_settings_with_a_range_whichever_side_is_newer(hass, fake, log, newer,
                                                                 entity_registry_enabled_by_default):
    assert len(_ranged()) > 80 and {NORMAL, SETBACK, DAY, "ka/BlockingTime"} <= _ranged()
    if newer == "definitions":
        install(hass, _as_4_7(metadata_3_1()))
    else:
        _ebusd_4_7(fake)
    absent = "-" if newer == "definitions" else "3276.8"
    fake.reads[SETBACK] = absent
    fake.reads[NORMAL] = "20.0"
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert hub.mismatches == [] and not [i for i in ir.async_get(hass).issues if "definitions_mismatch" in i[1]]
    assert {NORMAL, SETBACK, DAY, "ka/BlockingTime"} <= set(writer.specs)
    assert hass.states.get(number_id(hass, entry, SETBACK)).state == "unknown"
    done = await writer.async_write(NORMAL, 20.5, None, confirmed=True)
    assert done["result"] == "ok" and fake.writes[-1][2].endswith("cd00")


@pytest.mark.parametrize("bridge", ["4.7.1", "4.8.0"])
async def test_the_settings_with_a_range_over_the_bridge(hass, bridge, entity_registry_enabled_by_default):
    entry, bus, patches = await _mqtt(hass, bridge)
    try:
        assert {NORMAL, SETBACK, DAY, "ka/BlockingTime"} <= set(entry.runtime_data.writer.specs)
        bus.emit("weishaupt/fs1/state", {"SupplyMinTemp": 3276.8 if bridge == "4.7.1" else None})
        await hass.async_block_till_done()
        assert hass.states.get(number_id(hass, entry, SETBACK)).state == "unknown"
    finally:
        await _close(hass, entry, patches)


# ---- no holiday date set ---------------------------------------------------------------------------------------------

async def test_a_holiday_date_that_is_not_set_is_off(hass, fake, log, entity_registry_enabled_by_default):
    fake.reads |= {DAY: "0", "fs1/HolidayStartMonth": "0", "fs1/HolidayEndDay": "24"}
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    for key in (DAY, "fs1/HolidayStartMonth"):
        number = hass.states.get(number_id(hass, entry, key))
        assert number.state == "unknown" and number.attributes["off"] is True and number.attributes["min"] == 1
        assert state_of(hass, entry, f"{key}/value").state == "unknown"
        with pytest.raises(WriteRefused) as refused:
            await writer.async_write(key, 0, None, confirmed=True)
        assert refused.value.code == "out_of_bounds"
    assert fake.writes == [] and sent(fake) == []
    end = hass.states.get(number_id(hass, entry, "fs1/HolidayEndDay"))
    assert float(end.state) == 24 and "off" not in end.attributes
    row = next(r for d in tree(hass, entry.runtime_data)["devices"] for r in d["rows"] if r["message"] == DAY)
    assert row["off"] == 0.0


async def test_a_holiday_date_that_is_not_set_over_the_bridge(hass, entity_registry_enabled_by_default):
    entry, bus, patches = await _mqtt(hass, "4.8.0")
    try:
        bus.emit("weishaupt/fs1/state", {"HolidayStartDay": 0})
        await hass.async_block_till_done()
        number = hass.states.get(number_id(hass, entry, DAY))
        assert number.state == "unknown" and number.attributes["off"] is True
        published = len(bus.published)
        with pytest.raises(WriteRefused):
            await entry.runtime_data.writer.async_write(DAY, 0, None, confirmed=True)
        assert len(bus.published) == published
    finally:
        await _close(hass, entry, patches)
