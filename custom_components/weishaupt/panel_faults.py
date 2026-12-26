"""Fault tables and on-demand fault reading for the Weishaupt panel."""
from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from . import faults
from .hub import Hub
from .model import Field


def fault_tables(hub: Hub) -> list[dict[str, Any]]:
    """Per device present: its fault memory (entries with their text), its fault counters, the fault-log entry of
    the system manager; the keys behind them, and how many of them no enabled entity reads (asked once on demand)."""
    model, listened = hub.model, hub.listened()
    out = []
    for device in hub.devices.values():
        circuits = [c.circuit for c in device.circuits]
        keys: list[str] = []
        history = None
        for group in model.groups.values():
            if group.family == "fault_history" and group.device == device.id:
                pointer_name = group.pointer.message if group.pointer else "FaultHistoryPointer"
                pointer = f"{group.circuit}/{pointer_name}"
                pointer = pointer if pointer in hub.usable else None
                known = faults.texts(model, group.circuit)
                entries = faults.history(model, hub.reading, group, pointer)
                if entries is not None:
                    # the fields of an entry: those of its member, then of the messages that continue it
                    first = group.members[0]
                    fields: dict[str, Field] = {}
                    for message in (model.messages[first], *model.continuations(group).get(first, ())):
                        for fld in message.fields:
                            fields.setdefault(fld.name, fld)
                    entries = [_fault_entry(entry, fields, known) for entry in entries]
                history = {"entries": entries, "ordered": bool(pointer and hub.reading(pointer) is not None)}
                keys += [*model.group_keys(group), *([pointer] if pointer else [])]
        counters = [row for circuit in circuits for row in faults.counters(model, hub.reading, circuit)]
        keys += sorted({row.pop("key") for row in counters})
        log = None
        for circuit in circuits:
            if faults.log_keys(model, circuit):
                log = {"entry": faults.log_entry(model, hub.reading, circuit, hub.boilers)}
                keys += faults.log_keys(model, circuit)
        keys = [key for key in keys if key in hub.usable]
        if not keys:
            continue
        out.append({"device": device.id, "label": device.label, "history": history, "counters": counters or None,
                    "log": log, "keys": keys, "not_listened": sum(1 for key in keys if key not in listened),
                    "to_read": len(hub.to_read_once(keys)),
                    "unread": sum(1 for key in keys if key not in hub.readings)})
    return out


def _fault_entry(entry: dict[str, Any], fields: dict[str, Field], known: dict[int, dict[str, str]]) -> dict[str, Any]:
    """An entry of a fault memory for the panel: code, text (the label of the code list of the definitions, else
    the text of the fault counter of that number), and each value the automat stored with its label, unit and, for
    a value list, the labels of its entry."""
    values = []
    for name, value in entry.items():
        fld = fields.get(name)
        if fld is None or name in ("number", "kind"):  # already in the code (F11, W12)
            continue
        labels = (fld.value_labels or {}).get(next((r for r, n in (fld.values or {}).items() if n == value), ""))
        values.append({"label": fld.label or {"en": name}, "value": None if value is None else str(value),
                       "value_labels": labels, "unit": fld.unit})
    return {"slot": entry["slot"], "code": entry["code"], "number": entry["number"],
            "text": entry.get("label") or known.get(entry["number"]), "values": values}


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "weishaupt/panel/faults", vol.Required("entry_id"): str})
@callback
def ws_faults(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """The fault tables from what the reader holds: nothing is asked from the bus."""
    from .panel import _hub

    hub = _hub(hass, connection, msg)
    if hub is not None:
        connection.send_result(msg["id"], fault_tables(hub))


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "weishaupt/panel/read_faults", vol.Required("entry_id"): str,
                                  vol.Required("device"): str})
@callback
def ws_read_faults(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    """Read once the fault messages of a device that no enabled entity reads, at the pace of the reader and after
    what the entities wait for, as for a program."""
    from .panel import _estimate, _hub

    hub = _hub(hass, connection, msg)
    if hub is None:
        return
    table = next((t for t in fault_tables(hub) if t["device"] == msg["device"]), None)
    if table is None:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "no fault messages on this device")
        return
    state = hub.queue_state()
    if hub.reads_listened:  # the bridge: a job the panel follows, with what the bridge could not read
        job = hub.async_read_job(list(table["keys"]))
        connection.send_result(msg["id"], {**_estimate(len(job.keys), state), "job": hub.job_progress(job)})
        return
    queued = hub.async_read_once(tuple(table["keys"]))
    connection.send_result(msg["id"], _estimate(queued, state))
