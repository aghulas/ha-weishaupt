import { test } from "node:test";
import assert from "node:assert/strict";

import { freshInstallation } from "../src/installation-state.ts";

test("another installation chosen: the comparison, the snapshots and the copy of the former one are dropped", () => {
  const panel: Record<string, unknown> = {
    _compare: { a: { id: "a" }, b: "__now__" },
    _snapshots: [{ id: "a" }],
    _snapshotCache: { a: { id: "a" } },
    _copy: { from: "sensor.a", to: "sensor.b" },
    _editing: "fs1/GradientCurve/value",
    _draft: "20",
    _journal: [{ key: "fs1/GradientCurve" }],
  };
  Object.assign(panel, freshInstallation());
  assert.equal(panel._compare, undefined);
  assert.equal(panel._snapshots, undefined);
  assert.deepEqual(panel._snapshotCache, {});
  assert.equal(panel._copy, undefined);
  assert.equal(panel._editing, undefined);
  assert.equal(panel._draft, "");
  assert.equal(panel._journal, undefined);
});

test("each call gives new containers: nothing shared between installations", () => {
  const a = freshInstallation();
  const b = freshInstallation();
  assert.notEqual(a._rowResult, b._rowResult);
  assert.notEqual(a._reads, b._reads);
});
