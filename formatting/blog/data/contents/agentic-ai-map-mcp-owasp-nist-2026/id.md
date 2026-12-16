---
title: Peta Agentic AI 2026: Standar MCP, OWASP, dan NIST
lead: Pahami Agentic AI akhir 2026: cara kerja agent, koneksi MCP, risiko OWASP dan draf NIST, serta empat tipe platform untuk memilih langkah awal yang sesuai.
heroAlt: Peta Agentic AI 2026 menghubungkan MCP, OWASP, dan NIST dengan empat jalur: cloud, server, desktop, dan kode.
ctaKicker: // Mulai
ctaTitle: Siap mencoba?
ctaText: Lompat ke rencana 15 menit pertama.
ctaBtn: Buka rencananya
ctaHref: #s5
nextKicker: // Berikutnya
nextTitle: G2: Perbandingan 4 AI Agent Cloud 2026
nextText: Segera hadir. Sementara itu, baca panduan Serial A tentang membatasi wewenang agent.
nextBtn: Lihat semua artikel
nextHref: ../../
---

:::quick
## Ringkasan cepat

1. Agent menyusun langkah, memanggil tool, memeriksa hasil, lalu melanjutkan atau berhenti.
2. MCP `2026-07-28` mengatur koneksi Host, Client, dan Server melalui JSON-RPC 2.0.
3. OWASP Top 10 for Agentic Applications 2026 memakai kode `ASI01` sampai `ASI10`. Kedua dokumen NIST yang dibahas di sini masih draf publik.
4. Pilihan platform dapat dipetakan menjadi cloud siap pakai, gateway self-host, desktop local-first, dan loop API buatan sendiri.
5. Mulai dengan akses baca-saja, persetujuan tindakan berdampak, batas biaya serta putaran, dan log aksi.
:::

Kamu ingin AI membaca laporan, mencari informasi tambahan, lalu menyiapkan balasan email. Begitu AI diberi akses berkas dan alat kerja, kamu perlu menentukan tindakan yang boleh dilakukan serta kapan ia harus meminta persetujuan.

Agentic AI adalah pendekatan yang menghubungkan penalaran model dengan tindakan dan pemeriksaan hasil dalam loop. MCP mengatur koneksi aplikasi AI ke tool dan data. OWASP membantu mengenali risiko aplikasi agentic, sementara draf NIST memberi istilah untuk serangan dan pengelolaan risikonya.

:::fold title="Bagian 1, Serial G: Agentic AI & Platform Bot 2026-2027"
- G1: Peta Agentic AI 2026, artikel ini.
- G2: Perbandingan 4 AI Agent Cloud 2026 (segera).
- G3: Perbandingan 6 AI Agent Lokal & Self-Host 2026 (segera).
- G6: Bangun Agent AI Pertama (segera).
:::

## 1. Dari chatbot ke loop kerja agent {#s1}

### 1.1 Apa yang berubah ketika AI bisa bertindak?

Dalam percakapan teks sederhana, kamu mengirim pertanyaan dan menerima jawaban. Agent dapat melanjutkan pekerjaan dengan memanggil tool, membaca hasil panggilannya, lalu menentukan langkah berikutnya. Ia juga perlu berhenti ketika target selesai, hasil tidak sesuai, atau tindakan berikutnya membutuhkan izin.

Sebagai contoh ilustratif, bayangkan kamu ingin merangkum 3 laporan PDF dan menyiapkan draf balasan email. Agent membaca berkas yang diizinkan, membandingkan isinya, lalu menyusun draf. Jika ada laporan yang belum tersedia, langkah berikutnya dapat berupa permintaan berkas tambahan. Mengirim draf menjadi tindakan terpisah yang perlu kamu setujui.

Saat memilih produk, periksa apakah kamu dapat melihat tindakan agent dan menghentikannya sebelum tindakan berdampak.

![Alur chatbot bergerak lurus dari masukan ke jawaban, sedangkan agen AI mengulang siklus perencanaan, penggunaan alat, pemeriksaan hasil, dan persetujuan manusia.](2026-12-11-g1-isi-1-v1.webp)

### 1.2 Tool, konteks, dan batas otonomi

Tool memberi agent kemampuan seperti mencari dokumen atau memanggil API. Konteks menyimpan hasil langkah sebelumnya agar informasi itu bisa dipakai lagi. Otonomi berbatas menentukan sejauh mana agent boleh melanjutkan pekerjaan tanpa bertanya.

Bedakan konteks antar-langkah dari memori lintas sesi. Tanyakan apa yang disimpan dan bagaimana kamu mengoreksi informasi yang keliru.

Untuk alur tetap seperti memindahkan isian formulir ke spreadsheet, pertimbangkan otomatisasi biasa. Ikuti Serial F, Otomatisasi Tanpa Coding (segera), jika kamu tidak membutuhkan loop yang memilih langkah berikutnya.

## 2. MCP menghubungkan aplikasi dengan tool {#s2}

### 2.1 Host, Client, dan Server

MCP, singkatan Model Context Protocol, memakai JSON-RPC 2.0 untuk komunikasi antara aplikasi AI dan penyedia tool atau data. Host adalah aplikasi yang kamu gunakan. Client berada di dalam Host dan mengelola koneksi. Server menyediakan kemampuan yang dapat diminta melalui protokol tersebut. ~[S1]

Spesifikasi stabil yang tercatat pada 11 Desember 2026 adalah `2026-07-28`. Rilis ini membawa inti protokol stateless dan pengerasan otorisasi. Gunakan nomor spesifikasi ketika mencocokkan dokumentasi serta implementasi; dukungan sebuah kemampuan tetap perlu diperiksa pada aplikasi yang kamu pilih. ~[S1]

MCP dirilis sebagai proyek open source pada 25 November 2024 dan bergabung dengan Agentic AI Foundation di bawah Linux Foundation pada Desember 2025. Catatan resminya pada 24 November 2026 melaporkan lebih dari 5 miliar unduhan SDK dan lebih dari 2.500 kontributor unik. Angka unduhan itu adalah ukuran distribusi SDK, bukan jumlah pengguna aktif. ~[S2]

Pengumuman 11 November 2026 menetapkan siklus spesifikasi 6 bulanan, dengan target berikutnya `2027-03-30` dan `2027-09-28`. Target jadwal perlu dibedakan dari rilis yang sudah tersedia. ~[S3]

![Host dan klien terhubung melalui MCP dan JSON-RPC 2.0 ke server dokumen, kalender, dan basis data.](2026-12-11-g1-isi-2-v1.webp)

### 2.2 Status kemampuan yang perlu dibaca terpisah

Elicitation hadir sejak spesifikasi `2025-06-18` dan memberi mekanisme terstruktur untuk meminta informasi tambahan dari pengguna. Mekanisme ini dapat membantu interaksi sebelum pekerjaan berlanjut; kebijakan persetujuan tindakan tetap harus dirancang pada aplikasi. ~[S1]~[S2]

Tasks berkembang dari `SEP-1686` menjadi usulan ekstensi `SEP-2663` untuk pekerjaan berdurasi panjang. Skills over MCP tercatat beta pada Oktober 2026, sedangkan Events beta pada November 2026. Jangan menyamakan status beta tersebut dengan seluruh kemampuan dalam spesifikasi stabil. ~[S2]~[S3]

:::fold title="Contoh bentuk permintaan tool melalui MCP"
Contoh ilustratif ini meminta ringkasan tagihan bulan `2026-12`. Nama tool dan argumennya adalah contoh; server penerima harus menyediakan tool yang sesuai.

```
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "read_invoice_summary",
    "arguments": {
      "month": "2026-12",
      "readOnly": true
    }
  }
}
```

Argumen `readOnly` pada contoh tidak menggantikan pembatasan akses di server. Tentukan izin pada sistem yang menyediakan datanya.
:::

## 3. Gunakan OWASP dan NIST untuk menentukan batas tindakan {#s3}

### 3.1 Empat risiko yang dekat dengan pekerjaan sehari-hari

OWASP Top 10 for Agentic Applications 2026 memuat 10 kategori risiko. Empat di antaranya dapat kamu gunakan untuk meninjau rancangan awal: ~[S4]

- `ASI01: Agent Goal Hijack`: instruksi tersembunyi pada bahan yang dibaca mengalihkan tujuan agent.
- `ASI02: Tool Misuse and Exploitation`: tool atau parameternya dipakai di luar maksud tugas.
- `ASI03: Identity and Privilege Abuse`: identitas dan hak akses digunakan secara berlebihan atau disalahgunakan.
- `ASI06: Memory & Context Poisoning`: informasi keliru masuk ke konteks atau memori dan memengaruhi pekerjaan berikutnya.

Misalnya, halaman web yang sedang diringkas dapat memuat instruksi untuk mengambil dokumen lain. Perlakukan halaman itu sebagai bahan bacaan. Hak untuk membaca halaman tidak otomatis menjadi izin mengambil atau mengirim data lain.

Panduan OWASP *Securing Agentic Applications V2*, terbit 10 November 2026, membahas arsitektur aman, identitas, proteksi runtime, rantai pasok, dan pengujian. Gunakan kategori risiko untuk menemukan pertanyaan, lalu panduan tersebut untuk meninjau kontrolnya. ~[S5]

:::fold title="Daftar lengkap OWASP Top 10 Agentic 2026"
| Kode | Nama resmi |
|---|---|
| ASI01 | Agent Goal Hijack |
| ASI02 | Tool Misuse and Exploitation |
| ASI03 | Identity and Privilege Abuse |
| ASI04 | Agentic Supply Chain Vulnerabilities |
| ASI05 | Unexpected Code Execution (RCE) |
| ASI06 | Memory & Context Poisoning |
| ASI07 | Insecure Inter-Agent Communication |
| ASI08 | Cascading Failures |
| ASI09 | Human-Agent Trust Exploitation |
| ASI10 | Rogue Agents |

Sumber: OWASP Top 10 for Agentic Applications 2026, diperiksa 11 Desember 2026. ~[S4]
:::

### 3.2 Dua draf NIST akhir 2026

NIST SP `2400-102e2026 ipd`, terbit 9 November 2026, menambahkan pembahasan sistem Agentic SI dan taksonomi serangan `NISTAML.061` sampai `NISTAML.067`. Masa komentar publik tercatat sampai 18 Desember 2026. Statusnya masih Initial Public Draft pada pemeriksaan 11 Desember 2026. ~[S6]

Draf *Super Intelligence Risk Management Framework (SI RMF) 2.0* terbit 9 Desember 2026 sebagai pembaruan AI RMF 1.0 tahun 2023. Komentar publik tercatat sampai 8 Februari 2027. Gunakan kedua draf untuk mengikuti istilah dan arah pengelolaan risiko; jangan menyebutnya aturan final yang sudah mengikat. ~[S7]

### 3.3 Empat kontrol untuk percobaan pertama

Mulai dengan akun percobaan dan akses baca-saja. Pisahkan izin membaca dokumen dari izin mengubah atau mengirimnya. Pada tahap ini, tanyakan apakah tugas tetap bisa selesai dengan akses yang lebih sempit.

Letakkan persetujuan manusia sebelum pengiriman email, penghapusan berkas, eksekusi shell, atau transaksi. Tampilkan tindakan dan sasaran yang akan disetujui sehingga kamu dapat menilai dampaknya.

Batasi jumlah putaran dan anggaran API. Tentukan kapan proses harus berhenti untuk ditinjau, terutama jika hasil tool tidak membantu menyelesaikan tugas. Simpan log tindakan yang menyebut tool, waktu, dan parameter yang diperlukan untuk menelusuri kejadian, tanpa memasukkan secret.

![Empat perisai melambangkan akses baca saja, persetujuan manusia, batas biaya dan putaran, serta log audit.](2026-12-11-g1-isi-3-v1.webp)

## 4. Empat tipe platform untuk kebutuhan berbeda {#s4}

### 4.1 Pilih berdasarkan tempat kerja dan tanggung jawabmu

Pengelompokan berikut adalah peta keputusan editorial. Gunakan untuk memilih jenis platform yang ingin dipelajari sebelum membandingkan produk, harga, atau ketersediaan akun.

| Tipe platform | Bentuk penggunaan | Cocok untuk |
|---|---|---|
| Cloud siap pakai | Aplikasi yang dikelola penyedia | Kamu yang ingin mempelajari alur agent tanpa mengurus server |
| Gateway chat dan self-host | Agent di server yang kamu kelola | Builder yang ingin mengatur kanal serta koneksi model |
| Desktop local-first | Aplikasi pada laptop atau VM | Kamu yang membutuhkan alur kerja dekat dengan berkas lokal |
| Loop API buatan sendiri | Kode Python/TypeScript, tool calling, dan MCP | Developer yang membutuhkan perilaku khusus |

Local-first menjelaskan titik awal alur kerja. Saat menilai pilihan, tetap periksa tujuan pengiriman data dan penyedia model yang dihubungkan. Jangan menyimpulkan bahwa semua data tetap di perangkat hanya dari nama kategorinya.

Periksa juga istilah lisensi. OpenBot ditulis sebagai source-available (PolyForm Noncommercial 1.0.0). Hak penggunaan komersial perlu dibaca pada lisensinya sebelum kamu memakainya untuk pekerjaan tim. ~[S8]

### 4.2 Artikel lanjutan sesuai pilihanmu

Pilih G2, Perbandingan 4 AI Agent Cloud 2026 (segera), jika kamu ingin mulai tanpa mengurus server. Untuk platform lokal atau self-host, lanjutkan ke G3, Perbandingan 6 AI Agent Lokal & Self-Host 2026 (segera).

Jika ingin membangun loop sendiri, ikuti G6, Bangun Agent AI Pertama (segera). Panduan VPS pada Serial A, khususnya [Jalankan Bot AI Pertamamu di VPS dengan Aman](slug:run-your-first-ai-bot-safely-on-vps) dan [Batasi Wewenang dan Periksa Keamanan Agent AI](slug:limit-ai-agent-permissions-and-check-security), menjadi rujukan lanjutan untuk pola izin dan pengoperasian.

## 5. Rencanakan 15 menit pertama {#s5}

Pilih satu tugas berisiko rendah, misalnya merangkum catatan rapat atau menyiapkan draf jadwal tanpa mengirimnya. Gunakan akun terpisah dan data percobaan yang boleh dibaca. Sebelum menjalankan tugas, tentukan hasil yang ingin diperiksa dan tindakan yang harus menunggu izin.

Untuk builder, mulai dengan spesifikasi MCP `2026-07-28` dan satu server baca-saja di lingkungan percobaan. Cocokkan rancangan dengan risiko `ASI01` sampai `ASI06`. Catat siapa yang memberi izin, tool yang tersedia, dan kondisi penghentian. Dengan begitu, percobaan pertama menghasilkan bahan keputusan tentang akses berikutnya.

## Tanya jawab {#s6}

:::faq
? Apa bedanya AI Agent dengan chatbot AI biasa?
Chatbot AI biasa hanya menerima teks lalu mengembalikan satu jawaban teks tanpa menyentuh sistem luar. Sebaliknya, AI Agent bekerja dalam loop berulang: menyusun rencana, memanggil tool seperti browser atau API, memeriksa hasil, lalu memperbaiki langkah sampai target tercapai atau berhenti saat batas keamanan serta persetujuan manusia tercapai.
? Apa fungsi MCP (Model Context Protocol) dalam ekosistem Agentic AI?
MCP atau Model Context Protocol adalah standar terbuka di bawah Agentic AI Foundation (Linux Foundation) yang menyatukan cara aplikasi AI terhubung ke tool, berkas, dan sumber data lewat JSON-RPC 2.0. Tanpa MCP, setiap model dan tool membutuhkan integrasi khusus. Dengan spesifikasi 2026-07-28, satu server MCP bisa dipakai banyak aplikasi.
? Mengapa builder perlu merujuk OWASP dan NIST sejak proyek agent pertama?
Karena AI Agent bisa membaca data sensitif dan menjalankan perintah nyata, kesalahan kecil langsung berdampak ke sistem atau biaya API. OWASP Top 10 Agentic 2026 dan draf NIST SP 2400-102 membantu builder mengenali risiko utama seperti pembajakan tujuan, penyalahgunaan tool, serta racun memori sejak rancangan awal.
? Pemula sebaiknya mulai dari AI Agent cloud atau langsung self-host di VPS?
Pemula tanpa latar server sebaiknya mulai dari AI Agent cloud siap pakai agar cepat memahami alur kerja tanpa mengurus VPS, Docker, atau kunci API. Pindah ke platform lokal atau self-host masuk akal ketika kamu butuh kendali data penuh, memakai kunci API sendiri, atau menekan biaya langganan tim bulanan.
:::

## Sumber dan tanggal tinjauan {#s7}

{.src-list}
1. **\[S1]** MCP Specification; Release 2026-07-28. Terbit: 28 Juli 2026. Diperiksa 11 Desember 2026. [Sumber resmi](https://modelcontextprotocol.io/specification/latest); [Pengumuman rilis](https://blog.modelcontextprotocol.io/posts/2026-07-28/). {#src-S1}
2. **\[S2]** Two Years of MCP Builders. Terbit: 24 November 2026. Diperiksa 11 Desember 2026. [Sumber resmi](https://blog.modelcontextprotocol.io/posts/mcp-turns-two/). {#src-S2}
3. **\[S3]** A More Predictable Release Cycle for MCP. Terbit: 11 November 2026. Diperiksa 11 Desember 2026. [Sumber resmi](https://blog.modelcontextprotocol.io/posts/mcp-release-cycle/). {#src-S3}
4. **\[S4]** OWASP Top 10 for Agentic Applications 2026. Terbit: 9 Desember 2025. Diperiksa 11 Desember 2026. [Halaman daftar](https://genai.owasp.org/top-10-for-agentic-applications-2026/); [Halaman rilis resmi](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/). {#src-S4}
5. **\[S5]** Securing Agentic Applications V2: A Builder & Defender's Guide. Terbit: 10 November 2026. Diperiksa 11 Desember 2026. [Sumber resmi](https://genai.owasp.org/resource/securing-agentic-applications-v2/). {#src-S5}
6. **\[S6]** NIST SP 2400-102e2026 ipd. Terbit: 9 November 2026, Initial Public Draft. Diperiksa 11 Desember 2026. [Sumber resmi](https://csrc.nist.gov/pubs/sp/2400-102/e2026/ipd). {#src-S6}
7. **\[S7]** Draft Super Intelligence Risk Management Framework (SI RMF) 2.0. Terbit: 9 Desember 2026, Initial Public Draft. Diperiksa 11 Desember 2026. [Sumber resmi](https://www.nist.gov/itl/ai-risk-management-framework). {#src-S7}
8. **\[S8]** OpenBot Guide: Is OpenBot Open Source? (PolyForm Noncommercial License 1.0.0). Diperiksa 11 Desember 2026. [Sumber resmi](https://openbot.run/guides/is-openbot-open-source). {#src-S8}