// The label/value rows of the overview's boxes, in the panel and on the dashboard card: one rule for both.
//
// Each fact is a row of its own (`<div class="fact">` holding its `<dt>` and `<dd>`) laid out by flexbox with wrap: the
// label takes the line's start, the value its end. When both do not fit on one line (a phase text such as `Libération du
// régulateur (brûleur en service)` in a 220 px box), the value moves to a line of its own under its label and wraps
// there, right-aligned: label and value are never drawn over each other, and no text is cut (the value is the reason
// the box is there, and there is no hover on a phone). A grid with a `max-content` value column gave the value all the
// width and the label none, so the label ran under the value.

/** The CSS of a `<dl class="facts">`, as text, for `unsafeCSS` in the components (no `lit` here, for the tests). Every
 * property a host's own `dl`/`dt`/`dd` rules set is set here again: the panel has such rules for its other lists. */
export const FACT_LIST_CSS = `
  dl.facts {
    display: grid;
    grid-template-columns: minmax(0, 1fr); /* one row per fact, whatever a host's own dl rule says */
    gap: 2px;
    margin: 0;
  }
  dl.facts .fact {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 12px;
  }
  dl.facts dt {
    flex: 1 1 8em;
    min-width: min-content;
    color: var(--secondary-text-color);
    overflow-wrap: break-word;
  }
  dl.facts dd {
    flex: 0 1 auto;
    min-width: 0;
    margin: 0 0 0 auto;
    text-align: right;
    overflow-wrap: break-word;
  }
  dl.facts dd button {
    max-width: 100%;
    text-align: inherit;
    white-space: normal;
    overflow-wrap: inherit;
  }
`;
