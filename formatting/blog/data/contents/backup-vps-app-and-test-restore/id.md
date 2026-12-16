---
title: Backup Aplikasi VPS dan Uji Pemulihannya
lead: Siapkan backup terenkripsi aplikasi VPS Ubuntu 24.04 dengan Restic dan systemd timer, kirim salinan off-site, lalu uji pemulihan ke folder sementara aman.
heroAlt: Lengkungan hijau bercahaya menghubungkan server ke brankas cadangan bergembok, lalu panah melengkung mengarah ke kotak uji di depan.
ogAlt: Server krem terhubung ke kapsul cadangan bergembok, dengan panah hijau yang mengarah ke kubus uji.
ctaTitle: Uji pemulihan berhasil?
ctaText: Cocokkan hasilmu dengan checklist akhir sebelum lanjut ke A6.
ctaBtn: Buka checklist
ctaHref: #s7
nextTitle: Lanjut ke A6
nextText: Setelah backup dan uji pemulihan lolos, lanjutkan ke A6 untuk memantau aplikasi, mendeteksi kegagalan backup, dan mengelola pembaruan keamanan.
nextBtn: Cek daftar periksa
nextHref: #s7
---

:::quick
## Ringkasan cepat
1. Petakan kode, unit, drop-in, secret, konfigurasi Caddy, dan data TLS.
2. Enkripsi backup yang berisi secret; jauhkan semua secret dari Git.
3. Simpan password Restic terpisah di pengelola kata sandi offline.
4. Buat snapshot dan salinan di luar VPS.
5. Atur timer, retensi, dan pemeriksaan integritas.
6. Pulihkan ke folder 700, bandingkan dengan diff dan sha256sum, lalu hapus hasil uji.
:::

:::prereq
## Sebelum mulai

- Sudah selesai: A1, A2, A3, dan A4.
- Akses user sudo username ke berkas aplikasi dan konfigurasinya.
- Pengelola kata sandi offline untuk password Restic.
- Lokasi backup di luar VPS; untuk SFTP, siapkan akses SSH key dan verifikasi host tujuan.
:::

Aplikasi, secret, dan HTTPS dari A2-A4 perlu cadangan yang bisa dipulihkan. Kamu akan memakai Restic untuk enkripsi, systemd.timer untuk jadwal, salinan off-site untuk kehilangan VPS, dan restore sementara untuk memeriksa hasilnya.

## 0. Petakan berkas penting dan aturan keamanan backup {#s1}

Tentukan apa yang dicadangkan, kapan, di mana, dan bagaimana memulihkannya. Backup yang berisi secret wajib terenkripsi. Secret dan password repositori tidak boleh masuk Git. Simpan password pembuka Restic secara terpisah di pengelola kata sandi offline.

### 0.1 Periksa jalur A2-A4

:::command title="VPS: sebagai user sudo (username)"
```
# Inspect existing A2-A4 paths and permissions before building the backup list
sudo ls -ld /opt/app /etc/systemd/system/app.service /etc/app /etc/caddy/Caddyfile /var/lib/caddy/.local/share/caddy
sudo stat -c '%a %U:%G %n' /etc/app/app.env

# Optional: check whether A3 Option 2 (systemd-creds) files exist on this VPS
sudo ls -ld /etc/credstore.encrypted /var/lib/systemd/credential.secret 2>/dev/null || echo "A3 Option 2 not present"
```
:::

:::success
Harapkan jalur yang sesuai pilihan A3 tersedia. Jika memakai credentials saja, `/etc/app/app.env` dapat tidak ada; jangan menganggapnya gagal tanpa melihat opsi yang dipakai. Dua jalur credentials dan kunci host perlu dipasangkan jika memakai enkripsi kunci host. Untuk TPM2, simpan nilai secret utama secara offline karena chip asal tidak ikut berpindah.
:::

Contoh ini berfokus pada berkas dan konfigurasi; database yang sedang jalan butuh dump yang konsisten, dan snapshot saat data berubah belum tentu konsisten bagi aplikasi.

## 1. Pasang Restic dan siapkan repositori terenkripsi {#s2}

Restic tersedia lewat apt Ubuntu 24.04 dan mengenkripsi data serta metadata secara bawaan. Format repositori v2 mendukung kompresi. Gunakan repositori lokal untuk latihan, lalu siapkan lokasi terpisah agar backup tidak hilang bersama disk VPS.

### 1.1 Pasang Restic

:::command title="VPS: sebagai user sudo (username)"
```
# Install Restic from Ubuntu 24.04's official repository and verify its version
sudo apt update
sudo apt install --yes restic
restic version
```
:::

:::success
Harapkan `restic version` menampilkan versi terpasang; catatan paket Ubuntu 24.04 menunjukkan seri 0.16.4 (S11). Jika apt gagal, selesaikan error repositori sebelum lanjut.
:::

### 1.2 Buat dan simpan password secara offline

:::command title="VPS: sebagai user sudo (username)"
```
# Create a root-only backup config directory and generate a random repository password
sudo install -d -m 700 -o root -g root /etc/backup
sudo sh -c 'umask 077 && openssl rand -base64 32 > /etc/backup/restic.pass'
sudo chmod 600 /etc/backup/restic.pass

# Print the password once so you can copy it into an offline password manager
sudo cat /etc/backup/restic.pass
```
:::

:::success
Direktori konfigurasi harus root-only dan password berizin 600. Salin keluaran sekali ke pengelola kata sandi offline di terminal privat tanpa perekaman. Jangan kirim nilainya ke chat, Git, atau log. Membersihkan layar tidak menghapus scrollback atau rekaman terminal. Jangan jalankan ulang pembangkit ini untuk repositori yang sudah ada: menimpa password dapat membuatmu kehilangan akses.
:::

Kredensial yang terikat TPM2 tidak bisa dipindah hanya dengan menyalin berkas, jadi lindungi nilai master dan password repositori secara terpisah.

### 1.3 Tulis konfigurasi repositori

:::command title="Konfigurasi /etc/backup/restic.env di VPS, bukan perintah shell"
```
# Recommended for production: off-site SFTP repository (requires passwordless SSH key)
# RESTIC_REPOSITORY=sftp:username@backup.example.com:/srv/restic-repo

# Local practice repository (switch to SFTP or sync off-site before production)
RESTIC_REPOSITORY=/var/backups/restic-repo
RESTIC_PASSWORD_FILE=/etc/backup/restic.pass
```
:::

:::success
Simpan sebagai `/etc/backup/restic.env`, milik root. Pilih satu RESTIC_REPOSITORY aktif. Untuk SFTP, siapkan autentikasi SSH key bagi proses root yang menjalankan backup dan verifikasi host tujuan. Password Restic tetap dibutuhkan, terpisah dari autentikasi SSH.
:::

### 1.4 Batasi izin dan inisialisasi

:::command title="VPS: sebagai user sudo (username)"
```
# Restrict permissions on restic.env, create the local repo directory, and initialize Restic
sudo chmod 600 /etc/backup/restic.env
sudo install -d -m 700 -o root -g root /var/backups/restic-repo
sudo bash -c 'set -a; source /etc/backup/restic.env; set +a; restic init'
```
:::

:::success
Harapkan pesan repositori berhasil dibuat. Pastikan password offline sudah tersimpan sebelum lanjut. Repositori lokal ini belum melindungi dari kehilangan VPS; alihkan ke SFTP atau buat salinan off-site.
:::

### 1.5 Alternatif singkat: BorgBackup

**Kapan dipakai:** hanya bila kamu sudah memakai Borg atau mengendalikan perangkat lunak di server tujuan; selain itu tetap pakai Restic. Alternatif ini tidak mengubah langkah panduan.

BorgBackup juga menawarkan deduplikasi dan enkripsi sisi klien. Pilih enkripsi saat inisialisasi; untuk tujuan SSH, server tujuan perlu mendukung Borg. Restic memakai SFTP standar sehingga tidak membutuhkan biner backup tambahan di tujuan. Rujukan alternatif tersedia di S12 dan S14.

![Ikon berkas dan kunci amber mengikuti jalur cahaya menuju koper cadangan bergembok, sementara kartu kunci utama berada di brankas terpisah.](2026-12-08-a5-isi-1-peta-enkripsi-v1.webp)

## 2. Jalankan backup pertama dan kirim salinan off-site {#s3}

Periksa cakupan daftar jalur sebelum mengandalkan jadwal otomatis. Salinan di luar VPS bukan pengganti uji pemulihan.

### 2.1 Tulis daftar jalur backup

:::command title="Konfigurasi /etc/backup/paths.txt di VPS, bukan perintah shell"
```
# Application files and systemd unit from A2
/opt/app
/etc/systemd/system/app.service

# Application secrets directory and service drop-ins from A3
/etc/app
/etc/systemd/system/app.service.d

# Uncomment both lines below only if you use A3 Option 2 (systemd-creds host key)
# /etc/credstore.encrypted
# /var/lib/systemd/credential.secret

# Caddy config and persistent ACME data from A4
/etc/caddy/Caddyfile
/var/lib/caddy/.local/share/caddy
```
:::

:::success
Simpan hanya jalur yang memang ada. Aktifkan kedua baris credentials bila dipakai; bila opsi A3 tidak memakai `/etc/app`, sesuaikan daftar. Drop-in A3 di `/etc/systemd/system/app.service.d/` sudah ikut didaftarkan agar hubungan secret ke layanan ikut pulih. Komentar dan baris kosong diabaikan.
:::

### 2.2 Tulis daftar pengecualian

:::command title="Konfigurasi /etc/backup/excludes.txt di VPS, bukan perintah shell"
```
# Skip rebuildable caches and temporary files
__pycache__
*.pyc
*.tmp
```
:::

:::success
Daftar ini melewatkan cache dan berkas sementara. Pastikan pola tidak mengecualikan data yang dibutuhkan. Jika ada database aktif, buat dump konsisten sebelum snapshot; jangan mengandalkan salinan mentah yang sedang ditulis.
:::

### 2.3 Jalankan snapshot pertama

:::command title="VPS: sebagai user sudo (username)"
```
# Run the first encrypted backup snapshot and verify what was recorded
sudo bash -c 'set -a; source /etc/backup/restic.env; set +a; restic backup --files-from /etc/backup/paths.txt --exclude-file /etc/backup/excludes.txt --tag vps-app'
sudo bash -c 'set -a; source /etc/backup/restic.env; set +a; restic snapshots'
sudo bash -c 'set -a; source /etc/backup/restic.env; set +a; restic ls latest | head -n 40'
```
:::

:::success
Harapkan `snapshot ... saved`, snapshot bertag vps-app, dan jalur penting pada daftar isi. Tampilan head hanya menunjukkan sebagian daftar; tinjau seluruh cakupan bila perlu. Restic 0.16.4 belum menampilkan kolom Size pada snapshots. Jika ada jalur gagal dibaca, perbaiki sebelum menjadwalkan.
:::

### 2.4 Kirim repositori terenkripsi ke luar VPS

:::command title="VPS: sebagai user sudo (username)"
```
# Optional if using a local staging repo first: mirror the encrypted repo off-site over SSH
sudo rsync -aH --delete /var/backups/restic-repo/ username@backup.example.com:/srv/restic-repo/
```
:::

:::success
Jalankan hanya bila memakai repositori lokal dan tujuan SSH sudah disiapkan. `--delete` menghapus berkas tujuan yang tidak ada di sumber: pastikan direktori tujuan khusus repositori ini. Hindari sinkronisasi saat backup atau prune berjalan. Setelah transfer sukses, uji pembacaan dan restore dari salinan off-site; kode keluar transfer saja belum membuktikan pemulihan. Unit di langkah 3 tidak menjalankan rsync otomatis.
:::

Backup lokal saja tidak melindungi bila VPS hilang; SFTP butuh akses SSH yang berfungsi untuk proses backup, jalur rsync di sini tetap manual, dan salinan luar VPS yang belum diuji jangan diandalkan.

## 3. Otomatiskan backup dan retensi dengan systemd timer {#s4}

Pasangkan layanan Type=oneshot dengan timer. ExecStart berhenti saat satu perintah gagal, sehingga backup gagal tidak dilanjutkan ke pemangkasan.

### 3.1 Tulis layanan backup

:::command title="Konfigurasi /etc/systemd/system/vps-backup.service di VPS, bukan perintah shell"
```
[Unit]
Description=Encrypted VPS app backup with Restic
Wants=network-online.target
After=network-online.target

[Service]
Type=oneshot
EnvironmentFile=/etc/backup/restic.env
ExecStart=/usr/bin/restic backup --files-from /etc/backup/paths.txt --exclude-file /etc/backup/excludes.txt --tag vps-app
ExecStart=/usr/bin/restic forget --keep-daily 7 --keep-weekly 4 --keep-monthly 6 --prune
ExecStart=/usr/bin/restic check --read-data-subset=10%
```
:::

:::success
Simpan unit dan cocokkan jalur biner `/usr/bin/restic`. Kebijakan menyimpan snapshot harian 7, mingguan 4, bulanan 6 lalu prune; penilaian mengikuti kelompok dan snapshot yang ada, bukan jaminan jumlah total tertentu. Pemeriksaan 10% mengambil sebagian data, bukan seluruh repositori.
:::

### 3.2 Tulis jadwal timer

:::command title="Konfigurasi /etc/systemd/system/vps-backup.timer di VPS, bukan perintah shell"
```
[Unit]
Description=Run VPS app backup daily

[Timer]
OnCalendar=*-*-* 03:00:00
RandomizedDelaySec=15m
Persistent=true

[Install]
WantedBy=timers.target
```
:::

:::success
Timer menjadwalkan pukul 03:00 menurut zona waktu server, ditambah jeda acak hingga 15 menit. Persistent mengejar jadwal yang terlewat ketika server mati. Cocokkan waktu pada list-timers setelah diaktifkan.
:::

### 3.3 Aktifkan dan uji satu kali jalan

:::command title="VPS: sebagai user sudo (username)"
```
# Reload systemd, enable the daily timer, and verify the next scheduled run
sudo systemctl daemon-reload
sudo systemctl enable --now vps-backup.timer
systemctl list-timers vps-backup.timer --no-pager

# Trigger one immediate backup run and inspect its journal logs
sudo systemctl start vps-backup.service
sudo journalctl -u vps-backup.service -n 40 --no-pager
```
:::

:::success
Harapkan jadwal NEXT dan log backup, prune, serta pemeriksaan tanpa error. Deactivated successfully atau status inactive setelah selesai normal untuk oneshot ini. Jika gagal, baca error sebelum mengandalkan timer.
:::

![Jam bundar berada di samping tiga kapsul cadangan hijau, sementara panah amber menunjukkan salinan lama terangkat dari rak.](2026-12-08-a5-isi-2-timer-retensi-v1.webp)

## 4. Uji pemulihan dan verifikasi integritas {#s5}

Pulihkan ke folder sementara milik root berizin 700, bukan langsung ke sistem aktif. Hasil restore berisi secret teks biasa dan kunci privat; periksa lalu hapus segera setelah selesai.

### 4.1 Periksa penuh dan pulihkan sementara

:::command title="VPS: sebagai user sudo (username)"
```
# 1. Verify full repository integrity (reads and authenticates all pack data)
sudo bash -c 'set -a; source /etc/backup/restic.env; set +a; restic check --read-data'

# 2. Create a root-only isolated restore directory (mode 700) to protect restored secrets
sudo rm -rf /tmp/restore-test
sudo install -d -m 700 -o root -g root /tmp/restore-test

# 3. Restore the latest snapshot into the isolated directory (never over live / during a test)
sudo bash -c 'set -a; source /etc/backup/restic.env; set +a; restic restore latest --target /tmp/restore-test'
```
:::

:::success
Lanjutkan restore hanya setelah pemeriksaan penuh lulus. Pastikan `/tmp/restore-test` khusus latihan sebelum menjalankan penghapusan awal. Harapkan restore tanpa error dekripsi dan folder tetap terlindungi. Jika pemeriksaan gagal, hentikan alur dan selidiki; jangan menjalankan baris berikutnya secara membabi buta.
:::

### 4.2 Bandingkan isi, hash, dan izin

:::command title="VPS: sebagai user sudo (username)"
```
# Compare restored application files, Caddyfile, and systemd unit against live copies
sudo diff -rq --exclude='__pycache__' /opt/app /tmp/restore-test/opt/app
sudo diff -u /etc/caddy/Caddyfile /tmp/restore-test/etc/caddy/Caddyfile
sudo diff -u /etc/systemd/system/app.service /tmp/restore-test/etc/systemd/system/app.service

# Compare SHA-256 checksums and file permissions of the A3 secret file
sudo sha256sum /etc/app/app.env /tmp/restore-test/etc/app/app.env
sudo stat -c '%a %U:%G %n' /etc/app/app.env /tmp/restore-test/etc/app/app.env
```
:::

:::success
Harapkan diff tanpa perbedaan, hash 64 karakter yang sama, dan izin secret 600 dengan kepemilikan sesuai A3. Bandingkan dengan sumber yang tidak berubah sejak snapshot. Cache yang dikecualikan atau perubahan data sesudah backup dapat menjelaskan perbedaan; selidiki, jangan langsung menyimpulkan korupsi. Untuk credentials-only, bandingkan jalur credentials yang benar-benar dipakai.
:::

### 4.3 Hapus hasil uji

:::command title="VPS: sebagai user sudo (username)"
```
# Delete the temporary restored copy so plaintext secrets do not remain in /tmp
sudo rm -rf /tmp/restore-test
ls -la /tmp/restore-test || true
```
:::

:::success
Harapkan No such file or directory. `|| true` menyamarkan kode keluar, jadi baca pesannya. Pastikan direktori uji tidak tersisa; penghapusan biasa ini bukan klaim penghapusan forensik pada media.
:::

![Panah dari brankas mengarah ke berkas di kotak uji berpagar, dengan kaca pembesar bertanda centang dan tempat sampah di sebelahnya.](2026-12-08-a5-isi-3-uji-restore-verifikasi-v1.webp)

## 5. Siapkan pemulihan darurat dan pemeriksaan rutin {#s6}

Simpan urutan pemulihan yang bisa diikuti ketika VPS asal tidak tersedia. Periksa snapshot, log, kapasitas, dan hasil uji restore secara berkala serta setelah mengubah daftar berkas penting.

### 5.1 Urutan pemulihan darurat

{.where}
**VPS pengganti: sebagai user sudo (username)**

1. Siapkan Ubuntu 24.04, SSH, akun app, firewall, Caddy, dan Restic mengikuti A1-A4.
2. Ambil password dari pengelola kata sandi offline dan hubungkan repositori off-site.
3. Pulihkan ke folder sementara root-only, periksa integritas, lalu tempatkan kode, unit, drop-in, secret, dan konfigurasi sesuai jalurnya. Periksa kepemilikan serta izin sebelum menyalakan layanan.
4. Untuk credentials TPM2, buat ulang dari nilai utama offline bila pindah mesin.
5. Muat ulang systemd, nyalakan layanan, sesuaikan DNS example.com, dan uji GET aplikasi serta kepercayaan HTTPS sesuai A4. Hapus hasil restore sementara setelah selesai.

:::success
layanan berfungsi memakai konfigurasi dan secret hasil pemulihan. Pemulihan beberapa berkas saja belum membuktikan seluruh aplikasi pulih.
:::

### 5.2 Periksa kesehatan backup

:::command title="VPS: sebagai user sudo (username)"
```
# Check timer schedule, recent backup logs, latest snapshots, and local disk usage
systemctl status vps-backup.timer --no-pager
sudo journalctl -u vps-backup.service -n 20 --no-pager
sudo bash -c 'set -a; source /etc/backup/restic.env; set +a; restic snapshots | tail -n 10'
df -h /var/backups
```
:::

:::success
Harapkan timer active (waiting), snapshot terbaru sesuai jadwal, log bebas error, dan kapasitas memadai. Jika memakai SFTP, periksa kapasitas tujuan juga; df lokal tidak mengukur ruang remote. Ulangi uji restore berkala, misalnya bulanan.
:::

## Checklist akhir {#s7}

:::checklist
- 0. Daftar mencakup kode, unit, drop-in A3, secret, Caddy, dan pasangan kunci host bila digunakan; secret tidak masuk Git dan backup berisi secret terenkripsi
- 1. Password repo berizin `600` dan tersedia terpisah dalam pengelola kata sandi offline
- 2. Salinan off-site dari repositori terenkripsi ada
- 3. Layanan backup dan timer sudah ditulis, dan satu uji jalan selesai
- 4. Salinan off-site berhasil dipakai untuk uji restore; pemeriksaan penuh, diff, hash, serta izin hasil restore sudah diperiksa; folder `/tmp/restore-test` sudah dihapus
- 5. Timer `enabled`, log bersih, retensi ditinjau, dan kapasitas cukup; urutan pemulihan darurat sudah disiapkan
- Seluruh checklist ditinjau sebelum lanjut ke A6
:::

## Terapkan lewat agent-mu {#agent}

:::warn
Jangan tempel token, password, atau key ke chat agent.
:::

:::tabs
:::tab key="ready" label="Siap pakai"

Tanpa mengisi apa pun: salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Blok ini memakai nilai bawaan (mode Pandu, pemula, repositori latihan lokal dulu, tanpa database; agent memeriksa jalur lewat perintah baca-saja). Setelah menempel, berikan teks artikelnya ke agent. Baca setiap perintah sebelum menyetujuinya. Ingin mengatur lingkunganmu sendiri? Pilih “Isi sendiri”.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya menerapkan artikel ini di server saya sendiri:
"Backup Aplikasi VPS dan Uji Pemulihannya".
Artikel memakai Ubuntu 24.04 LTS sebagai contoh. Lingkungan saya bisa
berbeda, jadi bantu saya menyesuaikannya dan sebutkan dengan jelas
apa yang kamu ubah.

LINGKUNGAN SAYA (nilai siap pakai; tidak ada yang perlu diisi.
"Periksa sendiri" berarti: periksa dengan perintah baca-saja, dan
tanya saya bila ragu.)
- OS dan versi: periksa sendiri
- User sudo: periksa sendiri
- Tujuan backup: repositori latihan lokal dulu; tanya saya soal off-site
- Host off-site (nama saja): belum ada
- Database: tidak ada
- Jalur data tambahan: hanya daftar artikel
- Opsi penyimpanan secret dari A3: periksa sendiri, lalu tanya saya
- Pengelola password offline siap: tanya saya sebelum tahap 1
- Jam backup (zona waktu server): 03:00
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
  risikonya: me-restore menimpa berkas yang sedang dipakai,
  menjalankan rsync --delete sebelum saya konfirmasi bahwa tujuannya
  khusus repositori ini, menghapus apa pun selain /tmp/restore-test,
  mengikat ke 0.0.0.0, mengubah atau mematikan firewall, memakai
  chmod 777, mengubah konfigurasi SSH, atau menjalankan skrip
  unduhan (curl | sh).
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
- Password repositori saya salin sendiri ke pengelola password
  offline, di terminal saya sendiri (tahap 1); kamu tidak pernah
  menjalankan cat padanya atau melihatnya. Bila saya memakai
  database, beri tahu bahwa artikel tidak memberi perintah dump
  untuk itu; jangan mengarang.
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
   (mis. sudo ls -ld /opt/app /etc/app /etc/caddy/Caddyfile, systemctl is-active app.service caddy.service)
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
0. Petakan jalur A2-A4 dan aturan enkripsi serta password terpisah.
1. Pasang Restic dari apt sesuai artikel. Saya menyimpan password
   /etc/backup/restic.pass sendiri di pengelola kata sandi offline.
   Jangan membaca atau mencetak password itu; langkah penyalinan
   privat saya kerjakan sendiri tanpa agent merekam hasilnya.
   Gunakan /etc/backup/restic.env dan RESTIC_PASSWORD_FILE.
   Jangan membuat ulang password repo yang sudah ada.
2. Tulis /etc/backup/paths.txt dan /etc/backup/excludes.txt persis
   artikel, termasuk /etc/systemd/system/app.service.d.
   Jalankan snapshot dan tinjau cakupannya sesuai artikel.
   SFTP memakai sftp:username@backup.example.com:/srv/restic-repo
   di restic.env; rsync memakai tujuan SSH persis artikel.
   Konfirmasikan tujuan sebelum rsync -aH --delete; jangan menyalin
   repo saat backup atau prune berjalan. Tidak ada jadwal rsync
   otomatis dalam contoh; jangan membuat perintah tambahan.
3. Tulis /etc/systemd/system/vps-backup.service dan
   /etc/systemd/system/vps-backup.timer sesuai artikel.
   Pertahankan --keep-daily 7 --keep-weekly 4 --keep-monthly 6
   --prune dan --read-data-subset=10%, sesuai blok lengkapnya.
   Setelah izin, daemon-reload, enable --now vps-backup.timer,
   lalu start vps-backup.service dan periksa journal.
4. Minta izin sebelum check --read-data, restore, dan penghapusan.
   Pastikan /tmp/restore-test khusus latihan, root:root berizin 700.
   Restore latest --target /tmp/restore-test, bukan ke sistem aktif.
   Bandingkan dengan diff, sha256sum, dan stat sesuai artikel,
   lalu konfirmasikan penghapusan /tmp/restore-test.
5. Jelaskan urutan pemulihan darurat; jangan menimpa sistem aktif
   sebagai latihan. Periksa timer, log, snapshot, dan kapasitas.
   Ingatkan uji restore berkala, termasuk dari salinan off-site.

Catatan opsional BorgBackup (1.5): pakai Restic seperti di artikel
kecuali saya minta lain.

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
| Tujuan backup | lokal / SFTP / rsync / tidak tahu | Boleh, kosong berarti latihan lokal dulu |
| Host off-site (nama saja) | `backup.example.com` | Boleh |
| Database | tidak ada / SQLite / PostgreSQL / MySQL / lainnya | Boleh, kosong berarti tidak ada |
| Jalur data tambahan | `/srv/uploads` | Boleh |
| Opsi penyimpanan secret dari A3 | 1 / 2 / keduanya / tidak tahu | Boleh, agent memeriksa |
| Pengelola password offline siap | ya / tidak | Tidak, tahap 1 membutuhkannya |
| Jam backup (zona waktu server) | `03:00` | Boleh, kosong berarti 03:00 |
| Snapshot atau backup sudah ada | ya / tidak / tidak tahu | Boleh, agent tetap bertanya sebelum mengubah apa pun |
| Akses konsol web penyedia | ya / tidak / tidak tahu | Boleh |
| Pengalaman saya | pemula / menengah / mahir | Boleh, kosong berarti pemula |
| MODE | Ketat / Pandu / Cepat | Boleh, kosong berarti Pandu |

Jangan isi password, token, atau key di isian mana pun.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya menerapkan artikel ini di server saya sendiri:
"Backup Aplikasi VPS dan Uji Pemulihannya".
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
- Tujuan backup: [ISI: repositori latihan lokal / SFTP off-site / salinan rsync / tidak tahu]
- Host off-site (nama saja): [ISI: mis. backup.example.com; kosong = belum ada]
- Database: [ISI: tidak ada / SQLite / PostgreSQL / MySQL / lainnya]
- Jalur data tambahan: [ISI: jalur selain daftar artikel; kosong = hanya daftar artikel]
- Opsi penyimpanan secret dari A3: [ISI: 1 / 2 / keduanya / tidak tahu]
- Pengelola password offline siap: [ISI: ya / tidak]
- Jam backup (zona waktu server): [ISI: mis. 03:00; kosong = 03:00]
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
  risikonya: me-restore menimpa berkas yang sedang dipakai,
  menjalankan rsync --delete sebelum saya konfirmasi bahwa tujuannya
  khusus repositori ini, menghapus apa pun selain /tmp/restore-test,
  mengikat ke 0.0.0.0, mengubah atau mematikan firewall, memakai
  chmod 777, mengubah konfigurasi SSH, atau menjalankan skrip
  unduhan (curl | sh).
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
- Password repositori saya salin sendiri ke pengelola password
  offline, di terminal saya sendiri (tahap 1); kamu tidak pernah
  menjalankan cat padanya atau melihatnya. Bila saya memakai
  database, beri tahu bahwa artikel tidak memberi perintah dump
  untuk itu; jangan mengarang.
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
   (mis. sudo ls -ld /opt/app /etc/app /etc/caddy/Caddyfile, systemctl is-active app.service caddy.service)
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
0. Petakan jalur A2-A4 dan aturan enkripsi serta password terpisah.
1. Pasang Restic dari apt sesuai artikel. Saya menyimpan password
   /etc/backup/restic.pass sendiri di pengelola kata sandi offline.
   Jangan membaca atau mencetak password itu; langkah penyalinan
   privat saya kerjakan sendiri tanpa agent merekam hasilnya.
   Gunakan /etc/backup/restic.env dan RESTIC_PASSWORD_FILE.
   Jangan membuat ulang password repo yang sudah ada.
2. Tulis /etc/backup/paths.txt dan /etc/backup/excludes.txt persis
   artikel, termasuk /etc/systemd/system/app.service.d.
   Jalankan snapshot dan tinjau cakupannya sesuai artikel.
   SFTP memakai sftp:username@backup.example.com:/srv/restic-repo
   di restic.env; rsync memakai tujuan SSH persis artikel.
   Konfirmasikan tujuan sebelum rsync -aH --delete; jangan menyalin
   repo saat backup atau prune berjalan. Tidak ada jadwal rsync
   otomatis dalam contoh; jangan membuat perintah tambahan.
3. Tulis /etc/systemd/system/vps-backup.service dan
   /etc/systemd/system/vps-backup.timer sesuai artikel.
   Pertahankan --keep-daily 7 --keep-weekly 4 --keep-monthly 6
   --prune dan --read-data-subset=10%, sesuai blok lengkapnya.
   Setelah izin, daemon-reload, enable --now vps-backup.timer,
   lalu start vps-backup.service dan periksa journal.
4. Minta izin sebelum check --read-data, restore, dan penghapusan.
   Pastikan /tmp/restore-test khusus latihan, root:root berizin 700.
   Restore latest --target /tmp/restore-test, bukan ke sistem aktif.
   Bandingkan dengan diff, sha256sum, dan stat sesuai artikel,
   lalu konfirmasikan penghapusan /tmp/restore-test.
5. Jelaskan urutan pemulihan darurat; jangan menimpa sistem aktif
   sebagai latihan. Periksa timer, log, snapshot, dan kapasitas.
   Ingatkan uji restore berkala, termasuk dari salinan off-site.

Catatan opsional BorgBackup (1.5): pakai Restic seperti di artikel
kecuali saya minta lain.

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
| S1: Restic Documentation, Installation (Debian/Ubuntu), [S1](https://restic.readthedocs.io/en/stable/020_installation.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S2: Restic Documentation, Introduction, [S2](https://restic.readthedocs.io/en/stable/010_introduction.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S3: Restic Documentation, Preparing a new repository, [S3](https://restic.readthedocs.io/en/stable/030_preparing_a_new_repo.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S4: Restic Documentation, Backing up, [S4](https://restic.readthedocs.io/en/stable/040_backup.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S5: Restic Documentation, Working with repositories, [S5](https://restic.readthedocs.io/en/stable/045_working_with_repos.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S6: Restic Documentation, Restoring from backup, [S6](https://restic.readthedocs.io/en/stable/050_restore.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S7: Restic Documentation, Removing backup snapshots & References (Design), [S7.1](https://restic.readthedocs.io/en/stable/060_forget.html) · [S7.2](https://restic.readthedocs.io/en/stable/100_references.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S8: Restic Documentation, Scripting (Environment variables), [S8](https://restic.readthedocs.io/en/stable/075_scripting.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S9: systemd v255 Manpages, `systemd.timer(5)`, `systemd.time(7)`, `systemd.service(5)`, `systemd-creds(1)`, [S9.1](https://www.freedesktop.org/software/systemd/man/255/systemd.timer.html) · [S9.2](https://www.freedesktop.org/software/systemd/man/255/systemd.time.html) · [S9.3](https://www.freedesktop.org/software/systemd/man/255/systemd.service.html) · [S9.4](https://www.freedesktop.org/software/systemd/man/255/systemd-creds.html) | Versi systemd 255 (cabang Ubuntu 24.04) | 8 Des 2026 |
| S10: Ubuntu Server Documentation, Backups and version control & Back up using shell scripts, [S10.1](https://documentation.ubuntu.com/server/how-to/backups/) · [S10.2](https://documentation.ubuntu.com/server/how-to/backups/back-up-using-shell-scripts/) | Tidak dicantumkan pada halaman (copyright 2026) | 8 Des 2026 |
| S11: Ubuntu Changelogs (resmi), Daftar paket `restic` (`universe`), [S11](https://changelogs.ubuntu.com/changelogs/pool/universe/r/restic/) | Cabang 24.04 terakhir `restic_0.16.4-2ubuntu0.24.04.3/` bertanggal 21 Jul 2025 | 8 Des 2026 |
| S12: Ubuntu Changelogs (resmi), Daftar paket `borgbackup` (`universe`), [S12](https://changelogs.ubuntu.com/changelogs/pool/universe/b/borgbackup/) | Cabang 24.04 `borgbackup_1.2.7-2build3/` bertanggal 1 Apr 2024 | 8 Des 2026 |
| S13: Ubuntu Changelogs (resmi), Daftar paket `rsync` & `tar` (`main`), [S13.1](https://changelogs.ubuntu.com/changelogs/pool/main/r/rsync/) · [S13.2](https://changelogs.ubuntu.com/changelogs/pool/main/t/tar/) | `rsync_3.2.8-0ubuntu0.24.04.1/` (30 Nov 2026); `tar_1.35+dfsg-3ubuntu0.4/` (22 Jul 2026) | 8 Des 2026 |
| S14: BorgBackup Official Documentation, Quick Start (v1.4.5), [S14](https://borgbackup.readthedocs.io/en/stable/quickstart.html) | Tidak dicantumkan pada halaman (versi dok `1.4.5`) | 8 Des 2026 |
| S15: Linux man-pages, `sha256sum(1)` & `diff(1)`, [S15.1](https://man7.org/linux/man-pages/man1/sha256sum.1.html) · [S15.2](https://man7.org/linux/man-pages/man1/diff.1.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S16: RFC Editor, RFC 2606 & RFC 5737, [S16.1](https://www.rfc-editor.org/rfc/rfc2606) · [S16.2](https://www.rfc-editor.org/rfc/rfc5737) | RFC 2606: Jun 1999; RFC 5737: Jan 2010 | 8 Des 2026 |

## Tanya jawab {#s10}

:::faq
? Mengapa panduan ini memilih Restic sebagai jalur utama dibanding BorgBackup atau skrip tar?
Restic tersedia langsung di repositori resmi Ubuntu 24.04 dan mengenkripsi setiap snapshot secara bawaan memakai AES-256 CTR serta autentikasi Poly1305-AES. Selain itu, Restic mendukung deduplikasi, kompresi, dan penyimpanan jarak jauh lewat SFTP biasa tanpa memasang perangkat lunak tambahan di server tujuan. BorgBackup tetap menjadi alternatif kuat jika server tujuan bisa dipasangi Borg.

? Bolehkah secret seperti app.env atau password backup Restic disimpan di Git agar ikut tercadangkan?
Tidak, secret seperti app.env, kunci privat TLS, atau password repositori Restic tidak boleh masuk ke Git karena riwayat komit mudah bocor. Simpan berkas secret di dalam repositori backup terenkripsi seperti Restic, lalu simpan password pembuka repositori secara terpisah di pengelola kata sandi offline agar pemulihan tetap mungkin tanpa membocorkan kunci.

? Mengapa backup VPS wajib diuji pemulihannya walaupun jadwal backup otomatis tidak menampilkan error?
Backup yang belum pernah diuji pemulihannya bisa gagal diam-diam akibat repositori rusak, password salah, atau berkas penting terlewat dari daftar backup. Menjalankan restic check dengan opsi --read-data dan memulihkan snapshot terbaru ke folder sementara berizin ketat membuktikan berkas benar-benar bisa dibaca utuh, cocok checksum-nya, dan siap dipakai saat VPS bermasalah.

? Jika memakai systemd-creds dari A3, apakah /etc/credstore.encrypted cukup dicadangkan sendirian?
Tidak. Kamu harus mencadangkan /etc/credstore.encrypted bersama /var/lib/systemd/credential.secret di dalam backup terenkripsi bila memakai kunci host tanpa chip TPM2. Tanpa credential.secret, berkas terenkripsi tidak bisa dibuka di VPS baru. Jika kredensial diikat ke chip TPM2 perangkat keras lama, simpan juga nilai secret utamanya di pengelola kata sandi offline sebagai cadangan.
:::

Informasi ini cepat berubah; cek sumber resmi untuk versi yang terpasang.
