---
title: Personal Notes and Team SOP Search Engine on One VPS with SQLite FTS5
lead: Build a search engine for personal notes and team SOPs on one VPS with SQLite FTS5, plus local or low-cost embeddings, with no vector SaaS bill.
heroAlt: A cream shelf of binders and notebooks with coral spines, a gold magnifier over one softly glowing open binder, and a small robot holding a coral bookmark.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to K10
nextText: Next: a read-only MCP server for asking questions about sales reports.
nextBtn: Read K10
nextHref: slug:usulan-k10
---

:::quick
## Quick summary

1. Start with SQLite FTS5 keyword search. Often that is enough and there is no token cost.
2. Add embeddings only when meaning-based search feels needed, then compare prices per 1 million tokens.
3. OpenAI and Google embeddings have different prices, and Google's free tier uses your data to improve its products.
:::

Notes and SOPs pile up and become hard to search. You do not need a paid vector database service to start. One SQLite file on a VPS is enough. The embedding prices below were checked on Dec 20, 2026 and change quickly, so check the pricing pages before choosing.

## Keyword search with FTS5 {#s1}

FTS5 is the full-text search module in SQLite. Create a virtual table, fill it with your notes, then search with MATCH:

```sql
CREATE VIRTUAL TABLE notes USING fts5(title, body);
INSERT INTO notes (title, body) VALUES ('Refund SOP', 'Steps for returning money ...');
SELECT title FROM notes WHERE notes MATCH 'refund' ORDER BY rank;
```

Results are ordered by match quality (rank). In many cases this already finds the note you want with no API cost.

![A porcelain shelf of binders, a magnifier highlighting one glowing binder, and a search box floating above the shelf, labeled Keyword, FTS5, and Top match.](resep9-2.webp)

## Adding embeddings for meaning-based search {#s2}

Embeddings turn text into numbers so a question can match notes with a similar meaning even when the words differ. Prices per 1 million tokens (checked Dec 20, 2026):

| Model | Price per 1 million tokens |
|---|---|
| OpenAI text-embedding-3-small | USD 0.02 |
| OpenAI text-embedding-3-large | USD 0.13 |
| OpenAI text-embedding-ada-002 | USD 0.10 |
| Google gemini-embedding-2 (text) | USD 0.20 standard, USD 0.10 Batch |
| Google gemini-embedding-001 | USD 0.15 standard, USD 0.075 Batch |

On the OpenAI pricing page, the embedding table lists only the standard rate without a separate Batch row, even though the OpenAI Batch API guide lists /v1/embeddings with a 50% discount; check the Batch guide and billing page before budgeting. Google has a free tier, but Google uses its data to improve its products, so do not use it for confidential notes. The price of local embedding models on a VPS was not checked here.

![A dot map: Text cards turn into Embedding dots, and a gold Question dot sits near two Nearest dots joined by thin glass lines.](resep9-3.webp)

## How to check your search {#s3}

1. Prepare 10 questions whose notes you know, then check whether that note appears at the top of the results.
2. Compare keyword-only search with the one that adds embeddings.
3. Estimate the embedding cost for all your notes with the prices above.
4. Make sure confidential notes are not sent to the free tier.

![Two result panels side by side, Keyword only on the left and With embedding on the right, three rows each, with the top row of the right panel glowing gold.](resep9-4.webp)

## Notes that change the decision {#s4}

- Embedding prices change. Check the OpenAI and Google pricing pages before choosing.
- If your notes are confidential, consider local embeddings.

## Sources and attribution {#s5}

Official documentation (checked Dec 20, 2026).

- [OpenAI: text-embedding-3-small](https://developers.openai.com/api/docs/models/text-embedding-3-small)
- [OpenAI: API pricing](https://developers.openai.com/api/docs/pricing)
- [OpenAI: Batch guide](https://developers.openai.com/api/docs/guides/batch)
- [Google: Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing)
- [SQLite: FTS5](https://www.sqlite.org/fts5.html)

## FAQ {#faq}

:::faq
? Do I need a paid vector database?
Not to start. SQLite FTS5 already gives keyword search in one file, with no SaaS bill. Add embeddings only when meaning-based search feels needed, and compare prices first.
? Which embedding is cheapest?
According to prices checked on Dec 20, 2026, OpenAI text-embedding-3-small is USD 0.02 per 1 million tokens, the cheapest in this list. Check the pricing page again before choosing, because prices can change.
? Is Google's free tier safe for notes?
Better not for confidential notes. The free tier uses your data to improve Google's products. For sensitive data, use a paid tier whose policy you have checked, or local embeddings.
? Is there a Batch discount for OpenAI embeddings?
The OpenAI Batch API guide lists /v1/embeddings as a supported endpoint at 50% lower cost, though the OpenAI pricing table only displays the standard rate for embedding rows. Check the latest Batch and pricing pages before budgeting. For Google, Batch prices are listed separately on the pricing page.
:::
