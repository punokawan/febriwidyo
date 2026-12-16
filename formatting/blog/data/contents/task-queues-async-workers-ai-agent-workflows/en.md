---
title: Task Queues and Async Workers for AI Agent Workflows
lead: Learn HTTP 202 Accepted, PostgreSQL SKIP LOCKED queues, Redis Streams, SSE progress updates, and session-harness-sandbox isolation for long AI agent workflows.
heroAlt: Soft 3D clay illustration of a quick intake counter on the left, a green task conveyor belt in the center, three small parallel workers picking blocks on the right, and a separate amber tray for failed jobs.
ctaTitle: Is your design in order?
ctaText: Match your result against the final checklist before moving on to SD6.
ctaBtn: Open the checklist
ctaHref: #s6
nextTitle: Continue to SD6
nextText: Once the checklist is complete, continue to SD6: Resilient Design: Timeouts, Retries, and AI Fallbacks.
nextBtn: Review the checklist
nextHref: #s6
---

:::quick
## Quick summary
1. Never block an HTTP request for multi-step AI tasks; respond quickly with `202 Accepted` and a `job_id`, then run the work via a background queue.
2. On a single VPS, start with a PostgreSQL queue table using `FOR UPDATE SKIP LOCKED` before introducing a separate message broker.
3. Adopt Redis Streams (`XADD`, `XREADGROUP`, `XACK`, `XAUTOCLAIM`) when message volume grows or multiple consumer groups must read the same stream.
4. Stream long agent progress updates over Server-Sent Events (`text/event-stream`) using `id:` and `Last-Event-ID` for resilient reconnects.
5. Decouple the append-only **session** log, model **harness**, and tool **sandbox** (running workers via `systemd` or isolated containers) so a worker crash never destroys session state.
:::

Build one layer at a time. Each step below gives a local template and a concrete completion check.

## 0. Separate acceptance from execution {#s1}

### 0.1 Define an asynchronous job contract

Persist the job before returning `202 Accepted`. This response means accepted, not completed. Use a `job_id`, status link, and the SD2 `idempotency_key` to recognize repeated submissions. Define `queued`, `running`, `completed`, `failed`, and `dead_letter` states.

[RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), checked 9 December 2026.

:::command title="Local project, project owner account, template to adapt."
```
HTTP/1.1 202 Accepted
Content-Type: application/json
Cache-Control: no-store
Location: https://api.example.com/v1/jobs/job_01J9EXAMPLE

{
  "job_id": "job_01J9EXAMPLE",
  "status": "queued",
  "status_url": "https://api.example.com/v1/jobs/job_01J9EXAMPLE",
  "events_url": "https://api.example.com/v1/jobs/job_01J9EXAMPLE/events"
}
```
:::

:::success
The job is persisted before the response and clients can read their own job status.
:::

## 1. Start with a PostgreSQL queue {#s2}

### 1.1 Claim briefly, execute outside the transaction

If SD3 already introduced PostgreSQL, start with a job table. `FOR UPDATE SKIP LOCKED` skips locked rows. Commit immediately after claiming, then call the model outside the transaction. Use leases and attempt limits. An expired worker must not overwrite its replacement’s result; match `locked_by` and the attempt number when committing output.

[PostgreSQL SELECT](https://www.postgresql.org/docs/current/sql-select.html), checked 9 December 2026.

:::command title="Local project, project owner account, template to adapt."
```
-- Create a minimal durable queue table for AI agent jobs
CREATE TABLE IF NOT EXISTS agent_jobs (
  id TEXT PRIMARY KEY,
  idempotency_key TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'queued',
  payload JSONB NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  run_after TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  locked_by TEXT,
  lease_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agent_jobs_claimable
  ON agent_jobs (run_after, created_at)
  WHERE status = 'queued';

-- Claim one ready job atomically and commit immediately before calling any AI API
WITH next_job AS (
  SELECT id
  FROM agent_jobs
  WHERE attempts < max_attempts
    AND ((status = 'queued' AND run_after <= NOW())
      OR (status = 'running' AND lease_expires_at < NOW()))
  ORDER BY run_after ASC, created_at ASC
  LIMIT 1
  FOR UPDATE SKIP LOCKED
)
UPDATE agent_jobs j
SET status = 'running',
    attempts = j.attempts + 1,
    locked_by = 'worker-01',
    lease_expires_at = NOW() + INTERVAL '120 seconds',
    updated_at = NOW()
FROM next_job
WHERE j.id = next_job.id
RETURNING j.id, j.payload, j.attempts;
```
:::

:::success
Concurrent claims select different rows; queue maintenance moves exhausted jobs to dead_letter.
:::

![Illustration of a four-drawer queue rack: the left worker pulls the locked top drawer while the right worker smoothly skips it to claim the next free drawer.](2026-12-09-sd5-isi-1-skip-locked-multi-worker-v1.webp)

## 2. Decide when to adopt Redis Streams {#s3}

### 2.1 Identify consumer group requirements

Keep PostgreSQL when transactions with business data matter more than introducing a broker. Consider Redis Streams when multiple consumer groups need the same events or polling interferes with primary queries. Call `XACK` after persisting results; `XPENDING` inspects pending work and `XAUTOCLAIM` transfers idle messages.

[Redis Streams](https://redis.io/docs/latest/develop/data-types/streams/), checked 9 December 2026.

Local project, project owner account, template to adapt.

Enter these commands in redis-cli, not a shell. Replace the sample acknowledgement ID with the ID returned by your stream.

```
# 1. Producer appends a new AI task event to the stream
XADD stream:agent_jobs * job_id "job_01J9EXAMPLE" task "summarize_doc"

# 2. Create a consumer group once (MKSTREAM creates the stream if missing)
XGROUP CREATE stream:agent_jobs workers_group 0 MKSTREAM

# 3. Worker reads up to 1 new undelivered message, blocking up to 5000 ms
XREADGROUP GROUP workers_group worker-01 COUNT 1 BLOCK 5000 STREAMS stream:agent_jobs >

# 4. Acknowledge the message only after the worker persists its output
XACK stream:agent_jobs workers_group 1733760000000-0

XPENDING stream:agent_jobs workers_group

# 5. Recover pending messages stuck idle for more than 60000 ms on a crashed worker
XAUTOCLAIM stream:agent_jobs workers_group worker-02 60000 0-0 COUNT 10
```

:::success
Successful messages are acknowledged and abandoned messages have a recovery path.
:::

## 3. Stream progress through SSE {#s4}

### 3.1 Resume from the last event

SSE sends one-way progress using `text/event-stream`. Persist ordered events and send `id:` so the browser includes `Last-Event-ID` when reconnecting. The server must read that ID and replay later events. Reconnection alone does not provide persistence or automatic replay. Authorize the progress endpoint just like the status endpoint.

[MDN Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events), checked 9 December 2026. [WHATWG HTML Server-Sent Events](https://html.spec.whatwg.org/multipage/server-sent-events.html#the-last-event-id-header), checked 9 December 2026.

:::command title="Local project, project owner account, template to adapt."
```
HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive

retry: 3000

id: 1
event: step
data: {"job_id":"job_01J9EXAMPLE","stage":"queued","message":"Task accepted"}

id: 2
event: step
data: {"job_id":"job_01J9EXAMPLE","stage":"tool_call","message":"Fetching policy document"}

id: 3
event: completed
data: {"job_id":"job_01J9EXAMPLE","stage":"completed","result_url":"/v1/jobs/job_01J9EXAMPLE"}
```
:::

:::success
Reconnection resumes progress without creating another job.
:::

![Illustration of one-way glowing progress beads flowing from a server on the right to a client screen on the left through a clear tube with a mid-line reconnect seam resuming smoothly.](2026-12-09-sd5-isi-2-sse-aliran-progres-v1.webp)

## 4. Separate session, harness, and sandbox {#s5}

### 4.1 Run the worker as a separate service

The session stores events, the harness runs the model loop, and the sandbox constrains tools. Use the A2 systemd service pattern and A8 container isolation. Bound concurrency by RAM and SD4 quotas. After `max_attempts`, move jobs to `dead_letter` for review instead of retrying forever.

[Anthropic Managed Agents](https://www.anthropic.com/engineering/managed-agents), checked 9 December 2026.

:::command title="Local project, project owner account, template to adapt."
```
# Example systemd unit for a dedicated stateless AI worker process
# Adapt paths and non-root service user before deploying on your VPS
[Unit]
Description=AI Agent Async Worker
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
Type=simple
User=appworker
WorkingDirectory=/opt/ai-app
ExecStart=/usr/bin/node /opt/ai-app/worker.js
Restart=on-failure
RestartSec=5
MemoryMax=512M

[Install]
WantedBy=multi-user.target
```
:::

:::success
Worker restarts preserve session logs and failed work reaches a defined terminal state.
:::

![Illustration of three decoupled components linked by thin bridges: a sturdy session logbook on the left, a worker gear hub in the center, and an amber-framed glass sandbox on the right keeping faults contained.](2026-12-09-sd5-isi-3-session-harness-sandbox-v1.webp)

## Final checklist {#s6}

:::checklist
- 0. Separate acceptance from execution
- 1. Start with a PostgreSQL queue
- 2. Decide when to adopt Redis Streams
- 3. Stream progress through SSE
- 4. Separate session, harness, and sandbox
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
Act as my system design assistant for "Task Queues and Async Workers for AI Agent Workflows".
Create local design files and explain the choices for a beginner.

CONTEXT
- Task type: document summarization with multiple model/tool calls
- Duration: 45 seconds/job (simulation)
- Worker count: 2 workers (simulation)
- Queue database: PostgreSQL, agent_jobs table
- Progress needs: SSE with durable event logs

FIXED RULES
- Treat example traffic, duration, limits, and cost figures as simulations, not measurements.
- Never request or record real API keys, passwords, tokens, or production IPs. Use example.com.
- Do not run commands on production, change live gateways, or deploy services. Produce local templates only.
- Check dated official documentation before choosing provider-specific settings. Do not claim tests were run.
- Complete exactly one step per turn. Explain its output, then wait for "continue".
- If a required value is missing, ask before using it. Custom context overrides example parameters; recalculate dependent values.

STEPS
0. Design durable acceptance before 202 Accepted, job_id, idempotency_key, status_url, and events_url. Define queued, running, completed, failed, dead_letter, and job-owner authorization.
1. Draft queue-postgres.sql using FOR UPDATE SKIP LOCKED, max_attempts 3, and a 120-second example lease. Commit claims before calling models. Match locked_by and attempts when persisting output; design dead_letter maintenance and leases so old workers cannot overwrite new results.
2. Compare PostgreSQL with Redis Streams for the workload. Draft XADD, XGROUP CREATE, XREADGROUP, XACK, XPENDING, and XAUTOCLAIM only if Redis is needed. Acknowledge after saving output and use actual message IDs.
3. Design a text/event-stream SSE endpoint with id, Last-Event-ID, event storage, and server replay. Reconnection must not create another job.
4. Separate session, harness, and sandbox. Draft agent-worker.service with example MemoryMax=512M, a non-root user, bounded concurrency, and dead_letter handling after max_attempts. Adapt memory to real capacity before deployment.

FINAL OUTPUT
Return a checklist for steps 0 through 4 with file names, design status, completion checks, unresolved inputs, and the first metrics to monitor. Distinguish planned checks from checks actually performed.
```
:::
:::
:::tab key="fill" label="Fill in yourself"

Replace every `[FILL: ...]` with your own value, then copy the whole block below as the first message to your chosen agent. Anything you leave blank or answer “not sure”, the agent asks about. After pasting, give the agent the article text. Read every proposal before approving it.

| Field | Example | Can be blank? |
|---|---|---|
| Task type | document summarization with multiple model/tool calls | No |
| Duration | 45 seconds/job (simulation) | No |
| Worker count | 2 workers (simulation) | No |
| Queue database | PostgreSQL, agent_jobs table | No |
| Progress needs | SSE with durable event logs | No |

Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```
Act as my system design assistant for "Task Queues and Async Workers for AI Agent Workflows".
Create local design files and explain the choices for a beginner.

CONTEXT
- Task type: [FILL: AI task type]
- Duration: [FILL: estimated job duration]
- Worker count: [FILL: worker count and concurrency limit]
- Queue database: [FILL: queue database in use]
- Progress needs: [FILL: polling or SSE and replay needs]

FIXED RULES
- Treat example traffic, duration, limits, and cost figures as simulations, not measurements.
- Never request or record real API keys, passwords, tokens, or production IPs. Use example.com.
- Do not run commands on production, change live gateways, or deploy services. Produce local templates only.
- Check dated official documentation before choosing provider-specific settings. Do not claim tests were run.
- Complete exactly one step per turn. Explain its output, then wait for "continue".
- If a required value is missing, ask before using it. Custom context overrides example parameters; recalculate dependent values.

STEPS
0. Design durable acceptance before 202 Accepted, job_id, idempotency_key, status_url, and events_url. Define queued, running, completed, failed, dead_letter, and job-owner authorization.
1. Draft queue-postgres.sql using FOR UPDATE SKIP LOCKED, max_attempts 3, and a 120-second example lease. Commit claims before calling models. Match locked_by and attempts when persisting output; design dead_letter maintenance and leases so old workers cannot overwrite new results.
2. Compare PostgreSQL with Redis Streams for the workload. Draft XADD, XGROUP CREATE, XREADGROUP, XACK, XPENDING, and XAUTOCLAIM only if Redis is needed. Acknowledge after saving output and use actual message IDs.
3. Design a text/event-stream SSE endpoint with id, Last-Event-ID, event storage, and server replay. Reconnection must not create another job.
4. Separate session, harness, and sandbox. Draft agent-worker.service with example MemoryMax=512M, a non-root user, bounded concurrency, and dead_letter handling after max_attempts. Adapt memory to real capacity before deployment.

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

- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), checked 9 December 2026.
- [PostgreSQL SELECT](https://www.postgresql.org/docs/current/sql-select.html), checked 9 December 2026.
- [Redis Streams](https://redis.io/docs/latest/develop/data-types/streams/), checked 9 December 2026.
- [MDN Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events), checked 9 December 2026.
- [WHATWG HTML Server-Sent Events](https://html.spec.whatwg.org/multipage/server-sent-events.html#the-last-event-id-header), checked 9 December 2026.
- [systemd.resource-control](https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html) and [systemd.special](https://www.freedesktop.org/software/systemd/man/latest/systemd.special.html), checked 9 December 2026.
- [Anthropic Managed Agents](https://www.anthropic.com/engineering/managed-agents), checked 9 December 2026.

## Questions and answers {#s9}

:::faq
? When should an AI task move from synchronous HTTP to an async queue and worker?
Move a task to a queue whenever it can run longer than a few seconds, chains multiple model or tool calls, or risks failing if the user closes their tab. The HTTP endpoint stores the job, returns `202 Accepted` with a `job_id`, and lets background workers run the slow work safely.

? Is PostgreSQL `FOR UPDATE SKIP LOCKED` enough for an initial AI worker queue?
Yes, for small to medium workloads on a single VPS, a PostgreSQL queue table using `FOR UPDATE SKIP LOCKED` avoids operating an extra broker. PostgreSQL 19.0 documentation specifically notes that `SKIP LOCKED` suits multiple consumers pulling from a queue-like table without lock contention when paired with `ORDER BY` and `LIMIT`.

? When does Redis Streams make more sense than a PostgreSQL queue table?
Switch to Redis Streams when message throughput is high, multiple independent consumer groups need to read the same event stream, or frequent queue polling starts competing with primary relational queries. Redis Streams provides `XADD`, `XGROUP CREATE`, `XREADGROUP`, `XACK`, `XPENDING`, and `XAUTOCLAIM` to recover stalled consumer work.

? Why is SSE often better than rapid polling for long AI agent progress updates?
Server-Sent Events pushes unidirectional updates from server to browser over standard HTTP using `Content-Type: text/event-stream`. By attaching event `id:` fields and resuming via `Last-Event-ID` after reconnects, clients stream live agent steps cleanly without flooding your API with repeated polling requests every second.
:::
