---
layout: ../layouts/Doc.astro
title: Reference
description: Endpoints, configuration fields, options and versions of the daemon, on one page.
---

## Endpoints

All of them use `GET`, over HTTP or HTTPS.

| Path | Result |
| --- | --- |
| `/` | Identity, addresses, commands, pending commands and last operation |
| `/<operation>` | Runs this command, for example `/sleep` |
| `/<operation>?delay=30m` | Same, later: `90s`, `30m`, `1h30m`, up to 24 hours. Requesting the same command again replaces it |
| `/cancel` | Drops all the pending commands |
| `/noop` | Does nothing. Checks the network, the credentials and the daemon |
| `/wol/<mac>` | Sends a Wake-on-LAN packet to this address |
| `/state/local` | Tells that the daemon is alive. `/state/local/online` only returns the text `true` |
| `/state/ip/<ip>` | Pings another computer: `online`, `offline`, or `unknown` if the ping could not be sent. On Linux, needs root or the `cap_net_raw` capability |
| `/certificate` | Authority of the self-signed certificate, in PEM format, see [HTTPS](../https/#command-line). The only path without authentication |
| `/quit` | Stops the daemon |

A command that is already waiting or running is not started again, and its result is `false`. A result of `true` means that the command was accepted, not that it is completed.

Results are in XML by default. For JSON, add `?format=JSON` or the `Accept: application/json` header:

```sh
curl -H "Accept: application/json" http://192.168.1.20:8009/
```

Delayed commands are forgotten if the daemon restarts, or if the computer is suspended in the meantime.

## Listeners

| Type | Default port | Use |
| --- | --- | --- |
| `UDP` | 9 | Magic packets with a reversed MAC address. Runs the default command |
| `HTTP` | 8009 | All the endpoints |
| `HTTPS` | 8443 | Same, encrypted. Off by default, see [HTTPS](../https/) |

The port is optional (`"HTTP"` or `"HTTP:8009"`), and a type can be used several times (`"UDP:7"`, `"UDP:9"`). Discovery uses UDP port 5353.

## Configuration

The first file found is used: `--config <file>`, then on Linux and macOS `/etc/sol.json` and `/etc/sleep-on-lan.json`, then `sol.json` next to the binary.

An unknown or misspelled field prevents the daemon from starting.

| Field | Default | Use |
| --- | --- | --- |
| `Id` | Computed | Identifier of the computer. Has to be unique on the network: empty it when you copy the file |
| `Listeners` | `UDP:9`, `HTTP:8009` | See [listeners](#listeners) |
| `Auth` | None | `Key`, or `Login` and `Password`, or both. Not applied to UDP |
| `Discovery.Active` | `false` | Announces the daemon on the local network. Needs an HTTP listener |
| `Commands` | `sleep`, and on Windows `hibernate` and `shutdown` | See [commands](#commands) |
| `TLS` | Self-signed | `CertFile` and `KeyFile`, to use [your own certificate](../https/#your-own-certificate). Not mandatory: without them, the `HTTPS` listeners use a self-signed certificate, created automatically |
| `HTTPOutput` | `XML` | `XML` or `JSON` |
| `LogLevel` | `INFO` | `OFF`, `DEBUG`, `INFO`, `WARN` or `ERROR` |
| `BroadcastIP` | Each local network | Destination of the packets sent by `/wol` |
| `AvoidDualUDPSending` | Off, `100ms` | `Active` and `Delay`. Ignores the packets sent twice by some tools |
| `DelayBeforeCommands` | On, `500ms` | `Active` and `Delay`. Lets the HTTP response leave before the computer sleeps |
| `ExitIfAnyPortIsAlreadyUsed` | `false` | Stops the daemon if a listener can't start |

Complete example, with every field except `Login` and `Password`, which can be added to `Auth`:

```json
{
  "Id": "",
  "Listeners": ["UDP:9", "HTTP:8009", "HTTPS:8443"],
  "Auth": {
    "Key": "replace-with-a-long-random-key"
  },
  "Discovery": {
    "Active": true
  },
  "Commands": [
    {
      "Operation": "sleep",
      "Command": "systemctl suspend",
      "Default": true,
      "Type": "external"
    },
    {
      "Operation": "shutdown",
      "Command": "systemctl poweroff",
      "Sensitive": true,
      "Comment": "Shuts down this computer",
      "Type": "external"
    }
  ],
  "TLS": {
    "CertFile": "/path/to/certificate.pem",
    "KeyFile": "/path/to/private-key.pem"
  },
  "HTTPOutput": "JSON",
  "LogLevel": "INFO",
  "BroadcastIP": "192.168.1.255",
  "AvoidDualUDPSending": {
    "Active": false,
    "Delay": "100ms"
  },
  "DelayBeforeCommands": {
    "Active": true,
    "Delay": "500ms"
  },
  "ExitIfAnyPortIsAlreadyUsed": false
}
```

Replace the key, certificate paths and broadcast address with your own values. The commands shown are for Linux; use commands appropriate for your operating system. Leave `Id` empty to have it computed automatically. Remove `TLS` to use the self-signed certificate: with wrong paths, HTTPS is not available.

## Commands

| Field | Use |
| --- | --- |
| `Operation` | Name of the command, and its path in HTTP. Has to be unique, and different from the [endpoints](#endpoints) |
| `Command` | What is executed. Visible on `/`: never put a password in it |
| `Default` | `true` for the one triggered by UDP packets. Not needed if there is only one command |
| `Sensitive` | `true` for clients to ask for a confirmation |
| `Comment` | Description displayed by the clients |
| `Type` | `external` by default, or `internal-dll` on Windows |

## Command line

| Option | Use |
| --- | --- |
| `-c`, `--config <file>` | Uses this configuration file. The daemon does not start if it does not exist |
| `-v`, `--verbose` | Displays the `DEBUG` logs, whatever `LogLevel` is |
| `-V`, `--version` | Displays the version |
| `-h`, `--help` | Displays the options |
| `generate-configuration` | Displays a complete configuration, or writes it to the file given with `--config`. An existing file is never replaced |

## Versions

| Feature | Daemon |
| --- | --- |
| Use from the companion, added by its address | 1.0.4 or later |
| Home Assistant integration, discovery, key, HTTPS, delayed commands, `Id`, `Sensitive`, `Comment`, macOS | 2.0.0 or later |

> Versions older than 2.0.0 ignore `?delay=` and run the command immediately. They also refuse to start with the fields added in 2.0.0.

Changes of each version are in the [changelog](https://github.com/SR-G/sleep-on-lan/blob/master/CHANGELOG.md).
