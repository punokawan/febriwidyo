'use strict';
// Halaman review-konten (pratinjau, alat internal): tabel A (draf), B (usulan), C (terbit) dirakit dari data artikel dan serial.
// Judul, label serial, tanggal terbit, tautan, dan status diturunkan dari data; nilai yang tertulis di baris data (data/preview/review-konten.json)
// dipakai sebagai pengganti dan hanya ada bila berbeda dari data artikel (daftar selisih ada di PILOT.md).
const fs = require('fs');
const path = require('path');
const SITE = 'https://punokawan.github.io/febriwidyo/';
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const STATUS = { A: 'Draf', B: 'Usulan', C: 'Terbit' };
const part = (n) => fs.readFileSync(path.join(__dirname, '..', 'pages', n), 'utf8');
const dateId = (iso) => { const m = /^(\d+)-(\d+)-(\d+)$/.exec(iso || ''); return m ? (+m[3]) + ' ' + MONTH[+m[2] - 1] + ' ' + m[1] : undefined; };

// nilai turunan satu baris (undefined bila tidak bisa diturunkan)
function derive(tk, row, ctx) {
  const slug = row.slug;
  const d = { st: STATUS[tk] };
  if (!slug) return d;
  const a = ctx.article(slug);
  d.prev = [SITE + 'preview/blog/' + slug + '/id/', SITE + 'preview/blog/' + slug + '/en/'];
  d.live = [SITE + 'blog/' + slug + '/id/', SITE + 'blog/' + slug + '/en/'];
  if (a) {
    d.t = a.text.id.title; d.en = a.text.en.title; if (a.meta.date) d.date = dateId(a.meta.date);
    // tingkat dari kartu artikel (meta.sc atau meta.idx); ringkasan dan skor usulan dari meta.review, "-" bila tidak ada
    const sc = a.meta.sc, lv = sc ? sc.lvl : a.meta.idx && a.meta.idx.level;
    if (lv) d.lvl = typeof lv === 'string' ? ctx.index.levels.find((l) => l.key === lv).id : lv.id;
    d.sum = a.meta.review ? a.meta.review.sum : '-'; d.score = a.meta.review ? a.meta.review.score : '-';
  }
  const s = ctx.seriesOf(slug);
  if (s) d.ser = 'Serial ' + s.letter + ' · ' + (s.articles.indexOf(slug) + 1) + '/' + (s.total || s.articles.length);
  return d;
}

module.exports = function review(ctx, p) {
  const T = p.tables;
  // draf yang sudah terbit pindah dari tabel A ke C (baris C diturunkan dari data artikel); jumlah di judul tabel dihitung
  const pub = (r) => r.slug && ctx.articles[r.slug] && ctx.articles[r.slug].meta.status === 'published';
  const moved = T.A.rows.filter(pub).map((r) => ({ slug: r.slug, ser: r.ser, lvl: r.lvl }));
  const R = { A: T.A.rows.filter((r) => !pub(r)), B: T.B.rows, C: T.C.rows.concat(moved) };
  const cell = (tk, r) => { const d = derive(tk, r, ctx); return (f) => (r[f] !== undefined ? r[f] : d[f]); };
  const link = (u) => '<a href="' + u[0] + '">ID</a> · <a href="' + u[1] + '">EN</a>';
  const th = (cols) => '<tr>' + cols.map((c) => '<th>' + c + '</th>').join('') + '</tr>';
  const judul = (v) => '<td data-l="Judul"><b>' + v('t') + '</b><span class="en">EN: ' + v('en') + '</span></td>';
  const common = (v) => judul(v) + '<td data-l="Serial">' + v('ser') + '</td><td data-l="Tingkat">' + v('lvl') + '</td><td data-l="Status">' + v('st') + '</td>';
  const tail = (cb, v) => '<td data-l="' + cb + '" class="ck"><label><input type="checkbox" class="cb" aria-label="' + cb + ': ' + v('t') + '"> Approve</label></td><td data-l="Catatan"><input class="note" type="text" placeholder="Catatan" aria-label="Catatan"></td></tr>';
  const rowA = (r) => { const v = cell('A', r); return '<tr data-key="A:' + r.slug + '">' + common(v) + '<td data-l="Pratinjau">' + link(v('prev')) + '</td><td data-l="Cek fakta Widura">' + v('fact') + '</td>' + tail('Approve launch', v); };
  const rowB = (r) => { const v = cell('B', r); return '<tr data-key="B:' + r.key + '">' + common(v) + '<td data-l="Ringkasan">' + v('sum') + '</td><td data-l="Skor">' + v('score') + '</td>' + tail('Approve dibuat', v); };
  const rowC = (r) => { const v = cell('C', r); return '<tr>' + common(v) + '<td data-l="Tanggal terbit">' + v('date') + '</td><td data-l="Pratinjau">' + link(v('prev')) + '</td><td data-l="Live">' + link(v('live')) + '</td></tr>'; };
  const flt = (id) => '<div class="flt" data-for="' + id + '"><label>Serial <select class="fs" aria-label="Filter serial"><option value="">Semua serial</option></select></label><label>Cari <input class="fq" type="search" placeholder="Judul, ringkasan, serial, catatan" aria-label="Cari di tabel"></label><label class="fo">Urut <select class="fsort" aria-label="Urutkan tabel"></select></label><span class="cnt fc" aria-live="polite"></span></div>\n';
  const table = (k, id, row, filter) => '<h2 id="' + k.toLowerCase() + '">' + T[k].h2.replace(/\(\d+\)$/, '(' + R[k].length + ')') + '</h2>\n<p class="lead">' + T[k].lead + '</p>\n' + (filter ? flt(id) : '') +
    '<div class="tw"><table class="rt" id="' + id + '"><thead>' + th(T[k].cols) + '</thead><tbody>' + R[k].map(row).join('') + '</tbody></table></div>\n';
  return '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + p.title + '</title><meta name="robots" content="noindex,nofollow" /><link rel="icon" href="../assets/favicon-green.svg" type="image/svg+xml"><link rel="stylesheet" href="../assets/site.css">\n<style>\n' + part('review.css') + '</style></head><body><main class="shell rv">\n' +
    '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + SITE + '">Beranda</a><span aria-hidden="true">/</span><a href="../">Blog</a><span aria-hidden="true">/</span><span>Review konten</span></nav>\n' +
    '<p class="kicker">' + p.kicker + '</p>\n<h1>' + p.h1 + '</h1>\n<p class="lead">' + p.lead + '</p>\n<div class="warn">' + p.warn + '</div>\n<p class="cnt" id="cpnote">' + p.cpnote + '</p>\n' +
    '<div class="bar"><button class="btn" id="copy" type="button">Salin daftar</button><button class="btn alt" id="reset" type="button">Hapus semua centang</button><span class="cnt" id="cnt" aria-live="polite"></span></div>\n' +
    '<textarea id="out" readonly rows="8" hidden aria-label="Daftar yang dicentang" style="width:100%;font:13px/1.5 var(--mono);padding:10px;border:1px solid var(--line-strong);border-radius:8px;background:#fff"></textarea>\n' +
    table('A', 'ta', rowA, true) + table('B', 'tb', rowB, true) + table('C', 'tc', rowC, false) +
    '<ul class="nb">' + p.notes.map((n) => '<li>' + n + '</li>').join('') + '</ul>\n</main><div class="toast" id="toast" role="status"></div>\n<script>\n' + part('review.js') + '</script></body></html>\n';
};
module.exports.derive = derive;
