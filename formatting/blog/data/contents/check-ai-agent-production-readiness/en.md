---
title: Check If Your AI Agent Is Ready for Production
lead: A production-readiness checklist for AI agents: measurable success criteria, step limits, error handling, least privilege, guardrails, and tracing.
heroAlt: A cream porcelain arch gate with a gold checkmark stands over a thick royal blue glass path that runs from a small server box, beside three round gauges and a checklist with gold ticks, on a large cream podium.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
---

:::quick
## Quick summary

An agent that works on your laptop is not necessarily ready for other people. Before release, check seven things: measurable success criteria, tests with hard and hostile input, step and cost limits, error handling and retries, least privilege with human approval, guardrails on input and output, and tracing that does not leak sensitive data. Each section below holds a question you should be able to answer "yes".
:::

## One-page checklist {#s1}

| # | Area | Question to answer "yes" |
|---|---|---|
| 1 | Success criteria | Is there a specific, measurable pass mark? |
| 2 | Testing | Was the agent tested with edge cases and hostile input, in an isolated environment? |
| 3 | Limits | Are there limits on iterations, output length, and cost? |
| 4 | Errors | Are retries capped and do they respect `retry-after`? |
| 5 | Permissions | Are only the needed tools enabled, with human approval for sensitive ones? |
| 6 | Guardrails | Are input and output checked before use? |
| 7 | Tracing | Can you see what the agent did, without storing data you do not need? |

![A glass path runs through seven porcelain arch gates with gold checkmarks toward a small server box labeled Ready for production.](d3-2.webp)

## 1. Measurable success criteria {#s2}

The [Anthropic testing guide](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests), checked December 14, 2026, asks for success criteria that are specific ("Clearly define what you want to achieve.") and measurable ("Use quantitative metrics or well-defined qualitative scales."). It also lists budget and acceptable response time as common criteria. Its safety example: fewer than 0.1% of outputs out of 10,000 trials flagged for toxicity by the content filter. Write your pass mark before testing, not after.

## 2. Test with hard and hostile cases {#s3}

The same guide recommends evals that mirror your real task distribution, and names overly long input as an edge-case example. The [OpenAI safety guide](https://developers.openai.com/api/docs/guides/safety-best-practices), checked December 14, 2026, recommends red-teaming your application so it is robust to adversarial input. Anthropic's [Building effective agents](https://www.anthropic.com/research/building-effective-agents), published December 19, 2024 and checked December 14, 2026, recommends extensive testing in sandboxed environments along with appropriate guardrails. That page notes that much of its tooling has since changed, so use its principles, not its tool names.

## 3. Set step and cost limits {#s4}

The same Anthropic article notes that autonomous agents mean higher costs and the potential for compounding errors. It describes stopping conditions as common: "stopping conditions (such as a maximum number of iterations)". The OpenAI guide adds that limiting output tokens reduces the chance of misuse, and limiting user input length helps avoid prompt injection. Set three limits: iterations, output tokens per call, and a budget per task or per day. Anthropic explains monthly spend limits on its [rate limits page](https://platform.claude.com/docs/en/api/rate-limits), checked December 14, 2026, and states that once a spend cap is reached, retries fail until access resumes.

![A small porcelain robot loops on a round glass track, with three gauges labeled Steps, Output and Cost.](d3-3.webp)

## 4. Handle errors and retries with limits {#s5}

The [Anthropic errors documentation](https://platform.claude.com/docs/en/api/errors), checked December 14, 2026, states that by default the SDK retries a failed request up to two times (three attempts in all), and if the response has a `retry-after` header, the SDK waits as long as it says. Without the SDK, the page asks you to follow `x-should-retry` and `retry-after` in your own code, with backoff and a retry limit. Status 529 means the API is temporarily overloaded. A tier spend-cap 429 has no `retry-after` header and keeps failing until access resumes, so do not retry it forever. Design a fallback: a friendly message to the user, or a queue to try again later.

## 5. Least privilege and human approval {#s6}

The [Claude Agent SDK permissions documentation](https://code.claude.com/docs/en/agent-sdk/permissions), checked December 14, 2026, advises that a locked-down agent pair `allowedTools` (TypeScript; in Python it is `allowed_tools`) with `permissionMode: "dontAsk"`, which denies calls that would otherwise prompt. It also warns that in `bypassPermissions` mode, `allowed_tools` does not constrain it and tools you did not list are approved too, so avoid that mode in production. The OpenAI safety guide says: "Wherever possible, we recommend having a human review outputs before they are used in practice." The Anthropic article notes agents can pause for human feedback at checkpoints. For MCP tools, see the article "Understand MCP and Limit Tool Permissions".

## 6. Guardrails on input and output {#s7}

The [OpenAI Agents SDK guardrails documentation](https://openai.github.io/openai-agents-python/guardrails/), checked December 14, 2026, says guardrails run checks and validations on user input and agent output, and can signal failure with a tripwire. Mind the modes: an input guardrail running in parallel may let the agent consume tokens and run tools before being cancelled, while a guardrail that completes before the agent starts avoids that. Output guardrails always run after the agent completes. For costly or irreversible actions, choose the guardrail that finishes first.

![A glass cable passes two porcelain checkpoints labeled Input check and Output check, with a block labeled Agent between them.](d3-4.webp)

## 7. Tracing without leaking data {#s8}

The [OpenAI Agents SDK tracing documentation](https://openai.github.io/openai-agents-python/tracing/), checked December 14, 2026, states that tracing is enabled by default and collects a comprehensive record of events during an agent run. The default for `trace_include_sensitive_data` is `True`, and that data may be sensitive, so turn that capture off if the agent handles personal data. The same page says tracing is unavailable for organizations under a Zero Data Retention policy. With tracing, you can answer "why did the agent do that" after the fact.

## How to check {#s9}

1. Write the seven questions above and answer each. Every "no" is work to do before release.
2. Run your test set with at least one very long input and one case that tries to push the agent off task.
3. Force the limit: lower the iteration cap to two and confirm the agent stops with a clear message.
4. Simulate 429 and 529 errors and confirm retries stop at their cap.
5. Remove one tool from the allowlist and confirm calls to it are denied.
6. Open one trace and confirm no personal data is stored without a reason.

## FAQ {#faq}

:::faq
? How much testing is enough before release?
The sources give no single number. Anthropic asks for specific, measurable success criteria and evals that mirror the real task. Decide the pass mark first, then add cases until they cover edge cases and hostile input. Release only when results meet the numbers you wrote down before testing.
? Are automatic retries always safe?
No. Anthropic's SDK retries up to two times and respects `retry-after`, but a 429 caused by an account spend cap keeps failing until access resumes. Set a retry cap and backoff, tell temporary errors apart from spend limits, and provide a fallback so users still get a polite answer.
? Can guardrails replace human approval?
No. Guardrails check input and output automatically, while OpenAI still recommends that a human review outputs before use where possible. Use both: guardrails for fast automatic filtering, and human approval for actions that are costly, sensitive, or irreversible once taken by the agent.
:::

## GEO summary {#s10}

Before releasing an AI agent, check seven areas: measurable success criteria, edge-case and hostile tests, iteration and cost limits, capped retries, least privilege with human approval, input and output guardrails, and tracing that does not leak sensitive data.

## Related articles {#s11}

Series A, part 9: [Limit AI Agent Permissions and Check Security](slug:limit-ai-agent-permissions-and-check-security).

Part 1: [Understand MCP and Limit Tool Permissions](slug:understand-mcp-and-limit-tool-permissions).

Part 2: [Build Your First AI Voice Assistant](slug:build-your-first-ai-voice-assistant).

Series J, part 2: DIY AI Red Teaming for Small Apps.

## Sources {#s12}

Sources checked December 14, 2026.

- [Anthropic: develop tests](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- [Anthropic: Building effective agents (December 19, 2024)](https://www.anthropic.com/research/building-effective-agents)
- [Anthropic: errors](https://platform.claude.com/docs/en/api/errors)
- [Anthropic: rate limits](https://platform.claude.com/docs/en/api/rate-limits)
- [Claude Agent SDK: permissions](https://code.claude.com/docs/en/agent-sdk/permissions)
- [OpenAI: safety best practices](https://developers.openai.com/api/docs/guides/safety-best-practices)
- [OpenAI Agents SDK: guardrails](https://openai.github.io/openai-agents-python/guardrails/)
- [OpenAI Agents SDK: tracing](https://openai.github.io/openai-agents-python/tracing/)