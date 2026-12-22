---
title: Receipt and PDF Invoice Extractor Directly to CSV and Spreadsheets
lead: Turn receipt photos, notes, and PDF invoices into CSV or spreadsheet rows using a strict schema and a flag column for human review.
heroAlt: A stack of receipts feeds a coral scanner, and a glowing coral glass tube carries data tiles into a cream table grid with coral cells.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to K6
nextText: Next: a contract risk checker with page citations.
nextBtn: Read K6
nextHref: slug:usulan-k6
---

:::quick
## Quick summary

1. Fix the CSV schema first, then ask the model to fill the same columns for every document.
2. Check numbers with ordinary math: the line items add up to the subtotal, and subtotal plus tax equals the total.
3. Mark rows that do not match in a flag column, add a CSV formula guard, and have a human review them before they enter the spreadsheet.
:::

Retyping receipts one by one is slow and error-prone. A model that can read images and PDFs can turn them into table rows, as long as its output is constrained and checked. Model names and prices change quickly, so check the official pages of the provider you use.

## A strict schema for every document {#s1}

Decide fixed columns, for example date, store name, item name, quantity, unit price, subtotal, tax, total, currency, and one flag column (for example Needs Review). Ask for JSON or CSV output with exactly the same column names, and ask for empty values for unreadable data, not guesses.

![A flow diagram of five porcelain blocks joined by glass pipes: Receipt / PDF, Multimodal JSON, Math Check, Formula Guard, and CSV / Sheets.](resep5-2.webp)

## A number checker and the flag column {#s2}

Do not trust the model's numbers as they are. Run ordinary checks in code:

1. Quantity times unit price equals the line subtotal.
2. The sum of all line items equals the subtotal, and subtotal plus tax (minus any discount) equals the document total.
3. The date is correctly formatted and the currency is recognized.

If anything does not match, fill the flag column with the reason and keep that row out of the main spreadsheet until it is checked.

![A porcelain scale compares a pan, Subtotal + Tax, with a pan, Total, with a gold seal, Needs Review, above it.](resep5-3.webp)

## CSV formula guard {#s3}

Before writing to CSV or spreadsheets, add a formula guard (CSV Guard). According to the OWASP CSV Injection guide (checked Dec 20, 2026), cells starting with =, +, -, or @ can be run as formulas when opened in spreadsheet apps. Neutralize text columns such as store or item names starting with those characters, for example by prefixing a single quote ('=CMD). A single-quote prefix does not always hold up in Microsoft Excel after the file is saved and reopened. For Excel, OWASP suggests a tab character prefix inside double quotes.

![A spreadsheet cell shield labeled CSV Guard: =CMD enters on a conveyor belt and comes out safe as '=CMD.](resep5-4.webp)

## How to check your extractor {#s4}

1. Run 10 receipts whose content you know and compare the results with the originals.
2. Try a blurry or tilted photo, then make sure uncertain rows are flagged.
3. Check that subtotal plus tax (minus any discount) matches the document total.
4. Make sure documents with personal data are not sent to a provider without permission.
5. Put =CMD in one store name, then make sure it is neutralized in the CSV output.

## Notes that change the decision {#s5}

- Financial documents hold sensitive data. Mask account numbers or names where possible before sending.
- For official bookkeeping, still have a human check every flagged row.

## Sources and attribution {#s6}

Official documentation (checked Dec 20, 2026).

- [OWASP: CSV Injection](https://owasp.org/www-community/attacks/CSV_Injection)

## FAQ {#faq}

:::faq
? Why do I need a strict schema?
A fixed schema makes the output always have the same columns, so it is easy to merge into one spreadsheet. Without a schema, the model may change column names or order, and results from several documents become hard to combine.
? How do I handle misread numbers?
Do not rely on the model alone. Check with ordinary math, such as quantity times unit price, the sum of all lines against the subtotal, and subtotal plus tax against the total. If they do not match, flag the row in the flag column and have a human check it before it enters the spreadsheet.
? What if text on the receipt is unreadable?
Ask the model to leave that value empty instead of guessing, then set the flag. That way you know exactly which rows need manual completion, and false numbers do not reach your bookkeeping.
? May I send invoices with customer data to a provider?
Check the provider's privacy and data retention policy first. Mask names and account numbers when they are not needed for extraction. For very sensitive documents, consider a local model.
:::
