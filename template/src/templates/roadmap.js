// Halaman series-roadmap dari data: src/preview/series-roadmap.json plus partial roadmap-css dan roadmap-js.
const fs = require('fs'), path = require('path');
const part = (n) => fs.readFileSync(path.join(__dirname, '..', 'partials', n), 'utf8');
const { titleOf } = require('./review');
const PV = require('../components/preview');
const SITE = 'https://punokawan.github.io/febriwidyo/blog/';
const BADGE = { en: { live: 'Published', soon: 'Coming soon', prop: 'Proposal' }, id: { live: 'Terbit', soon: 'Segera hadir', prop: 'Usulan' } };
const GO = { en: { live: 'Read article', soon: 'Open preview draft' }, id: { live: 'Baca artikel', soon: 'Buka draf pratinjau' } };
const other = (l) => (l === 'en' ? 'id' : 'en');
// Nilai turunan kartu dari data artikel: judul, tautan, label status (kosong bila kartu tanpa slug).
function derive(c, l, g) {
  const d = { badge: BADGE[l][c.st] };
  if (!c.slug) return d;
  const a = g.articles[c.slug];
  d.t = titleOf(a, l); d.alt = titleOf(a, other(l));
  d.href = (c.st === 'live' ? SITE : '../') + c.slug + '/' + l + '/';
  d.go = { href: d.href, text: GO[l][c.st] };
  return d;
}
exports.derive = derive;
const card = (c, l, g) => {
  const D = derive(c, l, g), V = (f) => (c[f] && c[f][l] !== undefined ? c[f][l] : D[f]);
  const href = V('href'), go = V('go');
  const t = href ? '<a href="' + href + '">' + V('t') + '</a>' : V('t');
  const meta = c.meta[l].map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>').join('');
  const goH = go ? '<a class="rc-go" href="' + go.href + '">' + go.text + ' <span aria-hidden="true">&#8594;</span></a>' : '<p class="rc-nolink">' + c.nolink[l] + '</p>';
  return '<article class="rc is-' + c.st + '">\n<div class="rc-top"><span class="rc-code">' + c.code + '</span><span class="rc-badge is-' + c.st + '">' + V('badge') + '</span></div>\n<h3>' + t + '</h3>\n<p class="rc-alt" lang="' + (l === 'en' ? 'id' : 'en') + '"><span>' + (l === 'en' ? 'ID' : 'EN') + '</span> ' + V('alt') + '</p>\n<p class="rc-sum">' + c.sum[l] + '</p>\n<dl class="rc-meta">' + meta + '</dl>\n' + goH + '\n</article>';
};
const block = (p, l, g) => {
  const L = p.lang[l], hid = l === 'id' ? ' hidden' : '';
  const chips = p.chipOrder.map((id) => { const gr = p.groups.find((x) => x.id === id); return '<a class="rc-chip" href="#' + l + '-' + id + '">' + gr.chip[l] + ' <b>' + gr.cards.length + '</b></a>'; }).join('');
  const secs = p.groups.map((gr) => '<section class="rc-group" id="' + l + '-' + gr.id + '" aria-labelledby="' + l + '-' + gr.id + '-h">\n<div class="rc-head"><span class="rc-letter" aria-hidden="true">' + gr.letter + '</span><div><h2 id="' + l + '-' + gr.id + '-h">' + gr.title[l] + '</h2><p>' + gr.desc[l] + '</p><p class="rc-info">' + gr.info[l] + '</p></div></div>\n<div class="rc-grid">' + gr.cards.map((c) => card(c, l, g)).join('\n') + '</div></section>').join('\n');
  return '<div lang="' + l + '" data-language="' + l + '"' + hid + '>\n' + L.header + '\n<main>\n<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">\n  <div class="list-hero">\n    ' + L.hero + '\n  </div>\n  ' + L.legend + '\n  <nav class="rc-chips" aria-label="' + L.chipsLabel + '">' + chips + '</nav>\n</div></section>\n<div class="shell">\n' + secs + '\n</div>\n</main>\n<footer class="site-footer"><div class="shell footer-row"><span>&#169; 2026 Febrianto Widyoutomo</span><span class="preview-flag">' + (l === 'en' ? 'Draft · preview · not indexed' : 'Draf · pratinjau · tidak diindeks') + '</span></div></footer>\n</div>\n';
};
exports.renderRoadmap = (p, g) => '<!doctype html>\n<html lang="en"><head>\n<meta charset="utf-8" />\n<meta name="robots" content="noindex,nofollow" />\n<meta name="viewport" content="width=device-width, initial-scale=1" />\n<meta name="theme-color" content="#f7f4ec" />\n<title>' + p.title.en + '</title>\n<meta name="description" content="' + p.desc.en + '" />\n<link rel="icon" href="../../favicon-green.svg" type="image/svg+xml" />\n<link rel="preconnect" href="https://fonts.googleapis.com" />\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Sora:wght@400;500;600;700&display=swap" />\n<link rel="stylesheet" href="../blog-v3.css" />\n<style>' + part('roadmap-css.html') + '</style>\n</head><body>\n' + PV.bodyStart() + block(p, 'en', g) + block(p, 'id', g) + '<script>' + part('roadmap-js.html') + '</script>\n</body></html>\n';
// Sekali pakai (build --fit-roadmap): buang nilai tersimpan yang sama dengan turunan; sisanya dicatat sebagai temuan.
exports.fit = (p, g) => {
  const diffs = [];
  for (const gr of p.groups) for (const c of gr.cards) {
    if (!c.slug && c.go && c.go.en) { const m = /([a-z0-9-]+)\/en\/$/.exec(c.go.en.href); if (m) c.slug = m[1]; }
    if (!c.slug) continue;
    for (const l of ['en', 'id']) {
      const D = derive(c, l, g);
      for (const f of ['t', 'alt', 'href', 'go', 'badge']) {
        if (!c[f] || c[f][l] === undefined) continue;
        if (JSON.stringify(c[f][l]) === JSON.stringify(D[f])) delete c[f][l];
        else diffs.push([c.code, l, f, JSON.stringify(c[f][l]), JSON.stringify(D[f])]);
      }
    }
  }
  return diffs;
};
