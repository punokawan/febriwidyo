---
title: Bedah Spotify: Audio, LLM, dan Hampir 3.000 Layanan
lead: Bedah Spotify: audio 512 kB, rekomendasi LLM, data 1,4 triliun/hari, dan hampir 3.000 layanan. Ikuti empat pilar arsitekturnya lewat tiga diagram berlapis.
heroAlt: Cahaya pagi dari jendela menyinari miniatur headphone mint besar di panggung krem, diapit pemutar audio dan server mini. Gambar dibuat dengan AI.
heroNote: Gambar sampul dibuat dengan AI. Diagram digambar ulang oleh saya.
ctaKicker: // Praktik
ctaTitle: Mau coba di proyekmu?
ctaText: Lompat ke pesan agent siap pakai untuk mengaudit repositori.
ctaBtn: Buka bagian 6
ctaHref: #s10
---

Kamu menekan Play, lalu lagu mulai terdengar. Sementara itu, Beranda menawarkan podcast yang belum pernah kamu ikuti, dan riwayat dengar menunggu diolah menjadi cerita Wrapped. Tiga pengalaman yang terasa menyatu ini membutuhkan jalur kerja yang berbeda.

Dalam publikasi 16 September 2026, Spotify menyebut 777 juta pengguna aktif bulanan, sekitar 100 juta klien terhubung serentak, serta hampir 3.000 layanan produksi. Angka pengguna bulanan bukan jumlah orang yang sedang mendengarkan pada saat bersamaan. ^[11|S11]

Untuk memahami skalanya, kita akan mengikuti empat pilar: pengiriman audio, rekomendasi generatif, platform data, dan keandalan layanan. Setiap pilar memberi pelajaran yang bisa dipertimbangkan di proyek kecil tanpa menyalin seluruh infrastruktur Spotify.

:::quick
## Ringkasan cepat

1. Publikasi 2018 menjelaskan pengambilan audio lewat HTTP Range dengan ukuran umum 512 kB. ^[1|S1]
2. Semantic IDs dan soft tokens membantu LLM membaca katalog serta konteks pendengar. ^[4|S4]^[6|S6]
3. Wrapped Archive 2025 mempragenerasi sekitar 1,4 miliar laporan, bukan menunggu semua pengguna membukanya. ^[9|S9]
4. Dua laporan insiden memperlihatkan risiko perubahan proxy serentak dan konfigurasi autentikasi yang saling menimpa. ^[12|S12]^[13|S13]
5. Backstage dan Honk menangani kebutuhan developer serta perawatan kode pada skala banyak tim. ^[14|S14]^[15|S15]
:::

### Pilih pola sesuai masalah {#s3}

| Masalah proyek kamu | Pola yang saya sarankan |
|---|---|
| Media lambat mulai | Periksa dukungan HTTP Range dan CDN |
| Fitur AI massal terlalu berat | Evaluasi model kecil dan antrean batch |
| Pencarian riwayat membaca terlalu banyak file | Evaluasi indeks sesuai pola akses |
| Satu deploy berdampak luas | Rollout bertahap dan prioritas layanan |

Istilah singkat: HTTP Range meminta sebagian byte file. CDN mendekatkan pengiriman aset. Distilasi mengajarkan kemampuan model besar kepada model lebih kecil. Service tiering menentukan layanan yang didahulukan ketika kapasitas terbatas. Rekomendasi penerapan di artikel ini adalah pilihan editorial, bukan ketentuan Spotify.

## 1. Peta Besar: Empat Pilar di Balik Satu Klik "Play" di Spotify {#s4}

Mulailah dari pekerjaan yang ditunggu pendengar. Jalur pengiriman audio harus membawa file ke perangkat. Jalur rekomendasi memilih kandidat untuk ditampilkan. Platform data mengolah interaksi, sedangkan gerbang jaringan dan layanan inti menjaga akses. Publikasi yang mendasari peta ini berasal dari tahun berbeda, bukan satu potret deployment yang lengkap. ^[1|S1]^[2|S2]^[5|S5]^[7|S7]^[12|S12]

:::dg id="sp1"
:::

Ikuti jalur utama dari pendengar ke gerbang depan, layanan pengatur, lalu pengiriman audio. Jalur cadangannya menunjukkan alternatif penyedia CDN. Pengolahan riwayat bukan langkah yang harus selesai dahulu sebelum setiap potongan audio dikirim.

Untuk aplikasi kamu, saya menyarankan menggambar batas serupa: pekerjaan yang ditunggu pengguna dan pekerjaan yang dapat diselesaikan kemudian. Daftar komponen menjadi lebih berguna ketika setiap kotak menjawab siapa yang menunggu hasilnya. Hindari menambah antrean atau layanan baru sebelum alasan pemisahannya jelas.

## 2. Pilar 1: Streaming Audio Instan (Potongan 512 kB, Multi-CDN, TCP BBR, dan Codec Terbuka) {#s5}

Dalam tulisan 31 Agustus 2018, Spotify menjelaskan file audio terkompresi yang diambil lewat HTTP GET range requests, dengan potongan tipikal 512 kB. Aplikasi meminta bagian file, bukan harus menunggu seluruh lagu selesai diunduh. Angka ini adalah keterangan publikasi 2018, bukan kepastian ukuran potongan semua aplikasi saat ini. ^[1|S1]

![Kotak server porselen krem kecil mengirim audio lewat dua jalur kaca biru, masing-masing membawa ubin potongan krem bergambar gelombang suara, ke headphone putih berbantal mint di atas podium krem.](spotify-s1.webp)

Tulisan 24 Februari 2020 membahas pendekatan Multi-CDN, termasuk Akamai, AWS, dan Fastly. Lebih dari satu jaringan pengiriman memberi pilihan dalam melayani konten. Nama penyedia pada sumber 2020 jangan dibaca sebagai daftar kontrak vendor Spotify yang pasti tetap sama pada 2026. ^[2|S2]

BBR bekerja pada pengendalian pengiriman TCP. Pada eksperimen yang dilaporkan tahun 2018, pengaktifannya di sisi pengirim menurunkan stutter sebesar 6 sampai 10% secara global dan 17% di Asia-Pasifik. Hasil eksperimen itu bukan janji perbaikan yang sama pada jaringan kamu. ^[1|S1]

Fondasi audio juga mencakup perangkat lunak terbuka. Pengumuman FOSS Fund pada 22 Januari 2026 membahas dukungan untuk FFmpeg dan Xiph.Org, dengan Ogg, Opus, Vorbis, serta FLAC dalam ekosistem audio yang digunakan Spotify. Kontainer dan codec adalah bagian berbeda dari perjalanan file melalui jaringan. ^[3|S3]

Saya menyarankan memeriksa kemampuan server mengirim sebagian file sebelum mengganti format atau menambah penyedia CDN. Ukur waktu mulai dan kejadian tersendat pada aplikasi sendiri. BBR, ukuran potongan, dan pilihan CDN menjawab masalah berbeda; satu perubahan belum tentu menyelesaikan semuanya.

## 3. Pilar 2: Rekomendasi Generatif 2026 (Semantic IDs, Soft Tokens, GLIDE, dan TensorRT LLM) {#s6}

Model bahasa memerlukan cara untuk membaca katalog. Riset 25 November 2025 menjelaskan Semantic IDs: representasi diskrit yang menggabungkan sinyal teks dan perilaku konsumsi, dibentuk melalui residual Lookup-Free Quantization. Untuk pemula, bayangkan kode katalog yang membawa hubungan makna, bukan sekadar nomor acak. ^[4|S4]

![Barisan ubin krem bertanda kunci mint meluncur di jalur kaca biru masuk ke chip porselen berinti mint yang menyala, lalu keluar di sisi lain sebagai kipas kartu lagu krem bertanda tombol putar dan not musik.](spotify-s2.webp)

Konteks pendengar juga perlu diterjemahkan. Tulisan 16 Oktober 2026 menjelaskan proyeksi user embedding menjadi soft tokens melalui pendekatan Embedding to Prefix. Ini berbeda dari menempelkan seluruh riwayat dengar sebagai paragraf panjang ke setiap permintaan model. ^[6|S6]

NEO dan GLIDE mempunyai cakupan berbeda. Publikasi 3 Agustus 2026 membahas NEO sebagai sistem yang menyatukan beberapa kemampuan pada katalog lebih dari 10 juta item. GLIDE adalah model produksi 1 miliar parameter untuk menambah kandidat penemuan podcast di luar kebiasaan pendengar, bukan pengganti tunggal semua rekomendasi. ^[5|S5]

Dalam uji A/B GLIDE selama 21 hari, sumber melaporkan kenaikan pendengaran podcast non-kebiasaan 5,4% dan penemuan acara baru 14,3%. Angka tersebut terkait eksperimen dan metriknya, bukan peningkatan seluruh penggunaan Spotify. ^[5|S5]

### 3.1 Mengapa Spotify Menambahkan NVIDIA TensorRT LLM untuk Beam Search {#s7}

Peluncuran rekomendasi podcast LLM pada Januari 2026 memakai vLLM. Tulisan Oktober menjelaskan hambatan CPU dan rekomputasi blok KV parsial saat beam search, yaitu pencarian beberapa calon urutan keluaran. Kolaborasi TensorRT LLM menangani kebutuhan inferensi tersebut. ^[6|S6]

Pada Qwen3 1.7B, penghematan biaya yang dilaporkan mencapai 54% untuk beam search dan 7% untuk candidate scoring. Jangan menggabungkan hasil itu menjadi klaim penghematan GLIDE: model dan eksperimennya harus disebut sesuai sumber. ^[6|S6]

:::dg id="sp2"
:::

Nama model, harga, dan kuota cepat berubah. Untuk proyek sendiri, periksa dokumentasi terbaru dan ukur kualitas sebelum mengganti mesin inferensi. Saya menyarankan mulai dari satu tugas dengan jawaban yang dapat dinilai, bukan langsung meniru seluruh sistem rekomendasi.

## 4. Pilar 3: Platform Data 1,4 Triliun/Hari, 1,4 Miliar Laporan Wrapped AI, dan Indeks RAP {#s8}

Publikasi 2 April 2024 menyebut 1,4 triliun titik data per hari. Tulisan 28 Mei 2024 menjelaskan lebih dari 1 triliun event harian dan lebih dari 38.000 pipeline terjadwal, menggunakan BigQuery, Flink, atau Dataflow. Banyak pipeline ditulis dengan Scio, API Scala untuk Apache Beam. Dua angka harian tersebut jangan dijumlahkan sebagai kategori yang pasti terpisah. ^[7|S7]^[8|S8]

![Air mancur dan saluran porselen kecil menuangkan aliran biru jernih ke danau data kaca biru tua di tengah podium krem, sementara robot putih kecil bermata mint berlutut di tepinya dan menunjuk ke dalam air.](spotify-s3.webp)

Skala bukan satu-satunya pelajaran. Pengumpulan event dan pengolahan terjadwal memberi pemisahan antara aktivitas pendengar dan pekerjaan analitik yang lebih panjang. Untuk proyek kecil, saya menyarankan mulai dari event yang benar-benar dibutuhkan suatu fitur, beserta tujuan penggunaannya, sebelum memperluas penyimpanan riwayat.

### 4.1 Dapur Wrapped Archive 2025 dan Point Query Agen AI di Data Lake Exabyte {#s9}

Tulisan 12 Maret 2026 menjelaskan distilasi model besar ke model produksi lebih ringan, lalu penyempurnaan DPO berdasarkan evaluasi preferensi manusia. Snapshot riwayat dengar tiap pengguna dikirim melalui antrean Pub/Sub untuk mempragenerasi sekitar 1,4 miliar laporan bagi sekitar 350 juta pengguna yang memenuhi syarat sebelum peluncuran Wrapped Archive 2025. Nama model spesifik tidak disebutkan. ^[9|S9]

Untuk membaca riwayat tertentu, Spotify menjelaskan Random Access Parquet atau RAP pada 27 Juli 2026. Indeks eksternal memetakan kunci ke file dan nomor baris, lalu ranged reads mengambil bagian yang relevan. Data lake GCS berskala exabyte tidak harus dipindai penuh untuk setiap pertanyaan terarah. ^[10|S10]

Rekomendasi saya: bedakan pekerjaan membuat ringkasan massal dari pekerjaan mengambil riwayat seorang pengguna. Pilihan antrean, indeks, dan penyimpanan mengikuti dua pola akses itu. Jangan memakai jumlah pipeline perusahaan besar sebagai target kematangan aplikasi kamu.

## 5. Pilar 4: Menjaga Hampir 3.000 Layanan (Envoy Edge, Pelajaran Outage 2025/2026, Backstage, dan Honk) {#s10}

Laporan 9 Mei 2025 membahas insiden 16 April: perubahan urutan filter Envoy diterapkan serentak lintas wilayah dan memicu kegagalan. Restart serta retry kemudian menyingkap ketidakcocokan batas heap Envoy dengan batas memori Kubernetes. Pelajarannya mencakup urutan rollout dan keselarasan batas sumber daya, bukan sekadar pilihan proxy. ^[12|S12]

![Deretan kubus layanan porselen krem berlampu mint terhubung pipa kaca biru di atas podium krem; satu kubus menyala amber sebagai peringatan, dan gerbang lengkung porselen kecil berdiri di tepi depan tempat lalu lintas masuk.](spotify-s4.webp)

Insiden 29 September 2026 berbeda. Menurut laporan 27 November, aturan pengecualian diff dari lingkungan pengujian ikut berlaku pada workload Argo Rollouts di produksi sehingga Argo CD berulang kali menimpa jumlah replika autoscaler autentikasi. Saat aplikasi kembali bersamaan, lonjakan permintaan memperberat pemulihan. Dua pengendali yang mengubah nilai sama perlu ditelaah sebagai bagian deployment. ^[13|S13]

Tulisan 16 September 2026 menjelaskan tekanan kapasitas cadangan CPU dan GPU, peninjauan service tiering, serta penggandaan kapasitas edge cadangan setelah insiden Mei. Layanan prioritas rendah dapat dikorbankan ketika failover agar layanan inti mendapat kapasitas. Itu kebijakan saat sumber daya terbatas, bukan jaminan setiap fitur selalu tersedia. ^[11|S11]

:::dg id="sp3"
:::

Backstage menangani portal developer internal; publikasi April 2025 menyebut penggunaannya oleh 700 squad R&D. Honk, agen coding latar belakang, dilaporkan menghasilkan lebih dari 1.500 PR tergabung pada November 2025, dengan penghematan waktu migrasi 60 sampai 90% dibanding manual. Ini hasil kerja yang dilaporkan, bukan janji untuk semua tugas agent. ^[14|S14]^[15|S15]

Untuk VPS kecil, saya menyarankan rollout terbatas, pemeriksaan memori, dan daftar endpoint yang didahulukan. [Panduan Docker](slug:docker-for-beginners-run-apps-on-vps) membantu memahami batas kontainer; [panduan pemantauan VPS](slug:monitor-vps-apps-and-security-updates) membantu menentukan apa yang diamati saat perubahan.

## 6. Contoh Kode Kecil + Pelajaran untuk Builder VPS Kecil {#s11}

Cuplikan ESM ini mengilustrasikan permintaan byte range dan percobaan ke CDN berikutnya, terinspirasi publikasi 2018 dan 2020. Ini bukan kode Spotify. ^[1|S1]^[2|S2]

```
// Inspired by HTTP ranges (Spotify 2018) and Multi-CDN (Spotify 2020)
export const CHUNK_BYTES = 512 * 1024; // 512 kB (524288 bytes)

export function buildRangeHeader(chunkIndex, totalBytes) {
  const start = chunkIndex * CHUNK_BYTES;
  const end = Math.min(totalBytes - 1, start + CHUNK_BYTES - 1);
  return `bytes=${start}-${end}`;
}

export async function fetchAudioChunkWithFallback(cdnList, trackPath, chunkIndex, totalBytes, fetcher = fetch) {
  const range = buildRangeHeader(chunkIndex, totalBytes);
  let lastError;
  for (const baseUrl of cdnList) {
    try {
      const res = await fetcher(`${baseUrl}${trackPath}`, { headers: { Range: range } });
      if (res.status === 206 || res.status === 200) {
        return { cdn: baseUrl, range, status: res.status };
      }
      lastError = new Error(`HTTP ${res.status} from ${baseUrl}`);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}
```

Fungsi ini hanya mengembalikan metadata respons, bukan audio atau pemutar. Status 200 bisa berarti server mengabaikan Range dan mengirim seluruh file. Sebelum penggunaan nyata, validasi indeks dan ukuran file, periksa Content-Range, serta tambahkan timeout dan pembatalan. Contoh ini tidak berpindah CDN hanya karena unduhan lambat.

### Terapkan lewat agent-mu {#s12}

Gunakan prompt pada repositori proyek kamu sendiri. Audit dahulu; minta satu perubahan beserta cara membatalkannya sebelum menyetujui implementasi.

**Siap pakai**

```
Audit aplikasi saya di repositori ini dengan empat pelajaran Spotify.
Mulai baca saja. Jangan mencetak atau menyimpan rahasia.
1. Cek audio/video/aset besar: HTTP Range, status 206, dan CDN.
2. Jika ada AI massal, evaluasi distilasi dan batch lewat antrean.
3. Periksa reverse proxy dan batas memori aplikasi serta kontainer.
4. Audit rollout bertahap dan prioritas endpoint inti vs batch.
Tunjukkan lokasi berkas dan bukti; jangan mengarang konfigurasi.
Usulkan satu perubahan, metrik pengamatan, dan cara rollback.
Minta persetujuan sebelum mengubah berkas, deploy, atau restart.
Berhenti jika hasil berbeda dari dugaan, lalu tanyakan konteksnya.
Kerjakan bertahap; tunggu "lanjut". Jangan menjanjikan hasil.
```

**Isi sendiri**

```
Stack dan reverse proxy: [isi sesuai proyek kamu]
File media terbesar: [isi jenis dan ukuran file proyek kamu]
Fitur AI: [isi fitur atau tulis tidak ada]
Endpoint inti: [isi endpoint yang paling dibutuhkan pengguna]
```

Hasil yang dicari adalah lokasi berkas, bukti masalah, dan urutan perubahan yang dapat ditinjau. Mulai dari pengiriman media, evaluasi batch AI bila relevan, lalu periksa batas memori serta rollout. Jangan memberi agent token atau data pribadi pendengar.

## 7. Pertanyaan yang Sering Diajukan (FAQ) {#s13}

:::faq
? Bagaimana Spotify memutar lagu tanpa mengunduh seluruh file sekaligus?
Publikasi teknik 2018 menjelaskan pengambilan audio terkompresi melalui HTTP GET range requests dengan potongan tipikal 512 kB. Publikasi 2020 membahas penggunaan beberapa penyedia CDN. BBR mengurangi stutter pada eksperimen yang dilaporkan tahun 2018. Tahun sumber penting: angka potongan dan daftar vendor tersebut bukan konfirmasi konfigurasi seluruh aplikasi pada 2026. ^[1|S1]^[2|S2]
? Apakah rekomendasi Spotify pada 2026 hanya memakai sistem lama?
Riset 2025 dan 2026 menjelaskan Semantic IDs, NEO, serta GLIDE untuk rekomendasi generatif. GLIDE adalah model produksi 1 miliar parameter yang menambah kandidat penemuan podcast. Secara terpisah, laporan TensorRT LLM mencatat penghematan beam search hingga 54% pada Qwen3 1.7B. Angka itu tidak boleh langsung dianggap hasil penghematan GLIDE. ^[4|S4]^[5|S5]^[6|S6]
? Bagaimana Spotify membuat sekitar 1,4 miliar laporan AI Wrapped Archive?
Laporan 12 Maret 2026 menjelaskan distilasi model besar ke model produksi lebih ringan, disempurnakan memakai DPO berdasarkan preferensi manusia. Snapshot riwayat dengar tiap pengguna diproses melalui antrean Pub/Sub untuk mempragenerasi sekitar 1,4 miliar laporan bagi sekitar 350 juta pengguna yang memenuhi syarat sebelum peluncuran Wrapped Archive 2025. Nama model spesifik tidak diumumkan dalam sumber tersebut. ^[9|S9]
? Perlukah aplikasi kecil meniru hampir 3.000 layanan Spotify?
Saya menyarankan memulai dari kebutuhan aplikasi sendiri. Periksa pengiriman media dan dukungan HTTP Range, evaluasi antrean untuk pekerjaan AI massal, kemudian rapikan batas memori dan rollout bertahap. Tentukan endpoint yang diprioritaskan saat kapasitas terbatas. Jumlah layanan Spotify memberi konteks skalanya, bukan target jumlah komponen untuk proyek kecil kamu. ^[11|S11]^[12|S12]^[13|S13]
:::

## Sumber dan tanggal tinjauan {#s14}

{.src-list}
- S1. Smoother Streaming with BBR: [engineering.atspotify.com](https://engineering.atspotify.com/2018/08/smoother-streaming-with-bbr/), 31 Agustus 2018. Diperiksa 11 Desember 2026. {#S1}
- S2. How Spotify Aligned CDN Services for a Lightning Fast Streaming Experience: [engineering.atspotify.com](https://engineering.atspotify.com/2020/2/how-spotify-aligned-cdn-services-for-a-lightning-fast-streaming-experience), 24 Februari 2020. Diperiksa 11 Desember 2026. {#S2}
- S3. Congratulations to the recipients of the 2025 Spotify FOSS Fund: [engineering.atspotify.com](https://engineering.atspotify.com/2026/1/congratulations-to-the-recipients-of-the-2025-spotify-foss-fund), 22 Januari 2026. Diperiksa 11 Desember 2026. {#S3}
- S4. Teaching Large Language Models to Speak Spotify: How Semantic IDs Enable Personalization: [research.atspotify.com](https://research.atspotify.com/2025/11/teaching-large-language-models-to-speak-spotify-how-semantic-ids-enable), 25 November 2025. Diperiksa 11 Desember 2026. {#S4}
- S5. From Models to Products: LLMs for Recommendation at Spotify Scale: [research.atspotify.com](https://research.atspotify.com/2026/8/from-models-to-products-llms-for-recommendation-at-spotify-scale), 3 Agustus 2026. Diperiksa 11 Desember 2026. {#S5}
- S6. Advancing Generative Recommendation Inference: our collaboration with NVIDIA on TensorRT LLM: [engineering.atspotify.com](https://engineering.atspotify.com/2026/10/advancing-generative-recommendation-inference-our-collaboration-with-nvidia-on-tensorrt-llm), 16 Oktober 2026. Diperiksa 11 Desember 2026. {#S6}
- S7. Data Platform Explained Part I: [engineering.atspotify.com](https://engineering.atspotify.com/2024/4/data-platform-explained), 2 April 2024. Diperiksa 11 Desember 2026. {#S7}
- S8. Data Platform Explained Part II: [engineering.atspotify.com](https://engineering.atspotify.com/2024/05/data-platform-explained-part-ii/), 28 Mei 2024. Diperiksa 11 Desember 2026. {#S8}
- S9. Inside the Archive: The Tech Behind Your 2025 Wrapped Highlights: [engineering.atspotify.com](https://engineering.atspotify.com/2026/3/inside-the-archive-2025-wrapped), 12 Maret 2026. Diperiksa 11 Desember 2026. {#S9}
- S10. Indexing the Data Lake for Online Point Queries: [engineering.atspotify.com](https://engineering.atspotify.com/2026/7/indexing-the-data-lake-for-online-point-queries), 27 Juli 2026. Diperiksa 11 Desember 2026. {#S10}
- S11. AI Changed How Spotify Builds. What We Learned (and Fixed) About Quality at Higher Velocity: [engineering.atspotify.com](https://engineering.atspotify.com/2026/9/ai-changed-how-spotify-builds-what-we-learned-and-fixed-about-quality-at-higher-velocity), 16 September 2026. Diperiksa 11 Desember 2026. {#S11}
- S12. Incident Report: Spotify Outage on April 16, 2025: [engineering.atspotify.com](https://engineering.atspotify.com/2025/5/incident-report-spotify-outage-on-april-16-2025), 9 Mei 2025. Diperiksa 11 Desember 2026. {#S12}
- S13. September 29 Outage Incident Report: What we learnt: [engineering.atspotify.com](https://engineering.atspotify.com/2026/11/september-29-outage-incident-report-what-we-learnt), 27 November 2026. Diperiksa 11 Desember 2026. {#S13}
- S14. Celebrating Five Years of Backstage: From Open Source Project to Enterprise Business: [engineering.atspotify.com](https://engineering.atspotify.com/2025/4/celebrating-five-years-of-backstage), 23 April 2025. Diperiksa 11 Desember 2026. {#S14}
- S15. 1,500+ PRs Later: Spotify's Journey with Our Background Coding Agent (Honk, Part 1): [engineering.atspotify.com](https://engineering.atspotify.com/2025/11/spotifys-background-coding-agent-part-1), 6 November 2025. Diperiksa 11 Desember 2026. {#S15}