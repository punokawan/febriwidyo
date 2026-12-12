#!/usr/bin/env node
// Pakai: node tools/webp-articles.js <slug> [<slug> ...]   (dijalankan dari akar repo)
//        node tools/webp-articles.js --cards <halaman.html> [...]   (hanya kartu/featured di halaman daftar, mis. blog/index.html)
// Untuk tiap PNG yang dipakai <img src="../NAMA.png"> di blog/<slug>/{en,id}/index.html (dan <img src="./NAMA.png"> di blog/<slug>/index.html):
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
  featured: '(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc(100vw - 40px), (max-width: 1239px) calc((100vw - 40px) * 0.5238), 629px',
  isi:  '(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc(100vw - 40px), (max-width: 1100px) calc(100vw - 284px), (max-width: 1239px) calc(100vw - 628px), 612px',
};
// Kartu di halaman daftar/artikel: <a class="card-media"> dan <a class="featured-media"> berisi <img src="...png">.
// NAMA-800.webp dibuat di folder PNG-nya bila belum ada; NAMA-1600.webp ikut dipakai bila sudah ada.
async function cards(p, done, label) {
  let html = fs.readFileSync(p, 'utf8'), n = 0;
  const reC = /(<a class="(card-media|featured-media)"[^>]*>)<img src="([^"]+)\.png"([^>]*)>/g;
  for (const m of [...html.matchAll(reC)]) {
    const png = path.resolve(path.dirname(p), m[3] + '.png');
    const out = png.replace(/\.png$/, '-800.webp');
    if (fs.existsSync(png) && !fs.existsSync(out) && !done.has(out)) {
      await sharp(png).resize({ width: 800, withoutEnlargement: true }).webp({ quality: Q }).toFile(out);
      done.add(out);
    }
  }
  html = html.replace(reC, (all, a, kind, src, rest) => {
    const png = path.resolve(path.dirname(p), src + '.png');
    if (!fs.existsSync(png)) return all;
    n++;
    const has1600 = fs.existsSync(png.replace(/\.png$/, '-1600.webp'));
    const srcset = `${src}-800.webp 800w` + (has1600 ? `, ${src}-1600.webp 1600w` : '');
    return `${a}<picture><source type="image/webp" srcset="${srcset}" sizes="${kind === 'featured-media' ? SIZES.featured : SIZES.kartu}" /><img src="${src}.png"${rest}></picture>`;
  });
  fs.writeFileSync(p, html);
  console.log(`${label}: ${n} kartu dibungkus`);
}
(async () => {
  const args = process.argv.slice(2);
  if (args[0] === '--cards') {
    const done = new Set();
    for (const f of args.slice(1)) await cards(f, done, f);
    return;
  }
  const slugs = args;
  if (!slugs.length) { console.error('Beri minimal satu slug artikel.'); process.exit(1); }
  for (const slug of slugs) {
    const dir = path.join('blog', slug);
    const done = new Set();
    for (const [lang, pre] of [['en', '../'], ['id', '../'], ['.', './']]) {
      const p = path.join(dir, lang, 'index.html');
      let html = fs.readFileSync(p, 'utf8'), n = 0, skipped = 0;
      const re = new RegExp('<img src="' + pre.replace(/\./g, '\\.') + '([^"/]+)\\.png"([^>]*)>', 'g');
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
        return `<picture><source type="image/webp" srcset="${pre}${base}-800.webp 800w, ${pre}${base}-1600.webp 1600w" sizes="${sz}" /><img src="${pre}${base}.png"${rest}></picture>`;
      });
      html = html.replace(/(<source type="image\/webp" srcset="\.\.?\/([^"\/]+)-800\.webp 800w, [^"]*1600w" sizes=")[^"]*(")/g,
        (all, a, base, z) => a + SIZES[/-hero-/.test(base) ? 'hero' : 'isi'] + z);
      fs.writeFileSync(p, html);
      console.log(`${slug}/${lang}: ${n} dibungkus, ${skipped} dilewati`);
    }
    // Kartu "Keep reading": tiap file halaman artikel (index.html, en/, id/)
    for (const rel of ['index.html', 'en/index.html', 'id/index.html']) await cards(path.join(dir, rel), done, slug + '/' + rel);
  }
})();
