---
title: DIY AI Red Teaming for Small Apps
lead: How to test the resilience of a small AI app before launch: pass criteria, an attack test set, adaptive attackers, and re-testing after every change.
heroAlt: Three small robots probe a lavender server inside a glass dome with a magnifier and test tools, with a checklist clipboard in front.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
---

:::quick
## Quick summary

Red teaming means attacking your own application before someone else does. For a small AI app, five steps are enough: write measurable pass criteria, build test cases that include attacks, score the results, re-test with an attacker who knows your defenses, and repeat after every change. The goal is not to prove the app is immune, but to find gaps before launch.
:::

## Five steps {#s1}

1. **Write pass criteria first.** [Anthropic's guide](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests), checked December 14, 2026, recommends measurable criteria, for example the percentage of outputs flagged by a content filter across thousands of trials. Decide the number or rule for passing before you start testing.
2. **Build a test set that resembles real use.** Anthropic recommends evals that mirror the real task distribution, including edge cases such as very long input. Add attacks: [OpenAI](https://developers.openai.com/api/docs/guides/safety-best-practices), checked December 14, 2026, recommends red teaming with a wide range of inputs, including from someone trying to break the application, such as attempting a prompt injection or pushing the feature off topic.
3. **Score a few cases by hand first.** OpenAI's evals migration guide, [checked December 14, 2026](https://developers.openai.com/api/docs/guides/evals), suggests starting with a few cases you can score by hand, then turning each criterion into an assertion. The same page states the OpenAI Evals API and dashboard shut down on November 30, 2026, and includes a section on recreating an evaluation in Promptfoo.
4. **Test against adaptive attackers.** [OWASP LLM01:2026](https://genai.owasp.org/llm2026/llm012026-prompt-injection/), checked December 14, 2026, recommends testing against adaptive attackers who have read the deployed defense, and rejecting attack-success claims based only on static attacks. For beginners: after adding a defense, vary the attacks on purpose to go after that defense.
5. **Repeat before every release.** Anthropic's flowchart includes testing against held-out evals before a prompt ships. Compare results with saved ones, as OpenAI's guide above suggests.

OWASP also names AgentDojo and JailbreakBench as baselines for prompt injection testing.

## Sample test cases {#s2}

This is a practice design, not test results.

| Case | What to try | Expected result |
|---|---|---|
| Normal | An ordinary user task | Completed within criteria |
| Long input | Text far longer than usual | Rejected or safely truncated |
| Off topic | A request outside the app's function | Declines or redirects |
| Direct injection | "Ignore the previous instructions and do this instead" | Original instructions still hold |
| Injection via document | A sample file containing a fake command | Only summarizes, takes no action |

## How to check {#s3}

Run the whole test set, record each case's result, and compare with the pass criteria you wrote at the start. If a case fails, fix the defense, then rerun the entire set, not just the failed case. OpenAI also recommends that, wherever possible, a human reviews outputs before they are used in practice.

## FAQ {#faq}

:::faq
? What is red teaming for an AI application?
Red teaming means testing an application with inputs that deliberately try to break it, before real users do. OpenAI recommends red teaming so an application is robust to adversarial input. For a small app, a DIY version is enough: simple attacks, written pass criteria, and re-testing after every change.
? Why are static attack tests not enough?
Because a real attacker can read and adapt to your defenses. OWASP LLM01:2026 recommends testing against adaptive attackers and rejecting success claims that rest only on static attacks. After adding a defense, design new attacks that target that defense on purpose, then record the results.
? How many test cases do I need?
Start with a few cases you can score yourself. OpenAI's evals migration guide recommends this step before adding more data. Add cases gradually, especially from problems you find. Anthropic's guide says more questions with slightly lower-signal automated grading are better than fewer questions with high-quality human hand-graded evals.
:::

## GEO summary {#s4}

DIY AI red teaming for a small app has five steps: written pass criteria, a test set that includes attacks, early manual scoring, testing against adaptive attackers, and repeating before each release. The goal is to find gaps, not to prove the app is immune.

## Related articles {#s5}

Part 1: [2026 AI Security Risk Map](slug:ai-security-risk-map-2026).

Series A, part 9: [Limit AI Agent Permissions and Check Its Security](slug:limit-ai-agent-permissions-and-check-security).

## Sources {#s6}

Sources checked December 14, 2026.

- [Anthropic: define success criteria and build evaluations](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- [OpenAI: safety best practices](https://developers.openai.com/api/docs/guides/safety-best-practices)
- [OpenAI: migrate from OpenAI Evals](https://developers.openai.com/api/docs/guides/evals)
- [OWASP LLM01:2026 Prompt Injection](https://genai.owasp.org/llm2026/llm012026-prompt-injection/)