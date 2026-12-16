// The link of the panel's header to the entry of the installation shown, where its Configure button opens the options.
import assert from "node:assert/strict";
import { test } from "node:test";
import { entryPageUrl } from "../src/entry.ts";
import { STRINGS, t } from "../src/format.ts";

test("the options link goes to the entry's row on the integration's page", () => {
  assert.equal(entryPageUrl("weishaupt", "01JABC"), "/config/integrations/integration/weishaupt?config_entry=01JABC");
  assert.equal(entryPageUrl("weishaupt", "a b&c"), "/config/integrations/integration/weishaupt?config_entry=a%20b%26c");
});

test("the options link in every language, and no hint that sends to ⋮ → Reconfigure for the options", () => {
  for (const language of Object.keys(STRINGS)) {
    assert.ok(t(language, "options").trim(), language);
    assert.equal((STRINGS as Record<string, Record<string, string>>)[language].options_hint, undefined, language);
  }
});
