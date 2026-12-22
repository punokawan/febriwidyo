---
title: Mesin Pencari Catatan Pribadi dan SOP Tim di Satu VPS dengan SQLite FTS5
lead: Bangun pencarian catatan pribadi dan SOP tim di satu VPS dengan SQLite FTS5, ditambah embedding lokal atau API hemat, tanpa biaya SaaS vektor.
heroAlt: Rak krem berisi map dan buku catatan bertulang koral, kaca pembesar emas di atas satu map terbuka yang bercahaya lembut, dan robot kecil memegang pembatas buku koral.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke K10
nextText: Berikutnya: server MCP hanya-baca untuk bertanya soal laporan penjualan.
nextBtn: Baca K10
nextHref: slug:usulan-k10
---

:::quick
## Ringkasan cepat

1. Mulai dari pencarian kata kunci SQLite FTS5. Sering kali itu sudah cukup dan tidak ada biaya token.
2. Tambahkan embedding hanya bila pencarian makna terasa perlu, lalu bandingkan tarif per 1 juta token.
3. Embedding OpenAI dan Google punya tarif berbeda, dan tingkat gratis Google memakai datamu untuk perbaikan produk.
:::

Catatan dan SOP yang menumpuk sulit dicari. Kamu tidak perlu layanan basis data vektor berbayar untuk mulai. Satu berkas SQLite di VPS sudah cukup. Tarif embedding di bawah dicek pada 20 Des 2026 dan cepat berubah, jadi cek halaman harga sebelum memilih.

## Pencarian kata kunci dengan FTS5 {#s1}

FTS5 adalah modul pencarian teks penuh di SQLite. Buat tabel virtual, isi dengan catatanmu, lalu cari dengan MATCH:

```sql
CREATE VIRTUAL TABLE notes USING fts5(title, body);
INSERT INTO notes (title, body) VALUES ('SOP refund', 'Langkah pengembalian dana ...');
SELECT title FROM notes WHERE notes MATCH 'refund' ORDER BY rank;
```

Hasilnya diurutkan menurut kecocokan (rank). Untuk banyak kasus, ini sudah menemukan catatan yang kamu cari tanpa biaya API.

![Rak porselen berisi map, kaca pembesar menyorot satu map yang bersinar, dan kotak pencarian melayang di atas rak, berlabel Keyword, FTS5, dan Top match.](resep9-2.webp)

## Menambah embedding untuk pencarian makna {#s2}

Embedding mengubah teks jadi angka agar pertanyaan bisa cocok dengan catatan yang artinya mirip walau katanya beda. Tarif per 1 juta token (dicek 20 Des 2026):

| Model | Tarif per 1 juta token |
|---|---|
| OpenAI text-embedding-3-small | USD 0,02 |
| OpenAI text-embedding-3-large | USD 0,13 |
| OpenAI text-embedding-ada-002 | USD 0,10 |
| Google gemini-embedding-2 (teks) | USD 0,20 standar, USD 0,10 Batch |
| Google gemini-embedding-001 | USD 0,15 standar, USD 0,075 Batch |

Di halaman harga OpenAI, tabel embedding hanya menampilkan tarif standar tanpa baris khusus Batch, meski dokumentasi Batch API OpenAI mencantumkan endpoint /v1/embeddings dengan diskon 50%; cek kalkulator dan halaman Batch OpenAI sebelum menganggarkan. Google punya tingkat gratis, tetapi datanya dipakai Google untuk perbaikan produk, jadi jangan pakai untuk catatan rahasia. Harga model embedding lokal di VPS tidak dicek di sini.

![Peta titik: kartu Text berubah menjadi titik Embedding, titik emas Question berdekatan dengan dua titik Nearest yang terhubung garis kaca tipis.](resep9-3.webp)

## Cara memeriksa pencarianmu {#s3}

1. Siapkan 10 pertanyaan yang kamu tahu catatannya, lalu cek apakah catatan itu muncul di hasil teratas.
2. Bandingkan pencarian kata kunci saja dengan yang ditambah embedding.
3. Hitung biaya embedding seluruh catatan dengan tarif di atas.
4. Pastikan catatan rahasia tidak dikirim ke tingkat gratis.

![Dua panel hasil berdampingan, Keyword only di kiri dan With embedding di kanan, masing-masing tiga baris, dengan baris teratas panel kanan menyala emas.](resep9-4.webp)

## Catatan yang mengubah keputusan {#s4}

- Tarif embedding berubah. Cek halaman harga OpenAI dan Google sebelum memilih.
- Bila catatanmu rahasia, pertimbangkan embedding lokal.

## Sumber dan atribusi {#s5}

Dokumentasi resmi (dicek 20 Des 2026).

- [OpenAI: text-embedding-3-small](https://developers.openai.com/api/docs/models/text-embedding-3-small)
- [OpenAI: API pricing](https://developers.openai.com/api/docs/pricing)
- [OpenAI: Batch guide](https://developers.openai.com/api/docs/guides/batch)
- [Google: Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing)
- [SQLite: FTS5](https://www.sqlite.org/fts5.html)

## Tanya jawab {#faq}

:::faq
? Apakah saya butuh database vektor berbayar?
Tidak untuk memulai. SQLite FTS5 sudah memberi pencarian kata kunci di satu berkas, tanpa biaya SaaS. Tambahkan embedding hanya bila pencarian makna terasa perlu, dan bandingkan tarifnya dulu.
? Embedding mana yang paling murah?
Menurut tarif yang dicek 20 Des 2026, OpenAI text-embedding-3-small USD 0,02 per 1 juta token, paling murah di daftar ini. Cek halaman harga lagi sebelum memilih, karena tarif bisa berubah.
? Aman memakai tingkat gratis Google untuk catatan?
Sebaiknya tidak untuk catatan rahasia. Tingkat gratis memakai datamu untuk perbaikan produk Google. Untuk data sensitif, pakai tingkat berbayar yang kebijakannya kamu periksa, atau embedding lokal.
? Apakah ada diskon Batch untuk embedding OpenAI?
Panduan Batch API OpenAI mencantumkan /v1/embeddings sebagai endpoint yang didukung dengan biaya 50% lebih murah, tetapi tabel harga OpenAI hanya menuliskan tarif standar untuk baris embedding. Cek halaman Batch dan harga terbaru sebelum menganggarkan. Untuk Google, tarif Batch tercantum terpisah di halaman harga.
:::
