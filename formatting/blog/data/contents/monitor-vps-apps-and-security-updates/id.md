---
title: Pantau Aplikasi VPS dan Kelola Pembaruan Keamanan
lead: Pantau kesehatan layanan VPS Ubuntu 24.04 lewat systemd dan Caddy, batasi ukuran log, lalu kelola pembaruan keamanan serta jadwal reboot dengan tenang.
heroAlt: Garis detak hijau bercahaya melingkari menara server di samping perisai pembaruan dan tiga lampu indikator.
ogAlt: Garis detak hijau menghubungkan server krem ke perisai dengan roda gigi dan panah melingkar.
ctaTitle: Pemantauan dan pembaruan sudah jalan?
ctaText: Cocokkan hasilmu dengan checklist akhir sebelum lanjut ke A7.
ctaBtn: Buka checklist
ctaHref: #s7
nextTitle: Lanjut ke A7
nextText: Jalur aplikasi umum A1-A6 selesai sebagai rangkaian panduan. Setelah pemeriksaan nyata lolos, kamu bisa lanjut ke A7 untuk bot AI di VPS, atau memilih A8 sebagai jalur opsional Docker dan Docker Compose. Pertahankan rutinitas perawatan untuk aplikasi apa pun.
nextBtn: Cek daftar periksa
nextHref: #s7
---

:::quick
## Ringkasan cepat
1. Periksa unit gagal, layanan, disk, RAM, dan beban.
2. Saring error dan batasi retensi journal.
3. Aktifkan log akses Caddy berotasi; uji dari luar VPS.
4. Pasang OnFailure lewat drop-in yang terpisah dari secret A3.
5. Uji unattended-upgrades dan pahami restart layanan oleh needrestart.
6. Rencanakan reboot, cek ulang aplikasi, dan ulangi uji pemulihan A5.
:::

:::prereq
## Sebelum mulai

- Sudah selesai: A1, A2, A3, A4, dan A5.
- Akses user sudo username untuk memeriksa layanan dan log.
- Komputer di luar VPS untuk memeriksa HTTPS.
- Jadwal perawatan untuk restart layanan dan reboot.
:::

Setelah layanan, secret, HTTPS, dan backup disiapkan, kamu perlu rutinitas untuk menjaga VPS tetap terawat. Panduan ini memakai systemd, log Caddy, dan pembaruan Ubuntu 24.04 untuk menutup jalur aplikasi umum A1-A6.

## 0. Petakan kesehatan layanan dan sumber daya VPS {#s1}

Mulai dari layanan yang sudah kamu pasang di A2-A5. Status proses, respons publik, backup terbaru, dan kapasitas server menjawab pertanyaan berbeda; jangan mengganti semuanya dengan satu indikator hijau.

### 0.1 Periksa unit gagal dan layanan inti

:::command title="VPS: sebagai user sudo (username)"
```
# List any failed systemd units across the VPS
systemctl --failed --no-pager

# Verify core A2-A5 services and Ubuntu update timers are active
systemctl is-active app.service caddy.service vps-backup.timer apt-daily-upgrade.timer
```
:::

:::success
Harapkan nol unit gagal dan active untuk keempat unit. Jika ada kegagalan, baca status dan journal unit tersebut. Timer backup aktif belum membuktikan snapshot terakhir berhasil.
:::

### 0.2 Cek disk, RAM, dan beban

:::command title="VPS: sebagai user sudo (username)"
```
# Inspect real filesystem usage, RAM availability, and 1/5/15-minute load averages
df -h -x tmpfs -x devtmpfs
free -h
uptime
```
:::

:::success
Periksa ruang kosong, kolom available, swap, serta tren load 1/5/15 menit. Sesuaikan penilaian dengan kapasitas VPS dan beban normalnya. Disk yang hampir penuh perlu ditangani sebelum update atau backup berikutnya.
:::

## 1. Baca log dan batasi ukuran systemd-journald {#s2}

Journal mengumpulkan keluaran aplikasi, Caddy, dan backup. Saring error, lalu batasi penyimpanan sesuai kapasitas disk.

### 1.1 Saring error terbaru

:::command title="VPS: sebagai user sudo (username)"
```
# Show error-level and more severe entries (err..emerg) from the last 24 hours
sudo journalctl -p err..emerg --since "24 hours ago" --no-pager

# Inspect the latest 40 log lines across A2, A4, and A5 units
sudo journalctl -u app.service -u caddy.service -u vps-backup.service -n 40 --no-pager
```
:::

:::success
Tinjau error yang muncul; keluaran kosong saja bukan audit lengkap. Pastikan tidak ada crash atau error izin berulang. Jangan membagikan log sebelum memeriksa apakah ada secret yang tercetak.
:::

### 1.2 Tulis drop-in retensi journal

:::command title="Konfigurasi /etc/systemd/journald.conf.d/10-retention.conf di VPS, bukan perintah shell"
```
# Persistent journal size and retention limits for a single VPS
[Journal]
SystemMaxUse=200M
SystemKeepFree=1G
MaxRetentionSec=1month
```
:::

:::success
Simpan isi ini di /etc/systemd/journald.conf.d/10-retention.conf. Buat direktorinya dulu dengan `sudo install -d -m 755 -o root -g root /etc/systemd/journald.conf.d`. Angka ini contoh batas journal persisten, bukan batas seluruh /var/log atau jaminan disk tidak penuh.
:::

### 1.3 Terapkan dan bersihkan arsip

:::command title="VPS: sebagai user sudo (username)"
```
# Check current journal size, apply the drop-in, and vacuum archived logs immediately
sudo journalctl --disk-usage
sudo install -d -m 755 -o root -g root /etc/systemd/journald.conf.d
# (After saving /etc/systemd/journald.conf.d/10-retention.conf)
sudo systemctl restart systemd-journald
sudo journalctl --rotate --vacuum-size=200M
sudo journalctl --disk-usage
```
:::

:::success
Pastikan drop-in sudah tersimpan sebelum restart. Vacuum menghapus arsip; rotate mengarsipkan berkas aktif terlebih dahulu. Tinjau ukuran sesudahnya dan pastikan journald tetap aktif; ruang aktif dapat membuat total tidak tepat 200M. Penghapusan arsip mengurangi riwayat yang bisa diselidiki.
:::

![Jarum pengukur menunjuk ke zona hijau di samping tumpukan gulungan log yang dibatasi pagar rendah.](2026-12-08-a6-isi-1-kesehatan-log-v1.webp)

## 2. Aktifkan log akses Caddy dan cek dari luar VPS {#s3}

Log runtime Caddy berbeda dari log akses HTTP. Aktifkan log akses berotasi dan uji HTTPS dari mesin lain agar DNS serta jalur publik ikut diperiksa.

### 2.1 Tambahkan log akses berotasi

:::command title="Konfigurasi /etc/caddy/Caddyfile di VPS, bukan perintah shell"
```
example.com {
    reverse_proxy 127.0.0.1:3000

    # Enable JSON HTTP access logs with bounded disk rotation (20MiB x 5 files, 14 days)
    log {
        output file /var/log/caddy/access.log {
            roll_size 20MiB
            roll_keep 5
            roll_keep_for 336h
        }
    }
}
```
:::

:::success
Tambahkan log pada blok situs A4; pertahankan konfigurasi global dan redirect lain yang masih diperlukan. Ini konfigurasi, bukan perintah shell. Batas 20MiB, 5 arsip, dan 336h membatasi rotasi; ukuran total juga mencakup log aktif.
:::

### 2.2 Validasi dan restart Caddy

:::command title="VPS: sebagai user sudo (username)"
```
# Ensure /var/log/caddy exists and is writable by the caddy user
sudo install -d -m 750 -o caddy -g caddy /var/log/caddy

# Validate Caddyfile syntax and restart Caddy so file-log rotation options take effect
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl restart caddy
systemctl is-active caddy.service
```
:::

:::success
Harapkan Valid configuration dan active. Jika validasi gagal, perbaiki sebelum restart. Perubahan opsi berkas log yang sudah ada memerlukan restart Caddy, bukan sekadar reload; pilih waktu yang sesuai untuk gangguan singkat.
:::

### 2.3 Baca log Caddy

:::command title="VPS: sebagai user sudo (username)"
```
# Inspect the last 20 Caddy access log entries and recent Caddy runtime events
sudo tail -n 20 /var/log/caddy/access.log
sudo journalctl -u caddy.service -n 20 --no-pager
```
:::

:::success
Setelah ada permintaan, log akses menampilkan entri baru dan journal tidak menunjukkan error konfigurasi. Bila berkas belum ada, buat permintaan dari luar dahulu lalu periksa lagi.
:::

### 2.4 Uji HTTPS dari luar VPS

:::command title="Komputer lokal atau mesin lain di luar VPS: akun user biasa, terminal mana saja"
```
# Lightweight external HTTPS health check (no paid monitoring service required)
curl -fsS -I --max-time 10 https://example.com | head -n 5
```
:::

:::success
Untuk aplikasi yang mendukung HEAD, harapkan respons sukses dalam 10 detik. Contoh Python A2 hanya menangani GET: HEAD dapat membalas 501 meskipun proxy dan TLS bekerja. Konfirmasikan dengan GET sesuai A4, bukan langsung menyimpulkan VPS mati. Pipeline head juga tidak otomatis mempertahankan kode keluar curl.
:::

Pengecekan dari luar sekali jalan bukan pemantauan berkelanjutan; pengecekan berkala butuh alat atau jadwal terpisah.

### 2.5 Alternatif singkat untuk banyak server

**Kapan dipakai:** saat kamu menjalankan beberapa server, atau ingin peringatan bila seluruh VPS mati. **Yang berubah:** pengecekan dan peringatan pindah ke alat terpisah; satu VPS dengan pengecekan di atas tidak membutuhkannya.

Uptime Kuma atau Prometheus + Grafana dapat menjadi jalur lanjutan untuk pemeriksaan berkala, notifikasi, atau grafik metrik. Tempatkan pemantauan di mesin berbeda bila kamu perlu tetap mendeteksi VPS produksi yang mati total. Panduan ini tidak memasang dasbor tambahan.

## 3. Catat kegagalan layanan lewat OnFailure= {#s4}

OnFailure memicu unit lain ketika layanan masuk status failed. Gunakan drop-in 90-onfailure.conf tersendiri agar konfigurasi secret A3 tetap utuh. Contoh ini mencatat peringatan lokal, bukan mengirim notifikasi keluar.

### 3.1 Tulis unit templat peringatan

:::command title="Konfigurasi /etc/systemd/system/vps-alert@.service di VPS, bukan perintah shell"
```
# Template unit invoked automatically by OnFailure= when a monitored service fails
[Unit]
Description=Record failure alert for %i

[Service]
Type=oneshot
ExecStart=/usr/bin/logger -t vps-alert -p user.err "ALERT: systemd unit %i entered failed state on %H"
```
:::

:::success
Simpan di /etc/systemd/system/vps-alert@.service. Logger mencatat tag vps-alert dan prioritas error; %i menjadi instance, %H hostname. Jangan menaruh token notifikasi pada unit ini.
:::

### 3.2 Tulis kedua drop-in OnFailure

:::command title="Konfigurasi /etc/systemd/system/app.service.d/90-onfailure.conf + /etc/systemd/system/vps-backup.service.d/90-onfailure.conf di VPS, bukan perintah shell"
```
# Trigger vps-alert@.service whenever this unit enters the failed state
[Unit]
OnFailure=vps-alert@%n.service
```
:::

:::success
Simpan isi yang sama pada kedua lokasi drop-in yang disebut label. Buat kedua direktorinya dulu dengan perintah `sudo install -d` di langkah 3.3. Jangan menimpa drop-in secret A3. OnFailure berlaku ketika unit masuk failed; ini bukan pemeriksaan respons HTTP atau seluruh kejadian restart.
:::

### 3.3 Muat ulang dan uji templat

:::command title="VPS: sebagai user sudo (username)"
```
# Create drop-in directories without touching existing A3 drop-in files
sudo install -d -m 755 -o root -g root /etc/systemd/system/app.service.d /etc/systemd/system/vps-backup.service.d
# (After saving vps-alert@.service and both 90-onfailure.conf files)
sudo systemctl daemon-reload

# Verify systemd sees OnFailure= on both units
systemctl show -p OnFailure app.service vps-backup.service

# Test the alert template safely without breaking app.service
sudo systemctl start vps-alert@app.service
sudo journalctl -t vps-alert -n 10 --no-pager
```
:::

:::success
Properti OnFailure harus memuat unit templat hasil perluasan %n. Journal uji manual menampilkan pesan bertag vps-alert tanpa merusak aplikasi. Uji ini membuktikan templat dapat berjalan, belum membuktikan pemicu kegagalan otomatis ujung ke ujung.
:::

![Dua unit layanan terhubung ke lonceng peringatan amber melalui jalur hijau bercahaya, dengan kaca pembesar di depan jalur.](2026-12-08-a6-isi-2-deteksi-kegagalan-v1.webp)

Peringatan OnFailure di sini hanya catatan lokal: bila VPS atau jaringan benar-benar mati, journal tidak bisa mengirim pesan keluar.

## 4. Kelola pembaruan keamanan dan reboot terencana {#s5}

Periksa konfigurasi update yang terpasang, lalu uji simulasi. Ubuntu 24.04 dapat me-restart layanan lewat needrestart meskipun reboot otomatis dinonaktifkan.

### 4.1 Periksa update dan jalankan dry-run

:::command title="VPS: sebagai user sudo (username)"
```
# Inspect auto-upgrade switches and active APT timers
cat /etc/apt/apt.conf.d/20auto-upgrades
systemctl list-timers apt-daily.timer apt-daily-upgrade.timer --no-pager

# Run a safe dry-run simulation and check the latest unattended-upgrades log
sudo unattended-upgrade -v --dry-run
sudo tail -n 25 /var/log/unattended-upgrades/unattended-upgrades.log
```
:::

:::success
Periksa kedua opsi APT bernilai 1, kedua timer terjadwal, dan dry-run selesai tanpa error. Jika paket atau konfigurasi tidak ada pada image VPS, selesaikan penyiapan menurut S1 sebelum melanjutkan. Simulasi bukan pemasangan patch nyata.
:::

Aturan log, paket, image penyedia, dan kebutuhan aplikasi berbeda-beda, jadi periksa pengaturan yang berlaku sebelum mengandalkan otomatisasi; panduan ini untuk satu VPS, dan HTTPS serta perawatan tidak mengubah contoh Python A2 menjadi server produksi.

### 4.2 Opsional: kecualikan layanan dari restart otomatis

:::command title="Konfigurasi /etc/needrestart/conf.d/90-app-manual.conf di VPS, bukan perintah shell"
```
# Optional: exclude app.service from automatic needrestart restarts (restart it during maintenance)
$nrconf{override_rc} = {
    qr(^app\.service$) => 0,
};
```
:::

:::success
Simpan hanya bila kamu memang mengambil tanggung jawab restart app.service secara manual. Needrestart biasanya me-restart layanan terdampak; pengecualian dapat membuat proses terus memakai pustaka lama sampai dijadwalkan ulang. Tinjau konfigurasi pengecualian yang sudah ada sebelum menerapkan contoh ini.
:::

### 4.3 Periksa kebutuhan reboot

:::command title="VPS: sebagai user sudo (username)"
```
# Check whether Ubuntu requests a planned reboot and which packages triggered it
if [ -f /var/run/reboot-required ]; then
    cat /var/run/reboot-required
    cat /var/run/reboot-required.pkgs 2>/dev/null || true
else
    echo "No reboot required right now"
fi

# Confirm automatic reboot remains disabled unless you intentionally schedule one
grep -E 'Automatic-Reboot' /etc/apt/apt.conf.d/50unattended-upgrades
```
:::

:::success
Jika penanda reboot ada, pastikan backup terbaru dan pilih jam perawatan. Baris grep dapat berupa komentar atau ditimpa konfigurasi lain; jangan menganggapnya bukti tunggal nilai efektif Automatic-Reboot. Setelah reboot, masuk kembali dan ulangi cek layanan serta GET HTTPS.
:::

### 4.4 Catatan opsional: Ubuntu Pro dan Livepatch

**Kapan dipakai:** saat kamu tidak bisa segera reboot setelah perbaikan kernel dan sudah memakai Ubuntu Pro. **Yang berubah:** sebagian perbaikan kernel berlaku tanpa reboot segera; bila dilewati, kamu reboot sesuai rencana di 4.3.

Livepatch dapat menambal kerentanan kernel tingkat high dan critical tanpa reboot segera. Ini memerlukan Ubuntu Pro, snapd, serta kernel yang didukung. Periksa kompatibilitas dan kapasitas memori di S12-S13. Livepatch bukan pengganti restart layanan atau reboot terencana selamanya.

![Keping pembaruan diarahkan ke slot server di samping perisai hijau, panah reboot berwarna amber, kalender, dan jam.](2026-12-08-a6-isi-3-pembaruan-reboot-v1.webp)

## 5. Susun rutinitas perawatan dan tutup jalur A1-A6 {#s6}

A1-A6 menjadi fondasi pengelolaan aplikasi umum: akses, layanan, secret, HTTPS, backup, lalu perawatan. Ukurannya adalah hasil pemeriksaan pada aplikasimu sendiri.

### 5.1 Jalankan pemeriksaan mingguan

:::command title="VPS: sebagai user sudo (username)"
```
# Quick weekly VPS health summary: failed units, alerts, backup timer, disk, RAM, reboot flag
systemctl --failed --no-pager
sudo journalctl -t vps-alert --since "7 days ago" --no-pager
systemctl status vps-backup.timer --no-pager | head -n 10
df -h -x tmpfs -x devtmpfs
free -h
ls -l /var/run/reboot-required 2>/dev/null || echo "No reboot required"
```
:::

:::success
Harapkan tidak ada unit gagal yang belum ditangani, timer menunggu, dan kapasitas cukup. Tinjau peringatan baru dan penanda reboot. Tidak adanya catatan alert tidak membuktikan semua layanan atau jaringan selalu sehat.
:::

### 5.2 Jadwal perawatan sederhana

| Kapan | Pemeriksaan |
|---|---|
| Mingguan | Unit gagal, alert, timer backup, disk, RAM, dan GET HTTPS dari luar |
| Bulanan | Log update, ukuran journal dan Caddy, serta restore A5 dan pembersihannya |
| Sesudah konfigurasi berubah atau reboot | Validasi Caddy, cek layanan, respons aplikasi, dan backup berikutnya |

## Checklist akhir {#s7}

:::checklist
- 0. Layanan inti dan timer aktif tanpa unit gagal yang belum ditangani; `app.service` aktif di `127.0.0.1:3000` dan respons aplikasinya diperiksa (A2)
- 1. Batas journal `200M`, ruang cadangan `1G`, dan retensi `1month` sudah diterapkan sesuai kebutuhan
- 2. HTTPS tepercaya dan log akses berotasi sudah diperiksa (A4); rotasi Caddy `20MiB`, 5 arsip, `336h` diterapkan setelah restart yang direncanakan
- 3. Templat alert dan kedua drop-in terpasang; uji manual terlihat di journal
- 4. Dry-run update lulus; tanggung jawab restart dan reboot dipahami
- 5. A1-A5 tetap terpelihara: akses SSH, user sudo `username`, dan pembatasan firewall (A1); secret di luar Git dan drop-in secret tidak ditimpa (A3); backup off-site terbaru dan uji pemulihan berkala lulus (A5)
- Seluruh checklist ditinjau sebelum lanjut ke A7
:::

## Terapkan lewat agent-mu {#agent}

:::warn
Jangan tempel token, password, atau key ke chat agent.
:::

:::tabs
:::tab key="ready" label="Siap pakai"

Tanpa mengisi apa pun: salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Blok ini memakai nilai bawaan (mode Pandu, pemula, peringatan hanya di journal lokal (seperti di artikel); agent memeriksa layanan lewat perintah baca-saja). Setelah menempel, berikan teks artikelnya ke agent. Baca setiap perintah sebelum menyetujuinya. Ingin mengatur lingkunganmu sendiri? Pilih “Isi sendiri”.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya menerapkan artikel ini di server saya sendiri:
"Pantau Aplikasi VPS dan Kelola Pembaruan Keamanan".
Artikel memakai Ubuntu 24.04 LTS sebagai contoh. Lingkungan saya bisa
berbeda, jadi bantu saya menyesuaikannya dan sebutkan dengan jelas
apa yang kamu ubah.

LINGKUNGAN SAYA (nilai siap pakai; tidak ada yang perlu diisi.
"Periksa sendiri" berarti: periksa dengan perintah baca-saja, dan
tanya saya bila ragu.)
- OS dan versi: periksa sendiri
- User sudo: periksa sendiri
- Layanan yang dipantau: app.service, caddy.service, vps-backup.timer
- Kanal peringatan: hanya journal lokal (seperti di artikel)
- Domain situs di Caddyfile: periksa Caddyfile sendiri, lalu tanya saya
- Ukuran server (RAM dan disk): periksa sendiri
- Jendela pemeliharaan untuk reboot: tanya saya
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
  risikonya: me-reboot tanpa konfirmasi saya dan backup terbaru,
  menaruh token notifikasi di berkas unit, mengikat ke 0.0.0.0,
  mengubah atau mematikan firewall, memakai chmod 777, mengubah
  konfigurasi SSH, atau menjalankan skrip unduhan (curl | sh).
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
- Buat folder sebelum saya menyimpan berkas ke dalamnya, persis dengan
  perintah artikel; biarkan drop-in secret A3 tidak tersentuh.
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
   (mis. systemctl --failed, systemctl is-active app.service caddy.service, df -h)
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

Tahap, sesuai urutan artikel. Tahap 1 sampai 4 mengubah sistem,
jadi aturan konfirmasi berlaku di setiap langkahnya.
0. Periksa unit gagal, layanan, timer, disk, RAM, dan load.
1. Saring journal sesuai artikel. Siapkan drop-in
   /etc/systemd/journald.conf.d/10-retention.conf dengan
   SystemMaxUse=200M, SystemKeepFree=1G, MaxRetentionSec=1month.
   Minta izin sebelum restart systemd-journald dan penghapusan
   arsip lewat journalctl --rotate --vacuum-size=200M.
2. Tambahkan log ke /etc/caddy/Caddyfile, pertahankan A4.
   Gunakan /var/log/caddy/access.log dengan roll_size 20MiB,
   roll_keep 5, dan roll_keep_for 336h. Validasi sebelum restart.
   Minta izin sebelum systemctl restart caddy; reload saja tidak
   cukup untuk perubahan opsi berkas log. Baca log lalu uji HTTPS
   dari luar VPS sesuai artikel, termasuk batas HEAD contoh A2.
3. Siapkan /etc/systemd/system/vps-alert@.service dan kedua
   90-onfailure.conf di /etc/systemd/system/app.service.d/ serta
   /etc/systemd/system/vps-backup.service.d/ tanpa menimpa A3.
   Setelah izin, daemon-reload dan uji templat persis artikel.
   Catatan lokal bukan notifikasi eksternal atau uji gagal penuh.
4. Periksa /etc/apt/apt.conf.d/20auto-upgrades dan timer APT.
   Jalankan unattended-upgrade -v --dry-run sesuai artikel.
   Pengecualian /etc/needrestart/conf.d/90-app-manual.conf opsional;
   jangan terapkan tanpa keputusan saya dan rencana restart manual.
   Periksa /var/run/reboot-required dan konfigurasi reboot.
   Reboot hanya setelah izin dan backup terbaru; sesudahnya masuk
   kembali lewat SSH, lalu uji layanan serta GET HTTPS.
   Ubuntu Pro dan Livepatch hanya catatan opsional.
5. Ikuti pemeriksaan mingguan, bulanan, dan pasca-perubahan.
   Sertakan uji pemulihan A5; jangan menyatakan siap produksi
   hanya karena semua contoh perintah telah selesai.

Butir opsional (2.5 pemantauan banyak server, 4.2 pengecualian
needrestart, 4.4 Ubuntu Pro dan Livepatch): jelaskan bila relevan dan
terapkan satu hanya setelah saya memilihnya.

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
| Layanan yang dipantau | `app.service`, `caddy.service` | Boleh, kosong berarti daftar artikel |
| Kanal peringatan | hanya journal lokal | Boleh, kosong berarti hanya journal lokal |
| Domain situs di Caddyfile | `example.com` | Boleh, agent memeriksa |
| Ukuran server (RAM dan disk) | RAM 2 GB / disk 40 GB | Boleh, agent memeriksa |
| Jendela pemeliharaan untuk reboot | Minggu 02:00 | Boleh, agent bertanya sebelum reboot apa pun |
| Snapshot atau backup sudah ada | ya / tidak / tidak tahu | Boleh, agent tetap bertanya sebelum mengubah apa pun |
| Akses konsol web penyedia | ya / tidak / tidak tahu | Boleh |
| Pengalaman saya | pemula / menengah / mahir | Boleh, kosong berarti pemula |
| MODE | Ketat / Pandu / Cepat | Boleh, kosong berarti Pandu |

Jangan isi password, token, atau key di isian mana pun.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya menerapkan artikel ini di server saya sendiri:
"Pantau Aplikasi VPS dan Kelola Pembaruan Keamanan".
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
- Layanan yang dipantau: [ISI: nama unit; kosong = app.service, caddy.service, vps-backup.timer]
- Kanal peringatan: [ISI: hanya journal lokal / lainnya; kosong = hanya journal lokal]
- Domain situs di Caddyfile: [ISI: mis. example.com]
- Ukuran server (RAM dan disk): [ISI: mis. RAM 2 GB, disk 40 GB; kosong = periksa]
- Jendela pemeliharaan untuk reboot: [ISI: mis. Minggu 02:00; kosong = tanya saya]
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
  risikonya: me-reboot tanpa konfirmasi saya dan backup terbaru,
  menaruh token notifikasi di berkas unit, mengikat ke 0.0.0.0,
  mengubah atau mematikan firewall, memakai chmod 777, mengubah
  konfigurasi SSH, atau menjalankan skrip unduhan (curl | sh).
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
- Buat folder sebelum saya menyimpan berkas ke dalamnya, persis dengan
  perintah artikel; biarkan drop-in secret A3 tidak tersentuh.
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
   (mis. systemctl --failed, systemctl is-active app.service caddy.service, df -h)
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

Tahap, sesuai urutan artikel. Tahap 1 sampai 4 mengubah sistem,
jadi aturan konfirmasi berlaku di setiap langkahnya.
0. Periksa unit gagal, layanan, timer, disk, RAM, dan load.
1. Saring journal sesuai artikel. Siapkan drop-in
   /etc/systemd/journald.conf.d/10-retention.conf dengan
   SystemMaxUse=200M, SystemKeepFree=1G, MaxRetentionSec=1month.
   Minta izin sebelum restart systemd-journald dan penghapusan
   arsip lewat journalctl --rotate --vacuum-size=200M.
2. Tambahkan log ke /etc/caddy/Caddyfile, pertahankan A4.
   Gunakan /var/log/caddy/access.log dengan roll_size 20MiB,
   roll_keep 5, dan roll_keep_for 336h. Validasi sebelum restart.
   Minta izin sebelum systemctl restart caddy; reload saja tidak
   cukup untuk perubahan opsi berkas log. Baca log lalu uji HTTPS
   dari luar VPS sesuai artikel, termasuk batas HEAD contoh A2.
3. Siapkan /etc/systemd/system/vps-alert@.service dan kedua
   90-onfailure.conf di /etc/systemd/system/app.service.d/ serta
   /etc/systemd/system/vps-backup.service.d/ tanpa menimpa A3.
   Setelah izin, daemon-reload dan uji templat persis artikel.
   Catatan lokal bukan notifikasi eksternal atau uji gagal penuh.
4. Periksa /etc/apt/apt.conf.d/20auto-upgrades dan timer APT.
   Jalankan unattended-upgrade -v --dry-run sesuai artikel.
   Pengecualian /etc/needrestart/conf.d/90-app-manual.conf opsional;
   jangan terapkan tanpa keputusan saya dan rencana restart manual.
   Periksa /var/run/reboot-required dan konfigurasi reboot.
   Reboot hanya setelah izin dan backup terbaru; sesudahnya masuk
   kembali lewat SSH, lalu uji layanan serta GET HTTPS.
   Ubuntu Pro dan Livepatch hanya catatan opsional.
5. Ikuti pemeriksaan mingguan, bulanan, dan pasca-perubahan.
   Sertakan uji pemulihan A5; jangan menyatakan siap produksi
   hanya karena semua contoh perintah telah selesai.

Butir opsional (2.5 pemantauan banyak server, 4.2 pengecualian
needrestart, 4.4 Ubuntu Pro dan Livepatch): jelaskan bila relevan dan
terapkan satu hanya setelah saya memilihnya.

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
| S1: Ubuntu Server Documentation, Automatic updates, [S1](https://documentation.ubuntu.com/server/how-to/software/automatic-updates/) | Tidak dicantumkan pada halaman (copyright 2026) | 8 Des 2026 |
| S2: Ubuntu Server Documentation, Package management, [S2](https://documentation.ubuntu.com/server/how-to/software/package-management/) | Tidak dicantumkan pada halaman (copyright 2026) | 8 Des 2026 |
| S3: Ubuntu Changelogs (resmi), Daftar paket `unattended-upgrades` (`main`), [S3](https://changelogs.ubuntu.com/changelogs/pool/main/u/unattended-upgrades/) | Cabang 24.04 `unattended-upgrades_2.9.1+nmu4ubuntu1/` bertanggal 12 Feb 2024 | 8 Des 2026 |
| S4: Ubuntu Changelogs (resmi), Daftar paket `needrestart` (`main`), [S4](https://changelogs.ubuntu.com/changelogs/pool/main/n/needrestart/) | Cabang 24.04 `needrestart_3.6-7ubuntu4/` (4 Apr 2024) hingga `needrestart_3.6-7ubuntu4.6/` (17 Nov 2026) | 8 Des 2026 |
| S5: systemd v255 Manpage, `systemctl(1)`, [S5](https://www.freedesktop.org/software/systemd/man/255/systemctl.html) | Versi systemd 255 (cabang Ubuntu 24.04) | 8 Des 2026 |
| S6: systemd v255 Manpage, `journalctl(1)`, [S6](https://www.freedesktop.org/software/systemd/man/255/journalctl.html) | Versi systemd 255 (cabang Ubuntu 24.04) | 8 Des 2026 |
| S7: systemd v255 Manpage, `journald.conf(5)`, [S7](https://www.freedesktop.org/software/systemd/man/255/journald.conf.html) | Versi systemd 255 (cabang Ubuntu 24.04) | 8 Des 2026 |
| S8: systemd v255 Manpage, `systemd.unit(5)`, [S8](https://www.freedesktop.org/software/systemd/man/255/systemd.unit.html) | Versi systemd 255 (cabang Ubuntu 24.04) | 8 Des 2026 |
| S9: Caddy Documentation, `log` (Caddyfile directive), [S9](https://caddyserver.com/docs/caddyfile/directives/log) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S10: Caddy Documentation, Logging, [S10](https://caddyserver.com/docs/logging) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S11: Linux man-pages, `df(1)`, `free(1)`, `uptime(1)`, [S11.1](https://man7.org/linux/man-pages/man1/df.1.html) · [S11.2](https://man7.org/linux/man-pages/man1/free.1.html) · [S11.3](https://man7.org/linux/man-pages/man1/uptime.1.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S12: Canonical Livepatch Documentation, Overview, [S12](https://ubuntu.com/security/livepatch/docs) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S13: Ubuntu Pro Client Documentation, How to manage Livepatch & Which services are for me?, [S13.1](https://documentation.ubuntu.com/pro-client/en/docs/howtoguides/enable_livepatch/) · [S13.2](https://documentation.ubuntu.com/pro-client/en/docs/explanations/which_services/) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S14: RFC Editor, RFC 2606 & RFC 5737, [S14.1](https://www.rfc-editor.org/rfc/rfc2606) · [S14.2](https://www.rfc-editor.org/rfc/rfc5737) | RFC 2606: Jun 1999; RFC 5737: Jan 2010 | 8 Des 2026 |
| S15: Ubuntu Manpages (Noble 24.04), `needrestart(1)` & `unattended-upgrade(8)`, [S15.1](https://manpages.ubuntu.com/manpages/noble/en/man1/needrestart.1.html) · [S15.2](https://manpages.ubuntu.com/manpages/noble/en/man8/unattended-upgrade.8.html) | Tidak diketahui | 8 Des 2026: rujukan tambahan; tidak terbaca, bukan dasar klaim |

## Tanya jawab {#s10}

:::faq
? Apakah satu VPS pemula perlu memasang Grafana atau layanan pemantauan berbayar?
Tidak, untuk satu VPS kamu bisa memulai dengan alat bawaan Ubuntu 24.04: systemctl, journalctl, log akses Caddy, dan df atau free. Kombinasi ini ringan tanpa biaya tambahan. Pertimbangkan Uptime Kuma atau Prometheus dan Grafana baru ketika kamu mengelola banyak server atau membutuhkan dasbor grafik jangka panjang.

? Bagaimana mencegah log systemd dan log akses Caddy memenuhi disk VPS?
Batasi ukuran systemd-journald memakai berkas drop-in di /etc/systemd/journald.conf.d/ dengan SystemMaxUse dan SystemKeepFree, lalu jalankan journalctl --rotate --vacuum-size saat perlu. Untuk Caddy, aktifkan rotasi roll_size, roll_keep, dan roll_keep_for pada blok log, kemudian restart layanan Caddy agar perubahan opsi berkas log benar-benar diterapkan.

? Apakah unattended-upgrades di Ubuntu 24.04 otomatis me-reboot VPS setelah update keamanan?
Tidak secara bawaan, karena Unattended-Upgrade::Automatic-Reboot bernilai false. Namun sejak Ubuntu 24.04 LTS, needrestart otomatis me-restart layanan terdampak setelah pustaka diperbarui. Untuk pembaruan kernel, sistem membuat berkas /var/run/reboot-required agar kamu bisa menjadwalkan reboot terencana pada jam sepi sambil memantau layanan kembali aktif.

? Apakah Ubuntu Pro Livepatch wajib dipakai agar keamanan VPS tetap terjaga?
Tidak wajib; unattended-upgrades bawaan ditambah jadwal reboot terencana sudah cukup aman bagi sebagian besar VPS tunggal. Livepatch bersifat opsional untuk menambal kerentanan kernel kritis tanpa reboot segera, tetapi memerlukan langganan Ubuntu Pro, snapd, dan kernel yang didukung, serta tidak cocok untuk VPS bermemori sangat kecil atau pengganti reboot selamanya.
:::

Informasi ini cepat berubah; cek sumber resmi untuk versi yang terpasang.
