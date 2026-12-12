#!/usr/bin/env node
// Pakai: node tools/webp-articles.js <slug> [<slug> ...]   (dijalankan dari akar repo)
// Untuk tiap PNG yang dipakai <img src="../NAMA.png"> di blog/<slug>/{en,id}/index.html:
//  - buat NAMA-800.webp dan NAMA-1600.webp (kualitas 80) di blog/<slug>/ bila belum ada
//  - bungkus <img> dengan <picture><source type="image/webp" srcset sizes>; PNG tetap fallback
//  - sinkronkan nilai sizes pada <source> yang sudah ada dengan rumus di bawah (aman diulang)
//  - gambar kartu "Keep reading" (<a class="card-media"><img src="../<slug-lain>/NAMA.png">) di index.html, en/ dan id/
//    dibungkus juga; untuk kartu cukup NAMA-800.webp (dibuat di folder artikel tujuan kartu)
// Aman dijalankan ulang (img yang sudah di dalam <picture> dilewati). PNG asli tidak dihapus.
// Butuh pustaka "sharp" (npm i sharp, atau set env SHARP_PATH ke foldernya).
const fs = require('fs'), path = require('path');
const sharp = require(process.env.SHARP_PATH || 'sharp');
sharp.cache(false); sharp.concurrency(1);   // hemat memori, satu gambar satu kali
const Q = 80, WIDTHS = [800, 1600];
// Lebar tampil nyata (blog/blog-v3.css): hero = kolom kanan .article-hero; isi = kolom tengah .post-layout.
const SIZES = {
  hero: '(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc(100vw - 40px), (max-width: 1239px) calc((100vw - 84px) * 0.475), 549px',
  kartu: '(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc((100vw - 62px) / 2), (max-width: 1239px) calc((100vw - 84px) / 3), 385px',
  isi:  '(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc(100vw - 40px), (max-width: 1100px) calc(100vw - 284px), (max-width: 1239px) calc(100vw - 628px), 612px',
};
(async () => {
  const slugs = process.argv.slice(2);
  if (!slugs.length) { console.error('Beri minimal satu slug artikel.'); process.exit(1); }
  for (const slug of slugs) {
    const dir = path.join('blog', slug);
    const done = new Set();
    for (const lang of ['en', 'id']) {
      const p = path.join(dir, lang, 'index.html');
      let html = fs.readFileSync(p, 'utf8'), n = 0, skipped = 0;
      const re = /<img src="\.\.\/([^"\/]+)\.png"([^>]*)>/g;
      const jobs = [...html.matchAll(re)];
      for (const m of jobs) {
        const base = m[1];
        if (!fs.existsSync(path.join(dir, base + '.png'))) continue;
        for (const w of WIDTHS) {
          const out = path.join(dir, `${base}-${w}.webp`);
          if (!fs.existsSync(out) && !done.has(out)) {
            await sharp(path.join(dir, base + '.png')).resize({ width: w, withoutEnlargement: true }).webp({ quality: Q }).toFile(out);
            done.add(out);
          }
        }
      }
      html = html.replace(re, (all, base, rest, off) => {
        if (!fs.existsSync(path.join(dir, base + '.png'))) return all;
        if (html.slice(Math.max(0, off - 12), off).includes('<picture>') || /<\/source>|\/>$/.test(html.slice(Math.max(0, off - 3), off))) { skipped++; return all; }
        n++;
        const sz = SIZES[/-hero-/.test(base) ? 'hero' : 'isi'];
        return `<picture><source type="image/webp" srcset="../${base}-800.webp 800w, ../${base}-1600.webp 1600w" sizes="${sz}" /><img src="../${base}.png"${rest}></picture>`;
      });
      html = html.replace(/(<source type="image\/webp" srcset="\.\.\/([^"\/]+)-800\.webp 800w, [^"]*1600w" sizes=")[^"]*(")/g,
        (all, a, base, z) => a + SIZES[/-hero-/.test(base) ? 'hero' : 'isi'] + z);
      fs.writeFileSync(p, html);
      console.log(`${slug}/${lang}: ${n} dibungkus, ${skipped} dilewati`);
    }
    // Kartu "Keep reading": tiap file halaman artikel (index.html, en/, id/)
    for (const rel of ['index.html', 'en/index.html', 'id/index.html']) {
      const p = path.join(dir, rel);
      let html = fs.readFileSync(p, 'utf8'), n = 0;
      const reC = /(<a class="card-media"[^>]*>)<img src="([^"]+)\.png"([^>]*)>/g;
      const found = [...html.matchAll(reC)];
      for (const m of found) {
        const png = path.resolve(path.dirname(p), m[2] + '.png');
        const out = png.replace(/\.png$/, '-800.webp');
        if (fs.existsSync(png) && !fs.existsSync(out) && !done.has(out)) {
          await sharp(png).resize({ width: 800, withoutEnlargement: true }).webp({ quality: Q }).toFile(out);
          done.add(out);
        }
      }
      html = html.replace(reC, (all, a, src, rest) => {
        if (!fs.existsSync(path.resolve(path.dirname(p), src + '.png'))) return all;
        n++;
        return `${a}<picture><source type="image/webp" srcset="${src}-800.webp 800w" sizes="${SIZES.kartu}" /><img src="${src}.png"${rest}></picture>`;
      });
      fs.writeFileSync(p, html);
      console.log(`${slug}/${rel}: ${n} kartu dibungkus`);
    }
  }
})();
