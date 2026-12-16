'use strict';
// Cek setelah unggah: tiap berkas yang berubah (dari daftar tools/release.js) harus 200 dan md5 sama di kedua host,
// ditambah tiga tempat checklist deploy blog: review-konten, tab Posts, tab Serial.
// Pakai: node tools/check-hosts.js [--report <berkas>] [--out <akar repo>]
//   --report  daftar dari release.js (bawaan release-report.txt di folder saat ini)
//   --out     akar repo berisi berkas lokal pembanding (bawaan ../../ dari formatting/blog)
// Tanpa dependensi npm. Sisipan "<!-- Cloudflare Pages Analytics -->...<!-- Cloudflare Pages Analytics -->" dibuang sebelum md5.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? path.resolve(process.argv[i + 1]) : d; };
const REPORT = arg('--report', path.resolve('release-report.txt'));
const TARGET = arg('--out', path.resolve(ROOT, '..', '..'));
const HOSTS = ['https://punokawan.github.io/febriwidyo/', 'https://widyoutomof.pages.dev/'];
const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const strip = (b) => Buffer.from(b.toString('latin1').replace(/<!-- Cloudflare Pages Analytics -->[\s\S]*?<!-- Cloudflare Pages Analytics -->/g, ''), 'latin1');
const md5 = (b) => crypto.createHash('md5').update(b).digest('hex');
// tiga percobaan; bila jaringan gagal, status 0 (dilaporkan sebagai gagal, bukan galat program)
async function get(url) {
  for (let t = 0; t < 3; t++) {
    try { const r = await fetch(url, { redirect: 'follow' }); return { status: r.status, body: Buffer.from(await r.arrayBuffer()) }; } catch (e) { await new Promise((ok) => setTimeout(ok, 1000)); }
  }
  return { status: 0, body: Buffer.alloc(0) };
}

const results = [];
const note = (item, ok, detail) => results.push({ item, ok, detail });

async function pool(items, n, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) await fn(items[i++]); }));
}

(async () => {
  // 1. berkas yang berubah: 200 dan md5 sama
  const rows = fs.readFileSync(REPORT, 'utf8').split('\n').filter(Boolean).map((l) => l.split(' '));
  const todo = rows.filter((r) => r[0] !== 'HAPUS');
  const bad = [];
  await pool(todo.flatMap((r) => HOSTS.map((h) => [h, r[1]])), 8, async ([h, f]) => {
    try {
      const x = await get(h + f);
      const local = fs.readFileSync(path.join(TARGET, f));
      if (x.status !== 200) bad.push(h + f + ' -> ' + x.status);
      else if (md5(strip(x.body)) !== md5(local)) bad.push(h + f + ' -> md5 beda');
    } catch (e) { bad.push(h + f + ' -> ' + e.message); }
  });
  note('berkas baru/berubah: 200 dan md5 sama di 2 host (' + todo.length + ' berkas)', !bad.length, bad.slice(0, 10).join('; '));
  const gone = [];
  for (const r of rows.filter((x) => x[0] === 'HAPUS')) for (const h of HOSTS) if ((await get(h + r[1])).status !== 404) gone.push(h + r[1]);
  if (rows.some((r) => r[0] === 'HAPUS')) note('berkas terhapus: 404 di 2 host', !gone.length, gone.slice(0, 10).join('; '));

  // data pembanding untuk tiga tempat checklist
  const D = path.join(ROOT, 'data');
  const pub = (s) => readJson(path.join(D, 'contents', s, 'meta.json')).status === 'published';
  const published = fs.readdirSync(path.join(D, 'contents')).filter(pub).length;
  const series = fs.readdirSync(path.join(D, 'series')).sort().map((l) => readJson(path.join(D, 'series', l, 'series.json')))
    .map((s) => { const y = s.articles.filter(pub).length; return y ? { l: s.letter, text: (s.total || y) + ' bagian, ' + y + ' terbit' } : null; }).filter(Boolean);

  for (const h of HOSTS) {
    const name = new URL(h).host;
    // 2. review-konten: hitungan terbit tabel C = jumlah artikel terbit
    const rk = await get(h + 'preview/blog/review-konten/');
    const m = /Sudah terbit \((\d+)\)/.exec(rk.body.toString());
    note('review-konten (' + name + '): hitungan terbit ' + (m ? m[1] : '?') + ' = ' + published, rk.status === 200 && m && +m[1] === published, 'status ' + rk.status);
    // 3. tab Posts: jumlah kartu = jumlah artikel terbit
    const idx = await get(h + 'blog/id/');
    const html = idx.body.toString();
    const p = html.indexOf('id="panel-posts-id"'), s = html.indexOf('id="panel-series-id"');
    const cards = (html.slice(p, s).match(/<article/g) || []).length;
    note('blog/id/ #posts (' + name + '): ' + cards + ' kartu = ' + published, idx.status === 200 && cards === published, 'status ' + idx.status);
    // 4. tab Serial: satu kartu per seri berhalaman live, dengan "x bagian, y terbit"
    const sp = html.slice(s);
    const sc = (sp.match(/<article class="card s-card"/g) || []).length;
    const miss = series.filter((x) => sp.indexOf(x.text) < 0).map((x) => x.l + ' (' + x.text + ')');
    note('blog/id/ #series (' + name + '): ' + sc + ' kartu = ' + series.length + ' seri, teks "x bagian, y terbit"', sc === series.length && !miss.length, miss.length ? 'tidak ada: ' + miss.join(', ') : '');
  }

  results.forEach((r) => console.log((r.ok ? 'LOLOS ' : 'GAGAL ') + r.item + (r.ok || !r.detail ? '' : ' [' + r.detail + ']')));
  const fails = results.filter((r) => !r.ok).length;
  console.log(fails ? fails + ' butir gagal' : 'semua ' + results.length + ' butir lolos');
  process.exit(fails ? 1 : 0);
})();
