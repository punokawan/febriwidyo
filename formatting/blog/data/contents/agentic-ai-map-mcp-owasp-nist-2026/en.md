---
title: Agentic AI Map 2026: MCP, OWASP, and NIST Standards
lead: Understand late-2026 Agentic AI: agent loops, MCP connections, OWASP risks and NIST drafts, plus four platform types to choose a practical starting point.
heroAlt: A 2026 Agentic AI map connects MCP, OWASP, and NIST to four paths: cloud, server, desktop, and code.
ctaKicker: // Start
ctaTitle: Ready to try?
ctaText: Jump to the first-15-minutes plan.
ctaBtn: Open the plan
ctaHref: #s5
nextKicker: // Next
nextTitle: G2: Comparing 4 Cloud AI Agents in 2026
nextText: Coming soon. Meanwhile, read the Series A guide on limiting agent permissions.
nextBtn: See all articles
nextHref: ../../
---

:::quick
## Quick summary

1. An agent plans steps, calls tools, checks results, and continues or stops.
2. MCP `2026-07-28` connects Hosts, Clients, and Servers through JSON-RPC 2.0.
3. OWASP Top 10 for Agentic Applications 2026 uses codes `ASI01` through `ASI10`. Both NIST documents discussed here remain public drafts.
4. Platform choices can be grouped into managed cloud, self-hosted gateways, local-first desktop applications, and custom API loops.
5. Start with read-only access, approval for consequential actions, budget and loop limits, and action logs.
:::

You want AI to read reports, find additional information, and prepare an email reply. Once it can access files and work tools, you need to decide which actions it may take and when it must ask you first.

Agentic AI connects model reasoning with actions and outcome checks in a loop. MCP defines how AI applications connect to tools and data. OWASP helps identify agentic application risks, while the NIST drafts provide terminology for attacks and risk management.

:::fold title="Part 1, Series G: Agentic AI & Bot Platforms 2026-2027"
- G1: Agentic AI Map 2026, this article.
- G2: Comparing 4 Cloud AI Agents in 2026 (coming soon).
- G3: Comparing 6 Local & Self-Hosted AI Agents in 2026 (coming soon).
- G6: Build Your First AI Agent (coming soon).
:::

## 1. From a chatbot to an agent loop {#s1}

### 1.1 What changes when AI can act?

In a simple text conversation, you send a question and receive an answer. An agent can continue the job by invoking a tool, reading the result, and deciding what to do next. It also needs to stop when the task is complete, a result differs from expectations, or the next action requires permission.

For an illustrative example, suppose you want summaries of 3 PDF reports and a draft email reply. An agent reads the permitted files, compares their contents, and prepares the draft. If a report is missing, it can ask you for that file. Sending the reply is a separate action requiring your approval.

When choosing a product, check whether you can inspect its actions and stop the process before a consequential step.

![A chatbot follows a straight path from input to answer, while an AI agent loops through planning, tool use, result checking, and human approval.](2026-12-11-g1-isi-1-v1.webp)

### 1.2 Tools, context, and bounded autonomy

Tools give an agent capabilities such as searching documents or calling an API. Context retains results from earlier steps so they can be used again. Bounded autonomy determines how far the agent may proceed before checking with you.

Distinguish context within a task from memory across sessions. Ask what the platform retains and how you can correct information that turns out to be wrong.

For a fixed process such as moving form responses into a spreadsheet, consider ordinary automation first. Follow Series F, No-Code Automation (coming soon), when you do not need a loop that chooses its next step.

## 2. MCP connects applications to tools {#s2}

### 2.1 Hosts, Clients, and Servers

MCP, short for Model Context Protocol, uses JSON-RPC 2.0 for communication between an AI application and a provider of tools or data. The Host is the application you use. A Client inside the Host manages the connection. A Server exposes capabilities that can be requested through the protocol. ~[S1]

The stable specification recorded on 11 December 2026 is `2026-07-28`. It introduces a stateless protocol core and authorization hardening. Use the specification number when matching documentation to an implementation; check support for individual capabilities in the application you select. ~[S1]

MCP was released as an open-source project on 25 November 2024 and joined the Linux Foundation's Agentic AI Foundation in December 2025. Its official update on 24 November 2026 reported more than 5 billion SDK downloads and more than 2,500 unique contributors. SDK download counts measure distribution, not active users. ~[S2]

The announcement dated 11 November 2026 establishes a 6-month specification cycle, with the next releases targeted for `2027-03-30` and `2027-09-28`. A target date should be distinguished from a release that is already available. ~[S3]

![A host and client connect through MCP and JSON-RPC 2.0 to document, calendar, and database servers.](2026-12-11-g1-isi-2-v1.webp)

### 2.2 Read capability status separately

Elicitation has been available since specification `2025-06-18`. It provides a structured way to request additional information from a user. This can support interaction before work proceeds, while the application still needs its own policy for approving actions. ~[S1]~[S2]

Tasks developed from `SEP-1686` into the proposed `SEP-2663` extension for longer-running work. Skills over MCP was recorded as beta in October 2026, followed by Events beta in November 2026. Those beta labels should not be treated as the status of every capability in the stable specification. ~[S2]~[S3]

:::fold title="An example MCP tool request"
This illustrative request asks for an invoice summary for `2026-12`. The tool name and arguments are examples; the receiving server must expose a matching tool.

```
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "read_invoice_summary",
    "arguments": {
      "month": "2026-12",
      "readOnly": true
    }
  }
}
```

The example's `readOnly` argument does not replace server-side access restrictions. Set permissions in the system providing the data.
:::

## 3. Use OWASP and NIST to set action boundaries {#s3}

### 3.1 Four risks close to everyday work

OWASP Top 10 for Agentic Applications 2026 lists 10 risk categories. Four offer a starting point for reviewing a design: ~[S4]

- `ASI01: Agent Goal Hijack`: instructions hidden in material the agent reads redirect its objective.
- `ASI02: Tool Misuse and Exploitation`: a tool or its parameters are used outside the intended task.
- `ASI03: Identity and Privilege Abuse`: identities and access rights are excessive or misused.
- `ASI06: Memory & Context Poisoning`: incorrect information enters context or memory and affects later work.

For example, a page being summarized might contain instructions to retrieve another document. Treat the page as reading material. Permission to read it does not automatically authorize retrieving or sending other data.

OWASP's *Securing Agentic Applications V2*, published on 10 November 2026, covers secure architecture, identity, runtime protection, supply chains, and assurance testing. Use the risk categories to identify questions and the guide to review the controls that address them. ~[S5]

:::fold title="The complete OWASP Top 10 Agentic 2026 list"
| Code | Official name |
|---|---|
| ASI01 | Agent Goal Hijack |
| ASI02 | Tool Misuse and Exploitation |
| ASI03 | Identity and Privilege Abuse |
| ASI04 | Agentic Supply Chain Vulnerabilities |
| ASI05 | Unexpected Code Execution (RCE) |
| ASI06 | Memory & Context Poisoning |
| ASI07 | Insecure Inter-Agent Communication |
| ASI08 | Cascading Failures |
| ASI09 | Human-Agent Trust Exploitation |
| ASI10 | Rogue Agents |

Source: OWASP Top 10 for Agentic Applications 2026, checked 11 December 2026. ~[S4]
:::

### 3.2 Two late-2026 NIST drafts

NIST SP `2400-102e2026 ipd`, published on 9 November 2026, adds discussion of Agentic SI systems and attack taxonomy entries `NISTAML.061` through `NISTAML.067`. Public comments are scheduled through 18 December 2026. Its status on 11 December 2026 remains Initial Public Draft. ~[S6]

The draft *Super Intelligence Risk Management Framework (SI RMF) 2.0* was published on 9 December 2026 as an update to the 2023 AI RMF 1.0. Public comments are scheduled through 8 February 2027. Use both drafts to follow terminology and risk-management developments; do not describe them as final, binding rules. ~[S7]

### 3.3 Four controls for a first experiment

Start with a test account and read-only access. Separate permission to read a document from permission to change or send it. Ask whether the task can still be completed with narrower access before adding more capabilities.

Require human approval before sending email, deleting files, running shell commands, or making transactions. Show the action and its target before approval so you can assess what will happen.

Limit loop iterations and the API budget. Decide when a process must stop for review, especially when tool results are not helping complete the task. Keep action logs recording the tool, time, and parameters needed to trace an event, without recording secrets.

![Four shields represent read-only access, human approval, budget and loop limits, and audit logs.](2026-12-11-g1-isi-3-v1.webp)

## 4. Four platform types for different needs {#s4}

### 4.1 Choose by where you work and what you manage

The grouping below is an editorial decision map. Choose a platform type to investigate before comparing products, prices, or account availability.

| Platform type | How you use it | Suitable for |
|---|---|---|
| Managed cloud | An application operated by a provider | Learning agent workflows without managing a server |
| Chat gateway and self-hosting | An agent on a server you manage | Builders who want to configure channels and model connections |
| Local-first desktop | An application on a laptop or VM | Workflows close to local files |
| Custom API loop | Python/TypeScript code, tool calling, and MCP | Developers who need specific behavior |

Local-first describes where a workflow starts. When evaluating a platform, still check where data is sent and which model providers it connects to. The category name alone does not establish that all data stays on the device.

Also check licensing terms. OpenBot is described as source-available (PolyForm Noncommercial 1.0.0). Read its commercial-use terms before adopting it for team work. ~[S8]

### 4.2 Choose your next article

Select G2, Comparing 4 Cloud AI Agents in 2026 (coming soon), if you want to begin without managing servers. For local or self-hosted platforms, continue to G3, Comparing 6 Local & Self-Hosted AI Agents in 2026 (coming soon).

To build the loop yourself, follow G6, Build Your First AI Agent (coming soon). The VPS guides in Series A, especially [Run Your First AI Bot Safely on a VPS](slug:run-your-first-ai-bot-safely-on-vps) and [Limit AI Agent Permissions and Check Its Security](slug:limit-ai-agent-permissions-and-check-security), provide follow-up reading on permissions and operation.

## 5. Plan your first 15 minutes {#s5}

Choose one low-risk task, such as summarizing meeting notes or drafting a schedule without sending it. Use a separate account and test data you have permission to read. Before starting, define the result you will inspect and the actions that must wait for approval.

For builders, start with specification MCP `2026-07-28` and one read-only server in a test environment. Review the design against risks `ASI01` through `ASI06`. Record who authorizes access, which tools are available, and when the process stops. The experiment should give you evidence for deciding whether to grant further access.

## Frequently asked questions {#s6}

:::faq
? What is the difference between an AI Agent and a regular AI chatbot?
A regular AI chatbot takes a prompt and returns a single text response without touching external systems. An AI Agent runs a repeating loop: it plans steps, invokes tools such as APIs or browsers, inspects outcomes, and adjusts until the task finishes or pauses for safety limits and human approval.
? What role does MCP (Model Context Protocol) play in Agentic AI?
Model Context Protocol (MCP) is an open standard under the Linux Foundation Agentic AI Foundation that standardizes how AI apps connect to external tools and data via JSON-RPC 2.0. Instead of writing custom glue code for each model, builders expose one MCP server compatible with any compliant client under spec 2026-07-28.
? Why should builders follow OWASP and NIST guidelines from their first agent?
Because AI Agents can read sensitive files and trigger real actions, small mistakes can expose credentials or inflate API bills quickly. OWASP Top 10 for Agentic Applications 2026 and draft NIST SP 2400-102 give builders a clear checklist against goal hijacking, tool misuse, and memory poisoning from day one.
? Should beginners start with a cloud AI Agent or self-host on a VPS?
Beginners without server experience should start with a managed cloud AI Agent to learn agent workflows without configuring VPS servers, Docker, or API keys. Moving to a local or self-hosted platform makes sense once you need strict data control, bring-your-own API keys, or predictable costs for a growing team.
:::

## Sources and review date {#s7}

{.src-list}
1. **\[S1]** MCP Specification; Release 2026-07-28. Published: 28 July 2026. Checked 11 December 2026. [Official source](https://modelcontextprotocol.io/specification/latest); [Release announcement](https://blog.modelcontextprotocol.io/posts/2026-07-28/). {#src-S1}
2. **\[S2]** Two Years of MCP Builders. Published: 24 November 2026. Checked 11 December 2026. [Official source](https://blog.modelcontextprotocol.io/posts/mcp-turns-two/). {#src-S2}
3. **\[S3]** A More Predictable Release Cycle for MCP. Published: 11 November 2026. Checked 11 December 2026. [Official source](https://blog.modelcontextprotocol.io/posts/mcp-release-cycle/). {#src-S3}
4. **\[S4]** OWASP Top 10 for Agentic Applications 2026. Published: 9 December 2025. Checked 11 December 2026. [Overview page](https://genai.owasp.org/top-10-for-agentic-applications-2026/); [Official release page](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/). {#src-S4}
5. **\[S5]** Securing Agentic Applications V2: A Builder & Defender's Guide. Published: 10 November 2026. Checked 11 December 2026. [Official source](https://genai.owasp.org/resource/securing-agentic-applications-v2/). {#src-S5}
6. **\[S6]** NIST SP 2400-102e2026 ipd. Published: 9 November 2026, Initial Public Draft. Checked 11 December 2026. [Official source](https://csrc.nist.gov/pubs/sp/2400-102/e2026/ipd). {#src-S6}
7. **\[S7]** Draft Super Intelligence Risk Management Framework (SI RMF) 2.0. Published: 9 December 2026, Initial Public Draft. Checked 11 December 2026. [Official source](https://www.nist.gov/itl/ai-risk-management-framework). {#src-S7}
8. **\[S8]** OpenBot Guide: Is OpenBot Open Source? (PolyForm Noncommercial License 1.0.0). Checked 11 December 2026. [Official source](https://openbot.run/guides/is-openbot-open-source). {#src-S8}