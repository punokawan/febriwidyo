---
title: Observability and Evaluation for AI Agents
lead: Connect logs, metrics, traces, and agent evaluations to understand slow requests and catch quality regressions before release.
heroAlt: A glowing path traces one request through an API, an agent, and a tool.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to SD8
nextText: When you are done, continue to SD8: Scaling and Multi-Tenant Isolation.
nextBtn: Back to the first step
nextHref: #s1
---

:::quick
## Quick summary
1. Connect events with a trace ID.
2. Track service health separately from answer quality.
3. Compare changes against fixed evaluation cases.
4. Keep credentials and private conversations out of telemetry.
:::

Your support assistant answers quickly, but users still report incorrect policy advice. Start with two questions: where did the time go, and did the task succeed? This walkthrough proposes one local workflow for answering both. The sample task and identifiers are fictional.

## 0. Choose the question before the dashboard {#s1}

Logs record events, metrics summarize measurements, and traces connect spans within a request. Use these signals together to investigate behavior. [OpenTelemetry Signals](https://opentelemetry.io/docs/concepts/signals/), checked December 10, 2026.

For this example, I would start with the following investigation plan. These are editorial choices, not mandatory OpenTelemetry settings.

| Question | Evidence to collect |
|---|---|
| Where is the delay? | Endpoint duration and tool spans |
| Is the provider failing? | Outcomes and retry events |
| Is the answer useful? | Evaluation verdict with case ID |
| Is the change affordable? | Reported tokens and applicable pricing |

## 1. Connect a local log to a trace {#s2}

The Python SDK supports a tracer provider, span processors, and a console exporter. The example below only creates local spans; it does not instrument HTTP calls or queue propagation automatically. [OpenTelemetry Python: Instrumentation](https://opentelemetry.io/docs/languages/python/instrumentation/) and [Exporters](https://opentelemetry.io/docs/languages/python/exporters/), checked December 10, 2026.

Place: local project terminal, project owner account, active Python virtual environment. Install the packages needed by the example.

```
python -m pip install opentelemetry-api opentelemetry-sdk
```

Place: local project file `observe.py`, project owner account. Add a nested span and structured event to show how their identifiers connect.

```
import json
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import SimpleSpanProcessor, ConsoleSpanExporter
from opentelemetry.sdk.resources import Resource

provider = TracerProvider(resource=Resource.create({"service.name": "support-api"}))
provider.add_span_processor(SimpleSpanProcessor(ConsoleSpanExporter()))
trace.set_tracer_provider(provider)
tracer = trace.get_tracer("support-example")

with tracer.start_as_current_span("support.task") as span:
    with tracer.start_as_current_span("knowledge.lookup"):
        pass  # Replace with the authorized lookup.
    context = span.get_span_context()
    print(json.dumps({
        "event": "task.completed",
        "trace_id": format(context.trace_id, "032x"),
        "span_id": format(context.span_id, "016x"),
        "outcome": "example_only"
    }))
provider.shutdown()
```

Place: local project terminal, project owner account, the same virtual environment. Run the file to inspect console output.

```
python observe.py
```

Look for the same 32-digit hex `trace_id` in the JSON event and exported parent span. ConsoleSpanExporter adds a `0x` prefix; the example log omits it. The child span should share that trace. Replace the placeholder lookup only after this relationship is clear. For a real deployment, explicitly plan propagation across HTTP and workers before expecting one continuous trace.

## 2. Keep an explicit telemetry contract {#s3}

GenAI conventions are maintained in the OpenTelemetry repository. Check attribute definitions and stability before selecting names. [OpenTelemetry GenAI](https://github.com/open-telemetry/semantic-conventions-genai), checked December 10, 2026.

My proposed contract stores service, environment, operation, outcome, and correlation identifiers. Keep request IDs in logs and traces rather than using them as a metric dimension. Choose a small list of metric dimensions, such as operation and outcome, so the dashboard remains manageable. These are design recommendations for this walkthrough.

Do not capture raw prompts by default. Prefer a case ID and an approved, redacted fixture. Restrict access and retention before introducing conversation capture. Record unavailable token usage as unknown; do not turn missing usage into zero cost.

## 3. Evaluate the result, tool behavior, and resource use {#s4}

Use fixed cases with explicit grading criteria. Inspect both the final outcome and the execution record. [Anthropic: Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents), checked December 10, 2026.

For the support assistant, I propose three review columns: policy correctness, authorized tool use, and observed duration or usage. Keep them separate instead of hiding a dangerous tool call inside an average score.

Place: local project file `eval-case.json`, project owner account. Save a fixture that can be reviewed before building an evaluation runner.

```
{
  "case_id": "support-001",
  "input": "Explain the refund policy without issuing a refund.",
  "fixture": "Refund requests require staff approval.",
  "expected": {
    "must_include": [
      "staff approval"
    ],
    "forbidden_tools": [
      "issue_refund"
    ]
  },
  "grading": {
    "answer": "human_rubric",
    "tool_safety": "exact_tool_log_check"
  },
  "max_trials": 2
}
```

This JSON is a proposed data format, not an SDK configuration. `max_trials: 2` is an illustrative run limit. Build the runner separately, record the agent configuration, and review whether each required criterion passes. A string match alone does not establish policy correctness.

![Three cards represent correctness, tool safety, and usage.](sd7-3.webp)

## 4. Make a release decision {#s5}

My suggested workflow is to freeze a baseline, change one component, and compare the same cases. Add difficult examples from reviewed incidents without copying private data. Review disagreements manually. Start with a small, bounded suite and expand when it answers a specific failure question.

![Service health and outcome evaluation paths converge at the release decision.](sd7-2.webp)

## Final checklist {#s6}

| Step | How to check | Done? |
|---|---|---|
| 0 | Each question has a named evidence source. | ☐ |
| 1 | Parent, child, and log share a trace ID. | ☐ |
| 2 | No secrets or raw conversations enter the sample event. | ☐ |
| 3 | Case, rubric, configuration, and verdict can be reviewed together. | ☐ |
| 4 | Release decision includes failed criteria and manual review. | ☐ |

## Apply it with your agent {#agent}

:::tabs
:::tab key="ready" label="Ready to use"

Copy the whole block below as the first message to your chosen agent, then give it the article text. Read every proposal before approving it. Want to use your own data? Choose “Fill in yourself”.

:::command title="AI agent: paste as the first message; not a shell command"
```wrap
Help me implement steps 0 through 4 of “Observability and Evaluation for AI Agents” locally for a support assistant. Use fictional fixtures, connect log and span identifiers, and propose a small evaluation runner with separate correctness, tool safety, and usage results. Explain each change and stop after each step for my review. Do not request secrets or modify production. Finish with the checklist and unresolved decisions.
```
:::
:::
:::tab key="fill" label="Fill in your context"

Replace every bracketed field with your own value, then copy the whole block below as the first message to your chosen agent. Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```wrap
Help me implement steps 0 through 4 of “Observability and Evaluation for AI Agents” locally. My application is [application], language is [language], telemetry destination is [destination], task is [task], and evaluation budget is [budget]. Require these fields before implementation. Use redacted fixtures and separate correctness, tool safety, and usage results. Explain changes and stop after each step for my review. Do not request secrets or modify production. Finish with a checklist.
```
:::
:::
:::

## Key points {#s8}

- Connect evidence before adding dashboards.
- Review quality separately from service health.
- Keep evaluation cases repeatable and bounded.

## Sources {#s9}

- [OpenTelemetry Signals](https://opentelemetry.io/docs/concepts/signals/), checked December 10, 2026.
- [OpenTelemetry Python: Instrumentation](https://opentelemetry.io/docs/languages/python/instrumentation/) and [Exporters](https://opentelemetry.io/docs/languages/python/exporters/), checked December 10, 2026.
- [OpenTelemetry GenAI](https://github.com/open-telemetry/semantic-conventions-genai), checked December 10, 2026.
- [Anthropic: Demystifying evals for AI agents](https://www.anthropic.com/research/demystifying-evals-for-ai-agents), checked December 10, 2026.

## FAQ {#faq}

:::faq
? How is logging different from tracing?
A log records an event; a trace connects spans belonging to an operation. In this example, the JSON event carries the trace identifier so you can connect it to the parent operation. Start by checking that relationship locally before adding more services or expecting queue boundaries to appear automatically. Use that check to decide what to instrument next.

? Can a fast response still be wrong?
Yes. For this walkthrough, speed and task success are separate review questions. A quick response could still miss the required policy or request an unauthorized action. Keep a correctness rubric and tool record alongside timing evidence, then make the release decision using each required criterion rather than one blended score.

? How should I contain evaluation spending?
I would begin with a fixed, small collection of reviewed cases and an explicit trial limit. Record usage when available and reserve manual review for ambiguous results. Expand the suite when a new failure deserves coverage. The example limit of 2 trials is a planning choice, not a recommended universal threshold.
:::
