// Write trial, without its drawing: the state weishaupt/panel/write_trial gives, and the text for the issue.

import type { Moved, Read } from "./before-after.ts";
import { nameOf } from "./before-after.ts";
import { codedName, oneLine, shownRead, type Sent } from "./checks.ts";
import { label } from "./format.ts";
import type { Labels, Row, Tree } from "./types.ts";

export type Outcome = "put_back" | "not_taken" | "changed_again" | "refused" | "not_put_back" | "other_value" | "unread" | "interrupted";
export type Display = "none" | "yes" | "no";

export interface Setting {
  key: string;
  devices: string[]; // the device that keeps the value, then those that share it
  step: number;
  down: boolean;
  seconds: { before: number; write: number; after: number };
}

export interface WriteTrial {
  key: string;
  phase: "prepare" | "ready" | "open" | "done";
  devices: string[];
  labels: Labels[];
  first: number | null;
  next: number | null;
  held: number | null; // the last value read, null when it could not be
  outcome: Outcome | null;
  error: string | null;
  reason: { code: string; message: string } | null;
  by_hand: boolean;
  kept: boolean | null;
  replaced: number | null;
  first_changed: boolean | null;
  stopped: boolean | null; // it was interrupted, and read again since
  other: boolean; // the value held is neither the first one nor the trial's
  interrupted: boolean;
  time: number;
  telegram: string | null;
  seconds: Setting["seconds"] | null;
  reading: { step: "before" | "write" | "held" | "back" | "others" | "again"; done: number; total: number; seconds: number } | null;
  reads: { when: string; reads: { at: string | null; raws: Record<string, string>; answer: string | null; error: string | null }[] }[] | null;
  about: { address?: string | null; device?: { manufacturer: string | null; ident: string | null; software: string | null; hardware: string | null };
    versions?: Record<string, string> } | null;
  others: { changed: Moved[]; compared: number; silent: number } | null;
}

export interface WriteState {
  settings: Setting[];
  closed: boolean; // a trial could be made if writes were open
  trial: WriteTrial | null;
}

/** The row of a setting that may be tried. */
export const settingRow = (tree: Tree, key: string): Row | undefined =>
  tree.devices.flatMap((d) => d.rows).find((r) => r.message === key);

/** A value of the setting as the panel shows it. */
export function shownValue(tree: Tree, key: string, value: number | null, language: string): string {
  const row = settingRow(tree, key);
  return row ? shownRead(row, { at: null, raw: value === null ? null : String(value), answer: null, error: null }, language) : `${value ?? "—"}`;
}

const HEADS: Record<Outcome, string> = {
  put_back: "**taken and put back**", not_taken: "**not taken**", changed_again: "**taken, changed again** without a write",
  refused: "nothing written", not_put_back: "**not put back**", other_value: "**another value found**, not written over",
  unread: "**no longer read** after the write", interrupted: "**interrupted**",
};

const readText = (tree: Tree, key: string, read: { raws: Record<string, string>; answer: string | null }): string => {
  const raw = Object.values(read.raws)[0];
  if (raw === undefined) return "failed";
  const row = settingRow(tree, key);
  return `${oneLine(row ? shownRead(row, { at: null, raw, answer: null, error: null }, "en") : raw)}${read.answer ? ` [${read.answer}]` : ""}`;
};

const twice = (reads: string[]): string => (reads.length > 1 && reads.every((r) => r === reads[0]) ? `${reads[0]} twice` : reads.join(" then "));

/** The trial in English, for the issue. */
export function writeSent(tree: Tree, trial: WriteTrial, display: Display): Sent {
  const row = settingRow(tree, trial.key);
  const value = (v: number | null) => `\`${oneLine(shownValue(tree, trial.key, v, "en"))}\``;
  const devices = trial.labels.map((l) => oneLine(label(l, "en")));
  const outcome = trial.outcome ?? "interrupted";
  const d = trial.about?.device;
  const running = Object.entries(trial.about?.versions ?? {}).map(([name, version]) => `${name.replace("_", " ")} ${version}`).join(", ");
  const last = (reads: Read[] | undefined) => oneLine(reads?.[reads.length - 1]?.raw ?? "—");
  return {
    device: devices[0],
    lines: [
      `Write trial, ${devices[0]}: \`${trial.key}\`${row ? ` ${oneLine(codedName(row, "en"))}` : ""} from ${value(trial.first)} to ${value(trial.next)}: ${HEADS[outcome]}`,
      ...(devices.length > 1 ? [`- shared with ${devices.slice(1).join(", ")}`] : []),
      ...(trial.reason ? [`- reason \`${trial.reason.code}\``] : []),
      ...(trial.first_changed ? ["- the first value was changed by someone just before the write"] : []),
      ...(trial.replaced !== null && trial.replaced !== undefined ? [`- ${value(trial.replaced)}, set just before the way back, was replaced`] : []),
      ...(trial.reads ?? []).map((r) => `- ${r.when.replaceAll("_", " ")}: ${twice(r.reads.map((read) => readText(tree, trial.key, read)))}`),
      ...(trial.telegram ? [`- request \`${trial.telegram}\``] : []),
      ...(trial.stopped ? ["- interrupted: Home Assistant or the integration stopped during the trial"] : []),
      ...(trial.by_hand ? ["- first value read again later, on the request of the owner"] : []),
      ...(trial.kept ? [`- the owner kept ${value(trial.held)}`] : []),
      ...(outcome === "refused" ? [] : [`- display during the trial: ${{ none: "not looked at", yes: "showed the value written", no: "**did not show the value written**" }[display]}`]),
      ...(trial.others ? [`- ${trial.others.compared} other settings compared, ${trial.others.silent} without an answer`,
        ...trial.others.changed.map((i) => `- **changed too**: \`${i.key}\` ${oneLine(nameOf(tree, i, "en"))}: \`${last(i.reads.before)}\` to \`${last(i.reads.after)}\``)]
        : outcome === "refused" ? [] : ["- other settings not compared"]),
    ],
    about: [...(d ? [`- ${trial.about?.address} ${d.manufacturer ?? "?"} "${d.ident ?? ""}" SW ${d.software ?? "?"} HW ${d.hardware ?? "?"}`] : []),
      ...(running ? [`- ${running}`] : [])],
  };
}
