// Before and after, without its drawing: the state weishaupt/panel/before_after gives, and the text for the issue.
// Candidates only, never a meaning.

import { codedName, issueUrls, oneLine, shownRead, URL_LIMIT, type Sent } from "./checks.ts";
import { label } from "./format.ts";
import type { Labels, Row, Tree } from "./types.ts";

export type Step = "before" | "after" | "back";
export const STEPS: Step[] = ["before", "after", "back"];
/** candidate: moved and came back. moved: did not come back. unread: moved, not read since. later: moved only once the
 * owner put the value back. own: moves by itself. */
export const KINDS = ["candidate", "unread", "moved", "later", "own"] as const;
export type Kind = (typeof KINDS)[number];
export type Effect = "none" | "operating_mode" | "circuit_type";

export interface Read {
  at: string | null;
  raw: string | null;
  answer: string | null;
  error: string | null;
}

export interface Moved {
  key: string; // of a row, or of a message when only bytes no field shows moved
  kind: string | null;
  telegram: string | null;
  reads: Partial<Record<Step, Read[]>>;
}

export type Result = Partial<Record<Kind, Moved[]>> & { compared?: number; silent?: number };

export interface Trial {
  device: string;
  label: Labels;
  what: string;
  first: string;
  next: string;
  phase: "before" | "change" | "put_back" | "done";
  effect: Effect;
  by_hand: boolean;
  time: number;
  error: string | null;
  reading: { step: Step; done: number; total: number; seconds: number } | null;
  back_seconds: number | null;
  about: { address?: string | null; device?: { manufacturer: string | null; ident: string | null; software: string | null; hardware: string | null };
    versions?: Record<string, string> } | null;
  result: Result | null;
}

export interface State {
  devices: { id: string; messages: number; seconds: number; effects: Effect[] }[];
  trial: Trial | null;
}

export const minutes = (seconds: number): number => Math.max(1, Math.ceil(seconds / 60));

/** The row of a value that moved; for a message whose bytes alone moved, its first one. */
export function rowOf(tree: Tree, item: Moved): Row | undefined {
  const rows = tree.devices.flatMap((d) => d.rows);
  return rows.find((r) => r.key === item.key) ?? rows.find((r) => r.message === item.key);
}

const bytesOnly = (item: Moved): boolean => item.key.split("/").length === 2;

/** Its name, or its key when the panel has no such row. */
export function nameOf(tree: Tree, item: Moved, language: string): string {
  const row = rowOf(tree, item);
  return row ? codedName(row, language) : item.key;
}

/** The value in one pass, as the panel shows it; both reads when they differ. */
export function shownPass(tree: Tree, item: Moved, step: Step, language: string): string {
  const row = rowOf(tree, item);
  const shown = (item.reads[step] ?? []).map((r) => (bytesOnly(item) || !row ? r.answer ?? r.raw ?? "—" : shownRead(row, r, language)));
  return [...new Set(shown)].join(" / ") || "—";
}

/** The four or six reads of a value with their bytes, one part for each pass. */
function readsText(tree: Tree, item: Moved): string {
  const row = rowOf(tree, item);
  return STEPS.filter((s) => item.reads[s]).map((step) => {
    const reads = (item.reads[step] ?? []).map((r) => {
      if (r.raw === null && !(bytesOnly(item) && r.answer)) return "failed";
      const value = bytesOnly(item) ? "" : row ? oneLine(shownRead(row, r, "en")) : oneLine(r.raw ?? "");
      return `${value}${r.answer ? ` [${r.answer}]` : ""}`.trim();
    });
    const twice = reads.length > 1 && reads.every((r) => r === reads[0]);
    return `${step} ${twice ? `${reads[0]} twice` : reads.join(" then ") || "not read"}`;
  }).join("; ");
}

const HEADS: Record<Exclude<Kind, "own">, string> = {
  candidate: "**moved and came back**", unread: "**moved**, not read since", moved: "**moved**, did not come back",
  later: "moved only when the value was put back",
};

/** The trial in English, for the issue: what the owner typed, what moved with its bytes, and only the names of what moves by itself. */
export function trialSent(tree: Tree, trial: Trial): Sent {
  const result = trial.result ?? {};
  const items = (["candidate", "unread", "moved", "later"] as const).flatMap((kind) => (result[kind] ?? []).flatMap((item) => {
    const row = rowOf(tree, item);
    const name = row ? ` ${oneLine(codedName(row, "en"))}` : "";
    return [`- ${row?.experimental ? `${row.experimental} ` : ""}\`${item.key}\`${name}: ${HEADS[kind]}: ${readsText(tree, item)}`,
      ...(item.telegram ? [`  request \`${item.telegram}\``] : [])];
  }));
  const back = trial.phase !== "done" ? "not put back yet" : trial.by_hand ? "put back, on the word of the owner" : "put back, read again";
  const own = (result.own ?? []).map((i) => `\`${i.key}\``);
  const d = trial.about?.device;
  const running = Object.entries(trial.about?.versions ?? {}).map(([name, version]) => `${name.replace("_", " ")} ${version}`).join(", ");
  return {
    device: label(trial.label, "en"),
    lines: [
      `Before and after, ${oneLine(label(trial.label, "en"))}: \`${oneLine(trial.what)}\` changed at the unit from \`${oneLine(trial.first)}\` to \`${oneLine(trial.next)}\`; ${back}`,
      ...(items.length ? items : ["- nothing moved"]),
      `- ${result.compared ?? 0} messages compared, ${result.silent ?? 0} without an answer`,
      ...(own.length ? [`- moving by themselves: ${own.join(", ")}`] : []),
    ],
    about: [...(d ? [`- ${trial.about?.address} ${d.manufacturer ?? "?"} "${d.ident ?? ""}" SW ${d.software ?? "?"} HW ${d.hardware ?? "?"}`] : []),
      ...(running ? [`- ${running}`] : [])],
  };
}

/** The link to the issue: a text too long for one loses its last lines, and says so. */
export function trialUrls(sent: Sent): string[] {
  let { lines } = sent;
  let urls = issueUrls([sent]);
  while (urls[0].length > URL_LIMIT && lines.length > 1) {
    lines = lines.slice(0, -1);
    urls = issueUrls([{ ...sent, lines: [...lines, `- ${sent.lines.length - lines.length} more lines: paste the text copied from the page`] }]);
  }
  return urls;
}
