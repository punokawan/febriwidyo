# Laporan Cek Fakta Serial K Final (K6, K7, K8, K9, K10)

**Tanggal pemeriksaan:** 20 Desember 2026
**Objek pemeriksaan:** 15 berkas naskah final (`id.md`, `en.md`, `meta.json`) untuk `usulan-k6` sampai `usulan-k10` dari arsip `inbox/kresna/52011dd8-9c0a-4486-95de-fdf92faf54a2/naskah-K6-K10-final.tgz`.
**Pemeriksa:** Wayang Riset (Widura).
**Status perubahan repo:** Tidak ada perubahan pada repo `punokawan/febriwidyo`, tidak ada penyuntingan naskah, dan tidak ada publikasi.

---

## Ringkasan Status per Artikel

| Artikel | Slug | Status Akhir | Wajib Diperbaiki | Saran | Tautan Eksternal (20 Des 2026) | Tanda Pisah Panjang/Pendek |
| --- | --- | --- | --- | --- | --- | --- |
| K6 | `usulan-k6` | Benar (siap terbit, ada saran sinkronisasi alt gambar) | 0 | 2 (`resep6-2.webp` dan `resep6-3.webp` vs isi teks; cek render `[PAGE N]`) | 0 tautan | 0 / 0 (bersih) |
| K7 | `usulan-k7` | Wajib diperbaiki | 1 (`permissions: contents: read` vs `GITLEAKS_ENABLE_COMMENTS` pada `gitleaks-action`) | 3 (sumber GitHub Actions `workflow-syntax`, pembaruan tanggal cek ke 20 Des 2026, sinkronisasi `resep7-3.webp`) | 3 / 3 aktif (HTTP 200) | 0 / 0 (bersih) |
| K8 | `usulan-k8` | Benar (siap terbit, ada saran tambah sumber ZDR) | 0 | 2 (tambah tautan OpenAI `your-data`, pembaruan tanggal cek ke 20 Des 2026) | 2 / 2 aktif (HTTP 200) | 0 / 0 (bersih) |
| K9 | `usulan-k9` | Wajib diperbaiki | 1 (klaim Batch untuk OpenAI embeddings di `#s2` dan `#faq` Q3) | 2 (tambah tautan OpenAI `pricing` dan `guides/batch`, pembaruan tanggal cek ke 20 Des 2026) | 3 / 3 aktif (HTTP 200) | 0 / 0 (bersih) |
| K10 | `usulan-k10` | Wajib diperbaiki | 1 (versi SDK Python kedaluwarsa: `v2.3.0` kini sudah `v2.4.0`) | 2 (tambah tautan Python `sqlite3`, pembaruan tanggal cek ke 20 Des 2026) | 3 / 3 aktif (HTTP 200) | 0 / 0 (bersih) |

### Hasil Audit Teknis Global (Seluruh 15 Berkas)

- **Tanda pisah panjang dan pendek:** 0 em-dash dan 0 en-dash di seluruh 10 berkas Markdown (`id.md`, `en.md`) dan 5 berkas `meta.json`.
- **Metadata dan struktur:** Seluruh 5 berkas `meta.json` valid JSON; judul frontmatter cocok 100% dengan `meta.json.title` dan `meta.json.route.title`; jangkar heading berurutan (`#s1` sampai `#s4` dan `#faq` pada K6; `#s1` sampai `#s6` dan `#faq` pada K7 dan K8; `#s1` sampai `#s5` dan `#faq` pada K9 dan K10).
- **Paritas blok kode ID dan EN:** K6 (0 blok), K7 (1 blok YAML, identik byte per byte), K8 (0 blok), K9 (1 blok SQL, sintaks identik dan hanya berbeda teks contoh `'SOP refund'` vs `'Refund SOP'`), K10 (1 blok Python, identik byte per byte).
- **Tautan eksternal:** Seluruh 11 tautan sumber resmi di K7 sampai K10 mengembalikan HTTP 200 pada 20 Des 2026.

---

## 1. Artikel K6 (`usulan-k6`)

**Judul ID:** Pemeriksa Risiko Kontrak Kerja dan Perjanjian Sewa dengan Kutipan Halaman (74 karakter)
**Judul EN:** Contract and Lease Risk Checker with Page-Level Citations (57 karakter)
**Status Akhir:** Benar (0 wajib diperbaiki, 2 saran)

### Tabel Temuan K6

| No | Bagian / Gambar | Klaim / Teks Ditemukan | Status | Dasar Verifikasi & Sumber (20 Des 2026) | Prioritas | Usulan Koreksi Kalimat (ID & EN) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Seluruh isi (`#s1` sampai `#s4`, `#faq`) | Penyamaran data pribadi lokal dengan penanda `[PIHAK A]` / `[ALAMAT]`, kewajiban nomor halaman dan kutipan persis, buang temuan jika kutipan tidak ditemukan, penegasan bukan nasihat hukum. | Benar | Pola rancangan alur kerja penulis (tidak ada angka harga, versi alat, regulasi spesifik, atau klaim vendor). Batasan hukum dan risiko model melewatkan klausul sudah dinyatakan tegas. | Tidak perlu ubah | Tidak perlu diubah. |
| 2 | Alt gambar `resep6-2.webp` vs `#s1` | Alt memuat lima blok: `PDF Contract`, `Page Split [PAGE N]`, `Local PII Redact`, `Paid API`, `Local Quote Check`. Teks `#s1` hanya menjelaskan penyamaran PII lokal dan pemulihan nama asli, belum menyinggung pemisahan halaman dengan penanda `[PAGE N]`, pemakaian API berbayar, maupun pengecekan kutipan secara lokal. | Meragukan (detail label gambar belum disebut di teks) | Pencocokan teks `usulan-k6/id.md` dan `en.md` terhadap alt `resep6-2.webp` (20 Des 2026). Selain itu, tanda kurung siku `[PAGE N]` di dalam sintaks gambar Markdown `![... [PAGE N] ...](resep6-2.webp)` valid pada CommonMark karena berpasangan, tetapi sebaiknya tetap dicek di pratinjau HTML agar parser tidak memotong teks alt. | Saran | **ID (tambah di `#s1`):** `Pisahkan teks PDF per halaman dengan penanda seperti [PAGE 1] dan [PAGE 2] agar nomor halaman jelas, samarkan data pribadi di komputermu, kirim lewat API berbayar yang kebijakannya jelas, lalu cocokkan kutipan kembali secara lokal.`<br>**EN (add in `#s1`):** `Split the PDF text by page with markers like [PAGE 1] and [PAGE 2] so page numbers stay clear, mask personal data on your computer, send it through a paid API with clear data terms, then verify the quotes locally.` |
| 3 | Alt gambar `resep6-3.webp` vs `#s2` | Alt memuat empat panel: `Page 6`, `Verbatim Quote`, `Verified Match`, `Question to Ask`. Teks `#s2` menyebut empat kolom: `judul risiko, nomor halaman, kutipan persis dari halaman itu, dan alasan singkat` (belum menyebut status pencocokan terverifikasi maupun pertanyaan yang perlu diajukan). | Meragukan (label panel sedikit bergeser dari teks `#s2`) | Pencocokan teks `usulan-k6/id.md` dan `en.md` terhadap alt `resep6-3.webp` (20 Des 2026). | Saran | **ID (perbarui kalimat pertama `#s2`):** `Minta model mengeluarkan daftar klausul berisiko dengan format tetap: judul risiko, nomor halaman, kutipan persis dari halaman itu, alasan singkat, dan pertanyaan lanjutan yang perlu kamu ajukan, lalu tandai mana kutipan yang benar-benar cocok di naskah asli.`<br>**EN (update first sentence of `#s2`):** `Ask the model to output a list of risky clauses in a fixed format: risk title, page number, the exact quote from that page, a short reason, and a question to ask, then mark which quotes are verified matches in the original document.` |

### Audit Keselarasan Alt Gambar K6
- `heroAlt`: Sesuai (buku kontrak, kaca pembesar, dua bendera peringatan, miniatur rumah untuk sewa, robot memegang pena).
- `resep6-2.webp`: Alur utama sesuai, tetapi tiga detail label (`Page Split [PAGE N]`, `Paid API`, `Local Quote Check`) belum disebut di `#s1` (masuk Saran No. 2).
- `resep6-3.webp`: `Page 6` dan `Verbatim Quote` cocok, sedangkan `Verified Match` dan `Question to Ask` belum disebut eksplisit di `#s2` (masuk Saran No. 3).
- `resep6-4.webp`: Cocok penuh (`Checklist` empat butir bercentang, `Page 6`, `Open each page` selaras dengan empat butir `#s3`).

### Catatan Kode / Perintah (K6)
- K6 tidak memiliki blok kode atau perintah CLI.

---

## 2. Artikel K7 (`usulan-k7`)

**Judul ID:** Peninjau Pull Request dan Pencegah Bocor Rahasia Otomatis di GitHub Actions (75 karakter)
**Judul EN:** Automated Pull Request Bug and Secret Leak Reviewer in GitHub Actions (69 karakter)
**Status Akhir:** Wajib diperbaiki (1 wajib diperbaiki, 3 saran)

### Tabel Temuan K7

| No | Bagian / Gambar | Klaim / Teks Ditemukan | Status | Dasar Verifikasi & Sumber (20 Des 2026) | Prioritas | Usulan Koreksi Kalimat (ID & EN) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `#s1` dan `#faq` Q1 (CLI `gitleaks`) | Perintah CLI sekarang `gitleaks git` dan `gitleaks dir`; `detect` dan `protect` deprecated sejak `v8.19.0`; rilis terbaru `v8.30.1` (21 Mar 2026). | Benar | Diverifikasi ke GitHub API `gitleaks/gitleaks` rilis `v8.19.0` (14 Sep 2024: `Deprecate detect and protect. Add git, dir, stdin (#1504)`), rilis terbaru `v8.30.1` (`2026-03-21T20:27:06Z`), dan README resmi `https://github.com/gitleaks/gitleaks` (dicek 20 Des 2026). | Tidak perlu ubah | Tidak perlu diubah. |
| 2 | `#s2` (versi aksi, `fetch-depth: 0`, `GITLEAKS_LICENSE`) | README `gitleaks-action` memakai `actions/checkout@v6` dan `gitleaks/gitleaks-action@v3` (`v3.0.0`, 30 Mei 2026, Node 24); checkout terbaru `v7.0.1` (20 Jul 2026); `fetch-depth: 0` wajib agar riwayat ikut dipindai; `GITLEAKS_LICENSE` wajib untuk akun organisasi dan tidak untuk akun pribadi. | Benar | Diverifikasi ke README & Releases `https://github.com/gitleaks/gitleaks-action` (`v3.0.0`, `2026-05-30`, Node 24) dan `https://github.com/actions/checkout` (`v7.0.1`, `2026-07-20`) (dicek 20 Des 2026). | Tidak perlu ubah | Tidak perlu diubah. |
| 3 | `#s2` (blok YAML `permissions: contents: read` + `GITHUB_TOKEN` tanpa mematikan komentar PR) | YAML menetapkan `on: [pull_request]` dan `permissions: contents: read` saja, sekaligus meneruskan `GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}` ke `gitleaks/gitleaks-action@v3` tanpa `GITLEAKS_ENABLE_COMMENTS: false`. Bullet hanya menulis: *"mulai dari contents: read, tambah hanya yang benar-benar dibutuhkan... bila aksi gagal karena izin, baca README-nya untuk izin tambahan."* | Salah / tidak lengkap secara operasional | Menurut README resmi `gitleaks/gitleaks-action` (`https://github.com/gitleaks/gitleaks-action`, dicek 20 Des 2026), `gitleaks-action` memakai `GITHUB_TOKEN` untuk memanggil API `pulls.createReviewComment` pada PR, dan `GITLEAKS_ENABLE_COMMENTS` bernilai bawaan **`true`**. Menurut dokumentasi resmi GitHub Actions Workflow syntax (`https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax`, dicek 20 Des 2026), menetapkan satu scope seperti `contents: read` otomatis mengubah semua scope lain menjadi `none` (termasuk `pull-requests: none`). Akibatnya, saat PR uji berisi kunci palsu gagal di langkah 1 `#s4`, aksi mencoba menulis komentar PR tanpa izin `pull-requests: write`. | Wajib diperbaiki | **ID (tambah di blok `env:` YAML):**<br>`GITLEAKS_ENABLE_COMMENTS: false`<br>**ID (ganti bullet `permissions:` di `#s2`):** `**permissions:** mulai dari contents: read agar token tetap hanya-baca. Karena gitleaks-action secara bawaan memakai GITHUB_TOKEN untuk menulis komentar PR (GITLEAKS_ENABLE_COMMENTS bawaannya true), setel GITLEAKS_ENABLE_COMMENTS: false jika ingin tetap read-only dan membaca temuan lewat log job, atau tambahkan pull-requests: write bila kamu menginginkan komentar otomatis di PR.`<br>**EN (add in YAML `env:`):**<br>`GITLEAKS_ENABLE_COMMENTS: false`<br>**EN (replace `permissions:` bullet in `#s2`):** `**permissions:** start with contents: read so the token stays read-only. Because gitleaks-action uses GITHUB_TOKEN to post PR review comments by default (GITLEAKS_ENABLE_COMMENTS defaults to true), set GITLEAKS_ENABLE_COMMENTS: false to keep it read-only and read findings in the job log, or add pull-requests: write if you want automatic PR comments.` |
| 4 | `#s3` dan `#faq` Q4 (`pull_request_target` dan `actions/checkout` v7) | Checkout v7.0.1 secara bawaan menolak checkout kode PR fork pada `pull_request_target` dan `workflow_run` kecuali `allow-unsafe-pr-checkout: true`. | Benar | Diverifikasi langsung pada README `https://github.com/actions/checkout` (bagian Checkout v7, dicek 20 Des 2026). | Tidak perlu ubah | Tidak perlu diubah. |
| 5 | `#s6` (sumber `permissions`) | Bagian sumber memuat 3 repo GitHub, belum memuat tautan dokumentasi resmi GitHub Actions untuk sintaks `permissions: contents: read`. | Meragukan (sumber sintaks YAML belum dikutip) | Sintaks `permissions: contents: read` bukan berasal dari README `gitleaks-action`, melainkan dari dokumentasi resmi GitHub Actions (`https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax`, HTTP 200, dicek 20 Des 2026). | Saran | **ID (tambah di `#s6`):** `- [GitHub Actions: Workflow syntax (permissions)](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)`<br>**EN (add in `#s6`):** `- [GitHub Actions: Workflow syntax (permissions)](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)` |
| 6 | Tanggal pengecekan di naskah | Naskah menyebut `18 Des 2026` / `Dec 18, 2026`. | Benar (tetapi perlu diperbarui saat revisi) | Seluruh versi (`v8.30.1`, `v3.0.0`, `v7.0.1`) masih sama pada 20 Des 2026. | Saran | Perbarui tanggal pengecekan menjadi `20 Des 2026` / `Dec 20, 2026` bersamaan dengan revisi `permissions`. |

### Audit Keselarasan Alt Gambar K7
- `heroAlt`: Sesuai (kode diff dua kolom, robot memeriksa kumbang/bug, kunci koral di kubah kaca).
- `resep7-2.webp`: Cocok penuh (`Static checks`, `Secret scan`, `AI review` sesuai urutan `#s1`).
- `resep7-3.webp`: Memuat papan `Read-only token`. Secara visual akan sinkron 100% secara teknis begitu `GITLEAKS_ENABLE_COMMENTS: false` ditambahkan di YAML `#s2` (Temuan No. 3).
- `resep7-4.webp`: Cocok penuh (`Test PR`, `Fake key blocked`, `Checks pass` sesuai langkah `#s4`).

### Catatan Kode / Perintah (K7)
- Struktur YAML mengikuti sintaks resmi GitHub Actions (`workflow-syntax`) dan README `gitleaks-action` + `actions/checkout`, namun blok `permissions: contents: read` adalah tambahan penulis yang perlu dipasangkan dengan `GITLEAKS_ENABLE_COMMENTS: false` (atau `pull-requests: write`) agar tidak menimbulkan galat izin saat pemindaian PR menemukan kebocoran. Workflow belum dijalankan langsung di GitHub Actions runner pada audit ini.

---

## 3. Artikel K8 (`usulan-k8`)

**Judul ID:** Triase Otomatis Ratusan Ulasan Pelanggan dan Draf Balasan dengan Batch API (74 karakter)
**Judul EN:** Automated Triage of Hundreds of Customer Reviews and Draft Replies with Batch API (81 karakter)
**Status Akhir:** Benar (0 wajib diperbaiki, 2 saran)

### Tabel Temuan K8

| No | Bagian / Gambar | Klaim / Teks Ditemukan | Status | Dasar Verifikasi & Sumber (20 Des 2026) | Prioritas | Usulan Koreksi Kalimat (ID & EN) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `#s1` dan `#faq` Q1 (OpenAI Batch API) | Diskon 50%, jendela 24 jam (hanya `24h`), batas 50.000 permintaan dan berkas 200 MB per batch. | Benar | Diverifikasi langsung pada `https://developers.openai.com/api/docs/guides/batch` (`batch.md`, dicek 20 Des 2026): 50% lower costs, `completion_window` saat ini hanya `"24h"`, hingga 50.000 requests dan ukuran berkas 200 MB. | Tidak perlu ubah | Tidak perlu diubah. |
| 2 | `#s1` dan `#faq` Q1 (Anthropic Batch API) | Diskon 50%, kedaluwarsa 24 jam, hasil tersedia 29 hari, batas 100.000 permintaan atau 256 MB. | Benar | Diverifikasi langsung pada `https://platform.claude.com/docs/en/build-with-claude/batch-processing` (dicek 20 Des 2026): 50% cost reduction, 100,000 requests atau 256 MB, batch expires after 24 hours, results available for 29 days. | Tidak perlu ubah | Tidak perlu diubah. |
| 3 | `#s3` dan `#faq` Q2 (Batch dan ZDR) | OpenAI `/v1/batches` tidak memenuhi syarat ZDR (retensi 30 hari, berkas tersimpan sampai dihapus); Anthropic Batch tertulis `"ZDR: Not eligible"`. | Benar | Diverifikasi langsung pada `https://developers.openai.com/api/docs/guides/your-data` (`/v1/batches`: ZDR No, abuse monitoring retention 30 days, Files: Until deleted) dan `https://platform.claude.com/docs/en/build-with-claude/batch-processing` (`ZDR: Not eligible`) (dicek 20 Des 2026). | Tidak perlu ubah | Tidak perlu diubah. |
| 4 | `#s6` (sumber ZDR OpenAI) | Sumber hanya mencantumkan `guides/batch` OpenAI dan `batch-processing` Anthropic; belum mencantumkan halaman `your-data` OpenAI tempat klaim ZDR `/v1/batches`, retensi 30 hari, dan berkas tersimpan sampai dihapus berada. | Meragukan (klaim benar, tetapi tautan sumber spesifik belum dicantumkan) | Halaman `https://developers.openai.com/api/docs/guides/your-data` aktif (HTTP 200, dicek 20 Des 2026) dan merupakan sumber primer klaim ZDR OpenAI. | Saran | **ID (tambah di `#s6`):** `- [OpenAI: Your data (ZDR dan retensi endpoint)](https://developers.openai.com/api/docs/guides/your-data)`<br>**EN (add in `#s6`):** `- [OpenAI: Your data (ZDR and endpoint retention)](https://developers.openai.com/api/docs/guides/your-data)` |
| 5 | Tanggal pengecekan di naskah | Naskah menyebut `18 Des 2026` / `Dec 18, 2026`. | Benar | Seluruh angka dan status ZDR masih sama per 20 Des 2026. | Saran | Perbarui ke `20 Des 2026` / `Dec 20, 2026` bila menyentuh berkas naskah untuk menambahkan tautan `your-data`. |

### Audit Keselarasan Alt Gambar K8
- `heroAlt`: Sesuai (robot memilah gelembung ulasan ke tiga nampan bertingkat).
- `resep8-2.webp`: Cocok penuh (`Batch`, `24h`, `50% off` selaras dengan `#s1`).
- `resep8-3.webp`: Cocok penuh (`Praise`, `Question`, `Complaint` selaras dengan pujian, pertanyaan, keluhan di `#s2`).
- `resep8-4.webp`: Cocok penuh (`Draft reply`, `Human review`, `Send` selaras dengan `#s2` dan `#s4`).

### Catatan Kode / Perintah (K8)
- K8 tidak memiliki blok kode atau perintah CLI.

---

## 4. Artikel K9 (`usulan-k9`)

**Judul ID:** Mesin Pencari Catatan Pribadi dan SOP Tim di Satu VPS dengan SQLite FTS5 (72 karakter)
**Judul EN:** Personal Notes and Team SOP Search Engine on One VPS with SQLite FTS5 (69 karakter)
**Status Akhir:** Wajib diperbaiki (1 wajib diperbaiki, 2 saran)

### Tabel Temuan K9

| No | Bagian / Gambar | Klaim / Teks Ditemukan | Status | Dasar Verifikasi & Sumber (20 Des 2026) | Prioritas | Usulan Koreksi Kalimat (ID & EN) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `#s1` (SQLite FTS5 + blok SQL) | FTS5 modul pencarian teks penuh di SQLite; contoh `CREATE VIRTUAL TABLE notes USING fts5(title, body);`, `INSERT`, dan `SELECT title FROM notes WHERE notes MATCH 'refund' ORDER BY rank;`. | Benar | Diverifikasi ke dokumentasi resmi `https://www.sqlite.org/fts5.html` (dicek 20 Des 2026) dan lolos uji jalan langsung via Node.js v24 (`node:sqlite` in-memory) yang mengembalikan `[{ title: 'SOP refund' }]`. | Tidak perlu ubah | Tidak perlu diubah. |
| 2 | `#s2` dan `#faq` Q2 (tabel tarif OpenAI & Google) | OpenAI per 1 juta token: `text-embedding-3-small` USD 0,02; `text-embedding-3-large` USD 0,13; `text-embedding-ada-002` USD 0,10. Google per 1 juta token: `gemini-embedding-2` (teks) USD 0,20 standar / USD 0,10 Batch; `gemini-embedding-001` USD 0,15 standar / USD 0,075 Batch. Free Tier Google dipakai untuk perbaikan produk. | Benar | Diverifikasi langsung pada `https://developers.openai.com/api/docs/pricing` (`pricing.md`, baris Standard Embedding) dan `https://ai.google.dev/gemini-api/docs/pricing` (dicek 20 Des 2026). Seluruh angka dan ketentuan Free Tier (`Used to improve our products: Yes`) serta Paid Tier (`No`) cocok 100%. | Tidak perlu ubah | Tidak perlu diubah. |
| 3 | `#s2` dan `#faq` Q3 (diskon Batch untuk OpenAI embeddings) | Naskah menulis: *"Halaman OpenAI tidak membedakan kolom Batch, jadi jangan berasumsi ada diskon."* Dan di `#faq` Q3: *"Jangan berasumsi. Halaman harga yang dicek tidak membedakan kolom Batch untuk model embedding OpenAI."* | Salah / kurang tepat secara faktual | Benar bahwa di halaman `https://developers.openai.com/api/docs/pricing` (dicek 20 Des 2026), tiga model embedding OpenAI hanya muncul di tab `Standard` dan tidak memiliki baris khusus di tab `Batch`. **Namun**, ketiga halaman model resmi OpenAI (`text-embedding-3-small`, `text-embedding-3-large`, `text-embedding-ada-002`) sama-sama mencantumkan `Batch \| v1/batches \| Supported`, dan panduan resmi OpenAI Batch API (`https://developers.openai.com/api/docs/guides/batch`, dicek 20 Des 2026) secara eksplisit memasukkan `/v1/embeddings` sebagai endpoint yang didukung dengan biaya 50% lebih murah. Kalimat "jangan berasumsi ada diskon" bisa menyesatkan pembaca seolah-olah embedding OpenAI tidak mendukung Batch API. | Wajib diperbaiki | **ID (`#s2`):** `Di halaman harga OpenAI, tabel embedding hanya menampilkan tarif standar tanpa baris khusus Batch, meski dokumentasi Batch API OpenAI mencantumkan endpoint /v1/embeddings dengan diskon 50%; cek kalkulator dan halaman Batch OpenAI sebelum menganggarkan.`<br>**EN (`#s2`):** `On the OpenAI pricing page, the embedding table lists only the standard rate without a separate Batch row, even though the OpenAI Batch API guide lists /v1/embeddings with a 50% discount; check the Batch guide and billing page before budgeting.`<br>**ID (`#faq` Q3):** `Panduan Batch API OpenAI mencantumkan /v1/embeddings sebagai endpoint yang didukung dengan biaya 50% lebih murah, tetapi tabel harga OpenAI hanya menuliskan tarif standar untuk baris embedding. Cek halaman Batch dan harga terbaru sebelum menganggarkan. Untuk Google, tarif Batch tercantum terpisah di halaman harga.`<br>**EN (`#faq` Q3):** `The OpenAI Batch API guide lists /v1/embeddings as a supported endpoint at 50% lower cost, though the OpenAI pricing table only displays the standard rate for embedding rows. Check the latest Batch and pricing pages before budgeting. For Google, Batch prices are listed separately on the pricing page.` |
| 4 | `#s5` (kelengkapan tautan sumber OpenAI) | `#s5` hanya menautkan halaman `text-embedding-3-small`, padahal tabel `#s2` juga mencantumkan harga `text-embedding-3-large` dan `text-embedding-ada-002`, serta membahas dukungan Batch API. | Meragukan (sumber kurang lengkap untuk 2 model lain dan Batch) | Halaman `https://developers.openai.com/api/docs/pricing` memuat ketiga model embedding sekaligus dalam satu tabel, dan `https://developers.openai.com/api/docs/guides/batch` memuat dukungan `/v1/embeddings` (keduanya HTTP 200, dicek 20 Des 2026). | Saran | **ID (tambah di `#s5`):** `- [OpenAI: API pricing](https://developers.openai.com/api/docs/pricing)` dan `- [OpenAI: Batch guide](https://developers.openai.com/api/docs/guides/batch)`<br>**EN (add in `#s5`):** `- [OpenAI: API pricing](https://developers.openai.com/api/docs/pricing)` and `- [OpenAI: Batch guide](https://developers.openai.com/api/docs/guides/batch)` |
| 5 | Tanggal pengecekan di naskah | Naskah menyebut `18 Des 2026` / `Dec 18, 2026`. | Benar | Semua angka tarif sama per 20 Des 2026. | Saran | Perbarui ke `20 Des 2026` / `Dec 20, 2026` bersamaan dengan revisi catatan Batch OpenAI. |

### Audit Keselarasan Alt Gambar K9
- `heroAlt`: Sesuai (rak map dan buku catatan, kaca pembesar, robot memegang pembatas buku).
- `resep9-2.webp`: Cocok penuh (`Keyword`, `FTS5`, `Top match` selaras dengan `#s1`).
- `resep9-3.webp`: Cocok penuh (`Text`, `Embedding`, `Question`, `Nearest` selaras dengan `#s2`).
- `resep9-4.webp`: Cocok penuh (`Keyword only` vs `With embedding` selaras dengan `#s3`).

### Catatan Kode / Perintah (K9)
- Blok SQL FTS5 pada `#s1` bersumber dari sintaks resmi `https://www.sqlite.org/fts5.html` dan telah lulus uji jalan langsung pada mesin SQLite (Node.js v24 `node:sqlite`).

---

## 5. Artikel K10 (`usulan-k10`)

**Judul ID:** Server MCP Read-Only untuk Tanya Laporan Penjualan di SQLite Lokal dengan Aman (76 karakter)
**Judul EN:** Read-Only MCP Server to Query Local SQLite Sales Reports Safely (63 karakter)
**Status Akhir:** Wajib diperbaiki (1 wajib diperbaiki, 2 saran)

### Tabel Temuan K10

| No | Bagian / Gambar | Klaim / Teks Ditemukan | Status | Dasar Verifikasi & Sumber (20 Des 2026) | Prioritas | Usulan Koreksi Kalimat (ID & EN) |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `#s1` dan `#faq` Q1 (`typescript-sdk`) | Cabang `main` adalah v2 stabil, paket `@modelcontextprotocol/server` dan `@modelcontextprotocol/client`, spesifikasi MCP `2026-07-28`, v2 dirilis `27 Jul 2026`, rilis terbaru `v2.6.0` (17 Des 2026), v1.x (`@modelcontextprotocol/sdk`) menerima perbaikan keamanan minimal 6 bulan sejak v2. | Benar | Diverifikasi langsung pada README & GitHub Releases `https://github.com/modelcontextprotocol/typescript-sdk` (`v2.6.0` terbit `2026-12-17T19:00:23Z`, dicek 20 Des 2026). | Tidak perlu ubah | Tidak perlu diubah. |
| 2 | `#s1` (versi `python-sdk`) | *"Untuk Python, SDK v2.3.0 (2 Okt 2026) memakai kelas MCPServer (from mcp.server import MCPServer), dipasang dengan uv add \"mcp[cli]\"."* | Salah (versi rilis kedaluwarsa per 20 Des 2026) | Menurut GitHub Releases resmi `https://github.com/modelcontextprotocol/python-sdk/releases/tag/v2.4.0` (via GitHub API `/releases/latest`, dicek 20 Des 2026), rilis terbaru sudah **`v2.4.0`** (`v2.4.0 - New OAuth client, Skills, extensions API, and middleware`), terbit **18 Des 2026** (`2026-12-18T23:33:21Z`). Kelas `MCPServer` (`from mcp.server import MCPServer`) dan perintah `uv add "mcp[cli]"` tetap sama di README resmi (syarat Python 3.11+). | Wajib diperbaiki | **ID (`#s1`):** `Untuk Python, rilis terbaru SDK yang dicek adalah v2.4.0 (18 Des 2026) yang memakai kelas MCPServer (from mcp.server import MCPServer) dan dipasang dengan uv add "mcp[cli]".`<br>**EN (`#s1`):** `For Python, the latest SDK release checked is v2.4.0 (Dec 18, 2026), which uses the MCPServer class (from mcp.server import MCPServer) and is installed with uv add "mcp[cli]".` |
| 3 | `#s2` dan `#faq` Q3/Q4 (SQLite read-only URI & parameter terikat) | `sqlite3.connect("file:sales.db?mode=ro", uri=True)` dan parameter `?` (`(month,)`). | Benar | Diverifikasi langsung pada `https://www.sqlite.org/uri.html` (`mode=ro`) dan dokumentasi resmi Python 3 `https://docs.python.org/3/library/sqlite3.html` (`uri=True` dan qmark placeholder `?`, dicek 20 Des 2026). | Tidak perlu ubah | Tidak perlu diubah. |
| 4 | `#s5` (sumber modul Python `sqlite3`) | `#s5` mencantumkan `sqlite.org/uri.html` tetapi belum mencantumkan dokumentasi resmi modul Python `sqlite3` yang dipakai di potongan kode `#s2`. | Meragukan (sumber fungsi `sqlite3.connect(..., uri=True)` belum ditautkan) | Dokumentasi resmi Python `https://docs.python.org/3/library/sqlite3.html` aktif (HTTP 200, dicek 20 Des 2026). | Saran | **ID (tambah di `#s5`):** `- [Python: dokumentasi modul sqlite3](https://docs.python.org/3/library/sqlite3.html)`<br>**EN (add in `#s5`):** `- [Python: sqlite3 module documentation](https://docs.python.org/3/library/sqlite3.html)` |
| 5 | Tanggal pengecekan di naskah | Naskah menyebut `18 Des 2026` / `Dec 18, 2026`. | Benar (tetapi perlu diperbarui bersama pembaruan `v2.4.0`) | Rilis `v2.4.0` terbit akhir 18 Des 2026 UTC; memperbarui tanggal cek ke 20 Des 2026 membuat seluruh tanggal versi konsisten. | Saran | Perbarui seluruh penyebutan `18 Des 2026` / `Dec 18, 2026` di K10 menjadi `20 Des 2026` / `Dec 20, 2026`. |

### Audit Keselarasan Alt Gambar K10
- `heroAlt`: Sesuai (server mini bergembok emas, pipa searah ke grafik penjualan, ikon mata untuk baca-saja).
- `resep10-2.webp`: Cocok penuh (`Client`, `Server`, panah satu arah ke Server selaras dengan `#s1`).
- `resep10-3.webp`: Cocok penuh (`Read-only`, `Fixed tools`, `No free SQL` selaras dengan `#s2`).
- `resep10-4.webp`: Cocok penuh (`Write` ditolak `Blocked`, `Read` lolos `OK` selaras dengan `#s3`).

### Catatan Kode / Perintah (K10)
- Potongan kode Python `sqlite3` pada `#s2` sudah sesuai sintaks resmi `sqlite.org/uri.html` dan `docs.python.org/3/library/sqlite3.html`, tetapi tidak dijalankan langsung karena biner `python3` tidak tersedia di lingkungan pemeriksaan ini.

---

## Ringkasan Pengecekan Tautan Eksternal (20 Des 2026)

Seluruh 11 tautan sumber resmi yang tercantum di K7 sampai K10 aktif (HTTP 200) pada 20 Des 2026:

1. K7: `https://github.com/gitleaks/gitleaks-action` (HTTP 200)
2. K7: `https://github.com/actions/checkout` (HTTP 200)
3. K7: `https://github.com/gitleaks/gitleaks` (HTTP 200)
4. K8: `https://developers.openai.com/api/docs/guides/batch` (HTTP 200)
5. K8: `https://platform.claude.com/docs/en/build-with-claude/batch-processing` (HTTP 200)
6. K9: `https://developers.openai.com/api/docs/models/text-embedding-3-small` (HTTP 200)
7. K9: `https://ai.google.dev/gemini-api/docs/pricing` (HTTP 200)
8. K9: `https://www.sqlite.org/fts5.html` (HTTP 200)
9. K10: `https://github.com/modelcontextprotocol/typescript-sdk` (HTTP 200)
10. K10: `https://github.com/modelcontextprotocol/python-sdk` (HTTP 200)
11. K10: `https://www.sqlite.org/uri.html` (HTTP 200)

Tautan sumber resmi tambahan yang diverifikasi aktif (HTTP 200) dan disarankan untuk ditambahkan:
- K7: `https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax`
- K8: `https://developers.openai.com/api/docs/guides/your-data`
- K9: `https://developers.openai.com/api/docs/pricing` dan `https://developers.openai.com/api/docs/guides/batch`
- K10: `https://docs.python.org/3/library/sqlite3.html`

---

## Batasan Verifikasi

- **Uji jalan kode:** Kueri SQLite FTS5 pada K9 diuji jalan langsung memakai Node.js v24 (`node:sqlite` in-memory) dan berhasil. Workflow GitHub Actions pada K7 dan potongan kode Python `sqlite3` pada K10 diverifikasi terhadap dokumentasi resmi (bukan eksekusi langsung di GitHub runner maupun interpreter `python3` karena tidak tersedia di kontainer audit).
- **Verifikasi visual gambar:** Arsip `naskah-K6-K10-final.tgz` hanya memuat berkas teks naskah (`id.md`, `en.md`, `meta.json`) dan tidak memuat berkas gambar `.webp`. Audit keselarasan dilakukan antara teks `alt` dan `heroAlt` yang sudah disesuaikan dengan isi naskah masing-masing artikel.
- **Perubahan cepat dokumen vendor:** Angka tarif OpenAI/Google, kebijakan Batch/ZDR, serta versi rilis `gitleaks`, `gitleaks-action`, `actions/checkout`, dan SDK MCP dapat berubah sewaktu-waktu setelah 20 Des 2026.

Dikerjakan oleh: Wayang Riset
