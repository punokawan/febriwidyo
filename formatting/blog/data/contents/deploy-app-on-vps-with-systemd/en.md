---
title: Deploy Your First App on a VPS with systemd
lead: Deploy your first web app on an Ubuntu 24.04 VPS with systemd: non-sudo service user, safe hardening, journalctl logs, version updates, and simple rollback.
heroAlt: An app package slides into a green server slot beside a small amber gear and a circular arrow.
ogAlt: A glowing green app package floats above a green server with an amber circular arrow beside it.
ctaTitle: Finished the deploy?
ctaText: Match your result against the 8-item final checklist before moving on to A3.
ctaBtn: Open the checklist
ctaHref: #s8
nextTitle: Continue to A3
nextText: Once the checks pass, continue to A3 to store secrets and API keys safely. Complete that before opening public access through a domain and HTTPS in A4.
nextBtn: Review the checklist
nextHref: #s8
---

:::quick
## Quick summary
1. Separate your sudo user `username` from the `app` service account in `/opt/app`.
2. Bind to `127.0.0.1:3000` until HTTPS arrives in A4.
3. Use a systemd unit with `Type=exec`, `Restart=on-failure`, and basic hardening.
4. Start now and enable at boot with `systemctl enable --now app.service`.
5. Check status and logs with `systemctl` and `journalctl`.
6. Keep separate releases and select one through `/opt/app/current`.
:::

:::prereq
## Before you start

- Completed: A1.
- SSH access as the sudo user username.
- Python 3.12 and systemd 255 on Ubuntu 24.04 LTS.
:::

With your Ubuntu 24.04 VPS secured through A1, you can run an app as a background service. You will use a small web app on `127.0.0.1:3000`, a non-sudo account, central logs, and a simple update and rollback flow.

## 0. Verify your A1 VPS setup and runtime {#s1}

Before you create a service, sign in as the sudo user `username` from A1. Ubuntu 24.04 LTS ships with systemd 255.4 and Python 3.12; check what your VPS actually has. This guide was written on 8 Dec 2026 on a fresh Ubuntu 24.04.4 LTS VPS (systemd 255.4, Python 3.12.3, default `ubuntu` sudo account); other distributions or versions and production use have not been tried.

### 0.1 Check your account and runtime

:::command title="VPS: as sudo user (username)"
```
whoami && systemctl --version | head -n 1 && python3 --version
grep PRETTY_NAME /etc/os-release
```
:::

:::success
Expect `username`, `systemd 255 (255.4-...)`, and `Python 3.12.x`. The last command should print `PRETTY_NAME="Ubuntu 24.04.4 LTS"` on Ubuntu 24.04.4 LTS (yours may show another 24.04.x). If you see `root`, sign out and reconnect as `username` using A1.
:::

## 1. Create a non-sudo service user and `/opt/app` folder {#s2}

Use a dedicated system account without sudo or an interactive shell. If A1 already created `app`, step 1.1 will report it; continue to check 1.2.

### 1.1 Create the service account

:::command title="VPS: as sudo user (username)"
```
sudo useradd --system --no-create-home --shell /usr/sbin/nologin app
```
:::

:::success
The command should finish without an error. If `app` already exists, inspect it in the next step before continuing.
:::

### 1.2 Inspect the account

:::command title="VPS: as sudo user (username)"
```
id app && getent passwd app
```
:::

:::success
Expect a system UID in the `100-999` range, no `sudo` group, and `/usr/sbin/nologin` at the end of the passwd entry. If these differ, resolve the existing account configuration before continuing.
:::

### 1.3 Create release and data folders

:::command title="VPS: as sudo user (username)"
```
sudo mkdir -p /opt/app/releases/v1 /opt/app/data
sudo chown root:app /opt/app /opt/app/releases /opt/app/releases/v1
sudo chmod 750 /opt/app /opt/app/releases /opt/app/releases/v1
sudo chown app:app /opt/app/data
sudo chmod 750 /opt/app/data
```
:::

:::success
Release code should belong to `root:app`; only `/opt/app/data` should belong to `app:app`. This lets the service read its code without owning it. If permissions fail, review ownership and directory traversal permissions. To inspect them, run `sudo ls -ld /opt/app /opt/app/releases/v1 /opt/app/data`: the release code should show `root app` and `/opt/app/data` should show `app app`. Without `sudo`, `ls` on the subfolders prints “Permission denied” because `/opt/app` is mode 750 (root:app); this is expected.
:::

![A large green key and a green app cube sit in separate glass compartments on a cream base.](2026-12-08-a2-isi-1-pemisahan-akun-v1.webp)

## 2. Place a small web app listening on `127.0.0.1:3000` {#s3}

This small Python 3 example needs no third-party packages. It is for learning, not a production server for heavy traffic: real applications need a production server behind an HTTPS reverse proxy. Binding to `127.0.0.1:3000` keeps it reachable from inside the VPS while you prepare for an HTTPS reverse proxy in A4. For Node.js, the same unit pattern can point `ExecStart=` to `/usr/bin/node /opt/app/current/server.js`, with `server.js` listening on the same local address. This variant was tested; see “Optional variants tested on the same VPS”.

### 2.1 Write release `v1`

:::command title="VPS: as sudo user (username)"
```
sudo tee /opt/app/releases/v1/server.py > /dev/null <<'EOF'
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = "127.0.0.1"
PORT = 3000
VERSION = "v1"

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        body = json.dumps({"status": "ok", "version": VERSION}).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == "__main__":
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"Listening on http://{HOST}:{PORT} ({VERSION})", flush=True)
    server.serve_forever()
EOF
sudo chown root:app /opt/app/releases/v1/server.py
sudo chmod 640 /opt/app/releases/v1/server.py
sudo ls -l /opt/app/releases/v1/server.py
```
:::

:::success
The file should have mode `640` and ownership `root:app`, and the service account should be able to read it. The `ls -l` line should start with `-rw-r-----` followed by owner `root` and group `app` (659 bytes here). If access fails, check both the file and its parent folders.
:::

### 2.2 Point current at `v1`

:::command title="VPS: as sudo user (username)"
```
sudo ln -sfn /opt/app/releases/v1 /opt/app/current
```
:::

:::success
The `/opt/app/current` link should resolve to `/opt/app/releases/v1`. Check it with `sudo readlink -f /opt/app/current` (use `sudo`: your normal user cannot read that folder). If it does not, inspect the link before starting the service.
:::

## 3. Write the systemd unit file with beginner-safe hardening {#s4}

A unit tells systemd how to start and supervise your process. `Type=exec` helps detect process setup failures. `Restart=on-failure` restarts it after a failure, with `RestartSec=5` between attempts; it does not restart a service you deliberately stop. The hardening options reduce what the process can access. See [`systemd.service(5)`](https://www.freedesktop.org/software/systemd/man/255/systemd.service.html) for `Type=` and `Restart=` and [`systemd.exec(5)`](https://www.freedesktop.org/software/systemd/man/255/systemd.exec.html) for the hardening options (S1 and S3, systemd 255, checked 8 Dec 2026).

### 3.1 Read the unit configuration

:::command title="VPS configuration /etc/systemd/system/app.service, not a shell command"
```
[Unit]
Description=My First Web App
After=network.target

[Service]
Type=exec
User=app
Group=app
WorkingDirectory=/opt/app/current
ExecStart=/usr/bin/python3 /opt/app/current/server.py
Restart=on-failure
RestartSec=5

# Basic hardening, safe for beginners
NoNewPrivileges=yes
PrivateTmp=yes
ProtectHome=yes
ProtectSystem=strict
# Remove the # below if the app must write files to /opt/app/data
# ReadWritePaths=/opt/app/data

[Install]
WantedBy=multi-user.target
```
:::

:::success
This is configuration content, not a shell command. Compare the runtime, account, and working directory with the files you created. Uncomment `ReadWritePaths=/opt/app/data` only if your app needs that writable folder.
:::

### 3.2 Save and validate the unit

:::command title="VPS: as sudo user (username)"
```
sudo tee /etc/systemd/system/app.service > /dev/null <<'EOF'
[Unit]
Description=My First Web App
After=network.target

[Service]
Type=exec
User=app
Group=app
WorkingDirectory=/opt/app/current
ExecStart=/usr/bin/python3 /opt/app/current/server.py
Restart=on-failure
RestartSec=5

NoNewPrivileges=yes
PrivateTmp=yes
ProtectHome=yes
ProtectSystem=strict
# ReadWritePaths=/opt/app/data

[Install]
WantedBy=multi-user.target
EOF
sudo systemd-analyze verify /etc/systemd/system/app.service
```
:::

:::success
Expect no error for `app.service` and exit code 0. `systemd-analyze verify` also checks other units on the system: on our VPS it printed one warning about an unrelated unit installed by the VPS provider (`tat_agent.service`, `PIDFile=` under `/var/run`). A warning that does not name `app.service` can be ignored. If validation fails, check directive spelling and the `/usr/bin/python3` path. The unit block in 3.1 includes explanatory comments; the shell block above writes the same configuration without them.
:::

![A green app cube sits under a glass dome, surrounded by cream filing cabinets with one green drawer open.](2026-12-08-a2-isi-2-hardening-sandbox-v1.webp)

## 4. Enable the service, check status, and read logs with `journalctl` {#s5}

After changing a unit, run `daemon-reload`. Then `enable --now` starts the service and enables it at boot. Check status, logs, and the HTTP response.

### 4.1 Reload, enable, and start

:::command title="VPS: as sudo user (username)"
```
sudo systemctl daemon-reload
sudo systemctl enable --now app.service
```
:::

:::success
On first enablement, expect a symlink message for `app.service` without an error. Confirm the actual running state next.
:::

### 4.2 Check service status

:::command title="VPS: as sudo user (username)"
```
sudo systemctl status app.service --no-pager
```
:::

:::success
Expect `enabled` on the Loaded line and `active (running)` with a `python3` PID. Because of `RestartSec=5`, when the main process was killed by force on our VPS, systemd started a new one in about 5 seconds. For `failed` or `activating (auto-restart)`, read the journal next.
:::

### 4.3 Read recent logs

:::command title="VPS: as sudo user (username)"
```
sudo journalctl -u app.service -n 30 --no-pager
```
:::

:::success
Expect the service startup and `Listening on http://127.0.0.1:3000 (v1)`. If startup fails, use the specific error in the journal to check paths, permissions, or a port conflict. To follow the log live, run `sudo journalctl -u app.service -f` and press `Ctrl+C` to exit.
:::

Beginner note: old journal lines from earlier attempts can appear in this output. Read the newest lines at the bottom.

## 5. Deploy a new version and perform a simple rollback {#s6}

Keep releases in separate folders instead of overwriting the live code. The `/opt/app/current` symlink selects the version to run. Restart the service after changing it, then check the response.

### 5.1 Prepare release `v2`

:::command title="VPS: as sudo user (username)"
```
sudo mkdir -p /opt/app/releases/v2
sudo cp /opt/app/releases/v1/server.py /opt/app/releases/v2/server.py
sudo sed -i 's/VERSION = "v1"/VERSION = "v2"/' /opt/app/releases/v2/server.py
sudo chown -R root:app /opt/app/releases/v2
sudo chmod 750 /opt/app/releases/v2
sudo chmod 640 /opt/app/releases/v2/server.py
sudo grep '^VERSION' /opt/app/releases/v2/server.py
```
:::

:::success
The `grep` line should print only `VERSION = "v2"`; `v1` should remain unchanged. The `^` in the pattern limits the match to the line that starts with `VERSION`; without it, three lines come out. Check the release before switching the link.
:::

### 5.2 Switch to `v2` and test

:::command title="VPS: as sudo user (username)"
```
sudo ln -sfn /opt/app/releases/v2 /opt/app/current
sudo systemctl restart app.service
sleep 1
curl -fsS http://127.0.0.1:3000
```
:::

:::success
Expect `{"status": "ok", "version": "v2"}`. The `sleep 1` matters: `systemctl restart` returns as soon as the process has started, before it opens port 3000. Running `curl` immediately after a restart once failed with `curl: (7) Failed to connect`, while the same command after `sleep 1` worked. If the request still fails, inspect service status and logs; the next step restores the earlier code.
:::

### 5.3 Roll back to `v1`

:::command title="VPS: as sudo user (username)"
```
sudo ln -sfn /opt/app/releases/v1 /opt/app/current
sudo systemctl restart app.service
sleep 1
curl -fsS http://127.0.0.1:3000
```
:::

:::success
Expect `{"status": "ok", "version": "v1"}` again, and `sudo systemctl is-active app.service` should answer `active`. Keep the `sleep 1` before `curl` here too. This restores application code only. Database schema changes need backups and a separate migration rollback plan, covered in A5.
:::

![Between two version blocks, an amber arrow-shaped lever points toward the bright green block.](2026-12-08-a2-isi-3-symlink-rollback-v1.webp)

## 6. How to verify your deployment {#s7}

Before A3, check the service, the `127.0.0.1:3000` listener, the HTTP response, and the hardening report below.

### 6.1 Check activation and the listening address

:::command title="VPS: as sudo user (username)"
```
systemctl is-active app.service && systemctl is-enabled app.service
sudo ss -tlnp | grep 3000
```
:::

:::success
Expect `active`, then `enabled`. The listener must show `127.0.0.1:3000` with `python3`, rather than `0.0.0.0:3000` or `*:3000`. In the right-hand column, `0.0.0.0:*` is the peer address (who may connect from), not the listen address; what matters is the listener `127.0.0.1:3000`. If it differs, review the bind address before proceeding.
:::

### 6.2 Check HTTP and sandboxing

:::command title="VPS: as sudo user (username)"
```
curl -i -fsS http://127.0.0.1:3000
systemd-analyze security app.service --no-pager | tail -n 5
```
:::

:::success
Expect `HTTP/1.0 200 OK`, a JSON body with `"status": "ok"`, and an `Overall exposure level for app.service:` summary. On our VPS this basic hardening scored `Overall exposure level for app.service: 8.3 EXPOSED`. That is expected for a unit that enables only four basic options; the report lists many more that this guide does not use. Read it as a list of further hardening ideas: a high score does not mean the server is compromised, and a low score would not make the application secure.
:::

## Final checklist {#s8}

:::checklist
- 0. A1 VPS verified: signed in as the sudo user (not root), systemd and Python versions checked
- 1. The `app` account has no `sudo` rights and uses `/usr/sbin/nologin`
- 2. Code is in `/opt/app/releases/v1`, owned by `root:app`, with `/opt/app/current` selecting the release
- 3. The unit passes validation and uses `Restart=on-failure` with basic hardening
- 4. Service enabled and started; status checks return `active` and `enabled`
- 5. You have checked the update to `v2` and rollback to `v1`
- 6. The listener is bound only to `127.0.0.1:3000` and HTTP responds successfully
- Entire checklist reviewed before continuing to A3
:::

## Optional variants {#var}

If the example app from steps 0 to 6 (a small Python `http.server`) is all you need, skip every variant. Each variant is a small change to the unit from steps 0 to 4, so pick by what your own app does:

- **Choose A** if your app must write files (uploads, SQLite, cache). `ProtectSystem=strict` makes the system read-only; A opens one writable folder, `/opt/app/data`, and leaves everything else locked. Without it, the write fails with `Read-only file system`.
- **Choose B** if your app is Python and needs pip libraries. B keeps those libraries in their own virtual environment instead of the system Python. Without it, libraries can clash with system packages or may not be installed for the service.
- **Choose C** if your app is Node.js. C changes `ExecStart=` to run `node`. Without it, the unit still starts Python and cannot run your Node.js app.

A can be combined with B or C. B and C are alternatives (Python or Node.js), so use only one of them.

### A. Let the app write to `/opt/app/data`

**When to use this:** when your app has to save files while it runs. **What changes:** one folder, `/opt/app/data`, becomes writable for the service; the rest of the system stays read-only.

With `ProtectSystem=strict`, the service can read the system but cannot write to it; `ReadWritePaths=` allow-lists extra paths ([`systemd.exec(5)`](https://www.freedesktop.org/software/systemd/man/255/systemd.exec.html), S3, checked 8 Dec 2026). On our VPS, an app writing to `/opt/app/data` while the `ReadWritePaths=` line stayed commented out failed with `OSError: [Errno 30] Read-only file system`. Open `/etc/systemd/system/app.service` as a sudo user, remove the leading `#` so the line reads as below, then reload and restart:

```
ReadWritePaths=/opt/app/data
```

:::command title="VPS: as sudo user (username)"
```
sudo systemctl daemon-reload
sudo systemctl restart app.service
sleep 1
curl -fsS http://127.0.0.1:3000
sudo ls -l /opt/app/data
```
:::

:::success
With the line enabled, the same write succeeded and the new file belonged to `app:app`. The folder `/opt/app/data` is the only extra writable path; the app still cannot write to `/opt/app/releases`.
:::

### B. Run a Python virtual environment

**When to use this:** when your app is Python and needs libraries installed with pip. **What changes:** the service runs Python from `/opt/app/venv` instead of the system Python, so its libraries stay separate.

What a virtual environment is: see the [`venv` documentation](https://docs.python.org/3/library/venv.html) (S19, last updated 8 Dec 2026, checked 8 Dec 2026).

:::command title="VPS: as sudo user (username)"
```
sudo apt update
sudo apt install -y python3.12-venv
sudo python3 -m venv /opt/app/venv
sudo chown -R root:app /opt/app/venv
sudo chmod -R g+rX /opt/app/venv
```
:::

Then change one line in the `[Service]` section of the unit (this is configuration, not a shell command) and run the same reload, restart, wait and test commands:

```
ExecStart=/opt/app/venv/bin/python /opt/app/current/server.py
```

:::command title="VPS: as sudo user (username)"
```
sudo systemctl daemon-reload
sudo systemctl restart app.service
sleep 1
curl -fsS http://127.0.0.1:3000
```
:::

:::success
Expect `{"status": "ok", "version": "v1"}` and `active` from `sudo systemctl is-active app.service`. The process runs as the `app` user from `/opt/app/venv/bin/python`. Run `sudo apt update` first: on a brand-new server, installing `python3.12-venv` without it once failed with a 404 because the package index was out of date. The `chown` and `chmod` lines let the `app` group read and run the environment, which `sudo` created as root.
:::

### C. Run a small Node.js app

**When to use this:** when your app is written in Node.js instead of Python. **What changes:** `ExecStart=` runs `node` with your `server.js` instead of Python.

:::command title="VPS: as sudo user (username)"
```
sudo apt install -y nodejs
```
:::

Ubuntu 24.04's own package archive installs Node.js `v18.19.1`. Node.js 18 reached upstream end-of-life on 30 Apr 2025 ([Node.js release schedule](https://github.com/nodejs/Release/blob/main/schedule.json), S18, checked 8 Dec 2026), so treat this as a learning setup and choose a supported Node.js version for real use; we did not try other versions. Then add the release, and change one line in the unit (configuration, not a shell command):

:::command title="VPS: as sudo user (username)"
```
sudo mkdir -p /opt/app/releases/n1
sudo tee /opt/app/releases/n1/server.js > /dev/null <<'EOF'
const http = require('http');
http.createServer((req, res) => {
  res.writeHead(200, {'Content-Type': 'application/json'});
  res.end(JSON.stringify({status: 'ok', version: 'node-v1'}));
}).listen(3000, '127.0.0.1');
EOF
sudo chown -R root:app /opt/app/releases/n1
sudo chmod 750 /opt/app/releases/n1
sudo chmod 640 /opt/app/releases/n1/server.js
sudo ln -sfn /opt/app/releases/n1 /opt/app/current
```
:::

```
ExecStart=/usr/bin/node /opt/app/current/server.js
```

:::command title="VPS: as sudo user (username)"
```
sudo systemctl daemon-reload
sudo systemctl restart app.service
sleep 1
curl -fsS http://127.0.0.1:3000
```
:::

:::success
Expect `{"status":"ok","version":"node-v1"}`. The process runs as the `app` user from `/usr/bin/node`. To return to the Python example, set `ExecStart=` back to `/usr/bin/python3 /opt/app/current/server.py` and point `/opt/app/current` at `/opt/app/releases/v1`.
:::

## Apply it with your AI agent {#agent}

:::warn
Do not paste tokens, passwords, or keys into the agent chat.
:::

:::tabs
:::tab key="ready" label="Ready to use"

Nothing to fill in: copy the whole block below as the first message to your chosen agent. It uses default values (Guided mode, the article’s sample app, port 3000, beginner), and the agent checks the rest with read-only commands. After pasting, give the agent the article text. Read every command before approving it. Want to set your own environment? Choose “Fill in yourself”.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hi! Please help me apply this article on my own server:
"Deploy Your First App on a VPS with systemd".
The article uses Ubuntu 24.04 LTS as its example. My setup may differ,
so help me adapt it, and be clear about what you changed.

MY ENVIRONMENT (ready-to-use values; nothing to fill in. "Check it
yourself" means: check with read-only commands, and ask me when in
doubt.)
- OS and version: check it yourself
- VPS provider: check it yourself
- Sudo user: check it yourself
- App type: the article's sample app
- App port: 3000, local only (127.0.0.1)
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
- Never, unless I ask in writing after you explain the risk: expose
  the app port to the internet, bind to 0.0.0.0, change or disable
  the firewall, run the service as root or the sudo user, use
  chmod 777, remove hardening lines, change SSH config, or run
  downloaded scripts (curl | sh).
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
   main reference. Check my server with read-only commands (for
   example cat /etc/os-release, systemctl --version, python3
   --version) and compare with my environment above.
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
   security; the hardening score is information, not proof.

Stages, in the article's order. Stages 1 to 5 change the system, so
the confirmation rule applies at every step.
0. Check username, systemd, and Python.
1. Create the non-sudo app service account and the /opt/app layout;
   check permissions on the code and on /opt/app/data.
2. Save /opt/app/releases/v1/server.py and point /opt/app/current
   to /opt/app/releases/v1. Keep the listener local-only on
   127.0.0.1:3000.
3. Write /etc/systemd/system/app.service (Type=exec,
   Restart=on-failure, and the article's hardening). Validate it.
4. Run daemon-reload and enable --now app.service. Check status and
   journalctl -u app.service -n 30 --no-pager.
5. Prepare /opt/app/releases/v2, switch the link, restart, wait
   1 second (sleep 1), and test the response. Roll back to v1 the
   same way. This rolls back code only.
6. Check is-active, is-enabled, the listener, local HTTP, and
   systemd-analyze security app.service --no-pager. Report the
   exposure score as it is.

Optional variants: suggest the ones relevant to my environment (the
app writes files, uses Python packages, or runs on Node.js), explain
when and why, and run one only after I agree.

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
| Sudo user | `ubuntu` | Yes, the agent checks |
| App type | Python / Node.js / Go / other | Yes, blank means the article’s sample app |
| App port | `3000` | Yes, blank means 3000 |
| Snapshot or backup | yes / no / not sure | Yes, the agent still asks before changing anything |
| Provider web console | yes / no / not sure | Yes |
| Experience | beginner / intermediate / advanced | Yes, blank means beginner |
| Mode | Strict / Guided / Fast | Yes, blank means Guided |

Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hi! Please help me apply this article on my own server:
"Deploy Your First App on a VPS with systemd".
The article uses Ubuntu 24.04 LTS as its example. My setup may differ,
so help me adapt it, and be clear about what you changed.

MY ENVIRONMENT (I replaced each [FILL: ...] with my own value; never
put passwords, tokens, or keys in these fields. A field left blank,
left as [FILL: ...], or answered "not sure" means: check it yourself
with read-only commands, and ask me when in doubt.)
- OS and version: [FILL: Ubuntu 24.04 / Debian 12 / not sure]
- VPS provider: [FILL: DigitalOcean / Hetzner / Biznet Gio / other / not sure]
- Sudo user: [FILL: your sudo username, e.g. ubuntu]
- App type: [FILL: Python / Node.js / Go / other; blank = the article's sample app]
- App port: [FILL: local port, e.g. 3000; blank = 3000], local only (127.0.0.1)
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
- Never, unless I ask in writing after you explain the risk: expose
  the app port to the internet, bind to 0.0.0.0, change or disable
  the firewall, run the service as root or the sudo user, use
  chmod 777, remove hardening lines, change SSH config, or run
  downloaded scripts (curl | sh).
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
   main reference. Check my server with read-only commands (for
   example cat /etc/os-release, systemctl --version, python3
   --version) and compare with my environment above.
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
   security; the hardening score is information, not proof.

Stages, in the article's order. Stages 1 to 5 change the system, so
the confirmation rule applies at every step.
0. Check username, systemd, and Python.
1. Create the non-sudo app service account and the /opt/app layout;
   check permissions on the code and on /opt/app/data.
2. Save /opt/app/releases/v1/server.py and point /opt/app/current
   to /opt/app/releases/v1. Keep the listener local-only on
   127.0.0.1:3000.
3. Write /etc/systemd/system/app.service (Type=exec,
   Restart=on-failure, and the article's hardening). Validate it.
4. Run daemon-reload and enable --now app.service. Check status and
   journalctl -u app.service -n 30 --no-pager.
5. Prepare /opt/app/releases/v2, switch the link, restart, wait
   1 second (sleep 1), and test the response. Roll back to v1 the
   same way. This rolls back code only.
6. Check is-active, is-enabled, the listener, local HTTP, and
   systemd-analyze security app.service --no-pager. Report the
   exposure score as it is.

Optional variants: suggest the ones relevant to my environment (the
app writes files, uses Python packages, or runs on Node.js), explain
when and why, and run one only after I agree.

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

## Sources and review date {#s10}

- [S1](https://www.freedesktop.org/software/systemd/man/255/systemd.service.html) freedesktop.org, `systemd.service(5)` (version 255, matching Ubuntu 24.04). Published/updated: systemd 255 release documentation (no page edit date stated). Checked: 8 Dec 2026.
- [S2](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html) freedesktop.org, `systemd.service(5)` (latest: systemd 262). Published/updated: Latest documentation (systemd 262; no date stated). Checked: 8 Dec 2026.
- [S3](https://www.freedesktop.org/software/systemd/man/255/systemd.exec.html) freedesktop.org, `systemd.exec(5)` (version 255). Published/updated: systemd 255 release documentation (no date stated). Checked: 8 Dec 2026.
- [S4](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html) freedesktop.org, `systemd.exec(5)` (latest: systemd 262). Published/updated: Latest documentation (systemd 262; no date stated). Checked: 8 Dec 2026.
- [S5](https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html) freedesktop.org, `systemd.unit(5)`. Published/updated: Latest documentation (systemd 262; no date stated). Checked: 8 Dec 2026.
- [S6](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html) freedesktop.org, `systemctl(1)`. Published/updated: Latest documentation (systemd 262; no date stated). Checked: 8 Dec 2026.
- [S7](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html) freedesktop.org, `journalctl(1)`. Published/updated: Latest documentation (systemd 262; no date stated). Checked: 8 Dec 2026.
- [S8](https://www.freedesktop.org/software/systemd/man/255/systemd-analyze.html) freedesktop.org, `systemd-analyze(1)` (version 255). Published/updated: systemd 255 release documentation (no date stated). Checked: 8 Dec 2026.
- [S9](https://discourse.ubuntu.com/t/ubuntu-24-04-lts-noble-numbat-release-notes/39890) Ubuntu Discourse (official Canonical), Ubuntu 24.04 LTS (Noble Numbat) Release Notes. Published/updated: 11 Apr 2024. Checked: 8 Dec 2026.
- [S11](https://documentation.ubuntu.com/server/how-to/security/user-management/) Ubuntu Server Documentation, User management. Published/updated: No edit date stated (copyright 2026). Checked: 8 Dec 2026.
- [S12](https://documentation.ubuntu.com/server/explanation/security/security_suggestions/) Ubuntu Server Documentation, Security suggestions. Published/updated: No edit date stated (copyright 2026). Checked: 8 Dec 2026.
- [S13](https://man7.org/linux/man-pages/man8/useradd.8.html) Linux man-pages (`man7.org`), `useradd(8)`. Published/updated: shadow-utils 4.19.0 (4 Aug 2026; HTML rendering 9 Sep 2026). Checked: 8 Dec 2026.
- [S14](https://man7.org/linux/man-pages/man8/ss.8.html) Linux man-pages (`man7.org`), `ss(8)`. Published/updated: no man-page date stated (HTML rendering 9 Sep 2026). Checked: 8 Dec 2026.
- [S15](https://docs.python.org/3/library/http.server.html) Python 3 Official Documentation, `http.server`. Published/updated: active Python 3 documentation (last updated 8 Dec 2026). Checked: 8 Dec 2026.
- [S16](https://nodejs.org/api/http.html) Node.js Official Documentation, `http` module. Published/updated: Active documentation (no edit date stated). Checked: 8 Dec 2026.
- [S18](https://github.com/nodejs/Release/blob/main/schedule.json) Node.js Release Working Group, release schedule (`schedule.json`, Node.js 18 end-of-life 2025-04-30). Published/updated: no page date stated. Checked: 8 Dec 2026.
- [S19](https://docs.python.org/3/library/venv.html) Python 3 Official Documentation, `venv`. Published/updated: active Python 3 documentation (last updated 8 Dec 2026). Checked: 8 Dec 2026.

## Frequently asked questions {#s11}

:::faq
? Why isn't running the app inside an SSH session, tmux, or screen enough?
A plain SSH session can lose its process when the connection drops. tmux or screen can preserve sessions, but do not replace service management across reboots. With systemd, you can configure startup, restarts on failure, process ownership, access restrictions, and central journalctl logs, making application operations easier to inspect.

? Do I still need a separate non-sudo service user if this VPS is just for a personal project?
Yes, separating accounts is still recommended even on a personal VPS. If a vulnerability appears in your application code or a third-party dependency, a process running as a non-sudo service user cannot directly modify system configuration or read your sudo user home directory, keeping any damage tightly contained.

? Why bind the application to `127.0.0.1:3000` instead of exposing it publicly right away?
Binding your app to 127.0.0.1 ensures it only accepts connections from inside the VPS itself rather than exposing unencrypted HTTP directly to the public internet. Keeping it local protects the port while you configure secrets in A3, before adding an HTTPS reverse proxy in A4 to serve public traffic.

? What if my app is written in Node.js or uses a Python virtual environment?
Yes. The same unit can run a Python virtual environment or Node.js as the non-sudo app user; Ubuntu 24.04's own package installs Node.js 18.19.1, which is past upstream end-of-life. Change ExecStart, add ReadWritePaths= if the app writes files, and retest. Other distributions and versions have not been tried.
:::

This changes quickly; check official sources for your installed version.
