---
title: Store Secrets and API Keys Safely on a VPS
lead: Store API keys safely on an Ubuntu 24.04 VPS: compare EnvironmentFile 600 vs encrypted systemd credentials, keep secrets out of Git, rotate keys, set caps.
heroAlt: An amber key sits inside a padlocked green glass vault attached to the side of a server.
ogAlt: An amber keycard sits inside a padlocked glass box on top of a green server.
ctaTitle: Secrets in place?
ctaText: Match your result against the 7-item final checklist before moving on to A4.
ctaBtn: Open the checklist
ctaHref: #s7
nextTitle: Continue to A4
nextText: Once your chosen setup passes its checks and the application test succeeds, continue to A4 to connect a domain and enable HTTPS through a reverse proxy. Keep secrets on the server rather than in public configuration or browser code.
nextBtn: Review the checklist
nextHref: #s7
---

:::quick
## Quick summary
1. Keep secrets out of code and Git; commit only placeholder examples.
2. Do not write secret values directly into a unit’s `Environment=` setting.
3. Choose mode-`600` `EnvironmentFile=` if the app only reads environment variables.
4. Choose `LoadCredentialEncrypted=` if the app can read credential files.
5. Revoke a leaked key first, then replace it and clean up its traces.
6. Configure least privilege, separate environments, alerts, and available spending controls.
:::

:::prereq
## Before you start

- Completed: A1 and A2.
- Access as the sudo user username and an active app.service.
- The project Git repository on your laptop.
- An API key or secret to store outside the code.
:::

Before you expose your A2 app through a public domain in A4, decide where API keys, webhook tokens, and database passwords belong. You will choose one storage method, then prepare rotation, revocation, and usage controls.

## 0. Confirm your A2 service and check your systemd version {#s1}

Continue with `app.service`, service account `app`, and sudo user `username` from A2. Ubuntu 24.04 LTS ships with systemd 255.4. The `systemd-creds` tool arrived in version 250 and `has-tpm2` in version 251. Check your server before choosing a storage method.

### 0.1 Check the service, version, and TPM2

:::command title="VPS: as sudo user (username)"
```
systemctl is-active app.service
systemctl --version | head -n 1
sudo systemd-creds has-tpm2 || true
```
:::

:::success
Expect `active`, `systemd 255 (255.4-...)`, then a TPM2 status such as `yes`, `partial`, or `no`. A `no` result does not prevent encryption using a host key. Because `|| true` masks the final exit status, read the output rather than treating a successful exit as proof of TPM2 support. If the service is inactive, resolve A2 first.
:::

## 1. Keep secrets out of source code and Git {#s2}

An `.env` file or a hardcoded key can end up in a commit by accident. Separate secrets from code and check what Git tracks before committing. Ignore rules help with untracked files; they do not erase history.

### 1.1 Add secret patterns to `.gitignore`

:::command title="Repository configuration (.gitignore), not a shell command"
```
# Local secrets and credentials: never commit
.env
.env.*
!.env.example
*.cred
*.key
*.pem
```
:::

:::success
Save these patterns in `.gitignore`. The exception allows a placeholder-only `.env.example` to be tracked. Check the result in the next step.
:::

### 1.2 Create the example and check Git

:::command title="Laptop: your own terminal, regular user account, inside your project’s Git folder"
```
printf 'API_KEY=REPLACE_WITH_YOUR_KEY\n' > .env.example
git check-ignore -v .env
git status --short
```
:::

:::success
`git check-ignore -v .env` should show the matching rule. In a clean project, this tutorial adds only `.gitignore` and `.env.example`; inspect any other changes. If `.env` is tracked or contained a committed key, revoke the key first, then address tracking and history through the incident procedure.
:::

## 2. Option 1: `EnvironmentFile=` with `600` permissions {#s3}

Choose this option if your app only accepts environment variables. Keep values outside the code in a `root:root` file with mode `600`. The service manager reads the file before starting the `User=app` process, so `app` does not need direct access to the source file. Do not put secret values directly in a unit’s `Environment=` setting. If you already stored the key in A1’s `/opt/app/.env`, move the value to `/etc/app/app.env` and delete the old file so no second copy remains.

### 2.1 Create the directory and open the secret file

:::command title="VPS: as sudo user (username)"
```
sudo install -d -m 700 -o root -g root /etc/app
sudo install -m 600 -o root -g root /dev/null /etc/app/app.env
sudo nano /etc/app/app.env
```
:::

:::success
The `/etc/app` directory should have mode `700` and `/etc/app/app.env` mode `600`, both owned by `root:root`. Enter the real value in the editor rather than a command argument. These `install` commands are for initial setup; do not repeat them during rotation because they replace the destination file.
:::

### 2.2 Content of `/etc/app/app.env`

:::command title="Secret file configuration (/etc/app/app.env), not a shell command"
```
API_KEY=REPLACE_WITH_YOUR_KEY
```
:::

:::success
Replace `REPLACE_WITH_YOUR_KEY` in the editor on the VPS. This placeholder is not a working key. Save without printing the file contents to the terminal or logs.
:::

### 2.3 Connect the file through a drop-in

:::command title="VPS: as sudo user (username)"
```
sudo mkdir -p /etc/systemd/system/app.service.d
sudo tee /etc/systemd/system/app.service.d/10-env.conf > /dev/null <<'EOF'
[Service]
EnvironmentFile=/etc/app/app.env
EOF
sudo systemctl daemon-reload
sudo systemctl restart app.service
```
:::

:::success
The service should return to active, with `EnvironmentFiles` pointing to `/etc/app/app.env`. If restart fails, inspect service errors without sharing secret values. Environment values can still reach child processes, be read by processes with the same UID, or leak through crash dumps and debug logs. Mode `600` is not encryption.
:::

Never print secrets to check the setup.

## 3. Option 2: encrypted credentials with systemd {#s4}

Choose this option if your app can read secrets from files. systemd credentials encrypts data on disk with AES256-GCM and makes it available through `$CREDENTIALS_DIRECTORY` while the service runs. Runtime files are read-only; non-swappable memory is used where supported. The secret value does not need to become an environment variable.

### 3.1 Encrypt without putting the key in shell history

:::command title="VPS: as sudo user (username)"
```
sudo install -d -m 700 -o root -g root /etc/credstore.encrypted
sudo bash -c 'systemd-ask-password -n | systemd-creds encrypt --name=api-key - /etc/credstore.encrypted/api-key'
```
:::

:::success
The prompt accepts the key without displaying it. An encrypted file should appear at `/etc/credstore.encrypted/api-key`, owned by `root:root`; do not display its contents to prove the value. Without TPM2, protection depends on `/var/lib/systemd/credential.secret`. Protect host-key backups separately from copies of the credentials.
:::

Without TPM2, encryption depends on the host key, so root access or a full disk copy containing `/var/lib/systemd/credential.secret` can allow decryption; encryption at rest also does not fix compromised application code.

### 3.2 Attach the credential to the service

:::command title="VPS: as sudo user (username)"
```
sudo mkdir -p /etc/systemd/system/app.service.d
sudo tee /etc/systemd/system/app.service.d/20-credentials.conf > /dev/null <<'EOF'
[Service]
LoadCredentialEncrypted=api-key:/etc/credstore.encrypted/api-key
EOF
sudo systemctl daemon-reload
sudo systemctl restart app.service
```
:::

:::success
The service should be active without `EXIT_CREDENTIALS` or code 243 in the journal. If it fails, check the `api-key` ID, file path, and decryption key availability. When switching fully from option 1, remove `10-env.conf` and `app.env` after confirming application support for option 2, then reload the configuration and restart.
:::

### 3.3 Read the file in your application

:::command title="Application code snippet (Python 3), not a shell command"
```
import os
from pathlib import Path

def read_secret(name: str) -> str:
    cred_dir = os.environ.get("CREDENTIALS_DIRECTORY")
    if not cred_dir:
        raise RuntimeError("CREDENTIALS_DIRECTORY is not set")
    return (Path(cred_dir) / name).read_text(encoding="utf-8").strip()

# Example usage in the application:
# api_key = read_secret("api-key")  # Never print(api_key) to logs!
```
:::

:::success
This snippet defines a secret reader without printing the value. Connect it to the application code that needs the API. The A2 web example does not use an API, so adding the drop-in alone does not prove authentication works. Test an operation that actually uses the key without logging it.
:::

| Aspect | `EnvironmentFile=` (`600`) | `LoadCredentialEncrypted=` |
|---|---|---|
| At rest | Plaintext, protected by permissions | AES256-GCM encrypted and authenticated |
| App access | Environment variable | Read-only file in `$CREDENTIALS_DIRECTORY` |
| Value inherited by child processes | Yes | Not through an environment variable |
| Suitable for | Apps limited to env vars | Apps able to read secret files |

![A padlocked envelope sits beside a glass-layered vault that holds a green key and connects to an app cube.](2026-12-08-a3-isi-1-env-vs-creds-v1.webp)

## 4. Regular rotation, leaked-key response, and spending caps {#s5}

Distinguish routine rotation of a trusted key from emergency revocation after exposure.

### 4.1 Routine rotation

1. **API provider dashboard, your account that owns the key:** create a new least-privilege key; keep the old key active during the transition.
2. **VPS, as sudo user (username):** update the secret file or encrypt the replacement using your chosen option.
3. **VPS, as sudo user (username):** restart the service so the process reads the new value.
4. **VPS, as sudo user (username):** test an application operation that uses the replacement key.
5. **API provider dashboard, your account that owns the key:** revoke the old key after confirming success.

:::success
the app uses the new key and the old one is revoked. Phased rotation reduces authentication disruption; restarting a single process does not guarantee zero downtime.
:::

### 4.2 If a key leaks

1. **API provider dashboard, your account that owns the key:** revoke the exposed key immediately, before cleaning files or commits.
2. **API provider dashboard, your account that owns the key:** create a least-privilege replacement.
3. **VPS, as sudo user (username):** install the replacement and restart the service.
4. **VPS, as sudo user (username):** remove values from configuration and logs.
5. **Git repository, your account with write access:** remove values from Git. If history must be rewritten, coordinate changed commit links and collaborator synchronization.
6. **API provider dashboard, your account that owns the key:** audit provider usage logs for the exposure window.

:::success
the old key is invalid, the replacement works, and suspicious usage has been reviewed. Deleting the key in a new commit leaves earlier values in history.
:::

### 4.3 Limit usage impact

{.where}
**API provider dashboard: your own account that owns the key**

Enable spending controls that the provider actually supports, usage alerts, and least-privilege scopes. Separate production keys from laptop experiments and test environments. Check whether a setting is a hard limit or only a notification; a notification alone does not stop usage.

:::success
you understand the available controls and have a documented revocation procedure. Check provider availability and rules; this guide does not promise every provider offers a hard cap.
:::

![A green key points into an open vault, while the old amber key sits in a separate tray beside a usage-limit gauge.](2026-12-08-a3-isi-2-rotasi-cabut-v1.webp)

This guide targets one VPS or an early project; the next section explains when to move to an outside service. Provider rules and spending caps change quickly, so check official sources.

## Beyond one VPS: when a third-party secrets service is worth it {#s5b notoc}

For one small VPS, Option 1 or Option 2 is the default. Move up only when one of the triggers below is real; otherwise you add a service, a cost, and a dependency for no gain.

| Trigger | Stay with systemd | Move up to an outside service |
|---|---|---|
| Several people or servers need the same secret | Copy the file to each server by hand | One shared place with role-based access |
| You need automatic rotation | Routine rotation by hand (step 4.1) | Some services rotate on a schedule |
| You need to know who read a secret | Provider usage logs and `journalctl` | A service with an audit log |
| You need to revoke from one place | Revoke at the provider, then edit each server | Revoke or rotate one token or secret centrally |

| Option | Type | What its official docs say (checked 9 Dec 2026) |
|---|---|---|
| Infisical | Managed service, or self-hosted | A workload logs in with a machine identity and gets a short-lived access token ([S16](https://infisical.com/docs/documentation/platform/identities/machine-identities)). Secret rotation is supported ([S16](https://infisical.com/docs/documentation/platform/secret-rotation/overview)). Audit logs are on the Pro, Advanced, and Enterprise plans ([S16](https://infisical.com/docs/documentation/platform/audit-logs)); self-hosting is documented ([S16](https://infisical.com/docs/self-hosting/overview)). |
| Doppler | Managed service | A service token gives read-only access to one config and can be revoked ([S17](https://docs.doppler.com/docs/service-tokens)). Rotated secrets need the Team or Enterprise plan ([S17](https://docs.doppler.com/docs/secrets-rotation)). |
| 1Password service accounts | Managed service (needs a 1Password account) | A token scoped to chosen vaults, with no extra server to run; you can see what it accessed in a usage report and rotate the token ([S18](https://developer.1password.com/docs/service-accounts/)). |
| OpenBao or HashiCorp Vault | Self-hosted | Clients get tokens tied to path-based policies, and audit devices log every request ([S19](https://openbao.org/docs/what-is-openbao/), [S19](https://openbao.org/docs/audit/), [S20](https://developer.hashicorp.com/vault/docs/audit)). OpenBao is under the Mozilla Public License 2.0 ([S19](https://github.com/openbao/openbao/blob/main/LICENSE)). You run and secure this server yourself. |
| Cloud secrets manager (AWS shown) | Managed service of a cloud provider | Retrieves secrets at runtime and can rotate them on a schedule; you pay for what you use, so check the pricing page ([S21](https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html)). Google Cloud and Azure offer similar services; check their own docs. |
| SOPS + age | No service: encrypted files | SOPS edits encrypted files and can encrypt with age, cloud KMS, or PGP ([S22](https://github.com/getsops/sops)); age is a file-encryption tool ([S23](https://github.com/FiloSottile/age)). It is not a service, so central revocation and access logs are not part of it. |

### The honest trade-offs

- **One first secret stays on the VPS.** Every option above still needs a token or key on the server to start with (an identity login, service token, service account token, Vault/OpenBao token, or the age private key). Keep it like Option 1 or 2: a file only root can read, loaded with `LoadCredential=` (systemd advises against environment variables for secrets, [S3](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html)). Give it the smallest rights, read-only on one project or vault, and know where to revoke it. Doppler's docs say not to use a personal or CLI token in live environments ([S17](https://docs.doppler.com/docs/service-tokens)).
- **A new dependency.** Your app now relies on that service or server being reachable and on its login still working. Decide what should happen at start-up if it is not.
- **Cost and upkeep.** Managed services have plans and limits that change; read each pricing page instead of trusting a number in an article. Self-hosting is free to download but you maintain, back up, and secure another server.

**Default recommendation (author’s opinion):** when a trigger above is true, start with a managed service you already use or your cloud provider offers. Avoid self-hosting Vault or OpenBao on a single small VPS because it adds another server to protect.

## 5. How to verify your secrets setup {#s6}

Check permissions, effective configuration, logs, and Git tracking without displaying secret values. Apply the checks for the option you chose. An `active` service alone does not prove the app can use its key.

### 5.1 Check permissions and effective configuration

:::command title="VPS: as sudo user (username)"
```
sudo stat -c '%a %U:%G %n' /etc/app /etc/app/app.env /etc/credstore.encrypted /etc/credstore.encrypted/api-key 2>/dev/null || true
systemctl show -p EnvironmentFiles -p LoadCredentialEncrypted app.service
```
:::

:::success
Used directories should be mode `700`, owned by `root:root`; the `.env` file should be mode `600`. Encrypted credentials sit in a root-only directory. systemd properties show paths or IDs, not secret values. This command suppresses missing-path errors: empty output is not proof of success. Check the paths for the option you actually installed.
:::

### 5.2 Check direct access and logs

:::command title="VPS: as sudo user (username)"
```
sudo -u app test -r /etc/app/app.env && echo "NEEDS FIX: app can read .env" || echo "SAFE: direct read denied"
sudo journalctl -u app.service -n 30 --no-pager
```
:::

:::success
For option 1, expect `SAFE: direct read denied` after confirming the file exists in step 5.1. The same message can appear if the file is missing. Review logs locally before sharing them. If a key appears, follow the incident response in step 4.
:::

### 5.3 Check tracked filenames in Git

:::command title="Laptop: your own terminal, regular user account, inside your project’s Git folder"
```
git ls-files | grep -E '(^|/)\.env($|\.)|\.cred$|\.key$|\.pem$' | grep -v '\.env\.example$' || echo "SAFE: no secret files tracked by Git"
```
:::

:::success
Expect `SAFE: no secret files tracked by Git`. Investigate any listed files and revoke exposed keys before cleaning Git. This check only matches filenames; a clean result does not prove source contents or history contain no secrets. Secret scanning adds another layer.
:::

![Three green check badges mark a repository branch icon, a padlocked file, and a log scroll.](2026-12-08-a3-isi-3-cek-kebersihan-v1.webp)

## Final checklist {#s7}

:::checklist
- 0. `app.service` from A2 is active and the systemd version is checked
- 1. `.gitignore` includes secret patterns and the `.env.example` exception; tracked files have been reviewed
- 2. Option 1 (if chosen): mode-`600` `EnvironmentFile=`, and no secret value in the unit’s `Environment=`
- 3. Option 2 (if chosen): `LoadCredentialEncrypted=`; only one option is configured for the key
- 4. Rotation and emergency revocation procedures are documented; least privilege, separate environments, alerts, and available limits have been checked
- 5. `app.service` is active, reviewed logs do not display secrets, and you have tested an application operation that uses the key
- Entire checklist reviewed before continuing to A4
:::

## Apply it with your AI agent {#agent}

:::warn
Do not paste tokens, passwords, or keys into the agent chat.
:::

:::tabs
:::tab key="ready" label="Ready to use"

Nothing to fill in: copy the whole block below as the first message to your chosen agent. It uses default values (Guided mode, beginner, service app.service from A2; the agent explains both storage options and you choose). After pasting, give the agent the article text. Read every command before approving it. Want to set your own environment? Choose “Fill in yourself”.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hi! Please help me apply this article on my own server:
"Store Secrets and API Keys Safely on a VPS".
The article uses Ubuntu 24.04 LTS as its example. My setup may differ,
so help me adapt it, and be clear about what you changed.

MY ENVIRONMENT (ready-to-use values; nothing to fill in. "Check it
yourself" means: check with read-only commands, and ask me when in
doubt.)
- OS and version: check it yourself
- Sudo user: check it yourself
- App service name (from A2): app.service
- Storage option: explain both, then I choose
- How my app reads the key: check it yourself, then ask me
- Key provider (name only): ask me
- Project uses Git: ask me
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
- Never, unless I ask in writing after you explain the risk: put a
  secret value in a unit's Environment= setting, a command
  argument, or shell history; bind to 0.0.0.0; change or disable
  the firewall; run the service as root or the sudo user; use
  chmod 777; change SSH config; or run downloaded scripts
  (curl | sh).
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
- I type secret values myself, in the editor or the password
  prompt. Use one storage option for the same key, not both. If a
  key may have leaked, tell me to revoke it first at the provider.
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
   main reference. Check my server with read-only commands (for example systemctl is-active app.service, systemctl --version) and compare with my environment above.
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

Stages, in the article's order. Stages 2 and 3 change the system, so
the confirmation rule applies at every step.
0. Check A2 app.service, the systemd version, and TPM2 support.
1. Use the article's exact .gitignore and .env.example patterns.
   REPLACE_WITH_YOUR_KEY stays a marker, never a key in chat.
   Check Git tracking; revoke an exposed key first.
2. EnvironmentFile= option: choose it if the app needs env vars.
   Use /etc/app/app.env as 600 root:root in a mode-700 directory,
   and /etc/systemd/system/app.service.d/10-env.conf.
   I enter secrets locally myself without you seeing them.
   Ask approval for daemon-reload and restarting app.service.
3. LoadCredentialEncrypted= option: choose it if the app can read
   files. Use systemd-creds encrypt --name=api-key exactly as
   documented and /etc/credstore.encrypted/api-key.
   Write /etc/systemd/system/app.service.d/20-credentials.conf.
   Use the exact CREDENTIALS_DIRECTORY reader in the article;
   ask approval for daemon-reload and restarting app.service.
   Select one option for the same key, not both.
4. Explain routine rotation, leak revocation, and spend controls.
   I perform provider-console steps myself; do not alter provider
   accounts or create keys without my approval.
   Routine rotation: install the new key, restart after approval,
   test, then revoke the old key. For a leak, revoke first.
5. Check permission metadata, effective settings, logs, and Git.
   Never read secret values. Clean tracked filenames do not prove
   that all contents or history are free of secrets.

Optional section "Beyond one VPS" (not numbered): explain it only if
I ask. Do not sign up for, install, or connect any outside secrets
service; for one small VPS, stay with Option 1 or 2.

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
| App service name (from A2) | `app.service` | Yes, blank means app.service |
| Storage option | 1 / 2 / not sure | Yes, blank means explain both first |
| How my app reads the key | environment variable / secret file / not sure | Yes |
| Key provider (name only) | OpenAI / Anthropic / other | Yes |
| Project uses Git | yes / no | Yes, then the agent asks before stage 1 |
| Snapshot or backup exists | yes / no / not sure | Yes, the agent still asks before changing anything |
| Provider web console access | yes / no / not sure | Yes |
| My experience | beginner / intermediate / advanced | Yes, blank means beginner |
| MODE | Strict / Guided / Fast | Yes, blank means Guided |

Never put passwords, tokens, or keys in any field.

:::command title="AI agent: paste as the first message; not a shell command"
```
Hi! Please help me apply this article on my own server:
"Store Secrets and API Keys Safely on a VPS".
The article uses Ubuntu 24.04 LTS as its example. My setup may differ,
so help me adapt it, and be clear about what you changed.

MY ENVIRONMENT (I replaced each [FILL: ...] with my own value; never
put passwords, tokens, or keys in these fields. A field left blank,
left as [FILL: ...], or answered "not sure" means: check it yourself
with read-only commands, and ask me when in doubt.)
- OS and version: [FILL: Ubuntu 24.04 / Debian 12 / not sure]
- Sudo user: [FILL: your sudo username, e.g. ubuntu]
- App service name (from A2): [FILL: service name; blank = app.service]
- Storage option: [FILL: 1 = EnvironmentFile / 2 = encrypted credentials / not sure]
- How my app reads the key: [FILL: environment variable / secret file / not sure]
- Key provider (name only): [FILL: e.g. OpenAI / Anthropic / other; never the key itself]
- Project uses Git: [FILL: yes / no]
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
- Never, unless I ask in writing after you explain the risk: put a
  secret value in a unit's Environment= setting, a command
  argument, or shell history; bind to 0.0.0.0; change or disable
  the firewall; run the service as root or the sudo user; use
  chmod 777; change SSH config; or run downloaded scripts
  (curl | sh).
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
- I type secret values myself, in the editor or the password
  prompt. Use one storage option for the same key, not both. If a
  key may have leaked, tell me to revoke it first at the provider.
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
   main reference. Check my server with read-only commands (for example systemctl is-active app.service, systemctl --version) and compare with my environment above.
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

Stages, in the article's order. Stages 2 and 3 change the system, so
the confirmation rule applies at every step.
0. Check A2 app.service, the systemd version, and TPM2 support.
1. Use the article's exact .gitignore and .env.example patterns.
   REPLACE_WITH_YOUR_KEY stays a marker, never a key in chat.
   Check Git tracking; revoke an exposed key first.
2. EnvironmentFile= option: choose it if the app needs env vars.
   Use /etc/app/app.env as 600 root:root in a mode-700 directory,
   and /etc/systemd/system/app.service.d/10-env.conf.
   I enter secrets locally myself without you seeing them.
   Ask approval for daemon-reload and restarting app.service.
3. LoadCredentialEncrypted= option: choose it if the app can read
   files. Use systemd-creds encrypt --name=api-key exactly as
   documented and /etc/credstore.encrypted/api-key.
   Write /etc/systemd/system/app.service.d/20-credentials.conf.
   Use the exact CREDENTIALS_DIRECTORY reader in the article;
   ask approval for daemon-reload and restarting app.service.
   Select one option for the same key, not both.
4. Explain routine rotation, leak revocation, and spend controls.
   I perform provider-console steps myself; do not alter provider
   accounts or create keys without my approval.
   Routine rotation: install the new key, restart after approval,
   test, then revoke the old key. For a leak, revoke first.
5. Check permission metadata, effective settings, logs, and Git.
   Never read secret values. Clean tracked filenames do not prove
   that all contents or history are free of secrets.

Optional section "Beyond one VPS" (not numbered): explain it only if
I ask. Do not sign up for, install, or connect any outside secrets
service; for one small VPS, stay with Option 1 or 2.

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
| S1: System and Service Credentials, systemd.io, [S1](https://systemd.io/CREDENTIALS/) | Not stated on the page | 8 Dec 2026 |
| S2: systemd.exec(5), freedesktop.org, systemd 255, [S2](https://www.freedesktop.org/software/systemd/man/255/systemd.exec.html) | Not stated on the page | 8 Dec 2026 |
| S3: systemd.exec(5), freedesktop.org, systemd 262, [S3](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html) | Not stated on the page | 8 Dec 2026 |
| S4: systemd-creds(1), freedesktop.org, systemd 255, [S4](https://www.freedesktop.org/software/systemd/man/255/systemd-creds.html) | Not stated on the page | 8 Dec 2026 |
| S5: systemd-creds(1), freedesktop.org, systemd 262, [S5](https://www.freedesktop.org/software/systemd/man/latest/systemd-creds.html) | Not stated on the page | 8 Dec 2026 |
| S6: systemd.unit(5), freedesktop.org, systemd 262, [S6](https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html) | Not stated on the page | 8 Dec 2026 |
| S7: systemctl(1), journalctl(1), freedesktop.org, systemd 262, [S7.1](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html) · [S7.2](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html) | Not stated on the page | 8 Dec 2026 |
| S8: OWASP Secrets Management Cheat Sheet, [S8](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) | Copyright 2026; no edit date stated | 8 Dec 2026 |
| S9: Ubuntu 24.04 LTS (Noble Numbat) Release Notes, Ubuntu Discourse, [S9](https://discourse.ubuntu.com/t/ubuntu-24-04-lts-noble-numbat-release-notes/39890) | 11 Apr 2024 | 8 Dec 2026 |
| S10: Ubuntu Changelogs, systemd, [S10](https://changelogs.ubuntu.com/changelogs/pool/main/s/systemd/) | Package 255.4-1ubuntu8.19 update: 6 Nov 2026 | 8 Dec 2026 |
| S11: Ubuntu Server Documentation, Security suggestions; User management, [S11.1](https://documentation.ubuntu.com/server/explanation/security/security_suggestions/) · [S11.2](https://documentation.ubuntu.com/server/how-to/security/user-management/) | Copyright 2026; no edit date stated | 8 Dec 2026 |
| S12: gitignore(5), Git Official Documentation, [S12](https://git-scm.com/docs/gitignore) | Not stated on the page | 8 Dec 2026 |
| S13: chmod(1), Linux man-pages, man7.org, [S13](https://man7.org/linux/man-pages/man1/chmod.1.html) | Not stated on the page | 8 Dec 2026 |
| S14: About secret scanning, GitHub Docs, [S14](https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning) | Not stated on the page | 8 Dec 2026 |
| S15: systemd-creds(1), systemd.exec(5), Ubuntu Manpages, Noble, [S15.1](https://manpages.ubuntu.com/manpages/noble/man1/systemd-creds.1.html) · [S15.2](https://manpages.ubuntu.com/manpages/noble/man5/systemd.exec.5.html) | Unavailable; page timed out | 8 Dec 2026: additional reference; unreadable; not a sole basis for claims |
| S16: Infisical docs: machine identities; audit logs; secret rotation; self-hosting, [S16.1](https://infisical.com/docs/documentation/platform/identities/machine-identities) · [S16.2](https://infisical.com/docs/documentation/platform/audit-logs) · [S16.3](https://infisical.com/docs/documentation/platform/secret-rotation/overview) · [S16.4](https://infisical.com/docs/self-hosting/overview) | Not stated on the pages | 9 Dec 2026 |
| S17: Doppler docs: service tokens; rotated secrets, [S17.1](https://docs.doppler.com/docs/service-tokens) · [S17.2](https://docs.doppler.com/docs/secrets-rotation) | 29 May 2025; 22 Oct 2025 (page metadata) | 9 Dec 2026 |
| S18: 1Password docs: service accounts, [S18](https://developer.1password.com/docs/service-accounts/) | Not stated on the page | 9 Dec 2026 |
| S19: OpenBao docs and license, [S19.1](https://openbao.org/docs/what-is-openbao/) · [S19.2](https://openbao.org/docs/audit/) · [S19.3](https://github.com/openbao/openbao/blob/main/LICENSE) | Not stated on the pages | 9 Dec 2026 |
| S20: HashiCorp Vault docs: audit logging, [S20](https://developer.hashicorp.com/vault/docs/audit) | Not stated on the page | 9 Dec 2026 |
| S21: AWS Secrets Manager User Guide: What is Secrets Manager?, [S21](https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html) | Not stated on the page | 9 Dec 2026 |
| S22: SOPS, GitHub (getsops), [S22](https://github.com/getsops/sops) | Not stated on the page | 9 Dec 2026 |
| S23: age, GitHub (FiloSottile), [S23](https://github.com/FiloSottile/age) | Not stated on the page | 9 Dec 2026 |

## Frequently asked questions {#s10}

:::faq
? When should I use a chmod-600 `EnvironmentFile=` instead of `LoadCredentialEncrypted=`?
EnvironmentFile with 600 permissions is simple and works with almost any app that reads environment variables, but those variables can still leak to child processes or crash dumps. LoadCredentialEncrypted stores secrets encrypted at rest and exposes them only as read-only files in service memory while the unit runs.

? Does Ubuntu 24.04 LTS support `systemd-creds` and `LoadCredentialEncrypted=` out of the box?
Yes. Ubuntu 24.04 LTS Noble Numbat ships with systemd 255.4, so systemd-creds (added in version 250) along with LoadCredential and LoadCredentialEncrypted are built in. You can confirm this on your server by running systemctl --version. When a cloud VPS lacks virtual TPM2, systemd automatically uses the root-only host key in /var/lib/systemd/credential.secret.

? What is the very first thing to do if an API key is accidentally pushed to GitHub?
Your first step should be revoking the exposed key immediately in your provider dashboard, rather than trying to scrub Git history first. Any secret committed to a repository should be treated as compromised. Once revoked, generate a replacement key, deploy it to your VPS, and inspect provider logs for unauthorized usage.

? Is deleting the secret from the file and making a new commit enough to fix a leak?
Deleting a key from a file and making a new commit does not erase the secret because earlier versions stay visible in Git history. That is why any committed credential must be revoked immediately at the provider, even after you add the file pattern to .gitignore to prevent future accidental commits.
:::

This changes quickly; check official sources for your installed version.
