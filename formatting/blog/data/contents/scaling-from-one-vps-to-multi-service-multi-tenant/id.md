---
title: Skala dan Isolasi Multi-Tenant
lead: Rencanakan skala dari satu VPS ke banyak layanan, periksa routing Caddy lokal, dan susun kebijakan tenant PostgreSQL dengan otorisasi jelas.
heroAlt: Arsitektur berkembang dari satu VPS menjadi database dan worker terpisah, lalu dua API di belakang proxy.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lihat seluruh serial
nextText: 
nextBtn: Kembali ke langkah pertama
nextHref: #s1
---

:::quick
## Ringkasan cepat
1. Ukur hambatan sebelum memilih VPS lebih besar atau node tambahan.
2. Pindahkan state permanen dari proses API sebelum menambah replika.
3. Siapkan pemeriksaan kesiapan dan rencana migrasi yang dapat dibatalkan.
4. Bawa konteks tenant yang sah ke database, antrean, cache, dan tool.
:::

Asisten bantuanmu kini melayani beberapa organisasi pelanggan. Satu pelanggan mengirim batch besar ketika pelanggan lain membutuhkan jawaban segera. Saya akan memisahkan pertanyaan kapasitas dari isolasi: bagaimana permintaan dilayani, dan data siapa yang boleh dijangkau setiap permintaan? Nama, port, dan interval berikut adalah contoh fiktif.

## 0. Pilih pemicu pertumbuhan {#s1}

Saya menyarankan pencatatan latensi endpoint, umur antrean, CPU, memori, dan perebutan akses database pada beban yang mewakili pemakaian. Sepakati target layanan sebelum mengganti infrastruktur. Tabel berikut membantu keputusan, bukan jaminan kapasitas atau perbandingan harga.

| Pengamatan | Pemeriksaan berikutnya |
|---|---|
| Satu kueri tidak efisien mendominasi | Rencana kueri dan indeks |
| Memori tertekan, CPU masih longgar | Alokasi memori lebih besar |
| Batch menunda tugas interaktif | Kapasitas worker terpisah |
| Kapasitas API habis | Kesiapan replika dan state bersama |

Jangan menjanjikan jumlah tenant hanya dari RAM. Bandingkan kapasitas terukur dengan penawaran aktual penyedia, termasuk penyimpanan, backup, dan pekerjaan operasional.

## 1. Siapkan proses untuk direplikasi {#s2}

Pendekatan Twelve-Factor menyimpan state permanen pada layanan pendukung, bukan mengandalkan memori proses atau berkas lokal lintas permintaan. [The Twelve-Factor App: Processes](https://12factor.net/processes), dicek 10 Desember 2026.

Untuk contoh ini, inventarisasi state percakapan, unggahan, rekaman idempotency, dan tugas antrean. Tetapkan pemilik penyimpanan masing-masing. Urutan yang saya usulkan: optimasi, VPS lebih besar bila beralasan, pemisahan database atau worker, lalu beberapa node API. Nilai ulang setiap perubahan, jangan menganggapnya tangga migrasi wajib.

## 2. Periksa routing secara lokal {#s3}

Caddy mendukung beberapa upstream, kebijakan pembagian beban, dan pemeriksaan kesehatan aktif. [Caddy reverse_proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy), dicek 10 Desember 2026.

Di sini `/healthz` berarti proses merespons; `/readyz` berarti instance boleh menerima trafik. Ini kontrak aplikasi kita. Demo mengembalikan sukses untuk keduanya tanpa memeriksa database. Ganti readiness dengan pemeriksaan berbatas waktu untuk dependensi yang memang diperlukan saat melayani permintaan.

Tempat: berkas proyek lokal `health_demo.py`, akun pemilik proyek, Python tersedia. Buat backend kecil untuk memeriksa routing.

```
from http.server import BaseHTTPRequestHandler, HTTPServer
import os

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        # Demo readiness only. Replace with bounded dependency checks.
        status = 200 if self.path in ("/healthz", "/readyz") else 404
        self.send_response(status)
        self.end_headers()
        self.wfile.write(b"ok" if status == 200 else b"not found")

HTTPServer(("127.0.0.1", int(os.environ["PORT"])), Handler).serve_forever()
```

Perintah `PORT=...` memakai shell Linux/macOS. Bila `python` tidak tersedia di luar virtual environment, gunakan `python3` pada kedua backend.

Tempat: terminal lokal A, akun pemilik proyek. Mulai backend contoh pertama.

```
PORT=9001 python health_demo.py
```

Tempat: terminal lokal B, akun pemilik proyek. Mulai backend contoh kedua.

```
PORT=9002 python health_demo.py
```

Tempat: berkas proyek lokal `Caddyfile`, akun pemilik proyek, Caddy terpasang. Atur proxy lokal dengan interval kesehatan sebagai contoh.

```
http://localhost:8080 {
    reverse_proxy 127.0.0.1:9001 127.0.0.1:9002 {
        lb_policy round_robin
        health_uri /readyz
        health_status 200
        health_interval 10s
        health_timeout 2s
    }
}
```

Tempat: terminal lokal C, akun pemilik proyek. Jalankan proxy contoh di latar depan.

```
caddy run --config ./Caddyfile --adapter caddyfile
```

Tempat: terminal lokal D, akun pemilik proyek. Minta rute kesiapan melalui proxy.

```
curl --fail --show-error http://localhost:8080/readyz
```

Lalu hentikan satu backend, beri waktu deteksi kesehatan, dan ulangi permintaan. Periksa catatan konsol backend untuk melihat proses penerima trafik. Ini hanya memeriksa routing lokal, bukan membuktikan ketersediaan lintas mesin. Hentikan seluruh proses contoh setelah selesai.

![Proxy meneruskan lalu lintas ke backend yang siap dan menghindari backend yang belum siap.](sd8-3.webp)

## 3. Letakkan otorisasi tenant sebelum akses data {#s4}

Isolasi tenant harus mencegah satu tenant mengakses sumber daya tenant lain. Implementasinya bergantung pada arsitektur. [AWS SaaS Lens: Tenant Isolation](https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/tenant-isolation.html), dicek 10 Desember 2026.

Alur permintaan yang saya usulkan: autentikasi, pemeriksaan keanggotaan, konteks tenant yang sah, lalu akses sumber daya. Jangan menganggap tenant ID dari prompt sebagai otorisasi. Terapkan batas yang sama pada filter retrieval, kunci objek, kunci cache, tugas antrean, dan kredensial tool. Tetapkan batas konkurensi serta biaya per tenant secara terpisah dari batas tersebut.

RLS PostgreSQL menyaring akses baris melalui kebijakan. Superuser dan role BYPASSRLS melewatinya; pemilik tabel biasanya juga demikian, kecuali dipaksa tunduk. [PostgreSQL Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html), dicek 10 Desember 2026.

Tempat: database PostgreSQL lokal sekali pakai, akun superuser lokal (`postgres`). Buat tabel pembelajaran dan role runtime terbatas.

```
CREATE ROLE app_runtime NOLOGIN NOSUPERUSER NOBYPASSRLS;
CREATE TABLE notes (
    tenant_id text NOT NULL,
    note_id text NOT NULL,
    body text NOT NULL,
    PRIMARY KEY (tenant_id, note_id)
);
INSERT INTO notes VALUES
    ('tenant-a', 'note-1', 'A private note'),
    ('tenant-b', 'note-1', 'B private note');
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON notes TO app_runtime
    USING (tenant_id = current_setting('app.tenant_id', true))
    WITH CHECK (tenant_id = current_setting('app.tenant_id', true));
GRANT SELECT, INSERT, UPDATE, DELETE ON notes TO app_runtime;
```

Role PostgreSQL berlaku di tingkat cluster; hapus `app_runtime` saat membersihkan latihan setelah menghapus tabel dan pemberian izinnya. Administrator mengisi data awal; aplikasi harus terhubung lewat login khusus dengan keanggotaan runtime yang diperlukan saja. Jangan berikan kepemilikan tabel atau BYPASSRLS pada login tersebut. Pengaturan khusus berikut adalah konteks dari aplikasi, bukan bukti identitas mandiri. Hanya kode aplikasi tepercaya yang boleh memilihnya setelah memeriksa keanggotaan; jangan membuka SQL bebas untuk tenant.

Tempat: database sekali pakai yang sama, akun superuser lokal (`postgres`), diperlukan di sini untuk `SET LOCAL ROLE app_runtime`. Gunakan role runtime sementara untuk membandingkan visibilitas tenant, lalu batalkan konteks.

```
BEGIN;
SET LOCAL ROLE app_runtime;
SELECT set_config('app.tenant_id', 'tenant-a', true);
SELECT tenant_id, note_id FROM notes;
ROLLBACK;
BEGIN;
SET LOCAL ROLE app_runtime;
SELECT set_config('app.tenant_id', 'tenant-b', true);
SELECT tenant_id, note_id FROM notes;
ROLLBACK;
```

Harapannya, setiap transaksi hanya menampilkan tenant yang dipilih. Periksa juga konteks kosong dan penolakan penulisan lintas tenant dalam transaksi terpisah yang dibatalkan. Contoh ini mengajarkan kebijakan, bukan integrasi autentikasi atau connection pool lengkap.

![Dua jalur tenant melewati pemeriksaan autentikasi dan keanggotaan sebelum mencapai database masing-masing.](sd8-2.webp)

## 4. Rencanakan migrasi dan pemulihan {#s5}

Sebelum memindahkan trafik, saya akan mensyaratkan latihan restore, perubahan skema kompatibel, perbandingan kapasitas, dan penanggung jawab rollback. Pindahkan trafik bertahap sambil membandingkan sinyal observability dan hasil evaluasi sebelum serta sesudah perpindahan. Pertahankan deduplikasi antrean dan otorisasi tenant yang sama pada worker lama serta baru. Tentukan kapan migrasi harus dihentikan sebelum dimulai.

## Checklist akhir {#s6}

| Langkah | Cara memeriksa | Sudah? |
|---|---|---|
| 0 | Hambatan dan target layanan tercatat. | ☐ |
| 1 | State permanen punya pemilik penyimpanan bersama yang jelas. | ☐ |
| 2 | Permintaan lokal tetap dilayani setelah satu backend dihentikan. | ☐ |
| 3 | Visibilitas tenant, konteks kosong, dan penulisan terlarang diperiksa. | ☐ |
| 4 | Restore, perpindahan trafik, dan rollback punya penanggung jawab. | ☐ |

## Terapkan lewat agent-mu {#agent}

:::tabs
:::tab key="ready" label="Siap pakai"

Salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu, lalu berikan teks artikelnya. Baca setiap usulan sebelum menyetujuinya. Ingin memakai datamu sendiri? Pilih “Isi sendiri”.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```wrap
Bantu saya menerapkan langkah 0 sampai 4 dari “Skala dan Isolasi Multi-Tenant” secara lokal untuk asisten bantuan. Mulai dari inventaris hambatan, demonstrasikan dua backend lokal melalui Caddy, dan tinjau kebijakan tenant PostgreSQL dalam database sekali pakai. Gunakan tenant fiktif dan pisahkan otorisasi dari label tenant. Berhenti setelah setiap langkah untuk tinjauan saya. Jangan meminta rahasia atau mengubah produksi. Akhiri dengan checklist migrasi dan keputusan rollback.
```
:::
:::
:::tab key="fill" label="Isi sendiri"

Ganti setiap isian dalam kurung siku dengan nilaimu sendiri, lalu salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Jangan isi password, token, atau key.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```wrap
Bantu saya menerapkan langkah 0 sampai 4 dari “Skala dan Isolasi Multi-Tenant” secara lokal. Aplikasi saya [aplikasi], database [database], model tenant [model], target layanan [target], dan anggaran [anggaran]. Wajibkan isian tersebut sebelum implementasi. Tinjau hambatan, state permanen, readiness, dan otorisasi tenant. Gunakan database sekali pakai serta tenant fiktif. Berhenti setelah setiap langkah untuk tinjauan saya. Jangan meminta rahasia atau mengubah produksi. Akhiri dengan checklist migrasi dan rollback.
```
:::
:::
:::

## Ringkasan poin {#s8}

- Tambah kapasitas berdasarkan bukti.
- Siapkan state dan readiness sebelum replika.
- Tinjau otorisasi tenant dari awal sampai akhir.

## Sumber {#s9}

- [Caddy reverse_proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy), dicek 10 Desember 2026.
- [PostgreSQL Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html), dicek 10 Desember 2026.
- [AWS SaaS Lens: Tenant Isolation](https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/tenant-isolation.html), dicek 10 Desember 2026.
- [The Twelve-Factor App: Processes](https://12factor.net/processes), dicek 10 Desember 2026.

## FAQ {#faq}

:::faq
? Kapan memilih VPS lebih besar?
Saya akan mempertimbangkannya ketika pengukuran menunjukkan batas sumber daya yang dapat ditangani mesin lebih besar, dan biaya keseluruhannya masih sesuai. Bandingkan dahulu perbaikan kueri serta pemisahan beban. Artikel ini tidak memberikan ambang trafik universal: pilih berdasarkan target layanan, bukti beban, penawaran penyedia, dan kemampuan mengoperasikan rancangan berikutnya secara berkelanjutan.

? Apakah tenant_id sudah memberi isolasi?
Label tenant menjelaskan konteks, bukan membuktikan izin. Dalam rancangan ini, kode aplikasi tepercaya memeriksa keanggotaan dahulu, kemudian memilih konteks yang sah. Tinjau setiap jalur penyimpanan dan tool terhadap keputusan tersebut. Contoh database mempersempit akses baris, tetapi aplikasi tetap harus mencegah pemanggil memilih pengaturan tenant sembarang tanpa pemeriksaan otorisasi yang sesuai.

? Apakah dua proses API menghilangkan semua titik gagal?
Latihan lokal hanya menunjukkan routing antarproses. Sebelum merencanakan beberapa mesin, saya akan meninjau proxy, database, antrean, penyimpanan bersama, dan penyedia eksternal secara terpisah. Tentukan kegagalan yang harus ditoleransi rancangan, lalu periksa setiap dependensi. Batasi klaim ketersediaan pada skenario yang benar-benar dapat diperagakan dan dioperasikan oleh tim sesuai kemampuan yang tersedia.
:::
