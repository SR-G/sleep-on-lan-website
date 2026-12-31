---
layout: ../layouts/Doc.astro
title: HTTPS
description: How to encrypt the requests sent to the daemon, with the certificate it creates or with your own one.
---

## Enable it

HTTPS needs the daemon 2.0.0 or later, and is off by default. Add a listener to [its configuration](../daemon/#configure-it), then restart it:

```json
{
  "Listeners" : ["UDP:9", "HTTP:8009", "HTTPS:8443"],
  "Auth" : { "Key" : "MYSECRETKEY" }
}
```

- The same endpoints are available on both ports. Allow TCP port 8443 in the firewall.
- HTTPS encrypts the requests, but does not restrict who can send them: this is the role of the key.
- To refuse unencrypted requests, remove `"HTTP:8009"`. The daemon is then no longer announced by the discovery, and has to be added by its address.
- UDP packets are neither encrypted nor authenticated. Remove `"UDP:9"` if this is a problem.

## Choose a certificate

| | Self-signed (default) | Your own |
| --- | --- | --- |
| To configure | Nothing | `TLS`, with two files |
| Valid for | This computer, by its name or its local addresses | The names it was issued for |
| Companion, Home Assistant | Fingerprint to check once | Nothing to do, if issued by a known authority |
| Browsers, `curl` | Authority to install, or a warning | Nothing to do, if issued by a known authority |

On a local network, the self-signed one is usually enough.

## Self-signed certificate

At its first start with HTTPS, the daemon creates its own authority, which then signs its certificate:

- **The authority** is the only thing the clients have to know. It is valid for 10 years, and only for this computer: it can't be used to impersonate other sites.
- **The certificate** is replaced at each start, and before it expires. Clients have nothing to do.

The authority is stored in `sol-tls.pem`, in the folder of the configuration file, or of the binary if there is none.

- **Never copy this file**, neither to a client nor to another computer: it contains the private key.
- The daemon has to be able to write in this folder. Otherwise, another authority is created at each start, and has to be checked again each time.
- To create a new authority, delete the file and restart the daemon.

### Find its fingerprint

The SHA-256 fingerprint identifies the authority. It is in the logs of the daemon at each start:

| System | Logs |
| --- | --- |
| Linux, with systemd | `journalctl -u sleep-on-lan` |
| macOS | `/var/log/sleep-on-lan.log` |
| Windows | The Task Scheduler does not keep them: stop the task, and run `sol.exe` once in a terminal |

It can also be read from the file, on the computer of the daemon:

```sh
sudo openssl x509 -in /etc/sol-tls.pem -noout -fingerprint -sha256
```

`openssl` displays it in upper case with colons, and the daemon in lower case without them: the value is the same.

## Connect the clients

### Companion and Home Assistant

There is no file to install. Both display the fingerprint at the first connection: compare it with the one of the daemon, then accept it. Nothing is sent before, key included.

This authority is then the only one accepted for this computer, even if its address changes. See the [companion](../companion/#https) and [Home Assistant](../home-assistant/#https).

### Command line

`/certificate` returns the authority, without its private key. This is the only endpoint that never needs a key:

```sh
curl -f -o sol.crt http://192.168.1.20:8009/certificate
# Has to be the fingerprint of the daemon
openssl x509 -in sol.crt -noout -fingerprint -sha256
curl --cacert sol.crt -H "Authorization: Bearer MYSECRETKEY" https://192.168.1.20:8443/noop
```

Without HTTP listener, download it with `curl -k -f -o sol.crt https://192.168.1.20:8443/certificate`. Do not use `-k` for the other requests: they are encrypted, but the key may be sent to another computer.

### Browsers and other programs

Install `sol.crt` in the system, **once its fingerprint has been compared**, then restart the browser:

```sh
# Debian, Ubuntu
sudo cp sol.crt /usr/local/share/ca-certificates/sol.crt && sudo update-ca-certificates
# Arch Linux, Fedora
sudo trust anchor sol.crt
# macOS
sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain sol.crt
# Windows, as administrator
certutil -addstore Root sol.crt
```

If Firefox still displays a warning, import the file in **Settings > Privacy & Security > View Certificates > Authorities**.

## Your own certificate

Both files are in PEM format, and `CertFile` includes the intermediate certificates:

```json
{
  "Listeners" : ["UDP:9", "HTTP:8009", "HTTPS:8443"],
  "TLS" : {
    "CertFile" : "/etc/letsencrypt/live/sol.example.com/fullchain.pem",
    "KeyFile" : "/etc/letsencrypt/live/sol.example.com/privkey.pem"
  }
}
```

- The user running the daemon has to be able to read them.
- Renewed files are used without any restart.
- If they can't be read at startup, an error is logged and HTTPS is not available. The self-signed certificate is not used instead.
- Clients have to use the name of the certificate, here `sol.example.com`, and not the IP address.

The daemon does not request certificates by itself. Let's Encrypt needs a domain name that you own, and does not cover local addresses (`192.168.x.x`, `.local`). Its `DNS-01` validation, for example with [certbot](https://certbot.eff.org/) or [acme.sh](https://github.com/acmesh-official/acme.sh), avoids exposing the computer to the Internet. Without any domain, [mkcert](https://github.com/FiloSottile/mkcert) is an alternative.

## Troubleshooting

- **The certificate is no longer trusted**: expected if `sol-tls.pem` has been deleted, or could not be written. Compare the new fingerprint, then accept it. Otherwise, somebody may be intercepting the connection.
- **A browser or `curl` refuses the address**: the authority only contains the local addresses found when it was created. Use the name of the computer (`nas.local`), or create a new authority.
- **No answer on port 8443**: check the logs. With your own certificate, the files are probably missing or not readable.
