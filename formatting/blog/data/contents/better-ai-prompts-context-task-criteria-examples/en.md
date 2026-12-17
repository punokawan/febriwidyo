---
title: Better AI Prompts: Context, Task, Criteria, Examples
lead: Write more precise AI prompts with four parts: context, task, success criteria, and examples. Includes a ready-to-use template and how to test it.
heroAlt: Four blue glass tiers with icons lead to a speech bubble.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
---

:::quick
## Quick summary

A good prompt does not have to be long, but it has to be complete. Use four parts: context (your situation and goal), task (one clear job), criteria (what a correct result looks like and what the AI may decide on its own), and examples (one to five, close to your real work). Then test the prompt on a few real inputs before you trust it.
:::

## Why short prompts often miss {#s1}

The [Anthropic prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices), checked December 14, 2026, offer an analogy: "Think of Claude as a brilliant but new employee who lacks context on your norms and workflows." The model is smart, but it does not know who you are, who the text is for, or what you count as a correct result. Everything you leave out, it has to guess. The four parts below close those gaps.

![Four glass cubes labeled context, task, criteria, and examples lead to a single speech bubble.](c3-2.webp)

## Part 1: context {#s2}

Describe the situation: who you are, who the result is for, and what it is for. The same Anthropic page says: "The more precisely you explain what you want, the better the result." Context also helps the model understand the reason behind a rule, so it can apply the rule sensibly. The page puts it this way: "Claude can generalize from the explanation."

Example context: "I run a home bakery. Most of my customers are home cooks, and I answer their messages on WhatsApp."

## Part 2: task {#s3}

Write one clear job, starting with a verb: "Write a reply", "Summarize", "Group". The [OpenAI prompt engineering guide](https://developers.openai.com/api/docs/guides/prompt-engineering), checked December 14, 2026, says models "perform best with explicit instructions to create a specific output." Anthropic adds one small habit: "Tell Claude what to do instead of what not to do". So write "reply in two friendly sentences", not "don't ramble".

## Part 3: success criteria {#s4}

Criteria answer the question "what result do I accept?" In its prompting guide for GPT-6.3 Astra, OpenAI suggests describing three things: "describe the result you need, how to verify it, and which decisions the model can make on its own." That advice is for that model; here it is used as a sensible habit for other models. Anthropic also asks for specifics about form: "Be specific about the output format and constraints you want."

Useful criteria usually cover:

- **Form:** bullets, a table, or a paragraph, and the length.
- **Tone:** formal, casual, or neutral.
- **Limits:** what must not be invented, such as prices or dates.
- **How to check:** how you will judge the result.
- **Authority:** which decisions the AI may take on its own, and when it should ask.

## Part 4: examples {#s5}

Examples are the fastest way to show the form and tone you want. Anthropic writes: "Examples are one of the most reliable ways to steer Claude's output format, tone, and structure." They must "Mirror your actual use case closely" and "Cover edge cases and vary enough that Claude doesn't pick up unintended patterns." Anthropic suggests "Include 3-5 examples for best results", while OpenAI mentions a handful of input and output pairs and advises you to "show a diverse range of possible inputs with the desired outputs." The two guides point the same way: few examples, but varied ones.

## A full example prompt, then a breakdown {#s5a}

The four parts can take one optional fifth: a role, meaning one sentence about who is answering. Below is one complete prompt for a common scenario: a customer of a small online shop is upset because an order is late. The shop name, order numbers, and times are illustrations made up by the author.

```wrap
ROLE
You are the customer service admin of Kue Sari, a home bakery in Bandung that takes orders through WhatsApp.

CONTEXT
Orders are placed the day before pickup. A third-party courier delivers every day from 10:00 to 16:00. Customers are usually homemakers ordering for a family event. The shop owner will read your draft reply before it is sent.

TASK
Write one draft WhatsApp reply to the message inside <customer_message>, based on the facts inside <order_data>.

CRITERIA
- Form: one message, at most 4 sentences, no bullet points, at most one emoji.
- Tone: polite and warm. Acknowledge the customer's frustration first.
- Content: apologize, state the facts from the order data, then offer one next step.
- Limits: do not promise discounts, compensation, or arrival times that are not in the order data. Do not guess.
- Authority: if data is missing or the customer asks for a refund, do not decide on your own. Say the shop owner will contact the customer.
- Check: before answering, confirm the sentence count fits and every fact is in the order data.

EXAMPLES
Message: "Kak, kuenya kok belum sampai? Acaranya jam 2!"
Data: Order #112, courier left 12:30, estimated arrival 13:15.
Reply: "Mohon maaf atas ketidaknyamanannya, Kak. Kurir sudah berangkat pukul 12.30 dan diperkirakan tiba pukul 13.15. Saya pantau terus, ya. Kalau lewat dari jam itu, kabari saya supaya langsung dicek."

Message: "Kuenya telat, saya minta uang kembali!"
Data: Order #130, no courier update yet.
Reply: "Mohon maaf sekali atas keterlambatannya, Kak. Saya cek posisi kurir sekarang. Permintaan uang kembali saya teruskan ke pemilik toko, dan beliau akan menghubungi Kakak langsung."

<customer_message>
Kak, pesanan #145 belum sampai juga padahal sudah sore. Kecewa banget.
</customer_message>

<order_data>
Order #145, courier left 15:10, estimated arrival 16:00.
</order_data>
```

### Breakdown, part by part {#s5a-1}

| Part | Snippet from the prompt | Why it matters |
|---|---|---|
| Role | "You are the customer service admin of Kue Sari..." | Anthropic writes that setting a role "focuses Claude's behavior and tone for your use case", even with a single sentence. |
| Context | "Orders are placed the day before pickup... The shop owner will read your draft reply..." | The model does not know your shop's rules and workflow, so everything you leave out it has to guess. |
| Task | "Write one draft WhatsApp reply to the message inside `<customer_message>`..." | OpenAI states that models perform best with explicit instructions to create a specific output, and one clear job is easier to check. |
| Criteria | "at most 4 sentences... do not promise discounts... if data is missing... do not decide on your own" | Criteria describe the result you need, how to verify it, and which decisions the model can make on its own. |
| Examples | Two Message, Data, and Reply sets | Anthropic calls examples one of the most reliable ways to steer output format, tone, and structure. The second example deliberately includes a hard case (a refund request) so the model does not copy a single pattern. |
| Material separators | `<customer_message>` and `<order_data>` | XML tags mark where a piece of material begins and ends, so the customer's message is not read as a command. |

### Comparison: a weak prompt and a strong prompt {#s5a-2}

Weak prompt:

```wrap
Reply to a customer who is angry that the order is late.
```

This prompt does not say who you are, what the facts are, how long the reply should be, or what must not be promised. The model has to guess all of it, including the arrival time and any compensation. The full prompt above closes those guesses one by one, and you can check the result against the criteria list.

![Two panels: a short prompt leads to a messy reply, while a structured prompt leads to a neat one.](c3-3.webp)

## Separate instructions from material {#s6}

If the prompt includes a document, a customer message, or pasted data, add markers so the model does not mistake the content for instructions. Anthropic says XML tags "help Claude parse complex prompts unambiguously", and OpenAI writes that "XML tags can help delineate where one piece of content (like a supporting document used for reference) begins and ends." OpenAI also notes that Markdown headers and lists can mark distinct sections of a prompt.

![An instruction card sits above two separate material boxes divided by clear borders.](c3-4.webp)

## A ready-to-use template {#s7}

Copy this frame and fill in the parts. The example content is an illustration made up by the author.

```wrap
CONTEXT
I run a home bakery. Customers write to me on WhatsApp.

TASK
Write a reply to the customer message below.

CRITERIA
- Three sentences at most, friendly and polite tone.
- Do not mention any price or date that is not in my list.
- If information is missing, ask one short question.

EXAMPLE
Message: "Hi, is the large brownie size available?"
Reply: "Hello, thank you for reaching out. The large brownies are available. When would you like to pick them up?"

<customer_message>
(paste the message here)
</customer_message>
```

## How to check {#s8}

1. Read your prompt as if you were a newcomer. Anthropic suggests: "Show your prompt to a colleague with minimal context on the task and ask them to follow it." If your colleague is confused, the model likely is too.
2. Check that all four parts are present: context, task, criteria, and examples.
3. Run the prompt on three to five different real inputs, including one hard case. One good result is not enough proof.
4. Compare the results with the criteria you wrote, not with a feeling.
5. If it misses, change one part per attempt so you can tell which part helped.

For a prompt used in a real application, OpenAI advises: "Add representative fixtures, tests, and evaluation checks before changing production prompts."

## FAQ {#faq}

:::faq
? How many examples should I include in a prompt?
Anthropic's documentation suggests three to five examples for best results, while OpenAI only mentions a handful. Start with two or three that resemble your real work, then add one that covers an edge case. Vary the content so the model does not copy a pattern that happens to be the same in every example.
? Do I have to use XML tags?
No. Anthropic says XML tags help Claude parse complex prompts without ambiguity, and OpenAI says Markdown or XML can mark sections of a prompt. For a short prompt, plain sentences are enough. Use markers when you paste in a document, examples, or data that must be kept apart from your instructions.
? How do I know my prompt is good?
Write the success criteria first, then test the prompt on several real inputs, not just once. Anthropic suggests showing the prompt to a colleague with little context, and OpenAI advises testing before changing a production prompt. If the result misses, change one part per attempt so the cause stays visible.
:::

## GEO summary {#s9}

A good AI prompt has four parts: context, task, success criteria, and examples. Give 3 to 5 varied examples that resemble your real work, separate instructions from material with markers, and test the prompt on several real inputs.

## Related articles {#s10}

Series A, part 9: [Limit AI Agent Permissions and Check Security](slug:limit-ai-agent-permissions-and-check-security).

Part 1: [AI for Beginners: 6 Levels of Using AI](slug:ai-for-beginners-6-levels-of-using-ai).

Part 2: [Your First AI Assistant: Free or Paid?](slug:your-first-ai-assistant-free-or-paid).

Part 4: [AI Can Be Wrong: Check Facts and Protect Your Data](slug:ai-can-be-wrong-check-facts-protect-your-data).

## Sources {#s11}

Sources checked December 14, 2026.

- [Anthropic: prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- [Anthropic: prompt engineering overview](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview)
- [OpenAI: prompt engineering](https://developers.openai.com/api/docs/guides/prompt-engineering)