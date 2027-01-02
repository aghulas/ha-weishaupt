// The Weishaupt panel: read only, for administrators. Device tree and menus on the left; on the right the table of
// the selected menu, the week grid of the programs, or the definitions in use. Data from the WebSocket commands of
// the integration (panel.py); a change is made in the entity a row links to (Home Assistant's own dialog).
// Uses only the custom-panel contract (hass, narrow) and Home Assistant's theme variables, no internal element.

import { LitElement, css, html, nothing, svg, unsafeCSS, type PropertyValues, type SVGTemplateResult, type TemplateResult } from "lit";
import "./week-grid.ts";
import "./flow-card.ts";
import "./checks-view.ts";
import { FACT_LIST_CSS } from "./fact-list.ts";
import { PANEL_CSS } from "./panel-styles.ts";
import { renderDefinitionsView, renderJournalView } from "./panel-views.ts";
import {
  bars,
  choose,
  decimalMark,
  decimalMarks,
  clockText,
  dragRange,
  followPlan,
  jobText,
  notReadLines,
  priceText,
  failureText,
  foldUnread,
  formatAge,
  formatNumber,
  formatRange,
  formatValue,
  isoWeekday,
  label,
  languageOf,
  localeOf,
  addDragged,
  matchesRow,
  codeText,
  codeTitle,
  faultCode,
  sortByCode,
  queuedText,
  reportHtml,
  reportRows,
  toCsv,
  formatDay,
  initialDraft,
  isOff,
  menuTree,
  missingReason,
  parseDay,
  minutesNow,
  noneSent,
  readingOf,
  redundant,
  STRINGS,
  t,
  WEEKDAYS,
  type CodeSort,
  type RowFilter,
} from "./format.ts";
import { freshInstallation } from "./installation-state.ts";
import {
  atAGlance, factName, faultOf, faultTarget, hasValue, overview, stateText, unitTitle, withLastValues, type Fact, type Fault, type Glance, type Overview,
  type Unit,
} from "./installation.ts";
import { copyPlan, copyTargets, fitsHour } from "./program-copy.ts";
import { compare, snapshotRows, type Snapshot, type SnapshotSummary } from "./snapshots.ts";
import {
  axisRooms, clip, crossesStep, flowAt, gap, jumpBand, MARKED, notEstablishedKey, roomsToDraw, segments, slopeFromChart, ticks,
  type Segment, type Support,
} from "./curve.ts";
import { entryPageUrl } from "./entry.ts";
import { showMenuButton } from "./menu-button.ts";
import { isOpen, loadFolds, navGroups, saveFold } from "./nav-fold.ts";
import { SPARK_HOURS, historyUrl, series, sparkPath, type HistoryState, type Series } from "./sparkline.ts";
import {
  buildPreset, channelName, channels, historyPoints, keysForDevice, loadChoice, openingKeys, sameKeys,
  localStamp, loggerCsv, periodRange, PERIODS, PRESETS, saveChoice,
  spliceTail, statisticPoints, STATISTICS_FROM, validChoice, valueAt, type Channel, type LoggerChoice, type Period, type Point,
  type StatisticRow,
} from "./logger.ts";
import { chart, LEFT, PLOT, TOP, WIDTH, xOf, type ChartSeries } from "./logger-chart.ts";
import type {
  Curve, Days, Device, Estimate, FaultTable, Follow, FollowAnswer, Hass, Installation, JobProgress, JournalEntry, LiveEvent,
  Program, Reading,
  Row, Tree, WriteAnswer,
} from "./types.ts";

/** A read on demand of a menu, a device or the installation: its cost first, then its job. */
interface ReadState {
  device?: string;
  menu?: string;
  price?: Estimate;
  job?: JobProgress;
  error?: string;
  reloaded?: boolean; // the entry reloaded while it ran: what was not asked was dropped
}

const ALL = "__all__";

const DEFINITIONS = "__definitions__";
const OVERVIEW = "__overview__";
const JOURNAL = "__journal__";
const SNAPSHOTS = "__snapshots__";
const CHECKS = "__checks__";
const SNAPSHOTS_KEEP = 20; // as the integration keeps them (panel.py)
const NOW = "__now__"; // the settings read now, as the other side of a comparison
const JOURNAL_KEEP = 500; // as the integration keeps them (writer.py)
const FAULTS = "__faults__";
const LOGGER = "__logger__";
// the colours of the logger's series, in the order chosen (distinct in light and dark themes)
const LOGGER_COLORS = ["#4e79a7", "#f28e2b", "#e15759", "#76b7b2", "#59a14f", "#edc948", "#b07aa1", "#ff9da7",
  "#9c755f", "#86bcb6", "#d37295", "#a0cbe8"];

/** What the logger fetched: the period, the points of each series, those from hourly statistics. */
interface LoggerData {
  sig: string; // the choice it answers
  start: number;
  end: number;
  points: Record<string, Point[]>;
  hourly: string[];
  error?: boolean; // the history did not answer
  loading: boolean;
  at: number; // when it was fetched, ms
}

/** Whether `menu` is under `ancestor` in the menus of a device. */
function descends(menus: { id: string; parent: string }[], menu: string, ancestor: string): boolean {
  let parent = menus.find((m) => m.id === menu)?.parent ?? "";
  while (parent) {
    if (parent === ancestor) return true;
    parent = menus.find((m) => m.id === parent)?.parent ?? "";
  }
  return false;
}
const PROGRAMS = "programs";

/** The rows a table folds in one line, and what that line offers beside their number. */
interface Fold {
  rows: Row[];
  id: string;
  tools: TemplateResult | typeof nothing;
}

export class WeishauptPanel extends LitElement {
  static properties = {
    hass: { attribute: false },
    narrow: { type: Boolean },
    _installations: { state: true },
    _entryId: { state: true },
    _tree: { state: true },
    _readings: { state: true },
    _programs: { state: true },
    _available: { state: true },
    _device: { state: true },
    _menu: { state: true },
    _error: { state: true },
    _tick: { state: true },
    _queued: { state: true },
    _reloading: { state: true },
    _editing: { state: true },
    _draft: { state: true },
    _rowResult: { state: true },
    _busy: { state: true },
    _dialog: { state: true },
    _weekDraft: { state: true },
    _weekResult: { state: true },
    _faults: { state: true },
    _reads: { state: true },
    _pending: { state: true },
    _followNote: { state: true },
    _hideZeroFaults: { state: true },
    _query: { state: true },
    _filter: { state: true },
    _codeSort: { state: true },
    _dragPreview: { state: true },
    _dragError: { state: true },
    _journal: { state: true },
    _journalError: { state: true },
    _history: { state: true },
    _copy: { state: true },
    _snapshots: { state: true },
    _snapshotName: { state: true },
    _compare: { state: true },
    _snapshotError: { state: true },
    _deleting: { state: true },
    _logger: { state: true },
    _loggerData: { state: true },
    _loggerHover: { state: true },
    _folds: { state: true },
    _navOpen: { state: true },
    _moreOpen: { state: true },
    _unreadOpen: { state: true },
    _searchOpen: { state: true },
  };

  declare hass: Hass;
  declare narrow: boolean;
  declare _installations: Installation[] | undefined;
  declare _entryId: string | undefined;
  declare _tree: Tree | undefined;
  declare _readings: Record<string, Reading | null>;
  declare _programs: Record<string, Days>;
  declare _available: boolean;
  _away?: string;
  declare _device: string | undefined;
  declare _menu: string | undefined;
  declare _error: string | undefined;
  declare _tick: number;
  declare _queued: Record<string, Estimate>;
  declare _reloading: boolean;
  declare _editing: string | undefined; // key of the row being changed
  declare _draft: string;
  declare _rowResult: Record<string, { text: string; error: boolean }>;
  declare _busy: boolean;
  declare _dialog: { answer: WriteAnswer; target: string; boiler?: boolean } | undefined; // a confirmation asked by the writer
  declare _weekDraft: Record<string, Record<string, string>>; // program -> day -> text being edited
  declare _weekResult: Record<string, { text: string; error: boolean }>;
  declare _faults: FaultTable[] | undefined;
  declare _reads: Record<string, ReadState>; // scope (ALL, device, device|menu) -> its read on demand
  declare _pending: Record<string, boolean>; // entity id -> followed or not, chosen and not applied yet
  declare _followNote: { text: string; error: boolean } | undefined;
  declare _hideZeroFaults: boolean;
  declare _query: string;
  declare _filter: RowFilter;
  declare _codeSort: CodeSort; // the tables ordered by vendor code, or in the order of the menus
  declare _dragPreview: { program: string; day: string; start: number; end: number } | undefined;
  declare _dragError: Record<string, string>; // `${program}|${day}` -> i18n error key
  declare _journal: JournalEntry[] | undefined;
  declare _journalError: string | undefined;
  declare _history: Record<string, Series>; // entity id -> its last 24 h, from Home Assistant's history
  private _historyAt: Record<string, number> = {}; // entity id -> when its history was fetched (ms)
  declare _snapshots: SnapshotSummary[] | undefined;
  declare _snapshotName: string;
  declare _compare: { a: Snapshot; b: Snapshot | typeof NOW } | undefined;
  declare _snapshotError: string | undefined;
  declare _deleting: string | undefined; // the snapshot whose deletion waits for a second click
  declare _logger: LoggerChoice | undefined; // the logger's device, values and period, kept per installation
  declare _loggerData: LoggerData | undefined;
  declare _loggerHover: number | undefined; // the time pointed at in the logger's plot, seconds
  declare _folds: Record<string, boolean>; // device -> unfolded or not in the menu, chosen by hand or by opening a page
  declare _navOpen: boolean; // the menu of a narrow screen, unfolded under its button
  declare _unreadOpen: Record<string, boolean>; // `${device}|${menu}` -> its rows without a value are unfolded
  declare _searchOpen: boolean; // the search of a narrow screen, shown by its button
  declare _moreOpen: boolean; // the actions of the header, unfolded on a narrow screen
  private _glance?: {
    hass: Hass; tree: Tree; readings: Record<string, Reading | null> | null; view: Overview; last: Map<string, string>;
  };
  private _loggerRequest = 0;
  private _loggerChart?: { key: unknown[]; result: ReturnType<typeof chart> };
  private _snapshotCache: Record<string, Snapshot> = {};
  private _weekBase: Record<string, Days> = {}; // program being changed -> its week as last read, to compare with
  // the copy of a weekly program being prepared: its source, the target chosen, the result of the write
  declare _copy: { from: string; to: string; result?: { text: string; error: boolean } } | undefined;
  private _faultTimer?: number;
  private _drag?: { program: string; day: string; from: number; element: HTMLElement };

  private _unsubscribe?: () => void;
  private _subscription = 0; // the subscription wanted: an earlier one that answers later is given back
  private _offset = 0; // browser clock minus Home Assistant's clock, in seconds
  private _timer?: number;
  private _loading?: string;
  private _focusBack?: string; // the setting whose Change button takes the focus back

  constructor() {
    super();
    this._readings = {};
    this._history = {};
    this._snapshotName = "";
    this._programs = {};
    this._available = true;
    this._tick = 0;
    this._queued = {};
    this._reloading = false;
    this._draft = "";
    this._rowResult = {};
    this._busy = false;
    this._weekDraft = {};
    this._weekResult = {};
    this._reads = {};
    this._pending = {};
    this._hideZeroFaults = true;
    this._query = "";
    this._filter = "all";
    this._codeSort = "";
    this._dragError = {};
    this._folds = {};
    this._navOpen = false;
    this._moreOpen = false;
    this._unreadOpen = {};
    this._searchOpen = false;
  }

  private get _lang(): string {
    return languageOf(this.hass?.language);
  }

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("beforeunload", this._beforeUnload);
    window.addEventListener("click", this._beforeLink, true);
    this._timer = window.setInterval(() => {
      this._tick += 1; // ages move on
      if (this.hass) void this._loadInstallations();
    }, 30000);
    if (this._entryId) this._subscribe(this._entryId).catch(() => this._retry(this._entryId!));
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("beforeunload", this._beforeUnload);
    window.removeEventListener("click", this._beforeLink, true);
    window.clearInterval(this._timer);
    this._stopLive();
  }

  protected willUpdate(changed: PropertyValues): void {
    if (changed.has("hass") && this.hass && this._installations === undefined && !this._loading) {
      this._loading = "installations";
      void this._loadInstallations();
    }
    // the device of a page opened, from the menu or a link, stays unfolded once another page is shown
    const shown = this._pageDevice();
    if ((changed.has("_device") || changed.has("_menu")) && shown && !this._folds[shown]) {
      this._folds = { ...this._folds, [shown]: true };
    }
  }

  /** The device of the page shown; none on the pages of the whole installation. */
  private _pageDevice(): string | undefined {
    return this._menu && ![OVERVIEW, JOURNAL, SNAPSHOTS, CHECKS, LOGGER, DEFINITIONS].includes(this._menu) ? this._device : undefined;
  }

  /** The entries loaded now. Read again from time to time: one whose ebusd or bridge does not answer is loaded
   * later. The one shown stays in the list while it reloads. */
  private async _loadInstallations(): Promise<void> {
    try {
      const found = await this.hass.callWS<Installation[]>({ type: "weishaupt/panel/installations" });
      const shown = this._installations?.find((i) => i.entry_id === this._entryId);
      if (shown && !found.some((i) => i.entry_id === shown.entry_id)) found.push(shown);
      if (JSON.stringify(found) !== JSON.stringify(this._installations)) this._installations = found;
      this._error = undefined;
      if (!this._entryId && found.length) void this._select(found[0].entry_id);
    } catch (err) {
      if (this._installations === undefined) this._error = (err as Error).message;
    }
  }

  protected updated(changed: PropertyValues): void {
    if ((changed.has("_menu") || changed.has("_tree")) && this._menu === JOURNAL) void this._loadJournal();
    if (changed.has("_menu") && this._menu === SNAPSHOTS) void this._loadSnapshots();
    if (changed.has("_menu") || changed.has("_device") || changed.has("_tree")) void this._loadHistory();
    if (this._menu === LOGGER && this._tree
      && ["_menu", "_logger", "_tree", "_tick"].some((k) => changed.has(k))) void this._loadLogger();
    if (changed.has("_dialog") && this._dialog) {
      this.renderRoot.querySelector<HTMLButtonElement>(".dialog button.cancel")?.focus();
    } else if (changed.has("_editing") && this._editing) {
      this.renderRoot.querySelector<HTMLElement>("form.edit input, form.edit select")?.focus();
    }
    this._returnFocus(changed);
  }

  /** A form or a confirmation that closes takes the focus with it: back to the button that opened it, for the
   * keyboard and screen readers. Not when the user is already elsewhere in the panel. */
  private _returnFocus(changed: PropertyValues): void {
    if (this._editing || this._dialog) {
      this._focusBack = undefined;
      return;
    }
    const dialog = changed.get("_dialog") as { target: string } | undefined;
    this._focusBack = dialog?.target ?? (changed.get("_editing") as string | undefined) ?? this._focusBack;
    if (!this._focusBack) return;
    if ((this.renderRoot as ShadowRoot).activeElement) {
      this._focusBack = undefined;
      return;
    }
    const button = Array.from(this.renderRoot.querySelectorAll<HTMLButtonElement>("button[data-edit]"))
      .find((b) => b.dataset.edit === this._focusBack);
    if (button?.disabled) return; // the answer is awaited: at the next update
    button?.focus();
    this._focusBack = undefined;
  }

  private async _select(entryId: string, again = false): Promise<void> {
    this._entryId = entryId;
    if (!again) {
      this._reloading = false;
      this._tree = undefined;
      this._device = undefined;
      this._menu = undefined;
      Object.assign(this, freshInstallation()); // nothing of the installation shown before
      this._folds = loadFolds(this._storage(), entryId);
    }
    this._readings = {};
    this._history = {};
    this._historyAt = {}; // fetched again for the tables of this installation
    this._programs = {};
    this._queued = {};
    try {
      const tree = await this.hass.callWS<Tree>({ type: "weishaupt/panel/tree", entry_id: entryId });
      if (this._entryId !== entryId) return; // another installation was chosen meanwhile
      this._tree = tree;
      this._loadFaults(0);
      // after a reload, stay on the device and menu shown
      if (!tree.devices.some((d) => d.id === this._device)) {
        this._device = tree.devices[0]?.id;
        this._menu = tree.devices[0]?.menus[0]?.id;
      }
      if (!again) this._menu = OVERVIEW; // the installation at a glance first
      await this._subscribe(entryId);
    } catch (err) {
      if (this._entryId !== entryId) return;
      if (again) throw err;
      this._retry(entryId); // not loaded: it is reloading, or its ebusd or bridge does not answer
    }
  }

  /** Ask an entry that is not loaded for its tree until it is: every 2 s for a reload, then every 10 s (Home
   * Assistant tries again on its own when ebusd or the bridge does not answer). */
  private _retry(entryId: string, attempt = 0): void {
    this._reloading = true;
    window.setTimeout(() => {
      if (this._entryId !== entryId || !this.isConnected) return;
      this._select(entryId, true).then(
        () => { if (this._entryId === entryId) this._reloading = false; },
        () => this._retry(entryId, attempt + 1),
      );
    }, attempt < 15 ? 2000 : 10000);
  }

  /** The fault tables, again shortly after one of their messages was read (several arrive together). */
  private _loadFaults(delay: number): void {
    window.clearTimeout(this._faultTimer);
    this._faultTimer = window.setTimeout(async () => {
      const entryId = this._entryId;
      if (!entryId) return;
      try {
        const faults = await this.hass.callWS<FaultTable[]>({ type: "weishaupt/panel/faults", entry_id: entryId });
        if (this._entryId === entryId) this._faults = faults;
      } catch {
        // the tables stay as they were; the next reading asks again
      }
    }, delay);
  }

  private async _readFaults(device: string): Promise<void> {
    const answer = await this.hass.callWS<Estimate>({
      type: "weishaupt/panel/read_faults",
      entry_id: this._entryId,
      device,
    });
    this._queued = { ...this._queued, [`faults:${device}`]: answer };
  }

  private _report(): void {
    const tree = this._tree!;
    const lang = this._lang;
    const rows = reportRows(tree, this._readings, lang);
    const date = new Date().toLocaleString(localeOf(lang));
    const page = reportHtml(rows, lang, {
      title: t(lang, "report_title"),
      subtitle: t(lang, "report_subtitle", { date, version: tree.definitions.version }),
    });
    const view = window.open("", "_blank");
    if (!view) {
      this._rowResult = { ...this._rowResult, __report__: { text: t(lang, "report_blocked"), error: true } };
      return;
    }
    view.document.open();
    view.document.write(page);
    view.document.close();
    view.focus();
    view.print();
  }

  private _csv(): void {
    const tree = this._tree!;
    const lang = this._lang;
    const blob = new Blob([toCsv(reportRows(tree, this._readings, lang), lang)], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `weishaupt-settings-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  private _faultsView(table: FaultTable): TemplateResult {
    const lang = this._lang;
    const queued = this._queued[`faults:${table.device}`];
    const value = (v: unknown): string => (v === null || v === undefined ? "-" : String(v));
    return html`<h2>${label(table.label, lang)} — ${t(lang, "faults")}</h2>
      ${table.not_listened
        ? html`<p class="secondary">${t(lang, "faults_unread", { n: table.not_listened })}</p>
            ${queued?.job
              ? html`<p class="secondary" role="status">${jobText(queued.job, lang)}</p>
                  ${this._notRead(queued.job)}`
              : queued !== undefined
              ? html`<p class="secondary" role="status">${queuedText(queued, lang)}</p>`
              : table.to_read === 0 || table.unread === 0
                ? html`<p class="secondary">${t(lang, "faults_read_once")}</p>`
                : html`<p>
                    <button class="link" @click=${() => this._readFaults(table.device)}>${t(lang, "read_now")}</button>
                    <span class="secondary"
                      >${t(lang, "read_cost", { n: table.to_read, s: Math.round(table.to_read * 2.2) })}</span
                    >
                  </p>`}`
        : nothing}
      ${table.history
        ? html`<h3>${t(lang, "fault_history")}</h3>
            ${table.history.entries === null
              ? html`<p class="secondary">${t(lang, "day_unread")}</p>`
              : table.history.entries.length === 0
                ? html`<p class="secondary">${t(lang, "fault_none")}</p>`
                : html`${table.history.ordered ? nothing : html`<p class="secondary">${t(lang, "fault_unordered")}</p>`}
                    <div class="scroll">
                      <table class="stack" role="table">
                        <thead role="rowgroup">
                          <tr role="row">
                            <th scope="col" role="columnheader">${t(lang, "fault_code")}</th>
                            <th scope="col" role="columnheader">${t(lang, "fault_text")}</th>
                            <th scope="col" role="columnheader">${t(lang, "fault_values")}</th>
                            <th scope="col" role="columnheader">${t(lang, "fault_slot")}</th>
                          </tr>
                        </thead>
                        <tbody role="rowgroup">
                          ${table.history.entries.map(
                            (e) => html`<tr role="row">
                              <th role="rowheader" scope="row" class="nowrap" data-label=${t(lang, "fault_code")}>${e.code}</th>
                              <td role="cell" data-label=${t(lang, "fault_text")}>${label(e.text, lang) || "-"}</td>
                              <td role="cell" class="secondary" data-label=${t(lang, "fault_values")}>
                                ${e.values
                                  .map((v) => `${label(v.label, lang)} ${v.value_labels ? label(v.value_labels, lang)
                                    : v.value === null ? "-" : `${decimalMark(v.value, lang)}${v.unit ? ` ${v.unit}` : ""}`}`)
                                  .join(" · ")}
                              </td>
                              <td role="cell" data-label=${t(lang, "fault_slot")}>${e.slot}</td>
                            </tr>`,
                          )}
                        </tbody>
                      </table>
                    </div>
                    <p class="secondary">${t(lang, "fault_no_time")}</p>`}`
        : nothing}
      ${table.counters
        ? (() => {
            const zeroCount = table.counters.filter((c) => c.count === 0).length;
            const visible = this._hideZeroFaults ? table.counters.filter((c) => c.count !== 0) : table.counters;
            if (table.counters.length && table.counters.every((c) => c.count === null)) {
              return html`<h3>${t(lang, "fault_counters")}</h3><p class="secondary">${t(lang, "day_unread")}</p>`;
            }
            return html`<h3>${t(lang, "fault_counters")}</h3>
              ${zeroCount > 0
                ? html`<label class="inline-check secondary">
                    <input
                      type="checkbox"
                      .checked=${this._hideZeroFaults}
                      @change=${(e: Event) => (this._hideZeroFaults = (e.target as HTMLInputElement).checked)}
                    />
                    ${t(lang, "fault_hide_zero", { n: zeroCount })}
                  </label>`
                : nothing}
              ${visible.length === 0
                ? html`<p class="secondary">${t(lang, "fault_all_zero")}</p>`
                : html`<div class="scroll">
                    <table>
                      <thead>
                        <tr>
                          <th scope="col">${t(lang, "fault_number")}</th>
                          <th scope="col">${t(lang, "fault_count")}</th>
                          <th scope="col">${t(lang, "fault_text")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${visible.map(
                          (c) => html`<tr>
                            <th scope="row">${c.number}</th>
                            <td class=${c.count ? "num" : "secondary num"}>
                              ${c.count === null ? t(lang, "day_unread") : c.count}
                            </td>
                            <td>${label(c.text, lang) || "-"}</td>
                          </tr>`,
                        )}
                      </tbody>
                    </table>
                  </div>`}`;
          })()
        : nothing}
      ${table.log
        ? html`<h3>${t(lang, "fault_log")}</h3>
            <p>
              ${table.log.entry
                ? t(lang, "fault_log_fields", {
                    id: value(table.log.entry.id),
                    code: faultCode(table.log.entry.code, table.log.entry.fault, lang),
                    type: value(table.log.entry.type),
                    device: value(table.log.entry.device),
                    time: value(table.log.entry.time),
                  })
                : t(lang, "day_unread")}
            </p>
            <p class="secondary">${t(lang, "fault_log_hint")}</p>`
        : nothing}`;
  }

  private async _readProgram(key: string): Promise<void> {
    if (!this._entryId) return;
    const answer = await this.hass.callWS<Estimate>({
      type: "weishaupt/panel/read_program",
      entry_id: this._entryId,
      program: key,
    });
    this._queued = { ...this._queued, [key]: answer };
  }

  private async _subscribe(entryId: string): Promise<void> {
    this._stopLive();
    const wanted = this._subscription;
    const stop = await this.hass.connection.subscribeMessage<LiveEvent>(
      (event) => { if (wanted === this._subscription) this._live(event); },
      { type: "weishaupt/panel/subscribe", entry_id: entryId },
    );
    if (wanted === this._subscription) this._unsubscribe = stop;
    else void stop();
  }

  /** Give the subscription back, and take nothing more from one still being opened. */
  private _stopLive(): void {
    this._subscription += 1;
    this._unsubscribe?.();
    this._unsubscribe = undefined;
  }

  private _live(event: LiveEvent): void {
    this._offset = Date.now() / 1000 - event.now;
    if (event.reloaded) {
      // the entry unloaded (a reload): ask the new one for its tree and readings, once it is loaded again
      this._unsubscribe = undefined;
      // reads on demand live in the hub that unloaded: what they had not asked is gone
      this._reads = Object.fromEntries(Object.entries(this._reads).map(([scope, read]) => [
        scope, read.job && !read.job.ended ? { ...read, reloaded: true } : read,
      ]));
      if (this._entryId) this._retry(this._entryId);
      return;
    }
    if (event.available !== undefined) {
      this._available = event.available;
      this._away = event.away;
    }
    if (event.readings) {
      this._readings = { ...this._readings, ...event.readings };
      const keys = new Set((this._faults ?? []).flatMap((f) => f.keys));
      if (Object.keys(event.readings).some((k) => keys.has(k))) this._loadFaults(1000);
    }
    if (event.programs) {
      for (const [key, week] of Object.entries(event.programs)) this._weekReceived(key, week);
      this._programs = { ...this._programs, ...event.programs };
    }
    if (event.jobs) {
      const jobs = event.jobs;
      this._reads = Object.fromEntries(Object.entries(this._reads).map(([scope, read]) => [
        scope, read.job && jobs[read.job.id] ? { ...read, job: jobs[read.job.id] } : read,
      ]));
      // a fault table's *Read now* through the bridge is a job too
      this._queued = Object.fromEntries(Object.entries(this._queued).map(([key, queued]) => [
        key, queued.job && jobs[queued.job.id] ? { ...queued, job: jobs[queued.job.id] } : queued,
      ]));
    }
  }

  // ---- reads on demand: a menu, a device, the installation (reads only, at the reader's pace) -----------------

  private _scope(device?: string, menu?: string): string {
    return device ? (menu ? `${device}|${menu}` : device) : ALL;
  }

  private async _readCall(scope: string, start: boolean): Promise<void> {
    const read = this._reads[scope] ?? {};
    const message: Record<string, unknown> = { type: "weishaupt/panel/read_rows", entry_id: this._entryId, start };
    if (read.device) message.device = read.device;
    if (read.menu) message.menu = read.menu;
    try {
      const answer = await this.hass.callWS<Estimate>(message);
      this._reads = { ...this._reads, [scope]: start ? { ...read, price: undefined, job: answer.job } : { ...read, price: answer } };
    } catch (err) {
      this._reads = { ...this._reads, [scope]: { ...read, error: (err as Error).message } };
    }
  }

  private _price(device?: string, menu?: string): void {
    const scope = this._scope(device, menu);
    this._reads = { ...this._reads, [scope]: { device, menu } };
    void this._readCall(scope, false);
  }

  private async _stopRead(scope: string): Promise<void> {
    const read = this._reads[scope];
    if (!read?.job) return;
    try {
      const job = await this.hass.callWS<JobProgress>({
        type: "weishaupt/panel/stop_read", entry_id: this._entryId, job: read.job.id,
      });
      this._reads = { ...this._reads, [scope]: { ...read, job } };
    } catch (err) {
      this._reads = { ...this._reads, [scope]: { ...read, error: (err as Error).message } };
    }
  }

  /** What the bridge could not read in a read on demand, and why. */
  private _notRead(job: JobProgress): TemplateResult | typeof nothing {
    const lines = notReadLines(job, (key) => this._rowLabel(key), this._lang);
    if (!lines.length) return nothing;
    return html`<div class="read-bar not-read" role="status">
      ${job.not_read ? html`<strong>${t(this._lang, "bridge_not_read")}</strong>` : nothing}
      <ul>${lines.map((line) => html`<li>${line}</li>`)}</ul>
    </div>`;
  }

  /** The label of the row a message is read for, for what the bridge could not read. */
  private _rowLabel(key: string): string | undefined {
    for (const device of this._tree?.devices ?? []) {
      const row = device.rows.find((r) => r.messages.includes(key));
      if (row) return `${label(device.label, this._lang)} — ${label(row.label, this._lang)}`;
    }
    return undefined;
  }

  private _dismissRead(scope: string): void {
    const rest = { ...this._reads };
    delete rest[scope];
    this._reads = rest;
  }

  private _readBar(device?: string, menu?: string): TemplateResult {
    const lang = this._lang;
    const scope = this._scope(device, menu);
    const read = this._reads[scope];
    const what = t(lang, device ? (menu ? "read_scope_menu" : "read_scope_device") : "read_scope_all");
    if (!read) {
      return html`<p class="read-bar"><button class="link" @click=${() => this._price(device, menu)}>${what}</button></p>`;
    }
    const close = html`<button class="link" @click=${() => this._dismissRead(scope)}>${t(lang, "dismiss")}</button>`;
    if (read.error) return html`<p class="read-bar error" role="alert">${read.error} ${close}</p>`;
    if (read.job) {
      const running = !read.job.ended && !read.reloaded;
      return html`<p class="read-bar" role="status">
          ${read.reloaded ? t(lang, "job_reload") : jobText(read.job, lang)}
          ${running && read.job.total ? html`<progress max=${read.job.total} value=${read.job.done}></progress>` : nothing}
          ${running
            ? html`<button class="link" @click=${() => this._stopRead(scope)}>${t(lang, "read_stop")}</button>`
            : close}
        </p>
        ${read.reloaded ? nothing : this._notRead(read.job)}`;
    }
    if (!read.price) return html`<p class="read-bar secondary">${t(lang, "loading")}</p>`;
    return html`<p class="read-bar">
      <strong>${what}</strong> ${priceText(read.price, lang)}
      <span class="secondary">${t(lang, this._tree?.ebusd.bridge ? "bridge_scope_hint" : "read_scope_hint")}</span>
      ${read.price.queued
        ? html`<button class="primary" @click=${() => this._readCall(scope, true)}>${t(lang, "read_start")}</button>`
        : nothing}
      ${close}
    </p>`;
  }

  // ---- following: enable or disable the sensor behind a row, chosen here and applied in one go ------------------

  private _follows(): Follow[] {
    return (this._tree?.devices ?? []).flatMap((d) => [
      ...d.rows.map((r) => r.follow), ...d.programs.map((p) => p.follow),
    ]).filter((f): f is Follow => !!f);
  }

  private _followed(follow: Follow): boolean {
    return this._pending[follow.entity_id] ?? follow.enabled;
  }

  private _toggle(follow: Follow, wanted: boolean): void {
    this._pending = choose(this._pending, [follow], wanted);
    this._followNote = undefined;
  }

  private _followCell(follow: Follow | null, showLabel = true, rowLabel = ""): TemplateResult | typeof nothing {
    const lang = this._lang;
    if (!follow) return nothing;
    if (follow.blocked) return html`<span class="secondary">${t(lang, "follow_blocked")}</span>`;
    const changed = this._pending[follow.entity_id] !== undefined;
    const aria = rowLabel ? `${t(lang, "follow")} — ${rowLabel}` : t(lang, "follow");
    return html`<label class=${changed ? "follow changed" : "follow"}>
      <input type="checkbox" aria-label=${aria} .checked=${this._followed(follow)}
        @change=${(e: Event) => this._toggle(follow, (e.target as HTMLInputElement).checked)} />
      ${showLabel ? t(lang, "follow") : nothing}
    </label>`;
  }

  private _followBar(): TemplateResult | typeof nothing {
    const lang = this._lang;
    const plan = followPlan(this._pending, this._follows());
    const n = plan.enable.length + plan.disable.length;
    if (!n) {
      return this._followNote
        ? html`<div class=${this._followNote.error ? "message error" : "message"} role="status">
            ${this._followNote.text}
            <button class="ghost" type="button" aria-label=${t(lang, "dismiss")} @click=${() => (this._followNote = undefined)}>
              ×
            </button>
          </div>`
        : nothing;
    }
    return html`<div class="message follow-bar" role="status">
      <p>${t(lang, "follow_pending", { n, enable: plan.enable.length, disable: plan.disable.length })}</p>
      ${plan.enable.length ? html`<p class="secondary">${t(lang, "follow_reload", { s: 30 })}</p>` : nothing}
      ${plan.defaultsOff ? html`<p class="warning">${t(lang, "follow_defaults_off", { n: plan.defaultsOff })}</p>` : nothing}
      <details class="follow-details">
        <summary>${t(lang, "follow_details", { n })}</summary>
        <ul>
          ${plan.enable.map((id) => html`<li><code>+ ${id}</code></li>`)}
          ${plan.disable.map((id) => html`<li><code>− ${id}</code></li>`)}
        </ul>
      </details>
      <button class="primary" ?disabled=${this._busy} @click=${() => this._applyFollow()}>${t(lang, "follow_apply")}</button>
      <button class="link" @click=${() => (this._pending = {})}>${t(lang, "follow_discard")}</button>
    </div>`;
  }

  private async _applyFollow(): Promise<void> {
    const lang = this._lang;
    const plan = followPlan(this._pending, this._follows());
    this._busy = true;
    try {
      const answer = await this.hass.callWS<FollowAnswer>({
        type: "weishaupt/panel/follow", entry_id: this._entryId, enable: plan.enable, disable: plan.disable,
      });
      this._pending = {};
      const parts = [t(lang, "follow_done", { enabled: answer.enabled.length, disabled: answer.disabled.length })];
      if (answer.refused.length) parts.push(t(lang, "follow_refused", { n: answer.refused.length }));
      if (answer.reload) parts.push(t(lang, "follow_reload_soon", { s: answer.reload_after }));
      this._followNote = { text: parts.join(" "), error: answer.refused.length > 0 };
      // the registry as it is now (no reload needed for a disabled entity); a reload follows an enabled one
      if (this._entryId) await this._select(this._entryId, true);
    } catch (err) {
      this._followNote = { text: (err as Error).message, error: true };
    } finally {
      this._busy = false;
    }
  }

  private _open(entityId: string): void {
    // Home Assistant's own more-info dialog of the entity: where a change is made
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }

  private _age(reading: Reading): string {
    return formatAge(Date.now() / 1000 - this._offset - reading.when, this._lang);
  }

  // ---- rendering --------------------------------------------------------------------------------------------

  render(): TemplateResult {
    // the bar comes first whatever the panel shows: an error or an empty panel needs the way back to the menu too
    const toolbar = showMenuButton(this.hass, this.narrow);
    return html`${toolbar ? this._toolbar() : nothing}${this._content(!toolbar)}`;
  }

  /** The bar with the button of Home Assistant's menu, as on its own panels. */
  private _toolbar(): TemplateResult {
    return html`<div class="toolbar">
      <button type="button" class="menu-button" aria-label=${t(this._lang, "menu")} @click=${() => this._toggleMenu()}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path fill="currentColor" d="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z" />
        </svg>
      </button>
      <h1>${t(this._lang, "title")}</h1>
      ${this.narrow && this._installations?.length && !this._error ? this._narrowTools() : nothing}
    </div>`;
  }

  /** Opens or closes the sidebar, by the event Home Assistant listens to. */
  private _toggleMenu(): void {
    this.dispatchEvent(new CustomEvent("hass-toggle-menu", { detail: {}, bubbles: true, composed: true }));
  }

  private _content(titled: boolean): TemplateResult {
    const lang = this._lang;
    if (this._error) return html`<div class="message error" role="alert">${this._error}</div>`;
    if (this._installations === undefined) return html`<div class="message">${t(lang, "loading")}</div>`;
    if (!this._installations.length) return html`<div class="message">${t(lang, "no_installation")}</div>`;
    const chooser = this._installations.length > 1
      ? html`<label
          >${t(lang, "installation")}
          <select @change=${(e: Event) => {
            const select = e.target as HTMLSelectElement;
            if (this._mayLeave()) void this._select(select.value);
            else select.value = this._entryId ?? "";
          }}>
            ${this._installations.map(
              (i) => html`<option value=${i.entry_id} ?selected=${i.entry_id === this._entryId}>${i.title}</option>`,
            )}
          </select></label
        >`
      : nothing;
    const results = (["__report__", "__clock__"] as const).filter((key) => this._rowResult[key]).map((key) => {
      const result = this._rowResult[key];
      return html`<span class=${result.error ? "error" : "secondary"} role=${key === "__report__" ? "alert" : "status"}>
        ${result.text}
        <button class="ghost" type="button" aria-label=${t(lang, "dismiss")} @click=${() => this._dismissRowResult(key)}>×</button>
      </span>`;
    });
    // a narrow screen: the bar has the title and the tools, the header is only there for what it adds
    const header = this.narrow
      ? titled || chooser !== nothing || results.length || this._moreOpen
        ? html`<header>
            ${titled ? html`<h1>${t(lang, "title")}</h1>${this._narrowTools()}` : nothing}
            ${chooser}
            <div id="more-actions" class="more-actions" ?hidden=${!this._moreOpen}
              @keydown=${(e: KeyboardEvent) => {
                if (e.key !== "Escape") return;
                this._moreOpen = false;
                this.renderRoot.querySelector<HTMLElement>("button.more")?.focus();
              }}>${this._actions()}</div>
            ${results}
          </header>`
        : nothing
      : html`<header>
          ${titled ? html`<h1>${t(lang, "title")}</h1>` : nothing}
          ${chooser} ${this._clock()} ${this._writesPill()} ${this._actions()} ${results} ${this._optionsLink()}
        </header>`;
    const search = !this.narrow || this._searchOpen || this._searchActive();
    const readAll = !this.narrow || this._reads[ALL] !== undefined;
    return html`
      ${header}
      ${this._tree ? this._faultBanner(this._tree) : nothing}
      ${this._available ? nothing : html`<div class="message warning" role="status">${t(lang, !this._tree?.ebusd.bridge ? "unavailable" : this._away === "broker_unavailable" ? "broker_unavailable" : "bridge_offline")}</div>`}
      ${this._reloading ? html`<div class="message" role="status">${t(lang, "reloading")}</div>` : nothing}
      ${this._tree && (search || readAll)
        ? html`<div class="top-tools">${search ? this._searchBar() : nothing}${readAll ? this._readBar() : nothing}</div>`
        : nothing}
      ${this._followBar()}
      ${this._tree ? this._body(this._tree) : html`<div class="message">${t(lang, "loading")}</div>`}
      ${this._dialog ? this._confirmDialog(this._dialog.answer, this._dialog.boiler) : nothing}
    `;
  }

  /** What the header offers: the report, the CSV, the clock and, with the others on a narrow screen, the options. */
  private _actions(): TemplateResult {
    const lang = this._lang;
    return html`${this._tree
        ? html`<button class="link" @click=${() => this._report()}>${t(lang, "report")}</button>
            <button class="link" @click=${() => this._csv()}>${t(lang, "export_csv")}</button>`
        : nothing}
      ${this._tree?.writes?.clock_writable
        ? html`<button class="link" data-edit="__clock__" ?disabled=${this._busy} @click=${() => this._setClock()}>
            ${t(lang, "set_clock")}
          </button>`
        : nothing}
      ${this.narrow
        ? html`${this._tree && !this._reads[ALL]
            ? html`<button class="link" @click=${() => { this._moreOpen = false; this._price(); }}>${t(lang, "read_scope_all")}</button>`
            : nothing}${this._clock()}${this._optionsLink()}`
        : nothing}`;
  }

  /** What the bar of a narrow screen holds beside the title: the state of the writes, the search, the actions. */
  private _narrowTools(): TemplateResult {
    const lang = this._lang;
    const searching = this._searchOpen || this._searchActive();
    return html`<span class="bar-tools">
      ${this._writesPill()}
      ${this._tree
        ? html`<button type="button" class="icon search" aria-label=${t(lang, "search")} title=${t(lang, "search")}
            aria-expanded=${searching ? "true" : "false"} @click=${() => this._toggleSearch(!searching)}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path fill="currentColor" d="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z" />
            </svg>
          </button>`
        : nothing}
      <button type="button" class="icon more" aria-label=${t(lang, "more_actions")} title=${t(lang, "more_actions")}
        aria-expanded=${this._moreOpen ? "true" : "false"}
        @click=${() => (this._moreOpen = !this._moreOpen)}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <path fill="currentColor" d="M12,16A2,2 0 1,1 12,20A2,2 0 1,1 12,16M12,10A2,2 0 1,1 12,14A2,2 0 1,1 12,10M12,4A2,2 0 1,1 12,8A2,2 0 1,1 12,4Z" />
        </svg>
      </button>
    </span>`;
  }

  /** Shows the search of a narrow screen, ready to type, or hides it with what it had found. */
  private async _toggleSearch(open: boolean): Promise<void> {
    this._searchOpen = open;
    if (!open) {
      this._clearSearch();
      return;
    }
    this._moreOpen = false; // one or the other above the page
    await this.updateComplete;
    window.scrollTo?.({ top: 0 });
    this.renderRoot?.querySelector<HTMLElement>('input[type="search"]')?.focus();
  }

  // ---- writes: through the integration's writer and its guard (panel.py); nothing is written here --------------

  private async _call(message: Record<string, unknown>): Promise<WriteAnswer> {
    this._busy = true;
    try {
      const answer = await this.hass.callWS<WriteAnswer>({ ...message, entry_id: this._entryId, language: this._lang });
      if (answer.guard && this._tree?.writes) {
        this._tree = { ...this._tree, writes: { ...this._tree.writes, ...answer.guard } };
      }
      return answer;
    } catch (err) {
      // the connection to Home Assistant dropped, or it answered with an error: say what is known
      const error = err as { code?: string; message?: string };
      const lost = !error?.code || error.code === "connection_lost" || /connection/i.test(error.message ?? "");
      return {
        status: "refused",
        code: lost ? "interrupted" : error.code,
        message: lost ? t(this._lang, "interrupted") : error.message || error.code,
      };
    } finally {
      this._busy = false;
    }
  }

  /** The writes switch as Home Assistant shows it now (it follows a change made anywhere, without a reload). */
  private _switchOn(): boolean {
    const writes = this._tree?.writes;
    if (!writes) return false;
    const state = writes.switch_entity_id ? this.hass.states[writes.switch_entity_id] : undefined;
    return state ? state.state === "on" : writes.switch;
  }

  private _writesPill(): TemplateResult | typeof nothing {
    const writes = this._tree?.writes;
    if (!writes) return nothing;
    const lang = this._lang;
    const on = this._switchOn();
    const state = writes.switch_entity_id ? this.hass.states[writes.switch_entity_id] : undefined;
    const used = typeof state?.attributes.writes_last_hour === "number"
      ? state.attributes.writes_last_hour
      : writes.writes_last_hour;
    const max = typeof state?.attributes.max_writes_per_hour === "number"
      ? state.attributes.max_writes_per_hour
      : writes.max_per_hour;
    const full = on ? t(lang, "writes_pill_on", { n: used, max }) : t(lang, "writes_pill_off");
    // a narrow screen: a padlock, open or closed, and the count when they are on; the words stay for a screen reader
    const text = this.narrow
      ? html`<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path fill="currentColor" d=${on
            ? "M18,20V10H6V20H18M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6C4.89,22 4,21.1 4,20V10A2,2 0 0,1 6,8H15V6A3,3 0 0,0 12,3A3,3 0 0,0 9,6H7A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18Z"
            : "M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z"} />
        </svg><span aria-hidden="true">${on ? `${used}/${max}` : t(lang, "writes")}</span><span class="visually-hidden">${full}</span>`
      : full;
    if (writes.switch_entity_id) {
      return html`<button class="writes-pill ${on ? "on" : "off"}" title=${full} @click=${() => this._open(writes.switch_entity_id!)}>
        ${text}
      </button>`;
    }
    return html`<span class="writes-pill ${on ? "on" : "off"}" title=${full}>${text}</span>`;
  }

  private _switchOffHint(): TemplateResult {
    const lang = this._lang;
    const id = this._tree?.writes?.switch_entity_id;
    return html`<div class="error">
      ${t(lang, "switch_off_hint")}
      ${id
        ? html` <button class="link" type="button" @click=${() => this._open(id)}>${t(lang, "open_switch")}</button>`
        : nothing}
    </div>`;
  }

  private _resultText(answer: WriteAnswer): { text: string; error: boolean } {
    const lang = this._lang;
    if (answer.status === "refused") return { text: failureText(lang, answer.code, answer.message ?? ""), error: true };
    if (answer.kind === "clock" || answer.requested !== undefined) {
      return {
        text: t(lang, "clock_sent", {
          requested: answer.requested ?? "",
          frame: answer.frame ?? "",
          result: answer.result_text ?? answer.result ?? "",
        }),
        error: answer.result !== "sent",
      };
    }
    return {
      text: t(lang, "written_line", {
        before: decimalMarks(answer.before ?? "-", lang),
        after: decimalMarks(answer.after ?? "", lang),
        frame: answer.frame ? ` (${answer.frame})` : "",
        result: answer.result_text ?? answer.result ?? "",
      }),
      error: answer.result !== "ok" && answer.result !== "unchanged",
    };
  }

  private _writing(target: string, boiler = false): void {
    this._rowResult = { ...this._rowResult, [target]: { text: t(this._lang, boiler ? "writing_boiler" : "writing"), error: false } };
  }

  private async _writeRow(row: Row): Promise<void> {
    const writable = row.writable!;
    const value = Number(this._draft);
    this._writing(row.key);
    const answer = await this._call({ type: "weishaupt/panel/write", key: writable.key, value });
    this._handle(answer, row.key);
    if (answer.status !== "refused") this._editing = undefined;
  }

  private _handle(answer: WriteAnswer, target: string): void {
    if (answer.status === "confirm") {
      this._dismissRowResult(target); // the "writing…" of the request: nothing is sent before the confirmation
      const boiler = this._rowByKey(target)?.writable?.risk === "boiler";
      this._dialog = { answer, target, boiler };
      return;
    }
    this._rowResult = { ...this._rowResult, [target]: this._resultText(answer) };
  }

  private async _setClock(): Promise<void> {
    this._writing("__clock__");
    this._handle(await this._call({ type: "weishaupt/panel/clock" }), "__clock__");
  }

  private async _confirmed(): Promise<void> {
    const dialog = this._dialog!;
    this._dialog = undefined;
    this._writing(dialog.target, dialog.boiler);
    const answer = await this._call({ type: "weishaupt/panel/confirm", pending_id: dialog.answer.pending_id });
    this._rowResult = { ...this._rowResult, [dialog.target]: this._resultText(answer) };
  }

  private async _withdrawn(): Promise<void> {
    const dialog = this._dialog!;
    this._dialog = undefined;
    await this._call({ type: "weishaupt/panel/cancel", pending_id: dialog.answer.pending_id });
  }

  private _dialogKeydown(e: KeyboardEvent): void {
    if (e.key === "Escape") {
      void this._withdrawn();
      return;
    }
    if (e.key !== "Tab") return;
    const dialog = e.currentTarget as HTMLElement;
    const focusable = Array.from(dialog.querySelectorAll<HTMLElement>("summary, button:not([disabled]), [href], input, select, [tabindex]:not([tabindex='-1'])"));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = this.renderRoot instanceof ShadowRoot ? this.renderRoot.activeElement : document.activeElement;
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  private _confirmDialog(answer: WriteAnswer, boiler = false): TemplateResult {
    const lang = this._lang;
    const p = answer.placeholders ?? {};
    const clock = answer.kind === "clock";
    return html`<div
      class="backdrop"
      @click=${(e: MouseEvent) => e.target === e.currentTarget && void this._withdrawn()}
    >
      <div
        class="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        @keydown=${(e: KeyboardEvent) => this._dialogKeydown(e)}
      >
        <h2 id="confirm-title">${t(lang, "confirm_title", { setting: p.setting ?? "", device: p.device ?? "" })}</h2>
        ${clock
          ? html`<p>${t(lang, "clock_current", { current: p.current ?? "-" })}</p>
              <p>${t(lang, "clock_confirm", { send_at: p.send_at ?? "", late: p.late ?? "", lead: p.lead ?? "" })}</p>`
          : html`<dl>
                <dt>${t(lang, "current")}</dt>
                <dd>${decimalMarks(p.current ?? "", lang)}</dd>
                <dt>${t(lang, "new_value")}</dt>
                <dd><strong>${decimalMarks(p.requested ?? "", lang)}</strong></dd>
                <dt>${t(lang, "allowed")}</dt>
                <dd>${decimalMarks(p.allowed ?? "", lang)}</dd>
              </dl>
              ${p.about ? html`<p>${p.about}</p>` : nothing}
              ${p.note ? html`<p class="message warning">${p.note}</p>` : nothing}
              ${boiler ? nothing : html`<p class="secondary">${t(lang, "regulation_note")}</p>`}
              ${this._technical(t(lang, "path", p))}`}
        <div class="actions">
          <button class="link cancel" @click=${() => this._withdrawn()}>${t(lang, "cancel")}</button>
          <button class="primary" @click=${() => this._confirmed()}>
            ${t(lang, clock ? "confirm_clock" : boiler ? "confirm_boiler" : "confirm")}
          </button>
        </div>
      </div>
    </div>`;
  }

  private _dismissRowResult(key: string): void {
    const rest = { ...this._rowResult };
    delete rest[key];
    this._rowResult = rest;
  }

  private _dismissWeekResult(key: string): void {
    const rest = { ...this._weekResult };
    delete rest[key];
    this._weekResult = rest;
  }

  private _writeCell(row: Row): TemplateResult {
    const lang = this._lang;
    const writable = row.writable;
    if (row.edited_on && !writable?.offered) {
      return html`<span class="secondary">${t(lang, "edited_on_setting", { device: label(row.edited_on.device, lang) })}</span>`;
    }
    if (!writable) return html`<span class="secondary">${t(lang, "read_only")}</span>`;
    const result = this._rowResult[row.key];
    const badge = html`<span class="badge ${writable.risk}">${t(lang, writable.risk)}</span>${row.edited_on
        ? html`<div class="secondary">${t(lang, "shared_setting", { device: label(row.edited_on.device, lang) })}</div>`
        : writable.through
        ? html`<div class="secondary">${t(lang, "through", { circuit: writable.through })}</div>`
        : nothing}`;
    let action: TemplateResult | typeof nothing = nothing;
    if (!writable.offered) {
      action = html`<div class="secondary">
        ${writable.why_not === "writes_disabled"
          ? t(lang, "not_offered_writes_disabled")
          : writable.why_not === "boiler"
            ? t(lang, "boiler_never_written")
          : writable.why_not === "boiler_writes_disabled" || writable.why_not === "boiler_writes_blocked"
            ? t(lang, "not_offered", { reason: t(lang, writable.why_not) })
          : writable.why_not === "heating_module"
            ? t(lang, "not_offered", { reason: t(lang, "module_reason") })
          : writable.why_not && writable.why_not !== "not_offered"
            ? t(lang, "not_offered", { reason: writable.why_not })
            : t(lang, "not_offered_here")}
      </div>`;
    } else if (this._editing === row.key) {
      action = nothing; // the form is on its own line below the row
    } else {
      action = html`<button class="link" data-edit=${row.key} @click=${() => this._startEdit(row)}>${t(lang, "edit")}</button>`;
    }
    return html`${badge}${action}${result
      ? html`<div class=${result.error ? "error" : "secondary"} role="status">
          ${result.text}
          <button class="ghost" type="button" aria-label=${t(lang, "dismiss")} @click=${() => this._dismissRowResult(row.key)}>×</button>
        </div>`
      : nothing}`;
  }

  /** What only a technician needs (addresses, registers, versions), a click away. */
  private _technical(text: string): TemplateResult {
    return html`<details class="technical"><summary>${t(this._lang, "technical")}</summary>${text}</details>`;
  }

  private _editForm(row: Row): TemplateResult {
    const lang = this._lang;
    const writable = row.writable!;
    const reading = readingOf(row, this._readings);
    const currentDraft = initialDraft(row, reading);
    const unchanged = currentDraft !== "" && this._draft === currentDraft;
    const switchOn = this._switchOn();
    const range = formatRange(row, lang);
    return html`<form
        class="edit"
        @keydown=${(e: KeyboardEvent) => e.key === "Escape" && (this._editing = undefined)}
        @submit=${(e: Event) => {
          e.preventDefault();
          void this._writeRow(row);
        }}
      >
        ${writable.options
          ? html`<select aria-label=${t(lang, "new_value")}
              @change=${(e: Event) => (this._draft = (e.target as HTMLSelectElement).value)}>
              <option value="" ?selected=${this._draft === ""} disabled>…</option>
              ${writable.options.map(
                (o) => html`<option value=${o.raw} ?selected=${String(o.raw) === this._draft}>${label(o.label, lang)}</option>`,
              )}
            </select>`
          : html`<input type="number" aria-label=${t(lang, "new_value")} .value=${this._draft}
              min=${writable.minimum ?? ""} max=${writable.maximum ?? ""} step=${writable.step ?? "any"}
              @input=${(e: Event) => (this._draft = (e.target as HTMLInputElement).value)} />${row.unit
              ? html` ${row.unit}`
              : nothing}${range ? html` <span class="secondary">(${range})</span>` : nothing}`}
        <button class="primary" type="submit" ?disabled=${this._busy || this._draft === "" || unchanged || !switchOn}>
          ${t(lang, "write_now")}
        </button>
        <button class="link" type="button" @click=${() => (this._editing = undefined)}>${t(lang, "cancel")}</button>
        <div class="secondary">
          ${t(lang, "current")}${lang === "fr" ? " " : ""}: ${formatValue(row, reading, lang) ?? "-"}
        </div>
        ${this._curvePreviewLine(row)}
        ${row.edited_on
          ? html`<div class="message warning" data-shared>${t(lang, "shared_setting_note", { device: label(row.edited_on.device, lang) })}</div>` : nothing}
        <div class="secondary">${t(lang, writable.risk === "comfort" ? "comfort_note" : writable.risk === "boiler" ? writable.proof === "change-observed" ? "boiler_note_tried" : writable.proof === "family" ? "boiler_note_family" : "boiler_note" : "regulation_note")}</div>
        ${this._technical(t(lang, "path_short", {
          address: writable.address ?? "", register: writable.register ?? "", source: writable.source,
        }))}
        ${this._tree?.writes && !switchOn ? this._switchOffHint() : nothing}
      </form>`;
  }

  // ---- heating curve ----------------------------------------------------------------------------------------

  private _rowByKey(key: string | undefined): Row | undefined {
    if (!key) return undefined;
    for (const device of this._tree?.devices ?? []) {
      const found = device.rows.find((row) => row.key === key);
      if (found) return found;
    }
    return undefined;
  }

  /** The number read for an input of a curve; null while unread, not available or the sensor's "absent" value. */
  private _curveValue(curve: Curve, role: string): number | null {
    const row = this._rowByKey(curve.inputs[role]);
    if (!row) return null;
    const raw = readingOf(row, this._readings)?.values[row.index];
    if (raw === undefined || raw === "") return null;
    const value = Number(raw);
    return Number.isFinite(value) && !noneSent(row, raw) ? value : null;
  }

  /** The change being edited on an input of the curve that moves it (slope, normal or setback setpoint): the role
   * and the new value, when the draft is a number within the setting's range. */
  private _curveDraft(curve: Curve): { role: string; value: number } | null {
    const role = ["slope", "room_normal", "room_setback"].find((r) => curve.inputs[r] && curve.inputs[r] === this._editing);
    if (!role || this._draft.trim() === "") return null;
    const value = Number(this._draft);
    const writable = this._rowByKey(curve.inputs[role])?.writable;
    if (!Number.isFinite(value) || !writable) return null;
    if ((writable.minimum != null && value < writable.minimum) || (writable.maximum != null && value > writable.maximum)) {
      return null;
    }
    return { role, value };
  }

  /** The room setpoint in force after the change: the changed setpoint where it is the one in force. */
  private _roomAfter(curve: Curve, room: number, change: { role: string; value: number }): number {
    if (change.role === "slope") return room;
    return this._curveValue(curve, change.role) === room ? change.value : room;
  }

  private _degrees(value: number, unit = "°C"): string {
    return `${formatNumber(Math.round(value * 10) / 10, this._lang)} ${unit}`;
  }

  private _curvePreviewLine(row: Row): TemplateResult | typeof nothing {
    const lang = this._lang;
    const curve = this._tree?.devices.flatMap((d) => d.curves ?? []).find((c) =>
      ["slope", "room_normal", "room_setback"].some((r) => c.inputs[r] === row.key));
    if (!curve) return nothing;
    const change = this._curveDraft(curve);
    const slope = this._curveValue(curve, "slope");
    const room = this._curveValue(curve, "room");
    const outside = this._curveValue(curve, "outside");
    if (!change || slope === null || room === null || outside === null) return nothing;
    const after = flowAt(curve.formula, change.role === "slope" ? change.value : slope,
      this._roomAfter(curve, room, change), outside);
    return html`<div class="secondary">
      ${t(lang, "curve_preview_line", {
        outside: this._degrees(outside), before: this._degrees(flowAt(curve.formula, slope, room, outside)),
        after: this._degrees(after)})}
      ${t(lang, "curve_preview_drawn")}
      ${change.role === "slope" && crossesStep(slope, change.value) ? html`<div>${t(lang, "curve_step")}</div>` : nothing}
    </div>`;
  }

  private _curveView(curve: Curve): TemplateResult {
    const lang = this._lang;
    const f = curve.formula;
    const v = (role: string) => this._curveValue(curve, role);
    const name = (role: string) => label(this._rowByKey(curve.inputs[role])?.label, lang);
    const slope = v("slope");
    const outside = v("outside");
    const published = v("computed");
    const room = v("room");
    const missing = ["slope", "room", "outside", "computed"].filter((r) => v(r) === null).map(name);
    const intro = html`<p class="secondary">${t(lang, "curve_intro", {
      status: ["proposed", "accepted"].includes(f.status) ? t(lang, `curve_status_${f.status}`) : f.status || f.id })}</p>`;
    const title = f.label?.en ? label(f.label, lang) : t(lang, "curve_title");
    const heading = html`<h3>${title}</h3>`;
    if (slope === null) {
      return html`<section class="curve">${heading}${intro}<p>${t(lang, "curve_missing", { inputs: missing.join(", ") })}</p></section>`;
    }
    // the curves: normal, setback and frost-protection setpoints (the one in force without the first two), and the
    // change being edited
    const change = this._curveDraft(curve);
    const lines: { role: string; kind: string; title: string; slope: number; room: number; segments: Segment[] }[] = [];
    const { rooms, unread } = roomsToDraw(Object.keys(curve.inputs),
      { room, room_normal: v("room_normal"), room_setback: v("room_setback"), room_frost: v("room_frost") });
    missing.push(...unread.map(name));
    if (!rooms.length) {
      return html`<section class="curve">${heading}${intro}<p>${t(lang, "curve_missing", { inputs: missing.join(", ") })}</p></section>`;
    }
    for (const [role, value] of rooms) {
      const kind = role === "room_setback" ? "setback" : role === "room_frost" ? "frost" : "normal";
      lines.push({ role, kind, title: `${name(role)} ${this._degrees(value)}`, slope, room: value, segments: segments(f, slope, value) });
      // no preview of the frost curve: the change of slope shows on the others, and three previews would crowd it
      if (role === "room_frost") continue;
      if (change && (change.role === "slope" || change.role === role || (role === "room" && this._roomAfter(curve, value, change) !== value))) {
        const previewRoom = change.role === "slope" ? value : change.role === role ? change.value : this._roomAfter(curve, value, change);
        const previewSlope = change.role === "slope" ? change.value : slope;
        lines.push({
          role, kind: "preview", title: t(lang, "curve_preview_of", { name: `${name(role)} ${this._degrees(previewRoom)}` }),
          slope: previewSlope, room: previewRoom, segments: segments(f, previewSlope, previewRoom)});
      }
    }
    const scaled = axisRooms(lines.map((l) => l.role));
    const points = lines.filter((l) => scaled(l.role)).flatMap((l) => l.segments.flatMap((s) => s.points));
    if (!points.length) {
      return html`<section class="curve">${heading}${intro}
        <p>${t(lang, "curve_none", { slope: formatNumber(slope, lang) })}</p></section>`;
    }
    const flowMin = v("flow_min");
    const flowMax = v("flow_max");
    // "off" is a value of the setting (-40), not a temperature: no line for it
    const changeoverRow = this._rowByKey(curve.inputs.changeover);
    const changeover = changeoverRow && isOff(changeoverRow, readingOf(changeoverRow, this._readings)?.values[changeoverRow.index] ?? "")
      ? null : v("changeover");
    const point = outside !== null && published !== null ? [outside, published] : null;
    const xs = ticks([...points.map((p) => p[0]), ...(point ? [point[0]] : [])], 5);
    // a curve not scaled on (frost protection) is cut at the edges of the outside axis
    for (const line of lines) {
      if (!scaled(line.role)) {
        line.segments = line.segments.map((s) => clip(s, xs.min, xs.max)).filter((s): s is Segment => s !== null);
      }
    }
    // the band where a curve of a gradient up to 10 may lie, the step of the vendor's chart not being established
    const notEstablished = f.not_established ?? [];
    const bands = lines.flatMap((line) => {
      const band = jumpBand(f, line.slope, line.room)?.filter(([o]) => o >= xs.min - 1e-9 && o <= xs.max + 1e-9);
      return band && band.length > 1 ? [{ title: line.title, band }] : [];
    });
    const ys = ticks([...lines.flatMap((l) => l.segments.flatMap((s) => s.points)).map((p) => p[1]),
      ...bands.flatMap((b) => b.band.flatMap(([, low, high]) => [low, high])),
      ...(point ? [point[1]] : []), ...[flowMin, flowMax].filter((n): n is number => n !== null)], 10);
    const W = 640, H = 300, L = 44, R = 16, T = 12, B = 34;
    // outside temperature falls from left to right, as in the vendor's chart
    const px = (o: number) => L + ((xs.max - o) / (xs.max - xs.min)) * (W - L - R);
    const py = (flow: number) => T + ((ys.max - flow) / (ys.max - ys.min)) * (H - T - B);
    const r = (n: number) => Math.round(n * 10) / 10;
    const d = (s: Segment) => s.points.map(([o, fl], i) => `${i ? "L" : "M"}${r(px(o))},${r(py(fl))}`).join("");
    const reference = (value: number | null, role: string, horizontal: boolean): SVGTemplateResult | typeof nothing => {
      if (value === null) return nothing;
      const text = `${name(role)} ${this._degrees(value)}`;
      if (horizontal) {
        return svg`<g class="reference"><title>${text}</title>
          <line x1=${L} x2=${W - R} y1=${r(py(value))} y2=${r(py(value))}></line>
          <text x=${W - R - 2} y=${r(py(value)) - 3} text-anchor="end">${text}</text></g>`;
      }
      if (value > xs.max || value < xs.min) return nothing;
      const left = px(value) > (L + W - R) / 2; // the label on the side of the line that has the room
      return svg`<g class="reference"><title>${text}</title>
        <line x1=${r(px(value))} x2=${r(px(value))} y1=${T} y2=${H - B}></line>
        <text x=${r(px(value)) + (left ? -3 : 3)} y=${T + 10} text-anchor=${left ? "end" : "start"}>${text}</text></g>`;
    };
    const computed = point && room !== null ? flowAt(f, slope, room, point[0]) : null;
    const difference = computed !== null && published !== null ? gap(computed, published) : null;
    const fromChart = slopeFromChart(f, slope);
    // what the formula does not establish: hatched where it has a place in the chart, said in words under it
    const hatch = `curve-hatch-${curve.circuit}`;
    const ne = (id: string): string => {
      const key = notEstablishedKey(id, (k) => k in STRINGS.en);
      return key ? t(lang, key, { low: formatNumber(f.established.slope[0], lang), high: formatNumber(f.established.slope[1], lang) }) : id;
    };
    const areas: SVGTemplateResult[] = [];
    for (const { title: of, band } of bands) {
      const outline = [...band.map(([o, , high]) => [o, high]), ...band.map(([o, low]) => [o, low]).reverse()];
      areas.push(svg`<path class="unestablished" fill="url(#${hatch})" d=${outline.map(([o, fl], i) =>
        `${i ? "L" : "M"}${r(px(o))},${r(py(fl))}`).join("") + "Z"}><title>${of} — ${ne("jump_slope_9_5_to_10")}</title></path>`);
    }
    if (notEstablished.includes("flow_max") && flowMax !== null && flowMax < ys.max) {
      areas.push(svg`<rect class="unestablished" fill="url(#${hatch})" x=${L} width=${W - R - L} y=${T}
        height=${r(py(flowMax) - T)}><title>${ne("flow_max")}</title></rect>`);
    }
    if (notEstablished.includes("changeover") && changeover !== null && changeover > xs.min && changeover < xs.max) {
      areas.push(svg`<rect class="unestablished" fill="url(#${hatch})" x=${L} width=${r(px(changeover) - L)} y=${T}
        height=${H - B - T}><title>${ne("changeover")}</title></rect>`);
    }
    const styles = (["established", "chart", "assumed"] as Support[])
      .filter((kind) => lines.some((l) => l.segments.some((s) => s.support === kind)));
    const styleText = (kind: Support) => t(lang, kind === "established" ? "curve_established" : kind === "chart" ? "curve_chart_only" : "curve_assumed");
    return html`<section class="curve">
      ${heading}${intro}
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label=${title}>
        <defs><pattern id=${hatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6"></line></pattern></defs>
        ${areas}
        <g class="grid">
          ${ys.ticks.map((y) => svg`<line x1=${L} x2=${W - R} y1=${r(py(y))} y2=${r(py(y))}></line>
            <text x=${L - 6} y=${r(py(y)) + 4} text-anchor="end">${formatNumber(y, lang)}</text>`)}
          ${xs.ticks.map((x) => svg`<text x=${r(px(x))} y=${H - B + 16} text-anchor="middle">${formatNumber(x, lang)}</text>`)}
          <text x=${(W + L) / 2} y=${H - 2} text-anchor="middle">${name("outside")} (°C)</text>
          <text x="10" y=${T + (H - T - B) / 2} text-anchor="middle"
            transform="rotate(-90 10 ${T + (H - T - B) / 2})">${name("computed")} (°C)</text>
        </g>
        ${reference(flowMin, "flow_min", true)}${reference(flowMax, "flow_max", true)}
        ${reference(changeover, "changeover", false)}
        ${lines.map((line) => line.segments.map((s) => svg`<path class="line ${line.kind} ${s.support}" d=${d(s)}>
          <title>${line.title} — ${styleText(s.support)}</title></path>`))}
        ${point
          ? svg`<circle class="now" cx=${r(px(point[0]))} cy=${r(py(point[1]))} r="5">
              <title>${t(lang, "curve_point", { outside: this._degrees(point[0]), published: this._degrees(point[1]) })}</title>
            </circle>`
          : nothing}
      </svg>
      <ul class="legend">
        ${lines.map((line) => html`<li><span class="swatch ${line.kind}"></span>${line.title}</li>`)}
        ${styles.map((kind) => html`<li><span class="swatch style ${kind}"></span>${styleText(kind)}</li>`)}
        ${areas.length ? html`<li><span class="swatch hatch"></span>${t(lang, "curve_unestablished_area")}</li>` : nothing}
        ${point ? html`<li><span class="swatch dot"></span>${t(lang, "curve_now")}</li>` : nothing}
      </ul>
      ${point
        ? html`<p>${t(lang, "curve_point", { outside: this._degrees(point[0]), published: this._degrees(point[1]) })}
            ${computed !== null
              ? difference !== null
                ? html`<strong>${t(lang, "curve_gap", { computed: this._degrees(computed), room: this._degrees(room!),
                    difference: formatNumber(Math.round(difference * 10) / 10, lang) })}</strong>`
                : t(lang, "curve_agrees", { computed: this._degrees(computed) })
              : nothing}</p>`
        : nothing}
      ${missing.length ? html`<p class="secondary">${t(lang, "curve_missing", { inputs: missing.join(", ") })}</p>` : nothing}
      ${fromChart
        ? html`<p>${t(lang, slope >= f.chart.slope[0] - 1e-9 && slope <= f.chart.slope[1] + 1e-9 ? "curve_slope_chart" : "curve_slope_beyond_chart", {
            slope: formatNumber(slope, lang), low: formatNumber(f.established.slope[0], lang),
            high: formatNumber(f.established.slope[1], lang), chartLow: formatNumber(f.chart.slope[0], lang),
            chartHigh: formatNumber(f.chart.slope[1], lang) })}</p>`
        : nothing}
      <p class="secondary">${t(lang, "curve_not_clamped")}</p>
      ${notEstablished.length
        ? html`<details class="unestablished"><summary>${t(lang, "curve_ne_title", { n: notEstablished.length })}</summary>
            <ul>${[...notEstablished].sort((a, b) => Number(!MARKED.includes(a)) - Number(!MARKED.includes(b)))
              .map((id) => html`<li>${ne(id)}</li>`)}</ul></details>`
        : nothing}
    </section>`;
  }

  private _startEdit(row: Row): void {
    this._draft = initialDraft(row, readingOf(row, this._readings));
    this._editing = row.key;
  }

  // ---- week grid editing --------------------------------------------------------------------------------------

  private _dayText(week: Days | undefined, day: string): string | null {
    const ranges = week?.[day];
    if (ranges === undefined || ranges === null) return null;
    return formatDay(ranges.map(([a, b]) => [minutesOf(a), minutesOf(b)]));
  }

  private _startWeek(program: Program): void {
    const week = this._programs[program.key];
    const draft: Record<string, string> = {};
    // a day not read yet starts empty and is written only if something is typed or drawn in it
    for (let day = 1; day <= 7; day++) draft[String(day)] = this._dayText(week, String(day)) ?? "";
    this._weekDraft = { ...this._weekDraft, [program.key]: draft };
    this._weekBase = { ...this._weekBase, [program.key]: { ...week } };
    this._weekResult = { ...this._weekResult, [program.key]: undefined as never };
  }

  /** The days of a program being changed, received: a day not read when its change started and still empty takes what
   * was read. Left empty, it would count as a change that clears it. */
  private _weekReceived(program: string, week: Days): void {
    const draft = this._weekDraft[program];
    if (!draft) return;
    const base = { ...this._weekBase[program] };
    const next = { ...draft };
    for (const day of Object.keys(draft)) {
      const text = this._dayText(week, day);
      if (text === null) continue; // not read yet, or not again since a reload: what was known stays
      if (this._dayText(base, day) === null && draft[day].trim() === "") next[day] = text;
      base[day] = week[day];
    }
    this._weekBase = { ...this._weekBase, [program]: base };
    this._weekDraft = { ...this._weekDraft, [program]: next };
  }

  private _setDay(program: string, day: string, text: string): void {
    this._weekDraft = { ...this._weekDraft, [program]: { ...this._weekDraft[program], [day]: text } };
    const key = `${program}|${day}`;
    if (this._dragError[key]) {
      const rest = { ...this._dragError };
      delete rest[key];
      this._dragError = rest;
    }
  }

  private _changed(program: Program): string[] {
    const draft = this._weekDraft[program.key] ?? {};
    const week = this._programs[program.key];
    return Object.keys(draft).filter((day) => {
      // while the integration loads again nothing is known of the week: compared with what was known before
      const current = this._dayText(week, day) ?? this._dayText(this._weekBase[program.key], day);
      if (current === null && draft[day].trim() === "") return false;
      const parsed = parseDay(draft[day]);
      const text = "ranges" in parsed ? formatDay(parsed.ranges) : draft[day];
      return text !== current;
    });
  }

  /** The programs with a change typed or drawn and not written. */
  private _unwritten(): { device: Device; program: Program }[] {
    return (this._tree?.devices ?? []).flatMap((device) => device.programs.map((program) => ({ device, program })))
      .filter(({ program }) => this._weekDraft[program.key] !== undefined && this._changed(program).length > 0);
  }

  /** Whether the page may be left: asked when a program changed here would be lost. From one page of the panel to
   * another nothing is lost, so nothing is asked. */
  private _mayLeave(): boolean {
    const lost = this._unwritten();
    if (!lost.length) return true;
    // the room units name their programs alike: the device says which one
    const programs = lost.map((l) => `${label(l.device.label, this._lang)} — ${label(l.program.label, this._lang)}`).join(", ");
    return window.confirm(t(this._lang, "leave_unwritten", { programs }));
  }

  /** The tab closed or loaded again: the browser asks, in its own words. */
  private _beforeUnload = (event: BeforeUnloadEvent): void => {
    if (this._unwritten().length) event.preventDefault();
  };

  /** A link to another page of Home Assistant (its sidebar, the options): Home Assistant tells of a page change only
   * once it is done, so the click is caught before it, as its own editors do. */
  private _beforeLink = (event: MouseEvent): void => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = event.composedPath().find((n) => (n as HTMLElement).tagName === "A") as HTMLAnchorElement | undefined;
    if (!link?.href || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
    if (this._mayLeave()) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  private async _writeWeek(program: Program): Promise<void> {
    const draft = this._weekDraft[program.key];
    const days: Record<string, string> = {};
    for (const day of this._changed(program)) days[day] = draft[day];
    this._weekResult = { ...this._weekResult, [program.key]: { text: t(this._lang, "writing"), error: false } };
    const answer = await this._call({ type: "weishaupt/panel/write_days", program: program.key, days });
    const lang = this._lang;
    if (answer.status === "refused") {
      this._weekResult = { ...this._weekResult, [program.key]: this._resultText(answer) };
      return;
    }
    this._weekResult = { ...this._weekResult, [program.key]: { text: this._daysWritten(answer), error: false } };
    const rest = { ...this._weekDraft };
    delete rest[program.key];
    this._weekDraft = rest;
  }

  /** The days of a program write, in the words of their logbook entries. */
  private _daysWritten(answer: WriteAnswer): string {
    const lang = this._lang;
    const names = WEEKDAYS[lang] ?? WEEKDAYS.en;
    return Object.entries(answer.days ?? {}).map(([day, d]) =>
      t(lang, "written_line", {
        before: `${names[Number(day) - 1]} ${d.before ?? "-"}`,
        after: d.after ?? "",
        frame: d.frames?.length ? ` (${d.frames.join(", ")})` : "",
        result: d.result_text ?? d.result ?? "",
      }),
    ).join(" · ");
  }

  // ---- copy of a weekly program to another device or circuit --------------------------------------------------

  /** Write the source's week to the target, the days that differ only, through the usual program write. */
  private async _writeCopy(source: Program): Promise<void> {
    const copy = this._copy;
    if (!copy?.to) return;
    const plan = copyPlan(this._programs[source.key], this._programs[copy.to]);
    if (!plan || !plan.changed.length) return;
    const days = Object.fromEntries(plan.days.filter((d) => d.changed).map((d) => [d.day, d.after]));
    this._copy = { ...copy, result: { text: t(this._lang, "writing"), error: false } };
    const answer = await this._call({ type: "weishaupt/panel/write_days", program: copy.to, days });
    this._copy = {
      ...copy,
      result: answer.status === "refused" ? this._resultText(answer) : { text: this._daysWritten(answer), error: false },
    };
  }

  private _copyBox(source: Program): TemplateResult | typeof nothing {
    const lang = this._lang;
    const copy = this._copy;
    const writes = this._tree?.writes;
    if (!copy || copy.from !== source.key || !this._tree || !writes) return nothing;
    const targets = copyTargets(this._tree, source);
    const target = targets.find((c) => c.program.key === copy.to);
    const plan = target ? copyPlan(this._programs[source.key], this._programs[target.program.key]) : null;
    const names = WEEKDAYS[lang] ?? WEEKDAYS.en;
    const fits = plan ? fitsHour(plan, writes.writes_last_hour, writes.max_per_hour) : false;
    const close = () => (this._copy = undefined);
    return html`<div class="copy-box" role="group" aria-label=${t(lang, "copy_program")}>
      <label>${t(lang, "copy_program_to")}
        <select @change=${(e: Event) => (this._copy = { from: source.key, to: (e.target as HTMLSelectElement).value })}>
          <option value="" ?selected=${!copy.to}>…</option>
          ${targets.map((c) => html`<option value=${c.program.key} ?selected=${c.program.key === copy.to}>
            ${label(c.device, lang)} — ${label(c.program.label, lang)}</option>`)}
        </select>
      </label>
      ${target && plan
        ? html`<table class="copy-preview">
              <thead><tr>
                <th scope="col"><span class="visually-hidden">${t(lang, "programs")}</span></th>
                <th scope="col">${t(lang, "copy_before")}</th>
                <th scope="col">${t(lang, "copy_after")}</th>
              </tr></thead>
              <tbody>
                ${plan.days.map((d) => html`<tr class=${d.changed ? "changed" : ""}>
                  <th scope="row">${names[Number(d.day) - 1]}</th>
                  <td>${d.before ?? html`<span class="secondary">${t(lang, "day_unread")}</span>`}</td>
                  <td>${d.changed ? d.after : html`<span class="secondary">${t(lang, "copy_same")}</span>`}</td>
                </tr>`)}
              </tbody>
            </table>
            <p class="secondary">
              ${plan.changed.length
                ? t(lang, plan.changed.length === 1 ? "cost_one" : "cost", {
                    days: plan.changed.length, writes: plan.writes, used: writes.writes_last_hour, max: writes.max_per_hour,
                  })
                : t(lang, "copy_nothing")}
            </p>
            ${plan.changed.length && !fits
              ? html`<p class="error" role="alert">${t(lang, "copy_over_limit", {
                  writes: plan.writes, left: Math.max(0, writes.max_per_hour - writes.writes_last_hour), max: writes.max_per_hour,
                })}</p>`
              : nothing}
            ${this._switchOn() ? nothing : this._switchOffHint()}`
        : nothing}
      <div class="actions">
        <button class="link" @click=${close}>${t(lang, "cancel")}</button>
        <button class="primary"
          ?disabled=${this._busy || !plan || !plan.changed.length || !fits || !this._switchOn()}
          @click=${() => this._writeCopy(source)}>
          ${t(lang, plan?.changed.length === 1 ? "copy_write_one" : "copy_write", { n: plan?.changed.length ?? 0 })}</button>
      </div>
      ${copy.result
        ? html`<p class=${copy.result.error ? "error" : "secondary"} role="status">${copy.result.text}</p>`
        : nothing}
    </div>`;
  }

  private _copyDay(program: string, from: string, target: string): void {
    const text = this._weekDraft[program][from];
    const targets = target === "all" ? ["1", "2", "3", "4", "5", "6", "7"]
      : target === "weekdays" ? ["1", "2", "3", "4", "5"]
      : target === "weekend" ? ["6", "7"] : [target];
    const next = { ...this._weekDraft[program] };
    for (const day of targets) if (day !== from) next[day] = text;
    this._weekDraft = { ...this._weekDraft, [program]: next };
  }

  private _dragStart(e: PointerEvent, program: string, day: string): void {
    const element = e.currentTarget as HTMLElement;
    if ((e.target as HTMLElement).classList.contains("bar")) return; // a click on a range removes it
    const box = element.getBoundingClientRect();
    const from = (e.clientX - box.left) / box.width;
    this._drag = { program, day, from, element };
    const [start, end] = dragRange(from, from);
    this._dragPreview = { program, day, start, end };
    element.setPointerCapture(e.pointerId);
  }

  private _dragMove(e: PointerEvent): void {
    const drag = this._drag;
    if (!drag) return;
    const box = drag.element.getBoundingClientRect();
    const [start, end] = dragRange(drag.from, (e.clientX - box.left) / box.width);
    this._dragPreview = { program: drag.program, day: drag.day, start, end };
  }

  private _dragCancel(): void {
    this._drag = undefined;
    this._dragPreview = undefined;
  }

  private _dragEnd(e: PointerEvent): void {
    const drag = this._drag;
    this._drag = undefined;
    this._dragPreview = undefined;
    if (!drag) return;
    const box = drag.element.getBoundingClientRect();
    const parsed = parseDay(this._weekDraft[drag.program][drag.day]);
    if (!("ranges" in parsed)) return;
    const next = addDragged(parsed.ranges, drag.from, (e.clientX - box.left) / box.width);
    if (next) this._setDay(drag.program, drag.day, formatDay(next));
    else this._dragError = { ...this._dragError, [`${drag.program}|${drag.day}`]: "day_too_many" };
  }

  private _removeRange(program: string, day: string, index: number): void {
    const parsed = parseDay(this._weekDraft[program][day]);
    if (!("ranges" in parsed)) return;
    this._setDay(program, day, formatDay(parsed.ranges.filter((_, i) => i !== index)));
  }

  private _clock(): TemplateResult | typeof nothing {
    const id = this._tree?.clock.entity_id;
    const state = id ? this.hass.states[id] : undefined;
    if (!id || !state || Number.isNaN(Number(state.state))) return nothing;
    const lang = this._lang;
    const offset = Math.round(Number(state.state));
    const text =
      offset === 0
        ? t(lang, "clock_on_time")
        : t(lang, offset > 0 ? "clock_ahead" : "clock_behind", { n: Math.abs(offset) });
    return html`<button class="clock link" @click=${() => this._open(id)}>
      ${t(lang, "clock_line", { label: t(lang, "clock_offset"), text })}
    </button>`;
  }

  private _searchActive(): boolean {
    return this._query.trim() !== "" || this._filter !== "all";
  }

  private _clearSearch(): void {
    this._query = "";
    this._filter = "all";
  }

  private _searchBar(): TemplateResult {
    const lang = this._lang;
    const filters: [RowFilter, string][] = [
      ["all", t(lang, "filter_all")],
      ["writable", t(lang, "filter_writable")],
      ["followed", t(lang, "filter_followed")],
      ["unread", t(lang, "filter_unread")],
    ];
    return html`<div class="search-bar" role="search">
      <input
        type="search"
        .value=${this._query}
        placeholder=${t(lang, "search_placeholder")}
        aria-label=${t(lang, "search_placeholder")}
        @input=${(e: Event) => (this._query = (e.target as HTMLInputElement).value)}
        @keydown=${(e: KeyboardEvent) => e.key === "Escape" && this._clearSearch()}
      />
      <div class="filters" role="group">
        ${filters.map(
          ([id, text]) => html`<button
            type="button"
            class="filter-pill ${this._filter === id ? "active" : ""}"
            aria-pressed=${this._filter === id ? "true" : "false"}
            @click=${() => (this._filter = id)}
          >
            ${text}
          </button>`,
        )}
      </div>
      ${this._searchActive()
        ? html`<button type="button" class="link" @click=${() => this._clearSearch()}>${t(lang, "search_clear")}</button>`
        : nothing}
    </div>`;
  }

  private _searchView(tree: Tree): TemplateResult {
    const lang = this._lang;
    const groups = tree.devices
      .map((device) => ({
        device,
        rows: device.rows.filter((row) => matchesRow(row, this._query, this._filter, this._readings, lang)),
      }))
      .filter((g) => g.rows.length > 0);
    const total = groups.reduce((acc, g) => acc + g.rows.length, 0);
    return html`<h2>${t(lang, total === 1 ? "search_results_one" : "search_results", { n: total })}</h2>
      ${total === 0
        ? html`<p class="secondary">${t(lang, "search_empty")}</p>`
        : groups.map(
            ({ device, rows }) => html`<h3>${label(device.label, lang)} (${rows.length})</h3>
              ${this._table(rows)}`,
          )}`;
  }

  private _body(tree: Tree): TemplateResult {
    const device = tree.devices.find((d) => d.id === this._device);
    return html`<div class=${this.narrow ? "layout narrow" : "layout"}>
      <nav aria-label=${t(this._lang, "devices")}>${this._nav(tree)}</nav>
      <main>
        ${this._searchActive()
          ? this._searchView(tree)
          : this._menu === OVERVIEW
          ? this._overview(tree)
          : this._menu === JOURNAL
          ? this._journalView()
          : this._menu === SNAPSHOTS
          ? this._snapshotsView(tree)
          : this._menu === CHECKS
          ? html`<weishaupt-checks .hass=${this.hass} .tree=${tree} .language=${this._lang}></weishaupt-checks>`
          : this._menu === LOGGER
          ? this._loggerView(tree)
          : this._menu === DEFINITIONS
          ? this._definitions(tree)
          : this._menu === FAULTS
            ? (() => {
                const table = this._faults?.find((f) => f.device === this._device);
                return table ? this._faultsView(table) : html`<p class="secondary">${t(this._lang, "loading")}</p>`;
              })()
            : device
              ? this._device_view(device)
              : nothing}
      </main>
    </div>`;
  }

  private _faultBadge(deviceId: string): number {
    const table = this._faults?.find((f) => f.device === deviceId);
    if (!table) return 0;
    const hist = table.history?.entries?.length ?? 0;
    if (hist > 0) return hist;
    return (table.counters ?? []).filter((c) => (c.count ?? 0) > 0).length;
  }

  private _menuPendingCount(device: Device, menuId: string): number {
    const rowPending = device.rows.filter(
      (r) =>
        (r.menu === menuId || descends(device.menus, r.menu, menuId)) &&
        r.follow &&
        this._pending[r.follow.entity_id] !== undefined,
    ).length;
    const progPending = menuId === PROGRAMS
      ? device.programs.filter((p) => p.follow && this._pending[p.follow.entity_id] !== undefined).length
      : 0;
    return rowPending + progPending;
  }

  private _toggleFold(device: string, open: boolean): void {
    if (device === this._pageDevice()) return; // the page shown keeps its place in the menu
    this._folds = { ...this._folds, [device]: open };
    if (this._entryId) saveFold(this._storage(), this._entryId, device, open);
  }

  /** The menu beside the page; on a narrow screen a button that names the page and unfolds it. */
  private _nav(tree: Tree): TemplateResult {
    if (!this.narrow) return this._navTree(tree);
    const close = (): void => {
      this._navOpen = false;
      this.renderRoot.querySelector<HTMLElement>("button.choose")?.focus();
    };
    return html`<div @keydown=${(e: KeyboardEvent) => e.key === "Escape" && this._navOpen && close()}>
      <button type="button" class="choose" aria-expanded=${this._navOpen ? "true" : "false"} aria-controls="nav-tree"
        @click=${() => (this._navOpen = !this._navOpen)}>
        <span>${this._pageName(tree)}</span><span class="chevron" aria-hidden="true"></span>
      </button>
      <div id="nav-tree" ?hidden=${!this._navOpen}>${this._navTree(tree, close)}</div>
    </div>`;
  }

  /** The page shown, with its device: "Room unit 1 › Settings". */
  private _pageName(tree: Tree): string {
    const lang = this._lang;
    if (this._searchActive()) return t(lang, "devices");
    const pages: Record<string, string> = {
      [OVERVIEW]: "overview", [JOURNAL]: "journal", [SNAPSHOTS]: "snapshots", [CHECKS]: "checks", [LOGGER]: "logger", [DEFINITIONS]: "definitions",
    };
    if (this._menu && pages[this._menu]) return t(lang, pages[this._menu]);
    const device = tree.devices.find((d) => d.id === this._device);
    if (!device) return t(lang, "devices");
    const menu = this._menu === FAULTS ? t(lang, "faults") : label(device.menus.find((m) => m.id === this._menu)?.label, lang);
    return [label(device.label, lang), menu].filter(Boolean).join(" › ");
  }

  private _navTree(tree: Tree, chosen?: () => void): TemplateResult {
    const lang = this._lang;
    const page = this._pageDevice();
    const pendingFaults = this._pendingFaults(tree);
    const item = (device: string, menu: string, text: string, depth: number, badge = ""): TemplateResult => {
      const current = !this._searchActive() && this._device === device && this._menu === menu;
      return html`<li>
        <button
          class="menu depth${depth}"
          aria-current=${current ? "page" : "false"}
          @click=${() => {
            this._device = device;
            this._menu = menu;
            if (this._searchActive()) this._clearSearch();
            chosen?.();
          }}
        >
          <span>${text}</span>
          ${badge ? html`<span class="nav-badge">${badge}</span>` : nothing}
        </button>
      </li>`;
    };
    const deviceItem = (device: Device): TemplateResult => {
      const open = isOpen(this._folds, device.id, page, tree.devices.length);
      const faultCount = this._faultBadge(device.id);
      const faults = pendingFaults[device.id] ?? 0;
      const hasWeekDraft = device.programs.some((p) => this._weekDraft[p.key] !== undefined);
      // folded, what its entries would say: a week being changed, choices not applied yet
      const waiting = open ? 0 : [...device.rows, ...device.programs]
        .filter((r) => r.follow && this._pending[r.follow.entity_id] !== undefined).length;
      const mark = open ? "" : waiting ? String(waiting) : hasWeekDraft ? "•" : "";
      return html`<li>
        <button type="button" class="device" aria-expanded=${open ? "true" : "false"} aria-controls=${`nav-${device.id}`}
          aria-disabled=${device.id === page ? "true" : "false"} @click=${() => this._toggleFold(device.id, !open)}>
          <span class="chevron" aria-hidden="true"></span>
          <span class="device-name">${label(device.label, lang)}</span>
          ${mark ? html`<span class="nav-badge">${mark}</span>` : nothing}
          ${faults
            ? html`<span class="nav-badge fault">${t(lang, faults === 1 ? "nav_fault_one" : "nav_faults", { n: faults })}</span>`
            : nothing}
        </button>
        <ul id=${`nav-${device.id}`} ?hidden=${!open}>
          ${menuTree(device.menus).map(([menu, depth]) => {
            const pending = this._menuPendingCount(device, menu.id);
            const badge = menu.id === PROGRAMS && hasWeekDraft ? "•" : pending > 0 ? String(pending) : "";
            return item(device.id, menu.id, label(menu.label, lang), depth, badge);
          })}
          ${this._faults?.some((f) => f.device === device.id)
            ? item(device.id, FAULTS, t(lang, "faults"), 0, faultCount > 0 ? String(faultCount) : "")
            : nothing}
        </ul>
      </li>`;
    };
    const none = this._device ?? "";
    const tools = html`${item(none, JOURNAL, t(lang, "journal"), 0)}
      ${item(none, SNAPSHOTS, t(lang, "snapshots"), 0)}
      ${item(none, CHECKS, t(lang, "checks"), 0)}
      ${item(none, LOGGER, t(lang, "logger"), 0)}
      ${item(none, DEFINITIONS, t(lang, "definitions"), 0)}`;
    const groups = navGroups(tree.devices);
    return html`<ul>
      ${item(none, OVERVIEW, t(lang, "overview"), 0)}
      <li class="nav-sep" aria-hidden="true"></li>
      ${groups.map(({ group, devices }) => group === null
        ? devices.map(deviceItem)
        : html`<li>
            <span class="nav-group" id=${`nav-group-${group}`}>${t(lang, `nav_${group}`)}</span>
            <ul aria-labelledby=${`nav-group-${group}`}>${devices.map(deviceItem)}</ul>
          </li>`)}
      <li class="nav-sep" aria-hidden="true"></li>
      ${tools}
    </ul>`;
  }

  private _device_view(device: Device): TemplateResult {
    const lang = this._lang;
    const menu = device.menus.find((m) => m.id === this._menu);
    const info = [
      device.addresses.length ? `${t(lang, "address")} ${device.addresses.join(", ")}` : "",
      device.software ? `${t(lang, "software")} ${device.software}` : "",
      device.hardware ? `${t(lang, "hardware")} ${device.hardware}` : "",
    ].filter(Boolean);
    // a menu shows its own rows, then those of its sub-menus under their names
    const sections = menuTree(device.menus)
      .filter(([m]) => m.id === this._menu || descends(device.menus, m.id, this._menu ?? ""))
      .map(([m]) => [m, device.rows.filter((row) => row.menu === m.id)] as const)
      .filter(([, rows]) => rows.length);
    return html`<h2>${label(device.label, lang)}${menu ? html` — ${label(menu.label, lang)}` : nothing}</h2>
      ${info.length ? this._technical(info.join(" · ")) : nothing}
      ${device.heating_module ? html`<p>${t(lang, "module_here")}</p>` : nothing}
      ${device.rows.some((r) => !r.listened && r.read && !r.passive) ? this._readBar(device.id) : nothing}
      ${this._menu === PROGRAMS ? this._programs_view(device) : nothing}
      ${(device.curves ?? [])
        .filter((curve) => sections.some(([, rows]) => rows.some((row) => row.key === curve.inputs.slope)))
        .map((curve) => this._curveView(curve))}
      ${sections.some(([, rows]) => rows.some((row) => row.writable?.offered))
        ? html`<p class="secondary">${t(lang, "write_hint")}</p>` : nothing}
      ${sections.map(
        ([m, rows]) => {
          const { shown, folded } = foldUnread(rows, this._readings, (r) => this._editing === r.key
            || this._rowResult[r.key] !== undefined || (r.follow !== null && this._pending[r.follow.entity_id] !== undefined));
          const readBar = rows.some((r) => !r.listened && r.read && !r.passive) ? this._readBar(device.id, m.id) : nothing;
          return html`${m.id !== this._menu ? html`<h3>${label(m.label, lang)}</h3>` : nothing}
          <div class="table-tools">
            ${folded.length ? nothing : readBar}
            ${rows.some((r) => r.follow && !r.follow.blocked)
              ? html`<span>
                  <button class="ghost" @click=${() => (this._pending = choose(this._pending, rows.map((r) => r.follow), true))}>
                    ${t(lang, "follow_all")}</button>
                  <button class="ghost" @click=${() => (this._pending = choose(this._pending, rows.map((r) => r.follow), false))}>
                    ${t(lang, "follow_none")}</button>
                </span>`
              : nothing}
          </div>
          ${this._table(shown, folded.length ? { rows: folded, id: `${device.id}|${m.id}`, tools: readBar } : undefined)}`;
        },
      )}`;
  }

  /** The line that stands for the rows nothing reads: how many, a button that unfolds them, and their read once. */
  private _foldLine(fold: Fold, open: boolean): TemplateResult {
    return html`<tr role="row" class="fold-row"><td role="cell" colspan="8"><div>
      <button type="button" class="fold" data-fold=${fold.id} aria-expanded=${open ? "true" : "false"}
        @click=${() => (this._unreadOpen = { ...this._unreadOpen, [fold.id]: !open })}>
        <span class="chevron" aria-hidden="true"></span>${t(this._lang, "rows_unread", { n: fold.rows.length })}
      </button>
      ${fold.tools}
    </div></td></tr>`;
  }

  private _codeHeader(): TemplateResult {
    const lang = this._lang;
    const next: Record<CodeSort, CodeSort> = { "": "asc", asc: "desc", desc: "" };
    const sort = this._codeSort;
    return html`<th scope="col" role="columnheader" class="sorting" aria-sort=${sort === "asc" ? "ascending" : sort === "desc" ? "descending" : "none"}>
      <button type="button" class="sort" title=${t(lang, "sort_by_code")} @click=${() => (this._codeSort = next[sort])}>
        ${t(lang, "code")}<span aria-hidden="true">${sort === "asc" ? " ▲" : sort === "desc" ? " ▼" : " ↕"}</span>
      </button>
    </th>`;
  }

  private _codeCell(row: Row): TemplateResult {
    const text = codeText(row);
    if (!text) return html`<td role="cell"></td>`;
    const title = codeTitle(row, this._lang);
    return html`<td role="cell" class="nowrap code" data-label=${t(this._lang, "code")}><abbr title=${title} aria-label=${`${text} (${title})`}>${text}</abbr></td>`;
  }

  private _table(rows: Row[], fold?: Fold): TemplateResult {
    const lang = this._lang;
    void this._tick;
    const open = fold !== undefined && this._unreadOpen[fold.id] === true;
    return html`<div class="scroll">
        <table class="settings" role="table">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">${t(lang, "name")}</th>
              ${this._codeHeader()}
              <th scope="col" role="columnheader">${t(lang, "value")}</th>
              <th scope="col" role="columnheader">${t(lang, "age")}</th>
              <th scope="col" role="columnheader">${t(lang, "range")}</th>
              <th scope="col" role="columnheader">${t(lang, "write")}</th>
              <th scope="col" role="columnheader">${t(lang, "entity")}</th>
              <th scope="col" role="columnheader">${t(lang, "follow")}</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            ${sortByCode(rows, this._codeSort).map((row) => this._row(row))}
            ${fold ? this._foldLine(fold, open) : nothing}
            ${fold && open ? sortByCode(fold.rows, this._codeSort).map((row) => this._row(row)) : nothing}
          </tbody>
        </table>
      </div>`;
  }

  private _row(row: Row): TemplateResult {
    const lang = this._lang;
    const reading = readingOf(row, this._readings);
    const value = formatValue(row, reading, lang);
    const description = redundant(label(row.description, lang), label(row.label, lang))
      ? ""
      : label(row.description, lang);
    const age = reading || row.passive || row.experimental;
    const range = formatRange(row, lang);
    return html`<tr role="row">
      <th scope="row" role="rowheader">
        ${label(row.label, lang)}
        ${description ? html`<div class="description">${description}</div>` : nothing}
      </th>
      ${this._codeCell(row)}
      <td role="cell" class="nowrap num value">${value ?? html`<span class="secondary ${missingReason(row) === "not_listened" ? "" : "reason"}">${t(lang, missingReason(row))}</span>`}${this._spark(row)}</td>
      <td role="cell" class="secondary nowrap" data-label=${age ? t(lang, "age") : nothing}>
        ${reading ? this._age(reading) : ""}${reading?.kept
          ? html`<div class="kept">${t(lang, "kept")}</div>`
          : nothing}${row.passive ? html`<div>${t(lang, "passive")}</div>` : nothing}${row.experimental
          ? html`<div class="kept">${row.experimental} — ${t(lang, "experimental")}</div>`
          : nothing}${reading?.once && !row.passive
          ? html`<div class="kept">${t(lang, "read_once")}</div>`
          : nothing}
      </td>
      <td role="cell" class="nowrap num" data-label=${range ? t(lang, "range") : nothing}>${range}</td>
      <td role="cell" class="write">${this._writeCell(row)}</td>
      <td role="cell">
        ${row.entity_id
          ? html`<button class="ghost" @click=${() => this._open(row.entity_id!)}>${t(lang, "open")}</button>`
          : nothing}
      </td>
      <td role="cell" class="follow-cell" data-label=${row.follow ? t(lang, "follow") : nothing}>${this._followCell(row.follow, false, label(row.label, lang))}</td>
    </tr>${this._editing === row.key
      ? html`<tr role="row" class="edit-row"><td role="cell" colspan="8">${this._editForm(row)}</td></tr>`
      : nothing}`;
  }

  /** A program without a day read: one line with its read and its change. Seven empty bars would look like a week
   * without heating. */
  private _unreadProgram(program: Program, note: string): TemplateResult {
    const lang = this._lang;
    const queued = this._queued[program.key];
    const result = this._weekResult[program.key];
    const state = program.edited_on || !program.read ? note
      : queued !== undefined ? queuedText(queued, lang)
        : t(lang, program.listened ? "waiting" : "day_unread");
    const seconds = Math.round(program.to_read * 2.2);
    return html`<section class="program unread">
      <div class="program-line">
        <h3>
          ${label(program.label, lang)}
          ${program.stored_only ? html`<span class="badge">${t(lang, "stored_only_badge")}</span>` : nothing}
        </h3>
        <span class="secondary" role="status">${state}</span>
        <span class="program-actions">
          ${program.read && !program.listened && program.to_read > 0 && queued === undefined
            ? html`<button class="link" title=${t(lang, "read_cost", { n: program.to_read, s: seconds })}
                @click=${() => this._readProgram(program.key)}>${t(lang, "read_program", { s: seconds })}</button>`
            : nothing}
          ${program.writable && this._tree?.writes
            ? html`<button class="link" @click=${() => this._startWeek(program)}>${t(lang, "edit_days")}</button>`
            : nothing}
          ${program.entity_id
            ? html`<button class="link" @click=${() => this._open(program.entity_id!)}>${t(lang, "open")}</button>`
            : nothing}
          ${this._followCell(program.follow)}
        </span>
      </div>
      ${program.stored_only ? html`<p class="secondary">${t(lang, "stored_only_note")}</p>` : nothing}
      ${result
        ? html`<p class=${result.error ? "error" : "secondary"} role="status">
            ${result.text}
            <button class="ghost" type="button" aria-label=${t(lang, "dismiss")} @click=${() => this._dismissWeekResult(program.key)}>×</button>
          </p>`
        : nothing}
    </section>`;
  }

  private _programs_view(device: Device): TemplateResult {
    const lang = this._lang;
    const days = WEEKDAYS[lang] ?? WEEKDAYS.en;
    const writes = this._tree?.writes;
    return html`${device.programs.map((program) => {
      const week = this._programs[program.key];
      const draft = this._weekDraft[program.key];
      const editing = draft !== undefined;
      const changed = editing ? this._changed(program) : [];
      const errors = editing
        ? Object.fromEntries(Object.entries(draft).map(([day, text]) => {
            const parsed = parseDay(text);
            return [day, "error" in parsed ? parsed.error : null];
          }))
        : {};
      const invalid = Object.values(errors).some(Boolean);
      const known = Object.values(week ?? {}).some((day) => day !== null && day !== undefined);
      const note = program.edited_on
        ? t(lang, "edited_on_program", {
            program: label(program.edited_on.label, lang), device: label(program.edited_on.device, lang),
          })
        : !program.read
        ? t(lang, "not_read_program")
        : !program.listened
          ? t(lang, known ? "program_not_listened" : "day_unread")
          : program.writable
            ? t(lang, "editable")
            : t(lang, device.heating_module ? "module_not_editable" : "not_editable");
      const result = this._weekResult[program.key];
      if (!editing && !known) return this._unreadProgram(program, note);
      return html`<section class="program">
        <h3>
          ${label(program.label, lang)}
          ${program.stored_only ? html`<span class="badge">${t(lang, "stored_only_badge")}</span>` : nothing}
          ${program.entity_id
            ? html`<button class="link" @click=${() => this._open(program.entity_id!)}>${t(lang, "open")}</button>`
            : nothing}
          ${program.writable && writes && !editing
            ? html`<button class="link" @click=${() => this._startWeek(program)}>${t(lang, "edit_days")}</button>`
            : nothing}
          ${writes && !editing && !device.heating_module && this._tree && copyPlan(week, undefined) && copyTargets(this._tree, program).length
            ? html`<button class="link" aria-expanded=${this._copy?.from === program.key ? "true" : "false"}
                @click=${() => (this._copy = this._copy?.from === program.key ? undefined : { from: program.key, to: "" })}>
                ${t(lang, "copy_program")}</button>`
            : nothing}
          ${this._followCell(program.follow)}
        </h3>
        <p class="secondary">${note}</p>
        ${this._copyBox(program)}
        ${program.stored_only ? html`<p class="secondary">${t(lang, "stored_only_note")}</p>` : nothing}
        ${program.read && !program.listened && (program.to_read > 0 || this._queued[program.key] !== undefined)
          ? this._queued[program.key] !== undefined
            ? html`<p class="secondary" role="status">${queuedText(this._queued[program.key], lang)}</p>`
            : html`<p>
                <button class="link" @click=${() => this._readProgram(program.key)}>${t(lang, "read_now")}</button>
                <span class="secondary"
                  >${t(lang, "read_cost", { n: program.to_read, s: Math.round(program.to_read * 2.2) })}</span
                >
              </p>`
          : nothing}
        ${editing ? html`<p class="secondary">${t(lang, "drag_hint")}</p>` : nothing}
        ${!editing
          ? html`<weishaupt-week-grid
              .days=${week}
              language=${lang}
              unread=${t(lang, program.listened ? "day_unread" : "not_listened")}
              caption=${label(program.label, lang)}
              today=${isoWeekday(new Date())}
              now=${minutesNow(new Date())}
            ></weishaupt-week-grid>`
          : html`<table class="week">
          <caption class="visually-hidden">${label(program.label, lang)}</caption>
          <thead>
            <tr>
              <th scope="col"><span class="visually-hidden">${t(lang, "programs")}</span></th>
              <td class="scale" aria-hidden="true">
                ${[0, 6, 12, 18, 24].map((h) => html`<span style="left:${(h / 24) * 100}%">${h}</span>`)}
              </td>
            </tr>
          </thead>
          <tbody>
            ${days.map((name, i) => {
              const day = String(i + 1);
              if (editing) {
                const parsed = parseDay(draft[day]);
                const ranges = "ranges" in parsed ? parsed.ranges : [];
                const error = errors[day] ?? this._dragError[`${program.key}|${day}`] ?? null;
                const preview =
                  this._dragPreview?.program === program.key && this._dragPreview.day === day
                    ? this._dragPreview
                    : undefined;
                return html`<tr class=${changed.includes(day) ? "changed" : ""}>
                  <th scope="row">${name}</th>
                  <td>
                    <div
                      class="day editable"
                      aria-hidden="true"
                      @pointerdown=${(e: PointerEvent) => this._dragStart(e, program.key, day)}
                      @pointermove=${(e: PointerEvent) => this._dragMove(e)}
                      @pointerup=${(e: PointerEvent) => this._dragEnd(e)}
                      @pointercancel=${() => this._dragCancel()}
                    >
                      ${ranges.map(
                        ([a, b], index) => html`<span
                          class="bar"
                          title=${t(lang, "bar_remove_hint", { range: `${clockText(a)}-${clockText(b)}` })}
                          style="left:${(a / 1440) * 100}%;width:${((b - a) / 1440) * 100}%"
                          @click=${() => this._removeRange(program.key, day, index)}
                        ></span>`,
                      )}
                      ${preview
                        ? html`<span
                              class="bar preview"
                              style="left:${(preview.start / 1440) * 100}%;width:${((preview.end - preview.start) / 1440) * 100}%"
                            ></span>
                            <span
                              class="drag-label"
                              style="left:${((preview.start + preview.end) / 2880) * 100}%"
                            >${clockText(preview.start)}–${clockText(preview.end)}</span>`
                        : nothing}
                    </div>
                    <div class="day-edit">
                      <input
                        type="text"
                        aria-label=${name}
                        aria-invalid=${error ? "true" : "false"}
                        placeholder=${week?.[day] == null ? t(lang, "day_unread") : ""}
                        .value=${draft[day]}
                        @input=${(e: Event) => this._setDay(program.key, day, (e.target as HTMLInputElement).value)}
                      />
                      <button
                        class="ghost"
                        type="button"
                        ?disabled=${draft[day].trim() === "" || draft[day].trim() === "-"}
                        @click=${() => this._setDay(program.key, day, "-")}
                      >
                        ${t(lang, "clear_day")}
                      </button>
                      <label class="secondary"
                        >${t(lang, "copy_to")}
                        <select
                          @change=${(e: Event) => {
                            const select = e.target as HTMLSelectElement;
                            if (select.value) this._copyDay(program.key, day, select.value);
                            select.value = "";
                          }}
                        >
                          <option value="">…</option>
                          <option value="all">${t(lang, "copy_all")}</option>
                          <option value="weekdays">${t(lang, "copy_weekdays")}</option>
                          <option value="weekend">${t(lang, "copy_weekend")}</option>
                          ${days.map((other, k) => (k === i ? nothing : html`<option value=${String(k + 1)}>${other}</option>`))}
                        </select></label
                      >
                    </div>
                    ${error ? html`<div class="error" role="alert">${t(lang, error)}</div>` : nothing}
                  </td>
                </tr>`;
              }
              return nothing; // the read-only grid is <weishaupt-week-grid>
            })}
          </tbody>
        </table>`}
        ${editing && writes
          ? html`<p class="secondary">
                ${t(lang, changed.length === 1 ? "cost_one" : "cost", {
                  days: changed.length,
                  writes: changed.length * 3,
                  used: writes.writes_last_hour,
                  max: writes.max_per_hour,
                })}
              </p>
              ${this._switchOn() ? nothing : this._switchOffHint()}
              <div class="actions">
                <button class="link" @click=${() => {
                  const rest = { ...this._weekDraft };
                  delete rest[program.key];
                  this._weekDraft = rest;
                }}>${t(lang, "discard")}</button>
                <button class="primary" ?disabled=${this._busy || invalid || !changed.length || !this._switchOn()}
                  @click=${() => this._writeWeek(program)}>${t(lang, "write_days")}</button>
              </div>`
          : nothing}
        ${result
          ? html`<p class=${result.error ? "error" : "secondary"} role="status">
              ${result.text}
              <button class="ghost" type="button" aria-label=${t(lang, "dismiss")} @click=${() => this._dismissWeekResult(program.key)}>×</button>
            </p>`
          : nothing}
      </section>`;
    })}`;
  }

  /** The followed sensors of the table shown, with a number for a state: those that get a sparkline. */
  private _sparkIds(): string[] {
    const device = this._tree?.devices.find((d) => d.id === this._device);
    if (!device || !this._menu) return [];
    const menus = new Set(device.menus.filter((m) => m.id === this._menu || descends(device.menus, m.id, this._menu!))
      .map((m) => m.id));
    const ids = device.rows
      .filter((row) => menus.has(row.menu) && row.follow?.enabled && !row.follow.blocked)
      .map((row) => row.follow!.entity_id)
      .filter((id) => {
        const state = this.hass.states[id]?.state;
        return state !== undefined && state !== "" && Number.isFinite(Number(state));
      });
    return [...new Set(ids)].slice(0, 60);
  }

  /** One call to Home Assistant's history for the sensors of the table shown that have none from the last five
   * minutes. Nothing is asked from the bus; without the recorder the table simply has no sparkline. */
  private async _loadHistory(): Promise<void> {
    const now = Date.now();
    const ids = this._sparkIds().filter((id) => now - (this._historyAt[id] ?? 0) > 5 * 60_000);
    if (!ids.length) return;
    for (const id of ids) this._historyAt[id] = now;
    try {
      const answer = await this.hass.callWS<Record<string, HistoryState[]>>({
        type: "history/history_during_period",
        start_time: new Date(now - SPARK_HOURS * 3600_000).toISOString(),
        entity_ids: ids,
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: true,
      });
      this._history = { ...this._history, ...Object.fromEntries(ids.map((id) => [id, series(answer[id])])) };
    } catch {
      // no recorder, or no history for these entities: no sparkline
    }
  }

  private _spark(row: Row): TemplateResult | typeof nothing {
    const id = row.follow?.entity_id;
    const points = id ? this._history?.[id] : undefined;
    if (!id || !points?.length) return nothing;
    const end = Date.now() / 1000;
    const start = end - SPARK_HOURS * 3600;
    const path = sparkPath(points, start, end, 80, 18);
    if (!path) return nothing;
    const unit = row.unit ? ` ${row.unit}` : "";
    const url = historyUrl([id], new Date(start * 1000));
    const shown = (v: number) => `${v.toLocaleString(localeOf(this._lang), { maximumFractionDigits: 2 })}${unit}`;
    const title = t(this._lang, "spark_title", { min: shown(path.min), max: shown(path.max) });
    return html`<a class="spark" href=${url} title=${title} aria-label=${title}
      @click=${(event: MouseEvent) => this._navigate(event, url)}>
      <svg viewBox="0 0 80 18" width="80" height="18" aria-hidden="true"><path d=${path.d}></path></svg>
    </a>`;
  }

  /** The entry of the installation shown, on the integration's page: its Configure button opens the options, its
   * ⋮ → Reconfigure the connection (see entry.ts). */
  private _optionsLink(): TemplateResult | typeof nothing {
    if (!this._entryId) return nothing;
    const lang = this._lang;
    const url = entryPageUrl("weishaupt", this._entryId);
    return html`<span class="options">
      <a class="link" href=${url} @click=${(event: MouseEvent) => this._navigate(event, url)}>${t(lang, "options")}</a>
    </span>`;
  }

  /** Home Assistant's own navigation, without reloading the frontend; a new tab with a modifier key. */
  private _navigate(event: MouseEvent, url: string): void {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    history.pushState(null, "", url);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }

  // ---- data logger --------------------------------------------------------------------------------------------------

  /** The channels of a device, as the logger offers them (a unit Home Assistant gives the entity wins). */
  private _of = (device: Device): Channel[] => channels(device, this.hass);

  /** Whether a channel's entity holds a value now (not unavailable, not a sensor that is not fitted). */
  private _usable = (channel: Channel): boolean => {
    const state = this.hass.states[channel.entity_id]?.state;
    if (channel.onoff) return state === "on" || state === "off";
    const value = Number(state);
    return state !== undefined && state !== "" && Number.isFinite(value)
      && !(channel.absent !== null && Math.abs(value - channel.absent) < 0.05)
      && !(channel.absent_below !== null && value < channel.absent_below);
  };

  private _storage(): Storage | undefined {
    try {
      return window.localStorage;
    } catch {
      return undefined;
    }
  }

  /** A change of the logger's choice, kept on this browser for the installation shown. */
  private _setLogger(change: Partial<LoggerChoice>): void {
    if (!this._logger || !this._entryId) return;
    this._logger = { ...this._logger, ...change };
    this._loggerHover = undefined;
    saveChoice(this._storage(), this._entryId, this._logger);
  }

  /** Fetches the values chosen from Home Assistant's history (numbers over more than two days from the hourly
   * long-term statistics), once per choice and again every five minutes for a period that ends now. Nothing is asked
   * from the bus. An answer to a choice since replaced is dropped. */
  private async _loadLogger(): Promise<void> {
    const tree = this._tree;
    if (!tree || !this._entryId) return;
    if (!this._logger) {
      const stored = loadChoice(this._storage(), this._entryId);
      const choice = validChoice(stored, tree, this._of);
      // nothing chosen yet on this device: its curve at once, not a list of boxes to tick
      this._logger = stored?.device === choice.device ? choice
        : { ...choice, keys: openingKeys(tree, choice.device, this._of, this._usable) };
      return; // updated() comes back with the choice
    }
    const choice = this._logger;
    const all = new Map(tree.devices.flatMap(this._of).map((c) => [c.key, c]));
    const chosen = choice.keys.map((k) => all.get(k)).filter((c): c is Channel => c !== undefined);
    const now = Date.now() / 1000;
    const range = periodRange(choice.period, now, choice.from, choice.to);
    const sig = JSON.stringify([this._entryId, chosen.map((c) => c.entity_id), choice.period, choice.from, choice.to]);
    const data = this._loggerData;
    const stale = data !== undefined && !data.loading && choice.period !== "custom" && Date.now() - data.at > 5 * 60_000;
    if (data?.sig === sig && !stale) return;
    if (!chosen.length || !range) {
      this._loggerData = undefined;
      return;
    }
    const request = ++this._loggerRequest;
    const [start, end] = range;
    this._loggerData = { ...(data?.sig === sig ? data : { points: {}, hourly: [] }), sig, start, end, loading: true, at: Date.now() };
    const startTime = new Date(start * 1000).toISOString();
    const endTime = new Date(end * 1000).toISOString();
    let stats: Record<string, StatisticRow[]> = {};
    const numbers = chosen.filter((c) => !c.onoff);
    if (end - start > STATISTICS_FROM && numbers.length) {
      try {
        stats = await this.hass.callWS<Record<string, StatisticRow[]>>({
          // from the start of the hour under way at the start, so that its mean covers the first minutes
          type: "recorder/statistics_during_period", start_time: new Date(Math.floor(start / 3600) * 3600_000).toISOString(),
          end_time: endTime,
          statistic_ids: numbers.map((c) => c.entity_id), period: "hour", types: ["mean", "state"],
        });
      } catch {
        stats = {}; // no long-term statistics: the history instead
      }
    }
    const fromHistory = chosen.filter((c) => !stats[c.entity_id]?.length);
    const ask = async (ids: string[], from: number): Promise<Record<string, HistoryState[]>> =>
      this.hass.callWS<Record<string, HistoryState[]>>({
        type: "history/history_during_period", start_time: new Date(from * 1000).toISOString(), end_time: endTime,
        entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false,
      });
    let history: Record<string, HistoryState[]> = {};
    let error = false;
    if (fromHistory.length) {
      try {
        history = await ask(fromHistory.map((c) => c.entity_id), start);
      } catch {
        error = true; // no recorder
      }
    }
    // the statistics end with the last hour that is over: the history gives the rest, up to now
    const points: Record<string, Point[]> = {};
    const hourly: string[] = [];
    const tails: { channel: Channel; from: number }[] = [];
    for (const channel of chosen) {
      const rows = stats[channel.entity_id];
      if (rows?.length) {
        points[channel.key] = statisticPoints(rows, channel);
        hourly.push(channel.key);
        const from = points[channel.key][points[channel.key].length - 1][0];
        if (from < end) tails.push({ channel, from });
      } else points[channel.key] = historyPoints(history[channel.entity_id], channel);
    }
    if (tails.length) {
      try {
        const tail = await ask(tails.map((x) => x.channel.entity_id), Math.min(...tails.map((x) => x.from)));
        for (const { channel, from } of tails) {
          points[channel.key] = spliceTail(points[channel.key], historyPoints(tail[channel.entity_id], channel), from);
        }
      } catch {
        // the last hour stays without data
      }
    }
    if (request !== this._loggerRequest) return;
    this._loggerData = { sig, start, end, points, hourly, error, loading: false, at: Date.now() };
  }

  private _loggerView(tree: Tree): TemplateResult {
    const lang = this._lang;
    const locale = localeOf(lang);
    const head = html`<h2>${t(lang, "logger")}</h2><p class="secondary">${t(lang, "logger_intro")}</p>`;
    const choice = this._logger;
    if (!choice) return html`${head}<p class="secondary">${t(lang, "loading")}</p>`;
    const devices = tree.devices.filter((d) => this._of(d).length);
    const device = devices.find((d) => d.id === choice.device);
    if (!device) return html`${head}<p class="secondary">${t(lang, "logger_no_channels")}</p>`;
    const all = new Map(tree.devices.flatMap(this._of).map((c) => [c.key, c]));
    const own = this._of(device);
    const chosen = choice.keys.map((k) => all.get(k)).filter((c): c is Channel => c !== undefined);
    const elsewhere = chosen.filter((c) => c.device !== device.id);
    const presets = PRESETS.map((p) => [p.id, buildPreset(p, tree, device.id, this._of, this._usable)] as const).filter(([, k]) => k.length);
    const color = (key: string) => LOGGER_COLORS[Math.max(0, choice.keys.indexOf(key)) % LOGGER_COLORS.length];
    const name = (c: Channel) => channelName(c, tree, device.id, lang);
    const toggle = (key: string) =>
      this._setLogger(choice.keys.includes(key)
        ? { keys: choice.keys.filter((k) => k !== key), hidden: choice.hidden.filter((k) => k !== key) }
        : { keys: [...choice.keys, key] });
    const check = (c: Channel) => html`<label class="check">
      <input type="checkbox" .checked=${choice.keys.includes(c.key)} @change=${() => toggle(c.key)} />
      ${name(c)}${c.unit ? html` <span class="secondary">(${c.unit})</span>` : nothing}
    </label>`;
    const local = (seconds: number | undefined) => {
      if (seconds === undefined) return "";
      const d = new Date(seconds * 1000);
      return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
    };
    const parse = (value: string) => (value ? new Date(value).getTime() / 1000 : undefined);
    const setPeriod = (period: Period) => {
      const now = Math.floor(Date.now() / 1000);
      this._setLogger(period === "custom" && (choice.from === undefined || choice.to === undefined)
        ? { period, from: now - 86400, to: now }
        : { period });
    };
    const data = this._loggerData;
    const visible = chosen.filter((c) => !choice.hidden.includes(c.key));
    const empty = data && !data.loading && !data.error
      ? visible.filter((c) => !(data.points[c.key] ?? []).some(([, v]) => v !== null))
      : [];
    const invalid = choice.period === "custom" && !periodRange("custom", Date.now() / 1000, choice.from, choice.to);
    const controls = html`<div class="logger-controls">
        <label>${t(lang, "logger_device")}
          <select @change=${(e: Event) => {
            const id = (e.target as HTMLSelectElement).value;
            const keys = keysForDevice(choice, tree, id, this._of, this._usable);
            this._setLogger({ device: id, keys, hidden: choice.hidden.filter((k) => keys.includes(k)) });
          }}>
            ${devices.map((d) => html`<option value=${d.id} ?selected=${d.id === device.id}>${label(d.label, lang)}</option>`)}
          </select>
        </label>
        ${presets.length
          ? html`<span class="logger-group" role="group" aria-label=${t(lang, "logger_presets")}>
              <span class="secondary">${t(lang, "logger_presets")}</span>
              ${presets.map(([id, keys]) => html`<button type="button" class="filter-pill ${sameKeys(keys, choice.keys) ? "active" : ""}"
                aria-pressed=${sameKeys(keys, choice.keys) ? "true" : "false"}
                @click=${() => this._setLogger({ keys: [...keys], hidden: [] })}>${t(lang, `preset_${id}`)}</button>`)}
            </span>`
          : nothing}
        <span class="logger-group" role="group" aria-label=${t(lang, "logger_period")}>
          <span class="secondary">${t(lang, "logger_period")}</span>
          ${PERIODS.map((p) => html`<button type="button" class="filter-pill ${choice.period === p ? "active" : ""}"
            aria-pressed=${choice.period === p ? "true" : "false"} @click=${() => setPeriod(p)}>${t(lang, `logger_${p}`)}</button>`)}
        </span>
        ${choice.period === "custom"
          ? html`<span class="logger-group">
              <label>${t(lang, "logger_from")} <input type="datetime-local" .value=${local(choice.from)}
                @change=${(e: Event) => this._setLogger({ from: parse((e.target as HTMLInputElement).value) })} /></label>
              <label>${t(lang, "logger_to")} <input type="datetime-local" .value=${local(choice.to)}
                @change=${(e: Event) => this._setLogger({ to: parse((e.target as HTMLInputElement).value) })} /></label>
            </span>`
          : nothing}
        <span class="logger-group">
          <button type="button" class="filter-pill" ?disabled=${!chosen.length || invalid}
            @click=${() => { this._loggerData = undefined; void this._loadLogger(); }}>${t(lang, "logger_refresh")}</button>
          <button type="button" class="filter-pill" ?disabled=${!data || data.loading || !visible.length}
            @click=${() => this._loggerCsv(visible, name)}>${t(lang, "logger_csv")}</button>
        </span>
      </div>
      <details class="logger-series" ?open=${!chosen.length}>
        <summary>${t(lang, "logger_series")} (${chosen.length})</summary>
        <div class="checks">${own.filter((c) => !c.onoff).map(check)}</div>
        ${own.some((c) => c.onoff)
          ? html`<p class="secondary">${t(lang, "logger_onoff")}</p><div class="checks">${own.filter((c) => c.onoff).map(check)}</div>`
          : nothing}
        ${elsewhere.length ? html`<div class="checks">${elsewhere.map(check)}</div>` : nothing}
        ${chosen.length
          ? html`<button type="button" class="link" @click=${() => this._setLogger({ keys: [], hidden: [] })}>${t(lang, "logger_clear")}</button>`
          : nothing}
      </details>`;
    if (invalid) return html`${head}${controls}<p class="secondary">${t(lang, "logger_custom_invalid")}</p>`;
    if (!chosen.length) return html`${head}${controls}<p class="secondary">${t(lang, "logger_choose")}</p>`;
    if (!data) return html`${head}${controls}<p class="secondary">${t(lang, "loading")}</p>`;
    if (data.error) return html`${head}${controls}<p class="error" role="status">${t(lang, "logger_no_recorder")}</p>`;
    const { start, end } = data;
    const shown: ChartSeries[] = visible.map((c) => ({
      key: c.key, name: name(c), unit: c.unit, onoff: c.onoff, color: color(c.key), points: data.points[c.key] ?? [],
    }));
    const span = end - start;
    const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });
    const day = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
    const number = (v: number) => v.toLocaleString(locale, { maximumFractionDigits: 2 });
    const key = [data, choice.keys, choice.hidden, lang];
    const drawn = this._loggerChart && this._loggerChart.key.every((k, i) => k === key[i])
      ? this._loggerChart.result
      : chart({
          shown, start, end, offset: (time) => -new Date(time * 1000).getTimezoneOffset() * 60,
          tickText: (at, step) => step >= 86400 ? day.format(at * 1000)
            : span > 86400 ? `${day.format(at * 1000)} ${time.format(at * 1000)}` : time.format(at * 1000),
          valueText: number, gapText: t(lang, "logger_gap"), onText: t(lang, "logger_on"),
        });
    this._loggerChart = { key, result: drawn };
    const hover = this._loggerHover;
    const tip = hover === undefined || !shown.length ? nothing : (() => {
      const left = ((xOf(hover, start, end)) / WIDTH) * 100;
      const side = left > 60 ? `right:${100 - left}%` : `left:${left}%`;
      return html`<div class="logger-tip" style=${side} role="status">
        <div class="when">${new Date(hover * 1000).toLocaleString(locale)}</div>
        ${shown.map((s) => {
          const value = valueAt(s.points, hover);
          const text = value === null ? t(lang, "logger_gap")
            : s.onoff ? t(lang, value ? "logger_on" : "logger_off")
            : `${number(value)}${s.unit ? ` ${s.unit}` : ""}`;
          return html`<div><span class="swatch" style=${`background:${s.color}`}></span>${s.name}: <b>${text}</b></div>`;
        })}
      </div>`;
    })();
    const pointer = (e: PointerEvent) => {
      const box = (e.currentTarget as HTMLElement).querySelector("svg")?.getBoundingClientRect();
      if (!box || !box.width) return;
      const vx = ((e.clientX - box.left) / box.width) * WIDTH;
      this._loggerHover = vx < LEFT || vx > LEFT + PLOT ? undefined : start + ((vx - LEFT) / PLOT) * span;
    };
    return html`${head}${controls}
      ${data.loading ? html`<p class="secondary">${t(lang, "loading")}</p>` : nothing}
      <div class="logger-chart" @pointermove=${pointer} @pointerleave=${() => (this._loggerHover = undefined)}>
        <svg viewBox=${`0 0 ${WIDTH} ${drawn.height}`} role="img" aria-label=${t(lang, "logger")}>
          ${drawn.body}
          ${hover !== undefined
            ? svg`<line class="cursor" x1=${xOf(hover, start, end)} x2=${xOf(hover, start, end)} y1=${TOP} y2=${drawn.axisTop}></line>`
            : nothing}
        </svg>
        ${tip}
      </div>
      <ul class="logger-legend">
        ${chosen.map((c) => {
          const off = choice.hidden.includes(c.key);
          return html`<li><button type="button" class=${off ? "off" : ""} aria-pressed=${off ? "false" : "true"}
            @click=${() => this._setLogger({ hidden: off ? choice.hidden.filter((k) => k !== c.key) : [...choice.hidden, c.key] })}>
            <span class="swatch" style=${`background:${color(c.key)}`}></span>${name(c)}${c.unit ? ` (${c.unit})` : ""}
          </button></li>`;
        })}
        <li class="secondary"><span class="swatch gap"></span>${t(lang, "logger_gap")}</li>
      </ul>
      <p class="secondary">${t(lang, "logger_hide_hint")}</p>
      ${empty.length ? html`<p class="secondary">${t(lang, "logger_no_data", { names: empty.map(name).join(", ") })}</p>` : nothing}
      ${data.hourly.length ? html`<p class="secondary">${t(lang, "logger_hourly")}</p>` : nothing}`;
  }

  /** The series shown as a CSV file, in the separator of the panel's language. */
  private _loggerCsv(visible: Channel[], name: (c: Channel) => string): void {
    const data = this._loggerData;
    if (!data) return;
    const text = loggerCsv(visible.map((c) => ({
      label: name(c), unit: c.unit, onoff: c.onoff, hourly: data.hourly.includes(c.key), points: data.points[c.key] ?? [],
    })), data.start, data.end, this._lang);
    const blob = new Blob([text], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    const from = localStamp(data.start).slice(0, 16).replace(" ", "T").replace(":", "");
    link.download = `weishaupt-logger-${this._logger?.device ?? ""}-${from}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  // ---- settings snapshots ------------------------------------------------------------------------------------------

  private async _snapshotCall<T>(message: Record<string, unknown>): Promise<T | undefined> {
    try {
      this._snapshotError = undefined;
      return await this.hass.callWS<T>({ ...message, entry_id: this._entryId });
    } catch (err) {
      // the integration's refusals in the panel's language; anything else as Home Assistant says it
      const error = err as { code?: string; message?: string };
      this._snapshotError = error?.code === "too_many"
        ? t(this._lang, "snapshot_too_many", { max: SNAPSHOTS_KEEP })
        : error?.code === "not_found"
          ? t(this._lang, "snapshot_not_found")
          : error?.message ?? String(err);
      return undefined;
    }
  }

  private async _loadSnapshots(): Promise<void> {
    if (!this._entryId) return;
    this._snapshots = await this._snapshotCall<SnapshotSummary[]>({ type: "weishaupt/panel/snapshots" }) ?? [];
  }

  private async _takeSnapshot(tree: Tree): Promise<void> {
    const rows = snapshotRows(reportRows(tree, this._readings, this._lang));
    const saved = await this._snapshotCall<SnapshotSummary>({
      type: "weishaupt/panel/snapshot_save", name: this._snapshotName, rows,
    });
    if (saved) {
      this._snapshotName = "";
      await this._loadSnapshots();
    }
  }

  private async _snapshot(id: string): Promise<Snapshot | undefined> {
    if (!this._snapshotCache[id]) {
      const found = await this._snapshotCall<Snapshot>({ type: "weishaupt/panel/snapshot", snapshot_id: id });
      if (found) this._snapshotCache[id] = found;
    }
    return this._snapshotCache[id];
  }

  private async _startCompare(id: string, other: string = NOW): Promise<void> {
    const a = await this._snapshot(id);
    const b = other === NOW ? NOW : await this._snapshot(other);
    if (a && b) this._compare = { a, b };
  }

  private async _deleteSnapshot(id: string): Promise<void> {
    if (this._deleting !== id) {
      this._deleting = id; // a second click deletes
      return;
    }
    this._deleting = undefined;
    await this._snapshotCall({ type: "weishaupt/panel/snapshot_delete", snapshot_id: id });
    delete this._snapshotCache[id];
    if (this._compare && (this._compare.a.id === id || (this._compare.b !== NOW && this._compare.b.id === id))) {
      this._compare = undefined;
    }
    await this._loadSnapshots();
  }

  private _snapshotsView(tree: Tree): TemplateResult {
    const lang = this._lang;
    const report = reportRows(tree, this._readings, lang);
    const read = report.filter((r) => r.raw !== null).length;
    const list = this._snapshots;
    const when = (time: number) => new Date(time * 1000).toLocaleString(localeOf(lang));
    const title = (s: SnapshotSummary) => s.name || when(s.time);
    return html`<h2>${t(lang, "snapshots")}</h2>
      <p class="secondary">${t(lang, "snapshots_hint", { read, total: report.length })}</p>
      <form class="snapshot-take" @submit=${(e: Event) => { e.preventDefault(); void this._takeSnapshot(tree); }}>
        <label>${t(lang, "snapshot_name")}
          <input type="text" maxlength="80" .value=${this._snapshotName}
            @input=${(e: Event) => (this._snapshotName = (e.target as HTMLInputElement).value)} />
        </label>
        <button class="primary" type="submit" ?disabled=${!read}>${t(lang, "snapshot_take", { n: read })}</button>
      </form>
      ${this._snapshotError ? html`<p class="error" role="alert">${this._snapshotError}</p>` : nothing}
      ${list === undefined
        ? html`<p class="secondary">${t(lang, "loading")}</p>`
        : list.length === 0
          ? html`<p class="secondary">${t(lang, "snapshots_empty")}</p>`
          : html`<div class="scroll"><table class="stack" role="table">
              <thead role="rowgroup"><tr role="row">
                <th scope="col" role="columnheader">${t(lang, "journal_time")}</th>
                <th scope="col" role="columnheader">${t(lang, "snapshot_name")}</th>
                <th scope="col" role="columnheader">${t(lang, "journal_user")}</th>
                <th scope="col" role="columnheader">${t(lang, "snapshot_count")}</th>
                <th scope="col" role="columnheader">${t(lang, "definitions")}</th>
                <th scope="col" role="columnheader"><span class="visually-hidden">${t(lang, "snapshot_actions")}</span></th>
              </tr></thead>
              <tbody role="rowgroup">${list.map((s) => html`<tr role="row">
                <td role="cell" class="nowrap" data-label=${t(lang, "journal_time")}>${when(s.time)}</td>
                <td role="cell" data-label=${t(lang, "snapshot_name")}>${s.name}</td>
                <td role="cell" data-label=${t(lang, "journal_user")}>${s.user ?? "—"}</td>
                <td role="cell" class="num" data-label=${t(lang, "snapshot_count")}>${s.count}</td>
                <td role="cell" data-label=${t(lang, "definitions")}>${s.definitions ?? "—"}</td>
                <td role="cell" class="nowrap">
                  <button class="link" @click=${() => this._startCompare(s.id)}>${t(lang, "snapshot_compare")}</button>
                  <button class=${this._deleting === s.id ? "primary" : "ghost"} @click=${() => this._deleteSnapshot(s.id)}>
                    ${t(lang, this._deleting === s.id ? "snapshot_delete_confirm" : "snapshot_delete")}</button>
                </td>
              </tr>`)}</tbody>
            </table></div>`}
      ${this._compare && list ? this._comparison(this._compare, list, report, title) : nothing}`;
  }

  private _comparison(
    pair: { a: Snapshot; b: Snapshot | typeof NOW }, list: SnapshotSummary[], report: ReturnType<typeof reportRows>,
    title: (s: SnapshotSummary) => string,
  ): TemplateResult {
    const lang = this._lang;
    const { a, b } = pair;
    const after = b === NOW ? snapshotRows(report) : b.rows;
    const differences = compare(a.rows, after, report);
    const other = b === NOW ? NOW : b.id;
    return html`<section class="comparison">
      <h3>${t(lang, "snapshot_comparing", { name: title(a) })}
        <select aria-label=${t(lang, "snapshot_with")}
          @change=${(e: Event) => this._startCompare(a.id, (e.target as HTMLSelectElement).value)}>
          <option value=${NOW} ?selected=${other === NOW}>${t(lang, "snapshot_now")}</option>
          ${list.filter((s) => s.id !== a.id).map((s) => html`<option value=${s.id} ?selected=${other === s.id}>
            ${title(s)}</option>`)}
        </select>
        <button class="ghost" type="button" aria-label=${t(lang, "dismiss")} @click=${() => (this._compare = undefined)}>×</button>
      </h3>
      <p class="secondary">
        ${differences.length
          ? t(lang, differences.length === 1 ? "snapshot_differences_one" : "snapshot_differences", { n: differences.length })
          : t(lang, "snapshot_same")}
        ${b === NOW ? t(lang, "snapshot_now_hint") : nothing}
      </p>
      ${differences.length
        ? html`<div class="scroll"><table class="stack" role="table">
            <thead role="rowgroup"><tr role="row">
              <th scope="col" role="columnheader">${t(lang, "col_device")}</th>
              <th scope="col" role="columnheader">${t(lang, "col_menu")}</th>
              <th scope="col" role="columnheader">${t(lang, "col_label")}</th>
              <th scope="col" role="columnheader">${title(a)}</th>
              <th scope="col" role="columnheader">${b === NOW ? t(lang, "snapshot_now_column") : title(b)}</th>
            </tr></thead>
            <tbody role="rowgroup">${differences.map((d) => html`<tr role="row">
              <td role="cell" data-label=${t(lang, "col_device")}>${d.device}</td><td role="cell" data-label=${t(lang, "col_menu")}>${d.menu}</td><td role="cell" data-label=${t(lang, "col_label")}>${d.label}</td>
              <td role="cell" data-label=${title(a)}>${d.before ?? html`<span class="secondary">${t(lang, "snapshot_absent")}</span>`}</td>
              <td role="cell" data-label=${b === NOW ? t(lang, "snapshot_now_column") : title(b)}>${d.after ?? html`<span class="secondary">${t(lang, "snapshot_absent")}</span>`}</td>
            </tr>`)}</tbody>
          </table></div>`
        : nothing}
    </section>`;
  }

  private async _loadJournal(): Promise<void> {
    const entryId = this._entryId;
    if (!entryId) return;
    try {
      const journal = await this.hass.callWS<JournalEntry[]>({
        type: "weishaupt/panel/journal", entry_id: entryId, language: this._lang,
      });
      if (this._entryId !== entryId) return;
      this._journal = journal;
      this._journalError = undefined;
    } catch (err) {
      // during a reload of the integration the entry is not there: the page says it, the tree read next asks again
      if (this._entryId === entryId) this._journalError = (err as Error).message;
    }
  }

  /** The write journal: each change asked, newest first, kept across restarts by the integration. */
  private _journalView(): TemplateResult {
    return renderJournalView(this._lang, this._journal, JOURNAL_KEEP, () => this._loadJournal(), this._journalError);
  }

  /** The entities of the installation shown: those its rows and programs link to. */
  private _entryEntities(tree: Tree): Set<string> {
    const ids = new Set<string>();
    for (const device of tree.devices) {
      for (const row of device.rows) {
        if (row.entity_id) ids.add(row.entity_id);
        if (row.follow) ids.add(row.follow.entity_id);
      }
    }
    return ids;
  }

  /** The installation at a glance, worked out once for the banner, the menu and the overview of one drawing. */
  private _view(tree: Tree): Overview {
    const readings = this._available ? null : this._readings;
    if (this._glance?.hass !== this.hass || this._glance.tree !== tree || this._glance.readings !== readings) {
      const only = this._entryEntities(tree);
      const view = overview(this.hass, only);
      let last = new Map<string, string>();
      if (readings) {
        // the entities are unavailable: the boxes keep the last values received, as the banner says and the rows do.
        // The faults of before are named apart: they are not said to be pending now.
        const known = withLastValues(this.hass, tree.devices.flatMap((d) => d.rows), readings, this._lang);
        const before = overview(known.hass, only);
        view.units = before.units;
        view.last_faults = before.faults;
        last = known.last;
      }
      this._glance = { hass: this.hass, tree, readings, view, last };
    }
    return this._glance.view;
  }

  /** The faults pending on each device of the tree. */
  private _pendingFaults(tree: Tree): Record<string, number> {
    const count: Record<string, number> = {};
    for (const fault of this._view(tree).faults) {
      const device = faultTarget(fault, tree.devices, this._faults ?? [])?.device;
      if (device) count[device] = (count[device] ?? 0) + 1;
    }
    return count;
  }

  /** The device a fault is on, as the tree names it, else the entity's name. */
  private _faultDevice(tree: Tree, fault: Fault): string {
    const target = faultTarget(fault, tree.devices, this._faults ?? []);
    const device = tree.devices.find((d) => d.id === target?.device);
    if (device) return label(device.label, this._lang);
    const state = this.hass.states[fault.entity_id];
    return state ? factName(this.hass, { slot: "", entity_id: fault.entity_id, state }) : fault.entity_id;
  }

  /** A link to where the panel says more about a fault: the device's fault tables, else the row that shows it. */
  private _faultLink(tree: Tree, fault: Fault): TemplateResult {
    const lang = this._lang;
    const target = faultTarget(fault, tree.devices, this._faults ?? []);
    if (!target) {
      return html`<button class="link" @click=${() => this._open(fault.entity_id)}>${t(lang, "fault_banner_value")}</button>`;
    }
    return html`<button
      class="link"
      @click=${() => {
        this._device = target.device;
        this._menu = target.faults ? FAULTS : target.menu ?? undefined;
        if (this._searchActive()) this._clearSearch();
      }}
    >
      ${t(lang, target.faults ? "fault_banner_open" : "fault_banner_value")}
    </button>`;
  }

  /** The faults pending, under the header on every page: code and label, and where to see more. */
  private _faultBanner(tree: Tree): TemplateResult | typeof nothing {
    const lang = this._lang;
    const found = this._view(tree).faults;
    if (!found.length) return nothing;
    const shown = found.slice(0, 3);
    return html`<div class="message error fault-banner" role="alert">
      ${shown.map(
        (f) => html`<div>
          ${t(lang, "fault_banner", { device: this._faultDevice(tree, f), fault: f.text ?? f.code ?? t(lang, "ov_fault_bit") })}
          ${this._faultLink(tree, f)}
        </div>`,
      )}
      ${found.length > shown.length
        ? html`<div>
            <button class="link" @click=${() => (this._menu = OVERVIEW)}>${t(lang, "fault_banner_more", { n: found.length - shown.length })}</button>
          </div>`
        : nothing}
    </div>`;
  }

  /** A value of the overview, that opens its entity. */
  private _factButton(fact: Fact): TemplateResult {
    return html`<button class="fact-value" title=${factName(this.hass, fact)} @click=${() => this._open(fact.entity_id)}>${this._factText(fact)}</button>`;
  }

  private _factText(fact: Fact): string {
    return this._glance?.last.get(fact.entity_id) ?? stateText(this.hass, fact.state);
  }

  /** The figures of the installation in a row: faults, boilers running, outside, flow, hot water. */
  private _tiles(view: Overview, glance: Glance): TemplateResult {
    const lang = this._lang;
    const known = glance.boilers.filter((b) => b.running !== null);
    const on = known.filter((b) => b.running).length;
    const boilers = !known.length ? "—"
      : glance.boilers.length === 1 ? t(lang, on ? "ov_running" : "ov_stopped")
        : t(lang, "ov_running_of", { n: on, total: glance.boilers.length });
    const silent = glance.boilers.length - known.length;
    const tile = (name: string, value: unknown, more: unknown = nothing, kind = ""): TemplateResult =>
      html`<div class="tile ${kind}"><dt>${name}</dt><dd>${value}${more}</dd></div>`;
    return html`<dl class="tiles">
      ${tile(t(lang, "faults"), view.faults.length || t(lang, view.faults_known ? "none" : "cap_unknown"),
        view.last_faults?.length ? html` <small>${t(lang, "ov_faults_last", { n: view.last_faults.length })}</small>` : nothing,
        view.faults.length ? "fault" : "")}
      ${glance.boilers.length
        ? tile(t(lang, glance.boilers.length === 1 ? "ov_boiler" : "nav_boilers", { n: "" }).trim(), boilers,
            known.length && silent ? html` <small>${t(lang, "ov_silent", { n: silent })}</small>` : nothing)
        : nothing}
      ${glance.outside ? tile(t(lang, "ov_outside"), this._factButton(glance.outside)) : nothing}
      ${glance.supply ? tile(t(lang, "ov_flow"), this._factButton(glance.supply)) : nothing}
      ${glance.dhw || glance.dhw_set
        ? tile(t(lang, "ov_hot_water"), glance.dhw ? this._factButton(glance.dhw) : "—",
            glance.dhw_set ? html` <small>${t(lang, "ov_set", { value: this._factText(glance.dhw_set) })}</small>` : nothing)
        : nothing}
    </dl>`;
  }

  /** The units of one kind as a table, a line each; a column no unit has a value for is left out. */
  private _unitTable(title: string, units: Unit[], columns: [slots: string[], name: string][], isOn: (unit: Unit) => boolean,
    faultIn: (unit: Unit) => Fault | undefined = () => undefined): TemplateResult {
    const lang = this._lang;
    // a boiler in fault says so in its first column, the state: "off", or a phase of its own, would hide it
    const faultButton = (f: Fault): TemplateResult => html`<button class="fact-value" title=${f.text ?? ""}
      @click=${() => this._open(f.entity_id)}>${f.code === null ? t(lang, "ov_fault_bit")
        : /^\d/.test(f.code) ? t(lang, "ov_fault_code", { code: f.code }) : f.code}</button>`;
    // the first of the slots with a value (a phase the list does not name leaves the flame), else the first there is
    const factIn = (unit: Unit, slots: string[]): Fact | undefined => {
      const found = slots.flatMap((slot) => unit.facts.filter((f) => f.slot === slot));
      return found.find(hasValue) ?? found[0];
    };
    const used = columns.filter(([slots], i) => units.some((unit) => factIn(unit, slots) || (i === 0 && faultIn(unit))));
    return html`<h3>${title}</h3>
      <div class="scroll"><table class="units" role="table">
        <thead role="rowgroup"><tr role="row">
          <th scope="col" role="columnheader">${t(lang, "name")}</th>
          ${used.map(([, name]) => html`<th scope="col" role="columnheader">${t(lang, name)}</th>`)}
        </tr></thead>
        <tbody role="rowgroup">
          ${units.map((unit) => html`<tr role="row">
            <th scope="row" role="rowheader">${unitTitle(this.hass, unit, lang)}</th>
            ${used.map(([slots, name], i) => {
              const fact = factIn(unit, slots);
              const state = slots === columns[0][0];
              const fault = state ? faultIn(unit) : undefined;
              const lit = i === 0 && isOn(unit);
              return html`<td role="cell" class="num ${fact || fault ? "" : "empty"} ${lit ? "on" : ""} ${fault ? "fault" : ""}" data-label=${t(lang, name)}>${fault
                ? faultButton(fault) : fact ? this._factButton(fact) : "—"}</td>`;
            })}
          </tr>`)}
        </tbody>
      </table></div>`;
  }

  private _faultList(tree: Tree, found: Fault[]): TemplateResult {
    return html`<ul class="ov-faults">
      ${found.map(
        (f) => html`<li>
          <strong>${this._faultDevice(tree, f)}</strong>
          — ${f.text ?? f.code ?? t(this._lang, "ov_fault_bit")} ${this._faultLink(tree, f)}
        </li>`,
      )}
    </ul>`;
  }

  /** The installation at a glance, from the states of its entities: nothing is asked from the bus. */
  private _overview(tree: Tree): TemplateResult {
    const lang = this._lang;
    const view = this._view(tree);
    const glance = atAGlance(this.hass, view.units);
    const lit = new Set(glance.boilers.filter((b) => b.running).map((b) => b.unit));
    return html`<h2>${t(lang, "ov_title")}</h2>
      ${view.units.length || view.faults_known || view.faults.length ? this._tiles(view, glance) : nothing}
      ${view.units.length
        ? html`<weishaupt-flow-card class="flow" embedded .hass=${this.hass} .only=${this._entryEntities(tree)}></weishaupt-flow-card>`
        : nothing}
      ${view.faults.length
        ? html`<h3>${t(lang, "ov_faults")}</h3>${this._faultList(tree, view.faults)}`
        : view.last_faults?.length
          ? html`<h3>${t(lang, "ov_last_faults")}</h3><p class="secondary">${t(lang, "ov_last_faults_note")}</p>${this._faultList(tree, view.last_faults)}`
          : view.faults_known ? nothing : html`<p class="secondary">${t(lang, "ov_fault_unknown")}</p>`}
      ${view.units.length ? nothing : html`<p class="secondary">${t(lang, "ov_empty")}</p>`}
      ${glance.boilers.length
        ? this._unitTable(t(lang, "nav_boilers"), glance.boilers.map((b) => b.unit),
            [[["phase", "flame"], "ov_state"], [["load"], "ov_output"], [["supply"], "ov_flow"]], (unit) => lit.has(unit),
            (unit) => faultOf(unit, view.last_faults ?? view.faults))
        : nothing}
      ${glance.circuits.length
        ? this._unitTable(t(lang, "nav_circuits"), glance.circuits,
            [[["room"], "ov_room_temp"], [["supply"], "ov_flow"], [["supply_set"], "ov_flow_set"], [["pump"], "ov_pump"]], () => false)
        : nothing}
      ${glance.rest.length
        ? html`<h3>${t(lang, "ov_system")}</h3><div class="overview">
            <dl class="facts">
              ${glance.rest.map(
                (fact) => html`<div class="fact">
                  <dt>${factName(this.hass, fact)}</dt>
                  <dd><button class="link" @click=${() => this._open(fact.entity_id)}>${this._glance?.last.get(fact.entity_id) ?? stateText(this.hass, fact.state)}</button></dd>
                </div>`,
              )}
            </dl>
          </div>`
        : nothing}`;
  }

  private _definitions(tree: Tree): TemplateResult {
    return renderDefinitionsView(tree, this._lang, this._switchOn());
  }

  static styles = [unsafeCSS(FACT_LIST_CSS), css`
    .flow {
      margin: 12px 0 4px;
    }
    .overview {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
      gap: 12px;
    }
  `, unsafeCSS(PANEL_CSS)];
}

if (!customElements.get("weishaupt-panel")) customElements.define("weishaupt-panel", WeishauptPanel);

/** "06:30" -> minutes since midnight. */
function minutesOf(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + (m || 0);
}
