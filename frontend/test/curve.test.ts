import { test } from "node:test";
import assert from "node:assert/strict";

import {
  axisRooms, clip, crossesStep, flowAt, gap, jumpBand, MARKED, notEstablishedKey, roomsToDraw, segments, slopeFromChart,
  support, ticks,
} from "../src/curve.ts";
import { STRINGS } from "../src/format.ts";
import type { CurveFormula } from "../src/types.ts";

// the formula as definitions 3.0.1 give it (metadata `curve_formulas.wcm_curve_empirical_1`)
const F: CurveFormula = {
  id: "wcm_curve_empirical_1", c0_below: 0, c0_from: 6.99, a: 0.12704, b: -0.0015740, c: 0.0000105244,
  established: { slope: [19, 21], x: [-3.8, 18.8] },
  chart: { slope: [2.5, 22.5], x: [5, 55], flow_max: 90 },
  status: "accepted", evidence: ["heating-curve"],
  not_established: ["x_beyond_established", "slope_scaling", "jump_slope_9_5_to_10", "circuit_type", "changeover",
    "flow_max", "room_influence", "module_and_manager_curves", "mixing_ratio"],
  label: { en: "Heating curve", fr: "Courbe de chauffe", de: "Heizkennlinie", nl: "Stookcurve" },
};

const near = (actual: number, expected: number, within: number) =>
  assert.ok(Math.abs(actual - expected) <= within, `${actual} not within ${within} of ${expected}`);

test("the flow setpoints the room unit 3 published (slope 21) within 0.2 K", () => {
  // room setpoint, mixed outside temperature, flow setpoint published (record, "Steps that establish the structure")
  for (const [room, outside, flow] of [[14, 3.0, 46.6], [21, 10.0, 53.6], [14, 2.2, 48.2], [21, 9.2, 55.2],
    [14, 8.0, 35.9], [14, 8.3, 35.2]]) {
    near(flowAt(F, 21, room, outside), flow, 0.2);
  }
});

test("the vendor chart within its reading (±1 K), on both sides of slope 10", () => {
  near(flowAt(F, 10, 20, 0), 47.0, 1);
  near(flowAt(F, 10, 20, -35), 66.5, 1);
  near(flowAt(F, 5, 20, -10), 33.3, 1);
  near(flowAt(F, 15, 20, 10), 44.4, 1);
});

test("as the contract says: established within established.x, the chart up to chart.x, nothing beyond", () => {
  assert.equal(support(F, 20, 10, 50), "established");
  assert.equal(support(F, 20, -3.8, 20), "established");
  assert.equal(support(F, 20, 25, 70), "chart"); // beyond established.x
  assert.equal(support(F, 10, 30, 70), "chart");
  assert.equal(support(F, 20, 56, 80), null); // beyond the chart
  assert.equal(support(F, 30, 25, 80), null); // a slope outside the chart: within established.x only
  assert.equal(support(F, 20, 40, 90.5), null); // above the top of the chart
});

test("a slope the bus did not establish is never solid: the chart where it covers the slope and x, else assumed", () => {
  assert.equal(support(F, 10, 10, 45), "chart"); // within both ranges of the chart
  assert.equal(support(F, 10, 2, 30), "assumed"); // x under the chart's 5 K: neither source
  assert.equal(support(F, 30, 10, 60), "assumed"); // a slope outside the chart: its established x, carried over
  assert.equal(support(F, 18.5, 10, 50), "chart");
  assert.equal(support(F, 21.5, 10, 50), "chart");
  for (const slope of [2.5, 9.5, 10, 15, 22.5, 30]) {
    for (const part of segments(F, slope, 21)) assert.notEqual(part.support, "established", `slope ${slope}`);
  }
  const parts = segments(F, 10, 21);
  assert.deepEqual(parts.map((p) => p.support), ["assumed", "chart"]);
  assert.deepEqual(parts[1].points[0], parts[0].points[parts[0].points.length - 1]); // no hole between
});

test("the step between two drawn points is as weakly supported as its weaker end", () => {
  const parts = segments(F, 19, 21);
  assert.deepEqual(parts.map((p) => p.support), ["established", "chart"]);
  // the last established point lies within established.x, the first chart one beyond it
  const [established] = parts;
  for (const [outside] of established.points) assert.ok(21 - outside <= 18.8 + 1e-9);
});

test("a slope outside the slopes the bus established is from the chart as a whole", () => {
  assert.equal(slopeFromChart(F, 19), false);
  assert.equal(slopeFromChart(F, 21), false);
  assert.equal(slopeFromChart(F, 10), true);
  assert.equal(slopeFromChart(F, 30), true);
});

test("a curve in established and chart parts, joined, and cut at the top of the chart", () => {
  const parts = segments(F, 21, 21);
  assert.deepEqual(parts.map((p) => p.support), ["established", "chart"]);
  const [established, chart] = parts;
  near(established.points[0][0], 21 + 3.8, 1e-9); // starts at x = −3.8
  assert.deepEqual(chart.points[0], established.points[established.points.length - 1]); // no hole between
  for (const part of parts) for (const [, flow] of part.points) assert.ok(flow <= 90);
  const coldest = chart.points[chart.points.length - 1];
  assert.ok(coldest[0] > 21 - 55, "cut before the end of the chart's x range: the flow reaches 90 first");
});

test("never clamped at the flow minimum: the curve goes under 8 °C at a frost setpoint", () => {
  const [part] = segments(F, 19, 8);
  assert.ok(part.points[0][1] < 8, `${part.points[0][1]}`);
});

test("a slope outside the chart draws only the part within established.x, as assumed", () => {
  const parts = segments(F, 30, 21);
  assert.deepEqual(parts.map((p) => p.support), ["assumed"]);
  for (const [outside] of parts[0].points) assert.ok(21 - outside <= 18.8 + 1e-9);
});

test("a difference is shown over 0.5 K only", () => {
  assert.equal(gap(54.0, 53.6), null);
  assert.equal(gap(53.6, 53.1), null);
  near(gap(54.4, 53.6)!, 0.8, 1e-9);
  near(gap(52.0, 53.6)!, -1.6, 1e-9);
});

test("a change of slope across 10, and the axis ticks", () => {
  assert.equal(crossesStep(9.5, 10), true);
  assert.equal(crossesStep(19, 20), false);
  assert.deepEqual(ticks([12.3, 47.9], 10), { min: 10, max: 50, ticks: [10, 20, 30, 40, 50] });
});

test("the curves to draw: the normal, setback and frost setpoints read, else the one in force too, and those unread", () => {
  const named = ["slope", "room", "room_normal", "room_setback", "room_frost"];
  assert.deepEqual(roomsToDraw(named, { room: 21, room_normal: 21, room_setback: 14, room_frost: 8 }),
    { rooms: [["room_normal", 21], ["room_setback", 14], ["room_frost", 8]], unread: [] });
  assert.deepEqual(roomsToDraw(named, { room: 21, room_normal: null, room_setback: 14, room_frost: null }),
    { rooms: [["room_setback", 14]], unread: ["room_normal", "room_frost"] });
  assert.deepEqual(roomsToDraw(named, { room: 21, room_normal: null, room_setback: null, room_frost: null }),
    { rooms: [["room", 21]], unread: ["room_normal", "room_setback", "room_frost"] });
  // the frost setpoint alone does not hide the setpoint in force
  assert.deepEqual(roomsToDraw(named, { room: 21, room_normal: null, room_setback: null, room_frost: 8 }),
    { rooms: [["room", 21], ["room_frost", 8]], unread: ["room_normal", "room_setback"] });
  assert.deepEqual(roomsToDraw(["slope", "room"], { room: 8 }), { rooms: [["room", 8]], unread: [] });
  assert.deepEqual(roomsToDraw(named, { room: null, room_normal: null, room_setback: null, room_frost: null }),
    { rooms: [], unread: ["room_normal", "room_setback", "room_frost"] });
  // definitions without a frost input (before 3.0.1 none had a curve; a later one may leave it out)
  assert.deepEqual(roomsToDraw(["slope", "room", "room_normal", "room_setback"], { room: 21, room_normal: 21, room_setback: 14 }),
    { rooms: [["room_normal", 21], ["room_setback", 14]], unread: [] });
});

test("the frost curve: the same formula at the frost setpoint, the record's frost points within 0.2 K", () => {
  // fs1 (slope 19) and fs2 (slope 20) at frost setpoint 8 (record, pairs of fs1 and fs2)
  near(flowAt(F, 19, 8, 11.8), 5.2, 0.2);
  near(flowAt(F, 19, 8, 10.6), 8.5, 0.2);
  near(flowAt(F, 20, 8, 11.8), 5.0, 0.2);
  near(flowAt(F, 20, 8, 10.6), 8.1, 0.2);
  const parts = segments(F, 19, 8);
  assert.deepEqual(parts.map((p) => p.support), ["established", "chart"]);
  near(parts[0].points[0][0], 8 + 3.8, 1e-9); // from outside 11.8, where the bus read it
  near(parts[0].points[parts[0].points.length - 1][0], 8 - 18.8, 0.25); // established down to outside −10.8 (one step)
});

test("the axis is scaled on the curves other than frost, and the frost curve is cut at its edges", () => {
  const scaled = axisRooms(["room_normal", "room_setback", "room_frost"]);
  assert.equal(scaled("room_normal"), true);
  assert.equal(scaled("room_frost"), false);
  assert.equal(axisRooms(["room_frost"])("room_frost"), true); // alone, it is scaled on
  const [, chart] = segments(F, 19, 8);
  const coldest = chart.points[chart.points.length - 1][0];
  assert.ok(coldest < -40, `${coldest}`); // without the cut the frost curve runs to about −46 °C outside
  const cut = clip(chart, -35, 25)!;
  assert.ok(cut.points.every(([o]) => o >= -35 && o <= 25));
  assert.equal(cut.support, "chart");
  assert.equal(clip({ support: "chart", points: [[-40, 80], [-41, 81]] }, -35, 25), null);
});

test("the step of the chart between slopes 9.5 and 10: a band about 7 K high for a slope up to 10, none above", () => {
  for (const slope of [9.5, 10]) {
    const band = jumpBand(F, slope, 21)!;
    assert.ok(band.length > 10, `slope ${slope}`);
    for (const [, low, high] of band) near(high - low, 6.99, 1e-9);
    for (const [, , high] of band) assert.ok(high <= 90 + 1e-9);
    // the curve drawn lies on one edge of the band: under 10 the lower, from 10 the upper
    const [outside, low, high] = band[Math.floor(band.length / 2)];
    near(flowAt(F, slope, 21, outside), slope < 10 ? low : high, 1e-9);
  }
  assert.ok(jumpBand(F, 5, 14));
  assert.equal(jumpBand(F, 10.5, 21), null);
  assert.equal(jumpBand(F, 19, 21), null);
  // a release that establishes the step lists it no more: no band
  assert.equal(jumpBand({ ...F, not_established: ["slope_scaling"] }, 9.5, 21), null);
  assert.equal(jumpBand({ ...F, not_established: undefined }, 9.5, 21), null);
});

test("every id of not_established in definitions 3.0.1 has words, and an unknown one shows as it is", () => {
  const known = (key: string) => key in STRINGS.en;
  for (const id of F.not_established!) {
    const key = notEstablishedKey(id, known);
    assert.ok(key, id);
    for (const language of Object.keys(STRINGS)) assert.ok(STRINGS[language][key!], `${language} ${key}`);
  }
  assert.equal(notEstablishedKey("something_later", known), null);
  for (const id of MARKED) assert.ok(F.not_established!.includes(id), id);
});
