---
title: Free Credits and AI Promos: Read the Terms First
lead: Before claiming cloud free credits or AI promos (GCP $300, AWS $200, Azure $200), check six key rules: Gemini API exclusions, expiry dates, and billing traps.
heroAlt: Porcelain illustration of a large coupon labeled "CHECK TERMS" with a stamp, a glass hourglass, and a terms checklist card with a struck-through line and a coin.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and the FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Series F complete
nextText: Continue to Series G: Costs and Model Choices, to calculate and cut your AI costs.
nextBtn: See Series G
nextHref: slug:series-costs-and-model-choices
---

:::quick
## Quick summary

1. Promo credits have short lifetimes (30 days, 90 days, or 6 months) and exclusion lists. On Google Cloud, the $300 credit cannot be used for Gemini API charges in AI Studio.
2. Check six things before signing up: excluded services, lifetime, whether your card is billed automatically, the data grace period, card requirements, and data terms.
3. Sign up when your project is ready to try, and set a calendar reminder before the credit runs out.
:::

Free credits feel like free money, but the terms can cost you if you skip them. This guide covers time-limited promo credits, unlike the permanent free tiers in [F5](slug:free-api-tiers-what-you-can-and-cannot-do). All numbers were checked on 17 Dec 2026 and change quickly. Credit values, exclusion lists, and grace periods get updated often, so read the official offer page before you sign up.

## Six small terms in credit promos that surprise beginners most {#s1}

1. **Excluded services.** GPUs, certain AI models, or marketplaces often do not count.
2. **Short lifetime.** 30 days, 90 days, 6 months, or 1 year.
3. **What happens when credit runs out.** The account stops automatically, or your card is billed right away.
4. **Data grace period.** How long your data can still be rescued after services stop.
5. **Card verification.** Temporary authorization, and prepaid cards that may be rejected.
6. **Data-sharing terms.** Some discounts require permission to use your data to improve products.

![A cream porcelain card reading Read 6 small terms first on a pink glass stand, beside a stack of six small cards and a gold warning triangle.](t4-3.webp)

## Comparing the major official credit programs (checked 17 Dec 2026) {#s2}

| Program | Value and lifetime | When it runs out | Note |
|---|---|---|---|
| Google Cloud Free Trial | $300 for 90 days | No automatic billing, services stop, 30-day grace period before data is deleted | Not valid for Gemini API in AI Studio, nor for the Gemini platform if you sign up on or after 16 Nov 2026. GPUs and Windows Server are also restricted. |
| AWS Free Plan | Up to $200 for 6 months ($100 at signup, up to $100 more from onboarding tasks such as EC2, RDS, Lambda, Bedrock, AWS Budget) | Account closes automatically after 6 months or when credits run out, with no automatic billing. Contents are kept for 90 days and you can upgrade within those 90 days | The newer Free Plan model |
| Microsoft Azure Free Account | $200 for 30 days, plus 12 months of free services and always-free | Your card is not billed while the $200 credit is active. After 30 days or when it runs out, you must move to pay-as-you-go to continue | Needs a non-prepaid credit or debit card. After upgrading, usage beyond free allowances is billed right away. |
| OpenAI prepaid credits | Expire after 1 year (180 days for purchases in Japan after 13 Nov 2026) | Cannot be cashed out | Buy for a few months of planned use |

API credits bundled with Claude Max, Ultra, and Team subscriptions are monthly and do not roll over to the next month.

![Four porcelain gift boxes with gold ribbons labeled Provider A to Provider D, each holding a different amount of coins and paired with an hourglass for the credit lifetime.](t4-2.webp)

## Important exclusions people rarely read (including Gemini API and GPUs) {#s3}

- **Gemini API on the Google Cloud Free Trial.** The $300 trial credit cannot be used for Gemini API charges in AI Studio. For the Gemini platform (formerly Vertex AI), the credit also does not apply if you sign up on or after 16 Nov 2026 (checked 18 Dec 2026). For paid Gemini API, set up a separate billing account with a spending cap from day one (see [F13](slug:set-api-spending-caps-and-usage-alerts)).
- **GPUs and Windows Server** are restricted on Google Cloud trial accounts.
- **Discounts in exchange for data.** Programs like the 50% Contributor Tier on Google Gemini require permission to use data for product improvement. Read the data-use clause so customer information or work secrets do not enter a training pipeline.

## A 5-minute checklist before entering a payment card {#s4}

1. Read the official offer page and note the credit value, lifetime, and exclusion list.
2. Confirm whether your card is billed automatically when credit runs out.
3. Note the data grace period.
4. Set a calendar reminder 10 to 15 days before the credit ends, to back up data and shut down resources.
5. Set a spending cap and alerts on the billing account.

**Where and which account: your personal notes, with no keys or card numbers.** Save a summary like this and fill in the values yourself.

```json
{
  "promo_check_date": "2026-12-17",
  "provider": "Google Cloud Free Trial",
  "credit_usd": 300,
  "expiry_days": 90,
  "auto_bill_after_expiry": false,
  "grace_period_days": 30,
  "excluded_services": ["Gemini API (AI Studio)", "GPUs", "Windows Server"],
  "calendar_reminder_day": 75
}
```

Opinion: do not sign up for a 30 or 90 day credit before your project is ready to try. Signing up too early just wastes the credit before the first line of code runs. A safe timeline for a 90-day credit: day 1 sign up when the code is ready, day 75 calendar reminder and backup, day 88 delete resources or decide to upgrade.

![A pink glass timeline labeled Sign up, Day 75 and Day 88, with a small server, a bell, a backup box, an hourglass and a trash bin.](t4-4.webp)

How to check: open the provider's billing dashboard after signing up and match the credit value and end date against your notes.

## Notes that change the decision {#s5}

- Prepaid cards can be rejected during verification, for example on Azure. Have a regular credit or debit card ready.
- Credit values and grace period rules are updated often. Re-read the official page on the day you sign up.

## Sources and attribution {#s6}

Official documentation (checked 17 Dec 2026).

- [docs.cloud.google.com: Free cloud features](https://docs.cloud.google.com/free/docs/free-cloud-features)
- [aistudio.google.com: Pricing](https://aistudio.google.com/docs/pricing)
- [aws.amazon.com: Free Tier](https://aws.amazon.com/free/)
- [azure.microsoft.com: Azure free account](https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account)
- [help.openai.com: Prepaid API billing](https://help.openai.com/en/articles/8264644-setting-up-and-managing-prepaid-api-billing)
- [platform.claude.com: Pricing](https://platform.claude.com/docs/en/about-claude/pricing)

## FAQ {#faq}

:::faq
? Can I spend the $300 Google Cloud Free Trial credit on Gemini API usage?
No, not for Gemini API in AI Studio. According to official Google documentation (checked 18 Dec 2026), the $300 trial credit does not cover those costs, and for the Gemini platform (formerly Vertex AI) it also does not apply if you sign up on or after 16 Nov 2026. If you plan to use paid Gemini API tiers, link a standard billing account and configure a spending cap right away.
? Will AWS or Azure automatically charge my card when free trial credits run out?
On AWS's credit-based Free Plan ($200 for six months) and Microsoft's Azure Free Account ($200 for 30 days), your card is not billed automatically when credits expire. An AWS account closes automatically (its contents are kept for 90 days and can be upgraded within that time), and on Azure you must move to pay-as-you-go to continue, after which any usage outside always-free allowances incurs standard charges.
? Do unused prepaid OpenAI API credits last forever?
No. Official OpenAI prepaid billing documentation states that purchased API credits expire after one year (180 days for credits purchased in Japan after November 13, 2026) and are generally non-refundable. Top up only what you expect to use over the next few months instead of prepaying a large unused balance.
? What is the biggest catch behind 50%-off AI API discount tiers or promos?
Certain promotional or contributor tiers cut token rates in half in exchange for permission to use your prompts and outputs to improve provider products and models. Always inspect data-retention and training clauses before opting in so confidential business or customer records never enter a product-improvement pipeline by accident.
:::
