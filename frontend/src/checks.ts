// The page Checks, without its drawing: which values can be compared with the display, whether what the owner typed is
// what was read, and the text for the issue. The owner types first and sees the value read afterwards. The questions of the
// definitions come first, five at a time (`weishaupt/panel/questions`); any other value can be chosen.

import { decimalMark, formatValue, label, NOT_AVAILABLE, noneSent, isOff } from "./format.ts";
import type { Device, Labels, Reading, Row, Tree } from "./types.ts";

export const ISSUE_URL = "https://github.com/aghulas/weishaupt-ebus/issues/new";
export const ISSUE_TEMPLATE = "field-check.yml"; // of the workbench; its fields: devices, results
export const QUESTIONS_AT_ONCE = 5;
export const URL_LIMIT = 6000; // characters of the link, as the installation report's

export interface CheckRead {
  at: string | null;
  raw: string | null;
  raws?: Record<string, string>; // of every field of the message, for a question on several
  answer: string | null;
  error: string | null;
}

/** What weishaupt/panel/check answers. */
export interface CheckAnswer {
  key: string;
  address: string | null;
  device: { manufacturer: string | null; ident: string | null; software: string | null; hardware: string | null } | null;
  telegram: string | null;
  reads: CheckRead[];
  versions: Record<string, string>;
  time: number;
}

/** same: what the display showed. different. moved: the value changed between the reads and what was typed is not in
 * between. not_comparable: the display uses other words or numbers than the definitions (HA for "on"), so nothing can be said
 * here. no_answer: a read failed. not_shown: the owner does not find it on the display. */
export type Verdict = "same" | "different" | "moved" | "not_comparable" | "no_answer" | "not_shown";
/** Why a match proves little: a zero, no value, or one state of a list seen. */
export type Weak = "zero" | "no_value" | "one_state";

export interface CheckResult {
  row: Row;
  device: string; // in English, for the text
  typed: string;
  answer: CheckAnswer | null;
  verdict: Verdict;
  weak: Weak | null;
  question?: string; // the id of the question it answers
  scale?: Scale;
}

/** How a display shows a value: divided by `divide` and cut off, or less than one `step` above what is read. */
export interface Scale {
  divide?: number;
  step?: number;
}

/** A question of the definitions still to ask here (weishaupt/panel/questions). */
export interface Question {
  id: string;
  device: string;
  level: string;
  ask: Labels;
  rows: string[]; // asked together, all of one message
  divide: Record<string, number>;
  step: Record<string, number>;
  again: boolean; // answered before by a value that proves little
}

/** An answer as it goes into the issue: kept by the integration for a question, made from the results otherwise. */
export interface Sent {
  device: string;
  lines: string[];
  about: string[]; // the device and the versions
}

export interface Answered extends Sent {
  id: string;
  ask: Labels | null;
  weak: boolean;
  time: number;
}

export interface Questions {
  open: Question[];
  answered: Answered[];
}

/** A question with its device and rows; the installer's only when they ask for them, none whose rows the page lacks. */
export interface Asked {
  question: Question;
  device: Device;
  rows: Row[];
}

export function askable(tree: Tree, open: Question[], installer: boolean): Asked[] {
  return open.filter((q) => q.level === "display" || q.level === "user" || (installer && q.level === "installer")).flatMap((question) => {
    const device = tree.devices.find((d) => d.id === question.device);
    const rows = question.rows.map((key) => device?.rows.find((r) => r.key === key));
    return device && rows.length && rows.every((r) => r) ? [{ question, device, rows: rows as Row[] }] : [];
  });
}

const fieldOf = (row: Row): string => row.key.slice(row.key.lastIndexOf("/") + 1);

/** The results of one question: one per value asked. A value left empty was not found; without `answer`, none was. */
export function questionResults(asked: Asked, typed: string[], answer: CheckAnswer | null): CheckResult[] {
  const { question, device, rows } = asked;
  return rows.map((row, i) => {
    const base = { row, device: label(device.label, "en"), typed: (typed[i] ?? "").trim(), question: question.id };
    if (!answer || !base.typed) return { ...base, answer: null, verdict: "not_shown" as const, weak: null };
    const field = fieldOf(row);
    const scale: Scale = { divide: question.divide[field], step: question.step[field] };
    const reads = answer.reads.map((r) => ({ ...r, raw: r.raws?.[field] ?? null }));
    return { ...base, answer: { ...answer, key: row.key, reads }, verdict: verdict(row, base.typed, reads, scale),
      weak: weakness(row, reads, scale.divide), scale };
  });
}

/** What becomes of a question: `retry` asks it again now, `weak` later, after the others; `done` never again. An answer
 * that cannot be compared here is kept for whoever reads the issue, and does not close its question. */
export function outcome(results: CheckResult[]): "retry" | "weak" | "done" {
  if (results.some((r) => r.verdict === "moved" || r.verdict === "no_answer")) return "retry";
  return results.some((r) => r.verdict === "not_comparable" || (r.weak && r.verdict === "same")) ? "weak" : "done";
}

/** The values of a device that can be asked at once: the hypotheses first, then the established ones. Of a
 * hypothesis, only one the owner can find: never a code of the manufacturer's or the specialist's level, and the
 * installer's level when they ask for it. */
export function checkable(device: Device, installer: boolean): Row[] {
  const rows = device.rows.filter((row) => row.read && !row.passive);
  const offered = (row: Row): boolean => {
    const level = row.compare?.level;
    return level === "display" || level === "user" || (installer && level === "installer");
  };
  return [...rows.filter((r) => r.experimental && offered(r)), ...rows.filter((r) => !r.experimental)];
}

/** The number typed, whatever its decimal mark and unit, and the number of its decimals. */
export function typedNumber(text: string): { value: number; decimals: number } | null {
  const match = /^\s*([+\-\u2212]?\s*\d+)(?:[.,](\d+))?\s*(?:[^\d\s.,:/-][^\d]*)?$/.exec(text);
  if (!match) return null;
  const whole = match[1].replace(/\s/g, "").replace("\u2212", "-");
  return { value: Number(match[2] ? `${whole}.${match[2]}` : whole), decimals: match[2]?.length ?? 0 };
}

const plain = (text: string): string => text.trim().toLowerCase().replace(/\s+/g, " ");

/** The minutes of a time of day, 06:30, 6.30 or 06:30:00. */
function minutes(text: string): number | null {
  const match = /^\s*(\d{1,2})[:.h](\d{2})(?::\d{2})?\s*$/.exec(text);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

/** Whether `typed` is the text of a value: ebusd's name or one of the labels of the list, or the same text. */
function sameText(row: Row, raw: string, typed: string): boolean {
  const names = [raw, ...Object.values(row.values?.[raw] ?? {})];
  return names.some((name) => name !== undefined && plain(name) === plain(typed));
}

/** "different" only between two things of a kind: two choices of a list, two numbers, two times. Any other text typed is not
 * comparable, whether or not the value moved. */
export function verdict(row: Row, typed: string, reads: CheckRead[], scale: Scale = {}): Verdict {
  const raws = reads.map((r) => r.raw);
  if (raws.length === 0 || raws.some((r) => r === null)) return "no_answer";
  const values = raws as string[];
  if (!scale.divide && values.some((raw) => sameText(row, raw, typed))) return "same";
  const apart = values.every((v) => v === values[0]) ? "different" : "moved";
  if (row.values) return Object.keys(row.values).some((choice) => sameText(row, choice, typed)) ? apart : "not_comparable";
  const [time, times] = [minutes(typed), values.map(minutes)];
  if (values.some((v) => v.includes(":"))) {
    if (time === null || times.some((m) => m === null)) return "not_comparable";
    return times.includes(time) ? "same" : apart;
  }
  const numbers = values.map((v) => (scale.divide ? Math.floor(Number(v) / scale.divide) : Number(v)));
  const wanted = typedNumber(typed);
  if (!wanted || values.some((v) => v.trim() === "") || numbers.some((n) => !Number.isFinite(n))) return "not_comparable";
  // a display rounds or cuts: less than one unit of the last digit typed, on either side of what was read
  const unit = 10 ** -wanted.decimals;
  const above = scale.step ? scale.step - 1 : 0; // the display may have gone on within the step
  const near = wanted.value > Math.min(...numbers) - unit + 1e-9 && wanted.value < Math.max(...numbers) + above + unit - 1e-9;
  return near ? "same" : apart;
}

export function weakness(row: Row, reads: CheckRead[], divide = 1): Weak | null {
  const raws = reads.map((r) => r.raw).filter((r): r is string => r !== null);
  if (raws.length === 0) return null;
  if (raws.every((raw) => raw === NOT_AVAILABLE || noneSent(row, raw) || isOff(row, raw))) return "no_value";
  if (row.values) return "one_state";
  return raws.every((raw) => raw.trim() !== "" && (divide > 1 ? Math.floor(Number(raw) / divide) : Number(raw)) === 0) ? "zero" : null;
}

/** A read as the panel shows it. */
export function shownRead(row: Row, read: CheckRead, language: string): string {
  if (read.raw === null) return "—";
  const values: string[] = [];
  values[row.index] = read.raw;
  return formatValue(row, { values } as unknown as Reading, language) ?? decimalMark(read.raw, language);
}

/** The name of a value in a language with its vendor codes, but those the label has already: "Outside sensor configured (P10)". */
export function codedName(row: Row, language: string): string {
  const name = label(row.label, language);
  const codes = row.vendor_codes?.map((c) => c.code) ?? [];
  const missing = [...new Set(codes.length ? codes : row.compare?.code ? [row.compare.code] : [])].filter((code) => {
    const word = code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return !new RegExp(`(?:^|[^\\w.])${word}(?!\\w|[.]\\w)`, "i").test(name); // P1 is not in "(P10)"
  });
  return missing.length ? `${name} (${missing.join(", ")})` : name;
}

export const oneLine = (text: string): string => text.replace(/[`|\r\n]+/g, " ").trim();

/** One result in English, whatever the language of the panel: for the issue, read by its maintainers. */
export function resultLines(result: CheckResult): string[] {
  const { row, answer } = result;
  const id = [result.question, row.experimental].filter(Boolean).map((x) => `${x} `).join("");
  const head = `- ${id}\`${row.key}\` ${oneLine(codedName(row, "en"))}, ${oneLine(result.device)}`;
  if (result.verdict === "not_shown") return [`${head}: not found on the display`];
  const reads = (answer?.reads ?? []).map((r) =>
    r.raw === null ? "failed" : `${oneLine(shownRead(row, r, "en"))}${r.answer ? ` [${r.answer}]` : ""}`);
  const { divide, step } = result.scale ?? {};
  const scale = `${divide ? `, shown divided by ${divide}` : ""}${step ? `, read in steps of ${step}` : ""}`;
  const weak = result.weak && result.verdict !== "not_comparable" ? `, weak: ${{ zero: "zero", no_value: "no value", one_state: "one state seen" }[result.weak]}` : "";
  return [
    `${head}: display \`${oneLine(result.typed)}\`, read ${reads.join(" then ") || "-"}${scale}: **${result.verdict.replace("_", " ")}**${weak}`,
    ...(answer?.telegram ? [`  request \`${answer.telegram}\`, ${answer.reads[0]?.at ?? "?"}`] : []),
  ];
}

/** The device and the versions of one result, for the second field of the form. */
function aboutLines({ answer }: CheckResult): string[] {
  if (!answer) return [];
  const d = answer.device;
  const running = Object.entries(answer.versions).map(([name, version]) => `${name.replace("_", " ")} ${version}`).join(", ");
  return [...(d ? [`- ${answer.address} ${d.manufacturer ?? "?"} "${d.ident ?? ""}" SW ${d.software ?? "?"} HW ${d.hardware ?? "?"}`] : []),
    ...(running ? [`- ${running}`] : [])];
}

/** Results as they go into the issue; those of one question together. */
export function toSent(results: CheckResult[]): Sent {
  return { device: [...new Set(results.map((r) => r.device))].join(", "), lines: results.flatMap(resultLines),
    about: [...new Set(results.flatMap(aboutLines))] };
}

/** Each device once, then the versions. */
export function devicesText(sent: Sent[]): string {
  const lines = [...new Set(sent.flatMap((s) => s.about))];
  const device = (line: string): boolean => / SW \S+ HW /.test(line);
  return [...lines.filter(device), ...lines.filter((l) => !device(l))].join("\n");
}

const resultsText = (sent: Sent[]): string => sent.flatMap((s) => s.lines).join("\n");

/** What *Copy* puts in the clipboard, for a thread already open. */
export function fullText(sent: Sent[]): string {
  return [resultsText(sent), devicesText(sent)].filter(Boolean).join("\n\n");
}

/** Links to a new issue with the results filled in, as many as the length of a link needs. Nothing is sent: the owner
 * opens it, reads it and submits it. */
export function issueUrls(sent: Sent[]): string[] {
  const url = (part: Sent[]): string => `${ISSUE_URL}?${new URLSearchParams({
    template: ISSUE_TEMPLATE, title: `Field check: ${[...new Set(part.map((s) => s.device))].join(", ").slice(0, 120)}`,
    devices: devicesText(part), results: resultsText(part) })}`;
  const urls: string[] = [];
  let part: Sent[] = [];
  for (const one of sent) {
    if (part.length && url([...part, one]).length > URL_LIMIT) {
      urls.push(url(part));
      part = [];
    }
    part.push(one);
  }
  return part.length ? [...urls, url(part)] : urls;
}
