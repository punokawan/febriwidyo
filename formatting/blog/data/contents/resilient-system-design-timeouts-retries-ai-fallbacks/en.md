---
title: Resilient AI Design: Timeouts, Retries, and Fallbacks
lead: Learn how to design timeouts, jittered retries, retry budgets, circuit breakers, and AI Gateway model fallbacks as of Dec 9, 2026 to stop cascading failures.
heroAlt: Soft 3D clay illustration of a smart routing junction: an amber safety breaker isolates a disrupted upper path while spheres reroute smoothly down a green fallback track beside a timeout hourglass.
ctaTitle: Is your design in order?
ctaText: Match your result against the final checklist before moving on to SD7.
ctaBtn: Open the checklist
ctaHref: #s6
nextTitle: Continue to SD7
nextText: Once the checklist is complete, continue to SD7: System Observability and AI Agent Evaluation.
nextBtn: Review the checklist
nextHref: #s6
---

:::quick
## Quick summary
1. Set connection timeouts, request timeouts, and an end-to-end deadline budget on every remote call so one stalled API never hangs your whole server.
2. Retry only transient errors (`429`, `503`, network timeouts) on idempotent operations using capped exponential backoff, random jitter, and a retry budget to avoid `4^3 = 64` retry storms.
3. Add a circuit breaker (`Closed` -> `Open` -> `Half-Open`) to fail fast during provider outages instead of piling up blocked sockets.
4. As of Dec 9, 2026, configure model fallbacks in your AI Gateway (Model aliases in Default order, Multi-provider routing enabled by default for gateways created on or after Dec 9, 2026, or Dynamic routes with Rate/Budget Limit branches) without redeploying app code.
5. Plan graceful degradation (cached fallback, queued retry from SD5, or a clear structured message) when both primary and backup models are unavailable.
:::

Build one layer at a time. Each step below gives a local template and a concrete completion check.

## 0. Define a time budget {#s1}

### 0.1 Distinguish connect, request, and deadline limits

A connect timeout bounds connection setup; a request timeout bounds a call; a deadline bounds the whole operation including retries and waits. Keep the A4 proxy limit longer than the application deadline. Example values are design starting points, not standards. Propagate remaining time to downstream calls.

[AWS Builders Library](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/), checked 9 December 2026.

:::command title="Local project, project owner account, template to adapt."
```
{
  "profile": "ai-sync-endpoint-example",
  "reverse_proxy_timeout_ms": 35000,
  "app_end_to_end_deadline_ms": 30000,
  "upstream_ai_call": {
    "connect_timeout_ms": 3000,
    "request_timeout_ms": 12000,
    "max_retries": 2,
    "backoff_cap_ms": 4000
  }
}
```
:::

:::success
Every call has a timeout and all attempts fit within the deadline.
:::

## 1. Bound retries with jitter {#s2}

### 1.1 Retry only safe operations

Retry 429, 502, 503, 504 or transient timeouts only for idempotent operations. Stop on 400, 401, 403, 404 and 422. Assign one retry owner so three layers with four attempts do not generate 64 calls. Two retries per request differ from a service retry budget, such as an initial example of 10% per minute.

[Google SRE](https://sre.google/sre-book/addressing-cascading-failures/), checked 9 December 2026.

The helper accepts a caller-supplied `allowRetry` budget check. It defaults to denying retries. It handles delta-seconds and HTTP-date Retry-After without shortening the required wait; if that wait exceeds the remaining deadline, it stops. Non-timeout transport errors propagate for the caller to classify. Configure connection timeouts separately in the HTTP client.

:::command title="Local project, project owner account, template to adapt."
```
// Idempotent operations only. Enforce a shared retry budget at the caller.
export async function fetchWithRetry(url, options = {}, config = {}) {
  const { maxRetries = 2, timeoutMs = 12000, deadlineMs = 30000,
    baseMs = 300, capMs = 4000, allowRetry = () => false } = config;
  const deadline = performance.now() + deadlineMs;
  const retryable = new Set([429, 502, 503, 504]);
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  for (let attempt = 0; ; attempt++) {
    const remaining = deadline - performance.now();
    if (remaining <= 0) throw new Error("Deadline exceeded");
    const signal = AbortSignal.any([AbortSignal.timeout(Math.max(1,
      Math.floor(Math.min(timeoutMs, remaining)))),
      ...(options.signal ? [options.signal] : [])]);
    let response;
    try {
      response = await fetch(url, { ...options, signal });
    } catch (error) {
      if (options.signal?.aborted) throw error;
      if (!["TimeoutError", "AbortError"].includes(error.name)) throw error;
      if (attempt >= maxRetries || !allowRetry()) throw error;
    }
    if (response && (!retryable.has(response.status) || attempt >= maxRetries)) {
      return response;
    }
    if (response && !allowRetry()) return response;
    const header = response?.headers.get("retry-after");
    let minimumMs = 0;
    if (header !== null && header !== undefined) {
      const seconds = /^\d+$/.test(header.trim()) ? Number(header) : NaN;
      const date = Date.parse(header);
      minimumMs = Number.isFinite(seconds) ? seconds * 1000 :
        Number.isFinite(date) ? Math.max(0, date - Date.now()) : 0;
    }
    const jitter = Math.random() * Math.min(capMs, baseMs * 2 ** attempt);
    const waitMs = Math.max(minimumMs, jitter);
    if (waitMs >= deadline - performance.now()) {
      if (response) return response;
      throw new Error("Retry cannot fit within deadline");
    }
    await response?.body?.cancel();
    await pause(waitMs);
    options.signal?.throwIfAborted();
  }
}
```
:::

:::success
429 respects Retry-After, permanent errors stop, and the service budget limits amplification.
:::

![Visual comparison of retries without and with jitter: on the left amber spheres slam into a gate all at once, while on the right green spheres arrive at randomized spaced intervals and pass through smoothly.](2026-12-09-sd6-isi-1-retry-storm-vs-jitter-v1.webp)

## 2. Add a circuit breaker {#s3}

### 2.1 Open the circuit when a provider fails

Closed permits normal traffic. After the failure threshold, Open rejects calls until cooldown ends. Half-Open permits a limited probe. The example stores state in one process; decide whether other instances need shared provider health. Failed HTTP statuses must count as failures rather than successes merely because fetch returned a response.

[Martin Fowler: Circuit Breaker](https://martinfowler.com/bliki/CircuitBreaker.html), checked 9 December 2026.

:::command title="Local project, project owner account, template to adapt."
```
// Minimal circuit breaker for guarding an external AI provider call
// States: CLOSED (normal) -> OPEN (fail fast) -> HALF_OPEN (limited probe)
export class CircuitBreaker {
  constructor({ failureThreshold = 5, cooldownMs = 30000 } = {}) {
    this.failureThreshold = failureThreshold;
    this.cooldownMs = cooldownMs;
    this.state = "CLOSED";
    this.failures = 0;
    this.nextProbeAt = 0;
  }

  canRequest(now = Date.now()) {
    if (this.state === "CLOSED") return true;
    if (this.state === "OPEN" && now >= this.nextProbeAt) {
      this.state = "HALF_OPEN";
      return true;
    }
    return false;
  }

  recordSuccess() {
    this.failures = 0;
    this.state = "CLOSED";
  }

  recordFailure(now = Date.now()) {
    this.failures += 1;
    if (this.state === "HALF_OPEN" || this.failures >= this.failureThreshold) {
      this.state = "OPEN";
      this.nextProbeAt = now + this.cooldownMs;
    }
  }
}
```
:::

:::success
Open rejects new calls and a successful probe restores Closed.
:::

![Illustration of the three circuit breaker states from left to right: a closed green bridge flowing freely, a raised amber open bridge diverting traffic immediately, and a half-open bridge letting a single probe sphere cross.](2026-12-09-sd6-isi-2-tiga-status-circuit-breaker-v1.webp)

## 3. Configure gateway fallbacks {#s4}

### 3.1 Validate the backup model contract

As of 9 December 2026, Cloudflare Routing offers Model aliases, Multi-provider routing, Dynamic routes and Auto Router. Default order specifies fallback priority; Smart routing picks a model automatically per request and falls back to default order if it cannot rank them. Dynamic routes send budget-limit branches to fallback, while hard rejection belongs in Policies. Match backup tool calling and structured output to the SD2 contract.

[Cloudflare Routing](https://developers.cloudflare.com/ai-gateway/features/routing/), checked 9 December 2026.

:::command title="Local project, project owner account, template to adapt."
```
# Example call to a Cloudflare AI Gateway model alias (Default order fallback)
# Replace placeholder URL and environment variable with your own gateway details
curl -sS "https://gateway.example.com/v1/chat/completions" \
  -H "Authorization: Bearer ${AI_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "custom/support-fast",
    "messages": [
      {"role": "user", "content": "Explain how to reset a billing address."}
    ]
  }'
```
:::

:::success
Aliases change without editing calling code and backup output passes schema validation.
:::

![Illustration of an app on the left sending one line into a central AI Gateway hub branching to a dimmed primary orb above, active green fallback orbs in the middle, and a cached fallback shelf below.](2026-12-09-sd6-isi-3-routing-fallback-gateway-v1.webp)

## 4. Design graceful degradation {#s5}

### 4.1 Preserve core features

Order the paths as primary model, backup model, SD4 public cache or SD5 queue, then a structured failure response. Never serve another account’s personal cache. Apply A7 cost limits across all routes. Locally simulate slow responses, 429 with Retry-After, and repeated 503 responses to inspect each path.

[Google SRE](https://sre.google/sre-book/addressing-cascading-failures/), checked 9 December 2026.

:::success
Non-AI features stay responsive and retries cannot loop forever.
:::

## Final checklist {#s6}

:::checklist
- 0. Define a time budget
- 1. Bound retries with jitter
- 2. Add a circuit breaker
- 3. Configure gateway fallbacks
- 4. Design graceful degradation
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
Act as my system design assistant for "Resilient AI Design: Timeouts, Retries, and Fallbacks".
Create local design files and explain the choices for a beginner.

CONTEXT
- External dependencies: primary model API through an AI gateway
- Total timeout: 30000 ms (simulation)
- Maximum retries: 2 retries (simulation)
- Backup provider: backup-provider with compatible features (placeholder)
- Cost limit: daily token quota per account, value required before implementation

FIXED RULES
- Treat example traffic, duration, limits, and cost figures as simulations, not measurements.
- Never request or record real API keys, passwords, tokens, or production IPs. Use example.com.
- Do not run commands on production, change live gateways, or deploy services. Produce local templates only.
- Check dated official documentation before choosing provider-specific settings. Do not claim tests were run.
- Complete exactly one step per turn. Explain its output, then wait for "continue".
- If a required value is missing, ask before using it. Custom context overrides example parameters; recalculate dependent values.

STEPS
0. Draft timeout-budget.json: example proxy 35000 ms, application deadline 30000 ms, connect 3000 ms, request 12000 ms, max_retries 2, and backoff_cap_ms 4000. All values are design examples. Compute the remaining deadline for each call.
1. Draft retry-with-jitter.js for idempotent operations: retry 429, 502, 503, 504 and transient timeouts; stop permanent errors. Honor Retry-After seconds or dates without shortening the wait. Use allowRetry for a shared budget, an overall deadline, and full jitter with baseMs 300 and capMs 4000.
2. Draft circuit-breaker.js with Closed, Open, and Half-Open; use example failureThreshold 5 and cooldownMs 30000. Limit Half-Open probes and count failed HTTP statuses as failures.
3. Design alias custom/support-fast with primary-provider and backup-provider. Compare Default order, Multi-provider routing, Dynamic routes, and Auto Router using dated documentation. Use Policies for hard budget rejection. Validate backup tool calling and structured output.
4. Define the ladder from primary model to backup model, public cache or queue, then structured failure. Plan local simulations for slow responses, 429, and repeated 503 without disrupting non-AI features.

FINAL OUTPUT
Return a checklist for steps 0 through 4 with file names, design status, completion checks, unresolved inputs, and the first metrics to monitor. Distinguish planned checks from checks actually performed.
```
:::
:::
:::tab key="fill" label="Fill in yourself"

Replace every `[FILL: ...]` with your own value, then copy the whole block below as the first message to your chosen agent. Anything you leave blank or answer “not sure”, the agent asks about. After pasting, give the agent the article text. Read every proposal before approving it.

| Field | Example | Can be blank? |
|---|---|---|
| External dependencies | primary model API through an AI gateway | No |
| Total timeout | 30000 ms (simulation) | No |
| Maximum retries | 2 retries (simulation) | No |
| Backup provider | backup-provider with compatible features (placeholder) | No |
| Cost limit | daily token quota per account, value required before implementation | No |

Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```
Act as my system design assistant for "Resilient AI Design: Timeouts, Retries, and Fallbacks".
Create local design files and explain the choices for a beginner.

CONTEXT
- External dependencies: [FILL: external APIs or services]
- Total timeout: [FILL: end-to-end deadline in ms]
- Maximum retries: [FILL: maximum retries per request]
- Backup provider: [FILL: backup provider and model]
- Cost limit: [FILL: cost or token limit and its period]

FIXED RULES
- Treat example traffic, duration, limits, and cost figures as simulations, not measurements.
- Never request or record real API keys, passwords, tokens, or production IPs. Use example.com.
- Do not run commands on production, change live gateways, or deploy services. Produce local templates only.
- Check dated official documentation before choosing provider-specific settings. Do not claim tests were run.
- Complete exactly one step per turn. Explain its output, then wait for "continue".
- If a required value is missing, ask before using it. Custom context overrides example parameters; recalculate dependent values.

STEPS
0. Draft timeout-budget.json: example proxy 35000 ms, application deadline 30000 ms, connect 3000 ms, request 12000 ms, max_retries 2, and backoff_cap_ms 4000. All values are design examples. Compute the remaining deadline for each call.
1. Draft retry-with-jitter.js for idempotent operations: retry 429, 502, 503, 504 and transient timeouts; stop permanent errors. Honor Retry-After seconds or dates without shortening the wait. Use allowRetry for a shared budget, an overall deadline, and full jitter with baseMs 300 and capMs 4000.
2. Draft circuit-breaker.js with Closed, Open, and Half-Open; use example failureThreshold 5 and cooldownMs 30000. Limit Half-Open probes and count failed HTTP statuses as failures.
3. Design alias custom/support-fast with primary-provider and backup-provider. Compare Default order, Multi-provider routing, Dynamic routes, and Auto Router using dated documentation. Use Policies for hard budget rejection. Validate backup tool calling and structured output.
4. Define the ladder from primary model to backup model, public cache or queue, then structured failure. Plan local simulations for slow responses, 429, and repeated 503 without disrupting non-AI features.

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

- [AWS Builders Library](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/), checked 9 December 2026.
- [Google SRE](https://sre.google/sre-book/addressing-cascading-failures/), checked 9 December 2026.
- [Martin Fowler: Circuit Breaker](https://martinfowler.com/bliki/CircuitBreaker.html), checked 9 December 2026.
- [Cloudflare Routing](https://developers.cloudflare.com/ai-gateway/features/routing/), checked 9 December 2026.
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), checked 9 December 2026.

## Questions and answers {#s9}

:::faq
? Why can retries without jitter actually make an AI API outage worse?
According to the AWS Builders' Library and Google SRE Book, retries amplify load right when a downstream service is already struggling. Without random jitter, clients that fail together retry at the same instant and create synchronized traffic spikes. Across three layers retrying three times each, one request can multiply up to 64 attempts.

? Which HTTP errors are safe to retry and which should stop immediately?
Only retry transient failures such as network timeouts, `429 Too Many Requests` (honoring the `Retry-After` header), and `503 Service Unavailable`, and only when the operation is idempotent under RFC 9110. Client errors like `400`, `401`, `403`, or `422` will not succeed on repeat calls and must fail fast immediately.

? Why do you still need a circuit breaker if you already have timeouts and retries?
Timeouts and retries guard individual calls, but during a real provider outage every incoming request still waits until timeout and exhausts threads or connections. A circuit breaker trips `Open` after repeated failures to fail fast, then sends limited probes in `Half-Open` before returning to `Closed` once the upstream recovers.

? How do you configure model fallbacks in Cloudflare AI Gateway as of Dec 9, 2026?
As of Dec 9, 2026, Cloudflare AI Gateway organizes fallbacks under Routing using four options: Model aliases in Default order (`custom/alias-name`), Multi-provider routing enabled by default on gateways created on or after Dec 9, 2026, versioned Dynamic routes (`dynamic/route-name`) with Rate Limit and Budget Limit branches, and Auto Router without editing app code.
:::
