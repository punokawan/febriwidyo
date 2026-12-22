---
title: Automated Pull Request Bug and Secret Leak Reviewer in GitHub Actions
lead: Add a pull request reviewer in GitHub Actions that runs static filters first, uses minimal permissions, and asks AI to review only small diffs and secret leaks.
heroAlt: A coral laptop showing two columns of code blocks, a small robot with a magnifier inspecting a coral beetle on a code card, and a coral key held safely in a glass dome.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to K8
nextText: Next: customer review triage with the Batch API.
nextBtn: Read K8
nextHref: slug:usulan-k8
---

:::quick
## Quick summary

1. Run the secret scanner (gitleaks) and static filters first. Call AI only for small diffs.
2. Give the workflow minimal permissions, and do not use pull_request_target to review code from forks.
3. Use the gitleaks git command (not detect or protect), and fetch-depth 0 so history is scanned too.
:::

Pull requests often bring two problems: small bugs and secrets that were committed by accident. An automated reviewer can catch both before merging. All versions and options below were checked on Dec 20, 2026 and change quickly, so check each action's README before you set it up.

## Order: static filters, then the secret scanner, then AI {#s1}

1. **Static filters** (linters, tests) run first because they are free and deterministic.
2. **The secret scanner** checks the commit history.
3. **AI** reviews only a small diff, not the whole repository.

For gitleaks, the CLI commands are now gitleaks git and gitleaks dir. The detect and protect commands have been deprecated since v8.19.0 (latest release checked: v8.30.1, Mar 21, 2026).

![Three stations on a glass track: a code computer labeled Static checks, a glass dome holding a coral key labeled Secret scan, and a small robot with a magnifier labeled AI review, with a gold arrow pointing right.](resep7-2.webp)

## An example workflow and its options {#s2}

The example below follows the gitleaks-action README (checked Dec 20, 2026). The README uses actions/checkout@v6 and gitleaks/gitleaks-action@v3 (release v3.0.0, May 30, 2026, Node 24). The latest checkout version checked is v7.0.1 (Jul 20, 2026), so use @v7 unless you follow the README example.

```yaml
name: secret-scan
on: [pull_request]
permissions:
  contents: read
jobs:
  gitleaks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - uses: gitleaks/gitleaks-action@v3
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          GITLEAKS_ENABLE_COMMENTS: false
          GITLEAKS_LICENSE: ${{ secrets.GITLEAKS_LICENSE }}
```

- **fetch-depth: 0:** the default checkout fetches only 1 commit, so history is not scanned without this option.
- **GITLEAKS_LICENSE:** required for organization accounts, not for personal accounts.
- **permissions:** start with contents: read so the token stays read-only. This is the author's suggestion, not from the gitleaks-action README. Because gitleaks-action uses GITHUB_TOKEN to post PR comments by default (GITLEAKS_ENABLE_COMMENTS defaults to true), this example sets it to false to stay read-only; read findings in the job log. If you want automatic PR comments, turn it back on and add pull-requests: write.

![A file card labeled Workflow file holding lines of code, and one small gold key inside a glass dome, with a board labeled Read-only token.](resep7-3.webp)

## Be careful with pull requests from forks {#s3}

Checkout v7.0.1 refuses by default to check out PR code from forks on the pull_request_target and workflow_run triggers, unless you set allow-unsafe-pr-checkout: true. Do not turn that on to review fork code. Do not use pull_request_target to review code from forks, because foreign code could reach your repository's secrets.

## How to check your reviewer {#s4}

1. Open a test pull request containing a fake key and make sure the scanner fails.
2. Make sure the job runs with minimal permissions in the Actions tab.
3. Check that history is scanned too (fetch-depth: 0).
4. Make sure AI receives only the diff, not secret files.

![A card labeled Test PR with a small green badge, a glass gate with a coral key and a cross mark, and boards labeled Fake key blocked and Checks pass.](resep7-4.webp)

## Notes that change the decision {#s5}

- Action versions change fast. Check the gitleaks-action and actions/checkout READMEs before you set up.
- A secret that has leaked must be rotated, not just removed from the code.

## Sources and attribution {#s6}

Official documentation (checked Dec 20, 2026).

- [github.com/gitleaks/gitleaks-action: README](https://github.com/gitleaks/gitleaks-action)
- [github.com/actions/checkout](https://github.com/actions/checkout)
- [github.com/gitleaks/gitleaks](https://github.com/gitleaks/gitleaks)
- [GitHub Actions: Workflow syntax (permissions)](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)

## FAQ {#faq}

:::faq
? Which gitleaks command should I use now?
Use gitleaks git to scan history and gitleaks dir for directories. The detect and protect commands have been deprecated since v8.19.0. Check the gitleaks releases page for the latest version before adding it to a workflow.
? Why does fetch-depth need to be 0?
The default checkout fetches only 1 commit. With fetch-depth 0, the full history is fetched so gitleaks can scan secrets that were ever committed, not just the latest version.
? Is GITLEAKS_LICENSE required?
It is required for organization accounts and not needed for personal accounts, according to the gitleaks-action README (checked Dec 20, 2026). Store it as a repository secret, do not write it directly in the workflow file.
? Is it safe to review fork PRs with pull_request_target?
Better not to. That trigger runs with access to repository secrets, so foreign code could abuse it. Checkout v7.0.1 already refuses by default to check out fork PR code on that trigger.
:::
