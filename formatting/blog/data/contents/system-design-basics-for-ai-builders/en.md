---
title: System Design Basics for AI Beginners and Builders
lead: Learn system design basics for AI apps and agents: map core components, simulate single-VPS capacity, track p95 latency, and set practical starter SLO targets.
heroAlt: A robot with a laptop faces a green gateway, a server rack with a dial gauge, data storage, and an AI chip.
ctaTitle: Is your design in order?
ctaText: Match your result against the final checklist before moving on to SD2.
ctaBtn: Open the checklist
ctaHref: #s6
nextTitle: Continue to SD2
nextText: Once the checklist is complete, continue to SD2: API Design, Data Contracts, and Idempotency for AI Agents.
nextBtn: Review the checklist
nextHref: #s6
---

:::quick
## Quick summary
1. Start with the simplest setup that runs reliably on one VPS instead of splitting into multiple servers too early.
2. Map your system into five core parts: ingress, application/orchestrator, data storage, external model/tool calls, and monitoring.
3. Separate fixed workflows from dynamic agents because agent loops increase both latency variance and token consumption.
4. Estimate load using peak requests per second (RPS), p95 latency, and monthly token budgets rather than simple averages.
5. Write down starter SLO targets and a short ADR so real metrics tell you when a single VPS is nearing its limits.
:::

Series A set up the host. Series B asks how the application should behave as load, data, and AI calls grow. Work on local design artifacts first, then choose the changes your project needs.

## 0. Inventory the stack you already run {#s1}

### 0.1 Record the current system profile

Reason: An inventory keeps the design focused on components and dependencies that actually exist.

List only components already running; use the sample specifications as placeholders.

:::command title="Local laptop, project owner account, design file, not a shell command"
```
# Current system inventory (replace placeholders with your actual stack)
App name: starter-app (example.com)
Runtime host: 1 VPS (example spec: 2 vCPU, 4 GB RAM, 80 GB SSD)
Ingress layer: Caddy reverse proxy on ports 80/443 -> 127.0.0.1:3000
App layer: Web API (systemd or container) + optional AI workflow/bot
Data layer: Local file or single database + off-site encrypted backup
External dependencies: Third-party AI model API, email/webhook provider
Traffic type: Public web users + internal automation
```
:::

:::success
Every active component has an entry in your inventory.
:::

## 1. Map the five core components {#s2}

### 1.1 Draw the request path on one VPS

Reason: A diagram shows which component receives traffic and which waits for an external service.

Trace ingress, application, storage, external AI calls, and monitoring or backup as distinct responsibilities.

:::command title="Local laptop, project owner account, design file, not a shell command"
```
flowchart LR
  User["Client / Browser (example.com)"] --> Ingress["1. Ingress: Caddy HTTPS (443)"]
  Ingress --> App["2. App / Orchestrator (127.0.0.1:3000)"]
  App --> Storage["3. Local Storage / Database"]
  App --> AI["4. External AI Model API & Tools"]
  App --> Logs["5. Logs, Metrics & Off-site Backup"]
```
:::

:::success
You can follow a request from the user to the response and identify the external network boundary.
:::

### 1.2 Choose a workflow or an agent

Reference: [Anthropic Engineering](https://www.anthropic.com/engineering/building-effective-agents), checked 9 December 2026.

Reason: A fixed workflow makes structured tasks easier to reason about before adding dynamic tool selection.

A workflow follows predefined code paths; an agent lets the model choose steps and tools dynamically. Start with a single model call when that solves the task.

:::success
Each AI feature is labelled as a single call, fixed workflow, or dynamic agent.
:::

![Illustration of five core single-VPS architecture components: an ingress gate, central app block, local storage cylinder, external AI service orb outside the host, and a monitoring dial.](2026-12-09-sd1-isi-1-lima-komponen-arsitektur-v2.webp)

## 2. Simulate capacity and token use {#s3}

### 2.1 Estimate average and peak RPS

Reference: [Google SRE Book](https://sre.google/sre-book/service-level-objectives/), checked 9 December 2026.

Reason: Daily averages can hide bursts and slow requests.

Simulation only: 1000 users making 20 requests each produce 20000 requests/day. A 10x burst gives about 2.3 RPS, rounded up to 3 for this exercise. Using 0.2 s and 6.0 s as scenario durations gives 0.6 and 18 concurrent requests. Little's Law uses mean residence time; substituting p95 here is a planning heuristic, not a calculation of measured p95 concurrency or proof of VPS capacity.

:::command title="Local laptop, project owner account, design file, not a shell command"
```
# CAPACITY SIMULATION (placeholder numbers for practice, not real benchmarks)
# Step A: Estimate daily volume and peak burst
daily_active_users   = 1000        # placeholder users/day
requests_per_user    = 20          # placeholder HTTP requests/user/day
total_daily_requests = 20000       # 1000 * 20

# Average RPS across 86,400 seconds/day
avg_rps = 20000 / 86400            # ~0.23 RPS

# Peak burst assumption (example: 10x daily average during busy hour)
peak_multiplier = 10               # placeholder burst factor
peak_rps        = 0.23 * 10        # ~2.3 RPS (~3 RPS rounded up)

# Step B: Estimate concurrent in-flight requests using Little's Law (L = lambda * W)
# Case 1: Standard web API endpoint (p95 latency = 0.2 seconds)
web_concurrency = 3 * 0.2          # ~0.6 concurrent requests (planning scenario only)

# Case 2: Synchronous AI endpoint (p95 latency = 6.0 seconds)
ai_concurrency  = 3 * 6.0          # ~18 concurrent open connections waiting on AI API
```
:::

:::success
You can change the inputs and explain why slow AI calls increase in-flight work.
:::

### 2.2 Estimate tokens before setting a spending cap

Reason: Several model calls per task multiply token consumption.

These are simulation inputs, not model prices. Multiply 90000000 input tokens and 22500000 output tokens per 30 days by the current rates for your chosen model, then compare the estimate with the spending cap from A7.

:::command title="Local laptop, project owner account, design file, not a shell command"
```
# TOKEN BUDGET SIMULATION (placeholder numbers; check your provider's current pricing)
ai_tasks_per_day        = 500      # placeholder AI tasks/day
llm_calls_per_task      = 3        # example: 1 for single call, 3-5 for agent loop
avg_input_tokens_call   = 2000     # placeholder prompt + context tokens/call
avg_output_tokens_call  = 500      # placeholder output tokens/call

daily_llm_calls         = 500 * 3               # 1,500 calls/day
daily_input_tokens      = 1500 * 2000           # 3,000,000 input tokens/day
daily_output_tokens     = 1500 * 500            # 750,000 output tokens/day

monthly_input_tokens    = 3000000 * 30          # 90,000,000 input tokens/month
monthly_output_tokens   = 750000 * 30           # 22,500,000 output tokens/month
# Next action: multiply monthly tokens by your chosen provider's rate per 1M tokens
# and compare against the hard spending cap set in A7.
```
:::

:::success
You have a monthly token estimate and know which current provider rates to supply.
:::

![Visual comparison of two AI execution patterns: a straight stepped track on the left represents a predictable workflow, while a looping branched track with queued spheres on the right shows variable agent latency.](2026-12-09-sd1-isi-2-workflow-vs-agent-ekor-latensi-v2.webp)

## 3. Set initial SLI and SLO targets {#s4}

### 3.1 Write a small reliability sheet

Reason: A few user-facing indicators make reliability decisions measurable.

An SLI is a measurement, an SLO is its target, and an SLA is an agreement with consequences. All targets below are examples. A request success ratio and a downtime duration use different denominators, so 99.5% request success does not directly imply a downtime allowance.

:::command title="Local laptop, project owner account, design file, not a shell command"
```
# Starter SLI / SLO sheet (example targets; adjust to your users' expectations)
Service: starter-app (https://example.com)

1. Availability (Web API)
   - SLI: Fraction of well-formed HTTP requests returning non-5xx responses
   - Starter SLO: >= 99.5% over a rolling 30-day window

2. Latency (Standard Web Endpoints)
   - SLI: Server-side response time measured at reverse proxy / app
   - Starter SLO: p95 latency <= 300 ms over 5-minute windows

3. Latency (AI Workflow / Agent Endpoints)
   - SLI: Time to first token or total job completion time
   - Starter SLO: p95 completion <= 10 s for single-step workflow (or async status update)

4. Error Rate & Budget Guardrail (AI Calls)
   - SLI: Fraction of AI tasks failing after retries + daily spend vs cap
   - Starter SLO: Task failure rate < 2% and zero uncapped daily spend overruns
```
:::

:::success
At least 3 indicators have targets and measurement windows.
:::

### 3.2 Look for four signs of pressure

Reason: Architecture changes should follow persistent bottlenecks and availability needs.

Review the table below against actual observations before adding servers. Percentages are example revisit triggers, not universal hardware limits.

| Signal | Next decision |
|---|---|
| Persistent peak CPU/RAM saturation | Tune first, then evaluate scale-up or SD8 |
| HTTP requests waiting on AI | Queue and worker (SD5), cache and rate limit (SD4) |
| Local database write contention | Review SQLite versus PostgreSQL (SD3) |
| Availability required during host loss | Multiple nodes and health checks (SD8) |

:::success
You can name the signal that would justify each next change.
:::

![Illustration of a single VPS surrounded by four load gauges with one nearing the amber threshold, connected by a stepped path toward separate future components on the right.](2026-12-09-sd1-isi-3-empat-tanda-batas-vps-v2.webp)

## 4. Record the architecture decision {#s5}

### 4.1 Write a one-page ADR

Reference: [AWS Well-Architected](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html), checked 9 December 2026.

Reason: A short decision record preserves the context and the reason to revisit the design.

Save the example as docs/adr/001-single-vps-baseline.md and replace its simulation assumptions with your own.

:::command title="Local laptop, project owner account, design file, not a shell command"
```
# ADR-001: Start on a Single VPS with Synchronous Web API and Bounded AI Workflow

- Date: 2026-12-09
- Status: Accepted

## Context
Current projected traffic is ~20,000 requests/day (~3 peak RPS simulation) and ~500 AI tasks/day.
The project already runs securely on one Ubuntu VPS (Series A setup).

## Decision
Keep ingress (Caddy), application API, and local database on one VPS.
Implement AI features as bounded workflows first, not open-ended autonomous loops.

## Consequences
- Positive: Lowest monthly cost, simple backups (Restic), fast debugging.
- Tradeoff: Single point of failure during host maintenance; limited concurrent write scaling.

## Revisit Triggers (Move to Next Architecture Stage)
- Peak CPU or RAM stays above 80% for 3 consecutive days after query/cache tuning.
- Concurrent waiting AI requests exceed worker capacity (move to async queue in SD5).
- Multiple app nodes need shared concurrent database writes (move to PostgreSQL in SD3/SD8).
```
:::

:::success
The ADR records context, decision, consequences, and measurable revisit triggers.
:::

## Final checklist {#s6}

:::checklist
- 0. Inventory the stack you already run
- 1. Map the five core components
- 2. Simulate capacity and token use
- 3. Set initial SLI and SLO targets
- 4. Record the architecture decision
- Whole checklist reviewed
:::

## Apply with your agent {#agent}

:::warn
Choose one complete prompt. Start with local design; keep credentials out of chat.
:::

:::tabs
:::tab key="ready" label="Ready to use"

Nothing to fill in: copy the whole block below as the first message to your chosen agent. It uses simulation-labelled examples you can change. After pasting, give the agent the article text. Read every proposal before approving it. Want to use your own data? Choose “Fill in yourself”.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hello! Please guide me through the system design exercise from the
article: "System Design Basics for AI Beginners and Builders".
This is a design review and capacity simulation session, not a live
VPS command session.

MY CONTEXT (ready to use; simulation numbers can be adjusted later)
- App type: web app + 1 AI feature
- Current host spec: 1 VPS (2 vCPU, 4 GB RAM)
- Est. daily users: 1000 (simulation)
- Requests per user: 20/day (simulation)
- AI tasks per day: 500/day (simulation)
- AI pattern: fixed workflow
- Experience level: beginner
- MODE: Guided

FIXED RULES (apply in every mode)
- Do not run server commands or modify production files. Help me
  design, run capacity math, and draft local design artifacts
  (Mermaid diagram, SLO table, and one-page ADR).
- Clearly separate facts from my context, simulation assumptions,
  and architectural opinions.
- Never invent AI model pricing or claim real load-test results.
  Ask me to supply current official rates if cost math is needed.
- Never ask for or store secrets (API keys, passwords, tokens, or
  real server IPs). Use example.com and RFC 5737 documentation IPs.
- Never promise 100% uptime or guaranteed capacity.
- Work one stage per turn and wait for my "continue" before moving
  to the next stage.

MODE (defaults to Guided if blank)
- Strict: follow the article order and formulas verbatim, one stage
  per turn.
- Guided: adapt examples to my context and explain each adjustment.
- Fast: combine stages 0 and 1 in one turn, then continue one stage
  per turn for simulations and the ADR.

Stages (matching the article order):
0. Build a 5-layer inventory card of my current system.
1. Draft a 5-component Mermaid diagram and check whether my AI
   feature fits a fixed workflow or requires a dynamic agent.
2. Calculate simulated average RPS, peak RPS, p95 concurrent load,
   and monthly AI token budget.
3. Propose 3 to 4 starter SLI/SLO targets and check my setup
   against the 4 single-VPS limit signals.
4. Draft a one-page ADR-001 with explicit revisit triggers.

Finish with a status summary per stage (done, needs real metrics,
or deferred) and the first 3 real metrics I should measure next.
```
:::
:::
:::tab key="fill" label="Fill in yourself"

Replace every `[FILL: ...]` with your own value, then copy the whole block below as the first message to your chosen agent. Anything you leave blank or answer “not sure”, the agent asks about. After pasting, give the agent the article text. Read every proposal before approving it.

| Field | Example | Can be blank? |
|---|---|---|
| App type | web app + 1 AI feature | No |
| Current host spec | 1 VPS (2 vCPU, 4 GB RAM) | No |
| Est. daily users | 1000 (simulation) | No |
| Requests per user | 20/day (simulation) | No |
| AI tasks per day | 500/day (simulation) | No |
| AI pattern | fixed workflow | No |
| Experience level | beginner | No |
| MODE | Guided | No |

Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hello! Please guide me through the system design exercise from the
article: "System Design Basics for AI Beginners and Builders".
This is a design review and capacity simulation session, not a live
VPS command session.

MY CONTEXT (replace each [FILL: ...] for your project; never paste
API keys, passwords, or real server IPs)
- App type: [FILL: web API / AI bot / small SaaS]
- Current host spec: [FILL: VPS or local spec, e.g. 2 vCPU 4 GB]
- Est. daily users: [FILL: estimated daily active users]
- Requests per user: [FILL: est. requests per user per day]
- AI tasks per day: [FILL: daily AI tasks, or 0]
- AI pattern: [FILL: no AI / workflow / agent]
- Experience level: [FILL: beginner / intermediate / advanced]
- MODE: [FILL: Strict / Guided / Fast]

FIXED RULES (apply in every mode)
- Do not run server commands or modify production files. Help me
  design, run capacity math, and draft local design artifacts
  (Mermaid diagram, SLO table, and one-page ADR).
- Clearly separate facts from my context, simulation assumptions,
  and architectural opinions.
- Never invent AI model pricing or claim real load-test results.
  Ask me to supply current official rates if cost math is needed.
- Never ask for or store secrets (API keys, passwords, tokens, or
  real server IPs). Use example.com and RFC 5737 documentation IPs.
- Never promise 100% uptime or guaranteed capacity.
- Work one stage per turn and wait for my "continue" before moving
  to the next stage.

MODE (defaults to Guided if blank)
- Strict: follow the article order and formulas verbatim, one stage
  per turn.
- Guided: adapt examples to my context and explain each adjustment.
- Fast: combine stages 0 and 1 in one turn, then continue one stage
  per turn for simulations and the ADR.

Stages (matching the article order):
0. Build a 5-layer inventory card of my current system.
1. Draft a 5-component Mermaid diagram and check whether my AI
   feature fits a fixed workflow or requires a dynamic agent.
2. Calculate simulated average RPS, peak RPS, p95 concurrent load,
   and monthly AI token budget.
3. Propose 3 to 4 starter SLI/SLO targets and check my setup
   against the 4 single-VPS limit signals.
4. Draft a one-page ADR-001 with explicit revisit triggers.

Finish with a status summary per stage (done, needs real metrics,
or deferred) and the first 3 real metrics I should measure next.
```
:::
:::
:::

:::success
the agent starts with the first design stage and respects the stated boundaries.
:::

## Sources and review date {#s8}

Official sources referenced, checked 9 December 2026.

- Google SRE Book: [documentation](https://sre.google/sre-book/service-level-objectives/).
- AWS Documentation: [documentation](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html).
- Anthropic Engineering: [documentation](https://www.anthropic.com/engineering/building-effective-agents).
- RFC Editor: [RFC](https://www.rfc-editor.org/rfc/rfc2606), [RFC](https://www.rfc-editor.org/rfc/rfc5737).

## Questions and answers {#s9}

:::faq
? Do AI beginners need to start with microservices on their first project?
No. For an early project or small team, a single clean VPS with a reverse proxy, application server, and local storage is far easier to monitor and cheaper to run. Evolutionary architecture recommends starting with the simplest reversible setup and splitting components only when real traffic metrics reveal bottlenecks.

? Why should latency be measured with percentiles like p95 instead of only averages?
The Google SRE Book notes that arithmetic averages hide long-tail slow responses. Most requests may finish quickly while the slowest five percent of users face severe delays. Tracking p95 or p99 latency exposes those tail delays clearly, helping builders fix slow steps before users lose trust in the app.

? What is the difference between an AI workflow and an AI agent in system design?
Anthropic Engineering distinguishes them by control flow. In a workflow, predefined code orchestrates model calls and tools along predictable paths, keeping latency and cost easier to estimate. In an agent, the model dynamically chooses steps and tools itself, trading predictability for flexibility on open-ended tasks at runtime.

? What are the main signs that a single VPS from Series A is reaching its limits?
Four practical signs stand out: sustained CPU or memory saturation during peak hours, request queues building up while waiting on concurrent AI model calls, database write contention slowing down user actions, and business requirements for high availability so the service stays reachable during server maintenance or hardware failure.
:::
