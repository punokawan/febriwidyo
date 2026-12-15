'use strict';
// Halaman review-konten (pratinjau): tiga tabel A (draf), B (usulan), C (terbit) dirakit dari data halaman (src/preview/review-konten.json).
// Kolom yang bisa diturunkan dari data artikel dan serial (judul, judul EN, label serial, tanggal terbit, tautan pratinjau dan live, status)
// diisi otomatis; nilai yang tertulis di baris data dipakai sebagai pengganti (hanya ada bila berbeda dari data artikel).
const fs = require('fs'); const path = require('path');
const { P } = require('../components/_lib');
const SITE = 'https://punokawan.github.io/febriwidyo/';
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const STATUS = { A: 'Draf', B: 'Usulan', C: 'Terbit' };
const dateId = (iso) => { const m = /^(\d+)-(\d+)-(\d+)$/.exec(iso || ''); return m ? (+m[3]) + ' ' + MONTH[+m[2] - 1] + ' ' + m[1] : undefined; };

function titleOf(a, l) {
  if (!a) return undefined;
  if (a.kind === 'stub') return a.langs[l].title;
  const pg = a.editions && a.editions.page; return pg && pg[l] && pg[l].title;
}
// Nilai turunan satu baris (undefined bila tidak bisa diturunkan).
function derive(tk, row, g) {
  const slug = row.slug; const a = slug && g.articles[slug];
  const s = slug && g.seriesOf(slug);
  const d = { st: STATUS[tk] };
  if (slug) {
    d.prev = [SITE + 'preview/blog/' + slug + '/id/', SITE + 'preview/blog/' + slug + '/en/'];
    d.live = [SITE + 'blog/' + slug + '/id/', SITE + 'blog/' + slug + '/en/'];
    d.t = titleOf(a, 'id'); d.en = titleOf(a, 'en');
    if (s) { const i = s.articles.indexOf(slug); d.ser = 'Serial ' + s.letter + ' · ' + (i + 1) + '/' + (s.total || s.articles.length); }
    if (a && a.date) d.date = dateId(a.date);
  }
  return d;
}
const esc = (s) => s;

module.exports.renderReview = function renderReview(p, g) {
  const T = p.tables; const val = {};
  const cell = (tk, r) => { const d = derive(tk, r, g); return (f) => (r[f] !== undefined ? r[f] : d[f]); };
  const link = (u) => '<a href="' + u[0] + '">ID</a> · <a href="' + u[1] + '">EN</a>';
  const th = (cols) => '<tr>' + cols.map((c) => '<th>' + c + '</th>').join('') + '</tr>';
  const judul = (v) => '<td data-l="Judul"><b>' + v('t') + '</b><span class="en">EN: ' + v('en') + '</span></td>';
  const common = (v) => judul(v) + '<td data-l="Serial">' + v('ser') + '</td><td data-l="Tingkat">' + v('lvl') + '</td><td data-l="Status">' + v('st') + '</td>';
  const tail = (cb, v) => '<td data-l="' + cb + '" class="ck"><label><input type="checkbox" class="cb" aria-label="' + cb + ': ' + v('t') + '"> Approve</label></td><td data-l="Catatan"><input class="note" type="text" placeholder="Catatan" aria-label="Catatan"></td></tr>';
  const rowA = (r) => { const v = cell('A', r); return '<tr data-key="A:' + r.slug + '">' + common(v) + '<td data-l="Pratinjau">' + link(v('prev')) + '</td><td data-l="Cek fakta Widura">' + v('fact') + '</td>' + tail('Approve launch', v); };
  const rowB = (r) => { const v = cell('B', r); return '<tr data-key="B:' + r.key + '">' + common(v) + '<td data-l="Ringkasan">' + v('sum') + '</td><td data-l="Skor">' + v('score') + '</td>' + tail('Approve dibuat', v); };
  const rowC = (r) => { const v = cell('C', r); return '<tr>' + common(v) + '<td data-l="Tanggal terbit">' + v('date') + '</td><td data-l="Pratinjau">' + link(v('prev')) + '</td><td data-l="Live">' + link(v('live')) + '</td></tr>'; };
  const flt = (id) => '<div class="flt" data-for="' + id + '"><label>Serial <select class="fs" aria-label="Filter serial"><option value="">Semua serial</option></select></label><label>Cari <input class="fq" type="search" placeholder="Judul, ringkasan, serial, catatan" aria-label="Cari di tabel"></label><label class="fo">Urut <select class="fsort" aria-label="Urutkan tabel"></select></label><span class="cnt fc" aria-live="polite"></span></div>\n';
  const table = (k, id, row, filter) => '<h2 id="' + k.toLowerCase() + '">' + T[k].h2 + '</h2>\n<p class="lead">' + T[k].lead + '</p>\n' + (filter ? flt(id) : '') +
    '<div class="tw"><table class="rt" id="' + id + '"><thead>' + th(T[k].cols) + '</thead><tbody>' + T[k].rows.map(row).join('') + '</tbody></table></div>\n';
  return '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + p.title + '</title><meta name="robots" content="noindex,nofollow"><link rel="icon" href="../../favicon-green.svg" type="image/svg+xml"><link rel="stylesheet" href="../blog-v3.css">\n<style>\n' + P('review-css.html') + '</style></head><body><main class="shell rv">\n' +
    '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + SITE + '">Beranda</a><span aria-hidden="true">/</span><a href="../">Blog</a><span aria-hidden="true">/</span><span>Review konten</span></nav>\n' +
    '<p class="kicker">' + p.kicker + '</p>\n<h1>' + p.h1 + '</h1>\n<p class="lead">' + p.lead + '</p>\n<div class="warn">' + p.warn + '</div>\n<p class="cnt" id="cpnote">' + p.cpnote + '</p>\n' +
    '<div class="bar"><button class="btn" id="copy" type="button">Salin daftar</button><button class="btn alt" id="reset" type="button">Hapus semua centang</button><span class="cnt" id="cnt" aria-live="polite"></span></div>\n' +
    '<textarea id="out" readonly rows="8" hidden aria-label="Daftar yang dicentang" style="width:100%;font:13px/1.5 var(--mono);padding:10px;border:1px solid var(--line-strong);border-radius:8px;background:#fff"></textarea>\n' +
    table('A', 'ta', rowA, true) + table('B', 'tb', rowB, true) + table('C', 'tc', rowC, false) +
    '<ul class="nb">' + p.notes.map((n) => '<li>' + n + '</li>').join('') + '</ul>\n</main><div class="toast" id="toast" role="status"></div>\n<script>\n' + P('review-js.html') + '</script></body></html>';
};
module.exports.derive = derive;
module.exports.titleOf = titleOf;
// Sekali pakai (node tools/build.js --fit-review): buang nilai tersimpan yang sama dengan nilai turunan, dan daftar yang berbeda
// (nilai berbeda itu tetap tersimpan supaya halaman sama; daftarnya temuan untuk penyunting).
module.exports.fit = function fit(p, g) {
  const diffs = [];
  for (const [tk, t] of Object.entries(p.tables)) for (const r of t.rows) {
    const d = derive(tk, r, g);
    for (const f of ['t', 'en', 'ser', 'st', 'prev', 'live', 'date']) {
      if (r[f] === undefined) continue;
      if (d[f] === undefined) { if (!['st'].includes(f)) diffs.push([tk, r.slug || r.key, f, 'tak bisa diturunkan', JSON.stringify(r[f])]); continue; }
      if (JSON.stringify(r[f]) === JSON.stringify(d[f])) delete r[f];
      else diffs.push([tk, r.slug || r.key, f, JSON.stringify(r[f]), JSON.stringify(d[f])]);
    }
  }
  return diffs;
};
