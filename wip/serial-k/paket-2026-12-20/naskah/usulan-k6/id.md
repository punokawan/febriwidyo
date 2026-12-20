---
title: Pemeriksa Risiko Kontrak Kerja dan Perjanjian Sewa dengan Kutipan Halaman
lead: Periksa risiko kontrak kerja atau perjanjian sewa dengan kutipan halaman, dan sembunyikan data pribadi sebelum dokumen dikirim.
heroAlt: Buku kontrak terbuka di papan klip koral, kaca pembesar emas memperlihatkan dua bendera peringatan, dengan miniatur rumah beratap koral dan robot kecil memegang pena emas.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke K7
nextText: Berikutnya: peninjau pull request dan pencegah bocor rahasia di GitHub Actions.
nextBtn: Baca K7
nextHref: slug:usulan-k7
---

:::quick
## Ringkasan cepat

1. Sembunyikan nama, alamat, dan nomor identitas sebelum dokumen dikirim ke model.
2. Wajibkan setiap temuan membawa nomor halaman dan kutipan, supaya kamu bisa membuka halaman itu dan memeriksanya sendiri.
3. Hasilnya penanda klausul yang perlu dibaca lebih teliti, bukan pengganti nasihat hukum.
:::

Kontrak kerja dan perjanjian sewa penuh klausul yang mudah terlewat. Model bisa membantu menandai bagian yang perlu perhatian, dengan syarat tiap temuan menunjuk halaman dan kutipan aslinya. Cek kebijakan penyedia sebelum mengirim dokumen apa pun.

## Sembunyikan data pribadi dulu {#s1}

Sebelum dokumen dikirim, ganti nama, alamat, nomor identitas, dan nomor rekening dengan penanda seperti [PIHAK A] dan [ALAMAT]. Simpan tabel pengganti hanya di komputermu, lalu pulihkan nama asli setelah hasil kembali.

![Diagram alur lima blok: PDF Contract, Page Split [PAGE N], Local PII Redact, Paid API, dan Local Quote Check.](resep6-2.webp)

## Temuan wajib berkutipan halaman {#s2}

Minta model mengeluarkan daftar klausul berisiko dengan format tetap: judul risiko, nomor halaman, kutipan persis dari halaman itu, dan alasan singkat. Contoh klausul yang layak ditandai: perpanjangan otomatis, denda keterlambatan, pemutusan sepihak, dan kewajiban biaya tambahan.

Bila kutipan tidak ditemukan di halaman yang disebut, buang temuan itu.

![Kartu temuan risiko porselen dengan empat panel kaca: Page 6, Verbatim Quote, Verified Match, dan Question to Ask.](resep6-3.webp)

## Cara memeriksa pemeriksamu {#s3}

1. Jalankan pada kontrak yang kamu kenal isinya dan cek apakah klausul penting tertandai.
2. Buka setiap halaman yang disebut dan cocokkan kutipannya.
3. Pastikan data pribadi benar-benar tersamarkan sebelum dikirim.
4. Bawa hasilnya ke orang yang paham hukum bila nilainya besar.

![Dokumen kontrak dengan dua bendera koral, papan Checklist berisi empat butir bercentang emas, dan kaca pembesar emas di atas buku terbuka berlabel Page 6, dengan pita Open each page yang menempel di dokumen.](resep6-4.webp)

## Catatan yang mengubah keputusan {#s4}

- Hasil ini bukan nasihat hukum. Untuk kontrak bernilai besar, minta pendapat profesional.
- Model bisa melewatkan klausul. Jangan menandatangani hanya karena tidak ada bendera.

## Tanya jawab {#faq}

:::faq
? Mengapa temuan harus memuat nomor halaman dan kutipan?
Karena itu membuatmu bisa memeriksa sendiri. Bila kutipan tidak ada di halaman yang disebut, kamu tahu model keliru. Tanpa kutipan, kamu terpaksa mempercayai ringkasan yang mungkin salah baca atau mengarang.
? Data apa yang perlu disamarkan?
Nama, alamat, nomor identitas, nomor rekening, dan nomor telepon. Ganti dengan penanda netral sebelum mengirim, simpan tabel penggantinya di komputermu, lalu pulihkan nama asli setelah hasil kembali dari model.
? Apakah ini bisa menggantikan pengacara?
Tidak. Alat ini hanya menandai klausul yang perlu dibaca teliti. Untuk kontrak bernilai besar atau keputusan penting, minta pendapat orang yang paham hukum, dan jangan menandatangani hanya karena tidak ada klausul yang ditandai.
? Klausul apa saja yang umumnya perlu ditandai?
Perpanjangan otomatis, denda keterlambatan, pemutusan sepihak, biaya tambahan, dan batasan tanggung jawab. Daftar ini hanya titik awal, jadi tambahkan klausul yang penting menurut situasimu di prompt.
:::
