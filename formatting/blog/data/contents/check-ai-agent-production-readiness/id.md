---
title: Periksa Kesiapan Agent AI untuk Produksi
lead: Daftar periksa kesiapan produksi untuk agent AI: kriteria sukses terukur, batas langkah, penanganan galat, izin minimal, guardrails, dan pelacakan.
heroAlt: Gerbang lengkung porselen krem bertanda centang emas berdiri di atas jalur kaca tebal biru royal dari kotak server kecil, di samping tiga alat ukur bulat dan daftar periksa bercentang emas, di atas podium krem besar.
ctaKicker: // Ringkas
ctaTitle: Mau versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
---

:::quick
## Ringkasan cepat

Agent yang jalan di laptopmu belum tentu siap dipakai orang lain. Sebelum rilis, periksa tujuh hal: kriteria sukses yang terukur, uji dengan input sulit dan jahat, batas langkah dan biaya, penanganan galat dan percobaan ulang, izin minimal dengan persetujuan manusia, guardrails pada input dan output, serta pelacakan yang tidak membocorkan data sensitif. Tiap bagian di bawah memuat pertanyaan yang harus bisa kamu jawab dengan "ya".
:::

## Daftar periksa satu halaman {#s1}

| # | Area | Pertanyaan yang harus dijawab "ya" |
|---|---|---|
| 1 | Kriteria sukses | Apakah ada ukuran lulus yang spesifik dan terukur? |
| 2 | Uji | Apakah agent diuji dengan kasus tepi dan input jahat, dan di lingkungan terpisah? |
| 3 | Batas | Apakah ada batas iterasi, panjang keluaran, dan biaya? |
| 4 | Galat | Apakah percobaan ulang dibatasi dan menghormati `retry-after`? |
| 5 | Izin | Apakah hanya tools yang perlu yang aktif, dengan persetujuan manusia untuk yang sensitif? |
| 6 | Guardrails | Apakah input dan output diperiksa sebelum dipakai? |
| 7 | Pelacakan | Apakah kamu bisa melihat apa yang dilakukan agent, tanpa menyimpan data yang tidak perlu? |

![Jalur kaca melewati tujuh gerbang lengkung porselen bertanda centang emas menuju kotak server kecil berlabel Ready for production.](d3-2.webp)

## 1. Kriteria sukses yang terukur {#s2}

[Panduan pengujian Anthropic](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests), dicek 14 Desember 2026, meminta kriteria sukses yang spesifik ("Clearly define what you want to achieve.") dan terukur ("Use quantitative metrics or well-defined qualitative scales."). Halaman itu juga mencantumkan biaya dan waktu respons yang dapat diterima sebagai kriteria umum. Contoh kriteria keselamatan di sana: kurang dari 0,1% keluaran dari 10.000 percobaan ditandai mengandung toksisitas oleh filter konten. Tulis angka lulusmu sebelum menguji, bukan sesudahnya.

## 2. Uji dengan kasus sulit dan jahat {#s3}

Panduan yang sama menyarankan eval yang meniru sebaran tugas nyata, dan menyebut input yang terlalu panjang sebagai contoh kasus tepi. [Panduan keamanan OpenAI](https://developers.openai.com/api/docs/guides/safety-best-practices), dicek 14 Desember 2026, merekomendasikan "red-teaming" aplikasi agar tahan terhadap input adversarial. Artikel Anthropic [Building effective agents](https://www.anthropic.com/research/building-effective-agents), terbit 19 Desember 2024 dan dicek 14 Desember 2026, merekomendasikan pengujian ekstensif di lingkungan sandbox beserta guardrails yang sesuai. Halaman itu mencatat bahwa banyak perkakas di dalamnya sudah berubah, jadi pakai prinsipnya, bukan nama perkakasnya.

## 3. Pasang batas langkah dan biaya {#s4}

Artikel Anthropic yang sama menyebut bahwa agent yang otonom berarti biaya lebih tinggi dan kemungkinan galat yang menumpuk. Karena itu, ia menyebut kondisi berhenti sebagai hal yang lazim: "stopping conditions (such as a maximum number of iterations)". Panduan OpenAI menambahkan bahwa membatasi jumlah token keluaran mengurangi peluang penyalahgunaan, dan membatasi panjang input pengguna membantu menghindari prompt injection. Pasang tiga batas: jumlah iterasi, token keluaran per panggilan, dan anggaran per tugas atau per hari. Anthropic menjelaskan batas belanja bulanan di [halaman rate limits](https://platform.claude.com/docs/en/api/rate-limits), dicek 14 Desember 2026, dan halaman itu menyebut bahwa saat batas belanja tercapai, percobaan ulang gagal sampai akses dipulihkan.

![Robot porselen kecil berputar di jalur kaca bulat, dengan tiga alat ukur berlabel Steps, Output, dan Cost.](d3-3.webp)

## 4. Tangani galat dan percobaan ulang dengan batas {#s5}

[Dokumentasi galat Anthropic](https://platform.claude.com/docs/en/api/errors), dicek 14 Desember 2026, menyebut bahwa SDK secara bawaan mengulang permintaan yang gagal hingga dua kali (tiga percobaan seluruhnya), dan bila respons memuat header `retry-after`, SDK menunggu selama yang tertulis. Tanpa SDK, halaman itu meminta kamu mengikuti `x-should-retry` dan `retry-after` di kodemu, dengan backoff dan batas percobaan. Kode 529 berarti API sementara kelebihan beban. Galat 429 akibat batas belanja tingkat akun tidak punya header `retry-after` dan terus gagal sampai akses dipulihkan, jadi jangan mengulangnya tanpa henti. Rancang jalur cadangan: pesan ramah ke pengguna, atau antrean untuk dicoba nanti.

## 5. Izin minimal dan persetujuan manusia {#s6}

[Dokumentasi izin Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/permissions), dicek 14 Desember 2026, menyarankan agent yang terkunci memasangkan `allowedTools` (TypeScript; di Python bernama `allowed_tools`) dengan `permissionMode: "dontAsk"`, yang menolak panggilan yang seharusnya meminta persetujuan. Halaman itu juga memperingatkan bahwa pada mode `bypassPermissions`, `allowed_tools` tidak membatasi dan tools yang tidak kamu daftarkan ikut disetujui, jadi hindari mode itu di produksi. Panduan keamanan OpenAI menyarankan: "Wherever possible, we recommend having a human review outputs before they are used in practice." Artikel Anthropic menyebut agent dapat berhenti untuk umpan balik manusia pada titik periksa. Untuk tools MCP, lihat artikel "Kenali MCP dan Batasi Izin Tools".

## 6. Guardrails pada input dan output {#s7}

[Dokumentasi guardrails OpenAI Agents SDK](https://openai.github.io/openai-agents-python/guardrails/), dicek 14 Desember 2026, menyatakan guardrails melakukan pemeriksaan dan validasi pada input pengguna dan output agent, dan dapat memberi sinyal gagal lewat tripwire. Perhatikan modenya: guardrail input yang berjalan paralel dapat membiarkan agent sudah memakai token dan menjalankan tools sebelum dibatalkan, sedangkan guardrail yang selesai sebelum agent mulai menghindarinya. Guardrail output selalu berjalan setelah agent selesai. Untuk tindakan yang mahal atau tidak bisa dibatalkan, pilih guardrail yang selesai lebih dulu.

![Kabel kaca melewati dua pos pemeriksa porselen berlabel Input check dan Output check, dengan satu blok berlabel Agent di antaranya.](d3-4.webp)

## 7. Pelacakan tanpa membocorkan data {#s8}

[Dokumentasi tracing OpenAI Agents SDK](https://openai.github.io/openai-agents-python/tracing/), dicek 14 Desember 2026, menyatakan tracing aktif secara bawaan dan merekam catatan lengkap peristiwa selama agent berjalan. Bawaan `trace_include_sensitive_data` adalah `True`, dan data itu mungkin sensitif, jadi matikan penangkapannya bila agent menangani data pribadi. Halaman yang sama menyebut tracing tidak tersedia untuk organisasi dengan kebijakan Zero Data Retention. Dengan pelacakan, kamu bisa menjawab pertanyaan "mengapa agent melakukan itu" setelah kejadian.

## Cara memeriksa {#s9}

1. Tulis tujuh pertanyaan di atas dan jawab satu per satu. Setiap "tidak" adalah pekerjaan sebelum rilis.
2. Jalankan paket uji dengan sekurang-kurangnya satu kasus input sangat panjang dan satu kasus yang mencoba memerintah agent keluar tugas.
3. Paksa batas: turunkan batas iterasi menjadi dua dan pastikan agent berhenti dengan pesan yang jelas.
4. Simulasikan galat 429 dan 529, lalu pastikan percobaan ulang berhenti pada batasnya.
5. Cabut satu tool dari daftar izin dan pastikan panggilannya ditolak.
6. Buka satu jejak (trace) dan pastikan tidak ada data pribadi yang tersimpan tanpa alasan.

## Tanya jawab {#faq}

:::faq
? Berapa banyak uji yang cukup sebelum rilis?
Tidak ada angka tunggal dari sumber. Anthropic meminta kriteria sukses yang spesifik dan terukur, dan eval yang meniru tugas nyata. Tentukan dulu ukuran lulus, lalu perbanyak kasus sampai mencakup kasus tepi dan input jahat. Rilis hanya bila hasil memenuhi angka yang kamu tulis sebelum menguji.
? Apakah percobaan ulang otomatis selalu aman?
Tidak. SDK Anthropic mengulang hingga dua kali dan menghormati `retry-after`, tetapi galat 429 akibat batas belanja akun terus gagal sampai akses dipulihkan. Pasang batas percobaan dan backoff, bedakan galat sementara dari batas belanja, dan sediakan jalur cadangan agar pengguna tetap mendapat jawaban yang sopan.
? Apakah guardrails cukup untuk menggantikan persetujuan manusia?
Tidak. Guardrails memeriksa input dan output secara otomatis, sedangkan OpenAI tetap menyarankan manusia meninjau keluaran sebelum dipakai, bila memungkinkan. Pakai keduanya: guardrails untuk menyaring cepat, dan persetujuan manusia untuk tindakan yang mahal, sensitif, atau tidak bisa dibatalkan oleh pengguna setelah dijalankan agent.
:::

## Ringkasan GEO {#s10}

Sebelum agent AI dirilis, periksa tujuh area: kriteria sukses terukur, uji kasus tepi dan jahat, batas iterasi dan biaya, percobaan ulang yang dibatasi, izin minimal dengan persetujuan manusia, guardrails input dan output, serta tracing yang tidak membocorkan data sensitif.

## Artikel terkait {#s11}

Serial A, bagian 9: [Batasi Wewenang dan Periksa Keamanan Agent AI](slug:limit-ai-agent-permissions-and-check-security).

Bagian 1: [Kenali MCP dan Batasi Izin Tools](slug:understand-mcp-and-limit-tool-permissions).

Bagian 2: [Bangun Asisten Suara AI Pertamamu](slug:build-your-first-ai-voice-assistant).

Serial J, bagian 2: AI Red Teaming Mandiri untuk Aplikasi Kecil.

## Sumber {#s12}

Sumber dicek 14 Desember 2026.

- [Anthropic: develop tests](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- [Anthropic: Building effective agents (19 Desember 2024)](https://www.anthropic.com/research/building-effective-agents)
- [Anthropic: errors](https://platform.claude.com/docs/en/api/errors)
- [Anthropic: rate limits](https://platform.claude.com/docs/en/api/rate-limits)
- [Claude Agent SDK: permissions](https://code.claude.com/docs/en/agent-sdk/permissions)
- [OpenAI: safety best practices](https://developers.openai.com/api/docs/guides/safety-best-practices)
- [OpenAI Agents SDK: guardrails](https://openai.github.io/openai-agents-python/guardrails/)
- [OpenAI Agents SDK: tracing](https://openai.github.io/openai-agents-python/tracing/)