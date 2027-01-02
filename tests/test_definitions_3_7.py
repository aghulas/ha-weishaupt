"""Definitions 3.7 (3.7.0 bundled from 2.5.0).

- The WRSol's circuit `sol` becomes `wrsol` (files `tem/15..wrsol.SW2522`, and `tem/fc..wrsol.SW2422` for the WRSol
  2.40 at `fc`), and the two tank temperatures are renamed: `BufferTopTemp` / `BufferBottomTemp` become
  `StorageTopTemp` / `StorageBottomTemp` (sensors TSO / TSU). Every message carries `renamed_from`.
- Five settings of the WTC-A automats, read only: `ga12/InstallerParameters2` and `3`, `ga315/InstallerParameters0`,
  `4` and `5` (menu `specialist`, kind `setting`, no write conditions).
- The operating mode of the room units and the heating modules gains the value 20, `BoilerStandby`.

The upgrade from 3.5.0 runs on the installation of the bench profile `wtc25a-0315-wrsol` (a WTC 25-A, the WRSol at
15, two room units, a mixer module): the entities the WRSol had under 3.5.0 keep their entity ids, and with them their
history, and take the unique ids of 3.7.0; through ebusd on the 3.7.0 files, and through a bridge that still runs
3.5.0. Nothing goes to a bus."""
from __future__ import annotations

import json
from pathlib import Path

from homeassistant.helpers import entity_registry as er

from custom_components.weishaupt.const import DOMAIN
from defs31 import fixture_text
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_3 import _mqtt_entry
from test_oil_boiler import _entities_of
from defs31 import release_of
from weishaupt_core.model import Model, loaded_circuits
from weishaupt_core.writes import write_specs

DATA = Path(__file__).parent / "data"
# name now -> name in 3.4.0 to 3.6.x (circuit `sol`)
RENAMED = {"StorageTopTemp": "BufferTopTemp", "StorageBottomTemp": "BufferBottomTemp", "CollectorTemp": "CollectorTemp",
           "CollectorMaxTemp": "CollectorMaxTemp", "YieldPartial": "YieldPartial", "YieldTotal": "YieldTotal",
           "CollectorPumpHours": "CollectorPumpHours"}
# WRSol messages a later release adds, without a former name (3.8.0: the solar pump speed; 3.9.0: the average pump
# speed and the collector power)
ADDED_LATER = {"CollectorPumpSpeed", "CollectorPumpAverageSpeed", "CollectorPower"}
HYPOTHESES = {"ErrorBits", "YieldTotalLow"}  # no ordinary entity. 4.4.0 (4.5.0 made its other one, CollectorPowerRaw, public), 4.9.0


def wrsol_names() -> set[str]:
    return {m.name for m in Model.load().messages.values() if m.circuit == "wrsol"}


SOLAR_ENTITIES = 7 + len(ADDED_LATER & wrsol_names())  # one entity per WRSol message of the bundled release


NEW = ("ga12/InstallerParameters2", "ga12/InstallerParameters3", "ga315/InstallerParameters0",
       "ga315/InstallerParameters4", "ga315/InstallerParameters5")
MODES = tuple(f"em{n}/OperatingMode" for n in range(2, 9)) + tuple(f"fs{n}/OperatingMode" for n in range(1, 4))
WRSOL_LINE = 'address 15: slave #2, scanned "MF=TEM;ID=19146;SW=2522;HW=1112", loaded "tem/15..wrsol.SW2522.csv"'
# the panel values of the fixtures (sol-identification), under the names of 3.7.0
VALUES = {"StorageTopTemp": 53.5, "StorageBottomTemp": 29.1, "CollectorTemp": 28.9, "CollectorMaxTemp": 54.0,
          "YieldPartial": 7724, "YieldTotal": 107.7, "CollectorPumpHours": 22017}


def _readings(device: str) -> list[dict]:
    return [r for r in json.loads((DATA / "fixtures.json").read_text())["readings"]
            if r.get("device") == device and r["type"] == "read"]


def test_the_bundled_release():
    model = Model.load()
    assert release_of(model.version) in ("3.7.0", "3.8.0", "3.9.0", "4.0.0", "4.1.0", "4.2.0", "4.3.0", "4.4.0", "4.5.0", "4.6.0", "4.7.0", "4.7.1", "4.8.0", "4.9.0", "4.9.1", "4.10.1", "4.11.0", "4.12.0", "4.13.0", "5.0.0")  # 3.8.0 and 3.9.0 keep what 3.7.0 renamed


def test_the_wrsol_renamed():
    model = Model.load()
    device = model.devices["solar"]
    assert [(c.circuit, c.address, c.file) for c in device.circuits] == [
        ("wrsol", "15", "15..wrsol.SW2522"), ("wrsol", "fc", "fc..wrsol.SW2422")]
    wrsol = {m.name: m for m in model.messages.values() if m.circuit == "wrsol"}
    assert set(RENAMED) <= set(wrsol) and set(wrsol) - set(RENAMED) <= ADDED_LATER | HYPOTHESES
    for name, former in RENAMED.items():
        assert wrsol[name].renamed_from == f"sol/{former}", name
    assert not [m for m in model.messages.values() if m.circuit == "sol"]
    assert model.former_circuits() == {"sol": "wrsol"}
    entities = {d.message.name: d for d in model.value_entities if d.message.circuit == "wrsol"}
    assert {n: d.former_key for n, d in entities.items() if n in RENAMED} == {
        n: f"sol/{f}/value" for n, f in RENAMED.items()}
    specs, _, _ = write_specs(model, {})
    assert not [key for key in specs if key.startswith("wrsol/")]
    assert {(r["circuit"], r["message"]) for r in _readings("solar")} >= {("wrsol", n) for n in RENAMED}
    assert loaded_circuits({"15": ("tem/15..wrsol.SW2522.csv",)}) == {"15": {"wrsol"}}
    assert set(model.present_devices({"15"}, {"15": {"wrsol"}})) == {"solar", "system"}


def test_the_new_settings_are_read_only():
    model = Model.load()
    specs, _, _ = write_specs(model, {})
    for key in NEW:
        message = model.messages[key]
        assert (message.address, message.menu, message.kind, message.read) == ("08", "specialist", "setting", True)
        assert not message.writable and key not in specs, key
    assert not [d for d in model.setting_entities if d.message.key in NEW]


def test_operating_mode_20():
    model = Model.load()
    for key in MODES:
        values = next(f.values for f in model.messages[key].fields if f.values and "20" in f.values)
        assert values["20"] == "BoilerStandby", key


def _wrsol_at_15(fake) -> None:
    """The simulated ebusd as on the bench profile wtc25a-0315-wrsol with the 3.7.0 files: 15 answers as TEM with
    `tem/15..wrsol.SW2522` loaded, nothing at 50, the WRSol's reads those of the fixtures."""
    fake.info = "\n".join(WRSOL_LINE if line.startswith("address 15:") else line for line in fake.info.splitlines())
    fake.remove_address("50")
    fake.definitions["wrsol"] = "\n".join(
        f"r,wrsol,{r['message']},x,,15,0900,{r['master'].replace(' ', '')},value,s,"
        + ("SIN,10,°C," if "Temp" in r["message"] else "UIN,10,MWh," if r["message"] == "YieldTotal"
           else "UIN,,kWh," if r["message"] == "YieldPartial"
           else "UIN,10,%," if r["message"] in ("CollectorPumpSpeed", "CollectorPumpAverageSpeed")
           else "UIN,10,kW," if r["message"] == "CollectorPower" else "UIN,,h,")
        for r in {r["message"]: r for r in _readings("solar")}.values())
    fake.definitions["ka"] = fake.definitions["em1"] = "ERR: element not found"
    for name in RENAMED:
        fake.reads[f"wrsol/{name}"] = fixture_text("wrsol", name)


async def test_upgrade_from_3_5_keeps_the_entities_through_ebusd(hass, fake):
    """The seven entities a WRSol had under 3.5.0 (`sol/...`), ebusd now on the files of 3.7.0: each keeps its entity
    id, so its history and the user's settings, takes the unique id of 3.7.0, and shows the value read."""
    _wrsol_at_15(fake)
    entry = make_entry(hass, fake)
    registry = er.async_get(hass)
    before = {name: registry.async_get_or_create(
        "sensor", DOMAIN, f"{entry.entry_id}_sol/{former}/value", config_entry=entry,
        suggested_object_id=f"solar_controller_wrsol_{former.lower()}").entity_id
        for name, former in RENAMED.items()}
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert "solar" in hub.devices and not [m for m in hub.mismatches if m.key.startswith("wrsol/")]
    for name, former in RENAMED.items():
        assert registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_sol/{former}/value") is None
        now = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_wrsol/{name}/value")
        assert now == before[name], name
        assert float(hass.states.get(now).state) == VALUES[name], name
    _, entities = _entities_of(hass, entry, "solar")
    assert len(entities) == SOLAR_ENTITIES  # no second entity beside the one kept


async def test_upgrade_with_the_bridge_still_on_3_5(hass):
    """The integration on 3.7.0 beside a bridge that still runs 3.5.0 (circuit `sol`): the WRSol is there, its values
    from `sol/state` land on the entities of 3.7.0."""
    circuits = ["ga315", "sol", "em2", "fs1", "fs2", "broadcast"]
    entry, bus, patches = await _mqtt_entry(hass, circuits, version="3.5.0")
    try:
        hub = entry.runtime_data
        assert "solar" in hub.devices and "wrsol" in hub.circuits
        assert {f"wrsol/{n}" for n in RENAMED} <= hub.usable
        bus.emit("weishaupt/sol/state", {former: {"value": VALUES[n]} for n, former in RENAMED.items()})
        await hass.async_block_till_done()
        for name in RENAMED:
            assert float(state_of(hass, entry, f"wrsol/{name}/value").state) == VALUES[name], name
        # a read on demand asks the bridge for the name it knows
        assert hub._bridge_name("wrsol/StorageTopTemp") == "sol/BufferTopTemp"
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()


async def test_the_bridge_on_3_7(hass):
    circuits = ["ga315", "wrsol", "em2", "fs1", "fs2", "broadcast"]
    entry, bus, patches = await _mqtt_entry(hass, circuits, version="3.7.0")
    try:
        hub = entry.runtime_data
        assert "solar" in hub.devices
        bus.emit("weishaupt/wrsol/state", {n: {"value": v} for n, v in VALUES.items()})
        await hass.async_block_till_done()
        for name, value in VALUES.items():
            assert float(state_of(hass, entry, f"wrsol/{name}/value").state) == value, name
        assert hub._bridge_name("wrsol/StorageTopTemp") == "wrsol/StorageTopTemp"
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()


SOL_LINE = 'address 15: slave #2, scanned "MF=TEM;ID=19146;SW=2522;HW=1112", loaded "tem/15..sol.SW2522.csv"'


def _sol_at_15(fake) -> None:
    """The simulated ebusd as `_wrsol_at_15`, but still on the files of 3.4 to 3.6: `tem/15..sol.SW2522` loaded, the
    WRSol's messages under the circuit `sol` and their former names."""
    _wrsol_at_15(fake)
    fake.info = "\n".join(SOL_LINE if line.startswith("address 15:") else line for line in fake.info.splitlines())
    lines = fake.definitions.pop("wrsol").splitlines()
    fake.definitions["sol"] = "\n".join(
        line.replace("r,wrsol,", "r,sol,", 1).replace(f",{name},", f",{RENAMED[name]},", 1)
        for line in lines for name in [line.split(",")[2]] if name in RENAMED)  # 3.6 had no later additions
    for name, former in RENAMED.items():
        fake.reads[f"sol/{former}"] = fake.reads.pop(f"wrsol/{name}")


async def test_ebusd_still_on_3_6_reads_the_wrsol_under_its_former_names(hass, fake, caplog):
    """The integration 2.5.0 before ebusd is updated: ebusd still loads `sol`. The WRSol is there with the
    entities of 3.7.0, its values read as `sol/<former name>`, no repair; one line in the log says so."""
    _sol_at_15(fake)
    entry = make_entry(hass, fake)
    with caplog.at_level("INFO", logger="custom_components.weishaupt.hub"):
        await setup(hass, entry)
        await settled(hass, entry)
    hub = entry.runtime_data
    assert "solar" in hub.devices and "wrsol" in hub.circuits and "sol" not in hub.circuits
    # what a later release adds is missing from the files of 3.6, and only that
    assert {m.key for m in hub.mismatches if m.key.startswith("wrsol/")} <= {f"wrsol/{n}" for n in ADDED_LATER}
    assert {f"wrsol/{n}" for n in RENAMED} <= hub.usable
    assert hub.ebusd_name(hub.model.messages["wrsol/StorageTopTemp"]) == ("sol", "BufferTopTemp")
    assert "read under the former names" in caplog.text
    for name in RENAMED:
        assert float(state_of(hass, entry, f"wrsol/{name}/value").state) == VALUES[name], name
    _, entities = _entities_of(hass, entry, "solar")
    assert len(entities) == 7  # the messages of 3.6, as ebusd loaded them


async def test_upgrade_from_2_4_with_ebusd_still_on_3_5(hass, fake):
    """The integration updated from 2.4.1 (entities `sol/...`) while ebusd still runs 3.5.0: no entity is lost, each
    keeps its entity id, takes the unique id of 3.7.0 and shows the value read under the former name. When ebusd
    is then updated, the same entities go on (`test_upgrade_from_3_5_keeps_the_entities_through_ebusd`)."""
    _sol_at_15(fake)
    entry = make_entry(hass, fake)
    registry = er.async_get(hass)
    before = {name: registry.async_get_or_create(
        "sensor", DOMAIN, f"{entry.entry_id}_sol/{former}/value", config_entry=entry,
        suggested_object_id=f"solar_controller_wrsol_{former.lower()}").entity_id
        for name, former in RENAMED.items()}
    await setup(hass, entry)
    await settled(hass, entry)
    for name, former in RENAMED.items():
        assert registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_sol/{former}/value") is None
        now = registry.async_get_entity_id("sensor", DOMAIN, f"{entry.entry_id}_wrsol/{name}/value")
        assert now == before[name], name
        assert float(hass.states.get(now).state) == VALUES[name], name
    _, entities = _entities_of(hass, entry, "solar")
    assert len(entities) == 7  # the messages of 3.6, as ebusd loaded them


def test_where_ebusd_loaded_both_the_circuit_now_is_read():
    """A former circuit is taken only where the circuit now is not loaded."""
    from types import SimpleNamespace
    from custom_components.weishaupt.hub import Hub
    hub = SimpleNamespace(model=Model.load())
    files = {"15": {"sol", "wrsol"}}
    assert Hub._former_names(hub, files) == {} and files == {"15": {"sol", "wrsol"}}
    files = {"15": {"sol"}}
    names = Hub._former_names(hub, files)
    assert files == {"15": {"wrsol"}} and names["wrsol/StorageBottomTemp"] == ("sol", "BufferBottomTemp")
    assert names["wrsol/YieldTotal"] == ("sol", "YieldTotal") and len(names) == SOLAR_ENTITIES + len(HYPOTHESES)


async def _unique_ids(hass, server) -> tuple[set[str], list]:
    await server.start()
    try:
        entry = make_entry(hass, server)
        await setup(hass, entry)
        await settled(hass, entry)
        ids = {e.unique_id.split("_", 1)[1] for e in er.async_entries_for_config_entry(er.async_get(hass),
                                                                                       entry.entry_id)}
        mismatches = list(entry.runtime_data.mismatches)
        assert await hass.config_entries.async_unload(entry.entry_id)
        return ids, mismatches
    finally:
        await server.stop()


async def test_ebusd_still_on_3_5_loses_no_entity(hass, golden, socket_enabled):
    """The integration 2.5.0 against an ebusd still on 3.5.0 (the capture of 2.4.1, `ebusd-golden-3.5.0.json`):
    every entity it has with ebusd on 3.7.0 is there. The operating mode of the room units and heating modules,
    whose value 20 ebusd does not list yet, is compared as the same message, not as one that differs."""
    from fake_ebusd import FakeEbusd
    older = json.loads((DATA / "ebusd-golden-3.5.0.json").read_text(encoding="utf-8"))
    assert older["definitions_version"] == "3.5.0"
    now, _ = await _unique_ids(hass, FakeEbusd(golden))
    before, mismatches = await _unique_ids(hass, FakeEbusd(older))
    # but for what 4.2.0 made public and what 3.9.0 added or renamed on these circuits (`ErrorId` is `HistorySelector`): missing from 3.5.0,
    # named by the repair, no entity until ebusd loads it
    later = {key for key in now - before if key.split("/")[1] == "HistorySelector"
             or key.rsplit("/", 1)[0] in {m.key for m in mismatches if m.reason == "missing"}}
    later |= {key for key in now if "/HcMode/" in key}  # 5.0.0: one field more in the middle (test_definitions_5.py)
    assert now - later == before and len(later) == 183 + 3 * 13 + 2 * 17  # 5.0.0: 17 settings of two boilers; 5.0.0: `HcMode` of three modules; 4.11.0: 2; 3.9.0: 25 settings, 4 history selectors; 4.2.0: 42; 4.3.0: 28 values; 4.4.0: 1; 4.6.0: 68; 4.7.0: 13
    assert {m.key for m in mismatches if m.reason == "differs"} == {"em1/HcMode", "em2/HcMode", "em3/HcMode"}
    assert {"fs1/OperatingMode/value", "em2/OperatingMode/value"} & now


def test_a_value_list_of_an_earlier_release_is_the_same_message():
    from custom_components.weishaupt.model import _fewer_values
    ours = {"1": "Standby", "3": "HeatingOperation", "20": "BoilerStandby"}
    assert _fewer_values("1=Standby;3=HeatingOperation", ours)
    assert not _fewer_values("1=Standby;3=Heating", ours)  # a name changed
    assert not _fewer_values("1=Standby;7=Other", ours)  # a value the metadata does not know
    assert not _fewer_values("10", ours) and not _fewer_values("1=Standby", None)


async def test_the_bridge_0_4_5_with_its_alias(hass):
    """The bridge 0.4.5 publishes the WRSol on `wrsol/state` and, for the integration 2.4, on `sol/state` under
    the former names; `bridge/info` lists both circuits. The integration 2.5 reads `wrsol` and ignores the alias:
    one entity per message, the value of `wrsol/state` wins."""
    circuits = ["ga315", "wrsol", "em2", "fs1", "fs2", "broadcast", "sol"]
    entry, bus, patches = await _mqtt_entry(hass, circuits, version="3.7.0")
    try:
        hub = entry.runtime_data
        assert "solar" in hub.devices and "wrsol" in hub.circuits and "sol" not in hub.circuits
        bus.emit("weishaupt/wrsol/state", {n: {"value": v} for n, v in VALUES.items()})
        await hass.async_block_till_done()
        # the alias after the state of now, with other values: not taken
        bus.emit("weishaupt/sol/state", {former: {"value": 1} for former in RENAMED.values()})
        await hass.async_block_till_done()
        for name, value in VALUES.items():
            assert float(state_of(hass, entry, f"wrsol/{name}/value").state) == value, name
        _, entities = _entities_of(hass, entry, "solar")
        assert len(entities) == SOLAR_ENTITIES
        assert not [e for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)
                    if "_sol/" in e.unique_id]
        assert hub._bridge_name("wrsol/StorageTopTemp") == "wrsol/StorageTopTemp"
    finally:
        assert await hass.config_entries.async_unload(entry.entry_id)
        for p in patches:
            p.stop()
