// The button of Home Assistant's menu: shown when nothing else leads to the sidebar.
import assert from "node:assert/strict";
import { test } from "node:test";
import { showMenuButton } from "../src/menu-button.ts";

test("the menu button is shown when the sidebar is folded or always hidden", () => {
  assert.equal(showMenuButton({ dockedSidebar: "docked" }, true), true);
  assert.equal(showMenuButton({}, true), true);
  assert.equal(showMenuButton({ dockedSidebar: "always_hidden" }, false), true);
  assert.equal(showMenuButton({ dockedSidebar: "docked" }, false), false);
  assert.equal(showMenuButton({ dockedSidebar: "auto" }, false), false);
  assert.equal(showMenuButton({}, undefined), false);
});

test("no menu button in kiosk mode, in an app with its own sidebar, or before Home Assistant is known", () => {
  assert.equal(showMenuButton({ kioskMode: true, dockedSidebar: "always_hidden" }, true), false);
  assert.equal(showMenuButton({ auth: { external: { config: { hasSidebar: true } } } }, true), false);
  assert.equal(showMenuButton({ auth: { external: { config: { hasSidebar: false } } } }, true), true);
  assert.equal(showMenuButton(undefined, true), false);
});
