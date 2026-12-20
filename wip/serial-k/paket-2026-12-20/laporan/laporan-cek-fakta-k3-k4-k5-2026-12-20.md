# Laporan Cek Fakta dan Pencocokan Gambar Serial K (K3, K4, K5)

**Tanggal pemeriksaan:** 20 Desember 2026
**Objek pemeriksaan:** Naskah Draf ID dan EN yang tayang di pratinjau `https://punokawan.github.io/febriwidyo/preview/blog/usulan-k3/`, `usulan-k4/`, dan `usulan-k5/`, beserta 8 gambar ilustrasi (`resep3-2`, `resep3-3`, `resep4-2`, `resep4-3`, `resep4-4`, `resep5-2`, `resep5-3`, `resep5-4`).
**Pemeriksa:** Wayang Riset (Widura), dengan bantuan pembacaan visual teks gambar oleh Wayang Naskah (Sanjaya).
**Status perubahan repo:** Tidak ada perubahan pada repo, tidak ada penyuntingan naskah, dan tidak ada publikasi.

---

## Ringkasan Status per Artikel

| Artikel | Slug Pratinjau | Status Akhir | Wajib Diperbaiki | Saran | Tanda Pisah Panjang/Pendek |
| --- | --- | --- | --- | --- | --- |
| K3 | `usulan-k3` | Perlu revisi ringan | 1 (sinkronisasi teks `resep3-2.webp`) | 3 (`resep3-3.webp`, judul ID, tautan G2 live & metrik) | 0 / 0 (bersih) |
| K4 | `usulan-k4` | Wajib revisi sebelum terbit | 4 (loop `logger -p user.err`, `resep4-2.webp`, `resep4-3.webp`, sumber `journalctl`) | 2 (detail `-q`, metrik judul/FAQ) | 0 / 0 (bersih) |
| K5 | `usulan-k5` | Wajib revisi sebelum terbit | 2 (rumus pajak/subtotal vs `resep5-3.webp`, penjelasan CSV Guard untuk `resep5-2`/`resep5-4` + sumber OWASP) | 1 (metrik judul/FAQ) | 0 / 0 (bersih) |

---

## 1. Artikel K3 (`usulan-k3`)

**Judul ID:** Asisten FAQ Usaha Kecil di Telegram dengan Batas Biaya Ketat dan Anti Halusinasi (80 karakter)
**Judul EN:** Small Business FAQ Assistant on Telegram with Strict Cost Caps and Grounded Answers (83 karakter)
**URL Pratinjau:** `https://punokawan.github.io/febriwidyo/preview/blog/usulan-k3/id/` dan `/en/`

### Tabel Temuan K3

| No | Bagian / Gambar | Klaim / Teks Ditemukan | Status | Dasar Verifikasi & Sumber (20 Des 2026) | Prioritas | Usulan Koreksi Kalimat (ID & EN) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Aturan jawaban, teruskan ke admin lewat Telegram, dua rem biaya, token di env | Pola bot FAQ tunggal, meneruskan ke admin dengan `sendMessage`, batas biaya di kode + dasbor, token di variabel lingkungan | Benar | Pola rancangan penulis (bukan angka vendor). Pengiriman pesan ke admin selaras dengan dokumentasi resmi Telegram Bot API `sendMessage` (`https://core.telegram.org/bots/api`, dicek 20 Des 2026). Tidak ada klaim harga atau nama model yang kedaluwarsa. | Tidak perlu ubah | Tidak perlu diubah. |
| 2 | Gambar `resep3-2.webp` vs bagian batas biaya | Teks tercetak di gambar: `Customer Chat`, `User Rate Limit`, `Daily USD Cap`, `Single FAQ File`. Tidak ada salah eja. Naskah hanya menyebut batas harian di kode tanpa menyebut batas laju per pengguna (`User Rate Limit`) maupun satuan `USD`. | Salah (tidak sinkron dengan gambar) | Hasil pembacaan visual gambar oleh Sanjaya dan pencocokan teks naskah ID/EN (20 Des 2026). | Wajib diperbaiki | **ID (tambah di bagian "Meneruskan ke admin dan membatasi biaya"):** `Tambahkan juga batas laju per pengguna (rate limit) di kode agar satu pengirim yang mengirim pesan bertubi-tubi tidak menghabiskan batas biaya harian (misalnya dalam USD) milik seluruh toko.`<br>**EN (add in "Handing off to an admin and capping cost"):** `Also add a per-user rate limit in code so a single sender sending rapid messages cannot burn through the shop's daily spending cap (for example, set in USD).` |
| 3 | Gambar `resep3-3.webp` vs bagian aturan jawaban | Teks tercetak di gambar: `FAQ-04`, `Match`, `No Match`, `-> Admin`. Tidak ada salah eja. Alur cocok dengan naskah, hanya kode nomor butir `FAQ-04` belum disinggung di naskah. | Meragukan (selaras secara alur, detail label belum disebut) | Hasil pembacaan visual gambar oleh Sanjaya dan pencocokan teks naskah ID/EN (20 Des 2026). | Saran | **ID:** `Simpan semua jawaban resmi di satu berkas teks, misalnya diberi nomor butir (seperti FAQ-01, FAQ-02) agar mudah dilacak saat memeriksa jawaban bot.`<br>**EN:** `Keep all official answers in one text file, for example numbered by item (such as FAQ-01, FAQ-02) so answers are easy to trace when checking the bot.` |
| 4 | Judul ID ("Anti Halusinasi") vs EN ("Grounded Answers") | Judul ID memakai frasa mutlak "Anti Halusinasi", sedangkan EN memakai "Grounded Answers". | Meragukan | Pola prompt saja menekan halusinasi tetapi tidak menjamin nol halusinasi (tidak ada sumber resmi yang menjamin aturan prompt menghilangkan halusinasi 100%). | Saran | **ID (judul atau catatan):** Pertimbangkan ganti "Anti Halusinasi" menjadi "Jawaban Terikat FAQ" atau "Minim Halusinasi", atau tambahkan satu kalimat di bagian Catatan: `Aturan prompt menekan halusinasi secara nyata, tetapi tidak menjamin nol kesalahan, jadi tetap uji berkala dengan pertanyaan di luar FAQ.`<br>**EN:** Judul `Grounded Answers` sudah akurat; tambahkan catatan setara bila versi ID ditambah. |
| 5 | Tautan internal G2 dan metrik | Tautan `[G2](../../track-ai-usage-and-set-spending-caps/id/)` (dan `/en/` di `en.html`) berstatus HTTP 200 di `/preview/blog/`, tetapi HTTP 404 di jalur live `/blog/`. | Meragukan (ketergantungan terbit) | Cek HTTP `curl` (20 Des 2026). Selain itu, panjang judul ID 80 karakter / EN 83 karakter dan meta description ID 162 karakter; jawaban FAQ ID 25 sampai 37 kata. | Saran | Pastikan G2 sudah tayang di jalur live sebelum atau bersamaan dengan penerbitan K3 agar tautan tidak 404 saat naik ke produksi. |

### Catatan Kode / Perintah Tanpa Sumber Resmi (K3)
- K3 tidak memiliki blok kode atau perintah CLI. Seluruh isi berupa pola arsitektur dan daftar pengujian.

---

## 2. Artikel K4 (`usulan-k4`)

**Judul ID:** Pemantau Kesehatan VPS Otomatis yang Merangkum Log Error dan Lapor ke Telegram (78 karakter)
**Judul EN:** Automated VPS Health Monitor That Summarizes Error Logs to Telegram (67 karakter)
**URL Pratinjau:** `https://punokawan.github.io/febriwidyo/preview/blog/usulan-k4/id/` dan `/en/`

### Tabel Temuan K4

| No | Bagian / Gambar | Klaim / Teks Ditemukan | Status | Dasar Verifikasi & Sumber (20 Des 2026) | Prioritas | Usulan Koreksi Kalimat (ID & EN) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Perintah `logger -p user.err` dan kutipan manual `logger(1)` | Opsi `-p` menerima `facility.level`, contoh `local3.info`, bawaan `user.notice`, dan `user.err` sah. | Benar (dari dokumentasi resmi) | Dokumentasi resmi `man7.org: logger(1)` (`https://man7.org/linux/man-pages/man1/logger.1.html`, dicek 20 Des 2026). Semua rincian cocok persis. | Tidak perlu ubah | Tidak perlu diubah untuk penjelasan dasar `logger(1)`. |
| 2 | Opsi `journalctl -q -p err --since "1 hour ago" --no-pager \| tail -n 50` | Opsi `-q`, `-p err`, `--since "1 hour ago"`, dan `--no-pager` valid; sintaks bash lulus `bash -n`. | Benar (dari dokumentasi resmi, tetapi sumber belum dicantumkan) | Dokumentasi resmi `freedesktop.org: journalctl(1)` (`https://www.freedesktop.org/software/systemd/man/latest/journalctl.html`, dicek 20 Des 2026) dan `systemd.time(7)` (`https://www.freedesktop.org/software/systemd/man/latest/systemd.time.html`, dicek 20 Des 2026). Catatan: `-p err` menyaring `err` (3) dan level lebih parah (`emerg`, `alert`, `crit`). Contoh teks `"-- No entries --"` bukan kutipan literal manual `journalctl(1)` (manual mencontohkan `"-- Journal begins at ..."` dan `"-- Reboot --"`), meski memang ditekan oleh `-q`. | Wajib diperbaiki (tambah sumber resmi) | Tambahkan `freedesktop.org: journalctl(1)` dan `freedesktop.org: systemd.time(7)` di bagian **Sumber dan atribusi**. Pada kalimat penjelas `-q`, tambahkan bahwa `-p err` mencakup level `err` hingga `emerg` dan rujuk `journalctl(1)` bertanggal 20 Des 2026. |
| 3 | Skrip contoh menulis `logger -p user.err` di dalam skrip yang memindai `-p err` | Skrip memfilter `journalctl -q -p err --since "1 hour ago"`, lalu saat menemukan error langsung menjalankan `logger -p user.err "vps-monitor: errors found in the last hour"`. | Salah (bug pemicu berulang) | Analisis perilaku `journalctl -p err` + `logger -p user.err` berdasarkan dokumentasi resmi `journalctl(1)` dan `logger(1)` (dicek 20 Des 2026). Karena pesan `vps-monitor` sendiri berlevel `err`, jalannya timer berikutnya (terutama bila tiap 15 menit seperti di `resep4-2.webp`, atau saat cron 1 jam bergeser sedikit) akan menangkap log miliknya sendiri sebagai error baru dan memicu pemanggilan AI serta pesan Telegram berulang tanpa henti. | Wajib diperbaiki | **Ganti baris `logger` di dalam skrip contoh ke `user.notice`** (dan pertahankan `logger -p user.err` hanya untuk memicu error uji di bagian pemeriksaan):<br>**ID (skrip):**<br>`#!/usr/bin/env bash`<br>`set -euo pipefail`<br>`ERRORS=$(journalctl -q -p err --since "15 minutes ago" --no-pager \| tail -n 50)`<br>`if [ -z "$ERRORS" ]; then exit 0; fi`<br>`logger -p user.notice "vps-monitor: errors found in the last 15 minutes"`<br>`# samarkan token dan rahasia di $ERRORS, kirim ke model untuk diringkas, lalu kirim hasilnya ke Telegram`<br>**ID (Ringkasan cepat, butir 3):** `Catat aktivitas pemantau ke syslog dengan logger -p user.notice agar jejaknya tercatat di VPS tanpa memicu ulang filter error, dan pakai logger -p user.err saat menguji pemicu error.`<br>**EN (Quick summary, bullet 3):** `Record monitor activity to syslog with logger -p user.notice so a trace stays on the VPS without retriggering the error filter, and use logger -p user.err when triggering a test error.` |
| 4 | Gambar `resep4-2.webp` vs naskah & skrip | Teks tercetak di gambar: `Timer 15m`, `Deterministic Check`, `Healthy`, `-> Exit`, `Error`, `Redact`, `AI`, `Telegram`. Tidak ada salah eja. Ada 2 ketidaksesuaian: (a) gambar menulis `Timer 15m`, naskah menulis "satu jam" / `"1 hour ago"`; (b) gambar menampilkan tahap `Redact` sebelum `AI`, sedangkan daftar Urutan kerja dan komentar skrip tidak menyebut tahap penyamaran sebelum AI. | Salah (tidak sinkron dengan gambar) | Hasil pembacaan visual gambar oleh Sanjaya dan pencocokan teks naskah ID/EN (20 Des 2026). | Wajib diperbaiki | Samakan rentang waktu di naskah/skrip menjadi 15 menit (atau perbarui gambar bila ingin 1 jam) dan masukkan tahap penyamaran sebelum AI:<br>**ID (Urutan kerja, butir 1 & 3):**<br>`- Ambil log periode terakhir, misalnya 15 menit, dengan perintah biasa.`<br>`- Bila ada error, samarkan data rahasia (seperti token atau kata sandi) dan potong jumlah barisnya sebelum dikirim ke AI.`<br>**EN (Order of work, bullets 1 & 3):**<br>`- Fetch the logs for the last period, for example 15 minutes, with an ordinary command.`<br>`- When errors exist, redact secrets (such as tokens or passwords) and trim the line count before sending them to AI.` |
| 5 | Gambar `resep4-3.webp` vs dokumentasi systemd & naskah | Teks tercetak di gambar: `vpsmon`, segel kiri `Read-Only`, tengah `No Root`, kanan `journal group` (segel kanan miring dan huruf awal agak kabur). Ada 2 masalah: (a) menurut dokumentasi resmi systemd, nama grup sistem untuk akses baca log journal adalah `systemd-journal`, bukan `journal`; (b) naskah tidak menyebut nama pengguna contoh `vpsmon` maupun nama grupnya. | Salah (nama grup tidak akurat di gambar/alt dan belum dijelaskan di naskah) | Dokumentasi resmi `freedesktop.org: systemd-journald.service(8)` bagian Access Control (`https://www.freedesktop.org/software/systemd/man/latest/systemd-journald.service.html`, dicek 20 Des 2026): *"Journal files are, by default, owned and readable by the 'systemd-journal' system group but are not writable."* + hasil pembacaan visual zoom 2x oleh Sanjaya. | Wajib diperbaiki | **ID (bagian "Izin hanya-baca"):** `Jalankan skrip dengan pengguna terpisah tanpa hak root, misalnya vpsmon, yang hanya tergabung dalam grup systemd-journal agar bisa membaca log tanpa hak menulis (sesuai dokumentasi systemd-journald.service(8), dicek 20 Des 2026). Jangan beri akses menulis ke berkas sistem, dan jangan beri model alat untuk menjalankan perintah. Model hanya menerima teks log dan mengembalikan ringkasan.`<br>**EN ("Read-only permissions"):** `Run the script as a separate non-root user, for example vpsmon, added only to the systemd-journal group so it can read logs without write access (per systemd-journald.service(8), checked Dec 20, 2026). Do not give write access to system files, and do not give the model tools to run commands. The model only receives log text and returns a summary.`<br>**Catatan gambar:** Bila gambar `resep4-3.webp` direvisi, ganti label segel kanan dari `journal group` menjadi `systemd-journal` (dan perbarui teks `alt` ID/EN). Tambahkan `freedesktop.org: systemd-journald.service(8)` ke daftar Sumber. |
| 6 | Gambar `resep4-4.webp` vs naskah | Teks tercetak di gambar: `Bearer Token` -> `[REDACTED]`. Tidak ada salah eja. | Benar (selaras) | Hasil pembacaan visual oleh Sanjaya (20 Des 2026). Selaras dengan bagian Catatan dan FAQ soal menyamarkan token sebelum dikirim ke model luar. | Tidak perlu ubah | Tidak perlu diubah (akan makin konsisten setelah tahap penyamaran ditambahkan di Urutan kerja dan skrip). |
| 7 | Paritas kode ID dan EN serta metrik | 2 blok kode di ID dan EN memiliki perintah dan opsi yang identik; perbedaan hanya pada bahasa komentar dan string pesan contoh. Tanda pisah 0. | Benar (paritas perintah utuh) | Audit otomatis Node.js (20 Des 2026). Catatan metrik (Saran): judul ID 78 karakter, meta description ID 164 karakter, jawaban FAQ ID 25 sampai 35 kata. | Saran | Tidak ada perbaikan wajib untuk paritas kode; ringkas judul/meta description ID bila ingin masuk batas ketat 60/155 karakter. |

### Catatan Kode / Perintah Tanpa Sumber Resmi (K4)
- Pada naskah saat ini, `journalctl -q -p err --since "1 hour ago" --no-pager` dipakai di skrip tanpa tautan sumber resmi `journalctl(1)` dan `systemd.time(7)` di bagian Sumber (baru `logger(1)` yang dicantumkan). Keduanya sudah terverifikasi dan tautannya disediakan pada tabel di atas.
- Pengaturan `set -euo pipefail` dan `tail -n 50` adalah idiom standar Bash/GNU coreutils (sintaks dicek dengan `bash -n`, tidak dieksekusi ke journal VPS).

---

## 3. Artikel K5 (`usulan-k5`)

**Judul ID:** Ekstraktor Struk Belanja, Nota, dan Faktur PDF Langsung ke CSV dan Spreadsheet (78 karakter)
**Judul EN:** Receipt and PDF Invoice Extractor Directly to CSV and Spreadsheets (66 karakter)
**URL Pratinjau:** `https://punokawan.github.io/febriwidyo/preview/blog/usulan-k5/id/` dan `/en/`

### Tabel Temuan K5

| No | Bagian / Gambar | Klaim / Teks Ditemukan | Status | Dasar Verifikasi & Sumber (20 Des 2026) | Prioritas | Usulan Koreksi Kalimat (ID & EN) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Skema tetap JSON/CSV dan nilai kosong bila tak terbaca | Pola ekstraksi terstruktur dari gambar/PDF ke kolom tetap, mengosongkan nilai yang tidak terbaca, dan menandai untuk cek manusia. | Benar | Pola rancangan penulis (tidak menyebut harga, batas kuota, atau nama model vendor tertentu). | Tidak perlu ubah | Tidak perlu diubah. |
| 2 | Rumus validasi total di naskah vs gambar `resep5-3.webp` | Naskah menulis kolom `tanggal, nama toko, nama barang, jumlah, harga satuan, total, mata uang, dan satu kolom penanda` serta aturan "Jumlah semua baris sama dengan total dokumen". Sementara `resep5-3.webp` menampilkan timbangan `Subtotal + Tax` vs `Total` dengan segel `Needs Review`. Tidak ada salah eja di gambar. | Salah (aturan hitung mengabaikan pajak/diskon dan tidak cocok dengan gambar) | Hasil pembacaan visual gambar oleh Sanjaya dan pencocokan teks naskah ID/EN (20 Des 2026). Pada struk dan faktur nyata, jumlah semua baris barang menghasilkan subtotal, bukan langsung total akhir bila ada pajak (PPN/PB1), biaya layanan, atau diskon. | Wajib diperbaiki | **ID (Skema ketat):** `Tentukan kolom tetap, misalnya tanggal, nama toko, nama barang, jumlah, harga satuan, subtotal, pajak, total, mata uang, dan satu kolom penanda (misalnya Needs Review).`<br>**ID (Pemeriksa angka, butir 2):** `Jumlah semua baris barang sama dengan subtotal, dan subtotal ditambah pajak (dikurangi diskon bila ada) sama dengan total dokumen.`<br>**EN (Strict schema):** `Decide fixed columns, for example date, store name, item name, quantity, unit price, subtotal, tax, total, currency, and one flag column (for example Needs Review).`<br>**EN (Number checker, bullet 2):** `The sum of all line items equals the subtotal, and subtotal plus tax (minus any discount) equals the document total.` |
| 3 | Gambar `resep5-2.webp` dan `resep5-4.webp` (`FORMULA GUARD` / `CSV Guard`, `=CMD` -> `'=CMD`) vs naskah | `resep5-2.webp` menampilkan alur `RECEIPT / PDF` -> `MULTIMODAL JSON` -> `MATH CHECK` -> `FORMULA GUARD` -> `CSV / SHEETS`. `resep5-4.webp` menampilkan perisai `CSV Guard` mengubah `=CMD` menjadi `'=CMD` (kata `Guard` di plakat agak terdistorsi/pinggir buram tetapi terbaca; apostrof jelas). Naskah ID dan EN sama sekali tidak menyebut Formula Guard, CSV Guard, maupun bahaya injeksi rumus CSV. | Salah (fitur utama di 2 gambar tidak dijelaskan di naskah, dan ada nuansa penting di Excel) | Dokumentasi resmi `OWASP: CSV Injection` (`https://owasp.org/www-community/attacks/CSV_Injection`, dicek 20 Des 2026) + pembacaan visual oleh Sanjaya. OWASP mengonfirmasi sel berawalan `=`, `+`, `-`, `@` (serta Tab, CR, LF) bisa dieksekusi sebagai rumus di Excel/LibreOffice Calc. OWASP juga memperingatkan bahwa awalan kutip tunggal (`'` seperti `'=CMD`) bisa tidak andal di Microsoft Excel setelah berkas disimpan dan dibuka ulang; untuk Excel, OWASP menyarankan awalan karakter tab (`\t` / `0x09`) di dalam kolom bertanda kutip ganda. | Wajib diperbaiki | **ID (tambahkan di bagian "Pemeriksa angka dan kolom penanda" atau subbagian singkat "Penjaga rumus CSV" sebelum "Cara memeriksa ekstraktormu"):** `Sebelum menulis ke CSV atau spreadsheet, pasang penjaga rumus (CSV Guard). Menurut panduan OWASP CSV Injection (dicek 20 Des 2026), isi sel yang diawali =, +, -, atau @ dapat dijalankan sebagai rumus saat dibuka di aplikasi spreadsheet. Netralkan kolom teks seperti nama toko atau nama barang yang diawali karakter tersebut, misalnya dengan awalan kutip tunggal ('=CMD), atau tambahkan karakter tab di dalam tanda kutip ganda bila berkas akan disimpan dan dibuka ulang di Microsoft Excel.`<br>**EN (add in "A number checker and the flag column" or a short "CSV formula guard" section before "How to check your extractor"):** `Before writing to CSV or spreadsheets, add a formula guard (CSV Guard). According to the OWASP CSV Injection guide (checked Dec 20, 2026), cells starting with =, +, -, or @ can be run as formulas when opened in spreadsheet apps. Neutralize text columns such as store or item names starting with those characters, for example by prefixing a single quote ('=CMD), or by prefixing a tab character inside double quotes if the file will be saved and reopened in Microsoft Excel.`<br>**Sumber dan atribusi (tambahkan bagian baru di K5 ID & EN):** `OWASP: CSV Injection` (`https://owasp.org/www-community/attacks/CSV_Injection`, dicek 20 Des 2026). |
| 4 | Kebersihan tanda baca dan metrik K5 | Tanda pisah panjang dan pendek berjumlah 0 di HTML dan JSON-LD. Teks ID dan EN sejajar. | Benar | Audit otomatis Node.js (20 Des 2026). Catatan metrik (Saran): judul ID 78 karakter; panjang jawaban FAQ ID 27 sampai 34 kata dan EN 29 sampai 49 kata. | Saran | Ringkas judul ID bila ingin mendekati 60 karakter, dan perpanjang sedikit jawaban FAQ pendek bila ingin tepat masuk rentang 40 sampai 60 kata. |

### Catatan Kode / Perintah Tanpa Sumber Resmi (K5)
- K5 tidak memiliki blok kode atau perintah CLI. Setelah penjelasan CSV Guard ditambahkan, pastikan rujukan resmi OWASP CSV Injection dicantumkan di bagian Sumber dan atribusi.

---

## Ringkasan Audit Visual 8 Gambar (Dibantu Pembacaan Visual Sanjaya, 20 Des 2026)

| Berkas Gambar | Teks Tercetak di Gambar | Ejaan / Cacat Visual | Kecocokan dengan Naskah |
| --- | --- | --- | --- |
| `resep3-2.webp` | `Customer Chat`, `User Rate Limit`, `Daily USD Cap`, `Single FAQ File` | Bersih, tanpa salah eja | Belum cocok penuh: naskah belum menyebut `User Rate Limit` dan satuan `USD` |
| `resep3-3.webp` | `FAQ-04`, `Match`, `No Match`, `-> Admin` | Bersih, tanpa salah eja | Cocok secara alur; kode `FAQ-04` belum disinggung (minor) |
| `resep4-2.webp` | `Timer 15m`, `Deterministic Check`, `Healthy`, `-> Exit`, `Error`, `Redact`, `AI`, `Telegram` | Bersih, tanpa salah eja (`AI` kecil tetapi terbaca) | Tidak cocok: `Timer 15m` vs naskah "1 jam" (`1 hour ago`), dan tahap `Redact` belum masuk Urutan kerja/skrip |
| `resep4-3.webp` | `vpsmon`, `Read-Only`, `No Root`, `journal group` | Ejaan terbaca, `vpsmon` agak bertumpuk dengan rangka kubah; `journal group` miring dan huruf awal `j`/`g` agak kabur | Tidak cocok: grup resmi systemd adalah `systemd-journal` (bukan `journal`), dan naskah belum menyebut `vpsmon` maupun nama grupnya |
| `resep4-4.webp` | `Bearer Token`, `[REDACTED]` | Bersih, tanpa salah eja | Cocok dengan bagian Catatan dan FAQ soal penyamaran token |
| `resep5-2.webp` | `RECEIPT / PDF`, `MULTIMODAL JSON`, `MATH CHECK`, `FORMULA GUARD`, `CSV / SHEETS` | Bersih, tanpa salah eja (teks mikro di lembar struk terlalu kecil untuk dibaca) | Tidak cocok penuh: `FORMULA GUARD` tidak ada di naskah |
| `resep5-3.webp` | `Needs Review`, `Subtotal + Tax`, `Total` | Bersih, tanpa salah eja (`Needs Review` tipis/kontras rendah) | Tidak cocok: naskah tidak memasukkan kolom `subtotal` dan `pajak` (`Tax`) ke skema dan aturan hitung |
| `resep5-4.webp` | `CSV Guard`, `=CMD`, `'=CMD` | Apostrof jelas; kata `Guard` agak terdistorsi/pinggir buram tetapi terbaca | Tidak cocok: naskah sama sekali belum membahas CSV Guard / CSV Injection |

---

## Sumber Resmi yang Diverifikasi (Dicek 20 Des 2026)

1. `man7.org: logger(1)` (`https://man7.org/linux/man-pages/man1/logger.1.html`) -> HTTP 200.
2. `freedesktop.org: journalctl(1)` (`https://www.freedesktop.org/software/systemd/man/latest/journalctl.html`) -> HTTP 200.
3. `freedesktop.org: systemd-journald.service(8)` (`https://www.freedesktop.org/software/systemd/man/latest/systemd-journald.service.html`) -> HTTP 200.
4. `freedesktop.org: systemd.time(7)` (`https://www.freedesktop.org/software/systemd/man/latest/systemd.time.html`) -> HTTP 200.
5. `OWASP: CSV Injection` (`https://owasp.org/www-community/attacks/CSV_Injection`) -> HTTP 200.
6. `Telegram Bot API` (`https://core.telegram.org/bots/api`) -> HTTP 200.

## Batasan Pemeriksaan

- Pengambilan naskah dan sumber resmi dilakukan lewat `curl` (bukan browser) karena `lp-read` tidak tersedia di jalur server ini.
- Pembacaan visual 8 berkas gambar dilakukan dengan bantuan Sanjaya dari grid resolusi penuh 1:1 dan potongan perbesaran 2x untuk `resep4-3.webp` (teks mikro di lembar struk dekoratif pada `resep5-2.webp` terlalu kecil untuk dibaca, dan segel kanan `journal group` pada `resep4-3.webp` agak kabur di lengkungan segel).
- Skrip Bash K4 hanya diperiksa sintaksnya dengan `bash -n` dan dianalisis terhadap dokumentasi resmi; tidak dijalankan terhadap journal VPS atau Telegram sungguhan.
- Tidak ada berkas yang diubah di repo `punokawan/febriwidyo` dan tidak ada halaman yang diterbitkan.

Dikerjakan oleh: Wayang Riset (Widura), dengan kontribusi pembacaan visual gambar oleh Wayang Naskah (Sanjaya).
