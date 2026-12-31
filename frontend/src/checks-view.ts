// The page Checks of the panel: one value at a time, the owner types what the display shows, then the device is read.
// The questions of the definitions first, five at a time; any other value below. Uses only Home Assistant's theme variables.
// Nothing is sent to GitHub from here: a link the owner opens, or a copy.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import {
  askable, checkable, fullText, issueUrls, outcome, questionResults, QUESTIONS_AT_ONCE, shownRead, toSent, verdict, weakness,
  type Asked, type CheckAnswer, type CheckResult, type Questions, type Sent,
} from "./checks.ts";
import { label, STRINGS, t } from "./format.ts";
import { register } from "./register.ts";
import type { Device, Hass, Row, Tree } from "./types.ts";

// the results of each installation, until the browser reloads the page: leaving the page Checks does not lose them
const KEPT = new Map<string, CheckResult[]>();

export class WeishauptChecks extends LitElement {
  static properties = {
    hass: { attribute: false },
    tree: { attribute: false },
    language: { type: String },
    _device: { state: true },
    _key: { state: true },
    _typed: { state: true },
    _installer: { state: true },
    _busy: { state: true },
    _error: { state: true },
    _copied: { state: true },
    _uncopied: { state: true },
    _results: { state: true },
    _questions: { state: true },
    _batch: { state: true },
    _at: { state: true },
    _answers: { state: true },
  };

  declare hass: Hass;
  declare tree: Tree;
  declare language: string;
  declare _device: string;
  declare _key: string;
  declare _typed: string;
  declare _installer: boolean;
  declare _busy: boolean;
  declare _error: string | undefined;
  declare _copied: string | undefined; // the text copied
  declare _uncopied: string | undefined; // the text the browser would not copy: shown and selected instead
  declare _results: CheckResult[];
  declare _questions: Questions;
  declare _batch: string[]; // the ids asked now, five at most
  declare _at: number;
  declare _answers: string[]; // typed for the question shown, one per value
  private _passed = new Set<string>(); // answered or put off on this visit

  constructor() {
    super();
    this.language = "en";
    this._device = this._key = this._typed = "";
    this._installer = this._busy = false;
    this._results = [];
    this._reset();
  }

  private _reset(): void {
    this._questions = { open: [], answered: [] };
    this._batch = this._answers = [];
    this._at = 0;
    this._passed.clear();
  }

  willUpdate(changed: Map<string, unknown>): void {
    if (!changed.has("tree")) return;
    if ((changed.get("tree") as Tree | undefined)?.entry_id !== this.tree.entry_id) {
      this._results = KEPT.get(this.tree.entry_id) ?? [];
      this._device = this._key = this._typed = "";
      this._reset();
    }
    void this._load("questions");
  }

  /** The questions left and the answers kept; `command` may keep or forget one first. */
  private async _load(command: string, more: Record<string, unknown> = {}): Promise<boolean> {
    const entry = this.tree.entry_id;
    try {
      const questions = await this.hass.callWS<Questions>({ type: `weishaupt/panel/${command}`, entry_id: entry, ...more });
      if (entry !== this.tree.entry_id) return true; // another installation meanwhile
      this._questions = questions;
      if (!this._batch.length) this._more();
      return true;
    } catch {
      return false;
    }
  }

  /** The questions not seen on this visit. */
  private _left(): Asked[] {
    return askable(this.tree, this._questions.open, this._installer).filter((a) => !this._passed.has(a.question.id));
  }

  private _more(): void {
    this._batch = this._left().slice(0, QUESTIONS_AT_ONCE).map((a) => a.question.id);
    this._at = 0;
    this._answers = [];
  }

  private _next(id: string): void {
    this._passed.add(id);
    this._at += 1;
    this._answers = [];
  }

  private async _answer(asked: Asked, found: boolean): Promise<void> {
    if (this._busy || (found && !this._answers.some((a) => a?.trim()))) return;
    const { id } = asked.question;
    const answer = found ? await this._ask(asked.rows[0].key) : null;
    if (found && !answer) return; // the error is shown, the question stays
    const results = questionResults(asked, this._answers, answer);
    this._keep([...this._results.filter((r) => r.question !== id), ...results]);
    const what = outcome(results);
    if (what === "retry") {
      this._answers = [];
      return;
    }
    this._next(id);
    if (!await this._load("question_answered", { question_id: id, weak: what === "weak", ...toSent(results) })) {
      this._error = t(this.language, "check_not_kept");
    }
  }

  private _forget(id: string): void {
    this._keep(this._results.filter((r) => r.question !== id));
    this._passed.delete(id);
    void this._load("question_forget", { question_id: id });
  }

  private _keep(results: CheckResult[]): void {
    this._results = results;
    this._copied = undefined;
    KEPT.set(this.tree.entry_id, results);
  }

  private _add(row: Row, device: Device, answer: CheckAnswer | null): void {
    const result: CheckResult = {
      row, device: label(device.label, "en"), typed: this._typed.trim(), answer,
      verdict: answer ? verdict(row, this._typed, answer.reads) : "not_shown",
      weak: answer ? weakness(row, answer.reads) : null,
    };
    this._keep([...this._results, result]);
    this._typed = "";
  }

  private async _read(row: Row, device: Device): Promise<void> {
    if (this._busy || !this._typed.trim()) return;
    const answer = await this._ask(row.key);
    if (answer) this._add(row, device, answer);
  }

  /** The value of a row read now, with the others of its message; null, and the reason shown, when it cannot be. */
  private async _ask(key: string): Promise<CheckAnswer | null> {
    this._busy = true;
    this._error = undefined;
    try {
      return await this.hass.callWS<CheckAnswer>({ type: "weishaupt/panel/check", entry_id: this.tree.entry_id, key });
    } catch (err) {
      const code = `check_${(err as { code?: string })?.code}`;
      this._error = t(this.language, code in STRINGS.en ? code : "check_no_answer");
      return null;
    } finally {
      this._busy = false;
    }
  }

  private async _copy(text: string, button: HTMLElement): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this._copied = text;
      this._uncopied = undefined;
    } catch {
      // no clipboard without https: the text below is opened and selected
      this._copied = undefined;
      this._uncopied = text;
      const details = button.closest(".send")?.querySelector("details");
      const pre = details?.querySelector("pre");
      details?.setAttribute("open", "");
      if (pre) window.getSelection()?.setBaseAndExtent(pre, 0, pre, pre.childNodes.length);
    }
  }

  private _name(row: Row): string {
    const code = row.vendor_codes?.map((c) => c.code).join(", ") || row.compare?.code;
    return `${label(row.label, this.language)}${code ? ` (${code})` : ""}`;
  }

  /** Where the value is on the panel or the display: what the definitions say of a hypothesis, in English. */
  private _where(row: Row): TemplateResult | typeof nothing {
    const { what, menu } = row.compare ?? {};
    return what || menu ? html`<p class="where" lang="en">${what ?? ""}${menu ? html` <span class="secondary">${menu}</span>` : nothing}</p>` : nothing;
  }

  /** The question asked now, or what is left when the five are done. */
  private _ofDefinitions(): TemplateResult | typeof nothing {
    const lang = this.language;
    const all = askable(this.tree, this._questions.open, this._installer);
    const asked = all.find((a) => a.question.id === this._batch[this._at]);
    if (!asked) {
      const left = this._left().length;
      if (!left && !this._questions.answered.length && !this._passed.size) return nothing; // none for this installation
      return html`<section><h3>${t(lang, "check_questions")}</h3>
        ${left ? html`<p>${t(lang, "check_pause", { n: left })}</p>
            <button type="button" @click=${() => this._more()}>${t(lang, "check_more")}</button>`
          : html`<p>${t(lang, all.length ? "check_none_now" : "check_none_left")}</p>`}</section>`;
    }
    const { question, device, rows } = asked;
    const several = rows.length > 1;
    return html`<section><h3>${t(lang, "check_questions")}</h3>
      <p class="secondary">${t(lang, "check_question_of", { n: this._at + 1, m: this._batch.length })} · ${label(device.label, lang)}</p>
      <p class="where">${label(question.ask, lang)}</p>
      ${question.again ? html`<p class="secondary">${t(lang, "check_again")}</p>` : nothing}
      <form @submit=${(e: Event) => { e.preventDefault(); void this._answer(asked, true); }}>
        ${rows.map((row, i) => html`<label>${several ? label(row.label, lang) : t(lang, "check_display")}
          <input type="text" maxlength="60" autocomplete="off" .value=${this._answers[i] ?? ""} ?disabled=${this._busy}
            @input=${(e: Event) => { const typed = [...this._answers]; typed[i] = (e.target as HTMLInputElement).value; this._answers = typed; }} />
        </label>`)}
        ${several ? html`<p class="secondary wide">${t(lang, "check_several")}</p>` : nothing}
        <button class="primary" type="submit" ?disabled=${this._busy || !this._answers.some((a) => a?.trim())}
          >${t(lang, this._busy ? "check_reading" : "check_read")}</button>
        <button type="button" ?disabled=${this._busy} @click=${() => this._answer(asked, false)}>${t(lang, "check_not_shown_button")}</button>
        <button type="button" ?disabled=${this._busy} @click=${() => { this._error = undefined; this._next(question.id); }}>${t(lang, "check_later")}</button>
      </form></section>`;
  }

  private _question(device: Device, rows: Row[]): TemplateResult {
    const lang = this.language;
    const row = rows.find((r) => r.key === this._key);
    const option = (r: Row) => html`<option value=${r.key} ?selected=${r.key === this._key}>${this._name(r)}</option>`;
    const [open, known] = [rows.filter((r) => r.experimental), rows.filter((r) => !r.experimental)];
    return html`<label>${t(lang, "check_value")}
        <select ?disabled=${this._busy} @change=${(e: Event) => { this._key = (e.target as HTMLSelectElement).value; this._typed = ""; this._error = undefined; }}>
          <option value="" ?selected=${!row}>${t(lang, "check_choose")}</option>
          ${open.length ? html`<optgroup label=${t(lang, "check_open")}>${open.map(option)}</optgroup>` : nothing}
          ${known.length ? html`<optgroup label=${t(lang, "check_known")}>${known.map(option)}</optgroup>` : nothing}
        </select></label>
      ${row ? html`${this._where(row)}
        <form @submit=${(e: Event) => { e.preventDefault(); void this._read(row, device); }}>
          <label>${t(lang, "check_display")}
            <input type="text" maxlength="60" autocomplete="off" .value=${this._typed} ?disabled=${this._busy}
              @input=${(e: Event) => (this._typed = (e.target as HTMLInputElement).value)} />
          </label>
          <span>${row.unit ?? ""}</span>
          <button class="primary" type="submit" ?disabled=${this._busy || !this._typed.trim()}>${t(lang, this._busy ? "check_reading" : "check_read")}</button>
          <button type="button" ?disabled=${this._busy} @click=${() => this._add(row, device, null)}>${t(lang, "check_not_shown_button")}</button>
        </form>` : nothing}`;
  }

  private _list(): TemplateResult {
    const lang = this.language;
    // the values of one question stand and fall together, in the list as in the issue
    const groups: CheckResult[][] = [];
    for (const r of this._results) {
      const last = groups[groups.length - 1];
      if (last && r.question && last[0].question === r.question) last.push(r);
      else groups.push([r]);
    }
    return html`<h3>${t(lang, "check_results")}</h3>
      <ul aria-live="polite">${groups.map((group) => html`<li>
        ${group.map((r) => html`<strong>${this._name(r.row)}</strong>
        ${r.answer ? html`<div>${t(lang, "check_pair", { typed: r.typed, read: r.answer.reads.map((x) => shownRead(r.row, x, lang)).join(" → ") })}</div>
          ${r.scale?.divide ? html`<div class="secondary">${t(lang, "check_divided", { n: r.scale.divide })}</div>` : nothing}
          ${r.scale?.step ? html`<div class="secondary">${t(lang, "check_stepped", { n: r.scale.step })}</div>` : nothing}` : nothing}
        <div class=${`verdict ${r.verdict}`}>${t(lang, `check_is_${r.verdict}`)}</div>
        ${r.verdict === "not_comparable" ? html`<div class="secondary">${t(lang, "check_by_hand")}</div>` : nothing}
        ${r.weak && r.verdict === "same" ? html`<div class="secondary">${t(lang, `check_weak_${r.weak}`)}</div>` : nothing}`)}
        <button class="link" ?disabled=${this._busy} @click=${() => (group[0].question ? this._forget(group[0].question)
          : this._keep(this._results.filter((r) => r !== group[0])))}>${t(lang, "check_remove")}</button>
      </li>`)}</ul>
      ${this._send(groups.map(toSent))}`;
  }

  /** The answers of earlier visits, with their text: a question is asked once, so nothing of it may be lost. */
  private _earlier(): TemplateResult | typeof nothing {
    const lang = this.language;
    const now = new Set(this._results.map((r) => r.question));
    const before = this._questions.answered.filter((a) => !now.has(a.id));
    if (!before.length) return nothing;
    return html`<details class="earlier"><summary>${t(lang, "check_earlier", { n: before.length })}</summary>
      <ul>${before.map((a) => html`<li>${a.ask ? html`<div>${label(a.ask, lang)}</div>` : nothing}<pre>${a.lines.join("\n")}</pre>
        ${a.ask ? html`<button class="link" ?disabled=${this._busy} @click=${() => this._forget(a.id)}>${t(lang, "check_ask_again")}</button>` : nothing}</li>`)}</ul>
      ${this._send(before)}</details>`;
  }

  private _send(sent: Sent[]): TemplateResult {
    const lang = this.language;
    const urls = issueUrls(sent);
    const text = fullText(sent);
    return html`<div class="send"><p class="secondary">${t(lang, "check_send_hint")}</p>
      <p class="actions">
        ${urls.map((url, i) => html`<a class="primary" href=${url} target="_blank" rel="noopener noreferrer"
          >${t(lang, "check_issue")}${urls.length > 1 ? ` ${i + 1}/${urls.length}` : ""}</a>`)}
        <button type="button" @click=${(e: Event) => this._copy(text, e.currentTarget as HTMLElement)}>${t(lang, this._copied === text ? "check_copied" : "check_copy")}</button>
      </p>
      <p class="error" role="status">${this._uncopied === text ? t(lang, "check_copy_failed") : nothing}</p>
      <details><summary>${t(lang, "check_text")}</summary><pre>${text}</pre></details></div>`;
  }

  render(): TemplateResult {
    const lang = this.language;
    const device = this.tree.devices.find((d) => d.id === this._device);
    const devices = this.tree.devices.filter((d) => checkable(d, true).length);
    const experimental = this.tree.devices.some((d) => d.rows.some((r) => r.experimental));
    const levels = experimental || this._questions.open.some((q) => q.level === "installer");
    const free = html`<label>${t(lang, "check_device")}
            <select ?disabled=${this._busy} @change=${(e: Event) => { this._device = (e.target as HTMLSelectElement).value; this._key = this._typed = ""; this._error = undefined; }}>
              <option value="" ?selected=${!device}>${t(lang, "check_choose")}</option>
              ${devices.map((d) => html`<option value=${d.id} ?selected=${d.id === this._device}>${label(d.label, lang)}</option>`)}
            </select></label>
          ${device ? this._question(device, checkable(device, this._installer)) : nothing}`;
    const questions = this._ofDefinitions();
    return html`<h2>${t(lang, "checks")}</h2>
      <p>${t(lang, "checks_hint")}</p>
      ${!this.tree.field_checks
        ? html`<p class="error">${t(lang, "check_bridge_too_old")}</p>`
        : html`${experimental ? nothing : html`<p class="secondary">${t(lang, "check_no_experimental")}</p>`}
          ${levels ? html`<label class="tick"><input type="checkbox" .checked=${this._installer} ?disabled=${this._busy}
            @change=${(e: Event) => { this._installer = (e.target as HTMLInputElement).checked; this._key = ""; this._more(); }} />${t(lang, "check_installer")}</label>` : nothing}
          ${questions}
          ${this._error ? html`<p class="error" role="alert">${this._error}</p>` : nothing}
          ${questions === nothing ? free : html`<details class="free"><summary>${t(lang, "check_other")}</summary>${free}</details>`}`}
      ${this._results.length ? this._list() : nothing}
      ${this._earlier()}`;
  }

  static styles = css`
    :host { display: block; max-width: 760px; }
    h2 { font-size: 20px; font-weight: 500; margin: 0 0 8px; }
    h3 { font-size: 16px; font-weight: 500; margin: 24px 0 8px; }
    label { display: block; margin: 12px 0; }
    label.tick { display: flex; gap: 8px; align-items: center; }
    select, input[type="text"] { display: block; box-sizing: border-box; width: 100%; margin-top: 4px; padding: 10px; font: inherit;
      color: var(--primary-text-color); background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 4px; }
    form { display: flex; flex-wrap: wrap; gap: 8px; align-items: end; }
    form label { flex: 1 1 200px; margin: 0; }
    form .wide { flex: 1 0 100%; margin: 0; }
    section { margin: 16px 0; }
    details.free, details.earlier { margin: 24px 0; }
    summary { cursor: pointer; min-height: 32px; }
    form span { padding-bottom: 10px; }
    button, a.primary { min-height: 40px; padding: 8px 14px; font: inherit; cursor: pointer; border-radius: 4px; box-sizing: border-box;
      border: 1px solid var(--divider-color); background: none; color: var(--primary-text-color); text-decoration: none; display: inline-block; }
    button.primary, a.primary { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color, #fff); }
    button:disabled { opacity: 0.5; cursor: default; }
    button.link { border: 0; padding: 4px 0; min-height: 0; color: var(--primary-color); }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; }
    .where { padding: 8px 12px; border-left: 3px solid var(--primary-color); }
    .secondary { color: var(--secondary-text-color); }
    .error, .different { color: var(--error-color); }
    .same { color: var(--success-color, #2e7d32); }
    .verdict { font-weight: 500; }
    ul { list-style: none; margin: 0; padding: 0; }
    li { padding: 10px 0; border-bottom: 1px solid var(--divider-color); }
    pre { white-space: pre-wrap; overflow-wrap: anywhere; }
  `;
}

register("weishaupt-checks", WeishauptChecks);
