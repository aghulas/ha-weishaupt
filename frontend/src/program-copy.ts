/** Copying a weekly program to another device or circuit: the programs it may go to, and what would change. The
 * copy is written through the panel's usual program write (weishaupt/panel/write_days): the same guard, read-back
 * and hourly limit; only the days that differ are sent. */
import { formatDay } from "./format.ts";
import type { Days, Device, Labels, Program, Tree } from "./types.ts";

export const WRITES_PER_DAY = 3; // the three slots of a day, written only where they change

export interface CopyTarget {
  device: Labels;
  program: Program;
}

export interface CopyDay {
  day: string; // "1" (Monday) … "7"
  before: string | null; // null while the target's day is not read
  after: string;
  changed: boolean;
}

export interface CopyPlan {
  days: CopyDay[];
  changed: string[]; // the days to write
  writes: number; // at most: three slots a changed day
}

function dayText(week: Days | undefined, day: string): string | null {
  const ranges = week?.[day];
  if (ranges === undefined || ranges === null) return null;
  return formatDay(ranges.map(([a, b]) => [minutes(a), minutes(b)]));
}

function minutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + (m || 0);
}

/** What a program switches: heating, hot water, circulation (the group of its key without its number). */
export function programKind(key: string): string {
  return (key.split("/")[1] ?? key).replace(/_stored$/, "").replace(/\d+$/, "");
}

/** The programs a program may be copied to: written from this panel (the definitions prove it, it is not kept by
 * another device, not only stored), of the same kind (a heating program to a heating program) and the same shape
 * (the same number of slots), any device but itself. */
export function copyTargets(tree: Tree, source: Program): CopyTarget[] {
  const out: CopyTarget[] = [];
  for (const device of tree.devices as Device[]) {
    for (const program of device.programs) {
      if (program.key === source.key || !program.writable || program.stored_only || program.edited_on) continue;
      if (program.slots !== source.slots || programKind(program.key) !== programKind(source.key)) continue;
      out.push({ device: device.label, program });
    }
  }
  return out;
}

/** The week of the source as the target would hold it; null while a day of the source is not read (nothing is
 * copied from a guess). A target's day not read yet counts as changed. */
export function copyPlan(source: Days | undefined, target: Days | undefined): CopyPlan | null {
  const days: CopyDay[] = [];
  for (let n = 1; n <= 7; n++) {
    const day = String(n);
    const after = dayText(source, day);
    if (after === null) return null;
    const before = dayText(target, day);
    days.push({ day, before, after, changed: before !== after });
  }
  const changed = days.filter((d) => d.changed).map((d) => d.day);
  return { days, changed, writes: changed.length * WRITES_PER_DAY };
}

/** Whether the copy fits in the writes left within the hour, counting its upper bound; the writer counts the
 * slots that really change and refuses the whole copy beyond the limit. */
export function fitsHour(plan: CopyPlan, used: number, max: number): boolean {
  return plan.writes <= Math.max(0, max - used);
}
