// Standalone Lit view renderers extracted from weishaupt-panel.ts.

import { html, nothing, type TemplateResult } from "lit";
import { journalLine, localeOf, notUsable, STRINGS, t } from "./format.ts";
import type { JournalEntry, Tree } from "./types.ts";

/** Render the write journal view. */
export function renderJournalView(
  lang: string,
  entries: JournalEntry[] | undefined,
  journalKeep: number,
  onRefresh: () => void,
  error?: string,
): TemplateResult {
  return html`<h2>${t(lang, "journal")}</h2>
    <p class="secondary">
      ${t(lang, "journal_hint", { n: journalKeep })}
      <button class="link" @click=${onRefresh}>${t(lang, "journal_refresh")}</button>
    </p>
    ${error ? html`<p class="error" role="alert">${error}</p>` : nothing}
    ${entries === undefined
      ? error ? nothing : html`<p class="secondary">${t(lang, "loading")}</p>`
      : entries.length === 0
        ? html`<p class="secondary">${t(lang, "journal_empty")}</p>`
        : html`<div class="scroll">
            <table class="stack" role="table">
              <thead role="rowgroup">
                <tr role="row">
                  ${["journal_time", "journal_user", "journal_what", "journal_change", "journal_read_back",
                    "journal_result", "journal_frames"].map((k) => html`<th scope="col" role="columnheader">${t(lang, k)}</th>`)}
                </tr>
              </thead>
              <tbody role="rowgroup">
                ${entries.map((entry) => {
                  const line = journalLine(entry, lang);
                  return html`<tr role="row">
                    <td class="nowrap" role="cell" data-label=${t(lang, "journal_time")}>${new Date(entry.time * 1000).toLocaleString(localeOf(lang))}</td>
                    <td role="cell" data-label=${t(lang, "journal_user")}>${line.user}</td>
                    <td role="cell" data-label=${t(lang, "journal_what")}>${line.what}</td>
                    <td role="cell" data-label=${t(lang, "journal_change")}>${line.change}</td>
                    <td role="cell" data-label=${t(lang, "journal_read_back")}>${line.read_back}</td>
                    <td role="cell" data-label=${t(lang, "journal_result")}>${line.result}</td>
                    <td role="cell" data-label=${t(lang, "journal_frames")}><code>${line.frames}</code></td>
                  </tr>`;
                })}
              </tbody>
            </table>
          </div>`}`;
}

/** Render the definitions & diagnostics summary view. */
export function renderDefinitionsView(tree: Tree, lang: string, switchOn: boolean): TemplateResult {
  const d = tree.definitions;
  const list = (items: string[]): TemplateResult => {
    if (!items.length) return html`${t(lang, "none")}`;
    const ul = html`<ul>${items.map((i) => html`<li><code>${i}</code></li>`)}</ul>`;
    if (items.length <= 5) return ul;
    const summary = t(lang, items.length === 1 ? "items_count_one" : "items_count", { n: items.length });
    return html`<details><summary>${summary}</summary>${ul}</details>`;
  };
  const writes = tree.writes;
  // hub.py `capability`: present, absent, unknown or not checked
  const capability = (value: string): string => {
    const key = `cap_${value.replace(/ /g, "_")}`;
    return t(lang, "capability", { value: key in STRINGS.en ? t(lang, key) : value });
  };
  return html`<h2>${t(lang, "definitions")}</h2>
    <dl>
      <dt>${t(lang, "in_use")}</dt>
      <dd>
        ${d.version}${d.commit ? html` <code>${d.commit.slice(0, 7)}</code>` : nothing} —
        ${d.source === "bundled" ? t(lang, "source_bundled") : t(lang, "source_file", { file: d.source })}
      </dd>
      <dt>${t(lang, "ebusd")}</dt>
      <dd>
        ${tree.ebusd.endpoint ?? "?"} · ${tree.ebusd.version ?? "?"}${tree.ebusd.own_address ? ` (${tree.ebusd.own_address})` : ""} ·
        ${capability(tree.ebusd.capability)} ·
        ${t(lang, tree.ebusd.mode === "follow" ? "mode_follow" : "mode_pinned", { n: tree.ebusd.endpoints.length })}
      </dd>
      <dt>${t(lang, "writes")}</dt>
      <dd>
        ${writes
          ? html`${t(lang, switchOn ? "switch_on" : "switch_off")} ·
            ${capability(writes.capability)} ·
            ${t(lang, "per_hour", { n: writes.writes_last_hour, max: writes.max_per_hour })}`
          : t(lang, "writes_off")}
      </dd>
      <dt>${t(lang, "messages")}</dt>
      <dd>
        ${t(lang, "readable", {
          usable: d.usable,
          readable: d.usable + d.not_usable.filter((m) => m.reason === "mismatch" || m.reason === "other").length,
        })}
      </dd>
      <dt>${t(lang, "not_usable")}</dt>
      <dd>${list(notUsable(d.not_usable, lang))}</dd>
      <dt>${t(lang, "refused")}</dt>
      <dd>${list(Object.entries(d.refused).map(([file, why]) => `${file}: ${why}`))}</dd>
      <dt>${t(lang, "mismatches")}</dt>
      <dd>${list(d.mismatches.map((m) => `${m.key}: ${m.reason}${m.detail ? ` (${m.detail})` : ""}`))}</dd>
      <dt>${t(lang, "unknown_addresses")}</dt>
      <dd>${list(tree.unknown_addresses)}</dd>
      <dt>${t(lang, "named_from_metadata")}</dt>
      <dd>
        ${list(d.named_from_metadata.map((e) => (e.disabled ? `${e.entity_id} (${t(lang, "disabled")})` : e.entity_id)))}
      </dd>
      <dt>${t(lang, "not_named")}</dt>
      <dd>${list(d.not_named)}</dd>
      ${writes
        ? html`<dt>${t(lang, "read_only_settings")}</dt>
            <dd>${list(writes.read_only.map((r) => `${r.key}: ${r.reason}`))}</dd>`
        : nothing}
    </dl>`;
}
