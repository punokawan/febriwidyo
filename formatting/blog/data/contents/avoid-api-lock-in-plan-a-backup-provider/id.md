---
title: Jangan Terkunci Satu API: Siapkan Cadangan Penyedia
lead: Cara menghindari vendor lock-in API AI: pisahkan adaptor model, cek batas kompatibilitas OpenAI SDK di Gemini dan Claude, serta siapkan fallback aman.
heroAlt: Ilustrasi porselen kubus aplikasi dengan dua pipa kaca melewati satu adaptor, tuas pengalih, dan dua jalur menuju server utama berbintang dan server cadangan berperisai.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke F9
nextText: Setelah jalur cadangan siap, lanjut ke F9: Prompt Caching: Kapan Menghemat dan Kapan Tidak.
nextBtn: Baca F9
nextHref: slug:prompt-caching-when-it-saves-money-and-when-it-does-not
---

:::quick
## Ringkasan cepat

1. Bungkus semua panggilan model dalam satu modul adaptor tipis, dan simpan nama model serta base URL di variabel lingkungan.
2. Lapisan kompatibilitas OpenAI SDK di Gemini dan Claude punya batas. Untuk Claude, Anthropic menyebutnya untuk pengujian dan perbandingan, bukan produksi jangka panjang.
3. Sebelum mengandalkan cadangan, uji 5 sampai 10 prompt pentingmu di penyedia itu: format JSON, timeout, dan batas biaya.
:::

Saat satu penyedia gangguan atau menaikkan harga, aplikasi kecil yang memanggil SDK-nya di puluhan berkas akan lumpuh. Panduan ini memberi pola kode yang ringan agar pindah penyedia cukup mengganti konfigurasi. Detail gateway OpenRouter ada di [F2](slug:model-gateways-openrouter-pros-and-cons). Semua fakta penyedia dicek pada 17 Des 2026 dan cepat berubah.

## Tiga tanda kodemu sudah terkunci {#s1}

1. **SDK penyedia dipanggil langsung di banyak berkas.** Mengganti penyedia berarti menyunting semuanya.
2. **Bergantung pada fitur eksklusif.** Contohnya tool bawaan sisi server, prompt yang disimpan di penyedia, atau format reasoning khusus. OpenAI menghentikan `/v1/prompts` dan objek prompt yang bisa dipakai ulang pada 30 Nov 2026 (diumumkan 3 Jun 2026) dan menyarankan kamu memindahkan prompt ke kode aplikasimu sendiri (dokumentasi OpenAI, dicek 18 Des 2026).
3. **Nama model tertanam di kode.** Nama model dan base URL belum dipisah ke `.env`.

![Diagram perbandingan Tanpa Adaptor, kode kusut memanggil penyedia dari banyak berkas, dan Adaptor Tipis, satu pintu keluar ke penyedia A atau B.](t14-2.webp)

## Pola adaptor tipis dengan variabel lingkungan dan fallback {#s2}

Letakkan seluruh panggilan AI dalam satu modul, misalnya `llmClient.js`. Modul itu menerima input standar (`system`, `user`, `jsonSchema`) dan menormalisasi respons menjadi teks plus jumlah token. Simpan semua prompt sebagai teks di repositori Git milikmu.

**Tempat dan akun: server atau laptop, proyek Node.js milikmu, file `.env` yang tidak masuk Git.** Contoh ini membaca dua penyedia dari variabel lingkungan. Isi nilainya sendiri dan jangan menuliskan kunci asli di kode.

```js
const providers = [
  { name: "utama", baseUrl: process.env.LLM_BASE_URL, apiKey: process.env.LLM_API_KEY, model: process.env.LLM_MODEL, timeoutMs: 15000 },
  { name: "cadangan", baseUrl: process.env.LLM_BACKUP_BASE_URL, apiKey: process.env.LLM_BACKUP_API_KEY, model: process.env.LLM_BACKUP_MODEL, timeoutMs: 15000 },
];
```

Fungsi berikut mencoba penyedia secara berurutan dengan batas waktu, dan hanya cocok untuk endpoint yang mengikuti format Chat Completions.

```js
export async function generateWithFallback(prompt, providers) {
  const errors = [];
  for (const p of providers) {
    try {
      const res = await fetch(`${p.baseUrl.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${p.apiKey}`
        },
        body: JSON.stringify({ model: p.model, messages: [{ role: "user", content: prompt }], max_tokens: 400 }),
        signal: AbortSignal.timeout(p.timeoutMs || 15000)
      });
      if (!res.ok) throw new Error(`${p.name} HTTP ${res.status}`);
      const data = await res.json();
      return { provider: p.name, text: data.choices?.[0]?.message?.content || "" };
    } catch (err) {
      errors.push(`${p.name}: ${err.message}`);
    }
  }
  throw new Error(`All providers failed: ${errors.join("; ")}`);
}
```

Untuk fallback otomatis lintas penyedia dengan retry dan cooldown, LiteLLM Router mendukung fallback lintas deployment dan cooldown saat error berulang. Gateway terkelola dibahas di F2. Opini: untuk alat pribadi atau proyek belajar, pindah manual lewat variabel lingkungan sering lebih aman karena mencegah lonjakan biaya atau mutu yang tidak terlihat. Fallback otomatis lebih masuk akal untuk bot atau alur terjadwal yang harus selalu menjawab, asalkan cadangannya sudah lolos uji JSON dan punya batas biayanya sendiri (lihat [F13](slug:set-api-spending-caps-and-usage-alerts)).

## Jebakan lapisan kompatibilitas OpenAI SDK {#s3}

Mengganti `base_url` OpenAI SDK terlihat seperti jalan pintas. Per 17 Des 2026, dokumentasi resmi menyebut batas berikut.

| | Gemini | Claude |
|---|---|---|
| Base URL | `https://generativelanguage.googleapis.com/v1beta/openai/` dengan `GEMINI_API_KEY` | `https://api.anthropic.com/v1/` |
| Peruntukan | Mendukung Chat Completions, structured outputs, dan Batch API | Untuk pengujian dan perbandingan, bukan produksi jangka panjang |
| Yang perlu diwaspadai | Pada Gemini 3 dan 4, reasoning tidak bisa dimatikan dengan `reasoning_effort` bernilai `none`. Saran: pada model yang berpikir, token berpikir ikut memakai batas output, jadi atur batas output cukup besar dan uji sendiri. | Prompt caching tidak didukung. `reasoning_effort` dan flag `strict` pada tools diabaikan. `response_format` hanya menerima `json_schema` dengan `strict: true`, nilai `json_object` atau `text` membuat error 400. Responses API tidak didukung. |

Untuk produksi di Claude, Anthropic menyarankan SDK atau Messages API resmi, jadi adaptor tipismu sebaiknya memanggil Messages API untuk penyedia itu.

![Tabel visual matriks dukungan fitur lapisan kompatibilitas OpenAI SDK untuk Gemini, Claude, dan SDK native, dengan tanda centang dan peringatan kuning.](t14-3.webp)

## Daftar uji pindah penyedia dalam 15 menit {#s4}

Perkiraan: menulis satu modul adaptor tipis sejak awal biasanya menambah sekitar 30 sampai 60 menit kerja, tetapi menghemat berhari-hari refaktor saat penyedia utama gangguan. Setelah adaptor jadi, jalankan daftar ini pada penyedia cadangan.

1. **Konfigurasi:** ganti `LLM_BASE_URL`, `LLM_API_KEY`, dan `LLM_MODEL` ke penyedia cadangan. Aplikasi harus jalan tanpa mengubah kode.
2. **Skema JSON:** jalankan 5 sampai 10 prompt penting dan periksa bahwa keluarannya tetap JSON valid sesuai skemamu.
3. **Timeout:** pastikan panggilan putus sesuai `timeoutMs`, bukan menggantung.
4. **Batas biaya:** pasang batas keras dan alarm di penyedia cadangan sebelum dipakai.

![Alur empat langkah daftar uji pindah penyedia dalam 15 menit: variabel lingkungan, skema JSON, timeout, dan batas biaya.](t14-4.webp)

Setelah semuanya lolos, pindah darurat cukup mengganti konfigurasi.

## Catatan yang mengubah keputusan {#s5}

- Dukungan parameter pada lapisan kompatibilitas Gemini dan Claude terus berubah mengikuti versi model baru. Selalu uji respons JSON dan pemanggilan tool pada penyedia cadangan sebelum dianggap siap.
- Simpan semua prompt di repositori milikmu dan hindari fitur eksklusif penyedia untuk fungsi inti aplikasi kecil.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 17 Des 2026).

- [aistudio.google.com: OpenAI compatibility](https://aistudio.google.com/docs/openai)
- [platform.claude.com: OpenAI SDK compatibility](https://platform.claude.com/docs/en/cli-sdks-libraries/libraries/openai-sdk)
- [developers.openai.com: deprecations](https://developers.openai.com/api/docs/deprecations)
- [docs.litellm.ai: routing](https://docs.litellm.ai/docs/routing)

## Tanya jawab {#faq}

:::faq
? Apakah cukup mengganti base_url OpenAI SDK untuk pindah ke Claude di produksi?
Tidak disarankan untuk produksi. Dokumentasi resmi Anthropic menyatakan lapisan kompatibilitas OpenAI SDK ditujukan untuk pengujian dan perbandingan, bukan penggunaan jangka panjang. Lewat lapisan ini prompt caching tidak didukung, reasoning_effort diabaikan, dan flag strict pada tools diabaikan sehingga JSON tool tidak dijamin sesuai skema. response_format hanya menerima json_schema dengan strict: true, sedangkan json_object atau text membuat error 400. Responses API juga tidak didukung, jadi pakai Chat Completions. Karena itu produksi sebaiknya tetap memakai adaptor yang memanggil Messages API resmi Claude.
? Apa batasan utama saat memakai endpoint kompatibel OpenAI milik Gemini?
Endpoint kompatibel OpenAI di Google Gemini mendukung Chat Completions, structured outputs, dan Batch API, tetapi tetap memiliki perbedaan perilaku. Pada Gemini 3 dan 4, fitur reasoning tidak bisa dimatikan dengan reasoning_effort none, dan pada model yang berpikir, token berpikir ikut memakai batas output, jadi atur batas output cukup besar dan uji sendiri (ini saran, bukan kutipan dokumentasi).
? Bagaimana cara tercepat menyiapkan cadangan penyedia tanpa menambah kerumitan besar?
Buat satu berkas adaptor tunggal yang menangani semua panggilan LLM di aplikasimu, simpan nama model dan base URL di variabel lingkungan, lalu simpan semua prompt sebagai teks di repositori Git. Uji 5 sampai 10 contoh prompt penting pada penyedia cadangan agar perpindahan darurat cukup mengganti konfigurasi.
? Kapan sebaiknya memakai fallback otomatis dibanding pindah penyedia secara manual?
Fallback otomatis berguna untuk layanan yang harus selalu menjawab, seperti bot layanan pelanggan atau alur kerja terjadwal, asalkan penyedia cadangan sudah lolos uji format JSON dan batas biaya. Untuk alat pribadi atau proyek belajar, perpindahan manual lewat variabel lingkungan sering lebih aman karena mencegah tagihan tak terduga.
:::
