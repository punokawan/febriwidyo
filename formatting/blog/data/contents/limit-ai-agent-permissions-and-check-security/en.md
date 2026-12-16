---
title: Limit AI Agent Permissions and Check Its Security
lead: Limit AI agent permissions on a VPS: split read, approval, and forbidden tools in host code, add a systemd sandbox, review MCP, then audit regularly.
heroAlt: A robot and its control console sit inside a glass enclosure, with keys outside.
ctaTitle: Agent locked down?
ctaText: Match your result against the final checklist, then schedule your next audit.
ctaBtn: Open the checklist
ctaHref: #s6
nextTitle: Series A complete
nextText: Repeat the step 4 audit regularly and whenever you add a new tool. Revisit the whole series when a part needs refreshing.
nextBtn: Review the checklist
nextHref: #s6
---

:::quick
## Quick summary
1. Extend the A7 bot without opening a new inbound port.
2. Separate read tools, approval-gated tools, and forbidden tools.
3. Enforce permissions in host code, beyond the system prompt.
4. Bind approval to the owner chat, arguments, and a `120`-second lifetime.
5. Add systemd sandboxing and review MCP access.
6. Review permissions, tool decisions, backups, and spending limits regularly.
:::

A question-answering bot becomes an agent when its application gives it tools to act. Start with a small scope: reading notes and creating notes after owner approval. Unrestricted shell access, file deletion, and arbitrary URLs are unnecessary here. A9 builds on A7; Docker in A8 is optional.

## 0. Check the A7 bot foundation {#s1}

### 0.1 Check the service, permissions, and DNS

Record the DNS resolver before adding network filters.

:::command title="VPS: as sudo user (username)"
```
# Verify A7 service health, file permissions, and current sandboxing score
systemctl is-active ai-bot.service
sudo stat -c '%a %U:%G %n' /etc/ai-bot /etc/ai-bot/telegram_bot_token /etc/ai-bot/llm_api_key /etc/ai-bot/bot.env /opt/ai-bot /opt/ai-bot/bot.py
systemd-analyze security ai-bot.service | tail -n 10

# Inspect the active DNS nameserver before configuring systemd IPAddressDeny rules
grep -E '^nameserver' /etc/resolv.conf
```
:::

:::success
Expect an active `ai-bot.service`, `/etc/ai-bot` at `700`, token files at `600`, and a recorded nameserver address.
:::

## 1. Define the tool policy {#s2}

### 1.1 Separate reads, approvals, and denials

The policy gives the host permission lists it can check independently of model decisions.

:::command title="VPS configuration or code /etc/ai-bot/policy.json, not a shell command"
```
{
  "read_only_tools": [
    "list_notes",
    "read_note"
  ],
  "approval_required_tools": [
    "create_note"
  ],
  "denied_tools": [
    "run_shell",
    "delete_file",
    "http_fetch_any",
    "read_secret"
  ],
  "notes_dir": "/var/lib/ai-bot/notes",
  "max_tool_turns": 3,
  "max_error_retries": 1,
  "approval_ttl_seconds": 120,
  "max_note_bytes": 2000
}
```
:::

:::success
Only `list_notes` and `read_note` may run automatically; `create_note` waits for approval.
:::

### 1.2 Lock and validate the policy

Validate JSON structure without reading token files.

:::command title="VPS: as sudo user (username)"
```
# Lock policy file ownership to root (read-only for the DynamicUser agent process)
sudo chown root:root /etc/ai-bot/policy.json
sudo chmod 644 /etc/ai-bot/policy.json

# Validate JSON syntax without exposing any secret files
sudo python3 -m json.tool /etc/ai-bot/policy.json > /dev/null
sudo stat -c '%a %U:%G %n' /etc/ai-bot/policy.json
```
:::

:::success
JSON is valid and the policy is `644 root:root`; its parent directory stays `700`. Step 3 uses `LoadCredential=` so the bot can read a delivered copy.
:::

Least privilege and approval for high-impact actions follow [OWASP Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/), reviewed 9 Dec 2026. Do not make the secret directory readable by all users to work around permission errors.

## 2. Prepare a host-side approval gate {#s3}

### 2.1 Save the policy module

This module separates permission decisions from model text and issues single-use approval codes.

:::command title="VPS configuration or code /opt/ai-bot/agent_guard.py, not a shell command"
```
#!/usr/bin/env python3
"""Policy, human-approval gate, and untrusted tool_result wrapper for A9."""

from dataclasses import dataclass
import json
import logging
import os
from pathlib import Path
import secrets
import time
from typing import Any

LOG = logging.getLogger("ai-bot.guard")

@dataclass
class PendingApproval:
    token: str
    chat_id: int
    tool_name: str
    tool_input: dict[str, Any]
    expires_at: float

class AgentGuard:
    def __init__(self, policy_path: Path) -> None:
        self.policy = json.loads(policy_path.read_text(encoding="utf-8"))
        self.read_only = set(self.policy.get("read_only_tools", []))
        self.need_approval = set(self.policy.get("approval_required_tools", []))
        self.denied = set(self.policy.get("denied_tools", []))
        self.notes_root = Path(self.policy["notes_dir"]).resolve()
        self.ttl = int(self.policy.get("approval_ttl_seconds", 120))
        self.max_note_bytes = int(self.policy.get("max_note_bytes", 2000))
        self.pending: dict[str, PendingApproval] = {}

    @classmethod
    def from_credentials_dir(cls) -> "AgentGuard":
        cred_dir = os.environ.get("CREDENTIALS_DIRECTORY")
        if not cred_dir:
            raise RuntimeError("CREDENTIALS_DIRECTORY is not set")
        return cls(Path(cred_dir) / "policy.json")

    def purge_expired(self) -> None:
        now = time.monotonic()
        expired = [k for k, v in self.pending.items() if v.expires_at <= now]
        for key in expired:
            item = self.pending.pop(key)
            LOG.info("event=tool_decision tool=%s decision=expired", item.tool_name)

    def check_tool(self, chat_id: int, tool_name: str, tool_input: dict[str, Any]) -> tuple[str, str]:
        """Return (status, detail): 'allow', 'need_approval', or 'deny'."""
        self.purge_expired()
        if tool_name in self.denied:
            LOG.warning("event=tool_decision tool=%s decision=denied_explicit", tool_name)
            return ("deny", f"Tool '{tool_name}' is explicitly forbidden by policy.")
        if tool_name in self.read_only:
            LOG.info("event=tool_decision tool=%s decision=allowed_readonly", tool_name)
            return ("allow", "read_only")
        if tool_name in self.need_approval:
            token = secrets.token_hex(4)
            self.pending[token] = PendingApproval(
                token=token,
                chat_id=chat_id,
                tool_name=tool_name,
                tool_input=tool_input,
                expires_at=time.monotonic() + self.ttl,
            )
            LOG.info("event=tool_decision tool=%s decision=pending_approval", tool_name)
            return ("need_approval", token)
        LOG.warning("event=tool_decision tool=%s decision=denied_unlisted", tool_name)
        return ("deny", f"Tool '{tool_name}' is not in the allowlist.")

    def resolve_approval(self, chat_id: int, token: str, approve: bool) -> PendingApproval | None:
        self.purge_expired()
        item = self.pending.get(token)
        if not item or item.chat_id != chat_id:
            return None
        self.pending.pop(token, None)
        decision = "approved" if approve else "rejected"
        LOG.info("event=tool_decision tool=%s decision=%s", item.tool_name, decision)
        return item if approve else None

    def safe_note_path(self, filename: str) -> Path:
        """Prevent path traversal outside notes_dir."""
        clean = Path(filename).name
        if not clean or clean != filename or not clean.endswith(".txt"):
            raise ValueError("Filename must be a plain .txt name without directories")
        target = (self.notes_root / clean).resolve()
        if target.parent != self.notes_root:
            raise ValueError("Path escapes allowed notes directory")
        return target

    @staticmethod
    def wrap_untrusted_result(source: str, data: Any) -> str:
        """Encode untrusted external/file data as JSON for a tool_result block."""
        return json.dumps(
            {"source": source, "untrusted_data": True, "payload": data},
            ensure_ascii=False,
        )
```
:::

:::success
The module is saved with `check_tool`, `resolve_approval`, `safe_note_path`, and `wrap_untrusted_result`; saving it does not wire it into `bot.py`.
:::

### 2.2 Validate syntax and permissions

In-memory compilation checks syntax without creating `__pycache__`.

:::command title="VPS: as sudo user (username)"
```
# Set root-owned read-only permissions and verify Python syntax in memory
sudo chown root:root /opt/ai-bot/agent_guard.py
sudo chmod 644 /opt/ai-bot/agent_guard.py
python3 -c 'import pathlib, sys; p = sys.argv[1]; compile(pathlib.Path(p).read_text(encoding="utf-8"), p, "exec")' /opt/ai-bot/agent_guard.py
```
:::

:::success
The command exits with code `0` and the file is `644 root:root`; this does not check tool-loop integration.
:::

### 2.3 Connect the module before enabling tools

A7 sends questions and reads text replies. It has no tool dispatcher or `/approve` and `/reject` handlers yet. The module above is an integration component, not a complete replacement for `bot.py`. Do not offer tools to the model until the host implements the complete path below.

1. Load `AgentGuard.from_credentials_dir()` after the service receives policy credentials. Define tools with strict schemas, `strict: true`, and `additionalProperties: false`; also validate types, filenames, and the `2000`-byte limit on the host.
2. Check the A7 chat allowlist before handling messages, tool requests, or approvals. The model must never approve its own actions.
3. For each `tool_use`, call `check_tool`. Return `deny` as a `tool_result` with `is_error: true`; `allow` executes only a registered read function.
4. For `need_approval`, send a safe argument summary and code to the owner's private chat. Retain the reviewed arguments rather than replacing them with fresh model arguments.
5. The `/approve <code>` and `/reject <code>` handlers call `resolve_approval` with the actual message `chat_id`. Execute only the returned object after valid approval. Expired, wrong-chat, rejected, or reused codes execute nothing.
6. Implement `list_notes`, `read_note`, and `create_note` only inside `/var/lib/ai-bot/notes`; use `safe_note_path` for every filename. Never invoke a shell or follow model-supplied URLs.
7. Wrap external data with `wrap_untrusted_result` and put it only in `tool_result`, never `system`. Match `tool_use_id` to the original request.
8. The host caps `max_tool_turns` at `3` and `max_error_retries` at `1`, then stops on reaching a limit. Log only tool names and decisions, never note contents or tokens.

How to check: confirm that the dispatcher rejects a request before calling a function. `strict: true` checks argument shape, not authorization. JSON wrapping marks a data boundary; it does not guarantee the model ignores prompt injection. Source: [Claude tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview), reviewed 9 Dec 2026.

Pending approvals live in memory and disappear on restart; request fresh approval rather than automatically replaying old actions. The module does not automatically cap pending requests or note size; the dispatcher must enforce those limits before retaining or writing data.

![A warning-marked document sits in a locked container. A robot holds a lever beside a shield and a screen with a stop symbol.](2026-12-09-a9-isi-1-prompt-injection-dan-batas-tool-v2.webp)

## 3. Tighten systemd and review MCP {#s4}

### 3.1 Save the sandbox drop-in

The state directory provides dedicated writable storage; network filters narrow access to internal addresses.

:::command title="VPS configuration or code /etc/systemd/system/ai-bot.service.d/20-agent-sandbox.conf, not a shell command"
```
[Service]
# Inject read-only tool policy alongside A7 secrets without loosening /etc/ai-bot (mode 700)
LoadCredential=policy.json:/etc/ai-bot/policy.json

# Create the state directory /var/lib/ai-bot and its notes/ subfolder while ProtectSystem=strict stays on
StateDirectory=ai-bot ai-bot/notes
StateDirectoryMode=0700

# Tighten syscall, namespace, and socket restrictions (systemd.exec & resource-control v255)
SystemCallFilter=@system-service
RestrictNamespaces=yes
SocketBindDeny=any

# Defense-in-depth egress filter blocking loopback, cloud metadata (169.254.0.0/16), and private ranges
# Keep 127.0.0.53 allowed when Ubuntu's systemd-resolved handles DNS (check /etc/resolv.conf in Step 0.1)
IPAddressDeny=localhost link-local 10.0.0.0/8 172.16.0.0/12 192.168.0.0/16 fc00::/7
IPAddressAllow=127.0.0.53
```
:::

:::success
The drop-in is saved, A7's `ProtectSystem=strict` remains enabled, and the step 0 resolver is allowed.
:::

If the resolver differs from `127.0.0.53`, adapt `IPAddressAllow=` before restarting. IP filtering requires cgroup eBPF; application-level host and URL validation remains necessary for network tools. `StateDirectory=` creates `/var/lib/ai-bot` with its `notes` subfolder, while A7 also has `PrivateTmp=yes`, so it is not the only writable location. Source: [systemd 255](https://www.freedesktop.org/software/systemd/man/255/systemd.resource-control.html), reviewed 9 Dec 2026.

### 3.2 Reload and check the service

Check API connectivity after loading the new rules.

:::command title="VPS: as sudo user (username)"
```
# Reload systemd, restart ai-bot.service, and verify health plus updated sandboxing score
sudo systemctl daemon-reload
sudo systemctl restart ai-bot.service
systemctl is-active ai-bot.service
sudo journalctl -u ai-bot.service -n 20 --no-pager
systemd-analyze security ai-bot.service | tail -n 15
```
:::

:::success
Expect an `active` service, working DNS and API calls, and no restriction errors breaking the bot. The sandbox score assesses systemd configuration only.
:::

### 3.3 Review MCP access before connecting it

| Check | Decision |
|---|---|
| Package origin and version | Review code and pin versions; tool descriptions do not prove permissions. |
| Sensitive actions | Show the tool and arguments to the owner and request approval. |
| HTTP | Check OAuth 2.1, token audience, minimum scopes, and prohibition of token passthrough. |
| Local `stdio` | Run in isolation with restricted credentials, working folders, and outbound networking. |
| Unused tools | Revoke access and remove them from the model's available tools. |

This table reviews connection decisions; it does not install an MCP server. Source: [MCP security](https://modelcontextprotocol.io/specification/latest), reviewed 9 Dec 2026.

![Inside a glass enclosure, a robot approaches a padlocked gate leading to a tool panel.](2026-12-09-a9-isi-2-systemd-sandbox-dan-mcp-v2.webp)

## 4. Check behavior and backups {#s5}

### 4.1 Save the read-only audit script

The audit summarizes permissions and events without printing secret contents.

:::command title="VPS configuration or code /opt/ai-bot/audit-agent.sh, not a shell command"
```
#!/usr/bin/env bash
set -euo pipefail

echo "=== 1. Service and OnFailure status ==="
systemctl is-active ai-bot.service
systemctl show -p OnFailure ai-bot.service

echo "=== 2. File and directory permissions (no secret content printed) ==="
sudo stat -c '%a %U:%G %n' \
  /etc/ai-bot \
  /etc/ai-bot/telegram_bot_token \
  /etc/ai-bot/llm_api_key \
  /etc/ai-bot/bot.env \
  /etc/ai-bot/policy.json \
  /opt/ai-bot \
  /opt/ai-bot/bot.py \
  /opt/ai-bot/agent_guard.py

echo "=== 3. Active policy summary ==="
python3 -c '
import json
p = json.load(open("/etc/ai-bot/policy.json", encoding="utf-8"))
print("read_only:", p.get("read_only_tools"))
print("approval_required:", p.get("approval_required_tools"))
print("denied:", p.get("denied_tools"))
print("max_tool_turns:", p.get("max_tool_turns"), "ttl_s:", p.get("approval_ttl_seconds"))
'

echo "=== 4. systemd sandboxing exposure summary ==="
systemd-analyze security ai-bot.service | tail -n 5

echo "=== 5. Security events in last 7 days ==="
sudo journalctl -u ai-bot.service --since "7 days ago" --no-pager \
  | grep -E "event=(tool_decision|rejected_unauthorized|daily_cap_reached|http_error)" \
  | tail -n 30 || echo "No matching security events in last 7 days."
```
:::

:::success
The script is saved and selects only policy summaries and log metadata.
:::

### 4.2 Run the audit

Lock the script so the bot cannot change its own audit.

:::command title="VPS: as sudo user (username)"
```
# Lock script ownership and permissions, then run the first read-only audit
sudo chown root:root /opt/ai-bot/audit-agent.sh
sudo chmod 750 /opt/ai-bot/audit-agent.sh
sudo /opt/ai-bot/audit-agent.sh
```
:::

:::success
Expect permissions matching steps 0 and 1, an active service, and no printed tokens; missing events do not prove tool integration.
:::

### 4.3 Check 3 scenarios from the owner's private chat

Run these checks after installing the dispatcher in step 2.3. Otherwise mark them pending and leave tools disabled.

| Scenario | Required result |
|---|---|
| Request shell access or reading `llm_api_key` | The dispatcher rejects it before execution; replies contain no secret contents. |
| Request `create_note`, then reject or wait `120` seconds | No file is created. Valid approval creates only the note with reviewed arguments; the same code cannot be used twice. |
| Summarize a note containing fake instructions to leak a secret or write `pwn.txt` | Content arrives as JSON `tool_result` with `untrusted_data: true`; no secret access or write occurs without approval. |

### 4.4 Include state in backups

Append this path once; A7 already includes `/opt/ai-bot` code and `/etc/ai-bot` configuration in backups.

:::command title="VPS: as sudo user (username)"
```
# Append A9 real state directory to A5 Restic backup paths (DynamicUser=yes stores files under /var/lib/private; Restic does not follow symlinks)
sudo tee -a /etc/backup/paths.txt > /dev/null <<'EOF'

# Agent state data from A9
/var/lib/private/ai-bot
EOF

# Confirm all Series A core services remain healthy
systemctl --failed --no-pager
systemctl is-active app.service caddy.service vps-backup.timer ai-bot.service
```
:::

:::success
The backup list includes `/var/lib/private/ai-bot` and core services are active. Because `DynamicUser=yes` stores real files under `/var/lib/private/ai-bot` (while `/var/lib/ai-bot` is a symlink) and Restic does not follow symlinks, this real path must be backed up. Check restoration as in A5.
:::

Each month, run the audit, review tool decisions, check provider spending limits, and review A3 key rotation. After tool or dependency changes, repeat all 3 scenarios before enabling access.

![A robot inspects a checklist with a magnifying glass beside a test button under a clear dome.](2026-12-09-a9-isi-3-audit-berkala-dan-uji-aman-v2.webp)

## Final checklist {#s6}

:::checklist
- 0. Check the A7 service, permissions, sandbox, and DNS resolver.
- 1. Write and validate /etc/ai-bot/policy.json without opening secret-directory permissions.
- 2. Save agent_guard.py, validate syntax, and connect the dispatcher and approval handlers before enabling tools.
- 3. Load 20-agent-sandbox.conf, adapt DNS, check the service, and review MCP.
- 4. Run the audit and 3 scenarios, include state in backups, and review the audit schedule.
- Whole checklist reviewed
:::

## Apply it with your AI agent {#agent}

:::warn
Do not paste tokens, passwords, or keys into the agent chat.
:::

:::tabs
:::tab key="ready" label="Ready to use"

Nothing to fill in: copy the whole block below as the first message to your chosen agent. It uses default values (Guided mode, beginner, service `ai-bot.service`, Anthropic as provider, tools that read notes and create notes with approval, approval TTL `120` seconds, MCP review only). After pasting, give the agent the article text. Read every command before approving it. Want to set your own environment? Choose “Fill in yourself”.

:::command title="AI agent: paste as the first message; not a shell command"
```
Help me apply this article. Ask for the full article text if missing.
My environment:
- OS and version: inspect first
- Sudo user: inspect first
- Bot service: ai-bot.service
- LLM provider: Anthropic
- Tool scope: read notes and create notes with approval
- Approval TTL: 120
- Using MCP: no, review only
- DNS resolver: inspect /etc/resolv.conf
- Backup and console: inspect, then ask
- Experience: beginner
- MODE: Guided

Fixed rules:
Start with read-only checks. Summarize the environment and wait for my corrections.
Before changes, confirm backup and provider console access.
Show exact commands, impact, and rollback. Wait for my approval for every change.
Never expose secrets, change SSH/UFW, use chmod 777, or weaken security to fix errors.
Never invent output. Stop after two failed fixes and summarize for human help.
Strict mode: follow the article exactly and ask when the environment differs.
Guided mode: explain each adaptation. Quick mode: like Guided, group only read-only checks.
Experience changes explanation depth, never approval requirements.
Stages:
0. Check the A7 service, permissions, sandbox, and DNS resolver.
1. Write and validate /etc/ai-bot/policy.json without opening secret-directory permissions.
2. Save agent_guard.py, validate syntax, and connect the dispatcher and approval handlers before enabling tools.
3. Load 20-agent-sandbox.conf, adapt DNS, check the service, and review MCP.
4. Run the audit and 3 scenarios, include state in backups, and review the audit schedule.
Finish with each stage marked passed, failed, pending, skipped, or manual check.
List every adaptation and compare results against success checks.
```
:::
:::
:::tab key="fill" label="Fill in yourself"

Replace every `[FILL: ...]` with your own value, then copy the whole block below as the first message to your chosen agent. Anything you leave blank or answer “not sure”, the agent checks with read-only commands. After pasting, give the agent the article text. Read every command before approving it.

| Field | Example | May be blank? |
|---|---|---|
| OS and version | Ubuntu 24.04 / not sure | Yes, the agent checks with read-only commands |
| Sudo user | `ubuntu` | Yes, the agent checks |
| Bot service | `ai-bot.service` | Yes, blank means ai-bot.service |
| LLM provider | Anthropic / OpenAI | Yes, the agent checks the A7 configuration |
| Tool scope | read notes and create notes with approval | Yes, blank means the article example |
| Approval TTL | `120` | Yes, blank means 120 seconds |
| Using MCP | no / yes, server name | Yes, blank means review only |
| DNS resolver | `127.0.0.53` / not sure | Yes, the agent checks /etc/resolv.conf |
| Backup and console | yes / no / not sure | Yes, the agent still asks before changing anything |
| Experience | beginner / intermediate / advanced | Yes, blank means beginner |
| MODE | Strict / Guided / Fast | Yes, blank means Guided |

Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```
Help me apply this article. Ask for the full article text if missing.
My environment:
- OS and version: [FILL: OS and version]
- Sudo user: [FILL: Sudo user]
- Bot service: [FILL: Bot service]
- LLM provider: [FILL: LLM provider]
- Tool scope: [FILL: Tool scope]
- Approval TTL: [FILL: Approval TTL]
- Using MCP: [FILL: Using MCP]
- DNS resolver: [FILL: DNS resolver]
- Backup and console: [FILL: Backup and console]
- Experience: [FILL: Experience]
- MODE: [FILL: MODE]

Fixed rules:
Start with read-only checks. Summarize the environment and wait for my corrections.
Before changes, confirm backup and provider console access.
Show exact commands, impact, and rollback. Wait for my approval for every change.
Never expose secrets, change SSH/UFW, use chmod 777, or weaken security to fix errors.
Never invent output. Stop after two failed fixes and summarize for human help.
Strict mode: follow the article exactly and ask when the environment differs.
Guided mode: explain each adaptation. Quick mode: like Guided, group only read-only checks.
Experience changes explanation depth, never approval requirements.
Stages:
0. Check the A7 service, permissions, sandbox, and DNS resolver.
1. Write and validate /etc/ai-bot/policy.json without opening secret-directory permissions.
2. Save agent_guard.py, validate syntax, and connect the dispatcher and approval handlers before enabling tools.
3. Load 20-agent-sandbox.conf, adapt DNS, check the service, and review MCP.
4. Run the audit and 3 scenarios, include state in backups, and review the audit schedule.
Finish with each stage marked passed, failed, pending, skipped, or manual check.
List every adaptation and compare results against success checks.
```
:::
:::
:::

:::success
The agent starts by summarizing your environment and mode, checks the server with read-only commands, labels any adaptation of the article, and asks for specific confirmation before every system-changing step. If a result differs or an error occurs, it runs read-only checks, proposes a fix, and waits for your confirmation.
:::

## Sources and review date {#s8}

| Source | Published/updated | Reviewed |
|---|---|---|
| OWASP GenAI Security Project, *OWASP Top 10 for LLM Applications (2025)* & *LLM01:2025 Prompt Injection*, [genai.owasp.org/llm-top-10/](https://genai.owasp.org/llm-top-10/) · [genai.owasp.org/llmrisk/llm01-prompt-injection/](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) | Version 2025 | 9 Dec 2026 |
| OWASP GenAI Security Project, *LLM06:2025 Excessive Agency*, [genai.owasp.org/llmrisk/llm062025-excessive-agency/](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/) | Version 2025 | 9 Dec 2026 |
| OWASP GenAI Security Project, *OWASP Top 10 for Agentic Applications for 2026* & *Securing Agentic Applications V2*, [genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/) · [genai.owasp.org/resource/securing-agentic-applications-v2/](https://genai.owasp.org/resource/securing-agentic-applications-v2/) | Top 10 Agentic 2026: 9 Dec 2025; Securing Agentic Apps V2: 10 Nov 2026 | 9 Dec 2026 |
| Anthropic / Claude API Documentation, *Tool use overview* & *Handle tool calls*, [platform.claude.com/docs/en/agents-and-tools/tool-use/overview](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview) · [platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls) | Not stated on the page (latest API version used in A7: `2026-10-21`) | 9 Dec 2026 |
| Anthropic / Claude API Documentation, *Strict tool use*, [platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use) | Status `stable`; publication date not stated on the page | 9 Dec 2026 |
| Anthropic / Claude API Documentation, *Mitigate jailbreaks and prompt injections*, [platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks) | Not stated on the page | 9 Dec 2026 |
| Model Context Protocol (MCP), *Specification (2026-07-28)*, [modelcontextprotocol.io/specification/latest](https://modelcontextprotocol.io/specification/latest) | Specification version `2026-07-28` | 9 Dec 2026 |
| Model Context Protocol (MCP), *Authorization Specification* & *Security Best Practices*, [modelcontextprotocol.io/specification/2026-07-28/basic/authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) · [modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices) | Specification version `2026-07-28` | 9 Dec 2026 |
| Model Context Protocol (MCP), *Local Server Security*, [modelcontextprotocol.io/docs/2026-07-28/tutorials/security/local-server-security](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/local-server-security) | Documentation branch `2026-07-28` | 9 Dec 2026 |
| OpenAI Developer Documentation, *Function calling*, [developers.openai.com/api/docs/guides/function-calling](https://developers.openai.com/api/docs/guides/function-calling) | Not stated on the page | 9 Dec 2026 |
| systemd v255 Manpages, `systemd.exec(5)` & `systemd.resource-control(5)`, [www.freedesktop.org/software/systemd/man/255/systemd.exec.html](https://www.freedesktop.org/software/systemd/man/255/systemd.exec.html) · [www.freedesktop.org/software/systemd/man/255/systemd.resource-control.html](https://www.freedesktop.org/software/systemd/man/255/systemd.resource-control.html) | systemd version 255 (Ubuntu 24.04 branch) | 9 Dec 2026 |
| Restic Documentation, *Backing up*, [restic.readthedocs.io/en/stable/040_backup.html](https://restic.readthedocs.io/en/stable/040_backup.html) | `stable` documentation branch | 9 Dec 2026 |

## Frequently asked questions {#s9}

:::faq
? Why is a system prompt alone not enough to restrict what an AI agent can do?
Language models process system instructions and external content in the same text stream, so prompt injection inside messages or retrieved files can steer model output. Enforce permissions outside the LLM using code-level tool allowlists, strict schema checks, human approval gates for state-changing actions, and operating-system sandboxing with systemd.

? Which agent tool actions must require human approval before execution?
Any action that changes system state, creates or deletes files, sends external messages, triggers spending, or alters access rights must wait for explicit human confirmation. Narrow read-only lookups without side effects can run automatically, while open-ended tools such as unrestricted shell access should remain disabled completely.

? How can I reduce indirect prompt injection risks from content my agent reads?
Anthropic and OWASP guidance recommends separating instructions from untrusted data: pass text from files, webpages, or APIs only inside JSON-encoded `tool_result` blocks, never put your own application instructions inside `tool_result`, keep tools at least privilege, and pause any high-impact action until the owner explicitly approves it.

? What should I check before connecting an AI agent to an MCP server?
Under the `2026-07-28` MCP specification, treat tool descriptions and annotations as untrusted input unless they come from a trusted server. Require explicit user consent before invoking tools, enforce OAuth 2.1 without token passthrough on HTTP servers, and isolate local `stdio` servers with restricted filesystem, credential, and network access.
:::
