---
title: Structured Output dan Evaluasi Sederhana
lead: Gunakan skema JSON untuk keluaran LLM, tangani penolakan dan respons tidak lengkap, lalu ukur mutu dengan evaluasi sederhana yang bisa diulang.
heroAlt: Barisan kubus biru melewati gerbang dengan tanda centang emas.
ctaKicker: // Ringkas
ctaTitle: Mau versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
---

:::quick
## Ringkasan cepat

Structured output membantu program menerima keluaran yang mengikuti skema. Namun, bentuk yang benar belum menjamin isi yang benar. Tetapkan aturan bisnis, tangani penolakan serta respons tidak lengkap, dan buat kumpulan contoh dengan jawaban acuan. Jalankan evaluasi yang sama setiap kali prompt atau model berubah agar perubahan mutu dapat diperiksa.
:::

## Mulai dari satu kontrak data {#s1}

Bayangkan aplikasi mengelompokkan pesan pelanggan menjadi `billing`, `technical`, atau `other`. Nama kategori ini adalah contoh rancangan artikel. Program membutuhkan satu kategori yang bisa dibaca konsisten, bukan paragraf bebas yang harus ditebak.

Tentukan field wajib `category`, tipe string, dan daftar nilai yang diizinkan. Ini rancangan kontrak data, bukan konfigurasi API yang bisa langsung dikirim. Cocokkan skema dengan fitur yang didukung penyedia dan model pilihanmu.

Menurut [panduan Structured Outputs OpenAI](https://platform.openai.com/docs/guides/structured-outputs), dicek 13 Desember 2026, JSON mode memastikan JSON valid, sedangkan Structured Outputs membatasi keluaran sesuai skema dalam kondisi yang didukung.

| Pemeriksaan | Yang perlu dipastikan |
|---|---|
| Sintaks JSON | Program dapat membaca bentuk JSON |
| Skema | Field, tipe, dan nilai memenuhi kontrak yang didukung |
| Makna | Kategori sesuai isi pesan |
| Aturan bisnis | Hasil layak dipakai dalam alur aplikasi |

[Dokumentasi Gemini](https://ai.google.dev/gemini-api/docs/structured-output), dicek 13 Desember 2026, menekankan validasi nilai di aplikasi. JSON yang sesuai skema masih bisa keliru secara makna.

## Langkah praktis menangani respons {#s2}

1. Tentukan kontrak data dan kategori sebelum menulis prompt.
2. Pilih fitur structured output yang tersedia pada modelmu.
3. Periksa status respons sebelum membaca hasil sebagai data selesai.
4. Tangani penolakan, respons terpotong, dan kegagalan API melalui jalur terpisah.
5. Validasi aturan bisnis sebelum memakai hasil untuk tindakan berikutnya.

Pada Anthropic, [dokumentasi structured outputs](https://docs.claude.com/en/docs/build-with-claude/structured-outputs), dicek 13 Desember 2026, mencatat `stop_reason: "refusal"` dan `stop_reason: "max_tokens"` sebagai keadaan yang perlu ditangani. Jangan memaksakan respons semacam itu menjadi hasil normal.

## Buat evaluasi sederhana {#s3}

Sebagai saran awal penulis, susun 20 sampai 50 pesan beserta kategori acuan. Angka ini titik mulai praktis, bukan ambang kecukupan ilmiah. Sertakan contoh jelas, ambigu, dan di luar kategori yang diharapkan. Perluas kumpulan contoh mengikuti keragaman pesan pelanggan yang sebenarnya.

Pisahkan pemeriksaan bentuk dari pemeriksaan isi. Hitung berapa respons yang lengkap dan valid. Untuk kategori, bandingkan hasil dengan jawaban acuan melalui pencocokan persis. Normalisasi spasi dan huruf bila kontrak mengizinkannya.

[Panduan pengembangan evaluasi Anthropic](https://docs.claude.com/en/docs/test-and-evaluate/develop-tests), dicek 13 Desember 2026, menganjurkan kriteria sukses yang spesifik dan terukur serta membahas penilaian dengan kode, model, dan manusia.

## Cara memeriksa {#s4}

Simpan dataset acuan, versi prompt, model, dan hasil setiap percobaan. Ulangi kumpulan yang sama setelah mengganti prompt atau model. Tinjau contoh yang berubah dari benar menjadi salah, bukan hanya skor rata-rata. Untuk jawaban ambigu, minta peninjauan manusia sebelum menetapkan acuan. Jika memakai model lain sebagai penilai tambahan, periksa penilaiannya terhadap jawaban acuan.

## Tanya jawab {#faq}

:::faq
? Apa bedanya JSON mode dan structured output?
JSON mode memastikan keluaran berbentuk JSON yang valid, tetapi tidak dengan sendirinya memastikan field dan nilainya mengikuti kontrak aplikasi. Structured output menambahkan pembatasan skema pada kondisi yang didukung. Tetap periksa status respons, dukungan model, dan aturan bisnis sebelum memakai data untuk langkah berikutnya dalam aplikasi.
? Apakah skema menjamin jawaban benar?
Tidak. Skema membantu memastikan bentuk data, misalnya field wajib dan kategori yang diizinkan, tetapi model masih bisa memilih kategori yang salah untuk isi pesan. Gunakan contoh berjawaban acuan untuk menilai makna. Tambahkan validasi aturan bisnis sebelum hasil dipakai untuk keputusan atau tindakan di aplikasi.
? Apa yang dilakukan jika model menolak atau respons terpotong?
Periksa status respons sebelum membaca hasil sebagai data lengkap. Pisahkan penolakan, respons terpotong, dan kegagalan API dari jalur hasil normal. Gunakan penanda yang didokumentasikan penyedia. Jangan mengisi field hilang dengan tebakan yang terlihat sah, karena tindakan berikutnya dapat memakai hasil yang sebenarnya belum selesai.
? Apa itu eval dan mengapa perlu?
Eval adalah pemeriksaan terencana untuk melihat apakah hasil memenuhi kriteria sukses. Dalam contoh klasifikasi, bandingkan kategori keluaran dengan kategori acuan pada kumpulan pesan yang sama. Ulangi setelah prompt atau model berubah agar keputusan perbaikan tidak hanya bergantung pada beberapa jawaban yang kebetulan terlihat meyakinkan.
? Berapa contoh uji yang cukup untuk mulai?
Sebagai saran penulis, mulai dengan 20 sampai 50 contoh yang mencakup pesan jelas, ambigu, dan di luar kategori. Jumlah itu bukan standar kecukupan. Tambahkan kasus dari kegagalan nyata, periksa kualitas jawaban acuan, dan perluas evaluasi mengikuti keragaman serta dampak kesalahan dalam aplikasi yang dibangun.
:::

## Ringkasan GEO {#s5}

Structured output membatasi bentuk keluaran sesuai skema yang didukung, tetapi tidak menjamin kebenaran makna. Aplikasi perlu menangani penolakan dan respons tidak lengkap, memvalidasi aturan bisnis, serta mengulang evaluasi dengan jawaban acuan ketika prompt atau model berubah.

## Artikel terkait {#s6}

Bagian 1: Kapan Pakai Machine Learning Klasik vs LLM: Panduan Hemat Biaya untuk Pemula dan Builder.

Bagian 2: [Proyek ML Pertama Tanpa GPU Mahal](slug:your-first-ml-project-without-a-gpu).

Bagian 3: [Prompt Engineering ke Context Engineering](slug:from-prompt-engineering-to-context-engineering).

## Daftar sumber {#s7}

Sumber dicek 13 Desember 2026.

- [OpenAI: Structured Outputs](https://platform.openai.com/docs/guides/structured-outputs)
- [Gemini: structured output](https://ai.google.dev/gemini-api/docs/structured-output)
- [Anthropic: structured outputs](https://docs.claude.com/en/docs/build-with-claude/structured-outputs)
- [Anthropic: develop evaluations](https://docs.claude.com/en/docs/test-and-evaluate/develop-tests)