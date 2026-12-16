---
title: Hemat Token: Rapikan Konteks Sebelum Kirim Prompt
lead: Cara hemat token AI sebelum kirim prompt: mulai thread baru, pangkas riwayat dan log, batasi output, dan hitung token gratis lewat API Claude atau Gemini.
heroAlt: Ilustrasi memangkas riwayat chat dan log panjang menjadi konteks ringkas sebelum dikirim ke model AI.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke F13
nextText: Setelah selesai, lanjut ke F13: Atur Batas Biaya dan Alarm Penggunaan API.
nextBtn: Kembali ke langkah pertama
nextHref: #s1
---

:::quick
## Ringkasan cepat

1. Pisahkan topik baru dari riwayat lama yang tidak relevan.
2. Kirim potongan berkas atau log yang diperlukan, bukan semua bahan mentah.
3. Hitung input sebelum generasi, lalu tentukan batas dan format jawaban.
:::

Token adalah potongan data yang diproses model. Dalam percakapan yang membawa riwayat, pesan dan jawaban sebelumnya menjadi bagian input berikutnya. [Dokumentasi Anthropic](https://platform.claude.com/docs/en/build-with-claude/context-windows) (dicek 10 Des 2026), menjelaskan akumulasi ini. Jangan menganggap semua aplikasi chat mengirim riwayat dengan cara identik.

## 4 langkah merapikan konteks sebelum kirim prompt {#s1}

### 1. Pisahkan topik atau ringkas riwayat

Saat berpindah pekerjaan, buka percakapan baru. Jika masih ada keputusan penting, bawa ringkasannya, bukan semua percakapan. Compaction berarti memadatkan riwayat agar konteks yang diperlukan tetap tersedia.

**Tempat dan akun: aplikasi chat AI, akun pribadi dalam percakapan lama.** Prompt ini menyaring keputusan yang perlu dibawa; baca dan koreksi ringkasannya sebelum membuka percakapan baru.

```
Ringkas keputusan final, batasan teknis, dan daftar langkah yang belum selesai dari percakapan ini menjadi maksimal 8 poin singkat (di bawah 200 kata). Abaikan ide yang sudah dibatalkan dan keluaran percobaan lama, agar ringkasan ini bisa saya pakai sebagai konteks awal di thread baru.
```

### 2. Pangkas berkas dan log mentah

**Tempat dan akun: laptop lokal, akun pengembangmu di folder proyek Git.** Perintah berikut menunjukkan ukuran perubahan, contoh potongan diff, dan 60 baris akhir log agar kamu bisa memilih bahan relevan.

```
git diff --stat
git diff -- src/app.js | head -n 120
tail -n 60 logs/error.log
```

Ganti src/app.js dan logs/error.log dengan berkas proyekmu. Angka 120 dan 60 adalah batas contoh, bukan aturan universal. Jangan memotong pesan penyebab galat atau konteks yang dibutuhkan untuk mereproduksinya. Hapus token akses dan data pelanggan sebelum mengirim.

### 3. Hitung token input lewat endpoint resmi

Menurut [Anthropic Token counting](https://platform.claude.com/docs/en/build-with-claude/token-counting) (dicek 10 Des 2026), endpoint penghitung token gratis dan memiliki batas permintaan terpisah. Penghitungan tetap mengirim bahan ke penyedia, jadi jangan gunakan rahasia sebagai bahan contoh.

**Tempat dan akun: terminal laptop lokal, akun pengembang Claude API dengan ANTHROPIC_API_KEY tersedia di lingkungan.** Contoh ini menghitung payload teks sebelum menjalankan generasi berbayar. Ganti teks contoh dengan bahan yang telah disaring.

```
curl https://api.anthropic.com/v1/messages/count_tokens \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "content-type: application/json" \
  -H "anthropic-version: 2026-10-21" \
  -d '{"model":"claude-opus-5-5","system":"Summarize the error in at most 3 points.","messages":[{"role":"user","content":"Replace this with the relevant error log excerpt."}]}'
```

**Tempat dan akun: terminal laptop lokal, akun pengembang Gemini API dengan GEMINI_API_KEY tersedia di lingkungan.** Contoh ini memanggil penghitung Gemini untuk membandingkan ukuran teks sebelum dan sesudah dirapikan.

```
curl -X POST "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:countTokens" \
  -H "x-goog-api-key: $GEMINI_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Api-Revision: 2026-05-20" \
  -d '{"contents":[{"parts":[{"text":"Replace this with the text or log excerpt to count."}]}]}'
```

Nama model dan versi API merujuk dokumentasi resmi (dicek 10 Des 2026). Cek [Claude](https://platform.claude.com/docs/en/build-with-claude/token-counting) dan [Gemini](https://ai.google.dev/gemini-api/docs/tokens) sebelum menyalin, terutama bila akun menolak model atau header. Payload contoh berbahasa Inggris; bahasa inputmu boleh berbeda.

### 4. Batasi panjang dan format jawaban

Minta bentuk yang jelas, misalnya maksimal 3 poin: penyebab, perubahan, dan cara memeriksa. Pada permintaan generasi, atur batas output sesuai API dan model: max_tokens pada Claude atau max_output_tokens pada API yang memakai nama itu. Jangan menyalin nama parameter antarpenyedia tanpa memeriksa formatnya.

Batas terlalu kecil dapat memotong jawaban sebelum selesai. Sisakan ruang untuk hasil yang diperlukan, bukan sekadar memilih angka terkecil.

![Grafik perbandingan penumpukan token input pada satu thread panjang versus meringkas konteks ke thread baru.](t8-2.webp)

## Cara memeriksa hasil penghematan {#s2}

| Langkah | Yang dibandingkan |
|---|---|
| Siapkan pembanding | Tugas, model, dan kriteria jawaban sama |
| Hitung input | input_tokens Claude atau totalTokens hasil countTokens Gemini sebelum dan sesudah |
| Periksa generasi | usage Claude/OpenAI atau usageMetadata Gemini pada respons sebenarnya |
| Periksa kualitas | Jawaban tetap memiliki bukti dan konteks yang diperlukan |
| Catat biaya | Pemakaian token dan tarif yang berlaku, bukan panjang teks saja |

Hitungan sebelum generasi membantu memperkirakan input. Metadata respons sebenarnya menjadi dasar pemeriksaan pemakaian; nama bidang bisa berbeda menurut versi API.

![Diagram alur tiga tahap hemat token API: pangkas berkas, hitung token gratis, lalu kirim dengan batas output.](t8-3.webp)

## Catatan yang mengubah keputusan {#s3}

[OpenAI Conversation state](https://developers.openai.com/api/docs/guides/conversation-state) (dicek 10 Des 2026), menjelaskan bahwa previous_response_id tetap menagih token input sebelumnya dalam rantai. Menyimpan ID percakapan tidak otomatis membuat riwayat gratis. Dokumentasi itu juga membahas pemadatan konteks.

[Gemini Long context](https://ai.google.dev/gemini-api/docs/long-context) (dicek 10 Des 2026) mencatat konteks Gemini 4 sebesar 1,048,576 token yang digunakan bersama input, thinking, dan output. Jangan memakai seluruh ruang untuk input tanpa menyediakan ruang jawaban; periksa batas model yang benar-benar dipakai.

## Sumber dan atribusi {#s4}

Dokumentasi resmi (dicek 10 Des 2026).

- [platform.claude.com: context-windows](https://platform.claude.com/docs/en/build-with-claude/context-windows)
- [platform.claude.com: token-counting](https://platform.claude.com/docs/en/build-with-claude/token-counting)
- [platform.claude.com: overview](https://platform.claude.com/docs/en/api/overview)
- [ai.google.dev: tokens](https://ai.google.dev/gemini-api/docs/tokens)
- [ai.google.dev: long-context](https://ai.google.dev/gemini-api/docs/long-context)
- [developers.openai.com: conversation-state](https://developers.openai.com/api/docs/guides/conversation-state)

## Tanya jawab {#faq}

:::faq
? Mengapa memakai satu thread panjang terus-menerus membuat konsumsi token cepat membengkak?
Menurut dokumentasi Context Windows Anthropic, setiap pesan pengguna dan balasan model pada giliran sebelumnya ikut dikirim ulang sebagai bagian dari input pada giliran berikutnya. Semakin panjang percakapan, semakin besar beban token input yang dibayar berulang kali. Membuka thread baru saat berganti topik langsung memutus akumulasi riwayat lama.
? Apakah memakai `previous_response_id` di OpenAI Responses API menghemat biaya token riwayat lama?
Tidak otomatis menghemat biaya input. Dokumentasi resmi Conversation State OpenAI per 10 Des 2026 menegaskan bahwa seluruh token input dari respons sebelumnya di dalam rantai tetap ditagih sebagai token input pada API. Fitur itu menyederhanakan pengelolaan state, sehingga kamu tetap perlu meringkas atau memakai compaction untuk memangkas beban konteks.
? Apakah ada cara menghitung jumlah token secara gratis sebelum mengirim prompt ke API?
Ya. Anthropic menyediakan endpoint `POST /v1/messages/count_tokens` yang gratis digunakan dan memiliki batas rate limit terpisah dari pembuatan pesan. Google Gemini juga menyediakan endpoint `countTokens` per model untuk mengecek jumlah token input sebelum permintaan utama dikirim, sehingga kamu bisa menyaring berkas yang terlalu besar terlebih dahulu.
? Kapan cukup merapikan konteks dan kapan perlu menambah prompt caching?
Merapikan konteks selalu berguna sejak permintaan pertama karena kamu langsung membuang riwayat basi, log berulang, dan berkas tidak relevan. Prompt caching baru optimal ketika aplikasi kamu mengirim prefiks statis yang panjang dan identik secara berulang kali dalam jeda waktu singkat, seperti instruksi sistem besar atau dokumen referensi tetap.
:::