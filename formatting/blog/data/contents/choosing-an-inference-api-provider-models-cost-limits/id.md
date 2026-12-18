---
title: Memilih Penyedia Inference API: Model, Biaya, Batas Pakai
lead: Cara memilih penyedia inference API AI untuk builder: bandingkan model frontier dan open-weight, tarif token Desember 2026, serta batas RPM dan TPM tiap tier.
heroAlt: Ilustrasi porselen panel kontrol dengan tiga dial (chip, koin, speedometer), bola kaca berisi kubus, dan tiga kubus kecil yang terhubung kabel.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke F2
nextText: Setelah memilih penyedia utama, lanjut ke F2: Gateway Model (OpenRouter): Untung dan Ruginya.
nextBtn: Baca F2
nextHref: slug:model-gateways-openrouter-pros-and-cons
---

:::quick
## Ringkasan cepat

1. Jangan memilih penyedia dari harga input saja. Hitung harga output, token berpikir, konteks panjang, dan batas pakai tier awal.
2. Mulai dari kebutuhan tugas: klasifikasi cepat cocok untuk model kecil atau open-weight, penalaran berat butuh model flagship.
3. Pilih satu penyedia langsung sebagai utama, lalu siapkan satu model murah dari penyedia lain sebagai pembanding dan cadangan.
:::

Memilih penyedia pertama terasa membingungkan karena nama model, harga, dan batas pakai berbeda di setiap tempat. Panduan ini memberi cara membandingkan cepat, bukan daftar abadi. Semua angka dicek pada 17 Des 2026 dan sangat cepat berubah, jadi cek halaman resmi tepat sebelum kamu memutuskan. Strategi cloud melawan lokal dibahas di seri lain, dan gateway di [F2](slug:model-gateways-openrouter-pros-and-cons).

## Empat dimensi memilih penyedia selain harga per juta token {#s1}

1. **Harga output.** Tarif output sering sekitar 5 kali tarif input, misalnya $2 untuk input dan $10 untuk output per juta token.
2. **Token berpikir.** Token penalaran internal ikut ditagih sebagai output pada banyak model.
3. **Konteks panjang.** Permintaan yang melewati ambang tertentu bisa kena tarif lebih tinggi untuk seluruh prompt. Contoh: `gpt-6.3-astra` menerapkan tarif panjang di atas 272 ribu token konteks.
4. **Diskon.** Batch API menawarkan diskon 50% untuk tugas yang tidak perlu cepat, dan caching bisa memangkas biaya input (lihat [F9](slug:prompt-caching-when-it-saves-money-and-when-it-does-not)).

![Bagan perbandingan komponen tagihan nyata dalam satu permintaan: porsi token input, token output sekitar lima kali tarif, dan token reasoning.](t1-2.webp)

## Potret perbandingan penyedia utama (cek 17 Des 2026) {#s2}

Tarif per juta token (MTok), input lalu output, menurut halaman harga resmi masing-masing.

| Penyedia dan model | Input / Output per MTok | Catatan |
|---|---|---|
| OpenAI `gpt-6-luna` | $0.10 / $0.50 | Kelas kecil |
| OpenAI `gpt-6.1-terra` | $1 / $5 | |
| OpenAI `gpt-6.2-sol` | $2 / $10 | |
| OpenAI `gpt-6.3-astra` | $8 / $40 | Tarif panjang di atas 272 ribu token konteks |
| Claude `claude-haiku-5-5` | mulai $0.10 / $0.50 | Konteks 1 juta token |
| Claude `claude-sonnet-5-5` | $2 / $10 | Konteks 1 juta token |
| Claude `claude-opus-5-5` | $4 / $20 | Konteks 1 juta token |
| Claude `claude-fable-5-2` | $8 / $40 | Konteks 1 juta token |
| Gemini `gemini-4-carbon` | $4 / $20 | Hanya berbayar |
| Gemini `gemini-3.8-flash` dan `3.6-flash` | $0.75 / $3.75 sampai 31 Des 2026, lalu $1.50 / $7.50 mulai 1 Jan 2027 | Promo dijadwalkan berakhir (cek 17 Des 2026) |
| Groq (open-weight) | Lihat halaman harga Groq | Latensi rendah untuk model terbuka |
| Cloudflare Workers AI | 10.000 Neurons per hari gratis, lalu $0.011 per 1.000 Neurons | Paket berbayar (lihat halaman harga Cloudflare) |

Angka batas paket gratis Groq per 18 Des 2026 adalah 10 RPM dan 100 RPD per model (contoh model teks utama: 8.000 TPM dan 200.000 TPD), dihitung per organisasi. Cek halaman rate limits Groq sebelum memakainya.

Peringatan: nama model, harga, dan kuota berubah dalam hitungan minggu. Per cek 17 Des 2026, promo Gemini Flash dijadwalkan berakhir 31 Des 2026 dan beralih ke $1.50 / $7.50 mulai 1 Jan 2027, jadi cek ulang tabel ini di halaman resmi sebelum dipakai.

## Cara membaca batas pakai: RPM, TPM, RPD, dan syarat naik tier {#s3}

- **RPM:** permintaan per menit. Aplikasi dengan banyak pengguna dan pesan pendek biasanya mentok di sini.
- **TPM:** total token per menit. Perangkum dokumen panjang atau agen kode yang mengirim banyak berkas lebih cepat menabraknya.
- **RPD:** permintaan per hari. Paket gratis sering mentok di akhir hari.

Per Des 2026, tier berbayar OpenAI naik otomatis mengikuti total pembelian kredit prabayar: $5 membuka tier Build dengan batas bulanan $500, $100 membuka Launch, dan $500 membuka Grow. Batas RPM dan TPM per model tetap harus kamu lihat di dasbor akunmu.

![Infografik tiga jenis kemacetan batas pakai: RPM penuh karena banyak pengguna kecil, TPM penuh karena dokumen besar, dan RPD penuh di akhir hari.](t1-3.webp)

## Alur keputusan cepat 3 langkah untuk proyek pertamamu {#s4}

1. **Tentukan tugas.** Klasifikasi atau ekstraksi sederhana: model kecil, flash, atau open-weight. Penalaran berat atau kode besar: model flagship.
2. **Cek batas tier dan privasi data.** Pastikan RPM dan TPM tier awal cukup untuk jam sibuk, dan baca opsi retensi data.
3. **Hitung biaya bulanan** dengan rasio input dan output nyata.

**Tempat dan akun: catatan atau berkas JSON di proyekmu, tanpa kunci API.** Tuliskan beban kerjamu seperti ini lalu isi angka sendiri.

```json
{
  "evaluation_date": "2026-12-17",
  "workload": "daily_support_triage",
  "avg_input_tokens": 1200,
  "avg_output_tokens": 250,
  "requests_per_day": 500,
  "checks": ["output_token_rate", "thinking_token_billing", "rpm_and_tpm_at_starting_tier", "zero_data_retention_option"]
}
```

Perkiraan untuk beban di atas: 500 permintaan per hari dengan 1.200 input dan 250 output berarti sekitar 18 juta token input dan 3,75 juta token output per bulan. Kelas kecil $0.10 / $0.50 menghabiskan sekitar $3,68 per bulan, sedangkan kelas menengah $2 / $10 sekitar $73,50 per bulan, sebelum caching atau Batch API.

Opini: pilih satu penyedia langsung utama yang paling cocok dengan fitur intimu, lalu siapkan satu model kelas murah dari penyedia berbeda sebagai pembanding dan cadangan (lihat [F14](slug:avoid-api-lock-in-plan-a-backup-provider)).

![Pohon keputusan tiga langkah memilih penyedia inference pertama untuk pemula dan builder: tugas, batas tier dan privasi, lalu biaya bulanan.](t1-4.webp)

Cara memeriksa: sebelum membayar, jalankan 10 prompt nyatamu di model pilihan, catat token input dan output dari respons, lalu kalikan dengan tarif resmi.

## Catatan yang mengubah keputusan {#s5}

- Tarif promo `gemini-3.8-flash` dan `3.6-flash` ($0.75 / $3.75) tercatat berakhir 31 Des 2026 dan naik menjadi $1.50 / $7.50 mulai 1 Jan 2027. Pastikan kamu menghitung dengan tarif reguler terbaru di halaman resmi.
- Batas paket gratis bisa diperketat tanpa pemberitahuan panjang. Jangan membangun layanan berbayar di atas kuota gratis.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 17 Des 2026).

- [developers.openai.com: Pricing](https://developers.openai.com/api/docs/pricing)
- [developers.openai.com: Rate limits](https://developers.openai.com/api/docs/guides/rate-limits)
- [platform.claude.com: Pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- [aistudio.google.com: Pricing](https://aistudio.google.com/docs/pricing)
- [console.groq.com: Rate limits](https://console.groq.com/docs/rate-limits)
- [developers.cloudflare.com: Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)

## Tanya jawab {#faq}

:::faq
? Mengapa membandingkan penyedia API hanya dari harga input sering menyesatkan?
Pada hampir semua model frontier, tarif token output bernilai lima kali lipat dari tarif input, dan token penalaran internal ikut ditagih sebagai output. Selain itu, permintaan konteks sangat panjang bisa memicu penggandaan tarif di seluruh prompt. Selalu hitung simulasi biaya memakai rasio input dan output aktual dari aplikasimu.
? Apa arti RPM, TPM, dan RPD pada dokumentasi batas pakai API?
RPM berarti batas permintaan per menit, TPM berarti batas total token per menit, dan RPD berarti batas permintaan per hari. Aplikasi dengan prompt pendek tapi ramai pengguna sering mentok di RPM, sedangkan aplikasi perangkum dokumen panjang lebih cepat menabrak TPM meski jumlah permintaannya masih sedikit.
? Bagaimana cara menaikkan batas tier API di OpenAI saat baru mulai?
Per Desember 2026, tier berbayar OpenAI naik otomatis berdasarkan akumulasi pembelian kredit prabayar. Membeli total $5 menaikkan akun ke tier Build dengan batas bulanan $500, total $100 membuka tier Launch, dan total $500 membuka tier Grow. Pastikan kamu memeriksa batas RPM model spesifik di dasbor sebelum meluncurkan proyek.
? Kapan sebaiknya memilih penyedia open-weight seperti Groq dibanding penyedia frontier?
Penyedia akselerator open-weight seperti Groq sangat kuat untuk tugas cepat berlatensi rendah seperti klasifikasi, ekstraksi JSON sederhana, atau antarmuka suara waktu nyata dengan biaya efisien. Namun untuk penalaran rumit, penulisan kode besar, atau kepatuhan instruksi panjang, model frontier dari OpenAI, Claude, atau Gemini masih sering lebih konsisten.
:::
