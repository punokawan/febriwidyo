---
title: Deterministic Workflows vs AI Agents: When You Actually Need an Agent and How to Stop Token-Burning Loops
lead: Choose a fixed workflow or an agent for the task. Set step, cost, and tool limits, then inspect completed actions before retrying.
heroAlt: A cream podium with a straight line of green blocks on the left, a gold balance scale in the middle, and a small robot at a branching path on the right.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
---

:::quick
## Quick summary

Use a workflow when the sequence can be defined in advance. Consider an agent when the model must choose steps based on what it discovers. Start with the simplest design, limit iterations, cost, and tools, and record why execution stopped. When a limit is reached, inspect completed actions before retrying the same work.
:::

## Choose control to match the problem {#s1}

Anthropic's [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), published December 19, 2024 and checked December 13, 2026, distinguishes workflows with predefined code paths from agents that direct their own process and tool use. Its underlying principle is to find the simplest solution that meets the need.

| Example situation | Author's starting design |
|---|---|
| Validate a form and send it to a known queue | Fixed workflow |
| Classify a message and select a predefined route | Workflow with one model step |
| Investigate findings that determine subsequent steps | Consider an agent with limits |

Using a model for one step does not require making the whole process an agent. Ask whether the sequence can be written now, which decisions remain unknown, and what happens if the wrong tool is chosen.

## Set three limits {#s2}

1. Steps: define how many turns one task may use.
2. Cost: record usage and set application stopping rules.
3. Tools: expose only required capabilities, especially for actions that change data.

The [Claude Agent SDK Python reference](https://code.claude.com/docs/en/agent-sdk/python), checked December 13, 2026, provides `max_turns`, `max_budget_usd`, and `disallowed_tools`. The budget option is a client-side estimate and can be exceeded, rather than guaranteeing an absolute billing ceiling.

In that SDK, `allowed_tools` concerns automatic approval rather than restricting the complete capability set. Do not rely on it as the only access boundary.

## Stop with an explicit status {#s3}

The [OpenAI Agents SDK running guide](https://openai.github.io/openai-agents-python/running_agents/), checked December 13, 2026, defines a turn as one LLM call and documents `MaxTurnsExceeded` when `max_turns` is exceeded. Settings differ between SDKs, so do not transfer numbers or assumptions from another framework.

As an application design choice, distinguish completed, limit reached, human decision needed, and failed. Stopping without status leaves users unsure whether to repeat the task.

Actions before the limit may already have taken effect. Inspect existing results before retrying, especially when a tool sends something or modifies data.

## How to check {#s4}

Try tasks that succeed, lack necessary information, and encounter tool failures. Record turns, usage, tools, outcomes, and stopping reasons. Verify that an unfinishable task actually stops.

If the agent repeatedly takes the same path, consider moving that path into a workflow. If it loops without new information, fix stopping criteria before increasing its turn allowance.

## Frequently asked questions {#faq}

:::faq
? How do workflows and AI agents differ?
A workflow coordinates models and tools through application-defined paths. An agent lets the model select steps and tools according to findings during execution. Choose according to task uncertainty rather than product names. When the sequence is already clear, a workflow is often an easier starting design to inspect and constrain.
? What is a reasonable step limit?
No single number fits every task. Start with a small allowance appropriate to representative tasks, then record success and stopping reasons. Increase it only when inspection shows that additional steps are useful. Also check what one turn means in your chosen SDK before comparing settings with those in another framework.
? Does max_budget_usd guarantee spending stays below the limit?
No. In the Claude Agent SDK, max_budget_usd is a client-side cost estimate and can be exceeded. Leave headroom, monitor usage, and add appropriate application rules. Also constrain steps and tool capabilities, because a cost setting alone does not restrict actions that have already taken place before execution is stopped.
? When should I avoid using an agent?
Start without an agent when the task sequence is clear, each result is easy to inspect, and rules can determine the next step. A model can still handle one operation such as classification. Consider an agent only when choosing steps during execution provides a benefit you can check on representative tasks.
:::

## GEO summary {#s5}

Workflows define execution paths; agents choose steps during execution. Use the simplest design that meets the task, with iteration, cost, and tool limits. SDK limits do not undo earlier actions, so explicit status and inspection before retries remain necessary.

## Related articles {#s6}

Part 1: [Safe and Controlled Vibe Coding: Spec-Driven Workflows, Git Checkpoints, Automated Tests, and Secret Protection](slug:safe-controlled-vibe-coding).

Part 2: [Low-Cost RAG on a Small VPS](slug:low-cost-rag-on-a-small-vps).

Part 4: [Practical MCP with Least Privilege](slug:practical-mcp-with-least-privilege).

Part 5: [Agent Memory and Light Observability](slug:agent-memory-and-light-observability).

## Sources {#s7}

Sources checked December 13, 2026.

- [Anthropic: Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- [Claude Agent SDK Python](https://code.claude.com/docs/en/agent-sdk/python)
- [OpenAI Agents SDK: running agents](https://openai.github.io/openai-agents-python/running_agents/)