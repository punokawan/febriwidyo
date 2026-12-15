# Template blog febriwidyo (contoh)

Contoh kerangka bersama untuk artikel dan halaman serial. Satu template, isi per artikel berbeda.

- `src/templates/article.js`: kerangka halaman artikel (root, id/, en/).
- `src/templates/series.js`: kerangka halaman serial.
- `src/partials/`: potongan bersama (header, footer, gaya, skrip).
- `src/content/<slug>.json` + `src/content/<slug>/*.body.html`: isi yang berbeda per artikel.
- `src/content/series/series-a.json`, `src/series.json`: data Serial A.

Semua artikel dan serial live di blog/ (kecuali yang tercantum di bagian "Belum dikonversi") dibangun dari template ini.
Pembanding: `node template/tools/eqcheck.js <repo>` (SAMA = byte sama, URUTAN-HEAD = isi sama, hanya urutan/indentasi tag head beda).

## Bangun

```sh
node template/tools/build.js
```

Hasil ada di `template/out/blog/`, lalu disalin ke `blog/`.
Isi halaman sama dengan versi live; perbedaannya hanya urutan dan indentasi tag di head.

## Cara menambah artikel atau serial baru

Catatan jujur: template v2 saat ini lahir dari ekstraksi halaman live, jadi sebagian isi artikel masih berupa potongan HTML isi (body). Penulis tidak menulis halaman utuh, hanya berkas di bawah ini. Kerangka halaman (head, nav, hero, kartu lanjut baca, pager, footer, skrip bahasa) selalu dari template.

### Berkas yang diisi per artikel
1. `src/content/<slug>.json`: data artikel (satu berkas untuk ID dan EN): `slug`, `date`, `hero`, `ogImage`, `ogAlt`, `moreRead` (kartu lanjut baca) dan `editions`. Tiap edisi (`root` = halaman gabungan, `page` = halaman id/ dan en/) punya blok `en` dan `id` berisi: `cat`, `title`, `desc`, `readMin`, `heroAlt`, `toc`, `cta`, `cardCats`, dan `faq` (daftar tanya/jawab untuk JSON-LD).
2. Isi artikel adalah DUA berkas terpisah per bahasa dan per edisi, dirujuk dari json: `src/content/<slug>/page.id.body.html`, `page.en.body.html`, `root.id.body.html`, `root.en.body.html`. ID dan EN bukan satu berkas: judul/meta ada di json, paragraf ada di berkas body per bahasa.
3. Daftarkan slug di `src/series.json` (urutan di dalam serial menentukan kode A1, A2, dan pager).

Contoh: artikel baru `contoh-artikel` di Serial A butuh `src/content/contoh-artikel.json`, `src/content/contoh-artikel/page.id.body.html`, `page.en.body.html` (dan dua berkas root), lalu entri slug di `series.json`.

### Otomatis oleh template atau ditulis penulis
| Bagian | Dari mana |
|---|---|
| Head (title, meta, canonical, hreflang, og), nav, hero, byline, daftar isi (toc), CTA, kartu "lanjut baca", pager serial, footer, skrip bahasa | Otomatis dari json |
| JSON-LD (BlogPosting, BreadcrumbList, FAQPage) | Otomatis; FAQPage dari `faq` di json (q dan a ditulis penulis) |
| Kotak "Sebelum mulai" (`<div class="prereq">`) | Ditulis penulis di berkas body |
| Diagram SVG bernomor (`<figure class="inline-fig">`) | Ditulis penulis di berkas body |
| FAQ yang tampil (`<div class="faq-item">`) | Ditulis penulis di body (isinya harus sama dengan `faq` di json) |

Catatan: FAQ tampil dan FAQ JSON-LD saat ini ditulis dua kali; menyatukannya adalah perbaikan lanjutan yang belum dikerjakan.

### Perintah build
```sh
node template/tools/build.js
```
Hasil: `template/out/blog/<slug>/{index.html,id/index.html,en/index.html}`.

## Status konversi
Semua artikel dan serial live (A1 sampai A9, SD1 sampai SD8, F12, F10, ai-recap-2026, serial A, B, F, M) sudah lewat template. Serial B, F, M memakai `src/templates/series-lite.js` dan data `src/content/series/<slug>.json` (diekstrak dengan `tools/extract-series2.js`).
Halaman non-artikel yang dilewati: indeks blog, glosarium, start-here, feed.xml, series-covers, tab Posts dan Serial.
