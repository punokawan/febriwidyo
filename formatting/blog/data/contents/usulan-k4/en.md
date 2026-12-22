---
title: Automated VPS Health Monitor That Summarizes Error Logs to Telegram
lead: A VPS monitor that checks logs deterministically first, calls AI only when errors appear, and reports a summary to Telegram with read-only permissions.
heroAlt: A coral rack server checked with a cream stethoscope with a gold chest piece, beside a coral monitor showing a heartbeat line and an alert bell inside a glass dome.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to K5
nextText: Next: a receipt and PDF invoice extractor to CSV.
nextBtn: Read K5
nextHref: slug:usulan-k5
---

:::quick
## Quick summary

1. Check logs with ordinary commands first. Call AI only when error lines exist, so cost stays small.
2. Give the bot read-only permission on logs, and send the summary to Telegram.
3. Record monitor activity to syslog with logger -p user.notice so a trace stays on the VPS without retriggering the error filter. Use logger -p user.err only to test the error trigger.
:::

Calling AI every minute to read logs is wasteful. This monitor uses ordinary checks as a filter and calls the model only when something needs explaining. Command names and options below follow official documentation checked on Dec 20, 2026.

## Order of work: deterministic first {#s1}

1. **Fetch the logs** for the last period, for example 15 minutes, with an ordinary command.
2. **Filter error lines** with grep or a priority filter. If there are no error lines, stop. No AI call.
3. **Redact and trim** the error lines: mask tokens, passwords, and other secrets, then limit the number of lines.
4. **Call AI** only when errors exist, sending the redacted and trimmed lines.
5. **Send the summary** to Telegram.

A short example script:

```bash
#!/usr/bin/env bash
set -euo pipefail
ERRORS=$(journalctl -q -p err --since "15 minutes ago" --no-pager | tail -n 50)
if [ -z "$ERRORS" ]; then exit 0; fi
logger -p user.notice "vps-monitor: errors found in the last 15 minutes"
# redact tokens and secrets in $ERRORS, send to the model for a summary, then send the result to Telegram
```

The `-q` option suppresses extra informational messages, so the variable stays empty when there are really no errors. The `-p err` filter covers levels err through emerg. The 15-minute read window deliberately matches the 15-minute timer schedule, so each run reads only the logs since the previous check. Check on your own VPS by running the command once when there are no errors.

![A clock, Timer 15m, leads to a glass cube, Deterministic Check, that branches to Healthy -> Exit or to a chain: Error, Redact, AI, and Telegram.](resep4-2.webp)

## Recording to syslog with logger {#s2}

The logger command accepts the -p option with a facility.level pair. According to the logger(1) manual page (man7.org, checked Dec 20, 2026), an example is local3.info and the default is user.notice. For the monitor's own activity notes, use user.notice:

```bash
logger -p user.notice "vps-monitor: errors found in the last 15 minutes"
```

Do not record monitor activity with user.err. The script reads err-level logs, so an err-level message of its own making would be read again on the next run and trigger repeated AI calls and Telegram messages. Use user.err only to test the error trigger manually, as in the checking section.

## Read-only permissions {#s3}

Run the script as a separate non-root user, for example vpsmon, added only to the systemd-journal group so it can read logs without write access (per systemd-journald.service(8), checked Dec 20, 2026). Do not give write access to system files, and do not give the model tools to run commands. The model only receives log text and returns a summary.

![A frosted glass cage with a gold frame surrounds a script icon, vpsmon, with three seals labeled Read-Only, No Root, and systemd-journal.](resep4-3.webp)

## How to check your monitor {#s4}

1. Run the script when there are no errors and make sure there is no Telegram message and no AI call.
2. Trigger one test error with logger -p user.err, then make sure the summary reaches Telegram. After that, make sure no second summary arrives on the next run.
3. Check that the script's user cannot write to system directories.
4. Make sure log lines are trimmed before they are sent to the model.

![A text ribbon, Bearer Token, passes through a glass press and comes out as a glass block, [REDACTED], heading into a coral pipe.](resep4-4.webp)

## Notes that change the decision {#s5}

- Logs can hold personal or secret data. Mask it before sending to an outside provider.
- Unit names and log formats differ between distributions, so adjust the commands to your VPS.

## Sources and attribution {#s6}

Official documentation (checked Dec 20, 2026).

- [man7.org: logger(1)](https://man7.org/linux/man-pages/man1/logger.1.html)
- [freedesktop.org: journalctl(1)](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html)
- [freedesktop.org: systemd-journald.service(8)](https://www.freedesktop.org/software/systemd/man/latest/systemd-journald.service.html)
- [freedesktop.org: systemd.time(7)](https://www.freedesktop.org/software/systemd/man/latest/systemd.time.html)

## FAQ {#faq}

:::faq
? Why not call AI on every check?
Because most of the time there are no errors, and model calls are billed per token. By filtering logs first with ordinary commands, AI is called only when something needs explaining, so cost and latency stay small.
? Why does the monitor record its activity with logger -p user.notice?
The -p option sets the priority as a facility.level pair. According to the logger(1) manual, the default is user.notice. The script reads err-level logs, so recording its own activity with user.err could trigger a loop. Use user.err only for manual tests. Check the manual on your system for option details.
? Should the model be allowed to run fix commands?
Preferably not. Give the model only the log text and ask for a summary. A human does the fix after reading the report, so a model mistake does not turn into an action on the server.
? How do I avoid leaking secrets through logs?
Mask tokens, email addresses, and passwords before logs go to the model. Also cut the number of lines sent. If logs are very sensitive, consider a local model or send only error counts, not the log contents.
:::
