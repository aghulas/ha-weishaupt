"""Put back what a device clears or resets by itself when one of two settings is changed (evidence records write-tests-2
and write-tests-3 of 2026-12-27 of the definitions):

- the operating mode of a room unit: after Standby and back, the two years of its holiday period read 0. Which of the two
  changes clears them is not known, so nothing is written while the unit stands in Standby;
- the type of a heating circuit: a change resets the slope of the heating curve and may lower the maximum flow temperature.

The same steps for both. Before the confirmation, what the device holds is read (`async_plan`), and the confirmation says
what will be written after the change, with the values. Before the change is written, what must survive it is stored
(`Store`, one per entry): the period from before Standby, by the unit that keeps it (`shared_with`); slope and maximum by
circuit and by type. After the change, the device is read again and the values stated are written only if everything still
is as stated, through `Writer.async_write`: its guard, its read-back, its journal. Whatever stops it ends in a repair with
the values to enter by hand. Nothing is written that the confirmation did not state, nor anything after a restart.

Values are kept for the type they were read under, and go back to that type only. A value that does not fit the type
(`SLOPES`, `FLOOR_MAXIMUM`) is never written, nor for a floor type one the circuit brought along from the type before:
what was set for radiators must not reach a floor.
"""
from __future__ import annotations

import asyncio
import copy
import logging
import time
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from datetime import date
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.storage import Store
from homeassistant.helpers.translation import async_get_translations
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .guard import WriteRefused
from .model import Message, in_language
from .writes import WriteSpec, concerned_by

if TYPE_CHECKING:
    from .writer import Writer

_LOGGER = logging.getLogger(__name__)

MODE, TYPE = "OperatingMode", "HeatingCircuitType"
STANDBY = "Standby"
DAYS = ("HolidayStartDay", "HolidayStartMonth", "HolidayEndDay", "HolidayEndMonth")
# the start first: with only one of them written, the period then ends in the year 0 and none is running
YEARS = ("HolidayStartYear", "HolidayEndYear")
# Slope of the heating curve each type takes (user manual of the room unit 83277704, p. 33; evidence/heating-curve.md of the
# definitions), by the ebusd name of the type. A type that is not here gets nothing back.
SLOPES = {"FloorBaseHeating": (2.5, 6.0), "FloorHeating": (4.0, 10.0), "Radiator60": (8.0, 20.0),
          "Radiator70": (11.0, 25.0), "Convector": (11.0, 40.0), "Universal": (2.5, 40.0)}
FLOOR = ("FloorBaseHeating", "FloorHeating")
FLOOR_MAXIMUM = 50.0  # °C, the maximum flow temperature the vendor tool sets for a floor type
PLAN_MAX_AGE = 10.0  # seconds after which what was read for the confirmation is read again before the change
LEFT_AGAIN = 600.0  # seconds before the same unit is asked again whether it left Standby by itself
ISSUES = ("holiday_not_put_back", "curve_not_put_back", "circuit_type_changed")

# What the confirmation says, in place of the note to put things back by hand (`writer.NOTE`).
TEXT = {
    "en": {
        "enter": "Standby and back clears the two years of the holiday period of this room unit. Home Assistant keeps the "
                 "period {period} ({values}) and writes nothing of it now. When you take the unit out of Standby in Home "
                 "Assistant, that confirmation will offer to put the two years back. If Standby is left at the unit "
                 "itself, enter them again by hand.",
        "leave": "After Standby, the two years of the holiday period read 0. About 10 seconds after this change, Home "
                 "Assistant reads the period again. If both years read 0 and the days and months are still those of "
                 "{period}, it also writes on {device}: {values}. Each value is read back. If the period is another one "
                 "by then, nothing more is written.",
        "over": "The holiday period {period} is over: its years are not put back after Standby.",
        "nothing": "The two years of the holiday period read 0, and Home Assistant has kept no period with these days and "
                   "months: nothing is put back. If a period should be set, enter it again once the unit has left "
                   "Standby.",
        "kept": "The values of now are kept for the type {type}: {values}.",
        "back": "A change of the type resets the slope of the heating curve and can change the maximum flow temperature. "
                "About 10 seconds after this change, Home Assistant reads them again and also writes, where they differ, "
                "the values kept on {date}, when this circuit last had the type {type}: {values}. Each value is read back.",
        "none": "A change of the type resets the slope of the heating curve and can change the maximum flow temperature. "
                "There is nothing to put back for the type {type}: Home Assistant writes nothing more, and shows you the "
                "values before and after. Then set values that fit the new type (floor heating: 50 °C at most).",
        "not_written": "Not written: {values}.",
    },
    "fr": {
        "enter": "Passer en Standby puis en revenir efface les deux années de la période de vacances de cet appareil "
                 "d'ambiance. Home Assistant garde la période {period} ({values}) et n'en écrit rien maintenant. Quand vous "
                 "sortirez l'appareil de Standby dans Home Assistant, la confirmation proposera de remettre les deux "
                 "années. Si vous quittez Standby sur l'appareil lui-même, ressaisissez-les à la main.",
        "leave": "Après Standby, les deux années de la période de vacances valent 0. Environ 10 secondes après ce "
                 "changement, Home Assistant relit la période. Si les deux années valent 0 et si les jours et les mois sont "
                 "toujours ceux de {period}, il écrit aussi sur {device} : {values}. Chaque valeur est relue. Si la période "
                 "a changé entre-temps, rien de plus n'est écrit.",
        "over": "La période de vacances {period} est passée : ses années ne sont pas remises après Standby.",
        "nothing": "Les deux années de la période de vacances valent 0, et Home Assistant n'a gardé aucune période ayant "
                   "ces jours et ces mois : rien n'est remis. Si une période doit être réglée, ressaisissez-la une fois "
                   "l'appareil sorti de Standby.",
        "kept": "Les valeurs actuelles sont gardées pour le type {type} : {values}.",
        "back": "Changer le type réinitialise la pente de la courbe de chauffe et peut changer la température de départ "
                "maximale. Environ 10 secondes après ce changement, Home Assistant les relit et écrit aussi, si elles "
                "diffèrent, les valeurs gardées le {date}, quand ce circuit avait pour la dernière fois le type {type} : "
                "{values}. Chaque valeur est relue.",
        "none": "Changer le type réinitialise la pente de la courbe de chauffe et peut changer la température de départ "
                "maximale. Il n'y a rien à remettre pour le type {type} : Home Assistant n'écrit rien de plus et vous "
                "montre les valeurs avant et après. Réglez ensuite des valeurs qui conviennent au nouveau type (plancher "
                "chauffant : 50 °C au plus).",
        "not_written": "Non écrit : {values}.",
    },
    "de": {
        "enter": "Standby und zurück löscht die beiden Jahre des Urlaubszeitraums dieses Raumgeräts. Home Assistant merkt "
                 "sich den Zeitraum {period} ({values}) und schreibt jetzt nichts davon. Wenn Sie das Gerät in Home "
                 "Assistant aus Standby nehmen, bietet die Bestätigung an, die beiden Jahre wieder einzutragen. Wird "
                 "Standby am Gerät selbst verlassen, geben Sie sie von Hand wieder ein.",
        "leave": "Nach Standby stehen die beiden Jahre des Urlaubszeitraums auf 0. Etwa 10 Sekunden nach dieser Änderung "
                 "liest Home Assistant den Zeitraum erneut. Stehen beide Jahre auf 0 und sind Tage und Monate noch die von "
                 "{period}, schreibt es außerdem auf {device}: {values}. Jeder Wert wird zurückgelesen. Ist der Zeitraum "
                 "dann ein anderer, wird nichts weiter geschrieben.",
        "over": "Der Urlaubszeitraum {period} ist vorbei: Seine Jahre werden nach Standby nicht wieder eingetragen.",
        "nothing": "Die beiden Jahre des Urlaubszeitraums stehen auf 0, und Home Assistant hat keinen Zeitraum mit diesen "
                   "Tagen und Monaten gemerkt: Es wird nichts wieder eingetragen. Soll ein Zeitraum gelten, geben Sie ihn "
                   "erneut ein, sobald das Gerät Standby verlassen hat.",
        "kept": "Die jetzigen Werte werden für den Typ {type} gemerkt: {values}.",
        "back": "Eine Änderung des Typs setzt die Steilheit der Heizkurve zurück und kann die maximale Vorlauftemperatur "
                "ändern. Etwa 10 Sekunden nach dieser Änderung liest Home Assistant beide erneut und schreibt außerdem, wo "
                "sie abweichen, die am {date} gemerkten Werte, als dieser Heizkreis zuletzt den Typ {type} hatte: {values}. "
                "Jeder Wert wird zurückgelesen.",
        "none": "Eine Änderung des Typs setzt die Steilheit der Heizkurve zurück und kann die maximale Vorlauftemperatur "
                "ändern. Für den Typ {type} gibt es nichts wieder einzutragen: Home Assistant schreibt nichts weiter und "
                "zeigt Ihnen die Werte vorher und nachher. Stellen Sie dann Werte ein, die zum neuen Typ passen "
                "(Fußbodenheizung: höchstens 50 °C).",
        "not_written": "Nicht geschrieben: {values}.",
    },
    "nl": {
        "enter": "Standby en terug wist de twee jaren van de vakantieperiode van dit ruimtetoestel. Home Assistant bewaart "
                 "de periode {period} ({values}) en schrijft er nu niets van. Wanneer u het toestel in Home Assistant uit "
                 "Standby haalt, stelt die bevestiging voor om de twee jaren terug te zetten. Wordt Standby op het toestel "
                 "zelf verlaten, voer ze dan met de hand opnieuw in.",
        "leave": "Na Standby staan de twee jaren van de vakantieperiode op 0. Ongeveer 10 seconden na deze wijziging leest "
                 "Home Assistant de periode opnieuw. Staan beide jaren op 0 en zijn de dagen en maanden nog die van "
                 "{period}, dan schrijft het ook op {device}: {values}. Elke waarde wordt teruggelezen. Is de periode dan "
                 "een andere, dan wordt er niets meer geschreven.",
        "over": "De vakantieperiode {period} is voorbij: de jaren worden na Standby niet teruggezet.",
        "nothing": "De twee jaren van de vakantieperiode staan op 0 en Home Assistant heeft geen periode met deze dagen en "
                   "maanden bewaard: er wordt niets teruggezet. Moet er een periode gelden, voer ze dan opnieuw in zodra "
                   "het toestel Standby heeft verlaten.",
        "kept": "De waarden van nu worden bewaard voor het type {type}: {values}.",
        "back": "Een wijziging van het type zet de helling van de stooklijn terug en kan de maximale aanvoertemperatuur "
                "wijzigen. Ongeveer 10 seconden na deze wijziging leest Home Assistant ze opnieuw en schrijft het ook, waar "
                "ze verschillen, de waarden die op {date} zijn bewaard, toen deze stookkring het laatst het type {type} "
                "had: {values}. Elke waarde wordt teruggelezen.",
        "none": "Een wijziging van het type zet de helling van de stooklijn terug en kan de maximale aanvoertemperatuur "
                "wijzigen. Voor het type {type} is er niets terug te zetten: Home Assistant schrijft niets meer en toont u "
                "de waarden ervoor en erna. Stel daarna waarden in die bij het nieuwe type passen (vloerverwarming: "
                "hoogstens 50 °C).",
        "not_written": "Niet geschreven: {values}.",
    },
}
# Why something was not put back, in the repair (a refusal of the guard or of the device has its own text).
REASON = {
    "en": {"restart": "Home Assistant was restarted, or the integration reloaded, before it was done",
           "no_answer": "the device could not be read after the change",
           "panel": "Standby was left at the unit itself, not in Home Assistant",
           "restated": "the values changed between the confirmation and the change",
           "one_year": "only one of the two years reads 0",
           "changed": "the setting was changed again meanwhile",
           "unfit": "does not fit this type",
           "not_kept": "no value kept under this type"},
    "fr": {"restart": "Home Assistant a redémarré, ou l'intégration a été rechargée, avant que ce soit fait",
           "no_answer": "l'appareil n'a pas pu être relu après le changement",
           "panel": "Standby a été quitté sur l'appareil lui-même, pas dans Home Assistant",
           "restated": "les valeurs ont changé entre la demande de confirmation et le changement",
           "one_year": "une seule des deux années vaut 0",
           "changed": "le réglage a de nouveau été changé entre-temps",
           "unfit": "ne convient pas à ce type",
           "not_kept": "aucune valeur gardée sous ce type"},
    "de": {"restart": "Home Assistant wurde neu gestartet oder die Integration neu geladen, bevor es erledigt war",
           "no_answer": "das Gerät konnte nach der Änderung nicht gelesen werden",
           "panel": "Standby wurde am Gerät selbst verlassen, nicht in Home Assistant",
           "restated": "die Werte haben sich zwischen der Rückfrage und der Änderung geändert",
           "one_year": "nur eines der beiden Jahre steht auf 0",
           "changed": "die Einstellung wurde inzwischen erneut geändert",
           "unfit": "passt nicht zu diesem Typ",
           "not_kept": "kein Wert unter diesem Typ gemerkt"},
    "nl": {"restart": "Home Assistant werd herstart, of de integratie herladen, voordat het gebeurd was",
           "no_answer": "het toestel kon na de wijziging niet worden gelezen",
           "panel": "Standby werd op het toestel zelf verlaten, niet in Home Assistant",
           "restated": "de waarden zijn veranderd tussen de vraag om bevestiging en de wijziging",
           "one_year": "slechts één van de twee jaren staat op 0",
           "changed": "de instelling werd ondertussen opnieuw gewijzigd",
           "unfit": "past niet bij dit type",
           "not_kept": "geen waarde bewaard onder dit type"},
}
DATE_FORMAT = {"en": "%Y-%m-%d", "fr": "%d/%m/%Y", "de": "%d.%m.%Y", "nl": "%d-%m-%Y"}


def put_back_store(hass: HomeAssistant, entry_id: str) -> Store:
    return Store(hass, 1, f"{DOMAIN}.{entry_id}.put_back")


@dataclass(frozen=True)
class Period:
    """A holiday period that is set: two real dates in order, no year 0."""

    start: tuple[int, int, int]  # day, month, year as the device holds it (26)
    end: tuple[int, int, int]

    @classmethod
    def of(cls, start: Any, end: Any) -> Period | None:
        try:
            found = cls(tuple(int(n) for n in start), tuple(int(n) for n in end))
            valid = found.start[2] > 0 and found.end[2] > 0 and found.dates[0] <= found.dates[1]
        except (TypeError, ValueError, IndexError):
            return None
        return found if valid else None

    @property
    def dates(self) -> tuple[date, date]:
        return tuple(date(2000 + year, month, day) for day, month, year in (self.start, self.end))

    @property
    def days(self) -> tuple[int, ...]:
        """In the order of `DAYS`."""
        return (*self.start[:2], *self.end[:2])

    @property
    def years(self) -> tuple[int, int]:
        """In the order of `YEARS`."""
        return self.start[2], self.end[2]

    def over(self) -> bool:
        return self.dates[1] < dt_util.now().date()

    def text(self, language: str) -> str:
        return " – ".join(day.strftime(DATE_FORMAT[language]) for day in self.dates)


@dataclass
class Plan:
    """What the confirmation of one change states, and what it was read from."""

    kind: str  # "enter" or "leave" (Standby), "type"
    circuit: str
    read: float  # time.time() of the readings
    period: Period | None = None
    known: bool = True  # enter: both years were read 0, so that no period means none is set
    source: int | None = None  # type: the raw value left, None when it is not known
    target: int = 0
    before: dict[str, float | None] = field(default_factory=dict)  # setting name -> value under the type left
    values: dict[str, float] = field(default_factory=dict)  # setting name -> value to put back
    refused: str | None = None  # why nothing may be written after all: a key of REASON
    done: float = 0.0  # time.time() of the change


class PutBack:
    """Of one writer; see the module."""

    def __init__(self, writer: Writer) -> None:
        self.writer, self.hub, self.hass = writer, writer.hub, writer.hass
        self._store = put_back_store(writer.hass, writer.hub.entry.entry_id)
        # unit that keeps the period -> {"unit": circuit in Standby, "phase": "standby" or "due", "start", "end"}, without
        # dates when the unit had no period
        self.periods: dict[str, dict[str, Any]] = {}
        self.curves: dict[str, dict[str, dict[str, Any]]] = {}  # circuit -> raw type -> {"when", "values"}
        self.changes: dict[str, dict[str, Any]] = {}  # circuit -> a change of type whose sequel is not done
        self.carried: dict[str, dict[str, Any]] = {}  # circuit -> {"type", "values"}: what kept its value through a change
        self._tasks: dict[tuple[str, str], asyncio.Task] = {}  # (setting, circuit) -> what follows its change
        self._following: dict[tuple[str, str], tuple[Plan, str | None, Exception | None]] = {}  # and what it was given
        self._writing: set[tuple[str, str]] = set()
        self._changing: set[str] = set()  # modes and types being written now
        self._asked_left: dict[str, float] = {}  # circuit -> time.monotonic() it was last asked whether it left Standby

    # ---- what is kept ---------------------------------------------------------------------------------------

    async def async_setup(self) -> None:
        """What was kept before the restart or the reload. A change whose sequel was under way is looked at once more, and
        what is missing told: writes are off after a start, and nothing is written then."""
        data = await self._store.async_load()
        data = data if isinstance(data, dict) else {}
        for name in ("periods", "curves", "changes", "carried"):
            kept = data.get(name)
            if isinstance(kept, dict):
                setattr(self, name, {key: item for key, item in kept.items() if isinstance(item, dict)})
        for owner, record in list(self.periods.items()):
            if record.get("phase") == "due" and "start" not in record:
                del self.periods[owner]
            elif record.get("phase") == "due" and (period := self._period(owner)) is not None:
                plan = Plan("leave", str(record.get("unit") or owner), time.time(), period, refused="restart")
                self._follow(plan, None)
        for circuit, change in list(self.changes.items()):
            if not isinstance(change.get("target"), int):
                del self.changes[circuit]
                continue
            self._follow(Plan("type", circuit, time.time(), source=change.get("source"), target=change["target"],
                              before=dict(change.get("before") or {}), values=dict(change.get("values") or {}),
                              refused="restart"), None)
        self.hub.async_observe(self._on_reading)

    async def _save(self) -> None:
        await self._store.async_save({"periods": self.periods, "curves": self.curves, "changes": self.changes,
                                      "carried": self.carried})

    def _period(self, owner: str) -> Period | None:
        record = self.periods.get(owner, {})
        return Period.of(record.get("start"), record.get("end"))

    def _state(self, plan: Plan) -> tuple[Any, ...]:
        """What is kept for the change, to be restored when it is not made."""
        owner, circuit = self._owner(plan.circuit), plan.circuit
        return tuple(copy.deepcopy(kept.get(key)) for kept, key in (
            (self.periods, owner), (self.curves, circuit), (self.changes, circuit), (self.carried, circuit)))

    async def _restore(self, plan: Plan, state: tuple[Any, ...],
                       stopped: tuple[Plan, str | None, Exception | None] | None) -> None:
        owner, circuit = self._owner(plan.circuit), plan.circuit
        for (kept, key), item in zip(((self.periods, owner), (self.curves, circuit), (self.changes, circuit),
                                      (self.carried, circuit)), state):
            kept.pop(key, None)
            if item is not None:
                kept[key] = item
        await self._save()
        if stopped is not None:
            self._follow(*stopped)

    # ---- readings -------------------------------------------------------------------------------------------

    def _message(self, circuit: str, name: str) -> Message | None:
        return self.hub.model.messages.get(f"{circuit}/{name}")

    def _owner(self, circuit: str) -> str:
        """The unit that keeps the holiday period of this one: itself, or the one its values are read from."""
        message = self._message(circuit, YEARS[0])
        return message.shared_with.partition("/")[0] if message is not None and message.shared_with else circuit

    async def _read(self, circuit: str, names: tuple[str, ...]) -> dict[str, float | str | None]:
        """What the device itself answers now, None without an answer: a number, or the ebusd name of an entry. Asked
        twice: more settings than fit in one wait, or an answer lost on the bus."""
        asked, keys = time.time(), {name: f"{circuit}/{name}" for name in names}
        for _ in range(2):
            if left := [key for key in keys.values() if not self.writer.read_since(key, asked)]:
                await self.hub.async_read_now(left)
        found: dict[str, float | str | None] = {}
        for name, key in keys.items():
            values = self.hub.reading(key) if self.writer.read_since(key, asked) else None
            found[name] = self._value(key, values)
        return found

    def _value(self, key: str, values: tuple[str, ...] | None) -> float | str | None:
        message = self.hub.model.messages.get(key)
        if not values or message is None:
            return None
        if message.fields[0].values:
            return values[0] if values[0] in message.fields[0].values.values() else None
        try:
            return float(values[0])
        except ValueError:
            return None

    async def _still(self, circuit: str, name: str, entry: str, other: bool = False) -> bool:
        """Whether the setting still holds this entry (`other`: any but this one), as the device says now."""
        held = (await self._read(circuit, (name,)))[name]
        return held is not None and (held != entry if other else held == entry)

    # ---- texts ----------------------------------------------------------------------------------------------

    def _shown(self, key: str, value: float | None) -> str:
        fld = self.hub.model.messages[key].fields[0]
        text = "-" if value is None else f"{value:.1f}" if abs(fld.divisor or 1) > 1 else f"{value:g}"
        return f"{text} {fld.unit}" if fld.unit and value is not None else text

    def _label(self, key: str, language: str) -> str:
        return in_language(self.hub.model.messages[key].label, language)

    def _listed(self, circuit: str, values: dict[str, float | None], language: str) -> str:
        return ", ".join(f"{self._label(f'{circuit}/{name}', language)}: {self._shown(f'{circuit}/{name}', value)}"
                         for name, value in values.items())

    def _device(self, circuit: str, language: str) -> str:
        key = next(key for key in self.hub.model.messages if key.startswith(f"{circuit}/"))
        return in_language(self.hub.model.devices[self.hub.model.messages[key].device].label, language)

    def _type_name(self, circuit: str, raw: int | None) -> str | None:
        message = self._message(circuit, TYPE)
        return None if message is None or raw is None else (message.fields[0].values or {}).get(str(raw))

    def _type_label(self, circuit: str, raw: int | None, language: str) -> str:
        message = self._message(circuit, TYPE)
        label = (message.fields[0].value_labels or {}).get(str(raw)) if message is not None else None
        return in_language(label, language) if label else self._type_name(circuit, raw) or "-"

    async def _why(self, reason: str | Exception, language: str) -> str:
        """A key of `REASON`, or a refusal or a failure of the writer in the words the entities show it with."""
        if isinstance(reason, str):
            return REASON[language][reason]
        texts = await async_get_translations(self.hass, language, "exceptions", {DOMAIN})
        text = texts.get(f"component.{DOMAIN}.exceptions.{getattr(reason, 'code', '')}.message", str(reason))
        try:
            return text.format(**getattr(reason, "placeholders", {})).rstrip(".")
        except (KeyError, IndexError, ValueError):
            return str(reason)

    # ---- before the confirmation ----------------------------------------------------------------------------

    async def async_plan(self, spec: WriteSpec, value: float, language: str) -> tuple[Plan | None, str]:
        """What this change asks for, and what its confirmation says of it; (None, "") for one without such an effect."""
        if not concerned_by(spec, self.hub.model):
            return None, ""
        return await (self._plan_type if spec.name == TYPE else self._plan_mode)(spec, int(value), language)

    def _by_hand(self, spec: WriteSpec, language: str, values: dict[str, float | None] | None = None) -> str:
        from .writer import NOTE
        names = {m.name: self._value(m.key, self.hub.reading(m.key)) for m in concerned_by(spec, self.hub.model)}
        return NOTE[language][spec.name].format(held=self._listed(spec.circuit, values or names, language))

    async def _read_period(self, owner: str) -> tuple[Period | None, dict[str, float | None]]:
        """The period of the unit, None when none is set or it was not read whole; and what was read."""
        found = await self._read(owner, (*DAYS, *YEARS))
        start = (found["HolidayStartDay"], found["HolidayStartMonth"], found["HolidayStartYear"])
        return Period.of(start, (found["HolidayEndDay"], found["HolidayEndMonth"], found["HolidayEndYear"])), found

    def _years(self, period: Period) -> dict[str, float | None]:
        return {name: float(year) for name, year in zip(YEARS, period.years)}

    def _fits(self, period: Period, found: dict[str, float | None]) -> bool:
        """Whether the unit holds the days and months of the period and no year: what Standby leaves of it."""
        return tuple(found[name] for name in DAYS) == period.days and self._cleared(found)

    @staticmethod
    def _cleared(found: dict[str, float | None]) -> bool:
        return all(found[name] == 0 for name in YEARS)

    def _writable(self, owner: str, period: Period) -> bool:
        return all(self._refusal(f"{owner}/{name}", year) is None for name, year in self._years(period).items())

    def _refusal(self, key: str, value: float) -> WriteRefused | None:
        """Why the writer would not write this value, as far as it is known without the device."""
        try:
            self.writer._check_static(self.writer.specs.get(key), key, value)
        except WriteRefused as err:
            return err
        return None

    async def _plan_mode(self, spec: WriteSpec, value: int, language: str) -> tuple[Plan | None, str]:
        names = spec.read_values or {}
        entering, circuit, owner = names.get(value) == STANDBY, spec.circuit, self._owner(spec.circuit)
        held = (await self._read(circuit, (MODE,)))[MODE] or self._value(spec.key, self.hub.reading(spec.key))
        if held is not None and (held == STANDBY) == entering:
            return None, ""  # it stays in Standby, or out of it
        asked = time.time()
        period, found = await self._read_period(owner)
        text = TEXT[language]
        read = None not in found.values()
        plan = Plan("enter" if entering else "leave", circuit, asked, period, read and self._cleared(found))
        if entering:
            if period is not None and period.over():
                plan.period, plan.known = None, True
                return plan, text["over"].format(period=period.text(language))
            if period is None:
                return plan, "" if plan.known else self._by_hand(spec, language)
            if not self._writable(owner, period):
                return plan, self._by_hand(spec, language, self._years(period))
            return plan, text["enter"].format(period=period.text(language),
                                              values=self._listed(owner, self._years(period), language))
        kept = self._period(owner)
        if period is None and kept is not None and (not read or self._fits(kept, found)):
            period = plan.period = kept
        if period is None:
            if not read or not self._cleared(found):
                return plan, self._by_hand(spec, language)
            record = self.periods.get(owner)
            return plan, "" if record is not None and "start" not in record else text["nothing"]
        if period.over():
            plan.period = None
            return plan, text["over"].format(period=period.text(language))
        if not self._writable(owner, period):
            plan.period = None
            return plan, self._by_hand(spec, language, self._years(period))
        return plan, text["leave"].format(period=period.text(language), device=self._device(owner, language),
                                          values=self._listed(owner, self._years(period), language))

    def _suits(self, circuit: str, raw: int, name: str, value: float) -> bool:
        """Whether a value may be put back under this type at all."""
        type_name = self._type_name(circuit, raw)
        if type_name not in SLOPES:
            return False
        if name == "GradientCurve":
            low, high = SLOPES[type_name]
            return low <= value <= high
        return type_name not in FLOOR or value <= FLOOR_MAXIMUM

    def _worth_keeping(self, plan: Plan) -> dict[str, float]:
        """The values read under the type that is left. None while what follows the change to that type is not done: they
        may still be those of the type before. For a floor type, not one that came through that change as it was."""
        if plan.source is None or plan.circuit in self.changes:
            return {}
        carried = self.carried.get(plan.circuit, {})
        brought = carried.get("values", {}) if carried.get("type") == plan.source \
            and self._type_name(plan.circuit, plan.source) in FLOOR else {}
        return {name: value for name, value in plan.before.items()
                if value is not None and self._suits(plan.circuit, plan.source, name, value)
                and brought.get(name, "") not in (None, value)}

    async def _plan_type(self, spec: WriteSpec, value: int, language: str) -> tuple[Plan | None, str]:
        circuit, text, asked = spec.circuit, TEXT[language], time.time()
        names = tuple(m.name for m in concerned_by(spec, self.hub.model))
        found = await self._read(circuit, (TYPE, *names))
        held = found.pop(TYPE)
        source = next((raw for raw, name in (spec.read_values or {}).items() if name == held), None)
        if source == value:
            return None, ""
        plan = Plan("type", circuit, asked, source=source, target=value, before=found)
        kept = self.curves.get(circuit, {}).get(str(value), {})
        values = kept.get("values") if isinstance(kept.get("values"), dict) else {}
        not_written = []
        for name in names if values else ():
            key, back = f"{circuit}/{name}", values.get(name)
            if not isinstance(back, (int, float)):
                not_written.append(f"{self._label(key, language)} ({REASON[language]['not_kept']})")
            elif not self._suits(circuit, value, name, back):
                not_written.append(f"{self._listed(circuit, {name: back}, language)} ({REASON[language]['unfit']})")
            elif (refusal := self._refusal(key, back)) is not None:
                not_written.append(f"{self._listed(circuit, {name: back}, language)} ({await self._why(refusal, language)})")
            else:
                plan.values[name] = float(back)
        parts, label = [], self._type_label(circuit, value, language)
        if plan.values:
            when = dt_util.as_local(dt_util.utc_from_timestamp(kept.get("when") or 0)).strftime(DATE_FORMAT[language])
            parts.append(text["back"].format(date=when, type=label, values=self._listed(circuit, plan.values, language)))
        else:
            parts.append(text["none"].format(type=label))
        if not_written:
            parts.append(text["not_written"].format(values=", ".join(not_written)))
        if source is None or None in found.values():
            parts = [self._by_hand(spec, language), *(parts if plan.values else [])]
        if keep := self._worth_keeping(plan):
            parts.append(text["kept"].format(type=self._type_label(circuit, source, language),
                                             values=self._listed(circuit, keep, language)))
        return plan, " ".join(parts)

    # ---- the confirmed change -------------------------------------------------------------------------------

    def follows(self, key: str) -> bool:
        """Whether what the device changes with this setting is read again here, after its change."""
        return key in self._changing

    async def async_change(self, plan: Plan, write: Callable[[], Awaitable[dict[str, Any]]],
                           user_id: str | None) -> dict[str, Any]:
        """The change the user confirmed: what must survive it is stored first, and what the plan states comes after."""
        from .writer import WriteFailed
        setting = (MODE if plan.kind != "type" else TYPE, plan.circuit)
        stopped = None  # what followed the change before, to go on with when this one is refused
        if (task := self._tasks.get(setting)) is not None and not task.done():
            if setting in self._writing:  # what follows the change before is on its way to the device
                await asyncio.wait({task})
                plan.read = 0.0
            else:
                task.cancel()
                stopped = self._following[setting]
        if time.time() - plan.read > PLAN_MAX_AGE:
            await self._read_again(plan)
        state, key = self._state(plan), f"{plan.circuit}/{setting[0]}"
        self._keep(plan)
        await self._save()
        self._changing.add(key)
        try:
            entry = await write()
        except WriteFailed as err:
            if err.code in ("no_read_back", "write_unknown"):
                self._settle(plan)
                if plan.kind != "enter":
                    self._follow(plan, user_id, err)
                await self._save()
            else:
                await self._restore(plan, state, stopped)
            raise
        except Exception:  # refused: nothing was sent
            await self._restore(plan, state, stopped)
            raise
        finally:
            self._changing.discard(key)
        if entry["result"] == "unchanged" and (plan.kind == "type" or plan.kind == "enter" and plan.period is None):
            await self._restore(plan, state, stopped)
            return entry
        plan.done = time.time()
        self._settle(plan)
        await self._save()
        self._follow(plan, user_id)
        return entry

    async def _read_again(self, plan: Plan) -> None:
        """The confirmation waited: what the device holds now is what must survive. Values that were not stated are kept,
        and told afterwards, never written."""
        if plan.kind == "type":
            found = await self._read(plan.circuit, (TYPE, *plan.before))
            held = found.pop(TYPE)
            if held is None or held != self._type_name(plan.circuit, plan.source):
                plan.source = None  # another type than the one these values were read under
            plan.before = found
            return
        period, found = await self._read_period(self._owner(plan.circuit))
        if period is not None and not period.over():
            if plan.kind == "leave" and period != plan.period:
                plan.refused = "restated"
            plan.period = period
        elif plan.kind == "enter" and None not in found.values():
            plan.period, plan.known = None, period is not None or self._cleared(found)

    def _keep(self, plan: Plan) -> None:
        owner, circuit = self._owner(plan.circuit), plan.circuit
        if plan.kind == "type":
            curves = self.curves.setdefault(circuit, {})
            if plan.source is not None and circuit not in self.changes:
                curves.pop(str(plan.source), None)
                if keep := self._worth_keeping(plan):
                    curves[str(plan.source)] = {"when": round(time.time()), "values": keep}
            self.changes[circuit] = {"source": plan.source, "target": plan.target, "before": plan.before,
                                     "values": plan.values}
            return
        kept = self.periods.get(owner, {})
        if plan.kind == "enter" and plan.period is None and "start" in kept and (
                kept.get("phase") == "due" or kept.get("unit") != circuit):
            return  # not put back yet, or cleared by another unit that shares it: still the period from before
        # "due" until the change is known: a restart in between must not lose that the years may be missing
        record: dict[str, Any] = {"unit": circuit, "phase": "due" if plan.kind == "leave" else "kept"}
        if plan.period is not None:
            record |= {"start": list(plan.period.start), "end": list(plan.period.end)}
        self.periods[owner] = record

    def _settle(self, plan: Plan) -> None:
        """The change was made, or may have been."""
        owner = self._owner(plan.circuit)
        if plan.kind == "enter":
            self.periods.setdefault(owner, {"unit": plan.circuit})["phase"] = "standby"
            if not plan.known and plan.period is None and "start" not in self.periods[owner]:
                del self.periods[owner]  # not read: no one knows that none was set
        elif plan.kind == "leave" and plan.period is None:
            self.periods.pop(owner, None)
        self._clear_issues(plan.circuit, ISSUES[:1] if plan.kind != "type" else ISSUES[1:])

    # ---- after the change -----------------------------------------------------------------------------------

    def _follow(self, plan: Plan, user_id: str | None, unsure: Exception | None = None) -> None:
        setting = (MODE if plan.kind != "type" else TYPE, plan.circuit)
        self._following[setting] = (plan, user_id, unsure)

        async def follow() -> None:
            await self.writer.settle()
            try:
                if plan.kind == "type":
                    await self._after_type(plan, user_id, unsure)
                elif plan.kind == "leave" and plan.period is not None:
                    await self._after_standby(plan, user_id, unsure)
                else:
                    await self.hub.async_read_now([f"{self._owner(plan.circuit)}/{name}" for name in YEARS])
                await self._read_copies(plan)
            finally:
                self._writing.discard(setting)

        self._tasks[setting] = self.hub.entry.async_create_background_task(
            self.hass, follow(), f"weishaupt put back after {plan.circuit}/{setting[0]}")

    async def _read_copies(self, plan: Plan) -> None:
        """The devices that repeat these values (`shared_with`) show them too."""
        names = plan.before if plan.kind == "type" else YEARS
        circuit = plan.circuit if plan.kind == "type" else self._owner(plan.circuit)
        keys = {f"{circuit}/{name}" for name in names}
        if copies := sorted(m.key for m in self.hub.model.messages.values() if m.shared_with in keys):
            await self.hub.async_read_now(copies)

    async def _write(self, plan: Plan, circuit: str, values: dict[str, float], user_id: str | None,
                     still: Callable[[], Awaitable[bool]]) -> tuple[dict[str, float], str | Exception | None]:
        """Write the values one after the other while `still` holds: what is left at the first that fails, and why."""
        from .writer import WriteFailed
        left = dict(values)
        self._writing.add((MODE if plan.kind != "type" else TYPE, plan.circuit))
        for name, value in values.items():
            if any(c.get("key") == f"{circuit}/{name}" and c["time"] >= plan.done for c in self.writer.changes):
                del left[name]  # set by someone since the change: theirs stays
                continue
            if not await still():
                return left, "changed"
            try:
                await self.writer.async_write(f"{circuit}/{name}", value, user_id, confirmed=True)
            except (WriteRefused, WriteFailed, HomeAssistantError) as err:
                return left, err
            del left[name]
        return left, None

    async def _after_standby(self, plan: Plan, user_id: str | None, unsure: Exception | None) -> None:
        owner, period = self._owner(plan.circuit), plan.period
        assert period is not None
        held = (await self._read(plan.circuit, (MODE,)))[MODE]
        if held == STANDBY:  # put there again, or never left: the period waits for the next time
            self.periods.get(owner, {})["phase"] = "standby"
            await self._save()
            return
        _, found = await self._read_period(owner)
        left, reason = self._years(period), plan.refused or unsure
        if period.over():
            left = {}
        elif held is None or None in found.values():
            if plan.refused == "panel":  # nobody waits for it: looked at again at a later reading of the mode
                self.periods.get(owner, {})["phase"] = "standby"
                return
            reason = unsure or "no_answer"
        elif tuple(found[name] for name in DAYS) != period.days or all(found[name] for name in YEARS):
            left = {}  # another period was entered, or this one is still there
        elif not self._cleared(found):
            reason = "one_year"
        elif reason is None:
            left, reason = await self._write(plan, owner, left, user_id, lambda: self._still(
                plan.circuit, MODE, STANDBY, other=True))
        self.periods.pop(owner, None)
        await self._save()
        if left and reason is not None:
            language = self.writer._language()
            await self._issue("holiday_not_put_back", plan.circuit, {
                "device": self._device(owner, language), "period": period.text(language),
                "values": self._listed(owner, left, language), "reason": await self._why(reason, language)})

    async def _after_type(self, plan: Plan, user_id: str | None, unsure: Exception | None) -> None:
        circuit, language = plan.circuit, self.writer._language()
        target = self._type_name(circuit, plan.target) or ""
        found = await self._read(circuit, (TYPE, *plan.before))
        held = found.pop(TYPE)
        left, reason = dict(plan.values), plan.refused or unsure
        if held is None or None in found.values():
            reason = unsure or "no_answer"
        else:
            left = {name: value for name, value in left.items() if found[name] != value}
            if held != target:
                reason = unsure or "changed"
            elif reason is None and left:
                async def still() -> bool:
                    return await self._still(circuit, TYPE, target)

                left, reason = await self._write(plan, circuit, left, user_id, still)
        unchanged = held is not None and held == self._type_name(circuit, plan.source)  # the type was not changed after all
        self.changes.pop(circuit, None)
        # what went through the change as it was, or may have (None: not known): not a value of the new type
        self.carried[circuit] = {"type": plan.target, "values": {
            name: found[name] for name, value in plan.before.items()
            if (name in left or name not in plan.values) and (None in (value, found[name]) or found[name] == value)}}
        await self._save()
        if unchanged:
            return
        types = {"device": self._device(circuit, language), "type": self._type_label(circuit, plan.target, language)}
        if left and reason is not None:
            await self._issue("curve_not_put_back", circuit, types | {
                "values": self._listed(circuit, left, language), "reason": await self._why(reason, language)})
        others = [name for name in plan.before if name not in plan.values]
        if others and held in (None, target):
            await self._issue("circuit_type_changed", circuit, types | {
                "former": self._type_label(circuit, plan.source, language),
                "values": ", ".join(f"{self._listed(circuit, {name: plan.before[name]}, language)} → "
                                    f"{self._shown(f'{circuit}/{name}', found[name])}" for name in others)})

    @callback
    def _on_reading(self, key: str | None) -> None:
        """A unit that stood in Standby reads another mode, which was not set here: its years are looked at, and told."""
        circuit, _, name = (key or "").partition("/")
        if name != MODE or key in self._changing:
            return
        owner = self._owner(circuit)
        record = self.periods.get(owner, {})
        if record.get("phase") != "standby" or record.get("unit") != circuit:
            return
        held = self._value(key, self.hub.reading(key))
        if held is None or held == STANDBY or time.monotonic() - self._asked_left.get(circuit, -LEFT_AGAIN) < LEFT_AGAIN:
            return
        if (period := self._period(owner)) is None:
            del self.periods[owner]  # it had none, and what it has now is not known
            return
        self._asked_left[circuit] = time.monotonic()
        record["phase"] = "due"  # until it was looked at: Standby set meanwhile does not forget the period
        self._follow(Plan("leave", circuit, time.time(), period, refused="panel"), None)

    # ---- repairs --------------------------------------------------------------------------------------------

    def _issue_id(self, kind: str, circuit: str) -> str:
        return f"{kind}_{self.hub.entry.entry_id}_{circuit}"

    def _clear_issues(self, circuit: str, kinds: tuple[str, ...]) -> None:
        for kind in kinds:
            ir.async_delete_issue(self.hass, DOMAIN, self._issue_id(kind, circuit))

    async def _issue(self, kind: str, circuit: str, placeholders: dict[str, str]) -> None:
        """Kept across restarts: it is the only place that has the values."""
        _LOGGER.warning("%s: %s", kind, placeholders)
        ir.async_create_issue(self.hass, DOMAIN, self._issue_id(kind, circuit), is_fixable=True, is_persistent=True,
                              severity=ir.IssueSeverity.WARNING, translation_key=kind,
                              translation_placeholders=placeholders, data={"kind": "notice"})


async def async_forget(hass: HomeAssistant, entry_id: str) -> None:
    """The entry is removed: what was kept for it, and its repairs."""
    await put_back_store(hass, entry_id).async_remove()
    registry = ir.async_get(hass)
    for domain, issue_id in list(registry.issues):
        if domain == DOMAIN and issue_id.startswith(tuple(f"{kind}_{entry_id}_" for kind in ISSUES)):
            ir.async_delete_issue(hass, DOMAIN, issue_id)
