"""Settings snapshots: the settings the panel read, kept per installation by the integration and compared in the
panel. Admin only; nothing asked from the bus; removed with the entry."""
from __future__ import annotations

from custom_components.weishaupt.panel import SNAPSHOTS_KEEP
from defs471 import bundled, install, signed
from ha_common import make_entry, setup

ROWS = {"em2/RoomNormalTemp/value": {"raw": "21.5", "value": "21.5", "unit": "°C"},
        "em2/HolidayLevel/value": {"raw": "Setback", "value": "Setback", "unit": ""}}


async def _ask(client, **message):
    _ask.next = getattr(_ask, "next", 0) + 1
    await client.send_json({"id": _ask.next, **message})
    return await client.receive_json()


async def test_save_list_compare_and_delete(hass, fake, hass_ws_client, hass_admin_user, hass_storage):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    client = await hass_ws_client(hass)
    saved = await _ask(client, type="weishaupt/panel/snapshot_save", entry_id=entry.entry_id, name=" Before ",
                       rows=ROWS)
    assert saved["success"]
    summary = saved["result"]
    assert (summary["name"], summary["count"], summary["user"]) == ("Before", 2, hass_admin_user.name)
    assert summary["definitions"] == entry.runtime_data.model.version
    listed = (await _ask(client, type="weishaupt/panel/snapshots", entry_id=entry.entry_id))["result"]
    assert [s["id"] for s in listed] == [summary["id"]] and "rows" not in listed[0]
    one = (await _ask(client, type="weishaupt/panel/snapshot", entry_id=entry.entry_id,
                      snapshot_id=summary["id"]))["result"]
    assert one["rows"] == ROWS
    stored = hass_storage[f"weishaupt.{entry.entry_id}.snapshots"]["data"]["snapshots"]
    assert stored[0]["user_id"] == hass_admin_user.id and "user" not in stored[0]
    gone = (await _ask(client, type="weishaupt/panel/snapshot_delete", entry_id=entry.entry_id,
                       snapshot_id=summary["id"]))["result"]
    assert gone == {"deleted": True}
    missing = await _ask(client, type="weishaupt/panel/snapshot", entry_id=entry.entry_id, snapshot_id=summary["id"])
    assert not missing["success"] and missing["error"]["code"] == "not_found"


async def test_the_number_of_snapshots_and_their_size_are_bounded(hass, fake, hass_ws_client):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    client = await hass_ws_client(hass)
    for n in range(SNAPSHOTS_KEEP):
        assert (await _ask(client, type="weishaupt/panel/snapshot_save", entry_id=entry.entry_id, name=str(n),
                           rows=ROWS))["success"]
    over = await _ask(client, type="weishaupt/panel/snapshot_save", entry_id=entry.entry_id, rows=ROWS)
    assert not over["success"] and over["error"]["code"] == "too_many"
    bad = await _ask(client, type="weishaupt/panel/snapshot_save", entry_id=entry.entry_id,
                     rows={"k": {"raw": "x" * 500, "value": "", "unit": ""}})
    assert not bad["success"] and bad["error"]["code"] == "invalid_format"


async def test_snapshots_are_for_administrators_and_go_with_the_entry(hass, fake, hass_ws_client,
                                                                      hass_read_only_access_token, hass_storage):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    user = await hass_ws_client(hass, hass_read_only_access_token)
    for message in ({"type": "weishaupt/panel/snapshots"}, {"type": "weishaupt/panel/snapshot_save", "rows": ROWS}):
        answer = await _ask(user, entry_id=entry.entry_id, **message)
        assert not answer["success"] and answer["error"]["code"] == "unauthorized"
    admin = await hass_ws_client(hass)
    assert (await _ask(admin, type="weishaupt/panel/snapshot_save", entry_id=entry.entry_id, rows=ROWS))["success"]
    assert f"weishaupt.{entry.entry_id}.snapshots" in hass_storage
    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert f"weishaupt.{entry.entry_id}.snapshots" not in hass_storage


async def test_a_setting_without_a_value_is_neither_kept_nor_compared(hass, fake, hass_ws_client, hass_storage):
    """`-` is not a value. A snapshot taken with definitions 4.7.0 holds it as the number of 0x8000."""
    install(hass, signed(bundled()))
    entry = make_entry(hass, fake)
    none = {"em2/GradientCurve/value": {"raw": "3276.8", "value": "3276.8", "unit": ""},
            "em2/RoomSetbackTemp/value": {"raw": "-", "value": "-", "unit": "°C"},
            "fs1/HolidayTempLevel/value": {"raw": "32768", "value": "32768", "unit": ""}}
    # of a message the metadata does not know, and of a field read unsigned: values as any other
    other = {"em2/Gone/value": {"raw": "3276.8", "value": "3276.8", "unit": ""},
             "ka/ConfigStatus/value": {"raw": "32768", "value": "32768", "unit": ""}}
    hass_storage[f"weishaupt.{entry.entry_id}.snapshots"] = {
        "version": 1, "minor_version": 1, "key": f"weishaupt.{entry.entry_id}.snapshots",
        "data": {"snapshots": [{"id": "old", "name": "", "time": 1.0, "user_id": None, "definitions": "4.7.0",
                                "rows": ROWS | none | other}]}}
    await setup(hass, entry)
    client = await hass_ws_client(hass)
    listed = (await _ask(client, type="weishaupt/panel/snapshots", entry_id=entry.entry_id))["result"]
    assert [s["count"] for s in listed] == [len(ROWS) + 2]
    old = (await _ask(client, type="weishaupt/panel/snapshot", entry_id=entry.entry_id, snapshot_id="old"))["result"]
    assert old["rows"] == ROWS | other
    saved = (await _ask(client, type="weishaupt/panel/snapshot_save", entry_id=entry.entry_id,
                        rows=ROWS | none))["result"]
    assert saved["count"] == len(ROWS)
    stored = hass_storage[f"weishaupt.{entry.entry_id}.snapshots"]["data"]["snapshots"]
    assert stored[-1]["rows"] == ROWS
