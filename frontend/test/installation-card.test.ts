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
function card(outside: string, dhw: string): string {
  const c = new (customElements.get("weishaupt-installation-card") as unknown as { new (): any })();
  c.scheduleUpdate = () => undefined;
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
});
