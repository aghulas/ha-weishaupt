// The data logger tab: values of one device against time, from Home Assistant's history and long-term statistics.
// Nothing is asked from the bus. Pure functions only (no Lit, no DOM), so that `node --test` runs them as they are.

import { csvText, label, t } from "./format.ts";
import type { HistoryState } from "./sparkline.ts";
import type { Device, Hass, Labels, Row, Tree } from "./types.ts";

// ---- channels: the rows of a device that have a history -------------------------------------------------------------

/** A value the logger can plot: a followed row whose entity is enabled, so that the recorder keeps its states. */
export interface Channel {
  key: string; // the row's key, `<circuit>/<message>/<field>`: unique across devices
  device: string;
  entity_id: string;
  label: Labels;
  unit: string | null;
  onoff: boolean; // drawn as a lane under the plot
  absent: number | null; // the value of a sensor that is not fitted: no data, not a point
  absent_below: number | null;
}

/** The entity of a row whose states the recorder keeps: its follow sensor when enabled and not blocked, else the
 * enabled entity it links to; null when it has none. */
function entityOf(row: Row): string | null {
  if (row.follow) return row.follow.enabled && !row.follow.blocked ? row.follow.entity_id : null;
  return row.entity_id;
}

/** Whether a row holds an on/off state: a binary sensor or a switch, or a value list of exactly off and on. */
function isOnOff(row: Row, entityId: string): boolean {
  const domain = entityId.split(".")[0];
  if (domain === "binary_sensor" || domain === "switch") return true;
  const names = Object.keys(row.values ?? {}).sort();
  return names.length === 2 && names[0] === "off" && names[1] === "on";
}

/** The channels of a device: rows with a number (no value list) or an on/off state and an entity with a history. A
 * unit Home Assistant gives the entity wins over the definitions' (it is what the history holds). */
export function channels(device: Device, hass?: Pick<Hass, "states">): Channel[] {
  const out: Channel[] = [];
  const seen = new Set<string>();
  for (const row of device.rows) {
    const id = entityOf(row);
    if (!id || seen.has(id)) continue;
    const onoff = isOnOff(row, id);
    if (!onoff && row.values) continue; // a value list other than on/off: text, not a curve
    if (!onoff && row.type.startsWith("HEX")) continue;
    seen.add(id);
    const unit = hass?.states[id]?.attributes.unit_of_measurement;
    out.push({
      key: row.key, device: device.id, entity_id: id, label: row.label,
      unit: onoff ? null : typeof unit === "string" && unit ? unit : row.unit,
      onoff, absent: row.absent, absent_below: row.absent_below ?? null,
    });
  }
  return out;
}

// ---- presets: the channel groups of the vendor tool, from what this installation has --------------------------------

/** A value of a preset: `<message>/<field>` alternatives, the first found wins; `elsewhere` also looks on the other
 * devices (the outside temperature of a heating circuit comes from the system manager or a room unit). */
interface Choice {
  any: string[];
  elsewhere?: boolean;
  onoff?: boolean; // only as an on/off state
}

export interface Preset {
  id: string; // i18n key `preset_<id>`
  types: string[] | null; // the device types it is offered for, null for any that has its values
  picks: Choice[];
}

const one = (...any: string[]): Choice => ({ any });

export const PRESETS: Preset[] = [
  {
    // the graph window of the gas automat WTC-GB: temperatures, burner, pump, fan
    id: "gas_boiler",
    types: ["boiler"],
    picks: [
      one("Temperatures/supplytemp"), one("Temperatures/returntemp"), one("Temperatures/fluegastemp"),
      one("Temperatures/outsidetemp"), one("Operation/load"), one("Operation/ionisation"), one("Operation/pumpspeed"),
      one("FanOperation/fanspeedset"), one("FanOperation/fanspeedactual"),
    ],
  },
  {
    // the oil automat WTC-OB: its sensor block, the pump rating, the load in % (else in kW), flame and states
    id: "oil_boiler",
    types: ["oil_boiler"],
    picks: [
      one("SensorValues/supplytemp"), one("SensorValues/returntemp"), one("SensorValues/fluegastemp"),
      one("SensorValues/combustionairtemp"), one("SensorValues/waterpressure"),
      one("SensorValues/combustionchamberpressure"), one("PumpLoad/value"), one("Status/load", "Load/value"),
      ...["flame", "solenoidvalve1", "solenoidvalve2", "cutoff", "heatingrelease", "diverterheating", "diverterdhw"]
        .map((field) => ({ any: [`Status/${field}`], onoff: true })),
      { any: ["PumpStatus/value"], onoff: true },
    ],
  },
  {
    // a heating circuit (heating module or room unit): flow, its setpoint, outside, the circuit's pump
    id: "heating_circuit",
    types: null,
    picks: [
      one("SupplyHCTemp/value"), one("SupplyHCSetTemp/value"),
      { any: ["OutsideTemp/value"], elsewhere: true },
      { any: ["MixerPump/value"], onoff: true },
    ],
  },
];

/** `<message>/<field>` of a row key, the circuit left out (the same value on boiler 1 or 4). */
const shortKey = (key: string): string => key.split("/").slice(1).join("/");

/** The order in which other devices are searched for a value a device lacks: the system manager and the system
 * first (their outside sensor is the one the circuits use; a boiler's is often not fitted), then room units. */
const ELSEWHERE = ["manager", "system", "room"];

/** The keys a preset gives on a device, in its order: only the values this installation has and keeps a history of.
 * Empty when the preset does not apply: the device must have one of the preset's own values (a value it may take
 * from another device does not count). Elsewhere, a candidate `usable` refuses (a sensor not fitted) is passed. */
export function buildPreset(
  preset: Preset, tree: Tree, deviceId: string, of: (device: Device) => Channel[],
  usable: (channel: Channel) => boolean = () => true,
): string[] {
  const device = tree.devices.find((d) => d.id === deviceId);
  if (!device || (preset.types && !preset.types.includes(device.type))) return [];
  const own = of(device);
  const keys: string[] = [];
  let found = 0;
  for (const pick of preset.picks) {
    const fits = (c: Channel) => pick.any.includes(shortKey(c.key)) && (!pick.onoff || c.onoff);
    let hit = pick.any.map((k) => own.find((c) => fits(c) && shortKey(c.key) === k)).find(Boolean);
    if (hit && !pick.elsewhere) found += 1;
    else if (!hit && pick.elsewhere) {
      const rank = (d: Device) => (ELSEWHERE.indexOf(d.type) + ELSEWHERE.length + 1) % (ELSEWHERE.length + 1);
      const others = tree.devices.filter((d) => d.id !== deviceId).sort((a, b) => rank(a) - rank(b));
      for (const other of others) {
        hit = of(other).find((c) => fits(c) && usable(c));
        if (hit) break;
      }
    }
    if (hit && !keys.includes(hit.key)) keys.push(hit.key);
  }
  return found ? keys : [];
}

/** How many values are drawn at first for a device no preset applies to. */
const OPENING = 4;

/** What the logger draws of a device before anything is chosen: its first preset, else its first temperatures, else
 * its first numbers; only values that are read. */
export function openingKeys(
  tree: Tree, deviceId: string, of: (device: Device) => Channel[], usable: (channel: Channel) => boolean = () => true,
): string[] {
  for (const preset of PRESETS) {
    const keys = buildPreset(preset, tree, deviceId, of, usable);
    if (keys.length) return keys;
  }
  const device = tree.devices.find((d) => d.id === deviceId);
  const numbers = (device ? of(device) : []).filter((c) => !c.onoff && usable(c));
  const temperatures = numbers.filter((c) => TEMPERATURE.has(c.unit ?? ""));
  return (temperatures.length ? temperatures : numbers).slice(0, OPENING).map((c) => c.key);
}

/** The values for another device: its own opening ones, unless the user has composed a choice, which is kept. */
export function keysForDevice(
  choice: LoggerChoice, tree: Tree, deviceId: string, of: (device: Device) => Channel[],
  usable: (channel: Channel) => boolean = () => true,
): string[] {
  const opening = openingKeys(tree, choice.device, of, usable);
  const composed = choice.keys.length > 0 && !sameKeys(choice.keys, opening);
  return composed ? choice.keys : openingKeys(tree, deviceId, of, usable);
}

export const sameKeys = (a: string[], b: string[]): boolean => a.length === b.length && a.every((k) => b.includes(k));

// ---- axes ---------------------------------------------------------------------------------------------------------

const TEMPERATURE = new Set(["°C", "°F", "K"]);
const PRESSURE = new Set(["bar", "mbar", "Pa", "hPa", "kPa", "psi"]);

/** Where a series is drawn: temperatures on the left axis of the plot; speeds, percentages and any other number on
 * its right axis (on the left when no temperature is shown); each pressure unit in a band of its own under the plot,
 * with its own scale (a system pressure in bar and a combustion-chamber pressure in mbar share none); on/off states
 * as lanes at the bottom. */
export type Place =
  | { band: "main"; side: "left" | "right" }
  | { band: "pressure"; unit: string }
  | { band: "lane" };

export function placeOf(channel: Pick<Channel, "unit" | "onoff">, temperatures: boolean): Place {
  if (channel.onoff) return { band: "lane" };
  const unit = channel.unit ?? "";
  if (PRESSURE.has(unit)) return { band: "pressure", unit };
  if (TEMPERATURE.has(unit)) return { band: "main", side: "left" };
  return { band: "main", side: temperatures ? "right" : "left" };
}

/** The places of the series shown, and the pressure bands in the order of their first series. */
export function layout(shown: Pick<Channel, "key" | "unit" | "onoff">[]): {
  places: Record<string, Place>;
  pressures: string[];
} {
  const temperatures = shown.some((c) => !c.onoff && TEMPERATURE.has(c.unit ?? ""));
  const places: Record<string, Place> = {};
  const pressures: string[] = [];
  for (const channel of shown) {
    const place = placeOf(channel, temperatures);
    places[channel.key] = place;
    if (place.band === "pressure" && !pressures.includes(place.unit)) pressures.push(place.unit);
  }
  return { places, pressures };
}

/** A readable scale over [min, max]: round bounds and about `count` ticks of 1, 2, 2.5 or 5 times a power of ten. */
export function niceScale(min: number, max: number, count = 5): { min: number; max: number; ticks: number[] } {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return { min: 0, max: 1, ticks: [0, 1] };
  if (max < min) [min, max] = [max, min];
  if (max === min) {
    const pad = Math.abs(min) > 1 ? Math.abs(min) * 0.1 : 1;
    min -= pad;
    max += pad;
  }
  const raw = (max - min) / Math.max(1, count);
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? 10 * power;
  const low = Math.floor(min / step) * step;
  const high = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = low; v <= high + step / 1e6; v += step) ticks.push(Number(v.toFixed(10)));
  return { min: low, max: high, ticks };
}

// ---- points, gaps, value at a time ---------------------------------------------------------------------------------

/** A point in time (seconds) and the value from then on; null from then on is a gap (unavailable, unknown, a sensor
 * not fitted, no statistics for that hour). */
export type Point = [number, number | null];

/** Whether a number is the value a device sends for a sensor that is not fitted. */
function isAbsent(value: number, channel: Pick<Channel, "absent" | "absent_below">): boolean {
  if (channel.absent !== null && Math.abs(value - channel.absent) < 0.05) return true;
  return channel.absent_below !== null && value < channel.absent_below;
}

/** The points of a history answer (minimal_response): numbers, or 1 and 0 for on and off; anything else is a gap. */
export function historyPoints(
  states: HistoryState[] | undefined, channel: Pick<Channel, "onoff" | "absent" | "absent_below">,
): Point[] {
  const out: Point[] = [];
  for (const state of states ?? []) {
    const when = state.lu ?? state.lc;
    if (when === undefined) continue;
    let value: number | null = null;
    if (channel.onoff) value = state.s === "on" ? 1 : state.s === "off" ? 0 : null;
    else if (state.s !== "") {
      const n = Number(state.s);
      value = Number.isFinite(n) && !isAbsent(n, channel) ? n : null;
    }
    out.push([when, value]);
  }
  return tidy(out);
}

/** A row of recorder/statistics_during_period: `start` in milliseconds (an ISO date from older versions). */
export interface StatisticRow {
  start: number | string;
  mean?: number | null;
  state?: number | null;
}

/** The points of hourly statistics: each hour's mean (to three decimals) from its start; a missing hour is a gap. */
export function statisticPoints(
  rows: StatisticRow[] | undefined, channel: Pick<Channel, "absent" | "absent_below">, period = 3600,
): Point[] {
  const out: Point[] = [];
  let last: number | undefined;
  for (const row of rows ?? []) {
    const when = (typeof row.start === "number" ? row.start : Date.parse(row.start)) / 1000;
    if (!Number.isFinite(when)) continue;
    if (last !== undefined && when - last > period * 1.5) out.push([last + period, null]);
    const mean = row.mean ?? row.state ?? null;
    const kept = mean === null || !Number.isFinite(mean) || isAbsent(mean, channel) ? null : Math.round(mean * 1000) / 1000;
    out.push([when, kept]);
    last = when;
  }
  if (last !== undefined) out.push([last + period, null]); // an hour holds until its end, not beyond
  return tidy(out);
}

/** Hourly statistics exist only for hours that are over: from the end of the last one, the history's points take
 * over (the value in effect then, and each change after it). Without them the series keeps its gap. */
export function spliceTail(points: Point[], tail: Point[], from: number): Point[] {
  if (!tail.length) return points;
  const head = points.filter(([when]) => when < from);
  const at = valueAt(tail, from);
  return tidy([...head, ...(at === null && !tail.some(([w]) => w <= from) ? [] : [[from, at] as Point]),
    ...tail.filter(([when]) => when > from)]);
}

/** Oldest first, one point per time (the last wins), no repeated gap. */
function tidy(points: Point[]): Point[] {
  const sorted = points.map((p, i) => [p, i] as const).sort((a, b) => a[0][0] - b[0][0] || a[1] - b[1]);
  const out: Point[] = [];
  for (const [point] of sorted) {
    if (out.length && out[out.length - 1][0] === point[0]) out[out.length - 1] = point;
    else if (out.length && point[1] === null && out[out.length - 1][1] === null) continue;
    else out.push(point);
  }
  return out;
}

/** The value in effect at `t`: that of the last point at or before it (a state holds until the next one); null in a
 * gap or before the first point. */
export function valueAt(points: Point[], t: number): number | null {
  let low = 0;
  let high = points.length - 1;
  let found = -1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    if (points[mid][0] <= t) {
      found = mid;
      low = mid + 1;
    } else high = mid - 1;
  }
  return found < 0 ? null : points[found][1];
}

/** The stretches of [start, end] without data: before the first point, and from each gap to the next value. */
export function gaps(points: Point[], start: number, end: number): [number, number][] {
  const out: [number, number][] = [];
  let from: number | null = start;
  for (const [when, value] of points) {
    if (when >= end) break;
    if (value === null) {
      if (from === null) from = Math.max(when, start);
    } else if (from !== null) {
      if (when > from) out.push([from, when]);
      from = null;
    }
  }
  if (from !== null && end > from) out.push([from, end]);
  return out;
}

/** The stretches of [start, end] an on/off series is on. */
export function onStretches(points: Point[], start: number, end: number): [number, number][] {
  const out: [number, number][] = [];
  let from: number | null = null;
  for (const [when, value] of points) {
    const at = Math.min(Math.max(when, start), end);
    if (value === 1 && from === null) from = at;
    else if (value !== 1 && from !== null) {
      if (at > from) out.push([from, at]);
      from = null;
    }
  }
  if (from !== null && end > from) out.push([from, end]);
  return out;
}

/** A step line (a value holds until the next point) over [start, end] in a box `width` wide, broken at each gap.
 * Beyond about two points per unit of width, each column keeps its first, lowest, highest and last values: a week
 * of five-minute points draws as fast as an hour. */
export function stepPath(points: Point[], start: number, end: number, width: number, y: (v: number) => number): string {
  if (end <= start) return "";
  const x = (t: number) => ((Math.min(Math.max(t, start), end) - start) / (end - start)) * width;
  const r = (n: number) => Math.round(n * 10) / 10;
  // the point in effect at the start, then those inside the period
  const first = points.findIndex(([when]) => when > start);
  const inside = first < 0 ? [] : points.slice(first).filter(([when]) => when < end);
  const before = first === 0 ? undefined : points[(first < 0 ? points.length : first) - 1];
  const list: Point[] = before ? [[start, before[1]], ...inside] : inside;
  const columns = list.length > width * 2 ? thin(list, start, end, width) : list;
  let d = "";
  let open = false;
  let lastY = 0;
  for (const [when, value] of columns) {
    if (value === null) {
      if (open) d += `H${r(x(when))}`;
      open = false;
      continue;
    }
    const py = r(y(value));
    if (!open) d += `M${r(x(when))},${py}`;
    else d += `H${r(x(when))}${py === lastY ? "" : `V${py}`}`;
    open = true;
    lastY = py;
  }
  if (open) d += `H${r(width)}`;
  return d;
}

/** At most four points per column: the first, the lowest, the highest and the last value of that column, in time
 * order; a gap in a column is kept. */
function thin(points: Point[], start: number, end: number, width: number): Point[] {
  const span = (end - start) / width;
  const out: Point[] = [];
  let column = -1;
  let bucket: Point[] = [];
  const flush = () => {
    if (!bucket.length) return;
    const values = bucket.filter((p): p is [number, number] => p[1] !== null);
    if (values.length === bucket.length && values.length > 4) {
      const low = values.reduce((a, b) => (b[1] < a[1] ? b : a));
      const high = values.reduce((a, b) => (b[1] > a[1] ? b : a));
      const keep = new Set([values[0], low, high, values[values.length - 1]]);
      out.push(...bucket.filter((p) => keep.has(p as [number, number])));
    } else out.push(...bucket);
    bucket = [];
  };
  for (const point of points) {
    const c = Math.floor((point[0] - start) / span);
    if (c !== column) {
      flush();
      column = c;
    }
    bucket.push(point);
  }
  flush();
  return out;
}

/** The lowest and highest values a series takes over [start, end] (the value in effect at the start included); null
 * without any. */
export function extentOf(points: Point[], start: number, end: number): [number, number] | null {
  let low = Infinity;
  let high = -Infinity;
  const first = valueAt(points, start);
  if (first !== null) low = high = first;
  for (const [when, value] of points) {
    if (when <= start || when >= end || value === null) continue;
    if (value < low) low = value;
    if (value > high) high = value;
  }
  return low <= high ? [low, high] : null;
}

/** The stretches where none of the series has data: the gaps they all share. */
export function commonGaps(all: [number, number][][]): [number, number][] {
  if (!all.length) return [];
  let shared = all[0];
  for (const next of all.slice(1)) {
    const out: [number, number][] = [];
    for (const [a1, a2] of shared) {
      for (const [b1, b2] of next) {
        const from = Math.max(a1, b1);
        const to = Math.min(a2, b2);
        if (to > from) out.push([from, to]);
      }
    }
    shared = out;
  }
  return shared;
}

/** Time ticks over [start, end] on round local times, at most about `count`; `offset` is the local time's offset
 * from UTC in seconds. */
export function timeTicks(start: number, end: number, count = 8,
  offset: number | ((t: number) => number) = 0): { ticks: number[]; step: number } {
  const steps = [60, 300, 600, 900, 1800, 3600, 7200, 10800, 21600, 43200, 86400, 2 * 86400, 7 * 86400];
  const step = steps.find((s) => (end - start) / s <= count) ?? steps[steps.length - 1];
  const ticks: number[] = [];
  // counted in local time, each tick brought back to UTC by the offset in force then: the clocks may change within
  const at = typeof offset === "number" ? () => offset : offset;
  for (let local = Math.floor((start + at(start)) / step) * step; ; local += step) {
    const near = local - at(local - at(start));
    const tick = local - at(near);
    if (tick > end) break;
    if (tick >= start && tick !== ticks[ticks.length - 1]) ticks.push(tick);
  }
  return { ticks, step };
}

// ---- periods and fetching -----------------------------------------------------------------------------------------

export type Period = "1h" | "6h" | "24h" | "7d" | "custom";
export const PERIODS: Period[] = ["1h", "6h", "24h", "7d", "custom"];
const HOURS: Record<Exclude<Period, "custom">, number> = { "1h": 1, "6h": 6, "24h": 24, "7d": 168 };

/** Beyond this span, numbers come from the hourly long-term statistics (a mean per hour) where the recorder keeps
 * them; on/off states and sensors without statistics still come from the history. */
export const STATISTICS_FROM = 2 * 86400;

/** The period in seconds since the epoch: the last hours up to `now`, or the custom one (null when not valid). */
export function periodRange(period: Period, now: number, from?: number, to?: number): [number, number] | null {
  if (period !== "custom") return [now - HOURS[period] * 3600, now];
  if (from === undefined || to === undefined || !Number.isFinite(from) || !Number.isFinite(to)) return null;
  const end = Math.min(to, now);
  return end > from ? [from, end] : null;
}

// ---- the choice kept per installation -----------------------------------------------------------------------------

export interface LoggerChoice {
  device: string;
  keys: string[];
  hidden: string[];
  period: Period;
  from?: number; // custom period, seconds
  to?: number;
}

const storageKey = (entryId: string) => `weishaupt-logger:${entryId}`;

/** The choice left on this browser for an installation, if any and well formed. */
export function loadChoice(storage: Pick<Storage, "getItem"> | undefined, entryId: string): LoggerChoice | undefined {
  try {
    const data = JSON.parse(storage?.getItem(storageKey(entryId)) ?? "null");
    if (!data || typeof data.device !== "string" || !Array.isArray(data.keys)) return undefined;
    const strings = (v: unknown) => (Array.isArray(v) ? v.filter((s): s is string => typeof s === "string") : []);
    const period: Period = PERIODS.includes(data.period) ? data.period : "24h";
    const number = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
    return {
      device: data.device, keys: strings(data.keys), hidden: strings(data.hidden), period,
      from: number(data.from), to: number(data.to),
    };
  } catch {
    return undefined;
  }
}

export function saveChoice(storage: Pick<Storage, "setItem"> | undefined, entryId: string, choice: LoggerChoice): void {
  try {
    storage?.setItem(storageKey(entryId), JSON.stringify(choice));
  } catch {
    // private mode or full storage: the choice is simply not kept
  }
}

/** A choice made valid for the tree: a device that has channels, only keys it still has. */
export function validChoice(
  choice: LoggerChoice | undefined, tree: Tree, of: (device: Device) => Channel[],
): LoggerChoice {
  const devices = tree.devices.filter((d) => of(d).length);
  const device = devices.find((d) => d.id === choice?.device) ?? devices[0];
  if (!device) return { device: "", keys: [], hidden: [], period: choice?.period ?? "24h" };
  const known = new Set(tree.devices.flatMap((d) => of(d).map((c) => c.key)));
  const keys = device.id === choice?.device ? choice.keys.filter((k) => known.has(k)) : [];
  return {
    device: device.id, keys, hidden: (choice?.hidden ?? []).filter((k) => keys.includes(k)),
    period: choice?.period ?? "24h", from: choice?.from, to: choice?.to,
  };
}

// ---- CSV ----------------------------------------------------------------------------------------------------------

export interface CsvSeries {
  label: string;
  unit: string | null;
  onoff: boolean;
  hourly: boolean; // hourly means of the statistics
  points: Point[];
}

/** A local date and time, `2026-12-19 14:05:00`. */
export function localStamp(seconds: number): string {
  const d = new Date(seconds * 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} `
    + `${two(d.getHours())}:${two(d.getMinutes())}:${two(d.getSeconds())}`;
}

/** The series shown as CSV: one row per time any of them changes within [start, end] (the first at the start), each
 * cell the value in effect then, empty in a gap; on/off as 1 and 0; the unit in each header. The separator, quoting
 * and byte-order mark of the panel's other CSV export. */
export function loggerCsv(
  series: CsvSeries[], start: number, end: number, language: string, stamp: (s: number) => string = localStamp,
): string {
  const times = new Set<number>([start]);
  for (const s of series) for (const [when] of s.points) if (when > start && when <= end) times.add(when);
  const sorted = [...times].sort((a, b) => a - b);
  const header = [t(language, "logger_time"), ...series.map((s) => {
    const unit = s.onoff ? t(language, "logger_onoff_unit") : s.unit ?? "";
    const mean = s.hourly ? `, ${t(language, "logger_hourly_mean")}` : "";
    return unit || mean ? `${s.label} (${unit}${unit ? mean : mean.slice(2)})` : s.label;
  })];
  const rows = sorted.map((when) => [stamp(when), ...series.map((s) => {
    const value = valueAt(s.points, when);
    return value === null ? "" : String(value);
  })]);
  return csvText([header, ...rows], language);
}

/** The name of a channel in the panel's language, with its device's when it is not the device shown. */
export function channelName(channel: Channel, tree: Tree, shown: string, language: string): string {
  const own = label(channel.label, language);
  if (channel.device === shown) return own;
  const device = tree.devices.find((d) => d.id === channel.device);
  return device ? `${label(device.label, language)}: ${own}` : own;
}
