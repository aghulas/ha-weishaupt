/** Settings snapshots: the settings of the installation as the printed report and the CSV give them, kept by the
 * integration (weishaupt/panel/snapshot_*), compared by the key of each setting. Only the settings read when the
 * snapshot is taken are in it: a setting not read is never kept as a value. */
import type { ReportRow } from "./format.ts";

export interface SnapshotValue {
  raw: string; // as ebusd reads it: what is compared
  value: string; // as shown, in the language of the snapshot
  unit: string;
}

export type SnapshotRows = Record<string, SnapshotValue>;

/** A snapshot as the integration lists it (weishaupt/panel/snapshots). */
export interface SnapshotSummary {
  id: string;
  name: string;
  time: number; // seconds since the epoch
  user: string | null;
  count: number;
  definitions: string | null;
}

export interface Snapshot extends SnapshotSummary {
  rows: SnapshotRows;
}

export interface Difference {
  key: string;
  device: string;
  menu: string;
  label: string;
  before: string | null; // null: not in the older one
  after: string | null; // null: not in the newer one (not read, or no longer in the definitions)
}

/** The settings read now, by key. */
export function snapshotRows(rows: ReportRow[]): SnapshotRows {
  const out: SnapshotRows = {};
  for (const row of rows) {
    if (row.raw === null) continue;
    out[row.key] = { raw: row.raw, value: row.value, unit: row.unit };
  }
  return out;
}

function shown(value: SnapshotValue | undefined): string | null {
  return value ? `${value.value}${value.unit ? ` ${value.unit}` : ""}` : null;
}

/** The settings that differ between two snapshots (or a snapshot and now), in the order of the report: a value
 * changed, or a setting in one only. `rows` names them; a setting the report no longer has keeps its key. */
export function compare(before: SnapshotRows, after: SnapshotRows, rows: ReportRow[]): Difference[] {
  const named = new Map(rows.map((r) => [r.key, r]));
  const keys = [...rows.map((r) => r.key), ...Object.keys(before).sort(), ...Object.keys(after).sort()];
  const out: Difference[] = [];
  for (const key of new Set(keys)) {
    const a = before[key];
    const b = after[key];
    if (!a && !b) continue;
    if (a && b && a.raw === b.raw) continue;
    const row = named.get(key);
    out.push({ key, device: row?.device ?? "", menu: row?.menu ?? "", label: row?.label ?? key,
      before: shown(a), after: shown(b) });
  }
  return out;
}
