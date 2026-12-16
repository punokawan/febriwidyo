---
title: RAG Hemat di VPS Kecil
lead: Susun RAG dari dokumen, embedding, dan pencarian vektor. Bandingkan pgvector dengan sqlite-vec serta hitung biaya dari asumsi token yang jelas.
heroAlt: Server mini hijau giok di podium krem, tumpukan kartu dokumen di depannya, dan pipa kaca hijau menuju kaca pembesar di dalam kubah kaca.
ctaKicker: // Ringkas
ctaTitle: Mau versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
---

:::quick
## Ringkasan cepat

RAG mengambil potongan dokumen yang relevan sebelum model menyusun jawaban. Mulailah dari koleksi kecil, pilih penyimpanan vektor sesuai lingkungan yang sudah dipakai, dan ukur kualitas pengambilan dokumen. Hitung embedding terpisah dari biaya jawaban serta VPS. Minta sumber pada jawaban dan tetapkan perilaku ketika dokumen tidak menyediakan informasi yang dibutuhkan.
:::

## RAG dalam empat langkah {#s1}

Sebagai rancangan aplikasi, gunakan koleksi panduan produk milik sendiri. Tujuannya menjawab pertanyaan berdasarkan panduan tersebut, bukan semua informasi di internet.

1. Potong dokumen pada batas bagian yang masuk akal. Simpan judul, asal, dan penanda potongan.
2. Buat embedding, yaitu representasi angka untuk pencarian kemiripan.
3. Simpan vektor bersama teks serta identitas sumber.
4. Cari potongan relevan untuk pertanyaan, lalu kirim bahan tersebut kepada model penyusun jawaban.

Saat dokumen berubah, perbarui potongan terkait. Ini rancangan awal; ukuran potongan harus dipilih melalui pemeriksaan hasil pencarian, bukan mengikuti satu angka universal.

## Pilih penyimpan vektor {#s2}

| Pilihan | Pertimbangan awal |
|---|---|
| pgvector | Pertimbangkan jika sudah memakai Postgres |
| sqlite-vec | Pertimbangkan untuk rancangan berbasis SQLite |
| Embedding lewat API | Hitung biaya token dan periksa kebijakan data |
| Embedding lokal | Periksa ukuran model dan kebutuhan perangkat terlebih dahulu |

Menurut [README pgvector](https://github.com/pgvector/pgvector), dicek 13 Desember 2026, indeks HNSW memiliki pertukaran memori serta waktu pembangunan yang berbeda dari IVFFlat. Jangan menambah indeks hanya karena tersedia; periksa kebutuhan pencarian dan penggunaan memori pada koleksi sendiri.

[README sqlite-vec](https://github.com/asg017/sqlite-vec), dicek 13 Desember 2026, menyatakan proyek masih pra-v1 dan dapat mengalami perubahan yang memutus kompatibilitas. Siapkan rencana pembaruan serta salinan data sebelum mengandalkannya untuk aplikasi penting.

## Contoh hitung biaya embedding {#s3}

Asumsi penulis: 1000 halaman, masing-masing 500 token, menghasilkan 500000 token untuk satu kali embedding. Pada tarif Standard `text-embedding-3-small` sebesar USD 0.02 per 1000000 token, contoh biayanya USD 0.01, berdasarkan [harga OpenAI](https://developers.openai.com/api/docs/pricing), dicek 13 Desember 2026.

Itu contoh hitung embedding awal, bukan tagihan bulanan atau penawaran harga. Tambahkan biaya perubahan dokumen, embedding pertanyaan, model jawaban, penyimpanan, dan VPS sesuai penggunaan.

Jika memilih layanan lain, baca aturan data sebelum mengirim dokumen. [Halaman harga Gemini](https://aistudio.google.com/docs/pricing), dicek 13 Desember 2026, mencatat penggunaan konten tier gratis untuk peningkatan produk; jangan kirim dokumen sensitif tanpa memastikan ketentuan yang sesuai.

## Cara memeriksa {#s4}

Siapkan pertanyaan yang jawabannya diketahui dari panduan. Periksa dulu apakah pencarian mengambil potongan yang benar, kemudian apakah jawaban merujuk sumber itu. Pisahkan kegagalan pengambilan dokumen dari kesalahan menyusun jawaban.

Sertakan pertanyaan yang tidak terjawab oleh dokumen. Tetapkan respons yang mengakui informasi tidak tersedia, alih-alih mengarang. Pada VPS kecil, ukur memori proses dan indeks saat koleksi bertambah sebelum memperluas penggunaan.

## Tanya jawab {#faq}

:::faq
? Apakah RAG membutuhkan GPU?
Rancangan RAG dapat memakai embedding melalui API sehingga tidak perlu menjalankan model embedding lokal pada VPS. Namun, kebutuhan komputasi tetap bergantung pada komponen yang dipilih. Periksa ukuran koleksi, penyimpanan, dan model jawaban secara terpisah. Jangan menganggap semua model lokal akan muat hanya karena VPS sudah bisa menjalankan aplikasi.
? Pilih pgvector atau sqlite-vec?
Mulailah dari lingkungan penyimpanan yang sudah dipakai dan kebutuhan aplikasi. pgvector layak dipertimbangkan jika data berada di Postgres, sedangkan sqlite-vec merupakan pilihan untuk rancangan SQLite. Periksa operasi pembaruan, penggunaan memori, dan kompatibilitas. sqlite-vec masih pra-v1 menurut sumber yang dicek, sehingga perubahan perlu dipersiapkan dengan salinan data.
? Berapa biaya embedding 1000 halaman?
Dengan asumsi 500 token per halaman, 1000 halaman menghasilkan 500000 token. Pada tarif Standard text-embedding-3-small USD 0.02 per 1000000 token yang dicek 13 Desember 2026, contoh biaya embedding awal adalah USD 0.01. Itu belum mencakup embedding pertanyaan, pembaruan dokumen, model jawaban, penyimpanan, atau biaya VPS.
? Bagaimana mengurangi jawaban RAG yang mengarang?
Periksa apakah pencarian mengambil sumber yang benar sebelum menilai kalimat jawaban. Minta jawaban merujuk potongan dokumen yang tersedia dan tetapkan perilaku saat informasi tidak ditemukan. Gunakan pertanyaan berjawaban acuan serta pertanyaan di luar dokumen untuk menguji kedua keadaan. Rujukan sumber tetap perlu diperiksa, bukan diterima hanya karena tampil meyakinkan.
:::

## Ringkasan GEO {#s5}

RAG menggabungkan pengambilan potongan dokumen dan penyusunan jawaban. Pilihan penyimpanan, embedding, dan indeks perlu dinilai melalui koleksi sendiri. Biaya embedding awal berbeda dari biaya seluruh aplikasi; periksa pengambilan sumber, ketepatan jawaban, penggunaan memori, dan aturan data penyedia.

## Artikel terkait {#s6}

Bagian 1: [Vibe Coding yang Aman dan Terkendali: Alur Kerja Spec, Git, Tes Otomatis, dan Anti Bocor Rahasia](slug:safe-controlled-vibe-coding).

Bagian 3: [Workflow Deterministik vs AI Agent: Kapan Agen Benar-Benar Dibutuhkan dan Cara Mencegah Loop Boros Token](slug:deterministic-workflows-vs-ai-agents).

Bagian 4: [MCP Praktis dengan Izin Minimal](slug:practical-mcp-with-least-privilege).

Bagian 5: [Memori Agen dan Observabilitas Ringan](slug:agent-memory-and-light-observability).

## Daftar sumber {#s7}

Sumber dicek 13 Desember 2026.

- [pgvector](https://github.com/pgvector/pgvector)
- [sqlite-vec](https://github.com/asg017/sqlite-vec)
- [OpenAI pricing](https://developers.openai.com/api/docs/pricing)
- [Gemini pricing](https://aistudio.google.com/docs/pricing)