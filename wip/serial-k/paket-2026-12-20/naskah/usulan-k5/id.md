---
title: Ekstraktor Struk Belanja, Nota, dan Faktur PDF Langsung ke CSV dan Spreadsheet
lead: Ubah foto struk, nota, dan faktur PDF menjadi baris CSV atau spreadsheet dengan skema ketat dan kolom penanda untuk dicek manusia.
heroAlt: Tumpukan struk masuk ke pemindai koral, lalu pipa kaca koral bercahaya membawa kepingan data ke kisi tabel krem berpetak koral.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke K6
nextText: Berikutnya: pemeriksa risiko kontrak dengan kutipan halaman.
nextBtn: Baca K6
nextHref: slug:usulan-k6
---

:::quick
## Ringkasan cepat

1. Tentukan skema CSV tetap lebih dulu, lalu minta model mengisi kolom yang sama untuk tiap dokumen.
2. Cek angka dengan perhitungan biasa: jumlah baris barang sama dengan subtotal, dan subtotal ditambah pajak sama dengan total.
3. Tandai baris yang tidak cocok di kolom penanda, pasang penjaga rumus CSV, dan periksa manusia sebelum masuk ke spreadsheet.
:::

Mengetik ulang struk satu per satu itu lambat dan mudah salah. Model yang bisa membaca gambar dan PDF dapat mengubahnya menjadi baris tabel, asal keluarannya dibatasi dan diperiksa. Nama model dan harga cepat berubah, jadi cek halaman resmi penyedia yang kamu pakai.

## Skema ketat untuk tiap dokumen {#s1}

Tentukan kolom tetap, misalnya tanggal, nama toko, nama barang, jumlah, harga satuan, subtotal, pajak, total, mata uang, dan satu kolom penanda (misalnya Needs Review). Minta keluaran JSON atau CSV dengan nama kolom yang sama persis, dan minta nilai kosong untuk data yang tidak terbaca, bukan tebakan.

![Diagram alur lima blok porselen dihubungkan pipa kaca: Receipt / PDF, Multimodal JSON, Math Check, Formula Guard, dan CSV / Sheets.](resep5-2.webp)

## Pemeriksa angka dan kolom penanda {#s2}

Jangan percaya angka model begitu saja. Lakukan pemeriksaan biasa di kode:

1. Jumlah dikali harga satuan sama dengan subtotal baris.
2. Jumlah semua baris barang sama dengan subtotal, dan subtotal ditambah pajak (dikurangi diskon bila ada) sama dengan total dokumen.
3. Tanggal berformat benar dan mata uang dikenali.

Bila ada yang tidak cocok, isi kolom penanda dengan alasannya dan jangan masukkan baris itu ke spreadsheet utama sebelum dicek.

![Timbangan porselen membandingkan piringan Subtotal + Tax dan piringan Total, dengan segel emas Needs Review di atasnya.](resep5-3.webp)

## Penjaga rumus CSV {#s3}

Sebelum menulis ke CSV atau spreadsheet, pasang penjaga rumus (CSV Guard). Menurut panduan OWASP CSV Injection (dicek 20 Des 2026), isi sel yang diawali =, +, -, atau @ dapat dijalankan sebagai rumus saat dibuka di aplikasi spreadsheet. Netralkan kolom teks seperti nama toko atau nama barang yang diawali karakter tersebut, misalnya dengan awalan kutip tunggal ('=CMD). Awalan kutip tunggal tidak selalu tahan di Microsoft Excel setelah berkas disimpan dan dibuka ulang. Untuk Excel, OWASP menyarankan awalan karakter tab di dalam tanda kutip ganda.

![Perisai sel spreadsheet berlabel CSV Guard: =CMD masuk lewat ban berjalan dan keluar aman sebagai '=CMD.](resep5-4.webp)

## Cara memeriksa ekstraktormu {#s4}

1. Jalankan 10 struk yang kamu tahu isinya dan bandingkan hasilnya dengan aslinya.
2. Coba foto buram atau miring, lalu pastikan baris yang tidak pasti bertanda.
3. Cek bahwa subtotal ditambah pajak (dikurangi diskon bila ada) cocok dengan total dokumen.
4. Pastikan dokumen berisi data pribadi tidak dikirim ke penyedia tanpa izin.
5. Isi satu nama toko dengan =CMD, lalu pastikan di CSV hasilnya sudah dinetralkan.

## Catatan yang mengubah keputusan {#s5}

- Dokumen keuangan memuat data sensitif. Samarkan nomor rekening atau nama bila memungkinkan sebelum dikirim.
- Untuk pembukuan resmi, tetap periksa manusia pada setiap baris yang bertanda.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 20 Des 2026).

- [OWASP: CSV Injection](https://owasp.org/www-community/attacks/CSV_Injection)

## Tanya jawab {#faq}

:::faq
? Mengapa perlu skema yang ketat?
Skema tetap membuat keluaran selalu punya kolom yang sama, sehingga mudah digabung ke satu spreadsheet. Tanpa skema, model bisa mengubah nama kolom atau urutan, dan hasil dari beberapa dokumen jadi sulit disatukan.
? Bagaimana menangani angka yang salah baca?
Jangan andalkan model sendiri. Cek dengan perhitungan biasa, misalnya jumlah dikali harga satuan, jumlah semua baris dibanding subtotal, dan subtotal ditambah pajak dibanding total. Bila tidak cocok, tandai baris di kolom penanda dan periksa manusia sebelum masuk ke spreadsheet.
? Apa yang dilakukan bila teks di struk tidak terbaca?
Minta model mengosongkan nilai itu, bukan menebak, lalu setel penanda. Dengan begitu kamu tahu persis baris mana yang perlu dilengkapi manual, dan angka palsu tidak ikut masuk ke pembukuan.
? Bolehkah mengirim faktur berisi data pelanggan ke penyedia?
Cek kebijakan privasi dan retensi data penyedia lebih dulu. Samarkan nama dan nomor rekening bila tidak diperlukan untuk ekstraksi. Untuk dokumen yang sangat sensitif, pertimbangkan model lokal.
:::
