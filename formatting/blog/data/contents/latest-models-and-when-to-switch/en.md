---
title: Latest Models and When to Switch
lead: Stop switching AI models on every launch headline. Learn three valid reasons to migrate, how to track 2026 to 2027 deprecations, and a fast 20-case eval check.
heroAlt: Porcelain illustration of a decision compass on a flat base, with two paths branching to an old server and a new server, and a marked calendar and a checklist board on either side.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and the FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Next: F4
nextText: The final part of Series F: Free Credits and AI Promos: Read the Terms First.
nextBtn: Read F4
nextHref: slug:free-credits-and-ai-promos-read-the-terms-first
---

:::quick
## Quick summary

1. Do not switch models just because a new one launched. Switch for an official retirement date, a real cost drop of about 30% or more at equal quality, or a real problem the old model fails at.
2. Check each provider's deprecation page once a month. Some old models are rerouted automatically to another model, and the pricing changes with them.
3. Before moving traffic, test 20 cases: 10 normal, 5 edge, and 5 that failed before.
:::

A new model that wins on general benchmarks may not win on your task. JSON format can shift, output or thinking tokens can balloon, and tool calling can drift. This guide gives practical rules for when to stay and when to move, not a ranking that goes stale fast. For the basics of choosing a model, see the [guide to choosing an AI model](slug:choosing-an-ai-model-differences-and-benchmarks). The example schedule below was checked on 17 Dec 2026 and changes quickly, so check the official pages before acting.

## Why chasing every new release makes your app fragile {#s1}

Switching models has hidden costs: writing style shifts, output format changes slightly, output tokens swell, and tool-calling behavior differs even when public benchmark scores go up. Every one of those changes needs a retest. Opinion: a model already proven in your app is worth more than the newest model you have not measured.

## Three valid reasons to switch models {#s2}

### Deprecation or shutdown

Providers schedule the retirement of older models. After the date, requests can fail or be rerouted.

### A significant cost drop

Consider switching when cost falls at least 30% at equal quality on your real cases, not on the provider's demo.

### A real problem the old model fails at

For example table extraction accuracy or tool calling that is not good enough on your current model.

![Chart of three model migration decision gates: Gate 1 Deprecation, Gate 2 Cost Savings of 30 percent or more, and Gate 3 Real Accuracy Improvement.](t7-2.webp)

## Real examples of 2026 to 2027 model retirement schedules {#s3}

According to each provider's official deprecation page (checked 17 Dec 2026). These are dated examples as reminders, not a complete list.

| Provider | Model | Date |
|---|---|---|
| OpenAI | `tts-1` and `tts-1-hd` | scheduled 6 Jan 2027 |
| OpenAI | `gpt-4o` | scheduled 14 Jan 2027 |
| OpenAI | `gpt-4o-mini-transcribe` | scheduled 26 Feb 2027 |
| OpenAI | `gpt-5.1` and `gpt-5.4-nano` | scheduled 1 Apr 2027 |
| Anthropic | `claude-sonnet-4-5` | retired 30 Nov 2026 |
| Anthropic | `claude-opus-4-5` | scheduled 22 Jan 2027 (replaced by `claude-opus-5-5`) |
| Google Gemini | `gemini-2.5-pro` rerouted to `gemini-3.8-flash` | automatic since 1 Dec 2026 |
| Google Gemini | `gemini-2.5-flash` rerouted to `gemini-3.5-flash-lite` | automatic since 1 Dec 2026 |
| Google Gemini | `gemini-4-argon` rerouted to `gemini-4-carbon` | automatic since 15 Dec 2026 |

Anthropic's 5.5 series models currently have a minimum window through September or October 2027. Watch out for automatic rerouting on Gemini: the replacement model can have different pricing and response style. Warning: dates will shift and some have already passed by the time you read this, so open the official deprecation pages for the latest list.

![Timeline of example official model retirements from 2026 to 2027 for OpenAI, Claude, and Gemini, checked 17 Dec 2026, as a reminder for a monthly calendar check.](t7-3.webp)

## A 20-case migration test before moving traffic {#s4}

Collect 10 normal cases, 5 edge cases, and 5 cases that failed before. Run the old model and the candidate on the same list, then compare accuracy, JSON validity, p95 latency, and total cost including thinking tokens.

**Where and which account: a notes or JSON file in your project, no API key.** The pass criteria below are only an illustration, so fill in numbers that fit your app.

```json
{
  "migration_check_date": "2026-12-17",
  "current_model": "gpt-5.1",
  "candidate_model": "gpt-6.2-sol",
  "test_set_size": 20,
  "pass_criteria": {
    "json_valid_rate_min": 1.0,
    "accuracy_delta_min": 0.0,
    "cost_per_100_runs_max_usd": 0.5,
    "p95_latency_max_ms": 4000
  }
}
```

Estimate: preparing 20 simple cases in a JSONL file usually takes 30 to 45 minutes, and already catches most format and cost regressions before they reach production. OpenAI and Anthropic both provide structured evaluation guides in their official docs (see Sources). For output shape and simple evals, also see the [structured output guide](slug:structured-output-and-simple-evals).

![Scorecard for the 20-case migration test with four columns: Accuracy, Valid JSON, p95 Latency, and Total Cost.](t7-4.webp)

How to check: run the 20 cases on both models, fill in one score row per model, and move traffic only if every pass criterion is met.

## Notes that change the decision {#s5}

- Pin a dated model snapshot in production so behavior does not change silently, and schedule a monthly calendar check of the deprecation pages.
- The latest model list and retirement dates keep shifting, especially through January to March 2027. Treat the table above as examples dated 17 Dec 2026.

## Sources and attribution {#s6}

Official documentation (checked 17 Dec 2026).

- [developers.openai.com: Deprecations](https://developers.openai.com/api/docs/deprecations)
- [developers.openai.com: Evals](https://developers.openai.com/api/docs/guides/evals)
- [platform.claude.com: Model deprecations](https://platform.claude.com/docs/en/about-claude/model-deprecations)
- [platform.claude.com: Develop tests](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- [aistudio.google.com: Deprecations](https://aistudio.google.com/docs/deprecations)

## FAQ {#faq}

:::faq
? Should I upgrade immediately whenever a provider launches a newer AI model?
No. A newer model scoring higher on public benchmarks can still alter your JSON formatting, generate longer output tokens, or break edge-case prompt instructions. Stay on your working model unless you face an upcoming deprecation deadline, meaningful cost savings, or a specific accuracy issue your current model cannot solve.
? What is the hidden risk of relying on automatic model rerouting after deprecation?
Providers like Google Gemini sometimes reroute deprecated model IDs to newer replacements automatically rather than failing immediately. While that avoids instant downtime, both billing rates and response behavior silently shift to the replacement model. Testing and migrating deliberately before the cutoff protects your budget and output quality.
? How can a solo builder evaluate a new model without complex tooling?
Collect 20 representative prompts from your actual app: ten typical inputs, five edge cases, and five past failures. Run your current model and the candidate model on the exact same set, then compare four metrics side by side: valid JSON rate, task accuracy, response latency, and total token cost.
? Why is pinning a dated model snapshot safer than using a floating latest alias?
A floating alias can silently swap underlying model weights without any code change on your side, causing unexpected regressions in formatting, tone, or token spend. Pinning a dated snapshot keeps production predictable until you run your own evaluation and migrate before the published retirement date.
:::
