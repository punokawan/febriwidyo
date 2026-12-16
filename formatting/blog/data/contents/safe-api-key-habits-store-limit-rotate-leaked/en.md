---
title: Safe API Key Habits: Store, Limit, Rotate If Leaked
lead: Safe daily habits for API keys in AI projects: store keys in environment variables, restrict scope and origins, enable push protection, and rotate fast.
heroAlt: Illustration of API key security showing a .env vault, Git Push Protection gate, and key rotation icon.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to F8
nextText: When you are done, continue to F8: Save Tokens: Trim Your Context Before Sending.
nextBtn: Back to the first step
nextHref: #s1
---

:::quick
## Quick summary

1. Keep API keys in the backend environment, separate from code and Git.
2. Grant only required permissions and separate experiment keys from production.
3. Revoke a leaked key first. Deleting a line of code is insufficient.
:::

An API key is a credential for using a service under your account. Treat it like a password, including when asking AI for help.

## 4 practical habits for API keys {#s1}

### 1. Separate secrets from code

**Location and account: Linux/macOS laptop, your developer account in the Git project directory.** Exclude local files and restrict access so keys do not enter commits. These commands append rules to the existing .gitignore.

```
printf "\n.env\n.env.*\n!.env.example\n" >> .gitignore
touch .env
chmod 600 .env
```

Fill .env using a local editor without recording or sharing its values. Avoid putting real keys in commands saved to shell history.

**Location and account: Linux/macOS laptop, your developer account in the Git project directory.** Save variable names without values so others know what configuration is required. This overwrites .env.example; preserve any other variable names if a template already exists.

```
cat <<'EOF' > .env.example
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GEMINI_API_KEY=
EOF
```

An .env file does not automatically become environment variables. The application must load it through its configuration mechanism. Do not execute configuration files you do not trust. Keep keys out of frontend code; route requests through a backend. [Gemini API key guidance](https://ai.google.dev/gemini-api/docs/api-key) and [OpenAI Quickstart](https://developers.openai.com/api/docs/quickstart) (checked Dec 10, 2026).

![Comparison diagram showing exposed hardcoded API keys versus safe storage in a .env file and backend environment.](t10-2.webp)

For production, .env and file permissions alone are insufficient: restrict process access and use secret storage appropriate to your deployment environment.

### 2. Restrict permissions and separate environments

Create a project-specific key in the provider console and separate local use from production. Restrict APIs, repositories, request origins, and expiration where supported. Providers offer different controls.

For GitHub, prefer fine-grained personal access tokens when suitable, choosing specific repositories and minimum permissions. [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) provides least-privilege and rotation guidance (checked Dec 10, 2026).

[Gemini API key documentation](https://ai.google.dev/gemini-api/docs/api-key) (checked Dec 10, 2026) describes the transition toward auth keys and restrictions on unrestricted standard keys. Check current console instructions and official guidance before creating a key.

### 3. Enable secret scanning and push protection

**Location and account: GitHub web, your repository owner or administrator account.** Review repository and account security settings to enable available secret scanning and push protection. Scanning finds credentials; push protection can stop supported secret patterns before changes reach the remote. It cannot be assumed to detect every secret. Source: [GitHub Push Protection](https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection) (checked Dec 10, 2026).

### 4. Follow the emergency sequence if a key leaks

| Step | Action | Complete when |
|---|---|---|
| 1. Revoke | Disable or delete the key in the provider console | Old key is invalid |
| 2. Rotate | Issue a replacement with minimal scope and update affected services | App uses the replacement |
| 3. Audit | Review usage, charges, and exposure locations | Impact is understood and cause fixed |

![Three-step leak response flow: revoke the compromised key first, rotate to a new key, then audit usage logs.](t10-3.webp)

[GitHub Secret Scanning](https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning) (checked Dec 10, 2026), emphasizes credential revocation. Old commits can retain the key after a new commit deletes it.

## How to check your project right now {#s2}

**Location and account: Linux/macOS laptop, your developer account in the Git project directory.** These checks inspect file status without printing secret contents.

```
git check-ignore -v .env
git ls-files .env
ls -la .env
```

| Step | Expected result |
|---|---|
| git check-ignore | Shows the .gitignore rule matching .env |
| git ls-files | Empty, .env is untracked |
| ls -la | .env permissions are -rw------- |
| Review frontend | No secret key in code shipped to users |

**Location and account: Linux/macOS laptop, your developer account in the Git project directory, after revoking an exposed key.** If .env is already tracked, remove it from the index while preserving the local file.

```
git rm --cached .env
git commit -m "chore: stop tracking local env file"
```

This does not clean old history. [Git gitignore](https://git-scm.com/docs/gitignore) (checked Dec 10, 2026), explains that ignore rules do not stop tracking files already in Git.

## Sources and attribution {#s3}

Official documentation (checked Dec 10, 2026).

- [docs.github.com: about-secret-scanning](https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning)
- [docs.github.com: about-push-protection](https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection)
- [docs.github.com: managing-your-personal-access-tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)
- [ai.google.dev: api-key](https://ai.google.dev/gemini-api/docs/api-key)
- [developers.openai.com: quickstart](https://developers.openai.com/api/docs/quickstart)
- [git-scm.com: gitignore](https://git-scm.com/docs/gitignore)
- [cheatsheetseries.owasp.org: Secrets_Management_Cheat_Sheet.html](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)

## Frequently asked questions {#faq}

:::faq
? Is deleting a leaked API key in a new Git commit enough after pushing it?
No. Removing a key in a follow-up commit still leaves the exposed value readable inside earlier Git history. GitHub's official secret scanning documentation stresses that you must revoke or delete the affected credential immediately in the provider console and issue a replacement key before worrying about rewriting repository history.
? Why should AI API keys never be placed directly inside frontend or mobile client code?
Any code shipped to a web browser or mobile device can be inspected by users, allowing anyone to extract embedded keys and run charges on your account. Official Google Gemini API guidance recommends routing client requests through a backend proxy where the secret stays server-side under your control.
? How does GitHub Push Protection help solo AI builders avoid accidental leaks?
GitHub Push Protection scans commits from the command line, web UI, file uploads, and REST API before changes land in your repository. When it detects a supported API key or token pattern, it blocks the push immediately so the credential never enters public history or gets harvested by bots.
? Why should you create separate API keys for local experiments and production apps?
Using separate keys per project and environment follows the least-privilege guidance in the OWASP Secrets Management Cheat Sheet. If a local test key leaks or needs stricter scope limits, you can revoke and rotate it immediately in the provider console without breaking production bots or customer-facing services.
:::
