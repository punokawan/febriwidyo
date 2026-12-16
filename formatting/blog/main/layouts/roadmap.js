'use strict';
// Halaman series-roadmap (pratinjau, alat internal): kartu bagian per kelompok. Kartu di data/preview/series-roadmap.json hanya menyebut slug;
// kode, status, judul, judul bahasa lain, tautan, label status, serta ringkasan dan baris keterangan (meta.rm artikel) diturunkan dari data artikel.
// Nilai yang tertulis di kartu dipakai sebagai pengganti.
const STATE = { published: 'live', draft: 'soon', proposal: 'prop' };
const fs = require('fs');
const path = require('path');
const part = (n) => fs.readFileSync(path.join(__dirname, '..', 'pages', n), 'utf8');
const SITE = 'https://punokawan.github.io/febriwidyo/blog/';
const BADGE = { en: { live: 'Published', soon: 'Coming soon', prop: 'Proposal' }, id: { live: 'Terbit', soon: 'Segera hadir', prop: 'Usulan' } };
const GO = { en: { live: 'Read article', soon: 'Open preview draft' }, id: { live: 'Baca artikel', soon: 'Buka draf pratinjau' } };
const other = (l) => (l === 'en' ? 'id' : 'en');
const banner = require('../components/banner.js');
const pvAssets = require('../components/pv-assets.js');

function derive(c, l, ctx) {
  const a = ctx.article(c.slug), rm = a.meta.rm || {};
  const st = c.st || STATE[a.meta.status], d = { st, code: ctx.code(c.slug), badge: BADGE[l][st], t: a.text[l].title, alt: a.text[other(l)].title };
  if (rm.sum) d.sum = rm.sum[l];
  if (rm.meta) d.meta = rm.meta[l];
  if (rm.nolink) d.nolink = rm.nolink[l];
  // usulan tidak punya halaman: tanpa tautan
  if (st !== 'prop') { d.href = (st === 'live' ? SITE : '../') + c.slug + '/' + l + '/'; d.go = { href: d.href, text: GO[l][st] }; }
  return d;
}
const card = (c, l, ctx) => {
  const D = derive(c, l, ctx);
  const V = (f) => (c[f] && c[f][l] !== undefined ? c[f][l] : D[f]);
  c = Object.assign({ code: D.code, st: D.st }, c);
  const href = V('href');
  const go = V('go');
  const t = href ? '<a href="' + href + '">' + V('t') + '</a>' : V('t');
  const meta = V('meta').map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>').join('');
  const goH = go ? '<a class="rc-go" href="' + go.href + '">' + go.text + ' <span aria-hidden="true">&#8594;</span></a>' : '<p class="rc-nolink">' + V('nolink') + '</p>';
  return '<article class="rc is-' + c.st + '">\n<div class="rc-top"><span class="rc-code">' + c.code + '</span><span class="rc-badge is-' + c.st + '">' + V('badge') + '</span></div>\n<h3>' + t + '</h3>\n<p class="rc-alt" lang="' + other(l) + '"><span>' + (l === 'en' ? 'ID' : 'EN') + '</span> ' + V('alt') + '</p>\n<p class="rc-sum">' + V('sum') + '</p>\n<dl class="rc-meta">' + meta + '</dl>\n' + goH + '\n</article>';
};
const block = (p, l, ctx) => {
  const L = p.lang[l];
  const chips = p.chipOrder.map((id) => { const gr = p.groups.find((x) => x.id === id); return '<a class="rc-chip" href="#' + l + '-' + id + '">' + gr.chip[l] + ' <b>' + gr.cards.length + '</b></a>'; }).join('');
  const secs = p.groups.map((gr) => '<section class="rc-group" id="' + l + '-' + gr.id + '" aria-labelledby="' + l + '-' + gr.id + '-h">\n<div class="rc-head"><span class="rc-letter" aria-hidden="true">' + gr.letter + '</span><div><h2 id="' + l + '-' + gr.id + '-h">' + gr.title[l] + '</h2><p>' + gr.desc[l] + '</p><p class="rc-info">' + gr.info[l] + '</p></div></div>\n<div class="rc-grid">' + gr.cards.map((c) => card(c, l, ctx)).join('\n') + '</div></section>').join('\n');
  return '<div lang="' + l + '" data-language="' + l + '"' + (l === 'id' ? ' hidden' : '') + '>\n' + L.header + '\n<main>\n<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">\n  <div class="list-hero">\n    ' + L.hero + '\n  </div>\n  ' + L.legend + '\n  <nav class="rc-chips" aria-label="' + L.chipsLabel + '">' + chips + '</nav>\n</div></section>\n<div class="shell">\n' + secs + '\n</div>\n</main>\n<footer class="site-footer"><div class="shell footer-row"><span>&#169; 2026 Febrianto Widyoutomo</span><span class="preview-flag">' + (l === 'en' ? 'Draft · preview · not indexed' : 'Draf · pratinjau · tidak diindeks') + '</span></div></footer>\n</div>\n';
};
module.exports = (ctx, p) => '<!doctype html>\n<html lang="en"><head>\n<meta charset="utf-8" />\n<meta name="robots" content="noindex,nofollow" />\n<meta name="viewport" content="width=device-width, initial-scale=1" />\n<meta name="theme-color" content="#f7f4ec" />\n<title>' + p.title.en + '</title>\n<meta name="description" content="' + p.desc.en + '" />\n<link rel="icon" href="../assets/favicon-green.svg" type="image/svg+xml" />\n<link rel="stylesheet" href="../assets/site.css" />\n' + pvAssets(ctx, '../', false) + '\n<style>' + part('roadmap.css') + '</style>\n</head><body>\n' + banner(ctx) + block(p, 'en', ctx) + block(p, 'id', ctx) + '<script>' + part('roadmap.js') + '</script>\n</body></html>\n';
module.exports.derive = derive;
