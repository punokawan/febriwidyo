---
title: Secure Your First VPS Before Using It for Production
lead: Secure your first VPS before production: SSH keys, firewall, automatic updates, protected secrets, and tested backups for apps, APIs, bots, and AI agents.
heroAlt: Green server cabinet locked with an amber padlock, inside a glass shield.
ogAlt: Stacked green servers under a glass shield, with a key in the lock.
ctaTitle: Going to production soon?
ctaText: Work through the 13-point checklist and tick every box before real users arrive.
ctaBtn: Open the checklist
ctaHref: #s13
nextTitle: Do it in one quiet session
nextText: Take a snapshot, keep your current SSH session open, and work through sections 0 to 12 in order. Move on only after each success check passes.
nextBtn: Start at section 0
nextHref: #s1
---

:::quick
## Quick summary

Prepare VPS access and basic protection before using it for production.
1. Update the system and use a daily account other than root.
2. Set up an SSH key, then test login before disabling password auth.
3. Enable the firewall only after SSH access is allowed.
4. Restrict access to databases, AI gateways, and secret files.
5. Set up automatic updates, log checks, and backups.
:::

:::prereq
## Before you start

- A new Ubuntu 24.04 LTS VPS with SSH on port 22 and initial root or sudo access.
- A laptop with OpenSSH and the VPS IP address.
- Access to the provider panel for snapshots and the recovery console.
- A second terminal to test SSH login.
:::

Getting your first VPS ready for production? Your workload might be a web application, an API, or another always-on service. Later, it could also be a Telegram bot, an AI agent, or an API gateway like LiteLLM.

That's where a VPS comes in. A VPS (*Virtual Private Server*) is a virtual server you reach over the internet and can leave running to host an application.

But a server connected to the internet can also be found by automated scanners. Start securing it before using it for production.

Wiz research published 9 September 2026 reported a February 2026 scan: 294 of 3,074 public LiteLLM installations (9.6%) accepted a default master key or required no authentication. This describes that sample, not all VPS instances. [Wiz](https://www.wiz.io/blog/off-guard-breaking-litellm-from-authentication-bypass-to-cloud-compromise). CVE-2026-59821 is listed by Wiz and NVD (8 July 2026); the scan count is not a CVE victim count. [NVD](https://nvd.nist.gov/vuln/detail/CVE-2026-59821).

So before using your VPS for production, tidy up your server's front door first.

Target: a new Ubuntu 24.04 LTS VPS, SSH on port 22, and a laptop with OpenSSH. username is your chosen account; your_vps_ip is the VPS IP; you@example.com is the key’s email label. Replace all three before running commands.

Securing SSH and the firewall does not automatically secure an application. This guide covers VPS access and basic protection before using it for production; further application configuration is covered separately.

## 0. Prepare a recovery path {#s1}

![A laptop connected to a green server through a stack of glass layers, one layer highlighted in amber.](2026-12-07-vps-isi-2-jalur-pemulihan-v1.webp)

Before changing SSH or the firewall, prepare two ways back: a snapshot and console access. Keep the existing SSH session open. Start as root using the provider’s initial access; if the initial account already has sudo, prefix the root commands in sections 1-2 with sudo.

### Prepare a snapshot

A snapshot is a copy of the whole server disk at one moment. If a mistake in SSH or the firewall locks you out, restoring it takes you back to the starting point. Create it in the provider panel and confirm it completed. Prices below come from each provider’s page, checked 9 December 2026; they change, so check the price in the console when you create it.

{.snap}
| Provider | Where to create it | Power off first? | Cost (per provider page) |
|---|---|---|---|
| DigitalOcean | Droplet → Backups & Snapshots → Take a Snapshot ([docs](https://docs.digitalocean.com/products/snapshots/how-to/snapshot-droplets/)) | Recommended | $0.06/GB/month, billed until you delete it ([pricing](https://docs.digitalocean.com/products/snapshots/details/pricing/)) |
| Hetzner Cloud | Console → Snapshots → Take Snapshot ([docs](https://docs.hetzner.com/cloud/servers/getting-started/taking-snapshots/)) | Recommended for consistent data | Billed per GB; check the price in Hetzner Console when you create it |
| Vultr Cloud Compute | Instance → Snapshots → Create Snapshot ([docs](https://docs.vultr.com/products/storage/snapshots/)) | Not required, advised for a clean filesystem | $0.05/GB/month |
| AWS Lightsail | Instance → Snapshots → Create snapshot ([docs](https://docs.aws.amazon.com/lightsail/latest/userguide/lightsail-how-to-create-a-snapshot-of-your-instance.html)) | Not required for Linux/Unix | $0.05/GB/month |
| Akamai / Linode | Linode → Backups → Take Snapshot ([docs](https://techdocs.akamai.com/cloud-computing/docs/take-a-manual-snapshot)) | Not required | Needs the paid Backups add-on; one snapshot slot, overwritten by the next |
| Hostinger / Niagahoster | VPS → Backups & Monitoring → Create Snapshot ([docs](https://www.hostinger.com/support/1583232-how-to-back-up-a-vps-at-hostinger/)) | Not stated | Included, but 1 snapshot that expires after 1 day |
| Biznet Gio (NEO Lite) | NEO Lite → Snapshots → Create New ([docs](https://kb.biznetgio.com/id_ID/neo-lite/cara-membuat-snapshot-pada-layanan-neo-lite-dan-neo-lite-pro)) | Not stated | Rp1.500/GB/month (NEO Lite), Rp2.000/GB/month (Pro) ([price list](https://www.biznetgio.com/pricelist)) |

**No snapshot?** Vultr Bare Metal does not offer snapshots ([Vultr FAQ](https://docs.vultr.com/products/storage/snapshots/faq), checked 9 December 2026). DomaiNesia’s unmanaged Cloud VPS does not list a self-service snapshot on its product page (checked 9 December 2026). For IDCloudHost and other providers not listed here, check in your own console.

### If your provider has no snapshot

Make your own copy of the files you would miss, and store it off the server. On the server, as root:

```
tar czf /root/vps-config.tgz /etc/ssh /etc/ufw
```

Then on your laptop, copy it out (replace your_vps_ip):

```
scp root@your_vps_ip:/root/vps-config.tgz .
```

If a path does not exist yet, `tar` warns and still archives the rest. Add `/opt/app` once you have an application there. Then confirm two things in your provider panel: the web console can open, and you know where the reinstall-OS button is (examples: [DigitalOcean console](https://docs.digitalocean.com/products/droplets/how-to/connect-with-console/), [Hetzner console](https://docs.hetzner.com/cloud/servers/getting-started/vnc-console/)). Reinstalling erases the disk, so it is the last resort. Also keep a local note of the VPS IP, your username, the SSH port, and your firewall rules.

**Snapshot vs backup:** a snapshot is the whole disk at one moment, made by hand before a risky change, to return to the starting point. A backup, like the Restic backup in A5, copies files on a schedule and keeps them away from the server, so you can recover a single file later. You need both for different jobs. Source: [Hetzner](https://docs.hetzner.com/cloud/servers/backups-snapshots/overview/) and [DigitalOcean](https://docs.digitalocean.com/products/backups/), checked 9 December 2026.

Success check: a snapshot (or your own archive) exists and the console is usable.

## 1. Update the system {#s2}

{.why}
Older packages can carry security flaws that have already been fixed; updating closes them before the VPS does real work.

:::command title="VPS: as root"
```
apt update && apt upgrade
```
:::

:::success
Package lists and upgrades finish without errors; review prompts before agreeing. This updates packages, not the Ubuntu release. If a reboot is required, schedule it and retest access.
:::

## 2. Create a non-root account {#s3}

{.why}
Working as root means one typo or a hijacked session has full power; a separate sudo account limits that and lets you turn off direct root login later.

:::command title="VPS: as root"
```
adduser username
usermod -aG sudo username
```
:::

:::success
The account has a unique password and belongs to sudo. This password is still used for sudo.
:::

## 3. Create and test an SSH key {#s4}

![An amber key kept in a glass capsule and a green key, both linked to a green server.](2026-12-07-vps-isi-3-kunci-ssh-v1.webp)

{.why}
Use an SSH key, which is harder to guess than a password. Test login before disabling passwords to avoid lockout.

:::command title="Laptop: your own terminal, regular user account (not on the VPS)"
```
ssh-keygen -t ed25519 -C "you@example.com"
```
:::

:::success
Public and private keys are created; use a passphrase and do not overwrite an existing key. Never share the private key.
:::

:::command title="Laptop: your own terminal, regular user account (not on the VPS)"
```
ssh-copy-id username@your_vps_ip
```
:::

:::success
The public key is installed. If initial password login or ssh-copy-id is unavailable, install the public key through the root session/console following your OS documentation. Stop until it works.
:::

:::command title="Laptop: your own terminal, regular user account (not on the VPS)"
```
ssh -o PreferredAuthentications=publickey -o PasswordAuthentication=no username@your_vps_ip
```
:::

:::success
The second terminal logs in with a key; a key passphrase differs from the VPS password.
:::

:::command title="VPS: as sudo user (username)"
```
sudo whoami
```
:::

:::success
Output is root. Use this username session for subsequent steps; keep the old session open.
:::

## 4. Restrict SSH authentication {#s5}

Edit the following snippet. Ubuntu uses the first value for many options; an earlier file can take precedence over 50-cloud-init.conf, but review existing Include and Match sections. Keep the port unchanged: Ubuntu 24.04 uses ssh.socket activation ([release notes](https://discourse.ubuntu.com/t/ubuntu-24-04-lts-noble-numbat-release-notes/39890#p-99950-openssh-76), checked 8 December 2026).

:::command title="VPS: as sudo user (username)"
```
sudo nano /etc/ssh/sshd_config.d/00-hardening.conf
```
:::

:::success
The file is saved with the contents below; merge carefully if it already exists.
:::

:::command title="VPS: text to save in the file from the step above, as the sudo user (username); not shell commands"
```
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
```
:::

:::success
All three options are saved. Root can still log in with a key; this does not disable all root access.
:::

:::command title="VPS: as sudo user (username)"
```
sudo sshd -t
```
:::

:::success
No output and exit status 0. Fix any error before restarting.
:::

:::command title="VPS: as sudo user (username)"
```
sudo sshd -T | grep -Ei "passwordauthentication|permitrootlogin|kbdinteractiveauthentication"
```
:::

:::success
Password and keyboard-interactive are no; root is prohibit-password or its alias without-password. Stop and investigate overrides if different; Match may change connection-specific results.
:::

:::command title="VPS: as sudo user (username)"
```
sudo systemctl restart ssh
```
:::

:::success
Restart completes without errors; repeat section 3’s laptop key-login test and sudo whoami. Keep the old session until both pass.
:::

On the test VPS, `/etc/ssh/sshd_config.d/50-cloud-init.conf` set `PasswordAuthentication yes` and `00-hardening.conf` still won because it is read first, so always check the effective value with `sshd -T` (cloud-init writes that file: [cloud-init docs](https://cloudinit.readthedocs.io/en/latest/reference/modules.html#set-passwords) and [source](https://github.com/canonical/cloud-init/blob/main/cloudinit/ssh_util.py), checked 8 December 2026).

## 5. Allow SSH before enabling UFW {#s6}

![A brick wall with a shield crest: two arches let glowing paths through, two arches are shut by doors.](2026-12-07-vps-isi-4-firewall-v1.webp)

{.why}
Allow SSH before enabling the firewall to preserve your access.

:::command title="VPS: as sudo user (username)"
```
sudo apt install ufw -y
sudo ufw allow OpenSSH
sudo ufw show added
```
:::

:::success
An OpenSSH/22 TCP rule is listed. Confirm the actual port is 22 and the provider firewall also permits your access.
:::

:::command title="VPS: as sudo user (username)"
```
sudo ufw enable
sudo ufw status verbose
```
:::

:::success
Answer y to the (y|n) prompt only after confirming the SSH rule; status is active and SSH is allowed. Retest a new login. Review IPv6 in /etc/default/ufw (IPV6=yes when using IPv6) and (v6) rules; the provider panel firewall is a second layer.
:::

## 6. Install Fail2ban {#s7}

{.why}
Fail2ban temporarily blocks addresses that keep failing to log in, which cuts down automated guessing.

:::command title="VPS: as sudo user (username)"
```
sudo apt install fail2ban -y
sudo nano /etc/fail2ban/jail.local
```
:::

:::success
The package is installed; save the minimal configuration below, merging existing sections without duplication. Do not copy jail.conf.
:::

:::command title="VPS: text to save in jail.local, as the sudo user (username); not shell commands"
```
[DEFAULT]
banaction = ufw

[sshd]
enabled = true
backend = systemd
```
:::

:::success
The sshd jail is enabled with the systemd journal backend.
:::

:::command title="VPS: as sudo user (username)"
```
sudo systemctl restart fail2ban
sudo fail2ban-client status sshd
```
:::

:::success
The sshd jail status appears without errors, with filter/journal and ban information. This does not test actual blocking; do not trigger a ban from your only access IP.
:::

On the test VPS, after a real ban from a second IP the UFW action added a `REJECT` rule (default `blocktype = reject` in [action.d/ufw.conf](https://github.com/fail2ban/fail2ban/blob/master/config/action.d/ufw.conf), checked 8 December 2026): new connections from that IP were refused, the session that was already open stayed alive, and `fail2ban-client unban` let the IP in again.

## 7. Enable automatic updates {#s8}

{.why}
New security fixes keep appearing after today; automatic updates install them without you having to remember.

:::command title="VPS: as sudo user (username)"
```
sudo apt install unattended-upgrades -y
sudo dpkg-reconfigure --priority=low unattended-upgrades
```
:::

:::success
Choose Yes; review /etc/apt/apt.conf.d/20auto-upgrades and 50unattended-upgrades, plus logs in /var/log/unattended-upgrades. Not every repository/app is covered. Kernel patches may require rebooting; set a reboot policy and schedule to avoid unexpected application downtime.
:::

## 8. Restrict application ports {#s9}

{.why}
A database or AI gateway listening on all interfaces can be reached by anyone on the internet; checking listeners shows what is actually exposed.

:::command title="VPS: as sudo user (username)"
```
sudo ss -tulpn
```
:::

:::success
Review each listener: 127.0.0.1 is IPv4 loopback; 0.0.0.0 is all IPv4 interfaces; \[::\] is all IPv6 interfaces. Broad binding does not prove public reachability; test externally too.
:::

Docker-published ports can bypass UFW rules. If the container app listens on port 4000, the following mapping fragment binds the host port to loopback; it is an option for a Docker command, not a standalone command.

:::command title="VPS: part of a Docker command, typed as the sudo user (username); not a standalone command"
```
-p 127.0.0.1:4000:4000
```
:::

:::success
The host mapping is loopback-only and external access is tested; the application’s container-side binding is a separate setting.
:::

:::command title="Laptop: your own terminal, regular user account (not on the VPS)"
```
ssh -N -L 127.0.0.1:4000:127.0.0.1:4000 username@your_vps_ip
```
:::

:::success
The tunnel runs without errors; the app is accessible at 127.0.0.1:4000 on the laptop. Ctrl+C closes it. The gateway still needs strong authentication.
:::

## 9. Restrict the app service account and protect secrets {#s10}

![An open green safe with an amber tag resting on a velvet cushion inside.](2026-12-07-vps-isi-5-rahasia-v1.webp)

{.why}
Limit the app account and secret file access to reduce the impact of a compromise.

:::command title="VPS: as sudo user (username)"
```
sudo adduser --system --group --home /opt/app app
```
:::

:::success
An app service account is created without sudo. Configure the application service to run as app; do not grant the docker group or Docker socket access.
:::

:::command title="VPS: as sudo user (username)"
```
openssl rand -hex 32
```
:::

:::success
Produces a random 64-character hexadecimal secret for apps accepting this format. Keep the result private and out of code. This does not replace a provider-issued API key.
:::

:::command title="VPS: as sudo user (username)"
```
sudo chown app:app /opt/app/.env
sudo chmod 600 /opt/app/.env
```
:::

:::success
Run after securely creating the file: owner app, permissions 600. Configure the app to read it; .env is not encryption. Add .env to .gitignore; revoke leaked keys because Git retains history. Set API spending limits where available and budget alerts; an alert is not a hard limit.
:::

On the test VPS, `/opt/app` was created with mode `750` rather than `755`, so check the folder permissions after creating the account.

## 10. Check logs {#s11}

{.why}
Logs show who tried to log in, so unfamiliar access can be spotted early.

:::command title="VPS: as sudo user (username)"
```
sudo journalctl -u ssh -f
```
:::

:::success
SSH logs appear as events occur; Ctrl+C stops following. /var/log/auth.log may not exist. Review unfamiliar successful logins; failures alone do not prove compromise.
:::

## 11. Schedule backups and test recovery {#s12}

![An amber arrow copying data from a green server to a backup drive marked with a check.](2026-12-07-vps-isi-6-cadangan-v1.webp)

In the provider panel and application backup settings, decide contents, schedule, retention, cost, and a protected separate copy. Snapshots are not always automatic. Use consistent backups for live databases. Success check: restore into a separate environment and verify the data and app; a backup file alone is insufficient.

## 12. Final checklist {#s13}

![A clipboard with four green check marks on a round stand.](2026-12-07-vps-isi-7-daftar-periksa-v1.webp)

:::checklist
- 0. Snapshot and provider-console recovery path ready
- 1. System updated
- 2. Non-root user created and sudo tested
- 3. SSH key login succeeded from a new session
- 4. SSH password disabled and root access restricted
- 5. UFW active after SSH access was allowed
- 6. Fail2ban and the SSH jail working
- 7. Automatic updates active
- 8. Database and AI gateway access restricted
- 9. Secrets separated from code with restricted file permissions
- 10. Authentication logs checked
- 11. Backup available and restore tested
- 12. Entire checklist reviewed before using the VPS for production
:::

## Apply it with your AI agent {#agent}

:::warn
Do not paste tokens, passwords, or keys into the agent chat.
:::

:::tabs
:::tab key="ready" label="Ready to use"

Nothing to fill in: copy the whole block below as the first message to your chosen agent. It uses default values (Guided mode, beginner, SSH on port 22; the agent checks the rest with read-only commands or asks you when a stage needs it). After pasting, give the agent the article text. Read every command before approving it. Want to set your own environment? Choose “Fill in yourself”.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hi! Please help me apply this article on my own server:
"Secure Your First VPS Before Using It for Production".
The article uses Ubuntu 24.04 LTS as its example. My setup may differ,
so help me adapt it, and be clear about what you changed.

MY ENVIRONMENT (ready-to-use values; nothing to fill in. "Check it
yourself" means: check with read-only commands, and ask me when in
doubt.)
- OS and version: check it yourself
- VPS provider: check it yourself
- Current login: check it yourself, then ask me
- Daily sudo username to create: ask me which name to use
- Laptop OS (for the SSH key steps): ask me
- SSH port: 22
- Snapshot or backup exists: check it yourself, then ask me
- Provider web console access: check it yourself, then ask me
- My experience: beginner
- MODE: Guided

FIXED RULES (apply in every mode; no mode, experience level,
adaptation, or error fix can relax them)
- Every system-changing command (useradd, chown/chmod, writing or
  overwriting files, symlinks, apt install, systemd, firewall,
  restarts, reboots, restores, deletions) needs my confirmation per
  step. Show the exact command, what it changes, and how to undo it.
  "Continue" only means move to the next step, not permission to run it.
- Never, unless I ask in writing after you explain the risk: enable
  UFW before the OpenSSH rule exists, disable SSH password login
  before key login works from a second session, close the old SSH
  session before the new login is tested, bind app ports or
  databases to 0.0.0.0, use chmod 777, or run downloaded scripts
  (curl | sh). Change SSH or firewall settings only as the
  article's stages describe.
- If a fix weakens security, label it "WEAKENS SECURITY" and offer a
  safer alternative.
- Never print, display, or store passwords, tokens, API keys,
  private keys, or secret contents in chat, logs, or notes. I enter
  secrets locally myself. Read-only checks must not display secrets
  either (no cat .env, printenv, or systemctl show -p Environment;
  filter logs if needed).
- Read-only results outrank the values above. If they differ, say so
  and ask me.
- If you cannot run commands yourself, give me the commands and I
  will paste the output (without secrets). Never invent output.
- I create the snapshot and test the provider console in the
  provider panel myself; you only ask me to confirm.
- A command that prints a secret value (such as openssl rand in
  stage 9) I run myself in my own terminal; you never see its
  output.
- My experience level changes how much you explain, not how many
  confirmations you ask for.

MODES (use the one I chose; if blank, use Guided). Modes only control
adaptation and how read-only checks are grouped; the fixed rules
always apply.
- Strict: use the article's commands as written, one stage per turn.
  If something does not fit my server, stop, explain the difference,
  and ask whether I want to switch to Guided. Do not adapt on your own.
- Guided: you may adapt commands to my environment; label each one
  "from the article" or "my adaptation" and explain why.
- Fast: like Guided, but you may group several read-only checks in
  one turn.

How to work:
1. Start by summarizing my environment and mode, then wait for me to
   confirm. Ask for the full article if you do not have it; it is the
   main reference. Check my server with read-only commands (for example cat /etc/os-release, whoami, ss -tlnp) and compare with my environment above.
2. Explain each stage briefly in plain language, matched to my
   experience level.
3. Before changes, check that I have a snapshot or backup, and that
   I know how to reach my provider's web console. If I choose to
   continue without a snapshot, ask me to write that I accept the
   risk, then continue. Keep the current SSH session open; if a step
   could affect SSH or the firewall, test access from a second
   session before closing the old one.
4. Compare each result with the article's success check. If it
   differs or an error appears, do not change anything yet: run
   read-only checks (status, logs, versions), explain the likely
   cause, propose a fix, and wait for my confirmation. If two fixes
   in a row fail, stop, summarize what was tried, and suggest a
   rollback or human help.
5. Be honest about uncertainty. Do not promise results or complete
   security.

Stages, in the article's order. Stages 1 to 9 change access or the system, so
the confirmation rule applies at every step.
0. Ask whether the snapshot is complete and the provider
   console/recovery has been tested (I do this in the panel).
1. Update packages: apt update && apt upgrade (not a release
   upgrade).
2. Create my daily sudo account (the name I give you) with adduser and add it to sudo.
3. On the laptop: create a passphrase-protected ed25519 SSH key
   without overwriting old keys, install it for
   my daily account at my VPS IP (ask me for both), test key login from a second terminal,
   then test sudo whoami = root in that session.
4. Write /etc/ssh/sshd_config.d/00-hardening.conf with
   PasswordAuthentication no, KbdInteractiveAuthentication no,
   PermitRootLogin prohibit-password. Check with sudo sshd -t and
   sudo sshd -T, restart ssh only after I agree, then test key
   login again from a new session.
5. UFW: allow OpenSSH, ufw show added, enable after I agree, check
   ufw status verbose and IPv6. Remind me to check the provider
   firewall in the panel.
6. Install fail2ban, write /etc/fail2ban/jail.local (banaction
   = ufw; sshd jail: enabled = true, backend = systemd),
   restart fail2ban, check fail2ban-client status sshd. Do not
   trigger a ban from my IP.
7. Install unattended-upgrades and run
   dpkg-reconfigure --priority=low unattended-upgrades; remind
   me that kernel patches may need a scheduled reboot.
8. Review sudo ss -tulpn; propose binding app ports (e.g. port
   4000), databases, and AI gateways to 127.0.0.1, then access
   via an SSH tunnel. Do not change configs without approval.
9. Create an app service account named app (system, home
   /opt/app, no sudo, no docker group); set /opt/app/.env owned by
   app:app with mode 600 without reading its contents.
10. Show how to watch logs: sudo journalctl -u ssh -f.
11. Remind me to set up backups and test recovery in a separate
    environment.
12. Go through the final checklist with me item by item; mark
    anything not done as pending.

Finish with each stage marked passed, failed, pending, skipped, or
manual check, plus a short list of every place where you adapted
the article.
```
:::
:::
:::tab key="fill" label="Fill in yourself"

Replace every `[FILL: ...]` with your own value, then copy the whole block below as the first message to your chosen agent. Anything you leave blank or answer “not sure”, the agent checks with read-only commands. After pasting, give the agent the article text. Read every command before approving it.

| Field | Example | May be blank? |
|---|---|---|
| OS and version | Ubuntu 24.04 / Debian 12 / not sure | Yes, the agent checks with read-only commands |
| VPS provider | DigitalOcean / Hetzner / Biznet Gio | Yes |
| Current login | root / account with sudo / not sure | Yes, the agent checks |
| Daily sudo username to create | `febri` | Yes, the agent asks when stage 2 starts |
| Laptop OS (for the SSH key steps) | Windows / macOS / Linux | Yes, the agent asks at stage 3 |
| SSH port | `22` | Yes, blank means 22 |
| Snapshot or backup exists | yes / no / not sure | Yes, the agent still asks before changing anything |
| Provider web console access | yes / no / not sure | Yes |
| My experience | beginner / intermediate / advanced | Yes, blank means beginner |
| MODE | Strict / Guided / Fast | Yes, blank means Guided |

Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hi! Please help me apply this article on my own server:
"Secure Your First VPS Before Using It for Production".
The article uses Ubuntu 24.04 LTS as its example. My setup may differ,
so help me adapt it, and be clear about what you changed.

MY ENVIRONMENT (I replaced each [FILL: ...] with my own value; never
put passwords, tokens, or keys in these fields. A field left blank,
left as [FILL: ...], or answered "not sure" means: check it yourself
with read-only commands, and ask me when in doubt.)
- OS and version: [FILL: Ubuntu 24.04 / Debian 12 / not sure]
- VPS provider: [FILL: DigitalOcean / Hetzner / Biznet Gio / other / not sure]
- Current login: [FILL: root / account with sudo / not sure]
- Daily sudo username to create: [FILL: a name you choose, e.g. febri; not a password]
- Laptop OS (for the SSH key steps): [FILL: Windows / macOS / Linux]
- SSH port: [FILL: port number; blank = 22]
- Snapshot or backup exists: [FILL: yes / no / not sure]
- Provider web console access: [FILL: yes / no / not sure]
- My experience: [FILL: beginner / intermediate / advanced; blank = beginner]
- MODE: [FILL: Strict / Guided / Fast; blank = Guided]

FIXED RULES (apply in every mode; no mode, experience level,
adaptation, or error fix can relax them)
- Every system-changing command (useradd, chown/chmod, writing or
  overwriting files, symlinks, apt install, systemd, firewall,
  restarts, reboots, restores, deletions) needs my confirmation per
  step. Show the exact command, what it changes, and how to undo it.
  "Continue" only means move to the next step, not permission to run it.
- Never, unless I ask in writing after you explain the risk: enable
  UFW before the OpenSSH rule exists, disable SSH password login
  before key login works from a second session, close the old SSH
  session before the new login is tested, bind app ports or
  databases to 0.0.0.0, use chmod 777, or run downloaded scripts
  (curl | sh). Change SSH or firewall settings only as the
  article's stages describe.
- If a fix weakens security, label it "WEAKENS SECURITY" and offer a
  safer alternative.
- Never print, display, or store passwords, tokens, API keys,
  private keys, or secret contents in chat, logs, or notes. I enter
  secrets locally myself. Read-only checks must not display secrets
  either (no cat .env, printenv, or systemctl show -p Environment;
  filter logs if needed).
- Read-only results outrank the values above. If they differ, say so
  and ask me.
- If you cannot run commands yourself, give me the commands and I
  will paste the output (without secrets). Never invent output.
- I create the snapshot and test the provider console in the
  provider panel myself; you only ask me to confirm.
- A command that prints a secret value (such as openssl rand in
  stage 9) I run myself in my own terminal; you never see its
  output.
- My experience level changes how much you explain, not how many
  confirmations you ask for.

MODES (use the one I chose; if blank, use Guided). Modes only control
adaptation and how read-only checks are grouped; the fixed rules
always apply.
- Strict: use the article's commands as written, one stage per turn.
  If something does not fit my server, stop, explain the difference,
  and ask whether I want to switch to Guided. Do not adapt on your own.
- Guided: you may adapt commands to my environment; label each one
  "from the article" or "my adaptation" and explain why.
- Fast: like Guided, but you may group several read-only checks in
  one turn.

How to work:
1. Start by summarizing my environment and mode, then wait for me to
   confirm. Ask for the full article if you do not have it; it is the
   main reference. Check my server with read-only commands (for example cat /etc/os-release, whoami, ss -tlnp) and compare with my environment above.
2. Explain each stage briefly in plain language, matched to my
   experience level.
3. Before changes, check that I have a snapshot or backup, and that
   I know how to reach my provider's web console. If I choose to
   continue without a snapshot, ask me to write that I accept the
   risk, then continue. Keep the current SSH session open; if a step
   could affect SSH or the firewall, test access from a second
   session before closing the old one.
4. Compare each result with the article's success check. If it
   differs or an error appears, do not change anything yet: run
   read-only checks (status, logs, versions), explain the likely
   cause, propose a fix, and wait for my confirmation. If two fixes
   in a row fail, stop, summarize what was tried, and suggest a
   rollback or human help.
5. Be honest about uncertainty. Do not promise results or complete
   security.

Stages, in the article's order. Stages 1 to 9 change access or the system, so
the confirmation rule applies at every step.
0. Ask whether the snapshot is complete and the provider
   console/recovery has been tested (I do this in the panel).
1. Update packages: apt update && apt upgrade (not a release
   upgrade).
2. Create my daily sudo account (the name I give you) with adduser and add it to sudo.
3. On the laptop: create a passphrase-protected ed25519 SSH key
   without overwriting old keys, install it for
   my daily account at my VPS IP (ask me for both), test key login from a second terminal,
   then test sudo whoami = root in that session.
4. Write /etc/ssh/sshd_config.d/00-hardening.conf with
   PasswordAuthentication no, KbdInteractiveAuthentication no,
   PermitRootLogin prohibit-password. Check with sudo sshd -t and
   sudo sshd -T, restart ssh only after I agree, then test key
   login again from a new session.
5. UFW: allow OpenSSH, ufw show added, enable after I agree, check
   ufw status verbose and IPv6. Remind me to check the provider
   firewall in the panel.
6. Install fail2ban, write /etc/fail2ban/jail.local (banaction
   = ufw; sshd jail: enabled = true, backend = systemd),
   restart fail2ban, check fail2ban-client status sshd. Do not
   trigger a ban from my IP.
7. Install unattended-upgrades and run
   dpkg-reconfigure --priority=low unattended-upgrades; remind
   me that kernel patches may need a scheduled reboot.
8. Review sudo ss -tulpn; propose binding app ports (e.g. port
   4000), databases, and AI gateways to 127.0.0.1, then access
   via an SSH tunnel. Do not change configs without approval.
9. Create an app service account named app (system, home
   /opt/app, no sudo, no docker group); set /opt/app/.env owned by
   app:app with mode 600 without reading its contents.
10. Show how to watch logs: sudo journalctl -u ssh -f.
11. Remind me to set up backups and test recovery in a separate
    environment.
12. Go through the final checklist with me item by item; mark
    anything not done as pending.

Finish with each stage marked passed, failed, pending, skipped, or
manual check, plus a short list of every place where you adapted
the article.
```
:::
:::
:::

:::success
The agent starts by summarizing your environment and mode, checks the server with read-only commands, labels any adaptation of the article, and asks for specific confirmation before every system-changing step. If a result differs or an error occurs, it runs read-only checks, proposes a fix, and waits for your confirmation. Results are checked without exposing secrets.
:::

:::diagram

![Six icons in order: circular update arrows, a user, a key, a padlock with a block sign, a shield behind a brick wall, and a clock with a backup drive and check mark.](2026-12-07-vps-isi-1-ringkasan-v1.webp)

## Summary of 6 action groups {#s14}

These six groups summarize the article’s 12 sections, rather than six complete steps.

1. Update the system
2. Create a non-root user
3. Create & test an SSH key
4. Disable password login, restrict root
5. Firewall (UFW) & Fail2ban
6. Automatic updates & tested backups
:::

## Sources and review date {#s16}

Dates below are review dates; documentation pages change over time.

- [Ubuntu OpenSSH](https://ubuntu.com/server/docs/how-to/security/openssh-server/) (2026-12-06)
- [Ubuntu firewalls](https://ubuntu.com/server/docs/how-to/security/firewalls/) (2026-12-06)
- [Ubuntu automatic updates](https://ubuntu.com/server/docs/how-to/software/automatic-updates/) (2026-12-06)
- [Fail2ban](https://github.com/fail2ban/fail2ban/wiki/Proper-fail2ban-configuration) (2026-12-06)
- [Docker firewall](https://docs.docker.com/engine/network/packet-filtering-firewalls/) (2026-12-06)
- [OpenSSH](https://man.openbsd.org/sshd_config) (2026-12-06)
- [Ubuntu 24.04 release notes (ssh.socket)](https://discourse.ubuntu.com/t/ubuntu-24-04-lts-noble-numbat-release-notes/39890#p-99950-openssh-76) (2026-12-08)
- [cloud-init: Set Passwords](https://cloudinit.readthedocs.io/en/latest/reference/modules.html#set-passwords) (2026-12-08)
- [cloud-init: ssh_util.py](https://github.com/canonical/cloud-init/blob/main/cloudinit/ssh_util.py) (2026-12-08)
- [Fail2ban action.d/ufw.conf](https://github.com/fail2ban/fail2ban/blob/master/config/action.d/ufw.conf) (2026-12-08)
- [DigitalOcean: snapshot a Droplet](https://docs.digitalocean.com/products/snapshots/how-to/snapshot-droplets/) (2026-12-09)
- [Hetzner: taking snapshots](https://docs.hetzner.com/cloud/servers/getting-started/taking-snapshots/) (2026-12-09)
- [Vultr: snapshots](https://docs.vultr.com/products/storage/snapshots/) (2026-12-09)
- [AWS Lightsail: snapshot an instance](https://docs.aws.amazon.com/lightsail/latest/userguide/lightsail-how-to-create-a-snapshot-of-your-instance.html) (2026-12-09)
- [Akamai: manual snapshot](https://techdocs.akamai.com/cloud-computing/docs/take-a-manual-snapshot) (2026-12-09)
- [Hostinger: VPS backups and snapshots](https://www.hostinger.com/support/1583232-how-to-back-up-a-vps-at-hostinger/) (2026-12-09)
- [Biznet Gio: NEO Lite snapshots](https://kb.biznetgio.com/id_ID/neo-lite/cara-membuat-snapshot-pada-layanan-neo-lite-dan-neo-lite-pro) (2026-12-09)
- [DigitalOcean: Droplet console](https://docs.digitalocean.com/products/droplets/how-to/connect-with-console/) (2026-12-09)
- [Hetzner: VNC console](https://docs.hetzner.com/cloud/servers/getting-started/vnc-console/) (2026-12-09)

## FAQ {#s17}

:::faq
? Locked out of your VPS?
Keep the old SSH session open if it still works. Use the provider console or recovery access you tested to inspect firewall rules and SSH configuration. Revert the last change, validate configuration, then test login from a second terminal. If console access is unavailable, contact the provider. Restoring a snapshot is a last resort because newer data may be lost.

? What's the first step to securing a new VPS?
First prepare a snapshot and test recovery console access. Keep the old SSH session open, update the system, create a sudo user, then test key login from a second terminal before restricting SSH and enabling the firewall.

? Why disable SSH password login?
Disabling SSH password login reduces the chance of an attacker getting in through password guessing or a leaked, reused password. Use an SSH key with a passphrase and protect your private key. Before disabling passwords, confirm key-based login works from a new session, including sudo access, while keeping the old session open as a fallback.

? Is it safe to run an app on a cheap VPS?
A cheap VPS can work for a web app, API, or small service if its capacity fits your needs and it's secured properly. Price does not guarantee security. Check updates, SSH access, public ports, app permissions, secrets, and backups. If you later run an AI agent that runs commands, also limit its authority and reachable data.

? Which ports should not be exposed to the public?
Database ports, admin panels, and internal AI gateway endpoints shouldn't be exposed publicly without a clear reason, for example PostgreSQL, MySQL, Redis, or AI gateway management endpoints. Restrict them to localhost or a private network, and use an SSH tunnel when remote access is needed. Public web ports still need proper authentication and hardening.
:::

This changes quickly; check official sources for your installed version.
