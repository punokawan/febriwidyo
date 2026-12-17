---
title: Workflows, loops, and AI agents: when to use each and how far
lead: Understand workflows, loops, and AI agents: when fixed steps are enough, when to cap loops, and how to set permissions, logs, and human review.
heroAlt: A circular arrow links a blue robot to a gate with a gold checkmark.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to Part 9
nextText: When you are done, continue to Part 9: Vibe coding, building your first app prototype with AI.
nextBtn: Read Part 9
nextHref: slug:vibe-coding-first-app-prototype
---

:::quick
## Quick summary

1. A **workflow** is a fixed sequence of steps you design. The path is set.
2. A **loop** is repetition: the AI tries, checks, then fixes until a condition is met or a limit runs out.
3. An **agent** is an AI that chooses its own steps and tools to reach a goal.
4. The more autonomous, the more flexible, but also the harder to predict and supervise. **Start with the simplest thing that is enough.**
5. Terms and features change fast. Check the official documentation of the product you use.
:::

## Three levels of autonomy {#s1}

Picture three kinds of workers. The first follows a checklist and never strays. The second repeats the job until it passes quality control. The third is given a goal and decides the method alone. All three are useful, but for different tasks.

Anthropic draws the same line: [workflows](https://www.anthropic.com/research/building-effective-agents) orchestrate AI and tools through code paths defined in advance, while agents let the AI direct its own process and tool use. Anthropic also advises starting with the simplest solution (checked December 16, 2026).

### Workflow: a fixed path

Example: "Fetch new reviews, summarize with AI, email them." The order is always the same, so it is easy to test and cheap to run. Choose a workflow when you can write the steps in advance.

### Loop: try, check, fix

Example: the AI writes a draft, it is checked against a list of criteria, fixed if any fail, and repeated at most 3 times. Choose a loop when result quality can be checked clearly, for instance with automated tests or a criteria list.

### Agent: the AI chooses the steps

Example: "Find 5 competitors, collect their prices, and make a comparison table." The AI decides where to search, which tools to use, and when it is done. Choose an agent when the steps cannot be set in advance and a human can review the result.

![Three paths: a straight line for workflow, a circle with a check gate for loop, and a branching path for agent.](c8-2.webp)

## Quick table {#s2}

| Trait | Workflow | Loop | Agent |
|---|---|---|---|
| Who picks the steps | You | You, with repetition | The AI |
| Predictability | High | Medium | Low |
| Cost per task | Low | Medium | High and variable |
| Suited to | Routine tasks | Measurable quality | Open-ended tasks |

## Three practical scenarios {#s3}

These three examples are illustrative scenarios written for this article, not real case studies.

**Example 1: a shop's daily report.** Every night, sales data is summarized and sent to the owner. This is a pure workflow. Using an agent here only adds cost and uncertainty.

**Example 2: an article that follows a style guide.** The style guide has 8 rules. The AI writes a draft, it is checked against those 8 rules, then revised until all pass, with a cap of 3 rounds. This is a loop. The round cap stops the AI from repeating endlessly and burning quota.

**Example 3: competitor price research.** The steps are hard to set beforehand because every site differs. An agent fits, as long as it may only read, and a human checks the result before it is used.

## How much freedom to give {#s4}

Use four safety limits:

1. **A step and time limit.** Set a maximum number of rounds or minutes.
2. **The smallest permission.** Read-only if that is enough. Actions that cannot be undone, such as sending, paying, or deleting, need human approval.
3. **An activity log.** Make sure you can see what the AI did.
4. **Review points.** A human checks the result before it reaches customers or important systems.

![A small robot inside a fence with four limits: time, access, log, and review.](c8-3.webp)

## Step-by-step exercise (40 minutes) {#s5}

1. Pick one task you now do by hand, such as writing a weekly summary.
2. Write down the steps. If the path is certain, decide: **workflow**. Done here.
3. If quality needs guarding, write 5 checkable criteria, then design a **loop**: write, check, fix, at most 3 rounds.
4. Only if the steps truly cannot be set, consider an **agent**, with read-only permission.
5. Run it 3 times on test data. Note the time, estimated cost, and number of corrections.
6. Compare with doing it by hand. Continue only if it saves time and the result is trustworthy.

## Common mistakes {#s6}

- **Jumping to an agent for a routine task.** A workflow is cheaper and steadier.
- **A loop with no limit.** Always set a round cap.
- **Granting write and send permission from the start.**
- **No activity log,** which makes errors hard to trace.
- **Assuming agent output is correct.** Review it, especially for important matters.
- **Measuring only speed,** not cost and number of corrections.

## Raising autonomy step by step {#s7}

Start with a workflow and run it for 2 weeks. If it is stable and you find cases that need judgment, add one checking loop. If some steps still cannot be defined, try an agent on one small part with read-only permission. This way every rise in autonomy is backed by data from the previous stage, and you can always step back one level if the results disappoint.

## How to check {#s8}

Read the execution log and answer: did the steps match the plan, did it stop at the limit, and did it take any action you did not permit. Compare 5 results with the manual version. If the agent does something unexpected, reduce its permissions or turn it into a workflow.

## Key takeaways {#s9}

- Workflow, loop, agent: the more autonomous, the harder to predict.
- Choose the simplest one that is enough.
- Set step limits, small permissions, a log, and review points.
- Actions that cannot be undone need human approval.
- Terms and features change fast, so check official documentation.

## FAQ {#faq}

:::faq
? Is an agent always more advanced and better than a workflow?
No. An agent is more flexible, but also costlier, slower, and harder to predict. For routine tasks with set steps, a workflow is usually cheaper and more reliable. Choose an agent only when the steps truly cannot be defined in advance. Start simple, then raise autonomy only when there is a clear, measurable reason.
? How do I stop a loop from running forever?
Set a maximum number of rounds and a time limit, for example 3 rounds or 10 minutes, plus a clear stop condition. Watch quota use in the first few days. When the limit is hit, make the flow stop and report to a human instead of trying on. This keeps cost and risk under control.
? What permissions are safe to give an agent?
Start with read-only access. Actions that cannot be undone, such as sending, paying, or deleting, should always wait for your approval. Add a step and time limit, an activity log, and a review point before results reach customers. Raise permissions only when testing shows the agent can be trusted.
:::

## Sources {#s10}

Sources checked December 16, 2026.

- [Anthropic: Building effective agents](https://www.anthropic.com/research/building-effective-agents) (December 19, 2024)
