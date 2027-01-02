"""The field key `off` (definitions 3.9.0): the value a setting holds for "off", outside its range. The room units'
frost protection limit (`FrostProtectionLimitTemp`, -20 to 0 °C) reads +1.0 when the frost protection is off: shown
as off (no temperature, attribute `off: true`, "off" in the confirmation and the panel), never offered nor written.
Nothing here reaches a bus: the simulated ebusd and bridge keep what they would have sent."""
from __future__ import annotations

import pytest
from homeassistant.exceptions import ServiceValidationError

from custom_components.weishaupt.guard import WriteRefused
from custom_components.weishaupt.model import Model
from custom_components.weishaupt.writer import OFF_TEXT, ConfirmationPending, Writer
from ha_common import settled, state_of
from test_definitions_3_0 import _close, _mqtt
from test_ha_writes import log, number_id, sent, writing  # noqa: F401 (the fixture)

FROST = [f"{room}/FrostProtectionLimitTemp" for room in ("fs1", "fs2", "fs3")]
HOLIDAY = {f"{room}/{name}" for room in (f"fs{n}" for n in range(1, 9))  # from 4.8.0, off at 0: no date set
           for name in ("HolidayStartDay", "HolidayStartMonth", "HolidayEndDay", "HolidayEndMonth")}
HOLIDAY_FB = {key.replace("/", "/Fb") for key in HOLIDAY if key[:3] in ("fs1", "fs2")}  # of the remote control, hidden


def test_the_messages_with_a_value_for_off():
    model = Model.load()
    marked = sorted(m.key for m in model.messages.values() for f in m.fields if f.off is not None)
    changeover = {k for k in model.messages if k.endswith("SummerWinterChangeOverTemp")}  # from 4.7.0, off at -40.0
    assert set(marked) == set(FROST) | changeover | HOLIDAY | HOLIDAY_FB and len(changeover) == 18
    assert {model.messages[k].fields[0].off for k in changeover} == {-40.0}
    assert {model.messages[k].fields[0].off for k in HOLIDAY | HOLIDAY_FB} == {0.0}
    assert HOLIDAY_FB <= set(model.hypotheses)
    for key in FROST:
        fld = model.messages[key].fields[0]
        assert (fld.minimum, fld.maximum, fld.step, fld.off) == (-20.0, 0.0, 0.5, 1.0)
        assert fld.is_off(1.0) and fld.is_off(1) and not fld.is_off(0.0) and not fld.is_off(None)


def test_a_field_without_the_key_is_never_off():
    fld = Model.load().messages["fs1/RoomFrostProtectionTemp"].fields[0]
    assert fld.off is None and not fld.is_off(1.0)


async def test_off_read_through_ebusd(hass, fake, log, entity_registry_enabled_by_default):
    """fs1 reads 1.0 (off), fs2 -0.5: the number and the sensor of fs1 show no temperature and say off; those of fs2
    show the value."""
    fake.reads |= {"fs1/FrostProtectionLimitTemp": "1.0", "fs2/FrostProtectionLimitTemp": "-0.5"}
    entry, _ = await writing(hass, fake, log)
    await settled(hass, entry)
    number = hass.states.get(number_id(hass, entry, "fs1/FrostProtectionLimitTemp"))
    sensor = state_of(hass, entry, "fs1/FrostProtectionLimitTemp/value")
    assert number.state == "unknown" and number.attributes["off"] is True
    assert sensor.state == "unknown" and sensor.attributes["off"] is True and "no_sensor" not in sensor.attributes
    other = hass.states.get(number_id(hass, entry, "fs2/FrostProtectionLimitTemp"))
    assert other.state == "-0.5" and "off" not in other.attributes
    assert state_of(hass, entry, "fs2/FrostProtectionLimitTemp/value").state == "-0.5"
    assert (number.attributes["min"], number.attributes["max"]) == (-20.0, 0.0)  # 1.0 is not in the range offered


async def test_off_is_never_written(hass, fake, log):
    """1.0 is outside -20 to 0: refused before anything is sent, confirmed or not, from the entity too."""
    entry, writer = await writing(hass, fake, log)
    for confirmed in (True, False):
        with pytest.raises(WriteRefused) as err:
            await writer.async_write("fs1/FrostProtectionLimitTemp", 1.0, None, confirmed=confirmed)
        assert err.value.code == "out_of_bounds"
    with pytest.raises(ServiceValidationError):  # outside the entity's min and max
        await hass.services.async_call("number", "set_value", {
            "entity_id": number_id(hass, entry, "fs1/FrostProtectionLimitTemp"), "value": 1.0}, blocking=True)
    assert fake.writes == [] and sent(fake) == [] and writer.pending == {}


async def test_switching_on_again_from_off(hass, fake, log):
    """From off, a value of the range is written as any other (simulated; not tried on a bus from off): the
    confirmation names the current value "off", and the telegram written is that of -5.0."""
    fake.reads["fs1/FrostProtectionLimitTemp"] = "1.0"
    entry, writer = await writing(hass, fake, log)
    await settled(hass, entry)
    with pytest.raises(ConfirmationPending) as pending:
        await writer.async_request("fs1/FrostProtectionLimitTemp", -5.0, None, inline=True)
    assert pending.value.placeholders["current"] == "off"
    assert pending.value.placeholders["requested"] == "-5.0 °C"
    done = await writer.async_confirm(pending.value.pending_id, None)
    assert done["result"] == "ok" and len(fake.writes) == 1 and fake.writes[0][1] == "fs1"
    assert hass.states.get(number_id(hass, entry, "fs1/FrostProtectionLimitTemp")).state == "-5.0"


def test_the_off_text_of_each_language():
    model = Model.load()
    message = model.messages["fs1/FrostProtectionLimitTemp"]

    class Spec:  # what `_current` asks of a write spec
        @staticmethod
        def raw_of_values(values):
            return round(float(values[0]) * 10)

        @staticmethod
        def value_of(raw):
            return raw / 10

    assert {lang: Writer._current(Spec, ("1.0",), lang, message) for lang in OFF_TEXT} == {
        "en": "off", "fr": "arrêt", "de": "aus", "nl": "uit"}


async def test_the_panel_row_carries_off(hass, fake, log):
    from custom_components.weishaupt import panel
    entry, _ = await writing(hass, fake, log)
    rows = [r for d in panel.tree(hass, entry.runtime_data)["devices"] for r in d["rows"]]
    frost = next(r for r in rows if r["message"] == "fs1/FrostProtectionLimitTemp")
    assert frost["off"] == 1.0 and frost["writable"]["maximum"] == 0.0
    assert {r["message"] for r in rows if r["off"] is not None
            and not r["message"].endswith("/SummerWinterChangeOverTemp")} <= set(FROST) | HOLIDAY
    assert next(r for r in rows if r["message"] == "fs1/RoomFrostProtectionTemp")["off"] is None


async def test_off_read_and_refused_over_the_bridge(hass, entity_registry_enabled_by_default):
    """weishaupt2mqtt 0.4.7 (definitions 3.9.0) publishes the reading 1.0 as the number: shown as off. 1.0 is refused
    before anything is published."""
    entry, bus, patches = await _mqtt(hass, "3.9.0")
    try:
        writer = entry.runtime_data.writer
        writer.set_switch(True)
        bus.emit("weishaupt/fs1/state", {"FrostProtectionLimitTemp": 1.0})
        await hass.async_block_till_done()
        number = hass.states.get(number_id(hass, entry, "fs1/FrostProtectionLimitTemp"))
        assert number.state == "unknown" and number.attributes["off"] is True
        published = len(bus.published)
        with pytest.raises(WriteRefused) as err:
            await writer.async_write("fs1/FrostProtectionLimitTemp", 1.0, None, confirmed=True)
        assert err.value.code == "out_of_bounds"
        assert not [t for t, *_ in bus.published[published:] if t.endswith("/set")]
        bus.emit("weishaupt/fs1/state", {"FrostProtectionLimitTemp": -2.5})
        await hass.async_block_till_done()
        number = hass.states.get(number_id(hass, entry, "fs1/FrostProtectionLimitTemp"))
        assert number.state == "-2.5" and "off" not in number.attributes
    finally:
        await _close(hass, entry, patches)
