// When the panel draws the button of Home Assistant's menu. No Lit and no DOM here, so that `node --test` runs it.

import type { Hass } from "./types.ts";

/** Home Assistant gives a custom panel no header: without a button of its own, nothing leads back to the menu once
 * the sidebar is folded (a narrow screen) or always hidden. Same rule as Home Assistant's own panels: none in kiosk
 * mode, nor in an app that brings its own sidebar. */
export function showMenuButton(
  hass: Pick<Hass, "dockedSidebar" | "kioskMode" | "auth"> | undefined,
  narrow: boolean | undefined,
): boolean {
  if (!hass || hass.kioskMode || hass.auth?.external?.config?.hasSidebar) return false;
  return narrow === true || hass.dockedSidebar === "always_hidden";
}
