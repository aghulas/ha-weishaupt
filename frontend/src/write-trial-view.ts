// Write trial, in the page Checks: one setting moved by one step and put back. The integration runs it (write_trial.py): this
// draws it, and sends the owner's confirmation of the values shown.

import { LitElement, html, nothing, type TemplateResult } from "lit";
import { minutes, nameOf, shownPass, trialUrls } from "./before-after.ts";
import { codedName, type Sent } from "./checks.ts";
import { checkStyles } from "./check-styles.ts";
import { label, STRINGS, t } from "./format.ts";
import { register } from "./register.ts";
import type { Hass, Tree } from "./types.ts";
import { settingRow, shownValue, writeSent, type Display, type Setting, type WriteState, type WriteTrial } from "./write-trial.ts";

const POLL = 3000; // ms between two looks at a trial under way: Home Assistant answers from memory

export class WeishauptWriteTrial extends LitElement {
  static properties = {
    hass: { attribute: false },
    tree: { attribute: false },
    language: { type: String },
    send: { attribute: false },
    _state: { state: true },
    _busy: { state: true },
    _error: { state: true },
    _key: { state: true },
    _display: { state: true },
  };

  declare hass: Hass;
  declare tree: Tree;
  declare language: string;
  declare send: (sent: Sent[], urls: string[]) => TemplateResult; // the link and the copy of the page Checks
  declare _state: WriteState | undefined;
  declare _busy: boolean;
  declare _error: string | undefined; // already in the owner's language
  declare _key: string;
  declare _display: Display;
  private _timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    this.language = "en";
    this._busy = false;
    this._key = "";
    this._display = "none";
  }

  willUpdate(changed: Map<string, unknown>): void {
    if (!changed.has("tree")) return;
    if ((changed.get("tree") as Tree | undefined)?.entry_id !== this.tree.entry_id) {
      this._state = this._error = undefined;
      this._key = "";
      this._display = "none";
    }
    void this._ask();
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (this.tree && this._state) void this._ask();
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
      const state = await this.hass.callWS<WriteState>({ type: `weishaupt/panel/write_trial${command}`, entry_id: entry, language: this.language, ...more });
      if (entry === this.tree.entry_id) this._state = state;
    } catch (err) {
      if (command) {
        const { code, message } = (err ?? {}) as { code?: string; message?: string };
        this._error = code === "write_refused" && message ? message : this._why(code ?? "no_answer");
        void this._ask(); // the page may be behind: the trial went on in another window
      }
    } finally {
      if (command) this._busy = false;
    }
    clearTimeout(this._timer);
    if (this._state?.trial?.reading && this.isConnected) this._timer = setTimeout(() => void this._ask(), POLL);
  }

  private _why(code: string): string {
    return t(this.language, [`wt_error_${code}`, `check_${code}`].find((k) => k in STRINGS.en) ?? "check_no_answer");
  }

  private _devices(ids: string[]): string {
    return ids.map((id) => label(this.tree.devices.find((d) => d.id === id)?.label ?? { en: id }, this.language)).join(", ");
  }

  private _name(key: string): string {
    const row = settingRow(this.tree, key);
    return row ? codedName(row, this.language) : key;
  }

  private _button(text: string, command: string, more: Record<string, unknown> = {}, primary = false, values = {}): TemplateResult {
    return html`<button type="button" class=${primary ? "primary" : ""} ?disabled=${this._busy} @click=${() => this._ask(command, more)}
      >${t(this.language, text, values)}</button>`;
  }

  private _new(): TemplateResult {
    const lang = this.language;
    const { settings, closed } = this._state!;
    const chosen: Setting | undefined = settings.find((s) => s.key === this._key);
    return html`<p>${t(lang, "wt_hint")}</p><p class="secondary">${t(lang, "wt_limits")}</p>
      ${closed ? html`<p class="where">${t(lang, "wt_closed")}</p>` : html`
        <label>${t(lang, "wt_setting")}
          <select ?disabled=${this._busy} @change=${(e: Event) => { this._key = (e.target as HTMLSelectElement).value; this._error = undefined; }}>
            <option value="" ?selected=${!chosen}>${t(lang, "check_choose")}</option>
            ${settings.map((s) => html`<option value=${s.key} ?selected=${s.key === this._key}>${this._devices(s.devices.slice(0, 1))} · ${this._name(s.key)}</option>`)}
          </select></label>
        ${chosen ? html`${chosen.devices.length > 1 ? html`<p class="where">${t(lang, "wt_shared", { devices: this._devices(chosen.devices) })}</p>` : nothing}
          <p class="secondary">${t(lang, "wt_duration", { n: minutes(chosen.seconds.before), m: minutes(chosen.seconds.write) })}</p>
          ${this._button("wt_prepare", "_start", { key: chosen.key }, true)}` : nothing}`}`;
  }

  private _running(trial: WriteTrial, values: Record<string, string>): TemplateResult {
    const lang = this.language;
    const { step, done, total, seconds } = trial.reading!;
    return html`<p role="status"><strong>${t(lang, `wt_wait_${step}`, values)}</strong></p>
      ${total > 1 ? html`<p>${t(lang, "ba_progress", { done, total, n: minutes(seconds) })}</p>` : nothing}
      <p class="secondary">${t(lang, step === "before" ? "ba_close" : "wt_close")}</p>
      ${step === "before" ? this._button("ba_stop", "_end") : nothing}`;
  }

  private _others(trial: WriteTrial): TemplateResult {
    const lang = this.language;
    if (!trial.others) return html`<p class="secondary">${t(lang, "wt_others_none")}</p>`;
    if (!trial.others.changed.length) return html`<p>${t(lang, "wt_others_same", { n: trial.others.compared })}</p>`;
    return html`<p class="error">${t(lang, "wt_others_changed")}</p>
      <ul>${trial.others.changed.map((item) => html`<li><strong>${nameOf(this.tree, item, lang)}</strong>
        <div>${shownPass(this.tree, item, "before", lang)} → ${shownPass(this.tree, item, "after", lang)}</div></li>`)}</ul>`;
  }

  private _open(trial: WriteTrial): TemplateResult {
    const lang = this.language;
    const value = (v: number | null) => shownValue(this.tree, trial.key, v, lang);
    const values = { first: value(trial.first), next: value(trial.next), held: value(trial.held) };
    const outcome = trial.interrupted || !trial.outcome ? "interrupted" : trial.outcome;
    const why = trial.reason && (`wt_reason_${trial.reason.code}` in STRINGS.en ? t(lang, `wt_reason_${trial.reason.code}`) : trial.reason.message);
    const head = html`<p><strong>${trial.labels.map((l) => label(l, lang)).join(", ")}</strong> · ${this._name(trial.key)}</p>`;
    const byHand = html`<p class="where"><strong>${t(lang, "wt_by_hand", values)}</strong></p>`;
    if (trial.reading) return html`${head}${trial.phase === "open" || trial.phase === "ready" ? byHand : nothing}${this._running(trial, values)}`;
    if (trial.phase === "prepare") {
      return html`${head}<p class="error" role="alert">${this._why(trial.error ?? "no_answer")}</p>${this._button("ba_again", "_end", {}, true)}`;
    }
    if (trial.phase === "ready") {
      return html`${head}<p>${t(lang, "wt_held", values)}<br />${t(lang, "wt_next", values)}</p>${byHand}
        ${trial.devices.length > 1 ? html`<p>${t(lang, "wt_shared", { devices: this._devices(trial.devices) })}</p>` : nothing}
        <p>${t(lang, "wt_leave")}</p>
        <p class="actions">${this._button("wt_confirm", "_confirm", { first: trial.first, next: trial.next }, true, values)}
          ${this._button("wt_cancel", "_end")}</p>`;
    }
    const good = trial.phase === "done" && (outcome === "put_back" || outcome === "changed_again");
    const told = html`<p class=${good ? "same" : trial.phase === "open" ? "error" : ""} role="status"><strong>${t(lang, `wt_is_${outcome}`, values)}</strong></p>
      ${why ? html`<p>${t(lang, "wt_why", { text: why })}</p>` : nothing}
      ${trial.replaced !== null && trial.replaced !== undefined ? html`<p class="error">${t(lang, "wt_replaced", { ...values, held: value(trial.replaced) })}</p>` : nothing}`;
    if (trial.phase === "open") {
      return html`${head}${told}<p class="where"><strong>${t(lang, "ba_first", values)}</strong></p>
        ${trial.error ? html`<p class="error" role="alert">${this._why(trial.error)}</p>` : nothing}
        <p class="actions">${this._button("wt_read", "_read", {}, true)}
          ${trial.other ? this._button("wt_keep", "_keep", { value: trial.held }, false, values) : nothing}</p>`;
    }
    const sent = writeSent(this.tree, trial, this._display);
    const written = outcome !== "refused";
    return html`${head}${trial.by_hand || trial.kept ? nothing : told}
      ${trial.by_hand ? html`<p class="same">${t(lang, "wt_by_owner", values)}</p>` : trial.kept ? html`<p>${t(lang, "wt_kept", values)}</p>` : nothing}
      ${written ? html`${trial.kept ? nothing : this._others(trial)}
        <label>${t(lang, "wt_display", values)}
          <select @change=${(e: Event) => { this._display = (e.target as HTMLSelectElement).value as Display; }}>
            ${(["none", "yes", "no"] as const).map((x) => html`<option value=${x} ?selected=${x === this._display}>${t(lang, `wt_display_${x}`)}</option>`)}
          </select></label>
        ${this.send([sent], trialUrls(sent))}` : nothing}
      ${this._button("ba_forget", "_end")}`;
  }

  render(): TemplateResult | typeof nothing {
    const state = this._state;
    if (!state || (!state.settings.length && !state.closed && !state.trial)) return nothing;
    return html`<details class="free" ?open=${!!state.trial}><summary>${t(this.language, "wt_title")}</summary>
      ${this._error ? html`<p class="error" role="alert">${this._error}</p>` : nothing}
      ${state.trial ? this._open(state.trial) : this._new()}</details>`;
  }

  static styles = checkStyles;
}

register("weishaupt-write-trial", WeishauptWriteTrial);
