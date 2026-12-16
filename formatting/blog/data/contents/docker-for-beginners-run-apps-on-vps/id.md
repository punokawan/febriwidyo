---
title: Docker untuk Pemula: Jalankan Aplikasi di Container
lead: Panduan Docker untuk pemula di VPS Ubuntu 24.04: pasang Docker Compose v2, kunci port 127.0.0.1 di balik Caddy agar aman dari bypass UFW, dan pakai secret.
heroAlt: Rak VPS berisi tiga kontainer hijau dengan robot kecil di atasnya.
ctaTitle: Container sudah aman?
ctaText: Cocokkan hasilmu dengan checklist akhir sebelum lanjut ke A9.
ctaBtn: Buka checklist
ctaHref: #s6
nextTitle: Lanjut ke A9
nextText: Setelah container berjalan dan checklist lengkap, lanjut ke A9 untuk membatasi wewenang tool agent AI dan memeriksa keamanannya.
nextBtn: Cek daftar periksa
nextHref: #s6
---

:::quick
## Ringkasan cepat
1. A8 adalah jalur opsional setelah A6.
2. Pasang Docker dari repositori resmi.
3. Gunakan `sudo docker` dan batasi log.
4. Jalankan aplikasi sebagai `10001:10001`.
5. Ikat port ke `127.0.0.1:8080:8080`, lalu gunakan Caddy.
6. Simpan secret terpisah dan sertakan dalam backup terenkripsi.
:::

Docker membantu saat aplikasi membutuhkan runtime khusus atau beberapa layanan yang perlu seragam di laptop dan VPS. Untuk satu aplikasi sederhana, `systemd` dari A2 tetap cukup. Kita memakai proyek baru `/opt/docker-app`; layanan `/opt/app` tetap berjalan di `127.0.0.1:3000`.

## 0. Periksa fondasi {#s1}

### 0.1 Periksa fondasi VPS

Pastikan Ubuntu 24.04, layanan lama, dan port tersedia.

:::command title="VPS: sebagai user sudo (username)"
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
Ubuntu 24.04 tampil, layanan aktif, dan port `8080` kosong. Hentikan instalasi bila paket konflik masih dipakai layanan lain.
:::

## 1. Pasang Docker {#s2}

### 1.1 Pasang repositori resmi

Repo resmi menyediakan paket Engine dan Compose.

:::command title="VPS: sebagai user sudo (username)"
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
`apt update` selesai tanpa error GPG; repo `noble` terdaftar.
:::

### 1.2 Pasang paket Docker

Paket ini mencakup plugin Compose.

:::command title="VPS: sebagai user sudo (username)"
```
# Install Docker Engine, CLI, containerd, Buildx, and Compose v2 plugin
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```
:::

:::success
Instalasi paket selesai tanpa error.
:::

### 1.3 Batasi log daemon

Simpan JSON ini dengan editor sudo; gabungkan dengan konfigurasi yang sudah ada.

:::command title="Konfigurasi atau kode /etc/docker/daemon.json di VPS, bukan perintah shell"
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
`log-opts` memakai string `10m` dan `3`.
:::

### 1.4 Muat konfigurasi log

Validasi JSON sebelum restart yang dapat mengganggu container lain.

:::command title="VPS: sebagai user sudo (username)"
```
# Validate daemon.json syntax with Python before restarting Docker
sudo python3 -m json.tool /etc/docker/daemon.json > /dev/null

# Enable and restart Docker so log rotation applies to all new containers
sudo systemctl enable --now docker
sudo systemctl restart docker
```
:::

:::success
Validasi berhasil dan Docker aktif; batas log berlaku untuk container baru.
:::

### 1.5 Periksa Engine dan Compose

Periksa layanan dan kemampuan menjalankan container.

:::command title="VPS: sebagai user sudo (username)"
```
# Verify Docker service, engine version, Compose v2 plugin, and minimal container run
sudo systemctl is-active docker
sudo docker --version
sudo docker compose version
sudo docker run --rm hello-world
```
:::

:::success
Status `active`, versi tampil, dan `hello-world` memberi pesan sukses.
:::

Grup `docker` memberi wewenang setara `root`; tetap gunakan `sudo docker`. Rujukan: [Docker post-install](https://docs.docker.com/engine/install/linux-postinstall/), ditinjau 9 Des 2026.

## 2. Bangun aplikasi non-root {#s3}

### 2.1 Siapkan proyek dan secret

Pisahkan kode dari secret di luar Git; perintah placeholder ini hanya untuk pemasangan pertama.

:::command title="VPS: sebagai user sudo (username)"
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
Direktori secret `700 root:root`, berkas `640 root:10001`; ganti placeholder lewat `sudo nano /etc/docker-app/app_token` tanpa menempelkan nilainya ke chat.
:::

### 2.2 Tulis aplikasi contoh

Aplikasi membaca secret dari berkas dan hanya mengembalikan status boolean.

:::command title="Konfigurasi atau kode /opt/docker-app/app.py di VPS, bukan perintah shell"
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
Berkas tersimpan. `/health` memeriksa keberadaan nilai, bukan autentikasi atau validitas token pada penyedia API.
:::

### 2.3 Tulis Dockerfile non-root

UID dan GID tetap menyamakan akses baca secret.

:::command title="Konfigurasi atau kode /opt/docker-app/Dockerfile di VPS, bukan perintah shell"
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
Instruksi `USER 10001:10001` ada dan kode tidak bisa ditulis user aplikasi.
:::

![Figur berlencana berdiri di dekat server bertameng dan brankas terbuka yang berisi kunci.](2026-12-09-a8-isi-2-nonroot-hardening-secrets-v2.webp)

## 3. Jalankan Compose {#s4}

### 3.1 Batasi container lewat Compose

Loopback menutup akses langsung dari internet; batas resource dan filesystem mempersempit dampak kesalahan.

:::command title="Konfigurasi atau kode /opt/docker-app/compose.yaml di VPS, bukan perintah shell"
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
Port `127.0.0.1:8080:8080` dan secret berbasis berkas tercantum, tanpa nilai token di YAML.
:::

Docker dapat melewati UFW saat port dipublikasikan ke semua antarmuka; jangan hapus awalan loopback atau mengatur `iptables: false`. Rujukan: [Docker firewall](https://docs.docker.com/engine/network/packet-filtering-firewalls/), ditinjau 9 Des 2026.

### 3.2 Jalankan dan periksa container

Periksa status, identitas proses, secret, dan alamat host.

:::command title="VPS: sebagai user sudo (username)"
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
Status `Up`, UID/GID `10001`, `secret_loaded` bernilai `true`, dan port host hanya `127.0.0.1:8080`.
:::

![Jalur merah mengitari tameng firewall menuju server. Jalur hijau menuju server lain melalui gerbang bergembok.](2026-12-09-a8-isi-1-ufw-bypass-vs-loopback-v2.webp)

## 4. Hubungkan HTTPS dan backup {#s5}

### 4.1 Tambahkan subdomain Caddy

Tambahkan blok ini tanpa mengganti blok lama; ganti `container.example.com` dengan subdomain milikmu yang DNS-nya sudah mengarah ke VPS.

:::command title="Konfigurasi atau kode /etc/caddy/Caddyfile di VPS, bukan perintah shell"
```
# Append this block for the containerized app (keep your existing A4 domain block intact)
container.example.com {
	reverse_proxy 127.0.0.1:8080
}
```
:::

:::success
Blok baru meneruskan trafik ke `127.0.0.1:8080`.
:::

### 4.2 Validasi dan muat Caddy

Validasi mencegah konfigurasi salah diterapkan pada trafik aktif.

:::command title="VPS: sebagai user sudo (username)"
```
# Validate Caddyfile syntax before reloading live traffic
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
systemctl is-active caddy.service
```
:::

:::success
Konfigurasi valid, Caddy `active`, dan subdomain milikmu bisa dibuka lewat HTTPS.
:::

### 4.3 Sertakan dalam backup

Jalankan penambahan jalur sekali saja agar tidak duplikat.

:::command title="VPS: sebagai user sudo (username)"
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
Tiga jalur ada di daftar backup, log tidak memuat token, dan layanan lama aktif.
:::

Jangan menyalin `/var/lib/docker` mentah saat aktif; backup konfigurasi serta dump database atau volume dalam kondisi konsisten, lalu periksa restore seperti A5.

### 4.4 Perbarui image

Rebuild mengambil pembaruan base image; prune menghapus image menggantung yang mungkin masih diperlukan untuk rollback.

:::command title="VPS: sebagai user sudo (username)"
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
Container kembali `Up`; ulangi pemeriksaan `/health` pada langkah 3 sebelum menghapus image rollback.
:::

![Tumpukan kontainer hijau terhubung ke gerbang dan tumpukan cakram cadangan.](2026-12-09-a8-isi-3-compose-caddy-backup-v2.webp)

## Checklist akhir {#s6}

:::checklist
- 0. Periksa Ubuntu 24.04, layanan, port 8080, UFW, dan paket konflik.
- 1. Pasang repo resmi, Engine, Compose, dan rotasi log; gunakan sudo docker.
- 2. Buat /opt/docker-app, secret /etc/docker-app/app_token, app.py, dan Dockerfile UID/GID 10001.
- 3. Jalankan Compose dengan port 127.0.0.1:8080:8080, hardening, dan secret; periksa UID dan health.
- 4. Tambahkan subdomain Caddy, validasi HTTPS, sertakan jalur backup, dan periksa pemeliharaan image.
- Seluruh checklist ditinjau
:::

## Terapkan lewat agent-mu {#agent}

:::warn
Jangan tempel token, password, atau key ke chat agent.
:::

:::tabs
:::tab key="ready" label="Siap pakai"

Tanpa mengisi apa pun: salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Blok ini memakai nilai bawaan (mode Pandu, pemula, proyek `/opt/docker-app`, secret di `/etc/docker-app`, port `8080`, akses lewat `sudo docker`; agent menanyakan subdomain sebelum tahap 4). Setelah menempel, berikan teks artikelnya ke agent. Baca setiap perintah sebelum menyetujuinya. Ingin mengatur lingkunganmu sendiri? Pilih “Isi sendiri”.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Bantu saya menerapkan artikel ini. Minta teks artikel lengkap bila belum ada.
Lingkungan saya:
- OS dan versi: periksa sendiri
- User sudo: periksa sendiri
- Folder proyek: /opt/docker-app
- Folder secret: /etc/docker-app
- Port host: 8080
- Subdomain: tanya sebelum tahap 4
- Mode akses Docker: sudo docker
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
0. Periksa Ubuntu 24.04, layanan, port 8080, UFW, dan paket konflik.
1. Pasang repo resmi, Engine, Compose, dan rotasi log; gunakan sudo docker.
2. Buat /opt/docker-app, secret /etc/docker-app/app_token, app.py, dan Dockerfile UID/GID 10001.
3. Jalankan Compose dengan port 127.0.0.1:8080:8080, hardening, dan secret; periksa UID dan health.
4. Tambahkan subdomain Caddy, validasi HTTPS, sertakan jalur backup, dan periksa pemeliharaan image.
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
| Folder proyek | `/opt/docker-app` | Ya, kosong berarti /opt/docker-app |
| Folder secret | `/etc/docker-app` | Ya, kosong berarti /etc/docker-app |
| Port host | `8080` | Ya, kosong berarti 8080 |
| Subdomain | `container.example.com` | Ya, agent menanyakannya sebelum tahap 4 |
| Mode akses Docker | `sudo docker` | Ya, kosong berarti sudo docker |
| Backup dan konsol penyedia | ada / tidak / tidak tahu | Ya, agent tetap bertanya sebelum mengubah apa pun |
| Pengalaman | pemula / menengah / mahir | Ya, kosong berarti pemula |
| MODE | Ketat / Pandu / Cepat | Ya, kosong berarti Pandu |

Jangan isi password, token, atau key di isian mana pun.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Bantu saya menerapkan artikel ini. Minta teks artikel lengkap bila belum ada.
Lingkungan saya:
- OS dan versi: [ISI: OS dan versi]
- User sudo: [ISI: User sudo]
- Folder proyek: [ISI: Folder proyek]
- Folder secret: [ISI: Folder secret]
- Port host: [ISI: Port host]
- Subdomain: [ISI: Subdomain]
- Mode akses Docker: [ISI: Mode akses Docker]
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
0. Periksa Ubuntu 24.04, layanan, port 8080, UFW, dan paket konflik.
1. Pasang repo resmi, Engine, Compose, dan rotasi log; gunakan sudo docker.
2. Buat /opt/docker-app, secret /etc/docker-app/app_token, app.py, dan Dockerfile UID/GID 10001.
3. Jalankan Compose dengan port 127.0.0.1:8080:8080, hardening, dan secret; periksa UID dan health.
4. Tambahkan subdomain Caddy, validasi HTTPS, sertakan jalur backup, dan periksa pemeliharaan image.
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
| Docker Docs, *Install Docker Engine on Ubuntu*, [docs.docker.com/engine/install/ubuntu/](https://docs.docker.com/engine/install/ubuntu/) | Tidak dicantumkan pada halaman (contoh versi di halaman: cabang `29.10.x` untuk `noble`) | 9 Des 2026 |
| Docker Docs, *Linux post-installation steps for Docker Engine*, [docs.docker.com/engine/install/linux-postinstall/](https://docs.docker.com/engine/install/linux-postinstall/) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| Docker Docs, *Docker Engine security*, [docs.docker.com/engine/security/](https://docs.docker.com/engine/security/) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| Docker Docs, *Packet filtering and firewalls*, [docs.docker.com/engine/network/packet-filtering-firewalls/](https://docs.docker.com/engine/network/packet-filtering-firewalls/) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| Docker Docs, *Port publishing*, [docs.docker.com/engine/network/port-publishing/](https://docs.docker.com/engine/network/port-publishing/) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| Docker Docs, *Rootless mode* & *Troubleshooting*, [docs.docker.com/engine/security/rootless/](https://docs.docker.com/engine/security/rootless/) · [docs.docker.com/engine/security/rootless/troubleshoot/](https://docs.docker.com/engine/security/rootless/troubleshoot/) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| Docker Docs, *Compose file reference: Services*, *Container specification*, & *Deploy*, [docs.docker.com/reference/compose-file/services/](https://docs.docker.com/reference/compose-file/services/) · [docs.docker.com/reference/compose-file/container-spec/](https://docs.docker.com/reference/compose-file/container-spec/) · [docs.docker.com/reference/compose-file/deploy/](https://docs.docker.com/reference/compose-file/deploy/) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| Docker Docs, *Manage secrets securely in Docker Compose*, [docs.docker.com/compose/how-tos/use-secrets/](https://docs.docker.com/compose/how-tos/use-secrets/) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| Docker Docs, *JSON File logging driver*, [docs.docker.com/engine/logging/drivers/json-file/](https://docs.docker.com/engine/logging/drivers/json-file/) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| Docker Docs, *Building best practices* (`USER`), [docs.docker.com/build/building/best-practices/](https://docs.docker.com/build/building/best-practices/) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| RFC Editor, *RFC 2606* & *RFC 5737*, [www.rfc-editor.org/rfc/rfc2606](https://www.rfc-editor.org/rfc/rfc2606) · [www.rfc-editor.org/rfc/rfc5737](https://www.rfc-editor.org/rfc/rfc5737) | RFC 2606: Jun 1999; RFC 5737: Jan 2010 | 9 Des 2026 |

## Tanya jawab {#s9}

:::faq
? Mengapa port Docker yang dipublikasikan bisa diakses dari internet meski firewall UFW aktif?
Docker mengatur lalu lintas container melalui tabel `nat` pada `iptables` sehingga paket dialihkan sebelum menyentuh rantai `INPUT` dan `OUTPUT` milik UFW. Akibatnya, publikasi port biasa seperti `8080:8080` membuka akses ke seluruh antarmuka jaringan. Ikat port secara eksplisit ke `127.0.0.1:8080:8080`, lalu teruskan trafik publik hanya lewat reverse proxy Caddy.

? Apakah aman menambahkan user biasa ke grup `docker` agar tidak perlu mengetik `sudo`?
Dokumentasi resmi Docker memperingatkan bahwa keanggotaan grup `docker` memberi hak setara `root` karena siapa pun yang mengontrol daemon Docker bisa me-mount direktori `/` milik host ke dalam container. Pada VPS pribadi, jalankan perintah dengan `sudo docker`, atau pertimbangkan Rootless mode bila membutuhkan daemon tanpa hak `root` penuh.

? Mengapa secret di Docker Compose sebaiknya memakai `secrets:` dan bukan variabel lingkungan `environment:`?
Variabel lingkungan mudah terbaca oleh seluruh proses di dalam container dan sering ikut tercetak pada log error atau hasil `docker inspect`. Fitur `secrets:` pada Docker Compose memasang berkas rahasia secara baca-saja ke `/run/secrets/<nama>` hanya untuk layanan yang diberi izin, sehingga permukaan kebocoran kunci API jauh lebih kecil.

? Kapan saya perlu memakai Docker dibandingkan menjalankan aplikasi langsung dengan `systemd` seperti di A2?
Pilih `systemd` dari A2 bila kamu hanya menjalankan satu aplikasi sederhana dengan runtime bawaan Ubuntu agar server tetap ringan dan mudah dipantau. Gunakan Docker dan Compose saat aplikasi butuh versi runtime khusus, memiliki beberapa layanan pendamping yang harus seragam antara laptop dan VPS, atau perlu isolasi ketergantungan per proyek.
:::
