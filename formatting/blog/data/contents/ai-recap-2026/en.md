---
title: AI Recap 2026: Models, Agents, Rules, and 2027 Roadmap
lead: Verified 2026 AI recap from January to December: frontier models, AI agents, MCP and OWASP standards, EU AI Act, Indonesia PP 33/2026, and 2027 prep.
heroAlt: Four panels representing models, agents, protocols, and security surround a 2026 calendar, with an arrow pointing to the 2027 calendar.
ctaKicker: // Closing
ctaTitle: Ready for 2027?
ctaText: Jump to the eight deadlines and six readiness steps.
ctaBtn: Open the 2027 section
ctaHref: #s17
---

:::quick
## Quick summary

1. Work models kept changing throughout 2026, from GPT-5.3-Codex and Claude Opus 4.6 in February to GPT-6.2 Astra and Sol in November.
2. Agents moved closer to everyday work. MCP Apps arrived in January, Dots was announced in September and expanded globally on 2 December, and Duet lifted its waitlist on 10 December.
3. MCP reached its final `2026-07-28` specification. OWASP and NIST added guidance for managing risks when AI receives access to tools and data.
4. Regulatory dates require careful status labels. Indonesia's two AI presidential-regulation drafts still awaited confirmed enactment; PP 33/2026 here relies on a secondary legal source.
5. Preparation for 2027 already has dates: January API retirements, NIST draft comments, MCP releases, and EU AI Act milestones. ^[R1]^[R2]^[R3]^[R4]^[R5]
:::

In 2026, choosing AI involved more than assessing answer quality. You also needed to inspect an agent's tools, the data it could read, and what would happen when a model changed or an API was retired. Product releases and operating decisions increasingly belonged in the same conversation.

The chronology below separates announcement dates from restored access and the start of legal provisions. The final section turns the 2027 calendar into recommendations for beginners, small teams, and developers.

Model names, prices, and quotas change quickly. Any API prices mentioned are the rates in dated announcements, not guaranteed prices when you purchase a service.

## Q1: MCP interfaces and longer context {#s2}

### January: tools gain an interface {#s3}

On 26 January 2026, MCP Apps became the first official Model Context Protocol extension. It lets an MCP server display an interactive visual interface inside an AI application, giving tool interactions a form users can work with directly. ^[R6]

On 29 to 30 January, the project previously known as Clawdbot/Moltbot adopted the OpenClaw name. Its official announcement placed the local AI gateway under the MIT license. It provides an early reference point for the year's self-hosted agent developments. ^[R7]

For a reader starting with chat applications, these events suggest different places to work: a tool interface inside an application or a gateway you manage. My recommendation is to understand the task and access it requires before deciding to operate a server yourself.

### February: coding, computer use, and context {#s4}

Two launches shared 5 February. OpenAI released GPT-5.3-Codex for agentic coding, while Anthropic launched Claude Opus 4.6 with a 1-million-token context window in beta, 128K-token output, and context compaction. Keep the context window's beta status when comparing launch capabilities. ^[R8]

Claude Sonnet 4.6 followed on 17 February with improved computer use. Its announced API rates remained $3 for input and $15 for output per million tokens. Google DeepMind then released Gemini 3.1 Pro on 19 February. ^[R9]

### March: built-in computer use {#s5}

OpenAI introduced GPT-5.4 on 5 March, covering Thinking and Pro, with a 1-million-token context window and built-in computer use. On 11 March, the MCP team published *Understanding MCP Extensions*, explaining the protocol's modular approach. ^[R10]

Models and protocols address different decisions. Model capabilities help determine steps; a protocol provides connections to tools. When evaluating an application, I recommend assessing task quality separately from action permissions. A good answer does not determine whether the agent should send or modify data.

## Q2: more model choices, unfinished policy decisions {#s6}

### April: Gemma 4 and Muse Spark {#s7}

Google released Gemma 4 on 2 April as an open-model family for reasoning and local agent workflows. Meta Superintelligence Labs introduced Muse Spark on 8 April with multimodal reasoning, tool use, visual chain of thought, and multi-agent orchestration. ^[R11]

The next wave included Claude Opus 4.7 on 16 April, GPT-5.5 on 23 to 24 April, and DeepSeek API/model-platform updates on 24 April. These are provider announcement dates; they do not establish that every user received access simultaneously. ^[R12]

### May: two Indonesian drafts and an MCP release candidate {#s8}

A JDIH Komdigi announcement published on 6 May said cross-ministry discussions had concluded on 5 May for the draft presidential regulations on AI Ethics and the National AI Roadmap 2026-2029. Both were prepared for submission to the President. ^[R2]

As of 11 December, their final enactment dates remained unverified. Completion of ministerial discussion must therefore be distinguished from an enacted presidential regulation. For a team writing an AI policy, that status determines which documents describe policy direction and which provisions are already in force.

Google released Gemini 3.5 Flash on 19 May. The MCP `2026-07-28` Release Candidate appeared on 21 May, followed by Claude Opus 4.8 on 28 May. The May release candidate and July final specification represent separate stages. ^[R13]

### June: release, restrictions, and restored access {#s9}

Claude Fable 5 and Mythos 5 launched on 9 June. US export controls prompted an access suspension on 12 June. Anthropic announced recovery measures on 30 June; the 1 July update confirmed full access had returned. This sequence avoids treating the recovery announcement as the date restoration was completed. ^[R14]

Claude Sonnet 5 was also released on 30 June with API prices of $2 for input and $10 for output per million tokens. Price comparisons should preserve input/output units and dates. One model's rate does not establish an application's total operating cost. ^[R15]

OpenAI issued a retirement notice for six API model families on 11 June, with an 11 December cutoff: `gpt-5`, `gpt-5-mini`, `gpt-5-nano`, `gpt-5-pro`, `o3`, and `o3-pro`. The notice connected a midyear platform decision to migration work due at year-end. ^[R1]

![A two-quarter timeline shows tools, documents, a local model chip, and an access gate, ending at an open padlock.](2026-12-11-ai-recap-2026-isi-1-v1.webp)

## Q3: final specifications and regulatory calendars {#s10}

### July: Indonesia's PDP rules, AI Omnibus, and final MCP {#s11}

A secondary legal database records Government Regulation PP 33/2026 as adopted and promulgated on 16 July to implement Indonesia's Personal Data Protection Law 27/2022. Its metadata lists 12 chapters, 225 articles, LN 2026 No. 88, TLN 7190, and an effective date of 16 January 2027. Coverage includes processing grounds, controllers/processors, transfers, DPIA, and supervision. ^[R3]

Source note: the government-portal PDF for PP 33/2026 remained unverified on 11 December. These dates and subjects come from Meridian Hukum, which cites JDIH Setneg; the official copy needs another check before publication. This is the chronology's explicit secondary-source exception.

Claude Opus 5 was released on 24 July. On 27 July, the European Commission announced the entry into force of the AI Omnibus, Regulation (EU) 2026/1744. The adjusted calendar includes Annex III on 2 December 2027 and Annex I on 2 August 2028. These categories have different dates. ^[R16]^[R4]

MCP `2026-07-28` became final on 28 July, introducing a stateless protocol core, header-based routing, and formal extensions. That specification number gives builders a reference for matching an implementation to its documentation. ^[R17]

### August: transparency and security references {#s12}

Article 50 transparency rules started to apply on 2 August 2026, alongside the start of national and EU-level enforcement for GPAI models, prohibited practices, transparency, and AI literacy. Prohibitions and AI literacy already applied from 2 February 2025; GPAI obligations applied from 2 August 2025. OWASP published *Top 10 for LLM Applications 2026* on 3 August. MCP followed with its post-release roadmap on 22 August. ^[R4]^[R18]

Moving high-risk-system dates does not mean every transparency obligation also waits until 2027. Match each date to the system category and obligation. Product teams have reason to maintain separate records for model launches, data use, and synthetic-content requirements.

### September: new generations and cloud agents {#s13}

GPT-6 Astra was introduced in early September, followed by GPT-6 Sol and Luna on 22 September. Anthropic unified Cowork and chat on 16 September, then released Claude Opus 5.5 on 22 September and Sonnet 5.5 on 28 September. ^[R19]

OpenAI DevDay on 29 September included more than 20 announcements, among them Dots, GPT-6.1 Sol, Codex in the Cloud, Codex Security Cloud, Agents API with Computer Use, and MCP Events support. Google announced Gemini 4 Argon on 30 September. ^[R20]

Dots at DevDay was a product announcement. Its global expansion was recorded on 2 December. Keeping those stages separate helps you trace when a capability was introduced and when access widened.

## Q4: agent guardrails, year-end releases, and PQC {#s14}

### October and November {#s15}

Claude Haiku 5.5 was released on 7 October. That month, OWASP also published *Top 10 for Agentic Applications 2026*, using codes `ASI01` through `ASI10`. Distinguish this agentic list from the LLM application risk list published in August. ^[R21]

On 9 November, NIST published Initial Public Draft SP `2400-102e2026 ipd` on adversarial machine learning attack and mitigation taxonomy, including agentic systems, with comments scheduled through 18 December. Claude Fable 5.2 and Mythos 5.2 were also announced on 9 November. OWASP's *Securing Agentic Applications V2* followed on 10 November, alongside the general availability (GA) of Gemini 4 Carbon; Gemini 4 Hydrogen arrived on 12 November. ^[R22]

MCP established a 6-month release cycle on 11 November. GPT-6.2 Astra and Sol were announced on 17 November. MCP's anniversary update on 24 November reported more than 5 billion SDK downloads and more than 2,500 contributors. SDK downloads do not measure active users. ^[R23]^[R24]

### December through the source-check date {#s16}

The European Commission published Article 50 transparency guidelines on 1 December. Its official calendar records a 2 December milestone for new prohibitions involving non-consensual sexual deepfakes and CSAM, plus the end of the Article 50(2) transition for systems already marketed before 2 August. ^[R25]^[R4]

On 2 December, OpenAI expanded Dots globally across Plus, Pro, Business Standard, Business Premium, and Enterprise, including the EEA, UK, and Switzerland. Its announcement said Dots was enabled by default for Enterprise. ^[R26]

Three PQC dates need separate entries: the NSA issued accelerated-transition guidance on 2 December; NIST released its statement on 3 December; Anthropic and OpenAI published a joint statement on 5 December. The latter said mathematical weaknesses in some legacy internet cryptography did not affect NIST PQC standards. Both labs targeted accelerated internal migration for H1 2027. ^[R27]

Meta updated its Muse expansion announcement on 7 December. Muse Ember 1.1 appeared on the developer blog on 7 December and the research blog on 8 December. NIST finalized Privacy Framework 1.1 on 8 December and published the SI RMF 2.0 draft on 9 December. Google Cloud announced Nano Banana 3 that same day. ^[R28]^[R29]^[R5]

Claude Duet lifted its waitlist in more than 150 countries on 10 December, excluding the EEA, UK, and Switzerland, for Pro, Max, Ultra, and Team. On 11 December, the GPT-5/o3 API cutoff announced in June arrived. Application access and API retirement are separate changes, both affecting tool choices. ^[R30]^[R1]

![An agent access lane and a security lane with three PQC markers lead toward a calendar for the first half of 2027.](2026-12-11-ai-recap-2026-isi-2-v1.webp)

## Ready for 2027 {#s17}

### A. Eight deadlines and roadmap entries {#s18}

1. **6 January 2027:** `tts-1`, `tts-1-hd`, and `gpt-4o-mini-tts` APIs are scheduled to retire. The recommended replacement is `gpt-realtime-2.1-mini`. ^[R1]
2. **14 January 2027:** GPT-4o, GPT-4o mini, GPT-4.1, and GPT-4.1 mini APIs are scheduled to retire; the source recommends `gpt-6-luna`. ^[R1]
3. **16 January 2027:** PP 33/2026's effective date according to the secondary source. The government PDF remained unverified on 11 December. ^[R3]
4. **8 February 2027:** public comments close for NIST SI RMF 2.0, published on 9 December 2026. ^[R5]
5. **30 March and 28 September 2027:** targeted MCP specification releases under its 6-month cycle. ^[R23]
6. **H1 2027:** Anthropic and OpenAI's accelerated internal PQC migration target, not a universal migration deadline for every organization. ^[R27]
7. **2 August 2027:** each EU member state is targeted to operate at least one AI regulatory sandbox. ^[R4]
8. **2 December 2027:** the new Annex III high-risk-system date, followed by Annex I on 2 August 2028. ^[R4]

### B. Forecasts and unresolved dates {#s19}

Editorial forecast: cloud and self-hosted agents may see wider use among freelancers and small teams in 2027. This is an adoption projection, not an observed user count.

Forecast and opinion: builders may increasingly combine large planning models with smaller models for repeated execution. Savings need evaluation on actual tasks. Final enactment dates for Indonesia's two AI presidential-regulation drafts and the establishment of its PDP body remained unconfirmed on 11 December 2026. ^[R2]

### C. Six readiness steps {#s20}

These editorial recommendations can be selected by experience level.

1. **Skills:** beginners practice fact-checking; teams distinguish fixed automation from agents; developers study MCP and evaluate task outcomes.
2. **Security:** beginners protect identity documents, passwords, and confidential files; teams require approval before sending or transactions; developers review OWASP Agentic controls, isolation, and cryptographic inventories.
3. **Costs:** start with a free plan where sufficient; teams review paid seats against usage; developers add spending caps, caching, and smaller-model routing.
4. **Regulation:** understand data rights; teams map flows and processor contracts while checking the official PP source; cross-border developers review Article 50 and Annex III dates.
5. **Tools:** beginners choose one assistant; teams experiment in separate accounts; developers compare Cloud API, gateway, or desktop BYO CLI architectures. Check commercial-use rights before deploying projects with source-available licenses in production.
6. **Resilience:** retain human judgment; developers prepare fallbacks and model-agnostic designs so API retirement does not automatically halt a service.

### D. Further reading and one practical choice {#s21}

Start with [Secure Your First VPS Before Using It for Production](https://punokawan.github.io/febriwidyo/blog/secure-your-first-vps/en/), [Store Secrets and API Keys Safely on a VPS](https://punokawan.github.io/febriwidyo/blog/store-secrets-and-api-keys-safely-vps/en/), [Run Your First AI Bot Safely on a VPS](https://punokawan.github.io/febriwidyo/blog/run-your-first-ai-bot-safely-on-vps/en/), or [Limit AI Agent Permissions and Check Its Security](https://punokawan.github.io/febriwidyo/blog/limit-ai-agent-permissions-and-check-security/en/).

Further reading in preparation: Secure a New VPS in 10 Minutes (SSH Key, Firewall, Updates) (coming soon); Safe API Key Habits: Store, Limit, Rotate If Leaked (coming soon); Save Tokens: Trim Your Context Before Sending (coming soon); Set API Spending Caps and Usage Alerts (coming soon); Avoid API Lock-in: Plan a Backup Provider (coming soon); System Design Basics for AI Beginners and Builders (coming soon); Resilient AI Design: Timeouts, Retries, and Fallbacks (coming soon); Observability and Evaluation for AI Agents (coming soon); AI for Beginners: 6 Levels of Using AI (coming soon); Your First AI Assistant: Free or Paid? (coming soon); Automation Without Coding: Start with One Task (coming soon).

Choose one step that fits your needs: secure one account or API key, review personal data entering AI tools, and bookmark this hub to follow 2027. For planning around the 16 January effective date of PP 33/2026, use the secondary-source note above while checking the government copy.

![Eight groups of 2027 milestones, including one with two markers and another shown as a range, sit beside a six-step readiness path.](2026-12-11-ai-recap-2026-isi-3-v1.webp)

## Frequently asked questions {#s22}

:::faq
? What does the AI Recap 2026 edition cover?
AI Recap 2026 summarizes the highest-impact milestones from January through December 2026 primarily from official sources, covering frontier models, cloud and self-hosted AI agents, MCP, OWASP, and NIST standards, plus EU AI Act and Indonesian PP 33/2026 compliance milestones alongside a practical readiness plan for 2027.
? How are release dates, API prices, and legal deadlines verified here?
Release dates and API prices use provider announcements; standards and regulatory milestones use official bodies, with an 11 December 2026 check date. PP 33/2026 is the exception: its details here rely on a secondary legal database because the government JDIH PDF remained unverified on the source-check date.
? What are the three most urgent steps to prepare for 2027?
Three practical priorities for early 2027 are auditing personal data flows ahead of Indonesia PP 33/2026 on 16 January 2027, migrating workloads off retiring OpenAI API models in December 2026 and January 2027, and adopting OWASP least-privilege guardrails plus post-quantum cryptography plans for critical systems.
:::

## Sources and check date {#s23}

{.src-list}
- R1. OpenAI API deprecations. Source dates or schedule: 2026-06-11; 2026-12-11; 2027-01-06; 2027-01-14. Checked 11 December 2026. [Source 1](https://developers.openai.com/api/docs/deprecations). {#R1}
- R2. Komdigi: Draft Presidential Regulations on AI Ethics and National AI Roadmap (RPerpres Etika KA dan Peta Jalan KA). Source dates or schedule: 2026-05-06. Checked 11 December 2026. [Source 1](https://jdih.komdigi.go.id/berita/view/116). {#R2}
- R3. PP 33/2026, Meridian Hukum (secondary source). Source dates or schedule: 2026-07-16. Checked 11 December 2026. [Source 1](https://meridianhukum.com/peraturan/pp-no-33-tahun-2026). {#R3}
- R4. EU AI Omnibus; AI Act implementation timeline. Source dates or schedule: 2026-07-27; calendar checked 2026-12-11. Checked 11 December 2026. [Source 1](https://digital-strategy.ec.europa.eu/en/news/ai-omnibus-enters-force); [Source 2](https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act); [Source 3](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=OJ:L_202601744). {#R4}
- R5. NIST SI RMF 2.0 draft. Source dates or schedule: 2026-12-09. Checked 11 December 2026. [Source 1](https://www.nist.gov/itl/ai-risk-management-framework). {#R5}
- R6. MCP Apps. Source dates or schedule: 2026-01-26. Checked 11 December 2026. [Source 1](https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/). {#R6}
- R7. Introducing OpenClaw. Source dates or schedule: 2026-01-29 to 2026-01-30. Checked 11 December 2026. [Source 1](https://openclaw.ai/blog/introducing-openclaw). {#R7}
- R8. GPT-5.3-Codex; Claude Opus 4.6. Source dates or schedule: 2026-02-05. Checked 11 December 2026. [Source 1](https://openai.com/index/introducing-gpt-5-3-codex/); [Source 2](https://www.anthropic.com/news/claude-opus-4-6). {#R8}
- R9. Claude Sonnet 4.6; Gemini 3.1 Pro. Source dates or schedule: 2026-02-17; 2026-02-19. Checked 11 December 2026. [Source 1](https://www.anthropic.com/news/claude-sonnet-4-6); [Source 2](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-1-pro/). {#R9}
- R10. GPT-5.4; Understanding MCP Extensions. Source dates or schedule: 2026-03-05; 2026-03-11. Checked 11 December 2026. [Source 1](https://openai.com/index/introducing-gpt-5-4/); [Source 2](https://blog.modelcontextprotocol.io/posts/2026-03-11-understanding-mcp-extensions/). {#R10}
- R11. Gemma 4; Muse Spark. Source dates or schedule: 2026-04-02; 2026-04-08. Checked 11 December 2026. [Source 1](https://blog.google/innovation-and-ai/technology/developers-tools/gemma-4/); [Source 2](https://ai.meta.com/blog/introducing-muse-spark-msl/). {#R11}
- R12. Claude Opus 4.7; GPT-5.5; DeepSeek API update. Source dates or schedule: 2026-04-16; 2026-04-23 to 2026-04-24; 2026-04-24. Checked 11 December 2026. [Source 1](https://www.anthropic.com/news/claude-opus-4-7); [Source 2](https://openai.com/index/introducing-gpt-5-5/); [Source 3](https://api-docs.deepseek.com/news/news260424). {#R12}
- R13. Gemini 3.5 Flash; MCP Release Candidate; Claude Opus 4.8. Source dates or schedule: 2026-05-19; 2026-05-21; 2026-05-28. Checked 11 December 2026. [Source 1](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-5/); [Source 2](https://blog.modelcontextprotocol.io/posts/2026-07-28-release-candidate/); [Source 3](https://www.anthropic.com/news/claude-opus-4-8). {#R13}
- R14. Claude Fable 5 / Mythos 5; Redeploying Fable 5. Source dates or schedule: 2026-06-09; 2026-06-30, updated 2026-07-01. Checked 11 December 2026. [Source 1](https://www.anthropic.com/news/claude-fable-5-mythos-5); [Source 2](https://www.anthropic.com/news/redeploying-fable-5). {#R14}
- R15. Claude Sonnet 5. Source dates or schedule: 2026-06-30. Checked 11 December 2026. [Source 1](https://www.anthropic.com/news/claude-sonnet-5). {#R15}
- R16. Claude Opus 5. Source dates or schedule: 2026-07-24. Checked 11 December 2026. [Source 1](https://www.anthropic.com/news/claude-opus-5). {#R16}
- R17. MCP final specification. Source dates or schedule: 2026-07-28. Checked 11 December 2026. [Source 1](https://blog.modelcontextprotocol.io/posts/2026-07-28/). {#R17}
- R18. OWASP LLM Top 10; MCP roadmap. Source dates or schedule: 2026-08-03; 2026-08-22. Checked 11 December 2026. [Source 1](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/); [Source 2](https://blog.modelcontextprotocol.io/posts/mcp-roadmap/). {#R18}
- R19. GPT-6; Claude unified experience and 5.5 models. Source dates or schedule: 2026-09 (Astra); 2026-09-22; 2026-09-16; 2026-09-22; 2026-09-28. Checked 11 December 2026. [Source 1](https://openai.com/index/gpt-6-astra/); [Source 2](https://openai.com/index/introducing-gpt-6-sol-and-luna/); [Source 3](https://claude.com/resources/articles/cowork-is-now-claude); [Source 4](https://www.anthropic.com/news/claude-opus-5-5); [Source 5](https://www.anthropic.com/news/claude-sonnet-5-5). {#R19}
- R20. OpenAI DevDay; Gemini 4 Argon. Source dates or schedule: 2026-09-29; 2026-09-30. Checked 11 December 2026. [Source 1](https://openai.com/index/devday-2026-recap/); [Source 2](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-argon/). {#R20}
- R21. Claude Haiku 5.5; OWASP Agentic Top 10. Source dates or schedule: 2026-10-07; 2026-10. Checked 11 December 2026. [Source 1](https://www.anthropic.com/news/claude-haiku-5-5); [Source 2](https://genai.owasp.org/top-10-for-agentic-applications-2026/). {#R21}
- R22. NIST AML draft; Claude 5.2; OWASP V2; Gemini 4. Source dates or schedule: 2026-11-09; 2026-11-09; 2026-11-10; 2026-11-10; 2026-11-12. Checked 11 December 2026. [Source 1](https://csrc.nist.gov/pubs/sp/2400-102/e2026/ipd); [Source 2](https://www.anthropic.com/claude-fable-and-mythos-5-2); [Source 3](https://genai.owasp.org/resource/securing-agentic-applications-v2/); [Source 4](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-carbon-now-available/); [Source 5](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-hydrogen/). {#R22}
- R23. MCP release cycle; Two Years of MCP. Source dates or schedule: 2026-11-11; 2026-11-24. Checked 11 December 2026. [Source 1](https://blog.modelcontextprotocol.io/posts/mcp-release-cycle/); [Source 2](https://blog.modelcontextprotocol.io/posts/mcp-turns-two/). {#R23}
- R24. GPT-6.2 Astra and Sol. Source dates or schedule: 2026-11-17. Checked 11 December 2026. [Source 1](https://openai.com/index/introducing-gpt-6-2-astra-sol/). {#R24}
- R25. EU Article 50 transparency guidelines. Source dates or schedule: 2026-12-01. Checked 11 December 2026. [Source 1](https://digital-strategy.ec.europa.eu/en/policies/guidelines-ai-transparency-obligations). {#R25}
- R26. Dots global expansion. Source dates or schedule: 2026-12-02. Checked 11 December 2026. [Source 1](https://openai.com/index/bringing-dots-to-more-people-in-chatgpt/). {#R26}
- R27. NSA; NIST; Anthropic and OpenAI PQC statements. Source dates or schedule: 2026-12-02; 2026-12-03; 2026-12-05. Checked 11 December 2026. [Source 1](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/); [Source 2](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security); [Source 3](https://www.anthropic.com/news/joint-statement-cryptography); [Source 4](https://openai.com/index/joint-statement-recent-advances-cryptography/). {#R27}
- R28. Muse expansion; Muse Ember 1.1. Source dates or schedule: 2026-11-23, updated 2026-12-07; 2026-12-07; 2026-12-08. Checked 11 December 2026. [Source 1](https://about.fb.com/news/2026/11/muse-is-rolling-out-to-more-people-around-the-world-muse-does-the-work-you-stay-in-control/); [Source 2](https://dev.meta.ai/resources/blog/build-with-muse-ember-1-1); [Source 3](https://research.meta.ai/blog/muse-ember-1-1). {#R28}
- R29. NIST Privacy Framework 1.1; Nano Banana 3. Source dates or schedule: 2026-12-08; 2026-12-09. Checked 11 December 2026. [Source 1](https://www.nist.gov/privacy-framework); [Source 2](https://cloud.google.com/blog/products/ai-machine-learning/announcing-nano-banana-3). {#R29}
- R30. Claude Duet waitlist lifted. Source dates or schedule: 2026-12-10. Checked 11 December 2026. [Source 1](https://claude.com/resources/articles/claude-duet-waitlist-lifted). {#R30}
