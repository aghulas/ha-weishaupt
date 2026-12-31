// The styles of the page Checks and of its part Before and after.

import { css } from "lit";

export const checkStyles = css`
  :host { display: block; max-width: 760px; }
  h2 { font-size: 20px; font-weight: 500; margin: 0 0 8px; }
  h3 { font-size: 16px; font-weight: 500; margin: 24px 0 8px; }
  label { display: block; margin: 12px 0; }
  label.tick { display: flex; gap: 8px; align-items: center; }
  select, input[type="text"] { display: block; box-sizing: border-box; width: 100%; margin-top: 4px; padding: 10px; font: inherit;
    color: var(--primary-text-color); background: var(--card-background-color); border: 1px solid var(--divider-color); border-radius: 4px; }
  form { display: flex; flex-wrap: wrap; gap: 8px; align-items: end; }
  form label { flex: 1 1 200px; margin: 0; }
  form .wide { flex: 1 0 100%; margin: 0; }
  section { margin: 16px 0; }
  details.free, details.earlier { margin: 24px 0; }
  summary { cursor: pointer; min-height: 32px; }
  form span { padding-bottom: 10px; }
  button, a.primary { min-height: 40px; padding: 8px 14px; font: inherit; cursor: pointer; border-radius: 4px; box-sizing: border-box;
    border: 1px solid var(--divider-color); background: none; color: var(--primary-text-color); text-decoration: none; display: inline-block; }
  button.primary, a.primary { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color, #fff); }
  button:disabled { opacity: 0.5; cursor: default; }
  button.link { border: 0; padding: 4px 0; min-height: 0; color: var(--primary-color); }
  .actions { display: flex; flex-wrap: wrap; gap: 8px; }
  .where { padding: 8px 12px; border-left: 3px solid var(--primary-color); }
  .secondary { color: var(--secondary-text-color); }
  .error, .different { color: var(--error-color); }
  .same { color: var(--success-color, #2e7d32); }
  .verdict { font-weight: 500; }
  ul { list-style: none; margin: 0; padding: 0; }
  li { padding: 10px 0; border-bottom: 1px solid var(--divider-color); }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; }
`;
