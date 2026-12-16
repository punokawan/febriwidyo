---
title: MCP Praktis dengan Izin Minimal
lead: Periksa kemampuan server MCP sebelum memasang. Mulai dari scope sempit, lindungi token, dan batasi server lokal dengan lingkungan yang sesuai.
heroAlt: Robot kecil di samping hub penghubung hijau yang tersambung ke basis data, map, dan kalender lewat gembok kecil, hanya satu yang terbuka dengan kunci emas.
ctaKicker: // Ringkas
ctaTitle: Mau versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
---

:::quick
## Ringkasan cepat

Memasang server MCP berarti menambahkan kemampuan yang perlu diperiksa, bukan sekadar menambah percakapan. Tinjau sumber, perintah, alat, dan izin yang diminta. Mulai dari akses paling kecil untuk satu tugas, lalu tambahkan hanya jika diperlukan. Pisahkan kredensial sesuai tujuannya dan uji tindakan yang seharusnya ditolak sebelum menghubungkan data penting.
:::

## Fokus pada keputusan sebelum memasang {#s1}

MCP menghubungkan host aplikasi, klien, dan server yang menyediakan kemampuan. Artikel ini berfokus pada pemilihan serta pemasangan server; pengenalan konsep dan batas alat dibahas lebih jauh pada artikel terkait.

[Spesifikasi MCP versi 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28), dicek 13 Desember 2026, menekankan persetujuan pengguna dan keselamatan alat. Deskripsi serta anotasi alat tidak otomatis tepercaya. Nilai server dari asal, kemampuan, dan cara kerjanya, bukan hanya nama alat yang terlihat ramah.

## Daftar periksa satu server {#s2}

Sebagai rancangan latihan, mulai dari tugas membaca dokumen tanpa mengubahnya.

| Pertanyaan | Keputusan yang diperlukan |
|---|---|
| Siapa penerbitnya? | Periksa sumber dan dokumentasi |
| Apa perintah lokalnya? | Baca perintah penuh sebelum dijalankan |
| Data apa yang dapat diakses? | Pilih lokasi dan izin terbatas |
| Apakah dapat menulis atau mengirim? | Aktifkan hanya untuk kebutuhan nyata |
| Bagaimana akses dicabut? | Siapkan cara melepas koneksi dan kredensial |

Menurut [panduan keamanan MCP versi 2026-07-28](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices), dicek 13 Desember 2026, scope perlu dimulai dari minimum lalu dinaikkan sesuai kebutuhan. Scope berarti cakupan izin. Hindari wildcard dan server yang mengiklankan semua scope sekaligus. Saat persetujuan, periksa scope yang diminta dan tolak yang berlebih.

## Jaga batas kredensial {#s3}

Panduan yang sama melarang token passthrough: server tidak boleh menerima token yang tidak diterbitkan untuknya. Jangan menyerahkan token suatu layanan begitu saja ke server lain sebagai jalan pintas integrasi.

Sebelum menyetujui akses, cocokkan tujuan permintaan, layanan yang dituju, dan cakupan yang diminta. Jika tugas hanya membaca satu sumber, akses menulis ke semua sumber tidak sesuai kebutuhan latihan tersebut.

## Batasi server lokal {#s4}

Panduan MCP menyarankan pemeriksaan perintah penuh dan sandbox untuk server lokal. Transport stdio membatasi akses ke hubungan klien, tetapi bukan pengganti pembatasan akses berkas atau kemampuan proses.

Jalankan percobaan pertama di lingkungan dengan akses terbatas. Gunakan data contoh, lalu pastikan server tidak dapat menjangkau lokasi atau tindakan yang tidak dibutuhkan.

## Cara memeriksa {#s5}

Coba satu operasi yang memang diizinkan dan satu operasi yang seharusnya ditolak. Catat alat yang tersedia dan hasil penolakan. Periksa kembali izin ketika kebutuhan berubah atau server diperbarui.

Jika host tidak menyediakan pembatas yang diperlukan, kurangi kemampuan integrasi atau pilih lingkungan lain yang dapat menegakkannya. Label izin minimal baru berguna jika pembatasannya benar-benar bekerja.

## Tanya jawab {#faq}

:::faq
? Apakah server MCP dari internet otomatis aman?
Tidak. Server dapat menyediakan alat yang menjalankan tindakan nyata, sehingga asal, perintah, akses data, dan izin perlu diperiksa sebelum dipasang. Mulailah dengan data contoh serta akses terbatas. Jangan menyimpulkan aman hanya dari deskripsi alat atau nama penerbit; periksa kemampuan yang benar-benar tersedia melalui host aplikasi.
? Apa itu token passthrough?
Token passthrough berarti meneruskan token yang tidak diterbitkan untuk server penerima sebagai bagian dari integrasi. Panduan keamanan MCP melarang pola ini. Cocokkan penerima, tujuan, dan cakupan kredensial sebelum memberi akses. Jangan memakai token layanan lain sebagai jalan pintas ketika pengaturan otorisasi server belum sesuai.
? Bagaimana membatasi server MCP lokal?
Periksa perintah penuh, lalu jalankan server dalam lingkungan dengan batas akses yang sesuai kebutuhan tugas. Gunakan sandbox dan batasi lokasi data yang dapat dijangkau. Transport stdio saja bukan pengganti pembatasan proses. Uji satu operasi yang diizinkan dan satu yang ditolak sebelum menghubungkan dokumen penting atau kemampuan menulis.
:::

## Ringkasan GEO {#s6}

Pemasangan MCP dengan izin minimal memerlukan pemeriksaan penerbit, perintah, kemampuan alat, scope, dan kredensial. Mulai dengan cakupan sempit, hindari token passthrough, serta batasi proses lokal. Buktikan batas melalui operasi yang diizinkan dan operasi yang ditolak.

## Artikel terkait {#s7}

Bagian 1: [Vibe Coding yang Aman dan Terkendali: Alur Kerja Spec, Git, Tes Otomatis, dan Anti Bocor Rahasia](slug:safe-controlled-vibe-coding).

Bagian 2: [RAG Hemat di VPS Kecil](slug:low-cost-rag-on-a-small-vps).

Bagian 3: [Workflow Deterministik vs AI Agent: Kapan Agen Benar-Benar Dibutuhkan dan Cara Mencegah Loop Boros Token](slug:deterministic-workflows-vs-ai-agents).

Bagian 5: [Memori Agen dan Observabilitas Ringan](slug:agent-memory-and-light-observability).

## Daftar sumber {#s8}

Sumber dicek 13 Desember 2026.

- [MCP specification version 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28)
- [MCP security best practices version 2026-07-28](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices)