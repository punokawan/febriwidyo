---
title: Atur Batas Biaya dan Alarm Penggunaan API
lead: Panduan cepat memasang batas biaya keras dan alarm pemakaian API di OpenAI, Claude, Gemini, dan OpenRouter agar skrip AI tidak menguras saldo bulananmu.
heroAlt: Ilustrasi porselen jam ukur krem dengan jarum di garis batas, tombol stop besar bertuliskan CAP, tumpukan koin, dan lonceng alarm kaca.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke F11
nextText: Setelah batas biaya terpasang, lanjut ke F11: Trik Terminal: Cari File, Baca Log, Ulangi Perintah.
nextBtn: Baca F11
nextHref: slug:terminal-tricks-find-files-read-logs-repeat-commands
---

:::quick
## Ringkasan cepat

1. Alarm hanya mengirim pemberitahuan. Batas keras (hard cap) menolak permintaan baru setelah angkanya tercapai.
2. Pasang keduanya sebelum menjalankan skrip pertama: alarm di sekitar 50% sampai 80%, batas keras di 100% anggaranmu.
3. Matikan auto-reload saldo selama masih belajar, lalu pastikan kodemu berhenti saat menerima error 429 atau 402.
:::

Satu perulangan kode yang salah atau satu kunci API yang bocor bisa menghabiskan ratusan dolar dalam hitungan menit bila satu-satunya pengaman adalah kartu kredit. Daftar ini bisa kamu selesaikan dalam sekitar 10 menit. Semua menu dan angka di bawah dicek pada 17 Des 2026 dan cepat berubah, jadi buka halaman resmi di bagian sumber sebelum mengikuti langkahnya.

## Bedakan alarm dan batas keras {#s1}

| Jenis | Yang terjadi saat angka tercapai | Cocok untuk |
|---|---|---|
| Alarm (alert) | Email pemberitahuan. Permintaan tetap jalan dan tagihan tetap naik. | Memberi tahu kamu lebih awal |
| Batas keras (hard cap) | Permintaan baru ditolak. Biasanya lewat HTTP 429 (OpenAI, Claude) atau 402 (OpenRouter), atau layanan diblokir di Google Cloud. | Menghentikan kerugian |

Alarm tanpa batas keras hanya memberi tahu setelah uang keluar. Batas keras tanpa alarm membuat skripmu berhenti tanpa kabar. Pasang keduanya.

![Diagram perbandingan dua jalur: Alarm saja, grafik biaya terus naik melewati garis putus-putus, dan Hard Cap, grafik berhenti tegas di garis merah berlabel HTTP 429 atau 402.](t13-2.webp)

## Pasang batas di 4 penyedia utama {#s2}

Cek 17 Des 2026. Nama menu dan tier bisa berubah, jadi anggap daftar ini sebagai peta, bukan tangkapan layar.

### OpenAI

**Tempat dan akun: dasbor platform OpenAI, akun pemilik atau admin organisasi.** Buka Organization Settings, lalu Limits (pengaturan serupa tersedia per proyek dan per API key). Aktifkan `Alert when spend reaches` dan centang `Enforce a hard limit`. Pada saldo prabayar, matikan atau batasi auto-reload bulanan.

Penegakan batas keras OpenAI tidak seketika, sehingga pemakaian yang tercatat bisa sedikit melewati angka batas. Karena itu alarm di 50% sampai 80% tetap perlu. Tier OpenAI per 17 Des 2026 memiliki batas bulanan Free $100, Build $500, Launch $5.000, dan Grow $200.000. Saldo prabayar minimal $5 dan hangus setelah 1 tahun.

### Claude API

**Tempat dan akun: Claude Console, akun pemilik organisasi.** Buka `platform.claude.com/spending/spend-limits` lalu atur batas bulanan kustom yang lebih rendah dari batas tier. Batas bulanan tier saat ini Start $500, Build $1.000, dan Scale $200.000. Saat batasmu tercapai, akses dijeda sampai 00:00 UTC tanggal 1 bulan berikutnya, dan permintaan mendapat error 429 dengan kode `enforced_spend_limit_reached`.

### Google Cloud / Gemini API

Ada dua jenis anggaran dan keduanya mudah tertukar.

| Jenis anggaran | Perilaku |
|---|---|
| Alerts-Only Budget | Hanya mengirim alarm. Tidak menghentikan biaya. |
| Spend Cap Budget (tersedia umum sejak akhir Okt 2026, blog Google Cloud 31 Okt 2026) | Mengirim email di 50%, 80%, dan 100%, lalu memblokir permintaan baru. Berlaku untuk satu proyek dan satu layanan, misalnya Gemini API. |

**Tempat dan akun: Google Cloud Console, akun dengan akses Billing pada proyekmu.** Buat Spend Cap Budget untuk layanan Gemini API pada proyek yang kamu pakai. Layanan yang didukung per 17 Des 2026 adalah Gemini API, Gemini Enterprise Agent Platform, Cloud Run, dan Cloud Run functions. Anggaran Google Cloud biasa lintas layanan hanya mengirim alarm.

### OpenRouter

**Tempat dan akun: dasbor OpenRouter, akun pemilik.** Beri batas USD langsung pada tiap API key dengan `limit` dan `limit_reset` (`daily`, `weekly`, atau `monthly`). Saat batas kunci habis, OpenRouter mengembalikan HTTP 402 dengan `limit_source: "openrouter_key_limit"` tanpa menyentuh saldo utama untuk proyek lain.

![Infografik empat kartu penyedia, OpenAI, Claude, Gemini atau Google Cloud, dan OpenRouter, yang merangkum lokasi menu batas biaya dan jenis penghentiannya.](t13-3.webp)

## Susun tiga lapis pengaman {#s3}

Satu batas saja mudah bocor. Susun dari dalam ke luar:

1. **Lapis dalam: batas per API key.** Satu kunci untuk satu skrip, dengan plafon kecil.
2. **Lapis tengah: batas per proyek.** Pisahkan proyek eksperimen dan produksi.
3. **Lapis luar: batas organisasi dan auto-reload mati.** Ini jaring terakhir bila dua lapis lain terlewat.

Perkiraan: untuk skrip pribadi yang baru dicoba, batas awal $5 sampai $10 per bulan dan alarm di 50% umumnya cukup untuk belajar tanpa takut tagihan tak terduga. Opini: jangan menaruh kunci produksi dan kunci eksperimen pada batas yang sama.

![Diagram alur pertahanan berlapis tiga tingkat: batas kunci API di dalam, batas proyek di tengah, dan batas organisasi dengan auto-reload dimatikan di luar.](t13-4.webp)

## Cara memeriksa alarm dan error 429 atau 402 {#s4}

Uji batas dengan angka kecil, bukan dengan menunggu tagihan besar.

1. Buat kunci atau proyek khusus uji dengan batas sekitar $1.
2. Jalankan skrip pendek yang memanggil model berulang sampai batas tercapai.
3. Pastikan email alarm masuk dan permintaan berikutnya mendapat 429 atau 402, bukan jawaban normal.
4. Pastikan kodemu berhenti, bukan mengulang tanpa henti.

**Tempat dan akun: laptop atau server lokal, proyek Node.js milikmu.** Fungsi berikut menghentikan klien saat menerima 402 atau 429, lalu menampilkan kode penyebabnya. Salin ke modul pemanggil API-mu dan sesuaikan.

```js
export async function callWithBudgetGuard(url, options) {
  const res = await fetch(url, options);
  if (res.status === 402 || res.status === 429) {
    const body = await res.json().catch(() => ({}));
    const code = body?.error?.code || body?.error?.details?.error_code || body?.error?.metadata?.limit_source || "limit_reached";
    throw new Error(`Budget or rate cap hit (${res.status}): ${code}`);
  }
  return res.json();
}
```

Kode 429 juga dipakai untuk batas laju biasa, jadi baca pesan dan kode di badan responsnya sebelum menyimpulkan bahwa anggaran habis.

## Catatan yang mengubah keputusan {#s5}

- Batas keras OpenAI tidak seketika. Sisakan ruang di bawah angka yang benar-benar sanggup kamu bayar.
- Spend Cap Google Cloud hanya mencakup layanan tertentu dan satu layanan per anggaran. Layanan lain di proyek yang sama tetap hanya mendapat alarm bila memakai anggaran biasa.
- Nama tier, batas minimal top-up, dan daftar layanan Spend Cap dapat berubah. Cek ulang halaman resmi sebelum mengandalkan angka di sini.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 17 Des 2026).

- [developers.openai.com: spend-limits](https://developers.openai.com/api/docs/guides/spend-limits)
- [developers.openai.com: rate-limits](https://developers.openai.com/api/docs/guides/rate-limits)
- [help.openai.com: prepaid billing](https://help.openai.com/en/articles/8264644-setting-up-and-managing-prepaid-api-billing)
- [platform.claude.com: rate-limits](https://platform.claude.com/docs/en/api/rate-limits)
- [docs.cloud.google.com: budgets-spend-caps](https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps)
- [docs.cloud.google.com: budgets](https://docs.cloud.google.com/billing/docs/how-to/budgets)
- [openrouter.ai: limits](https://openrouter.ai/docs/api_reference/limits)

## Tanya jawab {#faq}

:::faq
? Apakah memasang anggaran di Google Cloud otomatis menghentikan tagihan Gemini API?
Anggaran biasa di Google Cloud hanya mengirim email pemberitahuan dan tidak menghentikan tagihan. Untuk menghentikan permintaan baru Gemini API, kamu harus memakai fitur Spend Cap Budget yang berlaku untuk satu proyek dan satu layanan per bulan. Fitur ini mengirim alarm pada 50%, 80%, dan 100% lalu memblokir panggilan baru saat target tercapai.
? Mengapa tagihan API OpenAI kadang sedikit melewati batas keras yang sudah diatur?
Dokumentasi OpenAI menjelaskan bahwa penegakan hard spend limit tidak berlangsung seketika karena pencatatan pemakaian memiliki jeda singkat. Permintaan yang sudah telanjur berjalan tetap diselesaikan dan ditagihkan sebelum sistem mulai mengembalikan error HTTP 429. Karena itu, pasang alarm di 50% sampai 80% batas agar kamu punya waktu mematikan skrip bermasalah.
? Bagaimana cara mencegah saldo OpenAI otomatis isi ulang saat terjadi bug perulangan?
Buka pengaturan billing prabayar OpenAI lalu matikan fitur auto-reload sepenuhnya saat masih tahap belajar atau uji coba. Jika aplikasi produksi memang butuh auto-reload agar tidak berhenti mendadak, isi batas maksimal pengisian ulang bulanan dan pasang hard spend limit di tingkat proyek serta kunci API secara terpisah agar kerusakan tetap terbatas.
? Apa keuntungan mengatur batas kredit per API key di OpenRouter?
Batas kredit per kunci di OpenRouter memungkinkan kamu memberi plafon harian, mingguan, atau bulanan yang berbeda untuk setiap bot atau skrip dalam satu akun. Jika satu kunci bocor atau terkena perulangan error, OpenRouter mengembalikan HTTP 402 dengan penanda openrouter_key_limit tanpa menghabiskan sisa saldo utama yang dipakai proyek lain.
:::
