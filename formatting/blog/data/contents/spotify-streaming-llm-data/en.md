---
title: Inside Spotify: Audio, LLMs, and Nearly 3,000 Services
lead: Explore Spotify: 512 kB audio, LLM recommendations, 1.4T daily data points, and nearly 3,000 services. Follow four architecture pillars in three diagrams.
heroAlt: Morning light from a window falls on a large mint headphone miniature on a cream stage, flanked by an audio player and a mini server. Image made with AI.
heroNote: Cover image made with AI. Diagrams redrawn by me.
ctaKicker: // Practice
ctaTitle: Try it on your project?
ctaText: Jump to the ready-to-use agent prompt for auditing a repository.
ctaBtn: Open section 6
ctaHref: #s10
---

You press Play and the song begins. Meanwhile, Home suggests an unfamiliar podcast, and listening history waits to become a Wrapped story. Experiences that feel like one product need different paths behind the screen.

In its 16 September 2026 publication, Spotify reported 777 million monthly active users, roughly 100 million concurrently connected clients, and nearly 3,000 production services. Monthly active users do not mean people listening simultaneously. ^[11|S11]

We will follow four pillars: audio delivery, generative recommendations, the data platform, and service reliability.

:::quick
## Quick summary

1. A 2018 publication describes HTTP Range audio requests with typical 512 kB chunks. ^[1|S1]
2. Semantic IDs and soft tokens help LLMs read catalogs and listener context. ^[4|S4]^[6|S6]
3. The 2025 Wrapped Archive pre-generated roughly 1.4 billion reports instead of waiting for everyone to open them. ^[9|S9]
4. Two incident reports show the risks of simultaneous proxy changes and conflicting authentication configuration. ^[12|S12]^[13|S13]
5. Backstage and Honk address developer needs and code maintenance across many teams. ^[14|S14]^[15|S15]
:::

### Pick a pattern for your problem {#s3}

| Your project problem | Pattern I recommend considering |
|---|---|
| Media starts slowly | Inspect HTTP Range support and CDN delivery |
| An AI feature is too costly at scale | Evaluate smaller models and batch queues |
| History queries read too many files | Evaluate an index for the access pattern |
| One deployment affects everyone | Gradual rollout and service priorities |

A short glossary: HTTP Range requests some bytes from a file. A CDN brings asset delivery closer. Distillation teaches capabilities from a larger model to a smaller one. Service tiering decides which services receive capacity first. Application advice here is editorial judgment, not a Spotify requirement.

## 1. The Big Picture: Four Pillars Behind One Spotify "Play" Tap {#s4}

Begin with the work a listener is waiting for. Audio delivery moves files to a device. Recommendations choose candidates for display. The data platform processes interactions, while the network entrance and core services protect access. The publications behind this map come from different years, rather than documenting a complete deployment at one moment. ^[1|S1]^[2|S2]^[5|S5]^[7|S7]^[12|S12]

:::dg id="sp1"
:::

Follow the main path from the listener through the front gate and control services to audio delivery. The fallback path shows an alternative CDN provider. Processing listening history is not something that must finish before every audio chunk can be delivered.

For your application, I recommend drawing a boundary between work users await and work that can finish later. Give each component a clear responsibility.

## 2. Pillar 1: Instant Audio Streaming (512 kB Chunks, Multi-CDN, TCP BBR, and Open Codecs) {#s5}

On 31 August 2018, Spotify described compressed audio files retrieved through HTTP GET range requests, with typical 512 kB chunks. The application requests part of a file instead of waiting for an entire track to download. That figure belongs to the 2018 publication; it does not establish today's chunk size across every application. ^[1|S1]

![A small cream porcelain server box sends audio through two blue glass paths, each carrying little cream chunk tiles marked with sound waves, to a pair of white headphones with mint cushions on a cream podium.](spotify-s1.webp)

A 24 February 2020 article discusses a Multi-CDN approach including Akamai, AWS, and Fastly. Multiple delivery networks provide options for serving content. Read those names as the providers discussed in 2020, rather than a confirmed list of unchanged Spotify vendor contracts in 2026. ^[2|S2]

BBR controls TCP transmission. In the experiment reported in 2018, enabling it on the sending side reduced stutter by 6 to 10% globally and 17% in Asia-Pacific. Those results do not predict your network performance. ^[1|S1]

The audio foundations also include open software. A FOSS Fund announcement on 22 January 2026 discusses support for FFmpeg and Xiph.Org, including Ogg, Opus, Vorbis, and FLAC in Spotify's audio ecosystem. Containers and codecs serve a different role from the network carrying the file. ^[3|S3]

Check partial-file delivery before changing formats or providers. Measure startup and stutter; BBR, chunk size, and CDN choice address different problems.

## 3. Pillar 2: Generative Recommendations in 2026 (Semantic IDs, Soft Tokens, GLIDE, and TensorRT LLM) {#s6}

A language model needs a way to read a catalog. Research published on 25 November 2025 describes Semantic IDs: discrete representations combining text and consumption signals, constructed through residual Lookup-Free Quantization. These catalog codes carry meaningful relationships. ^[4|S4]

![A row of cream tiles marked with mint key symbols slides along a blue glass track into a porcelain chip with a glowing mint core, and a fan of cream song cards with play and music-note marks comes out the other side.](spotify-s2.webp)

Listener context needs translation too. The 16 October 2026 article explains projecting existing user embeddings into soft tokens through Embedding to Prefix. This avoids copying a full listening history into text. ^[6|S6]

NEO and GLIDE have different scopes. The 3 August 2026 publication discusses NEO as a system combining several capabilities over a catalog exceeding 10 million items. GLIDE is a production model with 1 billion parameters that adds candidates for unfamiliar podcast discovery. It is not presented as the sole replacement for every recommendation system. ^[5|S5]

A 21-day GLIDE A/B experiment reported a 5.4% increase in non-habitual podcast listening and a 14.3% increase in new show discovery. These figures describe that experiment, not all Spotify usage. ^[5|S5]

### 3.1 Why Spotify Added NVIDIA TensorRT LLM for Beam Search Inference {#s7}

Spotify's January 2026 launch of LLM-powered podcast recommendations initially relied on vLLM. The October article explains CPU bottlenecks and partial KV-block recomputation during beam search, which explores several possible output sequences. The TensorRT LLM collaboration addressed those inference requirements. ^[6|S6]

On Qwen3 1.7B, reported cost savings reached 54% for beam search and 7% for candidate scoring. These are Qwen3 results, not GLIDE savings. ^[6|S6]

:::dg id="sp2"
:::

Model names, prices, and quotas change quickly. Check current documentation and measure quality before switching inference engines in your project. I recommend beginning with one task whose answers you can evaluate, rather than reproducing a complete recommendation system.

## 4. Pillar 3: 1.4 Trillion Daily Data Points, 1.4 Billion Wrapped AI Reports, and RAP Indexing {#s8}

The 2 April 2024 publication reports 1.4 trillion data points daily. A 28 May 2024 article describes more than 1 trillion daily events and over 38,000 scheduled pipelines using BigQuery, Flink, or Dataflow. Many pipelines use Scio, a Scala API for Apache Beam. Do not add those daily totals as though they describe mutually exclusive categories. ^[7|S7]^[8|S8]

![Small porcelain fountains and channels pour clear blue streams into a deep blue glass data lake set in a cream podium, while a small white robot with mint eyes kneels at the edge and points into the water.](spotify-s3.webp)

Event collection and scheduled processing separate listener activity from longer jobs. I recommend collecting only the events your feature needs.

### 4.1 Inside 2025 Wrapped Archive and AI Agent Point Queries on an Exabyte Data Lake {#s9}

The 12 March 2026 article describes distilling a large model into a smaller production model, followed by DPO tuning based on human preference evaluations. User listening snapshots passed through Pub/Sub to pre-generate roughly 1.4 billion reports for around 350 million eligible users before the 2025 Wrapped Archive launch. Specific model names are not disclosed. ^[9|S9]

For targeted history retrieval, Spotify described Random Access Parquet, or RAP, on 27 July 2026. An external index maps keys to files and row numbers; ranged reads retrieve relevant portions. An exabyte-scale GCS data lake need not undergo a complete scan for every targeted question. ^[10|S10]

My recommendation is to distinguish mass summary generation from retrieving one user's history. Queues, indexes, and storage choices follow those two access patterns. Pipeline counts are not maturity targets.

## 5. Pillar 4: Operating Nearly 3,000 Services (Envoy Edge, 2025/2026 Outage Lessons, Backstage, and Honk) {#s10}

A report published on 9 May 2025 describes the 16 April incident: an Envoy filter-order change rolled out simultaneously across regions and triggered failures. Restarts and retries then exposed a mismatch between Envoy's heap limit and Kubernetes memory limits. The lesson concerns rollout and resource limits. ^[12|S12]

![A grid of cream porcelain service cubes with mint lights is linked by blue glass pipes on a cream podium; one cube glows amber as a warning, and a small porcelain arch gate stands at the front edge where traffic enters.](spotify-s4.webp)

The 29 September 2026 incident had another cause. According to the 27 November report, a diff rule derived from testing applied to production Argo Rollouts workloads, causing Argo CD to repeatedly overwrite authentication autoscaler replica counts. Applications returning together created a surge that complicated recovery. Controllers changing the same value deserve attention during deployment design. ^[13|S13]

The 16 September 2026 article describes pressure on spare CPU and GPU capacity, a review of service tiering, and doubled reserved edge capacity after a May incident. Lower-priority services can lose capacity during failover so core services retain it. This is a policy for constrained resources, not a guarantee that every feature stays available. ^[11|S11]

:::dg id="sp3"
:::

Backstage provides an internal developer portal; the April 2025 article reports its use by 700 R&D squads. Honk, a background coding agent, was reported to have produced over 1,500 merged PRs by November 2025, with migration time savings of 60 to 90% compared with manual work. Those are reported outcomes, not guarantees. ^[14|S14]^[15|S15]

For a small VPS, I recommend bounded rollout, memory checks, and a list of prioritized endpoints. The [Docker guide](slug:docker-for-beginners-run-apps-on-vps) introduces container boundaries; the [VPS monitoring guide](slug:monitor-vps-apps-and-security-updates) helps decide what to observe during a change.

## 6. Small Code Example + Lessons for Small VPS Builders {#s11}

This ESM example illustrates byte-range requests and trying the next CDN, inspired by the 2018 and 2020 publications. It is not Spotify code. ^[1|S1]^[2|S2]

```
// Inspired by HTTP ranges (Spotify 2018) and Multi-CDN (Spotify 2020)
export const CHUNK_BYTES = 512 * 1024; // 512 kB (524288 bytes)

export function buildRangeHeader(chunkIndex, totalBytes) {
  const start = chunkIndex * CHUNK_BYTES;
  const end = Math.min(totalBytes - 1, start + CHUNK_BYTES - 1);
  return `bytes=${start}-${end}`;
}

export async function fetchAudioChunkWithFallback(cdnList, trackPath, chunkIndex, totalBytes, fetcher = fetch) {
  const range = buildRangeHeader(chunkIndex, totalBytes);
  let lastError;
  for (const baseUrl of cdnList) {
    try {
      const res = await fetcher(`${baseUrl}${trackPath}`, { headers: { Range: range } });
      if (res.status === 206 || res.status === 200) {
        return { cdn: baseUrl, range, status: res.status };
      }
      lastError = new Error(`HTTP ${res.status} from ${baseUrl}`);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}
```

The function returns response metadata, not audio or a player. A 200 response can mean the server ignored Range and sent the whole file. Before actual use, validate indexes and file sizes, check Content-Range, and add timeouts and cancellation. This example does not switch CDNs merely because a download is slow.

### Apply it with your AI agent {#s12}

Use the prompt in your own project repository. Start with a read-only audit; ask for one change and its rollback plan before approving implementation.

**Ready to use**

```
Audit my repository using four lessons from Spotify architecture.
Start read-only. Do not print or store secrets.
1. Check audio/video/large assets: HTTP Range, status 206, and CDN.
2. For large AI workloads, evaluate distillation and queued batches.
3. Inspect the reverse proxy and application/container memory limits.
4. Audit gradual rollout and core endpoint versus batch priorities.
Show file locations and evidence; do not invent configuration.
Propose one change, observation metrics, and a rollback procedure.
Request approval before editing files, deploying, or restarting.
Stop when results differ from expectations and ask for context.
Work in stages; wait for "continue". Do not promise outcomes.
```

**Fill in yourself**

```
Stack and reverse proxy: [enter your project's details]
Largest media files: [enter your project's file types and sizes]
AI features: [describe features or write none]
Core endpoints: [enter the endpoints your users depend on]
```

Request file locations, evidence, and reviewable changes. Start with media delivery, evaluate AI batching where relevant, then inspect memory limits and rollout. Do not provide the agent with tokens or listeners' personal data.

## 7. Frequently Asked Questions (FAQ) {#s13}

:::faq
? How does Spotify play a track without downloading the whole file first?
A 2018 engineering publication describes compressed audio retrieval through HTTP GET range requests with typical 512 kB chunks. A 2020 article discusses multiple CDN providers. BBR reduced stutter in the reported 2018 experiment. Those publication dates matter: neither the chunk size nor vendor list confirms every application configuration in 2026. ^[1|S1]^[2|S2]
? Does Spotify still rely only on older recommendation systems in 2026?
Research from 2025 and 2026 describes Semantic IDs, NEO, and GLIDE for generative recommendations. GLIDE is a production model with 1 billion parameters that adds podcast discovery candidates. Separately, the TensorRT LLM report records beam search savings up to 54% on Qwen3 1.7B. That result should not become a GLIDE savings claim. ^[4|S4]^[5|S5]^[6|S6]
? How did Spotify create roughly 1.4 billion Wrapped Archive AI reports?
The 12 March 2026 report describes distilling a large model into a smaller production model, refined using DPO based on human preferences. User listening snapshots passed through Pub/Sub to pre-generate roughly 1.4 billion reports for around 350 million eligible users before the 2025 Wrapped Archive launch. The source does not disclose specific model names. ^[9|S9]
? Do smaller applications need to copy almost 3,000 Spotify services?
I recommend starting with your application needs. Inspect media delivery and HTTP Range support, evaluate queues for large AI jobs, then review memory limits and gradual rollout. Decide which endpoints receive priority when capacity becomes scarce. Spotify's service count describes its scale rather than a component target for your smaller project. ^[11|S11]^[12|S12]^[13|S13]
:::

## Sources and review date {#s14}

{.src-list}
- S1. Smoother Streaming with BBR: [engineering.atspotify.com](https://engineering.atspotify.com/2018/08/smoother-streaming-with-bbr/), 31 August 2018. Checked 11 December 2026. {#S1}
- S2. How Spotify Aligned CDN Services for a Lightning Fast Streaming Experience: [engineering.atspotify.com](https://engineering.atspotify.com/2020/2/how-spotify-aligned-cdn-services-for-a-lightning-fast-streaming-experience), 24 February 2020. Checked 11 December 2026. {#S2}
- S3. Congratulations to the recipients of the 2025 Spotify FOSS Fund: [engineering.atspotify.com](https://engineering.atspotify.com/2026/1/congratulations-to-the-recipients-of-the-2025-spotify-foss-fund), 22 January 2026. Checked 11 December 2026. {#S3}
- S4. Teaching Large Language Models to Speak Spotify: How Semantic IDs Enable Personalization: [research.atspotify.com](https://research.atspotify.com/2025/11/teaching-large-language-models-to-speak-spotify-how-semantic-ids-enable), 25 November 2025. Checked 11 December 2026. {#S4}
- S5. From Models to Products: LLMs for Recommendation at Spotify Scale: [research.atspotify.com](https://research.atspotify.com/2026/8/from-models-to-products-llms-for-recommendation-at-spotify-scale), 3 August 2026. Checked 11 December 2026. {#S5}
- S6. Advancing Generative Recommendation Inference: our collaboration with NVIDIA on TensorRT LLM: [engineering.atspotify.com](https://engineering.atspotify.com/2026/10/advancing-generative-recommendation-inference-our-collaboration-with-nvidia-on-tensorrt-llm), 16 October 2026. Checked 11 December 2026. {#S6}
- S7. Data Platform Explained Part I: [engineering.atspotify.com](https://engineering.atspotify.com/2024/4/data-platform-explained), 2 April 2024. Checked 11 December 2026. {#S7}
- S8. Data Platform Explained Part II: [engineering.atspotify.com](https://engineering.atspotify.com/2024/05/data-platform-explained-part-ii/), 28 May 2024. Checked 11 December 2026. {#S8}
- S9. Inside the Archive: The Tech Behind Your 2025 Wrapped Highlights: [engineering.atspotify.com](https://engineering.atspotify.com/2026/3/inside-the-archive-2025-wrapped), 12 March 2026. Checked 11 December 2026. {#S9}
- S10. Indexing the Data Lake for Online Point Queries: [engineering.atspotify.com](https://engineering.atspotify.com/2026/7/indexing-the-data-lake-for-online-point-queries), 27 July 2026. Checked 11 December 2026. {#S10}
- S11. AI Changed How Spotify Builds. What We Learned (and Fixed) About Quality at Higher Velocity: [engineering.atspotify.com](https://engineering.atspotify.com/2026/9/ai-changed-how-spotify-builds-what-we-learned-and-fixed-about-quality-at-higher-velocity), 16 September 2026. Checked 11 December 2026. {#S11}
- S12. Incident Report: Spotify Outage on April 16, 2025: [engineering.atspotify.com](https://engineering.atspotify.com/2025/5/incident-report-spotify-outage-on-april-16-2025), 9 May 2025. Checked 11 December 2026. {#S12}
- S13. September 29 Outage Incident Report: What we learnt: [engineering.atspotify.com](https://engineering.atspotify.com/2026/11/september-29-outage-incident-report-what-we-learnt), 27 November 2026. Checked 11 December 2026. {#S13}
- S14. Celebrating Five Years of Backstage: From Open Source Project to Enterprise Business: [engineering.atspotify.com](https://engineering.atspotify.com/2025/4/celebrating-five-years-of-backstage), 23 April 2025. Checked 11 December 2026. {#S14}
- S15. 1,500+ PRs Later: Spotify's Journey with Our Background Coding Agent (Honk, Part 1): [engineering.atspotify.com](https://engineering.atspotify.com/2025/11/spotifys-background-coding-agent-part-1), 6 November 2025. Checked 11 December 2026. {#S15}