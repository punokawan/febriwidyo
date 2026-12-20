---
title: Automated Customer Review Triage and Reply Drafts Using Batch API
lead: Triage hundreds of customer reviews and draft replies through the Batch API at a 50% discount, with every reply still reviewed by a human.
heroAlt: A small robot sorts a pile of review bubbles marked with hearts and frowns into three tiered coral trays, the tallest one under a glass dome.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to K9
nextText: Next: a notes search engine with SQLite FTS5.
nextBtn: Read K9
nextHref: slug:usulan-k9
---

:::quick
## Quick summary

1. The Batch API gives a 50% discount and results within a 24-hour window, which suits reviews that are not urgent.
2. Both OpenAI and Anthropic Batch are not eligible for ZDR, so do not use it when review data must be ZDR.
3. Replies stay drafts: a human reviews before sending.
:::

Hundreds of reviews do not need an answer this second. Work that can wait is cheapest through the Batch API. The discount figures and limits below were checked on Dec 20, 2026 and can change, so check the official pages before using them.

## Why Batch suits triage {#s1}

The Batch API processes many requests at once and finishes within a set time window, at a lower price.

| Provider | Discount | Window | Limit per batch |
|---|---|---|---|
| OpenAI | 50% | 24 hours (24h only) | 50,000 requests and a 200 MB file |
| Anthropic | 50% | expires in 24 hours, results available for 29 days | 100,000 requests or 256 MB |

Source: both providers' official documentation, checked Dec 20, 2026.

![A stack of review bubbles going into a coral box labeled Batch, with a porcelain clock labeled 24h with a gold arrow and a 50% off tag.](resep8-2.webp)

## The triage and reply draft flow {#s2}

1. Collect reviews into a file, one request per review.
2. Ask the model for a category (for example praise, complaint, question), an urgency level, and a reply draft.
3. Submit as a batch, then fetch the results when done.
4. **A human reviews the drafts** before they go to customers.

High-urgency complaints should not wait for a batch. Handle them manually or with a regular call.

![Three tiered trays under glass domes labeled Praise, Question, and Complaint, each holding review bubbles, with a small porcelain robot arranging them.](resep8-3.webp)

## Batch and ZDR {#s3}

ZDR (zero data retention) means the provider does not keep your data. According to the documentation (checked Dec 20, 2026), OpenAI /v1/batches is not eligible for ZDR (30-day retention, files kept until deleted), and Anthropic Batch is listed as "ZDR: Not eligible". So Batch is not suitable when review data must be ZDR.

## How to check your triage {#s4}

1. Run 20 reviews you know and compare the categories.
2. Make sure every draft goes through human review.
3. Make sure reviews with personal data are masked before entering a batch.
4. Check the first batch's cost against the pricing page.

![A Draft reply card in an envelope, a magnifier over a document labeled Human review, and a glass gate with a checkmark in front of the envelope labeled Send.](resep8-4.webp)

## Notes that change the decision {#s5}

- Batch discounts and limits change. Check both providers' Batch pages.
- Reviews can hold customers' personal data. Mask it before sending.

## Sources and attribution {#s6}

Official documentation (checked Dec 20, 2026).

- [OpenAI: Batch guide](https://developers.openai.com/api/docs/guides/batch)
- [Anthropic: Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing)
- [OpenAI: Your data (ZDR and endpoint retention)](https://developers.openai.com/api/docs/guides/your-data)

## FAQ {#faq}

:::faq
? How big is the Batch API discount?
The discount is 50% at OpenAI and Anthropic according to official documentation (checked Dec 20, 2026), in return for results arriving within a 24-hour window. It suits non-urgent work like review triage.
? Is Batch eligible for ZDR?
No. OpenAI /v1/batches is listed as not eligible for ZDR, and Anthropic Batch is listed as ZDR Not eligible. If your review data must be ZDR, do not use Batch and consider regular calls.
? May replies be sent to customers automatically?
Better not to. A model can get the tone or facts wrong. Treat results as drafts reviewed by a human, especially for complaints or anything involving money and store policy.
? What do I do with an urgent complaint?
Do not wait for a batch. Mark it high urgency, then handle it manually or with a regular call. Batch suits the rest of the reviews that can wait up to the 24-hour window.
:::
