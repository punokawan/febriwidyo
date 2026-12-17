---
title: A Small VPS for a Telegram Bot: Minimum Specs
lead: Minimum VPS specs for a reliable 24/7 Telegram AI bot: Ubuntu 24.04 memory baseline, polling vs webhook trade-offs, allowed HTTPS ports, and safe swap setup.
heroAlt: Porcelain illustration of a mini server with a glass paper plane above it, two RAM cards, and a padlocked shield in front of a port gate.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and the FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Next: F7
nextText: Now that the bot has a home, continue to F7: Latest Models and When to Switch.
nextBtn: Read F7
nextHref: slug:latest-models-and-when-to-switch
---

:::quick
## Quick summary

1. Ubuntu Server 24.04 lists 1 GB of RAM as the minimum for cloud images. A 512 MB plan often runs out of memory during `apt upgrade` or `npm install`.
2. Start with long polling (`getUpdates`) if you have no domain. Webhooks need HTTPS and are only allowed on port 443, 80, 88, or 8443.
3. A healthy practical floor for one bot: 1 vCPU, 1 GB RAM, 20 to 25 GB SSD, plus 1 GB swap. For 2 to 3 bots, choose 2 GB of RAM.
:::

This guide works out the minimum VPS specs for a Telegram bot that calls an AI API and runs 24/7. Provider picks and prices are in [F3](slug:vps-picks-for-ai-builders), and running the bot as a service is in the [systemd guide](slug:deploy-app-on-vps-with-systemd). Prices were checked on 17 Dec 2026 and change quickly. Telegram's port rules and message limits rarely change, but still check its official docs.

## Why 512 MB works on paper but stalls during updates {#s1}

The official Ubuntu Server 24.04 LTS (`amd64`) docs list a minimum of 1 GB of RAM and 4 GB of disk for the cloud image. For the ISO, the numbers are 1.5 GB of RAM and 5 GB of disk. On 512 MB, tasks like `apt upgrade` or `npm install` easily trigger the OOM killer, where the system kills processes because memory ran out.

Estimated memory use (not official figures):

| Component | Estimate |
|---|---|
| Ubuntu and systemd | 200 to 350 MB |
| Python or Node.js bot calling an AI API | 60 to 180 MB |
| Caddy for HTTPS | 40 to 80 MB |

So 1 GB of RAM is a healthy floor, and 2 GB leaves comfortable room for several bots, SQLite, and routine updates.

![Memory allocation chart for a 1 GB VPS: Ubuntu about 300 MB, bot about 120 MB, Caddy about 60 MB, safe headroom for updates, plus 1 GB swap.](t6-2.webp)

## Polling (`getUpdates`) vs Webhook (`setWebhook`) and Telegram's port rules {#s2}

According to the Telegram Bot API docs:

- `getUpdates` (long polling) needs no domain and no open inbound port. It suits a personal bot on a small VPS.
- `setWebhook` requires HTTPS and, on Telegram's official API server, only allows port `443`, `80`, `88`, or `8443`. Use `secret_token` (header `X-Telegram-Bot-Api-Secret-Token`) to validate requests.
- Polling and webhooks cannot run at the same time. Call `deleteWebhook` before going back to `getUpdates`.
- Undelivered updates are dropped after 24 hours.
- Message rate limits: about 1 message per second per private chat, at most 20 messages per minute in the same group, and about 30 messages per second globally.

Opinion: start with polling on a 1 GB VPS if you have no domain. Move to a webhook on port 443 through Caddy when traffic grows or you need instant responses. If your app listens on a local port like 3000, put a reverse proxy on port 443.

![Comparison diagram of Polling, the VPS pulling messages outward with no open port, and Webhook, Telegram pushing to port 443 HTTPS with a secret_token.](t6-3.webp)

## Minimum vs comfortable specs for 3 bot scenarios {#s3}

| Scenario | Minimum | Comfortable |
|---|---|---|
| One personal bot, polling | 1 vCPU, 1 GB RAM, 20 to 25 GB SSD, 1 GB swap | 2 GB RAM |
| Bot with webhook and Caddy | 1 GB RAM plus swap | 2 GB RAM |
| 2 to 3 bots and SQLite | 2 GB RAM | 2 to 4 GB RAM |

A 512 MB plan is not recommended. Estimated prices in Singapore: about $5 to $6 per month for 1 GB and $10 to $12 for 2 GB (checked 17 Dec 2026, may change).

![Recommendation table for three VPS sizes: 512 MB not recommended, 1 GB a healthy minimum, and 2 GB the comfort point for multiple bots.](t6-4.webp)

## Tricks to keep a 1 GB VPS healthy (1 GB swap, log limits, systemd RAM limit) {#s4}

**Where and which account: an SSH terminal on the VPS, a regular user with `sudo`.** The commands below change the system. Run them on your own new server and read every line first.

Add 1 GB of swap. The `dd` method is used because it is the most portable: `swapon` can reject a file made with `fallocate` on some filesystems, and the `grep -q` guard prevents a duplicate `/etc/fstab` entry if you run the command twice.

```bash
sudo dd if=/dev/zero of=/swapfile bs=1M count=1024 status=progress
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

Cap the bot's memory through systemd so a leaking bot cannot take down the server:

```ini
# /etc/systemd/system/telegram-bot.service
[Service]
ExecStart=/usr/bin/node /srv/bot/index.js
Restart=on-failure
RestartSec=5
MemoryMax=350M
```

Cap the systemd journal size so a small disk never fills up: run `sudo journalctl --vacuum-size=200M` to trim old logs, or set `SystemMaxUse=200M` in `/etc/systemd/journald.conf` and run `sudo systemctl restart systemd-journald`.

How to check: run `free -h` and confirm the `Swap` row shows about 1 GB. After `sudo systemctl daemon-reload` and `sudo systemctl restart telegram-bot`, run `systemctl status telegram-bot` to see its state.

## Notes that change the decision {#s5}

- HTTP 429 errors on a bot usually come from Telegram's rate limits, not from a lack of VPS CPU. Queue outgoing messages.
- Prices for 1 GB and 2 GB plans can shift. Check the provider's pricing page before paying.

## Sources and attribution {#s6}

Official documentation (checked 17 Dec 2026).

- [ubuntu.com: Ubuntu Server system requirements](https://ubuntu.com/server/docs/reference/installation/system-requirements/)
- [core.telegram.org: Bot API](https://core.telegram.org/bots/api)
- [core.telegram.org: Bots FAQ](https://core.telegram.org/bots/faq)
- [man7.org: swapon(8)](https://man7.org/linux/man-pages/man8/swapon.8.html)
- [man7.org: mkswap(8)](https://man7.org/linux/man-pages/man8/mkswap.8.html)
- [man7.org: free(1)](https://man7.org/linux/man-pages/man1/free.1.html)
- [freedesktop.org: systemd.resource-control](https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html)
- [freedesktop.org: journald.conf](https://www.freedesktop.org/software/systemd/man/latest/journald.conf.html)
- [freedesktop.org: journalctl](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html)

## FAQ {#faq}

:::faq
? Is a 512 MB RAM VPS enough to run a Telegram AI bot on Ubuntu 24.04?
A tiny bot might boot on 512 MB, yet it is unreliable in practice. Official Ubuntu 24.04 Server documentation lists 1 GB of RAM as the minimum for cloud images. On 512 MB, routine apt upgrades or package installs often trigger out-of-memory crashes. Starting with 1 GB RAM plus 1 GB swap is much safer.
? Should a small VPS Telegram bot use long polling (getUpdates) or webhooks?
If you are starting out without a domain name and serving low traffic, long polling via getUpdates is the simplest option because you do not need inbound ports or HTTPS certificates. Switch to webhooks over port 443 with Caddy and a secret_token once your bot needs faster, higher-concurrency delivery.
? Which ports does the Telegram Bot API allow for webhooks?
Telegram's hosted Bot API restricts webhook endpoints to four ports: 443, 80, 88, and 8443, and requires HTTPS. If your bot listens internally on port 3000 or 8000, place a reverse proxy such as Caddy or Nginx on port 443 to terminate TLS and forward traffic safely to your local process.
? Why does my Telegram bot hit HTTP 429 errors when VPS CPU usage is low?
Telegram HTTP 429 errors come from Telegram's messaging rate limits rather than VPS bottlenecks. Official Telegram guidance limits bots to roughly one message per second per private chat, 20 messages per minute in the same group, and around 30 messages per second globally across different chats, requiring proper queuing.
:::
