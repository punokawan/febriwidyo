---
title: Gateway Model (OpenRouter): Untung dan Ruginya
lead: Ulasan jujur untung rugi memakai OpenRouter sebagai gateway AI: satu API ratusan model, biaya top-up 5,5%, aturan BYOK, fallback otomatis, dan batas ZDR.
heroAlt: Ilustrasi porselen gerbang lengkung dengan inti bercahaya, satu pipa kaca tebal masuk, lima pipa tipis keluar ke lima kubus, dan perisai berlubang kunci.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke F3
nextText: Setelah urusan API beres, lanjut ke F3: Rekomendasi VPS untuk Builder AI.
nextBtn: Baca F3
nextHref: slug:vps-picks-for-ai-builders
---

:::quick
## Ringkasan cepat

1. OpenRouter memberi satu API key dan satu saldo untuk ratusan model, tetapi pembelian kredit lewat kartu kena biaya 5,5% (minimal $0,80).
2. Gateway menambah satu perantara jaringan dan satu titik gagal. ZDR (zero data retention) punya batas yang perlu kamu baca.
3. Pakai untuk membandingkan banyak model dan prototipe cepat. Untuk trafik inti bervolume tinggi atau data sangat sensitif, pertimbangkan API penyedia langsung.
:::

Gateway model menawarkan jalan pintas: satu pintu untuk banyak penyedia. Panduan ini menimbang untung dan ruginya untuk pemula dan builder solo. Arsitektur gateway skala tim dibahas di seri lain. Semua angka dicek pada 17 Des 2026 dan cepat berubah, jadi cek dokumentasi resmi OpenRouter sebelum memutuskan. Untuk pilihan penyedia langsung, lihat [F1](slug:choosing-an-inference-api-provider-models-cost-limits).

## Apa yang didapat dari satu pintu OpenRouter {#s1}

- Satu API key, satu saldo, dan satu format SDK yang kompatibel dengan OpenAI untuk ratusan model lintas penyedia.
- Fallback otomatis saat satu host gangguan.
- Batas kredit per API key (`limit`, `limit_reset`).
- Pemilih routing seperti `:floor`, `:nitro`, dan `provider.order`.

![Diagram perbandingan jalur langsung, Aplikasi ke OpenAI, Claude, atau Gemini, dan jalur gateway, Aplikasi ke OpenRouter lalu ke penyedia, dengan tambahan hop dan fallback ditandai.](t2-2.webp)

## Biaya tersembunyi dan kompromi yang wajib diketahui {#s2}

### Biaya isi kredit dan BYOK

Harga token standar diteruskan tanpa markup, tetapi pembelian kredit kena biaya: kartu 5,5% (minimal $0,80) dan kripto 5%. Dengan BYOK (Bring Your Own Keys, memakai kunci penyedia milikmu sendiri), pemakaian gratis hingga $25.000 per bulan (dihitung dari harga daftar inferensi). Di atas itu dikenai biaya 5% yang dipotong dari saldo kredit OpenRouter.

Perkiraan: untuk tagihan kecil $20 per bulan, biaya kartu 5,5% hanya sekitar $1,10 per bulan. Biaya itu sering sepadan dengan waktu integrasi yang terhemat saat kamu masih mencoba banyak model.

Model berlabel `:free` dibatasi 50 permintaan per hari secara bawaan, atau 1.000 permintaan per hari setelah membeli minimal 10 kredit.

### Latensi dan satu titik gagal

Gateway menambah satu perantara jaringan di antara aplikasimu dan penyedia model. Kalau OpenRouter gangguan, semua model ikut terdampak kecuali kamu punya jalur langsung sebagai cadangan (lihat [F14](slug:avoid-api-lock-in-plan-a-backup-provider)).

### Privasi dan ZDR

OpenRouter mengelompokkan endpoint menjadi tiga: ZDR, Safety Retention, dan Retention and Training. Beberapa batas penting menurut dokumentasi resmi (cek halaman kebijakan data OpenRouter sebelum memakainya):

- Semua permintaan, termasuk yang ZDR, tetap melewati pemindaian CSAM saat transit.
- Batch API tidak mendukung ZDR.
- Saat ZDR dipaksa aktif, tool Web Search dan Web Fetch bawaan ditolak.

ZDR bisa dipaksa lewat pengaturan privasi akun, Guardrails, atau per permintaan dengan `provider.zdr: true`.

![Kartu perbandingan tiga tingkat kebijakan data OpenRouter: ZDR, Safety Retention, dan Retention and Training.](t2-3.webp)

## Contoh konfigurasi routing penyedia dan ZDR yang aman {#s3}

**Tempat dan akun: panggilan API ke OpenRouter dari kode milikmu, dengan kunci OpenRouter di variabel lingkungan.** Payload berikut mengunci penyedia, mematikan fallback, dan memaksa ZDR. Isi nama model dan penyedia sesuai kebutuhanmu.

```json
{
  "model": "anthropic/claude-sonnet-5-5",
  "messages": [{ "role": "user", "content": "Ringkas paragraf ini dalam 3 poin." }],
  "provider": {
    "order": ["Anthropic"],
    "allow_fallbacks": false,
    "data_collection": "deny",
    "zdr": true
  }
}
```

Dengan `allow_fallbacks` bernilai `false`, permintaan gagal bila penyedia itu gangguan, jadi pilih pengaturan ini hanya bila data lebih penting daripada ketersediaan.

Cara memeriksa: kirim satu permintaan uji dan pastikan berhasil, lalu cocokkan setiap bidang `provider` di atas dengan halaman Provider Routing dan Provider Logging di bagian Sumber.

## Kapan pakai OpenRouter dan kapan langsung ke penyedia asli {#s4}

| Kriteria | Pakai OpenRouter | Pakai API langsung |
|---|---|---|
| Jumlah model | Sering gonta-ganti banyak model | Satu model utama |
| Volume | Kecil sampai menengah | Besar dan stabil |
| Data | Publik atau tidak sensitif | Rahasia atau terikat kontrak kepatuhan |
| Fitur | Cukup dengan fitur umum | Butuh fitur terbaru yang belum ada di gateway |

Opini: pakai OpenRouter saat membandingkan banyak model, membangun prototipe cepat, atau butuh fallback siap pakai. Pindahkan trafik inti bervolume tinggi atau data sangat sensitif ke API penyedia langsung, atau BYOK dengan perjanjian ZDR langsung.

![Matriks keputusan cepat Pakai OpenRouter atau Pakai API Langsung berdasarkan empat kriteria.](t2-4.webp)

## Catatan yang mengubah keputusan {#s5}

- Persentase biaya kartu dan BYOK, batas harian model gratis, dan kebijakan ZDR bisa berubah sewaktu-waktu. Cek dokumentasi resmi sebelum mengisi saldo.
- Jika kunci BYOK punya perjanjian ZDR langsung dengan penyedianya, deklarasikan statusnya di pengaturan workspace agar routing ZDR memperlakukannya dengan benar.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 17 Des 2026).

- [openrouter.ai: FAQ](https://openrouter.ai/docs/faq)
- [openrouter.ai: BYOK](https://openrouter.ai/docs/guides/overview/auth/byok)
- [openrouter.ai: Provider routing](https://openrouter.ai/docs/guides/routing/provider-selection)
- [openrouter.ai: Provider logging](https://openrouter.ai/docs/guides/privacy/provider-logging)
- [openrouter.ai: Limits](https://openrouter.ai/docs/api_reference/limits)

## Tanya jawab {#faq}

:::faq
? Apakah harga token di OpenRouter lebih mahal dari penyedia aslinya?
Pada paket PayGo Standard, OpenRouter meneruskan tarif per token dari penyedia tanpa markup tambahan. Namun kamu tetap membayar biaya pembelian kredit sebesar 5,5% dengan minimal $0,80 bila memakai kartu, atau 5% bila memakai kripto. Jadi biaya efektifnya sedikit lebih tinggi sekitar lima persen dibanding membayar langsung.
? Bagaimana aturan biaya BYOK (Bring Your Own Keys) di OpenRouter?
Jika kamu menautkan kunci API milikmu sendiri ke OpenRouter, kamu mendapat kuota gratis hingga $25.000 per bulan dihitung berdasarkan harga daftar inferensi. Pemakaian BYOK di atas batas tersebut dikenakan biaya 5% yang dipotong dari saldo kredit OpenRouter. Pastikan juga status ZDR kunci BYOK dideklarasikan di pengaturan workspace.
? Apakah mengaktifkan ZDR di OpenRouter berarti tidak ada data yang diproses perantara?
ZDR memastikan endpoint penyedia terpilih tidak menyimpan atau melatih model memakai prompt dan jawabanmu secara rutin. Meski begitu, OpenRouter tetap mencatat metadata seperti jumlah token dan latensi, serta melakukan pemindaian keamanan CSAM saat transit. Selain itu, Batch API tidak mendukung ZDR dan tool pencarian web akan ditolak.
? Kapan sebaiknya tetap memakai API penyedia langsung dibanding OpenRouter?
Pilih API penyedia langsung jika aplikasimu hanya memakai satu model utama bervolume besar, membutuhkan fitur paling baru yang belum tersedia di gateway, atau terikat kontrak kepatuhan data langsung dengan penyedia. Menggunakan jalur langsung juga menghilangkan satu titik gagal perantara dan menghemat biaya transaksi pembelian kredit 5,5%.
:::
