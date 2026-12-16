// The options of the entry shown: the link of the panel's header, and the entry the panel opens on.
import assert from "node:assert/strict";
import { test } from "node:test";
import { entryFromSearch, entryPageUrl } from "../src/entry.ts";
import { STRINGS, t } from "../src/format.ts";

test("the options link goes to the entry's row on the integration's page", () => {
  assert.equal(entryPageUrl("weishaupt", "01JABC"), "/config/integrations/integration/weishaupt?config_entry=01JABC");
  assert.equal(entryPageUrl("weishaupt", "a b&c"), "/config/integrations/integration/weishaupt?config_entry=a%20b%26c");
});

test("the panel opens on the entry whose gear opened it, if it is loaded", () => {
  const ids = ["first", "second"];
  assert.equal(entryFromSearch("?config_entry=second", ids), "second");
  assert.equal(entryFromSearch("?config_entry=other", ids), undefined);
  assert.equal(entryFromSearch("", ids), undefined);
  assert.equal(entryFromSearch("?config_entry=", ids), undefined);
});

test("the options link and its hint in every language, the hint naming the entry's ⋮ menu", () => {
  for (const language of Object.keys(STRINGS)) {
    assert.ok(t(language, "options").trim(), language);
    assert.match(t(language, "options_hint"), /⋮ → \S/, language);
  }
  // the item of the entry's ⋮ menu as Home Assistant's frontend (20260930.5) names it in each language
  const item: Record<string, string> = { en: "Reconfigure", fr: "Reconfigurer", de: "Neu konfigurieren", nl: "Herconfigureer" };
  for (const [language, name] of Object.entries(item)) assert.ok(t(language, "options_hint").endsWith(`⋮ → ${name}`), language);
});
