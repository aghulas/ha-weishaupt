// Styles of the Weishaupt panel.

/** The settings, a line each. */
const SETTINGS_IN_LINES = `
      table.settings,
      table.settings tbody,
      table.settings thead,
      table.settings .edit-row,
      table.settings .edit-row td {
        display: block;
      }
      table.settings thead tr {
        display: flex;
        justify-content: flex-end;
      }
      table.settings thead th {
        border: 0;
        padding: 2px 0;
      }
      table.settings thead th:not(.sorting) {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
      }
      table.settings tbody tr:not(.edit-row) {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        row-gap: 4px;
      }
      table.settings tbody tr {
        padding: 10px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      table.settings tbody tr.edit-row {
        padding: 0 8px 10px;
      }
      table.settings tbody th,
      table.settings td {
        box-sizing: border-box;
        min-width: 0;
        max-width: 100%;
        padding: 0;
        border: 0;
        overflow-wrap: anywhere;
        white-space: normal;
      }
      table.settings tbody th {
        flex: 0 0 60%;
        padding-inline-end: 8px;
        hyphens: auto;
      }
      table.settings .fold-row td {
        flex: 1 1 100%;
        padding: 0 8px;
      }
      table.settings td.value {
        flex: 0 0 40%;
        font-weight: 500;
        text-align: end;
      }
      table.settings td.value .secondary {
        font-weight: 400;
      }
      table.settings td:not(.value) {
        order: 1; /* the value beside the name, the rest under them */
      }
      table.settings td[data-label] {
        margin-inline-end: 14px;
        color: var(--secondary-text-color);
        font-size: 0.9em;
      }
      table.settings td.write {
        flex: 1 1 auto;
      }
      table.settings td.write button.link {
        margin-inline-start: 8px;
      }
      table.settings td.follow-cell {
        margin-inline-end: 0;
        text-align: start;
      }
      table.settings td button:not(.sort),
      table.settings td label {
        min-height: 32px;
      }
      table.settings td[data-label]::before,
      table.settings th[data-label]::before {
        content: attr(data-label) "\u00a0: ";
        color: var(--secondary-text-color);
        font-size: 0.9em;
        font-weight: 400;
      }
      table.settings td.follow-cell::before {
        content: attr(data-label) " ";
      }
`;

/** The other tables, a line per row. */
const TABLES_IN_LINES = `
      .scroll th,
      .scroll td {
        padding: 6px 4px;
        overflow-wrap: anywhere;
        hyphens: auto;
      }
      .scroll thead th {
        overflow-wrap: break-word;
        hyphens: manual;
      }
      table.stack,
      table.stack tbody,
      table.stack tr,
      table.stack tbody th,
      table.stack td {
        display: block;
      }
      table.stack thead {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
      }
      table.stack tbody tr {
        padding: 10px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      table.stack tbody th,
      table.stack td {
        box-sizing: border-box;
        min-width: 0;
        max-width: 100%;
        padding: 0;
        border: 0;
        overflow-wrap: anywhere;
        white-space: normal;
      }
      table.stack td[data-label]::before,
      table.stack th[data-label]::before,
      table.units td[data-label]::before {
        content: attr(data-label) "\u00a0: ";
        color: var(--secondary-text-color);
        font-size: 0.9em;
        font-weight: 400;
      }
      table.stack td {
        margin-top: 3px;
      }
      table.units,
      table.units tbody {
        display: block;
      }
      table.units thead {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
      }
      table.units tbody tr {
        display: flex;
        flex-wrap: wrap;
        gap: 2px 14px;
        padding: 8px 0;
        border-bottom: 1px solid var(--divider-color);
      }
      table.units tbody th,
      table.units td {
        padding: 0;
        border: 0;
      }
      table.units tbody th {
        flex: 1 1 100%;
      }
      table.units td.empty {
        display: none;
      }
`;

export const PANEL_CSS = `
    .read-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin: 4px 0;
    }
    .read-bar.not-read {
      display: block;
    }
    .read-bar.not-read ul {
      margin: 2px 0 0;
      padding-left: 20px;
    }
    .top-tools {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px 16px;
      padding: 8px 16px 0;
    }
    .search-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px 8px;
      flex: 1 1 320px;
    }
    .search-bar input[type="search"] {
      flex: 1 1 200px;
      max-width: 340px;
      min-width: 0;
    }
    .filters {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .filter-pill {
      border: 1px solid var(--divider-color);
      background: var(--card-background-color);
      color: var(--secondary-text-color);
      border-radius: 12px;
      padding: 2px 10px;
      font-size: 0.85em;
      cursor: pointer;
    }
    .filter-pill.active {
      border-color: var(--primary-color);
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .read-bar progress {
      width: 160px;
    }
    .table-tools {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }
    .table-tools > span:last-child {
      margin-inline-start: auto;
    }
    .follow {
      white-space: nowrap;
      font-weight: normal;
      font-size: 0.9em;
    }
    .follow.changed {
      font-style: italic;
    }
    .follow-bar {
      position: sticky;
      top: 0;
      z-index: 2;
      background: var(--card-background-color, var(--primary-background-color));
      border-bottom: 1px solid var(--divider-color);
      border-inline-start: 4px solid var(--primary-color);
    }
    .follow-bar p {
      margin: 0 0 6px;
    }
    .follow-details {
      margin: 0 0 8px;
      font-size: 0.9em;
    }
    .follow-details ul {
      margin: 4px 0 0;
      padding-inline-start: 18px;
      max-height: 160px;
      overflow-y: auto;
    }
    .writes-pill {
      border-radius: 12px;
      padding: 2px 10px;
      font-size: 0.9em;
      border: 1px solid currentColor;
      background: none;
      cursor: pointer;
    }
    .writes-pill.on {
      color: var(--success-color, var(--primary-color));
    }
    .writes-pill.off {
      color: var(--secondary-text-color);
    }
    dl.tiles {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(150px, 100%), 1fr));
      gap: 10px;
      margin: 0 0 12px;
    }
    .tile {
      min-width: 0;
      border: 1px solid var(--divider-color);
      border-radius: 8px;
      padding: 8px 12px;
    }
    .tile dt {
      font-size: 0.9em;
    }
    .tile dd {
      margin-top: 2px;
      font-size: 1.3em;
      overflow-wrap: break-word;
    }
    .tile small {
      display: inline-block;
      white-space: nowrap;
      font-size: 0.7em;
      color: var(--secondary-text-color);
    }
    .tile.fault {
      border-color: var(--error-color);
    }
    .tile.fault dd {
      color: var(--error-color);
    }
    button.fact-value {
      padding: 0;
      border: 0;
      background: none;
      text-align: start;
      cursor: pointer;
    }
    button.fact-value:hover {
      text-decoration: underline;
    }
    table.units td.on {
      font-weight: 500;
      color: var(--primary-color);
    }
    table.units td.fault {
      font-weight: 500;
      color: var(--error-color);
    }
    table.units td.on::after {
      content: " \\25cf";
    }
    .fault-banner {
      display: grid;
      gap: 4px;
    }
    .ov-faults {
      padding-left: 1.2em;
    }
    .nav-sep {
      border-top: 1px solid var(--divider-color);
      margin: 10px 0;
    }
    .num {
      font-variant-numeric: tabular-nums;
    }
    td.code abbr {
      text-decoration: underline dotted;
      cursor: help;
    }
    th button.sort {
      background: none;
      border: none;
      padding: 0;
      font: inherit;
      color: inherit;
      cursor: pointer;
      white-space: nowrap;
    }
    th button.sort:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    .snapshot-take {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: end;
      margin: 8px 0 12px;
    }
    .snapshot-take input {
      margin-left: 6px;
    }
    .comparison h3 {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .copy-box {
      border: 1px solid var(--divider-color, #e0e0e0);
      border-radius: 8px;
      padding: 8px 12px;
      margin: 8px 0;
    }
    .copy-preview {
      margin: 8px 0;
    }
    .copy-preview td,
    .copy-preview th {
      padding: 2px 12px 2px 0;
      text-align: left;
    }
    .copy-preview tr.changed td {
      font-weight: 500;
    }
    .logger-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px 16px;
      margin: 8px 0;
    }
    .logger-group {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px;
    }
    .filter-pill:disabled {
      opacity: 0.5;
      cursor: default;
    }
    details.logger-series {
      margin: 4px 0 8px;
    }
    details.logger-series .checks {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 2px 12px;
      margin: 4px 0;
    }
    details.logger-series p {
      margin: 6px 0 0;
    }
    .logger-chart {
      position: relative;
      max-width: 1100px;
      touch-action: pan-y;
    }
    .logger-chart svg {
      width: 100%;
      height: auto;
      display: block;
    }
    .logger-chart text {
      fill: var(--secondary-text-color);
      font-size: 14px;
    }
    .logger-chart text.lane-name {
      font-size: 12px;
    }
    .logger-chart .grid line,
    .logger-chart .time line {
      stroke: var(--divider-color);
      stroke-width: 1;
    }
    .logger-chart rect.frame {
      fill: none;
      stroke: var(--divider-color);
    }
    .logger-chart path.series {
      fill: none;
      stroke-width: 2;
      stroke-linejoin: round;
    }
    .logger-chart .lane line.base {
      stroke: var(--divider-color);
    }
    .logger-chart pattern line {
      stroke: var(--secondary-text-color);
      stroke-width: 1;
      opacity: 0.45;
    }
    .logger-chart line.cursor {
      stroke: var(--primary-text-color);
      stroke-width: 1;
      stroke-dasharray: 3 3;
      pointer-events: none;
    }
    .logger-tip {
      position: absolute;
      top: 8px;
      margin: 0 8px;
      padding: 6px 8px;
      max-width: 320px;
      background: var(--card-background-color, var(--primary-background-color));
      border: 1px solid var(--divider-color);
      border-radius: 6px;
      font-size: 0.85em;
      pointer-events: none;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.2);
    }
    .logger-tip .when {
      font-weight: 500;
      margin-bottom: 2px;
    }
    .logger-tip .swatch,
    .logger-legend .swatch {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 2px;
      margin-inline-end: 6px;
      vertical-align: middle;
    }
    .logger-legend .swatch.gap {
      background: repeating-linear-gradient(45deg, var(--secondary-text-color) 0 1px, transparent 1px 4px);
      opacity: 0.6;
    }
    ul.logger-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 12px;
      list-style: none;
      padding: 0;
      margin: 6px 0;
      font-size: 0.9em;
    }
    .logger-legend button {
      background: none;
      border: none;
      padding: 2px 0;
      cursor: pointer;
    }
    .logger-legend button.off {
      opacity: 0.45;
      text-decoration: line-through;
    }
    section.curve {
      margin: 8px 0 16px;
      max-width: 720px;
    }
    section.curve svg {
      width: 100%;
      height: auto;
      display: block;
    }
    .curve .grid line {
      stroke: var(--divider-color);
      stroke-width: 1;
    }
    .curve text {
      fill: var(--secondary-text-color);
      font-size: 11px;
    }
    .curve .reference line {
      stroke: var(--secondary-text-color);
      stroke-width: 1;
      stroke-dasharray: 1 3;
    }
    .curve path.line {
      fill: none;
      stroke-width: 2;
      stroke-linecap: round;
    }
    .curve path.normal {
      stroke: var(--primary-color);
    }
    .curve path.setback {
      stroke: var(--secondary-text-color);
    }
    .curve path.frost {
      stroke: var(--purple-color, #926bc7);
    }
    .curve path.preview {
      stroke: var(--accent-color, var(--primary-color));
      stroke-width: 2.5;
    }
    .curve path.chart {
      stroke-dasharray: 6 4;
    }
    .curve path.assumed {
      stroke-dasharray: 1 5;
    }
    .curve pattern line {
      stroke: var(--secondary-text-color);
      stroke-width: 1;
      opacity: 0.45;
    }
    .curve circle.now {
      fill: var(--primary-text-color);
      stroke: var(--card-background-color, var(--primary-background-color));
      stroke-width: 2;
    }
    .curve ul.legend {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 16px;
      list-style: none;
      padding: 0;
      margin: 4px 0;
      font-size: 0.9em;
    }
    .curve .swatch {
      display: inline-block;
      width: 22px;
      height: 0;
      border-top: 2px solid;
      vertical-align: middle;
      margin-inline-end: 6px;
    }
    .curve .swatch.normal {
      border-color: var(--primary-color);
    }
    .curve .swatch.setback {
      border-color: var(--secondary-text-color);
    }
    .curve .swatch.frost {
      border-color: var(--purple-color, #926bc7);
    }
    .curve .swatch.preview {
      border-color: var(--accent-color, var(--primary-color));
    }
    .curve .swatch.style {
      border-color: var(--primary-text-color);
    }
    .curve .swatch.chart {
      border-top-style: dashed;
    }
    .curve .swatch.assumed {
      border-top-style: dotted;
    }
    .curve .swatch.hatch {
      width: 16px;
      height: 12px;
      border: none;
      background: repeating-linear-gradient(45deg, transparent 0 3px, var(--secondary-text-color) 3px 4px);
      opacity: 0.6;
    }
    .curve details.unestablished ul {
      margin: 4px 0;
      padding-inline-start: 20px;
    }
    .curve .swatch.dot {
      width: 10px;
      height: 10px;
      border: none;
      border-radius: 50%;
      background: var(--primary-text-color);
    }
    a.spark {
      display: block;
      margin-top: 2px;
      line-height: 0;
    }
    a.spark svg {
      overflow: visible;
    }
    a.spark path {
      fill: none;
      stroke: var(--primary-color, #03a9f4);
      stroke-width: 1.5;
      vector-effect: non-scaling-stroke;
    }
    a.spark:hover path,
    a.spark:focus-visible path {
      stroke-width: 2.5;
    }
    .follow-cell {
      text-align: center;
    }
    .inline-check {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin: 0 0 8px;
      cursor: pointer;
    }
    details.technical {
      margin: 4px 0;
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    form.edit details.technical {
      flex-basis: 100%;
    }
    details summary {
      cursor: pointer;
      color: var(--primary-color);
    }
    details[open] summary {
      margin-bottom: 4px;
    }
    :host {
      display: block;
      min-height: 100vh;
      background: var(--primary-background-color);
      color: var(--primary-text-color);
      font-family: var(--paper-font-body1_-_font-family, inherit);
    }
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 24px;
      padding: 12px 16px;
      background: var(--app-header-background-color, var(--card-background-color));
      color: var(--app-header-text-color, var(--primary-text-color));
      border-bottom: 1px solid var(--divider-color);
    }
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 4; /* over the follow bar, under a dialog */
      display: flex;
      align-items: center;
      gap: 8px;
      box-sizing: border-box;
      height: calc(var(--header-height, 56px) + var(--safe-area-inset-top, 0px));
      padding: var(--safe-area-inset-top, 0px) 12px 0 4px;
      background: var(--app-header-background-color, var(--card-background-color));
      color: var(--app-header-text-color, var(--primary-text-color));
    }
    .toolbar h1 {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .toolbar ~ .follow-bar {
      top: calc(var(--header-height, 56px) + var(--safe-area-inset-top, 0px));
    }
    .menu-button {
      display: inline-flex;
      flex: none;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: none;
      cursor: pointer;
    }
    h1 {
      font-size: 20px;
      font-weight: 400;
      margin: 0;
    }
    h2 {
      font-size: 18px;
      font-weight: 500;
      margin: 0 0 8px;
    }
    h3 {
      font-size: 16px;
      font-weight: 500;
      margin: 16px 0 4px;
    }
    .layout {
      display: grid;
      grid-template-columns: minmax(200px, 260px) 1fr;
      gap: 16px;
      padding: 16px;
    }
    .layout.narrow {
      grid-template-columns: 1fr;
    }
    nav,
    main {
      background: var(--card-background-color);
      border-radius: var(--ha-card-border-radius, 12px);
      border: 1px solid var(--divider-color);
      padding: 12px;
      min-width: 0;
    }
    nav ul {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    button.choose {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      width: 100%;
      min-height: 40px;
      padding: 6px 10px;
      border: 1px solid var(--divider-color);
      border-radius: 6px;
      background: none;
      color: var(--primary-color);
      text-align: start;
      overflow-wrap: anywhere;
      cursor: pointer;
    }
    .layout.narrow #nav-tree {
      margin-top: 8px;
    }
    .layout.narrow #nav-tree button {
      min-height: 40px; /* a finger */
    }
    .chevron {
      flex: none;
      width: 6px;
      height: 6px;
      margin: 0 3px;
      border: solid currentColor;
      border-width: 0 2px 2px 0;
      transform: rotate(-45deg);
    }
    [aria-expanded="true"] > .chevron,
    button.choose > .chevron {
      transform: rotate(45deg);
    }
    button.choose[aria-expanded="true"] > .chevron {
      transform: rotate(-135deg);
    }
    select {
      font: inherit;
      padding: 6px;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 6px;
    }
    .nav-group {
      display: block;
      margin: 14px 0 2px;
      padding: 0 4px;
      color: var(--secondary-text-color);
      font-size: 0.85em;
    }
    button.device {
      display: flex;
      align-items: center;
      gap: 6px;
      width: 100%;
      margin: 4px 0 2px;
      padding: 6px 4px;
      border: 0;
      border-radius: 6px;
      background: none;
      font-weight: 500;
      text-align: start;
      cursor: pointer;
    }
    button.device[aria-disabled="true"] {
      cursor: default;
    }
    .device-name {
      flex: 1;
      min-width: 0;
      overflow-wrap: break-word;
    }
    button {
      font: inherit;
      color: inherit;
    }
    button.menu {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      width: 100%;
      text-align: start;
      border: 0;
      background: none;
      padding: 6px 8px;
      border-radius: 6px;
      cursor: pointer;
    }
    .nav-badge {
      font-size: 0.78em;
      padding: 0 6px;
      border-radius: 10px;
      background: var(--secondary-background-color);
      color: var(--primary-color);
      font-weight: 500;
    }
    .nav-badge.fault {
      flex: none;
      background: none;
      border: 1px solid currentColor;
      color: var(--error-color);
    }
    .device + ul button.menu {
      padding-inline-start: 22px; /* under the name of the device */
    }
    .device + ul button.menu.depth1 {
      padding-inline-start: 38px;
    }
    .device + ul button.menu.depth2 {
      padding-inline-start: 54px;
    }
    button.menu[aria-current="page"] {
      background: var(--secondary-background-color);
      color: var(--primary-color);
      font-weight: 500;
    }
    button:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    button.menu-button:focus-visible {
      outline-color: currentColor; /* the bar may have the primary colour */
      outline-offset: -4px;
    }
    .options {
      margin-inline-start: auto;
      display: inline-flex;
      align-items: baseline;
      gap: 8px;
    }
    a.link {
      border: 1px solid var(--divider-color);
      border-radius: 6px;
      padding: 2px 8px;
      color: var(--primary-color);
      text-decoration: none;
    }
    button.link {
      border: 1px solid var(--divider-color);
      background: none;
      border-radius: 6px;
      padding: 2px 8px;
      cursor: pointer;
      color: var(--primary-color);
    }
    button.ghost {
      border: 0;
      background: none;
      border-radius: 6px;
      padding: 2px 6px;
      cursor: pointer;
      color: var(--primary-color);
    }
    button.ghost:hover:not(:disabled) {
      background: var(--secondary-background-color);
    }
    .nowrap {
      white-space: nowrap;
    }
    .scroll {
      overflow-x: auto;
      container-type: inline-size; /* the tables follow the width they have */
    }
    table {
      border-collapse: collapse;
      width: 100%;
    }
    th,
    td {
      text-align: start;
      vertical-align: top;
      padding: 6px 8px;
      border-bottom: 1px solid var(--divider-color);
    }
    thead th {
      font-weight: 500;
      color: var(--secondary-text-color);
    }
    tbody th {
      font-weight: 400;
      min-width: 12em;
    }
    tbody tr:hover {
      background: var(--secondary-background-color);
    }
    .fold-row td {
      padding: 10px 8px;
    }
    .fold-row div {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px 16px;
    }
    .fold-row .read-bar {
      margin: 0;
    }
    .fold-row button.link {
      background: var(--card-background-color); /* on the grey of the row its text would lose contrast */
    }
    td.value .reason {
      display: inline-block; /* why there is no value: on two lines rather than a wider table */
      min-width: 14ch;
      white-space: normal;
    }
    button.fold {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 4px;
      border: 0;
      background: none;
      font-weight: 500;
      cursor: pointer;
    }
    tr.fold-row,
    tr.fold-row:hover,
    tr.edit-row,
    tr.edit-row:hover {
      background: var(--secondary-background-color);
    }
    .description,
    .secondary {
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    .kept {
      font-style: italic;
    }
    .badge {
      white-space: nowrap;
      border-radius: 10px;
      padding: 1px 8px;
      border: 1px solid currentColor;
    }
    .badge.comfort {
      color: var(--success-color, var(--primary-color));
    }
    .badge.regulation,
    .badge.boiler {
      color: var(--primary-text-color);
      border-color: var(--warning-color, var(--primary-color));
    }
    .message {
      padding: 16px;
    }
    .message.error {
      color: var(--error-color);
    }
    /* the warning colour of the default theme is too light for text: it marks the edge, the text keeps its own */
    .message.warning,
    .follow-bar .warning {
      color: var(--primary-text-color);
      border-left: 4px solid var(--warning-color);
    }
    .follow-bar .warning {
      padding-left: 8px;
    }
    .program.unread {
      border-top: 1px solid var(--divider-color);
      padding: 10px 0;
    }
    .program + .program.unread {
      margin-top: 12px;
    }
    .program.unread + .program.unread {
      margin-top: 0;
    }
    .program.unread p {
      margin: 4px 0 0;
    }
    .program-line,
    .program-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px 12px;
    }
    .program-line .badge {
      font-size: 0.8em;
    }
    .program-line h3 {
      flex: 1 1 200px;
      margin: 0;
    }
    table.week th {
      width: 8em;
    }
    .scale {
      position: relative;
      height: 1.4em;
    }
    .scale span {
      position: absolute;
      transform: translateX(-50%);
      color: var(--secondary-text-color);
      font-size: 0.8em;
    }
    .scale span:first-child {
      transform: none;
    }
    .scale span:last-child {
      transform: translateX(-100%);
    }
    .day {
      position: relative;
      height: 14px;
      background-color: var(--secondary-background-color);
      background-image: linear-gradient(
        to right,
        transparent calc(25% - 0.5px),
        var(--divider-color) 25%,
        transparent calc(25% + 0.5px),
        transparent calc(50% - 0.5px),
        var(--divider-color) 50%,
        transparent calc(50% + 0.5px),
        transparent calc(75% - 0.5px),
        var(--divider-color) 75%,
        transparent calc(75% + 0.5px)
      );
      border-radius: 4px;
    }
    .bar {
      position: absolute;
      top: 0;
      bottom: 0;
      background: var(--primary-color);
      border-radius: 4px;
    }
    .day-text {
      font-size: 0.85em;
      color: var(--secondary-text-color);
      margin-top: 2px;
    }
    dl {
      display: grid;
      grid-template-columns: minmax(0, max-content) minmax(0, 1fr);
      gap: 6px 16px;
    }
    dt {
      color: var(--secondary-text-color);
    }
    dd {
      margin: 0;
      min-width: 0; /* a long entity id wraps inside its column instead of widening the page */
      overflow-wrap: anywhere;
    }
    code {
      overflow-wrap: anywhere;
    }
    dd ul {
      margin: 0;
      padding-inline-start: 16px;
    }
    .error {
      color: var(--error-color);
    }
    button.primary {
      border: 0;
      border-radius: 6px;
      padding: 4px 12px;
      cursor: pointer;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    form.edit {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 8px;
      margin-top: 6px;
    }
    form.edit div {
      flex-basis: 100%;
    }
    input {
      font: inherit;
      padding: 4px 6px;
      color: var(--primary-text-color);
      background: var(--card-background-color);
      border: 1px solid var(--divider-color);
      border-radius: 6px;
    }
    input[type="number"] {
      width: 6em;
    }
    input[aria-invalid="true"] {
      border-color: var(--error-color);
    }
    .day.editable {
      cursor: crosshair;
      height: 22px;
      touch-action: none;
    }
    .day.editable .bar {
      cursor: pointer;
    }
    .day.editable .bar:hover {
      background: var(--error-color);
    }
    .bar.preview {
      opacity: 0.45;
      pointer-events: none;
    }
    .drag-label {
      position: absolute;
      top: -22px;
      transform: translateX(-50%);
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 0.78em;
      white-space: nowrap;
      background: var(--primary-text-color);
      color: var(--card-background-color);
      pointer-events: none;
      z-index: 3;
    }
    .day-edit {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 12px;
      margin-top: 4px;
      align-items: center;
    }
    .day-edit input {
      flex: 1 1 14em;
      min-width: 0;
    }
    tr.changed th {
      font-weight: 500;
      color: var(--primary-color);
    }
    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 8px;
    }
    .backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 10;
    }
    .dialog {
      background: var(--card-background-color);
      color: var(--primary-text-color);
      border-radius: var(--ha-card-border-radius, 12px);
      padding: 16px 20px;
      max-width: 560px;
      width: 100%;
      max-height: 90vh;
      overflow: auto;
    }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
    .bar-tools {
      display: inline-flex;
      flex: none;
      align-items: center;
      gap: 2px;
      margin-inline-start: auto;
    }
    .bar-tools .writes-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      min-height: 28px;
      margin-inline-end: 4px;
      color: inherit; /* on the bar's own colour, which may be the primary one */
    }
    button.icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: none;
      cursor: pointer;
    }
    .bar-tools button:focus-visible {
      outline-color: currentColor;
      outline-offset: -2px;
    }
    .more-actions:not([hidden]) {
      display: flex;
      flex-wrap: wrap;
      flex-basis: 100%;
      gap: 8px;
    }
    .more-actions .options {
      margin: 0;
    }
    @media (max-width: 600px) {
      dl {
        grid-template-columns: 1fr;
      }
    }
    @media (max-width: 640px) {
      .layout {
        gap: 10px;
        padding: 10px;
      }
      tbody th {
        min-width: 0;
      }
      select,
      .logger-controls > * {
        min-width: 0;
        max-width: 100%;
      }
      dl.tiles {
        grid-template-columns: 1fr 1fr;
      }
      table.week,
      table.week thead,
      table.week tbody,
      table.week tr,
      table.week th,
      table.week td {
        display: block;
      }
      table.week .scale {
        margin: 0 8px; /* over the bars of the days */
        padding: 0;
        border: 0;
      }
      table.week th {
        width: auto;
        padding-bottom: 0;
        border: 0;
      }
    }
    /* A line per setting instead of a table that scrolls sideways, by the width the table has and not that of the
     * screen: beside the two menus a tablet or a small window leaves less than a phone on its side. The settings
     * have eight columns, up to 940 px in the longest language; the other tables hold in far less. The roles
     * written on the tables keep them tables for a screen reader. */
    @container (max-width: 1100px) {
      table.settings td.value {
        white-space: normal; /* a long choice, before the table gives way to lines */
      }
    }
    @container (max-width: 940px) {
${SETTINGS_IN_LINES}    }
    @container (max-width: 600px) {
${TABLES_IN_LINES}    }
    /* A browser from before container queries (Safari 16, Chrome 105, Firefox 110): the lines on a phone, by the
     * width of the screen; on a tablet its tables scroll sideways. */
    @supports not (container-type: inline-size) {
      @media (max-width: 640px) {
${SETTINGS_IN_LINES}${TABLES_IN_LINES}      }
    }
`;
