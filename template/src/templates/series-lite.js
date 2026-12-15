'use strict';
// Template halaman serial tanpa carousel (Serial B, F, M). Data: src/content/series/<slug>.json (blok per edisi dan bahasa).
const fs = require('fs');
const path = require('path');
const { SITE, deeper } = require('../../tools/lib');
const P = (n) => fs.readFileSync(path.join(__dirname, '..', 'partials', n), 'utf8');
const SIZES = '(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc((100vw - 62px) / 2), (max-width: 1239px) calc((100vw - 84px) / 3), 385px';

function renderSeriesLite(S, edition) {
  const sub = edition !== 'root';
  const url = SITE + 'blog/' + S.slug + '/' + (sub ? edition + '/' : '');
  const sh = (u) => (sub ? deeper(u) : u);
  const H = S.head[edition];
  const hl = sub ? edition : 'id';
  const al = hl === 'id' ? 'en' : 'id';
  const loc = { id: 'id_ID', en: 'en_US' };
  const head = '<!doctype html>\n<html lang="' + hl + '"><head>\n<meta charset="utf-8" />\n<meta name="viewport" content="width=device-width, initial-scale=1" />\n<meta name="theme-color" content="#f7f4ec" />\n' +
    '<title>' + H.title + '</title>\n<meta name="description" content="' + H.desc + '" />\n<link rel="canonical" href="' + url + '" />\n' +
    ['en', 'id'].map((x) => '<link rel="alternate" hreflang="' + x + '" href="' + SITE + 'blog/' + S.slug + '/' + x + '/" />\n').join('') +
    '<link rel="alternate" hreflang="x-default" href="' + SITE + 'blog/' + S.slug + '/" />\n<meta property="og:type" content="website" />\n<meta property="og:url" content="' + url + '" />\n' +
    '<meta property="og:title" content="' + H.title + '" />\n<meta property="og:description" content="' + H.desc + '" />\n<meta property="og:image" content="' + SITE + 'blog/' + H.og + '" />\n' +
    '<meta property="og:locale" content="' + loc[hl] + '" />\n<meta property="og:locale:alternate" content="' + loc[al] + '" />\n<meta name="twitter:card" content="summary_large_image" />\n' +
    '<script type="application/ld+json">' + H.ld + '</script>\n' +
    '<link rel="icon" href="' + sh('../../favicon-green.svg') + '" type="image/svg+xml" />\n<link rel="stylesheet" href="' + sh('../blog-v3.css') + '" />\n' +
    H.styles.map(P).join('') + '</head><body>\n';

  const block = (l) => {
    const X = S.editions[edition][l];
    const A = (a) => sh('../' + a.s + '/' + a.l + '/');
    const nav = '<header class="site-header"><nav class="shell nav" aria-label="Primary navigation">\n  <a class="brand" href="' + SITE + '" aria-label="Febrianto Widyoutomo"><span class="brand-mark" aria-hidden="true">FW</span><strong>Febrianto Widyoutomo</strong></a>\n  <div class="nav-links">' +
      ['impact', 'experience', 'work'].map((k, i) => '<a href="' + SITE + '#' + k + '">' + X.nav[i] + '</a>').join('') + '<a href="' + sh('../') + '">' + X.nav[3] + '</a><a href="' + SITE + '#contact">' + X.nav[4] + '</a></div>\n' +
      '  <div class="lang-toggle" role="group" aria-label="Bahasa / Language"><a href="#id" data-l="id" hreflang="id">ID</a><a href="#en" data-l="en" hreflang="en">EN</a></div>\n</nav></header>\n';
    const gl = X.glossary ? '<p class="sub" style="margin-top:10px"><a href="' + sh('../glosarium/' + X.glossary.l + '/') + '">' + X.glossary.text + '</a></p>' : '';
    const hero = '<main>\n<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">\n  <div class="list-hero">\n    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + SITE + '">' + X.crumb.home + '</a><span aria-hidden="true">/</span><a href="' + sh('../') + '">Blog</a><span aria-hidden="true">/</span><span>' + X.crumb.series + '</span></nav>\n' +
      '    <p class="kicker">' + X.kicker + '</p>\n    <h1>' + X.h1.pre + '<span class="accent">' + X.h1.accent + '</span></h1>\n    <p class="sub">' + X.sub + '</p>' + gl + '\n  </div>\n</div></section>\n<div class="shell">\n';
    const start = !X.start ? '' : '  <section class="start-pick" aria-labelledby="' + l + '-start"><h2 id="' + l + '-start">' + X.start.h + '</h2><p>' + X.start.p + '</p><ul class="start-list">' +
      X.start.items.map((it) => '<li>' + (it.a ? '<a href="' + A(it.a) + '">' + it.label + '</a>' : '<strong>' + it.label + '</strong>') + '<span>' + it.note + '</span></li>').join('') + '</ul><p class="start-note">' + X.start.note + '</p></section>\n';
    const node = (n) => '<li class="rm-node ' + n.st + '"><span class="rm-code">' + n.code + '</span><span class="rm-text"><span class="rm-title">' + (n.a ? '<a href="' + A(n.a) + '">' + n.title + '</a>' : n.title) + '</span><span class="rm-state">' + n.state + '</span></span></li>';
    const lane = (ln, i) => '<section class="' + ln.cls + '" aria-labelledby="' + l + '-rm-' + (i + 1) + '"><div class="rm-head"><span class="rm-tag">' + ln.tag + '</span><h3 id="' + l + '-rm-' + (i + 1) + '">' + ln.h + '</h3><p>' + ln.p + '</p></div><ol class="rm-track" style="--n:' + ln.n + '">' + ln.nodes.map(node).join('') + '</ol></section>';
    const route = '  <h2 id="' + l + '-order">' + X.order + '</h2>\n  <div class="route-map">' + lane(X.lanes[0], 0) + '<p class="rm-fork" aria-hidden="true"><span>' + X.fork + '</span></p>' +
      (X.laneWrap ? '<div class="rm-next">' + X.lanes.slice(1).map((ln, i) => lane(ln, i + 1)).join('') + '</div>' : X.lanes.slice(1).map((ln, i) => lane(ln, i + 1)).join('')) + '</div>\n  <div class="warn-box"><p>' + X.warn + '</p></div>\n';
    const card = (c) => { const u = A(c.a), d = (f) => sh('../' + c.a.s + '/' + f);
      const im = c.img.srcset ? '<picture><source type="image/webp" srcset="' + c.img.srcset.split(', ').map((p) => d(p.split(' ')[0]) + ' ' + p.split(' ')[1]).join(', ') + '" sizes="' + c.img.sizes + '" /><img src="' + d(c.img.src) + '" width="' + c.img.w + '" height="' + c.img.h + '" alt="" loading="lazy" /></picture>'
        : '<img src="' + d(c.img.src) + '" width="' + c.img.w + '" height="' + c.img.h + '" alt="" loading="lazy" />';
      return '<article class="card"><a class="card-media" href="' + u + '" tabindex="-1" aria-hidden="true">' + im + '</a><div class="card-body"><div class="card-top"><span class="cat">' + c.cat + '</span><span class="badge-new">' + c.badge + '</span></div><h3><a href="' + u + '">' + c.title + '</a></h3><p>' + c.blurb + '</p><p><a href="' + u + '">' + c.read + '</a></p></div></article>'; };
    const cards = '  <h2 id="' + l + '-list" style="margin-top:32px">' + X.list + '</h2>\n  <div class="card-grid">' + X.cards.map(card).join('') + '</div>\n';
    const tail = '  <p class="sub" style="margin:28px 0 48px"><time datetime="' + S.dateModified + '">' + X.date + '</time></p>\n</div>\n</main>\n<footer class="site-footer"><div class="shell footer-row"><span>© 2026 Febrianto Widyoutomo</span></div></footer>\n';
    return '<div lang="' + l + '" data-language="' + l + '">\n' + nav + hero + start + route + cards + tail + '</div>\n';
  };
  const scripts = '<script>(function(){\nvar T={id:' + JSON.stringify(S.head[sub ? 'id' : 'root'].title.replace(/&amp;/g, '&')) + ',en:' + JSON.stringify(S.head.en.title.replace(/&amp;/g, '&')) + '},D="' + (sub ? edition : 'id') + '";\n' + P('series-script-lang.js') + '})();</script>\n' + P('series-script-sa.js') + (H.sec ? P('series-script-sec.js') : '') + '</body></html>\n';
  return head + block('id') + block('en') + scripts;
}
module.exports = { renderSeriesLite };
