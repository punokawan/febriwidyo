---
title: Mengamankan VPS Pertamamu Sebelum Dipakai untuk Produksi
lead: Amankan VPS pertama sebelum dipakai untuk produksi: SSH key, firewall, pembaruan otomatis, perlindungan secret, dan backup teruji untuk aplikasi, API, bot, atau AI agent.
heroAlt: Lemari server hijau terkunci gembok kuning, di dalam pelindung kaca.
headDesc: Amankan VPS pertama sebelum dipakai untuk produksi: SSH key, firewall, pembaruan otomatis, perlindungan secret, dan backup teruji untuk aplikasi, API, atau web.
ogAlt: Stacked green servers under a glass shield, with a key in the lock.
ctaTitle: Sebentar lagi masuk produksi?
ctaText: Kerjakan checklist 13 butir dan centang semuanya sebelum pengguna sungguhan datang.
ctaBtn: Buka checklist
ctaHref: #s13
nextTitle: Kerjakan dalam satu sesi tenang
nextText: Buat snapshot, biarkan sesi SSH yang sedang aktif tetap terbuka, lalu kerjakan bagian 0 sampai 12 berurutan. Lanjut hanya setelah setiap cek berhasil lolos.
nextBtn: Mulai dari bagian 0
nextHref: #s1
---

:::quick
## Ringkasan cepat

Siapkan akses dan perlindungan dasar VPS sebelum dipakai untuk produksi.
1. Perbarui sistem dan gunakan akun harian selain root.
2. Pasang SSH key, lalu uji login sebelum menonaktifkan password.
3. Aktifkan firewall setelah akses SSH diizinkan.
4. Batasi akses database, gateway AI, dan file berisi secret.
5. Siapkan pembaruan otomatis, pemeriksaan log, dan backup.
:::

:::prereq
## Sebelum mulai

- VPS baru Ubuntu 24.04 LTS dengan SSH port 22 dan akses awal root atau sudo.
- Laptop dengan OpenSSH dan alamat IP VPS.
- Akses panel penyedia untuk snapshot dan konsol pemulihan.
- Terminal kedua untuk menguji login SSH.
:::

Sedang menyiapkan VPS pertamamu untuk produksi? Beban kerjanya bisa berupa aplikasi web, API, atau layanan lain yang menyala terus. Berikutnya, bisa juga bot Telegram, AI agent, atau API gateway seperti LiteLLM.

Di sinilah VPS berguna. VPS (*Virtual Private Server*) adalah server virtual yang bisa kamu akses lewat internet dan dibiarkan menyala untuk menjalankan aplikasi.

Namun, server yang terhubung ke internet juga bisa ditemukan pemindai otomatis. Mulai amankan sebelum VPS dipakai untuk produksi.

Riset Wiz terbit 9 September 2026 melaporkan pemindaian Februari 2026: 294 dari 3.074 instalasi LiteLLM publik (9,6%) menerima master key bawaan atau tanpa autentikasi. Ini temuan pada sampel itu, bukan persentase seluruh VPS. [Wiz](https://www.wiz.io/blog/off-guard-breaking-litellm-from-authentication-bypass-to-cloud-compromise). CVE-2026-59821 tercatat di Wiz dan NVD (8 Juli 2026); angka pemindaian bukan jumlah korban CVE. [NVD](https://nvd.nist.gov/vuln/detail/CVE-2026-59821).

Jadi, sebelum VPS dipakai untuk produksi, rapikan dulu pintu masuk servermu.

Sasaran: VPS baru Ubuntu 24.04 LTS, SSH port 22, laptop dengan OpenSSH. username adalah nama akun pilihanmu; your_vps_ip adalah IP VPS; you@example.com adalah email label key. Ganti ketiganya sebelum menjalankan perintah.

Mengamankan SSH dan firewall belum otomatis mengamankan aplikasi. Panduan ini mencakup akses VPS serta pengamanan dasar sebelum VPS dipakai untuk produksi; konfigurasi aplikasi lebih lanjut dibahas terpisah.

## 0. Siapkan jalan pemulihan {#s1}

![Laptop terhubung ke server hijau melalui tumpukan lapisan kaca, satu lapisan berwarna kuning.](2026-12-07-vps-isi-2-jalur-pemulihan-v1.webp)

Sebelum mengubah SSH atau firewall, siapkan dua jalan kembali: snapshot dan akses konsol. Pertahankan sesi SSH lama. Mulai sebagai root melalui akses awal penyedia; jika akun awal sudah punya sudo, gunakan sudo untuk perintah root di bagian 1-2.

### Siapkan snapshot

Snapshot adalah salinan seluruh disk server pada satu waktu. Jika salah mengatur SSH atau firewall membuatmu terkunci, memulihkannya membawamu kembali ke titik awal. Buat di panel penyedia dan pastikan sudah selesai. Harga di bawah berasal dari halaman tiap penyedia, dicek 9 Desember 2026; harga bisa berubah, jadi cek harga di konsol saat membuatnya.

{.snap}
| Penyedia | Tempat membuat | Matikan dulu? | Biaya (menurut halaman penyedia) |
|---|---|---|---|
| DigitalOcean | Droplet → Backups & Snapshots → Take a Snapshot ([dokumentasi](https://docs.digitalocean.com/products/snapshots/how-to/snapshot-droplets/)) | Disarankan | $0,06/GB/bulan, ditagih sampai dihapus ([harga](https://docs.digitalocean.com/products/snapshots/details/pricing/)) |
| Hetzner Cloud | Console → Snapshots → Take Snapshot ([dokumentasi](https://docs.hetzner.com/cloud/servers/getting-started/taking-snapshots/)) | Disarankan agar data konsisten | Ditagih per GB; cek harga di Hetzner Console saat membuat |
| Vultr Cloud Compute | Instance → Snapshots → Create Snapshot ([dokumentasi](https://docs.vultr.com/products/storage/snapshots/)) | Tidak wajib, disarankan agar filesystem bersih | $0,05/GB/bulan |
| AWS Lightsail | Instance → Snapshots → Create snapshot ([dokumentasi](https://docs.aws.amazon.com/lightsail/latest/userguide/lightsail-how-to-create-a-snapshot-of-your-instance.html)) | Tidak wajib untuk Linux/Unix | $0,05/GB/bulan |
| Akamai / Linode | Linode → Backups → Take Snapshot ([dokumentasi](https://techdocs.akamai.com/cloud-computing/docs/take-a-manual-snapshot)) | Tidak wajib | Perlu add-on Backups berbayar; satu slot snapshot, ditimpa snapshot berikutnya |
| Hostinger / Niagahoster | VPS → Backups & Monitoring → Create Snapshot ([dokumentasi](https://www.hostinger.com/support/1583232-how-to-back-up-a-vps-at-hostinger/)) | Tidak disebut | Termasuk paket, tetapi hanya 1 snapshot yang kedaluwarsa setelah 1 hari |
| Biznet Gio (NEO Lite) | NEO Lite → Snapshots → Create New ([dokumentasi](https://kb.biznetgio.com/id_ID/neo-lite/cara-membuat-snapshot-pada-layanan-neo-lite-dan-neo-lite-pro)) | Tidak disebut | Rp1.500/GB/bulan (NEO Lite), Rp2.000/GB/bulan (Pro) ([daftar harga](https://www.biznetgio.com/pricelist)) |

**Tidak ada snapshot?** Vultr Bare Metal tidak menyediakan snapshot ([FAQ Vultr](https://docs.vultr.com/products/storage/snapshots/faq), dicek 9 Desember 2026). Cloud VPS unmanaged DomaiNesia tidak mencantumkan snapshot mandiri di halaman produknya (dicek 9 Desember 2026). Untuk IDCloudHost dan penyedia lain yang tidak tercantum, cek sendiri di konsolmu.

### Jika penyedia tidak punya snapshot

Buat salinan sendiri dari berkas yang akan kamu butuhkan, lalu simpan di luar server. Di server, sebagai root:

```
tar czf /root/vps-config.tgz /etc/ssh /etc/ufw
```

Lalu di laptop, salin keluar (ganti your_vps_ip):

```
scp root@your_vps_ip:/root/vps-config.tgz .
```

Bila ada jalur yang belum ada, `tar` memberi peringatan dan tetap mengarsipkan sisanya. Tambahkan `/opt/app` setelah ada aplikasi di sana. Lalu pastikan dua hal di panel penyedia: konsol web bisa dibuka, dan kamu tahu letak tombol instal ulang OS (contoh: [konsol DigitalOcean](https://docs.digitalocean.com/products/droplets/how-to/connect-with-console/), [konsol Hetzner](https://docs.hetzner.com/cloud/servers/getting-started/vnc-console/)). Instal ulang menghapus disk, jadi itu pilihan terakhir. Simpan juga catatan lokal berisi IP VPS, username, port SSH, dan aturan firewall.

**Snapshot vs backup:** snapshot adalah seluruh disk pada satu waktu, dibuat manual sebelum perubahan berisiko, untuk kembali ke titik awal. Backup, seperti backup Restic di A5, menyalin berkas secara berkala dan menyimpannya jauh dari server, jadi satu berkas pun bisa dipulihkan nanti. Keduanya dibutuhkan untuk tugas yang berbeda. Sumber: [Hetzner](https://docs.hetzner.com/cloud/servers/backups-snapshots/overview/) dan [DigitalOcean](https://docs.digitalocean.com/products/backups/), dicek 9 Desember 2026.

Tanda berhasil: snapshot (atau arsip buatan sendiri) tersedia dan konsol benar-benar dapat digunakan.

## 1. Perbarui sistem {#s2}

{.why}
Paket lama bisa membawa celah keamanan yang sudah ditambal; memperbarui menutupnya sebelum VPS dipakai bekerja.

:::command title="VPS: sebagai root"
```
apt update && apt upgrade
```
:::

:::success
Daftar paket dan pembaruan selesai tanpa error; tinjau prompt sebelum menyetujui. Ini memperbarui paket, bukan mengganti rilis Ubuntu. Jika reboot diminta, jadwalkan dan uji akses lagi.
:::

## 2. Buat akun selain root {#s3}

{.why}
Bekerja sebagai root berarti satu salah ketik atau sesi yang dibajak punya kuasa penuh; akun sudo terpisah membatasinya dan memungkinkan login root langsung dimatikan nanti.

:::command title="VPS: sebagai root"
```
adduser username
usermod -aG sudo username
```
:::

:::success
Akun dibuat dengan password unik dan masuk grup sudo. Password ini tetap dipakai untuk sudo.
:::

## 3. Buat dan uji SSH key {#s4}

![Kunci kuning yang disimpan dalam kapsul kaca dan kunci hijau, keduanya terhubung ke server hijau.](2026-12-07-vps-isi-3-kunci-ssh-v1.webp)

{.why}
Gunakan key SSH yang lebih sulit ditebak daripada password. Uji login sebelum mematikan password agar tidak terkunci.

:::command title="Laptop: terminal di laptopmu, akun user biasa (bukan di VPS)"
```
ssh-keygen -t ed25519 -C "you@example.com"
```
:::

:::success
Key publik dan privat dibuat; gunakan passphrase dan jangan timpa key lama. Jangan bagikan key privat.
:::

:::command title="Laptop: terminal di laptopmu, akun user biasa (bukan di VPS)"
```
ssh-copy-id username@your_vps_ip
```
:::

:::success
Key publik terpasang. Jika login password awal tidak tersedia atau ssh-copy-id tidak ada, pasang key publik melalui sesi root/konsol sesuai dokumentasi OS. Jangan lanjut sebelum berhasil.
:::

:::command title="Laptop: terminal di laptopmu, akun user biasa (bukan di VPS)"
```
ssh -o PreferredAuthentications=publickey -o PasswordAuthentication=no username@your_vps_ip
```
:::

:::success
Terminal kedua masuk dengan key; passphrase key berbeda dari password VPS.
:::

:::command title="VPS: sebagai user sudo (username)"
```
sudo whoami
```
:::

:::success
Keluaran root. Mulai bagian berikutnya, gunakan sesi username ini; sesi lama tetap terbuka.
:::

## 4. Batasi autentikasi SSH {#s5}

Edit snippet berikut. Ubuntu membaca konfigurasi pertama untuk banyak opsi; file bernama lebih awal dapat mengalahkan 50-cloud-init.conf, tetapi tetap periksa Include dan Match yang sudah ada. Jangan mengganti port: Ubuntu 24.04 memakai aktivasi ssh.socket ([catatan rilis](https://discourse.ubuntu.com/t/ubuntu-24-04-lts-noble-numbat-release-notes/39890#p-99950-openssh-76), dicek 8 Desember 2026).

:::command title="VPS: sebagai user sudo (username)"
```
sudo nano /etc/ssh/sshd_config.d/00-hardening.conf
```
:::

:::success
File tersimpan dengan isi di bawah; gabungkan hati-hati jika file sudah ada.
:::

:::command title="VPS: isi yang disimpan ke berkas dari langkah di atas, sebagai user sudo (username); bukan perintah shell"
```
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
```
:::

:::success
Tiga opsi tersimpan. Root masih bisa login dengan key; ini bukan penonaktifan seluruh akses root.
:::

:::command title="VPS: sebagai user sudo (username)"
```
sudo sshd -t
```
:::

:::success
Tidak ada keluaran dan exit status 0. Jika error, perbaiki dahulu; jangan restart.
:::

:::command title="VPS: sebagai user sudo (username)"
```
sudo sshd -T | grep -Ei "passwordauthentication|permitrootlogin|kbdinteractiveauthentication"
```
:::

:::success
Password dan keyboard-interactive no; root prohibit-password atau alias without-password. Jika berbeda, berhenti dan telusuri override; Match dapat memberi hasil per koneksi berbeda.
:::

:::command title="VPS: sebagai user sudo (username)"
```
sudo systemctl restart ssh
```
:::

:::success
Restart tanpa error; wajib uji ulang login key dari laptop memakai perintah bagian 3 dan sudo whoami. Pertahankan sesi lama sampai lolos.
:::

Di VPS uji, `/etc/ssh/sshd_config.d/50-cloud-init.conf` berisi `PasswordAuthentication yes` dan `00-hardening.conf` tetap menang karena dibaca lebih dulu, jadi selalu periksa nilai efektif dengan `sshd -T` (cloud-init yang menulis berkas itu: [dokumentasi cloud-init](https://cloudinit.readthedocs.io/en/latest/reference/modules.html#set-passwords) dan [kode sumber](https://github.com/canonical/cloud-init/blob/main/cloudinit/ssh_util.py), dicek 8 Desember 2026).

## 5. Izinkan SSH sebelum mengaktifkan UFW {#s6}

![Tembok bata berlambang perisai: dua lengkungan dilewati jalur bercahaya, dua lengkungan lain tertutup pintu.](2026-12-07-vps-isi-4-firewall-v1.webp)

{.why}
Izinkan SSH sebelum mengaktifkan firewall agar aksesmu tidak terputus.

:::command title="VPS: sebagai user sudo (username)"
```
sudo apt install ufw -y
sudo ufw allow OpenSSH
sudo ufw show added
```
:::

:::success
Aturan OpenSSH/22 TCP tercantum. Pastikan port nyata 22 dan firewall penyedia juga mengizinkan aksesmu.
:::

:::command title="VPS: sebagai user sudo (username)"
```
sudo ufw enable
sudo ufw status verbose
```
:::

:::success
Jawab y pada prompt (y|n) hanya setelah aturan SSH benar; status active dan SSH diizinkan. Uji login baru. Periksa IPv6 di /etc/default/ufw (IPV6=yes bila IPv6 digunakan) serta aturan (v6); firewall panel penyedia menjadi lapisan kedua.
:::

## 6. Pasang Fail2ban {#s7}

{.why}
Fail2ban memblokir sementara alamat yang terus gagal login, sehingga tebakan otomatis berkurang.

:::command title="VPS: sebagai user sudo (username)"
```
sudo apt install fail2ban -y
sudo nano /etc/fail2ban/jail.local
```
:::

:::success
Paket terpasang; simpan konfigurasi minimal berikut, gabungkan bagian yang ada tanpa duplikasi. Jangan salin jail.conf.
:::

:::command title="VPS: isi yang disimpan ke jail.local, sebagai user sudo (username); bukan perintah shell"
```
[DEFAULT]
banaction = ufw

[sshd]
enabled = true
backend = systemd
```
:::

:::success
Jail sshd aktif dengan backend journal systemd.
:::

:::command title="VPS: sebagai user sudo (username)"
```
sudo systemctl restart fail2ban
sudo fail2ban-client status sshd
```
:::

:::success
Status jail sshd tampil tanpa error, dengan informasi filter/journal dan aksi ban. Ini belum menguji pemblokiran nyata; jangan sengaja memicu ban dari satu-satunya IP aksesmu.
:::

Di VPS uji, setelah ban sungguhan dari IP kedua, aksi UFW menambah aturan `REJECT` (bawaan `blocktype = reject` di [action.d/ufw.conf](https://github.com/fail2ban/fail2ban/blob/master/config/action.d/ufw.conf), dicek 8 Desember 2026): koneksi baru dari IP itu ditolak, sesi yang sudah terbuka tetap hidup, dan `fail2ban-client unban` membuat IP itu bisa masuk lagi.

## 7. Aktifkan pembaruan otomatis {#s8}

{.why}
Perbaikan keamanan terus muncul setelah hari ini; pembaruan otomatis memasangnya tanpa harus kamu ingat.

:::command title="VPS: sebagai user sudo (username)"
```
sudo apt install unattended-upgrades -y
sudo dpkg-reconfigure --priority=low unattended-upgrades
```
:::

:::success
Pilih Yes; periksa /etc/apt/apt.conf.d/20auto-upgrades dan 50unattended-upgrades serta log /var/log/unattended-upgrades. Tidak semua repositori/aplikasi tercakup. Patch kernel dapat memerlukan reboot; atur kebijakan reboot dan jadwal agar aplikasi tidak berhenti mendadak.
:::

## 8. Batasi port aplikasi {#s9}

{.why}
Database atau gateway AI yang mendengarkan di semua antarmuka bisa dijangkau siapa saja di internet; memeriksa listener menunjukkan apa yang benar-benar terbuka.

:::command title="VPS: sebagai user sudo (username)"
```
sudo ss -tulpn
```
:::

:::success
Tinjau tiap listener: 127.0.0.1 adalah loopback IPv4; 0.0.0.0 semua antarmuka IPv4; \[::\] semua antarmuka IPv6. Binding luas belum membuktikan akses publik; uji juga dari luar.
:::

Docker dapat melewati aturan UFW untuk port yang dipublikasikan. Jika aplikasi container mendengarkan di port 4000, contoh fragmen pemetaan berikut membatasi port host ke loopback; ini opsi pada perintah Docker, bukan perintah mandiri.

:::command title="VPS: bagian dari perintah Docker, diketik sebagai user sudo (username); bukan perintah mandiri"
```
-p 127.0.0.1:4000:4000
```
:::

:::success
Pemetaan host loopback terpasang dan akses luar diuji; konfigurasi aplikasi di dalam container terpisah.
:::

:::command title="Laptop: terminal di laptopmu, akun user biasa (bukan di VPS)"
```
ssh -N -L 127.0.0.1:4000:127.0.0.1:4000 username@your_vps_ip
```
:::

:::success
Tunnel berjalan tanpa error; aplikasi dapat diakses lewat 127.0.0.1:4000 di laptop. Ctrl+C menutup tunnel. Gateway tetap memerlukan autentikasi kuat.
:::

## 9. Batasi akun layanan aplikasi dan lindungi secret {#s10}

![Brankas hijau terbuka berisi label kuning di atas bantalan beludru.](2026-12-07-vps-isi-5-rahasia-v1.webp)

{.why}
Batasi akun aplikasi dan akses file secret untuk memperkecil dampak bila aplikasi dibobol.

:::command title="VPS: sebagai user sudo (username)"
```
sudo adduser --system --group --home /opt/app app
```
:::

:::success
Akun layanan aplikasi bernama app dibuat tanpa sudo. Atur layanan aplikasi agar berjalan sebagai app; jangan berikan grup docker atau akses socket Docker.
:::

:::command title="VPS: sebagai user sudo (username)"
```
openssl rand -hex 32
```
:::

:::success
Menghasilkan secret acak 64 karakter heksadesimal untuk aplikasi yang menerima format ini. Jangan bagikan hasil; simpan aman, bukan di kode. Ini tidak mengganti API key yang diterbitkan penyedia.
:::

:::command title="VPS: sebagai user sudo (username)"
```
sudo chown app:app /opt/app/.env
sudo chmod 600 /opt/app/.env
```
:::

:::success
Jalankan setelah file dibuat dengan aman: pemilik app, izin 600. Aplikasi harus dikonfigurasi membaca file itu; .env bukan enkripsi. Masukkan .env ke .gitignore; cabut key yang sudah bocor karena Git menyimpan riwayat. Atur batas biaya API jika tersedia dan peringatan anggaran; alert bukan hard limit.
:::

Di VPS uji, `/opt/app` terbentuk dengan izin `750`, bukan `755`, jadi periksa izin folder setelah akun dibuat.

## 10. Periksa log {#s11}

{.why}
Log menunjukkan siapa yang mencoba login, sehingga akses asing bisa terlihat lebih awal.

:::command title="VPS: sebagai user sudo (username)"
```
sudo journalctl -u ssh -f
```
:::

:::success
Log SSH tampil saat ada kejadian; Ctrl+C berhenti. /var/log/auth.log bisa tidak tersedia. Tinjau login sukses tak dikenal; gagal login saja bukan bukti kompromi.
:::

## 11. Jadwalkan backup dan uji pemulihan {#s12}

![Panah kuning menyalin data dari server hijau ke drive cadangan bertanda centang.](2026-12-07-vps-isi-6-cadangan-v1.webp)

Di panel penyedia dan pengaturan backup aplikasi, tentukan isi, jadwal, retensi, biaya, dan salinan terpisah yang dilindungi. Snapshot tidak selalu otomatis. Gunakan backup konsisten untuk database aktif. Tanda berhasil: lakukan pemulihan ke lingkungan terpisah dan periksa data serta aplikasi; jangan menganggap file backup saja cukup.

## 12. Checklist akhir {#s13}

![Papan klip dengan empat tanda centang hijau di atas alas bundar.](2026-12-07-vps-isi-7-daftar-periksa-v1.webp)

:::checklist
- 0. Snapshot dan jalur pemulihan konsol penyedia siap
- 1. Sistem diperbarui
- 2. User selain root dibuat dan sudo diuji
- 3. Login SSH key berhasil dari sesi baru
- 4. Password SSH dinonaktifkan dan akses root dibatasi
- 5. UFW aktif setelah akses SSH diizinkan
- 6. Fail2ban dan jail SSH bekerja
- 7. Pembaruan otomatis aktif
- 8. Database dan gateway AI dibatasi aksesnya
- 9. Secret dipisahkan dari kode dan izin file dibatasi
- 10. Log autentikasi diperiksa
- 11. Backup tersedia dan pemulihan diuji
- 12. Seluruh checklist ditinjau sebelum VPS dipakai untuk produksi
:::

## Terapkan lewat agent-mu {#agent}

:::warn
Jangan tempel token, password, atau key ke chat agent.
:::

:::tabs
:::tab key="ready" label="Siap pakai"

Tanpa mengisi apa pun: salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Blok ini memakai nilai bawaan (mode Pandu, pemula, SSH di port 22; sisanya diperiksa agent lewat perintah baca-saja atau ditanyakan saat tahap membutuhkannya). Setelah menempel, berikan teks artikelnya ke agent. Baca setiap perintah sebelum menyetujuinya. Ingin mengatur lingkunganmu sendiri? Pilih “Isi sendiri”.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya menerapkan artikel ini di server saya sendiri:
"Mengamankan VPS Pertamamu Sebelum Dipakai untuk Produksi".
Artikel memakai Ubuntu 24.04 LTS sebagai contoh. Lingkungan saya bisa
berbeda, jadi bantu saya menyesuaikannya dan sebutkan dengan jelas
apa yang kamu ubah.

LINGKUNGAN SAYA (nilai siap pakai; tidak ada yang perlu diisi.
"Periksa sendiri" berarti: periksa dengan perintah baca-saja, dan
tanya saya bila ragu.)
- OS dan versi: periksa sendiri
- Penyedia VPS: periksa sendiri
- Login saat ini: periksa sendiri, lalu tanya saya
- Nama user sudo harian yang akan dibuat: tanya saya nama yang dipakai
- OS laptop (untuk langkah kunci SSH): tanya saya
- Port SSH: 22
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
  risikonya: mengaktifkan UFW sebelum aturan OpenSSH ada, mematikan
  login password SSH sebelum login kunci berhasil dari sesi kedua,
  menutup sesi SSH lama sebelum login baru diuji, mengikat port
  aplikasi atau database ke 0.0.0.0, memakai chmod 777, atau
  menjalankan skrip unduhan (curl | sh). Ubah pengaturan SSH atau
  firewall hanya seperti yang dijelaskan tahap artikel.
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
- Snapshot dan uji konsol penyedia saya lakukan sendiri di panel
  penyedia; kamu hanya meminta saya mengonfirmasi.
- Perintah yang menampilkan nilai secret (seperti openssl rand di
  tahap 9) saya jalankan sendiri di terminal saya; kamu tidak
  pernah melihat hasilnya.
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
   (mis. cat /etc/os-release, whoami, ss -tlnp)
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

Tahap, sesuai urutan artikel. Tahap 1 sampai 9 mengubah akses atau sistem,
jadi aturan konfirmasi berlaku di setiap langkahnya.
0. Tanyakan apakah snapshot sudah selesai dan konsol/recovery
   penyedia sudah diuji (saya kerjakan sendiri di panel).
1. Perbarui paket: apt update && apt upgrade (bukan upgrade rilis).
2. Buat akun sudo harian saya (nama yang saya berikan) dengan adduser dan masukkan ke grup sudo.
3. Di laptop: buat SSH key ed25519 berpassphrase tanpa menimpa
   key lama, pasang ke akun harian saya di IP VPS saya (tanyakan keduanya), uji login key dari
   terminal kedua, lalu uji sudo whoami = root di sesi itu.
4. Tulis /etc/ssh/sshd_config.d/00-hardening.conf berisi
   PasswordAuthentication no, KbdInteractiveAuthentication no,
   PermitRootLogin prohibit-password. Cek dengan sudo sshd -t dan
   sudo sshd -T, restart ssh hanya setelah saya setuju, lalu uji
   login key lagi dari sesi baru.
5. UFW: allow OpenSSH, ufw show added, aktifkan setelah saya
   setuju, cek ufw status verbose dan IPv6. Ingatkan saya
   memeriksa firewall di panel penyedia.
6. Pasang fail2ban, tulis /etc/fail2ban/jail.local (banaction =
   ufw; jail sshd: enabled = true, backend = systemd), restart
   fail2ban, cek fail2ban-client status sshd. Jangan picu ban
   dari IP saya.
7. Pasang unattended-upgrades dan jalankan
   dpkg-reconfigure --priority=low unattended-upgrades; ingatkan
   bahwa patch kernel bisa perlu reboot terjadwal.
8. Tinjau sudo ss -tulpn; usulkan binding 127.0.0.1 untuk port
   aplikasi (contoh port 4000), database, dan gateway AI, lalu
   akses lewat SSH tunnel. Jangan ubah konfigurasi tanpa izin.
9. Buat akun layanan aplikasi bernama app (system, home /opt/app,
   tanpa sudo dan tanpa grup docker); atur /opt/app/.env milik
   app:app dengan izin 600 tanpa membaca isinya.
10. Tunjukkan cara memantau log: sudo journalctl -u ssh -f.
11. Ingatkan saya mengatur backup dan menguji pemulihan di
    lingkungan terpisah.
12. Telusuri checklist akhir bersama saya butir demi butir; tandai
    yang belum selesai sebagai belum.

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
| Login saat ini | root / akun dengan sudo / tidak tahu | Boleh, agent memeriksa |
| Nama user sudo harian yang akan dibuat | `febri` | Boleh, agent bertanya saat tahap 2 dimulai |
| OS laptop (untuk langkah kunci SSH) | Windows / macOS / Linux | Boleh, agent bertanya di tahap 3 |
| Port SSH | `22` | Boleh, kosong berarti 22 |
| Snapshot atau backup sudah ada | ya / tidak / tidak tahu | Boleh, agent tetap bertanya sebelum mengubah apa pun |
| Akses konsol web penyedia | ya / tidak / tidak tahu | Boleh |
| Pengalaman saya | pemula / menengah / mahir | Boleh, kosong berarti pemula |
| MODE | Ketat / Pandu / Cepat | Boleh, kosong berarti Pandu |

Jangan isi password, token, atau key di isian mana pun.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya menerapkan artikel ini di server saya sendiri:
"Mengamankan VPS Pertamamu Sebelum Dipakai untuk Produksi".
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
- Login saat ini: [ISI: root / akun dengan sudo / tidak tahu]
- Nama user sudo harian yang akan dibuat: [ISI: nama pilihanmu, mis. febri; bukan password]
- OS laptop (untuk langkah kunci SSH): [ISI: Windows / macOS / Linux]
- Port SSH: [ISI: nomor port; kosong = 22]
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
  risikonya: mengaktifkan UFW sebelum aturan OpenSSH ada, mematikan
  login password SSH sebelum login kunci berhasil dari sesi kedua,
  menutup sesi SSH lama sebelum login baru diuji, mengikat port
  aplikasi atau database ke 0.0.0.0, memakai chmod 777, atau
  menjalankan skrip unduhan (curl | sh). Ubah pengaturan SSH atau
  firewall hanya seperti yang dijelaskan tahap artikel.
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
- Snapshot dan uji konsol penyedia saya lakukan sendiri di panel
  penyedia; kamu hanya meminta saya mengonfirmasi.
- Perintah yang menampilkan nilai secret (seperti openssl rand di
  tahap 9) saya jalankan sendiri di terminal saya; kamu tidak
  pernah melihat hasilnya.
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
   (mis. cat /etc/os-release, whoami, ss -tlnp)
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

Tahap, sesuai urutan artikel. Tahap 1 sampai 9 mengubah akses atau sistem,
jadi aturan konfirmasi berlaku di setiap langkahnya.
0. Tanyakan apakah snapshot sudah selesai dan konsol/recovery
   penyedia sudah diuji (saya kerjakan sendiri di panel).
1. Perbarui paket: apt update && apt upgrade (bukan upgrade rilis).
2. Buat akun sudo harian saya (nama yang saya berikan) dengan adduser dan masukkan ke grup sudo.
3. Di laptop: buat SSH key ed25519 berpassphrase tanpa menimpa
   key lama, pasang ke akun harian saya di IP VPS saya (tanyakan keduanya), uji login key dari
   terminal kedua, lalu uji sudo whoami = root di sesi itu.
4. Tulis /etc/ssh/sshd_config.d/00-hardening.conf berisi
   PasswordAuthentication no, KbdInteractiveAuthentication no,
   PermitRootLogin prohibit-password. Cek dengan sudo sshd -t dan
   sudo sshd -T, restart ssh hanya setelah saya setuju, lalu uji
   login key lagi dari sesi baru.
5. UFW: allow OpenSSH, ufw show added, aktifkan setelah saya
   setuju, cek ufw status verbose dan IPv6. Ingatkan saya
   memeriksa firewall di panel penyedia.
6. Pasang fail2ban, tulis /etc/fail2ban/jail.local (banaction =
   ufw; jail sshd: enabled = true, backend = systemd), restart
   fail2ban, cek fail2ban-client status sshd. Jangan picu ban
   dari IP saya.
7. Pasang unattended-upgrades dan jalankan
   dpkg-reconfigure --priority=low unattended-upgrades; ingatkan
   bahwa patch kernel bisa perlu reboot terjadwal.
8. Tinjau sudo ss -tulpn; usulkan binding 127.0.0.1 untuk port
   aplikasi (contoh port 4000), database, dan gateway AI, lalu
   akses lewat SSH tunnel. Jangan ubah konfigurasi tanpa izin.
9. Buat akun layanan aplikasi bernama app (system, home /opt/app,
   tanpa sudo dan tanpa grup docker); atur /opt/app/.env milik
   app:app dengan izin 600 tanpa membaca isinya.
10. Tunjukkan cara memantau log: sudo journalctl -u ssh -f.
11. Ingatkan saya mengatur backup dan menguji pemulihan di
    lingkungan terpisah.
12. Telusuri checklist akhir bersama saya butir demi butir; tandai
    yang belum selesai sebagai belum.

Akhiri dengan status tiap tahap: lolos, gagal, belum, dilewati, atau
cek manual, plus daftar singkat semua tempat kamu menyesuaikan artikel.
```
:::
:::
:::

:::success
Agent memulai dengan meringkas lingkungan dan mode kamu, memeriksa server lewat perintah baca-saja, memberi label pada setiap penyesuaian dari artikel, dan meminta konfirmasi khusus sebelum setiap langkah yang mengubah sistem. Jika hasil berbeda atau ada error, agent menjalankan pemeriksaan baca-saja, mengusulkan perbaikan, dan menunggu konfirmasi kamu. Hasil diperiksa tanpa menampilkan secret.
:::

:::diagram

![Enam ikon berurutan: panah pembaruan melingkar, sosok pengguna, kunci, gembok dengan tanda larangan, perisai di balik tembok bata, serta jam dengan drive cadangan dan tanda centang.](2026-12-07-vps-isi-1-ringkasan-v1.webp)

## Ringkasan 6 kelompok tindakan {#s14}

Enam kelompok ini merangkum 12 bagian artikel, bukan enam langkah lengkap.

1. Perbarui sistem
2. Buat user non-root
3. Buat & uji SSH key
4. Matikan login password, batasi root
5. Firewall (UFW) & Fail2ban
6. Update otomatis & backup teruji
:::

## Sumber dan tanggal pemeriksaan {#s16}

Tanggal di bawah adalah tanggal pemeriksaan; halaman dokumentasi bisa berubah.

- [Ubuntu OpenSSH](https://ubuntu.com/server/docs/how-to/security/openssh-server/) (2026-12-06)
- [Ubuntu firewalls](https://ubuntu.com/server/docs/how-to/security/firewalls/) (2026-12-06)
- [Ubuntu automatic updates](https://ubuntu.com/server/docs/how-to/software/automatic-updates/) (2026-12-06)
- [Fail2ban](https://github.com/fail2ban/fail2ban/wiki/Proper-fail2ban-configuration) (2026-12-06)
- [Docker firewall](https://docs.docker.com/engine/network/packet-filtering-firewalls/) (2026-12-06)
- [OpenSSH](https://man.openbsd.org/sshd_config) (2026-12-06)
- [Ubuntu 24.04 release notes (ssh.socket)](https://discourse.ubuntu.com/t/ubuntu-24-04-lts-noble-numbat-release-notes/39890#p-99950-openssh-76) (2026-12-08)
- [cloud-init: Set Passwords](https://cloudinit.readthedocs.io/en/latest/reference/modules.html#set-passwords) (2026-12-08)
- [cloud-init: ssh_util.py](https://github.com/canonical/cloud-init/blob/main/cloudinit/ssh_util.py) (2026-12-08)
- [Fail2ban action.d/ufw.conf](https://github.com/fail2ban/fail2ban/blob/master/config/action.d/ufw.conf) (2026-12-08)
- [DigitalOcean: snapshot Droplet](https://docs.digitalocean.com/products/snapshots/how-to/snapshot-droplets/) (2026-12-09)
- [Hetzner: membuat snapshot](https://docs.hetzner.com/cloud/servers/getting-started/taking-snapshots/) (2026-12-09)
- [Vultr: snapshot](https://docs.vultr.com/products/storage/snapshots/) (2026-12-09)
- [AWS Lightsail: snapshot instance](https://docs.aws.amazon.com/lightsail/latest/userguide/lightsail-how-to-create-a-snapshot-of-your-instance.html) (2026-12-09)
- [Akamai: snapshot manual](https://techdocs.akamai.com/cloud-computing/docs/take-a-manual-snapshot) (2026-12-09)
- [Hostinger: backup dan snapshot VPS](https://www.hostinger.com/support/1583232-how-to-back-up-a-vps-at-hostinger/) (2026-12-09)
- [Biznet Gio: snapshot NEO Lite](https://kb.biznetgio.com/id_ID/neo-lite/cara-membuat-snapshot-pada-layanan-neo-lite-dan-neo-lite-pro) (2026-12-09)
- [DigitalOcean: konsol Droplet](https://docs.digitalocean.com/products/droplets/how-to/connect-with-console/) (2026-12-09)
- [Hetzner: konsol VNC](https://docs.hetzner.com/cloud/servers/getting-started/vnc-console/) (2026-12-09)

## Tanya jawab {#s17}

:::faq
? Terkunci dari VPS?
Jangan tutup sesi SSH lama jika masih tersambung. Gunakan konsol atau recovery penyedia yang sudah diuji untuk memeriksa aturan firewall dan konfigurasi SSH. Pulihkan perubahan terakhir, validasi konfigurasi, lalu uji login dari terminal kedua. Jika konsol tidak tersedia, hubungi penyedia. Pemulihan snapshot adalah pilihan terakhir karena perubahan data setelah snapshot dapat hilang.

? Apa langkah pertama mengamankan VPS baru?
Siapkan snapshot dan uji konsol pemulihan terlebih dahulu. Pertahankan sesi SSH lama, perbarui sistem, buat user sudo, lalu uji login key dari terminal kedua sebelum membatasi SSH dan mengaktifkan firewall.

? Kenapa harus matikan login password SSH?
Menonaktifkan login password SSH mengurangi peluang penyerang masuk lewat tebakan password atau penggunaan ulang password yang bocor. Gunakan SSH key dengan passphrase dan lindungi kunci privatmu. Sebelum mematikan password, buktikan login menggunakan key berhasil dari sesi baru, termasuk akses sudo, sambil mempertahankan sesi lama untuk pemulihan.

? Apakah aman menjalankan aplikasi di VPS murah?
VPS murah bisa dipakai untuk aplikasi web, API, atau layanan kecil jika kapasitasnya sesuai kebutuhan dan pengamanannya dikelola dengan benar. Harga bukan jaminan keamanan. Periksa pembaruan sistem, akses SSH, port publik, izin aplikasi, secret, dan backup. Bila nanti kamu menjalankan AI agent yang bisa menjalankan perintah, batasi juga wewenang serta data yang dapat diaksesnya.

? Port apa saja sebaiknya tidak dibuka ke publik?
Port database, panel administrasi, dan API gateway internal sebaiknya tidak dibuka ke publik tanpa kebutuhan yang jelas. Contohnya PostgreSQL, MySQL, Redis, serta endpoint pengelolaan gateway AI. Batasi layanan ke localhost atau jaringan privat, lalu gunakan SSH tunnel bila perlu. Port web publik tetap membutuhkan autentikasi dan pengamanan yang sesuai.
:::

Cepat berubah, cek sumber resmi sesuai versi terpasang.
