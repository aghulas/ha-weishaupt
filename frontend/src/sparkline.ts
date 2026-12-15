/** 24-hour sparklines of the values the panel follows, from Home Assistant's own history: one
 * `history/history_during_period` call for the rows of the table shown, nothing asked from the bus. */

export const SPARK_HOURS = 24;

/** A state of the compressed answer of history/history_during_period (minimal_response, no_attributes). */
export interface HistoryState {
  s: string;
  lu?: number; // last updated, seconds
  lc?: number; // last changed, seconds (the first state of a period)
}

export type Series = [number, number][]; // [seconds, value]

/** The numeric states of a period, oldest first; unknown and unavailable states are gaps, not zeros. */
export function series(states: HistoryState[] | undefined): Series {
  const out: Series = [];
  for (const state of states ?? []) {
    const when = state.lu ?? state.lc;
    const value = Number(state.s);
    if (when === undefined || state.s === "" || !Number.isFinite(value)) continue;
    out.push([when, value]);
  }
  return out.sort((a, b) => a[0] - b[0]);
}

/** A step line of the series over [start, end] in a width x height box (values hold until the next state), with
 * its extremes; null without a numeric state. */
export function sparkPath(
  points: Series, start: number, end: number, width: number, height: number,
): { d: string; min: number; max: number } | null {
  if (!points.length || end <= start) return null;
  const values = points.map(([, v]) => v);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = 1;
  const x = (t: number) => ((Math.min(Math.max(t, start), end) - start) / (end - start)) * width;
  const y = (v: number) => (max === min ? height / 2 : pad + (1 - (v - min) / (max - min)) * (height - 2 * pad));
  const r = (n: number) => Math.round(n * 10) / 10;
  let d = `M${r(x(points[0][0]))},${r(y(points[0][1]))}`;
  for (let i = 1; i < points.length; i++) {
    d += `H${r(x(points[i][0]))}V${r(y(points[i][1]))}`;
  }
  d += `H${r(width)}`;
  return { d, min, max };
}

/** Home Assistant's history page of these entities from `start`. */
export function historyUrl(entityIds: string[], start: Date): string {
  return `/history?entity_id=${encodeURIComponent(entityIds.join(","))}&start_date=${encodeURIComponent(start.toISOString())}`;
}
