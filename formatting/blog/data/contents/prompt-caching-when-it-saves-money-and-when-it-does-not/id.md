---
title: Prompt Caching: Kapan Menghemat dan Kapan Tidak
lead: Pahami cara kerja prompt caching di OpenAI, Claude, dan Gemini: hitung titik impas biaya tulis 1.25x, diskon baca 90% hingga 95%, dan jebakan cache miss.
heroAlt: Ilustrasi porselen tiga blok bergembok di atas sebagai awalan tetap, dua blok di bawah sebagai pesan yang berubah, lencana diskon, dan jam pasir kaca.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke F1
nextText: Setelah paham caching, lanjut ke F1: Memilih Penyedia Inference API: Model, Biaya, Batas Pakai.
nextBtn: Baca F1
nextHref: slug:choosing-an-inference-api-provider-models-cost-limits
---

:::quick
## Ringkasan cepat

1. Prompt caching hanya mencocokkan awalan prompt yang identik persis. Taruh bagian tetap di atas, bagian yang berubah di bawah.
2. Menulis cache bisa lebih mahal dari input biasa (1.25x sampai 2.5x). Hemat baru terasa dari panggilan kedua yang masih dalam masa simpan cache.
3. Hitung titik impas sebelum mengaktifkan caching di beban kerja yang jarang berulang.
:::

Prompt caching sering disebut "hemat otomatis", padahal ia bisa menaikkan tagihan kalau dipakai di tempat yang salah. Panduan ini fokus pada hitung-hitungan impas dan susunan prompt. Pemangkasan konteks manual sudah dibahas di [F8](slug:save-tokens-trim-context-before-sending). Semua tarif dicek pada 17 Des 2026 dan cepat berubah, jadi cek halaman resmi sebelum memutuskan.

## Cara kerja prefix cache dan kenapa urutan prompt menentukan segalanya {#s1}

Penyedia menyimpan awalan prompt yang pernah diproses. Panggilan berikutnya yang awalannya sama persis, byte demi byte, bisa membaca dari cache dengan harga jauh lebih murah. Satu karakter berbeda di baris pertama membuat seluruh bagian sesudahnya dianggap baru.

Contoh jebakan klasik: baris pertama system prompt berisi `Current time: 09:05:12` atau ID pengguna. Setiap panggilan punya awalan unik, jadi tidak pernah ada hit.

Urutan yang aman:

1. Definisi tool (`tools`).
2. System prompt dan instruksi tetap.
3. Dokumen rujukan yang stabil.
4. Riwayat percakapan.
5. Data dinamis dan pertanyaan baru, paling akhir.

Di Claude, hierarkinya ketat: `tools`, lalu `system`, lalu `messages`. Mengubah definisi `tools` membatalkan seluruh cache sesudahnya.

![Diagram anatomi prompt Salah, timestamp di baris pertama memicu cache miss merah, dan Benar, urutan tools, system, dokumen, lalu data dinamis di akhir.](t9-2.webp)

## Perbandingan tarif tulis, baca, dan masa simpan (TTL) di OpenAI, Claude, dan Gemini {#s2}

Per 17 Des 2026, dokumentasi resmi menyebut hal berikut. Pengali dihitung terhadap tarif input dasar model.

| | OpenAI (GPT-5.6 ke atas) | Claude | Gemini 4 |
|---|---|---|---|
| Tulis cache | 1.25x (30 menit), 2.5x (12 jam) | 1.25x (5 menit), 2x (1 jam) | 1.25x mulai 12 Jan 2027, TTL minimal 5 menit |
| Baca cache | Diskon hingga 95% | 0.05x (Opus 5.5, Sonnet 5.5), 0.025x (Fable 5.2), 0.1x (Haiku 5.5 dan model lama) | Diskon 95% (prefix minimal 4.096 token) |
| Cara aktif | `prompt_cache_options` dan Prompt Cache Diagnostics | `cache_control: {"type": "ephemeral"}` di tingkat atas atau breakpoint eksplisit | Implisit bawaan, `cache_control` untuk mematikan tulis |

Contoh angka OpenAI dari halaman harga: untuk `gpt-6.2-sol`, input $2.00 per MTok dan baca cache $0.10 per MTok. Pada Gemini 3 dan 2.5, diskon baca disebut hingga 90%.

**Peringatan perubahan:** pengali tulis, batas minimal token, dan tanggal berlaku perubahan tarif Gemini 4 (12 Jan 2027) bisa berubah. Cek ulang sebelum mengandalkan angka ini.

![Tabel ringkas perbandingan OpenAI, Claude, dan Gemini untuk pengali tulis, diskon baca, dan masa simpan, dicek 17 Des 2026.](t9-3.webp)

## Kapan prompt caching justru lebih mahal (hitung titik impas) {#s3}

Ini perhitungan ilustratif, bukan tagihan nyata. Misalkan tulis 1.25x dan baca 0.1x (angka Haiku 5.5 dan model Claude lama; pada Opus 5.5 dan Sonnet 5.5 pengali baca 0.05x, jadi dua panggilan menjadi `1.25 + 0.05 = 1.30x`). Satu panggilan tanpa hit rugi 25%. Dua panggilan dalam jendela TTL: `1.25 + 0.10 = 1.35x`, dibanding `2.00x` tanpa cache, jadi hemat 32,5%.

Untuk TTL panjang (tulis 2.0x atau 2.5x), butuh sekitar 3 panggilan dalam masa simpan agar lebih murah dari input biasa.

**Tempat dan akun: laptop atau server, proyek Node.js milikmu.** Fungsi berikut membandingkan biaya relatif dengan dan tanpa cache.

```js
export function compareCachingCost(callsWithinTtl, writeMultiplier = 1.25, readMultiplier = 0.1) {
  if (callsWithinTtl <= 0) return { noCache: 0, withCache: 0, savingsPct: 0 };
  const noCache = callsWithinTtl * 1.0;
  const withCache = writeMultiplier + Math.max(0, callsWithinTtl - 1) * readMultiplier;
  const savingsPct = ((noCache - withCache) / noCache) * 100;
  return { noCache, withCache: Number(withCache.toFixed(2)), savingsPct: Number(savingsPct.toFixed(1)) };
}
```

Perkiraan: bot FAQ atau agen kode yang memanggil konteks statis sama 10 kali dalam 5 menit bisa menghemat sekitar 75% sampai 85% biaya input pada bagian statis, tergantung panjang bagian dinamis dan rasio output. Untuk pekerjaan sekali jalan tanpa pengulangan, matikan tulis cache bila penyedia menyediakan opsinya.

![Grafik titik impas biaya kumulatif: tanpa cache sebagai garis lurus, tulis 1.25x turun di panggilan kedua, dan tulis 2.5x turun di panggilan ketiga.](t9-4.webp)

## 4 jebakan umum yang membuat cache selalu meleset (cache miss) {#s4}

1. **Data dinamis di atas.** Timestamp, ID sesi, atau nama pengguna di baris pembuka. Pindahkan ke pesan pengguna paling akhir.
2. **Urutan tool berubah.** Daftar tool yang diacak atau disusun ulang tiap panggilan menghancurkan awalan.
3. **Jeda lebih lama dari TTL.** Panggilan yang datang setelah cache kedaluwarsa membayar tarif tulis lagi.
4. **Prefix terlalu pendek.** Ada batas minimal token agar bisa di-cache, misalnya 4.096 token untuk Gemini 4. Prompt pendek tidak pernah masuk cache.

Opini: selalu letakkan instruksi tetap, daftar tool, dan dokumen rujukan di bagian paling atas. Taruh waktu sekarang dan pertanyaan baru di paling bawah.

Cara memeriksa: kirim dua permintaan berturut-turut dengan awalan sama, lalu baca kolom penggunaan token di respons. Cari jumlah token yang dibaca dari cache dan token yang ditulis ke cache. Nama kolomnya berbeda tiap penyedia, jadi cocokkan dengan dokumentasi resminya. Kalau token terbaca dari cache tetap nol, awalanmu belum identik.

## Catatan yang mengubah keputusan {#s5}

- Mulai 12 Jan 2027, dokumentasi Google menyebut tulis cache Gemini 4 ditagih 1.25x. Untuk tugas sekali jalan tanpa pengulangan, matikan tulis cache lewat `cache_control` agar tetap membayar 1.0x.
- Pengali tulis dan TTL berbeda tiap penyedia dan tiap model. Jangan menyalin angka satu penyedia ke penyedia lain.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 17 Des 2026).

- [developers.openai.com: Prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching)
- [developers.openai.com: Pricing](https://developers.openai.com/api/docs/pricing)
- [platform.claude.com: Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [aistudio.google.com: Context caching](https://aistudio.google.com/docs/caching)

## Tanya jawab {#faq}

:::faq
? Kapan prompt caching justru membuat tagihan API lebih mahal?
Prompt caching membuat biaya lebih mahal saat setiap permintaan punya awalan unik atau jeda antarpanggilan lebih lama dari masa simpan cache. Kamu membayar tarif tulis 1.25x sampai 2.5x tanpa pernah menikmati diskon baca 90% hingga 95%. Pada pekerjaan satu kali jalan, matikan tulis cache bila penyedia menyediakan opsi opt-out.
? Mengapa menaruh jam saat ini di awal system prompt merusak prompt caching?
Mesin prompt caching bekerja dengan mencocokkan awalan token secara persis dari posisi pertama. Jika baris pembuka memuat timestamp detik, ID sesi acak, atau urutan tool yang berubah, seluruh token sesudahnya dianggap baru sehingga terjadi cache miss. Pindahkan semua data dinamis ke pesan pengguna di bagian paling akhir.
? Apa perubahan penting prompt caching Gemini 4 mulai Januari 2027?
Berdasarkan dokumentasi resmi Google Gemini per Desember 2026, mulai 12 Januari 2027 tulis cache pada model Gemini 4 dijadwalkan ditagih 1.25x tarif input dasar dengan masa simpan minimal 5 menit dan diskon baca 95%. Untuk permintaan tunggal tanpa pengulangan, pengembang bisa menonaktifkan tulis cache lewat parameter cache_control.
? Berapa kali panggilan yang dibutuhkan agar tulis cache 1.25x mulai menghemat?
Dengan pengali tulis 1.25x dan pengali baca 0.1x (Haiku 5.5 dan model lama; pada Opus 5.5 dan Sonnet 5.5 totalnya 1.30x), satu panggilan pertama memang 25% lebih mahal daripada tanpa cache. Namun begitu panggilan kedua memakai prefix yang sama dalam masa berlaku cache, total biaya dua panggilan menjadi 1.35x dibanding 2.00x tanpa cache, sehingga penghematan langsung terasa sejak hit pertama.
:::
