---
title: Pilih Cloud API atau Model Lokal
lead: Putuskan Cloud API atau model lokal dengan hitungan nyata: kebutuhan VRAM, titik impas biaya perangkat, syarat privasi, dan pola hybrid yang realistis.
heroAlt: Ilustrasi porselen dan kaca timbangan seimbang dengan awan berisi simpul jaringan di satu sisi dan mesin mini di sisi lain.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke G4
nextText: Setelah memilih tempat model berjalan, lanjut ke G4: Pilih dan Amankan Gateway AI.
nextBtn: Baca G4
nextHref: slug:choose-and-secure-an-ai-gateway
---

:::quick
## Ringkasan cepat

1. Model lokal tidak gratis: hitung biaya perangkat, VRAM, dan listrik, bukan hanya harga API yang dihindari.
2. Untuk bobot 4-bit, kira-kira 0,6 GB per miliar parameter, ditambah minimal 2 GB untuk KV cache dan overhead runtime.
3. Pakai pola hybrid: model kecil di perangkat yang sudah kamu punya untuk tugas rutin dan sensitif, Cloud API untuk penalaran berat.
:::

Banyak orang menganggap model lokal pasti lebih hemat. Kadang benar, sering tidak. Artikel ini memberi aturan hitung yang bisa kamu pakai sebelum membeli perangkat keras. Semua angka dan nama alat di bawah dicek pada 17 Des 2026 dan cepat berubah, jadi cek halaman resmi di bagian sumber sebelum membeli GPU. Untuk dasar harga token, baca dulu [G1](slug:understand-ai-token-pricing-and-estimate-costs).

## Mitos "model lokal itu gratis" {#s1}

Menjalankan model sendiri berarti kamu menggantikan tagihan token dengan tiga biaya lain:

- **Perangkat:** GPU atau mesin dengan memori besar, atau waktu pakai laptop yang sudah ada.
- **Memori:** bobot model plus KV cache yang tumbuh sesuai panjang konteks dan jumlah permintaan paralel.
- **Listrik dan perawatan:** daya, pembaruan runtime, dan waktu kamu.

Bila kamu sudah punya laptop berRAM 16 sampai 32 GB atau GPU 24 GB untuk kerja harian, biaya tambahan mencoba model lokal mendekati biaya listrik saja. Bila harus membeli perangkat baru khusus untuk ini, hitungannya sangat berbeda.

## Peta kebutuhan VRAM dan mesin lokal {#s2}

Dicek 18 Des 2026. Bobot kuantisasi 4-bit `Q4_K_M` kira-kira 0,6 GB per miliar parameter (perkiraan umum). Tambahkan minimal 2 GB untuk KV cache dan overhead runtime. Perkiraan umum, bukan angka resmi (cek ukuran berkas GGUF di halaman model). Peta praktis dengan seluruh model dimuat ke GPU:

| VRAM / memori | Kelas model (`Q4_K_M`) |
|---|---|
| 8 GB | 7B sampai 9B, konteks 16K sampai 32K |
| 16 GB | 14B sampai 20B, konteks 32K ke atas |
| 24 GB (misalnya RTX 3090 atau 4090) | dense 27B sampai 32B, atau MoE sekitar 35B |
| 64 GB ke atas (unified memory atau multi-GPU) | kelas 70B ke atas |

Model Mixture-of-Experts tetap butuh memori sesuai **total parameter**, walau kecepatannya mengikuti parameter aktif.

![Anak tangga kaca amber berlabel 8 GB = 7B-9B, 16 GB = 14B-20B, 24 GB = 27B-32B, dan 64 GB+ = 70B+, dengan chip kecil di sampingnya.](biaya3-2.webp)

### Pilih mesin sesuai tujuan

- **Ollama:** paling mudah untuk laptop dan pengembangan solo. Mendukung NVIDIA (CUDA), AMD (ROCm), dan Apple Silicon. Sejak v0.15.5 Ollama memilih konteks bawaan menurut VRAM: di bawah 24 GiB 4k, 24 sampai 48 GiB 32k, 48 GiB ke atas 256k. Untuk agen atau coding, atur minimal 64.000 token (angka bisa berubah, cek catatan rilis Ollama). Perkiraan: overhead pembungkus sekitar 10 sampai 20% lebih lambat daripada `llama.cpp` yang disetel.
- **`llama.cpp`:** paling efisien untuk inferensi lokal langsung, hybrid CPU dan GPU, Apple Silicon, serta Vulkan, Metal, dan CUDA. Kuantisasi KV cache (`-ctk q8_0 -ctv q8_0`) memakai sekitar setengah memori KV dibanding f16 (angka dari FAQ Ollama; cek dukungan Flash Attention untuk model kamu).
- **vLLM:** cocok untuk server dengan banyak pengguna serentak. Ia berjalan di NVIDIA (CUDA) dan juga AMD (ROCm), serta beberapa platform lain. PagedAttention mengelola KV cache agar throughput konkuren lebih tinggi. vLLM memakai memori GPU untuk bobot, aktivasi, dan KV cache. Atur `gpu_memory_utilization` bila GPU dipakai bersama proses lain. Kebutuhan VRAM tergantung model dan jumlah permintaan serentak, jadi uji dulu.

![Tiga kartu porselen berdiri berlabel OLLAMA (EASY), LLAMA.CPP (FAST LOCAL), dan VLLM (MULTI-USER), masing-masing dengan ikon kaca amber.](biaya3-3.webp)

## Empat kondisi saat model lokal benar-benar menang {#s3}

1. Data terikat aturan kerahasiaan ketat, atau jaringan tertutup dan offline.
2. Volume panggilan sangat tinggi dan berulang untuk tugas sederhana yang cukup ditangani model 8B sampai 32B.
3. Kamu butuh biaya tetap yang bisa diprediksi, tanpa fluktuasi tagihan token.
4. Kamu bereksperimen offline dan tidak ingin terhalang batas laju.

## Kapan Cloud API jauh lebih hemat dan pola hybrid {#s4}

Titik impas dihitung dari biaya perangkat dibagi penghematan bersih per bulan. Contoh ilustratif: GPU $1.500 untuk menghindari tagihan $30 per bulan, dengan listrik $10 per bulan, butuh 75 bulan untuk impas. Bila listrik diabaikan, hitungannya 50 bulan. Keduanya belum memasukkan depresiasi.

**Tempat dan akun: laptop atau server lokal, proyek Node.js milikmu.** Fungsi ini hanya menghitung, tidak memanggil API.

```js
export function estimateBreakEvenMonths(hardwareUsd, monthlyCloudUsd, monthlyPowerUsd = 10) {
  const netMonthlySaving = monthlyCloudUsd - monthlyPowerUsd;
  if (netMonthlySaving <= 0) return Infinity;
  return Number((hardwareUsd / netMonthlySaving).toFixed(1));
}
```

Perkiraan: bila belanja cloud di bawah $50 sampai $100 per bulan dan tidak ada kewajiban offline, Cloud API hampir selalu lebih murah secara total daripada membeli GPU baru. Titik impas mulai menarik saat belanja cloud rutin menembus ratusan dolar per bulan untuk beban kerja yang cukup dilayani model 8B sampai 32B.

Opini: pola hybrid paling masuk akal. Jalankan model lokal kecil untuk klasifikasi, ekstraksi data pribadi, atau percobaan di laptop yang sudah kamu miliki. Arahkan penalaran berat dan kode kompleks ke Cloud API, setelah data pribadi disamarkan.

![Jalur emas dari kotak router: dari SENSITIVE / SIMPLE ke server berlabel LOCAL MODEL, dan dari COMPLEX REASONING ke awan kaca berlabel CLOUD API.](biaya3-4.webp)

### Cara memeriksa keputusanmu

1. Tulis tagihan Cloud API bulanan dari laporan biaya ([G2](slug:track-ai-usage-and-set-spending-caps)) dan harga perangkat yang harus dibeli, atau isi 0 bila sudah punya.
2. Jalankan fungsi di atas, lalu bandingkan hasilnya dengan umur pakai wajar perangkat.
3. Cek apakah model 8B sampai 32B memenuhi kualitas yang kamu butuhkan pada 20 contoh tugas nyatamu sebelum membeli apa pun.

## Catatan yang mengubah keputusan {#s5}

- Efisiensi model open-weight kecil, harga GPU konsumen, dan tarif model mini Cloud API (contoh pembanding: $0,10 input dan $0,50 output per juta token) terus berubah. Hitung ulang titik impas sebelum membeli perangkat mahal.
- Ukuran memori di tabel adalah patokan. Konteks panjang dan banyak permintaan paralel menambah KV cache, jadi sisakan ruang.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 17 Des 2026).

- [docs.ollama.com](https://docs.ollama.com/)
- [github.com/ollama/ollama](https://github.com/ollama/ollama)
- [github.com/ggml-org/llama.cpp](https://github.com/ggml-org/llama.cpp)
- [docs.vllm.ai](https://docs.vllm.ai/en/latest/)
- [developers.openai.com: pricing](https://developers.openai.com/api/docs/pricing)

## Tanya jawab {#faq}

:::faq
? Berapa minimal VRAM untuk menjalankan model lokal 8B atau 32B?
Sebagai patokan untuk kuantisasi 4-bit Q4_K_M, kalikan jumlah miliar parameter dengan sekitar 0,6 GB, lalu tambahkan ruang untuk KV cache dan sistem. Model kelas 7B sampai 9B biasanya nyaman di GPU 8 GB, sedangkan model dense 27B sampai 32B membutuhkan sekitar 24 GB untuk konteks sedang.
? Kapan membeli GPU sendiri lebih murah daripada Cloud API?
Membeli GPU khusus masuk akal bila pemakaianmu tinggi dan konsisten, dengan tagihan cloud ratusan dolar per bulan, dan model open-weight 8B sampai 32B sudah cukup bagus untuk tugasmu. Bila tagihan API hanya $20 sampai $30 per bulan, GPU $1.500 butuh bertahun-tahun untuk impas.
? Apa beda Ollama, llama.cpp, dan vLLM?
Ollama paling praktis untuk pengguna tunggal di laptop atau server pribadi. llama.cpp memberi kontrol lebih dan efisiensi lebih tinggi di CPU, Apple Silicon, dan berbagai GPU. vLLM dirancang untuk server (NVIDIA atau AMD) yang melayani banyak pengguna serentak dengan throughput tinggi lewat PagedAttention.
? Bagaimana menerapkan pendekatan hybrid lokal dan cloud?
Jalankan tugas sensitif, pengindeksan, atau ekstraksi sederhana di model lokal kecil pada mesin yang sudah kamu punya. Kirim hanya permintaan rumit, penulisan kode besar, atau analisis banyak langkah ke Cloud API setelah data pribadi disamarkan. Pola ini menjaga privasi sekaligus menekan biaya bulanan.
:::
