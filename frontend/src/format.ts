// Pure functions of the panel: the words of the interface, values, ages, ranges, the week grid.
// No Lit and no DOM here, so that `node --test` runs them as they are.

import type {
  Days, Estimate, Follow, JobProgress, JournalEntry, Labels, Reading, RegistryEntry, Row, Tree, VendorCode,
} from "./types.ts";

export const NOT_AVAILABLE = "-"; // what ebusd answers for the replacement value of a type

export const STRINGS: Record<string, Record<string, string>> = {
  en: {
    title: "Weishaupt",
    installation: "Installation",
    devices: "Devices",
    definitions: "Definitions",
    programs: "Weekly programs",
    loading: "Loading…",
    no_installation: "No Weishaupt installation is loaded.",
    unavailable: "ebusd does not answer: the values shown are the last ones read.",
    value: "Value",
    name: "Name",
    age: "Read",
    range: "Range",
    write: "Write",
    entity: "Entity",
    open: "Open",
    comfort: "comfort",
    regulation: "regulation",
    read_only: "read only",
    not_loaded: "not loaded by ebusd",
    not_listened: "not read: no enabled entity",
    waiting: "waiting for the first reading",
    not_available: "not available",
    seconds_ago: "{n} s ago",
    minutes_ago: "{n} min ago",
    hours_ago: "{n} h ago",
    days_ago: "{n} d ago",
    passive: "sent by the device",
    experimental: "experimental: meaning not verified",
    clock_offset: "Clock master",
    clock_line: "{label}: {text}",
    clock_ahead: "{n} s ahead",
    clock_behind: "{n} s behind",
    clock_on_time: "on time",
    software: "Software",
    hardware: "Hardware",
    address: "Bus address",
    in_use: "In use",
    source_bundled: "shipped with the integration",
    source_file: "file beside the configuration: {file}",
    refused: "Files not used",
    mismatches: "Differences with ebusd",
    named_from_metadata: "Entities named from the definitions",
    not_named: "Entities waiting for a name",
    messages: "Messages",
    usable: "{usable} of {messages} loaded by ebusd as described",
    writes: "Writes",
    writes_off: "disabled in the options",
    switch_on: "switch on",
    switch_off: "switch off",
    capability: "run-time checksum: {value}",
    mode_follow: "follows the running ebusd ({n} known)",
    mode_pinned: "pinned ({n} known)",
    per_hour: "{n} of {max} this hour",
    ebusd: "ebusd",
    unknown_addresses: "Addresses answering that no definition knows",
    none: "none",
    day_unread: "not read yet",
    day_none: "no range",
    editable: "editable through its program-day entities",
    not_editable: "read only: not proven writable on this device",
    not_read_program: "not loaded by ebusd",
    program_not_listened: "not read by any enabled entity: read it once now, or enable the program sensor to keep it up to date",
    write_hint: "Change a setting with its button Change (the writes switch must be on). Comfort: written at once and read back; regulation: after a confirmation in this panel. Open shows the entity.",
    description: "Description",
    no_sensor: "no sensor",
    setting_off: "off",
    kept: "kept from before the reload, read again soon",
    through: "through {circuit}",
    read_now: "Read now",
    read_cost: "{n} requests to the bus, about {s} s, once",
    read_queued: "{n} requests queued; the grid fills in as they are answered",
    readable: "{usable} of {readable} readable messages loaded by ebusd as described",
    not_usable: "Messages not read",
    reason_write_only: "write only",
    reason_device_absent: "device not on the bus",
    absent_circuit: "{circuit}: {n} messages, device not on the bus",
    reason_mismatch: "not loaded as described",
    reason_superseded: "decoded by the device's own message",
    reason_not_established: "manager and boiler on one bus: not established",
    reason_experimental: "experimental read: only when the bridge's experimental reads are on",
    reason_other: "not read",
    disabled: "disabled",
    reloading: "The integration was reloaded: loading again…",
    read_only_settings: "Settings left read-only",
    edit: "Change",
    write_now: "Write",
    cancel: "Cancel",
    confirm: "Write to the controller",
    confirm_clock: "Send the time",
    confirm_title: "Confirm: {setting} — {device}",
    current: "Current value",
    new_value: "New value",
    allowed: "Allowed",
    path: "Written to bus address {address}, register {register}, from source address {source} ({source_text}). Read back right after.",
    path_short: "bus address {address}, register {register}, from {source}",
    regulation_note: "This setting changes how the heating is regulated: it is written after your confirmation.",
    comfort_note: "Comfort setting: written at once and read back.",
    writing: "Writing…",
    written_line: "{before} → {after}{frame}: {result}",
    not_written: "Not written: {message}",
    not_offered_writes_disabled: "writes are not enabled in the options",
    not_offered: "not offered on this installation: {reason}",
    switch_off_hint: "The writes switch is off: turn it on to write.",
    edit_days: "Edit",
    write_days: "Write the changed days",
    discard: "Discard changes",
    copy_to: "Copy to",
    copy: "Copy",
    cost: "{days} days changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",
    cost_one: "1 day changed: up to {writes} writes (only changed slots are written); {used} of {max} this hour",
    interrupted: "no answer from Home Assistant (connection interrupted): the write may or may not have been sent; check the value read back",
    drag_hint: "Type the ranges, or drag on the bar to add one in quarters of an hour; a click on a range removes it.",
    day_format: "use HH:MM-HH:MM, up to three ranges, or -",
    day_quarter: "times must be quarters of an hour, from 00:00 to 24:00",
    day_order: "a range must end after it starts",
    day_too_many: "at most three ranges",
    day_overlap: "ranges must not overlap",
    set_clock: "Set the clock",
    options: "Options",
    clock_confirm: "Will send Home Assistant's time at second 00 of the next minute ({send_at}), to bus address fe from source address 31. If the bus is not free within {late} s of second 00, nothing is sent.",
    clock_sent: "Sent {requested} ({frame}): {result}",
    clock_current: "Clock master now: {current}",
    col_device: "Device",
    col_menu: "Menu",
    col_label: "Setting",
    col_value: "Value",
    col_unit: "Unit",
    col_range: "Range (step) or choices",
    col_writable: "Writable",
    col_code: "Vendor code",
    col_scheme: "Code scheme",
    code: "Code",
    code_title: "{scheme}, document {document}",
    sort_by_code: "Sort by vendor code",
    report_codes: "Vendor codes: {schemes}.",
    report: "Printable report",
    export_csv: "Export CSV",
    report_title: "Settings of the installation",
    report_subtitle: "{date} · definitions {version} · read by the Weishaupt integration of Home Assistant",
    report_no_factory: "Factory values: the definitions do not carry them yet. An empty value was not read when the report was made.",
    report_blocked: "The browser blocked the report window: allow pop-ups for Home Assistant and try again.",
    faults: "Faults",
    fault_history: "Fault history",
    fault_counters: "Fault counters",
    fault_log: "Fault log of the system manager (selected entry)",
    fault_code: "Code",
    fault_text: "Text",
    fault_slot: "Slot",
    fault_values: "Values stored with it",
    fault_number: "Fault",
    fault_count: "Count",
    fault_none: "no fault stored",
    fault_unordered: "Order unknown: the pointer to the last entry is not read.",
    fault_no_time: "The boiler stores no time with an entry.",
    fault_log_fields: "Entry {id}: code {code}, type {type}, origin {device}, {time}",
    fault_log_hint: "The operating unit of the system manager selects the entry shown; selecting another one is a write, which the panel does not do.",
    faults_unread: "{n} of these messages are read by no enabled entity.",
    faults_read_once: "Read once on demand: not kept up to date unless their entities are enabled.",
    read_nothing: "Nothing to request: these messages are already read by enabled entities or waiting.",
    card_name: "Weishaupt weekly program",
    card_description: "The week grid of one weekly program of a Weishaupt controller.",
    card_no_entity: "Choose a program sensor of the Weishaupt integration in the card's settings.",
    card_missing: "{entity} does not exist, or is disabled: enable it in Settings → Entities (program sensors are created disabled).",
    card_unavailable: "{entity} is unavailable: ebusd or the controller does not answer.",
    card_unread: "not read yet",
    card_editor_entity: "Program sensor",
    card_editor_title: "Title (optional)",
    card_editor_today: "Mark today",
    card_editor_hint: "Program sensors are created disabled: a program not listed here is enabled in Settings → Entities.",
    card_edit: "Edit",
    card_edited_on: "Read from the store of {device}: change this program there.",
    edited_on_program: "Read from the store of {device}: change {program} of {device}; a change sent here would be acknowledged and lost.",
    edited_on_setting: "kept by {device}: changed there",
    stored_only_badge: "stored only",
    stored_only_note: "Stored in this device only: not followed by the installation (hot water follows the system manager).",
    card_type_hint: "Type up to three ranges a day, HH:MM-HH:MM, or - for none; only changed days are written.",
    card_edit_admin: "Days are changed by administrators, here or in the Weishaupt panel.",
    card_not_writable: "This program is not proven writable on its device: read only.",
    card_writing_day: "{day}: writing…",
    card_written_day: "{day}: written and read back",
    card_failed_day: "{day}: not written: {message}",
    card_no_switch: "Writes are not enabled in the options of the integration.",
    read_queued_one: "1 request queued (about {s} s).",
    read_queued_n: "{n} requests queued (about {s} s).",
    read_after_first_pass: "They come after the first pass that follows a start: {n} reads still due, {wait}.",
    read_after_queue: "They come after {n} reads already due, {wait}.",
    about_s: "about {n} s",
    about_min: "about {n} min",
    read_scope_menu: "Read this menu once",
    read_scope_device: "Read this device once",
    read_scope_all: "Read everything once",
    read_scope_hint: "Rows no enabled entity follows are read once, at the pace of the bus, after what the entities wait for.",
    read_price_one: "1 request, {time}.",
    read_price_n: "{n} requests, {time}.",
    read_start: "Start",
    read_stop: "Stop",
    dismiss: "Close",
    job_running: "Reading: {done} of {total} asked, {read} with a value.",
    job_done: "Read once: {read} of {total} with a value. Not kept up to date: follow a row to keep it.",
    job_stopped: "Stopped: {done} of {total} asked, {stopped} withdrawn.",
    job_reload: "The integration reloaded: the reads not yet asked were dropped.",
    bridge_scope_hint: "The bridge reads every row of the scope now, followed or not, one request after another.",
    bridge_job_done: "Read now by the bridge: {read} of {total} with a value.",
    bridge_no_answer: "The bridge did not answer in time for {n} of them.",
    bridge_not_read: "Not read by the bridge:",
    bridge_unexplained: "{n} not read: this bridge does not say why (weishaupt2mqtt before 0.2.0).",
    bridge_reason_read_failed: "no valid value from the device",
    bridge_reason_unknown_message: "not a message of the bridge's definitions",
    bridge_reason_invalid_payload: "not a message name the bridge takes",
    read_once: "read once",
    follow: "Follow",
    follow_all: "Follow all",
    follow_none: "Follow none",
    follow_blocked: "disabled by its device",
    follow_pending: "{n} changes to apply: {enable} to follow, {disable} to stop following.",
    follow_reload: "Home Assistant reloads the integration about {s} s after an entity is enabled: the panel reloads with it, and reads under way stop.",
    follow_defaults_off: "{n} of them are followed by default (live values, states, counters): disabled, they are no longer read, their history stops, and dashboards or automations that use them no longer find them.",
    follow_apply: "Apply",
    follow_discard: "Discard",
    follow_done: "{enabled} enabled, {disabled} disabled.",
    follow_reload_soon: "Home Assistant reloads the integration in about {s} s.",
    follow_refused: "{n} not changed: disabled by their device or config entry, or not this integration's.",
    writes_pill_on: "Writes: on ({n}/{max})",
    writes_pill_off: "Writes: locked",
    open_switch: "Open writes switch",
    items_count: "{n} items",
    items_count_one: "1 item",
    fault_hide_zero: "Hide zero counters ({n})",
    fault_all_zero: "All read counters are at 0.",
    copy_all: "every day",
    copy_weekdays: "Monday – Friday",
    copy_weekend: "Saturday, Sunday",
    search_placeholder: "Search settings, sensors, codes, keys…",
    search_clear: "Clear",
    filter_all: "All",
    filter_writable: "Writable",
    filter_followed: "Followed",
    filter_unread: "Unread",
    search_results: "{n} matching rows",
    search_results_one: "1 matching row",
    search_empty: "No row matches this search.",
    bar_remove_hint: "{range} — click to remove",
    clear_day: "Clear",
    follow_details: "Show details ({n})",
    overview: "Overview",
    ov_title: "Installation overview",
    ov_hint: "The values of the entities as last read: nothing is asked from the bus.",
    ov_boiler: "Boiler {n}",
    ov_oil_boiler: "Oil boiler",
    ov_system: "System",
    ov_hot_water: "Hot water",
    ov_circuit: "Heating circuit",
    ov_room: "Room unit",
    ov_empty: "No value of the overview is read: enable the entities of the boilers, the system manager and the circuits.",
    ov_faults: "Faults pending",
    ov_no_fault: "No fault pending.",
    ov_fault_bit: "fault reported",
    ov_definitions: "Definitions {version}",
    fault_banner: "Fault on {device}: {fault}",
    fault_banner_more: "and {n} more",
    fault_banner_open: "Fault tables",
    fault_banner_value: "Show the value",
    inst_card_name: "Weishaupt installation",
    inst_card_description: "The boilers, the system, hot water, circuits and faults pending at a glance, read only.",
    inst_card_empty: "No value of the Weishaupt integration is shown: its entities are disabled or not loaded.",
    inst_card_sections: "Boxes shown",
    inst_card_faults: "Faults pending",
    journal: "Write journal",
    journal_hint: "Each change asked from Home Assistant, kept across restarts (the newest {n}). Nothing is asked from the bus.",
    journal_empty: "No change written yet.",
    journal_time: "Time",
    journal_user: "User",
    journal_what: "Setting",
    journal_change: "Before → after",
    journal_read_back: "Read back",
    journal_result: "Result",
    journal_frames: "Frames",
    journal_refresh: "Refresh",
    copy_program: "Copy to another program",
    copy_program_to: "Copy this week to",
    copy_before: "Now",
    copy_after: "After the copy",
    copy_same: "unchanged",
    copy_nothing: "The two programs are already the same: nothing to write.",
    copy_over_limit: "This copy may need {writes} writes and {left} of {max} are left this hour: nothing is written. Try again later, or copy fewer days by editing the program.",
    copy_write: "Write {n} days",
    copy_write_one: "Write 1 day",
    snapshots: "Settings snapshots",
    logger: "Data logger",
    logger_intro: "Values of one device against time, from Home Assistant's history: nothing is asked from the bus. A value has a point each time the integration polls it (every 5 minutes by default), so this shows trends, not an ignition sequence; a later fast mode will sample more often.",
    logger_device: "Device",
    logger_presets: "Presets",
    preset_gas_boiler: "Gas boiler",
    preset_oil_boiler: "Oil boiler WTC-OB",
    preset_heating_circuit: "Heating circuit",
    logger_series: "Values",
    logger_onoff: "On / off",
    logger_clear: "None",
    logger_period: "Period",
    logger_1h: "1 h",
    logger_6h: "6 h",
    logger_24h: "24 h",
    logger_7d: "7 days",
    logger_custom: "Custom",
    logger_from: "From",
    logger_to: "To",
    logger_custom_invalid: "Choose a start and an end after it.",
    logger_refresh: "Refresh",
    logger_csv: "Export CSV",
    logger_choose: "Choose a preset or some values to plot.",
    logger_no_channels: "No device has a followed sensor with a history yet: follow some in the device tables.",
    logger_no_recorder: "Home Assistant's history does not answer (no recorder?): there is nothing to plot.",
    logger_no_data: "No history in this period for: {names}.",
    logger_gap: "no data",
    logger_hourly: "Over more than two days, numbers are the hourly means of Home Assistant's long-term statistics where it keeps them; on/off states and sensors without statistics come from the history.",
    logger_hide_hint: "Click a value in the legend to hide or show it.",
    logger_time: "Time",
    logger_onoff_unit: "on = 1",
    logger_hourly_mean: "hourly mean",
    logger_on: "on",
    logger_off: "off",
    snapshots_hint: "A snapshot keeps the settings as read now ({read} of {total} read), to compare them later with the installation or another snapshot. A setting not read is not in it: read the devices once first for a complete snapshot. Nothing is asked from the bus.",
    snapshot_name: "Name",
    snapshot_take: "Take a snapshot of {n} settings",
    snapshots_empty: "No snapshot yet.",
    snapshot_count: "Settings",
    snapshot_actions: "Actions",
    snapshot_compare: "Compare",
    snapshot_delete: "Delete",
    snapshot_delete_confirm: "Delete for good",
    snapshot_comparing: "{name} compared with",
    snapshot_with: "Compared with",
    snapshot_now: "now",
    snapshot_now_column: "Now",
    snapshot_now_hint: "Now: the values the panel has read, as shown in its tables.",
    snapshot_differences: "{n} settings differ.",
    snapshot_differences_one: "1 setting differs.",
    snapshot_same: "No setting differs among those read in both.",
    snapshot_absent: "not in it",
    snapshot_too_many: "{max} snapshots are kept: delete one before taking another.",
    snapshot_not_found: "This snapshot no longer exists: it was deleted meanwhile.",
    spark_title: "Last 24 hours: {min} to {max}. Open the history.",
    curve_status_proposed: "proposed",
    curve_status_accepted: "accepted",
    curve_slope_chart: "Slope {slope} is outside the slopes the bus established ({low} to {high}): this curve rests on the vendor's chart.",
    curve_slope_beyond_chart: "Slope {slope} is outside the slopes the bus established ({low} to {high}) and outside those the vendor's chart draws ({chartLow} to {chartHigh}): only the range of outside temperatures the bus read is drawn, with the formula carried over (dotted).",
    curve_preview_of: "Preview: {name}",
    curve_title: "Heating curve",
    curve_intro: "Flow setpoint against the mixed outside temperature, from the formula the definitions give ({status}). The formula is empirical: compare it with what the unit publishes.",
    curve_established: "established by readings of the bus",
    curve_chart_only: "from the vendor's chart only",
    curve_now: "Now",
    curve_point: "Now: {outside} outside, the unit publishes {published}.",
    curve_gap: "The formula gives {computed} at the room setpoint in force ({room}), {difference} K from what the unit publishes.",
    curve_agrees: "The formula gives {computed}: within 0.5 K of what the unit publishes.",
    curve_missing: "Not read yet: {inputs}.",
    curve_none: "No part of this curve is covered by the formula's ranges (slope {slope}): nothing is drawn.",
    curve_preview_line: "Preview, nothing written: at {outside} outside the formula gives {before} now and {after} with this value.",
    curve_preview_drawn: "The preview is drawn in the heating curve above.",
    curve_step: "Across slope 10 the vendor's chart shows a step of about 7 K; whether the unit makes it is not established.",
    curve_not_clamped: "Not limited to the flow minimum (dotted line): the unit publishes setpoints under it.",
    curve_assumed: "assumed: the formula carried over, neither read on the bus nor in the vendor's chart",
    curve_unestablished_area: "hatched: not established (see below)",
    curve_ne_title: "What the formula does not establish ({n})",
    curve_ne_x_beyond_established: "Outside temperatures beyond those read on the bus: the dashed parts follow the vendor's chart, read at about ±1 K.",
    curve_ne_slope_scaling: "Gradients other than {low} to {high}: how the curve changes with the gradient rests on the vendor's chart, so such a curve is never drawn solid.",
    curve_ne_jump_slope_9_5_to_10: "The step of about 7 K between gradients 9.5 and 10 is in the vendor's chart, but no circuit was read under 10: for a gradient up to 10 the curve may lie anywhere in the hatched band.",
    curve_ne_circuit_type: "Circuit types other than radiator 60 and radiator 70 (underfloor, convector, universal) were not seen.",
    curve_ne_changeover: "The summer/winter changeover was never reached: whether and how the unit stops heating above it (hatched, warmer side) is not known.",
    curve_ne_flow_max: "Whether the published setpoint is limited to the flow maximum (hatched above it): the setpoints seen stayed under it.",
    curve_ne_room_influence: "The effect of room influence: it was off on every unit read.",
    curve_ne_module_and_manager_curves: "The own curves of the heating modules and the system manager: with a room unit fitted, they follow its setpoint.",
    curve_ne_mixing_ratio: "How the current and the averaged outside temperatures are mixed into the mixed outside temperature, for each building type.",
  },
  fr: {
    title: "Weishaupt",
    installation: "Installation",
    devices: "Appareils",
    definitions: "Définitions",
    programs: "Programmes hebdomadaires",
    loading: "Chargement…",
    no_installation: "Aucune installation Weishaupt n'est chargée.",
    unavailable: "ebusd ne répond pas : les valeurs affichées sont les dernières lues.",
    value: "Valeur",
    name: "Nom",
    age: "Lu",
    range: "Plage",
    write: "Écriture",
    entity: "Entité",
    open: "Ouvrir",
    comfort: "confort",
    regulation: "régulation",
    read_only: "lecture seule",
    not_loaded: "non chargé par ebusd",
    not_listened: "non lu : aucune entité activée",
    waiting: "en attente de la première lecture",
    not_available: "non disponible",
    seconds_ago: "il y a {n} s",
    minutes_ago: "il y a {n} min",
    hours_ago: "il y a {n} h",
    days_ago: "il y a {n} j",
    passive: "envoyé par l'appareil",
    experimental: "expérimental : sens à vérifier",
    clock_offset: "Horloge maîtresse",
    clock_line: "{label} : {text}",
    clock_ahead: "{n} s d'avance",
    clock_behind: "{n} s de retard",
    clock_on_time: "à l'heure",
    software: "Logiciel",
    hardware: "Matériel",
    address: "Adresse de bus",
    in_use: "Utilisées",
    source_bundled: "livrées avec l'intégration",
    source_file: "fichier à côté de la configuration : {file}",
    refused: "Fichiers non utilisés",
    mismatches: "Écarts avec ebusd",
    named_from_metadata: "Entités nommées par les définitions",
    not_named: "Entités en attente d'un nom",
    messages: "Messages",
    usable: "{usable} sur {messages} chargés par ebusd comme décrits",
    writes: "Écritures",
    writes_off: "désactivées dans les options",
    switch_on: "interrupteur allumé",
    switch_off: "interrupteur éteint",
    capability: "checksum à l'exécution : {value}",
    mode_follow: "suit l'ebusd en marche ({n} connus)",
    mode_pinned: "fixé ({n} connus)",
    per_hour: "{n} sur {max} cette heure",
    ebusd: "ebusd",
    unknown_addresses: "Adresses qui répondent sans définition",
    none: "aucun",
    day_unread: "pas encore lu",
    day_none: "aucune plage",
    editable: "modifiable par ses entités de jour de programme",
    not_editable: "lecture seule : écriture non prouvée sur cet appareil",
    not_read_program: "non chargé par ebusd",
    program_not_listened: "lu par aucune entité activée : lisez-le une fois maintenant, ou activez le capteur du programme pour le tenir à jour",
    write_hint: "Modifiez un réglage avec son bouton Modifier (l'interrupteur d'écriture doit être allumé). Confort : écrit aussitôt et relu ; régulation : après une confirmation dans ce panneau. Ouvrir affiche l'entité.",
    description: "Description",
    no_sensor: "pas de sonde",
    setting_off: "arrêt",
    kept: "conservée d'avant le rechargement, relue bientôt",
    through: "par {circuit}",
    read_now: "Lire maintenant",
    read_cost: "{n} requêtes sur le bus, environ {s} s, une seule fois",
    read_queued: "{n} requêtes en file ; la grille se remplit au fil des réponses",
    readable: "{usable} sur {readable} messages lisibles chargés par ebusd comme décrits",
    not_usable: "Messages non lus",
    reason_write_only: "écriture seule",
    reason_device_absent: "appareil absent du bus",
    absent_circuit: "{circuit} : {n} messages, appareil absent du bus",
    reason_mismatch: "non chargé comme décrit",
    reason_superseded: "décodé par le message propre à l'appareil",
    reason_not_established: "gestionnaire et chaudière sur un bus : non établi",
    reason_experimental: "lecture expérimentale : seulement avec les lectures expérimentales du pont",
    reason_other: "non lu",
    disabled: "désactivée",
    reloading: "L'intégration a été rechargée : nouveau chargement…",
    read_only_settings: "Réglages laissés en lecture seule",
    edit: "Modifier",
    write_now: "Écrire",
    cancel: "Annuler",
    confirm: "Écrire dans le régulateur",
    confirm_clock: "Envoyer l'heure",
    confirm_title: "Confirmer : {setting} — {device}",
    current: "Valeur actuelle",
    new_value: "Nouvelle valeur",
    allowed: "Valeurs autorisées",
    path: "Écrit à l'adresse de bus {address}, registre {register}, depuis l'adresse source {source} ({source_text}). Relu juste après.",
    path_short: "adresse de bus {address}, registre {register}, depuis {source}",
    regulation_note: "Ce réglage modifie la régulation du chauffage : il est écrit après votre confirmation.",
    comfort_note: "Réglage de confort : écrit aussitôt et relu.",
    writing: "Écriture…",
    written_line: "{before} → {after}{frame} : {result}",
    not_written: "Non écrit : {message}",
    not_offered_writes_disabled: "l'écriture n'est pas activée dans les options",
    not_offered: "non proposé sur cette installation : {reason}",
    switch_off_hint: "L'interrupteur d'écriture est éteint : allumez-le pour écrire.",
    edit_days: "Modifier",
    write_days: "Écrire les jours modifiés",
    discard: "Abandonner les modifications",
    copy_to: "Copier vers",
    copy: "Copier",
    cost: "{days} jours modifiés : jusqu'à {writes} écritures (seuls les créneaux changés sont écrits) ; {used} sur {max} cette heure",
    cost_one: "1 jour modifié : jusqu'à {writes} écritures (seuls les créneaux changés sont écrits) ; {used} sur {max} cette heure",
    interrupted: "pas de réponse de Home Assistant (connexion interrompue) : l'écriture a pu partir ou non ; vérifiez la valeur relue",
    drag_hint: "Saisissez les plages, ou glissez sur la barre pour en ajouter une au quart d'heure ; un clic sur une plage la retire.",
    day_format: "écrivez HH:MM-HH:MM, trois plages au plus, ou -",
    day_quarter: "les heures doivent être des quarts d'heure, de 00:00 à 24:00",
    day_order: "une plage doit finir après son début",
    day_too_many: "trois plages au plus",
    day_overlap: "les plages ne doivent pas se chevaucher",
    set_clock: "Mettre à l'heure",
    options: "Options",
    clock_confirm: "Enverra l'heure de Home Assistant à la seconde 00 de la minute suivante ({send_at}), à l'adresse de bus fe depuis l'adresse source 31. Si le bus n'est pas libre dans les {late} s après la seconde 00, rien n'est envoyé.",
    clock_sent: "Envoyé {requested} ({frame}) : {result}",
    clock_current: "Horloge maîtresse maintenant : {current}",
    col_device: "Appareil",
    col_menu: "Menu",
    col_label: "Réglage",
    col_value: "Valeur",
    col_unit: "Unité",
    col_range: "Plage (pas) ou choix",
    col_writable: "Inscriptible",
    col_code: "Code constructeur",
    col_scheme: "Numérotation du code",
    code: "Code",
    code_title: "{scheme}, document {document}",
    sort_by_code: "Trier par code constructeur",
    report_codes: "Codes constructeur : {schemes}.",
    report: "Rapport imprimable",
    export_csv: "Exporter en CSV",
    report_title: "Réglages de l'installation",
    report_subtitle: "{date} · définitions {version} · lus par l'intégration Weishaupt de Home Assistant",
    report_no_factory: "Valeurs d'usine : les définitions ne les donnent pas encore. Une valeur vide n'était pas lue au moment du rapport.",
    report_blocked: "Le navigateur a bloqué la fenêtre du rapport : autorisez les fenêtres pour Home Assistant et réessayez.",
    faults: "Défauts",
    fault_history: "Mémoire de défauts",
    fault_counters: "Compteurs de défauts",
    fault_log: "Journal de défauts du manager système (entrée sélectionnée)",
    fault_code: "Code",
    fault_text: "Texte",
    fault_slot: "Emplacement",
    fault_values: "Valeurs enregistrées avec lui",
    fault_number: "Défaut",
    fault_count: "Nombre",
    fault_none: "aucun défaut enregistré",
    fault_unordered: "Ordre inconnu : le pointeur de la dernière entrée n'est pas lu.",
    fault_no_time: "La chaudière n'enregistre pas d'heure avec une entrée.",
    fault_log_fields: "Entrée {id} : code {code}, type {type}, origine {device}, {time}",
    fault_log_hint: "Le tableau de commande du manager système choisit l'entrée affichée ; en choisir une autre est une écriture, que le panneau ne fait pas.",
    faults_unread: "{n} de ces messages ne sont lus par aucune entité activée.",
    faults_read_once: "Lus une fois à la demande : pas tenus à jour tant que leurs entités ne sont pas activées.",
    read_nothing: "Rien à demander : ces messages sont déjà lus par des entités activées ou en attente.",
    card_name: "Programme hebdomadaire Weishaupt",
    card_description: "La grille de la semaine d'un programme hebdomadaire d'un régulateur Weishaupt.",
    card_no_entity: "Choisissez un capteur de programme de l'intégration Weishaupt dans les réglages de la carte.",
    card_missing: "{entity} n'existe pas ou est désactivé : activez-le dans Paramètres → Entités (les capteurs de programme sont créés désactivés).",
    card_unavailable: "{entity} est indisponible : ebusd ou le régulateur ne répond pas.",
    card_unread: "pas encore lu",
    card_editor_entity: "Capteur de programme",
    card_editor_title: "Titre (facultatif)",
    card_editor_today: "Marquer aujourd'hui",
    card_editor_hint: "Les capteurs de programme sont créés désactivés : un programme absent de la liste s'active dans Paramètres → Entités.",
    card_edit: "Modifier",
    card_edited_on: "Lu dans la mémoire de {device} : modifiez ce programme là-bas.",
    edited_on_program: "Lu dans la mémoire de {device} : modifiez {program} de {device} ; une modification envoyée ici serait acquittée puis perdue.",
    edited_on_setting: "tenu par {device} : à modifier là-bas",
    stored_only_badge: "mémorisé uniquement",
    stored_only_note: "Mémorisé dans cet appareil uniquement : non suivi par l'installation (l'ECS suit le manager de cascade).",
    card_type_hint: "Saisissez jusqu'à trois plages par jour, HH:MM-HH:MM, ou - pour aucune ; seuls les jours modifiés sont écrits.",
    card_edit_admin: "Les jours sont modifiés par les administrateurs, ici ou dans le panneau Weishaupt.",
    card_not_writable: "Ce programme n'est pas prouvé inscriptible sur son appareil : lecture seule.",
    card_writing_day: "{day} : écriture…",
    card_written_day: "{day} : écrit et relu",
    card_failed_day: "{day} : non écrit : {message}",
    card_no_switch: "L'écriture n'est pas activée dans les options de l'intégration.",
    read_queued_one: "1 requête en file (environ {s} s).",
    read_queued_n: "{n} requêtes en file (environ {s} s).",
    read_after_first_pass: "Elles passent après la première lecture qui suit un démarrage : {n} lectures encore dues, {wait}.",
    read_after_queue: "Elles passent après {n} lectures déjà dues, {wait}.",
    about_s: "environ {n} s",
    about_min: "environ {n} min",
    read_scope_menu: "Lire ce menu une fois",
    read_scope_device: "Lire cet appareil une fois",
    read_scope_all: "Tout lire une fois",
    read_scope_hint: "Les lignes qu'aucune entité activée ne suit sont lues une fois, au rythme du bus, après ce qu'attendent les entités.",
    read_price_one: "1 requête, {time}.",
    read_price_n: "{n} requêtes, {time}.",
    read_start: "Démarrer",
    read_stop: "Arrêter",
    dismiss: "Fermer",
    job_running: "Lecture : {done} sur {total} demandées, {read} avec une valeur.",
    job_done: "Lu une fois : {read} sur {total} avec une valeur. Pas tenu à jour : suivez une ligne pour la garder à jour.",
    job_stopped: "Arrêté : {done} sur {total} demandées, {stopped} retirées.",
    job_reload: "L'intégration a été rechargée : les lectures pas encore demandées ont été abandonnées.",
    bridge_scope_hint: "Le pont lit maintenant chaque ligne de cette portée, suivie ou non, une requête après l'autre.",
    bridge_job_done: "Lu maintenant par le pont : {read} sur {total} avec une valeur.",
    bridge_no_answer: "Le pont n'a pas répondu à temps pour {n} d'entre eux.",
    bridge_not_read: "Non lus par le pont :",
    bridge_unexplained: "{n} non lus : ce pont ne dit pas pourquoi (weishaupt2mqtt avant 0.2.0).",
    bridge_reason_read_failed: "aucune valeur valide de l'appareil",
    bridge_reason_unknown_message: "pas un message des définitions du pont",
    bridge_reason_invalid_payload: "pas un nom de message que le pont accepte",
    read_once: "lu une fois",
    follow: "Suivre",
    follow_all: "Tout suivre",
    follow_none: "Ne rien suivre",
    follow_blocked: "désactivée par son appareil",
    follow_pending: "{n} changements à appliquer : {enable} à suivre, {disable} à ne plus suivre.",
    follow_reload: "Home Assistant recharge l'intégration environ {s} s après l'activation d'une entité : le panneau se recharge avec elle, et les lectures en cours s'arrêtent.",
    follow_defaults_off: "{n} d'entre elles sont suivies par défaut (valeurs instantanées, états, compteurs) : désactivées, elles ne sont plus lues, leur historique s'arrête, et les tableaux de bord ou automatisations qui les utilisent ne les trouvent plus.",
    follow_apply: "Appliquer",
    follow_discard: "Annuler",
    follow_done: "{enabled} activées, {disabled} désactivées.",
    follow_reload_soon: "Home Assistant recharge l'intégration dans environ {s} s.",
    follow_refused: "{n} non modifiées : désactivées par leur appareil ou leur entrée, ou pas de cette intégration.",
    writes_pill_on: "Écritures : actives ({n}/{max})",
    writes_pill_off: "Écritures : verrouillées",
    open_switch: "Ouvrir l'interrupteur",
    items_count: "{n} éléments",
    items_count_one: "1 élément",
    fault_hide_zero: "Masquer les compteurs à 0 ({n})",
    fault_all_zero: "Tous les compteurs lus sont à 0.",
    copy_all: "tous les jours",
    copy_weekdays: "lundi – vendredi",
    copy_weekend: "samedi, dimanche",
    search_placeholder: "Rechercher un réglage, une sonde, un code, une clé…",
    search_clear: "Effacer",
    filter_all: "Tout",
    filter_writable: "Modifiables",
    filter_followed: "Suivis",
    filter_unread: "Non lus",
    search_results: "{n} lignes correspondantes",
    search_results_one: "1 ligne correspondante",
    search_empty: "Aucune ligne ne correspond à cette recherche.",
    bar_remove_hint: "{range} — cliquer pour retirer",
    clear_day: "Vider",
    follow_details: "Voir le détail ({n})",
    overview: "Vue d'ensemble",
    ov_title: "Vue d'ensemble de l'installation",
    ov_hint: "Les valeurs des entités telles que lues en dernier : rien n'est demandé au bus.",
    ov_boiler: "Chaudière {n}",
    ov_oil_boiler: "Chaudière fioul",
    ov_system: "Système",
    ov_hot_water: "Eau chaude sanitaire",
    ov_circuit: "Circuit de chauffage",
    ov_room: "Commande à distance",
    ov_empty: "Aucune valeur de la vue d'ensemble n'est lue : activez les entités des chaudières, du manager de cascade et des circuits.",
    ov_faults: "Défauts en cours",
    ov_no_fault: "Aucun défaut en cours.",
    ov_fault_bit: "défaut signalé",
    ov_definitions: "Définitions {version}",
    fault_banner: "Défaut sur {device} : {fault}",
    fault_banner_more: "et {n} de plus",
    fault_banner_open: "Tables de défauts",
    fault_banner_value: "Voir la valeur",
    inst_card_name: "Installation Weishaupt",
    inst_card_description: "Les chaudières, le système, l'eau chaude, les circuits et les défauts en cours d'un coup d'œil, en lecture seule.",
    inst_card_empty: "Aucune valeur de l'intégration Weishaupt n'est affichée : ses entités sont désactivées ou pas chargées.",
    inst_card_sections: "Cadres affichés",
    inst_card_faults: "Défauts en cours",
    journal: "Journal des écritures",
    journal_hint: "Chaque changement demandé depuis Home Assistant, conservé après un redémarrage (les {n} plus récents). Rien n'est demandé au bus.",
    journal_empty: "Aucun changement écrit pour l'instant.",
    journal_time: "Heure",
    journal_user: "Utilisateur",
    journal_what: "Réglage",
    journal_change: "Avant → après",
    journal_read_back: "Relu",
    journal_result: "Résultat",
    journal_frames: "Trames",
    journal_refresh: "Actualiser",
    copy_program: "Copier vers un autre programme",
    copy_program_to: "Copier cette semaine vers",
    copy_before: "Actuellement",
    copy_after: "Après la copie",
    copy_same: "inchangé",
    copy_nothing: "Les deux programmes sont déjà identiques : rien à écrire.",
    copy_over_limit: "Cette copie peut demander {writes} écritures et il en reste {left} sur {max} cette heure : rien n'est écrit. Réessayez plus tard, ou copiez moins de jours en modifiant le programme.",
    copy_write: "Écrire {n} jours",
    copy_write_one: "Écrire 1 jour",
    snapshots: "Instantanés des réglages",
    logger: "Enregistreur",
    logger_intro: "Les valeurs d'un appareil dans le temps, tirées de l'historique de Home Assistant : rien n'est demandé au bus. Une valeur a un point à chaque interrogation par l'intégration (toutes les 5 minutes par défaut) : on y voit des tendances, pas une séquence d'allumage ; un mode rapide viendra plus tard.",
    logger_device: "Appareil",
    logger_presets: "Préréglages",
    preset_gas_boiler: "Chaudière gaz",
    preset_oil_boiler: "Chaudière fioul WTC-OB",
    preset_heating_circuit: "Circuit de chauffage",
    logger_series: "Valeurs",
    logger_onoff: "Marche / arrêt",
    logger_clear: "Aucune",
    logger_period: "Période",
    logger_1h: "1 h",
    logger_6h: "6 h",
    logger_24h: "24 h",
    logger_7d: "7 jours",
    logger_custom: "Personnalisée",
    logger_from: "Du",
    logger_to: "Au",
    logger_custom_invalid: "Choisissez un début et une fin postérieure.",
    logger_refresh: "Actualiser",
    logger_csv: "Exporter en CSV",
    logger_choose: "Choisissez un préréglage ou des valeurs à tracer.",
    logger_no_channels: "Aucun appareil n'a encore de capteur suivi avec un historique : suivez-en dans les tableaux des appareils.",
    logger_no_recorder: "L'historique de Home Assistant ne répond pas (pas d'enregistreur ?) : rien à tracer.",
    logger_no_data: "Pas d'historique sur cette période pour : {names}.",
    logger_gap: "pas de données",
    logger_hourly: "Au-delà de deux jours, les nombres sont les moyennes horaires des statistiques long terme de Home Assistant, quand il en garde ; les états marche / arrêt et les capteurs sans statistiques viennent de l'historique.",
    logger_hide_hint: "Cliquez une valeur de la légende pour la masquer ou l'afficher.",
    logger_time: "Heure",
    logger_onoff_unit: "marche = 1",
    logger_hourly_mean: "moyenne horaire",
    logger_on: "marche",
    logger_off: "arrêt",
    snapshots_hint: "Un instantané garde les réglages tels qu'ils sont lus maintenant ({read} sur {total} lus), pour les comparer plus tard avec l'installation ou un autre instantané. Un réglage non lu n'y figure pas : lisez d'abord les appareils une fois pour un instantané complet. Rien n'est demandé au bus.",
    snapshot_name: "Nom",
    snapshot_take: "Prendre un instantané de {n} réglages",
    snapshots_empty: "Aucun instantané pour l'instant.",
    snapshot_count: "Réglages",
    snapshot_actions: "Actions",
    snapshot_compare: "Comparer",
    snapshot_delete: "Supprimer",
    snapshot_delete_confirm: "Supprimer définitivement",
    snapshot_comparing: "{name} comparé à",
    snapshot_with: "Comparé à",
    snapshot_now: "maintenant",
    snapshot_now_column: "Maintenant",
    snapshot_now_hint: "Maintenant : les valeurs lues par le panneau, telles que ses tableaux les montrent.",
    snapshot_differences: "{n} réglages diffèrent.",
    snapshot_differences_one: "1 réglage diffère.",
    snapshot_same: "Aucun réglage ne diffère parmi ceux lus des deux côtés.",
    snapshot_absent: "absent",
    snapshot_too_many: "{max} instantanés sont gardés : supprimez-en un avant d'en prendre un autre.",
    snapshot_not_found: "Cet instantané n'existe plus : il a été supprimé entre-temps.",
    spark_title: "Dernières 24 heures : de {min} à {max}. Ouvrir l'historique.",
    curve_status_proposed: "proposée",
    curve_status_accepted: "acceptée",
    curve_slope_chart: "La pente {slope} est hors des pentes établies sur le bus (de {low} à {high}) : cette courbe repose sur le diagramme du fabricant.",
    curve_slope_beyond_chart: "La pente {slope} est hors des pentes établies sur le bus (de {low} à {high}) et hors de celles que trace le diagramme du fabricant (de {chartLow} à {chartHigh}) : seule la plage de températures extérieures lue sur le bus est tracée, avec la formule prolongée (pointillés).",
    curve_preview_of: "Aperçu : {name}",
    curve_title: "Courbe de chauffe",
    curve_intro: "Consigne de température départ selon la température extérieure mixte, d'après la formule que donnent les définitions ({status}). La formule est empirique : comparez-la avec ce que publie la commande à distance.",
    curve_established: "établie par des lectures du bus",
    curve_chart_only: "d'après le seul diagramme du fabricant",
    curve_now: "Maintenant",
    curve_point: "Maintenant : {outside} à l'extérieur, la commande à distance publie {published}.",
    curve_gap: "La formule donne {computed} à la consigne d'ambiance en vigueur ({room}), soit {difference} K d'écart avec ce que publie la commande à distance.",
    curve_agrees: "La formule donne {computed} : à 0,5 K près de ce que publie la commande à distance.",
    curve_missing: "Pas encore lu : {inputs}.",
    curve_none: "Aucune partie de cette courbe n'est couverte par les plages de la formule (pente {slope}) : rien n'est tracé.",
    curve_preview_line: "Aperçu, rien n'est écrit : à {outside} à l'extérieur la formule donne {before} maintenant et {after} avec cette valeur.",
    curve_preview_drawn: "L'aperçu est tracé dans la courbe de chauffe ci-dessus.",
    curve_step: "Au passage de la pente 10, le diagramme du fabricant montre un saut d'environ 7 K ; que la commande à distance le fasse n'est pas établi.",
    curve_not_clamped: "Non limitée à la température départ minimale (pointillés) : la commande à distance publie des consignes en dessous.",
    curve_assumed: "supposée : la formule prolongée, ni lue sur le bus ni dans le diagramme du fabricant",
    curve_unestablished_area: "hachuré : non établi (voir plus bas)",
    curve_ne_title: "Ce que la formule n'établit pas ({n})",
    curve_ne_x_beyond_established: "Les températures extérieures au-delà de celles lues sur le bus : les parties en tirets suivent le diagramme du fabricant, lu à environ ±1 K.",
    curve_ne_slope_scaling: "Les pentes autres que {low} à {high} : la façon dont la courbe varie avec la pente repose sur le diagramme du fabricant ; une telle courbe n'est donc jamais tracée en trait plein.",
    curve_ne_jump_slope_9_5_to_10: "Le saut d'environ 7 K entre les pentes 9,5 et 10 figure dans le diagramme du fabricant, mais aucun circuit n'a été lu sous 10 : pour une pente jusqu'à 10, la courbe peut se trouver n'importe où dans la bande hachurée.",
    curve_ne_circuit_type: "Les types de circuit autres que radiateur 60 et radiateur 70 (plancher, convecteur, universel) n'ont pas été vus.",
    curve_ne_changeover: "La commutation été/hiver n'a jamais été atteinte : si et comment la commande à distance cesse de chauffer au-dessus (hachuré, côté chaud) n'est pas connu.",
    curve_ne_flow_max: "Si la consigne publiée est limitée à la température départ maximale (hachuré au-dessus) : les consignes vues sont restées en dessous.",
    curve_ne_room_influence: "L'effet de l'influence d'ambiance : elle était désactivée sur toutes les commandes à distance lues.",
    curve_ne_module_and_manager_curves: "Les courbes propres des modules de chauffage et du gestionnaire de système : avec une commande à distance, ils suivent sa consigne.",
    curve_ne_mixing_ratio: "Comment les températures extérieures actuelle et moyennée sont mélangées en température extérieure mixte, selon le type de bâtiment.",
  },
  de: {
    title: "Weishaupt",
    installation: "Anlage",
    devices: "Geräte",
    definitions: "Definitionen",
    programs: "Zeitprogramme",
    loading: "Wird geladen…",
    no_installation: "Es ist keine Weishaupt-Anlage geladen.",
    unavailable: "ebusd antwortet nicht: Die angezeigten Werte sind die zuletzt gelesenen.",
    value: "Wert",
    name: "Name",
    age: "Gelesen",
    range: "Bereich",
    write: "Schreiben",
    entity: "Entität",
    open: "Öffnen",
    comfort: "Komfort",
    regulation: "Regelung",
    read_only: "nur lesbar",
    not_loaded: "von ebusd nicht geladen",
    not_listened: "nicht gelesen: keine aktivierte Entität",
    waiting: "wartet auf den ersten Lesevorgang",
    not_available: "nicht verfügbar",
    seconds_ago: "vor {n} s",
    minutes_ago: "vor {n} min",
    hours_ago: "vor {n} h",
    days_ago: "vor {n} Tg.",
    passive: "vom Gerät gesendet",
    experimental: "experimentell: Bedeutung ungeprüft",
    clock_offset: "Uhrzeit-Master",
    clock_line: "{label}: {text}",
    clock_ahead: "{n} s vor",
    clock_behind: "{n} s nach",
    clock_on_time: "pünktlich",
    software: "Software",
    hardware: "Hardware",
    address: "Busadresse",
    in_use: "Genutzt",
    source_bundled: "mit der Integration geliefert",
    source_file: "Datei neben der Konfiguration: {file}",
    refused: "Nicht genutzte Dateien",
    mismatches: "Abweichungen gegenüber ebusd",
    named_from_metadata: "Nach den Definitionen benannte Entitäten",
    not_named: "Entitäten, die auf einen Namen warten",
    messages: "Nachrichten",
    usable: "{usable} von {messages} von ebusd wie beschrieben geladen",
    writes: "Schreiben",
    writes_off: "in den Optionen deaktiviert",
    switch_on: "Schalter ein",
    switch_off: "Schalter aus",
    capability: "Laufzeit-Prüfsumme: {value}",
    mode_follow: "folgt dem laufenden ebusd ({n} bekannt)",
    mode_pinned: "fest gewählt ({n} bekannt)",
    per_hour: "{n} von {max} in dieser Stunde",
    ebusd: "ebusd",
    unknown_addresses: "Antwortende Adressen, die keine Definition kennt",
    none: "keine",
    day_unread: "noch nicht gelesen",
    day_none: "kein Zeitbereich",
    editable: "änderbar über seine Programmtag-Entitäten",
    not_editable: "nur lesbar: auf diesem Gerät nicht als beschreibbar nachgewiesen",
    not_read_program: "von ebusd nicht geladen",
    program_not_listened: "von keiner aktivierten Entität gelesen: Lesen Sie es jetzt einmal, oder aktivieren Sie den Programmsensor, um es aktuell zu halten",
    write_hint: "Ändern Sie eine Einstellung mit ihrer Schaltfläche Ändern (der Schreibschalter muss eingeschaltet sein). Komfort: sofort geschrieben und zurückgelesen; Regelung: nach einer Bestätigung in diesem Panel. Öffnen zeigt die Entität.",
    description: "Beschreibung",
    no_sensor: "kein Sensor",
    setting_off: "aus",
    kept: "von vor dem Neuladen übernommen, wird bald neu gelesen",
    through: "über {circuit}",
    read_now: "Jetzt lesen",
    read_cost: "{n} Anfragen an den Bus, etwa {s} s, einmalig",
    read_queued: "{n} Anfragen in der Warteschlange; das Raster füllt sich, sobald sie beantwortet werden",
    readable: "{usable} von {readable} lesbaren Nachrichten von ebusd wie beschrieben geladen",
    not_usable: "Nicht gelesene Nachrichten",
    reason_write_only: "nur schreibbar",
    reason_device_absent: "Gerät nicht auf dem Bus",
    absent_circuit: "{circuit}: {n} Nachrichten, Gerät nicht auf dem Bus",
    reason_mismatch: "nicht wie beschrieben geladen",
    reason_superseded: "durch die geräteeigene Nachricht dekodiert",
    reason_not_established: "Manager und Kessel an einem Bus: nicht gesichert",
    reason_experimental: "experimentelle Lesung: nur mit den experimentellen Lesungen der Bridge",
    reason_other: "nicht gelesen",
    disabled: "deaktiviert",
    reloading: "Die Integration wurde neu geladen: wird erneut geladen…",
    read_only_settings: "Nur lesbar belassene Einstellungen",
    edit: "Ändern",
    write_now: "Schreiben",
    cancel: "Abbrechen",
    confirm: "In den Regler schreiben",
    confirm_clock: "Uhrzeit senden",
    confirm_title: "Bestätigen: {setting} — {device}",
    current: "Aktueller Wert",
    new_value: "Neuer Wert",
    allowed: "Zulässig",
    path: "Geschrieben an Busadresse {address}, Register {register}, von Quelladresse {source} ({source_text}). Direkt danach zurückgelesen.",
    path_short: "Busadresse {address}, Register {register}, von {source}",
    regulation_note: "Diese Einstellung ändert, wie die Heizung geregelt wird: Sie wird nach Ihrer Bestätigung geschrieben.",
    comfort_note: "Komforteinstellung: sofort geschrieben und zurückgelesen.",
    writing: "Wird geschrieben…",
    written_line: "{before} → {after}{frame}: {result}",
    not_written: "Nicht geschrieben: {message}",
    not_offered_writes_disabled: "das Schreiben ist in den Optionen nicht aktiviert",
    not_offered: "auf dieser Anlage nicht angeboten: {reason}",
    switch_off_hint: "Der Schreibschalter ist aus: Schalten Sie ihn ein, um zu schreiben.",
    edit_days: "Bearbeiten",
    write_days: "Geänderte Tage schreiben",
    discard: "Änderungen verwerfen",
    copy_to: "Kopieren nach",
    copy: "Kopieren",
    cost: "{days} Tage geändert: bis zu {writes} Schreibvorgänge (nur geänderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",
    cost_one: "1 Tag geändert: bis zu {writes} Schreibvorgänge (nur geänderte Heizphasen bzw. Zeitfenster werden geschrieben); {used} von {max} in dieser Stunde",
    interrupted: "keine Antwort von Home Assistant (Verbindung unterbrochen): Der Schreibvorgang wurde möglicherweise gesendet oder nicht; prüfen Sie den zurückgelesenen Wert",
    drag_hint: "Geben Sie die Zeitbereiche ein, oder ziehen Sie auf dem Balken, um einen in Viertelstunden hinzuzufügen; ein Klick auf einen Zeitbereich entfernt ihn.",
    day_format: "HH:MM-HH:MM verwenden, bis zu drei Zeitbereiche, oder -",
    day_quarter: "Zeiten müssen Viertelstunden sein, von 00:00 bis 24:00",
    day_order: "ein Zeitbereich muss nach seinem Beginn enden",
    day_too_many: "höchstens drei Zeitbereiche",
    day_overlap: "Zeitbereiche dürfen sich nicht überschneiden",
    set_clock: "Uhr stellen",
    options: "Optionen",
    clock_confirm: "Sendet die Uhrzeit von Home Assistant bei Sekunde 00 der nächsten Minute ({send_at}) an Busadresse fe von Quelladresse 31. Ist der Bus nicht innerhalb von {late} s nach Sekunde 00 frei, wird nichts gesendet.",
    clock_sent: "{requested} gesendet ({frame}): {result}",
    clock_current: "Uhrzeit-Master jetzt: {current}",
    col_device: "Gerät",
    col_menu: "Menü",
    col_label: "Einstellung",
    col_value: "Wert",
    col_unit: "Einheit",
    col_range: "Bereich (Schrittweite) oder Auswahl",
    col_writable: "Beschreibbar",
    col_code: "Herstellercode",
    col_scheme: "Code-Schema",
    code: "Code",
    code_title: "{scheme}, Dokument {document}",
    sort_by_code: "Nach Herstellercode sortieren",
    report_codes: "Herstellercodes: {schemes}.",
    report: "Druckbarer Bericht",
    export_csv: "CSV exportieren",
    report_title: "Einstellungen der Anlage",
    report_subtitle: "{date} · Definitionen {version} · gelesen von der Weishaupt-Integration von Home Assistant",
    report_no_factory: "Werkseinstellungen: Die Definitionen enthalten sie noch nicht. Ein leerer Wert wurde beim Erstellen des Berichts nicht gelesen.",
    report_blocked: "Der Browser hat das Berichtsfenster blockiert: Erlauben Sie Pop-ups für Home Assistant und versuchen Sie es erneut.",
    faults: "Fehler",
    fault_history: "Fehlerspeicher",
    fault_counters: "Fehlerzähler",
    fault_log: "Fehlerhistorie des Kaskadenmanagers (ausgewählter Eintrag)",
    fault_code: "Code",
    fault_text: "Text",
    fault_slot: "Speicherplatz",
    fault_values: "Mit ihm gespeicherte Werte",
    fault_number: "Fehlernummer",
    fault_count: "Anzahl",
    fault_none: "kein Fehler gespeichert",
    fault_unordered: "Reihenfolge unbekannt: Der Zeiger auf den letzten Eintrag wird nicht gelesen.",
    fault_no_time: "Der Kessel speichert zu einem Eintrag keine Uhrzeit.",
    fault_log_fields: "Eintrag {id}: Code {code}, Fehlerart {type}, Fehlerquelle {device}, {time}",
    fault_log_hint: "Die Bedieneinheit des Kaskadenmanagers wählt den angezeigten Eintrag aus; einen anderen auszuwählen ist ein Schreibvorgang, den das Panel nicht ausführt.",
    faults_unread: "{n} dieser Nachrichten werden von keiner aktivierten Entität gelesen.",
    faults_read_once: "Einmal auf Anforderung gelesen: nicht aktuell gehalten, solange ihre Entitäten nicht aktiviert sind.",
    read_nothing: "Nichts anzufragen: Diese Nachrichten werden bereits von aktivierten Entitäten gelesen oder warten.",
    card_name: "Weishaupt-Zeitprogramm",
    card_description: "Das Wochenraster eines Zeitprogramms eines Weishaupt-Reglers.",
    card_no_entity: "Wählen Sie in den Einstellungen der Karte einen Programmsensor der Weishaupt-Integration.",
    card_missing: "{entity} existiert nicht oder ist deaktiviert: Aktivieren Sie sie unter Einstellungen → Entitäten (Programmsensoren werden deaktiviert angelegt).",
    card_unavailable: "{entity} ist nicht verfügbar: ebusd oder der Regler antwortet nicht.",
    card_unread: "noch nicht gelesen",
    card_editor_entity: "Programmsensor",
    card_editor_title: "Titel (optional)",
    card_editor_today: "Heute markieren",
    card_editor_hint: "Programmsensoren werden deaktiviert angelegt: Ein hier nicht aufgeführtes Programm wird unter Einstellungen → Entitäten aktiviert.",
    card_edit: "Bearbeiten",
    card_edited_on: "Aus dem Speicher von {device} gelesen: Ändern Sie dieses Programm dort.",
    edited_on_program: "Aus dem Speicher von {device} gelesen: Ändern Sie {program} von {device}; eine hier gesendete Änderung würde quittiert und ginge verloren.",
    edited_on_setting: "von {device} geführt: dort zu ändern",
    stored_only_badge: "nur gespeichert",
    stored_only_note: "Nur in diesem Gerät gespeichert: von der Anlage nicht befolgt (Warmwasser folgt dem Kaskadenmanager).",
    card_type_hint: "Geben Sie bis zu drei Zeitbereiche pro Tag ein, HH:MM-HH:MM, oder - für keinen; nur geänderte Tage werden geschrieben.",
    card_edit_admin: "Tage werden von Administratoren geändert, hier oder im Weishaupt-Panel.",
    card_not_writable: "Dieses Programm ist auf seinem Gerät nicht als beschreibbar nachgewiesen: nur lesbar.",
    card_writing_day: "{day}: wird geschrieben…",
    card_written_day: "{day}: geschrieben und zurückgelesen",
    card_failed_day: "{day}: nicht geschrieben: {message}",
    card_no_switch: "Das Schreiben ist in den Optionen der Integration nicht aktiviert.",
    read_queued_one: "1 Anfrage in der Warteschlange (etwa {s} s).",
    read_queued_n: "{n} Anfragen in der Warteschlange (etwa {s} s).",
    read_after_first_pass: "Sie kommen nach dem ersten Durchlauf, der auf einen Start folgt: {n} Lesevorgänge noch ausstehend, {wait}.",
    read_after_queue: "Sie kommen nach {n} bereits ausstehenden Lesevorgängen, {wait}.",
    about_s: "etwa {n} s",
    about_min: "etwa {n} min",
    read_scope_menu: "Dieses Menü einmal lesen",
    read_scope_device: "Dieses Gerät einmal lesen",
    read_scope_all: "Alles einmal lesen",
    read_scope_hint: "Zeilen, die keine aktivierte Entität mitliest, werden einmal gelesen, im Takt des Busses, nach dem, worauf die Entitäten warten.",
    read_price_one: "1 Anfrage, {time}.",
    read_price_n: "{n} Anfragen, {time}.",
    read_start: "Starten",
    read_stop: "Stoppen",
    dismiss: "Schließen",
    job_running: "Lesen: {done} von {total} angefragt, {read} mit Wert.",
    job_done: "Einmal gelesen: {read} von {total} mit Wert. Nicht aktuell gehalten: Lesen Sie eine Zeile mit, um sie aktuell zu halten.",
    job_stopped: "Gestoppt: {done} von {total} angefragt, {stopped} zurückgezogen.",
    job_reload: "Die Integration wurde neu geladen: Die noch nicht angefragten Lesevorgänge wurden verworfen.",
    bridge_scope_hint: "Die Brücke liest jetzt jede Zeile dieses Bereichs, mitgelesen oder nicht, eine Anfrage nach der anderen.",
    bridge_job_done: "Jetzt von der Brücke gelesen: {read} von {total} mit einem Wert.",
    bridge_no_answer: "Die Brücke hat für {n} davon nicht rechtzeitig geantwortet.",
    bridge_not_read: "Von der Brücke nicht gelesen:",
    bridge_unexplained: "{n} nicht gelesen: Diese Brücke sagt nicht, warum (weishaupt2mqtt vor 0.2.0).",
    bridge_reason_read_failed: "kein gültiger Wert vom Gerät",
    bridge_reason_unknown_message: "keine Nachricht der Definitionen der Brücke",
    bridge_reason_invalid_payload: "kein Nachrichtenname, den die Brücke annimmt",
    read_once: "einmal gelesen",
    follow: "Mitlesen",
    follow_all: "Alle mitlesen",
    follow_none: "Keine mitlesen",
    follow_blocked: "von ihrem Gerät deaktiviert",
    follow_pending: "{n} Änderungen anzuwenden: {enable} mitlesen, {disable} nicht mehr mitlesen.",
    follow_reload: "Home Assistant lädt die Integration etwa {s} s nach dem Aktivieren einer Entität neu: Das Panel lädt mit ihr neu, und laufende Lesevorgänge werden gestoppt.",
    follow_defaults_off: "{n} davon werden standardmäßig mitgelesen (Live-Werte, Zustände, Zähler): Deaktiviert werden sie nicht mehr gelesen, ihr Verlauf endet, und Dashboards oder Automationen, die sie verwenden, finden sie nicht mehr.",
    follow_apply: "Anwenden",
    follow_discard: "Verwerfen",
    follow_done: "{enabled} aktiviert, {disabled} deaktiviert.",
    follow_reload_soon: "Home Assistant lädt die Integration in etwa {s} s neu.",
    follow_refused: "{n} nicht geändert: von ihrem Gerät oder Konfigurationseintrag deaktiviert oder nicht von dieser Integration.",
    writes_pill_on: "Schreiben: ein ({n}/{max})",
    writes_pill_off: "Schreiben: gesperrt",
    open_switch: "Schreibschalter öffnen",
    items_count: "{n} Elemente",
    items_count_one: "1 Element",
    fault_hide_zero: "Nullzähler ausblenden ({n})",
    fault_all_zero: "Alle gelesenen Zähler stehen auf 0.",
    copy_all: "jeden Tag",
    copy_weekdays: "Montag – Freitag",
    copy_weekend: "Samstag, Sonntag",
    search_placeholder: "Einstellungen, Sensoren, Codes, Schlüssel suchen…",
    search_clear: "Leeren",
    filter_all: "Alle",
    filter_writable: "Beschreibbar",
    filter_followed: "Mitgelesen",
    filter_unread: "Ungelesen",
    search_results: "{n} passende Zeilen",
    search_results_one: "1 passende Zeile",
    search_empty: "Keine Zeile passt zu dieser Suche.",
    bar_remove_hint: "{range} — zum Entfernen klicken",
    clear_day: "Leeren",
    follow_details: "Details anzeigen ({n})",
    overview: "Übersicht",
    ov_title: "Anlagenübersicht",
    ov_hint: "Die Werte der Entitäten wie zuletzt gelesen: Es wird nichts vom Bus angefragt.",
    ov_boiler: "Kessel {n}",
    ov_oil_boiler: "Öl-Brennwertkessel",
    ov_system: "System",
    ov_hot_water: "Warmwasser",
    ov_circuit: "Heizkreis",
    ov_room: "Fernbedienstation",
    ov_empty: "Kein Wert der Übersicht wird gelesen: Aktivieren Sie die Entitäten der Kessel, des Kaskadenmanagers und der Heizkreise.",
    ov_faults: "Anstehende Fehler",
    ov_no_fault: "Kein Fehler steht an.",
    ov_fault_bit: "Fehler gemeldet",
    ov_definitions: "Definitionen {version}",
    fault_banner: "Fehler an {device}: {fault}",
    fault_banner_more: "und {n} weitere",
    fault_banner_open: "Fehlertabellen",
    fault_banner_value: "Wert anzeigen",
    inst_card_name: "Weishaupt-Anlage",
    inst_card_description: "Die Kessel, das System, Warmwasser, Heizkreise und anstehende Fehler auf einen Blick, nur lesend.",
    inst_card_empty: "Es wird kein Wert der Weishaupt-Integration angezeigt: Ihre Entitäten sind deaktiviert oder nicht geladen.",
    inst_card_sections: "Angezeigte Felder",
    inst_card_faults: "Anstehende Fehler",
    journal: "Schreibjournal",
    journal_hint: "Jede von Home Assistant angeforderte Änderung, über Neustarts hinweg aufbewahrt (die neuesten {n}). Es wird nichts vom Bus angefragt.",
    journal_empty: "Noch keine Änderung geschrieben.",
    journal_time: "Zeit",
    journal_user: "Benutzer",
    journal_what: "Einstellung",
    journal_change: "Vorher → nachher",
    journal_read_back: "Zurückgelesen",
    journal_result: "Ergebnis",
    journal_frames: "Telegramme",
    journal_refresh: "Aktualisieren",
    copy_program: "In ein anderes Programm kopieren",
    copy_program_to: "Diese Woche kopieren nach",
    copy_before: "Jetzt",
    copy_after: "Nach dem Kopieren",
    copy_same: "unverändert",
    copy_nothing: "Die beiden Programme sind bereits gleich: nichts zu schreiben.",
    copy_over_limit: "Dieses Kopieren kann {writes} Schreibvorgänge erfordern, und {left} von {max} sind in dieser Stunde übrig: Es wird nichts geschrieben. Versuchen Sie es später erneut, oder kopieren Sie weniger Tage, indem Sie das Programm bearbeiten.",
    copy_write: "{n} Tage schreiben",
    copy_write_one: "1 Tag schreiben",
    snapshots: "Momentaufnahmen der Einstellungen",
    logger: "Datenlogger",
    logger_intro: "Werte eines Geräts über die Zeit, aus dem Verlauf von Home Assistant: vom Bus wird nichts abgefragt. Ein Wert hat einen Punkt bei jeder Abfrage durch die Integration (standardmäßig alle 5 Minuten): das zeigt Verläufe, keine Zündsequenz; ein schneller Modus folgt später.",
    logger_device: "Gerät",
    logger_presets: "Vorlagen",
    preset_gas_boiler: "Gaskessel",
    preset_oil_boiler: "Ölkessel WTC-OB",
    preset_heating_circuit: "Heizkreis",
    logger_series: "Werte",
    logger_onoff: "Ein / Aus",
    logger_clear: "Keine",
    logger_period: "Zeitraum",
    logger_1h: "1 h",
    logger_6h: "6 h",
    logger_24h: "24 h",
    logger_7d: "7 Tage",
    logger_custom: "Benutzerdefiniert",
    logger_from: "Von",
    logger_to: "Bis",
    logger_custom_invalid: "Wählen Sie einen Beginn und ein späteres Ende.",
    logger_refresh: "Aktualisieren",
    logger_csv: "Als CSV exportieren",
    logger_choose: "Wählen Sie eine Vorlage oder Werte zum Darstellen.",
    logger_no_channels: "Noch kein Gerät hat einen verfolgten Sensor mit Verlauf: verfolgen Sie welche in den Gerätetabellen.",
    logger_no_recorder: "Der Verlauf von Home Assistant antwortet nicht (kein Recorder?): nichts darzustellen.",
    logger_no_data: "Kein Verlauf in diesem Zeitraum für: {names}.",
    logger_gap: "keine Daten",
    logger_hourly: "Über mehr als zwei Tage sind Zahlen die Stundenmittel der Langzeitstatistik von Home Assistant, wo sie geführt wird; Ein/Aus-Zustände und Sensoren ohne Statistik kommen aus dem Verlauf.",
    logger_hide_hint: "Klicken Sie einen Wert in der Legende an, um ihn aus- oder einzublenden.",
    logger_time: "Zeit",
    logger_onoff_unit: "ein = 1",
    logger_hourly_mean: "Stundenmittel",
    logger_on: "ein",
    logger_off: "aus",
    snapshots_hint: "Eine Momentaufnahme bewahrt die Einstellungen wie jetzt gelesen ({read} von {total} gelesen), um sie später mit der Anlage oder einer anderen Momentaufnahme zu vergleichen. Eine nicht gelesene Einstellung ist nicht darin enthalten: Lesen Sie die Geräte zuerst einmal für eine vollständige Momentaufnahme. Es wird nichts vom Bus angefragt.",
    snapshot_name: "Name",
    snapshot_take: "Momentaufnahme von {n} Einstellungen erstellen",
    snapshots_empty: "Noch keine Momentaufnahme.",
    snapshot_count: "Einstellungen",
    snapshot_actions: "Aktionen",
    snapshot_compare: "Vergleichen",
    snapshot_delete: "Löschen",
    snapshot_delete_confirm: "Endgültig löschen",
    snapshot_comparing: "{name} verglichen mit",
    snapshot_with: "Verglichen mit",
    snapshot_now: "jetzt",
    snapshot_now_column: "Jetzt",
    snapshot_now_hint: "Jetzt: die Werte, die das Panel gelesen hat, wie in seinen Tabellen angezeigt.",
    snapshot_differences: "{n} Einstellungen weichen ab.",
    snapshot_differences_one: "1 Einstellung weicht ab.",
    snapshot_same: "Keine Einstellung weicht ab unter denen, die in beiden gelesen wurden.",
    snapshot_absent: "nicht enthalten",
    snapshot_too_many: "Es werden {max} Momentaufnahmen aufbewahrt: Löschen Sie eine, bevor Sie eine weitere erstellen.",
    snapshot_not_found: "Diese Momentaufnahme existiert nicht mehr: Sie wurde inzwischen gelöscht.",
    spark_title: "Letzte 24 Stunden: {min} bis {max}. Verlauf öffnen.",
    curve_status_proposed: "vorgeschlagen",
    curve_status_accepted: "angenommen",
    curve_slope_chart: "Die Steilheit {slope} liegt außerhalb der am Bus belegten Steilheiten ({low} bis {high}): Diese Kennlinie beruht auf dem Diagramm des Herstellers.",
    curve_slope_beyond_chart: "Die Steilheit {slope} liegt außerhalb der am Bus belegten Steilheiten ({low} bis {high}) und außerhalb derer, die das Diagramm des Herstellers zeichnet ({chartLow} bis {chartHigh}): Gezeichnet wird nur der am Bus gelesene Bereich der Außentemperaturen, mit der fortgesetzten Formel (gepunktet).",
    curve_preview_of: "Vorschau: {name}",
    curve_title: "Heizkennlinie",
    curve_intro: "Vorlaufsollwert über der Außentemperatur gemischt, nach der Formel der Definitionen ({status}). Die Formel ist empirisch: Vergleichen Sie sie mit dem, was die Fernbedienstation sendet.",
    curve_established: "durch Ablesungen am Bus belegt",
    curve_chart_only: "nur aus dem Diagramm des Herstellers",
    curve_now: "Jetzt",
    curve_point: "Jetzt: {outside} außen, die Fernbedienstation sendet {published}.",
    curve_gap: "Die Formel ergibt {computed} bei der aktuellen Raumsolltemperatur ({room}), {difference} K Abweichung von dem, was die Fernbedienstation sendet.",
    curve_agrees: "Die Formel ergibt {computed}: höchstens 0,5 K Abweichung von dem, was die Fernbedienstation sendet.",
    curve_missing: "Noch nicht gelesen: {inputs}.",
    curve_none: "Kein Teil dieser Kennlinie liegt in den Bereichen der Formel (Steilheit {slope}): Es wird nichts gezeichnet.",
    curve_preview_line: "Vorschau, nichts geschrieben: Bei {outside} außen ergibt die Formel jetzt {before} und mit diesem Wert {after}.",
    curve_preview_drawn: "Die Vorschau ist in der Heizkennlinie oben gezeichnet.",
    curve_step: "Beim Übergang über die Steilheit 10 zeigt das Diagramm des Herstellers einen Sprung von etwa 7 K; ob die Fernbedienstation ihn macht, ist nicht belegt.",
    curve_not_clamped: "Nicht auf die minimale Vorlauftemperatur begrenzt (gepunktete Linie): Die Fernbedienstation sendet Sollwerte darunter.",
    curve_assumed: "angenommen: die Formel fortgesetzt, weder am Bus gelesen noch im Diagramm des Herstellers",
    curve_unestablished_area: "schraffiert: nicht belegt (siehe unten)",
    curve_ne_title: "Was die Formel nicht belegt ({n})",
    curve_ne_x_beyond_established: "Außentemperaturen jenseits der am Bus gelesenen: Die gestrichelten Teile folgen dem Diagramm des Herstellers, auf etwa ±1 K abgelesen.",
    curve_ne_slope_scaling: "Andere Steilheiten als {low} bis {high}: Wie sich die Kennlinie mit der Steilheit ändert, beruht auf dem Diagramm des Herstellers; eine solche Kennlinie wird daher nie durchgezogen gezeichnet.",
    curve_ne_jump_slope_9_5_to_10: "Der Sprung von etwa 7 K zwischen den Steilheiten 9,5 und 10 steht im Diagramm des Herstellers, aber kein Kreis wurde unter 10 gelesen: Bei einer Steilheit bis 10 kann die Kennlinie irgendwo im schraffierten Band liegen.",
    curve_ne_circuit_type: "Andere Kreisarten als Radiator 60 und Radiator 70 (Fußboden, Konvektor, universell) wurden nicht gesehen.",
    curve_ne_changeover: "Die Sommer-/Winter-Umschaltung wurde nie erreicht: Ob und wie die Fernbedienstation darüber das Heizen beendet (schraffiert, wärmere Seite), ist nicht bekannt.",
    curve_ne_flow_max: "Ob der gesendete Sollwert auf die maximale Vorlauftemperatur begrenzt wird (darüber schraffiert): Die gesehenen Sollwerte blieben darunter.",
    curve_ne_room_influence: "Die Wirkung des Raumeinflusses: Er war an allen gelesenen Fernbedienstationen ausgeschaltet.",
    curve_ne_module_and_manager_curves: "Die eigenen Kennlinien der Heizungsmodule und des Systemmanagers: Mit einer Fernbedienstation folgen sie deren Sollwert.",
    curve_ne_mixing_ratio: "Wie die aktuelle und die gemittelte Außentemperatur je nach Gebäudeart zum Wert „Außentemperatur gemischt“ zusammengeführt werden.",
  },
  nl: {
    title: "Weishaupt",
    installation: "Installatie",
    devices: "Apparaten",
    definitions: "Definities",
    programs: "Tijdprogramma's",
    loading: "Laden…",
    no_installation: "Er is geen Weishaupt-installatie geladen.",
    unavailable: "ebusd antwoordt niet: de getoonde waarden zijn de laatst gelezen waarden.",
    value: "Waarde",
    name: "Naam",
    age: "Gelezen",
    range: "Bereik",
    write: "Schrijven",
    entity: "Entiteit",
    open: "Openen",
    comfort: "comfort",
    regulation: "regeling",
    read_only: "alleen lezen",
    not_loaded: "niet geladen door ebusd",
    not_listened: "niet gelezen: geen ingeschakelde entiteit",
    waiting: "wacht op de eerste lezing",
    not_available: "niet beschikbaar",
    seconds_ago: "{n} s geleden",
    minutes_ago: "{n} min geleden",
    hours_ago: "{n} u geleden",
    days_ago: "{n} d geleden",
    passive: "verzonden door het apparaat",
    experimental: "experimenteel: betekenis niet geverifieerd",
    clock_offset: "Klokmaster",
    clock_line: "{label}: {text}",
    clock_ahead: "{n} s voor",
    clock_behind: "{n} s achter",
    clock_on_time: "op tijd",
    software: "Software",
    hardware: "Hardware",
    address: "Busadres",
    in_use: "In gebruik",
    source_bundled: "meegeleverd met de integratie",
    source_file: "bestand naast de configuratie: {file}",
    refused: "Niet gebruikte bestanden",
    mismatches: "Verschillen met ebusd",
    named_from_metadata: "Entiteiten benoemd volgens de definities",
    not_named: "Entiteiten die op een naam wachten",
    messages: "Berichten",
    usable: "{usable} van {messages} door ebusd geladen zoals beschreven",
    writes: "Schrijven",
    writes_off: "uitgeschakeld in de opties",
    switch_on: "schakelaar aan",
    switch_off: "schakelaar uit",
    capability: "runtime-checksum: {value}",
    mode_follow: "volgt de draaiende ebusd ({n} bekend)",
    mode_pinned: "vastgezet ({n} bekend)",
    per_hour: "{n} van {max} dit uur",
    ebusd: "ebusd",
    unknown_addresses: "Antwoordende adressen die geen enkele definitie kent",
    none: "geen",
    day_unread: "nog niet gelezen",
    day_none: "geen tijdvak",
    editable: "wijzigbaar via de entiteiten van zijn programmadagen",
    not_editable: "alleen lezen: niet bewezen beschrijfbaar op dit apparaat",
    not_read_program: "niet geladen door ebusd",
    program_not_listened: "door geen enkele ingeschakelde entiteit gelezen: lees het nu één keer, of schakel de programmasensor in om het actueel te houden",
    write_hint: "Wijzig een instelling met haar knop Wijzigen (de schrijfschakelaar moet aan staan). Comfort: meteen geschreven en teruggelezen; regeling: na een bevestiging in dit paneel. Openen toont de entiteit.",
    description: "Beschrijving",
    no_sensor: "geen sensor",
    setting_off: "uit",
    kept: "behouden van vóór de herlading, wordt binnenkort opnieuw gelezen",
    through: "via {circuit}",
    read_now: "Nu lezen",
    read_cost: "{n} aanvragen naar de bus, ongeveer {s} s, één keer",
    read_queued: "{n} aanvragen in de wachtrij; het raster vult zich naarmate ze beantwoord worden",
    readable: "{usable} van {readable} leesbare berichten door ebusd geladen zoals beschreven",
    not_usable: "Niet gelezen berichten",
    reason_write_only: "alleen schrijven",
    reason_device_absent: "apparaat niet op de bus",
    absent_circuit: "{circuit}: {n} berichten, apparaat niet op de bus",
    reason_mismatch: "niet geladen zoals beschreven",
    reason_superseded: "gedecodeerd door het eigen bericht van het apparaat",
    reason_not_established: "manager en ketel op één bus: niet vastgesteld",
    reason_experimental: "experimentele uitlezing: alleen met de experimentele uitlezingen van de bridge",
    reason_other: "niet gelezen",
    disabled: "uitgeschakeld",
    reloading: "De integratie werd herladen: opnieuw laden…",
    read_only_settings: "Instellingen die alleen leesbaar blijven",
    edit: "Wijzigen",
    write_now: "Schrijven",
    cancel: "Annuleren",
    confirm: "Naar de regelaar schrijven",
    confirm_clock: "De tijd versturen",
    confirm_title: "Bevestigen: {setting} — {device}",
    current: "Huidige waarde",
    new_value: "Nieuwe waarde",
    allowed: "Toegelaten",
    path: "Geschreven naar busadres {address}, register {register}, vanaf bronadres {source} ({source_text}). Direct daarna teruggelezen.",
    path_short: "busadres {address}, register {register}, vanaf {source}",
    regulation_note: "Deze instelling wijzigt hoe de verwarming geregeld wordt: ze wordt geschreven na uw bevestiging.",
    comfort_note: "Comfortinstelling: meteen geschreven en teruggelezen.",
    writing: "Schrijven…",
    written_line: "{before} → {after}{frame}: {result}",
    not_written: "Niet geschreven: {message}",
    not_offered_writes_disabled: "schrijven is niet ingeschakeld in de opties",
    not_offered: "niet aangeboden op deze installatie: {reason}",
    switch_off_hint: "De schrijfschakelaar staat uit: zet hem aan om te schrijven.",
    edit_days: "Bewerken",
    write_days: "De gewijzigde dagen schrijven",
    discard: "Wijzigingen verwerpen",
    copy_to: "Kopiëren naar",
    copy: "Kopiëren",
    cost: "{days} dagen gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",
    cost_one: "1 dag gewijzigd: tot {writes} schrijfbewerkingen (alleen gewijzigde tijdvensters worden geschreven); {used} van {max} dit uur",
    interrupted: "geen antwoord van Home Assistant (verbinding onderbroken): de schrijfbewerking is misschien wel, misschien niet verstuurd; controleer de teruggelezen waarde",
    drag_hint: "Typ de tijdvakken, of sleep over de balk om er een toe te voegen in kwartieren; een klik op een tijdvak verwijdert het.",
    day_format: "gebruik HH:MM-HH:MM, tot drie tijdvakken, of -",
    day_quarter: "tijden moeten kwartieren zijn, van 00:00 tot 24:00",
    day_order: "een tijdvak moet na zijn begin eindigen",
    day_too_many: "hoogstens drie tijdvakken",
    day_overlap: "tijdvakken mogen niet overlappen",
    set_clock: "De klok instellen",
    options: "Opties",
    clock_confirm: "Zal de tijd van Home Assistant versturen op seconde 00 van de volgende minuut ({send_at}), naar busadres fe vanaf bronadres 31. Als de bus niet binnen {late} s na seconde 00 vrij is, wordt er niets verstuurd.",
    clock_sent: "{requested} verstuurd ({frame}): {result}",
    clock_current: "Klokmaster nu: {current}",
    col_device: "Apparaat",
    col_menu: "Menu",
    col_label: "Instelling",
    col_value: "Waarde",
    col_unit: "Eenheid",
    col_range: "Bereik (stap) of keuzes",
    col_writable: "Beschrijfbaar",
    col_code: "Fabrikantcode",
    col_scheme: "Codeschema",
    code: "Code",
    code_title: "{scheme}, document {document}",
    sort_by_code: "Sorteren op fabrikantcode",
    report_codes: "Fabrikantcodes: {schemes}.",
    report: "Afdrukbaar rapport",
    export_csv: "CSV exporteren",
    report_title: "Instellingen van de installatie",
    report_subtitle: "{date} · definities {version} · gelezen door de Weishaupt-integratie van Home Assistant",
    report_no_factory: "Fabriekswaarden: de definities bevatten ze nog niet. Een lege waarde werd niet gelezen toen het rapport werd opgesteld.",
    report_blocked: "De browser heeft het rapportvenster geblokkeerd: sta pop-ups toe voor Home Assistant en probeer het opnieuw.",
    faults: "Fouten",
    fault_history: "Foutgeheugen",
    fault_counters: "Foutentellers",
    fault_log: "Foutenhistoriek van de cascademanager (geselecteerde vermelding)",
    fault_code: "Code",
    fault_text: "Tekst",
    fault_slot: "Plaats",
    fault_values: "Waarden die ermee opgeslagen zijn",
    fault_number: "Fout",
    fault_count: "Aantal",
    fault_none: "geen fout opgeslagen",
    fault_unordered: "Volgorde onbekend: de schrijfwijzer naar de laatste vermelding wordt niet gelezen.",
    fault_no_time: "De ketel slaat bij een vermelding geen tijd op.",
    fault_log_fields: "Vermelding {id}: code {code}, type {type}, foutbron {device}, {time}",
    fault_log_hint: "De bedieningseenheid van de cascademanager selecteert de getoonde vermelding; een andere selecteren is een schrijfbewerking, die het paneel niet uitvoert.",
    faults_unread: "{n} van deze berichten worden door geen enkele ingeschakelde entiteit gelezen.",
    faults_read_once: "Eén keer op aanvraag gelezen: niet actueel gehouden tenzij hun entiteiten ingeschakeld zijn.",
    read_nothing: "Niets aan te vragen: deze berichten worden al gelezen door ingeschakelde entiteiten of staan in de wachtrij.",
    card_name: "Weishaupt-tijdprogramma",
    card_description: "Het weekraster van één tijdprogramma van een Weishaupt-regelaar.",
    card_no_entity: "Kies een programmasensor van de Weishaupt-integratie in de instellingen van de kaart.",
    card_missing: "{entity} bestaat niet, of is uitgeschakeld: schakel het in via Instellingen → Entiteiten (programmasensoren worden uitgeschakeld aangemaakt).",
    card_unavailable: "{entity} is niet beschikbaar: ebusd of de regelaar antwoordt niet.",
    card_unread: "nog niet gelezen",
    card_editor_entity: "Programmasensor",
    card_editor_title: "Titel (optioneel)",
    card_editor_today: "Vandaag markeren",
    card_editor_hint: "Programmasensoren worden uitgeschakeld aangemaakt: een programma dat hier niet vermeld staat, schakelt u in via Instellingen → Entiteiten.",
    card_edit: "Bewerken",
    card_edited_on: "Gelezen uit het geheugen van {device}: wijzig dit programma daar.",
    edited_on_program: "Gelezen uit het geheugen van {device}: wijzig {program} van {device}; een wijziging die hierheen gestuurd wordt, zou bevestigd worden en verloren gaan.",
    edited_on_setting: "bijgehouden door {device}: daar wijzigen",
    stored_only_badge: "alleen opgeslagen",
    stored_only_note: "Alleen in dit apparaat opgeslagen: niet gevolgd door de installatie (warm water volgt de cascademanager).",
    card_type_hint: "Typ tot drie tijdvakken per dag, HH:MM-HH:MM, of - voor geen; alleen gewijzigde dagen worden geschreven.",
    card_edit_admin: "Dagen worden gewijzigd door beheerders, hier of in het Weishaupt-paneel.",
    card_not_writable: "Dit programma is op zijn apparaat niet bewezen beschrijfbaar: alleen lezen.",
    card_writing_day: "{day}: schrijven…",
    card_written_day: "{day}: geschreven en teruggelezen",
    card_failed_day: "{day}: niet geschreven: {message}",
    card_no_switch: "Schrijven is niet ingeschakeld in de opties van de integratie.",
    read_queued_one: "1 aanvraag in de wachtrij (ongeveer {s} s).",
    read_queued_n: "{n} aanvragen in de wachtrij (ongeveer {s} s).",
    read_after_first_pass: "Ze komen na de eerste ronde die op een start volgt: nog {n} lezingen te gaan, {wait}.",
    read_after_queue: "Ze komen na {n} lezingen die al te gaan zijn, {wait}.",
    about_s: "ongeveer {n} s",
    about_min: "ongeveer {n} min",
    read_scope_menu: "Dit menu één keer lezen",
    read_scope_device: "Dit apparaat één keer lezen",
    read_scope_all: "Alles één keer lezen",
    read_scope_hint: "Rijen die geen enkele ingeschakelde entiteit volgt, worden één keer gelezen, op het tempo van de bus, na wat de entiteiten verwachten.",
    read_price_one: "1 aanvraag, {time}.",
    read_price_n: "{n} aanvragen, {time}.",
    read_start: "Starten",
    read_stop: "Stoppen",
    dismiss: "Sluiten",
    job_running: "Bezig met lezen: {done} van {total} aangevraagd, {read} met een waarde.",
    job_done: "Eén keer gelezen: {read} van {total} met een waarde. Niet actueel gehouden: volg een rij om ze bij te houden.",
    job_stopped: "Gestopt: {done} van {total} aangevraagd, {stopped} ingetrokken.",
    job_reload: "De integratie werd herladen: de nog niet aangevraagde lezingen zijn vervallen.",
    bridge_scope_hint: "De brug leest nu elke rij van dit bereik, gevolgd of niet, het ene verzoek na het andere.",
    bridge_job_done: "Nu door de brug gelezen: {read} van {total} met een waarde.",
    bridge_no_answer: "De brug antwoordde niet op tijd voor {n} ervan.",
    bridge_not_read: "Niet gelezen door de brug:",
    bridge_unexplained: "{n} niet gelezen: deze brug zegt niet waarom (weishaupt2mqtt vóór 0.2.0).",
    bridge_reason_read_failed: "geen geldige waarde van het toestel",
    bridge_reason_unknown_message: "geen bericht van de definities van de brug",
    bridge_reason_invalid_payload: "geen berichtnaam die de brug aanneemt",
    read_once: "één keer gelezen",
    follow: "Volgen",
    follow_all: "Alles volgen",
    follow_none: "Niets volgen",
    follow_blocked: "uitgeschakeld door zijn apparaat",
    follow_pending: "{n} wijzigingen toe te passen: {enable} te volgen, {disable} niet meer te volgen.",
    follow_reload: "Home Assistant herlaadt de integratie ongeveer {s} s nadat een entiteit is ingeschakeld: het paneel herlaadt mee, en lopende lezingen stoppen.",
    follow_defaults_off: "{n} ervan worden standaard gevolgd (actuele waarden, toestanden, tellers): uitgeschakeld worden ze niet meer gelezen, stopt hun geschiedenis, en vinden dashboards of automatiseringen die ze gebruiken ze niet meer.",
    follow_apply: "Toepassen",
    follow_discard: "Verwerpen",
    follow_done: "{enabled} ingeschakeld, {disabled} uitgeschakeld.",
    follow_reload_soon: "Home Assistant herlaadt de integratie over ongeveer {s} s.",
    follow_refused: "{n} niet gewijzigd: uitgeschakeld door hun apparaat of configuratie-item, of niet van deze integratie.",
    writes_pill_on: "Schrijven: aan ({n}/{max})",
    writes_pill_off: "Schrijven: vergrendeld",
    open_switch: "Schrijfschakelaar openen",
    items_count: "{n} items",
    items_count_one: "1 item",
    fault_hide_zero: "Tellers op nul verbergen ({n})",
    fault_all_zero: "Alle gelezen tellers staan op 0.",
    copy_all: "elke dag",
    copy_weekdays: "maandag – vrijdag",
    copy_weekend: "zaterdag, zondag",
    search_placeholder: "Instellingen, sensoren, codes, sleutels zoeken…",
    search_clear: "Wissen",
    filter_all: "Alle",
    filter_writable: "Beschrijfbaar",
    filter_followed: "Gevolgd",
    filter_unread: "Niet gelezen",
    search_results: "{n} overeenkomende rijen",
    search_results_one: "1 overeenkomende rij",
    search_empty: "Geen enkele rij komt overeen met deze zoekopdracht.",
    bar_remove_hint: "{range} — klik om te verwijderen",
    clear_day: "Wissen",
    follow_details: "Details tonen ({n})",
    overview: "Overzicht",
    ov_title: "Overzicht van de installatie",
    ov_hint: "De waarden van de entiteiten zoals laatst gelezen: er wordt niets aan de bus gevraagd.",
    ov_boiler: "Ketel {n}",
    ov_oil_boiler: "Stookoliecondensatieketel",
    ov_system: "Systeem",
    ov_hot_water: "Warm water",
    ov_circuit: "Stookkring",
    ov_room: "Afstandsbedieningseenheid",
    ov_empty: "Geen enkele waarde van het overzicht wordt gelezen: schakel de entiteiten van de ketels, de cascademanager en de stookkringen in.",
    ov_faults: "Actieve fouten",
    ov_no_fault: "Geen actieve fout.",
    ov_fault_bit: "fout gemeld",
    ov_definitions: "Definities {version}",
    fault_banner: "Fout op {device}: {fault}",
    fault_banner_more: "en nog {n}",
    fault_banner_open: "Fouttabellen",
    fault_banner_value: "De waarde tonen",
    inst_card_name: "Weishaupt-installatie",
    inst_card_description: "De ketels, het systeem, warm water, stookkringen en actieve fouten in één oogopslag, alleen lezen.",
    inst_card_empty: "Er wordt geen waarde van de Weishaupt-integratie getoond: haar entiteiten zijn uitgeschakeld of niet geladen.",
    inst_card_sections: "Getoonde vakken",
    inst_card_faults: "Actieve fouten",
    journal: "Schrijflogboek",
    journal_hint: "Elke wijziging die vanuit Home Assistant gevraagd werd, bewaard over herstarts heen (de {n} nieuwste). Er wordt niets aan de bus gevraagd.",
    journal_empty: "Nog geen wijziging geschreven.",
    journal_time: "Tijd",
    journal_user: "Gebruiker",
    journal_what: "Instelling",
    journal_change: "Voor → na",
    journal_read_back: "Teruggelezen",
    journal_result: "Resultaat",
    journal_frames: "Telegrammen",
    journal_refresh: "Vernieuwen",
    copy_program: "Naar een ander programma kopiëren",
    copy_program_to: "Deze week kopiëren naar",
    copy_before: "Nu",
    copy_after: "Na het kopiëren",
    copy_same: "ongewijzigd",
    copy_nothing: "De twee programma's zijn al gelijk: niets te schrijven.",
    copy_over_limit: "Deze kopie kan {writes} schrijfbewerkingen vergen en er blijven er {left} van {max} over dit uur: er wordt niets geschreven. Probeer het later opnieuw, of kopieer minder dagen door het programma te bewerken.",
    copy_write: "{n} dagen schrijven",
    copy_write_one: "1 dag schrijven",
    snapshots: "Momentopnamen van de instellingen",
    logger: "Datalogger",
    logger_intro: "Waarden van één apparaat in de tijd, uit de geschiedenis van Home Assistant: er wordt niets van de bus gevraagd. Een waarde heeft een punt bij elke uitlezing door de integratie (standaard elke 5 minuten): dit toont trends, geen ontstekingsvolgorde; een snelle modus volgt later.",
    logger_device: "Apparaat",
    logger_presets: "Voorinstellingen",
    preset_gas_boiler: "Gasketel",
    preset_oil_boiler: "Olieketel WTC-OB",
    preset_heating_circuit: "Verwarmingscircuit",
    logger_series: "Waarden",
    logger_onoff: "Aan / uit",
    logger_clear: "Geen",
    logger_period: "Periode",
    logger_1h: "1 u",
    logger_6h: "6 u",
    logger_24h: "24 u",
    logger_7d: "7 dagen",
    logger_custom: "Aangepast",
    logger_from: "Van",
    logger_to: "Tot",
    logger_custom_invalid: "Kies een begin en een later einde.",
    logger_refresh: "Vernieuwen",
    logger_csv: "Exporteren als CSV",
    logger_choose: "Kies een voorinstelling of waarden om te tekenen.",
    logger_no_channels: "Nog geen apparaat heeft een gevolgde sensor met geschiedenis: volg er enkele in de tabellen van de apparaten.",
    logger_no_recorder: "De geschiedenis van Home Assistant antwoordt niet (geen recorder?): er is niets te tekenen.",
    logger_no_data: "Geen geschiedenis in deze periode voor: {names}.",
    logger_gap: "geen gegevens",
    logger_hourly: "Over meer dan twee dagen zijn getallen de uurgemiddelden van de langetermijnstatistieken van Home Assistant, waar die worden bijgehouden; aan/uit-toestanden en sensoren zonder statistieken komen uit de geschiedenis.",
    logger_hide_hint: "Klik op een waarde in de legenda om ze te verbergen of te tonen.",
    logger_time: "Tijd",
    logger_onoff_unit: "aan = 1",
    logger_hourly_mean: "uurgemiddelde",
    logger_on: "aan",
    logger_off: "uit",
    snapshots_hint: "Een momentopname bewaart de instellingen zoals ze nu gelezen zijn ({read} van {total} gelezen), om ze later te vergelijken met de installatie of een andere momentopname. Een niet gelezen instelling zit er niet in: lees de apparaten eerst één keer voor een volledige momentopname. Er wordt niets aan de bus gevraagd.",
    snapshot_name: "Naam",
    snapshot_take: "Een momentopname van {n} instellingen maken",
    snapshots_empty: "Nog geen momentopname.",
    snapshot_count: "Instellingen",
    snapshot_actions: "Acties",
    snapshot_compare: "Vergelijken",
    snapshot_delete: "Verwijderen",
    snapshot_delete_confirm: "Definitief verwijderen",
    snapshot_comparing: "{name} vergeleken met",
    snapshot_with: "Vergeleken met",
    snapshot_now: "nu",
    snapshot_now_column: "Nu",
    snapshot_now_hint: "Nu: de waarden die het paneel gelezen heeft, zoals getoond in zijn tabellen.",
    snapshot_differences: "{n} instellingen verschillen.",
    snapshot_differences_one: "1 instelling verschilt.",
    snapshot_same: "Geen enkele instelling verschilt onder die welke in beide gelezen zijn.",
    snapshot_absent: "zit er niet in",
    snapshot_too_many: "Er worden {max} momentopnamen bewaard: verwijder er een voordat u een nieuwe maakt.",
    snapshot_not_found: "Deze momentopname bestaat niet meer: ze werd intussen verwijderd.",
    spark_title: "Laatste 24 uur: {min} tot {max}. De geschiedenis openen.",
    curve_status_proposed: "voorgesteld",
    curve_status_accepted: "aanvaard",
    curve_slope_chart: "Steilheid {slope} ligt buiten de op de bus vastgestelde steilheden ({low} tot {high}): deze curve steunt op het diagram van de fabrikant.",
    curve_slope_beyond_chart: "Steilheid {slope} ligt buiten de op de bus vastgestelde steilheden ({low} tot {high}) en buiten die welke het diagram van de fabrikant tekent ({chartLow} tot {chartHigh}): alleen het op de bus gelezen bereik van buitentemperaturen wordt getekend, met de doorgetrokken formule (gestippeld).",
    curve_preview_of: "Voorbeeld: {name}",
    curve_title: "Stookcurve",
    curve_intro: "Gewenste vertrektemperatuur tegenover de buitentemperatuur gemengd, volgens de formule van de definities ({status}). De formule is empirisch: vergelijk ze met wat de afstandsbedieningseenheid verzendt.",
    curve_established: "vastgesteld met uitlezingen van de bus",
    curve_chart_only: "alleen uit het diagram van de fabrikant",
    curve_now: "Nu",
    curve_point: "Nu: {outside} buiten, de afstandsbedieningseenheid verzendt {published}.",
    curve_gap: "De formule geeft {computed} bij de actuele gewenste ruimtetemperatuur ({room}), {difference} K verschil met wat de afstandsbedieningseenheid verzendt.",
    curve_agrees: "De formule geeft {computed}: hoogstens 0,5 K verschil met wat de afstandsbedieningseenheid verzendt.",
    curve_missing: "Nog niet gelezen: {inputs}.",
    curve_none: "Geen deel van deze curve valt binnen de bereiken van de formule (steilheid {slope}): er wordt niets getekend.",
    curve_preview_line: "Voorbeeld, er wordt niets geschreven: bij {outside} buiten geeft de formule nu {before} en met deze waarde {after}.",
    curve_preview_drawn: "Het voorbeeld is getekend in de stookcurve hierboven.",
    curve_step: "Bij de overgang over steilheid 10 toont het diagram van de fabrikant een sprong van ongeveer 7 K; of de afstandsbedieningseenheid die maakt, is niet vastgesteld.",
    curve_not_clamped: "Niet begrensd op de minimale vertrektemperatuur (stippellijn): de afstandsbedieningseenheid verzendt gewenste waarden eronder.",
    curve_assumed: "aangenomen: de formule doorgetrokken, noch op de bus gelezen noch in het diagram van de fabrikant",
    curve_unestablished_area: "gearceerd: niet vastgesteld (zie hieronder)",
    curve_ne_title: "Wat de formule niet vaststelt ({n})",
    curve_ne_x_beyond_established: "Buitentemperaturen voorbij die op de bus gelezen: de gestreepte delen volgen het diagram van de fabrikant, afgelezen op ongeveer ±1 K.",
    curve_ne_slope_scaling: "Andere steilheden dan {low} tot {high}: hoe de curve met de steilheid verandert, steunt op het diagram van de fabrikant; zo'n curve wordt dus nooit doorgetrokken getekend.",
    curve_ne_jump_slope_9_5_to_10: "De sprong van ongeveer 7 K tussen steilheid 9,5 en 10 staat in het diagram van de fabrikant, maar geen circuit werd onder 10 gelezen: bij een steilheid tot 10 kan de curve overal in de gearceerde band liggen.",
    curve_ne_circuit_type: "Andere circuittypes dan radiator 60 en radiator 70 (vloer, convector, universeel) werden niet gezien.",
    curve_ne_changeover: "De zomer-/winteromschakeling werd nooit bereikt: of en hoe de afstandsbedieningseenheid erboven stopt met verwarmen (gearceerd, warmere kant), is niet bekend.",
    curve_ne_flow_max: "Of de verzonden gewenste waarde begrensd wordt op de maximale vertrektemperatuur (erboven gearceerd): de geziene waarden bleven eronder.",
    curve_ne_room_influence: "Het effect van de ruimte-invloed: die stond uit op elke gelezen afstandsbedieningseenheid.",
    curve_ne_module_and_manager_curves: "De eigen curves van de verwarmingsmodules en de systeembeheerder: met een afstandsbedieningseenheid volgen ze haar gewenste waarde.",
    curve_ne_mixing_ratio: "Hoe de actuele en de gemiddelde buitentemperatuur per gebouwtype samengevoegd worden tot de waarde „buitentemperatuur gemengd“.",
  },
};

export const WEEKDAYS: Record<string, string[]> = {
  en: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  fr: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
  de: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
  nl: ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag", "Zondag"],
  pl: ["Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota", "Niedziela"],
  it: ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"],
};

/** The locale of numbers and dates for a language of the panel. */
const LOCALES: Record<string, string> = {
  en: "en-GB", fr: "fr-FR", de: "de-DE", nl: "nl-NL", pl: "pl-PL", it: "it-IT",
};

/**
 * Languages the metadata labels in (definitions 4.0.0) but the panel has no words in: the labels, day names and
 * numbers follow them, the panel's own words are in English (`t`).
 */
export const LABEL_ONLY_LANGUAGES = ["pl", "it"];

export function localeOf(language: string): string {
  return LOCALES[language] ?? LOCALES.en;
}

/** "fr-CA" -> "fr", "pl-PL" -> "pl" (labels only); any other language -> "en". */
export function languageOf(language: string | undefined): string {
  const base = (language ?? "en").split("-")[0];
  return base in STRINGS || LABEL_ONLY_LANGUAGES.includes(base) ? base : "en";
}

export function t(language: string, key: string, values: Record<string, string | number> = {}): string {
  const text = STRINGS[language]?.[key] ?? STRINGS.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? `{${name}}`));
}

export function label(labels: Labels | null | undefined, language: string): string {
  if (!labels) return "";
  return labels[language] ?? labels.en ?? Object.values(labels)[0] ?? "";
}

/** Whether a raw value is the device's "no sensor" (the exact value the definitions give) or, for the few fields that
 * have one, below the value under which nothing was sent (a room unit's room temperature, about -100). */
export function noneSent(row: Pick<Row, "absent" | "absent_below">, raw: string): boolean {
  const value = Number(raw);
  if (raw === "" || !Number.isFinite(value)) return false;
  if (row.absent !== null && row.absent !== undefined && value === row.absent) return true;
  return row.absent_below !== null && row.absent_below !== undefined && value < row.absent_below;
}

/** Whether a raw value is the one a setting holds for "off", outside its range (definitions 3.9.0 and later: the
 * room units' frost protection limit, 1.0). */
export function isOff(row: Pick<Row, "off">, raw: string): boolean {
  const value = Number(raw);
  return raw !== "" && Number.isFinite(value) && row.off !== null && row.off !== undefined && value === row.off;
}

/** The value of a row as the device holds it: a value-list entry by its label, a number with its unit; "off" for
 * the value a setting holds for off. */
export function formatValue(row: Row, reading: Reading | null | undefined, language: string): string | null {
  if (!reading) return null;
  const raw = reading.values[row.index];
  if (raw === undefined) return null;
  if (raw === NOT_AVAILABLE) return t(language, "not_available");
  if (noneSent(row, raw)) return t(language, "no_sensor");
  if (isOff(row, raw)) return t(language, "setting_off");
  if (row.values) {
    const entry = row.values[raw];
    return entry ? label(entry, language) : raw;
  }
  return row.unit ? `${raw} ${row.unit}` : raw;
}

/** A description that only repeats the name ("température de départ (valeur d'information i35)" under
 * "Température de départ (i35)") is not shown. */
export function redundant(description: string, name: string): boolean {
  const stem = (text: string): string => text.split(" (")[0].trim().toLowerCase();
  return !description || stem(description) === stem(name);
}

/** The reading of a row: of the first of its messages that has one (a register read by two messages). */
export function readingOf(row: Row, readings: Record<string, Reading | null>): Reading | null {
  for (const key of row.messages ?? [row.message]) {
    const found = readings[key];
    if (found) return found;
  }
  return null;
}

/** The messages not read, one line each, except those of a device not on the bus: one line per circuit. */
export function notUsable(items: { key: string; reason: string }[], language: string): string[] {
  const absent = new Map<string, number>();
  const lines: string[] = [];
  for (const item of items) {
    if (item.reason === "device_absent") {
      const circuit = item.key.split("/")[0];
      absent.set(circuit, (absent.get(circuit) ?? 0) + 1);
    } else lines.push(`${item.key}: ${t(language, `reason_${item.reason}`)}`);
  }
  for (const [circuit, n] of absent) lines.push(t(language, "absent_circuit", { circuit, n }));
  return lines;
}

/** What the edit field of a setting starts with: only ever the value read from the device (a choice: its raw
 * value). Nothing read yet, not available, or off (outside the range, never written): an empty field, and Write
 * stays disabled until a value is entered. */
export function initialDraft(row: Row, reading: Reading | null | undefined): string {
  const raw = reading?.values[row.index];
  if (raw === undefined || raw === "" || raw === NOT_AVAILABLE || isOff(row, raw)) return "";
  const options = row.writable?.options;
  if (options) {
    const found = options.find((o) => o.name === raw);
    return found ? String(found.raw) : "";
  }
  return Number.isNaN(Number(raw)) ? "" : raw;
}

/** Why a row has no value, when it has none. */
export function missingReason(row: Row): string {
  if (!row.read) return "not_loaded";
  if (!row.entity_id && !row.passive) return "not_listened";
  return "waiting";
}

export function formatAge(seconds: number, language: string): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 90) return t(language, "seconds_ago", { n: s });
  if (s < 90 * 60) return t(language, "minutes_ago", { n: Math.round(s / 60) });
  if (s < 36 * 3600) return t(language, "hours_ago", { n: Math.round(s / 3600) });
  return t(language, "days_ago", { n: Math.round(s / 86400) });
}

/** A number in the language's way: decimal comma in French, German and Dutch, and a real minus sign (−10, not -10). */
export function formatNumber(value: number, language: string): string {
  return new Intl.NumberFormat(localeOf(language), { maximumFractionDigits: 3, useGrouping: false })
    .format(value)
    .replace("-", "\u2212");
}

/** The range of a setting: `−10 … −1 °C (0,5)`. A choice has none (its entries are its allowed values). */
export function rangeText(
  range: { min: number | null; max: number | null; step: number | null } | null | undefined,
  unit: string | null,
  language: string,
): string {
  if (!range || (range.min == null && range.max == null)) return "";
  const n = (v: number | null): string => (v == null ? "…" : formatNumber(v, language));
  const bounds = `${n(range.min)} … ${n(range.max)}${unit ? ` ${unit}` : ""}`;
  return range.step ? `${bounds} (${formatNumber(range.step, language)})` : bounds;
}

export function formatRange(row: Row, language = "en"): string {
  if (row.values || row.writable?.options) return ""; // a choice: no numeric range
  return rangeText(row.range, row.unit, language);
}

export const SLOTS = 3; // ranges a day holds
export const QUARTER = 15;

/** A day as typed (`06:30-18:00, 19:00-21:00`, `-` or nothing for none) -> its ranges in minutes, sorted, or the
 * key of what is wrong (the integration checks it again and has the last word). */
export function parseDay(text: string): { ranges: [number, number][] } | { error: string } {
  const trimmed = text.trim();
  if (trimmed === "" || trimmed === "-") return { ranges: [] };
  const ranges: [number, number][] = [];
  for (const part of trimmed.split(",")) {
    const match = /^\s*(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})\s*$/.exec(part);
    if (!match) return { error: "day_format" };
    const [h1, m1, h2, m2] = match.slice(1).map(Number);
    const start = h1 * 60 + m1;
    const end = h2 * 60 + m2;
    if ([m1, m2].some((m) => m % QUARTER) || start > 1440 || end > 1440 || m1 > 45 || m2 > 45) {
      return { error: "day_quarter" };
    }
    if (start >= end) return { error: "day_order" };
    ranges.push([start, end]);
  }
  if (ranges.length > SLOTS) return { error: "day_too_many" };
  ranges.sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < ranges.length; i++) if (ranges[i][0] < ranges[i - 1][1]) return { error: "day_overlap" };
  return { ranges };
}

export function clockText(minutesOfDay: number): string {
  const h = Math.floor(minutesOfDay / 60);
  const m = minutesOfDay % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Ranges in minutes -> the text of a day, as the integration writes it. */
export function formatDay(ranges: [number, number][]): string {
  return ranges.length ? ranges.map(([a, b]) => `${clockText(a)}-${clockText(b)}`).join(", ") : "-";
}

/** A range dragged on the bar of a day (from and to as fractions of the day, either order), in quarters of an hour. */
export function dragRange(from: number, to: number): [number, number] {
  const q = (f: number): number => Math.round((Math.min(1, Math.max(0, f)) * 1440) / QUARTER) * QUARTER;
  const start = Math.min(q(from), q(to));
  let end = Math.max(q(from), q(to));
  if (end === start) end = Math.min(1440, start + 60); // a click: one hour
  return [start, end];
}

/** A range dragged on the bar of a day (from and to as fractions of the day, either order), in quarters of an
 * hour, added to the day: ranges it overlaps are merged into it. Null when the day would hold more than three. */
export function addDragged(ranges: [number, number][], from: number, to: number): [number, number][] | null {
  let [start, end] = dragRange(from, to);
  const kept: [number, number][] = [];
  for (const [a, b] of ranges) {
    if (a <= end && b >= start) {
      start = Math.min(start, a);
      end = Math.max(end, b);
    } else kept.push([a, b]);
  }
  const out = [...kept, [start, end] as [number, number]].sort((x, y) => x[0] - y[0]);
  return out.length > SLOTS ? null : out;
}

/** "06:30" -> minutes since midnight; "24:00" -> 1440. */
export function minutes(time: string): number {
  const [h, m] = time.split(":").map((part) => Number(part));
  return h * 60 + (m || 0);
}

/** The bars of a day in the week grid: left and width in percent of the day. */
export function bars(ranges: string[][]): { left: number; width: number; text: string }[] {
  return ranges.map(([from, to]) => {
    const start = minutes(from);
    const end = minutes(to);
    return {
      left: (start / 1440) * 100,
      width: (Math.max(0, end - start) / 1440) * 100,
      text: `${from}-${to}`,
    };
  });
}

/** The menus of a device as a tree in their order: [menu, depth]. */
export function menuTree<M extends { id: string; parent: string }>(menus: M[]): [M, number][] {
  const out: [M, number][] = [];
  const visit = (parent: string, depth: number): void => {
    for (const menu of menus.filter((m) => m.parent === parent)) {
      out.push([menu, depth]);
      visit(menu.id, depth + 1);
    }
  };
  visit("", 0);
  // a menu whose parent is not shown still appears, at the top
  for (const menu of menus) if (!out.some(([m]) => m.id === menu.id)) out.push([menu, 0]);
  return out;
}

// ---- the report of the settings and its CSV ---------------------------------------------------------------------

export interface ReportRow {
  key: string; // the row's key: what a settings snapshot is compared by
  raw: string | null; // the value as ebusd reads it, null while not read or not available
  device: string;
  menu: string;
  label: string;
  value: string;
  unit: string;
  range: string;
  writable: string;
  code: string; // the vendor codes, ", " between them
  scheme: string; // the labels of their schemes, in the same order, each once
}

/** Every setting of the installation, device by device in the order of the menus: device, menu (with its parent
 * menus), label, value as read (empty when not read), unit, range and step, writable (and its class) or not. The
 * definitions carry no factory values yet: the report says so instead of a column. */
export function reportRows(tree: Tree, readings: Record<string, Reading | null>, language: string): ReportRow[] {
  const out: ReportRow[] = [];
  for (const device of tree.devices) {
    const menus = new Map(device.menus.map((m) => [m.id, m]));
    const path = (id: string): string => {
      const names: string[] = [];
      for (let menu = menus.get(id); menu; menu = menus.get(menu.parent)) names.unshift(label(menu.label, language));
      return names.join(" › ");
    };
    const order = new Map(menuTree(device.menus).map(([m], i) => [m.id, i]));
    const rows = device.rows
      .filter((row) => row.kind === "setting")
      .sort((a, b) => (order.get(a.menu) ?? 999) - (order.get(b.menu) ?? 999));
    for (const row of rows) {
      const reading = readingOf(row, readings);
      const raw = reading?.values[row.index];
      // a blank never stands for a value: a value not read says why, as the panel does
      let value: string;
      if (raw === undefined) value = t(language, missingReason(row));
      else if (raw === NOT_AVAILABLE) value = t(language, "not_available");
      else value = row.values ? label(row.values[raw], language) || raw : raw;
      const choice = row.values || row.writable?.options;
      const range = row.writable?.minimum != null
        ? { min: row.writable.minimum, max: row.writable.maximum, step: row.writable.step }
        : row.range;
      const allowed = row.writable?.options
        ? row.writable.options.map((o) => label(o.label, language)).join(", ")
        : row.values
          ? Object.values(row.values).map((v) => label(v, language)).join(", ")
          : "";
      out.push({
        key: row.key,
        raw: raw === undefined || raw === NOT_AVAILABLE ? null : raw,
        device: label(device.label, language),
        menu: path(row.menu),
        label: label(row.label, language),
        value,
        unit: row.values ? "" : (row.unit ?? ""),
        range: choice ? allowed : rangeText(range, null, language),
        writable: row.writable ? t(language, row.writable.risk) : t(language, "read_only"),
        code: codeText(row),
        scheme: [...new Set((row.vendor_codes ?? []).map((c) => schemeText(c, language)))].join(", "),
      });
    }
  }
  return out;
}

// the CSV keeps its first seven columns as before the codes; the code and its scheme come last
type Column = Exclude<keyof ReportRow, "key" | "raw">;
const COLUMNS: Column[] = ["device", "menu", "label", "value", "unit", "range", "writable", "code", "scheme"];
// the printed report: the code beside the setting, its scheme in a note under each device
const PRINTED: Column[] = ["menu", "label", "code", "value", "unit", "range", "writable"];

export function reportHeaders(language: string): string[] {
  return COLUMNS.map((c) => t(language, `col_${c}`));
}

/** The rows as CSV: comma-separated in English, semicolon-separated in French, German and Dutch (as spreadsheets of
 * those languages expect, the comma being the decimal separator there; values keep the device's decimal point),
 * quoted, with a byte-order mark so that spreadsheets read the accents. */
export function toCsv(rows: ReportRow[], language: string): string {
  return csvText([reportHeaders(language), ...rows.map((row) => COLUMNS.map((c) => row[c]))], language);
}

/** Lines of cells as the panel's CSV files: the separator of the language, quoted where needed, CRLF, a byte-order
 * mark (see toCsv). */
export function csvText(lines: string[][], language: string): string {
  const separator = language === "en" ? "," : ";";
  const quote = (text: string): string =>
    text.includes(separator) || /["\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  return "\ufeff" + lines.map((line) => line.map(quote).join(separator)).join("\r\n") + "\r\n";
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** A self-contained page of the report, printed by the browser: a table per device, headers repeated on each
 * printed page, no colour needed. */
export function reportHtml(rows: ReportRow[], language: string, heading: { title: string; subtitle: string }): string {
  const devices = [...new Set(rows.map((r) => r.device))];
  const headers = PRINTED.map((c) => t(language, `col_${c}`));
  const tables = devices.map((device) => {
    const own = rows.filter((r) => r.device === device);
    const schemes = [...new Set(own.flatMap((r) => (r.scheme ? r.scheme.split(", ") : [])))];
    const note = schemes.length
      ? `<p>${escapeHtml(t(language, "report_codes", { schemes: schemes.join(", ") }))}</p>`
      : "";
    return `<section><h2>${escapeHtml(device)}</h2><table><thead><tr>${headers
      .map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr></thead><tbody>${own
      .map((r) => `<tr>${PRINTED.map((c) => `<td>${escapeHtml(r[c])}</td>`).join("")}</tr>`).join("")}</tbody></table>${note}</section>`;
  });
  return `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><title>${escapeHtml(heading.title)}</title>
<style>
@page{size:A4;margin:15mm 12mm}
body{font:10pt system-ui,sans-serif;margin:16px;color:#000;background:#fff}
h1{font-size:15pt;margin:0 0 4px}h2{font-size:12pt;margin:16px 0 6px}p{margin:0 0 8px;color:#333}
table{border-collapse:collapse;width:100%;table-layout:auto}
th,td{border:1px solid #999;padding:4px 7px;text-align:left;vertical-align:top;overflow-wrap:anywhere}
th{background:#eee}thead{display:table-header-group}tfoot{display:table-footer-group}
tr,td,th{break-inside:avoid;page-break-inside:avoid}
@media print{body{margin:0}h2{break-after:avoid;page-break-after:avoid}th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body><h1>${escapeHtml(heading.title)}</h1><p>${escapeHtml(heading.subtitle)}</p>${tables.join("")}
<p>${escapeHtml(t(language, "report_no_factory"))}</p></body></html>`;
}

/** What a "Read now" queued: only the requests really sent, their time, and the reads already waiting before them
 * (the first pass after a start, the reader's queue). */
export function queuedText(estimate: Estimate, language: string): string {
  if (estimate.queued === 0) return t(language, "read_nothing");
  const own = t(language, estimate.queued === 1 ? "read_queued_one" : "read_queued_n", {
    n: estimate.queued, s: estimate.seconds,
  });
  if (estimate.ahead === 0) return own;
  const minutes = estimate.wait >= 90 ? Math.round(estimate.wait / 60) : 0;
  const wait = minutes ? t(language, "about_min", { n: minutes }) : t(language, "about_s", { n: estimate.wait });
  return `${own} ${t(language, estimate.first_pass ? "read_after_first_pass" : "read_after_queue", {
    n: estimate.ahead, wait,
  })}`;
}

// ---- the dashboard card -------------------------------------------------------------------------------------------

/** The attribute keys of a program sensor: one per day, Monday first. */
export const DAY_KEYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

/** A program sensor's attributes (`06:30-18:00, 19:00-21:00` or `-` per day) as the days of the week grid; a day not
 * read yet (no attribute) or not readable is null. */
export function weekFromAttributes(attributes: Record<string, unknown>): Days {
  const days: Days = {};
  DAY_KEYS.forEach((key, i) => {
    const text = attributes[key];
    const parsed = typeof text === "string" ? parseDay(text) : null;
    days[String(i + 1)] = parsed && "ranges" in parsed
      ? parsed.ranges.map(([a, b]) => [clockText(a), clockText(b)])
      : null;
  });
  return days;
}

/** Whether a state is a program sensor of this integration: a sensor whose attributes are days, or (not read yet)
 * whose entity id names a program. */
export function isProgramSensor(entityId: string, attributes: Record<string, unknown>): boolean {
  if (!entityId.startsWith("sensor.")) return false;
  const days = DAY_KEYS.filter((k) => typeof attributes[k] === "string").length;
  const others = Object.keys(attributes).filter((k) => !DAY_KEYS.includes(k) && !["friendly_name", "icon", "edited_on"].includes(k));
  return (days > 0 && others.length === 0) || (days === 0 && /program/.test(entityId));
}

/** Monday 1 … Sunday 7, for the today mark. */
export function isoWeekday(date: Date): number {
  return ((date.getDay() + 6) % 7) + 1;
}

/** The program-day text entities of the program a sensor shows (same device, translation key `<sensor's>_<day>`):
 * day "1" … "7" -> entity id, or null when the program is not writable on its device (no such entities). */
export function dayTextEntities(entities: Record<string, RegistryEntry> | undefined, sensor: string):
  Record<string, string> | null {
  const own = entities?.[sensor];
  if (!entities || !own?.device_id || !own.translation_key) return null;
  const found: Record<string, string> = {};
  for (const entry of Object.values(entities)) {
    if (entry.platform !== "weishaupt" || entry.device_id !== own.device_id || !entry.entity_id.startsWith("text.")) {
      continue;
    }
    const day = DAY_KEYS.findIndex((key) => entry.translation_key === `${own.translation_key}_${key}`);
    if (day >= 0) found[String(day + 1)] = entry.entity_id;
  }
  return Object.keys(found).length === DAY_KEYS.length ? found : null;
}

/** The write switch of the integration and its counters, from its entity (translation key `writes`). */
export function writeSwitch(entities: Record<string, RegistryEntry> | undefined,
  states: Record<string, { state: string; attributes: Record<string, unknown> }>):
  { entity_id: string; on: boolean; used: number | null; max: number | null } | null {
  const entry = Object.values(entities ?? {}).find((e) => e.platform === "weishaupt" && e.translation_key === "writes");
  const state = entry ? states[entry.entity_id] : undefined;
  if (!entry || !state) return null;
  const n = (v: unknown): number | null => (typeof v === "number" ? v : null);
  return { entity_id: entry.entity_id, on: state.state === "on", used: n(state.attributes.writes_last_hour),
    max: n(state.attributes.max_writes_per_hour) };
}

// ---- reads on demand and following entities ---------------------------------------------------------------------

function duration(seconds: number, language: string): string {
  return seconds >= 90 ? t(language, "about_min", { n: Math.round(seconds / 60) }) : t(language, "about_s", { n: seconds });
}

/** What a read on demand would cost, before it is started: requests, their time at the reader's pace, and what they
 * would wait behind. */
export function priceText(estimate: Estimate, language: string): string {
  if (estimate.queued === 0) return t(language, "read_nothing");
  const own = t(language, estimate.queued === 1 ? "read_price_one" : "read_price_n", {
    n: estimate.queued, time: duration(estimate.seconds, language),
  });
  if (estimate.ahead === 0) return own;
  return `${own} ${t(language, estimate.first_pass ? "read_after_first_pass" : "read_after_queue", {
    n: estimate.ahead, wait: duration(estimate.wait, language),
  })}`;
}

/** Where a read on demand stands. A read sent to the bridge (`not_read` given, even null) ends with what the bridge
 * read now: its loop keeps every row up to date, followed or not. */
export function jobText(job: JobProgress, language: string): string {
  const bridge = job.not_read !== undefined;
  let text = job.stopped
    ? t(language, "job_stopped", { done: job.done, total: job.total, stopped: job.stopped })
    : job.ended
      ? t(language, bridge ? "bridge_job_done" : "job_done", { read: job.read, total: job.total })
      : t(language, "job_running", { done: job.done, total: job.total, read: job.read });
  if (job.no_answer) text += ` ${t(language, "bridge_no_answer", { n: job.no_answer })}`;
  return text;
}

/** What the bridge could not read in a read on demand, a line each: the row's label (`labelOf`, else the message key)
 * and why. A bridge before 0.2.0 does not say: one line with how many were left unread, once the read has ended. */
export function notReadLines(job: JobProgress, labelOf: (key: string) => string | undefined,
                             language: string): string[] {
  if (job.not_read === undefined) return [];
  if (job.not_read === null) {
    const unread = job.done - job.read - (job.no_answer ?? 0);
    return job.ended && unread > 0 ? [t(language, "bridge_unexplained", { n: unread })] : [];
  }
  return job.not_read.map((item) => {
    const reasonKey = `bridge_reason_${item.reason}`;
    const reason = STRINGS.en[reasonKey] ? t(language, reasonKey) : [item.reason, item.detail].filter(Boolean).join(": ");
    return `${labelOf(item.key) ?? item.key}: ${reason}`;
  });
}

/** The changes chosen in the panel (entity id -> followed or not), against the registry as the tree gave it: what to
 * enable, what to disable, and how many of those disabled are followed by default. */
export function followPlan(
  pending: Record<string, boolean>,
  follows: (Follow | null | undefined)[],
): { enable: string[]; disable: string[]; defaultsOff: number } {
  const known = new Map(follows.filter((f): f is Follow => !!f && !f.blocked).map((f) => [f.entity_id, f]));
  const enable: string[] = [];
  const disable: string[] = [];
  let defaultsOff = 0;
  for (const [entityId, wanted] of Object.entries(pending)) {
    const follow = known.get(entityId);
    if (!follow || follow.enabled === wanted) continue;
    if (wanted) enable.push(entityId);
    else {
      disable.push(entityId);
      if (follow.default) defaultsOff += 1;
    }
  }
  return { enable: enable.sort(), disable: disable.sort(), defaultsOff };
}

/** A choice of follow for a set of rows (follow all, follow none) on top of the pending ones: a row already as
 * wanted drops out of the pending changes. */
export function choose(
  pending: Record<string, boolean>,
  follows: (Follow | null | undefined)[],
  wanted: boolean,
): Record<string, boolean> {
  const next = { ...pending };
  for (const follow of follows) {
    if (!follow || follow.blocked) continue;
    if (follow.enabled === wanted) delete next[follow.entity_id];
    else next[follow.entity_id] = wanted;
  }
  return next;
}

// ---- search and quick filters -----------------------------------------------------------------------------------

export type RowFilter = "all" | "writable" | "followed" | "unread";

function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/** A vendor code as compared: without case and spaces ("P 31", "p31" and "P31" are one code). */
export function codeKey(text: string): string {
  return text.replace(/\s+/g, "").toLowerCase();
}

/** A fault number of the fault log as shown: the number, and what the code list of the definitions says it is,
 * "36 (F36 – System water pressure too low)", "181 – Room unit…" when the code is the number; the number alone
 * when no list knows it, "-" while unread. */
export function faultCode(code: number | null | undefined, fault: { codes: string; label: Labels } | null | undefined,
                          language: string): string {
  if (code === null || code === undefined) return "-";
  if (!fault) return String(code);
  const text = label(fault.label, language);
  return fault.codes === String(code) ? `${code} – ${text}` : `${code} (${fault.codes} – ${text})`;
}

/** The vendor codes of a row as shown: "P112", or "P141, 593" for several; empty without. */
export function codeText(row: Row): string {
  return (row.vendor_codes ?? []).map((c) => c.code).join(", ");
}

/** A scheme in words: its label, and the vendor document it numbers. */
export function schemeText(code: VendorCode, language: string): string {
  const name = label(code.scheme_label, language) || code.scheme;
  return code.document ? t(language, "code_title", { scheme: name, document: code.document }) : name;
}

/** The tooltip of a code cell: the scheme of each code (a code means something only in its scheme). */
export function codeTitle(row: Row, language: string): string {
  const codes = row.vendor_codes ?? [];
  const schemes = [...new Set(codes.map((c) => schemeText(c, language)))];
  return schemes.length === 1 ? schemes[0] : codes.map((c) => `${c.code}: ${schemeText(c, language)}`).join("\n");
}

export type CodeSort = "" | "asc" | "desc";

/** Rows ordered by their first vendor code (case- and space-insensitive, numbers in order: P9 before P31), rows
 * without a code last in both directions; "" keeps the order of the menus. The sort is stable. */
export function sortByCode(rows: Row[], direction: CodeSort): Row[] {
  if (!direction) return rows;
  const key = (row: Row): string => codeKey(row.vendor_codes?.[0]?.code ?? "");
  const sign = direction === "asc" ? 1 : -1;
  return rows
    .map((row, i) => ({ row, i, k: key(row) }))
    .sort((a, b) => {
      if (!a.k || !b.k) return (a.k ? 0 : 1) - (b.k ? 0 : 1) || a.i - b.i;
      return sign * a.k.localeCompare(b.k, "en", { numeric: true }) || a.i - b.i;
    })
    .map((x) => x.row);
}

// a query written as a lettered vendor code: one or two letters then digits, a space between or not (P31, p 31, i35)
const CODE_QUERY = /^[a-z]{1,2}\s*\d+$/;

/** Whether a row matches a free-text query (accent- and case-insensitive) and a quick filter. A query written as a
 * lettered code ("P 31", "p31") finds only the rows of that code (P31: not P315, not i31, not a name with "p" and
 * "31" in it); any other query is matched word by word against the name, the description, the keys, the register
 * and the codes, and also finds the rows whose code contains it without spaces ("535"). */
export function matchesRow(
  row: Row,
  query: string,
  filter: RowFilter,
  readings: Record<string, Reading | null>,
  language: string,
): boolean {
  if (filter === "writable" && (!row.writable || row.edited_on)) return false;
  if (filter === "followed" && !row.listened && !row.follow?.enabled) return false;
  if (filter === "unread" && readingOf(row, readings) !== null) return false;
  const terms = fold(query).trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const codes = (row.vendor_codes ?? []).map((c) => codeKey(fold(c.code)));
  const wanted = codeKey(fold(query));
  if (CODE_QUERY.test(fold(query).trim())) return codes.includes(wanted);
  if (codes.some((code) => code.includes(wanted))) return true;
  const haystack = fold([
    label(row.label, language),
    label(row.description, language),
    row.key,
    row.message,
    row.writable?.register ?? "",
    ...(row.vendor_codes ?? []).map((c) => c.code),
  ].join(" "));
  return terms.every((term) => haystack.includes(term));
}

/** A change of the write journal as a line of the panel's table (the time is formatted by the caller). */
export function journalLine(entry: JournalEntry, language: string): {
  what: string; change: string; read_back: string; result: string; frames: string; user: string;
} {
  const setting = label(entry.label, language) || entry.key;
  const device = label(entry.device, language);
  const day = entry.day ? ` — ${(WEEKDAYS[language] ?? WEEKDAYS.en)[entry.day - 1] ?? entry.day}` : "";
  return {
    what: `${device ? `${device} — ` : ""}${setting}${day}`,
    change: entry.before === null ? entry.after : `${entry.before} → ${entry.after}`,
    read_back: entry.read_back ?? "—",
    result: entry.result_text,
    frames: entry.frames.join(", ") || "—",
    user: entry.user ?? "—",
  };
}
