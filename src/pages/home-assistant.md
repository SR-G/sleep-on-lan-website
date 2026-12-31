---
layout: ../layouts/Doc.astro
title: Home Assistant
description: An integration that adds the computers running Sleep-On-LAN to Home Assistant. No MQTT broker needed.
figure: home-assistant
---

## Requirements

- Home Assistant 2026.3 or later.
- Sleep-On-LAN 2.0.0 or later on each computer, with an HTTP or HTTPS listener.
- For the automatic discovery, `"Discovery" : { "Active" : true }` and an HTTP listener in [its configuration](../daemon/#configure-it).

If Home Assistant runs in Docker, discovery and Wake-on-LAN need `--network host`.

## Install

1. In [HACS](https://hacs.xyz/), add `https://github.com/SR-G/sleep-on-lan-homeassistant` as a custom repository, with the type **Integration**.
2. Download **Sleep-On-LAN**, then restart Home Assistant.
3. Open **Settings > Devices & services**. The discovered computers are already there. For the other ones, use **Add integration > Sleep-On-LAN**, with their address.

If the daemon needs a key, or a login and a password, they are asked for at this step.

Without HACS, copy `custom_components/sleep_on_lan` to the `custom_components` folder of your configuration.

## Entities

Each computer is a device, with:

| Entity | Use |
| --- | --- |
| Connectivity | On if the daemon answers. Its attributes contain the address, protocol, system and version |
| One button per command | Triggers this command. Unavailable while the computer is offline |
| Wake up | Sends Wake-on-LAN packets, from Home Assistant |
| Power | Switch: on wakes the computer up, off runs its default command |
| Last operation | Last command executed, with its status, time and origin |

The state is updated every 30 seconds, and more often after a command. An offline computer may be asleep, stopped or disconnected: nothing distinguishes these cases.

> **Check your existing automations.** The Power switch is included in actions like "turn off all the switches", by voice or for a whole area, which then put the computer to sleep. Disable this entity if you do not want that. The buttons are not concerned.

## Card

The **Sleep-On-LAN** card is installed with the integration, and appears in the list of cards. It shows all the computers by default:

```yaml
type: custom:sleep-on-lan-card
title: Computers
```

To remove a command from it, hide its entity.

## Use it in an automation

The commands are regular buttons, and can be used like any other:

```yaml
triggers:
  - trigger: time
    at: "23:30:00"
actions:
  - action: button.press
    target:
      entity_id: button.nas_sleep
```

## HTTPS

The daemon needs an [HTTPS listener](../https/#enable-it).

- **Discovered computer**: HTTPS is used if its certificate is recognized. Otherwise, select **Use HTTPS** when you add it.
- **Computer already using HTTP**: **Reconfigure** in the menu of the integration, then **Use HTTPS**.
- **By its address**: **Add integration**, then **Use HTTPS**.

For a self-signed certificate, compare the displayed fingerprint with [the one of the daemon](../https/#find-its-fingerprint). There is no file to install. If another certificate is received later, nothing is sent, the computer becomes unavailable, and Home Assistant asks you to check the new one.

## When an address changes

A discovered computer is followed automatically if it needs no key or password, or if you have accepted its HTTPS certificate. Otherwise, Home Assistant asks for your agreement before sending the credentials to the new address, as anybody can send such an announcement.

If the computer is not discovered, use **Reconfigure**. A fixed address (DHCP reservation) avoids all this.

The [README](https://github.com/SR-G/sleep-on-lan-homeassistant#readme) also covers the use with other cards and troubleshooting.
