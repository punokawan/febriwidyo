---
title: Pemantau Kesehatan VPS Otomatis yang Merangkum Log Error dan Lapor ke Telegram
lead: Pemantau VPS yang memeriksa log secara deterministik lebih dulu, memanggil AI hanya saat ada error, lalu melaporkan ringkasannya ke Telegram dengan izin hanya-baca.
heroAlt: Server rak koral diperiksa dengan stetoskop krem berujung emas, di samping monitor koral bergaris detak jantung dan lonceng peringatan di dalam kubah kaca.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke K5
nextText: Berikutnya: ekstraktor struk dan faktur PDF ke CSV.
nextBtn: Baca K5
nextHref: slug:usulan-k5
---

:::quick
## Ringkasan cepat

1. Periksa log dengan perintah biasa lebih dulu. Panggil AI hanya bila ada baris error, supaya biaya tetap kecil.
2. Beri bot izin hanya-baca pada log, dan kirim ringkasannya ke Telegram.
3. Catat aktivitas pemantau ke syslog dengan logger -p user.notice agar jejaknya ada di VPS tanpa memicu ulang filter error. Pakai logger -p user.err hanya untuk menguji pemicu error.
:::

Memanggil AI tiap menit untuk membaca log itu boros. Pemantau ini memakai pemeriksaan biasa sebagai penyaring, dan baru memanggil model saat ada yang perlu dijelaskan. Nama perintah dan opsi di bawah mengikuti dokumentasi resmi yang dicek 20 Des 2026.

## Urutan kerja: deterministik dulu {#s1}

1. **Ambil log** periode terakhir, misalnya 15 menit, dengan perintah biasa.
2. **Saring baris error** memakai grep atau filter prioritas. Bila tidak ada baris error, berhenti. Tidak ada panggilan AI.
3. **Samarkan dan potong** baris error: tutup token, kata sandi, dan data rahasia lain, lalu batasi jumlah barisnya.
4. **Panggil AI** hanya bila ada error, kirim baris yang sudah disamarkan dan dipotong.
5. **Kirim ringkasan** ke Telegram.

Contoh skrip pendek:

```bash
#!/usr/bin/env bash
set -euo pipefail
ERRORS=$(journalctl -q -p err --since "15 minutes ago" --no-pager | tail -n 50)
if [ -z "$ERRORS" ]; then exit 0; fi
logger -p user.notice "vps-monitor: errors found in the last 15 minutes"
# samarkan token dan rahasia di $ERRORS, kirim ke model untuk diringkas, lalu kirim hasilnya ke Telegram
```

Opsi `-q` menekan pesan informasi tambahan, supaya variabel kosong bila memang tidak ada error. Filter `-p err` mencakup level err sampai emerg. Jendela baca 15 menit sengaja sama dengan jadwal timer 15 menit, jadi tiap jalan hanya membaca log sejak pemeriksaan sebelumnya. Cek di VPS-mu dengan menjalankan perintahnya sekali saat tidak ada error.

![Jam Timer 15m menuju kubus kaca Deterministic Check yang bercabang ke Healthy -> Exit atau rantai Error, Redact, AI, dan Telegram.](resep4-2.webp)

## Mencatat ke syslog dengan logger {#s2}

Perintah logger menerima opsi -p dengan pasangan facility.level. Menurut halaman manual logger(1) (man7.org, dicek 20 Des 2026), contohnya local3.info dan nilai bawaannya user.notice. Untuk catatan aktivitas pemantau, pakai user.notice:

```bash
logger -p user.notice "vps-monitor: errors found in the last 15 minutes"
```

Jangan mencatat aktivitas pemantau dengan user.err. Skrip membaca log berlevel err, jadi pesan berlevel err buatannya sendiri akan terbaca lagi di putaran berikutnya dan memicu panggilan AI serta pesan Telegram berulang. Pakai user.err hanya untuk menguji pemicu error secara manual, seperti di bagian pemeriksaan.

## Izin hanya-baca {#s3}

Jalankan skrip dengan pengguna terpisah tanpa hak root, misalnya vpsmon, yang hanya tergabung dalam grup systemd-journal agar bisa membaca log tanpa hak menulis (menurut systemd-journald.service(8), dicek 20 Des 2026). Jangan beri akses menulis ke berkas sistem, dan jangan beri model alat untuk menjalankan perintah. Model hanya menerima teks log dan mengembalikan ringkasan.

![Sangkar kaca buram berbingkai emas melingkupi ikon skrip vpsmon dengan tiga segel berlabel Read-Only, No Root, dan systemd-journal.](resep4-3.webp)

## Cara memeriksa pemantaumu {#s4}

1. Jalankan skrip saat tidak ada error dan pastikan tidak ada pesan Telegram dan tidak ada panggilan AI.
2. Picu satu error uji dengan logger -p user.err, lalu pastikan ringkasan sampai ke Telegram. Setelah itu pastikan tidak ada ringkasan kedua pada putaran berikutnya.
3. Cek bahwa pengguna skrip tidak bisa menulis ke direktori sistem.
4. Pastikan baris log dipotong sebelum dikirim ke model.

![Pita teks Bearer Token melewati pres kaca dan keluar sebagai balok kaca [REDACTED] menuju pipa koral.](resep4-4.webp)

## Catatan yang mengubah keputusan {#s5}

- Log bisa memuat data pribadi atau rahasia. Samarkan dulu sebelum dikirim ke penyedia luar.
- Nama unit dan format log berbeda antar distribusi, jadi sesuaikan perintah dengan VPS-mu.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 20 Des 2026).

- [man7.org: logger(1)](https://man7.org/linux/man-pages/man1/logger.1.html)
- [freedesktop.org: journalctl(1)](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html)
- [freedesktop.org: systemd-journald.service(8)](https://www.freedesktop.org/software/systemd/man/latest/systemd-journald.service.html)
- [freedesktop.org: systemd.time(7)](https://www.freedesktop.org/software/systemd/man/latest/systemd.time.html)

## Tanya jawab {#faq}

:::faq
? Mengapa tidak memanggil AI untuk setiap pemeriksaan?
Karena sebagian besar waktu tidak ada error, dan panggilan model berbayar per token. Dengan menyaring log lebih dulu memakai perintah biasa, AI hanya dipanggil saat ada yang perlu dijelaskan, sehingga biaya dan latensi tetap kecil.
? Mengapa catatan aktivitas pemantau memakai logger -p user.notice?
Opsi -p mengatur prioritas sebagai pasangan facility.level. Menurut manual logger(1), nilai bawaannya user.notice. Skrip membaca log berlevel err, jadi mencatat aktivitasnya sendiri dengan user.err bisa memicu putaran berulang. Pakai user.err hanya untuk uji manual. Cek manual di sistemmu untuk detail opsi.
? Apakah model boleh menjalankan perintah perbaikan?
Sebaiknya tidak. Beri model hanya teks log dan minta ringkasan. Perbaikan dilakukan manusia setelah membaca laporan, supaya kesalahan model tidak berubah menjadi tindakan di server.
? Bagaimana menghindari data rahasia bocor lewat log?
Samarkan token, alamat email, dan kata sandi sebelum log dikirim ke model. Potong juga jumlah baris yang dikirim. Bila log sangat sensitif, pertimbangkan model lokal atau jangan kirim isi log, cukup hitungan error.
:::
