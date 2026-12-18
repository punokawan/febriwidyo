---
title: Free API Tiers: What You Can and Cannot Do
lead: Know the rules of free AI API tiers (Gemini, Groq, OpenRouter, Cloudflare) as of December 2026: daily quotas, data-training terms, and regional restrictions.
heroAlt: Porcelain illustration of a ticket labeled FREE TIER, a magnifying glass over small print, a daily quota gauge, and a data padlock shield.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and the FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Next: F6
nextText: Now that you know the free tier limits, continue to F6: A Small VPS for a Telegram Bot: Minimum Specs.
nextBtn: Read F6
nextHref: slug:small-vps-for-telegram-bot-minimum-specs
---

:::quick
## Quick summary

1. A free tier often means you pay with your data or with tight limits. On Gemini, prompts and responses on the free service may be used by Google to improve its products.
2. Use free tiers to learn with fake or public data. Do not send ID cards, contracts, customer data, or secret code.
3. Once personal data or outside users are involved, move to a paid tier with a spending cap.
:::

This guide covers ongoing free tiers with no credit card, not one-time promo credits (those are in [F4](slug:free-credits-and-ai-promos-read-the-terms-first)). Free quotas are the part that shrinks fastest: Groq's limits can change at any time. All numbers were checked on 17 Dec 2026 (Groq numbers: 18 Dec 2026) and change quickly, so open the official page on the day you use it.

## The golden rule of free tiers: free of money often means paid with data or tight limits {#s1}

There are two prices that never appear on an invoice: data privacy and quota stability. Providers can change both on short notice. That is why free tiers suit learning and prototypes, not a service other people rely on.

## A snapshot of 4 popular free tiers (checked 17 Dec 2026) {#s2}

| Tier | Main limits | What to watch for |
|---|---|---|
| Gemini API, Unpaid Services | No credit card, Flash, Flash-Lite, Gemma, and embeddings models. Quota per project, resets at midnight Pacific time. | Prompts and responses may be used to improve products and ML, including human review. Not allowed for apps aimed at users in the EEA, Switzerland, and the UK. |
| Groq Free Plan | As of 18 Dec 2026: 10 RPM and 100 RPD per model (main text model example: 8,000 TPM and 200,000 TPD), per organization, not per API key. | Your account's exact numbers appear in the Groq Console. |
| OpenRouter `:free` | 50 requests per day, rising to 1,000 once the account has bought at least 10 credits. | Many free hosts allow data retention or training. Check the endpoint's logging policy. |
| Cloudflare Workers AI Free | 10,000 Neurons per day with no credit card, resets at 00:00 UTC, stops automatically with no overage charge. | Some large models need a payment method (the Workers Paid plan or prepaid AI Gateway credits). From the free plan the API returns HTTP 403 with code 5035 (Cloudflare documentation, checked Dec 18, 2026). |

![Compact table of four free-tier providers, Gemini, Groq, OpenRouter free, and Cloudflare Workers AI, with daily limit and data policy columns, checked 17 Dec 2026.](t5-2.webp)

On Gemini, paid status applies when a project is linked to an active Cloud Billing account. Many API keys in one project still share one limit, so extra keys do not multiply your quota.

## What you can and cannot send to a free tier {#s3}

- **Can:** learning SDK syntax, prototypes with fake or public data, personal experiments with no personal data.
- **Cannot:** ID cards, work contracts, customer data, confidential company code, or serving busy production traffic, because quotas can change suddenly.

**Where and which account: your own application code, with no key inside the code.** The simple guard below rejects sensitive-looking patterns when using a free tier. The pattern is only an example and does not replace the habit of sorting your data.

```js
export function assertSafeForFreeTier(text, isFreeTier) {
  if (!isFreeTier) return;
  const sensitivePattern = /(\b\d{16}\b|BEGIN PRIVATE KEY|sk-[A-Za-z0-9_-]{20,})/i;
  if (sensitivePattern.test(text)) {
    throw new Error("Blocked: do not send secrets or ID numbers to a free API tier.");
  }
}
```

How to check: call the function with fake text containing `BEGIN PRIVATE KEY` and confirm it throws before any request is sent.

![Two-column visual list, Allowed on Free Tier with green checks and Never on Free Tier with red crosses.](t5-3.webp)

## When it is time to move to the cheapest paid tier ($5) {#s4}

Estimate: for personal learning at around 20 to 40 tries per day, free Gemini or Cloudflare's 10,000 Neurons per day is enough as long as the data is public sample data.

Opinion: once you handle personal data, work documents, or serve other people, moving to a paid tier with a spending cap (for example a $5 balance with a hard cap, see [F13](slug:set-api-spending-caps-and-usage-alerts)) is safer than risking a leak or a sudden block. The warning signs:

1. The app starts processing personal or business data.
2. There are outside users, especially from the EEA, Switzerland, or the UK on Gemini.
3. You need stable request limits.

![Warning-sign flow showing when to move from a free tier to a $5 prepaid balance with a hard cap.](t5-4.webp)

## Notes that change the decision {#s5}

- Free tier quotas and data policies can change at any time. Check the official page on the day you use it.
- Do not create many keys or accounts to get around quotas. Besides being ineffective, it risks violating the terms of service.

## Sources and attribution {#s6}

Official documentation (checked 17 Dec 2026).

- [aistudio.google.com: Terms](https://aistudio.google.com/docs/terms)
- [aistudio.google.com: Pricing](https://aistudio.google.com/docs/pricing)
- [console.groq.com: Rate limits](https://console.groq.com/docs/rate-limits)
- [openrouter.ai: Limits](https://openrouter.ai/docs/api_reference/limits)
- [developers.cloudflare.com: Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)

## FAQ {#faq}

:::faq
? Does Google use prompts sent to the Gemini API free tier to train models?
Yes. Under the official Gemini API terms, free-tier usage counts as Unpaid Services, meaning Google may use your prompts and responses to improve products and machine-learning systems, and human reviewers may read them. Never send confidential, personal, or regulated data until you link a paid Cloud Billing account.
? Can I multiply free API quotas by generating several API keys?
Usually no. Google Gemini enforces free-tier quotas at the project level, so multiple keys inside one project share the exact same limit. Groq enforces its December 2026 cap of 10 RPM and 100 RPD per organization across all keys and projects. Attempting to bypass free limits can also violate provider terms.
? What happens when I exceed Cloudflare Workers AI's 10,000 free daily Neurons?
On the Workers Free plan, you are not automatically charged any overage fee. Once your 10,000-Neuron daily allowance runs out, further inference calls fail until the counter resets at 00:00 UTC. That makes it safe from surprise bills during learning, though unsuitable for unpredictable production traffic.
? When should I move from a free API tier to a low-budget paid tier?
Switch to a paid tier with a hard spending cap as soon as your app handles real user data, serves external customers (especially in the EEA, UK, or Switzerland on Gemini), or needs dependable rate limits. Starting with $5 in prepaid credit protects privacy and prevents sudden quota disruptions.
:::
