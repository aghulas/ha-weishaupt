// The installation as a flow chart: what the card draws, worked out from the states of the integration's entities and
// their registry display entries only, as the overview is (installation.ts). Two headers, flow and return; the
// boilers feed them, a hydraulic separation may stand between boilers and consumers, each heating circuit and the
// hot-water tank is a branch. Only what the values tell is drawn: an output whose use the bus does not tell (a
// multifunction output wired for something else, a circulation pump) is listed, and drawn once the card's
// configuration gives its place (`corrected`). No Lit and no DOM here.

import {
  atAGlance, boilerNumber, definedDevice, overview, type Fact, type Fault, type Unit,
} from "./installation.ts";
import type { Hass, HassEntityState, RegistryEntry } from "./types.ts";

export type Separation = "none" | "low_loss_header" | "plate_exchanger";

export interface FlowBoiler {
  unit: Unit;
  place: number; // its place in the cascade, 1 for a boiler alone
  running: boolean | null;
  phase: Fact | null;
  load: Fact | null;
  supply: Fact | null;
  ret: Fact | null;
  pump: Fact | null; // its speed where the boiler gives it, else whether it runs
}

export type Emitter = "radiator" | "floor";
export const SEPARATIONS: Separation[] = ["none", "low_loss_header", "plate_exchanger"];
export const EMITTERS: Emitter[] = ["radiator", "floor"];

/** Where an output of the manager is wired: on a header, on one side of the separation, or at the hot-water tank. */
export type Place = "boilers_flow" | "boilers_return" | "circuits_flow" | "circuits_return" | "hot_water";
export const PLACES: Place[] = ["boilers_flow", "boilers_return", "circuits_flow", "circuits_return", "hot_water"];
export type OutputKey = "mfa1" | "mfa2" | "va" | "circulation";

/** An output whose state the manager gives. What it is set to is not what is wired to it: no place until one is given. */
export interface FlowOutput {
  key: OutputKey;
  state: Fact;
  use: Fact | null; // the function it is set to
  place: Place | null;
  name?: string;
}

/** What the owner says of the installation, in the card's configuration: all of it optional. */
export interface FlowFixes {
  separation?: Separation | null;
  hot_water?: { hidden?: boolean } | null;
  circuits?: Record<string, { name?: string; emitter?: Emitter; hidden?: boolean } | null> | null;
  outputs?: Partial<Record<OutputKey, { name?: string; place?: Place } | null>> | null;
}

export interface FlowCircuit {
  n: number;
  name?: string; // given in the card's configuration
  emitter?: Emitter;
  by: "manager" | "module" | "room"; // what gives its values: the manager's own circuit, an extension module, a room unit alone
  device_id: string | null;
  mixed: boolean; // a flow sensor answers: a circuit behind a mixing valve
  pump: Fact | null;
  opening: Fact | null;
  closing: Fact | null;
  supply: Fact | null;
  supply_set: Fact | null;
  room: Fact | null;
}

export interface FlowWater {
  temp: Fact;
  set: Fact | null;
  pump: Fact | null;
}

export interface Flow {
  boilers: FlowBoiler[];
  separation: Separation;
  primary: Fact | null; // the boilers' side of a plate exchanger (B24)
  secondary: Fact | null; // the consumers' side, or the header's sensor (B22, B11)
  sensors: { primary: Fact | null; header: Fact | null }; // those two as fitted, whatever the separation
  outputs: FlowOutput[];
  circuits: FlowCircuit[];
  water: FlowWater | null;
  outside: Fact | null;
  demand: Fact | null; // the flow temperature asked from the boilers
  faults: Fault[];
  away: boolean; // every value is unavailable: ebusd or the bridge does not answer
}

type Found = [RegistryEntry, HassEntityState];

const NONE = new Set(["unknown", "unavailable", ""]);

/** Whether a fact says on: a binary sensor, or a speed above zero. */
export function isOn(fact: Fact | null): boolean | null {
  if (!fact || NONE.has(fact.state.state)) return null;
  const state = fact.state.state;
  if (state === "on" || state === "off") return state === "on";
  return Number.isFinite(Number(state)) ? Number(state) > 0 : null;
}

/** The flow chart of the installations in this Home Assistant, or of one: its entities (`only`). */
export function flowOf(hass: Hass, only?: Set<string>): Flow {
  const found: Found[] = Object.values(hass.entities ?? {})
    .filter((e) => e.platform === "weishaupt" && e.translation_key && hass.states[e.entity_id])
    .filter((e) => !only || only.has(e.entity_id))
    .sort((a, b) => a.entity_id.localeCompare(b.entity_id))
    .map((e) => [e, hass.states[e.entity_id]]);
  const defined = new Map<string, string | null>(); // device id -> its id in the definitions
  const deviceOf = (entry: RegistryEntry): string | null => {
    const id = entry.device_id ?? "";
    if (!defined.has(id)) defined.set(id, definedDevice(hass, entry.device_id));
    return defined.get(id) ?? null;
  };
  /** The first of the keys that has a value, else the first there is; `where` keeps the entities of some devices. */
  const pick = (keys: string[], where?: (device: string | null) => boolean): Fact | null => {
    let first: Fact | null = null;
    for (const key of keys) {
      for (const [entry, state] of found) {
        if (entry.translation_key !== key || where && !where(deviceOf(entry))) continue;
        const fact = { slot: key, entity_id: entry.entity_id, state };
        if (!NONE.has(state.state)) return fact;
        first = first ?? fact;
      }
    }
    return first;
  };
  /** A sensor many installations do not have: none while it has no value to give (unknown), kept while unavailable. */
  const fitted = (fact: Fact | null): Fact | null => (fact && fact.state.state !== "unknown" ? fact : null);

  const view = overview(hass, only);
  const glance = atAGlance(hass, view.units);
  const slot = (unit: Unit, name: string): Fact | null => unit.facts.find((f) => f.slot === name) ?? null;

  const boilers: FlowBoiler[] = glance.boilers.map(({ unit, running }) => {
    const place = Number(unit.n ?? 1);
    const own = (device: string | null): boolean => boilerNumber(device) === place;
    return {
      unit, place, running,
      phase: slot(unit, "phase"), load: slot(unit, "load"), supply: slot(unit, "supply"),
      ret: fitted(pick(["boiler_returntemp", "boiler_temperatures_returntemp", "oil_boiler_returntemp"], own)),
      pump: pick(["boiler_operation_pumpspeed"], own) ?? pick([`manager_boiler${place}status_pump`])
        ?? pick(["gas_boiler_a_status_pump"], own),
    };
  });

  // the circuits, by their number: an extension module, the manager's own circuit (the first), a room unit alone
  const numbered = new Map<number, { module?: string; room?: string }>();
  for (const [entry] of found) {
    const match = /^(module|room)(\d+)$/.exec(deviceOf(entry) ?? "");
    if (!match || !entry.device_id) continue;
    const at = numbered.get(Number(match[2])) ?? {};
    numbered.set(Number(match[2]), { ...at, [match[1]]: at[match[1] as "module" | "room"] ?? entry.device_id });
  }
  const ownCircuit = found.some(([e]) => e.translation_key!.startsWith("manager_hcmode_"));
  if (ownCircuit && !numbered.get(1)?.module) numbered.set(1, { ...numbered.get(1) });
  const circuits: FlowCircuit[] = [...numbered].sort(([a], [b]) => a - b).map(([n, at]) => {
    const of = (id: string | undefined) => (keys: string[]): Fact | null => (id ? pickOn(id, keys) : null);
    const pickOn = (id: string, keys: string[]): Fact | null => {
      let first: Fact | null = null;
      for (const key of keys) {
        const hit = found.find(([e]) => e.translation_key === key && e.device_id === id);
        if (!hit) continue;
        const fact = { slot: key, entity_id: hit[0].entity_id, state: hit[1] };
        if (!NONE.has(hit[1].state)) return fact;
        first = first ?? fact;
      }
      return first;
    };
    const module = of(at.module), room = of(at.room);
    if (at.module) {
      const supply = fitted(module(["module_supplyhctemp", "module_hcmode_supplyhctemp"]));
      return {
        n, by: "module", device_id: at.module, mixed: supply !== null, supply,
        pump: module(["module_hcmode_pump", "module_mixerpump"]),
        opening: module(["module_mixeropening", "module_hcmode_valveopening"]),
        closing: module(["module_mixerclosing", "module_hcmode_valveclosing"]),
        supply_set: module(["module_supplyhcsettemp", "module_hcmode_supplyhcsettemp"]),
        // the room temperature its room unit sends it: which room unit that is, the numbers do not tell
        room: fitted(module(["module_hcmode_roomtemp"])),
      };
    }
    if (n === 1 && ownCircuit) {
      const supply = fitted(pick(["manager_hcmode_supplyhctemp"]));
      return {
        n, by: "manager", device_id: null, mixed: supply !== null, supply,
        pump: pick(["manager_hcmode_pump"]),
        opening: supply ? pick(["manager_hcmode_valveopening"]) : null,
        closing: supply ? pick(["manager_hcmode_valveclosing"]) : null,
        supply_set: pick(["manager_hcmode_supplyhcsettemp"]) ?? room(["room_supplyhcsettemp"]),
        room: fitted(pick(["manager_hcmode_roomtemp"])) ?? fitted(room(["room_roomtemp"])),
      };
    }
    return {
      n, by: "room", device_id: at.room ?? null, mixed: false, supply: null, pump: null, opening: null, closing: null,
      supply_set: room(["room_supplyhcsettemp"]), room: fitted(room(["room_roomtemp"])),
    };
  });

  // the separation: the boilers' pump control mode (P43) says it; else the sensors that answer
  const mode = pick(["boiler_installerparameters8_pumpcontrolmode"])?.state.state;
  const primary = fitted(pick(["manager_plateexchangerprimarytemp"]));
  const header = fitted(pick(["manager_decoupletemp", "manager_status_decoupletemp"]))
    ?? fitted(pick(["boiler_hydraulicseparatortemp"]));
  const separation: Separation = mode === "plate_heat_exchanger" ? "plate_exchanger"
    : mode === "low_loss_header" ? "low_loss_header"
    : primary ? "plate_exchanger" : header ? "low_loss_header" : "none";

  const functionOf = (key: string): string | undefined => pick([key])?.state.state;
  const dhwByVa = functionOf("manager_outputvafunction") === "dhwpump";
  const water: FlowWater | null = glance.dhw && glance.dhw.state.state !== "unknown" ? {
    temp: glance.dhw, set: glance.dhw_set,
    pump: (dhwByVa ? pick(["manager_outputvastate"]) : null)
      ?? pick(["manager_status_dhwload", "system_kastatus_dhwpump"]),
  } : null;

  const output = (key: OutputKey, states: string[], use?: string): FlowOutput | null => {
    const state = pick(states);
    return state ? { key, state, use: use ? pick([use]) : null, place: null } : null;
  };
  const outputs = [
    output("mfa1", ["manager_outputmfa1state"], "manager_outputmfa1function"),
    output("mfa2", ["manager_outputmfa2state"], "manager_outputmfa2function"),
    dhwByVa && water ? null : output("va", ["manager_outputvastate"], "manager_outputvafunction"), // else the tank's pump
    output("circulation", ["manager_status_circpump", "system_kastatus_circpump"]),
  ].filter((o): o is FlowOutput => o !== null);

  return {
    boilers, separation, outputs, sensors: { primary, header },
    primary: separation === "plate_exchanger" ? primary : null,
    secondary: separation === "none" ? null : header,
    circuits, water,
    outside: glance.outside,
    demand: pick(["manager_heatdemandtemp", "manager_status_heatdemandtemp"]),
    faults: view.faults,
    away: view.units.length > 0 && view.units.every((u) => u.facts.every((f) => f.state.state === "unavailable")),
  };
}

/** Whether the mixing valve of a circuit moves: `opening`, `closing`, `idle`; null when nothing tells it. */
export function valveOf(circuit: FlowCircuit): "opening" | "closing" | "idle" | null {
  const opening = isOn(circuit.opening), closing = isOn(circuit.closing);
  if (opening === null && closing === null) return null;
  return opening ? "opening" : closing ? "closing" : "idle";
}

/**
 * The flow chart as the owner corrected it: the separation said, a circuit named, given its emitter or left out, the
 * hot water left out, an output put at its place. Anything else in the configuration is passed over.
 */
export function corrected(flow: Flow, fixes: FlowFixes = {}): Flow {
  const separation = SEPARATIONS.includes(fixes.separation as Separation) ? (fixes.separation as Separation) : flow.separation;
  const circuits = flow.circuits.flatMap((circuit) => {
    const fix = fixes.circuits?.[String(circuit.n)];
    if (!fix || typeof fix !== "object") return [circuit];
    if (fix.hidden === true) return [];
    const name = typeof fix.name === "string" && fix.name.trim() ? fix.name.trim() : undefined;
    return [{ ...circuit, name, emitter: EMITTERS.includes(fix.emitter as Emitter) ? fix.emitter : undefined }];
  });
  const water = fixes.hot_water?.hidden === true ? null : flow.water;
  const outputs = flow.outputs.map((output) => {
    const fix = fixes.outputs?.[output.key];
    if (!fix || typeof fix !== "object") return output;
    const place = PLACES.includes(fix.place as Place) && (fix.place !== "hot_water" || water) ? (fix.place as Place) : null;
    return { ...output, place, name: typeof fix.name === "string" && fix.name.trim() ? fix.name.trim() : undefined };
  });
  return {
    ...flow, separation, circuits, water, outputs,
    primary: separation === "plate_exchanger" ? flow.sensors.primary : null,
    secondary: separation === "none" ? null : flow.sensors.header,
  };
}
