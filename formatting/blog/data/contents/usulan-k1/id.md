---
title: Agen Catatan Rapat dan Rekaman Suara Jadi Daftar Tugas Siap Eksekusi
lead: Unggah rekaman atau transkrip rapat campur Indonesia dan Inggris, lalu dapatkan daftar keputusan, tugas, PIC, dan tenggat yang siap ditempel ke Trello, Notion, atau Sheets.
heroAlt: Mikrofon koral di podium krem tersambung pipa kaca bercahaya ke buku catatan dan pena emas, dengan robot kecil berdiri di sampingnya.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke K2
nextText: Berikutnya: bot ringkasan email dan berita harian di VPS sendiri, dengan pertahanan prompt injection.
nextBtn: Baca K2
nextHref: slug:usulan-k2
---

:::quick
## Ringkasan cepat

1. Alurnya dua tahap: rekaman jadi transkrip, lalu transkrip jadi daftar tugas berformat JSON dengan lima kolom tetap.
2. Setiap tugas wajib membawa kutipan asli dan penanda verifikasi, supaya kamu bisa memeriksa dalam satu menit sebelum ditempel ke papan tim.
3. Model transkripsi OpenAI yang lama ditutup pada 26 Feb 2027, jadi pakai gpt-transcribe, bukan whisper-1.
:::

Rapat yang berakhir tanpa daftar tugas jelas hampir selalu berulang. Agen kecil ini mengubah rekaman atau transkrip menjadi tugas yang punya penanggung jawab dan tenggat. Semua nama model dan tanggal di bawah dicek pada 18 Des 2026 dan cepat berubah, jadi cek halaman resmi sebelum kamu memasangnya.

## Alur dua tahap {#s1}

1. **Rekaman suara ke transkrip.** Kirim berkas audio ke model transkripsi. Untuk rapat yang bercampur bahasa Indonesia dan Inggris, simpan teks apa adanya dan jangan diterjemahkan dulu.
2. **Transkrip ke tugas.** Kirim transkrip ke LLM dengan skema ketat, lalu minta keluaran JSON.
3. **Cek manusia, lalu tempel.** Periksa daftar sebentar, lalu salin ke Trello, Notion, atau Sheets.

Pakai model transkripsi **gpt-transcribe**. Menurut halaman deprecations OpenAI (dicek 18 Des 2026), whisper-1, gpt-4o-transcribe, dan gpt-4o-mini-transcribe dinyatakan deprecated pada 26 Agu 2026 dan ditutup pada 26 Feb 2027. Snapshot gpt-4o-mini-transcribe-2025-03-20 ditutup lebih awal, yaitu 1 Feb 2027.

![Jalur dua tahap di podium porselen krem bertepi koral: mikrofon Voice Recording, gulungan Transcript, berkas JSON Tasks, lalu papan bertuliskan Trello / Notion / Sheets, dihubungkan pipa kaca koral.](resep1-2.webp)

## Skema tugas dengan lima kolom {#s2}

Minta model mengisi lima kolom yang sama untuk setiap tugas:

| Kolom | Isi |
|---|---|
| Task | Pekerjaan yang harus dilakukan, satu kalimat |
| Owner | Nama penanggung jawab, atau kosong bila tidak disebut |
| Due Date | Tenggat yang disebut di rapat, atau kosong |
| Quote | Kutipan asli dari transkrip yang mendasari tugas itu |
| Verify Flag | true bila nama atau tanggal tidak jelas dan perlu dicek |

Contoh keluaran satu tugas:

```json
{
  "task": "Kirim draf proposal ke klien",
  "owner": "Dewi",
  "due_date": "2027-01-15",
  "quote": "Dewi, tolong kirim draf proposalnya sebelum tanggal lima belas.",
  "verify_flag": false
}
```

Tulis di prompt: "Jangan menebak. Bila penanggung jawab atau tanggal tidak disebut, kosongkan dan setel verify_flag ke true." Itu mencegah model mengarang nama atau tenggat.

![Kartu skema kaca buram bersandar di podium dengan lima kolom: Task, Owner, Due Date, Quote, dan Verify Flag.](resep1-3.webp)

## Pemeriksaan manusia satu menit {#s3}

Jangan tempel hasil model langsung ke papan tim. Buka daftar, lalu:

1. Urutkan agar baris dengan verify_flag true muncul di atas.
2. Cocokkan kolom Quote dengan transkrip. Bila kutipannya tidak ada di transkrip, hapus tugas itu.
3. Lengkapi owner dan tenggat yang kosong.
4. Baru salin ke Trello, Notion, atau Sheets.

![Daftar tugas melewati kaca pembesar berlabel 1-Min Human Check menuju papan porselen Team Board.](resep1-4.webp)

## Cara memeriksa agenmu {#s4}

1. Ambil rekaman pendek yang kamu tahu isinya, lalu jalankan alurnya.
2. Hitung tugas yang kamu ingat dan bandingkan dengan keluaran. Tugas yang hilang atau ditambahkan model menunjukkan prompt perlu diperbaiki.
3. Cek tiap kutipan terhadap transkrip.
4. Pastikan rekaman berisi data pribadi tidak dikirim tanpa izin peserta rapat.

## Catatan yang mengubah keputusan {#s5}

- Nama model dan tanggal penutupan berubah. Cek halaman deprecations OpenAI sebelum memilih model.
- Rekaman rapat bisa memuat data rahasia. Minta izin peserta dan cek kebijakan retensi penyedia.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 18 Des 2026).

- [OpenAI: deprecations](https://developers.openai.com/api/docs/deprecations)

## Tanya jawab {#faq}

:::faq
? Model transkripsi apa yang sebaiknya dipakai?
Pakai gpt-transcribe. Menurut halaman deprecations OpenAI (dicek 18 Des 2026), whisper-1, gpt-4o-transcribe, dan gpt-4o-mini-transcribe ditutup pada 26 Feb 2027, dan penggantinya adalah gpt-live-transcribe atau gpt-transcribe. Cek halaman itu lagi sebelum kamu memasang.
? Bagaimana menangani rapat campur bahasa Indonesia dan Inggris?
Simpan transkrip apa adanya tanpa menerjemahkan. Lalu minta model menulis tugas dalam bahasa yang kamu pilih, dan wajibkan kolom Quote berisi kutipan asli supaya kamu bisa mencocokkannya dengan ucapan di rapat.
? Mengapa perlu kolom Verify Flag?
Model bisa salah menangkap nama atau tanggal, terutama pada rekaman yang bising. Kolom ini menandai baris yang tidak pasti, jadi pemeriksaan manusia satu menit bisa fokus ke baris itu dulu sebelum daftar masuk ke papan tim.
? Bolehkah daftar langsung ditempel ke Trello, Notion, atau Sheets?
Sebaiknya tidak. Periksa dulu baris bertanda verifikasi dan cocokkan kutipan dengan transkrip. Setelah itu salin hasilnya. Pemeriksaan ini singkat, tetapi mencegah tugas salah atau penanggung jawab keliru masuk ke papan tim.
:::
