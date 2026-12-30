# Weishaupt WTC / WCM for Home Assistant (through ebusd)

An **unofficial** Home Assistant integration for Weishaupt WTC condensing boilers and their WCM
controllers (system manager, heating modules, room units). It reads them through
[ebusd](https://github.com/john30/ebusd) and shows, per device, the live values, states, counters,
fault memory, settings and weekly programs.

Not affiliated with Weishaupt or with the ebusd project. The Weishaupt name and logo are trademarks of their owner,
used here only to say which heating systems the integration is for. It is provided as is, without warranty (Apache License
2.0): the heating system remains the responsibility of its owner and installer, and the vendor's own controls
remain the reference.

**Read only unless you enable writes.** Out of the box it sends nothing to the heating system but read requests.
With writes enabled, it can change what a release of the definitions proves writable (with definitions 4.10.0, 186
settings, 12 weekly programs, the clock and, only if you turn it on in the bridge, one setting of a boiler; see [Writing settings](#writing-settings)) and nothing else, through
a write guard, with a confirmation by a person for every setting that changes the regulation. Its ebusd client
refuses every command other than `info`, `find`, `read`, one form of register write and the clock broadcast.

Words such as *circuit*, *source address*, *comfort* or *beside the configuration* are explained in
[Words used here](#words-used-here).

## First installation: reading

Do the steps in this order. Nothing here writes to the heating system.

### 1. ebusd, with the Weishaupt definitions loaded

- An eBUS adapter and **ebusd 26.1** connected to the bus. On Home Assistant OS this is an ebusd add-on. A stock
  ebusd (the add-on of [LukasGrebe/ha-addons](https://github.com/LukasGrebe/ha-addons)) is enough for reading.
  **If you mean to write settings later, install the add-on *eBUSd (Weishaupt CRC)* from the start** (see
  [What writing needs](#what-writing-needs)): it reads the same way, and changing add-on later means copying the
  definitions again, setting its options again and adding it to the entry ([Which ebusd](#which-ebusd)).
- **The Weishaupt definitions** loaded by that ebusd, started with `--scanconfig`: take a release tagged
  `weishaupt-…` from <https://github.com/aghulas/ebusd-configuration/releases>, best the one the integration ships (see
  [Compatibility](#compatibility); any from 0.6.0 is accepted), and follow its notice. Some figures of this README were
  counted with an older release: it is named beside them. These definitions are not part of the official ebusd configuration yet: with a local `--configpath`, ebusd no longer uses the official
  online files.
- A boiler alone on its bus (no system manager): ebusd scans an address only once another participant has
  addressed it, and nothing addresses the boiler at `08`. Start ebusd with `--scanconfig=08` in place of
  `--scanconfig`. Without it ebusd loads no file there: when no device is found, the integration asks `08` once
  for its identification (`scan 08`, a read), and if a Weishaupt automat answers, the repair *No Weishaupt device
  found: ebusd loaded no file at 08* names the setting.
- With the add-on: each option of ebusd is one entry of *Additional ebusd options*, and a folder in the add-on's
  configuration folder (`/addon_configs/<prefix>_ebusd/` on the host) is `/config/…` for ebusd (the add-on's
  documentation, *App config folder*).

**Check that ebusd loaded them**, before installing the integration, with `ebusctl` where ebusd runs. With the
add-on, the way used on the test installation: the add-on *Advanced SSH & Web Terminal*, its protection mode off
(on its own Info page); in its terminal, `sudo docker ps` shows the ebusd add-on's container
(`app_<prefix>_ebusd`), and each command below becomes `sudo docker exec app_<prefix>_ebusd ebusctl …`. The ebusd
add-on's documentation also offers a shell under its **Open Web UI**; that was not tried on the test installation. `ebusctl info` gives one line per device found, with the file it loaded:

```text
address 08: slave #11, scanned "MF=Kromschroeder;ID=W;SW=…;HW=…", loaded "kromschroeder/08.w.bc1.SW1104.csv"
address 15: slave #2, scanned "MF=Kromschroeder;ID=W;SW=…;HW=…", loaded "kromschroeder/15.w.ka.csv"
```

| Device | Address | File ebusd should load |
|---|---|---|
| Boiler 1, boiler 2 | 08, 18 | `08.w.bc1.SW1104`, `18.w.bc2.SW1104` (`08.w.bc1`, `18.w.bc2` up to definitions 1.3.x) |
| System manager, and its own heating circuit | 15, 50 | `15.w.ka`, `50.w.em1` |
| Heating module 2, heating module 3 | 51, 52 | `51.w.em2`, `52.w.em3` |
| Room units 1, 2, 3 | 35, 75, f5 | `35.w.fs1`, `75.w.fs2`, `f5.w.fs3` |
| Heating circuit 4: a room unit, or a heating module (definitions 4.5.0) | 1c | `1c.w.fs4` |
| Heating circuits 5, 6, 7, 8: a room unit, or a heating module (definitions 4.7.0) | 3c, 7c, fc, 24 | `3c.w.fs5`, `7c.w.fs6`, `fc.w.fs7`, `24.w.fs8` |
| Boilers 3, 4 (definitions 3.3.0) and 5 (4.7.0) | 38, 78, f8 | `38.w.bc3.SW1104`, `78.w.bc4.SW1104`, `f8.w.bc5.SW1104` |
| Oil boiler WTC-OB (definitions 2.4.0 and later), in place of boiler 1 | 08 | `08.w.ob.HW5103` |
| Gas boiler WTC-A, automat software 12.00 or 03.15 (definitions 3.1.0 and later) or 03.06 (definitions 4.0.0 and later), in place of boiler 1 | 08 | `08.w.ga12.SW1200`, `08.w.ga315.SW0315`, `08.w.ga306.SW0306` |
| WTC-OB or WTC-A (12.00 or 03.15) as boiler 2, 3, 4 or 5 of a cascade (definitions 4.7.0) | 18, 38, 78, f8 | the names above with the address and the place: `18.w.ob_2.HW5103`, `38.w.ga12_3.SW1200`, … |

The first line of `ebusctl info` names the ebusd build: `version: ebusd 26.1.p20261120` for the build with the
run-time checksum (`v26.1-weishaupt.2`), another string for a stock 26.1 (`ebusd 26.1.26.1` in the official image).
Only the devices of your installation appear. Then read one value, for example `ebusctl read -c bc1 SupplyTemp`
(the flow temperature of boiler 1). A device that loaded another file, or none, does not answer as these
definitions expect: do not go on with it, the integration will name its messages as missing. From definitions 1.4.0
the boiler files are those of the automat software the definitions were checked on, 11.04 (`SW=1104` in the scan):
a boiler with another software version does not load them, and the integration names its messages as missing.
A file the definitions mark as holding part of its device's messages (`subset_files` of the metadata; definitions
4.0.0 to 4.4.0 marked the WRSol 2.40's `fc..wrsol.SW2422`, 4.5.0 and later mark none) is not such a case: what it leaves out is
not read and not named as missing, its entities are removed, and the settings it reads only are not offered for
writing. This needs ebusd's `info` (the integration connected to ebusd); through the bridge the file is not known.

### 2. Let Home Assistant reach ebusd

The integration talks to ebusd's TCP command port, **8888** unless ebusd was started with another `--port`.

- **ebusd as an add-on of the same Home Assistant**: nothing to type. On Home Assistant OS the integration lists the
  ebusd add-ons installed (from the Supervisor) with their state; tick those it may use (see
  [Which ebusd](#which-ebusd)). Each add-on's host name is `<prefix>-ebusd` (the prefix of the add-on's folder
  `<prefix>_ebusd` with a hyphen, shown on its Info page) and its port 8888. The integration connects through Home
  Assistant's internal network: it was checked on the test installation with port 8888 not published, reading as
  usual. Publishing the port on the host is only for clients outside Home Assistant.
- **ebusd on another machine**: its address and port.

Anyone who can open this port can send ebusd any command, writes to the boilers and controllers included. Publish
port 8888 of the add-on on the host (its *Network* settings) only if another machine needs it, and keep ebusd on a
network you trust.

### 3. Install the integration through HACS

[HACS](https://hacs.xyz) must be installed first.

1. HACS → ⋮ → *Custom repositories* → add `https://github.com/aghulas/ha-weishaupt`, type *Integration*.
2. Install *Weishaupt WTC / WCM (ebusd, unofficial)*, then restart Home Assistant.

Without HACS: copy `custom_components/weishaupt` from the source archive of the
[latest release](https://github.com/aghulas/ha-weishaupt/releases/latest) (not from the default branch, which
may hold a beta) into the `custom_components` folder of the Home Assistant configuration and restart.

### 4. Add the entry

*Settings → Devices & services → Add integration → Weishaupt*, then *ebusd (add-on or address)* (the other
choice, the MQTT bridge, is [With Weishaupt2MQTT](#with-weishaupt2mqtt-mqtt)). On Home Assistant OS: tick the ebusd add-ons (the
running ones are ticked), and, if ebusd also runs elsewhere, its host and port. Otherwise: host and port from
step 2. The connection is tested (`info` only) before the entry is created; *No ebusd answers at this address*
means none of them could be reached. A stopped add-on is kept without being tested.

### 5. What you then see

- A device **ebusd** and one device per controller found on the bus: *Boiler 1*, *Boiler 2*, *System manager*,
  *Heating module 2*, *Heating module 3*, *Room unit – heating circuit 1/2/3*, *Heating circuit 4* to *8*, and *Installation* for what is broadcast.
- On an installation with all nine devices, 673 entities, 202 of them enabled: live values, states, operating
  counters, fault memories. Settings and weekly programs exist as disabled diagnostic sensors: enable those you
  want ([What you get](#what-you-get)).
- The first values within a few minutes: after a start every enabled message is asked from the device, one request
  every 2 s (85 messages with the entities enabled by default, 13 of them from ebusd's cache).
- Under *Settings → Repairs*, if something is wrong: *No Weishaupt device found on the bus*, or *The definitions
  loaded by ebusd are not those this integration expects*, which names the messages and the release expected
  (those messages get no entity; the others work).
- An entry **Weishaupt** in the sidebar for administrators ([the panel](#the-weishaupt-panel)).

**If ebusd moves** (another add-on, so another host name, or another machine): see [Which ebusd](#which-ebusd).
An add-on already in the entry's list is followed with no step; a new one is added with *Settings → Devices &
services → Weishaupt → ⋮ → Reconfigure*. The entry, its devices, entities, history and options are kept.

To remove it: delete the integration entry in *Devices & services*, then uninstall it in HACS.

## With Weishaupt2MQTT (MQTT)

From 1.4.0 the integration can use the bridge [weishaupt2mqtt](https://github.com/aghulas/weishaupt2mqtt)
instead of talking to ebusd itself. The bridge (a Home Assistant add-on, or a container) holds ebusd, the
definitions and the write guards, and publishes the heating system on MQTT; the integration then reads and
writes through Home Assistant's MQTT integration only. This is the setup of the test installation since
2026-11-25. The rest of this README describes the ebusd mode; what differs is below.

### A new installation, with the bridge alone

From 1.5.0 the entry is created against the bridge: no ebusd add-on and no ebusd address are needed, and
steps 1 and 2 of [First installation](#first-installation-reading) do not apply (the bridge ships the
definitions and keeps its ebusd to itself).

1. Have an MQTT broker and Home Assistant's MQTT integration set up on it (*Settings → Devices & services →
   Add integration → MQTT*; on Home Assistant OS the Mosquitto add-on is found by itself).
2. Install and start the bridge as its README says, on the same broker, with no other ebusd running on the
   adapter (one adapter, one ebusd). `weishaupt/bridge/state` then reads `online`.
3. Install this integration ([step 3](#3-install-the-integration-through-hacs) above) and restart Home
   Assistant.
4. *Settings → Devices & services → Add integration → Weishaupt → Weishaupt2MQTT (MQTT bridge)*, and give the
   base topic of the bridge (`weishaupt` unless you changed it). The integration looks for the bridge on that
   topic before it creates the entry: it subscribes to `bridge/state` and `bridge/info` (both retained),
   waits up to 5 seconds and publishes nothing. What it may answer:
   - *Home Assistant's MQTT integration is not set up*: step 1.
   - *No Weishaupt2MQTT bridge was found on this base topic*: the bridge is not started, has another base
     topic, or publishes to another broker than the one Home Assistant uses.
   - *The Weishaupt2MQTT bridge on this base topic is offline*: it ran and stopped (its last will reads
     `offline`). Start it and submit again.
   - *The bridge on this base topic is already configured*: an entry exists for it.

What you then see is as in [step 5](#5-what-you-then-see), with a device **Weishaupt2MQTT** in place of
**ebusd**. Such an entry knows no ebusd: its options (*Configure*) have no *Telegram log of each ebusd*, and its
diagnostics download holds what the bridge announced (`bridge`) with an empty list of ebusd.

### An existing entry in the ebusd mode

1. Install and start the bridge as its README says, the ebusd add-on stopped (one adapter, one ebusd), and
   check that `weishaupt/bridge/state` reads `online`. Home Assistant's MQTT integration must be set up on
   the same broker.
2. On the entry: *⋮ → Reconfigure → Weishaupt2MQTT (MQTT bridge)*, give the base topic of the bridge
   (`weishaupt` unless you changed it) and submit. The entry reloads; devices, entities, history and
   options are kept. This step does not look for the bridge: with a wrong topic the entry waits (*No
   weishaupt2mqtt bridge info received*) until the topic is corrected the same way.

### In this mode

- The switch **Writes** switches the bridge's user-level writes on and off, and shows what the bridge holds
  (`writes.enabled` of `bridge/info`): when the bridge restarts, or another client switches it, the switch follows.
  Switching it off also switches the bridge's installer level off. While Home Assistant is not connected to the
  MQTT broker it is an error, and the bridge is not switched later either: once the connection is back, the switch
  shows what the bridge holds. Try again then, in particular to switch writes off.
- The option *Enable writes of the proven settings* (*Configure → Bus load and writes*) is still needed
  before the switch **Writes** acts.
- Regulation settings still wait for a confirmation. Those of the user level (27 of the 155, the operating mode of the
  room units and heating modules among them) then need only the switch **Writes**. The 128 of the installer level
  ([What is writable](#what-is-writable)) are sent to the bridge's installer level,
  which the integration never switches on: publish `{"installer_writes_enabled": true}` on
  `weishaupt/bridge/config/set` (*Developer tools → Actions → `mqtt.publish`*), and again after each time
  **Writes** was switched off, or they are refused (`installer_writes_disabled`). From the add-on 0.4.1 a
  switch changed at run time lasts until the bridge restarts, when the add-on's options are in force again.
- Of [What writing needs](#what-writing-needs), the ebusd build and the telegram log do not apply: the
  bridge runs its own ebusd, with the checksum, and the integration reads no telegram log in this mode.
- Write the room unit's copy of a circuit setting: on the test installation the regulation follows it, not
  the heating module's (notice of the definitions 1.3.1, *Known limits*; the item *Two copies of a setting*
  further down predates that test).
- The clock is not offered.
- *Read this menu once*, *Read this device once* and *Read everything once* in the panel ask the bridge to
  read now (its command `refresh`, five messages per command): every row of the scope, followed by an entity
  or not, since the bridge's own loop is the only reader. The bridge handles one command at a time, so a
  write asked meanwhile is sent as soon as the command being read is answered, and goes before the next one.
  A command not answered within 90 s ends the read (the rest is counted as not answered), as does a bridge
  that goes offline, or a connection to the broker that Home Assistant loses. *Stop* sends no further
  command; the one being read finishes. The panel then lists what the bridge could not read, with its
  reason (weishaupt2mqtt 0.2.0 and later); an older bridge only says how many. The fault counters' *Read
  now* asks the same way. Weekly programs and fault memories come on topics of their own at the bridge's
  pace, which `refresh` does not publish again: they have no *Read now* in this mode.
- While Home Assistant itself is not connected to the MQTT broker, the values and the settings are
  unavailable, as the entities of its own MQTT integration are, and the panel says that it is this
  connection that is missing. They come back once the bridge's state has been received again. A read or a
  write is sent once at most, and never again by itself: a read under way ends as not answered, a write not
  sent yet is told as not sent, and one whose answer is lost as not certain. Such a write can still take
  effect a little later, when the network, the broker or the bridge was only blocked: look at the value
  then, before you write it again.
- A broker that was killed can come back with the last values it had kept while the bridge does not. The
  integration therefore waits for a message the bridge sends now, and asks for one when none comes; after
  90 s without any, the values are unavailable until the bridge is heard. A broker account of Home
  Assistant that may read but not publish cannot ask: with it, the values can be unavailable from 90 s
  after a start or a reconnection until the bridge sends its next value. A broker linked to another one
  can pass on what it had kept as if it were new: that is not noticed.
- The limits of the bridge apply, in particular: `online` does not prove that values are fresh (its README,
  *Known limits*).

To go back, or to move an entry made for the bridge to an ebusd: stop the bridge, start the ebusd add-on,
then *⋮ → Reconfigure → ebusd (the list, and which one to use)*.

## Which ebusd

There is one eBUS adapter, so one ebusd uses it at a time. On Home Assistant OS an installation may have several
ebusd add-ons, started one at a time: the stock *eBUSd*, *eBUSd (Weishaupt CRC)* with the run-time checksum, a test
build. Each has its own host name, its own definitions folder and its own telegram log. The entry keeps a list of
the ebusd it may use and picks one:

- **Follow the running ebusd** (the default for a new entry): the one that answers with a signal on the bus. You
  switch by starting the other add-on and stopping the one in use, in *Settings → Add-ons*; after about three
  failed connections (about a minute) the integration asks the others and moves to the one that answers. A lost
  signal alone (adapter, bus) never moves it while the ebusd in use still answers.
- **Pinned**: one ebusd only, never another. An entry created before 0.12.0 is pinned to its address, so it behaves
  as before until you change it.

Where: *Settings → Devices & services → Weishaupt → ⋮ → Reconfigure → ebusd*. One step edits the list (which
add-ons, another ebusd by address) and the follow/pin choice; the follow/pin choice alone is also under the entry's
*Configure* button (*Which ebusd*). The panel's *Options* link, at the right of its header, takes you to the entry on
that page. The integration never starts,
stops or configures an add-on: stopping an ebusd add-on cuts it for every other client too (MQTT included), so that
stays your decision.

**What a switch does.** Choosing the ebusd sends `info` to each one and nothing else; the bus is not involved. The
integration then reloads on the new ebusd, as after a restart:

- the same devices and entities, with their entity ids and history (a gap of *unavailable* while the add-ons are
  swapped);
- the values shown are the last ones read, then every enabled message is read once from the devices (a few
  minutes); if the new ebusd is still scanning the bus, the integration waits for it, up to 5 minutes;
- the definitions are compared again: **each add-on has its own definitions folder**, so load the same release in
  each, or the repair about the definitions names what differs;
- **writes**: the switch *Writes* is off and every change waiting for a confirmation is dropped; the build of the
  new ebusd is checked again before anything can be written; the hourly write limit carries over;
- the panel and the diagnostics show the ebusd in use, by its name, and its build.

**What each ebusd allows.** Reads are the same with every build. The build is found without sending anything to the
bus (*Run-time checksum* on the panel's definitions page). The build that computes the run-time checksum writes
every controller; a stock ebusd writes the non-boiler controllers once *Allow writes on a stock ebusd* is enabled
(off by default):

| ebusd | Run-time checksum | Writes |
|---|---|---|
| eBUSd (Weishaupt CRC), build `v26.1-weishaupt.2` | `present` | allowed, through the guard; boiler automats refused |
| stock eBUSd 26.1 | `absent` | non-boiler controllers allowed with *Allow writes on a stock ebusd*; boiler automats refused |
| any other answer | `unknown` | refused |

On a stock ebusd the write carries the checksum byte of the write definition (its placeholder), not a computed one.
On-site validation on 2026-11-23 showed a stock ebusd 26.1 writes every published setting of the non-boiler
controllers — the system manager (`ka`, `15`), the heating modules (`em1`–`em3`) and the room units (`fs1`–`fs3`) —
end to end, from sources `ff` and `31`; those controllers accept the placeholder checksum byte on the bus and take
the value. This is opt-in (*Allow writes on a stock ebusd*, off by default) because it bypasses the integration's
build check. `unknown` is always refused. The test build's other features (composite
reads, longer message IDs) need nothing from the integration: with definitions that use them, its messages simply
load.

**When the ebusd in use does not answer**, its entities are unavailable and a repair says which ebusd answer and,
for an add-on, whether it is started. When another ebusd answers, the repair offers to use it (pinned) or to follow
the running one; that changes the entry only. Two ebusd answering with a signal at once (two add-ons started, one
adapter) raise a repair as well; the integration keeps the one it uses and does not switch between them.

Each ebusd has its own **telegram log** for the writes from `ff`: *Configure → Telegram log of each ebusd*.

## Words used here

| Word | Meaning |
|---|---|
| definitions, definitions release | The files that tell ebusd how to decode each message of these devices (one CSV per device), published as releases `weishaupt-<version>` with a **metadata** file the integration reads |
| circuit | In ebusd: the name of a device's file, used in commands (`-c ka`). Where this README means the heating circuit of a boiler installation, it says *heating circuit* |
| register | one value a controller keeps at a numbered place, read and written by these messages; a setting is one register |
| scan | at start-up (`--scanconfig`), ebusd asks every device on the bus for its identification and loads the file the definitions give for it |
| `bc1`, `bc2` | the two boilers, addresses `08`, `18` |
| `ob` | an oil boiler WTC-OB, address `08` (the address of `bc1`: an installation has one or the other there; the file ebusd loaded at `08` decides which device appears) |
| `ga12`, `ga315`, `ga306` | a gas boiler of the WTC-A series, address `08`, automat software 12.00 or 03.15 (definitions 3.1.0 and later) or 03.06 (4.0.0 and later): one device, *Gas boiler WTC-A*, of which ebusd loads one file |
| `ka` | the system manager (cascade manager), address `15` |
| `em1` | the system manager's own heating circuit, address `50`: the same device as `ka`, not a module |
| `em2`, `em3` | heating modules 2 and 3, addresses `51`, `52` |
| `fs1`–`fs3` | room units 1 to 3, addresses `35`, `75`, `f5` |
| address | the hexadecimal address of a device on the eBUS; `fe` is a broadcast to all |
| source address | the address a write is sent from: `31` is ebusd's own (its default), `ff` the vendor's service tool's. A device keeps some settings only when written from the source the definitions give |
| service tool | the vendor's diagnostic software, connected to the bus by an installer; it sends from `ff` |
| stock ebusd / ebusd with the run-time checksum | the official ebusd, which does not compute the run-time checksum (it writes the controllers only with *Allow writes on a stock ebusd*); the build of `aghulas/ebusd` (also called the fork's build), which computes it and writes every controller. A boiler automat is written with neither |
| run-time checksum | a checksum over the register and the value that these devices require in a write; ebusd must compute it when it sends (`[WCRC]` in the definitions' comments) |
| telegram | one exchange on the bus; the **telegram log** is the SQLite file the ebusd add-on keeps of all of them |
| slot | one of the three time ranges of a day of a weekly program |
| comfort, regulation | the risk classes of the definitions: written at once, written after a person confirms |
| proven writable | a write seen changing the value on a bus and recorded as evidence in the definitions |
| beside the configuration | the folder `weishaupt` next to `configuration.yaml`, where a newer metadata file can be placed |
| repair | an entry under *Settings → Repairs*: the integration's problems, and the confirmation of a regulation setting |
| store | where a device keeps a value; room unit 2 on the test installation reads some of its values from room unit 1's |

## What you get

A device for ebusd and one device per controller found on the bus: *Boiler 1*, *Boiler 2*,
*System manager*, *Heating module 2/3*, *Room unit – heating circuit 1/2/3*, and *Installation* for what is
broadcast. On each of them, only entities:

| Kind | Shown as | Enabled when created |
|---|---|---|
| Live values (temperatures, burner load, ionisation, pump speed…) | sensors | yes |
| States (operating phase, flame, pumps, valves, fault…) | sensors with a list of states, binary sensors | yes |
| Operating counters (hours, burner starts, hours since service) | diagnostic sensors | yes |
| Settings (setpoints, heating curve, limits, cascade and hot-water settings) | diagnostic sensors, read-only; with writes enabled, also a number entity for each proven setting | no (the numbers: yes) |
| Weekly programs | one diagnostic sensor per program: the state is today's switch times (`06:30-18:00, 19:00-21:00`), one attribute per day | no |
| Fault memory of a boiler | one diagnostic sensor: the state is the most recent entry (`W12`, `F11`), the attribute `entries` lists all of them with the values the boiler stored and the label of the code, `fault` the most recent with its label | yes |
| One counter per fault number, software versions, clock, system fault log, raw status bytes | diagnostic sensors | no |
| Storage tank temperature of the boiler status (definitions 3.1 and later) | sensors | no |

**Fault codes.** A value that reads a fault number (the pending fault of the system manager, the code of a
fault-log entry of the system manager or a room unit, the number of a boiler's fault memory) keeps the number as
its state; when the definitions' code lists (1.6.0 and later) know the number, the attributes `fault_code`
(`F36`) and `fault` (`F36 – System water pressure too low`, in the language of Home Assistant) say what it is. A
system fault log does not store whether a boiler number was a warning or a fault: a number that is both shows
both codes (`W15/F15`). 0 (no fault) and numbers the lists do not hold have no such attribute. The system manager
and the room units store the number of whatever boiler is installed: with definitions 4.7.1 and later it is read in
the list of that boiler (WTC-GB, WTC-A or WTC-OB). With boilers of several types, only a number all of them mean
alike has a code; a boiler that is off counts until its device is removed. The WTC-A of software 02.16 (definitions
4.8.0) has other fault numbers and no list yet: with it the number of a boiler's fault stands alone. With a boiler
the definitions do not cover, only the numbers of the controllers have one; through the bridge this takes version 0.6.5 of it: an older one
does not say when ebusd loaded another file for such a boiler, and the numbers are then read in the list of the
boilers it does announce. Up to definitions 4.7.0 the boiler list is the one of the WTC-GB.

The heating curve of a room unit is no entity: the panel draws it (see [The Weishaupt panel](#the-weishaupt-panel))
from the formula of the definitions (3.0.1 and later).

Settings and weekly programs are created disabled to keep the list short: enable those you want
on the device page (*entities not shown*), they are then read like the others. Home Assistant
reloads the integration about 30 s after an entity is enabled; the integration then reads the
newly enabled entity first, before the other values.

Things to know:

- The devices send some values by themselves (boiler status, heat demand, exchange with the heating modules). One not
  received for more than 15 minutes is shown as unknown, with the attribute `last_received` on a sensor. Through the
  bridge this needs a bridge that says so (`_silent`, from 0.6.9); with an older one the last value stays. After
  a restart of Home Assistant the 15 minutes start again, and `last_received` is at the earliest the start of the
  integration; through the bridge, both count from the start of the bridge, and the time Home Assistant was cut from
  the MQTT broker counts too. A reload of the integration changes nothing. A boiler sends its burner load
  (`Boiler1Power` and so on) only while heat is asked of it: the last one stays in between, as long as the status of
  that boiler comes.
- A boiler puts the number of a warning or a fault in place of its operating phase. The sensor of the phase is unknown
  then, and its attribute `phase_number` is the number; `fault_code` and `fault` name it, in the list of the type of that
  boiler, while the status says it is a fault. Without that it may be a phase without a name: the number alone. For a
  WTC-A through the bridge this needs the bridge 0.6.9.
- A value the device does not have (ebusd answers `-`) is shown as unknown, and so is a temperature whose sensor
  is not fitted (−40 °C on the boilers, −100 °C elsewhere), with the attribute `no_sensor`. The system manager, the
  heating modules and the room units answer `0x8000` for a register they hold no value for: unknown too with
  definitions 4.7.1 and later (a setting with a range: 4.8.0 and later), 32768 or 3276.8 before. A setting that is
  unknown for this reason is not written.
- ebusd (or the bridge) and the integration may be on different sides of definitions 4.7.1 and 4.8.0, which read these
  registers signed. Connected to ebusd, they are read and written all the same. Through a bridge it is the bridge that
  compares its own definitions with those of its ebusd: with the ebusd it brings along they are always of one release;
  with another ebusd that carries the other release, these registers are read, and the settings among them (19 with
  4.7.1, 54 more with 4.8.0) are read only until both are the same.
- Every memory read of the boilers starts with a byte that is 0 in a valid answer. A reading whose
  first byte is not 0, or that ebusd refuses for it, is dropped whole and the previous value is kept; the boiler is
  asked again once, then at the usual interval.
- A register that two messages of one device read is shown once.
- States of value lists (operating phases, hot-water loading priority) are translated; in
  automations their values are keys in English (`burner_in_operation`, `priority`).

**Boiler status with definitions 3.0.** A boiler broadcasts its status (flame, power requested, hot-water loading,
temperatures) every few seconds. Definitions 3.0 read it as the system manager's own message *Status* of its boiler
interface (`ka/Status`), and as *Status* of the oil boiler WTC-OB (`ob/Status`); ebusd then no longer gives it to the
broadcast message `KaStatus` of the *Installation* device. With 3.0 loaded in ebusd, the sensors of `KaStatus` move
to the system manager under the names of the definitions (*Power requested from the boilers* in place of *Flame*,
*Hot-water load* in place of *Hot water pump*, *De-couple temperature (B22)* in place of *Boiler flow temperature*,
*Heat demand* in place of *Boiler flow setpoint*), with their entity ids, history and automations. An ebusd still on definitions 2.x is not left as it was: see
[Compatibility](#compatibility).

**Storage tank temperature of the boiler status (definitions 3.1).** Byte 6 of the boiler status was read as a flue
gas temperature up to definitions 3.0.2 (`fluegastemp`, whole degrees). It is not the flue gas: boilers whose flue gas
sensor works send no value there (0xff). Definitions 3.1 read it as a storage tank temperature in half degrees
(`storagetemp`), on `KaStatus`, on the system manager's status of each boiler, on `ka/Status` and on `ob/Status`.
The former *Flue gas temperature* sensors of these messages are removed (kept, with a repair, if you changed one); the
*Storage tank temperature* sensors are new entities, with new entity ids and no history, created disabled: most
boilers send no value there. Enable one on the device page (or follow it in the panel) where your boiler sends a
value; 0xff reads unknown. The boilers' own flue gas temperature (i31, `FlueGasTemp` of `bc1` and `bc2`), the flue
gas of their temperatures and of the fault memory are unchanged.

**Gas boiler WTC-A (definitions 3.1).** A single gas boiler of the WTC-A series whose automat answers with
software 12.00 or 03.15 gets a file of its own in ebusd (`08.w.ga12.SW1200`, `08.w.ga315.SW0315`), and one device
*Gas boiler WTC-A* at `08`, whichever of the two ebusd loaded; the device appears once the metadata in use is 3.1 or
later (a metadata file beside the configuration until a release of the integration ships it). Read only, from
third-party data (the definitions' project has no such boiler):

- its status broadcast (`ga12/Status`, `ga315/Status`): operating phase, flame, gas valves 1 and 2, pump, burner
  running, burner load, flow temperature and setpoint, hot-water, outside and weighted outside temperatures, and the
  storage tank temperature (created disabled, as on the other boilers). `KaStatus` stays empty on such a bus: the
  sensors of `KaStatus` this status has (flame, load, temperatures; *Circulation pump* becomes *Burner in
  operation*) move to the gas boiler with their entity ids and history, as those of `ka/Status` did in 2.0.0; the
  others (fault, service, power requested, hot-water pump, manual start-up, and byte 6, see above) are removed
  (kept, with a repair, if you changed one);
- a few installer parameters, as diagnostic sensors created disabled: with 12.00 the maximum flow temperature (P31),
  the flow switching difference (P32), the pump run-on in heating (P41) and the minimum pump speed (P42); with 03.15
  the minimum and maximum pump speed (P42, P43), the minimum flow temperature (P30) and the outside sensor
  correction (P20).

From definitions 4.0.0 an automat with software 03.06 (a WTC 15-A, third-party data) gets the file
`08.w.ga306.SW0306`, whose reads ebusd sends to the automat's second address `f6`, where it answers them: the
burner starts and hours since reset (I40, I41), and as diagnostic sensors created disabled the maximum flow
temperature (P31), the pump run-on in heating (P41), the hot-water switching difference (P51) and the maximum
hot-water load time (P52). No status broadcast of this automat is on record and the file has none;
where nothing on the bus addresses `08`, ebusd scans it only with `--scanconfig=08` (the repair names it).

A sensor the boiler does not have sends no value (0xff): it reads unknown. Until a release of the integration ships
definitions 3.1, its entities take their names from the metadata (English, French, German, Dutch) and its boxes are
missing from the panel's overview. Another software of this series still gets upstream's Wolf file `08..hc` in
ebusd, which decodes nothing of a Weishaupt automat: no device is shown then (see
[Supported devices and limits](#supported-devices-and-limits)).

**Control variation of the room units.** With definitions 3.0, `ControlVariation` is a choice: its sensor shows
*Constant flow temperature*, *Outside temperature*, *Outside and room temperature* or *Room temperature* (P315),
and with writes enabled a select changes it, as a regulation setting (confirmed first). Its sensor keeps its entity
id; its state is now the choice's key (`outside`) where it was a number.

**Vendor codes.** The vendor's documents number many values: parameter `535` on the system manager, `P112` on a
room unit, `P31` or `i35` on a boiler (printed `P 31`, `i 35` in the boiler manual). The definitions give these
codes from 1.4.0 on, taken from the manuals of the equipment (and the vendor's service tool where it prints them
too). An entity whose value has one carries it as the attribute `vendor_code`, with `vendor_scheme`: the numbering
it belongs to, as the device and its manual (*WTC-GB boiler automat*), since a code means something only there
(601 is an information value on the system manager and the hot-water maximum on a room unit). The code changes
no name and no entity id; values without a code, and definitions before 1.4.0, have neither attribute.

### Names, languages and entity ids

The interface is in English, French, German and Dutch (German and Dutch since 2.0.0, proposed translations not yet
reviewed by native speakers), English for any other language of Home Assistant. Names of devices and entities come
from the metadata of the definitions (`translations/*.json` are generated, see [Development](#development)). The
definitions shipped label them in all four languages (from 3.0.1), German and Dutch as proposed translations; a label
the definitions lack in a language is shown in English. On a server already set up, the names follow the new language but entity ids do not
change.

This is the normal behaviour of Home Assistant, not a choice of this integration: it builds an
entity id from the name **in the language of the server** when the entity
is first created: the same sensor is `sensor.boiler_1_flow_temperature_i35` on an English server
and `sensor.chaudiere_1_temperature_de_depart_i35` on a French one. The unique id does not depend
on the language (it is built from the ebusd circuit, message and field), so renaming or changing
language later loses nothing — but do not copy entity ids from someone else's configuration.

From definitions 4.0.0 the metadata labels in Polish and Italian too (integration 2.7.0 and later): on a server in
Polish or Italian the names of devices and entities, the panel's labels, day names and numbers follow that language;
the integration's own texts (the write switch, repairs, notifications, the panel's words) stay in English.

## The Weishaupt panel

An entry **Weishaupt** in the sidebar, for administrators only, shows the installation the way the
vendor's controllers and service tool organise it, and changes what the definitions prove
writable, through the same write path and guard as the entities (writes switch, hourly limit,
ranges and steps, source addresses of the metadata, read-back). *Open* still shows the entity.

- **Menu button**: on a narrow screen, or with the sidebar always hidden, a bar at the top holds the button that opens
  Home Assistant's menu. It stays in view while the page scrolls.
- **Devices**: the menu beside the page lists the devices with their menus; each device folds and unfolds. Up to six
  devices, all start unfolded; beyond, they start folded and are grouped (boilers, heating circuits, installation).
  The device of the page shown is always unfolded, and one that was opened stays so until it is folded by hand. A
  folded device still shows its pending faults, a week being changed and the choices to follow not applied yet. What
  is folded or unfolded by hand is kept per installation in the browser. On a narrow screen the menu is behind a
  button that names the page shown.
- **On a phone, a tablet or a small window** (a table of settings with less than 940 px): a line per setting in place
  of the table, with its value beside its name and all the table says under it (code, age, range, class, *Change*,
  *Open*, *Follow*); on a phone the overview, the journal, the snapshots and the fault history likewise. Nothing
  scrolls sideways. A browser older than Safari 16 (iOS 16), Chrome 105 or Firefox 110 does this on a phone only: on a
  tablet its table of settings still scrolls sideways. On any narrow screen one bar holds the title, the state of the
  writes (a padlock, with their count when they are on), the search behind a magnifier and the ⋮ button with the
  report, the CSV, *Set the clock*, *Read everything once*, the offset of the clock master and *Options*.
- **Options**: at the right of the header, a link to the entry shown on the integration's page (scrolled to it and
  highlighted): its *Configure* button opens the options (bus load and writes, which ebusd, the telegram log of each
  ebusd), its *⋮ → Reconfigure* the connection (the bridge, the ebusd endpoints). Home Assistant opens an entry's
  options dialog only from its own pages, so the panel cannot open it itself.
- **Overview**: the page the panel opens on. First the figures of the installation: faults pending, boilers running
  (by their flame, else by their load), outside, flow and hot water temperatures. Then a line per boiler (state,
  output, flow) and per heating circuit (room and flow temperatures, flow setpoint, pump), in the order of the
  installation, a room unit before the module of the same number, and what else the system says. All from the
  entities' states: it asks nothing from the bus. A value opens its entity.
- **Fault banner**: under the header, on every page, while a device reports a fault: the device and its code with
  its label (*Fault on System manager: F36 – System water pressure too low*) and a link to that device's fault
  tables; beyond three faults, a link to the overview.
- **Sparklines**: under the value of each followed row whose sensor holds a number, its last 24 hours, from Home
  Assistant's history (one request for the table shown, nothing from the bus). Its tooltip gives the lowest and
  highest values; a click opens Home Assistant's history of that sensor. Without the recorder there is none.
- **Data logger**: the values of one device against time, like the graph window of the vendor's service tool, from
  Home Assistant's history: nothing is asked from the bus. It opens on the first preset of the device, or on its
  temperatures when none applies. Choose a device, then its values (its followed sensors
  with a number or an on/off state), or a preset built from the values this installation has: *Gas boiler* (flow,
  return, flue gas and outside temperatures, burner load, ionisation, pump rating, fan set and actual speed), *Oil
  boiler WTC-OB* (the `SensorValues` temperatures and pressures, pump rating, load in %, flame, solenoid valves and the
  other on/off states of its status), *Heating circuit* (flow, flow setpoint, the outside temperature of the device
  that reads it, pump). Periods: 1 h, 6 h, 24 h, 7 days or a custom start and end. Temperatures are on the left axis,
  speeds (1/s), percentages and other numbers on the right one, each pressure unit (bar, mbar) in a band of its own,
  on/off states as lanes at the bottom; stretches without data (unavailable, a sensor not fitted) are hatched, and
  without the recorder the tab says so. The tooltip gives the time and every value then; a click on a value of the
  legend hides or shows it. *Export CSV* writes the values shown, one row per time any of them changes, with their
  units in the header, separated as the settings CSV (comma in English, semicolon in French, German and Dutch). Over
  more than two days, numbers are the hourly means of the long-term statistics where Home Assistant keeps them (the
  header says so). The device, values and period are kept per installation in the browser. A value has a point each
  time the integration polls it (every 5 minutes by default): this shows trends, not an ignition sequence.
- **Copying a weekly program**: *Copy to another program* on a program whose seven days are read copies its week to a
  program of the same kind (heating, hot water, circulation) on another device or circuit, one this panel may write.
  The panel first shows the target's week now and after the copy, the days that change and the writes they may need
  against those left this hour; a copy that may not fit is refused with that count, and nothing is written. Only the days that differ are written,
  through the usual program write: the writes switch, the guard, the read-back and the hourly limit apply.
- **Write journal**: every change asked from Home Assistant (a setting, a day of a program, the clock), newest first:
  time, user, setting and device, before → after, the frames sent, the value read back and the result. Kept across
  restarts (the newest 500), also while writes are disabled, and removed with the entry. The user is stored by id
  and named when the journal is shown.
- **Settings snapshots**: *Take a snapshot* keeps the settings as the panel has read them, the rows of the report
  and the CSV, with a name, the time, the user and the definitions in use; a setting not read is not in it (read the
  devices once first for a complete one), nor is one the device holds no value for. *Compare* lists the settings that differ between a snapshot and now, or
  between two snapshots, and those in one only. Up to 20 snapshots per installation, kept by the integration and
  removed with the entry. Nothing is asked from the bus.

- **Changing a setting**: *Change* on a writable row shows the value as a number (range and step) or
  as a choice (its labels), with its class and, under *Technical details*, the write path in words (bus address,
  register, source address). A comfort setting is written at once and read back. A regulation setting opens a
  confirmation in the panel with the facts of the repair (current and new value, allowed values,
  address, register, source): nothing is written until it is confirmed, and cancelling withdraws
  it. The result shows before → after, the frame sent and the read-back, as the logbook entry. A
  change made from an entity or an automation is still confirmed in *Repairs*.
- **Heating curve**: on a room unit's page, in the menu that holds its heating curve gradient, the flow setpoint
  against the mixed outside temperature, for the normal, the setback and the frost protection room temperature, as
  the definitions describe it (from 3.0.1: a formula and the messages of its inputs, for room units 1 to 3). The formula is
  empirical: the part within the range the bus established is drawn solid, the part only the vendor's chart supports
  dashed, nothing beyond the chart, and only the established part for a gradient outside the chart's. A gradient
  other than those the bus saw (19 to 21) is never drawn solid: dashed where the chart covers it, dotted where
  neither the bus nor the chart does (the formula carried over), and the panel says the curve rests on the chart,
  or, for a gradient beyond the chart's, that only the formula carried over is drawn. What
  the definitions list as not established is hatched where it has a place in the chart (above the maximum flow
  temperature, on the warm side of the summer / winter changeover, and for a gradient up to 10 the band of about 7 K
  between the vendor chart's two families of curves, since no circuit was read under 10) and listed in words under
  it. The curve is not limited to the minimum flow temperature (dotted line), since the unit publishes setpoints
  under it. A dot marks the current mixed
  outside temperature and the flow setpoint the unit publishes; when the formula gives more than 0.5 K from it, the
  panel says by how much. The frost protection curve, which reaches the top of the chart only far colder, is cut at
  the edge of the outside axis the other two set. While the gradient or the normal or setback room temperature is being changed, the curve
  with the new value is drawn beside it and the form says the flow setpoint it would give now: a preview, nothing
  is written until *Write* and the usual confirmation. Nothing is read for the curve: it uses the readings of its
  rows.
- **Editing a program**: the programs proven writable on their device have *Edit* on their week
  grid. A day is changed by typing `06:30-18:00, 19:00-21:00` (or `-`), or by dragging on its bar
  to add a range in quarters of an hour; a click on a range removes it; a day can be copied to
  every day, Monday to Friday, the weekend or one day. Before writing, the panel shows the days
  changed, the writes they may cost (at most three a day: only changed slots are written) and the
  writes left this hour. Each day is written as by its program-day entity: three slots, read back.
  Programs not proven writable are read only. A change not written is kept from one page of the panel to another;
  leaving the panel by a link, choosing another installation or closing the tab asks first (the browser's *Back*
  button does not).
- **Setting the clock**: the header's *Set the clock* asks for the same confirmation as the
  button entity and sends at second 00.
- **Reading what no entity follows**: a row that no enabled entity reads says *not read*. From three of them, a
  table folds them in one line at its end (*20 values not read*), which a click unfolds; a setting that can be changed
  stays in view. *Read this menu once* (on that line, or above the table), *Read this device once* and *Read everything once* (under the header)
  first show what it would cost: the requests, their time at the reader's pace and what they wait behind; nothing is
  asked until *Start*. Then a progress bar, and *Stop*, which withdraws what is not asked yet (the request under way
  finishes). The reads go into the reader's queue after what the entities wait for, one request at a time, at the
  gap of the options, as *Read now* of a program; reads only. A value read this way shows its time and *read once*:
  it is not kept up to date. A reload of the integration drops what was not asked yet, and the panel says so. With
  definitions 0.6.0, all nine devices and the entities enabled when created, *Read everything once* is 223
  requests, about 7½ minutes at 2 s (the system manager 58, each room unit 41, each heating module 12, each boiler
  9); program slots and fault tables keep their own *Read now*. Counted from the metadata on the test bench.
- **Following**: each row and each program has *Follow*, the sensor that keeps it up to date (enabled), and each
  table *Follow all* and *Follow none*. Choices are collected and applied together with *Apply*, which enables or
  disables those sensors in Home Assistant's entity registry, as their own settings would. Home Assistant reloads
  the integration about 30 s after an entity is enabled (once, however many were enabled); the panel says so and
  reloads with it. A disabled sensor stops at once, with no reload. Disabling a sensor that is followed by default
  (live values, states, counters) is allowed and says what it stops: no more readings, no more history, and
  dashboards or automations that use it no longer find it. An entity disabled by its device or its config entry is
  left as it is. Administrators only, checked by Home Assistant for each command.
- **Faults** (read only), per device that has them: the boilers' fault memory, most recent first
  when its pointer is read, each entry with its code, the label of the definitions' code list (the
  text of the fault counter of that number with definitions before 1.6.0), and the values the
  automat stored with it (the automat stores no time); the boilers' fault counters with their
  texts; the fault-log entry the system manager's operating unit has selected, with its time and
  the code and label of its fault number (selecting another entry is a write, which the panel does
  not do). Messages no enabled entity reads have *Read now*: read once, at the pace of the bus, after
  what the entities wait for, with the time it takes.
- **Report and CSV**: *Printable report* opens every setting of the installation (device, menu,
  setting, value as read or why it is not, unit, range and step or the entries of a choice,
  writable and its class, vendor code) in a page the browser prints, with page margins and the table header
  repeated on each page, and under each device the numbering its codes belong to; *Export CSV* saves the same
  rows, comma-separated in English and semicolon-separated in French, German and Dutch, with the vendor code and its numbering in
  the last two columns. The definitions carry no factory values yet; a value not read when the report is made
  is empty.

- **Devices and menus**: one node per device on the bus, with its bus address and software and
  hardware versions under *Technical details*, and the menus of the definitions under it (*Info → Sensors*, *Process
  values*, *Statistics*, *Settings*, *Weekly programs*…).
- **The table of a menu**: name and description, the vendor code (the numbering it belongs to as a tooltip; the
  header sorts the table by code), value with its unit (a value-list entry by its
  label), when it was read, range and step, whether it is writable and its class (comfort,
  regulation), and a button to the entity. A value kept across a reload of the integration is
  shown with its age and marked as kept until it is read again. A register read by two messages
  (the system manager's direct circuit `em1` and its heating circuit 1) is shown once, with the value of
  whichever is read and where it is changed ("through em1"). A temperature equal to the value the definitions
  mark as "sensor not fitted" (−40.0 °C on a boiler, −100.0 °C elsewhere) is shown as *no sensor*; a °C field
  they do not mark gets the same rule by device (−40.0 on a boiler, −100.0 on the system manager or a module). A value that is not read says
  why: *not read* (nothing follows it), or *not available*, which *Definitions* explains.
- **Weekly programs**: every program the definitions know, as a week grid (bars over 24 h and
  the ranges in text); the programs proven writable are edited in the grid (above) or through
  their program-day entities, the others are read only. A program not read yet takes one line, with a button *Read* that says how long it takes: its 21 slots
  are read once, at the pace of the bus and after what the entities wait for (about 45 s); it is
  not kept up to date unless its sensor is enabled. Opening the panel reads nothing.
- **Definitions**: the definitions in use (shipped or a file beside the configuration), how many
  readable messages ebusd loaded and each one it did not (write-only messages and the devices
  not on the bus by circuit), files not used and why, differences with ebusd, the entities named
  from the definitions by their entity ids, the ebusd version,
  and the state of writes (switch, run-time checksum, writes this hour).
- The offset of the clock master in the header.

The panel follows the language (English, French, German, Dutch; English for any other) and the theme of Home
Assistant. Its file is served by the integration; nothing is added to the dashboards
and nothing has to be installed apart from the integration.

## Dashboard card: the installation

*Add card → Weishaupt installation*, or

```yaml
type: custom:weishaupt-installation-card
title: Boiler room                  # optional
installation: 01JABCDEF…            # optional, with several installations: the config entry shown, all by default
sections: [boiler, system, hot_water, circuit]   # optional: the boxes shown, all by default
faults: true                        # the faults pending first (default)
```

The overview of the panel on a dashboard, for every user who sees it, administrators or not: the faults pending,
then a box per boiler (`boiler`), the oil boiler (`oil_boiler`), the system (`system`), hot water (`hot_water`),
each heating circuit (`circuit`) and room unit (`room`). It reads only the states of the integration's entities
already in the browser: it calls no command of the integration, asks nothing from the bus and writes nothing. A
value or a fault opens its entity. The visual editor sets the title, the boxes, the faults and, when
there are several, the installation. With several installations, use a card for each: a single card for all of them
has one box for the system, one for hot water and one per boiler number, whichever installation the values are from.

## Dashboard card: the flow chart

*Add card → Weishaupt flow chart*, or

```yaml
type: custom:weishaupt-flow-card
title: Boiler room                  # optional
installation: 01JABCDEF…            # optional, with several installations: the config entry shown, all by default
```

The installation drawn as a hydraulic diagram, with its live values where they are measured: each boiler between
the return and the flow header (flame, load, flow and return temperature, pump), the hydraulic separation when there
is one (plate heat exchanger or low-loss header, with its sensors), each heating circuit (pump, mixing valve, flow
temperature and setpoint, room temperature) and the hot-water tank (temperature, setpoint, loading pump). A pipe is
faded while what drives it is off and moves while it runs. For every user who sees the dashboard: like the
installation card it reads only the states of the integration's entities already in the browser, calls no command,
asks nothing from the bus and writes nothing. A value or a fault opens its entity.

The drawing is worked out from the installation:

| Drawn | From |
|---|---|
| a boiler | the boilers the system manager reports, or the boiler alone |
| a plate heat exchanger | the boilers' pump control mode (P43), else the manager's primary sensor B24 answering |
| a low-loss header | P43, else the sensor B22 of the manager or the header sensor of a boiler answering |
| a circuit with a mixing valve | an extension module whose flow sensor answers |
| a direct circuit | the manager's own circuit, a module without a flow sensor, or a room unit alone |
| the hot-water tank | a hot-water sensor answering, on the manager or on the boiler |

A circuit is called *Circuit 1*, *Circuit 2* and so on until you give its device a name in Home Assistant. After a
start through your own ebusd, the drawing is complete once the values have been read, a few minutes: until then a
separation can be missing or shown as the other kind. The sensor of P43 is disabled when created: enable it when the
kind drawn is not yours.

What the bus cannot tell, you say in the card's editor (or in YAML); it changes the drawing only, nothing is sent
to the installation:

```yaml
separation: low_loss_header         # none, low_loss_header, plate_exchanger; left out: as detected
circuits:
  2: { name: North wing, emitter: floor }   # by circuit number; emitter: radiator or floor
  3: { hidden: true }                       # there, but not connected: not drawn
hot_water: { hidden: true }
outputs:                            # mfa1, mfa2, va, circulation: the outputs whose state the system manager gives
  mfa1: { name: Desludging pump, place: boilers_return }
  circulation: { place: hot_water }
```

An output of the system manager is drawn only once you give its place, as a pump on a header (`boilers_flow`,
`boilers_return`, `circuits_flow`, `circuits_return`) or on a circulation loop at the tank (`hot_water`): its
function setting tells what it is set to, not what is wired to it. The editor shows that setting beside each
output when its sensor is enabled (it is not at first), the separation as detected, and marks what was set by hand.
Without a name an output bears what it is set to, or its own (*MFA 1*). A choice taken back leaves the drawing as
detected.

Still not drawn: a buffer tank, a solar circuit, the outputs of the boilers. A value whose entity is disabled is left
out; enable the entity to see it. On a wide card the headers lie across; on a narrow one (a phone) the same diagram stands upright. In a
sections view the card takes the width of its section. The three pipe colours follow the theme variables
`--weishaupt-flow-supply-color`, `--weishaupt-flow-return-color` and `--weishaupt-flow-hot-water-color` when a theme
sets them. With several installations, use a card for each.

The panel shows the same drawing in its installation overview, under the tiles, as detected: the corrections of a
card's configuration belong to that card and are not applied there. Where the room makes it stand upright (a phone, a
small window), it is folded under its title: click the title to open it.

## Dashboard card: one weekly program

The integration adds a card to the dashboards (nothing to install): *Add card → Weishaupt weekly program*, or

```yaml
type: custom:weishaupt-program-card
entity: sensor.room_unit_1_heating_program_1   # the program's sensor
title: Heating, room unit 1                     # optional
today: true                                     # mark today's row (default)
```

It shows the week grid of the program from its sensor, for every user who sees the dashboard. The program sensors
are created disabled: enable the one you put on a dashboard (Settings → Entities). An **administrator** can also
edit a program proven writable on its device: type a day, copy it to other days, see the writes it may cost and the
writes left this hour, then write. The card writes through the program-day entities (`text.set_value`), so the
write switch, the hourly limit and the read-back apply as everywhere else; a refusal shows the same message.


## Writing settings

### What writing needs

Reading works without any of this. Writing needs all of it; the integration checks each point itself and refuses
every write while one is missing.

1. **An ebusd that computes the run-time checksum** of the Weishaupt register writes, **or** the option *Allow
   writes on a stock ebusd* for the non-boiler controllers (see *What each ebusd allows* above).
   A stock ebusd loads the write
   lines of the definitions but cannot give them a valid checksum; it then writes the non-boiler controllers with
   the placeholder checksum of the definition (opt-in, validated on site). The build of
   [aghulas/ebusd](https://github.com/aghulas/ebusd/releases) computes the checksum and writes every controller,
   until john30/ebusd#1825 is merged. How to run it
   is in the notice of the definitions release. For Home Assistant OS, the add-on *eBUSd (Weishaupt CRC)* is the
   ebusd add-on with this build: in the add-on store (⋮ → *Repositories*) add
   `https://github.com/aghulas/ha-addons#weishaupt`. That form, with `#weishaupt`, is for the store only; in a
   browser it opens another page. To read about the add-on, open
   <https://github.com/aghulas/ha-addons/tree/weishaupt>. Home Assistant builds the add-on on the device when it
   is installed: the first install takes a few minutes. If a stock ebusd add-on runs already, stop it first (an
   adapter can be used by one add-on at a time), copy the definitions into the new add-on's own folder and set its
   options again: they do not carry over. The new add-on has another prefix, so another host name: tick it in
   *Reconfigure* ([Which ebusd](#which-ebusd)); following the running ebusd, the integration then moves to it once
   it is started.
   Check the build with the first line of `ebusctl info` (step 1). The integration checks it too, without
   sending anything to the bus, at every start: *Run-time checksum* on the panel's definitions page and, once writes
   are enabled (item 3), the attribute `run_time_checksum` of the switch
   **Writes** reads `present`, `absent` or `unknown`. `present` allows every write; `absent` allows the non-boiler
   controllers only with *Allow writes on a stock ebusd*; `unknown` allows none.
2. **The telegram log**, for the settings written from the address of the vendor service tool (`ff`, 180 of the
   184): every telegram ebusd sees, kept in an SQLite file Home Assistant can read. A write from `ff` is refused
   while the service tool may be connected (a telegram from `ff` that is not ours in the last 10 minutes), and
   whenever the log cannot be read or has received nothing for 2 minutes. With the ebusd add-on: set its option
   **SQLite telegram log (database file)** (`sqlite_db`) to `/share/ebusd/telegrams.db`, keep
   **SQLite telegram log retention (days)** (10 by default), and restart the add-on; the integration's option
   *Telegram log of each ebusd* (*Configure*) has that path by default, for each ebusd of the entry. The add-on's documentation puts the log at about 50 to
   170 MB a day depending on bus traffic, so up to some 1.7 GB with 10 days kept, and `/share` is part of Home
   Assistant's backups: check the room on the device and in the backups. A shorter retention works for the
   integration, which looks at the last 10 minutes only.
3. **Writes enabled**: *Devices & services → Weishaupt → Configure → Bus load and writes* → *Enable writes of the proven
   settings*. The integration reloads and adds a number (a select for a choice, a time for a time of day) per
   writable setting, enabled, in the configuration section of its device and named like the sensor of the same
   register with "(setting)" after it (*Normal room temperature (setting)*); one text per day of the writable programs; a button to set the clock;
   and the switch **Writes** on the ebusd device, off.
4. **The switch Writes on**, for a session of changes. While it is on, a comfort setting or a program day is
   written as soon as anyone sets it, from a dashboard, a phone or an automation. **Switch it off when you are
   done**; turning it off also withdraws every change waiting for a confirmation. It is off again after every
   restart of Home Assistant and every reload of the integration, whatever it was before, so it is never left on by
   a restart.

In its ebusd mode this integration does not use MQTT. If the ebusd add-on's MQTT discovery is on (its default), ebusd publishes
entities of its own; with the file the add-on seeds (`mqtt-hassio.cfg`, `filter-direction = r|u`) they are read
only, and writable messages become entities only if that filter is changed (definitions notice). Such entities do
not pass through this guard: do not change the filter with a stock ebusd.

Each setting has a **risk class** from the definitions: **comfort** settings (room and hot-water setpoints, the
program days) are written as soon as you set them; **regulation** settings (heating curve, limits, cascade and
hot-water parameters, the clock) wait for a person to confirm under *Settings → Repairs*. A setting without
write conditions in the definitions is read only. Details: [Writing settings](#writing-settings).

### Before you change a setting

- **Note the value first.** The integration reads the setting from the device before writing and reads it back
  after; the logbook of the entity keeps *before → after*. To undo, set the former value the same way.
- **One installation.** Every write but that of the boiler setting (below) was proven on one installation (two WTC boilers in cascade, a system manager,
  two heating modules, room units at three addresses); another model or software version may answer differently.
- **Two copies of a setting.** A room unit and its heating module answer the same setting registers with different
  values, and which copy the regulation uses is not established (definitions notice): a change may show no effect
  on the heating, or the other copy may win.
- **A write acknowledged is not always a value taken.** A device can acknowledge a write and keep its value, for
  example when it comes from another source address than the one the definitions give: the read-back shows it, and
  the integration reports *not taken over*.
- **Boilers: one setting of one automat, through the bridge only.** The minimum pump speed (P42) of a gas
  boiler WTC-A of software 03.15, with the bridge 0.8.0, the definitions 4.10.0 and the bridge's option
  `boiler_writes_enabled` (off by default, on top of its two other switches). It is changed in the panel only,
  after a confirmation: no entity, no action, no automation. The bridge writes only while the burner is off and no hot
  water is being heated, and refuses otherwise and beside a system manager; it checks the value and the boiler's stored
  settings again after two minutes, and that the boiler reports no fault. A fault that shows up only after this check, at the next start
  of the boiler for example, is not seen: watch the boiler through its next start. If it cannot confirm the write, it writes to no boiler any more, and a repair names the
  value to set at the panel of the boiler. **This write was not tried on a real boiler by this project**: one owner reports it and its
  read-back, without the raw answers, and nobody has seen whether the boiler renews the check byte of its stored settings. If not, it may lock
  with fault 51 (settings not valid), at once or at its next start. Note all its settings first, and stay at the boiler. With your own ebusd, and for every other boiler and setting, nothing is sent to the
  address of a boiler (`08`, `18`, `38`, `78`, `f8`), whatever the definitions say: a write asked for is refused.
- **Not offered, on purpose**: anything a device keeps in another device's store (room unit 2's setback and frost
  protection temperatures, its weekly programs, from definitions 4.0.0 its holiday dates, from 4.9.0 eleven more
  (the legionella protection but its start time, the dates of summer time, the boiler delay, the function of input H1) and from 4.9.3
  six more (the start time of the legionella protection, the switch-on advance, the reduced and the maximum hot-water setpoint, reduced
  operation, the hot-water switching differential);
  changed on room unit 1, on the test installation), and `Adaptation` of the heating modules: that of
  module 2 acknowledged a write and kept its value, that of module 3 was not tried.
- **30 writes an hour** by default. It is a precaution, not a measured limit: whether the controllers wear out
  by writes is not known.
- If the heating behaves unexpectedly after a change, set the former value again, or change it on the controller
  itself.

### What is writable

What is writable is decided by the definitions, not by the integration: a setting gets a number
entity (a select for a choice, a time for a time of day) only when the metadata of the release gives it
**write conditions** (the definitions prove the write on a bus and an evidence record names it) and ebusd loaded its write
definition as the release has it. The others are read only.
With the definitions 4.10.0 these are 186 settings, each changed on the bus of the test installation, read back and set
back. 97 of them came with 4.9.0 and 2 with 4.9.3: in the table they follow *new:*. The one setting of a boiler is apart: it was not
tried by this project (see [What is writable](#what-is-writable)). With older definitions in ebusd or in the bridge, those are
read only.

| Device | Comfort: written at once | Regulation: confirmed first | Regulation, **installer level**: confirmed first, behind a switch of its own |
|---|---|---|---|
| System manager (`ka`, 38) | | | blocking time, boiler changeover time, power controller 1/P and I, maximum and minimum modulation (optimal range), de-couple minimum and maximum, maximum flow temperature, hot-water setpoint, calorifier and hot-water switching differentials, maximum hot-water loading time, legionella protection day, setpoint, circulation and circulation time; *new:* operating mode, sequence change, functions of input H1 and of the outputs MFA 1, MFA 2 and VA, signal of input N1, reduced and maximum hot-water temperature, hot-water excess, loading priority and maximum load for hot water, legionella protection start time and solar recovery, excess of the de-couple and of the buffer, modulation differential, start and end of summer time (day, month) |
| System manager, own circuit (`em1`, 7) | normal and setback room temperature | frost protection room temperature, heating curve gradient, summer / winter changeover | maximum and minimum flow temperature |
| Heating modules 2 and 3 (`em2`, `em3`, 24 each) | normal and setback room temperature | frost protection room temperature, heating curve gradient, summer / winter changeover; *new:* operating mode, setpoint reduction with solar yield | maximum and minimum flow temperature; *new:* normal and setback flow setpoint, frost protection temperature, maximum and minimum pump speed, pump speed variant, room thermostat function, room influence, outside sensor correction, reduced operation, solar yield, mixer parameter, hot-water switching differential, maximum hot-water charging time, circulation return setpoint |
| Room units 1 and 3 (`fs1`, 41; `fs3`, 39) | normal and setback room temperature, hot-water setpoint, holiday temperature level, holiday start and end (day, month, year) | frost protection room temperature, heating curve gradient, summer / winter changeover; *new:* operating mode, reduced hot-water setpoint, and on room unit 1 the room sensor correction and the switch-on advance | maximum and minimum flow temperature, control variation, optimised switch-on lead time, boiler boost offset, frost protection limit; *new:* type of the heating circuit, function of input H1, building construction, reduced operation, boiler delay, hot-water priority, maximum and switching differential, legionella protection (day, start time, setpoint, circulation, circulation time, solar recovery), start and end of summer time (day, month) |
| Room unit 2 (`fs2`, 13) | normal room temperature, hot-water setpoint, holiday temperature level | heating curve gradient, summer / winter changeover | maximum and minimum flow temperature, control variation, optimised switch-on lead time, boiler boost offset, frost protection limit; *new:* type of the heating circuit, hot-water priority |

All are written from the address of the vendor service tool (`ff`), but the maximum and minimum flow temperature of the
heating modules (`31`).

**The installer level stays closed until you open it.** Your own ebusd takes these 130 settings only when it is started
with `--accesslevel=install`; through the bridge they need its installer writes, which this integration never switches on
([In this mode](#in-this-mode)).

- **A choice that shows more than it takes.** The metadata lists the entries that may be written (`write.values`): the
  operating mode of a room unit does not take *Boiler standby*, though a device may be in it. The select shows such an
  entry only while the device holds it, and you can change it to another one. Asked for, it is refused before anything
  is sent, with the entries that are allowed. The operating mode of the system manager takes three entries only:
  standby, summer, which stops the heating of all circuits, and automatic, which has the name *Heating program 1* there.
  Its hot-water loading priority does not take *Sliding*, nor its outputs MFA 1 and VA the neutralisation pump.
- **A time of day** (the start of the legionella protection): a time entity, from 00:00 to 23:45 in steps of 15 minutes.
  Another time (22:10, or one with seconds) is refused, not rounded. If the device holds 24:00, the sensor shows it, the
  time entity is unknown, and another time can be set.
- **The function of input H1 of the system manager** has the entries of a WCM-KA 2.0 or 3.0 (*Boiler lock* on the 3.0
  only). On a first WCM-KA two entries mean something else: *Boiler standby* is the standby of the system there, *System
  standby* the special level. The bus does not say which one you have: look at the device before you change it.

The confirmation also shows what the definitions say of the setting, when that is more than its name: what it acts on, what
to check afterwards.

**What a device changes by itself.** With two settings, a device changes others too. The integration keeps what the device
clears or resets, and puts it back when that is safe. The confirmation says exactly what will be written after the change,
with the values, read from the device just before; nothing is written that it did not say. About 10 seconds after the
change the integration reads the device again, writes what is missing and reads each value back. These are writes like any
other: the write switch must be on, the ranges and the limits hold, and they are in the write journal. They work over ebusd
and through the bridge. At the usual pace of ebusd (one request every 2 s) the confirmation appears after up to about 20
seconds, since the values are read first, and the holiday years are back a minute or two after the change: the period is
read again before each of them. If you confirm more than a minute later, or changed one of the values in Home Assistant
meanwhile, they are read once more before the change.

- **The operating mode of a room unit set to *Standby*, or from *Standby* to another one**: after Standby and back, the
  two years of its holiday period read 0, so no period is set any more (seen on two room units; days and months stay;
  which of the two changes does it is not known). The integration keeps the period from before Standby, also across a
  restart of Home Assistant. When you take the unit out of Standby in Home Assistant, the confirmation offers the two
  years. They are written only if both read 0 and the days and months are still the same: a period entered meanwhile is
  left alone, and one that is over is forgotten. If the period is changed between the two years, the second one is not
  written and a repair tells it. Room units 1 and 2 have one period, written on room unit 1. While one of the two stands in
  *Standby*, nothing is written: the period is kept until that one leaves it too. If you leave
  Standby at the unit itself, nothing is written: a repair gives you the years to enter. Whether *Standby* of the system
  manager does the same has not been tried: nothing is kept or put back there.
- **The type of a heating circuit**: a change of the type resets the slope of the heating curve and can change the maximum
  flow temperature. The integration keeps both for each circuit and each type, as read just before the type is left. When
  you go back to a type with kept values, the confirmation offers them. **For any other type nothing is written**: a repair
  shows the values before and after, and you set values that fit the new type. For a floor type, a slope outside the range
  the manual gives, a maximum above 50 °C, or a value that stayed the same through the change to that type is neither kept
  nor written, and the confirmation names it: what was set for radiators must not reach a floor. The last of the three is
  known only of a change made in Home Assistant. If you set a floor type at the unit, check the maximum flow temperature: a
  maximum of the radiators that is 50 °C or less is then kept as a value of the floor. The maximum flow temperature needs
  the installer level; without it, the confirmation says that it is not written.

If something stops it (writes switched off, no answer, a refusal, a restart in between), nothing more is written and a repair
says why, with the values to enter by hand. The integration does not try again by itself. While the repair is open it keeps
these values, also when you set *Standby* or the type again, and offers them the next time the unit leaves *Standby* or the
circuit gets that type. The repair goes away when the values are back, when the device holds others, or when you close it:
from then on, what the device holds counts. If the values cannot be read before the change, the confirmation shows the last known
ones for you to note, as before 2.18.

A setting that becomes writable keeps its sensor, with the same entity ID and its history; the entity that changes it is
a second one, named like it with "(setting)".

### Weekly programs

Where the definitions prove the slots writable — with definitions 0.6.0 the five programs of room
units 1 and 3, and the hot-water and circulation programs of the system manager (its own circuit,
`50`; the hot-water program the installation applies); none of room unit 2 (its programs
are those of room unit 1, changed there) — each program has **one text entity per day** (*Heating program 1 – Monday
(setting)*), in the configuration section of its device: 84 in all. Only a program whose slots the
metadata classes *comfort* is offered (all twelve are): a day is written without a confirmation, so
a program of another class would stay read-only. Its value is the day as the program sensors show it:
`06:30-18:00, 19:00-21:00`, up to three ranges in quarters of an hour, `-` for none. Heating program
1 is enabled when created (room units 1 and 3: 14 texts), the others not. A text is unknown until
its three slots are read; after a start they are read right after the live values and the
settings (numbers, selects and times), not after the whole first pass.

Setting a day writes its three slots and reads them back: comfort class, no confirmation, from
ebusd's own address as the definitions prove. Only the slots that change are written. It takes a few
seconds: the three slots are read first, then each changed slot is written and read back, every
request at the pace of the bus (one every 2 s by default), so about 8 s for one changed slot. Each
day written is kept in the attribute `last_write` of its text entity (time, before, after, the frames
sent, the result of the read-back; numbers, selects and times have the same attribute) and gives an entry
in the **logbook** of the entity (*Activity*, or the logbook panel): `<before> → <after> (<frames>):
read back ok`, one entry per day, per setting and per clock broadcast, visible without any setting.
The same facts go to the log at info level (`PROGRAM <device> <program> <day>: …`, `WRITE …`),
which Home Assistant shows only with `logger:` / `logs:` / `custom_components.weishaupt: info` in
`configuration.yaml`; a write that fails or stops halfway gives a short notification. A text that is
not a valid day (`2h-3h`, `25:00-26:00`, start after end, overlap, more than three ranges) is
refused with a translated message that says why and shows the format: the text entity has no
pattern, since Home Assistant would refuse a text that does not match it with the raw regular
expression as its message. A slot with
only one of its two times enabled, or that ends when it starts, is shown as unused and is rewritten unused. One that
ends before it starts (`22:00-00:00`) is shown as the device holds it, and refused when it is written back: midnight at
the end of a day is `24:00`.

The action **`weishaupt.set_program`** (device, program, and the days to change) writes several
days at once, for an automation or to copy a week. A whole week costs 21 writes at most (3 a day),
fewer when slots do not change. Every day is checked, then the slots are read from the device; if
more slots would change than writes are left within the hour (option *Maximum writes per hour*, 30
by default), **nothing is written** and the action fails with the count. A failure midway stops the
rest and says how many slots were written. It returns `written` and `unchanged` when asked for a
response.

### The clock

A diagnostic sensor on the *Installation* device, **Clock offset of the installation**, gives the
seconds the clock master is ahead of the clock of ebusd's host (negative: behind), from its last date
and time broadcast, which ebusd keeps: no request to the bus, read every minute. It is unknown when
the last broadcast came from ebusd itself, and when ebusd's host does not agree with Home Assistant
on the time within two minutes (another time zone or clock): the figure would then mean nothing.
Without a system manager the room unit is the clock master, and it sends no second: the offset is then
exact to the minute only. Through the Weishaupt2MQTT bridge the sensor stays unknown: the bridge does
not say when the broadcast came.

With writes enabled, a button **Set the clock from Home Assistant** (same device). Regulation
class: pressing it opens a confirmation in *Repairs* with the current offset. Confirmed, the
integration keeps the bus quiet before second 00 of the next minute (10 s, the time an answer may
take, and the gap: reads and writes wait; confirmed with less time left, it takes the minute after, and
the confirmation shows the minute aimed at and the time needed) and broadcasts Home Assistant's
time **at second 00 exactly**, from ebusd's own address; every controller takes it over, seconds
included. If the connection to ebusd is not free within 2 s of second 00, **nothing is sent**: a
time sent late would set the whole installation late. There is no action: no automation sets the
clock. If an automation of yours broadcasts the time (for example at Home Assistant's start), make it
send at second 00 of the minute it carries, or use the button: a broadcast sent 12 s late sets every
controller 12 s late until the next correct one.

The source is the one the metadata gives each setting: the address the device takes the value from
(`ff`, the address of the vendor service tool; `31`, ebusd's own address). Written from another
source, a device may acknowledge and keep its value: the flow limits of the system manager's own
circuit are taken from `ff` only; those of the heating modules are written from `31`, as the metadata gives (the
definitions notice reports them taken from `ff` as well).

The system manager's own circuit reads three registers of the system manager: the integration
shows each register once. The maximum flow temperature, writable on both, has one number (through
`ka`); the normal and setback room temperatures, proven written through `em1` only, have a number
that writes through `em1`. So 131 numbers, 51 selects and 3 times for the 186 settings of the definitions 4.10.0.

Ranges and steps are those of the definitions. Eleven settings cannot carry one in the CSV
(setback room temperature of `em1`–`em3`, `fs1`, `fs3` and heating curve of `em1`–`em3`, `fs1`–`fs3`: fractional
bounds); the metadata gives theirs in the write conditions, with its source (10.0–21.5 °C and
2.5–40.0, step 0.5, from the room unit's manual): attributes `bounds_from: metadata` and
`range_source`. A setting with no range anywhere is not writable: it is listed in the diagnostics and
on the panel's definitions page, and logged at debug level only. The linked bounds (setback at or
below normal, minimum at or below maximum flow) are those of the metadata; for definitions before
0.8.0, which give none, the integration holds these two itself.

**Risk classes** (from the metadata):

- **comfort**: written as soon as you set the number;
- **regulation**: setting the number writes nothing, and is not an error. A notification says that
  the change waits for a confirmation, with a link to *Settings → Repairs*; the number's attribute
  `pending` shows the value waiting. The repair ("Confirm: … to …") opens a dialog with the device,
  the setting, the current and new values with the decimals of the step, the range and step, the
  bus address, the register and the source address; **Write to the controller** writes it, reads it
  back, and the last dialog says what happened (written and read back, with the telegram;
  unchanged; not taken over; refused, and why). It expires after 15 minutes. Repairs are shown to
  administrators only and cannot be confirmed by an automation: a regulation setting is never
  written without a person.

A setting of any other class is not writable.

Clicks: a comfort setting is one change of the number. A regulation setting is the change, then
the notification's link (or *Settings → Repairs*), the repair, *Write to the controller*, and
*Close* on the result. Home Assistant gives an entity no way to open a dialog by itself, has no
link to one repair's dialog, and always ends a repair with a result dialog: these steps cannot be
merged without giving up the confirmation.

A reload of the integration keeps the values already read on screen, so entities
do not show *unknown*, and reads every enabled entity again in the first pass, in the usual order:
a value changed at the device itself does not wait for the end of its interval (a day for the
programs).

**Each write**, in this order, stops at the first refusal and tells you why:

1. write switch on; the setting writable; ebusd able to send the write — it computes the run-time
   checksum, or the target is a non-boiler controller and *Allow writes on a stock ebusd* is on (a
   boiler automat is always refused this way, and so is an `unknown` build; the setting of a boiler goes
   through the bridge's own sequence, see [What is writable](#what-is-writable)); ebusd
   reachable; for the settings proven written from ebusd's own address `31` (the flow limits of the
   heating modules), ebusd's address is `31`; the value in the range and on a step;
2. the setting read from the device, and the setting it is linked to: setback room temperature at
   or below the normal one, minimum flow temperature at or below the maximum. The linked setting
   counts although it cannot be written here; without a value from it, nothing is written;
3. for a write from `ff`, the telegram log: no telegram from `ff` that is not ours in the last 10
   minutes, a telegram of any source in the last 2 minutes; then at most one write per register
   every 10 s and 30 writes an hour (option *Maximum writes per hour*, 1 to 200: keep 30 in
   service, a higher value is for a supervised test campaign). These counters are kept on disk
   (`.storage/weishaupt.<entry>.writes`), saved before each write is sent: a restart or a reload
   does not reset them;
4. the telegram is built by the integration and handed to ebusd with
   `write [-s ff] -c <circuit> -h <bytes>`: ebusd sends it only if it matches the write definition
   it loaded for that circuit, checksum included;
5. the setting is read back from the device. A value not taken over is an error. A write that fails is told
   as *not sent* only when it surely was not (ebusd or the broker not connected, a telegram ebusd refuses);
   after any other failure it is not certain, and the error asks to check the value.

A value equal to the current one is not written. Every write sent gives a log line (`WRITE …`), an
event `weishaupt_write` (setting, register, source, value before, requested, read back, result,
telegram, user) and an entry in the diagnostics download (the last 50). Each change asked by a user
(a setting, a program day, the clock) also gives an event `weishaupt_change`, which the logbook
shows on the entity.

**How the run-time checksum is checked.** The version string tells today's builds apart (`26.1.p20261120` for
the build with the run-time checksum), but it is a label, not a capability: ebusd does not announce the run-time
checksum, and another build could carry any string. So the integration tests the capability itself. At every start-up (writes
enabled or not) the integration hands ebusd one write telegram twice under a circuit name no message has,
once with the correct checksum and once with the checksum byte of the definition: the fork's build
matches the first and refuses it for its circuit; a stock ebusd matches only the second. Both are
refused by ebusd before sending: nothing reaches the bus. The result (`present`, `absent`, `unknown`) is on the
panel's definitions page, in the diagnostics and, with writes enabled, the attribute `run_time_checksum` of the
write switch. `present` allows every write; `absent` with *Allow writes on a stock ebusd* allows the non-boiler
controllers (the write then carries the placeholder checksum of the definition); `unknown` refuses every write. It
is checked again whenever the integration moves to
another ebusd, and when the ebusd in use reports another version after a lost connection (an add-on updated in
place).

## Load on the bus

**After a restart of ebusd, the integration waits for its scan.** ebusd answers before it has scanned the
bus and loaded the definitions of every device. When a device seen before is not on the bus yet, or a device
on the bus has no definitions loaded yet, the integration does not compare with that partial view: it waits
and tries again (Home Assistant's retry, 5 s growing to 80 s), for up to 5 minutes, its entities kept and
unavailable meanwhile. After 5 minutes it goes on with what ebusd has and names what is missing; stale
entities are never looked for on such a partial view.

No measurement says how often these devices may be asked, so the integration is cautious and says
what it does:

- one request at a time, and **never two requests closer than 2 s** (option, 1 to 30 s);
- live values every 5 minutes (option, 1 minute to 1 hour), and so the states the definitions give no polling
  class (from 1.8.0: pump and H1 release of the heating modules, pump and fault code of the oil boiler);
- after a start, a **first pass** asks every enabled message once **from the device** (`read -m 0`):
  ebusd, which may have stayed up, would otherwise answer from its own cache, with a value up to a
  day old. Order: passive messages, live values, then what the entities that set a value show
  (numbers, selects and times, then the slots of enabled program days), then the rest. During the pass a
  message already read is asked again only when its value is older than 15 minutes, so that live
  values do not hold the pass up;
- counters and fault memory at start and then **every hour** (option, 10 minutes to 1 hour), settings every 6
  hours, weekly programs once a day ([one at once](#reading-a-value-now) with `homeassistant.update_entity`);
- states the devices send by themselves (boiler status, room unit exchanges) are read from the
  cache of ebusd every 30 s and cost the bus nothing;
- a message is requested only while an **enabled** entity shows it: disabling entities lowers the
  load, enabling diagnostics raises it;
- ebusd answers from its cache when it already holds a recent enough value, for example after a
  restart of Home Assistant;
- no request while ebusd reports that it has no signal.

With definitions 0.6.0 and the entities enabled when created (all nine devices present): 85 messages, 13 of them
passive, so 72 requests in the first pass (about two and a half minutes at 2 s), then about 50 requests every
5 minutes for the live values, 20 an hour for counters and fault memories and 2 every 6 hours. With everything enabled
(668 readable messages, 655 of them asked from the devices), the first pass takes about 22 minutes at 2 s, then
the settings are asked every 6 hours and the programs once a day. These figures are counted from the metadata and
the reader's intervals, not measured on a bus; the vendor's service tool was seen sending about two requests per
second while logging.

**Why 10 minutes to 1 hour for the counters.** The interval of the counters and fault memories (*Configure → Bus load
and writes*) covers the operating counters (hours, burner starts, hours since service), the fault memories and the
fault counters of the boilers: 17 messages per gas boiler and 36 for the oil boiler WTC-OB in the definitions 3.0.1,
fewer when not all their entities are enabled. One pass of the counters of two gas boilers is 34 requests, 68 s at
the default 2 s; every 10 minutes that is about a ninth of the bus time the integration allows itself, beside some
50 requests every 5 minutes for the live values. Below 10 minutes they would crowd out the live values for little
gain, since counters change slowly. Above an hour, Home Assistant's long-term statistics, which are hourly, would get
empty hours followed by jumps. In the MQTT mode the option changes nothing: the bridge reads counters every hour by
itself.

### Reading a value now

A setting changed on a room unit or on the system manager itself shows in Home Assistant at its next reading, up to
6 hours later (a program day: up to a day). To read it now, call the action `homeassistant.update_entity` (*Developer
tools → Actions*, a script, an automation) on any entity of the integration that shows a value of a device:

```yaml
automation:
  - alias: "Follow the room temperature set on the room unit"
    triggers:
      - trigger: time_pattern
        minutes: "/30"
    actions:
      - action: homeassistant.update_entity
        target:
          entity_id: number.room_unit_heating_circuit_1_normal_room_temperature_setting
      - if:
          - condition: numeric_state
            entity_id: number.room_unit_heating_circuit_1_normal_room_temperature_setting
            above: 21
        then:
          - action: switch.turn_on
            target:
              entity_id: switch.heat_pump
```

Replace the entity ids by yours: Home Assistant only logs a warning for one that does not exist. The `number` of a
setting exists when writes are enabled; its sensor (`sensor.room_unit_heating_circuit_1_normal_room_temperature`)
serves as well.

- The device is asked, not the cache of ebusd, before anything else that is due and at the usual pace (one request at
  a time, never closer than the gap). It is a read: nothing is written, and *Writes* may be off.
- Entities of the same message (the sensor and the number of a setting) cost one request, a program day 3, a whole
  program 21, a fault memory all its entries. Calls made while a request waits for its turn add none.
- The action returns once the values are read, or could not be, **after 9 s at most**: about four messages at the
  default gap of 2 s. What is not read by then still is, and shows when it comes. For the next step to use
  more values than that, name a few entities per action, one action after another.
- The next regular reading counts from this one. When the device does not answer, the value stays, the action does not
  fail, and the device is asked once more a minute later; after three failed readings in a row the value is
  *unknown*, as with the regular readings. Calls that fail within a minute of each other count as one.
- Values the devices send by themselves (boiler status, date and time) are not requested. While ebusd or the
  bridge does not answer, nothing is asked.
- With Weishaupt2MQTT the entities named in one call are read by one command of the bridge (five messages each), at
  the bridge's own pace. Weekly programs and the fault memories (entries and pointer) cannot be asked there: they come
  at the bridge's pace.

**The bus is slow.** These requests go before the live values: a loop over 100 settings takes over three minutes at
the default gap, during which the rest waits. Name the few settings you need, not every entity, and not every minute.

If ebusd itself is configured to poll (`--pollinterval`, poll priorities in the CSV), both loads
add up; the definitions release sets no poll priority.

## Supported devices and limits

Weishaupt heating systems whose controllers speak eBUS, as the definitions describe them:

| Device | Bus address(es) | Read | Written (run-time checksum build, or stock ebusd with *Allow writes on a stock ebusd* for the non-boiler controllers) |
|---|---|---|---|
| WTC gas condensing boiler (automat W-FM, one per boiler; boilers 3 and 4 from definitions 3.3.0, 5 from 4.7.0) | 08, 18, 38, 78, f8 | live values, statistics and counters, fault memory and fault counters | — |
| WTC oil boiler WTC-OB (definitions 2.4.0 and later; from 4.7.0 also as boiler 2 to 5) | 08, 18, 38, 78, f8 | live values (from 2.5.0 also burner load, flow setpoint, flue gas, outside and hot-water temperatures, pump, fault code; from 3.1.1 also the combustion air temperature, system pressure and combustion-chamber pressure; from 3.1.2 the heating pump rating), parameters, statistics, the F12/W12 counters, fault memory (16 entries, oil burner phases, `W`/`F` kinds) | — |
| Gas boiler WTC-A, automat software 12.00 or 03.15 (definitions 3.1.0 and later) or 03.06 (4.0.0 and later); from 4.7.0, 12.00 and 03.15 also as boiler 2 to 5 | 08, 18, 38, 78, f8 | status broadcast (phase, flame, valves, pump, load, temperatures; not of 03.06), installer parameters (most of them from 4.6.0), the burner starts and hours of 03.06 (from 4.6.0 also the totals); from 4.7.1 the total burner starts, burner hours and operating hours of 03.15, its flue gas temperature and ionisation signal; from 4.8.0 its fan speed and pump signal and, as boiler 2 to 5, its burner load; from 4.9.1 the time left of its burner cycle lock, the command of its changeover valve and its hot-water demand; the user settings of 12.00 and 03.15 at `08` | — |
| Gas boiler WTC-A, automat software 02.16 (definitions 4.8.0 and later); its status is the status broadcast of the *Installation* device | 08 | user settings (summer/winter changeover, room, flow and hot-water setpoints), created disabled | — |
| WCM system manager (cascade manager), and its own heating circuit | 15, 50 | live values, cascade and hot-water settings, its fault-log entry, weekly programs | settings, choices, programs proven writable, the clock |
| WCM-EM heating module (up to two) | 51, 52 | live values, settings | settings |
| WCM-FS room unit (up to three addresses) | 35, 75, f5 | room values, settings, weekly programs, its fault-log entry | settings, programs proven writable |
| Heating circuit 4 (definitions 4.5.0), 5 to 8 (4.7.0): a room unit WCM-FS, or a heating module WCM-EM | 1c, 3c, 7c, fc, 24 | room unit: room values, settings, weekly programs; module: 11 values of its circuit | — (read only) |
| WRSol 2.0 solar controller, software 2522 (definitions 3.4.0 and later) | 15 | buffer top and bottom, collector and its daily maximum, partial and total yield, collector pump hours (from 3.8.0 also the solar pump speed, and the 2.40 file) | — |

What is read or written is decided by the definitions release, message by message, with evidence; a device or a
register they do not describe is not shown. Limits a second installation should know:

- **Tested on one installation**: two WTC boilers in cascade, one system manager, two heating modules, room units
  answering at three addresses (on that installation one unit serves heating circuits 1 and 2 and answers at `35` and `75`,
  definitions notice), one software version each. Another model or version may answer differently: the comparison at start-up
  names what ebusd did not load as described, and a diagnostics download shows what was read.
- **Writes need the ebusd build** that computes the run-time checksum (until john30/ebusd#1825 is merged), or, for
  the non-boiler controllers only, a stock ebusd with *Allow writes on a stock ebusd* enabled (validated on site on
  2026-11-23). The boiler automats are never written this way. Writes from the service tool's address also need the
  telegram log. Without a usable build or the option, everything is read only.
- **Room unit 2 reads some values from room unit 1's store** (as on the tested installation): its weekly
  programs, its setback and frost protection room temperatures, from definitions 4.0.0 its holiday start
  and end (one holiday period for the room units of heating circuits 1 and 2, set on room unit 1), and from 4.9.0 eleven
  more: the legionella protection (day, setpoint, circulation, circulation time, solar recovery; not its start time), the
  start and end of summer time (day, month), the boiler delay and the function of input H1; from 4.9.3 also the start time of the
  legionella protection, the switch-on advance, the reduced and the maximum hot-water setpoint, reduced operation and the hot-water
  switching differential. They are read only on room
  unit 2, and the panel, the program sensor and the card say they are changed on room unit 1 (metadata `shared_with`).
  A room unit at `75` addressed for heating circuit 2 alone may keep its own: the definitions would have to say so.
- **Heating module at the address of room unit 2 or 3** (`75`, `f5`): it answers the messages of a room unit. The
  integration reads the software version from the device (*VersionMajor*): with 323 or 372, those of a heating module, no
  setting and no program is written there: use the module of that circuit (*Heating module 2* or *3*). 196 and 327 are room
  units; another number is not on record, and changes nothing. A write reads the version again when it was read more than
  5 minutes ago, or not yet, and is refused when the device does not answer. Once the version is read, the panel says at the top of the page of that
  device that a heating module answers there.
- **WTC-A of software 03.06 beside a system manager**: its values are not read. ebusd asks them at `f6`, an address the
  system manager answers at too. A boiler of that software alone is read.
- **Programs**: only those proven writable on their device can be changed (heating program 1 of room units 1 and 3,
  and the others the metadata marks comfort); the others are shown, read only.
- **Absent sensors** read −40.0 °C (boiler) or −100.0 °C (system manager, heating module, room unit). The
  definitions mark these values on each field concerned: the entity reads *unknown* with the attribute
  `no_sensor: true` while the device sends exactly that value; any other value, even close, is shown. The panel
  shows "no sensor". Where the value varies from telegram to telegram, the definitions give a threshold instead
  (`absent_below`, from 3.0.2): any value strictly below it reads *unknown* with `no_sensor` too. So far only the
  room temperature a heating module receives from its room unit (*HcMode*, `roomtemp`): about −100 when the room
  unit sends none, threshold −50 °C.
- **No time** is stored with a boiler's fault entry; the system manager's fault log shows the entry its operating
  unit has selected.
- **Oil boiler WTC-OB**: read only, never written (no number, select or button for it, and the writer refuses
  its address). Not tested on an installation with one yet: built from the definitions 2.4.0 and 2.5.0 and readings
  published by another owner. The value of the fault code (register 1) while a fault is pending is not established
  yet. Its entities take their names from the definitions shipped; its fault codes take the labels of the oil automat's own list from 3.8.0
  (`wtc-ob-faults`; never the gas boilers' list), and a sensor it does not have reads −40.0 °C as a number (the definitions do not mark that value on
  its fields yet; the panel shows "no sensor").
- **Solar controller WRSol**: read only, from one installation's reads compared with the controller's display
  (definitions 3.4.0). It answers at `15`, as a system manager does: the file ebusd loaded there decides which
  device is shown. The total yield (MWh, never reset) suits the Energy dashboard; the partial yield (kWh) goes back
  to zero when it is reset on the controller, which Home Assistant counts as a new cycle. Pump speed and collector
  power are not read yet.
- **Gas boiler WTC-A**: read only, from third-party data (one WTC 45-A for 12.00, one WTC 25-A for 03.15, one
  WTC 15-A for 03.06); not
  tested on an installation here. Under a system manager, with definitions 3.2.0 and later, ebusd decodes the
  manager's status broadcast as the manager's status (`ka/Status`) and leaves the boiler's own empty: the manager's
  status is shown, the boiler's is not (as with a WTC-OB). With the files of 3.1 ebusd decoded it with the boiler's
  file and did not load the manager's status: neither was shown, and a repair said that this combination is not
  established; it still does with an ebusd (or a bridge before 0.4.0) on 3.1. No such installation is on record.
  From definitions 3.5.0 the automat 03.15 also shows its parameters P20 (outside sensor correction) and P30
  (minimum flow temperature) read from its memory, disabled by default as its other installer parameters.
- **An automat the definitions do not cover** (at `08`, ebusd loads upstream's Wolf file `08..hc`): no device is
  shown for it, and `08` is listed in the diagnostics among the addresses without definitions. Its status
  broadcast is still read as `KaStatus` on the *Installation* device when no system manager is on the bus.
- **One request at a time** on the bus, at the gap set in the options (2 s by default): see
  [Load on the bus](#load-on-the-bus).
- **Not a climate entity**: settings are numbers, selects, times and texts; no `climate` or `water_heater` entity yet.
- **Non-eBUS Weishaupt systems are out of scope**: newer WTC-B boilers with a `WEM-SG` (`CanApiJson` / CAN),
  Biblock / WWP heat pumps (Modbus TCP), and older Siemens-regulated WTG boilers (BSB) do not speak this eBUS
  protocol and are not supported.

**Reporting a problem**: press *Prepare an installation report* and follow the link of its notification (see
[Installation report](#installation-report)); or open an issue with the diagnostics download (Settings → Devices &
services → Weishaupt → ⋮ → Download diagnostics). The integration's own data (`data`) holds no address of ebusd, no file path, no entry
id and no user id; it does hold the values read. Home Assistant
itself adds to every download a `setup_times` object keyed by the entry id and, when the integration has repairs
open, an `issues` list whose ids contain it: an opaque local id, no address, which an integration cannot remove.

## Compatibility

| Integration | Definitions shipped | Accepts definitions | ebusd | Home Assistant |
|---|---|---|---|---|
| 2.22 | 4.10.1 from 2.22.2, as the Weishaupt2MQTT bridge 0.8.2; 4.10.0 before, as the bridge 0.8.0 | 0.6.0 to 5.x | 26.1; writes need the build with the run-time checksum; the installer settings need `--accesslevel=install` | 2026.10 and later |
| 2.21 | 4.10.0, as the Weishaupt2MQTT bridge 0.8.0; nothing else changes from 2.20 | 0.6.0 to 5.x | 26.1; writes need the build with the run-time checksum; the installer settings need `--accesslevel=install` | 2026.10 and later |
| 2.20 | 4.10.0, as the Weishaupt2MQTT bridge 0.8.0; nothing else changes from 2.19 | 0.6.0 to 5.x | 26.1; writes need the build with the run-time checksum; the installer settings need `--accesslevel=install` | 2026.10 and later |
| 2.19 | 4.10.0 (the Weishaupt2MQTT bridge 0.7.0 has 4.9.0: nothing is lost); the setting of a boiler: with the bridge 0.8.0 only | 0.6.0 to 5.x | 26.1; writes need the build with the run-time checksum; the installer settings need `--accesslevel=install` | 2026.10 and later |
| 2.17 | 4.9.0, as the Weishaupt2MQTT bridge 0.7.0 | 0.6.0 to 5.x | 26.1; writes need the build with the run-time checksum; the installer settings need `--accesslevel=install` | 2026.10 and later |
| 2.16 | 4.8.0, as the Weishaupt2MQTT bridge 0.6.9 | 0.6.0 to 4.x | 26.1; writes need the build with the run-time checksum; the installer settings need `--accesslevel=install` | 2026.10 and later |
| 2.15 | 4.7.1, as the Weishaupt2MQTT bridge 0.6.5 and 0.6.6 | 0.6.0 to 4.x | 26.1; writes need the build with the run-time checksum; the installer settings need `--accesslevel=install` | 2026.10 and later |
| 2.14 | 4.7.1, as the Weishaupt2MQTT bridge 0.6.5 | 0.6.0 to 4.x | 26.1; writes need the build with the run-time checksum; the installer settings need `--accesslevel=install` | 2026.10 and later |
| 2.13 | 4.7.0, as the Weishaupt2MQTT bridge 0.6.3 | 0.6.0 to 4.x | 26.1; writes need the build with the run-time checksum; the installer settings need `--accesslevel=install` | 2026.10 and later |
| 2.12 | 4.6.0, as the Weishaupt2MQTT add-on 0.13.0, bridge 0.6.2 | 0.6.0 to 4.x | 26.1; writes need the build with the run-time checksum; the installer settings need `--accesslevel=install` | 2026.10 and later |
| 2.11 | 4.5.0, as the Weishaupt2MQTT add-on 0.12.0, bridge 0.6.2 | 0.6.0 to 4.x | 26.1; writes need the build with the run-time checksum; the installer settings need `--accesslevel=install` | 2026.10 and later |
| 2.10 | 4.4.0, as the Weishaupt2MQTT add-on 0.11.0, bridge 0.6.1 | 0.6.0 to 4.x | 26.1; writes need the build with the run-time checksum; the installer settings need `--accesslevel=install` | 2026.10 and later |
| 2.9 | 4.3.0, as the Weishaupt2MQTT add-on 0.10.0, bridge 0.6.1 | 0.6.0 to 4.x | 26.1; writes need the build with the run-time checksum; the installer settings need `--accesslevel=install` | 2026.10 and later |
| 2.8 | 4.2.0, as the Weishaupt2MQTT add-on 0.9.0, bridge 0.6.1 | 0.6.0 to 4.x | 26.1; writes need the build with the run-time checksum; the installer settings need `--accesslevel=install` | 2026.10 and later |
| 2.7 | 4.0.0 (2.7.1: 4.1.0, as the Weishaupt2MQTT add-on 0.8.0, bridge 0.6.0) | 0.6.0 to 4.x | 26.1; writes need the build with the run-time checksum; the installer settings need `--accesslevel=install` | 2026.10 and later |
| 2.6 | 3.9.0 | 0.6.0 to 3.x | 26.1; writes need the build with the run-time checksum | 2026.10 and later |
| 2.5 | 3.8.0 | 0.6.0 to 3.x | 26.1; writes need the build with the run-time checksum | 2026.10 and later |
| 2.4 | 3.4.0 (2.4.1: 3.5.0) | 0.6.0 to 3.x | 26.1; writes need the build with the run-time checksum | 2026.10 and later |
| 2.3 | 3.2.1 (2.3.1: 3.2.3; 2.3.2: 3.3.0) | 0.6.0 to 3.x | 26.1; writes need the build with the run-time checksum | 2026.10 and later |
| 2.0 – 2.2 | 3.1.2 (2.0: 3.0.1; 2.1.0: 3.1.0) | 0.6.0 to 3.x | 26.1; writes need the build with the run-time checksum | 2026.10 and later |
| 1.8 | 2.5.1 | 0.6.0 to 2.x | 26.1; writes need the build with the run-time checksum | 2026.10 and later |
| 1.7 | 2.4.1 | 0.6.0 to 2.x | 26.1; writes need the build with the run-time checksum | 2026.10 and later |
| 1.6 | 1.6.0 | 0.6.0 to 2.x | 26.1; writes need the build with the run-time checksum | 2026.10 and later |
| 1.5 | 1.6.0 | 0.6.0 to 1.x |
| 1.2 – 1.4 | 1.3.0 | 0.6.0 to 1.x | 26.1; writes need the build with the run-time checksum | 2026.10 and later |
| 1.0 – 1.1 | 1.0.0 | 0.6.0 to 1.x | 26.1; writes need the build with the run-time checksum | 2026.10 and later |
| 0.13 | 0.8.0 | 0.6.0 to 0.8.x | 26.1; writes need the build with the run-time checksum | 2026.10 and later |
| 0.10 – 0.12 | 0.6.0 | 0.6.0 and later 0.6.x | 26.1; writes need the build with the run-time checksum | 2026.10 and later |
| 0.4 – 0.9 | 0.5.8 (a newer 0.5.x beside the configuration) | 0.5.3 and later 0.5.x | 26.1; writes as above | 2026.10 and later |

The integration ships the metadata file of definitions 4.10.1 (`weishaupt-metadata-4.10.1.json`: 3483 messages, 1035 of
them hypotheses read by the bridge's experimental reads
only; the Weishaupt2MQTT bridge 0.8.2 is made for 4.10.1) and builds everything from it. Its 131
alternates (second, read-only paths to values the definitions already read, at the ebusd level `service`) are not
messages: the integration neither reads nor shows them. ebusd cannot tell which release it loaded, so at start-up the
integration compares, message by message, what ebusd loaded with that file:

- a device of the definitions that does not answer on the bus gets no device in Home Assistant;
- a message that ebusd did not load, or loaded with other fields, types or units, gets **no entity**, and one repair
  names the messages and the release expected. Load a release of the accepted range in ebusd, then reload the
  integration. A list of values that only lacks values a later release added (the operating mode 20 of 3.7.0) is
  the same message: it is read, and a value it lacks is shown as ebusd gives it. A 16-bit register that one release
  reads unsigned and the other signed (`UIN` and `SIN`, definitions 4.7.1 and 4.8.0) is the same message too: read and
  written on a direct connection, read only through a bridge whose ebusd carries the other release;
- `InstallerParameters9` of the gas boilers (P13, P16 and P17, definitions 4.3.0) is the one message ebusd offers by
  condition: only on a boiler without a flue gas damper, and some seconds after its start. Not offered is no fault: no
  repair, and its three disabled entities stay without a value;
- what the system manager reports of the boilers 3 and 4 is offered only with a boiler at `38` or `78`, and the power
  demand sent to a WTC-A or a WTC-OB only in a cascade (definitions 4.7.0): without them no entity and no repair;
- a heating module at the address of heating circuit 4 to 8 (`1c`, `3c`, `7c`, `fc`, `24`) is offered 11 of the
  circuit's messages only (the rest of the file is for a room unit): the others get no entity and no repair;
- a device whose circuit a later release renamed (the WRSol's `sol`, `wrsol` from 3.7.0) is read under its former
  circuit and names while ebusd runs the earlier release, on the entities of now.

The counts of messages differ by what is counted: ebusd counts 1073 messages in release 0.6.0 (`--checkconfig`, every
device's file, write definitions included); the metadata describes 669 (one per message
name and device); the fixtures of the release hold 949 telegrams captured on a bus for 617 of them.

**Why from 0.6.0.** The definitions notice says that from 0.6.0 on, message and field names change only with a new first
number. The table says up to which first number each version accepts them. 0.6.0 itself renamed or retyped four messages against 0.5.x: with 0.5.x still in ebusd, the
two mixer pumps of the heating modules, the legionella start time and the hot-water excess temperature have no
entity and one repair names them; everything else works. A metadata file 0.5.x beside the configuration is not
used (outside the accepted range) and a repair says so: remove it.

When a message or a field is renamed, its entity keeps its entity id and history: the metadata says which name it
had.

**Definitions 4.10.1 and an ebusd or a bridge still on 4.10.0.** No difference: the files ebusd loads are the same in both.

**Definitions 4.10.0 and an ebusd or a bridge still on 4.9.0.** The hot-water switching differential of the room units 1 and 3 is
read only until both are on 4.9.3 or later. Otherwise only a gas boiler WTC-A of software 03.15 sees a difference, five new
readings (4.9.1: three; 4.10.0: P42 and P43). With an ebusd still on 4.9.0 they have no entity and a repair names them
as missing: load 4.10.0 in ebusd and reload the integration. With a bridge still on 4.9.0 (0.7.0) their entities are there,
disabled; enabled, they are unknown, or have a value when its experimental reads are on. No repair.

**Definitions 4.9.0 and an ebusd or a bridge still on 4.8.0.** Nothing is lost, and the order of the updates does not
matter for reading:

- With an ebusd still on 4.8.0, the 97 settings that 4.9.0 opens are read only. *Input H1 function* of the system manager
  is not read, and a repair names it: two numbers of its list have another name in 4.9.0, and it is not shown under a wrong
  one. Load 4.9.0 in ebusd (started with `--accesslevel=install` for the installer settings) and reload the integration.
- With a bridge still on 4.8.0 (0.6.9), the 97 settings have an entity already, and changing one is refused with *the
  bridge does not accept a write of it*: nothing is sent. *Input H1 function* is shown under the names of the bridge.
- An automation that compares the state of *Input H1 function* must be changed: `system_standby` was the number 2 and is
  now 3, `special_level` was 3 and is now 4. 2 is `boiler_standby`, 5 `boiler_lock`.

**The definitions 5.0.0** (not released yet; this is what is planned) can be loaded in ebusd or in the bridge before or
after the integration has their metadata:

- *Burner in operation (heating)* of a gas boiler WTC-A (`burnerrunning`, software 12.00 and 03.15) becomes
  `burnerheating`: the bit is on for heating only. It is the same entity: its entity id, its history and what you set on it
  stay, also when you come from the definitions 2.x. The entity id keeps its old text.
- The exchange with the heating modules (`HcMode`) gets a value in the middle. While only one side is on 5.0.0, these values
  are not read, rather than taken for one another, and a repair names them. Their entities stay, unavailable over a direct
  connection and unknown through the bridge, until both sides are of the same release.
- Through the bridge the two sides are its ebusd and its own metadata; the add-on holds both, so there is nothing to do. The
  bridge 0.7.0 names what it leaves out: the repair and the panel (*Definitions*) show it, and it goes within minutes,
  without a reload, once both are of the same release. An older bridge does not say it.

**An ebusd still on definitions 2.x** (the ebusd mode, with an ebusd you run yourself or an add-on not yet updated)
keeps the boiler status on `KaStatus`, read as before, but the integration, which ships 3.x, sees what differs:

- `ka/Status`, `HolidayStartYear` and `HolidayEndYear` are missing from ebusd, and the repair *The definitions loaded
  by ebusd are not those this integration expects* names them with the other differences;
- the holiday entities of the room units take their new ids (from `HolidayStartThird`, `HolidayEndThird`) but stay
  unavailable, since ebusd has no message of that name;
- `ControlVariation`, a number on 2.x, has no entity of the choice, and the clean-up of stale entities is skipped
  while something is missing (it is not done on a partial view), so the former number entity stays in the registry,
  unavailable.

Load the definitions 3.0.1 in ebusd (3.0.0 loads the same files) and restart it: the repair goes, the holiday and
status entities read again, and the former number is removed at the next load of the integration (kept, with a repair, if you changed it). The MQTT mode is
not affected in this way: the integration follows what the bridge announces, and sets itself up again when the bridge
runs other definitions.

**Definitions 3.1 and an ebusd still on 3.0.x.** The five status messages (`KaStatus`, the system manager's status
of each boiler, `ka/Status`, `ob/Status`) differ in byte 6 (`fluegastemp`, `storagetemp`): the repair names them and
their sensors (flame, operating phase, flow temperature…) stay unavailable until 3.1 is loaded in ebusd. Load the
definitions 3.1 in ebusd at the same time as you update the integration. A bridge Weishaupt2MQTT still on 3.0.x
publishes `fluegastemp`, which is not taken for the storage tank: only that sensor reads unknown until the bridge
runs 3.1.

**Definitions 3.2 and an ebusd or a bridge still on 3.1.x.** 3.2.0 renames two values of the oil boiler WTC-OB:
the system pressure of its info values is the water pressure (`ob/SensorValues` field `waterpressure`), and its
minimum `ob/SystemPressureMin` is `ob/WaterPressureMin` (same registers). Both entities keep their entity id and
history and take the new name. With an ebusd still on 3.1.x the pressure is read as before (a field is read by
position); the minimum is missing from ebusd: its sensor has no value and the repair on the definitions names it until
3.2 is loaded. A bridge still on 3.1.x publishes the former names, which are read under the new ones. Load 3.2.1 or later in
ebusd (the Weishaupt2MQTT add-on 0.4.0 bundles 3.2.1, 0.4.1 bundles 3.2.3, 0.4.2 bundles 3.3.0, 0.4.3 bundles 3.4.0, 0.4.4 bundles 3.5.0, 0.4.5 bundles 3.7.0, 0.5.1 bundles 3.8.0, 0.5.2 bundles 3.9.0) before or with the update of the integration.

A bridge Weishaupt2MQTT still on 2.x keeps `KaStatus` too; its `ControlVariation` is read as the choice but not
written. In the MQTT mode, definitions 3.x need the bridge 0.2.0 or later (the first to run them): `ka/Status` and
`ob/Status` in the state of their circuits, `ControlVariation` written by name. The mixer pump became a binary
sensor in 0.10.0; Home Assistant cannot move an entity from one domain to another, so the former `sensor.…_mixer_circuit_pump` is removed at the first load (kept, with a repair, if you
changed it) and `binary_sensor.…_mixer_circuit_pump` replaces it; automations or cards using the former id must be
changed.

## Newer definitions without a new release of the integration

A release of the definitions that changes nothing the code has to know (settings that become
writable, write conditions, ranges, risk classes, labels, messages added) can be used with a reload of
the integration, without waiting for a release of the integration:

1. From the release page of the definitions, take `weishaupt-metadata-<version>.json` and
   `sha256sums-<version>.txt`.
2. Put both in the folder `weishaupt` of Home Assistant's configuration (beside `configuration.yaml`;
   create it). Updates of the integration do not touch it; backups keep it.
3. Reload the integration (*Devices & services → Weishaupt → ⋮ → Reload*).

The file is used only if its sha256 matches the `sha256sums` file beside it, its schema is the one
this version of the integration reads, and its version is newer than the definitions the integration
ships and within the range it accepts. Otherwise the shipped definitions are used and a repair issue
says why; a file that is used raises none. The definitions in use go to an info line of the log
(`definitions in use: …`) and to the diagnostics download.

A pre-release of the definitions (`weishaupt-4.4.0-rc.1`, a GitHub pre-release) is taken the same way, from 2.7.0:
`weishaupt-metadata-4.4.0-rc.1.json` counts as 4.4.0 for the range, and the release 4.4.0, once it is out and in
the folder, wins over it. The Weishaupt2MQTT add-on can run its own bundled pre-release (its option
`definitions_preview`); the installation report then says `definitions 4.4.0-rc.1 (preview)` on the bridge's line.

Names: the translations shipped with the integration name an entity first. A message added in a
newer release, which they do not name yet, gets the label of the definitions (in the
language of Home Assistant where the definitions have it, English otherwise), so that it has an entity with no new release
of the integration; a setting gets the suffix " (setting)" as the others. Unnamed fields of the
definitions (`ukn…`, marked skip) have no entity, as with the shipped definitions. The states of a
new value list are shown by their keys until a release of the integration translates them. The
diagnostics list the entities named from the definitions. Changes to existing entities (writable or
not, write conditions, ranges, classes) take effect at the reload. An entity the definitions in use
no longer yield (a field now marked skip, a message dropped) is removed from the registry at the
reload, as integrations do with stale entities, if its identifier follows the scheme of 0.2 and
later; one you changed (name, icon, area, labels, aliases, hidden or disabled, display precision
or unit) is kept, and a repair issue names it. Entities left by version 0.1 (other identifiers)
are never removed at a load: one repair lists them, and removes them only when you confirm it in
its dialog.

## Diagnostics

*Devices & services → Weishaupt → ⋮ → Download diagnostics* gives the ebusd version, the scan
results (address, identification, software and hardware version; the bus carries no serial
number), the result of the comparison with the definitions, the counters of the reader (requests,
failed and dropped readings), the last readings, the ebusd of the entry by name (which one is in use, follow or pinned), the result
of the checksum probe and, with writes enabled, the writable settings and the last writes. In the integration's
data the address of every ebusd, the telegram-log paths, the entry id and the user ids are redacted, even inside
texts; the repairs name each ebusd by its name, never by its address. Home Assistant
itself adds to every download a `setup_times` object keyed by the entry id and, when the integration has repairs
open, an `issues` list whose ids contain it: an opaque local id, no address, which an integration cannot remove. For a report about another boiler model or
software version, prefer the installation report below: it holds the diagnostics too.

## Installation report

When something is wrong or missing on your installation, the button **Prepare an installation report** (on the
ebusd device of the entry; also the action `weishaupt.prepare_report`) collects in one file what we would otherwise
ask you for by hand: the scan, the versions, the comparison with the definitions, the diagnostics above, and a fixed
list of read requests, each with the raw bytes the device answered next to the value ebusd decodes.

- **Reads only.** The list is shipped with the integration (`report_core.py`) and holds only reads: identification
  (`07 04`), registers (`50 22`), memory in a read area (`50 00`), display slots of the boiler automats (`50 03`) and
  the memory reads of the solar controller (`09 00`, `09 02`), each to the devices it is meant for (boiler automats,
  oil boiler, system manager, WRSol, room units, mixer modules with or without a file). A test checks that every
  entry is a read, with the right length and check byte; nothing else can be sent, and no bytes can be given.
- **Raw bytes.** A request ebusd has a definition of is read through it, and the bytes of that very telegram are
  taken from ebusd's cache: this works with any ebusd. The others go out as `hex`, which ebusd answers only when it
  was started with `--enablehex`; without it the report says so and keeps the rest. With the bridge, the bridge
  reads its own copy of the list (Weishaupt2MQTT 0.3.0 and later; its option `report_raw_reads` allows the `hex`
  part).
- **Load.** Run once, when you press the button: one request every *gap between requests* (2 s at least), 225 at
  most: two to four minutes on most installations, up to eight on the largest. With the bridge's experimental reads
  it takes longer, up to about 20 minutes on a very large installation. Not again within ten minutes. The
  largest installation the list is meant for (five boilers, a WRSol, eight room units, eight mixer modules) plans 201. Should one plan more,
  the device with the longest list gives up its last requests first, and the issue's summary names what was left
  out.
- **Same list with the bridge.** The bridge carries a copy of the list; the issue's summary says when the bridge's
  is not the integration's (update the bridge or the add-on).
- **Sending it.** Nothing is sent by the integration. A notification gives a download link (valid one hour; the
  report is also in the diagnostics download) and a link to a new issue on
  [aghulas/weishaupt-ebus](https://github.com/aghulas/weishaupt-ebus/issues) with a short summary filled in:
  describe the problem, attach the file, and submit. With the bridge's experimental reads (2.7.0 and later) the
  problem field reads "Experimental reads report" (change it as you like) and the panel-values field holds one line
  per hypothesis read: replace each `?` by what the panel shows.
- **Redacted** as the diagnostics are: no address of ebusd, no title you gave the entry, no entry or user id, even
  inside texts or error messages. Read the file before attaching it.

- **Solar controller WRSol 2.0** (slave `15`, answering as TEM): the report reads the seven registers of the
  definitions (3.4.0 and later; through the definitions, so with any ebusd), the values still being identified
  (pump speed and average speed, collector power, the low part of the total yield, flow rate, the clock, the fault
  area) and a few 12-byte blocks of its memory, 26 reads in all. All but the seven need `--enablehex`. Note at the
  same moment what the controller's display shows (collector and tank temperatures, pump speed, power, yields,
  clock, any fault), and add it to the issue: the reads are compared with it.

- **Experimental reads** (definitions 4.0.0, the Weishaupt2MQTT add-on 0.6.0 with its experimental reads on): the
  bridge also reads, once, the hypotheses the definitions hold (values whose meaning is not established yet, at
  the ebusd access level `NOT_YET_CONFIRMED`). The issue's field *Values on the displays* is filled with one line
  per hypothesis, its value as read and a `?` for what the panel or the boiler display shows at that moment:
  replace each `?` before submitting. When the link would be too long, the summary gives way first.

Without the integration, `report_core.py` runs on its own against ebusd's TCP port and writes the same raw part:
download it into an empty folder and run `python3 report_core.py --host <ebusd host> --port 8888`. It needs nothing
but Python 3: with a stock ebusd started with `--enablehex`, it gives the WRSol reads above in one file.

## Coming from 0.1

0.1 read and wrote registers with raw telegrams from its own table; later versions are a different integration
under the same name. After the update:

- ebusd must load a definitions release (see [First installation](#first-installation-reading)); `--enablehex` is
  no longer needed.
- Every entity is new (other unique ids). The entities of 0.1 stay as unavailable until you remove them: one repair
  lists them and removes them only when you confirm it.
- Writes are off, even if they were on in 0.1; regulation settings need a confirmation by a person for every change,
  so an automation can no longer set them. The actions `weishaupt.set_time_program` and `weishaupt.set_clock` and the
  `date` entities are gone: programs are written per day (text entities, `weishaupt.set_program`), the clock by a
  confirmed button. Only what the definitions prove is offered.
- The config entry is kept (same host and port); its former options are dropped.

## History

The release notes on GitHub give each version in full; here only what changed what you install or see.

- 2.22.2 (not released): **a missing sensor is no longer shown as a temperature** in four more readings, with the definitions 4.10.1:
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
  [Dashboard card: the flow chart](#dashboard-card-the-flow-chart)): a name and radiators or floor for a circuit, another
  separation than the one detected, a circuit or the hot water left out when it is not connected, and the place of a pump
  on an output of the system manager (a desludging or circulation pump, for example). It changes the drawing only: nothing
  is sent to the installation. A card without corrections draws what it drew. Tried in a Home Assistant 2026.10.4 with a
  simulated bus. The definitions stay 4.10.0. No entity changes, and nothing has to be done.
- 2.20.1 (2026-12-30): **a new icon**, with the Weishaupt wordmark, of the same family as the one of the app
  Weishaupt2MQTT. The integration stays unofficial. The flow chart of 2.20.0 was since seen on an installation, at a
  standstill: two boilers, a plate heat exchanger, three circuits and hot water, drawn without a setting. Nothing else
  changes.
- 2.20.0 (2026-12-30): **a flow chart of the installation as a dashboard card** (see
  [Dashboard card: the flow chart](#dashboard-card-the-flow-chart)): boilers, plate heat exchanger or low-loss header,
  heating circuits and hot water, with their live values. It is drawn from what the installation has, reads only, and is
  there for every user. Tried in a Home Assistant 2026.10.4 with a simulated bus, not yet on an installation.
  **A dashboard no longer shows "Custom element doesn't exist" for the cards of this integration**: when the browser
  had their file ready before Home Assistant's own, they were forgotten until the page was loaded again.
  The definitions stay 4.10.0. No entity changes, and nothing has to be done.
- 2.19.0 (2026-12-28; there is no 2.18.0): **one setting of a boiler can be changed**, the minimum pump speed (P42)
  of a gas boiler WTC-A of software 03.15, through the bridge 0.8.0 with the definitions 4.10.0 and its option
  `boiler_writes_enabled`, off by default. **Not tried on a real boiler by this project: read the warning in [What is writable](#what-is-writable) first.** Every other boiler and setting, and
  every boiler over your own ebusd, stays read only. A fault that shows up only after the check of the write is not seen. The outcome goes to the journal also when Home Assistant was restarted
  during the three minutes of a write.
  **What a device clears by itself is put back**, once you confirmed it (see
  [What is writable](#what-is-writable)). Before, the confirmation only asked you to note the values.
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
  programs and the clock as before ([What is writable](#what-is-writable)); 87 of the new ones are at the installer level.
  **Update the add-on or the bridge (0.7.0) first**, or load 4.9.0 in your own ebusd: until then the new settings are read
  only (see [Compatibility](#compatibility)). With writes enabled each gets an entity named like its sensor with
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
  [Compatibility](#compatibility)). What a later bridge leaves out, because its ebusd runs other definitions, has a repair.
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
  ([Reading a value now](#reading-a-value-now)). The fault numbers of the system manager and the room units are read in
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
  [Compatibility](#compatibility).
- 2.2.0: the [installation report](#installation-report), a button and the action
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
  replace them (see [What you get](#what-you-get)); load 3.1 in ebusd and in the bridge with this version. A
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
  four have new names from the definitions, see [What you get](#what-you-get)); `KaStatus` is then shown as
  superseded in the panel. `ControlVariation` of the room units becomes a choice with a select. The holiday years of
  the room units (`HolidayStartThird`, `HolidayEndThird`) are `HolidayStartYear` and `HolidayEndYear`, and the two
  power-request bits of the boiler status (`fan`, `burnerstatus`) are `powerrequested` and `powerrequesttaken`, on the
  broadcast `KaStatus`, on the system manager's status of each boiler and on `ka/Status`: their entities are
  unchanged, entity ids and history kept. With an ebusd still on 2.x, load the definitions 3.0.1 in ebusd too:
  until then the repair names `ka/Status` and the holiday years as missing, the holiday entities stay unavailable
  and the former `ControlVariation` number stays, unavailable (see [Compatibility](#compatibility)). In the MQTT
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

## Development

- `custom_components/weishaupt/metadata.json` is a verbatim copy of the metadata file of a
  definitions release; `translations/*.json` are generated from it and from
  `scripts/translations/` (the texts of the integration itself). For a new definitions release:
  `scripts/vendor_metadata.py --release-dir <folder with the release files> --version <x.y.z>`,
  which verifies the checksums. Never edit `translations/*.json` by hand; a test fails if they
  differ from what the script generates.
- `ebusd.py` (client), `model.py` (metadata), `writes.py` (what is writable, the bytes of a write)
  and `guard.py` (the write guard of 0.1, proven in service) have no Home Assistant dependency;
  `writer.py` runs a write, `number.py`, `switch.py` and `repairs.py` are its interface.
- `panel.py` registers the panel and its WebSocket commands (administrators only): reads, and
  writes that call the Writer of `writer.py` exactly as the entities do; it builds no telegram.
  The panel's sources are in `frontend/` (TypeScript and Lit); `npm ci && npm test && npm run
  build` in that folder writes `custom_components/weishaupt/frontend/dist/weishaupt-panel.js`,
  the same bytes for the same sources and lock file. The built file is committed (HACS runs no
  build); the workflow *Frontend* rebuilds it and fails when it differs. It needs Node 24 or later.
- `frontend/src/weishaupt-card.ts` is the dashboard card of one weekly program; the week grid is shared with the
  panel (`src/week-grid.ts`). Both bundles are built by `npm run build`.
  The installation card (`src/installation-card.ts`) and the flow chart card (`src/flow-card.ts`, its detection
  in `src/flow.ts`) ride in the same bundle. The cards are registered through `src/register.ts`, which says why.
- `brand/` holds the images Home Assistant and HACS show; they are drawn by `scripts/make_brand.py`
  (the Weishaupt wordmark, unaltered, above an own symbol).

### Tests

A new definitions release can be checked before it is shipped or placed beside a configuration:

```bash
WEISHAUPT_NEXT_METADATA=/path/to/weishaupt-metadata-0.6.1.json scripts/test.sh tests/test_next_metadata.py -s
```

(its `sha256sums-<version>.txt` beside it): accepted as a file beside the configuration, every message named,
what it adds or removes.

```bash
scripts/test.sh
```

creates the test environment in `.venv` (once) and runs everything; arguments go to pytest
(`scripts/test.sh -k reader`). It needs **Python 3.14**: `requirements_test.txt` pins
`pytest-homeassistant-custom-component`, which pins Home Assistant (2026.10.4 today) and the pytest
plugins. With a bare `pytest` and no such environment, only the tests that need neither Home
Assistant nor asyncio run, and the others are skipped with a message. By hand:

```bash
python3.14 -m venv .venv && .venv/bin/pip install -r requirements_test.txt && .venv/bin/pytest
```

- The client, the model and the comparison are tested against **recorded answers of a real
  ebusd** (`tests/data/ebusd-golden.json`): the release loaded in ebusd 26.1 in a container,
  without a bus, with one telegram of every message injected as already seen. The telegrams are
  those of the fixtures file of the definitions release (`tests/data/fixtures.json`): captured on
  a bus, 949 of them for 617 of the 668 readable messages of definitions 0.6.0. It is recorded with
  `scripts/capture_ebusd.py`, which fails if ebusd answers anything else than the fixtures say. There 08 answers the
  scan as a WTC-GB; what ebusd loads and answers at 08 for an oil boiler WTC-OB and for a gas boiler WTC-A is recorded
  beside it (`scripts/capture_oil_boiler.py`, `scripts/capture_gas_boiler_a.py`), and what it loads at 1c for heating circuit 4
  (`scripts/capture_circuit_4.py`). The 51 messages
  without a fixture (room units 2 and 3, the heating modules) are answered by the simulated ebusd from the same
  message of another device when the fields match, otherwise with neutral values.
- The integration runs inside a Home Assistant test instance against a **simulated ebusd**
  (`tests/fake_ebusd.py`), a TCP server that replays those answers. It makes up no value.
- **Writes.** The telegram built for each of the 186 settings of definitions 4.10.0 equals, byte for byte, the 376 write
  telegrams captured on the bus for them (changes and restores, fixtures of the release), from the
  source the capture and the metadata give (`tests/test_writes.py`). The recording also holds the
  answers of a real ebusd, the fork's build and a stock 26.1, to 1610 write commands (the checksum probes, each captured
  write, the same with a wrong checksum), recorded without a bus; the simulated ebusd matches
  writes as ebusd does and gives each of these answers. Inside Home Assistant
  (`tests/test_ha_writes.py`): entities, the comfort path, the confirmation of a regulation
  setting, the sources `ff` and `31`, every refusal (switch, range, step, linked bound, rate,
  service tool, telegram log, run-time checksum absent or unknown, not writable), a value not taken
  over, a write ebusd does not send.
- `tests/test_packaging.py` applies the rules of HACS to `hacs.json`, the manifest and the brand
  images.
- hassfest, the validation of Home Assistant:
  `docker run --rm -v "$PWD":/github/workspace ghcr.io/home-assistant/hassfest`.
- Two workflows run on GitHub: `tests.yml` (the suite, with coverage) and `validate.yml` (hassfest
  and the HACS action, which looks at the pushed repository and cannot be run on local files).
- `custom_components/weishaupt/quality_scale.yaml` is the quality-scale checklist of Home
  Assistant, rule by rule.

**On a real bus.** Every write path (settings, choices, program days, the clock, from the entities, the panel and
the card) was used on the installation the definitions were established on, each write read back and restored,
with integration 0.3 to 0.9 and definitions 0.5.x. A first read-only run (integration 0.2, definitions 0.5.2, twelve
minutes, from a throwaway Home Assistant test instance, ebusd 26.1 also serving its own polling and MQTT) found the nine devices of
the scan, no definitions mismatch, the first fill in about two minutes (61 messages), then about
eight requests a minute, never two closer than 2 s, of which a third were answered from the cache
of ebusd. No bus error, no lost signal, no reconnection of ebusd; the values equal those ebusd
published to its other clients at the same time.

What this does not prove: behaviour over days, while a boiler fires (the passive load messages of
the boilers are only sent then), and the values of an installation other than that one.

## Licence

Apache License 2.0, see [LICENSE](LICENSE).
