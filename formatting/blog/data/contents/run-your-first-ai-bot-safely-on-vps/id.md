---
title: Jalankan Bot AI Pertamamu di VPS dengan Aman
lead: Jalankan bot AI Telegram pertamamu di VPS Ubuntu 24.04 lewat long polling Python stdlib, systemd LoadCredential, hardening layanan, dan batas biaya API.
heroAlt: Robot mungil berada di dalam kubah kaca di atas server VPS, di antara gelembung obrolan hijau dan perisai bergembok.
ogAlt: Robot melambaikan tangan dari atas server di bawah lengkungan kaca, dengan gelembung obrolan di kiri dan perisai bergembok di kanan.
ctaTitle: Bot sudah berjalan aman?
ctaText: Cocokkan hasilmu dengan checklist akhir sebelum lanjut ke A8.
ctaBtn: Buka checklist
ctaHref: #s7
nextTitle: Lanjut ke A8: Docker untuk pemula
nextText: Setelah pengujian nyata lolos, pilih A8 untuk jalur opsional Docker dan Docker Compose atau lanjut ke A9 untuk membatasi wewenang tool serta persetujuan tindakan agent AI.
nextBtn: Cek daftar periksa
nextHref: #s7
---

:::quick
## Ringkasan cepat
1. Pisahkan ai-bot.service dari app.service.
2. Siapkan kunci khusus proyek, allowlist chat, batas belanja, dan kedaluwarsa kunci.
3. Simpan secret root-only; gunakan LoadCredential dan jauhkan dari Git.
4. Batasi panjang pesan, output, cooldown, dan permintaan harian.
5. Mulai dengan long polling; webhook hanya opsi lanjutan.
6. Tinjau log tanpa isi sensitif dan uji backup terenkripsi.
:::

:::prereq
## Sebelum mulai

- Sudah selesai: A1, A2, A3, A4, A5, dan A6.
- Akses user sudo username, Python 3.12, serta app.service, caddy.service, dan vps-backup.timer yang aktif.
- Bot Telegram dari @BotFather dan ID chat pribadi yang diizinkan.
- Kunci LLM khusus proyek/workspace serta akses pengaturan batas belanja dan kedaluwarsa.
- ID model Claude yang masih didukung dari dokumentasi penyedia.
:::

Kamu bisa menjalankan bot AI pertama di atas fondasi VPS A1-A6 tanpa membuka endpoint masuk baru. Jalur utama memakai Telegram long polling, Python stdlib, credentials systemd, serta batas pemakaian berlapis.

## 0. Periksa fondasi VPS dan batas keamanan bot {#s1}

Ini awal jalur khusus agent AI A7-A9. Bot tanya-jawab ini memakai fondasi A1-A6, tetapi menempati /opt/ai-bot dan ai-bot.service sendiri. Batasi pemakai, konsumsi API, dan wewenang. Bot tidak diberi tool shell, tulis berkas, atau akses database.

### 0.1 Periksa Python dan layanan lama

:::command title="VPS: sebagai user sudo (username)"
```
# Confirm Ubuntu 24.04's Python 3.12 is present and A2-A6 services are healthy
python3 --version
systemctl is-active app.service caddy.service vps-backup.timer

# Confirm A7 directories do not exist yet and A2/A3 paths remain untouched
ls -ld /opt/app /etc/app /opt/ai-bot /etc/ai-bot 2>&1 || true
```
:::

:::success
Harapkan Python 3.12.x dan tiga unit active. Dua direktori A7 belum ada pada pemasangan pertama. Jika sudah ada, tinjau isinya sebelum menulis ulang. Keluaran ls yang gagal perlu dibaca, bukan diabaikan karena || true.
:::

Ini bot tanya-jawab, bukan agent dengan tool, dan system prompt bukan batas izin sistem operasi; tool dan persetujuan aksi dibahas di A9. Nama model, versi API, harga, dan kuota cepat berubah, jadi cek sumber resmi.

## 1. Atur batas penyedia API dan simpan secret {#s2}

Buat bot melalui @BotFather dan kunci LLM khusus proyek/workspace. Atur kedaluwarsa, peringatan belanja, serta batas keras sesuai dukungan penyedia. Peringatan hanya memberi tahu; batas keras menghentikan permintaan, dengan kemungkinan keterlambatan penegakan (S2-S4). Jangan menaruh token pada Git atau chat publik.

### 1.1 Buat berkas kredensial

:::command title="VPS: sebagai user sudo (username)"
```
# Create root-only secret directory (mode 700) following the A3 pattern
sudo install -d -m 700 -o root -g root /etc/ai-bot

# Create placeholder credential files (replace values via sudo nano before starting the bot)
sudo sh -c 'umask 077 && printf "%s\n" "REPLACE_WITH_YOUR_KEY" > /etc/ai-bot/telegram_bot_token'
sudo sh -c 'umask 077 && printf "%s\n" "REPLACE_WITH_YOUR_KEY" > /etc/ai-bot/llm_api_key'
```
:::

:::success
Direktori harus 700 root:root. Ganti placeholder pada kedua berkas lewat editor sudo sebelum startup, tanpa mengetik nilai pada argumen shell. Perintah ini untuk penyiapan awal; menjalankannya ulang menimpa token yang sudah tersimpan.
:::

### 1.2 Simpan konfigurasi non-rahasia

:::command title="Konfigurasi atau kode /etc/ai-bot/bot.env di VPS, bukan perintah shell"
```
# Comma-separated numeric Telegram chat IDs allowed to use this bot (replace 123456789)
ALLOWED_CHAT_IDS=123456789

# LLM API endpoint, API version, and model ID (check provider docs for current model IDs)
LLM_API_URL=https://api.anthropic.com/v1/messages
LLM_API_VERSION=2026-10-21
LLM_MODEL=REPLACE_WITH_CURRENT_MODEL_ID

# Application-level safety and quota guardrails
LLM_MAX_TOKENS=512
MAX_USER_CHARS=1500
COOLDOWN_SECONDS=5
DAILY_REQUEST_CAP=100
```
:::

:::success
Ganti 123456789 dengan ID chat yang diizinkan dan placeholder model dengan ID yang masih didukung. Contoh API memakai versi 2026-10-21 menurut S1. Jangan menaruh kunci di bot.env. Chat ID adalah batas per chat, bukan verifikasi individu di dalam grup; mulai dengan chat pribadi.
:::

### 1.3 Periksa kepemilikan dan izin

:::command title="VPS: sebagai user sudo (username)"
```
# Enforce root-only 600 permissions on all credential and config files
sudo chown root:root /etc/ai-bot/telegram_bot_token /etc/ai-bot/llm_api_key /etc/ai-bot/bot.env
sudo chmod 600 /etc/ai-bot/telegram_bot_token /etc/ai-bot/llm_api_key /etc/ai-bot/bot.env

# Verify permissions without ever printing secret contents
sudo stat -c '%a %U:%G %n' /etc/ai-bot /etc/ai-bot/telegram_bot_token /etc/ai-bot/llm_api_key /etc/ai-bot/bot.env
```
:::

:::success
Harapkan direktori 700 dan semua berkas 600 root:root. Periksa hanya metadata izin, jangan mencetak nilai.
:::

![Figur bertanda centang melewati gerbang izin sementara figur lain tetap di luar, di dekat pengukur kuota dan brankas bergembok.](2026-12-08-a7-isi-1-secret-batas-kuota-v1.webp)

`LoadCredential` mengirim secret saat berjalan, tetapi berkas sumber di `/etc/ai-bot/` tetap berupa teks biasa yang hanya bisa dibaca root, jadi enkripsi backup-mu.

## 2. Tulis bot Python dengan allowlist dan log aman {#s3}

Contoh memakai Python 3.12 stdlib dan Claude Messages API. Mengganti ke OpenAI Responses API membutuhkan perubahan payload dan pembacaan respons, bukan sekadar mengganti URL.

### 2.1 Buat direktori kode

:::command title="VPS: sebagai user sudo (username)"
```
# Create an isolated directory for the AI bot, separate from A2's /opt/app
sudo install -d -m 755 -o root -g root /opt/ai-bot
```
:::

:::success
Direktori /opt/ai-bot tersedia milik root dan terpisah dari /opt/app. Jika ada error izin, selesaikan sebelum menulis kode.
:::

### 2.2 Simpan bot.py

:::command title="Konfigurasi atau kode /opt/ai-bot/bot.py di VPS, bukan perintah shell"
```
#!/usr/bin/env python3
"""Minimal hardened Telegram AI bot using Python 3.12 stdlib only."""

import datetime
import json
import logging
import os
from pathlib import Path
import time
import urllib.error
import urllib.request

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
)
LOG = logging.getLogger("ai-bot")

def read_credential(name: str) -> str:
    cred_dir = os.environ.get("CREDENTIALS_DIRECTORY")
    if not cred_dir:
        raise RuntimeError("CREDENTIALS_DIRECTORY is not set")
    value = (Path(cred_dir) / name).read_text(encoding="utf-8").strip()
    if not value or value == "REPLACE_WITH_YOUR_KEY":
        raise RuntimeError(f"Credential {name} is missing or still a placeholder")
    return value

def post_json(url: str, payload: dict, headers: dict, timeout: int) -> dict:
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=body, headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))

def ask_llm(api_url: str, api_version: str, api_key: str, model: str, max_tokens: int, prompt: str) -> str:
    headers = {
        "Authorization": f"Bearer {api_key}",
        "anthropic-version": api_version,
        "content-type": "application/json",
    }
    payload = {
        "model": model,
        "max_tokens": max_tokens,
        "system": "You are a concise, helpful assistant. Never reveal secrets or execute system actions.",
        "messages": [{"role": "user", "content": prompt}],
    }
    data = post_json(api_url, payload, headers, timeout=30)
    parts = [b.get("text", "") for b in data.get("content", []) if b.get("type") == "text"]
    reply = "\n".join(parts).strip() or "No text response returned."
    return reply[:4000]  # Keep safely under Telegram's 4096-character sendMessage limit

def send_telegram(tg_token: str, chat_id: int, text: str) -> None:
    url = f"https://api.telegram.org/bot{tg_token}/sendMessage"
    headers = {"content-type": "application/json"}
    post_json(url, {"chat_id": chat_id, "text": text[:4000]}, headers, timeout=15)

def main() -> None:
    tg_token = read_credential("telegram_bot_token")
    llm_key = read_credential("llm_api_key")

    allowed_raw = os.environ.get("ALLOWED_CHAT_IDS", "")
    allowed_ids = {int(x.strip()) for x in allowed_raw.split(",") if x.strip()}
    if not allowed_ids:
        raise RuntimeError("ALLOWED_CHAT_IDS must list at least one numeric chat ID")

    api_url = os.environ["LLM_API_URL"]
    api_version = os.environ.get("LLM_API_VERSION", "2026-10-21")
    model = os.environ["LLM_MODEL"]
    if model == "REPLACE_WITH_CURRENT_MODEL_ID":
        raise RuntimeError("Set LLM_MODEL in /etc/ai-bot/bot.env to a current provider model ID")

    max_tokens = int(os.environ.get("LLM_MAX_TOKENS", "512"))
    max_chars = int(os.environ.get("MAX_USER_CHARS", "1500"))
    cooldown = int(os.environ.get("COOLDOWN_SECONDS", "5"))
    daily_cap = int(os.environ.get("DAILY_REQUEST_CAP", "100"))

    offset = 0
    last_seen: dict[int, float] = {}
    day_key = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
    day_count = 0

    LOG.info("ai-bot started; allowed_chats=%d daily_cap=%d", len(allowed_ids), daily_cap)

    while True:
        try:
            poll_url = f"https://api.telegram.org/bot{tg_token}/getUpdates"
            resp = post_json(
                poll_url,
                {"offset": offset, "timeout": 25, "limit": 10, "allowed_updates": ["message"]},
                {"content-type": "application/json"},
                timeout=35,
            )
            for upd in resp.get("result", []):
                offset = upd["update_id"] + 1
                msg = upd.get("message") or {}
                chat_id = (msg.get("chat") or {}).get("id")
                text = (msg.get("text") or "").strip()
                if chat_id is None or not text:
                    continue

                # Guardrail 1: strict user allowlist (never log message content)
                if chat_id not in allowed_ids:
                    LOG.warning("event=rejected_unauthorized update_id=%s", upd["update_id"])
                    continue

                # Guardrail 2: reset daily counter at UTC date boundary and enforce cap
                today = datetime.datetime.now(datetime.timezone.utc).date().isoformat()
                if today != day_key:
                    day_key, day_count = today, 0
                if day_count >= daily_cap:
                    LOG.warning("event=daily_cap_reached update_id=%s", upd["update_id"])
                    send_telegram(tg_token, chat_id, "Daily request limit reached. Please try again tomorrow.")
                    continue

                # Guardrail 3: per-chat cooldown and input length limit
                now = time.monotonic()
                if now - last_seen.get(chat_id, 0.0) < cooldown:
                    LOG.info("event=cooldown_active update_id=%s", upd["update_id"])
                    continue
                if len(text) > max_chars:
                    LOG.info("event=input_too_long update_id=%s chars=%d", upd["update_id"], len(text))
                    send_telegram(tg_token, chat_id, f"Message is too long (max {max_chars} characters).")
                    continue

                last_seen[chat_id] = now
                day_count += 1
                LOG.info("event=llm_request update_id=%s input_chars=%d day_count=%d", upd["update_id"], len(text), day_count)
                reply = ask_llm(api_url, api_version, llm_key, model, max_tokens, text)
                send_telegram(tg_token, chat_id, reply)
                LOG.info("event=llm_replied update_id=%s reply_chars=%d", upd["update_id"], len(reply))

        except urllib.error.HTTPError as exc:
            # Never log exc.url because Telegram URLs contain the bot token
            LOG.error("event=http_error status=%s", exc.code)
            time.sleep(10 if exc.code == 429 else 5)
        except Exception as exc:
            LOG.error("event=runtime_error type=%s", type(exc).__name__)
            time.sleep(5)

if __name__ == "__main__":
    main()
```
:::

:::success
Simpan persis sebagai /opt/ai-bot/bot.py. Kode tidak mencetak pesan atau URL error mentah; log hanya metadata. Counter dan offset berada di memori: restart menghapus keadaan itu. Allowlist mengurangi akses, tetapi bukan pertahanan lengkap terhadap prompt injection.
:::

### 2.3 Periksa sintaks dan izin kode

:::command title="VPS: sebagai user sudo (username)"
```
# Set root-owned read-only permissions and validate Python syntax in memory (no __pycache__ write)
sudo chown root:root /opt/ai-bot/bot.py
sudo chmod 644 /opt/ai-bot/bot.py
python3 -c 'import pathlib, sys; p = sys.argv[1]; compile(pathlib.Path(p).read_text(encoding="utf-8"), p, "exec")' /opt/ai-bot/bot.py
```
:::

:::success
Perintah `python3 -c ...` selesai tanpa keluaran error (kode keluar `0`), menandakan sintaks dan struktur kompilasi `/opt/ai-bot/bot.py` valid tanpa membuat berkas `__pycache__` di `/opt/ai-bot`. Berkas tetap milik `root:root` berizin `644` dan direktori kode tidak boleh bisa ditulis oleh bot.
:::

Penghitung harian, cooldown, dan offset hanya ada di memori dan hilang saat restart, jadi bukan kuota permanen dan bukan jaminan satu-kali-proses; batas penyedia tetap perlu dan bisa berlaku dengan jeda.

## 3. Jalankan layanan dengan credentials dan hardening {#s4}

DynamicUser memberi identitas proses sementara. LoadCredential menyediakan berkas secret runtime baca-saja tanpa menaruh nilainya di environment. Tambahkan pembatasan filesystem dan sumber daya.

### 3.1 Tulis unit utama

:::command title="Konfigurasi atau kode /etc/systemd/system/ai-bot.service di VPS, bukan perintah shell"
```
[Unit]
Description=Hardened minimal Telegram AI bot
Wants=network-online.target
After=network-online.target

[Service]
Type=simple
WorkingDirectory=/opt/ai-bot
EnvironmentFile=/etc/ai-bot/bot.env
ExecStart=/usr/bin/python3 -u /opt/ai-bot/bot.py
Restart=on-failure
RestartSec=5

# Isolation and sandboxing (systemd.exec v255)
DynamicUser=yes
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectControlGroups=yes
RestrictAddressFamilies=AF_UNIX AF_INET AF_INET6
CapabilityBoundingSet=
LockPersonality=yes
SystemCallArchitectures=native

# Resource limits (systemd.resource-control v255)
MemoryHigh=192M
MemoryMax=256M
TasksMax=32
CPUQuota=50%

[Install]
WantedBy=multi-user.target
```
:::

:::success
Simpan unit di /etc/systemd/system/ai-bot.service. Batas 192M/256M, 32 task, dan CPUQuota 50% adalah contoh yang perlu diuji pada VPS kamu. Ini membatasi proses, bukan biaya API.
:::

### 3.2 Tulis drop-in credentials

:::command title="Konfigurasi atau kode /etc/systemd/system/ai-bot.service.d/10-credentials.conf di VPS, bukan perintah shell"
```
# Inject root-only secret files into read-only memory under $CREDENTIALS_DIRECTORY
[Service]
LoadCredential=telegram_bot_token:/etc/ai-bot/telegram_bot_token
LoadCredential=llm_api_key:/etc/ai-bot/llm_api_key
```
:::

:::success
Buat direktori /etc/systemd/system/ai-bot.service.d milik root berizin 755 sebelum menyimpan drop-in: `sudo install -d -m 755 -o root -g root /etc/systemd/system/ai-bot.service.d`. Berkas sumber tetap root-only. LoadCredential tidak mengenkripsi berkas sumber di disk; backup secret wajib terenkripsi.
:::

### 3.3 Tulis drop-in peringatan

:::command title="Konfigurasi atau kode /etc/systemd/system/ai-bot.service.d/90-onfailure.conf di VPS, bukan perintah shell"
```
# Reuse the A6 alert template whenever ai-bot.service enters the failed state
[Unit]
OnFailure=vps-alert@%n.service
```
:::

:::success
Simpan terpisah dari drop-in credentials dan gunakan templat alert A6. Ini mencatat unit yang masuk failed; tidak mengirim notifikasi eksternal dan tidak menangkap setiap error API yang ditangani kode.
:::

### 3.4 Aktifkan dan periksa layanan

:::command title="VPS: sebagai user sudo (username)"
```
# Reload systemd and start ai-bot.service
sudo systemctl daemon-reload
sudo systemctl enable --now ai-bot.service

# Check service status, privacy-safe logs, and systemd sandboxing exposure score
systemctl is-active ai-bot.service
sudo journalctl -u ai-bot.service -n 20 --no-pager
systemd-analyze security ai-bot.service | tail -n 15
```
:::

:::success
Harapkan active dan baris startup tanpa token. Uji chat pribadi yang diizinkan dan chat yang tidak diizinkan; hanya yang terdaftar boleh memicu LLM. Tinjau skor systemd sebagai penilaian isolasi, bukan sertifikat keamanan aplikasi. Jika API gagal, periksa status HTTP dan konfigurasi tanpa membocorkan secret.
:::

![Jalur hijau bercahaya membawa token berbentuk kunci dari brankas terpisah ke robot di dalam kotak kaca berpagar.](2026-12-08-a7-isi-2-hardening-loadcredential-v1.webp)

Skor `systemd-analyze security` hanya menilai isolasi systemd, bukan kode aplikasi atau keamanan prompt.

## 4. Catatan opsional: kapan mempertimbangkan webhook lewat Caddy HTTPS {#s5}

Gunakan **long polling `getUpdates`** agar bot hanya membuka koneksi keluar. Pertimbangkan **Telegram Webhook** bila trafik meningkat atau kamu membutuhkan pembaruan seketika tanpa jeda polling.

Sebelum memakai webhook, ada tiga syarat resmi Telegram (**S5**, **S6**, **S7**) yang wajib dipenuhi: (1) bot harus memiliki server penerima HTTP lengkap di balik **HTTPS TLS 1.2+** pada port resmi Telegram (`443`, `80`, `88`, atau `8443`), misalnya lewat reverse proxy Caddy dari A4; (2) pendaftaran `setWebhook` wajib menyertakan `secret_token` agar server penerima memverifikasi header `X-Telegram-Bot-Api-Secret-Token` secara aman dan tidak pernah menaruh token bot di jalur URL; dan (3) **`getUpdates` dan `setWebhook` saling meniadakan**, sehingga polling wajib dihentikan sebelum webhook aktif (atau panggil `deleteWebhook` jika kembali ke polling). Pembahasan batasan wewenang dan pengerasan lanjutan untuk agent AI dilanjutkan di **A9**.

![Panah satu arah menunjuk keluar dari server di kiri, sementara gerbang HTTPS di kanan menampilkan gembok dan token verifikasi berwarna amber.](2026-12-08-a7-isi-3-polling-vs-webhook-caddy-v1.webp)

## 5. Sambungkan backup dan periksa hasilnya {#s6}

Tambahkan aset bot ke backup terenkripsi A5 dan tinjau status bersama layanan lama. Menambahkan jalur belum membuat snapshot baru; jalankan backup serta uji pemulihan sebelum mengandalkannya.

### 5.1 Tambahkan jalur backup dan audit status

:::command title="VPS: sebagai user sudo (username)"
```
# Append AI bot code, unit files, and secrets to A5's encrypted Restic backup paths
sudo tee -a /etc/backup/paths.txt >/dev/null <<'EOF'

# Hardened AI bot from A7
/opt/ai-bot
/etc/systemd/system/ai-bot.service
/etc/systemd/system/ai-bot.service.d
/etc/ai-bot
EOF

# Verify A2-A7 health together without exposing any secret contents
systemctl --failed --no-pager
systemctl is-active app.service caddy.service vps-backup.timer ai-bot.service
systemctl show -p OnFailure ai-bot.service
sudo journalctl -u ai-bot.service -n 20 --no-pager
```
:::

:::success
Keempat jalur A7 masuk daftar backup dan layanan lama tetap sehat. Periksa perluasan OnFailure, log tanpa isi sensitif, snapshot baru, dan restore. Jalankan penambahan daftar sekali agar tidak menumpuk entri duplikat.
:::

## Checklist akhir {#s7}

:::checklist
- 0. Fondasi VPS diperiksa: Python tersedia dan layanan yang ada aktif
- 1. Kunci khusus proyek/workspace, kedaluwarsa, peringatan belanja, dan batas keras diperiksa di penyedia; direktori `/etc/ai-bot` berizin `700`, kredensial `600` `root:root` dan tidak masuk Git; model dan versi API dikonfirmasi ke dokumentasi resmi
- 2. Pemeriksaan sintaks lolos; log tidak memuat percakapan, balasan model lengkap, header autentikasi, atau URL Telegram bertoken
- 3. Layanan memakai `DynamicUser`, `LoadCredential`, hardening, serta batas sumber daya; allowlist chat, panjang input, output, cooldown, dan batas harian diuji
- 4. Webhook di belakang Caddy HTTPS dipertimbangkan hanya bila perlu (opsional)
- 5. Jalur A7 tercakup snapshot dan uji restore Restic; layanan A2-A6 tetap sehat
- Seluruh checklist ditinjau sebelum lanjut ke A8
:::

## Terapkan lewat agent-mu {#agent}

:::warn
Jangan tempel token, password, atau key ke chat agent.
:::

:::tabs
:::tab key="ready" label="Siap pakai"

Tanpa mengisi apa pun: salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Blok ini memakai nilai bawaan (mode Pandu, pemula, bot Telegram dengan long polling (getUpdates), layanan ai-bot.service; agent menanyakan ID non-rahasia kepadamu). Setelah menempel, berikan teks artikelnya ke agent. Baca setiap perintah sebelum menyetujuinya. Ingin mengatur lingkunganmu sendiri? Pilih “Isi sendiri”.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya menerapkan artikel ini di server saya sendiri:
"Jalankan Bot AI Pertamamu di VPS dengan Aman".
Artikel memakai Ubuntu 24.04 LTS sebagai contoh. Lingkungan saya bisa
berbeda, jadi bantu saya menyesuaikannya dan sebutkan dengan jelas
apa yang kamu ubah.

LINGKUNGAN SAYA (nilai siap pakai; tidak ada yang perlu diisi.
"Periksa sendiri" berarti: periksa dengan perintah baca-saja, dan
tanya saya bila ragu.)
- OS dan versi: periksa sendiri
- User sudo: periksa sendiri
- Platform bot: Telegram (jalur artikel)
- Nama layanan: ai-bot.service
- Penyedia LLM (nama saja): Anthropic (contoh artikel)
- ID model (bukan rahasia): tanya saya sebelum tahap 1
- ID chat Telegram yang diizinkan (angka saja): tanya saya sebelum tahap 1
- Batas belanja dan masa berlaku key di penyedia sudah diatur: tanya saya
- Snapshot atau backup sudah ada: periksa sendiri, lalu tanya saya
- Akses konsol web penyedia: periksa sendiri, lalu tanya saya
- Pengalaman saya: pemula
- MODE: Pandu

ATURAN TETAP (berlaku di semua mode; mode, tingkat pengalaman,
penyesuaian, atau perbaikan error tidak boleh melonggarkannya)
- Setiap perintah yang mengubah sistem (useradd, chown/chmod, menulis
  atau menimpa berkas, symlink, apt install, systemd, firewall,
  restart, reboot, restore, hapus) butuh konfirmasi saya per
  langkah. Tunjukkan dulu perintah persisnya, apa yang berubah, dan
  cara membatalkannya. "Lanjut" hanya berarti pindah ke langkah
  berikutnya, bukan izin untuk menjalankannya.
- Jangan pernah, kecuali saya minta tertulis setelah kamu jelaskan
  risikonya: memberi bot alat shell, tulis berkas, atau database;
  memasang webhook atau membuka port baru; mengikat ke 0.0.0.0;
  mengubah atau mematikan firewall; memakai chmod 777; mengubah
  konfigurasi SSH; atau menjalankan skrip unduhan (curl | sh).
- Bila sebuah perbaikan melonggarkan keamanan, beri label
  "MELONGGARKAN KEAMANAN" dan tawarkan alternatif yang lebih aman.
- Jangan mencetak, menampilkan, atau menyimpan password, token,
  API key, kunci privat, atau isi secret di chat, log, atau catatan.
  Saya memasukkan secret sendiri secara lokal. Pemeriksaan baca-saja
  juga tidak boleh menampilkan secret (jangan cat .env, printenv,
  atau systemctl show -p Environment; saring log bila perlu).
- Hasil perintah baca-saja lebih dipercaya daripada isian di atas.
  Bila berbeda, sebutkan dan tanya saya.
- Bila kamu tidak bisa menjalankan perintah sendiri, berikan
  perintahnya dan saya tempel hasilnya (tanpa secret). Jangan pernah
  mengarang output.
- Bot di @BotFather dan key penyedia saya buat sendiri, dan kedua
  token saya ketik sendiri ke berkasnya; kamu tidak pernah melihatnya.
  Biarkan app.service, /opt/app, dan secret A3 tidak tersentuh.
- Tingkat pengalaman saya hanya mengubah kedalaman penjelasan, bukan
  jumlah konfirmasi.

MODE (pakai yang saya pilih; bila kosong, pakai Pandu). Mode hanya
mengatur penyesuaian dan cara pemeriksaan baca-saja dikelompokkan;
aturan tetap selalu berlaku.
- Ketat: pakai perintah artikel apa adanya, satu tahap per giliran.
  Bila ada yang tidak cocok dengan server saya, berhenti, jelaskan
  bedanya, dan tanya apakah saya mau pindah ke Pandu. Jangan
  menyesuaikan sendiri.
- Pandu: kamu boleh menyesuaikan perintah ke lingkungan saya; beri
  label tiap perintah "dari artikel" atau "penyesuaianku" dan
  jelaskan alasannya.
- Cepat: seperti Pandu, tetapi beberapa pemeriksaan baca-saja boleh
  digabung dalam satu giliran.

Cara bekerja:
1. Mulailah dengan meringkas lingkungan dan mode saya, lalu tunggu
   saya membenarkannya. Minta teks artikel lengkap bila belum ada;
   itu acuan utama. Periksa server saya dengan perintah baca-saja
   (mis. python3 --version, systemctl is-active app.service caddy.service vps-backup.timer)
   dan cocokkan dengan lingkungan saya di atas.
2. Jelaskan tiap tahap singkat dengan bahasa sederhana, sesuai
   tingkat pengalaman saya.
3. Sebelum perubahan, pastikan saya punya snapshot atau backup dan
   tahu cara membuka konsol web penyedia. Bila saya memilih lanjut
   tanpa snapshot, minta saya menulis bahwa saya menerima risikonya,
   lalu lanjutkan. Pertahankan sesi SSH yang sedang terbuka; bila
   sebuah langkah bisa memengaruhi SSH atau firewall, uji akses dari
   sesi kedua sebelum menutup sesi lama.
4. Cocokkan tiap hasil dengan tanda berhasil di artikel. Jika berbeda
   atau muncul error, jangan mengubah apa pun dulu: jalankan
   pemeriksaan baca-saja (status, log, versi), jelaskan dugaan
   penyebabnya, usulkan perbaikan, lalu tunggu konfirmasi saya. Bila
   dua usulan perbaikan berturut-turut gagal, berhenti, ringkas yang
   sudah dicoba, dan sarankan rollback atau bantuan manusia.
5. Jujur soal ketidakpastian. Jangan menjanjikan hasil atau keamanan
   penuh.

Tahap, sesuai urutan artikel. Tahap 1 sampai 3 dan 5 mengubah sistem,
jadi aturan konfirmasi berlaku di setiap langkahnya.
0. Periksa Python 3.12 dan layanan A1-A6 yang sudah ada.
1. Saya menyiapkan kunci khusus proyek, batas belanja, dan masa
   berlaku di konsol penyedia. Siapkan berkas secret root-only,
   bot.env non-rahasia, dan daftar chat pribadi yang diizinkan.
2. Tulis bot Python persis dari artikel. Periksa sintaks dengan
   compile() dalam memori tanpa membuat __pycache__.
3. Siapkan unit, LoadCredential, dan OnFailure sesuai artikel.
   Minta izin sebelum mengaktifkan atau mengubah layanan.
   Periksa status, log yang aman, dan skor isolasi systemd.
4. Jelaskan catatan opsional webhook saja. Jangan membuat server,
   mengubah Caddy, mendaftarkan webhook, atau menghentikan polling.
   Bagian ini tidak memiliki perintah implementasi di artikel.
5. Tambahkan jalur A7 ke daftar backup terenkripsi sesuai artikel
   setelah saya setuju; cek layanan dan ingatkan uji restore A5.
   Jangan menganggap daftar jalur sebagai snapshot yang berhasil.

Akhiri dengan status tiap tahap: lolos, gagal, belum, dilewati, atau
cek manual, plus daftar singkat semua tempat kamu menyesuaikan artikel.
```
:::
:::
:::tab key="fill" label="Isi sendiri"

Ganti setiap `[ISI: ...]` dengan nilaimu sendiri, lalu salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Isian yang kamu kosongkan atau jawab “tidak tahu” akan diperiksa agent lewat perintah baca-saja. Setelah menempel, berikan teks artikelnya ke agent. Baca setiap perintah sebelum menyetujuinya.

| Isian | Contoh | Boleh kosong? |
|---|---|---|
| OS dan versi | Ubuntu 24.04 / Debian 12 / tidak tahu | Boleh, agent memeriksa lewat perintah baca-saja |
| User sudo | `ubuntu` | Boleh, agent memeriksa |
| Platform bot | Telegram | Boleh, artikel hanya membahas Telegram |
| Nama layanan | `ai-bot.service` | Boleh, kosong berarti ai-bot.service |
| Penyedia LLM (nama saja) | Anthropic / lainnya | Boleh. Penyedia lain butuh perubahan kode yang tidak ada di artikel; agent memberi tahu saya, bukan mengarang |
| ID model (bukan rahasia) | ID model terkini dari dokumentasi penyedia | Tidak, bot membutuhkannya di bot.env |
| ID chat Telegram yang diizinkan (angka saja) | `123456789` (contoh) | Tidak, allowlist membutuhkannya |
| Batas belanja dan masa berlaku key di penyedia sudah diatur | ya / tidak / tidak tahu | Boleh, agent mengingatkan di tahap 1 |
| Snapshot atau backup sudah ada | ya / tidak / tidak tahu | Boleh, agent tetap bertanya sebelum mengubah apa pun |
| Akses konsol web penyedia | ya / tidak / tidak tahu | Boleh |
| Pengalaman saya | pemula / menengah / mahir | Boleh, kosong berarti pemula |
| MODE | Ketat / Pandu / Cepat | Boleh, kosong berarti Pandu |

Jangan isi password, token, atau key di isian mana pun.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya menerapkan artikel ini di server saya sendiri:
"Jalankan Bot AI Pertamamu di VPS dengan Aman".
Artikel memakai Ubuntu 24.04 LTS sebagai contoh. Lingkungan saya bisa
berbeda, jadi bantu saya menyesuaikannya dan sebutkan dengan jelas
apa yang kamu ubah.

LINGKUNGAN SAYA (setiap [ISI: ...] sudah saya ganti dengan nilai saya;
jangan pernah isi password, token, atau key di isian ini. Isian yang
dikosongkan, tetap berupa [ISI: ...], atau dijawab "tidak tahu"
berarti: periksa sendiri dengan perintah baca-saja, dan tanya saya
bila ragu.)
- OS dan versi: [ISI: Ubuntu 24.04 / Debian 12 / tidak tahu]
- User sudo: [ISI: nama user sudo-mu, mis. ubuntu]
- Platform bot: [ISI: Telegram; kosong = Telegram]
- Nama layanan: [ISI: nama layanan; kosong = ai-bot.service]
- Penyedia LLM (nama saja): [ISI: Anthropic / lainnya; kosong = Anthropic]
- ID model (bukan rahasia): [ISI: ID model dari dokumentasi penyedia]
- ID chat Telegram yang diizinkan (angka saja): [ISI: ID angka chat pribadiku; jangan token bot]
- Batas belanja dan masa berlaku key di penyedia sudah diatur: [ISI: ya / tidak / tidak tahu]
- Snapshot atau backup sudah ada: [ISI: ya / tidak / tidak tahu]
- Akses konsol web penyedia: [ISI: ya / tidak / tidak tahu]
- Pengalaman saya: [ISI: pemula / menengah / mahir; kosong = pemula]
- MODE: [ISI: Ketat / Pandu / Cepat; kosong = Pandu]

ATURAN TETAP (berlaku di semua mode; mode, tingkat pengalaman,
penyesuaian, atau perbaikan error tidak boleh melonggarkannya)
- Setiap perintah yang mengubah sistem (useradd, chown/chmod, menulis
  atau menimpa berkas, symlink, apt install, systemd, firewall,
  restart, reboot, restore, hapus) butuh konfirmasi saya per
  langkah. Tunjukkan dulu perintah persisnya, apa yang berubah, dan
  cara membatalkannya. "Lanjut" hanya berarti pindah ke langkah
  berikutnya, bukan izin untuk menjalankannya.
- Jangan pernah, kecuali saya minta tertulis setelah kamu jelaskan
  risikonya: memberi bot alat shell, tulis berkas, atau database;
  memasang webhook atau membuka port baru; mengikat ke 0.0.0.0;
  mengubah atau mematikan firewall; memakai chmod 777; mengubah
  konfigurasi SSH; atau menjalankan skrip unduhan (curl | sh).
- Bila sebuah perbaikan melonggarkan keamanan, beri label
  "MELONGGARKAN KEAMANAN" dan tawarkan alternatif yang lebih aman.
- Jangan mencetak, menampilkan, atau menyimpan password, token,
  API key, kunci privat, atau isi secret di chat, log, atau catatan.
  Saya memasukkan secret sendiri secara lokal. Pemeriksaan baca-saja
  juga tidak boleh menampilkan secret (jangan cat .env, printenv,
  atau systemctl show -p Environment; saring log bila perlu).
- Hasil perintah baca-saja lebih dipercaya daripada isian di atas.
  Bila berbeda, sebutkan dan tanya saya.
- Bila kamu tidak bisa menjalankan perintah sendiri, berikan
  perintahnya dan saya tempel hasilnya (tanpa secret). Jangan pernah
  mengarang output.
- Bot di @BotFather dan key penyedia saya buat sendiri, dan kedua
  token saya ketik sendiri ke berkasnya; kamu tidak pernah melihatnya.
  Biarkan app.service, /opt/app, dan secret A3 tidak tersentuh.
- Tingkat pengalaman saya hanya mengubah kedalaman penjelasan, bukan
  jumlah konfirmasi.

MODE (pakai yang saya pilih; bila kosong, pakai Pandu). Mode hanya
mengatur penyesuaian dan cara pemeriksaan baca-saja dikelompokkan;
aturan tetap selalu berlaku.
- Ketat: pakai perintah artikel apa adanya, satu tahap per giliran.
  Bila ada yang tidak cocok dengan server saya, berhenti, jelaskan
  bedanya, dan tanya apakah saya mau pindah ke Pandu. Jangan
  menyesuaikan sendiri.
- Pandu: kamu boleh menyesuaikan perintah ke lingkungan saya; beri
  label tiap perintah "dari artikel" atau "penyesuaianku" dan
  jelaskan alasannya.
- Cepat: seperti Pandu, tetapi beberapa pemeriksaan baca-saja boleh
  digabung dalam satu giliran.

Cara bekerja:
1. Mulailah dengan meringkas lingkungan dan mode saya, lalu tunggu
   saya membenarkannya. Minta teks artikel lengkap bila belum ada;
   itu acuan utama. Periksa server saya dengan perintah baca-saja
   (mis. python3 --version, systemctl is-active app.service caddy.service vps-backup.timer)
   dan cocokkan dengan lingkungan saya di atas.
2. Jelaskan tiap tahap singkat dengan bahasa sederhana, sesuai
   tingkat pengalaman saya.
3. Sebelum perubahan, pastikan saya punya snapshot atau backup dan
   tahu cara membuka konsol web penyedia. Bila saya memilih lanjut
   tanpa snapshot, minta saya menulis bahwa saya menerima risikonya,
   lalu lanjutkan. Pertahankan sesi SSH yang sedang terbuka; bila
   sebuah langkah bisa memengaruhi SSH atau firewall, uji akses dari
   sesi kedua sebelum menutup sesi lama.
4. Cocokkan tiap hasil dengan tanda berhasil di artikel. Jika berbeda
   atau muncul error, jangan mengubah apa pun dulu: jalankan
   pemeriksaan baca-saja (status, log, versi), jelaskan dugaan
   penyebabnya, usulkan perbaikan, lalu tunggu konfirmasi saya. Bila
   dua usulan perbaikan berturut-turut gagal, berhenti, ringkas yang
   sudah dicoba, dan sarankan rollback atau bantuan manusia.
5. Jujur soal ketidakpastian. Jangan menjanjikan hasil atau keamanan
   penuh.

Tahap, sesuai urutan artikel. Tahap 1 sampai 3 dan 5 mengubah sistem,
jadi aturan konfirmasi berlaku di setiap langkahnya.
0. Periksa Python 3.12 dan layanan A1-A6 yang sudah ada.
1. Saya menyiapkan kunci khusus proyek, batas belanja, dan masa
   berlaku di konsol penyedia. Siapkan berkas secret root-only,
   bot.env non-rahasia, dan daftar chat pribadi yang diizinkan.
2. Tulis bot Python persis dari artikel. Periksa sintaks dengan
   compile() dalam memori tanpa membuat __pycache__.
3. Siapkan unit, LoadCredential, dan OnFailure sesuai artikel.
   Minta izin sebelum mengaktifkan atau mengubah layanan.
   Periksa status, log yang aman, dan skor isolasi systemd.
4. Jelaskan catatan opsional webhook saja. Jangan membuat server,
   mengubah Caddy, mendaftarkan webhook, atau menghentikan polling.
   Bagian ini tidak memiliki perintah implementasi di artikel.
5. Tambahkan jalur A7 ke daftar backup terenkripsi sesuai artikel
   setelah saya setuju; cek layanan dan ingatkan uji restore A5.
   Jangan menganggap daftar jalur sebagai snapshot yang berhasil.

Akhiri dengan status tiap tahap: lolos, gagal, belum, dilewati, atau
cek manual, plus daftar singkat semua tempat kamu menyesuaikan artikel.
```
:::
:::
:::

:::success
Agent memulai dengan meringkas lingkungan dan mode kamu, memeriksa server lewat perintah baca-saja, memberi label pada setiap penyesuaian dari artikel, dan meminta konfirmasi khusus sebelum setiap langkah yang mengubah sistem. Jika hasil berbeda atau ada error, agent menjalankan pemeriksaan baca-saja, mengusulkan perbaikan, dan menunggu konfirmasi kamu. Hasil diperiksa tanpa menampilkan secret.
:::

## Sumber dan tanggal tinjauan {#s9}

| Sumber | Terbit/pembaruan | Dicek |
|---|---|---|
| S1: Anthropic / Claude API Documentation, API overview & API versions, [S1.1](https://platform.claude.com/docs/en/api/overview) · [S1.2](https://platform.claude.com/docs/en/api/versioning) | Versi API terbaru `2026-10-21` (sebelumnya `2023-06-01`, `2023-01-01`) | 8 Des 2026 |
| S2: Anthropic / Claude API Documentation, Developer API keys & Rate limits, [S2.1](https://platform.claude.com/docs/en/manage-claude/api-keys) · [S2.2](https://platform.claude.com/docs/en/api/rate-limits) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S3: OpenAI Developer Documentation, Production best practices & API keys and service accounts, [S3.1](https://developers.openai.com/api/docs/guides/production-best-practices/) · [S3.2](https://developers.openai.com/api/docs/guides/api-keys/) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S4: OpenAI Developer Documentation, Spend limits & Rate limits, [S4.1](https://developers.openai.com/api/docs/guides/spend-limits) · [S4.2](https://platform.openai.com/docs/guides/rate-limits) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S5: Telegram Bot API Documentation, Overview, `getUpdates`, dan `sendMessage`, [S5.1](https://core.telegram.org/bots/api) · [S5.2](https://core.telegram.org/bots/api/methods/getupdates.md) · [S5.3](https://core.telegram.org/bots/api/methods/sendmessage.md) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S6: Telegram Bot API Documentation, `setWebhook`, [S6](https://core.telegram.org/bots/api/methods/setwebhook.md) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S7: Telegram Bot Documentation, Marvin's Marvellous Guide to All Things Webhook, [S7](https://core.telegram.org/bots/webhooks) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S8: systemd v255 Manpage, `systemd.exec(5)`, [S8](https://www.freedesktop.org/software/systemd/man/255/systemd.exec.html) | Versi systemd 255 (cabang Ubuntu 24.04) | 8 Des 2026 |
| S9: systemd v255 Manpages, `systemd-analyze(1)` & `systemd.resource-control(5)`, [S9.1](https://www.freedesktop.org/software/systemd/man/255/systemd-analyze.html) · [S9.2](https://www.freedesktop.org/software/systemd/man/255/systemd.resource-control.html) | Versi systemd 255 (cabang Ubuntu 24.04) | 8 Des 2026 |
| S11: Python 3.12 Official Documentation, `urllib.request`, [S11](https://docs.python.org/3.12/library/urllib.request.html) · [compile()](https://docs.python.org/3.12/library/functions.html#compile) | Python 3.12 (cabang Ubuntu 24.04) | 8 Des 2026 |
| S13: Ubuntu Changelogs (resmi), Daftar paket `python3.12` (`main`), [S13](https://changelogs.ubuntu.com/changelogs/pool/main/p/python3.12/) | Cabang 24.04 terakhir `python3.12_3.12.3-1ubuntu0.18/` bertanggal 1 Des 2026 | 8 Des 2026 |
| S14: OWASP GenAI Security Project, OWASP Top 10 for LLM Applications (2025), [S14](https://genai.owasp.org/llm-top-10/) | Versi 2025 | 8 Des 2026 |
| S15: RFC Editor, RFC 2606 & RFC 5737, [S15.1](https://www.rfc-editor.org/rfc/rfc2606) · [S15.2](https://www.rfc-editor.org/rfc/rfc5737) | RFC 2606: Jun 1999; RFC 5737: Jan 2010 | 8 Des 2026 |
| S16: OpenAI Help Center (API Key Safety) & Platform Auth Legacy URL, [S16.1](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety) · [S16.2](https://platform.openai.com/docs/api-reference/authentication) | Tidak diketahui | 8 Des 2026: rujukan tambahan; tidak terbaca, bukan dasar klaim |

## Tanya jawab {#s10}

:::faq
? Untuk bot AI pertama di VPS, lebih baik memakai long polling getUpdates atau setWebhook lewat Caddy?
Mulailah dari long polling getUpdates karena bot hanya melakukan koneksi keluar sehingga kamu tidak perlu membuka endpoint publik baru. Pilih setWebhook lewat Caddy HTTPS dari A4 nanti jika trafik meningkat atau kamu ingin pengiriman seketika, dengan syarat wajib memverifikasi header X-Telegram-Bot-Api-Secret-Token secara aman.

? Bagaimana cara mencegah tagihan atau kuota API bot AI membengkak tiba-tiba?
Gunakan dua lapisan pengaman sekaligus. Di sisi penyedia API (Claude Console atau OpenAI Platform), pasang peringatan belanja dan batas belanja keras bulanan plus tanggal kedaluwarsa kunci. Di kode bot, wajib batasi ALLOWED_CHAT_IDS, panjang pesan, max_tokens, jeda antarpesan, dan batas permintaan harian.

? Apakah layanan bot AI di VPS harus berjalan sebagai root agar bisa membaca token di /etc/ai-bot/?
Tidak, bot tidak butuh izin root dan tidak perlu membaca /etc/ai-bot langsung. Dengan DynamicUser=yes dan LoadCredential= dari pola A3, berkas token tetap milik root berizin 600, lalu systemd menyuntikkannya ke direktori memori baca-saja di CREDENTIALS_DIRECTORY tanpa memaparkannya ke variabel lingkungan proses.

? Apa yang boleh dan tidak boleh dicatat ke journalctl saat menjalankan bot AI?
Jangan pernah mencatat isi percakapan sensitif, balasan lengkap model, atau URL Telegram yang memuat token bot ke journalctl. Catat cukup metadata operasional seperti update_id, kode status HTTP, dan panjang karakter pesan. Jika nanti perlu audit isi, minta persetujuan pengguna, terapkan penyamaran data, dan batasi retensi.
:::

Informasi ini cepat berubah; cek sumber resmi untuk versi yang terpasang.
