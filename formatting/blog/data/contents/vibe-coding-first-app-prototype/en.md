---
title: Vibe coding: building your first app prototype with AI
lead: Vibe coding means building software by describing what you want in plain language and letting AI write the code. Learn when it fits and how to start.
heroAlt: A blue figure atop steps faces an app wireframe on a phone screen.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Series complete
nextText: This is the last part of Series C. Go back to the series page to pick another part.
nextBtn: See the whole series
nextHref: slug:series-learning-ai-from-zero
---

:::quick
## Quick summary

1. Vibe coding means building software by describing what you want in everyday language and letting AI write the code.
2. It suits **prototypes**, personal tools, and learning. It may not suit systems that hold money or sensitive data.
3. The key: start from the smallest feature, do one step, test, then continue.
4. You remain responsible for the result, including security and data.
5. Tool features and prices change fast. Check the official source of the tool you use.
:::

## What vibe coding is {#s1}

The term was popularized by Andrej Karpathy in [a post on X on February 2, 2025](https://x.com/karpathy/status/1886192184808149383) for a style of making programs by steering AI through conversation, without reading every line of code. For a beginner, it means you can start from an idea, such as "an app to log daily spending", and see it running within minutes.

Keep in mind: AI-written code can still contain mistakes, including security holes. That is why vibe coding is safest for prototypes that hold no important data.

## When it fits, when it does not {#s2}

| Fits | Be careful or avoid |
|---|---|
| A prototype to test an idea | A payment app |
| A personal or small internal tool | Storing customer data without safeguards |
| Learning how apps work | A system that must always be reliable |

![A balance scale: a small prototype on one side, a high-stakes system behind a fence on the other.](c9-2.webp)

## Three practical scenarios {#s3}

These three examples are illustrative scenarios written for this article, not real case studies.

**Example 1: a spending logger.** A student describes: "A web page with fields for amount and category, a list of expenses, and a monthly total." In a few rounds, they have a prototype that works on their own laptop.

**Example 2: a selling price calculator.** A small business owner wants to compute a selling price from cost and a 30% margin. The AI builds a one-page calculator. The owner matches its results against paper calculations on 5 examples before using it.

**Example 3: a small team's task list.** A team of 4 builds a simple task board. The prototype is enough for a week of trial, and from that use they learn which features are truly needed before deciding on a serious version.

## Step-by-step exercise: your first prototype (60 minutes) {#s4}

1. **Write the goal in one sentence.** Example: "A web app to log daily spending."
2. **Pick only 3 core features.** Add an expense, view the list, view the total. Postpone the rest.
3. **Choose a tool.** Use an AI app builder or coding assistant of your choice. Check its official page for price, free limits, and data policy.
4. **Ask for the simplest version first.** Write the prompt with context, task, criteria, and examples as in Part 3: [Better AI Prompts: Context, Task, Criteria, Examples](slug:better-ai-prompts-context-task-criteria-examples).
5. **Run and test.** Try adding 3 entries, delete one, and see whether the total is correct.
6. **Fix one thing per round.** Describe the problem in plain words: "The total does not increase when I add data."
7. **Save the working version** before adding a new feature, so it is easy to go back if something breaks.
8. **Ask the AI to explain** how the parts you do not understand work.

![A four-stage loop: ask, test, fix one thing, and save the working version.](c9-3.webp)

## Common mistakes {#s5}

- **Asking for everything at once.** The result is hard to fix. Build in stages.
- **Not testing.** Code that looks tidy is not necessarily correct.
- **Putting access keys or customer data into prompts and code.**
- **Not saving versions,** so one bad change wipes out good work.
- **Using it right away for important data** without review by someone who understands security.
- **Mistaking a prototype for a finished product.**

## A good starting prompt {#s6}

"I am a beginner. Build a one-page web app to log daily spending. Features: fields for amount and category, a list of expenses, this month's total. Store data in the browser only, with no accounts and no server. Use a simple light-colored design. Explain how to run it step by step." Notice that this prompt states the skill level, the features, the technical limits, and a request for explanation. Storing data in the browser also keeps data risk much smaller for a first prototype.

One more thing: once the prototype runs, write down three things you learned and one feature you want to add next. This simple note turns a one-off experiment into a repeatable learning process, and helps you decide whether the idea is worth developing further with someone technical. Also share the prototype with one or two potential users and note their comments, because real feedback often changes feature priorities.

## How to check {#s7}

Test in three layers. First, function: try normal cases, empty cases, and odd cases such as negative numbers. Second, calculation: match results against manual calculation on at least 5 examples. Third, security: make sure no password or access key is written in the code, and ask the AI where the data is stored. Before others use it, ask someone knowledgeable to review it. OpenAI also [recommends](https://developers.openai.com/api/docs/guides/safety-best-practices) having a human review outputs before they are used in practice (checked December 16, 2026).

## Key takeaways {#s8}

- Vibe coding suits prototypes and small tools.
- Start from the smallest feature, test every step.
- Save the working version.
- Do not enter secrets or sensitive data.
- A prototype needs review before it becomes a product.

## FAQ {#faq}

:::faq
? Do I need to learn coding to do vibe coding?
Not to begin, but basic understanding helps a lot. Knowing the data flow and how to test lets you judge AI output and describe problems precisely. Ask the AI to explain any part you do not yet understand. That way you learn while building, not just copying results.
? Can vibe-coded results be used for a real business?
For low-risk internal tools, yes, after testing and review. For apps that store customer data or take payments, involve someone who understands security before launch, because AI-written code can still have holes. Treat the first version as an experiment, not a finished product.
? When should I stop relying on a prototype and ask a developer for help?
Stop and ask someone technical once the prototype starts storing customer data, taking payments, or serving many people. Ask for a review as well if you can no longer explain how it works or its calculations drift from your manual results. Treat a prototype as a learning stage, not a finished product.
:::

## Sources {#s9}

Sources checked December 16, 2026.

- [Andrej Karpathy: original "vibe coding" post on X](https://x.com/karpathy/status/1886192184808149383) (February 2, 2025)
- [OpenAI: Safety best practices](https://developers.openai.com/api/docs/guides/safety-best-practices)
