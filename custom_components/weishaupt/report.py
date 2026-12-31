"""Installation report: what we would otherwise ask an owner for by hand, in one file, read once on demand.

The button *Prepare an installation report* (on the device of the installation) or the action
`weishaupt.prepare_report` reads the fixed list of `report_core.REQUESTS` (read requests only) once, with the raw
bytes and the value ebusd decodes, and adds the diagnostics download of the entry. With ebusd, the reads go through
its definitions where it loaded one, and as `hex` otherwise (only if ebusd was started with `--enablehex`; the
report says when not); with the Weishaupt2MQTT bridge, the bridge reads its own copy of the list (`report` of
`bridge/config/set`, bridge 0.3.0 and later).

The report is redacted as the diagnostics are (`diagnostics.async_redact`): no address of ebusd, no title or id of
the entry, no user id. It is kept until the entry reloads, offered as a download (a signed link valid one hour, and
the key `report` of the diagnostics download), and a notification links to a new issue on the definitions' tracker
with a short summary filled in. Nothing is sent to GitHub by the integration: the user opens the issue and attaches
the file.
"""
from __future__ import annotations

import asyncio
import json
import logging
import time
from datetime import datetime, timedelta, UTC
from http import HTTPStatus
from typing import Any
from urllib.parse import urlencode

from aiohttp import web

from homeassistant.components import persistent_notification
from homeassistant.components.http import HomeAssistantView
from homeassistant.components.http.auth import async_sign_path
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration

from . import report_core
from .const import DOMAIN
from .ebusd import EbusdError
from .hub import Hub, WeishauptConfigEntry

_LOGGER = logging.getLogger(__name__)

ISSUE_REPOSITORY = "aghulas/weishaupt-ebus"
ISSUE_TEMPLATE = "installation-report.yml"
# ids of the fields of the issue form (.github/ISSUE_TEMPLATE/installation-report.yml of the workbench) that the link
# fills in; the form must keep them
ISSUE_FIELD_SUMMARY = "summary"
# the field "Values on the displays": with the bridge's experimental reads on (bridge 0.5.0, definitions 4.0.0), one
# line per hypothesis read, its panel value left as `?` (`hypotheses.issue_text` of the bridge's report)
ISSUE_FIELD_DISPLAYS = "displays"
# the form's required field "problem", prefilled (the owner can change it) when the link carries the experimental
# reads; a report without them leaves it to the owner, who has a problem of their own to describe
ISSUE_FIELD_PROBLEM = "problem"
HYPOTHESES_PROBLEM = "Experimental reads report"
URL_LIMIT = 6000  # characters of the link to the new issue; browsers and GitHub take about 8 000
COOLDOWN = 600  # seconds after a report before another one may be read from the bus
# seconds the bridge has to read its list and answer: up to 8 minutes, and with its experimental reads on a very large
# installation about 550 requests, 18 minutes
BRIDGE_TIMEOUT = 1500.0
LINK_VALID = timedelta(hours=1)
DOWNLOAD_URL = "/api/weishaupt/report/{entry_id}"
FILE_NAME = "weishaupt-installation-report.json"
REPORT_GAP = report_core.DEFAULT_GAP  # seconds between two requests of the report, at least (tests shorten it)
REPORT_VERSION = 1

# notification texts: title, text (placeholders: summary, download, issue, raw)
NOTIFICATION = {
    "en": ("Weishaupt: installation report ready",
           "The report is ready: {sent} values read once, raw reads {raw}.\n\n"
           "1. [Download the report]({download}) (link valid one hour; the report is also in the diagnostics "
           "download of the integration).\n"
           "2. [Open a new issue]({issue}) on GitHub: a short summary is filled in. Describe the problem and attach "
           "the downloaded file.\n\n"
           "Nothing has been sent: check the file before attaching it. It holds no address, name or user id."),
    "fr": ("Weishaupt : rapport d'installation prêt",
           "Le rapport est prêt : {sent} valeurs lues une fois, lectures brutes {raw}.\n\n"
           "1. [Télécharger le rapport]({download}) (lien valable une heure ; le rapport figure aussi dans le "
           "téléchargement des diagnostics de l'intégration).\n"
           "2. [Ouvrir un nouveau ticket]({issue}) sur GitHub : un court résumé est déjà rempli. Décrivez le "
           "problème et joignez le fichier téléchargé.\n\n"
           "Rien n'a été envoyé : vérifiez le fichier avant de le joindre. Il ne contient ni adresse, ni nom, ni "
           "identifiant d'utilisateur."),
    "de": ("Weishaupt: Anlagenbericht bereit",
           "Der Bericht ist bereit: {sent} Werte einmal gelesen, Rohlesungen {raw}.\n\n"
           "1. [Bericht herunterladen]({download}) (Link eine Stunde gültig; der Bericht ist auch im "
           "Diagnose-Download der Integration enthalten).\n"
           "2. [Neues Issue öffnen]({issue}) auf GitHub: eine kurze Zusammenfassung ist ausgefüllt. Beschreiben Sie "
           "das Problem und hängen Sie die heruntergeladene Datei an.\n\n"
           "Es wurde nichts gesendet: prüfen Sie die Datei vor dem Anhängen. Sie enthält keine Adresse, keinen "
           "Namen und keine Benutzer-ID."),
    "nl": ("Weishaupt: installatierapport klaar",
           "Het rapport is klaar: {sent} waarden eenmaal gelezen, ruwe uitlezingen {raw}.\n\n"
           "1. [Rapport downloaden]({download}) (link één uur geldig; het rapport staat ook in de "
           "diagnostische download van de integratie).\n"
           "2. [Nieuw issue openen]({issue}) op GitHub: een korte samenvatting is ingevuld. Beschrijf het probleem "
           "en voeg het gedownloade bestand toe.\n\n"
           "Er is niets verzonden: controleer het bestand voordat u het toevoegt. Het bevat geen adres, naam of "
           "gebruikers-id."),
}
RAW_STATE = {
    "en": {"enabled": "done", "disabled": "not possible (ebusd without --enablehex)", "not needed": "not needed",
           "bridge too old": "not possible (bridge older than 0.3.0)", "no answer": "not answered by the bridge"},
    "fr": {"enabled": "faites", "disabled": "impossibles (ebusd sans --enablehex)", "not needed": "inutiles",
           "bridge too old": "impossibles (pont antérieur à 0.3.0)", "no answer": "sans réponse du pont"},
    "de": {"enabled": "erfolgt", "disabled": "nicht möglich (ebusd ohne --enablehex)", "not needed": "nicht nötig",
           "bridge too old": "nicht möglich (Bridge älter als 0.3.0)", "no answer": "keine Antwort der Bridge"},
    "nl": {"enabled": "gedaan", "disabled": "niet mogelijk (ebusd zonder --enablehex)", "not needed": "niet nodig",
           "bridge too old": "niet mogelijk (bridge ouder dan 0.3.0)", "no answer": "geen antwoord van de bridge"},
}


# added to the notification when the bridge read the hypotheses: what the owner fills in
HYPOTHESES_NOTE = {
    "en": "\n\nExperimental reads: {read} hypotheses read. In the issue, the field *Values on the displays* lists "
          "them: replace each ? by the value the panel or the boiler display shows.",
    "fr": "\n\nLectures expérimentales : {read} hypothèses lues. Dans le ticket, le champ *Values on the displays* "
          "les liste : remplacez chaque ? par la valeur qu'affiche le tableau ou l'afficheur de la chaudière.",
    "de": "\n\nExperimentelle Lesungen: {read} Hypothesen gelesen. Im Issue listet das Feld *Values on the "
          "displays* sie auf: ersetzen Sie jedes ? durch den Wert, den das Bedienteil oder die Kesselanzeige zeigt.",
    "nl": "\n\nExperimentele uitlezingen: {read} hypothesen gelezen. In het issue somt het veld *Values on the "
          "displays* ze op: vervang elk ? door de waarde die het bedieningspaneel of het ketelscherm toont.",
}


class ReportRefused(Exception):
    """A report is being read, or one was read less than COOLDOWN seconds ago: `code` is the translation key."""

    def __init__(self, code: str, **placeholders: object) -> None:
        self.code = code
        self.placeholders = {k: str(v) for k, v in placeholders.items()}
        super().__init__(code)


class HubEbusd:
    """What report_core may ask of the hub's ebusd client: reading commands and the report's own `hex`. An error of
    ebusd comes back as its text, as ebusd answers it."""

    def __init__(self, hub: Hub) -> None:
        self.client = hub.client

    async def command(self, text: str) -> str:
        try:
            if text.startswith("hex "):
                return await self.client.report_hex(text.removeprefix("hex "))
            return await self.client.command(text)
        except EbusdError as err:
            return f"ERR: {err}"


def slaves_of(hub: Hub) -> list[report_core.Slave]:
    info = hub.info
    if info is None:
        return []
    return [report_core.Slave(a.address, a.manufacturer, a.ident, a.software, a.hardware,
                              tuple(report_core.circuit_of(f) for f in a.files)
                              or tuple(sorted(hub.loaded_at.get(a.address, ()))))
            for a in info.addresses.values() if a.role == "slave" and not a.own]


def paced(hub: Hub):
    """The hub's slot (shared with the reader and the writer), and REPORT_GAP at least between two requests of a report
    or a field check, even with a shorter gap set in the options."""
    last = [0.0]

    async def slot() -> None:
        wait = last[0] + REPORT_GAP - time.monotonic()
        if wait > 0:
            await asyncio.sleep(wait)
        await hub.async_bus_slot()
        last[0] = time.monotonic()

    return slot


async def _collect_ebusd(hub: Hub) -> dict[str, Any]:
    hub.info = await hub.client.info()  # nothing goes to the bus
    ebusd = HubEbusd(hub)
    definitions = report_core.parse_read_definitions(await ebusd.command("find -f"))
    return await report_core.collect(ebusd, slaves_of(hub), definitions, paced(hub))


async def _collect(hub: Hub) -> dict[str, Any]:
    if hub.client is not None:
        return await _collect_ebusd(hub)
    try:
        answer = await hub.async_bridge_report(BRIDGE_TIMEOUT)
    except TimeoutError:
        return {"raw_reads": "no answer", "requests": []}
    raw = answer.get("report")
    if not isinstance(raw, dict):  # a bridge before 0.3.0 ignores the key
        return {"raw_reads": "bridge too old", "requests": []}
    return raw


def _device_line(device: dict[str, Any]) -> str:
    parts = [device.get("address") or "?", device.get("manufacturer") or "?", repr(device.get("ident") or "")]
    parts += [f"SW {device['software']}"] if device.get("software") else []
    parts += [f"HW {device['hardware']}"] if device.get("hardware") else []
    parts += [f"({', '.join(device['circuits'])})"] if device.get("circuits") else []
    return " ".join(parts)


def summary(version: str, diagnostics: dict[str, Any], raw: dict[str, Any]) -> dict[str, Any]:
    """The short part of the report: what the issue's text shows."""
    definitions, ebusd, bridge = diagnostics["definitions"], diagnostics["ebusd"], diagnostics.get("bridge") or {}
    requests = raw.get("requests") or []
    devices = raw.get("devices") or [
        {"address": a["address"], "manufacturer": a["manufacturer"], "ident": a["ident"], "software": a["software"],
         "hardware": a["hardware"], "circuits": [report_core.circuit_of(f) for f in a["files"]]}
        for a in ebusd["addresses"] if a["role"] == "slave" and not a["own"]]
    return {
        "companion": version,
        "definitions": definitions["metadata_version"],
        "metadata_source": definitions["metadata_source"],
        "transport": diagnostics["transport"],
        "ebusd": ebusd["version"] or bridge.get("ebusd_version"),
        "bridge": bridge.get("bridge_version"),
        "bridge_definitions": bridge.get("definitions_version"),
        # `preview`: the add-on runs its bundled pre-release of the definitions (its option definitions_preview)
        "bridge_definitions_set": bridge.get("definitions_set"),
        "run_time_checksum": ebusd["run_time_checksum"],
        "devices": [_device_line(d) for d in devices],
        "devices_set_up": diagnostics["devices"],
        "slaves_without_definitions": diagnostics["slaves_without_definitions"],
        "mismatches": [m["key"] for m in definitions["mismatches"]],
        "list_version": raw.get("list_version"),
        # a bridge reads its own copy of the list: say when it is not the integration's
        "list_differs": (raw.get("list_version") is not None
                         and (raw.get("list_version"), raw.get("list_fingerprint"))
                         != (report_core.LIST_VERSION, report_core.list_fingerprint())),
        "not_sent_over_cap": list(raw.get("not_sent_over_cap") or []),
        "raw_reads": raw.get("raw_reads"),
        "requests_sent": sum(1 for r in requests if r.get("at")),
        "answered": sum(1 for r in requests if r.get("answer") or r.get("decoded")),
        "failed": sorted({f"{r['address']}:{r['id']}" for r in requests if r.get("error")}),
        "hypotheses": _hypotheses(raw.get("hypotheses")),
    }


def _hypotheses(section: Any) -> dict[str, Any] | None:
    """What the summary says of the bridge's experimental reads (bridge 0.5.0, definitions 4.0.0): on, how many were
    read and answered, and the lines for the issue's panel values; off, how many this bus has. None without them."""
    if not isinstance(section, dict):
        return None
    if section.get("experimental_reads") is True:
        text = section.get("issue_text")
        return {"on": True, "read": section.get("read"), "answered": section.get("answered"),
                "issue_text": text if isinstance(text, str) else ""}
    available = section.get("available")
    return {"on": False, "available": len(available) if isinstance(available, list) else 0}


def summary_text(data: dict[str, Any]) -> str:
    lines = [
        f"- Companion: {data['companion']}, definitions {data['definitions']} ({data['metadata_source']}), "
        f"transport {data['transport']}",
        f"- ebusd: {data['ebusd']}, run-time checksum: {data['run_time_checksum']}",
    ]
    if data["bridge"]:
        preview = " (preview)" if data.get("bridge_definitions_set") == "preview" else ""
        lines.append(f"- Bridge: {data['bridge']}, definitions {data['bridge_definitions']}{preview}")
    lines.append("- Devices on the bus:")
    lines += [f"  - {line}" for line in data["devices"]]
    lines.append(f"- Devices set up: {', '.join(data['devices_set_up']) or '-'}")
    lines.append(f"- Slaves without definitions: {', '.join(data['slaves_without_definitions']) or '-'}")
    lines.append(f"- Definitions that differ from the metadata: {', '.join(data['mismatches']) or '-'}")
    lines.append(f"- Report list {data['list_version']}: {data['requests_sent']} requests sent, {data['answered']} "
                 f"answered, raw reads {data['raw_reads']}")
    if data["list_differs"]:
        lines.append(f"- The bridge's report list is not the integration's (list {report_core.LIST_VERSION})")
    if data["not_sent_over_cap"]:
        lines.append(f"- Left out (over the cap of {report_core.MAX_REQUESTS}): {', '.join(data['not_sent_over_cap'])}")
    if data["failed"]:
        lines.append(f"- Failed: {', '.join(data['failed'])}")
    hypotheses = data.get("hypotheses")
    if hypotheses and hypotheses["on"]:
        lines.append(f"- Experimental reads (hypotheses): on, {hypotheses['read']} read, {hypotheses['answered']} "
                     "answered (the panel values: field Values on the displays)")
    elif hypotheses:
        lines.append(f"- Experimental reads (hypotheses): off, {hypotheses['available']} for the devices on this bus")
    return "\n".join(lines)


def issue_url(data: dict[str, Any]) -> str:
    """Link to a new issue of the installation-report form, the summary filled in, at most URL_LIMIT characters."""
    boilers = [line for line in data["devices"] if line.startswith(("08 ", "18 "))]
    title = "Installation report: " + (boilers[0] if boilers else "no boiler on the bus")
    text = summary_text(data)
    hypotheses = data.get("hypotheses") or {}
    displays = hypotheses.get("issue_text") or ""  # the bridge's lines of the panel values, shortened first
    base = f"https://github.com/{ISSUE_REPOSITORY}/issues/new?"
    while True:
        fields = {"template": ISSUE_TEMPLATE, "title": title, ISSUE_FIELD_SUMMARY: text}
        if displays:
            fields[ISSUE_FIELD_PROBLEM] = HYPOTHESES_PROBLEM
            fields[ISSUE_FIELD_DISPLAYS] = displays
        url = base + urlencode(fields)
        if len(url) <= URL_LIMIT or not (text or displays):
            return url
        # the summary is in the attached file too: it gives way first, down to its first lines (the versions); the
        # lines of the panel values, which the owner fills in on the issue, last
        if text.count("\n") > 3:
            text = _shorter(text) or "\n".join(text.splitlines()[:3]) + "\n- (shortened: see the attached file)"
        elif displays:
            displays = _shorter(displays)
        else:
            text = _shorter(text)


def _shorter(text: str) -> str:
    """`text` less its last lines (about 200 characters), saying so; empty once nothing useful is left."""
    text = text[: max(0, len(text) - 200)].rsplit("\n", 1)[0] + "\n- (shortened: see the attached file)"
    return text if len(text) > 60 else ""


def check_allowed(hub: Hub) -> None:
    """ReportRefused when a report is being read, or one was read less than COOLDOWN seconds ago."""
    if hub.report_running:
        raise ReportRefused("report_running")
    if hub.report_done is not None and time.monotonic() - hub.report_done < COOLDOWN:
        raise ReportRefused("report_cooldown",
                            minutes=int((COOLDOWN - (time.monotonic() - hub.report_done)) // 60) + 1)


async def async_prepare_report(hass: HomeAssistant, entry: WeishauptConfigEntry,
                               notify: bool = True) -> dict[str, Any]:
    """Read the list once, build the redacted report, keep it on the hub and tell the user. ReportRefused when one
    is being read, or was read less than COOLDOWN seconds ago."""
    from .diagnostics import async_get_config_entry_diagnostics, async_redact  # noqa: PLC0415 (import cycle)

    hub: Hub = entry.runtime_data
    check_allowed(hub)
    hub.report_running = True
    try:
        raw = await _collect(hub)
    finally:
        hub.report_running = False
        hub.report_done = time.monotonic()
    version = str((await async_get_integration(hass, DOMAIN)).version)
    diagnostics = await async_get_config_entry_diagnostics(hass, entry)
    short = summary(version, diagnostics, raw)
    report = await async_redact(hass, entry, {
        "kind": "weishaupt_installation_report", "report_version": REPORT_VERSION,
        "created": datetime.now(UTC).isoformat(timespec="seconds"),
        "summary": short, "raw": raw, "diagnostics": diagnostics})
    report["issue_url"] = issue_url(report["summary"])
    hub.report = report
    _LOGGER.info("installation report ready: %d requests sent, raw reads %s", short["requests_sent"],
                 short["raw_reads"])
    if notify:
        _notify(hass, entry, report)
    return report


def _notify(hass: HomeAssistant, entry: WeishauptConfigEntry, report: dict[str, Any]) -> None:
    language = hass.config.language.split("-")[0]
    language = language if language in NOTIFICATION else "en"
    title, text = NOTIFICATION[language]
    if getattr(hass, "http", None) is not None:
        download = async_sign_path(hass, DOWNLOAD_URL.format(entry_id=entry.entry_id), LINK_VALID)
    else:  # no web server (a test instance): the diagnostics download of the integration page holds it too
        download = f"/config/integrations/integration/{DOMAIN}"
    raw = report["summary"]["raw_reads"]
    text = text.format(sent=report["summary"]["requests_sent"], raw=RAW_STATE[language].get(raw, raw),
                       download=download, issue=report["issue_url"])
    hypotheses = report["summary"].get("hypotheses")
    if hypotheses and hypotheses["on"]:
        text += HYPOTHESES_NOTE[language].format(read=hypotheses["read"])
    persistent_notification.async_create(hass, text, title, f"{DOMAIN}_report_{entry.entry_id}")


class ReportView(HomeAssistantView):
    """The last report of an entry as a file. Authenticated: by the session, or by the signed link of the
    notification."""

    url = DOWNLOAD_URL
    name = "api:weishaupt:report"
    requires_auth = True

    async def get(self, request: web.Request, entry_id: str) -> web.Response:
        hass: HomeAssistant = request.app["hass"]
        entry = hass.config_entries.async_get_entry(entry_id)
        hub = getattr(entry, "runtime_data", None) if entry is not None and entry.domain == DOMAIN else None
        report = getattr(hub, "report", None)
        if report is None:
            return web.Response(status=HTTPStatus.NOT_FOUND, text="no installation report: prepare one first")
        return web.Response(body=json.dumps(report, indent=1, ensure_ascii=False).encode(),
                            content_type="application/json",
                            headers={"Content-Disposition": f'attachment; filename="{FILE_NAME}"'})


def async_register_view(hass: HomeAssistant) -> None:
    hass.http.register_view(ReportView())
