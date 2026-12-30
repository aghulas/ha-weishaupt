// The registration of the cards when Home Assistant replaces the element registry of the page while it loads.
import assert from "node:assert/strict";
import { test } from "node:test";
import { register } from "../src/register.ts";

class Registry {
  known = new Map<string, unknown>();
  waiting = new Map<string, () => void>();
  get(name: string): unknown { return this.known.get(name); }
  define(name: string, element: unknown): void {
    if (this.known.has(name)) throw new Error(`${name} is defined already`);
    this.known.set(name, element);
    this.waiting.get(name)?.();
  }
  whenDefined(name: string): Promise<void> {
    return this.known.has(name) ? Promise.resolve() : new Promise((resolve) => this.waiting.set(name, resolve));
  }
}

class Card {}
const element = Card as unknown as CustomElementConstructor;
const root = {};
const page = (registry: object): void => { Object.assign(globalThis, { window: { customElements: registry } }); };

test("the cards come first: known at once, and again in the registry put in place afterwards", async () => {
  const browser = new Registry(), replaced = new Registry();
  page(browser);
  register("a-card", element);
  assert.equal(browser.get("a-card"), Card);
  page(replaced);
  replaced.define("home-assistant", root);
  browser.define("home-assistant", root); // the replacement hands every name on to the browser's own
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(replaced.get("a-card"), Card);
});

test("Home Assistant comes first, or never: defined once", async () => {
  const registry = new Registry();
  page(registry);
  registry.define("home-assistant", root);
  register("a-card", element);
  register("a-card", element);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(registry.get("a-card"), Card);
  const elsewhere = new Registry();
  page(elsewhere);
  register("a-card", element);
  assert.equal(elsewhere.get("a-card"), Card);
});
