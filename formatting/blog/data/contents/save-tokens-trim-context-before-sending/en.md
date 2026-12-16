---
title: Save Tokens: Trim Your Context Before Sending
lead: Save AI tokens before sending a prompt: start fresh threads, trim history and logs, cap output tokens, and count tokens for free with Claude and Gemini.
heroAlt: Illustration of trimming long chat history and raw logs into a compact prompt context before sending to an AI model.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to F13
nextText: When you are done, continue to F13: Set API Spending Caps and Usage Alerts.
nextBtn: Back to the first step
nextHref: #s1
---

:::quick
## Quick summary

1. Keep new topics separate from irrelevant history.
2. Send necessary file or log excerpts instead of all raw material.
3. Count input before generation, then set an answer format and limit.
:::

Tokens are pieces of data processed by a model. In conversations carrying history, earlier messages and replies become part of later input. [Anthropic documentation](https://platform.claude.com/docs/en/build-with-claude/context-windows) (checked Dec 10, 2026), explains this accumulation. Do not assume every chat app sends history identically.

## 4 steps to trim context before sending a prompt {#s1}

### 1. Start a fresh topic or summarize history

Open a fresh conversation when switching jobs. Carry a summary of important decisions rather than the whole conversation. Compaction means condensing history while preserving needed context.

**Location and account: AI chat app, your personal account in the old conversation.** This prompt selects decisions worth carrying forward; read and correct the summary before opening a new conversation.

```
Summarize the final decisions, technical constraints, and unfinished steps from this conversation in no more than 8 short points (under 200 words). Leave out abandoned ideas and old trial outputs so I can use the summary as starting context in a new thread.
```

### 2. Trim raw files and logs

**Location and account: local laptop, your developer account in the Git project directory.** These commands show change size, an example diff excerpt, and the final 60 log lines so you can select relevant material.

```
git diff --stat
git diff -- src/app.js | head -n 120
tail -n 60 logs/error.log
```

Replace src/app.js and logs/error.log with project files. The 120 and 60 limits are examples rather than universal rules. Do not remove the underlying error or context needed to reproduce it. Remove access tokens and customer data before sending.

### 3. Count input using official endpoints

According to [Anthropic Token counting](https://platform.claude.com/docs/en/build-with-claude/token-counting) (checked Dec 10, 2026), its counting endpoint is free and has separate request limits. Counting still sends material to the provider, so do not use secrets as sample input.

**Location and account: local laptop terminal, your Claude API developer account with ANTHROPIC_API_KEY set in the environment.** This example counts a text payload before paid generation. Replace the sample text with screened material.

```
curl https://api.anthropic.com/v1/messages/count_tokens \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "content-type: application/json" \
  -H "anthropic-version: 2026-10-21" \
  -d '{"model":"claude-opus-5-5","system":"Summarize the error in at most 3 points.","messages":[{"role":"user","content":"Replace this with the relevant error log excerpt."}]}'
```

**Location and account: local laptop terminal, your Gemini API developer account with GEMINI_API_KEY set in the environment.** This calls Gemini's counter to compare input size before and after trimming.

```
curl -X POST "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:countTokens" \
  -H "x-goog-api-key: $GEMINI_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Api-Revision: 2026-05-20" \
  -d '{"contents":[{"parts":[{"text":"Replace this with the text or log excerpt to count."}]}]}'
```

Model names and API versions refer to official documentation (checked Dec 10, 2026). Check [Claude](https://platform.claude.com/docs/en/build-with-claude/token-counting) and [Gemini](https://ai.google.dev/gemini-api/docs/tokens) before copying, especially if your account rejects a model or header. Sample payloads use English; your input can use another language.

### 4. Cap answer length and specify a format

Request a clear format, such as at most 3 points covering cause, change, and verification. In generation requests, set the output cap appropriate to the API and model: max_tokens for Claude or max_output_tokens where that field is supported. Do not copy parameter names across providers without checking the format.

An excessively small limit can cut an answer off before completion. Leave enough room for the required result rather than choosing the smallest possible number.

![Bar chart comparing growing input token accumulation in one long thread versus resetting with a compact summary.](t8-2.webp)

## How to verify your token savings {#s2}

| Step | Compare |
|---|---|
| Establish a baseline | Same task, model, and answer criteria |
| Count input | Claude input_tokens or Gemini countTokens totalTokens before and after |
| Check generation | Claude/OpenAI usage or Gemini usageMetadata from actual responses |
| Check quality | Necessary evidence and context remain available |
| Record cost | Token usage and applicable rates rather than text length alone |

Pre-generation counts help estimate input. Actual response metadata supports usage verification; field names can vary by API version.

![Three-step API token-saving workflow: trim inputs, count tokens first, then send with an output cap.](t8-3.webp)

## Notes that affect your decision {#s3}

[OpenAI Conversation state](https://developers.openai.com/api/docs/guides/conversation-state) (checked Dec 10, 2026), explains that previous_response_id still bills earlier input tokens in the chain. Saving a conversation ID does not automatically make its history free. The guide also covers context compaction.

The [Gemini Long context](https://ai.google.dev/gemini-api/docs/long-context) (checked Dec 10, 2026) records a Gemini 4 context window of 1,048,576 tokens shared by input, thinking, and output. Do not fill the whole space with input without leaving answer room; check the limits of your actual model.

## Sources and attribution {#s4}

Official documentation (checked Dec 10, 2026).

- [platform.claude.com: context-windows](https://platform.claude.com/docs/en/build-with-claude/context-windows)
- [platform.claude.com: token-counting](https://platform.claude.com/docs/en/build-with-claude/token-counting)
- [platform.claude.com: overview](https://platform.claude.com/docs/en/api/overview)
- [ai.google.dev: tokens](https://ai.google.dev/gemini-api/docs/tokens)
- [ai.google.dev: long-context](https://ai.google.dev/gemini-api/docs/long-context)
- [developers.openai.com: conversation-state](https://developers.openai.com/api/docs/guides/conversation-state)

## Frequently asked questions {#faq}

:::faq
? Why does staying in one long chat thread make token usage grow so quickly?
According to Anthropic's Context Windows documentation, every previous user message and assistant reply accumulates inside the context window and becomes part of the input on the next turn. The longer a thread runs, the more old tokens you resend every single time. Starting a fresh thread per topic stops that snowball.
? Does passing `previous_response_id` in the OpenAI Responses API avoid paying for older turns?
No. OpenAI's official Conversation State documentation checked on Dec 10, 2026 states that all previous input tokens across the response chain are still billed as input tokens in the API. While `previous_response_id` simplifies state management, you still need fresh threads, summaries, or compaction to cut repeated input volume.
? Can you estimate a prompt's token count before sending an expensive API call?
Yes. Anthropic's `POST /v1/messages/count_tokens` endpoint is free to use and runs on rate limits separate from message generation. Google Gemini also offers a `countTokens` REST endpoint per model so you can measure input size first and trim oversized logs or files before running generation.
? When is context trimming enough versus adding prompt caching?
Trimming context helps on every single request because it strips stale history, redundant logs, and unrelated files right away. Prompt caching adds extra savings only when your workflow repeatedly sends the same large static prefix within a short window, such as fixed system instructions, tool schemas, or reference manuals.
:::