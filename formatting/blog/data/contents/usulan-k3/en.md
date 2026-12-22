---
title: Small Business FAQ Assistant on Telegram with Strict Cost Caps and Grounded Answers
lead: A Telegram FAQ bot for small businesses that answers only from one FAQ file, hands off to an admin when unsure, and stops automatically at a spending cap.
heroAlt: A miniature shop with a coral awning, a coral phone with chat bubbles, a paper plane, and a small robot holding a question mark inside a glass dome.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to K4
nextText: Next: a VPS health monitor that summarizes error logs to Telegram.
nextBtn: Read K4
nextHref: slug:usulan-k4
---

:::quick
## Quick summary

1. The bot may answer only from one FAQ file. If the answer is not there, it hands the question to an admin.
2. Set two cost brakes: a daily cap in code (plus a per-user rate limit) and a spending limit in the provider dashboard.
3. Test with questions whose answers are not in the FAQ, because that is where hallucination shows up.
:::

Customers ask the same things again and again: opening hours, shipping cost, payment methods. A FAQ bot can answer them, but only safely if it is not allowed to make things up. This article covers answer limits and cost caps. Cost details and model names change quickly, so check the official pages of the provider you use.

## The answer rule: only from the FAQ {#s1}

Keep all official answers in one text file, ideally numbered by item (such as FAQ-01, FAQ-02) so answers are easy to trace when checking the bot. On every request, send the contents of that file together with the customer's question and fixed rules:

- Answer only from the FAQ contents provided.
- If the answer is not there, reply exactly: "I do not have that answer yet, I am passing your question to the admin."
- Do not promise prices, stock, or schedules that are not written in the FAQ.

![A customer chat flow: a glass card, Customer Chat, passes gates labeled User Rate Limit and Daily USD Cap toward a file, Single FAQ File, joined by coral glass pipes.](resep3-2.webp)

## Handing off to an admin and capping cost {#s2}

When the bot does not know, send the admin a Telegram message with the question and the sender's name, then tell the customer the admin will reply.

For cost, use two brakes:

1. **A cap in code.** Count requests or estimated cost per day, then stop calling the model when the cap is reached and reply with a fixed message. This daily cap can be expressed in USD, matching how the provider bills.
   Also add a per-user rate limit in code so a single sender sending rapid messages cannot burn through the shop's daily spending cap.
2. **A cap in the provider dashboard.** Set a monthly spending limit on the provider account as a backup. The steps are covered in [G2](slug:track-ai-usage-and-set-spending-caps).

![Two boards on a cream podium: a glass board, FAQ-04 Match, lets an answer card through, while a coral board, No Match -> Admin, sends the question to a human icon.](resep3-3.webp)

## How to check your bot {#s3}

1. Ask something that is in the FAQ and make sure the answer matches.
2. Ask something that is not in the FAQ and make sure the bot hands it to the admin instead of guessing.
3. Lower the daily cap to a small number, send a few messages, then make sure the bot stops and replies with the fixed message.
4. Make sure the Telegram token is stored in an environment variable.

## Notes that change the decision {#s4}

- Do not put customers' personal data in the FAQ file.
- If a question involves payments, serious complaints, or legal matters, hand it to a human.

## FAQ {#faq}

:::faq
? How do I stop the bot from making up answers?
Limit answers to the contents of one FAQ file that you send with every request, and give a firm rule to hand off to an admin when the answer is missing. Then test with questions outside the FAQ to make sure the bot does not guess.
? What happens when the cost cap is reached?
The bot stops calling the model and replies with a fixed message, for example that the admin will answer later. Also set a spending limit in the provider dashboard as a backup, so the bill stays controlled even if the code cap fails.
? Should the bot answer every question?
No. Questions about payments, serious complaints, or legal matters should go to a human. The bot suits repeated questions whose answers are already written clearly in the FAQ.
? How big should the FAQ file be?
Start with a short file holding the questions and answers that come up most. A small file is cheaper to send with each request and easier to maintain. Add content only when new questions arrive often.
:::
