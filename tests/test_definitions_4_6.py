"""Definitions 4.6.0: manufacturer settings and the burner hours at the last service of the gas boilers, more settings
of the three automats of the WTC-A, the total counters of the automat 03.06 (test_definitions_4_0.py), and hot-water
settings of the heating modules and room units that were hypotheses. All read only until 4.9.0, which opens six."""
from __future__ import annotations

import pytest
from homeassistant.helpers import entity_registry as er, issue_registry as ir

from custom_components.weishaupt.const import DOMAIN
from custom_components.weishaupt.model import Model
from defs31 import release_of
from ha_common import make_entry, settled, setup, state_of
from test_definitions_3_0 import _close, _mqtt

# hypotheses up to 4.5.0
PROMOTED = frozenset({f"{em}/{n}" for em in ("em2", "em3") for n in ("DHWSwitchDiff", "InputH1Function",
                                                                    "MaxDHWChargingTime")}
                     | {f"fs{n}/{name}" for n in range(1, 5) for name in ("DHWSwitchDiff", "LegionellaStartTime")})
NEW = frozenset({f"bc{b}/{n}" for b in range(1, 5) for n in ("BurnerHoursAtService", "ManufacturerSettings1",
                                                            "ManufacturerSettings2")}
                | {f"ga12/InstallerParameters{n}" for n in (8, 9, 10, 11)}
                | {f"ga315/InstallerParameters{n}" for n in (15, 16)}
                | {f"ga306/{n}" for n in ("InstallerParameters12", "InstallerParameters13", "TotalBurnerHours",
                                          "TotalBurnerStarts", "TotalOperatingHours")})
# definitions 4.7.0: hypotheses again where no device answered (heating circuit 4, boilers 3 and 4)
AGAIN = frozenset({"fs4/DHWSwitchDiff", "fs4/LegionellaStartTime",
                   *(f"bc{b}/ManufacturerSettings{n}" for b in (3, 4) for n in (1, 2))})
ADDED = (NEW | PROMOTED) - AGAIN
# messages of the automat 03.15 that got more settings, with the settings they had
LONGER = {"ga315/InstallerParameters": None, "ga315/InstallerParameters0": "supplymaxtemp",
          "ga315/InstallerParameters2": "outsidetempcorrection", "ga315/InstallerParameters3": "supplymintemp",
          "ga315/InstallerParameters4": "pumprunonheating"}
HERE = frozenset(k for k in ADDED if k.split("/")[0] in ("bc1", "bc2", "em2", "em3", "fs1", "fs2", "fs3"))
GONE = {f"bc{b}/ManufacturerSettings" for b in range(1, 5)} | {"ga12/AutomatPumpFlag", "ga315/AutomatPumpFlag"}


def test_the_release():
    model = Model.load()
    assert release_of(model.version) == "5.0.0" and model.commit == "5fc544e7"
    assert ADDED <= set(model.messages) and not ADDED & set(model.hypotheses)
    assert AGAIN <= set(model.hypotheses)
    assert not GONE & set(model.messages)  # all six were hypotheses
    assert {key for key in ADDED if model.messages[key].writable} == {  # 4.9.0; 4.9.3: DHWSwitchDiff of fs1 and fs3; 5.0.0: H1
        "em2/InputH1Function", "em3/InputH1Function",
        "fs1/DHWSwitchDiff", "fs3/DHWSwitchDiff",
        "em2/DHWSwitchDiff", "em3/DHWSwitchDiff", "em2/MaxDHWChargingTime", "em3/MaxDHWChargingTime",
        "fs1/LegionellaStartTime", "fs3/LegionellaStartTime"}
    entities = [e for e in model.value_entities if e.message.key in ADDED]
    assert {e.message.key for e in entities} == ADDED
    # counters are enabled, settings created disabled
    assert {e.message.key for e in entities if e.enabled_default} == {
        *(f"bc{b}/BurnerHoursAtService" for b in range(1, 5)),
        "ga306/TotalBurnerHours", "ga306/TotalBurnerStarts", "ga306/TotalOperatingHours"}
    for key, field in LONGER.items():
        fields = [f.name for f in model.messages[key].fields if not f.guard and not f.skip]
        assert len(fields) > 1 and (field is None or field in fields), key


async def test_an_ebusd_on_4_6_reads_them(hass, fake, entity_registry_enabled_by_default):
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    await settled(hass, entry)
    hub = entry.runtime_data
    assert len(HERE) == 18 and hub.mismatches == [] and HERE <= hub.usable and not ir.async_get(hass).issues
    assert float(state_of(hass, entry, "bc1/BurnerHoursAtService/value").state) == 19751
    ids = {e.unique_id.removeprefix(f"{entry.entry_id}_")
           for e in er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id)}
    assert {k for k in HERE if any(i.startswith(f"{k}/") for i in ids)} == HERE


async def test_an_ebusd_still_on_4_5_is_named_in_a_repair(hass, fake):
    for key in HERE:
        fake.remove_message(key)
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert {m.key for m in hub.mismatches} == HERE and {m.reason for m in hub.mismatches} == {"missing"}
    issue = ir.async_get(hass).async_get_issue(DOMAIN, f"definitions_mismatch_{entry.entry_id}")
    assert issue is not None and issue.severity is ir.IssueSeverity.WARNING


@pytest.mark.parametrize(("version", "state", "shown"), [
    ("4.6.0", {"InstallerParameters2": {"outsidetempcorrection": -1, "sensorspreadmax": 16.0}}, True),
    ("4.5.0", {"InstallerParameters2": -1}, False)])
async def test_the_longer_messages_through_the_bridge(hass, version, state, shown, entity_registry_enabled_by_default):
    """On definitions 4.5.0 the bridge publishes the one setting it knows as a bare number, which does not say which
    of the settings it is: no value, and never a wrong one, until the add-on is updated."""
    entry, bus, patches = await _mqtt(hass, version, ["ga315", "broadcast"])
    try:
        bus.emit("weishaupt/ga315/state", state)
        await hass.async_block_till_done()
        found = state_of(hass, entry, "ga315/InstallerParameters2/outsidetempcorrection").state
        assert float(found) == -1 if shown else found == "unknown"
        assert not ir.async_get(hass).issues
    finally:
        await _close(hass, entry, patches)
