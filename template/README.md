# Template blog febriwidyo (v3: satu kerangka + komponen)

Satu kerangka halaman, isi halaman dirakit dari daftar komponen. Penulis tidak menulis halaman utuh: hanya data (json) dan isi artikel (potongan HTML per bahasa).

```
src/templates/page.js     kerangka tunggal: head, kepala situs + tombol bahasa, <main>, footer, skrip
src/components/<nama>.js  komponen (satu berkas satu komponen); awalan "_" = pembantu, bukan komponen
src/partials/             potongan statis bersama (gaya, skrip)
src/content/<slug>.json   data artikel (juga stub, review, roadmap), kolom status: draft atau published; isi artikel di src/content/<slug>/*.body.html
src/content/series/*.json data halaman serial (kolom status juga); semua serial, draft dan published
src/series.json           daftar semua serial: urutan artikel, kode A1, A2, dst (build live menyaring yang published)
src/i18n.json             teks antarmuka per bahasa
tools/build.js            bangun semua halaman ke out/blog/
tools/eqcheck.js          bandingkan out/ dengan repo
```

## Bangun dan cek

```sh
node template/tools/build.js                 # hasil: template/out/blog/<slug>/{index,id/index,en/index}.html
node template/tools/eqcheck.js <jalur repo>  # SAMA = byte sama, URUTAN-HEAD = hanya urutan/indentasi head, BEDA = ada perubahan
```

Hasil build disalin ke `blog/`. Tanpa dependensi (node polos). Per 15 Des 2026, ke-72 halaman live hasil build SAMA byte demi byte dengan master 155952c.

## Kerangka dan komponen

Kerangka (`page.js`) selalu membuat: `<head>` (charset, viewport, theme-color, lalu bagian head dari komponen), kepala situs dan tombol bahasa (`header`), `<main>`, footer, skrip pengalih bahasa (`lang-script`). Semua di antara `<main>` dan `</main>` berasal dari `components` di data tiap edisi (`root` = halaman gabungan, `page` = halaman id/ dan en/ untuk artikel; `root`, `id`, `en` untuk serial).

Contoh daftar (artikel):

```json
"components": ["meta-article", "hero",
  { "post-layout": ["toc", { "prose": ["body", "faq", "pager"] }, "aside"] },
  "related", "checklist", "pm", "sec"]
```

Item berupa nama, atau objek `{pembungkus: [anak...]}`. Pembungkus menerima HTML anak-anaknya.

| Komponen | Fungsi | Data yang dibaca |
|---|---|---|
| `meta-article` | head artikel: title, canonical, hreflang, og, twitter, JSON-LD (BlogPosting, FAQPage, BreadcrumbList dibuat dari data) | `ed.head.<bahasa>`, `title`, `faq` |
| `meta-collection` | head halaman serial (CollectionPage) | `ed.head` |
| `hero` | breadcrumb, kicker, judul, lead, byline, gambar | `title`, `desc`, `cat`, `heroAlt`, `readMin` |
| `post-layout`, `prose`, `shell` | pembungkus tata letak | (anak) |
| `toc` | daftar isi | `toc` |
| `body` | isi artikel; penanda `{{nama}}` diganti keluaran komponen bernama itu | berkas body |
| `faq` | daftar FAQ yang tampil dan simpul FAQPage JSON-LD dari satu data | `ed.faq` |
| `pager` | pager sebelum/sesudah + baris "Bagian x dari y" | `series.json` |
| `aside` | kotak CTA, kartu serial, kartu bagikan (+ skripnya) | `cta` |
| `related` | kartu "Baca lagi" (+ kartu glosarium bila `glos` diisi) | `moreRead` |
| `checklist`, `pm`, `sec`, `slider-script` | hanya skrip (kotak centang, penanda progres, bagian aman, slider) | `pmKey` untuk `pm` |
| `series-hero`, `carousel`, `start`, `route`, `cards`, `updated` | bagian halaman serial; semuanya opsional, ambil yang perlu | blok bahasa di json serial |
| `preview` | mode pratinjau: noindex,nofollow, font, satu banner Draf, tanda Draf di footer | (tanpa data) |

Menghilangkan bagian = menghapus namanya dari daftar (mis. serial tanpa carousel tidak menulis `carousel`). Satu jenis halaman serial dipakai Serial A (dengan carousel) dan B/F/M (tanpa).

## Cara menambah artikel baru

Contoh: artikel `contoh-artikel` di Serial A.

1. `src/content/contoh-artikel.json` (satu data untuk ID dan EN): `slug`, `kind: "article"`, `date`, `hero`, `ogImage`, `ogAlt`, `moreRead` (slug kartu lanjut baca), lalu `editions.root` dan `editions.page`. Tiap edisi berisi `components`, `head.<bahasa>` (title, desc, og, twitter, `ld`), blok `en` dan `id` (`cat`, `title`, `desc`, `readMin`, `heroAlt`, `toc`, `cta`, `cardCats`, `body`) dan `faq`. Salin json artikel yang mirip (mis. `secure-your-first-vps.json`) lalu ganti isinya.
2. Isi artikel: DUA berkas terpisah per bahasa untuk tiap edisi, dirujuk dari `body` di json: `src/content/contoh-artikel/page.id.body.html`, `page.en.body.html`, `root.id.body.html`, `root.en.body.html`. Jadi data (judul, meta, FAQ) satu berkas json, tetapi paragraf ID dan EN berkas terpisah.
3. Daftarkan slug di `src/series.json` (urutan menentukan kode A1, A2, dan pager). Tambahkan `"status": "draft"` di json artikel; terbit = ubah ke `"published"` (lihat "Status dan cara menerbitkan").
4. `node template/tools/build.js`, lalu `eqcheck.js` dan buka halamannya.

Serial baru: salin `src/content/series/series-b...json` (tanpa carousel) atau `series-a.json` (dengan carousel), isi per edisi (`root`, `id`, `en`) dan per bahasa (`id`, `en`), dan daftarkan di `src/series.json`.

### Otomatis atau ditulis penulis

| Bagian | Dari mana |
|---|---|
| Head, kepala situs, tombol bahasa, hero, byline, daftar isi, CTA, kartu "Baca lagi", pager, footer, skrip bahasa | Otomatis dari data |
| JSON-LD BlogPosting dan BreadcrumbList | Otomatis dari judul, deskripsi, tanggal di data |
| FAQ yang tampil dan FAQ JSON-LD | Otomatis dari satu data `faq`: tulis `q` dan `a` sekali (HTML boleh, mis. `<code>`), taruh penanda `{{faq}}` di isi artikel di tempat FAQ muncul; JSON-LD memakai teks polos dari data yang sama |
| Kotak "Sebelum mulai" (`<div class="prereq">`) | Ditulis penulis di isi artikel (belum jadi komponen) |
| Diagram SVG bernomor (`<figure class="inline-fig">`) | Ditulis penulis di isi artikel (belum jadi komponen) |
| Kotak centang daftar periksa | Penulis menulis kotaknya di isi; skripnya dari komponen `checklist` |

## Status dan cara menerbitkan

Satu berkas data per artikel (`src/content/<slug>.json`) dan per halaman serial (`src/content/series/<slug>.json`), dengan kolom `status`: `"draft"` atau `"published"`. Tidak ada salinan kedua.

- `node tools/build.js` (live) hanya memakai `published`: halaman, kartu di indeks (tab Posts), slide di tab Serial, pager, hitungan "x bagian, y terbit", feed.xml. Serial hanya ikut bila halaman serialnya `published`; daftar artikel di `series.json` disaring ke yang `published`.
- `node tools/build.js --preview` memakai semuanya. Artikel `published` yang punya kolom `preview` memakai data live yang digabung dengan revisi itu (objek digabung per kunci, larik dan nilai lain diganti, `null` menghapus kunci; berkas isi khusus pratinjau ada di `src/content/<slug>/pv/`). Artikel `published` tanpa `preview` tidak dibangun ulang di pratinjau.
- Urutan terbaru dulu: tanggal `date` menurun; tanggal sama mengikuti daftar `order` di `src/site.json`.

**Menerbitkan artikel draf:** (1) ubah `status` jadi `"published"` dan isi `date` dengan tanggal terbit; (2) bila artikel punya kartu di indeks live, kartunya sudah ada di `src/site/index-live.json` (kartu dan slide draf disimpan di sana dan disaring oleh status); (3) `node tools/build.js` dan baca peringatan "tautan ke halaman belum published"; (4) cek `kicker`, `relatedRaw`, dan kartu terkait: lencana Draf di kicker, "Perkiraan terbit", dan lencana kartu otomatis dibuang di build live, tetapi HTML mentah (`relatedRaw`, `heroFigure`) dan teks serial yang ditulis tangan (kartu, `hasPart`, hitungan di halaman serial) tidak berubah sendiri. Komponen `preview` dibuang otomatis di build live.

Belum satu sumber (langkah berikutnya): indeks pratinjau (`index-preview.json`, status kartu tertulis di HTML), tabel `review-konten` dan kartu `series-roadmap` (`st` ditulis tangan), start-here, glosarium, dan isi halaman serial (kartu, hasPart, kicker "x draf pratinjau"). Serial baru yang seluruhnya draf butuh blok serial sendiri di `index-live.json` saat diterbitkan.

## Aturan

Aturan arsitektur bersih blog (ditetapkan Baginda, 15 Des 2026; berlaku untuk semua yang mengubah blog):

1. Semua halaman blog live dan pratinjau dihasilkan dari `template/` (`build.js`, `--preview`). Dilarang menulis atau menyunting HTML tangan di `blog/` atau `preview/blog/`.
2. Satu sumber data per artikel dan seri dengan status `draft` atau `published`. Terbit = ubah status, bukan salin data.
3. Gambar halaman memakai webp ukuran wajar; PNG asli besar tidak masuk repo.
4. Edisi akar artikel `blog/<slug>/` hanya pengalihan ke `id/`: canonical `id/`, meta refresh 0, tag og dan twitter tetap, tautan manual, tanpa noindex; sitemap dan tautan internal langsung ke `id/` atau `en/`, x-default ke `id/`. **Berlaku setelah langkah 4.**
5. Hasil build di-commit hanya bila build ulang dari sumber commit itu byte sama (md5). **Pengecekan otomatis di GitHub Actions berlaku setelah langkah 3**; sebelum itu cek md5 manual.
6. Tidak menambah flag kompatibilitas, partial bernama hash, body ganda, atau skrip sekali pakai.
7. Tiap deploy ikut checklist deploy blog (review-konten pratinjau, tab Posts, tab Serial; 200 dan md5 sama di dua host, tautan 200, tanpa tanda pisah panjang).

Butir 2 berlaku penuh sejak langkah 1 ini. Butir 3 dan 6 sudah berlaku; sisa pelanggarannya (body ganda, flag lama, partial ber-hash, skrip `tools/extract-*`) dibereskan di langkah berikutnya.

## Cara membuat komponen baru

Tambah satu berkas `src/components/<nama>.js`, lalu tulis `"<nama>"` di `components` halaman yang memakainya. Kerangka tidak diubah.

```js
'use strict';
module.exports = {
  // bagian <main>: d = data blok bahasa, l = bahasa, ctx = konteks, inner = HTML anak (untuk pembungkus)
  render(d, l, ctx, inner) { return '<p>' + d.catatan + '</p>\n'; },
  // opsional: baris tambahan untuk <head> (array string), HTML tepat setelah <body>, skrip sebelum </body>
  head(ctx) { return []; },
  bodyStart(ctx) { return ''; },
  script(ctx) { return ''; },
  // opsional: inline = true bila hanya dirender lewat penanda {{nama}} di isi artikel
};
```

`ctx`: `kind`, `page` (data halaman), `ed` (data edisi), `edition` (`root`/`id`/`en`), `sub` (id/ atau en/), `url`, `rootUrl`, `global` (daftar serial, semua artikel), `shift(html)` dan `sh(url)` (ubah alamat relatif bentuk root ke bentuk id/ en/), `component(nama)`. Urutan head dan skrip mengikuti urutan nama di `components`.

## Drift yang dipertahankan

Perbedaan antar halaman live (label kategori, bentuk JSON-LD, varian skrip bahasa, FAQ JSON-LD A1 versi ID berbahasa Inggris, dll.) tetap ada karena hasil build harus sama dengan live; semuanya tersimpan sebagai data per edisi (mis. `langScript`, `faqId`, `ld.faqLang`), bukan di kerangka. Daftar lengkap ada di laporan tim; penyeragamannya menunggu keputusan Baginda.

JSON-LD ai-recap-2026 masih ditulis tangan (`ld.raw`); hanya daftar FAQ-nya yang diambil dari data `faq`. JSON-LD halaman serial (CollectionPage) disimpan sebagai teks di `head.ld`.

## Halaman situs (indeks, glosarium, start-here, feed, llms.txt)

Dibangun oleh `src/templates/site.js` dan `src/templates/index.js`; datanya di `src/site.json` dan `src/site/*.json`. Tidak ada HTML utuh yang ditulis tangan.

| Halaman | Data | Diturunkan otomatis |
|---|---|---|
| `blog/`, `blog/id/`, `blog/en/` (indeks, tab Posts dan Serial) | `src/site/index-live.json` | judul, deskripsi, menit baca, tanggal, label "Serial X · n/N" (dari artikel dan `series.json`), hitungan tab, chip kategori, hasil "x artikel", teks "x bagian, y terbit", lebar bar, JSON-LD ItemList |
| `preview/blog/` (indeks pratinjau) | `src/site/index-preview.json` | label serial, judul dan deskripsi (bila sama dengan data artikel), teks "x bagian, y terbit, z draf pratinjau, w usulan", lebar bar, hitungan tab, chip, kicker "x terbit, y draf, z usulan" dari status kartu |
| glosarium (live dan pratinjau) | `src/site/glosarium-*.json` | halaman pengalihan Serial A |
| start-here | `src/site/start-here.json` | (isi ditulis di data) |
| feed.xml dan llms.txt | `src/site.json` + data artikel | daftar item dari data artikel live |

Menambah artikel live ke indeks: tambahkan satu kartu di `index-live.json` (slug, kategori, tag, teks pencarian, gambar, tingkat, ringkasan hasil baca); judul, tanggal, label serial dan semua hitungan ikut dari data. Kartu pratinjau (Draf atau Usulan) ditulis sebagai HTML kartu di `index-preview.json`; token \u0005 (label serial), \u0006T dan \u0006D (judul, deskripsi) diganti otomatis. Berkas ekstraksi sekali pakai: `tools/extract-index.js`, `tools/extract-index-pv.js`, `tools/extract-glosarium*.js`, `tools/extract-starthere.js`.

Data serial E, G, H, I, K ada di `src/series.json` (`total`, `codes`, `articles` masih kosong); label "Serial G · 2/4" di halaman serialnya diturunkan dari `total` lewat `sTag: {"s":"G","n":2}` (tambahkan `"t":1` bila judul serial ikut di atribut title).

Di luar template: berkas aset (series-covers, proposal-img, gambar artikel) dan `blog-v3.css`, karena bukan halaman HTML.

## Mode pratinjau (preview/blog)

Halaman pratinjau dibangun dari data terpisah supaya penyuntingan pratinjau tidak mengganggu halaman live.

- Data: sama dengan live, di `src/content/<slug>.json` dan `src/content/<slug>/*.body.html`. Artikel `draft` hanya tampil di pratinjau. Artikel `published` yang punya revisi pratinjau menyimpannya di kolom `preview` (lihat "Status dan cara menerbitkan").
- Build: `node tools/build.js --preview` menulis ke `out/preview/blog/<slug>/{,id/,en/}index.html`. Tanpa `--preview`, hanya halaman `published` yang dibangun (`out/blog/`).
- Komponen `preview` (taruh di `components` paling depan): satu meta `robots noindex,nofollow`, tautan font Google, SATU banner Draf di awal body, dan tanda "Draf · pratinjau · tidak diindeks" di footer. Semua otomatis, tanpa pilihan banner, robots, atau jalur aset: semua halaman pratinjau seragam (og:url dan og:image selalu ada, jalur aset sama dengan live, akhiran tautan kartu mengikuti bahasa edisi: `cardSfx: true`).
- Pilihan per edisi di `ed.pv`: `noFonts` (tanpa tautan font) dan `png` (gambar kartu png). `noCanon` dan `noOgAlt` tetap tersedia untuk halaman yang memang tidak punya canonical atau og:image:alt.
- Artikel pratinjau tanpa gambar sampul sendiri memakai gambar hero yang tampil di halaman sebagai og:image.
- Pilihan lain yang dipakai halaman pratinjau: `art.heroFmt: "png"`, `art.bylineDate`, per bahasa `kicker` (termasuk lencana Draf), `dateText` (mis. "Perkiraan terbit ..."), `cardBadges`, `cardImgs`, `cardImgSrc` (sampul kartu penuh `{src, w, h}` dari folder blog, dipakai bila target belum punya `ogImage`, mis. draf proposal; target boleh halaman stub), `cardTitles`, `cardCats`, `pagerTitles`, `nextSoon`, `nextOverride`; per edisi `cardSfx: "l"`, `sideEd`, `sideLineBlk`, `glosEd`, `serLinkUp`, `sideSep`. Awalan `+` pada entri `ed.styles` menempelkan gaya ke baris sebelumnya tanpa baris baru.
- `tools/extract-preview.js <repo> <slug...>`: alat sekali pakai untuk mengisi data pratinjau dari HTML yang sudah ada. Setelah data ada, sunting data dan isi, bukan HTML hasil build. `tools/pvdiff.js <repo> [filter]` meringkas beda hasil build dan berkas di repo.
- Cek: `node tools/eqcheck.js <repo> preview/` (SAMA, URUTAN-HEAD, atau BEDA terhadap berkas pratinjau di repo).

### Opsi artikel pratinjau generasi lama (keluarga b)

Artikel pratinjau yang lebih tua punya bentuk berbeda dari live. Perbedaannya ditampung sebagai opsi data per edisi (`ed.<opsi>`), bukan cabang template:

- `langs`, `defLang`, `htmlLang`: bahasa berkas, bahasa blok yang tampil, dan `<html lang>` root.
- `heroFigure`, `relatedRaw`: potongan HTML mentah untuk hero dan kartu terkait (tanpa tabel gambar).
- `blkGap`, `pagerRootSfx`, `toggle` / `toggleL`: spasi antarblok, akhiran tautan pager di root, alamat tombol bahasa.
- `canon`, `xDef`, `comments`, `noTime`, `bylineExtra`, `navAria`, `sideSolo`: kanonik, x-default, komentar head, tanpa jam, tambahan byline, label navigasi, kartu samping tunggal.
- `langScript: "none"`, `rootFixed`, `fromLocDup`: varian skrip bahasa.
- `shareVar` / `shareScriptVar`: varian partial berbagi (dibuat otomatis oleh ekstraktor di `src/partials/`).
- `cfgDesc`, `cfgTitle`, `cfgFaqId`: nilai config bahasa yang beda dari meta.
- `proseClose0`, `asideClose4`, `faqIndent`, `faqJoin0`, `faqOpenNl`, `faqCloseNl`: indentasi dan baris baru penutup/pemisah.
- Komponen `dg`: skrip diagram `.dg` (hanya skrip).
- Seri pratinjau (C, D, J, L, tambahan F) ada di `src/series.json` bersama serial live (build live menyaring artikel dan serial yang belum published).

Opsi ini mencatat drift apa adanya. Penyeragaman dilakukan di paket terpisah.

### Serial draf (keluarga c)

11 serial draf (`series-*` yang hanya ada di pratinjau) memakai jenis `series` dengan opsi: `skipRoot: true` (hanya id/ dan en/), `mainCls` (kelas `<main>`), `facts` (baris fakta di hero), komponen `series-cover`, `start`, `route` (tiap jalur boleh punya `fork`), `cards-draft` (kartu Draf atau Usulan), `head.noCanon`, `head.tQuoted` (kunci skrip bahasa bertanda kutip), dan `pv.banner: "line"`. Data diisi dengan `tools/extract-series-preview.js <repo> <slug...>` (sekali pakai), ditulis ke `src/preview/<slug>.json`.

### Artikel stub (keluarga c)

8 artikel stub (satu bahasa per berkas, tanpa halaman root) memakai jenis `stub` (`src/templates/stub.js`, data `src/content/<slug>.json` dengan `kind: "stub"`, `status: "draft"`). Per bahasa data memuat judul, deskripsi, kicker, tanggal, hero, daftar isi, pager, kartu seri, dan FAQ (satu sumber: FAQ yang tampil dan FAQ JSON-LD). Isi artikel ada di `src/preview/<slug>/<bahasa>.body.html` dengan penanda `{{faq}}`. Bagian yang tetap ada di `src/partials/stub-*.html`. Alat sekali pakai: `tools/extract-stub.js <repo> <slug...>`.

Status: 20 artikel pratinjau yang juga live, 19 artikel pratinjau lain (keluarga b), 11 serial draf dan 8 artikel stub sudah lewat template. Belum: pratinjau Serial A dan D (salinan lama dari halaman live dengan banyak beda struktur), `review-konten`, `series-roadmap` (halaman daftar yang ditulis tangan).

### Serial pratinjau turunan dari data live (derive)

Pratinjau Serial A dan Serial D tidak punya data sendiri. berkas serial live (`src/content/series/<berkas>.json`) cukup punya kolom
`"preview": {"derive": {"noCanon": true, "png": true}}`. Build menyalin data serial live
dengan slug yang sama, menyisipkan komponen `preview` (banner Draf, noindex, footer Draf), dan `png:true` memakai gambar png
(folder pratinjau belum punya webp). Status dan urutan kartu mengikuti data live.

### review-konten dan series-roadmap (halaman daftar dari data)

- `src/content/review-konten.json` (jenis `review`) dan `src/content/series-roadmap.json` (jenis `roadmap`), keduanya `status: "draft"`.
- Kolom yang bisa diturunkan dari data artikel dan serial (judul ID/EN, kode serial, tanggal terbit, tautan pratinjau dan live,
  judul kartu roadmap, tautan kartu, label status) tidak perlu ditulis. Bila kolom ditulis di JSON, nilai itu menang
  (override), dipakai untuk teks yang memang sengaja berbeda dari data.
- Label serial ("Serial F · 3/14") diturunkan dari data serial: huruf, urutan artikel, dan kolom `total` (jumlah bagian RENCANA, bukan jumlah artikel yang sudah ada; bawaan = jumlah artikel). Baris tabel B tanpa artikel (kunci `g1`, `e1`, `resep-uc1`, dst.) tetap memakai label yang ditulis tangan. Serial M dan "Tanpa serial" memakai override.
- Tanggal tabel C ditulis sebagai override (tanggal yang tampil di halaman), karena tanggal di data artikel berbeda.
- Teks editorial (ringkasan, fakta, skor, level, jadwal, deskripsi kelompok) ditulis di JSON.
- Merapikan override: `node tools/build.js --preview --fit-review` atau `--fit-roadmap` (membuang nilai yang sama dengan turunan dan mencetak yang berbeda).
- Berkas ekstraksi sekali pakai: `tools/extract-review.js`, `tools/extract-roadmap.js`. Cek aset dan tautan: `node tools/assetcheck.js <repo> <filter>`.
