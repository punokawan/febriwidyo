---
title: Secure a New VPS in 10 Minutes (SSH Key, Firewall, Updates)
lead: A 10-minute checklist to secure a new Ubuntu VPS: add an Ed25519 SSH key, disable password login, enable the UFW firewall, and verify automatic updates.
heroAlt: Illustration of a new VPS server protected by three layers: an SSH key, a port 22 firewall gate, and automatic updates.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to F10
nextText: When you are done, continue to F10: Safe API Key Habits: Store, Limit, Rotate If Leaked.
nextBtn: Back to the first step
nextHref: #s1
---

:::quick
## Quick summary

1. Use an Ed25519 SSH key and a non-root sudo account.
2. Allow the SSH port before enabling UFW.
3. Check automatic security updates rather than assuming the VPS image configured them.
:::

This checklist targets a new Ubuntu 24.04 LTS VPS with SSH on port 22. Ten minutes is a working estimate, not a package upgrade time guarantee.

## Before you start: keep one session open {#s1}

Have the VPS IP, initial access, and provider recovery console ready. Keep your original session open until fresh logins succeed after all changes. Replace VPS_IP with your server IP. Never share the private key. If id_ed25519 already exists on your laptop, reuse it or choose a new filename instead of overwriting it.

![Four-step diagram showing how to test SSH key login in a second terminal while keeping the first session open.](t12-2.webp)

## 5 practical steps to secure a new VPS {#s2}

### 1. Generate a key on your laptop

**Location and account: local laptop, your personal terminal account.** Generate the key locally so the private key stays on your device. Enter a passphrase when prompted to protect it.

```
ssh-keygen -t ed25519 -C "vps-builder"
```

### 2. Prepare a sudo account and copy the public key

**Location and account: Ubuntu 24.04 VPS, the provider's initial root session.** Run this only if deploy does not exist, so routine administration can use a separate account.

```
adduser deploy
usermod -aG sudo deploy
```

**Location and account: local laptop, your personal account.** Copy only the public key, then prove deploy can log in using it and run sudo; sudo may request the deploy account password.

```
ssh-copy-id -i ~/.ssh/id_ed25519.pub deploy@VPS_IP
ssh -t -o PreferredAuthentications=publickey -o PasswordAuthentication=no deploy@VPS_IP "sudo whoami"
```

Stop if key login fails or sudo does not print root. The -t option provides a terminal for sudo's password prompt.

If your provider has already disabled password login, install the deploy public key through the provider web console or an initial account that still has access; ssh-copy-id cannot connect using a password that has been disabled.

### 3. Disable password and root SSH login

[Ubuntu OpenSSH](https://documentation.ubuntu.com/server/how-to/security/openssh-server/) and [sshd_config](https://man.openbsd.org/sshd_config) (checked Dec 10, 2026), describe how the first value read takes precedence. Inspect earlier configuration files, including 00-\*.conf; naming a file 01-hardening.conf cannot override an earlier directive or every special Match rule.

**Location and account: Ubuntu 24.04 VPS, deploy with sudo.** A separate file keeps custom rules easy to find. The && chain prevents a restart if syntax validation fails.

```
sudo tee /etc/ssh/sshd_config.d/01-hardening.conf > /dev/null <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
EOF
sudo sshd -t && sudo systemctl restart ssh.service
```

### 4. Enable UFW after allowing SSH

**Location and account: Ubuntu 24.04 VPS, deploy with sudo.** Allowing SSH first prevents the firewall from blocking new sessions. If SSH uses another port, change the rule before enable and adjust login commands.

```
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw enable
sudo ufw status verbose
```

These rules target a new server without public applications. Open application ports deliberately when needed. The provider's own firewall must also allow SSH.

![UFW firewall diagram blocking unknown incoming ports while allowing only TCP port 22 for SSH.](t12-3.webp)

### 5. Update packages and check automatic updates

**Location and account: Ubuntu 24.04 VPS, deploy with sudo.** Updating installs current packages; reading the configuration checks whether automatic updates are configured.

```
sudo apt update && sudo apt upgrade -y
cat /etc/apt/apt.conf.d/20auto-upgrades
```

According to [Ubuntu Automatic updates](https://ubuntu.com/server/docs/how-to/software/automatic-updates) (checked Dec 10, 2026), Update-Package-Lists and Unattended-Upgrade should both be "1". If the file is missing or values differ, finish configuring unattended-upgrades before marking this step complete. Logs live in /var/log/unattended-upgrades.

## How to verify your setup {#s3}

**Location and account: local laptop, a second terminal under your personal account.** Test fresh connections so an existing session cannot hide a configuration failure.

```
ssh -t -o PreferredAuthentications=publickey -o PasswordAuthentication=no deploy@VPS_IP "sudo whoami"
ssh -o PubkeyAuthentication=no -o PreferredAuthentications=password deploy@VPS_IP
```

| Step | Pass condition |
|---|---|
| Key | deploy login succeeds and sudo whoami prints root |
| Password | The second login is denied, usually Permission denied (publickey) |
| Firewall | UFW active, incoming denied, 22/tcp allowed |
| Updates | Both periodic settings show "1" |
| Recovery | Provider console remains available |

If password login still works, inspect snippet order and Match rules; keep the original session open.

## Sources and attribution {#s4}

Official documentation (checked Dec 10, 2026).

- [documentation.ubuntu.com: openssh-server](https://documentation.ubuntu.com/server/how-to/security/openssh-server/)
- [man.openbsd.org: sshd_config](https://man.openbsd.org/sshd_config)
- [documentation.ubuntu.com: firewalls](https://documentation.ubuntu.com/server/how-to/security/firewalls/)
- [ubuntu.com: automatic-updates](https://ubuntu.com/server/docs/how-to/software/automatic-updates)

## Frequently asked questions {#faq}

:::faq
? Why should you place SSH hardening rules in `/etc/ssh/sshd_config.d/` instead of editing the main file?
Ubuntu includes `/etc/ssh/sshd_config.d/*.conf` at the very top of `/etc/ssh/sshd_config`. Because OpenSSH applies the first matching directive it reads, a drop-in file like `01-hardening.conf` precedes `50-cloud-init.conf`, but cannot override directives read earlier. Keeping custom directives separate also makes local changes easier to maintain.
? How do you avoid locking yourself out when disabling SSH password authentication?
Keep your first working SSH session open throughout the entire change. After copying your Ed25519 public key and validating syntax with `sudo sshd -t`, open a second terminal to confirm key-based login and `sudo` access actually succeed. Always verify that your VPS provider web console works before closing the original session.
? Why must you run `sudo ufw allow 22/tcp` before running `sudo ufw enable`?
Enabling UFW with a default deny policy blocks every incoming port that does not have an explicit allow rule. If you enable the firewall before permitting port 22, new SSH connections will be dropped immediately. Running `sudo ufw allow 22/tcp` first keeps remote administration open as soon as the firewall activates.
? Does Ubuntu Server enable automatic security updates out of the box?
According to official Ubuntu Server documentation checked on Dec 10, 2026, `unattended-upgrades` enables automatic installation of security updates right after installation and runs once daily. Verify `/etc/apt/apt.conf.d/20auto-upgrades` shows `"1"` for both `Update-Package-Lists` and `Unattended-Upgrade`, and inspect `/var/log/unattended-upgrades` whenever you want to review applied security patches.
:::
