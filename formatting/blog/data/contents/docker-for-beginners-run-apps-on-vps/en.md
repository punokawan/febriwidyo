---
title: Docker for Beginners: Run Apps in Containers
lead: Beginner Docker guide for Ubuntu 24.04 VPS: install Compose v2, bind ports to 127.0.0.1 behind Caddy to avoid UFW bypass, and use non-root secrets.
heroAlt: A VPS rack holds three green containers with a small robot on top.
ctaTitle: Container locked down?
ctaText: Match your result against the final checklist before moving on to A9.
ctaBtn: Open the checklist
ctaHref: #s6
nextTitle: Continue to A9
nextText: Once the container runs and the checklist is complete, continue to A9 to limit AI agent tool permissions and check its security.
nextBtn: Review the checklist
nextHref: #s6
---

:::quick
## Quick summary
1. A8 is an optional route after A6.
2. Install Docker from its official repository.
3. Use `sudo docker` and cap logs.
4. Run the app as `10001:10001`.
5. Bind to `127.0.0.1:8080:8080`, then use Caddy.
6. Store secrets separately and include them in encrypted backups.
:::

Docker helps when an app needs a specific runtime or several services that should match across a laptop and VPS. For one simple app, A2's `systemd` approach remains enough. This guide uses a new `/opt/docker-app` project; `/opt/app` keeps running on `127.0.0.1:3000`.

## 0. Check the foundation {#s1}

### 0.1 Check the VPS foundation

Check Ubuntu 24.04, existing services, and port availability.

:::command title="VPS: as sudo user (username)"
```
# Confirm Ubuntu 24.04 LTS and check core A2-A6 services
grep PRETTY_NAME /etc/os-release
systemctl is-active app.service caddy.service vps-backup.timer

# Confirm port 8080 is free and check existing UFW status
ss -tulpn | grep -E ':3000|:8080' || true
sudo ufw status

# Check whether any conflicting distro Docker packages are installed
dpkg --get-selections docker.io docker-compose docker-compose-v2 docker-doc docker-buildx podman-docker containerd runc 2>/dev/null || true
```
:::

:::success
Expect Ubuntu 24.04, active services, and a free port `8080`. Stop if other services depend on conflicting packages.
:::

## 1. Install Docker {#s2}

### 1.1 Add the official repository

The official repository provides Engine and Compose packages.

:::command title="VPS: as sudo user (username)"
```
# Remove unofficial or conflicting packages if any are present (Docker Docs)
CONFLICTS=$(dpkg --get-selections docker.io docker-compose docker-compose-v2 docker-doc docker-buildx podman-docker containerd runc 2>/dev/null | cut -f1)
if [ -n "$CONFLICTS" ]; then
  sudo apt remove -y $CONFLICTS
fi

# Add Docker's official GPG key
sudo apt update
sudo apt install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc

# Add Docker's official apt repository in DEB822 format
sudo tee /etc/apt/sources.list.d/docker.sources > /dev/null <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF

sudo apt update
```
:::

:::success
`apt update` finishes without GPG errors; the `noble` repository is registered.
:::

### 1.2 Install Docker packages

These packages include the Compose plugin.

:::command title="VPS: as sudo user (username)"
```
# Install Docker Engine, CLI, containerd, Buildx, and Compose v2 plugin
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```
:::

:::success
Package installation finishes without errors.
:::

### 1.3 Cap daemon logs

Save this JSON with a sudo editor; merge it with any existing settings.

:::command title="VPS configuration or code /etc/docker/daemon.json, not a shell command"
```
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
```
:::

:::success
`log-opts` uses string values `10m` and `3`.
:::

### 1.4 Load logging settings

Validate JSON before a restart that may interrupt other containers.

:::command title="VPS: as sudo user (username)"
```
# Validate daemon.json syntax with Python before restarting Docker
sudo python3 -m json.tool /etc/docker/daemon.json > /dev/null

# Enable and restart Docker so log rotation applies to all new containers
sudo systemctl enable --now docker
sudo systemctl restart docker
```
:::

:::success
Validation succeeds and Docker is active; log caps apply to new containers.
:::

### 1.5 Check Engine and Compose

Check the service and its ability to run a container.

:::command title="VPS: as sudo user (username)"
```
# Verify Docker service, engine version, Compose v2 plugin, and minimal container run
sudo systemctl is-active docker
sudo docker --version
sudo docker compose version
sudo docker run --rm hello-world
```
:::

:::success
Expect `active`, version output, and a successful `hello-world` message.
:::

The `docker` group grants root-level privileges; keep using `sudo docker`. Source: [Docker post-install](https://docs.docker.com/engine/install/linux-postinstall/), reviewed 9 Dec 2026.

## 2. Build a non-root app {#s3}

### 2.1 Prepare the project and secret

Keep code separate from secrets outside Git; these placeholder commands are for initial setup only.

:::command title="VPS: as sudo user (username)"
```
# Create isolated project directory and root-only secret directory
sudo install -d -m 755 -o root -g root /opt/docker-app
sudo install -d -m 700 -o root -g root /etc/docker-app

# Create placeholder secret file readable by root and container GID 10001 only
sudo sh -c 'umask 027 && printf "%s\n" "REPLACE_WITH_APP_TOKEN" > /etc/docker-app/app_token'
sudo chown root:10001 /etc/docker-app/app_token
sudo chmod 640 /etc/docker-app/app_token

# Verify permissions without printing secret contents
sudo stat -c '%a %U:%G %n' /etc/docker-app /etc/docker-app/app_token
```
:::

:::success
Expect secret directory `700 root:root` and file `640 root:10001`; replace the placeholder using `sudo nano /etc/docker-app/app_token` without pasting its value into chat.
:::

### 2.2 Write the example app

The app reads a secret file and returns only a boolean status.

:::command title="VPS configuration or code /opt/docker-app/app.py, not a shell command"
```
#!/usr/bin/env python3
"""Minimal non-root container web app that checks a mounted Docker secret."""

from http.server import BaseHTTPRequestHandler, HTTPServer
import json
from pathlib import Path

SECRET_PATH = Path("/run/secrets/app_token")

def has_configured_secret() -> bool:
    if not SECRET_PATH.is_file():
        return False
    val = SECRET_PATH.read_text(encoding="utf-8").strip()
    return bool(val) and val != "REPLACE_WITH_APP_TOKEN"

class Handler(BaseHTTPRequestHandler):
    def do_GET(self) -> None:
        if self.path == "/health":
            payload = {"status": "ok", "secret_loaded": has_configured_secret()}
            body = json.dumps(payload).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        body = b"Hello from a hardened non-root Docker container.\n"
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, fmt: str, *args: object) -> None:
        # Log metadata only; never log secrets or authorization headers
        print(f"{self.address_string()} {fmt % args}", flush=True)

if __name__ == "__main__":
    # Bind 0.0.0.0 inside the container network namespace only;
    # host access is locked to 127.0.0.1 in compose.yaml.
    HTTPServer(("0.0.0.0", 8080), Handler).serve_forever()
```
:::

:::success
The file is saved. `/health` checks whether a value exists, not authentication or token validity with an API provider.
:::

### 2.3 Write a non-root Dockerfile

A fixed UID and GID align secret read permissions.

:::command title="VPS configuration or code /opt/docker-app/Dockerfile, not a shell command"
```
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# Create an explicit non-root UID/GID matching the host secret file group
RUN groupadd -r -g 10001 appuser \
    && useradd -r -u 10001 -g appuser -s /usr/sbin/nologin appuser

WORKDIR /app
COPY --chown=root:appuser app.py /app/app.py
RUN chmod 0644 /app/app.py

USER 10001:10001
EXPOSE 8080
CMD ["python3", "/app/app.py"]
```
:::

:::success
The file includes `USER 10001:10001` and the app user cannot write its code.
:::

![A figure with an access badge stands beside a shielded server and an open safe holding keys.](2026-12-09-a8-isi-2-nonroot-hardening-secrets-v2.webp)

## 3. Run Compose {#s4}

### 3.1 Restrict the container with Compose

Loopback prevents direct internet access; resource and filesystem limits reduce the impact of mistakes.

:::command title="VPS configuration or code /opt/docker-app/compose.yaml, not a shell command"
```
services:
  web:
    build: .
    container_name: docker-app-web
    restart: unless-stopped
    ports:
      # Bind to host loopback ONLY so Docker iptables rules do not expose port 8080 publicly
      - "127.0.0.1:8080:8080"
    read_only: true
    tmpfs:
      - /tmp:size=16m,noexec,nosuid
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    mem_limit: 256m
    cpus: "0.50"
    pids_limit: 64
    secrets:
      - app_token

secrets:
  app_token:
    file: /etc/docker-app/app_token
```
:::

:::success
Expect `127.0.0.1:8080:8080` and a file-based secret, with no token value in YAML.
:::

Docker can bypass UFW when ports are published on all interfaces; keep the loopback prefix and do not set `iptables: false`. Source: [Docker firewall](https://docs.docker.com/engine/network/packet-filtering-firewalls/), reviewed 9 Dec 2026.

### 3.2 Start and inspect the container

Check status, process identity, secret loading, and host binding.

:::command title="VPS: as sudo user (username)"
```
# Build image and start the Compose stack in detached mode
sudo docker compose -f /opt/docker-app/compose.yaml up -d --build

# Check container status, non-root identity, and local health endpoint
sudo docker compose -f /opt/docker-app/compose.yaml ps
sudo docker compose -f /opt/docker-app/compose.yaml exec web id
curl -fsS http://127.0.0.1:8080/health

# Confirm port 8080 is bound ONLY to 127.0.0.1 (never 0.0.0.0 or *)
ss -tulpn | grep 8080
```
:::

:::success
Expect `Up`, UID/GID `10001`, `secret_loaded` set to `true`, and host binding only at `127.0.0.1:8080`.
:::

![A red route goes around a firewall shield to a server. A green route passes through a padlocked gate to another server.](2026-12-09-a8-isi-1-ufw-bypass-vs-loopback-v2.webp)

## 4. Connect HTTPS and backups {#s5}

### 4.1 Add a Caddy subdomain

Append this block without replacing existing blocks; replace `container.example.com` with your subdomain whose DNS points to the VPS.

:::command title="VPS configuration or code /etc/caddy/Caddyfile, not a shell command"
```
# Append this block for the containerized app (keep your existing A4 domain block intact)
container.example.com {
	reverse_proxy 127.0.0.1:8080
}
```
:::

:::success
The new block proxies traffic to `127.0.0.1:8080`.
:::

### 4.2 Validate and reload Caddy

Validation keeps invalid configuration away from live traffic.

:::command title="VPS: as sudo user (username)"
```
# Validate Caddyfile syntax before reloading live traffic
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
systemctl is-active caddy.service
```
:::

:::success
Configuration is valid, Caddy is `active`, and your subdomain opens over HTTPS.
:::

### 4.3 Include the app in backups

Append the paths once to avoid duplicates.

:::command title="VPS: as sudo user (username)"
```
# Append Docker project config, secret, and daemon config to A5 Restic backup paths
sudo tee -a /etc/backup/paths.txt > /dev/null <<'EOF'

# Docker container app config and secrets from A8
/opt/docker-app
/etc/docker-app
/etc/docker/daemon.json
EOF

# Inspect container logs, resource usage, and overall VPS health
sudo docker compose -f /opt/docker-app/compose.yaml logs --tail 20
sudo docker stats --no-stream docker-app-web
systemctl is-active app.service caddy.service vps-backup.timer docker.service
```
:::

:::success
All three paths appear in backup inputs, logs contain no tokens, and existing services remain active.
:::

Do not copy live `/var/lib/docker` files as a raw backup; back up configuration plus consistent database dumps or volumes, then check restoration as in A5.

### 4.4 Update the image

Rebuilding fetches base-image updates; pruning removes dangling images you might still need for rollback.

:::command title="VPS: as sudo user (username)"
```
# Rebuild with latest base image security patches and recreate container
sudo docker compose -f /opt/docker-app/compose.yaml build --pull
sudo docker compose -f /opt/docker-app/compose.yaml up -d

# Remove unused dangling images to reclaim disk space
sudo docker image prune -f
sudo docker system df
```
:::

:::success
The container returns to `Up`; repeat the step 3 `/health` check before removing rollback images.
:::

![A stack of green containers connects to a gateway and a stack of backup disks.](2026-12-09-a8-isi-3-compose-caddy-backup-v2.webp)

## Final checklist {#s6}

:::checklist
- 0. Check Ubuntu 24.04, services, port 8080, UFW, and conflicting packages.
- 1. Install the official repository, Engine, Compose, and log rotation; use sudo docker.
- 2. Create /opt/docker-app, secret /etc/docker-app/app_token, app.py, and the UID/GID 10001 Dockerfile.
- 3. Run Compose with port 127.0.0.1:8080:8080, hardening, and the secret; check UID and health.
- 4. Add the Caddy subdomain, validate HTTPS, include backup paths, and review image maintenance.
- Whole checklist reviewed
:::

## Apply it with your AI agent {#agent}

:::warn
Do not paste tokens, passwords, or keys into the agent chat.
:::

:::tabs
:::tab key="ready" label="Ready to use"

Nothing to fill in: copy the whole block below as the first message to your chosen agent. It uses default values (Guided mode, beginner, project `/opt/docker-app`, secrets in `/etc/docker-app`, port `8080`, access through `sudo docker`; the agent asks for your subdomain before stage 4). After pasting, give the agent the article text. Read every command before approving it. Want to set your own environment? Choose “Fill in yourself”.

:::command title="AI agent: paste as the first message; not a shell command"
```
Help me apply this article. Ask for the full article text if missing.
My environment:
- OS and version: inspect first
- Sudo user: inspect first
- Project directory: /opt/docker-app
- Secret directory: /etc/docker-app
- Host port: 8080
- Subdomain: ask before stage 4
- Docker access mode: sudo docker
- Backup and console: inspect, then ask
- Experience: beginner
- MODE: Guided

Fixed rules:
Start with read-only checks. Summarize the environment and wait for my corrections.
Before changes, confirm backup and provider console access.
Show exact commands, impact, and rollback. Wait for my approval for every change.
Never expose secrets, change SSH/UFW, use chmod 777, or weaken security to fix errors.
Never invent output. Stop after two failed fixes and summarize for human help.
Strict mode: follow the article exactly and ask when the environment differs.
Guided mode: explain each adaptation. Quick mode: like Guided, group only read-only checks.
Experience changes explanation depth, never approval requirements.
Stages:
0. Check Ubuntu 24.04, services, port 8080, UFW, and conflicting packages.
1. Install the official repository, Engine, Compose, and log rotation; use sudo docker.
2. Create /opt/docker-app, secret /etc/docker-app/app_token, app.py, and the UID/GID 10001 Dockerfile.
3. Run Compose with port 127.0.0.1:8080:8080, hardening, and the secret; check UID and health.
4. Add the Caddy subdomain, validate HTTPS, include backup paths, and review image maintenance.
Finish with each stage marked passed, failed, pending, skipped, or manual check.
List every adaptation and compare results against success checks.
```
:::
:::
:::tab key="fill" label="Fill in yourself"

Replace every `[FILL: ...]` with your own value, then copy the whole block below as the first message to your chosen agent. Anything you leave blank or answer “not sure”, the agent checks with read-only commands. After pasting, give the agent the article text. Read every command before approving it.

| Field | Example | May be blank? |
|---|---|---|
| OS and version | Ubuntu 24.04 / not sure | Yes, the agent checks with read-only commands |
| Sudo user | `ubuntu` | Yes, the agent checks |
| Project folder | `/opt/docker-app` | Yes, blank means /opt/docker-app |
| Secret folder | `/etc/docker-app` | Yes, blank means /etc/docker-app |
| Host port | `8080` | Yes, blank means 8080 |
| Subdomain | `container.example.com` | Yes, the agent asks before stage 4 |
| Docker access mode | `sudo docker` | Yes, blank means sudo docker |
| Backup and provider console | yes / no / not sure | Yes, the agent still asks before changing anything |
| My experience | beginner / intermediate / advanced | Yes, blank means beginner |
| MODE | Strict / Guided / Fast | Yes, blank means Guided |

Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```
Help me apply this article. Ask for the full article text if missing.
My environment:
- OS and version: [FILL: OS and version]
- Sudo user: [FILL: Sudo user]
- Project directory: [FILL: Project directory]
- Secret directory: [FILL: Secret directory]
- Host port: [FILL: Host port]
- Subdomain: [FILL: Subdomain]
- Docker access mode: [FILL: Docker access mode]
- Backup and console: [FILL: Backup and console]
- Experience: [FILL: Experience]
- MODE: [FILL: MODE]

Fixed rules:
Start with read-only checks. Summarize the environment and wait for my corrections.
Before changes, confirm backup and provider console access.
Show exact commands, impact, and rollback. Wait for my approval for every change.
Never expose secrets, change SSH/UFW, use chmod 777, or weaken security to fix errors.
Never invent output. Stop after two failed fixes and summarize for human help.
Strict mode: follow the article exactly and ask when the environment differs.
Guided mode: explain each adaptation. Quick mode: like Guided, group only read-only checks.
Experience changes explanation depth, never approval requirements.
Stages:
0. Check Ubuntu 24.04, services, port 8080, UFW, and conflicting packages.
1. Install the official repository, Engine, Compose, and log rotation; use sudo docker.
2. Create /opt/docker-app, secret /etc/docker-app/app_token, app.py, and the UID/GID 10001 Dockerfile.
3. Run Compose with port 127.0.0.1:8080:8080, hardening, and the secret; check UID and health.
4. Add the Caddy subdomain, validate HTTPS, include backup paths, and review image maintenance.
Finish with each stage marked passed, failed, pending, skipped, or manual check.
List every adaptation and compare results against success checks.
```
:::
:::
:::

:::success
The agent starts by summarizing your environment and mode, checks the server with read-only commands, labels any adaptation of the article, and asks for specific confirmation before every system-changing step. If a result differs or an error occurs, it runs read-only checks, proposes a fix, and waits for your confirmation.
:::

## Sources and review date {#s8}

| Source | Published/updated | Reviewed |
|---|---|---|
| Docker Docs, *Install Docker Engine on Ubuntu*, [docs.docker.com/engine/install/ubuntu/](https://docs.docker.com/engine/install/ubuntu/) | Not stated on the page (example version on page: `29.10.x` branch for `noble`) | 9 Dec 2026 |
| Docker Docs, *Linux post-installation steps for Docker Engine*, [docs.docker.com/engine/install/linux-postinstall/](https://docs.docker.com/engine/install/linux-postinstall/) | Not stated on the page | 9 Dec 2026 |
| Docker Docs, *Docker Engine security*, [docs.docker.com/engine/security/](https://docs.docker.com/engine/security/) | Not stated on the page | 9 Dec 2026 |
| Docker Docs, *Packet filtering and firewalls*, [docs.docker.com/engine/network/packet-filtering-firewalls/](https://docs.docker.com/engine/network/packet-filtering-firewalls/) | Not stated on the page | 9 Dec 2026 |
| Docker Docs, *Port publishing*, [docs.docker.com/engine/network/port-publishing/](https://docs.docker.com/engine/network/port-publishing/) | Not stated on the page | 9 Dec 2026 |
| Docker Docs, *Rootless mode* & *Troubleshooting*, [docs.docker.com/engine/security/rootless/](https://docs.docker.com/engine/security/rootless/) · [docs.docker.com/engine/security/rootless/troubleshoot/](https://docs.docker.com/engine/security/rootless/troubleshoot/) | Not stated on the page | 9 Dec 2026 |
| Docker Docs, *Compose file reference: Services*, *Container specification*, & *Deploy*, [docs.docker.com/reference/compose-file/services/](https://docs.docker.com/reference/compose-file/services/) · [docs.docker.com/reference/compose-file/container-spec/](https://docs.docker.com/reference/compose-file/container-spec/) · [docs.docker.com/reference/compose-file/deploy/](https://docs.docker.com/reference/compose-file/deploy/) | Not stated on the page | 9 Dec 2026 |
| Docker Docs, *Manage secrets securely in Docker Compose*, [docs.docker.com/compose/how-tos/use-secrets/](https://docs.docker.com/compose/how-tos/use-secrets/) | Not stated on the page | 9 Dec 2026 |
| Docker Docs, *JSON File logging driver*, [docs.docker.com/engine/logging/drivers/json-file/](https://docs.docker.com/engine/logging/drivers/json-file/) | Not stated on the page | 9 Dec 2026 |
| Docker Docs, *Building best practices* (`USER`), [docs.docker.com/build/building/best-practices/](https://docs.docker.com/build/building/best-practices/) | Not stated on the page | 9 Dec 2026 |
| RFC Editor, *RFC 2606* & *RFC 5737*, [www.rfc-editor.org/rfc/rfc2606](https://www.rfc-editor.org/rfc/rfc2606) · [www.rfc-editor.org/rfc/rfc5737](https://www.rfc-editor.org/rfc/rfc5737) | RFC 2606: Jun 1999; RFC 5737: Jan 2010 | 9 Dec 2026 |

## Frequently asked questions {#s9}

:::faq
? Why are published Docker ports reachable from the internet even when UFW is enabled?
Docker routes container traffic through the `iptables` `nat` table, diverting packets before they reach the `INPUT` and `OUTPUT` chains managed by UFW. Publishing `8080:8080` therefore exposes the container publicly. Bind published ports explicitly to `127.0.0.1:8080:8080` and route external HTTPS traffic only through your Caddy reverse proxy.

? Is it safe to add a regular user to the `docker` group to avoid typing `sudo`?
Official Docker documentation warns that the `docker` group grants root-level privileges because anyone who controls the Docker daemon can mount the host `/` filesystem inside a container. On a single VPS, run commands with `sudo docker`, or consider Rootless mode when you need a daemon without full `root` rights.

? Why should Docker Compose use `secrets:` instead of `environment:` variables for sensitive values?
Environment variables are visible to every process inside a container and often leak into debug logs or `docker inspect` output. Docker Compose `secrets:` bind-mounts each secret file read-only at `/run/secrets/<name>` only for services explicitly granted access, which reduces accidental key exposure across your container stack.

? When should I use Docker instead of running an app directly with `systemd` like in A2?
Stick with `systemd` from A2 when you run a single simple app on Ubuntu's built-in runtime and want minimal overhead. Choose Docker and Compose when an app needs a pinned runtime version, bundles multiple companion services across local development and your VPS, or requires strict per-project dependency isolation.
:::
