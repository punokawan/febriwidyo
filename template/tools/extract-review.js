'use strict';
// Sekali pakai: node tools/extract-review.js <repo>
// Membaca preview/blog/review-konten/index.html, menulis src/preview/review-konten.json (data baris dan teks), src/partials/review-css.html, review-js.html.
const fs = require('fs'); const path = require('path');
const repo = process.argv[2]; const SRC = path.join(__dirname, '..', 'src');
const h = fs.readFileSync(path.join(repo, 'preview/blog/review-konten/index.html'), 'utf8');
const SITE = 'https://punokawan.github.io/febriwidyo/';
const dec = (s) => s; // teks disimpan apa adanya (entitas HTML tetap)
const cells = (tr) => [...tr.matchAll(/<td data-l="([^"]*)"[^>]*>([\s\S]*?)<\/td>/g)].map((m) => [m[1], m[2]]);
const links = (s) => [...s.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
const tbl = (id) => { const i = h.indexOf('<table class="rt" id="' + id + '"'); const t = h.slice(i, h.indexOf('</table>', i)); return [...t.matchAll(/<tr( data-key="([^"]*)")?[^>]*>(?:(?!<\/tr>)[\s\S])*?<td[\s\S]*?<\/tr>/g)].map((m) => ({ key: m[2], cells: cells(m[0]) })); };
const out = { slug: 'review-konten', kind: 'review' };
const css = h.match(/<style>\n?([\s\S]*?)<\/style><\/head>/)[1];
fs.writeFileSync(path.join(SRC, 'partials', 'review-css.html'), css);
const js = h.match(/<script>\n?([\s\S]*?)<\/script><\/body>/)[1];
fs.writeFileSync(path.join(SRC, 'partials', 'review-js.html'), js);
out.title = h.match(/<title>([^<]*)<\/title>/)[1];
out.h1 = h.match(/<h1>([^<]*)<\/h1>/)[1];
out.kicker = h.match(/<p class="kicker">([^<]*)<\/p>/)[1];
out.lead = h.match(/<h1>[^]*?<p class="lead">([\s\S]*?)<\/p>/)[1];
out.warn = h.match(/<div class="warn">([\s\S]*?)<\/div>/)[1];
out.cpnote = h.match(/<p class="cnt" id="cpnote">([\s\S]*?)<\/p>/)[1];
out.notes = [...h.match(/<ul class="nb">([\s\S]*?)<\/ul>/)[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
const sec = (id) => { const m = h.match(new RegExp('<h2 id="' + id + '">([\\s\\S]*?)</h2>\\n<p class="lead">([\\s\\S]*?)</p>')); return { h2: m[1], lead: m[2] }; };
out.tables = {};
for (const [k, id, tid] of [['A', 'a', 'ta'], ['B', 'b', 'tb'], ['C', 'c', 'tc']]) {
  const rows = tbl(tid), s = sec(id);
  const thead = h.slice(h.indexOf('<table class="rt" id="' + tid + '"'), h.indexOf('</thead>', h.indexOf('<table class="rt" id="' + tid + '"')));
  out.tables[k] = { h2: s.h2, lead: s.lead, cols: [...thead.matchAll(/<th>([^<]*)<\/th>/g)].map((m) => m[1]), rows: rows.map((r) => {
    const c = Object.fromEntries(r.cells); const tm = c['Judul'].match(/<b>([\s\S]*?)<\/b><span class="en">EN: ([\s\S]*?)<\/span>/);
    const row = { t: tm[1], en: tm[2], ser: c['Serial'], lvl: c['Tingkat'], st: c['Status'] };
    if (r.key !== undefined) row.key = r.key.slice(2);
    if (k === 'A') row.slug = r.key.slice(2);
    if (k === 'C') row.slug = links(c['Pratinjau'])[0].match(/preview\/blog\/([^/]+)\//)[1];
    if (k === 'A') { row.fact = c['Cek fakta Widura']; row.prev = links(c['Pratinjau']); }
    if (k === 'B') { row.sum = c['Ringkasan']; row.score = c['Skor']; }
    if (k === 'C') { row.date = c['Tanggal terbit']; row.prev = links(c['Pratinjau']); row.live = links(c['Live']); }
    return row;
  }) };
}
fs.writeFileSync(path.join(SRC, 'preview', 'review-konten.json'), JSON.stringify(out, null, 1));
console.log(Object.entries(out.tables).map(([k, t]) => k + ':' + t.rows.length).join(' '));
