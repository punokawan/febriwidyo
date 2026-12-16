---
title: Pilih Penyimpanan Data: SQLite, Postgres, dan Memori Agent
lead: Panduan memilih penyimpanan data di VPS: kapan SQLite WAL cukup, kapan pindah ke PostgreSQL 19.0 dan pgvector, pemisahan object storage, serta strategi backup.
heroAlt: Map berkas, silinder basis data, rak berisi kubus, dan gulungan memori agen berjajar di atas satu alas.
ctaTitle: Rancangannya sudah rapi?
ctaText: Cocokkan hasilmu dengan checklist akhir sebelum lanjut ke SD4.
ctaBtn: Buka checklist
ctaHref: #s6
nextTitle: Lanjut ke SD4
nextText: Setelah checklist lengkap, lanjut ke SD4: Caching dan Rate Limiting untuk Aplikasi AI.
nextBtn: Cek daftar periksa
nextHref: #s6
---

:::quick
## Ringkasan cepat
1. Jangan memasang banyak database sekaligus di awal: cocokkan jenis penyimpanan dengan pola baca, tulis, dan ukuran berkas.
2. Untuk satu VPS dengan pembaca dominan dan penulis ringan, SQLite mode WAL (`PRAGMA journal_mode=WAL;`) cukup sederhana dan cepat selama seluruh proses berada di host yang sama.
3. Pindah ke PostgreSQL (versi terkini 19.0 per 9 Des 2026) ketika banyak worker/server perlu menulis bersamaan atau ketika kamu butuh `JSONB` terindeks dan isolasi data lebih kuat.
4. Pisahkan tabel state percakapan agent dari tabel data bisnis, tambahkan `pgvector` hanya bila butuh pencarian makna dokumen, dan taruh file PDF/gambar di object storage.
5. Sebelum Restic (A5) berjalan, buat snapshot konsisten lewat `VACUUM INTO` (SQLite) atau `pg_dump -Fc` (PostgreSQL), bukan menyalin berkas database aktif mentah.
:::

Serial A menyiapkan mesin. Serial B membahas perilaku aplikasi saat beban, data, dan panggilan AI bertambah. Mulai dari rancangan lokal, lalu pilih perubahan yang dibutuhkan proyekmu.

## 0. Cocokkan empat jenis data dengan penyimpanannya {#s1}

### 0.1 Pakai matriks keputusan cepat sebelum memilih database

Menentukan penyimpanan dari pola akses nyata mencegah arsitektur berlebihan sekaligus mencegah jebakan seperti menjalankan SQLite di atas network filesystem.

Data bisnis dan kunci idempotency masuk tabel relasional. Riwayat percakapan adalah state berurutan; pencarian dokumen berdasarkan makna merupakan kebutuhan berbeda. Berkas unggahan besar dapat disimpan di object storage privat.

:::command title="Laptop lokal, akun pemilik proyek, berkas rancangan, bukan perintah shell"
```
# Storage decision matrix (verify against your actual read/write profile)
1. SQLite (WAL mode)
   - Best for: 1 VPS, local disk only, low-to-medium traffic, single writer queue
   - Watch out: Only 1 active writer at a time; never run WAL over network storage

2. PostgreSQL 19.0
   - Best for: Many concurrent writers, multiple workers/nodes, indexed JSONB, strict schemas
   - Watch out: Needs service management, tuning, and regular logical/physical backups

3. PostgreSQL + pgvector
   - Best for: Semantic search over document chunks alongside relational filters & ACID JOINs
   - Watch out: HNSW indexes consume extra RAM; only add when keyword/SQL filters are not enough

4. Object Storage (Amazon S3 or S3-compatible bucket)
   - Best for: PDFs, images, audio, exports, and large agent artifacts
   - Watch out: Store only object keys and metadata in SQL; keep buckets private by default
```
:::

:::success
Setiap jenis data di proyekmu (data bisnis, kunci idempotency SD2, riwayat percakapan agent, dokumen pengetahuan, dan file unggahan) sudah memiliki tepat satu rumah penyimpanan yang jelas alasannya.
:::

![Ilustrasi empat jenis penyimpanan data berdampingan: kotak lokal ringkas, lemari relasional bertingkat, kisi titik vektor di sampingnya, dan peti arsip besar untuk berkas objek.](2026-12-09-sd3-isi-1-empat-wadah-penyimpanan-v2.webp)

## 1. Mulai ringan dengan SQLite mode WAL di satu VPS {#s2}

### 1.1 Aktifkan WAL, atur `busy_timeout`, dan simpan kunci idempotency SD2

Rujukan: [SQLite WAL](https://www.sqlite.org/wal.html), dicek 9 Desember 2026.

Merujuk dokumentasi SQLite, mengaktifkan `WAL` dan `busy_timeout` membuat pembaca tetap lancar saat ada penulisan dan mencegah error `database is locked` seketika pada satu VPS lokal.

Buka database latihan lokal melalui sqlite3 sebagai pemiliknya. WAL tetap hanya mengizinkan 1 penulis aktif; busy_timeout = 5000 tidak menghapus kemungkinan error lock. Semua koneksi harus berada di host dan filesystem lokal yang sama. Tabel kunci saja belum mengimplementasikan idempotency atomik.

:::command title="Laptop lokal atau VPS, role pemilik database, database latihan sqlite3"
```
-- Run once to switch database file to Write-Ahead Logging mode (SQLite WAL Docs)
PRAGMA journal_mode = WAL;

-- Run per connection: wait up to 5000 ms on write locks and enforce foreign keys
PRAGMA busy_timeout = 5000;
PRAGMA foreign_keys = ON;

-- Persist SD2 idempotency keys cleanly on a single VPS
CREATE TABLE IF NOT EXISTS idempotency_keys (
  idem_key TEXT PRIMARY KEY,
  payload_hash TEXT NOT NULL,
  status_code INTEGER NOT NULL,
  response_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_idempotency_expires_at
  ON idempotency_keys (expires_at);
```
:::

:::success
`PRAGMA journal_mode = WAL;` mengembalikan string `wal`, berkas `-wal` dan `-shm` muncul di folder yang sama saat koneksi aktif, dan tabel `idempotency_keys` siap menggantikan penyimpanan sementara dari SD2.
:::

## 2. Rancang skema PostgreSQL 19.0 saat butuh banyak penulis dan memori terpisah {#s3}

### 2.1 Pisahkan tabel state agent (`agent_sessions` dan `agent_messages`) dari data bisnis

Rujukan: [PostgreSQL](https://www.postgresql.org/docs/current/datatype-json.html), dicek 9 Desember 2026.

Merujuk PostgreSQL 19.0 Documentation (dirilis 19 Nov 2026, dicek 9 Des 2026), memisahkan state percakapan agent memakai `TIMESTAMPTZ` dan `JSONB` terindeks menjaga tabel bisnis utama tetap bersih, memudahkan batas retensi (TTL), dan mendukung banyak worker menulis bersamaan.

Gunakan layanan PostgreSQL yang sudah terpasang dan role database dengan izin membuat tabel latihan. Skema ini tidak memasang PostgreSQL atau menjadwalkan retensi. Tetapkan retensi dan perbarui updated_at lewat aplikasi. Tambahkan GIN hanya bila kueri metadata memerlukannya.

:::command title="Laptop lokal atau VPS, role pemilik database, database latihan psql"
```
-- Separate AI agent conversation state from core business tables (PostgreSQL 19.0)
CREATE TABLE IF NOT EXISTS agent_sessions (
  session_id TEXT PRIMARY KEY,
  user_ref TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  summary TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS agent_messages (
  message_id BIGSERIAL PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES agent_sessions (session_id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('system', 'user', 'assistant', 'tool')),
  content TEXT NOT NULL,
  tool_meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- B-tree index for fast ordered conversation history per session
CREATE INDEX IF NOT EXISTS idx_agent_messages_session_created
  ON agent_messages (session_id, created_at);

-- GIN index only if you query inside JSONB metadata keys frequently
CREATE INDEX IF NOT EXISTS idx_agent_sessions_metadata_gin
  ON agent_sessions USING GIN (metadata);
```
:::

:::success
Kedua tabel dan indeks sesi/waktu tersedia; penghapusan sesi membersihkan pesan terkait melalui ON DELETE CASCADE.
:::

![Ilustrasi pemisahan data: laci data bisnis dan laci riwayat percakapan agent terpisah rapi di kiri, dengan kartu referensi tipis yang menunjuk ke berkas besar di peti object storage di kanan.](2026-12-09-sd3-isi-2-pemisahan-state-agent-dan-objek-v2.webp)

## 3. Tambahkan `pgvector` untuk pencarian makna dan Object Storage untuk file besar {#s4}

### 3.1 Pasang ekstensi `pgvector` dan indeks HNSW bila butuh pencarian semantik

Rujukan: [pgvector](https://github.com/pgvector/pgvector), dicek 9 Desember 2026.

Merujuk repositori resmi `pgvector` (`v1.0.0`, dicek 9 Des 2026), menyimpan embedding di PostgreSQL memungkinkan filter relasional (mis. `source_ref` atau kategori) digabung dengan pencarian kemiripan kosinus (`<=>`) dalam satu database ber-ACID.

Pasang pgvector untuk lingkungan PostgreSQL-mu sebelum CREATE EXTENSION memakai role berwenang. Dimensi 1536 adalah placeholder. HNSW memerlukan RAM tambahan; tambahkan bila kebutuhan pencarian membenarkannya. Literal vektor dalam komentar adalah sketsa, bukan kueri siap jalan.

:::command title="Laptop lokal atau VPS, role pemilik database, database latihan psql"
```
-- Enable pgvector extension once per database (pgvector official repo)
CREATE EXTENSION IF NOT EXISTS vector;

-- Example table for semantic chunks (1536 is a placeholder; match your embedding model)
CREATE TABLE IF NOT EXISTS knowledge_chunks (
  chunk_id BIGSERIAL PRIMARY KEY,
  doc_ref TEXT NOT NULL,
  chunk_text TEXT NOT NULL,
  embedding vector(1536) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- HNSW index for cosine distance (<=>); can be created even before loading rows
CREATE INDEX IF NOT EXISTS idx_knowledge_chunks_embedding_hnsw
  ON knowledge_chunks USING hnsw (embedding vector_cosine_ops);

-- Example top-5 cosine similarity query (replace vector literal with real embedding)
-- SELECT chunk_id, doc_ref, 1 - (embedding <=> '[0.01, ...]'::vector) AS similarity
-- FROM knowledge_chunks
-- ORDER BY embedding <=> '[0.01, ...]'::vector
-- LIMIT 5;
```
:::

:::success
Ekstensi `vector` aktif, tabel `knowledge_chunks` memakai dimensi yang sesuai dengan model embedding pilihanmu (ganti placeholder `1536`), dan indeks `hnsw` siap melayani kueri `<=>`.
:::

### 3.2 Simpan referensi kunci Object Storage di SQL, bukan file biner mentah

Rujukan: [Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html), dicek 9 Desember 2026.

Merujuk dokumentasi Amazon S3 (dicek 9 Des 2026), menaruh berkas asli di bucket privat dan hanya menyimpan kunci objek, tipe MIME, serta checksum di SQL menjaga database tetap ramping dan cepat di-backup.

Buat bucket privat dan aktifkan versioning secara terpisah bila diperlukan untuk pemulihan; SQL ini tidak melakukan keduanya. Periksa izin akses objek di aplikasi dan jangan masukkan secret ke kunci objek.

:::command title="Laptop lokal atau VPS, role pemilik database, database latihan psql"
```
-- Store lightweight object references in SQL while binary files live in private object storage
CREATE TABLE IF NOT EXISTS uploaded_objects (
  object_id TEXT PRIMARY KEY,
  bucket_name TEXT NOT NULL,
  object_key TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL CHECK (size_bytes >= 0),
  sha256_hex TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Example placeholder row (never store public secrets inside bucket object keys)
-- bucket_name: 'example-bucket'
-- object_key:  'uploads/2026/12/doc-0001.pdf'
```
:::

:::success
SQL menyimpan kunci objek dan metadata, sedangkan berkas disimpan secara privat di object storage.
:::

## 4. Sambungkan ke strategi backup A5 dengan snapshot konsisten {#s5}

### 4.1 Buat dump konsisten sebelum Restic (A5) menyalin ke luar server

Rujukan: [PostgreSQL pg_dump](https://www.postgresql.org/docs/current/app-pgdump.html), dicek 9 Desember 2026.

Merujuk SQLite Backup Docs dan PostgreSQL 19.0 `pg_dump` Docs, menyalin berkas database aktif mentah berisiko menghasilkan cadangan korup; membuat snapshot konsisten dulu ke folder dump memastikan backup Restic dari A5 selalu bisa dipulihkan utuh.

Pilih perintah sesuai database. Siapkan direktori terlindungi yang bisa ditulis pemilik database, periksa ruang disk, dan gunakan nama tujuan baru untuk setiap snapshot SQLite karena VACUUM INTO memerlukan berkas baru atau kosong. pg_dump mencakup satu database, bukan role cluster atau isi object storage; cadangkan keduanya terpisah. Jalankan Restic setelah snapshot sukses, lalu periksa restore seperti A5.

:::command title="Laptop lokal atau VPS, akun pemilik aplikasi, terminal"
```
# 1. SQLite safe online snapshot before Restic backup (SQLite Backup Docs)
sqlite3 /var/lib/app/app.db "VACUUM INTO '/var/backups/app-sqlite-snapshot.db';"

# 2. PostgreSQL 19.0 consistent custom-format dump without blocking readers/writers
# Replace app_db with your database name; restore later using pg_restore
pg_dump -Fc -f /var/backups/app-pg-snapshot.dump app_db

# Ensure /var/backups is included in A5 Restic backup paths (/etc/backup/paths.txt)
# and test restore periodically as covered in A5.
```
:::

:::success
Snapshot baru masuk daftar backup A5 dan restore dapat diperiksa secara terpisah.
:::

![Perbandingan dua cara backup database: jalur amber di kiri menunjukkan salinan mentah yang terpotong saat database aktif, sedangkan jalur hijau di kanan menunjukkan snapshot utuh tersegel masuk ke brankas backup.](2026-12-09-sd3-isi-3-snapshot-konsisten-vs-salinan-mentah-v2.webp)

## Checklist akhir {#s6}

:::checklist
- 0. Cocokkan empat jenis data dengan penyimpanannya
- 1. Mulai ringan dengan SQLite mode WAL di satu VPS
- 2. Rancang skema PostgreSQL 19.0 saat butuh banyak penulis dan memori terpisah
- 3. Tambahkan `pgvector` untuk pencarian makna dan Object Storage untuk file besar
- 4. Sambungkan ke strategi backup A5 dengan snapshot konsisten
- Seluruh checklist ditinjau
:::

## Terapkan lewat agent-mu {#agent}

:::warn
Pilih satu prompt lengkap. Mulai dari rancangan lokal dan jangan masukkan kredensial ke chat.
:::

:::tabs
:::tab key="ready" label="Siap pakai"

Tanpa mengisi apa pun: salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Blok memakai contoh berlabel simulasi yang bisa kamu ubah. Setelah menempel, berikan teks artikelnya ke agent. Baca setiap usulan sebelum menyetujuinya. Ingin memakai datamu sendiri? Pilih “Isi sendiri”.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya memilih penyimpanan data dan menyusun skema
awal mengikuti artikel: "Pilih Penyimpanan Data: SQLite, Postgres,
dan Memori Agent". Kita bekerja pada rancangan dan skrip SQL lokal
dulu, bukan langsung mengubah database produksi.

KONTEKS SAYA (siap pakai; sesuaikan dengan proyekmu)
- Jumlah server aplikasi: 1 VPS lokal
- Pola tulis data: ringan (bisa mengantre)
- Perkiraan ukuran data 1 tahun: < 10 GB
- Butuh pencarian semantik: belum sekarang
- Dimensi embedding: belum dipakai
- Menyimpan file biner besar: ya (PDF dan gambar)
- Backup A5 Restic aktif: ya
- Pengalaman saya: pemula
- MODE: Pandu

ATURAN TETAP (berlaku di semua mode)
- Jangan menjalankan perintah DROP TABLE, migrasi, atau perintah
  tulis di database produksi. Tunjukkan setiap berkas SQL atau
  perintah snapshot dan tunggu konfirmasi saya sebelum menulis.
- Jangan meminta atau mencetak password database, connection string
  nyata, atau kunci akses S3. Pakai placeholder seperti app_db dan
  example-bucket.
- Jangan menyarankan SQLite mode WAL di atas network filesystem.
- Jangan menyarankan vector database terpisah bila pencarian
  semantik belum dibutuhkan atau cukup ditangani PostgreSQL +
  pgvector.
- Wajib menyertakan cara backup konsisten (VACUUM INTO untuk SQLite
  atau pg_dump -Fc untuk PostgreSQL) dan larangan menyalin file
  database aktif mentah.
- Kerjakan satu tahap per giliran dan tunggu "lanjut".

MODE (bila kosong, pakai Pandu)
- Ketat: ikuti urutan artikel dan contoh SQL apa adanya.
- Pandu: pilih antara SQLite WAL atau PostgreSQL 19.0 sesuai
  konteks saya dan jelaskan alasannya.
- Cepat: gabungkan tahap 0 dan 1 dalam satu giliran, lalu lanjut
  satu tahap per giliran.

Tahap (sesuai urutan artikel):
0. Petakan seluruh jenis data saya ke matriks 4 penyimpanan dan
   rekomendasikan pilihan paling sederhana yang tepat.
1. Jika SQLite WAL cocok, siapkan PRAGMA (WAL, busy_timeout,
   foreign_keys) dan skema tabel awal termasuk idempotency_keys.
2. Jika butuh PostgreSQL 19.0 (atau sebagai rencana migrasi),
   susun skema terpisah untuk agent_sessions, agent_messages, dan
   indeks B-tree/GIN.
3. Evaluasi kebutuhan pgvector (dimensi sesuai model saya bila ya)
   dan rancang tabel metadata referensi untuk Object Storage.
4. Susun perintah snapshot konsisten (VACUUM INTO / pg_dump -Fc)
   dan checklist integrasi dengan backup Restic A5.

Akhiri dengan status tiap tahap (selesai, dilewati sesuai pilihan
DB, atau cek manual) dan daftar pemicu kapan saya perlu migrasi DB.
```
:::
:::
:::tab key="fill" label="Isi sendiri"

Ganti setiap `[ISI: ...]` dengan nilaimu sendiri, lalu salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Isian yang kamu kosongkan atau jawab “tidak tahu” akan ditanyakan agent. Setelah menempel, berikan teks artikelnya ke agent. Baca setiap usulan sebelum menyetujuinya.

| Isian | Contoh | Boleh kosong? |
|---|---|---|
| Jumlah server aplikasi | 1 VPS lokal | Tidak |
| Pola tulis data | ringan (bisa mengantre) | Tidak |
| Perkiraan ukuran data 1 tahun | < 10 GB | Tidak |
| Butuh pencarian semantik | belum sekarang | Tidak |
| Dimensi embedding | belum dipakai | Tidak |
| Menyimpan file biner besar | ya (PDF dan gambar) | Tidak |
| Backup A5 Restic aktif | ya | Tidak |
| Pengalaman saya | pemula | Tidak |
| MODE | Pandu | Tidak |

Jangan isi password, token, atau key di isian mana pun.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya memilih penyimpanan data dan menyusun skema
awal mengikuti artikel: "Pilih Penyimpanan Data: SQLite, Postgres,
dan Memori Agent". Kita bekerja pada rancangan dan skrip SQL lokal
dulu, bukan langsung mengubah database produksi.

KONTEKS SAYA (ganti setiap [ISI: ...] sesuai proyekmu; jangan isi
password DB, connection string nyata, atau kunci akses bucket)
- Jumlah server aplikasi: [ISI: 1 VPS / multi-server]
- Pola tulis data: [ISI: ringan / sedang / banyak penulis serentak]
- Perkiraan ukuran data 1 tahun: [ISI: perkiraan ukuran DB, mis. 5 GB]
- Butuh pencarian semantik: [ISI: ya / belum sekarang]
- Dimensi embedding: [ISI: angka dimensi model, mis. 1536, atau tidak]
- Menyimpan file biner besar: [ISI: ya (sebut jenis) / tidak]
- Backup A5 Restic aktif: [ISI: ya / belum / tidak tahu]
- Pengalaman saya: [ISI: pemula / menengah / mahir]
- MODE: [ISI: Ketat / Pandu / Cepat]

ATURAN TETAP (berlaku di semua mode)
- Jangan menjalankan perintah DROP TABLE, migrasi, atau perintah
  tulis di database produksi. Tunjukkan setiap berkas SQL atau
  perintah snapshot dan tunggu konfirmasi saya sebelum menulis.
- Jangan meminta atau mencetak password database, connection string
  nyata, atau kunci akses S3. Pakai placeholder seperti app_db dan
  example-bucket.
- Jangan menyarankan SQLite mode WAL di atas network filesystem.
- Jangan menyarankan vector database terpisah bila pencarian
  semantik belum dibutuhkan atau cukup ditangani PostgreSQL +
  pgvector.
- Wajib menyertakan cara backup konsisten (VACUUM INTO untuk SQLite
  atau pg_dump -Fc untuk PostgreSQL) dan larangan menyalin file
  database aktif mentah.
- Kerjakan satu tahap per giliran dan tunggu "lanjut".

MODE (bila kosong, pakai Pandu)
- Ketat: ikuti urutan artikel dan contoh SQL apa adanya.
- Pandu: pilih antara SQLite WAL atau PostgreSQL 19.0 sesuai
  konteks saya dan jelaskan alasannya.
- Cepat: gabungkan tahap 0 dan 1 dalam satu giliran, lalu lanjut
  satu tahap per giliran.

Tahap (sesuai urutan artikel):
0. Petakan seluruh jenis data saya ke matriks 4 penyimpanan dan
   rekomendasikan pilihan paling sederhana yang tepat.
1. Jika SQLite WAL cocok, siapkan PRAGMA (WAL, busy_timeout,
   foreign_keys) dan skema tabel awal termasuk idempotency_keys.
2. Jika butuh PostgreSQL 19.0 (atau sebagai rencana migrasi),
   susun skema terpisah untuk agent_sessions, agent_messages, dan
   indeks B-tree/GIN.
3. Evaluasi kebutuhan pgvector (dimensi sesuai model saya bila ya)
   dan rancang tabel metadata referensi untuk Object Storage.
4. Susun perintah snapshot konsisten (VACUUM INTO / pg_dump -Fc)
   dan checklist integrasi dengan backup Restic A5.

Akhiri dengan status tiap tahap (selesai, dilewati sesuai pilihan
DB, atau cek manual) dan daftar pemicu kapan saya perlu migrasi DB.
```
:::
:::
:::

:::success
agent memulai tahap rancangan pertama dan mematuhi aturan dalam prompt.
:::

## Sumber dan tanggal tinjauan {#s8}

Sumber resmi yang dirujuk, dicek 9 Desember 2026.

- SQLite Docs: [dokumentasi](https://www.sqlite.org/whentouse.html).
- SQLite Docs: [dokumentasi](https://www.sqlite.org/wal.html), [dokumentasi](https://www.sqlite.org/pragma.html).
- SQLite Docs: [dokumentasi](https://www.sqlite.org/backup.html), [dokumentasi VACUUM](https://www.sqlite.org/lang_vacuum.html).
- PostgreSQL Global Development Group: [dokumentasi](https://www.postgresql.org/docs/current/index.html), [dokumentasi](https://www.postgresql.org/docs/current/datatype-json.html), [dokumentasi](https://www.postgresql.org/docs/current/indexes-types.html), [dokumentasi](https://www.postgresql.org/docs/current/app-pgdump.html).
- pgvector Official Repository: [dokumentasi](https://github.com/pgvector/pgvector).
- AWS Documentation: [dokumentasi](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html).
- RFC Editor: [RFC](https://www.rfc-editor.org/rfc/rfc2606), [RFC](https://www.rfc-editor.org/rfc/rfc5737).

## Tanya jawab {#s9}

:::faq
? Kapan SQLite dengan mode WAL masih cukup untuk aplikasi produksi di satu VPS?
Dokumentasi resmi SQLite menyebut situs dengan trafik rendah hingga menengah, sekitar di bawah 100000 hit per hari sebagai angka konservatif, berjalan baik di satu mesin lokal dengan SQLite. Mode WAL mengizinkan banyak pembaca bersamaan saat satu penulis aktif, selama seluruh proses berada di host yang sama.

? Apakah memori percakapan agent AI harus langsung disimpan di vector database terpisah?
Tidak harus. Riwayat pesan berurutan, status tugas, dan kunci idempotency lebih cocok disimpan di tabel relasional seperti SQLite atau PostgreSQL. Pencarian vektor seperti ekstensi `pgvector` baru diperlukan ketika agent harus mencari potongan dokumen panjang berdasarkan kemiripan makna, bukan sekadar membaca riwayat percakapan terakhir per sesi.

? Mengapa file unggahan seperti PDF atau gambar sebaiknya tidak disimpan di dalam tabel SQL?
Menyimpan berkas biner besar langsung di dalam database mempercepat pembengkakan ukuran file database, memperlambat proses backup serta pemulihan, dan memakan memori buffer kueri. Simpan berkas aslinya di object storage (seperti S3 atau layanan kompatibel) dengan kunci unik, lalu simpan hanya kunci objek dan metadata ringkasnya di tabel SQL.

? Mengapa menyalin berkas database aktif secara langsung ke backup Restic berbahaya?
Saat aplikasi masih menulis ke SQLite (terutama dengan berkas `-wal` dan `-shm`) atau direktori data PostgreSQL, salinan file mentah bisa menangkap halaman data yang tidak utuh sehingga korup saat dipulihkan. Buat snapshot konsisten lebih dulu memakai `VACUUM INTO` atau `pg_dump -Fc`, lalu cadangkan hasil dump tersebut dengan Restic.
:::
