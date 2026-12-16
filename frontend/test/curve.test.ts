import { test } from "node:test";
import assert from "node:assert/strict";

import {
  axisRooms, clip, crossesStep, flowAt, gap, roomsToDraw, segments, slopeFromChart, support, ticks,
} from "../src/curve.ts";
import type { CurveFormula } from "../src/types.ts";

// the formula as definitions 3.0.1 give it (metadata `curve_formulas.wcm_curve_empirical_1`)
const F: CurveFormula = {
  id: "wcm_curve_empirical_1", c0_below: 0, c0_from: 6.99, a: 0.12704, b: -0.0015740, c: 0.0000105244,
  established: { slope: [19, 21], x: [-3.8, 18.8] },
  chart: { slope: [2.5, 22.5], x: [5, 55], flow_max: 90 },
  status: "accepted", evidence: ["heating-curve"],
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
  assert.equal(support(F, 10, 2, 30), "established"); // within established.x, whatever the slope
  assert.equal(support(F, 20, 25, 70), "chart"); // beyond established.x
  assert.equal(support(F, 10, 30, 70), "chart");
  assert.equal(support(F, 20, 56, 80), null); // beyond the chart
  assert.equal(support(F, 30, 10, 60), "established"); // a slope outside the chart: its established part only
  assert.equal(support(F, 30, 25, 80), null);
  assert.equal(support(F, 20, 40, 90.5), null); // above the top of the chart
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

test("a slope outside the chart draws only its established part", () => {
  const parts = segments(F, 30, 21);
  assert.deepEqual(parts.map((p) => p.support), ["established"]);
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
