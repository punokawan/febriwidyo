---
title: Memori Agen dan Observabilitas Ringan
lead: Pisahkan memori percakapan dari catatan lintas pekerjaan. Catat status, alat, token, dan biaya agar proses agen dapat diperiksa tanpa merekam rahasia.
heroAlt: Robot kecil di depan lemari laci hijau berisi kartu memori, tersambung pipa kaca ke monitor yang menampilkan grafik garis, dengan kaca pembesar emas.
ctaKicker: // Ringkas
ctaTitle: Mau versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
---

:::quick
## Ringkasan cepat

Pisahkan informasi untuk percakapan aktif dari catatan yang perlu dipakai kembali pada pekerjaan lain. Simpan hanya yang berguna, tetapkan masa simpan, dan periksa aksesnya. Mulai pencatatan proses dari identitas pekerjaan, status, alat, token, serta biaya. Isi prompt tidak perlu direkam seluruhnya untuk mengetahui langkah yang dilakukan dan alasan berhenti.
:::

## Bedakan memori dari catatan proses {#s1}

Memori membantu pekerjaan berikutnya menggunakan informasi yang masih relevan. Catatan proses membantu menjawab apa yang terjadi pada suatu pekerjaan. Sebagai contoh rancangan, preferensi format laporan dapat menjadi memori, sedangkan kegagalan panggilan alat menjadi catatan proses.

Pada LangGraph, [dokumentasi persistence](https://docs.langchain.com/oss/python/langgraph/persistence), dicek 13 Desember 2026, membedakan checkpointer untuk keadaan per thread dan store untuk informasi lintas thread. Itu istilah kerangka kerja tersebut, bukan standar semua aplikasi.

## Pilih penyimpanan sesuai kebutuhan {#s2}

Menurut dokumentasi yang sama, penyimpanan dalam memori tidak bertahan setelah proses dimulai ulang. Pilihan SQLite cocok untuk pengembangan, sedangkan penyimpanan berbasis Postgres tersedia untuk penggunaan produksi. Pilih berdasarkan kebutuhan ketahanan serta operasi aplikasi, bukan hanya contoh yang paling pendek.

Sebagai aturan rancangan, simpan catatan dengan asal, waktu pembaruan, cakupan pengguna, dan masa simpan. Jangan campurkan catatan pengguna berbeda dalam satu ruang pengambilan tanpa pemeriksaan akses.

Checkpoint dapat menumpuk. Tetapkan pemangkasan yang sesuai kebutuhan pemulihan dan penyimpanan, lalu periksa apakah informasi penting masih dapat dipulihkan.

## Catatan minimum per pekerjaan {#s3}

Mulailah dari format metadata sederhana berikut. Ini rancangan penulis, bukan nama field wajib dari suatu SDK.

| Catatan | Pertanyaan yang dijawab |
|---|---|
| Identitas pekerjaan | Proses mana yang sedang diperiksa? |
| Langkah dan alat | Kemampuan apa yang dipakai? |
| Status dan galat | Selesai, berhenti, atau gagal? |
| Token dan perkiraan biaya | Berapa penggunaan yang tercatat? |
| Waktu mulai dan selesai | Bagian mana perlu ditelusuri? |

Catat ketersediaan data penggunaan. Nilai yang tidak dilaporkan penyedia jangan diisi nol seolah sudah diukur.

## Batasi isi yang direkam {#s4}

Jangan merekam kunci API atau seluruh prompt sebagai kebiasaan awal. Pilih metadata terlebih dahulu dan tambahkan isi hanya jika diperlukan serta sesuai aturan akses dan retensi aplikasi.

Konvensi GenAI [OpenTelemetry](https://github.com/open-telemetry/semantic-conventions-genai) (berstatus Development) dicek 13 Desember 2026. Isi pesan serta instruksi dapat memuat data pribadi, sehingga periksa versi konvensi dan aturan perekaman sebelum menghubungkan instrumentasi.

## Cara memeriksa {#s5}

Buat satu pekerjaan contoh yang selesai dan satu yang berhenti karena alat gagal. Pastikan keduanya bisa ditelusuri tanpa membuka kredensial atau isi dokumen sensitif.

Mulai ulang lingkungan latihan untuk memeriksa apakah memori yang memang perlu bertahan masih tersedia. Periksa juga bahwa catatan kedaluwarsa tidak lagi diambil dan pengguna lain tidak dapat membaca memori yang bukan miliknya.

## Tanya jawab {#faq}

:::faq
? Apa beda memori agen dan riwayat chat?
Riwayat chat merekam pertukaran percakapan, sedangkan memori aplikasi memilih informasi yang diperlukan untuk pekerjaan berikutnya. Tidak semua percakapan layak disimpan sebagai memori. Tentukan informasi yang berguna, asalnya, siapa yang boleh mengambilnya, dan kapan harus dihapus. Periksa kembali catatan saat keputusan atau kebutuhan pengguna berubah.
? Apakah semua prompt perlu dicatat?
Tidak. Mulailah dari metadata pekerjaan, status, alat, token, dan biaya yang tersedia. Isi prompt dapat memuat rahasia atau data pribadi, sehingga perekamannya perlu tujuan yang jelas serta pembatasan akses dan retensi. Tambahkan isi hanya ketika pemeriksaan masalah membutuhkannya dan aturan aplikasi memang mengizinkan penyimpanan tersebut.
? Apa itu trace?
Dalam panduan ini, trace adalah jejak satu pekerjaan yang menghubungkan langkah dan hasilnya agar dapat diperiksa bersama. Mulailah dengan identitas pekerjaan serta urutan panggilan alat. Tujuannya mengetahui tempat kegagalan dan alasan berhenti, tanpa harus menyimpan seluruh isi percakapan atau dokumen yang dipakai oleh agen.
? Apa catatan minimum yang berguna?
Simpan identitas pekerjaan, langkah, alat yang dipanggil, status akhir, dan galat yang relevan. Tambahkan waktu, token, serta perkiraan biaya jika datanya tersedia. Bedakan nilai yang belum dilaporkan dari angka nol. Coba telusuri satu kegagalan dari catatan tersebut sebelum menambah banyak field yang tidak dipakai.
:::

## Ringkasan GEO {#s6}

Memori agen menyimpan informasi yang masih relevan; catatan proses menjelaskan pekerjaan yang terjadi. Mulai dari metadata, pisahkan akses pengguna, tetapkan masa simpan, dan uji pemulihan setelah restart. Isi prompt dapat mengandung data sensitif dan tidak perlu direkam secara menyeluruh.

## Artikel terkait {#s7}

Bagian 1: [Vibe Coding yang Aman dan Terkendali: Alur Kerja Spec, Git, Tes Otomatis, dan Anti Bocor Rahasia](slug:safe-controlled-vibe-coding).

Bagian 2: [RAG Hemat di VPS Kecil](slug:low-cost-rag-on-a-small-vps).

Bagian 3: [Workflow Deterministik vs AI Agent: Kapan Agen Benar-Benar Dibutuhkan dan Cara Mencegah Loop Boros Token](slug:deterministic-workflows-vs-ai-agents).

Bagian 4: [MCP Praktis dengan Izin Minimal](slug:practical-mcp-with-least-privilege).

## Daftar sumber {#s8}

Sumber dicek 13 Desember 2026.

- [LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence)
- [OpenTelemetry GenAI semantic conventions](https://github.com/open-telemetry/semantic-conventions-genai)