import { test } from "node:test";
import assert from "node:assert/strict";

import { historyUrl, series, sparkPath } from "../src/sparkline.ts";

test("the numeric states of a period, oldest first; unknown and unavailable are left out", () => {
  assert.deepEqual(series([
    { s: "21.5", lc: 100 }, { s: "unavailable", lu: 150 }, { s: "22", lu: 200 }, { s: "", lu: 250 },
    { s: "unknown", lu: 300 }, { s: "20.5", lu: 120 },
  ]), [[100, 21.5], [120, 20.5], [200, 22]]);
  assert.deepEqual(series(undefined), []);
  assert.deepEqual(series([{ s: "on", lu: 1 }]), []);
});

test("a step line across the box, the highest value at the top", () => {
  const path = sparkPath([[0, 10], [50, 20]], 0, 100, 100, 22);
  assert.deepEqual(path, { d: "M0,21H50V1H100", min: 10, max: 20 });
  // a state before the period starts at its left edge; a flat line sits in the middle
  assert.equal(sparkPath([[-30, 5]], 0, 100, 80, 20)?.d, "M0,10H80");
  assert.equal(sparkPath([], 0, 100, 80, 20), null);
});

test("the history page of the entities from the start of the period", () => {
  assert.equal(historyUrl(["sensor.a", "sensor.b"], new Date(Date.UTC(2026, 11, 14, 9, 0, 0))),
    "/history?entity_id=sensor.a%2Csensor.b&start_date=2026-12-14T09%3A00%3A00.000Z");
});
