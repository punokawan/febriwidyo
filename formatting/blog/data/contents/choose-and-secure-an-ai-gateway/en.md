---
title: Choose and Secure an AI Gateway
lead: Compare three AI gateway architectures (Cloudflare AI Gateway, LiteLLM Proxy, OpenRouter), then apply seven security controls before the gateway goes to production.
heroAlt: Porcelain and glass illustration of a large padlock with a chip shield on a gateway box with four plugs connected by cables to cloud, database, layers, and code icons.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Series G complete
nextText: You have covered token prices, monitoring, model choice, and gateways. Continue to Series H for practical AI and ML foundations.
nextBtn: See Series H
nextHref: slug:series-practical-ai-ml-foundations
---

:::quick
## Quick summary

1. Add a gateway only when more than one service or team calls several models. For a single personal script, it is overkill.
2. Pick the architecture that fits your team: managed at the edge (Cloudflare), self-hosted (LiteLLM Proxy), or an aggregator (OpenRouter).
3. A gateway holds every provider key, so apply the seven security controls and patch routinely before production.
:::

An AI gateway is one door between your apps and many model providers. One door makes spend caps, caching, and auditing easier, but it is also an attractive target. All features, rates, and version numbers below were checked on 17 Dec 2026 and change quickly, so check the official pages in the sources section before you implement. This article continues [G2](slug:track-ai-usage-and-set-spending-caps), and the aggregator for beginners is covered in [F2](slug:model-gateways-openrouter-pros-and-cons).

## When you really need a gateway {#s1}

You need one when:

- more than one service or team calls several models;
- you want one place to issue virtual keys that carry budget limits;
- you want centralized caching and fallback;
- you must run personal data scanning (DLP) and central audit logs.

You do not need one yet if there is just one small script of your own. A spend brake in code ([G2](slug:track-ai-usage-and-set-spending-caps)) and separate keys are enough.

## Three gateway architectures {#s2}

Checked 17 Dec 2026.

### Managed at the edge: Cloudflare AI Gateway

Core features (caching, analytics, rate limiting, BYOK) are free on all Cloudflare plans. Built-in DLP is free with two standard profiles, Financial Information and National Identifier Numbers, and can be extended through Zero Trust DLP. Guardrails use `@cf/meta/llama-guard-3-8b` at Workers AI rates. Self-serve Unified Billing passes token prices through without markup, with a 5% top-up fee. Unified Billing (Cloudflare-managed credits) is limited to 200 requests per 60 seconds per account, shared by all gateways in that account. Going over returns HTTP 429 with code 2018. The limit does not apply when you use your own provider keys (BYOK). Source: Cloudflare documentation, checked Dec 18, 2026. There are also spend and model-access policies per identity or group.

### Self-hosted: LiteLLM Proxy

MIT licensed, supports 100 or more providers, and runs on your own infrastructure with PostgreSQL for virtual keys (`/key/generate`). Available controls: `models`, `allowed_routes`, and `allowed_ips` (HTTP `403` when the IP does not match). Tiered budgets (proxy, org, team, key, customer, tag) reject requests with a budget error. Check the exact status code in the documentation for the version you use. Guardrails run at `pre_call`, `during_call`, and `post_call`, with 40 or more integrations including Microsoft Presidio for personal data.

### Hosted aggregator: OpenRouter

The fastest route to many models without running a server. It has Workspace Budgets, Guardrails, and ZDR (zero data retention) controls per model group. The 5.5% card fee and BYOK details are covered in [F2](slug:model-gateways-openrouter-pros-and-cons).

![A porcelain matrix board with three columns labeled CLOUDFLARE AI GATEWAY, LITELLM PROXY and OPENROUTER, and four rows labeled COST, OPS, DLP and ZDR. The checkmarks and dots are decorative, not a product rating.](biaya4-2.webp)

Estimate: self-hosted LiteLLM Proxy for a small team (one container plus managed PostgreSQL or a VPS) typically adds $15 to $40 per month, plus about 2 to 4 hours per month for security updates. Opinion: if your team has no DevOps person who watches patches every week, choose a managed gateway over a self-hosted proxy exposed to the internet.

## Seven security controls before production {#s3}

1. **Never hand real provider keys to clients.** Apps only hold a virtual key limited by model and budget (`max_budget` and `budget_duration`).
2. **Lock down network access.** Admin endpoints and the master key must not be open to the internet. Use `allowed_ips`, a VPN, or mTLS.
3. **Separate `master_key` from inference keys** and rotate them regularly.
4. **Enable DLP or personal data redaction at `pre_call`**, so identity numbers, credit cards, or secrets never reach third-party providers.
5. **Limit logs that hold sensitive data.** Record token and cost metadata, and mask or disable storage of prompt and response bodies when the data is confidential.
6. **Prepare a fallback path if the gateway goes down**, so the gateway does not become a single point of failure.
7. **Patch routinely** and avoid custom code execution features you do not need.

**Where and which account: your own LiteLLM Proxy dashboard or admin API, using the master key.** An example of a strict virtual key policy (values and model names are examples only):

```json
{
  "key_alias": "prod-support-bot",
  "models": ["claude-sonnet-5-5", "gpt-6.2-sol"],
  "max_budget": 50.0,
  "budget_duration": "30d",
  "rpm_limit": 60,
  "allowed_ips": ["203.0.113.10/32"],
  "guardrails": ["pii-redact-pre-call"]
}
```

The three guardrail modes differ in timing: `pre_call` inspects and masks data before it goes to the model, `during_call` runs in parallel with the model call, and `post_call` filters the answer before it reaches the user.

![Four steps on a podium: a glass key VIRTUAL KEY, a coin and padlock IP & BUDGET CHECK, a glass gate PRE-CALL DLP and a server UPSTREAM MODEL.](biaya4-3.webp)

![Seven upright gold shields labeled VIRTUAL KEYS, PRIVATE ADMIN, KEY ROTATION, PRE-CALL DLP, LOG MASKING, FALLBACK and PATCHING.](biaya4-4.webp)

## 2026 security lesson: self-hosted gateways need strict patching {#s4}

Fact (checked 17 Dec 2026): `CVE-2026-40217` is a sandbox escape vulnerability that allows remote code execution on LiteLLM Proxy, through the custom guardrail test endpoint `POST /guardrails/test_custom_code`. Affected versions are `>= 1.81.8` and `< 1.83.10`. It was listed in the CISA KEV catalog in November 2026 and has been patched. Self-hosted operators should update to a patched release (version `1.83.10` or newer, per the affected-version limit above) and rotate all provider keys if the instance was ever exposed to the internet.

### How to check your gateway

1. Look at the LiteLLM version that is running and compare it with the official releases page.
2. Confirm that admin endpoints are only reachable from internal IPs or a VPN.
3. Call the gateway with a virtual key that lacks permission for a given model, and confirm the request is rejected.
4. Disable one provider route in a test environment, then confirm your app has a fallback path.

## Notes that change the decision {#s5}

- Security patch versions, the free Cloudflare Workers Logs limit (changed for new gateways since 24 Sep 2026), and enterprise features change quickly. Check the releases page and docs before production.
- A gateway stores the keys of every provider. If the master key or admin endpoint leaks, every provider account is at risk.

## Sources and attribution {#s6}

Official documentation (checked 17 Dec 2026).

- [developers.cloudflare.com: AI Gateway](https://developers.cloudflare.com/ai-gateway/)
- [developers.cloudflare.com: AI Gateway features](https://developers.cloudflare.com/ai-gateway/features/)
- [developers.cloudflare.com: AI Gateway pricing](https://developers.cloudflare.com/ai-gateway/reference/pricing/)
- [docs.litellm.ai: virtual keys](https://docs.litellm.ai/docs/proxy/virtual_keys)
- [docs.litellm.ai: users and budgets](https://docs.litellm.ai/docs/proxy/users)
- [docs.litellm.ai: guardrails quick start](https://docs.litellm.ai/docs/proxy/guardrails/quick_start)
- [github.com/BerriAI/litellm: releases](https://github.com/BerriAI/litellm/releases)
- [openrouter.ai: provider logging](https://openrouter.ai/docs/guides/privacy/provider-logging)

## FAQ {#faq}

:::faq
? Why is an AI gateway a high-value attack target?
A gateway stores the API keys of every provider and sees all the prompts and business data from many apps. If the admin endpoint or master key leaks, an attacker can drain every provider's quota and steal data. So keep admin access on a private network, use IP allowlists, and patch routinely.
? When is Cloudflare AI Gateway better than running LiteLLM Proxy myself?
Choose Cloudflare when you want caching, analytics, BYOK, and basic DLP profiles without running servers, PostgreSQL, and weekly patches. Choose self-hosted LiteLLM Proxy when compliance rules require all traffic, virtual keys, and logs to stay inside your own private network.
? What is the difference between pre_call, during_call, and post_call guardrails?
Pre_call guardrails inspect and mask sensitive data before the request leaves for the model, so leaks are prevented at the source. The during_call mode runs in parallel with the model call to save waiting time. The post_call mode filters the model's answer before it returns to the end user.
? What lesson should teams take from CVE-2026-40217 in LiteLLM Proxy?
It showed that custom code testing endpoints on a self-hosted gateway can open remote code execution when exposed. Operators should update to a patched version, restrict admin endpoints to internal IPs only, and rotate all provider keys if the instance was ever open to the internet.
:::
