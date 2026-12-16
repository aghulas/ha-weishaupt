/** The heating curve of a room unit, from the formula the definitions give (custom_components/weishaupt/model.py,
 * `CurveFormula`): flow = room + c0 + slope · (a·x + b·x² + c·x³), x = room − outside (mixed outside temperature).
 * The formula is empirical: a part of it is established on the bus, a part rests on the vendor chart only, and
 * nothing is drawn beyond the chart. The curve is never clamped at the flow minimum: the published setpoint goes
 * under it. Pure: no DOM. */

import type { CurveFormula } from "./types.ts";

export type Support = "established" | "chart";

/** The flow setpoint the formula gives. */
export function flowAt(f: CurveFormula, slope: number, room: number, outside: number): number {
  const x = room - outside;
  const c0 = slope < 10 ? f.c0_below : f.c0_from;
  return room + c0 + slope * (f.a * x + f.b * x * x + f.c * x * x * x);
}

const within = (v: number, [low, high]: number[]): boolean => v >= low - 1e-9 && v <= high + 1e-9;

/** What supports a point of the curve, as the companion contract of the definitions says: within `established.x`
 * established; from there up to `chart.x` the vendor chart, when the slope is within `chart.slope`; nothing beyond
 * `chart.x`, nothing above `chart.flow_max` (null: not drawn). A slope outside `established.slope` is from the chart
 * as a whole: `slopeFromChart` says so. */
export function support(f: CurveFormula, slope: number, x: number, flow: number): Support | null {
  if (f.chart.flow_max != null && flow > f.chart.flow_max + 1e-9) return null;
  if (within(x, f.established.x)) return "established";
  if (within(slope, f.chart.slope) && within(x, f.chart.x)) return "chart";
  return null;
}

/** Whether the slope lies outside the slopes the bus established: the whole curve then rests on the chart. */
export function slopeFromChart(f: CurveFormula, slope: number): boolean {
  return !within(slope, f.established.slope);
}

export interface Segment {
  support: Support;
  points: [number, number][]; // [outside, flow], outside falling
}

/** The drawn parts of the curve for a room setpoint, sampled every `step` K of x over the ranges of the formula. */
export function segments(f: CurveFormula, slope: number, room: number, step = 0.25): Segment[] {
  const low = Math.min(f.established.x[0], f.chart.x[0]);
  const high = Math.max(f.established.x[1], f.chart.x[1]);
  const out: Segment[] = [];
  let previous: { x: number; flow: number; support: Support | null } | null = null;
  const n = Math.ceil((high - low) / step);
  for (let i = 0; i <= n; i++) {
    const x = Math.min(low + i * step, high);
    const flow = flowAt(f, slope, room, room - x);
    const here = { x, flow, support: support(f, slope, x, flow) };
    if (previous?.support && here.support) {
      // a step between two drawn points: established only when both ends are
      const kind: Support = previous.support === "established" && here.support === "established" ? "established" : "chart";
      const last = out[out.length - 1];
      const from: [number, number] = [room - previous.x, previous.flow];
      const to: [number, number] = [room - x, flow];
      if (last && last.support === kind && last.points[last.points.length - 1][0] === from[0]) last.points.push(to);
      else out.push({ support: kind, points: [from, to] });
    }
    previous = here;
  }
  return out;
}

/** The difference between what the formula gives and what the unit published, when it is over `limit` K. */
export function gap(computed: number, published: number, limit = 0.5): number | null {
  const d = computed - published;
  return Math.abs(d) > limit ? d : null;
}

/** Whether a change of slope crosses 10, where the vendor chart shows a step of about 7 K (`c0`). */
export function crossesStep(before: number, after: number): boolean {
  return (before < 10) !== (after < 10);
}

/** Round axis bounds and ticks over the values, in steps of `every`. */
export function ticks(values: number[], every: number): { min: number; max: number; ticks: number[] } {
  const min = Math.floor(Math.min(...values) / every) * every;
  let max = Math.ceil(Math.max(...values) / every) * every;
  if (max === min) max = min + every;
  const out = [];
  for (let v = min; v <= max + 1e-9; v += every) out.push(Math.round(v * 10) / 10);
  return { min, max, ticks: out };
}

/** The room setpoints to draw a curve for: the normal, setback and frost-protection setpoints the definitions name
 * and that are read, else (without a normal or setback setpoint) the setpoint in force too; and the named setpoints
 * not read yet, to say so. The frost curve follows the same formula: the record fits its points with the others. */
export function roomsToDraw(
  named: string[], read: Record<string, number | null>,
): { rooms: [string, number][]; unread: string[] } {
  const rooms: [string, number][] = [];
  const unread: string[] = [];
  for (const role of ["room_normal", "room_setback", "room_frost"]) {
    if (!named.includes(role)) continue;
    const value = read[role] ?? null;
    if (value === null) unread.push(role);
    else rooms.push([role, value]);
  }
  if (!rooms.some(([role]) => role !== "room_frost") && read.room != null) rooms.unshift(["room", read.room]);
  return { rooms, unread };
}

/** The outside temperatures to scale the chart on: those of the curves other than frost protection when there are
 * any (the frost curve reaches far colder outside temperatures before the top of the chart, and would squeeze the
 * curves read every day), else all. The frost curve is then cut at the edges of the axis. */
export function axisRooms(rooms: string[]): (role: string) => boolean {
  const others = rooms.some((role) => role !== "room_frost");
  return (role) => !others || role !== "room_frost";
}

/** The part of a segment within [min, max] of outside temperature; null when nothing is left. */
export function clip(s: Segment, min: number, max: number): Segment | null {
  const points = s.points.filter(([o]) => o >= min - 1e-9 && o <= max + 1e-9);
  return points.length > 1 ? { support: s.support, points } : null;
}
