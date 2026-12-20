---
title: Triase Otomatis Ratusan Ulasan Pelanggan dan Draf Balasan dengan Batch API
lead: Pilah ratusan ulasan pelanggan dan buat draf balasan lewat Batch API berdiskon 50%, dengan balasan yang tetap ditinjau manusia.
heroAlt: Robot kecil memilah tumpukan gelembung ulasan bergambar hati dan wajah cemberut ke tiga nampan koral bertingkat, yang tertinggi tertutup kubah kaca.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke K9
nextText: Berikutnya: mesin pencari catatan dengan SQLite FTS5.
nextBtn: Baca K9
nextHref: slug:usulan-k9
---

:::quick
## Ringkasan cepat

1. Batch API memberi diskon 50% dan hasil dalam jendela 24 jam, cocok untuk ulasan yang tidak mendesak.
2. Batch OpenAI dan Anthropic sama-sama tidak memenuhi syarat ZDR, jadi jangan dipakai bila data ulasan wajib ZDR.
3. Balasan tetap draf: manusia meninjau sebelum terkirim.
:::

Ratusan ulasan tidak perlu dijawab detik ini juga. Pekerjaan yang bisa menunggu paling hemat dijalankan lewat Batch API. Angka diskon dan batas di bawah dicek pada 20 Des 2026 dan bisa berubah, jadi cek halaman resmi sebelum memakainya.

## Mengapa Batch cocok untuk triase {#s1}

Batch API memproses banyak permintaan sekaligus dan selesai dalam jendela waktu tertentu, dengan harga lebih murah.

| Penyedia | Diskon | Jendela | Batas per batch |
|---|---|---|---|
| OpenAI | 50% | 24 jam (hanya 24h) | 50.000 permintaan dan berkas 200 MB |
| Anthropic | 50% | kedaluwarsa 24 jam, hasil tersedia 29 hari | 100.000 permintaan atau 256 MB |

Sumber: dokumentasi resmi kedua penyedia, dicek 20 Des 2026.

![Tumpukan gelembung ulasan masuk ke kotak koral berlabel Batch, dengan jam porselen berlabel 24h berpanah emas dan tag 50% off.](resep8-2.webp)

## Alur triase dan draf balasan {#s2}

1. Kumpulkan ulasan ke berkas, satu permintaan per ulasan.
2. Minta model memberi kategori (misalnya pujian, keluhan, pertanyaan), tingkat urgensi, dan draf balasan.
3. Kirim sebagai batch, lalu ambil hasilnya setelah selesai.
4. **Manusia meninjau draf** sebelum dikirim ke pelanggan.

Keluhan berurgensi tinggi sebaiknya tidak menunggu batch. Tangani manual atau lewat panggilan biasa.

![Tiga baki bertingkat berkubah kaca berlabel Praise, Question, dan Complaint, masing-masing berisi gelembung ulasan, dengan robot porselen kecil yang menatanya.](resep8-3.webp)

## Batch dan ZDR {#s3}

ZDR (zero data retention) berarti penyedia tidak menyimpan datamu. Menurut dokumentasi (dicek 20 Des 2026), OpenAI /v1/batches tidak memenuhi syarat ZDR (retensi 30 hari, berkas tersimpan sampai dihapus), dan Anthropic Batch tertulis "ZDR: Not eligible". Jadi Batch tidak cocok bila data ulasan wajib ZDR.

## Cara memeriksa triasemu {#s4}

1. Jalankan 20 ulasan yang kamu kenal dan bandingkan kategorinya.
2. Pastikan semua draf melewati tinjauan manusia.
3. Pastikan ulasan dengan data pribadi disamarkan sebelum masuk batch.
4. Cek biaya batch pertama terhadap halaman harga.

![Kartu Draft reply di dalam amplop, kaca pembesar di atas dokumen berlabel Human review, dan gerbang kaca bertanda centang di depan amplop berlabel Send.](resep8-4.webp)

## Catatan yang mengubah keputusan {#s5}

- Diskon dan batas Batch berubah. Cek halaman Batch kedua penyedia.
- Ulasan bisa memuat data pribadi pelanggan. Samarkan sebelum dikirim.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 20 Des 2026).

- [OpenAI: Batch guide](https://developers.openai.com/api/docs/guides/batch)
- [Anthropic: Batch processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing)
- [OpenAI: Your data (ZDR dan retensi endpoint)](https://developers.openai.com/api/docs/guides/your-data)

## Tanya jawab {#faq}

:::faq
? Berapa diskon Batch API?
Diskonnya 50% di OpenAI dan Anthropic menurut dokumentasi resmi (dicek 20 Des 2026), dengan imbalan hasil datang dalam jendela 24 jam. Cocok untuk pekerjaan yang tidak mendesak, seperti triase ulasan.
? Apakah Batch memenuhi syarat ZDR?
Tidak. OpenAI /v1/batches tertulis tidak memenuhi syarat ZDR, dan Anthropic Batch tertulis ZDR Not eligible. Bila data ulasanmu wajib ZDR, jangan pakai Batch dan pertimbangkan panggilan biasa.
? Bolehkah balasan dikirim otomatis ke pelanggan?
Sebaiknya tidak. Model bisa salah nada atau fakta. Perlakukan hasil sebagai draf yang ditinjau manusia, terutama untuk keluhan atau hal yang menyangkut uang dan kebijakan toko.
? Apa yang dilakukan bila ada keluhan mendesak?
Jangan menunggu batch. Tandai urgensi tinggi, lalu tangani manual atau lewat panggilan biasa. Batch cocok untuk sisa ulasan yang boleh menunggu hingga jendela 24 jam.
:::
