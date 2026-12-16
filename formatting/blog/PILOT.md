# Formatting blog febriwidyo (pilot A dan B, fase 1: semua yang live)

Dikerjakan oleh: IT Gatotkaca. Tanpa push. `template/`, `blog/`, `preview/blog/` tidak diubah (dicek dengan diff -rq terhadap isi dasar-formatting-9d69309.tgz: kosong).

## Fase 1 migrasi (16 Des 2026): semua yang live

Dikerjakan oleh: IT Gatotkaca. Dasar master 26fe703. Tanpa push. Semua halaman `blog/` live kini dibangun dari data ke `preview/formatting/blog/`: 20 artikel (17 A/B + ai-recap-2026, safe-api-key-habits-store-limit-rotate-leaked, secure-new-vps-10-minutes-ssh-firewall-updates), 4 seri (A, B, F, M) beserta series-covers/, start-here, glosarium, indeks id/ dan en/ (tab Posts dan tab Serial), feed.xml, pengalihan akar, dan sitemap-blog.xml (berkas terpisah, tidak menimpa sitemap.xml akar). 281 berkas.

Pola data baru:
- `data/index.json`: urutan 20 slug, featured, urutan seri, kategori, tag, tingkat, teks indeks. Per artikel, `idx` di meta.json (cat, level, tags, out, sTag; opsional `card` bila teks kartu indeks beda dari `card`, `catLabel`) dan `slide` (judul lembar slider). Per seri: `blurb`, `coverBadge`, `indexCover`. Layout posts.js dan series.js membangun tab dari data ini, bukan salinan.
- Seri sebagian terbit (F 14 bagian, M 1 bagian): `total` di series.json untuk jumlah penuh, `meta.code` bila kode bukan awalan+nomor (F12, F10, M0), larik `soon` untuk entri berikut yang belum terbit (muncul di pager dan simpul "segera" rute). Artikel yang belum live DILEWATI, bukan dibuat sebagai entri draft: paling sederhana, hitungan dan kartu sama dengan live. Fase 2 cukup menambah folder artikel dan memindahkan slug dari `soon` ke `articles`.
- `data/start-here.json` (judul diambil dari H1 artikel), `data/glosarium.json` (118 istilah per bahasa dengan `used` dan `ref`, rujukan R1 dst, sampul webp). Kartu glosarium Serial A menunjuk halaman pindah (stub "moved") seperti live.
- Pengalihan akar `<slug>/` dan `index.html`: canonical ke id/ live, meta refresh 0, og/twitter tetap, tautan manual, noindex hanya di pratinjau. Indeks blog id/ dan en/ memuat satu bahasa saja (seperti live), tombol bahasa berupa tautan.
- Kode: layouts posts, series, start-here, glossary, redirect, moved, feed; components page-head, index-cards; scripts index (filter, tab) dan glossary (cari). site.css tambah ~10 KB (indeks, tab, kartu seri, glosarium, sitasi); site.js tambah dua skrip.

Bukti:
- 17 artikel A/B dan 2 seri A/B: HTML byte sama dengan 26fe703 (diff -rq terhadap preview/formatting/blog: hanya assets/site.css dan assets/site.js berbeda, karena CSS dan skrip bersama bertambah).
- Build dua kali ke dua folder: md5 gabungan daftar md5 sama (281 berkas).
- check.js lolos (82 halaman, 3111 tautan internal, 1660 gambar dan aset, tanpa tanda pisah). Tanpa PNG di data dan hasil.
- compare.js ke live untuk SEMUA halaman live (indeks id/en, start-here, glosarium, 20 artikel, 4 seri): teks id dan en SAMA, urutan heading dan gambar SAMA, SEO SAMA (selisih disengaja di bawah). Rujukan glosarium (782 kata) SAMA. Feed: 40 butir, judul, tautan, guid, tanggal sama. Daftar alamat sitemap blog sama dengan live ditambah 6 (seri F, seri M, dan seri B system design).

Selisih disengaja fase 1 (tambahan dari tabel Selisih di bawah):
1. ai-recap-2026 halaman id live: blok en menulis "with a 11 December", data baru "with an 11" (salah ketik live dibetulkan).
2. JSON-LD ai-recap-2026: BlogPosting live tanpa alternativeHeadline, url, image; data baru menambah. BreadcrumbList live Blog > Rekap AI 2026 > judul, data baru Beranda > Blog > judul (struktur umum). FAQPage ditambah inLanguage dan url di artikel baru; artikel pilot A/B tetap tanpa url pada FAQPage.
3. M0 tanpa ldImage (seperti live); ai-recap ldImage jatuh ke og image.
4. Glosarium: sampul PNG live jadi webp (glosarium-hero-v1.webp); gambar baru semua webp.
5. start-here: judul diambil dari H1 artikel (satu sumber).
6. Indeks: atribut data-text (teks pencarian, tak terlihat) diturunkan dari judul, kartu, kategori, tingkat, dan tag; live menulisnya tangan dan tidak seragam. Hasil pencarian bisa sedikit lebih luas.
7. Feed: deskripsi secure-your-first-vps (id) mengikuti deskripsi halaman ("atau web"); live feed memakai lead ("bot, atau AI agent").
8. Sitemap: dibangkitkan dari data. lastmod memakai tanggal terbit atau ubah di data (live: tanggal tangan, beberapa beda); entri seri F, M, dan B system design ditambah (live belum memuatnya). Baru dipakai bila Baginda setuju menimpa sitemap.xml akar.
9. Halaman pratinjau pengalihan (akar dan indeks akar) membawa noindex; hreflang x-default tetap ke alamat live (fase 3 menggantinya ke id/ sesuai aturan 4).
10. Slider memakai id `sa-` yang dinormalkan per seri.

Belum diverifikasi: tampilan piksel dan tangkapan layar (browser server tidak bisa membuka localhost); perilaku skrip indeks (filter, tab) dan glosarium (cari) di browser (hanya cek sintaks dan check.js); tab Serial dan slider dibandingkan lewat teks dan struktur HTML, bukan tampilan.

## Hasil singkat (pilot A dan B)

Lanjutan (16 Des 2026): baris per artikel pindah ke meta.json, ada status draft/published (lihat Cara terbit), hasil build semua-terbit byte sama dengan sebelumnya (md5 gabungan d159dd379d797ece098b1cd8b1e0f5c4, 202 berkas).

17 artikel dan 2 seri dibangun dari data. Teks terlihat (id dan en) selisih 0 dibanding live, SEO setara (plus noindex), urutan heading dan gambar sama, build ulang byte sama, check.js lolos. Ada 8 kelompok selisih yang disengaja (bagian Selisih): satu selisih teks (tanda pisah) dan sisanya data live yang tidak konsisten.

## Struktur

```
formatting/blog/
  main/layouts/      blog-content.js, series-content.js
  main/components/   header, footer, hero, toc, body, command, success, checklist, faq, figure,
                     nextstep, pager, aside, related, card, lang-switch, head,
                     series-hero, series-cover, series-start, series-route
  main/lib/          md.js (parser Markdown sendiri, subset), util.js
  main/styles/       site.css (satu CSS global, variabel --accent*), favicon-green.svg
  main/scripts/      lang, sec, share, copy, checklist, pm, slider (digabung jadi satu assets/site.js)
  data/site.json     menu, teks antarmuka id/en, kategori, nama bulan
  data/contents/<slug>/  meta.json (status, kartu, rute, slide, start), id.md, en.md, *.webp
  data/series/A|B/series.json  urutan slug (articles), theme, judul dan teks bersama seri, cover (img/)
  main/layouts/      + posts, series, start-here, glossary, redirect, moved, feed
  data/index.json, start-here.json, glosarium.json, series/F|M|, contents/<slug>/idx
  tools/             build.js, check.js, compare.js (pembanding ke live), htmltree.js
out/preview/formatting/blog/   <slug>/{id,en}/index.html, <seri>/{id,en}/index.html, assets/ (satu salinan)
```

Alur: `node tools/build.js` lalu `node tools/check.js`. Pembanding ke live: `node tools/compare.js <blog live> <out> <slug>...`. Tanpa dependensi npm (parser Markdown dan pembaca HTML untuk alat ditulis sendiri). Satu paket npm (jsdom) dipakai hanya di luar deliverable untuk menguji skrip tombol; tidak ikut paket.

## Format isi (id.md dan en.md)

- Awal berkas: front matter satu baris per kolom (title, lead, heroAlt, kolom CTA, kolom langkah berikutnya; kolom opsional headTitle, headDesc, ogAlt, ctaKicker hanya bila berbeda dari bawaan).
- Teks: paragraf, `## judul {#s1}` (id jangkar tanpa awalan bahasa, `notoc` bila tidak masuk daftar isi), `###`, daftar, tabel pipa, `![alt](nama.webp)`.
- Sebaris: `kode`, **tebal**, *miring*, [teks](url). Tautan antarartikel: `slug:nama-slug` (dipetakan otomatis ke halaman pilot atau live).
- Blok: `:::command title="..."` + pagar kode (perintah + tombol salin), `:::success`, `:::checklist` (daftar `- `), `:::faq` (`? pertanyaan` lalu jawaban; sekaligus sumber JSON-LD FAQ), `:::tabs` dengan `:::tab key label` (prompt siap pakai dan isi sendiri), `:::quick`, `:::prereq`, `:::warn`, `:::diagram`. Atribut baris `{.why}`, `{.where}`, `{.snap}` di atas blok.
- Otomatis dari data: hero, byline, daftar isi, CTA samping, kartu seri, pager, sp-meta, Keep reading, JSON-LD (BlogPosting, FAQPage, BreadcrumbList, CollectionPage).

## Cara menambah artikel

1. Buat `data/contents/<slug>/` berisi meta.json, id.md, en.md, dan webp (`nama-800.webp`, `nama-1600.webp`). Salin meta.json artikel yang mirip dan ganti isinya. Selain kolom lama (series, date, cat, readMin, hero, seo, related, pmKey), meta.json memuat baris per artikel untuk halaman seri:
   - `status`: `draft` atau `published`.
   - `card`: ringkasan kartu per bahasa (`id`, `en`). Wajib.
   - `route`: `lane` (kunci jalur di series.json: main, opt, ai) dan `title` per bahasa. Hilangkan bila artikel tidak masuk peta urutan baca.
   - `slide` (hanya seri bergeser): `id`, `en`, dan `img` (nama dasar gambar lembar di `data/series/<huruf>/img/`).
   - `start`: `id` dan `en`, masing-masing `text` dan `detail`. Hanya bila artikel ini titik mulai di "Mulai dari mana?".
2. Tambahkan slug ke `articles` di `data/series/<huruf>/series.json` (urutan menentukan kode A1, SD3, pager, urutan kartu dan simpul jalur, dan "bagian x dari y"). Hanya itu yang berubah di series.json.
3. `node tools/build.js && node tools/check.js`.

Diuji: salinan data dengan satu folder artikel baru dan satu slug di `articles` dibangun dan lolos check.js (muncul sebagai SD9, bagian 9 dari 9, kartu, rute, JSON-LD seri).

## Cara menambah istilah glosarium

1. Istilah baru: tambah satu entri di `data/glosarium.json` pada `terms.id` dan satu pada `terms.en` (`id`, `sec`, `t`, `d`, dan `ref` bila ada). Pasangan ID dan EN memakai `id` yang sama. Bila `id` berbeda per bahasa, beri keduanya `"k"` yang sama (kunci bersama).
2. Hubungan ke artikel ada di artikel: di `data/contents/<slug>/meta.json` isi `"glosarium": ["id-istilah", ...]` (kunci istilah, minimal 1). Artikel sengaja tanpa istilah: `"glosarium": false`.
3. Daftar "Artikel penjelas" tiap istilah dibuat build dari field itu (urutan seri lalu bagian). Live hanya artikel terbit, `--preview` terbit dan draf. Jangan menulis `used` di glosarium.json.
4. `node tools/build.js && node tools/check.js` gagal bila: artikel terbit tanpa `glosarium`, kunci tidak ada di glosarium.json, atau istilah hanya ada di satu bahasa. Peringatan (tidak gagal): draf tanpa `glosarium` (hanya `--preview`) dan istilah yang tidak dipakai artikel mana pun.

## Cara terbit

Tiga langkah, dari `formatting/blog`:

1. **Ubah status** di `data/contents/<slug>/meta.json`: `"status": "draft"` jadi `"published"`. Artikel terbit wajib punya `"glosarium": [...]` (atau `false` bila sengaja). Seri tampil di live otomatis bila ada minimal 1 artikel terbit.
2. **`node tools/release.js`**: mengisi `date` dan `seo.dateModified` dengan tanggal hari ini WIB bila masih kosong atau masih perkiraan (`dateLabel`; tanggal yang sudah final tidak diubah), membangun live dan pratinjau dua kali (md5 harus sama), menjalankan `check.js`, lalu menimpa `blog/` dan `preview/blog/` di akar repo dan menulis `release-report.txt` (BARU, UBAH, HAPUS per berkas) serta ringkasan (artikel terbit per seri, jumlah istilah). Opsi `--out <akar>` mengganti tujuan, `--report <berkas>` mengganti nama laporan, `--check` menjalankan semuanya tanpa menulis apa pun.
3. **Unggah, lalu `node tools/check-hosts.js`**: untuk setiap berkas di `release-report.txt`, cek 200 dan md5 sama di github.io dan pages.dev, ditambah tiga tempat checklist deploy (review-konten, tab Posts, tab Serial). Bila jaringan memakai proxy, jalankan dengan `NODE_USE_ENV_PROXY=1`.

Yang otomatis dari status: halaman dan gambar, kartu dan hitungan di Posts dan Serial, kode bagian (SD1, A6, ...), pager, rute, JSON-LD seri, urutan Posts (artikel terbit baru masuk menurut tanggal, terbaru di atas), kartu Posts (diturunkan dari `sc` bila belum ada `idx`), tabel A ke C di review-konten (judul tabel dihitung), glosarium, dan teks seri dengan penanda: `{N}` (jumlah bagian sebagai kata, mis. Delapan atau Eight) dan `{code:<slug>}` (kode artikel itu, mis. SD3) di `series.json` (`sub`, `start`, `route`, `hint`). Seri A dan B sudah memakainya.

Detail status:

- `draft`: artikel tidak dibangun (halaman dan gambarnya tidak ada) dan hilang dari kartu seri, peta urutan baca, slider, pager, "bagian x dari y", Keep reading, "Baca juga", JSON-LD seri, dan jumlah di deskripsi seri. Kode (SD1, SD2, ...) mengikuti artikel yang terbit.
- `node tools/build.js --preview`: draft ikut dibangun dengan baris "Draf" di atas judul dan lencana Draf di kartu, rute, dan slider; hitungan terbit di kicker seri hanya menghitung yang terbit. Semua halaman pilot sudah noindex.
- Disengaja: tautan langsung `slug:` di isi artikel ke artikel draft menghentikan build (hindari tautan mati). Daftar rekomendasi (related, alsoRead) cukup melewati draft.
- Batas (belum otomatis): kalimat di isi artikel yang menyebut kode (mis. "lanjut ke SD5", 473 sebutan A/SD di id.md dan en.md), `coverBadge` ("9 bagian") dan `warn` seri A, serta teks seri lain (C sampai M) yang menyebut kode atau angka bagian. Perlu disesuaikan bila status menggeser nomor.

Bukti (salinan data, SD5 `task-queues-async-workers-ai-agent-workflows` jadi draft): 16 berkas berubah (7 artikel Serial B x 2 bahasa, dan 2 halaman seri B) dan folder SD5 hilang (192 dari 202 berkas). Serial A tidak berubah. Seri B: "7 bagian, 7 terbit", SD1 sampai SD7, "Part 6 of 7" dan "Part 7 of 7", 7 kartu, 7 simpul rute (2 jalur lanjutan tetap ada), 7 BlogPosting di JSON-LD, tidak ada tautan ke SD5. check.js lolos (36 halaman), build dua kali md5 sama.

## Cara ganti tema

Gaya bertingkat: `site.css` (bawaan, variabel di `:root`), lalu `theme` di series.json, lalu `theme` di meta.json artikel (opsional). Kunci: accent, accentInk, accentSoft, accentHi (menjadi --accent, --accent-ink, --accent-soft, --accent-hi). Build menaruhnya di satu blok `<style id="theme">` setelah site.css.

Bukti: seri A dan B masing-masing punya theme sendiri (nilai awal sama dengan live, #2f6b14). Uji: salinan data dengan satu baris diubah (`"accent": "#2f6b14"` jadi `"#1d4ed8"` di seri B saja), build ke folder lain. Hasil: 18 berkas berubah (8 artikel x 2 bahasa + 2 halaman seri B), semuanya hanya satu baris:

```
< <style id="theme">:root{--accent:#2f6b14;}</style>
> <style id="theme">:root{--accent:#1d4ed8;}</style>
```

Seri A dan 9 artikelnya tidak berubah. Nilai uji tidak masuk hasil (dikerjakan di salinan data di folder terpisah).

## Bukti per kriteria

- Teks sama: tabel di bawah (jumlah kata blok per bahasa; SAMA = urutan kata persis sama, id dan en, di halaman id/ dan en/).
- SEO setara: title, description, og:*, twitter:*, canonical, hreflang, theme-color, color-scheme, JSON-LD dibandingkan per tag; satu tambahan: `robots noindex,nofollow`. Canonical dan hreflang ke alamat live.
- Urutan: heading h1 sampai h3 dan gambar (alt dan nama dasar berkas) berurutan sama, termasuk hero.
- Fungsi (diuji dengan jsdom pada halaman hasil build, 20 cek, semua lulus): halaman id dan en menampilkan blok bahasanya, setLang menukar blok, judul, deskripsi, JSON-LD FAQ; tombol EN menuju halaman en; tombol salin mengirim isi kode persis ke clipboard dan label berubah (Tersalin, Copied!); checklist membuat kotak, menghitung, menyimpan ke localStorage, reset; toggle prompt; slider seri A membuat 10 titik dan tombol berikutnya jalan. Satu bug ditemukan dan diperbaiki lewat uji ini (skrip bahasa error di halaman seri).
- Build stabil: build dua kali ke dua folder, md5 dari daftar md5 semua berkas sama (202 berkas).
- check.js: 38 halaman, 1362 tautan internal, 1360 gambar dan aset ada; noindex di semua halaman; tanpa tanda pisah panjang atau pendek di main/, data/, tools/, dan hasil. Lolos. (Uji ini sempat menemukan bug nyata: gambar kartu hanya punya varian 800.)

| halaman | teks id | teks en | SEO | urutan id | urutan en |
|---|---|---|---|---|---|
| secure-your-first-vps/id | SAMA 5134 | SAMA 5692 | SAMA | SAMA 41 | SAMA 41 |
| secure-your-first-vps/en | SAMA 5134 | SAMA 5692 | SAMA | SAMA 41 | SAMA 41 |
| deploy-app-on-vps-with-systemd/id | SAMA 5178 | SAMA 5572 | SAMA | SAMA 49 | SAMA 49 |
| deploy-app-on-vps-with-systemd/en | SAMA 5178 | SAMA 5572 | SAMA | SAMA 49 | SAMA 49 |
| store-secrets-and-api-keys-safely-vps/id | SAMA 5411 | SAMA 5886 | SAMA | SAMA 45 | SAMA 45 |
| store-secrets-and-api-keys-safely-vps/en | SAMA 5411 | SAMA 5886 | SAMA | SAMA 45 | SAMA 45 |
| connect-domain-and-https-on-vps/id | SAMA 4535 | SAMA 4894 | SAMA | SAMA 40 | SAMA 40 |
| connect-domain-and-https-on-vps/en | SAMA 4535 | SAMA 4894 | SAMA | SAMA 40 | SAMA 40 |
| backup-vps-app-and-test-restore/id | SAMA 5231 | SAMA 5590 | SAMA | SAMA 46 | SAMA 46 |
| backup-vps-app-and-test-restore/en | SAMA 5231 | SAMA 5590 | SAMA | SAMA 46 | SAMA 46 |
| monitor-vps-apps-and-security-updates/id | SAMA 4945 | SAMA 5253 | SAMA | SAMA 47 | SAMA 47 |
| monitor-vps-apps-and-security-updates/en | SAMA 4945 | SAMA 5253 | SAMA | SAMA 47 | SAMA 47 |
| run-your-first-ai-bot-safely-on-vps/id | SAMA 5058 | SAMA 5359 | SAMA | SAMA 40 | SAMA 40 |
| run-your-first-ai-bot-safely-on-vps/en | SAMA 5058 | SAMA 5359 | SAMA | SAMA 40 | SAMA 40 |
| docker-for-beginners-run-apps-on-vps/id | SAMA 2969 | SAMA 3120 | SAMA | SAMA 40 | SAMA 40 |
| docker-for-beginners-run-apps-on-vps/en | SAMA 2969 | SAMA 3120 | SAMA | SAMA 40 | SAMA 40 |
| limit-ai-agent-permissions-and-check-security/id | SAMA 3553 | SAMA 3717 | SAMA | SAMA 38 | SAMA 38 |
| limit-ai-agent-permissions-and-check-security/en | SAMA 3553 | SAMA 3717 | SAMA | SAMA 38 | SAMA 38 |
| system-design-basics-for-ai-builders/id | SAMA 3187 | SAMA 3005 | SAMA | SAMA 32 | SAMA 32 |
| system-design-basics-for-ai-builders/en | SAMA 3187 | SAMA 3005 | SAMA | SAMA 32 | SAMA 32 |
| api-design-data-contracts-idempotency-ai-agents/id | SAMA 3213 | SAMA 2964 | SAMA | SAMA 31 | SAMA 31 |
| api-design-data-contracts-idempotency-ai-agents/en | SAMA 3213 | SAMA 2964 | SAMA | SAMA 31 | SAMA 31 |
| choosing-data-storage-sqlite-postgres-agent-memory/id | SAMA 3085 | SAMA 2995 | SAMA | SAMA 30 | SAMA 30 |
| choosing-data-storage-sqlite-postgres-agent-memory/en | SAMA 3085 | SAMA 2995 | SAMA | SAMA 30 | SAMA 30 |
| caching-and-rate-limiting-for-ai-apps/id | SAMA 2414 | SAMA 2533 | SAMA | SAMA 29 | SAMA 29 |
| caching-and-rate-limiting-for-ai-apps/en | SAMA 2414 | SAMA 2533 | SAMA | SAMA 29 | SAMA 29 |
| task-queues-async-workers-ai-agent-workflows/id | SAMA 2303 | SAMA 2377 | SAMA | SAMA 29 | SAMA 29 |
| task-queues-async-workers-ai-agent-workflows/en | SAMA 2303 | SAMA 2377 | SAMA | SAMA 29 | SAMA 29 |
| resilient-system-design-timeouts-retries-ai-fallbacks/id | SAMA 2478 | SAMA 2575 | SAMA | SAMA 29 | SAMA 29 |
| resilient-system-design-timeouts-retries-ai-fallbacks/en | SAMA 2478 | SAMA 2575 | SAMA | SAMA 29 | SAMA 29 |
| system-observability-and-ai-agent-evaluation/id | SAMA 1333 | SAMA 1456 | SAMA | SAMA 24 | SAMA 24 |
| system-observability-and-ai-agent-evaluation/en | SAMA 1333 | SAMA 1456 | SAMA | SAMA 24 | SAMA 24 |
| scaling-from-one-vps-to-multi-service-multi-tenant/id | SAMA 1614 | SAMA 1717 | SAMA | SAMA 24 | SAMA 24 |
| scaling-from-one-vps-to-multi-service-multi-tenant/en | SAMA 1614 | SAMA 1717 | SAMA | SAMA 24 | SAMA 24 |
| series-secure-vps-to-ai-agents/id | SAMA 582 | SAMA 633 | SAMA | SAMA 35 | SAMA 35 |
| series-secure-vps-to-ai-agents/en | SAMA 582 | SAMA 633 | SAMA | SAMA 35 | SAMA 35 |
| series-system-design-for-ai-builders/id | SAMA 542 | SAMA 568 | SAMA | SAMA 23 | SAMA 23 |
| series-system-design-for-ai-builders/en | SAMA 542 | SAMA 568 | SAMA | SAMA 23 | SAMA 23 |

## Ukuran

| | Lama (template/, 17 artikel + 2 seri) | Baru (pilot) |
|---|---|---|
| Berkas konten per artikel | rata-rata 9 (body root/page x id/en + pv/) + 1 json = 10, total 162 body + 17 json | 3 (meta.json, id.md, en.md) |
| Ukuran konten 17 artikel (tanpa gambar) | 5,0 MB body + 0,40 MB json | 0,97 MB (md + json, id dan en) |
| Data seri A dan B | 33 KB + 73 KB json | series.json 6 KB + 4,5 KB (sisanya pindah ke meta.json, 22 KB untuk 17 artikel) |
| CSS | 37 partial CSS (49 KB) ber-hash dan per halaman | 1 berkas site.css (37 KB, 497 baris) |
| Kode bersama | src/components 516 + src/templates 441 + tools 1088 baris (+ 10 skrip extract, 795 baris; 103 partial, 3110 baris) | main/ 1392 baris (termasuk CSS 497), tools/ 389 baris |
| Total folder data | | 8,2 MB (161 webp = 7,0 MB; md + json 1,0 MB, 54 berkas) |
| Keluaran (out/) | | 11 MB, 202 berkas |

Baris per berkas main/: aside 28, body 57, card 30, checklist 4, command 8, faq 7, figure 25, footer 2, head 101, header 17, hero 20, lang-switch 14, nextstep 8, pager 25, related 4, series-cover 28, series-hero 13, series-route 17, series-start 9, success 2, toc 10, blog-content 30, series-content 27, md.js 162, util.js 31, scripts: checklist 42, copy 44, lang 30, pm 18, sec 26, share 32, slider 18; site.css 497.
Baris per berkas tools/: build 126, check 66, compare 114, htmltree 83.

## Keputusan dan tradeoff

1. Dua blok bahasa tetap ada di tiap halaman (en tersembunyi dan id, seperti live), jadi satu halaman id/ dan en/ memuat dua bahasa. Alasan: teks "terlihat" dan tombol bahasa sama dengan live, tanpa muat ulang. Tradeoff: halaman 2x ukuran teks.
2. Baris per artikel (kartu, rute, slide, titik mulai, status) ada di meta.json artikel; series.json hanya urutan slug, theme, dan teks bersama seri. Menambah artikel cukup folder artikel dan satu slug di `articles`.
3. Judul kartu, judul pager, dan judul JSON-LD seri selalu diambil dari H1 tujuan (satu sumber), sesuai brief. Efek samping: judul kartu live yang basi ikut dibetulkan (lihat Selisih).
4. Tema hanya empat variabel aksen, bukan semua variabel. Cukup untuk membedakan seri; variabel lain (latar, tinta) tetap dari site.css.
5. Skrip bahasa dibuat satu untuk artikel dan seri. Live memakai dua mekanisme (artikel: pindah halaman; seri: ganti blok lewat hash). Pilot memakai pindah halaman di keduanya.
6. Tidak ada flag kompatibilitas atau CSS ber-hash. Satu pengecualian data: `cardImage` di meta.json (7 artikel A1 sampai A7), karena kartu live memakai gambar b yang berbeda dari hero a. Itu data gambar, bukan flag perilaku.
7. Gambar: `<picture>` 800/1600 bila varian ada; bila hanya satu berkas webp, `<img>` biasa. `<img src>` fallback memakai webp (PNG sudah dibuang dari repo), sedangkan og:image dan twitter:image tetap alamat PNG live agar SEO setara.
8. HTML tidak byte sama dengan live (sesuai brief): atribut width/height dari header webp, tautan antarpage dinormalkan, CSS draf dan banner pratinjau tidak dibawa.

## Selisih dengan live (disengaja, semuanya tercatat oleh compare.js)

| # | Selisih | Alasan |
|---|---|---|
| 1 | Rentang angka 100 sampai 999 di A2 (id dan en, dalam kode) ditulis live dengan tanda pisah pendek, di pilot dengan tanda hubung biasa: `100-999` | Aturan 9: tanpa tanda pisah panjang atau pendek di teks baru. Satu-satunya selisih teks |
| 2 | Judul kartu Keep reading dan kartu seri: 5 judul live basi, pilot mengikuti H1 tujuan: "API Design, Data Contracts, and Idempotency for AI Agents" jadi "... Around AI Agents"; "Caching and Rate Limiting for AI Apps" jadi "... for AI Apps and Agents" (en) dan "Caching dan Rate Limiting untuk Aplikasi AI" jadi "... untuk Aplikasi dan Agent AI" (id); "Resilient Design: Timeouts, Retries, and AI Fallbacks" jadi "Resilient AI Design: Timeouts, Retries, and Fallbacks"; "Task Queues and Async Workers for AI Agents" jadi "... for AI Agent Workflows" | Aturan 5: judul kartu sama dengan H1 tujuan |
| 3 | JSON-LD A1 live memakai struktur lama (node Person terpisah dengan @id, publisher, FAQPage tanpa inLanguage, crumb terakhir ke alamat akar). Pilot memakai struktur umum, isi (judul, deskripsi, tanggal, FAQ, gambar) sama | 16 artikel lain sudah memakai struktur umum |
| 4 | BreadcrumbList crumb ke-3 pilot memuat `item` (live A2 tidak) | Valid dan lebih lengkap; tanpa flag per artikel |
| 5 | CollectionPage Serial A: live hasPart hanya 1 artikel, pilot 9. Serial B: judul hasPart live basi, pilot mengikuti H1 | Satu sumber data |
| 6 | A1 halaman id: live twitter:title dan twitter:description berbahasa Inggris, pilot mengikuti og (id) | Bug live |
| 7 | Tautan kartu live bergaya lama (../../slug/ tanpa bahasa) di sebagian artikel A, pilot selalu ke halaman bahasa halaman itu; tautan Blog/Beranda ke alamat live mutlak | Aturan 6 |
| 8 | Tombol bahasa seri: live memakai hash (#en), pilot memakai tautan ke halaman en/ | Satu skrip bahasa untuk semua |

## Yang belum dicakup

- Tab Posts dan Serial, seri F dan M, glosarium, start-here, pengalihan akar, dan feed kini dicakup fase 1 (lihat atas). Draft dan usulan di pratinjau menyusul di fase 2.
- Gambar SD7 dan SD8 (sd7-1.webp dll.) hanya satu ukuran (1664 px), tanpa varian 800/1600; tidak ada alat resize di server ini.
- Tampilan tidak dibandingkan piksel dengan live. Browser Chrome di server tidak bisa membuka localhost (proxy SOCKS), jadi tidak ada tangkapan layar. CSS dibawa dari blog-v3.css (salinan di preview/blog/, 17 salinan md5 sama) ditambah blok gaya inline live, dengan --green diganti --accent (empat variabel). Disarankan Baginda atau IT Wisanggeni melihat 2 atau 3 halaman di browser sebelum lanjut.
- CSS live yang diambil dari preview/blog/blog-v3.css: salinan CSS di root blog/ live tidak ada di paket dasar, jadi dianggap sama dengan salinan pratinjau.

## Fase 2 (16 Des 2026): draf dan usulan di pratinjau

Dasar: master f4a39ff. Build tanpa `--preview` tetap 281 berkas, md5 gabungan `26c0d7bbffa0118cba701d693350173f` (sama dengan fase 1). `node tools/build.js --preview` menghasilkan 192 halaman (check.js lolos: tautan, gambar, noindex, tanpa tanda pisah panjang atau pendek). Dua build pratinjau berturut-turut sama persis.

### Keputusan

1. **Status.** `meta.status` kini `published`, `draft`, atau `proposal`. Pratinjau lama membedakan keduanya: setiap halaman artikel yang ada berlabel "Draf", sedangkan "Usulan" hanya untuk kartu seri dan simpul rute yang belum punya halaman (35 usulan: E 9, F 11, G 4, H 1, K 10). Maka usulan adalah folder `data/contents/usulan-<kode>/meta.json` tanpa isi (judul id/en, kartu `sc`, simpul `route`, satu gambar webp), tidak punya halaman, dan hanya muncul di kartu seri, rute, dan pager "segera". Tanpa `--preview`, draf dan usulan tidak dibangun sama sekali dan tidak ikut hitungan, kartu, rute, slide, atau JSON-LD.
2. **27 artikel draf** dipindah ke `data/contents/<slug>/` (`id.md`, `en.md`, `meta.json`, webp). Slug yang tadinya di `soon` seri F dan M kini masuk `articles` (live lebih dulu, lalu draf dan usulan sesuai urutan kartu pratinjau lama). Seri C, D, E, G, H, I, J, K, L punya `data/series/<huruf>/series.json` baru. Seri F dan M memakai `pv` (teks, sampul, head khusus pratinjau) yang digabung hanya saat `--preview`.
3. **Artikel tanpa seri** (`agentic-ai-map...`, `compare-5...`): `meta.standalone`, kicker dan kartu samping dari `meta.kicker` dan `meta.sideCard`.
4. **Folder keluaran (usulan).** Tetap `preview/formatting/blog/` diisi hasil `--preview`, karena seluruh isinya noindex dan tidak boleh bercampur dengan `blog/` live. Halaman live fase 1 tidak disentuh. Saat format lama dihapus (`preview/blog/` dan `template/`), isi `preview/formatting/blog/` dipindah menjadi `preview/blog/` dalam satu langkah, dan `out/` hasil build tanpa `--preview` menggantikan `blog/`.
5. **Komponen baru:** `:::dg id="..."` (diagram interaktif: data per bahasa di `contents/<slug>/dg/<id>.<bahasa>.json` dan `.svg`; gaya dan skrip hanya ditulis ke `assets/dg.css` dan `assets/dg.js` bila artikel memuat `meta.assets: ["dg"]`), `:::fold title="..."` (lipatan di dalam isi), sitasi `~[S1]` (tautan sumber) dan `^[teks|ref]`, judul `####`, `{.src-list}`, `heroNote` (teks di bawah sampul), `nextKicker`, `related` bentuk objek `{slug, desc}` hanya pada draf, `sc` (kartu seri) dengan `read`. Semuanya opsional, jadi halaman live tidak berubah.
6. **review-konten dan series-roadmap** dibangun dari data (`data/preview/review-konten.json`, `data/preview/series-roadmap.json`) lewat `main/layouts/review.js` dan `roadmap.js`. Judul id/en, label serial, tanggal, tautan, dan status diturunkan dari data artikel dan seri; yang masih tertulis di JSON hanya baris yang tidak punya artikel (baris tabel B usulan, kartu roadmap usulan) dan nilai yang memang berbeda dari data (di bawah). Header, hero, legenda, dan keterangan kelompok roadmap masih teks di JSON (bukan HTML penuh halaman). Kedua halaman tanpa banner dan footer (alat internal), tetap noindex.

### Hasil compare terhadap pratinjau lama (teks terlihat per bahasa, urutan heading dan gambar)

- **Artikel draf (27):** 17 sama persis di teks id dan en. 10 selisih hanya di kartu "Baca lagi": label kategori kartu dan lencana "Draf · Pratinjau" (lihat selisih 1 dan 2).
- **Halaman seri pratinjau (13):** 9 sama persis. Selisih: seri F, M, C (selisih 3 sampai 5), dan seri B (selisih 6).
- **review-konten dan series-roadmap:** sama persis di teks.

### Selisih yang diputuskan Baginda atau dicatat

| No | Halaman | Lama | Baru |
|---|---|---|---|
| 1 | Kartu "Baca lagi" di draf yang menaut ke draf lain | Label kategori ditulis tangan per halaman (mis. "AI tools", "Infrastruktur") | Label hero artikel tujuan (`catLabel`), satu set |
| 2 | Kartu "Baca lagi" yang menaut ke artikel live atau draf | Lencana "Draf · Pratinjau" ada atau tidak sesuka halaman | Lencana ada hanya bila tujuan berstatus draf |
| 3 | Seri F dan M (pratinjau) | F12, F10, M0 berlabel Draf | Terbit (sudah live); hitungan "x terbit" ikut live; catatan "Nama model, harga..." dari seri live ikut tampil |
| 4 | Seri C: judul kartu artikel | Judul lama ("Cara menulis prompt AI yang lebih baik...") | Judul H1 artikel (satu sumber) |
| 5 | Seri C: kartu | "Pemula · 6 menit baca" | Hanya yang punya `sc.read` yang menampilkan waktu baca |
| 6 | Seri B pratinjau | Teks judul kartu "...dan Agent" tidak ada | Mengikuti judul artikel live |
| 7 | Semua pratinjau | og:image dan twitter:image ke `preview/blog/proposal-img/...`, x-default ke en/ | `blog/<slug>/<hero>.webp`, x-default ke root; og:image:alt; JSON-LD tanpa isPartOf lama tapi dengan datePublished dan alternativeHeadline |
| 8 | Semua pratinjau | Banner ganda di sebagian halaman | Satu banner |
| 9 | Seri G | Halaman "Serial G: biaya dan pilihan model" (4 usulan) dan G1 `agentic-ai-map...` sebagai artikel mandiri | Keduanya dipertahankan: seri G bersama 4 usulan, G1 mandiri (kemungkinan konflik penomoran, keputusan Baginda) |
| 10 | Seri C | Memakai sampul Serial D | Sama (dibawa apa adanya) |

Nilai tersimpan di data review-konten yang berbeda dari data artikel (temuan untuk Kresna): `compare-5` label serial "Tanpa serial"; `skills-plugins...` judul EN lama; `ai-recap-2026` label "Serial M · Edisi Tahunan 2026" (turunan: 1/1); 11 baris tabel C bertanggal "14 Des 2026" padahal tanggal artikel berbeda (override dipertahankan sesuai keputusan Kresna). 37 baris tabel B dan 66 nilai kartu roadmap tidak punya artikel, jadi tetap tertulis.

### Belum diverifikasi

- Tampilan tidak dibandingkan piksel dan tidak dibuka di browser (server tidak bisa membuka localhost). Gaya pratinjau (`badge-draft`, `sd-cover`, `card-prop`, `is-prop`, banner) ada di `main/styles/preview.css`, diambil dari gaya sebaris halaman pratinjau lama dan hanya ditulis ke `assets/preview.css` dengan `--preview`; tidak dicek di browser, jadi bagian yang lolos saringan selektor bisa kurang.
- review-konten dan series-roadmap memakai `assets/site.css` plus gaya inline lama; tidak dibandingkan dengan `blog-v3.css`.
- Halaman di luar lingkup: `index`, glosarium, start-here, feed, `llms.txt`, `series-covers`, `proposal-img` (gambar usulan kini di `usulan-*`), dan tab Posts/Serial pratinjau (indeks pratinjau lama menampilkan draf; yang baru hanya yang live).

## Fase 2b: indeks, start-here, tabel B dan roadmap dari data

Dasar: master f4a39ff plus paket fase 2. Bagian ini menggantikan butir "di luar lingkup" fase 2 untuk indeks dan start-here.

### Yang dikerjakan

1. **Indeks pratinjau (id dan en, tab Posts dan Serial)** ikut `--preview`. Data tambahan ada di `data/index.json` bagian `pv` (urutan 81 slug, urutan seri A sampai M, topik Produktivitas, teks). Kartu draf (lencana Draf) dan usulan (lencana Usulan) dibuat oleh `main/components/index-cards.js` dari `meta.sc` tiap artikel. Kartu seri memuat slide semua artikel non-terbit dan slide placeholder `soon`. Filter status dan "muat lagi" ada di `main/scripts/index-pv.js` (hanya dimuat di pratinjau).
2. **start-here pratinjau:** jalur Pemula memuat 7 draf (C1, C2, C3, F8, C4, C6, C9) berlencana "Draf, belum terbit" dan bertaut; sumbernya `data/start-here.json` bagian `pv`. Menengah dan Lanjut dari data live. Glosarium pratinjau lama tidak memuat draf dan strukturnya lebih lama, jadi glosarium baru tetap dari data live.
3. **review-konten tabel B** kini hanya `{slug, key}` di data; judul, serial, tingkat, ringkasan, skor diturunkan dari data artikel (`meta.review` untuk ringkasan dan skor). **series-roadmap:** tiap kartu hanya `{ "slug": ... }`; kode, status (terbit, draf, usulan), lencana, judul, alt diturunkan dari artikel; ringkasan, meta, dan catatan "nolink" ada di `meta.rm` tiap artikel. Teks header dan hero roadmap tetap di JSON.
4. **Seri G** dipertahankan persis seperti pratinjau lama (halaman seri dengan 4 usulan plus G1 mandiri), sesuai keputusan Sugriwa.
5. **Tanggal tabel C** diturunkan dari `meta.date` (satu sumber).

### Hasil

- Build tanpa `--preview`: 281 berkas, md5 gabungan `26c0d7bbffa0118cba701d693350173f`, sama dengan fase 1. Build `--preview`: 517 berkas, dua build md5 gabungan sama (`89d41c91458b9a0787f8213c5b0558e8`). `check.js` lolos di kedua keluaran (pratinjau 192 halaman, live 82 halaman).
- Indeks id dan en: 95 `<article>` di lama dan baru (1 unggulan, 81 kartu post [20 terbit, 26 draf, 35 usulan], 13 kartu seri). 94 kartu dibandingkan satu per satu (kategori, tingkat, status): 0 beda; 3 kartu hanya beda judul (selisih 3 di bawah).
- Halaman seri: urutan heading dan gambar sama di 25 dari 26 halaman. Satu yang beda: seri M (gambar hero M0 dan label rute). Teks sama kecuali seri F, M, B (en) seperti fase 2. review-konten: 0 selisih kata. series-roadmap: 258 titik selisih, semuanya dari status dan kode yang kini diturunkan (selisih 6).

### Selisih disengaja fase 2b (untuk keputusan Baginda)

| No | Halaman | Lama | Baru |
|---|---|---|---|
| 1 | Indeks, kartu unggulan | Artikel A9 (kategori Keamanan); ini snapshot usang | Mengikuti live: Rekap AI 2026 (kategori AI tools). Akibatnya hitungan chip: Keamanan 16 (lama 17), AI tools 26 (lama 25) |
| 2 | Indeks | Susunan kartu "disebar per tema" (kelas th-* dan skrip penyebar) | Urutan dari `pv.order` di data; kelas th-* hanya di kartu seri; skrip penyebar tidak dibawa |
| 3 | Indeks, 3 judul kartu | "Prompt yang lebih baik: ...", "AI bisa salah: ...", "Skill, plugin, MCP, dan project: ..." | Judul H1 artikel (satu sumber) |
| 4 | Indeks, daftar tag | Tag live lama saja | Ditambah API key, System design, Rekap (sama dengan indeks live) |
| 5 | Semua pratinjau | canonical, hreflang, og:url menuju pratinjau lama | Menuju URL live (sistemik sejak fase 1; pratinjau tetap noindex) |
| 6 | series-roadmap, 258 titik | A8, A9, SD1 sampai SD8 (10 kartu) bertanda "segera"; C6 sampai C9 (4) usulan; T12, T10 usulan; T8 usulan | A8, A9, SD1 sampai SD8 Terbit (bertaut); C6 sampai C9 Draf; T12, T10 Terbit; T8 Draf. Kode T1 sampai T14 menjadi F1 sampai F14, $1 sampai $4 menjadi G1 sampai G4 (18 kartu). 7 kartu kehilangan teks "nolink" |
| 7 | start-here | Snapshot usang (A8 dan SD1 sampai SD8 masih "Draf, belum terbit" padahal live) | Memakai status data terkini |
| 8 | Seri H | Slider salah tautan (H1 usulan menaut ke halaman H2) | Slider H1 (usulan), H2, H3, H4 dari data |
| 9 | Gambar D1 sampai D3 | Di `proposal-img/` | Di folder tiap artikel |
| 10 | JSON-LD, feed, sitemap | | Hanya artikel terbit |
| 11 | Kartu draf/usulan seri en | Alt dan judul berbahasa Indonesia (bug lama) | imgAlt en disalin agar sama dengan lama |
| 12 | Draf agentic-ai-map | Tidak ada di indeks | Sama (tidak di indeks) |

### Tanggal tabel C: 0 baris berubah

Dugaan awal 11 baris berubah tidak terjadi: dibandingkan, ke-20 baris tabel C sudah sama dengan `meta.date` tiap artikel (0 selisih lama vs baru). Catatan untuk Baginda: 11 baris bertanggal "14 Des 2026" memang bertanggal itu di data artikelnya; yang perlu dipastikan adalah apakah 14 Des 2026 benar tanggal tulisnya (keputusan konten, bukan teknis).

Catatan lain: baris `meta` bertuliskan "Perkiraan ..." pada kartu roadmap yang kini terbit tetap sebagai teks di `meta.rm`; perlu dibersihkan oleh penulis konten.

### Belum diverifikasi

- Tidak dibuka di browser dan tidak dibandingkan piksel.
- `index-pv.js` (filter status, muat lagi, pesan kosong) hanya dicek sintaksnya dan strukturnya, perilakunya belum dijalankan di browser.
- Tab Serial dan slider dibandingkan lewat teks dan struktur HTML, bukan tampilan.
- `compare.js` tidak bisa membaca halaman satu berkas (review-konten, series-roadmap); perbandingan memakai selisih kata terpisah (alat sementara, tidak disertakan).

## Fase 2c: pita Draf, tautan Blog, font pratinjau

Tambahan dari pemeriksaan di browser (netflix-open-connect/id, pratinjau lama vs `preview/formatting/blog` hasil fe1790e).

### Yang diubah

1. **Pita "DRAF · Pratinjau, belum tayang / DRAFT · Preview, not live"** (`role="note"`, sebelum header): komponen baru `main/components/banner.js`, dipasang di artikel, seri, glosarium, start-here, roadmap, dan indeks (indeks memakai versi tanpa kata "Draf", seperti pratinjau lama). Hanya dengan `--preview`. Di keluaran pratinjau, 127 halaman bahasa memuat tepat satu pita; `review-konten` tanpa pita (sama dengan pratinjau lama dan disetujui Sugriwa). Halaman akar edisi (`<slug>/index.html`) adalah pengalihan tanpa isi, jadi tidak memuat pita.
2. **Tautan "Blog"** di navigasi dan breadcrumb: dengan `--preview` menuju `previewBlogUrl` (`data/site.json`, sekarang `.../preview/formatting/blog/`; setelah fase 3 ganti nilainya menjadi `.../preview/blog/`). Tanpa `--preview` tetap `blogUrl`. 0 halaman pratinjau yang tautan Blog-nya masih ke live. Tag canonical, hreflang, dan og tetap menuju URL live (seperti sebelumnya).
3. **Font dan `preview.css`**: pratinjau lama memuat Google Fonts (IBM Plex Mono, Instrument Serif, Sora) di 166 dari 173 halaman. Versi baru belum memuatnya, itu penyebab utama selisih tinggi. Komponen baru `main/components/pv-assets.js` menambahkannya (hanya `--preview`). Sekalian: indeks, glosarium, dan start-here pratinjau sebelumnya tidak memuat `preview.css`, padahal gaya pita, kartu Draf/Usulan, dan baris cari ada di sana. Sekarang dimuat.

### Selisih tinggi halaman (netflix-open-connect/id, lebar yang sama)

| Keadaan | Tinggi |
|---|---|
| Pratinjau lama | 16325 px |
| Baru (fe1790e) | 15538 px |
| Baru plus font Google (dipasang lewat browser pada halaman fe1790e) | 16293 px |
| Baru plus font plus pita (33 px) | 16326 px |

Jadi selisih 787 px = font (755 px, teks lebih rapat dengan font cadangan) + pita (33 px); sisa 1 px dari pembulatan. Perbandingan CSS: dari 302 aturan di inline dan `blog-v3.css` lama, 0 aturan hilang di CSS baru; 41 aturan hanya berganti nama variabel (`--green` menjadi `--accent`, nilai sama) dan dua isi `content` bertanda pisah pendek diganti koma (tanpa tanda pisah, disengaja). Diagram: 7 kotak dan tombol skenario tidak berubah.

### Hasil

- Tanpa `--preview`: 281 berkas, md5 gabungan `26c0d7bbffa0118cba701d693350173f` (tidak berubah).
- Dengan `--preview`: 517 berkas, dua build md5 gabungan sama. `check.js` lolos (192 halaman).

### Catatan

- Di pratinjau lama, `skills-plugins-mcp-projects-what-differs` dan glosarium di bawah `series-secure-vps-to-ai-agents` tidak memuat font Google; di pratinjau baru semua halaman pratinjau memuatnya (seragam).
- Belum diverifikasi: tinggi halaman selain netflix; tampilan setelah paket ini diunggah (pengukuran memakai halaman fe1790e ditambah font dan pita lewat browser, bukan build baru; server tidak bisa membuka localhost).

## Fase 2d: tautan "Lihat semua artikel" dan glosarium serial di pratinjau

- Kartu samping "Lihat semua artikel" (`components/aside.js`) dan kartu glosarium serial (`components/card.js`: gambar A-Z, judul, "Open the glossary") sekarang memakai `ctx.blogHome`. Dengan `--preview` menuju indeks dan glosarium pratinjau, tanpa `--preview` tetap ke live.
- Tautan ke artikel terbit (tabel review-konten, "Baca artikel") tetap ke live, sama seperti pratinjau lama. Canonical, hreflang, og, dan JSON-LD tetap ke live.

## Fase 2e: glosarium terbaru (acuan: preview/blog/glosarium lama)

- Glosarium lama pratinjau (c043292, 9b0cb36, c6f89c0) adalah versi terbaru: daftar datar A sampai Z, tag seri per istilah (filter), pencarian, bilah lengket, muat bertahap 30 istilah, tombol ke atas. Sekarang dibangun dari data, bukan HTML tangan, untuk build live dan `--preview`.
- Data `data/glosarium.json`: teks `sub` dan catatan pertama mengikuti versi baru; ditambah `seri` (label tag per bahasa, urutan a, b, x), `all`, `more`, `shown`, `fl`, `topLabel`; `sections` dan `snav` dihapus (tidak dipakai lagi). Tag istilah = `sec`, kecuali 9 istilah yang punya `seri: ["a","b"]` (ditulis di data per bahasa).
- Komponen: `layouts/glossary.js` (daftar datar, urutan `localeCompare` per bahasa, tag disaring ke seri yang dibangun), `scripts/glossary.js` (skrip lama dipindah utuh), `styles/site.css` (aturan `.gl-*` baru; `--green` menjadi `--accent`). Tautan "Artikel penjelas" hanya ke artikel yang dibangun (live: hanya terbit).
- Hasil perbandingan dengan `preview/blog/glosarium/{id,en}`: teks id 3374 kata SAMA, teks en 3677 kata SAMA, urutan heading dan gambar SAMA, rujukan 782 SAMA. 118 istilah per bahasa: id, tag, `data-q`, dan teks tautan artikel identik per istilah; huruf lompat sama; atribut `data-*` sama (hanya tanda kutip JSON di `data-seri-labels` ditulis `&quot;`, artinya sama).
- Selisih disengaja: (1) canonical, hreflang, og, JSON-LD ke blog live (aturan fase 2); (2) tautan "Artikel penjelas" memakai halaman artikel di keluaran yang sama (lama: A ke live, B ke pratinjau; kini semua artikel sudah terbit); (3) sampul webp, bukan png.
- Perlu diketahui penulis konten: catatan pertama masih menulis "Serial B berstatus pratinjau pada tanggal itu" (12 Des), padahal Serial B kini terbit. Teks dipertahankan persis dari pratinjau lama.
- Tag seri: live dan pratinjau sama, yaitu Lintas serial (x), Serial A (a), Serial B (b). Hitungan: x 35, a 34, b 40, a dan b 9. Seri C sampai L tidak punya istilah.
- Berkas build live yang berubah dibanding md5 gabungan 26c0d7bb: `glosarium/id/index.html`, `glosarium/en/index.html`, `assets/site.css`, `assets/site.js` (sisanya 277 berkas byte sama).
- Catatan: keluaran formatting/blog semua halaman memuat `noindex` (berlaku sejak fase 1, tempat uji); patch live terpisah dibuat dari `template/` dan tidak memuat noindex.

## Fase 3 (16 Des 2026): perpindahan ke alamat asli

Dasar: master d79bc16 (paket hasil-fase2e.tgz). Keluaran: `blog/` (live) dan `preview/blog/` (--preview). `preview/formatting/blog/` tidak dibangun ulang. `template/` tidak disentuh.

### Perubahan
1. `data/site.json`: `previewBlogUrl` menjadi `.../preview/blog/`. Tidak ada lagi rujukan `preview/formatting` di main/, data/ (di tools/ hanya pemeriksa yang menolaknya).
2. Mode live tanpa noindex: `head.js`, `page-head.js`, `redirect.js` menulis `robots` hanya bila `ctx.preview`. Halaman pindah glosarium seri (`moved.js`) tetap noindex: `noindex` di live (sama dengan live lama), `noindex,nofollow` di pratinjau.
3. Aturan (4): x-default artikel, seri, indeks blog (`head.js`, `posts.js`) dan sitemap (`feed.js`) menuju `id/`. Edisi akar sudah berupa pengalihan (canonical ke `id/`, meta refresh 0, og dan twitter tetap, tanpa noindex di live). Sitemap tidak memuat edisi akar lagi (entri `blog/` dihapus).
4. Sitemap akar: `sitemap.xml` menjadi sitemapindex yang merujuk `sitemap-site.xml` (hanya beranda portofolio, lastmod sama dengan sebelumnya) dan `blog/sitemap-blog.xml` (dibangun dari data). Alasan: paling sederhana, entri blog tidak perlu disalin tangan dan selalu cocok dengan build. Tidak ada berkas akar lain yang berubah.
5. Gambar SEO: 53 nilai `ogImage`, `twitterImage`, `ldImage` di data masih menunjuk PNG asli live (28 berkas PNG berbeda) yang tidak ada di keluaran (aturan 3: PNG besar tidak masuk repo). Diganti ke webp yang ada (-1600 bila ada, selain itu -800; sampul glosarium dan sosial ai-recap ke webp sampul). Tanpa ini og:image, twitter:image, dan JSON-LD image 404. Daftar di LAPORAN-fase3.md.
6. `tools/build.js`: keluaran bawaan `out/blog` (live) dan `out/preview/blog` (--preview). `tools/check.js`: opsi `--live` (tanpa noindex kecuali halaman pindah, tanpa rujukan ke /preview/); keduanya menolak `preview/formatting`. `tools/compare.js`: opsi `--live` (robots dibandingkan apa adanya).
7. `preview/blog/llms.txt` tidak dibangun. Berisi daftar artikel dengan tautan ke blog live (tidak ke pratinjau), duplikat `llms.txt` akar, dan pratinjau noindex. Dihapus lewat HAPUS.txt.

### Hasil
- Live: 281 berkas, md5 gabungan `767b8ccff3fa30000090efc5e7bc59d6`. Pratinjau: 517 berkas, md5 gabungan `60458c7f2c3194f7cdc9c349bf1999b0`. Masing-masing dua build berturut-turut sama. check.js lolos (live 82 halaman dengan --live, pratinjau 192 halaman).
