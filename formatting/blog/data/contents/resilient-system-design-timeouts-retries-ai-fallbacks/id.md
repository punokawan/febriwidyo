---
title: Desain Tahan Gagal: Timeout, Retry, dan Fallback AI
lead: Pelajari cara memasang timeout, retry dengan backoff ber-jitter, circuit breaker, dan model fallback di AI Gateway per 9 Des 2026 agar aplikasi AI tahan gagal.
heroAlt: Ilustrasi 3D clay persimpangan rute cerdas: jalur atas yang terganggu diputus sakelar pengaman amber, sementara aliran bola berbelok mulus ke jalur cadangan hijau di bawah dengan jam pasir timeout di sisi kiri.
ctaTitle: Rancangannya sudah rapi?
ctaText: Cocokkan hasilmu dengan checklist akhir sebelum lanjut ke SD7.
ctaBtn: Buka checklist
ctaHref: #s6
nextTitle: Lanjut ke SD7
nextText: Setelah checklist lengkap, lanjut ke SD7: Observability Sistem dan Evaluasi Agent AI.
nextBtn: Cek daftar periksa
nextHref: #s6
---

:::quick
## Ringkasan cepat
1. Pasang connection timeout, request timeout, dan batas waktu keseluruhan (*deadline budget*) di setiap panggilan keluar agar satu API macet tidak menyandera seluruh server.
2. Hanya ulangi error sementara (`429`, `503`, timeout jaringan) pada operasi idempoten dengan capped exponential backoff, jitter acak, dan retry budget agar tidak memicu amplifikasi `4^3 = 64` kali.
3. Tambahkan circuit breaker (`Closed` -> `Open` -> `Half-Open`) agar aplikasi langsung gagal cepat saat penyedia utama sedang gangguan alih-alih menumpuk koneksi.
4. Per 9 Des 2026, atur fallback model di lapisan AI Gateway (Model aliases Default order, Multi-provider routing yang aktif otomatis untuk gateway baru mulai 9 Des 2026, atau Dynamic routes dengan cabang Rate/Budget Limit) tanpa mengubah kode aplikasi setiap kali model berubah.
5. Siapkan rencana *graceful degradation* (jawaban cache, antrean tertunda SD5, atau pesan terstruktur yang jelas) jika seluruh model utama dan cadangan ikut terganggu.
:::

Bangun satu lapisan setiap kali. Tiap langkah berikut menyediakan templat lokal dan cara memeriksa penyelesaiannya.

## 0. Tetapkan anggaran waktu {#s1}

### 0.1 Bedakan connect, request, dan deadline

Connect timeout membatasi pembentukan koneksi; request timeout membatasi panggilan; deadline membatasi keseluruhan operasi beserta retry dan jeda. Atur batas proxy A4 lebih longgar daripada deadline aplikasi. Nilai contoh adalah titik awal desain, bukan standar. Teruskan sisa waktu ke panggilan hilir.

[AWS Builders Library](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/), dicek 9 Desember 2026.

Proyek lokal, akun pemilik proyek, templat untuk disesuaikan.

```
{
  "profile": "ai-sync-endpoint-example",
  "reverse_proxy_timeout_ms": 35000,
  "app_end_to_end_deadline_ms": 30000,
  "upstream_ai_call": {
    "connect_timeout_ms": 3000,
    "request_timeout_ms": 12000,
    "max_retries": 2,
    "backoff_cap_ms": 4000
  }
}
```

:::success
Semua panggilan memiliki timeout dan total percobaan tetap di dalam deadline.
:::

## 1. Batasi retry dengan jitter {#s2}

### 1.1 Ulangi hanya operasi yang aman

Retry 429, 502, 503, 504 atau timeout sementara hanya bila operasi idempoten. Hentikan 400, 401, 403, 404 dan 422. Gunakan satu pemilik retry agar tiga lapisan dengan empat upaya tidak menghasilkan 64 panggilan. Batas dua retry per request berbeda dari retry budget layanan, misalnya 10% per menit sebagai contoh awal.

[Google SRE](https://sre.google/sre-book/addressing-cascading-failures/), dicek 9 Desember 2026.

Helper menerima pemeriksaan budget `allowRetry` dari pemanggil. Bawaannya menolak retry. Retry-After berbentuk detik maupun tanggal HTTP tidak dipersingkat; bila jedanya melampaui sisa deadline, proses berhenti. Error transport selain timeout diteruskan agar diklasifikasikan pemanggil. Atur connection timeout secara terpisah pada klien HTTP.

Proyek lokal, akun pemilik proyek, templat untuk disesuaikan.

```
// Idempotent operations only. Enforce a shared retry budget at the caller.
export async function fetchWithRetry(url, options = {}, config = {}) {
  const { maxRetries = 2, timeoutMs = 12000, deadlineMs = 30000,
    baseMs = 300, capMs = 4000, allowRetry = () => false } = config;
  const deadline = performance.now() + deadlineMs;
  const retryable = new Set([429, 502, 503, 504]);
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  for (let attempt = 0; ; attempt++) {
    const remaining = deadline - performance.now();
    if (remaining <= 0) throw new Error("Deadline exceeded");
    const signal = AbortSignal.any([AbortSignal.timeout(Math.max(1,
      Math.floor(Math.min(timeoutMs, remaining)))),
      ...(options.signal ? [options.signal] : [])]);
    let response;
    try {
      response = await fetch(url, { ...options, signal });
    } catch (error) {
      if (options.signal?.aborted) throw error;
      if (!["TimeoutError", "AbortError"].includes(error.name)) throw error;
      if (attempt >= maxRetries || !allowRetry()) throw error;
    }
    if (response && (!retryable.has(response.status) || attempt >= maxRetries)) {
      return response;
    }
    if (response && !allowRetry()) return response;
    const header = response?.headers.get("retry-after");
    let minimumMs = 0;
    if (header !== null && header !== undefined) {
      const seconds = /^\d+$/.test(header.trim()) ? Number(header) : NaN;
      const date = Date.parse(header);
      minimumMs = Number.isFinite(seconds) ? seconds * 1000 :
        Number.isFinite(date) ? Math.max(0, date - Date.now()) : 0;
    }
    const jitter = Math.random() * Math.min(capMs, baseMs * 2 ** attempt);
    const waitMs = Math.max(minimumMs, jitter);
    if (waitMs >= deadline - performance.now()) {
      if (response) return response;
      throw new Error("Retry cannot fit within deadline");
    }
    await response?.body?.cancel();
    await pause(waitMs);
    options.signal?.throwIfAborted();
  }
}
```

:::success
429 mematuhi Retry-After, error permanen berhenti, dan budget layanan membatasi amplifikasi.
:::

![Perbandingan visual retry tanpa jitter dan dengan jitter: di kiri bola amber menumpuk menghantam gerbang bersamaan, sedangkan di kanan bola hijau datang tersebar acak dan masuk mulus satu per satu.](2026-12-09-sd6-isi-1-retry-storm-vs-jitter-v1.webp)

## 2. Tambahkan circuit breaker {#s3}

### 2.1 Buka jalur saat penyedia gagal

Closed mengizinkan panggilan normal. Setelah ambang kegagalan, Open menolak panggilan sampai cooldown berakhir. Half-Open hanya mengizinkan probe terbatas. Contoh menyimpan state di satu proses; tentukan apakah instance lain perlu berbagi kesehatan penyedia. Error HTTP gagal harus dicatat sebagai kegagalan, bukan dianggap sukses hanya karena fetch mengembalikan respons.

[Martin Fowler: Circuit Breaker](https://martinfowler.com/bliki/CircuitBreaker.html), dicek 9 Desember 2026.

Proyek lokal, akun pemilik proyek, templat untuk disesuaikan.

```
// Minimal circuit breaker for guarding an external AI provider call
// States: CLOSED (normal) -> OPEN (fail fast) -> HALF_OPEN (limited probe)
export class CircuitBreaker {
  constructor({ failureThreshold = 5, cooldownMs = 30000 } = {}) {
    this.failureThreshold = failureThreshold;
    this.cooldownMs = cooldownMs;
    this.state = "CLOSED";
    this.failures = 0;
    this.nextProbeAt = 0;
  }

  canRequest(now = Date.now()) {
    if (this.state === "CLOSED") return true;
    if (this.state === "OPEN" && now >= this.nextProbeAt) {
      this.state = "HALF_OPEN";
      return true;
    }
    return false;
  }

  recordSuccess() {
    this.failures = 0;
    this.state = "CLOSED";
  }

  recordFailure(now = Date.now()) {
    this.failures += 1;
    if (this.state === "HALF_OPEN" || this.failures >= this.failureThreshold) {
      this.state = "OPEN";
      this.nextProbeAt = now + this.cooldownMs;
    }
  }
}
```

:::success
Open menolak panggilan baru dan satu probe sukses memulihkan Closed.
:::

![Ilustrasi tiga tahap circuit breaker dari kiri ke kanan: jembatan hijau tersambung lancar, jembatan amber terangkat terbuka memutus aliran, dan jembatan setengah terbuka yang meloloskan satu bola uji.](2026-12-09-sd6-isi-2-tiga-status-circuit-breaker-v1.webp)

## 3. Atur fallback di gateway {#s4}

### 3.1 Validasi kontrak model cadangan

Per 9 Desember 2026, Cloudflare Routing menyediakan Model aliases, Multi-provider routing, Dynamic routes dan Auto Router. Default order memilih urutan fallback; Smart routing memilih model secara otomatis per permintaan dan kembali ke urutan bawaan bila tidak bisa memeringkat. Dynamic routes mengarahkan cabang batas biaya ke fallback, sedangkan penolakan keras memakai Policies. Cocokkan tool calling dan structured output model cadangan dengan kontrak SD2.

[Cloudflare Routing](https://developers.cloudflare.com/ai-gateway/features/routing/), dicek 9 Desember 2026.

Proyek lokal, akun pemilik proyek, templat untuk disesuaikan.

```
# Example call to a Cloudflare AI Gateway model alias (Default order fallback)
# Replace placeholder URL and environment variable with your own gateway details
curl -sS "https://gateway.example.com/v1/chat/completions" \
  -H "Authorization: Bearer ${AI_API_KEY}" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "custom/support-fast",
    "messages": [
      {"role": "user", "content": "Explain how to reset a billing address."}
    ]
  }'
```

:::success
Alias dapat diganti tanpa mengubah kode pemanggil dan output cadangan lolos validasi skema.
:::

![Ilustrasi aplikasi di kiri terhubung lewat satu jalur ke hub AI Gateway di tengah yang bercabang ke model utama redup di atas, jalur model cadangan hijau aktif di tengah, dan jalur cadangan cache di bawah.](2026-12-09-sd6-isi-3-routing-fallback-gateway-v1.webp)

## 4. Rancang penurunan layanan bertahap {#s5}

### 4.1 Pertahankan fitur inti

Urutkan jalur normal, model cadangan, cache publik SD4 atau antrean SD5, lalu respons gagal terstruktur. Jangan menyajikan cache personal milik akun lain. Gunakan batas biaya A7 pada seluruh rute. Di lingkungan lokal, simulasikan respons lambat, 429 dengan Retry-After, serta 503 beruntun agar perilaku setiap jalur dapat diperiksa.

[Google SRE](https://sre.google/sre-book/addressing-cascading-failures/), dicek 9 Desember 2026.

:::success
Fitur non-AI tetap responsif dan tidak ada loop retry tanpa batas.
:::

## Checklist akhir {#s6}

:::checklist
- 0. Tetapkan anggaran waktu
- 1. Batasi retry dengan jitter
- 2. Tambahkan circuit breaker
- 3. Atur fallback di gateway
- 4. Rancang penurunan layanan bertahap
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
Bertindaklah sebagai pendamping system design untuk "Desain Tahan Gagal: Timeout, Retry, dan Fallback AI".
Buat berkas rancangan lokal dan jelaskan pilihan untuk pemula.

KONTEKS
- Dependensi eksternal: API model utama melalui gateway AI
- Timeout total: 30000 ms (simulasi)
- Retry maksimal: 2 retry (simulasi)
- Penyedia cadangan: backup-provider dengan fitur kompatibel (placeholder)
- Batas biaya: kuota token harian per akun, nilainya ditetapkan sebelum implementasi

ATURAN TETAP
- Perlakukan angka contoh trafik, durasi, batas dan biaya sebagai simulasi, bukan hasil pengukuran.
- Jangan meminta atau mencatat API key, password, token, atau IP produksi asli. Gunakan example.com.
- Jangan menjalankan perintah produksi, mengubah gateway nyata, atau menerapkan layanan. Buat templat lokal saja.
- Periksa dokumentasi resmi bertanggal sebelum memilih pengaturan penyedia. Jangan mengklaim sudah menguji.
- Kerjakan tepat satu langkah per giliran. Jelaskan keluarannya, lalu tunggu "lanjut".
- Bila nilai wajib belum ada, tanyakan sebelum memakainya. Konteks isian menggantikan parameter contoh; hitung ulang nilai yang bergantung padanya.

LANGKAH
0. Susun timeout-budget.json: contoh proxy 35000 ms, deadline aplikasi 30000 ms, connect 3000 ms, request 12000 ms, max_retries 2 dan backoff_cap_ms 4000. Semua angka contoh desain. Hitung sisa deadline untuk tiap panggilan.
1. Susun retry-with-jitter.js untuk operasi idempoten: retry 429, 502, 503, 504 dan timeout sementara; hentikan error permanen. Hormati Retry-After detik atau tanggal tanpa memotong jeda. Pakai allowRetry untuk budget bersama, deadline total dan full jitter dengan baseMs 300 serta capMs 4000.
2. Susun circuit-breaker.js dengan Closed, Open, Half-Open; contoh failureThreshold 5 dan cooldownMs 30000. Batasi probe Half-Open dan catat status HTTP gagal sebagai kegagalan.
3. Rancang alias custom/support-fast dengan primary-provider dan backup-provider. Bandingkan Default order, Multi-provider routing, Dynamic routes dan Auto Router dari dokumentasi bertanggal. Gunakan Policies untuk penolakan keras anggaran. Validasi tool calling dan structured output cadangan.
4. Susun tangga normal, model cadangan, cache publik atau antrean, lalu respons gagal terstruktur. Rancang simulasi lokal untuk lambat, 429 dan 503 beruntun, tanpa mengganggu fitur non-AI.

KELUARAN AKHIR
Berikan checklist langkah 0 sampai 4 berisi nama berkas, status rancangan, cara memeriksa, isian yang belum lengkap, dan metrik pertama yang perlu dipantau. Bedakan pemeriksaan yang direncanakan dari yang benar-benar dilakukan.
```
:::
:::
:::tab key="fill" label="Isi sendiri"

Ganti setiap `[ISI: ...]` dengan nilaimu sendiri, lalu salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Isian yang kamu kosongkan atau jawab “tidak tahu” akan ditanyakan agent. Setelah menempel, berikan teks artikelnya ke agent. Baca setiap usulan sebelum menyetujuinya.

| Isian | Contoh | Boleh kosong? |
|---|---|---|
| Dependensi eksternal | API model utama melalui gateway AI | Tidak |
| Timeout total | 30000 ms (simulasi) | Tidak |
| Retry maksimal | 2 retry (simulasi) | Tidak |
| Penyedia cadangan | backup-provider dengan fitur kompatibel (placeholder) | Tidak |
| Batas biaya | kuota token harian per akun, nilainya ditetapkan sebelum implementasi | Tidak |

Jangan isi password, token, atau key di isian mana pun.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Bertindaklah sebagai pendamping system design untuk "Desain Tahan Gagal: Timeout, Retry, dan Fallback AI".
Buat berkas rancangan lokal dan jelaskan pilihan untuk pemula.

KONTEKS
- Dependensi eksternal: [ISI: API atau layanan eksternal]
- Timeout total: [ISI: deadline keseluruhan dalam ms]
- Retry maksimal: [ISI: retry maksimal per request]
- Penyedia cadangan: [ISI: penyedia dan model cadangan]
- Batas biaya: [ISI: batas biaya atau token beserta periodenya]

ATURAN TETAP
- Perlakukan angka contoh trafik, durasi, batas dan biaya sebagai simulasi, bukan hasil pengukuran.
- Jangan meminta atau mencatat API key, password, token, atau IP produksi asli. Gunakan example.com.
- Jangan menjalankan perintah produksi, mengubah gateway nyata, atau menerapkan layanan. Buat templat lokal saja.
- Periksa dokumentasi resmi bertanggal sebelum memilih pengaturan penyedia. Jangan mengklaim sudah menguji.
- Kerjakan tepat satu langkah per giliran. Jelaskan keluarannya, lalu tunggu "lanjut".
- Bila nilai wajib belum ada, tanyakan sebelum memakainya. Konteks isian menggantikan parameter contoh; hitung ulang nilai yang bergantung padanya.

LANGKAH
0. Susun timeout-budget.json: contoh proxy 35000 ms, deadline aplikasi 30000 ms, connect 3000 ms, request 12000 ms, max_retries 2 dan backoff_cap_ms 4000. Semua angka contoh desain. Hitung sisa deadline untuk tiap panggilan.
1. Susun retry-with-jitter.js untuk operasi idempoten: retry 429, 502, 503, 504 dan timeout sementara; hentikan error permanen. Hormati Retry-After detik atau tanggal tanpa memotong jeda. Pakai allowRetry untuk budget bersama, deadline total dan full jitter dengan baseMs 300 serta capMs 4000.
2. Susun circuit-breaker.js dengan Closed, Open, Half-Open; contoh failureThreshold 5 dan cooldownMs 30000. Batasi probe Half-Open dan catat status HTTP gagal sebagai kegagalan.
3. Rancang alias custom/support-fast dengan primary-provider dan backup-provider. Bandingkan Default order, Multi-provider routing, Dynamic routes dan Auto Router dari dokumentasi bertanggal. Gunakan Policies untuk penolakan keras anggaran. Validasi tool calling dan structured output cadangan.
4. Susun tangga normal, model cadangan, cache publik atau antrean, lalu respons gagal terstruktur. Rancang simulasi lokal untuk lambat, 429 dan 503 beruntun, tanpa mengganggu fitur non-AI.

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

- [AWS Builders Library](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/), dicek 9 Desember 2026.
- [Google SRE](https://sre.google/sre-book/addressing-cascading-failures/), dicek 9 Desember 2026.
- [Martin Fowler: Circuit Breaker](https://martinfowler.com/bliki/CircuitBreaker.html), dicek 9 Desember 2026.
- [Cloudflare Routing](https://developers.cloudflare.com/ai-gateway/features/routing/), dicek 9 Desember 2026.
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), dicek 9 Desember 2026.

## Tanya jawab {#s9}

:::faq
? Mengapa retry tanpa jitter justru bisa memperparah gangguan API AI?
Menurut AWS Builders' Library dan Google SRE Book, retry bersifat egois karena menambah beban tepat saat layanan tujuan sedang lemah. Tanpa jitter acak, semua klien yang gagal bersamaan akan mencoba ulang di detik yang sama dan memicu gelombang badai trafik baru. Jika tiga lapisan masing-masing melakukan tiga kali retry (4 upaya per lapisan), satu permintaan bisa membesar hingga 64 kali lipat.

? Error HTTP mana yang aman di-retry dan mana yang harus langsung berhenti?
Retry hanya masuk akal untuk kegagalan sementara seperti timeout jaringan, `429 Too Many Requests` (hormati header `Retry-After`), dan `503 Service Unavailable`, serta hanya pada operasi yang idempoten sesuai RFC 9110. Kesalahan klien seperti `400`, `401`, `403`, atau `422` tidak akan membaik jika diulang dan wajib langsung dihentikan tanpa menghabiskan kuota retry.

? Apa fungsi circuit breaker jika aplikasi sudah punya timeout dan retry?
Timeout dan retry melindungi satu permintaan, tetapi ketika penyedia model benar-benar down, ribuan permintaan tetap akan menunggu hingga timeout dan menghabiskan koneksi atau memori server. Circuit breaker memutus jalur lebih cepat saat tingkat kegagalan melewati ambang (`Open`), lalu menguji pulihnya layanan secara bertahap lewat status `Half-Open` sebelum kembali ke `Closed`.

? Bagaimana cara mengatur fallback model di Cloudflare AI Gateway per 9 Des 2026?
Per 9 Des 2026, fitur fallback Cloudflare AI Gateway berada di bawah menu Routing melalui empat jalur: Model aliases dengan mode Default order (`custom/nama-alias`), Multi-provider routing yang aktif otomatis untuk gateway baru mulai 9 Des 2026, Dynamic routes (`dynamic/nama-rute`) dengan node Rate Limit dan Budget Limit, serta Auto Router tanpa mengubah kode aplikasi.
:::
