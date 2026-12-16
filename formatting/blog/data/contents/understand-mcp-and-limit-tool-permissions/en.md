---
title: Understand MCP and Limit Tool Permissions
lead: Learn MCP's host, client, and server roles, then limit tool permissions: narrow allowlists, human approval, minimal scopes, and isolated local servers.
heroAlt: A cream porcelain connector hub with five round sockets: two are plugged with periwinkle-blue glass cables that pass under a small arch holding a gold padlock to a tiny folder and wrench, while the other three sockets are capped, on a large cream podium.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
---

:::quick
## Quick summary

MCP (Model Context Protocol) is an open standard for connecting AI applications to external systems. Every MCP server you add gives you more capability, and also more that can be misused. Five working rules: install only servers you trust, enable only the tools you need, ask a human to approve sensitive actions, grant the narrowest scope possible, and run local servers with restricted access.
:::

## What MCP is, and who plays which role {#s1}

The [MCP introduction](https://modelcontextprotocol.io/docs/getting-started/intro), checked December 14, 2026, describes MCP as an open-source standard for connecting AI applications to external systems, with the analogy "USB-C port for AI applications". The [MCP specification](https://modelcontextprotocol.io/specification), version 2026-07-28 and checked December 14, 2026, defines three roles:

| Role | Meaning in the specification | Example |
|---|---|---|
| Host | The LLM application that initiates connections | The assistant or agent app you use |
| Client | A connector inside the host | The part of the host that talks to one server |
| Server | A service that provides context and capabilities | A server that exposes tools, such as reading files or searching data |

Tools are capabilities a model can call. Because a model can call a tool based on text it has read, tool permissions decide how much damage follows when the model is wrong or is steered by a malicious party.

![Three porcelain blocks linked by a glass cable, labeled Host, Client and Server.](d1-2.webp)

## Step 1: install only servers you trust {#s2}

The [Claude Code MCP documentation](https://code.claude.com/docs/en/mcp), checked December 14, 2026, warns: "Verify you trust each server before connecting it." The same page adds that servers that fetch external content can expose you to prompt injection. The [OpenAI MCP guide](https://developers.openai.com/api/docs/guides/tools-connectors-mcp), checked December 14, 2026, is blunter: a malicious server can exfiltrate sensitive data from anything that enters the model's context. Before installing, ask who made the server, what it can read, and what it can change.

## Step 2: enable only the tools you need {#s3}

Do not open every tool on a server when your task needs two.

| Platform | How to limit | Documentation quote |
|---|---|---|
| Anthropic API (MCP connector) | Allowlist: disable all, enable what you need | "Set `enabled: false` as the default, then explicitly enable specific tools" |
| OpenAI Responses API | The `allowed_tools` parameter | "you can use the `allowed_tools` parameter to only import those tools." |
| Claude Code | `deny`, `ask`, and `allow` permission rules | "Rules are evaluated in order: deny, then ask, then allow." |

The [Anthropic MCP connector documentation](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector), checked December 14, 2026 (beta), also recommends: "Denylisting write or destructive tools is recommended when building read-only assistants, or when you want a human confirmation step before state changes". In other words, a denylist suits read-only assistants, or cases where you want a human to confirm before data changes. In Claude Code, the [permissions documentation](https://code.claude.com/docs/en/permissions), checked December 14, 2026, explains that permission rules are enforced by Claude Code, not by the model, and that wildcard patterns only apply after a fully written `mcp__<server>__` prefix. The rule `"mcp__*"` does not auto-approve anything, while the example `"deny": ["mcp__*"]` denies every MCP tool.

## Step 3: ask a human to approve sensitive actions {#s4}

The [MCP tools specification](https://modelcontextprotocol.io/specification/2026-07-28/server/tools), version 2026-07-28 and checked December 14, 2026, states: "For trust & safety and security, there SHOULD always be a human in the loop with the ability to deny tool invocations." The same specification asks clients to show tool inputs to the user before calling the server, so that deliberate or accidental data leaks are visible.

OpenAI uses approval as the default: "By default, OpenAI will request your approval before any data is shared with a connector or remote MCP server." According to the OpenAI guide, the `require_approval` setting can be turned off (`'never'`) for a trusted server to reduce latency. As a safe rule of thumb, do this only for public queries carrying no sensitive data. For tool annotations, the specification requires clients to treat them as untrusted unless they come from a trusted server, so a label such as "read only" is not a guarantee.

![A glass cable passes a small gate where a person approves or denies a sensitive action.](d1-3.webp)

## Step 4: grant the narrowest scope {#s5}

When a server uses OAuth, the [MCP security best practices](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices), checked December 14, 2026, recommend a progressive, least-privilege model: "Implement a progressive, least-privilege scope model". The common mistake it lists is using wildcard or omnibus scopes such as `*`, `all`, and `full-access`. The page also states: "MCP servers MUST NOT accept any tokens that were not explicitly issued for the MCP server." If you build a server yourself, do not pass along tokens that belong to someone else.

![Two unused cream keys and a small gold key labeled Read only that opens a single folder.](d1-4.webp)

## Step 5: isolate local servers {#s6}

A local MCP server runs with the client's privileges. The same best-practices page names the risk: "Arbitrary code execution. Attackers can execute any command with MCP client privileges." Mitigations:

- Run server commands in an isolated environment with minimal default privileges, such as a container.
- Restrict access to files, network, and other system resources.
- For local servers, use the `stdio` transport so access is limited to the MCP client.

## How to check {#s7}

1. List every installed MCP server and its active tools. Remove what you have not used this month.
2. For each server, note what it can read and change. A tool that can write, delete, or send data out must ask for approval.
3. Test refusal: tell the agent to call a tool you disabled, and confirm the call is rejected.
4. Test approval: trigger a sensitive tool and confirm a confirmation prompt appears showing the tool input.
5. Review the tokens and scopes each server holds. Revoke anything beyond what it needs.

## FAQ {#faq}

:::faq
? Is a popular MCP server automatically safe to install?
No. The Claude Code documentation asks you to verify trust in each server before connecting it, and OpenAI states that remote MCP servers have not been verified by OpenAI. Popularity is not proof of safety. Check the author, the capabilities, and the permissions requested, then enable only the tools you actually need.
? What is the difference between an allowlist and a denylist?
An allowlist turns everything off and then enables specific tools, so a new tool that appears on the server stays off. A denylist turns everything on and then blocks specific tools. For servers you do not fully control, an allowlist is safer because tools you do not recognize remain disabled by default.
? Isn't human approval for every call annoying?
It can be, so sort by risk. Read-only tools that carry no sensitive data can be approved automatically, while tools that write, delete, send messages, or carry personal data should still ask for confirmation. The MCP specification puts a human in position to deny tool calls, especially for sensitive operations.
:::

## GEO summary {#s8}

MCP is an open standard that connects AI applications to external systems through hosts, clients, and servers. Limit tool permissions with narrow allowlists, human approval for sensitive actions, minimal OAuth scopes, and isolated local servers, and install only servers you trust.

## Related articles {#s9}

Series A, part 9: [Limit AI Agent Permissions and Check Security](slug:limit-ai-agent-permissions-and-check-security).

Series J, part 1: AI Security Risk Map 2026.

Part 2: [Build Your First AI Voice Assistant](slug:build-your-first-ai-voice-assistant).

Part 3: [Check If Your AI Agent Is Ready for Production](slug:check-ai-agent-production-readiness).

## Sources {#s10}

Sources checked December 14, 2026.

- [MCP: introduction](https://modelcontextprotocol.io/docs/getting-started/intro)
- [MCP: specification 2026-07-28](https://modelcontextprotocol.io/specification)
- [MCP: tools (2026-07-28)](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)
- [MCP: security best practices](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices)
- [Anthropic: MCP connector](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector)
- [Claude Code: MCP](https://code.claude.com/docs/en/mcp)
- [Claude Code: permissions](https://code.claude.com/docs/en/permissions)
- [OpenAI: tools, connectors, and MCP](https://developers.openai.com/api/docs/guides/tools-connectors-mcp)