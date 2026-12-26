import { test } from "node:test";
import assert from "node:assert/strict";

import {
  buildPreset, channels, commonGaps, extentOf, gaps, historyPoints, keysForDevice, layout, loadChoice, loggerCsv, niceScale, onStretches,
  openingKeys, periodRange,
  placeOf, PRESETS, saveChoice, spliceTail, statisticPoints, stepPath, timeTicks, validChoice, valueAt, type Channel,
} from "../src/logger.ts";
import { chart, WIDTH, type ChartSeries } from "../src/logger-chart.ts";
import type { Device, Row, Tree } from "../src/types.ts";

/** A row of the tree as panel.py sends it, followed by an enabled sensor unless said otherwise. */
function row(key: string, unit: string | null, extra: Partial<Row> = {}): Row {
  const [, message, field] = key.split("/");
  return {
    key, message: key.split("/").slice(0, 2).join("/"), index: 0, menu: "process", kind: "live",
    label: { en: `${message} ${field}` }, description: null, unit, type: "SCH", values: null, range: null,
    writable: null, messages: [], read: true, passive: false, absent: null, edited_on: null,
    entity_id: `sensor.${key.replace(/\W/g, "_")}`,
    follow: { entity_id: `sensor.${key.replace(/\W/g, "_")}`, enabled: true, default: true, blocked: false },
    listened: true, ...extra,
  };
}

function device(id: string, type: string, rows: Row[]): Device {
  return { id, type, label: { en: id }, addresses: [], software: null, hardware: null, menus: [], rows, programs: [] };
}

const onoff = (key: string): Partial<Row> => {
  const id = `binary_sensor.${key.replace(/\W/g, "_")}`;
  return { type: "BI0", entity_id: id, follow: { entity_id: id, enabled: true, default: true, blocked: false } };
};

const gas = device("boiler1", "boiler", [
  row("bc1/Temperatures/supplytemp", "°C", { absent: -40 }),
  row("bc1/Temperatures/returntemp", "°C"),
  row("bc1/Temperatures/fluegastemp", "°C"),
  row("bc1/Temperatures/outsidetemp", "°C", {
    follow: { entity_id: "sensor.off", enabled: false, default: false, blocked: false }, entity_id: null,
  }),
  row("bc1/Operation/load", "%"),
  row("bc1/Operation/ionisation", "µA"),
  row("bc1/FanOperation/fanspeedactual", "1/s"),
  row("bc1/Mode/value", null, { values: { off: { en: "off" }, heat: { en: "heat" }, dhw: { en: "dhw" } } }),
]);
const oil = device("oil-boiler", "oil_boiler", [
  row("ob/SensorValues/supplytemp", "°C"),
  row("ob/SensorValues/waterpressure", "bar"),
  row("ob/SensorValues/combustionchamberpressure", "mbar"),
  row("ob/PumpLoad/value", "%"),
  row("ob/Load/value", "kW"),
  row("ob/Status/load", "%"),
  row("ob/Status/flame", null, onoff("ob/Status/flame")),
  row("ob/Status/operatingphase", null, { values: { standby: { en: "standby" }, burner: { en: "burner" } } }),
]);
const module2 = device("module2", "module", [
  row("em2/SupplyHCTemp/value", "°C"),
  row("em2/SupplyHCSetTemp/value", "°C"),
  row("em2/MixerPump/value", null, { values: { off: { en: "off" }, on: { en: "on" } } }),
]);
const manager = device("manager", "manager", [row("ka/OutsideTemp/value", "°C")]);
const tree = { devices: [gas, oil, module2, manager] } as unknown as Tree;
const of = (d: Device) => channels(d);

test("the channels of a device: enabled sensors with a number or an on/off state", () => {
  const found = channels(gas);
  // the disabled sensor has no history, a value list other than on/off is text
  assert.deepEqual(found.map((c) => c.key), [
    "bc1/Temperatures/supplytemp", "bc1/Temperatures/returntemp", "bc1/Temperatures/fluegastemp", "bc1/Operation/load",
    "bc1/Operation/ionisation", "bc1/FanOperation/fanspeedactual",
  ]);
  assert.equal(found[0].absent, -40);
  // a value list of off and on, and a binary sensor, are lanes
  assert.deepEqual(channels(module2).filter((c) => c.onoff).map((c) => c.key), ["em2/MixerPump/value"]);
  assert.deepEqual(channels(oil).filter((c) => c.onoff).map((c) => c.key), ["ob/Status/flame"]);
  // the unit Home Assistant gives the entity wins
  const states = { states: { "sensor.bc1_FanOperation_fanspeedactual": { state: "40", attributes: { unit_of_measurement: "rpm" } } } };
  assert.equal(channels(gas, states).find((c) => c.key.endsWith("fanspeedactual"))?.unit, "rpm");
});

test("a preset gives only the values this installation has, in the order of the vendor tool", () => {
  const [gasPreset, oilPreset, circuit] = PRESETS;
  assert.deepEqual(buildPreset(gasPreset, tree, "boiler1", of), [
    "bc1/Temperatures/supplytemp", "bc1/Temperatures/returntemp", "bc1/Temperatures/fluegastemp", "bc1/Operation/load",
    "bc1/Operation/ionisation", "bc1/FanOperation/fanspeedactual",
  ]);
  // the load in % first, the kW one only without it; the flame as an on/off state
  assert.deepEqual(buildPreset(oilPreset, tree, "oil-boiler", of), [
    "ob/SensorValues/supplytemp", "ob/SensorValues/waterpressure", "ob/SensorValues/combustionchamberpressure",
    "ob/PumpLoad/value", "ob/Status/load", "ob/Status/flame",
  ]);
  // a preset of another type of device gives nothing
  assert.deepEqual(buildPreset(gasPreset, tree, "oil-boiler", of), []);
  assert.deepEqual(buildPreset(oilPreset, tree, "boiler1", of), []);
  // the outside temperature of a heating module comes from the device that has one
  assert.deepEqual(buildPreset(circuit, tree, "module2", of), [
    "em2/SupplyHCTemp/value", "em2/SupplyHCSetTemp/value", "ka/OutsideTemp/value", "em2/MixerPump/value",
  ]);
  // but not on a device that has none of the circuit's own values
  assert.deepEqual(buildPreset(circuit, tree, "boiler1", of), []);
});

test("the heating circuit: offered on circuits only, the outside temperature from the manager before a boiler", () => {
  const circuit = PRESETS[2];
  const boiler = device("boiler2", "boiler", [row("bc2/OutsideTemp/value", "°C", { absent: -40 })]);
  const oilOutside = device("oil-boiler", "oil_boiler", [row("ob/OutsideTemp/value", "°C")]);
  const cascade = { devices: [boiler, oilOutside, module2, manager] } as unknown as Tree;
  // an outside temperature of its own makes neither a boiler nor the manager a heating circuit
  assert.deepEqual(buildPreset(circuit, cascade, "manager", of), []);
  assert.deepEqual(buildPreset(circuit, cascade, "oil-boiler", of), []);
  // the manager's outside temperature, though the boilers come first in the tree
  assert.deepEqual(buildPreset(circuit, cascade, "module2", of)[2], "ka/OutsideTemp/value");
  // without a manager, a boiler whose sensor reads "not fitted" is passed
  const noManager = { devices: [boiler, oilOutside, module2] } as unknown as Tree;
  const fitted = (c: Channel) => c.key !== "bc2/OutsideTemp/value";
  assert.deepEqual(buildPreset(circuit, noManager, "module2", of, fitted)[2], "ob/OutsideTemp/value");
});

test("axes: temperatures left, speeds and percentages right, each pressure unit its own band, states as lanes", () => {
  assert.deepEqual(placeOf({ unit: "°C", onoff: false }, true), { band: "main", side: "left" });
  assert.deepEqual(placeOf({ unit: "1/s", onoff: false }, true), { band: "main", side: "right" });
  assert.deepEqual(placeOf({ unit: "%", onoff: false }, false), { band: "main", side: "left" });
  assert.deepEqual(placeOf({ unit: "mbar", onoff: false }, true), { band: "pressure", unit: "mbar" });
  assert.deepEqual(placeOf({ unit: null, onoff: true }, true), { band: "lane" });
  const shown = layout([
    { key: "a", unit: "%", onoff: false }, { key: "b", unit: "bar", onoff: false },
    { key: "c", unit: "°C", onoff: false }, { key: "d", unit: "mbar", onoff: false }, { key: "e", unit: null, onoff: true },
  ]);
  assert.deepEqual(shown.places.a, { band: "main", side: "right" });
  assert.deepEqual(shown.pressures, ["bar", "mbar"]);
  assert.deepEqual(shown.places.e, { band: "lane" });
});

test("a readable scale", () => {
  assert.deepEqual(niceScale(-12, 87), { min: -20, max: 100, ticks: [-20, 0, 20, 40, 60, 80, 100] });
  assert.deepEqual(niceScale(1.42, 1.58).ticks, [1.4, 1.45, 1.5, 1.55, 1.6]);
  const flat = niceScale(50, 50);
  assert.ok(flat.min < 50 && flat.max > 50);
});

test("history: unavailable, unknown and a sensor not fitted are gaps, not zeros; on/off as 1 and 0", () => {
  const ch: Pick<Channel, "onoff" | "absent" | "absent_below"> = { onoff: false, absent: -40, absent_below: null };
  assert.deepEqual(historyPoints([
    { s: "50", lc: 100 }, { s: "unavailable", lu: 200 }, { s: "unknown", lu: 250 }, { s: "52.5", lu: 300 },
    { s: "-40", lu: 400 }, { s: "51", lu: 500 },
  ], ch), [[100, 50], [200, null], [300, 52.5], [400, null], [500, 51]]);
  assert.deepEqual(historyPoints([{ s: "off", lc: 0 }, { s: "on", lu: 10 }, { s: "unavailable", lu: 20 }],
    { onoff: true, absent: null, absent_below: null }), [[0, 0], [10, 1], [20, null]]);
  // a room unit's value under its threshold is no sensor
  assert.deepEqual(historyPoints([{ s: "-99", lc: 0 }], { onoff: false, absent: null, absent_below: -50 }), [[0, null]]);
});

test("statistics: an hourly mean from each hour's start, a missing hour is a gap, milliseconds or ISO dates", () => {
  const ch = { absent: null, absent_below: null };
  assert.deepEqual(statisticPoints([
    { start: 3600_000, mean: 40 }, { start: 7200_000, mean: 42 }, { start: 14400_000, mean: 45 },
  ], ch), [[3600, 40], [7200, 42], [10800, null], [14400, 45], [18000, null]]);
  assert.deepEqual(statisticPoints([{ start: "1970-01-01T01:00:00Z", mean: 1 }], ch), [[3600, 1], [7200, null]]);
  assert.deepEqual(statisticPoints(undefined, ch), []);
  assert.deepEqual(statisticPoints([{ start: 0, mean: 60.49166666666667 }], ch)[0], [0, 60.492]);
});

test("the history takes over where the hourly statistics end (the hour under way)", () => {
  const stats: [number, number | null][] = [[0, 40], [3600, 42], [7200, null]];
  assert.deepEqual(spliceTail(stats, [[7000, 43], [7500, 44], [7800, null]], 7200),
    [[0, 40], [3600, 42], [7200, 43], [7500, 44], [7800, null]]);
  assert.deepEqual(spliceTail(stats, [], 7200), stats);
});

test("the value in effect at a time holds until the next point; null in a gap and before the first", () => {
  const points: [number, number | null][] = [[100, 1], [200, null], [300, 3]];
  assert.equal(valueAt(points, 50), null);
  assert.equal(valueAt(points, 100), 1);
  assert.equal(valueAt(points, 199), 1);
  assert.equal(valueAt(points, 250), null);
  assert.equal(valueAt(points, 1000), 3);
});

test("the gaps of a period: before the first point, and each stretch of unavailable data", () => {
  assert.deepEqual(gaps([[100, 1], [200, null], [300, 3]], 0, 400), [[0, 100], [200, 300]]);
  assert.deepEqual(gaps([[-50, 1]], 0, 400), []);
  assert.deepEqual(gaps([], 0, 400), [[0, 400]]);
  assert.deepEqual(gaps([[-50, 1], [350, null]], 0, 400), [[350, 400]]);
  assert.deepEqual(onStretches([[-10, 1], [100, 0], [200, 1], [300, null]], 0, 400), [[0, 100], [200, 300]]);
});

test("a step line broken at a gap, and a long series thinned to its columns", () => {
  const y = (v: number) => 100 - v;
  assert.equal(stepPath([[-10, 10], [50, 20], [60, null], [80, 30]], 0, 100, 100, y), "M0,90H50V80H60M80,70H100");
  // thousands of points in a narrow box: at most four per column, the extremes kept
  const many: [number, number][] = Array.from({ length: 10_000 }, (_, i) => [i, i % 100 === 50 ? 99 : 1]);
  const path = stepPath(many, 0, 10_000, 100, y);
  assert.ok(path.split(/[HV]/).length < 100 * 4 * 2 + 4, `${path.length}`);
  assert.ok(path.includes("V1"), "the peaks stay");
});

test("time ticks on round local times", () => {
  assert.deepEqual(timeTicks(0, 3600, 8).ticks, [0, 600, 1200, 1800, 2400, 3000, 3600]);
  // a day of a local time one hour ahead of UTC: ticks at local midnight, 03:00, …
  const { ticks, step } = timeTicks(0, 86400, 8, 3600);
  assert.equal(step, 10800);
  assert.equal((ticks[0] + 3600) % 10800, 0);
});

test("periods: the last hours, or a custom one that ends after it starts", () => {
  assert.deepEqual(periodRange("6h", 100_000), [100_000 - 21600, 100_000]);
  assert.deepEqual(periodRange("custom", 100_000, 10, 20), [10, 20]);
  assert.deepEqual(periodRange("custom", 100_000, 10, 200_000), [10, 100_000]);
  assert.equal(periodRange("custom", 100_000, 20, 10), null);
  assert.equal(periodRange("custom", 100_000), null);
  assert.equal(periodRange("custom", 100_000, 150_000, 200_000), null); // a start in the future
});

test("the choice is kept per installation and checked against the tree on load", () => {
  const store = new Map<string, string>();
  const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
  saveChoice(storage, "entry1", {
    device: "oil-boiler", keys: ["ob/PumpLoad/value", "gone/Message/field"], hidden: ["ob/PumpLoad/value"], period: "7d",
  });
  const loaded = loadChoice(storage, "entry1");
  assert.equal(loaded?.period, "7d");
  assert.equal(loadChoice(storage, "entry2"), undefined);
  const valid = validChoice(loaded, tree, of);
  assert.deepEqual(valid.keys, ["ob/PumpLoad/value"]); // the value no longer there is dropped
  assert.deepEqual(valid.hidden, ["ob/PumpLoad/value"]);
  // a device no longer there: the first that has values, nothing chosen
  assert.deepEqual(validChoice({ ...loaded!, device: "boiler9" }, tree, of).keys, []);
  assert.equal(validChoice({ ...loaded!, device: "boiler9" }, tree, of).device, "boiler1");
  store.set("weishaupt-logger:entry3", "{not json");
  assert.equal(loadChoice(storage, "entry3"), undefined);
});

test("CSV: one row per time, the value in effect, the unit in the header, the language's separator", () => {
  const series = [
    { label: "Flow temperature", unit: "°C", onoff: false, hourly: false, points: [[0, 50], [600, 51.5], [900, null]] as [number, number | null][] },
    { label: "Flame", unit: null, onoff: true, hourly: false, points: [[-100, 0], [300, 1]] as [number, number | null][] },
    { label: "Load; burner", unit: "%", onoff: false, hourly: true, points: [[0, 20]] as [number, number | null][] },
  ];
  const stamp = (s: number) => `t${s}`;
  assert.equal(loggerCsv(series, 0, 1200, "en", stamp),
    "\ufeffTime,Flow temperature (°C),Flame (on = 1),\"Load; burner (%, hourly mean)\"\r\n"
    + "t0,50,0,20\r\nt300,50,1,20\r\nt600,51.5,1,20\r\nt900,,1,20\r\n");
  // semicolons in French, a cell holding one quoted; points outside the period left out
  assert.equal(loggerCsv(series, 0, 400, "fr", stamp),
    "\ufeffHeure;Flow temperature (°C);Flame (marche = 1);\"Load; burner (%, moyenne horaire)\"\r\n"
    + "t0;50;0;20\r\nt300;50;1;20\r\n");
});

test("the extent of a series over a period, and the gaps all series of a band share", () => {
  assert.deepEqual(extentOf([[-10, 5], [10, 8], [20, null], [30, 2], [200, 99]], 0, 100), [2, 8]);
  assert.equal(extentOf([[10, null]], 0, 100), null);
  assert.deepEqual(commonGaps([[[0, 50], [80, 100]], [[20, 90]]]), [[20, 50], [80, 90]]);
  assert.deepEqual(commonGaps([[[0, 50]], []]), []);
  assert.deepEqual(commonGaps([]), []);
});

test("time ticks stay on local midnight across a change of the clocks", () => {
  // Europe/Paris, 23 to 28 October 2026: UTC+2, then UTC+1 from the 25th at 01:00 UTC
  const change = Date.UTC(2026, 9, 25, 1) / 1000;
  const offset = (t: number): number => (t < change ? 7200 : 3600);
  const { ticks, step } = timeTicks(Date.UTC(2026, 9, 22, 12) / 1000, Date.UTC(2026, 9, 28, 12) / 1000, 8, offset);
  assert.equal(step, 86400);
  assert.deepEqual(ticks.map((t) => new Date((t + offset(t)) * 1000).toISOString().slice(5, 16)),
    ["10-23T00:00", "10-24T00:00", "10-25T00:00", "10-26T00:00", "10-27T00:00", "10-28T00:00"]);
  // and in spring: 29 March 2026, UTC+1 then UTC+2
  const spring = Date.UTC(2026, 2, 29, 1) / 1000;
  const ahead = (t: number): number => (t < spring ? 3600 : 7200);
  assert.deepEqual(timeTicks(Date.UTC(2026, 2, 27, 12) / 1000, Date.UTC(2026, 3, 1, 12) / 1000, 8, ahead).ticks
    .map((t) => (t + ahead(t)) % 43200), timeTicks(Date.UTC(2026, 2, 27, 12) / 1000, Date.UTC(2026, 3, 1, 12) / 1000, 8, ahead).ticks.map(() => 0));
});

test("the units of the right axis end at the edge of the drawing: several are longer than its margin", () => {
  const series = (key: string, unit: string): ChartSeries =>
    ({ key, name: key, unit, onoff: false, color: "#000", points: [[0, 1], [100, 2]] });
  const drawn = chart({
    shown: [series("a", "°C"), series("b", "%"), series("c", "µA"), series("d", "1/s")], start: 0, end: 100, offset: () => 0,
    tickText: () => "", valueText: String, gapText: "", onText: "",
  });
  const flat = (part: unknown): string => {
    const t = part as { strings?: string[]; values?: unknown[] };
    if (Array.isArray(part)) return part.map(flat).join("");
    return t?.strings ? t.strings.map((s, i) => s + (i < t.values!.length ? flat(t.values![i]) : "")).join("") : String(part ?? "");
  };
  const units = [...flat(drawn.body).matchAll(/<text class="unit" x=(\d+) y=\d+ text-anchor="(\w+)">([^<]*)</g)];
  assert.deepEqual(units.map((m) => [m[3], m[2]]), [["°C", "end"], ["%, µA, 1/s", "end"]]);
  assert.ok(Number(units[1][1]) <= WIDTH);
});

test("the logger opens on the device's preset; another device brings its own, a choice composed by hand stays", () => {
  const room = device("room9", "room", [row("fs9/RoomTemp/value", "°C"), row("fs9/Hours/value", "h")]);
  const all: Tree = { ...tree, devices: [...tree.devices, room] };
  const opening = openingKeys(all, "boiler1", of);
  assert.deepEqual(opening, buildPreset(PRESETS[0], all, "boiler1", of));
  assert.ok(opening.length > 3);
  assert.deepEqual(openingKeys(all, "room9", of), ["fs9/RoomTemp/value"]); // no preset: its temperatures
  assert.deepEqual(openingKeys(all, "room9", of, () => false), []); // nothing read: nothing drawn
  const choice = { device: "boiler1", keys: opening, hidden: [], period: "24h" as const };
  assert.deepEqual(keysForDevice(choice, all, "room9", of), ["fs9/RoomTemp/value"]);
  assert.deepEqual(keysForDevice({ ...choice, keys: [] }, all, "room9", of), ["fs9/RoomTemp/value"]);
  assert.deepEqual(keysForDevice({ ...choice, keys: ["ka/OutsideTemp/value"] }, all, "room9", of), ["ka/OutsideTemp/value"]);
});
