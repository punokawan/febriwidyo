---
title: Peta Dasar System Design untuk Pemula AI dan Builder
lead: Pelajari peta dasar system design untuk aplikasi dan agent AI: komponen inti, simulasi kapasitas VPS, latensi p95, dan target SLO awal sebelum memecah server.
heroAlt: Robot dengan laptop menghadap gerbang hijau, rak server dengan pengukur berjarum, penyimpanan data, dan cip AI.
ctaTitle: Rancangannya sudah rapi?
ctaText: Cocokkan hasilmu dengan checklist akhir sebelum lanjut ke SD2.
ctaBtn: Buka checklist
ctaHref: #s6
nextTitle: Lanjut ke SD2
nextText: Setelah checklist lengkap, lanjut ke SD2: Desain API, Kontrak Data, dan Idempotency untuk Agent AI.
nextBtn: Cek daftar periksa
nextHref: #s6
---

:::quick
## Ringkasan cepat
1. Mulai dari arsitektur paling sederhana yang bisa berjalan stabil di satu VPS, bukan langsung memecah ke banyak server.
2. Petakan sistem menjadi lima komponen inti: pintu masuk (ingress), aplikasi/orkestrator, penyimpanan data, pemanggilan model/tool eksternal, dan pemantauan.
3. Bedakan workflow tetap dari agent dinamis karena loop agent memperbesar variasi latensi dan konsumsi token.
4. Ukur beban memakai permintaan per detik (RPS) puncak, persentil latensi p95, dan anggaran token bulanan, bukan hanya angka rata-rata.
5. Catat target SLO awal dan keputusan arsitektur dalam ADR singkat agar batas kapan VPS perlu dipecah terlihat jelas dari data.
:::

Serial A menyiapkan mesin. Serial B membahas perilaku aplikasi saat beban, data, dan panggilan AI bertambah. Mulai dari rancangan lokal, lalu pilih perubahan yang dibutuhkan proyekmu.

## 0. Inventarisasi tumpukan yang sudah kamu jalankan {#s1}

### 0.1 Catat profil sistem saat ini sebelum menggambar diagram

Mengetahui komponen aktif, titik masuk trafik, dan ketergantungan eksternal mencegah kamu merancang solusi untuk masalah yang belum ada.

Catat hanya komponen yang sudah berjalan. Spesifikasi contoh adalah placeholder yang perlu diganti.

:::command title="Laptop lokal, akun pemilik proyek, berkas rancangan, bukan perintah shell"
```
# Current system inventory (replace placeholders with your actual stack)
App name: starter-app (example.com)
Runtime host: 1 VPS (example spec: 2 vCPU, 4 GB RAM, 80 GB SSD)
Ingress layer: Caddy reverse proxy on ports 80/443 -> 127.0.0.1:3000
App layer: Web API (systemd or container) + optional AI workflow/bot
Data layer: Local file or single database + off-site encrypted backup
External dependencies: Third-party AI model API, email/webhook provider
Traffic type: Public web users + internal automation
```
:::

:::success
Seluruh komponen yang benar-benar berjalan saat ini tercatat dalam satu kartu ringkas tanpa menambahkan layanan yang belum dipakai.
:::

## 1. Petakan lima komponen inti aplikasi dan agent AI {#s2}

### 1.1 Gambar diagram alur permintaan di satu VPS

Diagram satu halaman memperlihatkan titik mana yang menerima trafik langsung, titik mana yang menunggu jaringan luar, dan titik mana yang rawan menjadi antrean.

Pisahkan tanggung jawab ingress, aplikasi, penyimpanan, panggilan AI eksternal, serta pemantauan dan backup. Telusuri satu permintaan dari awal sampai respons.

:::command title="Laptop lokal, akun pemilik proyek, berkas rancangan, bukan perintah shell"
```
flowchart LR
  User["Client / Browser (example.com)"] --> Ingress["1. Ingress: Caddy HTTPS (443)"]
  Ingress --> App["2. App / Orchestrator (127.0.0.1:3000)"]
  App --> Storage["3. Local Storage / Database"]
  App --> AI["4. External AI Model API & Tools"]
  App --> Logs["5. Logs, Metrics & Off-site Backup"]
```
:::

:::success
Kamu bisa menunjuk alur satu permintaan dari pengguna hingga kembali menjadi respons, dan melihat dengan jelas bahwa panah menuju API model AI keluar melewati jaringan eksternal dengan latensi jauh lebih panjang daripada pembacaan disk lokal.
:::

### 1.2 Tentukan apakah fitur AI memakai pola workflow atau agent

Rujukan: [Anthropic Engineering](https://www.anthropic.com/engineering/building-effective-agents), dicek 9 Desember 2026.

Merujuk Anthropic Engineering (terbit 19 Des 2024, dicek 9 Des 2026), memilih workflow tetap untuk tugas terstruktur menjaga latensi dan biaya tetap dapat diprediksi, sementara pola agent dinamis hanya dipakai bila langkah penyelesaian tidak bisa ditentukan di awal.

Workflow mengikuti jalur kode yang sudah ditentukan; agent memberi model kendali untuk memilih langkah dan tool secara dinamis. Mulai dengan satu panggilan model bila itu sudah menyelesaikan tugas.

:::success
Setiap fitur AI di aplikasimu memiliki label jelas apakah cukup berupa satu panggilan LLM, workflow tetap, atau benar-benar membutuhkan agent dinamis.
:::

![Ilustrasi lima komponen inti arsitektur satu VPS: gerbang ingress, blok aplikasi di tengah, tabung penyimpanan lokal, bola layanan AI eksternal di luar server, dan panel pemantauan.](2026-12-09-sd1-isi-1-lima-komponen-arsitektur-v2.webp)

## 2. Lakukan simulasi kapasitas awal: RPS, p95, dan anggaran token {#s3}

### 2.1 Hitung simulasi RPS rata-rata, RPS puncak, dan latensi p95

Rujukan: [Google SRE Book](https://sre.google/sre-book/service-level-objectives/), dicek 9 Desember 2026.

Merujuk Google SRE Book (dicek 9 Des 2026), angka rata-rata per hari atau per menit dapat menyembunyikan lonjakan permintaan sesaat (burst) serta ekor panjang latensi yang membuat pengguna merasa aplikasi lambat.

Simulasi saja: 1000 pengguna dengan 20 permintaan menghasilkan 20000 permintaan/hari. Pengali puncak 10x memberi sekitar 2.3 RPS, dibulatkan menjadi 3. Durasi skenario 0.2 s dan 6.0 s menghasilkan perkiraan 0.6 dan 18 permintaan serentak. Little's Law memakai waktu tinggal rata-rata; substitusi p95 di sini hanya pendekatan perencanaan, bukan hasil pengukuran p95 konkurensi atau bukti kapasitas VPS.

:::command title="Laptop lokal, akun pemilik proyek, berkas rancangan, bukan perintah shell"
```
# CAPACITY SIMULATION (placeholder numbers for practice, not real benchmarks)
# Step A: Estimate daily volume and peak burst
daily_active_users   = 1000        # placeholder users/day
requests_per_user    = 20          # placeholder HTTP requests/user/day
total_daily_requests = 20000       # 1000 * 20

# Average RPS across 86,400 seconds/day
avg_rps = 20000 / 86400            # ~0.23 RPS

# Peak burst assumption (example: 10x daily average during busy hour)
peak_multiplier = 10               # placeholder burst factor
peak_rps        = 0.23 * 10        # ~2.3 RPS (~3 RPS rounded up)

# Step B: Estimate concurrent in-flight requests using Little's Law (L = lambda * W)
# Case 1: Standard web API endpoint (p95 latency = 0.2 seconds)
web_concurrency = 3 * 0.2          # ~0.6 concurrent requests (planning scenario only)

# Case 2: Synchronous AI endpoint (p95 latency = 6.0 seconds)
ai_concurrency  = 3 * 6.0          # ~18 concurrent open connections waiting on AI API
```
:::

:::success
Angka simulasi dapat diganti, dan dampak durasi panggilan AI pada permintaan serentak bisa dijelaskan.
:::

### 2.2 Hitung simulasi konsumsi token dan batas biaya bulanan

Pada aplikasi AI, hambatan pertama sering kali bukan CPU VPS, melainkan batas laju (rate limit) dan biaya token API model yang tumbuh berlipat saat agent melakukan beberapa putaran pemanggilan.

Angka ini simulasi, bukan harga model. Kalikan 90000000 token input dan 22500000 token output per 30 hari dengan tarif resmi model pilihanmu, lalu bandingkan dengan batas biaya A7.

:::command title="Laptop lokal, akun pemilik proyek, berkas rancangan, bukan perintah shell"
```
# TOKEN BUDGET SIMULATION (placeholder numbers; check your provider's current pricing)
ai_tasks_per_day        = 500      # placeholder AI tasks/day
llm_calls_per_task      = 3        # example: 1 for single call, 3-5 for agent loop
avg_input_tokens_call   = 2000     # placeholder prompt + context tokens/call
avg_output_tokens_call  = 500      # placeholder output tokens/call

daily_llm_calls         = 500 * 3               # 1,500 calls/day
daily_input_tokens      = 1500 * 2000           # 3,000,000 input tokens/day
daily_output_tokens     = 1500 * 500            # 750,000 output tokens/day

monthly_input_tokens    = 3000000 * 30          # 90,000,000 input tokens/month
monthly_output_tokens   = 750000 * 30           # 22,500,000 output tokens/month
# Next action: multiply monthly tokens by your chosen provider's rate per 1M tokens
# and compare against the hard spending cap set in A7.
```
:::

:::success
Kamu mendapatkan estimasi panggilan API harian dan total token bulanan sebelum meluncurkan fitur, serta melihat seberapa besar pengali `llm_calls_per_task` menggandakan tagihan apabila loop agent tidak dibatasi.
:::

![Perbandingan visual dua pola kerja AI: jalur lurus berurutan di kiri menggambarkan workflow stabil, sedangkan jalur bercabang melingkar dengan antrean bola di kanan menggambarkan loop agent dengan latensi bervariasi.](2026-12-09-sd1-isi-2-workflow-vs-agent-ekor-latensi-v2.webp)

## 3. Tetapkan target SLI/SLO awal dan kenali empat tanda batas satu VPS {#s4}

### 3.1 Susun tabel SLI dan SLO awal yang realistis

Beberapa indikator yang mewakili pengalaman pengguna memberi patokan terukur untuk menilai keandalan.

SLI adalah indikator terukur, SLO adalah targetnya, dan SLA adalah perjanjian dengan konsekuensi. Semua target di bawah adalah contoh. Rasio permintaan berhasil dan durasi henti memakai penyebut berbeda; keberhasilan 99.5% permintaan tidak langsung berarti jatah durasi henti.

:::command title="Laptop lokal, akun pemilik proyek, berkas rancangan, bukan perintah shell"
```
# Starter SLI / SLO sheet (example targets; adjust to your users' expectations)
Service: starter-app (https://example.com)

1. Availability (Web API)
   - SLI: Fraction of well-formed HTTP requests returning non-5xx responses
   - Starter SLO: >= 99.5% over a rolling 30-day window

2. Latency (Standard Web Endpoints)
   - SLI: Server-side response time measured at reverse proxy / app
   - Starter SLO: p95 latency <= 300 ms over 5-minute windows

3. Latency (AI Workflow / Agent Endpoints)
   - SLI: Time to first token or total job completion time
   - Starter SLO: p95 completion <= 10 s for single-step workflow (or async status update)

4. Error Rate & Budget Guardrail (AI Calls)
   - SLI: Fraction of AI tasks failing after retries + daily spend vs cap
   - Starter SLO: Task failure rate < 2% and zero uncapped daily spend overruns
```
:::

:::success
Kamu punya minimal 3 indikator SLI dengan angka target SLO awal yang jelas dan realistis (bukan 100%), serta tahu cara membedakannya dari SLA (kontrak dengan kompensasi/penalti bila meleset).
:::

### 3.2 Kenali empat tanda satu VPS mulai perlu dipecah

Merujuk prinsip arsitektur evolusioner di AWS Well-Architected Framework (diperbarui 16 Nov 2026), memecah server sebaiknya dipicu oleh bukti metrik nyata, bukan sekadar mengikuti tren.

Bandingkan pengamatan nyata dengan tabel berikut sebelum menambah server. Persentase dalam ADR adalah contoh pemicu evaluasi, bukan batas perangkat keras yang berlaku umum.

| Sinyal | Keputusan berikutnya |
|---|---|
| CPU/RAM terus jenuh saat puncak | Rapikan dulu, lalu evaluasi scale-up atau SD8 |
| Permintaan HTTP menunggu AI | Antrean dan worker (SD5), cache dan rate limit (SD4) |
| Penulisan database lokal mengantre | Tinjau SQLite atau PostgreSQL (SD3) |
| Perlu tetap tersedia saat host mati | Banyak node dan health check (SD8) |

:::success
Kamu bisa menilai kondisi VPS saat ini terhadap empat tanda di atas dan menunda migrasi rumit bila keempat tanda belum muncul.
:::

![Ilustrasi satu server VPS dikelilingi empat pengukur beban yang salah satunya mendekati zona amber, dengan jalur bertahap menuju komponen terpisah di sisi kanan.](2026-12-09-sd1-isi-3-empat-tanda-batas-vps-v2.webp)

## 4. Catat keputusan arsitektur dalam ADR satu halaman {#s5}

### 4.1 Tulis Architecture Decision Record (ADR) pertama proyekmu

Rujukan: [AWS Well-Architected](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html), dicek 9 Desember 2026.

Merujuk AWS Well-Architected Framework (diperbarui 16 Nov 2026), mencatat konteks dan alasan keputusan arsitektur dalam dokumen ringan membantu kamu atau tim kecil mengingat mengapa satu VPS dipilih sekarang dan syarat apa yang memicu perubahan di masa depan.

Simpan contoh sebagai docs/adr/001-single-vps-baseline.md dan ganti asumsi simulasi dengan konteks proyekmu.

:::command title="Laptop lokal, akun pemilik proyek, berkas rancangan, bukan perintah shell"
```
# ADR-001: Start on a Single VPS with Synchronous Web API and Bounded AI Workflow

- Date: 2026-12-09
- Status: Accepted

## Context
Current projected traffic is ~20,000 requests/day (~3 peak RPS simulation) and ~500 AI tasks/day.
The project already runs securely on one Ubuntu VPS (Series A setup).

## Decision
Keep ingress (Caddy), application API, and local database on one VPS.
Implement AI features as bounded workflows first, not open-ended autonomous loops.

## Consequences
- Positive: Lowest monthly cost, simple backups (Restic), fast debugging.
- Tradeoff: Single point of failure during host maintenance; limited concurrent write scaling.

## Revisit Triggers (Move to Next Architecture Stage)
- Peak CPU or RAM stays above 80% for 3 consecutive days after query/cache tuning.
- Concurrent waiting AI requests exceed worker capacity (move to async queue in SD5).
- Multiple app nodes need shared concurrent database writes (move to PostgreSQL in SD3/SD8).
```
:::

:::success
Satu berkas `docs/adr/001-single-vps-baseline.md` tersimpan di repositori proyekmu berisi konteks, keputusan, konsekuensi, dan pemicu evaluasi ulang yang terukur.
:::

## Checklist akhir {#s6}

:::checklist
- 0. Inventarisasi tumpukan yang sudah kamu jalankan
- 1. Petakan lima komponen inti aplikasi dan agent AI
- 2. Lakukan simulasi kapasitas awal: RPS, p95, dan anggaran token
- 3. Tetapkan target SLI/SLO awal dan kenali empat tanda batas satu VPS
- 4. Catat keputusan arsitektur dalam ADR satu halaman
- Seluruh checklist ditinjau
:::

## Terapkan lewat agent-mu {#agent}

:::warn
Pilih satu prompt lengkap. Mulai dari rancangan lokal dan jangan masukkan kredensial ke chat.
:::

:::tabs
:::tab key="ready" label="Siap pakai"

Tanpa mengisi apa pun: salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Blok memakai contoh berlabel simulasi yang bisa kamu ubah. Setelah menempel, berikan teks artikelnya ke agent. Baca setiap usulan sebelum menyetujuinya. Ingin memakai datamu sendiri? Pilih “Isi sendiri”.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya mengerjakan latihan perancangan sistem dari
artikel: "Peta Dasar System Design untuk Pemula AI dan Builder".
Ini adalah sesi review desain dan simulasi kapasitas, bukan eksekusi
perintah di server produksi.

KONTEKS SAYA (siap pakai; angka berlabel simulasi bisa saya ubah)
- Jenis aplikasi: aplikasi web + 1 fitur AI
- Spesifikasi server saat ini: 1 VPS (2 vCPU, 4 GB RAM)
- Perkiraan pengguna harian: 1000 (simulasi)
- Permintaan per pengguna: 20/hari (simulasi)
- Tugas AI per hari: 500/hari (simulasi)
- Pola AI: workflow tetap
- Pengalaman saya: pemula
- MODE: Pandu

ATURAN TETAP (berlaku di semua mode)
- Jangan menjalankan perintah di VPS atau mengubah file server.
  Tugasmu hanya membantu merancang, menghitung simulasi, dan
  menulis dokumen desain lokal (diagram Mermaid, tabel SLO, ADR).
- Pisahkan dengan tegas mana fakta dari konteks saya, mana angka
  simulasi/asumsi, dan mana opini desain.
- Jangan mengarang harga model AI atau mengklaim hasil uji beban
  nyata. Bila butuh harga token, minta saya mengisi tarif resmi
  terbaru dari penyedia yang saya pakai.
- Jangan meminta atau menyimpan rahasia (API key, password, token,
  IP server nyata). Pakai example.com dan IP dokumentasi RFC 5737.
- Jangan menjanjikan sistem 100% bebas gangguan.
- Kerjakan satu tahap per giliran dan tunggu konfirmasi "lanjut"
  sebelum pindah tahap.

MODE (bila kosong, pakai Pandu)
- Ketat: ikuti urutan dan rumus artikel persis, satu tahap per
  giliran.
- Pandu: sesuaikan contoh ke konteks saya dan jelaskan alasannya.
- Cepat: gabungkan tahap 0 dan 1 dalam satu giliran, lalu lanjut
  satu tahap per giliran untuk simulasi dan ADR.

Tahap (sesuai urutan artikel):
0. Susun kartu inventarisasi 5 lapis sistem saya saat ini.
1. Buat diagram Mermaid 5 komponen inti dan evaluasi apakah fitur
   AI saya cukup memakai workflow tetap atau butuh agent dinamis.
2. Hitung simulasi RPS rata-rata, RPS puncak, koneksi serentak p95,
   serta simulasi panggilan dan anggaran token bulanan.
3. Susun 3 sampai 4 target SLI/SLO awal dan cek apakah ada dari 4
   tanda batas satu VPS yang sudah dekat dengan kondisi saya.
4. Tulis draf ADR-001 satu halaman lengkap dengan pemicu evaluasi
   ulang arsitektur.

Akhiri dengan ringkasan status tiap tahap (selesai, perlu data
nyata, atau ditunda) dan 3 angka nyata pertama yang perlu saya ukur.
```
:::
:::
:::tab key="fill" label="Isi sendiri"

Ganti setiap `[ISI: ...]` dengan nilaimu sendiri, lalu salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Isian yang kamu kosongkan atau jawab “tidak tahu” akan ditanyakan agent. Setelah menempel, berikan teks artikelnya ke agent. Baca setiap usulan sebelum menyetujuinya.

| Isian | Contoh | Boleh kosong? |
|---|---|---|
| Jenis aplikasi | aplikasi web + 1 fitur AI | Tidak |
| Spesifikasi server saat ini | 1 VPS (2 vCPU, 4 GB RAM) | Tidak |
| Perkiraan pengguna harian | 1000 (simulasi) | Tidak |
| Permintaan per pengguna | 20/hari (simulasi) | Tidak |
| Tugas AI per hari | 500/hari (simulasi) | Tidak |
| Pola AI | workflow tetap | Tidak |
| Pengalaman saya | pemula | Tidak |
| MODE | Pandu | Tidak |

Jangan isi password, token, atau key di isian mana pun.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya mengerjakan latihan perancangan sistem dari
artikel: "Peta Dasar System Design untuk Pemula AI dan Builder".
Ini adalah sesi review desain dan simulasi kapasitas, bukan eksekusi
perintah di server produksi.

KONTEKS SAYA (ganti setiap [ISI: ...] sesuai proyekmu; jangan isi
API key, password, atau IP server nyata)
- Jenis aplikasi: [ISI: web API / bot AI / SaaS kecil]
- Spesifikasi server saat ini: [ISI: spek VPS atau laptop, mis. 2 vCPU 4 GB]
- Perkiraan pengguna harian: [ISI: perkiraan pengguna aktif harian]
- Permintaan per pengguna: [ISI: perkiraan request per user per hari]
- Tugas AI per hari: [ISI: jumlah tugas AI/hari, atau 0]
- Pola AI: [ISI: tanpa AI / workflow / agent]
- Pengalaman saya: [ISI: pemula / menengah / mahir]
- MODE: [ISI: Ketat / Pandu / Cepat]

ATURAN TETAP (berlaku di semua mode)
- Jangan menjalankan perintah di VPS atau mengubah file server.
  Tugasmu hanya membantu merancang, menghitung simulasi, dan
  menulis dokumen desain lokal (diagram Mermaid, tabel SLO, ADR).
- Pisahkan dengan tegas mana fakta dari konteks saya, mana angka
  simulasi/asumsi, dan mana opini desain.
- Jangan mengarang harga model AI atau mengklaim hasil uji beban
  nyata. Bila butuh harga token, minta saya mengisi tarif resmi
  terbaru dari penyedia yang saya pakai.
- Jangan meminta atau menyimpan rahasia (API key, password, token,
  IP server nyata). Pakai example.com dan IP dokumentasi RFC 5737.
- Jangan menjanjikan sistem 100% bebas gangguan.
- Kerjakan satu tahap per giliran dan tunggu konfirmasi "lanjut"
  sebelum pindah tahap.

MODE (bila kosong, pakai Pandu)
- Ketat: ikuti urutan dan rumus artikel persis, satu tahap per
  giliran.
- Pandu: sesuaikan contoh ke konteks saya dan jelaskan alasannya.
- Cepat: gabungkan tahap 0 dan 1 dalam satu giliran, lalu lanjut
  satu tahap per giliran untuk simulasi dan ADR.

Tahap (sesuai urutan artikel):
0. Susun kartu inventarisasi 5 lapis sistem saya saat ini.
1. Buat diagram Mermaid 5 komponen inti dan evaluasi apakah fitur
   AI saya cukup memakai workflow tetap atau butuh agent dinamis.
2. Hitung simulasi RPS rata-rata, RPS puncak, koneksi serentak p95,
   serta simulasi panggilan dan anggaran token bulanan.
3. Susun 3 sampai 4 target SLI/SLO awal dan cek apakah ada dari 4
   tanda batas satu VPS yang sudah dekat dengan kondisi saya.
4. Tulis draf ADR-001 satu halaman lengkap dengan pemicu evaluasi
   ulang arsitektur.

Akhiri dengan ringkasan status tiap tahap (selesai, perlu data
nyata, atau ditunda) dan 3 angka nyata pertama yang perlu saya ukur.
```
:::
:::
:::

:::success
agent memulai tahap rancangan pertama dan mematuhi aturan dalam prompt.
:::

## Sumber dan tanggal tinjauan {#s8}

Sumber resmi yang dirujuk, dicek 9 Desember 2026.

- Google SRE Book: [dokumentasi](https://sre.google/sre-book/service-level-objectives/).
- AWS Documentation: [dokumentasi](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html).
- Anthropic Engineering: [dokumentasi](https://www.anthropic.com/engineering/building-effective-agents).
- RFC Editor: [RFC](https://www.rfc-editor.org/rfc/rfc2606), [RFC](https://www.rfc-editor.org/rfc/rfc5737).

## Tanya jawab {#s9}

:::faq
? Apakah pemula AI harus langsung memakai arsitektur microservices sejak proyek pertama?
Tidak. Untuk proyek awal atau tim kecil, satu VPS yang rapi dengan reverse proxy, aplikasi, dan penyimpanan lokal jauh lebih mudah dipantau dan hemat biaya. Prinsip arsitektur evolusioner menyarankan memulai dari desain paling sederhana yang mudah diubah, lalu memecah komponen hanya ketika data beban nyata menunjukkan hambatan.

? Mengapa latensi sebaiknya diukur dengan persentil seperti p95, bukan hanya rata-rata?
Google SRE Book menjelaskan bahwa nilai rata-rata mudah menyembunyikan ekor panjang permintaan yang lambat. Sebagian besar permintaan bisa terasa cepat, sementara lima persen pengguna terlama mengalami jeda jauh lebih buruk. Persentil p95 atau p99 memperlihatkan pengalaman nyata pada kondisi lambat yang paling sering memicu keluhan pengguna.

? Apa perbedaan antara workflow dan agent AI dalam perancangan sistem?
Anthropic Engineering membedakan keduanya dari kendali alur kerja. Pada workflow, kode program menentukan urutan pemanggilan model AI dan tool secara tetap sehingga latensi serta biaya lebih mudah ditebak. Pada agent, model AI memilih sendiri langkah dan tool secara dinamis, yang lebih fleksibel tetapi menambah variasi latensi dan biaya.

? Kapan tanda bahwa satu VPS dari Serial A sudah mulai tidak cukup?
Empat tanda utama yang perlu dipantau adalah lonjakan CPU atau RAM yang terus menyentuh batas pada jam sibuk, antrean permintaan lambat akibat panggilan model AI serentak, penyimpanan database yang mulai terhambat saat banyak penulisan bersamaan, serta kebutuhan ketersediaan tinggi agar aplikasi tetap hidup saat satu server diperbarui.
:::
