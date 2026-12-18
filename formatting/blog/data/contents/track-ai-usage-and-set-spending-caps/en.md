---
title: Track AI Usage and Set Spending Caps
lead: Build a reliable AI cost-monitoring setup with layered spending caps: isolate keys per feature, pull the Usage and Cost APIs, and add a budget circuit breaker in your app.
heroAlt: Porcelain and glass illustration of a rising bar chart with an arrow pointing to a speedometer whose needle nears the limit.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and the FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: On to G3
nextText: With spending tracked, continue to G3: Choose Between a Cloud API and a Local Model.
nextBtn: Read G3
nextHref: slug:choose-between-cloud-api-and-local-model
---

:::quick
## Quick summary

1. Give every environment and feature its own API key, so a cost spike points straight at its source.
2. Stack three brakes: a daily cap in your app code, limits per project and per key at the provider, and an organization hard limit.
3. Pull cost data through the official APIs, but never make the provider dashboard your only brake, because its data always lags.
:::

[F13](slug:set-api-spending-caps-and-usage-alerts) shows how to set basic dashboard limits in about 10 minutes. This article goes further: it builds a monitoring and spending-control setup that keeps working as your app grows. Every endpoint name, release date, and header below was checked on Dec 17, 2026 and changes fast, so open the official reference pages in the sources section before you write a production script.

## Why one key for every project makes the bill blind {#s1}

When every feature uses one API key, the bill is a single big number. You cannot tell whether a spike came from the FAQ bot, the PDF extraction script, or an experiment on your laptop. Separate identities from day one:

- Give each of `dev`, `staging`, and `prod` its own project or workspace and key.
- Split again per main feature, for example `bot-faq` and `extractor-pdf`.
- Give batch jobs their own key, because their usage pattern is different.

That way one cost report shows which feature is ballooning, and one misbehaving key can be revoked without taking down the others.

![One amber stream splits into three gold lanes leading to three glass reports labeled DEV KEY, PROD FAQ KEY and BATCH KEY.](biaya2-2.webp)

## Stack three layers of spending limits {#s2}

A single brake fails easily. Stack three brakes that guard each other, from the fastest to the slowest:

| Layer | Where | Job |
|---|---|---|
| 1. App brake | Your application code | Rejects requests instantly once the daily cap is passed |
| 2. Project and key limits | Provider console | Monthly hard limits per project and per API key |
| 3. Organization limit | Provider console | Hard limit on the whole account, with card auto-reload turned off or capped |

Opinion: make the brake in your app code the first line of defense, because it does not wait for the provider dashboard to catch up. The hard limit at the provider is the second safety net.

![Three nested amber glass domes with a coin in the center, labeled Layer 1: App circuit breaker, Layer 2: Project/key limit and Layer 3: Org hard cap.](biaya2-3.webp)

## Pull usage data through the official APIs {#s3}

Checked Dec 17, 2026. All three providers offer a programmatic way to read cost, but their requirements and delays differ.

### OpenAI

**Where and which account: the OpenAI platform, the organization owner or admin who creates the Admin API key.** The `GET /v1/organization/costs` and `GET /v1/organization/usage/*` endpoints require an Admin API key (starting with `sk-admin-`) with the `api.usage.read` scope. A regular project key cannot be used here. Since Aug 4, 2026, reports can be grouped directly by key through `group_by=api_key` or `api_key_id`, in addition to `project_id` and `line_item`. Keep the admin key separate, for reporting scripts only.

### Anthropic (Claude)

**Where and which account: the Claude Console, an organization owner or admin account.** On Oct 29, 2026, Anthropic launched the Usage and Cost Analytics API as a beta at `/v1/organizations/analytics/usage` and `/v1/organizations/analytics/cost`. The beta uses the header `anthropic-beta: analytics-usage-cost-2026-08-24` and supports `group_by[]=api_key_id` and `actor`. Cost values come back as decimal strings in US cents, so `"123.45"` means $1.23. This beta data refreshes over hours. For alerts closer to real time, the older endpoint `/v1/organizations/usage_report/messages` with `1m` or `1h` buckets is still available.

### Google Cloud and Gemini

**Where and which account: the Google Cloud Console, an account with Billing access on your project.** Turn on Cloud Billing Export to BigQuery for detailed audit and history. Pair it with Spend Cap Budgets (GA since Oct 30, 2026) if you want new requests to Gemini API and Cloud Run blocked per project when the limit is reached.

## Add a cost logger and an automatic brake in your app {#s4}

Every API response carries a `usage` object with token counts. Record it to SQLite or memory together with the feature name, then reject new calls when today's spend plus the estimated cost of the next call passes the daily cap.

**Where and which account: your laptop or a local server, your own Node.js project.** Call this function right before each request to the API. Fill `spentTodayUsd` from your local logging table.

```js
// Simple app-level cost brake (circuit breaker) before an API call
export function checkDailyCap(spentTodayUsd, dailyCapUsd, estimatedCallUsd) {
  if (spentTodayUsd + estimatedCallUsd > dailyCapUsd) {
    throw new Error(`App daily cap exceeded: $${spentTodayUsd.toFixed(4)} / $${dailyCapUsd}`);
  }
  return true;
}
```

Estimate: a per-request logger (`prompt_tokens`, `completion_tokens`, `feature_name`) plus a daily roll-up from the Costs API usually fits in under 100 lines of code and catches anomalies within minutes.

### How to check your brake and your reports

1. Set a very small daily cap, for example $0.05, in the `dev` environment.
2. Run a script that calls the model repeatedly until the function throws an error.
3. Confirm the calls stop and do not retry forever.
4. The next day, compare the total in your local logger with the Costs API report for the same key. A small gap is normal because the provider dashboard lags.

![Four amber glass cubes in a circle joined by gold arrows, labeled API response usage, Local log, Daily cap check and Provider costs API.](biaya2-4.webp)

## Notes that change the decision {#s5}

- Provider dashboards have an aggregation delay, so never make them your only brake. A local logger and a daily cap in code are the first brake.
- The Anthropic beta header, the `anthropic-version` value, and the `group_by` field list in admin APIs can change. Check the reference pages before a script goes to production.
- An OpenAI admin key can read data for the whole organization. Do not put it on an app server or in client code.

## Sources and attribution {#s6}

Official documentation (checked Dec 17, 2026).

- [developers.openai.com: organization usage and costs](https://developers.openai.com/api/reference/resources/admin/subresources/organization/subresources/usage)
- [developers.openai.com: spend-limits](https://developers.openai.com/api/docs/guides/spend-limits)
- [platform.claude.com: usage-cost-api](https://platform.claude.com/docs/en/manage-claude/usage-cost-api)
- [platform.claude.com: analytics-api](https://platform.claude.com/docs/en/manage-claude/usage-cost-analytics-api)
- [docs.cloud.google.com: export-data-bigquery](https://docs.cloud.google.com/billing/docs/how-to/export-data-bigquery)
- [docs.cloud.google.com: budgets-spend-caps](https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps)

## FAQ {#faq}

:::faq
? Why should I log token usage in my own code if the provider already has a billing dashboard?
Billing dashboards usually lag by minutes to hours, and they do not always know which feature or user in your app triggered a call. By recording the usage object from every response in a local log, you see cost per feature immediately and can switch on an automatic emergency brake before spending balloons.
? How does Anthropic's new Analytics API differ from the older endpoint?
In October 2026, Anthropic launched the Usage and Cost Analytics API as a beta that supports grouping cost by API key and by user. Its data refreshes over hours, so for near-real-time alerts you can still use the older usage_report/messages endpoint, which has one-minute buckets.
? Can a regular project API key read the OpenAI Costs API?
No. OpenAI's documentation requires an Admin API key with the api.usage.read scope to access /v1/organization/costs and /v1/organization/usage. A regular project key is rejected for insufficient permissions. Keep the admin key separate, for reporting scripts only, and do not place it on an application server.
? What is the safest order of layered spending limits for a small project up to a team?
Set up three layers that guard each other. First, a daily brake in app code that rejects excess requests instantly. Second, monthly hard limits per project and per API key at the provider. Third, an organization hard limit, with card auto-reload turned off or capped.
:::
