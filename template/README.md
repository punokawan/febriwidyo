# Template blog febriwidyo (contoh)

Contoh kerangka bersama untuk artikel dan halaman serial. Satu template, isi per artikel berbeda.

- `src/templates/article.js`: kerangka halaman artikel (root, id/, en/).
- `src/templates/series.js`: kerangka halaman serial.
- `src/partials/`: potongan bersama (header, footer, gaya, skrip).
- `src/content/<slug>.json` + `src/content/<slug>/*.body.html`: isi yang berbeda per artikel.
- `src/content/series/series-a.json`, `src/series.json`: data Serial A.

Contoh penuh: `secure-your-first-vps`, `deploy-app-on-vps-with-systemd`, dan `series-secure-vps-to-ai-agents`.
A3 sampai A9 baru berupa data ringkas (judul dan kartu).

## Bangun

```sh
node template/tools/build.js
```

Hasil ada di `template/out/blog/`. Di cabang ini hasilnya sudah disalin ke `blog/` untuk tinjauan.
Isi halaman sama dengan versi live; perbedaannya hanya urutan dan indentasi tag di head.
