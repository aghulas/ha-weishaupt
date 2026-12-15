import { test } from "node:test";
import assert from "node:assert/strict";

import type { ReportRow } from "../src/format.ts";
import { compare, snapshotRows } from "../src/snapshots.ts";

function row(key: string, raw: string | null, value = raw ?? "not read", unit = "°C"): ReportRow {
  return { key, raw, device: "Room unit 1", menu: "Settings", label: `label ${key}`, value, unit, range: "",
    writable: "", code: "", scheme: "" };
}

test("a snapshot keeps the settings read, by key, never a setting not read", () => {
  assert.deepEqual(snapshotRows([row("a", "21.5"), row("b", null), row("c", "Setback", "Réduit", "")]), {
    a: { raw: "21.5", value: "21.5", unit: "°C" },
    c: { raw: "Setback", value: "Réduit", unit: "" },
  });
});

test("comparing: the values changed and the settings in one only, in the order of the report", () => {
  const before = snapshotRows([row("a", "21.5"), row("b", "18"), row("gone", "1"), row("c", "Setback", "Réduit", "")]);
  const now = [row("a", "22"), row("b", "18"), row("c", "Setback", "Réduit", ""), row("new", "5"), row("unread", null)];
  assert.deepEqual(compare(before, snapshotRows(now), now).map((d) => [d.key, d.label, d.before, d.after]), [
    ["a", "label a", "21.5 °C", "22 °C"],
    ["new", "label new", null, "5 °C"],
    ["gone", "gone", "1 °C", null],
  ]);
  // the same raw value shown in another language is no difference
  assert.deepEqual(compare({ c: { raw: "Setback", value: "Setback", unit: "" } }, snapshotRows(now), now)
    .filter((d) => d.key === "c"), []);
});
