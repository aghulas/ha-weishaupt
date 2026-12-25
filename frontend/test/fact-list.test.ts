// The label/value rows of the overview's boxes (panel and dashboard card): a long value never runs over its label.
// There is no layout engine here: these tests hold the rules that give that layout, which was checked in a browser
// with the longest values of the definitions in the four languages, from 190 px wide boxes up.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { FACT_LIST_CSS } from "../src/fact-list.ts";

/** The declarations of each rule of a flat stylesheet: selector -> property -> value. */
function rules(css: string): Map<string, Map<string, string>> {
  const found = new Map<string, Map<string, string>>();
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, selector, body] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const declarations = new Map<string, string>();
    for (const part of body.split(";")) {
      const at = part.indexOf(":");
      if (at > 0) declarations.set(part.slice(0, at).trim(), part.slice(at + 1).trim());
    }
    found.set(selector.trim().replace(/\s+/g, " "), declarations);
  }
  return found;
}

const css = rules(FACT_LIST_CSS);
const rule = (selector: string): Map<string, string> => {
  const found = css.get(selector);
  assert.ok(found, `no rule for ${selector}`);
  return found;
};

test("one row per fact: the list is a single column whatever the host's own dl rule", () => {
  const list = rule("dl.facts");
  assert.equal(list.get("display"), "grid");
  assert.equal(list.get("grid-template-columns"), "minmax(0, 1fr)");
  assert.ok(!FACT_LIST_CSS.includes("max-content"), "a max-content column takes the label's width for a long value");
});

test("a row wraps: a value that does not fit beside its label goes to a line of its own", () => {
  const row = rule("dl.facts .fact");
  assert.equal(row.get("display"), "flex");
  assert.equal(row.get("flex-wrap"), "wrap");
});

test("the label keeps a width of its own, never below its longest word", () => {
  const label = rule("dl.facts dt");
  assert.match(label.get("flex") ?? "", /^1 1 \d+(\.\d+)?em$/); // grows into the line, a basis in em for the wrap
  assert.equal(label.get("min-width"), "min-content");
  assert.equal(label.get("overflow-wrap"), "break-word"); // not `anywhere`, which would make the min-content one letter
});

test("the value shrinks into its line and wraps there, at the end of the line, without cutting text", () => {
  const value = rule("dl.facts dd");
  assert.equal(value.get("min-width"), "0");
  assert.equal(value.get("margin"), "0 0 0 auto");
  assert.equal(value.get("text-align"), "right");
  assert.equal(value.get("overflow-wrap"), "break-word");
  const button = rule("dl.facts dd button");
  assert.equal(button.get("white-space"), "normal");
  assert.equal(button.get("max-width"), "100%");
  for (const declarations of css.values()) {
    assert.ok(!declarations.has("text-overflow") && declarations.get("white-space") !== "nowrap", "no value is cut");
  }
});

for (const file of ["weishaupt-panel.ts", "installation-card.ts"]) {
  test(`${file}: its overview boxes use these rows, label and value in separate boxes of one row`, () => {
    const source = readFileSync(new URL(`../src/${file}`, import.meta.url), "utf8");
    assert.match(source, /static styles = \[unsafeCSS\(FACT_LIST_CSS\), css`/);
    assert.match(source, /<dl class="facts">/);
    // each fact: a row holding its label then its value
    assert.match(source, /html`<div class="fact">\s*<dt>\$\{factName\(this\.hass, fact\)\}<\/dt>\s*<dd><button class="\w+" @click=\$\{\(\) => this\._open\(fact\.entity_id\)\}>\$\{(?:this\._glance\?\.last\.get\(fact\.entity_id\) \?\? )?stateText\(this\.hass, fact\.state\)\}<\/button><\/dd>\s*<\/div>`/);
    // the boxes themselves never wider than the page on a phone
    assert.match(source, /repeat\(auto-fill, minmax\(min\(\d+px, 100%\), 1fr\)\)/);
  });
}
