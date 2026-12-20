// The languages of the panel and the cards: English, French, German and Dutch, English for anything missing.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  formatNumber, label, LABEL_ONLY_LANGUAGES, languageOf, localeOf, reportHeaders, STRINGS, t, toCsv, WEEKDAYS,
} from "../src/format.ts";
import type { ReportRow } from "../src/format.ts";

const placeholders = (text: string): string[] => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test("every language has the English strings, with the same placeholders", () => {
  assert.deepEqual(Object.keys(STRINGS).sort(), ["de", "en", "fr", "nl"]);
  const keys = Object.keys(STRINGS.en).sort();
  for (const [language, strings] of Object.entries(STRINGS)) {
    assert.deepEqual(Object.keys(strings).sort(), keys, language);
    for (const key of keys) {
      assert.deepEqual(placeholders(strings[key]), placeholders(STRINGS.en[key]), `${language} ${key}`);
      assert.ok(strings[key].trim() !== "", `${language} ${key} is empty`);
    }
  }
  assert.deepEqual(Object.keys(WEEKDAYS).sort(), [...Object.keys(STRINGS), ...LABEL_ONLY_LANGUAGES].sort());
  for (const days of Object.values(WEEKDAYS)) assert.equal(new Set(days).size, 7);
});

test("the language of Home Assistant, English for one the panel has no words in", () => {
  assert.equal(languageOf("de"), "de");
  assert.equal(languageOf("de-CH"), "de");
  assert.equal(languageOf("nl-BE"), "nl");
  assert.equal(languageOf("it"), "it"); // labels only (definitions 4.0.0): the panel's words in English
  assert.equal(languageOf("pl-PL"), "pl");
  assert.equal(languageOf("es"), "en");
  assert.equal(languageOf(undefined), "en");
});

test("a string missing in a language, and a label of the metadata in English and French only, show in English", () => {
  const saved = STRINGS.de.loading;
  delete STRINGS.de.loading;
  try {
    assert.equal(t("de", "loading"), STRINGS.en.loading);
  } finally {
    STRINGS.de.loading = saved;
  }
  assert.notEqual(t("de", "loading"), STRINGS.en.loading);
  // the labels of definitions 3.0.0 (and of 2.x) are in English and French only
  assert.equal(label({ en: "Flow temperature", fr: "Température de départ" }, "de"), "Flow temperature");
  assert.equal(label({ en: "Flow temperature", fr: "Température de départ" }, "nl"), "Flow temperature");
  // a later release with German and Dutch labels: those
  const four = { en: "Flow temperature", fr: "Température de départ", de: "Vorlauftemperatur", nl: "Aanvoertemperatuur" };
  assert.equal(label(four, "de"), "Vorlauftemperatur");
  assert.equal(label(four, "nl"), "Aanvoertemperatuur");
});

test("Polish and Italian: the metadata's labels and day names, the panel's own words in English", () => {
  const six = { en: "Flow temperature", fr: "Température de départ", pl: "Temperatura zasilania", it: "Temperatura di mandata" };
  assert.equal(label(six, languageOf("pl")), "Temperatura zasilania");
  assert.equal(label(six, languageOf("it-IT")), "Temperatura di mandata");
  assert.equal(label({ en: "Flow temperature" }, "pl"), "Flow temperature");
  assert.equal(t("pl", "loading"), STRINGS.en.loading);
  assert.equal(WEEKDAYS.it[0], "Lunedì");
  assert.equal(localeOf("pl"), "pl-PL");
  assert.equal(formatNumber(-2.5, "it"), "−2,5");
});

test("numbers with a decimal comma, dates in the language, CSV separated by semicolons in German and Dutch", () => {
  assert.equal(formatNumber(-2.5, "de"), "−2,5");
  assert.equal(formatNumber(-2.5, "nl"), "−2,5");
  assert.equal(formatNumber(-2.5, "en"), "−2.5");
  assert.equal(localeOf("de"), "de-DE");
  assert.equal(localeOf("nl"), "nl-NL");
  assert.equal(localeOf("xx"), "en-GB");
  const row: ReportRow = {
    key: "em2/RoomNormalTemp/value", raw: "21.5", device: "Heizmodul 2", menu: "Einstellung",
    label: "Raumtemperatur; normal", value: "21.5", unit: "°C", range: "16 … 35 (0,5)", writable: "ja", code: "", scheme: "",
  };
  for (const language of ["de", "nl"]) {
    const [header, line] = toCsv([row], language).split("\r\n");
    assert.equal(header.replace("\ufeff", "").split(";").length, reportHeaders(language).length, language);
    assert.ok(line.startsWith('Heizmodul 2;Einstellung;"Raumtemperatur; normal";21.5;°C;'), language);
  }
  assert.ok(toCsv([row], "en").split("\r\n")[1].startsWith("Heizmodul 2,Einstellung,Raumtemperatur; normal,21.5,°C,"));
});
