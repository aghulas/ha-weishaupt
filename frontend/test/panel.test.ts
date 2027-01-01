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

test("offline: the overview keeps the last values received, not the faults; back online, the states count again", async () => {
  const row = (key: string, entity_id: string, more: object = {}): object => ({
    key, message: key, messages: [key], index: 0, menu: "m", entity_id, follow: null, values: null, unit: null, off: null,
    absent: null, ...more,
  });
  const tree = {
    ebusd: { bridge: true },
    devices: [{ id: "manager", menus: [{ id: "m" }], rows: [
      row("ka/OutsideTemp", "sensor.outside", { unit: "°C", absent: -100 }),
      row("ka/DHWTemp", "sensor.dhw", { unit: "°C", absent: -100 }),
      row("ka/ErrorStatus", "sensor.fault"),
    ] }],
  };
  const { p, subs } = panel({ tree: () => tree });
  const entity = (id: string, key: string): object => ({ entity_id: id, platform: "weishaupt", translation_key: key, device_id: "dm" });
  p.hass = {
    ...p.hass,
    states: Object.fromEntries(["sensor.outside", "sensor.dhw", "sensor.fault"].map((id) => [id, { state: "unavailable", attributes: {} }])),
    entities: {
      "sensor.outside": entity("sensor.outside", "manager_outsidetemp"),
      "sensor.dhw": entity("sensor.dhw", "manager_dhwtemp"),
      "sensor.fault": entity("sensor.fault", "manager_errorstatus"),
    },
  };
  void p._select("one");
  await settle();
  subs.forEach(opened);
  await settle();
  subs[0].emit({ now: 0, available: false, readings: {
    "ka/OutsideTemp": { values: ["9.0"], when: 0 }, "ka/DHWTemp": { values: ["-100"], when: 0 }, "ka/ErrorStatus": { values: ["36"], when: 0 },
  } });
  const view = p._view(p._tree);
  assert.equal(p._glance.last.get("sensor.outside"), "9.0 °C");
  assert.equal(p._glance.last.has("sensor.dhw"), false); // no sensor: a dash, not -100
  assert.deepEqual(view.units.map((u: { kind: string }) => u.kind).includes("system"), true);
  const page = markup(p._overview(p._tree));
  assert.match(page, /Outside<\/dt>[\s\S]*9\.0 °C/);
  assert.match(page, /Faults<\/dt><dd>unknown/);
  assert.match(page, /<weishaupt-flow-card class="flow" embedded/); // the flow chart of this installation, under the tiles
  assert.deepEqual([view.faults, view.faults_known], [[], false]); // a fault of before is not said to be pending
  assert.equal(p.hass.states["sensor.outside"].state, "unavailable"); // Home Assistant's state is left alone
  subs[0].emit({ now: 1, available: true });
  p._view(p._tree);
  assert.equal(p._glance.last.size, 0);
});

test("offline: the last known faults are named apart, with their text, and the state of the boiler is its code", async () => {
  const row = (key: string, index: number, entity_id: string, more: object = {}): object => ({
    key: `${key}/${index}`, message: key, messages: [key], index, menu: "m", entity_id, follow: null, values: null, unit: null,
    off: null, absent: null, ...more });
  const status = "ka/Boiler2Status";
  const tree = { ebusd: { bridge: true }, devices: [{ id: "manager", label: { en: "System manager" }, menus: [{ id: "m" }], rows: [
    row(status, 0, "sensor.phase", { values: { BurnerOff: { en: "Burner off" } } }), row(status, 1, "binary_sensor.flame"),
    row(status, 2, "binary_sensor.error"), row("ka/Boiler4Status", 0, "binary_sensor.error4"),
    row("ka/Boiler4Status", 1, "binary_sensor.flame4")] }] };
  const { p, subs } = panel({ tree: () => tree });
  const ids: Record<string, string> = { "sensor.phase": "manager_boiler2status_operatingphase", "binary_sensor.flame": "manager_boiler2status_flame",
    "binary_sensor.error": "manager_boiler2status_error", "binary_sensor.error4": "manager_boiler4status_error",
    "binary_sensor.flame4": "manager_boiler4status_flame" };
  p.hass = { ...p.hass, states: Object.fromEntries(Object.keys(ids).map((id) => [id, { state: "unavailable", attributes: {} }])),
    entities: Object.fromEntries(Object.entries(ids).map(([id, key]) =>
      [id, { entity_id: id, platform: "weishaupt", translation_key: key, device_id: "dm" }])) };
  void p._select("one");
  await settle();
  subs.forEach(opened);
  await settle();
  subs[0].emit({ now: 0, available: false, readings: {
    [status]: { values: ["33", "off", "on"], when: 0, fault: { index: 0, code: "W33", text: "W33 – Flue gas" } },
    "ka/Boiler4Status": { values: ["on", "off"], when: 0 } } });
  const view = p._view(p._tree);
  assert.deepEqual([view.faults, view.faults_known], [[], false]); // nothing is said to be pending: no banner
  const page = markup(p._overview(p._tree)).replace(/\s+/g, " ");
  assert.match(page, /Faults<\/dt><dd>unknown <small>\(last known: 2\)/);
  assert.match(page, /Last known faults<\/h3>[\s\S]*fault reported[\s\S]*W33 – Flue gas/);
  assert.doesNotMatch(page, /no value that tells a fault/);
  const states = [...page.matchAll(/data-label=State>.*?@click=>([^<]*)</g)].map((m) => m[1]);
  assert.deepEqual(states, ["W33", "fault reported"]);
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

/** Every button of a template that has a text, as [text, attributes]: enough to look at the menu without a page. */
const markup = (value: any): string => {
  if (value === null || value === undefined || typeof value === "symbol" || typeof value === "function") return "";
  if (Array.isArray(value)) return value.map(markup).join("");
  if (value.strings) return value.strings.map((s: string, i: number) => s + (i < value.values.length ? markup(value.values[i]) : "")).join("");
  return String(value);
};
const deviceButton = (text: string, id: string): string =>
  text.split("<button").find((b) => b.includes(`aria-controls=nav-${id}`))!.replace(/\s+/g, " ");
const devicesOf = (...ids: string[]) => ids.map((id) => ({
  id, label: { en: id }, programs: [], menus: [{ id: "info", parent: "", label: { en: "Info" } }],
  rows: [{ key: `${id}/x`, menu: "info", entity_id: `sensor.${id}`, follow: { entity_id: `sensor.${id}`, enabled: true } }],
}));
const MANY = ["boiler1", "boiler2", "boiler3", "manager", "module2", "room1", "room2", "system"];

test("a program without a day read: one line with its read, never empty bars; the week once a day is read", () => {
  const { p } = panel();
  p._tree = { devices: [], writes: { switch: true } };
  const program = { key: "fs1/heating2", label: { en: "Heating program 2" }, listened: false, read: true, to_read: 21, writable: true,
    edited_on: null, entity_id: null, follow: null };
  const view = (more: object = {}): string =>
    markup(p._programs_view({ id: "room1", label: { en: "Room unit 1" }, programs: [{ ...program, ...more }], menus: [], rows: [] }));
  assert.match(view(), /not read yet[\s\S]*Read \(46 s\)[\s\S]*Edit/);
  assert.doesNotMatch(view(), /week-grid/);
  assert.match(view({ listened: true }), /waiting for the first reading/);
  assert.doesNotMatch(view({ listened: true }), /Read \(/);
  p._programs = { "fs1/heating2": { 1: null } };
  assert.doesNotMatch(view(), /week-grid/);
  p._programs = { "fs1/heating2": { 1: [] } }; // read: a day without a range
  assert.match(view(), /week-grid/);
  p._programs = {};
  p._startWeek(program);
  assert.match(view(), /Write the changed days/);
  assert.match(view(), /<p class="secondary">not read yet<\/p>/); // seven empty days: not what was read
  assert.doesNotMatch(view(), /read once: follow it/);
  p._programs = { "fs1/heating2": { 1: [] } };
  assert.match(view(), /read once: follow it to keep it up to date/);
});

test("a program changed and not written: leaving asks first, and stays when refused", () => {
  const { p } = panel();
  const program = { key: "fs1/heating1", label: { en: "Heating program 1" }, writable: true };
  p._tree = { devices: [{ id: "room1", label: { en: "Room unit 1" }, programs: [program] }] };
  p._programs = { "fs1/heating1": { 1: [["06:00", "22:00"]] } };
  const asked: string[] = [];
  let answer = false;
  Object.assign(globalThis, { confirm: (text: string) => { asked.push(text); return answer; } });
  const click = (link: object, more: object = {}): string[] => {
    const done: string[] = [];
    p._beforeLink({ button: 0, composedPath: () => [{ tagName: "SPAN" }, { tagName: "A", href: "/lovelace", hasAttribute: () => false, ...link }],
      preventDefault: () => done.push("prevented"), stopImmediatePropagation: () => done.push("stopped"), ...more });
    return done;
  };
  p._startWeek(program);
  assert.deepEqual(click({}), []); // opened, nothing changed
  p._setDay("fs1/heating1", "1", "07:00-22:00");
  assert.deepEqual(click({}), ["prevented", "stopped"]);
  assert.match(asked[0], /Room unit 1 — Heating program 1/); // the room units name their programs alike
  assert.deepEqual(click({ target: "_blank" }), []); // another tab: this one stays
  assert.deepEqual(click({}, { ctrlKey: true }), []);
  assert.equal(asked.length, 1);
  answer = true;
  assert.deepEqual(click({}), []);
  let kept = false;
  p._beforeUnload({ preventDefault: () => { kept = true; } });
  assert.equal(kept, true);
});

test("the menu: folded beyond six devices but for the page shown, whose device does not fold", () => {
  const { p } = panel();
  p._tree = { devices: devicesOf(...MANY) };
  p._device = "boiler1"; p._menu = "__overview__";
  assert.match(deviceButton(markup(p._nav(p._tree)), "boiler1"), /aria-expanded=false/);
  p._device = "room1"; p._menu = "info";
  p.willUpdate(new Map([["_device", "boiler1"], ["_menu", "__overview__"]]));
  assert.match(deviceButton(markup(p._nav(p._tree)), "room1"), /aria-expanded=true .*aria-disabled=true/);
  p._toggleFold("room1", false);
  assert.match(deviceButton(markup(p._nav(p._tree)), "room1"), /aria-expanded=true/);
  // another page: the device left stays unfolded, until it is folded by hand
  p._device = "boiler2";
  p.willUpdate(new Map([["_device", "room1"]]));
  assert.match(deviceButton(markup(p._nav(p._tree)), "room1"), /aria-expanded=true .*aria-disabled=false/);
  p._toggleFold("room1", false);
  p._tree = { devices: devicesOf(...MANY) }; // new data
  assert.match(deviceButton(markup(p._nav(p._tree)), "room1"), /aria-expanded=false/);
  // a small installation: nothing to unfold, no groups
  p._tree = { devices: devicesOf("boiler1", "room1", "system") }; p._folds = {};
  assert.match(deviceButton(markup(p._nav(p._tree)), "system"), /aria-expanded=true/);
  assert.doesNotMatch(markup(p._nav(p._tree)), /nav-group/);
});

test("the menu: a folded device still tells its pending fault and the changes not applied", () => {
  const { p } = panel();
  p._tree = { devices: devicesOf(...MANY) };
  p._device = "boiler1"; p._menu = "__overview__";
  p._view = () => ({ units: [], faults: [{ entity_id: "sensor.manager", device_id: null, device: "manager", code: "F36", text: null }], faults_known: true });
  p._pending = { "sensor.room2": false };
  const text = markup(p._nav(p._tree));
  assert.match(deviceButton(text, "manager"), /aria-expanded=false .*nav-badge fault">1 fault</);
  assert.match(deviceButton(text, "room2"), /aria-expanded=false .*nav-badge">1</);
  assert.doesNotMatch(deviceButton(text, "boiler1"), /nav-badge/);
});

test("the menu on a narrow screen: a button names the page with its device", () => {
  const { p } = panel();
  p.narrow = true;
  p._tree = { devices: devicesOf(...MANY) };
  p._device = "room1"; p._menu = "info";
  assert.match(markup(p._nav(p._tree)).replace(/\s+/g, " "), /class="choose" aria-expanded=false aria-controls="nav-tree" .*<span>room1 › Info<\/span>/);
});

test("a line per setting on a phone: each value under the head it has in the table, none without one", () => {
  const { p } = panel();
  const row = (extra: object) => ({
    key: "em2/X/value", message: "em2/X", index: 0, menu: "info", kind: "setting", label: { en: "Normal room temperature" },
    description: null, unit: "°C", values: null, range: [5, 30], writable: null, messages: ["em2/X"], read: true, listened: true,
    passive: false, absent: null, edited_on: null, entity_id: "number.x", codes: [], follow: { entity_id: "sensor.x", enabled: true }, ...extra,
  });
  p._readings = { "em2/X": { values: ["21.5"], when: Date.now() / 1000 } };
  const text = markup(p._table([row({})])).replace(/\s+/g, " ");
  const cells = text.split("<tbody")[1].split(/<t[dh] /).slice(1);
  assert.equal(cells.length, text.split("<thead")[1].split("</thead>")[0].split("<th ").length - 1); // nothing left out
  assert.match(text, /class="nowrap num value">21\.5 °C/);
  assert.match(text, /data-label=Read> /);
  assert.match(text, /data-label=Follow>/);
  // still a table for a screen reader once it is laid out otherwise
  for (const role of ["table", "row", "columnheader", "rowheader", "cell"]) assert.match(text, new RegExp(`role="${role}"`));
  // never read, not followed: no head without a value under it
  p._readings = {};
  const bare = markup(p._table([row({ follow: null, range: null })])).replace(/\s+/g, " ");
  assert.doesNotMatch(bare, /data-label=(Read|Follow|Range)/);
});

test("a setting not offered: its reason when the integration gives one, never the code of none", () => {
  const { p } = panel();
  const cell = (why_not: string | null): string => markup(p._writeCell({
    key: "em1/X/value", edited_on: null, writable: { risk: "comfort", through: null, offered: false, why_not },
  }));
  assert.match(cell("no range"), /not offered on this installation: no range/);
  for (const none of ["not_offered", null]) {
    assert.match(cell(none), /not offered on this installation/);
    assert.doesNotMatch(cell(none), /not_offered|installation:/);
  }
  assert.match(cell("writes_disabled"), /writes are not enabled/);
});

test("a setting another room unit keeps: edited on its own row, told that both circuits change; else where to", () => {
  const { p } = panel();
  p._tree = { devices: [], writes: { switch: true } };
  const row = (offered: boolean | null): object => ({
    key: "fs2/RoomSetbackTemp/value", index: 0, kind: "setting", label: { en: "Setback" }, unit: "°C", values: null, range: null,
    messages: ["fs2/RoomSetbackTemp"], vendor_codes: [], absent: null, edited_on: { device: { en: "Room unit 1" }, key: "fs1/RoomSetbackTemp" },
    writable: offered === null ? null : { risk: "comfort", through: "fs1", offered, why_not: offered ? null : "writes_disabled",
      key: "fs1/RoomSetbackTemp", source: "ff", address: "35", register: "08 00", options: null, minimum: 10, maximum: 21.5, step: 0.5 },
  });
  const cell = markup(p._writeCell(row(true)));
  assert.match(cell, /shared with Room unit 1/);
  assert.match(cell, /data-edit=/);
  assert.doesNotMatch(cell, /through fs1/);
  for (const closed of [false, null]) {
    assert.match(markup(p._writeCell(row(closed))), /kept by Room unit 1: changed there/);
    assert.doesNotMatch(markup(p._writeCell(row(closed))), /data-edit=/);
  }
  assert.match(markup(p._editForm(row(true))), /data-shared>This setting is the one of Room unit 1[^<]*both circuits change/);
});

test("a heating module at the address of a room unit: said once at the top, in the language of the panel", () => {
  const { p } = panel();
  p.hass.language = "fr";
  p._tree = { devices: [], writes: { switch: true } };
  p._menu = "programs";
  const program = { key: "fs3/dhw1", label: { en: "Hot water" }, listened: true, read: true, to_read: 0, writable: false,
    stored_only: false, edited_on: null, entity_id: null, follow: null };
  const view = (heating_module: boolean): string => markup(p._device_view({ id: "room3", type: "room", addresses: [], software: null,
    hardware: null, label: { en: "Room unit 3" }, heating_module, programs: [program], menus: [], rows: [] }));
  const why = /Un module d'extension répond à cette adresse/g;
  assert.equal(view(true).match(why)?.length, 1);
  assert.equal(view(false).match(why), null);
  p._programs = { "fs3/dhw1": { 1: [] } }; // read: the reason is the module, not a missing proof
  assert.doesNotMatch(view(true), /écriture non prouvée/);
  assert.match(view(false), /écriture non prouvée/);
  const cell = markup(p._writeCell({ key: "fs3/X/value", edited_on: null,
    writable: { risk: "comfort", through: null, offered: false, why_not: "heating_module" } }));
  assert.match(cell, /un module d'extension répond à cette adresse/);
  assert.doesNotMatch(cell, /heating/);
});

test("the confirmation of the clock: the time it needs, as the integration gives it", () => {
  const { p } = panel();
  for (const language of ["en", "fr", "de", "nl"]) {
    p.hass.language = language;
    const text = markup(p._confirmDialog({ kind: "clock", placeholders: { send_at: "11:46:00", late: "2", lead: "40" } }));
    assert.match(text, /40 s/, language);
    assert.doesNotMatch(text, /10 s/, language);
  }
});

test("the rows nothing reads: folded in one line at the end of the table, unfolded by its button", () => {
  const row = (key: string, more: object = {}): object => ({
    key, message: key, messages: [key], index: 0, menu: "m", label: { en: key }, description: null, unit: null, values: null,
    range: null, writable: null, read: true, passive: false, absent: null, edited_on: null, entity_id: null, follow: null,
    listened: false, ...more,
  });
  const { p } = panel();
  const rows = [row("NoOne"), row("NoTwo"), row("Read"), row("NoThree"), row("Writable", {
    writable: { risk: "comfort", offered: true, why_not: null, options: null, through: null },
  })];
  const device = { id: "d", label: { en: "Device" }, addresses: [], menus: [{ id: "m", parent: "", label: { en: "M" } }], rows, programs: [] };
  p._menu = "m";
  p._readings = { Read: { values: ["1"], when: 0 } };
  const names = (): string[] => [...markup(p._device_view(device)).matchAll(/role="rowheader">\s*(\w+)/g)].map((m) => m[1]);
  assert.deepEqual(names(), ["Read", "Writable"]); // a setting that can be changed stays, read or not
  assert.match(markup(p._device_view(device)), /3 values not read/);
  assert.equal(markup(p._device_view(device)).split("Read this menu once").length, 2); // offered once, on that line
  p._unreadOpen = { "d|m": true };
  assert.deepEqual(names(), ["Read", "Writable", "NoOne", "NoTwo", "NoThree"]);
  p._unreadOpen = {};
  p._rowResult = { NoOne: { text: "Refused", error: true } };
  assert.deepEqual(names(), ["NoOne", "NoTwo", "Read", "NoThree", "Writable"]); // two left: nothing to fold
  p._rowResult = {};
  p._readings = {};
  p._tree = undefined;
  assert.deepEqual(names(), ["Writable"]);
  assert.deepEqual([...markup(p._device_view({ ...device, rows: rows.slice(0, 2) })).matchAll(/values not read/g)], []);
});

test("the definitions page: the state of the run-time checksum in the language of the panel", () => {
  const { p } = panel();
  const page = (language: string, capability: string): string => {
    p.hass = { ...p.hass, language };
    return markup(p._definitions({
      ebusd: { endpoint: "e", version: "1", own_address: null, capability, mode: "follow", endpoints: [] }, writes: null,
      definitions: { version: "4", commit: "", source: "bundled", refused: {}, named_from_metadata: [], not_named: [], mismatches: [],
        messages: 0, usable: 0, not_usable: [] }, unknown_addresses: [],
    }));
  };
  assert.match(page("fr", "present"), /checksum à l'exécution : présent /);
  assert.match(page("de", "not checked"), /Laufzeit-Prüfsumme: nicht geprüft /);
  assert.match(page("fr", "something new"), /: something new /);
});

test("the confirmation of a write: the values in view, the address and the register behind the technical details", () => {
  const { p } = panel();
  const text = markup(p._confirmDialog({ kind: "setting", placeholders: { setting: "Slope", device: "Room unit 1", current: "10.0",
    requested: "11.0", allowed: "2.5 … 40", address: "35", register: "0x1a", source: "31", source_text: "panel" } }));
  const [before, behind] = text.split("<details");
  for (const value of ["10.0", "11.0", "2.5 … 40"]) assert.ok(before.includes(value), value);
  assert.match(behind, /bus address 35, register 0x1a/);
});

test("the confirmation of a write: what else the device changes with it, when there is something to say", () => {
  const { p } = panel();
  const dialog = (note?: string): string => markup(p._confirmDialog({ kind: "setting", placeholders: {
    setting: "Operating mode", device: "Room unit 1", current: "Heating", requested: "Standby", allowed: "Standby, Heating",
    ...(note === undefined ? {} : { note }) } }));
  assert.match(dialog("Note the two years"), /class="message warning">Note the two years</);
  for (const note of ["", undefined]) assert.doesNotMatch(dialog(note), /class="message warning"/);
  const about = markup(p._confirmDialog({ kind: "setting", placeholders: { about: "Stops the heating of all circuits." } }));
  assert.match(about, /<p>Stops the heating of all circuits\.<\/p>/);
  assert.doesNotMatch(dialog(), /<p>\s*<\/p>/);
});

test("the values stored with a fault: with the decimal mark of the language", () => {
  const { p } = panel();
  p.hass = { ...p.hass, language: "fr" };
  const text = markup(p._faultsView({
    device: "boiler1", label: { en: "Boiler 1" }, counters: null, log: null, keys: [], not_listened: 0, to_read: 0, unread: 0,
    history: { ordered: true, entries: [{ slot: 1, code: "W12", number: 12, text: null,
      values: [{ label: { en: "Ionisation" }, value: "17.3", value_labels: null, unit: "µA" }] }] },
  }));
  assert.match(text, /Ionisation 17,3 µA/);
});

test("fault counters never read: one line, not a row for each fault", () => {
  const { p } = panel();
  const page = (...counts: (number | null)[]): string => markup(p._faultsView({
    device: "boiler1", label: { en: "Boiler 1" }, history: null, log: null, keys: [], not_listened: 0, to_read: 0, unread: 0,
    counters: counts.map((count, i) => ({ number: 40 + i, count, text: { en: `F${40 + i}` } })),
  })).replace(/\s+/g, " ");
  assert.match(page(null, null), /<p class="secondary">not read yet<\/p>/);
  assert.doesNotMatch(page(null, null), /F40/);
  assert.match(page(null, 2), /F40/); // some read: the table, which says which
});

test("the offline banner names what is missing: ebusd, or the bridge of an installation that goes through it", () => {
  const { p } = panel();
  p._installations = [{ entry_id: "one", title: "A" }];
  p._entryId = "one";
  p._view = () => ({ units: [], faults: [], faults_known: true });
  p._body = () => undefined;
  const page = (bridge: boolean): string => {
    p._tree = { devices: devicesOf("boiler1"), clock: { entity_id: null }, ebusd: { bridge }, writes: null };
    return markup(p._content(true));
  };
  assert.doesNotMatch(page(true), /is offline|does not answer/);
  p._available = false;
  assert.match(page(true), /The Weishaupt2MQTT bridge is offline/);
  assert.doesNotMatch(page(true), /ebusd does not answer/);
  assert.match(page(false), /ebusd does not answer/);
  p._live({ available: false, away: "broker_unavailable", now: 0 });
  assert.match(page(true), /Home Assistant is not connected to the MQTT broker/);
  assert.doesNotMatch(page(true), /bridge is offline/);
  p._live({ available: false, away: "bridge_unavailable", now: 0 });
  assert.match(page(true), /The Weishaupt2MQTT bridge is offline/);
});

test("the header on a narrow screen: its actions behind a button, the state of the writes in view", () => {
  const { p } = panel();
  p._installations = [{ entry_id: "one", title: "A" }];
  p._entryId = "one";
  p._tree = { devices: devicesOf("boiler1"), clock: { entity_id: null }, ebusd: {}, writes: { switch: false, clock_writable: true, writes_last_hour: 0, max_per_hour: 30 } };
  p._view = () => ({ units: [], faults: [], faults_known: true });
  p._body = () => undefined;
  const header = (): string => markup(p._content(true)).split("</header>")[0].replace(/\s+/g, " ");
  assert.doesNotMatch(header(), /class="more"/); // a computer: as before
  p.narrow = true;
  const bar = (): string => markup(p._toolbar()).replace(/\s+/g, " ");
  assert.doesNotMatch(markup(p._content(false)), /<header>/); // the bar holds everything: the page starts under it
  assert.match(bar(), /writes-pill[\s\S]*Writes: locked/);
  assert.match(bar(), /class="icon more" aria-label=More actions .*aria-expanded=false/);
  p._moreOpen = true;
  const behind = markup(p._content(false)).split("</header>")[0];
  for (const action of ["Printable report", "Export CSV", "Set the clock", "Read everything once", "Options"]) {
    assert.ok(behind.includes(action) && !bar().includes(action), action);
  }
  // the search: behind its button, shown as long as it filters
  assert.doesNotMatch(markup(p._content(false)), /type="search"/);
  void p._toggleSearch(true);
  assert.match(markup(p._content(false)), /type="search"/);
  assert.match(bar(), /class="icon more" .*aria-expanded=false/); // the actions fold: one or the other above the page
  p._searchOpen = false;
  p._query = "flow";
  assert.match(markup(p._content(false)), /type="search"/);
  void p._toggleSearch(false);
  assert.equal(p._query, "");
  assert.doesNotMatch(markup(p._content(false)), /type="search"/);
  // no bar of our own (kiosk mode): the header has the title and the tools
  assert.match(markup(p._content(true)).split("</header>")[0], /<h1>[\s\S]*writes-pill[\s\S]*icon more/);
});

test("the state of a boiler: its phase, and its flame when the phase has no value", () => {
  const { p } = panel();
  const state = (phase: string, flame: string): string => {
    const fact = (slot: string, value: string) => ({ slot, entity_id: `sensor.${slot}`, state: { state: value, attributes: {} } });
    const unit = { kind: "boiler", id: "boiler1", n: "1", device_id: null, facts: [fact("phase", phase), fact("flame", flame)] };
    p._view = () => ({ units: [unit], faults: [], faults_known: true });
    return /data-label=State>.*?@click=>([^<]*)</.exec(markup(p._overview({ devices: [] })))![1];
  };
  assert.equal(state("BurnerOn", "on"), "BurnerOn");
  assert.equal(state("unknown", "on"), "on");
  assert.equal(state("unavailable", "off"), "off");
  assert.equal(state("unknown", "unknown"), "—");
});

test("the state of a boiler in fault is its fault, whatever its phase or its flame say", () => {
  const { p } = panel();
  const fact = (slot: string, value: string) => ({ slot, entity_id: `sensor.${slot}`, state: { state: value, attributes: {} } });
  const unit = (n: string) => ({ kind: "boiler", id: `boiler${n}`, n, device_id: null, facts: [fact("phase", "unknown"), fact("flame", "off")] });
  const fault = (device: string | null, code: string | null) => ({ entity_id: "sensor.x", device_id: null, device, code, text: null });
  p.hass = { ...p.hass, states: { "sensor.x": { state: "1", attributes: {} } } };
  p._view = () => ({ units: ["1", "2", "3", "4"].map(unit), faults_known: true,
    faults: [fault("boiler2", null), fault("oil-boiler-2", "57"), fault("boiler4", "W24"), fault("manager", "F9"), fault(null, "F8")] });
  const states = [...markup(p._overview({ devices: [] })).replace(/\s+/g, " ").matchAll(/data-label=State>.*?@click=>([^<]*)</g)].map((m) => m[1]);
  assert.deepEqual(states, ["off", "fault 57", "off", "W24"]);
});

test("a confirmation waiting: nothing is said to be written", async () => {
  const { p } = panel({ clock: () => ({ status: "confirm", kind: "clock", pending_id: "x" }) });
  await p._setClock();
  assert.ok(p._dialog);
  assert.deepEqual(p._rowResult, {});
  await p._withdrawn();
  assert.deepEqual([p._dialog, p._rowResult], [undefined, {}]);
});

test("how to change a value is said only where one can be changed", () => {
  const { p } = panel();
  p._menu = "info";
  const page = (writable: object | null): string => {
    const [device] = devicesOf("room2") as any[];
    device.rows[0] = { ...device.rows[0], message: "fs2/x", messages: ["fs2/x"], index: 0, label: { en: "x" }, values: null, description: null, writable };
    device.addresses = [];
    p._table = () => "";
    return markup(p._device_view(device));
  };
  assert.match(page({ offered: true }), /Change writes a new value/);
  assert.doesNotMatch(page({ offered: false, why_not: "heating_module" }), /Change writes a new value/);
  assert.doesNotMatch(page(null), /Change writes a new value/);
});

test("the programs of a heating module in place of a room unit are not copied", () => {
  const { p } = panel();
  const program = (key: string, writable: boolean) => ({ key, label: { en: key }, listened: true, read: true, to_read: 0, writable,
    stored_only: false, slots: 21, edited_on: null, entity_id: null, follow: null });
  const target = { id: "room1", label: { en: "Room unit 1" }, programs: [program("fs1/heating1", true)], menus: [], rows: [] };
  p._tree = { devices: [target], writes: { switch: true } };
  p._programs = { "fs2/heating1": Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((d) => [d, []])) };
  const view = (heating_module: boolean): string => markup(p._programs_view(
    { id: "room2", label: { en: "Room unit 2" }, programs: [program("fs2/heating1", false)], menus: [], rows: [], heating_module }));
  assert.match(view(false), /Copy to another program/);
  assert.doesNotMatch(view(true), /Copy to another program/);
  assert.match(view(true), /a heating module answers here/);
});

test("the heating curve: no line for a changeover that is off, and the label of one inside the chart", () => {
  const { p } = panel();
  const input = (role: string, off: number | null = null): object => ({ key: role, message: role, messages: [role], index: 0, label: { en: role }, off,
    values: null, unit: "°C", absent: null });
  const roles = ["slope", "room", "room_normal", "outside", "computed", "changeover"];
  p._tree = { devices: [{ id: "room1", rows: roles.map((r) => input(r, r === "changeover" ? -40 : null)) }] };
  const formula = { id: "x", status: "accepted", a: 0.05, b: 0, c: 0, c0_below: 0, c0_from: 7,
    established: { x: [0, 30], slope: [10, 15] }, chart: { x: [0, 60], slope: [2.5, 40], flow_max: 90 }, not_established: [] };
  const lines = (changeover: string): string => {
    p._readings = Object.fromEntries(Object.entries({ slope: "12", room: "20", room_normal: "20", outside: "5", computed: "40", changeover })
      .map(([k, v]) => [k, { values: [v], when: 0 }]));
    return markup(p._curveView({ circuit: "fs1", formula, inputs: Object.fromEntries(roles.map((r) => [r, r])) }));
  };
  assert.match(lines("20"), /text-anchor=start>changeover 20/);
  assert.match(lines("-35"), /text-anchor=end>changeover −35/); // on the right of the chart: written to the left of its line
  assert.doesNotMatch(lines("-40"), /changeover −40/);
});

test("a change of a setting: its confirmation and its result with the decimal mark of the language, as its row", () => {
  const { p } = panel();
  p.hass = { ...p.hass, language: "fr" };
  const text = markup(p._confirmDialog({ kind: "setting", placeholders: { setting: "Pente", device: "Appareil d'ambiance 1",
    current: "21.5 °C", requested: "22.5 °C", allowed: "15.0 à 35.0 °C, pas de 0.5", address: "35", register: "64 05" } }));
  for (const value of ["21,5 °C", "22,5 °C", "15,0 à 35,0 °C, pas de 0,5"]) assert.ok(text.includes(value), value);
  assert.match(p._resultText({ status: "written", result: "ok", before: "21.5 °C", after: "22.0 °C" }).text, /21,5 °C → 22,0 °C/);
});

test("a program opened and not changed: no change while the integration loads again, nor once it is read", async () => {
  const { p, subs } = panel();
  const program = { key: "fs1/heating1", label: { en: "Heating program 1" }, writable: true };
  p._tree = { devices: [{ id: "room1", label: { en: "Room unit 1" }, programs: [program] }] };
  const read = { "fs1/heating1": { 1: [["06:00", "22:00"]], 2: [], 3: null } };
  const none = { "fs1/heating1": { 1: null, 2: null, 3: null } };
  p._programs = read;
  p._startWeek(program);
  for (const missing of [{}, none]) { // what a reload leaves, then the first answer of the integration
    p._programs = missing;
    assert.deepEqual([p._changed(program), p._unwritten()], [[], []]);
  }
  p._setDay("fs1/heating1", "1", "07:00-22:00");
  assert.deepEqual(p._changed(program), ["1"]); // a change stays one, read or not
  // not read when its change started: the days read meanwhile are shown, not cleared by the write
  p._programs = {};
  p._entryId = "one";
  void p._subscribe("one");
  await settle();
  subs.forEach(opened);
  await settle();
  p._startWeek(program);
  p._setDay("fs1/heating1", "2", "08:00-09:00");
  subs[0].emit({ now: 0, programs: none });
  subs[0].emit({ now: 0, programs: read });
  assert.deepEqual([p._weekDraft["fs1/heating1"]["1"], p._weekDraft["fs1/heating1"]["2"]], ["06:00-22:00", "08:00-09:00"]);
  assert.deepEqual(p._changed(program), ["2"]);
  p._setDay("fs1/heating1", "1", ""); // cleared by hand: a change, and the next reading does not undo it
  subs[0].emit({ now: 0, programs: read });
  assert.deepEqual(p._changed(program), ["1", "2"]);
});
