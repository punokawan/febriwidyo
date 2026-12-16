---
title: Amankan VPS Baru dalam 10 Menit (SSH Key, Firewall, Update)
lead: Checklist 10 menit mengamankan VPS Ubuntu baru: pasang SSH key Ed25519, matikan login password, aktifkan firewall UFW, dan nyalakan update otomatis aman.
heroAlt: Ilustrasi server VPS baru yang diamankan dengan tiga lapisan: kunci SSH, firewall port 22, dan pembaruan otomatis.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke F10
nextText: Setelah selesai, lanjut ke F10: Kebiasaan Aman API Key: Simpan, Batasi, Ganti Saat Bocor.
nextBtn: Kembali ke langkah pertama
nextHref: #s1
---

:::quick
## Ringkasan cepat

1. Pakai kunci SSH Ed25519 dan akun sudo non-root.
2. Izinkan port SSH sebelum menyalakan firewall UFW.
3. Periksa pembaruan keamanan otomatis, jangan menganggap citra VPS sudah mengaturnya.
:::

Panduan ini untuk VPS Ubuntu 24.04 LTS baru dengan SSH pada port 22. Sepuluh menit adalah perkiraan pengerjaan, bukan jaminan waktu pembaruan paket.

## Sebelum mulai: jaga satu sesi tetap terbuka {#s1}

Siapkan IP VPS, akses awal, dan konsol pemulihan web penyedia. Pertahankan sesi awal sampai login baru berhasil sesudah semua perubahan. Ganti VPS_IP dengan IP servermu. Jangan membagikan private key. Jika laptop sudah memiliki id_ed25519, gunakan kunci itu atau pilih nama berkas baru, jangan menimpanya.

![Diagram empat langkah uji login SSH key di terminal kedua sambil menjaga sesi pertama tetap terbuka.](t12-2.webp)

## 5 langkah praktis mengamankan VPS baru {#s2}

### 1. Buat kunci di laptop

**Tempat dan akun: laptop lokal, terminal akun pribadimu.** Kunci dibuat di laptop agar private key tetap di perangkatmu. Isi passphrase saat diminta untuk melindungi kunci.

```
ssh-keygen -t ed25519 -C "vps-builder"
```

### 2. Siapkan akun sudo dan kirim kunci publik

**Tempat dan akun: VPS Ubuntu 24.04, sesi root yang diberikan penyedia.** Jalankan hanya bila akun deploy belum ada, agar administrasi harian tidak memakai root langsung.

```
adduser deploy
usermod -aG sudo deploy
```

**Tempat dan akun: laptop lokal, akun pribadimu.** Salin hanya kunci publik lalu buktikan akun deploy bisa masuk dengan kunci dan memakai sudo; perintah sudo dapat meminta password akun deploy.

```
ssh-copy-id -i ~/.ssh/id_ed25519.pub deploy@VPS_IP
ssh -t -o PreferredAuthentications=publickey -o PasswordAuthentication=no deploy@VPS_IP "sudo whoami"
```

Jangan lanjut jika login gagal atau sudo tidak menghasilkan root. Opsi -t menyediakan terminal agar sudo bisa meminta password.

Jika penyedia sudah mematikan login password, pasang kunci publik untuk deploy melalui konsol web penyedia atau akun awal yang masih memiliki akses; ssh-copy-id tidak dapat masuk hanya dengan password yang sudah dinonaktifkan.

### 3. Matikan login password dan root SSH

Menurut [Ubuntu OpenSSH](https://documentation.ubuntu.com/server/how-to/security/openssh-server/) dan [sshd_config](https://man.openbsd.org/sshd_config) (dicek 10 Des 2026), nilai pertama yang terbaca digunakan. Periksa berkas konfigurasi yang lebih awal, termasuk 00-\*.conf; nama 01-hardening.conf bukan jaminan jika ada direktif lebih awal atau aturan Match khusus.

**Tempat dan akun: VPS Ubuntu 24.04, sesi deploy dengan sudo.** Berkas terpisah menjaga aturan khusus tetap mudah ditemukan. Rangkaian && mencegah restart jika pemeriksaan sintaks gagal.

```
sudo tee /etc/ssh/sshd_config.d/01-hardening.conf > /dev/null <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
EOF
sudo sshd -t && sudo systemctl restart ssh.service
```

### 4. Nyalakan UFW setelah mengizinkan SSH

**Tempat dan akun: VPS Ubuntu 24.04, sesi deploy dengan sudo.** Urutan izin dahulu mencegah firewall memblokir koneksi SSH baru. Jika SSH memakai port lain, ubah aturan port sebelum enable dan sesuaikan perintah login.

```
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw enable
sudo ufw status verbose
```

Aturan ini untuk server baru yang belum melayani aplikasi publik. Buka port aplikasi secara sengaja ketika dibutuhkan. Firewall panel penyedia juga harus mengizinkan port SSH.

![Diagram firewall UFW yang memblokir port masuk tak dikenal dan hanya mengizinkan port 22 TCP untuk SSH.](t12-3.webp)

### 5. Perbarui paket dan periksa pembaruan otomatis

**Tempat dan akun: VPS Ubuntu 24.04, sesi deploy dengan sudo.** Pembaruan memasang paket terbaru, sedangkan pembacaan konfigurasi memastikan jadwal otomatis tersedia.

```
sudo apt update && sudo apt upgrade -y
cat /etc/apt/apt.conf.d/20auto-upgrades
```

Menurut [Ubuntu Automatic updates](https://ubuntu.com/server/docs/how-to/software/automatic-updates) (dicek 10 Des 2026), Update-Package-Lists dan Unattended-Upgrade seharusnya bernilai "1". Jika berkas hilang atau nilainya berbeda, selesaikan pengaturan unattended-upgrades sebelum menyatakan langkah ini selesai. Log berada di /var/log/unattended-upgrades.

## Cara memeriksa hasil akhir {#s3}

**Tempat dan akun: laptop lokal, terminal kedua dengan akun pribadimu.** Uji koneksi baru agar sesi lama tidak menyamarkan kegagalan konfigurasi.

```
ssh -t -o PreferredAuthentications=publickey -o PasswordAuthentication=no deploy@VPS_IP "sudo whoami"
ssh -o PubkeyAuthentication=no -o PreferredAuthentications=password deploy@VPS_IP
```

| Langkah | Lulus bila |
|---|---|
| Kunci | Login deploy berhasil dan sudo whoami menghasilkan root |
| Password | Login kedua ditolak, biasanya Permission denied (publickey) |
| Firewall | UFW aktif, incoming ditolak, 22/tcp diizinkan |
| Update | Kedua pengaturan periodik bernilai "1" |
| Pemulihan | Konsol penyedia tetap tersedia |

Jika password masih diterima, periksa urutan snippet dan aturan Match; jangan menutup sesi awal.

## Sumber dan atribusi {#s4}

Dokumentasi resmi (dicek 10 Des 2026).

- [documentation.ubuntu.com: openssh-server](https://documentation.ubuntu.com/server/how-to/security/openssh-server/)
- [man.openbsd.org: sshd_config](https://man.openbsd.org/sshd_config)
- [documentation.ubuntu.com: firewalls](https://documentation.ubuntu.com/server/how-to/security/firewalls/)
- [ubuntu.com: automatic-updates](https://ubuntu.com/server/docs/how-to/software/automatic-updates)

## Tanya jawab {#faq}

:::faq
? Mengapa file konfigurasi SSH sebaiknya ditaruh di `/etc/ssh/sshd_config.d/` dan bukan mengedit file utama?
Ubuntu memuat direktori `/etc/ssh/sshd_config.d/*.conf` di baris paling atas `/etc/ssh/sshd_config`. Karena OpenSSH menerapkan nilai pertama yang terbaca, berkas terpisah dengan awalan angka kecil seperti `01-hardening.conf` mendahului `50-cloud-init.conf`, tetapi tidak mengalahkan berkas yang dibaca lebih awal. Cara ini juga mencegah konflik konfigurasi setiap kali paket OpenSSH diperbarui otomatis oleh sistem Ubuntu.
? Apa yang harus dilakukan agar tidak terkunci keluar saat mematikan login password SSH?
Selalu biarkan sesi SSH pertama tetap terbuka selama proses konfigurasi berlangsung. Setelah mengirim kunci publik Ed25519 dan menguji sintaks dengan `sudo sshd -t`, buka jendela terminal kedua untuk memastikan login memakai kunci berhasil masuk dan `sudo` berfungsi. Pastikan juga kamu sudah mengetahui lokasi konsol pemulihan web di panel penyedia VPS.
? Mengapa perintah `sudo ufw allow 22/tcp` harus dijalankan sebelum `sudo ufw enable`?
Saat UFW diaktifkan dengan kebijakan bawaan menolak lalu lintas masuk, semua port yang belum diizinkan akan langsung diblokir. Jika port 22 belum dibuka sebelumnya, sesi SSH baru tidak akan bisa terhubung lagi ke server. Izinkan port SSH yang benar sebelum aktivasi dan periksa juga firewall penyedia.
? Apakah Ubuntu Server sudah mengaktifkan pembaruan keamanan otomatis secara bawaan?
Menurut dokumentasi resmi Ubuntu Server per 10 Des 2026, paket `unattended-upgrades` mengaktifkan pemasangan otomatis pembaruan keamanan tepat setelah instalasi dan berjalan sekali sehari. Kamu cukup memeriksa berkas `/etc/apt/apt.conf.d/20auto-upgrades` untuk memastikan `Update-Package-Lists` dan `Unattended-Upgrade` bernilai `"1"`, lalu mengecek catatan kerjanya secara berkala di direktori `/var/log/unattended-upgrades`.
:::
