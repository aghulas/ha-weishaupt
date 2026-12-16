// The config entry of the installation shown: which one the panel opens on, and where its options are.
//
// The entry's gear (Configure) opens this panel, at /weishaupt?config_entry=<id>, because the panel is registered
// with config_panel_domain. The options are then under the entry's ⋮ → Reconfigure on the integration's page:
// Home Assistant's frontend opens the options dialog only from its own code, which a custom panel cannot import, so
// the panel links to that page, where ?config_entry=<id> scrolls to the entry and highlights it.

/** The integration's page in Home Assistant's settings, scrolled to the entry and with the entry highlighted. */
export function entryPageUrl(domain: string, entryId: string): string {
  return `/config/integrations/integration/${encodeURIComponent(domain)}?config_entry=${encodeURIComponent(entryId)}`;
}

/** The entry named by ?config_entry= in the panel's URL (the entry's gear), if it is one of the installations. */
export function entryFromSearch(search: string, entryIds: string[]): string | undefined {
  const wanted = new URLSearchParams(search).get("config_entry");
  return wanted && entryIds.includes(wanted) ? wanted : undefined;
}
