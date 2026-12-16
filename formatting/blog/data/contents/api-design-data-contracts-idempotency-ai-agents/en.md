---
title: API Design, Data Contracts, and Idempotency Around AI Agents
lead: Practical API design for AI apps and agents: enforce strict JSON Schema data contracts, choose right HTTP status codes, and guard actions with Idempotency-Key.
heroAlt: A robot agent and a server gripper hold a contract with a green seal as arrows from two identical request icons merge into a single result box.
ctaTitle: Is your design in order?
ctaText: Match your result against the final checklist before moving on to SD3.
ctaBtn: Open the checklist
ctaHref: #s6
nextTitle: Continue to SD3
nextText: Once the checklist is complete, continue to SD3: Choosing Data Storage: SQLite, Postgres, and Agent Memory.
nextBtn: Review the checklist
nextHref: #s6
---

:::quick
## Quick summary
1. Separate safe read endpoints (`GET`) from mutating endpoints (`POST`, `PUT`, `DELETE`) and return accurate HTTP status codes (`201`, `400`, `409`, `422`).
2. Lock down request and AI output formats using explicit JSON Schema with `required` and `"additionalProperties": false`.
3. Always revalidate payloads in server code even when the AI model uses structured output mode.
4. Protect `POST` actions with a client-generated `Idempotency-Key` header (random UUID, no personal data) so retries never duplicate work.
5. Store a payload hash alongside each idempotency key and return `409 Conflict` if the same key is reused with different parameters.
:::

Series A set up the host. Series B asks how the application should behave as load, data, and AI calls grow. Work on local design artifacts first, then choose the changes your project needs.

## 0. Map reads and writes {#s1}

### 0.1 Inventory two example endpoints

Reason: Two concrete endpoints keep the contract exercise small enough to inspect.

GET reads ticket state; POST creates a ticket and may trigger another system. Keep authorization checks on the server for both routes.

:::command title="Local laptop, project owner account, design file, not a shell command"
```
# Example API contract scope (replace example.com with your domain later)
Base URL: https://api.example.com/v1

1. Read endpoint (safe & idempotent by HTTP semantics)
   GET /v1/tickets/{ticket_id}
   - Purpose: Read ticket status and summary
   - Side effects: None (no Idempotency-Key needed)

2. Write endpoint (non-idempotent by default -> needs schema + Idempotency-Key)
   POST /v1/tickets
   - Purpose: Create a support ticket (called by web form or AI agent tool)
   - Side effects: Inserts a record and notifies support queue
```
:::

:::success
Each endpoint has a documented intended effect.
:::

## 1. Define HTTP methods and status codes {#s2}

### 1.1 Choose explicit response semantics

Reference: [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), checked 9 December 2026.

Reason: Specific statuses help clients distinguish invalid input from a state conflict.

Use RFC 9110 for method semantics. The 200 replay response is this tutorial's contract; an idempotent API can instead replay the original status. Stripe's storage pattern is inspiration, not an identical implementation.

:::command title="Local laptop, project owner account, design file, not a shell command"
```
# Minimal HTTP status contract for POST /v1/tickets (RFC 9110)
201 Created                -> New ticket created (first valid call for this key)
200 OK                     -> Replayed saved response for the same Idempotency-Key + same payload
400 Bad Request            -> Malformed JSON syntax or missing required Idempotency-Key header
422 Unprocessable Content  -> Valid JSON syntax, but fails schema or business rules
409 Conflict               -> Same Idempotency-Key reused with a different request payload
```
:::

:::success
The contract distinguishes 400, 422, and 409 instead of hiding all errors in 200 responses.
:::

## 2. Validate the data contract {#s3}

### 2.1 Write a strict JSON Schema

Reference: [JSON Schema](https://json-schema.org/understanding-json-schema/reference/object), checked 9 December 2026.

Reason: Required fields and a closed property set make the expected payload explicit.

Use this schema as a contract for API input and model output, then validate again on the server. Model providers support different subsets of JSON Schema.

:::command title="Local laptop, project owner account, design file, not a shell command"
```
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "CreateTicketPayload",
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "description": "Short summary of the customer issue."
    },
    "priority": {
      "type": "string",
      "enum": ["low", "medium", "high"],
      "description": "Allowed ticket priority level."
    },
    "category": {
      "type": "string",
      "enum": ["billing", "technical", "account"],
      "description": "Target support queue."
    },
    "customer_ref": {
      "type": "string",
      "description": "Opaque internal customer ID, never raw email."
    }
  },
  "required": ["title", "priority", "category", "customer_ref"],
  "additionalProperties": false
}
```
:::

:::success
Types, enum, required, and additionalProperties are explicit.
:::

### 2.2 Validate in application code

Reference: [Gemini structured outputs](https://ai.google.dev/gemini-api/docs/structured-output), checked 9 December 2026.

Reason: Server checks catch invalid values before a database write or tool action.

Save validate_ticket.py beside idempotency_store.py in a local exercise folder. Check string types before set membership so arrays and objects produce validation errors rather than Python exceptions.

:::command title="Local laptop, project owner account, file validate_ticket.py"
```
#!/usr/bin/env python3
"""Minimal server-side contract validator using Python standard library only."""

ALLOWED_KEYS = {"title", "priority", "category", "customer_ref"}
ALLOWED_PRIORITIES = {"low", "medium", "high"}
ALLOWED_CATEGORIES = {"billing", "technical", "account"}

def validate_ticket_payload(payload: object) -> list[str]:
    errors: list[str] = []
    if not isinstance(payload, dict):
        return ["Payload must be a JSON object."]

    # Reject unknown keys (mirrors JSON Schema additionalProperties: false)
    extra_keys = set(payload.keys()) - ALLOWED_KEYS
    if extra_keys:
        errors.append(f"Unexpected fields: {sorted(extra_keys)}")

    # Enforce required fields
    missing_keys = ALLOWED_KEYS - set(payload.keys())
    if missing_keys:
        errors.append(f"Missing required fields: {sorted(missing_keys)}")
        return errors

    # Enforce string types and length bounds not enforced by LLM decoding
    title = payload["title"]
    if not isinstance(title, str) or not (5 <= len(title.strip()) <= 120):
        errors.append("title must be a string between 5 and 120 characters.")

    if not isinstance(payload["priority"], str) or payload["priority"] not in ALLOWED_PRIORITIES:
        errors.append("priority must be one of: low, medium, high.")

    if not isinstance(payload["category"], str) or payload["category"] not in ALLOWED_CATEGORIES:
        errors.append("category must be one of: billing, technical, account.")

    ref = payload["customer_ref"]
    if not isinstance(ref, str) or not (3 <= len(ref.strip()) <= 64):
        errors.append("customer_ref must be a string between 3 and 64 characters.")

    return errors
```
:::

:::success
Valid input returns \[\]; invalid input returns errors suitable for a 422 response.
:::

![Illustration of a data contract filter gate: matching geometric shapes pass cleanly to the right, while an unexpected amber shape is blocked at the gate.](2026-12-09-sd2-isi-1-gerbang-validasi-skema-v2.webp)

## 3. Protect POST retries {#s4}

### 3.1 Send one key per intended action

Reason: Reusing a key after a timeout lets the server recognize the same intended action.

This curl illustrates the HTTP request shape; the code below does not start an HTTP server. Use it only after wiring your own authenticated endpoint. Use a fresh random UUID for each new action and keep that UUID for retries. Never put personal data or secrets in the key.

:::command title="Local laptop or VPS, application owner account, terminal"
```
# Example POST request with a client-generated UUID v4 Idempotency-Key (RFC 2606 domain)
curl -i -X POST https://api.example.com/v1/tickets \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: 7c9e6679-7425-40de-944b-e07fc1f90ae7" \
  -d '{
    "title": "Invoice PDF fails to load",
    "priority": "medium",
    "category": "billing",
    "customer_ref": "cust_000123"
  }'
```
:::

:::success
An integrated endpoint creates one ticket on the first call and returns that ticket on a retry.
:::

### 3.2 Compare a payload fingerprint

Reference: [Stripe](https://docs.stripe.com/api/idempotent_requests), checked 9 December 2026.

Reason: A stored fingerprint detects accidental reuse of a key with different input.

This in-memory example demonstrates sequential calls in one process only. Restart, multiple workers, simultaneous calls, and expiry can permit duplicates. For a live service, scope keys by authenticated account and operation, and atomically commit the business write and key record in a database; coordinate external effects separately. The 24-hour TTL is an example policy.

:::command title="Local laptop, project owner account, file idempotency_store.py"
```
#!/usr/bin/env python3
"""Minimal idempotency handler with payload fingerprint check (stdlib only)."""

from datetime import datetime, timedelta, timezone
import hashlib
import json
from typing import Any

from validate_ticket import validate_ticket_payload

TTL_HOURS = 24  # Example pruning window inspired by Stripe API v1 pattern

def payload_fingerprint(payload: dict[str, Any]) -> str:
    canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()

class InMemoryIdempotencyStore:
    """Demo store for local design checks; persist in SQLite/PostgreSQL in SD3."""

    def __init__(self) -> None:
        self._records: dict[str, dict[str, Any]] = {}
        self._counter = 0

    def handle_create_ticket(
        self, key: str, payload: dict[str, Any]
    ) -> tuple[int, dict[str, Any]]:
        if not key or len(key) > 255:
            return 400, {"error": "Idempotency-Key must be 1 to 255 characters."}

        # Do not cache invalid payloads before endpoint execution begins
        errors = validate_ticket_payload(payload)
        if errors:
            return 422, {"error": "validation_failed", "details": errors}

        now = datetime.now(timezone.utc)
        fingerprint = payload_fingerprint(payload)
        existing = self._records.get(key)

        if existing and existing["expires_at"] > now:
            if existing["fingerprint"] != fingerprint:
                return 409, {
                    "error": "idempotency_conflict",
                    "message": "Idempotency-Key reused with different payload.",
                }
            return 200, existing["response_body"]

        # Simulate one sequential action for this live key
        self._counter += 1
        body = {
            "ticket_id": f"tkt_{self._counter:05d}",
            "title": payload["title"].strip(),
            "priority": payload["priority"],
            "category": payload["category"],
        }
        self._records[key] = {
            "fingerprint": fingerprint,
            "response_body": body,
            "expires_at": now + timedelta(hours=TTL_HOURS),
        }
        return 201, body
```
:::

:::success
Sequential calls return 201, then 200 for the same payload, or 409 for a changed payload.
:::

![Two packets marked with the same lock approach an agent station. A green path leads to the saved result.](2026-12-09-sd2-isi-2-alur-idempotency-key-v2.webp)

## 4. Check failure scenarios locally {#s5}

### 4.1 Run the contract checks

Reason: A local check makes rejection, replay, and conflict behavior visible.

Run with Python 3.9 or later from the folder containing both files. The script covers 3 scenario groups across 4 calls; inspect the output against the expected statuses.

:::command title="Local laptop or VPS, application owner account, terminal"
```
# Run a quick local check covering 422 validation, 201/200 idempotent replay, and 409 conflict
python3 - <<'EOF'
from idempotency_store import InMemoryIdempotencyStore

store = InMemoryIdempotencyStore()
key = "7c9e6679-7425-40de-944b-e07fc1f90ae7"
valid = {
    "title": "Invoice PDF fails to load",
    "priority": "medium",
    "category": "billing",
    "customer_ref": "cust_000123",
}

# 1. Extra unexpected field -> 422 (and key is NOT consumed)
print("Case 1 (extra field):", store.handle_create_ticket(key, {**valid, "admin": True}))
# 2. First valid request -> 201 Created
print("Case 2 (first call):", store.handle_create_ticket(key, valid))
# 3. Safe retry with same key and payload -> 200 OK with same ticket_id
print("Case 3 (same retry):", store.handle_create_ticket(key, valid))
# 4. Same key reused with modified payload -> 409 Conflict
print("Case 4 (key reuse):", store.handle_create_ticket(key, {**valid, "priority": "high"}))
EOF
```
:::

:::success
Expected statuses are 422, 201, 200, 409; the middle responses share tkt_00001.
:::

![Comparison of two idempotency key checks: matching keys with identical payload seals pass on the top track, while matching keys with mismatched seals trigger an amber shield on the bottom track.](2026-12-09-sd2-isi-3-deteksi-konflik-payload-v2.webp)

## Final checklist {#s6}

:::checklist
- 0. Map reads and writes
- 1. Define HTTP methods and status codes
- 2. Validate the data contract
- 3. Protect POST retries
- 4. Check failure scenarios locally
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
Hello! Please help me design and review my API contract following
the article: "API Design, Data Contracts, and Idempotency Around AI
Agents". We are working in my local project folder, not production.

MY CONTEXT (ready to use; adjust if needed)
- Example domain: api.example.com
- Backend language: Python (stdlib)
- Primary write action: POST /v1/tickets (create ticket)
- API callers: web app + AI agent
- Starter key store: in-memory (local demo)
- Key TTL: 24 hours
- Experience level: beginner
- MODE: Guided

FIXED RULES (apply in every mode)
- Show file changes or local commands before writing and wait for
  my confirmation. Never touch a production VPS.
- Never put secrets, API keys, real emails, or personal data inside
  sample payloads or Idempotency-Key values. Use example.com and
  placeholder values only.
- Every object JSON Schema must include required and
  "additionalProperties": false, paired with server-side validation
  for string lengths and business rules.
- Never cache an idempotency key when payload validation fails
  (400/422); return 409 Conflict if a key is reused with a
  different payload.
- Never invent command output. Ask me to run local checks if you
  cannot run them yourself.
- Work one stage per turn and wait for "continue".

MODE (defaults to Guided if blank)
- Strict: follow the article examples verbatim, one stage per turn.
- Guided: adapt endpoints to my write action and explain changes.
- Fast: combine stages 0 and 1 in one turn, then continue one stage
  per turn.

Stages (matching the article order):
0. Separate my endpoints into safe reads and mutating actions.
1. Define the HTTP method and status code table (200, 201, 400,
   409, 422) for the primary write action.
2. Draft the strict JSON Schema and a lightweight server validator.
3. Build a sample curl request with Idempotency-Key plus the key
   store and payload hash check.
4. Prepare a 4-case local check (422 extra field, 201 initial
   create, 200 safe replay, and 409 payload conflict).

Finish with status per stage (passed, needs revision, or not yet
run) and note what must move to persistent storage in SD3.
```
:::
:::
:::tab key="fill" label="Fill in yourself"

Replace every `[FILL: ...]` with your own value, then copy the whole block below as the first message to your chosen agent. Anything you leave blank or answer “not sure”, the agent asks about. After pasting, give the agent the article text. Read every proposal before approving it.

| Field | Example | Can be blank? |
|---|---|---|
| Example domain | api.example.com | No |
| Backend language | Python (stdlib) | No |
| Primary write action | POST /v1/tickets (create ticket) | No |
| API callers | web app + AI agent | No |
| Starter key store | in-memory (local demo) | No |
| Key TTL | 24 hours | No |
| Experience level | beginner | No |
| MODE | Guided | No |

Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hello! Please help me design and review my API contract following
the article: "API Design, Data Contracts, and Idempotency Around AI
Agents". We are working in my local project folder, not production.

MY CONTEXT (replace each [FILL: ...] for your project; never paste
API keys, tokens, or real customer data)
- Example domain: [FILL: example domain, e.g. api.example.com]
- Backend language: [FILL: Python / TypeScript / Go / other]
- Primary write action: [FILL: primary write action, e.g. create order]
- API callers: [FILL: web / mobile / AI agent / webhook]
- Starter key store: [FILL: in-memory / SQLite / PostgreSQL]
- Key TTL: [FILL: key retention window, e.g. 24 hours]
- Experience level: [FILL: beginner / intermediate / advanced]
- MODE: [FILL: Strict / Guided / Fast]

FIXED RULES (apply in every mode)
- Show file changes or local commands before writing and wait for
  my confirmation. Never touch a production VPS.
- Never put secrets, API keys, real emails, or personal data inside
  sample payloads or Idempotency-Key values. Use example.com and
  placeholder values only.
- Every object JSON Schema must include required and
  "additionalProperties": false, paired with server-side validation
  for string lengths and business rules.
- Never cache an idempotency key when payload validation fails
  (400/422); return 409 Conflict if a key is reused with a
  different payload.
- Never invent command output. Ask me to run local checks if you
  cannot run them yourself.
- Work one stage per turn and wait for "continue".

MODE (defaults to Guided if blank)
- Strict: follow the article examples verbatim, one stage per turn.
- Guided: adapt endpoints to my write action and explain changes.
- Fast: combine stages 0 and 1 in one turn, then continue one stage
  per turn.

Stages (matching the article order):
0. Separate my endpoints into safe reads and mutating actions.
1. Define the HTTP method and status code table (200, 201, 400,
   409, 422) for the primary write action.
2. Draft the strict JSON Schema and a lightweight server validator.
3. Build a sample curl request with Idempotency-Key plus the key
   store and payload hash check.
4. Prepare a 4-case local check (422 extra field, 201 initial
   create, 200 safe replay, and 409 payload conflict).

Finish with status per stage (passed, needs revision, or not yet
run) and note what must move to persistent storage in SD3.
```
:::
:::
:::

:::success
the agent starts with the first design stage and respects the stated boundaries.
:::

## Sources and review date {#s8}

Official sources referenced, checked 9 December 2026.

- RFC Editor: [RFC](https://www.rfc-editor.org/rfc/rfc9110.html).
- MDN Web Docs: [documentation](https://developer.mozilla.org/en-US/docs/Glossary/Idempotent).
- JSON Schema Docs: [documentation](https://json-schema.org/overview/what-is-jsonschema), [documentation](https://json-schema.org/understanding-json-schema/reference/object).
- Google AI for Developers: [documentation](https://ai.google.dev/gemini-api/docs/structured-output).
- Stripe API Documentation: [documentation](https://docs.stripe.com/api/idempotent_requests).
- RFC Editor: [RFC](https://www.rfc-editor.org/rfc/rfc2606), [RFC](https://www.rfc-editor.org/rfc/rfc5737).

## Questions and answers {#s9}

:::faq
? What is an idempotency key and why does it matter when AI agents call APIs?
An idempotency key is a client-generated unique identifier, such as a random UUID in the `Idempotency-Key` header, that lets a server recognize retried `POST` requests. When a network timeout occurs or an AI agent repeats a tool call, the server returns the original outcome instead of duplicating actions.

? Why must a server still validate AI model outputs even when JSON Schema is enabled?
Gemini API documentation notes that structured output mode enforces only a JSON Schema subset and ignores rules such as `minLength`, `maxLength`, or `uniqueItems` during token generation. Even syntactically valid JSON can carry wrong business values, so application code must validate every payload before triggering real actions.

? When should an API return HTTP `400`, `422`, or `409` status codes?
Under RFC 9110, return `400 Bad Request` when the request syntax is malformed, such as broken JSON. Return `422 Unprocessable Content` when JSON parses cleanly but fails semantic or schema validation. Return `409 Conflict` for state clashes, such as reusing an idempotency key with a different payload.

? Do `GET` and `DELETE` requests also need an `Idempotency-Key` header?
No. Both RFC 9110 and Stripe documentation explain that safe methods such as `GET`, along with `PUT` and `DELETE`, are already idempotent by HTTP definition. Reserve `Idempotency-Key` for `POST` endpoints or actions that create new records and trigger external side effects.
:::
