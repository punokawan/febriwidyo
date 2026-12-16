---
title: Simpan Secret dan Kunci API dengan Aman di VPS
lead: Cara aman simpan kunci API di VPS Ubuntu 24.04: bandingkan EnvironmentFile 600 vs systemd credentials terenkripsi, hindari bocor di Git, rotasi, dan limit.
heroAlt: Kunci berwarna amber terlihat di dalam brankas kaca hijau bergembok yang terpasang di sisi server.
ogAlt: Kartu kunci berwarna amber tersimpan di dalam kotak kaca bergembok di atas server hijau.
ctaTitle: Secret sudah aman?
ctaText: Cocokkan hasilmu dengan checklist akhir 7 butir sebelum lanjut ke A4.
ctaBtn: Buka checklist
ctaHref: #s7
nextTitle: Lanjut ke A4
nextText: Jika pemeriksaan opsi pilihanmu dan pengujian aplikasi berhasil, lanjutkan ke A4 untuk menghubungkan domain serta mengaktifkan HTTPS melalui reverse proxy. Secret tetap berada di server; jangan membawanya ke konfigurasi publik atau kode browser.
nextBtn: Cek daftar periksa
nextHref: #s7
---

:::quick
## Ringkasan cepat
1. Jauhkan secret dari kode dan Git; commit hanya contoh berisi placeholder.
2. Jangan menulis nilai secret langsung di `Environment=` dalam unit.
3. Pilih `EnvironmentFile=` berizin `600` jika aplikasi hanya membaca environment variable.
4. Pilih `LoadCredentialEncrypted=` jika aplikasi bisa membaca berkas kredensial.
5. Jika kunci bocor, cabut dahulu; setelah itu ganti dan bersihkan jejaknya.
6. Atur izin minimal, pemisahan lingkungan, notifikasi, dan batas belanja yang tersedia.
:::

:::prereq
## Sebelum mulai

- Sudah selesai: A1 dan A2.
- Akses user sudo username dan app.service yang aktif.
- Repositori Git proyek di laptop.
- Kunci API atau secret yang akan disimpan di luar kode.
:::

Sebelum aplikasi A2 dibuka ke domain publik di A4, rapikan tempat menyimpan kunci API, token webhook, dan password database. Kamu akan memilih salah satu cara penyimpanan, lalu menyiapkan rotasi, pencabutan kunci, dan pengendalian pemakaian.

## 0. Pastikan layanan dari A2 berjalan dan cek versi systemd {#s1}

Lanjutkan dari `app.service`, akun layanan `app`, dan user sudo `username` di A2. Ubuntu 24.04 LTS membawa systemd 255.4. Fitur `systemd-creds` tersedia sejak versi 250 dan `has-tpm2` sejak versi 251. Cek dukungan di server sebelum memilih cara penyimpanan.

### 0.1 Cek layanan, versi, dan TPM2

:::command title="VPS: sebagai user sudo (username)"
```
systemctl is-active app.service
systemctl --version | head -n 1
sudo systemd-creds has-tpm2 || true
```
:::

:::success
Harapkan `active`, `systemd 255 (255.4-...)`, lalu status TPM2 seperti `yes`, `partial`, atau `no`. `no` bukan kegagalan enkripsi: kunci host dapat dipakai. `|| true` membuat perintah akhir tetap berhasil, jadi baca hasilnya; jangan menganggap kode keluar membuktikan TPM2 tersedia. Jika layanan belum aktif, selesaikan pemeriksaan A2.
:::

## 1. Jauhkan secret dari kode sumber dan Git {#s2}

File `.env` dan kunci di dalam kode bisa ikut masuk commit tanpa sengaja. Pisahkan secret dari kode, lalu periksa apa yang dilacak Git sebelum commit. `.gitignore` membantu untuk berkas yang belum dilacak; aturan itu tidak menghapus riwayat.

### 1.1 Tambahkan pola secret ke `.gitignore`

:::command title="Konfigurasi repositori (.gitignore), bukan perintah shell"
```
# Local secrets and credentials: never commit
.env
.env.*
!.env.example
*.cred
*.key
*.pem
```
:::

:::success
Simpan pola ini di `.gitignore`. `.env.example` dikecualikan agar contoh tanpa nilai asli tetap bisa dilacak. Periksa hasilnya di langkah berikutnya.
:::

### 1.2 Buat contoh dan periksa Git

:::command title="Laptop: terminal di laptopmu, akun user biasa, di dalam folder Git proyekmu"
```
printf 'API_KEY=REPLACE_WITH_YOUR_KEY\n' > .env.example
git check-ignore -v .env
git status --short
```
:::

:::success
`git check-ignore -v .env` menunjukkan pola yang cocok. Pada proyek bersih, perubahan tutorial ini hanya memuat `.gitignore` dan `.env.example`; perubahan lain perlu kamu periksa. Jika `.env` sudah dilacak atau pernah berisi kunci yang ter-commit, cabut kunci terlebih dahulu, lalu bersihkan pelacakan dan riwayat sesuai prosedur insiden.
:::

## 2. Opsi 1: `EnvironmentFile=` dengan izin `600` {#s3}

Pilih opsi ini jika aplikasi hanya menerima environment variable. Simpan nilainya di luar kode, dalam berkas `root:root` berizin `600`. Service manager membaca berkas sebelum menjalankan proses `User=app`, sehingga akun `app` tidak perlu bisa membuka berkas sumbernya. Jangan menaruh nilai secret langsung di `Environment=` dalam unit. Bila kunci tadinya kamu simpan di `/opt/app/.env` dari A1, pindahkan nilainya ke `/etc/app/app.env` lalu hapus berkas lama itu agar tidak ada salinan kedua.

### 2.1 Buat direktori dan buka berkas secret

:::command title="VPS: sebagai user sudo (username)"
```
sudo install -d -m 700 -o root -g root /etc/app
sudo install -m 600 -o root -g root /dev/null /etc/app/app.env
sudo nano /etc/app/app.env
```
:::

:::success
Direktori `/etc/app` harus berizin `700` dan berkas `/etc/app/app.env` berizin `600`, keduanya milik `root:root`. Masukkan nilai asli lewat editor, bukan argumen perintah. Perintah `install` ini untuk penyiapan awal; jangan menjalankannya ulang saat rotasi karena berkas tujuan akan diganti.
:::

### 2.2 Isi berkas `/etc/app/app.env`

:::command title="Konfigurasi berkas secret (/etc/app/app.env), bukan perintah shell"
```
API_KEY=REPLACE_WITH_YOUR_KEY
```
:::

:::success
Ganti `REPLACE_WITH_YOUR_KEY` lewat editor di VPS. Placeholder ini bukan kunci yang dapat dipakai. Simpan tanpa mencetak isi berkas ke terminal atau log.
:::

### 2.3 Hubungkan berkas lewat drop-in

:::command title="VPS: sebagai user sudo (username)"
```
sudo mkdir -p /etc/systemd/system/app.service.d
sudo tee /etc/systemd/system/app.service.d/10-env.conf > /dev/null <<'EOF'
[Service]
EnvironmentFile=/etc/app/app.env
EOF
sudo systemctl daemon-reload
sudo systemctl restart app.service
```
:::

:::success
Layanan kembali aktif dan properti `EnvironmentFiles` mengarah ke `/etc/app/app.env`. Jika restart gagal, baca error layanan tanpa membagikan nilai secret. Nilai environment tetap dapat diwariskan ke proses anak, dibaca oleh proses dengan UID yang sama, atau bocor lewat crash dump maupun debug log. Izin `600` bukan enkripsi.
:::

Jangan mencetak secret untuk memeriksa konfigurasi.

## 3. Opsi 2: credentials terenkripsi dengan systemd {#s4}

Pilih opsi ini jika aplikasi bisa membaca secret dari berkas. systemd credentials mengenkripsi data di disk dengan AES256-GCM dan menyediakannya saat layanan berjalan lewat `$CREDENTIALS_DIRECTORY`. Berkas runtime bersifat read-only; memori non-swappable dipakai bila didukung. Nilai secret tidak perlu menjadi environment variable.

### 3.1 Enkripsi tanpa menulis kunci di riwayat shell

:::command title="VPS: sebagai user sudo (username)"
```
sudo install -d -m 700 -o root -g root /etc/credstore.encrypted
sudo bash -c 'systemd-ask-password -n | systemd-creds encrypt --name=api-key - /etc/credstore.encrypted/api-key'
```
:::

:::success
Prompt menerima kunci secara tersembunyi. Berkas terenkripsi muncul di `/etc/credstore.encrypted/api-key` dengan pemilik `root:root`; jangan membukanya untuk membuktikan nilainya. Tanpa TPM2, perlindungan bergantung pada kunci host `/var/lib/systemd/credential.secret`. Lindungi backup kunci host secara terpisah dari salinan kredensial.
:::

Tanpa TPM2, enkripsi bergantung pada kunci host, jadi akses root atau salinan seluruh disk yang memuat `/var/lib/systemd/credential.secret` dapat membuka isinya; enkripsi saat disimpan juga tidak memperbaiki kode aplikasi yang sudah dibobol.

### 3.2 Tambahkan kredensial ke layanan

:::command title="VPS: sebagai user sudo (username)"
```
sudo mkdir -p /etc/systemd/system/app.service.d
sudo tee /etc/systemd/system/app.service.d/20-credentials.conf > /dev/null <<'EOF'
[Service]
LoadCredentialEncrypted=api-key:/etc/credstore.encrypted/api-key
EOF
sudo systemctl daemon-reload
sudo systemctl restart app.service
```
:::

:::success
Layanan aktif tanpa `EXIT_CREDENTIALS` atau kode 243 di journal. Jika gagal, periksa ID `api-key`, jalur berkas, dan ketersediaan kunci dekripsi. Jika kamu beralih penuh dari opsi 1, hapus drop-in `10-env.conf` dan berkas `app.env` setelah memastikan aplikasi mendukung opsi 2, lalu muat ulang konfigurasi dan restart.
:::

### 3.3 Baca berkas dari aplikasi

:::command title="Potongan kode aplikasi (Python 3), bukan perintah shell"
```
import os
from pathlib import Path

def read_secret(name: str) -> str:
    cred_dir = os.environ.get("CREDENTIALS_DIRECTORY")
    if not cred_dir:
        raise RuntimeError("CREDENTIALS_DIRECTORY is not set")
    return (Path(cred_dir) / name).read_text(encoding="utf-8").strip()

# Example usage in the application:
# api_key = read_secret("api-key")  # Never print(api_key) to logs!
```
:::

:::success
Potongan ini mendefinisikan pembaca secret tanpa mencetak nilainya. Sambungkan pemanggilannya ke kode aplikasi yang membutuhkan API. Contoh web A2 belum memakai API, jadi penambahan drop-in saja tidak membuktikan autentikasi berhasil. Uji permintaan yang memang menggunakan kunci, tanpa mencatat kuncinya.
:::

| Aspek | `EnvironmentFile=` (`600`) | `LoadCredentialEncrypted=` |
|---|---|---|
| Di disk | Teks biasa, dibatasi izin | Terenkripsi dan terautentikasi AES256-GCM |
| Dibaca aplikasi | Environment variable | Berkas read-only di `$CREDENTIALS_DIRECTORY` |
| Pewarisan nilai ke proses anak | Ya | Tidak melalui environment variable |
| Cocok untuk | Aplikasi yang hanya membaca env var | Aplikasi yang bisa membaca berkas secret |

![Amplop bergembok berada di samping brankas berlapis kaca yang menyimpan kunci hijau dan terhubung ke kubus aplikasi.](2026-12-08-a3-isi-1-env-vs-creds-v1.webp)

## 4. Rotasi berkala, respons kunci bocor, dan batas belanja {#s5}

Bedakan rotasi rutin saat kunci belum bocor dari pencabutan darurat setelah kebocoran.

### 4.1 Rotasi rutin

1. **Dashboard penyedia API, akunmu yang memiliki kunci:** buat kunci baru dengan izin minimal; biarkan kunci lama aktif selama transisi.
2. **VPS, sebagai user sudo (username):** perbarui berkas secret atau enkripsi kunci baru sesuai opsi yang kamu pakai.
3. **VPS, sebagai user sudo (username):** restart layanan agar proses membaca nilai baru.
4. **VPS, sebagai user sudo (username):** uji operasi aplikasi yang memakai kunci baru.
5. **Dashboard penyedia API, akunmu yang memiliki kunci:** cabut kunci lama setelah hasilnya benar.

:::success
aplikasi memakai kunci baru dan kunci lama sudah dicabut. Rotasi bertahap mengurangi gangguan autentikasi; restart satu proses tidak menjamin layanan tanpa downtime.
:::

### 4.2 Jika kunci bocor

1. **Dashboard penyedia API, akunmu yang memiliki kunci:** cabut kunci yang bocor segera, sebelum membersihkan file atau commit.
2. **Dashboard penyedia API, akunmu yang memiliki kunci:** buat pengganti berizin minimal.
3. **VPS, sebagai user sudo (username):** pasang pengganti, lalu restart layanan.
4. **VPS, sebagai user sudo (username):** bersihkan nilai dari konfigurasi dan log.
5. **Repositori Git, akunmu yang punya hak tulis:** bersihkan nilai dari Git. Jika perlu menulis ulang riwayat, koordinasikan perubahan tautan commit dan sinkronisasi rekan kerja.
6. **Dashboard penyedia API, akunmu yang memiliki kunci:** audit log pemakaian penyedia selama jendela kebocoran.

:::success
kunci lama tidak berlaku, pengganti bekerja, dan pemakaian mencurigakan sudah ditinjau. Commit baru yang menghapus kunci tidak menghapus nilai di riwayat.
:::

### 4.3 Batasi dampak pemakaian

{.where}
**Dashboard penyedia API: akunmu sendiri yang memiliki kunci**

Aktifkan batas belanja yang benar-benar didukung, notifikasi pemakaian, dan izin minimal. Pisahkan kunci produksi dari eksperimen laptop dan lingkungan uji. Periksa apakah pengaturan merupakan batas keras atau hanya notifikasi; notifikasi sendiri tidak menghentikan pemakaian.

:::success
kamu memahami perilaku pengendalian yang tersedia dan menyimpan prosedur pencabutan. Ketersediaan serta aturan penyedia perlu dicek; naskah ini tidak menjanjikan semua penyedia menawarkan batas keras.
:::

![Kunci hijau mengarah ke brankas terbuka, sementara kunci lama berwarna amber berada di wadah terpisah di samping pengukur batas pemakaian.](2026-12-08-a3-isi-2-rotasi-cabut-v1.webp)

Panduan ini untuk satu VPS atau proyek awal; bagian berikut menjelaskan kapan perlu pindah ke layanan luar. Aturan penyedia dan batas belanja cepat berubah, jadi cek sumber resmi.

## Di luar satu VPS: kapan layanan secret pihak ketiga layak dipakai {#s5b notoc}

Untuk satu VPS kecil, Opsi 1 atau Opsi 2 adalah pilihan bawaan. Naik tingkat hanya bila salah satu pemicu di bawah benar-benar terjadi; kalau tidak, kamu menambah layanan, biaya, dan ketergantungan tanpa manfaat.

| Pemicu | Tetap di systemd | Naik ke layanan luar |
|---|---|---|
| Beberapa orang atau server memakai secret yang sama | Menyalin berkas ke tiap server secara manual | Satu tempat bersama dengan hak akses per peran |
| Butuh rotasi otomatis | Rotasi rutin manual (langkah 4.1) | Sebagian layanan merotasi sesuai jadwal |
| Butuh tahu siapa yang membaca secret | Log pemakaian penyedia dan `journalctl` | Layanan dengan audit log |
| Butuh mencabut akses dari satu tempat | Cabut di penyedia, lalu ubah tiap server | Cabut atau rotasi satu token atau secret secara terpusat |

| Opsi | Jenis | Isi dokumentasi resminya (dicek 9 Des 2026) |
|---|---|---|
| Infisical | Layanan terkelola, atau self-host | Workload masuk dengan machine identity dan mendapat access token berumur pendek ([S16](https://infisical.com/docs/documentation/platform/identities/machine-identities)). Rotasi secret didukung ([S16](https://infisical.com/docs/documentation/platform/secret-rotation/overview)). Audit log ada di paket Pro, Advanced, dan Enterprise ([S16](https://infisical.com/docs/documentation/platform/audit-logs)); self-hosting didokumentasikan ([S16](https://infisical.com/docs/self-hosting/overview)). |
| Doppler | Layanan terkelola | Service token memberi akses baca saja ke satu config dan bisa dicabut ([S17](https://docs.doppler.com/docs/service-tokens)). Rotasi secret memerlukan paket Team atau Enterprise ([S17](https://docs.doppler.com/docs/secrets-rotation)). |
| 1Password service account | Layanan terkelola (perlu akun 1Password) | Token dibatasi ke vault tertentu, tanpa server tambahan; akses yang dilakukannya bisa dilihat di laporan penggunaan dan token bisa dirotasi ([S18](https://developer.1password.com/docs/service-accounts/)). |
| OpenBao atau HashiCorp Vault | Self-host | Klien mendapat token yang terikat kebijakan berbasis path, dan audit device mencatat setiap permintaan ([S19](https://openbao.org/docs/what-is-openbao/), [S19](https://openbao.org/docs/audit/), [S20](https://developer.hashicorp.com/vault/docs/audit)). OpenBao berlisensi Mozilla Public License 2.0 ([S19](https://github.com/openbao/openbao/blob/main/LICENSE)). Server ini kamu jalankan dan amankan sendiri. |
| Secrets manager cloud (contoh AWS) | Layanan terkelola milik penyedia cloud | Mengambil secret saat berjalan dan bisa merotasinya sesuai jadwal; bayar sesuai pemakaian, jadi cek halaman harga ([S21](https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html)). Google Cloud dan Azure punya layanan serupa; cek dokumentasi masing-masing. |
| SOPS + age | Bukan layanan: berkas terenkripsi | SOPS adalah editor berkas terenkripsi yang bisa mengenkripsi dengan age, KMS cloud, atau PGP ([S22](https://github.com/getsops/sops)); age adalah alat enkripsi berkas ([S23](https://github.com/FiloSottile/age)). Karena bukan layanan, pencabutan terpusat dan log akses tidak termasuk di dalamnya. |

### Trade-off yang jujur

- **Satu secret pertama tetap ada di VPS.** Semua opsi di atas tetap butuh token atau key di server untuk memulai (login identity, service token, token service account, token Vault/OpenBao, atau key privat age). Simpan seperti Opsi 1 atau 2: berkas yang hanya bisa dibaca root, dimuat dengan `LoadCredential=` (systemd menyarankan tidak memakai environment variable untuk secret, [S3](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html)). Beri hak sekecil mungkin, hanya baca untuk satu project atau vault, dan ketahui tempat mencabutnya. Dokumentasi Doppler menyarankan tidak memakai token pribadi atau CLI di lingkungan live ([S17](https://docs.doppler.com/docs/service-tokens)).
- **Ketergantungan baru.** Aplikasimu kini bergantung pada layanan atau server itu bisa dijangkau dan loginnya masih berlaku. Putuskan apa yang terjadi saat start jika layanan tidak terjangkau.
- **Biaya dan perawatan.** Layanan terkelola punya paket dan batas yang berubah; baca halaman harga masing-masing, jangan percaya angka di artikel. Self-host gratis diunduh, tetapi kamu merawat, mencadangkan, dan mengamankan satu server lagi.

**Rekomendasi bawaan (opini penulis):** bila pemicu di atas terpenuhi, mulai dari layanan terkelola yang sudah kamu pakai atau ditawarkan penyedia cloudmu. Hindari self-host Vault atau OpenBao di satu VPS kecil karena menambah server yang harus diamankan.

## 5. Cara memeriksa keamanan secret {#s6}

Periksa izin, konfigurasi efektif, log, dan pelacakan Git tanpa menampilkan nilai secret. Jalankan pemeriksaan sesuai opsi yang kamu pilih. Hasil layanan `active` saja belum membuktikan aplikasi berhasil memakai kunci.

### 5.1 Cek izin dan konfigurasi efektif

:::command title="VPS: sebagai user sudo (username)"
```
sudo stat -c '%a %U:%G %n' /etc/app /etc/app/app.env /etc/credstore.encrypted /etc/credstore.encrypted/api-key 2>/dev/null || true
systemctl show -p EnvironmentFiles -p LoadCredentialEncrypted app.service
```
:::

:::success
Direktori yang dipakai berizin `700`, milik `root:root`; berkas `.env` berizin `600`. Kredensial terenkripsi berada di direktori root-only. Properti systemd menampilkan jalur atau ID, bukan nilai secret. Perintah menyembunyikan error jalur yang tidak ada: keluaran kosong bukan bukti berhasil. Cocokkan dengan opsi yang benar-benar kamu pasang.
:::

### 5.2 Cek akses langsung dan log

:::command title="VPS: sebagai user sudo (username)"
```
sudo -u app test -r /etc/app/app.env && echo "PERLU PERBAIKAN: app bisa membaca file .env" || echo "AMAN: akses baca langsung ditolak"
sudo journalctl -u app.service -n 30 --no-pager
```
:::

:::success
Untuk opsi 1, harapkan `AMAN: akses baca langsung ditolak` setelah memastikan berkas ada di langkah 5.1. Pesan itu juga bisa muncul jika berkas tidak ada. Periksa log secara lokal; jangan bagikan log sebelum memastikan nilainya bersih dari secret. Jika ada kunci tercetak, ikuti respons insiden di langkah 4.
:::

### 5.3 Periksa nama berkas yang dilacak Git

:::command title="Laptop: terminal di laptopmu, akun user biasa, di dalam folder Git proyekmu"
```
git ls-files | grep -E '(^|/)\.env($|\.)|\.cred$|\.key$|\.pem$' | grep -v '\.env\.example$' || echo "AMAN: tidak ada berkas secret terlacak Git"
```
:::

:::success
Harapkan `AMAN: tidak ada berkas secret terlacak Git`. Jika nama berkas muncul, selidiki dan cabut kunci yang terpapar sebelum membersihkan Git. Pemeriksaan ini hanya mencari pola nama berkas; hasil bersih tidak membuktikan isi kode atau riwayat bebas secret. Secret scanning menjadi lapisan tambahan.
:::

![Tiga lencana centang hijau menandai ikon cabang repositori, berkas bergembok, dan gulungan log.](2026-12-08-a3-isi-3-cek-kebersihan-v1.webp)

## Checklist akhir {#s7}

:::checklist
- 0. `app.service` dari A2 aktif dan versi systemd sudah dicek
- 1. `.gitignore` memuat pola secret dan pengecualian `.env.example`; berkas yang dilacak sudah diperiksa
- 2. Opsi 1 (bila dipilih): `EnvironmentFile=` berizin `600`, dan tidak ada nilai secret di `Environment=` pada unit
- 3. Opsi 2 (bila dipilih): `LoadCredentialEncrypted=`; hanya satu opsi terpasang untuk kunci yang sama
- 4. Prosedur rotasi dan pencabutan cepat tersimpan; izin minimal, pemisahan lingkungan, notifikasi, dan batas yang tersedia sudah diperiksa
- 5. `app.service` aktif, log yang ditinjau tidak menampilkan secret, dan operasi aplikasi yang memakai kunci berhasil diuji oleh kamu
- Seluruh checklist ditinjau sebelum lanjut ke A4
:::

## Terapkan lewat agent-mu {#agent}

:::warn
Jangan tempel token, password, atau key ke chat agent.
:::

:::tabs
:::tab key="ready" label="Siap pakai"

Tanpa mengisi apa pun: salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Blok ini memakai nilai bawaan (mode Pandu, pemula, layanan app.service dari A2; agent menjelaskan kedua opsi penyimpanan dan kamu yang memilih). Setelah menempel, berikan teks artikelnya ke agent. Baca setiap perintah sebelum menyetujuinya. Ingin mengatur lingkunganmu sendiri? Pilih “Isi sendiri”.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya menerapkan artikel ini di server saya sendiri:
"Simpan Secret dan Kunci API dengan Aman di VPS".
Artikel memakai Ubuntu 24.04 LTS sebagai contoh. Lingkungan saya bisa
berbeda, jadi bantu saya menyesuaikannya dan sebutkan dengan jelas
apa yang kamu ubah.

LINGKUNGAN SAYA (nilai siap pakai; tidak ada yang perlu diisi.
"Periksa sendiri" berarti: periksa dengan perintah baca-saja, dan
tanya saya bila ragu.)
- OS dan versi: periksa sendiri
- User sudo: periksa sendiri
- Nama layanan aplikasi (dari A2): app.service
- Opsi penyimpanan: jelaskan keduanya, lalu saya pilih
- Cara aplikasiku membaca key: periksa sendiri, lalu tanya saya
- Penyedia key (nama saja): tanya saya
- Proyek memakai Git: tanya saya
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
  risikonya: menaruh nilai secret di pengaturan Environment= unit,
  argumen perintah, atau riwayat shell; mengikat ke 0.0.0.0;
  mengubah atau mematikan firewall; menjalankan layanan sebagai
  root atau user sudo; memakai chmod 777; mengubah konfigurasi SSH;
  atau menjalankan skrip unduhan (curl | sh).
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
- Nilai secret saya ketik sendiri, di editor atau prompt password.
  Pakai satu opsi penyimpanan untuk key yang sama, bukan keduanya.
  Bila sebuah key mungkin bocor, minta saya mencabutnya dulu di
  penyedia.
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
   (mis. systemctl is-active app.service, systemctl --version)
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

Tahap, sesuai urutan artikel. Tahap 2 dan 3 mengubah sistem,
jadi aturan konfirmasi berlaku di setiap langkahnya.
0. Periksa app.service dari A2, versi systemd, dan dukungan TPM2.
1. Ikuti pola .gitignore dan .env.example persis dari artikel.
   REPLACE_WITH_YOUR_KEY tetap penanda, bukan nilai kunci di chat.
   Periksa pelacakan Git; jika kunci bocor, cabut dahulu.
2. Opsi EnvironmentFile=: saya pilih bila aplikasi perlu env var.
   Gunakan /etc/app/app.env berizin 600 root:root, direktori 700,
   dan /etc/systemd/system/app.service.d/10-env.conf.
   Saya mengisi secret sendiri di editor lokal tanpa kamu melihat.
   Minta izin untuk daemon-reload dan restart app.service.
3. Opsi LoadCredentialEncrypted=: saya pilih jika aplikasi dapat
   membaca berkas. Gunakan systemd-creds encrypt --name=api-key
   sesuai blok artikel dan /etc/credstore.encrypted/api-key.
   Tulis /etc/systemd/system/app.service.d/20-credentials.conf.
   Terapkan pembaca CREDENTIALS_DIRECTORY persis dari artikel;
   minta izin untuk daemon-reload dan restart app.service.
   Pilih satu opsi untuk kunci yang sama, bukan keduanya.
4. Jelaskan rotasi rutin, pencabutan saat bocor, dan batas belanja.
   Langkah konsol penyedia saya kerjakan sendiri; jangan menyentuh
   akun penyedia atau membuat kunci tanpa persetujuan saya.
   Rotasi rutin: pasang kunci baru, restart setelah izin, uji,
   lalu cabut kunci lama. Saat bocor: cabut dahulu, baru ganti.
5. Periksa metadata izin, konfigurasi efektif, log, dan Git.
   Jangan membaca nilai secret. Hasil nama berkas Git yang bersih
   tidak membuktikan seluruh isi atau riwayat bebas secret.

Bagian opsional "Di luar satu VPS" (tanpa nomor): jelaskan hanya
bila saya minta. Jangan mendaftar, memasang, atau menyambungkan
layanan secret pihak ketiga; untuk satu VPS kecil, tetap pakai
Opsi 1 atau 2.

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
| Nama layanan aplikasi (dari A2) | `app.service` | Boleh, kosong berarti app.service |
| Opsi penyimpanan | 1 / 2 / tidak tahu | Boleh, kosong berarti dijelaskan dulu |
| Cara aplikasiku membaca key | variabel lingkungan / berkas secret / tidak tahu | Boleh |
| Penyedia key (nama saja) | OpenAI / Anthropic / lainnya | Boleh |
| Proyek memakai Git | ya / tidak | Boleh, agent bertanya sebelum tahap 1 |
| Snapshot atau backup sudah ada | ya / tidak / tidak tahu | Boleh, agent tetap bertanya sebelum mengubah apa pun |
| Akses konsol web penyedia | ya / tidak / tidak tahu | Boleh |
| Pengalaman saya | pemula / menengah / mahir | Boleh, kosong berarti pemula |
| MODE | Ketat / Pandu / Cepat | Boleh, kosong berarti Pandu |

Jangan isi password, token, atau key di isian mana pun.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya menerapkan artikel ini di server saya sendiri:
"Simpan Secret dan Kunci API dengan Aman di VPS".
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
- Nama layanan aplikasi (dari A2): [ISI: nama layanan; kosong = app.service]
- Opsi penyimpanan: [ISI: 1 = EnvironmentFile / 2 = credentials terenkripsi / tidak tahu]
- Cara aplikasiku membaca key: [ISI: variabel lingkungan / berkas secret / tidak tahu]
- Penyedia key (nama saja): [ISI: mis. OpenAI / Anthropic / lainnya; jangan isi key-nya]
- Proyek memakai Git: [ISI: ya / tidak]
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
  risikonya: menaruh nilai secret di pengaturan Environment= unit,
  argumen perintah, atau riwayat shell; mengikat ke 0.0.0.0;
  mengubah atau mematikan firewall; menjalankan layanan sebagai
  root atau user sudo; memakai chmod 777; mengubah konfigurasi SSH;
  atau menjalankan skrip unduhan (curl | sh).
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
- Nilai secret saya ketik sendiri, di editor atau prompt password.
  Pakai satu opsi penyimpanan untuk key yang sama, bukan keduanya.
  Bila sebuah key mungkin bocor, minta saya mencabutnya dulu di
  penyedia.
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
   (mis. systemctl is-active app.service, systemctl --version)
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

Tahap, sesuai urutan artikel. Tahap 2 dan 3 mengubah sistem,
jadi aturan konfirmasi berlaku di setiap langkahnya.
0. Periksa app.service dari A2, versi systemd, dan dukungan TPM2.
1. Ikuti pola .gitignore dan .env.example persis dari artikel.
   REPLACE_WITH_YOUR_KEY tetap penanda, bukan nilai kunci di chat.
   Periksa pelacakan Git; jika kunci bocor, cabut dahulu.
2. Opsi EnvironmentFile=: saya pilih bila aplikasi perlu env var.
   Gunakan /etc/app/app.env berizin 600 root:root, direktori 700,
   dan /etc/systemd/system/app.service.d/10-env.conf.
   Saya mengisi secret sendiri di editor lokal tanpa kamu melihat.
   Minta izin untuk daemon-reload dan restart app.service.
3. Opsi LoadCredentialEncrypted=: saya pilih jika aplikasi dapat
   membaca berkas. Gunakan systemd-creds encrypt --name=api-key
   sesuai blok artikel dan /etc/credstore.encrypted/api-key.
   Tulis /etc/systemd/system/app.service.d/20-credentials.conf.
   Terapkan pembaca CREDENTIALS_DIRECTORY persis dari artikel;
   minta izin untuk daemon-reload dan restart app.service.
   Pilih satu opsi untuk kunci yang sama, bukan keduanya.
4. Jelaskan rotasi rutin, pencabutan saat bocor, dan batas belanja.
   Langkah konsol penyedia saya kerjakan sendiri; jangan menyentuh
   akun penyedia atau membuat kunci tanpa persetujuan saya.
   Rotasi rutin: pasang kunci baru, restart setelah izin, uji,
   lalu cabut kunci lama. Saat bocor: cabut dahulu, baru ganti.
5. Periksa metadata izin, konfigurasi efektif, log, dan Git.
   Jangan membaca nilai secret. Hasil nama berkas Git yang bersih
   tidak membuktikan seluruh isi atau riwayat bebas secret.

Bagian opsional "Di luar satu VPS" (tanpa nomor): jelaskan hanya
bila saya minta. Jangan mendaftar, memasang, atau menyambungkan
layanan secret pihak ketiga; untuk satu VPS kecil, tetap pakai
Opsi 1 atau 2.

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
| S1: System and Service Credentials, systemd.io, [S1](https://systemd.io/CREDENTIALS/) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S2: systemd.exec(5), freedesktop.org, systemd 255, [S2](https://www.freedesktop.org/software/systemd/man/255/systemd.exec.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S3: systemd.exec(5), freedesktop.org, systemd 262, [S3](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S4: systemd-creds(1), freedesktop.org, systemd 255, [S4](https://www.freedesktop.org/software/systemd/man/255/systemd-creds.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S5: systemd-creds(1), freedesktop.org, systemd 262, [S5](https://www.freedesktop.org/software/systemd/man/latest/systemd-creds.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S6: systemd.unit(5), freedesktop.org, systemd 262, [S6](https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S7: systemctl(1), journalctl(1), freedesktop.org, systemd 262, [S7.1](https://www.freedesktop.org/software/systemd/man/latest/systemctl.html) · [S7.2](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S8: OWASP Secrets Management Cheat Sheet, [S8](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) | Copyright 2026; tanggal edit tidak tercantum | 8 Des 2026 |
| S9: Ubuntu 24.04 LTS (Noble Numbat) Release Notes, Ubuntu Discourse, [S9](https://discourse.ubuntu.com/t/ubuntu-24-04-lts-noble-numbat-release-notes/39890) | 11 Apr 2024 | 8 Des 2026 |
| S10: Ubuntu Changelogs, systemd, [S10](https://changelogs.ubuntu.com/changelogs/pool/main/s/systemd/) | Pembaruan paket 255.4-1ubuntu8.19: 6 Nov 2026 | 8 Des 2026 |
| S11: Ubuntu Server Documentation, Security suggestions; User management, [S11.1](https://documentation.ubuntu.com/server/explanation/security/security_suggestions/) · [S11.2](https://documentation.ubuntu.com/server/how-to/security/user-management/) | Copyright 2026; tanggal edit tidak tercantum | 8 Des 2026 |
| S12: gitignore(5), Git Official Documentation, [S12](https://git-scm.com/docs/gitignore) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S13: chmod(1), Linux man-pages, man7.org, [S13](https://man7.org/linux/man-pages/man1/chmod.1.html) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S14: About secret scanning, GitHub Docs, [S14](https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning) | Tidak dicantumkan pada halaman | 8 Des 2026 |
| S15: systemd-creds(1), systemd.exec(5), Ubuntu Manpages, Noble, [S15.1](https://manpages.ubuntu.com/manpages/noble/man1/systemd-creds.1.html) · [S15.2](https://manpages.ubuntu.com/manpages/noble/man5/systemd.exec.5.html) | Tidak tersedia; halaman timeout | 8 Des 2026: rujukan tambahan; tidak terbaca; bukan dasar klaim tunggal |
| S16: Dokumentasi Infisical: machine identities; audit logs; secret rotation; self-hosting, [S16.1](https://infisical.com/docs/documentation/platform/identities/machine-identities) · [S16.2](https://infisical.com/docs/documentation/platform/audit-logs) · [S16.3](https://infisical.com/docs/documentation/platform/secret-rotation/overview) · [S16.4](https://infisical.com/docs/self-hosting/overview) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| S17: Dokumentasi Doppler: service tokens; rotated secrets, [S17.1](https://docs.doppler.com/docs/service-tokens) · [S17.2](https://docs.doppler.com/docs/secrets-rotation) | 29 Mei 2025; 22 Okt 2025 (metadata halaman) | 9 Des 2026 |
| S18: Dokumentasi 1Password: service accounts, [S18](https://developer.1password.com/docs/service-accounts/) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| S19: Dokumentasi dan lisensi OpenBao, [S19.1](https://openbao.org/docs/what-is-openbao/) · [S19.2](https://openbao.org/docs/audit/) · [S19.3](https://github.com/openbao/openbao/blob/main/LICENSE) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| S20: Dokumentasi HashiCorp Vault: audit logging, [S20](https://developer.hashicorp.com/vault/docs/audit) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| S21: AWS Secrets Manager User Guide: What is Secrets Manager?, [S21](https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| S22: SOPS, GitHub (getsops), [S22](https://github.com/getsops/sops) | Tidak dicantumkan pada halaman | 9 Des 2026 |
| S23: age, GitHub (FiloSottile), [S23](https://github.com/FiloSottile/age) | Tidak dicantumkan pada halaman | 9 Des 2026 |

## Tanya jawab {#s10}

:::faq
? Kapan sebaiknya memakai `EnvironmentFile=` berizin 600 dibanding `LoadCredentialEncrypted=`?
EnvironmentFile dengan izin 600 mudah dipakai oleh hampir semua aplikasi yang membaca variabel environment, tetapi variabel tersebut tetap bisa diwariskan ke proses anak atau terbaca lewat crash dump. Sementara LoadCredentialEncrypted menyimpan rahasia terenkripsi di disk dan membukanya hanya sebagai file read-only di memori layanan saat aplikasi aktif.

? Apakah Ubuntu 24.04 LTS sudah mendukung `systemd-creds` dan `LoadCredentialEncrypted=` secara bawaan?
Ya. Ubuntu 24.04 LTS Noble Numbat membawa systemd versi 255.4, sehingga alat systemd-creds (hadir sejak versi 250) serta direktif LoadCredential dan LoadCredentialEncrypted sudah tersedia bawaan. Kamu bisa memastikannya di server lewat perintah systemctl --version. Jika VPS tidak punya TPM2 virtual, systemd otomatis memakai kunci host /var/lib/systemd/credential.secret.

? Apa langkah pertama yang wajib dilakukan jika kunci API terlanjur bocor ke GitHub?
Langkah pertama yang harus dilakukan adalah segera mencabut atau revoke kunci yang bocor di dashboard penyedia layanan, bukan menghapus commit Git lebih dulu. Kunci yang pernah masuk repositori publik harus dianggap sudah diketahui pihak luar. Setelah dicabut, buat kunci baru, pasang di VPS, lalu periksa log penggunaan untuk mendeteksi pemakaian tidak sah.

? Apakah menghapus kunci dari file lalu melakukan commit baru sudah cukup mengamankan kunci yang bocor?
Menghapus baris kunci dari file dan membuat commit baru tidak menghilangkan rahasia tersebut karena isi lama tetap tersimpan di riwayat Git. Itulah sebabnya rahasia yang terlanjur di-commit harus segera dicabut di sisi penyedia, meskipun kamu juga menambahkan file tersebut ke .gitignore untuk mencegah kebocoran terulang pada commit berikutnya.
:::

Informasi ini cepat berubah; cek sumber resmi untuk versi yang terpasang.
