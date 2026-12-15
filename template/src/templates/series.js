'use strict';
// Fungsi template halaman serial: satu data (src/content/series-a.json + src/series.json) -> index, id/, en/.
const fs = require('fs');
const path = require('path');
const { SITE, deeper } = require('../../tools/lib');
const P = (n) => fs.readFileSync(path.join(__dirname, '..', 'partials', n), 'utf8');
const SIZES = '(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc((100vw - 62px) / 2), (max-width: 1239px) calc((100vw - 84px) / 3), 385px';
const DOT = '(max-width:600px) 86vw, (max-width:900px) 46vw, 360px';

// edition: 'root' | 'id' | 'en'. ctx.articles: data artikel (judul kartu diambil dari sana).
function renderSeries(S, edition, ctx) {
  const sub = edition !== 'root';
  const url = SITE + 'blog/' + S.slug + '/' + (sub ? edition + '/' : '');
  const L = S.lang;
  const sh = (u) => (sub ? deeper(u) : u); // alamat relatif bentuk root -> bentuk halaman
  const ser = ctx.seriesList.find((x) => x.slug === S.slug);
  const eps = ser.articles; // urutan dari series.json
  const total = eps.length + 1;
  const code = (slug) => ser.codes[eps.indexOf(slug)];
  const trackId = (l) => (sub ? 'sa-s' + edition + '-' : 'sa-sr-') + l;
  const title = (slug, l) => ctx.articles[slug].editions.page[l].title;

  const head = () => {
    const l = sub ? edition : 'id', X = L[l];
    const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: X.title.replace(/ \| .*$/, ''), description: X.desc, url, inLanguage: l, author: { '@type': 'Person', name: 'Febrianto Widyoutomo' }, dateModified: S.dateModified,
      hasPart: [{ '@type': 'BlogPosting', headline: title(eps[0], l), url: SITE + 'blog/' + eps[0] + '/' + l + '/' }] };
    const al = l === 'id' ? 'en' : 'id';
    const loc = { id: 'id_ID', en: 'en_US' };
    return '<!doctype html>\n<html lang="' + l + '"><head>\n<meta charset="utf-8" />\n<meta name="viewport" content="width=device-width, initial-scale=1" />\n<meta name="theme-color" content="#f7f4ec" />\n' +
      '<title>' + X.title + '</title>\n<meta name="description" content="' + X.desc + '" />\n<link rel="canonical" href="' + url + '" />\n' +
      ['en', 'id'].map((x) => '<link rel="alternate" hreflang="' + x + '" href="' + SITE + 'blog/' + S.slug + '/' + x + '/" />\n').join('') +
      '<link rel="alternate" hreflang="x-default" href="' + SITE + 'blog/' + S.slug + '/" />\n<meta property="og:type" content="website" />\n<meta property="og:url" content="' + url + '" />\n' +
      '<meta property="og:title" content="' + X.title + '" />\n<meta property="og:description" content="' + X.desc + '" />\n<meta property="og:image" content="' + SITE + 'blog/' + S.ogImage + '" />\n' +
      '<meta property="og:locale" content="' + loc[l] + '" />\n<meta property="og:locale:alternate" content="' + loc[al] + '" />\n<meta name="twitter:card" content="summary_large_image" />\n' +
      '<script type="application/ld+json">' + JSON.stringify(ld) + '</script>\n' +
      '<link rel="icon" href="' + sh('../../favicon-green.svg') + '" type="image/svg+xml" />\n<link rel="stylesheet" href="' + sh('../blog-v3.css') + '" />\n' +
      ['route', 'pv', 'dr', 'sa'].map((n) => P('series-style-' + n + '.html')).join('') + (sub ? P('series-style-fx.html') + P('series-style-st.html') : '') + '</head><body>\n';
  };

  const block = (l) => {
    const X = L[l], T = (s) => sh(s);
    const A = (slug) => T('../' + slug + '/' + l + '/');
    const nav = '<header class="site-header"><nav class="shell nav" aria-label="Primary navigation">\n  <a class="brand" href="' + SITE + '" aria-label="Febrianto Widyoutomo"><span class="brand-mark" aria-hidden="true">FW</span><strong>Febrianto Widyoutomo</strong></a>\n  <div class="nav-links">' +
      ['impact', 'experience', 'work'].map((k, i) => '<a href="' + SITE + '#' + k + '">' + X.nav[i] + '</a>').join('') + '<a href="' + T('../') + '">' + X.nav[3] + '</a><a href="' + SITE + '#contact">' + X.nav[4] + '</a></div>\n' +
      '  <div class="lang-toggle" role="group" aria-label="Bahasa / Language"><a href="#id" data-l="id" hreflang="id">ID</a><a href="#en" data-l="en" hreflang="en">EN</a></div>\n</nav></header>\n';
    const hero = '<main>\n<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">\n  <div class="list-hero">\n    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + SITE + '">' + X.crumb.home + '</a><span aria-hidden="true">/</span><a href="' + T('../') + '">Blog</a><span aria-hidden="true">/</span><span>' + X.crumb.series + '</span></nav>\n' +
      '    <p class="kicker">' + X.kicker + '</p>\n    <h1>' + X.h1.pre + '<span class="accent">' + X.h1.accent + '</span></h1>\n    <p class="sub">' + X.sub + '</p><p class="sub" style="margin-top:10px"><a href="' + T('../glosarium/' + l + '/') + '">' + X.glossary + '</a></p>\n  </div>\n</div></section>\n<div class="shell">\n';
    const media = (n) => '<span class="sa-media"><img src="' + T('../' + S.slug + '/slides/sa-' + n + '-960.webp?v=3') + '" srcset="' + T('../' + S.slug + '/slides/sa-' + n + '-640.webp?v=3') + ' 640w, ' + T('../' + S.slug + '/slides/sa-' + n + '-960.webp?v=3') + ' 960w" sizes="' + DOT + '" width="960" height="540" alt="" ';
    const slideOpen = (i, label) => '<div class="sa-slide" role="group" aria-roledescription="' + X.sa.slideRole + '" aria-label="' + (i + 1) + ' ' + X.ofWord + ' ' + total + ': ' + label + '">';
    const slides = slideOpen(0, X.cover.aria) + '<div class="sa-card is-soon">' + media('a0') + 'decoding="async" /></span><span class="sa-cap"><span class="sa-row"><span class="sa-code">A</span><span class="sa-badge is-live">' + X.cover.badge + '</span></span><span class="sa-title">' + X.cover.title + '</span></span></div></div>' +
      eps.map((slug, i) => { const s = X.slides[i]; return slideOpen(i + 1, code(slug) + ' ' + s.short + ', ' + X.state) + '<a class="sa-card' + (s.draft ? ' is-draftcard' : '') + '" href="' + A(slug) + '">' + media('a' + (i + 1)) + 'loading="lazy" decoding="async" /></span><span class="sa-cap"><span class="sa-row"><span class="sa-code">' + code(slug) + '</span><span class="sa-badge is-live">' + X.state + '</span></span><span class="sa-title">' + s.short + '</span></span></a></div>'; }).join('');
    const carousel = '  <div class="sa-wrap"><section class="sa" aria-roledescription="' + X.sa.role + '" aria-label="' + X.sa.label + '" data-dot="' + X.sa.dot + '"><div class="sa-track" id="' + trackId(l) + '" tabindex="0">' + slides + '</div><div class="sa-ctrl"><button type="button" class="sa-btn sa-prev" aria-controls="' + trackId(l) + '" aria-label="' + X.sa.prev + '">&#8592;</button><div class="sa-dots"></div><span class="sa-status" aria-live="polite"></span><button type="button" class="sa-btn sa-next" aria-controls="' + trackId(l) + '" aria-label="' + X.sa.next + '">&#8594;</button></div><p class="sa-hint">' + X.sa.hint + '</p></section></div>\n';
    const start = !sub ? '' : '  <section class="start-pick" aria-labelledby="' + l + '-start"><h2 id="' + l + '-start">' + X.start.h + '</h2><p>' + X.start.p + '</p><ul class="start-list">' + X.start.items.map((it) => '<li><a href="' + A(it.slug) + '">' + it.label + '</a><span>' + it.note + '</span></li>').join('') + '</ul><p class="start-note">' + X.start.note + '</p></section>\n';
    const lane = (ln, i) => '<section class="' + ln.cls + '" aria-labelledby="' + l + '-rm-' + (i + 1) + '"><div class="rm-head"><span class="rm-tag">' + ln.tag + '</span><h3 id="' + l + '-rm-' + (i + 1) + '">' + ln.h + '</h3><p>' + ln.p + '</p></div><ol class="rm-track" style="--n:' + ln.codes.length + '">' +
      ln.codes.map((c, j) => '<li class="rm-node is-live"><span class="rm-code">' + c + '</span><span class="rm-text"><span class="rm-title"><a href="' + A(eps[+c.slice(1) - 1]) + '">' + ln.titles[j] + '</a></span><span class="rm-state">' + X.state + '</span></span></li>').join('') + '</ol></section>';
    const route = '  <h2 id="' + l + '-order">' + X.order + '</h2>\n  <div class="route-map">' + lane(X.lanes[0], 0) + '<p class="rm-fork" aria-hidden="true"><span>' + X.fork + '</span></p><div class="rm-next">' + X.lanes.slice(1).map((ln, i) => lane(ln, i + 1)).join('') + '</div></div>\n' +
      '  <div class="warn-box"><p>' + X.warn + '</p></div>\n';
    const cards = '  <h2 id="' + l + '-list" style="margin-top:32px">' + X.list + '</h2>\n  <div class="card-grid">' + X.cards.map((c) => { const u = A(c.slug); const sl = c.slug; return '<article class="card"><a class="card-media" href="' + u + '" tabindex="-1" aria-hidden="true"><picture><source type="image/webp" srcset="' + c.srcset.split(', ').map((p) => T('../' + sl + '/' + p.split(' ')[0]) + ' ' + p.split(' ')[1]).join(', ') + '" sizes="' + SIZES + '" /><img src="' + T('../' + sl + '/' + c.png) + '" width="' + c.w + '" height="' + c.h + '" alt="" loading="lazy" /></picture></a><div class="card-body"><div class="card-top"><span class="cat">' + c.cat + '</span><span class="badge-new">' + c.badge + '</span></div><h3><a href="' + u + '">' + title(sl, l) + '</a></h3><p>' + c.blurb + '</p><p><a href="' + u + '">' + c.read + '</a></p></div></article>'; }).join('') + '</div>\n';
    const tail = '  <p class="sub" style="margin:28px 0 48px"><time datetime="' + S.dateModified + '">' + X.date + '</time></p>\n</div>\n</main>\n<footer class="site-footer"><div class="shell footer-row"><span>© 2026 Febrianto Widyoutomo</span></div></footer>\n';
    return '<div lang="' + l + '" data-language="' + l + '">\n' + nav + hero + carousel + start + route + cards + tail + '</div>\n';
  };

  const scripts = () => '<script>(function(){\nvar T={id:' + JSON.stringify(L.id.title) + ',en:' + JSON.stringify(L.en.title) + '},D="' + (sub ? edition : S.defaultLang) + '";\n' + P('series-script-lang.js') + '})();</script>\n' + P('series-script-sa.js') + (sub ? P('series-script-sec.js') : '') + '</body></html>\n';

  return head() + block('id') + block('en') + scripts();
}
module.exports = { renderSeries };
