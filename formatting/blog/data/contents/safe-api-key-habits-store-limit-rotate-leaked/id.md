---
title: Kebiasaan Aman API Key: Simpan, Batasi, Ganti Saat Bocor
lead: Kebiasaan aman mengelola API key di proyek AI: simpan di environment variable bukan kode, batasi izin kunci, nyalakan push protection, dan rotasi cepat.
heroAlt: Ilustrasi pengamanan API key dengan brankas .env, gerbang Push Protection Git, dan ikon rotasi kunci.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke F8
nextText: Setelah selesai, lanjut ke F8: Hemat Token: Rapikan Konteks Sebelum Kirim Prompt.
nextBtn: Kembali ke langkah pertama
nextHref: #s1
---

:::quick
## Ringkasan cepat

1. Simpan API key di lingkungan backend, pisahkan dari kode dan Git.
2. Beri izin sekecil yang diperlukan, pisahkan kunci eksperimen dan produksi.
3. Jika bocor, cabut kunci lama dahulu. Menghapus baris kode belum cukup.
:::

API key adalah kredensial untuk memakai layanan atas nama akunmu. Perlakukan seperti password, termasuk ketika meminta bantuan AI.

## 4 kebiasaan praktis menjaga API key {#s1}

### 1. Pisahkan rahasia dari kode

**Tempat dan akun: laptop Linux/macOS, akun pengembangmu di folder proyek Git.** Abaikan berkas lokal dan batasi aksesnya agar kunci tidak ikut commit. Perintah berikut mengubah .gitignore yang ada dengan menambahkan aturan.

```
printf "\n.env\n.env.*\n!.env.example\n" >> .gitignore
touch .env
chmod 600 .env
```

Isi .env memakai editor lokal tanpa merekam atau membagikan nilainya. Jangan menulis kunci asli dalam perintah yang tersimpan di riwayat terminal.

**Tempat dan akun: laptop Linux/macOS, akun pengembangmu di folder proyek Git.** Simpan nama variabel tanpa nilainya agar orang lain tahu konfigurasi yang dibutuhkan. Perintah ini menimpa .env.example; pertahankan nama variabel lain bila template sudah ada.

```
cat <<'EOF' > .env.example
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GEMINI_API_KEY=
EOF
```

Berkas .env tidak otomatis menjadi environment variable. Aplikasi harus memuatnya melalui mekanisme konfigurasinya. Jangan mengeksekusi berkas konfigurasi yang tidak kamu percaya. Kunci tidak boleh masuk kode frontend; gunakan backend yang meneruskan permintaan. Panduan [Gemini API key](https://ai.google.dev/gemini-api/docs/api-key) dan [OpenAI Quickstart](https://developers.openai.com/api/docs/quickstart) (dicek 10 Des 2026).

![Diagram perbandingan menyimpan API key langsung di kode yang rentan bocor versus lewat file .env dan backend.](t10-2.webp)

Untuk produksi, .env dan izin berkas saja belum cukup: batasi akses proses dan gunakan penyimpanan rahasia yang sesuai lingkungan deployment.

### 2. Batasi izin dan pisahkan lingkungan

Di konsol penyedia, buat kunci khusus proyek dan pisahkan lokal dari produksi. Pilih API, repositori, asal permintaan, dan masa berlaku yang tersedia sesuai kebutuhan. Tidak semua penyedia memiliki kontrol yang sama.

Untuk GitHub, gunakan fine-grained personal access token bila sesuai kebutuhan, pilih repositori tertentu dan izin minimum. [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) menjelaskan hak akses minimum dan rotasi (dicek 10 Des 2026).

[Dokumentasi Gemini API key](https://ai.google.dev/gemini-api/docs/api-key) (dicek 10 Des 2026) menjelaskan perubahan menuju auth keys dan pembatasan kunci standar tanpa batasan. Periksa petunjuk terbaru di konsol dan halaman resmi sebelum membuat kunci baru.

### 3. Aktifkan pemindaian rahasia dan push protection

**Tempat dan akun: GitHub web, akun pemilik atau pengelola repositori.** Periksa pengaturan keamanan repositori serta akun untuk mengaktifkan secret scanning dan push protection yang tersedia. Pemindaian mencari kredensial; push protection dapat menahan perubahan yang berisi pola rahasia yang didukung sebelum masuk remote. Jangan menganggapnya mendeteksi semua jenis rahasia. Acuan: [GitHub Push Protection](https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection) (dicek 10 Des 2026).

### 4. Saat bocor, ikuti urutan darurat

| Langkah | Tindakan | Selesai bila |
|---|---|---|
| 1. Cabut | Nonaktifkan atau hapus kunci di konsol penyedia | Kunci lama tidak berlaku |
| 2. Ganti | Buat kunci baru dengan izin minimum dan perbarui layanan terkait | Aplikasi memakai pengganti |
| 3. Audit | Tinjau pemakaian, tagihan, dan lokasi kebocoran | Dampak diketahui dan penyebab diperbaiki |

![Diagram tiga langkah darurat saat API key bocor: cabut kunci lama dulu, buat kunci baru, lalu audit pemakaian.](t10-3.webp)

[GitHub Secret Scanning](https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning) (dicek 10 Des 2026), menekankan pencabutan kredensial. Riwayat commit lama masih dapat menyimpan kunci walaupun commit terbaru menghapusnya.

## Cara memeriksa proyekmu sekarang {#s2}

**Tempat dan akun: laptop Linux/macOS, akun pengembangmu di folder proyek Git.** Pemeriksaan berikut melihat status berkas tanpa mencetak isi rahasia.

```
git check-ignore -v .env
git ls-files .env
ls -la .env
```

| Langkah | Hasil yang diharapkan |
|---|---|
| git check-ignore | Menampilkan aturan .gitignore untuk .env |
| git ls-files | Kosong, .env tidak terlacak |
| ls -la | Izin .env adalah -rw------- |
| Tinjau frontend | Tidak ada kunci rahasia di kode yang dikirim ke pengguna |

**Tempat dan akun: laptop Linux/macOS, akun pengembangmu di folder proyek Git, setelah kunci bocor dicabut.** Jika .env sudah terlacak, keluarkan dari indeks sambil mempertahankan berkas lokal.

```
git rm --cached .env
git commit -m "chore: stop tracking local env file"
```

Perintah ini tidak membersihkan riwayat lama. [Git gitignore](https://git-scm.com/docs/gitignore) (dicek 10 Des 2026), menjelaskan bahwa aturan ignore tidak menghentikan pelacakan berkas yang sudah masuk Git.

## Sumber dan atribusi {#s3}

Dokumentasi resmi (dicek 10 Des 2026).

- [docs.github.com: about-secret-scanning](https://docs.github.com/en/code-security/secret-scanning/about-secret-scanning)
- [docs.github.com: about-push-protection](https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection)
- [docs.github.com: managing-your-personal-access-tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)
- [ai.google.dev: api-key](https://ai.google.dev/gemini-api/docs/api-key)
- [developers.openai.com: quickstart](https://developers.openai.com/api/docs/quickstart)
- [git-scm.com: gitignore](https://git-scm.com/docs/gitignore)
- [cheatsheetseries.owasp.org: Secrets_Management_Cheat_Sheet.html](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)

## Tanya jawab {#faq}

:::faq
? Apakah menghapus API key di commit Git terbaru sudah cukup bila kunci terlanjur ter-push?
Belum cukup. Menghapus baris kunci di commit baru tetap meninggalkan nilai kunci lama di dalam riwayat commit Git sehingga siapa pun yang membuka histori masih bisa membacanya. Langkah paling utama menurut dokumentasi GitHub adalah langsung mencabut atau menghapus kunci tersebut di konsol penyedia, lalu menerbitkan kunci pengganti.
? Mengapa API key AI tidak boleh ditaruh langsung di kode frontend browser atau aplikasi mobile?
Kode yang berjalan di browser atau perangkat pengguna selalu bisa dibuka dan diinspeksi sehingga kunci API di dalamnya mudah disalin siapa saja. Dokumentasi resmi Google Gemini API menyarankan menjalankan backend proxy di server sendiri untuk menyimpan kunci rahasia, memvalidasi permintaan, dan meneruskan panggilan ke penyedia AI secara aman.
? Apa fungsi GitHub Push Protection bagi proyek AI builder pemula?
GitHub Push Protection memeriksa kode secara otomatis sebelum push dari terminal, unggahan berkas, atau commit di antarmuka web masuk ke repositori. Bila sistem mendeteksi format API key atau token penyedia yang didukung, push akan diblokir lebih dulu sehingga kunci tidak sempat tersebar ke repositori publik maupun log histori.
? Mengapa saya perlu membuat kunci API berbeda untuk proyek eksperimen dan produksi?
Memisahkan kunci per proyek dan lingkungan menerapkan prinsip hak istimewa minimal sesuai panduan OWASP Secrets Management. Jika satu kunci eksperimen bocor atau perlu dibatasi ulang, kamu dapat langsung mencabut dan menggantinya di konsol penyedia tanpa memutus layanan bot atau aplikasi produksi lain yang masih melayani pengguna.
:::
