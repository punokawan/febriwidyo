---
title: Back Up Your VPS App and Test the Restore
lead: Set up encrypted backups for your Ubuntu 24.04 VPS app using Restic and a systemd timer, keep off-site copies, and run an isolated restore test cleanly.
heroAlt: A glowing green arch links a server to a padlocked backup vault, and a curved arrow points from the vault to a test box in the foreground.
ogAlt: A cream server connects to a padlocked backup capsule, with a green arrow pointing from the capsule to a test cube.
ctaTitle: Restore test passed?
ctaText: Match your result against the final checklist before moving on to A6.
ctaBtn: Open the checklist
ctaHref: #s7
nextTitle: Continue to A6
nextText: Once backups and restore tests pass, continue to A6 to monitor the app, detect backup failures, and manage security updates.
nextBtn: Review the checklist
nextHref: #s7
---

:::quick
## Quick summary
1. Inventory code, units, drop-ins, secrets, Caddy configuration, and TLS data.
2. Encrypt backups containing secrets; keep all secrets out of Git.
3. Store the Restic password separately in an offline password manager.
4. Create snapshots and keep an off-site copy.
5. Configure a timer, retention, and integrity checks.
6. Restore into a mode-700 folder, compare with diff and sha256sum, and remove the test copy.
:::

:::prereq
## Before you start

- Completed: A1, A2, A3, and A4.
- Access as the sudo user username to application files and configuration.
- An offline password manager for the Restic password.
- A backup location outside the VPS; for SFTP, prepare SSH key access and verify the destination host.
:::

Your A2-A4 app, secrets, and HTTPS setup need recoverable backups. You will use Restic for encryption, systemd.timer for scheduling, off-site copies for VPS loss, and a temporary restore to verify the result.

## 0. Map critical files and backup security rules {#s1}

Decide what to back up, when, where, and how to recover it. Backups containing secrets must be encrypted. Secrets and repository passwords must stay out of Git. Keep the Restic unlock password separately in an offline password manager.

### 0.1 Inspect the A2-A4 paths

:::command title="VPS: as sudo user (username)"
```
# Inspect existing A2-A4 paths and permissions before building the backup list
sudo ls -ld /opt/app /etc/systemd/system/app.service /etc/app /etc/caddy/Caddyfile /var/lib/caddy/.local/share/caddy
sudo stat -c '%a %U:%G %n' /etc/app/app.env

# Optional: check whether A3 Option 2 (systemd-creds) files exist on this VPS
sudo ls -ld /etc/credstore.encrypted /var/lib/systemd/credential.secret 2>/dev/null || echo "A3 Option 2 not present"
```
:::

:::success
Expect paths matching your A3 option. With credentials only, `/etc/app/app.env` may not exist; interpret that against the selected setup. Pair encrypted credentials with the host key when using host-key encryption. For TPM2, keep original secret values offline because the original chip does not move with a backup.
:::

This example focuses on files and configuration; live databases need consistent dumps, and a snapshot taken while data changes is not automatically application-consistent.

## 1. Install Restic and initialize an encrypted repository {#s2}

Restic is available through Ubuntu 24.04 apt and encrypts data and metadata by default. Repository format v2 supports compression. A local repository is useful for practice; a separate location protects against losing the VPS disk and its backups together.

### 1.1 Install Restic

:::command title="VPS: as sudo user (username)"
```
# Install Restic from Ubuntu 24.04's official repository and verify its version
sudo apt update
sudo apt install --yes restic
restic version
```
:::

:::success
Expect `restic version` to show the installed version; Ubuntu 24.04 package records show the 0.16.4 series (S11). Resolve apt errors before proceeding.
:::

### 1.2 Generate and store the password offline

:::command title="VPS: as sudo user (username)"
```
# Create a root-only backup config directory and generate a random repository password
sudo install -d -m 700 -o root -g root /etc/backup
sudo sh -c 'umask 077 && openssl rand -base64 32 > /etc/backup/restic.pass'
sudo chmod 600 /etc/backup/restic.pass

# Print the password once so you can copy it into an offline password manager
sudo cat /etc/backup/restic.pass
```
:::

:::success
The configuration directory must be root-only and the password file mode 600. Copy the one-time output into an offline password manager in a private, unrecorded terminal. Never send the value to chat, Git, or logs. Clearing the screen does not erase scrollback or terminal recordings. Do not regenerate this file for an existing repository: replacing its password can cost you access.
:::

TPM2-bound credentials do not move simply by copying files, so protect master values and the repository password separately.

### 1.3 Write the repository configuration

:::command title="VPS configuration /etc/backup/restic.env, not a shell command"
```
# Recommended for production: off-site SFTP repository (requires passwordless SSH key)
# RESTIC_REPOSITORY=sftp:username@backup.example.com:/srv/restic-repo

# Local practice repository (switch to SFTP or sync off-site before production)
RESTIC_REPOSITORY=/var/backups/restic-repo
RESTIC_PASSWORD_FILE=/etc/backup/restic.pass
```
:::

:::success
Save as root-owned `/etc/backup/restic.env`. Keep one active RESTIC_REPOSITORY. For SFTP, configure SSH-key authentication for the root process running backups and verify the destination host. The Restic password remains separate from SSH authentication.
:::

### 1.4 Restrict permissions and initialize

:::command title="VPS: as sudo user (username)"
```
# Restrict permissions on restic.env, create the local repo directory, and initialize Restic
sudo chmod 600 /etc/backup/restic.env
sudo install -d -m 700 -o root -g root /var/backups/restic-repo
sudo bash -c 'set -a; source /etc/backup/restic.env; set +a; restic init'
```
:::

:::success
Expect a repository-created message. Confirm the offline password copy before continuing. This local repository does not protect against losing the VPS; switch to SFTP or maintain an off-site copy.
:::

### 1.5 Brief alternative: BorgBackup

**When to use this:** only if you already use Borg or control the software on the remote server; otherwise stay with Restic. This alternative does not change the guide’s steps.

BorgBackup also offers deduplication and client-side encryption. Select encryption at initialization; an SSH destination needs Borg support. Restic uses standard SFTP without an additional backup binary on the destination. See S12 and S14 for the alternative.

![File icons and an amber key follow glowing paths into a padlocked backup case, while the master key card sits in a separate safe.](2026-12-08-a5-isi-1-peta-enkripsi-v1.webp)

## 2. Run your first backup and send a copy off-site {#s3}

Review the path list coverage before relying on automation. An off-site copy does not replace a restore test.

### 2.1 Write the backup path list

:::command title="VPS configuration /etc/backup/paths.txt, not a shell command"
```
# Application files and systemd unit from A2
/opt/app
/etc/systemd/system/app.service

# Application secrets directory and service drop-ins from A3
/etc/app
/etc/systemd/system/app.service.d

# Uncomment both lines below only if you use A3 Option 2 (systemd-creds host key)
# /etc/credstore.encrypted
# /var/lib/systemd/credential.secret

# Caddy config and persistent ACME data from A4
/etc/caddy/Caddyfile
/var/lib/caddy/.local/share/caddy
```
:::

:::success
Save only paths that exist. Enable both credential paths if used; adjust `/etc/app` if your A3 option does not use it. The A3 drop-ins at `/etc/systemd/system/app.service.d/` are already listed so the service-to-secret connection can be restored. Comments and empty lines are ignored.
:::

### 2.2 Write the exclude list

:::command title="VPS configuration /etc/backup/excludes.txt, not a shell command"
```
# Skip rebuildable caches and temporary files
__pycache__
*.pyc
*.tmp
```
:::

:::success
This list skips caches and temporary files. Check that patterns do not exclude required data. For a live database, create a consistent dump before the snapshot rather than relying on raw files being written.
:::

### 2.3 Run the first snapshot

:::command title="VPS: as sudo user (username)"
```
# Run the first encrypted backup snapshot and verify what was recorded
sudo bash -c 'set -a; source /etc/backup/restic.env; set +a; restic backup --files-from /etc/backup/paths.txt --exclude-file /etc/backup/excludes.txt --tag vps-app'
sudo bash -c 'set -a; source /etc/backup/restic.env; set +a; restic snapshots'
sudo bash -c 'set -a; source /etc/backup/restic.env; set +a; restic ls latest | head -n 40'
```
:::

:::success
Expect a saved snapshot, the vps-app tag, and critical paths in its contents. The head filter shows only part of the listing; review full coverage when needed. Restic 0.16.4 does not show a Size column in snapshots. Resolve unreadable paths before scheduling.
:::

### 2.4 Send the encrypted repository off-site

:::command title="VPS: as sudo user (username)"
```
# Optional if using a local staging repo first: mirror the encrypted repo off-site over SSH
sudo rsync -aH --delete /var/backups/restic-repo/ username@backup.example.com:/srv/restic-repo/
```
:::

:::success
Use this only with a local repository and a prepared SSH destination. `--delete` removes destination files missing from the source: confirm the target is dedicated to this repository. Avoid copying during backup or pruning. After transfer, test reading and restoring the off-site copy; transfer success alone does not prove recovery. The service in step 3 does not automate rsync.
:::

A local backup alone does not protect against losing the VPS; SFTP needs working SSH access for the backup process, the rsync route stays manual here, and an off-site copy you have not tested should not be relied on.

## 3. Automate backups and retention with a systemd timer {#s4}

Pair a Type=oneshot service with a timer. ExecStart stops on failure, so a failed backup does not proceed to pruning.

### 3.1 Write the backup service

:::command title="VPS configuration /etc/systemd/system/vps-backup.service, not a shell command"
```
[Unit]
Description=Encrypted VPS app backup with Restic
Wants=network-online.target
After=network-online.target

[Service]
Type=oneshot
EnvironmentFile=/etc/backup/restic.env
ExecStart=/usr/bin/restic backup --files-from /etc/backup/paths.txt --exclude-file /etc/backup/excludes.txt --tag vps-app
ExecStart=/usr/bin/restic forget --keep-daily 7 --keep-weekly 4 --keep-monthly 6 --prune
ExecStart=/usr/bin/restic check --read-data-subset=10%
```
:::

:::success
Save the unit and confirm the `/usr/bin/restic` binary path. The policy keeps daily 7, weekly 4, and monthly 6 snapshots before pruning; retention depends on groups and existing snapshots, not a guaranteed total count. The 10% check reads a subset, not the entire repository.
:::

### 3.2 Write the timer schedule

:::command title="VPS configuration /etc/systemd/system/vps-backup.timer, not a shell command"
```
[Unit]
Description=Run VPS app backup daily

[Timer]
OnCalendar=*-*-* 03:00:00
RandomizedDelaySec=15m
Persistent=true

[Install]
WantedBy=timers.target
```
:::

:::success
The timer schedules 03:00 in the server time zone, with up to 15 minutes of random delay. Persistent catches up a missed schedule after downtime. Confirm the effective time in list-timers after enabling it.
:::

### 3.3 Enable and test one run

:::command title="VPS: as sudo user (username)"
```
# Reload systemd, enable the daily timer, and verify the next scheduled run
sudo systemctl daemon-reload
sudo systemctl enable --now vps-backup.timer
systemctl list-timers vps-backup.timer --no-pager

# Trigger one immediate backup run and inspect its journal logs
sudo systemctl start vps-backup.service
sudo journalctl -u vps-backup.service -n 40 --no-pager
```
:::

:::success
Expect a NEXT schedule and successful backup, prune, and check logs. Deactivated successfully or an inactive state after completion is normal for this oneshot service. Resolve errors before relying on the timer.
:::

![A round clock sits beside three green backup capsules, while an amber arrow shows an older copy lifting off the rack.](2026-12-08-a5-isi-2-timer-retensi-v1.webp)

## 4. Test the restore and verify integrity {#s5}

Restore into a temporary root-owned directory with mode 700 rather than over the live system. Restored files include plaintext secrets and private keys; verify them and remove them promptly afterward.

### 4.1 Run a full check and temporary restore

:::command title="VPS: as sudo user (username)"
```
# 1. Verify full repository integrity (reads and authenticates all pack data)
sudo bash -c 'set -a; source /etc/backup/restic.env; set +a; restic check --read-data'

# 2. Create a root-only isolated restore directory (mode 700) to protect restored secrets
sudo rm -rf /tmp/restore-test
sudo install -d -m 700 -o root -g root /tmp/restore-test

# 3. Restore the latest snapshot into the isolated directory (never over live / during a test)
sudo bash -c 'set -a; source /etc/backup/restic.env; set +a; restic restore latest --target /tmp/restore-test'
```
:::

:::success
Proceed with the restore only after the full check passes. Confirm `/tmp/restore-test` is dedicated to this exercise before its initial deletion. Expect no decryption errors and a protected target directory. If the check fails, stop and investigate rather than blindly continuing the following lines.
:::

### 4.2 Compare content, hashes, and permissions

:::command title="VPS: as sudo user (username)"
```
# Compare restored application files, Caddyfile, and systemd unit against live copies
sudo diff -rq --exclude='__pycache__' /opt/app /tmp/restore-test/opt/app
sudo diff -u /etc/caddy/Caddyfile /tmp/restore-test/etc/caddy/Caddyfile
sudo diff -u /etc/systemd/system/app.service /tmp/restore-test/etc/systemd/system/app.service

# Compare SHA-256 checksums and file permissions of the A3 secret file
sudo sha256sum /etc/app/app.env /tmp/restore-test/etc/app/app.env
sudo stat -c '%a %U:%G %n' /etc/app/app.env /tmp/restore-test/etc/app/app.env
```
:::

:::success
Expect no diff output, matching 64-character hashes, and mode 600 with the expected secret ownership. Compare against source files unchanged since the snapshot. Excluded caches or changes after backup may explain differences; investigate before concluding corruption. With credentials only, compare the credential paths actually used.
:::

### 4.3 Remove the test restore

:::command title="VPS: as sudo user (username)"
```
# Delete the temporary restored copy so plaintext secrets do not remain in /tmp
sudo rm -rf /tmp/restore-test
ls -la /tmp/restore-test || true
```
:::

:::success
Expect No such file or directory. Because `|| true` masks the exit status, inspect the message. Confirm the test directory is gone; ordinary deletion here is not a claim of forensic media erasure.
:::

![An arrow from a vault points to a file in a fenced test box, beside a magnifying glass with a check mark and a small waste bin.](2026-12-08-a5-isi-3-uji-restore-verifikasi-v1.webp)

## 5. Prepare disaster recovery and routine checks {#s6}

Keep a recovery sequence you can follow without the original VPS. Review snapshots, logs, capacity, and restore tests regularly and whenever the critical file list changes.

### 5.1 Disaster recovery sequence

{.where}
**Replacement VPS: as sudo user (username)**

1. Prepare Ubuntu 24.04, SSH, the app account, firewall, Caddy, and Restic using A1-A4.
2. Retrieve the password from your offline password manager and connect the off-site repository.
3. Restore into a root-only temporary folder, verify integrity, and put code, units, drop-ins, secrets, and configuration in place. Check ownership and permissions before starting services.
4. Recreate TPM2-bound credentials from offline master values when changing machines.
5. Reload systemd, start services, update DNS for example.com, and test the application GET and HTTPS trust using A4. Remove the temporary restored files afterward.

:::success
services work with the recovered configuration and secrets. Restoring a few files alone does not prove the entire application is recovered.
:::

### 5.2 Review backup health

:::command title="VPS: as sudo user (username)"
```
# Check timer schedule, recent backup logs, latest snapshots, and local disk usage
systemctl status vps-backup.timer --no-pager
sudo journalctl -u vps-backup.service -n 20 --no-pager
sudo bash -c 'set -a; source /etc/backup/restic.env; set +a; restic snapshots | tail -n 10'
df -h /var/backups
```
:::

:::success
Expect an active (waiting) timer, snapshots matching the schedule, clean logs, and enough capacity. With SFTP, also check destination capacity; local df does not measure remote space. Repeat restore testing periodically, for example monthly.
:::

## Final checklist {#s7}

:::checklist
- 0. Coverage includes code, units, A3 drop-ins, secrets, Caddy, and host-key pairs where used; secrets stay out of Git and backups containing secrets are encrypted
- 1. The repository password has mode `600` and a separate offline password-manager copy
- 2. An off-site copy of the encrypted repository exists
- 3. The backup service and timer are written, and one test run completed
- 4. The off-site copy has passed a restore test; full integrity, diff, hash, and restored permission checks have been reviewed; the `/tmp/restore-test` directory has been removed
- 5. The timer is enabled, logs are clean, retention is reviewed, and capacity is sufficient; the disaster-recovery sequence is prepared
- Entire checklist reviewed before continuing to A6
:::

## Apply it with your AI agent {#agent}

:::warn
Do not paste tokens, passwords, or keys into the agent chat.
:::

:::tabs
:::tab key="ready" label="Ready to use"

Nothing to fill in: copy the whole block below as the first message to your chosen agent. It uses default values (Guided mode, beginner, a local practice repository first, no database; the agent checks paths with read-only commands). After pasting, give the agent the article text. Read every command before approving it. Want to set your own environment? Choose “Fill in yourself”.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hi! Please help me apply this article on my own server:
"Back Up Your VPS App and Test the Restore".
The article uses Ubuntu 24.04 LTS as its example. My setup may differ,
so help me adapt it, and be clear about what you changed.

MY ENVIRONMENT (ready-to-use values; nothing to fill in. "Check it
yourself" means: check with read-only commands, and ask me when in
doubt.)
- OS and version: check it yourself
- Sudo user: check it yourself
- Backup destination: local practice repository first; ask me about off-site
- Off-site host (name only): none yet
- Database: none
- Extra data paths: only the article list
- Secret storage option from A3: check it yourself, then ask me
- Offline password manager ready: ask me before stage 1
- Backup time (server time zone): 03:00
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
- Never, unless I ask in writing after you explain the risk: restore
  over live files, run rsync --delete before I confirm the target
  is dedicated to this repository, delete anything except
  /tmp/restore-test, bind to 0.0.0.0, change or disable the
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
- I copy the repository password into my offline password manager
  myself, in my own terminal (stage 1); you never run cat on it or
  see it. If I use a database, tell me the article gives no dump
  commands for it; do not invent any.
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
   main reference. Check my server with read-only commands (for example sudo ls -ld /opt/app /etc/app /etc/caddy/Caddyfile, systemctl is-active app.service caddy.service) and compare with my environment above.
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
0. Inventory A2-A4 paths, encryption, and separate password storage.
1. Install Restic through apt as documented. I store the password
   from /etc/backup/restic.pass in an offline password manager.
   Do not read or print that password; I perform the private copy
   myself without the agent recording its output.
   Use /etc/backup/restic.env and RESTIC_PASSWORD_FILE.
   Do not regenerate an existing repository's password.
2. Write /etc/backup/paths.txt and /etc/backup/excludes.txt exactly
   as documented, including /etc/systemd/system/app.service.d.
   Run the snapshot and review coverage as documented.
   SFTP uses sftp:username@backup.example.com:/srv/restic-repo
   in restic.env; rsync uses the exact SSH target in the article.
   Confirm the target before rsync -aH --delete; do not mirror
   during backup or prune. The example does not schedule rsync;
   do not invent additional commands.
3. Write /etc/systemd/system/vps-backup.service and
   /etc/systemd/system/vps-backup.timer as documented.
   Preserve --keep-daily 7 --keep-weekly 4 --keep-monthly 6
   --prune and --read-data-subset=10% in their full article blocks.
   After approval, daemon-reload, enable --now vps-backup.timer,
   then start vps-backup.service and inspect its journal.
4. Ask before check --read-data, restoring, and deleting files.
   Confirm /tmp/restore-test is dedicated, root:root, and mode 700.
   Restore latest --target /tmp/restore-test, never over live files.
   Compare using diff, sha256sum, and stat as documented,
   then confirm deletion of /tmp/restore-test.
5. Explain disaster recovery; do not overwrite the live system
   as a test. Check the timer, logs, snapshots, and capacity.
   Remind me to repeat restores, including from the off-site copy.

Optional BorgBackup note (1.5): use Restic as in the article unless I
ask otherwise.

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
| Backup destination | local / SFTP / rsync / not sure | Yes, blank means local practice first |
| Off-site host (name only) | `backup.example.com` | Yes |
| Database | none / SQLite / PostgreSQL / MySQL / other | Yes, blank means none |
| Extra data paths | `/srv/uploads` | Yes |
| Secret storage option from A3 | 1 / 2 / both / not sure | Yes, the agent checks |
| Offline password manager ready | yes / no | No, stage 1 needs it |
| Backup time (server time zone) | `03:00` | Yes, blank means 03:00 |
| Snapshot or backup exists | yes / no / not sure | Yes, the agent still asks before changing anything |
| Provider web console access | yes / no / not sure | Yes |
| My experience | beginner / intermediate / advanced | Yes, blank means beginner |
| MODE | Strict / Guided / Fast | Yes, blank means Guided |

Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hi! Please help me apply this article on my own server:
"Back Up Your VPS App and Test the Restore".
The article uses Ubuntu 24.04 LTS as its example. My setup may differ,
so help me adapt it, and be clear about what you changed.

MY ENVIRONMENT (I replaced each [FILL: ...] with my own value; never
put passwords, tokens, or keys in these fields. A field left blank,
left as [FILL: ...], or answered "not sure" means: check it yourself
with read-only commands, and ask me when in doubt.)
- OS and version: [FILL: Ubuntu 24.04 / Debian 12 / not sure]
- Sudo user: [FILL: your sudo username, e.g. ubuntu]
- Backup destination: [FILL: local practice repository / SFTP off-site / rsync copy / not sure]
- Off-site host (name only): [FILL: e.g. backup.example.com; blank = none yet]
- Database: [FILL: none / SQLite / PostgreSQL / MySQL / other]
- Extra data paths: [FILL: paths besides the article list; blank = only the article list]
- Secret storage option from A3: [FILL: 1 / 2 / both / not sure]
- Offline password manager ready: [FILL: yes / no]
- Backup time (server time zone): [FILL: e.g. 03:00; blank = 03:00]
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
- Never, unless I ask in writing after you explain the risk: restore
  over live files, run rsync --delete before I confirm the target
  is dedicated to this repository, delete anything except
  /tmp/restore-test, bind to 0.0.0.0, change or disable the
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
- I copy the repository password into my offline password manager
  myself, in my own terminal (stage 1); you never run cat on it or
  see it. If I use a database, tell me the article gives no dump
  commands for it; do not invent any.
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
   main reference. Check my server with read-only commands (for example sudo ls -ld /opt/app /etc/app /etc/caddy/Caddyfile, systemctl is-active app.service caddy.service) and compare with my environment above.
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
0. Inventory A2-A4 paths, encryption, and separate password storage.
1. Install Restic through apt as documented. I store the password
   from /etc/backup/restic.pass in an offline password manager.
   Do not read or print that password; I perform the private copy
   myself without the agent recording its output.
   Use /etc/backup/restic.env and RESTIC_PASSWORD_FILE.
   Do not regenerate an existing repository's password.
2. Write /etc/backup/paths.txt and /etc/backup/excludes.txt exactly
   as documented, including /etc/systemd/system/app.service.d.
   Run the snapshot and review coverage as documented.
   SFTP uses sftp:username@backup.example.com:/srv/restic-repo
   in restic.env; rsync uses the exact SSH target in the article.
   Confirm the target before rsync -aH --delete; do not mirror
   during backup or prune. The example does not schedule rsync;
   do not invent additional commands.
3. Write /etc/systemd/system/vps-backup.service and
   /etc/systemd/system/vps-backup.timer as documented.
   Preserve --keep-daily 7 --keep-weekly 4 --keep-monthly 6
   --prune and --read-data-subset=10% in their full article blocks.
   After approval, daemon-reload, enable --now vps-backup.timer,
   then start vps-backup.service and inspect its journal.
4. Ask before check --read-data, restoring, and deleting files.
   Confirm /tmp/restore-test is dedicated, root:root, and mode 700.
   Restore latest --target /tmp/restore-test, never over live files.
   Compare using diff, sha256sum, and stat as documented,
   then confirm deletion of /tmp/restore-test.
5. Explain disaster recovery; do not overwrite the live system
   as a test. Check the timer, logs, snapshots, and capacity.
   Remind me to repeat restores, including from the off-site copy.

Optional BorgBackup note (1.5): use Restic as in the article unless I
ask otherwise.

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
| S1: Restic Documentation, Installation (Debian/Ubuntu), [S1](https://restic.readthedocs.io/en/stable/020_installation.html) | Not stated on the page | 8 Dec 2026 |
| S2: Restic Documentation, Introduction, [S2](https://restic.readthedocs.io/en/stable/010_introduction.html) | Not stated on the page | 8 Dec 2026 |
| S3: Restic Documentation, Preparing a new repository, [S3](https://restic.readthedocs.io/en/stable/030_preparing_a_new_repo.html) | Not stated on the page | 8 Dec 2026 |
| S4: Restic Documentation, Backing up, [S4](https://restic.readthedocs.io/en/stable/040_backup.html) | Not stated on the page | 8 Dec 2026 |
| S5: Restic Documentation, Working with repositories, [S5](https://restic.readthedocs.io/en/stable/045_working_with_repos.html) | Not stated on the page | 8 Dec 2026 |
| S6: Restic Documentation, Restoring from backup, [S6](https://restic.readthedocs.io/en/stable/050_restore.html) | Not stated on the page | 8 Dec 2026 |
| S7: Restic Documentation, Removing backup snapshots & References (Design), [S7.1](https://restic.readthedocs.io/en/stable/060_forget.html) · [S7.2](https://restic.readthedocs.io/en/stable/100_references.html) | Not stated on the page | 8 Dec 2026 |
| S8: Restic Documentation, Scripting (Environment variables), [S8](https://restic.readthedocs.io/en/stable/075_scripting.html) | Not stated on the page | 8 Dec 2026 |
| S9: systemd v255 Manpages, `systemd.timer(5)`, `systemd.time(7)`, `systemd.service(5)`, `systemd-creds(1)`, [S9.1](https://www.freedesktop.org/software/systemd/man/255/systemd.timer.html) · [S9.2](https://www.freedesktop.org/software/systemd/man/255/systemd.time.html) · [S9.3](https://www.freedesktop.org/software/systemd/man/255/systemd.service.html) · [S9.4](https://www.freedesktop.org/software/systemd/man/255/systemd-creds.html) | systemd 255 (Ubuntu 24.04 branch) | 8 Dec 2026 |
| S10: Ubuntu Server Documentation, Backups and version control & Back up using shell scripts, [S10.1](https://documentation.ubuntu.com/server/how-to/backups/) · [S10.2](https://documentation.ubuntu.com/server/how-to/backups/back-up-using-shell-scripts/) | Not stated on the page (copyright 2026) | 8 Dec 2026 |
| S11: Ubuntu Changelogs (official), Package listing `restic` (`universe`), [S11](https://changelogs.ubuntu.com/changelogs/pool/universe/r/restic/) | Latest 24.04 branch `restic_0.16.4-2ubuntu0.24.04.3/` dated 21 Jul 2025 | 8 Dec 2026 |
| S12: Ubuntu Changelogs (official), Package listing `borgbackup` (`universe`), [S12](https://changelogs.ubuntu.com/changelogs/pool/universe/b/borgbackup/) | 24.04 branch `borgbackup_1.2.7-2build3/` dated 1 Apr 2024 | 8 Dec 2026 |
| S13: Ubuntu Changelogs (official), Package listing `rsync` & `tar` (`main`), [S13.1](https://changelogs.ubuntu.com/changelogs/pool/main/r/rsync/) · [S13.2](https://changelogs.ubuntu.com/changelogs/pool/main/t/tar/) | `rsync_3.2.8-0ubuntu0.24.04.1/` (30 Nov 2026); `tar_1.35+dfsg-3ubuntu0.4/` (22 Jul 2026) | 8 Dec 2026 |
| S14: BorgBackup Official Documentation, Quick Start (v1.4.5), [S14](https://borgbackup.readthedocs.io/en/stable/quickstart.html) | Not stated on the page (documentation version `1.4.5`) | 8 Dec 2026 |
| S15: Linux man-pages, `sha256sum(1)` & `diff(1)`, [S15.1](https://man7.org/linux/man-pages/man1/sha256sum.1.html) · [S15.2](https://man7.org/linux/man-pages/man1/diff.1.html) | Not stated on the page | 8 Dec 2026 |
| S16: RFC Editor, RFC 2606 & RFC 5737, [S16.1](https://www.rfc-editor.org/rfc/rfc2606) · [S16.2](https://www.rfc-editor.org/rfc/rfc5737) | RFC 2606: Jun 1999; RFC 5737: Jan 2010 | 8 Dec 2026 |

## Frequently asked questions {#s10}

:::faq
? Why does this guide choose Restic over BorgBackup or plain tar scripts as the primary path?
Restic is available in the official Ubuntu 24.04 repository and encrypts every snapshot by default using AES-256 CTR with Poly1305-AES authentication. It also provides deduplication, compression, and off-site SFTP storage without installing extra backup software on the remote host. BorgBackup remains a solid alternative when you control the remote server software.

? Can I store secrets like app.env or the Restic backup password in Git so they stay backed up?
No, secrets such as app.env, TLS private keys, or your Restic repository password must never enter Git because commit history is hard to purge. Store application secrets inside an encrypted backup repository like Restic, and keep the repository unlock password separately in an offline password manager so recovery works without exposing keys.

? Why must I test restoring my VPS backup even when scheduled backup runs show no errors?
An untested backup can fail silently due to repository corruption, a wrong password, or critical files missing from the backup list. Running restic check with --read-data and restoring the latest snapshot into a locked temporary directory proves your files decrypt cleanly, match original checksums, and remain usable during a real VPS outage.

? If I use systemd-creds from A3, is backing up /etc/credstore.encrypted alone enough?
No. You must back up /etc/credstore.encrypted together with /var/lib/systemd/credential.secret inside an encrypted backup when using host-key encryption without TPM2. Without credential.secret, those encrypted files cannot be decrypted on a new VPS. If credentials are bound to a hardware TPM2 chip, also keep master values in an offline password manager.
:::

This changes quickly; check official sources for your installed version.
