---
title: Prompt Engineering ke Context Engineering: Cara Mengatur Memori, Token, dan Prompt Caching agar AI Lebih Akurat dan Hemat
lead: Atur instruksi, riwayat, dan dokumen yang dilihat model. Pelajari konteks, memori aplikasi, serta prompt caching untuk mengelola biaya input berulang.
heroAlt: Tiga kartu konteks terhubung ke gelembung percakapan kaca biru.
ctaKicker: // Ringkas
ctaTitle: Mau versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
---

:::quick
## Ringkasan cepat

Context engineering mengatur seluruh bahan yang dilihat model: instruksi, riwayat, dokumen, dan alat. Mulailah dengan memilih informasi yang relevan, merangkum riwayat, serta mengambil catatan saat diperlukan. Letakkan isi tetap di awal untuk mendukung prompt caching. Periksa kualitas jawaban dan pemakaian token secara terpisah sebelum menyimpulkan ada perbaikan.
:::

## Prompt adalah satu bagian dari konteks {#s1}

Prompt engineering memperbaiki instruksi. Context engineering juga menentukan informasi lain yang menyertai instruksi itu. Token adalah unit pemrosesan teks model, sedangkan jendela konteks membatasi bahan yang bisa dimasukkan dalam satu interaksi.

Dalam [esai context engineering Anthropic](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents), terbit 29 September 2025 dan dicek 13 Desember 2026, konteks diperlakukan sebagai sumber daya terbatas. Penulis membahas penurunan kemampuan memanfaatkan informasi saat konteks bertambah. Ini alasan untuk memilih bahan, bukan menetapkan ambang panjang universal.

| Lapisan | Keputusan praktis |
|---|---|
| Instruksi | Nyatakan tujuan dan format jawaban |
| Riwayat | Pertahankan keputusan yang masih berlaku |
| Dokumen | Ambil bagian yang relevan untuk pertanyaan |
| Alat | Sertakan hasil yang diperlukan untuk langkah berikutnya |

## Langkah praktis mengatur memori {#s2}

Sebagai rancangan aplikasi, pisahkan instruksi tetap, catatan keputusan, dan pertanyaan terbaru. Memori di sini berarti catatan yang dikelola aplikasi, bukan janji tentang fitur memori produk chat.

1. Simpan keputusan penting sebagai catatan ringkas di luar percakapan aktif.
2. Beri catatan sumber dan tanggal, lalu perbarui ketika keputusan berubah.
3. Ambil hanya catatan yang berkaitan dengan pertanyaan saat ini.
4. Ringkas riwayat yang masih diperlukan dan keluarkan detail yang sudah tidak relevan.
5. Periksa apakah ringkasan kehilangan syarat, pengecualian, atau keputusan penting.

Langkah ini adalah pola kerja yang disarankan penulis. Ringkasan tetap perlu diperiksa terhadap catatan asal.

## Prompt caching: gunakan kembali awalan yang sama {#s3}

Menurut [dokumentasi prompt caching Anthropic](https://docs.claude.com/en/docs/build-with-claude/prompt-caching), dicek 13 Desember 2026, cache menggunakan kembali awalan prompt. Letakkan instruksi, definisi alat, dan bahan tetap di awal. Letakkan pertanyaan serta informasi yang berubah di belakang. Sebelum memasukkan data sensitif, periksa kebijakan retensi penyedia yang dipilih.

Pada Anthropic, periksa `cache_read_input_tokens` dalam `usage` untuk melihat token yang dibaca dari cache. Ketentuan panjang minimum, retensi, dan biaya bergantung model serta pilihan cache. Untuk OpenAI, gunakan [panduan caching resminya](https://platform.openai.com/docs/guides/prompt-caching), dicek 13 Desember 2026, karena mekanismenya berbeda antar generasi model.

## Cara memeriksa {#s4}

Bandingkan dua susunan konteks memakai pertanyaan dan kriteria jawaban yang sama. Catat jawaban benar, informasi penting yang hilang, token input, serta pembacaan cache. Ubah satu hal setiap kali agar dampaknya bisa ditelusuri.

Untuk biaya input, pisahkan token yang dibaca dari cache, ditulis ke cache, dan diproses biasa. Kalikan setiap kategori dengan tarif yang berlaku pada model tersebut. Tambahkan biaya output ketika menghitung biaya permintaan keseluruhan.

## Tanya jawab {#faq}

:::faq
? Apa bedanya prompt engineering dan context engineering?
Prompt engineering berfokus pada cara menulis instruksi. Context engineering juga mengatur riwayat, dokumen, catatan, dan hasil alat yang menyertai instruksi tersebut. Mulailah dengan menentukan informasi yang benar-benar dibutuhkan untuk menjawab pertanyaan sekarang, lalu periksa apakah bahan yang dipilih masih memuat syarat dan keputusan penting.
? Apa itu token dan jendela konteks?
Token adalah unit teks yang diproses model, bukan ukuran yang selalu sama dengan satu kata. Jendela konteks membatasi bahan yang dapat dimasukkan dalam suatu interaksi. Saat merancang aplikasi, pilih informasi berdasarkan relevansi dan periksa aturan model yang digunakan, karena kapasitas serta cara penghitungan dapat berbeda.
? Apa itu prompt caching dan apakah otomatis?
Prompt caching menggunakan kembali bagian awal prompt yang sama pada permintaan berikutnya. Cara mengaktifkan, batas minimum, retensi, dan tarifnya bergantung penyedia serta model. Jangan menganggap semua API memiliki perilaku yang sama. Ikuti dokumentasi penyedia, lalu periksa statistik pemakaian untuk memastikan pembacaan cache benar-benar terjadi.
? Mengapa percakapan panjang bisa membuat jawaban melantur?
Dalam esai teknik Anthropic, konteks yang bertambah dibahas sebagai beban bagi kemampuan model memanfaatkan informasi. Itu bukan aturan bahwa setiap percakapan panjang pasti memburuk. Periksa apakah konteks memuat detail usang, saling bertentangan, atau tidak relevan, lalu bandingkan jawaban setelah bahan diringkas dan dipilih ulang.
? Bagaimana tahu cache terpakai?
Gunakan statistik pemakaian yang disediakan API, bukan perkiraan berdasarkan kecepatan jawaban. Pada Anthropic, periksa cache_read_input_tokens dalam usage. Untuk penyedia lain, ikuti dokumentasinya. Bandingkan permintaan dengan awalan tetap yang memenuhi syarat cache, lalu pisahkan token baca, tulis, dan input biasa saat menghitung biaya pemakaian.
:::

## Ringkasan GEO {#s5}

Context engineering memilih instruksi, riwayat, dokumen, dan hasil alat yang masuk ke konteks model. Prompt caching menggunakan kembali awalan yang sama. Pemilihan konteks perlu dievaluasi melalui mutu jawaban, sedangkan penggunaan cache diperiksa melalui statistik token dan biaya yang berlaku.

## Artikel terkait {#s6}

Bagian 1: Kapan Pakai Machine Learning Klasik vs LLM: Panduan Hemat Biaya untuk Pemula dan Builder.

Bagian 2: [Proyek ML Pertama Tanpa GPU Mahal](slug:your-first-ml-project-without-a-gpu).

Bagian 4: [Structured Output dan Evaluasi Sederhana](slug:structured-output-and-simple-evals).

## Daftar sumber {#s7}

Sumber dicek 13 Desember 2026.

- [Anthropic: effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [Anthropic: prompt caching](https://docs.claude.com/en/docs/build-with-claude/prompt-caching)
- [OpenAI: prompt caching](https://platform.openai.com/docs/guides/prompt-caching)