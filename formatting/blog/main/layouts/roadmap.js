'use strict';
// Halaman series-roadmap (pratinjau, alat internal): kartu bagian per kelompok. Judul, judul bahasa lain, tautan, dan label status
// diturunkan dari data artikel; nilai yang tertulis di kartu (data/preview/series-roadmap.json) dipakai sebagai pengganti.
const fs = require('fs');
const path = require('path');
const part = (n) => fs.readFileSync(path.join(__dirname, '..', 'pages', n), 'utf8');
const SITE = 'https://punokawan.github.io/febriwidyo/blog/';
const BADGE = { en: { live: 'Published', soon: 'Coming soon', prop: 'Proposal' }, id: { live: 'Terbit', soon: 'Segera hadir', prop: 'Usulan' } };
const GO = { en: { live: 'Read article', soon: 'Open preview draft' }, id: { live: 'Baca artikel', soon: 'Buka draf pratinjau' } };
const other = (l) => (l === 'en' ? 'id' : 'en');
const BANNER = '<div class="pv-banner is-draft" role="note"><span lang="id">DRAF · Pratinjau, belum tayang</span><span aria-hidden="true"> · </span><span lang="en">DRAFT · Preview, not live</span></div>\n';

function derive(c, l, ctx) {
  const d = { badge: BADGE[l][c.st] };
  if (!c.slug) return d;
  const a = ctx.article(c.slug);
  if (a) { d.t = a.text[l].title; d.alt = a.text[other(l)].title; }
  d.href = (c.st === 'live' ? SITE : '../') + c.slug + '/' + l + '/';
  d.go = { href: d.href, text: GO[l][c.st] };
  return d;
}
const card = (c, l, ctx) => {
  const D = derive(c, l, ctx);
  const V = (f) => (c[f] && c[f][l] !== undefined ? c[f][l] : D[f]);
  const href = V('href');
  const go = V('go');
  const t = href ? '<a href="' + href + '">' + V('t') + '</a>' : V('t');
  const meta = c.meta[l].map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>').join('');
  const goH = go ? '<a class="rc-go" href="' + go.href + '">' + go.text + ' <span aria-hidden="true">&#8594;</span></a>' : '<p class="rc-nolink">' + c.nolink[l] + '</p>';
  return '<article class="rc is-' + c.st + '">\n<div class="rc-top"><span class="rc-code">' + c.code + '</span><span class="rc-badge is-' + c.st + '">' + V('badge') + '</span></div>\n<h3>' + t + '</h3>\n<p class="rc-alt" lang="' + other(l) + '"><span>' + (l === 'en' ? 'ID' : 'EN') + '</span> ' + V('alt') + '</p>\n<p class="rc-sum">' + c.sum[l] + '</p>\n<dl class="rc-meta">' + meta + '</dl>\n' + goH + '\n</article>';
};
const block = (p, l, ctx) => {
  const L = p.lang[l];
  const chips = p.chipOrder.map((id) => { const gr = p.groups.find((x) => x.id === id); return '<a class="rc-chip" href="#' + l + '-' + id + '">' + gr.chip[l] + ' <b>' + gr.cards.length + '</b></a>'; }).join('');
  const secs = p.groups.map((gr) => '<section class="rc-group" id="' + l + '-' + gr.id + '" aria-labelledby="' + l + '-' + gr.id + '-h">\n<div class="rc-head"><span class="rc-letter" aria-hidden="true">' + gr.letter + '</span><div><h2 id="' + l + '-' + gr.id + '-h">' + gr.title[l] + '</h2><p>' + gr.desc[l] + '</p><p class="rc-info">' + gr.info[l] + '</p></div></div>\n<div class="rc-grid">' + gr.cards.map((c) => card(c, l, ctx)).join('\n') + '</div></section>').join('\n');
  return '<div lang="' + l + '" data-language="' + l + '"' + (l === 'id' ? ' hidden' : '') + '>\n' + L.header + '\n<main>\n<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">\n  <div class="list-hero">\n    ' + L.hero + '\n  </div>\n  ' + L.legend + '\n  <nav class="rc-chips" aria-label="' + L.chipsLabel + '">' + chips + '</nav>\n</div></section>\n<div class="shell">\n' + secs + '\n</div>\n</main>\n<footer class="site-footer"><div class="shell footer-row"><span>&#169; 2026 Febrianto Widyoutomo</span><span class="preview-flag">' + (l === 'en' ? 'Draft · preview · not indexed' : 'Draf · pratinjau · tidak diindeks') + '</span></div></footer>\n</div>\n';
};
module.exports = (ctx, p) => '<!doctype html>\n<html lang="en"><head>\n<meta charset="utf-8" />\n<meta name="robots" content="noindex,nofollow" />\n<meta name="viewport" content="width=device-width, initial-scale=1" />\n<meta name="theme-color" content="#f7f4ec" />\n<title>' + p.title.en + '</title>\n<meta name="description" content="' + p.desc.en + '" />\n<link rel="icon" href="../assets/favicon-green.svg" type="image/svg+xml" />\n<link rel="stylesheet" href="../assets/site.css" />\n<style>' + part('roadmap.css') + '</style>\n</head><body>\n' + BANNER + block(p, 'en', ctx) + block(p, 'id', ctx) + '<script>' + part('roadmap.js') + '</script>\n</body></html>\n';
module.exports.derive = derive;
