# History

The release notes on GitHub give each version in full; here only what changed what you install or see.

From 2027.1.0 on, the number is the year, the month and a count, as in Home Assistant.

- 2027.1.3 (2027-01-02), with the definitions 5.0.0: **the settings of room unit 2 that room unit 1 keeps are changed from either page**; the change is written to room unit 1
  and both heating circuits follow. The order of two boilers (533, 534: two places, one after the other) and the function of input H1 of the heating modules 2 and 3 can be changed.
  **30 settings of the boilers WTC-GB** (P13 to P18, P20, P23, P30 to P32, P34, P36 to P38, P40 to P51, P70, A14, A33; P13, P16, P17, A14 and A33 never tried on a real boiler) can be changed in the panel, through a bridge that offers them and
  only once its option `boiler_writes_enabled` is on.
  On a phone, the flow chart of the installation overview is open from the start.
- 2027.1.2 (2027-01-01): **find where a setting is kept**, on the page *Checks*: you change a setting at a room unit or a heating module and put it back,
  the page shows which values moved. It writes nothing, and reminds you of the first value until it is back.
  **Try a write**, on the same page and only with writes open: a room temperature or the hot water setpoint is moved by one step, read back, and put back. Definitions 4.13.0.
- 2027.1.1 (2026-12-31): **the page *Checks* asks questions** your devices can settle, five at most at a time, with the definitions 4.12.0. Answers stay on
  your Home Assistant; nothing is sent unless you send it. Most questions need the option `experimental_reads` of the add-on. A word the page does not know (HA for on) is no longer called different, and *Copy the text* works without https.
- 2027.1.0 (2026-12-31): **the page *Checks*** of the panel compares a value with the display of the device. Definitions 4.11.0: outside
  sensor configured on the WTC-GB, burner hours and starts since the reset (I41, I40) on the WTC-A 03.15, ten readings of the WTC-A 02.16.
- 2.22.2 (2026-12-30): **a missing sensor is no longer shown as a temperature** in four more readings, with the definitions 4.10.1:
  the room temperature and the outside temperature of a room unit (-100 °C), the hot-water temperature of an oil boiler
  WTC-OB (-40 °C) and the one kept with each fault in its history (-60, -50 or -40 °C). The sensors read unknown with the
  attribute `no_sensor`, the panel says "no sensor", and the fault history gives no value. Seen on two oil boilers by
  [raedically](https://github.com/raedically). ebusd and the bridge need no update for it. No entity changes, and nothing
  has to be done; the values Home Assistant recorded before stay in its history.
- 2.22.1 (2026-12-30): **the clock offset is known on an installation without a system manager.** There the room unit
  (WCM-FS) sends the date and time without a second, which was taken for no broadcast: the offset stayed unknown, and
  *Set the clock* sent 0 °C as outside temperature instead of the one last heard. Found by
  [raedically](https://github.com/raedically) in the Weishaupt2MQTT bridge. For a direct connection to ebusd; through the
  bridge nothing changes. The definitions stay 4.10.0. No entity changes, and nothing has to be done.
- 2.22.0 (2026-12-30): **the panel shows the flow chart** in its installation overview, under the tiles, with no card to
  add. It is drawn as detected, without the corrections of a card. Where it stands upright (a phone, a small window) it is
  folded under its title, and a click opens it. The dashboard card does not change. Tried in a Home Assistant 2026.10.4
  with a simulated bus. The definitions stay 4.10.0. No entity changes, and nothing has to be done.
- 2.21.0 (2026-12-30): **the flow chart card can be corrected in its editor** (see
  [Dashboard card: the flow chart](manual.md#dashboard-card-the-flow-chart)): a name and radiators or floor for a circuit, another
  separation than the one detected, a circuit or the hot water left out when it is not connected, and the place of a pump
  on an output of the system manager (a desludging or circulation pump, for example). It changes the drawing only: nothing
  is sent to the installation. A card without corrections draws what it drew. Tried in a Home Assistant 2026.10.4 with a
  simulated bus. The definitions stay 4.10.0. No entity changes, and nothing has to be done.
- 2.20.1 (2026-12-30): **a new icon**, with the Weishaupt wordmark, of the same family as the one of the app
  Weishaupt2MQTT. The integration stays unofficial. The flow chart of 2.20.0 was since seen on an installation, at a
  standstill: two boilers, a plate heat exchanger, three circuits and hot water, drawn without a setting. Nothing else
  changes.
- 2.20.0 (2026-12-30): **a flow chart of the installation as a dashboard card** (see
  [Dashboard card: the flow chart](manual.md#dashboard-card-the-flow-chart)): boilers, plate heat exchanger or low-loss header,
  heating circuits and hot water, with their live values. It is drawn from what the installation has, reads only, and is
  there for every user. Tried in a Home Assistant 2026.10.4 with a simulated bus, not yet on an installation.
  **A dashboard no longer shows "Custom element doesn't exist" for the cards of this integration**: when the browser
  had their file ready before Home Assistant's own, they were forgotten until the page was loaded again.
  The definitions stay 4.10.0. No entity changes, and nothing has to be done.
- 2.19.0 (2026-12-28; there is no 2.18.0): **one setting of a boiler can be changed**, the minimum pump speed (P42)
  of a gas boiler WTC-A of software 03.15, through the bridge 0.8.0 with the definitions 4.10.0 and its option
  `boiler_writes_enabled`, off by default. **Not tried on a real boiler by this project: read the warning in [What is writable](manual.md#what-is-writable) first.** Every other boiler and setting, and
  every boiler over your own ebusd, stays read only. A fault that shows up only after the check of the write is not seen. The outcome goes to the journal also when Home Assistant was restarted
  during the three minutes of a write.
  **What a device clears by itself is put back**, once you confirmed it (see
  [What is writable](manual.md#what-is-writable)). Before, the confirmation only asked you to note the values.
  *Holiday period*: when you take a room unit out of *Standby* in Home Assistant, the two years that Standby cleared are
  written back. *Type of a heating circuit*: the slope and the maximum flow temperature are kept for each type, and written
  back when you return to it; for another type nothing is written, and a repair shows the values before and after.
  The confirmation says beforehand what will be written. If something stops it, a repair gives the values to enter by hand.
  **Limits**: writes stay off by default, and with writes off nothing is put back. This was tested on simulated devices
  only, never on a real one: the first time, compare the values on the device with those of the confirmation. A change
  made at the device itself is not put back. If the values cannot be read before the change, the confirmation asks you to
  note them, as before.
  The definitions shipped are 4.10.0. **Two more settings can be changed**, the hot-water switching differential of the room units 1
  and 3 (installer level). Six more settings of room unit 2 are those of room unit 1, and are changed there. A gas boiler WTC-A
  of software 03.15 has five new readings, created disabled: the time left of the burner cycle lock, the command of the changeover
  valve (not its position), the hot-water demand, and the minimum and maximum pump speed (P42, P43). If you
  use the bridge's experimental reads: the sensor of the cycle lock stays, those of the valve and of the demand are replaced
  by on/off sensors, and two others of the same message (summer/winter, chimney sweep) are gone; one you renamed stays,
  named in a repair.
  **What to do**: nothing has to be changed, and no other entity gets another name or ID. With a WTC-A 03.15 and your own
  ebusd, load 4.10.0 in ebusd, or a repair names the new readings as missing. The bridge 0.7.0 has 4.9.0 and works as
  before: the five stay without a value, unless its experimental reads are on for the first three.
  Also: the name of a message is no longer cut in two in the confirmation through a bridge; in French, German and Dutch, the
  system manager, the heating modules and the room units have the names of their devices everywhere, and some terms are
  corrected.
- 2.17.0 (2026-12-27): the definitions shipped are 4.9.0. **97 more settings can be changed**, 184 in all, 12 weekly
  programs and the clock as before ([What is writable](manual.md#what-is-writable)); 87 of the new ones are at the installer level.
  **Update the add-on or the bridge (0.7.0) first**, or load 4.9.0 in your own ebusd: until then the new settings are read
  only (see [Compatibility](manual.md#compatibility)). With writes enabled each gets an entity named like its sensor with
  "(setting)"; no entity gets another name or ID. The function of input H1 of the system manager has other names for two
  numbers: change an automation that compares them.
  New kinds: a choice that takes fewer entries than it shows, and a time of day. The confirmation shows what the
  definitions say of the setting and, for *Standby* and the type of a heating circuit, what else the device changes. The
  legionella protection (but its start time), the dates of summer time, the boiler delay and the function of input H1 of
  room unit 2 are changed on room unit 1, as the panel says.
  After a start over ebusd with writes on, the days of the weekly programs show about 5 minutes later than before (counted
  on a simulated bus with everything enabled): the settings are read first.
  Through the bridge, the entities are unavailable while Home Assistant is not connected to the MQTT broker (a
  network cut, a broker that was killed). The last values stayed shown as current, without any limit. A read or a write
  under way when the connection is lost ends at once with an error, and is not sent again once the connection is back.
  The entities are unavailable too when the broker was killed and came back with its stored messages, and the bridge has
  not been heard for 90 s: old values stayed shown as current until the bridge ran again. Works with every bridge. The
  switch *Writes*, turned while Home Assistant is not connected to the broker, is an error at once: before, it acted on the
  bridge after the reconnection. A failed write is told as not sent only when that is sure, else as not certain, with the
  value to be checked (the error, the repair and the logbook said *not sent* also when ebusd or the bridge may have had it).
  An automation that looks for the error `write_failed` or the result `connection lost`: see `write_unknown` and `unknown`.
  Through the bridge, a setting it calls read only is refused before it is sent.
  A setting is held to the settings linked to it also when those can only be read here (an ebusd not granted the level
  `install`; the setback temperature of room unit 2, which room unit 1 keeps): that bound was not applied before.
  Ready for the definitions 5.0.0: they are accepted, and the entities they rename are kept (see
  [Compatibility](manual.md#compatibility)). What a later bridge leaves out, because its ebusd runs other definitions, has a repair.
- 2.16.0 (2026-12-26): the definitions shipped are 4.8.0, and known defects are corrected. No entity gets another name
  or ID, except those of the bridge's experimental reads (below). ebusd or the bridge can be updated before or after the
  integration; coming from 2.13.1 or older with the ebusd transport, update the integration first (see 2.14.0). With the
  files of ebusd still on 4.7.1, a WTC-A 03.15 or 12.00 has a repair, which names its new values as missing. New, created
  disabled: the user settings of a WTC-A at `08` (12.00, 03.15 and 02.16), the fan speed and the pump signal of a WTC-A
  03.15 and, as boiler 2 to 5, its burner load, and the boiler WTC-A of software 02.16. **With the bridge's experimental
  reads on**, the sensors of the WTC-A that are now established lose *experimental_unverified* in their entity ID if you
  left them disabled (one you enabled keeps its ID), and those 4.8.0 no longer has are removed: the set fan speed of a
  03.15, its burner load at `08` (the status gives it), and, of the user settings, the flow setpoints of a 03.15, the
  hot-water setpoint of a 12.00 and the summer/winter flag of both. One you renamed stays, named in a repair. A setting
  with a range that holds no value, and a holiday date that is not set, are unknown. Writes: nothing is offered nor sent to
  room unit 2 or 3 where a heating module answers in its place, told by the version read from the device, again
  before a write when that was more than 5 minutes ago; the panel says so on the page of that device. *Set the clock* confirmed with too little time before second 00 is sent at the minute
  after. Read: the WTC-A of software 03.06 is not read beside a system manager, which answers in its place; the status a
  device no longer sends becomes unknown after 15 minutes, also when ebusd or the bridge started again since (through a
  bridge, from version 0.6.9); the number of a fault a
  boiler sends as its phase is shown with its meaning (for a WTC-A through a bridge, from version 0.6.9); the load of a
  boiler stays between two heat demands; a program slot starting at midnight is read (through a bridge, from version 0.6.9), one of no length (`00:00-00:00`) is
  unused, and a legionella protection at midnight is shown as `00:00`. The panel: no table of settings scrolls sideways on
  a tablet, a fault known only by its number in the phase is counted, a fault number of the system manager or a room unit
  that a boiler gives too is counted for the boiler only, a single oil boiler shows its outside temperature, and without a
  system manager the hot-water programs of a room unit are no longer called stored only. The overview gives the fault of a
  boiler as its state, and keeps the last known faults, named as such, while ebusd or the bridge does not answer. The
  heating curve has no line for a summer/winter changeover that is off. The installation report names the bridge's version and reads the
  boilers 3 to 5, the circuits 4 to 8 and the modules at 54 to 57 too; through a bridge, what its own copy of the list
  holds.
- 2.15.0: the panel is easier to read; the definitions stay 4.7.1, and the entities and what can be written do not
  change. The overview starts with the figures of the installation, then its boilers and its circuits as tables. In the
  device tables the values nothing reads are folded in one line, and a program not read yet takes one line. Addresses,
  registers and versions are under *Technical details*. A phone has one bar for the title, the writes, the search and
  the actions. Leaving the panel by a link, or closing the tab, with a weekly program changed and not written asks
  first. The installation card can show one installation of several. Corrected: through the bridge, a weekly program
  written from the panel was told as *not written* although it was, and the action `weishaupt.set_program` now returns
  `written` and `unchanged` there too; a program opened for editing before it was read, then read, counted its empty
  days as changes, which writing would have cleared.
- 2.14.0: the definitions shipped are 4.7.1. From this version on the integration reads ebusd or the bridge on 4.7.0 as
  on 4.7.1, and the order of the updates does not matter. **With the ebusd transport, still update the integration
  before the files of ebusd**: 2.13.1 drops every message whose type 4.7.1 changes (225 on the test installation),
  until it is updated. With ebusd still on 4.7.0, only a WTC-A 03.15 has a repair, which names its new values as
  missing. A register the system manager, a heating module or a room unit holds no value for is unknown, no longer
  32768 or 3276.8, and is not written. The action `homeassistant.update_entity` reads a value from its device at once
  ([Reading a value now](manual.md#reading-a-value-now)). The fault numbers of the system manager and the room units are read in
  the list of the boiler installed, with a list of its own for the WTC-A; beside a boiler the definitions do not cover
  the number stands alone (through the bridge from 0.6.5). A WTC-A 03.15 has the total burner starts, burner hours and
  operating hours, and, created disabled, the flue gas temperature and the ionisation signal. The sensor *Circulation
  time with legionella (stored)* (P609) of the room units is now named *Circulation run time, legionella protection
  and hot-water push (stored)*; its entity ID and history stay. The clock is sent at second 00 also while reads wait,
  and a write no longer closer to a read than the gap.
- 2.13.1: while the bridge or ebusd does not answer, the overview of the panel shows the last values received, as
  its banner says and as the other pages do; it showed dashes. The entities and the dashboard card stay unavailable.
- 2.13.0: the definitions shipped are 4.7.0. **Update the Weishaupt2MQTT add-on to 0.14.0 (or, with the ebusd
  transport, the files of ebusd to 4.7.0) first, or at the same time.** The devices of the panel's menu fold, and
  start folded and grouped beyond six devices; on a phone the panel shows a line per setting in place of its tables,
  with the menu and the actions of the header behind buttons. The panel comes back by itself when the integration
  loads later, and the report, the CSV and the snapshots show "off" and "no sensor" as the panel does. Everything
  new on the bus is read only. New devices: heating circuits 5 to 8, a fifth boiler, and a WTC-OB or WTC-A as boiler 2 to 5; the overview
  shows one box per boiler, mixed cascades included. New values: opening and closing of the mixer of the heating
  modules 2 and 3 (enabled), the short-cycle lock P34 of the boilers 1 and 2 and two settings of the legionella
  protection (created disabled). Removed, as no device confirmed them there: the manufacturer settings of the boilers
  3 and 4, the hot-water switching difference and the start time of the legionella protection of heating circuit 4;
  with the bridge's experimental reads they stay, with their history. The offline banner and a refused write say when
  it is the bridge that is offline. A summer/winter changeover set to off is read as off (it had no value); with
  ebusd still on 4.6.0 it is read as before and not written.
- 2.12.0: the definitions shipped are 4.6.0. **Update the Weishaupt2MQTT add-on to 0.13.0 (or, with the ebusd
  transport, the files of ebusd to 4.6.0) first, or at the same time.** Everything new is read only. Each gas boiler
  WTC-GB has 27 manufacturer settings, created disabled, and the burner hours at its last service. A WTC-A has more
  of its settings, 30 on the automat 03.15, 28 on 12.00 and 8 on 03.06, created disabled, and 03.06 also the total
  burner starts, burner hours and operating hours. The heating modules and room units have a hot-water switching
  difference, the modules the longest hot-water loading and the function of the input H1, the room units the start
  time of the legionella protection, all created disabled. Until the update these have no value with the add-on,
  and with ebusd on 4.5.0 a repair names them as missing; on the automat 03.15, four settings shown before (P20, P30, P31
  and P41) have no value either until the add-on is updated. No ordinary value is renamed or
  removed, and nothing changes for the writes.
- 2.11.0: the definitions shipped are 4.5.0. **Update the Weishaupt2MQTT add-on to 0.12.0 (or, with the ebusd
  transport, the files of ebusd to 4.5.0) first, or at the same time.** A new device appears where something answers at
  the address `1c`: heating circuit 4, read only. A room unit WCM-FS there gives the values, settings and weekly
  programs of a room unit; a heating module WCM-EM gives 11 values and is shown as a WCM-EM. On a solar controller
  WRSol 2.40 of software 2422, the collector power is now an ordinary sensor, and the experimental one
  (`CollectorPowerRaw`) is removed; with ebusd still on 4.4.0, a repair names the value as missing until the update.
  No ordinary value is renamed or removed, and nothing changes for the writes.
- 2.10.0: the panel has the button of Home Assistant's menu on a narrow screen, or when the sidebar is always hidden:
  on a phone, nothing led back to the menu. The definitions shipped are 4.4.0: **update the Weishaupt2MQTT add-on to
  0.11.0 (or, with the ebusd transport, the files of ebusd to 4.4.0) first, or at the same time.** One more value of
  room unit 1, the correction of its room sensor, read only, as a diagnostic sensor created disabled; read on a remote
  control WCM-FB, while the room units WCM-FS of the test installation answer 0. Until the update it has no value with
  the add-on, and with ebusd on 4.3.0 a repair names it as missing. Two values of the solar controller WRSol 2.40 join
  the experimental reads. Nothing is removed or renamed, and nothing changes for the writes.
- 2.9.0: the definitions shipped are 4.3.0. **Update the Weishaupt2MQTT add-on to 0.10.0 (or, with the ebusd
  transport, the files of ebusd to 4.3.0) first, or at the same time.** 13 more settings of each gas boiler WTC-GB
  are read, as diagnostic sensors created disabled: hot-water switching difference, frost protection, pump control,
  functions of the outputs MFA 2 and VA 1, gas type, flue gas damper and others. Three of them (P13, P16, P17) have a
  value only on a boiler without a flue gas damper. The automat 03.06 of the WTC 15-A has eight more settings. Until
  the update they have no value with the add-on, and with ebusd on 4.2.0 a repair names them as missing. Nothing is
  removed or renamed, and nothing changes for the writes.
- 2.8.1: an experimental sensor whose value the definitions have since established becomes an ordinary one. If you
  had turned the experimental reads on, with 2.7, and left such a sensor disabled, 2.8.0 kept it disabled with
  *experimental_unverified* in its entity ID, even with the experimental reads turned off since. At the first start
  of 2.8.1 it gets the entity ID of an ordinary entity, and is enabled if an ordinary one is (the integration
  reloads once, 30 seconds later). A sensor you had enabled, disabled, named or customised yourself does not change.
  Same definitions, 4.2.0; nothing to change in the add-on.
- 2.8.0: the definitions shipped are 4.2.0. **Update the Weishaupt2MQTT add-on to 0.9.0 (or, with the ebusd
  transport, the files of ebusd to 4.2.0) first, or at the same time.** 42 values that were experimental are
  ordinary read-only entities: outputs MFA 1 and VA and the operating mode of the system manager, fault code,
  optimisation, H1 function and screed drying of the room units, pump speeds, frost protection and other settings of
  the heating modules 2 and 3, flow differential of the boilers 1 and 2. The seven live ones are created enabled, the
  settings disabled; one you had enabled as experimental keeps its entity ID and history. Until the update, they have
  no value with the add-on (0.8.1 and earlier also never read the outputs MFA 1 and VA, the screed drying day, and
  the pump and H1 release of the heating modules), and with ebusd on 4.1.0 a repair names them as missing. The room
  units are named after their heating circuit (*Room unit – heating circuit 1*, formerly *Room unit 1*): device
  names you set and existing entity IDs do not change. The three grouped reads of the oil boiler's counters are
  no longer experimental sensors; the counters themselves are unchanged.
- 2.7.1: the definitions shipped are 4.1.0 (the Weishaupt2MQTT add-on 0.8.0, bridge 0.6.0, bundles them); nothing
  to change when you update, and an ebusd or a bridge still on 4.0.0 is fine. 4.1.0 adds 47 hypotheses (373 in all:
  register reads of the boilers, heating modules and room units, and three reads of two registers of the oil boiler
  WTC-OB in one telegram, its burner starts, burner hours and oil consumption): with the experimental reads of the
  add-on 0.8.0 on they appear as the other hypotheses do, diagnostic sensors created disabled (the installation
  report of the bridge 0.6.0 reads the grouped ones too). Its alternates (54 second paths at
  the ebusd level `service`, outside the messages) are left alone: no entity, no repair, never read. Internal
  refactoring too, with nothing to see: the panel's server side is split into smaller modules (fault tables,
  settings snapshots), the entry setup shares one code path between the ebusd and the bridge transports, and the
  panel's strings, styles and views are in their own source files; the built panel and card behave as in 2.7.0. The
  code is now checked by ruff in the tests workflow.
- 2.7.0 (before it the betas 2.7.0b1, on a candidate of the definitions 4.0.0, and 2.7.0b2, on their pre-release
  4.0.0-rc.2; tags `v2.7.0b1` and `v2.7.0b2`, GitHub pre-releases): the definitions shipped are 4.0.0, and
  definitions up to 4.x are accepted, their pre-releases (`4.0.0-rc.1`) too; the report
  says when the add-on runs its bundled pre-release. ebusd access levels: the 41
  installer settings (the system manager's settings, its hot-water setpoint among them, the room units' flow limits,
  frost protection limit, boost offset and switch-on lead time…) carry the level `install`; ebusd lists their write
  only when it is started with `--accesslevel=install` (the add-on's installer writes do it), and a setting it does
  not list says so. Through the bridge a write goes to the topic the bridge takes it on, as the bridge's own
  `bridge/metadata` says (its definitions may be older than the integration's), else by the level; the heating
  curves, frost protection room temperatures and summer / winter changeover are of the user level but still wait for
  a confirmation here. The holiday dates and temperature level of the room units are comfort settings from 4.0.0:
  written at once. Room unit 2 reads the holiday period of room unit 1 (from 2.7.0b2): its six
  holiday dates are sensors only, the panel points to room unit 1, and the six numbers *Room unit 2 Holiday …
  (setting)* of 2.6.0 and 2.7.0b1 are removed at the first start (one you renamed stays, named in a repair; delete it by hand). Experimental reads: with the Weishaupt2MQTT add-on 0.6.0 and its experimental reads on, the
  values of the hypotheses of the definitions (326 messages, among them the stored settings and programs of the
  remote control WCM-FB and the automat values of the gas boilers WTC-A; their meaning not
  verified) appear as diagnostic sensors,
  created disabled, named *… (experimental, unverified)*, with the claim and what to compare on the panel as
  attributes, and as rows marked experimental in the panel; they are never written, never compared with ebusd's
  definitions, and gone again when the reads are turned off. The installation report fills the issue's *Values on
  the displays* with them. Names in Polish and Italian from the metadata. A file that holds part of its device's
  messages (`subset_files`, from 4.0.0: the WRSol 2.40's `fc..wrsol.SW2422`, without the collector power) is
  known when connected to ebusd: what it leaves out is no longer named as missing nor offered for writing. New
  since 2.7.0b2: the gas boiler WTC-A with automat software 03.06 (a WTC 15-A, file `08.w.ga306.SW0306`, read at
  `f6`): burner starts and hours since reset, and four installer parameters (P31, P41, P51, P52) as diagnostic
  sensors created disabled. The remote control WCM-FB now loads the room unit's own file (`35.w.fs1`, `75.w.fs2`),
  as an FS 2.0 does: the second files of 4.0.0-rc.1 and rc.2 (`35.w.fs1.HW0000`, `75.w.fs2.HW0000`) are gone, and
  nothing changes in Home Assistant.
- 2.6.0: the definitions shipped are 3.9.0. The holiday years of the room units are settings: *Holiday start year
  (setting)* and *Holiday end year (setting)* on room units 1 to 3, 0 to 99 (the year in two digits, 0: no holiday
  period), at regulation level like the holiday days and months: with the switch **Writes** on, a change waits for a
  confirmation (*Settings → Repairs*, or the dialog of the panel). Through ebusd they are written with the files of
  3.8.0 as well (same register). Through the bridge they need the Weishaupt2MQTT add-on 0.5.2 (bridge 0.4.7,
  definitions 3.9.0) with its installer writes on; an earlier bridge has no range for them and refuses them, so they
  stay read-only there, the panel says why. `ErrorId` of the system manager and the room units is named
  `HistorySelector` (*History selector (entry shown)*): the four sensors keep their entity id and history, disabled
  diagnostics as before. The room units' frost protection limit reads +1.0 when the frost protection is off: shown
  as *off* (no value, attribute `off: true`), and 1.0 is never written (the range stays -20 to 0 °C). The storage
  tank switching difference is held to 1 to 7 K. New: the WRSol's collector power (kW) and average collector pump
  speed (%), and 25 read-only settings of the system manager, the heating modules 2 and 3 and the room units,
  disabled by default. Load the definitions 3.9.0 in ebusd (the Weishaupt2MQTT add-on 0.5.2) when convenient: with
  3.8.0, `HistorySelector`, the two WRSol values and the new settings are missing (a repair names them).
  The panel has a **Data logger** tab: the values of a device against time from Home
  Assistant's history and long-term statistics, with presets after the vendor tool's graph window (gas boiler, oil
  boiler WTC-OB, heating circuit), on/off lanes, gaps marked, a tooltip, a legend that hides a value and a CSV export.
  It asks nothing from the bus; its points are as frequent as the polling (5 minutes by default).
- 2.5.0: the definitions shipped are 3.8.0 (3.7.0 renamed the WRSol; 3.8.0 is compatible with it). The WRSol solar controller's circuit is named `wrsol` (it was `sol`)
  and its tank temperatures *Storage top* and *Storage bottom* (they were *Buffer top* and *Buffer bottom*): the
  seven sensors keep their entity id and history and take the new names. An ebusd or a bridge still on 3.4 to 3.6
  (circuit `sol`) is still read, under the new names (the log says so once at start); the bridge 0.4.5 publishes
  the WRSol under both circuits (`sol` kept for the integration 2.4 until the bridge 0.6.0), of which `wrsol` is
  read. The WRSol stays whatever is updated first. The gas boiler WTC-A gains read-only installer
  parameters from its memory, disabled by default: two of the automat 12.00, three more of the automat 03.15. The
  heating modules and room units show the operating mode 20 (boiler standby). The installation report reads the
  WRSol's memory as well, asks at most 120 requests and names any it left out. From 3.8.0: the WRSol's solar pump
  speed (%), and the oil boiler WTC-OB's fault history labelled from its own list of warning and fault codes (F30
  is the flow sensor there, not what the gas boilers' list says). Load the definitions 3.8.0 in ebusd (the
  Weishaupt2MQTT add-on 0.5.1) when convenient: with 3.7.0 only the pump speed is missing, with 3.4 to 3.6 also the
  new settings and the mode 20 (a repair names them).
- 2.4.1: the definitions shipped are 3.5.0. The heating modules' *Requested flow setpoint* and *Room temperature*
  (from `HcMode`) are read one byte later, as they are sent: the setpoint keeps its fraction (shown with two
  decimals), the room temperature is in whole degrees, and a room unit without a sensor still reads unknown. The
  values shift slightly; the entities stay the same. The gas boiler WTC-A with automat 03.15 gains two read-only
  sensors, P20 and P30 from its memory, disabled by default. Load the definitions 3.5.0 in ebusd with the update:
  with an ebusd on 3.4.x the heating modules' `HcMode` differs, is not read, and a repair names it. Through the
  bridge, the values are those of the definitions the add-on bundles (3.5.0 from the add-on 0.4.4); the
  integration 2.4.0 already shows them, without the two new sensors.
- 2.4.0: the definitions shipped are 3.4.0: the WRSol 2.0 solar controller (software 2522, at `15`) is a device
  *Solar controller WRSol* with seven sensors: buffer top and bottom, collector and its daily maximum
  temperatures, partial yield (kWh) and total yield (MWh) as energy, collector pump hours as a duration; the
  yields and the pump hours are counters (`total_increasing`). Nothing is written to it. Load the definitions
  3.4.0 in ebusd (the Weishaupt2MQTT add-on 0.4.3) with the update; with 3.3.x the WRSol is not found and nothing
  else changes.
- 2.3.2: the definitions shipped are 3.3.0: a cascade of up to four gas boilers WTC-GB (boilers C and D at `38` and
  `78`, devices *Boiler 3* and *Boiler 4*) and up to eight heating circuits (heating modules 4 to 8 at `53` to `57`,
  their settings read only). They get the entities of their type, as the others; nothing is ever written to a
  boiler. A boiler alone on its bus: when no device is found, the integration asks `08` once for its identification
  (`scan 08`, a read) and, if a Weishaupt automat answers, a repair names `--scanconfig=08` for ebusd. With the
  MQTT bridge, the hourly write limit shown is the bridge's (`bridge/info`), not the entry's own option. Load the
  definitions 3.3.0 in ebusd (the Weishaupt2MQTT add-on 0.4.2) with the update; with 3.2.x the new devices are not
  found and nothing else changes.
- 2.3.1: with the MQTT bridge, the switch **Writes** shows the bridge's own guard (`bridge/info`), also after the
  bridge restarts or when another client switches it; it could show *off* while the bridge's writes were on. It
  follows the bridge both ways: a bridge that starts with writes on (its option `writes_enabled`) or that another
  client switches on turns the switch, and the integration's writes, on without anything done in Home Assistant.
  A start or reload of Home Assistant still turns them off. With the add-on up to 0.4.0, a restart of the add-on
  could bring writes back on from its stored state: update the add-on to 0.4.1. The definitions shipped are 3.2.3:
  on a gas boiler WTC-A with automat software 03.15, `SupplyMinTemp` (P30) and `OutsideTempCorrection` (P20) are
  read correctly in ebusd (one byte too many in their request up to 3.2.2); the file of the WRSol solar controller,
  which ebusd refused, is gone. The metadata is that of 3.2.1: nothing changes in the integration itself.
- 2.3.0: the definitions shipped are 3.2.1 (3.1.2 before). Oil boiler WTC-OB: the system pressure is the water
  pressure and its minimum `WaterPressureMin` (3.2.0); the entities keep their entity id and history. Under a system
  manager, with a WTC-OB or a WTC-A, the manager's status (`ka/Status`) is read where ebusd lists it (3.2.0), and
  the repair *A system manager and a boiler that decodes the status broadcast itself* goes. System manager: the
  de-couple minimum takes 8 to 78 °C (0 to 50 before). Gas boilers WTC-GB: inputs and outputs of the automat (air
  pressure switch, flame, gas valves, ignition, MFA1), diagnostic binary sensors, disabled by default, read on
  demand. Load 3.2.1 in ebusd, or update the Weishaupt2MQTT add-on to 0.4.0, first or together: see
  [Compatibility](manual.md#compatibility).
- 2.2.0: the [installation report](manual.md#installation-report), a button and the action
  `weishaupt.prepare_report`: a fixed list of reads, raw bytes next to decoded values, redacted, with a link to a new
  issue.
- 2.1.1: the definitions shipped are 3.1.2 (3.1.0 before). The oil boiler WTC-OB gets seven read-only sensors, all
  enabled: six from one read of its info values (`ob/SensorValues`, 3.1.1): flow, flue gas and return temperature in
  whole degrees, combustion air temperature, system pressure (bar) and combustion-chamber pressure (mbar); and its
  heating pump rating in % (`ob/PumpLoad`, i22, 3.1.2). Nothing changes for a gas installation. With an oil boiler,
  load 3.1.2 in ebusd too (the Weishaupt2MQTT add-on 0.2.2 bundles it): with an ebusd on 3.1.0 or 3.1.1 the repair
  on the definitions names the messages it lacks (ebusd mode), or their sensors stay without a value (MQTT mode);
  the other values are read as before. The flue gas of the boiler status, retired in 2.1.0, does
  not come back. Every sensor in bar or mbar (all on the oil boiler: system pressure, its minimum, combustion-chamber
  pressure) has the pressure device class; its unit and history do not change.

- 2.1.0: the definitions shipped are 3.1.0 (3.0.1 before). The heating module's room temperature from its room
  unit below −50 °C reads *unknown* as in 2.0.0, now because the definitions mark the field with a threshold
  (`absent_below`) rather than by a rule of the integration's own; the same holds for any field a later release
  marks so. Nothing to do in ebusd or in the bridge. With the Weishaupt2MQTT bridge, *Read now* in the panel asks the bridge
  to read at once (`refresh`) and lists what it could not read and why (bridge 0.2.0 or later); weekly programs have
  no *Read now* there any more. The heating curve also draws the frost protection curve, draws a gradient the bus
  did not establish dashed (or dotted where the vendor's chart does not cover it either), and shows what the formula
  does not establish (the step between gradients 9.5 and 10, above the flow maximum, the summer side of the
  changeover) hatched and in a list under the chart. In the boxes of the panel's overview and of the installation
  card, a long value (the oil boiler's phase *Control release (burner in operation)*) no longer runs over its label:
  it goes to a line of its own under the label and wraps there (aghulas/weishaupt-ebus#2). With definitions 3.1,
  byte 6 of the boiler status is a storage tank temperature, no longer a flue gas temperature: the *Flue gas
  temperature* sensors of the status are removed and new *Storage tank temperature* sensors, created disabled,
  replace them (see [What you get](manual.md#what-you-get)); load 3.1 in ebusd and in the bridge with this version. A
  device is now there only when ebusd loaded the file of its circuit at its address (`info`, or `find` where `info`
  names no file), not on a scan answer alone: an automat at 08 for which ebusd loaded upstream's Wolf file `08..hc`
  (a software the definitions do not cover yet) is no longer shown as a Weishaupt boiler, and 08 is listed in the
  diagnostics among the addresses without definitions. With a system manager and a WTC-OB, or a WTC-A with software
  12.00 or 03.15, on one bus, ebusd decodes the manager's status broadcast with the boiler's file and meaning and
  does not load the manager's own status: neither status is shown there, and a repair says that this combination
  is not established (no such installation is on record). The de-couple maximum of the system manager
  (parameter 553) is writable with 3.1: a number, a regulation setting confirmed before it is sent.

- 2.0.0: the definitions shipped are 3.0.1 (2.5.1 before), and the accepted range is `0.6.0` to `3.x`. With 3.0 in
  ebusd, the boiler status is read as the system manager's `ka/Status` and the oil boiler's `ob/Status`: the sensors
  of the broadcast `KaStatus` move to the system manager with their entity ids and history (unique ids change;
  four have new names from the definitions, see [What you get](manual.md#what-you-get)); `KaStatus` is then shown as
  superseded in the panel. `ControlVariation` of the room units becomes a choice with a select. The holiday years of
  the room units (`HolidayStartThird`, `HolidayEndThird`) are `HolidayStartYear` and `HolidayEndYear`, and the two
  power-request bits of the boiler status (`fan`, `burnerstatus`) are `powerrequested` and `powerrequesttaken`, on the
  broadcast `KaStatus`, on the system manager's status of each boiler and on `ka/Status`: their entities are
  unchanged, entity ids and history kept. With an ebusd still on 2.x, load the definitions 3.0.1 in ebusd too:
  until then the repair names `ka/Status` and the holiday years as missing, the holiday entities stay unavailable
  and the former `ControlVariation` number stays, unavailable (see [Compatibility](manual.md#compatibility)). In the MQTT
  mode the entry sets itself up again when the bridge announces other definitions. The panel opens on an overview of the installation, shows a fault banner under
  its header, draws 24-hour sparklines of the followed values and the heating curve of each room unit (from the
  formula of the definitions 3.0.1) with a preview of a change of gradient or room temperature, copies a weekly program to
  another device or circuit, keeps a write journal and settings snapshots to compare; a second dashboard card,
  *Weishaupt installation*, shows the overview to users who are not administrators. A change made through the
  bridge's program write now has its logbook entry too. The integration, the panel and the cards are also in German
  and Dutch (proposed translations, to be reviewed by native speakers), and so are the names of devices, entities and
  states, which the definitions 3.0.1 label in German and Dutch; English where a text or a label is missing in a
  language. **Behaviour change:** the entry's *Configure* button (the gear) opens the options again, as in any
  integration, and no longer the panel, which stays in the sidebar; *⋮ → Reconfigure* keeps the connection alone
  (the bridge, the ebusd endpoints), and the bus load, the writes and the telegram log of each ebusd are in the
  options only. The panel's header has an *Options* link to the entry on the integration's page
  (aghulas/ha-weishaupt#9). New option *Interval of the counters and fault memories* (*Bus load and writes*, ebusd
  mode): 10 minutes to 1 hour, 1 hour by default as before. A heating module's room temperature from its room unit below −50 °C reads
  *unknown* (no room temperature sent), not only −100.0 exactly.

- 1.8.0: the definitions shipped are 2.5.1 (2.4.1 before). The oil boiler WTC-OB gets nine read-only entities:
  *Burner load (i11)* (kW), *Weighted outside temperature (i12)*, *Flow setpoint (i13)*, *Flue gas temperature
  (i31)*, *Outside temperature (i33)*, *Hot-water temperature (i34)*, *Pump (register 466)* (0 off, 1 on) and *Fault
  code* (0 without a fault), enabled, and *Maximum flow temperature (P31)*, disabled like the other parameters. Phase
  7 of the oil burner reads *Control release (burner in operation)* in the fault memory, and the statistics
  sensor *Flame losses (by the symbol)* is now *Flame losses*. The P31 field of the parameter block now has the name
  of its block in front (*Heating curve, flow limits, burner and pump control – Maximum flow temperature (P31)*), the
  name alone going to the new entity; where the block's sensor already exists, it keeps its entity id and the new
  one gets the same id followed by `_2` (rename it if you enable it). No entity id or unique id changes, on a gas
  installation or an oil boiler. A sensor in kW (the burner load and burner ratings of the oil boiler) has the power
  device class. With ebusd, a state the definitions give no polling class is now read at the interval of the live
  values (5 minutes by default) instead of every 6 hours: the oil boiler's pump and fault code, and on a gas
  installation the mixer pump and H1 release of the heating modules (`em2`, `em3`), four more requests per interval
  there. A gas installation needs nothing in ebusd: its files are those of 2.4.1. With an oil boiler read
  through ebusd, load the definitions 2.5.1 in ebusd too: an ebusd still on 2.4.x lacks the nine messages, which
  then get no entity, and a repair names them. In the MQTT mode the nine entities are created and stay unknown
  until the bridge runs definitions 2.5.0 or later. The meaning of `ControlVariation` (room units) is no longer
  marked open: its number entity's `open_questions` attribute is empty.

- 1.7.0: the oil boiler WTC-OB of the definitions 2.4.0 (device type `oil_boiler`, circuit `ob`, address `08` in
  place of boiler 1) is a read-only device: live values, parameters, statistics, the F12/W12 counters and its fault
  memory of sixteen entries, never written. At `08`, the address two devices now share, the device is the one of the
  file ebusd loaded there (or of the circuit the bridge reads there), and neither is taken until a file is loaded:
  with the 2.4.0 metadata a gas installation no longer gets an oil-boiler device. With the bridge Weishaupt2MQTT, the
  fault memory of the boilers is read from `<circuit>/faults`: the fault-history sensors of `bc1` and `bc2`, unknown
  with the bridge until now, show the most recent fault, and so do the fault tables of the panel. The definitions
  shipped are 2.4.1 (1.6.0 before): an oil boiler needs no file beside the configuration, and in the MQTT mode the
  bridge 0.1.12 or later. With ebusd, load the definitions 2.4.1 in ebusd too: an ebusd still on a release before
  2.2.0 loaded `Operation` and `FanOperation` of the boilers without the units 2.2.0 added (`µA`, `1/s`) and
  `SwitchOnRuntime` of the room units without its divisor (2.0.0), so these messages get no entity and the repair
  names them, as it names the clock messages of the room units that release lacks. Six live sensors of the boilers
  (ionisation, fan speed set and actual) now have a unit, and Home Assistant reports the change of unit of their long-term
  statistics (*Developer tools → Statistics*); some entities have new names from the definitions (status bits of the boilers in the system manager and
  the broadcast: *Power requested*, *Power request taken*; the holiday registers of the room units: *year*), their
  entity ids unchanged. A metadata file 2.4.1 or older beside the configuration (put there for the oil boiler) is
  now refused as not newer, with a repair: remove it. In the MQTT mode the bridge must run definitions 2.x (the
  add-on Weishaupt2MQTT 0.1.6 or later): the values it publishes are taken as the shipped definitions describe them.

- 1.6.0: definitions 2.0 supported (the accepted range is now `0.6.0` to `2.x`). Definitions 2.0.0 publishes
  `SwitchOnRuntime` (optimised switch-on lead time of the room units) in **minutes**, 0 to 240 in steps of 15,
  where 1.x gave the raw quarter-hour count (0 to 10, unit minute): the value read is 15 times the raw one and the
  value written is divided by 15. A negative divisor of the definitions (`-15`) is now a multiplier everywhere:
  reading (the number entity shows 45, not 3), writing (45 sends the register value 3; a value that is not a
  multiple of 15 is refused before anything is sent, where ebusd would round it silently to another setting) and
  the step of the entity and of the panel. A stored value or an automation written for 1.x (3 for 45 minutes) must be
  changed to 45. Positive divisors and definitions 1.x behave as before. The write checks of a set-up whose ebusd
  loaded definitions 1.x are unchanged: with a 2.0.0 metadata file beside the configuration and an ebusd still on
  1.x, `SwitchOnRuntime` is named by the repair as differing, and gets no entity.

- 1.5.0: a first installation with the bridge Weishaupt2MQTT alone. *Add integration* now starts with a choice,
  *Weishaupt2MQTT (MQTT bridge)* or *ebusd (add-on or address)*; the first asks for the base topic and creates the
  entry once the bridge is found online on it, without any ebusd address (before, an entry had to be made against
  an ebusd and switched afterwards). The diagnostics download and the menus no longer assume an ebusd.
  Definitions 1.4.1 shipped: the vendor codes of the manuals (`P112`, `535`, `i35`) as the attributes
  `vendor_code` and `vendor_scheme` of 240 entities, a column of the panel (sortable, found by the search with or
  without spaces: `p31`, `P 31`), in the printable report and the CSV; the boiler files are those of automat
  software 1104 (`08.w.bc1.SW1104`, `18.w.bc2.SW1104`), nothing to change. Definitions 1.6.0 shipped: the
  operating mode of the room units and modules (five sensors, disabled by default), and the fault codes of the
  manuals with their labels on the fault values (attributes `fault_code` and `fault`, the fault memory's entries,
  the panel's fault tables).
- 1.2.0: definitions 1.3.0 shipped (687 messages, of which 686 can be read): boiler heating-specialist parameters
  (`InstallerParameters1`–`5`, new *Heating specialist parameters* menu), boiler fan speeds while firing
  (`FanOperation`), module H1 digital input (`H1Status`), 16-bit `FloorDryingTemp` / `RoomThermostatTemp`, and all
  five `fs2` programs marked `shared_with` `fs1`.
- 1.1.0: panel and card usability (global search, quick filters, program editing; no definitions change).
- 1.0.0: definitions 1.0.0 shipped and accepted (`>=0.6.0, <2.0`, 668/668 readable messages covered by fixtures);
  `stored_only` badge and note on room-unit DHW/circulation programs in the panel; `DeviceEntry.config_entry_id`
  in `services.py` (removes HA 2027.10 deprecation warning).
- 0.13.0: definitions 0.8.0 shipped and accepted (`>=0.6.0, <0.9`). Linked bounds (`write.below` / `write.above`,
  including `ka/ModulationMax` and `ka/ModulationMin`), `stored_only` on room-unit DHW/circulation programs,
  `pointer` metadata for boiler fault history, and `fs2` shared-store markers extended to `HCProgram2`, `DHWProgram`
  and `CircProgram`.
- 0.12.1: *Reconfigure* is a menu giving a UI path to bus load, writes and the telegram log per ebusd.
- 0.12.0: several ebusd per entry (the ebusd add-ons listed from the Supervisor), following the running one or
  pinned to one, with a repair when it does not answer; the build checked at every start, writes enabled or not;
  the telegram log set per ebusd. Existing entries are pinned to their address.
- 0.11.0: the panel reads on demand what no entity follows, per menu, per device or everything, with its cost
  first, a progress bar and a stop; and follows or stops following rows and programs, applied in one go.
- 0.10.2: documentation only: install the add-on with the run-time checksum from the start if you mean to write,
  *Reconfigure* when ebusd moves, one way to a shell, switch Writes off after use, the size of the telegram log;
  writing in one section, developer sections at the end.
- 0.10.1: documentation only: a first-installation path, what writing needs, a glossary, figures for
  definitions 0.6.0.
- 0.10.0: definitions 0.6.0 shipped and accepted (0.6.x; 0.5.x no longer). Renamed fields keep their entity; the
  legionella start time is a time, the hot-water excess temperature a difference in K, the mixer pumps binary
  sensors.
- 0.9: a dashboard card for one weekly program; nothing is written to a device that reads the value from another
  device's store.
- 0.8: devices that appear later are added, a device absent for 7 days can be removed from a repair; diagnostics
  without addresses or ids.
- 0.7: fault tables, a printable report and a CSV export in the panel; the entry waits for ebusd's scan.
- 0.6: the panel writes, through the same guard as the entities; the write switch is off after every restart.
- 0.5: the Weishaupt panel, read only.
- 0.4: a newer metadata file beside the configuration.
- 0.3: writes of the proven settings, programs and clock, with risk classes and the run-time checksum check.
- 0.2: read only, built from the metadata of the definitions.
- 0.1: raw telegrams from the integration's own register table.

