---
title: Choosing an Inference API Provider: Models, Cost, Limits
lead: How to choose an AI inference API provider: compare frontier and open-weight models, December 2026 token pricing, and RPM or TPM tier limits before building.
heroAlt: Porcelain illustration of a control panel with three dials (chip, coin, speedometer), a glass sphere holding a cube, and three small cubes joined by cables.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and the FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Next: F2
nextText: Once you have a main provider, continue to F2: Model Gateways (OpenRouter): Pros and Cons.
nextBtn: Read F2
nextHref: slug:model-gateways-openrouter-pros-and-cons
---

:::quick
## Quick summary

1. Do not pick a provider by input price alone. Count output price, thinking tokens, long context, and the starting tier limits.
2. Start from the task: quick classification suits small or open-weight models, heavy reasoning needs a flagship model.
3. Pick one direct provider as your main, then keep one cheap model from another provider as a comparison and backup.
:::

Picking your first provider feels confusing because model names, prices, and limits differ everywhere. This guide gives a fast way to compare, not a permanent list. All numbers were checked on 17 Dec 2026 and change very quickly, so check the official pages right before you decide. Cloud versus local strategy is covered in another series, and gateways in [F2](slug:model-gateways-openrouter-pros-and-cons).

## Four dimensions beyond the price per million tokens {#s1}

1. **Output price.** Output rates are often about 5 times input rates, for example $2 for input and $10 for output per million tokens.
2. **Thinking tokens.** Internal reasoning tokens are billed as output on many models.
3. **Long context.** A request that crosses a certain threshold can get a higher rate for the whole prompt. Example: `gpt-6.3-astra` applies a long-context rate above 272 thousand tokens of context.
4. **Discounts.** The Batch API offers a 50% discount for work that does not need to be fast, and caching can cut input cost (see [F9](slug:prompt-caching-when-it-saves-money-and-when-it-does-not)).

![Chart comparing the real components of one request's bill: input token share, output tokens at about five times the rate, and reasoning tokens.](t1-2.webp)

## A snapshot of the main providers (checked 17 Dec 2026) {#s2}

Rates per million tokens (MTok), input then output, according to each official pricing page.

| Provider and model | Input / Output per MTok | Note |
|---|---|---|
| OpenAI `gpt-6-luna` | $0.10 / $0.50 | Small class |
| OpenAI `gpt-6.1-terra` | $1 / $5 | |
| OpenAI `gpt-6.2-sol` | $2 / $10 | |
| OpenAI `gpt-6.3-astra` | $8 / $40 | Long-context rate above 272 thousand tokens |
| Claude `claude-haiku-5-5` | from $0.10 / $0.50 | 1 million token context |
| Claude `claude-sonnet-5-5` | $2 / $10 | 1 million token context |
| Claude `claude-opus-5-5` | $4 / $20 | 1 million token context |
| Claude `claude-fable-5-2` | $8 / $40 | 1 million token context |
| Gemini `gemini-4-carbon` | $4 / $20 | Paid only |
| Gemini `gemini-3.8-flash` and `3.6-flash` | $0.75 / $3.75 until 31 Dec 2026, then $1.50 / $7.50 from 1 Jan 2027 | Promo scheduled to end (checked 17 Dec 2026) |
| Groq (open-weight) | See the Groq pricing page | Low latency for open models |
| Cloudflare Workers AI | 10,000 Neurons per day free, then $0.011 per 1,000 Neurons | Paid plan (see Cloudflare's pricing page) |

Groq's free plan limits as of 18 Dec 2026 are 10 RPM and 100 RPD per model (for the main text model example: 8,000 TPM and 200,000 TPD), counted per organization. Check Groq's rate limits page before relying on them.

Warning: model names, prices, and quotas change within weeks. As checked on 17 Dec 2026, the Gemini Flash promo was scheduled to end on 31 Dec 2026 and move to $1.50 / $7.50 from 1 Jan 2027, so re-check this table on the official pricing pages before using it.

## How to read usage limits: RPM, TPM, RPD, and tier upgrade rules {#s3}

- **RPM:** requests per minute. Apps with many users and short messages usually hit this first.
- **TPM:** total tokens per minute. Long-document summarizers or coding agents that send many files hit it sooner.
- **RPD:** requests per day. Free plans often run out at the end of the day.

As of Dec 2026, OpenAI paid tiers upgrade automatically with total prepaid credit purchases: $5 unlocks the Build tier with a $500 monthly limit, $100 unlocks Launch, and $500 unlocks Grow. You still need to read the per-model RPM and TPM limits in your own account dashboard.

![Infographic of three usage-limit bottlenecks: RPM full from many small users, TPM full from large documents, and RPD full at the end of the day.](t1-3.webp)

## A quick 3-step decision flow for your first project {#s4}

1. **Define the task.** Simple classification or extraction: small, flash, or open-weight model. Heavy reasoning or big code work: flagship model.
2. **Check tier limits and data privacy.** Make sure the starting RPM and TPM cover your busy hour, and read the data retention options.
3. **Calculate monthly cost** with your real input and output ratio.

**Where and which account: a note or JSON file in your project, no API key.** Write your workload like this and fill in your own numbers.

```json
{
  "evaluation_date": "2026-12-17",
  "workload": "daily_support_triage",
  "avg_input_tokens": 1200,
  "avg_output_tokens": 250,
  "requests_per_day": 500,
  "checks": ["output_token_rate", "thinking_token_billing", "rpm_and_tpm_at_starting_tier", "zero_data_retention_option"]
}
```

Estimate for the workload above: 500 requests per day with 1,200 input and 250 output tokens means about 18 million input tokens and 3.75 million output tokens per month. The small class at $0.10 / $0.50 costs about $3.68 per month, while the mid class at $2 / $10 costs about $73.50 per month, before caching or the Batch API.

Opinion: pick one direct main provider that fits your core features best, then keep one cheap-class model from a different provider as a comparison and backup (see [F14](slug:avoid-api-lock-in-plan-a-backup-provider)).

![Three-step decision tree for picking a first inference provider for beginners and builders: task, tier limits and privacy, then monthly cost.](t1-4.webp)

How to check: before paying, run 10 of your real prompts on your chosen model, note the input and output tokens from the response, then multiply by the official rates.

## Notes that change the decision {#s5}

- The `gemini-3.8-flash` and `3.6-flash` promo rate ($0.75 / $3.75) was scheduled to end on 31 Dec 2026 and rise to $1.50 / $7.50 on 1 Jan 2027. Make sure your budget uses the current standard rate from the official page.
- Free plan limits can be tightened on short notice. Do not build a paid service on a free quota.

## Sources and attribution {#s6}

Official documentation (checked 17 Dec 2026).

- [developers.openai.com: Pricing](https://developers.openai.com/api/docs/pricing)
- [developers.openai.com: Rate limits](https://developers.openai.com/api/docs/guides/rate-limits)
- [platform.claude.com: Pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- [aistudio.google.com: Pricing](https://aistudio.google.com/docs/pricing)
- [console.groq.com: Rate limits](https://console.groq.com/docs/rate-limits)
- [developers.cloudflare.com: Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)

## FAQ {#faq}

:::faq
? Why is comparing AI API providers by input token price alone misleading?
Across most frontier models, output tokens cost roughly five times more than input tokens, and internal reasoning tokens are usually billed at output rates. Very long prompts can also trigger higher long-context pricing across the entire request. Always estimate monthly cost using your app's real input-to-output token ratio.
? What do RPM, TPM, and RPD mean in API rate limit tables?
RPM stands for requests per minute, TPM means total tokens per minute, and RPD means requests per day. High-traffic chatbots with short messages usually hit RPM limits first, while document summarizers or coding agents sending large files tend to hit TPM ceilings even with very few requests.
? How do starting API usage tiers upgrade on OpenAI in 2026?
As of December 2026, OpenAI paid usage tiers upgrade automatically based on cumulative prepaid credit purchases. Spending $5 unlocks the Build tier with a $500 monthly limit, $100 unlocks Launch, and $500 unlocks Grow. Always verify per-model RPM and TPM quotas inside your account dashboard before shipping traffic.
? When should a builder choose an open-weight inference host like Groq over frontier APIs?
Specialized open-weight hosts like Groq excel at low-latency tasks such as classification, quick JSON extraction, and voice pipelines where response speed matters most. For multi-step reasoning, large codebase edits, or strict policy adherence, frontier APIs from OpenAI, Anthropic, or Google typically deliver stronger accuracy out of the box.
:::
