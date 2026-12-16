// The config entry of the installation shown, on the integration's page in Home Assistant's settings: there its
// Configure button opens the options (bus load and writes, the telegram log of each ebusd) and its ⋮ → Reconfigure
// the connection (the bridge or the ebusd used). A custom panel cannot open Home Assistant's options dialog itself (the
// frontend opens it only from its own code), so it links to that page, where ?config_entry=<id> scrolls to the entry
// and highlights it.

/** The integration's page in Home Assistant's settings, scrolled to the entry and with the entry highlighted. */
export function entryPageUrl(domain: string, entryId: string): string {
  return `/config/integrations/integration/${encodeURIComponent(domain)}?config_entry=${encodeURIComponent(entryId)}`;
}
