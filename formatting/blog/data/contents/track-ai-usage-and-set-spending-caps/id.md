---
title: Pantau Pemakaian AI dan Atur Batas Belanja
lead: Bangun sistem pantau pemakaian AI dan batas belanja berlapis: pisahkan kunci per fitur, tarik laporan lewat Usage dan Cost API, lalu pasang rem biaya di aplikasi.
heroAlt: Ilustrasi porselen dan kaca grafik batang yang terus naik dengan panah menuju sebuah speedometer yang jarumnya mendekati batas.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke G3
nextText: Setelah belanja terpantau, lanjut ke G3: Pilih Cloud API atau Model Lokal.
nextBtn: Baca G3
nextHref: slug:choose-between-cloud-api-and-local-model
---

:::quick
## Ringkasan cepat

1. Beri setiap lingkungan dan fitur kunci API sendiri, supaya lonjakan biaya langsung ketahuan sumbernya.
2. Susun tiga lapis rem: pagu harian di kode aplikasi, batas per proyek dan per kunci di penyedia, lalu batas keras organisasi.
3. Tarik data biaya lewat API resmi, tetapi jangan jadikan dasbor penyedia satu-satunya rem, karena datanya selalu terlambat.
:::

[F13](slug:set-api-spending-caps-and-usage-alerts) mengajarkan cara memasang batas dasar di dasbor dalam sekitar 10 menit. Artikel ini melangkah lebih jauh: membangun sistem pemantauan dan pengendalian belanja yang tetap bekerja saat aplikasimu tumbuh. Semua nama endpoint, tanggal rilis, dan header di bawah dicek pada 17 Des 2026 dan cepat berubah, jadi buka halaman referensi resmi di bagian sumber sebelum menulis skrip produksi.

## Mengapa satu kunci untuk semua proyek membuat tagihan buta {#s1}

Bila semua fitur memakai satu kunci API, tagihan hanya berupa satu angka besar. Kamu tidak tahu apakah lonjakan datang dari bot FAQ, skrip ekstraksi PDF, atau percobaan di laptop. Pisahkan identitas sejak hari pertama:

- Beri proyek atau workspace dan kunci berbeda untuk `dev`, `staging`, dan `prod`.
- Pisahkan juga per fitur utama, misalnya `bot-faq` dan `extractor-pdf`.
- Beri kunci terpisah untuk pekerjaan batch, karena pola pemakaiannya berbeda.

Dengan begitu satu laporan biaya langsung menunjukkan fitur mana yang membengkak, dan satu kunci bermasalah bisa dicabut tanpa mematikan yang lain.

![Satu aliran amber terbelah menjadi tiga jalur emas menuju tiga laporan kaca berlabel DEV KEY, PROD FAQ KEY, dan BATCH KEY.](biaya2-2.webp)

## Susun batas belanja tiga lapis {#s2}

Satu rem saja mudah gagal. Susun tiga rem yang saling menjaga, dari yang paling cepat ke yang paling lambat:

| Lapis | Di mana | Fungsi |
|---|---|---|
| 1. Rem aplikasi | Kode aplikasimu | Menolak permintaan seketika bila pagu harian terlewati |
| 2. Batas proyek dan kunci | Konsol penyedia | Batas keras bulanan per proyek dan per kunci API |
| 3. Batas organisasi | Konsol penyedia | Batas keras seluruh akun, dengan auto-reload kartu dimatikan atau dibatasi |

Opini: jadikan rem di kode aplikasi sebagai pertahanan pertama, karena tidak menunggu jeda pencatatan dasbor penyedia. Batas keras di penyedia adalah jaring pengaman kedua.

![Tiga kubah kaca amber bersarang dengan koin di tengah, berlabel Layer 1: App circuit breaker, Layer 2: Project/key limit, dan Layer 3: Org hard cap.](biaya2-3.webp)

## Tarik data pemakaian lewat API resmi {#s3}

Cek 17 Des 2026. Ketiga penyedia punya jalur terprogram untuk membaca biaya, tetapi syarat dan jedanya berbeda.

### OpenAI

**Tempat dan akun: platform OpenAI, pemilik atau admin organisasi yang membuat Admin API key.** Endpoint `GET /v1/organization/costs` dan `GET /v1/organization/usage/*` memerlukan Admin API key (berawalan `sk-admin-`) dengan cakupan izin `api.usage.read`. Kunci proyek biasa tidak bisa dipakai di sini. Sejak 4 Ags 2026, laporan bisa dikelompokkan langsung per kunci lewat `group_by=api_key` atau `api_key_id`, selain `project_id` dan `line_item`. Simpan kunci admin terpisah, hanya untuk skrip pelaporan.

### Anthropic (Claude)

**Tempat dan akun: Claude Console, akun pemilik atau admin organisasi.** Pada 29 Okt 2026, Anthropic meluncurkan Usage and Cost Analytics API versi beta di `/v1/organizations/analytics/usage` dan `/v1/organizations/analytics/cost`. Beta ini memakai header `anthropic-beta: analytics-usage-cost-2026-08-24` dan mendukung `group_by[]=api_key_id` serta `actor`. Nilai biaya dikembalikan sebagai string desimal dalam sen USD, jadi `"123.45"` berarti $1,23. Data beta ini disegarkan dalam hitungan jam. Untuk alarm yang lebih dekat ke waktu nyata, endpoint lama `/v1/organizations/usage_report/messages` dengan bucket `1m` atau `1h` masih tersedia.

### Google Cloud dan Gemini

**Tempat dan akun: Google Cloud Console, akun dengan akses Billing pada proyekmu.** Aktifkan Cloud Billing Export ke BigQuery untuk audit rinci dan riwayat. Padukan dengan Spend Cap Budgets (GA sejak 30 Okt 2026) bila kamu ingin permintaan baru ke Gemini API dan Cloud Run diblokir per proyek saat batas tercapai.

## Pasang pencatat biaya dan rem otomatis di aplikasi {#s4}

Setiap respons API membawa objek `usage` berisi jumlah token. Catat objek itu ke SQLite atau memori beserta nama fitur, lalu tolak panggilan baru bila pengeluaran hari ini ditambah perkiraan biaya panggilan berikutnya melewati pagu harian.

**Tempat dan akun: laptop atau server lokal, proyek Node.js milikmu.** Fungsi ini dipanggil tepat sebelum setiap permintaan ke API. Isi `spentTodayUsd` dari tabel pencatat lokalmu.

```js
// Rem biaya (circuit breaker) sederhana di aplikasi sebelum panggilan API
export function checkDailyCap(spentTodayUsd, dailyCapUsd, estimatedCallUsd) {
  if (spentTodayUsd + estimatedCallUsd > dailyCapUsd) {
    throw new Error(`App daily cap exceeded: $${spentTodayUsd.toFixed(4)} / $${dailyCapUsd}`);
  }
  return true;
}
```

Perkiraan: pencatat per permintaan (`prompt_tokens`, `completion_tokens`, `feature_name`) ditambah rekap harian dari Costs API biasanya cukup dalam kurang dari 100 baris kode dan menangkap anomali dalam hitungan menit.

### Cara memeriksa rem dan laporanmu

1. Setel pagu harian sangat kecil, misalnya $0,05, di lingkungan `dev`.
2. Jalankan skrip yang memanggil model berulang sampai fungsi melempar error.
3. Pastikan panggilan berhenti dan tidak mengulang tanpa henti.
4. Besoknya, cocokkan total di pencatat lokal dengan laporan Costs API untuk kunci yang sama. Selisih kecil wajar karena dasbor penyedia terlambat.

![Empat kubus kaca amber dalam lingkaran dengan panah emas, berlabel API response usage, Local log, Daily cap check, dan Provider costs API.](biaya2-4.webp)

## Catatan yang mengubah keputusan {#s5}

- Dasbor penyedia punya jeda agregasi, jadi jangan jadikan satu-satunya rem. Pencatat lokal dan pagu harian di kode adalah rem pertama.
- Header beta Anthropic, nilai `anthropic-version`, dan daftar kolom `group_by` di API admin bisa berubah. Cek halaman referensi sebelum skrip masuk produksi.
- Kunci admin OpenAI memberi akses baca ke data seluruh organisasi. Jangan taruh di server aplikasi atau kode klien.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 17 Des 2026).

- [developers.openai.com: organization usage dan costs](https://developers.openai.com/api/reference/resources/admin/subresources/organization/subresources/usage)
- [developers.openai.com: spend-limits](https://developers.openai.com/api/docs/guides/spend-limits)
- [platform.claude.com: usage-cost-api](https://platform.claude.com/docs/en/manage-claude/usage-cost-api)
- [platform.claude.com: analytics-api](https://platform.claude.com/docs/en/manage-claude/usage-cost-analytics-api)
- [docs.cloud.google.com: export-data-bigquery](https://docs.cloud.google.com/billing/docs/how-to/export-data-bigquery)
- [docs.cloud.google.com: budgets-spend-caps](https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps)

## Tanya jawab {#faq}

:::faq
? Mengapa saya tetap perlu mencatat token di kode sendiri jika penyedia sudah punya dasbor billing?
Dasbor billing biasanya terlambat beberapa menit hingga jam, dan tidak selalu tahu fitur atau pengguna mana di aplikasimu yang memicu panggilan. Dengan mencatat objek usage dari setiap respons ke log lokal, kamu melihat biaya per fitur seketika dan bisa menyalakan rem darurat otomatis sebelum biaya membengkak.
? Apa beda Analytics API baru dan endpoint lama pada Anthropic?
Pada Oktober 2026, Anthropic meluncurkan Usage and Cost Analytics API versi beta yang mendukung pengelompokan biaya per API key dan per pengguna. Datanya disegarkan dalam hitungan jam, sehingga untuk alarm mendekati waktu nyata kamu masih bisa memakai endpoint lama usage_report/messages yang berbucket satu menit.
? Apakah API key proyek biasa bisa membaca OpenAI Costs API?
Tidak bisa. Dokumentasi OpenAI mensyaratkan Admin API key dengan cakupan izin api.usage.read untuk mengakses /v1/organization/costs dan /v1/organization/usage. Kunci proyek biasa ditolak dengan pesan bahwa izin tidak cukup untuk endpoint itu. Simpan kunci admin terpisah, hanya untuk skrip pelaporan, dan jangan taruh di server aplikasi.
? Bagaimana urutan batas belanja berlapis yang paling aman untuk proyek kecil sampai tim?
Pasang tiga lapis yang saling menjaga. Pertama, rem harian di kode aplikasi yang menolak permintaan berlebih seketika. Kedua, batas keras bulanan per proyek dan per API key di penyedia. Ketiga, batas keras organisasi serta auto-reload kartu pembayaran yang dimatikan atau dibatasi supaya tidak mengisi saldo diam-diam.
:::
