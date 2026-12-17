---
title: Workflow, loop, dan agent AI: kapan dipakai dan sejauh apa
lead: Pahami beda workflow, loop, dan agent AI: kapan cukup langkah tetap, kapan perlu batas putaran, dan cara memasang izin serta tinjauan manusia.
heroAlt: Panah melingkar menghubungkan robot biru dengan gerbang bertanda centang emas.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke Bagian 9
nextText: Setelah selesai, lanjut ke Bagian 9: Vibe coding, membuat prototipe aplikasi pertama dengan bantuan AI.
nextBtn: Baca Bagian 9
nextHref: slug:vibe-coding-first-app-prototype
---

:::quick
## Ringkasan cepat

1. **Workflow** adalah urutan langkah tetap yang kamu rancang. Jalurnya sudah pasti.
2. **Loop** adalah pengulangan: AI mencoba, memeriksa, lalu memperbaiki sampai syarat terpenuhi atau batas habis.
3. **Agent** adalah AI yang memilih sendiri langkah dan alatnya untuk mencapai tujuan.
4. Makin otonom, makin fleksibel, tetapi makin sulit diprediksi dan diawasi. **Mulai dari yang paling sederhana yang cukup.**
5. Istilah dan fitur cepat berubah. Cek dokumentasi resmi produk yang kamu pakai.
:::

## Tiga tingkat otonomi {#s1}

Bayangkan tiga jenis pekerja. Yang pertama mengikuti daftar centang dan tidak pernah menyimpang. Yang kedua mengulang pekerjaannya sampai lolos pemeriksaan mutu. Yang ketiga diberi tujuan dan memutuskan sendiri caranya. Ketiganya berguna, tetapi untuk tugas yang berbeda.

Anthropic membedakan dua jenis sistem ini: [workflow](https://www.anthropic.com/research/building-effective-agents) mengatur AI dan alat lewat jalur kode yang ditentukan di muka, sedangkan agent membiarkan AI mengarahkan sendiri proses dan pemakaian alatnya. Anthropic juga menyarankan memulai dari solusi paling sederhana (dicek 16 Desember 2026).

### Workflow: jalur tetap

Contoh: "Ambil ulasan baru, ringkas dengan AI, kirim ke email." Urutannya selalu sama, jadi mudah diuji dan murah dijalankan. Pilih workflow bila kamu bisa menuliskan langkahnya di awal.

### Loop: coba, periksa, perbaiki

Contoh: AI menulis draf, lalu diperiksa terhadap daftar kriteria, lalu diperbaiki bila ada yang gagal, dan diulang maksimal 3 kali. Pilih loop bila kualitas hasil bisa diperiksa secara jelas, misalnya dengan uji otomatis atau daftar kriteria.

### Agent: AI memilih langkah

Contoh: "Cari 5 kompetitor, kumpulkan harga mereka, dan buat tabel perbandingan." AI memutuskan mencari di mana, alat apa yang dipakai, dan kapan selesai. Pilih agent bila langkahnya tidak bisa ditentukan di muka dan hasilnya bisa ditinjau manusia.

![Tiga lintasan: jalur lurus untuk workflow, jalur melingkar dengan pemeriksaan untuk loop, dan jalur bercabang untuk agent.](c8-2.webp)

## Tabel ringkas {#s2}

| Ciri | Workflow | Loop | Agent |
|---|---|---|---|
| Siapa memilih langkah | Kamu | Kamu, dengan pengulangan | AI |
| Kemudahan diprediksi | Tinggi | Sedang | Rendah |
| Biaya per tugas | Rendah | Sedang | Tinggi dan bervariasi |
| Cocok untuk | Tugas rutin | Mutu bisa diukur | Tugas terbuka |

## Tiga contoh skenario {#s3}

Ketiga contoh ini skenario ilustrasi yang disusun untuk artikel ini, bukan studi kasus nyata.

**Contoh 1: laporan harian toko.** Setiap malam, data penjualan dirangkum dan dikirim ke pemilik. Ini workflow murni. Memakai agent di sini hanya menambah biaya dan ketidakpastian.

**Contoh 2: artikel sesuai pedoman gaya.** Pedoman gaya punya 8 aturan. AI menulis draf, lalu dicek terhadap 8 aturan itu, lalu direvisi sampai semua lolos, dengan batas 3 putaran. Ini loop. Batas putaran mencegah AI mengulang tanpa akhir dan menghabiskan kuota.

**Contoh 3: riset harga kompetitor.** Langkahnya sulit ditentukan sebelumnya karena tiap situs berbeda. Agent cocok, asalkan ia hanya boleh membaca, dan hasilnya diperiksa manusia sebelum dipakai.

## Seberapa jauh memberi kebebasan {#s4}

Gunakan empat batas pengaman:

1. **Batas langkah dan waktu.** Tentukan maksimal putaran atau menit.
2. **Izin sekecil mungkin.** Baca saja bila cukup. Tindakan yang tidak bisa dibatalkan, seperti mengirim, membayar, atau menghapus, perlu persetujuan manusia.
3. **Catatan kegiatan.** Pastikan kamu bisa melihat apa saja yang dikerjakan AI.
4. **Titik tinjau.** Manusia memeriksa hasil sebelum keluar ke pelanggan atau sistem penting.

![Robot kecil di dalam pagar dengan empat batas: waktu, izin, catatan, dan tinjauan.](c8-3.webp)

## Latihan langkah demi langkah (40 menit) {#s5}

1. Pilih satu tugas yang sekarang kamu kerjakan manual, misalnya membuat ringkasan mingguan.
2. Tulis langkahnya. Bila jalurnya pasti, putuskan: **workflow**. Selesai di sini.
3. Bila mutu perlu dijaga, tulis 5 kriteria yang bisa dicek, lalu rancang **loop**: tulis, cek, perbaiki, maksimal 3 putaran.
4. Hanya bila langkahnya benar-benar tidak bisa ditentukan, pertimbangkan **agent**, dengan izin baca saja.
5. Jalankan 3 kali dengan data uji. Catat waktu, biaya perkiraan, dan jumlah koreksi.
6. Bandingkan dengan mengerjakan manual. Lanjutkan hanya bila hemat waktu dan hasilnya bisa dipercaya.

## Kesalahan umum {#s6}

- **Langsung memakai agent untuk tugas rutin.** Workflow lebih murah dan stabil.
- **Loop tanpa batas.** Selalu pasang batas putaran.
- **Memberi izin tulis dan kirim sejak awal.**
- **Tidak ada catatan kegiatan,** sehingga sulit melacak kesalahan.
- **Menganggap hasil agent pasti benar.** Tinjau, apalagi untuk hal yang penting.
- **Mengukur hanya kecepatan,** bukan biaya dan jumlah koreksi.

## Cara menaikkan tingkat otonomi secara bertahap {#s7}

Mulailah dengan workflow dan jalankan selama 2 minggu. Bila stabil dan kamu menemukan kasus yang butuh penilaian, tambahkan satu loop pemeriksaan. Bila masih ada langkah yang tidak bisa ditentukan, coba agent pada satu bagian kecil dengan izin baca saja. Dengan cara ini setiap kenaikan otonomi didukung data dari tahap sebelumnya, dan kamu selalu bisa mundur satu tingkat bila hasilnya mengecewakan.

## Cara memeriksa {#s8}

Lihat catatan eksekusi dan jawab: apakah langkah yang dijalankan sesuai rencana, apakah berhenti sesuai batas, dan apakah ada tindakan yang tidak kamu izinkan. Bandingkan 5 hasil dengan versi manual. Bila agen melakukan hal di luar dugaan, kurangi izinnya atau ubah menjadi workflow.

## Ringkasan poin utama {#s9}

- Workflow, loop, agent: makin otonom makin sulit diprediksi.
- Pilih yang paling sederhana yang cukup.
- Pasang batas langkah, izin kecil, catatan, dan titik tinjau.
- Tindakan yang tidak bisa dibatalkan perlu persetujuan manusia.
- Istilah dan fitur cepat berubah, jadi cek dokumentasi resmi.

## Tanya jawab {#faq}

:::faq
? Apakah agent selalu lebih canggih dan lebih baik daripada workflow?
Tidak. Agent lebih fleksibel, tetapi lebih mahal, lebih lambat, dan lebih sulit diprediksi. Untuk tugas rutin dengan langkah pasti, workflow biasanya lebih murah dan lebih dapat diandalkan. Pilih agent hanya ketika langkahnya benar-benar tidak bisa ditentukan di muka. Mulailah sederhana, lalu naikkan otonomi hanya bila ada alasan yang jelas dan terukur.
? Bagaimana mencegah loop berjalan tanpa henti?
Pasang batas maksimal putaran dan batas waktu, misalnya 3 putaran atau 10 menit, serta syarat berhenti yang jelas. Pantau pemakaian kuota pada hari-hari awal. Bila batas tercapai, minta alur berhenti dan melapor ke manusia, bukan terus mencoba. Hal ini menjaga biaya dan risiko tetap terkendali.
? Izin apa yang aman diberikan kepada agent?
Mulai dari izin baca saja. Tindakan yang tidak bisa dibatalkan, seperti mengirim, membayar, atau menghapus, sebaiknya selalu menunggu persetujuanmu. Tambahkan batas langkah dan waktu, catatan kegiatan, serta titik tinjau sebelum hasil keluar ke pelanggan. Naikkan izin hanya bila hasil uji menunjukkan agent bisa dipercaya.
:::

## Sumber {#s10}

Sumber dicek 16 Desember 2026.

- [Anthropic: Building effective agents](https://www.anthropic.com/research/building-effective-agents) (19 Desember 2024)
