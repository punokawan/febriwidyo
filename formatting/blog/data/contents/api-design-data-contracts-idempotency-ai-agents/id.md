---
title: Desain API, Kontrak Data, dan Idempotency untuk Agent AI
lead: Panduan desain REST API untuk aplikasi dan agent AI: kontrak data JSON Schema ketat, validasi server, kode status HTTP tepat, dan Idempotency-Key anti-ganda.
heroAlt: Robot agen dan penjepit server memegang kontrak bersegel hijau, sementara panah dari dua ikon permintaan yang sama bergabung menuju satu kotak hasil.
ctaTitle: Rancangannya sudah rapi?
ctaText: Cocokkan hasilmu dengan checklist akhir sebelum lanjut ke SD3.
ctaBtn: Buka checklist
ctaHref: #s6
nextTitle: Lanjut ke SD3
nextText: Setelah checklist lengkap, lanjut ke SD3: Pilih Penyimpanan Data: SQLite, Postgres, dan Memori Agent.
nextBtn: Cek daftar periksa
nextHref: #s6
---

:::quick
## Ringkasan cepat
1. Pisahkan endpoint baca (`GET`) yang aman dari endpoint ubah data (`POST`, `PUT`, `DELETE`) dan kembalikan kode status HTTP secara konsisten (`201`, `400`, `409`, `422`).
2. Kunci format input dan output dengan JSON Schema eksplisit memakai `required` dan `"additionalProperties": false`.
3. Tetap validasi isi payload di kode server meskipun model AI sudah memakai fitur structured output.
4. Pasang header `Idempotency-Key` (UUID acak, tanpa data pribadi) pada aksi `POST` agar pengiriman ulang tidak membuat aksi ganda.
5. Simpan sidik jari (hash) payload bersama kunci idempotency dan balas `409 Conflict` bila kunci lama dipakai ulang dengan isi berbeda.
:::

Serial A menyiapkan mesin. Serial B membahas perilaku aplikasi saat beban, data, dan panggilan AI bertambah. Mulai dari rancangan lokal, lalu pilih perubahan yang dibutuhkan proyekmu.

## 0. Petakan aksi baca dan aksi tulis di aplikasimu {#s1}

### 0.1 Daftar dua endpoint contoh sebagai ruang latihan kontrak

Memulai dari dua endpoint konkret (satu baca, satu tulis) memudahkan kamu menerapkan aturan semantik HTTP, JSON Schema, dan idempotency secara utuh tanpa kerumitan berlebih.

GET membaca status tiket; POST membuat tiket dan dapat memicu sistem lain. Tetap periksa otorisasi di server untuk kedua rute.

:::command title="Laptop lokal, akun pemilik proyek, berkas rancangan, bukan perintah shell"
```
# Example API contract scope (replace example.com with your domain later)
Base URL: https://api.example.com/v1

1. Read endpoint (safe & idempotent by HTTP semantics)
   GET /v1/tickets/{ticket_id}
   - Purpose: Read ticket status and summary
   - Side effects: None (no Idempotency-Key needed)

2. Write endpoint (non-idempotent by default -> needs schema + Idempotency-Key)
   POST /v1/tickets
   - Purpose: Create a support ticket (called by web form or AI agent tool)
   - Side effects: Inserts a record and notifies support queue
```
:::

:::success
Setiap endpoint di proyekmu sudah dikelompokkan jelas menjadi endpoint baca (aman) atau endpoint tulis/aksi (wajib validasi ketat dan perlindungan pengulangan).
:::

## 1. Tetapkan semantik metode HTTP dan kode status yang jujur {#s2}

### 1.1 Pakai metode HTTP dan kode status sesuai RFC 9110

Rujukan: [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html), dicek 9 Desember 2026.

Merujuk RFC 9110 (Jun 2022) dan MDN (diperbarui 24 Jul 2025), memakai metode dan kode status secara konsisten memungkinkan klien maupun agent AI membedakan kesalahan format, kesalahan isi, bentrokan state, dan gangguan sementara yang boleh diulang.

Respons replay 200 adalah kontrak latihan ini; API idempoten juga bisa mengembalikan status awal. Pola penyimpanan Stripe dipakai sebagai rujukan, bukan implementasi yang identik.

:::command title="Laptop lokal, akun pemilik proyek, berkas rancangan, bukan perintah shell"
```
# Minimal HTTP status contract for POST /v1/tickets (RFC 9110)
201 Created                -> New ticket created (first valid call for this key)
200 OK                     -> Replayed saved response for the same Idempotency-Key + same payload
400 Bad Request            -> Malformed JSON syntax or missing required Idempotency-Key header
422 Unprocessable Content  -> Valid JSON syntax, but fails schema or business rules
409 Conflict               -> Same Idempotency-Key reused with a different request payload
```
:::

:::success
Daftar kode status untuk endpoint tulismu sudah membedakan jelas antara `400` (format rusak), `422` (isi tidak sah), dan `409` (konflik kunci atau state), tanpa menyamarkan semua error sebagai `200 OK` berisi pesan gagal.
:::

## 2. Kunci kontrak data dengan JSON Schema dan validasi server {#s3}

### 2.1 Tulis JSON Schema ketat untuk input API dan output model AI

Rujukan: [JSON Schema](https://json-schema.org/understanding-json-schema/reference/object), dicek 9 Desember 2026.

Merujuk dokumentasi JSON Schema dan Gemini API Structured Outputs, mencantumkan `required` dan `"additionalProperties": false` mencegah field hilang atau field liar dari output model AI lolos diam-diam ke sistem belakang.

Gunakan skema ini sebagai kontrak input API dan output model, lalu validasi ulang di server. Penyedia model mendukung subset JSON Schema yang berbeda.

:::command title="Laptop lokal, akun pemilik proyek, berkas rancangan, bukan perintah shell"
```
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "CreateTicketPayload",
  "type": "object",
  "properties": {
    "title": {
      "type": "string",
      "description": "Short summary of the customer issue."
    },
    "priority": {
      "type": "string",
      "enum": ["low", "medium", "high"],
      "description": "Allowed ticket priority level."
    },
    "category": {
      "type": "string",
      "enum": ["billing", "technical", "account"],
      "description": "Target support queue."
    },
    "customer_ref": {
      "type": "string",
      "description": "Opaque internal customer ID, never raw email."
    }
  },
  "required": ["title", "priority", "category", "customer_ref"],
  "additionalProperties": false
}
```
:::

:::success
Berkas skema mencantumkan tipe eksplisit, `enum` tertutup, daftar `required`, dan `"additionalProperties": false`, serta tetap datar agar mudah diterima baik oleh validator API maupun mode structured output LLM (menghindari penolakan `400 INVALID_ARGUMENT` pada skema terlalu dalam menurut dokumentasi Gemini API, dicek 9 Des 2026).
:::

### 2.2 Tambahkan validasi sisi server tanpa dependensi berat

Rujukan: [Gemini structured outputs](https://ai.google.dev/gemini-api/docs/structured-output), dicek 9 Desember 2026.

Validasi eksplisit di server menangkap batas panjang teks, field tambahan, dan nilai bisnis yang tidak ditegakkan oleh penyedia model AI sebelum data masuk ke database atau memicu tool eksternal.

Simpan validate_ticket.py di samping idempotency_store.py dalam folder latihan lokal. Periksa tipe string sebelum keanggotaan set agar array dan objek menjadi error validasi, bukan exception Python.

:::command title="Laptop lokal, akun pemilik proyek, berkas validate_ticket.py"
```
#!/usr/bin/env python3
"""Minimal server-side contract validator using Python standard library only."""

ALLOWED_KEYS = {"title", "priority", "category", "customer_ref"}
ALLOWED_PRIORITIES = {"low", "medium", "high"}
ALLOWED_CATEGORIES = {"billing", "technical", "account"}

def validate_ticket_payload(payload: object) -> list[str]:
    errors: list[str] = []
    if not isinstance(payload, dict):
        return ["Payload must be a JSON object."]

    # Reject unknown keys (mirrors JSON Schema additionalProperties: false)
    extra_keys = set(payload.keys()) - ALLOWED_KEYS
    if extra_keys:
        errors.append(f"Unexpected fields: {sorted(extra_keys)}")

    # Enforce required fields
    missing_keys = ALLOWED_KEYS - set(payload.keys())
    if missing_keys:
        errors.append(f"Missing required fields: {sorted(missing_keys)}")
        return errors

    # Enforce string types and length bounds not enforced by LLM decoding
    title = payload["title"]
    if not isinstance(title, str) or not (5 <= len(title.strip()) <= 120):
        errors.append("title must be a string between 5 and 120 characters.")

    if not isinstance(payload["priority"], str) or payload["priority"] not in ALLOWED_PRIORITIES:
        errors.append("priority must be one of: low, medium, high.")

    if not isinstance(payload["category"], str) or payload["category"] not in ALLOWED_CATEGORIES:
        errors.append("category must be one of: billing, technical, account.")

    ref = payload["customer_ref"]
    if not isinstance(ref, str) or not (3 <= len(ref.strip()) <= 64):
        errors.append("customer_ref must be a string between 3 and 64 characters.")

    return errors
```
:::

:::success
Fungsi mengembalikan daftar kosong `[]` untuk payload sah dan daftar pesan error spesifik (siap dikembalikan sebagai HTTP `422`) untuk field berlebih, field hilang, atau judul terlalu pendek/panjang.
:::

![Ilustrasi gerbang penyaring kontrak data: bentuk geometris yang sesuai lolos mulus ke sisi kanan, sedangkan bentuk asing berwarna amber tertahan di depan gerbang.](2026-12-09-sd2-isi-1-gerbang-validasi-skema-v2.webp)

## 3. Lindungi aksi `POST` dengan header `Idempotency-Key` {#s4}

### 3.1 Kirim permintaan tulis dengan kunci idempotency unik buatan klien

Merujuk Stripe API Docs (dicek 9 Des 2026), klien atau orkestrator agent membuat satu kunci acak (UUID v4, maksimal 255 karakter, tanpa email atau data pribadi) untuk satu niat aksi lalu memakai kunci yang sama bila perlu mengulang karena timeout.

curl hanya memperlihatkan bentuk permintaan HTTP. Kode di bawah tidak menjalankan server HTTP; gunakan permintaan ini setelah endpoint milikmu terhubung dan memiliki autentikasi. Satu aksi baru memakai UUID acak baru; retry memakai UUID yang sama. Jangan masukkan data pribadi atau secret ke kunci.

:::command title="Laptop lokal atau VPS, akun pemilik aplikasi, terminal"
```
# Example POST request with a client-generated UUID v4 Idempotency-Key (RFC 2606 domain)
curl -i -X POST https://api.example.com/v1/tickets \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: 7c9e6679-7425-40de-944b-e07fc1f90ae7" \
  -d '{
    "title": "Invoice PDF fails to load",
    "priority": "medium",
    "category": "billing",
    "customer_ref": "cust_000123"
  }'
```
:::

:::success
Permintaan pertama menciptakan satu tiket (`201 Created`), dan mengirim ulang perintah `curl` yang sama persis dengan `Idempotency-Key` yang sama mengembalikan tiket yang sama tanpa membuat baris duplikat.
:::

### 3.2 Implementasikan penyimpanan kunci dan pemeriksaan sidik jari payload

Rujukan: [Stripe](https://docs.stripe.com/api/idempotent_requests), dicek 9 Desember 2026.

Menyimpan hash SHA-256 dari payload bersama hasil eksekusi mencegah pemakaian ulang kunci secara tidak sengaja untuk permintaan yang berbeda isinya, sekaligus menjaga fungsi contoh tetap ringkas tanpa pustaka tambahan.

Contoh di memori ini hanya untuk panggilan berurutan dalam satu proses. Restart, banyak worker, panggilan serentak, dan kedaluwarsa bisa membuka peluang duplikasi. Untuk layanan nyata, batasi lingkup kunci menurut akun terautentikasi dan operasi, lalu commit penulisan bisnis serta catatan kunci secara atomik di database. Efek eksternal perlu koordinasi tersendiri. TTL 24 jam adalah contoh kebijakan.

:::command title="Laptop lokal, akun pemilik proyek, berkas idempotency_store.py"
```
#!/usr/bin/env python3
"""Minimal idempotency handler with payload fingerprint check (stdlib only)."""

from datetime import datetime, timedelta, timezone
import hashlib
import json
from typing import Any

from validate_ticket import validate_ticket_payload

TTL_HOURS = 24  # Example pruning window inspired by Stripe API v1 pattern

def payload_fingerprint(payload: dict[str, Any]) -> str:
    canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()

class InMemoryIdempotencyStore:
    """Demo store for local design checks; persist in SQLite/PostgreSQL in SD3."""

    def __init__(self) -> None:
        self._records: dict[str, dict[str, Any]] = {}
        self._counter = 0

    def handle_create_ticket(
        self, key: str, payload: dict[str, Any]
    ) -> tuple[int, dict[str, Any]]:
        if not key or len(key) > 255:
            return 400, {"error": "Idempotency-Key must be 1 to 255 characters."}

        # Do not cache invalid payloads before endpoint execution begins
        errors = validate_ticket_payload(payload)
        if errors:
            return 422, {"error": "validation_failed", "details": errors}

        now = datetime.now(timezone.utc)
        fingerprint = payload_fingerprint(payload)
        existing = self._records.get(key)

        if existing and existing["expires_at"] > now:
            if existing["fingerprint"] != fingerprint:
                return 409, {
                    "error": "idempotency_conflict",
                    "message": "Idempotency-Key reused with different payload.",
                }
            return 200, existing["response_body"]

        # Simulate one sequential action for this live key
        self._counter += 1
        body = {
            "ticket_id": f"tkt_{self._counter:05d}",
            "title": payload["title"].strip(),
            "priority": payload["priority"],
            "category": payload["category"],
        }
        self._records[key] = {
            "fingerprint": fingerprint,
            "response_body": body,
            "expires_at": now + timedelta(hours=TTL_HOURS),
        }
        return 201, body
```
:::

:::success
Validasi gagal (`422`) tidak disimpan ke tabel idempotency sehingga klien bisa memperbaiki payload dan mengulang, replay dengan kunci dan isi sama membalas `200` dengan `ticket_id` identik, dan kunci sama dengan isi berbeda ditolak `409 Conflict`.
:::

![Dua paket berkunci sama bergerak ke loket agen. Satu jalur hijau mengarah ke hasil tersimpan.](2026-12-09-sd2-isi-2-alur-idempotency-key-v2.webp)

## 4. Uji tiga skenario kegagalan kontrak di laptop {#s5}

### 4.1 Jalankan skrip verifikasi tiga skenario kontrak

Membuktikan secara cepat di mesin lokal bahwa kontrak data menolak field asing, tidak menggandakan record pada retry, dan mendeteksi penyalahgunaan kunci idempotency sebelum kamu memindahkan penyimpanan kunci ke database (SD3).

Jalankan dengan Python 3.9 atau lebih baru dari folder berisi kedua berkas. Ada 3 kelompok skenario dalam 4 panggilan; cocokkan keluarannya dengan status yang diharapkan.

:::command title="Laptop lokal atau VPS, akun pemilik aplikasi, terminal"
```
# Run a quick local check covering 422 validation, 201/200 idempotent replay, and 409 conflict
python3 - <<'EOF'
from idempotency_store import InMemoryIdempotencyStore

store = InMemoryIdempotencyStore()
key = "7c9e6679-7425-40de-944b-e07fc1f90ae7"
valid = {
    "title": "Invoice PDF fails to load",
    "priority": "medium",
    "category": "billing",
    "customer_ref": "cust_000123",
}

# 1. Extra unexpected field -> 422 (and key is NOT consumed)
print("Case 1 (extra field):", store.handle_create_ticket(key, {**valid, "admin": True}))
# 2. First valid request -> 201 Created
print("Case 2 (first call):", store.handle_create_ticket(key, valid))
# 3. Safe retry with same key and payload -> 200 OK with same ticket_id
print("Case 3 (same retry):", store.handle_create_ticket(key, valid))
# 4. Same key reused with modified payload -> 409 Conflict
print("Case 4 (key reuse):", store.handle_create_ticket(key, {**valid, "priority": "high"}))
EOF
```
:::

:::success
Keluaran berturut-turut menampilkan status `422`, `201` (`tkt_00001`), `200` (`tkt_00001` yang sama, bukan `tkt_00002`), dan `409` (`idempotency_conflict`).
:::

![Perbandingan dua pemeriksaan kunci idempotency: kunci sama dengan segel payload identik diteruskan di baris atas, sedangkan kunci sama dengan segel berbeda ditahan perisai amber di baris bawah.](2026-12-09-sd2-isi-3-deteksi-konflik-payload-v2.webp)

## Checklist akhir {#s6}

:::checklist
- 0. Petakan aksi baca dan aksi tulis di aplikasimu
- 1. Tetapkan semantik metode HTTP dan kode status yang jujur
- 2. Kunci kontrak data dengan JSON Schema dan validasi server
- 3. Lindungi aksi `POST` dengan header `Idempotency-Key`
- 4. Uji tiga skenario kegagalan kontrak di laptop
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
Halo! Tolong bantu saya merancang dan meninjau kontrak API mengikuti
artikel: "Desain API, Kontrak Data, dan Idempotency untuk Agent AI".
Kita bekerja di folder proyek lokal saya, bukan di server produksi.

KONTEKS SAYA (siap pakai; ubah bila perlu)
- Nama domain contoh: api.example.com
- Bahasa backend: Python (stdlib)
- Aksi tulis utama: POST /v1/tickets (buat tiket)
- Pemanggil API: web app + agent AI
- Penyimpanan kunci awal: in-memory (demo lokal)
- Masa simpan kunci: 24 jam
- Pengalaman saya: pemula
- MODE: Pandu

ATURAN TETAP (berlaku di semua mode)
- Tunjukkan perubahan berkas atau perintah lokal sebelum menulis
  dan tunggu konfirmasi saya. Jangan menyentuh VPS produksi.
- Jangan menaruh rahasia, API key, email nyata, atau data pribadi
  di dalam contoh payload maupun nilai Idempotency-Key. Pakai
  domain example.com dan nilai placeholder.
- Setiap JSON Schema objek wajib menyertakan required dan
  "additionalProperties": false, serta dilengkapi validasi server
  untuk batas panjang string dan aturan bisnis.
- Jangan menyimpan kunci idempotency bila validasi payload gagal
  (400/422); kembalikan 409 Conflict bila kunci lama dipakai ulang
  dengan payload berbeda.
- Jangan mengarang hasil eksekusi. Minta saya menjalankan uji
  lokal bila kamu tidak punya akses terminal.
- Kerjakan satu tahap per giliran dan tunggu "lanjut".

MODE (bila kosong, pakai Pandu)
- Ketat: pakai contoh artikel apa adanya, satu tahap per giliran.
- Pandu: sesuaikan endpoint ke aksi tulis saya dan jelaskan
  perbedaannya.
- Cepat: gabungkan tahap 0 dan 1 dalam satu giliran, lalu lanjut
  satu tahap per giliran.

Tahap (sesuai urutan artikel):
0. Pisahkan daftar endpoint saya menjadi aksi baca (aman) dan aksi
   tulis/eksternal.
1. Susun tabel metode HTTP dan kode status (200, 201, 400, 409,
   422) untuk aksi tulis utama.
2. Tulis JSON Schema ketat dan validator sisi server tanpa
   dependensi berat.
3. Rancang contoh permintaan curl dengan Idempotency-Key dan kode
   penyimpanan kunci + sidik jari hash payload.
4. Susun uji lokal 4 kasus (422 field asing, 201 pertama, 200
   replay aman, dan 409 konflik payload).

Akhiri dengan status tiap tahap (lolos, perlu perbaikan, atau
belum diuji) dan catatan bagian mana yang harus dipindah ke
database permanen pada SD3.
```
:::
:::
:::tab key="fill" label="Isi sendiri"

Ganti setiap `[ISI: ...]` dengan nilaimu sendiri, lalu salin seluruh blok di bawah sebagai pesan pertama ke agent pilihanmu. Isian yang kamu kosongkan atau jawab “tidak tahu” akan ditanyakan agent. Setelah menempel, berikan teks artikelnya ke agent. Baca setiap usulan sebelum menyetujuinya.

| Isian | Contoh | Boleh kosong? |
|---|---|---|
| Nama domain contoh | api.example.com | Tidak |
| Bahasa backend | Python (stdlib) | Tidak |
| Aksi tulis utama | POST /v1/tickets (buat tiket) | Tidak |
| Pemanggil API | web app + agent AI | Tidak |
| Penyimpanan kunci awal | in-memory (demo lokal) | Tidak |
| Masa simpan kunci | 24 jam | Tidak |
| Pengalaman saya | pemula | Tidak |
| MODE | Pandu | Tidak |

Jangan isi password, token, atau key di isian mana pun.

:::command title="Agent AI: tempel sebagai pesan pertama; bukan perintah shell"
```
Halo! Tolong bantu saya merancang dan meninjau kontrak API mengikuti
artikel: "Desain API, Kontrak Data, dan Idempotency untuk Agent AI".
Kita bekerja di folder proyek lokal saya, bukan di server produksi.

KONTEKS SAYA (ganti setiap [ISI: ...] sesuai proyekmu; jangan isi
API key, token, atau data pelanggan nyata)
- Nama domain contoh: [ISI: domain contoh, mis. api.example.com]
- Bahasa backend: [ISI: Python / TypeScript / Go / lainnya]
- Aksi tulis utama: [ISI: aksi tulis utama, mis. buat pesanan]
- Pemanggil API: [ISI: web / mobile / agent AI / webhook]
- Penyimpanan kunci awal: [ISI: in-memory / SQLite / PostgreSQL]
- Masa simpan kunci: [ISI: durasi simpan kunci, mis. 24 jam]
- Pengalaman saya: [ISI: pemula / menengah / mahir]
- MODE: [ISI: Ketat / Pandu / Cepat]

ATURAN TETAP (berlaku di semua mode)
- Tunjukkan perubahan berkas atau perintah lokal sebelum menulis
  dan tunggu konfirmasi saya. Jangan menyentuh VPS produksi.
- Jangan menaruh rahasia, API key, email nyata, atau data pribadi
  di dalam contoh payload maupun nilai Idempotency-Key. Pakai
  domain example.com dan nilai placeholder.
- Setiap JSON Schema objek wajib menyertakan required dan
  "additionalProperties": false, serta dilengkapi validasi server
  untuk batas panjang string dan aturan bisnis.
- Jangan menyimpan kunci idempotency bila validasi payload gagal
  (400/422); kembalikan 409 Conflict bila kunci lama dipakai ulang
  dengan payload berbeda.
- Jangan mengarang hasil eksekusi. Minta saya menjalankan uji
  lokal bila kamu tidak punya akses terminal.
- Kerjakan satu tahap per giliran dan tunggu "lanjut".

MODE (bila kosong, pakai Pandu)
- Ketat: pakai contoh artikel apa adanya, satu tahap per giliran.
- Pandu: sesuaikan endpoint ke aksi tulis saya dan jelaskan
  perbedaannya.
- Cepat: gabungkan tahap 0 dan 1 dalam satu giliran, lalu lanjut
  satu tahap per giliran.

Tahap (sesuai urutan artikel):
0. Pisahkan daftar endpoint saya menjadi aksi baca (aman) dan aksi
   tulis/eksternal.
1. Susun tabel metode HTTP dan kode status (200, 201, 400, 409,
   422) untuk aksi tulis utama.
2. Tulis JSON Schema ketat dan validator sisi server tanpa
   dependensi berat.
3. Rancang contoh permintaan curl dengan Idempotency-Key dan kode
   penyimpanan kunci + sidik jari hash payload.
4. Susun uji lokal 4 kasus (422 field asing, 201 pertama, 200
   replay aman, dan 409 konflik payload).

Akhiri dengan status tiap tahap (lolos, perlu perbaikan, atau
belum diuji) dan catatan bagian mana yang harus dipindah ke
database permanen pada SD3.
```
:::
:::
:::

:::success
agent memulai tahap rancangan pertama dan mematuhi aturan dalam prompt.
:::

## Sumber dan tanggal tinjauan {#s8}

Sumber resmi yang dirujuk, dicek 9 Desember 2026.

- RFC Editor: [RFC](https://www.rfc-editor.org/rfc/rfc9110.html).
- MDN Web Docs: [dokumentasi](https://developer.mozilla.org/en-US/docs/Glossary/Idempotent).
- JSON Schema Docs: [dokumentasi](https://json-schema.org/overview/what-is-jsonschema), [dokumentasi](https://json-schema.org/understanding-json-schema/reference/object).
- Google AI for Developers: [dokumentasi](https://ai.google.dev/gemini-api/docs/structured-output).
- Stripe API Documentation: [dokumentasi](https://docs.stripe.com/api/idempotent_requests).
- RFC Editor: [RFC](https://www.rfc-editor.org/rfc/rfc2606), [RFC](https://www.rfc-editor.org/rfc/rfc5737).

## Tanya jawab {#s9}

:::faq
? Apa itu idempotency key dan mengapa sangat penting saat agent AI memanggil API?
Idempotency key adalah pengenal unik buatan klien, misalnya UUID acak pada header `Idempotency-Key`, yang disimpan server untuk mengenali pengiriman ulang permintaan `POST` yang sama. Saat jaringan putus atau agent AI mengulang pemanggilan tool, server mengembalikan hasil permintaan pertama sehingga pembayaran, email, atau tiket tidak dibuat dua kali.

? Mengapa output model AI tetap harus divalidasi di server meski sudah memakai JSON Schema?
Dokumentasi Gemini API mencatat bahwa mode structured output hanya menegakkan sebagian spesifikasi JSON Schema dan mengabaikan aturan seperti `minLength`, `maxLength`, atau `uniqueItems` saat generasi token. Selain itu, JSON yang valid secara sintaks tetap bisa berisi nilai bisnis yang salah, sehingga server wajib memvalidasi ulang sebelum menjalankan aksi.

? Kapan sebaiknya mengembalikan kode status HTTP `400`, `422`, atau `409`?
Menurut RFC 9110, gunakan `400 Bad Request` saat format permintaan rusak seperti JSON tidak bisa diurai. Gunakan `422 Unprocessable Content` saat sintaks JSON benar tetapi melanggar aturan isi atau validasi. Gunakan `409 Conflict` saat permintaan bentrok dengan status sumber daya, misalnya kunci idempotency dipakai ulang untuk payload berbeda.

? Apakah permintaan `GET` dan `DELETE` juga perlu diberi header `Idempotency-Key`?
Tidak perlu. RFC 9110 dan dokumentasi Stripe menjelaskan bahwa metode aman seperti `GET` serta metode `PUT` dan `DELETE` sudah bersifat idempoten menurut definisi HTTP. Fokuskan `Idempotency-Key` pada endpoint `POST` atau aksi yang membuat sumber daya baru dan memicu efek samping nyata di sistem luar.
:::
