---
title: Inside Netflix: Open Connect CDN, Zuul, and Chaos Monkey
lead: Learn how Netflix delivers video with Open Connect CDN, Zuul gateway, adaptive concurrency limits, and Chaos Monkey, backed by 3 layered SVG diagrams.
heroAlt: Morning light falls across a miniature living room with a play button on the TV and a cable linking the house to a nearby server. Image made with AI.
heroNote: Cover image made with AI. Diagrams redrawn by me.
ctaKicker: // Practice
ctaTitle: Try it on your project?
ctaText: Jump to the ready-to-use agent prompt for auditing a repository.
ctaBtn: Open section 6
ctaHref: #s10
---

You press Play. The film starts. Behind the screen, the small requests that arrange playback and the much larger flow of video take different paths. Netflix separates its cloud services from video delivery through Open Connect, a network working with more than a thousand ISPs. ^[1|S1]^[3|S3] (checked 11 December 2026)

That separation gives us a useful starting point without memorizing every Netflix service. Ask which component makes decisions, which moves data, and what happens when capacity runs out.

:::quick
## Quick summary

1. Control services use AWS; video delivery uses Open Connect. ^[1|S1]^[3|S3]^[10|S10]
2. OCAs hold part of the catalog near viewers and receive off-peak updates. ^[2|S2]^[5|S5]
3. Zuul filters and forwards requests through non-blocking event loops. ^[6|S6]
4. Adaptive concurrency limits use latency signals to adjust simultaneous work. ^[7|S7]
5. Chaos Monkey introduces failures; an Outage Checker can stop experiments during an incident. ^[8|S8]
:::

All numbered references were checked on 11 December 2026. Available publication dates appear in the source list.

### Pick a pattern for your problem {#s2}

| Your application problem | Pattern to consider |
|---|---|
| Media overloads the main server | Separate asset delivery through a CDN |
| API queues keep growing | Concurrency limits and timeouts |
| Multiple services have inconsistent entry rules | A gateway with shared filters |
| Recovery remains unclear | A bounded staging failure drill |

These are recommendations for smaller applications, not requirements to reproduce Netflix infrastructure.

A short glossary: the *control plane* makes decisions; the *data plane* moves data. *Peering* connects networks, while BGP exchanges routing information. *Load shedding* rejects excess work. *Chaos engineering* tests assumptions about resilience through planned disturbances.

## 1. The Big Picture: One "Play" Tap from AWS to Your Local ISP {#s3}

Netflix's peering documentation says `www.netflix.com` pages are served from AWS in the United States and Ireland. The route to that website does not automatically describe the route taken by video. Open Connect delivers video through appliances inside ISP networks and interconnections at Internet Exchange Points, or IXPs. ^[1|S1]^[3|S3]^[10|S10]

![A cream porcelain cloud on a pillar sends a blue glass tube to a small ISP building with an amber-lit server, then a short bright link to a tiny house whose window shows a glowing play screen, all on a cream podium.](netflix-n1.webp)

Think of two separate conversations. One arranges browsing and playback. The other carries video bytes. Open Connect's control plane returns suitable sources to the client, typically three or more reliable OCAs, giving the application several possible video sources. ^[4|S4]

:::dg id="isi1"
:::

Read the diagram from the viewer to the control services, then back to the choice of video server. The video delivery line need not follow the route of a web page request.

For your project, I recommend drawing authentication and asset downloads as separate flows. If large files still leave the same application process that handles login, evaluate moving asset delivery first.

## 2. Open Connect CDN: Free ISP Appliances and Off-Peak Push-Fill {#s4}

Open Connect Appliances, or OCAs, are specialized servers provided without an appliance charge to qualifying ISP partners. This is not a server shop for individual readers. Netflix documents continuous NOC monitoring, redundant components, and the use of appliance health and load when steering content requests. ^[2|S2]

![Small cream content cubes marked with amber play symbols ride a blue glass conveyor into a server inside a cream ISP building, under a blue glass lamp with a crescent moon for night-time filling, with a viewer's house close by.](netflix-n2.webp)

Two appliance types illustrate different needs. Storage Appliances offer operational throughput around 200 Gbps and raw storage up to 120 TB. Global Appliances offer around 80 Gbps and up to 60 TB. Both occupy 2U. These are appliance specifications, not speeds promised to every viewer watching a film. ^[2|S2]

Each OCA holds part of the catalog. Daily filling uses a 12-hour window, normally 2 AM to 2 PM local time, with documented scheduling adjustments. Storage fill limits are 1.2 Gbps and up to 6.5 TB per window; Global limits are 0.4 Gbps and up to 2.1 TB. Keep these replenishment figures separate from video-serving capacity. ^[5|S5]

### 2.1 How Netflix Picks the Closest Server (BGP + MED) and Fails Over {#s5}

"Closest" does not simply mean the shortest distance on a map. Open Connect ranks sources by the most specific route to the client, shortest AS path, lowest MED, then geographical proximity. Each later criterion resolves choices left tied by earlier criteria. ^[4|S4]

Netflix adds MED weights of +0 for embedded OCAs, +50 for direct peering or PNI, and +100 for public IX peering. Because MED follows two other criteria, these weights do not mean that an embedded appliance always wins. ^[4|S4]

:::dg id="isi2"
:::

In the documented two-site architecture, a Site 1 failure can move traffic to Site 2. If both sites fail, Netflix appliances at an IXP provide another path through peering. Those alternatives are part of the network design rather than a hope that the primary server will recover soon. ^[1|S1]

For a smaller project, identify the asset origin, refresh schedule, and fallback source. I recommend starting with the file type consuming the most bandwidth. Separating media delivery creates a clearer responsibility boundary than immediately copying an operator's hardware choices and network routing policies.

## 3. Zuul Edge Gateway and Adaptive Concurrency Limits (Load Shedding) {#s6}

Zuul is a layer 7 application gateway for routing, monitoring, resilience, and security. Zuul 4.0 documentation describes a Netty server with Inbound, Endpoint, and Outbound filters. An endpoint can answer directly or forward a request through `ProxyEndpoint`. ^[6|S6]

![A cream porcelain arch with a narrowed blue glass valve stands in front of a grid of cream service cubes, while a short orderly queue of white request balls waits on a glass track to pass through.](netflix-n3.webp)

Event loops allow network work to proceed without blocking while every operation completes. But a synchronous filter performing blocking work can still hold up the loop. The documentation requires such work to move into asynchronous filters on a separate thread pool; Zuul 4.0 uses `CompletableFuture`. ^[6|S6]

Zuul also maintains connection pools per host per event loop. Its `ZoneAwareLoadBalancer` considers zone health when choosing a destination. The gateway therefore manages connection use and service selection as well as forwarding requests to an address. ^[6|S6]

For your VPS, I recommend inspecting existing middleware before installing another gateway. Look for synchronous work, then check connection and read timeouts. The guide to [connecting a domain and HTTPS on a VPS](slug:connect-domain-and-https-on-vps) provides a starting point for arranging the application's public entrance.

### 3.1 Why Adaptive Concurrency Limits Beat Static RPS Caps {#s7}

RPS counts requests per second. Concurrency counts requests being processed at the same time. The `concurrency-limits` documentation uses Little's Law: average concurrent requests relate to average RPS multiplied by average latency. A slower service can retain more unfinished work even when the arrival rate stays unchanged. ^[7|S7]

Vegas estimates queued work with `L * (1 - minRTT / sampleRtt)`. It increases or decreases the limit according to queue thresholds. Gradient2 compares short-term and long-term latency averages to detect a growing queue. Both approaches use feedback rather than treating capacity as a fixed request rate forever. ^[7|S7]

An official partitioning example allocates 90% to `live` traffic and 10% to `batch`. Those percentages illustrate a policy, not a universal Netflix allocation. Rejection can use HTTP 429 in the servlet integration or `UNAVAILABLE` in gRPC. ^[7|S7]

:::dg id="isi3"
:::

I recommend separating work that a user is waiting for from exports or background analytics. Choose limits using measurements from your application. Design rejection responses, priorities, and timeouts together so callers can understand and respond to the decision to shed load.

## 4. Chaos Engineering and Chaos Monkey: Practicing Failures Safely {#s8}

Principles of Chaos Engineering sets out an experimental sequence: define a measurable normal state, hypothesize that it persists, introduce a real-world disturbance, and look for deviations. Throughput, error rate, and latency percentiles can express that *steady state*. ^[9|S9] (updated March 2019)

![A small glazed porcelain monkey tugs a blue cable from a cream server rack, while a blue glass bypass pipe keeps a small backup server running with its lights on.](netflix-n4.webp)

Chaos Monkey integrates with Spinnaker to terminate instances randomly. Its documentation controls frequency through the mean interval between terminations in working days, `mu`, and a minimum gap, `epsilon`. An Outage Checker provides an interface for disabling experiments during an active outage. That safeguard must be configured; the tool's name does not make an experiment safe. ^[8|S8]

For a smaller application, I recommend beginning in staging with a single bounded failure. Specify which service may stop, who watches, what measurements end the experiment, and how to restore the previous state. Do not randomly terminate the only server serving your customers.

Before the drill, use the [VPS monitoring guide](slug:monitor-vps-apps-and-security-updates) to arrange observation. Pair it with [backups and restore drills](slug:backup-vps-app-and-test-restore). Select an experiment after its recovery path is clear, rather than discovering the recovery plan while the application is unavailable.

## 5. Small Code Example: Vegas Adaptive Concurrency + 90/10 Load Shedding {#s9}

The JavaScript example below simplifies the Vegas formula and traffic partitioning from Netflix's concurrency-limits documentation ^[7|S7]. It is not the Netflix library implementation: it uses hard per-group caps, does not lend unused capacity, and its 20% drop reduction is an example-specific choice.

```
// Inspired by Vegas and Percentage Enforcement in Netflix/concurrency-limits
export class VegasPartitionLimiter {
  constructor({ initialLimit = 20, minLimit = 4, maxLimit = 200, alpha = 3, beta = 6, liveRatio = 0.9 } = {}) {
    this.limit = initialLimit;
    this.minLimit = minLimit;
    this.maxLimit = maxLimit;
    this.alpha = alpha;
    this.beta = beta;
    this.liveRatio = liveRatio;
    this.minRttMs = Infinity;
    this.inflight = { live: 0, batch: 0 };
  }

  tryAcquire(group) {
    const total = this.inflight.live + this.inflight.batch;
    const liveCap = Math.max(1, Math.round(this.limit * this.liveRatio));
    const cap = group === "live" ? liveCap : Math.max(1, this.limit - liveCap);
    if (total >= this.limit || this.inflight[group] >= cap) return false; // Return HTTP 429
    this.inflight[group]++;
    return true;
  }

  release(group, sampleRttMs, dropped = false) {
    this.inflight[group] = Math.max(0, this.inflight[group] - 1);
    if (dropped) {
      this.limit = Math.max(this.minLimit, Math.floor(this.limit * 0.8));
      return;
    }
    this.minRttMs = Math.min(this.minRttMs, sampleRttMs);
    const estQueue = this.limit * (1 - this.minRttMs / sampleRttMs);
    if (estQueue < this.alpha) this.limit = Math.min(this.maxLimit, this.limit + 1);
    else if (estQueue > this.beta) this.limit = Math.max(this.minLimit, this.limit - 1);
  }
}
```

In an HTTP handler, call `tryAcquire` before starting work. Return 429 when rejected; when accepted, call `release` exactly once after completion with a positive latency in milliseconds. Validate the group as `live` or `batch`. Exceptions and cancellation must release their slots too. Adapt those integration details before using the class.

## 6. What Small VPS Builders Can Use Today (and What to Skip) {#s10}

My suggested sequence is to map asset delivery, audit the gateway and timeouts, choose workload priorities, then design failover. Adding every component simultaneously would make it harder to judge which change actually helped your application.

### Apply it with your AI agent {#s11}

Use an agent in your own application's repository. Copy the ready-to-use message, then complete the context below it. Start with a read-only audit and do not provide secrets.

**Ready to use**

```
Audit my application repository using Netflix resilience patterns.
Start read-only. Do not print or store secrets.
1. Map large media still served by the main application server.
   Suggest CDN/object storage separation where relevant.
2. Inspect gateway/proxy middleware and synchronous blocking work.
   Check existing connection timeouts and read timeouts.
3. Audit concurrency limits and live versus batch priorities.
   Evaluate fast HTTP 429 rejection for this application's needs.
4. Design a failover drill in staging, not production.
   Define steady state, recovery, and automatic stopping conditions.
Show file locations and evidence before proposing changes.
Do not change configuration or stop services without approval.
Work in stages, then wait for me to write "continue".
If context is missing, stop and ask. Do not promise outcomes.
```

**Fill in yourself**

```
Application stack and reverse proxy: [enter your project's stack]
User-facing live endpoints: [enter your project's endpoints]
Batch or telemetry endpoints: [enter your project's endpoints]
Steady-state metrics: [enter your p95, error rate, and throughput]
```

The useful output is a map of your application, relevant file locations, one priority change, and a staging plan with stopping conditions. If the agent cannot find the evidence, ask it for follow-up questions rather than accepting a guess as a diagnosis.

## 7. Frequently Asked Questions (FAQ) {#s12}

:::faq
? How does Netflix split responsibilities between AWS and Open Connect when you press Play?
Netflix separates cloud services from video delivery. Website pages are served from AWS, while the Open Connect control plane returns suitable video sources to the application. Video bytes then come from Open Connect Appliances in ISP networks or interconnection locations. A route to the website does not necessarily describe the streaming route. ^[1|S1]^[3|S3]^[4|S4]^[10|S10]
? What are Open Connect Appliances and how do they stay updated inside ISPs?
Open Connect Appliances are specialized servers provided without an appliance charge to qualifying ISP partners. They hold part of the catalog and receive daily updates during an off-peak window, normally 2 AM to 2 PM local time. Open Connect architectures also provide alternative sources when an appliance location becomes unavailable. ^[1|S1]^[2|S2]^[4|S4]^[5|S5]
? Why use adaptive concurrency limits instead of static RPS limits for load shedding?
RPS limits count arriving requests, while concurrency counts work still in progress. When latency rises, concurrent work can grow without increasing RPS. The concurrency-limits library uses Little's Law and algorithms including Vegas and Gradient2 to adjust limits from latency signals. Integration examples reject excess work with HTTP 429 or gRPC UNAVAILABLE. ^[7|S7]
? Should small applications on a single VPS run Chaos Monkey in production right away?
I recommend starting without random production terminations. Map asset delivery, inspect timeouts and workload limits, and prepare monitoring and recovery. A bounded staging failure drill is a more suitable first step. Define normal measurements, the scope of the disturbance, and stopping conditions before choosing the tool that will run the experiment. ^[9|S9]
:::

## Sources and review date {#s13}

{.src-list}
- S1. Welcome to Open Connect (Overview, Engagement, Sample Architectures): [openconnect.netflix.com](https://openconnect.netflix.com/en/). Copyright 2026; Checked 11 December 2026. {#S1}
- S2. Open Connect Appliances (Overview & Hardware Specifications): [openconnect.netflix.com](https://openconnect.netflix.com/en/appliances/). Copyright 2026; Checked 11 December 2026. {#S2}
- S3. Peering With Open Connect (Guidelines, AS2906, Locations): [openconnect.netflix.com](https://openconnect.netflix.com/en/peering/). Copyright 2026; Checked 11 December 2026. {#S3}
- S4. Network Configuration: Routing and Content Steering via BGP: [openconnect.zendesk.com](https://openconnect.zendesk.com/hc/en-us/articles/360035533071). Copyright 2026; Checked 11 December 2026. {#S4}
- S5. Fill Patterns (Push-Fill Windows & Bandwidth/Traffic Limits): [openconnect.zendesk.com](https://openconnect.zendesk.com/hc/en-us/articles/360035618071-Fill-patterns). Copyright 2026; Checked 11 December 2026. {#S5}
- S6. Netflix Zuul (README & Official Wiki: How It Works 4.0, Core Features, How We Use Zuul At Netflix): [github.com](https://github.com/Netflix/zuul), [github.com](https://github.com/Netflix/zuul/wiki/How-It-Works-4.0), [github.com](https://github.com/Netflix/zuul/wiki/Core-Features), [github.com](https://github.com/Netflix/zuul/wiki/How-We-Use-Zuul-At-Netflix). Checked 11 December 2026. {#S6}
- S7. Netflix Concurrency Limits (README: Little's Law, Vegas, Gradient2, Percentage Partitioning): [github.com](https://github.com/Netflix/concurrency-limits). Checked 11 December 2026. {#S7}
- S8. Netflix Chaos Monkey (README, Termination behavior, Outage checker): [github.com](https://github.com/Netflix/chaosmonkey), [netflix.github.io](https://netflix.github.io/chaosmonkey/Termination-behavior/), [netflix.github.io](https://netflix.github.io/chaosmonkey/Outage-checker/). Checked 11 December 2026. {#S8}
- S9. Principles of Chaos Engineering: [principlesofchaos.org](https://principlesofchaos.org/). Updated March 2019; Checked 11 December 2026. {#S9}
- S10. Netflix Case Study (Netflix innovation with AWS): [aws.amazon.com](https://aws.amazon.com/solutions/case-studies/netflix-case-study/). Checked 11 December 2026. {#S10}