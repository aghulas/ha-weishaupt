// Before and after: the text for the issue, and the page in each phase, drawn without a browser.
import assert from "node:assert/strict";
import { test } from "node:test";

Object.assign(globalThis, { window: globalThis });
await import("../src/weishaupt-panel.ts");
const { trialSent, trialUrls, shownPass, nameOf } = await import("../src/before-after.ts");
const { URL_LIMIT } = await import("../src/checks.ts");
const { STRINGS } = await import("../src/strings.ts");

const row = (name: string, more = {}): any => ({ key: `fs1/${name}/value`, message: `fs1/${name}`, index: 0, menu: "m", kind: "setting",
  label: { en: name, fr: `${name} fr` }, unit: "°C", type: "D2C", values: null, messages: [], read: true, passive: false, absent: null, experimental: null, vendor_codes: [], ...more });
const tree: any = { entry_id: "x", field_checks: true, devices: [{ id: "room1", label: { en: "Room unit 1", fr: "Commande 1" }, rows: [row("Setback"), row("RoomTemp"), row("Open", { experimental: "h012" })] }] };
const pass = (raw: string | null, answer: string | null = "02a000") => [0, 1].map(() => ({ at: "t", raw, answer, error: raw === null ? "ERR" : null }));
const item = (name: string, a: string, b: string, c?: string): any => ({ key: `fs1/${name}/value`, kind: "setting", telegram: "35502203",
  reads: { before: pass(a), after: pass(b), ...(c === undefined ? {} : { back: pass(c) }) } });
const trial = (more = {}): any => ({ device: "room1", label: { en: "Room unit 1", fr: "Commande 1" }, what: "setback `room`", first: "16", next: "17", phase: "done",
  effect: "none", by_hand: false, time: 1, error: null, reading: null, back_seconds: null,
  about: { address: "35", device: { manufacturer: "Weishaupt", ident: "WCMFS", software: "1.0", hardware: "2" }, versions: { definitions: "4.11.0" } },
  result: { candidate: [item("Setback", "16", "17", "16")], moved: [], unread: [], later: [], own: [item("RoomTemp", "20", "21", "20")], compared: 60, silent: 2 }, ...more });

test("the text: what was typed, the candidate with its reads and bytes, only the names of what moves by itself", () => {
  const { lines, about } = trialSent(tree, trial());
  const text = lines.join("\n");
  assert.match(lines[0], /^Before and after, Room unit 1: `setback  room` changed at the unit from `16` to `17`; put back, read again$/);
  assert.match(text, /`fs1\/Setback\/value` Setback: \*\*moved and came back\*\*: before 16 °C \[02a000\] twice; after 17 °C \[02a000\] twice; back 16 °C/);
  assert.match(text, /request `35502203`/);
  assert.match(text, /60 messages compared, 2 without an answer/);
  assert.match(text, /moving by themselves: `fs1\/RoomTemp\/value`/);
  assert.ok(!text.includes("21 °C"));
  assert.deepEqual(about, ['- 35 Weishaupt "WCMFS" SW 1.0 HW 2', "- definitions 4.11.0"]);
  assert.match(trialSent(tree, trial({ by_hand: true })).lines[0], /on the word of the owner$/);
  assert.match(trialSent(tree, trial({ phase: "put_back" })).lines[0], /not put back yet$/);
  assert.ok(trialSent(tree, trial({ result: { compared: 1, silent: 0 } })).lines.includes("- nothing moved"));
  assert.match(trialSent(tree, trial({ result: { moved: [item("Open", "1", "2", "3")] } })).lines[1], /^- h012 `fs1\/Open\/value`/);
});

test("a message whose bytes alone moved, and a failed read", () => {
  const bytes = { ...item("Setback", "x", "y"), key: "fs1/Setback", reads: { before: pass(null, "0201"), after: pass(null, "0202") } };
  assert.equal(nameOf(tree, bytes, "fr"), "Setback fr");
  assert.equal(shownPass(tree, bytes, "after", "fr"), "0202");
  assert.match(trialSent(tree, trial({ result: { unread: [bytes] } })).lines[1], /before \[0201\] twice; after \[0202\] twice/);
  const failed = item("Setback", "16", "17");
  failed.reads.after[1] = { at: "t", raw: null, answer: null, error: "ERR" };
  assert.match(trialSent(tree, trial({ result: { unread: [failed] } })).lines[1], /after 17 °C \[02a000\] then failed/);
  assert.equal(nameOf(tree, { ...bytes, key: "fs1/Gone/value" }, "fr"), "fs1/Gone/value");
});

test("a text too long for a link loses its last lines there, never in the copy", () => {
  const many = trial({ result: { candidate: Array.from({ length: 80 }, () => item("Setback", "16", "17", "16")), compared: 80, silent: 0 } });
  const sent = trialSent(tree, many);
  const [url, ...more] = trialUrls(sent);
  assert.ok(url.length <= URL_LIMIT && !more.length);
  assert.match(decodeURIComponent(url.replace(/\+/g, " ")), /\d+ more lines: paste the text copied/);
  assert.equal(sent.lines.length, 162);
  assert.ok(!decodeURIComponent(trialUrls(trialSent(tree, trial()))[0]).includes("more"));
});

const texts = (part: any): string => (part?.strings
  ? part.strings.map((s: string, i: number) => s + (i < part.values.length ? texts(part.values[i]) : "")).join("")
  : Array.isArray(part) ? part.map(texts).join("") : typeof part === "string" || typeof part === "number" ? String(part) : "");
const page = (state: any): any => {
  const e = new (customElements.get("weishaupt-before-after") as unknown as { new (): any })();
  Object.assign(e, { language: "fr", tree, send: () => "SENT" });
  e._state = { devices: [{ id: "room1", messages: 60, seconds: 300, effects: ["operating_mode", "circuit_type"] }], ...state };
  return e;
};
const fr = (key: string, values: Record<string, string | number> = {}) =>
  STRINGS.fr[key].replace(/\{(\w+)\}/g, (_: string, n: string) => String(values[n]));

test("every phase says what to do, and names the first value until it is back", () => {
  const shown = (more: any) => texts(page({ trial: trial({ result: null, ...more }) }).render());
  const keep = fr("ba_first", { first: "16" });
  const change = shown({ phase: "change" });
  assert.ok(change.includes(keep) && change.includes(fr("ba_change", { first: "16", next: "17" })));
  const reading = shown({ phase: "change", reading: { step: "after", done: 10, total: 60, seconds: 300 } });
  assert.ok(reading.includes(keep) && reading.includes(fr("ba_wait_after")) && !reading.includes(fr("ba_stop")) && !reading.includes(fr("ba_changed")));
  const back = shown({ phase: "put_back", back_seconds: 50, result: { moved: [item("Setback", "16", "17", "17")] } });
  assert.ok(back.includes(keep) && back.includes(fr("ba_not_back")) && back.includes(fr("ba_confirm", { first: "16" })) && !back.includes("SENT"));
  const done = shown({ result: trial().result });
  assert.ok(!done.includes(keep) && done.includes(fr("ba_done")) && done.includes(fr("ba_candidates")) && done.includes("SENT"));
  assert.ok(shown({ phase: "change", error: "interrupted" }).includes(fr("ba_error_interrupted")));
  assert.ok(shown({ phase: "before", error: "no_answer" }).includes(fr("ba_error_no_answer")));
});

test("the start: complete, told of side effects, refused for the type of a circuit", () => {
  const e = page({ trial: null });
  e._form = { device: "room1", what: "x", first: "16", next: "17", effect: "" };
  assert.equal(e._ready(), false);
  e._form.effect = "operating_mode";
  assert.ok(e._ready() && texts(e.render()).includes(fr("ba_told_operating_mode")));
  e._form.effect = "circuit_type";
  assert.ok(!e._ready() && texts(e.render()).includes(fr("ba_told_circuit_type")));
  assert.equal(typeof page({ devices: [], trial: null }).render(), "symbol"); // no room unit, no module: nothing
});

test("every refusal of the integration has its text", () => {
  const e = page({ trial: null });
  for (const code of ["busy", "bridge_too_old", "not_readable", "no_answer", "interrupted", "definitions_changed", "trial_open"]) {
    assert.ok(e._why(code).length > 10 && (code === "no_answer" || e._why(code) !== STRINGS.fr.check_no_answer), code);
  }
});
