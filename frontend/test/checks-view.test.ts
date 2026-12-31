// The page Checks, drawn without a browser: what a click on Copy does where the browser has no clipboard, and the names of the values.
import assert from "node:assert/strict";
import { test } from "node:test";

Object.assign(globalThis, { window: globalThis });
await import("../src/weishaupt-panel.ts");
const { STRINGS } = await import("../src/strings.ts");

const element = (): any => {
  const e = new (customElements.get("weishaupt-checks") as unknown as { new (): any })();
  e.language = "fr";
  e.tree = { entry_id: "x", field_checks: true, devices: [] };
  return e;
};

/** Every text of a template, nested ones included. */
const texts = (part: any): string => (part?.strings
  ? part.strings.map((s: string, i: number) => s + (i < part.values.length ? texts(part.values[i]) : "")).join("")
  : Array.isArray(part) ? part.map(texts).join("") : typeof part === "string" || typeof part === "number" ? String(part) : "");

const SENT = [{ device: "Boiler", lines: ["- a line"], about: [] }];

test("no clipboard (http): the text is opened and selected, and the page says so", async () => {
  const page = element();
  const pre = { childNodes: [1, 2, 3] };
  const opened: string[] = [];
  const details = { setAttribute: (name: string) => opened.push(name), querySelector: () => pre };
  const button = { closest: () => ({ querySelector: () => details }) };
  const selected: unknown[] = [];
  const before = { window: (globalThis as any).window.getSelection };
  (globalThis as any).window.getSelection = () => ({ setBaseAndExtent: (...a: unknown[]) => selected.push(a) });
  const clipboard = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  const browser = (value: unknown) => Object.defineProperty(globalThis, "navigator", { value, configurable: true });
  try {
    browser({});
    assert.ok(!texts(page._send(SENT)).includes(STRINGS.fr.check_copy_failed));
    await page._copy("- a line", button);
    assert.deepEqual(opened, ["open"]);
    assert.deepEqual(selected, [[pre, 0, pre, 3]]);
    assert.ok(texts(page._send(SENT)).includes(STRINGS.fr.check_copy_failed));
    assert.ok(!texts(page._send(SENT)).includes(STRINGS.fr.check_copied));
    assert.ok(!texts(page._send([{ ...SENT[0], lines: ["- another"] }])).includes(STRINGS.fr.check_copy_failed)); // of that text only

    const written: string[] = [];
    browser({ clipboard: { writeText: async (text: string) => written.push(text) } });
    await page._copy("- a line", button);
    assert.deepEqual(written, ["- a line"]);
    assert.ok(texts(page._send(SENT)).includes(STRINGS.fr.check_copied));
    assert.ok(!texts(page._send(SENT)).includes(STRINGS.fr.check_copy_failed));
  } finally {
    (globalThis as any).window.getSelection = before.window;
    if (clipboard) Object.defineProperty(globalThis, "navigator", clipboard);
  }
});
