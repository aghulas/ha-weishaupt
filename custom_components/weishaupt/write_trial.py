"""Write trial, on the page Checks: one setting moved by one step, read back, then put back.

It adds no write. Both writes go through `Writer.async_write`, with its switch, bounds, rate limits, source address and
service-tool check, and only for a setting named in three places: `TRIALS` below, `write.trial` of the metadata, and the
settings the writer offers. So neither a metadata file nor this list alone can open one, and without the key of the
metadata nothing is offered. Never a boiler, nor the system manager.

The sequence, one setting per trial:
1. the value and the other settings of the device are read, each twice (`async_start`);
2. the page shows the value held, the one to be written and the one to set by hand if it stops; an administrator confirms
   this trial (`async_confirm`), which reads the value once more;
3. the first value goes to disk, and into a repair, before the write. Written, read at once and after HOLD;
4. only if the device still holds exactly the value written: the first value written back, once. Any other value was set by
   someone, or by the device, and is not written over;
5. the first value read again closes the repair; the other settings are then compared.

A trial left open (Home Assistant stopped, the bus lost, the way back refused) writes nothing more. Its repair stays until
a read shows the first value, or the owner keeps the other value the device was found with. Meanwhile no other trial starts,
here or in `before_after.py`. There is no action (service) for this, so that no automation can start one."""
from __future__ import annotations

import asyncio
import logging
import time
from types import SimpleNamespace
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.storage import Store

from . import before_after
from .const import DOMAIN
from .ebusd import EbusdError
from .field_check import CheckRefused
from .guard import WriteRefused
from .hub import Hub
from .model import Message, in_language
from .writer import ConfirmationPending, WriteFailed, _text
from .writes import WriteSpec, linked

_LOGGER = logging.getLogger(__name__)

# The settings a trial may be made on, decided by the owner of the definitions: name -> (step, lowered only)
TRIALS: dict[str, tuple[float, bool]] = {
    "RoomNormalTemp": (0.5, False), "RoomSetbackTemp": (0.5, False), "DHWSetpoint": (1.0, True)}
DEVICES = {"room": TRIALS.keys(), "module": {"RoomNormalTemp", "RoomSetbackTemp"}}
HOLD = 60.0  # seconds between a write and its second read
READ_TRIES, READ_WAIT = 5, 60.0  # that second read, while the bus is away: a read can be tried again, a write is not
READY_TTL = 900.0  # seconds the reads before the trial are good for
pause = asyncio.sleep  # tests shorten it
WRITES = 2  # the write and its way back: both must fit within the hourly limit before the first is sent


def trial_store(hass: HomeAssistant, entry_id: str) -> Store:
    return Store(hass, 1, f"{DOMAIN}.{entry_id}.write_trial")


def issue_id(entry_id: str) -> str:
    return f"write_trial_{entry_id}"


def _lock(hass: HomeAssistant, entry_id: str) -> asyncio.Lock:
    return hass.data.setdefault(f"{DOMAIN}_write_trial_locks", {}).setdefault(entry_id, asyncio.Lock())


def _running(hass: HomeAssistant) -> dict[str, dict[str, Any]]:
    """What is under way in each installation: its task, and what it is doing."""
    return hass.data.setdefault(f"{DOMAIN}_write_trial", {})


async def _load(hass: HomeAssistant, entry_id: str) -> dict[str, Any] | None:
    """`phase`: prepare (nothing written, reading), ready (nothing written, waits for the confirmation), open (written, or
    about to be; the first value not found again), done."""
    if entry_id in _unsaved(hass):
        return _unsaved(hass)[entry_id]
    data = await trial_store(hass, entry_id).async_load()
    trial = data.get("trial") if isinstance(data, dict) else None
    return trial if isinstance(trial, dict) and trial.get("phase") in ("prepare", "ready", "open", "done") else None


def _unsaved(hass: HomeAssistant) -> dict[str, dict[str, Any] | None]:
    """What the disk refused, kept until it takes it, or until the restart."""
    return hass.data.setdefault(f"{DOMAIN}_write_trial_unsaved", {})


async def _save(hass: HomeAssistant, entry_id: str, trial: dict[str, Any] | None) -> bool:
    """Whether it is on the disk, read back: Home Assistant only logs a disk that refuses, and says nothing here."""
    store = trial_store(hass, entry_id)
    if trial is not None:
        trial["saved"] = trial.get("saved", 0) + 1
    try:
        await store.async_save({"trial": trial})
        data = await store.async_load()
        found = data["trial"] if isinstance(data, dict) else None
        stored = found is None if trial is None else found is not None and (
            (found["time"], found.get("saved"), found.get("first")) == (trial["time"], trial["saved"], trial.get("first")))
    except (HomeAssistantError, OSError) as err:
        _LOGGER.error("The write trial could not be stored: %s", err)
        stored = False
    if stored:
        _unsaved(hass).pop(entry_id, None)
    else:
        _unsaved(hass)[entry_id] = trial
    _remind(hass, entry_id, trial)
    return stored


@callback
def _remind(hass: HomeAssistant, entry_id: str, trial: dict[str, Any] | None) -> None:
    if trial is None or trial["phase"] != "open":
        ir.async_delete_issue(hass, DOMAIN, issue_id(entry_id))
        return
    language = hass.config.language
    ir.async_create_issue(
        hass, DOMAIN, issue_id(entry_id), is_fixable=False, severity=ir.IssueSeverity.WARNING,
        translation_key="write_trial", translation_placeholders={
            "device": ", ".join(in_language(label, language) for label in trial["labels"]),
            "setting": in_language(trial["name"], language), "first": trial["first_text"], "next": trial["next_text"]})


async def async_restore(hass: HomeAssistant, entry_id: str) -> None:
    """At the start of the entry: the reminder of a trial left open. One that had written nothing is forgotten."""
    trial = await _load(hass, entry_id)
    if trial is not None and trial["phase"] in ("prepare", "ready"):
        await _save(hass, entry_id, None)
        return
    _remind(hass, entry_id, trial)


async def is_open(hass: HomeAssistant, entry_id: str) -> bool:
    trial = await _load(hass, entry_id)
    return entry_id in _running(hass) or (trial is not None and trial["phase"] == "open")


# ---- what a trial may be made on ----------------------------------------------------------------------------------


def _allowed(hub: Hub, message: Message | None) -> bool:
    """The list above and the metadata, both; whether it can be written now is another matter."""
    if message is None or message.name not in TRIALS or message.write is None:
        return False
    device = hub.devices.get(message.device)
    return (device is not None and message.name in DEVICES.get(device.type, ())
            and message.write.trial_step == TRIALS[message.name][0]
            and message.write.risk == "comfort" and message.write.level is None and not message.write.open
            and not message.same_as and not message.shared_with  # em1 is the system manager; a shared value is written where it is kept
            and message.key in hub.usable and message.key not in hub.left_out)


def _offered(hub: Hub, key: str) -> WriteSpec | None:
    if hub.writer is None or not _allowed(hub, hub.model.messages.get(key)):
        return None
    spec = hub.writer.specs.get(key)
    if spec is None or spec.values is not None or hub.writer.needs_confirmation(spec) \
            or hub.writer.heating_module(spec.circuit):
        return None
    return spec


def _sharing(hub: Hub, message: Message) -> list[str]:
    """The devices whose value a trial changes: its own first, then those that repeat it (`shared_with`)."""
    others = [m.device for m in hub.model.messages.values() if m.shared_with == message.key and m.device in hub.devices]
    return list(dict.fromkeys([message.device, *others]))


def _others(hub: Hub, message: Message) -> list[str]:
    """The other settings of the device, compared at the end, and the one that bounds this value."""
    device = hub.devices[message.device]
    found = [m.key for m in before_after.messages_of(hub, device) if m.kind == "setting" and m.key != message.key]
    spec = hub.writer.specs[message.key]
    return list(dict.fromkeys([*found, *(o.key for o in linked(spec, hub.model) if o is not None)]))


def _seconds(hub: Hub, message: Message) -> dict[str, int]:
    before = before_after.seconds(1 + len(_others(hub, message)))
    return {"before": before, "write": round(2 * HOLD + 5 * before_after.seconds(1)), "after": before}


def _settings(hub: Hub) -> list[dict[str, Any]]:
    return [{"key": key, "devices": _sharing(hub, message), "step": TRIALS[message.name][0], "down": TRIALS[message.name][1],
             "seconds": _seconds(hub, message)}
            for key, message in hub.model.messages.items() if _offered(hub, key) is not None]


def _number(reads: list[dict[str, Any]] | None) -> float | None:
    """The value of a setting of one number, when both reads show the same."""
    texts = [next(iter(read["raws"].values()), None) for read in reads or []]
    try:
        values = [float(text) for text in texts]
    except (TypeError, ValueError):  # not read, or no value held
        return None
    return values[0] if len(values) > 1 and len(set(values)) == 1 else None


def _same(a: float | None, b: float | None) -> bool:
    return a is not None and b is not None and abs(a - b) < 1e-6


def next_value(hub: Hub, spec: WriteSpec, first: float, reads: dict[str, list[dict[str, Any]]]) -> float:
    """The value of the trial: one step down, or one up where that is allowed and down is not possible. CheckRefused when
    there is none, or when the first value could not be written back."""
    low, high = spec.minimum, spec.maximum
    below, above = linked(spec, hub.model)
    for other, floor in ((below, True), (above, False)):
        if other is None:
            continue
        bound = _number(reads.get(other.key))
        if bound is None:
            raise CheckRefused("bound_unread")
        low, high = (max(low, bound), high) if floor else (low, min(high, bound))
    if not low <= first <= high or not spec.on_step(first):
        raise CheckRefused("first_not_writable")
    step, down_only = TRIALS[spec.name]
    for value in (first - step, *(() if down_only else (first + step,))):
        if low <= value <= high and spec.on_step(value):
            return round(value, 3)
    raise CheckRefused("no_room")


# ---- the trial ----------------------------------------------------------------------------------------------------


class _Run:
    """What is under way in the background: the page may be closed meanwhile."""

    def __init__(self, hass: HomeAssistant, hub: Hub, entry_id: str, trial: dict[str, Any], user_id: str | None) -> None:
        self.hass, self.hub, self.entry_id, self.trial, self.user_id = hass, hub, entry_id, trial, user_id
        self.progress: dict[str, Any] = {}

    def start(self, work, step: str, seconds: int) -> None:
        self.hub.report_running = True  # one at a time, with the installation report and the other checks
        self.progress |= {"step": step, "done": 0, "total": 1, "seconds": seconds}
        _running(self.hass)[self.entry_id] = self.progress

        async def run() -> None:
            try:
                await work()
            finally:
                self.hub.report_running = False
                if _running(self.hass).get(self.entry_id) is self.progress:
                    del _running(self.hass)[self.entry_id]

        self.progress["task"] = self.hub.entry.async_create_background_task(self.hass, run(), f"{DOMAIN} write trial")

    async def save(self, **changes: Any) -> bool:
        self.trial |= changes
        async with _lock(self.hass, self.entry_id):
            return await _save(self.hass, self.entry_id, self.trial)

    def step(self, name: str, seconds: int, total: int = 1) -> None:
        self.progress |= {"step": name, "done": 0, "total": total, "seconds": seconds}

    async def read(self, keys: list[str]) -> dict[str, Any]:
        found = await before_after._read_pass(self.hass, self.hub, keys, self.progress)
        self.trial["about"] = {**(self.trial.get("about") or {}), **found["about"]}
        return found

    async def value(self, when: str, tries: int = 1) -> float | None:
        """The value the device holds now, None when it cannot be told. Each read is kept for the report."""
        key = self.trial["key"]
        for attempt in range(tries):
            if attempt:
                await pause(READ_WAIT)
            try:
                reads = (await self.read([key]))["reads"].get(key)
            except (CheckRefused, EbusdError, OSError):
                reads = None
            if reads:
                self.trial["reads"].append({"when": when, "reads": reads})
            if (held := _number(reads)) is not None:
                self.trial["held"] = held
                return held
        self.trial["held"] = None
        return None

    async def write(self, value: float) -> tuple[str, dict[str, Any]]:
        """One write, by the writer: `sent` with its trace, `refused` (nothing left) or `unsure`, with the reason."""
        writer = self.hub.writer
        if writer is None or _offered(self.hub, self.trial["key"]) is None:
            return "refused", {"code": "writes_disabled"}
        try:
            entry = await writer.async_write(self.trial["key"], value, self.user_id)
        except ConfirmationPending as pending:  # never confirmed here on the owner's behalf
            writer.drop_pending(pending.pending_id)
            return "refused", {"code": "not_offered"}
        except WriteRefused as err:
            return "refused", {"code": err.code, "placeholders": err.placeholders}
        except WriteFailed as err:
            return "unsure", {"code": err.code, "placeholders": err.placeholders}
        except Exception as err:  # noqa: BLE001 - whatever it was, the reads tell what the device holds
            _LOGGER.exception("The write of a trial failed")
            return "unsure", {"code": "write_failed", "placeholders": {"setting": self.trial["key"], "reason": str(err)}}
        return "sent", entry

    # 1. before anything is written

    async def prepare(self) -> None:
        hub, trial = self.hub, self.trial
        key = trial["key"]
        try:
            others = _others(hub, hub.model.messages[key])
            self.progress["total"] = 1 + len(others)
            found = await self.read([key, *others])
            spec = _offered(hub, key)
            if spec is None:
                raise CheckRefused("not_offered")
            first = _number(found["reads"].get(key))
            if first is None:
                raise CheckRefused("value_unread")
            following = next_value(hub, spec, first, found["reads"])
        except CheckRefused as err:
            await self.save(error=err.code)
        except (EbusdError, OSError):
            await self.save(error="no_answer")
        else:
            language = self.hass.config.language
            await self.save(
                phase="ready", first=first, next=following, first_text=_text(spec, first, language),
                next_text=_text(spec, following, language), ready=time.time(), telegram=found["telegrams"].get(key),
                before={k: v for k, v in found["reads"].items() if k != key},
                reads=[{"when": "before", "reads": found["reads"][key]}])

    # 2. to 5. after the confirmation

    async def run(self) -> None:
        trial, first, following = self.trial, self.trial["first"], self.trial["next"]
        held = await self.value("confirmed")
        if held is None or not _same(held, first):
            await self.save(phase="done", outcome="refused",
                            reason={"code": "value_changed" if held is not None else "trial_unread"})
            return
        # on disk, and in a repair, before anything is sent: whatever stops from here on, the value to set is known
        if not await self.save(phase="open", stage="write"):
            await self.save(phase="done", outcome="refused", reason={"code": "not_stored"})
            return
        sent, trace = await self.write(following)
        if sent == "refused" or (sent == "sent" and trace.get("result") == "unchanged"):  # someone had just set it
            await self.save(phase="done", outcome="refused", reason=trace if sent == "refused" else {"code": "value_changed"})
            return
        if sent == "unsure":
            trial["reason"] = trace
        elif not _same(found := _float(trace.get("before")), first) and found is not None:
            # changed by someone between our read and the write: that is the value to go back to
            spec = self.hub.writer.specs[trial["key"]]
            trial |= {"first": found, "first_text": _text(spec, found, self.hass.config.language), "first_changed": True}
            first = found
        await self.save(stage="held")
        self.step("held", round(HOLD))
        at_once = await self.value("written")
        await self.save()
        await pause(HOLD)
        later = await self.value("written_later", READ_TRIES)
        if _same(later, first):
            taken = sent == "sent" or _same(at_once, following)
            await self.settle("changed_again" if taken else "not_taken")
            return
        if not _same(later, following):  # someone's value, or the device's: not written over
            await self.save(outcome="unread" if later is None else "other_value")
            return
        await self.save(stage="back")
        self.step("back", round(HOLD))
        sent, trace = await self.write(first)  # once, whatever comes of it
        if sent != "sent":
            trial["reason"] = trace
        elif (found := _float(trace.get("before"))) is not None and not _same(found, following) and not _same(found, first):
            trial["replaced"] = found  # set by someone between our read and the way back: told, not hidden
        held = await self.value("put_back")
        await self.save()
        if sent != "refused":
            await pause(HOLD)
            held = await self.value("put_back_later", READ_TRIES)
        if _same(held, first):
            await self.settle("put_back")
        elif held is None:
            await self.save(outcome="unread")
        else:
            await self.save(outcome="not_put_back" if _same(held, following) else "other_value")

    async def settle(self, outcome: str | None) -> None:
        """The first value was read again: the repair goes at once. Then the other settings, for the result only."""
        trial = self.trial
        if outcome is not None:
            trial["outcome"] = outcome
        await self.save(phase="done", stage=None)
        keys = list(trial["before"])
        self.step("others", before_after.seconds(len(keys)), len(keys))
        try:
            found = await self.read(keys)
        except (CheckRefused, EbusdError, OSError):
            return
        await self.save(after=found["reads"], telegrams=found["telegrams"])

    async def again(self) -> None:
        """A read the owner asked for, of a trial left open. It writes nothing."""
        held, trial = await self.value("asked"), self.trial
        if not trial["outcome"]:
            trial |= {"outcome": "interrupted", "stopped": True}
        if _same(held, trial["first"]):
            trial["by_hand"] = True
            await self.settle(None)
        elif held is None:
            await self.save(error="no_answer")
        else:
            await self.save(error=None, outcome="other_value" if _other(trial) else "not_put_back")


def _float(value: Any) -> float | None:
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


# ---- what the page asks for ---------------------------------------------------------------------------------------


def _free(hass: HomeAssistant, hub: Hub, entry_id: str) -> None:
    before_after._free(hass, hub, entry_id)
    if entry_id in _running(hass):
        raise CheckRefused("busy")


def _writable(hub: Hub, key: str, value: float | None = None) -> None:
    """Everything that can be known without the bus: writes open, this setting offered, no write under way, room for both."""
    writer = hub.writer
    if writer is None or not writer.switch_on:
        raise CheckRefused("writes_off")
    spec = _offered(hub, key)
    if spec is None:
        raise CheckRefused("not_offered")
    writer._check_static(spec, key, spec.minimum if value is None else value)  # WriteRefused, in the writer's words
    if getattr(writer, "waiting", False) or any(not task.done() for task in writer.put_back._tasks.values()) \
            or (writer.boiler is not None and writer.boiler._active):
        raise CheckRefused("busy")
    # a bridge counts the writes of every client, this writer its own
    counted = (getattr(hub, "bridge_info", None) or {}).get("writes")
    counted = counted.get("used_last_hour") if isinstance(counted, dict) else None
    used = max(writer.guard.writes_last_hour(), counted if isinstance(counted, int) else 0)
    if used + WRITES > writer.guard.max_per_hour:
        raise CheckRefused("no_writes_left")


async def async_start(hass: HomeAssistant, hub: Hub, entry_id: str, key: str) -> None:
    """The reads before the trial. Nothing is written until `async_confirm`."""
    async with _lock(hass, entry_id):
        if await is_open(hass, entry_id):
            raise CheckRefused("write_trial_open")
        if await before_after.is_open(hass, entry_id):
            raise CheckRefused("trial_open")
        _free(hass, hub, entry_id)
        _writable(hub, key)
        message = hub.model.messages[key]
        trial = {
            "key": key, "phase": "prepare", "name": message.label, "devices": _sharing(hub, message),
            "labels": [hub.devices[d].label for d in _sharing(hub, message)], "definitions": hub.model.version,
            "time": round(time.time(), 3), "error": None, "outcome": None, "reason": None, "stage": None, "held": None,
            "by_hand": False, "reads": [], "before": {}}
        await _save(hass, entry_id, trial)
        run = _Run(hass, hub, entry_id, trial, None)
        run.start(run.prepare, "before", _seconds(hub, message)["before"])


async def async_confirm(hass: HomeAssistant, hub: Hub, entry_id: str, first: float, following: float,
                        user_id: str | None) -> None:
    """The owner confirms this trial, with the two values the page showed."""
    async with _lock(hass, entry_id):
        trial = await _load(hass, entry_id)
        if trial is None or trial["phase"] != "ready" or not (_same(first, trial["first"]) and _same(following, trial["next"])):
            raise CheckRefused("no_trial")
        _free(hass, hub, entry_id)
        if not 0 <= time.time() - trial["ready"] <= READY_TTL or trial["definitions"] != hub.model.version:
            raise CheckRefused("expired")
        _writable(hub, trial["key"], following)
        _writable(hub, trial["key"], first)  # the way back, before the way there
        run = _Run(hass, hub, entry_id, trial, user_id)
        run.start(run.run, "write", _seconds(hub, hub.model.messages[trial["key"]])["write"])


async def async_read(hass: HomeAssistant, hub: Hub, entry_id: str) -> None:
    async with _lock(hass, entry_id):
        trial = await _load(hass, entry_id)
        if trial is None or trial["phase"] != "open":
            raise CheckRefused("no_trial")
        _free(hass, hub, entry_id)
        run = _Run(hass, hub, entry_id, trial | {"error": None}, None)
        run.start(run.again, "again", before_after.seconds(1))


async def async_keep(hass: HomeAssistant, entry_id: str, value: float) -> None:
    """The device was found with a value that is neither the first one nor the trial's: someone set it, and it stays."""
    async with _lock(hass, entry_id):
        trial = await _load(hass, entry_id)
        if trial is None or trial["phase"] != "open" or not _other(trial) or not _same(value, trial["held"]):
            raise CheckRefused("no_trial")
        if entry_id in _running(hass):
            raise CheckRefused("busy")
        await _save(hass, entry_id, trial | {"phase": "done", "kept": True, "error": None})


async def async_end(hass: HomeAssistant, entry_id: str) -> None:
    """Stop the reads before the trial, or forget one that wrote nothing or is over. Never one that is open."""
    progress = _running(hass).get(entry_id)
    if progress is not None:
        if progress["step"] != "before":
            raise CheckRefused("busy")
        progress["task"].cancel()
        await asyncio.wait([progress["task"]])
    async with _lock(hass, entry_id):
        trial = await _load(hass, entry_id)
        if entry_id in _running(hass):
            raise CheckRefused("busy")
        if trial is not None and trial["phase"] == "open":
            raise CheckRefused("write_trial_open")
        await _save(hass, entry_id, None)


def _other(trial: dict[str, Any]) -> bool:
    held = trial.get("held")
    return held is not None and not _same(held, trial["first"]) and not _same(held, trial["next"])


async def view(hass: HomeAssistant, hub: Hub, entry_id: str, language: str) -> dict[str, Any]:
    from .panel import _refusal

    trial, progress = await _load(hass, entry_id), _running(hass).get(entry_id)
    known = any(_allowed(hub, message) for message in hub.model.messages.values())
    answer: dict[str, Any] = {"settings": _settings(hub), "trial": None,
                              "closed": known and (hub.writer is None or not hub.writer.switch_on)}
    if trial is None:
        return answer
    reason = trial.get("reason")
    if reason:
        err = SimpleNamespace(code=reason["code"], placeholders=reason.get("placeholders") or {})
        reason = {"code": reason["code"], "message": (await _refusal(hass, err, language))["message"]}
    shown = ("key", "phase", "devices", "labels", "first", "next", "held", "outcome", "error", "by_hand", "time", "stage",
             "reads", "telegram", "about", "kept", "replaced", "first_changed", "stopped")
    changed = before_after.result(hub, {"before": trial["before"], "after": trial["after"]}, trial.get("telegrams")) \
        if trial.get("after") else None
    answer["trial"] = {k: trial.get(k) for k in shown} | {
        "reason": reason, "other": trial["phase"] == "open" and _other(trial),
        "interrupted": trial["phase"] == "open" and progress is None and not trial.get("outcome"),
        "seconds": _seconds(hub, hub.model.messages[trial["key"]]) if _offered(hub, trial["key"]) else None,
        "reading": {k: progress[k] for k in ("step", "done", "total", "seconds")} if progress else None,
        "others": {"changed": [i for i in changed["unread"] if i["kind"] == "setting"], "compared": changed["compared"],
                   "silent": changed["silent"]} if changed else None}
    return answer


# ---- the page -----------------------------------------------------------------------------------------------------


async def _answer(hass: HomeAssistant, connection, msg: dict[str, Any], action=None) -> None:
    from .panel import _hub, _language, _refusal

    hub = _hub(hass, connection, msg)
    if hub is None:
        return
    language = _language(hass, msg)
    try:
        if action is not None:
            await action(hub)
    except CheckRefused as err:
        connection.send_error(msg["id"], err.code, err.code)
        return
    except WriteRefused as err:
        connection.send_error(msg["id"], "write_refused", (await _refusal(hass, err, language))["message"])
        return
    connection.send_result(msg["id"], await view(hass, hub, msg["entry_id"], language))


def _command(name: str, **more: Any) -> dict[Any, Any]:
    return {vol.Required("type"): f"weishaupt/panel/write_trial{name}", vol.Required("entry_id"): str,
            vol.Optional("language"): str, **{vol.Required(k): v for k, v in more.items()}}


@websocket_api.require_admin
@websocket_api.websocket_command(_command(""))
@websocket_api.async_response
async def ws_trial(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """The settings a trial may be made on, and the trial of this installation. Asks nothing from the bus."""
    await _answer(hass, connection, msg)


@websocket_api.require_admin
@websocket_api.websocket_command(_command("_start", key=str))
@websocket_api.async_response
async def ws_trial_start(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """Read the setting and the others of its device. Writes nothing."""
    await _answer(hass, connection, msg, lambda hub: async_start(hass, hub, msg["entry_id"], msg["key"]))


@websocket_api.require_admin
@websocket_api.websocket_command(_command("_confirm", first=vol.Coerce(float), next=vol.Coerce(float)))
@websocket_api.async_response
async def ws_trial_confirm(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """The owner confirms this one trial, with the values shown."""
    await _answer(hass, connection, msg, lambda hub: async_confirm(
        hass, hub, msg["entry_id"], msg["first"], msg["next"], connection.user.id))


@websocket_api.require_admin
@websocket_api.websocket_command(_command("_read"))
@websocket_api.async_response
async def ws_trial_read(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """Read the setting of a trial left open."""
    await _answer(hass, connection, msg, lambda hub: async_read(hass, hub, msg["entry_id"]))


@websocket_api.require_admin
@websocket_api.websocket_command(_command("_keep", value=vol.Coerce(float)))
@websocket_api.async_response
async def ws_trial_keep(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """Keep the other value the device was found with."""
    await _answer(hass, connection, msg, lambda hub: async_keep(hass, msg["entry_id"], msg["value"]))


@websocket_api.require_admin
@websocket_api.websocket_command(_command("_end"))
@websocket_api.async_response
async def ws_trial_end(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    await _answer(hass, connection, msg, lambda hub: async_end(hass, msg["entry_id"]))
