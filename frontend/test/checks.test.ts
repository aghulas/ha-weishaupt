import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkable, devicesText, fullText, issueUrls, resultLines, typedNumber, URL_LIMIT, verdict, weakness, type CheckRead, type CheckResult,
} from "../src/checks.ts";
import type { Device, Row } from "../src/types.ts";

const row = (more: Partial<Row> = {}): Row => ({
  key: "ka/OutsideTemp/temp", message: "ka/OutsideTemp", index: 0, menu: "info", kind: "temperature", label: { en: "Outside", fr: "Extérieure" },
  description: null, unit: "°C", type: "SIN", values: null, range: null, writable: null, messages: ["ka/OutsideTemp"], read: true, passive: false,
  absent: null, edited_on: null, entity_id: null, follow: null, listened: false, experimental: null, ...more });
const reads = (...raws: (string | null)[]): CheckRead[] => raws.map((raw) => ({ at: "t", raw, answer: "0241", error: raw === null ? "ERR: x host" : null }));
const result = (more: Partial<CheckResult> = {}): CheckResult => ({ row: row(), device: "System manager", typed: "7", verdict: "same", weak: null,
  answer: { key: "ka/OutsideTemp/temp", address: "15", device: { manufacturer: "Kromschroeder", ident: "W", software: "0610", hardware: "0301" },
    telegram: "15502203cc1200", reads: reads("7.5", "7.6"), versions: { definitions: "4.10.1", integration: "2027.1.0" }, time: 1 }, ...more });

test("a number typed: decimal mark, unit, sign", () => {
  assert.deepEqual(typedNumber("41,5 °C"), { value: 41.5, decimals: 1 });
  assert.deepEqual(typedNumber(" −3"), { value: -3, decimals: 0 });
  assert.deepEqual(typedNumber("62%"), { value: 62, decimals: 0 });
  assert.equal(typedNumber("06:00"), null);
  assert.equal(typedNumber("1.2.2026"), null);
  assert.equal(typedNumber("Standby"), null);
});

test("same at the resolution of the display, rounded or cut", () => {
  assert.equal(verdict(row(), "41", reads("41.3", "41.3")), "same");
  assert.equal(verdict(row(), "41", reads("41.8", "41.8")), "same");
  assert.equal(verdict(row(), "42", reads("41.8", "41.8")), "same");
  assert.equal(verdict(row(), "43", reads("41.8", "41.8")), "different");
  assert.equal(verdict(row(), "41,0", reads("41.3", "41.3")), "different");
  assert.equal(verdict(row(), "236", reads("235", "235")), "different"); // a whole number is compared exactly
  assert.equal(verdict(row(), "236", reads("236", "236")), "same");
});

test("a value that moves: between the reads is the same, outside is no difference shown", () => {
  assert.equal(verdict(row(), "50", reads("48", "52")), "same");
  assert.equal(verdict(row(), "60", reads("48", "52")), "moved");
  assert.equal(verdict(row(), "48", reads("48", null)), "no_answer");
  assert.equal(verdict(row(), "48", []), "no_answer");
});

test("a list is compared by its labels in any language, a time as text", () => {
  const list = row({ values: { Setback: { en: "Setback", fr: "Réduit" }, Off: { en: "Off", fr: "Arrêt" } }, unit: null });
  assert.equal(verdict(list, " réduit ", reads("Setback", "Setback")), "same");
  assert.equal(verdict(list, "Arrêt", reads("Setback", "Setback")), "different");
  assert.equal(weakness(list, reads("Setback", "Setback")), "one_state");
  assert.equal(verdict(row({ unit: null }), "06:00", reads("06:00", "06:00")), "same");
});

test("what proves little", () => {
  assert.equal(weakness(row(), reads("0", "0.0")), "zero");
  assert.equal(weakness(row(), reads("0", "1")), null);
  assert.equal(weakness(row(), reads("-", "-")), "no_value");
  assert.equal(weakness(row({ absent: -40 }), reads("-40.0", "-40.0")), "no_value");
});

test("offered: the hypotheses first, never the manufacturer's, the installer's on demand, nothing the device sends by itself", () => {
  const h = (key: string, level: string) => row({ key, experimental: key, compare: { level } });
  const device = { rows: [row(), row({ key: "passive", passive: true }), row({ key: "unread", read: false }), h("h1", "user"), h("h2", "installer"),
    h("h3", "manufacturer"), h("h4", "specialist"), h("h5", "display"), row({ key: "h6", experimental: "h6", compare: null })] } as unknown as Device;
  assert.deepEqual(checkable(device, false).map((r) => r.key), ["h1", "h5", "ka/OutsideTemp/temp"]);
  assert.deepEqual(checkable(device, true).map((r) => r.key), ["h1", "h2", "h5", "ka/OutsideTemp/temp"]);
});

test("the text is in English, with the bytes, without the error of ebusd or what would break it", () => {
  const text = fullText([result(), result({ typed: "a`|\nb", verdict: "no_answer", answer: { ...result().answer!, reads: reads(null) } }),
    result({ verdict: "not_shown", answer: null })]);
  assert.match(text, /`ka\/OutsideTemp\/temp` Outside, System manager: display `7`, read 7\.5 °C \[0241\] then 7\.6 °C \[0241\]: \*\*same\*\*/);
  assert.match(text, /request `15502203cc1200`/);
  assert.match(text, /display `a b`, read failed: \*\*no answer\*\*/);
  assert.match(text, /not found on the display/);
  assert.ok(!text.includes("host"));
  assert.equal(devicesText([result(), result()]), '- 15 Kromschroeder "W" SW 0610 HW 0301\n- definitions 4.10.1, integration 2027.1.0');
});

test("links: the form's fields, split when too long, no result lost", () => {
  const many = Array.from({ length: 60 }, (_, i) => result({ typed: String(i) }));
  const urls = issueUrls(many);
  assert.ok(urls.length > 1 && urls.every((u) => u.length <= URL_LIMIT));
  const params = urls.map((u) => new URL(u).searchParams);
  assert.ok(params.every((p) => p.get("template") === "field-check.yml" && p.get("devices")));
  assert.equal(params.map((p) => p.get("results")).join("\n"), many.flatMap(resultLines).join("\n"));
  assert.deepEqual(issueUrls([]), []);
});
