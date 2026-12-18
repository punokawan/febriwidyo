---
title: VPS Picks for AI Builders
lead: VPS picks for AI builders (checked Dec 2026): compare DigitalOcean, Vultr, and Hetzner Singapore plans, bandwidth, and costs after the 2026 price shifts.
heroAlt: Porcelain illustration of a server rack, four memory cards growing in size, a glass map pin, and a price coin.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and the FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Next: F5
nextText: With the server ready, continue to F5: Free API Tiers: What You Can and Cannot Do.
nextBtn: Read F5
nextHref: slug:free-api-tiers-what-you-can-and-cannot-do
---

:::quick
## Quick summary

1. AI builders who call cloud APIs rarely need a GPU. A CPU VPS with 1 to 4 GB of RAM is enough for bots, webhooks, cron jobs, and SQLite.
2. For users in Indonesia and Southeast Asia, Singapore is the closest location. After Hetzner's 2026 price rises, DigitalOcean and Vultr often make more sense there.
3. Powering off a server does not stop billing. Destroy instances you no longer use.
:::

This guide helps you pick a lightweight Linux VPS provider without a GPU. Minimum specs for a Telegram bot are in [F6](slug:small-vps-for-telegram-bot-minimum-specs), and first-day server hardening is in the [new VPS security guide](slug:secure-new-vps-10-minutes-ssh-firewall-updates). Prices were checked on 17 Dec 2026 and change very quickly, including tax, the EUR to USD rate, and bandwidth quotas. Check the official pages before you press Create.

## Why AI builders rarely need a GPU VPS at the start {#s1}

Most builder apps (Telegram bots, webhooks, scheduled agents, small RAG with SQLite FTS5) run inference on cloud APIs, not on your server's CPU. The heavy work happens on the model provider's servers. So 1 to 2 vCPUs and 1 to 4 GB of RAM are enough.

Estimate: for a beginner in Indonesia running 1 to 3 API bots plus SQLite, a 2 GB RAM plan ($10 to $12 per month in Singapore) leaves comfortable room for Ubuntu 24.04, Caddy for HTTPS, and memory spikes during package updates.

## Big 2026 VPS price changes in Singapore {#s2}

The figures below are list prices as of 17 Dec 2026 and exclude tax.

### DigitalOcean SGP1

| Plan | Price per month | Transfer |
|---|---|---|
| 1 vCPU, 512 MiB RAM, 10 GiB SSD | $4 | 500 GiB |
| 1 vCPU, 1 GiB RAM, 25 GiB SSD | $6 | 1 TB |
| 1 vCPU, 2 GiB RAM, 50 GiB SSD | $12 | 2 TB |
| 2 vCPU, 4 GiB RAM, 80 GiB SSD | $24 | 4 TB |

Pricing is the same globally. Automatic backups add 20% (weekly) or 30% (daily). Billing is per second since Jan 2026, and a powered-off Droplet is still billed until it is destroyed.

### Vultr Singapore

Regular Cloud Compute: $5 per month (1 vCPU, 1 GB RAM, 25 GB SSD, 1 TB), $10 (1 vCPU, 2 GB RAM, 55 GB SSD, 2 TB), and $20 (2 vCPU, 4 GB RAM, 80 GB SSD, 3 TB). High Performance 2 GB (50 GB storage, 3 TB) is about $12 per month.

The Vultr figures come from Vultr's official plans API, checked 18 Dec 2026.

### Hetzner Singapore versus Europe

Hetzner raised prices twice, in April and June 2026. In Singapore only the `CPX` and `CCX` lines are offered (not `CX` or `CAX`), with smaller outbound traffic and an overage of $8.49 per TB according to the official page as of 18 Dec 2026. The prices below exclude VAT and include an IPv4 address at €0.50 per month.

| Singapore plan | Specs | Price per month |
|---|---|---|
| `CPX12` | 1 vCPU, 2 GB RAM, 40 GB NVMe, 0.5 TB | €15.99 |

In Singapore `CPX12` costs €15.99 per month (official Hetzner page, Dec 18, 2026). For other plans, check the Singapore price directly on Hetzner's order page.

Hetzner still wins on value in its European locations when latency to Indonesia is not a priority. Opinion: if your users are in Indonesia or Southeast Asia and you need Singapore, DigitalOcean or Vultr now often make more sense. Pick Hetzner when your project targets Europe or a global audience.

![Visual table comparing specs and prices of Singapore plans from DigitalOcean SGP1, Vultr Singapore, and Hetzner SIN, checked 17 Dec 2026.](t3-2.webp)

## Five things to check before you press Create {#s3}

1. **Data center location.** Singapore for Indonesian users.
2. **Outbound bandwidth quota and overage rate.** About $10 per TB at DigitalOcean, $8.49 per TB at Hetzner Singapore (official page as of 18 Dec 2026). Vultr also charges for transfer overage, see Vultr's bandwidth page.
3. **Automatic backup cost.** An extra 20% at DigitalOcean.
4. **Billing rule for stopped servers.** Destroy instances you do not use, after taking a snapshot if needed.
5. **IPv4 or IPv6-only support.** Some services still need IPv4.

![Illustration of VPS state differences, Power Off with the billing meter still running, and Snapshot then Destroy with billing stopped.](t3-3.webp)

How to check after the server is up: run the command below to see latency from the VPS to the APIs you will call.

**Where and which account: an SSH terminal on your new VPS, a regular user.** This command only reads and changes nothing.

```bash
for host in api.openai.com api.anthropic.com generativelanguage.googleapis.com api.telegram.org; do
  printf "%-38s " "$host"
  curl -o /dev/null -s -w "connect=%{time_connect}s tls=%{time_appconnect}s\n" "https://$host"
done
```

## Plan picks by project stage {#s4}

| Stage | RAM | What it holds |
|---|---|---|
| Experiment | 1 GB | One bot or cron script, SQLite |
| Bot and webhook | 2 GB | A few bots, Caddy HTTPS, room for updates |
| Multi-service or light RAG | 4 GB | Several services at once and a local search index |

![Recommendation ladder of VPS specs for three stages: Experiment 1 GB, Bot and Webhook 2 GB, and Multi-Service or Light RAG 4 GB.](t3-4.webp)

## Notes that change the decision {#s5}

- VPS prices, tax, the EUR to USD rate, and bandwidth quotas can change at any time, like Hetzner's 2026 increases. Check the official pricing page before paying.
- If your bot only runs background jobs against APIs in the United States and serves no interactive web traffic, a farther location is still worth considering.

## Sources and attribution {#s6}

Official documentation (checked 17 Dec 2026). The Vultr figures come from Vultr's official plans API, checked 18 Dec 2026.

- [digitalocean.com: Droplet pricing](https://www.digitalocean.com/pricing/droplets)
- [hetzner.com: Cloud](https://www.hetzner.com/cloud/)
- [docs.vultr.com: documentation](https://docs.vultr.com/)
- [curl.se: curl manpage](https://curl.se/docs/manpage.html)

## FAQ {#faq}

:::faq
? Do beginner AI builders need a GPU VPS to run AI apps and agents?
No, most beginners do not need a GPU VPS. When your application calls cloud APIs such as OpenAI, Claude, or Gemini, all heavy model inference runs on the provider's servers. A modest CPU VPS with 1 to 2 GB of RAM easily handles bots, webhooks, cron jobs, HTTPS proxies, and SQLite.
? Why is Hetzner Singapore no longer the cheapest option in late 2026?
Following Hetzner's April and June 2026 price hikes, Singapore CPX plans rose sharply while including only 0.5 TB of outbound traffic on entry tiers. In the Singapore region specifically, comparable shared-CPU plans from DigitalOcean and Vultr now frequently cost less and include larger bandwidth allowances.
? Does powering off a VPS stop hourly or monthly billing?
On major providers like DigitalOcean, Vultr, and Hetzner, shutting down the operating system does not stop billing because your CPU, memory, disk storage, and IPv4 address remain reserved. To stop charges completely, save a snapshot if needed and permanently destroy or delete the instance from the provider dashboard.
? Should Southeast Asian builders always pay extra for a Singapore VPS?
A Singapore VPS cuts network latency significantly for Indonesian and Southeast Asian web users and makes interactive SSH sessions much snappier. Still, if your server only runs background cron scripts calling US-based AI APIs without human web visitors, choosing a cheaper US or European region can be a smart trade-off.
:::
