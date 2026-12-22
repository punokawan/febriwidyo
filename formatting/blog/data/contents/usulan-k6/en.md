---
title: Contract and Lease Risk Checker with Page-Level Citations
lead: Check an employment contract or lease for risky clauses with page-level citations, redacting personal data before the document is sent.
heroAlt: An open contract booklet on a coral clipboard, a gold magnifier revealing two warning flags, with a coral-roofed miniature house and a small robot holding a gold pen.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to K7
nextText: Next: a pull request reviewer and secret leak preventer in GitHub Actions.
nextBtn: Read K7
nextHref: slug:usulan-k7
---

:::quick
## Quick summary

1. Hide names, addresses, and ID numbers before the document goes to the model.
2. Require every finding to carry a page number and a quote, so you can open that page and check it yourself.
3. The result is a marker for clauses to read more closely, not a replacement for legal advice.
:::

Employment contracts and leases are full of clauses that are easy to miss. A model can help mark the parts that need attention, as long as each finding points to a page and the original quote. Check the provider's policy before sending any document.

## Hide personal data first {#s1}

Before sending the document, replace names, addresses, ID numbers, and account numbers with markers like [PARTY A] and [ADDRESS]. Keep the replacement table only on your own computer, then restore the real names after the result comes back.

![A flow diagram of five blocks: PDF Contract, Page Split [PAGE N], Local PII Redact, Paid API, and Local Quote Check.](resep6-2.webp)

## Findings must cite pages {#s2}

Ask the model to output a list of risky clauses in a fixed format: risk title, page number, the exact quote from that page, and a short reason. Clauses worth flagging include automatic renewal, late fees, one-sided termination, and extra-cost obligations.

If the quote cannot be found on the page it names, discard that finding.

![A porcelain risk finding card with four glass panels: Page 6, Verbatim Quote, Verified Match, and Question to Ask.](resep6-3.webp)

## How to check your checker {#s3}

1. Run it on a contract whose content you know and see whether the important clauses are flagged.
2. Open every page it names and match the quote.
3. Make sure personal data is really masked before it is sent.
4. Take the result to someone who understands the law when the stakes are high.

![A contract document with two coral flags, a Checklist board with four gold-ticked items, and a gold magnifier over an open book labeled Page 6, with an Open each page ribbon attached to the document.](resep6-4.webp)

## Notes that change the decision {#s4}

- This result is not legal advice. For high-value contracts, ask a professional.
- The model can miss clauses. Do not sign just because nothing was flagged.

## FAQ {#faq}

:::faq
? Why must findings include a page number and a quote?
Because that lets you check them yourself. If the quote is not on the page it names, you know the model was wrong. Without a quote, you have to trust a summary that may have misread or invented something.
? What data should be masked?
Names, addresses, ID numbers, account numbers, and phone numbers. Replace them with neutral markers before sending, keep the replacement table on your own computer, then restore the real names after the result comes back from the model.
? Can this replace a lawyer?
No. This tool only marks clauses that need a careful read. For high-value contracts or important decisions, ask someone who understands the law, and do not sign just because no clause was flagged.
? Which clauses usually need flagging?
Automatic renewal, late fees, one-sided termination, extra costs, and liability limits. This list is only a starting point, so add the clauses that matter in your situation to the prompt.
:::
