import { test } from "node:test";
import assert from "node:assert/strict";

import { copyPlan, copyTargets, fitsHour, programKind } from "../src/program-copy.ts";
import type { Days, Program, Tree } from "../src/types.ts";

function program(key: string, extra: Partial<Program> = {}): Program {
  return { key, label: { en: key }, writable: true, read: true, listened: true, slots: 21, to_read: 0,
    edited_on: null, entity_id: null, follow: null, ...extra };
}

function week(text: string[][] | null, overrides: Record<string, string[][] | null> = {}): Days {
  const out: Days = {};
  for (let n = 1; n <= 7; n++) out[String(n)] = text;
  return { ...out, ...overrides };
}

test("copy targets: writable programs of the same shape, on any device but the source itself", () => {
  const source = program("fs1/heating1");
  const tree = { devices: [
    { label: { en: "Manager" }, programs: [program("em1/dhw"), program("em1/circulation")] },
    { label: { en: "Room unit 1" }, programs: [source, program("fs1/heating2"), program("fs1/heating4", { slots: 14 })] },
    { label: { en: "Room unit 2" }, programs: [program("fs2/heating1", { writable: false })] },
    { label: { en: "Room unit 3" }, programs: [program("fs3/heating1"), program("fs3/heating2", { stored_only: true }),
      program("fs3/heating3", { edited_on: { device: { en: "x" }, key: "k", label: { en: "y" } } })] },
  ] } as unknown as Tree;
  assert.deepEqual(copyTargets(tree, source).map((t) => [t.device.en, t.program.key]),
    [["Room unit 1", "fs1/heating2"], ["Room unit 3", "fs3/heating1"]]);
});

test("a stored program is copied to only where the installation applies it (no system manager)", () => {
  const source = program("fs1/dhw_stored");
  const targets = (stored_only: boolean): string[] => copyTargets(
    { devices: [{ label: { en: "Room unit 3" }, programs: [program("fs3/dhw_stored", { stored_only })] }] } as unknown as Tree,
    source).map((t) => t.program.key);
  assert.deepEqual(targets(true), []);
  assert.deepEqual(targets(false), ["fs3/dhw_stored"]);
});

test("copy plan: before -> after per day, the changed days and their writes at most", () => {
  const source = week([["06:00", "22:00"]], { "6": [], "7": [] });
  const target = week([["06:00", "22:00"]], { "1": [["05:30", "21:00"]], "7": null });
  const plan = copyPlan(source, target)!;
  assert.deepEqual(plan.changed, ["1", "6", "7"]);
  assert.equal(plan.writes, 9);
  assert.deepEqual(plan.days[0], { day: "1", before: "05:30-21:00", after: "06:00-22:00", changed: true });
  assert.deepEqual(plan.days[6], { day: "7", before: null, after: "-", changed: true });
  assert.equal(plan.days[1].changed, false);
  // nothing is copied from a source day not read
  assert.equal(copyPlan(week([["06:00", "22:00"]], { "3": null }), target), null);
  assert.equal(copyPlan(undefined, target), null);
});

test("the hourly limit: the copy's upper bound against the writes left", () => {
  const plan = copyPlan(week([["06:00", "22:00"]]), undefined)!;
  assert.equal(plan.writes, 21);
  assert.equal(fitsHour(plan, 9, 30), true);
  assert.equal(fitsHour(plan, 10, 30), false);
  assert.equal(fitsHour(plan, 40, 30), false);
});

test("the kind of a program: heating, hot water, circulation", () => {
  assert.deepEqual(["fs1/heating3", "em1/dhw", "fs1/dhw_stored", "em1/circulation", "fs3/circulation_stored"].map(programKind),
    ["heating", "dhw", "dhw", "circulation", "circulation"]);
});
