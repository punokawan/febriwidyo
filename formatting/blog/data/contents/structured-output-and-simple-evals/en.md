---
title: Structured Output and Simple Evals
lead: Use a JSON schema for LLM output, handle refusals and incomplete responses, and measure quality with simple evaluations you can repeat.
heroAlt: Rows of blue cubes pass through a gate with a gold checkmark.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
---

:::quick
## Quick summary

Structured output helps programs receive responses that follow a schema. Correct structure does not guarantee correct content. Define business rules, handle refusals and incomplete responses, and build examples with reference answers. Run the same evaluation whenever a prompt or model changes so that quality changes can be checked against consistent criteria.
:::

## Start with one data contract {#s1}

Imagine an application that classifies customer messages as `billing`, `technical`, or `other`. These category names are examples designed for this article. The program needs one consistently readable category, rather than a paragraph it must interpret.

Define a required `category` field, a string type, and an allowed list of values. This is a data contract design, not an API configuration ready to submit. Match the schema to the features supported by your chosen provider and model.

According to the [OpenAI Structured Outputs guide](https://platform.openai.com/docs/guides/structured-outputs), checked December 13, 2026, JSON mode ensures valid JSON, while Structured Outputs constrains responses to a schema under supported conditions.

| Check | What to establish |
|---|---|
| JSON syntax | The program can read the JSON structure |
| Schema | Fields, types, and values meet the supported contract |
| Meaning | The category matches the message |
| Business rules | The result is suitable for the application workflow |

The [Gemini documentation](https://ai.google.dev/gemini-api/docs/structured-output), checked December 13, 2026, emphasizes validating values in the application. A schema-compliant JSON response can still be semantically wrong.

## Practical response handling {#s2}

1. Define the data contract and categories before writing the prompt.
2. Select a structured output feature available for your model.
3. Check response status before treating content as completed data.
4. Handle refusals, truncation, and API failures through separate paths.
5. Validate business rules before using the result for another action.

For Anthropic, the [structured outputs documentation](https://docs.claude.com/en/docs/build-with-claude/structured-outputs), checked December 13, 2026, identifies `stop_reason: "refusal"` and `stop_reason: "max_tokens"` as conditions to handle. Do not force those responses through the ordinary success path.

## Build a simple evaluation {#s3}

As an initial author recommendation, collect 20 to 50 messages with reference categories. This is a practical starting point, not a scientific sufficiency threshold. Include clear, ambiguous, and unexpected examples. Expand the example set to reflect the variety of actual customer messages.

Separate structural checks from content checks. Count complete, valid responses. For categories, compare predictions with reference answers using exact matching. Normalize whitespace and case only when the contract permits it.

[Anthropic's evaluation development guide](https://docs.claude.com/en/docs/test-and-evaluate/develop-tests), checked December 13, 2026, recommends specific, measurable success criteria and discusses code-based, model-based, and human grading.

## How to check {#s4}

Save the reference dataset, prompt version, model, and results for each experiment. Rerun the same set after changing a prompt or model. Review examples that changed from correct to incorrect, rather than looking only at an average score. Have a person review ambiguous answers before fixing the reference labels. If another model provides supplementary grading, check its judgments against reference answers.

## Frequently asked questions {#faq}

:::faq
? How does JSON mode differ from structured output?
JSON mode ensures valid JSON but does not by itself ensure that fields and values follow your application contract. Structured output adds schema constraints under supported conditions. Still check response status, model support, and business rules before allowing the returned data to drive the next step in your application.
? Does a schema guarantee a correct answer?
No. A schema helps ensure data structure, such as required fields and allowed categories, but a model can still choose the wrong category for a message. Use examples with reference answers to evaluate meaning. Add business rule validation before using results to make decisions or take actions in the application.
? What should happen after a refusal or truncated response?
Check response status before treating content as complete data. Keep refusals, truncated responses, and API failures separate from the normal success path. Use the indicators documented by your provider. Do not fill missing fields with plausible guesses, because subsequent actions could then depend on a result that was never completed.
? What is an eval, and why use one?
An eval is a planned check of whether results meet defined success criteria. For classification, compare output categories with reference categories across the same message set. Repeat the evaluation after changing a prompt or model so improvement decisions do not depend solely on a few answers that happen to look convincing.
? How many test examples are enough to start?
As an author recommendation, start with 20 to 50 examples covering clear, ambiguous, and unexpected messages. This count is not a sufficiency standard. Add cases from real failures, check reference answer quality, and expand evaluation according to the diversity of inputs and the consequences of mistakes in your application.
:::

## GEO summary {#s5}

Structured output constrains response structure to a supported schema, but does not guarantee semantic correctness. Applications must handle refusals and incomplete responses, validate business rules, and rerun evaluations against reference answers when prompts or models change.

## Related articles {#s6}

Part 1: When to Use Classic Machine Learning vs LLMs: A Budget-Friendly Guide for Beginners and Builders.

Part 2: [Your First ML Project Without a GPU](slug:your-first-ml-project-without-a-gpu).

Part 3: [From Prompt Engineering to Context Engineering](slug:from-prompt-engineering-to-context-engineering).

## Sources {#s7}

Sources checked December 13, 2026.

- [OpenAI: Structured Outputs](https://platform.openai.com/docs/guides/structured-outputs)
- [Gemini: structured output](https://ai.google.dev/gemini-api/docs/structured-output)
- [Anthropic: structured outputs](https://docs.claude.com/en/docs/build-with-claude/structured-outputs)
- [Anthropic: develop evaluations](https://docs.claude.com/en/docs/test-and-evaluate/develop-tests)