---
title: Server MCP Read-Only untuk Tanya Laporan Penjualan di SQLite Lokal dengan Aman
lead: Buat server MCP hanya-baca untuk bertanya soal laporan penjualan di SQLite lokal, dengan mode baca saja dan tanpa SQL bebas.
heroAlt: Server mini koral bergembok emas mengalirkan data lewat pipa kaca koral searah ke grafik batang naik, dengan robot kecil membaca map dan keping berbentuk mata di depannya.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Serial K selesai
nextText: Kamu sudah melewati sepuluh resep praktis. Mulai lagi dari K1 bila ingin mencoba yang lain.
nextBtn: Kembali ke K1
nextHref: slug:usulan-k1
---

:::quick
## Ringkasan cepat

1. Buka database dalam mode baca saja, dan sediakan beberapa alat tetap, bukan kolom SQL bebas.
2. Pakai SDK MCP v2: paket @modelcontextprotocol/server (TypeScript) atau kelas MCPServer (Python).
3. Parameter dari model selalu lewat parameter terikat, tidak pernah ditempel ke teks SQL.
:::

Server MCP memberi model akses ke datamu. Karena itu rancang sesempit mungkin: hanya-baca, alat terbatas, tanpa SQL bebas. Nomor versi SDK di bawah dicek pada 20 Des 2026 dan cepat berubah, jadi cek README resmi sebelum memasang.

## SDK MCP v2 {#s1}

Menurut README typescript-sdk (dicek 20 Des 2026), cabang main adalah v2, rilis stabil, dengan paket @modelcontextprotocol/server dan @modelcontextprotocol/client, mengikuti spesifikasi MCP 2026-07-28. Versi v2 dirilis pada 27 Jul 2026, dan rilis terbaru yang dicek adalah v2.6.0 (17 Des 2026). Versi v1.x (paket @modelcontextprotocol/sdk) tetap mendapat perbaikan keamanan minimal enam bulan sejak v2.

Untuk Python, rilis terbaru SDK yang dicek adalah v2.4.0 (18 Des 2026) yang memakai kelas MCPServer (from mcp.server import MCPServer) dan dipasang dengan uv add "mcp[cli]".

![Dua kotak porselen berlabel Client dan Server dihubungkan satu pipa kaca, dengan panah emas kecil di atas pipa menuju Server.](resep10-2.webp)

## Hanya-baca dan tanpa SQL bebas {#s2}

Buka SQLite dalam mode baca saja. Contoh dengan Python:

```python
import sqlite3
conn = sqlite3.connect("file:sales.db?mode=ro", uri=True)
total = conn.execute(
    "SELECT SUM(amount) FROM sales WHERE month = ?", (month,)
).fetchone()[0]
```

Lalu sediakan beberapa alat tetap, misalnya "total penjualan per bulan" dan "lima produk teratas", masing-masing dengan kueri yang sudah kamu tulis. Model hanya memilih alat dan mengisi parameter. Ia tidak menulis SQL. Parameter selalu lewat tanda tanya (?), bukan digabung ke teks.

![Server mini berlabel Read-only dengan gembok emas, dua kartu alat berlabel Fixed tools, dan satu kartu dicoret berlabel No free SQL.](resep10-3.webp)

## Cara memeriksa servermu {#s3}

1. Coba tulis ke database lewat koneksi server dan pastikan gagal.
2. Kirim parameter berisi tanda kutip atau perintah SQL, lalu pastikan diperlakukan sebagai teks biasa.
3. Pastikan tidak ada alat yang menerima SQL mentah.
4. Cek versi SDK terhadap README resmi.

![Pintu server berlengkung berlabel Server: kartu Write ditolak di pagar dengan tanda silang berlabel Blocked, sedangkan kartu Read lolos dengan tanda centang berlabel OK.](resep10-4.webp)

## Catatan yang mengubah keputusan {#s4}

- Versi SDK berubah cepat. Cek README sebelum memasang.
- Data penjualan bisa rahasia. Batasi kolom yang diekspos oleh tiap alat.

## Sumber dan atribusi {#s5}

Dokumentasi resmi (dicek 20 Des 2026).

- [github.com/modelcontextprotocol/typescript-sdk](https://github.com/modelcontextprotocol/typescript-sdk)
- [github.com/modelcontextprotocol/python-sdk](https://github.com/modelcontextprotocol/python-sdk)
- [SQLite: URI dan mode](https://www.sqlite.org/uri.html)
- [Python: dokumentasi modul sqlite3](https://docs.python.org/3/library/sqlite3.html)

## Tanya jawab {#faq}

:::faq
? Paket mana yang dipakai untuk server MCP TypeScript?
Pakai @modelcontextprotocol/server pada SDK v2, dan @modelcontextprotocol/client untuk sisi klien. Paket lama @modelcontextprotocol/sdk adalah v1.x, yang masih menerima perbaikan keamanan minimal enam bulan sejak v2 (dicek 20 Des 2026).
? Mengapa tidak memberi model akses SQL bebas?
SQL bebas membuka risiko membaca tabel yang tidak perlu dan menguras sumber daya. Dengan alat tetap, model hanya memilih alat dan mengisi parameter, jadi ruang geraknya sempit dan mudah kamu periksa.
? Bagaimana memastikan database tidak bisa diubah?
Buka dengan mode baca saja, misalnya URI file:sales.db?mode=ro, lalu coba tulis dan pastikan gagal. Beri juga akun sistem yang menjalankan server hanya izin baca pada berkas database.
? Apa risikonya menempel parameter ke teks SQL?
Itu membuka celah injeksi SQL. Selalu pakai parameter terikat dengan tanda tanya, sehingga nilai dari model diperlakukan sebagai data, bukan sebagai bagian perintah SQL.
:::
