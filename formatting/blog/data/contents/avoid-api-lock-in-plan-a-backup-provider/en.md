---
title: Avoid API Lock-in: Plan a Backup Provider
lead: Avoid AI API vendor lock-in: isolate a thin model adapter, understand OpenAI SDK limits on Gemini and Claude, and build a tested backup provider path.
heroAlt: Porcelain illustration of an app cube with two glass pipes passing through one adapter, a toggle lever, and two routes leading to a main server marked with a star and a backup server marked with a shield.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to F9
nextText: With a backup path ready, continue to F9: Prompt Caching: When It Saves Money and When It Does Not.
nextBtn: Read F9
nextHref: slug:prompt-caching-when-it-saves-money-and-when-it-does-not
---

:::quick
## Quick summary

1. Wrap every model call in one thin adapter module, and keep model names and base URLs in environment variables.
2. The OpenAI SDK compatibility layers on Gemini and Claude have limits. For Claude, Anthropic describes it as for testing and comparison, not long-term production use.
3. Before relying on a backup, test 5 to 10 of your important prompts on that provider: JSON format, timeouts, and spending caps.
:::

When one provider has an outage or raises prices, a small app that calls its SDK across dozens of files gets stuck. This guide gives a lightweight code pattern so switching providers only means changing configuration. OpenRouter gateway details are in [F2](slug:model-gateways-openrouter-pros-and-cons). All provider facts were checked on Dec 17, 2026 and change quickly.

## Three signs your code is already locked in {#s1}

1. **The provider SDK is called directly in many files.** Switching providers means editing all of them.
2. **You depend on exclusive features.** Examples are built-in server-side tools, prompts stored at the provider, or provider-specific reasoning formats. OpenAI retired `/v1/prompts` and reusable prompt objects on Nov 30, 2026 (announced Jun 3, 2026) and recommends moving your prompts into your own application code (OpenAI documentation, checked Dec 18, 2026).
3. **Model names are hard-coded.** Model names and base URLs are not yet separated into `.env`.

![Comparison diagram of No Adapter, tangled code calling providers from many files, and Thin Adapter, a single exit to provider A or B.](t14-2.webp)

## The thin adapter pattern with environment variables and fallback {#s2}

Put all AI calls in one module, for example `llmClient.js`. It takes standard input (`system`, `user`, `jsonSchema`) and normalizes the response into text plus a token count. Keep all prompts as text in your own Git repository.

**Where and which account: server or laptop, your own Node.js project, a `.env` file that is not in Git.** This example reads two providers from environment variables. Fill in the values yourself and never write real keys in code.

```js
const providers = [
  { name: "primary", baseUrl: process.env.LLM_BASE_URL, apiKey: process.env.LLM_API_KEY, model: process.env.LLM_MODEL, timeoutMs: 15000 },
  { name: "backup", baseUrl: process.env.LLM_BACKUP_BASE_URL, apiKey: process.env.LLM_BACKUP_API_KEY, model: process.env.LLM_BACKUP_MODEL, timeoutMs: 15000 },
];
```

The function below tries providers in order with a timeout, and only fits endpoints that follow the Chat Completions format.

```js
export async function generateWithFallback(prompt, providers) {
  const errors = [];
  for (const p of providers) {
    try {
      const res = await fetch(`${p.baseUrl.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${p.apiKey}`
        },
        body: JSON.stringify({ model: p.model, messages: [{ role: "user", content: prompt }], max_tokens: 400 }),
        signal: AbortSignal.timeout(p.timeoutMs || 15000)
      });
      if (!res.ok) throw new Error(`${p.name} HTTP ${res.status}`);
      const data = await res.json();
      return { provider: p.name, text: data.choices?.[0]?.message?.content || "" };
    } catch (err) {
      errors.push(`${p.name}: ${err.message}`);
    }
  }
  throw new Error(`All providers failed: ${errors.join("; ")}`);
}
```

For automatic cross-provider fallback with retries and cooldowns, LiteLLM Router supports fallback across deployments and cooldown after repeated errors. Managed gateways are covered in F2. Opinion: for personal tools or learning projects, switching manually through environment variables is often safer because it avoids invisible cost or quality jumps. Automatic fallback makes more sense for bots or scheduled flows that must always answer, as long as the backup has passed your JSON tests and has its own spending cap (see [F13](slug:set-api-spending-caps-and-usage-alerts)).

## Traps in the OpenAI SDK compatibility layer {#s3}

Changing the OpenAI SDK `base_url` looks like a shortcut. As of Dec 17, 2026, the official documentation states these limits.

| | Gemini | Claude |
|---|---|---|
| Base URL | `https://generativelanguage.googleapis.com/v1beta/openai/` with `GEMINI_API_KEY` | `https://api.anthropic.com/v1/` |
| Intended use | Supports Chat Completions, structured outputs, and Batch API | For testing and comparison, not long-term production use |
| What to watch | On Gemini 3 and 4, reasoning cannot be turned off with `reasoning_effort` set to `none`. Suggestion: on models that think, thinking tokens count toward the output limit, so set a generous output limit and test it yourself. | Prompt caching is not supported. `reasoning_effort` and the `strict` flag on tools are ignored. `response_format` only accepts `json_schema` with `strict: true`, while `json_object` or `text` return a 400 error. The Responses API is not supported. |

For production on Claude, Anthropic recommends the official SDK or Messages API, so your thin adapter should call the Messages API for that provider.

![Visual table of a feature support matrix for the OpenAI SDK compatibility layer on Gemini, Claude, and the native SDK, with check marks and yellow warnings.](t14-3.webp)

## A 15-minute provider switch test list {#s4}

Estimate: writing one thin adapter module from the start usually adds about 30 to 60 minutes of work, but saves days of refactoring when the main provider has an outage. Once the adapter exists, run this list against the backup provider.

1. **Configuration:** change `LLM_BASE_URL`, `LLM_API_KEY`, and `LLM_MODEL` to the backup provider. The app must run without code changes.
2. **JSON schema:** run 5 to 10 important prompts and check that the output stays valid JSON for your schema.
3. **Timeout:** confirm calls cut off at `timeoutMs` instead of hanging.
4. **Spending cap:** set a hard cap and an alert at the backup provider before using it.

![Four-step flow of the 15-minute provider switch test list: environment variables, JSON schema, timeout, and spending cap.](t14-4.webp)

Once everything passes, an emergency switch only means changing configuration.

## Notes that change the decision {#s5}

- Parameter support in the Gemini and Claude compatibility layers keeps changing with new model versions. Always test JSON responses and tool calls on the backup provider before treating it as ready.
- Keep all prompts in your own repository and avoid provider-exclusive features for the core function of a small app.

## Sources and attribution {#s6}

Official documentation (checked Dec 17, 2026).

- [aistudio.google.com: OpenAI compatibility](https://aistudio.google.com/docs/openai)
- [platform.claude.com: OpenAI SDK compatibility](https://platform.claude.com/docs/en/cli-sdks-libraries/libraries/openai-sdk)
- [developers.openai.com: deprecations](https://developers.openai.com/api/docs/deprecations)
- [docs.litellm.ai: routing](https://docs.litellm.ai/docs/routing)

## FAQ {#faq}

:::faq
? Is changing the OpenAI SDK base_url enough to run Claude in production?
It is not recommended for production workloads. Official Anthropic documentation positions its OpenAI SDK compatibility layer for testing and model comparison rather than long-term production use. Through this layer prompt caching is not supported, reasoning_effort is ignored, and the strict flag on tools is ignored, so tool JSON is not guaranteed to match the schema. response_format only accepts json_schema with strict: true, while json_object or text return a 400 error. The Responses API is not supported either, so use Chat Completions. For that reason production code should call Anthropic's native Messages API.
? What are the main caveats when using Google Gemini's OpenAI compatibility endpoint?
Gemini's OpenAI-compatible endpoint supports Chat Completions, structured outputs, and Batch API, yet important behavioral differences remain. On Gemini 3 and Gemini 4 models, reasoning cannot be disabled by setting reasoning_effort to none, and on models that think, thinking tokens count toward the output limit, so set a generous output limit and test it yourself (this is a suggestion, not a quote from the documentation).
? What is the simplest way to avoid API lock-in on a small project?
Route every model call through one thin adapter module, read model names and base URLs from environment variables, and keep all prompt templates inside your own Git repository. Run a small 5 to 10 prompt check against a secondary provider beforehand so switching during an outage only requires a config change.
? When should I automate provider fallback instead of switching manually?
Automatic fallback makes sense for uptime-sensitive bots or scheduled pipelines, provided the backup model has already passed your JSON schema checks and has its own spending cap. For personal utilities or early prototypes, switching manually via environment variables is often safer because it avoids silent cost or quality surprises.
:::
