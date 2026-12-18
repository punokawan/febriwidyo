---
title: Pilih dan Amankan Gateway AI
lead: Bandingkan tiga arsitektur gateway AI (Cloudflare AI Gateway, LiteLLM Proxy, OpenRouter), lalu terapkan tujuh kontrol keamanan sebelum gateway masuk produksi.
heroAlt: Ilustrasi porselen dan kaca gembok besar berperisai chip di atas kotak gerbang dengan empat colokan yang terhubung kabel ke ikon awan, basis data, lapisan, dan kode.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Serial G selesai
nextText: Kamu sudah melewati harga token, pemantauan, pilihan model, dan gateway. Lanjut ke Serial H untuk dasar AI dan ML praktis.
nextBtn: Lihat Serial H
nextHref: slug:series-practical-ai-ml-foundations
---

:::quick
## Ringkasan cepat

1. Pasang gateway hanya bila ada lebih dari satu layanan atau tim yang memanggil beberapa model. Untuk satu skrip pribadi, itu berlebihan.
2. Pilih arsitektur sesuai tim: terkelola di tepi (Cloudflare), self-hosted (LiteLLM Proxy), atau agregator (OpenRouter).
3. Gateway memegang semua kunci penyedia, jadi terapkan tujuh kontrol keamanan dan tambal rutin sebelum masuk produksi.
:::

Gateway AI adalah satu pintu antara aplikasimu dan banyak penyedia model. Satu pintu memudahkan batas belanja, cache, dan audit, tetapi juga menjadi sasaran serangan yang menarik. Semua fitur, tarif, dan nomor versi di bawah dicek pada 17 Des 2026 dan cepat berubah, jadi cek halaman resmi di bagian sumber sebelum implementasi. Artikel ini melanjutkan [G2](slug:track-ai-usage-and-set-spending-caps) dan membahas aggregator untuk pemula di [F2](slug:model-gateways-openrouter-pros-and-cons).

## Kapan kamu benar-benar butuh gateway {#s1}

Butuh bila:

- lebih dari satu layanan atau tim memanggil beberapa model;
- kamu ingin satu tempat untuk menerbitkan virtual key yang punya batas anggaran;
- kamu ingin cache dan fallback terpusat;
- kamu wajib menjalankan pemindaian data pribadi (DLP) dan audit log terpusat.

Belum butuh bila hanya ada satu skrip kecil milikmu sendiri. Rem biaya di kode ([G2](slug:track-ai-usage-and-set-spending-caps)) dan kunci terpisah sudah cukup.

## Tiga arsitektur gateway {#s2}

Cek 17 Des 2026.

### Terkelola di tepi: Cloudflare AI Gateway

Fitur inti (cache, analitik, pembatasan laju, BYOK) gratis di semua paket Cloudflare. DLP bawaan gratis dengan dua profil standar: Financial Information dan National Identifier Numbers, dan bisa diperluas lewat Zero Trust DLP. Guardrails memakai `@cf/meta/llama-guard-3-8b` dengan tarif Workers AI. Unified Billing self-serve meneruskan harga token tanpa markup, dengan biaya top-up 5%. Unified Billing (kredit yang dikelola Cloudflare) dibatasi 200 permintaan per 60 detik per akun, dibagi semua gateway di akun itu. Melewatinya mengembalikan HTTP 429 kode 2018. Batas ini tidak berlaku bila kamu memakai kunci penyedia sendiri (BYOK). Sumber: dokumentasi Cloudflare, dicek 18 Des 2026. Ada juga kebijakan pengeluaran dan akses model per identitas atau grup.

### Self-hosted: LiteLLM Proxy

Berlisensi MIT, mendukung 100 lebih penyedia, berjalan di infrastrukturmu dengan PostgreSQL untuk virtual key (`/key/generate`). Kontrol yang tersedia: `models`, `allowed_routes`, dan `allowed_ips` (HTTP `403` bila IP tidak cocok). Batas anggaran bertingkat (proxy, org, team, key, customer, tag) menolak permintaan dengan error anggaran. Cek kode status persisnya di dokumentasi versi yang kamu pakai. Guardrails berjalan di `pre_call`, `during_call`, dan `post_call`, dengan 40 lebih integrasi termasuk Microsoft Presidio untuk data pribadi.

### Agregator terhosting: OpenRouter

Tercepat untuk akses banyak model tanpa mengurus server. Punya Workspace Budgets, Guardrails, dan kontrol ZDR (zero data retention) per grup model. Rincian biaya kartu 5,5% dan BYOK dibahas di [F2](slug:model-gateways-openrouter-pros-and-cons).

![Papan matriks porselen dengan tiga kolom berlabel CLOUDFLARE AI GATEWAY, LITELLM PROXY, dan OPENROUTER, serta empat baris berlabel COST, OPS, DLP, dan ZDR. Centang dan titiknya hanya hiasan dan bukan penilaian produk.](biaya4-2.webp)

Perkiraan: LiteLLM Proxy self-hosted untuk tim kecil (satu kontainer ditambah PostgreSQL terkelola atau VPS) biasanya menambah $15 sampai $40 per bulan, plus sekitar 2 sampai 4 jam per bulan untuk pembaruan keamanan. Opini: bila timmu belum punya orang DevOps yang memantau patch tiap minggu, pilih gateway terkelola daripada proxy self-hosted yang terbuka ke internet.

## Tujuh kontrol keamanan sebelum masuk produksi {#s3}

1. **Jangan sebar kunci penyedia asli ke klien.** Aplikasi hanya memegang virtual key yang dibatasi model dan anggaran (`max_budget` dan `budget_duration`).
2. **Kunci akses jaringan.** Endpoint admin dan master key tidak boleh terbuka bebas di internet. Pakai `allowed_ips`, VPN, atau mTLS.
3. **Pisahkan `master_key` dari kunci inferensi** dan putar secara berkala.
4. **Aktifkan DLP atau redaksi data pribadi di `pre_call`**, supaya nomor identitas, kartu kredit, atau rahasia tidak keluar ke penyedia pihak ketiga.
5. **Batasi log berisi data sensitif.** Catat metadata token dan biaya, lalu samarkan atau matikan penyimpanan isi prompt dan respons bila datanya rahasia.
6. **Siapkan jalur cadangan bila gateway mati**, supaya gateway tidak menjadi titik kegagalan tunggal.
7. **Tambal rutin** dan hindari fitur eksekusi kode kustom yang tidak perlu.

**Tempat dan akun: dasbor atau API admin LiteLLM Proxy milikmu, dengan master key.** Contoh kebijakan virtual key yang ketat (nilai dan nama model hanyalah contoh):

```json
{
  "key_alias": "prod-support-bot",
  "models": ["claude-sonnet-5-5", "gpt-6.2-sol"],
  "max_budget": 50.0,
  "budget_duration": "30d",
  "rpm_limit": 60,
  "allowed_ips": ["203.0.113.10/32"],
  "guardrails": ["pii-redact-pre-call"]
}
```

Tiga mode guardrail berbeda waktu kerjanya: `pre_call` memeriksa dan menyamarkan data sebelum dikirim ke model, `during_call` berjalan paralel dengan panggilan model, dan `post_call` menyaring jawaban sebelum sampai ke pengguna.

![Empat langkah di atas podium: kunci kaca VIRTUAL KEY, koin dan gembok IP & BUDGET CHECK, gerbang kaca PRE-CALL DLP, dan server UPSTREAM MODEL.](biaya4-3.webp)

![Tujuh perisai emas berdiri berlabel VIRTUAL KEYS, PRIVATE ADMIN, KEY ROTATION, PRE-CALL DLP, LOG MASKING, FALLBACK, dan PATCHING.](biaya4-4.webp)

## Pelajaran keamanan 2026: gateway self-hosted butuh patch ketat {#s4}

Fakta (cek 17 Des 2026): `CVE-2026-40217` adalah kerentanan sandbox escape yang memungkinkan eksekusi kode jarak jauh pada LiteLLM Proxy, lewat endpoint pengujian guardrail kustom `POST /guardrails/test_custom_code`. Versi terdampak `>= 1.81.8` dan `< 1.83.10`. Kerentanan ini tercatat di katalog CISA KEV pada November 2026 dan sudah ditambal. Operator self-hosted perlu memperbarui ke rilis tertambal (versi `1.83.10` atau yang lebih baru, sesuai batas versi terdampak di atas) dan memutar semua kunci penyedia bila instance pernah terpapar ke internet.

### Cara memeriksa gatewaymu

1. Lihat versi LiteLLM yang berjalan dan bandingkan dengan halaman rilis resmi.
2. Pastikan endpoint admin hanya bisa dijangkau dari IP internal atau VPN.
3. Panggil gateway dengan virtual key tanpa izin model tertentu, dan pastikan permintaan ditolak.
4. Matikan satu jalur penyedia di lingkungan uji, lalu pastikan aplikasi punya jalur cadangan.

## Catatan yang mengubah keputusan {#s5}

- Versi tambalan keamanan, batas log gratis Cloudflare Workers Logs (berubah untuk gateway baru sejak 24 Sep 2026), dan fitur enterprise berubah cepat. Cek halaman rilis dan dokumentasi sebelum produksi.
- Gateway menyimpan kunci semua penyedia. Bila master key atau endpoint admin bocor, semua akun penyedia ikut terancam.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 17 Des 2026).

- [developers.cloudflare.com: AI Gateway](https://developers.cloudflare.com/ai-gateway/)
- [developers.cloudflare.com: fitur AI Gateway](https://developers.cloudflare.com/ai-gateway/features/)
- [developers.cloudflare.com: harga AI Gateway](https://developers.cloudflare.com/ai-gateway/reference/pricing/)
- [docs.litellm.ai: virtual keys](https://docs.litellm.ai/docs/proxy/virtual_keys)
- [docs.litellm.ai: users dan budgets](https://docs.litellm.ai/docs/proxy/users)
- [docs.litellm.ai: guardrails quick start](https://docs.litellm.ai/docs/proxy/guardrails/quick_start)
- [github.com/BerriAI/litellm: releases](https://github.com/BerriAI/litellm/releases)
- [openrouter.ai: provider logging](https://openrouter.ai/docs/guides/privacy/provider-logging)

## Tanya jawab {#faq}

:::faq
? Mengapa gateway AI menjadi sasaran serangan bernilai tinggi?
Gateway menyimpan kunci API semua penyedia sekaligus dilewati seluruh prompt dan data bisnis dari banyak aplikasi. Bila endpoint admin atau master key bocor, penyerang bisa menguras kuota semua penyedia dan mencuri data. Karena itu, pisahkan akses admin ke jaringan privat, pakai allowlist IP, dan tambal rutin.
? Kapan Cloudflare AI Gateway lebih baik daripada LiteLLM Proxy sendiri?
Pilih Cloudflare bila kamu ingin cache, analitik, BYOK, dan profil DLP dasar tanpa mengurus server, PostgreSQL, dan patch mingguan. Pilih LiteLLM Proxy self-hosted bila aturan kepatuhan mewajibkan semua lalu lintas, virtual key, dan log tetap berada di dalam jaringan privatmu sendiri.
? Apa beda guardrail pre_call, during_call, dan post_call?
Guardrail pre_call memeriksa dan menyamarkan data sensitif sebelum permintaan keluar ke model, sehingga kebocoran data pribadi dicegah sejak awal. Mode during_call berjalan paralel dengan panggilan model untuk menghemat waktu tunggu pengguna. Mode post_call menyaring jawaban model sebelum dikembalikan ke pengguna akhir, termasuk bila jawabannya memuat data sensitif.
? Pelajaran apa dari CVE-2026-40217 pada LiteLLM Proxy?
Kerentanan itu menunjukkan bahwa endpoint pengujian kode kustom pada gateway self-hosted bisa membuka eksekusi kode jarak jauh bila terpapar. Operator perlu memperbarui ke versi tertambal, membatasi endpoint admin hanya untuk IP internal, dan memutar semua kunci penyedia bila instance pernah terbuka ke internet.
:::
