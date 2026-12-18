---
title: Kuota Paket Gratis API: Apa yang Boleh dan Tidak
lead: Kenali batas paket gratis API AI (Gemini, Groq, OpenRouter, Cloudflare) per Desember 2026: kuota harian, larangan data sensitif, dan aturan wilayah EEA/UK.
heroAlt: Ilustrasi porselen tiket bertuliskan FREE TIER, kaca pembesar di atas tulisan kecil, alat ukur kuota harian, dan perisai gembok data.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke F6
nextText: Setelah tahu batas paket gratis, lanjut ke F6: VPS Kecil untuk Bot Telegram: Spesifikasi Minimum.
nextBtn: Baca F6
nextHref: slug:small-vps-for-telegram-bot-minimum-specs
---

:::quick
## Ringkasan cepat

1. Paket gratis sering berarti kamu membayar dengan data atau batas ketat. Di Gemini, prompt dan jawaban pada layanan gratis dapat dipakai Google untuk meningkatkan produk.
2. Pakai paket gratis untuk belajar dengan data palsu atau publik. Jangan kirim KTP, kontrak, data pelanggan, atau kode rahasia.
3. Begitu data pribadi atau pengguna luar terlibat, naik ke paket berbayar dengan batas biaya.
:::

Panduan ini membahas paket gratis berkelanjutan tanpa kartu kredit, bukan kredit promo sekali pakai (itu ada di [F4](slug:free-credits-and-ai-promos-read-the-terms-first)). Kuota gratis adalah bagian yang paling cepat menyusut: batas Groq bisa berubah sewaktu-waktu. Semua angka dicek pada 17 Des 2026 (angka Groq: 18 Des 2026) dan cepat berubah, jadi buka halaman resmi pada hari kamu memakainya.

## Aturan emas paket gratis: gratis uang sering berarti bayar dengan data atau batas ketat {#s1}

Ada dua harga yang tidak tertulis di tagihan: privasi data dan kestabilan kuota. Penyedia bisa mengubah keduanya tanpa pemberitahuan panjang. Karena itu paket gratis cocok untuk belajar dan prototipe, bukan untuk layanan yang diandalkan orang lain.

## Potret kuota 4 paket gratis populer (cek 17 Des 2026) {#s2}

| Paket | Batas utama | Hal yang perlu diwaspadai |
|---|---|---|
| Gemini API, Unpaid Services | Tanpa kartu kredit, model Flash, Flash-Lite, Gemma, dan embeddings. Kuota per proyek, reset tengah malam waktu Pasifik. | Prompt dan jawaban dapat dipakai untuk meningkatkan produk dan ML, termasuk tinjauan manusia. Dilarang untuk aplikasi yang ditujukan ke pengguna di EEA, Swiss, dan Inggris. |
| Groq Free Plan | Per 18 Des 2026: 10 RPM dan 100 RPD per model (contoh model teks utama: 8.000 TPM dan 200.000 TPD), per organisasi, bukan per API key. | Angka pasti akunmu tampil di Groq Console. |
| OpenRouter `:free` | 50 permintaan per hari, naik ke 1.000 setelah akun membeli minimal 10 kredit. | Banyak host gratis mengizinkan retensi atau pelatihan data. Cek kebijakan logging endpoint. |
| Cloudflare Workers AI Free | 10.000 Neurons per hari tanpa kartu kredit, reset pukul 00:00 UTC, berhenti otomatis tanpa tagihan kelebihan. | Beberapa model besar butuh metode pembayaran (paket Workers Paid atau kredit AI Gateway prabayar). Dari paket gratis, API mengembalikan HTTP 403 dengan kode 5035 (dokumentasi Cloudflare, dicek 18 Des 2026). |

![Tabel ringkas empat penyedia paket gratis, Gemini, Groq, OpenRouter gratis, dan Cloudflare Workers AI, dengan kolom batas harian dan kebijakan data, dicek 17 Des 2026.](t5-2.webp)

Pada Gemini, status berbayar berlaku saat proyek terhubung ke akun Cloud Billing aktif. Banyak API key dalam satu proyek tetap berbagi satu batas, jadi membuat kunci tambahan tidak melipatgandakan kuota.

## Apa yang boleh dan tidak boleh dikirim ke paket gratis {#s3}

- **Boleh:** belajar sintaks SDK, prototipe dengan data palsu atau publik, eksperimen pribadi tanpa data pribadi.
- **Tidak boleh:** KTP, kontrak kerja, data pelanggan, kode rahasia perusahaan, atau melayani produksi yang ramai karena kuota bisa berubah mendadak.

**Tempat dan akun: kode aplikasi milikmu, tanpa kunci di dalam kode.** Guard sederhana berikut menolak pengiriman pola data sensitif saat memakai paket gratis. Polanya hanya contoh dan tidak menggantikan kebiasaan memilah data.

```js
export function assertSafeForFreeTier(text, isFreeTier) {
  if (!isFreeTier) return;
  const sensitivePattern = /(\b\d{16}\b|BEGIN PRIVATE KEY|sk-[A-Za-z0-9_-]{20,})/i;
  if (sensitivePattern.test(text)) {
    throw new Error("Blocked: do not send secrets or ID numbers to a free API tier.");
  }
}
```

Cara memeriksa: panggil fungsi itu dengan teks palsu yang memuat `BEGIN PRIVATE KEY`, dan pastikan ia melempar error sebelum permintaan dikirim.

![Daftar visual dua kolom, Boleh di Paket Gratis dengan centang hijau dan Jangan di Paket Gratis dengan silang merah.](t5-3.webp)

## Kapan waktunya naik ke paket berbayar paling murah ($5) {#s4}

Perkiraan: untuk belajar pribadi sekitar 20 sampai 40 percobaan per hari, Gemini gratis atau Cloudflare 10.000 Neurons per hari sudah cukup selama datanya contoh publik.

Opini: begitu kamu mengolah data pribadi, dokumen kerja, atau melayani orang lain, naik ke paket berbayar dengan batas biaya (misalnya saldo $5 dengan hard cap, lihat [F13](slug:set-api-spending-caps-and-usage-alerts)) lebih aman daripada menanggung risiko kebocoran atau pemblokiran mendadak. Tanda bahayanya:

1. Aplikasi mulai memproses data pribadi atau bisnis.
2. Ada pengguna luar, terutama dari EEA, Swiss, atau Inggris pada Gemini.
3. Kamu butuh batas permintaan yang stabil.

![Alur tanda bahaya kapan harus naik dari paket gratis ke saldo prabayar $5 dengan hard cap.](t5-4.webp)

## Catatan yang mengubah keputusan {#s5}

- Kuota dan kebijakan data paket gratis bisa berubah sewaktu-waktu. Cek halaman resmi pada hari kamu memakainya.
- Jangan membuat banyak kunci atau akun untuk mengakali kuota. Selain tidak efektif, itu berisiko melanggar ketentuan layanan.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 17 Des 2026).

- [aistudio.google.com: Terms](https://aistudio.google.com/docs/terms)
- [aistudio.google.com: Pricing](https://aistudio.google.com/docs/pricing)
- [console.groq.com: Rate limits](https://console.groq.com/docs/rate-limits)
- [openrouter.ai: Limits](https://openrouter.ai/docs/api_reference/limits)
- [developers.cloudflare.com: Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)

## Tanya jawab {#faq}

:::faq
? Apakah Google menggunakan prompt saya di Gemini API gratis untuk melatih AI?
Ya. Dalam ketentuan resmi Gemini API, paket gratis masuk kategori Unpaid Services. Google menyatakan prompt dan jawaban yang dikirim dapat digunakan untuk meningkatkan produk dan teknologi machine learning, termasuk kemungkinan dibaca peninjau manusia. Jangan kirim data pribadi atau rahasia perusahaan sebelum menautkan akun billing berbayar.
? Apakah membuat banyak API key di satu akun bisa melipatgandakan kuota gratis?
Umumnya tidak bisa. Di Google Gemini, kuota paket gratis dihitung per proyek sehingga banyak kunci dalam proyek sama tetap berbagi satu batas. Di Groq, batas 10 RPM dan 100 RPD bahkan berlaku per organisasi lintas semua kunci dan proyek. Selain tidak efektif, mengakali kuota berisiko melanggar ketentuan layanan.
? Apa yang terjadi jika kuota 10.000 Neurons harian di Cloudflare Workers AI gratis habis?
Pada paket Workers Free, tidak ada penagihan otomatis maupun biaya kelebihan. Begitu jatah 10.000 Neurons harian habis terpakai, permintaan berikutnya langsung gagal sampai kuota direset kembali pada pukul 00:00 UTC hari berikutnya. Ini membuat Cloudflare Free aman dari tagihan kejutan saat belajar, meski tidak cocok untuk trafik ramai.
? Kapan batas paket gratis tidak lagi layak dipakai dan harus pindah ke berbayar?
Segera pindah ke paket berbayar dengan batas biaya ketat begitu aplikasi mulai memproses data pribadi atau bisnis, melayani pengguna eksternal (termasuk wilayah EEA atau Inggris pada Gemini), atau membutuhkan keandalan batas permintaan stabil. Dengan saldo $5 dan hard cap, risiko privasi dan error 429 jauh lebih terkendali.
:::
