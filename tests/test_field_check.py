"""The panel's field check: one value read twice on request, with its bytes, through ebusd or through the bridge. Reads
only, administrators only, never beside an installation report."""
from __future__ import annotations

import json
from pathlib import Path
from unittest.mock import patch

import pytest

from custom_components.weishaupt import check_core, field_check, panel, report
from ha_common import make_entry, settled, setup

KEY = "ka/OutsideTemp"


@pytest.fixture(autouse=True)
def _short(monkeypatch):
    monkeypatch.setattr(field_check, "CHECK_PAUSE", 0.0)
    monkeypatch.setattr(report, "REPORT_GAP", 0.0)


def _row(hub, key: str = KEY) -> str:
    return f"{key}/{next(f.name for f in hub.model.messages[key].fields if f.shown)}"


async def _ask(client, number: int, entry, key: str) -> dict:
    await client.send_json({"id": number, "type": "weishaupt/panel/check", "entry_id": entry.entry_id, "key": key})
    return await client.receive_json()


async def test_a_value_is_read_twice_through_ebusd(hass, fake, hass_ws_client):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert panel.tree(hass, hub)["field_checks"] is True
    client = await hass_ws_client(hass)
    before = len(fake.reads_of())
    answer = await _ask(client, 1, entry, _row(hub))
    assert answer["success"], answer
    result = answer["result"]
    assert [r["raw"] for r in result["reads"]] == [hub.reading(KEY)[0]] * 2
    assert result["address"] == "15" and result["telegram"].startswith("155022") and result["device"]["software"]
    assert set(result["versions"]) == {"ebusd", "definitions", "integration"}
    assert [c for _, c in fake.reads_of()][before:] == ["read -f -c ka OutsideTemp"] * 2
    assert "127.0.0.1" not in json.dumps(result)
    assert hub.report_running is False


async def test_refusals(hass, fake, hass_ws_client):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    client = await hass_ws_client(hass)
    passive = next(m.key for m in hub.model.messages.values() if m.passive and m.key in hub.usable and any(f.shown for f in m.fields))
    before = len(fake.reads_of())
    for number, key in enumerate((_row(hub, passive), "ka/Nothing/x", "08502203d85010", f"{KEY}/other"), 1):
        assert (await _ask(client, number, entry, key))["error"]["code"] == "not_readable", key
    hub.report_running = True
    assert (await _ask(client, 9, entry, _row(hub)))["error"]["code"] == "busy"
    assert hub.report_running is True  # the report's own mark stays
    assert len(fake.reads_of()) == before


async def test_a_lost_ebusd_frees_the_place(hass, fake):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    with patch.object(hub.client, "info", side_effect=OSError("gone")), pytest.raises(field_check.CheckRefused) as err:
        await field_check.async_check(hass, hub, _row(hub))
    assert err.value.code == "no_answer" and hub.report_running is False


async def test_commands_are_for_administrators(hass, fake, hass_ws_client, hass_read_only_access_token):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    client = await hass_ws_client(hass, hass_read_only_access_token)
    assert (await _ask(client, 1, entry, _row(entry.runtime_data)))["error"]["code"] == "unauthorized"


async def test_through_the_bridge(hass):
    """Only a bridge that announces `field_checks` is asked; it gets the name of the message, nothing else."""
    from test_mqtt import _bridge_info, _FakeMqttBus, _setup_mqtt_entry

    bus = _FakeMqttBus()
    entry = await _setup_mqtt_entry(hass, bus)
    hub = entry.runtime_data
    assert panel.tree(hass, hub)["field_checks"] is False
    with pytest.raises(field_check.CheckRefused) as err:
        await field_check.async_check(hass, hub, _row(hub))
    assert err.value.code == "bridge_too_old"

    bus.emit("weishaupt/bridge/info", _bridge_info() | {"field_checks": True})
    await hass.async_block_till_done()
    assert panel.tree(hass, hub)["field_checks"] is True
    read = {"at": "t", "decoded": "7.5", "answer": "024b00", "error": None}
    answers = [
        {"status": "ok", "check": {"versions": {"bridge": "2027.1.0", "addon": None}, "entries": [
            {"key": KEY, "address": "15", "device": None, "telegram": "15502203cc1200", "error": None, "reads": [read, read]}]}},
        {"status": "refused", "reason": "report_running"},
        {"status": "error", "reason": "check_failed"},
        {"status": "ok", "check": {"entries": [{"key": KEY, "error": "ebusd lists no read of this message", "reads": []}]}},
    ]

    async def publish(hass_, topic, payload, qos=0, retain=False):
        sent = json.loads(payload)
        assert topic == "weishaupt/bridge/config/set" and not retain
        assert set(sent) == {"check", "correlation_id"} and sent["check"] == [KEY]
        hass_.loop.call_soon(bus.emit, "weishaupt/bridge/result", {"correlation_id": sent["correlation_id"], **answers.pop(0)})

    with patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_publish", side_effect=publish):
        result = await field_check.async_check(hass, hub, _row(hub))
        assert [(r["raw"], r["answer"]) for r in result["reads"]] == [("7.5", "024b00")] * 2
        assert set(result["versions"]) == {"bridge", "integration"}
        for code in ("busy", "no_answer", "not_readable"):
            with pytest.raises(field_check.CheckRefused) as err:
                await field_check.async_check(hass, hub, _row(hub))
            assert err.value.code == code
    assert await hass.config_entries.async_unload(entry.entry_id)


BRIDGE = Path(__file__).resolve().parents[2]


@pytest.mark.parametrize("folder", ["weishaupt2mqtt", "bridge"])
def test_the_bridge_reads_with_the_same_file(folder):
    copy = BRIDGE / folder / "src" / "weishaupt2mqtt" / "check_core.py"
    if not copy.is_file():
        pytest.skip("no checkout of weishaupt2mqtt with check_core.py beside this one")
    assert copy.read_text(encoding="utf-8") == Path(check_core.__file__).read_text(encoding="utf-8")
