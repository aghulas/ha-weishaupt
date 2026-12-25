// The devices of the panel's menu that are folded, and their groups. No Lit and no DOM here, so that `node --test`
// runs it.

import { boilerNumber } from "./installation.ts";

/** Up to this many devices every one is unfolded, as nothing is gained by folding them; beyond, all are folded but
 * the one of the page shown, and they are listed in groups. */
export const UNFOLDED_UP_TO = 6;

export type NavGroup = "boilers" | "circuits" | "installation";
const GROUPS: NavGroup[] = ["boilers", "circuits", "installation"];

/** Whether an installation is large enough for a menu that starts folded, in groups. */
export function startsFolded(devices: number): boolean {
  return devices > UNFOLDED_UP_TO;
}

/** The group of a device, by its id in the definitions (`boiler3`, `oil-boiler`, `module2`, `room1`). */
export function groupOf(id: string): NavGroup {
  if (/boiler/.test(id)) return "boilers";
  return /^(module|room)\d+$/.test(id) ? "circuits" : "installation";
}

/** The devices as the menu lists them: as the tree gives them in a small installation (one group without a name),
 * else by group, numbers in their order. */
export function navGroups<T extends { id: string }>(devices: T[]): { group: NavGroup | null; devices: T[] }[] {
  if (!startsFolded(devices.length)) return [{ group: null, devices }];
  // the boilers by their place in the cascade, whatever their automat (`boiler1`, `oil-boiler-2`, `boiler3`)
  const byNumber = (a: T, b: T): number => (boilerNumber(a.id) ?? 0) - (boilerNumber(b.id) ?? 0)
    || a.id.localeCompare(b.id, "en", { numeric: true });
  return GROUPS.map((group) => {
    const own = devices.filter((d) => groupOf(d.id) === group);
    return { group, devices: group === "installation" ? own : own.sort(byNumber) };
  }).filter((g) => g.devices.length);
}

/** Whether a device is unfolded: always the one of the page shown, else as chosen, else by the size. */
export function isOpen(folds: Record<string, boolean>, id: string, current: string | undefined, devices: number): boolean {
  return id === current || (folds[id] ?? !startsFolded(devices));
}

const storageKey = (entryId: string): string => `weishaupt-nav:${entryId}`;

/** The devices folded (false) or unfolded (true) by hand, kept in this browser for an installation. */
export function loadFolds(storage: Pick<Storage, "getItem"> | undefined, entryId: string): Record<string, boolean> {
  try {
    const data: unknown = JSON.parse(storage?.getItem(storageKey(entryId)) ?? "null");
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    return Object.fromEntries(Object.entries(data).filter(([, open]) => typeof open === "boolean"));
  } catch {
    return {};
  }
}

/** Keep the choice made by hand on one device. */
export function saveFold(
  storage: Pick<Storage, "getItem" | "setItem"> | undefined, entryId: string, id: string, open: boolean,
): void {
  try {
    storage?.setItem(storageKey(entryId), JSON.stringify({ ...loadFolds(storage, entryId), [id]: open }));
  } catch {
    // private mode or full storage: the choice lasts as long as the panel
  }
}
