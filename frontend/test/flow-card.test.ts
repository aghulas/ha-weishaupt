// The flow chart card, without a page: Lit's build for Node gives the element, nothing is drawn.
import assert from "node:assert/strict";
import { test } from "node:test";
import { corrected, flowOf } from "../src/flow.ts";
import { CASCADE, hassWith } from "./flow.test.ts";

Object.assign(globalThis, { window: globalThis });
const { ladder } = await import("../src/flow-card.ts");

const markup = (value: any): string => {
  if (value === null || value === undefined || typeof value === "symbol" || typeof value === "function") return "";
  if (Array.isArray(value)) return value.map(markup).join("");
  if (value.strings) return value.strings.map((s: string, i: number) => s + (i < value.values.length ? markup(value.values[i]) : "")).join("");
  return String(value);
};

function card(hass: any, config: object = {}, width?: number): any {
  const c = new (customElements.get("weishaupt-flow-card") as unknown as { new (): any })();
  c.scheduleUpdate = () => undefined;
  c.setConfig({ type: "custom:weishaupt-flow-card", ...config });
  c.hass = hass;
  c._width = width;
  return c;
}

test("the cascade: every value on the drawing opens its entity, narrow and wide", () => {
  const hass = hassWith(CASCADE);
  for (const width of [360, 1400]) {
    const c = card(hass, {}, width);
    const shown = markup(c.render());
    for (const value of ["68", "52", "78", "66.5", "61", "54.2", "47.5", "setpoint 55", "Room 20", "valve opening"]) {
      assert.match(shown, new RegExp(`class="v"[^>]*>${value}<`), `${value} at ${width}`);
    }
    assert.match(shown, /Plate heat exchanger/);
    assert.match(shown, /Circuit 1/);
    assert.match(shown, /1 of 2 running/);
    assert.doesNotMatch(shown, /NaN|undefined/);
    // the outside temperature: in the corner of a wide card, in the line above a narrow one
    assert.equal(/class="value"[^>]*>-2</.test(shown), width === 360);
  }
  const opened: string[] = [];
  const c = card(hass, {}, 1400);
  c.addEventListener("hass-more-info", (e: any) => opened.push(e.detail.entityId));
  c._open("sensor.b24");
  assert.deepEqual(opened, ["sensor.b24"]);
});

test("the drawing fits its box: wide when the card has the room, upright otherwise", () => {
  const flow = flowOf(hassWith(CASCADE));
  const wide = ladder(flow, true), tall = ladder(flow, false);
  assert.ok(wide.width > wide.height && tall.height > tall.width);
  assert.match(markup(card(hassWith(CASCADE), {}, Math.ceil(wide.width * 0.8)).render()), new RegExp(`viewBox="0 0 ${wide.width} `));
  assert.match(markup(card(hassWith(CASCADE), {}, Math.floor(wide.width * 0.8) - 1).render()), new RegExp(`viewBox="0 0 ${tall.width} `));
  // not measured yet: upright, which a phone can read
  assert.match(markup(card(hassWith(CASCADE)).render()), new RegExp(`viewBox="0 0 ${tall.width} `));
});

test("a boiler alone, nothing at all, an installation away or removed, a fault", () => {
  const alone = markup(card(hassWith({
    "sensor.ga_load": ["gas_boiler_a_status_load", "gas-boiler-a", "44"],
    "sensor.ga_supply": ["gas_boiler_a_status_supplytemp", "gas-boiler-a", "56"],
  }), {}, 400).render());
  assert.match(alone, /class="v"[^>]*>56</);
  assert.doesNotMatch(alone, /NaN|Plate heat exchanger|of 1 running/);
  assert.match(markup(card(hassWith({})).render()), /disabled or not loaded/);
  assert.match(markup(card(hassWith(CASCADE), { installation: "GONE" }).render()), /no longer exists/);
  assert.match(markup(card(hassWith(CASCADE), { installation: "E" }).render()), /<svg/);
  const hass = hassWith(CASCADE);
  for (const state of Object.values(hass.states)) state.state = "unavailable";
  const away = markup(card(hass).render());
  assert.match(away, /does not answer at the moment/);
  assert.match(away, /<svg/);
  const faulty = hassWith({ ...CASCADE, "sensor.error": ["manager_errorstatus", "manager", "36", { fault: "F36 – flame loss" }] });
  assert.match(markup(card(faulty).render()), /class="fault"[\s\S]*F36 – flame loss/);
});

test("the configuration and the editor", () => {
  const c = card(hassWith(CASCADE));
  assert.throws(() => c.setConfig({ type: "x", installation: 3 }));
  c.setConfig({ type: "x", installation: null, title: "Boiler room" });
  assert.match(markup(c.render()), /<h2>Boiler room</);
  assert.deepEqual(c.getGridOptions(), { columns: "full", min_columns: 6 });
  const editor = new (customElements.get("weishaupt-flow-card-editor") as unknown as { new (): any })();
  editor.scheduleUpdate = () => undefined;
  editor.setConfig({ type: "x" });
  editor.hass = hassWith(CASCADE);
  const changes: any[] = [];
  editor.addEventListener("config-changed", (e: any) => changes.push(e.detail.config));
  editor._change({ title: "Heating" });
  assert.deepEqual(changes, [{ type: "x", title: "Heating" }]);
  assert.doesNotMatch(markup(editor.render()), /All installations/); // one installation: no choice to offer
  assert.ok((globalThis as any).customCards.some((k: any) => k.type === "weishaupt-flow-card"));
});

test("a circuit is told apart by its number until its device is given a name", () => {
  const hass = hassWith(CASCADE);
  const id = flowOf(hass).circuits.find((c) => c.by === "module")!.device_id!;
  hass.devices[id].name = "Heating circuit extension module 2";
  for (const width of [360, 1400]) {
    const shown = markup(card(hass, {}, width).render());
    assert.match(shown, /Circuit 2/);
    assert.doesNotMatch(shown, /extension mod/);
  }
  hass.devices[id].name_by_user = "North wing";
  assert.match(markup(card(hass, {}, 1400).render()), /North wing/);
});

test("the corrections of the configuration are drawn, and the drawing grows by what they add", () => {
  const hass = hassWith({
    ...CASCADE,
    "sensor.mfa1_function": ["manager_outputmfa1function", "manager", "feed_pump"],
    "binary_sensor.circ": ["manager_status_circpump", "manager", "off"],
  });
  const config = {
    separation: "low_loss_header",
    circuits: { 2: { name: "North wing", emitter: "floor" }, 3: { hidden: true } },
    outputs: { mfa1: { name: "Desludging pump", place: "boilers_return" }, circulation: { place: "hot_water" } },
  };
  for (const width of [360, 1400]) {
    const plain = markup(card(hass, {}, width).render()), shown = markup(card(hass, config, width).render());
    assert.match(shown, /Low-loss header/);
    assert.doesNotMatch(shown, /Plate heat exchanger|primary|Circuit 3|NaN|undefined/);
    assert.match(shown, /North wing/);
    assert.match(shown, /Desludging pump/);
    assert.match(shown, /Circulation/);
    assert.doesNotMatch(plain, /Desludging pump|Circulation|Feed pump/); // nothing placed: nothing more than detected
    // the output states open their entities
    assert.match(shown, /aria-label="binary_sensor.mfa1: on"/);
  }
  // an output without a name bears what it is set to
  const named = markup(card(hass, { outputs: { mfa1: { place: "circuits_flow" } } }, 1400).render());
  assert.match(named, />feed_pump</);
  const flow = corrected(flowOf(hass), config as never), bare = corrected(flowOf(hass), { circuits: { 3: { hidden: true } } });
  assert.ok(ladder(flow, true).width > ladder(bare, true).width);
  assert.ok(ladder(flow, false).height > ladder(bare, false).height);
  const c = card(hass);
  assert.throws(() => c.setConfig({ type: "x", separation: "tank" }));
  assert.throws(() => c.setConfig({ type: "x", circuits: [1] }));
});

test("one output placed does not turn the drawing of a wide card; one on the flow and one on the return share a room", () => {
  const rung = {} as never;
  const plant = (...places: string[]) => ({
    boilers: [rung, rung], circuits: [rung, rung, rung], water: rung, separation: "plate_exchanger",
    outputs: places.map((place) => ({ place })),
  }) as unknown as Parameters<typeof ladder>[0];
  const bare = ladder(plant(), true).width;
  for (const place of ["boilers_return", "circuits_flow", "hot_water"]) {
    assert.ok(ladder(plant(place), true).width * 0.75 <= bare * 0.8 + 1, place);
  }
  assert.equal(ladder(plant("boilers_flow", "boilers_return"), true).width, ladder(plant("boilers_return"), true).width);
  assert.ok(ladder(plant("boilers_return", "boilers_return"), true).width > ladder(plant("boilers_return"), true).width);
});

test("the editor: what is detected, what is set by hand, and a configuration without leftovers", () => {
  const editor = new (customElements.get("weishaupt-flow-card-editor") as unknown as { new (): any })();
  editor.scheduleUpdate = () => undefined;
  editor.hass = hassWith({ ...CASCADE, "sensor.mfa1_function": ["manager_outputmfa1function", "manager", "feed_pump"] });
  editor.setConfig({ type: "x" });
  let last: any;
  editor.addEventListener("config-changed", (e: any) => { last = e.detail.config; });
  const plain = markup(editor.render());
  assert.match(plain, /Detected: Plate heat exchanger/);
  assert.match(plain, /Circuit 2 · mixing valve/);
  assert.match(plain, /Set to: feed_pump/);
  assert.doesNotMatch(plain, /set by hand/);
  editor._fix("circuits", "2", { name: "North wing" });
  editor._fix("circuits", "2", { emitter: "floor" });
  editor._fix("outputs", "mfa1", { place: "boilers_return" });
  editor._change({ separation: "low_loss_header" });
  assert.deepEqual(last, { type: "x", separation: "low_loss_header",
    circuits: { 2: { name: "North wing", emitter: "floor" } }, outputs: { mfa1: { place: "boilers_return" } } });
  assert.equal((markup(editor.render()).match(/set by hand/g) ?? []).length, 3);
  // back to what is detected: nothing stays behind
  editor._fix("circuits", "2", { name: "", emitter: "" });
  editor._fix("outputs", "mfa1", { place: "" });
  editor._change({ separation: undefined });
  assert.deepEqual(last, { type: "x" });
});

test("in the panel: the drawing alone, of the entities the panel gives, and nothing while the installation is away", () => {
  const hass = hassWith({ ...CASCADE, "sensor.error": ["manager_errorstatus", "manager", "36", { fault: "F36 – flame loss" }] });
  const c = card(hass, {}, 1400);
  c.embedded = true;
  const shown = markup(c.render());
  assert.match(shown, /<svg/);
  assert.doesNotMatch(shown, /<h2|class="fault"/);
  assert.doesNotMatch(shown, /1 of 2/); // the tiles of the page say it
  c._width = 600; // upright it is longer than a screen: open all the same, until the reader folds it
  assert.match(markup(c.render()), /<svg/);
  c._unfolded = false;
  assert.doesNotMatch(markup(c.render()), /<svg/);
  c._unfolded = undefined;
  c._width = 1400;
  c.only = new Set(["sensor.b1_supply", "binary_sensor.b1_flame"]);
  const one = markup(c.render());
  assert.match(one, /class="v"[^>]*>68</);
  assert.doesNotMatch(one, /Circuit|47.5/);
  c.only = new Set();
  assert.equal(markup(c.render()).trim(), "");
  c.only = undefined;
  for (const state of Object.values(hass.states)) state.state = "unavailable";
  assert.equal(markup(c.render()).trim(), "");
});
