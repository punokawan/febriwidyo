---
title: Low-Cost RAG on a Small VPS
lead: Build RAG around documents, embeddings, and vector retrieval. Compare pgvector and sqlite-vec, then estimate costs from explicit token assumptions.
heroAlt: A jade-green mini server on a cream podium with stacks of document cards and a green glass tube leading to a magnifier inside a glass dome.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
---

:::quick
## Quick summary

RAG retrieves relevant document passages before a model writes an answer. Start with a small collection, choose vector storage that fits your existing environment, and check retrieval quality. Calculate embeddings separately from answer generation and VPS costs. Require source references and define behavior for questions the documents cannot answer.
:::

## RAG in four steps {#s1}

For a sample application, use a collection of your own product guides. The goal is to answer from those guides, rather than from everything on the internet.

1. Split documents at meaningful section boundaries. Keep titles, origins, and passage identifiers.
2. Create embeddings, numerical representations used for similarity search.
3. Store vectors alongside text and source identities.
4. Retrieve relevant passages for a question, then send them to the answer model.

When documents change, update the affected passages. This is an initial design; choose passage size by checking retrieval results, rather than following a universal number.

## Choose vector storage {#s2}

| Option | Starting consideration |
|---|---|
| pgvector | Consider when you already use Postgres |
| sqlite-vec | Consider for a SQLite-based design |
| API embeddings | Calculate token costs and check data policies |
| Local embeddings | Check model size and hardware needs first |

According to the [pgvector README](https://github.com/pgvector/pgvector), checked December 13, 2026, HNSW and IVFFlat indexes involve different memory and build-time tradeoffs. Do not add an index simply because it is available; check retrieval needs and memory usage on your own collection.

The [sqlite-vec README](https://github.com/asg017/sqlite-vec), checked December 13, 2026, describes the project as pre-v1 with possible breaking changes. Plan upgrades and keep data copies before relying on it for an important application.

## An embedding cost example {#s3}

Author assumptions: 1000 pages at 500 tokens each produce 500000 tokens for one embedding pass. At the Standard `text-embedding-3-small` rate of USD 0.02 per 1000000 tokens, that example costs USD 0.01, using [OpenAI pricing](https://developers.openai.com/api/docs/pricing), checked December 13, 2026.

This is an initial embedding calculation, rather than a monthly bill or price offer. Add document updates, question embeddings, answer generation, storage, and VPS costs according to usage.

When choosing another service, read its data rules before submitting documents. The [Gemini pricing page](https://aistudio.google.com/docs/pricing), checked December 13, 2026, notes free-tier content use for product improvement; check applicable terms before sending sensitive documents.

## How to check {#s4}

Prepare questions with known answers in the guides. First check whether retrieval returns the right passage, then whether the answer cites that passage. Separate retrieval failures from answer-generation errors.

Include questions the documents cannot answer. Define a response that acknowledges missing information instead of inventing it. On a small VPS, measure process and index memory as the collection grows before expanding usage.

## Frequently asked questions {#faq}

:::faq
? Does RAG require a GPU?
A RAG design can use API embeddings rather than running an embedding model locally on the VPS. Compute requirements still depend on the chosen components. Assess collection size, storage, and the answer model separately. Do not assume every local model will fit simply because the VPS can already run the application.
? Should I choose pgvector or sqlite-vec?
Start with your existing storage environment and application requirements. Consider pgvector when your data lives in Postgres, and sqlite-vec for a SQLite-based design. Check update operations, memory usage, and compatibility. The checked source describes sqlite-vec as pre-v1, so prepare for changes and keep copies of data before upgrading.
? How much does embedding 1000 pages cost?
Assuming 500 tokens per page, 1000 pages produce 500000 tokens. At the Standard text-embedding-3-small rate of USD 0.02 per 1000000 tokens checked December 13, 2026, initial embeddings cost USD 0.01 in this example. That excludes question embeddings, document updates, answer generation, storage, and the cost of the VPS.
? How can I reduce invented RAG answers?
Check that retrieval finds the right source before judging answer wording. Ask answers to reference available passages and define behavior when information is missing. Use questions with reference answers and questions outside the documents to test both situations. Source references still need checking rather than acceptance merely because they look convincing.
:::

## GEO summary {#s5}

RAG combines document retrieval with answer generation. Assess storage, embeddings, and indexes against your own collection. Initial embedding costs differ from total application costs; check source retrieval, answer accuracy, memory use, and provider data policies.

## Related articles {#s6}

Part 1: [Safe and Controlled Vibe Coding: Spec-Driven Workflows, Git Checkpoints, Automated Tests, and Secret Protection](slug:safe-controlled-vibe-coding).

Part 3: [Deterministic Workflows vs AI Agents: When You Actually Need an Agent and How to Stop Token-Burning Loops](slug:deterministic-workflows-vs-ai-agents).

Part 4: [Practical MCP with Least Privilege](slug:practical-mcp-with-least-privilege).

Part 5: [Agent Memory and Light Observability](slug:agent-memory-and-light-observability).

## Sources {#s7}

Sources checked December 13, 2026.

- [pgvector](https://github.com/pgvector/pgvector)
- [sqlite-vec](https://github.com/asg017/sqlite-vec)
- [OpenAI pricing](https://developers.openai.com/api/docs/pricing)
- [Gemini pricing](https://aistudio.google.com/docs/pricing)