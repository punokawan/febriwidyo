---
title: Pahami Harga Token AI dan Perkirakan Biayanya
lead: Panduan pemula membaca harga token API AI per juta token: beda tarif input dan output, token berpikir, diskon Batch 50%, dan rumus menghitung biaya bulanan.
heroAlt: Ilustrasi porselen dan kaca empat koin berlogo chip yang meluncur menuju sebuah kalkulator, dengan tumpukan koin di sampingnya.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke G2
nextText: Setelah bisa memperkirakan biaya, lanjut ke G2: Pantau Pemakaian AI dan Atur Batas Belanja.
nextBtn: Baca G2
nextHref: slug:track-ai-usage-and-set-spending-caps
---

:::quick
## Ringkasan cepat

1. Tagihan API AI dihitung per token, bukan per kata. Tarif output umumnya sekitar 5 kali tarif input, dan token berpikir ikut ditagih sebagai output.
2. Hitung token dulu lewat endpoint resmi yang gratis, lalu kalikan dengan tarif per juta token. Untuk pekerjaan yang tidak mendesak, Batch API memotong tarif 50%.
3. Jangan menebak biaya dari jumlah kata. Ukur 10 contoh input nyata, lalu beri bantalan 1,3 kali sebelum membuat anggaran.
:::

Banyak pemula kaget saat tagihan pertama jauh lebih besar dari hitungan di kepala. Penyebabnya hampir selalu sama: yang dibayar adalah token, dan jumlahnya lebih banyak daripada yang terlihat. Semua tarif di artikel ini dicek pada 17 Des 2026. Nama model dan harga cepat berubah, jadi cek halaman harga resmi di bagian sumber sebelum mengambil keputusan.

## Token bukan kata, dan bahasa Indonesia sering butuh lebih banyak {#s1}

Satu token adalah potongan teks yang dipakai model, bisa berupa sebagian kata, satu kata, atau tanda baca. Untuk bahasa Inggris, satu kata rata-rata sekitar 1,3 token. Teks bahasa Indonesia, kode, dan JSON penuh simbol sering terpecah menjadi lebih banyak potongan, sehingga jumlah token untuk isi yang sama lebih tinggi.

Tokenizer juga bisa berganti antar generasi model. Dokumentasi Claude (dicek 17 Des 2026) menyebut model mulai versi 4.7 memakai tokenizer baru yang menghasilkan sekitar 30% lebih banyak token untuk teks yang sama dibanding generasi sebelumnya. Artinya, angka token dari model lama tidak boleh dipakai begitu saja untuk model baru.

![Dua deret balok porselen: kalimat menjadi empat balok besar dan JSON menjadi sebelas balok kecil, berlabel SENTENCE, JSON, dan TOKENS.](biaya1-2.webp)

## Lima komponen tagihan di luar harga input dasar {#s2}

Tarif per juta token (cek 17 Des 2026, dalam USD, input dan output):

| Penyedia | Model | Input | Output |
|---|---|---|---|
| OpenAI | gpt-6-luna | $0,10 | $0,50 |
| OpenAI | gpt-6.2-sol | $2 | $10 |
| OpenAI | gpt-6.3-astra | $8 | $40 |
| Claude | claude-haiku-5-5 (sampai 100K) | $0,10 | $0,50 |
| Claude | claude-haiku-5-5 (di atas 100K) | $0,50 | $2,50 |
| Claude | claude-sonnet-5-5 | $2 | $10 |
| Claude | claude-opus-5-5 | $4 | $20 |
| Gemini | gemini-3.5-flash-lite | $0,30 | $2,50 |
| Gemini | gemini-3.8-flash (promo sampai 31 Des 2026) | $0,75 | $3,75 |
| Gemini | gemini-3.8-flash (mulai 1 Jan 2027) | $1,50 | $7,50 |
| Gemini | gemini-4-carbon | $4 | $20 |

Tarif promo Gemini 3.8 Flash berakhir 31 Des 2026, jadi tabel ini harus diperbarui sebelum artikel terbit. Lima hal berikut menentukan angka akhir di tagihan.

### 1. Rasio input dan output

Output hampir selalu sekitar 5 kali lebih mahal daripada input. Aplikasi yang menghasilkan jawaban panjang membayar jauh lebih banyak daripada aplikasi yang hanya mengklasifikasi.

### 2. Token berpikir

Model penalaran menghasilkan token berpikir internal. Token ini ditagih pada tarif output walau sebagian tidak ditampilkan ke pengguna.

### 3. Ambang konteks panjang

Beberapa model menaikkan tarif seluruh permintaan setelah konteks melewati ambang tertentu. Contoh dari halaman harga resmi: `gpt-6.3-astra` di atas 272K token input memakai tabel tarif konteks panjang OpenAI (lihat halaman harga resminya), dan `gemini-3.1-pro-preview` di atas 200K naik dari $2 dan $12 menjadi $4 dan $18.

### 4. Caching dan Batch API

OpenAI, Claude, dan Gemini sama-sama memberi diskon 50% untuk Batch API, yaitu pemrosesan asinkron dengan jendela penyelesaian 24 jam. Di Claude, diskon ini bisa menumpuk dengan prompt caching. Hitungan caching yang lebih dalam dibahas di [F9](slug:prompt-caching-when-it-saves-money-and-when-it-does-not).

### 5. Tool bawaan dan multimodal

Pencarian web ditagih terpisah dari token: $10 per 1.000 pencarian di Claude, $25 per 1.000 panggilan standar di OpenAI, dan di Gemini 5.000 pencarian gratis per bulan lalu $14 per 1.000. Hasil pencarian yang masuk ke konteks masih dihitung sebagai token input.

![Empat batang kaca amber berlabel INPUT, OUTPUT, THINKING, dan LONG CONTEXT; dua batang terakhir paling tinggi.](biaya1-3.webp)

## Hitung token gratis sebelum mengirim permintaan {#s3}

Ketiga penyedia utama punya endpoint resmi untuk menghitung token tanpa biaya token (cek 17 Des 2026).

| Penyedia | Cara menghitung | Catatan |
|---|---|---|
| OpenAI | `POST /v1/responses/input_tokens` | Menghitung pesan, skema tool, gambar, dan file |
| OpenAI (lokal) | Pustaka `tiktoken` | Gratis untuk teks polos GPT-4o dan GPT-5 (`o200k_base`). Belum mencakup pemetaan resmi GPT-6, gambar, dan skema tool |
| Claude | `POST /v1/messages/count_tokens` | Terpisah dari batas laju inferensi. Mendukung system prompt, tool, gambar, dan PDF |
| Gemini | `countTokens` atau `count_tokens` | Kuota hingga 3.000 RPM di Google Cloud. Tokenizer lokal tersedia di SDK |

**Tempat dan akun: dokumentasi API penyedia yang kamu pakai, dengan kunci API proyekmu.** Gunakan endpoint resmi penyedia untuk angka yang tepat, bukan `tiktoken`, bila modelmu bukan dari OpenAI atau berisi gambar dan skema tool.

## Rumus dan simulasi biaya bulanan {#s4}

Rumusnya sederhana: jumlah permintaan per bulan dikali rata-rata token, dibagi sejuta, dikali tarif per juta token, untuk input dan output secara terpisah. Fungsi berikut menghitungnya, termasuk pilihan diskon Batch.

**Tempat dan akun: laptop atau server lokal, proyek Node.js milikmu.** Salin ke modul perhitungan biaya dan isi tarif dari halaman harga resmi.

```js
export function estimateMonthlyApiCost({
  requestsPerDay,
  avgInputTokens,
  avgOutputTokens,
  inputRatePerMillion,
  outputRatePerMillion,
  batchDiscount = false,
  daysPerMonth = 30
}) {
  const totalIn = requestsPerDay * daysPerMonth * avgInputTokens;
  const totalOut = requestsPerDay * daysPerMonth * avgOutputTokens;
  const factor = batchDiscount ? 0.5 : 1.0;
  const inputCost = (totalIn / 1_000_000) * inputRatePerMillion * factor;
  const outputCost = (totalOut / 1_000_000) * outputRatePerMillion * factor;
  return {
    monthlyInputTokens: totalIn,
    monthlyOutputTokens: totalOut,
    totalUsd: Number((inputCost + outputCost).toFixed(2))
  };
}
```

Perkiraan untuk bot ringkasan dengan 200 permintaan per hari, rata-rata 1.500 token input dan 300 token output (9 juta token input dan 1,8 juta token output per bulan), memakai tarif cek 17 Des 2026:

| Kelas model | Tarif per juta token | Biaya per bulan |
|---|---|---|
| Mini | $0,10 dan $0,50 | sekitar $1,80 |
| Menengah | $2 dan $10 | sekitar $36 |
| Menengah, lewat Batch API | $2 dan $10, diskon 50% | sekitar $18 |
| Flagship | $8 dan $40 | sekitar $144 |

Angka di atas adalah perkiraan ilustratif, bukan tagihan nyata. Selisih antar kelas bisa 80 kali lipat untuk beban kerja yang sama, jadi pilih kelas model setelah menguji kualitasnya pada tugasmu.

### Cara memeriksa estimasimu

1. Ambil 10 contoh input nyata, lengkap dengan system prompt dan definisi tool.
2. Jalankan ke endpoint hitung token resmi, lalu catat rata-ratanya.
3. Masukkan rata-rata itu ke rumus, lalu kalikan hasilnya dengan 1,3 sebagai bantalan aman.
4. Setelah aplikasi berjalan, cocokkan dengan angka pemakaian di dasbor penyedia selama minggu pertama.

![Tiga papan kaca berlabel COUNT TOKENS (FREE), ESTIMATE MONTHLY COST, dan BATCH OR CACHE, dihubungkan panah emas.](biaya1-4.webp)

## Catatan yang mengubah keputusan {#s5}

- Tarif promo Gemini 3.8 Flash naik pada 1 Jan 2027. Hitung ulang biaya sebelum memilih model ini untuk anggaran jangka panjang.
- Memakai `tiktoken` untuk Claude atau Gemini memberi angka yang meleset karena tokenizernya berbeda. Gunakan endpoint hitung token milik penyedia yang kamu bayar.
- Nama model, tarif, dan ambang konteks panjang berubah cepat. Cek ulang halaman harga resmi tepat sebelum membuat anggaran.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 17 Des 2026).

- [developers.openai.com: pricing](https://developers.openai.com/api/docs/pricing)
- [developers.openai.com: input_tokens](https://developers.openai.com/api/reference/resources/responses/subresources/input_tokens)
- [developers.openai.com: batch](https://developers.openai.com/api/docs/guides/batch)
- [github.com: openai/tiktoken](https://github.com/openai/tiktoken)
- [platform.claude.com: token-counting](https://platform.claude.com/docs/en/build-with-claude/token-counting)
- [platform.claude.com: pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- [platform.claude.com: batch-processing](https://platform.claude.com/docs/en/build-with-claude/batch-processing)
- [aistudio.google.com: tokens](https://aistudio.google.com/docs/tokens)
- [aistudio.google.com: batch-api](https://aistudio.google.com/docs/batch-api)
- [aistudio.google.com: pricing](https://aistudio.google.com/docs/pricing)

## Tanya jawab {#faq}

:::faq
? Mengapa tagihan API AI saya jauh lebih besar dari hitungan harga token input?
Ada tiga penyebab umum. Pertama, token output hampir selalu sekitar lima kali lebih mahal daripada input. Kedua, model penalaran menagih token berpikir internal pada tarif output. Ketiga, riwayat percakapan, definisi tool, dan dokumen yang dikirim ulang di setiap giliran membuat total token membengkak jauh melebihi pesan yang terlihat.
? Apakah memanggil API penghitung token di OpenAI, Claude, dan Gemini dikenai biaya?
Tidak. Endpoint hitung token resmi, yaitu POST /v1/responses/input_tokens di OpenAI, POST /v1/messages/count_tokens di Claude, dan countTokens di Gemini, gratis dipakai tanpa mengurangi saldo token apa pun. Pakai sebelum mengirim permintaan besar supaya prompt yang bengkak atau lampiran besar ketahuan sebelum uangnya benar-benar keluar.
? Apakah pustaka tiktoken cukup akurat untuk menghitung biaya semua model AI?
Tidak untuk semua model. Tiktoken cepat untuk memperkirakan teks polos pada model OpenAI hingga keluarga GPT-5, tetapi tidak menghitung gambar, PDF, atau skema tool, dan bukan tokenizer milik Claude atau Gemini. Untuk angka paling tepat, pakai endpoint hitung token resmi masing-masing penyedia.
? Kapan sebaiknya memakai Batch API untuk memangkas biaya token hingga 50%?
Pakai Batch API untuk pekerjaan yang tidak butuh jawaban instan di depan pengguna, seperti meringkas ratusan ulasan, mengekstrak arsip faktur semalam, atau melabeli data dalam jumlah besar. OpenAI, Claude, dan Gemini memberi potongan 50% dengan jendela penyelesaian hingga 24 jam, tanpa menurunkan kualitas model yang dipakai.
:::
