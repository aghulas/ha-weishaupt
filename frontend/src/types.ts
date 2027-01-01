// What the panel receives: the custom-panel contract of Home Assistant (only `hass`, `narrow`, `route`, `panel`)
// and the answers of the integration's WebSocket commands (custom_components/weishaupt/panel.py).

export type Labels = Record<string, string>; // language -> text, "en" always present

export interface HassEntityState {
  state: string;
  attributes: Record<string, unknown>;
}

export interface Hass {
  language: string;
  states: Record<string, HassEntityState>;
  user?: { is_admin: boolean };
  /** The sidebar as the user set it: "always_hidden" hides it on a wide screen too. */
  dockedSidebar?: "docked" | "always_hidden" | "auto";
  /** Kiosk mode: no access to the menu. */
  kioskMode?: boolean;
  /** `hasSidebar`: the companion app that shows Home Assistant brings its own sidebar. */
  auth?: { external?: { config?: { hasSidebar?: boolean } } };
  /** The entity registry as the frontend holds it (display entries). */
  entities?: Record<string, RegistryEntry>;
  /** The device registry as the frontend holds it. */
  devices?: Record<string, { name?: string | null; name_by_user?: string | null; config_entries?: string[];
    identifiers?: [string, string][] }>;
  /** A state as Home Assistant shows it (translated, with its unit), in recent versions. */
  formatEntityState?(state: HassEntityState): string;
  callWS<T>(message: Record<string, unknown>): Promise<T>;
  callService?(domain: string, service: string, data?: Record<string, unknown>,
    target?: Record<string, unknown>): Promise<unknown>;
  connection: {
    subscribeMessage<T>(callback: (event: T) => void, message: Record<string, unknown>): Promise<() => void>;
  };
}

export interface RegistryEntry {
  entity_id: string;
  device_id?: string;
  platform?: string;
  translation_key?: string;
}

export interface Installation {
  entry_id: string;
  title: string;
}

export interface Row {
  key: string;
  message: string;
  index: number;
  menu: string;
  kind: string;
  label: Labels;
  description: Labels | null;
  unit: string | null;
  type: string;
  values: Record<string, Labels> | null; // ebusd name of a value-list entry -> its labels
  range: { min: number | null; max: number | null; step: number | null } | null;
  writable: Writable | null;
  messages: string[]; // messages that read this register: the first with a reading is shown
  read: boolean;
  passive: boolean;
  absent: number | null; // the value the device sends when the sensor is not fitted
  absent_below?: number | null; // and any value under this one (a room unit that sends no room temperature)
  off?: number | null; // the value a setting holds for "off", outside its range (definitions 3.9.0 and later)
  edited_on: { device: Labels; key: string } | null; // kept by another device: `writable`, if offered, is written there
  entity_id: string | null;
  follow: Follow | null; // the sensor that keeps this row up to date, enabled or not
  listened: boolean; // an enabled entity reads it
  vendor_codes?: VendorCode[]; // definitions 1.4.0 and later
  // of a hypothesis: what to compare on the panel, in English, at which level of its menus
  compare?: { what?: string; level?: string; menu?: string; code?: string } | null;
  experimental?: string | null; // a hypothesis (definitions 4.0.0): its id, h001…; read only, meaning not verified
}

/** The number a vendor document prints for a value (P112, 535, i35): meaningful only with its scheme. */
export interface VendorCode {
  code: string;
  scheme: string;
  scheme_label: Labels;
  document: string | null; // the vendor document number of the scheme
}

/** The sensor behind a row or a program, as the entity registry has it. */
export interface Follow {
  entity_id: string;
  enabled: boolean;
  default: boolean; // enabled when created
  blocked: boolean; // disabled by its device or config entry: not the panel's to change
}

/** A read on demand the panel started (weishaupt/panel/read_rows), as the server reports it. */
export interface JobProgress {
  id: string;
  total: number;
  done: number; // asked, whatever came of it
  read: number; // with a value read since it started
  stopped: number;
  ended: boolean;
  // sent to the bridge (weishaupt2mqtt): what it could not read and why; null when no result said (every row read,
  // or a bridge before 0.2.0, which does not say); absent for a read through ebusd
  not_read?: { key: string; reason: string; detail?: string | null }[] | null;
  no_answer?: number; // rows of the requests the bridge did not answer in time
}

/** What a follow request did (weishaupt/panel/follow). */
export interface FollowAnswer {
  enabled: string[];
  disabled: string[];
  refused: { entity_id: string; reason: string }[];
  reload: boolean;
  reload_after: number;
}

export interface Writable {
  risk: string;
  source: string;
  proof: string;
  through: string | null;
  key: string; // the message the writer knows the setting by
  offered: boolean; // this installation offers the write (writes enabled, definition loaded, a range)
  why_not: string | null;
  register: string | null;
  address: string | null;
  minimum: number | null;
  maximum: number | null;
  step: number | null;
  options: { raw: number; name: string; label: Labels }[] | null; // a choice
}

/** The answer of a write command. */
export interface WriteAnswer {
  status: "written" | "confirm" | "refused";
  // confirm
  pending_id?: string;
  kind?: "setting" | "clock";
  placeholders?: Record<string, string>;
  // refused
  code?: string;
  message?: string;
  // written
  result?: string;
  result_text?: string;
  before?: string | null;
  after?: string;
  read_back?: string | null;
  frame?: string | null;
  requested?: string;
  late?: number | null;
  written?: number;
  unchanged?: number;
  days?: Record<string, { before?: string; after?: string; frames?: string[]; result?: string; result_text?: string }>;
  guard?: { switch: boolean; writes_last_hour: number; max_per_hour: number };
}

export interface Menu {
  id: string;
  parent: string;
  label: Labels;
}

export interface Program {
  key: string;
  label: Labels;
  writable: boolean;
  stored_only?: boolean;
  read: boolean;
  listened: boolean; // an enabled entity reads its slots
  slots: number;
  to_read: number; // slots a "Read now" would really request
  edited_on: { device: Labels; key: string; label: Labels } | null; // read from another device's store
  entity_id: string | null;
  follow: Follow | null;
}

export interface Device {
  id: string;
  type: string;
  label: Labels;
  addresses: string[];
  heating_module?: boolean; // a heating module answers in place of this room unit: nothing is written there
  software: string | null;
  hardware: string | null;
  menus: Menu[];
  rows: Row[];
  programs: Program[];
  curves?: Curve[]; // heating curves, definitions that describe them
}

/** A curve formula of the definitions (model.py `CurveFormula.as_dict`; definitions 3.0.1, companion contract "Curves"). */
export interface CurveFormula {
  id: string;
  c0_below: number; // offset below slope 10
  c0_from: number; // offset from slope 10
  a: number;
  b: number;
  c: number;
  established: { slope: number[]; x: number[] }; // x = room setpoint − outside, K
  chart: { slope: number[]; x: number[]; flow_max: number | null };
  status: string;
  evidence: string[];
  label?: Labels; // name of the curve, per language (3.0.1)
  not_established?: string[];
}

/** The heating curve of a room unit: its formula and the row of each input (slope, outside, room, computed, and
 * those the definitions name of room_normal, room_setback, room_frost, flow_min, flow_max, changeover, boost). */
export interface Curve {
  circuit: string;
  formula: CurveFormula;
  inputs: Record<string, string>;
}

export interface Tree {
  field_checks?: boolean; // the page Checks can read: false with a bridge that does not know `check`
  entry_id: string;
  title: string;
  ebusd: {
    version: string | null;
    available: boolean;
    own_address: string | null;
    bridge?: boolean; // values come from weishaupt2mqtt: a read on demand asks the bridge
    capability: string;
    endpoint: string | null; // label of the ebusd endpoint in use
    mode: "follow" | "pinned";
    endpoints: string[];
  };
  definitions: {
    version: string;
    commit: string;
    source: string;
    refused: Record<string, string>;
    named_from_metadata: { entity_id: string; disabled: boolean }[];
    not_named: string[];
    mismatches: { key: string; reason: string; detail: string }[];
    messages: number;
    usable: number;
    not_usable: { key: string; reason: string }[];
  };
  writes: {
    switch: boolean;
    capability: string;
    writes_last_hour: number;
    max_per_hour: number;
    switch_entity_id: string | null;
    clock_writable: boolean;
    read_only: { key: string; reason: string }[]; // settings with write conditions left read-only, and why
  } | null;
  clock: { entity_id: string | null; set_entity_id: string | null };
  unknown_addresses: string[];
  devices: Device[];
}

export interface Reading {
  values: string[];
  when: number; // seconds since the epoch, on Home Assistant's clock
  kept?: boolean; // kept across a reload of the entry, not read again yet
  once?: boolean; // no enabled entity reads it: read once on demand, not kept up to date
  // the value at `index` is the number of a fault, as the entity names it (its attributes `fault_code` and `fault`)
  fault?: { index: number; code: string; text: string };
}

export type Days = Record<string, string[][] | null>; // "1" (Monday) … "7" -> [[from, to], …], null while unread

export interface LiveEvent {
  now: number;
  reloaded?: boolean; // the entry unloaded: ask the new one
  available?: boolean;
  away?: string; // what is missing while not available: "unavailable" (ebusd), "bridge_unavailable", "broker_unavailable"
  readings?: Record<string, Reading | null>;
  programs?: Record<string, Days>;
  jobs?: Record<string, JobProgress>;
}

/** The fault tables of a device (weishaupt/panel/faults). */
export interface FaultTable {
  device: string;
  label: Labels;
  history: {
    entries: {
      slot: number;
      code: string;
      number: number;
      text: Labels | null;
      values: { label: Labels; value: string | null; value_labels: Labels | null; unit: string | null }[];
    }[] | null;
    ordered: boolean;
  } | null;
  counters: { number: number; count: number | null; text: Labels | null }[] | null;
  log: {
    entry: {
      id: number | null;
      code: number | null;
      type: number | null;
      device: number | null;
      time: string | null;
      /** What a code list of the definitions says the code is (1.6.0 and later): `W15/F15`, label. */
      fault?: { codes: string; label: Labels } | null;
    } | null;
  } | null;
  keys: string[];
  not_listened: number;
  to_read: number; // messages a "Read now" would really request
  unread: number;
}

/** The answer of a "Read now": requests really queued, their own time, and what they wait behind. */
export interface Estimate {
  queued: number;
  seconds: number;
  ahead: number;
  wait: number;
  first_pass: boolean;
  job?: JobProgress;
}

/** A change of the write journal (weishaupt/panel/journal), newest first. */
export interface JournalEntry {
  key: string;
  day: number | null; // a day of a program, 1 = Monday
  device: Labels | null;
  label: Labels | null; // the setting or the program; null for a message the definitions no longer have
  time: number; // seconds since the epoch
  before: string | null;
  after: string;
  frames: string[];
  read_back: string | null;
  result: string;
  result_text: string;
  user: string | null;
}
