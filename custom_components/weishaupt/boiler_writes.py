"""The settings of a boiler the bridge can write (Weishaupt2MQTT 0.8.0 and later): changed in the panel only.

This integration still writes nothing to a boiler itself: over a direct connection to ebusd, and for every setting the
bridge does not name, `boiler_never_written` holds. A setting is offered when the bridge lists it (`boiler_write` in
`bridge/metadata`: its option is on and its ebusd loaded the write) and the definitions here class it `boiler`. No entity
is made for it, so that no automation can set one: a person confirms each value in the panel, seeing the value held.

The bridge does the write as a sequence of about three minutes (its contract, "Settings of a boiler") and answers twice:
`in_progress`, then the outcome. The outcome is also in the retained `bridge/boiler_write`, which gives it after a lost
connection. After a doubtful write the bridge blocks: a repair names the value to set at the panel of the boiler."""
from __future__ import annotations

import asyncio
import logging
import time
import uuid
from typing import TYPE_CHECKING, Any

from homeassistant.core import callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import issue_registry as ir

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
DONE_TIMEOUT = 420.0  # for the outcome: up to 75 s until the burner's state is known, reads, two minutes, reads
# the refusals of the bridge with a text of their own; any other is told with its detail
REFUSALS = frozenset({"boiler_writes_disabled", "boiler_writes_blocked", "boiler_state_unreadable", "boiler_write_running",
                      "boiler_busy", "boiler_fault", "boiler_dhw", "boiler_status_unknown", "boiler_check_byte",
                      "boiler_store_differs", "value_changed"})
NOTE = {
    "en": "This is a setting of the boiler. The bridge writes it only while the burner is off and no hot water is being"
          " heated, otherwise it refuses: try again later. It checks the value after two minutes: allow about three "
          "minutes. If the check fails, a repair says which value to set at the panel of the boiler.",
    "fr": "C'est un réglage de la chaudière. Le pont ne l'écrit que si le brûleur est éteint et sans charge d'eau "
          "chaude, sinon il refuse : réessayez plus tard. Il contrôle la valeur après deux minutes : comptez environ "
          "trois minutes. Si le contrôle échoue, une réparation indique la valeur à remettre au panneau de la "
          "chaudière.",
    "de": "Dies ist eine Einstellung des Kessels. Die Bridge schreibt sie nur bei ausgeschaltetem Brenner und ohne "
          "Warmwasserladung, sonst lehnt sie ab: später erneut versuchen. Sie prüft den Wert nach zwei Minuten: Das "
          "dauert etwa drei Minuten. Schlägt die Prüfung fehl, nennt eine Reparatur den Wert, der am Bedienfeld des "
          "Kessels einzustellen ist.",
    "nl": "Dit is een instelling van de ketel. De bridge schrijft die alleen als de brander uit is en er geen warm "
          "water wordt geladen, anders weigert ze: probeer het later opnieuw. Ze controleert de waarde na twee minuten:"
          " reken op ongeveer drie minuten. Mislukt de controle, dan noemt een reparatie de waarde die op het "
          "bedieningspaneel van de ketel moet worden ingesteld.",
}


class BoilerSettings:
    def __init__(self, hub: MqttHub, writer: MqttWriter) -> None:
        self.hub, self.writer = hub, writer
        self._expected: dict[str, float] = {}  # the value shown in the confirmation that waits, by setting
        self._waiting: dict[str, asyncio.Future[dict[str, Any]]] = {}  # correlation id -> the outcome
        self._started: dict[str, asyncio.Event] = {}
        self._active = 0  # writes under way here
        self._stopped = False

    @property
    def specs(self) -> dict[str, WriteSpec]:
        """The settings the bridge names, as the definitions here know them."""
        specs = {}
        for key, offer in self.hub.bridge_boiler.items():
            message = self.hub.model.messages.get(key)
            fld = single_setting(message) if message is not None else None
            if message is None or fld is None or message.write is None or message.write.risk != RISK \
                    or message.write.level != RISK or message.circuit not in self.hub.circuits or key not in self.hub.usable:
                continue
            values = labels = None
            if fld.values:
                names = offer.get("values")
                values = {int(raw): name for raw, name in fld.values.items() if isinstance(names, list) and name in names}
                labels = {int(raw): label for raw, label in (fld.value_labels or {}).items()}
                low, high, step = 0.0, 0.0, 1.0
                if not values:
                    continue
            else:
                try:
                    low, high, step = (float(offer[name]) for name in ("min", "max", "step"))
                except (KeyError, TypeError, ValueError):
                    continue
                if not (low < high and step > 0):
                    continue
            specs[key] = WriteSpec(
                key, message.circuit, message.name, message.address.lower(), message.name, fld.type, fld.divisor or 1,
                low, high, step, fld.unit, message.write.source, RISK, message.write.proof, tuple(message.write.open),
                "definitions", values=values, value_labels=labels, below=message.write.below, above=message.write.above,
                installer=True, read_values=None if fld.values is None else {int(r): n for r, n in fld.values.items()})
        return specs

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
        self.writer._create_pending(spec, value, user_id, True, language, None, NOTE.get(language, NOTE["en"]))

    async def async_write(self, key: str, value: float, user_id: str | None, confirmed: bool) -> dict[str, Any]:
        expected = self._expected.pop(key, None)
        spec = self._check(key, value)
        if not confirmed or expected is None:
            raise WriteRefused("boiler_never_written", setting=key)
        writer = self.writer
        writer.guard.check(spec.register_id, value, spec.minimum, spec.maximum, None, None)
        writer.guard.record(spec.register_id, None)
        await writer._save_guard()

        def sent(number: float) -> Any:
            if spec.values is not None:
                return (spec.read_values or {}).get(int(number), int(number))
            return int(number) if float(number).is_integer() else number

        topic = f"{self.hub.base_topic}/{spec.circuit}/boiler/set"
        payload = {"setting": spec.name, "value": sent(value), "expected": sent(expected), "confirm": True}
        self._active += 1
        try:
            return self._told(spec, value, expected, user_id, topic, await self._publish_and_wait(topic, payload))
        finally:
            self._active -= 1

    def _told(self, spec: WriteSpec, value: float, expected: float, user_id: str | None, topic: str,
              result: dict[str, Any]) -> dict[str, Any]:
        """The journal entry of an outcome; raises for one that is not the value written."""
        writer, key = self.writer, spec.key
        status = str(result.get("status", "error"))
        after = result.get("after")
        # in the words of the journal (`RESULT_TEXT`)
        shown = {"not_taken": "not taken", "refused": "not sent"}.get(status, status)
        if status == "error" and result.get("reason") == "not_sent":
            shown = "not sent"
        writer._trace(spec, {
            "time": time.time(), "key": key, "register": spec.register_id, "source": spec.source, "risk": spec.risk,
            "confirmed": True, "user_id": user_id, "before": spec.shown(expected), "requested": spec.shown(value),
            "telegram": f"mqtt:{topic}", "read_back": self._number(spec, after), "result": shown, "frame": f"mqtt:{topic}"})
        entry = writer.journal[-1]
        if status in ("ok", "unchanged"):
            return entry
        language = writer._language()
        if status == "refused":
            reason = str(result.get("reason"))
            detail = result.get("detail") or reason
            if reason in REFUSALS:
                raise WriteRefused(reason, setting=key, reason=detail, current=result.get("current", "?"))
            raise WriteFailed("write_failed", setting=key, reason=detail)
        if status == "not_taken":
            back = self._number(spec, after)
            raise WriteFailed("not_taken", setting=key, requested=_text(spec, value, language),
                              read_back=_text(spec, back, language))
        if status == "doubtful":
            raise WriteFailed("boiler_doubtful", setting=key, value=_text(spec, expected, language))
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

    async def _publish_and_wait(self, topic: str, payload: dict[str, Any]) -> dict[str, Any]:
        cid = uuid.uuid4().hex[:12]
        outcome: asyncio.Future[dict[str, Any]] = asyncio.get_running_loop().create_future()
        started = asyncio.Event()
        self._waiting[cid], self._started[cid] = outcome, started
        try:
            if self._stopped:
                raise WriteFailed("write_failed", setting=topic, reason="the integration is being reloaded")
            try:
                await self.hub.async_command(topic, {**payload, "correlation_id": cid})
            except HomeAssistantError as err:
                from .mqtt_bridge import NotSent
                if isinstance(err, NotSent):
                    raise WriteFailed("write_failed", setting=topic, reason=err) from err
                return {"status": "unknown", "detail": str(err)}
            try:
                async with asyncio.timeout(STARTED_TIMEOUT):
                    await started.wait()
                async with asyncio.timeout(DONE_TIMEOUT):
                    return await outcome
            except TimeoutError:
                return {"status": "unknown", "detail": "no outcome from the bridge in time"}
        finally:
            self._waiting.pop(cid, None)
            self._started.pop(cid, None)

    @callback
    def take_state(self, state: dict[str, Any]) -> None:
        """The retained state: the last outcome, also of a write whose result was lost with a connection. A block that names
        none is of a bridge stopped in the middle of the write."""
        self.take_result(state.get("last"))
        if state.get("state") == "blocked":
            for cid, waiting in self._waiting.items():
                if not waiting.done():
                    self._started[cid].set()
                    waiting.set_result({"status": "doubtful", "reason": "interrupted"})

    async def async_stop(self) -> None:
        """The entry unloads: a write under way goes on in the bridge, and is told as unknown here, before the journal is
        saved."""
        self._stopped = True
        for cid, waiting in self._waiting.items():
            self._started[cid].set()
            if not waiting.done():
                waiting.set_result({"status": "unknown", "detail": "the integration was reloaded"})
        for _ in range(100):
            if not self._active:
                return
            await asyncio.sleep(0)

    @callback
    def take_result(self, data: Any) -> bool:
        """A result of the bridge, or the last one of its retained state. Returns whether a write waited for it."""
        cid = data.get("correlation_id") if isinstance(data, dict) else None
        waiting = self._waiting.get(cid) if isinstance(cid, str) else None
        if waiting is None:
            return False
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
        async with asyncio.timeout(STARTED_TIMEOUT):
            return await answer
    except (HomeAssistantError, TimeoutError) as err:
        return {"status": "unknown", "detail": str(err) or "no answer from the bridge"}
    finally:
        hub._refreshes.pop(cid, None)
