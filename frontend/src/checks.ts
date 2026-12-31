// The page Checks, without its drawing: which values can be compared with the display, whether what the owner typed is
// what was read, and the text for the issue. The owner types first and sees the value read afterwards.

import { decimalMark, formatValue, label, NOT_AVAILABLE, noneSent, isOff } from "./format.ts";
import type { Device, Reading, Row } from "./types.ts";

export const ISSUE_URL = "https://github.com/aghulas/weishaupt-ebus/issues/new";
export const ISSUE_TEMPLATE = "field-check.yml"; // of the workbench; its fields: devices, results
export const URL_LIMIT = 6000; // characters of the link, as the installation report's

export interface CheckRead {
  at: string | null;
  raw: string | null;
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
 * between. no_answer: a read failed. not_shown: the owner does not find it on the display. */
export type Verdict = "same" | "different" | "moved" | "no_answer" | "not_shown";
/** Why a match proves little: a zero, no value, or one state of a list seen. */
export type Weak = "zero" | "no_value" | "one_state";

export interface CheckResult {
  row: Row;
  device: string; // in English, for the text
  typed: string;
  answer: CheckAnswer | null;
  verdict: Verdict;
  weak: Weak | null;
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

/** Whether `typed` is the text of a value: ebusd's name or one of the labels of the list, or the same text. */
function sameText(row: Row, raw: string, typed: string): boolean {
  const names = [raw, ...Object.values(row.values?.[raw] ?? {})];
  return names.some((name) => name !== undefined && plain(name) === plain(typed));
}

export function verdict(row: Row, typed: string, reads: CheckRead[]): Verdict {
  const raws = reads.map((r) => r.raw);
  if (raws.length === 0 || raws.some((r) => r === null)) return "no_answer";
  const values = raws as string[];
  if (values.some((raw) => sameText(row, raw, typed))) return "same";
  const still = values.every((v) => v === values[0]);
  const numbers = values.map(Number);
  const wanted = typedNumber(typed);
  if (!wanted || values.some((v) => v.trim() === "") || numbers.some((n) => !Number.isFinite(n))) return still ? "different" : "moved";
  // a display rounds or cuts: less than one unit of the last digit typed, on either side of what was read
  const unit = 10 ** -wanted.decimals;
  const near = wanted.value > Math.min(...numbers) - unit + 1e-9 && wanted.value < Math.max(...numbers) + unit - 1e-9;
  return near ? "same" : still ? "different" : "moved";
}

export function weakness(row: Row, reads: CheckRead[]): Weak | null {
  const raws = reads.map((r) => r.raw).filter((r): r is string => r !== null);
  if (raws.length === 0) return null;
  if (raws.every((raw) => raw === NOT_AVAILABLE || noneSent(row, raw) || isOff(row, raw))) return "no_value";
  if (row.values) return "one_state";
  return raws.every((raw) => raw.trim() !== "" && Number(raw) === 0) ? "zero" : null;
}

/** A read as the panel shows it. */
export function shownRead(row: Row, read: CheckRead, language: string): string {
  if (read.raw === null) return "—";
  const values: string[] = [];
  values[row.index] = read.raw;
  return formatValue(row, { values } as unknown as Reading, language) ?? decimalMark(read.raw, language);
}

const oneLine = (text: string): string => text.replace(/[`|\r\n]+/g, " ").trim();

/** One result in English, whatever the language of the panel: for the issue, read by its maintainers. */
export function resultLines(result: CheckResult): string[] {
  const { row, answer } = result;
  const id = row.experimental ? `${row.experimental} ` : "";
  const codes = (row.vendor_codes ?? []).map((c) => c.code).join(", ") || row.compare?.code || "";
  const head = `- ${id}\`${row.key}\` ${oneLine(label(row.label, "en"))}${codes ? ` (${oneLine(codes)})` : ""}, ${oneLine(result.device)}`;
  if (result.verdict === "not_shown") return [`${head}: not found on the display`];
  const reads = (answer?.reads ?? []).map((r) =>
    r.raw === null ? "failed" : `${oneLine(shownRead(row, r, "en"))}${r.answer ? ` [${r.answer}]` : ""}`);
  const weak = result.weak ? `, weak: ${{ zero: "zero", no_value: "no value", one_state: "one state seen" }[result.weak]}` : "";
  return [
    `${head}: display \`${oneLine(result.typed)}\`, read ${reads.join(" then ") || "-"}: **${result.verdict.replace("_", " ")}**${weak}`,
    ...(answer?.telegram ? [`  request \`${answer.telegram}\`, ${answer.reads[0]?.at ?? "?"}`] : []),
  ];
}

export function devicesText(results: CheckResult[]): string {
  const devices = new Set<string>();
  const versions: Record<string, string> = {};
  for (const { answer } of results) {
    if (!answer) continue;
    Object.assign(versions, answer.versions);
    const d = answer.device;
    if (d) devices.add(`- ${answer.address} ${d.manufacturer ?? "?"} "${d.ident ?? ""}" SW ${d.software ?? "?"} HW ${d.hardware ?? "?"}`);
  }
  const running = Object.entries(versions).map(([name, version]) => `${name.replace("_", " ")} ${version}`).join(", ");
  return [...devices, ...(running ? [`- ${running}`] : [])].join("\n");
}

export function resultsText(results: CheckResult[]): string {
  return results.flatMap(resultLines).join("\n");
}

/** What *Copy* puts in the clipboard, for a thread already open. */
export function fullText(results: CheckResult[]): string {
  return [resultsText(results), devicesText(results)].filter(Boolean).join("\n\n");
}

/** Links to a new issue with the results filled in, as many as the length of a link needs. Nothing is sent: the owner
 * opens it, reads it and submits it. */
export function issueUrls(results: CheckResult[]): string[] {
  const url = (part: CheckResult[]): string => `${ISSUE_URL}?${new URLSearchParams({
    template: ISSUE_TEMPLATE, title: `Field check: ${[...new Set(part.map((r) => r.device))].join(", ").slice(0, 120)}`,
    devices: devicesText(part), results: resultsText(part) })}`;
  const urls: string[] = [];
  let part: CheckResult[] = [];
  for (const result of results) {
    if (part.length && url([...part, result]).length > URL_LIMIT) {
      urls.push(url(part));
      part = [];
    }
    part.push(result);
  }
  return part.length ? [...urls, url(part)] : urls;
}
