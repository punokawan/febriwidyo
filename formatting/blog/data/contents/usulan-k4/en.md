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
3. Record monitor findings to syslog with logger -p user.err so a trace stays on the VPS.
:::

Calling AI every minute to read logs is wasteful. This monitor uses ordinary checks as a filter and calls the model only when something needs explaining. Command names and options below follow official documentation checked on Dec 18, 2026.

## Order of work: deterministic first {#s1}

1. **Fetch the logs** for the last period, for example one hour, with an ordinary command.
2. **Filter error lines** with grep or a priority filter. If there are no error lines, stop. No AI call.
3. **Call AI** only when errors exist, sending the filtered and trimmed lines.
4. **Send the summary** to Telegram.

A short example script:

```bash
#!/usr/bin/env bash
set -euo pipefail
ERRORS=$(journalctl -q -p err --since "1 hour ago" --no-pager | tail -n 50)
if [ -z "$ERRORS" ]; then exit 0; fi
logger -p user.err "vps-monitor: errors found in the last hour"
# send $ERRORS to the model for a summary, then send the result to Telegram
```

The `-q` option suppresses informational messages such as "-- No entries --", so the variable stays empty when there are no errors. Check on your own VPS by running the command once when there are no errors.

![A clock, Timer 15m, leads to a glass cube, Deterministic Check, that branches to Healthy -> Exit or to a chain: Error, Redact, AI, and Telegram.](resep4-2.webp)

## Recording to syslog with logger {#s2}

The logger command accepts the -p option with a facility.level pair. According to the logger(1) manual page (man7.org, checked Dec 18, 2026), an example is local3.info and the default is user.notice. The pair user.err is valid, so:

```bash
logger -p user.err "vps-monitor: disk almost full"
```

That way the monitor's findings are also recorded in the system log and can be searched later.

## Read-only permissions {#s3}

Run the script as a separate user that may only read logs. Do not give write access to system files, and do not give the model tools to run commands. The model only receives log text and returns a summary.

![A frosted glass cage with a gold frame surrounds a script icon, vpsmon, with seals labeled Read-Only, No Root, and journal group.](resep4-3.webp)

## How to check your monitor {#s4}

1. Run the script when there are no errors and make sure there is no Telegram message and no AI call.
2. Trigger one test error with logger -p user.err, then make sure the summary reaches Telegram.
3. Check that the script's user cannot write to system directories.
4. Make sure log lines are trimmed before they are sent to the model.

![A text ribbon, Bearer Token, passes through a glass press and comes out as a glass block, [REDACTED], heading into a coral pipe.](resep4-4.webp)

## Notes that change the decision {#s5}

- Logs can hold personal or secret data. Mask it before sending to an outside provider.
- Unit names and log formats differ between distributions, so adjust the commands to your VPS.

## Sources and attribution {#s6}

Official documentation (checked Dec 18, 2026).

- [man7.org: logger(1)](https://man7.org/linux/man-pages/man1/logger.1.html)

## FAQ {#faq}

:::faq
? Why not call AI on every check?
Because most of the time there are no errors, and model calls are billed per token. By filtering logs first with ordinary commands, AI is called only when something needs explaining, so cost and latency stay small.
? What does logger -p user.err mean?
The -p option sets the priority as a facility.level pair. According to the logger(1) manual, the default is user.notice, and user.err is valid for recording error-level messages on the user facility. Check the manual on your system for option details.
? Should the model be allowed to run fix commands?
Preferably not. Give the model only the log text and ask for a summary. A human does the fix after reading the report, so a model mistake does not turn into an action on the server.
? How do I avoid leaking secrets through logs?
Mask tokens, email addresses, and passwords before logs go to the model. Also cut the number of lines sent. If logs are very sensitive, consider a local model or send only error counts, not the log contents.
:::
