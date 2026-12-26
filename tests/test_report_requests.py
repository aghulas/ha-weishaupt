"""The installation report's request list sends reads only (rule 7 of the definitions' workbench: never a write to a
boiler or controller), and nothing but the list: every entry is parsed and checked, and what is not a read of the
list is refused before anything is sent, by the list's checker and by the clients that send it."""
from __future__ import annotations

import json
import re
from pathlib import Path

import pytest

from weishaupt_core import report_core as rc
from weishaupt_core.const import BOILER_DEVICE_TYPES
from weishaupt_core.ebusd import CommandRefused, check_command, check_report_hex
from weishaupt_core.model import Model


def _telegrams():
    for request in rc.REQUESTS:
        addresses = sorted(rc.TARGETS[request.target].addresses) or ["08", "15", "35", "51", "53", "0c", "f6"]
        for address in addresses:
            yield request, request.telegram(address)


def test_every_request_is_a_read_of_the_list():
    assert len({r.id for r in rc.REQUESTS}) == len(rc.REQUESTS)
    for request, telegram in _telegrams():
        raw = rc.check_read(telegram)
        assert raw[3] == len(raw) - 4, request.id  # the length byte is the data: no `hex -n` extra byte
        pbsb = raw[1:3].hex()
        assert pbsb in {"0704", "5022", "5000", "5003", "0900", "0902"}, request.id
        if pbsb in ("5022", "5000"):
            assert raw[4] == rc.crc(raw[5:]), request.id
        assert rc.allowed(telegram), request.id
        assert request.target in rc.TARGETS and request.label


def test_check_bytes_match_the_records():
    # IDs read on buses or by the vendor tool (evidence/register-crc.md, wtc-ob-xram-reads.md)
    for ident in ("740c00", "cc0e00", "7e0c0a", "e3b227", "dfb21b", "4e06e36316", "dde6fd"):
        data = bytes.fromhex(ident)
        assert rc.crc(data[1:]) == data[0], ident


@pytest.mark.parametrize("telegram", [
    "085023057be6fd0703",  # a register write
    "1550230570e7fd5000",  # a register write to the manager
    "0850140100",  # the room unit exchange
    "fe070009000d05471418110326",  # the date and time broadcast
    "fe0704",  # identification to the broadcast address
    "31070400",  # to a master address
    "ff070400",  # to the service tool's address
    "080901038af402",  # memory server: write RAM
    "080903038af402",  # memory server: write EEPROM
    "08500003" + f"{rc.crc(bytes([0x00, 0x1b])):02x}" + "001b",  # 50 00 area 0
    "08500003" + f"{rc.crc(bytes([0x07, 0x1b])):02x}" + "071b",  # 50 00 area 7
    "08500003" + f"{rc.crc(bytes([0x08, 0x1b])):02x}" + "081b",  # 50 00 area 8
    "08500005" + f"{rc.crc(bytes([0x05, 0xe3, 0x63, 0x16])):02x}" + "05e36316",  # page code 05 of the write packer
    "08500003" + f"{rc.crc(bytes([0x06, 0xe3])):02x}" + "06e3",  # a page item alone
    "0850220400d8501000",  # 50 22 with an extra data byte (`hex -n`)
    "08502202d850",  # 50 22 without the check byte
    "08502203005010",  # 50 22 with a wrong check byte
    "0850030201ff",  # display slot not in the list
    "085003030111",  # display slot with an extra byte
    "08070401",  # 07 04 with data
    "0850220",  # odd length
    "08 50 22 03 d8 50 10",  # spaces
    "08502203D85010",  # upper case
    "",
])
def test_not_a_read_of_the_list_is_refused(telegram):
    assert not rc.allowed(telegram)
    with pytest.raises(CommandRefused):
        check_report_hex(f"hex {telegram}")
    with pytest.raises(rc.NotARead):
        rc.TcpEbusd.check(f"hex {telegram}")


def test_a_read_of_the_list_at_another_address_is_refused():
    assert rc.allowed("08502203d85010")
    assert not rc.allowed("35502203d85010")  # a boiler register at the room unit
    assert not rc.allowed("085022039a8af4")  # an unknown register at the boiler, its check byte right
    assert rc.allowed("15090203" "8af402") and not rc.allowed("08090203" "8af402")


def test_the_clients_send_no_other_hex():
    with pytest.raises(CommandRefused):
        check_command("hex 08502203d85010")  # the reader and the writer: never `hex`
    check_report_hex("hex 08502203d85010")
    for command in ("hex -n 0850220350 10", "hex -s ff 08502203d85010", "read -f -c bc1 Load",
                    "write -c bc1 -h 08502203d85010"):
        with pytest.raises(CommandRefused):
            check_report_hex(command)
    rc.TcpEbusd.check("info")
    rc.TcpEbusd.check("find -f")
    rc.TcpEbusd.check("find -e -h -vvv -c bc1 Load")
    rc.TcpEbusd.check("read -f -c bc1 Load")
    for command in ("write -c bc1 -h 085023057be6fd0703", "read -h 08502203d85010", "read -m 0 -c bc1 Load",
                    "read -f -c bc1 Load -def x", "scan full", "grab result", "inject 31085022", "direct"):
        with pytest.raises(rc.NotARead):
            rc.TcpEbusd.check(command)


def test_plan_of_a_scan(golden):
    slaves = rc.parse_slaves(golden["info"])
    assert [s.address for s in slaves] == ["08", "15", "18", "35", "50", "51", "52", "75", "f5"]
    assert slaves[0].circuits == ("bc1",)
    planned = rc.plan(slaves)
    ids = {(a, r.id) for a, r in planned}
    assert ("08", "slot_p30") in ids and ("18", "i31") in ids and ("15", "decouple_max") in ids
    assert ("08", "xram_e316") not in ids  # a gas boiler: no XRAM read of the oil boiler's
    assert not any(a == "15" and r.target == "wrsol" for a, r in planned)  # the manager is no WRSol
    assert len(planned) <= rc.MAX_REQUESTS


def test_plan_of_other_devices():
    slaves = [rc.Slave("08", "Kromschroeder", "W", "0315", "0301"),
              rc.Slave("15", "TEM", "19146", "2522", "1112"),
              rc.Slave("53", "Kromschroeder", "W", "2305"),  # a module without a file
              rc.Slave("0c", "ff", "??"),
              rc.Slave("08", "Kromschroeder", "W", "0500", "5103")]
    ids = [(a, r.id) for a, r in rc.plan(slaves)]
    assert ("15", "wrsol_f48a_09_02") in ids and ("15", "decouple_max") not in ids
    assert ("53", "flow_temp") in ids and ("0c", "identification") in ids
    assert ("0c", "flow_temp") not in ids
    assert ids.count(("08", "xram_e316")) == 1  # the oil boiler only (hardware 5103)


def test_no_telegram_twice():
    pairs = [(r.target, r.body) for r in rc.REQUESTS]
    assert len(set(pairs)) == len(pairs)


# the WRSol's registers as the bundled release reads them (its fixtures, device `solar`), in ebusd's `find -f` form:
# circuit and message names come from the release, so a rename of the circuit or a message follows
SOLAR = [r for r in json.loads((Path(__file__).parent / "data" / "fixtures.json").read_text())["readings"]
         if r.get("device") == "solar" and r["type"] == "read"]
SOL_FIND = "\n".join(f"r,{r['circuit']},{r['message']},x,,{r['zz']},{r['pbsb']},{r['master'].replace(' ', '')},"
                     "value,s,SIN,10,°C," for r in SOLAR)


def test_wrsol_reads():
    """A WRSol 2.0 at 15 gets the seven registers of its file (read through the definitions, no --enablehex), the
    open candidates (clock, fault area) and a few 12-byte blocks; every one a `09 00` / `09 02` read of 16 bytes at
    most; and an installation like the one they were asked of (a boiler 3.15, the WRSol, a room unit and a mixer
    module) stays within the cap."""
    wrsol = [r for r in rc.REQUESTS if r.target == "wrsol"]
    assert {r.body[:4] for r in wrsol} <= {"0900", "0902"}
    bodies = {r.body for r in wrsol}
    for address in ("8af4", "8ef4", "28f5", "46f5", "4af5", "4cf5", "96f5",  # the file's registers
                    "3cf5", "3ef5", "42f5", "48f5", "98f5"):  # the candidates
        assert f"090003{address}02" in bodies, address
    assert "09000300fc04" in bodies and "09000330f40c" in bodies  # clock, fault area
    assert sum(1 for r in wrsol if r.body.endswith("0c")) >= 6  # the blocks (with the fault area)
    definitions = rc.parse_read_definitions(SOL_FIND)
    matched = {r.id for r in wrsol if rc.definition_for(definitions, r.telegram("15"))}
    # 3.8.0: the pump speed, two readings of one message; 3.9.0: the average pump speed and the collector power,
    # two of the candidates (f53e, f542) now in the file
    messages = {r["message"] for r in SOLAR}
    assert len(messages) == 10 and len(matched) == 10 and "wrsol_f48a_09_00" in matched
    slaves = [rc.Slave("08", "Kromschroeder", "W", "0315", "0301", ("bc1",)),
              rc.Slave("15", "TEM", "19146", "2522", "1112", ("sol",)),
              rc.Slave("35", "Kromschroeder", "W", "0110", "0301", ("fs1",)),
              rc.Slave("51", "Kromschroeder", "W", "0210", "0301", ("em1",))]
    planned = rc.plan(slaves)
    assert sum(1 for a, _ in planned if a == "15") == len(wrsol) + 1  # with the identification
    assert len(planned) <= rc.MAX_REQUESTS
    assert {a for a, _ in planned} == {"08", "15", "35", "51"}


# LIST_VERSION -> list_fingerprint(). The bridge (weishaupt2mqtt, tests/test_report.py) pins the same table: a list
# changed without its version raised, or one copy changed and not the other, fails here or there.
FINGERPRINTS = {2: "0d03679007ee81c0", 3: "5e460cbd406fc3c1"}
BRIDGE_COPY = Path(__file__).resolve().parents[2] / "weishaupt2mqtt" / "src" / "weishaupt2mqtt" / "report_core.py"


def test_the_list_is_pinned():
    assert rc.list_fingerprint() == FINGERPRINTS[rc.LIST_VERSION]


@pytest.mark.skipif(not BRIDGE_COPY.is_file(), reason="no checkout of weishaupt2mqtt beside this one")
def test_the_bridge_copy_of_the_same_version_is_the_same_file():
    """With a checkout of the bridge beside this one: a copy that carries the same LIST_VERSION is this file."""
    text = BRIDGE_COPY.read_text(encoding="utf-8")
    version = re.search(r"^LIST_VERSION = (\d+)", text, re.M)
    if version is None or int(version.group(1)) != rc.LIST_VERSION:
        pytest.skip("the bridge's checkout carries another list version")
    assert text == Path(rc.__file__).read_text(encoding="utf-8")


MODULES = ("50", "51", "52", "53", "54", "55", "56", "57")


def _largest_installation() -> list[rc.Slave]:
    """Every address of every target: an oil boiler at 08 (one request more than a gas boiler), four more boilers, the
    WRSol at 15 (more than a system manager), eight room units, eight mixer modules."""
    return ([rc.Slave("08", "Kromschroeder", "W", "0500", "5103", ("ob",)),
             rc.Slave("18", "Kromschroeder", "W", "0315", "0301", ("ga315",)),
             rc.Slave("15", "TEM", "19146", "2522", "1112", ("sol",))]
            + [rc.Slave(a, "Kromschroeder", "W", "1104", "0301") for a in ("38", "78", "f8")]
            + [rc.Slave(a, "Kromschroeder", "W", "0110", "0301")
               for a in ("35", "75", "f5", "1c", "3c", "7c", "fc", "24", *MODULES)])


def test_every_device_of_the_definitions_is_asked():
    """Each address the definitions give a boiler, a room unit or a heating module gets more than its identification."""
    model = Model.load()
    for kind, types in (("boiler", BOILER_DEVICE_TYPES), ("room", {"room"}), ("module", {"module"})):
        addresses = {c.address for d in model.devices.values() if d.type in types for c in d.circuits}
        assert addresses and addresses <= rc.TARGETS[kind].addresses, kind
        for address in addresses:
            assert any(r.target == kind for _, r in rc.plan([rc.Slave(address, "Kromschroeder", "W", "2305")])), address


def test_the_largest_installation_fits_with_room_to_spare():
    slaves = _largest_installation()
    addresses = set().union(*(t.addresses for t in rc.TARGETS.values()))
    assert addresses <= {s.address for s in slaves}  # no target left out of the worst case
    planned = rc.plan(slaves)
    assert len(planned) == 201
    others = [rc.Slave(a, "Vaillant", "x") for a in ("06", "0c", "16", "26", "36", "46", "56", "76", "86", "96", "a6",
                                                       "b6", "c6", "d6", "e6", "f6", "0d", "1d", "2d", "3d", "4d", "5d", "6d", "7d")]
    assert len(rc.plan(slaves + others)) == rc.MAX_REQUESTS  # 24 other slaves: their identification only
    kept, left = rc.cap(rc.plan(slaves + others[:12]))
    assert len(kept) == 213 and not left


def test_over_the_cap_the_longest_device_gives_way():
    slaves = _largest_installation()
    planned = rc.plan(slaves)
    kept, left = rc.cap(planned, 120)
    assert len(kept) == 120 and len(left) == 81 and sorted(kept + left, key=planned.index) == planned
    assert [p for p in planned if p in kept] == kept  # the plan's order
    per_device = {s.address: sum(1 for a, _ in kept if a == s.address) for s in slaves}
    assert all(per_device.values()) and all((a, "identification") in {(x, r.id) for x, r in kept} for a in per_device)
    # the short lists (mixer modules, 4) are whole; the long ones were cut to within one of each other
    assert all(per_device[a] == 4 for a in MODULES)
    cut = [count for a, count in per_device.items() if a not in MODULES]
    assert max(cut) - min(cut) <= 1
    assert not {a for a, _ in left} & set(MODULES)
    assert rc.cap(planned, 201) == (planned, [])


async def test_what_is_left_out_is_reported():
    class Ebusd:
        async def command(self, text):
            return "ERR: hex command not enabled"

    async def slot():
        return None

    raw = await rc.collect(Ebusd(), _largest_installation(), [], slot, max_requests=50)
    assert len(raw["requests"]) == 50 and raw["planned"] == 201 and len(raw["not_sent_over_cap"]) == 151
    assert "15:wrsol_block_f5d0" in raw["not_sent_over_cap"] and "53:identification" not in raw["not_sent_over_cap"]
    assert raw["list_version"] == rc.LIST_VERSION and raw["list_fingerprint"] == rc.list_fingerprint()


def test_definition_matching():
    text = ("r,bc1,Load,load,,08,5022,d85010,,s,UCH,,%,\n"
            "w,bc1,SupplyMaxTemp,x,,08,5023,f42700,,m,UIN,10,°C,\n"
            "r,ka,Something,with master data,,15,5022,dde6fd,x,m,UCH,,,,y,s,UCH,,,\n")
    definitions = rc.parse_read_definitions(text)
    assert [d.name for d in definitions] == ["Load", "Something"]
    assert rc.definition_for(definitions, "08502203d85010").name == "Load"
    assert rc.definition_for(definitions, "15502203dde6fd") is None  # sends more than the ID
    assert rc.definition_for(definitions, "18502203d85010") is None


def test_circuit_of_a_file():
    assert rc.circuit_of("kromschroeder/08.w.bc1.SW1104.csv") == "bc1"
    assert rc.circuit_of("kromschroeder/15.w.ka.csv") == "ka"
    assert rc.circuit_of("tem/15..sol.SW2522.csv") == "sol"


async def test_standalone_against_ebusd(fake, tmp_path):
    """The script for an ebusd without the companion: the same raw part, nothing but reads, no address of ebusd."""
    fake.signal = True
    report = await rc.standalone("127.0.0.1", fake.port, 0.0)
    raw = report["raw"]
    assert report["source"] == "standalone" and raw["raw_reads"] == "disabled" and raw["sent"] > 10
    assert {c.split()[0] for _, c in fake.commands} <= {"info", "find", "read", "hex"} and not fake.writes
    assert "127.0.0.1" not in str(report) and f":{fake.port}" not in str(report)
    assert any(r["via"] == "definition" and r["decoded"] for r in raw["requests"])


async def test_definition_path_without_bytes():
    """An ebusd whose `find -h` does not give the telegram (another format): the decoded value stays, with a note,
    not an error."""

    class Ebusd:
        async def command(self, text):
            if text.startswith("read -f"):
                return "0a1e00000000000000000000"
            if text.startswith("find -e -h"):
                return "ga315 P42P43 = 0a1e00000000000000000000"
            return "ERR: hex command not enabled"

    slaves = [rc.Slave("08", "Kromschroeder", "W", "0315", "0301", ("ga315",))]
    defs = rc.parse_read_definitions("r,ga315,P42P43,parameter block,,08,5000,dfb21b,,s,HEX:12,,,\n")

    async def slot():
        return None

    raw = await rc.collect(Ebusd(), slaves, defs, slot)
    entry = next(r for r in raw["requests"] if r["id"] == "eeprom_1b")
    assert entry["decoded"] == "0a1e00000000000000000000" and entry["answer"] is None and entry["error"] is None
    assert entry["note"] == "ebusd gave no bytes for this read"
