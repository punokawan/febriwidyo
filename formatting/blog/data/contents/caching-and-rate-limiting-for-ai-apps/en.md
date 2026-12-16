---
title: Caching and Rate Limiting for AI Apps and Agents
lead: Learn HTTP caching, Anthropic, Gemini, and OpenAI prompt caching rules as of Dec 9, 2026, plus fixed and sliding rate limits to control AI app costs safely.
heroAlt: Soft 3D clay illustration of a traffic gate on the left, three layered green cache shelves in the center with fast shortcut arcs, and a calm AI service orb on the right.
ctaTitle: Is your design in order?
ctaText: Match your result against the final checklist before moving on to SD5.
ctaBtn: Open the checklist
ctaHref: #s6
nextTitle: Continue to SD5
nextText: Once the checklist is complete, continue to SD5: Task Queues and Async Workers for AI Agents.
nextBtn: Review the checklist
nextHref: #s6
---

:::quick
## Quick summary
1. Separate three caching layers before writing code: HTTP cache for deterministic responses, gateway cache for exact-match model replies, and prompt caching for static AI prefixes.
2. Any response containing user-specific data must return `Cache-Control: private` or `no-store` so shared caches never leak account data.
3. As of Dec 9, 2026, prompt caching rules vary by provider (Anthropic starts at 512 tokens on 5.5 models, Gemini 4 is implicit-only from 4,096 tokens at 95% off, OpenAI GPT-5.6+ starts at 1,024 tokens).
4. Place static system instructions, tool schemas, and reference documents at the start of the prompt so prefixes stay identical across calls.
5. Enforce rate limits with a sliding window (plus per-user token budgets) and return `429 Too Many Requests` with a clear `Retry-After` header.
:::

Build one layer at a time. Each step below gives a local template and a concrete completion check.

## 0. Map requests and classify data {#s1}

### 0.1 Separate three cache layers

HTTP caches store responses for browsers or proxies. Gateway caches reuse exact-match answers. Prompt caches reuse input prefixes while allowing different user questions to produce different answers. Classify public and private endpoints before enabling caches. Cookies alone do not make a response private; use `private, no-store` for personal responses.

[RFC 9111](https://www.rfc-editor.org/rfc/rfc9111.html), checked 9 December 2026.

:::command title="Local project, project owner account, template to adapt."
```
# Cache Policy Map (Template)
# Classify every endpoint before enabling proxy or gateway caching

| Endpoint | Contains User Data? | Cache Layer | Cache-Control Header | Notes |
|---|---|---|---|---|
| GET /api/v1/catalog | No | HTTP + CDN | public, max-age=300 | Static catalog data |
| GET /api/v1/profile | Yes | None (Private) | private, no-store | Never store in shared cache |
| POST /api/v1/ai/faq | No | AI Gateway | no-store (browser) | Exact-match FAQ via gateway TTL |
| POST /api/v1/ai/agent | Yes | Prompt Prefix | private, no-store | Cache static system/tools only |
```
:::

:::success
Every endpoint has a cache policy and an identified data owner.
:::

## 1. Configure HTTP and gateway caches {#s2}

### 1.1 Start with deterministic responses

Set HTTP headers at the reverse proxy covered in A4. Cloudflare AI Gateway uses exact-match SHA-256 hashing and caching is disabled by default. `cf-aig-cache-ttl` sets TTL, `cf-aig-skip-cache` bypasses caching, and `cf-aig-cache-status` reports HIT or MISS. The sample custom key belongs to one fixed FAQ only; never share it across different questions.

[Cloudflare AI Gateway caching](https://developers.cloudflare.com/ai-gateway/features/caching/), checked 9 December 2026.

:::command title="Local project, project owner account, template to adapt."
```
# Example request using Cloudflare AI Gateway cache headers (checked Dec 9, 2026)
# Replace placeholder URL and environment variables with your own gateway configuration
curl -i "https://gateway.example.com/v1/chat/completions" \
  -H "Authorization: Bearer ${AI_API_KEY}" \
  -H "Content-Type: application/json" \
  -H "cf-aig-cache-ttl: 300" \
  -H "cf-aig-cache-key: faq-billing-v1" \
  -d '{
    "model": "example-model",
    "messages": [
      {"role": "system", "content": "Answer billing FAQ concisely."},
      {"role": "user", "content": "How do I download my invoice?"}
    ]
  }'
```
:::

:::success
Inspect headers on identical requests within the TTL, then confirm private paths bypass response caching.
:::

![Soft 3D clay diagram of three caching layers from left to right, with a separate locked lane below showing private user data bypassing shared caches.](2026-12-09-sd4-isi-1-tiga-lapis-cache-privat-v1.webp)

## 2. Arrange static prompt prefixes {#s3}

### 2.1 Compare providers before estimating costs

Keep tools, instructions, and stable documents first, followed by the user question. Do not put timestamps or request IDs at the start of a prefix. The example payload requires real static content rather than the short placeholder. Inspect `cache_creation_input_tokens` and `cache_read_input_tokens`, rather than treating a successful response as evidence of a cache hit.

[Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), checked 9 December 2026.

| Provider | Minimum prefix | Retention and cost as of 9 December 2026 |
|---|---|---|
| Anthropic 5.5 | 512 tokens | 5 minutes: write 1.25x; 1 hour: write 2x; read 0.05x on Opus/Sonnet, 0.1x on Haiku |
| Gemini 4 | 4,096 tokens | Implicit only; 95% read discount; no write/storage fee; retention best effort |
| OpenAI GPT-5.6+ | 1,024 visible tokens | 30m: write 1.25x; 12h in Responses: write 2.5x; read depends on model |

[Gemini documentation](https://ai.google.dev/gemini-api/docs/caching) and [OpenAI documentation](https://developers.openai.com/api/docs/guides/prompt-caching), checked 9 December 2026.

**Simulation:** 10,000 daily calls with 2,000 static and 200 dynamic tokens consume 22,000,000 input tokens without caching. With one 1.25x write and 9,999 reads at 0.05x, the equivalent input cost is 3,002,400 base-rate tokens. This excludes output, assumes every later prefix hits, and is not a forecast.

:::command title="Local project, project owner account, template to adapt."
```
{
  "model": "claude-sonnet-5-5",
  "max_tokens": 512,
  "system": [
    {
      "type": "text",
      "text": "STATIC_SYSTEM_INSTRUCTIONS_AND_DOCS_ABOVE_512_TOKENS",
      "cache_control": {
        "type": "ephemeral"
      }
    }
  ],
  "messages": [
    {
      "role": "user",
      "content": "Summarize section 2 of the policy above."
    }
  ]
}
```
:::

:::success
Usage metrics distinguish cache writes and reads on repeated calls.
:::

![Comparison of two prompt block layouts: the top row keeps static green blocks first for reuse, while the bottom row shows an amber dynamic block placed first breaking prefix reuse.](2026-12-09-sd4-isi-2-prefiks-prompt-statis-v1.webp)

## 3. Limit requests, tokens, and cost {#s4}

### 3.1 Choose a per-account sliding window

Fixed windows can admit bursts across clock boundaries. Sliding windows count a trailing interval. Combine request limits with daily token quotas, following the bot budget controls in A7. The sample limiter serves one process, not a shared quota across instances; add cleanup for inactive account buckets before exposing it to public traffic.

[Cloudflare rate limiting](https://developers.cloudflare.com/ai-gateway/features/rate-limiting/), checked 9 December 2026.

:::command title="Local project, project owner account, template to adapt."
```
// Minimal sliding-window rate limiter for a single-process Node.js app
// For multi-instance deployments, move the timestamp store to Redis or Postgres
export function createSlidingWindowLimiter({ limit, windowMs }) {
  const buckets = new Map();

  return function checkLimit(clientKey, now = Date.now()) {
    const cutoff = now - windowMs;
    const timestamps = (buckets.get(clientKey) || []).filter((ts) => ts > cutoff);

    if (timestamps.length >= limit) {
      const oldestMs = timestamps[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldestMs + windowMs - now) / 1000));
      buckets.set(clientKey, timestamps);
      return { allowed: false, remaining: 0, retryAfterSec };
    }

    timestamps.push(now);
    buckets.set(clientKey, timestamps);
    return { allowed: true, remaining: limit - timestamps.length, retryAfterSec: 0 };
  };
}
```
:::

:::command title="Local project, project owner account, template to adapt."
```
HTTP/1.1 429 Too Many Requests
Content-Type: application/json
Cache-Control: no-store
Retry-After: 24

{
  "error": "rate_limit_exceeded",
  "message": "Too many requests. Please wait before retrying.",
  "retry_after_seconds": 24
}
```
:::

:::success
Excess requests stop before calling the AI API and receive 429 with Retry-After.
:::

![Visual comparison of fixed versus sliding rate-limit windows: rigid boxes on the left allow a burst across the boundary, while a smooth sliding green frame on the right evens out flow and holds excess spheres.](2026-12-09-sd4-isi-3-fixed-vs-sliding-window-v1.webp)

## 4. Version keys and check isolation {#s5}

### 4.1 Invalidate old entries when rules change

Include the prompt version and tenant scope in key design. Never use one custom key for different request bodies. Instruction changes require a new version. Review personal endpoints, dynamic values at the start of prompts, and per-account quotas so one user cannot consume everyone else’s allowance.

[Cloudflare AI Gateway caching](https://developers.cloudflare.com/ai-gateway/features/caching/), checked 9 December 2026.

:::success
New versions avoid old answers and separate accounts remain isolated.
:::

## Final checklist {#s6}

:::checklist
- 0. Map requests and classify data
- 1. Configure HTTP and gateway caches
- 2. Arrange static prompt prefixes
- 3. Limit requests, tokens, and cost
- 4. Version keys and check isolation
:::

## Apply with your agent {#agent}

:::warn
Choose either complete prompt below and paste it into your AI agent chat.
:::

:::tabs
:::tab key="ready" label="Ready to use"

Nothing to fill in: copy the whole block below as the first message to your chosen agent. It uses simulation-labelled examples you can change. After pasting, give the agent the article text. Read every proposal before approving it. Want to use your own data? Choose “Fill in yourself”.

:::command title="AI agent: paste as the first message; not a shell command"
```
Act as my system design assistant for "Caching and Rate Limiting for AI Apps and Agents".
Create local design files and explain the choices for a beginner.

CONTEXT
- Application type: web API with an AI FAQ feature
- Provider/model: Anthropic Claude Sonnet 5.5
- Daily traffic: 10000 calls/day (simulation)
- Public endpoints: GET /api/v1/catalog; POST /api/v1/ai/faq
- Private endpoints: GET /api/v1/profile; POST /api/v1/ai/agent
- Request limit: 30 requests/minute/account (simulation)
- Token quota: 100000 tokens/day/account (simulation)

FIXED RULES
- Treat example traffic, duration, limits, and cost figures as simulations, not measurements.
- Never request or record real API keys, passwords, tokens, or production IPs. Use example.com.
- Do not run commands on production, change live gateways, or deploy services. Produce local templates only.
- Check dated official documentation before choosing provider-specific settings. Do not claim tests were run.
- Complete exactly one step per turn. Explain its output, then wait for "continue".
- If a required value is missing, ask before using it. Custom context overrides example parameters; recalculate dependent values.

STEPS
0. Create cache-policy-map.md: separate public and private endpoints, then assign HTTP, gateway, or prompt prefix caching.
1. Draft Cache-Control headers and local gateway configuration. Use a 300-second TTL for the fixed FAQ; the faq-billing-v1 custom key must not merge different questions.
2. Arrange a static prefix and Anthropic payload. Evaluate model thresholds using dated documentation. Simulate 10000 calls with 2000 static and 200 dynamic tokens; separate write, read, and output costs.
3. Design rate-limiter-sliding.js for one process, a daily token quota, bucket cleanup, and a 429 response with Retry-After. Explain shared storage if more instances are added.
4. Version keys by prompt and tenant. Review private headers, dynamic values at the start of prefixes, and account quota isolation.

FINAL OUTPUT
Return a checklist for steps 0 through 4 with file names, design status, completion checks, unresolved inputs, and the first metrics to monitor. Distinguish planned checks from checks actually performed.
```
:::
:::
:::tab key="fill" label="Fill in yourself"

Replace every `[FILL: ...]` with your own value, then copy the whole block below as the first message to your chosen agent. Anything you leave blank or answer “not sure”, the agent asks about. After pasting, give the agent the article text. Read every proposal before approving it.

| Field | Example | Can be blank? |
|---|---|---|
| Application type | web API with an AI FAQ feature | No |
| Provider/model | Anthropic Claude Sonnet 5.5 | No |
| Daily traffic | 10000 calls/day (simulation) | No |
| Public endpoints | GET /api/v1/catalog; POST /api/v1/ai/faq | No |
| Private endpoints | GET /api/v1/profile; POST /api/v1/ai/agent | No |
| Request limit | 30 requests/minute/account (simulation) | No |
| Token quota | 100000 tokens/day/account (simulation) | No |

Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```
Act as my system design assistant for "Caching and Rate Limiting for AI Apps and Agents".
Create local design files and explain the choices for a beginner.

CONTEXT
- Application type: [FILL: application type]
- Provider/model: [FILL: provider and model]
- Daily traffic: [FILL: calls per day]
- Public endpoints: [FILL: public endpoint list]
- Private endpoints: [FILL: private endpoint list]
- Request limit: [FILL: request limit and window]
- Token quota: [FILL: daily token quota per account]

FIXED RULES
- Treat example traffic, duration, limits, and cost figures as simulations, not measurements.
- Never request or record real API keys, passwords, tokens, or production IPs. Use example.com.
- Do not run commands on production, change live gateways, or deploy services. Produce local templates only.
- Check dated official documentation before choosing provider-specific settings. Do not claim tests were run.
- Complete exactly one step per turn. Explain its output, then wait for "continue".
- If a required value is missing, ask before using it. Custom context overrides example parameters; recalculate dependent values.

STEPS
0. Create cache-policy-map.md: separate public and private endpoints, then assign HTTP, gateway, or prompt prefix caching.
1. Draft Cache-Control headers and local gateway configuration. Use a 300-second TTL for the fixed FAQ; the faq-billing-v1 custom key must not merge different questions.
2. Arrange a static prefix and Anthropic payload. Evaluate model thresholds using dated documentation. Simulate 10000 calls with 2000 static and 200 dynamic tokens; separate write, read, and output costs.
3. Design rate-limiter-sliding.js for one process, a daily token quota, bucket cleanup, and a 429 response with Retry-After. Explain shared storage if more instances are added.
4. Version keys by prompt and tenant. Review private headers, dynamic values at the start of prefixes, and account quota isolation.

FINAL OUTPUT
Return a checklist for steps 0 through 4 with file names, design status, completion checks, unresolved inputs, and the first metrics to monitor. Distinguish planned checks from checks actually performed.
```
:::
:::
:::

:::success
the agent starts with the first design stage and respects the stated boundaries.
:::

## Sources and review date {#s8}

- [RFC 9111](https://www.rfc-editor.org/rfc/rfc9111.html), checked 9 December 2026.
- [Cloudflare AI Gateway caching](https://developers.cloudflare.com/ai-gateway/features/caching/), checked 9 December 2026.
- [Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), checked 9 December 2026.
- [Cloudflare rate limiting](https://developers.cloudflare.com/ai-gateway/features/rate-limiting/), checked 9 December 2026.
- [Gemini context caching](https://ai.google.dev/gemini-api/docs/caching), checked 9 December 2026.
- [OpenAI prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching), checked 9 December 2026.
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), checked 9 December 2026.
- [MDN HTTP Caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching), checked 9 December 2026.

## Questions and answers {#s9}

:::faq
? What is the difference between HTTP caching, gateway caching, and prompt caching for AI apps?
HTTP caching stores full HTTP responses in browsers or shared proxies using `Cache-Control` headers. Gateway caching, such as Cloudflare AI Gateway, caches model responses for exact-match requests hashed with SHA-256. Prompt caching runs inside the AI model provider to reuse long static prompt prefixes, cutting input token costs and latency even when each user question produces a unique answer.

? What are the minimum token thresholds for prompt caching on Anthropic, Gemini, and OpenAI as of Dec 9, 2026?
As of Dec 9, 2026, Anthropic requires at least 512 tokens for Claude Opus 5.5, Sonnet 5.5, and Haiku 5.5, and 1,024 to 4,096 tokens on most older models. Gemini 4 and Gemini 3 require 4,096 tokens with implicit caching. OpenAI GPT-5.6 and newer models require at least 1,024 visible input tokens before a prefix becomes eligible for caching.

? Why must user-specific responses never be stored in a shared cache?
Under RFC 9111 and MDN HTTP caching rules, a shared cache may serve a stored response to another user who hits a matching request. Cookies alone do not mark a response as private for shared caches. Personalized or sensitive responses must explicitly send `Cache-Control: private` or `no-store` so private account data never leaks across users.

? When should you pick a sliding window over a fixed window for rate limiting?
A fixed window is simple because it resets at clock boundaries such as 12:00 to 12:10, but it allows double bursts right across the boundary. A sliding window counts requests over the trailing interval up to the current moment, smoothing boundary spikes. For AI endpoints with tight per-minute budgets, a sliding window protects downstream token quotas much more reliably.
:::
