// The elements of the dashboard cards, registered so that Home Assistant finds them.
//
// Home Assistant loads the file of the cards beside its own, without waiting for one or the other, and its own puts
// another element registry in place of the browser's (a polyfill for scoped registries). When the cards come first,
// from the browser's cache for example, the new registry does not know them and the dashboard shows "Custom element
// doesn't exist". So they are registered at once, and again, in the registry then in place, once Home Assistant's own
// root element is there: by then the replacement is done. The browser keeps the first registration, which the new
// registry takes over; nothing happens the second time when nothing was replaced.

export function register(name: string, element: CustomElementConstructor): void {
  const define = (): void => {
    if (!window.customElements.get(name)) window.customElements.define(name, element);
  };
  const ready = window.customElements.whenDefined?.("home-assistant");
  define();
  ready?.then(define).catch(() => undefined);
}
