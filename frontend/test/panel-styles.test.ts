// The rules of the panel's stylesheet that keep its text readable; the result was looked at in a browser.
import assert from "node:assert/strict";
import { test } from "node:test";
import { PANEL_CSS } from "../src/panel-styles.ts";

test("no text in the warning colour: about 2:1 on white in Home Assistant's default theme", () => {
  assert.match(PANEL_CSS, /var\(--warning-color/); // still used, for borders
  assert.doesNotMatch(PANEL_CSS, /[{;\s]color:\s*var\(--warning-color/);
});
