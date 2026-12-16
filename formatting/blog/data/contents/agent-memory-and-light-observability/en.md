---
title: Agent Memory and Light Observability
lead: Separate conversation state from reusable notes. Record status, tools, tokens, and cost so agent runs can be inspected without logging secrets.
heroAlt: A small robot in front of a green drawer cabinet of memory cards, linked by a glass tube to a monitor showing a line chart, with a gold magnifier.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
---

:::quick
## Quick summary

Separate information needed for the active conversation from notes reused across other tasks. Keep useful information, set retention rules, and check access. Start run logging with task identity, status, tools, tokens, and cost. You do not need to record every prompt to understand which steps occurred or why execution stopped.
:::

## Distinguish memory from run records {#s1}

Memory helps later tasks use information that remains relevant. Run records explain what happened during a particular task. In a sample design, a preferred report format could be memory, while a failed tool call belongs in a run record.

In LangGraph, the [persistence documentation](https://docs.langchain.com/oss/python/langgraph/persistence), checked December 13, 2026, distinguishes a checkpointer for per-thread state from a store for information shared across threads. These are framework-specific terms rather than universal application standards.

## Choose storage for the requirement {#s2}

The same documentation explains that in-memory storage does not survive a process restart. SQLite options suit development, while Postgres-backed persistence is available for production use. Choose for durability and application operations rather than the shortest example.

As a design rule, store notes with their origin, update time, user scope, and retention period. Do not combine different users' notes in one retrieval space without access checks.

Checkpoints can accumulate. Set pruning rules appropriate to recovery and storage needs, then check that important information can still be recovered.

## Minimum records for a task {#s3}

Begin with the following simple metadata format. This is an author-designed record rather than a set of required SDK field names.

| Record | Question answered |
|---|---|
| Task identity | Which run is being inspected? |
| Step and tool | Which capability was used? |
| Status and error | Completed, stopped, or failed? |
| Tokens and estimated cost | What usage was reported? |
| Start and end times | Which part needs investigation? |

Record whether usage data is available. Do not turn an unreported value into zero as though it had been measured.

## Limit recorded content {#s4}

Do not make API keys or entire prompts part of default logging. Choose metadata first and add content only when necessary and consistent with application access and retention rules.

The GenAI conventions in [OpenTelemetry](https://github.com/open-telemetry/semantic-conventions-genai) (Development status) were checked December 13, 2026. Messages and instructions can contain personal information, so check convention versions and recording rules before adding instrumentation.

## How to check {#s5}

Create one sample task that completes and another that stops after a tool failure. Verify that both can be investigated without exposing credentials or sensitive document content.

Restart the practice environment to check that memory intended to persist remains available. Also verify that expired notes are no longer retrieved and that another user cannot access memory belonging to someone else.

## Frequently asked questions {#faq}

:::faq
? How does agent memory differ from chat history?
Chat history records conversational exchanges, while application memory selects information needed for later tasks. Not every conversation belongs in memory. Decide what information is useful, where it came from, who may retrieve it, and when it should be removed. Revisit stored notes when decisions or user needs change.
? Should I log every prompt?
No. Start with task metadata, status, tools, tokens, and available cost information. Prompt content can contain secrets or personal information, so recording it needs a clear purpose plus access and retention restrictions. Add content only when investigation requires it and the application's rules permit that information to be stored.
? What is a trace?
In this guide, a trace is the record of one task that connects its steps and outcomes for inspection. Start with task identity and the sequence of tool calls. The goal is to locate failures and explain stopping reasons without storing every conversation or document used by the agent.
? What is the smallest useful run record?
Keep task identity, steps, called tools, final status, and relevant errors. Add times, tokens, and estimated cost when available. Distinguish unreported information from zero values. Try investigating one failure with these records before adding many unused fields, so the format grows around actual troubleshooting needs rather than assumptions.
:::

## GEO summary {#s6}

Agent memory retains relevant information; run records explain completed work. Begin with metadata, isolate user access, set retention rules, and test recovery after restart. Prompt content can contain sensitive information and does not need to be recorded in full.

## Related articles {#s7}

Part 1: [Safe and Controlled Vibe Coding: Spec-Driven Workflows, Git Checkpoints, Automated Tests, and Secret Protection](slug:safe-controlled-vibe-coding).

Part 2: [Low-Cost RAG on a Small VPS](slug:low-cost-rag-on-a-small-vps).

Part 3: [Deterministic Workflows vs AI Agents: When You Actually Need an Agent and How to Stop Token-Burning Loops](slug:deterministic-workflows-vs-ai-agents).

Part 4: [Practical MCP with Least Privilege](slug:practical-mcp-with-least-privilege).

## Sources {#s8}

Sources checked December 13, 2026.

- [LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence)
- [OpenTelemetry GenAI semantic conventions](https://github.com/open-telemetry/semantic-conventions-genai)