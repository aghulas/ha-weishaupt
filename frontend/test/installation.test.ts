// The installation overview: only states and registry display entries, as the card sees them.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  atAGlance, boilerNumber, entitiesOf, factName, faultTarget, installationsOf, overview, stateText, unitTitle, type Fault,
} from "../src/installation.ts";
import { STRINGS } from "../src/strings.ts";
import type { Hass } from "../src/types.ts";

/** A Home Assistant with the given entities: entity id -> [translation key, device id, state, attributes]. */
function hassWith(items: Record<string, [string, string, string, Record<string, unknown>?]>): Hass {
  const states: Hass["states"] = {};
  const entities: NonNullable<Hass["entities"]> = {};
  for (const [id, [key, device, state, attributes]] of Object.entries(items)) {
    states[id] = { state, attributes: attributes ?? {} };
    entities[id] = { entity_id: id, platform: "weishaupt", translation_key: key, device_id: device };
  }
  entities["sensor.other"] = { entity_id: "sensor.other", platform: "other", translation_key: "manager_outsidetemp" };
  states["sensor.other"] = { state: "99", attributes: {} };
  return {
    language: "en", states, entities, devices: { dm: { name: "System manager" }, dr: { name: "Room unit 1" } },
    callWS: async () => undefined as never, connection: { subscribeMessage: async () => () => {} },
  };
}

test("a manager with two boilers: one unit per boiler, the system, hot water, a circuit, a room unit", () => {
  const hass = hassWith({
    "sensor.b1_phase": ["manager_boiler1status_operatingphase", "dm", "burner_off"],
    "binary_sensor.b1_flame": ["manager_boiler1status_flame", "dm", "off"],
    "sensor.b1_load": ["manager_boiler1power_currentload", "dm", "0", { unit_of_measurement: "kW" }],
    "sensor.b2_supply": ["manager_boiler2status_supplytemp", "dm", "55.5", { unit_of_measurement: "°C" }],
    "sensor.outside": ["manager_outsidetemp", "dm", "7.5", { unit_of_measurement: "°C" }],
    "sensor.status_outside": ["manager_status_outsidetemp", "dm", "7.0", { unit_of_measurement: "°C" }],
    "sensor.dhw": ["manager_dhwtemp", "dm", "48", { unit_of_measurement: "°C" }],
    "sensor.c2_supply": ["module_supplyhctemp", "dc2", "35", { unit_of_measurement: "°C" }],
    "binary_sensor.c2_pump": ["module_mixerpump", "dc2", "on"],
    "sensor.room": ["room_roomtemp", "dr", "20.5", { unit_of_measurement: "°C", friendly_name: "Room unit 1 Room temperature" }],
  });
  const { units, faults } = overview(hass);
  assert.deepEqual(units.map((u) => u.id), ["boiler1", "boiler2", "system", "hot_water", "dc2", "dr"]);
  assert.deepEqual(units[0].facts.map((f) => f.slot), ["phase", "flame", "load"]);
  assert.equal(units[0].n, "1");
  // the dedicated message first, the status broadcast as a fallback; another platform's entity is not ours
  assert.deepEqual(units[2].facts.map((f) => f.entity_id), ["sensor.outside"]);
  assert.deepEqual(units[4].facts.map((f) => f.slot), ["supply", "pump"]);
  assert.deepEqual(faults, []);
  assert.equal(factName(hass, units[5].facts[0]), "Room temperature");
  const flame = { ...units[0].facts[1], state: { state: "off", attributes: { friendly_name: "System manager Boiler 1 status – Flame" } } };
  assert.equal(factName(hass, flame), "Flame");
  assert.equal(stateText(hass, units[1].facts[0].state), "55.5 °C");
});

test("the preferred message without a value gives way to one that has it", () => {
  const { units } = overview(hassWith({
    "sensor.outside": ["manager_outsidetemp", "dm", "unavailable"],
    "sensor.status_outside": ["manager_status_outsidetemp", "dm", "7.0"],
  }));
  assert.deepEqual(units[0].facts.map((f) => f.entity_id), ["sensor.status_outside"]);
});

test("definitions 2.x: the status broadcast stands for the system", () => {
  const { units } = overview(hassWith({
    "sensor.k_phase": ["system_kastatus_operatingphase", "ds", "burner_off"],
    "binary_sensor.k_flame": ["system_kastatus_flame", "ds", "on"],
    "sensor.k_supply": ["system_kastatus_supplytemp", "ds", "60"],
  }));
  assert.deepEqual(units.map((u) => [u.id, u.facts.map((f) => f.slot)]), [["system", ["phase", "demand", "supply"]]]);
});

test("a single gas boiler WTC-A (3.1): its own status is the boiler, the outside and hot water", () => {
  const hass = hassWith({
    "sensor.ga_phase": ["gas_boiler_a_status_operatingphase", "dg", "burner_in_operation"],
    "binary_sensor.ga_flame": ["gas_boiler_a_status_flame", "dg", "on"],
    "sensor.ga_load": ["gas_boiler_a_status_load", "dg", "26", { unit_of_measurement: "%" }],
    "sensor.ga_supply": ["gas_boiler_a_status_supplytemp", "dg", "38.0", { unit_of_measurement: "°C" }],
    "sensor.ga_outside": ["gas_boiler_a_status_outsidetemp", "dg", "9.0", { unit_of_measurement: "°C" }],
    "sensor.ga_dhw": ["gas_boiler_a_status_dhwtemp", "dg", "unknown"],
    "sensor.ga_tank": ["gas_boiler_a_status_storagetemp", "dg", "48.0"],
  });
  hass.devices = { ...hass.devices, dg: { name: "Gas boiler WTC-A" } };
  const { units } = overview(hass);
  assert.deepEqual(units.map((u) => [u.id, u.facts.map((f) => f.slot)]),
    [["dg", ["phase", "flame", "load", "supply"]], ["system", ["outside"]], ["hot_water", ["dhw"]]]);
  assert.equal(units[0].n, null);
  assert.equal(unitTitle(hass, units[0], "en"), "Gas boiler WTC-A");
});

test("faults: a code with its label, a bare number, a fault bit; the code of a device hides its bit", () => {
  const { faults } = overview(hassWith({
    "sensor.code": ["manager_errorstatus", "dm", "36", { fault_code: "F36", fault: "F36 – Water pressure too low" }],
    "binary_sensor.bit": ["manager_status_error", "dm", "on"],
    "sensor.oil": ["oil_boiler_errorstatus", "do", "57"],
    "binary_sensor.b2": ["manager_boiler2status_error", "dm", "on"],
    "binary_sensor.b1": ["manager_boiler1status_error", "dm", "off"],
  }));
  assert.deepEqual(faults.map((f) => [f.device, f.code, f.text]), [
    ["boiler2", null, null], ["manager", "F36", "F36 – Water pressure too low"], ["oil-boiler", "57", null]]);
});

test("no fault: a code 0, an unavailable sensor", () => {
  const { faults } = overview(hassWith({
    "sensor.code": ["manager_errorstatus", "dm", "0"],
    "sensor.oil": ["oil_boiler_errorstatus", "do", "unavailable"],
  }));
  assert.deepEqual(faults, []);
});

test("a state: Home Assistant's formatting when offered, a dash without a value", () => {
  const hass = hassWith({});
  assert.equal(stateText(hass, { state: "unavailable", attributes: {} }), "—");
  assert.equal(stateText({ ...hass, formatEntityState: () => "Burner off" }, { state: "burner_off", attributes: {} }), "Burner off");
});

test("a fault links to the fault tables of its device, else to the row that shows it", () => {
  const devices = [
    { id: "manager", menus: [{ id: "process" }], rows: [{ entity_id: "sensor.code", menu: "process" }] },
    { id: "boiler2", menus: [{ id: "info" }], rows: [] },
    { id: "oil-boiler", menus: [{ id: "info" }], rows: [{ entity_id: "sensor.oil", menu: "status" }] },
  ];
  const fault = (extra: Partial<Fault>): Fault => ({ entity_id: "x", device_id: null, device: null, code: null, text: null, ...extra });
  const tables = [{ device: "manager" }, { device: "boiler2" }];
  assert.deepEqual(faultTarget(fault({ device: "manager", entity_id: "sensor.code" }), devices, tables),
    { device: "manager", faults: true, menu: null });
  // the error bit of boiler 2 is a value of the system manager: the boiler's own fault memory
  assert.deepEqual(faultTarget(fault({ device: "boiler2", entity_id: "binary_sensor.b2" }), devices, tables),
    { device: "boiler2", faults: true, menu: null });
  assert.deepEqual(faultTarget(fault({ device: "oil-boiler", entity_id: "sensor.oil" }), devices, tables),
    { device: "oil-boiler", faults: false, menu: "status" });
  assert.equal(faultTarget(fault({ device: "boiler9", entity_id: "nothing" }), devices, tables), null);
});

test("box titles: the boiler's number, the device's own name, the kind otherwise", () => {
  const hass = hassWith({});
  const unit = { facts: [], n: null, device_id: null };
  assert.equal(unitTitle(hass, { ...unit, kind: "boiler", id: "boiler2", n: "2" }, "fr"), "Chaudière 2");
  assert.equal(unitTitle(hass, { ...unit, kind: "room", id: "dr", device_id: "dr" }, "en"), "Room unit 1");
  assert.equal(unitTitle(hass, { ...unit, kind: "circuit", id: "x", device_id: "unknown" }, "fr"), "Circuit de chauffage");
  assert.equal(unitTitle(hass, { ...unit, kind: "hot_water", id: "hot_water" }, "en"), "Hot water");
});

test("circuits and room units in the order of their names, not of their random device ids", () => {
  const hass = hassWith({
    "sensor.m10": ["module_supplyhctemp", "a", "30"],
    "sensor.m2": ["module_supplyhctemp", "z", "30"],
    "sensor.m3": ["module_supplyhctemp", "m", "30"],
    "sensor.r2": ["room_roomtemp", "b", "20"],
    "sensor.r1": ["room_roomtemp", "y", "20"],
  });
  hass.devices = { a: { name: "Heating module 10" }, z: { name: "Heating module 2" }, m: { name: "Heating module 3" },
    b: { name: "Room unit 2" }, y: { name: "Room unit 1" } };
  assert.deepEqual(overview(hass).units.map((u) => u.id), ["z", "m", "a", "y", "b"]);
  // the name the user gave is the one shown, and the one sorted by
  hass.devices.a.name_by_user = "Attic";
  assert.deepEqual(overview(hass).units.map((u) => u.id), ["a", "z", "m", "y", "b"]);
});

test("whether a fault is known: not when no fault value is read, or none exists", () => {
  const known = (items: Parameters<typeof hassWith>[0]) => overview(hassWith(items)).faults_known;
  assert.equal(known({ "sensor.code": ["manager_errorstatus", "dm", "0"] }), true);
  assert.equal(known({ "binary_sensor.b1": ["manager_boiler1status_error", "dm", "off"] }), true);
  // ebusd does not answer: its entities are unavailable
  assert.equal(known({ "sensor.oil": ["oil_boiler_errorstatus", "do", "unavailable"] }), false);
  // a boiler whose status has no fault value (WTC-A)
  assert.equal(known({ "sensor.ga": ["gas_boiler_a_status_operatingphase", "dg", "burner_off"] }), false);
  for (const language of ["en", "fr", "de", "nl"]) {
    assert.ok(STRINGS[language].ov_fault_unknown, language);
  }
});

test("faults: the fault code of a room unit, beside a fault bit of the system", () => {
  const { faults, faults_known } = overview(hassWith({
    "sensor.r1": ["room_errorstatus", "dr", "0"],
    "sensor.r2": ["room_errorstatus", "dr2", "52", { fault_code: "W52", fault: "W52 – No system manager" }],
    "binary_sensor.k": ["system_kastatus_error", "ds", "on"],
  }));
  assert.equal(faults_known, true);
  assert.deepEqual(faults.map((f) => [f.entity_id, f.code, f.text]), [
    ["binary_sensor.k", null, null], ["sensor.r2", "W52", "W52 – No system manager"]]);
  // its device is the one whose row shows the entity
  const devices = [{ id: "room2", menus: [{ id: "info" }], rows: [{ entity_id: "sensor.r2", menu: "info" }] }];
  assert.deepEqual(faultTarget(faults[1], devices, []), { device: "room2", faults: false, menu: "info" });
});

/** A cascade of several automats: the devices carry their id of the definitions, as Home Assistant's registry does. */
function cascade(items: Parameters<typeof hassWith>[0], devices: Record<string, string>): Hass {
  const hass = hassWith(items);
  for (const [id, defined] of Object.entries(devices)) {
    hass.devices![id] = { name: defined, identifiers: [["weishaupt", `entry_${defined}`]] };
  }
  return hass;
}

test("a cascade of several automats: a box per boiler, the manager's values and the boiler's own in one", () => {
  const { units } = overview(cascade({
    "sensor.b2_supply": ["manager_boiler2status_supplytemp", "dm", "55.5"],
    "sensor.oil_phase": ["oil_boiler_status_operatingphase", "o1", "operation"],
    "sensor.oil2_phase": ["oil_boiler_operatingphaseregister", "o2", "operation"],
    "binary_sensor.oil2_flame": ["oil_boiler_flamesignal", "o2", "on"],
    "sensor.oil3_phase": ["oil_boiler_operatingphaseregister", "o3", "burner_off"],
  }, { o1: "oil-boiler", o2: "oil-boiler-2", o3: "oil-boiler-3" }));
  const boxes = units.filter((u) => u.kind === "boiler" || u.kind === "oil_boiler");
  assert.deepEqual(new Set(boxes.map((u) => u.id)), new Set(["oil_boiler", "boiler2", "boiler3"]));
  const second = boxes.find((u) => u.id === "boiler2")!;
  assert.equal(second.n, "2");
  assert.deepEqual(new Set(second.facts.map((f) => f.entity_id)),
    new Set(["sensor.b2_supply", "sensor.oil2_phase", "binary_sensor.oil2_flame"]));
});

test("a boiler the manager does not report shows its own values, the others the manager's", () => {
  const { units } = overview(cascade({
    "sensor.m1_supply": ["manager_boiler1status_supplytemp", "dm", "60"],
    "sensor.b1_supply": ["boiler_supplytemp", "b1", "61"],
    "sensor.b5_supply": ["boiler_supplytemp", "b5", "58"],
    "sensor.b5_load": ["boiler_operation_load", "b5", "40"],
  }, { b1: "boiler1", b5: "boiler5" }));
  assert.deepEqual(units.map((u) => [u.id, u.facts.map((f) => f.entity_id)]),
    [["boiler1", ["sensor.m1_supply"]], ["boiler5", ["sensor.b5_load", "sensor.b5_supply"]]]);
});

test("a cascade of several automats: a fault code names its boiler, once, and leads to its page", () => {
  const { faults } = overview(cascade({
    "sensor.oil2": ["oil_boiler_errorstatus", "o2", "57"],
    "sensor.oil3": ["oil_boiler_errorstatus", "o3", "0"],
    "binary_sensor.b2": ["manager_boiler2status_error", "dm", "on"],
    "binary_sensor.b3": ["manager_boiler3status_error", "dm", "on"],
  }, { o2: "oil-boiler-2", o3: "oil-boiler-3" }));
  // the code of boiler 2 hides the manager's bit of the same boiler; boiler 3 has the bit only
  assert.deepEqual(new Set(faults.map((f) => `${f.device} ${f.code}`)), new Set(["oil-boiler-2 57", "boiler3 null"]));
  const devices = [{ id: "oil-boiler-3", menus: [{ id: "info" }], rows: [] }] as unknown as Parameters<typeof faultTarget>[1];
  assert.equal(faultTarget(faults.find((f) => f.device === "boiler3")!, devices, [])?.device, "oil-boiler-3");
});

test("the panel's overview: boilers and circuits in the order of the installation, those running counted", () => {
  const hass = cascade({
    "binary_sensor.b1_flame": ["manager_boiler1status_flame", "dm", "on"],
    "binary_sensor.b2_flame": ["manager_boiler2status_flame", "dm", "off"],
    "sensor.b2_load": ["manager_boiler2power_currentload", "dm", "33"], // the flame is off, whatever the load says
    "sensor.b5_load": ["boiler_operation_load", "b5", "40"],
    "sensor.b4_supply": ["manager_boiler4status_supplytemp", "dm", "50"],
    "sensor.outside": ["manager_outsidetemp", "dm", "7.5"],
    "sensor.flow": ["manager_decoupletemp", "dm", "59.6"],
    "sensor.load": ["manager_status_load", "dm", "54"],
    "sensor.dhw": ["manager_dhwtemp", "dm", "48"],
    "sensor.r4": ["room_roomtemp", "r4", "20"],
    "sensor.r2": ["room_roomtemp", "r2", "20"],
    "sensor.m2": ["module_supplyhctemp", "m2", "35"],
    "sensor.r1": ["room_roomtemp", "r1", "20"],
  }, { b5: "boiler5", r4: "room4", r2: "room2", m2: "module2", r1: "room1" });
  const glance = atAGlance(hass, overview(hass).units);
  assert.deepEqual(glance.boilers.map((b) => [b.unit.n, b.running]), [["1", true], ["2", false], ["4", null], ["5", true]]);
  assert.deepEqual(glance.circuits.map((u) => u.device_id), ["r1", "r2", "m2", "r4"]);
  assert.equal(glance.supply?.entity_id, "sensor.flow");
  assert.deepEqual([glance.outside?.entity_id, glance.dhw?.entity_id, glance.dhw_set], ["sensor.outside", "sensor.dhw", null]);
  assert.deepEqual(glance.rest.map((f) => f.slot), ["load"]);
});

test("the panel's overview of a single boiler: its flow temperature is the installation's", () => {
  const hass = hassWith({ "sensor.supply": ["gas_boiler_a_status_supplytemp", "dg", "61"] });
  const glance = atAGlance(hass, overview(hass).units);
  assert.equal(glance.supply?.entity_id, "sensor.supply");
  assert.deepEqual(glance.boilers.map((b) => b.running), [null]);
});

test("two installations: each has its own entities, and is named by its connection", () => {
  const hass = hassWith({
    "sensor.a_out": ["manager_outsidetemp", "a1", "7"],
    "sensor.b_out": ["manager_outsidetemp", "b1", "9"],
  });
  hass.devices = {
    a: { name: "ebusd", identifiers: [["weishaupt", "ENTRYA"]] },
    a1: { name: "System manager", identifiers: [["weishaupt", "ENTRYA_manager"]] },
    b: { name: "Weishaupt2MQTT", name_by_user: "Annex", identifiers: [["weishaupt", "ENTRYB"]] },
    b1: { name: "System manager", identifiers: [["weishaupt", "ENTRYB_manager"]] },
    c: { name: "Other", identifiers: [["other", "ENTRYC"]] },
  };
  assert.deepEqual(installationsOf(hass), [{ entry_id: "ENTRYB", name: "Annex" }, { entry_id: "ENTRYA", name: "ebusd" }]);
  assert.deepEqual([...entitiesOf(hass, "ENTRYB")], ["sensor.b_out"]);
  const outside = (entry: string) => overview(hass, entitiesOf(hass, entry)).units.map((u) => u.facts[0].entity_id);
  assert.deepEqual([outside("ENTRYA"), outside("ENTRYB"), outside("GONE")], [["sensor.a_out"], ["sensor.b_out"], []]);
});

test("the panel's overview: the flow of a single boiler stands in for one the system has no value for", () => {
  const flow = (system: string, boiler: string, more: Record<string, [string, string, string]> = {}) => {
    const hass = hassWith({
      "sensor.system": ["manager_decoupletemp", "dm", system], "sensor.b1": ["manager_boiler1status_supplytemp", "dm", boiler], ...more,
    });
    return atAGlance(hass, overview(hass).units).supply?.entity_id;
  };
  assert.equal(flow("50", "55"), "sensor.system");
  for (const none of ["unknown", "unavailable"]) assert.equal(flow(none, "55"), "sensor.b1");
  assert.equal(flow("unknown", "unknown"), "sensor.system"); // neither: a dash that opens the system's
  assert.equal(flow("unknown", "55", { "sensor.b2": ["manager_boiler2status_supplytemp", "dm", "60"] }), "sensor.system");
});

test("the outside temperature of a single oil boiler, passed over without a sensor or with a manager's", () => {
  const outside = (items: Parameters<typeof hassWith>[0]): string[] => overview(hassWith(items)).units
    .filter((u) => u.id === "system").flatMap((u) => u.facts.map((f) => f.entity_id));
  const own = (value: string, status: string): Parameters<typeof hassWith>[0] => ({
    "sensor.ob_out": ["oil_boiler_outsidetemp", "do", value], "sensor.ob_status": ["oil_boiler_status_outsidetemp", "do", status] });
  assert.deepEqual(outside(own("4.5", "4.0")), ["sensor.ob_out"]);
  assert.deepEqual(outside(own("unknown", "4.0")), ["sensor.ob_status"]);
  assert.deepEqual(outside(own("unknown", "unknown")), []); // no sensor fitted: no box with a dash
  assert.deepEqual(outside(own("unavailable", "unavailable")), ["sensor.ob_out"]); // ebusd does not answer
  assert.deepEqual(outside({ ...own("4.5", "4.0"), "sensor.out": ["manager_outsidetemp", "dm", "7.5"] }), ["sensor.out"]);
});

test("a WTC-A of software 02.16 is the first boiler", () => {
  assert.equal(boilerNumber("gas-boiler-a-early"), 1);
  assert.equal(boilerNumber("gas-boiler-a-2"), 2);
  assert.equal(boilerNumber("gas-boiler-a-late"), null);
  // the manager's fault bit of boiler 1 leads to its page
  const fault: Fault = { entity_id: "x", device_id: null, device: "boiler1", code: null, text: null };
  assert.equal(faultTarget(fault, [{ id: "gas-boiler-a-early", menus: [{ id: "info" }], rows: [] }], [])?.device, "gas-boiler-a-early");
});

test("a fault known only by the number sent as the phase is counted, once", () => {
  const F33 = { phase_number: 33, fault_code: "W33", fault: "W33 – Flue gas" };
  const told = (items: Parameters<typeof hassWith>[0], devices: Record<string, string> = {}) => {
    const { faults, faults_known } = overview(cascade(items, devices));
    assert.equal(faults_known, faults.length > 0);
    return faults.map((f) => [f.device, f.code, f.text]);
  };
  // a WTC-A alone: its status has no fault value of its own
  assert.deepEqual(told({ "sensor.ga": ["gas_boiler_a_status_operatingphase", "dg", "unknown", F33] }, { dg: "gas-boiler-a" }),
    [["gas-boiler-a", "W33", "W33 – Flue gas"]]);
  // a phase that is not in the list, without a fault
  assert.deepEqual(told({ "sensor.ga": ["gas_boiler_a_status_operatingphase", "dg", "unknown", { phase_number: 13 }] }), []);
  // the status broadcast of a single boiler, and its fault bit
  assert.deepEqual(told({ "sensor.k": ["system_kastatus_operatingphase", "ds", "unknown", F33],
    "binary_sensor.k": ["system_kastatus_error", "ds", "on"] }), [[null, "W33", "W33 – Flue gas"]]);
  // under a manager: the boiler's phase and bit, the phase and bit the manager repeats, the manager's own code
  const manager: Parameters<typeof hassWith>[0] = {
    "sensor.b2": ["manager_boiler2status_operatingphase", "dm", "unknown", F33],
    "binary_sensor.b2": ["manager_boiler2status_error", "dm", "on"],
    "sensor.m": ["manager_status_operatingphase", "dm", "unknown", F33],
    "binary_sensor.m": ["manager_status_error", "dm", "on"] };
  assert.deepEqual(told(manager), [["boiler2", "W33", "W33 – Flue gas"]]);
  assert.deepEqual(told({ "sensor.m": manager["sensor.m"], "binary_sensor.m": manager["binary_sensor.m"],
    "sensor.code": ["manager_errorstatus", "dm", "33", { fault_code: "W33", fault: "W33 – Flue gas" }] }),
  [["manager", "W33", "W33 – Flue gas"]]);
  // an oil boiler: its own fault code says it already
  assert.deepEqual(told({ "sensor.oil": ["oil_boiler_errorstatus", "do", "33"],
    "sensor.oil_phase": ["oil_boiler_status_operatingphase", "do", "unknown", F33] }, { do: "oil-boiler" }), [["oil-boiler", "33", null]]);
  // the manager's own code beside the boiler's phase, and a room unit's: the number of the boiler, whose line stays
  const code: Parameters<typeof hassWith>[0] = {
    "sensor.code": ["manager_errorstatus", "dm", "33", { fault_code: "W33", fault: "W33 – Flue gas" }] };
  assert.deepEqual(told({ ...manager, ...code }), [["boiler2", "W33", "W33 – Flue gas"]]);
  assert.deepEqual(told({ "sensor.ga": ["gas_boiler_a_status_operatingphase", "dg", "unknown", F33],
    "sensor.r1": ["room_errorstatus", "dr", "33"] }, { dg: "gas-boiler-a" }), [["gas-boiler-a", "W33", "W33 – Flue gas"]]);
  assert.deepEqual(told({ "sensor.oil": ["oil_boiler_errorstatus", "do", "33"], ...code }, { do: "oil-boiler" }),
    [["oil-boiler", "33", null]]);
  // another number is another fault, and a fault bit has no number to compare
  assert.deepEqual(told({ ...manager, "sensor.code": ["manager_errorstatus", "dm", "36"] }).map((f) => f.slice(0, 2)),
    [["boiler2", "W33"], ["manager", "36"]]);
  assert.deepEqual(told({ "binary_sensor.b2": manager["binary_sensor.b2"], ...code }).map((f) => f[0]), ["boiler2", "manager"]);
  // two boilers with the same fault are two faults
  assert.deepEqual(told({ "sensor.b1": ["manager_boiler1status_operatingphase", "dm", "unknown", F33],
    "sensor.b2": ["manager_boiler2status_operatingphase", "dm", "unknown", F33] }).map((f) => f[0]), ["boiler1", "boiler2"]);
});
