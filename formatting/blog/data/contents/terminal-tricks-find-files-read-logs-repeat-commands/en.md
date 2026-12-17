---
title: Terminal Tricks: Find Files, Read Logs, Repeat Commands
lead: Practical Linux terminal tricks for beginners and builders: locate files with find, filter logs using grep and journalctl, and repeat commands with Ctrl+R.
heroAlt: Porcelain illustration of a retro monitor showing the commands find, logs, and repeat, with a magnifying glass over a file card and a roll of log paper.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to F14
nextText: Once the terminal feels faster, continue to F14: Avoid API Lock-in: Plan a Backup Provider.
nextBtn: Read F14
nextHref: slug:avoid-api-lock-in-plan-a-backup-provider
---

:::quick
## Quick summary

1. Use `find` to locate files by name, modification time, or size. Use `grep` or `rg` to search text inside files.
2. Read logs with limits: `tail -n 100 -f` for plain log files, `journalctl -u name.service -n 50 --no-pager` for systemd services.
3. Repeat commands with `Ctrl+R`, `sudo !!`, and `!$`, but check the command you are about to repeat first.
:::

The commands below work on Linux and mostly on macOS too. All of them only read, so they do not change or delete files. The focus is the daily work of a builder checking a VPS or a local project, not a complete Linux administration tutorial. Checked against the official manuals on Dec 17, 2026.

## Find files and text without opening them one by one {#s1}

### `find`: search by name, time, size

**Where and which account: VPS or laptop terminal, a regular user account.** This example finds files whose names contain `.env` and that changed in the last 24 hours. Replace `/srv/myapp` with your folder.

```bash
find /srv/myapp -maxdepth 3 -type f -mtime -1 -iname "*.env*"
```

- `-iname` matches names without caring about upper or lower case.
- `-mtime -1` picks files changed less than 1 day ago.
- `-size +50M` picks files larger than 50 MB.
- `-maxdepth 3` limits depth so `find` does not scan the whole disk.

### `grep` and `rg`: search text inside files

**Where and which account: VPS or laptop terminal, a regular user account.** This example searches for `429` in code while skipping the `.git` and `node_modules` folders.

```bash
grep -rn --exclude-dir=.git --exclude-dir=node_modules "429" /srv/myapp
```

`grep` is almost always preinstalled on a fresh VPS. `rg` (ripgrep) respects `.gitignore` by default and skips binary and hidden files, so results are cleaner, but it must be installed separately.

![Three-column visual cheat sheet: Find Files with find, Find Text with grep or rg, and Read Logs with tail or journalctl.](t11-2.webp)

## Read server logs directly and with focus {#s2}

### `tail -f` for plain log files

**Where and which account: VPS terminal, an account allowed to read that log file.** This prints the last 100 lines and then keeps following new ones. Press `Ctrl+C` to stop.

```bash
tail -n 100 -f app.log
```

### `journalctl` for systemd services

**Where and which account: VPS terminal, an account allowed to read the service journal (often needs `sudo` or a specific group membership).** Replace `telegram-bot.service` with your service name.

```bash
# last 50 lines without a pager
journalctl -u telegram-bot.service -n 50 --no-pager

# only errors since 2 hours ago, follow live
journalctl -u telegram-bot.service --since "2 hours ago" -p err -f
```

| Option | What it does |
|---|---|
| `-u` | Pick a service |
| `-n 50` | Limit to the last 50 lines |
| `--since "2 hours ago"` | Start from a time window |
| `-p err` | Error level and above only |
| `-f` | Follow new log lines |
| `--no-pager` | Print directly, without opening a pager |

![Anatomy diagram of a journalctl command with the -u, --since, -p, and -n options, each with an explanatory arrow.](t11-3.webp)

## Repeat and fix commands without retyping {#s3}

- **`Ctrl+R`:** search command history. Type a fragment, press `Ctrl+R` again for the previous match, and `Enter` to run it.
- **`sudo !!`:** repeats the last command with `sudo`. Dangerous if the last command deletes or overwrites files, so press the Up arrow first to look at it.
- **`!$`:** reuses the last argument of the previous command, for example `mkdir new-project` then `cd !$`.

Opinion: get in the habit of adding `--no-pager` or a line limit when reading logs so your screen and any text you copy to an AI assistant stay short.

![Illustration of Bash history shortcuts: Ctrl+R, double exclamation mark, exclamation dollar, and the Up arrow, showing how to save keystrokes without running a dangerous command.](t11-4.webp)

## How to check the result {#s4}

**Where and which account: VPS or laptop terminal, a regular user account.** The three commands below are safe to run and show whether the patterns work on your machine.

```bash
find . -maxdepth 2 -type f -iname "*.md" | head -n 5
grep -rn --exclude-dir=.git "TODO" . | head -n 5
history | tail -n 5
```

Check that `find` shows only `.md` files up to two folder levels, that `grep` does not enter the `.git` folder, and that `history` shows the commands you just ran. Estimate: mastering these 8 to 10 patterns usually cuts a VPS bug search from a dozen minutes to under two.

## Notes that change the decision {#s5}

- Log file locations can differ between distros and inside Docker containers. Find the location with `find` before guessing.
- `sudo !!` runs the last command with administrator rights. Check the command first on a production server.
- The core `find`, `grep`, `bash`, and `journalctl` commands are very stable, but options can differ between versions. Check `man` on your own machine if results differ.

## Sources and attribution {#s6}

Official manuals (checked Dec 17, 2026).

- [man7.org: find(1)](https://man7.org/linux/man-pages/man1/find.1.html)
- [man7.org: grep(1)](https://man7.org/linux/man-pages/man1/grep.1.html)
- [man7.org: tail(1)](https://man7.org/linux/man-pages/man1/tail.1.html)
- [man7.org: bash(1)](https://man7.org/linux/man-pages/man1/bash.1.html)
- [freedesktop.org: journalctl](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html)
- [github.com: ripgrep](https://github.com/BurntSushi/ripgrep)

## FAQ {#faq}

:::faq
? When should I use find instead of grep in a Linux terminal?
Use find when you want to locate files by filename, extension, file size, or modification date inside a directory tree. Use grep or ripgrep when you need to search text patterns or error strings inside file contents. Separating both jobs keeps your queries fast and easy to read.
? How do I filter only error messages from a systemd service using journalctl?
Pass the service unit with -u, restrict priority with -p err, and add a time window using --since. For example, running journalctl -u bot.service --since "1 hour ago" -p err --no-pager prints only error lines from the past hour directly to standard output without opening an interactive pager.
? Is it always safe to run sudo !! when I forget sudo?
Running sudo !! is convenient for re-running your previous command with root privileges, yet it can cause damage if the last command modifies system files or deletes directories. Always verify what the previous command actually was by pressing the Up arrow first, especially when connected to a live VPS.
? Why do many builders install ripgrep (rg) when grep is already available?
Ripgrep automatically respects .gitignore rules, skips hidden directories like .git, and ignores binary files by default, making code searches noticeably faster and cleaner. Even so, knowing standard grep flags remains essential because grep comes preinstalled on nearly every fresh Linux server without needing any extra packages.
:::
