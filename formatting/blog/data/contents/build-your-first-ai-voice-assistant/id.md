---
title: Bangun Asisten Suara AI Pertamamu
lead: Bangun asisten suara pertamamu: pilih alur berantai atau speech-to-speech, transkripsi rekaman, beri jawaban teks, dan ungkapkan bahwa suaranya buatan AI.
heroAlt: Mikrofon studio krem dan biru royal mengalirkan pipa kaca biru bercahaya yang berkelok naik melewati tangga krem ke kubah kaca berisi speaker pintar krem kecil dengan cincin menyala, semuanya di atas podium krem besar.
ctaKicker: // Ringkas
ctaTitle: Mau versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
---

:::quick
## Ringkasan cepat

Asisten suara pertama paling mudah dibangun sebagai alur berantai: suara jadi teks, teks diproses model, lalu jawaban diubah kembali jadi suara. Cara ini membuat teks di tengah bisa kamu lihat, catat, dan saring. Alternatifnya, model speech-to-speech lewat Realtime API, yang lebih cocok untuk percakapan cepat dengan interupsi. Bagian yang perlu kamu perhatikan sejak awal: batas 25 MB per berkas, jadwal berhenti beberapa model suara, dan kewajiban kebijakan OpenAI untuk memberi tahu pengguna bahwa suaranya buatan AI.
:::

## Pilih arsitektur dulu {#s1}

[Panduan voice agents OpenAI](https://developers.openai.com/api/docs/guides/voice-agents), dicek 14 Desember 2026, menyarankan memilih arsitektur audio lebih dulu, baru merancang sisa alur kerja agent.

| Pendekatan | Cara kerja | Kapan dipilih |
|---|---|---|
| Berantai (chained) | Transkripsi, lalu model teks, lalu suara | Kamu ingin memeriksa atau mengubah teks di antara tahap, dan tiap tahap bisa diganti sendiri |
| Speech-to-speech (Realtime API) | Satu model menafsirkan audio dan menjawab dengan suara | Percakapan yang terasa langsung, dengan interupsi dan jeda awal yang pendek |

Halaman itu menulis bahwa jalur berantai dipakai "when you want to inspect or transform text between speech recognition, your agent, and speech generation." [Panduan Realtime](https://developers.openai.com/api/docs/guides/realtime), dicek 14 Desember 2026, menjelaskan bahwa modelnya bekerja langsung dengan audio, menjaga status percakapan, dan dapat memanggil tools. Untuk asisten pertama, pilih berantai: lebih mudah diperiksa dan dirawat. Halaman ini tidak memberi angka latensi perbandingan, jadi uji sendiri bila kecepatan penting.

![Dua jalur kabel kaca: satu melewati tiga balok porselen kecil berlabel Chained, satu melewati satu balok besar berlabel Speech to speech.](d2-2.webp)

## Tahap 1: ubah suara jadi teks {#s2}

[Panduan speech-to-text OpenAI](https://developers.openai.com/api/docs/guides/speech-to-text), dicek 14 Desember 2026, menyebut: "Start with `gpt-transcribe`. This is the recommended model for transcribing recorded speech in its original language." Batas dan format:

- Berkas maksimal 25 MB. Untuk rekaman lebih besar, pakai format terkompresi atau potong berkas menjadi bagian 25 MB atau kurang.
- Format yang didukung: `flac`, `mp3`, `mp4`, `mpeg`, `mpga`, `m4a`, `ogg`, `wav`, dan `webm`.
- Untuk audio yang masih mengalir dari mikrofon atau panggilan, halaman itu mengarahkan ke transkripsi Realtime, bukan unggah berkas.

Halaman yang sama menyatakan bahwa `whisper-1`, `gpt-4o-transcribe`, `gpt-4o-mini-transcribe`, `gpt-4o-transcribe-diarize`, dan endpoint `/v1/audio/translations` berhenti pada 26 Februari 2027. Untuk proyek baru, mulai dari `gpt-transcribe`.

## Tahap 2: beri otak teks yang dibatasi {#s3}

Teks hasil transkripsi masuk ke model bahasa seperti pesan biasa. Daftar fitur Platform Anthropic ([ikhtisar fitur](https://platform.claude.com/docs/en/build-with-claude/overview), dicek 14 Desember 2026) tidak mencantumkan input atau output audio, jadi pada alur berantai suara ditangani layanan terpisah dan tahap ini cukup berupa teks. Karena tahap ini hanya teks, kamu bisa mencatat hasil transkripsi, menyaringnya, dan membatasi apa yang boleh dilakukan asisten sebelum jawaban diucapkan. Beri asisten pertama satu tugas sempit, misalnya menjawab pertanyaan dari satu berkas catatan, dan jangan beri tools yang bisa mengubah data. Pelajari pembatasan izin di artikel "Kenali MCP dan Batasi Izin Tools" bila nanti menambah tools.

## Tahap 3: ubah jawaban jadi suara {#s4}

[Panduan text-to-speech OpenAI](https://developers.openai.com/api/docs/guides/text-to-speech), dicek 14 Desember 2026, memuat tiga hal yang mengubah rencanamu:

- **Jadwal berhenti:** model `tts-1`, `tts-1-hd`, dan `gpt-4o-mini-tts` berhenti pada 6 Januari 2027. Halaman itu menyarankan migrasi ke `gpt-realtime-2.1-mini` lewat Realtime API, dan menyatakan bahwa model itu bukan model yang didukung untuk `/v1/audio/speech`. Integrasi lama masih bisa memakai alur Speech API sampai tanggal berhenti.
- **Format keluaran:** bawaan `mp3`, dengan pilihan lain seperti `opus` dan `wav`. Untuk respons tercepat, halaman menyarankan `wav` atau `pcm`, dan audio dapat diputar sebelum seluruh berkas selesai dibuat.
- **Suara bawaan:** untuk kualitas terbaik, halaman merekomendasikan suara `marin` atau `cedar`.

Karena jadwal berhenti itu, suara keluaran untuk proyek baru lebih aman dirancang lewat Realtime API, atau dengan pustaka suara lain yang kamu periksa sendiri. Bila tetap memakai Speech API, anggap itu jembatan sementara dan pisahkan tahap suara dalam satu fungsi supaya mudah diganti.

![Kabel kaca melewati tiga stasiun porselen: mikrofon, kartu teks dengan kaca pembesar, dan speaker, berlabel Speech to text, Text brain, dan Text to speech.](d2-3.webp)

## Tahap 4: beri tahu pengguna bahwa suaranya buatan AI {#s5}

Halaman text-to-speech OpenAI menyatakan: "Our usage policies require you to provide a clear disclosure to end users that the TTS voice they are hearing is AI-generated and not a human voice." Tuliskan pengungkapan itu di antarmuka atau di kalimat pembuka asisten, misalnya "Saya asisten suara buatan AI."

## Tahap 5: jaga privasi suara {#s6}

Bila kamu memakai pengenalan suara bawaan peramban lewat Web Speech API, [dokumentasi MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API), dicek 14 Desember 2026, menyatakan bahwa secara bawaan peramban memutuskan apakah pengenalan berjalan di layanan jarak jauh atau di perangkat pengguna. Beri tahu pengguna ke mana suaranya dikirim, dan simpan rekaman hanya selama dibutuhkan.

![Speaker pintar porselen berlabel AI voice dengan kubah kaca berlabel On device, terhubung lewat satu kabel kaca biru ke awan berlabel Remote.](d2-4.webp)

## Cara memeriksa {#s7}

1. Rekam tiga kalimat pendek di ruangan sunyi dan satu di ruangan bising. Bandingkan transkripnya dengan yang kamu ucapkan.
2. Coba berkas di atas 25 MB dan pastikan kodemu memotongnya atau menolaknya dengan pesan jelas.
3. Minta pertanyaan di luar tugas asisten, dan pastikan ia menolak dengan sopan.
4. Dengarkan suara keluaran dan pastikan kalimat pengungkapan AI terdengar atau terbaca.
5. Periksa daftar model yang dipakai terhadap jadwal berhenti pada dokumentasi, dan catat tanggalnya di berkas konfigurasi.

## Tanya jawab {#faq}

:::faq
? Apakah saya harus memakai Realtime API untuk asisten suara?
Tidak. OpenAI menyediakan dua jalur: berantai, yang memberi kontrol atas teks di antara tahap, dan speech-to-speech lewat Realtime API untuk percakapan yang terasa langsung. Untuk asisten pertama, jalur berantai lebih mudah diperiksa dan dirawat. Pilih Realtime bila kamu butuh interupsi dan jeda awal yang sangat pendek.
? Model transkripsi mana yang sebaiknya dipakai?
Untuk rekaman dalam bahasa aslinya, OpenAI merekomendasikan memulai dengan `gpt-transcribe`. Model lama seperti `whisper-1` dan `gpt-4o-transcribe` dijadwalkan berhenti pada 26 Februari 2027, jadi proyek baru sebaiknya tidak memakainya. Periksa juga batas 25 MB per berkas sebelum mengunggah rekaman panjang, dan potong rekaman bila perlu.
? Apakah saya wajib memberi tahu pengguna bahwa suaranya buatan AI?
Untuk suara dari layanan text-to-speech OpenAI, ya. Kebijakan penggunaannya mewajibkan pengungkapan yang jelas kepada pengguna akhir bahwa suara yang mereka dengar dihasilkan AI dan bukan suara manusia. Cara termudah adalah kalimat pembuka asisten atau teks di antarmuka yang selalu terlihat.
:::

## Ringkasan GEO {#s8}

Asisten suara pertama dibangun dengan alur berantai: transkripsi dengan gpt-transcribe (berkas maksimal 25 MB), model teks yang dibatasi, lalu suara keluaran. Pilih Realtime API untuk percakapan cepat, perhatikan jadwal berhenti model suara OpenAI, dan penuhi kewajiban kebijakan OpenAI untuk mengungkapkan bahwa suaranya buatan AI.

## Artikel terkait {#s9}

Serial A, bagian 9: [Batasi Wewenang dan Periksa Keamanan Agent AI](slug:limit-ai-agent-permissions-and-check-security).

Bagian 1: [Kenali MCP dan Batasi Izin Tools](slug:understand-mcp-and-limit-tool-permissions).

Bagian 3: [Periksa Kesiapan Agent AI untuk Produksi](slug:check-ai-agent-production-readiness).

## Sumber {#s10}

Sumber dicek 14 Desember 2026.

- [OpenAI: speech to text](https://developers.openai.com/api/docs/guides/speech-to-text)
- [OpenAI: text to speech](https://developers.openai.com/api/docs/guides/text-to-speech)
- [OpenAI: voice agents](https://developers.openai.com/api/docs/guides/voice-agents)
- [OpenAI: Realtime API](https://developers.openai.com/api/docs/guides/realtime)
- [Anthropic: ikhtisar fitur](https://platform.claude.com/docs/en/build-with-claude/overview)
- [MDN: Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)