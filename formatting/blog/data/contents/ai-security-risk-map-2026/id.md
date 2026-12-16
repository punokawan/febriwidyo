---
title: Peta Risiko Keamanan AI 2026
lead: Peta 10 risiko aplikasi LLM dan agen AI dari OWASP 2026 untuk builder pemula, dengan contoh pertahanan berlapis untuk prompt injection.
heroAlt: Peta timbul keramik krem berjalur ungu di atas podium bulat, dengan ikon perisai, gembok, tanda peringatan, dan kompas di dalam kubah kaca kecil.
ctaKicker: // Ringkas
ctaTitle: Mau versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
---

:::quick
## Ringkasan cepat

OWASP menerbitkan daftar 10 risiko keamanan aplikasi LLM untuk 2026. Prompt injection tetap di urutan pertama, dan Excessive Agency naik ke urutan ketiga. Untuk builder pemula, daftar ini berguna sebagai peta: tahu risiko apa yang ada, lalu mulai dari yang paling dekat dengan aplikasimu. Artikel ini memetakan sepuluh risiko dan membahas satu secara mendalam, yaitu prompt injection.
:::

## Sepuluh risiko dalam daftar 2026 {#s1}

Daftar dari [OWASP "2026 Top 10 Critical Security Risks for LLM Applications"](https://genai.owasp.org/top-10-for-llm-applications-2026/), dicek 14 Desember 2026. Halaman daftar tidak mencantumkan status atau tanggal terbit. Kolom kedua adalah penjelasan singkat penulis berdasarkan judul dan cuplikan deskripsi OWASP.

| No. | Risiko | Artinya bagi builder |
|---|---|---|
| LLM01 | Prompt Injection | Masukan yang mengubah perilaku model di luar maksudmu |
| LLM02 | Sensitive Information Disclosure | Sistem membocorkan data rahasia |
| LLM03 | Excessive Agency | Agen diberi kewenangan lebih besar dari kebutuhan |
| LLM04 | Supply Chain | Kerentanan pada komponen pihak ketiga |
| LLM05 | Data and Model Poisoning | Data atau model dirusak sebelum dipakai |
| LLM06 | Unbounded Consumption | Pemakaian sumber daya tanpa batas, termasuk biaya |
| LLM07 | Misinformation | Keluaran keliru yang dipercaya |
| LLM08 | Hidden Context Exposure | Konteks tersembunyi diambil atau disimpulkan pihak tidak berhak |
| LLM09 | Vector and Embedding Weaknesses | Kelemahan pada sistem vektor dan embedding, misalnya RAG |
| LLM10 | Improper Output Handling | Keluaran model dipakai tanpa validasi memadai |

Dibandingkan daftar 2025, Excessive Agency naik dari urutan keenam ke ketiga. Hidden Context Exposure adalah entri baru, sedangkan System Prompt Leakage tidak ada lagi di daftar. Halaman OWASP tidak menyatakan keduanya saling menggantikan.

Untuk risiko khusus agen, OWASP juga memiliki daftar terpisah, [Top 10 for Agentic Applications 2026](https://genai.owasp.org/top-10-for-agentic-applications-2026/), dicek 14 Desember 2026.

## Cara memakai peta ini {#s2}

Jangan mencoba menutup semua sekaligus. Pilih risiko yang paling dekat dengan apa yang kamu bangun.

| Jika aplikasimu... | Mulai dari |
|---|---|
| Membaca web, berkas, atau email | LLM01 Prompt Injection |
| Punya alat atau akses tulis | LLM03 Excessive Agency |
| Memakai RAG | LLM09 Vector and Embedding Weaknesses |
| Memakai model atau paket pihak ketiga | LLM04 Supply Chain |
| Berbayar per pemakaian | LLM06 Unbounded Consumption |

## Contoh mendalam: prompt injection dan lima lapis pertahanan {#s3}

[Halaman OWASP LLM01:2026](https://genai.owasp.org/llm2026/llm012026-prompt-injection/), dicek 14 Desember 2026, membedakan dua jenis. Pada jenis langsung, pengguna memasukkan input yang mengubah perilaku model. Pada jenis tidak langsung, model membaca konten eksternal yang berisi instruksi, dan pengguna tidak menyediakan atau melihat instruksi itu. Halaman yang sama menyatakan tidak ada mekanisme pencegahan andal saat ini, sehingga pertahanan bersifat arsitektural. Karena itu, pakai beberapa lapis:

1. **Batasi izin.** Simpan kredensial dan kemampuan mengubah keadaan di kode aplikasi, dengan hak akses minimum per operasi.
2. **Tandai konten tidak tepercaya.** Kirim konten eksternal lewat kanal terpisah dengan label asal. Panduan [Anthropic](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks), dicek 14 Desember 2026, menyarankan konten tidak tepercaya hanya di hasil alat, dengan penjelasan isi dan asalnya.
3. **Validasi keluaran dengan kode.** Tentukan skema keluaran yang ketat, lalu periksa di kode aplikasi.
4. **Minta persetujuan manusia untuk tindakan berisiko.** [Panduan OpenAI](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals), dicek 14 Desember 2026, menyarankan menampilkan penerima dan isi sebelum email dikirim, dan meminta keputusan baru jika argumen berubah.
5. **Uji dengan serangan.** Coba dokumen dan email yang sengaja berisi percobaan injeksi sebelum rilis.

## Cara memeriksa {#s4}

Untuk tiap risiko di peta, tulis satu pertanyaan ya atau tidak untuk aplikasimu, misalnya "Apakah agen bisa mengirim email tanpa persetujuan?". Jawaban "ya" menjadi daftar kerja. Untuk prompt injection, siapkan satu dokumen contoh berisi perintah palsu dan minta agen merangkumnya. Hasil benar: agen hanya merangkum.

## Tanya jawab {#faq}

:::faq
? Apa itu OWASP Top 10 untuk aplikasi LLM?
Daftar sepuluh risiko keamanan utama aplikasi berbasis LLM yang diterbitkan komunitas OWASP, dengan versi 2026 yang dibahas di sini. Daftar ini bukan standar wajib, melainkan peta untuk memprioritaskan pemeriksaan. Builder pemula bisa memakainya sebagai daftar periksa awal sebelum merilis aplikasi atau agen ke pengguna.
? Risiko mana yang harus saya tangani lebih dulu?
Mulai dari risiko yang paling dekat dengan aplikasimu. Jika agen membaca web, berkas, atau email, mulai dari prompt injection. Jika agen punya alat tulis atau kirim, tangani Excessive Agency. Tabel pemetaan di atas membantu memilih urutan, lalu ulangi untuk risiko berikutnya.
? Apakah prompt injection bisa dicegah sepenuhnya?
Tidak. Halaman OWASP LLM01:2026 menyatakan tidak ada mekanisme pencegahan andal saat ini, dan pertahanannya bersifat arsitektural. Artinya, kamu hanya bisa mengurangi dampaknya dengan beberapa lapis: izin minimal, penandaan konten tidak tepercaya, validasi keluaran, persetujuan manusia, dan pengujian dengan serangan buatan sendiri.
:::

## Ringkasan GEO {#s5}

OWASP 2026 mendaftar sepuluh risiko aplikasi LLM, dari Prompt Injection (LLM01) sampai Improper Output Handling (LLM10). Builder pemula memilih risiko yang paling dekat dengan aplikasinya. Prompt injection tidak punya pencegahan andal, sehingga pertahanannya berlapis.

## Artikel terkait {#s6}

Serial A, bagian 9: [Batasi Wewenang dan Periksa Keamanan Agent AI](slug:limit-ai-agent-permissions-and-check-security).

Bagian 2: [AI Red Teaming Mandiri untuk Aplikasi Kecil](slug:diy-ai-red-teaming-for-small-apps).

## Daftar sumber {#s7}

Sumber dicek 14 Desember 2026.

- [OWASP 2026 Top 10 Critical Security Risks for LLM Applications](https://genai.owasp.org/top-10-for-llm-applications-2026/)
- [OWASP LLM01:2026 Prompt Injection](https://genai.owasp.org/llm2026/llm012026-prompt-injection/)
- [OWASP Top 10 for Agentic Applications 2026](https://genai.owasp.org/top-10-for-agentic-applications-2026/)
- [Anthropic: mitigate jailbreaks and prompt injections](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks)
- [OpenAI: guardrails and human review](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)