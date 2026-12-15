'use strict';
// node tools/assetcheck.js <repo> <filter> : untuk halaman out/ yang jalurnya memuat <filter>, cek semua href/src/srcset relatif
// ada sebagai berkas di out/ atau di repo (hasil unggah akan 200 bila berkasnya ada). Mencetak yang hilang.
const fs = require('fs'); const path = require('path');
const [repo, filter = ''] = process.argv.slice(2); const OUT = path.join(__dirname, '..', 'out');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
let pages = 0, refs = 0; const miss = {};
for (const f of walk(OUT).filter((x) => x.endsWith('index.html') && x.includes(filter))) {
  pages++; const rel = path.relative(OUT, f); const html = fs.readFileSync(f, 'utf8');
  const urls = new Set();
  for (const m of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) urls.add(m[1]);
  for (const m of html.matchAll(/\bsrcset="([^"]+)"/g)) m[1].split(',').forEach((x) => urls.add(x.trim().split(/\s+/)[0]));
  for (let u of urls) {
    if (/^(https?:|mailto:|#|data:|tel:|javascript:)/.test(u)) continue;
    u = u.split('#')[0].split('?')[0]; if (!u) continue; refs++;
    let t = path.normalize(path.join(path.dirname(rel), u)); if (u.endsWith('/')) t = path.join(t, 'index.html');
    if (!fs.existsSync(path.join(OUT, t)) && !fs.existsSync(path.join(repo, t))) (miss[rel] = miss[rel] || []).push(u);
  }
}
console.log(JSON.stringify({ pages, refs, halamanDenganMasalah: Object.keys(miss).length }));
for (const [k, v] of Object.entries(miss)) console.log(k, '\n  ' + [...new Set(v)].join('\n  '));
