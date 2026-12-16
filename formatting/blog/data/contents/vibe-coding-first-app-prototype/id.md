---
title: Vibe coding: membuat prototipe aplikasi pertama dengan bantuan AI
lead: Vibe coding berarti membangun perangkat lunak dengan mendeskripsikan keinginan dalam bahasa sehari-hari, lalu membiarkan AI menulis kodenya.
heroAlt: Sosok biru di atas tangga menghadap sketsa aplikasi di layar ponsel.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Serial selesai
nextText: Ini bagian terakhir Serial C. Kembali ke daftar serial untuk memilih bagian lain.
nextBtn: Lihat seluruh serial
nextHref: slug:series-learning-ai-from-zero
---

:::quick
## Ringkasan cepat

1. Vibe coding berarti membangun perangkat lunak dengan mendeskripsikan keinginan dalam bahasa sehari-hari, lalu membiarkan AI menulis kodenya.
2. Cocok untuk **prototipe**, alat pribadi, dan bahan belajar. Belum tentu cocok untuk sistem yang menyimpan uang atau data sensitif.
3. Kuncinya: mulai dari fitur terkecil, kerjakan satu langkah, uji, baru lanjut.
4. Anda tetap bertanggung jawab atas hasilnya, termasuk keamanan dan data.
5. Fitur alat dan harga cepat berubah. Cek sumber resmi alat yang Anda pakai.
:::

## Apa itu vibe coding {#s1}

Istilah ini dipopulerkan oleh Andrej Karpathy pada awal 2025 untuk gaya membuat program dengan mengarahkan AI lewat percakapan, tanpa membaca setiap baris kode. Bagi pemula, artinya Anda bisa memulai dengan ide, misalnya "aplikasi pencatat pengeluaran harian", dan melihat hasil berjalan dalam hitungan menit.

Perlu dipahami: AI yang menulis kode tetap bisa membuat kesalahan, termasuk celah keamanan. Karena itu, vibe coding paling aman dipakai untuk prototipe yang tidak memegang data penting.

## Kapan cocok, kapan jangan {#s2}

| Cocok | Hati-hati atau jangan |
|---|---|
| Prototipe untuk menguji ide | Aplikasi pembayaran |
| Alat pribadi atau internal kecil | Menyimpan data pelanggan tanpa pengamanan |
| Belajar cara kerja aplikasi | Sistem yang harus selalu andal |

## Tiga contoh nyata {#s3}

**Contoh 1: pencatat pengeluaran.** Seorang mahasiswa mendeskripsikan: "Halaman web dengan isian jumlah dan kategori, daftar pengeluaran, dan total per bulan." Dalam beberapa putaran, ia punya prototipe yang bisa dipakai di laptopnya sendiri.

**Contoh 2: kalkulator harga jual.** Pemilik usaha kecil ingin menghitung harga jual dari modal dan margin 30%. AI membuat satu halaman kalkulator. Pemilik mencocokkan hasilnya dengan hitungan di kertas pada 5 contoh sebelum memakainya.

**Contoh 3: daftar tugas tim kecil.** Tim 4 orang membuat papan tugas sederhana. Prototipenya cukup untuk dicoba seminggu, dan dari pemakaian itu mereka tahu fitur apa yang benar-benar dibutuhkan sebelum memutuskan membuat versi serius.

## Latihan langkah demi langkah: prototipe pertama (60 menit) {#s4}

1. **Tulis tujuan satu kalimat.** Contoh: "Aplikasi web untuk mencatat pengeluaran harian."
2. **Tentukan 3 fitur inti saja.** Tambah pengeluaran, lihat daftar, lihat total. Sisanya ditunda.
3. **Pilih alat.** Pakai alat pembuat aplikasi berbasis AI atau asisten coding pilihan Anda. Cek halaman resminya untuk harga, batas gratis, dan kebijakan data.
4. **Minta versi paling sederhana dulu.** Tulis prompt dengan konteks, tugas, kriteria, dan contoh seperti di artikel D3.
5. **Jalankan dan uji.** Coba tambah 3 data, hapus satu, dan lihat apakah total benar.
6. **Perbaiki satu hal per putaran.** Jelaskan masalahnya dengan kata sederhana: "Total tidak bertambah saat saya menambah data."
7. **Simpan versi yang berjalan** sebelum menambah fitur baru, supaya mudah kembali bila rusak.
8. **Minta AI menjelaskan** cara kerja bagian yang tidak Anda mengerti.

## Kesalahan umum {#s5}

- **Meminta semuanya sekaligus.** Hasilnya sulit diperbaiki. Bangun bertahap.
- **Tidak menguji.** Kode yang tampil rapi belum tentu benar.
- **Memasukkan kunci akses atau data pelanggan ke dalam prompt dan kode.**
- **Tidak menyimpan versi,** sehingga satu perubahan buruk menghapus hasil yang baik.
- **Langsung dipakai untuk data penting** tanpa ditinjau orang yang paham keamanan.
- **Mengira prototipe sama dengan produk jadi.**

## Contoh prompt awal yang baik {#s6}

"Saya pemula. Buatkan aplikasi web satu halaman untuk mencatat pengeluaran harian. Fitur: isian jumlah dan kategori, daftar pengeluaran, total bulan ini. Simpan data di peramban saja, tanpa akun dan tanpa server. Gunakan tampilan sederhana berwarna terang. Jelaskan cara menjalankannya langkah demi langkah." Perhatikan bahwa prompt ini menyebut tingkat kemampuan, fitur, batasan teknis, dan permintaan penjelasan. Menyimpan data di peramban juga membuat risiko data jauh lebih kecil untuk prototipe pertama.

Satu hal lagi: setelah prototipe berjalan, tulis tiga hal yang Anda pelajari dan satu fitur yang ingin ditambah berikutnya. Catatan sederhana ini mengubah percobaan sekali jadi menjadi proses belajar yang bisa diulang, dan membantu Anda memutuskan apakah ide ini layak dikembangkan lebih jauh bersama orang yang paham teknis. Bagikan juga prototipe itu kepada satu atau dua calon pengguna dan catat komentar mereka, karena masukan nyata sering mengubah prioritas fitur.

## Cara memeriksa {#s7}

Uji tiga lapis. Pertama, fungsi: coba kasus normal, kasus kosong, dan kasus aneh seperti angka negatif. Kedua, hitungan: cocokkan hasil dengan hitungan manual pada minimal 5 contoh. Ketiga, keamanan: pastikan tidak ada kata sandi atau kunci akses tertulis di kode, dan tanyakan ke AI di mana data disimpan. Sebelum dipakai orang lain, mintalah peninjauan dari orang yang paham.

## Ringkasan poin utama {#s8}

- Vibe coding cocok untuk prototipe dan alat kecil.
- Mulai dari fitur terkecil, uji tiap langkah.
- Simpan versi yang berjalan.
- Jangan masukkan rahasia atau data sensitif.
- Prototipe perlu ditinjau sebelum jadi produk.

## Tanya jawab {#faq}

:::faq
? Apakah saya perlu belajar coding untuk vibe coding?
Tidak wajib untuk memulai, tetapi pemahaman dasar sangat membantu. Dengan memahami alur data dan cara menguji, Anda bisa menilai hasil AI dan menjelaskan masalah dengan tepat. Minta AI menjelaskan setiap bagian yang belum Anda mengerti. Dengan begitu Anda belajar sambil membangun, bukan sekadar menyalin hasil.
? Bolehkah hasil vibe coding dipakai untuk usaha sungguhan?
Boleh untuk alat internal berisiko rendah, setelah diuji dan ditinjau. Untuk aplikasi yang menyimpan data pelanggan atau menerima pembayaran, libatkan orang yang paham keamanan sebelum diluncurkan, karena kode buatan AI tetap bisa memiliki celah. Anggap versi pertama sebagai percobaan, bukan produk jadi.
:::