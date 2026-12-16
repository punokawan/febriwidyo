---
title: Antrean Tugas dan Worker Asinkron untuk Agent AI
lead: Pelajari pola 202 Accepted, antrean PostgreSQL SKIP LOCKED, Redis Streams, SSE, dan pemisahan session-harness-sandbox agar alur agent AI panjang tetap stabil.
heroAlt: Ilustrasi 3D clay loket penerimaan cepat di kiri, jalur antrean melengkung hijau di tengah, tiga worker kecil yang mengambil tugas paralel di kanan, dan kotak amber kecil terpisah untuk tugas gagal.
ctaTitle: Rancangannya sudah rapi?
ctaText: Cocokkan hasilmu dengan checklist akhir sebelum lanjut ke SD6.
ctaBtn: Buka checklist
ctaHref: #s6
nextTitle: Lanjut ke SD6
nextText: Setelah checklist lengkap, lanjut ke SD6: Desain Tahan Gagal: Timeout, Retry, dan Fallback AI.
nextBtn: Cek daftar periksa
nextHref: #s6
---

:::quick
## Ringkasan cepat
1. Jangan tahan koneksi HTTP untuk tugas AI yang berpotensi berjalan lebih dari beberapa detik; balas cepat `202 Accepted` dengan `job_id` dan pindahkan eksekusi ke antrean.
2. Di skala satu VPS, mulai dari tabel antrean PostgreSQL menggunakan `FOR UPDATE SKIP LOCKED` sebelum menambah broker baru.
3. Pindah ke Redis Streams (`XADD`, `XREADGROUP`, `XACK`, `XAUTOCLAIM`) saat laju pesan tinggi atau banyak consumer group butuh membaca stream yang sama.
4. Kirim pembaruan progres agent panjang lewat Server-Sent Events (`text/event-stream`) berbekal `id:` dan `Last-Event-ID` agar klien bisa menyambung ulang dengan rapi.
5. Pisahkan log **session**, loop **harness**, dan lingkungan **sandbox** (termasuk menjalankan worker sebagai layanan `systemd` atau kontainer terpisah) agar crash satu proses tidak menghapus state pekerjaan.
:::

Bangun satu lapisan setiap kali. Tiap langkah berikut menyediakan templat lokal dan cara memeriksa penyelesaiannya.

## 0. Pisahkan penerimaan dan eksekusi {#s1}

### 0.1 Buat kontrak job asinkron

Simpan job secara tahan lama sebelum membalas `202 Accepted`. Respons ini berarti diterima, bukan selesai. Gunakan `job_id`, tautan status, dan `idempotency_key` dari SD2 untuk mengenali pengiriman ulang. Tetapkan status `queued`, `running`, `completed`, `failed`, dan `dead_letter`.

[RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), dicek 9 Desember 2026.

Proyek lokal, akun pemilik proyek, templat untuk disesuaikan.

```
HTTP/1.1 202 Accepted
Content-Type: application/json
Cache-Control: no-store
Location: https://api.example.com/v1/jobs/job_01J9EXAMPLE

{
  "job_id": "job_01J9EXAMPLE",
  "status": "queued",
  "status_url": "https://api.example.com/v1/jobs/job_01J9EXAMPLE",
  "events_url": "https://api.example.com/v1/jobs/job_01J9EXAMPLE/events"
}
```

:::success
Job tersimpan sebelum respons dikirim dan klien dapat membaca status miliknya.
:::

## 1. Mulai dengan antrean PostgreSQL {#s2}

### 1.1 Klaim singkat, eksekusi di luar transaksi

Jika PostgreSQL dari SD3 sudah dipakai, mulai dengan tabel job. `FOR UPDATE SKIP LOCKED` melewati baris yang terkunci. Commit segera setelah klaim, lalu panggil model di luar transaksi. Gunakan lease dan batas attempts. Worker yang lease-nya habis tidak boleh menulis hasil akhir milik worker baru; cocokkan `locked_by` dan nomor attempts saat menyimpan hasil.

[PostgreSQL SELECT](https://www.postgresql.org/docs/current/sql-select.html), dicek 9 Desember 2026.

Proyek lokal, akun pemilik proyek, templat untuk disesuaikan.

```
-- Create a minimal durable queue table for AI agent jobs
CREATE TABLE IF NOT EXISTS agent_jobs (
  id TEXT PRIMARY KEY,
  idempotency_key TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'queued',
  payload JSONB NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  run_after TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  locked_by TEXT,
  lease_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_agent_jobs_claimable
  ON agent_jobs (run_after, created_at)
  WHERE status = 'queued';

-- Claim one ready job atomically and commit immediately before calling any AI API
WITH next_job AS (
  SELECT id
  FROM agent_jobs
  WHERE attempts < max_attempts
    AND ((status = 'queued' AND run_after <= NOW())
      OR (status = 'running' AND lease_expires_at < NOW()))
  ORDER BY run_after ASC, created_at ASC
  LIMIT 1
  FOR UPDATE SKIP LOCKED
)
UPDATE agent_jobs j
SET status = 'running',
    attempts = j.attempts + 1,
    locked_by = 'worker-01',
    lease_expires_at = NOW() + INTERVAL '120 seconds',
    updated_at = NOW()
FROM next_job
WHERE j.id = next_job.id
RETURNING j.id, j.payload, j.attempts;
```

:::success
Klaim bersamaan mengambil baris berbeda; job yang habis attempts masuk dead_letter lewat pemeliharaan antrean.
:::

![Ilustrasi rak antrean berisi empat laci tugas: worker kiri mengambil laci teratas yang terkunci, sedangkan worker kanan langsung melewati laci tersebut dan mengambil laci berikutnya yang bebas.](2026-12-09-sd5-isi-1-skip-locked-multi-worker-v1.webp)

## 2. Tentukan kapan memakai Redis Streams {#s3}

### 2.1 Pisahkan kebutuhan consumer group

Tetap di PostgreSQL bila transaksi bersama data bisnis lebih penting daripada broker baru. Pertimbangkan Redis Streams ketika beberapa consumer group perlu membaca event yang sama atau polling mengganggu query utama. `XACK` dilakukan setelah hasil disimpan; `XPENDING` memeriksa pekerjaan tertahan dan `XAUTOCLAIM` memindahkan kepemilikan pesan idle.

[Redis Streams](https://redis.io/docs/latest/develop/data-types/streams/), dicek 9 Desember 2026.

Proyek lokal, akun pemilik proyek, templat untuk disesuaikan.

Masukkan perintah berikut di redis-cli, bukan shell. Ganti ID acknowledgement contoh dengan ID pesan yang dikembalikan stream.

```
# 1. Producer appends a new AI task event to the stream
XADD stream:agent_jobs * job_id "job_01J9EXAMPLE" task "summarize_doc"

# 2. Create a consumer group once (MKSTREAM creates the stream if missing)
XGROUP CREATE stream:agent_jobs workers_group 0 MKSTREAM

# 3. Worker reads up to 1 new undelivered message, blocking up to 5000 ms
XREADGROUP GROUP workers_group worker-01 COUNT 1 BLOCK 5000 STREAMS stream:agent_jobs >

# 4. Acknowledge the message only after the worker persists its output
XACK stream:agent_jobs workers_group 1733760000000-0

XPENDING stream:agent_jobs workers_group

# 5. Recover pending messages stuck idle for more than 60000 ms on a crashed worker
XAUTOCLAIM stream:agent_jobs workers_group worker-02 60000 0-0 COUNT 10
```

:::success
Pesan sukses di-ack dan pesan worker mati memiliki jalur pemulihan.
:::

## 3. Kirim progres melalui SSE {#s4}

### 3.1 Sambungkan ulang dari event terakhir

SSE mengirim progres satu arah dengan `text/event-stream`. Simpan event berurutan dan kirim `id:` agar browser membawa `Last-Event-ID` saat reconnect. Server harus membaca ID tersebut dan memutar ulang event sesudahnya. Reconnect saja tidak menyediakan penyimpanan atau replay otomatis. Otorisasi endpoint progres seperti endpoint status.

[MDN Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events), dicek 9 Desember 2026. [WHATWG HTML Server-Sent Events](https://html.spec.whatwg.org/multipage/server-sent-events.html#the-last-event-id-header), dicek 9 Desember 2026.

Proyek lokal, akun pemilik proyek, templat untuk disesuaikan.

```
HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive

retry: 3000

id: 1
event: step
data: {"job_id":"job_01J9EXAMPLE","stage":"queued","message":"Task accepted"}

id: 2
event: step
data: {"job_id":"job_01J9EXAMPLE","stage":"tool_call","message":"Fetching policy document"}

id: 3
event: completed
data: {"job_id":"job_01J9EXAMPLE","stage":"completed","result_url":"/v1/jobs/job_01J9EXAMPLE"}
```

:::success
Putus-sambung melanjutkan progres tanpa membuat job baru.
:::

![Ilustrasi aliran satu arah butiran cahaya dari server di kanan ke layar klien di kiri melalui pipa bening dengan titik sambung ulang di tengah agar progres lanjut tanpa mengulang dari awal.](2026-12-09-sd5-isi-2-sse-aliran-progres-v1.webp)

## 4. Pisahkan session, harness, dan sandbox {#s5}

### 4.1 Jalankan worker sebagai layanan tersendiri

Session menyimpan log event, harness menjalankan loop model, dan sandbox membatasi tool. Gunakan pola layanan systemd A2 dan isolasi kontainer A8. Batasi concurrency sesuai RAM dan kuota SD4. Setelah `max_attempts`, pindahkan job ke `dead_letter` untuk ditinjau, bukan diulang tanpa henti.

[Anthropic Managed Agents](https://www.anthropic.com/engineering/managed-agents), dicek 9 Desember 2026.

Proyek lokal, akun pemilik proyek, templat untuk disesuaikan.

```
# Example systemd unit for a dedicated stateless AI worker process
# Adapt paths and non-root service user before deploying on your VPS
[Unit]
Description=AI Agent Async Worker
After=network-online.target postgresql.service
Wants=network-online.target

[Service]
Type=simple
User=appworker
WorkingDirectory=/opt/ai-app
ExecStart=/usr/bin/node /opt/ai-app/worker.js
Restart=on-failure
RestartSec=5
MemoryMax=512M

[Install]
WantedBy=multi-user.target
```

:::success
Restart worker mempertahankan log session dan pekerjaan gagal memiliki status akhir yang jelas.
:::

![Ilustrasi tiga komponen terpisah dihubungkan jembatan tipis: buku log sesi kokoh di kiri, roda pengatur worker di tengah, dan kotak kaca sandbox berbingkai amber di kanan yang menahan gangguan tetap terisolasi.](2026-12-09-sd5-isi-3-session-harness-sandbox-v1.webp)

## Checklist akhir {#s6}

:::checklist
- 0. Pisahkan penerimaan dan eksekusi
- 1. Mulai dengan antrean PostgreSQL
- 2. Tentukan kapan memakai Redis Streams
- 3. Kirim progres melalui SSE
- 4. Pisahkan session, harness, dan sandbox
:::

## Terapkan lewat agent-mu {#agent}

:::warn
Pilih salah satu prompt lengkap berikut, lalu tempel ke chat agent AI-mu.
:::

:::tabs
:::tab key="ready" label="Siap pakai"

Tanpa mengisi apa pun: salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Blok memakai contoh berlabel simulasi yang bisa kamu ubah. Setelah menempel, berikan teks artikelnya ke agent. Baca setiap usulan sebelum menyetujuinya. Ingin memakai datamu sendiri? Pilih “Isi sendiri”.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Bertindaklah sebagai pendamping system design untuk "Antrean Tugas dan Worker Asinkron untuk Agent AI".
Buat berkas rancangan lokal dan jelaskan pilihan untuk pemula.

KONTEKS
- Jenis tugas: meringkas dokumen dengan beberapa panggilan model/tool
- Durasi: 45 detik/job (simulasi)
- Jumlah worker: 2 worker (simulasi)
- Database antrean: PostgreSQL, tabel agent_jobs
- Kebutuhan progres: SSE dengan log event tahan lama

ATURAN TETAP
- Perlakukan angka contoh trafik, durasi, batas dan biaya sebagai simulasi, bukan hasil pengukuran.
- Jangan meminta atau mencatat API key, password, token, atau IP produksi asli. Gunakan example.com.
- Jangan menjalankan perintah produksi, mengubah gateway nyata, atau menerapkan layanan. Buat templat lokal saja.
- Periksa dokumentasi resmi bertanggal sebelum memilih pengaturan penyedia. Jangan mengklaim sudah menguji.
- Kerjakan tepat satu langkah per giliran. Jelaskan keluarannya, lalu tunggu "lanjut".
- Bila nilai wajib belum ada, tanyakan sebelum memakainya. Konteks isian menggantikan parameter contoh; hitung ulang nilai yang bergantung padanya.

LANGKAH
0. Rancang penerimaan tahan lama sebelum 202 Accepted, job_id, idempotency_key, status_url, dan events_url. Tetapkan queued, running, completed, failed, dead_letter serta otorisasi pemilik job.
1. Susun queue-postgres.sql dengan FOR UPDATE SKIP LOCKED, max_attempts 3 dan lease 120 detik sebagai contoh. Commit klaim sebelum memanggil model. Cocokkan locked_by dan attempts ketika menyimpan hasil; rancang pemeliharaan dead_letter serta lease agar worker lama tidak menimpa hasil baru.
2. Bandingkan PostgreSQL dengan Redis Streams sesuai trafik. Susun alur XADD, XGROUP CREATE, XREADGROUP, XACK, XPENDING, XAUTOCLAIM hanya bila Redis diperlukan. Ack setelah hasil tersimpan dan gunakan ID pesan aktual.
3. Rancang endpoint SSE text/event-stream dengan id, Last-Event-ID, penyimpanan event dan replay dari server. Reconnect tidak membuat job baru.
4. Pisahkan session, harness, dan sandbox. Susun agent-worker.service dengan contoh MemoryMax=512M, user non-root, concurrency terbatas, serta jalur dead_letter setelah max_attempts. Sesuaikan memori dengan kapasitas nyata sebelum penerapan.

KELUARAN AKHIR
Berikan checklist langkah 0 sampai 4 berisi nama berkas, status rancangan, cara memeriksa, isian yang belum lengkap, dan metrik pertama yang perlu dipantau. Bedakan pemeriksaan yang direncanakan dari yang benar-benar dilakukan.
```
:::
:::
:::tab key="fill" label="Isi sendiri"

Ganti setiap `[ISI: ...]` dengan nilaimu sendiri, lalu salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Isian yang kamu kosongkan atau jawab “tidak tahu” akan ditanyakan agent. Setelah menempel, berikan teks artikelnya ke agent. Baca setiap usulan sebelum menyetujuinya.

| Isian | Contoh | Boleh kosong? |
|---|---|---|
| Jenis tugas | meringkas dokumen dengan beberapa panggilan model/tool | Tidak |
| Durasi | 45 detik/job (simulasi) | Tidak |
| Jumlah worker | 2 worker (simulasi) | Tidak |
| Database antrean | PostgreSQL, tabel agent_jobs | Tidak |
| Kebutuhan progres | SSE dengan log event tahan lama | Tidak |

Jangan isi password, token, atau key di isian mana pun.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Bertindaklah sebagai pendamping system design untuk "Antrean Tugas dan Worker Asinkron untuk Agent AI".
Buat berkas rancangan lokal dan jelaskan pilihan untuk pemula.

KONTEKS
- Jenis tugas: [ISI: jenis tugas AI]
- Durasi: [ISI: perkiraan durasi job]
- Jumlah worker: [ISI: jumlah worker dan batas concurrency]
- Database antrean: [ISI: database antrean yang dipakai]
- Kebutuhan progres: [ISI: polling atau SSE dan kebutuhan replay]

ATURAN TETAP
- Perlakukan angka contoh trafik, durasi, batas dan biaya sebagai simulasi, bukan hasil pengukuran.
- Jangan meminta atau mencatat API key, password, token, atau IP produksi asli. Gunakan example.com.
- Jangan menjalankan perintah produksi, mengubah gateway nyata, atau menerapkan layanan. Buat templat lokal saja.
- Periksa dokumentasi resmi bertanggal sebelum memilih pengaturan penyedia. Jangan mengklaim sudah menguji.
- Kerjakan tepat satu langkah per giliran. Jelaskan keluarannya, lalu tunggu "lanjut".
- Bila nilai wajib belum ada, tanyakan sebelum memakainya. Konteks isian menggantikan parameter contoh; hitung ulang nilai yang bergantung padanya.

LANGKAH
0. Rancang penerimaan tahan lama sebelum 202 Accepted, job_id, idempotency_key, status_url, dan events_url. Tetapkan queued, running, completed, failed, dead_letter serta otorisasi pemilik job.
1. Susun queue-postgres.sql dengan FOR UPDATE SKIP LOCKED, max_attempts 3 dan lease 120 detik sebagai contoh. Commit klaim sebelum memanggil model. Cocokkan locked_by dan attempts ketika menyimpan hasil; rancang pemeliharaan dead_letter serta lease agar worker lama tidak menimpa hasil baru.
2. Bandingkan PostgreSQL dengan Redis Streams sesuai trafik. Susun alur XADD, XGROUP CREATE, XREADGROUP, XACK, XPENDING, XAUTOCLAIM hanya bila Redis diperlukan. Ack setelah hasil tersimpan dan gunakan ID pesan aktual.
3. Rancang endpoint SSE text/event-stream dengan id, Last-Event-ID, penyimpanan event dan replay dari server. Reconnect tidak membuat job baru.
4. Pisahkan session, harness, dan sandbox. Susun agent-worker.service dengan contoh MemoryMax=512M, user non-root, concurrency terbatas, serta jalur dead_letter setelah max_attempts. Sesuaikan memori dengan kapasitas nyata sebelum penerapan.

KELUARAN AKHIR
Berikan checklist langkah 0 sampai 4 berisi nama berkas, status rancangan, cara memeriksa, isian yang belum lengkap, dan metrik pertama yang perlu dipantau. Bedakan pemeriksaan yang direncanakan dari yang benar-benar dilakukan.
```
:::
:::
:::

:::success
agent memulai tahap rancangan pertama dan mematuhi aturan dalam prompt.
:::

## Sumber dan tanggal tinjauan {#s8}

- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), dicek 9 Desember 2026.
- [PostgreSQL SELECT](https://www.postgresql.org/docs/current/sql-select.html), dicek 9 Desember 2026.
- [Redis Streams](https://redis.io/docs/latest/develop/data-types/streams/), dicek 9 Desember 2026.
- [MDN Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events), dicek 9 Desember 2026.
- [WHATWG HTML Server-Sent Events](https://html.spec.whatwg.org/multipage/server-sent-events.html#the-last-event-id-header), dicek 9 Desember 2026.
- [systemd.resource-control](https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html) dan [systemd.special](https://www.freedesktop.org/software/systemd/man/latest/systemd.special.html), dicek 9 Desember 2026.
- [Anthropic Managed Agents](https://www.anthropic.com/engineering/managed-agents), dicek 9 Desember 2026.

## Tanya jawab {#s9}

:::faq
? Kapan tugas AI sebaiknya dipindah dari HTTP sinkron ke antrean dan worker asinkron?
Pindahkan tugas ke antrean begitu prosesnya berpotensi melewati beberapa detik, menjalankan beberapa panggilan model atau tool beruntun, atau rawan terputus saat pengguna menutup tab. Endpoint HTTP cukup menyimpan pekerjaan, mengembalikan `202 Accepted` beserta `job_id`, lalu menyerahkan eksekusi berat kepada worker latar belakang agar koneksi web tidak macet.

? Apakah PostgreSQL `FOR UPDATE SKIP LOCKED` cukup untuk antrean worker AI awal?
Ya, untuk skala awal hingga menengah pada satu VPS, tabel antrean PostgreSQL dengan `FOR UPDATE SKIP LOCKED` sangat praktis karena tidak menambah layanan baru. Dokumentasi PostgreSQL 19.0 mencatat secara khusus bahwa `SKIP LOCKED` cocok mencegah bentrokan kunci saat banyak consumer mengambil baris dari tabel bergaya antrean dengan `ORDER BY` dan `LIMIT`.

? Kapan lebih masuk akal beralih ke Redis Streams dibanding tabel antrean PostgreSQL?
Pertimbangkan Redis Streams ketika laju pesan sangat tinggi, banyak consumer group berbeda perlu membaca aliran event yang sama, atau Anda tidak ingin polling antrean membebani database transaksional utama. Redis Streams menyediakan `XADD`, `XGROUP CREATE`, `XREADGROUP`, `XACK`, `XPENDING`, dan `XAUTOCLAIM` untuk mengklaim ulang pesan yang macet.

? Mengapa progres tugas agent AI panjang sering dikirim memakai SSE dibanding polling terus-menerus?
Server-Sent Events mengirim aliran pembaruan satu arah dari server ke browser melalui `Content-Type: text/event-stream` memakai koneksi HTTP standar. Dengan field `id:` dan header `Last-Event-ID` saat tersambung ulang, klien dapat melanjutkan log progres agent tanpa mengirim permintaan polling berulang setiap detik yang memboroskan beban API.
:::
