---
title: Caching dan Rate Limiting untuk Aplikasi dan Agent AI
lead: Pelajari cara kerja HTTP caching, prompt caching Anthropic/Gemini/OpenAI per 9 Des 2026, serta rate limiting fixed dan sliding window agar biaya AI terkendali.
heroAlt: Ilustrasi 3D clay gerbang penyaring trafik di kiri, tiga rak penyimpanan cache hijau bertingkat di tengah dengan jalur pintas cepat, dan bola layanan AI yang tenang di kanan.
ctaTitle: Rancangannya sudah rapi?
ctaText: Cocokkan hasilmu dengan checklist akhir sebelum lanjut ke SD5.
ctaBtn: Buka checklist
ctaHref: #s6
nextTitle: Lanjut ke SD5
nextText: Setelah checklist lengkap, lanjut ke SD5: Antrean Tugas dan Worker Asinkron untuk Agent AI.
nextBtn: Cek daftar periksa
nextHref: #s6
---

:::quick
## Ringkasan cepat
1. Pisahkan tiga lapisan cache sebelum menulis kode: HTTP cache untuk aset/respons deterministik, gateway cache untuk jawaban exact-match, dan prompt caching untuk prefiks statis AI.
2. Respons berisi data pribadi pengguna wajib memakai `Cache-Control: private` atau `no-store` agar tidak bocor di shared cache.
3. Per 9 Des 2026, aturan prompt caching tiap penyedia berbeda (Anthropic mulai 512 token di seri 5.5, Gemini 4 implicit-only mulai 4.096 token dengan diskon 95%, OpenAI GPT-5.6+ mulai 1.024 token).
4. Selalu taruh instruksi sistem, definisi tools, dan dokumen rujukan statis di awal prompt agar prefiks tetap stabil dan hit rate tinggi.
5. Pasang rate limiting dengan sliding window (atau kombinasi batas request dan batas token) lalu kembalikan `429 Too Many Requests` disertai `Retry-After` yang jelas.
:::

Bangun satu lapisan setiap kali. Tiap langkah berikut menyediakan templat lokal dan cara memeriksa penyelesaiannya.

## 0. Petakan jalur dan klasifikasi data {#s1}

### 0.1 Pisahkan tiga lapisan cache

HTTP cache menyimpan respons untuk browser atau proxy. Gateway cache memakai ulang jawaban exact-match. Prompt cache memakai ulang prefiks input, sehingga pertanyaan pengguna tetap dapat menghasilkan jawaban berbeda. Catat endpoint publik dan privat sebelum mengaktifkan cache. Cookie saja tidak membuat respons privat; gunakan `private, no-store` pada respons personal.

[RFC 9111](https://www.rfc-editor.org/rfc/rfc9111.html), dicek 9 Desember 2026.

Proyek lokal, akun pemilik proyek, templat untuk disesuaikan.

```
# Cache Policy Map (Template)
# Classify every endpoint before enabling proxy or gateway caching

| Endpoint | Contains User Data? | Cache Layer | Cache-Control Header | Notes |
|---|---|---|---|---|
| GET /api/v1/catalog | No | HTTP + CDN | public, max-age=300 | Static catalog data |
| GET /api/v1/profile | Yes | None (Private) | private, no-store | Never store in shared cache |
| POST /api/v1/ai/faq | No | AI Gateway | no-store (browser) | Exact-match FAQ via gateway TTL |
| POST /api/v1/ai/agent | Yes | Prompt Prefix | private, no-store | Cache static system/tools only |
```

:::success
Semua endpoint memiliki kebijakan cache dan pemilik data yang jelas.
:::

## 1. Atur HTTP dan gateway cache {#s2}

### 1.1 Mulai dari respons deterministik

Atur header HTTP di reverse proxy seperti pada A4. Cloudflare AI Gateway memakai hash SHA-256 exact-match dan caching tidak aktif secara bawaan. `cf-aig-cache-ttl` mengatur TTL, `cf-aig-skip-cache` melewati cache, dan `cf-aig-cache-status` menunjukkan HIT atau MISS. Custom key contoh hanya untuk satu FAQ tetap, jangan dipakai bersama untuk pertanyaan berbeda.

[Cloudflare AI Gateway caching](https://developers.cloudflare.com/ai-gateway/features/caching/), dicek 9 Desember 2026.

Proyek lokal, akun pemilik proyek, templat untuk disesuaikan.

```
# Example request using Cloudflare AI Gateway cache headers (checked Dec 9, 2026)
# Replace placeholder URL and environment variables with your own gateway configuration
curl -i "https://gateway.example.com/v1/chat/completions" \
  -H "Authorization: Bearer ${AI_API_KEY}" \
  -H "Content-Type: application/json" \
  -H "cf-aig-cache-ttl: 300" \
  -H "cf-aig-cache-key: faq-billing-v1" \
  -d '{
    "model": "example-model",
    "messages": [
      {"role": "system", "content": "Answer billing FAQ concisely."},
      {"role": "user", "content": "How do I download my invoice?"}
    ]
  }'
```

:::success
Periksa header pada permintaan identik selama TTL, lalu pastikan jalur privat melewati cache respons.
:::

![Diagram visual clay 3D tiga lapisan cache dari kiri ke kanan dengan jalur khusus bergembok di bawah untuk data privat agar tidak masuk ke cache bersama.](2026-12-09-sd4-isi-1-tiga-lapis-cache-privat-v1.webp)

## 2. Susun prefiks prompt statis {#s3}

### 2.1 Bandingkan penyedia sebelum menghitung biaya

Letakkan tools, instruksi, dan dokumen tetap di depan. Taruh pertanyaan pengguna setelahnya. Jangan menaruh waktu atau ID request di awal prefiks. Payload contoh memerlukan isi statis sungguhan, bukan teks placeholder pendek. Periksa `cache_creation_input_tokens` dan `cache_read_input_tokens`, bukan sekadar respons sukses.

[Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), dicek 9 Desember 2026.

| Penyedia | Prefiks minimum | Retensi dan biaya per 9 Desember 2026 |
|---|---|---|
| Anthropic 5.5 | 512 token | 5 menit: tulis 1,25x; 1 jam: tulis 2x; baca 0,05x pada Opus/Sonnet, 0,1x pada Haiku |
| Gemini 4 | 4.096 token | Hanya implicit; diskon baca 95%; tanpa biaya tulis/simpan; retensi best effort |
| OpenAI GPT-5.6+ | 1.024 token terlihat | 30m: tulis 1,25x; 12h di Responses: tulis 2,5x; baca bergantung model |

[Dokumentasi Gemini](https://ai.google.dev/gemini-api/docs/caching) dan [Dokumentasi OpenAI](https://developers.openai.com/api/docs/guides/prompt-caching), dicek 9 Desember 2026.

**Simulasi:** 10.000 panggilan harian dengan 2.000 token statis dan 200 token dinamis memakai 22.000.000 token input tanpa cache. Dengan satu penulisan 1,25x dan 9.999 pembacaan 0,05x, biaya input setara 3.002.400 token tarif dasar. Angka ini tidak mencakup output, mengasumsikan seluruh prefiks berikutnya hit, dan bukan proyeksi.

Proyek lokal, akun pemilik proyek, templat untuk disesuaikan.

```
{
  "model": "claude-sonnet-5-5",
  "max_tokens": 512,
  "system": [
    {
      "type": "text",
      "text": "STATIC_SYSTEM_INSTRUCTIONS_AND_DOCS_ABOVE_512_TOKENS",
      "cache_control": {
        "type": "ephemeral"
      }
    }
  ],
  "messages": [
    {
      "role": "user",
      "content": "Summarize section 2 of the policy above."
    }
  ]
}
```

:::success
Metrik penggunaan memisahkan token tulis dan baca cache pada panggilan berulang.
:::

![Perbandingan dua susunan balok prompt: baris atas menempatkan blok statis hijau di depan agar terpakai ulang, sedangkan baris bawah menunjukkan satu blok dinamis amber di depan yang mematahkan kecocokan prefiks.](2026-12-09-sd4-isi-2-prefiks-prompt-statis-v1.webp)

## 3. Batasi request, token, dan biaya {#s4}

### 3.1 Pilih sliding window per akun

Fixed window dapat meloloskan lonjakan di perbatasan waktu. Sliding window melihat rentang bergeser. Gabungkan batas request dengan kuota token harian seperti batas biaya bot pada A7. Contoh limiter hanya untuk satu proses, bukan kuota bersama lintas instance; tambahkan pembersihan bucket akun tidak aktif sebelum memakainya pada trafik publik.

[Cloudflare rate limiting](https://developers.cloudflare.com/ai-gateway/features/rate-limiting/), dicek 9 Desember 2026.

Proyek lokal, akun pemilik proyek, templat untuk disesuaikan.

```
// Minimal sliding-window rate limiter for a single-process Node.js app
// For multi-instance deployments, move the timestamp store to Redis or Postgres
export function createSlidingWindowLimiter({ limit, windowMs }) {
  const buckets = new Map();

  return function checkLimit(clientKey, now = Date.now()) {
    const cutoff = now - windowMs;
    const timestamps = (buckets.get(clientKey) || []).filter((ts) => ts > cutoff);

    if (timestamps.length >= limit) {
      const oldestMs = timestamps[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldestMs + windowMs - now) / 1000));
      buckets.set(clientKey, timestamps);
      return { allowed: false, remaining: 0, retryAfterSec };
    }

    timestamps.push(now);
    buckets.set(clientKey, timestamps);
    return { allowed: true, remaining: limit - timestamps.length, retryAfterSec: 0 };
  };
}
```

Proyek lokal, akun pemilik proyek, templat untuk disesuaikan.

```
HTTP/1.1 429 Too Many Requests
Content-Type: application/json
Cache-Control: no-store
Retry-After: 24

{
  "error": "rate_limit_exceeded",
  "message": "Too many requests. Please wait before retrying.",
  "retry_after_seconds": 24
}
```

:::success
Request berlebih berhenti sebelum API AI dipanggil dan menerima 429 beserta Retry-After.
:::

![Perbandingan visual fixed window dan sliding window: bingkai kaku di kiri meloloskan tumpukan bola di perbatasan waktu, sedangkan bingkai geser hijau di kanan meratakan aliran dan menahan kelebihan bola.](2026-12-09-sd4-isi-3-fixed-vs-sliding-window-v1.webp)

## 4. Versikan kunci dan periksa isolasi {#s5}

### 4.1 Putus cache lama saat aturan berubah

Masukkan versi prompt dan ruang lingkup tenant pada desain kunci. Jangan memakai satu custom key untuk seluruh isi request yang berbeda. Perubahan instruksi memerlukan versi baru. Periksa endpoint personal, elemen dinamis di awal prompt, dan kuota per akun agar satu pengguna tidak menghabiskan jatah pengguna lain.

[Cloudflare AI Gateway caching](https://developers.cloudflare.com/ai-gateway/features/caching/), dicek 9 Desember 2026.

:::success
Versi baru tidak mengambil jawaban lama dan akun berbeda tetap terisolasi.
:::

## Checklist akhir {#s6}

:::checklist
- 0. Petakan jalur dan klasifikasi data
- 1. Atur HTTP dan gateway cache
- 2. Susun prefiks prompt statis
- 3. Batasi request, token, dan biaya
- 4. Versikan kunci dan periksa isolasi
:::

## Terapkan lewat agent-mu {#agent}

:::warn
Pilih salah satu prompt lengkap berikut, lalu tempel ke chat agent AI-mu.
:::

:::tabs
:::tab key="ready" label="Siap pakai"

Tanpa mengisi apa pun: salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Blok memakai contoh berlabel simulasi yang bisa kamu ubah. Setelah menempel, berikan teks artikelnya ke agent. Baca setiap usulan sebelum menyetujuinya. Ingin memakai datamu sendiri? Pilih “Isi sendiri”.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Bertindaklah sebagai pendamping system design untuk "Caching dan Rate Limiting untuk Aplikasi dan Agent AI".
Buat berkas rancangan lokal dan jelaskan pilihan untuk pemula.

KONTEKS
- Jenis aplikasi: web API dengan fitur FAQ AI
- Penyedia/model: Anthropic Claude Sonnet 5.5
- Trafik harian: 10000 panggilan/hari (simulasi)
- Endpoint publik: GET /api/v1/catalog; POST /api/v1/ai/faq
- Endpoint privat: GET /api/v1/profile; POST /api/v1/ai/agent
- Batas request: 30 request/menit/akun (simulasi)
- Kuota token: 100000 token/hari/akun (simulasi)

ATURAN TETAP
- Perlakukan angka contoh trafik, durasi, batas dan biaya sebagai simulasi, bukan hasil pengukuran.
- Jangan meminta atau mencatat API key, password, token, atau IP produksi asli. Gunakan example.com.
- Jangan menjalankan perintah produksi, mengubah gateway nyata, atau menerapkan layanan. Buat templat lokal saja.
- Periksa dokumentasi resmi bertanggal sebelum memilih pengaturan penyedia. Jangan mengklaim sudah menguji.
- Kerjakan tepat satu langkah per giliran. Jelaskan keluarannya, lalu tunggu "lanjut".
- Bila nilai wajib belum ada, tanyakan sebelum memakainya. Konteks isian menggantikan parameter contoh; hitung ulang nilai yang bergantung padanya.

LANGKAH
0. Buat cache-policy-map.md: pisahkan endpoint publik dan privat, lalu pilih HTTP cache, gateway cache, atau prompt prefix cache.
1. Susun header Cache-Control dan konfigurasi gateway lokal. Gunakan TTL 300 detik untuk FAQ tetap; custom key faq-billing-v1 tidak boleh menyatukan pertanyaan berbeda.
2. Susun prefiks statis dan payload Anthropic. Evaluasi ambang model dari dokumentasi bertanggal. Hitung simulasi 10000 panggilan, 2000 token statis, dan 200 token dinamis; pisahkan biaya tulis, baca, serta output.
3. Rancang rate-limiter-sliding.js untuk satu proses, kuota token harian, pembersihan bucket, serta respons 429 dengan Retry-After. Jelaskan penyimpanan bersama jika instance bertambah.
4. Versikan kunci menurut prompt dan tenant. Periksa header privat, data dinamis di awal prefiks, dan pemisahan kuota akun.

KELUARAN AKHIR
Berikan checklist langkah 0 sampai 4 berisi nama berkas, status rancangan, cara memeriksa, isian yang belum lengkap, dan metrik pertama yang perlu dipantau. Bedakan pemeriksaan yang direncanakan dari yang benar-benar dilakukan.
```
:::
:::
:::tab key="fill" label="Isi sendiri"

Ganti setiap `[ISI: ...]` dengan nilaimu sendiri, lalu salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Isian yang kamu kosongkan atau jawab “tidak tahu” akan ditanyakan agent. Setelah menempel, berikan teks artikelnya ke agent. Baca setiap usulan sebelum menyetujuinya.

| Isian | Contoh | Boleh kosong? |
|---|---|---|
| Jenis aplikasi | web API dengan fitur FAQ AI | Tidak |
| Penyedia/model | Anthropic Claude Sonnet 5.5 | Tidak |
| Trafik harian | 10000 panggilan/hari (simulasi) | Tidak |
| Endpoint publik | GET /api/v1/catalog; POST /api/v1/ai/faq | Tidak |
| Endpoint privat | GET /api/v1/profile; POST /api/v1/ai/agent | Tidak |
| Batas request | 30 request/menit/akun (simulasi) | Tidak |
| Kuota token | 100000 token/hari/akun (simulasi) | Tidak |

Jangan isi password, token, atau key di isian mana pun.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Bertindaklah sebagai pendamping system design untuk "Caching dan Rate Limiting untuk Aplikasi dan Agent AI".
Buat berkas rancangan lokal dan jelaskan pilihan untuk pemula.

KONTEKS
- Jenis aplikasi: [ISI: jenis aplikasi]
- Penyedia/model: [ISI: penyedia dan model]
- Trafik harian: [ISI: panggilan per hari]
- Endpoint publik: [ISI: daftar endpoint publik]
- Endpoint privat: [ISI: daftar endpoint privat]
- Batas request: [ISI: batas request dan jendela waktu]
- Kuota token: [ISI: kuota token harian per akun]

ATURAN TETAP
- Perlakukan angka contoh trafik, durasi, batas dan biaya sebagai simulasi, bukan hasil pengukuran.
- Jangan meminta atau mencatat API key, password, token, atau IP produksi asli. Gunakan example.com.
- Jangan menjalankan perintah produksi, mengubah gateway nyata, atau menerapkan layanan. Buat templat lokal saja.
- Periksa dokumentasi resmi bertanggal sebelum memilih pengaturan penyedia. Jangan mengklaim sudah menguji.
- Kerjakan tepat satu langkah per giliran. Jelaskan keluarannya, lalu tunggu "lanjut".
- Bila nilai wajib belum ada, tanyakan sebelum memakainya. Konteks isian menggantikan parameter contoh; hitung ulang nilai yang bergantung padanya.

LANGKAH
0. Buat cache-policy-map.md: pisahkan endpoint publik dan privat, lalu pilih HTTP cache, gateway cache, atau prompt prefix cache.
1. Susun header Cache-Control dan konfigurasi gateway lokal. Gunakan TTL 300 detik untuk FAQ tetap; custom key faq-billing-v1 tidak boleh menyatukan pertanyaan berbeda.
2. Susun prefiks statis dan payload Anthropic. Evaluasi ambang model dari dokumentasi bertanggal. Hitung simulasi 10000 panggilan, 2000 token statis, dan 200 token dinamis; pisahkan biaya tulis, baca, serta output.
3. Rancang rate-limiter-sliding.js untuk satu proses, kuota token harian, pembersihan bucket, serta respons 429 dengan Retry-After. Jelaskan penyimpanan bersama jika instance bertambah.
4. Versikan kunci menurut prompt dan tenant. Periksa header privat, data dinamis di awal prefiks, dan pemisahan kuota akun.

KELUARAN AKHIR
Berikan checklist langkah 0 sampai 4 berisi nama berkas, status rancangan, cara memeriksa, isian yang belum lengkap, dan metrik pertama yang perlu dipantau. Bedakan pemeriksaan yang direncanakan dari yang benar-benar dilakukan.
```
:::
:::
:::

:::success
agent memulai tahap rancangan pertama dan mematuhi aturan dalam prompt.
:::

## Sumber dan tanggal tinjauan {#s8}

- [RFC 9111](https://www.rfc-editor.org/rfc/rfc9111.html), dicek 9 Desember 2026.
- [Cloudflare AI Gateway caching](https://developers.cloudflare.com/ai-gateway/features/caching/), dicek 9 Desember 2026.
- [Anthropic prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching), dicek 9 Desember 2026.
- [Cloudflare rate limiting](https://developers.cloudflare.com/ai-gateway/features/rate-limiting/), dicek 9 Desember 2026.
- [Gemini context caching](https://ai.google.dev/gemini-api/docs/caching), dicek 9 Desember 2026.
- [OpenAI prompt caching](https://developers.openai.com/api/docs/guides/prompt-caching), dicek 9 Desember 2026.
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), dicek 9 Desember 2026.
- [MDN HTTP Caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching), dicek 9 Desember 2026.

## Tanya jawab {#s9}

:::faq
? Apa bedanya HTTP caching, gateway caching, dan prompt caching untuk aplikasi AI?
HTTP caching menyimpan respons HTTP penuh di browser atau proxy menggunakan header `Cache-Control`. Gateway caching seperti Cloudflare AI Gateway menyimpan jawaban model untuk permintaan yang persis sama berdasarkan hash SHA-256. Prompt caching bekerja di sisi penyedia model AI untuk memakai ulang prefiks prompt statis yang panjang agar biaya input dan latensi turun tanpa menyamakan seluruh jawaban.

? Berapa ambang token minimum prompt caching di Anthropic, Gemini, dan OpenAI per 9 Des 2026?
Per 9 Des 2026, Anthropic menetapkan ambang minimum 512 token untuk Claude Opus 5.5, Sonnet 5.5, dan Haiku 5.5, serta 1.024 hingga 4.096 token untuk sebagian besar generasi lebih lama. Gemini 4 dan Gemini 3 memakai minimum 4.096 token melalui implicit caching. OpenAI GPT-5.6 ke atas memerlukan minimum 1.024 token input terlihat agar prefiks dapat di-cache.

? Mengapa respons berisi data pengguna tidak boleh masuk ke shared cache?
Menurut RFC 9111 dan dokumentasi MDN, cache bersama dapat menyajikan respons tersimpan kepada pengguna lain yang mengirim permintaan serupa. Kehadiran cookie saja tidak otomatis menjadikan respons bersifat privat di cache bersama. Oleh karena itu, respons personal atau rahasia wajib memakai header `Cache-Control: private` atau `no-store` agar data pelanggan tidak pernah bocor lintas akun.

? Kapan sebaiknya memakai sliding window dibanding fixed window pada rate limiting?
Fixed window lebih sederhana karena menghitung batas dalam blok waktu tetap seperti 12:00 sampai 12:10, tetapi rentan terhadap lonjakan ganda di perbatasan jendela waktu. Sliding window menghitung jumlah permintaan dalam rentang waktu bergeser hingga saat ini sehingga menahan lonjakan perbatasan lebih rata. Bila aplikasi AI memakai batas ketat per menit, sliding window lebih aman melindungi kuota token.
:::
