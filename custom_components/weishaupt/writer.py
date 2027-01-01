"""Writes of the settings the definitions prove, through the guard and the risk classes.

Created only when writes are enabled in the options of the entry. Nothing here is reached by the reader.

Path of a write (decided in `out/ha-companion-phase2.md` of the workbench):

1. gates that need no bus: writes enabled (option and switch), the setting writable, ebusd able to send the write
   (the run-time checksum probe below, relaxed for non-boiler controllers by `allow_stock_writes`), the source
   address usable, the value on a step and in the range;
2. the setting and the settings linked to it read from the device (`read -f`): the value before, and the bounds
   narrowed by the linked ones;
3. for a write from ff, the telegram log: refused while the vendor service tool may be connected, or when the log
   is not fed; then the rate limits (`guard.py`);
4. the telegram built here (`writes.py`), sent with `write [-s ff] -c <circuit> -h <bytes>`: ebusd sends it only when
   it matches the write definition it loaded for that circuit, checksum included;
5. the setting read back from the device (`read -f`) and compared with what was sent; a value not taken over is an
   error, shown to the user. A log line and an event `weishaupt_write` for every write sent.

Risk classes: a comfort setting is written as soon as it is set; a regulation setting only after a confirmation in
a repair flow that shows the current value, the new value, the range and what else the device is known to change
(`repairs.py`). Any other class is not written.

Capability (decision D14, without a marker in today's builds): ebusd is asked to match one write telegram under a
circuit name no message has, once with the correct checksum and once with the checksum byte of the definition. A
build with the run-time checksum matches the first and refuses it for its circuit (`ERR: invalid argument`), and
finds no definition for the second; a stock ebusd does the reverse. Neither is sent to the bus.

On a build with the run-time checksum (`capability == "present"`) a write carries the correct checksum. A stock
ebusd (`capability == "absent"`) accepts only the checksum byte of the definition (its placeholder), and the
non-boiler controllers (system manager, heating modules, room units) take that write end to end: validated on
site on 2026-11-23, sources ff and 31. So with the option `allow_stock_writes` on, writes to the non-boiler
controllers are allowed on a stock ebusd and sent with the placeholder checksum; the boiler automats are
never written by this path, on any ebusd nor through the bridge (their few settings go through `boiler_writes`), and `capability == "unknown"` always refuses.
"""
from __future__ import annotations

import asyncio
import logging
import time
from collections.abc import Awaitable, Callable
from datetime import datetime, timedelta
import uuid
from collections import defaultdict, deque
from dataclasses import asdict, dataclass, field
from typing import TYPE_CHECKING, Any

from homeassistant.components import persistent_notification
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import (
    CONF_ALLOW_STOCK_WRITES,
    CONF_MAX_WRITES_PER_HOUR,
    CONF_TELEGRAM_DB,
    DEFAULT_TELEGRAM_DB,
    DOMAIN,
    EVENT_CHANGE,
    EVENT_WRITE,
    JOURNAL_SIZE,
    PENDING_TTL,
)
from . import clock
from .ebusd import NOT_SENT, EbusdConnectionError, EbusdError, EbusdLate
from .programs import DayError, Program, SlotSpec, format_day, parse_day, program_specs, range_of_raw, raws_of_day
from .guard import MAX_PER_HOUR, WriteGuard, WriteRefused, hourly_limit, read_service_tool_state
from .model import MODULE_REASON, ROOM_OR_MODULE, Message, in_language, language_of, signed_values, single_setting
from .put_back import Plan, PutBack
from .writes import (BOILER_REASON, LinkedSetting, TimeSpec, WriteSpec, boiler_addresses, capability, linked, side_effects,
                     write_specs)

if TYPE_CHECKING:
    from .boiler_writes import BoilerSettings

_LOGGER = logging.getLogger(__name__)
PROBE_SETTING = "ka/BlockingTime"
# Before what a device changed by itself is read again: the test sessions of the definitions read it after that long.
SIDE_EFFECT_DELAY = 10.0
CLOCK_KEY = "broadcast/Datetime"
VERSION_MAX_AGE = 300.0  # seconds the version of a room unit, read from the device, counts for the writes to it
CLOCK_REGISTER = "fe:0700"  # key of the rate limit of the clock broadcast


class ConfirmationPending(Exception):
    """A regulation setting waits for its confirmation in a repair flow."""

    def __init__(self, issue_id: str, placeholders: dict[str, str], pending_id: str = "") -> None:
        self.issue_id = issue_id
        self.placeholders = placeholders
        self.pending_id = pending_id
        super().__init__(f"confirmation pending: {issue_id or pending_id}")


class WriteFailed(Exception):
    """A write that did not succeed: surely not sent (`write_failed`), sent or not, no one knows (`write_unknown`), sent but
    not read back, not taken over by the device…"""

    def __init__(self, code: str, **placeholders: object) -> None:
        self.code = code
        self.placeholders = {key: str(value) for key, value in placeholders.items()}
        super().__init__(f"{code}: {self.placeholders}")


def _result_of(err: EbusdError) -> str:
    """The result of a write that ended in an error of ebusd, as the journal keeps it."""
    if isinstance(err, NOT_SENT):
        return "not sent"
    return "connection lost" if isinstance(err, EbusdConnectionError) else "unknown"


def _not_written(setting: str, err: EbusdError) -> WriteFailed:
    return WriteFailed("write_failed" if isinstance(err, NOT_SENT) else "write_unknown", setting=setting, reason=err)


@dataclass
class Pending:
    id: str
    key: str
    value: float
    user_id: str | None
    created: float
    placeholders: dict[str, str] = field(default_factory=dict)
    plan: Plan | None = None  # what the confirmation says is written after the change


def _text(spec: WriteSpec, value: float | str | None, language: str = "en") -> str:
    """A value as the device holds it: the decimals of the step (8.0 °C, not 8 °C) and the unit, the label of the
    entry of a value list, or a time of day (22:15); a text of the journal (`WriteSpec.shown`) as it is."""
    if value is None:
        return "-"
    if isinstance(value, str):
        return value
    if isinstance(spec, TimeSpec):
        return spec.shown(value)
    if spec.values is not None:
        raw = int(value)
        label = (spec.value_labels or {}).get(raw, {})
        return label.get(language) or label.get("en") or (spec.read_values or {}).get(raw, str(raw))
    return f"{value:.{spec.decimals}f}" + (f" {spec.unit}" if spec.unit else "")


# The result of a change, in the words of the logbook entry.
RESULT_TEXT = {
    "en": {"ok": "read back ok", "read back ok": "read back ok", "unchanged": "unchanged, nothing sent",
           "nothing to write": "unchanged, nothing sent", "not taken": "not taken over by the device",
           "different": "the device holds another value", "not sent": "not sent",
           "connection lost": "result unknown, check the value", "unknown": "result unknown, check the value",
           "doubtful": "doubtful, see the repairs",
           "error": "result unknown, check the value",  # what a bridge says of a write that failed
           "no read-back": "sent, not read back", "sent": "sent", "given up": "given up, nothing sent"},
    "fr": {"ok": "relu correct", "read back ok": "relu correct", "unchanged": "inchangé, rien envoyé",
           "nothing to write": "inchangé, rien envoyé", "not taken": "non repris par l'appareil",
           "different": "l'appareil a une autre valeur", "not sent": "non envoyé",
           "connection lost": "résultat inconnu, vérifiez la valeur", "unknown": "résultat inconnu, vérifiez la valeur",
           "error": "résultat inconnu, vérifiez la valeur", "doubtful": "douteux, voir les réparations",
           "no read-back": "envoyé, non relu", "sent": "envoyé", "given up": "abandonné, rien envoyé"},
    "de": {"ok": "korrekt zurückgelesen", "read back ok": "korrekt zurückgelesen",
           "unchanged": "unverändert, nichts gesendet", "nothing to write": "unverändert, nichts gesendet",
           "not taken": "vom Gerät nicht übernommen", "different": "das Gerät hat einen anderen Wert",
           "not sent": "nicht gesendet", "connection lost": "Ergebnis unbekannt, Wert prüfen",
           "unknown": "Ergebnis unbekannt, Wert prüfen", "error": "Ergebnis unbekannt, Wert prüfen",
           "doubtful": "zweifelhaft, siehe Reparaturen",
           "no read-back": "gesendet, nicht zurückgelesen", "sent": "gesendet",
           "given up": "abgebrochen, nichts gesendet"},
    "nl": {"ok": "teruggelezen, in orde", "read back ok": "teruggelezen, in orde",
           "unchanged": "ongewijzigd, niets verstuurd", "nothing to write": "ongewijzigd, niets verstuurd",
           "not taken": "niet overgenomen door het apparaat", "different": "het apparaat heeft een andere waarde",
           "not sent": "niet verstuurd", "connection lost": "resultaat onbekend, controleer de waarde",
           "unknown": "resultaat onbekend, controleer de waarde", "error": "resultaat onbekend, controleer de waarde",
           "doubtful": "twijfelachtig, zie de reparaties",
           "no read-back": "verstuurd, niet teruggelezen", "sent": "verstuurd",
           "given up": "opgegeven, niets verstuurd"},
}


# What the source address of a write is, in the words of the confirmation and of the notification.
SOURCE_TEXT = {
    "en": {"ff": "address of the vendor service tool", "31": "ebusd's own address"},
    "fr": {"ff": "adresse de l'outil de service du fabricant", "31": "adresse propre d'ebusd"},
    "de": {"ff": "Adresse des Service-Werkzeugs des Herstellers", "31": "eigene Adresse von ebusd"},
    "nl": {"ff": "adres van de servicetool van de fabrikant", "31": "eigen adres van ebusd"},
}
DAY_NAMES = {
    "en": ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"),
    "fr": ("lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"),
    "de": ("Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"),
    "nl": ("maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag", "zondag"),
}
PROGRAM_FAILURE = {
    "en": ("Weekly program not written", "{program} of {device}: {written} of {total} slots written, then the "
           "write stopped: {reason}. Check the days of the program before trying again."),
    "fr": ("Programme hebdomadaire non écrit", "{program} de {device} : {written} plages écrites sur {total}, puis "
           "l'écriture s'est arrêtée : {reason}. Vérifiez les jours du programme avant de réessayer."),
    "de": ("Zeitprogramm nicht geschrieben",
           "{program} von {device}: {written} von {total} Heizphasen bzw. Zeitfenstern geschrieben, dann wurde das "
           "Schreiben abgebrochen: {reason}. Prüfen Sie die Tage des Programms, bevor Sie es erneut versuchen."),
    "nl": ("Tijdprogramma niet geschreven",
           "{program} van {device}: {written} van {total} tijdvensters geschreven, daarna stopte het schrijven: "
           "{reason}. Controleer de dagen van het programma voordat u het opnieuw probeert."),
}
# The words of a range in a confirmation: "0 to 30, step 1".
RANGE_WORDS = {
    "en": ("to", "step"),
    "fr": ("à", "pas de"),
    "de": ("bis", "Schrittweite"),
    "nl": ("tot", "stap"),
}
# The step of a time of day, in a confirmation and a refusal.
TIME_STEP = {"en": "15 minutes", "fr": "15 minutes", "de": "15 Minuten", "nl": "15 minuten"}
# The current value of a setting that reads its "off" (definitions 3.9.0 and later: the frost protection limit's 1.0),
# in the confirmation.
OFF_TEXT = {"en": "off", "fr": "arrêt", "de": "aus", "nl": "uit"}
# What else the device changes with a setting (`side_effects`), by the name of the setting: in the confirmation, when it
# could not be read, or may not be written, so that `put_back.py` cannot put it back.
NOTE = {
    "en": {"OperatingMode": "Standby and back clears the holiday period of this room unit: the two years read 0 "
                            "afterwards. Note them ({held}) and enter them again once the unit has left Standby.",
           "HeatingCircuitType": "A change of the type can also change other settings of this heating circuit. Note them "
                                 "({held}) and check them afterwards. Set them again only if you go back to the former "
                                 "type: for another type, set values that fit it (floor heating: 50 °C at most)."},
    "fr": {"OperatingMode": "Passer en Standby puis en revenir efface la période de vacances de cette commande "
                            "à distance : les deux années valent ensuite 0. Notez-les ({held}) et saisissez-les de "
                            "nouveau une fois la commande sortie de Standby.",
           "HeatingCircuitType": "Changer le type peut aussi changer d'autres réglages de ce circuit de chauffage. "
                                 "Notez-les ({held}) et vérifiez-les ensuite. Ne les remettez que si vous revenez au type "
                                 "précédent : pour un autre type, réglez des valeurs qui lui conviennent (plancher "
                                 "chauffant : 50 °C au plus)."},
    "de": {"OperatingMode": "Standby und zurück löscht den Urlaubszeitraum dieser Fernbedienstation: Die beiden Jahre "
                            "stehen danach auf 0. Notieren Sie sie ({held}) und geben Sie sie erneut ein, sobald sie "
                            "Standby verlassen hat.",
           "HeatingCircuitType": "Eine Änderung des Typs kann auch andere Einstellungen dieses Heizkreises ändern. "
                                 "Notieren Sie sie ({held}) und prüfen Sie sie danach. Stellen Sie sie nur wieder ein, "
                                 "wenn Sie zum vorherigen Typ zurückkehren: Für einen anderen Typ stellen Sie passende "
                                 "Werte ein (Fußbodenheizung: höchstens 50 °C)."},
    "nl": {"OperatingMode": "Standby en terug wist de vakantieperiode van deze afstandsbedieningseenheid: beide jaren "
                            "staan daarna op 0. Noteer ze ({held}) en voer ze opnieuw in zodra deze Standby heeft verlaten.",
           "HeatingCircuitType": "Een wijziging van het type kan ook andere instellingen van deze stookkring wijzigen. "
                                 "Noteer ze ({held}) en controleer ze daarna. Stel ze alleen opnieuw in als u naar het "
                                 "vorige type terugkeert: stel voor een ander type passende waarden in (vloerverwarming: "
                                 "hoogstens 50 °C)."},
}
# What the clock is set to, in the confirmation of the clock.
CLOCK_TIME = {
    "en": "Home Assistant's time",
    "fr": "l'heure de Home Assistant",
    "de": "die Uhrzeit von Home Assistant",
    "nl": "de tijd van Home Assistant",
}
NOTIFICATION = {
    "en": ("Confirmation needed", "{setting} of {device}: change from {current} to {requested} waits for your "
           "confirmation in [Settings → Repairs](/config/repairs). Nothing has been written. The request expires "
           "after {minutes} minutes."),
    "fr": ("Confirmation demandée", "{setting} de {device} : la modification de {current} à {requested} attend "
           "votre confirmation dans [Paramètres → Réparations](/config/repairs). Rien n'a été écrit. La demande "
           "expire après {minutes} minutes."),
    "de": ("Bestätigung erforderlich",
           "{setting} von {device}: Die Änderung von {current} auf {requested} wartet auf Ihre Bestätigung unter "
           "[Einstellungen → Reparaturen](/config/repairs). Es wurde nichts geschrieben. Die Anfrage läuft nach "
           "{minutes} Minuten ab."),
    "nl": ("Bevestiging nodig",
           "{setting} van {device}: de wijziging van {current} naar {requested} wacht op uw bevestiging in "
           "[Instellingen → Reparaties](/config/repairs). Er is niets geschreven. De aanvraag verloopt na "
           "{minutes} minuten."),
}


def _write_circuits(hub) -> list[str]:
    """Circuits whose write definitions matter: those of the writable messages ebusd loaded as described."""
    return sorted({m.circuit for m in hub.model.messages.values()
                   if m.writable and (m.key in hub.usable or not (m.read or m.passive))})


async def probe_checksum(client, specs: dict[str, WriteSpec], placeholders: dict[str, str]) -> tuple[str, list[str]]:
    """Whether ebusd computes the run-time checksum: "present", "absent" or "unknown", and its answers to the two
    probes (`EbusdClient.probe_write`). Neither probe is sent to the bus: ebusd refuses both before sending."""
    if not specs:
        return "unknown", []
    # the setting of the first write test on a bus (evidence/register-write-crc.md), else the first one
    spec = specs.get(PROBE_SETTING) or specs[sorted(specs)[0]]
    placeholder = placeholders[spec.key]
    value = spec.minimum
    while spec.telegram(value)[8:10] == placeholder and value + spec.step <= spec.maximum:
        value += spec.step  # a value whose checksum differs from the placeholder: the probes must differ
    try:
        correct = await client.probe_write(spec.telegram(value))
        other = await client.probe_write(spec.placeholder_telegram(value, placeholder))
    except EbusdError as err:
        found, answers = "unknown", [str(err)]
    else:
        found, answers = capability(correct, other), [correct, other]
    log = _LOGGER.info if found == "present" else _LOGGER.warning
    log("run-time checksum of ebusd: %s (probe of %s: %s)", found, spec.key, ", ".join(answers))
    return found, answers


async def async_probe_build(hub) -> tuple[str, list[str]]:
    """The run-time checksum probe without the writer (writes not enabled): the write definitions ebusd loaded
    (`find -f -w`) and the two probes. Nothing is sent to the bus."""
    loaded = {circuit: await hub.client.definitions(circuit, write=True) for circuit in _write_circuits(hub)}
    specs, _, placeholders = write_specs(hub.model, loaded)
    specs = {key: spec for key, spec in specs.items() if key in hub.usable}
    return await probe_checksum(hub.client, specs, placeholders)


# The write journal: each change a user asked for (a setting, a day of a program, the clock), kept across restarts
# for the panel, newest last. The user is kept by id and named only when an administrator reads it.
JOURNAL_KEEP = 500
JOURNAL_SAVE_DELAY = 5.0  # seconds: the changes of one program write are saved together


def journal_store(hass: HomeAssistant, entry_id: str) -> Store:
    return Store(hass, 1, f"{DOMAIN}.{entry_id}.journal")


async def async_load_boiler_open(hass: HomeAssistant, entry_id: str) -> Any:
    data = await journal_store(hass, entry_id).async_load()
    return data.get("boiler_open") if isinstance(data, dict) else None


async def async_load_changes(hass: HomeAssistant, entry_id: str) -> list[dict[str, Any]]:
    """The changes of the write journal of an entry, newest last; none from a missing or malformed store."""
    data = await journal_store(hass, entry_id).async_load()
    changes = data.get("changes") if isinstance(data, dict) else None
    return [c for c in changes if isinstance(c, dict)][-JOURNAL_KEEP:] if isinstance(changes, list) else []


class Writer:
    def __init__(self, hass: HomeAssistant, hub, options: dict[str, Any]) -> None:
        self.hass, self.hub = hass, hub
        self.telegram_db: str = options.get(CONF_TELEGRAM_DB) or DEFAULT_TELEGRAM_DB
        # opt-in: writes to the non-boiler controllers no longer need the run-time checksum build (on-site
        # 2026-11-23). Off by default: a stock ebusd still refuses, as before.
        self.allow_stock_writes: bool = bool(options.get(CONF_ALLOW_STOCK_WRITES, False))
        # bus addresses of the boiler automats: never written from here, whatever the metadata, the ebusd,
        # the options (`boiler_writes` hands a setting to the bridge)
        self.boiler_addresses: frozenset[str] = boiler_addresses(hub.model)
        self.switch_on = False
        try:
            limit = hourly_limit(options.get(CONF_MAX_WRITES_PER_HOUR))
        except ValueError as err:  # only possible by editing the stored entry: the safe side
            _LOGGER.warning("option %s ignored (%s): %s writes per hour", CONF_MAX_WRITES_PER_HOUR, err, MAX_PER_HOUR)
            limit = MAX_PER_HOUR
        self.guard = WriteGuard(enabled=False, max_per_hour=limit)
        # the guard's counters, kept across restarts and reloads: a restart must not reset the hourly limit
        self._store: Store = Store(hass, 1, f"{DOMAIN}.{hub.entry.entry_id}.writes")
        self.guard_listeners: list[Callable[[], None]] = []  # told after each write counted
        self.specs: dict[str, WriteSpec] = {}
        self.not_writable: dict[str, str] = {}
        self.placeholders: dict[str, str] = {}
        # circuit of `ROOM_OR_MODULE` -> time.monotonic() of the last version this writer had read from the device
        self._version_read: dict[str, float] = {}
        self.capability = "not checked"
        self.probe_answers: list[str] = []
        self.journal: deque[dict[str, Any]] = deque(maxlen=JOURNAL_SIZE)
        self._journal_store = journal_store(hass, hub.entry.entry_id)
        self.changes: list[dict[str, Any]] = []  # the write journal, persisted (`JOURNAL_KEEP`)
        self._journal_unsaved = False
        self._journal_closed = False
        self.pending: dict[str, Pending] = {}
        self.boiler: BoilerSettings | None = None  # the settings of a boiler a bridge writes (`MqttWriter`)
        self.put_back = PutBack(self)
        self.programs: dict[str, Program] = {}  # programs whose slots the definitions prove writable
        self.last_day_writes: dict[tuple[str, int], dict[str, Any]] = {}  # (program, day) -> last write
        # entity of each setting key, (program, day) and the clock, for the logbook entry of a change
        self.entity_ids: dict[Any, str] = {}
        self.slot_specs: dict[str, SlotSpec] = {}
        # one write at a time from the entities of a platform (number, select, text)
        self.entity_writes: defaultdict[str, asyncio.Lock] = defaultdict(asyncio.Lock)
        self.clock_writable = False  # the date and time broadcast: write conditions and its write definition
        self.last_clock: clock.Broadcast | None = None
        # clock and sleep of the clock broadcast, replaced by the tests
        self._now: Callable[[], datetime] = dt_util.now
        self._sleep: Callable[[float], Any] = asyncio.sleep

    # ---- start-up -------------------------------------------------------------------------------------------

    async def async_setup(self) -> None:
        """Load the write definitions ebusd has, build the specs, probe the run-time checksum. Nothing is sent to
        the bus (`find` and two probes that ebusd refuses before sending) but one read of the software version of the
        room units a heating module may answer for (`ROOM_OR_MODULE`)."""
        self.guard.restore(await self._store.async_load())
        self.changes = await async_load_changes(self.hass, self.hub.entry.entry_id)
        loaded = {circuit: await self.hub.client.definitions(circuit, write=True)
                  for circuit in _write_circuits(self.hub)}
        specs, refused, self.placeholders = write_specs(self.hub.model, loaded)
        self.specs = {key: spec for key, spec in specs.items() if key in self.hub.usable}
        # a setting of a boiler that is not on this bus is no setting left read only
        self.not_writable = {r.key: r.reason for r in refused if r.reason != BOILER_REASON or r.key in self.hub.usable}
        for key in specs.keys() - self.specs.keys():
            self.not_writable[key] = "its read definition differs from the metadata"
        # the file ebusd loaded for the device holds part of its circuit (`subset_files`): it leaves these
        # settings out, or reads them without a write line, on purpose (companion contract, "A file that holds part
        # of its circuit")
        for key in self.not_writable.keys() & self.hub.omitted:
            self.not_writable[key] = "left out of the file ebusd loaded for this device"
        for key in self.not_writable.keys() & self.hub.unwritten:
            self.not_writable[key] = "read only in the file ebusd loaded for this device"
        quiet = self.hub.omitted | self.hub.unwritten
        not_offered = {r.key for r in refused if not r.exposed}
        for key, reason in self.not_writable.items():
            if key in not_offered:
                continue
            # a setting the definitions give no range (its meaning is open), or one of a boiler: read-only as intended, not a problem;
            # it is listed in the diagnostics and on the panel's definitions page
            log = _LOGGER.debug if reason in ("no range", BOILER_REASON) or key in quiet else _LOGGER.warning
            log("%s stays read-only: %s", key, reason)
        programs, slots, refused_programs = program_specs(self.hub.model, loaded)
        self.programs = {key: program for key, program in programs.items()
                         if all(k in self.hub.usable for day in program.slots.values() for k in day)}
        self.slot_specs = {key: spec for key, spec in slots.items()
                           if any(key in day for p in self.programs.values() for day in p.slots.values())}
        # the placeholder checksum byte of each program slot (as for the settings), so that a stock ebusd gets
        # the write with the byte it expects. The slot's write definition carries it as `id[:2]`.
        for key, spec in self.slot_specs.items():
            message = self.hub.model.messages[key]
            definition = next((d for d in loaded.get(spec.circuit, [])
                               if d.name == message.name and d.direction == "w"), None)
            if definition is not None:
                self.placeholders[key] = definition.id[:2].lower()
        for reason in refused_programs:
            group = self.hub.model.groups.get(reason.split(":", 1)[0])
            log = _LOGGER.debug if group is not None and set(group.members) <= quiet else _LOGGER.warning
            log("program stays read-only: %s", reason)
        message = self.hub.model.messages.get(CLOCK_KEY)
        self.clock_writable = bool(
            message is not None and message.write is not None and message.write.source == "31"
            and any(d.name == "Datetime" and d.direction == "w" and d.zz.lower() == "fe" and d.pbsb == "0700"
                    for d in loaded.get("broadcast", [])))
        not_offered -= {key for p in self.programs.values() for day in p.slots.values() for key in day}
        not_offered.discard(CLOCK_KEY if self.clock_writable else "")
        for key in set(self.slot_specs) | ({CLOCK_KEY} if self.clock_writable else set()):
            self.not_writable.pop(key, None)
        if not_offered:
            _LOGGER.debug("writes not offered by this version: %s", ", ".join(sorted(not_offered)))
        await self.async_probe()
        for circuit, version in ROOM_OR_MODULE.items():
            if self._offers(circuit) and (self.hub.reading(version) is None or version in self.hub.restored):
                await self._read_version(circuit, starting=True)
        self._watch_versions()
        await self.put_back.async_setup()

    async def async_probe(self) -> str:
        self.capability, self.probe_answers = await probe_checksum(self.hub.client, self.specs, self.placeholders)
        return self.capability

    # ---- room unit or heating module (`ROOM_OR_MODULE`) -------------------------------------------------------

    def _offers(self, circuit: str) -> bool:
        return any(spec.circuit == circuit for spec in self.specs.values()) \
            or any(program.circuit == circuit for program in self.programs.values())

    def heating_module(self, circuit: str) -> bool:
        """Whether the device answering for this room unit said it is a heating module."""
        return self.hub.heating_module(circuit)

    def _watch_versions(self) -> None:
        """Withdraw the writes of a room unit as soon as its version, read before or later, says it is a module."""
        for version in ROOM_OR_MODULE.values():
            self._on_reading(version)
        self.hub.async_observe(self._on_reading)

    @callback
    def _on_reading(self, key: str | None) -> None:
        circuit = next((c for c, version in ROOM_OR_MODULE.items() if version == key), None)
        if circuit is None or not self._offers(circuit) or not self.heating_module(circuit):
            return
        settings = [key for key, spec in self.specs.items() if spec.circuit == circuit]
        for key in settings:
            del self.specs[key]
            self.not_writable[key] = MODULE_REASON
        programs = [p for p in self.programs.values() if p.circuit == circuit]
        for program in programs:
            del self.programs[program.key]
        for pending in [p for p in self.pending.values() if p.key in settings]:
            self._drop_pending(pending.id)
        _LOGGER.warning("%s: %s (%s %s): its settings and programs stay read-only", circuit, MODULE_REASON,
                        ROOM_OR_MODULE[circuit], self.hub.reading(ROOM_OR_MODULE[circuit])[0])
        for key in [*settings, *(k for p in programs for day in p.slots.values() for k in day)]:
            self.hub.notify(key)  # its entities, created before the version was read, are no longer available

    async def _read_version(self, circuit: str, starting: bool = False) -> None:
        """Ask the device itself for its version; without an answer it stays unknown. `starting`: before the reader's
        first pass, which does not ask for it again."""
        message = self.hub.model.messages.get(ROOM_OR_MODULE[circuit])
        if message is None or message.key not in self.hub.usable:
            return
        try:
            await self.hub.async_bus_slot()
            name = self.hub.ebusd_name(message)
            values = await (self.hub.client.read(*name, 0) if starting else self.hub.client.read_from_bus(*name))
        except EbusdError as err:
            _LOGGER.info("%s not read (%s): asked again before a write", message.key, err)
            return
        self.hub.store(message.key, values)
        self._version_read[circuit] = time.monotonic()
        if starting:
            self.hub.read_before_the_first_pass(message.key)

    async def _check_room_unit(self, circuit: str, setting: str) -> None:
        """Nothing is written to a room unit before the device said it is one, a few minutes ago at most: a heating
        module may have taken its place while everything runs. A version from ebusd's cache, or repeated by the bridge,
        says nothing of that: only one this writer asked of the device counts."""
        if circuit not in ROOM_OR_MODULE:
            return
        version = ROOM_OR_MODULE[circuit]

        def recent() -> bool:
            read = self._version_read.get(circuit)
            return read is not None and time.monotonic() - read < VERSION_MAX_AGE and self.hub.reading(version) is not None

        if not self.heating_module(circuit) and not recent():
            await self._read_version(circuit)
        if not self.heating_module(circuit) and not recent():
            raise WriteRefused("version_unread", version=version)
        if self.heating_module(circuit):
            raise WriteRefused("heating_module", setting=setting)

    # ---- state ----------------------------------------------------------------------------------------------

    async def _save_guard(self) -> None:
        """Saved before the write is sent, so that a restart right after it still counts it. The entities that
        show the counters (the write switch's `writes_last_hour`) are told."""
        await self._store.async_save(self.guard.export())
        for update in list(self.guard_listeners):
            update()

    def set_switch(self, on: bool) -> None:
        self.switch_on = on
        self.guard.enabled = on

    def start_off(self) -> None:
        """Writes are off after every start and reload."""
        self.set_switch(False)

    def _stock_write_allowed(self, spec: WriteSpec) -> bool:
        """Whether a write may go without the run-time checksum build: only a stock ebusd (`capability ==
        "absent"`), only with the option on. A boiler automat is refused before (`_refuse_boiler`). `capability == "unknown"` or
        "not checked" is never allowed — fail safe when the probe could not classify the build."""
        return self.capability == "absent" and self.allow_stock_writes and spec.zz.lower() not in self.boiler_addresses

    def _refuse_boiler(self, spec: WriteSpec | None, key: str) -> None:
        """Nothing is written to a boiler, whatever the metadata says and whatever carries the write. No spec is built for
        one (`write_specs`, `program_specs` and their like for the bridge): this holds should one exist all the same."""
        message = self.hub.model.messages.get(key)
        addresses = {spec.zz.lower()} if spec is not None else set()
        if message is not None:
            addresses.add(message.address.lower())
        if addresses & self.boiler_addresses:
            raise WriteRefused("boiler_never_written", setting=key)

    def _telegram(self, spec: WriteSpec, value: float) -> str:
        """The telegram to hand ebusd: the correct checksum on a build that computes it; the placeholder checksum
        of the definition on a stock ebusd, which is the byte it put on the bus in the on-site validation."""
        placeholder = self.placeholders.get(spec.key)
        if self.capability != "present" and placeholder is not None:
            return spec.placeholder_telegram(value, placeholder)
        return spec.telegram(value)

    def _check_static(self, spec: WriteSpec | None, key: str, value: float, language: str | None = None) -> WriteSpec:
        """Gates that need no request to the bus; a refusal names the entries of a value list in `language`."""
        language = language or self._language()
        if not self.switch_on:
            raise WriteRefused("switch_off")
        self._refuse_boiler(spec, key)
        if spec is None and self.heating_module(key.partition("/")[0]) and self.not_writable.get(key) == MODULE_REASON:
            raise WriteRefused("heating_module", setting=key)
        if spec is None:
            raise WriteRefused("not_writable", setting=key, reason=self.not_writable.get(key, "no write conditions"))
        if self.capability != "present" and not self._stock_write_allowed(spec):
            if self.capability == "absent":
                raise WriteRefused("capability_absent")
            raise WriteRefused("capability_unknown", reason=", ".join(self.probe_answers) or self.capability)
        if not self.hub.available:
            raise WriteRefused(self.hub.away)
        if spec.source == "31" and self.hub.own_address != "31":
            raise WriteRefused("source_not_own", setting=key, own=self.hub.own_address or "-")
        if spec.values is not None:  # a choice: its entries, not the numbers between the first and the last
            if value not in spec.values:
                raise WriteRefused("value_not_writable", allowed=self._allowed(spec, language),
                                   value=_text(spec, value, language) if value in (spec.read_values or {})
                                   else f"{value:g}")
            return spec
        if isinstance(spec, TimeSpec):
            value_text, minimum, maximum = (spec.shown(v) for v in (value, spec.minimum, spec.maximum))
            in_range = spec.minimum <= value <= spec.maximum or not spec.on_step(value)  # 23:50: refused as no quarter
        else:
            value_text, minimum, maximum = (f"{v:g}" for v in (value, spec.minimum, spec.maximum))
            in_range = spec.minimum <= value <= spec.maximum
        if not in_range:
            raise WriteRefused("out_of_bounds", value=value_text, minimum=minimum, maximum=maximum)
        if not spec.on_step(value):
            raise WriteRefused("off_step", value=value_text, step=self._step(spec, language), minimum=minimum)
        return spec

    @staticmethod
    def _step(spec: WriteSpec, language: str) -> str:
        return TIME_STEP[language] if isinstance(spec, TimeSpec) else f"{spec.step:g}"

    def spec_of(self, key: str) -> WriteSpec | None:
        """The setting `key` as it can be written, one of a boiler through the bridge included."""
        return self.specs.get(key) or (self.boiler.specs.get(key) if self.boiler is not None else None)

    # ---- requests from the entities -------------------------------------------------------------------------

    async def async_request(self, key: str, value: float, user_id: str | None, inline: bool = False,
                            language: str | None = None) -> dict[str, Any] | None:
        """A user set a setting. Comfort: written now. Regulation: a confirmation is created and
        ConfirmationPending raised: a repair (an entity), or `inline`, for the panel's own dialog, in the
        `language` of its user."""
        if self.boiler is not None and key in self.boiler.specs:
            self.boiler.ask(key, value, user_id, inline, language or self._language())  # raises
        spec = self._check_static(self.specs.get(key), key, value, language)
        await self._check_room_unit(spec.circuit, key)
        if not self.needs_confirmation(spec):
            return await self.async_write(key, value, user_id)
        return await self._ask(spec, value, user_id, inline, language)

    def needs_confirmation(self, spec: WriteSpec) -> bool:
        """A regulation setting, or one the bridge takes on its installer topic only (a bridge on other definitions
        than this entry's: 3.9 holds the holiday dates installer, 4.0 user): confirmed before it is written."""
        return spec.risk != "comfort" or self.hub.installer_topic(spec)

    async def _ask(self, spec: WriteSpec, value: float, user_id: str | None, inline: bool = False,
                   language: str | None = None) -> None:
        """Create the confirmation. What the device may change by itself is read from it first, since what is put back
        after the change is stated there (`put_back.py`), and a setting is otherwise read every few hours only."""
        plan, note = await self.put_back.async_plan(spec, value, language or self._language())
        self._create_pending(spec, value, user_id, inline, language, plan, note)

    def read_since(self, key: str, asked: float) -> bool:
        """Whether the device itself answered this message after `asked` (time.time())."""
        held = self.hub.readings.get(key)
        return held is not None and held.read >= asked

    async def settle(self) -> None:
        """Wait until the device has changed what it changes by itself."""
        await asyncio.sleep(SIDE_EFFECT_DELAY)

    def _read_again(self, spec: WriteSpec, value: float, before: float | None) -> None:
        """After a write: what the device may have changed with it is read again, and shown, a little later; the devices
        that repeat those values (`shared_with`) too. Nothing is written back here: a confirmed change whose
        confirmation states what follows is followed by `put_back.py`."""
        if self.put_back.follows(spec.key):
            return
        keys = {m.key for m in side_effects(spec, value, self.hub.model, before)}
        # the copies of this setting on another device (its page may be where it was changed), and of those
        keys |= {m.key for m in self.hub.model.messages.values() if m.shared_with in {spec.key, *keys} and m.key in self.hub.usable}
        if not keys:
            return

        async def read() -> None:
            await self.settle()
            await self.hub.async_read_now(sorted(keys))

        self.hub.entry.async_create_background_task(self.hass, read(), f"weishaupt read after {spec.key}")

    def _create_pending(self, spec: WriteSpec, value: float, user_id: str | None, inline: bool = False,
                        language: str | None = None, plan: Plan | None = None, note: str = "") -> None:
        for old in [p for p in self.pending.values() if p.key == spec.key]:
            self._drop_pending(old.id)
        pending = Pending(uuid.uuid4().hex[:12], spec.key, value, user_id, time.time(), plan=plan)
        reading = self.hub.reading(spec.key)
        message = self.hub.model.messages[spec.key]
        language = language or self._language()
        device = self.hub.model.devices[message.device]
        pending.placeholders = {
            "setting": message.label.get(language, message.label["en"]),
            "device": device.label.get(language, device.label["en"]),
            "current": self._current(spec, reading, language, message),
            "requested": _text(spec, value, language),
            "minimum": _text(spec, spec.minimum, language), "maximum": _text(spec, spec.maximum, language),
            "allowed": self._allowed(spec, language),
            "step": self._step(spec, language),
            "address": spec.zz, "register": spec.shown_register,
            "source": spec.source, "source_text": SOURCE_TEXT[language][spec.source],
            "minutes": str(PENDING_TTL // 60),
            "about": self._about(message, language), "note": note,
        }
        self.pending[pending.id] = pending
        if inline:  # the panel asks in its own dialog, then calls async_confirm: no repair, no notification
            _LOGGER.info("change of %s to %s waits for its confirmation in the panel", spec.key, spec.shown(value))
            raise ConfirmationPending("", pending.placeholders, pending.id)
        issue_id = self.issue_id(pending.id)
        ir.async_create_issue(
            self.hass, DOMAIN, issue_id, is_fixable=True, is_persistent=False, severity=ir.IssueSeverity.WARNING,
            translation_key="confirm_write", translation_placeholders=pending.placeholders,
            data={"entry_id": self.hub.entry.entry_id, "pending": pending.id})
        title, text = NOTIFICATION[language]
        persistent_notification.async_create(self.hass, text.format(**pending.placeholders), title,
                                             self._notification_id(spec.key))
        _LOGGER.info("change of %s to %s waits for its confirmation (repair %s)", spec.key, spec.shown(value),
                     issue_id)
        raise ConfirmationPending(issue_id, pending.placeholders, pending.id)

    @staticmethod
    def _about(message: Message, language: str) -> str:
        """What the definitions say of the setting (`description` of the metadata: what it acts on, what to check), as a
        sentence; empty when that is no more than its name."""
        text = in_language(message.description or {}, language).strip()
        if not text or text.casefold() == in_language(message.label, language).strip().casefold():
            return ""
        return text[0].upper() + text[1:] + ("" if text.endswith((".", "!", "?")) else ".")

    @staticmethod
    def _current(spec: WriteSpec, reading: tuple[str, ...] | None, language: str,
                 message: Message | None = None) -> str:
        raw = spec.raw_of_text(reading[0]) if reading and reading[0] not in ("", "-") else None
        if raw is None:
            return "-"
        fld = single_setting(message) if message is not None else None
        if fld is not None and fld.is_off(spec.value_of(raw)):
            return OFF_TEXT.get(language, OFF_TEXT["en"])
        return _text(spec, spec.value_of(raw), language)

    @staticmethod
    def _allowed(spec: WriteSpec, language: str) -> str:
        """The values the setting takes: its range and step, or the entries of its value list that may be written."""
        if spec.values is not None:
            return ", ".join(_text(spec, raw, language) for raw in sorted(spec.values))
        word, step = RANGE_WORDS[language]
        return f"{_text(spec, spec.minimum)} {word} {_text(spec, spec.maximum)}, {step} {Writer._step(spec, language)}"

    def _language(self) -> str:
        return language_of(self.hass.config.language)

    def _notification_id(self, key: str) -> str:
        return f"{DOMAIN}_confirm_{self.hub.entry.entry_id}_{key.replace('/', '_')}"

    def pending_for(self, key: str) -> Pending | None:
        return next((p for p in self.pending.values() if p.key == key), None)

    def issue_id(self, pending_id: str) -> str:
        return f"confirm_write_{self.hub.entry.entry_id}_{pending_id}"

    def _drop_pending(self, pending_id: str) -> None:
        pending = self.pending.pop(pending_id, None)
        if pending is not None:
            ir.async_delete_issue(self.hass, DOMAIN, self.issue_id(pending_id))
            persistent_notification.async_dismiss(self.hass, self._notification_id(pending.key))
            self.hub.notify(pending.key)

    def drop_pending(self, pending_id: str) -> bool:
        """A change the user withdrew (the panel's dialog cancelled): nothing is written."""
        found = pending_id in self.pending
        self._drop_pending(pending_id)
        return found

    def drop_all_pending(self) -> None:
        for pending_id in list(self.pending):
            self._drop_pending(pending_id)

    async def async_confirm(self, pending_id: str, user_id: str | None) -> dict[str, Any]:
        """The confirmation of a regulation setting, from the repair flow."""
        pending = self.pending.pop(pending_id, None)
        ir.async_delete_issue(self.hass, DOMAIN, self.issue_id(pending_id))
        if pending is not None:
            persistent_notification.async_dismiss(self.hass, self._notification_id(pending.key))
        if pending is None or time.time() - pending.created > PENDING_TTL:
            raise WriteFailed("expired", minutes=PENDING_TTL // 60)
        if pending.key == CLOCK_KEY:
            return await self.async_set_clock(user_id or pending.user_id)
        user_id = user_id or pending.user_id

        def write() -> Awaitable[dict[str, Any]]:
            return self.async_write(pending.key, pending.value, user_id, confirmed=True)

        return await (write() if pending.plan is None else self.put_back.async_change(pending.plan, write, user_id))

    # ---- the write ------------------------------------------------------------------------------------------

    async def _read(self, spec: WriteSpec) -> tuple[tuple[str, ...], int]:
        await self.hub.async_bus_slot()
        values = signed_values(self.hub.model.messages[spec.key],
                               await self.hub.client.read_from_bus(spec.circuit, spec.name))
        raw = spec.raw_of_values(values)  # None for a register without value: nothing is written over it
        if raw is None:
            raise EbusdError(f"answer {';'.join(values)!r}")
        return values, raw

    async def _read_linked(self, other: LinkedSetting) -> float:
        """What the device holds for a setting that bounds another; without a value the write is refused."""
        if other.message is None:
            raise WriteRefused("linked_unknown", other=other.key)
        await self.hub.async_bus_slot()
        try:
            values = await self.hub.client.read_from_bus(other.circuit, other.name)
        except EbusdError as err:
            raise WriteRefused("linked_unknown", other=other.key) from err
        bound = other.value(signed_values(other.message, values))
        if bound is None:
            raise WriteRefused("linked_unknown", other=other.key)
        return bound

    async def async_write(self, key: str, value: float, user_id: str | None,
                          confirmed: bool = False) -> dict[str, Any]:
        spec = self._check_static(self.specs.get(key), key, value)
        if self.needs_confirmation(spec) and not confirmed:
            return await self._ask(spec, value, user_id)  # raises
        await self._check_room_unit(spec.circuit, key)
        try:
            _, before = await self._read(spec)
        except EbusdError as err:
            raise WriteRefused("read_failed", setting=key, reason=err) from err
        low, high = spec.minimum, spec.maximum
        below, above = linked(spec, self.hub.model)
        for other, is_floor in ((below, True), (above, False)):
            if other is None:
                continue
            bound = await self._read_linked(other)
            low, high = (max(low, bound), high) if is_floor else (low, min(high, bound))
        source = spec.ebusd_source
        service_tool = None
        if source == "ff":
            service_tool = await self.hass.async_add_executor_job(read_service_tool_state, self.telegram_db)
        self.guard.check(spec.register_id, value, low, high, source, service_tool)

        entry = await self._send(spec, value, before, user_id, confirmed)
        if entry["result"] == "ok":
            self._read_again(spec, value, spec.value_of(before))
        return entry

    async def _send(self, spec: WriteSpec, value: float, before: int, user_id: str | None,
                    confirmed: bool) -> dict[str, Any]:
        """Send a write the guard accepted (the caller ran `guard.check`), read it back, trace it."""
        key, source = spec.key, spec.ebusd_source
        raw = spec.raw(value)
        telegram = self._telegram(spec, value)
        entry: dict[str, Any] = {
            "time": time.time(), "key": key, "register": spec.register_id, "source": spec.source,
            "risk": spec.risk, "confirmed": confirmed, "user_id": user_id, "before": spec.shown(spec.value_of(before)),
            "requested": spec.shown(value), "telegram": telegram, "read_back": None, "result": None,
            # the whole frame as it goes on the bus: source address first (ff, or ebusd's own address)
            "frame": f"{source or self.hub.own_address or ''}{telegram}"}
        if raw == before:
            entry["result"] = "unchanged"
            self._trace(spec, entry)
            return entry
        self.guard.record(spec.register_id, source)
        await self._save_guard()
        await self.hub.async_bus_slot()
        try:
            answer = await self.hub.client.write_register(spec.circuit, telegram, source)
        except EbusdError as err:
            entry["result"] = _result_of(err)
            entry["error"] = str(err)
            self._trace(spec, entry)
            raise _not_written(key, err) from err
        entry["answer"] = answer
        try:
            values, back = await self._read(spec)
        except EbusdError as err:
            entry["result"] = "no read-back"
            entry["error"] = str(err)
            self._trace(spec, entry)
            raise WriteFailed("no_read_back", setting=key, reason=err) from err
        entry["read_back"] = spec.shown(spec.value_of(back))
        self.hub.store(key, values)
        entry["result"] = "ok" if back == raw else ("not taken" if back == before else "different")
        self._trace(spec, entry)
        if back != raw:
            raise WriteFailed("not_taken", setting=key, requested=_text(spec, value, self._language()),
                             read_back=_text(spec, spec.value_of(back), self._language()))
        return entry

    # ---- weekly programs (comfort: no confirmation) ---------------------------------------------------------

    def program_day(self, program: Program, day: int) -> str | None:
        """The text of a day from the last readings of its three slots, None while one is unknown."""
        ranges = []
        for key in program.day_keys(day):
            values = self.hub.reading(key)
            raw = self.slot_specs[key].raw_of_values(values) if values else None
            if raw is None:
                return None
            if (found := range_of_raw(raw)) is not None:
                ranges.append(found)
        return format_day(sorted(ranges))

    def _program(self, program_key: str) -> Program | None:
        """The program to write, None when it is not offered; a refusal of its own on a boiler and on a heating module."""
        program = self.programs.get(program_key)
        group = self.hub.model.groups.get(program_key)
        for key in group.members if group is not None else ():
            self._refuse_boiler(self.slot_specs.get(key), key)
        circuit = program_key.partition("/")[0]
        if program is None and self.heating_module(circuit):
            raise WriteRefused("heating_module", setting=program_key)
        return program

    async def async_write_day(self, program_key: str, day: int, text: str, user_id: str | None) -> dict[str, Any]:
        """Write one day of a program: its three slots, read back."""
        return await self.async_set_program(program_key, {day: text}, user_id)

    async def async_set_program(self, program_key: str, days: dict[int, str],
                                user_id: str | None) -> dict[str, Any]:
        """Write days of a program (day 1 = Monday -> text). Every text is checked first, then the slots are read
        from the device; only the slots that change are written, three at most a day, 21 for a whole week. When
        they are more than the writes left within the hour, nothing is written. A failure stops the rest."""
        program = self._program(program_key)
        if program is None:
            raise WriteRefused("not_writable", setting=program_key,
                               reason="the definitions prove no write of this program on this device")
        wanted: dict[int, list[int]] = {}
        language = self._language()
        for day, text in sorted(days.items()):
            try:
                wanted[day] = raws_of_day(parse_day(text))
            except DayError as err:
                raise WriteRefused(f"bad_day_{err.code}", day=DAY_NAMES[language][day - 1], part=err.part) from err
        first = self.slot_specs[program.day_keys(1)[0]]
        self._check_static(first, first.key, 0)
        await self._check_room_unit(program.circuit, program_key)
        changes: list[tuple[SlotSpec, int, int]] = []
        before_days: dict[int, str] = {}
        for day, raws in wanted.items():
            for key, raw in zip(program.day_keys(day), raws):
                spec = self.slot_specs[key]
                try:
                    values, before = await self._read(spec)
                except EbusdError as err:
                    raise WriteRefused("read_failed", setting=key, reason=err) from err
                self.hub.store(key, values)  # a fresh reading: the day shows it, written or not
                if raw != before:
                    changes.append((spec, raw, before))
            before_days[day] = self.program_day(program, day) or "?"
        left = self.guard.max_per_hour - self.guard.writes_last_hour()
        if len(changes) > left:
            raise WriteRefused("program_limit", needed=len(changes), left=left, limit=self.guard.max_per_hour)
        done: list[dict[str, Any]] = []
        for spec, raw, before in changes:
            service_tool = None
            if spec.ebusd_source == "ff":
                service_tool = await self.hass.async_add_executor_job(read_service_tool_state, self.telegram_db)
            try:
                self.guard.check(spec.register_id, raw, 0, 0xFFFF, spec.ebusd_source, service_tool)
                done.append(await self._send(spec, raw, before, user_id, False))
            except (WriteRefused, WriteFailed) as err:
                self._log_program(program, wanted, before_days, done, f"stopped: {err}", user_id)
                self._notify_program_failure(program, len(done), len(changes), err)
                raise WriteFailed("program_partial", written=len(done), total=len(changes), reason=err) from err
        self._log_program(program, wanted, before_days, done, "read back ok" if done else "nothing to write", user_id)
        return {"program": program_key, "written": len(done), "unchanged": 3 * len(wanted) - len(changes),
                "slots": [entry["key"] for entry in done]}

    def _log_program(self, program: Program, wanted: dict[int, list[int]], before: dict[int, str],
                     done: list[dict[str, Any]], result: str, user_id: str | None = None) -> None:
        """One info line per day of a program write: device, program, day, before -> after, the frames sent."""
        device = self.hub.model.devices[program.device].label["en"]
        for day, raws in wanted.items():
            keys = program.day_keys(day)
            frames = [e["frame"] for e in done if e["key"] in keys]
            after = format_day(sorted(r for r in map(range_of_raw, raws) if r is not None))
            _LOGGER.info("PROGRAM %s %s %s: %s -> %s, frames %s: %s", device, program.label["en"],
                         DAY_NAMES["en"][day - 1], before.get(day, "?"), after, ", ".join(frames) or "none", result)
            self.last_day_writes[(program.key, day)] = {
                "time": dt_util.now().isoformat(timespec="seconds"), "before": before.get(day, "?"), "after": after,
                "frames": frames, "result": result}
            # the day as read back from the device: the slots written were each read after their write
            self._change((program.key, day), before.get(day, "?"), after, frames, result, user_id,
                         self.program_day(program, day) if frames else None)
            self.hub.notify(keys[0])  # the text shows its new attribute

    def _notify_program_failure(self, program: Program, written: int, total: int, err: Exception) -> None:
        """A short persistent notification when a program was not written, or only in part. None on success: the
        new value of the day is the feedback, and the log has the details."""
        language = self._language()
        device = self.hub.model.devices[program.device]
        title, text = PROGRAM_FAILURE[language]
        persistent_notification.async_create(
            self.hass, text.format(program=program.label.get(language, program.label["en"]),
                                   device=device.label.get(language, device.label["en"]),
                                   written=written, total=total, reason=err),
            title, f"{DOMAIN}_program_{self.hub.entry.entry_id}_{program.key.replace('/', '_')}")

    # ---- the clock (regulation: confirmation) ---------------------------------------------------------------

    async def async_clock_offset(self) -> float | None:
        """Seconds the clock master is ahead of ebusd's host clock, from its last broadcast in ebusd's cache."""
        broadcast = clock.parse_find(await self.hub.client.last_broadcast_of_clock())
        if broadcast is not None and broadcast.source != self.hub.own_address:
            self.last_clock = broadcast
        if broadcast is None:
            return None
        return clock.offset(broadcast, self.hub.own_address, self._now().replace(tzinfo=None))

    def _check_clock(self) -> None:
        if not self.switch_on:
            raise WriteRefused("switch_off")
        if not self.clock_writable:
            raise WriteRefused("not_writable", setting=CLOCK_KEY, reason="no write definition of the broadcast")
        if not self.hub.available:
            raise WriteRefused(self.hub.away)
        if self.hub.own_address != "31":
            raise WriteRefused("source_not_own", setting=CLOCK_KEY, own=self.hub.own_address or "-")

    def _clock_lead(self) -> float:
        """Seconds before second 00 from which the bus is kept quiet: the time an answer may still take, and the gap."""
        return self.hub.client.timeout + self.hub.request_gap + 0.1

    def clock_target(self) -> datetime:
        """The minute the clock is sent at: the next one, or the one after when a request already waiting for its answer
        could last beyond second 00, and the broadcast be given up as late."""
        now = self._now()
        target = clock.next_minute(now)
        return target if (target - now).total_seconds() >= self._clock_lead() else target + timedelta(minutes=1)

    async def async_request_clock(self, user_id: str | None, inline: bool = False,
                                  language: str | None = None) -> None:
        """The set-clock button: a regulation write, so a confirmation first. Raises ConfirmationPending: a repair,
        or `inline` for the panel's own dialog."""
        self._check_clock()
        try:
            offset = await self.async_clock_offset()
        except EbusdError:
            offset = None
        for old in [p for p in self.pending.values() if p.key == CLOCK_KEY]:
            self._drop_pending(old.id)
        language = language or self._language()
        message = self.hub.model.messages[CLOCK_KEY]
        device = self.hub.model.devices[message.device]
        pending = Pending(uuid.uuid4().hex[:12], CLOCK_KEY, 0, user_id, time.time())
        pending.placeholders = {
            "setting": message.label.get(language, message.label["en"]),
            "device": device.label.get(language, device.label["en"]),
            "current": "-" if offset is None else f"{offset:+.0f} s",
            "requested": CLOCK_TIME[language],
            "address": "fe", "register": "07 00", "source": "31",
            "source_text": SOURCE_TEXT[language]["31"], "late": f"{clock.LATE:g}",
            "lead": str(round(self._clock_lead())),
            "minutes": str(PENDING_TTL // 60)}
        self.pending[pending.id] = pending
        if inline:
            pending.placeholders["send_at"] = self.clock_target().strftime("%H:%M:%S")
            raise ConfirmationPending("", pending.placeholders, pending.id)
        issue_id = self.issue_id(pending.id)
        ir.async_create_issue(
            self.hass, DOMAIN, issue_id, is_fixable=True, is_persistent=False, severity=ir.IssueSeverity.WARNING,
            translation_key="confirm_clock", translation_placeholders=pending.placeholders,
            data={"entry_id": self.hub.entry.entry_id, "pending": pending.id})
        title, text = NOTIFICATION[language]
        persistent_notification.async_create(self.hass, text.format(**pending.placeholders), title,
                                             self._notification_id(CLOCK_KEY))
        raise ConfirmationPending(issue_id, pending.placeholders, pending.id)

    async def async_set_clock(self, user_id: str | None) -> dict[str, Any]:
        """Send Home Assistant's time at second 00 of `clock_target`, or nothing: if the connection to ebusd is
        not free within `clock.LATE` seconds of second 00, the broadcast is given up rather than sent late."""
        self._check_clock()
        self.guard.check(CLOCK_REGISTER, 0, 0, 0, None)
        target = self.clock_target()
        outside = self.last_clock.outside if self.last_clock else 0.0
        telegram = clock.telegram(target, outside)
        entry: dict[str, Any] = {
            "time": time.time(), "key": CLOCK_KEY, "register": CLOCK_REGISTER, "source": "31", "risk": "regulation",
            "confirmed": True, "user_id": user_id, "before": None, "requested": target.strftime("%H:%M:%S"),
            "telegram": telegram, "read_back": None, "result": None, "frame": f"31{telegram}"}
        # keep the bus quiet before second 00: for a request still waiting for its answer then, and the gap after it
        lead = (target - self._now()).total_seconds() - self._clock_lead()
        if lead > 0:
            await self._sleep(lead)
        deadline = target.timestamp() + clock.LATE
        try:
            async with self.hub.async_bus_reserved():
                wait = (target - self._now()).total_seconds()
                if wait > 0:
                    await self._sleep(wait)
                self.guard.record(CLOCK_REGISTER, None)
                await self._save_guard()
                entry["answer"] = await self.hub.client.write_broadcast(
                    telegram, lambda: self._now().timestamp() <= deadline)
        except EbusdLate as err:
            entry["result"] = "given up"
            self._trace_clock(entry)
            raise WriteFailed("clock_late", late=f"{clock.LATE:g}") from err
        except EbusdError as err:
            entry["result"] = _result_of(err)
            entry["error"] = str(err)
            self._trace_clock(entry)
            raise _not_written(CLOCK_KEY, err) from err
        entry["result"] = "sent"
        entry["late"] = round(self._now().timestamp() - target.timestamp(), 3)
        self._trace_clock(entry)
        return entry

    def _trace_clock(self, entry: dict[str, Any]) -> None:
        self.journal.append(entry)
        level = logging.INFO if entry["result"] == "sent" else logging.WARNING
        _LOGGER.log(level, "CLOCK %s (telegram %s from 31): %s", entry["requested"], entry["telegram"],
                    entry["result"])
        self.hass.bus.async_fire(EVENT_WRITE, {"entry_id": self.hub.entry.entry_id} | entry)
        sent = entry["result"] not in ("not sent", "given up")
        self._change(CLOCK_KEY, None, entry["requested"], [entry["frame"]] if sent else [], entry["result"],
                     entry.get("user_id"))

    def _change(self, target: Any, before: str | None, after: str, frames: list[str], result: str,
                user_id: str | None = None, read_back: str | None = None) -> None:
        """One event per change a user asked for, which the logbook shows on the entity (logbook.py): visible
        without any log setting. A program day is one change, whatever the number of its slots written. The same
        change goes to the write journal, kept across restarts: before -> after, the frames, the value read back,
        the result, the time and the user (by id)."""
        key, day = target if isinstance(target, tuple) else (target, None)
        writer = self
        if self._journal_closed:  # a write under way when the entry was reloaded: the journal is the new writer's
            writer = getattr(getattr(self.hub.entry, "runtime_data", None), "writer", None) or self
        writer.changes.append({"time": round(time.time(), 3), "key": key, "day": day, "before": before, "after": after,
                             "frames": list(frames), "read_back": read_back, "result": result, "user_id": user_id})
        del writer.changes[:-JOURNAL_KEEP]
        writer.mark_journal()
        language = self._language()
        words = RESULT_TEXT[language]
        text = after if before is None else f"{before} → {after}"
        if frames:
            text += f" ({', '.join(frames)})"
        self.hass.bus.async_fire(EVENT_CHANGE, {
            "entry_id": self.hub.entry.entry_id, "entity_id": self.entity_ids.get(target),
            "message": f"{text}: {words.get(result, result)}"})

    def mark_journal(self) -> None:
        if self._journal_closed:
            return
        self._journal_unsaved = True
        self._journal_store.async_delay_save(self._journal_data, JOURNAL_SAVE_DELAY)

    def _journal_data(self) -> dict[str, Any]:
        self._journal_unsaved = False
        # `boiler_open`: the boiler settings sent whose outcome the bridge did not tell yet (`BoilerSettings.open`)
        waiting = dict(self.boiler.open) if self.boiler is not None else {}
        return {"changes": self.changes} | ({"boiler_open": waiting} if waiting else {})

    async def async_save_journal(self) -> None:
        """Save the journal now, cancelling the delayed save: when the entry unloads (a reload, a removal), so that
        the writer of the next load reads every change and no delayed save writes the file after it is removed."""
        if self._journal_unsaved:
            await self._journal_store.async_save(self._journal_data())

    async def async_close_journal(self) -> None:
        """Save it a last time: from here on the file is the next load's."""
        while self._journal_unsaved:
            await self.async_save_journal()
        self._journal_closed = True

    def _trace(self, spec: WriteSpec, entry: dict[str, Any]) -> None:
        """A log line, an event and a line of the journal for each write attempted past the guard."""
        self.journal.append(entry)
        level = logging.INFO if entry["result"] in ("ok", "unchanged") else logging.WARNING
        _LOGGER.log(level, "WRITE %s = %s (telegram %s from %s, before %s, read back %s): %s", spec.key,
                    entry["requested"], entry["telegram"], spec.source, entry["before"], entry["read_back"],
                    entry["result"])
        self.hass.bus.async_fire(EVENT_WRITE, {"entry_id": self.hub.entry.entry_id} | entry)
        if spec.key not in self.slot_specs:  # a slot is part of a program day, which has its own entry
            language = self._language()
            sent = entry["result"] not in ("unchanged", "not sent")
            back = entry.get("read_back")
            self._change(spec.key, _text(spec, entry["before"], language), _text(spec, entry["requested"], language),
                         [entry["frame"]] if sent else [], entry["result"], entry.get("user_id"),
                         None if back is None else _text(spec, back, language)
                         if isinstance(back, (int, float)) and not isinstance(back, bool) else str(back))

    def snapshot(self) -> dict[str, Any]:
        return {
            "switch": self.switch_on, "capability": self.capability, "probe_answers": self.probe_answers,
            "allow_stock_writes": self.allow_stock_writes,
            "telegram_db_configured": bool(self.telegram_db),
            # every entry a read may show, only where fewer may be written
            "writable": {key: {k: v for k, v in asdict(spec).items() if k not in ("circuit", "name")
                               and (k != "read_values" or v != spec.values)}
                         for key, spec in sorted(self.specs.items())},
            "not_writable": self.not_writable, "writes_last_hour": self.guard.writes_last_hour(),
            "max_writes_per_hour": self.guard.max_per_hour,
            "pending": [{"key": p.key, "value": self.specs[p.key].shown(p.value) if p.key in self.specs else p.value,
                         "age": round(time.time() - p.created)}
                        for p in self.pending.values()],
            "journal": list(self.journal),
        }
