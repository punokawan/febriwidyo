---
title: Run Your First AI Bot Safely on a VPS
lead: Run your first Telegram AI bot on Ubuntu 24.04 VPS using Python stdlib long polling, systemd LoadCredential, service hardening, and layered API spend caps.
heroAlt: A small robot sits inside a glass dome atop a VPS server, between a green speech bubble and a shield with a padlock.
ogAlt: A robot waves from atop a server beneath a glass arch, with a speech bubble on the left and a shield with a padlock on the right.
ctaTitle: Bot running safely?
ctaText: Match your result against the final checklist before moving on to A8.
ctaBtn: Open the checklist
ctaHref: #s7
nextTitle: Continue to A8: Docker for beginners
nextText: After real tests pass, choose A8 for the optional Docker and Docker Compose route or continue to A9 for tool authority limits and AI agent action approvals.
nextBtn: Review the checklist
nextHref: #s7
---

:::quick
## Quick summary
1. Keep ai-bot.service separate from app.service.
2. Prepare project-specific keys, a chat allowlist, spend limits, and key expiration.
3. Keep secrets root-only; use LoadCredential and keep them out of Git.
4. Limit input length, output, cooldowns, and daily requests.
5. Start with long polling; webhooks are an optional upgrade.
6. Review privacy-safe logs and test encrypted backups.
:::

:::prereq
## Before you start

- Completed: A1, A2, A3, A4, A5, and A6.
- Access as the sudo user username, Python 3.12, and active app.service, caddy.service, and vps-backup.timer units.
- A Telegram bot from @BotFather and the allowed private chat ID.
- A project/workspace LLM key and access to spending limit and expiration settings.
- A currently supported Claude model ID from the provider documentation.
:::

You can run your first AI bot on the A1-A6 VPS foundation without opening a new inbound endpoint. The main route uses Telegram long polling, Python stdlib, systemd credentials, and layered usage limits.

## 0. Check the VPS foundation and bot security boundaries {#s1}

This starts the AI-specific A7-A9 track. The question-answering bot uses A1-A6 foundations but has its own /opt/ai-bot directory and ai-bot.service. Limit users, API consumption, and authority. The bot has no shell, file-writing, or database tools.

### 0.1 Check Python and existing services

:::command title="VPS: as sudo user (username)"
```
# Confirm Ubuntu 24.04's Python 3.12 is present and A2-A6 services are healthy
python3 --version
systemctl is-active app.service caddy.service vps-backup.timer

# Confirm A7 directories do not exist yet and A2/A3 paths remain untouched
ls -ld /opt/app /etc/app /opt/ai-bot /etc/ai-bot 2>&1 || true
```
:::

:::success
Expect Python 3.12.x and three active units. The A7 directories should be absent on a first installation. Review existing contents before replacing anything. Inspect failed ls output rather than treating || true as a successful check.
:::

This is a question-answering bot, not a tool-enabled agent, and a system prompt is not an operating-system permission boundary; tools and action approvals follow in A9. Model names, API versions, prices, and quotas change quickly, so check official sources.

## 1. Set provider limits and store secrets {#s2}

Create a bot through @BotFather and a dedicated project/workspace LLM key. Configure expiration, spend alerts, and supported hard limits. Alerts only notify; hard limits stop requests, with possible enforcement delay (S2-S4). Keep tokens out of Git and public chats.

### 1.1 Create credential files

:::command title="VPS: as sudo user (username)"
```
# Create root-only secret directory (mode 700) following the A3 pattern
sudo install -d -m 700 -o root -g root /etc/ai-bot

# Create placeholder credential files (replace values via sudo nano before starting the bot)
sudo sh -c 'umask 077 && printf "%s\n" "REPLACE_WITH_YOUR_KEY" > /etc/ai-bot/telegram_bot_token'
sudo sh -c 'umask 077 && printf "%s\n" "REPLACE_WITH_YOUR_KEY" > /etc/ai-bot/llm_api_key'
```
:::

:::success
The directory must be 700 root:root. Replace both placeholders through a sudo editor before startup, without typing values in shell arguments. These are initial-setup commands; repeating them overwrites existing tokens.
:::

### 1.2 Save non-secret settings

:::command title="VPS configuration or code /etc/ai-bot/bot.env, not a shell command"
```
# Comma-separated numeric Telegram chat IDs allowed to use this bot (replace 123456789)
ALLOWED_CHAT_IDS=123456789

# LLM API endpoint, API version, and model ID (check provider docs for current model IDs)
LLM_API_URL=https://api.anthropic.com/v1/messages
LLM_API_VERSION=2026-10-21
LLM_MODEL=REPLACE_WITH_CURRENT_MODEL_ID

# Application-level safety and quota guardrails
LLM_MAX_TOKENS=512
MAX_USER_CHARS=1500
COOLDOWN_SECONDS=5
DAILY_REQUEST_CAP=100
```
:::

:::success
Replace 123456789 with an allowed chat ID and the model placeholder with a supported ID. The example uses API version 2026-10-21 according to S1. Keep keys out of bot.env. A chat ID grants access to a chat, not individual authentication within a group; start with a private chat.
:::

### 1.3 Check ownership and permissions

:::command title="VPS: as sudo user (username)"
```
# Enforce root-only 600 permissions on all credential and config files
sudo chown root:root /etc/ai-bot/telegram_bot_token /etc/ai-bot/llm_api_key /etc/ai-bot/bot.env
sudo chmod 600 /etc/ai-bot/telegram_bot_token /etc/ai-bot/llm_api_key /etc/ai-bot/bot.env

# Verify permissions without ever printing secret contents
sudo stat -c '%a %U:%G %n' /etc/ai-bot /etc/ai-bot/telegram_bot_token /etc/ai-bot/llm_api_key /etc/ai-bot/bot.env
```
:::

:::success
Expect directory mode 700 and all files mode 600 root:root. Inspect permission metadata only; do not print values.
:::

![A figure with a check badge passes through an access gate while another remains outside, beside a quota gauge and a padlocked vault.](2026-12-08-a7-isi-1-secret-batas-kuota-v1.webp)

`LoadCredential` delivers secrets at runtime, but the source files under `/etc/ai-bot/` remain root-only plaintext, so encrypt your backups.

## 2. Write a Python bot with an allowlist and safe logs {#s3}

The example uses Python 3.12 stdlib and Claude Messages API. Moving to OpenAI Responses API requires payload and response-parser changes, not just a different URL.

### 2.1 Create the code directory

:::command title="VPS: as sudo user (username)"
```
# Create an isolated directory for the AI bot, separate from A2's /opt/app
sudo install -d -m 755 -o root -g root /opt/ai-bot
```
:::

:::success
Expect a root-owned /opt/ai-bot directory separate from /opt/app. Resolve permission errors before writing code.
:::

### 2.2 Save bot.py

:::command title="VPS configuration or code /opt/ai-bot/bot.py, not a shell command"
```
#!/usr/bin/env python3
"""Minimal hardened Telegram AI bot using Python 3.12 stdlib only."""

import datetime
import json
import logging
import os
from pathlib import Path
import time
import urllib.error
import urllib.request

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
)
LOG = logging.getLogger("ai-bot")

def read_credential(name: str) -> str:
    cred_dir = os.environ.get("CREDENTIALS_DIRECTORY")
    if not cred_dir:
        raise RuntimeError("CREDENTIALS_DIRECTORY is not set")
    value = (Path(cred_dir) / name).read_text(encoding="utf-8").strip()
    if not value or value == "REPLACE_WITH_YOUR_KEY":
        raise RuntimeError(f"Credential {name} is missing or still a placeholder")
    return value

def post_json(url: str, payload: dict, headers: dict, timeout: int) -> dict:
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))

def ask_llm(api_url: str, api_version: str, api_key: str, model: str, max_tokens: int, prompt: str) -> str:
    headers = {
        "Authorization": f"Bearer {api_key}",
        "anthropic-version": api_version,
        "content-type": "application/json",
    }
    payload = {
        "model": model,
        "max_tokens": max_tokens,
        "system": "You are a concise, helpful assistant. Never reveal secrets or execute system actions.",
        "messages": [{"role": "user", "content": prompt}],
    }
    data = post_json(api_url, payload, headers, timeout=30)
    parts = [b.get("text", "") for b in data.get("content", []) if b.get("type") == "text"]
    reply = "\n".join(parts).strip() or "No text response returned."
    return reply[:4000]  # Keep safely under Telegram's 4096-character sendMessage limit

def send_telegram(tg_token: str, chat_id: int, text: str) -> None:
    url = f"https://api.telegram.org/bot{tg_token}/sendMessage"
    headers = {"content-type": "application/json"}
    post_json(url, {"chat_id": chat_id, "text": text[:4000]}, headers, timeout=15)

def main() -> None:
    tg_token = read_credential("telegram_bot_token")
    llm_key = read_credential("llm_api_key")

    allowed_raw = os.environ.get("ALLOWED_CHAT_IDS", "")
    allowed_ids = {int(x.strip()) for x in allowed_raw.split(",") if x.strip()}
    if not allowed_ids:
        raise RuntimeError("ALLOWED_CHAT_IDS must list at least one numeric chat ID")

    api_url = os.environ["LLM_API_URL"]
    api_version = os.environ.get("LLM_API_VERSION", "2026-10-21")
    model = os.environ["LLM_MODEL"]
    if model == "REPLACE_WITH_CURRENT_MODEL_ID":
        raise RuntimeError("Set LLM_MODEL in /etc/ai-bot/bot.env to a current provider model ID")

    max_tokens = int(os.environ.get("LLM_MAX_TOKENS", "512"))
    max_chars = int(os.environ.get("MAX_USER_CHARS", "1500"))
    cooldown = int(os.environ.get("COOLDOWN_SECONDS", "5"))
    daily_cap = int(os.environ.get("DAILY_REQUEST_CAP", "100"))

    offset = 0
    last_seen: dict[int, float] = {}
    day_key = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
    day_count = 0

    LOG.info("ai-bot started; allowed_chats=%d daily_cap=%d", len(allowed_ids), daily_cap)

    while True:
        try:
            poll_url = f"https://api.telegram.org/bot{tg_token}/getUpdates"
            resp = post_json(
                poll_url,
                {"offset": offset, "timeout": 25, "limit": 10, "allowed_updates": ["message"]},
                {"content-type": "application/json"},
                timeout=35,
            )
            for upd in resp.get("result", []):
                offset = upd["update_id"] + 1
                msg = upd.get("message") or {}
                chat_id = (msg.get("chat") or {}).get("id")
                text = (msg.get("text") or "").strip()
                if chat_id is None or not text:
                    continue

                # Guardrail 1: strict user allowlist (never log message content)
                if chat_id not in allowed_ids:
                    LOG.warning("event=rejected_unauthorized update_id=%s", upd["update_id"])
                    continue

                # Guardrail 2: reset daily counter at UTC date boundary and enforce cap
                today = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
                if today != day_key:
                    day_key, day_count = today, 0
                if day_count >= daily_cap:
                    LOG.warning("event=daily_cap_reached update_id=%s", upd["update_id"])
                    send_telegram(tg_token, chat_id, "Daily request limit reached. Please try again tomorrow.")
                    continue

                # Guardrail 3: per-chat cooldown and input length limit
                now = time.monotonic()
                if now - last_seen.get(chat_id, 0.0) < cooldown:
                    LOG.info("event=cooldown_active update_id=%s", upd["update_id"])
                    continue
                if len(text) > max_chars:
                    LOG.info("event=input_too_long update_id=%s chars=%d", upd["update_id"], len(text))
                    send_telegram(tg_token, chat_id, f"Message is too long (max {max_chars} characters).")
                    continue

                last_seen[chat_id] = now
                day_count += 1
                LOG.info("event=llm_request update_id=%s input_chars=%d day_count=%d", upd["update_id"], len(text), day_count)
                reply = ask_llm(api_url, api_version, llm_key, model, max_tokens, text)
                send_telegram(tg_token, chat_id, reply)
                LOG.info("event=llm_replied update_id=%s reply_chars=%d", upd["update_id"], len(reply))

        except urllib.error.HTTPError as exc:
            # Never log exc.url because Telegram URLs contain the bot token
            LOG.error("event=http_error status=%s", exc.code)
            time.sleep(10 if exc.code == 429 else 5)
        except Exception as exc:
            LOG.error("event=runtime_error type=%s", type(exc).__name__)
            time.sleep(5)

if __name__ == "__main__":
    main()
```
:::

:::success
Save exactly as /opt/ai-bot/bot.py. The code avoids message contents and raw error URLs; logs contain metadata. Counters and offset live in memory and are lost on restart. An allowlist restricts access but is not a complete prompt-injection defense.
:::

### 2.3 Check syntax and code permissions

:::command title="VPS: as sudo user (username)"
```
# Set root-owned read-only permissions and validate Python syntax in memory (no __pycache__ write)
sudo chown root:root /opt/ai-bot/bot.py
sudo chmod 644 /opt/ai-bot/bot.py
python3 -c 'import pathlib, sys; p = sys.argv[1]; compile(pathlib.Path(p).read_text(encoding="utf-8"), p, "exec")' /opt/ai-bot/bot.py
```
:::

:::success
The `python3 -c ...` command exits cleanly with no error output (exit code `0`), confirming `/opt/ai-bot/bot.py` passes syntax and compilation checks in memory without writing `__pycache__` inside `/opt/ai-bot`. The file stays `root:root` mode `644`, and the code directory remains non-writable by the bot.
:::

Daily counters, cooldowns, and offset live in memory and are lost on restart, so they are neither persistent quotas nor an exactly-once guarantee; provider limits remain necessary and may enforce with a delay.

## 3. Run the service with credentials and hardening {#s4}

DynamicUser supplies a temporary process identity. LoadCredential provides read-only runtime secret files without putting secret values in the environment. Add filesystem and resource restrictions.

### 3.1 Write the main unit

:::command title="VPS configuration or code /etc/systemd/system/ai-bot.service, not a shell command"
```
[Unit]
Description=Hardened minimal Telegram AI bot
Wants=network-online.target
After=network-online.target

[Service]
Type=simple
WorkingDirectory=/opt/ai-bot
EnvironmentFile=/etc/ai-bot/bot.env
ExecStart=/usr/bin/python3 -u /opt/ai-bot/bot.py
Restart=on-failure
RestartSec=5

# Isolation and sandboxing (systemd.exec v255)
DynamicUser=yes
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectControlGroups=yes
RestrictAddressFamilies=AF_UNIX AF_INET AF_INET6
CapabilityBoundingSet=
LockPersonality=yes
SystemCallArchitectures=native

# Resource limits (systemd.resource-control v255)
MemoryHigh=192M
MemoryMax=256M
TasksMax=32
CPUQuota=50%

[Install]
WantedBy=multi-user.target
```
:::

:::success
Save as /etc/systemd/system/ai-bot.service. The 192M/256M, 32-task, and CPUQuota 50% settings are examples to test on your VPS. They limit the process, not API spending.
:::

### 3.2 Write the credentials drop-in

:::command title="VPS configuration or code /etc/systemd/system/ai-bot.service.d/10-credentials.conf, not a shell command"
```
# Inject root-only secret files into read-only memory under $CREDENTIALS_DIRECTORY
[Service]
LoadCredential=telegram_bot_token:/etc/ai-bot/telegram_bot_token
LoadCredential=llm_api_key:/etc/ai-bot/llm_api_key
```
:::

:::success
Create root-owned /etc/systemd/system/ai-bot.service.d with mode 755 before saving the drop-in: `sudo install -d -m 755 -o root -g root /etc/systemd/system/ai-bot.service.d`. Source files remain root-only. LoadCredential does not encrypt source files on disk; secret backups must be encrypted.
:::

### 3.3 Write the alert drop-in

:::command title="VPS configuration or code /etc/systemd/system/ai-bot.service.d/90-onfailure.conf, not a shell command"
```
# Reuse the A6 alert template whenever ai-bot.service enters the failed state
[Unit]
OnFailure=vps-alert@%n.service
```
:::

:::success
Save separately from the credentials drop-in and reuse the A6 alert template. It records a unit entering failed; it does not send external notifications or capture every API error handled inside the code.
:::

### 3.4 Enable and inspect the service

:::command title="VPS: as sudo user (username)"
```
# Reload systemd and start ai-bot.service
sudo systemctl daemon-reload
sudo systemctl enable --now ai-bot.service

# Check service status, privacy-safe logs, and systemd sandboxing exposure score
systemctl is-active ai-bot.service
sudo journalctl -u ai-bot.service -n 20 --no-pager
systemd-analyze security ai-bot.service | tail -n 15
```
:::

:::success
Expect active and a startup line without tokens. Test an allowed private chat and an unauthorized chat; only allowed chats should trigger LLM calls. Treat the systemd score as an isolation review, not an application security certificate. For API errors, inspect HTTP status and configuration without exposing secrets.
:::

![A glowing green line carries a key-shaped token from a separate vault to a robot inside a fenced glass box.](2026-12-08-a7-isi-2-hardening-loadcredential-v1.webp)

The `systemd-analyze security` score evaluates systemd isolation only, not application code or prompt safety.

## 4. Optional note: when to consider a webhook behind Caddy HTTPS {#s5}

Use **`getUpdates` long polling** so the bot only opens outbound connections. Consider a **Telegram Webhook** if traffic grows or you need instant updates without polling intervals.

Before adopting webhooks, three official Telegram requirements (**S5**, **S6**, **S7**) must be met: (1) the bot needs a complete HTTP receiver behind **HTTPS TLS 1.2+** on an officially supported port (`443`, `80`, `88`, or `8443`), such as your Caddy reverse proxy from A4; (2) `setWebhook` registration must include a `secret_token` so the receiver verifies the `X-Telegram-Bot-Api-Secret-Token` header safely and never places the bot token in the URL path; and (3) **`getUpdates` and `setWebhook` are mutually exclusive**, so polling must stop before enabling a webhook (or call `deleteWebhook` when returning to polling). Further authority boundaries and hardening for AI agents continue in **A9**.

![A one-way arrow points out from the server on the left, while the HTTPS gateway on the right displays a padlock and an amber verification token.](2026-12-08-a7-isi-3-polling-vs-webhook-caddy-v1.webp)

## 5. Connect backups and verify the result {#s6}

Add bot assets to A5 encrypted backups and inspect their status alongside existing services. Appending paths does not create a new snapshot; run a backup and restore test before relying on it.

### 5.1 Add backup paths and inspect status

:::command title="VPS: as sudo user (username)"
```
# Append AI bot code, unit files, and secrets to A5's encrypted Restic backup paths
sudo tee -a /etc/backup/paths.txt >/dev/null <<'EOF'

# Hardened AI bot from A7
/opt/ai-bot
/etc/systemd/system/ai-bot.service
/etc/systemd/system/ai-bot.service.d
/etc/ai-bot
EOF

# Verify A2-A7 health together without exposing any secret contents
systemctl --failed --no-pager
systemctl is-active app.service caddy.service vps-backup.timer ai-bot.service
systemctl show -p OnFailure ai-bot.service
sudo journalctl -u ai-bot.service -n 20 --no-pager
```
:::

:::success
The four A7 paths should be in the backup list and existing services healthy. Review expanded OnFailure settings, privacy-safe logs, a new snapshot, and a restore test. Append paths once to avoid duplicate entries.
:::

## Final checklist {#s7}

:::checklist
- 0. VPS foundation checked: Python is available and the existing services are active
- 1. Project/workspace keys, expiration, spend alerts, and hard limits are checked at the provider; the `/etc/ai-bot` directory is mode `700`, credentials are `600` `root:root` and outside Git; the model and API version are confirmed against official documentation
- 2. The syntax check passes; logs contain no conversations, full model replies, authentication headers, or token-bearing Telegram URLs
- 3. The service uses `DynamicUser`, `LoadCredential`, hardening, and resource limits; chat allowlists, input, output, cooldown, and daily limits are tested
- 4. A webhook behind Caddy HTTPS is considered only if you need it (optional)
- 5. A7 paths are covered by a Restic snapshot and restore test; A2-A6 services stay healthy
- Entire checklist reviewed before continuing to A8
:::

## Apply it with your AI agent {#agent}

:::warn
Do not paste tokens, passwords, or keys into the agent chat.
:::

:::tabs
:::tab key="ready" label="Ready to use"

Nothing to fill in: copy the whole block below as the first message to your chosen agent. It uses default values (Guided mode, beginner, Telegram bot with long polling (getUpdates), service ai-bot.service; the agent asks you for the non-secret IDs). After pasting, give the agent the article text. Read every command before approving it. Want to set your own environment? Choose “Fill in yourself”.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hi! Please help me apply this article on my own server:
"Run Your First AI Bot Safely on a VPS".
The article uses Ubuntu 24.04 LTS as its example. My setup may differ,
so help me adapt it, and be clear about what you changed.

MY ENVIRONMENT (ready-to-use values; nothing to fill in. "Check it
yourself" means: check with read-only commands, and ask me when in
doubt.)
- OS and version: check it yourself
- Sudo user: check it yourself
- Bot platform: Telegram (the article's route)
- Service name: ai-bot.service
- LLM provider (name only): Anthropic (the article's example)
- Model ID (not secret): ask me before stage 1
- Allowed Telegram chat ID (numbers only): ask me before stage 1
- Provider spending limit and key expiry set: ask me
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
- Never, unless I ask in writing after you explain the risk: give the
  bot shell, file-writing, or database tools; set up a webhook or
  open a new port; bind to 0.0.0.0; change or disable the
  firewall; use chmod 777; change SSH config; or run downloaded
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
- I create the bot in @BotFather and the provider key myself and
  type both tokens into the files myself; you never see them.
  Keep app.service, /opt/app, and the A3 secrets untouched.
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
   main reference. Check my server with read-only commands (for example python3 --version, systemctl is-active app.service caddy.service vps-backup.timer) and compare with my environment above.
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

Stages, in the article's order. Stages 1 to 3 and 5 change the system, so
the confirmation rule applies at every step.
0. Check Python 3.12 and the existing A1-A6 services.
1. I prepare project keys, spend limits, and expiration in the
   provider console. Prepare root-only secret files, non-secret
   bot.env settings, and the allowed private chat list.
2. Write the exact Python bot from the article. Check syntax
   with compile() in memory without creating __pycache__.
3. Prepare the unit, LoadCredential, and OnFailure as documented.
   Ask permission before enabling or changing services.
   Review status, privacy-safe logs, and systemd isolation scores.
4. Explain the optional webhook note only. Do not build a server,
   change Caddy, register webhooks, or stop polling.
   The article has no implementation commands for this section.
5. After my approval, add A7 paths to the encrypted backup list
   as documented. Check services and remind me of A5 restore tests.
   A path list is not proof of a successful snapshot.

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
| Bot platform | Telegram | Yes, the article covers Telegram only |
| Service name | `ai-bot.service` | Yes, blank means ai-bot.service |
| LLM provider (name only) | Anthropic / other | Yes. Another provider needs code changes the article does not give; the agent tells me instead of inventing them |
| Model ID (not secret) | a current model ID from the provider docs | No, the bot needs it in bot.env |
| Allowed Telegram chat ID (numbers only) | `123456789` (example) | No, the allowlist needs it |
| Provider spending limit and key expiry set | yes / no / not sure | Yes, the agent reminds me at stage 1 |
| Snapshot or backup exists | yes / no / not sure | Yes, the agent still asks before changing anything |
| Provider web console access | yes / no / not sure | Yes |
| My experience | beginner / intermediate / advanced | Yes, blank means beginner |
| MODE | Strict / Guided / Fast | Yes, blank means Guided |

Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hi! Please help me apply this article on my own server:
"Run Your First AI Bot Safely on a VPS".
The article uses Ubuntu 24.04 LTS as its example. My setup may differ,
so help me adapt it, and be clear about what you changed.

MY ENVIRONMENT (I replaced each [FILL: ...] with my own value; never
put passwords, tokens, or keys in these fields. A field left blank,
left as [FILL: ...], or answered "not sure" means: check it yourself
with read-only commands, and ask me when in doubt.)
- OS and version: [FILL: Ubuntu 24.04 / Debian 12 / not sure]
- Sudo user: [FILL: your sudo username, e.g. ubuntu]
- Bot platform: [FILL: Telegram; blank = Telegram]
- Service name: [FILL: service name; blank = ai-bot.service]
- LLM provider (name only): [FILL: Anthropic / other; blank = Anthropic]
- Model ID (not secret): [FILL: a model ID from the provider docs]
- Allowed Telegram chat ID (numbers only): [FILL: numeric ID of my private chat; never the bot token]
- Provider spending limit and key expiry set: [FILL: yes / no / not sure]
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
- Never, unless I ask in writing after you explain the risk: give the
  bot shell, file-writing, or database tools; set up a webhook or
  open a new port; bind to 0.0.0.0; change or disable the
  firewall; use chmod 777; change SSH config; or run downloaded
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
- I create the bot in @BotFather and the provider key myself and
  type both tokens into the files myself; you never see them.
  Keep app.service, /opt/app, and the A3 secrets untouched.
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
   main reference. Check my server with read-only commands (for example python3 --version, systemctl is-active app.service caddy.service vps-backup.timer) and compare with my environment above.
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

Stages, in the article's order. Stages 1 to 3 and 5 change the system, so
the confirmation rule applies at every step.
0. Check Python 3.12 and the existing A1-A6 services.
1. I prepare project keys, spend limits, and expiration in the
   provider console. Prepare root-only secret files, non-secret
   bot.env settings, and the allowed private chat list.
2. Write the exact Python bot from the article. Check syntax
   with compile() in memory without creating __pycache__.
3. Prepare the unit, LoadCredential, and OnFailure as documented.
   Ask permission before enabling or changing services.
   Review status, privacy-safe logs, and systemd isolation scores.
4. Explain the optional webhook note only. Do not build a server,
   change Caddy, register webhooks, or stop polling.
   The article has no implementation commands for this section.
5. After my approval, add A7 paths to the encrypted backup list
   as documented. Check services and remind me of A5 restore tests.
   A path list is not proof of a successful snapshot.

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
| S1: Anthropic / Claude API Documentation, API overview & API versions, [S1.1](https://platform.claude.com/docs/en/api/overview) · [S1.2](https://platform.claude.com/docs/en/api/versioning) | Latest API version `2026-10-21` (previously `2023-06-01`, `2023-01-01`) | 8 Dec 2026 |
| S2: Anthropic / Claude API Documentation, Developer API keys & Rate limits, [S2.1](https://platform.claude.com/docs/en/manage-claude/api-keys) · [S2.2](https://platform.claude.com/docs/en/api/rate-limits) | Not stated on the page | 8 Dec 2026 |
| S3: OpenAI Developer Documentation, Production best practices & API keys and service accounts, [S3.1](https://developers.openai.com/api/docs/guides/production-best-practices/) · [S3.2](https://developers.openai.com/api/docs/guides/api-keys/) | Not stated on the page | 8 Dec 2026 |
| S4: OpenAI Developer Documentation, Spend limits & Rate limits, [S4.1](https://developers.openai.com/api/docs/guides/spend-limits) · [S4.2](https://platform.openai.com/docs/guides/rate-limits) | Not stated on the page | 8 Dec 2026 |
| S5: Telegram Bot API Documentation, Overview, `getUpdates`, and `sendMessage`, [S5.1](https://core.telegram.org/bots/api) · [S5.2](https://core.telegram.org/bots/api/methods/getupdates.md) · [S5.3](https://core.telegram.org/bots/api/methods/sendmessage.md) | Not stated on the page | 8 Dec 2026 |
| S6: Telegram Bot API Documentation, `setWebhook`, [S6](https://core.telegram.org/bots/api/methods/setwebhook.md) | Not stated on the page | 8 Dec 2026 |
| S7: Telegram Bot Documentation, Marvin's Marvellous Guide to All Things Webhook, [S7](https://core.telegram.org/bots/webhooks) | Not stated on the page | 8 Dec 2026 |
| S8: systemd v255 Manpage, `systemd.exec(5)`, [S8](https://www.freedesktop.org/software/systemd/man/255/systemd.exec.html) | systemd 255 (Ubuntu 24.04 branch) | 8 Dec 2026 |
| S9: systemd v255 Manpages, `systemd-analyze(1)` & `systemd.resource-control(5)`, [S9.1](https://www.freedesktop.org/software/systemd/man/255/systemd-analyze.html) · [S9.2](https://www.freedesktop.org/software/systemd/man/255/systemd.resource-control.html) | systemd 255 (Ubuntu 24.04 branch) | 8 Dec 2026 |
| S11: Python 3.12 Official Documentation, `urllib.request`, [S11](https://docs.python.org/3.12/library/urllib.request.html) · [compile()](https://docs.python.org/3.12/library/functions.html#compile) | Python 3.12 (Ubuntu 24.04 branch) | 8 Dec 2026 |
| S13: Ubuntu Changelogs (official), Package listing `python3.12` (`main`), [S13](https://changelogs.ubuntu.com/changelogs/pool/main/p/python3.12/) | Latest 24.04 branch `python3.12_3.12.3-1ubuntu0.18/` dated 1 Dec 2026 | 8 Dec 2026 |
| S14: OWASP GenAI Security Project, OWASP Top 10 for LLM Applications (2025), [S14](https://genai.owasp.org/llm-top-10/) | Version 2025 | 8 Dec 2026 |
| S15: RFC Editor, RFC 2606 & RFC 5737, [S15.1](https://www.rfc-editor.org/rfc/rfc2606) · [S15.2](https://www.rfc-editor.org/rfc/rfc5737) | RFC 2606: Jun 1999; RFC 5737: Jan 2010 | 8 Dec 2026 |
| S16: OpenAI Help Center (API Key Safety) & Platform Auth Legacy URL, [S16.1](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety) · [S16.2](https://platform.openai.com/docs/api-reference/authentication) | Unknown | 8 Dec 2026: additional reference; unreadable, not evidence |

## Frequently asked questions {#s10}

:::faq
? For a first AI bot on a VPS, is getUpdates long polling or setWebhook behind Caddy better?
Start with getUpdates long polling because the bot only opens outbound connections and requires no new public HTTP endpoint. Switch to setWebhook behind your A4 Caddy HTTPS proxy later if traffic grows or you want instant delivery, and always verify the X-Telegram-Bot-Api-Secret-Token header safely.

? How do I prevent sudden AI bot API bill spikes or quota exhaustion?
Use two layers of protection together. In your API provider console (Claude Console or OpenAI Platform), enable spend alerts, a monthly hard spend limit, and key expiration. Inside the bot code, enforce ALLOWED_CHAT_IDS, input length limits, max_tokens, per-user cooldowns, and a daily request cap.

? Does an AI bot service on a VPS need root access to read tokens under /etc/ai-bot/?
No, the bot never needs root privileges or direct read access to /etc/ai-bot. With DynamicUser=yes and A3's LoadCredential= pattern, token files stay root-owned at mode 600 while systemd mounts them read-only under CREDENTIALS_DIRECTORY in memory without exposing secrets in process environment variables.

? What should and should not be logged to journalctl when running an AI bot?
Never log sensitive conversation text, full model replies, or Telegram URLs containing the bot token to journalctl. Record only operational metadata such as update_id, HTTP status codes, and message length. If you later need content auditing, obtain user consent, redact sensitive fields, and enforce short retention.
:::

This changes quickly; check official sources for your installed version.
