"""Definitions 4.9.1: three readings of the gas boiler WTC-A with automat 03.15 are no longer hypotheses: the time left of
the burner cycle lock, the command of the changeover valve, the hot-water demand. The clock of a room unit in one register
is a second path to two messages at once (`alternate.also`): like every alternate, the integration leaves it out.

An ebusd or a bridge still on 4.9.0 has no such reading, or the hypotheses with the fields of before: nothing breaks."""
from __future__ import annotations

import json
from pathlib import Path

import pytest
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt import model as model_module
from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.model import Model
from custom_components.weishaupt.panel import tree
from defs31 import DATA, gas_boiler_a_at_08, metadata_3_1, release_of
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_0 import _close, _mqtt
from test_gas_boiler_a import STATUS_45A

LANGUAGES = ("en", "fr", "de", "nl", "pl", "it")
CIRCUITS = ("ga315", "ga315_2", "ga315_3", "ga315_4", "ga315_5")
LOCK, VALVE, DEMAND = "ga315/AutomatCycleLock", "ga315/AutomatChangeoverValve", "ga315/AutomatDemandBits"
# entity -> its platform and its names
ENTITIES = {
    f"{LOCK}/value": ("sensor", {
        "en": "Burner cycle lock (automat)", "fr": "Anti-court-cycle du brûleur (automate)",
        "de": "Brennertaktsperre (Automat)", "nl": "Branderblokkering tegen pendelen (automaat)",
        "pl": "Blokada taktowania palnika (automat)", "it": "Blocco cicli del bruciatore (centralina)"}),
    f"{VALVE}/changeovervalvedhw": ("binary_sensor", {
        "en": "Changeover valve command (automat)", "fr": "Commande de la vanne d'inversion (automate)",
        "de": "Ansteuerung Umschaltventil (Automat)", "nl": "Aansturing omschakelklep (automaat)",
        "pl": "Wysterowanie zaworu przełączającego (automat)", "it": "Comando valvola deviatrice (centralina)"}),
    f"{DEMAND}/dhwdemand": ("binary_sensor", {
        "en": "Hot-water demand (automat)", "fr": "Demande d'eau chaude (automate)",
        "de": "Warmwasseranforderung (Automat)", "nl": "Warmwateraanvraag (automaat)",
        "pl": "Zapotrzebowanie na CWU (automat)", "it": "Richiesta acqua calda (centralina)"}),
}
READINGS = json.loads((DATA / "fixtures.json").read_text(encoding="utf-8"))["readings"]
# the lines of the files of 4.9.0, which ebusd lists only when it is granted the level of the hypotheses
FIRST = "firstbyte,s,UCH,,,first answer byte"
BEFORE = [f"r,ga315,AutomatCycleLock,hypothesis,,08,5000,5c1308,{FIRST},value,s,UIR,60,min,burner cycle lock",
          f"r,ga315,AutomatChangeoverValve,hypothesis,,08,5000,740128,{FIRST},changeovervalvedhw,s,BI3:1,0=off;1=on,,valve",
          f"r,ga315,AutomatDemandBits,hypothesis,,08,5000,7d0121,{FIRST},dhwdemand,s,BI1:1,0=off;1=on,,demand,"
          "wintersummer,s,BI2:1,0=off;1=on,,winter,chimneysweep,s,BI3:1,0=off;1=on,,chimney sweep"]


def _texts(key: str) -> list[str]:
    return [r["text"] for r in READINGS if f"{r['circuit']}/{r['message']}" == key]


def _automat_0315(fake, before: str = "") -> None:
    """A single WTC-A of software 03.15; `before`: with the files of 4.9.0, the hypotheses "hidden" or "listed"."""
    for address in ("15", "18", "35", "50", "51", "52", "75", "f5"):
        fake.remove_address(address)
    gas_boiler_a_at_08(fake, "ga315")
    if before:
        names = {key.split("/")[1] for key in (LOCK, VALVE, DEMAND)}
        lines = fake.definitions["ga315"].splitlines()
        kept = [line for line in lines if line.split(",")[2] not in names]
        assert len(lines) - len(kept) == 3
        fake.definitions["ga315"] = "\n".join(kept + (BEFORE if before == "listed" else []))
    fake.reads["ga315/Status"] = STATUS_45A
    fake.reads |= {LOCK: "0;4.52", VALVE: "0;on", DEMAND: "0;on" if before != "listed" else "0;on;on;off"}


async def _start(hass, fake):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    return entry, entry.runtime_data


def test_the_release():
    model = Model.load()
    assert release_of(model.version) == "4.12.0" and model.commit == "6f2988a"
    keys = {f"{c}/{key.split('/')[1]}" for c in CIRCUITS for key in (LOCK, VALVE, DEMAND)}
    assert keys <= set(model.messages) and not keys & set(model.hypotheses)
    assert not any(model.messages[key].write for key in keys)
    entities = {e.key: e for e in model.value_entities if e.message.key in keys}
    assert len(entities) == 15
    for key, (platform, names) in ENTITIES.items():
        for circuit in CIRCUITS:
            entity = entities[key.replace("ga315/", f"{circuit}/")]
            assert (entity.platform, entity.name) == (platform, names)
            # diagnostics of the automat, created disabled as its other ones
            assert entity.diagnostic and not entity.enabled_default


@pytest.mark.parametrize("language", LANGUAGES)
def test_the_names_are_in_the_translations(language):
    folder = Path(model_module.__file__).parent / "translations"
    entity = json.loads((folder / f"{language}.json").read_text(encoding="utf-8"))["entity"]
    for key, (platform, names) in ENTITIES.items():
        assert entity[platform][f"gas_boiler_a_{key.split('/')[1].lower()}"]["name"] == names[language]


async def test_on_an_automat_0315(hass, fake):
    """The three are entities of the boiler, created disabled."""
    _automat_0315(fake)
    entry, hub = await _start(hass, fake)
    assert hub.mismatches == [] and not ir.async_get(hass).issues
    registry = er.async_get(hass)
    for key, (platform, _) in ENTITIES.items():
        entity = registry.async_get(registry.async_get_entity_id(platform, DOMAIN, f"{entry.entry_id}_{key}"))
        assert entity.disabled_by is er.RegistryEntryDisabler.INTEGRATION and entity.entity_category == "diagnostic"
    (boiler,) = [d for d in tree(hass, hub)["devices"] if d["id"] == "gas-boiler-a"]
    assert {LOCK, VALVE, DEMAND} <= {row["message"] for row in boiler["rows"]}


async def test_their_values_as_recorded(hass, fake, entity_registry_enabled_by_default):
    _automat_0315(fake)
    entry, hub = await _start(hass, fake)
    lock = state_of(hass, entry, f"{LOCK}/value")
    assert lock.attributes["device_class"] == "duration" and lock.attributes["unit_of_measurement"] == "min"
    assert lock.attributes["friendly_name"].endswith("Burner cycle lock (automat)")
    assert _texts(LOCK) and _texts(VALVE) and _texts(DEMAND)
    for key, entity in ((LOCK, f"{LOCK}/value"), (VALVE, f"{VALVE}/changeovervalvedhw"), (DEMAND, f"{DEMAND}/dhwdemand")):
        for text in _texts(key):
            fake.reads[key] = text
            await hub._read(hub.model.messages[key])
            await hass.async_block_till_done()
            shown, value = state_of(hass, entry, entity, ENTITIES[entity][0]).state, text.split(";")[1]
            assert float(shown) == float(value) if key == LOCK else shown == value, text


@pytest.mark.parametrize("before", ["hidden", "listed"])
async def test_an_ebusd_on_4_9_0(hass, fake, before, entity_registry_enabled_by_default):
    """Without the level of the hypotheses it lists none of the three: no entity, and the repair names them, as for the new
    values of any release. With it, two are read as now; the demand bits had two fields more. All the rest is read."""
    _automat_0315(fake, before)
    entry, hub = await _start(hass, fake)
    listed = {LOCK, VALVE} if before == "listed" else set()
    assert hub.usable & {LOCK, VALVE, DEMAND} == listed
    registry = er.async_get(hass)
    for key, (platform, _) in ENTITIES.items():
        found = registry.async_get_entity_id(platform, DOMAIN, f"{entry.entry_id}_{key}")
        assert (found is not None) is (key.rpartition("/")[0] in listed), key
    if before == "listed":
        assert float(state_of(hass, entry, f"{LOCK}/value").state) == 4.52
        assert state_of(hass, entry, f"{VALVE}/changeovervalvedhw", "binary_sensor").state == "on"
    assert state_of(hass, entry, "ga315/Status/flame", "binary_sensor").state == "on"
    # one repair names what ebusd has not, or has otherwise
    wrong = {m.key: m.reason for m in hub.mismatches}
    assert wrong == ({DEMAND: "differs"} if before == "listed" else dict.fromkeys((LOCK, VALVE, DEMAND), "missing"))
    assert list(ir.async_get(hass).issues) == [(DOMAIN, f"definitions_mismatch_{entry.entry_id}")]


@pytest.mark.parametrize("bridge", ["4.9.0", "4.10.0"])
@pytest.mark.parametrize("experimental", [False, True])
async def test_through_the_bridge(hass, bridge, experimental, entity_registry_enabled_by_default):
    """A bridge on 4.9.0 gives none of the three, or gives them as hypotheses with its experimental reads on: the demand is
    taken by its name among the fields of before. One on 4.9.1 or later gives them."""
    entry, bus, patches = await _mqtt(hass, bridge, ["ga315", "broadcast"],
                                      info_extra={"experimental_reads": {"enabled": experimental, "listed": 0}})
    try:
        assert not ir.async_get(hass).issues
        state = {"AutomatFlueGasTemp": 45.0}
        given = bridge == "4.10.0" or experimental
        if given:
            state |= {"AutomatCycleLock": 4.52, "AutomatChangeoverValve": "on",
                      "AutomatDemandBits": "on" if bridge == "4.10.0" else
                      {"dhwdemand": "on", "wintersummer": "on", "chimneysweep": "off"}}
        bus.emit("weishaupt/ga315/state", state)
        await hass.async_block_till_done()
        assert float(state_of(hass, entry, "ga315/AutomatFlueGasTemp/fluegastemp").state) == 45.0
        lock = state_of(hass, entry, f"{LOCK}/value").state
        assert float(lock) == 4.52 if given else lock == "unknown"
        for key in (f"{VALVE}/changeovervalvedhw", f"{DEMAND}/dhwdemand"):
            assert state_of(hass, entry, key, "binary_sensor").state == ("on" if given else "unknown"), key
    finally:
        await _close(hass, entry, patches)


async def test_the_experimental_sensors_of_4_9_0_are_replaced(hass, fake):
    """What the bridge's experimental reads left on 4.9.0: the sensor of the lock goes on, those of the bits are removed for
    the binary sensors of now; one the user named stays, and a repair names it."""
    _automat_0315(fake)
    entry = make_entry(hass, fake)
    registry = er.async_get(hass)
    old = {key: registry.async_get_or_create(
        "sensor", DOMAIN, f"{entry.entry_id}_{key}", config_entry=entry, original_name="x (experimental, unverified)",
        suggested_object_id=f"x{n}_experimental_unverified", disabled_by=er.RegistryEntryDisabler.INTEGRATION).entity_id
        for n, key in enumerate((f"{LOCK}/value", f"{VALVE}/changeovervalvedhw", f"{DEMAND}/dhwdemand",
                                 f"{DEMAND}/wintersummer", f"{DEMAND}/chimneysweep"))}
    registry.async_update_entity(old[f"{DEMAND}/chimneysweep"], name="Mine")
    await setup(hass, entry)
    await settled(hass, entry)
    now = {(e.domain, e.unique_id.removeprefix(f"{entry.entry_id}_")): e for e in
           er.async_entries_for_config_entry(registry, entry.entry_id)}
    assert "experimental" not in now["sensor", f"{LOCK}/value"].entity_id
    assert ("binary_sensor", f"{VALVE}/changeovervalvedhw") in now and ("binary_sensor", f"{DEMAND}/dhwdemand") in now
    assert [key for key in old if ("sensor", key) in now] == [f"{LOCK}/value", f"{DEMAND}/chimneysweep"]
    assert list(ir.async_get(hass).issues) == [(DOMAIN, f"stale_entities_{entry.entry_id}")]


# ---- a second path to two messages -----------------------------------------------------------------------------------

def test_the_clock_of_a_room_unit_in_one_register_is_left_out():
    data = metadata_3_1()
    added = {key: a["alternate"] for key, a in data["alternates"].items() if "also" in a["alternate"]}
    assert set(added) == {f"fs{n}/SystemTime" for n in (1, 2, 3)}
    model = Model.from_dict(data)
    for key, alternate in added.items():
        circuit = key.split("/")[0]
        assert alternate["message"] == f"{circuit}/SystemHour"
        assert [twin["message"] for twin in alternate["also"]] == [f"{circuit}/SystemMinute"]
        assert key not in model.messages and {f"{circuit}/SystemHour", f"{circuit}/SystemMinute"} <= set(model.messages)
    assert not [e.key for e in (*model.value_entities, *model.experimental_entities) if "/SystemTime/" in e.key]


async def test_an_ebusd_granted_service_lists_it(hass, fake, entity_registry_enabled_by_default):
    fake.definitions["fs1"] += ("\nr,fs1,SystemTime,clock of the room unit,,35,5022,040900,hour,s,UCH,,,hour of the clock,"
                                "minute,s,UCH,,,minute of the clock")
    entry, hub = await _start(hass, fake)
    assert hub.mismatches == [] and not ir.async_get(hass).issues
    assert not [t for _, t in fake.reads_of() if t.endswith("SystemTime")]
    assert state_of(hass, entry, "fs1/SystemHour/value").state not in ("unknown", "unavailable")
    ids = [e.unique_id for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)]
    assert ids and not [u for u in ids if "/SystemTime/" in u]


async def test_a_bridge_with_it_in_its_metadata(hass):
    entry, bus, patches = await _mqtt(hass, "4.12.0", ["bc1", "ka", "fs1", "broadcast"],
                                      levels={"fs1/RoomNormalTemp": "user"})
    try:
        payload = json.loads(bus.retained["weishaupt/bridge/metadata"])
        payload["alternates"] = {"fs1/SystemTime": metadata_3_1()["alternates"]["fs1/SystemTime"]}
        bus.emit("weishaupt/bridge/metadata", payload)
        bus.emit("weishaupt/fs1/state", {"RoomNormalTemp": 20.0, "SystemTime": {"hour": 22, "minute": 24}})
        await hass.async_block_till_done()
        assert entry.runtime_data.bridge_levels == {"fs1/RoomNormalTemp": "user"}
        assert entry.runtime_data.reading("fs1/RoomNormalTemp") == ("20.0",)
        assert not ir.async_get(hass).issues
    finally:
        await _close(hass, entry, patches)
