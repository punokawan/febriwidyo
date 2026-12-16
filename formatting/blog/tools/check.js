'use strict';
// Pemeriksa: tautan internal dan gambar ada, tanpa tanda pisah panjang atau pendek, tanpa rujukan ke preview/formatting.
// Glosarium: artikel terbit wajib punya "glosarium" di meta.json, kunci harus ada, istilah harus ada di dua bahasa (tools/glosarium.js).
// Pratinjau (bawaan): noindex di semua halaman. Dengan --live: tanpa noindex kecuali halaman pindah glosarium seri, dan tanpa rujukan ke /preview/.
// Pakai: node tools/check.js [folder out] [--live]
const fs = require('fs');
const path = require('path');
const H = require('./htmltree.js');
const checkGlosarium = require('./glosarium.js');

const ROOT = path.join(__dirname, '..');
const LIVE = process.argv.includes('--live');
const dirArg = process.argv.slice(2).find((a) => a !== '--live');
const OUT = dirArg ? path.resolve(dirArg) : path.join(ROOT, '..', '..', 'out', ...(LIVE ? ['blog'] : ['preview', 'blog']));
const errors = [];
const err = (m) => errors.push(m);

function walkFiles(dir, out) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walkFiles(p, out); else out.push(p);
  }
  return out;
}

// 1. halaman hasil build
const pages = walkFiles(OUT, []).filter((f) => f.endsWith('.html'));
let links = 0;
let imgs = 0;
for (const f of pages) {
  const rel = path.relative(OUT, f);
  const txt = fs.readFileSync(f, 'utf8');
  const t = H.parse(txt);
  if (/preview\/formatting/.test(txt)) err(rel + ': rujukan ke preview/formatting');
  if (LIVE) {
    const moved = /^[^/]+\/glosarium\/(?:(?:id|en)\/)?index\.html$/.test(rel);
    if (/<meta name="robots"/.test(txt) !== moved) err(rel + (moved ? ': halaman pindah glosarium tanpa noindex' : ': noindex di halaman live'));
    if (/\/preview\//.test(txt)) err(rel + ': rujukan ke /preview/ di halaman live');
  } else if (!/<meta name="robots" content="noindex,nofollow" \/>/.test(txt)) err(rel + ': tanpa noindex');
  const refs = [];
  H.walk(t, (n) => {
    if (!H.isEl(n)) return;
    if (n.t === 'a' && n.a.href) refs.push(['a', n.a.href]);
    if (n.t === 'img' && n.a.src) refs.push(['img', n.a.src]);
    if (n.t === 'script' && n.a.src) refs.push(['script', n.a.src]);
    if (n.t === 'link' && n.a.href && n.a.rel !== 'canonical' && n.a.rel !== 'alternate') refs.push(['link', n.a.href]);
    if (n.a.srcset) n.a.srcset.split(',').forEach((s) => refs.push(['srcset', s.trim().split(/\s+/)[0]]));
  });
  for (const [kind, u] of refs) {
    if (/^(https?:|mailto:|#)/.test(u) || u === '') continue;
    const target = path.resolve(path.dirname(f), u.split('#')[0].split('?')[0]);
    const file = fs.existsSync(target) && fs.statSync(target).isDirectory() ? path.join(target, 'index.html') : target;
    if (kind === 'img' || kind === 'srcset') imgs++; else links++;
    if (!fs.existsSync(file)) err(rel + ': ' + kind + ' tidak ada: ' + u);
  }
  // anchor internal: href="#id" harus punya tujuan di halaman yang sama (tombol bahasa data-l pada halaman alat dilewati: diurus skrip halaman)
  const ids = new Set();
  H.walk(t, (n) => { if (H.isEl(n) && n.a.id) ids.add(n.a.id); });
  H.walk(t, (n) => { if (H.isEl(n) && n.t === 'a' && n.a['data-l'] === undefined && /^#[\w-]+$/.test(n.a.href || '') && !ids.has(n.a.href.slice(1))) err(rel + ': anchor tanpa tujuan ' + n.a.href); });
}

// 2. tanda pisah panjang atau pendek di sumber baru dan hasil
const dash = /[\u2013\u2014]/;
const scan = [];
for (const d of [path.join(ROOT, 'main'), path.join(ROOT, 'data'), path.join(ROOT, 'tools'), OUT]) walkFiles(d, scan);
let scanned = 0;
for (const f of scan) {
  if (/\.(webp|svg|png)$/.test(f)) continue;
  scanned++;
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  lines.forEach((l, i) => { if (dash.test(l)) err(path.relative(ROOT, f) + ':' + (i + 1) + ': tanda pisah'); });
}

// 3. glosarium: hubungan artikel ke istilah (meta.json) dan kelengkapan dua bahasa
const gl = checkGlosarium(path.join(ROOT, 'data'), !LIVE);
gl.warnings.forEach((w) => console.log('PERINGATAN glosarium: ' + w));
gl.errors.forEach((e) => err('glosarium: ' + e));

console.log('halaman: ' + pages.length + ', tautan internal: ' + links + ', gambar dan aset: ' + imgs + ', berkas dipindai tanda pisah: ' + scanned);
if (errors.length) { errors.slice(0, 40).forEach((e) => console.log('GAGAL ' + e)); console.log(errors.length + ' masalah'); process.exit(1); }
console.log('check.js lolos');
