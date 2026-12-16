---
title: Choosing Data Storage: SQLite, Postgres, and Agent Memory
lead: Choose the right data storage on a VPS: when SQLite WAL fits, when to adopt PostgreSQL 19.0 with pgvector, separating object storage, and clean backup patterns.
heroAlt: A file folder, a database cylinder, a shelf of cubes, and an agent memory scroll stand in a row on a single plinth.
ctaTitle: Is your design in order?
ctaText: Match your result against the final checklist before moving on to SD4.
ctaBtn: Open the checklist
ctaHref: #s6
nextTitle: Continue to SD4
nextText: Once the checklist is complete, continue to SD4: Caching and Rate Limiting for AI Apps.
nextBtn: Review the checklist
nextHref: #s6
---

:::quick
## Quick summary
1. Avoid installing multiple databases on day one: match each storage type to your actual read, write, and file-size patterns.
2. For a single VPS with mostly reads and light writes, SQLite in WAL mode (`PRAGMA journal_mode=WAL;`) is fast and simple as long as all processes run on the same host.
3. Move to PostgreSQL (current release 19.0 as of Dec 9, 2026) once multiple workers or servers write concurrently or when you need indexed `JSONB` and richer concurrency control.
4. Keep agent conversation state tables separate from core business tables, add `pgvector` only when semantic search is needed, and keep PDFs or images in object storage.
5. Before Restic (A5) runs, produce consistent snapshots with `VACUUM INTO` (SQLite) or `pg_dump -Fc` (PostgreSQL) instead of copying live database files raw.
:::

Series A set up the host. Series B asks how the application should behave as load, data, and AI calls grow. Work on local design artifacts first, then choose the changes your project needs.

## 0. Match data to storage {#s1}

### 0.1 Choose from a small decision matrix

Reason: Read patterns, write concurrency, and file size are more useful than database fashion.

Business records and idempotency keys belong in relational tables. Recent chat history is ordered state; document retrieval is a separate semantic-search need. Large uploaded files can live in private object storage.

:::command title="Local laptop, project owner account, design file, not a shell command"
```
# Storage decision matrix (verify against your actual read/write profile)
1. SQLite (WAL mode)
   - Best for: 1 VPS, local disk only, low-to-medium traffic, single writer queue
   - Watch out: Only 1 active writer at a time; never run WAL over network storage

2. PostgreSQL 19.0
   - Best for: Many concurrent writers, multiple workers/nodes, indexed JSONB, strict schemas
   - Watch out: Needs service management, tuning, and regular logical/physical backups

3. PostgreSQL + pgvector
   - Best for: Semantic search over document chunks alongside relational filters & ACID JOINs
   - Watch out: HNSW indexes consume extra RAM; only add when keyword/SQL filters are not enough

4. Object Storage (Amazon S3 or S3-compatible bucket)
   - Best for: PDFs, images, audio, exports, and large agent artifacts
   - Watch out: Store only object keys and metadata in SQL; keep buckets private by default
```
:::

:::success
Each data category has a storage choice and a reason.
:::

![Illustration of four data storage types side by side: a compact local box, a multi-drawer relational cabinet, a connected vector lattice beside it, and a large archive crate for object files.](2026-12-09-sd3-isi-1-empat-wadah-penyimpanan-v2.webp)

## 1. Start with SQLite WAL on one host {#s2}

### 1.1 Configure WAL and the key table

Reference: [SQLite WAL](https://www.sqlite.org/wal.html), checked 9 December 2026.

Reason: WAL permits readers alongside a writer while busy_timeout allows a bounded wait for a lock.

Open a local exercise database with sqlite3 as its owner, then run the SQL. WAL still permits only 1 active writer; busy_timeout = 5000 does not eliminate lock errors. Keep all connections on the same host and local filesystem. The key table alone does not implement atomic idempotency.

:::command title="Local laptop or VPS, database owner role, sqlite3 exercise database"
```
-- Run once to switch database file to Write-Ahead Logging mode (SQLite WAL Docs)
PRAGMA journal_mode = WAL;

-- Run per connection: wait up to 5000 ms on write locks and enforce foreign keys
PRAGMA busy_timeout = 5000;
PRAGMA foreign_keys = ON;

-- Persist SD2 idempotency keys cleanly on a single VPS
CREATE TABLE IF NOT EXISTS idempotency_keys (
  idem_key TEXT PRIMARY KEY,
  payload_hash TEXT NOT NULL,
  status_code INTEGER NOT NULL,
  response_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_idempotency_expires_at
  ON idempotency_keys (expires_at);
```
:::

:::success
journal_mode returns wal and idempotency_keys exists; apply connection-specific settings on each connection.
:::

## 2. Separate agent state in PostgreSQL {#s3}

### 2.1 Create sessions and messages

Reference: [PostgreSQL](https://www.postgresql.org/docs/current/datatype-json.html), checked 9 December 2026.

Reason: Separate tables keep chat retention and business data management independent.

Use an installed PostgreSQL service and a database role allowed to create tables in the exercise database. The schema does not install PostgreSQL or schedule retention. Set a retention policy and update updated_at in application code. GIN is useful only when metadata queries need it.

:::command title="Local laptop or VPS, database owner role, psql exercise database"
```
-- Separate AI agent conversation state from core business tables (PostgreSQL 19.0)
CREATE TABLE IF NOT EXISTS agent_sessions (
  session_id TEXT PRIMARY KEY,
  user_ref TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  summary TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS agent_messages (
  message_id BIGSERIAL PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES agent_sessions (session_id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('system', 'user', 'assistant', 'tool')),
  content TEXT NOT NULL,
  tool_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- B-tree index for fast ordered conversation history per session
CREATE INDEX IF NOT EXISTS idx_agent_messages_session_created
  ON agent_messages (session_id, created_at);

-- GIN index only if you query inside JSONB metadata keys frequently
CREATE INDEX IF NOT EXISTS idx_agent_sessions_metadata_gin
  ON agent_sessions USING GIN (metadata);
```
:::

:::success
Both tables and the session/time index exist; deleting a session cascades to its messages.
:::

![Illustration of data separation: business records and agent conversation drawers sit neatly separated on the left, with thin reference cards pointing to large files inside an object storage crate on the right.](2026-12-09-sd3-isi-2-pemisahan-state-agent-dan-objek-v2.webp)

## 3. Add semantic search and object references {#s4}

### 3.1 Create vector storage when needed

Reference: [pgvector](https://github.com/pgvector/pgvector), checked 9 December 2026.

Reason: Vectors can support semantic retrieval alongside relational filters.

Install pgvector for your PostgreSQL deployment before CREATE EXTENSION, using an authorized database role. The 1536 dimensions are a placeholder. HNSW uses additional memory; add it when retrieval needs justify it. The commented vector literal is a sketch, not an executable query.

:::command title="Local laptop or VPS, database owner role, psql exercise database"
```
-- Enable pgvector extension once per database (pgvector official repo)
CREATE EXTENSION IF NOT EXISTS vector;

-- Example table for semantic chunks (1536 is a placeholder; match your embedding model)
CREATE TABLE IF NOT EXISTS knowledge_chunks (
  chunk_id BIGSERIAL PRIMARY KEY,
  doc_ref TEXT NOT NULL,
  chunk_text TEXT NOT NULL,
  embedding vector(1536) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- HNSW index for cosine distance (<=>); can be created even before loading rows
CREATE INDEX IF NOT EXISTS idx_knowledge_chunks_embedding_hnsw
  ON knowledge_chunks USING hnsw (embedding vector_cosine_ops);

-- Example top-5 cosine similarity query (replace vector literal with real embedding)
-- SELECT chunk_id, doc_ref, 1 - (embedding <=> '[0.01, ...]'::vector) AS similarity
-- FROM knowledge_chunks
-- ORDER BY embedding <=> '[0.01, ...]'::vector
-- LIMIT 5;
```
:::

:::success
The extension and table exist with dimensions matching your chosen embedding model.
:::

### 3.2 Keep file metadata in SQL

Reference: [Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html), checked 9 December 2026.

Reason: Object references let the database track files without including every binary in its dumps.

Create a private bucket separately and enable versioning if recovery requires it; this SQL does neither. Authorize object access in the application. Do not put secrets in object keys.

:::command title="Local laptop or VPS, database owner role, psql exercise database"
```
-- Store lightweight object references in SQL while binary files live in private object storage
CREATE TABLE IF NOT EXISTS uploaded_objects (
  object_id TEXT PRIMARY KEY,
  bucket_name TEXT NOT NULL,
  object_key TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL CHECK (size_bytes >= 0),
  sha256_hex TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Example placeholder row (never store public secrets inside bucket object keys)
-- bucket_name: 'example-bucket'
-- object_key:  'uploads/2026/12/doc-0001.pdf'
```
:::

:::success
SQL stores object keys and metadata while the file is held privately in object storage.
:::

## 4. Connect consistent snapshots to A5 {#s5}

### 4.1 Create a snapshot before Restic runs

Reference: [PostgreSQL pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html), checked 9 December 2026.

Reason: A consistent snapshot avoids backing up mismatched live database pages.

Choose the command for your database. Prepare a protected destination writable by the database owner, verify disk space, and use a fresh destination filename for each SQLite snapshot because VACUUM INTO requires a new or empty file. pg_dump captures one database, not cluster roles or object-storage contents; back those up separately. Schedule Restic only after the snapshot command succeeds and check a restore as in A5.

:::command title="Local laptop or VPS, application owner account, terminal"
```
# 1. SQLite safe online snapshot before Restic backup (SQLite Backup Docs)
sqlite3 /var/lib/app/app.db "VACUUM INTO '/var/backups/app-sqlite-snapshot.db';"

# 2. PostgreSQL 19.0 consistent custom-format dump without blocking readers/writers
# Replace app_db with your database name; restore later using pg_restore
pg_dump -Fc -f /var/backups/app-pg-snapshot.dump app_db

# Ensure /var/backups is included in A5 Restic backup paths (/etc/backup/paths.txt)
# and test restore periodically as covered in A5.
```
:::

:::success
A fresh snapshot is included in A5 backup paths and a restore can be checked independently.
:::

![Comparison of two database backup methods: the amber path on the left shows an incomplete raw copy taken during active writes, while the green path on the right shows a sealed consistent snapshot entering the backup vault.](2026-12-09-sd3-isi-3-snapshot-konsisten-vs-salinan-mentah-v2.webp)

## Final checklist {#s6}

:::checklist
- 0. Match data to storage
- 1. Start with SQLite WAL on one host
- 2. Separate agent state in PostgreSQL
- 3. Add semantic search and object references
- 4. Connect consistent snapshots to A5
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
Hello! Please help me choose the right data storage and draft my
starter schemas following the article: "Choosing Data Storage:
SQLite, Postgres, and Agent Memory". We are drafting local design
notes and SQL scripts first, not modifying a live production DB.

MY CONTEXT (ready to use; adjust to your project)
- App server count: 1 local VPS
- Write concurrency: light (can queue)
- Est. 1-year data size: < 10 GB
- Need semantic search: not yet
- Embedding dimensions: not used yet
- Stores large binary files: yes (PDFs and images)
- A5 Restic backup active: yes
- Experience level: beginner
- MODE: Guided

FIXED RULES (apply in every mode)
- Never run DROP TABLE, migrations, or write commands against a
  production database. Show every SQL file or snapshot command and
  wait for my confirmation before writing locally.
- Never ask for or print DB passwords, live connection strings, or
  S3 access keys. Use placeholders such as app_db and example-bucket.
- Never recommend SQLite WAL mode over a network filesystem.
- Never recommend a separate vector database when semantic search
  is not needed or PostgreSQL + pgvector is sufficient.
- Always include consistent snapshot commands (VACUUM INTO for
  SQLite or pg_dump -Fc for PostgreSQL) and warn against copying
  live database files raw.
- Work one stage per turn and wait for "continue".

MODE (defaults to Guided if blank)
- Strict: follow the article order and SQL examples verbatim.
- Guided: choose SQLite WAL or PostgreSQL 19.0 for my context and
  explain each decision.
- Fast: combine stages 0 and 1 in one turn, then continue one stage
  per turn.

Stages (matching the article order):
0. Map all my data types onto the 4-storage decision matrix and
   recommend the simplest fitting setup.
1. If SQLite WAL fits, prepare the PRAGMAs (WAL, busy_timeout,
   foreign_keys) and starter tables including idempotency_keys.
2. If PostgreSQL 19.0 fits (or as a migration blueprint), draft
   separate tables for agent_sessions, agent_messages, and indexes.
3. Evaluate pgvector (matching my embedding dimension if needed)
   and draft the SQL metadata reference table for Object Storage.
4. Prepare consistent snapshot commands (VACUUM INTO / pg_dump -Fc)
   and an integration checklist for A5 Restic backups.

Finish with status per stage (done, skipped for chosen DB, or
manual check) and explicit triggers for when to migrate storage.
```
:::
:::
:::tab key="fill" label="Fill in yourself"

Replace every `[FILL: ...]` with your own value, then copy the whole block below as the first message to your chosen agent. Anything you leave blank or answer “not sure”, the agent asks about. After pasting, give the agent the article text. Read every proposal before approving it.

| Field | Example | Can be blank? |
|---|---|---|
| App server count | 1 local VPS | No |
| Write concurrency | light (can queue) | No |
| Est. 1-year data size | < 10 GB | No |
| Need semantic search | not yet | No |
| Embedding dimensions | not used yet | No |
| Stores large binary files | yes (PDFs and images) | No |
| A5 Restic backup active | yes | No |
| Experience level | beginner | No |
| MODE | Guided | No |

Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hello! Please help me choose the right data storage and draft my
starter schemas following the article: "Choosing Data Storage:
SQLite, Postgres, and Agent Memory". We are drafting local design
notes and SQL scripts first, not modifying a live production DB.

MY CONTEXT (replace each [FILL: ...] for your project; never paste
DB passwords, live connection strings, or bucket access keys)
- App server count: [FILL: 1 VPS / multi-server]
- Write concurrency: [FILL: light / medium / many concurrent writers]
- Est. 1-year data size: [FILL: est. DB size, e.g. 5 GB]
- Need semantic search: [FILL: yes / not yet]
- Embedding dimensions: [FILL: model dimension, e.g. 1536, or none]
- Stores large binary files: [FILL: yes (list types) / no]
- A5 Restic backup active: [FILL: yes / not yet / not sure]
- Experience level: [FILL: beginner / intermediate / advanced]
- MODE: [FILL: Strict / Guided / Fast]

FIXED RULES (apply in every mode)
- Never run DROP TABLE, migrations, or write commands against a
  production database. Show every SQL file or snapshot command and
  wait for my confirmation before writing locally.
- Never ask for or print DB passwords, live connection strings, or
  S3 access keys. Use placeholders such as app_db and example-bucket.
- Never recommend SQLite WAL mode over a network filesystem.
- Never recommend a separate vector database when semantic search
  is not needed or PostgreSQL + pgvector is sufficient.
- Always include consistent snapshot commands (VACUUM INTO for
  SQLite or pg_dump -Fc for PostgreSQL) and warn against copying
  live database files raw.
- Work one stage per turn and wait for "continue".

MODE (defaults to Guided if blank)
- Strict: follow the article order and SQL examples verbatim.
- Guided: choose SQLite WAL or PostgreSQL 19.0 for my context and
  explain each decision.
- Fast: combine stages 0 and 1 in one turn, then continue one stage
  per turn.

Stages (matching the article order):
0. Map all my data types onto the 4-storage decision matrix and
   recommend the simplest fitting setup.
1. If SQLite WAL fits, prepare the PRAGMAs (WAL, busy_timeout,
   foreign_keys) and starter tables including idempotency_keys.
2. If PostgreSQL 19.0 fits (or as a migration blueprint), draft
   separate tables for agent_sessions, agent_messages, and indexes.
3. Evaluate pgvector (matching my embedding dimension if needed)
   and draft the SQL metadata reference table for Object Storage.
4. Prepare consistent snapshot commands (VACUUM INTO / pg_dump -Fc)
   and an integration checklist for A5 Restic backups.

Finish with status per stage (done, skipped for chosen DB, or
manual check) and explicit triggers for when to migrate storage.
```
:::
:::
:::

:::success
the agent starts with the first design stage and respects the stated boundaries.
:::

## Sources and review date {#s8}

Official sources referenced, checked 9 December 2026.

- SQLite Docs: [documentation](https://www.sqlite.org/whentouse.html).
- SQLite Docs: [documentation](https://www.sqlite.org/wal.html), [documentation](https://www.sqlite.org/pragma.html).
- SQLite Docs: [documentation](https://www.sqlite.org/backup.html), [VACUUM docs](https://www.sqlite.org/lang_vacuum.html).
- PostgreSQL Global Development Group: [documentation](https://www.postgresql.org/docs/current/index.html), [documentation](https://www.postgresql.org/docs/current/datatype-json.html), [documentation](https://www.postgresql.org/docs/current/indexes-types.html), [documentation](https://www.postgresql.org/docs/current/app-pgdump.html).
- pgvector Official Repository: [documentation](https://github.com/pgvector/pgvector).
- AWS Documentation: [documentation](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html).
- RFC Editor: [RFC](https://www.rfc-editor.org/rfc/rfc2606), [RFC](https://www.rfc-editor.org/rfc/rfc5737).

## Questions and answers {#s9}

:::faq
? When is SQLite in WAL mode still enough for production on a single VPS?
Official SQLite documentation notes that low-to-medium traffic sites, conservatively under roughly 100000 hits per day, run reliably on a single local host. WAL mode lets many readers run concurrently alongside one active writer, provided every process stays on the same machine rather than accessing the database over a network filesystem.

? Does AI agent conversation memory need a dedicated vector database from day one?
No. Ordered chat transcripts, task state, and idempotency keys belong in standard relational tables inside SQLite or PostgreSQL. Vector search such as `pgvector` becomes useful only when your agent needs semantic retrieval over large knowledge bases rather than reading recent messages for a specific session.

? Why should uploaded files like PDFs or images stay out of SQL tables?
Storing large binary files directly inside SQL rows inflates database size quickly, slows down dumps and restores, and competes for query memory buffers. Keep the actual files in object storage such as Amazon S3 or an S3-compatible bucket, and store only the object key and lightweight metadata in SQL.

? Why is copying live database files directly into a Restic backup risky?
While an app writes to SQLite (especially alongside `-wal` and `-shm` files) or a live PostgreSQL data directory, raw file copies can capture half-written pages that fail to restore. Generate a consistent snapshot first using `VACUUM INTO` or `pg_dump -Fc`, then back up that dump with Restic.
:::
