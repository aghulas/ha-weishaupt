"""Nothing is ever written to a boiler, whatever the metadata says: with an ebusd that computes the run-time checksum, with a
stock one and its option on, and through the bridge's ordinary topics. The releases have writable settings of a boiler (4.10.0: P42 of
the WTC-A 03.15; 5.0.0: 30 of the WTC-GB): only the bridge's own sequence writes it (test_boiler_writes.py), nothing here does. For the other cases the metadata calls room unit 1, which has settings and weekly programs, a boiler. Simulated, nothing goes to a bus."""
from __future__ import annotations

import copy
import dataclasses

import pytest
from homeassistant.helpers import entity_registry as er

from custom_components.weishaupt.const import BOILER_ADDRESSES, DOMAIN
from custom_components.weishaupt.ebusd import parse_definitions
from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.model import Model
from custom_components.weishaupt.mqtt_bridge import _mqtt_program_specs, _mqtt_write_specs
from custom_components.weishaupt.panel import tree
from custom_components.weishaupt.programs import program_specs
from custom_components.weishaupt.writer import ConfirmationPending
from custom_components.weishaupt.writes import BOILER_REASON, boiler_addresses, write_specs
from defs471 import GB_KEYS, bundled, install
from ha_common import make_entry, setup
from test_definitions_3_0 import _close, _mqtt
from test_ha_writes import log, sent  # noqa: F401 (the fixture)

SETTING, REGULATION, PROGRAM = "fs1/RoomNormalTemp", "fs1/GradientCurve", "fs1/heating1"
CIRCUITS = ["bc1", "ka", "em2", "fs1", "broadcast"]
WAYS = ["present", "absent", "bridge"]


def _room_unit_1_is_a_boiler() -> dict:
    data = copy.deepcopy(bundled())
    data["devices"]["room1"]["type"] = "gas_boiler_a_early"
    return data


async def _writer(hass, fake, log, way: str):
    """An entry with writes on, and how to end it."""
    if way == "bridge":
        entry, bus, patches = await _mqtt(hass, bundled()["definitions"]["version"], CIRCUITS)
        entry.runtime_data.writer.set_switch(True)
        await hass.async_block_till_done()
        bus.published.clear()

        async def close() -> None:
            await _close(hass, entry, patches)
        return entry, lambda: [t for t, *_ in bus.published if not t.startswith("weishaupt/bridge/")], close
    fake.runtime_checksum = way == "present"
    entry = make_entry(hass, fake, writes_enabled=True, allow_stock_writes=way == "absent", telegram_db=log)
    await setup(hass, entry)
    entry.runtime_data.writer.set_switch(True)
    fake.commands.clear()

    async def nothing() -> None:
        return None
    return entry, lambda: [*sent(fake), *fake.writes], nothing


async def _refused(writer, key: str, program: str) -> None:
    for ask in (writer.async_request(key, 21.0, None), writer.async_request(key, 21.0, None, inline=True),
                writer.async_write(key, 21.0, None, confirmed=True),
                writer.async_set_program(program, {1: "06:00-22:00"}, None),
                writer.async_write_day(program, 1, "06:00-22:00", None)):
        with pytest.raises(WriteRefused) as refused:
            await ask
        assert refused.value.code == "boiler_never_written" and "boiler" in str(refused.value)
    assert writer.pending == {}


@pytest.mark.parametrize("way", WAYS)
async def test_a_boiler_is_offered_no_write(hass, fake, log, way):
    """No setting and no program of it is offered; the rest is."""
    install(hass, _room_unit_1_is_a_boiler())
    entry, out, close = await _writer(hass, fake, log, way)
    try:
        hub = entry.runtime_data
        writer = hub.writer
        assert "35" in writer.boiler_addresses and hub.model.messages[SETTING].writable
        for offered in (writer.specs, writer.programs, writer.slot_specs):
            assert not [key for key in offered if key.startswith("fs1/")]
        assert "em2/RoomNormalTemp" in writer.specs
        assert writer.not_writable[SETTING] == writer.not_writable[REGULATION] == BOILER_REASON
        entities = er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
        assert not [e.entity_id for e in entities if e.domain in ("number", "select", "text", "time")
                    and e.unique_id.startswith(f"{entry.entry_id}_fs1/")]
        assert er.async_get(hass).async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_{SETTING}/value")
        (device,) = [d for d in tree(hass, hub)["devices"] if d["id"] == "room1"]
        rows = [row["writable"] for row in device["rows"] if row["writable"]]
        assert rows and {(row["offered"], row["why_not"]) for row in rows} == {(False, "boiler")}
        assert not any(program["writable"] for program in device["programs"])
        await _refused(writer, SETTING, PROGRAM)
        assert out() == []
    finally:
        await close()


@pytest.mark.parametrize("address", ["08", "F8"])
@pytest.mark.parametrize("way", WAYS)
async def test_a_write_addressed_to_a_boiler_is_refused(hass, fake, log, way, address):
    """Should a setting or a program of a boiler be offered all the same: refused, before anything is asked or sent."""
    entry, out, close = await _writer(hass, fake, log, way)
    try:
        writer = entry.runtime_data.writer
        for key in (SETTING, REGULATION):
            writer.specs[key] = dataclasses.replace(writer.specs[key], zz=address)
        for key in [k for day in writer.programs[PROGRAM].slots.values() for k in day]:
            writer.slot_specs[key] = dataclasses.replace(writer.slot_specs[key], zz=address)
        await _refused(writer, SETTING, PROGRAM)
        with pytest.raises(WriteRefused) as refused:
            await writer.async_request(REGULATION, writer.specs[REGULATION].minimum, None)
        assert refused.value.code == "boiler_never_written"
        assert out() == []
        # the same way writes to a controller
        with pytest.raises(ConfirmationPending):
            spec = writer.specs["em2/GradientCurve"]
            await writer.async_request("em2/GradientCurve", spec.minimum, None, inline=True)
    finally:
        await close()


@pytest.mark.parametrize("address", sorted(BOILER_ADDRESSES))
def test_no_spec_is_built_for_the_address_of_a_boiler(golden, address):
    """Also when the metadata has a device of another type there."""
    data = copy.deepcopy(bundled())
    for message in data["messages"].values():
        if message["circuit"] == "fs1":
            message["address"] = address.upper()
    data["devices"]["room1"]["circuits"][0]["address"] = address.upper()
    data["devices"] = {key: d for key, d in data["devices"].items() if "boiler" not in d["type"]}
    data["messages"] = {key: m for key, m in data["messages"].items() if m["device"] in data["devices"]}
    data["groups"] = [g for g in data["groups"] if g["device"] in data["devices"]]
    model = Model.from_dict(data)
    assert boiler_addresses(model) == BOILER_ADDRESSES
    loaded = {circuit: parse_definitions(text.replace(",35,5023,", f",{address},5023,"))
              for circuit, text in golden["write_definitions"].items()}
    specs, refused, _ = write_specs(model, loaded)
    programs, slots, refused_programs = program_specs(model, loaded)
    usable, circuits = set(model.messages), {"fs1", "em2", "fs3"}
    bridge, not_writable = _mqtt_write_specs(model, circuits, usable, 4, (4, 9, 0))
    bridge_programs, bridge_slots = _mqtt_program_specs(model, circuits, usable)
    for built in (specs, programs, slots, bridge, bridge_programs, bridge_slots):
        assert built and not [key for key in built if key.startswith("fs1/")]
    assert {r.key: r.reason for r in refused}[SETTING] == not_writable[SETTING] == BOILER_REASON
    assert f"{PROGRAM}: {BOILER_REASON}" in refused_programs


def test_the_settings_of_a_boiler_are_never_written_on_a_direct_connection():
    """P42 of the automat 03.15 and the 30 settings of the WTC-GB, all of the risk `boiler`: no spec is made of them."""
    model = Model.load()
    assert boiler_addresses(model) == BOILER_ADDRESSES
    written = {key: m.write.risk for key, m in model.messages.items() if m.write and m.address.lower() in BOILER_ADDRESSES}
    assert written == dict.fromkeys({"ga315/PumpSpeedMin", *GB_KEYS}, "boiler")
    key, message = "ga315/PumpSpeedMin", model.messages["ga315/PumpSpeedMin"]
    line = "w,ga315,PumpSpeedMin,,,03,5004,2a,value,m,UCH,,%,"
    specs, refused, _ = write_specs(model, {"ga315": parse_definitions(line)})
    assert specs == {} and f"{key}: {BOILER_REASON}" in {f"{r.key}: {r.reason}" for r in refused} and message.writable
    for circuit, address in (("bc1", "08"), ("bc2", "18")):
        names = sorted(key.split("/")[1] for key in GB_KEYS if key.startswith(circuit))
        lines = "\n".join(f"w,{circuit},{name},,,{address},5001,80021c,value,m,UCH,,," for name in names)
        specs, refused, _ = write_specs(model, {circuit: parse_definitions(lines)})
        assert len(names) == 30 and specs == {}
        assert {f"{circuit}/{name}: {BOILER_REASON}" for name in names} <= {f"{r.key}: {r.reason}" for r in refused}
