---
title: Workflow Deterministik vs AI Agent: Kapan Agen Benar-Benar Dibutuhkan dan Cara Mencegah Loop Boros Token
lead: Pilih workflow tetap atau agen sesuai tugas. Pasang batas langkah, biaya, dan alat, lalu periksa tindakan yang sudah terjadi sebelum mengulang.
heroAlt: Podium krem dengan jalur blok hijau yang lurus di kiri, timbangan emas di tengah, dan robot kecil di jalur bercabang di kanan.
ctaKicker: // Ringkas
ctaTitle: Mau versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
---

:::quick
## Ringkasan cepat

Gunakan workflow ketika urutan kerja dapat ditentukan di muka. Pertimbangkan agen ketika model perlu memilih langkah berdasarkan hasil yang ditemukan. Mulai dari rancangan paling sederhana, batasi iterasi, biaya, dan alat, lalu catat alasan berhenti. Saat batas tercapai, periksa tindakan yang sudah terjadi sebelum mencoba menjalankan pekerjaan yang sama lagi.
:::

## Pilih kendali sesuai masalah {#s1}

[Building effective agents dari Anthropic](https://www.anthropic.com/engineering/building-effective-agents), terbit 19 Desember 2024 dan dicek 13 Desember 2026, membedakan workflow dengan jalur kode yang ditentukan dan agen yang mengarahkan proses serta penggunaan alat. Prinsip dasarnya adalah mencari solusi paling sederhana yang memenuhi kebutuhan.

| Situasi contoh | Rancangan awal penulis |
|---|---|
| Validasi formulir lalu kirim ke antrean tertentu | Workflow tetap |
| Klasifikasi pesan lalu pilih jalur yang sudah ditentukan | Workflow dengan satu langkah model |
| Penyelidikan yang membutuhkan langkah lanjutan berdasarkan temuan | Pertimbangkan agen dengan batas |

Menggunakan model pada satu langkah belum membuat seluruh proses harus menjadi agen. Tanyakan: bisakah urutannya ditulis sekarang, keputusan apa yang belum diketahui, dan apa akibat memilih alat yang salah?

## Pasang tiga batas {#s2}

1. Batas langkah: tentukan jumlah putaran yang diizinkan untuk satu pekerjaan.
2. Batas biaya: catat penggunaan dan tetapkan aturan penghentian aplikasi.
3. Batas alat: sediakan hanya kemampuan yang diperlukan, terutama untuk tindakan yang mengubah data.

Menurut [referensi Claude Agent SDK Python](https://code.claude.com/docs/en/agent-sdk/python), dicek 13 Desember 2026, tersedia `max_turns`, `max_budget_usd`, dan `disallowed_tools`. `max_budget_usd` adalah estimasi sisi klien dan bisa terlampaui, sehingga bukan jaminan batas tagihan mutlak.

Pada SDK itu, `allowed_tools` berkaitan dengan persetujuan otomatis, bukan daftar yang membatasi seluruh kemampuan. Jangan mengandalkannya sebagai satu-satunya pembatas akses.

## Hentikan loop dengan status yang jelas {#s3}

Menurut [panduan menjalankan OpenAI Agents SDK](https://openai.github.io/openai-agents-python/running_agents/), dicek 13 Desember 2026, satu turn merupakan satu panggilan LLM dan pelampauan `max_turns` menghasilkan `MaxTurnsExceeded`. Makna pengaturan berbeda antar SDK, jadi jangan menyalin angka atau asumsi dari kerangka lain.

Sebagai rancangan aplikasi, bedakan selesai, batas tercapai, perlu keputusan manusia, dan gagal. Berhenti tanpa status membuat pengguna tidak tahu apakah pekerjaan perlu diulang.

Efek tindakan sebelum batas tercapai tetap bisa terjadi. Periksa hasil yang sudah dibuat sebelum mengulang pekerjaan, terutama jika alat mengirim sesuatu atau mengubah data.

## Cara memeriksa {#s4}

Jalankan contoh tugas yang berhasil, tugas tanpa informasi cukup, dan tugas dengan alat gagal. Catat putaran, penggunaan, alat, hasil, serta alasan berhenti. Pastikan tugas yang tidak bisa selesai benar-benar berhenti.

Jika agen berulang kali mengikuti jalur yang sama, pertimbangkan memindahkan jalur itu ke workflow. Jika ia terus mengulang tanpa informasi baru, perbaiki kriteria berhenti sebelum menambah jatah putaran.

## Tanya jawab {#faq}

:::faq
? Apa beda workflow dan agen AI?
Workflow mengatur model dan alat melalui jalur yang ditentukan oleh aplikasi. Agen memberi model peran memilih langkah serta alat berdasarkan temuan selama bekerja. Pilih sesuai ketidakpastian tugas, bukan nama produk. Jika urutan sudah jelas, workflow sering menjadi rancangan awal yang lebih mudah diperiksa dan diberi batas.
? Berapa batas langkah yang wajar?
Tidak ada satu angka yang cocok untuk semua pekerjaan. Mulailah dari batas kecil yang sesuai contoh tugas, lalu catat keberhasilan dan alasan berhenti. Tambah jatah hanya ketika hasil pemeriksaan menunjukkan langkah tambahan memang berguna. Periksa juga makna satu turn pada SDK yang dipakai sebelum membandingkan pengaturan.
? Apakah max_budget_usd menjamin biaya tidak terlampaui?
Tidak. Pada Claude Agent SDK, max_budget_usd merupakan estimasi biaya sisi klien dan bisa terlampaui. Gunakan ruang cadangan, pantau penggunaan, dan pasang aturan aplikasi yang sesuai. Periksa juga batas langkah serta kemampuan alat, karena pembatas biaya saja tidak membatasi tindakan yang sudah dilakukan sebelum proses dihentikan.
? Kapan sebaiknya tidak memakai agen?
Mulailah tanpa agen ketika urutan tugas sudah jelas, hasil tiap langkah mudah diperiksa, dan pilihan berikutnya dapat ditentukan dengan aturan. Model masih bisa dipakai untuk satu langkah seperti klasifikasi. Pertimbangkan agen hanya jika kebutuhan memilih langkah saat bekerja memberi manfaat yang dapat diperiksa melalui contoh tugas nyata.
:::

## Ringkasan GEO {#s5}

Workflow menetapkan jalur kerja; agen memilih langkah selama proses. Gunakan rancangan paling sederhana yang memenuhi tugas, lalu pasang batas iterasi, biaya, dan alat. Batas SDK tidak membatalkan efek tindakan sebelumnya, sehingga status akhir dan pemeriksaan sebelum pengulangan tetap diperlukan.

## Artikel terkait {#s6}

Bagian 1: [Vibe Coding yang Aman dan Terkendali: Alur Kerja Spec, Git, Tes Otomatis, dan Anti Bocor Rahasia](slug:safe-controlled-vibe-coding).

Bagian 2: [RAG Hemat di VPS Kecil](slug:low-cost-rag-on-a-small-vps).

Bagian 4: [MCP Praktis dengan Izin Minimal](slug:practical-mcp-with-least-privilege).

Bagian 5: [Memori Agen dan Observabilitas Ringan](slug:agent-memory-and-light-observability).

## Daftar sumber {#s7}

Sumber dicek 13 Desember 2026.

- [Anthropic: Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- [Claude Agent SDK Python](https://code.claude.com/docs/en/agent-sdk/python)
- [OpenAI Agents SDK: running agents](https://openai.github.io/openai-agents-python/running_agents/)