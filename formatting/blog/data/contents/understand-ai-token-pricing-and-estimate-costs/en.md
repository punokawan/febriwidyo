---
title: Understand AI Token Pricing and Estimate Your Costs
lead: A beginner guide to reading AI API token prices per million tokens: input vs output rates, thinking tokens, the 50% Batch discount, and a formula for your monthly bill.
heroAlt: Porcelain and glass illustration of four chip-logo coins gliding toward a calculator, with a stack of coins beside it.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and the FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: On to G2
nextText: Once you can estimate costs, continue to G2: Track AI Usage and Set Spending Caps.
nextBtn: Read G2
nextHref: slug:track-ai-usage-and-set-spending-caps
---

:::quick
## Quick summary

1. AI API bills are counted in tokens, not words. Output rates are usually about 5 times input rates, and thinking tokens are billed as output.
2. Count tokens first with the free official endpoints, then multiply by the price per million tokens. For work that is not urgent, the Batch API cuts the rate by 50%.
3. Do not guess cost from word count. Measure 10 real inputs, then add a 1.3 times safety margin before you set a budget.
:::

Many beginners are surprised when the first bill is far above what they worked out in their head. The cause is almost always the same: you pay for tokens, and there are more of them than you can see. Every rate in this article was checked on Dec 17, 2026. Model names and prices change fast, so check the official pricing pages in the sources section before you decide.

## Tokens are not words, and Indonesian often needs more of them {#s1}

A token is a piece of text the model works with. It can be part of a word, a whole word, or a punctuation mark. In English, one word averages about 1.3 tokens. Indonesian text, code, and JSON full of symbols often split into more pieces, so the same content costs more tokens.

Tokenizers can also change between model generations. The Claude documentation (checked Dec 17, 2026) says models from version 4.7 onward use a new tokenizer that produces roughly 30% more tokens for the same text than earlier generations. That means a token count from an old model should not be reused as is for a new one.

![Two rows of porcelain blocks: a sentence becomes four large blocks and JSON becomes eleven small blocks, labeled SENTENCE, JSON and TOKENS.](biaya1-2.webp)

## Five bill components beyond the base input price {#s2}

Price per million tokens (checked Dec 17, 2026, in USD, input and output):

| Provider | Model | Input | Output |
|---|---|---|---|
| OpenAI | gpt-6-luna | $0.10 | $0.50 |
| OpenAI | gpt-6.2-sol | $2 | $10 |
| OpenAI | gpt-6.3-astra | $8 | $40 |
| Claude | claude-haiku-5-5 (up to 100K) | $0.10 | $0.50 |
| Claude | claude-haiku-5-5 (above 100K) | $0.50 | $2.50 |
| Claude | claude-sonnet-5-5 | $2 | $10 |
| Claude | claude-opus-5-5 | $4 | $20 |
| Gemini | gemini-3.5-flash-lite | $0.30 | $2.50 |
| Gemini | gemini-3.8-flash (promo until Dec 31, 2026) | $0.75 | $3.75 |
| Gemini | gemini-3.8-flash (from Jan 1, 2027) | $1.50 | $7.50 |
| Gemini | gemini-4-carbon | $4 | $20 |

The Gemini 3.8 Flash promo ends Dec 31, 2026, so this table must be refreshed before the article goes live. These five things decide the number on your invoice.

### 1. The input to output ratio

Output almost always costs about 5 times more than input. An app that writes long answers pays far more than one that only classifies.

### 2. Thinking tokens

Reasoning models produce internal thinking tokens. These are billed at the output rate even when some of them are never shown to the user.

### 3. Long-context thresholds

Some models raise the price of the whole request once the context passes a threshold. Examples from the official pricing pages: `gpt-6.3-astra` above 272K input tokens uses OpenAI's long-context rate table (see its official pricing page), and `gemini-3.1-pro-preview` above 200K rises from $2 and $12 to $4 and $18.

### 4. Caching and the Batch API

OpenAI, Claude, and Gemini all give a 50% discount on the Batch API, which is asynchronous processing with a 24-hour completion window. On Claude, this discount can stack with prompt caching. The deeper caching math is covered in [F9](slug:prompt-caching-when-it-saves-money-and-when-it-does-not).

### 5. Built-in tools and multimodal input

Web search is billed separately from tokens: $10 per 1,000 searches on Claude, $25 per 1,000 standard calls on OpenAI, and on Gemini 5,000 free searches per month and then $14 per 1,000. Search results that enter the context are still counted as input tokens.

![Four amber glass bars labeled INPUT, OUTPUT, THINKING and LONG CONTEXT; the last two are the tallest.](biaya1-3.webp)

## Count tokens for free before you send a request {#s3}

All three major providers have an official endpoint that counts tokens without a token charge (checked Dec 17, 2026).

| Provider | How to count | Notes |
|---|---|---|
| OpenAI | `POST /v1/responses/input_tokens` | Counts messages, tool schemas, images, and files |
| OpenAI (local) | The `tiktoken` library | Free for plain text on GPT-4o and GPT-5 (`o200k_base`). Does not yet cover the official GPT-6 mapping, images, or tool schemas |
| Claude | `POST /v1/messages/count_tokens` | Separate from inference rate limits. Supports system prompts, tools, images, and PDFs |
| Gemini | `countTokens` or `count_tokens` | Quota up to 3,000 RPM on Google Cloud. A local tokenizer is available in the SDK |

**Where and which account: the API docs of the provider you use, with your project's API key.** Use the provider's official endpoint for exact numbers, not `tiktoken`, when your model is not from OpenAI or the input contains images and tool schemas.

## A formula and a simulation for monthly cost {#s4}

The formula is simple: requests per month times average tokens, divided by one million, times the price per million tokens, for input and output separately. The function below computes it, with an optional Batch discount.

**Where and which account: your laptop or a local server, your own Node.js project.** Copy it into your cost module and fill in the rates from the official pricing page.

```js
export function estimateMonthlyApiCost({
  requestsPerDay,
  avgInputTokens,
  avgOutputTokens,
  inputRatePerMillion,
  outputRatePerMillion,
  batchDiscount = false,
  daysPerMonth = 30
}) {
  const totalIn = requestsPerDay * daysPerMonth * avgInputTokens;
  const totalOut = requestsPerDay * daysPerMonth * avgOutputTokens;
  const factor = batchDiscount ? 0.5 : 1.0;
  const inputCost = (totalIn / 1_000_000) * inputRatePerMillion * factor;
  const outputCost = (totalOut / 1_000_000) * outputRatePerMillion * factor;
  return {
    monthlyInputTokens: totalIn,
    monthlyOutputTokens: totalOut,
    totalUsd: Number((inputCost + outputCost).toFixed(2))
  };
}
```

Estimate for a summarizing bot with 200 requests per day, averaging 1,500 input tokens and 300 output tokens (9 million input tokens and 1.8 million output tokens per month), using the rates checked Dec 17, 2026:

| Model class | Price per million tokens | Cost per month |
|---|---|---|
| Mini | $0.10 and $0.50 | about $1.80 |
| Mid-tier | $2 and $10 | about $36 |
| Mid-tier, via Batch API | $2 and $10, 50% off | about $18 |
| Flagship | $8 and $40 | about $144 |

The figures above are illustrative estimates, not real invoices. The gap between classes can be 80 times for the same workload, so choose the model class only after testing its quality on your own task.

### How to check your estimate

1. Take 10 real inputs, complete with the system prompt and tool definitions.
2. Run them through the official token-counting endpoint and note the average.
3. Put that average into the formula, then multiply the result by 1.3 as a safety margin.
4. Once the app is running, compare against the usage numbers in the provider dashboard during the first week.

![Three glass boards labeled COUNT TOKENS (FREE), ESTIMATE MONTHLY COST and BATCH OR CACHE, joined by gold arrows.](biaya1-4.webp)

## Notes that change the decision {#s5}

- The Gemini 3.8 Flash promo rate rises on Jan 1, 2027. Recalculate before choosing this model for a long-term budget.
- Using `tiktoken` for Claude or Gemini gives off-target numbers because their tokenizers differ. Use the token-counting endpoint of the provider you pay.
- Model names, rates, and long-context thresholds change fast. Check the official pricing page again right before you set a budget.

## Sources and attribution {#s6}

Official documentation (checked Dec 17, 2026).

- [developers.openai.com: pricing](https://developers.openai.com/api/docs/pricing)
- [developers.openai.com: input_tokens](https://developers.openai.com/api/reference/resources/responses/subresources/input_tokens)
- [developers.openai.com: batch](https://developers.openai.com/api/docs/guides/batch)
- [github.com: openai/tiktoken](https://github.com/openai/tiktoken)
- [platform.claude.com: token-counting](https://platform.claude.com/docs/en/build-with-claude/token-counting)
- [platform.claude.com: pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- [platform.claude.com: batch-processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing)
- [aistudio.google.com: tokens](https://aistudio.google.com/docs/tokens)
- [aistudio.google.com: batch-api](https://aistudio.google.com/docs/batch-api)
- [aistudio.google.com: pricing](https://aistudio.google.com/docs/pricing)

## FAQ {#faq}

:::faq
? Why is my AI API bill much higher than my input-token estimate?
Three causes are common. First, output tokens almost always cost about five times more than input tokens. Second, reasoning models bill internal thinking tokens at the output rate. Third, chat history, tool definitions, and documents resent on every turn make the total token count balloon far beyond the visible message.
? Do OpenAI, Claude, and Gemini charge for calling their token-counting endpoints?
No. The official counting endpoints, which are POST /v1/responses/input_tokens on OpenAI, POST /v1/messages/count_tokens on Claude, and countTokens on Gemini, are free to call and do not reduce your token balance. Use them before sending a large request, so an oversized prompt or attachment shows up before any money is spent.
? Is the tiktoken library accurate enough to estimate cost for every AI model?
Not for every model. Tiktoken is fast for estimating plain text on OpenAI models up to the GPT-5 family, but it does not count images, PDFs, or tool schemas, and it is not the tokenizer used by Claude or Gemini. For the most exact numbers, use each provider's official token-counting endpoint.
? When should I use the Batch API to cut token cost by up to 50%?
Use the Batch API for work that does not need an instant answer in front of a user, such as summarizing hundreds of reviews, extracting an invoice archive overnight, or labeling data in bulk. OpenAI, Claude, and Gemini give a 50% discount with a completion window of up to 24 hours, without lowering model quality.
:::
