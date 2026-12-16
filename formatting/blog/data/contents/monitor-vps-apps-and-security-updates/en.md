---
title: Monitor VPS Apps and Manage Security Updates
lead: Monitor your Ubuntu 24.04 VPS services with systemd and Caddy logs, cap log growth, and manage automatic security updates and reboots without guesswork.
heroAlt: A glowing green pulse wraps around a server tower beside an update shield and three indicator lights.
ogAlt: A green pulse connects a cream server to a shield bearing a gear and circular arrows.
ctaTitle: Monitoring and updates in place?
ctaText: Match your result against the final checklist before moving on to A7.
ctaBtn: Open the checklist
ctaHref: #s7
nextTitle: Continue to A7
nextText: A1-A6 completes the general application guide sequence. Once real checks pass, you can continue to A7 for an AI bot on a VPS, or choose A8 as the optional Docker and Docker Compose route. Keep the maintenance routine for any application.
nextBtn: Review the checklist
nextHref: #s7
---

:::quick
## Quick summary
1. Review failed units, services, disk, memory, and load.
2. Filter errors and cap journal retention.
3. Enable rotating Caddy access logs and test from outside the VPS.
4. Add OnFailure using drop-ins separate from A3 secrets.
5. Test unattended-upgrades and understand needrestart service restarts.
6. Plan reboots, recheck the app, and repeat A5 restore tests.
:::

:::prereq
## Before you start

- Completed: A1, A2, A3, A4, and A5.
- Access as the sudo user username to inspect services and logs.
- A computer outside the VPS to check HTTPS.
- A maintenance window for service restarts and reboots.
:::

With services, secrets, HTTPS, and backups configured, you need a routine to maintain the VPS. This guide uses systemd, Caddy logs, and Ubuntu 24.04 updates to complete the general application track A1-A6.

## 0. Map service health and VPS resources {#s1}

Start with the services you installed in A2-A5. Process state, public responses, recent backups, and server capacity answer different questions; a single green indicator cannot replace them all.

### 0.1 Check failed units and core services

:::command title="VPS: as sudo user (username)"
```
# List any failed systemd units across the VPS
systemctl --failed --no-pager

# Verify core A2-A5 services and Ubuntu update timers are active
systemctl is-active app.service caddy.service vps-backup.timer apt-daily-upgrade.timer
```
:::

:::success
Expect no failed units and active for all four units. Inspect the status and journal of any failed unit. An active backup timer does not prove the latest snapshot succeeded.
:::

### 0.2 Check disk, memory, and load

:::command title="VPS: as sudo user (username)"
```
# Inspect real filesystem usage, RAM availability, and 1/5/15-minute load averages
df -h -x tmpfs -x devtmpfs
free -h
uptime
```
:::

:::success
Review free disk space, available memory, swap, and the 1/5/15-minute load trend. Interpret these against VPS capacity and normal workload. Address a nearly full disk before the next update or backup.
:::

## 1. Inspect logs and cap systemd-journald usage {#s2}

The journal collects app, Caddy, and backup output. Filter errors, then limit storage to fit the disk.

### 1.1 Filter recent errors

:::command title="VPS: as sudo user (username)"
```
# Show error-level and more severe entries (err..emerg) from the last 24 hours
sudo journalctl -p err..emerg --since "24 hours ago" --no-pager

# Inspect the latest 40 log lines across A2, A4, and A5 units
sudo journalctl -u app.service -u caddy.service -u vps-backup.service -n 40 --no-pager
```
:::

:::success
Review reported errors; empty output is not a complete audit. Look for repeated crashes or permission failures. Check for exposed secrets before sharing logs.
:::

### 1.2 Write the journal retention drop-in

:::command title="VPS configuration /etc/systemd/journald.conf.d/10-retention.conf, not a shell command"
```
# Persistent journal size and retention limits for a single VPS
[Journal]
SystemMaxUse=200M
SystemKeepFree=1G
MaxRetentionSec=1month
```
:::

:::success
Save this in /etc/systemd/journald.conf.d/10-retention.conf. Create the directory first with `sudo install -d -m 755 -o root -g root /etc/systemd/journald.conf.d`. These are example persistent-journal limits, not caps for all of /var/log or guarantees against a full disk.
:::

### 1.3 Apply settings and clean archives

:::command title="VPS: as sudo user (username)"
```
# Check current journal size, apply the drop-in, and vacuum archived logs immediately
sudo journalctl --disk-usage
sudo install -d -m 755 -o root -g root /etc/systemd/journald.conf.d
# (After saving /etc/systemd/journald.conf.d/10-retention.conf)
sudo systemctl restart systemd-journald
sudo journalctl --rotate --vacuum-size=200M
sudo journalctl --disk-usage
```
:::

:::success
Save the drop-in before restarting. Vacuum removes archives; rotate archives active files first. Review usage afterward and confirm journald remains active; active files can keep totals from being exactly 200M. Removing archives reduces available investigation history.
:::

![A gauge needle points into the green zone beside a stack of log scrolls contained by a low fence.](2026-12-08-a6-isi-1-kesehatan-log-v1.webp)

## 2. Enable Caddy access logs and check externally {#s3}

Caddy runtime logs differ from HTTP access logs. Enable rotating access logs and test HTTPS from another machine to check DNS and the public network path.

### 2.1 Add rotating access logs

:::command title="VPS configuration /etc/caddy/Caddyfile, not a shell command"
```
example.com {
    reverse_proxy 127.0.0.1:3000

    # Enable JSON HTTP access logs with bounded disk rotation (20MiB x 5 files, 14 days)
    log {
        output file /var/log/caddy/access.log {
            roll_size 20MiB
            roll_keep 5
            roll_keep_for 336h
        }
    }
}
```
:::

:::success
Add logging to the A4 site block while preserving needed global settings and redirects. This is configuration, not a shell command. The 20MiB, 5-archive, and 336h settings bound rotation; total usage also includes the active log.
:::

### 2.2 Validate and restart Caddy

:::command title="VPS: as sudo user (username)"
```
# Ensure /var/log/caddy exists and is writable by the caddy user
sudo install -d -m 750 -o caddy -g caddy /var/log/caddy

# Validate Caddyfile syntax and restart Caddy so file-log rotation options take effect
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl restart caddy
systemctl is-active caddy.service
```
:::

:::success
Expect Valid configuration and active. Fix validation errors before restarting. Changing options for an existing log file requires a Caddy restart rather than just reload; choose an appropriate time for a brief interruption.
:::

### 2.3 Read Caddy logs

:::command title="VPS: as sudo user (username)"
```
# Inspect the last 20 Caddy access log entries and recent Caddy runtime events
sudo tail -n 20 /var/log/caddy/access.log
sudo journalctl -u caddy.service -n 20 --no-pager
```
:::

:::success
After a request, expect new access-log entries and no configuration errors in the journal. If the file is absent, make an external request first and inspect it again.
:::

### 2.4 Test HTTPS from outside the VPS

:::command title="Local computer or another machine outside the VPS: regular user account, any terminal"
```
# Lightweight external HTTPS health check (no paid monitoring service required)
curl -fsS -I --max-time 10 https://example.com | head -n 5
```
:::

:::success
For an app supporting HEAD, expect a successful response within 10 seconds. The A2 Python example only handles GET: HEAD may return 501 even when the proxy and TLS work. Confirm with GET as in A4 rather than concluding the VPS is down. The head pipeline also does not automatically preserve curl’s exit code.
:::

A one-off external check is not continuous monitoring; periodic checks need a separate tool or schedule.

### 2.5 Brief alternative for multiple servers

**When to use this:** when you run several servers, or want an alert if the whole VPS goes down. **What changes:** checks and alerts move to a separate tool; one VPS with the checks above does not need it.

Uptime Kuma or Prometheus with Grafana can provide a later route to periodic checks, notifications, or metric charts. Place monitoring on another machine if it must detect a complete production VPS outage. This guide does not install an additional dashboard.

## 3. Record service failures with OnFailure= {#s4}

OnFailure activates another unit when a service enters the failed state. Use separate 90-onfailure.conf drop-ins to preserve A3 secret settings. This example records local alerts rather than sending external notifications.

### 3.1 Write the alert template unit

:::command title="VPS configuration /etc/systemd/system/vps-alert@.service, not a shell command"
```
# Template unit invoked automatically by OnFailure= when a monitored service fails
[Unit]
Description=Record failure alert for %i

[Service]
Type=oneshot
ExecStart=/usr/bin/logger -t vps-alert -p user.err "ALERT: systemd unit %i entered failed state on %H"
```
:::

:::success
Save as /etc/systemd/system/vps-alert@.service. Logger records the vps-alert tag at error priority; %i is the instance and %H the hostname. Do not put notification tokens in this unit.
:::

### 3.2 Write both OnFailure drop-ins

:::command title="VPS configuration /etc/systemd/system/app.service.d/90-onfailure.conf + /etc/systemd/system/vps-backup.service.d/90-onfailure.conf, not a shell command"
```
# Trigger vps-alert@.service whenever this unit enters the failed state
[Unit]
OnFailure=vps-alert@%n.service
```
:::

:::success
Save the same content at both drop-in locations in the label. Create both directories first with the `sudo install -d` command shown in step 3.3. Preserve the A3 secret drop-ins. OnFailure applies when a unit enters failed; it does not check HTTP responses or cover every restart event.
:::

### 3.3 Reload and test the template

:::command title="VPS: as sudo user (username)"
```
# Create drop-in directories without touching existing A3 drop-in files
sudo install -d -m 755 -o root -g root /etc/systemd/system/app.service.d /etc/systemd/system/vps-backup.service.d
# (After saving vps-alert@.service and both 90-onfailure.conf files)
sudo systemctl daemon-reload

# Verify systemd sees OnFailure= on both units
systemctl show -p OnFailure app.service vps-backup.service

# Test the alert template safely without breaking app.service
sudo systemctl start vps-alert@app.service
sudo journalctl -t vps-alert -n 10 --no-pager
```
:::

:::success
The OnFailure property should contain the template unit expanded from %n. The manual test should write a vps-alert entry without disrupting the app. This proves the template runs, not that automatic failure triggering has been tested end to end.
:::

![Two service units connect to an amber alert bell along glowing green lines, with a magnifying glass in front of the lines.](2026-12-08-a6-isi-2-deteksi-kegagalan-v1.webp)

OnFailure alerts here are local records only: when the VPS or network is completely down, the journal cannot send a message externally.

## 4. Manage security updates and planned reboots {#s5}

Inspect the installed update configuration, then run a simulation. Ubuntu 24.04 can restart affected services through needrestart even with automatic reboot disabled.

### 4.1 Inspect updates and run a dry-run

:::command title="VPS: as sudo user (username)"
```
# Inspect auto-upgrade switches and active APT timers
cat /etc/apt/apt.conf.d/20auto-upgrades
systemctl list-timers apt-daily.timer apt-daily-upgrade.timer --no-pager

# Run a safe dry-run simulation and check the latest unattended-upgrades log
sudo unattended-upgrade -v --dry-run
sudo tail -n 25 /var/log/unattended-upgrades/unattended-upgrades.log
```
:::

:::success
Check that both APT switches are 1, both timers are scheduled, and the dry-run completes without errors. If the VPS image lacks packages or settings, complete setup using S1 before proceeding. A simulation does not install real patches.
:::

Logging rules, packages, provider images, and application needs vary, so inspect effective settings before relying on automation; this guide covers one VPS, and HTTPS and maintenance do not turn the A2 Python example into a production server.

### 4.2 Optional: exclude a service from automatic restart

:::command title="VPS configuration /etc/needrestart/conf.d/90-app-manual.conf, not a shell command"
```
# Optional: exclude app.service from automatic needrestart restarts (restart it during maintenance)
$nrconf{override_rc} = {
    qr(^app\.service$) => 0,
};
```
:::

:::success
Save this only if you will manage app.service restarts manually. Needrestart normally restarts affected services; excluding one can leave it using old libraries until maintenance. Review existing exclusion configuration before applying this example.
:::

### 4.3 Check whether a reboot is needed

:::command title="VPS: as sudo user (username)"
```
# Check whether Ubuntu requests a planned reboot and which packages triggered it
if [ -f /var/run/reboot-required ]; then
    cat /var/run/reboot-required
    cat /var/run/reboot-required.pkgs 2>/dev/null || true
else
    echo "No reboot required right now"
fi

# Confirm automatic reboot remains disabled unless you intentionally schedule one
grep -E 'Automatic-Reboot' /etc/apt/apt.conf.d/50unattended-upgrades
```
:::

:::success
If the reboot marker exists, confirm a recent backup and choose a maintenance window. Grep may show commented or overridden settings; do not treat it as sole proof of the effective Automatic-Reboot value. Reconnect after reboot and repeat service checks and the HTTPS GET.
:::

### 4.4 Optional note: Ubuntu Pro and Livepatch

**When to use this:** when you cannot reboot soon after a kernel fix and you already use Ubuntu Pro. **What changes:** some kernel fixes apply without an immediate reboot; if you skip it, you reboot as planned in 4.3.

Livepatch can patch high and critical kernel vulnerabilities without an immediate reboot. It requires Ubuntu Pro, snapd, and a supported kernel. Check compatibility and memory requirements in S12-S13. It does not permanently replace service restarts or planned reboots.

![A patch tile is guided toward a server slot beside a green shield, an amber reboot arrow, a calendar, and a clock.](2026-12-08-a6-isi-3-pembaruan-reboot-v1.webp)

## 5. Establish maintenance routines and complete A1-A6 {#s6}

A1-A6 establishes a general application foundation: access, services, secrets, HTTPS, backups, and maintenance. Measure progress by the checks you run against your own application.

### 5.1 Run the weekly checks

:::command title="VPS: as sudo user (username)"
```
# Quick weekly VPS health summary: failed units, alerts, backup timer, disk, RAM, reboot flag
systemctl --failed --no-pager
sudo journalctl -t vps-alert --since "7 days ago" --no-pager
systemctl status vps-backup.timer --no-pager | head -n 10
df -h -x tmpfs -x devtmpfs
free -h
ls -l /var/run/reboot-required 2>/dev/null || echo "No reboot required"
```
:::

:::success
Expect no unresolved failed units, a waiting timer, and adequate capacity. Review new alerts and the reboot marker. No alert entries does not prove every service or network path has remained healthy.
:::

### 5.2 A simple maintenance schedule

| When | Checks |
|---|---|
| Weekly | Failed units, alerts, backup timer, disk, memory, and an external HTTPS GET |
| Monthly | Update logs, journal and Caddy usage, plus an A5 restore test and cleanup |
| After configuration changes or reboot | Validate Caddy and check services, application responses, and the next backup |

## Final checklist {#s7}

:::checklist
- 0. Core services and timers are active with no unresolved failed units; `app.service` is active on `127.0.0.1:3000` and application responses are checked (A2)
- 1. Journal settings of `200M`, `1G` reserve, and `1month` retention are applied where appropriate
- 2. Trusted HTTPS and rotating access logs have been checked (A4); Caddy rotation uses `20MiB`, 5 archives, and `336h` after a planned restart
- 3. The alert template and both drop-ins are installed; the manual test appears in the journal
- 4. The update dry-run passes; restart and reboot responsibilities are understood
- 5. A1-A5 stay maintained: SSH access, sudo user `username`, and restricted firewall access (A1); secrets outside Git and secret drop-ins preserved (A3); recent off-site backups and periodic restore tests passing (A5)
- Entire checklist reviewed before continuing to A7
:::

## Apply it with your AI agent {#agent}

:::warn
Do not paste tokens, passwords, or keys into the agent chat.
:::

:::tabs
:::tab key="ready" label="Ready to use"

Nothing to fill in: copy the whole block below as the first message to your chosen agent. It uses default values (Guided mode, beginner, local journal alerts only (as in the article); the agent checks services with read-only commands). After pasting, give the agent the article text. Read every command before approving it. Want to set your own environment? Choose “Fill in yourself”.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hi! Please help me apply this article on my own server:
"Monitor VPS Apps and Manage Security Updates".
The article uses Ubuntu 24.04 LTS as its example. My setup may differ,
so help me adapt it, and be clear about what you changed.

MY ENVIRONMENT (ready-to-use values; nothing to fill in. "Check it
yourself" means: check with read-only commands, and ask me when in
doubt.)
- OS and version: check it yourself
- Sudo user: check it yourself
- Services to watch: app.service, caddy.service, vps-backup.timer
- Alert channel: local journal only (as in the article)
- Site domain in the Caddyfile: check the Caddyfile yourself, then ask me
- Server size (RAM and disk): check it yourself
- Maintenance window for reboots: ask me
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
- Never, unless I ask in writing after you explain the risk: reboot
  without my confirmation and a recent backup, put notification
  tokens in unit files, bind to 0.0.0.0, change or disable the
  firewall, use chmod 777, change SSH config, or run downloaded
  scripts (curl | sh).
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
- Create a folder before I save a file into it, exactly with the
  article's command; keep the A3 secret drop-ins untouched.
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
   main reference. Check my server with read-only commands (for example systemctl --failed, systemctl is-active app.service caddy.service, df -h) and compare with my environment above.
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

Stages, in the article's order. Stages 1 to 4 change the system, so
the confirmation rule applies at every step.
0. Check failed units, services, timers, disk, memory, and load.
1. Filter the journal as documented. Prepare the drop-in
   /etc/systemd/journald.conf.d/10-retention.conf with
   SystemMaxUse=200M, SystemKeepFree=1G, MaxRetentionSec=1month.
   Ask before restarting systemd-journald and removing archives
   through journalctl --rotate --vacuum-size=200M.
2. Add logging to /etc/caddy/Caddyfile while preserving A4.
   Use /var/log/caddy/access.log with roll_size 20MiB,
   roll_keep 5, and roll_keep_for 336h. Validate before restart.
   Ask before systemctl restart caddy; reload alone does not
   apply existing log-file option changes. Read logs, then test
   external HTTPS as documented, including A2 HEAD limitations.
3. Prepare /etc/systemd/system/vps-alert@.service and both
   90-onfailure.conf files in /etc/systemd/system/app.service.d/
   and /etc/systemd/system/vps-backup.service.d/; preserve A3.
   After approval, daemon-reload and test the exact template.
   Local records are not external alerts or a full failure test.
4. Inspect /etc/apt/apt.conf.d/20auto-upgrades and APT timers.
   Run unattended-upgrade -v --dry-run as documented.
   /etc/needrestart/conf.d/90-app-manual.conf is optional;
   do not apply it without my choice and a manual restart plan.
   Check /var/run/reboot-required and reboot configuration.
   Reboot only after approval and a recent backup; reconnect
   over SSH, then recheck services and the HTTPS GET.
   Ubuntu Pro and Livepatch remain optional notes.
5. Follow weekly, monthly, and post-change checks.
   Include A5 restore tests; do not declare production readiness
   just because the example commands have completed.

Optional items (2.5 multi-server monitoring, 4.2 needrestart exclusion,
4.4 Ubuntu Pro and Livepatch): explain them when relevant and apply one
only after I choose it.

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
| Sudo user | `ubuntu` | Yes, the agent checks |
| Services to watch | `app.service`, `caddy.service` | Yes, blank means the article list |
| Alert channel | local journal only | Yes, blank means local journal only |
| Site domain in the Caddyfile | `example.com` | Yes, the agent checks |
| Server size (RAM and disk) | 2 GB RAM / 40 GB disk | Yes, the agent checks |
| Maintenance window for reboots | Sunday 02:00 | Yes, the agent asks before any reboot |
| Snapshot or backup exists | yes / no / not sure | Yes, the agent still asks before changing anything |
| Provider web console access | yes / no / not sure | Yes |
| My experience | beginner / intermediate / advanced | Yes, blank means beginner |
| MODE | Strict / Guided / Fast | Yes, blank means Guided |

Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hi! Please help me apply this article on my own server:
"Monitor VPS Apps and Manage Security Updates".
The article uses Ubuntu 24.04 LTS as its example. My setup may differ,
so help me adapt it, and be clear about what you changed.

MY ENVIRONMENT (I replaced each [FILL: ...] with my own value; never
put passwords, tokens, or keys in these fields. A field left blank,
left as [FILL: ...], or answered "not sure" means: check it yourself
with read-only commands, and ask me when in doubt.)
- OS and version: [FILL: Ubuntu 24.04 / Debian 12 / not sure]
- Sudo user: [FILL: your sudo username, e.g. ubuntu]
- Services to watch: [FILL: unit names; blank = app.service, caddy.service, vps-backup.timer]
- Alert channel: [FILL: local journal only / other; blank = local journal only]
- Site domain in the Caddyfile: [FILL: e.g. example.com]
- Server size (RAM and disk): [FILL: e.g. 2 GB RAM, 40 GB disk; blank = check]
- Maintenance window for reboots: [FILL: e.g. Sunday 02:00; blank = ask me]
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
- Never, unless I ask in writing after you explain the risk: reboot
  without my confirmation and a recent backup, put notification
  tokens in unit files, bind to 0.0.0.0, change or disable the
  firewall, use chmod 777, change SSH config, or run downloaded
  scripts (curl | sh).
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
- Create a folder before I save a file into it, exactly with the
  article's command; keep the A3 secret drop-ins untouched.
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
   main reference. Check my server with read-only commands (for example systemctl --failed, systemctl is-active app.service caddy.service, df -h) and compare with my environment above.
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

Stages, in the article's order. Stages 1 to 4 change the system, so
the confirmation rule applies at every step.
0. Check failed units, services, timers, disk, memory, and load.
1. Filter the journal as documented. Prepare the drop-in
   /etc/systemd/journald.conf.d/10-retention.conf with
   SystemMaxUse=200M, SystemKeepFree=1G, MaxRetentionSec=1month.
   Ask before restarting systemd-journald and removing archives
   through journalctl --rotate --vacuum-size=200M.
2. Add logging to /etc/caddy/Caddyfile while preserving A4.
   Use /var/log/caddy/access.log with roll_size 20MiB,
   roll_keep 5, and roll_keep_for 336h. Validate before restart.
   Ask before systemctl restart caddy; reload alone does not
   apply existing log-file option changes. Read logs, then test
   external HTTPS as documented, including A2 HEAD limitations.
3. Prepare /etc/systemd/system/vps-alert@.service and both
   90-onfailure.conf files in /etc/systemd/system/app.service.d/
   and /etc/systemd/system/vps-backup.service.d/; preserve A3.
   After approval, daemon-reload and test the exact template.
   Local records are not external alerts or a full failure test.
4. Inspect /etc/apt/apt.conf.d/20auto-upgrades and APT timers.
   Run unattended-upgrade -v --dry-run as documented.
   /etc/needrestart/conf.d/90-app-manual.conf is optional;
   do not apply it without my choice and a manual restart plan.
   Check /var/run/reboot-required and reboot configuration.
   Reboot only after approval and a recent backup; reconnect
   over SSH, then recheck services and the HTTPS GET.
   Ubuntu Pro and Livepatch remain optional notes.
5. Follow weekly, monthly, and post-change checks.
   Include A5 restore tests; do not declare production readiness
   just because the example commands have completed.

Optional items (2.5 multi-server monitoring, 4.2 needrestart exclusion,
4.4 Ubuntu Pro and Livepatch): explain them when relevant and apply one
only after I choose it.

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

## Sources and review date {#s9}

| Source | Publication/update | Checked |
|---|---|---|
| S1: Ubuntu Server Documentation, Automatic updates, [S1](https://documentation.ubuntu.com/server/how-to/software/automatic-updates/) | Not stated on the page (copyright 2026) | 8 Dec 2026 |
| S2: Ubuntu Server Documentation, Package management, [S2](https://documentation.ubuntu.com/server/how-to/software/package-management/) | Not stated on the page (copyright 2026) | 8 Dec 2026 |
| S3: Ubuntu Changelogs (official), Package listing `unattended-upgrades` (`main`), [S3](https://changelogs.ubuntu.com/changelogs/pool/main/u/unattended-upgrades/) | 24.04 branch `unattended-upgrades_2.9.1+nmu4ubuntu1/` dated 12 Feb 2024 | 8 Dec 2026 |
| S4: Ubuntu Changelogs (official), Package listing `needrestart` (`main`), [S4](https://changelogs.ubuntu.com/changelogs/pool/main/n/needrestart/) | 24.04 branch `needrestart_3.6-7ubuntu4/` (4 Apr 2024) through `needrestart_3.6-7ubuntu4.6/` (17 Nov 2026) | 8 Dec 2026 |
| S5: systemd v255 Manpage, `systemctl(1)`, [S5](https://www.freedesktop.org/software/systemd/man/255/systemctl.html) | systemd 255 (Ubuntu 24.04 branch) | 8 Dec 2026 |
| S6: systemd v255 Manpage, `journalctl(1)`, [S6](https://www.freedesktop.org/software/systemd/man/255/journalctl.html) | systemd 255 (Ubuntu 24.04 branch) | 8 Dec 2026 |
| S7: systemd v255 Manpage, `journald.conf(5)`, [S7](https://www.freedesktop.org/software/systemd/man/255/journald.conf.html) | systemd 255 (Ubuntu 24.04 branch) | 8 Dec 2026 |
| S8: systemd v255 Manpage, `systemd.unit(5)`, [S8](https://www.freedesktop.org/software/systemd/man/255/systemd.unit.html) | systemd 255 (Ubuntu 24.04 branch) | 8 Dec 2026 |
| S9: Caddy Documentation, `log` (Caddyfile directive), [S9](https://caddyserver.com/docs/caddyfile/directives/log) | Not stated on the page | 8 Dec 2026 |
| S10: Caddy Documentation, Logging, [S10](https://caddyserver.com/docs/logging) | Not stated on the page | 8 Dec 2026 |
| S11: Linux man-pages, `df(1)`, `free(1)`, `uptime(1)`, [S11.1](https://man7.org/linux/man-pages/man1/df.1.html) · [S11.2](https://man7.org/linux/man-pages/man1/free.1.html) · [S11.3](https://man7.org/linux/man-pages/man1/uptime.1.html) | Not stated on the page | 8 Dec 2026 |
| S12: Canonical Livepatch Documentation, Overview, [S12](https://ubuntu.com/security/livepatch/docs) | Not stated on the page | 8 Dec 2026 |
| S13: Ubuntu Pro Client Documentation, How to manage Livepatch & Which services are for me?, [S13.1](https://documentation.ubuntu.com/pro-client/en/docs/howtoguides/enable_livepatch/) · [S13.2](https://documentation.ubuntu.com/pro-client/en/docs/explanations/which_services/) | Not stated on the page | 8 Dec 2026 |
| S14: RFC Editor, RFC 2606 & RFC 5737, [S14.1](https://www.rfc-editor.org/rfc/rfc2606) · [S14.2](https://www.rfc-editor.org/rfc/rfc5737) | RFC 2606: Jun 1999; RFC 5737: Jan 2010 | 8 Dec 2026 |
| S15: Ubuntu Manpages (Noble 24.04), `needrestart(1)` & `unattended-upgrade(8)`, [S15.1](https://manpages.ubuntu.com/manpages/noble/en/man1/needrestart.1.html) · [S15.2](https://manpages.ubuntu.com/manpages/noble/en/man8/unattended-upgrade.8.html) | Unknown | 8 Dec 2026: additional reference; unreadable, not evidence |

## Frequently asked questions {#s10}

:::faq
? Does a single beginner VPS need Grafana or a paid monitoring service?
No, on a single VPS you can start with built-in Ubuntu 24.04 tools: systemctl, journalctl, Caddy access logs, and df or free. This setup stays lightweight with no extra cost. Consider Uptime Kuma or Prometheus with Grafana later when you run multiple servers or need long-term metric dashboards.

? How do I stop systemd and Caddy access logs from filling up my VPS disk?
Cap systemd-journald using a drop-in under /etc/systemd/journald.conf.d/ with SystemMaxUse and SystemKeepFree, and clean old archives with journalctl --rotate --vacuum-size. For Caddy, configure roll_size, roll_keep, and roll_keep_for inside the log block, then restart the Caddy service because existing log file options require a full restart.

? Does unattended-upgrades on Ubuntu 24.04 automatically reboot the VPS after security updates?
No by default, because Unattended-Upgrade::Automatic-Reboot is set to false. However, starting with Ubuntu 24.04 LTS, needrestart automatically restarts affected services after shared libraries update. When a kernel update needs a full reboot, Ubuntu creates /var/run/reboot-required so you can schedule a clean reboot during low-traffic hours.

? Is Ubuntu Pro Livepatch required to keep a VPS secure?
No, built-in unattended-upgrades paired with planned reboots is already solid for most single-VPS setups. Livepatch is optional for patching high and critical kernel vulnerabilities without immediate reboots, but it requires an Ubuntu Pro subscription, snapd, and a supported kernel, may not fit very low-memory VPSes, and never replaces planned reboots permanently.
:::

This changes quickly; check official sources for your installed version.
