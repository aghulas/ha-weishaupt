// The rules of the panel's stylesheet that keep its text readable; the result was looked at in a browser.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PANEL_CSS } from "../src/panel-styles.ts";

test("no text in the warning colour: about 2:1 on white in Home Assistant's default theme", () => {
  assert.match(PANEL_CSS, /var\(--warning-color/); // still used, for borders
  assert.doesNotMatch(PANEL_CSS, /[{;\s]color:\s*var\(--warning-color/);
});

test("a folded line: its button on the ground of the card; a missing value: its reason may take two lines", () => {
  assert.match(PANEL_CSS, /\.fold-row button\.link \{\s*background: var\(--card-background-color\)/);
  assert.match(PANEL_CSS, /td\.value \.reason \{[^}]*white-space: normal/);
});

test("the settings are laid out by the width their table has, not by that of the screen", () => {
  assert.match(PANEL_CSS, /\.scroll \{[^}]*container-type: inline-size/);
  const media = PANEL_CSS.slice(PANEL_CSS.indexOf("@media (max-width: 640px)"), PANEL_CSS.indexOf("@container"));
  assert.doesNotMatch(media, /table\.(settings|stack|units)/);
  assert.match(media, /table\.week/); // the week is in no .scroll: the screen decides
});

test("a table in lines hides its header: every kind of table then names its values itself", () => {
  const lines = PANEL_CSS.slice(PANEL_CSS.indexOf("@container (max-width: 940px)"), PANEL_CSS.indexOf("@supports not (container-type"));
  for (const table of ["settings", "stack", "units"]) {
    assert.match(lines, new RegExp(`table\\.${table} thead`), table);
    assert.match(lines, new RegExp(`table\\.${table} td\\[data-label\\]::before[^{]*\\{\\s*content: attr\\(data-label\\)`), table);
  }
});

test("a browser without container queries keeps the lines on a phone", () => {
  const old = PANEL_CSS.slice(PANEL_CSS.indexOf("@supports not (container-type: inline-size)"));
  assert.match(old, /@media \(max-width: 640px\)/);
  for (const table of ["settings", "stack", "units"]) assert.match(old, new RegExp(`table\\.${table} thead`), table);
});
