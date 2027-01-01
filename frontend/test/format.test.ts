// The pure functions of the panel, run by `node --test` on the TypeScript sources (type stripping).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addDragged, faultCode, initialDraft, queuedText, dayTextEntities, writeSwitch, isoWeekday, isProgramSensor, weekFromAttributes, reportHtml, reportRows, toCsv, bars, formatAge, formatDay, parseDay, formatRange, formatValue, isOff, failureText, languageOf, menuTree, missingReason, noneSent, notUsable, readingOf, redundant,
  STRINGS, t, journalLine, decimalMarks,
} from "../src/format.ts";
import type { Row, Tree } from "../src/types.ts";

const row = (extra: Partial<Row> = {}): Row => ({
  key: "em2/RoomNormalTemp/value", message: "em2/RoomNormalTemp", index: 0, menu: "settings", kind: "setting",
  label: { en: "Normal room temperature", fr: "Température ambiante normale" }, description: null, unit: "°C",
  type: "UIN", values: null, range: { min: 16, max: 35, step: 0.5 }, writable: null, read: true, passive: false,
  entity_id: "number.x", messages: ["em2/RoomNormalTemp"], absent: null, ...extra,
});

test("both languages have the same words", () => {
  assert.deepEqual(Object.keys(STRINGS.fr).sort(), Object.keys(STRINGS.en).sort());
});

test("language: base of a regional code, English for any other", () => {
  assert.equal(languageOf("fr-CA"), "fr");
  assert.equal(languageOf("es"), "en");
  assert.equal(languageOf("it"), "it"); // labels of the metadata only (definitions 4.0.0)
  assert.equal(languageOf(undefined), "en");
  assert.equal(t("fr", "seconds_ago", { n: 5 }), "il y a 5 s");
});

test("values: unit, value-list label, not available, unread", () => {
  assert.equal(formatValue(row(), { values: ["21.5"], when: 0 }, "en"), "21.5 °C");
  const list = row({ unit: null, values: { Monday: { en: "Monday", fr: "Lundi" } } });
  assert.equal(formatValue(list, { values: ["Monday"], when: 0 }, "fr"), "Lundi");
  assert.equal(formatValue(row(), { values: ["-"], when: 0 }, "fr"), "non disponible");
  assert.equal(formatValue(row(), undefined, "en"), null);
});

test("values: the decimal mark of the language, the digits as the device gave them", () => {
  for (const language of ["fr", "de", "nl", "pl", "it"]) {
    assert.equal(formatValue(row(), { values: ["21.0"], when: 0 }, language), "21,0 °C", language);
    assert.equal(formatValue(row({ unit: null }), { values: ["-2.5"], when: 0 }, language), "-2,5", language);
  }
  assert.equal(formatValue(row(), { values: ["21"], when: 0 }, "fr"), "21 °C");
  assert.equal(formatValue(row({ unit: null }), { values: ["1.2.3"], when: 0 }, "fr"), "1.2.3"); // not a number
});

test("a description that repeats the name is not shown", () => {
  assert.ok(redundant("température de départ (valeur d'information i35)", "Température de départ (i35)"));
  assert.ok(!redundant("consigne de température ambiante normale", "Température ambiante normale"));
  assert.ok(redundant("", "x"));
});

test("absent sensor, register read by two messages, messages not read", () => {
  const boiler = row({ absent: -40, messages: ["bc1/DHWTemp"], message: "bc1/DHWTemp" });
  assert.equal(formatValue(boiler, { values: ["-40.0"], when: 0 }, "fr"), "pas de sonde");
  assert.equal(formatValue(boiler, { values: ["-39.5"], when: 0 }, "en"), "-39.5 °C");
  const twin = row({ messages: ["ka/RoomNormalTemp", "em1/RoomNormalTemp"] });
  assert.deepEqual(readingOf(twin, { "em1/RoomNormalTemp": { values: ["20.0"], when: 1 } }), { values: ["20.0"], when: 1 });
  assert.deepEqual(notUsable([
    { key: "broadcast/Datetime", reason: "write_only" }, { key: "em3/A", reason: "device_absent" },
    { key: "em3/B", reason: "device_absent" },
  ], "en"), ["broadcast/Datetime: write only", "em3: 2 messages, device not on the bus"]);
});

test("why a row has no value", () => {
  assert.equal(missingReason(row({ read: false })), "not_loaded");
  assert.equal(missingReason(row({ entity_id: null })), "not_listened");
  assert.equal(missingReason(row({ entity_id: null, passive: true })), "waiting");
  assert.equal(missingReason(row()), "waiting");
});

test("ages and ranges", () => {
  assert.equal(formatAge(42, "en"), "42 s ago");
  assert.equal(formatAge(600, "fr"), "il y a 10 min");
  assert.equal(formatAge(7200, "en"), "2 h ago");
  assert.equal(formatRange(row()), "16 … 35 °C (0.5)");
  assert.equal(formatRange(row({ range: { min: -10, max: -1, step: 0.5 } }), "fr"), "\u221210 … \u22121 °C (0,5)");
  assert.equal(formatRange(row({ values: { Off: { en: "Off" } }, range: { min: 0, max: 7, step: 1 } })), "");
  assert.equal(formatRange(row({ range: null })), "");
});

test("week grid bars in percent of the day", () => {
  assert.deepEqual(bars([["06:00", "18:00"]]), [{ left: 25, width: 50, text: "06:00-18:00" }]);
  assert.equal(bars([["00:00", "24:00"]])[0].width, 100);
});

test("menus as a tree, children after their parent", () => {
  const menus = [
    { id: "info", parent: "" }, { id: "process", parent: "" }, { id: "info_sensors", parent: "info" },
    { id: "orphan", parent: "gone" },
  ];
  assert.deepEqual(menuTree(menus).map(([m, d]) => `${m.id}:${d}`), ["info:0", "info_sensors:1", "process:0", "orphan:0"]);
});

test("a typed day: ranges in minutes, or what is wrong", () => {
  assert.deepEqual(parseDay("06:30-18:00, 19:00-21:00"), { ranges: [[390, 1080], [1140, 1260]] });
  assert.deepEqual(parseDay(" - "), { ranges: [] });
  assert.deepEqual(parseDay("2h-3h"), { error: "day_format" });
  assert.deepEqual(parseDay("06:10-07:00"), { error: "day_quarter" });
  assert.deepEqual(parseDay("08:00-07:00"), { error: "day_order" });
  assert.deepEqual(parseDay("01:00-02:00, 03:00-04:00, 05:00-06:00, 07:00-08:00"), { error: "day_too_many" });
  assert.deepEqual(parseDay("01:00-03:00, 02:00-04:00"), { error: "day_overlap" });
  assert.equal(formatDay([[390, 1080], [1140, 1440]]), "06:30-18:00, 19:00-24:00");
  assert.equal(formatDay([]), "-");
});

test("a dragged range: quarters of an hour, merged with what it overlaps, three at most", () => {
  assert.deepEqual(addDragged([], 0.25, 0.5), [[360, 720]]);
  assert.deepEqual(addDragged([], 0.5, 0.25), [[360, 720]]); // dragged leftwards
  assert.deepEqual(addDragged([[360, 720]], 0.45, 0.6), [[360, 870]]); // merged
  assert.deepEqual(addDragged([], 0.2501, 0.2501), [[360, 420]]); // a click: one hour
  assert.equal(addDragged([[0, 60], [120, 180], [240, 300]], 0.8, 0.9), null);
});

test("the edit field starts with the value read, never with the minimum", () => {
  const writable = {
    risk: "comfort", source: "ff", proof: "", through: null, key: "em2/RoomSetbackTemp", offered: true, why_not: null,
    register: "05 65", address: "51", minimum: 10, maximum: 21.5, step: 0.5, options: null,
  };
  const setback = row({ writable });
  assert.equal(initialDraft(setback, { values: ["16.5"], when: 0 }), "16.5");
  assert.equal(initialDraft(setback, undefined), ""); // not read yet: empty, not "10"
  assert.equal(initialDraft(setback, null), "");
  assert.equal(initialDraft(setback, { values: ["-"], when: 0 }), "");
  const choice = row({ writable: { ...writable, options: [{ raw: 0, name: "Off", label: { en: "Off" } },
    { raw: 1, name: "Monday", label: { en: "Monday" } }] } });
  assert.equal(initialDraft(choice, { values: ["Monday"], when: 0 }), "1");
  assert.equal(initialDraft(choice, undefined), ""); // not the first entry of the list
});

test("a time of day: its quarters in the edit field, its range in the report, not its 96 entries", () => {
  const quarters = Array.from({ length: 96 }, (_, raw) => {
    const name = `${String(Math.floor(raw / 4)).padStart(2, "0")}:${String((raw % 4) * 15).padStart(2, "0")}`;
    return { raw, name, label: { en: name } };
  });
  const start = row({
    key: "s", message: "ka/LegionellaStartTime", messages: ["ka/LegionellaStartTime"], menu: "settings", kind: "setting", type: "TTQ", unit: null, range: null,
    writable: {
      risk: "regulation", source: "ff", proof: "", through: null, key: "ka/LegionellaStartTime", offered: true,
      why_not: null, register: "f4 fd", address: "15", minimum: null, maximum: null, step: null, options: quarters,
    },
  });
  assert.equal(initialDraft(start, { values: ["22:15"], when: 0 }), "89");
  assert.equal(initialDraft(start, { values: ["00:00"], when: 0 }), "0");
  assert.equal(initialDraft(start, { values: ["24:00"], when: 0 }), ""); // held, but never written
  const tree = { devices: [{ id: "manager", type: "manager", label: { en: "System manager" }, addresses: ["15"], software: null,
    hardware: null, programs: [], menus: [{ id: "settings", parent: "", label: { en: "Settings" } }], rows: [start] }] } as unknown as Tree;
  const [line] = reportRows(tree, { "ka/LegionellaStartTime": { values: ["22:15"], when: 0 } }, "fr");
  assert.deepEqual([line.value, line.range], ["22:15", "00:00 … 23:45"]);
});

test("the report: settings only, in the order of the menus, values as read, CSV by language", () => {
  const setting = (extra: Partial<Row>): Row => row({ kind: "setting", ...extra });
  const tree = {
    devices: [{
      id: "module2", type: "module", label: { en: "Heating module 2", fr: "Module de chauffage 2" }, addresses: ["51"],
      software: null, hardware: null, programs: [],
      menus: [{ id: "info", parent: "", label: { en: "Info", fr: "Info" } },
        { id: "settings", parent: "", label: { en: "Settings", fr: "Réglage" } },
        { id: "holiday", parent: "settings", label: { en: "Holiday", fr: "Congés" } }],
      rows: [
        setting({ key: "a", message: "em2/HolidayLevel", messages: ["em2/HolidayLevel"], menu: "holiday", unit: null, range: null,
          label: { en: "Holiday level", fr: "Niveau, vacances" },
          values: { Setback: { en: "Setback", fr: "Réduit" } } }),
        setting({ key: "b", message: "em2/RoomNormalTemp", menu: "settings" }),
        row({ key: "c", message: "em2/FlowTemp", menu: "info", kind: "live" }),
      ],
    }],
  } as unknown as Tree;
  const readings = { "em2/RoomNormalTemp": { values: ["21.5"], when: 0 }, "em2/HolidayLevel": { values: ["Setback"], when: 0 } };
  const rows = reportRows(tree, readings, "fr");
  assert.deepEqual(rows.map((r) => [r.menu, r.label, r.value, r.unit]), [
    ["Réglage", "Température ambiante normale", "21.5", "°C"],
    ["Réglage › Congés", "Niveau, vacances", "Réduit", ""],
  ]);
  assert.equal(rows[0].range, "16 … 35 (0,5)");
  assert.equal(rows[1].range, "Réduit"); // a choice: its entries, not "0 … 7 (1)"
  const csv = toCsv(rows, "fr");
  assert.ok(csv.startsWith("\ufeffAppareil;Menu;Réglage;Valeur;Unité;Plage (pas) ou choix;Inscriptible;Code constructeur;Numérotation du code\r\n"));
  assert.ok(csv.includes("Module de chauffage 2;Réglage;Température ambiante normale;21.5;°C;16 … 35 (0,5);lecture seule"));
  // a setting not read: its reason, never a blank
  assert.equal(reportRows(tree, {}, "fr")[0].value, "en attente de la première lecture");
  assert.ok(toCsv(reportRows(tree, readings, "en"), "en").includes("Heating module 2,Settings,Normal room temperature,21.5"));
  assert.ok(toCsv([{ ...rows[0], label: 'a "b"; c' }], "fr").includes('"a ""b""; c"'));
  const page = reportHtml(rows, "fr", { title: "Réglages <x>", subtitle: "s" });
  assert.ok(page.includes("<h2>Module de chauffage 2</h2>") && page.includes("Réglages &lt;x&gt;"));
  assert.ok(page.includes("@media print"));
});

test("the estimate of a Read now: only what is requested, and what it waits behind", () => {
  assert.equal(queuedText({ queued: 7, seconds: 15, ahead: 0, wait: 0, first_pass: false }, "en"),
    "7 readings requested (about 15 s).");
  assert.equal(queuedText({ queued: 7, seconds: 15, ahead: 95, wait: 200, first_pass: true }, "fr"),
    "7 lectures demandées (environ 15 s). Elles passent après la première lecture qui suit un démarrage : 95 lectures encore dues, environ 3 min.");
  assert.equal(queuedText({ queued: 1, seconds: 2, ahead: 4, wait: 8, first_pass: false }, "en"),
    "1 reading requested (about 2 s). They come after 4 reads already due, about 8 s.");
  assert.ok(queuedText({ queued: 0, seconds: 0, ahead: 0, wait: 0, first_pass: false }, "en").startsWith("Nothing"));
});

test("the card: a program sensor's attributes as the week grid", () => {
  const week = weekFromAttributes({ monday: "06:30-18:00, 19:00-21:00", tuesday: "-", friendly_name: "x" });
  assert.deepEqual(week["1"], [["06:30", "18:00"], ["19:00", "21:00"]]);
  assert.deepEqual(week["2"], []); // no range
  assert.equal(week["3"], null); // not read yet
  assert.equal(weekFromAttributes({ monday: "garbage" })["1"], null);
});

test("the card: which states are program sensors, and today", () => {
  const all = Object.fromEntries(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
    .map((d) => [d, "-"]));
  assert.ok(isProgramSensor("sensor.room_unit_1_heating_program_1", all));
  assert.ok(isProgramSensor("sensor.room_unit_1_heating_program_1", {})); // not read yet
  assert.ok(!isProgramSensor("sensor.boiler_1_flow_temperature", {}));
  assert.ok(!isProgramSensor("text.room_unit_1_heating_program_1_monday_setting", all));
  assert.ok(isProgramSensor("sensor.room_unit_1_heating_program_1", { monday: "-", friendly_name: "x" })); // partly read
  assert.ok(!isProgramSensor("sensor.boiler_1_x", { monday: "-", unit_of_measurement: "°C" }));
  assert.ok(isProgramSensor("sensor.room_unit_2_heating_program_1", { ...all, edited_on: "Room unit 1" }));
  assert.equal(isoWeekday(new Date(2026, 10, 16)), 1); // a Monday
  assert.equal(isoWeekday(new Date(2026, 10, 22)), 7); // a Sunday
});

test("the card: the day texts of a program, found by device and translation key", () => {
  const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  const entities: Record<string, { entity_id: string; device_id?: string; platform?: string; translation_key?: string }> = {
    "sensor.p": { entity_id: "sensor.p", device_id: "room1", platform: "weishaupt", translation_key: "program_heating1" },
    "text.other_device": { entity_id: "text.other_device", device_id: "room3", platform: "weishaupt",
      translation_key: "program_heating1_monday" },
  };
  days.forEach((d) => (entities[`text.${d}`] = { entity_id: `text.${d}`, device_id: "room1", platform: "weishaupt",
    translation_key: `program_heating1_${d}` }));
  const found = dayTextEntities(entities, "sensor.p");
  assert.equal(found?.["1"], "text.monday");
  assert.equal(found?.["7"], "text.sunday");
  delete entities["text.sunday"]; // not proven writable: no texts, read only
  assert.equal(dayTextEntities(entities, "sensor.p"), null);
  assert.equal(dayTextEntities(undefined, "sensor.p"), null);
});

test("the card: the write switch and its counters", () => {
  const entities = { "switch.w": { entity_id: "switch.w", platform: "weishaupt", translation_key: "writes" } };
  const states = { "switch.w": { state: "on", attributes: { writes_last_hour: 2, max_writes_per_hour: 30 } } };
  assert.deepEqual(writeSwitch(entities, states), { entity_id: "switch.w", on: true, used: 2, max: 30 });
  assert.equal(writeSwitch({}, states), null);
});

test("read on demand: its cost before it starts, then where it stands", async () => {
  const { priceText, jobText } = await import("../src/format.ts");
  const price = { queued: 223, seconds: 446, ahead: 0, wait: 0, first_pass: false };
  assert.equal(priceText(price, "en"), "223 readings, about 7 min.");
  assert.equal(priceText({ ...price, queued: 1, seconds: 2 }, "fr"), "1 lecture, environ 2 s.");
  assert.equal(priceText({ ...price, ahead: 50, wait: 100, first_pass: true }, "en"),
    "223 readings, about 7 min. They come after the first pass that follows a start: 50 reads still due, about 2 min.");
  assert.equal(priceText({ ...price, queued: 0 }, "en"), t("en", "read_nothing"));
  const job = { id: "read1", total: 12, done: 5, read: 4, stopped: 0, ended: false };
  assert.equal(jobText(job, "en"), "Reading: 5 of 12 asked, 4 with a value.");
  assert.match(jobText({ ...job, done: 12, read: 11, ended: true }, "fr"), /^Lu une fois : 11 sur 12/);
  assert.equal(jobText({ ...job, stopped: 7, ended: true }, "en"), "Stopped: 5 of 12 asked, 7 withdrawn.");
});

test("read on demand through the bridge: what it read now, and what it could not read and why", async () => {
  const { jobText, notReadLines } = await import("../src/format.ts");
  const job = { id: "read1", total: 12, done: 12, read: 10, stopped: 0, ended: true, no_answer: 0 };
  const labels: Record<string, string> = { "fs1/RoomNormalTemp": "Room unit 1 — Normal room temperature" };
  const labelOf = (key: string): string | undefined => labels[key];
  // through ebusd: unchanged, nothing about a bridge
  assert.deepEqual(notReadLines(job, labelOf, "en"), []);
  // weishaupt2mqtt 0.2.0: each item with its reason, in the panel's words; an unknown reason as the bridge gave it
  const bridge = {
    ...job,
    not_read: [
      { key: "fs1/RoomNormalTemp", reason: "read_failed", detail: "no answer from 15" },
      { key: "ka/Nope", reason: "unknown_message", detail: "not a message of the metadata" },
      { key: "em1/X", reason: "bus_busy", detail: "later" },
    ],
  };
  assert.equal(jobText(bridge, "en"), "Read now by the bridge: 10 of 12 with a value.");
  assert.deepEqual(notReadLines(bridge, labelOf, "en"), [
    "Room unit 1 — Normal room temperature: no valid value from the device",
    "ka/Nope: not a message of the bridge's definitions",
    "em1/X: bus_busy: later",
  ]);
  assert.equal(notReadLines(bridge, labelOf, "fr")[0], "Room unit 1 — Normal room temperature: aucune valeur valide de l'appareil");
  // a bridge before 0.2.0 does not say: how many, once the read has ended, without inventing a reason
  const old = { ...job, not_read: null };
  assert.deepEqual(notReadLines(old, labelOf, "en"),
    ["2 not read: this bridge does not say why (weishaupt2mqtt before 0.2.0)."]);
  assert.deepEqual(notReadLines({ ...old, ended: false }, labelOf, "en"), []);
  assert.deepEqual(notReadLines({ ...old, read: 12 }, labelOf, "en"), []);
  // requests the bridge did not answer in time are said, and not counted as unexplained
  const late = { ...old, read: 2, no_answer: 10 };
  assert.equal(jobText(late, "de"),
    "Jetzt von der Bridge gelesen: 2 von 12 mit einem Wert. Die Bridge hat für 10 davon nicht rechtzeitig geantwortet.");
  assert.deepEqual(notReadLines(late, labelOf, "en"), []);
});

test("following: chosen rows against the registry, defaults that stop, blocked left alone", async () => {
  const { followPlan, choose } = await import("../src/format.ts");
  const live = { entity_id: "sensor.flow", enabled: true, default: true, blocked: false };
  const setting = { entity_id: "sensor.blocking", enabled: false, default: false, blocked: false };
  const held = { entity_id: "sensor.held", enabled: false, default: false, blocked: true };
  const off = { entity_id: "sensor.mine", enabled: true, default: false, blocked: false };
  let pending = choose({}, [live, setting, held, off], true);
  assert.deepEqual(pending, { "sensor.blocking": true }); // follow all: only what is not followed yet
  pending = choose(pending, [live, off], false);
  assert.deepEqual(followPlan(pending, [live, setting, held, off]), {
    enable: ["sensor.blocking"], disable: ["sensor.flow", "sensor.mine"], defaultsOff: 1,
  });
  // back to what it was: nothing pending for it
  assert.deepEqual(choose(pending, [live], true), { "sensor.blocking": true, "sensor.mine": false });
  // a blocked or unknown entity never gets into the plan
  assert.deepEqual(followPlan({ "sensor.held": true, "sensor.other": true }, [held]), { enable: [], disable: [], defaultsOff: 0 });
});

test("dragRange and search/filters: accent-insensitive multi-term matching and quick filters", async () => {
  const { dragRange, matchesRow } = await import("../src/format.ts");
  assert.deepEqual(dragRange(0.25, 0.5), [360, 720]);
  assert.deepEqual(dragRange(0.5, 0.25), [360, 720]);
  assert.deepEqual(dragRange(0.25, 0.25), [360, 420]);

  const writable = {
    risk: "comfort", source: "ff", proof: "", through: null, key: "em2/RoomNormalTemp", offered: true, why_not: null,
    register: "05 64", address: "51", minimum: 16, maximum: 35, step: 0.5, options: null,
  };
  const r = row({ writable, listened: true });
  const readings = { "em2/RoomNormalTemp": { values: ["21.0"], when: 0 } };
  assert.ok(matchesRow(r, "temperature normale", "all", readings, "fr")); // accent-insensitive
  assert.ok(matchesRow(r, "05 64", "writable", readings, "fr")); // matches register
  assert.ok(!matchesRow(r, "ecs", "all", readings, "fr"));
  assert.ok(matchesRow(r, "", "followed", readings, "fr"));
  assert.ok(!matchesRow(r, "", "unread", readings, "fr"));
  assert.ok(matchesRow(r, "", "unread", {}, "fr"));
  assert.ok(!matchesRow(row({ writable: null }), "", "writable", readings, "fr"));
  // kept by another room unit: changed from here while that one takes writes
  const kept = { edited_on: { device: { en: "RU1" }, key: "x" } };
  assert.ok(matchesRow(row({ writable: { ...writable, offered: true }, ...kept }), "", "writable", readings, "fr"));
  assert.ok(!matchesRow(row({ writable: { ...writable, offered: false }, ...kept }), "", "writable", readings, "fr"));
});

test("vendor codes: search without case and spaces, sort, tooltip, report and CSV", async () => {
  const { codeKey, codeText, codeTitle, matchesRow, sortByCode } = await import("../src/format.ts");
  const boiler = { scheme: "wtc-gb", document: "83251704",
    scheme_label: { en: "WTC-GB boiler automat", fr: "Automate de la chaudière WTC-GB" } };
  const p31 = row({ key: "bc1/InstallerParameters1/supplymaxtemp", vendor_codes: [{ code: "P31", ...boiler }] });
  const p9 = row({ key: "p9", vendor_codes: [{ code: "P9", ...boiler }] });
  const i35 = row({ key: "i35", vendor_codes: [{ code: "i35", ...boiler }] });
  const none = row({ key: "none" });
  assert.equal(codeKey(" P 31 "), "p31");
  for (const query of ["P31", "p31", "P 31", "p 31", " P31 "]) assert.ok(matchesRow(p31, query, "all", {}, "en"), query);
  assert.ok(!matchesRow(p9, "P 31", "all", {}, "en"));
  assert.ok(!matchesRow(none, "P 31", "all", {}, "en"));
  // a lettered code is not two words: "P 31" does not find i31, nor a name with "p" and "31" in it
  assert.ok(!matchesRow(row({ key: "x", label: { en: "Flue gas temperature (i31)" },
    vendor_codes: [{ code: "i31", ...boiler }] }), "P 31", "all", {}, "en"));
  assert.ok(matchesRow(i35, "I 35", "all", {}, "en"));
  assert.ok(!matchesRow(row({ vendor_codes: [{ code: "P315", ...boiler }] }), "P 31", "all", {}, "en")); // the whole code
  // digits: a code of the system manager, found within any row's code; the register search still works
  assert.ok(matchesRow(row({ vendor_codes: [{ code: "535", scheme: "wcm-ka-3", document: null,
    scheme_label: { en: "WCM-KA 3.0" } }] }), "535", "all", {}, "en"));
  assert.ok(matchesRow(p31, "p31 normale", "all", {}, "fr")); // a code is a term like any other
  assert.ok(matchesRow(row({ vendor_codes: undefined }), "normal", "all", {}, "en")); // a server without codes
  // sorted by code: numbers in order, rows without code last both ways, the menus' order without a sort
  const rows = [none, p31, i35, p9];
  assert.deepEqual(sortByCode(rows, "asc").map((r) => r.key), ["i35", "p9", p31.key, "none"]);
  assert.deepEqual(sortByCode(rows, "desc").map((r) => r.key), [p31.key, "p9", "i35", "none"]);
  assert.equal(sortByCode(rows, ""), rows);
  // the tooltip: the scheme, with its document; one line per code when the schemes differ
  assert.equal(codeTitle(p31, "fr"), "Automate de la chaudière WTC-GB, document 83251704");
  const two = row({ vendor_codes: [{ code: "593", scheme: "wcm-ka-3", document: null,
    scheme_label: { en: "WCM-KA 3.0 system manager" } }, { code: "P31", ...boiler }] });
  assert.equal(codeText(two), "593, P31");
  assert.equal(codeTitle(two, "en"), "593: WCM-KA 3.0 system manager\nP31: WTC-GB boiler automat, document 83251704");
  assert.equal(codeTitle(row({ vendor_codes: [{ code: "X", scheme: "later", document: null, scheme_label: {} as never }] }), "en"), "later");
  // report: a code column beside the setting and a note naming the schemes; CSV: code and scheme last
  const tree = {
    devices: [{ id: "boiler1", label: { en: "Boiler 1", fr: "Chaudière 1" },
      menus: [{ id: "settings", parent: "", label: { en: "Settings", fr: "Réglage" } }],
      rows: [row({ ...p31, kind: "setting", menu: "settings", label: { en: "Max flow", fr: "Départ maxi" } }),
        row({ key: "b", kind: "setting", menu: "settings" })] }],
  } as unknown as Tree;
  const report = reportRows(tree, {}, "en");
  assert.deepEqual(report.map((r) => [r.code, r.scheme]), [["P31", "WTC-GB boiler automat, document 83251704"], ["", ""]]);
  const csv = toCsv(report, "fr").split("\r\n");
  assert.equal(csv[0], "﻿Appareil;Menu;Réglage;Valeur;Unité;Plage (pas) ou choix;Inscriptible;Code constructeur;Numérotation du code");
  assert.ok(toCsv(report, "en").includes(",P31,WTC-GB boiler automat, document 83251704") === false); // quoted
  assert.ok(toCsv(report, "en").includes(',P31,"WTC-GB boiler automat, document 83251704"'));
  const page = reportHtml(report, "en", { title: "Settings", subtitle: "s" });
  assert.ok(page.includes("<th>Setting</th><th>Vendor code</th><th>Value</th>"));
  assert.ok(page.includes("<td>Max flow</td><td>P31</td>"));
  assert.ok(page.includes("Vendor codes: WTC-GB boiler automat, document 83251704."));
});

test("a fault number of the fault log with what the code list says it is", () => {
  const known = { codes: "W15/F15", label: { en: "Flow/return difference too large", fr: "Écart départ/retour trop élevé" } };
  assert.equal(faultCode(15, known, "fr"), "15 (W15/F15 – Écart départ/retour trop élevé)");
  assert.equal(faultCode(15, known, "de"), "15 (W15/F15 – Flow/return difference too large)");
  assert.equal(faultCode(181, { codes: "181", label: { en: "Communication fault" } }, "en"), "181 – Communication fault");
  assert.equal(faultCode(99, null, "en"), "99"); // in no list, or a metadata before 1.6.0
  assert.equal(faultCode(0, undefined, "en"), "0");
  assert.equal(faultCode(null, null, "en"), "-");
});

test("a change of the write journal: device, setting and day, before -> after, read back, frames, user", () => {
  const entry = {
    key: "fs1/heating1", day: 7, device: { en: "Room unit 1", fr: "Commande à distance 1" },
    label: { en: "Heating program 1", fr: "Programme de chauffage 1" }, time: 0, before: "06:00-22:00",
    after: "02:00-02:15", frames: ["ff1550"], read_back: "02:00-02:15", result: "read back ok",
    result_text: "relu correct", user: "Admin",
  };
  assert.deepEqual(journalLine(entry, "fr"), {
    what: "Commande à distance 1 — Programme de chauffage 1 — Dimanche", change: "06:00-22:00 → 02:00-02:15",
    read_back: "02:00-02:15", result: "relu correct", frames: "ff1550", user: "Admin",
  });
  const clock = journalLine({ ...entry, key: "broadcast/Datetime", day: null, device: null, label: null, before: null,
    after: "10:31:00", frames: [], read_back: null, user: null }, "en");
  assert.deepEqual([clock.what, clock.change, clock.read_back, clock.frames, clock.user],
    ["broadcast/Datetime", "10:31:00", "—", "—", "—"]);
});

test("a room unit that sends no room temperature: about -100, so anything below -50 reads no sensor", () => {
  const room = row({ key: "em1/HcMode/roomtemp", message: "em1/HcMode", absent: -100, absent_below: -50 });
  assert.equal(formatValue(room, { values: ["-99.3"], when: 0 }, "en"), t("en", "no_sensor"));
  assert.equal(formatValue(room, { values: ["-100.000"], when: 0 }, "en"), t("en", "no_sensor"));
  assert.equal(formatValue(room, { values: ["-49.5"], when: 0 }, "en"), "-49.5 °C");
  assert.equal(formatValue(room, { values: ["23.301"], when: 0 }, "en"), "23.301 °C");
  assert.ok(!noneSent(row(), "-99.3"), "a field without the rule shows what it reads");
  assert.ok(!noneSent(room, "-"));
});

test("a setting that reads its off value (the frost protection limit's 1.0): off, and an empty edit field", () => {
  const frost = row({
    key: "fs1/FrostProtectionLimitTemp/value", message: "fs1/FrostProtectionLimitTemp", absent: -100, off: 1,
    range: { min: -20, max: 0, step: 0.5 },
  });
  const off = { values: ["1.0"], when: 0 };
  assert.ok(isOff(frost, "1.0") && isOff(frost, "1") && !isOff(frost, "0.0") && !isOff(frost, "") && !isOff(frost, "-"));
  assert.ok(!isOff(row(), "1.0"), "a field without the key reads its value");
  assert.equal(formatValue(frost, off, "en"), "off");
  assert.deepEqual(["fr", "de", "nl"].map((lang) => formatValue(frost, off, lang)), ["arrêt", "aus", "uit"]);
  assert.equal(formatValue(frost, { values: ["-2.5"], when: 0 }, "en"), "-2.5 °C");
  assert.equal(initialDraft(frost, off), ""); // 1.0 is outside -20 to 0: never offered as the start value
  assert.equal(initialDraft(frost, { values: ["-2.5"], when: 0 }), "-2.5");
});

test("the report says off and no sensor as the panel does; what a snapshot compares stays the raw value", () => {
  const tree = {
    devices: [{ id: "room1", label: { en: "Room unit 1" }, menus: [{ id: "settings", parent: null, label: { en: "Settings" } }],
      rows: [row({ key: "frost", off: 1 }), row({ key: "sensor", absent: -40, messages: ["fs1/X"] })], programs: [] }],
  } as unknown as Tree;
  const readings = { "em2/RoomNormalTemp": { values: ["1.0"], when: 0 }, "fs1/X": { values: ["-40.0"], when: 0 } };
  assert.deepEqual(reportRows(tree, readings, "en").map((r) => [r.key, r.value, r.unit, r.raw]),
    [["frost", "off", "", "1.0"], ["sensor", "no sensor", "", "-40.0"]]);
});

test("the card: the write switch of the program's own installation when there are several", () => {
  const entity = (entity_id: string, device_id: string, translation_key: string) =>
    ({ entity_id, device_id, translation_key, platform: "weishaupt" });
  const entities = {
    "switch.a": entity("switch.a", "da", "writes"), "switch.b": entity("switch.b", "db", "writes"),
    "sensor.p": entity("sensor.p", "room", "room_heating1"),
  };
  const states = { "switch.a": { state: "on", attributes: {} }, "switch.b": { state: "off", attributes: {} } };
  const devices = { da: { config_entries: ["one"] }, db: { config_entries: ["two"] }, room: { config_entries: ["two"] } };
  assert.equal(writeSwitch(entities, states, "sensor.p", devices)?.entity_id, "switch.b");
  assert.equal(writeSwitch(entities, states, "sensor.p", { ...devices, room: { config_entries: ["one"] } })?.on, true);
  // an installation whose writes are not enabled has no switch: never another one's
  assert.equal(writeSwitch(entities, states, "sensor.p", { ...devices, room: { config_entries: ["three"] } }), null);
});

test("a number the integration gives as a text: with the decimal mark of the language, any other text as it is", () => {
  assert.equal(decimalMarks("21.5 °C", "fr"), "21,5 °C");
  assert.equal(decimalMarks("-10.0 à -1.0 °C, pas de 0.5", "fr"), "-10,0 à -1,0 °C, pas de 0,5");
  assert.equal(decimalMarks("21.5 °C", "en"), "21.5 °C");
  for (const text of ["2 min", "-", "06:30-18:00, 19:00-21:00", "12.01.2027", "Programme 1.5", "2 à 40, pas de 1"]) {
    assert.equal(decimalMarks(text, "de"), text);
  }
});

test("a fault number in place of the operating phase is shown with its meaning", () => {
  const row = { index: 1, values: { BurnerOff: { en: "Burner off" } }, unit: null, off: null, absent: null } as unknown as Parameters<typeof formatValue>[0];
  const fault = { index: 1, code: "W33", text: "W33 – Flue gas" };
  assert.equal(formatValue(row, { values: ["1", "33"], when: 0, fault }, "en"), "W33 – Flue gas");
  assert.equal(formatValue(row, { values: ["1", "13"], when: 0 }, "en"), "13");
  assert.equal(formatValue(row, { values: ["1", "BurnerOff"], when: 0 }, "en"), "Burner off");
});

test("a write that failed: \"not written\" only before an error that does not say itself whether it was sent", () => {
  const unknown = "It is not certain whether em2/RoomNormalTemp was written (timeout). Check the value before trying again.";
  for (const code of ["write_failed", "write_unknown", "no_read_back", "boiler_doubtful", "boiler_busy"]) {
    assert.equal(failureText("en", code, unknown), unknown);
    assert.equal(failureText("en", code, unknown, "Monday"), `Monday: ${unknown}`);
  }
  for (const code of ["value_not_writable", "linked_unknown", "off_step", undefined]) {
    assert.equal(failureText("en", code, "refused"), "Not written: refused");
    assert.equal(failureText("en", code, "refused", "Monday"), "Monday: not written: refused");
  }
});
