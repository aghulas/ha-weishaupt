// The installation at a glance: boilers, system, hot water, circuits, room units and the faults pending, built only
// from the states of the integration's entities and their registry display entries (`translation_key`,
// `device_id`). Nothing is asked from the bus and no command of the panel is called, so that the dashboard card can
// use it for every user (the panel's WebSocket commands are for administrators). No Lit and no DOM here.

import { formatValue, NOT_AVAILABLE, noneSent, readingOf, t } from "./format.ts";
import type { Hass, HassEntityState, Reading, RegistryEntry, Row } from "./types.ts";

export type UnitKind = "boiler" | "oil_boiler" | "system" | "hot_water" | "circuit" | "room";
export const UNIT_KINDS: UnitKind[] = ["boiler", "oil_boiler", "system", "hot_water", "circuit", "room"];

export interface Fact {
  slot: string; // what the value is, the same whichever message gives it (`supply`, `phase`…)
  entity_id: string;
  state: HassEntityState;
}

export interface Unit {
  kind: UnitKind;
  id: string; // `boiler1`, the device id for a circuit or a room unit, the kind otherwise
  n: string | null; // the number of a boiler under a system manager
  device_id: string | null;
  facts: Fact[];
}

export interface Fault {
  entity_id: string;
  device_id: string | null;
  device: string | null; // the device of the panel whose fault tables say more (`manager`, `boiler2`, `oil-boiler`)
  code: string | null; // `F36`, the bare number of a list the definitions do not have, null for a fault bit
  text: string | null; // the label of the code list of the definitions (`F36 – …`), as the sensor gives it
}

export interface Overview {
  units: Unit[];
  faults: Fault[];
  faults_known: boolean; // a value that tells a fault is read: without one, no fault found is not "no fault"
  last_faults?: Fault[]; // while the bridge or ebusd does not answer: those of the last values, not said to be current
}

interface Rule {
  kind: UnitKind;
  slot: string;
  key: RegExp; // the translation key; group 1, if any, is the number of the boiler
  per: "device" | "number" | "place" | "one"; // `place`: the number of the device in the cascade
  fitted?: boolean; // a sensor many installations do not have: left out while unknown
}

// In order of preference within a slot: the message of definitions 3.0.0 first (`ka/Status`, `ob/Status`), then
// the dedicated message, then the status broadcast as definitions 2.x decode it (`broadcast/KaStatus`).
const RULES: Rule[] = [
  { kind: "boiler", slot: "phase", key: /^manager_boiler(\d+)status_operatingphase$/, per: "number" },
  { kind: "boiler", slot: "flame", key: /^manager_boiler(\d+)status_flame$/, per: "number" },
  { kind: "boiler", slot: "load", key: /^manager_boiler(\d+)power_currentload$/, per: "number" },
  { kind: "boiler", slot: "load", key: /^manager_boiler(\d+)status_load$/, per: "number" },
  { kind: "boiler", slot: "supply", key: /^manager_boiler(\d+)status_supplytemp$/, per: "number" },
  // the boiler's own values, where no manager reports it: alone, or the fifth of a cascade
  { kind: "boiler", slot: "load", key: /^boiler_operation_load$/, per: "place" },
  { kind: "boiler", slot: "supply", key: /^boiler_supplytemp$/, per: "place" },
  // a single gas boiler of the WTC-A series (definitions 3.1.0): its own status, on its device
  { kind: "boiler", slot: "phase", key: /^gas_boiler_a_status_operatingphase$/, per: "device" },
  { kind: "boiler", slot: "flame", key: /^gas_boiler_a_status_flame$/, per: "device" },
  { kind: "boiler", slot: "load", key: /^gas_boiler_a_status_load$/, per: "device" },
  { kind: "boiler", slot: "supply", key: /^gas_boiler_a_status_supplytemp$/, per: "device" },
  { kind: "oil_boiler", slot: "phase", key: /^oil_boiler_status_operatingphase$/, per: "one" },
  { kind: "oil_boiler", slot: "phase", key: /^oil_boiler_operatingphaseregister$/, per: "one" },
  { kind: "oil_boiler", slot: "flame", key: /^oil_boiler_status_flame$/, per: "one" },
  { kind: "oil_boiler", slot: "flame", key: /^oil_boiler_flamesignal$/, per: "one" },
  { kind: "oil_boiler", slot: "load", key: /^oil_boiler_load$/, per: "one" },
  { kind: "oil_boiler", slot: "load", key: /^oil_boiler_status_load$/, per: "one" },
  { kind: "oil_boiler", slot: "supply", key: /^oil_boiler_supplytemp$/, per: "one" },
  { kind: "oil_boiler", slot: "supply", key: /^oil_boiler_status_supplytemp$/, per: "one" },
  { kind: "system", slot: "outside", key: /^manager_outsidetemp$/, per: "one" },
  { kind: "system", slot: "outside", key: /^manager_status_outsidetemp$/, per: "one" },
  { kind: "system", slot: "outside", key: /^system_kastatus_outsidetemp$/, per: "one" },
  { kind: "system", slot: "outside", key: /^gas_boiler_a_status_outsidetemp$/, per: "one" },
  { kind: "system", slot: "outside", key: /^oil_boiler_outsidetemp$/, per: "one", fitted: true },
  { kind: "system", slot: "outside", key: /^oil_boiler_status_outsidetemp$/, per: "one", fitted: true },
  { kind: "system", slot: "phase", key: /^manager_status_operatingphase$/, per: "one" },
  { kind: "system", slot: "phase", key: /^system_kastatus_operatingphase$/, per: "one" },
  { kind: "system", slot: "demand", key: /^manager_status_boilerdemand$/, per: "one" },
  { kind: "system", slot: "demand", key: /^system_kastatus_flame$/, per: "one" },
  { kind: "system", slot: "load", key: /^manager_status_load$/, per: "one" },
  { kind: "system", slot: "load", key: /^system_kastatus_load$/, per: "one" },
  { kind: "system", slot: "supply", key: /^manager_decoupletemp$/, per: "one" },
  { kind: "system", slot: "supply", key: /^manager_status_decoupletemp$/, per: "one" },
  { kind: "system", slot: "supply", key: /^system_kastatus_supplytemp$/, per: "one" },
  { kind: "hot_water", slot: "dhw", key: /^manager_dhwtemp$/, per: "one" },
  { kind: "hot_water", slot: "dhw", key: /^manager_status_dhwtemp$/, per: "one" },
  { kind: "hot_water", slot: "dhw", key: /^system_kastatus_dhwtemp$/, per: "one" },
  { kind: "hot_water", slot: "dhw", key: /^oil_boiler_dhwtemp$/, per: "one" },
  { kind: "hot_water", slot: "dhw", key: /^gas_boiler_a_status_dhwtemp$/, per: "one" },
  { kind: "hot_water", slot: "dhw_set", key: /^manager_dhwsetvalue$/, per: "one" },
  { kind: "circuit", slot: "supply", key: /^module_supplyhctemp$/, per: "device" },
  { kind: "circuit", slot: "supply_set", key: /^module_supplyhcsettemp$/, per: "device" },
  { kind: "circuit", slot: "pump", key: /^module_mixerpump$/, per: "device" },
  { kind: "room", slot: "room", key: /^room_roomtemp$/, per: "device" },
  { kind: "room", slot: "supply_set", key: /^room_supplyhcsettemp$/, per: "device" },
];

const OFF = new Set(["unknown", "unavailable", ""]);

/** The number of a boiler in a cascade, from its id in the definitions: `boiler2`, `oil-boiler-2` and `gas-boiler-a-2`
 * are three automats of one place, `gas-boiler-a-early` a WTC-A of software 02.16; an automat without a number is the first boiler. Null for any other device. */
export function boilerNumber(id: string | null | undefined): number | null {
  const match = /^(?:boiler(\d+)|(?:oil-boiler|gas-boiler-a(?:-early)?)(?:-(\d+))?)$/.exec(id ?? "");
  return match ? Number(match[1] ?? match[2] ?? 1) : null;
}

/** The id in the definitions of the device of an entity, from its identifier (`<entry>_oil-boiler-2`). */
export function definedDevice(hass: Hass, deviceId: string | null | undefined): string | null {
  const found = deviceId ? hass.devices?.[deviceId]?.identifiers?.find(([domain]) => domain === "weishaupt") : undefined;
  return found ? found[1].slice(found[1].indexOf("_") + 1) : null;
}

/** The installation (config entry) of a device, from its identifier: `<entry>` for the connection, `<entry>_boiler1`. */
function entryOf(hass: Hass, deviceId: string | null | undefined): string | null {
  const found = deviceId ? hass.devices?.[deviceId]?.identifiers?.find(([domain]) => domain === "weishaupt") : undefined;
  return found ? found[1].split("_")[0] : null;
}

/** The installations this Home Assistant has, as the device registry shows them to every user: the entry and the name
 * of its connection. Without the entry's title, which only administrators may ask. */
export function installationsOf(hass: Hass): { entry_id: string; name: string }[] {
  const found = new Map<string, string>();
  for (const [id, device] of Object.entries(hass.devices ?? {})) {
    const entry = entryOf(hass, id);
    if (!entry) continue;
    const own = device.identifiers?.some(([domain, value]) => domain === "weishaupt" && value === entry);
    if (own || !found.has(entry)) found.set(entry, own ? device.name_by_user ?? device.name ?? entry : entry);
  }
  return [...found].map(([entry_id, name]) => ({ entry_id, name }))
    .sort((a, b) => a.name.localeCompare(b.name) || a.entry_id.localeCompare(b.entry_id));
}

/** The entities of one installation. */
export function entitiesOf(hass: Hass, entryId: string): Set<string> {
  return new Set(Object.values(hass.entities ?? {})
    .filter((e) => e.platform === "weishaupt" && entryOf(hass, e.device_id) === entryId).map((e) => e.entity_id));
}

/** The entities of the integration: registry display entries of the platform, enabled (a state exists). */
function entities(hass: Hass, only?: Set<string>): [RegistryEntry, HassEntityState][] {
  return Object.values(hass.entities ?? {})
    .filter((e) => e.platform === "weishaupt" && e.translation_key && hass.states[e.entity_id])
    .filter((e) => !only || only.has(e.entity_id))
    .sort((a, b) => a.entity_id.localeCompare(b.entity_id))
    .map((e) => [e, hass.states[e.entity_id]]);
}

/** The states with, for each entity unavailable while the bridge or ebusd does not answer, the last value the panel
 * received of it, as its row shows it (`last` keeps that text by entity). An entity nothing was received of, or whose
 * value is none ("not available", no sensor), stays as it is. Nothing here changes Home Assistant's own state. */
export function withLastValues(hass: Hass, rows: Row[], readings: Record<string, Reading | null>, language: string):
  { hass: Hass; last: Map<string, string> } {
  const last = new Map<string, string>();
  const states = { ...hass.states };
  for (const row of rows) {
    const reading = readingOf(row, readings);
    const raw = reading?.values[row.index];
    if (raw === undefined || raw === "" || raw === NOT_AVAILABLE || noneSent(row, raw)) continue;
    for (const id of new Set([row.entity_id, row.follow?.entity_id])) {
      if (!id || states[id]?.state !== "unavailable") continue;
      const fault = reading!.fault?.index === row.index ? { fault_code: reading!.fault.code, fault: reading!.fault.text } : {};
      states[id] = { state: raw, attributes: { ...states[id].attributes, ...fault } };
      last.set(id, formatValue(row, reading, language)!);
    }
  }
  return { hass: { ...hass, states }, last };
}

/** The overview of the installations in this Home Assistant (the card's), or of one: its entities (`only`, the
 * panel's). */
export function overview(hass: Hass, only?: Set<string>): Overview {
  const units = new Map<string, Unit>();
  const ranks = new Map<string, number>(); // unit|slot -> rank of the rule that filled it
  const found = entities(hass, only);
  for (const [entry, state] of found) {
    RULES.forEach((rule, rank) => {
      const match = rule.key.exec(entry.translation_key!);
      if (!match || rule.fitted && state.state === "unknown") return;
      // an oil boiler or a WTC-A at a further place of a cascade is that boiler, whose status the manager gives too
      const place = rule.kind === "oil_boiler" || rule.kind === "boiler" && rule.per !== "number"
        ? boilerNumber(definedDevice(hass, entry.device_id)) : null;
      if (rule.per === "place" && place === null) return;
      const n = rule.per === "number" ? match[1]
        : place !== null && (place > 1 || rule.per === "place") ? String(place) : null;
      const id = n !== null ? `boiler${n}` : rule.per === "device" ? entry.device_id ?? entry.entity_id : rule.kind;
      const unit = units.get(id)
        ?? { kind: n !== null ? "boiler" : rule.kind, id, n, device_id: n !== null ? null : entry.device_id ?? null, facts: [] };
      units.set(id, unit);
      const slot = `${id}|${rule.slot}`;
      const before = ranks.get(slot);
      // the preferred message wins, unless it has no value and the other one has
      const held = unit.facts.find((f) => f.slot === rule.slot);
      const valued = !OFF.has(state.state);
      const heldValued = held !== undefined && !OFF.has(held.state.state);
      const better = before === undefined || (rank < before ? valued || !heldValued : valued && !heldValued);
      if (!better) return;
      ranks.set(slot, rank);
      unit.facts = [...unit.facts.filter((f) => f.slot !== rule.slot), { slot: rule.slot, entity_id: entry.entity_id, state }];
    });
  }
  const slotOrder = (unit: Unit, slot: string): number => RULES.findIndex((r) => r.kind === unit.kind && r.slot === slot);
  // a circuit or a room unit has a random device id: its name says its place, `Heating module 2` before `10`
  const name = (unit: Unit): string => {
    const device = unit.n === null && unit.device_id ? hass.devices?.[unit.device_id] : undefined;
    return device?.name_by_user ?? device?.name ?? "";
  };
  const natural = (a: string, b: string): number => a.localeCompare(b, undefined, { numeric: true });
  const ordered = [...units.values()]
    .map((unit) => ({ ...unit, facts: [...unit.facts].sort((a, b) => slotOrder(unit, a.slot) - slotOrder(unit, b.slot)) }))
    .sort((a, b) => UNIT_KINDS.indexOf(a.kind) - UNIT_KINDS.indexOf(b.kind)
      || natural(name(a), name(b)) || natural(a.id, b.id));
  const pending = faults(found, hass);
  return { units: ordered, faults: pending,
    faults_known: pending.length > 0 || found.some(([e, s]) => tellsFault(e) && !OFF.has(s.state)) };
}

// the values that are a fault code, and the device of the panel each is about (a room unit: the one of its row)
const FAULT_CODES: Record<string, string | null> = {
  manager_errorstatus: "manager", oil_boiler_errorstatus: "oil-boiler", room_errorstatus: null,
};
const FAULT_KEY = /^(manager_errorstatus|oil_boiler_errorstatus|room_errorstatus|manager_boiler\d+status_error|manager_status_error|system_kastatus_error)$/;

// a boiler puts the number of a fault in place of its operating phase: the state is unknown then, and the attributes
// `fault_code` and `fault` are there while the boiler says it is one. The phase of the manager and of the status
// broadcast repeats that of a boiler.
const PHASE_KEY = /^(?:manager_boiler(\d+)|manager|system_ka|gas_boiler_a|oil_boiler)_?status_operatingphase$/;

/** Whether an entity tells a fault and its absence, as `faults` reads them. A phase tells a fault only. */
function tellsFault(entry: RegistryEntry): boolean {
  return FAULT_KEY.test(entry.translation_key!);
}

/** The faults pending: a fault code other than 0, a fault number sent as the operating phase, a fault bit on; one
 * fault told by several of them is there once. */
export function faults(found: [RegistryEntry, HassEntityState][], hass?: Hass): Fault[] {
  // `about`: what the fault is of, a boiler by its place; null for a room unit, which has its code only
  const out: { fault: Fault; about: string | number | null; from: "code" | "phase" | "bit"; echo: boolean }[] = [];
  for (const [entry, state] of found) {
    const key = entry.translation_key!;
    const base = { entity_id: entry.entity_id, device_id: entry.device_id ?? null };
    const text = (state.attributes.fault as string | undefined) ?? null;
    if (key in FAULT_CODES) {
      if (OFF.has(state.state) || Number(state.state) === 0) continue;
      const code = (state.attributes.fault_code as string | undefined) ?? state.state;
      // several oil boilers in a cascade: the one of the entity
      const own = key === "oil_boiler_errorstatus" && hass ? definedDevice(hass, entry.device_id) : null;
      const device = own ?? FAULT_CODES[key];
      out.push({ fault: { ...base, device, code, text }, about: boilerNumber(device) ?? device, from: "code", echo: false });
      continue;
    }
    const phase = PHASE_KEY.exec(key);
    if (phase) {
      const code = state.attributes.fault_code as string | undefined;
      if (!code) continue;
      const echo = key === "manager_status_operatingphase" || key === "system_kastatus_operatingphase";
      const device = phase[1] ? `boiler${phase[1]}` : key === "manager_status_operatingphase" ? "manager"
        : echo ? null : (hass ? definedDevice(hass, entry.device_id) : null)
          ?? (key.startsWith("oil") ? "oil-boiler" : "gas-boiler-a");
      out.push({ fault: { ...base, device, code, text }, about: boilerNumber(device) ?? device ?? "broadcast", from: "phase", echo });
      continue;
    }
    const bit = /^manager_boiler(\d+)status_error$/.exec(key);
    if (bit && state.state === "on") {
      out.push({ fault: { ...base, device: `boiler${bit[1]}`, code: null, text: null }, about: Number(bit[1]), from: "bit", echo: false });
    } else if ((key === "manager_status_error" || key === "system_kastatus_error") && state.state === "on") {
      const device = key === "manager_status_error" ? "manager" : null;
      out.push({ fault: { ...base, device, code: null, text: null }, about: device ?? "broadcast", from: "bit", echo: true });
    }
  }
  // a fault code and the bit of the same device say one thing: the code, which says more
  const coded = new Set(out.filter((f) => f.from !== "bit" && f.about !== null).map((f) => f.about));
  const number = (f: Fault): string | undefined => /\d+/.exec(f.code ?? "")?.[0];
  // the manager and the room units give the number of a boiler's fault too: the line of the boiler, which says which
  const boilers = new Set(out.filter((f) => typeof f.about === "number").map((f) => number(f.fault)).filter(Boolean));
  const repeated = (f: (typeof out)[number]): boolean => typeof f.about !== "number" && boilers.has(number(f.fault));
  return out.filter((f) => f.from === "code" ? !repeated(f) : (f.from === "bit" ? !coded.has(f.about)
    // the same number told by the device's own code, or by a boiler whose phase this one repeats
    : !out.some((o) => o !== f && number(o.fault) === number(f.fault)
      && (o.from === "code" ? f.echo || o.about === f.about : o.from === "phase" && f.echo && !o.echo))))
    .map((f) => f.fault);
}

/** The fault of a boiler of the overview, by its place in the cascade; the one with a code first. */
export function faultOf(unit: Unit, pending: Fault[]): Fault | undefined {
  const own = pending.filter((f) => boilerNumber(f.device) === Number(unit.n ?? 1));
  return own.find((f) => f.code !== null) ?? own[0];
}

/** A state as shown: Home Assistant's own formatting when it offers it, else the state and its unit. */
export function stateText(hass: Hass, state: HassEntityState | undefined): string {
  if (!state || OFF.has(state.state)) return "—";
  const formatted = hass.formatEntityState?.(state);
  if (formatted) return formatted;
  const unit = state.attributes.unit_of_measurement as string | undefined;
  return unit ? `${state.state} ${unit}` : state.state;
}

/** The name of a fact without the device's name in front (`System manager Outside temperature` -> `Outside
 * temperature`) nor the message's (`Boiler 1 status – Flame` -> `Flame`). */
export function factName(hass: Hass, fact: Fact): string {
  const name = (fact.state.attributes.friendly_name as string | undefined) ?? fact.entity_id;
  const entry = hass.entities?.[fact.entity_id];
  const device = entry?.device_id ? hass.devices?.[entry.device_id] : undefined;
  const prefix = device ? device.name_by_user ?? device.name ?? "" : "";
  const own = prefix && name.startsWith(`${prefix} `) ? name.slice(prefix.length + 1) : name;
  // a field of a message of several: its own name (`Boiler 1 status – Flame` -> `Flame`), the unit names the rest
  const parts = own.split(" – ");
  return parts[parts.length - 1];
}

/** Where the panel shows more about a fault: the device named by the fault (`manager`, `boiler2`) if the
 * installation has it, else the device whose rows show its entity; its fault tables when it has some, else the
 * menu of that row. Null when no device of the tree shows it. */
export function faultTarget(
  fault: Fault,
  devices: { id: string; menus: { id: string }[]; rows: { entity_id: string | null; menu: string }[] }[],
  tables: { device: string }[],
): { device: string; faults: boolean; menu: string | null } | null {
  const holder = devices.find((d) => d.rows.some((r) => r.entity_id === fault.entity_id));
  // the manager's bit names a place (`boiler2`), where an oil boiler or a WTC-A may be
  const place = boilerNumber(fault.device);
  const named = devices.find((d) => d.id === fault.device)
    ?? (place === null ? undefined : devices.find((d) => boilerNumber(d.id) === place));
  const device = named ?? holder;
  if (!device) return null;
  if (tables.some((t) => t.device === device.id)) return { device: device.id, faults: true, menu: null };
  const row = device.rows.find((r) => r.entity_id === fault.entity_id);
  return { device: device.id, faults: false, menu: row?.menu ?? device.menus[0]?.id ?? null };
}

/** The title of a box: `Boiler 2`, `Hot water`, the device's own name for a circuit or a room unit. */
export function unitTitle(hass: Hass, unit: Unit, language: string): string {
  if (unit.kind === "boiler" && unit.n === null) {
    // a boiler without a number (a single gas boiler WTC-A): its device's name
    const device = unit.device_id ? hass.devices?.[unit.device_id] : undefined;
    return device?.name_by_user ?? device?.name ?? t(language, "ov_boiler", { n: "" }).trim();
  }
  if (unit.kind === "boiler") return t(language, "ov_boiler", { n: unit.n ?? "" });
  if (unit.kind === "circuit" || unit.kind === "room") {
    const device = unit.device_id ? hass.devices?.[unit.device_id] : undefined;
    return device?.name_by_user ?? device?.name ?? t(language, unit.kind === "circuit" ? "ov_circuit" : "ov_room");
  }
  return t(language, `ov_${unit.kind}`);
}

// ---- the panel's overview: the figures of the installation, then its boilers and its circuits as tables --------------

export interface BoilerLine {
  unit: Unit;
  running: boolean | null; // null when no value read tells it
}

export interface Glance {
  boilers: BoilerLine[];
  circuits: Unit[]; // the heating modules and room units, circuit 1 to 8
  outside: Fact | null;
  supply: Fact | null;
  dhw: Fact | null;
  dhw_set: Fact | null;
  rest: Fact[]; // what the system says beside these
}

/** Whether a fact has a value: read, and of an entity that is available. */
export const hasValue = (fact: Fact | null): boolean => fact !== null && !OFF.has(fact.state.state);

const factOf = (unit: Unit | undefined, slot: string): Fact | null => unit?.facts.find((f) => f.slot === slot) ?? null;

/** Whether a boiler runs: by its flame, else by its load; null when neither is read. */
export function running(unit: Unit): boolean | null {
  const flame = factOf(unit, "flame")?.state.state;
  if (flame !== undefined && !OFF.has(flame)) return flame === "on" || flame === "1";
  const load = factOf(unit, "load")?.state.state;
  if (load === undefined || OFF.has(load) || !Number.isFinite(Number(load))) return null;
  return Number(load) > 0;
}

/** The units of the overview by their place in the installation: the boilers in the order of the cascade, the
 * circuits by the number of their device in the definitions, whatever its name; a room unit before the module of the
 * same number. */
export function atAGlance(hass: Hass, units: Unit[]): Glance {
  const place = (unit: Unit): number => {
    const match = /^(module|room)(\d+)$/.exec(definedDevice(hass, unit.device_id) ?? "");
    return match ? Number(match[2]) * 2 + (match[1] === "module" ? 1 : 0) : Infinity;
  };
  const by = (a: number, b: number): number => (a === b ? 0 : a - b); // Infinity - Infinity is no order
  const system = units.find((u) => u.kind === "system");
  const water = units.find((u) => u.kind === "hot_water");
  const boilers = units.filter((u) => u.kind === "boiler" || u.kind === "oil_boiler")
    .sort((a, b) => by(Number(a.n ?? 1), Number(b.n ?? 1)))
    .map((unit) => ({ unit, running: running(unit) }));
  // alone, a boiler gives the flow temperature of the installation the system has no value for
  const flows = [factOf(system, "supply"), boilers.length === 1 ? factOf(boilers[0].unit, "supply") : null];
  const supply = flows.find(hasValue) ?? flows.find((f) => f !== null) ?? null;
  return {
    boilers,
    circuits: units.filter((u) => u.kind === "circuit" || u.kind === "room").sort((a, b) => by(place(a), place(b))),
    outside: factOf(system, "outside"),
    supply,
    dhw: factOf(water, "dhw"),
    dhw_set: factOf(water, "dhw_set"),
    rest: (system?.facts ?? []).filter((f) => f.slot !== "outside" && f.slot !== "supply"),
  };
}
