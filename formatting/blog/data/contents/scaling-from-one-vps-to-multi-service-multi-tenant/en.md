---
title: Scaling and Multi-Tenant Isolation
lead: Plan growth from one VPS to multiple services, check Caddy routing locally, and introduce PostgreSQL tenant policies with explicit authorization boundaries.
heroAlt: The architecture grows from one VPS to a separate database and worker, then two APIs behind a proxy.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: See the whole series
nextText: 
nextBtn: Back to the first step
nextHref: #s1
---

:::quick
## Quick summary
1. Measure the bottleneck before choosing a larger VPS or more nodes.
2. Move durable state out of API processes before adding replicas.
3. Add readiness checks and a reversible migration plan.
4. Carry authorized tenant context through database, queue, cache, and tools.
:::

Your support assistant now serves several customer organizations. One customer submits a large batch while another needs an immediate answer. I would separate the capacity question from the isolation question: how do requests get served, and whose data can each request reach? The names, ports, and intervals below are fictional examples.

## 0. Choose a growth trigger {#s1}

I suggest recording endpoint latency, queue age, CPU, memory, and database contention over a representative workload. Agree on a service target before changing infrastructure. The following is a decision aid, not a capacity guarantee or price comparison.

| Observation | Next investigation |
|---|---|
| One inefficient query dominates | Query plan and indexing |
| Memory pressure with spare CPU | Larger memory allocation |
| Batch work delays interactive tasks | Separate worker capacity |
| API capacity is exhausted | Replica readiness and shared state |

Do not promise a tenant count from RAM alone. Compare measured capacity and actual provider quotes, including storage, backup, and operational work.

## 1. Prepare processes for replication {#s2}

The Twelve-Factor approach keeps durable state in backing services rather than relying on process memory or local files across requests. [The Twelve-Factor App: Processes](https://12factor.net/processes), checked December 10, 2026.

For this walkthrough, inventory conversation state, uploaded files, idempotency records, and queued jobs. Give each an explicit storage owner. My proposed order is optimization, a larger VPS when justified, separate database or workers, then multiple API nodes. Reassess after each change rather than treating this as a mandatory migration ladder.

## 2. Inspect routing locally {#s3}

Caddy supports multiple upstreams, balancing policies, and active health checks. [Caddy reverse_proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy), checked December 10, 2026.

Here `/healthz` means the process responds; `/readyz` means the instance may receive traffic. These are our application contracts. The demo returns success for both and does not check a database. Replace readiness with bounded checks for dependencies actually needed to serve requests.

Place: local project file `health_demo.py`, project owner account, Python available. Create a small backend for inspecting routing.

```
from http.server import BaseHTTPRequestHandler, HTTPServer
import os

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        # Demo readiness only. Replace with bounded dependency checks.
        status = 200 if self.path in ("/healthz", "/readyz") else 404
        self.send_response(status)
        self.end_headers()
        self.wfile.write(b"ok" if status == 200 else b"not found")

HTTPServer(("127.0.0.1", int(os.environ["PORT"])), Handler).serve_forever()
```

The `PORT=...` commands use a Linux/macOS shell. If `python` is unavailable outside a virtual environment, use `python3` for both backends.

Place: local terminal A, project owner account. Start the first example backend.

```
PORT=9001 python health_demo.py
```

Place: local terminal B, project owner account. Start the second example backend.

```
PORT=9002 python health_demo.py
```

Place: local project file `Caddyfile`, project owner account, Caddy installed. Configure a local-only proxy and illustrative health intervals.

```
http://localhost:8080 {
    reverse_proxy 127.0.0.1:9001 127.0.0.1:9002 {
        lb_policy round_robin
        health_uri /readyz
        health_status 200
        health_interval 10s
        health_timeout 2s
    }
}
```

Place: local terminal C, project owner account. Run the example proxy in the foreground.

```
caddy run --config ./Caddyfile --adapter caddyfile
```

Place: local terminal D, project owner account. Request the readiness route through the proxy.

```
curl --fail --show-error http://localhost:8080/readyz
```

Then stop one backend, allow health detection, and repeat the request. Check backend console records to see which process receives traffic. This only explores local routing; it does not demonstrate availability across machines. Stop all example processes when finished.

![The proxy routes traffic to the ready backend and avoids the unready backend.](sd8-3.webp)

## 3. Put tenant authorization before data access {#s4}

Tenant isolation must prevent one tenant from accessing another tenant’s resources. The implementation depends on the architecture. [AWS SaaS Lens: Tenant Isolation](https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/tenant-isolation.html), checked December 10, 2026.

My proposed request path is authentication, membership verification, authorized tenant context, then resource access. Never treat a tenant ID supplied in a prompt as authorization. Apply the same boundary to retrieval filters, object keys, cache keys, queued jobs, and tool credentials. Define per-tenant concurrency and spending controls separately from that boundary.

PostgreSQL RLS filters row access through policies. Superusers and BYPASSRLS roles bypass it; table owners normally do too, unless forced. [PostgreSQL Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html), checked December 10, 2026.

Place: disposable local PostgreSQL database, local superuser account (`postgres`). Create an isolated teaching table and a restricted runtime role.

```
CREATE ROLE app_runtime NOLOGIN NOSUPERUSER NOBYPASSRLS;
CREATE TABLE notes (
    tenant_id text NOT NULL,
    note_id text NOT NULL,
    body text NOT NULL,
    PRIMARY KEY (tenant_id, note_id)
);
INSERT INTO notes VALUES
    ('tenant-a', 'note-1', 'A private note'),
    ('tenant-b', 'note-1', 'B private note');
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON notes TO app_runtime
    USING (tenant_id = current_setting('app.tenant_id', true))
    WITH CHECK (tenant_id = current_setting('app.tenant_id', true));
GRANT SELECT, INSERT, UPDATE, DELETE ON notes TO app_runtime;
```

PostgreSQL roles are cluster-wide; remove `app_runtime` when cleaning up the exercise after removing its table and grants. The administrator seeds the table; the application must connect through a dedicated login with only the necessary runtime membership. Do not give that login table ownership or BYPASSRLS. The custom setting below is an application-supplied context, not independent proof of identity. Only trusted application code may select it after checking membership; never expose arbitrary SQL to tenants.

Place: the same disposable database, local superuser account (`postgres`), required here for `SET LOCAL ROLE app_runtime`. Temporarily assume the runtime role to compare tenant visibility, then roll back the context.

```
BEGIN;
SET LOCAL ROLE app_runtime;
SELECT set_config('app.tenant_id', 'tenant-a', true);
SELECT tenant_id, note_id FROM notes;
ROLLBACK;
BEGIN;
SET LOCAL ROLE app_runtime;
SELECT set_config('app.tenant_id', 'tenant-b', true);
SELECT tenant_id, note_id FROM notes;
ROLLBACK;
```

Expect each transaction to expose only its selected tenant. Also inspect missing context and rejected cross-tenant writes in separate rolled-back transactions. This example is a policy lesson, not a complete authentication or connection-pool integration.

![Two tenant paths pass authentication and membership checks before reaching their own databases.](sd8-2.webp)

## 4. Plan the migration and rollback {#s5}

Before moving traffic, I would require a restore rehearsal, compatible schema changes, a capacity comparison, and a rollback owner. Shift traffic gradually while comparing observability signals and evaluation results before and after the move. Keep queue deduplication and tenant authorization identical across old and new workers. Define when to stop the migration before it begins.

## Final checklist {#s6}

| Step | How to check | Done? |
|---|---|---|
| 0 | Bottleneck and service target are recorded. | ☐ |
| 1 | Durable state has an explicit shared storage owner. | ☐ |
| 2 | Local requests continue after one backend is removed. | ☐ |
| 3 | Tenant visibility, missing context, and forbidden writes are checked. | ☐ |
| 4 | Restore, traffic shift, and rollback have named owners. | ☐ |

## Apply it with your agent {#agent}

:::tabs
:::tab key="ready" label="Ready to use"

Copy the whole block below as the first message to your chosen agent, then give it the article text. Read every proposal before approving it. Want to use your own data? Choose “Fill in yourself”.

:::command title="AI agent: paste as the first message; not a shell command"
```wrap
Help me implement steps 0 through 4 of “Scaling and Multi-Tenant Isolation” locally for a support assistant. Begin with a bottleneck inventory, demonstrate two local backends through Caddy, and review PostgreSQL tenant policies in a disposable database. Use fictional tenants and keep authorization separate from tenant labels. Stop after each step for my review. Do not request secrets or modify production. Finish with a migration checklist and rollback decisions.
```
:::
:::
:::tab key="fill" label="Fill in your context"

Replace every bracketed field with your own value, then copy the whole block below as the first message to your chosen agent. Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```wrap
Help me implement steps 0 through 4 of “Scaling and Multi-Tenant Isolation” locally. My application is [application], database is [database], tenant model is [model], service target is [target], and budget is [budget]. Require these fields before implementation. Review bottlenecks, durable state, readiness, and tenant authorization. Use a disposable database and fictional tenants. Stop after each step for my review. Do not request secrets or modify production. Finish with a migration and rollback checklist.
```
:::
:::
:::

## Key points {#s8}

- Scale in response to evidence.
- Prepare state and readiness before replicas.
- Review tenant authorization end to end.

## Sources {#s9}

- [Caddy reverse_proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy), checked December 10, 2026.
- [PostgreSQL Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html), checked December 10, 2026.
- [AWS SaaS Lens: Tenant Isolation](https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/tenant-isolation.html), checked December 10, 2026.
- [The Twelve-Factor App: Processes](https://12factor.net/processes), checked December 10, 2026.

## FAQ {#faq}

:::faq
? When should I choose a larger VPS?
I would consider it when measurements point to a resource limit that a larger machine can address, and the full cost remains acceptable. First compare query improvements and workload separation. This article gives no universal traffic threshold: choose using your service target, workload evidence, provider quotes, and ability to operate the next design.

? Does tenant_id provide isolation?
A tenant label describes context; it does not prove permission. In this design, trusted application code first verifies membership and then selects the authorized context. Review every storage and tool path against that decision. The database example narrows row access, but the surrounding application must still prevent callers from choosing arbitrary tenant settings.

? Do two API processes remove every failure point?
The local exercise only demonstrates routing between processes. Before planning multiple machines, I would separately review the proxy, database, queue, shared storage, and external provider. Define which failures the design must tolerate, then inspect each dependency. Keep the availability claim limited to the scenario you can actually demonstrate and operate.
:::
