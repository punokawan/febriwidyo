---
title: Set API Spending Caps and Usage Alerts
lead: Quick guide to setting hard spending caps and usage alerts across OpenAI, Claude, Gemini, and OpenRouter so runaway AI scripts never drain your budget.
heroAlt: Porcelain illustration of a cream gauge with its needle at the limit line, a large stop button labeled CAP, a stack of coins, and a glass alarm bell.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to F11
nextText: With spending limits in place, continue to F11: Terminal Tricks: Find Files, Read Logs, Repeat Commands.
nextBtn: Read F11
nextHref: slug:terminal-tricks-find-files-read-logs-repeat-commands
---

:::quick
## Quick summary

1. An alert only sends a notification. A hard cap rejects new requests once the number is reached.
2. Set both before running your first script: alerts at about 50% to 80%, and a hard cap at 100% of your budget.
3. Turn off balance auto-reload while you are learning, then make sure your code stops when it receives a 429 or 402 error.
:::

One buggy loop or one leaked API key can burn hundreds of dollars in minutes if your credit card is the only safeguard. This checklist takes about 10 minutes. Every menu and number below was checked on Dec 17, 2026 and changes quickly, so open the official pages in the sources section before following the steps.

## Tell alerts and hard caps apart {#s1}

| Type | What happens when the number is reached | Best for |
|---|---|---|
| Alert | An email notification. Requests keep running and the bill keeps growing. | Warning you early |
| Hard cap | New requests are rejected, usually with HTTP 429 (OpenAI, Claude) or 402 (OpenRouter), or the service is blocked in Google Cloud. | Stopping the loss |

An alert without a hard cap only tells you after the money is gone. A hard cap without an alert makes your script stop silently. Set both.

![Comparison diagram of two paths: Alerts only, where the cost graph keeps rising past a dashed line, and Hard Cap, where the graph stops firmly at a red line labeled HTTP 429 or 402.](t13-2.webp)

## Set limits on the 4 main providers {#s2}

Checked Dec 17, 2026. Menu names and tiers can change, so treat this list as a map, not a screenshot.

### OpenAI

**Where and which account: OpenAI platform dashboard, the owner or an organization admin account.** Open Organization Settings, then Limits (similar settings exist per project and per API key). Turn on `Alert when spend reaches` and tick `Enforce a hard limit`. On prepaid balances, turn off or cap monthly auto-reload.

OpenAI does not enforce the hard limit instantly, so recorded usage can slightly exceed the limit. That is why alerts at 50% to 80% still matter. As of Dec 17, 2026, OpenAI tiers have monthly limits of Free $100, Build $500, Launch $5,000, and Grow $200,000. Prepaid balances start at $5 and expire after 1 year.

### Claude API

**Where and which account: Claude Console, the organization owner account.** Open `platform.claude.com/spending/spend-limits` and set a custom monthly limit lower than your tier limit. Current monthly tier limits are Start $500, Build $1,000, and Scale $200,000. When your limit is reached, access is paused until 00:00 UTC on the 1st of the next month, and requests get a 429 error with the code `enforced_spend_limit_reached`.

### Google Cloud / Gemini API

There are two kinds of budget, and they are easy to confuse.

| Budget type | Behavior |
|---|---|
| Alerts-Only Budget | Sends alerts only. Does not stop charges. |
| Spend Cap Budget (generally available since late Oct 2026, Google Cloud blog of Oct 31, 2026) | Emails at 50%, 80%, and 100%, then blocks new requests. Applies to one project and one service, such as the Gemini API. |

**Where and which account: Google Cloud Console, an account with Billing access on your project.** Create a Spend Cap Budget for the Gemini API service on the project you use. As of Dec 17, 2026, supported services are the Gemini API, Gemini Enterprise Agent Platform, Cloud Run, and Cloud Run functions. A regular Google Cloud budget across services only sends alerts.

### OpenRouter

**Where and which account: OpenRouter dashboard, the owner account.** Set a USD limit directly on each API key with `limit` and `limit_reset` (`daily`, `weekly`, or `monthly`). When a key's limit runs out, OpenRouter returns HTTP 402 with `limit_source: "openrouter_key_limit"` without touching the main balance used by other projects.

![Infographic of four provider cards, OpenAI, Claude, Gemini or Google Cloud, and OpenRouter, summarizing where each spending limit menu is and what kind of stop it gives.](t13-3.webp)

## Stack three layers of protection {#s3}

A single limit leaks easily. Build from the inside out:

1. **Inner layer: a limit per API key.** One key per script, with a small ceiling.
2. **Middle layer: a limit per project.** Keep experiment and production projects separate.
3. **Outer layer: an organization limit and auto-reload off.** This is the last net if the other two layers are missed.

Estimate: for a personal script you are just trying out, a starting cap of $5 to $10 per month with an alert at 50% is usually enough to learn without fear of a surprise bill. Opinion: never put production keys and experiment keys under the same limit.

![Diagram of a three-level layered defense: API key limit inside, project limit in the middle, and organization limit with auto-reload turned off outside.](t13-4.webp)

## How to check that alerts and 429 or 402 errors work {#s4}

Test the limit with small numbers instead of waiting for a large bill.

1. Create a key or project just for testing with a limit of about $1.
2. Run a short script that calls the model repeatedly until the limit is reached.
3. Confirm the alert email arrives and the next request gets a 429 or 402, not a normal answer.
4. Confirm your code stops instead of retrying forever.

**Where and which account: your laptop or local server, your own Node.js project.** The function below stops the client on a 402 or 429 and prints the cause code. Copy it into the module that calls your API and adjust it.

```js
export async function callWithBudgetGuard(url, options) {
  const res = await fetch(url, options);
  if (res.status === 402 || res.status === 429) {
    const body = await res.json().catch(() => ({}));
    const code = body?.error?.code || body?.error?.details?.error_code || body?.error?.metadata?.limit_source || "limit_reached";
    throw new Error(`Budget or rate cap hit (${res.status}): ${code}`);
  }
  return res.json();
}
```

A 429 is also used for ordinary rate limits, so read the message and code in the response body before concluding that the budget ran out.

## Notes that change the decision {#s5}

- OpenAI's hard limit is not instant. Leave headroom below the amount you can actually afford to pay.
- Google Cloud's Spend Cap covers only certain services, one service per budget. Other services in the same project still get alerts only if they use a regular budget.
- Tier names, minimum top-ups, and the list of Spend Cap services can change. Recheck the official pages before relying on the numbers here.

## Sources and attribution {#s6}

Official documentation (checked Dec 17, 2026).

- [developers.openai.com: spend-limits](https://developers.openai.com/api/docs/guides/spend-limits)
- [developers.openai.com: rate-limits](https://developers.openai.com/api/docs/guides/rate-limits)
- [help.openai.com: prepaid billing](https://help.openai.com/en/articles/8264644-setting-up-and-managing-prepaid-api-billing)
- [platform.claude.com: rate-limits](https://platform.claude.com/docs/en/api/rate-limits)
- [docs.cloud.google.com: budgets-spend-caps](https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps)
- [docs.cloud.google.com: budgets](https://docs.cloud.google.com/billing/docs/how-to/budgets)
- [openrouter.ai: limits](https://openrouter.ai/docs/api_reference/limits)

## FAQ {#faq}

:::faq
? Does a standard Google Cloud budget automatically stop Gemini API charges?
A standard Google Cloud budget only sends alert emails and never stops billing on its own. To block new Gemini API requests automatically, you must configure a Spend Cap Budget scoped to one project and one service per month. It sends alerts at 50%, 80%, and 100% before blocking additional calls.
? Why can actual OpenAI API spend slightly exceed a configured hard limit?
OpenAI documentation notes that hard spend limit enforcement is not instantaneous because usage metering has a brief delay. Requests already in flight finish processing and are billed before new requests start receiving HTTP 429 errors. Setting alert thresholds at 50% to 80% gives you enough warning to stop faulty loops early.
? How do I stop prepaid OpenAI auto-reload from draining my card during a bug?
Open your OpenAI prepaid billing settings and turn off auto-reload while learning or running prototypes. If a production app needs auto-reload to stay online, configure an explicit monthly reload cap and combine it with a project hard spend limit and a per-key monthly cap so a single script cannot drain your account.
? Why should I set per-key credit limits when using OpenRouter?
Per-key credit limits in OpenRouter let you assign separate daily, weekly, or monthly USD caps to each bot, environment, or experiment inside one account. When one key hits its allowance due to a bug or leak, OpenRouter returns HTTP 402 with openrouter_key_limit while protecting the remaining balance for your other projects.
:::
