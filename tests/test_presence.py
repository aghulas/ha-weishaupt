"""Whether a device is there (companion contract of the definitions, from 3.1.0): only when ebusd loaded the file of
its circuit at its address, as `info` names it, or, where `info` names no file there, as `find` lists messages of that
circuit at that address. A scan answer alone is not enough: at 08 ebusd loads upstream's Wolf file `08..hc` for an
automat software without a file of its own, which decodes nothing of a Weishaupt automat."""
from __future__ import annotations

from homeassistant.config_entries import ConfigEntryState
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import issue_registry as ir

from custom_components.weishaupt.const import DOMAIN
from ha_common import make_entry, setup


def _at_08(fake, loaded: str | None) -> None:
    """Address 08 as `info` gives it: scanned, with the file `loaded` (none: `info` names no file there)."""
    line = 'address 08: slave #11, scanned "MF=Kromschroeder;ID=W;SW=0907;HW=0102"'
    if loaded:
        line += f', loaded "{loaded}"'
    fake.info = "\n".join(line if row.startswith("address 08:") else row for row in fake.info.splitlines())


def _devices(hass, entry) -> set[str]:
    prefix = f"{entry.entry_id}_"
    return {ident.removeprefix(prefix) for d in dr.async_entries_for_config_entry(dr.async_get(hass), entry.entry_id)
            for domain, ident in d.identifiers if domain == DOMAIN and ident.startswith(prefix)}


async def test_the_wolf_file_at_08_is_no_weishaupt_device(hass, fake):
    """An automat whose software has no Weishaupt file: ebusd loads `08..hc`. No boiler, and 08 is named among the
    addresses without definitions; nothing of bc1 or ob is compared, so no mismatch is reported."""
    _at_08(fake, "wolf/08..hc.csv")
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    assert entry.state is ConfigEntryState.LOADED
    hub = entry.runtime_data
    assert "boiler1" not in hub.devices and "oil-boiler" not in hub.devices and "manager" in hub.devices
    assert "08" in [a.address for a in hub.unknown_slaves]
    assert not {"bc1", "ob"} & hub.circuits and hub.mismatches == [] and hub.scan_incomplete == []
    assert "boiler1" not in _devices(hass, entry) and "manager" in _devices(hass, entry)
    assert not [i for i in ir.async_get(hass).issues.values() if i.domain == DOMAIN
                and i.translation_key == "definitions_mismatch"]


async def test_a_single_automat_with_the_wolf_file_keeps_the_broadcast(hass, fake):
    """No manager, a boiler whose software has no Weishaupt file: its status broadcast is `KaStatus` (contract,
    "Who decodes the status broadcast from f1"), read on the broadcast's device; no boiler device."""
    for address in ("15", "18", "35", "50", "51", "52", "75", "f5"):
        fake.remove_address(address)
    _at_08(fake, "wolf/08..hc.csv")
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    assert entry.state is ConfigEntryState.LOADED
    hub = entry.runtime_data
    assert set(hub.devices) == {"system"} and "broadcast/KaStatus" in hub.usable
    assert [a.address for a in hub.unknown_slaves] == ["08"]
    assert not [i for i in ir.async_get(hass).issues.values() if i.domain == DOMAIN
                and i.translation_key in ("no_devices", "definitions_mismatch")]


async def test_where_info_names_no_file_and_find_lists_two_circuits_none_is_taken(hass, fake):
    """`info` names no file at 08 and `find` lists messages of both `bc1` and `ob` there: which automat answers is
    not known, and no boiler is taken."""
    _at_08(fake, None)
    fake.definitions["ob"] = fake.definitions["bc1"].replace(",bc1,", ",ob,")  # messages of `ob` at 08 too
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert "boiler1" not in hub.devices and "oil-boiler" not in hub.devices and "08" not in hub.loaded_at
    assert "boiler1" not in _devices(hass, entry) and "oil-boiler" not in _devices(hass, entry)


async def test_where_info_names_no_file_find_tells(hass, fake):
    """`info` names no file at 08 (an ebusd that loaded its files without a scan): the circuit `find` lists
    messages of at 08 is the one there. Here ebusd has `bc1`, not `ob`."""
    _at_08(fake, None)
    fake.definitions["ob"] = ""
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    hub = entry.runtime_data
    assert "boiler1" in hub.devices and "oil-boiler" not in hub.devices
    assert "bc1" in hub.circuits and "ob" not in hub.circuits
    assert "08" not in [a.address for a in hub.unknown_slaves] and hub.loaded_at["08"] == {"bc1"}


async def test_an_address_that_answers_without_a_file_has_no_device(hass, fake):
    """A first start while ebusd is still scanning 08: no file there yet, and `find` lists nothing of `bc1` or `ob`.
    No boiler is taken (it would stay in the device registry of an installation that may not have it)."""
    _at_08(fake, None)
    fake.definitions["bc1"] = fake.definitions["ob"] = ""
    entry = make_entry(hass, fake)
    await setup(hass, entry)
    assert entry.state is ConfigEntryState.LOADED
    assert "boiler1" not in entry.runtime_data.devices and "boiler1" not in _devices(hass, entry)
