---
title: Kredit Gratis dan Promo AI: Cek Syarat Sebelum Daftar
lead: Sebelum mengambil kredit gratis cloud dan promo AI (GCP $300, AWS $200, Azure $200), cek 6 syarat penting ini: pengecualian Gemini API, masa hangus, dan kartu.
heroAlt: Ilustrasi porselen kupon besar bertulis "CHECK TERMS" dengan stempel, jam pasir kaca, serta kartu daftar syarat dengan baris tercoret dan sebuah koin.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Serial F selesai
nextText: Lanjut ke Serial G: Biaya dan Pilihan Model, untuk menghitung dan menekan biaya AI.
nextBtn: Lihat Serial G
nextHref: slug:series-costs-and-model-choices
---

:::quick
## Ringkasan cepat

1. Kredit promo punya masa berlaku pendek (30 hari, 90 hari, atau 6 bulan) dan daftar pengecualian. Di Google Cloud, kredit $300 tidak bisa dipakai untuk biaya Gemini API di AI Studio.
2. Cek enam hal sebelum daftar: layanan yang dikecualikan, masa berlaku, apakah kartu otomatis ditagih, masa tenggang data, syarat kartu, dan syarat data.
3. Daftar saat proyekmu siap dicoba dan pasang pengingat kalender sebelum kredit habis.
:::

Kredit gratis terasa seperti uang cuma-cuma, tetapi syaratnya bisa membuatmu rugi bila tidak dibaca. Panduan ini membahas kredit promo berjangka waktu, berbeda dengan paket gratis permanen di [F5](slug:free-api-tiers-what-you-can-and-cannot-do). Semua angka dicek pada 17 Des 2026 dan cepat berubah. Nilai kredit, daftar pengecualian, dan masa tenggang sering diperbarui penyedia, jadi baca halaman penawaran resmi sebelum mendaftar.

## Enam syarat kecil di promo kredit yang paling sering mengejutkan pemula {#s1}

1. **Layanan yang dikecualikan.** GPU, model AI tertentu, atau marketplace sering tidak ikut.
2. **Masa berlaku pendek.** 30 hari, 90 hari, 6 bulan, atau 1 tahun.
3. **Perilaku saat kredit habis.** Akun berhenti otomatis, atau kartu langsung ditagih.
4. **Masa tenggang data.** Berapa lama data masih bisa diselamatkan setelah layanan berhenti.
5. **Verifikasi kartu.** Otorisasi sementara, dan kartu prabayar yang bisa ditolak.
6. **Syarat berbagi data.** Beberapa diskon mensyaratkan izin memakai datamu untuk peningkatan produk.

![Kartu porselen krem bertuliskan Read 6 small terms first di dudukan kaca merah muda, di samping tumpukan enam kartu kecil dan segitiga peringatan emas.](t4-3.webp)

## Perbandingan program kredit resmi besar (cek 17 Des 2026) {#s2}

| Program | Nilai dan masa | Saat habis | Catatan |
|---|---|---|---|
| Google Cloud Free Trial | $300 selama 90 hari | Tidak menagih otomatis, layanan dihentikan, masa tenggang 30 hari sebelum data dihapus | Tidak berlaku untuk Gemini API di AI Studio, dan untuk Gemini platform bila kamu daftar pada atau sesudah 16 Nov 2026. GPU dan Windows Server juga dibatasi. |
| AWS Free Plan | Hingga $200 selama 6 bulan ($100 saat daftar, hingga $100 lagi dari tugas onboarding seperti EC2, RDS, Lambda, Bedrock, AWS Budget) | Akun ditutup otomatis setelah 6 bulan atau saat kredit habis, tanpa tagihan otomatis. Isi akun disimpan 90 hari dan bisa di-upgrade dalam 90 hari itu | Model Free Plan yang baru |
| Microsoft Azure Free Account | $200 selama 30 hari, plus layanan gratis 12 bulan dan always-free | Selama kredit $200 aktif, kartu tidak ditagih. Setelah 30 hari atau kredit habis, kamu harus pindah ke bayar sesuai pemakaian (Pay-As-You-Go) untuk melanjutkan | Butuh kartu kredit atau debit non-prabayar. Setelah upgrade, layanan di luar kuota gratis langsung ditagih. |
| Kredit prabayar OpenAI | Hangus setelah 1 tahun (180 hari untuk pembelian di Jepang setelah 13 Nov 2026) | Tidak dapat diuangkan kembali | Beli sesuai rencana pemakaian beberapa bulan |

Kredit API bawaan langganan Claude Max, Ultra, dan Team bersifat bulanan dan tidak terakumulasi ke bulan berikutnya.

![Empat kotak hadiah porselen berpita emas berlabel Provider A sampai Provider D, masing-masing berisi koin dalam jumlah berbeda dan berpasangan dengan jam pasir masa berlaku kredit.](t4-2.webp)

## Pengecualian penting yang jarang dibaca (termasuk Gemini API dan GPU) {#s3}

- **Gemini API di Google Cloud Free Trial.** Kredit uji coba $300 tidak bisa dipakai untuk biaya Gemini API di AI Studio. Untuk Gemini platform (dulu Vertex AI), kredit juga tidak berlaku bila kamu mendaftar pada atau sesudah 16 Nov 2026 (dicek 18 Des 2026). Untuk Gemini API berbayar, siapkan akun billing terpisah dengan batas biaya sejak hari pertama (lihat [F13](slug:set-api-spending-caps-and-usage-alerts)).
- **GPU dan Windows Server** dibatasi pada akun trial Google Cloud.
- **Diskon dengan imbalan data.** Program seperti Contributor Tier 50% di Google Gemini mensyaratkan izin penggunaan data untuk peningkatan produk. Baca klausul penggunaan data supaya informasi pelanggan atau rahasia kerja tidak masuk jalur pelatihan.

## Daftar cek 5 menit sebelum memasukkan kartu pembayaran {#s4}

1. Baca halaman penawaran resmi dan catat nilai kredit, masa berlaku, serta daftar pengecualian.
2. Pastikan apakah kartu ditagih otomatis saat kredit habis.
3. Catat masa tenggang data.
4. Pasang pengingat kalender 10 sampai 15 hari sebelum kredit habis, untuk mencadangkan data dan mematikan sumber daya.
5. Pasang batas biaya dan alarm di akun billing.

**Tempat dan akun: catatan pribadimu, tanpa kunci atau nomor kartu.** Simpan ringkasan seperti ini lalu isi nilainya sendiri.

```json
{
  "promo_check_date": "2026-12-17",
  "provider": "Google Cloud Free Trial",
  "credit_usd": 300,
  "expiry_days": 90,
  "auto_bill_after_expiry": false,
  "grace_period_days": 30,
  "excluded_services": ["Gemini API (AI Studio)", "GPUs", "Windows Server"],
  "calendar_reminder_day": 75
}
```

Opini: jangan mendaftar kredit 30 atau 90 hari sebelum proyekmu siap dicoba. Mendaftar terlalu cepat hanya membuat kredit hangus sebelum kode pertama jalan. Linimasa aman untuk kredit 90 hari: hari 1 daftar saat kode siap, hari 75 pengingat kalender dan backup, hari 88 hapus sumber daya atau putuskan upgrade.

![Linimasa kaca merah muda berlabel Sign up, Day 75, dan Day 88, dengan server kecil, lonceng, kotak backup, jam pasir, dan tong sampah.](t4-4.webp)

Cara memeriksa: buka dasbor billing penyedia setelah mendaftar dan cocokkan nilai kredit serta tanggal berakhir dengan catatanmu.

## Catatan yang mengubah keputusan {#s5}

- Kartu prabayar bisa ditolak pada verifikasi, misalnya di Azure. Siapkan kartu kredit atau debit biasa.
- Nilai kredit dan aturan masa tenggang sering diperbarui. Baca ulang halaman resmi pada hari kamu mendaftar.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 17 Des 2026).

- [docs.cloud.google.com: Free cloud features](https://docs.cloud.google.com/free/docs/free-cloud-features)
- [aistudio.google.com: Pricing](https://aistudio.google.com/docs/pricing)
- [aws.amazon.com: Free Tier](https://aws.amazon.com/free/)
- [azure.microsoft.com: Azure free account](https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account)
- [help.openai.com: Prepaid API billing](https://help.openai.com/en/articles/8264644-setting-up-and-managing-prepaid-api-billing)
- [platform.claude.com: Pricing](https://platform.claude.com/docs/en/about-claude/pricing)

## Tanya jawab {#faq}

:::faq
? Apakah kredit $300 Google Cloud Free Trial bisa dipakai untuk membayar Gemini API?
Tidak bisa untuk Gemini API di AI Studio. Berdasarkan dokumentasi resmi Google (dicek 18 Des 2026), kredit uji coba $300 tidak berlaku untuk biaya itu, dan untuk Gemini platform (dulu Vertex AI) juga tidak berlaku bila kamu mendaftar pada atau sesudah 16 Nov 2026. Jika kamu ingin memakai Gemini API berbayar, siapkan akun billing terpisah lengkap dengan batas biaya agar tagihan tetap terkendali sejak hari pertama.
? Apakah kartu saya otomatis ditagih saat kredit gratis AWS atau Azure habis?
Pada AWS Free Plan baru ($200 untuk 6 bulan) dan Azure Free Account ($200 untuk 30 hari), penyedia tidak langsung menagih kartumu saat kredit habis atau kedaluwarsa. Akun AWS ditutup otomatis (isinya disimpan 90 hari dan bisa di-upgrade dalam masa itu), sedangkan di Azure kamu harus pindah ke bayar sesuai pemakaian untuk melanjutkan. Namun sekali Pay-As-You-Go aktif, pemakaian di luar kuota gratis langsung ditagih.
? Apakah saldo prabayar API OpenAI yang tidak terpakai bisa disimpan selamanya?
Tidak. Menurut pusat bantuan resmi OpenAI per Desember 2026, kredit prabayar API yang sudah dibeli akan kedaluwarsa setelah satu tahun (atau 180 hari untuk pembelian di Jepang setelah 13 November 2026) dan umumnya tidak dapat dikembalikan. Belilah saldo secukupnya sesuai rencana pemakaian dua sampai tiga bulan saja.
? Apa jebakan terbesar saat menerima promo diskon tarif API AI hingga 50%?
Beberapa program diskon atau tier kontributor menawarkan potongan harga besar dengan imbalan izin memakai prompt dan hasilmu untuk meningkatkan produk serta melatih model. Sebelum mengaktifkan promo diskon semacam ini, selalu baca klausul penggunaan data agar kamu tidak tanpa sengaja mengirim informasi pelanggan atau rahasia kerja ke jalur pelatihan.
:::
