// The flow chart of an installation: only states and registry display entries, as the card sees them.
import assert from "node:assert/strict";
import { test } from "node:test";
import { corrected, flowOf, isOn, valveOf } from "../src/flow.ts";
import type { Hass } from "../src/types.ts";

type Items = Record<string, [string, string, string, Record<string, unknown>?]>;

/** A Home Assistant with the given entities: entity id -> [translation key, defined device, state, attributes]. */
export function hassWith(items: Items): Hass {
  const states: Hass["states"] = {};
  const entities: NonNullable<Hass["entities"]> = {};
  const devices: NonNullable<Hass["devices"]> = { E: { name: "ebusd", identifiers: [["weishaupt", "E"]] } };
  for (const [id, [key, device, state, attributes]] of Object.entries(items)) {
    states[id] = { state, attributes: attributes ?? {} };
    entities[id] = { entity_id: id, platform: "weishaupt", translation_key: key, device_id: `d-${device}` };
    devices[`d-${device}`] = { name: device, identifiers: [["weishaupt", `E_${device}`]] };
  }
  return { language: "en", states, entities, devices, callWS: async () => undefined as never,
    connection: { subscribeMessage: async () => () => {} } };
}

/** Two boilers under a manager, a plate exchanger, the manager's own circuit, two modules, hot water by the cascade. */
export const CASCADE: Items = {
  "sensor.b1_phase": ["manager_boiler1status_operatingphase", "manager", "burner_in_operation"],
  "binary_sensor.b1_flame": ["manager_boiler1status_flame", "manager", "on"],
  "sensor.b1_load": ["manager_boiler1power_currentload", "manager", "62"],
  "sensor.b1_supply": ["boiler_supplytemp", "boiler1", "68"],
  "sensor.b1_return": ["boiler_returntemp", "boiler1", "52"],
  "sensor.b1_pump": ["boiler_operation_pumpspeed", "boiler1", "78"],
  "sensor.b1_separator": ["boiler_hydraulicseparatortemp", "boiler1", "unknown"],
  "binary_sensor.b2_flame": ["manager_boiler2status_flame", "manager", "off"],
  "sensor.b2_supply": ["boiler_supplytemp", "boiler2", "41"],
  "sensor.b2_return": ["boiler_returntemp", "boiler2", "39"],
  "binary_sensor.b2_pump": ["manager_boiler2status_pump", "manager", "off"],
  "sensor.b24": ["manager_plateexchangerprimarytemp", "manager", "66.5"],
  "sensor.b22": ["manager_decoupletemp", "manager", "61"],
  "sensor.outside": ["manager_outsidetemp", "manager", "-2"],
  "sensor.demand": ["manager_heatdemandtemp", "manager", "62"],
  "sensor.dhw": ["manager_dhwtemp", "manager", "47.5"],
  "sensor.dhw_set": ["manager_dhwsetvalue", "manager", "50"],
  "sensor.va_function": ["manager_outputvafunction", "manager", "dhwpump"],
  "binary_sensor.va": ["manager_outputvastate", "manager", "on"],
  "binary_sensor.mfa1": ["manager_outputmfa1state", "manager", "on"],
  "binary_sensor.c1_pump": ["manager_hcmode_pump", "manager", "on"],
  "sensor.c1_supply": ["manager_hcmode_supplyhctemp", "manager", "unknown"],
  "sensor.c1_set": ["manager_hcmode_supplyhcsettemp", "manager", "58"],
  "sensor.c1_room": ["manager_hcmode_roomtemp", "manager", "20"],
  "binary_sensor.c2_pump": ["module_hcmode_pump", "module2", "on"],
  "binary_sensor.c2_opening": ["module_mixeropening", "module2", "on"],
  "binary_sensor.c2_closing": ["module_mixerclosing", "module2", "off"],
  "sensor.c2_supply": ["module_supplyhctemp", "module2", "54.2"],
  "sensor.c2_set": ["module_supplyhcsettemp", "module2", "55"],
  "sensor.c2_room": ["module_hcmode_roomtemp", "module2", "20"],
  "binary_sensor.c3_pump": ["module_mixerpump", "module3", "off"],
  "sensor.c3_supply": ["module_supplyhctemp", "module3", "30"],
  "sensor.r1_room": ["room_roomtemp", "room1", "19.5"],
  "sensor.r2_room": ["room_roomtemp", "room2", "21"],
};

test("a cascade under a manager: boilers by place, the plate exchanger, three circuits, hot water by the cascade", () => {
  const flow = flowOf(hassWith(CASCADE));
  assert.deepEqual(flow.boilers.map((b) => [b.place, b.running, b.supply?.entity_id, b.ret?.entity_id, b.pump?.entity_id]), [
    [1, true, "sensor.b1_supply", "sensor.b1_return", "sensor.b1_pump"],
    [2, false, "sensor.b2_supply", "sensor.b2_return", "binary_sensor.b2_pump"],
  ]);
  assert.equal(flow.separation, "plate_exchanger");
  assert.equal(flow.primary?.entity_id, "sensor.b24");
  assert.equal(flow.secondary?.entity_id, "sensor.b22");
  assert.deepEqual(flow.circuits.map((c) => [c.n, c.by, c.mixed, c.pump?.entity_id, c.room?.entity_id]), [
    [1, "manager", false, "binary_sensor.c1_pump", "sensor.c1_room"], // no flow sensor: a direct circuit
    [2, "module", true, "binary_sensor.c2_pump", "sensor.c2_room"], // the room its room unit sends, not room unit 2's
    [3, "module", true, "binary_sensor.c3_pump", undefined],
  ]);
  assert.equal(flow.circuits[0].opening, null);
  assert.equal(valveOf(flow.circuits[1]), "opening");
  assert.equal(valveOf(flow.circuits[2]), null);
  assert.deepEqual([flow.water?.temp.entity_id, flow.water?.set?.entity_id, flow.water?.pump?.entity_id],
    ["sensor.dhw", "sensor.dhw_set", "binary_sensor.va"]);
  assert.equal(flow.outside?.entity_id, "sensor.outside");
  assert.equal(flow.demand?.entity_id, "sensor.demand");
  assert.equal(flow.away, false);
  // an output whose use the function setting alone tells is not drawn
  assert.deepEqual(flow.outputs.map((o) => [o.key, o.place]), [["mfa1", null]]); // listed, drawn only once placed
});

test("the separation: the pump control mode first, else the sensors that answer", () => {
  const sep = (changes: Items, without: string[] = []): string => {
    const items = { ...CASCADE, ...changes };
    for (const id of without) delete items[id];
    return flowOf(hassWith(items)).separation;
  };
  assert.equal(sep({ "sensor.p43": ["boiler_installerparameters8_pumpcontrolmode", "boiler1", "low_loss_header"] }), "low_loss_header");
  assert.equal(sep({ "sensor.p43": ["boiler_installerparameters8_pumpcontrolmode", "boiler1", "plate_heat_exchanger"] }, ["sensor.b24"]), "plate_exchanger");
  assert.equal(sep({ "sensor.b24": ["manager_plateexchangerprimarytemp", "manager", "unknown"] }), "low_loss_header");
  assert.equal(sep({}, ["sensor.b24", "sensor.b22"]), "none");
  // a boiler alone whose header sensor answers
  assert.equal(sep({ "sensor.b1_separator": ["boiler_hydraulicseparatortemp", "boiler1", "44"] }, ["sensor.b24", "sensor.b22"]), "low_loss_header");
  // the installation away: what was drawn stays
  assert.equal(sep({ "sensor.b24": ["manager_plateexchangerprimarytemp", "manager", "unavailable"],
    "sensor.b22": ["manager_decoupletemp", "manager", "unavailable"] }), "plate_exchanger");
});

test("a single WTC-A with a room unit: one boiler, one direct circuit by the room unit, hot water by the boiler", () => {
  const flow = flowOf(hassWith({
    "sensor.ga_phase": ["gas_boiler_a_status_operatingphase", "gas-boiler-a", "burner_in_operation"],
    "binary_sensor.ga_flame": ["gas_boiler_a_status_flame", "gas-boiler-a", "on"],
    "sensor.ga_load": ["gas_boiler_a_status_load", "gas-boiler-a", "44"],
    "sensor.ga_supply": ["gas_boiler_a_status_supplytemp", "gas-boiler-a", "56"],
    "binary_sensor.ga_pump": ["gas_boiler_a_status_pump", "gas-boiler-a", "on"],
    "sensor.ga_outside": ["gas_boiler_a_status_outsidetemp", "gas-boiler-a", "3"],
    "sensor.ga_dhw": ["gas_boiler_a_status_dhwtemp", "gas-boiler-a", "49"],
    "sensor.r1_room": ["room_roomtemp", "room1", "20"],
    "sensor.r1_set": ["room_supplyhcsettemp", "room1", "55"],
  }));
  assert.deepEqual(flow.boilers.map((b) => [b.place, b.running, b.ret, b.pump?.entity_id]), [[1, true, null, "binary_sensor.ga_pump"]]);
  assert.equal(flow.separation, "none");
  assert.deepEqual(flow.circuits.map((c) => [c.n, c.by, c.mixed, c.pump, c.supply_set?.entity_id, c.room?.entity_id]),
    [[1, "room", false, null, "sensor.r1_set", "sensor.r1_room"]]);
  assert.equal(flow.water?.temp.entity_id, "sensor.ga_dhw");
  assert.equal(flow.water?.pump, null);
  assert.equal(flow.demand, null);
});

test("no hot-water sensor: no tank; boilers without a manager: nothing downstream; nothing at all: empty", () => {
  const boilers = flowOf(hassWith({
    "sensor.b1_load": ["boiler_operation_load", "boiler1", "0"],
    "sensor.b5_load": ["boiler_operation_load", "boiler5", "30"],
    "sensor.dhw": ["manager_status_dhwtemp", "manager", "unknown"],
  }));
  assert.deepEqual(boilers.boilers.map((b) => [b.place, b.running]), [[1, false], [5, true]]);
  assert.equal(boilers.water, null);
  assert.deepEqual(boilers.circuits, []);
  const none = flowOf(hassWith({}));
  assert.deepEqual([none.boilers, none.circuits, none.water, none.separation], [[], [], null, "none"]);
});

test("one installation of two; every value unavailable: away", () => {
  const hass = hassWith(CASCADE);
  assert.deepEqual(flowOf(hass, new Set(["sensor.outside"])).boilers, []);
  for (const state of Object.values(hass.states)) state.state = "unavailable";
  const away = flowOf(hass);
  assert.equal(away.away, true);
  assert.equal(away.circuits.length, 3); // the drawing stays while the installation does not answer
  assert.equal(away.circuits[1].mixed, true);
  assert.notEqual(away.water, null);
});

test("on and off: a binary sensor, a speed, nothing known", () => {
  const fact = (state: string) => ({ slot: "", entity_id: "x", state: { state, attributes: {} } });
  assert.deepEqual(["on", "off", "78", "0", "unknown", "unavailable"].map((s) => isOn(fact(s))), [true, false, true, false, null, null]);
  assert.equal(isOn(null), null);
});

test("what the owner says corrects the drawing: separation, circuits, hot water, outputs", () => {
  const flow = flowOf(hassWith({
    ...CASCADE,
    "sensor.mfa1_function": ["manager_outputmfa1function", "manager", "feed_pump"],
    "binary_sensor.circ": ["manager_status_circpump", "manager", "off"],
  }));
  // the outputs the manager tells, none placed; the output that loads the tank is the tank's pump, not listed
  assert.deepEqual(flow.outputs.map((o) => [o.key, o.place, o.use?.state.state ?? null]),
    [["mfa1", null, "feed_pump"], ["circulation", null, null]]);
  const same = corrected(flow);
  assert.equal(same.separation, "plate_exchanger");
  assert.deepEqual(same.circuits.map((c) => c.n), [1, 2, 3]);
  assert.ok(same.outputs.every((o) => o.place === null));

  const fixed = corrected(flow, {
    separation: "low_loss_header",
    circuits: { 2: { name: " North wing ", emitter: "floor" }, 3: { hidden: true }, 9: { name: "none such" } },
    outputs: { mfa1: { name: "Desludging pump", place: "boilers_return" }, circulation: { place: "hot_water" } },
  });
  assert.equal(fixed.separation, "low_loss_header");
  assert.equal(fixed.primary, null); // a header has one sensor
  assert.equal(fixed.secondary?.entity_id, "sensor.b22");
  assert.deepEqual(fixed.circuits.map((c) => [c.n, c.name, c.emitter]), [[1, undefined, undefined], [2, "North wing", "floor"]]);
  assert.deepEqual(fixed.outputs.map((o) => [o.key, o.place, o.name]),
    [["mfa1", "boilers_return", "Desludging pump"], ["circulation", "hot_water", undefined]]);
  assert.equal(corrected(flow, { separation: "none" }).secondary, null);

  // no tank drawn: nothing circulates; what is not understood is passed over
  const dry = corrected(flow, { hot_water: { hidden: true }, outputs: { circulation: { place: "hot_water" } } });
  assert.equal(dry.water, null);
  assert.equal(dry.outputs.find((o) => o.key === "circulation")!.place, null);
  const odd = corrected(flow, { separation: "tank" as never, circuits: { 2: null, 1: { emitter: "stove" as never } },
    outputs: { mfa1: { place: "roof" as never } } });
  assert.equal(odd.separation, "plate_exchanger");
  assert.equal(odd.circuits[0].emitter, undefined);
  assert.equal(odd.outputs[0].place, null);
});
