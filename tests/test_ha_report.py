"""The installation report: read once on demand, raw and decoded side by side, redacted, offered as a download and a
link to a new issue. Against the simulated ebusd: with `hex` refused (ebusd without --enablehex) and accepted."""
from __future__ import annotations

import json
import time
from urllib.parse import parse_qs, urlparse

import pytest
from homeassistant.components import persistent_notification
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.setup import async_setup_component

from custom_components.weishaupt import report as report_module
from custom_components.weishaupt import report_core
from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.diagnostics import async_get_config_entry_diagnostics
from custom_components.weishaupt.report import ReportRefused, async_prepare_report
from custom_components.weishaupt.report_core import MAX_REQUESTS, REQUESTS
from ha_common import make_entry, setup

SITE_TITLE = "Boiler room of Somewhere School"


def _by(report, address, request_id):
    return next(r for r in report["raw"]["requests"] if r["address"] == address and r["id"] == request_id)


async def test_report_without_raw_reads(hass, fake, hass_admin_user):
    assert await async_setup_component(hass, "http", {})
    entry = make_entry(hass, fake)
    hass.config_entries.async_update_entry(entry, title=SITE_TITLE)
    await setup(hass, entry)
    hub = entry.runtime_data
    fake.commands.clear()
    report = await async_prepare_report(hass, entry)
    raw = report["raw"]
    assert raw["raw_reads"] == "disabled"
    assert raw["sent"] <= MAX_REQUESTS and raw["planned"] > raw["sent"] - 1
    # a request ebusd has a definition of: read through it, the bytes of that telegram from ebusd's cache
    decouple = _by(report, "15", "decouple_max")
    assert decouple["via"] == "definition" and decouple["definition"] == "ka/DeCoupleMaxTemp"
    assert decouple["decoded"] and decouple["sent"] == "15502203dde6fd" and decouple["answer"] == "00"
    # one without: `hex`, refused by this ebusd; tried once, then not again
    slot = _by(report, "08", "slot_p30")
    assert slot["via"] == "hex" and slot["answer"] is None and "--enablehex" in slot["error"]
    hexes = [c for _, c in fake.commands if c.startswith("hex ")]
    assert len(hexes) == 1
    # nothing but reads went out
    verbs = {c.split()[0] for _, c in fake.commands}
    assert verbs <= {"info", "find", "read", "hex"} and not fake.writes
    assert all(c.startswith(("read -f -c ", "read -m ")) for _, c in fake.commands if c.startswith("read"))
    # the summary and the link to the issue
    summary = report["summary"]
    assert summary["definitions"] and summary["raw_reads"] == "disabled"
    assert any(line.startswith("08 Kromschroeder 'W' SW 1104") for line in summary["devices"])
    url = report["issue_url"]
    assert len(url) <= report_module.URL_LIMIT
    query = parse_qs(urlparse(url).query)
    assert query["template"] == ["installation-report.yml"]
    assert "Companion" in query["summary"][0] and query["title"][0].startswith("Installation report: 08 ")
    # redaction: no address of ebusd, no title, no entry id, no user id, raw bytes and errors included
    text = json.dumps(report)
    for secret in ("127.0.0.1", f":{fake.port}", SITE_TITLE, entry.entry_id, hass_admin_user.id):
        assert secret not in text, secret
    # kept, offered in the diagnostics (without their own copy), and told
    assert hub.report is report
    diagnostics = await async_get_config_entry_diagnostics(hass, entry)
    assert diagnostics["report"]["summary"] == summary and "diagnostics" not in diagnostics["report"]
    assert SITE_TITLE not in json.dumps(diagnostics)
    notifications = persistent_notification._async_get_or_create_notifications(hass)
    note = notifications[f"{DOMAIN}_report_{entry.entry_id}"]
    assert "authSig=" in note["message"] and "github.com/aghulas/weishaupt-ebus/issues/new" in note["message"]
    # once at a time, and not again right away
    with pytest.raises(ReportRefused) as refused:
        await async_prepare_report(hass, entry)
    assert refused.value.code == "report_cooldown"


async def test_report_with_raw_reads(hass, fake):
    fake.hex_enabled = True
    fake.hex_answers = {"08500302011e": "0636081f1f0808", "15502203dde6fd": "02f700"}
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    report = await async_prepare_report(hass, entry, notify=False)
    assert report["raw"]["raw_reads"] == "enabled"
    assert _by(report, "08", "slot_p30")["answer"] == "0636081f1f0808"
    assert _by(report, "15", "decouple_max")["answer"] == "02f700"  # through the definition: no hex
    assert not any(c == "hex 15502203dde6fd" for _, c in fake.commands)
    sent = [c.removeprefix("hex ") for _, c in fake.commands if c.startswith("hex ")]
    bodies = {r.body for r in REQUESTS}
    assert sent and all(t[2:] in bodies for t in sent)


@pytest.fixture(autouse=True)
def _short_report_gap(monkeypatch):
    """The report's own floor of 2 s between two requests, shortened for the tests."""
    monkeypatch.setattr(report_module, "REPORT_GAP", 0.0)


async def test_paced_by_the_request_gap(hass, fake, monkeypatch):
    """The hub's gap, shared with the reader, and the report's floor when the option is shorter. The times are
    those at which each request takes its slot, just before it is sent: the times at which the simulated ebusd
    receives them carry the jitter of the socket, a few milliseconds either way, which made the test fail now and
    then though the requests were paced."""
    monkeypatch.setattr(report_module, "REPORT_GAP", 0.03)
    fake.hex_enabled = True
    entry = make_entry(hass, fake, gap=0.01)
    await setup(hass, entry)
    hub = entry.runtime_data
    taken: list[float] = []
    slot = hub.async_bus_slot

    async def recorded() -> None:
        await slot()
        taken.append(time.monotonic())

    monkeypatch.setattr(hub, "async_bus_slot", recorded)
    fake.commands.clear()
    await async_prepare_report(hass, entry, notify=False)
    sent = [c for _, c in fake.commands if c.startswith(("hex ", "read -f "))]
    gaps = [b - a for a, b in zip(taken, taken[1:])]
    assert len(sent) > 10 and len(taken) >= len(sent) and min(gaps) >= 0.03 - 1e-3


async def test_button_action_and_download(hass, fake, hass_client):
    assert await async_setup_component(hass, "http", {})
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    if hass.http is not None and not any(
            getattr(r, "name", None) == "api:weishaupt:report" for r in hass.http.app.router.resources()):
        report_module.async_register_view(hass)
    unique_id = f"{entry.entry_id}_prepare_report"
    assert er.async_get(hass).async_get_entity_id("button", DOMAIN, unique_id)
    client = await hass_client()
    response = await client.get(f"/api/weishaupt/report/{entry.entry_id}")
    assert response.status == 404  # none yet
    result = await hass.services.async_call(DOMAIN, "prepare_report", {"config_entry_id": entry.entry_id},
                                            blocking=True, return_response=True)
    assert result["issue_url"].startswith("https://github.com/aghulas/weishaupt-ebus/issues/new?")
    response = await client.get(f"/api/weishaupt/report/{entry.entry_id}")
    assert response.status == 200
    assert "attachment" in response.headers["Content-Disposition"]
    body = await response.json()
    assert body["kind"] == "weishaupt_installation_report" and body["summary"] == result["summary"]
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "prepare_report", {"config_entry_id": entry.entry_id},
                                       blocking=True, return_response=True)
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "prepare_report", {"config_entry_id": "nope"},
                                       blocking=True, return_response=True)


def test_a_bridge_with_experimental_reads_has_the_time_to_answer():
    """22 devices with every experimental read of the definitions: 549 requests, 2 s from one to the next."""
    assert report_module.BRIDGE_TIMEOUT > 549 * report_core.DEFAULT_GAP * 1.2


async def test_report_through_the_bridge(hass):
    """MQTT mode: the integration sends `{"report": true}` and nothing else; the bridge's answer is the raw part. A
    bridge that ignores the key (before 0.3.0) gives a report without raw reads."""
    from unittest.mock import patch

    from test_mqtt import _FakeMqttBus, _setup_mqtt_entry

    bus = _FakeMqttBus()
    entry = await _setup_mqtt_entry(hass, bus)
    bridge_raw = {"list_version": 1, "raw_reads": "enabled", "planned": 1, "sent": 1, "not_sent_over_cap": [],
                  "devices": [{"address": "08", "manufacturer": "Kromschroeder", "ident": "W", "software": "1104",
                               "hardware": "0102", "circuits": ["bc1"]}],
                  "requests": [{"id": "slot_p30", "label": "display slot 1e (P30)", "address": "08",
                                "telegram": "08500302011e", "via": "hex", "definition": None,
                                "answer": "0636081f1f0808", "decoded": None, "error": None, "at": "x"}]}
    answers = {"new": {"report": bridge_raw}, "old": {}}
    mode = ["new"]

    async def publish(hass_, topic, payload, qos=0, retain=False):
        await bus.publish(hass_, topic, payload, qos, retain)
        sent = json.loads(payload)
        assert set(sent) == {"report", "correlation_id"} and sent["report"] is True
        hass_.loop.call_soon(bus.emit, "weishaupt/bridge/result",
                             {"correlation_id": sent["correlation_id"], "status": "ok", "changed": {},
                              **answers[mode[0]]})

    with patch("custom_components.weishaupt.mqtt_bridge.mqtt.async_publish", side_effect=publish):
        report = await async_prepare_report(hass, entry, notify=False)
        assert report["raw"] == bridge_raw and report["summary"]["raw_reads"] == "enabled"
        assert report["summary"]["transport"] == "mqtt"
        assert "- Bridge: 0.1.2, definitions 1.3.1" in report_module.summary_text(report["summary"])
        assert report["summary"]["list_differs"]  # a bridge on list 1: said in the issue's text
        assert "not the integration's" in report_module.summary_text(report["summary"])
        entry.runtime_data.report_done = None
        bridge_raw.update(list_version=report_core.LIST_VERSION, list_fingerprint=report_core.list_fingerprint(),
                          not_sent_over_cap=["75:curve_slope"])
        report = await async_prepare_report(hass, entry, notify=False)
        assert not report["summary"]["list_differs"]
        text = report_module.summary_text(report["summary"])
        assert "not the integration's" not in text and "Left out (over the cap of " in text
        assert "75:curve_slope" in text
        entry.runtime_data.report_done = None
        mode[0] = "old"
        report = await async_prepare_report(hass, entry, notify=False)
        assert report["raw"]["raw_reads"] == "bridge too old" and report["summary"]["requests_sent"] == 0
    assert await hass.config_entries.async_unload(entry.entry_id)
