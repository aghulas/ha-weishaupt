// Pure functions of the panel: the words of the interface, values, ages, ranges, the week grid.
// No Lit and no DOM here, so that `node --test` runs them as they are.

import type {
  Days, Estimate, Follow, JobProgress, JournalEntry, Labels, Reading, RegistryEntry, Row, Tree, VendorCode,
} from "./types.ts";

export const NOT_AVAILABLE = "-"; // what ebusd answers for the replacement value of a type


import { label, languageOf, localeOf, t, LABEL_ONLY_LANGUAGES, STRINGS, WEEKDAYS } from "./strings.ts";
export { label, languageOf, localeOf, t, LABEL_ONLY_LANGUAGES, STRINGS, WEEKDAYS };

/** The errors of a write that say themselves whether it was sent: "not written" before one would repeat it, or deny it. */
const SAYS_ITSELF = ["write_failed", "write_unknown", "no_read_back", "boiler_doubtful", "boiler_state_unreadable",
  "boiler_write_running", "boiler_busy", "boiler_fault", "boiler_dhw", "boiler_status_unknown", "boiler_check_byte", "boiler_store_differs", "boiler_damper"];

/** The words of a write that failed, for a setting, a program or (`day`) one day of a program. */
export function failureText(lang: string, code: string | undefined, message: string, day?: string): string {
  if (code && SAYS_ITSELF.includes(code)) return day ? `${day}: ${message}` : message;
  return day ? t(lang, "card_failed_day", { day, message }) : t(lang, "not_written", { message });
}

/** Whether a raw value is the device's "no sensor" (the exact value the definitions give) or, for the few fields that
 * have one, below the value under which nothing was sent (a room unit's room temperature, about -100). */
export function noneSent(row: Pick<Row, "absent" | "absent_below">, raw: string): boolean {
  const value = Number(raw);
  if (raw === "" || !Number.isFinite(value)) return false;
  if (row.absent !== null && row.absent !== undefined && value === row.absent) return true;
  return row.absent_below !== null && row.absent_below !== undefined && value < row.absent_below;
}

/** Whether a raw value is the one a setting holds for "off", outside its range (definitions 3.9.0 and later: the
 * room units' frost protection limit, 1.0). */
export function isOff(row: Pick<Row, "off">, raw: string): boolean {
  const value = Number(raw);
  return raw !== "" && Number.isFinite(value) && row.off !== null && row.off !== undefined && value === row.off;
}

/** A number as the device gave it, digit for digit (`21.0` keeps its zero), with the decimal mark of the language. */
export function decimalMark(raw: string, language: string): string {
  return /^-?\d+\.\d+$/.test(raw) && language !== "en" ? raw.replace(".", ",") : raw;
}

/** A text of the integration that is a number, with its unit or its range (`21.5 °C`, `15.0 to 35.0 °C, step 0.5`), with
 * the decimal mark of the language. Any other text (a label, a time, ranges of a day) stays as it is. */
export function decimalMarks(text: string, language: string): string {
  if (language === "en" || !/^-?\d+\.\d+(?![\d.])/.test(text)) return text;
  return text.replace(/(^|[^\d.])(\d+)\.(\d+)(?![\d.])/g, "$1$2,$3");
}

/** The value of a row as the device holds it: a value-list entry by its label, a number with its unit; "off" for
 * the value a setting holds for off. */
export function formatValue(row: Row, reading: Reading | null | undefined, language: string): string | null {
  if (!reading) return null;
  const raw = reading.values[row.index];
  if (raw === undefined) return null;
  if (raw === NOT_AVAILABLE) return t(language, "not_available");
  if (noneSent(row, raw)) return t(language, "no_sensor");
  if (isOff(row, raw)) return t(language, "setting_off");
  if (row.values) {
    const entry = row.values[raw];
    // a boiler puts the number of a fault in place of its operating phase
    return entry ? label(entry, language) : reading.fault?.index === row.index ? reading.fault.text : raw;
  }
  const text = decimalMark(raw, language);
  return row.unit ? `${text} ${row.unit}` : text;
}

/** A description that only repeats the name ("température de départ (valeur d'information i35)" under
 * "Température de départ (i35)") is not shown. */
export function redundant(description: string, name: string): boolean {
  const stem = (text: string): string => text.split(" (")[0].trim().toLowerCase();
  return !description || stem(description) === stem(name);
}

/** The reading of a row: of the first of its messages that has one (a register read by two messages). */
export function readingOf(row: Row, readings: Record<string, Reading | null>): Reading | null {
  for (const key of row.messages ?? [row.message]) {
    const found = readings[key];
    if (found) return found;
  }
  return null;
}

/** The messages not read, one line each, except those of a device not on the bus: one line per circuit. */
export function notUsable(items: { key: string; reason: string }[], language: string): string[] {
  const absent = new Map<string, number>();
  const lines: string[] = [];
  for (const item of items) {
    if (item.reason === "device_absent") {
      const circuit = item.key.split("/")[0];
      absent.set(circuit, (absent.get(circuit) ?? 0) + 1);
    } else lines.push(`${item.key}: ${t(language, `reason_${item.reason}`)}`);
  }
  for (const [circuit, n] of absent) lines.push(t(language, "absent_circuit", { circuit, n }));
  return lines;
}

/** What the edit field of a setting starts with: only ever the value read from the device (a choice: its raw
 * value). Nothing read yet, not available, or off (outside the range, never written): an empty field, and Write
 * stays disabled until a value is entered. */
export function initialDraft(row: Row, reading: Reading | null | undefined): string {
  const raw = reading?.values[row.index];
  if (raw === undefined || raw === "" || raw === NOT_AVAILABLE || isOff(row, raw)) return "";
  const options = row.writable?.options;
  if (options) {
    const found = options.find((o) => o.name === raw);
    return found ? String(found.raw) : "";
  }
  return Number.isNaN(Number(raw)) ? "" : raw;
}

/** Why a row has no value, when it has none. */
export function missingReason(row: Row): string {
  if (!row.read) return "not_loaded";
  if (!row.entity_id && !row.passive) return "not_listened";
  return "waiting";
}

/** From this many rows without a value, a table folds them in one line at its end. */
export const FOLD_FROM = 3;

/** The rows of a table in two parts: those shown at once, and those nothing reads, folded in one line. A setting
 * that can be changed here stays in view, read or not, as does a row `keep` holds (one being changed). All are shown
 * when nothing else would be left, or when folding would gain nothing. */
export function foldUnread(
  rows: Row[], readings: Record<string, Reading | null>, keep: (row: Row) => boolean = () => false,
): { shown: Row[]; folded: Row[] } {
  const unread = (row: Row): boolean => readingOf(row, readings) === null && missingReason(row) !== "waiting"
    && !row.writable?.offered && !keep(row);
  const folded = rows.filter(unread);
  if (folded.length < FOLD_FROM || folded.length === rows.length) return { shown: rows, folded: [] };
  return { shown: rows.filter((row) => !unread(row)), folded };
}

export function formatAge(seconds: number, language: string): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 90) return t(language, "seconds_ago", { n: s });
  if (s < 90 * 60) return t(language, "minutes_ago", { n: Math.round(s / 60) });
  if (s < 36 * 3600) return t(language, "hours_ago", { n: Math.round(s / 3600) });
  return t(language, "days_ago", { n: Math.round(s / 86400) });
}

/** A number in the language's way: decimal comma in French, German and Dutch, and a real minus sign (−10, not -10). */
export function formatNumber(value: number, language: string): string {
  return new Intl.NumberFormat(localeOf(language), { maximumFractionDigits: 3, useGrouping: false })
    .format(value)
    .replace("-", "\u2212");
}

/** The range of a setting: `−10 … −1 °C (0,5)`. A choice has none (its entries are its allowed values). */
export function rangeText(
  range: { min: number | null; max: number | null; step: number | null } | null | undefined,
  unit: string | null,
  language: string,
): string {
  if (!range || (range.min == null && range.max == null)) return "";
  const n = (v: number | null): string => (v == null ? "…" : formatNumber(v, language));
  const bounds = `${n(range.min)} … ${n(range.max)}${unit ? ` ${unit}` : ""}`;
  return range.step ? `${bounds} (${formatNumber(range.step, language)})` : bounds;
}

export function formatRange(row: Row, language = "en"): string {
  if (row.values || row.writable?.options) return ""; // a choice: no numeric range
  return rangeText(row.range, row.unit, language);
}

export const SLOTS = 3; // ranges a day holds
export const QUARTER = 15;

/** A day as typed (`06:30-18:00, 19:00-21:00`, `-` or nothing for none) -> its ranges in minutes, sorted, or the
 * key of what is wrong (the integration checks it again and has the last word). */
export function parseDay(text: string): { ranges: [number, number][] } | { error: string } {
  const trimmed = text.trim();
  if (trimmed === "" || trimmed === "-") return { ranges: [] };
  const ranges: [number, number][] = [];
  for (const part of trimmed.split(",")) {
    const match = /^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$/.exec(part);
    if (!match) return { error: "day_format" };
    const [h1, m1, h2, m2] = match.slice(1).map(Number);
    const start = h1 * 60 + m1;
    const end = h2 * 60 + m2;
    if ([m1, m2].some((m) => m % QUARTER) || start > 1440 || end > 1440 || m1 > 45 || m2 > 45) {
      return { error: "day_quarter" };
    }
    if (start >= end) return { error: "day_order" };
    ranges.push([start, end]);
  }
  if (ranges.length > SLOTS) return { error: "day_too_many" };
  ranges.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < ranges.length; i++) if (ranges[i][0] < ranges[i - 1][1]) return { error: "day_overlap" };
  return { ranges };
}

export function clockText(minutesOfDay: number): string {
  const h = Math.floor(minutesOfDay / 60);
  const m = minutesOfDay % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Ranges in minutes -> the text of a day, as the integration writes it. */
export function formatDay(ranges: [number, number][]): string {
  return ranges.length ? ranges.map(([a, b]) => `${clockText(a)}-${clockText(b)}`).join(", ") : "-";
}

/** A range dragged on the bar of a day (from and to as fractions of the day, either order), in quarters of an hour. */
export function dragRange(from: number, to: number): [number, number] {
  const q = (f: number): number => Math.round((Math.min(1, Math.max(0, f)) * 1440) / QUARTER) * QUARTER;
  const start = Math.min(q(from), q(to));
  let end = Math.max(q(from), q(to));
  if (end === start) end = Math.min(1440, start + 60); // a click: one hour
  return [start, end];
}

/** A range dragged on the bar of a day (from and to as fractions of the day, either order), in quarters of an
 * hour, added to the day: ranges it overlaps are merged into it. Null when the day would hold more than three. */
export function addDragged(ranges: [number, number][], from: number, to: number): [number, number][] | null {
  let [start, end] = dragRange(from, to);
  const kept: [number, number][] = [];
  for (const [a, b] of ranges) {
    if (a <= end && b >= start) {
      start = Math.min(start, a);
      end = Math.max(end, b);
    } else kept.push([a, b]);
  }
  const out = [...kept, [start, end] as [number, number]].sort((x, y) => x[0] - y[0]);
  return out.length > SLOTS ? null : out;
}

/** "06:30" -> minutes since midnight; "24:00" -> 1440. */
export function minutes(time: string): number {
  const [h, m] = time.split(":").map((part) => Number(part));
  return h * 60 + (m || 0);
}

/** The bars of a day in the week grid: left and width in percent of the day. */
export function bars(ranges: string[][]): { left: number; width: number; text: string }[] {
  return ranges.map(([from, to]) => {
    const start = minutes(from);
    const end = minutes(to);
    return {
      left: (start / 1440) * 100,
      width: (Math.max(0, end - start) / 1440) * 100,
      text: `${from}-${to}`,
    };
  });
}

/** The menus of a device as a tree in their order: [menu, depth]. */
export function menuTree<M extends { id: string; parent: string }>(menus: M[]): [M, number][] {
  const out: [M, number][] = [];
  const visit = (parent: string, depth: number): void => {
    for (const menu of menus.filter((m) => m.parent === parent)) {
      out.push([menu, depth]);
      visit(menu.id, depth + 1);
    }
  };
  visit("", 0);
  // a menu whose parent is not shown still appears, at the top
  for (const menu of menus) if (!out.some(([m]) => m.id === menu.id)) out.push([menu, 0]);
  return out;
}

// ---- the report of the settings and its CSV ---------------------------------------------------------------------

export interface ReportRow {
  key: string; // the row's key: what a settings snapshot is compared by
  raw: string | null; // the value as ebusd reads it, null while not read or not available
  device: string;
  menu: string;
  label: string;
  value: string;
  unit: string;
  range: string;
  writable: string;
  code: string; // the vendor codes, ", " between them
  scheme: string; // the labels of their schemes, in the same order, each once
}

/** Every setting of the installation, device by device in the order of the menus: device, menu (with its parent
 * menus), label, value as read (empty when not read), unit, range and step, writable (and its class) or not. The
 * definitions carry no factory values yet: the report says so instead of a column. */
export function reportRows(tree: Tree, readings: Record<string, Reading | null>, language: string): ReportRow[] {
  const out: ReportRow[] = [];
  for (const device of tree.devices) {
    const menus = new Map(device.menus.map((m) => [m.id, m]));
    const path = (id: string): string => {
      const names: string[] = [];
      for (let menu = menus.get(id); menu; menu = menus.get(menu.parent)) names.unshift(label(menu.label, language));
      return names.join(" › ");
    };
    const order = new Map(menuTree(device.menus).map(([m], i) => [m.id, i]));
    const rows = device.rows
      .filter((row) => row.kind === "setting")
      .sort((a, b) => (order.get(a.menu) ?? 999) - (order.get(b.menu) ?? 999));
    for (const row of rows) {
      const reading = readingOf(row, readings);
      const raw = reading?.values[row.index];
      // a blank never stands for a value: a value not read says why, as the panel does
      let value: string;
      let unit = row.values ? "" : (row.unit ?? "");
      if (raw !== undefined && (noneSent(row, raw) || isOff(row, raw))) {
        value = formatValue(row, reading, language)!;
        unit = "";
      } else if (raw === undefined) value = t(language, missingReason(row));
      else if (raw === NOT_AVAILABLE) value = t(language, "not_available");
      else value = row.values ? label(row.values[raw], language) || raw : raw;
      const choice = row.values || row.writable?.options;
      const range = row.writable?.minimum != null
        ? { min: row.writable.minimum, max: row.writable.maximum, step: row.writable.step }
        : row.range;
      const entries = (row.writable?.options ?? []).map((o) => label(o.label, language));
      const allowed = entries.length
        ? row.type === "TTQ" // a time of day: every quarter of an hour from the first to the last
          ? `${entries[0]} … ${entries[entries.length - 1]}`
          : entries.join(", ")
        : row.values
          ? Object.values(row.values).map((v) => label(v, language)).join(", ")
          : "";
      out.push({
        key: row.key,
        raw: raw === undefined || raw === NOT_AVAILABLE ? null : raw,
        device: label(device.label, language),
        menu: path(row.menu),
        label: label(row.label, language),
        value,
        unit,
        range: choice ? allowed : rangeText(range, null, language),
        writable: row.writable ? t(language, row.writable.risk) : t(language, "read_only"),
        code: codeText(row),
        scheme: [...new Set((row.vendor_codes ?? []).map((c) => schemeText(c, language)))].join(", "),
      });
    }
  }
  return out;
}

// the CSV keeps its first seven columns as before the codes; the code and its scheme come last
type Column = Exclude<keyof ReportRow, "key" | "raw">;
const COLUMNS: Column[] = ["device", "menu", "label", "value", "unit", "range", "writable", "code", "scheme"];
// the printed report: the code beside the setting, its scheme in a note under each device
const PRINTED: Column[] = ["menu", "label", "code", "value", "unit", "range", "writable"];

export function reportHeaders(language: string): string[] {
  return COLUMNS.map((c) => t(language, `col_${c}`));
}

/** The rows as CSV: comma-separated in English, semicolon-separated in French, German and Dutch (as spreadsheets of
 * those languages expect, the comma being the decimal separator there; values keep the device's decimal point),
 * quoted, with a byte-order mark so that spreadsheets read the accents. */
export function toCsv(rows: ReportRow[], language: string): string {
  return csvText([reportHeaders(language), ...rows.map((row) => COLUMNS.map((c) => row[c]))], language);
}

/** Lines of cells as the panel's CSV files: the separator of the language, quoted where needed, CRLF, a byte-order
 * mark (see toCsv). */
export function csvText(lines: string[][], language: string): string {
  const separator = language === "en" ? "," : ";";
  const quote = (text: string): string =>
    text.includes(separator) || /["\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  return "\ufeff" + lines.map((line) => line.map(quote).join(separator)).join("\r\n") + "\r\n";
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** A self-contained page of the report, printed by the browser: a table per device, headers repeated on each
 * printed page, no colour needed. */
export function reportHtml(rows: ReportRow[], language: string, heading: { title: string; subtitle: string }): string {
  const devices = [...new Set(rows.map((r) => r.device))];
  const headers = PRINTED.map((c) => t(language, `col_${c}`));
  const tables = devices.map((device) => {
    const own = rows.filter((r) => r.device === device);
    const schemes = [...new Set(own.flatMap((r) => (r.scheme ? r.scheme.split(", ") : [])))];
    const note = schemes.length
      ? `<p>${escapeHtml(t(language, "report_codes", { schemes: schemes.join(", ") }))}</p>`
      : "";
    return `<section><h2>${escapeHtml(device)}</h2><table><thead><tr>${headers
      .map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead><tbody>${own
      .map((r) => `<tr>${PRINTED.map((c) => `<td>${escapeHtml(r[c])}</td>`).join("")}</tr>`).join("")}</tbody></table>${note}</section>`;
  });
  return `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><title>${escapeHtml(heading.title)}</title>
<style>
@page{size:A4;margin:15mm 12mm}
body{font:10pt system-ui,sans-serif;margin:16px;color:#000;background:#fff}
h1{font-size:15pt;margin:0 0 4px}h2{font-size:12pt;margin:16px 0 6px}p{margin:0 0 8px;color:#333}
table{border-collapse:collapse;width:100%;table-layout:auto}
th,td{border:1px solid #999;padding:4px 7px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
th{background:#eee}thead{display:table-header-group}tfoot{display:table-footer-group}
tr,td,th{break-inside:avoid;page-break-inside:avoid}
@media print{body{margin:0}h2{break-after:avoid;page-break-after:avoid}th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body><h1>${escapeHtml(heading.title)}</h1><p>${escapeHtml(heading.subtitle)}</p>${tables.join("")}
<p>${escapeHtml(t(language, "report_no_factory"))}</p></body></html>`;
}

/** What a "Read now" queued: only the requests really sent, their time, and the reads already waiting before them
 * (the first pass after a start, the reader's queue). */
export function queuedText(estimate: Estimate, language: string): string {
  if (estimate.queued === 0) return t(language, "read_nothing");
  const own = t(language, estimate.queued === 1 ? "read_queued_one" : "read_queued_n", {
    n: estimate.queued, s: estimate.seconds,
  });
  if (estimate.ahead === 0) return own;
  const minutes = estimate.wait >= 90 ? Math.round(estimate.wait / 60) : 0;
  const wait = minutes ? t(language, "about_min", { n: minutes }) : t(language, "about_s", { n: estimate.wait });
  return `${own} ${t(language, estimate.first_pass ? "read_after_first_pass" : "read_after_queue", {
    n: estimate.ahead, wait,
  })}`;
}

// ---- the dashboard card -------------------------------------------------------------------------------------------

/** The attribute keys of a program sensor: one per day, Monday first. */
export const DAY_KEYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

/** A program sensor's attributes (`06:30-18:00, 19:00-21:00` or `-` per day) as the days of the week grid; a day not
 * read yet (no attribute) or not readable is null. */
export function weekFromAttributes(attributes: Record<string, unknown>): Days {
  const days: Days = {};
  DAY_KEYS.forEach((key, i) => {
    const text = attributes[key];
    const parsed = typeof text === "string" ? parseDay(text) : null;
    days[String(i + 1)] = parsed && "ranges" in parsed
      ? parsed.ranges.map(([a, b]) => [clockText(a), clockText(b)])
      : null;
  });
  return days;
}

/** Whether a state is a program sensor of this integration: a sensor whose attributes are days, or (not read yet)
 * whose entity id names a program. */
export function isProgramSensor(entityId: string, attributes: Record<string, unknown>): boolean {
  if (!entityId.startsWith("sensor.")) return false;
  const days = DAY_KEYS.filter((k) => typeof attributes[k] === "string").length;
  const others = Object.keys(attributes).filter((k) => !DAY_KEYS.includes(k) && !["friendly_name", "icon", "edited_on"].includes(k));
  return (days > 0 && others.length === 0) || (days === 0 && /program/.test(entityId));
}

/** Minutes since midnight, for the mark of the present time. */
export function minutesNow(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

/** Monday 1 … Sunday 7, for the today mark. */
export function isoWeekday(date: Date): number {
  return ((date.getDay() + 6) % 7) + 1;
}

/** The program-day text entities of the program a sensor shows (same device, translation key `<sensor's>_<day>`):
 * day "1" … "7" -> entity id, or null when the program is not writable on its device (no such entities). */
export function dayTextEntities(entities: Record<string, RegistryEntry> | undefined, sensor: string):
  Record<string, string> | null {
  const own = entities?.[sensor];
  if (!entities || !own?.device_id || !own.translation_key) return null;
  const found: Record<string, string> = {};
  for (const entry of Object.values(entities)) {
    if (entry.platform !== "weishaupt" || entry.device_id !== own.device_id || !entry.entity_id.startsWith("text.")) {
      continue;
    }
    const day = DAY_KEYS.findIndex((key) => entry.translation_key === `${own.translation_key}_${key}`);
    if (day >= 0) found[String(day + 1)] = entry.entity_id;
  }
  return Object.keys(found).length === DAY_KEYS.length ? found : null;
}

/** The write switch of the integration and its counters, from its entity (translation key `writes`): with several
 * installations, the one of the config entry `beside` belongs to. */
export function writeSwitch(entities: Record<string, RegistryEntry> | undefined,
  states: Record<string, { state: string; attributes: Record<string, unknown> }>,
  beside?: string, devices?: Record<string, { config_entries?: string[] }>):
  { entity_id: string; on: boolean; used: number | null; max: number | null } | null {
  const entriesOf = (e: RegistryEntry | undefined): string[] => (e?.device_id && devices?.[e.device_id]?.config_entries) || [];
  const own = entriesOf(beside ? entities?.[beside] : undefined);
  const entry = Object.values(entities ?? {}).find((e) => e.platform === "weishaupt" && e.translation_key === "writes"
    && (!own.length || entriesOf(e).some((id) => own.includes(id))));
  const state = entry ? states[entry.entity_id] : undefined;
  if (!entry || !state) return null;
  const n = (v: unknown): number | null => (typeof v === "number" ? v : null);
  return { entity_id: entry.entity_id, on: state.state === "on", used: n(state.attributes.writes_last_hour),
    max: n(state.attributes.max_writes_per_hour) };
}

// ---- reads on demand and following entities ---------------------------------------------------------------------

function duration(seconds: number, language: string): string {
  return seconds >= 90 ? t(language, "about_min", { n: Math.round(seconds / 60) }) : t(language, "about_s", { n: seconds });
}

/** What a read on demand would cost, before it is started: requests, their time at the reader's pace, and what they
 * would wait behind. */
export function priceText(estimate: Estimate, language: string): string {
  if (estimate.queued === 0) return t(language, "read_nothing");
  const own = t(language, estimate.queued === 1 ? "read_price_one" : "read_price_n", {
    n: estimate.queued, time: duration(estimate.seconds, language),
  });
  if (estimate.ahead === 0) return own;
  return `${own} ${t(language, estimate.first_pass ? "read_after_first_pass" : "read_after_queue", {
    n: estimate.ahead, wait: duration(estimate.wait, language),
  })}`;
}

/** Where a read on demand stands. A read sent to the bridge (`not_read` given, even null) ends with what the bridge
 * read now: its loop keeps every row up to date, followed or not. */
export function jobText(job: JobProgress, language: string): string {
  const bridge = job.not_read !== undefined;
  let text = job.stopped
    ? t(language, "job_stopped", { done: job.done, total: job.total, stopped: job.stopped })
    : job.ended
      ? t(language, bridge ? "bridge_job_done" : "job_done", { read: job.read, total: job.total })
      : t(language, "job_running", { done: job.done, total: job.total, read: job.read });
  if (job.no_answer) text += ` ${t(language, "bridge_no_answer", { n: job.no_answer })}`;
  return text;
}

/** What the bridge could not read in a read on demand, a line each: the row's label (`labelOf`, else the message key)
 * and why. A bridge before 0.2.0 does not say: one line with how many were left unread, once the read has ended. */
export function notReadLines(job: JobProgress, labelOf: (key: string) => string | undefined,
                             language: string): string[] {
  if (job.not_read === undefined) return [];
  if (job.not_read === null) {
    const unread = job.done - job.read - (job.no_answer ?? 0);
    return job.ended && unread > 0 ? [t(language, "bridge_unexplained", { n: unread })] : [];
  }
  return job.not_read.map((item) => {
    const reasonKey = `bridge_reason_${item.reason}`;
    const reason = STRINGS.en[reasonKey] ? t(language, reasonKey) : [item.reason, item.detail].filter(Boolean).join(": ");
    return `${labelOf(item.key) ?? item.key}: ${reason}`;
  });
}

/** The changes chosen in the panel (entity id -> followed or not), against the registry as the tree gave it: what to
 * enable, what to disable, and how many of those disabled are followed by default. */
export function followPlan(
  pending: Record<string, boolean>,
  follows: (Follow | null | undefined)[],
): { enable: string[]; disable: string[]; defaultsOff: number } {
  const known = new Map(follows.filter((f): f is Follow => !!f && !f.blocked).map((f) => [f.entity_id, f]));
  const enable: string[] = [];
  const disable: string[] = [];
  let defaultsOff = 0;
  for (const [entityId, wanted] of Object.entries(pending)) {
    const follow = known.get(entityId);
    if (!follow || follow.enabled === wanted) continue;
    if (wanted) enable.push(entityId);
    else {
      disable.push(entityId);
      if (follow.default) defaultsOff += 1;
    }
  }
  return { enable: enable.sort(), disable: disable.sort(), defaultsOff };
}

/** A choice of follow for a set of rows (follow all, follow none) on top of the pending ones: a row already as
 * wanted drops out of the pending changes. */
export function choose(
  pending: Record<string, boolean>,
  follows: (Follow | null | undefined)[],
  wanted: boolean,
): Record<string, boolean> {
  const next = { ...pending };
  for (const follow of follows) {
    if (!follow || follow.blocked) continue;
    if (follow.enabled === wanted) delete next[follow.entity_id];
    else next[follow.entity_id] = wanted;
  }
  return next;
}

// ---- search and quick filters -----------------------------------------------------------------------------------

export type RowFilter = "all" | "writable" | "followed" | "unread";

function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/** A vendor code as compared: without case and spaces ("P 31", "p31" and "P31" are one code). */
export function codeKey(text: string): string {
  return text.replace(/\s+/g, "").toLowerCase();
}

/** A fault number of the fault log as shown: the number, and what the code list of the definitions says it is,
 * "36 (F36 – System water pressure too low)", "181 – Room unit…" when the code is the number; the number alone
 * when no list knows it, "-" while unread. */
export function faultCode(code: number | null | undefined, fault: { codes: string; label: Labels } | null | undefined,
                          language: string): string {
  if (code === null || code === undefined) return "-";
  if (!fault) return String(code);
  const text = label(fault.label, language);
  return fault.codes === String(code) ? `${code} – ${text}` : `${code} (${fault.codes} – ${text})`;
}

/** The vendor codes of a row as shown: "P112", or "P141, 593" for several; empty without. */
export function codeText(row: Row): string {
  return (row.vendor_codes ?? []).map((c) => c.code).join(", ");
}

/** A scheme in words: its label, and the vendor document it numbers. */
export function schemeText(code: VendorCode, language: string): string {
  const name = label(code.scheme_label, language) || code.scheme;
  return code.document ? t(language, "code_title", { scheme: name, document: code.document }) : name;
}

/** The tooltip of a code cell: the scheme of each code (a code means something only in its scheme). */
export function codeTitle(row: Row, language: string): string {
  const codes = row.vendor_codes ?? [];
  const schemes = [...new Set(codes.map((c) => schemeText(c, language)))];
  return schemes.length === 1 ? schemes[0] : codes.map((c) => `${c.code}: ${schemeText(c, language)}`).join("\n");
}

export type CodeSort = "" | "asc" | "desc";

/** Rows ordered by their first vendor code (case- and space-insensitive, numbers in order: P9 before P31), rows
 * without a code last in both directions; "" keeps the order of the menus. The sort is stable. */
export function sortByCode(rows: Row[], direction: CodeSort): Row[] {
  if (!direction) return rows;
  const key = (row: Row): string => codeKey(row.vendor_codes?.[0]?.code ?? "");
  const sign = direction === "asc" ? 1 : -1;
  return rows
    .map((row, i) => ({ row, i, k: key(row) }))
    .sort((a, b) => {
      if (!a.k || !b.k) return (a.k ? 0 : 1) - (b.k ? 0 : 1) || a.i - b.i;
      return sign * a.k.localeCompare(b.k, "en", { numeric: true }) || a.i - b.i;
    })
    .map((x) => x.row);
}

// a query written as a lettered vendor code: one or two letters then digits, a space between or not (P31, p 31, i35)
const CODE_QUERY = /^[a-z]{1,2}\s*\d+$/;

/** Whether a row matches a free-text query (accent- and case-insensitive) and a quick filter. A query written as a
 * lettered code ("P 31", "p31") finds only the rows of that code (P31: not P315, not i31, not a name with "p" and
 * "31" in it); any other query is matched word by word against the name, the description, the keys, the register
 * and the codes, and also finds the rows whose code contains it without spaces ("535"). */
export function matchesRow(
  row: Row,
  query: string,
  filter: RowFilter,
  readings: Record<string, Reading | null>,
  language: string,
): boolean {
  if (filter === "writable" && (!row.writable || (row.edited_on && !row.writable.offered))) return false;
  if (filter === "followed" && !row.listened && !row.follow?.enabled) return false;
  if (filter === "unread" && readingOf(row, readings) !== null) return false;
  const terms = fold(query).trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const codes = (row.vendor_codes ?? []).map((c) => codeKey(fold(c.code)));
  const wanted = codeKey(fold(query));
  if (CODE_QUERY.test(fold(query).trim())) return codes.includes(wanted);
  if (codes.some((code) => code.includes(wanted))) return true;
  const haystack = fold([
    label(row.label, language),
    label(row.description, language),
    row.key,
    row.message,
    row.writable?.register ?? "",
    ...(row.vendor_codes ?? []).map((c) => c.code),
  ].join(" "));
  return terms.every((term) => haystack.includes(term));
}

/** A change of the write journal as a line of the panel's table (the time is formatted by the caller). */
export function journalLine(entry: JournalEntry, language: string): {
  what: string; change: string; read_back: string; result: string; frames: string; user: string;
} {
  const setting = label(entry.label, language) || entry.key;
  const device = label(entry.device, language);
  const day = entry.day ? ` — ${(WEEKDAYS[language] ?? WEEKDAYS.en)[entry.day - 1] ?? entry.day}` : "";
  return {
    what: `${device ? `${device} — ` : ""}${setting}${day}`,
    change: entry.before === null ? decimalMarks(entry.after, language)
      : `${decimalMarks(entry.before, language)} → ${decimalMarks(entry.after, language)}`,
    read_back: decimalMarks(entry.read_back ?? "—", language),
    result: entry.result_text,
    frames: entry.frames.join(", ") || "—",
    user: entry.user ?? "—",
  };
}
