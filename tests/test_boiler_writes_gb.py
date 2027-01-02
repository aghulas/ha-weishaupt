"""The settings of a boiler WTC-GB, as the release carries them: an answer starts with a byte of its own, never shown, before the
value. Simulated, nothing goes to a bus."""
from __future__ import annotations

import asyncio
import json
from pathlib import Path

import pytest

from custom_components.weishaupt.boiler_writes import REFUSALS
from custom_components.weishaupt.guard import REASONS, WriteRefused
from custom_components.weishaupt.writes import in_order
from custom_components.weishaupt.model import Model, same_number, signed_values
from custom_components.weishaupt.panel import tree
from custom_components.weishaupt.writer import ConfirmationPending
from defs471 import GB_SETTINGS, GB_UNTRIED, bundled
from test_boiler_writes import ON
from test_definitions_3_0 import _close, _mqtt

# the value held and another one, in the words of the bridge, and the raw numbers the panel sends for a list
SETTINGS = {
    "SpecialLevelTemp": (60, 59), "OutsideTempCorrection": (-1, 1), "SupplyMinTemp": (8, 9), "SupplyMaxTemp": (80, 79),
    "SupplySwitchDiff": (4, 5), "PumpContinuous": ("off", "on"), "PumpRunOnHeating": (1, 2), "PumpRunOnDHW": (3, 4),
    "PumpControlMode": ("PlateHeatExchanger", "BurnerRating"), "PumpLoadMin": (50, 51), "PumpLoadMax": (100, 99),
    "PumpLoadDHW": (100, 99), "FlowReturnDiffTemp": (20, 21), "PumpControlInterval": ("4", "6"), "DHWBoostTemp": (10, 11),
    "DHWSwitchDiff": ("-5", "-4"), "ServiceInterval": (4000, 4100),
    "BurnerBlockingTime": (0, 5), "PumpControlDiff": (2, 3), "FunctionMFA2": ("FeedPump", "HeatingPump"),
    "FunctionVA1": ("HeatingPumpByRoomUnit", "FeedPump"), "FunctionH1": ("HeatingReducedNormal", "HeatingRelease"),
    "FunctionH2": ("DHWRelease", "BurnerLock"), "FunctionMFA1": ("FeedPump", "FaultSignal"),
    "FrostProtectionTemp": ("5", "4"), "LoadMin": (23, 24), "LoadMaxHeating": (100, 99), "LoadMaxDHW": (100, 99),
    "LoadHeatingDelay": (23, 24), "PumpLoadPrePurge": (50, 51)}


def _offer(message: dict) -> dict:
    fld = next(f for f in message["fields"] if f["name"] != "firstbyte")
    if fld.get("values"):
        return {"values": list(fld["values"].values())}
    return {key: message["write"][key] for key in ("min", "max", "step")}


def _of_the_release() -> dict[str, dict]:
    return {key: m for key, m in bundled()["messages"].items()
            if m["circuit"] == "bc2" and (m.get("write") or {}).get("risk") == "boiler"}


def test_the_release_has_these_settings():
    assert set(SETTINGS) == GB_SETTINGS
    assert set(_of_the_release()) == {f"bc2/{name}" for name in SETTINGS}


@pytest.mark.parametrize("name", SETTINGS)
async def test_the_value_held_is_the_one_sent_as_expected(hass, name):
    held, wanted = SETTINGS[name]
    key, message = f"bc2/{name}", _of_the_release()[f"bc2/{name}"]
    entry, bus, patches = await _mqtt(hass, bundled()["definitions"]["version"], ["bc2", "broadcast"], {"writes": ON})
    try:
        bus.emit("weishaupt/bridge/metadata",
                 {"schema": 1, "messages": {key: {"mqtt_level": "readonly", "boiler_write": _offer(message)}}})
        bus.emit("weishaupt/bc2/state", {name: held})
        hub = entry.runtime_data
        hub.writer.set_switch(True)
        await hass.async_block_till_done()
        bus.published.clear()
        (row,) = [r for d in tree(hass, hub)["devices"] for r in d["rows"] if r["message"] == key]
        assert row["writable"]["offered"]
        options = {str(o["name"]): o["raw"] for o in row["writable"]["options"] or []}
        with pytest.raises(ConfirmationPending) as asked:
            await hub.writer.async_request(key, options.get(str(wanted), wanted), "user", inline=True, language="en")
        told = asked.value.placeholders
        if not options:
            assert told["current"].split()[0] == str(held)
        assert ("never tried" if name in GB_UNTRIED else "one real boiler") in told["note"] and "one owner" not in told["note"].lower()
        assert ("does not show this setting" in told["note"]) == (name in ("LoadHeatingDelay", "PumpLoadPrePurge"))
        task = asyncio.create_task(hub.writer.async_confirm(asked.value.pending_id, "user"))
        for _ in range(100):
            await asyncio.sleep(0)
            if found := [p for t, p, *_ in bus.published if t == "weishaupt/bc2/boiler/set"]:
                break
        command = json.loads(found[0])
        assert (command["setting"], command["expected"], command["value"]) == (name, held, wanted)
        bus.emit("weishaupt/bc2/result", {"correlation_id": command["correlation_id"], "status": "ok", "before": held, "after": wanted})
        assert (await task)["result"] == "ok"
        # the value is known before the bridge's state says it: put back at once, it is the one expected
        with pytest.raises(ConfirmationPending) as back:
            await hub.writer.async_request(key, options.get(str(held), held), "user", inline=True, language="en")
        assert back.value.placeholders["current"] == told["requested"] and back.value.placeholders["requested"] == told["current"]
    finally:
        await _close(hass, entry, patches)


def test_p41_read_as_a_whole_byte_by_the_definitions_before():
    """`InstallerParameters3` of 4.x read the byte of P41 whole: the message is the same one, without the bit 7 of the byte."""
    message = Model.load().messages["bc1/InstallerParameters3"]
    index = [f.name for f in message.fields].index("pumprunonheating")
    assert same_number("UCH", message.fields[index].type) and not same_number("UCH", "BI0:4")
    for read, shown in (("5", "5"), ("127", "127"), ("133", "5"), ("-", "-")):
        values = tuple(read if i == index else "0" for i in range(len(message.fields)))
        assert signed_values(message, values)[index] == shown


async def test_a_range_left_by_the_other_settings_is_told_as_one(hass):
    key = "bc2/SupplyMaxTemp"
    entry, bus, patches = await _mqtt(hass, bundled()["definitions"]["version"], ["bc2", "broadcast"], {"writes": ON})
    try:
        bus.emit("weishaupt/bridge/metadata", {"schema": 1, "messages": {
            key: {"mqtt_level": "readonly", "boiler_write": _offer(_of_the_release()[key])}}})
        bus.emit("weishaupt/bc2/state", {"SupplyMaxTemp": 80})
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        await hass.async_block_till_done()
        with pytest.raises(ConfirmationPending) as asked:
            await writer.async_request(key, 84, "user", inline=True, language="en")
        bus.published.clear()
        task = asyncio.create_task(writer.async_confirm(asked.value.pending_id, "user"))
        found: list[dict] = []
        for _ in range(100):
            await asyncio.sleep(0)
            if found := [json.loads(p) for t, p, *_ in bus.published if t == "weishaupt/bc2/boiler/set"]:
                break
        bus.emit("weishaupt/bc2/result", {"correlation_id": found[0]["correlation_id"], "status": "refused", "reason": "linked_bound",
                                          "detail": "84 violates linked bound [9.0, 81]"})
        with pytest.raises(WriteRefused) as refused:
            await task
        assert refused.value.code == "out_of_bounds"
        assert refused.value.placeholders == {"value": "84", "minimum": "9", "maximum": "81"}
    finally:
        await _close(hass, entry, patches)


def test_every_refusal_of_the_bridge_has_its_text():
    """A reason without a text is an error of the integration in place of the refusal."""
    assert set(REASONS) >= REFUSALS
    folder = Path(__file__).parents[1] / "custom_components/weishaupt/translations"
    for language in ("en", "fr", "de", "nl"):
        told = json.loads((folder / f"{language}.json").read_text())["exceptions"]
        assert not REFUSALS - set(told), language
        for code in REFUSALS:
            told[code]["message"].format(setting="x", reason="y", current="z")
    assert "damper" in str(WriteRefused("boiler_damper", setting="bc1/FunctionH1"))


def test_a_list_of_numbers_is_offered_by_value():
    """P23 is stored plus 4 in five bits: -10 is 26, after 10, which is 14. A list of words keeps the order of the device."""
    messages = bundled()["messages"]
    frost, output = ({int(raw): told for raw, told in next(f for f in messages[f"bc2/{name}"]["fields"] if f.get("values"))["values"].items()}
                     for name in ("FrostProtectionTemp", "FunctionMFA2"))
    assert [name for _, name in in_order(frost)] == [str(n) for n in range(-10, 11)]
    assert [raw for raw, _ in in_order(output)] == sorted(output)
