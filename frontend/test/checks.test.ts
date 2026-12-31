import assert from "node:assert/strict";
import { test } from "node:test";
import {
  askable, checkable, codedName, devicesText, fullText, issueUrls, outcome, questionResults, resultLines, toSent, typedNumber, URL_LIMIT, verdict,
  weakness, type CheckRead, type CheckResult, type Question,
} from "../src/checks.ts";
import type { Device, Row, Tree } from "../src/types.ts";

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

test("a word the list does not have is not a difference", () => {
  const onOff = row({ values: { off: { en: "Off", fr: "Arrêt" }, on: { en: "On", fr: "Marche" } }, unit: null });
  assert.equal(verdict(onOff, "HA", reads("on", "on")), "not_comparable");
  assert.equal(verdict(onOff, "1", reads("on", "on")), "not_comparable");
  assert.equal(verdict(onOff, "HA", reads("on", "off")), "not_comparable"); // trying again would not help
  assert.equal(verdict(onOff, "Marche", reads("on", "on")), "same");
  assert.equal(verdict(onOff, "arrêt", reads("on", "on")), "different");
  assert.equal(verdict(onOff, "off", reads("on", "off")), "same");
  const three = row({ values: { A: { en: "A" }, B: { en: "B" }, C: { en: "C" } }, unit: null });
  assert.equal(verdict(three, "C", reads("A", "B")), "moved");
  assert.equal(verdict(three, "C", reads("9", "9")), "different"); // a code the list does not have
  assert.equal(verdict(three, "8", reads("9", "9")), "not_comparable");
});

test("a number against a text, or no value, is not a difference", () => {
  assert.equal(verdict(row(), "---", reads("41.3", "41.3")), "not_comparable");
  assert.equal(verdict(row(), "---", reads("41.3", "42.3")), "not_comparable");
  assert.equal(verdict(row(), "41", reads("-", "-")), "not_comparable");
  assert.equal(verdict(row({ absent: -40 }), "--", reads("-40.0", "-40.0")), "not_comparable");
  assert.equal(verdict(row({ absent: -40 }), "21", reads("-40.0", "-40.0")), "different"); // two numbers
  assert.equal(verdict(row(), "abc", reads("1", null)), "no_answer");
});

test("a time with or without its zero; a date is left to the reader", () => {
  const clock = row({ unit: null });
  for (const typed of ["6:00", "06.00", "06:00"]) assert.equal(verdict(clock, typed, reads("06:00", "06:00")), "same", typed);
  assert.equal(verdict(clock, "06:30", reads("06:00", "06:00")), "different");
  assert.equal(verdict(clock, "morning", reads("06:00", "06:00")), "not_comparable");
  assert.equal(verdict(clock, "1.12.26", reads("01.12.2026", "01.12.2026")), "not_comparable");
});

test("not comparable: both values in the text, no weakness, and the question stays open", () => {
  const onOff = row({ values: { off: { en: "Off" }, on: { en: "On" } }, unit: null });
  const r = result({ row: onOff, typed: "HA", verdict: "not_comparable", weak: "one_state", answer: { ...result().answer!, reads: reads("on", "on") } });
  assert.match(resultLines(r)[0], /display `HA`, read On \[0241\] then On \[0241\]: \*\*not comparable\*\*$/);
  assert.equal(outcome([r]), "weak");
  assert.equal(outcome([result({ verdict: "different" }), r]), "weak");
  assert.equal(outcome([result({ verdict: "moved" }), r]), "retry");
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
  const text = fullText([toSent([result()]), toSent([result({ typed: "a`|\nb", verdict: "no_answer", answer: { ...result().answer!, reads: reads(null) } })]),
    toSent([result({ verdict: "not_shown", answer: null })])]);
  assert.match(text, /`ka\/OutsideTemp\/temp` Outside, System manager: display `7`, read 7\.5 °C \[0241\] then 7\.6 °C \[0241\]: \*\*same\*\*/);
  assert.match(text, /request `15502203cc1200`/);
  assert.match(text, /display `a b`, read failed: \*\*no answer\*\*/);
  assert.match(text, /not found on the display/);
  assert.ok(!text.includes("host"));
  assert.equal(devicesText([toSent([result()]), toSent([result()])]),
    '- 15 Kromschroeder "W" SW 0610 HW 0301\n- definitions 4.10.1, integration 2027.1.0');
});

test("links: the form's fields, split when too long, no result lost", () => {
  const many = Array.from({ length: 60 }, (_, i) => result({ typed: String(i) }));
  const urls = issueUrls(many.map((r) => toSent([r])));
  assert.ok(urls.length > 1 && urls.every((u) => u.length <= URL_LIMIT));
  const params = urls.map((u) => new URL(u).searchParams);
  assert.ok(params.every((p) => p.get("template") === "field-check.yml" && p.get("devices")));
  assert.equal(params.map((p) => p.get("results")).join("\n"), many.flatMap(resultLines).join("\n"));
  assert.deepEqual(issueUrls([]), []);
});

const starts = row({ key: "ga12/TotalCounters/burnerstarts", label: { en: "Burner starts" }, unit: null, experimental: "h467" });
const hours = row({ key: "ga12/TotalCounters/burnerhours", label: { en: "Burner hours" }, unit: "h", index: 1, experimental: "h467" });
const boiler = { id: "ga12", label: { en: "Boiler" }, rows: [starts, hours] } as unknown as Device;
const question = (more: Partial<Question> = {}): Question => ({ id: "q004", device: "ga12", level: "display", ask: { en: "?" },
  rows: [starts.key, hours.key], divide: { burnerstarts: 1024, burnerhours: 100 }, step: {}, again: false, ...more });
const counters = (a: string, b: string) => ({ ...result().answer!, reads: [0, 1].map(() => ({ at: "t", raw: a, raws: { burnerstarts: a, burnerhours: b },
  answer: "00", error: null })) });

test("a display that divides, or that goes on within a step", () => {
  assert.equal(verdict(starts, "10", reads("10700", "10700"), { divide: 1024 }), "same");
  assert.equal(verdict(starts, "11", reads("10700", "10700"), { divide: 1024 }), "different");
  assert.equal(verdict(starts, "10700", reads("10700", "10700"), { divide: 1024 }), "different"); // not the number read
  assert.equal(verdict(starts, "23", reads("20", "20"), { step: 4 }), "same");
  assert.equal(verdict(starts, "24", reads("20", "20"), { step: 4 }), "different");
  assert.equal(verdict(starts, "19", reads("20", "20"), { step: 4 }), "different");
  assert.equal(weakness(starts, reads("900", "900"), 1024), "zero"); // what the display shows
});

test("questions: the installer's on demand, none whose device or value the page lacks", () => {
  const tree = { devices: [boiler] } as unknown as Tree;
  const open = [question(), question({ id: "q011", level: "installer" }), question({ id: "q1", device: "other" }),
    question({ id: "q2", rows: ["ga12/TotalCounters/none"] }), question({ id: "q3", level: "manufacturer" })];
  assert.deepEqual(askable(tree, open, false).map((a) => a.question.id), ["q004"]);
  assert.deepEqual(askable(tree, open, true).map((a) => a.question.id), ["q004", "q011"]);
});

test("one read answers every value of a question, one left empty was not found", () => {
  const asked = { question: question(), device: boiler, rows: [starts, hours] };
  const both = questionResults(asked, ["10", "123"], counters("10700", "12345"));
  assert.deepEqual(both.map((r) => r.verdict), ["same", "same"]);
  assert.equal(outcome(both), "done");
  const sent = toSent(both);
  assert.match(sent.lines[0], /^- q004 h467 `ga12\/TotalCounters\/burnerstarts` .*shown divided by 1024: \*\*same\*\*$/);
  assert.equal(sent.about.length, 2);
  const one = questionResults(asked, ["10"], counters("10700", "12345"));
  assert.deepEqual(one.map((r) => r.verdict), ["same", "not_shown"]);
  assert.deepEqual(questionResults(asked, ["10"], null).map((r) => r.verdict), ["not_shown", "not_shown"]);
});

test("what becomes of a question", () => {
  const asked = { question: question(), device: boiler, rows: [starts, hours] };
  assert.equal(outcome(questionResults(asked, [], null)), "done"); // cannot find it is an answer
  assert.equal(outcome(questionResults(asked, ["0", "123"], counters("5", "12345"))), "weak");
  assert.equal(outcome(questionResults(asked, ["3", "123"], counters("5", "12345"))), "done"); // a difference is never weak
  assert.equal(outcome(questionResults(asked, ["10"], { ...counters("1", "1"), reads: [] })), "retry");
});

test("a vendor code once: not added to a label that has it", () => {
  const codes = (...list: string[]) => list.map((code) => ({ code, scheme: "wtc-gb", source: "" }));
  const p10 = row({ label: { en: "Outside sensor configured (P10)", fr: "Sonde extérieure configurée (P10)" }, vendor_codes: codes("P10") });
  assert.equal(codedName(p10, "fr"), "Sonde extérieure configurée (P10)");
  assert.equal(resultLines(result({ row: p10 }))[0].match(/P10/g)?.length, 1);
  assert.equal(codedName(row({ label: { en: "Hot water (i34)" }, vendor_codes: codes("I34") }), "en"), "Hot water (i34)");
  assert.equal(codedName(row({ label: { en: "Sensor (P10)" }, vendor_codes: codes("P1") }), "en"), "Sensor (P10) (P1)");
  assert.equal(codedName(row({ label: { en: "Counters (I40)" }, vendor_codes: codes("I40", "I41") }), "en"), "Counters (I40) (I41)");
  assert.equal(codedName(row({ vendor_codes: codes("I30", "I31") }), "en"), "Outside (I30, I31)");
  assert.equal(codedName(row({ compare: { level: "display", code: "I35" } as Row["compare"] }), "en"), "Outside (I35)");
  assert.equal(codedName(row(), "en"), "Outside");
});
