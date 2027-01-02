"""The settings of a boiler the bridge can write (Weishaupt2MQTT 0.8.0 and later): changed in the panel only.

This integration still writes nothing to a boiler itself: over a direct connection to ebusd, and for every setting the
bridge does not name, `boiler_never_written` holds. A setting is offered when the bridge lists it (`boiler_write` in
`bridge/metadata`: its option is on and its ebusd loaded the write) and the definitions here class it `boiler`. No entity
is made for it, so that no automation can set one: a person confirms each value in the panel, seeing the value held.

The bridge does the write as a sequence of about three minutes (its contract, "Settings of a boiler") and answers twice:
`in_progress`, then the outcome. The outcome is also in the retained `bridge/boiler_write`, which gives it after a lost
connection. A write is stored before it is sent (`open`) and stays there until the bridge told its outcome: the journal gets
it also when nobody waits for it any more, after a timeout, a reload or a restart of Home Assistant. After a doubtful write
the bridge blocks: a repair names the value to set at the panel of the boiler."""
from __future__ import annotations

import asyncio
import contextlib
import logging
import re
import time
import uuid
from collections.abc import Callable
from typing import TYPE_CHECKING, Any

from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_call_later

from .const import DOMAIN
from .guard import WriteRefused
from .model import single_setting
from .writer import WriteFailed, _text
from .writes import WriteSpec

if TYPE_CHECKING:
    from .mqtt_bridge import MqttHub, MqttWriter

_LOGGER = logging.getLogger(__name__)
RISK = "boiler"  # the risk class and the level of the definitions
STARTED_TIMEOUT = 30.0  # seconds for the first answer of the bridge
DONE_TIMEOUT = 480.0  # for the outcome: up to 75 s for a status, reads, two minutes, reads, up to 75 s for a status
UNBLOCK_TIMEOUT = 150.0  # the bridge waits for a status of the boiler (up to 75 s) and reads
STOP_TIMEOUT = 10.0  # for the journal of a write under way to reach the disk
OUTCOME_KEPT = 900.0  # an outcome that did not come by then is not coming any more
# the refusals of the bridge with a text of their own; any other is told with its detail
REFUSALS = frozenset({"boiler_writes_disabled", "boiler_writes_blocked", "boiler_state_unreadable", "boiler_write_running",
                      "boiler_busy", "boiler_fault", "boiler_dhw", "boiler_status_unknown", "boiler_check_byte",
                      "boiler_store_differs", "boiler_damper", "value_changed"})
LINKED = re.compile(r"\[(-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\]")
NOTE = {
    "en": "This is a setting of the boiler. This project did not try this write on a real boiler: one owner "
          "reports writing it and reading it back. Whether the boiler renews the check byte of its settings was "
          "not seen; if not, it may lock with fault 51, at once or at its next start. Note all its settings first "
          "and stay at the boiler. The bridge writes only while the burner is off and no hot water is being "
          "heated, and checks after two minutes: allow about three. If the check fails, do not switch the boiler "
          "off: a repair says which value to set at its panel.",
    "fr": "C'est un réglage de la chaudière. Ce projet n'a pas essayé cette écriture sur une vraie chaudière : un "
          "propriétaire rapporte l'avoir faite et relue. Personne n'a vu si la chaudière renouvelle l'octet de "
          "contrôle de ses réglages ; sinon, elle peut se bloquer en défaut 51, tout de suite ou au prochain "
          "démarrage. Notez d'abord tous ses réglages et restez près d'elle. Le pont n'écrit que brûleur éteint et "
          "sans charge d'eau chaude, puis contrôle après deux minutes : comptez-en trois. Si le contrôle échoue, "
          "n'éteignez pas la chaudière : une réparation indique la valeur à remettre à son panneau.",
    "de": "Dies ist eine Einstellung des Kessels. Dieses Projekt hat diesen Schreibvorgang an keinem echten Kessel "
          "erprobt: Ein Besitzer berichtet, dass er ihn ausgeführt und den Wert zurückgelesen hat. Ob der Kessel "
          "das Prüfbyte seiner Einstellungen erneuert, wurde nicht gesehen; wenn nicht, kann er mit Störung 51 "
          "verriegeln, sofort oder beim nächsten Start. Notieren Sie zuerst alle Einstellungen und bleiben Sie am "
          "Kessel. Die Bridge schreibt nur bei ausgeschaltetem Brenner und ohne Warmwasserladung und prüft nach "
          "zwei Minuten: Das dauert etwa drei. Schlägt die Prüfung fehl, schalten Sie den Kessel nicht aus: Eine "
          "Reparatur nennt den Wert, der an seinem Bedienfeld einzustellen ist.",
    "nl": "Dit is een instelling van de ketel. Dit project heeft deze schrijfactie niet op een echte ketel "
          "geprobeerd: één eigenaar meldt dat hij ze heeft uitgevoerd en de waarde heeft teruggelezen. Of de ketel "
          "de controlebyte van zijn instellingen vernieuwt, is niet gezien; zo niet, dan kan hij vergrendelen met "
          "storing 51, meteen of bij de volgende start. Noteer eerst alle instellingen en blijf bij de ketel. De "
          "bridge schrijft alleen als de brander uit is en er geen warm water wordt geladen, en controleert na "
          "twee minuten: reken op ongeveer drie. Mislukt de controle, schakel de ketel dan niet uit: een reparatie "
          "noemt de waarde die op het bedieningspaneel moet worden ingesteld.",
}
# For a setting written on a real boiler and put back (`change-observed` in the definitions, 5.0.0)
NOTE_TRIED = {
    "en": "This is a setting of the boiler. The write was tried on one real boiler and put back. Whether the boiler "
          "then works with the new value was not seen: watch it afterwards. Note the present value first and stay at the "
          "boiler. The bridge writes only while the burner is off and no hot water is being heated, and checks after "
          "two minutes: allow about three. If the check fails, do not switch the boiler off: a repair says which value "
          "to set at its panel.",
    "fr": "C'est un réglage de la chaudière. Cette écriture a été essayée sur une vraie chaudière, puis remise. Personne n'a "
          "vu si la chaudière fonctionne ensuite avec la nouvelle valeur : surveillez-la après. Notez d'abord la valeur "
          "actuelle et restez près d'elle. Le pont n'écrit que brûleur éteint et sans charge d'eau chaude, puis "
          "contrôle après deux minutes : comptez-en trois. Si le contrôle échoue, n'éteignez pas la chaudière : une "
          "réparation indique la valeur à remettre à son panneau.",
    "de": "Dies ist eine Einstellung des Kessels. Dieser Schreibvorgang wurde an einem echten Kessel erprobt und "
          "zurückgesetzt. Ob der Kessel danach mit dem neuen Wert arbeitet, wurde nicht gesehen: Beobachten Sie ihn "
          "anschließend. Notieren Sie zuerst den jetzigen Wert und bleiben Sie am Kessel. Die Bridge schreibt nur bei "
          "ausgeschaltetem Brenner und ohne Warmwasserladung und prüft nach zwei Minuten: Das dauert etwa drei. "
          "Schlägt die Prüfung fehl, schalten Sie den Kessel nicht aus: Eine Reparatur nennt den Wert, der an seinem "
          "Bedienfeld einzustellen ist.",
    "nl": "Dit is een instelling van de ketel. Deze schrijfactie is op één echte ketel geprobeerd en teruggezet. Of de "
          "ketel daarna met de nieuwe waarde werkt, is niet gezien: houd hem daarna in de gaten. Noteer eerst de huidige "
          "waarde en blijf bij de ketel. De bridge schrijft alleen als de brander uit is en er geen warm water wordt "
          "geladen, en controleert na twee minuten: reken op ongeveer drie. Mislukt de controle, schakel de ketel dan "
          "niet uit: een reparatie noemt de waarde die op het bedieningspaneel moet worden ingesteld.",
}

# For a setting never written, of a boiler whose other settings were, by the same telegram (`family`, 5.0.0)
NOTE_FAMILY = {
    "en": "This is a setting of the boiler. This write was never tried on a real boiler; others of the same boiler were, in "
          "the same way, and put back. Note the present value first and stay at the boiler. The function of an output or an "
          "input must match what is wired to it: a wrong one may stop or start a pump. With a lower frost protection (P23) "
          "pipes may freeze. The bridge writes only while the "
          "burner is off and no hot water is being heated, and checks after two minutes: allow about three. If the check "
          "fails, do not switch the boiler off: a repair says which value to set at its panel.",
    "fr": "C'est un réglage de la chaudière. Cette écriture n'a jamais été essayée sur une vraie chaudière ; d'autres réglages "
          "du même modèle l'ont été, de la même façon, puis remis. Notez d'abord la valeur actuelle et restez près d'elle. La "
          "fonction d'une sortie ou d'une entrée doit correspondre à ce qui y est raccordé : une erreur peut arrêter ou "
          "lancer une pompe. Avec un hors-gel (P23) plus bas, des tuyaux peuvent geler. Le pont "
          "n'écrit que brûleur éteint et sans charge d'eau chaude, puis contrôle après deux "
          "minutes : comptez-en trois. Si le contrôle échoue, n'éteignez pas la chaudière : une réparation indique la valeur "
          "à remettre à son panneau.",
    "de": "Dies ist eine Einstellung des Kessels. Dieser Schreibvorgang wurde noch nie an einem echten Kessel erprobt; andere "
          "Einstellungen dieses Kesseltyps wurden auf dieselbe Weise geschrieben und zurückgesetzt. Notieren Sie zuerst den "
          "jetzigen Wert und bleiben Sie am Kessel. Die Funktion eines Ausgangs oder Eingangs muss zu dem passen, was "
          "angeschlossen ist: Eine falsche kann eine Pumpe ausschalten oder einschalten. Bei niedrigerem Frostschutz (P23) "
          "können Rohre einfrieren. Die Bridge schreibt nur bei "
          "ausgeschaltetem Brenner und ohne Warmwasserladung und prüft nach zwei Minuten: Das dauert etwa drei. Schlägt die "
          "Prüfung fehl, schalten Sie den Kessel nicht aus: Eine Reparatur nennt den Wert, der an seinem Bedienfeld "
          "einzustellen ist.",
    "nl": "Dit is een instelling van de ketel. Deze schrijfactie is nog nooit op een echte ketel geprobeerd; andere "
          "instellingen van dit keteltype wel, op dezelfde manier, en daarna teruggezet. Noteer eerst de huidige waarde en "
          "blijf bij de ketel. De functie van een uitgang of ingang moet kloppen met wat erop is aangesloten: een verkeerde "
          "kan een pomp stoppen of starten. Met een lagere vorstbeveiliging (P23) kunnen leidingen "
          "bevriezen. De bridge schrijft alleen als de brander uit is en er geen warm water wordt "
          "geladen, en controleert na twee minuten: reken op ongeveer drie. Mislukt de controle, schakel de ketel dan niet "
          "uit: een reparatie noemt de waarde die op het bedieningspaneel moet worden ingesteld.",
}
NOTES = {"change-observed": NOTE_TRIED, "family": NOTE_FAMILY}
# Settings the panel of the boiler does not show (A14, A33 of a WTC-GB): said after the note
NOT_ON_PANEL = frozenset({"LoadHeatingDelay", "PumpLoadPrePurge"})
NOTE_NOT_ON_PANEL = {
    "en": " The panel of the boiler does not show this setting. If the check fails, change another setting at the panel and "
          "set it back, confirm the repair, then write the value of before again from here.",
    "fr": " Le panneau de la chaudière n'affiche pas ce réglage. Si le contrôle échoue, changez un autre réglage au panneau "
          "puis remettez-le, confirmez la réparation, puis réécrivez d'ici la valeur d'avant.",
    "de": " Das Bedienfeld des Kessels zeigt diese Einstellung nicht. Schlägt die Prüfung fehl, ändern Sie dort eine andere "
          "Einstellung und stellen Sie sie zurück, bestätigen Sie die Reparatur und schreiben Sie dann von hier den "
          "vorherigen Wert.",
    "nl": " Het bedieningspaneel van de ketel toont deze instelling niet. Mislukt de controle, wijzig daar dan een andere "
          "instelling en zet die terug, bevestig de reparatie en schrijf daarna van hieruit de vorige waarde.",
}


def _seconds(value: Any) -> float:
    return float(value) if isinstance(value, (int, float)) else 0.0


class BoilerSettings:
    def __init__(self, hub: MqttHub, writer: MqttWriter) -> None:
        self.hub, self.writer = hub, writer
        self._expected: dict[str, float] = {}  # the value shown in the confirmation that waits, by setting
        self._waiting: dict[str, asyncio.Future[dict[str, Any]]] = {}  # correlation id -> the outcome
        self._started: dict[str, asyncio.Event] = {}
        self._active = 0  # writes under way here
        self._idle = asyncio.Event()  # no write under way here
        self._idle.set()
        self._stopped = False
        # correlation id -> a write sent whose outcome the bridge did not tell yet, kept with the journal
        self.open: dict[str, dict[str, Any]] = {}
        self._give_up: Callable[[], None] | None = None

    # ---- the writes without an outcome ------------------------------------------------------------------------------

    @callback
    def restore(self, stored: Any) -> None:
        """The writes an earlier load left without an outcome. The retained state may name one at once; what is not named
        by the time any write is over is told as unknown."""
        if isinstance(stored, dict):
            self.open = {str(cid): sent for cid, sent in stored.items() if isinstance(sent, dict)}
        if self.hub.boiler_state:
            self.take_state(self.hub.boiler_state)
        self._watch_open()

    @callback
    def _watch_open(self) -> None:
        if self._give_up is not None or self._stopped or not self.open:
            return

        @callback
        def over(_: Any) -> None:
            self._give_up = None
            for cid, sent in list(self.open.items()):
                if cid not in self._waiting and not 0 <= time.time() - _seconds(sent.get("time")) < OUTCOME_KEPT:
                    self._close(cid, {"status": "unknown"})
            self._watch_open()
        self._give_up = async_call_later(self.hub.hass, OUTCOME_KEPT, over)

    @callback
    def _close(self, cid: str, result: dict[str, Any]) -> bool:
        """The outcome of a write nobody waits for: one line more in the journal. Returns whether there was one."""
        sent = self.open.pop(cid, None)
        if sent is None:
            return False
        self.writer.mark_journal()
        offer = sent.get("offer")
        spec = self._spec(str(sent.get("key")), offer if isinstance(offer, dict) else {})
        if spec is None or (result.get("status") == "unknown" and sent.get("told")):
            return True
        try:
            value, expected = float(sent["value"]), float(sent["expected"])
        except (KeyError, TypeError, ValueError):
            return True
        self._trace(spec, value, expected, sent.get("user_id"), str(sent.get("topic")), result)
        return True

    @property
    def specs(self) -> dict[str, WriteSpec]:
        """The settings the bridge names, as the definitions here know them."""
        offered = {key: self._spec(key, offer) for key, offer in self.hub.bridge_boiler.items()}
        return {key: spec for key, spec in offered.items()
                if spec is not None and spec.circuit in self.hub.circuits and key in self.hub.usable}

    def _spec(self, key: str, offer: dict[str, Any]) -> WriteSpec | None:
        """A setting as the bridge offers it; None for one the definitions here do not class `boiler`, or without a range."""
        message = self.hub.model.messages.get(key)
        fld = single_setting(message) if message is not None else None
        if message is None or fld is None or message.write is None or message.write.risk != RISK \
                or message.write.level != RISK:
            return None
        values = labels = None
        low, high, step = 0.0, 0.0, 1.0
        if fld.values:
            names = offer.get("values")
            values = {int(raw): name for raw, name in fld.values.items() if isinstance(names, list) and name in names}
            labels = {int(raw): label for raw, label in (fld.value_labels or {}).items()}
            if not values:
                return None
            low, high = float(min(values)), float(max(values))  # the guard holds every write to a range
        else:
            try:
                low, high, step = (float(offer[name]) for name in ("min", "max", "step"))
            except (KeyError, TypeError, ValueError):
                return None
            if not (low < high and step > 0):
                return None
        return WriteSpec(
            key, message.circuit, message.name, message.address.lower(), message.name, fld.type, fld.divisor or 1,
            low, high, step, fld.unit, message.write.source, RISK, message.write.proof, tuple(message.write.open),
            "definitions", values=values, value_labels=labels, below=message.write.below, above=message.write.above,
            installer=True, index=message.fields.index(fld),
            read_values=None if fld.values is None else {int(r): n for r, n in fld.values.items()})

    def why_not(self) -> str | None:
        """Why no setting of a boiler can be written now, None when one can."""
        writes = self.hub.bridge_info.get("writes")
        if not isinstance(writes, dict) or writes.get("boiler_enabled") is not True:
            return "boiler_writes_disabled"
        if writes.get("boiler_blocked") is True or self.hub.boiler_state.get("state") == "blocked":
            return "boiler_writes_blocked"
        return None

    # ---- a change asked in the panel --------------------------------------------------------------------------------

    def _check(self, key: str, value: float) -> WriteSpec:
        writer, spec = self.writer, self.specs.get(key)
        if not writer.switch_on:
            raise WriteRefused("switch_off")
        if spec is None:
            raise WriteRefused("boiler_never_written", setting=key)
        if not self.hub.available:
            raise WriteRefused(self.hub.away)
        if (reason := self.why_not()) is not None:
            raise WriteRefused(reason)
        if spec.values is not None:
            if value not in spec.values:
                raise WriteRefused("value_not_writable", value=f"{value:g}", allowed=writer._allowed(spec, "en"))
            return spec
        if not spec.minimum <= value <= spec.maximum:
            raise WriteRefused("out_of_bounds", value=f"{value:g}", minimum=f"{spec.minimum:g}", maximum=f"{spec.maximum:g}")
        if not spec.on_step(value):
            raise WriteRefused("off_step", value=f"{value:g}", step=f"{spec.step:g}", minimum=f"{spec.minimum:g}")
        return spec

    def _held(self, spec: WriteSpec) -> float:
        reading = self.hub.reading(spec.key)
        raw = spec.raw_of_values(reading) if reading else None
        if raw is None:
            raise WriteRefused("read_failed", setting=spec.key, reason="its present value is not known yet")
        return spec.value_of(raw)

    def ask(self, key: str, value: float, user_id: str | None, inline: bool, language: str) -> None:
        """Raises ConfirmationPending for the panel's dialog; refused from anywhere else."""
        spec = self._check(key, value)
        if not inline:
            raise WriteRefused("boiler_never_written", setting=key)
        held = self._held(spec)
        self._expected[key] = held
        notes = NOTES.get(spec.proof, NOTE)
        note = notes.get(language, notes["en"])
        if key.partition("/")[2] in NOT_ON_PANEL:
            note += NOTE_NOT_ON_PANEL.get(language, NOTE_NOT_ON_PANEL["en"])
        self.writer._create_pending(spec, value, user_id, True, language, None, note)

    async def async_write(self, key: str, value: float, user_id: str | None, confirmed: bool) -> dict[str, Any]:
        expected = self._expected.pop(key, None)
        self._check(key, value)
        if not confirmed or expected is None:
            raise WriteRefused("boiler_never_written", setting=key)
        writer, hub = self.writer, self.hub
        # as the other writes: the bridge handles one command at a time, a read on demand goes first, and none is sent
        # until the bridge answered
        writer._queued += 1
        turn = [1]

        def begun() -> None:
            if turn:
                turn.pop()
                writer._queued -= 1
        try:
            async with hub.refreshing:
                pass
            self._still(key, value)
            self._active += 1
            self._idle.clear()
            try:
                return await self._write(key, value, expected, user_id, begun)
            finally:
                self._active -= 1
                if not self._active:
                    self._idle.set()
        finally:
            begun()

    def _still(self, key: str, value: float) -> WriteSpec:
        """Checked again after a wait: the switch may be off, the bridge blocked, the entry unloaded (then the journal is
        the next load's)."""
        if self._stopped:
            raise WriteFailed("write_failed", setting=key, reason="the integration is being reloaded")
        return self._check(key, value)

    async def _write(self, key: str, value: float, expected: float, user_id: str | None,
                     begun: Callable[[], None]) -> dict[str, Any]:
        writer, spec = self.writer, self._still(key, value)
        writer.guard.check(spec.register_id, value, spec.minimum, spec.maximum, None, None)
        writer.guard.record(spec.register_id, None)

        def sent(number: float) -> Any:
            if spec.values is not None:
                return (spec.read_values or {}).get(int(number), int(number))
            return int(number) if float(number).is_integer() else number

        topic = f"{self.hub.base_topic}/{spec.circuit}/boiler/set"
        payload = {"setting": spec.name, "value": sent(value), "expected": sent(expected), "confirm": True}
        cid = uuid.uuid4().hex[:12]
        offer = self.hub.bridge_boiler[key]
        await writer._save_guard()
        outcome: asyncio.Future[dict[str, Any]] = asyncio.get_running_loop().create_future()
        self._waiting[cid], self._started[cid] = outcome, asyncio.Event()
        self.open[cid] = {"key": key, "offer": offer, "value": value, "expected": expected, "user_id": user_id,
                          "topic": topic, "time": time.time()}
        result: dict[str, Any] | None = None
        try:
            writer.mark_journal()
            await writer.async_save_journal()
            self._still(key, value)  # nothing is awaited between this and the command
            result = await self._publish_and_wait(topic, payload, cid, begun)
        except (WriteFailed, WriteRefused):  # nothing was sent
            self.open.pop(cid, None)
            writer.mark_journal()
            raise
        finally:
            self._waiting.pop(cid, None)
            self._started.pop(cid, None)
            self._watch_open()
        if result.pop("no_outcome", False):
            self.open[cid]["told"] = True  # as unknown; the outcome may still come (`_close`)
        else:
            self.open.pop(cid, None)
        writer.mark_journal()
        return self._told(spec, value, expected, user_id, topic, result)

    def _trace(self, spec: WriteSpec, value: float, expected: float, user_id: str | None, topic: str,
               result: dict[str, Any]) -> None:
        """The journal entry of an outcome."""
        status = str(result.get("status", "error"))
        # in the words of the journal (`RESULT_TEXT`)
        shown = {"not_taken": "not taken", "refused": "not sent"}.get(status, status)
        if status == "error" and result.get("reason") == "not_sent":
            shown = "not sent"
        self.writer._trace(spec, {
            "time": time.time(), "key": spec.key, "register": spec.register_id, "source": spec.source, "risk": spec.risk,
            "confirmed": True, "user_id": user_id, "before": spec.shown(expected), "requested": spec.shown(value),
            "telegram": f"mqtt:{topic}", "read_back": self._number(spec, result.get("after")), "result": shown,
            "frame": f"mqtt:{topic}"})

    def _told(self, spec: WriteSpec, value: float, expected: float, user_id: str | None, topic: str,
              result: dict[str, Any]) -> dict[str, Any]:
        """Journals an outcome and returns the entry; raises for one that is not the value written."""
        self._trace(spec, value, expected, user_id, topic, result)
        writer, key = self.writer, spec.key
        status, after = str(result.get("status", "error")), result.get("after")
        if (seen := result.get("current") if after is None else after) is not None and key in self.hub.usable:
            # what the bridge just read in the boiler; its state comes a moment later, and the next change starts from here
            self.hub.store(key, tuple("0" if f.guard else str(seen) for f in self.hub.model.messages[key].fields))
        entry = writer.journal[-1]
        if status in ("ok", "unchanged"):
            return entry
        language = writer._language()
        if status == "refused":
            reason = str(result.get("reason"))
            detail = result.get("detail") or reason
            if reason in REFUSALS:
                raise WriteRefused(reason, setting=key, reason=detail, current=result.get("current", "?"))
            # the range left by the other settings of the boiler, which the bridge gives in its sentence only
            if reason == "linked_bound" and (left := LINKED.search(str(detail))):
                low, high = (f"{float(number):g}" for number in left.groups())
                raise WriteRefused("out_of_bounds", value=f"{value:g}", minimum=low, maximum=high)
            raise WriteFailed("write_failed", setting=key, reason=detail)
        if status == "not_taken":
            back = self._number(spec, after)
            raise WriteFailed("not_taken", setting=key, requested=_text(spec, value, language),
                              read_back=_text(spec, back, language))
        if status == "doubtful":
            told = {"setting": key, "value": _text(spec, expected, language)}
            if result.get("fault") is not None:
                raise WriteFailed("boiler_fault_after", fault=result["fault"], **told)
            raise WriteFailed("boiler_status_lost" if result.get("reason") == "status_lost" else "boiler_doubtful", **told)
        if status == "error" and result.get("reason") == "not_sent":
            raise WriteFailed("write_failed", setting=key, reason=result.get("detail") or "not sent")
        raise WriteFailed("write_unknown", setting=key, reason=result.get("detail") or result.get("reason") or status)

    @staticmethod
    def _number(spec: WriteSpec, value: Any) -> Any:
        """A value as the bridge gives it (a number, or the name of an entry of a list), as this side holds one."""
        if value is None:
            return None
        raw = spec.raw_of_text(str(value))
        return None if raw is None else spec.value_of(raw)

    # ---- the answers of the bridge ----------------------------------------------------------------------------------

    async def _publish_and_wait(self, topic: str, payload: dict[str, Any], cid: str,
                                begun: Callable[[], None]) -> dict[str, Any]:
        """The outcome; `no_outcome` in it when the bridge told none. WriteFailed when nothing was sent."""
        from .mqtt_bridge import NotSent
        try:
            await self.hub.async_command(topic, {**payload, "correlation_id": cid})
        except NotSent as err:
            raise WriteFailed("write_failed", setting=topic, reason=err) from err
        except HomeAssistantError as err:  # handed to the MQTT client, which failed: it may have left
            return {"status": "unknown", "detail": str(err), "no_outcome": True}
        try:
            async with asyncio.timeout(STARTED_TIMEOUT):
                await self._started[cid].wait()
            begun()
            async with asyncio.timeout(DONE_TIMEOUT):
                return await self._waiting[cid]
        except TimeoutError:
            return {"status": "unknown", "detail": "no outcome from the bridge in time", "no_outcome": True}

    @callback
    def take_state(self, state: dict[str, Any]) -> None:
        """The retained state: the last outcome, also of a write whose result was lost with a connection. A block that names
        none is of a bridge stopped in the middle of the write."""
        last, write = state.get("last"), state.get("write")
        self.take_result(last)
        if state.get("state") != "blocked" or (isinstance(last, dict) and last.get("status") == "doubtful"):
            return  # a block after a doubtful result is of that write, which was just told
        write = write if isinstance(write, dict) else {}
        for cid, sent in reversed(list(self.open.items())):  # the last one sent first
            if write.get("correlation_id", cid) != cid:
                continue
            circuit, _, name = str(sent.get("key")).partition("/")
            of_it = {"circuit": circuit, "setting": name, "before": sent.get("expected"), "requested": sent.get("value")}
            if any(isinstance(write.get(k), type(v)) and write[k] != v if isinstance(v, str)
                   else isinstance(write.get(k), (int, float)) and write[k] != v for k, v in of_it.items()):
                continue  # the block names another write
            waiting = self._waiting.get(cid)
            if waiting is None:
                if write.get("setting"):
                    self._close(cid, {"status": "doubtful"})
                    return
            elif not waiting.done():
                self._started[cid].set()
                waiting.set_result({"status": "doubtful", "reason": "interrupted"})
                return

    async def async_stop(self) -> None:
        """The entry unloads: a write under way goes on in the bridge, and is told as unknown here, before the journal is
        saved."""
        self._stopped = True
        if self._give_up is not None:
            self._give_up()
            self._give_up = None
        for cid, waiting in self._waiting.items():
            self._started[cid].set()
            if not waiting.done():
                waiting.set_result({"status": "unknown", "detail": "the integration was reloaded", "no_outcome": True})
        with contextlib.suppress(TimeoutError):
            async with asyncio.timeout(STOP_TIMEOUT):
                await self._idle.wait()

    @callback
    def take_result(self, data: Any) -> bool:
        """A result of the bridge, or the last one of its retained state. Returns whether it is of a write sent from here."""
        cid = data.get("correlation_id") if isinstance(data, dict) else None
        if not isinstance(cid, str):
            return False
        waiting = self._waiting.get(cid)
        if waiting is None:
            return cid in self.open and (data.get("status") == "in_progress" or self._close(cid, data))
        self._started[cid].set()
        if data.get("status") != "in_progress" and not waiting.done():
            waiting.set_result(data)
        return True


# ---- the block after a doubtful write -------------------------------------------------------------------------------

def issue_id(entry_id: str) -> str:
    return f"boiler_blocked_{entry_id}"


@callback
def follow_block(hub: MqttHub) -> None:
    """A repair while the bridge blocks the boiler writes, whether writes are enabled here or not: someone has to look at
    the boiler. It names the setting and the value it had, when the bridge knows them."""
    entry_id = hub.entry.entry_id
    if hub.boiler_state.get("state") != "blocked":
        ir.async_delete_issue(hub.hass, DOMAIN, issue_id(entry_id))
        return
    write = hub.boiler_state.get("write")
    write = write if isinstance(write, dict) else {}
    label = write.get("label")
    name = hub.label(label) if isinstance(label, dict) and "en" in label else str(write.get("setting") or "?")
    ir.async_create_issue(
        hub.hass, DOMAIN, issue_id(entry_id), is_fixable=True, is_persistent=False, severity=ir.IssueSeverity.ERROR,
        translation_key="boiler_blocked", data={"kind": "boiler_blocked", "entry_id": entry_id},
        translation_placeholders={"setting": name, "value": str(write.get("before", "?"))})


async def async_unblock(hub: MqttHub) -> dict[str, Any]:
    """Tell the bridge that the boiler was looked at. It reads the stored settings again, and answers whether it agrees."""
    cid = uuid.uuid4().hex[:12]
    answer: asyncio.Future[dict[str, Any]] = asyncio.get_running_loop().create_future()
    hub._refreshes[cid] = answer
    try:
        await hub.async_command(f"{hub.base_topic}/bridge/config/set", {"boiler_unblock": True, "correlation_id": cid})
        async with asyncio.timeout(UNBLOCK_TIMEOUT):
            return await answer
    except (HomeAssistantError, TimeoutError) as err:
        return {"status": "unknown", "detail": str(err) or "no answer from the bridge"}
    finally:
        hub._refreshes.pop(cid, None)
