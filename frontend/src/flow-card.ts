// The Weishaupt flow chart card: the installation drawn as a hydraulic diagram with its live values on it, read only
// and for every user. Like the installation card it reads the states of the integration's entities and their
// registry display entries only (flow.ts): no command of the panel, nothing asked from the bus, no write. A value
// opens the entity's own dialog. The drawing is worked out from what the installation has, never from an image: a
// ladder of two headers (flow and return) where each boiler, circuit and tank is a rung. On a wide card the headers
// lie across; on a narrow one the same ladder stands upright. Uses only Home Assistant's card contract and its
// theme variables, no internal element.

import { LitElement, css, html, nothing, svg, type TemplateResult } from "lit";
import { languageOf, t } from "./format.ts";
import {
  EMITTERS, PLACES, SEPARATIONS, corrected, flowOf, isOn, valveOf,
  type Flow, type FlowBoiler, type FlowCircuit, type FlowFixes, type FlowOutput, type OutputKey, type Place,
} from "./flow.ts";
import { entitiesOf, factName, installationsOf, stateText, unitTitle, type Fact } from "./installation.ts";
import { register } from "./register.ts";
import type { Hass } from "./types.ts";

// What the bus cannot tell is said here (FlowFixes): the separation, a circuit's name and emitter, what is not
// connected, where an output of the manager is wired.
export interface FlowCardConfig extends FlowFixes {
  type: string;
  title?: string;
  installation?: string | null; // the config entry shown, every one when absent
}

const CARD = "weishaupt-flow-card";
const EDITOR = "weishaupt-flow-card-editor";

const SPAN = 300; // between the two headers
const EXCHANGER = 96; // the room a separation takes along the headers
const OUTPUT_NAMES: Record<OutputKey, string> = { mfa1: "MFA 1", mfa2: "MFA 2", va: "VA", circulation: "" };

/** The outputs drawn on the headers of one side of the separation. */
const onHeaders = (flow: Flow, side: "boilers" | "circuits"): FlowOutput[] =>
  flow.outputs.filter((o) => o.place === `${side}_flow` || o.place === `${side}_return`);
/** The rooms they need along the headers: one on the flow and one on the return share a room. */
const rooms = (outputs: FlowOutput[]): number => {
  const supply = outputs.filter((o) => o.place!.endsWith("_flow")).length;
  return Math.max(supply, outputs.length - supply);
};
const isSaid = (fact: Fact): boolean => !["unknown", "unavailable", ""].includes(fact.state.state);
const circulating = (flow: Flow): FlowOutput[] => (flow.water ? flow.outputs.filter((o) => o.place === "hot_water") : []);

/** The sizes of the ladder for an installation: `wide`, the headers across. */
export function ladder(flow: Flow, wide: boolean) {
  const step = wide ? 196 : 158; // the room of one rung along the headers
  const sources = flow.boilers.length, users = flow.circuits.length + (flow.water ? 1 : 0);
  const gap = flow.separation === "none" ? 0 : EXCHANGER;
  const first = 64;
  const slot = wide ? 136 : 62; // the room of an output on a header
  const sourceEnd = first + sources * step - step / 2 + (gap ? (wide ? 34 : 10) : 0); // where the boilers' side ends
  // across, the first room begins in what the last boiler, and the first circuit, leave free beside them
  const spare = wide && gap ? 44 : 0;
  const sourceRooms = rooms(onHeaders(flow, "boilers")), userRooms = rooms(onHeaders(flow, "circuits"));
  const separation = sourceEnd + (sourceRooms ? sourceRooms * slot - spare : 0) + gap / 2;
  const userStart = gap ? separation + gap / 2 + (wide ? 10 : 44) : separation;
  const usersSlots = userRooms ? userRooms * slot - spare : 0;
  const firstUser = userStart + usersSlots + step / 2;
  const loop = circulating(flow).length ? (wide ? 80 : 44) : 0; // the circulation loop beyond the tank
  const end = firstUser + Math.max(users - 1, 0) * step + (users ? (wide ? 176 : 156) + loop : sources ? 0 : 60)
    + (users ? 0 : usersSlots);
  const top = wide ? 78 : 44; // where the flow header lies
  const across = top + SPAN + (wide ? 60 : 34);
  return {
    step, gap, first, slot, spare, sourceEnd, userStart, separation, firstUser, end, top,
    width: wide ? end : across, height: wide ? across : end,
  };
}

export class WeishauptFlowCard extends LitElement {
  static properties = {
    hass: { attribute: false }, only: { attribute: false }, embedded: { type: Boolean },
    _config: { state: true }, _width: { state: true }, _unfolded: { state: true },
  };

  declare hass: Hass;
  declare only: Set<string> | undefined; // in the panel: the entities of the installation it shows
  declare embedded: boolean; // in the panel: the drawing alone, the page around it has the title, the faults and the banner
  declare _config: FlowCardConfig;
  declare _width: number | undefined; // of the card, once measured
  declare _unfolded: boolean | undefined; // in the panel: what the reader chose, else the upright drawing is folded
  private _observer?: ResizeObserver;

  setConfig(config: FlowCardConfig): void {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    // an empty line in YAML is null: every installation
    if (config.installation != null && typeof config.installation !== "string") throw new Error("installation: an entry id");
    if (config.separation != null && !SEPARATIONS.includes(config.separation)) {
      throw new Error(`separation: ${SEPARATIONS.join(", ")}`);
    }
    for (const key of ["hot_water", "circuits", "outputs"] as const) {
      if (config[key] != null && (typeof config[key] !== "object" || Array.isArray(config[key]))) throw new Error(`${key}: a mapping`);
    }
    this._config = { ...config };
  }

  getCardSize(): number {
    return 8;
  }

  /** In a sections view: the whole width of the section, the drawing needs it. */
  getGridOptions(): Record<string, unknown> {
    return { columns: "full", min_columns: 6 };
  }

  static getStubConfig(): FlowCardConfig {
    return { type: `custom:${CARD}` };
  }

  static getConfigElement(): HTMLElement {
    return document.createElement(EDITOR);
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver === "undefined") return;
    this._observer = new ResizeObserver((entries) => {
      const width = Math.round(entries[0].contentRect.width);
      if (width !== this._width) this._width = width;
    });
    this._observer.observe(this);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this._observer?.disconnect();
  }

  private _open(entityId: string): void {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }

  render(): TemplateResult {
    const lang = languageOf(this.hass?.language);
    const config = this._config ?? { type: CARD };
    const title = config.title || t(lang, "flow_card_name");
    if (!this.hass) return this.embedded ? html`` : html`<div class="card"><h2>${title}</h2></div>`;
    const flow = corrected(
      flowOf(this.hass, this.only ?? (config.installation ? entitiesOf(this.hass, config.installation) : undefined)), config);
    const empty = !flow.boilers.length && !flow.circuits.length && !flow.water;
    const gone = Boolean(config.installation) && !installationsOf(this.hass).some((i) => i.entry_id === config.installation);
    // wide when the drawing with its headers across keeps its text readable in the room the card has
    // (a little smaller with outputs placed: one of them alone does not turn the drawing)
    const placed = onHeaders(flow, "boilers").length + onHeaders(flow, "circuits").length + circulating(flow).length;
    const wide = (this._width ?? 0) >= ladder(flow, true).width * (placed ? 0.75 : 0.8);
    const deviceName = (entityId: string): string => {
      const entry = this.hass.entities?.[entityId];
      const device = entry?.device_id ? this.hass.devices?.[entry.device_id] : undefined;
      return device?.name_by_user ?? device?.name ?? entityId;
    };
    if (this.embedded && (empty || flow.away)) return html``; // the page says it, and keeps the last values in its boxes
    if (this.embedded) {
      // upright, the drawing is longer than a screen: folded, it leaves the tables of the page in sight
      const shown = this._unfolded ?? wide;
      const turn = (event: Event): void => {
        event.preventDefault();
        this._unfolded = !shown;
      };
      return html`<details class="embedded" ?open=${shown}>
        <summary @click=${turn}>${title}</summary>
        ${shown ? this._body(flow, wide, lang) : nothing}
      </details>`;
    }
    return html`<div class="card">
      <h2>${title}</h2>
      ${flow.faults.length
        ? html`<div class="faults" role="alert">
            ${flow.faults.map(
              (f) => html`<button class="fault" @click=${() => this._open(f.entity_id)}>
                ${t(lang, "fault_banner", { device: deviceName(f.entity_id), fault: f.text ?? f.code ?? t(lang, "ov_fault_bit") })}
              </button>`,
            )}
          </div>`
        : nothing}
      ${flow.away ? html`<p class="message away" role="status">${t(lang, "inst_card_unavailable")}</p>` : nothing}
      ${empty
        ? html`<p class="message">${t(lang, gone ? "inst_card_gone" : "inst_card_empty")}</p>`
        : this._body(flow, wide, lang)}
    </div>`;
  }

  /** The line above the drawing, the drawing and its legend. In the panel the tiles above say the rest. */
  private _body(flow: Flow, wide: boolean, lang: string): TemplateResult {
    const running = flow.boilers.filter((b) => b.running).length;
    const line = (label: string, fact: Fact | null): TemplateResult | typeof nothing => (fact
      ? html`<span>${label} <button class="value" @click=${() => this._open(fact.entity_id)}>${stateText(this.hass, fact.state)}</button></span>`
      : nothing);
    return html`<p class="mode">
          ${flow.boilers.length > 1 && !this.embedded
            ? html`<span>${t(lang, "flow_boilers")} <b>${t(lang, "ov_running_of", { n: running, total: flow.boilers.length })}</b></span>`
            : nothing}
          ${line(t(lang, "ov_flow_set"), flow.demand)} ${wide || this.embedded ? nothing : line(t(lang, "ov_outside"), flow.outside)}
        </p>
        ${this._drawing(flow, wide, lang)}
        <p class="legend">
          <span><i class="supply"></i>${t(lang, "flow_supply")}</span> <span><i class="return"></i>${t(lang, "flow_return")}</span>
          ${flow.water ? html`<span><i class="dhw"></i>${t(lang, "ov_hot_water")}</span>` : nothing}
          <span><i class="idle"></i>${t(lang, "flow_legend_idle")}</span>
        </p>`;
  }

  /** The diagram. `u` runs along the headers and `v` across them, from the flow header (0) to the return (SPAN). */
  private _drawing(flow: Flow, wide: boolean, lang: string): TemplateResult {
    const size = ladder(flow, wide);
    const at = (u: number, v: number): [number, number] => (wide ? [u, size.top + v] : [size.top + v, u]);
    const pipes: TemplateResult[] = [], symbols: TemplateResult[] = [], texts: TemplateResult[] = [];
    const path = (points: [number, number][]): string => "M" + points.map(([u, v]) => at(u, v).join(" ")).join(" L");
    /** A pipe: faded when what drives it is off, moving when it is on, plain when nothing tells. */
    const pipe = (points: [number, number][], kind: "supply" | "return" | "dhw", on: boolean | null): void => {
      pipes.push(svg`<path d=${path(points)} class="pipe ${kind} ${on === false ? "idle" : ""}"></path>`);
      if (on) pipes.push(svg`<path d=${path(points)} class="moving"></path>`);
    };
    const text = (x: number, y: number, words: string, cls: string, anchor = "start"): void => {
      texts.push(svg`<text x=${x} y=${y} class=${cls} text-anchor=${anchor}>${words}</text>`);
    };
    /** A value of the installation: opens its entity. `words` when the state is not shown as Home Assistant words it. */
    const value = (x: number, y: number, fact: Fact | null, anchor = "start", words?: string): void => {
      if (!fact) return;
      const shown = words ?? stateText(this.hass, fact.state);
      const key = (event: KeyboardEvent): void => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        this._open(fact.entity_id);
      };
      texts.push(svg`<text x=${x} y=${y} class="v" text-anchor=${anchor} tabindex="0" role="button"
        aria-label="${factName(this.hass, fact)}: ${shown}" @click=${() => this._open(fact.entity_id)} @keydown=${key}>${shown}</text>`);
    };
    type Line = { fact?: Fact | null; words?: string; note?: string };
    /** Lines beside a point of a rung: to its right on a wide card, above or below it on a narrow one. */
    const beside = (u: number, v: number, lines: Line[], side: "above" | "below" = "above"): void => {
      const [x, y] = at(u, v);
      const kept = lines.filter((l) => l.note !== undefined || l.fact);
      kept.forEach((l, i) => {
        const dx = wide ? 17 : 0;
        const dy = wide ? 5 + i * 17 : side === "below" ? 26 + i * 16 : -21 - (kept.length - 1 - i) * 16;
        if (l.note !== undefined) text(x + dx, y + dy, l.note, "s", wide ? "start" : "middle");
        else value(x + dx, y + dy, l.fact!, wide ? "start" : "middle", l.words);
      });
    };
    const short = (name: string, most = 18): string => (name.length > most ? `${name.slice(0, most - 1)}…` : name);

    // the symbols, drawn here
    /** A pump on a rung, or `along` a header: `forward` is away from the flow header, or away from the boilers. */
    const pump = (u: number, v: number, on: boolean | null, forward: boolean, along = false): void => {
      const [x, y] = at(u, v);
      const down = forward ? 90 : -90, right = forward ? 0 : 180;
      const angle = wide === along ? right : down;
      symbols.push(svg`<g transform="translate(${x} ${y}) rotate(${angle})" class=${on ? "" : "idle"}>
        <circle r="13" class="sym"></circle><path d="M-6 -8 L9 0 L-6 8 Z" class="line ${on ? "on" : ""}"></path></g>`);
    };
    const valve = (u: number, v: number, moving: string | null): void => {
      const [x, y] = at(u, v);
      symbols.push(svg`<g transform="translate(${x} ${y}) rotate(${wide ? 0 : 90})">
        <path d="M-9 -12 L9 -12 L0 0 Z M-9 12 L9 12 L0 0 Z M12 -9 L12 9 L0 0 Z" class="sym"></path>
        <circle cx="-17" cy="0" r="6.5" class="sym ${moving === "opening" || moving === "closing" ? "on" : ""}"></circle>
        <path d="M-10.5 0 L0 0" class="line"></path></g>`);
    };
    const sensor = (u: number, v: number): void => {
      const [x, y] = at(u, v);
      symbols.push(svg`<circle cx=${x} cy=${y} r="4.5" class="dot"></circle>`);
    };

    const making = flow.boilers.some((b) => b.running);
    const waterOn = isOn(flow.water?.pump ?? null);
    const using = flow.circuits.some((c) => isOn(c.pump)) || Boolean(waterOn);
    const users = flow.circuits.length + (flow.water ? 1 : 0);
    const lastSource = size.first + (flow.boilers.length - 1) * size.step;
    const lastUser = size.firstUser + (users - 1) * size.step;

    // the headers, as far as the last rung or the last output drawn on them
    const upstream = onHeaders(flow, "boilers"), downstream = onHeaders(flow, "circuits");
    const usersEnd = users ? lastUser : size.userStart + rooms(downstream) * size.slot;
    const header = (from: number, to: number, on: boolean | null): void => {
      pipe([[from, 0], [to, 0]], "supply", on);
      pipe([[from, SPAN], [to, SPAN]], "return", on);
    };
    if (size.gap) {
      if (flow.boilers.length || upstream.length) header(size.first, size.separation - size.gap / 2, making);
      if (users || downstream.length) header(size.separation + size.gap / 2, usersEnd, using);
    } else if (users || downstream.length) {
      header(size.first, usersEnd, making || using);
    } else if (flow.boilers.length > 1 || upstream.length) {
      header(size.first, upstream.length ? size.separation : lastSource, making);
    }

    // the outputs the owner placed: a pump on a header, with the name given or what the output is set to
    const nameOf = (output: FlowOutput): string => short(output.name
      || (output.use && isSaid(output.use) ? stateText(this.hass, output.use.state) : "")
      || (output.key === "circulation" ? t(lang, "flow_circulation") : OUTPUT_NAMES[output.key]), 17);
    const placed = (output: FlowOutput, u: number): void => {
      const supply = output.place!.endsWith("_flow"), v = supply ? 0 : SPAN;
      pump(u, v, isOn(output.state), supply, true);
      const [x, y] = at(u, v);
      if (wide) {
        text(x, y + (supply ? 35 : -42), nameOf(output), "n", "middle");
        value(x, y + (supply ? 53 : -24), output.state, "middle");
      } else {
        text(x + (supply ? 22 : -22), y - 3, nameOf(output), "n", supply ? "start" : "end");
        value(x + (supply ? 22 : -22), y + 15, output.state, supply ? "start" : "end");
      }
    };
    for (const [outputs, start] of [[upstream, size.sourceEnd - size.spare], [downstream, size.userStart]] as const) {
      for (const way of ["_flow", "_return"]) {
        outputs.filter((o) => o.place!.endsWith(way)).forEach((o, i) => placed(o, start + (i + 0.5) * size.slot));
      }
    }

    // the separation spans both headers
    if (size.gap) {
      const [x1, y1] = at(size.separation - 30, -22), [x2, y2] = at(size.separation + 30, SPAN + 22);
      const x = Math.min(x1, x2), y = Math.min(y1, y2), w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
      symbols.push(svg`<rect x=${x} y=${y} width=${w} height=${h} rx="5" class="sym"></rect>`);
      if (flow.separation === "plate_exchanger") {
        symbols.push(svg`<path d=${wide ? `M${x + w} ${y} L${x} ${y + h}` : `M${x} ${y} L${x + w} ${y + h}`} class="line"></path>`);
        for (let i = 1; i < 16; i++) {
          const part = i / 16;
          symbols.push(svg`<path class="thin" d=${wide ? `M${x} ${y + h * part} h${w * (1 - part)}` : `M${x + w * part} ${y} v${h * part}`}></path>`);
        }
      }
      const name = t(lang, flow.separation === "plate_exchanger" ? "flow_plate_exchanger" : "flow_low_loss_header");
      const before = size.separation - size.gap / 2 - 6, after = size.separation + size.gap / 2 + 6;
      const [px, py] = at(before, 0), [sx, sy] = at(after, 0);
      if (flow.primary) sensor(before, 0);
      if (flow.secondary) sensor(after, 0);
      const second = flow.primary ? t(lang, "flow_secondary") : "";
      if (wide) {
        value(px + 4, py - 30, flow.primary, "end");
        if (flow.primary) text(px + 4, py - 14, t(lang, "flow_primary"), "s", "end");
        value(sx - 4, sy - 30, flow.secondary);
        if (flow.secondary && second) text(sx - 4, sy - 14, second, "s");
        text(at(size.separation, 0)[0], at(0, SPAN + 44)[1], name, "n", "middle");
      } else {
        value(px + 16, py - 12, flow.primary);
        if (flow.primary) text(px + 16, py + 4, t(lang, "flow_primary"), "s");
        value(sx + 16, sy + 12, flow.secondary);
        if (flow.secondary && second) text(sx + 16, sy + 28, second, "s");
        text(at(0, SPAN / 2)[0], at(size.separation, 0)[1] + 5, name, "n halo", "middle");
      }
    }

    // the boilers: from the return header up to the flow header
    flow.boilers.forEach((boiler: FlowBoiler, i) => {
      const u = size.first + i * size.step, on = boiler.running;
      pipe([[u, SPAN], [u, SPAN * 0.4]], "return", on);
      pipe([[u, SPAN * 0.4], [u, 0]], "supply", on);
      const [x, y] = at(u, SPAN * 0.5);
      symbols.push(svg`<rect x=${x - 34} y=${y - 32} width="68" height="64" rx="7" class="sym"></rect>
        <path d="M${x - 20} ${y + 18} h40" class="line"></path>
        <path d="M${x} ${y - 20} c9 10 12 14 12 21 a12 12 0 0 1 -24 0 c0 -5 3 -8 6 -11 c1 5 3 6 5 6 c2 -4 1 -10 1 -16 z"
          class=${on ? "fire" : "line"}></path>`);
      beside(u, SPAN * 0.14, [{ fact: boiler.supply }, { note: boiler.supply ? t(lang, "flow_supply") : undefined }]);
      const title = short(unitTitle(this.hass, boiler.unit, lang));
      const phase = boiler.phase ? short(stateText(this.hass, boiler.phase.state), 21) : "";
      if (wide) {
        text(x + 42, y - 16, title, "n");
        value(x + 42, y + 3, boiler.load);
        if (phase) text(x + 42, y + 19, phase, "s");
      } else {
        text(x, y - 42, title, "n", "middle");
        value(x, y + 50, boiler.load, "middle");
        if (phase) text(x, y + 65, phase, "s", "middle");
      }
      if (boiler.pump) {
        pump(u, SPAN * 0.76, isOn(boiler.pump), false);
        beside(u, SPAN * 0.76, [{ fact: boiler.pump }]);
      }
      beside(u, wide ? SPAN * 0.89 : SPAN * 0.87, [{ fact: boiler.ret }, { note: boiler.ret ? t(lang, "flow_return") : undefined }], "below");
    });

    // the circuits: from the flow header down to the return header
    flow.circuits.forEach((circuit: FlowCircuit, i) => {
      const u = size.firstUser + i * size.step, on = isOn(circuit.pump);
      pipe([[u, 0], [u, SPAN * 0.62]], "supply", on);
      pipe([[u, SPAN * 0.62], [u, SPAN]], "return", on);
      const moving = valveOf(circuit);
      if (circuit.mixed) valve(u, SPAN * 0.13, moving);
      if (circuit.pump) pump(u, SPAN * 0.29, on, true);
      if (circuit.supply) sensor(u, SPAN * 0.43);
      const [x, y] = at(u, SPAN * 0.67);
      // what it heats: ribs for radiators (and while nothing says it), a coil for a floor
      symbols.push(svg`<rect x=${x - 24} y=${y - 16} width="48" height="32" rx="4" class="sym"></rect>
        ${circuit.emitter === "floor"
          ? svg`<path d="M${x - 17} ${y - 9} h34 v6 h-34 v6 h34 v6 h-34" class="thin"></path>`
          : [-2, -1, 0, 1, 2].map((k) => svg`<path d="M${x + k * 8} ${y - 10} v20" class="thin"></path>`)}`);
      const device = circuit.device_id ? this.hass.devices?.[circuit.device_id] : undefined;
      // the name its owner gave the device; the one it comes with is long, and cut it loses the number that tells it apart
      const title = short(circuit.name ?? device?.name_by_user ?? t(lang, "flow_circuit", { n: circuit.n }));
      const kind = t(lang, circuit.mixed ? "flow_mixed" : "flow_direct");
      const set: Line = { fact: circuit.supply_set,
        words: circuit.supply_set ? t(lang, "ov_set", { value: stateText(this.hass, circuit.supply_set.state) }) : undefined };
      const room = circuit.room ? `${t(lang, "ov_room_temp")} ${stateText(this.hass, circuit.room.state)}` : undefined;
      const valveLine: Line = { fact: moving ? circuit.opening ?? circuit.closing : null, words: moving ? t(lang, `flow_valve_${moving}`) : undefined };
      if (circuit.mixed && wide) beside(u, SPAN * 0.13, [valveLine]);
      beside(u, SPAN * 0.29, [{ fact: circuit.pump }], "below");
      beside(u, wide ? SPAN * 0.43 : SPAN * 0.45, [{ fact: circuit.supply }, set]);
      if (wide) {
        text(x + 32, y - 6, title, "n");
        text(x + 32, y + 10, kind, "s");
        value(x + 32, y + 28, circuit.room, "start", room);
      } else {
        const [nx] = at(u, 14);
        // upright, the valve has no room for words beside it: what it does stands in the title
        if (valveLine.fact) {
          text(nx, y - 54, `${title} ·`, "n");
          value(nx + (title.length + 2) * 7.2, y - 54, valveLine.fact, "start", valveLine.words);
        } else text(nx, y - 54, `${title} · ${kind}`, "n");
        value(x, y + 34, circuit.room, "middle", room);
      }
    });

    // the hot-water tank, the last rung
    if (flow.water) {
      const u = size.firstUser + flow.circuits.length * size.step;
      pipe([[u, 0], [u, SPAN * 0.62]], "dhw", waterOn);
      pipe([[u, SPAN * 0.62], [u, SPAN]], "return", waterOn);
      if (flow.water.pump) {
        pump(u, SPAN * 0.22, waterOn, true);
        beside(u, SPAN * 0.22, [{ fact: flow.water.pump }], "below");
      }
      const [x, y] = at(u, SPAN * 0.62);
      symbols.push(svg`<rect x=${x - 36} y=${y - 42} width="72" height="84" rx="26" class="sym tank"></rect>
        <path d="M${x - 36} ${y - 2} h72" class="thin"></path>`);
      value(x, y - 12, flow.water.temp, "middle");
      value(x, y + 16, flow.water.set, "middle");
      // its circulation, where the owner says an output drives it: a loop beyond the tank
      const loop = circulating(flow)[0];
      if (loop) {
        const from = u + (wide ? 36 : 42), far = u + (wide ? 96 : 84);
        pipe([[from, SPAN * 0.52], [far, SPAN * 0.52], [far, SPAN * 0.72], [from, SPAN * 0.72]], "dhw", isOn(loop.state));
        pump(far, SPAN * 0.62, isOn(loop.state), true);
        beside(far, SPAN * 0.62, [{ note: nameOf(loop) }, { fact: loop.state }], "below");
      }
      if (wide && !loop) text(x + 45, y - 6, t(lang, "ov_hot_water"), "n");
      else if (wide) text(x + 12, y - 50, t(lang, "ov_hot_water"), "n"); // the loop takes the place beside the tank
      else text(x, y - 50, t(lang, "ov_hot_water"), "n", "middle");
    }

    // the outside sensor, in the corner of a wide card (above the drawing on a narrow one)
    if (wide && flow.outside) {
      const x = size.width - 150, y = 22;
      symbols.push(svg`<path d="M${x} ${y + 4} l12 -11 l12 11 M${x + 3} ${y + 2} v12 h18 v-12" class="line"></path>`);
      value(x + 32, y + 6, flow.outside);
      text(x + 32, y + 21, t(lang, "ov_outside"), "s");
    }

    return html`<svg viewBox="0 0 ${size.width} ${size.height}" role="group" aria-label=${t(lang, "flow_card_name")}
      style="max-width:${wide ? Math.round(size.width * 1.15) : 520}px">${pipes}${symbols}${texts}</svg>`;
  }

  static styles = css`
    :host {
      display: block;
      --flow-supply: var(--weishaupt-flow-supply-color, #d9532f);
      --flow-return: var(--weishaupt-flow-return-color, #3a7bd5);
      --flow-dhw: var(--weishaupt-flow-hot-water-color, #c9a227);
    }
    .card {
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--primary-text-color);
      border-radius: var(--ha-card-border-radius, 12px);
      border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color));
      box-shadow: var(--ha-card-box-shadow, none);
      padding: 12px 16px 16px;
    }
    .embedded summary {
      cursor: pointer;
      font-weight: 500;
      padding: 4px 0;
    }
    h2 {
      font-size: var(--ha-card-header-font-size, 20px);
      font-weight: 400;
      margin: 0 0 8px;
    }
    .message {
      color: var(--secondary-text-color);
      margin: 0;
    }
    .message.away {
      border-left: 4px solid var(--warning-color);
      padding-left: 8px;
      margin-bottom: 10px;
      color: var(--primary-text-color);
    }
    .faults {
      display: grid;
      gap: 4px;
      margin-bottom: 8px;
    }
    .fault {
      text-align: left;
      font: inherit;
      color: var(--error-color);
      background: none;
      border: 1px solid var(--error-color);
      border-radius: 6px;
      padding: 4px 8px;
      cursor: pointer;
    }
    .mode {
      display: flex;
      flex-wrap: wrap;
      gap: 2px 20px;
      margin: 0 0 6px;
      color: var(--secondary-text-color);
    }
    .mode b {
      color: var(--primary-text-color);
      font-weight: 500;
    }
    .value {
      font: inherit;
      font-weight: 500;
      color: var(--primary-text-color);
      background: none;
      border: none;
      padding: 0;
      cursor: pointer;
    }
    svg {
      display: block;
      width: 100%;
      height: auto;
      margin: 0 auto;
    }
    .pipe {
      fill: none;
      stroke-width: 7;
      stroke-linecap: square;
    }
    .pipe.supply { stroke: var(--flow-supply); }
    .pipe.return { stroke: var(--flow-return); }
    .pipe.dhw { stroke: var(--flow-dhw); }
    .idle { opacity: 0.38; }
    .moving {
      fill: none;
      stroke: var(--ha-card-background, var(--card-background-color, #fff));
      stroke-width: 2;
      stroke-dasharray: 6 12;
      animation: flowing 1.2s linear infinite;
    }
    @keyframes flowing {
      to { stroke-dashoffset: -18; }
    }
    @media (prefers-reduced-motion: reduce) {
      .moving { animation: none; }
    }
    .sym {
      fill: var(--ha-card-background, var(--card-background-color, #fff));
      stroke: var(--primary-text-color);
      stroke-width: 2;
    }
    .line {
      fill: none;
      stroke: var(--primary-text-color);
      stroke-width: 2;
      stroke-linejoin: round;
      stroke-linecap: round;
    }
    .line.on, .sym.on { fill: var(--success-color, #43a047); }
    .thin {
      fill: none;
      stroke: var(--primary-text-color);
      stroke-width: 1;
    }
    .fire {
      fill: var(--warning-color, #f5a623);
      stroke: var(--warning-color, #f5a623);
      stroke-width: 1;
      stroke-linejoin: round;
    }
    .dot {
      fill: var(--primary-text-color);
      stroke: var(--ha-card-background, var(--card-background-color, #fff));
      stroke-width: 1.5;
    }
    text {
      fill: var(--primary-text-color);
      font-family: inherit;
    }
    text.n { font-size: 13px; font-weight: 600; }
    text.s { font-size: 11px; fill: var(--secondary-text-color); }
    text.v {
      font-size: 15px;
      fill: var(--primary-color);
      cursor: pointer;
    }
    text.v:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    .halo {
      paint-order: stroke;
      stroke: var(--ha-card-background, var(--card-background-color, #fff));
      stroke-width: 6px;
      stroke-linejoin: round;
    }
    .legend {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 16px;
      margin: 8px 0 0;
      font-size: 0.85em;
      color: var(--secondary-text-color);
    }
    .legend i {
      display: inline-block;
      width: 22px;
      height: 5px;
      border-radius: 3px;
      margin-right: 6px;
      vertical-align: middle;
    }
    .legend .supply { background: var(--flow-supply); }
    .legend .return { background: var(--flow-return); }
    .legend .dhw { background: var(--flow-dhw); }
    .legend .idle { background: var(--secondary-text-color); }
  `;
}

/** The card's visual editor: native elements only (no internal element of Home Assistant). */
export class WeishauptFlowCardEditor extends LitElement {
  static properties = { hass: { attribute: false }, _config: { state: true }, _titles: { state: true } };

  declare _titles: Record<string, string> | undefined; // entry -> its title, for an administrator
  declare hass: Hass;
  declare _config: FlowCardConfig;

  setConfig(config: FlowCardConfig): void {
    this._config = config;
  }

  /** The titles given to the installations: two connections may bear the same name. */
  protected willUpdate(): void {
    if (this._titles || !this.hass || installationsOf(this.hass).length < 2) return;
    this._titles = {};
    this.hass.callWS<{ entry_id: string; title: string }[]>({ type: "config_entries/get", domain: "weishaupt" })
      .then((entries) => { this._titles = Object.fromEntries(entries.map((e) => [e.entry_id, e.title])); })
      .catch(() => undefined); // not an administrator: the names of the connections
  }

  private _change(changes: Partial<FlowCardConfig>): void {
    const config = { ...this._config, ...changes } as Record<string, unknown>;
    for (const key of Object.keys(config)) if (config[key] === undefined) delete config[key]; // nothing said: nothing kept
    this._config = config as unknown as FlowCardConfig;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
  }

  /** A correction of one circuit or one output: what is empty, or as detected, leaves the configuration. */
  private _fix(section: "circuits" | "outputs", key: string, changes: Record<string, unknown>): void {
    const all = { ...(this._config[section] ?? {}) } as Record<string, Record<string, unknown> | null>;
    const next: Record<string, unknown> = { ...(all[key] ?? {}), ...changes };
    for (const field of Object.keys(next)) if (next[field] === undefined || next[field] === "" || next[field] === false) delete next[field];
    if (Object.keys(next).length) all[key] = next;
    else delete all[key];
    this._change({ [section]: Object.keys(all).length ? all : undefined });
  }

  render(): TemplateResult {
    const lang = languageOf(this.hass?.language);
    const config = this._config ?? { type: `custom:${CARD}` };
    const installations = installationsOf(this.hass ?? { devices: {} } as Hass);
    const flow = this.hass ? flowOf(this.hass, config.installation ? entitiesOf(this.hass, config.installation) : undefined) : null;
    const text = (e: Event): string => (e.target as HTMLInputElement).value;
    const separationName = (s: string): string =>
      t(lang, s === "plate_exchanger" ? "flow_plate_exchanger" : s === "low_loss_header" ? "flow_low_loss_header" : "flow_none");
    const fixed = (on: boolean): TemplateResult | typeof nothing =>
      (on ? html` <span class="fixed">${t(lang, "flow_ed_corrected")}</span>` : nothing);
    const hotWater = Boolean(flow?.water) && config.hot_water?.hidden !== true;
    return html`<div class="editor">
      <label
        >${t(lang, "card_editor_title")}
        <input type="text" .value=${config.title ?? ""}
          @input=${(e: Event) => this._change({ title: text(e) || undefined })} />
      </label>
      ${installations.length > 1 || config.installation
        ? html`<label
            >${t(lang, "installation")}
            <select @change=${(e: Event) => this._change({ installation: text(e) || undefined })}>
              <option value="" ?selected=${!config.installation}>${t(lang, "inst_card_every")}</option>
              ${installations.map((i) => html`<option value=${i.entry_id} ?selected=${i.entry_id === config.installation}>
                ${this._titles?.[i.entry_id] ?? i.name}</option>`)}
              ${config.installation && !installations.some((i) => i.entry_id === config.installation)
                ? html`<option value=${config.installation} selected>${config.installation}</option>`
                : nothing}
            </select></label
          >`
        : nothing}
      <p>${t(lang, "flow_card_editor_note")}</p>
      ${flow
        ? html`<label
              ><span>${t(lang, "flow_ed_separation")}${fixed(Boolean(config.separation))}</span>
              <select class="separation" @change=${(e: Event) => this._change({ separation: (text(e) || undefined) as FlowFixes["separation"] })}>
                <option value="" ?selected=${!config.separation}>${t(lang, "flow_ed_detected", { value: separationName(flow.separation) })}</option>
                ${SEPARATIONS.map((s) => html`<option value=${s} ?selected=${s === config.separation}>${separationName(s)}</option>`)}
              </select></label
            >
            ${flow.circuits.length || flow.water
              ? html`<fieldset>
                  <legend>${t(lang, "flow_ed_circuits")}</legend>
                  ${flow.circuits.map((circuit) => {
                    const key = String(circuit.n), fix = config.circuits?.[key] ?? {};
                    const device = circuit.device_id ? this.hass.devices?.[circuit.device_id] : undefined;
                    return html`<div class="item">
                      <b>${t(lang, "flow_circuit", { n: circuit.n })} · ${t(lang, circuit.mixed ? "flow_mixed" : "flow_direct")}${fixed(Object.keys(fix).length > 0)}</b>
                      <label
                        >${t(lang, "flow_ed_name")}
                        <input type="text" .value=${fix.name ?? ""} placeholder=${device?.name_by_user ?? t(lang, "flow_circuit", { n: circuit.n })}
                          @input=${(e: Event) => this._fix("circuits", key, { name: text(e) })} />
                      </label>
                      <label
                        >${t(lang, "flow_ed_emitter")}
                        <select @change=${(e: Event) => this._fix("circuits", key, { emitter: text(e) })}>
                          <option value="" ?selected=${!fix.emitter}>${t(lang, "flow_emitter_unknown")}</option>
                          ${EMITTERS.map((m) => html`<option value=${m} ?selected=${m === fix.emitter}>${t(lang, `flow_emitter_${m}`)}</option>`)}
                        </select>
                      </label>
                      <label class="check"
                        ><input type="checkbox" .checked=${fix.hidden === true}
                          @change=${(e: Event) => this._fix("circuits", key, { hidden: (e.target as HTMLInputElement).checked })} />
                        ${t(lang, "flow_ed_hidden")}</label
                      >
                    </div>`;
                  })}
                  ${flow.water
                    ? html`<div class="item">
                        <b>${t(lang, "ov_hot_water")}${fixed(config.hot_water?.hidden === true)}</b>
                        <label class="check"
                          ><input type="checkbox" .checked=${config.hot_water?.hidden === true}
                            @change=${(e: Event) => this._change({ hot_water: (e.target as HTMLInputElement).checked ? { hidden: true } : undefined })} />
                          ${t(lang, "flow_ed_hidden")}</label
                        >
                      </div>`
                    : nothing}
                </fieldset>`
              : nothing}
            ${flow.outputs.length
              ? html`<fieldset>
                  <legend>${t(lang, "flow_ed_outputs")}</legend>
                  <p>${t(lang, "flow_ed_outputs_note")}</p>
                  ${flow.outputs.map((output) => {
                    const fix = config.outputs?.[output.key] ?? {};
                    const use = output.use && isSaid(output.use) ? stateText(this.hass, output.use.state) : "";
                    return html`<div class="item">
                      <b>${factName(this.hass, output.state)}${fixed(Boolean(fix.place))}</b>
                      ${use ? html`<span class="hint">${t(lang, "flow_ed_set_to", { value: use })}</span>` : nothing}
                      <label
                        >${t(lang, "flow_ed_place")}
                        <select @change=${(e: Event) => this._fix("outputs", output.key, { place: text(e) })}>
                          <option value="" ?selected=${!fix.place}>${t(lang, "flow_place_none")}</option>
                          ${PLACES.filter((place) => place !== "hot_water" || hotWater || fix.place === place).map(
                            (place: Place) => html`<option value=${place} ?selected=${place === fix.place}>${t(lang, `flow_place_${place}`)}</option>`,
                          )}
                        </select>
                      </label>
                      <label
                        >${t(lang, "flow_ed_name")}
                        <input type="text" .value=${fix.name ?? ""} placeholder=${use}
                          @input=${(e: Event) => this._fix("outputs", output.key, { name: text(e) })} />
                      </label>
                    </div>`;
                  })}
                </fieldset>`
              : nothing}`
        : nothing}
    </div>`;
  }

  static styles = css`
    .editor {
      display: grid;
      gap: 12px;
    }
    label {
      display: grid;
      gap: 4px;
      color: var(--secondary-text-color);
    }
    label.check {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    p {
      margin: 0;
      color: var(--secondary-text-color);
    }
    fieldset {
      display: grid;
      gap: 12px;
      margin: 0;
      padding: 8px 12px 12px;
      border: 1px solid var(--divider-color);
      border-radius: 8px;
    }
    legend {
      padding: 0 6px;
      color: var(--primary-text-color);
    }
    .item {
      display: grid;
      gap: 6px;
    }
    .item + .item {
      border-top: 1px solid var(--divider-color);
      padding-top: 10px;
    }
    .item b {
      font-weight: 500;
      color: var(--primary-text-color);
    }
    .hint {
      font-size: 0.9em;
      color: var(--secondary-text-color);
    }
    .fixed {
      font-size: 0.8em;
      font-weight: 400;
      color: var(--primary-color);
      border: 1px solid var(--primary-color);
      border-radius: 10px;
      padding: 0 6px;
      margin-left: 6px;
      white-space: nowrap;
    }
    select,
    input[type="text"] {
      font: inherit;
      padding: 6px;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 6px;
    }
  `;
}

register(CARD, WeishauptFlowCard);
register(EDITOR, WeishauptFlowCardEditor);

// listed in the dashboard's card picker
const known = window as unknown as { customCards?: { type: string; name: string; description: string }[] };
known.customCards = known.customCards ?? [];
if (!known.customCards.some((c) => c.type === CARD)) {
  const lang = languageOf(navigator.language);
  known.customCards.push({ type: CARD, name: t(lang, "flow_card_name"), description: t(lang, "flow_card_description") });
}
