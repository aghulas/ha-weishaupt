// The page Checks of the panel: one value at a time, the owner types what the display shows, then the device is read.
// Uses only Home Assistant's theme variables. Nothing is sent to GitHub from here: a link the owner opens, or a copy.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { checkable, fullText, issueUrls, shownRead, verdict, weakness, type CheckAnswer, type CheckResult } from "./checks.ts";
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
    _results: { state: true },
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
  declare _copied: boolean;
  declare _results: CheckResult[];

  constructor() {
    super();
    this.language = "en";
    this._device = this._key = this._typed = "";
    this._installer = this._busy = this._copied = false;
    this._results = [];
  }

  willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("tree") && (changed.get("tree") as Tree | undefined)?.entry_id !== this.tree.entry_id) {
      this._results = KEPT.get(this.tree.entry_id) ?? [];
      this._device = this._key = this._typed = "";
    }
  }

  private _keep(results: CheckResult[]): void {
    this._results = results;
    this._copied = false;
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
    this._busy = true;
    this._error = undefined;
    try {
      this._add(row, device, await this.hass.callWS<CheckAnswer>(
        { type: "weishaupt/panel/check", entry_id: this.tree.entry_id, key: row.key }));
    } catch (err) {
      const key = `check_${(err as { code?: string })?.code}`;
      this._error = t(this.language, key in STRINGS.en ? key : "check_no_answer");
    } finally {
      this._busy = false;
    }
  }

  private async _copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(fullText(this._results));
      this._copied = true;
    } catch {
      // no clipboard without https: the text below is there to be selected
      this.renderRoot.querySelector("details")?.setAttribute("open", "");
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
        </form>` : nothing}
      ${this._error ? html`<p class="error" role="alert">${this._error}</p>` : nothing}`;
  }

  private _list(): TemplateResult {
    const lang = this.language;
    const urls = issueUrls(this._results);
    return html`<h3>${t(lang, "check_results")}</h3>
      <ul aria-live="polite">${this._results.map((r, i) => html`<li>
        <strong>${this._name(r.row)}</strong>
        ${r.answer ? html`<div>${t(lang, "check_pair", { typed: r.typed, read: r.answer.reads.map((x) => shownRead(r.row, x, lang)).join(" → ") })}</div>` : nothing}
        <div class=${`verdict ${r.verdict}`}>${t(lang, `check_is_${r.verdict}`)}</div>
        ${r.weak && r.verdict === "same" ? html`<div class="secondary">${t(lang, `check_weak_${r.weak}`)}</div>` : nothing}
        <button class="link" @click=${() => this._keep(this._results.filter((_, j) => j !== i))}>${t(lang, "check_remove")}</button>
      </li>`)}</ul>
      <p class="secondary">${t(lang, "check_send_hint")}</p>
      <p class="actions">
        ${urls.map((url, i) => html`<a class="primary" href=${url} target="_blank" rel="noopener noreferrer"
          >${t(lang, "check_issue")}${urls.length > 1 ? ` ${i + 1}/${urls.length}` : ""}</a>`)}
        <button type="button" @click=${() => this._copy()}>${t(lang, this._copied ? "check_copied" : "check_copy")}</button>
      </p>
      <details><summary>${t(lang, "check_text")}</summary><pre>${fullText(this._results)}</pre></details>`;
  }

  render(): TemplateResult {
    const lang = this.language;
    const device = this.tree.devices.find((d) => d.id === this._device);
    const devices = this.tree.devices.filter((d) => checkable(d, true).length);
    const experimental = this.tree.devices.some((d) => d.rows.some((r) => r.experimental));
    return html`<h2>${t(lang, "checks")}</h2>
      <p>${t(lang, "checks_hint")}</p>
      ${!this.tree.field_checks
        ? html`<p class="error">${t(lang, "check_bridge_too_old")}</p>`
        : html`${experimental ? nothing : html`<p class="secondary">${t(lang, "check_no_experimental")}</p>`}
          <label>${t(lang, "check_device")}
            <select ?disabled=${this._busy} @change=${(e: Event) => { this._device = (e.target as HTMLSelectElement).value; this._key = this._typed = ""; this._error = undefined; }}>
              <option value="" ?selected=${!device}>${t(lang, "check_choose")}</option>
              ${devices.map((d) => html`<option value=${d.id} ?selected=${d.id === this._device}>${label(d.label, lang)}</option>`)}
            </select></label>
          ${experimental ? html`<label class="tick"><input type="checkbox" .checked=${this._installer} ?disabled=${this._busy}
            @change=${(e: Event) => { this._installer = (e.target as HTMLInputElement).checked; this._key = ""; }} />${t(lang, "check_installer")}</label>` : nothing}
          ${device ? this._question(device, checkable(device, this._installer)) : nothing}`}
      ${this._results.length ? this._list() : nothing}`;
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
