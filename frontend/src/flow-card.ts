// The Weishaupt flow chart card: the installation drawn as a hydraulic diagram with its live values on it, read only
// and for every user. Like the installation card it reads the states of the integration's entities and their
// registry display entries only (flow.ts): no command of the panel, nothing asked from the bus, no write. A value
// opens the entity's own dialog. The drawing is worked out from what the installation has, never from an image: a
// ladder of two headers (flow and return) where each boiler, circuit and tank is a rung. On a wide card the headers
// lie across; on a narrow one the same ladder stands upright. Uses only Home Assistant's card contract and its
// theme variables, no internal element.

import { LitElement, css, html, nothing, svg, type TemplateResult } from "lit";
import { languageOf, t } from "./format.ts";
import { flowOf, isOn, valveOf, type Flow, type FlowBoiler, type FlowCircuit } from "./flow.ts";
import { entitiesOf, factName, installationsOf, stateText, unitTitle, type Fact } from "./installation.ts";
import { register } from "./register.ts";
import type { Hass } from "./types.ts";

export interface FlowCardConfig {
  type: string;
  title?: string;
  installation?: string | null; // the config entry shown, every one when absent
}

const CARD = "weishaupt-flow-card";
const EDITOR = "weishaupt-flow-card-editor";

const SPAN = 300; // between the two headers
const EXCHANGER = 96; // the room a separation takes along the headers

/** The sizes of the ladder for an installation: `wide`, the headers across. */
export function ladder(flow: Flow, wide: boolean) {
  const step = wide ? 196 : 158; // the room of one rung along the headers
  const sources = flow.boilers.length, users = flow.circuits.length + (flow.water ? 1 : 0);
  const gap = flow.separation === "none" ? 0 : EXCHANGER;
  const first = 64;
  const separation = first + sources * step - step / 2 + gap / 2 + (gap ? (wide ? 34 : 10) : 0);
  const firstUser = gap ? separation + gap / 2 + (wide ? 10 : 44) + step / 2 : first + sources * step;
  const end = firstUser + Math.max(users - 1, 0) * step + (users ? (wide ? 176 : 156) : sources ? 0 : 60);
  const top = wide ? 78 : 44; // where the flow header lies
  const across = top + SPAN + (wide ? 60 : 34);
  return { step, gap, first, separation, firstUser, end, top, width: wide ? end : across, height: wide ? across : end };
}

export class WeishauptFlowCard extends LitElement {
  static properties = { hass: { attribute: false }, _config: { state: true }, _width: { state: true } };

  declare hass: Hass;
  declare _config: FlowCardConfig;
  declare _width: number | undefined; // of the card, once measured
  private _observer?: ResizeObserver;

  setConfig(config: FlowCardConfig): void {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    // an empty line in YAML is null: every installation
    if (config.installation != null && typeof config.installation !== "string") throw new Error("installation: an entry id");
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
    if (!this.hass) return html`<div class="card"><h2>${title}</h2></div>`;
    const flow = flowOf(this.hass, config.installation ? entitiesOf(this.hass, config.installation) : undefined);
    const empty = !flow.boilers.length && !flow.circuits.length && !flow.water;
    const gone = Boolean(config.installation) && !installationsOf(this.hass).some((i) => i.entry_id === config.installation);
    // wide when the drawing with its headers across keeps its text readable in the room the card has
    const wide = (this._width ?? 0) >= ladder(flow, true).width * 0.8;
    const deviceName = (entityId: string): string => {
      const entry = this.hass.entities?.[entityId];
      const device = entry?.device_id ? this.hass.devices?.[entry.device_id] : undefined;
      return device?.name_by_user ?? device?.name ?? entityId;
    };
    const running = flow.boilers.filter((b) => b.running).length;
    const line = (label: string, fact: Fact | null): TemplateResult | typeof nothing => (fact
      ? html`<span>${label} <button class="value" @click=${() => this._open(fact.entity_id)}>${stateText(this.hass, fact.state)}</button></span>`
      : nothing);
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
        : html`<p class="mode">
              ${flow.boilers.length > 1
                ? html`<span>${t(lang, "flow_boilers")} <b>${t(lang, "ov_running_of", { n: running, total: flow.boilers.length })}</b></span>`
                : nothing}
              ${line(t(lang, "ov_flow_set"), flow.demand)} ${wide ? nothing : line(t(lang, "ov_outside"), flow.outside)}
            </p>
            ${this._drawing(flow, wide, lang)}
            <p class="legend">
              <span><i class="supply"></i>${t(lang, "flow_supply")}</span> <span><i class="return"></i>${t(lang, "flow_return")}</span>
              ${flow.water ? html`<span><i class="dhw"></i>${t(lang, "ov_hot_water")}</span>` : nothing}
              <span><i class="idle"></i>${t(lang, "flow_legend_idle")}</span>
            </p>`}
    </div>`;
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
    const pump = (u: number, v: number, on: boolean | null, forward: boolean): void => {
      const [x, y] = at(u, v);
      const angle = wide ? (forward ? 90 : -90) : forward ? 0 : 180;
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

    // the headers
    if (size.gap) {
      if (flow.boilers.length) {
        pipe([[size.first, 0], [size.separation - size.gap / 2, 0]], "supply", making);
        pipe([[size.first, SPAN], [size.separation - size.gap / 2, SPAN]], "return", making);
      }
      if (users) {
        pipe([[size.separation + size.gap / 2, 0], [lastUser, 0]], "supply", using);
        pipe([[size.separation + size.gap / 2, SPAN], [lastUser, SPAN]], "return", using);
      }
    } else if (flow.boilers.length && users) {
      pipe([[size.first, 0], [lastUser, 0]], "supply", making || using);
      pipe([[size.first, SPAN], [lastUser, SPAN]], "return", making || using);
    } else if (flow.boilers.length > 1) {
      pipe([[size.first, 0], [lastSource, 0]], "supply", making);
      pipe([[size.first, SPAN], [lastSource, SPAN]], "return", making);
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
      symbols.push(svg`<rect x=${x - 24} y=${y - 16} width="48" height="32" rx="4" class="sym"></rect>
        ${[-2, -1, 0, 1, 2].map((k) => svg`<path d="M${x + k * 8} ${y - 10} v20" class="thin"></path>`)}`);
      const device = circuit.device_id ? this.hass.devices?.[circuit.device_id] : undefined;
      // the name its owner gave the device; the one it comes with is long, and cut it loses the number that tells it apart
      const title = short(device?.name_by_user ?? t(lang, "flow_circuit", { n: circuit.n }));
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
      if (wide) text(x + 45, y - 6, t(lang, "ov_hot_water"), "n");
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
    this._config = { ...this._config, ...changes };
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
  }

  render(): TemplateResult {
    const lang = languageOf(this.hass?.language);
    const config = this._config ?? { type: `custom:${CARD}` };
    const installations = installationsOf(this.hass ?? { devices: {} } as Hass);
    return html`<div class="editor">
      <label
        >${t(lang, "card_editor_title")}
        <input type="text" .value=${config.title ?? ""}
          @input=${(e: Event) => this._change({ title: (e.target as HTMLInputElement).value || undefined })} />
      </label>
      ${installations.length > 1 || config.installation
        ? html`<label
            >${t(lang, "installation")}
            <select @change=${(e: Event) => this._change({ installation: (e.target as HTMLSelectElement).value || undefined })}>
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
    p {
      margin: 0;
      color: var(--secondary-text-color);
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
