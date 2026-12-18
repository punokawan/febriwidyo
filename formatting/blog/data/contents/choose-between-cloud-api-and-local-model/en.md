---
title: Choose Between a Cloud API and a Local Model
lead: Decide between a Cloud API and a local model with real numbers: VRAM needs, hardware break-even cost, privacy rules, and a realistic hybrid pattern.
heroAlt: Porcelain and glass illustration of a balanced scale with a cloud holding network nodes on one side and a mini machine on the other.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: On to G4
nextText: Once you know where the model runs, continue to G4: Choose and Secure an AI Gateway.
nextBtn: Read G4
nextHref: slug:choose-and-secure-an-ai-gateway
---

:::quick
## Quick summary

1. A local model is not free: count hardware, VRAM, and electricity, not only the API price you avoid.
2. For 4-bit weights, plan about 0.6 GB per billion parameters, plus at least 2 GB for the KV cache and runtime overhead.
3. Use a hybrid pattern: a small model on hardware you already own for routine and sensitive tasks, a Cloud API for heavy reasoning.
:::

Many people assume a local model is always cheaper. Sometimes it is, often it is not. This article gives you rules you can apply before buying hardware. All numbers and tool names below were checked on 17 Dec 2026 and change quickly, so check the official pages in the sources section before you buy a GPU. For token price basics, read [G1](slug:understand-ai-token-pricing-and-estimate-costs) first.

## The "local models are free" myth {#s1}

Running a model yourself replaces the token bill with three other costs:

- **Hardware:** a GPU or a machine with large memory, or the time share of a laptop you already own.
- **Memory:** model weights plus a KV cache that grows with context length and the number of parallel requests.
- **Power and upkeep:** electricity, runtime updates, and your time.

If you already own a laptop with 16 to 32 GB of RAM or a 24 GB GPU for daily work, the extra cost of trying a local model is close to electricity only. If you must buy new hardware just for this, the math is very different.

## The VRAM and local engine map {#s2}

Checked 18 Dec 2026. 4-bit `Q4_K_M` weights are roughly 0.6 GB per billion parameters (a general estimate). Add at least 2 GB for the KV cache and runtime overhead. This is a general estimate, not an official figure (check the GGUF file size on the model page). A practical map with the whole model loaded on the GPU:

| VRAM / memory | Model class (`Q4_K_M`) |
|---|---|
| 8 GB | 7B to 9B, context 16K to 32K |
| 16 GB | 14B to 20B, context 32K and up |
| 24 GB (for example RTX 3090 or 4090) | dense 27B to 32B, or MoE around 35B |
| 64 GB and up (unified memory or multi-GPU) | 70B class and up |

Mixture-of-Experts models still need memory for the **total parameters**, even though speed follows the active parameters.

![Amber glass steps labeled 8 GB = 7B-9B, 16 GB = 14B-20B, 24 GB = 27B-32B and 64 GB+ = 70B+, with a small chip beside them.](biaya3-2.webp)

### Pick an engine by goal

- **Ollama:** the easiest for laptops and solo development. It supports NVIDIA (CUDA), AMD (ROCm), and Apple Silicon. Since v0.15.5 Ollama picks the default context by VRAM: under 24 GiB 4k, 24 to 48 GiB 32k, 48 GiB and up 256k. For agents or coding, set at least 64,000 tokens (numbers can change, check the Ollama release notes). Estimate: wrapper overhead of roughly 10 to 20% slower than a tuned `llama.cpp`.
- **`llama.cpp`:** the most efficient for direct local inference, CPU plus GPU hybrid, Apple Silicon, and Vulkan, Metal, and CUDA. KV cache quantization (`-ctk q8_0 -ctv q8_0`) uses about half the KV memory compared with f16 (figure from the Ollama FAQ; check Flash Attention support for your model).
- **vLLM:** a good fit for servers with many simultaneous users. It runs on NVIDIA (CUDA) and also AMD (ROCm), plus some other platforms. PagedAttention manages the KV cache for higher concurrent throughput. vLLM uses GPU memory for weights, activations, and the KV cache. Set `gpu_memory_utilization` if the GPU is shared with other processes. VRAM needs depend on the model and the number of concurrent requests, so test first.

![Three upright porcelain cards labeled OLLAMA (EASY), LLAMA.CPP (FAST LOCAL) and VLLM (MULTI-USER), each with an amber glass icon.](biaya3-3.webp)

## Four conditions where a local model clearly wins {#s3}

1. Your data falls under strict confidentiality rules, or you work on a closed, offline network.
2. Call volume is very high and repetitive for simple tasks that an 8B to 32B model handles well.
3. You need a fixed, predictable cost with no token bill fluctuation.
4. You experiment offline and do not want rate limits in your way.

## When a Cloud API is far cheaper, and the hybrid pattern {#s4}

Break-even is hardware cost divided by net monthly savings. Illustrative example: a $1,500 GPU to avoid a $30 monthly bill, with $10 per month of electricity, takes 75 months to break even. Ignore electricity and it is 50 months. Neither counts depreciation.

**Where and which account: your laptop or local server, your own Node.js project.** This function only calculates, it does not call any API.

```js
export function estimateBreakEvenMonths(hardwareUsd, monthlyCloudUsd, monthlyPowerUsd = 10) {
  const netMonthlySaving = monthlyCloudUsd - monthlyPowerUsd;
  if (netMonthlySaving <= 0) return Infinity;
  return Number((hardwareUsd / netMonthlySaving).toFixed(1));
}
```

Estimate: with cloud spend under $50 to $100 per month and no offline requirement, a Cloud API is almost always cheaper overall than buying a new GPU. Break-even gets interesting once routine cloud spend reaches hundreds of dollars per month for a workload an 8B to 32B model can serve.

Opinion: the hybrid pattern makes the most sense. Run a small local model for classification, extracting personal data, or experiments on a laptop you already own. Send heavy reasoning and complex code to a Cloud API, after masking personal data.

![Gold paths from a router box: SENSITIVE / SIMPLE goes to a server labeled LOCAL MODEL, and COMPLEX REASONING goes to a glass cloud labeled CLOUD API.](biaya3-4.webp)

### How to check your decision

1. Write down your monthly Cloud API bill from the cost report ([G2](slug:track-ai-usage-and-set-spending-caps)) and the price of the hardware you would have to buy, or 0 if you already own it.
2. Run the function above, then compare the result with a reasonable lifespan for the hardware.
3. Check whether an 8B to 32B model meets your quality bar on 20 real examples of your own tasks before you buy anything.

## Notes that change the decision {#s5}

- Small open-weight model efficiency, consumer GPU prices, and Cloud API mini model rates (example for comparison: $0.10 input and $0.50 output per million tokens) keep changing. Recalculate break-even before buying expensive hardware.
- The memory sizes in the table are rules of thumb. Long context and many parallel requests grow the KV cache, so leave headroom.

## Sources and attribution {#s6}

Official documentation (checked 17 Dec 2026).

- [docs.ollama.com](https://docs.ollama.com/)
- [github.com/ollama/ollama](https://github.com/ollama/ollama)
- [github.com/ggml-org/llama.cpp](https://github.com/ggml-org/llama.cpp)
- [docs.vllm.ai](https://docs.vllm.ai/en/latest/)
- [developers.openai.com: pricing](https://developers.openai.com/api/docs/pricing)

## FAQ {#faq}

:::faq
? How much VRAM do I need to run an 8B or 32B local model?
As a rule of thumb for 4-bit Q4_K_M quantization, multiply the parameter count in billions by about 0.6 GB, then add room for the KV cache and the system. Models in the 7B to 9B class usually run comfortably on an 8 GB GPU, while dense 27B to 32B models need around 24 GB for moderate context.
? When is buying my own GPU cheaper than a Cloud API?
Buying a dedicated GPU makes sense when your usage is high and steady, with cloud bills in the hundreds of dollars per month, and an 8B to 32B open-weight model is good enough for your tasks. If your API bill is only $20 to $30 per month, a $1,500 GPU takes years to break even.
? How do Ollama, llama.cpp, and vLLM differ?
Ollama is the most practical for a single user on a laptop or personal server. llama.cpp gives more control and higher efficiency on CPUs, Apple Silicon, and many GPUs. vLLM is built for servers (NVIDIA or AMD) that serve many users at once with high throughput through PagedAttention.
? How do I apply a hybrid local and cloud approach?
Run sensitive tasks, indexing, or simple extraction on a small local model on hardware you already own. Send only complicated requests, large code writing, or multi-step analysis to a Cloud API after masking personal data. This pattern protects privacy while keeping the monthly bill down.
:::
