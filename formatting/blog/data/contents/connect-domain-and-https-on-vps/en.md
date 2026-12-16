---
title: Connect Your Domain and Enable HTTPS on a VPS
lead: Connect a domain to your Ubuntu 24.04 VPS with Caddy automatic HTTPS: point DNS A/AAAA records, open UFW ports 80/443, proxy 127.0.0.1:3000, verify TLS.
heroAlt: A glowing green bridge with a glass padlock at its center connects a miniature globe to a cream server tower.
ogAlt: A miniature globe and a cream server are linked by a green bridge with a padlock beneath a glass arch.
ctaTitle: HTTPS up and running?
ctaText: Match your result against the 7-item final checklist before moving on to A5.
ctaBtn: Open the checklist
ctaHref: #s7
nextTitle: Continue to A5
nextText: Once DNS, HTTPS, and the application response pass their checks, continue to A5 to back up the app and VPS configuration, then test recovery.
nextBtn: Review the checklist
nextHref: #s7
---

:::quick
## Quick summary
1. Keep the backend on `127.0.0.1:3000`; do not expose port `3000`.
2. Point the DNS A record to the VPS IPv4; add AAAA only with working IPv6.
3. Allow TCP `80` and `443` in UFW and the provider firewall.
4. Install Caddy from its official stable repository.
5. Configure the domain and proxy, then validate before reloading.
6. Check redirects, an application GET, certificate trust, and renewal readiness.
:::

:::prereq
## Before you start

- Completed: A1, A2, and A3.
- A domain you manage and access to its DNS settings.
- The VPS public IP address and an ACME contact email.
- Access as the sudo user username, an active app.service on 127.0.0.1:3000, and UFW plus provider firewall settings.
:::

Your A2 app runs on `127.0.0.1:3000`, with secrets handled through A3. Now you will add a domain and Caddy as the public HTTPS entry point while keeping the application port local.

## 0. Confirm your A2 app is ready for a proxy {#s1}

Check the A2 service before adding a proxy to `127.0.0.1:3000`; keep the app port local.

### 0.1 Check the backend and network

:::command title="VPS: as sudo user (username)"
```
# Confirm the A2 app service is active and listening only on loopback 127.0.0.1:3000
systemctl is-active app.service
curl -fsS http://127.0.0.1:3000 | head -n 5
ss -tlnp | grep 3000 || true

# List server network interfaces to confirm your public IPv4 (and IPv6 if present)
ip -br addr
```
:::

:::success
Expect `active`, an app response, and a listener on `127.0.0.1:3000`. Empty `ss` output is not a pass even though `|| true` masks failure. If the backend fails, return to A2. Use `ip -br addr` to inspect interfaces and confirm the public address in the provider dashboard.
:::

## 1. Point your domain DNS records to the VPS IP {#s2}

The certificate authority must find the right server through public DNS. Use a domain you control and your VPS public address from the provider dashboard.

| Type | Name | Example value | Requirement |
|---|---|---|---|
| A | `example.com` | `203.0.113.10` | Replace with the VPS IPv4 |
| AAAA | `example.com` | `2001:db8::10` | Optional; IPv6 and public ports must work |
| CNAME | `www.example.com` | `example.com` | Optional; for the www redirect |

### 1.1 Check DNS resolution

:::command title="Local computer: your own terminal, regular user account (not on the VPS)"
```
# Check DNS resolution for example.com (replace with your real domain)
getent ahosts example.com

# Optional: query A and AAAA records explicitly if dig is installed
dig +short A example.com
dig +short AAAA example.com
```
:::

:::success
The A result should match the VPS IPv4. Empty AAAA output is normal without IPv6. If the old address remains, allow for its TTL and check again. The optional `dig` checks require that tool to be installed.
:::

Wildcard certificates require DNS-01 and extra configuration; this route uses specific domain names.

## 2. Open ports 80 and 443 in the UFW firewall {#s3}

HTTP-01 uses port `80`; HTTPS and TLS-ALPN-01 use port `443`. Preserve SSH access from A1 and allow these two ports, including in the provider network firewall if present. Keep port `3000` closed.

### 2.1 Allow HTTP and HTTPS

:::command title="VPS: as sudo user (username)"
```
# Allow HTTP (port 80) for ACME HTTP-01 validation and HTTP-to-HTTPS redirects
sudo ufw allow 80/tcp

# Allow HTTPS (port 443) for encrypted traffic and ACME TLS-ALPN-01
sudo ufw allow 443/tcp

# Verify active firewall rules (SSH, 80/tcp, and 443/tcp only; port 3000 stays closed)
sudo ufw status verbose
```
:::

:::success
Expect active UFW rules allowing SSH, `80/tcp`, and `443/tcp`, with no rule exposing `3000`. If public access fails, also check the provider firewall and any published IPv6 address.
:::

![A signpost directs paths from a globe to two open green shield-shaped gates, while a small amber door stays locked.](2026-12-08-a4-isi-1-dns-ufw-v1.webp)

UFW is not the only network layer: provider firewalls, incorrect IPv6, or a CDN can affect reachability and ACME validation, and this guide covers one VPS rather than a multi-server or load-balancer design.

## 3. Install Caddy from the official stable repository {#s4}

Caddy keeps proxy configuration short and manages HTTPS within its service. This guide uses the official stable Caddy repository. Ubuntu 24.04 package records still show the `2.6.2` series as of 21 Jul 2025 (S13); do not assume the distribution package matches the stable Caddy repository.

### 3.1 Install the package and check the service

:::command title="VPS: as sudo user (username)"
```
# Install prerequisites for adding Caddy's official apt repository
sudo apt update
sudo apt install --yes debian-keyring debian-archive-keyring apt-transport-https curl

# Add Caddy's official GPG key and stable Debian/Ubuntu repository
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg
sudo chmod o+r /etc/apt/sources.list.d/caddy-stable.list

# Install Caddy and verify its version and systemd service
sudo apt update
sudo apt install --yes caddy
caddy version
systemctl is-active caddy
```
:::

:::success
Expect the installed Caddy version and an `active` service. The official package sets up the `caddy` account and systemd service. Resolve repository or startup errors before continuing.
:::

### 3.2 Brief alternative: Nginx + Certbot

If your team already uses Nginx, that remains a suitable route with a separate proxy configuration and Certbot. EFF and Ubuntu document snap installation, Nginx certificate setup, the renewal timer, and a dry-run test (S8, S16). Choose one public-facing server; this section is not an instruction to run both together.

## 4. Configure the reverse proxy and automatic HTTPS {#s5}

Put the domain name in the Caddyfile to activate automatic HTTPS. Caddy forwards standard proxy headers to the application. Finish DNS and firewall setup before requesting a certificate.

### 4.1 Back up and edit the Caddyfile

:::command title="VPS: as sudo user (username)"
```
# Back up the default Caddyfile before replacing its contents
sudo cp /etc/caddy/Caddyfile /etc/caddy/Caddyfile.bak
sudo nano /etc/caddy/Caddyfile
```
:::

:::success
A `.bak` copy exists before editing. If the file already configures other sites, review it first to avoid overwriting them accidentally.
:::

### 4.2 Write the main configuration

:::command title="VPS configuration /etc/caddy/Caddyfile, not a shell command"
```
# Global ACME contact email for certificate notices
{
	email you@example.com
}

# Reverse proxy public HTTPS traffic to the A2 app on 127.0.0.1:3000
example.com {
	reverse_proxy 127.0.0.1:3000
}
```
:::

:::success
Replace `example.com` and `you@example.com` with your domain and email. Do not prefix the site name with `http://`, which disables automatic HTTPS. Validate the configuration and test HTTPS below.
:::

### 4.3 Add a www redirect if needed

:::command title="VPS configuration /etc/caddy/Caddyfile, not a shell command"
```
# Optional: redirect www to the apex domain (enable only if www DNS record exists)
www.example.com {
	redir https://example.com{uri} permanent
}
```
:::

:::success
Add this block only after DNS for `www.example.com` points correctly. It redirects www to the apex domain; distinguish this explicit redirect from the automatic HTTP-to-HTTPS redirect.
:::

### 4.4 Validate and reload

:::command title="VPS: as sudo user (username)"
```
# Format and validate the Caddyfile before reloading the live service
sudo caddy fmt --overwrite /etc/caddy/Caddyfile
sudo caddy validate --config /etc/caddy/Caddyfile

# Reload Caddy gracefully without dropping active connections
sudo systemctl reload caddy
sudo systemctl status caddy --no-pager
```
:::

:::success
Expect `Valid configuration` and `active (running)`. If validation fails, fix the error before reloading. Caddy retains the running configuration if a new configuration cannot be loaded.
:::

For repeated experiments, the documentation recommends the ACME staging endpoint to avoid exhausting production limits (S11). Browsers do not trust staging certificates. Configure the global `acme_ca` option as documented, then remove the staging setting and reload before production checks.

![A glowing line connects a capsule containing a padlock to a cream app cube through a green-and-cream gateway.](2026-12-08-a4-isi-2-caddy-proxy-https-v1.webp)

## 5. Verify HTTPS and automatic renewal readiness {#s6}

Test from your local computer through public DNS and the public network path. Check redirects, the app, certificate trust, and renewal readiness separately.

### 5.1 Test redirects and the application response

:::command title="Local computer: your own terminal, regular user account (not on the VPS)"
```
# Confirm HTTP (port 80) redirects automatically to HTTPS (308 Permanent Redirect)
curl -I http://example.com

# Confirm HTTPS (port 443) returns a valid response from the app
curl -I https://example.com

# Follow the redirect end-to-end and inspect the first lines of the app response
curl -fsSL http://example.com | head -n 5
```
:::

:::success
HTTP should redirect to HTTPS with `308` and a Location header. The final GET should return the application JSON. A2 compatibility note: its Python example implements GET only, so an HTTPS HEAD request through `curl -I` can return `501` instead of `200` even when the proxy works. Use the GET result to check the app. For `502`, inspect the local backend and port.
:::

HTTPS does not turn the A2 `http.server` example into a production application server, and renewal readiness does not prove a renewal has happened; certificate profiles, schedules, and rate limits change quickly, so check official sources.

### 5.2 Inspect the TLS certificate

:::command title="Local computer: your own terminal, regular user account (not on the VPS)"
```
# Inspect TLS version, certificate issuer, validity window, and trust verification
curl -Iv https://example.com 2>&1 | grep -E "SSL connection using|subject:|start date:|expire date:|issuer:|SSL certificate verify"
```
:::

:::success
Inspect the TLS version, public issuer, validity dates, and trust verification without `-k`. Output varies with the curl/TLS build; empty filtered output proves neither success nor failure. Certificate profiles vary, so inspect the actual dates.
:::

### 5.3 Check logs and persistent storage

:::command title="VPS: as sudo user (username)"
```
# Confirm Caddy starts automatically on reboot and review recent ACME logs
systemctl is-enabled caddy
sudo journalctl -u caddy -n 40 --no-pager

# Confirm managed certificates are stored in Caddy's persistent data directory
sudo ls -la /var/lib/caddy/.local/share/caddy/certificates/
```
:::

:::success
Expect `enabled`, successful issuance logs without recurring ACME errors, and certificates in persistent storage. Caddy manages renewal within its daemon without a separate Certbot timer. These checks establish readiness, not proof that a real renewal cycle has completed.
:::

![Two circular arrows surround a certificate seal with a green check mark, with a glowing green indicator above it.](2026-12-08-a4-isi-3-cek-tls-renew-v1.webp)

## Final checklist {#s7}

:::checklist
- 0. The A2 backend is active on `127.0.0.1:3000`
- 1. DNS A matches the VPS IPv4; AAAA is configured only with working IPv6
- 2. UFW and provider rules allow SSH, TCP `80`, and TCP `443`; port `3000` is not exposed
- 3. Caddy is installed from the official repository; the service is active and enabled
- 4. `caddy validate` passes on the Caddyfile that proxies to `127.0.0.1:3000`; the backend remains on `127.0.0.1:3000`
- 5. HTTP redirects to HTTPS with `308`; the application GET succeeds and certificate trust passes without `-k`; persistent certificate data exists and logs show no recurring ACME errors
- Entire checklist reviewed before continuing to A5
:::

## Apply it with your AI agent {#agent}

:::warn
Do not paste tokens, passwords, or keys into the agent chat.
:::

:::tabs
:::tab key="ready" label="Ready to use"

Nothing to fill in: copy the whole block below as the first message to your chosen agent. It uses default values (Guided mode, beginner, no www redirect; the agent checks the IP with read-only commands and asks you for the domain). After pasting, give the agent the article text. Read every command before approving it. Want to set your own environment? Choose “Fill in yourself”.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hi! Please help me apply this article on my own server:
"Connect Your Domain and Enable HTTPS on a VPS".
The article uses Ubuntu 24.04 LTS as its example. My setup may differ,
so help me adapt it, and be clear about what you changed.

MY ENVIRONMENT (ready-to-use values; nothing to fill in. "Check it
yourself" means: check with read-only commands, and ask me when in
doubt.)
- OS and version: check it yourself
- Sudo user: check it yourself
- Domain name (not secret): ask me before stage 1
- www redirect: no
- VPS public IPv4: check it yourself with ip -br addr, then ask me
- IPv6 in use: no
- DNS provider: ask me
- Provider network firewall: check it yourself, then ask me
- Snapshot or backup exists: check it yourself, then ask me
- Provider web console access: check it yourself, then ask me
- My experience: beginner
- MODE: Guided

FIXED RULES (apply in every mode; no mode, experience level,
adaptation, or error fix can relax them)
- Every system-changing command (useradd, chown/chmod, writing or
  overwriting files, symlinks, apt install, systemd, firewall,
  restarts, reboots, restores, deletions) needs my confirmation per
  step. Show the exact command, what it changes, and how to undo it.
  "Continue" only means move to the next step, not permission to run it.
- Never, unless I ask in writing after you explain the risk: expose
  the app port 3000 to the internet, open any port other than
  80/tcp and 443/tcp, change or disable the firewall beyond those
  two rules, change SSH config, write http:// before the site name
  in the Caddyfile, or run downloaded scripts (curl | sh). The
  article's Caddy repository commands (curl ... | gpg, curl ... |
  tee) are allowed only exactly as written, after I confirm.
- If a fix weakens security, label it "WEAKENS SECURITY" and offer a
  safer alternative.
- Never print, display, or store passwords, tokens, API keys,
  private keys, or secret contents in chat, logs, or notes. I enter
  secrets locally myself. Read-only checks must not display secrets
  either (no cat .env, printenv, or systemctl show -p Environment;
  filter logs if needed).
- Read-only results outrank the values above. If they differ, say so
  and ask me.
- If you cannot run commands yourself, give me the commands and I
  will paste the output (without secrets). Never invent output.
- I change the DNS records in my DNS provider's panel myself. Keep
  the A2 app on 127.0.0.1:3000 only.
- My experience level changes how much you explain, not how many
  confirmations you ask for.

MODES (use the one I chose; if blank, use Guided). Modes only control
adaptation and how read-only checks are grouped; the fixed rules
always apply.
- Strict: use the article's commands as written, one stage per turn.
  If something does not fit my server, stop, explain the difference,
  and ask whether I want to switch to Guided. Do not adapt on your own.
- Guided: you may adapt commands to my environment; label each one
  "from the article" or "my adaptation" and explain why.
- Fast: like Guided, but you may group several read-only checks in
  one turn.

How to work:
1. Start by summarizing my environment and mode, then wait for me to
   confirm. Ask for the full article if you do not have it; it is the
   main reference. Check my server with read-only commands (for example systemctl is-active app.service, ip -br addr, ss -tlnp) and compare with my environment above.
2. Explain each stage briefly in plain language, matched to my
   experience level.
3. Before changes, check that I have a snapshot or backup, and that
   I know how to reach my provider's web console. If I choose to
   continue without a snapshot, ask me to write that I accept the
   risk, then continue. Keep the current SSH session open; if a step
   could affect SSH or the firewall, test access from a second
   session before closing the old one.
4. Compare each result with the article's success check. If it
   differs or an error appears, do not change anything yet: run
   read-only checks (status, logs, versions), explain the likely
   cause, propose a fix, and wait for my confirmation. If two fixes
   in a row fail, stop, summarize what was tried, and suggest a
   rollback or human help.
5. Be honest about uncertainty. Do not promise results or complete
   security.

Stages, in the article's order. Stages 2 to 4 change the system, so
the confirmation rule applies at every step.
0. Check A2 app.service on 127.0.0.1:3000 and its network setup.
1. I set the DNS A record (and AAAA or www CNAME if I use them) at
   my DNS provider myself. Check resolution with getent ahosts and,
   if installed, dig, as the article shows. Allow for TTL.
2. Preserve SSH; after confirmation allow 80/tcp and 443/tcp in
   UFW as documented. Do not expose 3000. I check the provider
   firewall; use AAAA only with working IPv6.
3. Install Caddy from the official stable repository using the
   exact article block. Do not switch to Nginx + Certbot yourself.
4. Back up /etc/caddy/Caddyfile to /etc/caddy/Caddyfile.bak.
   Ask before overwriting. Use the exact article configuration;
   enable optional www only with working DNS. Use caddy fmt
   --overwrite /etc/caddy/Caddyfile and validate as documented.
   Ask approval before systemctl reload caddy.
5. Test the HTTP 308 redirect, application GET, trusted TLS, logs,
   and /var/lib/caddy/.local/share/caddy/certificates/.
   Distinguish HEAD from GET for the A2 Python example as explained.
   Renewal readiness is not proof of a tested renewal.

Finish with each stage marked passed, failed, pending, skipped, or
manual check, plus a short list of every place where you adapted
the article.
```
:::
:::
:::tab key="fill" label="Fill in yourself"

Replace every `[FILL: ...]` with your own value, then copy the whole block below as the first message to your chosen agent. Anything you leave blank or answer “not sure”, the agent checks with read-only commands. After pasting, give the agent the article text. Read every command before approving it.

| Field | Example | May be blank? |
|---|---|---|
| OS and version | Ubuntu 24.04 / Debian 12 / not sure | Yes, the agent checks with read-only commands |
| Sudo user | `ubuntu` | Yes, the agent checks |
| Domain name (not secret) | `example.com` | No, the agent needs it for stages 1, 4, and 5 |
| www redirect | yes / no | Yes, blank means no |
| VPS public IPv4 | `203.0.113.10` (example) | Yes, the agent checks |
| IPv6 in use | yes / no / not sure | Yes, blank means no |
| DNS provider | Cloudflare / registrar panel / other | Yes |
| Provider network firewall | yes / no / not sure | Yes |
| Snapshot or backup exists | yes / no / not sure | Yes, the agent still asks before changing anything |
| Provider web console access | yes / no / not sure | Yes |
| My experience | beginner / intermediate / advanced | Yes, blank means beginner |
| MODE | Strict / Guided / Fast | Yes, blank means Guided |

Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hi! Please help me apply this article on my own server:
"Connect Your Domain and Enable HTTPS on a VPS".
The article uses Ubuntu 24.04 LTS as its example. My setup may differ,
so help me adapt it, and be clear about what you changed.

MY ENVIRONMENT (I replaced each [FILL: ...] with my own value; never
put passwords, tokens, or keys in these fields. A field left blank,
left as [FILL: ...], or answered "not sure" means: check it yourself
with read-only commands, and ask me when in doubt.)
- OS and version: [FILL: Ubuntu 24.04 / Debian 12 / not sure]
- Sudo user: [FILL: your sudo username, e.g. ubuntu]
- Domain name (not secret): [FILL: e.g. example.com]
- www redirect: [FILL: yes / no; blank = no]
- VPS public IPv4: [FILL: from the provider panel]
- IPv6 in use: [FILL: yes / no / not sure; blank = no]
- DNS provider: [FILL: e.g. Cloudflare / registrar panel / other]
- Provider network firewall: [FILL: yes / no / not sure]
- Snapshot or backup exists: [FILL: yes / no / not sure]
- Provider web console access: [FILL: yes / no / not sure]
- My experience: [FILL: beginner / intermediate / advanced; blank = beginner]
- MODE: [FILL: Strict / Guided / Fast; blank = Guided]

FIXED RULES (apply in every mode; no mode, experience level,
adaptation, or error fix can relax them)
- Every system-changing command (useradd, chown/chmod, writing or
  overwriting files, symlinks, apt install, systemd, firewall,
  restarts, reboots, restores, deletions) needs my confirmation per
  step. Show the exact command, what it changes, and how to undo it.
  "Continue" only means move to the next step, not permission to run it.
- Never, unless I ask in writing after you explain the risk: expose
  the app port 3000 to the internet, open any port other than
  80/tcp and 443/tcp, change or disable the firewall beyond those
  two rules, change SSH config, write http:// before the site name
  in the Caddyfile, or run downloaded scripts (curl | sh). The
  article's Caddy repository commands (curl ... | gpg, curl ... |
  tee) are allowed only exactly as written, after I confirm.
- If a fix weakens security, label it "WEAKENS SECURITY" and offer a
  safer alternative.
- Never print, display, or store passwords, tokens, API keys,
  private keys, or secret contents in chat, logs, or notes. I enter
  secrets locally myself. Read-only checks must not display secrets
  either (no cat .env, printenv, or systemctl show -p Environment;
  filter logs if needed).
- Read-only results outrank the values above. If they differ, say so
  and ask me.
- If you cannot run commands yourself, give me the commands and I
  will paste the output (without secrets). Never invent output.
- I change the DNS records in my DNS provider's panel myself. Keep
  the A2 app on 127.0.0.1:3000 only.
- My experience level changes how much you explain, not how many
  confirmations you ask for.

MODES (use the one I chose; if blank, use Guided). Modes only control
adaptation and how read-only checks are grouped; the fixed rules
always apply.
- Strict: use the article's commands as written, one stage per turn.
  If something does not fit my server, stop, explain the difference,
  and ask whether I want to switch to Guided. Do not adapt on your own.
- Guided: you may adapt commands to my environment; label each one
  "from the article" or "my adaptation" and explain why.
- Fast: like Guided, but you may group several read-only checks in
  one turn.

How to work:
1. Start by summarizing my environment and mode, then wait for me to
   confirm. Ask for the full article if you do not have it; it is the
   main reference. Check my server with read-only commands (for example systemctl is-active app.service, ip -br addr, ss -tlnp) and compare with my environment above.
2. Explain each stage briefly in plain language, matched to my
   experience level.
3. Before changes, check that I have a snapshot or backup, and that
   I know how to reach my provider's web console. If I choose to
   continue without a snapshot, ask me to write that I accept the
   risk, then continue. Keep the current SSH session open; if a step
   could affect SSH or the firewall, test access from a second
   session before closing the old one.
4. Compare each result with the article's success check. If it
   differs or an error appears, do not change anything yet: run
   read-only checks (status, logs, versions), explain the likely
   cause, propose a fix, and wait for my confirmation. If two fixes
   in a row fail, stop, summarize what was tried, and suggest a
   rollback or human help.
5. Be honest about uncertainty. Do not promise results or complete
   security.

Stages, in the article's order. Stages 2 to 4 change the system, so
the confirmation rule applies at every step.
0. Check A2 app.service on 127.0.0.1:3000 and its network setup.
1. I set the DNS A record (and AAAA or www CNAME if I use them) at
   my DNS provider myself. Check resolution with getent ahosts and,
   if installed, dig, as the article shows. Allow for TTL.
2. Preserve SSH; after confirmation allow 80/tcp and 443/tcp in
   UFW as documented. Do not expose 3000. I check the provider
   firewall; use AAAA only with working IPv6.
3. Install Caddy from the official stable repository using the
   exact article block. Do not switch to Nginx + Certbot yourself.
4. Back up /etc/caddy/Caddyfile to /etc/caddy/Caddyfile.bak.
   Ask before overwriting. Use the exact article configuration;
   enable optional www only with working DNS. Use caddy fmt
   --overwrite /etc/caddy/Caddyfile and validate as documented.
   Ask approval before systemctl reload caddy.
5. Test the HTTP 308 redirect, application GET, trusted TLS, logs,
   and /var/lib/caddy/.local/share/caddy/certificates/.
   Distinguish HEAD from GET for the A2 Python example as explained.
   Renewal readiness is not proof of a tested renewal.

Finish with each stage marked passed, failed, pending, skipped, or
manual check, plus a short list of every place where you adapted
the article.
```
:::
:::
:::

:::success
The agent starts by summarizing your environment and mode, checks the server with read-only commands, labels any adaptation of the article, and asks for specific confirmation before every system-changing step. If a result differs or an error occurs, it runs read-only checks, proposes a fix, and waits for your confirmation. Results are checked without exposing secrets.
:::

## Sources and review date {#s9}

| Source | Publication/update date | Review date |
|---|---|---|
| S1: Caddy Documentation, Install (Debian, Ubuntu, Raspbian), [S1](https://caddyserver.com/docs/install) | Not stated on the page (copyright 2026) | 8 Dec 2026 |
| S2: Caddy Documentation, Automatic HTTPS, [S2](https://caddyserver.com/docs/automatic-https) | Not stated on the page (copyright 2026) | 8 Dec 2026 |
| S3: Caddy Documentation, Reverse proxy quick-start, [S3](https://caddyserver.com/docs/quick-starts/reverse-proxy) | Not stated on the page (copyright 2026) | 8 Dec 2026 |
| S4: Caddy Documentation, Keep Caddy Running (Linux Service), [S4](https://caddyserver.com/docs/running) | Not stated on the page (copyright 2026) | 8 Dec 2026 |
| S5: Caddy Documentation, Global options (`email`, `acme_ca`, `renewal_window_ratio`), [S5](https://caddyserver.com/docs/caddyfile/options) | Not stated on the page (copyright 2026) | 8 Dec 2026 |
| S6: Caddy Documentation, `reverse_proxy` directive & Command Line (`caddy validate`, `caddy fmt`), [S6.1](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy) · [S6.2](https://caddyserver.com/docs/command-line) | Not stated on the page (copyright 2026) | 8 Dec 2026 |
| S7: Caddy Documentation, `redir` directive & Caddyfile Concepts, [S7.1](https://caddyserver.com/docs/caddyfile/directives/redir) · [S7.2](https://caddyserver.com/docs/caddyfile/concepts) | Not stated on the page (copyright 2026) | 8 Dec 2026 |
| S8: Ubuntu Server Documentation, Firewall (UFW) & Obtain TLS certificates, [S8.1](https://documentation.ubuntu.com/server/how-to/security/firewalls/) · [S8.2](https://documentation.ubuntu.com/server/how-to/security/obtain-tls-certificates/) | Not stated on the page (copyright 2026) | 8 Dec 2026 |
| S9: Let's Encrypt Documentation, How It Works & Challenge Types, [S9.1](https://letsencrypt.org/how-it-works/) · [S9.2](https://letsencrypt.org/docs/challenge-types/) | How It Works: 2 Aug 2025; Challenge Types: 12 Feb 2026 | 8 Dec 2026 |
| S10: Let's Encrypt Documentation, Profiles & FAQ, [S10.1](https://letsencrypt.org/docs/profiles/) · [S10.2](https://letsencrypt.org/docs/faq/) | Profiles: 4 Oct 2026; FAQ: 28 Apr 2025 | 8 Dec 2026 |
| S11: Let's Encrypt Documentation, Rate Limits & Staging Environment, [S11.1](https://letsencrypt.org/docs/rate-limits/) · [S11.2](https://letsencrypt.org/docs/staging-environment/) | Rate Limits: 5 Aug 2026; Staging: 10 Apr 2026 | 8 Dec 2026 |
| S12: RFC Editor, RFC 2606, RFC 5737, RFC 3849, [S12.1](https://www.rfc-editor.org/rfc/rfc2606) · [S12.2](https://www.rfc-editor.org/rfc/rfc5737) · [S12.3](https://www.rfc-editor.org/rfc/rfc3849) | RFC 2606: Jun 1999; RFC 5737: Jan 2010; RFC 3849: Jul 2004 | 8 Dec 2026 |
| S13: Ubuntu Changelogs (official), Package listing `caddy` (`universe`), [S13](https://changelogs.ubuntu.com/changelogs/pool/universe/c/caddy/) | Latest 24.04 branch `caddy_2.6.2-6ubuntu0.24.04.3/` dated 21 Jul 2025 | 8 Dec 2026 |
| S14: Ubuntu Changelogs (official), Package listing `nginx` (`main`), [S14](https://changelogs.ubuntu.com/changelogs/pool/main/n/nginx/) | Latest 24.04 branch `nginx_1.24.0-2ubuntu7.21/` dated 20 Nov 2026 | 8 Dec 2026 |
| S15: Ubuntu Changelogs (official), Package listing `python-certbot` (`universe`), [S15](https://changelogs.ubuntu.com/changelogs/pool/universe/p/python-certbot/) | 24.04 branch `python-certbot_2.9.0-1/` (15 Feb 2024); `2.9.0-1.1/` (24 Jul 2024) | 8 Dec 2026 |
| S16: EFF Certbot Instructions (Nginx on Linux/snap), [S16](https://certbot.eff.org/instructions?ws=nginx&amp;os=snap) | Not stated on the page | 8 Dec 2026 |
| S17: Nginx Official Docs (`ngx_http_proxy_module`), `curl` Manpage, `getent(1)`, [S17.1](https://nginx.org/en/docs/http/ngx_http_proxy_module.html) · [S17.2](https://curl.se/docs/manpage.html) · [S17.3](https://man7.org/linux/man-pages/man1/getent.1.html) | Not stated on the page | 8 Dec 2026 |

## Frequently asked questions {#s10}

:::faq
? Why does this guide choose Caddy over Nginx and Certbot as the primary path?
Caddy is friendlier for beginners on Ubuntu 24.04 because a reverse proxy takes just a few lines in the Caddyfile. It automatically obtains ACME certificates, redirects HTTP to HTTPS with status 308, and renews certificates in the background without installing Certbot or a separate timer. Nginx with Certbot remains a solid alternative.

? Why must port 80 stay open in UFW when the site already uses HTTPS on port 443?
Port 80 remains necessary for two practical reasons. First, the Let's Encrypt HTTP-01 domain validation challenge only runs over port 80 during both issuance and renewal. Second, visitors who type a bare domain arrive on port 80 first, allowing Caddy to automatically redirect their request to HTTPS on port 443.

? How does Caddy renew TLS certificates automatically and when does renewal start?
Caddy manages certificate renewal inside the caddy.service daemon without a separate cron job or Certbot timer. Using its default renewal_window_ratio of 0.3333, Caddy begins renewing a 90-day certificate when 30 days or less remain, or follows the issuer's ACME Renewal Information window, without dropping active user connections.

? How do I avoid hitting Let's Encrypt rate limits while testing or troubleshooting?
Let's Encrypt enforces production limits, including 5 certificates per exact set of identifiers every 7 days and 5 authorization failures per identifier per hour as of August 5, 2026. During repeated tests, point Caddy's global acme_ca option to the Let's Encrypt staging endpoint first, then remove it before going live.
:::

This changes quickly; check official sources for your installed version.
