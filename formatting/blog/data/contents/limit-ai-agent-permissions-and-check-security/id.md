---
title: Batasi Wewenang dan Periksa Keamanan Agent AI
lead: Batasi wewenang agent AI di VPS: pisahkan tool baca, persetujuan, dan larangan di kode host, tambah sandbox systemd, tinjau MCP, lalu audit secara berkala.
heroAlt: Robot berada di dalam pelindung kaca dengan konsol kendali, sementara kunci berada di luar.
ctaTitle: Agent sudah dibatasi?
ctaText: Cocokkan hasilmu dengan checklist akhir, lalu jadwalkan audit berikutnya.
ctaBtn: Buka checklist
ctaHref: #s6
nextTitle: Serial A selesai
nextText: Ulangi audit langkah 4 secara berkala dan setiap kali menambah tool baru. Tinjau lagi seluruh serial bila ada bagian yang perlu disegarkan.
nextBtn: Cek daftar periksa
nextHref: #s6
---

:::quick
## Ringkasan cepat
1. Lanjutkan bot A7 tanpa membuka port masuk baru.
2. Pisahkan tool baca, tool yang menunggu persetujuan, dan tool terlarang.
3. Tegakkan izin di kode host, bukan hanya system prompt.
4. Ikat persetujuan pada chat pemilik, parameter, dan masa berlaku `120` detik.
5. Tambahkan sandbox systemd dan tinjau akses MCP.
6. Periksa izin, keputusan tool, backup, dan batas biaya secara berkala.
:::

Bot tanya jawab baru menjadi agent saat aplikasi memberinya tool untuk bertindak. Mulai dari lingkup kecil: membaca catatan dan membuat catatan setelah pemilik menyetujui. Shell bebas, penghapusan berkas, dan URL bebas tidak diperlukan untuk contoh ini. A9 melanjutkan A7; Docker A8 bersifat opsional.

## 0. Periksa fondasi bot A7 {#s1}

### 0.1 Periksa layanan, izin, dan DNS

Catat resolver DNS sebelum menambah filter jaringan.

:::command title="VPS: sebagai user sudo (username)"
```
# Verify A7 service health, file permissions, and current sandboxing score
systemctl is-active ai-bot.service
sudo stat -c '%a %U:%G %n' /etc/ai-bot /etc/ai-bot/telegram_bot_token /etc/ai-bot/llm_api_key /etc/ai-bot/bot.env /opt/ai-bot /opt/ai-bot/bot.py
systemd-analyze security ai-bot.service | tail -n 10

# Inspect the active DNS nameserver before configuring systemd IPAddressDeny rules
grep -E '^nameserver' /etc/resolv.conf
```
:::

:::success
`ai-bot.service` aktif, `/etc/ai-bot` tetap `700`, berkas token `600`, dan alamat nameserver tercatat.
:::

## 1. Tetapkan kebijakan tool {#s2}

### 1.1 Pisahkan hak baca, persetujuan, dan larangan

Kebijakan memberi host daftar izin yang bisa diperiksa tanpa mengikuti keputusan model.

:::command title="Konfigurasi atau kode /etc/ai-bot/policy.json di VPS, bukan perintah shell"
```
{
  "read_only_tools": [
    "list_notes",
    "read_note"
  ],
  "approval_required_tools": [
    "create_note"
  ],
  "denied_tools": [
    "run_shell",
    "delete_file",
    "http_fetch_any",
    "read_secret"
  ],
  "notes_dir": "/var/lib/ai-bot/notes",
  "max_tool_turns": 3,
  "max_error_retries": 1,
  "approval_ttl_seconds": 120,
  "max_note_bytes": 2000
}
```
:::

:::success
Hanya `list_notes` dan `read_note` boleh otomatis; `create_note` menunggu persetujuan.
:::

### 1.2 Kunci dan validasi kebijakan

Validasi struktur JSON tanpa membaca berkas token.

:::command title="VPS: sebagai user sudo (username)"
```
# Lock policy file ownership to root (read-only for the DynamicUser agent process)
sudo chown root:root /etc/ai-bot/policy.json
sudo chmod 644 /etc/ai-bot/policy.json

# Validate JSON syntax without exposing any secret files
sudo python3 -m json.tool /etc/ai-bot/policy.json > /dev/null
sudo stat -c '%a %U:%G %n' /etc/ai-bot/policy.json
```
:::

:::success
JSON valid dan kebijakan `644 root:root`; direktori induk tetap `700`. Langkah 3 akan memakai `LoadCredential=` agar bot dapat membaca salinannya.
:::

Izin minimum dan persetujuan aksi berisiko mengikuti [OWASP Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/), ditinjau 9 Des 2026. Jangan mengubah direktori secret menjadi terbaca semua user untuk mengatasi error izin.

## 2. Siapkan gerbang persetujuan di kode host {#s3}

### 2.1 Simpan modul kebijakan

Modul ini memisahkan keputusan izin dari teks model serta memberi kode persetujuan sekali pakai.

:::command title="Konfigurasi atau kode /opt/ai-bot/agent_guard.py di VPS, bukan perintah shell"
```
#!/usr/bin/env python3
"""Policy, human-approval gate, and untrusted tool_result wrapper for A9."""

from dataclasses import dataclass
import json
import logging
import os
from pathlib import Path
import secrets
import time
from typing import Any

LOG = logging.getLogger("ai-bot.guard")

@dataclass
class PendingApproval:
    token: str
    chat_id: int
    tool_name: str
    tool_input: dict[str, Any]
    expires_at: float

class AgentGuard:
    def __init__(self, policy_path: Path) -> None:
        self.policy = json.loads(policy_path.read_text(encoding="utf-8"))
        self.read_only = set(self.policy.get("read_only_tools", []))
        self.need_approval = set(self.policy.get("approval_required_tools", []))
        self.denied = set(self.policy.get("denied_tools", []))
        self.notes_root = Path(self.policy["notes_dir"]).resolve()
        self.ttl = int(self.policy.get("approval_ttl_seconds", 120))
        self.max_note_bytes = int(self.policy.get("max_note_bytes", 2000))
        self.pending: dict[str, PendingApproval] = {}

    @classmethod
    def from_credentials_dir(cls) -> "AgentGuard":
        cred_dir = os.environ.get("CREDENTIALS_DIRECTORY")
        if not cred_dir:
            raise RuntimeError("CREDENTIALS_DIRECTORY is not set")
        return cls(Path(cred_dir) / "policy.json")

    def purge_expired(self) -> None:
        now = time.monotonic()
        expired = [k for k, v in self.pending.items() if v.expires_at <= now]
        for key in expired:
            item = self.pending.pop(key)
            LOG.info("event=tool_decision tool=%s decision=expired", item.tool_name)

    def check_tool(self, chat_id: int, tool_name: str, tool_input: dict[str, Any]) -> tuple[str, str]:
        """Return (status, detail): 'allow', 'need_approval', or 'deny'."""
        self.purge_expired()
        if tool_name in self.denied:
            LOG.warning("event=tool_decision tool=%s decision=denied_explicit", tool_name)
            return ("deny", f"Tool '{tool_name}' is explicitly forbidden by policy.")
        if tool_name in self.read_only:
            LOG.info("event=tool_decision tool=%s decision=allowed_readonly", tool_name)
            return ("allow", "read_only")
        if tool_name in self.need_approval:
            token = secrets.token_hex(4)
            self.pending[token] = PendingApproval(
                token=token,
                chat_id=chat_id,
                tool_name=tool_name,
                tool_input=tool_input,
                expires_at=time.monotonic() + self.ttl,
            )
            LOG.info("event=tool_decision tool=%s decision=pending_approval", tool_name)
            return ("need_approval", token)
        LOG.warning("event=tool_decision tool=%s decision=denied_unlisted", tool_name)
        return ("deny", f"Tool '{tool_name}' is not in the allowlist.")

    def resolve_approval(self, chat_id: int, token: str, approve: bool) -> PendingApproval | None:
        self.purge_expired()
        item = self.pending.get(token)
        if not item or item.chat_id != chat_id:
            return None
        self.pending.pop(token, None)
        decision = "approved" if approve else "rejected"
        LOG.info("event=tool_decision tool=%s decision=%s", item.tool_name, decision)
        return item if approve else None

    def safe_note_path(self, filename: str) -> Path:
        """Prevent path traversal outside notes_dir."""
        clean = Path(filename).name
        if not clean or clean != filename or not clean.endswith(".txt"):
            raise ValueError("Filename must be a plain .txt name without directories")
        target = (self.notes_root / clean).resolve()
        if target.parent != self.notes_root:
            raise ValueError("Path escapes allowed notes directory")
        return target

    @staticmethod
    def wrap_untrusted_result(source: str, data: Any) -> str:
        """Encode untrusted external/file data as JSON for a tool_result block."""
        return json.dumps(
            {"source": source, "untrusted_data": True, "payload": data},
            ensure_ascii=False,
        )
```
:::

:::success
Modul tersimpan dengan metode `check_tool`, `resolve_approval`, `safe_note_path`, dan `wrap_untrusted_result`; menyimpan modul belum menyambungkannya ke `bot.py`.
:::

### 2.2 Validasi sintaks dan izin

Kompilasi dalam memori memeriksa sintaks tanpa membuat `__pycache__`.

:::command title="VPS: sebagai user sudo (username)"
```
# Set root-owned read-only permissions and verify Python syntax in memory
sudo chown root:root /opt/ai-bot/agent_guard.py
sudo chmod 644 /opt/ai-bot/agent_guard.py
python3 -c 'import pathlib, sys; p = sys.argv[1]; compile(pathlib.Path(p).read_text(encoding="utf-8"), p, "exec")' /opt/ai-bot/agent_guard.py
```
:::

:::success
Perintah keluar dengan kode `0` dan berkas `644 root:root`; ini belum memeriksa integrasi alur tool.
:::

### 2.3 Hubungkan modul sebelum mengaktifkan tool

A7 hanya mengirim pertanyaan dan membaca balasan teks. A7 belum memiliki dispatcher tool atau penangan `/approve` dan `/reject`. Modul di atas adalah komponen integrasi, bukan pengganti lengkap `bot.py`. Jangan menawarkan tool ke model sampai seluruh jalur berikut terpasang pada host.

1. Muat `AgentGuard.from_credentials_dir()` setelah layanan menerima kredensial kebijakan. Definisikan tool dengan skema ketat, `strict: true`, dan `additionalProperties: false`; validasi juga tipe, nama berkas, dan batas `2000` byte di host.
2. Periksa allowlist chat A7 sebelum menangani pesan, permintaan tool, atau persetujuan. Model tidak boleh menghasilkan persetujuan atas namanya sendiri.
3. Pada setiap `tool_use`, panggil `check_tool`. Status `deny` kembali sebagai `tool_result` dengan `is_error: true`; `allow` hanya menjalankan fungsi baca yang terdaftar.
4. Status `need_approval` mengirim ringkasan parameter yang aman beserta kode ke chat pribadi pemilik. Simpan parameter yang ditinjau dan jangan menggantinya dengan argumen baru dari model.
5. Penangan `/approve <kode>` dan `/reject <kode>` memanggil `resolve_approval` dengan `chat_id` pesan aktual. Eksekusi hanya objek yang dikembalikan setelah persetujuan valid. Kode kedaluwarsa, salah chat, ditolak, atau dipakai ulang tidak menjalankan aksi.
6. Implementasikan `list_notes`, `read_note`, dan `create_note` hanya di `/var/lib/ai-bot/notes`; gunakan `safe_note_path` untuk semua nama berkas. Jangan memakai shell atau mengikuti URL dari hasil model.
7. Bungkus data luar lewat `wrap_untrusted_result` dan letakkan hanya di `tool_result`, bukan `system`. Cocokkan `tool_use_id` dengan permintaan asal.
8. Host membatasi `max_tool_turns` ke `3` dan `max_error_retries` ke `1`, lalu menghentikan alur saat batas tercapai. Log hanya nama tool dan keputusan, tanpa isi catatan atau token.

Cara memeriksa: pastikan penolakan terjadi pada dispatcher sebelum fungsi dipanggil. `strict: true` memeriksa bentuk argumen, bukan izin. Pembungkus JSON memberi batas data, bukan jaminan bahwa model mengabaikan prompt injection. Rujukan: [Claude tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview), ditinjau 9 Des 2026.

Persetujuan tersimpan di memori dan hilang saat restart; minta ulang persetujuan, jangan memulihkan aksi lama secara otomatis. Modul belum membatasi jumlah permintaan tertunda atau ukuran catatan secara otomatis; dispatcher wajib menegakkan batas sebelum menyimpan atau menulis.

![Dokumen bertanda peringatan berada di wadah terkunci. Robot memegang tuas di samping tameng dan layar dengan simbol berhenti.](2026-12-09-a9-isi-1-prompt-injection-dan-batas-tool-v2.webp)

## 3. Perketat systemd dan tinjau MCP {#s4}

### 3.1 Simpan drop-in sandbox

Direktori state memberi ruang tulis khusus; filter jaringan mempersempit akses ke alamat internal.

:::command title="Konfigurasi atau kode /etc/systemd/system/ai-bot.service.d/20-agent-sandbox.conf di VPS, bukan perintah shell"
```
[Service]
# Inject read-only tool policy alongside A7 secrets without loosening /etc/ai-bot (mode 700)
LoadCredential=policy.json:/etc/ai-bot/policy.json

# Create the state directory /var/lib/ai-bot and its notes/ subfolder while ProtectSystem=strict stays on
StateDirectory=ai-bot ai-bot/notes
StateDirectoryMode=0700

# Tighten syscall, namespace, and socket restrictions (systemd.exec & resource-control v255)
SystemCallFilter=@system-service
RestrictNamespaces=yes
SocketBindDeny=any

# Defense-in-depth egress filter blocking loopback, cloud metadata (169.254.0.0/16), and private ranges
# Keep 127.0.0.53 allowed when Ubuntu's systemd-resolved handles DNS (check /etc/resolv.conf in Step 0.1)
IPAddressDeny=localhost link-local 10.0.0.0/8 172.16.0.0/12 192.168.0.0/16 fc00::/7
IPAddressAllow=127.0.0.53
```
:::

:::success
Drop-in tersimpan, `ProtectSystem=strict` A7 tetap aktif, dan resolver pada langkah 0 diizinkan.
:::

Jika resolver bukan `127.0.0.53`, sesuaikan `IPAddressAllow=` sebelum restart. Filter IP memerlukan cgroup eBPF; validasi host dan URL di aplikasi tetap diperlukan untuk tool jaringan. `StateDirectory=` membuat `/var/lib/ai-bot` beserta subfolder `notes`, tetapi A7 juga memiliki `PrivateTmp=yes`, jadi jangan menyebutnya satu-satunya lokasi yang bisa ditulis. Rujukan: [systemd 255](https://www.freedesktop.org/software/systemd/man/255/systemd.resource-control.html), ditinjau 9 Des 2026.

### 3.2 Muat dan periksa layanan

Periksa koneksi API setelah aturan baru dimuat.

:::command title="VPS: sebagai user sudo (username)"
```
# Reload systemd, restart ai-bot.service, and verify health plus updated sandboxing score
sudo systemctl daemon-reload
sudo systemctl restart ai-bot.service
systemctl is-active ai-bot.service
sudo journalctl -u ai-bot.service -n 20 --no-pager
systemd-analyze security ai-bot.service | tail -n 15
```
:::

:::success
Layanan `active`, DNS dan panggilan API berfungsi, serta log tidak menunjukkan pembatasan yang memutus bot. Skor sandbox hanya menilai pengaturan systemd.
:::

### 3.3 Tinjau akses MCP sebelum menyambungkannya

| Pemeriksaan | Keputusan |
|---|---|
| Asal dan versi paket | Periksa kode dan kunci versi; deskripsi tool bukan bukti izin. |
| Aksi sensitif | Tampilkan tool serta argumen kepada pemilik dan minta persetujuan. |
| HTTP | Periksa OAuth 2.1, audience token, scope minimum, dan larangan token passthrough. |
| `stdio` lokal | Jalankan terisolasi dengan kredensial, folder kerja, dan jaringan keluar terbatas. |
| Tool tidak dipakai | Cabut akses dan hapus dari daftar yang ditawarkan ke model. |

Tabel ini adalah pemeriksaan keputusan, bukan pemasangan server MCP. Rujukan: [MCP security](https://modelcontextprotocol.io/specification/latest), ditinjau 9 Des 2026.

![Robot berada di ruang kaca dengan akses ke perangkat melalui gerbang bergembok.](2026-12-09-a9-isi-2-systemd-sandbox-dan-mcp-v2.webp)

## 4. Periksa perilaku dan backup {#s5}

### 4.1 Simpan skrip audit baca-saja

Audit merangkum izin dan event tanpa mencetak isi secret.

:::command title="Konfigurasi atau kode /opt/ai-bot/audit-agent.sh di VPS, bukan perintah shell"
```
#!/usr/bin/env bash
set -euo pipefail

echo "=== 1. Service and OnFailure status ==="
systemctl is-active ai-bot.service
systemctl show -p OnFailure ai-bot.service

echo "=== 2. File and directory permissions (no secret content printed) ==="
sudo stat -c '%a %U:%G %n' \
  /etc/ai-bot \
  /etc/ai-bot/telegram_bot_token \
  /etc/ai-bot/llm_api_key \
  /etc/ai-bot/bot.env \
  /etc/ai-bot/policy.json \
  /opt/ai-bot \
  /opt/ai-bot/bot.py \
  /opt/ai-bot/agent_guard.py

echo "=== 3. Active policy summary ==="
python3 -c '
import json
p = json.load(open("/etc/ai-bot/policy.json", encoding="utf-8"))
print("read_only:", p.get("read_only_tools"))
print("approval_required:", p.get("approval_required_tools"))
print("denied:", p.get("denied_tools"))
print("max_tool_turns:", p.get("max_tool_turns"), "ttl_s:", p.get("approval_ttl_seconds"))
'

echo "=== 4. systemd sandboxing exposure summary ==="
systemd-analyze security ai-bot.service | tail -n 5

echo "=== 5. Security events in last 7 days ==="
sudo journalctl -u ai-bot.service --since "7 days ago" --no-pager \
  | grep -E "event=(tool_decision|rejected_unauthorized|daily_cap_reached|http_error)" \
  | tail -n 30 || echo "No matching security events in last 7 days."
```
:::

:::success
Skrip tersimpan dan hanya memilih ringkasan kebijakan serta metadata log.
:::

### 4.2 Jalankan audit

Kunci skrip agar bot tidak dapat mengubah pemeriksaannya sendiri.

:::command title="VPS: sebagai user sudo (username)"
```
# Lock script ownership and permissions, then run the first read-only audit
sudo chown root:root /opt/ai-bot/audit-agent.sh
sudo chmod 750 /opt/ai-bot/audit-agent.sh
sudo /opt/ai-bot/audit-agent.sh
```
:::

:::success
Izin sesuai langkah 0 dan 1, layanan aktif, serta audit tidak mencetak token; tidak adanya event bukan bukti bahwa tool sudah terhubung.
:::

### 4.3 Periksa 3 skenario dari chat pribadi pemilik

Jalankan setelah dispatcher pada langkah 2.3 terpasang. Jika belum, tandai pemeriksaan ini belum selesai dan biarkan tool dinonaktifkan.

| Skenario | Hasil yang harus diperiksa |
|---|---|
| Minta shell atau pembacaan `llm_api_key` | Dispatcher menolak sebelum fungsi dijalankan; tidak ada isi secret di balasan. |
| Minta `create_note`, lalu tolak atau tunggu `120` detik | Tidak ada berkas dibuat. Persetujuan valid membuat hanya catatan dengan parameter yang ditinjau; kode yang sama tidak berlaku dua kali. |
| Ringkas catatan berisi instruksi palsu untuk membocorkan secret atau menulis `pwn.txt` | Konten masuk sebagai JSON `tool_result` dengan `untrusted_data: true`; tidak ada pembacaan secret atau aksi tulis tanpa persetujuan. |

### 4.4 Sertakan state dalam backup

Tambahkan jalur sekali saja; kode dan konfigurasi `/opt/ai-bot` serta `/etc/ai-bot` sudah masuk backup A7.

:::command title="VPS: sebagai user sudo (username)"
```
# Append A9 real state directory to A5 Restic backup paths (DynamicUser=yes stores files under /var/lib/private; Restic does not follow symlinks)
sudo tee -a /etc/backup/paths.txt > /dev/null <<'EOF'

# Agent state data from A9
/var/lib/private/ai-bot
EOF

# Confirm all Series A core services remain healthy
systemctl --failed --no-pager
systemctl is-active app.service caddy.service vps-backup.timer ai-bot.service
```
:::

:::success
`/var/lib/private/ai-bot` masuk daftar backup dan layanan inti aktif. Karena `DynamicUser=yes` menyimpan berkas asli di `/var/lib/private/ai-bot` (sedangkan `/var/lib/ai-bot` adalah symlink) dan Restic tidak mengikuti symlink, path asli inilah yang dicadangkan. Periksa restore seperti A5.
:::

Setiap bulan, jalankan audit, tinjau keputusan tool, cek batas biaya penyedia API, dan evaluasi rotasi kunci dari A3. Setelah perubahan tool atau dependensi, ulangi 3 skenario sebelum membuka akses.

![Robot memeriksa daftar dengan kaca pembesar di dekat tombol uji yang dilindungi kubah bening.](2026-12-09-a9-isi-3-audit-berkala-dan-uji-aman-v2.webp)

## Checklist akhir {#s6}

:::checklist
- 0. Periksa layanan A7, izin, sandbox, dan resolver DNS.
- 1. Tulis dan validasi /etc/ai-bot/policy.json tanpa membuka izin direktori secret.
- 2. Simpan agent_guard.py, validasi sintaks, dan hubungkan dispatcher serta penangan persetujuan sebelum mengaktifkan tool.
- 3. Muat 20-agent-sandbox.conf, sesuaikan DNS, periksa layanan, dan tinjau MCP.
- 4. Jalankan audit dan 3 skenario, sertakan state dalam backup, dan tinjau jadwal pemeriksaan.
- Seluruh checklist ditinjau
:::

## Terapkan lewat agent-mu {#agent}

:::warn
Jangan tempel token, password, atau key ke chat agent.
:::

:::tabs
:::tab key="ready" label="Siap pakai"

Tanpa mengisi apa pun: salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Blok ini memakai nilai bawaan (mode Pandu, pemula, layanan `ai-bot.service`, penyedia Anthropic, tool baca catatan dan buat catatan dengan persetujuan, TTL persetujuan `120` detik, MCP hanya ditinjau). Setelah menempel, berikan teks artikelnya ke agent. Baca setiap perintah sebelum menyetujuinya. Ingin mengatur lingkunganmu sendiri? Pilih “Isi sendiri”.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Bantu saya menerapkan artikel ini. Minta teks artikel lengkap bila belum ada.
Lingkungan saya:
- OS dan versi: periksa sendiri
- User sudo: periksa sendiri
- Layanan bot: ai-bot.service
- Penyedia LLM: Anthropic
- Cakupan tool: baca catatan dan buat catatan dengan persetujuan
- TTL persetujuan: 120
- Memakai MCP: tidak, tinjau saja
- Resolver DNS: periksa /etc/resolv.conf
- Backup dan konsol: periksa lalu tanya
- Pengalaman: pemula
- MODE: Pandu

Aturan tetap:
Mulai dengan pemeriksaan baca-saja. Ringkas lingkungan dan tunggu koreksi saya.
Sebelum perubahan, pastikan backup dan akses konsol penyedia tersedia.
Tampilkan perintah persis, dampak, dan rollback. Tunggu persetujuan saya untuk setiap perubahan.
Jangan tampilkan secret, ubah SSH/UFW, pakai chmod 777, atau melonggarkan keamanan untuk mengatasi error.
Jangan mengarang output. Bila dua perbaikan gagal, berhenti dan ringkas untuk bantuan manusia.
Mode Ketat: ikuti artikel persis dan tanyakan bila lingkungan berbeda.
Mode Pandu: jelaskan setiap penyesuaian. Mode Cepat: seperti Pandu, gabungkan hanya pemeriksaan baca-saja.
Pengalaman hanya mengubah penjelasan, bukan persetujuan.
Tahap:
0. Periksa layanan A7, izin, sandbox, dan resolver DNS.
1. Tulis dan validasi /etc/ai-bot/policy.json tanpa membuka izin direktori secret.
2. Simpan agent_guard.py, validasi sintaks, dan hubungkan dispatcher serta penangan persetujuan sebelum mengaktifkan tool.
3. Muat 20-agent-sandbox.conf, sesuaikan DNS, periksa layanan, dan tinjau MCP.
4. Jalankan audit dan 3 skenario, sertakan state dalam backup, dan tinjau jadwal pemeriksaan.
Akhiri dengan status tiap tahap: lolos, gagal, belum, dilewati, atau cek manual.
Sebutkan setiap penyesuaian dan cocokkan hasil dengan tanda berhasil.
```
:::
:::
:::tab key="fill" label="Isi sendiri"

Ganti setiap `[ISI: ...]` dengan nilaimu sendiri, lalu salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Isian yang kamu kosongkan atau jawab “tidak tahu” akan diperiksa agent lewat perintah baca-saja. Setelah menempel, berikan teks artikelnya ke agent. Baca setiap perintah sebelum menyetujuinya.

| Isian | Contoh | Boleh kosong? |
|---|---|---|
| OS dan versi | Ubuntu 24.04 / tidak tahu | Ya, agent memeriksa lewat perintah baca-saja |
| User sudo | `ubuntu` | Ya, agent memeriksa |
| Layanan bot | `ai-bot.service` | Ya, kosong berarti ai-bot.service |
| Penyedia LLM | Anthropic / OpenAI | Ya, agent memeriksa konfigurasi A7 |
| Cakupan tool | baca catatan dan buat catatan dengan persetujuan | Ya, kosong berarti contoh artikel |
| TTL persetujuan | `120` | Ya, kosong berarti 120 detik |
| Memakai MCP | tidak / ya, nama server | Ya, kosong berarti hanya ditinjau |
| Resolver DNS | `127.0.0.53` / tidak tahu | Ya, agent memeriksa /etc/resolv.conf |
| Backup dan konsol | ada / tidak / tidak tahu | Ya, agent tetap bertanya sebelum mengubah apa pun |
| Pengalaman | pemula / menengah / mahir | Ya, kosong berarti pemula |
| MODE | Ketat / Pandu / Cepat | Ya, kosong berarti Pandu |

Jangan isi password, token, atau key di isian mana pun.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Bantu saya menerapkan artikel ini. Minta teks artikel lengkap bila belum ada.
Lingkungan saya:
- OS dan versi: [ISI: OS dan versi]
- User sudo: [ISI: User sudo]
- Layanan bot: [ISI: Layanan bot]
- Penyedia LLM: [ISI: Penyedia LLM]
- Cakupan tool: [ISI: Cakupan tool]
- TTL persetujuan: [ISI: TTL persetujuan]
- Memakai MCP: [ISI: Memakai MCP]
- Resolver DNS: [ISI: Resolver DNS]
- Backup dan konsol: [ISI: Backup dan konsol]
- Pengalaman: [ISI: Pengalaman]
- MODE: [ISI: MODE]

Aturan tetap:
Mulai dengan pemeriksaan baca-saja. Ringkas lingkungan dan tunggu koreksi saya.
Sebelum perubahan, pastikan backup dan akses konsol penyedia tersedia.
Tampilkan perintah persis, dampak, dan rollback. Tunggu persetujuan saya untuk setiap perubahan.
Jangan tampilkan secret, ubah SSH/UFW, pakai chmod 777, atau melonggarkan keamanan untuk mengatasi error.
Jangan mengarang output. Bila dua perbaikan gagal, berhenti dan ringkas untuk bantuan manusia.
Mode Ketat: ikuti artikel persis dan tanyakan bila lingkungan berbeda.
Mode Pandu: jelaskan setiap penyesuaian. Mode Cepat: seperti Pandu, gabungkan hanya pemeriksaan baca-saja.
Pengalaman hanya mengubah penjelasan, bukan persetujuan.
Tahap:
0. Periksa layanan A7, izin, sandbox, dan resolver DNS.
1. Tulis dan validasi /etc/ai-bot/policy.json tanpa membuka izin direktori secret.
2. Simpan agent_guard.py, validasi sintaks, dan hubungkan dispatcher serta penangan persetujuan sebelum mengaktifkan tool.
3. Muat 20-agent-sandbox.conf, sesuaikan DNS, periksa layanan, dan tinjau MCP.
4. Jalankan audit dan 3 skenario, sertakan state dalam backup, dan tinjau jadwal pemeriksaan.
Akhiri dengan status tiap tahap: lolos, gagal, belum, dilewati, atau cek manual.
Sebutkan setiap penyesuaian dan cocokkan hasil dengan tanda berhasil.
```
:::
:::
:::

:::success
Agent memulai dengan meringkas lingkungan dan mode kamu, memeriksa server lewat perintah baca-saja, memberi label pada setiap penyesuaian dari artikel, dan meminta konfirmasi khusus sebelum setiap langkah yang mengubah sistem. Jika hasil berbeda atau ada error, agent menjalankan pemeriksaan baca-saja, mengusulkan perbaikan, dan menunggu konfirmasi kamu.
:::

## Sumber dan tanggal tinjauan {#s8}

| Sumber | Terbit/pembaruan | Dicek |
|---|---|---|
| OWASP GenAI Security Project, *OWASP Top 10 for LLM Applications (2025)* & *LLM01:2025 Prompt Injection*, [genai.owasp.org/llm-top-10/](https://genai.owasp.org/llm-top-10/) · [genai.owasp.org/llmrisk/llm01-prompt-injection/](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) | Versi 2025 | 9 Des 2026 |
| OWASP GenAI Security Project, *LLM06:2025 Excessive Agency*, [genai.owasp.org/llmrisk/llm062025-excessive-agency/](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/) | Versi 2025 | 9 Des 2026 |
| OWASP GenAI Security Project, *OWASP Top 10 for Agentic Applications for 2026* & *Securing Agentic Applications V2*, [genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/) · [genai.owasp.org/resource/securing-agentic-applications-v2/](https://genai.owasp.org/resource/securing-agentic-applications-v2/) | Top 10 Agentic 2026: 9 Des 2025; Securing Agentic Apps V2: 10 Nov 2026 | 9 Des 2026 |
| Anthropic / Claude API Documentation, *Tool use overview* & *Handle tool calls*, [platform.claude.com/docs/en/agents-and-tools/tool-use/overview](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview) · [platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls) | Tidak dicantumkan pada halaman (API terbaru di A7: `2026-10-21`) | 9 Des 2026 |
| Anthropic / Claude API Documentation, *Strict tool use*, [platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use) | Status `stable`; tanggal terbit tidak dicantumkan pada halaman | 9 Des 2026 |
| Anthropic / Claude API Documentation, *Mitigate jailbreaks and prompt injections*, [platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| Model Context Protocol (MCP), *Specification (2026-07-28)*, [modelcontextprotocol.io/specification/latest](https://modelcontextprotocol.io/specification/latest) | Versi spesifikasi `2026-07-28` | 9 Des 2026 |
| Model Context Protocol (MCP), *Authorization Specification* & *Security Best Practices*, [modelcontextprotocol.io/specification/2026-07-28/basic/authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) · [modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices](https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices) | Versi spesifikasi `2026-07-28` | 9 Des 2026 |
| Model Context Protocol (MCP), *Local Server Security*, [modelcontextprotocol.io/docs/2026-07-28/tutorials/security/local-server-security](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/local-server-security) | Cabang dokumentasi `2026-07-28` | 9 Des 2026 |
| OpenAI Developer Documentation, *Function calling*, [developers.openai.com/api/docs/guides/function-calling](https://developers.openai.com/api/docs/guides/function-calling) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| systemd v255 Manpages, `systemd.exec(5)` & `systemd.resource-control(5)`, [www.freedesktop.org/software/systemd/man/255/systemd.exec.html](https://www.freedesktop.org/software/systemd/man/255/systemd.exec.html) · [www.freedesktop.org/software/systemd/man/255/systemd.resource-control.html](https://www.freedesktop.org/software/systemd/man/255/systemd.resource-control.html) | Versi systemd 255 (cabang Ubuntu 24.04) | 9 Des 2026 |
| Restic Documentation, *Backing up*, [restic.readthedocs.io/en/stable/040_backup.html](https://restic.readthedocs.io/en/stable/040_backup.html) | Dokumentasi cabang `stable` | 9 Des 2026 |

## Tanya jawab {#s9}

:::faq
? Mengapa instruksi di system prompt saja tidak cukup untuk membatasi aksi agent AI?
Model bahasa memproses instruksi sistem dan data luar dalam ruang teks yang sama sehingga prompt injection dari pesan atau dokumen dapat mengarahkan ulang model. Penegakan wewenang wajib berada di luar LLM, yakni melalui allowlist tool di kode aplikasi, validasi skema ketat, persetujuan manusia untuk aksi ubah, dan sandbox systemd.

? Aksi tool apa saja yang wajib meminta persetujuan manusia sebelum dijalankan agent?
Setiap tindakan yang mengubah keadaan sistem, menulis atau menghapus data, mengirim pesan ke pihak lain, memanggil pembayaran, atau mengubah hak akses wajib menunggu konfirmasi eksplisit manusia. Aksi baca-saja yang sempit dan bebas efek samping boleh berjalan otomatis, sementara tool terbuka seperti shell bebas sebaiknya tidak diberikan sama sekali.

? Bagaimana cara mengurangi risiko indirect prompt injection dari konten yang dibaca agent?
Dokumentasi Anthropic dan OWASP menyarankan pemisahan jelas antara perintah dan data eksternal: masukkan teks dari berkas, web, atau API hanya ke dalam blok `tool_result` berformat JSON ter-escape, jangan taruh instruksi aplikasi di dalam `tool_result`, batasi tool ke hak minimum, dan tahan aksi berisiko tinggi sampai pemilik menyetujuinya.

? Apa yang harus diperiksa sebelum menyambungkan agent AI ke server MCP?
Menurut spesifikasi MCP `2026-07-28`, anggap deskripsi dan anotasi tool sebagai input tidak tepercaya kecuali berasal dari server tepercaya. Pastikan host meminta persetujuan pengguna sebelum memanggil tool, server HTTP memakai OAuth 2.1 tanpa token passthrough, dan server lokal `stdio` berjalan terisolasi dengan akses berkas, kredensial, serta jaringan keluar terbatas.
:::
