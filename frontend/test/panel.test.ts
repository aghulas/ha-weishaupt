// The panel's exchanges with the integration, without a page: Lit's build for Node gives the element, nothing is drawn.
import assert from "node:assert/strict";
import { test } from "node:test";

Object.assign(globalThis, { window: globalThis }); // the timers of the panel are the window's
await import("../src/weishaupt-panel.ts");

/** A promise resolved by the test, when it wants. */
function later<T>(): { promise: Promise<T>; resolve: (value: T) => void; reject: (err: Error) => void } {
  let resolve!: (value: T) => void;
  let reject!: (err: Error) => void;
  const promise = new Promise<T>((a, b) => { resolve = a; reject = b; });
  return { promise, resolve, reject };
}

const settle = async (): Promise<void> => { for (let i = 0; i < 20; i++) await Promise.resolve(); };

interface Sub { entry: string; emit: (event: unknown) => void; stopped: number; ready: ReturnType<typeof later<() => void>> }

/** A panel that never draws, on a connection whose subscriptions the test opens; `answers` per command. */
function panel(answers: Record<string, (message: any) => unknown> = {}): { p: any; subs: Sub[] } {
  const subs: Sub[] = [];
  const p = new (customElements.get("weishaupt-panel") as unknown as { new (): any })();
  p.scheduleUpdate = () => undefined;
  p.hass = {
    language: "en", states: {},
    callWS: async (message: { type: string }) => {
      const command = message.type.replace("weishaupt/panel/", "");
      if (command in answers) return answers[command](message);
      return command === "tree" ? { devices: [], entry: (message as unknown as { entry_id: string }).entry_id } : [];
    },
    connection: {
      subscribeMessage: (emit: (event: unknown) => void, message: { entry_id: string }) => {
        const sub: Sub = { entry: message.entry_id, emit, stopped: 0, ready: later<() => void>() };
        subs.push(sub);
        return sub.ready.promise;
      },
    },
  };
  return { p, subs };
}
const opened = (sub: Sub): void => sub.ready.resolve(() => { sub.stopped += 1; });

test("another installation chosen before the first one answered: only the last one is followed", async () => {
  const { p, subs } = panel();
  void p._select("one");
  await settle();
  void p._select("two");
  await settle();
  subs.forEach(opened);
  await settle();
  const one = subs.filter((s) => s.entry === "one");
  const two = subs.filter((s) => s.entry === "two");
  assert.equal(two.length, 1);
  assert.deepEqual(one.map((s) => s.stopped), one.map(() => 1)); // each given back once
  assert.equal(two[0].stopped, 0);
  // what the first one still sends is not shown as the second one's
  for (const s of one) s.emit({ now: 0, available: false, readings: { "ka/OutsideTemp": { values: ["-9"], when: 0 } } });
  assert.equal(p._available, true);
  assert.deepEqual(p._readings, {});
  two[0].emit({ now: 0, readings: { "ka/OutsideTemp": { values: ["7"], when: 0 } } });
  assert.deepEqual(p._readings["ka/OutsideTemp"].values, ["7"]);
});

test("the tree of an installation left meanwhile is not shown", async () => {
  const slow = later<unknown>();
  const { p, subs } = panel({ tree: (m) => (m.entry_id === "one" ? slow.promise : { devices: [], entry: "two" }) });
  void p._select("one");
  void p._select("two");
  await settle();
  slow.resolve({ devices: [], entry: "one" });
  await settle();
  assert.equal(p._tree.entry, "two");
  assert.deepEqual(subs.map((s) => s.entry), ["two"]);
});

test("a journal that cannot be read says so on its page, and the panel stays", async () => {
  let up = false;
  const { p, subs } = panel({ journal: () => { if (!up) throw new Error("no loaded entry"); return [{ time: 1 }]; } });
  void p._select("one");
  await settle();
  subs.forEach(opened);
  await p._loadJournal();
  assert.equal(p._error, undefined);
  assert.equal(p._journalError, "no loaded entry");
  up = true;
  await p._loadJournal();
  assert.equal(p._journalError, undefined);
  assert.equal(p._journal.length, 1);
});

test("a reload that lasts (ebusd away) does not end in an error: the panel comes back with the entry", async (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  let up = true;
  const { p, subs } = panel({ tree: () => { if (!up) throw new Error("no loaded entry"); return { devices: [] }; } });
  Object.defineProperty(p, "isConnected", { value: true });
  void p._select("one");
  await settle();
  opened(subs[0]);
  await settle();
  up = false;
  subs[0].emit({ now: 0, reloaded: true });
  for (let i = 0; i < 120; i++) { context.mock.timers.tick(1000); await settle(); }
  assert.equal(p._error, undefined);
  assert.equal(p._reloading, true);
  up = true;
  for (let i = 0; i < 15; i++) { context.mock.timers.tick(1000); await settle(); subs.forEach(opened); }
  await settle();
  assert.equal(p._reloading, false);
  assert.ok(subs.length > 1);
});

test("an installation that is not loaded when it is chosen is asked again", async (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  let up = false;
  const { p, subs } = panel({ tree: () => { if (!up) throw new Error("no loaded entry"); return { devices: [] }; } });
  Object.defineProperty(p, "isConnected", { value: true });
  void p._select("one");
  await settle();
  assert.equal(p._error, undefined);
  assert.equal(p._reloading, true);
  up = true;
  for (let i = 0; i < 5; i++) { context.mock.timers.tick(1000); await settle(); subs.forEach(opened); }
  await settle();
  assert.ok(p._tree);
  assert.equal(p._reloading, false);
});

test("the list of installations is read again: one that loads later appears, the one shown stays", async () => {
  let list: { entry_id: string; title: string }[] = [];
  const { p, subs } = panel({ installations: () => list });
  await p._loadInstallations();
  assert.deepEqual(p._installations, []);
  list = [{ entry_id: "one", title: "A" }];
  await p._loadInstallations();
  await settle();
  assert.equal(p._entryId, "one");
  subs.forEach(opened);
  list = [{ entry_id: "two", title: "B" }]; // the one shown is reloading: it is not in the list for a moment
  await p._loadInstallations();
  assert.deepEqual(p._installations.map((i: { entry_id: string }) => i.entry_id).sort(), ["one", "two"]);
  assert.equal(p._entryId, "one");
});

test("the focus goes back to the Change button when its form or its confirmation closes", () => {
  const { p } = panel();
  const focused: string[] = [];
  const button = (key: string, disabled = false) => ({ dataset: { edit: key }, disabled, focus: () => focused.push(key) });
  let buttons = [button("a"), button("__clock__", true)];
  Object.defineProperty(p, "renderRoot", { value: {
    activeElement: null, querySelector: () => null, querySelectorAll: () => buttons } });
  const closes = (what: Record<string, unknown>): void => p.updated(new Map(Object.entries(what)));
  p._editing = undefined;
  closes({ _editing: "a" }); // Escape, Cancel, or a comfort setting written
  assert.deepEqual(focused, ["a"]);
  // the confirmation opens as the form closes: the focus is the dialog's, then the button's
  p._dialog = { answer: {}, target: "a" };
  closes({ _editing: "a", _dialog: undefined });
  assert.deepEqual(focused, ["a"]);
  p._dialog = undefined;
  closes({ _dialog: { answer: {}, target: "a" } });
  assert.deepEqual(focused, ["a", "a"]);
  // a button still disabled while the answer is awaited: once it can take the focus
  closes({ _dialog: { answer: {}, target: "__clock__" } });
  assert.equal(focused.length, 2);
  buttons = [button("a"), button("__clock__")];
  closes({ _busy: true });
  assert.deepEqual(focused, ["a", "a", "__clock__"]);
  closes({ _tick: 1 }); // once only
  assert.equal(focused.length, 3);
});

test("the week grid is given the time, so that its line moves on with the panel's clock", () => {
  const { p } = panel();
  p._programs = { "fs1/heating1": { 1: [] } };
  const program = { key: "fs1/heating1", label: { en: "Heating program 1" }, listened: true, writable: false };
  const template = JSON.stringify(p._programs_view({ id: "room1", label: { en: "Room unit 1" }, programs: [program], menus: [], rows: [] }));
  assert.match(template, /today=","[^"]*now=/);
});
