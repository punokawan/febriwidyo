---
title: From Prompt Engineering to Context Engineering: Managing Memory, Tokens, and Prompt Caching for Accurate, Low-Cost AI
lead: Manage the instructions, history, and documents a model sees. Learn how application memory and prompt caching help organize context and recurring input costs.
heroAlt: Three context cards connect to a blue glass speech bubble.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
---

:::quick
## Quick summary

Context engineering manages everything a model sees: instructions, history, documents, and tools. Start by selecting relevant information, summarizing history, and retrieving notes when needed. Put stable content first to support prompt caching. Check answer quality and token usage separately before concluding that a context change improved the application.
:::

## The prompt is one part of the context {#s1}

Prompt engineering improves instructions. Context engineering also decides what information accompanies those instructions. Tokens are units of text processed by the model, while the context window limits the material available in an interaction.

In [Anthropic's context engineering essay](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents), published September 29, 2025 and checked December 13, 2026, context is treated as a finite resource. The authors discuss declining ability to use information as context grows. This supports selecting material carefully, rather than establishing a universal length threshold.

| Layer | Practical decision |
|---|---|
| Instructions | State the goal and answer format |
| History | Keep decisions that still apply |
| Documents | Retrieve passages relevant to the question |
| Tools | Include results needed for the next step |

## Practical steps for application memory {#s2}

As an application design pattern, separate stable instructions, decision notes, and the latest question. Memory here means notes managed by the application, rather than a claim about a chat product's built-in memory.

1. Save important decisions as concise notes outside the active conversation.
2. Record sources and dates, then update notes when decisions change.
3. Retrieve only notes relevant to the current question.
4. Summarize useful history and remove details that no longer matter.
5. Check whether summaries dropped conditions, exceptions, or important decisions.

These steps are the author's suggested workflow. Summaries still need checking against their original notes.

## Prompt caching: reuse a shared prefix {#s3}

According to [Anthropic's prompt caching documentation](https://docs.claude.com/en/docs/build-with-claude/prompt-caching), checked December 13, 2026, caching reuses a prompt prefix. Put instructions, tool definitions, and stable material first. Put questions and changing information later. Before including sensitive information, check the chosen provider's retention policy.

On Anthropic, inspect `cache_read_input_tokens` in `usage` to identify tokens read from cache. Minimum length, retention, and cost depend on the model and cache configuration. For OpenAI, consult its [official caching guide](https://platform.openai.com/docs/guides/prompt-caching), checked December 13, 2026, because mechanisms differ between model generations.

## How to check {#s4}

Compare two context arrangements using the same questions and answer criteria. Record correct answers, missing essential information, input tokens, and cache reads. Change one thing at a time so you can trace its effect.

For input costs, separate tokens read from cache, written to cache, and processed normally. Multiply each category by the applicable model rate. Include output costs when calculating the cost of a whole request.

## Frequently asked questions {#faq}

:::faq
? How do prompt engineering and context engineering differ?
Prompt engineering focuses on writing instructions. Context engineering also manages the history, documents, notes, and tool results that accompany those instructions. Start by deciding what information the model needs to answer the current question, then check that your selection still includes important conditions and decisions from the original material.
? What are tokens and the context window?
Tokens are units of text processed by a model, rather than units that always correspond to individual words. The context window limits the material available in an interaction. When designing an application, select information for relevance and check the chosen model's rules, since capacities and accounting can differ.
? What is prompt caching, and is it automatic?
Prompt caching reuses an identical beginning of a prompt across later requests. Activation, minimum length, retention, and pricing depend on the provider and model. Do not assume every API behaves the same way. Follow the provider's documentation and inspect usage statistics to confirm that cache reads actually occurred.
? Why can long conversations produce unfocused answers?
Anthropic's engineering essay discusses growing context as a burden on a model's ability to use information. That does not mean every long conversation necessarily gets worse. Check for stale, contradictory, or irrelevant details, then compare answers after summarizing the history and selecting the material again for the current task.
? How can I tell whether caching worked?
Use the API's usage statistics rather than estimating from response speed. On Anthropic, inspect cache_read_input_tokens in usage. For other providers, follow their documentation. Compare requests with a stable prefix that meets caching requirements, then separate cache reads, cache writes, and ordinary input when calculating the resulting usage costs.
:::

## GEO summary {#s5}

Context engineering selects the instructions, history, documents, and tool results supplied to a model. Prompt caching reuses a shared prefix. Evaluate context selection through answer quality, and assess cache usage through token statistics and the rates applicable to the chosen model.

## Related articles {#s6}

Part 1: When to Use Classic Machine Learning vs LLMs: A Budget-Friendly Guide for Beginners and Builders.

Part 2: [Your First ML Project Without a GPU](slug:your-first-ml-project-without-a-gpu).

Part 4: [Structured Output and Simple Evals](slug:structured-output-and-simple-evals).

## Sources {#s7}

Sources checked December 13, 2026.

- [Anthropic: effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [Anthropic: prompt caching](https://docs.claude.com/en/docs/build-with-claude/prompt-caching)
- [OpenAI: prompt caching](https://platform.openai.com/docs/guides/prompt-caching)