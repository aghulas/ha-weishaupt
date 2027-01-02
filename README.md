# Weishaupt for Home Assistant

See and control a **Weishaupt WTC** boiler and its **WCM** controllers in Home Assistant, over the eBUS.

- **See**: temperatures, burner, pumps, hot water, faults, counters and settings of each device.
- **Change**: room and hot-water temperatures, heating curve, weekly programs. Off until you turn it on.
- **Panel and cards**: a Weishaupt page in the sidebar and a live diagram of the installation.

Unofficial project, not affiliated with Weishaupt. No warranty.

## What you need

- Home Assistant 2026.10 or later.
- An eBUS adapter connected to the heating system.
- The add-on [Weishaupt2MQTT](https://github.com/aghulas/weishaupt2mqtt) and an MQTT broker: the simplest way. If you already run ebusd, you can
  [use it instead](https://github.com/aghulas/ha-weishaupt/blob/main/docs/manual.md#first-installation-reading).

## Install

1. Add the repository `https://github.com/aghulas/ha-addons#weishaupt` to the add-on store, then install and start **Weishaupt2MQTT**.
2. In HACS (the Marketplace), add the custom repository `https://github.com/aghulas/ha-weishaupt`, type *Integration*. Install it and restart Home Assistant.
3. *Settings → Devices & services → Add integration → Weishaupt*, then choose the MQTT bridge.

Your devices appear by themselves.

## Will it work with my boiler?

| Device | See | Change |
|---|---|---|
| WTC gas boilers (WTC-GB, WTC-A) | yes | through the bridge, off by default: 28 settings of the WTC-GB, one of the WTC-A 03.15 |
| WTC-OB oil boiler | yes | no |
| WCM-KA system manager, WCM-EM modules, WCM-FS room units | yes | yes, heating circuits 1 to 3 |
| WRSol 2.0 solar controller | yes | no |

Developed on one installation, with reports from a few other owners. What is shown depends on the software version of each device: see the [full list and its limits](https://github.com/aghulas/ha-weishaupt/blob/main/docs/manual.md#supported-devices-and-limits).

## Help

- [Manual](https://github.com/aghulas/ha-weishaupt/blob/main/docs/manual.md): all options, writing, cards, ebusd without the add-on.
- [What changed](https://github.com/aghulas/ha-weishaupt/releases) in each version.
- A device is missing or a value is wrong? Press *Prepare an installation report* and [open an issue](https://github.com/aghulas/weishaupt-ebus/issues).

Apache License 2.0. Weishaupt is a trademark of its owner.
