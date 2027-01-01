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
the values to enter by hand. Nothing is written that the confirmation did not state, nor anything after a restart. What was
not put back stays kept as long as that repair is open, whatever is changed next, and is offered again.

The holiday period is one thing: before each of its two years, the days, the months, the other year and the mode of every
unit that has this period are read again. While one of them stands in Standby, nothing is written.

Values are kept for the type they were read under, and go back to that type only. To a floor type nothing is written that
does not fit it (`FLOOR_SLOPES`, `FLOOR_MAXIMUM`), nor a value the circuit brought along from the type before: what was set
for radiators must not reach a floor. The latter is known only of a change made here: after one made at the unit, a maximum
of radiators that also fits a floor is taken for the floor's.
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
# the start first: with only one of them written, the period then ends in the year 0 and none is running. Neither is written
# alone on purpose (`_put_years`)
YEARS = ("HolidayStartYear", "HolidayEndYear")
# Slope of the heating curve a floor type takes (user manual of the room unit 83277704, p. 33; evidence/heating-curve.md of
# the definitions), by the ebusd name of the type. For the other types a slope the device held under them is taken as it is.
FLOOR_SLOPES = {"FloorBaseHeating": (2.5, 6.0), "FloorHeating": (4.0, 10.0)}
TYPES = (*FLOOR_SLOPES, "Radiator60", "Radiator70", "Convector", "Universal")  # one that is not here gets nothing back
FLOOR_MAXIMUM = 50.0  # °C, the maximum flow temperature the vendor tool sets for a floor type
PLAN_MAX_AGE = 60.0  # seconds after which what was read for the confirmation is read again before the change: well above
# the time a reading takes (six dates at one request every 2 s)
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
        "shared": "{device} has the same holiday period and stands in Standby: as long as it does, nothing is written, "
                  "and Home Assistant keeps the period until it leaves Standby too.",
        "stay": "Still kept for the type {type}, since they are not back yet: {values}.",
        "not_kept": "Not kept: {values}.",
    },
    "fr": {
        "enter": "Passer en Standby puis en revenir efface les deux années de la période de vacances de cette commande "
                 "à distance. Home Assistant garde la période {period} ({values}) et n'en écrit rien maintenant. Quand vous "
                 "sortirez la commande de Standby dans Home Assistant, la confirmation proposera de remettre les deux "
                 "années. Si vous quittez Standby sur la commande elle-même, ressaisissez-les à la main.",
        "leave": "Après Standby, les deux années de la période de vacances valent 0. Environ 10 secondes après ce "
                 "changement, Home Assistant relit la période. Si les deux années valent 0 et si les jours et les mois sont "
                 "toujours ceux de {period}, il écrit aussi sur {device} : {values}. Chaque valeur est relue. Si la période "
                 "a changé entre-temps, rien de plus n'est écrit.",
        "over": "La période de vacances {period} est passée : ses années ne sont pas remises après Standby.",
        "nothing": "Les deux années de la période de vacances valent 0, et Home Assistant n'a gardé aucune période ayant "
                   "ces jours et ces mois : rien n'est remis. Si une période doit être réglée, ressaisissez-la une fois "
                   "la commande sortie de Standby.",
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
        "shared": "{device} a la même période de vacances et est en Standby : tant que c'est le cas, rien n'est écrit, "
                  "et Home Assistant garde la période jusqu'à ce qu'elle en sorte aussi.",
        "stay": "Toujours gardées pour le type {type}, car elles ne sont pas encore remises : {values}.",
        "not_kept": "Non gardé : {values}.",
    },
    "de": {
        "enter": "Standby und zurück löscht die beiden Jahre des Urlaubszeitraums dieser Fernbedienstation. Home "
                 "Assistant merkt sich den Zeitraum {period} ({values}) und schreibt jetzt nichts davon. Wenn Sie sie in Home "
                 "Assistant aus Standby nehmen, bietet die Bestätigung an, die beiden Jahre wieder einzutragen. Wird "
                 "Standby am Gerät selbst verlassen, geben Sie sie von Hand wieder ein.",
        "leave": "Nach Standby stehen die beiden Jahre des Urlaubszeitraums auf 0. Etwa 10 Sekunden nach dieser Änderung "
                 "liest Home Assistant den Zeitraum erneut. Stehen beide Jahre auf 0 und sind Tage und Monate noch die von "
                 "{period}, schreibt es außerdem auf {device}: {values}. Jeder Wert wird zurückgelesen. Ist der Zeitraum "
                 "dann ein anderer, wird nichts weiter geschrieben.",
        "over": "Der Urlaubszeitraum {period} ist vorbei: Seine Jahre werden nach Standby nicht wieder eingetragen.",
        "nothing": "Die beiden Jahre des Urlaubszeitraums stehen auf 0, und Home Assistant hat keinen Zeitraum mit diesen "
                   "Tagen und Monaten gemerkt: Es wird nichts wieder eingetragen. Soll ein Zeitraum gelten, geben Sie ihn "
                   "erneut ein, sobald die Fernbedienstation Standby verlassen hat.",
        "kept": "Die jetzigen Werte werden für den Typ {type} gemerkt: {values}.",
        "back": "Eine Änderung des Typs setzt die Steilheit der Heizkennlinie zurück und kann die maximale Vorlauftemperatur "
                "ändern. Etwa 10 Sekunden nach dieser Änderung liest Home Assistant beide erneut und schreibt außerdem, wo "
                "sie abweichen, die am {date} gemerkten Werte, als dieser Heizkreis zuletzt den Typ {type} hatte: {values}. "
                "Jeder Wert wird zurückgelesen.",
        "none": "Eine Änderung des Typs setzt die Steilheit der Heizkennlinie zurück und kann die maximale Vorlauftemperatur "
                "ändern. Für den Typ {type} gibt es nichts wieder einzutragen: Home Assistant schreibt nichts weiter und "
                "zeigt Ihnen die Werte vorher und nachher. Stellen Sie dann Werte ein, die zum neuen Typ passen "
                "(Fußbodenheizung: höchstens 50 °C).",
        "not_written": "Nicht geschrieben: {values}.",
        "shared": "{device} hat denselben Urlaubszeitraum und steht in Standby: Solange das so ist, wird nichts "
                  "geschrieben, und Home Assistant merkt sich den Zeitraum, bis auch sie Standby verlässt.",
        "stay": "Für den Typ {type} weiterhin gemerkt, weil noch nicht wieder eingetragen: {values}.",
        "not_kept": "Nicht gemerkt: {values}.",
    },
    "nl": {
        "enter": "Standby en terug wist de twee jaren van de vakantieperiode van deze afstandsbedieningseenheid. Home "
                 "Assistant bewaart de periode {period} ({values}) en schrijft er nu niets van. Wanneer u deze in Home Assistant uit "
                 "Standby haalt, stelt die bevestiging voor om de twee jaren terug te zetten. Wordt Standby op de eenheid "
                 "zelf verlaten, voer ze dan met de hand opnieuw in.",
        "leave": "Na Standby staan de twee jaren van de vakantieperiode op 0. Ongeveer 10 seconden na deze wijziging leest "
                 "Home Assistant de periode opnieuw. Staan beide jaren op 0 en zijn de dagen en maanden nog die van "
                 "{period}, dan schrijft het ook op {device}: {values}. Elke waarde wordt teruggelezen. Is de periode dan "
                 "een andere, dan wordt er niets meer geschreven.",
        "over": "De vakantieperiode {period} is voorbij: de jaren worden na Standby niet teruggezet.",
        "nothing": "De twee jaren van de vakantieperiode staan op 0 en Home Assistant heeft geen periode met deze dagen en "
                   "maanden bewaard: er wordt niets teruggezet. Moet er een periode gelden, voer ze dan opnieuw in zodra "
                   "de eenheid Standby heeft verlaten.",
        "kept": "De waarden van nu worden bewaard voor het type {type}: {values}.",
        "back": "Een wijziging van het type zet de steilheid van de stookcurve terug en kan de maximale vertrektemperatuur "
                "wijzigen. Ongeveer 10 seconden na deze wijziging leest Home Assistant ze opnieuw en schrijft het ook, waar "
                "ze verschillen, de waarden die op {date} zijn bewaard, toen deze stookkring het laatst het type {type} "
                "had: {values}. Elke waarde wordt teruggelezen.",
        "none": "Een wijziging van het type zet de steilheid van de stookcurve terug en kan de maximale vertrektemperatuur "
                "wijzigen. Voor het type {type} is er niets terug te zetten: Home Assistant schrijft niets meer en toont u "
                "de waarden ervoor en erna. Stel daarna waarden in die bij het nieuwe type passen (vloerverwarming: "
                "hoogstens 50 °C).",
        "not_written": "Niet geschreven: {values}.",
        "shared": "{device} heeft dezelfde vakantieperiode en staat in Standby: zolang dat zo is, wordt er niets "
                  "geschreven, en Home Assistant bewaart de periode tot ook deze Standby verlaat.",
        "stay": "Nog steeds bewaard voor het type {type}, omdat ze nog niet zijn teruggezet: {values}.",
        "not_kept": "Niet bewaard: {values}.",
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
           "period_changed": "the period was changed or set again meanwhile",
           "standby": "a room unit with this period was set to Standby again meanwhile",
           "unsure": "it was also set in Home Assistant meanwhile, and the result is not known",
           "carried": "came along from the type before",
           "unfit": "does not fit this type",
           "not_kept": "no value kept under this type"},
    "fr": {"restart": "Home Assistant a redémarré, ou l'intégration a été rechargée, avant que ce soit fait",
           "no_answer": "l'appareil n'a pas pu être relu après le changement",
           "panel": "Standby a été quitté sur la commande à distance elle-même, pas dans Home Assistant",
           "restated": "les valeurs ont changé entre la demande de confirmation et le changement",
           "one_year": "une seule des deux années vaut 0",
           "changed": "le réglage a de nouveau été changé entre-temps",
           "period_changed": "la période a été changée ou saisie de nouveau entre-temps",
           "standby": "une commande à distance qui a cette période a de nouveau été mise en Standby entre-temps",
           "unsure": "il a aussi été réglé dans Home Assistant entre-temps, et le résultat n'est pas connu",
           "carried": "vient du type précédent",
           "unfit": "ne convient pas à ce type",
           "not_kept": "aucune valeur gardée sous ce type"},
    "de": {"restart": "Home Assistant wurde neu gestartet oder die Integration neu geladen, bevor es erledigt war",
           "no_answer": "das Gerät konnte nach der Änderung nicht gelesen werden",
           "panel": "Standby wurde am Gerät selbst verlassen, nicht in Home Assistant",
           "restated": "die Werte haben sich zwischen der Rückfrage und der Änderung geändert",
           "one_year": "nur eines der beiden Jahre steht auf 0",
           "changed": "die Einstellung wurde inzwischen erneut geändert",
           "period_changed": "der Zeitraum wurde inzwischen geändert oder neu eingegeben",
           "standby": "eine Fernbedienstation mit diesem Zeitraum wurde inzwischen wieder auf Standby gestellt",
           "unsure": "der Wert wurde inzwischen auch in Home Assistant eingestellt, und das Ergebnis ist nicht bekannt",
           "carried": "stammt vom vorherigen Typ",
           "unfit": "passt nicht zu diesem Typ",
           "not_kept": "kein Wert unter diesem Typ gemerkt"},
    "nl": {"restart": "Home Assistant werd herstart, of de integratie herladen, voordat het gebeurd was",
           "no_answer": "het apparaat kon na de wijziging niet worden gelezen",
           "panel": "Standby werd op de afstandsbedieningseenheid zelf verlaten, niet in Home Assistant",
           "restated": "de waarden zijn veranderd tussen de vraag om bevestiging en de wijziging",
           "one_year": "slechts één van de twee jaren staat op 0",
           "changed": "de instelling werd ondertussen opnieuw gewijzigd",
           "period_changed": "de periode werd ondertussen gewijzigd of opnieuw ingevoerd",
           "standby": "een afstandsbedieningseenheid met deze periode werd ondertussen opnieuw in Standby gezet",
           "unsure": "de waarde werd ondertussen ook in Home Assistant ingesteld, en het resultaat is niet bekend",
           "carried": "komt van het vorige type",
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
    read: float  # time.time() at the end of the readings
    asked: float = 0.0  # and at their start
    period: Period | None = None
    again: bool = False  # the period is the one kept from before, not one the device holds
    known: bool = True  # enter: both years were read 0, so that no period means none is set
    source: int | None = None  # type: the raw value the confirmation calls the present one, None when it is not known
    former: int | None = None  # and the one the device had just before the change: another one when it was set at the unit
    target: int = 0
    under: dict[str, float | None] = field(default_factory=dict)  # setting name -> value read under the type `source`
    before: dict[str, float | None] = field(default_factory=dict)  # and just before the change
    values: dict[str, float] = field(default_factory=dict)  # setting name -> value to put back
    refused: str | None = None  # why nothing may be written after all: a key of REASON
    done: float = 0.0  # time.time() of the change


class PutBack:
    """Of one writer; see the module."""

    def __init__(self, writer: Writer) -> None:
        self.writer, self.hub, self.hass = writer, writer.hub, writer.hass
        self._store = put_back_store(writer.hass, writer.hub.entry.entry_id)
        # unit that keeps the period -> {"unit": circuit in Standby, "phase", "start", "end"}, without dates when the unit had
        # no period. "kept": Standby is being set; "standby"; "due": it is being left; "told": not put back, in a repair.
        # "told": true as well while that repair is of this period, whatever the phase
        self.periods: dict[str, dict[str, Any]] = {}
        # circuit -> raw type -> {"when", "values", "open"}; "open": setting name -> what the device held when it was told
        # that the value was not put back (None: not known)
        self.curves: dict[str, dict[str, dict[str, Any]]] = {}
        self.changes: dict[str, dict[str, Any]] = {}  # circuit -> a change of type whose sequel is not done
        self.carried: dict[str, dict[str, Any]] = {}  # circuit -> {"type", "values"}: what kept its value through a change
        self._tasks: dict[tuple[str, str], asyncio.Task] = {}  # (setting, circuit) -> what follows its change
        self._following: dict[tuple[str, str], tuple[Plan, str | None, Exception | None]] = {}  # and what it was given
        self._writing: set[tuple[str, str]] = set()
        self._changing: set[str] = set()  # modes and types being written now
        self._period_lock = asyncio.Lock()  # two units with one period, taken out of Standby together
        self._closed = False  # the entry was unloaded: another PutBack has the store and the repairs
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
                plan = Plan("leave", str(record.get("unit") or owner), time.time(), period=period, refused="restart")
                self._follow(plan, None)
        for circuit, change in list(self.changes.items()):
            if not isinstance(change.get("target"), int):
                del self.changes[circuit]
                continue
            self._follow(Plan("type", circuit, time.time(), former=change.get("former"), target=change["target"],
                              before=dict(change.get("before") or {}), values=dict(change.get("values") or {}),
                              refused="restart"), None)
        self.hub.async_observe(self._on_reading)
        self.hub.async_on_close(self._close)

    @callback
    def _close(self) -> None:
        self._closed = True

    async def _save(self) -> None:
        if self._closed:
            return
        await self._store.async_save({"periods": self.periods, "curves": self.curves, "changes": self.changes,
                                      "carried": self.carried})

    def _told(self, owner: str) -> bool:
        """Whether the repair with the period kept for this unit is still open: until then the period is not forgotten."""
        return bool(self.periods.get(owner, {}).get("told")) and self._is_open("holiday_not_put_back", owner)

    def _open(self, circuit: str, raw: int | None) -> dict[str, float | None]:
        """The values kept for a type that were not put back, while their repair is open."""
        found = self.curves.get(circuit, {}).get(str(raw), {}).get("open")
        return found if isinstance(found, dict) and self._is_open("curve_not_put_back", f"{circuit}_{raw}") else {}

    def _period(self, owner: str) -> Period | None:
        record = self.periods.get(owner, {})
        if record.get("phase") == "told" and not self._told(owner):
            return None  # the user closed the repair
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
        found = await self._read_keys([f"{circuit}/{name}" for name in names])
        return {name: found[f"{circuit}/{name}"] for name in names}

    async def _read_keys(self, keys: list[str]) -> dict[str, float | str | None]:
        asked = time.time()
        for _ in range(2):
            if left := [key for key in keys if not self.writer.read_since(key, asked)]:
                await self.hub.async_read_now(left)
        return {key: self._value(key, self.hub.reading(key) if self.writer.read_since(key, asked) else None)
                for key in keys}

    async def _modes(self, circuit: str) -> dict[str, float | str | None]:
        """The operating mode of this unit and of every other one that has the same holiday period, by circuit. Not of one
        whose mode is that of another (`shared_with`, room unit 2 from definitions 5.0.0): it leaves Standby with it."""
        owner = self._owner(circuit)
        others = [m.circuit for m in self.hub.model.messages.values()
                  if m.name == MODE and m.circuit != circuit and m.key in self.hub.usable and not m.shared_with
                  and self._owner(m.circuit) == owner]
        found = await self._read_keys([f"{unit}/{MODE}" for unit in (circuit, *others)])
        return {key.partition("/")[0]: held for key, held in found.items()}

    def _results_since(self, keys: set[str], since: float) -> list[str]:
        """The results of what was written here to these settings since then, from the write journal."""
        return [c["result"] for c in self.writer.changes if c.get("key") in keys and c["time"] >= since]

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

    def _raw_type(self, circuit: str, name: float | str | None) -> int | None:
        message = self._message(circuit, TYPE)
        values = (message.fields[0].values or {}) if message is not None else {}
        return next((int(raw) for raw, text in values.items() if text == name), None)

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
        text, kept = TEXT[language], self._period(owner)
        read = None not in found.values()
        plan = Plan("enter" if entering else "leave", circuit, time.time(), asked=asked, period=period,
                    known=read and self._cleared(found))
        if period is None and kept is not None and (self._fits(kept, found) if read else not entering):
            period = plan.period = kept
            plan.again = True
        if period is not None and period.over():
            plan.period, plan.known = None, True
            return plan, text["over"].format(period=period.text(language))
        if entering:
            if period is None:
                return plan, "" if plan.known else self._by_hand(spec, language)
            if not self._writable(owner, period):
                return plan, self._by_hand(spec, language, self._years(period))
            return plan, text["enter"].format(period=period.text(language),
                                              values=self._listed(owner, self._years(period), language))
        if period is None:
            if not read or not self._cleared(found):
                return plan, self._by_hand(spec, language)
            record = self.periods.get(owner)
            return plan, "" if record is not None and "start" not in record else text["nothing"]
        if not self._writable(owner, period):
            plan.period = None
            return plan, self._by_hand(spec, language, self._years(period))
        others = [unit for unit, mode in (await self._modes(circuit)).items() if unit != circuit and mode == STANDBY]
        return plan, " ".join([
            text["leave"].format(period=period.text(language), device=self._device(owner, language),
                                 values=self._listed(owner, self._years(period), language)),
            *(text["shared"].format(device=self._device(unit, language)) for unit in others)])

    def _suits(self, circuit: str, raw: int, name: str, value: float) -> bool:
        """Whether a value may be put back under this type at all."""
        type_name = self._type_name(circuit, raw)
        if type_name not in FLOOR_SLOPES:
            return type_name in TYPES
        if name == "GradientCurve":
            low, high = FLOOR_SLOPES[type_name]
            return low <= value <= high
        return value <= FLOOR_MAXIMUM

    def _worth_keeping(self, plan: Plan) -> tuple[dict[str, float], dict[str, float], dict[str, str]]:
        """Of the values read under the type that is left: those to keep; those kept before that stay instead, since they
        were not put back and the device holds what it held then; and why another one is not kept (a key of REASON).
        Nothing while what follows the change to that type is not done: they may still be those of the type before. For a
        floor type, not one that came through that change as it was."""
        keep: dict[str, float] = {}
        stay: dict[str, float] = {}
        dropped: dict[str, str] = {}
        if plan.source is None or plan.circuit in self.changes:
            return keep, stay, dropped
        carried = self.carried.get(plan.circuit, {})
        brought = carried.get("values", {}) if carried.get("type") == plan.source \
            and self._type_name(plan.circuit, plan.source) in FLOOR_SLOPES else {}
        not_back = self._open(plan.circuit, plan.source)
        kept = self.curves.get(plan.circuit, {}).get(str(plan.source), {}).get("values", {})
        for name, value in plan.under.items():
            if name in not_back and name in kept and (None in (value, not_back[name]) or value == not_back[name]):
                stay[name] = kept[name]
            elif value is None:
                continue
            elif not self._suits(plan.circuit, plan.source, name, value):
                dropped[name] = "unfit"
            elif brought.get(name, "") in (None, value):
                dropped[name] = "carried"
            else:
                keep[name] = value
        return keep, stay, dropped

    async def _plan_type(self, spec: WriteSpec, value: int, language: str) -> tuple[Plan | None, str]:
        circuit, text, asked = spec.circuit, TEXT[language], time.time()
        names = tuple(m.name for m in concerned_by(spec, self.hub.model))
        found = await self._read(circuit, (TYPE, *names))
        source = self._raw_type(circuit, found.pop(TYPE))
        plan = Plan("type", circuit, time.time(), asked=asked, source=source, former=source, target=value,
                    under=found, before=dict(found))
        if source == value:
            return plan, ""  # nothing changes, unless the type is changed at the unit before the user confirms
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
        keep, stay, dropped = self._worth_keeping(plan)
        for name, listed in (("kept", keep), ("stay", stay)):
            if listed:
                parts.append(text[name].format(type=self._type_label(circuit, source, language),
                                               values=self._listed(circuit, listed, language)))
        if dropped:
            parts.append(text["not_kept"].format(values=", ".join(
                f"{self._listed(circuit, {name: found[name]}, language)} ({REASON[language][why]})"
                for name, why in dropped.items())))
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
        if time.time() - plan.read > PLAN_MAX_AGE or self._results_since(self._settings(plan), plan.asked):
            await self._read_again(plan)
        state, key = self._state(plan), f"{plan.circuit}/{setting[0]}"
        self._keep(plan)
        await self._save()
        if self._closed:  # the entry was reloaded meanwhile: writes are off after that
            raise WriteRefused("switch_off")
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

    def _settings(self, plan: Plan) -> set[str]:
        """The settings the plan was made from, but for the one that is changed."""
        circuit = plan.circuit if plan.kind == "type" else self._owner(plan.circuit)
        return {f"{circuit}/{name}" for name in (plan.under if plan.kind == "type" else (*DAYS, *YEARS))}

    async def _read_again(self, plan: Plan) -> None:
        """The confirmation waited, or one of the values was set here since: what the device holds now is what must survive.
        Values that were not stated are kept, and told afterwards, never written. What does not answer now was read for the
        confirmation, which said that it is kept."""
        if plan.kind == "type":
            found = await self._read(plan.circuit, (TYPE, *plan.before))
            held = self._raw_type(plan.circuit, found.pop(TYPE))
            if held is not None and held != plan.source:  # changed at the unit: these are not values of the type stated
                plan.former, plan.before = held, found
                return
            plan.before = {name: plan.under[name] if value is None else value for name, value in found.items()}
            plan.under = dict(plan.before)
            return
        owner = self._owner(plan.circuit)
        period, found = await self._read_period(owner)
        read, kept, again = None not in found.values(), self._period(owner), False
        if period is None and read and kept is not None and self._fits(kept, found):
            period, again = kept, True
        if period is not None and not period.over():
            if plan.kind == "leave" and period != plan.period:
                plan.refused = "restated"
            plan.period, plan.again = period, again
        elif plan.kind == "enter" and read:
            plan.period, plan.known = None, period is not None or self._cleared(found)

    def _keep(self, plan: Plan) -> None:
        owner, circuit = self._owner(plan.circuit), plan.circuit
        if plan.kind == "type":
            curves = self.curves.setdefault(circuit, {})
            if plan.source is not None and circuit not in self.changes:
                keep, stay, _ = self._worth_keeping(plan)
                not_back = {name: held for name, held in self._open(circuit, plan.source).items() if name in stay}
                curves.pop(str(plan.source), None)
                if keep or stay:
                    curves[str(plan.source)] = {"when": round(time.time()), "values": keep | stay} | (
                        {"open": not_back} if not_back else {})
            self.changes[circuit] = {"former": plan.former, "target": plan.target, "before": plan.before,
                                     "values": plan.values}
            return
        told = self._told(owner)
        if plan.period is None and "start" in self.periods.get(owner, {}) and (
                told or plan.kind == "enter" and not plan.known):
            return  # not put back yet, or the unit did not say what it holds: still the period from before
        # "due" until the change is known: a restart in between must not lose that the years may be missing
        record: dict[str, Any] = {"unit": circuit, "phase": "due" if plan.kind == "leave" else "kept"}
        if plan.period is not None:
            record |= {"start": list(plan.period.start), "end": list(plan.period.end)}
            if told and plan.again:
                record["told"] = True
        self.periods[owner] = record

    def _settle(self, plan: Plan) -> None:
        """The change was made, or may have been. A repair with values goes only when the device held others since."""
        if plan.kind == "type":
            if plan.source is not None and "open" not in self.curves.get(plan.circuit, {}).get(str(plan.source), {}):
                self._close_issue("curve_not_put_back", f"{plan.circuit}_{plan.source}")
            return
        owner = self._owner(plan.circuit)
        if plan.kind == "enter":
            self.periods.setdefault(owner, {}).update(unit=plan.circuit, phase="standby")
            if not plan.known and plan.period is None and "start" not in self.periods[owner]:
                del self.periods[owner]  # not read: no one knows that none was set
        elif plan.period is None:
            self._not_back(owner)
        if plan.period is not None and not plan.again:
            self._close_issue("holiday_not_put_back", owner)

    def _not_back(self, owner: str) -> None:
        """Nothing more follows, and the unit does not hold the period: kept as long as the repair that tells it is open."""
        if self._told(owner):
            self.periods[owner]["phase"] = "told"
        else:
            self.periods.pop(owner, None)

    # ---- after the change -----------------------------------------------------------------------------------

    def _follow(self, plan: Plan, user_id: str | None, unsure: Exception | None = None) -> None:
        if self._closed:
            return
        setting = (MODE if plan.kind != "type" else TYPE, plan.circuit)
        self._following[setting] = (plan, user_id, unsure)

        async def follow() -> None:
            await self.writer.settle()
            try:
                if plan.kind == "type":
                    await self._after_type(plan, user_id, unsure)
                elif plan.kind == "leave" and plan.period is not None:
                    async with self._period_lock:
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

    async def _period_stands(self, plan: Plan, period: Period, written: dict[str, float]) -> str | None:
        """None while the unit holds the days and months of the period, the years written here and 0 for the others, nobody
        set one of the six here, and no unit that has this period stands in Standby. Otherwise a key of REASON."""
        owner, modes = self._owner(plan.circuit), await self._modes(plan.circuit)
        if STANDBY in modes.values():
            return "standby"
        _, found = await self._read_period(owner)
        if self._results_since({f"{owner}/{name}" for name in (*DAYS, *YEARS) if name not in written}, plan.done):
            return "period_changed"
        if None in modes.values() or None in found.values():
            return "no_answer"
        stated = dict(zip(DAYS, period.days)) | dict.fromkeys(YEARS, 0) | written
        return None if found == stated else "period_changed"

    async def _put_years(self, plan: Plan, period: Period,
                         user_id: str | None) -> tuple[dict[str, float | None], str | Exception | None]:
        """Write the two years, and look at the whole period again after each: what is left, and why."""
        from .writer import WriteFailed
        owner, years = self._owner(plan.circuit), self._years(period)
        left, written = dict(years), {}
        self._writing.add((MODE, plan.circuit))
        for name, value in years.items():
            try:
                await self.writer.async_write(f"{owner}/{name}", value, user_id, confirmed=True)
            except (WriteRefused, WriteFailed, HomeAssistantError) as err:
                return left, err
            del left[name]
            written[name] = value
            reason = await self._period_stands(plan, period, written)
            if reason == "no_answer" and not left:
                break  # both were read back
            if reason is not None:
                # another period, with a year of this one in it, maybe: both are told
                return years if reason == "period_changed" else left, reason
        return left, None

    async def _after_standby(self, plan: Plan, user_id: str | None, unsure: Exception | None) -> None:
        owner, period = self._owner(plan.circuit), plan.period
        assert period is not None
        modes = await self._modes(plan.circuit)
        if self._waits_for(owner, modes):
            await self._save()
            return
        there, found = await self._read_period(owner)
        left, reason, back = self._years(period), plan.refused or unsure, False
        if period.over():
            left = {}
        elif None in modes.values() or None in found.values():
            if plan.refused == "panel":  # nobody waits for it: looked at again at a later reading of the mode
                self.periods.get(owner, {})["phase"] = "standby"
                return
            reason = unsure or "no_answer"
        elif all(found[name] for name in YEARS):  # another period was entered, or this one is still there
            left, back = {}, there is not None
        elif tuple(found[name] for name in DAYS) != period.days:
            left = {}  # another one is being entered
        elif not self._cleared(found):
            reason = "one_year"
        elif reason is None and self._results_since(self._settings(plan), plan.done):
            reason = "period_changed"
        elif reason is None:
            left, reason = await self._put_years(plan, period, user_id)
            back = not left
        waits = reason == "standby" and self._waits_for(owner, await self._modes(plan.circuit))
        if left and reason is not None:
            self.periods[owner] = {"unit": plan.circuit, "phase": "told", "start": list(period.start),
                                   "end": list(period.end), "told": True} | (
                                       {name: self.periods[owner][name] for name in ("unit", "phase")} if waits else {})
        elif back and not waits:
            self.periods.pop(owner, None)
        elif not waits:
            self._not_back(owner)
        await self._save()
        if left and reason is not None:
            language = self.writer._language()
            await self._issue("holiday_not_put_back", owner, {
                "device": self._device(plan.circuit, language), "period": period.text(language),
                "values": self._listed(owner, left, language), "reason": await self._why(reason, language)})
        elif back:
            self._close_issue("holiday_not_put_back", owner)

    def _waits_for(self, owner: str, modes: dict[str, float | str | None]) -> bool:
        """Whether a unit that has this period stands in Standby: put there again, never left, or the other one of two. The
        period then waits until that one leaves it."""
        unit = next((unit for unit, mode in modes.items() if mode == STANDBY), None)
        if unit is not None and owner in self.periods:
            self.periods[owner].update(unit=unit, phase="standby")
        return unit is not None

    async def _put_curve(self, plan: Plan, values: dict[str, float],
                         user_id: str | None) -> tuple[dict[str, float], str | Exception | None]:
        """Write the values one after the other while the circuit has the type they were kept for: what is left, and why."""
        from .writer import WriteFailed
        circuit, left, unsure = plan.circuit, dict(values), None
        self._writing.add((TYPE, circuit))
        for name, value in values.items():
            results = self._results_since({f"{circuit}/{name}"}, plan.done)
            if {"ok", "unchanged"} & set(results):
                del left[name]  # set by someone since the change: theirs stays
                continue
            if set(results) - {"not taken", "not sent"}:
                unsure = "unsure"  # maybe theirs
                continue
            held = (await self._read(circuit, (TYPE,)))[TYPE]
            if held != self._type_name(circuit, plan.target):
                return left, "no_answer" if held is None else "changed"
            try:
                await self.writer.async_write(f"{circuit}/{name}", value, user_id, confirmed=True)
            except (WriteRefused, WriteFailed, HomeAssistantError) as err:
                return left, err
            del left[name]
        return left, unsure

    async def _after_type(self, plan: Plan, user_id: str | None, unsure: Exception | None) -> None:
        circuit, language = plan.circuit, self.writer._language()
        found = await self._read(circuit, (TYPE, *plan.before))
        held = self._raw_type(circuit, found.pop(TYPE))
        left, reason = dict(plan.values), plan.refused or unsure
        if held is None or None in found.values():
            reason = unsure or "no_answer"
        else:
            left = {name: value for name, value in left.items() if found[name] != value}
            if held != plan.target:
                reason = unsure or "changed"
            elif reason is None and left:
                left, reason = await self._put_curve(plan, left, user_id)
        # the type was not changed after all; asked for the one it had, the values say whether it was another meanwhile
        unchanged = held is not None and held == plan.former and (held != plan.target or found == plan.before)
        self.changes.pop(circuit, None)
        # what went through the change as it was, or may have (None: not known): not a value of the new type
        self.carried[circuit] = {"type": plan.target, "values": {
            name: found[name] for name, value in plan.before.items()
            if (name in left or name not in plan.values) and (None in (value, found[name]) or found[name] == value)}}
        told = bool(left) and reason is not None and not unchanged
        if plan.values and not unchanged:
            kept = self.curves.setdefault(circuit, {}).setdefault(
                str(plan.target), {"when": round(time.time()), "values": dict(plan.values)})
            not_back = {name: value for name, value in self._open(circuit, plan.target).items() if name not in plan.values}
            if told:
                not_back |= {name: found[name] if held == plan.target else None for name in left}
            kept.pop("open", None)
            if not_back:
                kept["open"] = not_back
            else:
                self._close_issue("curve_not_put_back", f"{circuit}_{plan.target}")
        await self._save()
        if unchanged:
            return
        types = {"device": self._device(circuit, language), "type": self._type_label(circuit, plan.target, language)}
        if told:
            await self._issue("curve_not_put_back", f"{circuit}_{plan.target}", types | {
                "values": self._listed(circuit, left, language), "reason": await self._why(reason, language)})
        others = [name for name in plan.before if name not in plan.values]
        if others and held in (None, plan.target):
            await self._issue("circuit_type_changed", circuit, types | {
                "former": self._type_label(circuit, None if plan.former == plan.target else plan.former, language),
                "values": ", ".join(f"{self._listed(circuit, {name: plan.before[name]}, language)} → "
                                    f"{self._shown(f'{circuit}/{name}', found[name])}" for name in others)})
        elif held == plan.target:
            self._close_issue("circuit_type_changed", circuit)

    @callback
    def _on_reading(self, key: str | None) -> None:
        """A unit that stood in Standby reads another mode, which was not set here: its years are looked at, and told."""
        circuit, _, name = (key or "").partition("/")
        if name != MODE or key in self._changing:
            return
        owner = self._owner(circuit)
        record = self.periods.get(owner, {})
        if record.get("phase") not in ("kept", "standby") or record.get("unit") != circuit:
            return
        held = self._value(key, self.hub.reading(key))
        if record["phase"] == "kept":  # reloaded while Standby was being set
            if held == STANDBY:
                record["phase"] = "standby"
            return
        if held is None or held == STANDBY or time.monotonic() - self._asked_left.get(circuit, -LEFT_AGAIN) < LEFT_AGAIN:
            return
        if (period := self._period(owner)) is None:
            del self.periods[owner]  # it had none, and what it has now is not known
            return
        self._asked_left[circuit] = time.monotonic()
        record["phase"] = "due"  # until it was looked at: Standby set meanwhile does not forget the period
        self._follow(Plan("leave", circuit, time.time(), period=period, refused="panel"), None)

    # ---- repairs --------------------------------------------------------------------------------------------

    def _issue_id(self, kind: str, what: str) -> str:
        """`what`: the unit that keeps the period, the circuit, or the circuit and the raw type its values are for."""
        return f"{kind}_{self.hub.entry.entry_id}_{what}"

    def _is_open(self, kind: str, what: str) -> bool:
        return ir.async_get(self.hass).async_get_issue(DOMAIN, self._issue_id(kind, what)) is not None

    def _close_issue(self, kind: str, what: str) -> None:
        if not self._closed:
            ir.async_delete_issue(self.hass, DOMAIN, self._issue_id(kind, what))

    async def _issue(self, kind: str, what: str, placeholders: dict[str, str]) -> None:
        """Kept across restarts: it is the only place that shows the values."""
        if self._closed:
            return
        _LOGGER.warning("%s: %s", kind, placeholders)
        ir.async_create_issue(self.hass, DOMAIN, self._issue_id(kind, what), is_fixable=True, is_persistent=True,
                              severity=ir.IssueSeverity.WARNING, translation_key=kind,
                              translation_placeholders=placeholders, data={"kind": "notice"})


async def async_forget(hass: HomeAssistant, entry_id: str) -> None:
    """The entry is removed: what was kept for it, and its repairs."""
    await put_back_store(hass, entry_id).async_remove()
    registry = ir.async_get(hass)
    for domain, issue_id in list(registry.issues):
        if domain == DOMAIN and issue_id.startswith(tuple(f"{kind}_{entry_id}_" for kind in ISSUES)):
            ir.async_delete_issue(hass, DOMAIN, issue_id)
