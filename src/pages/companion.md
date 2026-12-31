---
layout: ../layouts/Doc.astro
title: Companion
description: A desktop application and a command line to see, wake up and control the computers running Sleep-On-LAN.
figure: companion
---

> The companion is a prototype. Some features are not available, or not tested yet, [on Windows](#on-windows).

## What it does

- Finds the daemons of the local network, or adds them by their address.
- Shows the state, system and commands of each computer.
- Runs a command now, or plans it from 5 minutes to 24 hours ahead. The daemon does the waiting, so the companion can be closed.
- Wakes up a computer it already knows, or any MAC address, and tells you when it is back online.
- Asks for a confirmation before the sensitive commands.
- Displays the Wake-on-LAN and Sleep-On-LAN packets seen by your computer, to find out who sends them. On Linux, this [needs an additional right](https://github.com/SR-G/sleep-on-lan-companion#capture-of-the-packets-on-linux).
- Stays in the tray (on Linux), in English or in French.

Keys and passwords are stored in the keyring of the system, never in the settings file. They are only written in clear text if you export the settings with them.

## Install

Download it from its [releases](https://github.com/SR-G/sleep-on-lan-companion/releases): `sol-companion-linux-amd64`, or `sol-companion-windows-amd64.zip`.

On Linux, also download the `.desktop` and `.svg` files, then:

```sh
install -D -m 755 sol-companion-linux-amd64 ~/.local/bin/sol-companion
install -D -m 644 com.sleeponlan.companion.desktop -t ~/.local/share/applications
install -D -m 644 com.sleeponlan.companion.svg -t ~/.local/share/icons/hicolor/scalable/apps
```

The first command needs `~/.local/bin` in your `PATH` for the launcher to work.

To find the daemons automatically, set `"Discovery" : { "Active" : true }` in [their configuration](../daemon/#configure-it). Otherwise, use **Add**.

## Command line

For scripts, cron and keyboard shortcuts. No window is opened, and the application does not have to be running.

```sh
sol-companion list
sol-companion trigger nas sleep
sol-companion trigger nas sleep --delay 30m
sol-companion trigger nas shutdown --allow-sensitive
sol-companion wake nas --wait && ./backup.sh
```

The computer has to be known by the companion. It is designated by its label, hostname, address or ID.

| Exit code | Meaning |
| --- | --- |
| `0` | Done, or accepted by the daemon |
| `1` | Failed, or no acknowledgement: the command may have been executed |
| `2` | Nothing sent: syntax, unknown computer or command, missing `--allow-sensitive` |
| `3` | `wake --wait`: packet sent, but the computer did not answer within 5 minutes |

With cron, use the full path of the program:

```sh
30 23 * * * /home/me/.local/bin/sol-companion trigger nas sleep
```

If the daemon needs a key, this only works while your session is open: the keyring is usually locked otherwise.

## HTTPS

The daemon needs an [HTTPS listener](../https/#enable-it).

- **New computer found by the discovery**: HTTPS is tried first. If its certificate is not trusted yet, HTTP is used, without sending any key or password.
- **Computer already using HTTP**: select **Use HTTPS** on its card.
- **By its address**: `https://192.168.1.20:8443`.

For a self-signed certificate, compare the displayed fingerprint with [the one of the daemon](../https/#find-its-fingerprint). There is no file to install. If another certificate is received later, nothing is sent and the card displays **Certificate not trusted**.

The preferences can accept the self-signed certificates at the first connection without asking. Only use this on a trusted network. The command line uses the certificates already accepted, and never asks.

## Older daemons

Daemons from 1.0.4 to 1.1.x can be added by their address, and are flagged as **Legacy**. They have no discovery, key, HTTPS or planned commands, and a confirmation is asked before all their commands, except `sleep`, `suspend` and `hibernate`. See [versions](../reference/#versions).

## On Windows

The window, the commands and Wake-on-LAN are available. The tray icon and the notifications are not yet, and the command line has not been tested on a real computer.

The [README](https://github.com/SR-G/sleep-on-lan-companion#readme) also covers keyboard shortcuts, export of the settings and packet capture.
