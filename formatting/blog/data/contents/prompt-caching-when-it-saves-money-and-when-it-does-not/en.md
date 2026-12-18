---
title: Prompt Caching: When It Saves Money and When It Does Not
lead: Learn when prompt caching actually cuts AI costs across OpenAI, Claude, and Gemini: break-even math for 1.25x cache writes, 90% to 95% reads, and miss traps.
heroAlt: Porcelain illustration of three locked blocks on top as the fixed prefix, two blocks below as the changing message, a discount badge, and a glass hourglass.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and the FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Next: F1
nextText: Once caching makes sense, continue to F1: Choosing an Inference API Provider: Models, Cost, Limits.
nextBtn: Read F1
nextHref: slug:choosing-an-inference-api-provider-models-cost-limits
---

:::quick
## Quick summary

1. Prompt caching only matches a prompt prefix that is exactly identical. Put the fixed parts on top and the changing parts at the bottom.
2. Writing to the cache can cost more than plain input (1.25x to 2.5x). Savings show up from the second call that lands inside the cache lifetime.
3. Work out the break-even point before turning caching on for workloads that rarely repeat.
:::

Prompt caching is often called "automatic savings", yet it can raise your bill when used in the wrong place. This guide focuses on break-even math and prompt layout. Manual context trimming is already covered in [F8](slug:save-tokens-trim-context-before-sending). All rates were checked on 17 Dec 2026 and change quickly, so check the official pages before you decide.

## How a prefix cache works and why prompt order decides everything {#s1}

The provider stores prompt prefixes it has already processed. A later call whose prefix matches exactly, byte for byte, can read from the cache at a much lower price. One different character in the first line makes everything after it count as new.

The classic trap: the first line of the system prompt holds `Current time: 09:05:12` or a user ID. Every call then has a unique prefix, so there is never a hit.

A safe order:

1. Tool definitions (`tools`).
2. System prompt and fixed instructions.
3. Stable reference documents.
4. Conversation history.
5. Dynamic data and the new question, last.

On Claude the hierarchy is strict: `tools`, then `system`, then `messages`. Changing the `tools` definition invalidates the whole cache after it.

![Anatomy diagram of a prompt, Wrong with a timestamp on line one causing a red cache miss, and Right with tools, system, documents, then dynamic data at the end.](t9-2.webp)

## Write, read, and lifetime (TTL) rates on OpenAI, Claude, and Gemini {#s2}

As of 17 Dec 2026, the official docs say the following. Multipliers apply to the model's base input rate.

| | OpenAI (GPT-5.6 and later) | Claude | Gemini 4 |
|---|---|---|---|
| Cache write | 1.25x (30 minutes), 2.5x (12 hours) | 1.25x (5 minutes), 2x (1 hour) | 1.25x from 12 Jan 2027, minimum TTL 5 minutes |
| Cache read | Discount up to 95% | 0.05x (Opus 5.5, Sonnet 5.5), 0.025x (Fable 5.2), 0.1x (Haiku 5.5 and older models) | 95% discount (minimum prefix 4,096 tokens) |
| How to enable | `prompt_cache_options` and Prompt Cache Diagnostics | `cache_control: {"type": "ephemeral"}` at top level or explicit breakpoints | Implicit by default, `cache_control` to disable writes |

An OpenAI pricing example: for `gpt-6.2-sol`, input is $2.00 per MTok and a cache read is $0.10 per MTok. On Gemini 3 and 2.5, the read discount is stated as up to 90%.

**Change warning:** write multipliers, minimum token limits, and the effective date of the Gemini 4 pricing change (12 Jan 2027) may change. Re-check before relying on these numbers.

![Compact comparison table of OpenAI, Claude, and Gemini showing write multiplier, read discount, and lifetime, checked 17 Dec 2026.](t9-3.webp)

## When prompt caching costs more (work out the break-even) {#s3}

This is an illustrative calculation, not a real bill. Say writes cost 1.25x and reads cost 0.1x (the figure for Haiku 5.5 and older Claude models; on Opus 5.5 and Sonnet 5.5 the read multiplier is 0.05x, so two calls come to `1.25 + 0.05 = 1.30x`). One call with no hit loses 25%. Two calls inside the TTL window: `1.25 + 0.10 = 1.35x`, versus `2.00x` without caching, a 32.5% saving.

With a long TTL (write 2.0x or 2.5x), you need about 3 calls inside the lifetime to beat plain input.

**Where and which account: laptop or server, your own Node.js project.** The function below compares relative cost with and without the cache.

```js
export function compareCachingCost(callsWithinTtl, writeMultiplier = 1.25, readMultiplier = 0.1) {
  if (callsWithinTtl <= 0) return { noCache: 0, withCache: 0, savingsPct: 0 };
  const noCache = callsWithinTtl * 1.0;
  const withCache = writeMultiplier + Math.max(0, callsWithinTtl - 1) * readMultiplier;
  const savingsPct = ((noCache - withCache) / noCache) * 100;
  return { noCache, withCache: Number(withCache.toFixed(2)), savingsPct: Number(savingsPct.toFixed(1)) };
}
```

Estimate: an FAQ bot or coding agent that sends the same static context 10 times in 5 minutes can save roughly 75% to 85% of the input cost on the static part, depending on the length of the dynamic part and the output ratio. For one-off jobs with no repeats, turn off cache writes if the provider offers that option.

![Cumulative cost break-even chart: no cache as a straight line, 1.25x write dropping at the second call, and 2.5x write dropping at the third call.](t9-4.webp)

## 4 common traps that make the cache always miss {#s4}

1. **Dynamic data on top.** A timestamp, session ID, or user name in the opening line. Move it to the last user message.
2. **Tool order changes.** A tool list that is shuffled or reordered on each call destroys the prefix.
3. **Gaps longer than the TTL.** A call that arrives after the cache expires pays the write rate again.
4. **Prefix too short.** There is a minimum token count for caching, for example 4,096 tokens on Gemini 4. Short prompts never enter the cache.

Opinion: always put fixed instructions, the tool list, and reference documents at the very top. Put the current time and the new question at the very bottom.

How to check: send two requests in a row with the same prefix, then read the token usage fields in the response. Look for the number of tokens read from the cache and the tokens written to it. Field names differ by provider, so match them against the official docs. If cache-read tokens stay at zero, your prefix is not identical yet.

## Notes that change the decision {#s5}

- From 12 Jan 2027, Google's docs say Gemini 4 cache writes are billed at 1.25x. For one-off jobs with no repeats, turn off cache writes with `cache_control` so you keep paying 1.0x.
- Write multipliers and TTL differ by provider and by model. Do not copy one provider's numbers to another.

## Sources and attribution {#s6}

Official documentation (checked 17 Dec 2026).

- [developers.openai.com: Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching)
- [developers.openai.com: Pricing](https://developers.openai.com/api/docs/pricing)
- [platform.claude.com: Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [aistudio.google.com: Context caching](https://aistudio.google.com/docs/caching)

## FAQ {#faq}

:::faq
? When does prompt caching actually increase your AI API bill?
Prompt caching increases costs whenever each request has a unique prefix or arrives after the cache time-to-live expires. You end up paying the 1.25x to 2.5x cache-write rate repeatedly without getting the 90% to 95% read discount. For non-repeating one-off workloads, disable cache writes when your provider offers an opt-out parameter.
? Why does putting the current timestamp at the top of a system prompt break caching?
Prompt caches match identical token prefixes starting from the very first token. Placing a changing timestamp, random request ID, or reordered tool list at the top invalidates every token that follows and triggers a full cache miss. Keep static instructions and documents first, and append dynamic variables at the end.
? What changes in Google Gemini 4 caching starting January 12, 2027?
According to official Gemini documentation checked in December 2026, Gemini 4 cache writes are scheduled for billing at 1.25x the base input rate starting January 12, 2027, paired with a five-minute minimum lifetime and a 95% cache-read discount. Developers running single-turn non-repeating jobs can pass cache_control to skip new cache writes.
? How many requests does it take to break even on a 1.25x cache write?
At a 1.25x write multiplier and a 0.1x read multiplier (Haiku 5.5 and older models; 1.30x in total on Opus 5.5 and Sonnet 5.5), the initial request costs 25% more than an uncached call. On the very next matching request inside the cache lifetime, cumulative input cost drops to 1.35x instead of 2.00x, meaning a single cache hit already delivers net savings.
:::
