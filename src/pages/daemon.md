---
layout: ../layouts/Doc.astro
title: Daemon
description: The program to install on each computer you want to control. One binary, and no configuration needed to start.
---

## Download

From the [latest release](https://github.com/SR-G/sleep-on-lan/releases/latest):

| System | Files |
| --- | --- |
| Linux | `sol-linux-amd64`, `sol-linux-386`, `sol-linux-arm64`, `sol-linux-arm` |
| Windows 10, Windows Server 2016 or later | `sol-windows-amd64.zip`, `sol-windows-386.zip` |
| Windows 7 to 8.1, Windows Server 2008 R2 to 2012 R2 (experimental) | `sol-windows7-amd64.zip`, `sol-windows7-386.zip` |
| macOS (experimental) | `sol-darwin-arm64.tar.gz` for Apple Silicon, `sol-darwin-amd64.tar.gz` for Intel |

These files, and this site, are about version 2.0.0 or later. Older versions are a single archive for all the systems, with [fewer features](../reference/#versions).

Arch Linux users can also install the [AUR package](https://aur.archlinux.org/packages/sleep-on-lan), whose version may be older.

Without configuration, the daemon listens on UDP port 9 and HTTP port 8009, and its only command on Linux and macOS is `sleep`. Windows also has `hibernate` and `shutdown`.

To check that it is reachable without putting anything to sleep:

```sh
curl http://192.168.1.20:8009/noop
```

## Start it automatically

### Linux

```sh
sudo install -m 755 sol-linux-amd64 /usr/local/bin/sol
```

Create `/etc/systemd/system/sleep-on-lan.service`:

```ini
[Unit]
Description=Sleep-On-LAN daemon

[Service]
User=root
ExecStart=/usr/local/bin/sol
Restart=always

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl daemon-reload
sudo systemctl enable --now sleep-on-lan.service
```

The logs are displayed by `journalctl -u sleep-on-lan`.

Root is the simplest way to use port 9. The README explains how to [run it as another user](https://github.com/SR-G/sleep-on-lan#port--rights-on-processes).

### Windows

Extract the archive, for example to `C:\Tools\SleepOnLan`. Run `sol.exe` once to allow it through the firewall, then close it. In PowerShell, as administrator:

```powershell
$exe = 'C:\Tools\SleepOnLan\sol.exe'
$action = New-ScheduledTaskAction -Execute $exe -WorkingDirectory (Split-Path $exe)
$trigger = New-ScheduledTaskTrigger -AtStartup
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) `
    -RestartCount 999 -RestartInterval (New-TimeSpan -Minutes 1) `
    -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
Register-ScheduledTask -TaskName 'SleepOnLan' -Action $action -Trigger $trigger `
    -Settings $settings -User 'SYSTEM' -RunLevel Highest
Start-ScheduledTask -TaskName 'SleepOnLan'
```

It can also be [installed as a service with NSSM](https://github.com/SR-G/sleep-on-lan#with-nssm), which is the only way on Windows 7 and Windows Server 2008 R2.

The archive contains a `sol.json`, which is used as it is next to `sol.exe`. It also listens on UDP port 7, and stops the daemon if one of the ports is already used.

### macOS

From the extracted folder:

```sh
sudo mkdir -p /usr/local/bin
sudo install -m 755 sol /usr/local/bin/sol
sudo install -o root -g wheel -m 644 sleep-on-lan.plist /Library/LaunchDaemons/sleep-on-lan.plist
sudo launchctl bootstrap system /Library/LaunchDaemons/sleep-on-lan.plist
```

If macOS blocks the downloaded binary, run `xattr -d com.apple.quarantine sol` first. The logs are in `/var/log/sleep-on-lan.log`.

## Configure it

The configuration is optional, and so is each of its fields. The daemon reads `/etc/sol.json` (Linux and macOS), or `sol.json` next to the binary. This one makes the computer visible to the companion and to Home Assistant, and protects it with a key:

```json
{
  "Listeners" : ["UDP:9", "HTTP:8009"],
  "Auth" : { "Key" : "MYSECRETKEY" },
  "Discovery" : { "Active" : true }
}
```

Restart the daemon after a change. `sol generate-configuration` displays a complete file, with a random key and the `Id` of this computer: empty this `Id` before copying the file to another one. All the fields are in the [reference](../reference/#configuration).

## Add commands

As soon as `Commands` is defined, it replaces the default ones:

```json
{
  "Commands" : [
    { "Operation" : "sleep", "Command" : "systemctl suspend", "Default" : true },
    { "Operation" : "shutdown", "Command" : "systemctl poweroff", "Sensitive" : true, "Comment" : "Has to be started by hand" }
  ]
}
```

- Each command is available at `/<operation>`, here `/sleep` and `/shutdown`.
- UDP packets only trigger the `Default` one.
- `Sensitive` makes the companion and the Home Assistant card ask for a confirmation. The daemon itself never asks.
- Commands are not run by a shell: for pipes, quotes or paths with spaces, call a script.

## Secure it

**Add a key.** Each HTTP request then has to contain it:

```sh
curl -H "Authorization: Bearer MYSECRETKEY" http://192.168.1.20:8009/sleep
```

**Encrypt.** Over HTTP, the key can be read by somebody capturing the traffic. Add `"HTTPS:8443"` to the `Listeners`: a self-signed certificate is created at the first start, and the companion and Home Assistant ask you to check it once. The [HTTPS page](../https/) covers the other clients, and the use of your own certificate.

**Remember UDP.** Neither the key nor HTTPS applies to it. To only accept authenticated requests, remove `"UDP:9"` from the `Listeners`.

## Troubleshooting

- **`listen udp :9: bind: permission denied`**: on Linux, ports under 1024 need root or the `cap_net_bind_service` capability.
- **No answer from another computer**: allow TCP port 8009 in the firewall (8443 for HTTPS), and UDP port 5353 for the discovery.
- **The computer does not wake up**: this does not depend on the daemon. Wake-on-LAN has to be enabled in the firmware and on the network card, and usually needs a wired connection.

The [README](https://github.com/SR-G/sleep-on-lan#readme) covers everything else.
