// The Weishaupt installation card: the overview of the panel on a dashboard, read only and for every user. It
// reads the states of the integration's entities and their registry display entries only (installation.ts): no
// command of the panel (those are for administrators), nothing asked from the bus, no write. A value opens the
// entity's own dialog. Uses only Home Assistant's card contract and its theme variables, no internal element.

import { LitElement, css, html, nothing, unsafeCSS, type TemplateResult } from "lit";
import { FACT_LIST_CSS } from "./fact-list.ts";
import { languageOf, t } from "./format.ts";
import {
  entitiesOf, factName, installationsOf, overview, stateText, unitTitle, UNIT_KINDS, type UnitKind,
} from "./installation.ts";
import type { Hass } from "./types.ts";

export interface InstallationCardConfig {
  type: string;
  title?: string;
  installation?: string | null; // the config entry shown, every one when absent
  sections?: UnitKind[]; // the boxes shown, all when absent
  faults?: boolean; // the faults pending, shown unless false
}

const CARD = "weishaupt-installation-card";
const EDITOR = "weishaupt-installation-card-editor";

export class WeishauptInstallationCard extends LitElement {
  static properties = { hass: { attribute: false }, _config: { state: true } };

  declare hass: Hass;
  declare _config: InstallationCardConfig;

  setConfig(config: InstallationCardConfig): void {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    if (config.sections !== undefined && !Array.isArray(config.sections)) throw new Error("sections: a list");
    // an empty line in YAML is null: every installation
    if (config.installation != null && typeof config.installation !== "string") throw new Error("installation: an entry id");
    this._config = { ...config };
  }

  getCardSize(): number {
    return 6;
  }

  static getStubConfig(): InstallationCardConfig {
    return { type: `custom:${CARD}` };
  }

  static getConfigElement(): HTMLElement {
    return document.createElement(EDITOR);
  }

  private _open(entityId: string): void {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }

  render(): TemplateResult {
    const lang = languageOf(this.hass?.language);
    const config = this._config ?? { type: CARD };
    const title = config.title || t(lang, "inst_card_name");
    if (!this.hass) return html`<div class="card"><h2>${title}</h2></div>`;
    const view = overview(this.hass, config.installation ? entitiesOf(this.hass, config.installation) : undefined);
    const units = view.units.filter((u) => !config.sections || config.sections.includes(u.kind));
    const faults = config.faults === false ? [] : view.faults;
    // ebusd or the bridge away: every entity is unavailable, and dashes alone would not say why
    // (looked at beyond the boxes shown: one boiler off the bus is not the installation away)
    const away = view.units.length > 0 && view.units.every((u) => u.facts.every((f) => f.state.state === "unavailable"));
    const gone = Boolean(config.installation) && !installationsOf(this.hass).some((i) => i.entry_id === config.installation);
    const faultName = (entityId: string): string => {
      const state = this.hass.states[entityId];
      const entry = this.hass.entities?.[entityId];
      const device = entry?.device_id ? this.hass.devices?.[entry.device_id] : undefined;
      return device?.name_by_user ?? device?.name ?? (state ? factName(this.hass, { slot: "", entity_id: entityId, state }) : entityId);
    };
    return html`<div class="card">
      <h2>${title}</h2>
      ${faults.length
        ? html`<div class="faults" role="alert">
            ${faults.map(
              (f) => html`<button class="fault" @click=${() => this._open(f.entity_id)}>
                ${t(lang, "fault_banner", { device: faultName(f.entity_id), fault: f.text ?? f.code ?? t(lang, "ov_fault_bit") })}
              </button>`,
            )}
          </div>`
        : nothing}
      ${away ? html`<p class="message away" role="status">${t(lang, "inst_card_unavailable")}</p>` : nothing}
      ${units.length
        ? html`<div class="units">
            ${units.map(
              (unit) => html`<section>
                <h3>${unitTitle(this.hass, unit, lang)}</h3>
                <dl class="facts">
                  ${unit.facts.map(
                    (fact) => html`<div class="fact">
                      <dt>${factName(this.hass, fact)}</dt>
                      <dd><button class="value" @click=${() => this._open(fact.entity_id)}>${stateText(this.hass, fact.state)}</button></dd>
                    </div>`,
                  )}
                </dl>
              </section>`,
            )}
          </div>`
        : html`<p class="message">${t(lang, gone ? "inst_card_gone" : "inst_card_empty")}</p>`}
    </div>`;
  }

  static styles = [unsafeCSS(FACT_LIST_CSS), css`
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
    h3 {
      font-size: 1em;
      font-weight: 500;
      margin: 0 0 4px;
      overflow-wrap: break-word; /* a long device name */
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
    .units {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr));
      gap: 10px 16px;
    }
    .value {
      font: inherit;
      color: var(--primary-text-color);
      background: none;
      border: none;
      padding: 0;
      cursor: pointer;
    }
  `];
}

/** The card's visual editor: native elements only (no internal element of Home Assistant). */
export class WeishauptInstallationCardEditor extends LitElement {
  static properties = { hass: { attribute: false }, _config: { state: true }, _titles: { state: true } };

  declare _titles: Record<string, string> | undefined; // entry -> its title, for an administrator

  declare hass: Hass;
  declare _config: InstallationCardConfig;

  setConfig(config: InstallationCardConfig): void {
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

  private _change(changes: Partial<InstallationCardConfig>): void {
    this._config = { ...this._config, ...changes };
    if (this._config.sections && this._config.sections.length === UNIT_KINDS.length) delete this._config.sections;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
  }

  render(): TemplateResult {
    const lang = languageOf(this.hass?.language);
    const config = this._config ?? { type: `custom:${CARD}` };
    const shown = config.sections ?? UNIT_KINDS;
    const toggle = (kind: UnitKind, on: boolean): void =>
      this._change({ sections: UNIT_KINDS.filter((k) => (k === kind ? on : shown.includes(k))) });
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
      <fieldset>
        <legend>${t(lang, "inst_card_sections")}</legend>
        ${UNIT_KINDS.map(
          (kind) => html`<label class="check"
            ><input type="checkbox" .checked=${shown.includes(kind)}
              @change=${(e: Event) => toggle(kind, (e.target as HTMLInputElement).checked)} />
            ${t(lang, kind === "boiler" ? "ov_boiler" : `ov_${kind}`, { n: "" }).trim()}</label
          >`,
        )}
      </fieldset>
      <label class="check"
        ><input type="checkbox" .checked=${config.faults !== false}
          @change=${(e: Event) => this._change({ faults: (e.target as HTMLInputElement).checked ? undefined : false })} />
        ${t(lang, "inst_card_faults")}</label
      >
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
    fieldset {
      border: 1px solid var(--divider-color);
      border-radius: 6px;
      display: grid;
      gap: 4px;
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

if (!customElements.get(CARD)) customElements.define(CARD, WeishauptInstallationCard);
if (!customElements.get(EDITOR)) customElements.define(EDITOR, WeishauptInstallationCardEditor);

// listed in the dashboard's card picker
const known = window as unknown as { customCards?: { type: string; name: string; description: string }[] };
known.customCards = known.customCards ?? [];
if (!known.customCards.some((c) => c.type === CARD)) {
  const lang = languageOf(navigator.language);
  known.customCards.push({ type: CARD, name: t(lang, "inst_card_name"), description: t(lang, "inst_card_description") });
}
