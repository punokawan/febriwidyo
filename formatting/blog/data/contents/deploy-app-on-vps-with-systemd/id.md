---
title: Deploy Aplikasi Pertamamu di VPS dengan systemd
lead: Panduan deploy aplikasi web pertamamu di VPS Ubuntu 24.04 memakai systemd: akun non-sudo, hardening dasar, log journalctl, update versi, dan rollback sederhana.
heroAlt: Paket aplikasi masuk ke slot server hijau, di samping roda gigi kecil dan panah melingkar berwarna amber.
ogAlt: Paket aplikasi hijau bercahaya melayang di atas server hijau, dengan panah melingkar berwarna amber di sisinya.
ctaTitle: Sudah selesai deploy?
ctaText: Cocokkan hasilmu dengan checklist akhir 8 butir sebelum lanjut ke A3.
ctaBtn: Buka checklist
ctaHref: #s8
nextTitle: Lanjut ke A3
nextText: Jika semua pemeriksaan lolos, lanjutkan ke A3 untuk menyimpan secret dan kunci API dengan aman. Selesaikan itu sebelum membuka akses publik melalui domain dan HTTPS di A4.
nextBtn: Cek daftar periksa
nextHref: #s8
---

:::quick
## Ringkasan cepat
1. Pisahkan user sudo `username` dari akun layanan `app` di `/opt/app`.
2. Ikat aplikasi ke `127.0.0.1:3000` sampai HTTPS di A4.
3. Gunakan unit systemd dengan `Type=exec`, `Restart=on-failure`, dan hardening dasar.
4. Aktifkan layanan sekarang dan saat boot dengan `systemctl enable --now app.service`.
5. Periksa status dan log lewat `systemctl` serta `journalctl`.
6. Simpan rilis terpisah dan pilih versi melalui `/opt/app/current`.
:::

:::prereq
## Sebelum mulai

- Sudah selesai: A1.
- Akses SSH sebagai user sudo username.
- Python 3.12 dan systemd 255 pada Ubuntu 24.04 LTS.
:::

Setelah mengamankan VPS Ubuntu 24.04 lewat A1, kamu bisa menjalankan aplikasi sebagai layanan latar belakang. Kita memakai aplikasi web kecil di `127.0.0.1:3000`, akun non-sudo, log terpusat, serta alur update dan rollback sederhana.

## 0. Siapkan VPS dari A1 dan cek lingkungan {#s1}

Sebelum membuat layanan baru, pastikan kamu masuk sebagai user sudo `username` dari A1 dan mengecek versi `systemd` serta `python3` yang sudah tersedia di Ubuntu 24.04 LTS (secara resmi membawa systemd 255.4 dan Python 3.12). Jika aplikasimu memakai Node.js, alur unit systemd di artikel ini seharusnya sama: kamu hanya mengganti baris `ExecStart=`.

Panduan ini ditulis pada 8 Des 2026 di VPS Ubuntu 24.04.4 LTS yang baru (systemd 255.4, Python 3.12.3, akun sudo bawaan `ubuntu`); distro atau versi lain dan pemakaian produksi belum dicoba.

### 0.1 Cek akun dan runtime

:::command title="VPS: sebagai user sudo (username)"
```
whoami && systemctl --version | head -n 1 && python3 --version
grep PRETTY_NAME /etc/os-release
```
:::

:::success
Menampilkan `username`, baris `systemd 255 (255.4-...)`, dan `Python 3.12.x`. Perintah `grep` terakhir mencetak `PRETTY_NAME="Ubuntu 24.04.4 LTS"` di Ubuntu 24.04.4 LTS (di VPS-mu bisa 24.04.x lain).
:::

**Kalau gagal:** Jika `whoami` menampilkan `root`, keluar lalu login lagi memakai user sudo `username` sesuai langkah A1.

## 1. Buat akun layanan non-sudo dan folder `/opt/app` {#s2}

Gunakan akun sistem khusus tanpa sudo dan login shell. Jika akun `app` dari A1 sudah ada, langkah 1.1 akan melaporkannya; lanjutkan ke pengecekan 1.2.

### 1.1 Buat akun sistem `app` tanpa sudo dan tanpa login shell

:::command title="VPS: sebagai user sudo (username)"
```
sudo useradd --system --no-create-home --shell /usr/sbin/nologin app
```
:::

:::success
Perintah selesai tanpa pesan error (kode keluar 0).
:::

**Kalau gagal:** Jika muncul `useradd: user 'app' already exists`, akun `app` sudah ada; lanjutkan ke perintah pengecekan 1.2.

### 1.2 Pastikan akun `app` ada, UID sistem, dan bukan anggota grup `sudo`

:::command title="VPS: sebagai user sudo (username)"
```
id app && getent passwd app
```
:::

:::success
`uid` berada di rentang akun sistem (`100-999`), tidak ada grup `sudo` pada output `id app`, dan shell di ujung baris adalah `/usr/sbin/nologin`.
:::

### 1.3 Buat struktur folder rilis dan data di `/opt/app`

:::command title="VPS: sebagai user sudo (username)"
```
sudo mkdir -p /opt/app/releases/v1 /opt/app/data
sudo chown root:app /opt/app /opt/app/releases /opt/app/releases/v1
sudo chmod 750 /opt/app /opt/app/releases /opt/app/releases/v1
sudo chown app:app /opt/app/data
sudo chmod 750 /opt/app/data
```
:::

:::success
Menjalankan `sudo ls -ld /opt/app /opt/app/releases/v1 /opt/app/data` menampilkan `root app` untuk kode rilis (proses `app` hanya bisa membaca, tidak bisa menimpa kode sendiri) dan `app app` khusus pada `/opt/app/data`. Tanpa `sudo`, `ls` pada subfolder menampilkan “Permission denied” karena `/opt/app` bermode 750 (root:app); ini normal.
:::

![Kunci hijau besar dan kubus aplikasi hijau berada di dua ruang kaca terpisah di atas alas krem.](2026-12-08-a2-isi-1-pemisahan-akun-v1.webp)

## 2. Pasang aplikasi web kecil di `127.0.0.1:3000` {#s3}

Kita memakai contoh aplikasi web Python 3 kecil tanpa pustaka tambahan (untuk belajar, bukan server produksi beban tinggi; aplikasi nyata butuh server produksi di belakang reverse proxy HTTPS) yang hanya mendengarkan di `127.0.0.1:3000`. Mengikat ke loopback `127.0.0.1` (bukan `0.0.0.0`) menjaga aplikasi hanya bisa diakses dari dalam VPS sendiri sampai kamu memasang reverse proxy HTTPS di A4. Varian Node.js, virtualenv, dan `ReadWritePaths=` ada di “Varian opsional yang diuji di VPS yang sama”.

### 2.1 Tulis kode aplikasi rilis `v1` di `/opt/app/releases/v1/server.py`

:::command title="VPS: sebagai user sudo (username)"
```
sudo tee /opt/app/releases/v1/server.py > /dev/null <<'EOF'
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = "127.0.0.1"
PORT = 3000
VERSION = "v1"

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        body = json.dumps({"status": "ok", "version": VERSION}).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == "__main__":
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"Listening on http://{HOST}:{PORT} ({VERSION})", flush=True)
    server.serve_forever()
EOF
sudo chown root:app /opt/app/releases/v1/server.py
sudo chmod 640 /opt/app/releases/v1/server.py
sudo ls -l /opt/app/releases/v1/server.py
```
:::

:::success
Berkas memiliki izin `640`, milik `root:app`, dan dapat dibaca akun `app`. Baris `ls -l` diawali `-rw-r-----` lalu pemilik `root` dan grup `app` (659 byte di sini). Jika tidak terbaca, periksa izin berkas serta direktori induknya.
:::

### 2.2 Buat symlink `/opt/app/current` menuju rilis `v1`

:::command title="VPS: sebagai user sudo (username)"
```
sudo ln -sfn /opt/app/releases/v1 /opt/app/current
```
:::

:::success
Menjalankan `sudo readlink -f /opt/app/current` mencetak `/opt/app/releases/v1` (pakai `sudo`: user biasa tidak bisa membaca folder itu).
:::

## 3. Tulis file unit systemd dengan hardening dasar {#s4}

Unit systemd memberi tahu sistem operasi cara menyalakan, memantau, dan membatasi ruang gerak aplikasimu. Di sini kita memakai `Type=exec` (direkomendasikan `systemd.service(5)` agar kegagalan setup proses terdeteksi), `Restart=on-failure` agar aplikasi bangun lagi bila crash, serta empat lapisan hardening dasar yang aman bagi pemula (`NoNewPrivileges=yes`, `PrivateTmp=yes`, `ProtectHome=yes`, `ProtectSystem=strict`). Bila aplikasimu perlu menulis database lokal atau unggahan file ke `/opt/app/data`, hapus tanda `#` pada baris `ReadWritePaths=/opt/app/data`. Penjelasan resminya ada di [`systemd.service(5)`](https://www.freedesktop.org/software/systemd/man/255/systemd.service.html) untuk `Type=` dan `Restart=`, serta [`systemd.exec(5)`](https://www.freedesktop.org/software/systemd/man/255/systemd.exec.html) untuk opsi hardening (S1 dan S3, systemd 255, dicek 8 Des 2026).

### 3.1 Isi berkas unit `/etc/systemd/system/app.service`

:::command title="Konfigurasi /etc/systemd/system/app.service di VPS, bukan perintah shell"
```
[Unit]
Description=My First Web App
After=network.target

[Service]
Type=exec
User=app
Group=app
WorkingDirectory=/opt/app/current
ExecStart=/usr/bin/python3 /opt/app/current/server.py
Restart=on-failure
RestartSec=5

# Basic hardening, safe for beginners
NoNewPrivileges=yes
PrivateTmp=yes
ProtectHome=yes
ProtectSystem=strict
# Remove the # below if the app must write files to /opt/app/data
# ReadWritePaths=/opt/app/data

[Install]
WantedBy=multi-user.target
```
:::

:::success
Ini isi konfigurasi, bukan perintah shell. Cocokkan akun, runtime, dan direktori kerja sebelum menyimpannya lewat langkah berikutnya.
:::

### 3.2 Simpan file unit dan validasi sintaksnya sebelum dijalankan

:::command title="VPS: sebagai user sudo (username)"
```
sudo tee /etc/systemd/system/app.service > /dev/null <<'EOF'
[Unit]
Description=My First Web App
After=network.target

[Service]
Type=exec
User=app
Group=app
WorkingDirectory=/opt/app/current
ExecStart=/usr/bin/python3 /opt/app/current/server.py
Restart=on-failure
RestartSec=5

NoNewPrivileges=yes
PrivateTmp=yes
ProtectHome=yes
ProtectSystem=strict
# ReadWritePaths=/opt/app/data

[Install]
WantedBy=multi-user.target
EOF
sudo systemd-analyze verify /etc/systemd/system/app.service
```
:::

:::success
`systemd-analyze verify` tidak menampilkan error untuk `app.service` (kode keluar 0). Perintah ini juga memeriksa unit lain di sistem: di VPS kami muncul satu peringatan dari unit milik penyedia VPS yang tidak terkait (`tat_agent.service`, `PIDFile=` di `/var/run`). Peringatan yang tidak menyebut `app.service` boleh diabaikan.
:::

**Kalau gagal:** Periksa salah ketik nama direktif atau jalur biner `/usr/bin/python3` (`which python3`).

![Kubus aplikasi hijau berada di bawah kubah kaca, dikelilingi lemari berkas krem dengan satu laci hijau terbuka.](2026-12-08-a2-isi-2-hardening-sandbox-v1.webp)

## 4. Aktifkan layanan, cek status, dan baca log dengan `journalctl` {#s5}

Setelah mengubah unit, jalankan `daemon-reload`. Lalu `enable --now` menyalakan layanan dan mengaktifkannya saat boot.

### 4.1 Muat ulang systemd lalu aktifkan dan nyalakan layanan

:::command title="VPS: sebagai user sudo (username)"
```
sudo systemctl daemon-reload
sudo systemctl enable --now app.service
```
:::

:::success
Muncul pesan `Created symlink /etc/systemd/system/multi-user.target.wants/app.service → /etc/systemd/system/app.service.` tanpa error.
:::

### 4.2 Periksa status layanan

:::command title="VPS: sebagai user sudo (username)"
```
sudo systemctl status app.service --no-pager
```
:::

:::success
Baris `Loaded:` memuat `enabled`, dan baris `Active:` menampilkan `active (running)` beserta PID proses `python3`. Karena `RestartSec=5`, saat proses utama dimatikan paksa di VPS kami, systemd menyalakan proses baru dalam sekitar 5 detik.
:::

**Kalau gagal:** Jika berstatus `failed` atau `activating (auto-restart)`, langsung baca log di perintah 4.3 untuk melihat baris error persisnya.

### 4.3 Baca log aplikasi dari `journalctl`

:::command title="VPS: sebagai user sudo (username)"
```
sudo journalctl -u app.service -n 30 --no-pager
```
:::

:::success
Menampilkan baris `Started app.service - My First Web App.` diikuti `Listening on http://127.0.0.1:3000 (v1)`. *(Catatan: gunakan `sudo journalctl -u app.service -f` untuk memantau log secara langsung, lalu tekan `Ctrl+C` untuk keluar; `--no-pager` disarankan saat memakai `sudo` sesuai dokumentasi `journalctl(1)`.)*
:::

Catatan pemula: baris journal lama dari percobaan sebelumnya bisa ikut muncul. Baca baris terbaru di bagian bawah.

## 5. Update ke versi baru dan lakukan rollback sederhana {#s6}

Menimpa berkas langsung di satu folder membuat kamu repot jika versi baru ternyata rusak. Dengan menyimpan tiap versi di `/opt/app/releases/v1`, `v2`, dan mengarahkan symlink `/opt/app/current`, kamu bisa memindahkan versi secara rapi dan kembali ke versi sebelumnya dalam hitungan detik bila ada masalah.

### 5.1 Siapkan rilis `v2` di folder terpisah

:::command title="VPS: sebagai user sudo (username)"
```
sudo mkdir -p /opt/app/releases/v2
sudo cp /opt/app/releases/v1/server.py /opt/app/releases/v2/server.py
sudo sed -i 's/VERSION = "v1"/VERSION = "v2"/' /opt/app/releases/v2/server.py
sudo chown -R root:app /opt/app/releases/v2
sudo chmod 750 /opt/app/releases/v2
sudo chmod 640 /opt/app/releases/v2/server.py
sudo grep '^VERSION' /opt/app/releases/v2/server.py
```
:::

:::success
Perintah `grep` menampilkan hanya `VERSION = "v2"`, sedangkan `v1` tetap utuh. Tanda `^` di pola membatasi hasil ke baris yang diawali `VERSION`; tanpanya keluar tiga baris.
:::

### 5.2 Alihkan symlink ke `v2`, restart layanan, lalu uji respons

:::command title="VPS: sebagai user sudo (username)"
```
sudo ln -sfn /opt/app/releases/v2 /opt/app/current
sudo systemctl restart app.service
sleep 1
curl -fsS http://127.0.0.1:3000
```
:::

:::success
Output `curl` menampilkan `{"status": "ok", "version": "v2"}`. `sleep 1` perlu: `systemctl restart` kembali begitu proses dimulai, sebelum port 3000 terbuka. `curl` yang dijalankan langsung setelah restart pernah gagal dengan `curl: (7) Failed to connect`, sedangkan perintah yang sama setelah `sleep 1` berhasil. Jika permintaan tetap gagal, periksa status dan log layanan; langkah berikutnya mengembalikan kode sebelumnya.
:::

### 5.3 Rollback sederhana ke `v1` jika versi baru bermasalah

:::command title="VPS: sebagai user sudo (username)"
```
sudo ln -sfn /opt/app/releases/v1 /opt/app/current
sudo systemctl restart app.service
sleep 1
curl -fsS http://127.0.0.1:3000
```
:::

:::success
Output `curl` kembali menampilkan `{"status": "ok", "version": "v1"}` (tetap pakai `sleep 1` sebelum `curl`), dan `sudo systemctl is-active app.service` menjawab `active`.
:::

Rollback ini hanya mengembalikan kode aplikasi. Perubahan skema database memerlukan backup dan rencana migrasi mundur tersendiri di A5.

![Di antara dua balok versi, tuas berbentuk panah amber menunjuk ke balok hijau cerah.](2026-12-08-a2-isi-3-symlink-rollback-v1.webp)

## 6. Cara memeriksa hasil deploy {#s7}

Sebelum A3, periksa layanan, listener `127.0.0.1:3000`, respons HTTP, dan profil hardening berikut.

### 6.1 Cek status aktif, auto-start, dan alamat port yang didengarkan

:::command title="VPS: sebagai user sudo (username)"
```
systemctl is-active app.service && systemctl is-enabled app.service
sudo ss -tlnp | grep 3000
```
:::

:::success
Dua baris pertama menampilkan `active` lalu `enabled`. Output `ss` menampilkan `LISTEN` pada `127.0.0.1:3000` (bukan `0.0.0.0:3000` atau `*:3000`) dengan proses `python3`. Di kolom kanan, `0.0.0.0:*` adalah alamat lawan (peer), bukan alamat listen; yang penting listener `127.0.0.1:3000`.
:::

### 6.2 Uji respons HTTP lokal dan lihat ringkasan hardening

:::command title="VPS: sebagai user sudo (username)"
```
curl -i -fsS http://127.0.0.1:3000
systemd-analyze security app.service --no-pager | tail -n 5
```
:::

:::success
`curl` membalas `HTTP/1.0 200 OK` dengan JSON `{"status": "ok", ...}`. Output `systemd-analyze security` menampilkan baris ringkasan `Overall exposure level for app.service:`. Di VPS kami hardening dasar ini mendapat `Overall exposure level for app.service: 8.3 EXPOSED`. Itu wajar untuk unit yang hanya mengaktifkan empat opsi dasar; laporannya menyebut banyak opsi lain yang tidak dipakai panduan ini. Anggap sebagai daftar ide hardening lanjutan: skor tinggi tidak berarti server dibobol, dan skor rendah tidak membuktikan aplikasi aman.
:::

## Checklist akhir {#s8}

:::checklist
- 0. VPS dari A1 diperiksa: masuk sebagai user sudo (bukan root), versi systemd dan Python sudah dicek
- 1. Akun `app` tanpa `sudo`, dengan `/usr/sbin/nologin`
- 2. Kode di `/opt/app/releases/v1`, milik `root:app`, dengan symlink `/opt/app/current` yang memilih rilis
- 3. Unit lolos validasi, memakai `Restart=on-failure` dan hardening dasar
- 4. Layanan diaktifkan dan dijalankan; status `active` dan `enabled`
- 5. Update ke `v2` dan rollback ke `v1` sudah kamu periksa
- 6. Port hanya mendengarkan di `127.0.0.1:3000` dan HTTP menjawab dengan sukses
- Seluruh checklist ditinjau sebelum lanjut ke A3
:::

## Varian opsional {#var}

Bila aplikasi contoh dari langkah 0 sampai 6 (`http.server` Python kecil) sudah cukup, lewati semua varian. Tiap varian adalah perubahan kecil pada unit dari langkah 0 sampai 4, jadi pilih sesuai apa yang dilakukan aplikasimu:

- **Pilih A** bila aplikasimu perlu menulis berkas (upload, SQLite, cache). `ProtectSystem=strict` membuat sistem read-only; A membuka satu folder tulis, `/opt/app/data`, dan sisanya tetap terkunci. Tanpa A, penulisan gagal dengan `Read-only file system`.
- **Pilih B** bila aplikasimu Python dan memakai pustaka pip. B menyimpan pustaka itu di virtual environment sendiri, bukan di Python sistem. Tanpa B, pustaka bisa bentrok dengan paket sistem atau tidak terpasang untuk layanan.
- **Pilih C** bila aplikasimu Node.js. C mengganti `ExecStart=` agar menjalankan `node`. Tanpa C, unit tetap menjalankan Python dan tidak bisa menjalankan aplikasi Node.js-mu.

A bisa digabung dengan B atau C. B dan C saling menggantikan (Python atau Node.js), jadi pakai salah satu saja.

### A. Izinkan aplikasi menulis ke `/opt/app/data`

**Kapan dipakai:** saat aplikasimu harus menyimpan berkas selama berjalan. **Yang berubah:** satu folder, `/opt/app/data`, bisa ditulis oleh layanan; sisa sistem tetap read-only.

Dengan `ProtectSystem=strict`, layanan bisa membaca sistem tetapi tidak bisa menulis ke sana; `ReadWritePaths=` mengizinkan jalur tambahan ([`systemd.exec(5)`](https://www.freedesktop.org/software/systemd/man/255/systemd.exec.html), S3, dicek 8 Des 2026). Di VPS kami, aplikasi yang menulis ke `/opt/app/data` saat baris `ReadWritePaths=` masih dikomentari gagal dengan `OSError: [Errno 30] Read-only file system`. Buka `/etc/systemd/system/app.service` sebagai user sudo, hapus tanda `#` di awal sehingga barisnya seperti di bawah, lalu muat ulang dan restart:

```
ReadWritePaths=/opt/app/data
```

:::command title="VPS: sebagai user sudo (username)"
```
sudo systemctl daemon-reload
sudo systemctl restart app.service
sleep 1
curl -fsS http://127.0.0.1:3000
sudo ls -l /opt/app/data
```
:::

:::success
Dengan baris aktif, penulisan yang sama berhasil dan berkas barunya dimiliki `app:app`. Folder `/opt/app/data` adalah satu-satunya jalur tulis tambahan; aplikasi tetap tidak bisa menulis ke `/opt/app/releases`.
:::

### B. Jalankan Python virtual environment

**Kapan dipakai:** saat aplikasimu Python dan butuh pustaka yang dipasang dengan pip. **Yang berubah:** layanan menjalankan Python dari `/opt/app/venv`, bukan Python sistem, sehingga pustakanya terpisah.

Apa itu virtual environment: lihat [dokumentasi `venv`](https://docs.python.org/3/library/venv.html) (S19, pembaruan terakhir 8 Des 2026, dicek 8 Des 2026).

:::command title="VPS: sebagai user sudo (username)"
```
sudo apt update
sudo apt install -y python3.12-venv
sudo python3 -m venv /opt/app/venv
sudo chown -R root:app /opt/app/venv
sudo chmod -R g+rX /opt/app/venv
```
:::

Lalu ubah satu baris di bagian `[Service]` pada unit (ini isi konfigurasi, bukan perintah shell) dan jalankan perintah muat ulang, restart, tunggu, dan uji yang sama:

```
ExecStart=/opt/app/venv/bin/python /opt/app/current/server.py
```

:::command title="VPS: sebagai user sudo (username)"
```
sudo systemctl daemon-reload
sudo systemctl restart app.service
sleep 1
curl -fsS http://127.0.0.1:3000
```
:::

:::success
Hasilnya `{"status": "ok", "version": "v1"}` dan `sudo systemctl is-active app.service` menjawab `active`. Proses berjalan sebagai user `app` dari `/opt/app/venv/bin/python`. Jalankan `sudo apt update` lebih dulu: di server yang baru, memasang `python3.12-venv` tanpa itu pernah gagal dengan 404 karena indeks paket kedaluwarsa. Baris `chown` dan `chmod` membuat grup `app` bisa membaca dan menjalankan environment yang dibuat `sudo` sebagai root.
:::

### C. Jalankan aplikasi Node.js kecil

**Kapan dipakai:** saat aplikasimu ditulis dengan Node.js, bukan Python. **Yang berubah:** `ExecStart=` menjalankan `node` dengan `server.js`-mu, bukan Python.

:::command title="VPS: sebagai user sudo (username)"
```
sudo apt install -y nodejs
```
:::

Arsip paket Ubuntu 24.04 sendiri memasang Node.js `v18.19.1`. Node.js 18 sudah mencapai akhir masa dukungan upstream pada 30 Apr 2025 ([jadwal rilis Node.js](https://github.com/nodejs/Release/blob/main/schedule.json), S18, dicek 8 Des 2026), jadi anggap ini setelan belajar dan pilih versi Node.js yang masih didukung untuk pemakaian nyata; versi lain belum kami coba. Lalu tambahkan rilisnya, dan ubah satu baris di unit (isi konfigurasi, bukan perintah shell):

:::command title="VPS: sebagai user sudo (username)"
```
sudo mkdir -p /opt/app/releases/n1
sudo tee /opt/app/releases/n1/server.js > /dev/null <<'EOF'
const http = require('http');
http.createServer((req, res) => {
  res.writeHead(200, {'Content-Type': 'application/json'});
  res.end(JSON.stringify({status: 'ok', version: 'node-v1'}));
}).listen(3000, '127.0.0.1');
EOF
sudo chown -R root:app /opt/app/releases/n1
sudo chmod 750 /opt/app/releases/n1
sudo chmod 640 /opt/app/releases/n1/server.js
sudo ln -sfn /opt/app/releases/n1 /opt/app/current
```
:::

```
ExecStart=/usr/bin/node /opt/app/current/server.js
```

:::command title="VPS: sebagai user sudo (username)"
```
sudo systemctl daemon-reload
sudo systemctl restart app.service
sleep 1
curl -fsS http://127.0.0.1:3000
```
:::

:::success
Hasilnya `{"status":"ok","version":"node-v1"}`. Proses berjalan sebagai user `app` dari `/usr/bin/node`. Untuk kembali ke contoh Python, kembalikan `ExecStart=` ke `/usr/bin/python3 /opt/app/current/server.py` dan arahkan `/opt/app/current` ke `/opt/app/releases/v1`.
:::

## Terapkan lewat agent-mu {#agent}

:::warn
Jangan tempel token, password, atau key ke chat agent.
:::

:::tabs
:::tab key="ready" label="Siap pakai"

Tanpa mengisi apa pun: salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Blok ini memakai nilai bawaan (mode Pandu, aplikasi contoh artikel, port 3000, pemula), dan sisanya diperiksa agent lewat perintah baca-saja. Setelah menempel, berikan teks artikelnya ke agent. Baca setiap perintah sebelum menyetujuinya. Ingin mengatur lingkunganmu sendiri? Pilih “Isi sendiri”.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya menerapkan artikel ini di server saya sendiri:
"Deploy Aplikasi Pertamamu di VPS dengan systemd".
Artikel memakai Ubuntu 24.04 LTS sebagai contoh. Lingkungan saya bisa
berbeda, jadi bantu saya menyesuaikannya dan sebutkan dengan jelas
apa yang kamu ubah.

LINGKUNGAN SAYA (nilai siap pakai; tidak ada yang perlu diisi.
"Periksa sendiri" berarti: periksa dengan perintah baca-saja, dan
tanya saya bila ragu.)
- OS dan versi: periksa sendiri
- Penyedia VPS: periksa sendiri
- User sudo: periksa sendiri
- Jenis aplikasi: aplikasi contoh artikel
- Port aplikasi: 3000, hanya lokal (127.0.0.1)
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
  risikonya: membuka port aplikasi ke internet, mengikat ke 0.0.0.0,
  mengubah atau mematikan firewall, menjalankan layanan sebagai root
  atau user sudo, memakai chmod 777, menghapus baris hardening,
  mengubah konfigurasi SSH, atau menjalankan skrip unduhan (curl | sh).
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
   (mis. cat /etc/os-release, systemctl --version, python3 --version)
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
   penuh; skor hardening itu informasi, bukan bukti.

Tahap, sesuai urutan artikel. Tahap 1 sampai 5 mengubah sistem,
jadi aturan konfirmasi berlaku di setiap langkahnya.
0. Periksa username, systemd, dan Python.
1. Buat akun layanan app tanpa sudo dan struktur /opt/app; periksa
   izin kode dan /opt/app/data.
2. Simpan /opt/app/releases/v1/server.py dan arahkan /opt/app/current
   ke /opt/app/releases/v1. Pertahankan listener hanya lokal di
   127.0.0.1:3000.
3. Tulis /etc/systemd/system/app.service (Type=exec,
   Restart=on-failure, dan hardening artikel). Validasi unit.
4. Jalankan daemon-reload dan enable --now app.service. Periksa
   status dan journalctl -u app.service -n 30 --no-pager.
5. Siapkan /opt/app/releases/v2, ganti symlink, restart, tunggu
   1 detik (sleep 1), lalu uji respons. Rollback ke v1 dengan cara
   sama. Ini rollback kode saja.
6. Periksa is-active, is-enabled, alamat port, HTTP lokal, dan
   systemd-analyze security app.service --no-pager. Laporkan skor
   eksposur apa adanya.

Varian opsional: usulkan yang relevan dengan lingkungan saya
(aplikasi menulis berkas, memakai paket Python, atau berjalan di
Node.js), jelaskan kapan dan kenapa, dan jalankan satu varian hanya
setelah saya setuju.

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
| Penyedia VPS | DigitalOcean / Hetzner / Biznet Gio | Boleh |
| User sudo | `ubuntu` | Boleh, agent memeriksa |
| Jenis aplikasi | Python / Node.js / Go / lainnya | Boleh, kosong berarti aplikasi contoh artikel |
| Port aplikasi | `3000` | Boleh, kosong berarti 3000 |
| Snapshot atau backup | ya / tidak / tidak tahu | Boleh, agent tetap bertanya sebelum mengubah apa pun |
| Konsol web penyedia | ya / tidak / tidak tahu | Boleh |
| Pengalaman | pemula / menengah / mahir | Boleh, kosong berarti pemula |
| Mode | Ketat / Pandu / Cepat | Boleh, kosong berarti Pandu |

Jangan isi password, token, atau key di isian mana pun.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya menerapkan artikel ini di server saya sendiri:
"Deploy Aplikasi Pertamamu di VPS dengan systemd".
Artikel memakai Ubuntu 24.04 LTS sebagai contoh. Lingkungan saya bisa
berbeda, jadi bantu saya menyesuaikannya dan sebutkan dengan jelas
apa yang kamu ubah.

LINGKUNGAN SAYA (setiap [ISI: ...] sudah saya ganti dengan nilai saya;
jangan pernah isi password, token, atau key di isian ini. Isian yang
dikosongkan, tetap berupa [ISI: ...], atau dijawab "tidak tahu"
berarti: periksa sendiri dengan perintah baca-saja, dan tanya saya
bila ragu.)
- OS dan versi: [ISI: Ubuntu 24.04 / Debian 12 / tidak tahu]
- Penyedia VPS: [ISI: DigitalOcean / Hetzner / Biznet Gio / lainnya / tidak tahu]
- User sudo: [ISI: nama user sudo kamu, mis. ubuntu]
- Jenis aplikasi: [ISI: Python / Node.js / Go / lainnya; kosong = aplikasi contoh artikel]
- Port aplikasi: [ISI: port lokal, mis. 3000; kosong = 3000], hanya lokal (127.0.0.1)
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
  risikonya: membuka port aplikasi ke internet, mengikat ke 0.0.0.0,
  mengubah atau mematikan firewall, menjalankan layanan sebagai root
  atau user sudo, memakai chmod 777, menghapus baris hardening,
  mengubah konfigurasi SSH, atau menjalankan skrip unduhan (curl | sh).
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
   (mis. cat /etc/os-release, systemctl --version, python3 --version)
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
   penuh; skor hardening itu informasi, bukan bukti.

Tahap, sesuai urutan artikel. Tahap 1 sampai 5 mengubah sistem,
jadi aturan konfirmasi berlaku di setiap langkahnya.
0. Periksa username, systemd, dan Python.
1. Buat akun layanan app tanpa sudo dan struktur /opt/app; periksa
   izin kode dan /opt/app/data.
2. Simpan /opt/app/releases/v1/server.py dan arahkan /opt/app/current
   ke /opt/app/releases/v1. Pertahankan listener hanya lokal di
   127.0.0.1:3000.
3. Tulis /etc/systemd/system/app.service (Type=exec,
   Restart=on-failure, dan hardening artikel). Validasi unit.
4. Jalankan daemon-reload dan enable --now app.service. Periksa
   status dan journalctl -u app.service -n 30 --no-pager.
5. Siapkan /opt/app/releases/v2, ganti symlink, restart, tunggu
   1 detik (sleep 1), lalu uji respons. Rollback ke v1 dengan cara
   sama. Ini rollback kode saja.
6. Periksa is-active, is-enabled, alamat port, HTTP lokal, dan
   systemd-analyze security app.service --no-pager. Laporkan skor
   eksposur apa adanya.

Varian opsional: usulkan yang relevan dengan lingkungan saya
(aplikasi menulis berkas, memakai paket Python, atau berjalan di
Node.js), jelaskan kapan dan kenapa, dan jalankan satu varian hanya
setelah saya setuju.

Akhiri dengan status tiap tahap: lolos, gagal, belum, dilewati, atau
cek manual, plus daftar singkat semua tempat kamu menyesuaikan artikel.
```
:::
:::
:::

:::success
Agent memulai dengan meringkas lingkungan dan mode kamu, memeriksa server lewat perintah baca-saja, memberi label pada setiap penyesuaian dari artikel, dan meminta konfirmasi khusus sebelum setiap langkah yang mengubah sistem. Jika hasil berbeda atau ada error, agent menjalankan pemeriksaan baca-saja, mengusulkan perbaikan, dan menunggu konfirmasi kamu. Hasil diperiksa tanpa menampilkan secret.
:::

## Sumber dan tanggal tinjauan {#s10}

- [S1](https://www.freedesktop.org/software/systemd/man/255/systemd.service.html) freedesktop.org, `systemd.service(5)` (versi 255, cocok Ubuntu 24.04). Terbit/pembaruan: Versi rilis systemd 255 (tidak mencantumkan tanggal edit di halaman). Dicek: 8 Des 2026.
- [S2](https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html) freedesktop.org, `systemd.service(5)` (latest: systemd 262). Terbit/pembaruan: Versi dokumentasi terbaru (systemd 262; tanpa tanggal di halaman). Dicek: 8 Des 2026.
- [S3](https://www.freedesktop.org/software/systemd/man/255/systemd.exec.html) freedesktop.org, `systemd.exec(5)` (versi 255). Terbit/pembaruan: Versi rilis systemd 255 (tanpa tanggal di halaman). Dicek: 8 Des 2026.
- [S4](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html) freedesktop.org, `systemd.exec(5)` (latest: systemd 262). Terbit/pembaruan: Versi dokumentasi terbaru (systemd 262; tanpa tanggal di halaman). Dicek: 8 Des 2026.
- [S5](https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html) freedesktop.org, `systemd.unit(5)`. Terbit/pembaruan: Versi dokumentasi terbaru (systemd 262; tanpa tanggal di halaman). Dicek: 8 Des 2026.
- [S6](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html) freedesktop.org, `systemctl(1)`. Terbit/pembaruan: Versi dokumentasi terbaru (systemd 262; tanpa tanggal di halaman). Dicek: 8 Des 2026.
- [S7](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html) freedesktop.org, `journalctl(1)`. Terbit/pembaruan: Versi dokumentasi terbaru (systemd 262; tanpa tanggal di halaman). Dicek: 8 Des 2026.
- [S8](https://www.freedesktop.org/software/systemd/man/255/systemd-analyze.html) freedesktop.org, `systemd-analyze(1)` (versi 255). Terbit/pembaruan: Versi rilis systemd 255 (tanpa tanggal di halaman). Dicek: 8 Des 2026.
- [S9](https://discourse.ubuntu.com/t/ubuntu-24-04-lts-noble-numbat-release-notes/39890) Ubuntu Discourse (resmi Canonical), Ubuntu 24.04 LTS (Noble Numbat) Release Notes. Terbit/pembaruan: 11 Apr 2024. Dicek: 8 Des 2026.
- [S11](https://documentation.ubuntu.com/server/how-to/security/user-management/) Ubuntu Server Documentation, User management. Terbit/pembaruan: Tidak mencantumkan tanggal edit di halaman (copyright 2026). Dicek: 8 Des 2026.
- [S12](https://documentation.ubuntu.com/server/explanation/security/security_suggestions/) Ubuntu Server Documentation, Security suggestions. Terbit/pembaruan: Tidak mencantumkan tanggal edit di halaman (copyright 2026). Dicek: 8 Des 2026.
- [S13](https://man7.org/linux/man-pages/man8/useradd.8.html) Linux man-pages (`man7.org`), `useradd(8)`. Terbit/pembaruan: shadow-utils 4.19.0 (4 Agu 2026; render HTML 9 Sep 2026). Dicek: 8 Des 2026.
- [S14](https://man7.org/linux/man-pages/man8/ss.8.html) Linux man-pages (`man7.org`), `ss(8)`. Terbit/pembaruan: tanggal isi manpage tidak dicantumkan (render HTML 9 Sep 2026). Dicek: 8 Des 2026.
- [S15](https://docs.python.org/3/library/http.server.html) Python 3 Official Documentation, `http.server`. Terbit/pembaruan: dokumentasi Python 3 aktif (pembaruan terakhir 8 Des 2026). Dicek: 8 Des 2026.
- [S16](https://nodejs.org/api/http.html) Node.js Official Documentation, `http` module. Terbit/pembaruan: Dokumentasi aktif (tanpa tanggal edit di halaman). Dicek: 8 Des 2026.
- [S18](https://github.com/nodejs/Release/blob/main/schedule.json) Node.js Release Working Group, jadwal rilis (`schedule.json`, akhir dukungan Node.js 18 pada 2025-04-30). Terbit/pembaruan: tanggal halaman tidak dicantumkan. Dicek: 8 Des 2026.
- [S19](https://docs.python.org/3/library/venv.html) Python 3 Official Documentation, `venv`. Terbit/pembaruan: dokumentasi Python 3 aktif (pembaruan terakhir 8 Des 2026). Dicek: 8 Des 2026.

## Tanya jawab {#s11}

:::faq
? Kenapa tidak cukup menjalankan aplikasi di sesi SSH, tmux, atau screen saja?
Sesi SSH biasa dapat kehilangan proses ketika koneksi terputus. tmux atau screen membantu mempertahankan sesi, tetapi tidak menggantikan pengelolaan layanan saat reboot. Dengan systemd, kamu bisa mengatur auto-start, restart saat gagal, akun proses, pembatasan akses, dan log terpusat melalui journalctl, sehingga perawatan aplikasi lebih mudah diperiksa.

? Apakah aku tetap perlu membuat akun layanan non-sudo jika VPS ini hanya untuk proyek pribadi?
Ya, pemisahan akun tetap disarankan walaupun VPS hanya dipakai sendiri. Jika ada celah keamanan di kode aplikasi atau pustaka pihak ketiga, proses yang berjalan sebagai akun layanan non-sudo tidak bisa langsung mengubah konfigurasi sistem atau membaca folder pribadi user sudo kamu. Dampaknya jauh lebih mudah dibatasi.

? Mengapa aplikasi diikat ke `127.0.0.1:3000` dan belum dibuka ke alamat publik?
Mengikat aplikasi ke 127.0.0.1 membuat aplikasi hanya menerima koneksi dari dalam VPS itu sendiri, bukan langsung dari internet tanpa enkripsi. Di tahap A2, ini menjaga port aplikasi tetap tertutup saat kamu menata layanan dan secret di A3. Nanti di A4, reverse proxy HTTPS akan meneruskan trafik publik dengan aman.

? Bagaimana jika aplikasiku ditulis dengan Node.js atau memakai Python virtualenv?
Bisa. Unit yang sama dapat menjalankan Python virtualenv atau Node.js sebagai user app tanpa sudo; paket Ubuntu 24.04 memasang Node.js 18.19.1 yang sudah melewati akhir dukungan upstream. Ubah ExecStart, tambahkan ReadWritePaths= jika aplikasi menulis file, lalu uji ulang. Distro dan versi lain belum dicoba.
:::

Informasi ini cepat berubah; cek sumber resmi untuk versi yang terpasang.
