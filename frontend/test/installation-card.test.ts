// The installation card, without a page: Lit's build for Node gives the element, nothing is drawn.
import assert from "node:assert/strict";
import { test } from "node:test";

Object.assign(globalThis, { window: globalThis });
await import("../src/installation-card.ts");

const markup = (value: any): string => {
  if (value === null || value === undefined || typeof value === "symbol" || typeof value === "function") return "";
  if (Array.isArray(value)) return value.map(markup).join("");
  if (value.strings) return value.strings.map((s: string, i: number) => s + (i < value.values.length ? markup(value.values[i]) : "")).join("");
  return String(value);
};

/** The card with an outside and a hot water temperature in the given states. */
function card(outside: string, dhw: string, config: object = {}): string {
  const c = new (customElements.get("weishaupt-installation-card") as unknown as { new (): any })();
  c.scheduleUpdate = () => undefined;
  c.setConfig({ type: "custom:weishaupt-installation-card", ...config });
  const entity = (id: string, key: string) => ({ entity_id: id, platform: "weishaupt", translation_key: key, device_id: "dm" });
  c.hass = {
    language: "en",
    states: { "sensor.o": { state: outside, attributes: {} }, "sensor.d": { state: dhw, attributes: {} } },
    entities: { "sensor.o": entity("sensor.o", "manager_outsidetemp"), "sensor.d": entity("sensor.d", "manager_dhwtemp") },
  };
  return markup(c.render());
}

test("the card says that the installation does not answer when every value is unavailable, and only then", () => {
  assert.match(card("unavailable", "unavailable"), /does not answer at the moment/);
  assert.doesNotMatch(card("7", "unavailable"), /does not answer/); // one sensor is missing, the installation is there
  assert.doesNotMatch(card("unknown", "unknown"), /does not answer/); // not read yet
  // limited to a box whose values are unavailable: the rest of the installation answers
  assert.doesNotMatch(card("7", "unavailable", { sections: ["hot_water"] }), /does not answer/);
  assert.match(card("unavailable", "unavailable", { sections: ["hot_water"] }), /does not answer/);
});

test("the card shows the installation chosen; its editor offers the choice only when there are several", async () => {
  const entity = (id: string, device: string) => ({ entity_id: id, platform: "weishaupt", translation_key: "manager_outsidetemp", device_id: device });
  const hass: any = {
    language: "en",
    states: { "sensor.a": { state: "7", attributes: {} }, "sensor.b": { state: "9", attributes: {} } },
    entities: { "sensor.a": entity("sensor.a", "a1"), "sensor.b": entity("sensor.b", "b1") },
    devices: {
      a: { name: "ebusd", identifiers: [["weishaupt", "A"]] }, a1: { name: "Manager", identifiers: [["weishaupt", "A_manager"]] },
      b: { name: "ebusd", identifiers: [["weishaupt", "B"]] }, b1: { name: "Manager", identifiers: [["weishaupt", "B_manager"]] },
    },
    callWS: async () => [{ entry_id: "A", title: "House" }, { entry_id: "B", title: "Annex" }],
  };
  const make = (tag: string, config: object): any => {
    const c = new (customElements.get(tag) as unknown as { new (): any })();
    c.scheduleUpdate = () => undefined;
    c.setConfig({ type: "custom:weishaupt-installation-card", ...config });
    c.hass = hass;
    return c;
  };
  const shown = markup(make("weishaupt-installation-card", { installation: "B" }).render());
  assert.match(shown, /class="value"[^>]*>9</);
  assert.doesNotMatch(shown, /class="value"[^>]*>7</);
  // one that was removed: said so, not "disabled or not loaded"; an empty line in YAML: every installation
  assert.match(markup(make("weishaupt-installation-card", { installation: "GONE" }).render()), /no longer exists/);
  assert.doesNotMatch(markup(make("weishaupt-installation-card", { installation: "B", sections: ["room"] }).render()), /no longer exists/);
  assert.match(markup(make("weishaupt-installation-card", { installation: null }).render()), /class="value"[^>]*>/);
  const editor = make("weishaupt-installation-card-editor", { installation: "B" });
  editor.willUpdate();
  await new Promise((r) => setTimeout(r, 0));
  assert.match(markup(editor.render()), /All installations[\s\S]*House[\s\S]*Annex/);
  editor.hass = { ...hass, devices: { a: hass.devices.a, a1: hass.devices.a1 } };
  editor.setConfig({ type: "x" });
  assert.doesNotMatch(markup(editor.render()), /All installations/);
});
