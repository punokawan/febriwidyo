---
title: Rekap AI 2026: Rilis Model, Agent, Aturan, dan Peta 2027
lead: Rekap AI 2026 dari Januari hingga Desember: model baru, AI Agent, standar MCP dan OWASP, EU AI Act, PP 33/2026 Indonesia, serta panduan siap 2027.
heroAlt: Empat panel berlambang model, agen, protokol, dan keamanan mengitari kalender 2026, dengan panah menuju kalender 2027.
ctaKicker: // Penutup
ctaTitle: Siap menyambut 2027?
ctaText: Lompat ke delapan tenggat dan enam langkah kesiapan.
ctaBtn: Buka bagian 2027
ctaHref: #s17
---

:::quick
## Ringkasan cepat

1. Model kerja terus berganti sepanjang 2026, dari GPT-5.3-Codex dan Claude Opus 4.6 pada Februari hingga GPT-6.2 Astra dan Sol pada November.
2. Agent makin dekat dengan pekerjaan harian. MCP Apps muncul pada Januari, Dots diumumkan pada September lalu diperluas global pada 2 Desember, dan Duet mencabut daftar tunggu (waitlist) pada 10 Desember.
3. MCP mendapatkan spesifikasi final `2026-07-28`. OWASP dan NIST menambah rujukan untuk mengelola risiko ketika AI diberi akses tool dan data.
4. Jadwal regulasi perlu dibaca menurut statusnya. Dua RPerpres AI Indonesia masih menunggu kepastian penetapan; PP 33/2026 dalam rekap ini memakai sumber hukum sekunder.
5. Persiapan 2027 sudah memiliki tanggal: pensiun API Januari, komentar draf NIST, jadwal MCP, dan tenggat EU AI Act. ^[R1]^[R2]^[R3]^[R4]^[R5]
:::

Tahun 2026 mengubah pertanyaan saat memilih AI. Selain menilai kualitas jawaban, kamu perlu memeriksa alat yang dapat dipakai agent, data yang dibacanya, serta apa yang terjadi ketika model berganti atau API dihentikan. Rilis produk dan keputusan pengoperasiannya perlu dibaca bersama.

Rekap ini mengikuti garis waktu per kuartal. Tanggal pengumuman, pemulihan akses, dan mulai berlakunya aturan disebut terpisah agar kamu dapat menelusuri peristiwa yang memengaruhi pekerjaanmu. Bagian akhir memetakan tenggat 2027 dan langkah yang bisa dipilih sesuai posisi pemula, tim kecil, atau developer.

Nama model, harga, dan kuota cepat berubah. Angka tarif yang disebut adalah tarif pada pengumuman bertanggal, bukan jaminan harga saat kamu membeli layanan.

## Q1: antarmuka MCP dan konteks panjang {#s2}

### Januari: tool mulai membawa antarmuka {#s3}

Pada 26 Januari 2026, MCP Apps dirilis sebagai ekstensi resmi pertama Model Context Protocol. Ekstensi ini memungkinkan server MCP menampilkan antarmuka visual interaktif di dalam aplikasi AI. Penghubung tool mulai mendapat bentuk interaksi yang dapat dilihat pengguna langsung. ^[R6]

Pada 29 sampai 30 Januari, proyek yang sebelumnya dikenal sebagai Clawdbot/Moltbot memakai nama OpenClaw. Pengumuman resminya menempatkan gateway AI lokal tersebut di bawah lisensi MIT. Peristiwa ini menjadi salah satu titik awal pembahasan agent self-host dalam kronologi tahun ini. ^[R7]

Bagi pembaca yang mulai dari aplikasi chat, kedua peristiwa itu menunjukkan pilihan tempat bekerja: antarmuka tool dalam aplikasi, atau gateway yang kamu kelola. Sebagai rekomendasi, pelajari dulu tugas serta akses yang dibutuhkan sebelum memutuskan mengurus server sendiri.

### Februari: coding, computer use, dan konteks {#s4}

Tanggal 5 Februari mempertemukan dua peluncuran. OpenAI merilis GPT-5.3-Codex untuk pekerjaan coding agentic. Anthropic meluncurkan Claude Opus 4.6 dengan konteks 1 juta token dalam beta, output 128K token, serta context compaction. Status beta konteksnya penting dipertahankan ketika membandingkan kemampuan saat peluncuran. ^[R8]

Claude Sonnet 4.6 menyusul pada 17 Februari dengan peningkatan computer use. Tarif API yang tercatat pada pengumuman adalah $3 input dan $15 output per juta token. Google DeepMind kemudian merilis Gemini 3.1 Pro pada 19 Februari. ^[R9]

### Maret: computer use menjadi kemampuan model {#s5}

OpenAI memperkenalkan GPT-5.4 pada 5 Maret, mencakup Thinking dan Pro, dengan konteks 1 juta token serta computer use bawaan. Pada 11 Maret, tim MCP menerbitkan *Understanding MCP Extensions* untuk menjelaskan modularitas protokol. ^[R10]

Rilis model dan protokol menjawab kebutuhan berbeda. Kemampuan model membantu menentukan langkah, sedangkan protokol menyediakan cara aplikasi terhubung ke tool. Dalam memilih alat, saran saya adalah memisahkan penilaian kualitas tugas dari penilaian izin tindakan: jawaban bagus belum menentukan apakah agent boleh mengirim atau mengubah data.

## Q2: pilihan model bertambah, status kebijakan belum selesai {#s6}

### April: Gemma 4 dan Muse Spark {#s7}

Google merilis Gemma 4 pada 2 April sebagai keluarga model terbuka untuk penalaran dan alur agent lokal. Meta Superintelligence Labs memperkenalkan Muse Spark pada 8 April, dengan penalaran multimodal, tool-use, visual chain of thought, dan orkestrasi multi-agent. ^[R11]

Gelombang berikutnya mencakup Claude Opus 4.7 pada 16 April, GPT-5.5 pada 23 sampai 24 April, serta pembaruan platform API/model DeepSeek pada 24 April. Tanggal itu merujuk pengumuman masing-masing penyedia, bukan pernyataan bahwa semua pengguna menerima akses pada saat yang sama. ^[R12]

### Mei: dua rancangan Perpres dan calon rilis MCP {#s8}

Menurut siaran pers JDIH Komdigi yang terbit 6 Mei, pembahasan lintas kementerian atas RPerpres Etika Kecerdasan Artifisial dan RPerpres Peta Jalan Kecerdasan Artifisial Nasional 2026-2029 rampung pada 5 Mei. Keduanya disiapkan untuk diajukan kepada Presiden. ^[R2]

Per 11 Desember, tanggal penetapan final kedua rancangan belum terverifikasi. Karena itu, rampungnya pembahasan tidak boleh dibaca sebagai pengundangan Perpres. Bagi tim yang sedang menyusun kebijakan AI, status rancangan menentukan dokumen mana yang menjadi arah kebijakan dan mana yang sudah berlaku.

Google merilis Gemini 3.5 Flash pada 19 Mei. Release Candidate MCP `2026-07-28` terbit pada 21 Mei, lalu Claude Opus 4.8 diumumkan pada 28 Mei. Release Candidate MCP pada Mei dan spesifikasi final pada Juli adalah dua tahap yang berbeda. ^[R13]

### Juni: rilis, pembatasan, lalu pemulihan akses {#s9}

Claude Fable 5 dan Mythos 5 diluncurkan pada 9 Juni. Kendali ekspor AS memicu penangguhan akses pada 12 Juni. Anthropic mengumumkan langkah pemulihan pada 30 Juni; pembaruan 1 Juli menyatakan akses penuh pulih. Urutan tanggal ini membantu menghindari kesan bahwa akses sudah pulih pada hari pengumuman rencananya. ^[R14]

Pada 30 Juni, Claude Sonnet 5 juga dirilis dengan tarif API $2 input dan $10 output per juta token. Perbandingan harga harus mempertahankan satuan input/output dan tanggalnya; tarif satu model tidak menjelaskan total biaya menjalankan aplikasi. ^[R15]

OpenAI menerbitkan pemberitahuan penghentian API enam keluarga model pada 11 Juni, dengan batas akhir 11 Desember. Daftarnya adalah `gpt-5`, `gpt-5-mini`, `gpt-5-nano`, `gpt-5-pro`, `o3`, dan `o3-pro`. Masa pemberitahuan itu menghubungkan keputusan rilis pertengahan tahun dengan pekerjaan migrasi pada akhir tahun. ^[R1]

![Linimasa dua kuartal menampilkan alat, dokumen, cip model lokal, dan gerbang akses, lalu berakhir pada gembok terbuka.](2026-12-11-ai-recap-2026-isi-1-v1.webp)

## Q3: spesifikasi final dan kalender regulasi {#s10}

### Juli: PDP Indonesia, AI Omnibus, dan MCP final {#s11}

Basis data hukum sekunder mencatat PP Nomor 33 Tahun 2026 ditetapkan dan diundangkan pada 16 Juli sebagai pelaksanaan UU 27/2022 tentang Pelindungan Data Pribadi. Metadata itu menyebut 12 Bab, 225 Pasal, LN 2026 No. 88, TLN 7190, dan tanggal berlaku 16 Januari 2027. Cakupannya termasuk dasar pemrosesan, pengendali/prosesor, transfer data, DPIA, serta pengawasan. ^[R3]

Catatan sumber: salinan PDF PP 33/2026 pada portal pemerintah belum terverifikasi per 11 Desember. Tanggal dan cakupan di atas bersumber dari Meridian Hukum, yang merujuk JDIH Setneg; salinan resmi perlu diperiksa kembali sebelum artikel tayang. Ini satu pengecualian sumber sekunder dalam kronologi.

Claude Opus 5 dirilis pada 24 Juli. Pada 27 Juli, Komisi Eropa mengumumkan berlakunya AI Omnibus, Regulasi (EU) 2026/1744. Penyesuaian jadwal mencakup Annex III pada 2 Desember 2027 dan Annex I pada 2 Agustus 2028. Jadwal kedua kategori tersebut tidak boleh digabung menjadi satu tenggat. ^[R16]^[R4]

MCP `2026-07-28` menjadi final pada 28 Juli, membawa inti protokol stateless, header-based routing, dan ekstensi formal. Untuk builder, nomor spesifikasi itu menjadi titik rujuk ketika mencocokkan implementasi dengan dokumentasinya. ^[R17]

### Agustus: transparansi dan rujukan keamanan {#s12}

Aturan transparansi Pasal 50 mulai berlaku pada 2 Agustus 2026, bersamaan dengan dimulainya penegakan di tingkat nasional dan UE untuk model GPAI, larangan praktik AI, transparansi, dan literasi AI. Ketentuan larangan dan literasi sudah berlaku sejak 2 Februari 2025; kewajiban GPAI sejak 2 Agustus 2025. OWASP menerbitkan *Top 10 for LLM Applications 2026* pada 3 Agustus. Tim MCP menyusulkan peta jalan pascarilis pada 22 Agustus. ^[R4]^[R18]

Perubahan jadwal sistem berisiko tinggi tidak berarti semua kewajiban transparansi ikut menunggu 2027. Saat membaca kalender, cocokkan tanggal dengan jenis sistem dan kewajibannya. Untuk pembaca produk, ini alasan memisahkan catatan peluncuran model dari catatan penggunaan data dan konten sintetis.

### September: generasi baru dan agent cloud {#s13}

GPT-6 Astra diperkenalkan pada awal September, diikuti GPT-6 Sol dan Luna pada 22 September. Anthropic menyatukan Cowork dan chat pada 16 September, lalu meluncurkan Claude Opus 5.5 pada 22 September dan Sonnet 5.5 pada 28 September. ^[R19]

OpenAI DevDay pada 29 September memuat lebih dari 20 pengumuman, termasuk Dots, GPT-6.1 Sol, Codex in the Cloud, Codex Security Cloud, Agents API with Computer Use, dan dukungan MCP Events. Google mengumumkan Gemini 4 Argon pada 30 September. ^[R20]

Dots pada DevDay adalah pengumuman produk. Perluasan globalnya baru dicatat pada 2 Desember. Memisahkan kedua tahap itu penting ketika kamu menelusuri kapan sebuah kemampuan diperkenalkan dan kapan jangkauan aksesnya diperluas.

## Q4: pagar agent, rilis akhir tahun, dan PQC {#s14}

### Oktober dan November {#s15}

Claude Haiku 5.5 dirilis pada 7 Oktober. Pada bulan yang sama, OWASP menerbitkan *Top 10 for Agentic Applications 2026*, memakai kode `ASI01` sampai `ASI10`. Daftar agentic perlu dibedakan dari daftar risiko aplikasi LLM yang terbit pada Agustus. ^[R21]

Pada 9 November, NIST menerbitkan Initial Public Draft SP `2400-102e2026 ipd` tentang taksonomi serangan dan mitigasi adversarial machine learning, termasuk sistem agentic, dengan masa komentar terjadwal sampai 18 Desember. Claude Fable 5.2 dan Mythos 5.2 juga diumumkan pada 9 November. OWASP menerbitkan *Securing Agentic Applications V2* pada 10 November, bersamaan dengan ketersediaan umum (GA) Gemini 4 Carbon pada 10 November; Hydrogen menyusul pada 12 November. ^[R22]

MCP menetapkan siklus rilis 6 bulanan pada 11 November. GPT-6.2 Astra dan Sol diumumkan pada 17 November. Catatan ulang tahun MCP pada 24 November menyebut lebih dari 5 miliar unduhan SDK dan lebih dari 2.500 kontributor. Unduhan SDK tidak sama dengan jumlah pengguna aktif. ^[R23]^[R24]

### Desember sampai tanggal pemeriksaan sumber {#s16}

Komisi Eropa menerbitkan pedoman transparansi Pasal 50 pada 1 Desember. Kalender resmi mencatat tenggat 2 Desember untuk larangan baru deepfake seksual non-konsensual dan CSAM serta berakhirnya transisi Pasal 50(2) bagi sistem yang sudah beredar sebelum 2 Agustus. ^[R25]^[R4]

Pada 2 Desember, OpenAI memperluas Dots secara global pada Plus, Pro, Business Standard, Business Premium, dan Enterprise, termasuk EEA, UK, serta Swiss. Dots diaktifkan secara bawaan untuk Enterprise menurut pengumuman tersebut. ^[R26]

Tiga tanggal PQC perlu dibaca terpisah: NSA menerbitkan imbauan percepatan pada 2 Desember; NIST menyampaikan pernyataan pada 3 Desember; Anthropic dan OpenAI menerbitkan pernyataan bersama pada 5 Desember. Pernyataan terakhir menyebut kelemahan matematika pada sebagian kriptografi internet lama tidak memengaruhi standar PQC NIST. Kedua lab menargetkan percepatan migrasi internal ke H1 2027. ^[R27]

Meta memperbarui pengumuman perluasan Muse pada 7 Desember. Muse Ember 1.1 muncul pada blog developer tanggal 7 dan blog riset tanggal 8 Desember. NIST memfinalkan Privacy Framework 1.1 pada 8 Desember, lalu merilis draf SI RMF 2.0 pada 9 Desember. Pada hari yang sama, Google Cloud mengumumkan Nano Banana 3. ^[R28]^[R29]^[R5]

Claude Duet membuka akses tanpa waitlist di lebih dari 150 negara pada 10 Desember, di luar EEA, UK, dan Swiss, untuk Pro, Max, Ultra, dan Team. Pada 11 Desember, batas akhir API GPT-5/o3 yang diumumkan Juni tiba. Perubahan akses aplikasi dan penghentian API adalah peristiwa berbeda yang sama-sama memengaruhi pilihan alat. ^[R30]^[R1]

![Lajur perluasan akses agen dan lajur keamanan dengan tiga penanda PQC mengarah ke kalender paruh pertama 2027.](2026-12-11-ai-recap-2026-isi-2-v1.webp)

## Siap Menyambut 2027 {#s17}

### A. Delapan tenggat dan peta jalan {#s18}

1. **6 Januari 2027:** API `tts-1`, `tts-1-hd`, dan `gpt-4o-mini-tts` dijadwalkan berhenti. Rekomendasi penggantinya adalah `gpt-realtime-2.1-mini`. ^[R1]
2. **14 Januari 2027:** API GPT-4o, GPT-4o mini, GPT-4.1, dan GPT-4.1 mini dijadwalkan berhenti; rekomendasi migrasi pada sumber adalah `gpt-6-luna`. ^[R1]
3. **16 Januari 2027:** tanggal berlaku PP 33/2026 menurut sumber sekunder. PDF pemerintah belum terverifikasi pada 11 Desember. ^[R3]
4. **8 Februari 2027:** penutupan komentar draf NIST SI RMF 2.0 yang terbit 9 Desember 2026. ^[R5]
5. **30 Maret dan 28 September 2027:** target rilis spesifikasi MCP dalam siklus 6 bulanan. ^[R23]
6. **H1 2027:** target percepatan migrasi PQC internal Anthropic dan OpenAI, bukan tenggat migrasi universal untuk semua organisasi. ^[R27]
7. **2 Agustus 2027:** target minimal satu AI regulatory sandbox beroperasi di setiap negara anggota UE. ^[R4]
8. **2 Desember 2027:** penerapan baru sistem berisiko tinggi Annex III; Annex I menyusul pada 2 Agustus 2028. ^[R4]

### B. Perkiraan dan hal yang belum pasti {#s19}

Perkiraan redaksi: agent cloud dan self-host dapat makin banyak dipakai pekerja lepas serta tim kecil pada 2027. Itu proyeksi adopsi, bukan jumlah pengguna yang sudah tercatat.

Perkiraan sekaligus opini: builder dapat lebih sering memasangkan model besar untuk perencanaan dengan model ringan untuk eksekusi berulang. Penghematan perlu dinilai pada tugas nyata. Tanggal penetapan kedua RPerpres AI dan pembentukan Badan PDP belum dapat dipastikan per 11 Desember 2026. ^[R2]

### C. Enam langkah kesiapan {#s20}

Saran redaksi berikut dapat dipilih sesuai tahapmu.

1. **Keterampilan:** pemula berlatih cek fakta; tim membedakan otomatisasi tetap dan agent; developer mendalami MCP serta evaluasi hasil tugas.
2. **Keamanan:** pemula menjaga KTP, password, dan dokumen rahasia; tim menempatkan persetujuan sebelum pengiriman atau transaksi; developer meninjau OWASP Agentic, isolasi, dan inventaris kriptografi.
3. **Biaya:** mulai dari paket gratis sesuai kebutuhan; tim meninjau kursi berbayar berdasarkan pemakaian; developer memasang spending cap, caching, dan rute model ringan.
4. **Regulasi:** pahami hak data; tim memetakan aliran data serta kontrak prosesor sambil memeriksa sumber resmi PP; developer lintas negara meninjau Pasal 50 dan jadwal Annex III.
5. **Alat:** pemula memilih satu asisten; tim mencoba akun terpisah; developer membandingkan Cloud API, gateway, atau desktop BYO CLI. Periksa hak pakai komersial proyek berlisensi source-available sebelum memakainya di produksi.
6. **Ketahanan:** pertahankan penilaian manusia; developer menyiapkan fallback dan arsitektur model-agnostic agar penghentian API tidak otomatis menghentikan layanan.

### D. Bacaan lanjutan dan satu langkah pilihanmu {#s21}

Mulai dari [Mengamankan VPS Pertamamu Sebelum Dipakai untuk Produksi](https://punokawan.github.io/febriwidyo/blog/secure-your-first-vps/id/), [Simpan Secret dan Kunci API dengan Aman di VPS](https://punokawan.github.io/febriwidyo/blog/store-secrets-and-api-keys-safely-vps/id/), [Jalankan Bot AI Pertamamu di VPS dengan Aman](https://punokawan.github.io/febriwidyo/blog/run-your-first-ai-bot-safely-on-vps/id/), atau [Batasi Wewenang dan Periksa Keamanan Agent AI](https://punokawan.github.io/febriwidyo/blog/limit-ai-agent-permissions-and-check-security/id/).

Bacaan lanjutan yang disiapkan: Amankan VPS Baru dalam 10 Menit (SSH Key, Firewall, Update) (segera); Kebiasaan Aman API Key: Simpan, Batasi, Ganti Saat Bocor (segera); Hemat Token: Rapikan Konteks Sebelum Kirim Prompt (segera); Atur Batas Biaya dan Alarm Penggunaan API (segera); Jangan Terkunci Satu API: Siapkan Cadangan Penyedia (segera); Peta Dasar System Design untuk Pemula AI dan Builder (segera); Desain Tahan Gagal: Timeout, Retry, dan Fallback AI (segera); Observability dan Evaluasi untuk Agent AI (segera); Belajar AI dari Nol: Kenali 6 Level Penggunaannya (segera); Asisten AI Pertama: Pilih Gratis atau Berbayar? (segera); Otomatisasi Tanpa Coding: Mulai dari Satu Tugas (segera).

Pilih satu langkah sesuai kebutuhanmu: amankan satu akun atau kunci API, periksa data pribadi yang masuk ke alat AI, lalu tandai hub ini untuk mengikuti 2027. Untuk pemetaan menjelang tanggal PP 16 Januari, gunakan catatan sumber sekunder di atas sambil memeriksa salinan pemerintah.

![Delapan kelompok tenggat 2027, termasuk satu kelompok dengan dua penanda dan satu rentang, berdampingan dengan jalur enam langkah kesiapan.](2026-12-11-ai-recap-2026-isi-3-v1.webp)

## Tanya jawab {#s22}

:::faq
? Apa saja yang dirangkum dalam Rekap AI 2026 ini?
Rekap AI 2026 merangkum tonggak paling berdampak sepanjang Januari hingga Desember 2026 sebagian besar dari sumber resmi, mencakup lompatan model utama, kebangkitan AI Agent di cloud dan perangkat lokal, pematangan standar MCP, OWASP, dan NIST, hingga tenggat regulasi EU AI Act dan PP 33/2026 Indonesia serta langkah konkret menghadapi 2027.
? Bagaimana akurasi tanggal, harga API, dan aturan di rekap ini diverifikasi?
Tanggal rilis dan harga API dirujuk ke pengumuman penyedia, sedangkan tenggat aturan ke badan standar atau pemerintah, dengan tanggal cek 11 Desember 2026. PP 33/2026 merupakan pengecualian: rincian di rekap ini memakai sumber hukum sekunder karena salinan PDF pada portal JDIH pemerintah belum terverifikasi pada tanggal pemeriksaan.
? Apa tiga langkah paling mendesak yang perlu disiapkan menghadapi 2027?
Tiga persiapan paling mendesak menjelang 2027 adalah memetakan data pribadi sebelum PP 33/2026 berlaku pada 16 Januari 2027, memindahkan aplikasi dari API OpenAI yang pensiun pada Desember 2026 dan Januari 2027, serta menerapkan pagar izin minimum OWASP dan rencana migrasi kriptografi pasca-kuantum pada sistem penting.
:::

## Sumber dan tanggal pemeriksaan {#s23}

{.src-list}
- R1. OpenAI API deprecations. Tanggal sumber atau jadwal: 2026-06-11; 2026-12-11; 2027-01-06; 2027-01-14. Dicek 11 Desember 2026. [Sumber 1](https://developers.openai.com/api/docs/deprecations). {#R1}
- R2. Komdigi: RPerpres Etika KA dan Peta Jalan KA. Tanggal sumber atau jadwal: 2026-05-06. Dicek 11 Desember 2026. [Sumber 1](https://jdih.komdigi.go.id/berita/view/116). {#R2}
- R3. PP 33/2026, Meridian Hukum (sumber sekunder). Tanggal sumber atau jadwal: 2026-07-16. Dicek 11 Desember 2026. [Sumber 1](https://meridianhukum.com/peraturan/pp-no-33-tahun-2026). {#R3}
- R4. EU AI Omnibus; AI Act implementation timeline. Tanggal sumber atau jadwal: 2026-07-27; kalender dicek 2026-12-11. Dicek 11 Desember 2026. [Sumber 1](https://digital-strategy.ec.europa.eu/en/news/ai-omnibus-enters-force); [Sumber 2](https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act); [Sumber 3](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=OJ:L_202601744). {#R4}
- R5. NIST SI RMF 2.0 draft. Tanggal sumber atau jadwal: 2026-12-09. Dicek 11 Desember 2026. [Sumber 1](https://www.nist.gov/itl/ai-risk-management-framework). {#R5}
- R6. MCP Apps. Tanggal sumber atau jadwal: 2026-01-26. Dicek 11 Desember 2026. [Sumber 1](https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/). {#R6}
- R7. Introducing OpenClaw. Tanggal sumber atau jadwal: 2026-01-29 sampai 2026-01-30. Dicek 11 Desember 2026. [Sumber 1](https://openclaw.ai/blog/introducing-openclaw). {#R7}
- R8. GPT-5.3-Codex; Claude Opus 4.6. Tanggal sumber atau jadwal: 2026-02-05. Dicek 11 Desember 2026. [Sumber 1](https://openai.com/index/introducing-gpt-5-3-codex/); [Sumber 2](https://www.anthropic.com/news/claude-opus-4-6). {#R8}
- R9. Claude Sonnet 4.6; Gemini 3.1 Pro. Tanggal sumber atau jadwal: 2026-02-17; 2026-02-19. Dicek 11 Desember 2026. [Sumber 1](https://www.anthropic.com/news/claude-sonnet-4-6); [Sumber 2](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-1-pro/). {#R9}
- R10. GPT-5.4; Understanding MCP Extensions. Tanggal sumber atau jadwal: 2026-03-05; 2026-03-11. Dicek 11 Desember 2026. [Sumber 1](https://openai.com/index/introducing-gpt-5-4/); [Sumber 2](https://blog.modelcontextprotocol.io/posts/2026-03-11-understanding-mcp-extensions/). {#R10}
- R11. Gemma 4; Muse Spark. Tanggal sumber atau jadwal: 2026-04-02; 2026-04-08. Dicek 11 Desember 2026. [Sumber 1](https://blog.google/innovation-and-ai/technology/developers-tools/gemma-4/); [Sumber 2](https://ai.meta.com/blog/introducing-muse-spark-msl/). {#R11}
- R12. Claude Opus 4.7; GPT-5.5; DeepSeek API update. Tanggal sumber atau jadwal: 2026-04-16; 2026-04-23 sampai 2026-04-24; 2026-04-24. Dicek 11 Desember 2026. [Sumber 1](https://www.anthropic.com/news/claude-opus-4-7); [Sumber 2](https://openai.com/index/introducing-gpt-5-5/); [Sumber 3](https://api-docs.deepseek.com/news/news260424). {#R12}
- R13. Gemini 3.5 Flash; MCP Release Candidate; Claude Opus 4.8. Tanggal sumber atau jadwal: 2026-05-19; 2026-05-21; 2026-05-28. Dicek 11 Desember 2026. [Sumber 1](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-5/); [Sumber 2](https://blog.modelcontextprotocol.io/posts/2026-07-28-release-candidate/); [Sumber 3](https://www.anthropic.com/news/claude-opus-4-8). {#R13}
- R14. Claude Fable 5 / Mythos 5; Redeploying Fable 5. Tanggal sumber atau jadwal: 2026-06-09; 2026-06-30, diperbarui 2026-07-01. Dicek 11 Desember 2026. [Sumber 1](https://www.anthropic.com/news/claude-fable-5-mythos-5); [Sumber 2](https://www.anthropic.com/news/redeploying-fable-5). {#R14}
- R15. Claude Sonnet 5. Tanggal sumber atau jadwal: 2026-06-30. Dicek 11 Desember 2026. [Sumber 1](https://www.anthropic.com/news/claude-sonnet-5). {#R15}
- R16. Claude Opus 5. Tanggal sumber atau jadwal: 2026-07-24. Dicek 11 Desember 2026. [Sumber 1](https://www.anthropic.com/news/claude-opus-5). {#R16}
- R17. MCP final specification. Tanggal sumber atau jadwal: 2026-07-28. Dicek 11 Desember 2026. [Sumber 1](https://blog.modelcontextprotocol.io/posts/2026-07-28/). {#R17}
- R18. OWASP LLM Top 10; MCP roadmap. Tanggal sumber atau jadwal: 2026-08-03; 2026-08-22. Dicek 11 Desember 2026. [Sumber 1](https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/); [Sumber 2](https://blog.modelcontextprotocol.io/posts/mcp-roadmap/). {#R18}
- R19. GPT-6; Claude unified experience and 5.5 models. Tanggal sumber atau jadwal: 2026-09 (Astra); 2026-09-22; 2026-09-16; 2026-09-22; 2026-09-28. Dicek 11 Desember 2026. [Sumber 1](https://openai.com/index/gpt-6-astra/); [Sumber 2](https://openai.com/index/introducing-gpt-6-sol-and-luna/); [Sumber 3](https://claude.com/resources/articles/cowork-is-now-claude); [Sumber 4](https://www.anthropic.com/news/claude-opus-5-5); [Sumber 5](https://www.anthropic.com/news/claude-sonnet-5-5). {#R19}
- R20. OpenAI DevDay; Gemini 4 Argon. Tanggal sumber atau jadwal: 2026-09-29; 2026-09-30. Dicek 11 Desember 2026. [Sumber 1](https://openai.com/index/devday-2026-recap/); [Sumber 2](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-argon/). {#R20}
- R21. Claude Haiku 5.5; OWASP Agentic Top 10. Tanggal sumber atau jadwal: 2026-10-07; 2026-10. Dicek 11 Desember 2026. [Sumber 1](https://www.anthropic.com/news/claude-haiku-5-5); [Sumber 2](https://genai.owasp.org/top-10-for-agentic-applications-2026/). {#R21}
- R22. NIST AML draft; Claude 5.2; OWASP V2; Gemini 4. Tanggal sumber atau jadwal: 2026-11-09; 2026-11-09; 2026-11-10; 2026-11-10; 2026-11-12. Dicek 11 Desember 2026. [Sumber 1](https://csrc.nist.gov/pubs/sp/2400-102/e2026/ipd); [Sumber 2](https://www.anthropic.com/claude-fable-and-mythos-5-2); [Sumber 3](https://genai.owasp.org/resource/securing-agentic-applications-v2/); [Sumber 4](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-carbon-now-available/); [Sumber 5](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-4-hydrogen/). {#R22}
- R23. MCP release cycle; Two Years of MCP. Tanggal sumber atau jadwal: 2026-11-11; 2026-11-24. Dicek 11 Desember 2026. [Sumber 1](https://blog.modelcontextprotocol.io/posts/mcp-release-cycle/); [Sumber 2](https://blog.modelcontextprotocol.io/posts/mcp-turns-two/). {#R23}
- R24. GPT-6.2 Astra and Sol. Tanggal sumber atau jadwal: 2026-11-17. Dicek 11 Desember 2026. [Sumber 1](https://openai.com/index/introducing-gpt-6-2-astra-sol/). {#R24}
- R25. EU Article 50 transparency guidelines. Tanggal sumber atau jadwal: 2026-12-01. Dicek 11 Desember 2026. [Sumber 1](https://digital-strategy.ec.europa.eu/en/policies/guidelines-ai-transparency-obligations). {#R25}
- R26. Dots global expansion. Tanggal sumber atau jadwal: 2026-12-02. Dicek 11 Desember 2026. [Sumber 1](https://openai.com/index/bringing-dots-to-more-people-in-chatgpt/). {#R26}
- R27. NSA; NIST; Anthropic and OpenAI PQC statements. Tanggal sumber atau jadwal: 2026-12-02; 2026-12-03; 2026-12-05. Dicek 11 Desember 2026. [Sumber 1](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/); [Sumber 2](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security); [Sumber 3](https://www.anthropic.com/news/joint-statement-cryptography); [Sumber 4](https://openai.com/index/joint-statement-recent-advances-cryptography/). {#R27}
- R28. Muse expansion; Muse Ember 1.1. Tanggal sumber atau jadwal: 2026-11-23, diperbarui 2026-12-07; 2026-12-07; 2026-12-08. Dicek 11 Desember 2026. [Sumber 1](https://about.fb.com/news/2026/11/muse-is-rolling-out-to-more-people-around-the-world-muse-does-the-work-you-stay-in-control/); [Sumber 2](https://dev.meta.ai/resources/blog/build-with-muse-ember-1-1); [Sumber 3](https://research.meta.ai/blog/muse-ember-1-1). {#R28}
- R29. NIST Privacy Framework 1.1; Nano Banana 3. Tanggal sumber atau jadwal: 2026-12-08; 2026-12-09. Dicek 11 Desember 2026. [Sumber 1](https://www.nist.gov/privacy-framework); [Sumber 2](https://cloud.google.com/blog/products/ai-machine-learning/announcing-nano-banana-3). {#R29}
- R30. Claude Duet waitlist lifted. Tanggal sumber atau jadwal: 2026-12-10. Dicek 11 Desember 2026. [Sumber 1](https://claude.com/resources/articles/claude-duet-waitlist-lifted). {#R30}
