---
title: Model Gateways (OpenRouter): Pros and Cons
lead: An honest look at OpenRouter as an AI model gateway: one API for hundreds of models, 5.5% credit fees, BYOK rules, automatic fallbacks, and ZDR trade-offs.
heroAlt: Porcelain illustration of an arched gateway with a glowing core, one thick glass pipe going in, five thin pipes leading out to five cubes, and a shield with a keyhole.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and the FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Next: F3
nextText: With the API side sorted, continue to F3: VPS Picks for AI Builders.
nextBtn: Read F3
nextHref: slug:vps-picks-for-ai-builders
---

:::quick
## Quick summary

1. OpenRouter gives you one API key and one balance for hundreds of models, but buying credits by card carries a 5.5% fee (minimum $0.80).
2. A gateway adds one network hop and one point of failure. ZDR (zero data retention) has limits you should read.
3. Use it to compare many models and prototype fast. For high-volume core traffic or very sensitive data, consider a direct provider API.
:::

A model gateway offers a shortcut: one door to many providers. This guide weighs the pros and cons for beginners and solo builders. Team-scale gateway architecture is covered in another series. All numbers were checked on 17 Dec 2026 and change quickly, so check the official OpenRouter docs before you decide. For direct providers, see [F1](slug:choosing-an-inference-api-provider-models-cost-limits).

## What you get from one OpenRouter door {#s1}

- One API key, one balance, and one OpenAI-compatible SDK format for hundreds of models across providers.
- Automatic fallback when one host has an outage.
- A credit limit per API key (`limit`, `limit_reset`).
- Routing selectors such as `:floor`, `:nitro`, and `provider.order`.

![Comparison diagram of the direct path, App to OpenAI, Claude, or Gemini, and the gateway path, App to OpenRouter to the provider, with the extra hop and fallback marked.](t2-2.webp)

## Hidden costs and trade-offs you must know {#s2}

### Credit purchase fees and BYOK

Standard token prices are passed through with no markup, but buying credits carries a fee: 5.5% for cards (minimum $0.80) and 5% for crypto. With BYOK (Bring Your Own Keys, using your own provider keys), usage is free up to $25,000 per month (measured at inference list prices). Above that, a 5% fee is deducted from your OpenRouter credit balance.

Estimate: for a small $20 per month bill, the 5.5% card fee is only about $1.10 per month. That is often worth the integration time saved while you are still trying many models.

Models labeled `:free` are limited to 50 requests per day by default, or 1,000 requests per day after buying at least 10 credits.

### Latency and a single point of failure

A gateway adds one network hop between your app and the model provider. If OpenRouter has an outage, every model is affected unless you keep a direct path as a backup (see [F14](slug:avoid-api-lock-in-plan-a-backup-provider)).

### Privacy and ZDR

OpenRouter groups endpoints into three: ZDR, Safety Retention, and Retention and Training. Some key limits according to the official docs (check OpenRouter's data policy page before relying on them):

- Every request, including ZDR ones, still goes through CSAM scanning in transit.
- The Batch API does not support ZDR.
- When ZDR is forced on, the built-in Web Search and Web Fetch tools are rejected.

ZDR can be forced through account privacy settings, Guardrails, or per request with `provider.zdr: true`.

![Comparison card of OpenRouter's three data policy levels: ZDR, Safety Retention, and Retention and Training.](t2-3.webp)

## A safe provider routing and ZDR example {#s3}

**Where and which account: API calls to OpenRouter from your own code, with your OpenRouter key in an environment variable.** The payload below pins the provider, turns off fallbacks, and forces ZDR. Fill in the model and provider names you need.

```json
{
  "model": "anthropic/claude-sonnet-5-5",
  "messages": [{ "role": "user", "content": "Summarize this paragraph in 3 points." }],
  "provider": {
    "order": ["Anthropic"],
    "allow_fallbacks": false,
    "data_collection": "deny",
    "zdr": true
  }
}
```

With `allow_fallbacks` set to `false`, the request fails if that provider is down, so choose this setting only when your data matters more than availability.

How to check: send one test request and confirm it succeeds, then match each `provider` field above against the Provider Routing and Provider Logging pages listed under Sources.

## When to use OpenRouter and when to go straight to the original provider {#s4}

| Criterion | Use OpenRouter | Use the direct API |
|---|---|---|
| Number of models | You swap between many models often | One main model |
| Volume | Small to medium | Large and steady |
| Data | Public or not sensitive | Confidential or under a compliance contract |
| Features | Common features are enough | You need the newest features not yet in the gateway |

Opinion: use OpenRouter when comparing many models, prototyping fast, or needing a ready-made fallback. Move high-volume core traffic or very sensitive data to a direct provider API, or to BYOK with a direct ZDR agreement.

![Quick decision matrix, Use OpenRouter or Use Direct API, based on four criteria.](t2-4.webp)

## Notes that change the decision {#s5}

- Card and BYOK fee percentages, the daily limit for free models, and the ZDR policy can change at any time. Check the official docs before topping up.
- If a BYOK key has a direct ZDR agreement with its provider, declare that status in the workspace settings so ZDR routing treats it correctly.

## Sources and attribution {#s6}

Official documentation (checked 17 Dec 2026).

- [openrouter.ai: FAQ](https://openrouter.ai/docs/faq)
- [openrouter.ai: BYOK](https://openrouter.ai/docs/guides/overview/auth/byok)
- [openrouter.ai: Provider routing](https://openrouter.ai/docs/guides/routing/provider-selection)
- [openrouter.ai: Provider logging](https://openrouter.ai/docs/guides/privacy/provider-logging)
- [openrouter.ai: Limits](https://openrouter.ai/docs/api_reference/limits)

## FAQ {#faq}

:::faq
? Are per-token prices higher on OpenRouter than calling providers directly?
On PayGo Standard, OpenRouter passes through underlying provider token prices with zero per-token markup. However, buying credits incurs a 5.5% fee with a $0.80 minimum for cards, or a 5% fee for crypto. Your effective spend therefore runs roughly five percent above direct provider billing.
? How does OpenRouter BYOK (Bring Your Own Keys) pricing work?
When you plug your own provider keys into OpenRouter, pay-as-you-go accounts include a free allowance of up to $25,000 per month measured at OpenRouter list prices. Usage beyond that monthly allowance incurs a 5% fee deducted from your OpenRouter credit balance. Remember to declare direct ZDR agreements on workspace keys.
? Does enabling ZDR on OpenRouter mean zero data is ever inspected or logged?
Enforcing ZDR restricts routing to endpoints that do not routinely store prompts or train on your data. Still, OpenRouter logs request metadata like token counts and latency, and screens traffic in flight for CSAM. In addition, Batch API does not support ZDR and web-search tools are blocked.
? When is calling a direct provider API better than using OpenRouter?
Call providers directly when your app relies heavily on one model at scale, needs brand-new native parameters immediately, or requires a direct compliance contract with a single vendor. Direct calls also remove an extra network hop, avoid a single gateway point of failure, and save the 5.5% credit purchase fee.
:::
