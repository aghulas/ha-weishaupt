// Write trial: the text for the issue, and the page in each state, drawn without a browser.
import assert from "node:assert/strict";
import { test } from "node:test";

Object.assign(globalThis, { window: globalThis });
await import("../src/weishaupt-panel.ts");
const { writeSent, shownValue } = await import("../src/write-trial.ts");
const { STRINGS } = await import("../src/strings.ts");

const KEY = "fs1/RoomSetbackTemp";
const row = { key: `${KEY}/value`, message: KEY, index: 0, menu: "m", kind: "setting", label: { en: "Setback", fr: "Réduite" }, unit: "°C",
  type: "SIN", values: null, messages: [], read: true, passive: false, absent: null, experimental: null, vendor_codes: [{ code: "P113" }] };
const tree: any = { entry_id: "x", field_checks: true, devices: [{ id: "room1", label: { en: "Room unit 1", fr: "Commande 1" }, rows: [row] },
  { id: "room2", label: { en: "Room unit 2", fr: "Commande 2" }, rows: [] }] };
const read = (when: string, raw: string | null): any => ({ when, reads: [0, 1].map(() => ({ at: "t", raws: raw === null ? {} : { value: raw }, answer: raw === null ? null : "02a5", error: null })) });
const trial = (more = {}): any => ({ key: KEY, phase: "done", devices: ["room1"], labels: [{ en: "Room unit 1", fr: "Commande 1" }], first: 17, next: 16.5, held: 17,
  outcome: "put_back", error: null, reason: null, by_hand: false, kept: null, replaced: null, first_changed: null, stopped: null, other: false, interrupted: false, time: 1,
  telegram: "35502203", seconds: null, reading: null, reads: [read("written", "16.5"), read("put_back_later", "17.0")],
  about: { address: "35", device: { manufacturer: "Weishaupt", ident: "WCMFS", software: "0303", hardware: "2" }, versions: { definitions: "4.12.0" } },
  others: { changed: [], compared: 40, silent: 1 }, ...more });
const fr = (key: string, values: Record<string, unknown> = {}) =>
  Object.entries(values).reduce((text, [k, v]) => text.replaceAll(`{${k}}`, String(v)), (STRINGS as any).fr[key]);

test("the text: outcome, reads with their bytes, display, other settings", () => {
  const text = writeSent(tree, trial({ labels: [{ en: "Room unit 1" }, { en: "Room unit 2" }] }), "yes");
  assert.equal(text.lines[0], "Write trial, Room unit 1: `fs1/RoomSetbackTemp` Setback (P113) from `17 °C` to `16.5 °C`: **taken and put back**");
  for (const line of ["- shared with Room unit 2", "- written: 16.5 °C [02a5] twice", "- put back later: 17.0 °C [02a5] twice", "- request `35502203`",
    "- display during the trial: showed the value written", "- 40 other settings compared, 1 without an answer"]) assert.ok(text.lines.includes(line), `${line}\n${text.lines.join("\n")}`);
  assert.deepEqual(text.about, ['- 35 Weishaupt "WCMFS" SW 0303 HW 2', "- definitions 4.12.0"]);
  const bad = writeSent(tree, trial({ outcome: "not_put_back", reason: { code: "switch_off", message: "x" }, replaced: 18, stopped: true, by_hand: true, others: null, reads: [read("asked", null)] }), "no").lines.join("\n");
  for (const part of ["**not put back**", "`switch_off`", "`18 °C`, set just before", "interrupted:", "read again later", "**did not show", "other settings not compared", "asked: failed twice"]) assert.ok(bad.includes(part), part);
});

const texts = (value: any): string => value === null || value === undefined || typeof value === "symbol" || typeof value === "function" ? ""
  : Array.isArray(value) ? value.map(texts).join(" ") : typeof value === "object" ? ("values" in value ? value.strings.map((s: string, i: number) => s + texts(value.values[i])).join("") : "") : String(value);

function page(state: any): any {
  const e: any = new (customElements.get("weishaupt-write-trial") as any)();
  Object.assign(e, { tree, language: "fr", send: () => "SENT", _state: { settings: [], closed: false, trial: null, ...state } });
  return e;
}
const shown = (more = {}): string => texts(page({ trial: trial(more) }).render());
const V = { first: shownValue(tree, KEY, 17, "fr"), next: shownValue(tree, KEY, 16.5, "fr") };

test("nothing without the key of the definitions, and writes closed", () => {
  assert.equal(texts(page({}).render()), "");
  const closed = texts(page({ closed: true }).render());
  assert.ok(closed.includes(fr("wt_closed")) && !closed.includes(fr("wt_prepare")));
});

test("the choice names every unit that shares the value", () => {
  const e = page({ settings: [{ key: KEY, devices: ["room1", "room2"], step: 0.5, down: false, seconds: { before: 170, write: 150, after: 170 } }] });
  assert.ok(!texts(e.render()).includes(fr("wt_prepare")));
  e._key = KEY;
  assert.ok(texts(e.render()).includes(fr("wt_shared", { devices: "Commande 1, Commande 2" })) && texts(e.render()).includes(fr("wt_duration", { n: 3, m: 3 })));
});

test("before the confirmation: both values, the one to set by hand, and the button that says what it does", () => {
  const text = shown({ phase: "ready", outcome: null });
  for (const key of ["wt_held", "wt_next", "wt_by_hand", "wt_confirm", "wt_leave", "wt_cancel"]) assert.ok(text.includes(fr(key, V)), key);
  assert.ok(!text.includes("SENT"));
});

test("the value to set by hand stays in sight until it was read again", () => {
  const keep = fr("wt_by_hand", V);
  for (const step of ["write", "held", "back"]) {
    const text = shown({ phase: "open", outcome: null, reading: { step, done: 0, total: 1, seconds: 60 } });
    assert.ok(text.includes(keep) && text.includes(fr(`wt_wait_${step}`, V)) && !text.includes(fr("ba_stop")) && !text.includes(fr("wt_read")), step);
  }
  for (const outcome of ["not_put_back", "unread", "other_value"]) {
    const text = shown({ phase: "open", outcome, held: 19, other: outcome === "other_value" });
    assert.ok(text.includes(fr("ba_first", V)) && text.includes(fr(`wt_is_${outcome}`, { ...V, held: "19 °C" })) && text.includes(fr("wt_read")), outcome);
    assert.equal(text.includes(fr("wt_keep", { held: "19 °C" })), outcome === "other_value");
    assert.ok(!text.includes("SENT") && !text.includes(fr("ba_forget")));
  }
  assert.ok(shown({ phase: "open", outcome: null, interrupted: true }).includes(fr("wt_is_interrupted", V)));
  const done = shown();
  assert.ok(!done.includes(keep) && done.includes(fr("wt_is_put_back", V)) && done.includes(fr("wt_others_same", { n: 40 })) && done.includes("SENT"));
  assert.ok(shown({ by_hand: true, outcome: "not_put_back" }).includes(fr("wt_by_owner", V)) && !shown({ by_hand: true, outcome: "not_put_back" }).includes(fr("wt_is_not_put_back", V)));
});

test("a refusal says why, in the words of the page or of the writer", () => {
  const ours = shown({ outcome: "refused", others: null, reason: { code: "value_changed", message: "{raw}" } });
  assert.ok(ours.includes(fr("wt_is_refused")) && ours.includes(fr("wt_reason_value_changed")) && !ours.includes("{raw}") && !ours.includes("SENT"));
  assert.ok(shown({ outcome: "refused", reason: { code: "hourly_limit", message: "Trop d'écritures" } }).includes("Trop d'écritures"));
  assert.ok(shown({ phase: "prepare", outcome: null, error: "no_room" }).includes(fr("wt_error_no_room")));
});
