---
title: Trik Terminal: Cari File, Baca Log, Ulangi Perintah
lead: Kumpulan trik terminal Linux untuk pemula dan builder: cari file dengan find, saring log pakai grep dan journalctl, serta ulangi perintah cepat lewat Ctrl+R.
heroAlt: Ilustrasi porselen monitor retro berisi perintah find, logs, dan repeat, dengan kaca pembesar di atas kartu berkas dan gulungan kertas log.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke F14
nextText: Setelah terminal terasa lebih cepat, lanjut ke F14: Jangan Terkunci Satu API: Siapkan Cadangan Penyedia.
nextBtn: Baca F14
nextHref: slug:avoid-api-lock-in-plan-a-backup-provider
---

:::quick
## Ringkasan cepat

1. Pakai `find` untuk mencari file berdasarkan nama, waktu ubah, atau ukuran. Pakai `grep` atau `rg` untuk mencari teks di dalam file.
2. Baca log dengan batas: `tail -n 100 -f` untuk berkas log biasa, `journalctl -u nama.service -n 50 --no-pager` untuk layanan systemd.
3. Ulangi perintah dengan `Ctrl+R`, `sudo !!`, dan `!$`, tetapi periksa dulu perintah yang akan diulang.
:::

Perintah di bawah berlaku untuk Linux dan sebagian besar juga macOS. Semuanya bersifat membaca saja, tidak mengubah atau menghapus file. Fokusnya pekerjaan harian builder saat mengecek VPS atau proyek lokal, bukan tutorial administrasi Linux lengkap. Dicek ke manual resmi pada 17 Des 2026.

## Cari file dan isi teks tanpa membuka satu per satu {#s1}

### `find`: cari berdasarkan nama, waktu, ukuran

**Tempat dan akun: terminal VPS atau laptop, akun pengguna biasa.** Contoh ini mencari berkas yang namanya mengandung `.env` dan berubah dalam 24 jam terakhir. Ganti `/srv/myapp` dengan foldermu.

```bash
find /srv/myapp -maxdepth 3 -type f -mtime -1 -iname "*.env*"
```

- `-iname` mencari nama tanpa membedakan huruf besar dan kecil.
- `-mtime -1` memilih file yang berubah kurang dari 1 hari lalu.
- `-size +50M` memilih file yang lebih besar dari 50 MB.
- `-maxdepth 3` membatasi kedalaman agar `find` tidak memindai seluruh disk.

### `grep` dan `rg`: cari teks di dalam file

**Tempat dan akun: terminal VPS atau laptop, akun pengguna biasa.** Contoh ini mencari kata `429` di kode sambil melewati folder `.git` dan `node_modules`.

```bash
grep -rn --exclude-dir=.git --exclude-dir=node_modules "429" /srv/myapp
```

`grep` hampir selalu sudah terpasang di VPS baru. `rg` (ripgrep) secara bawaan menghormati `.gitignore` serta melewati berkas biner dan berkas tersembunyi, jadi hasilnya lebih bersih, tetapi perlu dipasang terpisah.

![Kartu contekan visual tiga kolom: Cari File dengan find, Cari Teks dengan grep atau rg, dan Baca Log dengan tail atau journalctl.](t11-2.webp)

## Baca log server secara langsung dan terarah {#s2}

### `tail -f` untuk berkas log biasa

**Tempat dan akun: terminal VPS, akun yang boleh membaca berkas log itu.** Perintah ini menampilkan 100 baris terakhir lalu terus mengikuti baris baru. Tekan `Ctrl+C` untuk berhenti.

```bash
tail -n 100 -f app.log
```

### `journalctl` untuk layanan systemd

**Tempat dan akun: terminal VPS, akun yang boleh membaca jurnal layanan (sering memerlukan `sudo` atau keanggotaan grup tertentu).** Ganti `telegram-bot.service` dengan nama layananmu.

```bash
# 50 baris terakhir tanpa pager
journalctl -u telegram-bot.service -n 50 --no-pager

# hanya error sejak 2 jam lalu, ikuti secara langsung
journalctl -u telegram-bot.service --since "2 hours ago" -p err -f
```

| Opsi | Fungsi |
|---|---|
| `-u` | Pilih layanan |
| `-n 50` | Batasi 50 baris terakhir |
| `--since "2 hours ago"` | Mulai dari rentang waktu tertentu |
| `-p err` | Hanya tingkat error ke atas |
| `-f` | Ikuti log baru |
| `--no-pager` | Cetak langsung, tanpa membuka pager |

![Diagram anatomi perintah journalctl dengan opsi -u, --since, -p, dan -n, masing-masing diberi panah penjelas.](t11-3.webp)

## Ulangi dan perbaiki perintah tanpa mengetik ulang {#s3}

- **`Ctrl+R`:** cari riwayat perintah. Ketik potongan kata, tekan `Ctrl+R` lagi untuk hasil sebelumnya, dan `Enter` untuk menjalankan.
- **`sudo !!`:** mengulang perintah terakhir dengan `sudo`. Berbahaya bila perintah terakhir menghapus atau menimpa file, jadi tekan panah atas dulu untuk melihatnya.
- **`!$`:** memakai argumen terakhir dari perintah sebelumnya, misalnya `mkdir proyek-baru` lalu `cd !$`.

Opini: biasakan menambahkan `--no-pager` atau batas jumlah baris saat membaca log agar layar dan salinan teks ke asisten AI tetap ringkas.

![Ilustrasi pintasan riwayat Bash: Ctrl+R, tanda seru ganda, tanda seru dolar, dan panah atas, menunjukkan cara menghemat ketikan tanpa menjalankan perintah berbahaya.](t11-4.webp)

## Cara memeriksa hasilnya {#s4}

**Tempat dan akun: terminal VPS atau laptop, akun pengguna biasa.** Tiga perintah berikut aman dijalankan dan menunjukkan apakah polanya sudah benar di mesinmu.

```bash
find . -maxdepth 2 -type f -iname "*.md" | head -n 5
grep -rn --exclude-dir=.git "TODO" . | head -n 5
history | tail -n 5
```

Periksa bahwa `find` hanya menampilkan file `.md` sampai dua tingkat folder, bahwa `grep` tidak masuk ke folder `.git`, dan bahwa `history` menampilkan perintah yang baru kamu jalankan. Perkiraan: menguasai 8 sampai 10 pola ini biasanya memangkas pencarian bug di VPS dari belasan menit menjadi kurang dari dua menit.

## Catatan yang mengubah keputusan {#s5}

- Lokasi berkas log bisa berbeda antar distro dan di dalam kontainer Docker. Cari lokasinya dulu dengan `find` sebelum menebak.
- `sudo !!` mengeksekusi perintah terakhir dengan hak administrator. Periksa perintahnya lebih dulu di server produksi.
- Perintah inti `find`, `grep`, `bash`, dan `journalctl` sangat stabil, tetapi opsi bisa berbeda antar versi. Cek `man` di mesinmu bila hasilnya berbeda.

## Sumber dan atribusi {#s6}

Manual resmi (dicek 17 Des 2026).

- [man7.org: find(1)](https://man7.org/linux/man-pages/man1/find.1.html)
- [man7.org: grep(1)](https://man7.org/linux/man-pages/man1/grep.1.html)
- [man7.org: tail(1)](https://man7.org/linux/man-pages/man1/tail.1.html)
- [man7.org: bash(1)](https://man7.org/linux/man-pages/man1/bash.1.html)
- [freedesktop.org: journalctl](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html)
- [github.com: ripgrep](https://github.com/BurntSushi/ripgrep)

## Tanya jawab {#faq}

:::faq
? Kapan sebaiknya memakai find dibandingkan grep di terminal Linux?
Gunakan perintah find saat kamu mencari file berdasarkan nama, ekstensi, ukuran, atau waktu perubahan di dalam direktori tertentu. Gunakan grep atau ripgrep saat kamu ingin mencari kata atau pesan error yang tertulis di dalam isi file. Keduanya juga bisa digabungkan, tetapi memisahkan fungsinya membuat pencarian jauh lebih cepat.
? Bagaimana cara melihat hanya pesan error dari layanan systemd memakai journalctl?
Jalankan perintah journalctl diikuti nama layanan memakai flag -u, lalu saring tingkat keparahan dengan -p err dan rentang waktu memakai --since. Contohnya, journalctl -u nama-bot.service --since "1 hour ago" -p err --no-pager menampilkan error satu jam terakhir langsung ke layar tanpa mengunci terminal dalam mode pager.
? Apakah aman selalu menjalankan sudo !! saat lupa mengetik sudo?
Perintah sudo !! sangat praktis untuk mengulang perintah terakhir dengan hak administrator, tetapi bisa berbahaya jika perintah sebelumnya adalah operasi hapus atau tulis ulang file penting. Biasakan memeriksa ulang perintah terakhir dengan tombol panah atas atau history terlebih dulu sebelum mengeksekusi sudo !! pada server produksi.
? Mengapa banyak developer memasang ripgrep (rg) selain grep bawaan?
Ripgrep secara bawaan membaca aturan .gitignore, melewati folder besar seperti .git, dan menghindari file biner sehingga hasil pencarian kode lebih bersih dan cepat. Meski begitu, grep tetap wajib dikuasai karena hampir selalu sudah terpasang di setiap VPS Linux baru tanpa perlu instalasi paket tambahan terlebih dulu.
:::
