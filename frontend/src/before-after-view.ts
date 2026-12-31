// Before and after, in the page Checks: the owner changes a setting at the unit and puts it back, the page shows what moved.
// The trial is kept by the integration (before_after.py): this only draws it and asks for the next pass. It writes nothing.

import { LitElement, html, nothing, type TemplateResult } from "lit";
import { minutes, nameOf, shownPass, STEPS, trialSent, trialUrls, type Effect, type Kind, type State, type Trial } from "./before-after.ts";
import type { Sent } from "./checks.ts";
import { checkStyles } from "./check-styles.ts";
import { label, STRINGS, t } from "./format.ts";
import { register } from "./register.ts";
import type { Hass, Tree } from "./types.ts";

const POLL = 3000; // ms between two looks at a pass under way: Home Assistant answers from memory

export class WeishauptBeforeAfter extends LitElement {
  static properties = {
    hass: { attribute: false },
    tree: { attribute: false },
    language: { type: String },
    send: { attribute: false },
    _state: { state: true },
    _busy: { state: true },
    _error: { state: true },
    _form: { state: true },
  };

  declare hass: Hass;
  declare tree: Tree;
  declare language: string;
  declare send: (sent: Sent[], urls: string[]) => TemplateResult; // the link and the copy of the page Checks
  declare _state: State | undefined;
  declare _busy: boolean;
  declare _error: string | undefined;
  declare _form: { device: string; what: string; first: string; next: string; effect: Effect | "" };
  private _timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    this.language = "en";
    this._busy = false;
    this._form = { device: "", what: "", first: "", next: "", effect: "" };
  }

  willUpdate(changed: Map<string, unknown>): void {
    if (!changed.has("tree")) return;
    if ((changed.get("tree") as Tree | undefined)?.entry_id !== this.tree.entry_id) {
      this._state = this._error = undefined;
      this._form = { device: "", what: "", first: "", next: "", effect: "" };
    }
    void this._ask();
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (this.tree && this._state) void this._ask(); // back on the page: a pass may have ended
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this._timer);
  }

  /** The state of the trial, after `command` when there is one. */
  private async _ask(command = "", more: Record<string, unknown> = {}): Promise<void> {
    const entry = this.tree.entry_id;
    clearTimeout(this._timer);
    if (command) {
      this._busy = true;
      this._error = undefined;
    }
    try {
      const state = await this.hass.callWS<State>({ type: `weishaupt/panel/before_after${command}`, entry_id: entry, ...more });
      if (entry === this.tree.entry_id) this._state = state;
    } catch (err) {
      if (command) {
        this._error = (err as { code?: string })?.code ?? "no_answer";
        void this._ask(); // the page may be behind: the trial went on in another window
      }
    } finally {
      if (command) this._busy = false;
    }
    clearTimeout(this._timer);
    if (this._state?.trial?.reading && this.isConnected) this._timer = setTimeout(() => void this._ask(), POLL);
  }

  private _why(code: string): string {
    const key = [`ba_error_${code}`, `check_${code}`].find((k) => k in STRINGS.en) ?? "check_no_answer";
    return t(this.language, key);
  }

  private _start(e: Event): void {
    e.preventDefault();
    if (this._ready()) void this._ask("_start", { ...this._form });
  }

  private _ready(): boolean {
    const { device, what, first, next, effect } = this._form;
    return !this._busy && !!device && !!effect && effect !== "circuit_type" && [what, first, next].every((v) => v.trim());
  }

  private _new(): TemplateResult {
    const lang = this.language;
    const set = (more: Partial<typeof this._form>) => { this._form = { ...this._form, ...more }; this._error = undefined; };
    const chosen = this._state?.devices.find((d) => d.id === this._form.device);
    const field = (name: "what" | "first" | "next", length: number) => html`<label>${t(lang, name === "what" ? "ba_what" : `ba_${name}_value`)}
      <input type="text" maxlength=${length} autocomplete="off" .value=${this._form[name]} ?disabled=${this._busy}
        @input=${(e: Event) => set({ [name]: (e.target as HTMLInputElement).value })} /></label>`;
    return html`<p>${t(lang, "ba_hint")}</p><p class="secondary">${t(lang, "ba_limits")}</p>
      <label>${t(lang, "check_device")}
        <select ?disabled=${this._busy} @change=${(e: Event) => set({ device: (e.target as HTMLSelectElement).value, effect: "" })}>
          <option value="" ?selected=${!chosen}>${t(lang, "check_choose")}</option>
          ${this._state!.devices.map((d) => html`<option value=${d.id} ?selected=${d.id === this._form.device}
            >${label(this.tree.devices.find((x) => x.id === d.id)?.label ?? { en: d.id }, lang)}</option>`)}
        </select></label>
      ${chosen ? html`<p class="secondary">${t(lang, "ba_duration", { n: minutes(chosen.seconds), count: chosen.messages })}</p>
        <form @submit=${(e: Event) => this._start(e)}>
          <div class="wide">${field("what", 100)}
            <label>${t(lang, "ba_effect")}
              <select ?disabled=${this._busy} @change=${(e: Event) => set({ effect: (e.target as HTMLSelectElement).value as Effect | "" })}>
                <option value="" ?selected=${!this._form.effect}>${t(lang, "check_choose")}</option>
                ${(["none", ...chosen.effects] as Effect[]).map((x) => html`<option value=${x} ?selected=${x === this._form.effect}>${t(lang, `ba_effect_${x}`)}</option>`)}
              </select></label>
            ${this._form.effect && this._form.effect !== "none" ? html`<p class="where">${t(lang, `ba_told_${this._form.effect}`)}</p>` : nothing}
          </div>
          ${field("first", 60)}${field("next", 60)}
          <button class="primary" type="submit" ?disabled=${!this._ready()}>${t(lang, "ba_start")}</button>
        </form>` : nothing}`;
  }

  /** What moved, one part for each kind; what moves by itself folded below. */
  private _moved(trial: Trial): TemplateResult | typeof nothing {
    const lang = this.language;
    const result = trial.result;
    if (!result) return nothing;
    const list = (kind: Kind) => html`<ul>${(result[kind] ?? []).map((item) => html`<li><strong>${nameOf(this.tree, item, lang)}</strong>
      <div>${STEPS.filter((s) => item.reads[s]).map((s) => shownPass(this.tree, item, s, lang)).join(" → ")}</div></li>`)}</ul>`;
    const shown = (["candidate", "unread", "moved", "later"] as const).filter((kind) => result[kind]?.length);
    return html`${shown.map((kind) => html`<h4>${t(lang, `ba_is_${kind}`)}</h4>${list(kind)}`)}
      ${shown.length ? nothing : html`<p>${t(lang, "ba_nothing")}</p>`}
      ${result.candidate?.length ? html`<p class="secondary">${t(lang, "ba_candidates")}</p>` : nothing}
      ${result.silent ? html`<p class="secondary">${t(lang, "ba_silent", { n: result.silent })}</p>` : nothing}
      ${result.own?.length ? html`<details><summary>${t(lang, "ba_is_own", { n: result.own.length })}</summary>${list("own")}</details>` : nothing}`;
  }

  private _running(trial: Trial): TemplateResult {
    const lang = this.language;
    const { step, done, total, seconds } = trial.reading!;
    return html`<p class="where">${t(lang, `ba_wait_${step}`)}</p>
      <p role="status">${t(lang, "ba_progress", { done, total, n: minutes(seconds) })}</p>
      <p class="secondary">${t(lang, "ba_close")}</p>
      ${step === "before" ? html`<button type="button" ?disabled=${this._busy} @click=${() => this._ask("_end")}>${t(lang, "ba_stop")}</button>` : nothing}`;
  }

  private _button(text: string, command: string, more: Record<string, unknown> = {}, primary = false, values = {}): TemplateResult {
    return html`<button type="button" class=${primary ? "primary" : ""} ?disabled=${this._busy} @click=${() => this._ask(command, more)}
      >${t(this.language, text, values)}</button>`;
  }

  private _open(trial: Trial): TemplateResult {
    const lang = this.language;
    const { first, next, phase } = trial;
    const waiting = phase === "change" || phase === "put_back";
    const sent = trial.result ? trialSent(this.tree, trial) : null;
    return html`<p><strong>${label(trial.label, lang)}</strong> · ${trial.what} : ${first} → ${next}</p>
      ${waiting ? html`<p class="where"><strong>${t(lang, "ba_first", { first })}</strong></p>` : nothing}
      ${trial.reading ? this._running(trial) : html`
        ${trial.error ? html`<p class="error" role="alert">${this._why(trial.error)}</p>` : nothing}
        ${phase === "before" ? this._button("ba_again", "_end", {}, true) : nothing}
        ${phase === "change" ? html`<p>${t(lang, "ba_change", { first, next })}</p>
          ${trial.effect === "operating_mode" ? html`<p>${t(lang, "ba_told_operating_mode")}</p>` : nothing}
          <p class="actions">${this._button("ba_changed", "_read", { step: "after" }, true)}
            ${this._button("ba_give_up", "_end", {}, false, { first })}</p>` : nothing}
        ${phase === "put_back" ? html`${this._moved(trial)}
          <p>${t(lang, "ba_put_back", { first })}</p>
          ${trial.result?.moved?.length || trial.result?.later?.length ? html`<p>${t(lang, "ba_not_back")}</p>` : nothing}
          <p class="actions">${this._button("ba_is_back", "_read", { step: "back" }, true, { n: minutes(trial.back_seconds ?? 60) })}
            ${this._button("ba_confirm", "_end", {}, false, { first })}
            ${this._button("ba_reread", "_read", { step: "after" }, false, { next })}</p>` : nothing}
        ${phase === "done" ? html`<p class="same">${t(lang, trial.by_hand ? "ba_done_by_hand" : "ba_done", { first })}</p>${this._moved(trial)}` : nothing}
        ${sent && phase === "done" ? this.send([sent], trialUrls(sent)) : nothing}
        ${phase === "done" ? this._button("ba_forget", "_end") : nothing}`}`;
  }

  render(): TemplateResult | typeof nothing {
    const state = this._state;
    if (!state || (!state.devices.length && !state.trial)) return nothing;
    return html`<details class="free" ?open=${!!state.trial}><summary>${t(this.language, "ba_title")}</summary>
      ${this._error ? html`<p class="error" role="alert">${this._why(this._error)}</p>` : nothing}
      ${state.trial ? this._open(state.trial) : this._new()}</details>`;
  }

  static styles = checkStyles;
}

register("weishaupt-before-after", WeishauptBeforeAfter);
