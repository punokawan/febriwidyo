---
title: Hubungkan Domain dan Aktifkan HTTPS di VPS
lead: Hubungkan domain ke VPS Ubuntu 24.04 dan aktifkan HTTPS otomatis lewat Caddy reverse proxy: atur DNS A/AAAA, buka UFW 80/443, redirect 308, dan cek TLS.
heroAlt: Jembatan hijau bercahaya dengan gembok kaca di tengah menghubungkan bola dunia mini ke menara server krem.
ogAlt: Bola dunia mini dan server krem dihubungkan oleh jembatan hijau bergembok di bawah lengkungan kaca.
ctaTitle: HTTPS sudah aktif?
ctaText: Cocokkan hasilmu dengan checklist akhir 7 butir sebelum lanjut ke A5.
ctaBtn: Buka checklist
ctaHref: #s7
nextTitle: Lanjut ke A5
nextText: Setelah DNS, HTTPS, dan respons aplikasi lolos pemeriksaan, lanjutkan ke A5 untuk mencadangkan aplikasi serta konfigurasi VPS dan menguji pemulihannya.
nextBtn: Cek daftar periksa
nextHref: #s7
---

:::quick
## Ringkasan cepat
1. Pertahankan backend di `127.0.0.1:3000`; jangan buka port `3000`.
2. Arahkan DNS A ke IPv4 VPS; pasang AAAA hanya jika IPv6 berfungsi.
3. Buka TCP `80` dan `443` di UFW serta firewall penyedia.
4. Pasang Caddy dari repositori stabil resminya.
5. Tulis domain dan reverse proxy, lalu validasi sebelum reload.
6. Periksa redirect, GET aplikasi, sertifikat tepercaya, dan kesiapan pembaruan.
:::

:::prereq
## Sebelum mulai

- Sudah selesai: A1, A2, dan A3.
- Domain yang kamu kelola beserta akses pengaturan DNS.
- Alamat IP publik VPS dan email untuk kontak ACME.
- Akses user sudo username, app.service aktif di 127.0.0.1:3000, serta pengaturan UFW dan firewall penyedia.
:::

Aplikasi A2 sudah berjalan di `127.0.0.1:3000`, dan secret sudah dipisahkan lewat A3. Sekarang kamu menambahkan domain dan Caddy sebagai pintu masuk HTTPS publik, sambil mempertahankan port aplikasi hanya untuk akses lokal.

## 0. Pastikan aplikasi A2 siap menerima proxy {#s1}

Periksa layanan A2 sebelum menambahkan proxy ke `127.0.0.1:3000`; port aplikasi tetap lokal.

### 0.1 Cek backend dan jaringan

:::command title="VPS: sebagai user sudo (username)"
```
# Confirm the A2 app service is active and listening only on loopback 127.0.0.1:3000
systemctl is-active app.service
curl -fsS http://127.0.0.1:3000 | head -n 5
ss -tlnp | grep 3000 || true

# List server network interfaces to confirm your public IPv4 (and IPv6 if present)
ip -br addr
```
:::

:::success
Harapkan `active`, respons aplikasi, dan listener `127.0.0.1:3000`. Baris kosong dari `ss` bukan hasil lolos meskipun `|| true` membuat perintah berhasil. Jika backend gagal, kembali ke pemeriksaan A2. `ip -br addr` membantu memeriksa antarmuka; cocokkan IP publik dengan panel penyedia.
:::

## 1. Arahkan catatan DNS domain ke IP VPS {#s2}

Otoritas sertifikat perlu menemukan server yang benar lewat DNS publik. Gunakan domain yang kamu kelola dan alamat publik VPS dari panel penyedia.

| Tipe | Nama | Nilai contoh | Syarat |
|---|---|---|---|
| A | `example.com` | `203.0.113.10` | Ganti dengan IPv4 VPS |
| AAAA | `example.com` | `2001:db8::10` | Opsional; IPv6 dan port publik harus bekerja |
| CNAME | `www.example.com` | `example.com` | Opsional; untuk redirect www |

### 1.1 Periksa resolusi DNS

:::command title="Komputer lokal: terminal di komputermu, akun user biasa (bukan di VPS)"
```
# Check DNS resolution for example.com (replace with your real domain)
getent ahosts example.com

# Optional: query A and AAAA records explicitly if dig is installed
dig +short A example.com
dig +short AAAA example.com
```
:::

:::success
Hasil A harus cocok dengan IPv4 VPS. AAAA kosong normal jika IPv6 tidak dipasang. Jika alamat masih lama, tunggu sesuai TTL lalu periksa lagi. `dig` bersifat opsional dan memerlukan pemasangan tersendiri jika belum tersedia.
:::

Sertifikat wildcard memerlukan DNS-01 dan konfigurasi tambahan; jalur ini memakai nama domain spesifik.

## 2. Buka port 80 dan 443 di firewall UFW {#s3}

HTTP-01 memakai port `80`; HTTPS dan TLS-ALPN-01 memakai port `443`. Pertahankan akses SSH dari A1 dan buka kedua port ini, termasuk di firewall jaringan penyedia jika ada. Port `3000` tetap tertutup.

### 2.1 Izinkan HTTP dan HTTPS

:::command title="VPS: sebagai user sudo (username)"
```
# Allow HTTP (port 80) for ACME HTTP-01 validation and HTTP-to-HTTPS redirects
sudo ufw allow 80/tcp

# Allow HTTPS (port 443) for encrypted traffic and ACME TLS-ALPN-01
sudo ufw allow 443/tcp

# Verify active firewall rules (SSH, 80/tcp, and 443/tcp only; port 3000 stays closed)
sudo ufw status verbose
```
:::

:::success
Harapkan UFW `active`, izin SSH, `80/tcp`, dan `443/tcp`, tanpa aturan yang membuka `3000`. Jika akses publik gagal, periksa pula firewall penyedia dan alamat IPv6 yang dipublikasikan.
:::

![Papan panah mengarahkan jalur dari bola dunia ke dua gerbang perisai hijau yang terbuka, sementara pintu kecil berwarna amber tetap terkunci.](2026-12-08-a4-isi-1-dns-ufw-v1.webp)

UFW bukan satu-satunya lapisan jaringan: firewall penyedia, IPv6 yang salah, atau CDN dapat memengaruhi keterjangkauan dan validasi ACME, dan panduan ini untuk satu VPS, bukan desain multi-server atau load balancer.

## 3. Pasang Caddy dari repositori stabil resmi {#s4}

Caddy dipilih karena konfigurasi proxy ringkas dan pengelolaan HTTPS tersedia di dalam layanan. Panduan memakai repositori stabil resmi Caddy. Catatan paket Ubuntu 24.04 masih menunjukkan seri `2.6.2` per 21 Jul 2025 (S13); jangan menganggap paket bawaan sama dengan rilis stabil di repositori Caddy.

### 3.1 Pasang paket dan cek layanan

:::command title="VPS: sebagai user sudo (username)"
```
# Install prerequisites for adding Caddy's official apt repository
sudo apt update
sudo apt install --yes debian-keyring debian-archive-keyring apt-transport-https curl

# Add Caddy's official GPG key and stable Debian/Ubuntu repository
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list
sudo chmod o+r /usr/share/keyrings/caddy-stable-archive-keyring.gpg
sudo chmod o+r /etc/apt/sources.list.d/caddy-stable.list

# Install Caddy and verify its version and systemd service
sudo apt update
sudo apt install --yes caddy
caddy version
systemctl is-active caddy
```
:::

:::success
Harapkan versi Caddy yang terpasang dan status `active`. Paket resmi menyiapkan akun `caddy` serta layanan systemd. Jika pemasangan atau startup gagal, baca error repositori atau layanan sebelum lanjut.
:::

### 3.2 Alternatif singkat: Nginx + Certbot

Jika tim sudah memakai Nginx, pertahankan jalur itu dengan konfigurasi proxy dan Certbot terpisah. Dokumentasi EFF serta Ubuntu menjelaskan pemasangan Certbot melalui snap, penerbitan untuk Nginx, timer pembaruan, dan pengujian dry-run (S8, S16). Pilih satu server untuk port publik; bagian ini bukan instruksi menjalankan keduanya sekaligus.

## 4. Konfigurasi reverse proxy dan HTTPS otomatis {#s5}

Tulis nama domain di Caddyfile agar HTTPS otomatis aktif. Caddy meneruskan header proxy standar ke aplikasi. Selesaikan DNS dan firewall sebelum meminta sertifikat.

### 4.1 Cadangkan dan edit Caddyfile

:::command title="VPS: sebagai user sudo (username)"
```
# Back up the default Caddyfile before replacing its contents
sudo cp /etc/caddy/Caddyfile /etc/caddy/Caddyfile.bak
sudo nano /etc/caddy/Caddyfile
```
:::

:::success
Salinan `.bak` tersedia sebelum pengeditan. Jika berkas sudah berisi konfigurasi situs lain, tinjau terlebih dahulu agar tidak menimpanya tanpa sengaja.
:::

### 4.2 Isi konfigurasi utama

:::command title="Konfigurasi /etc/caddy/Caddyfile di VPS, bukan perintah shell"
```
# Global ACME contact email for certificate notices
{
	email you@example.com
}

# Reverse proxy public HTTPS traffic to the A2 app on 127.0.0.1:3000
example.com {
	reverse_proxy 127.0.0.1:3000
}
```
:::

:::success
Ganti `example.com` dan `you@example.com` dengan domain serta email milikmu. Jangan memberi awalan `http://` pada nama situs karena itu mematikan HTTPS otomatis. Validasi konfigurasi dan uji HTTPS di bawah.
:::

### 4.3 Tambahkan redirect www jika diperlukan

:::command title="Konfigurasi /etc/caddy/Caddyfile di VPS, bukan perintah shell"
```
# Optional: redirect www to the apex domain (enable only if www DNS record exists)
www.example.com {
	redir https://example.com{uri} permanent
}
```
:::

:::success
Tambahkan blok ini hanya jika DNS `www.example.com` sudah mengarah dengan benar. Ini redirect www ke domain utama; jangan menyamakan kode redirect eksplisit ini dengan redirect otomatis HTTP ke HTTPS.
:::

### 4.4 Validasi lalu muat ulang

:::command title="VPS: sebagai user sudo (username)"
```
# Format and validate the Caddyfile before reloading the live service
sudo caddy fmt --overwrite /etc/caddy/Caddyfile
sudo caddy validate --config /etc/caddy/Caddyfile

# Reload Caddy gracefully without dropping active connections
sudo systemctl reload caddy
sudo systemctl status caddy --no-pager
```
:::

:::success
Harapkan `Valid configuration` dan layanan `active (running)`. Jika validasi gagal, perbaiki error sebelum reload. Caddy mempertahankan konfigurasi berjalan ketika reload konfigurasi baru gagal.
:::

Untuk percobaan berulang, dokumentasi menyarankan endpoint staging ACME agar tidak menghabiskan batas produksi (S11). Sertifikat staging tidak dipercaya browser. Gunakan opsi global `acme_ca` sesuai dokumentasi, kemudian hapus pengaturan staging dan reload sebelum pemeriksaan produksi.

![Jalur bercahaya menghubungkan kapsul bergembok ke kubus aplikasi krem melalui gerbang hijau-krem.](2026-12-08-a4-isi-2-caddy-proxy-https-v1.webp)

## 5. Verifikasi HTTPS dan kesiapan pembaruan otomatis {#s6}

Uji dari komputer lokal melalui DNS dan jalur publik. Periksa redirect, aplikasi, kepercayaan sertifikat, dan kesiapan pembaruan secara terpisah.

### 5.1 Uji redirect dan respons aplikasi

:::command title="Komputer lokal: terminal di komputermu, akun user biasa (bukan di VPS)"
```
# Confirm HTTP (port 80) redirects automatically to HTTPS (308 Permanent Redirect)
curl -I http://example.com

# Confirm HTTPS (port 443) returns a valid response from the app
curl -I https://example.com

# Follow the redirect end-to-end and inspect the first lines of the app response
curl -fsSL http://example.com | head -n 5
```
:::

:::success
HTTP harus beralih ke HTTPS dengan `308` dan header `Location`. GET terakhir harus mengembalikan JSON aplikasi. Catatan kesinambungan A2: contoh Python hanya mengimplementasikan GET; pemeriksaan HEAD lewat `curl -I` pada HTTPS dapat membalas `501`, bukan `200`, meskipun proxy bekerja. Gunakan hasil GET untuk memeriksa aplikasi. Jika muncul `502`, periksa backend lokal dan portnya.
:::

HTTPS tidak mengubah contoh `http.server` dari A2 menjadi server aplikasi produksi, dan kesiapan perpanjangan tidak membuktikan perpanjangan sudah terjadi; profil sertifikat, jadwal, dan batas laju cepat berubah, jadi cek sumber resmi.

### 5.2 Periksa sertifikat TLS

:::command title="Komputer lokal: terminal di komputermu, akun user biasa (bukan di VPS)"
```
# Inspect TLS version, certificate issuer, validity window, and trust verification
curl -Iv https://example.com 2>&1 | grep -E "SSL connection using|subject:|start date:|expire date:|issuer:|SSL certificate verify"
```
:::

:::success
Periksa versi TLS, penerbit publik, masa berlaku, dan verifikasi kepercayaan tanpa `-k`. Bentuk keluaran bergantung pada build curl/TLS; baris grep kosong bukan bukti sertifikat gagal atau berhasil. Profil sertifikat dapat berbeda, jadi baca tanggal sebenarnya.
:::

### 5.3 Periksa log dan penyimpanan persisten

:::command title="VPS: sebagai user sudo (username)"
```
# Confirm Caddy starts automatically on reboot and review recent ACME logs
systemctl is-enabled caddy
sudo journalctl -u caddy -n 40 --no-pager

# Confirm managed certificates are stored in Caddy's persistent data directory
sudo ls -la /var/lib/caddy/.local/share/caddy/certificates/
```
:::

:::success
Harapkan `enabled`, log penerbitan berhasil tanpa galat ACME berulang, serta sertifikat pada direktori persisten. Caddy mengelola pembaruan di dalam daemon, tanpa timer Certbot terpisah. Ini memeriksa kesiapan; belum membuktikan satu siklus pembaruan nyata sudah terjadi.
:::

![Segel sertifikat bertanda centang hijau dikelilingi dua panah melingkar, dengan lampu indikator hijau di atasnya.](2026-12-08-a4-isi-3-cek-tls-renew-v1.webp)

## Checklist akhir {#s7}

:::checklist
- 0. Backend A2 aktif di `127.0.0.1:3000`
- 1. DNS A cocok dengan IPv4 VPS; AAAA hanya dipasang jika IPv6 bekerja
- 2. UFW dan firewall penyedia mengizinkan SSH, TCP `80`, dan TCP `443`; port `3000` tidak dibuka
- 3. Caddy terpasang dari repositori resmi; layanan aktif dan `enabled`
- 4. `caddy validate` lolos pada Caddyfile yang meneruskan ke `127.0.0.1:3000`; backend tetap di `127.0.0.1:3000`
- 5. HTTP beralih ke HTTPS dengan `308`; GET aplikasi berhasil dan kepercayaan sertifikat lulus tanpa `-k`; data sertifikat persisten tersedia dan log bebas galat ACME berulang
- Seluruh checklist ditinjau sebelum lanjut ke A5
:::

## Terapkan lewat agent-mu {#agent}

:::warn
Jangan tempel token, password, atau key ke chat agent.
:::

:::tabs
:::tab key="ready" label="Siap pakai"

Tanpa mengisi apa pun: salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Blok ini memakai nilai bawaan (mode Pandu, pemula, tanpa pengalihan www; agent memeriksa IP lewat perintah baca-saja dan menanyakan domain kepadamu). Setelah menempel, berikan teks artikelnya ke agent. Baca setiap perintah sebelum menyetujuinya. Ingin mengatur lingkunganmu sendiri? Pilih “Isi sendiri”.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya menerapkan artikel ini di server saya sendiri:
"Hubungkan Domain dan Aktifkan HTTPS di VPS".
Artikel memakai Ubuntu 24.04 LTS sebagai contoh. Lingkungan saya bisa
berbeda, jadi bantu saya menyesuaikannya dan sebutkan dengan jelas
apa yang kamu ubah.

LINGKUNGAN SAYA (nilai siap pakai; tidak ada yang perlu diisi.
"Periksa sendiri" berarti: periksa dengan perintah baca-saja, dan
tanya saya bila ragu.)
- OS dan versi: periksa sendiri
- User sudo: periksa sendiri
- Nama domain (bukan rahasia): tanya saya sebelum tahap 1
- Pengalihan www: tidak
- IPv4 publik VPS: periksa sendiri dengan ip -br addr, lalu tanya saya
- IPv6 dipakai: tidak
- Penyedia DNS: tanya saya
- Firewall jaringan penyedia: periksa sendiri, lalu tanya saya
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
  risikonya: membuka port aplikasi 3000 ke internet, membuka port
  selain 80/tcp dan 443/tcp, mengubah atau mematikan firewall di
  luar dua aturan itu, mengubah konfigurasi SSH, menulis http://
  sebelum nama situs di Caddyfile, atau menjalankan skrip unduhan
  (curl | sh). Perintah repositori Caddy di artikel (curl ... | gpg,
  curl ... | tee) hanya boleh persis seperti tertulis, setelah saya
  konfirmasi.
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
- Catatan DNS saya ubah sendiri di panel penyedia DNS saya. Biarkan
  aplikasi A2 hanya di 127.0.0.1:3000.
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
   (mis. systemctl is-active app.service, ip -br addr, ss -tlnp)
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

Tahap, sesuai urutan artikel. Tahap 2 sampai 4 mengubah sistem,
jadi aturan konfirmasi berlaku di setiap langkahnya.
0. Periksa app.service di 127.0.0.1:3000 dan jaringan dari A2.
1. Saya sendiri mengatur record DNS A (serta AAAA atau CNAME www bila
   dipakai) di penyedia DNS saya. Periksa resolusi dengan getent
   ahosts dan, bila terpasang, dig, seperti di artikel. Perhitungkan
   TTL.
2. Pertahankan SSH; setelah konfirmasi, izinkan 80/tcp dan 443/tcp
   di UFW sesuai artikel. Jangan buka 3000. Saya memeriksa firewall
   penyedia; AAAA hanya dipakai bila IPv6 bekerja.
3. Pasang Caddy dari repositori stabil resmi memakai blok artikel.
   Jangan beralih ke alternatif Nginx + Certbot secara otomatis.
4. Cadangkan /etc/caddy/Caddyfile ke /etc/caddy/Caddyfile.bak.
   Minta izin sebelum menimpa. Gunakan konfigurasi persis artikel,
   opsional www hanya bila DNS-nya siap. Jalankan caddy fmt
   --overwrite /etc/caddy/Caddyfile dan validasi sesuai artikel.
   Minta izin sebelum systemctl reload caddy.
5. Uji redirect HTTP 308, GET aplikasi, sertifikat tepercaya, log,
   dan /var/lib/caddy/.local/share/caddy/certificates/.
   Bedakan HEAD dari GET pada contoh Python A2 sesuai artikel.
   Jangan menganggap kesiapan renewal sebagai renewal yang teruji.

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
| Nama domain (bukan rahasia) | `example.com` | Tidak, agent membutuhkannya di tahap 1, 4, dan 5 |
| Pengalihan www | ya / tidak | Boleh, kosong berarti tidak |
| IPv4 publik VPS | `203.0.113.10` (contoh) | Boleh, agent memeriksa |
| IPv6 dipakai | ya / tidak / tidak tahu | Boleh, kosong berarti tidak |
| Penyedia DNS | Cloudflare / panel registrar / lainnya | Boleh |
| Firewall jaringan penyedia | ada / tidak ada / tidak tahu | Boleh |
| Snapshot atau backup sudah ada | ya / tidak / tidak tahu | Boleh, agent tetap bertanya sebelum mengubah apa pun |
| Akses konsol web penyedia | ya / tidak / tidak tahu | Boleh |
| Pengalaman saya | pemula / menengah / mahir | Boleh, kosong berarti pemula |
| MODE | Ketat / Pandu / Cepat | Boleh, kosong berarti Pandu |

Jangan isi password, token, atau key di isian mana pun.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya menerapkan artikel ini di server saya sendiri:
"Hubungkan Domain dan Aktifkan HTTPS di VPS".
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
- Nama domain (bukan rahasia): [ISI: mis. example.com]
- Pengalihan www: [ISI: ya / tidak; kosong = tidak]
- IPv4 publik VPS: [ISI: dari panel penyedia]
- IPv6 dipakai: [ISI: ya / tidak / tidak tahu; kosong = tidak]
- Penyedia DNS: [ISI: mis. Cloudflare / panel registrar / lainnya]
- Firewall jaringan penyedia: [ISI: ada / tidak ada / tidak tahu]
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
  risikonya: membuka port aplikasi 3000 ke internet, membuka port
  selain 80/tcp dan 443/tcp, mengubah atau mematikan firewall di
  luar dua aturan itu, mengubah konfigurasi SSH, menulis http://
  sebelum nama situs di Caddyfile, atau menjalankan skrip unduhan
  (curl | sh). Perintah repositori Caddy di artikel (curl ... | gpg,
  curl ... | tee) hanya boleh persis seperti tertulis, setelah saya
  konfirmasi.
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
- Catatan DNS saya ubah sendiri di panel penyedia DNS saya. Biarkan
  aplikasi A2 hanya di 127.0.0.1:3000.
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
   (mis. systemctl is-active app.service, ip -br addr, ss -tlnp)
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

Tahap, sesuai urutan artikel. Tahap 2 sampai 4 mengubah sistem,
jadi aturan konfirmasi berlaku di setiap langkahnya.
0. Periksa app.service di 127.0.0.1:3000 dan jaringan dari A2.
1. Saya sendiri mengatur record DNS A (serta AAAA atau CNAME www bila
   dipakai) di penyedia DNS saya. Periksa resolusi dengan getent
   ahosts dan, bila terpasang, dig, seperti di artikel. Perhitungkan
   TTL.
2. Pertahankan SSH; setelah konfirmasi, izinkan 80/tcp dan 443/tcp
   di UFW sesuai artikel. Jangan buka 3000. Saya memeriksa firewall
   penyedia; AAAA hanya dipakai bila IPv6 bekerja.
3. Pasang Caddy dari repositori stabil resmi memakai blok artikel.
   Jangan beralih ke alternatif Nginx + Certbot secara otomatis.
4. Cadangkan /etc/caddy/Caddyfile ke /etc/caddy/Caddyfile.bak.
   Minta izin sebelum menimpa. Gunakan konfigurasi persis artikel,
   opsional www hanya bila DNS-nya siap. Jalankan caddy fmt
   --overwrite /etc/caddy/Caddyfile dan validasi sesuai artikel.
   Minta izin sebelum systemctl reload caddy.
5. Uji redirect HTTP 308, GET aplikasi, sertifikat tepercaya, log,
   dan /var/lib/caddy/.local/share/caddy/certificates/.
   Bedakan HEAD dari GET pada contoh Python A2 sesuai artikel.
   Jangan menganggap kesiapan renewal sebagai renewal yang teruji.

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

| Sumber | Tanggal terbit/pembaruan | Tanggal pemeriksaan |
|---|---|---|
| S1: Caddy Documentation, Install (Debian, Ubuntu, Raspbian), [S1](https://caddyserver.com/docs/install) | Tidak dicantumkan pada halaman (copyright 2026) | 8 Des 2026 |
| S2: Caddy Documentation, Automatic HTTPS, [S2](https://caddyserver.com/docs/automatic-https) | Tidak dicantumkan pada halaman (copyright 2026) | 8 Des 2026 |
| S3: Caddy Documentation, Reverse proxy quick-start, [S3](https://caddyserver.com/docs/quick-starts/reverse-proxy) | Tidak dicantumkan pada halaman (copyright 2026) | 8 Des 2026 |
| S4: Caddy Documentation, Keep Caddy Running (Linux Service), [S4](https://caddyserver.com/docs/running) | Tidak dicantumkan pada halaman (copyright 2026) | 8 Des 2026 |
| S5: Caddy Documentation, Global options (`email`, `acme_ca`, `renewal_window_ratio`), [S5](https://caddyserver.com/docs/caddyfile/options) | Tidak dicantumkan pada halaman (copyright 2026) | 8 Des 2026 |
| S6: Caddy Documentation, `reverse_proxy` directive & Command Line (`caddy validate`, `caddy fmt`), [S6.1](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy) · [S6.2](https://caddyserver.com/docs/command-line) | Tidak dicantumkan pada halaman (copyright 2026) | 8 Des 2026 |
| S7: Caddy Documentation, `redir` directive & Caddyfile Concepts, [S7.1](https://caddyserver.com/docs/caddyfile/directives/redir) · [S7.2](https://caddyserver.com/docs/caddyfile/concepts) | Tidak dicantumkan pada halaman (copyright 2026) | 8 Des 2026 |
| S8: Ubuntu Server Documentation, Firewall (UFW) & Obtain TLS certificates, [S8.1](https://documentation.ubuntu.com/server/how-to/security/firewalls/) · [S8.2](https://documentation.ubuntu.com/server/how-to/security/obtain-tls-certificates/) | Tidak dicantumkan pada halaman (copyright 2026) | 8 Des 2026 |
| S9: Let's Encrypt Documentation, How It Works & Challenge Types, [S9.1](https://letsencrypt.org/how-it-works/) · [S9.2](https://letsencrypt.org/docs/challenge-types/) | How It Works: 2 Agt 2025; Challenge Types: 12 Feb 2026 | 8 Des 2026 |
| S10: Let's Encrypt Documentation, Profiles & FAQ, [S10.1](https://letsencrypt.org/docs/profiles/) · [S10.2](https://letsencrypt.org/docs/faq/) | Profiles: 4 Okt 2026; FAQ: 28 Apr 2025 | 8 Des 2026 |
| S11: Let's Encrypt Documentation, Rate Limits & Staging Environment, [S11.1](https://letsencrypt.org/docs/rate-limits/) · [S11.2](https://letsencrypt.org/docs/staging-environment/) | Rate Limits: 5 Agt 2026; Staging: 10 Apr 2026 | 8 Des 2026 |
| S12: RFC Editor, RFC 2606, RFC 5737, RFC 3849, [S12.1](https://www.rfc-editor.org/rfc/rfc2606) · [S12.2](https://www.rfc-editor.org/rfc/rfc5737) · [S12.3](https://www.rfc-editor.org/rfc/rfc3849) | RFC 2606: Jun 1999; RFC 5737: Jan 2010; RFC 3849: Jul 2004 | 8 Des 2026 |
| S13: Ubuntu Changelogs (resmi), Daftar paket `caddy` (`universe`), [S13](https://changelogs.ubuntu.com/changelogs/pool/universe/c/caddy/) | Cabang 24.04 terakhir `caddy_2.6.2-6ubuntu0.24.04.3/` bertanggal 21 Jul 2025 | 8 Des 2026 |
| S14: Ubuntu Changelogs (resmi), Daftar paket `nginx` (`main`), [S14](https://changelogs.ubuntu.com/changelogs/pool/main/n/nginx/) | Cabang 24.04 terakhir `nginx_1.24.0-2ubuntu7.21/` bertanggal 20 Nov 2026 | 8 Des 2026 |
| S15: Ubuntu Changelogs (resmi), Daftar paket `python-certbot` (`universe`), [S15](https://changelogs.ubuntu.com/changelogs/pool/universe/p/python-certbot/) | Cabang 24.04 `python-certbot_2.9.0-1/` (15 Feb 2024) & `2.9.0-1.1/` (24 Jul 2024) | 8 Des 2026 |
| S16: EFF Certbot Instructions (Nginx on Linux/snap), [S16](https://certbot.eff.org/instructions?ws=nginx&amp;os=snap) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S17: Nginx Official Docs (`ngx_http_proxy_module`), `curl` Manpage, `getent(1)`, [S17.1](https://nginx.org/en/docs/http/ngx_http_proxy_module.html) · [S17.2](https://curl.se/docs/manpage.html) · [S17.3](https://man7.org/linux/man-pages/man1/getent.1.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |

## Tanya jawab {#s10}

:::faq
? Mengapa panduan ini memilih Caddy sebagai jalur utama dibanding Nginx dan Certbot?
Caddy lebih ramah pemula di Ubuntu 24.04 karena konfigurasi reverse proxy cukup beberapa baris di Caddyfile. Caddy otomatis menerbitkan sertifikat ACME, mengalihkan HTTP ke HTTPS dengan kode 308, dan memperbarui sertifikat di latar belakang tanpa memasang Certbot atau timer terpisah. Nginx dan Certbot tetap cocok sebagai alternatif jika tim sudah terbiasa.

? Mengapa port 80 harus tetap dibuka di UFW jika situs sudah memakai HTTPS di port 443?
Port 80 tetap diperlukan untuk dua hal penting. Pertama, tantangan validasi domain HTTP-01 dari Let's Encrypt hanya berjalan melalui port 80 saat penerbitan maupun pembaruan sertifikat. Kedua, pengunjung yang mengetik alamat tanpa https tetap mendarat di port 80 terlebih dahulu agar Caddy dapat mengalihkan mereka otomatis ke HTTPS di port 443.

? Bagaimana Caddy memperbarui sertifikat TLS secara otomatis dan kapan pembaruan dimulai?
Caddy mengelola pembaruan sertifikat langsung di dalam layanan caddy.service tanpa cron atau timer Certbot terpisah. Dengan rasio bawaan renewal_window_ratio 0.3333, Caddy mulai memperbarui sertifikat 90 hari saat sisa masa berlaku 30 hari atau kurang, atau mengikuti jadwal ACME Renewal Information dari otoritas sertifikat, tanpa memutus koneksi aktif.

? Bagaimana cara menghindari batas permintaan (rate limit) Let's Encrypt saat belajar atau uji coba?
Let's Encrypt menerapkan batas permintaan produksi, seperti 5 sertifikat per set identifier persis sama per 7 hari dan 5 kegagalan otorisasi per identifier per jam per 5 Agt 2026. Saat uji coba berulang, arahkan opsi global acme_ca ke endpoint staging Let's Encrypt dulu, lalu hapus baris tersebut setelah konfigurasi siap.
:::

Informasi ini cepat berubah; cek sumber resmi untuk versi yang terpasang.
