'use strict';
// Fungsi template artikel: satu data -> tiga varian (index = root, id/, en/).
const fs = require('fs');
const path = require('path');
const { SITE, fmt, shiftHtml, dateLabel } = require('../../tools/lib');
const I18N = require('../i18n.json');
const P = (n) => fs.readFileSync(path.join(__dirname, '..', 'partials', n), 'utf8');
const LANGS = ['en', 'id'];
const other = (l) => (l === 'en' ? 'id' : 'en');

// edition: 'root' | 'en' | 'id' (halaman mana yang dibangun).
function renderArticle(art, edition, ctx) {
  const ed = art.editions[edition === 'root' ? 'root' : 'page'];
  const sub = edition !== 'root';
  const px = (u) => (sub ? shiftHtml('href="' + u + '"').slice(6, -1) : u); // "root" -> varian
  const HOME_REL = sub ? '../../../' : '../../';
  const HOME = ed.absHome ? SITE : HOME_REL;
  const BLOG = sub ? '../../' : '../';
  const htmlLang = edition === 'root' ? 'en' : edition;
  const url = SITE + 'blog/' + art.slug + '/' + (edition === 'root' ? '' : edition + '/');
  const rootUrl = SITE + 'blog/' + art.slug + '/';
  const text = (k, l) => ed[l][k];
  const ogImage = rootUrl + art.ogImage + '.png';

  /* ---------- head ---------- */
  const jsonld = buildJsonLd(art, ed, edition, htmlLang, url, rootUrl);
  const H = ed.head[htmlLang]; // nilai meta diambil dari halaman itu sendiri
  const head = [
    '<!doctype html>', '<html lang="' + htmlLang + '"><head>',
    '<meta charset="utf-8" />', '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    '<meta name="theme-color" content="#f7f4ec" />', '<meta name="color-scheme" content="light" />',
    '<title>' + H.title + '</title>',
    '<meta name="description" content="' + H.desc + '" />',
    '<link rel="canonical" href="' + url + '" />',
    '<link rel="alternate" hreflang="en" href="' + rootUrl + 'en/" />',
    '<link rel="alternate" hreflang="id" href="' + rootUrl + 'id/" />',
    '<link rel="alternate" hreflang="x-default" href="' + rootUrl + '" />',
    '<link rel="icon" href="' + HOME_REL + 'favicon-green.svg" type="image/svg+xml" />',
    '<link rel="stylesheet" href="' + (sub ? '../../' : '../') + 'blog-v3.css" />',
    '<meta property="og:type" content="article" />',
    '<meta property="og:url" content="' + url + '" />',
    '<meta property="og:title" content="' + H.ogTitle + '" />',
    '<meta property="og:description" content="' + H.ogDesc + '" />',
    '<meta property="og:image" content="' + ogImage + '" />',
    '<meta property="og:image:alt" content="' + H.ogAlt + '" />',
    '<meta property="og:locale" content="' + (htmlLang === 'en' ? 'en_US' : 'id_ID') + '" />',
    '<meta property="og:locale:alternate" content="' + (htmlLang === 'en' ? 'id_ID' : 'en_US') + '" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="twitter:title" content="' + H.twTitle + '" />',
    '<meta name="twitter:description" content="' + H.twDesc + '" />',
    '<meta name="twitter:image" content="' + ogImage + '" />',
    '<script id="structured-data" type="application/ld+json">' + JSON.stringify(jsonld, null, 2) + '</script>',
    ...ed.styles.map((s) => (s.startsWith('@') ? P(s.slice(1)) : s)),
    '</head><body>',
  ].join('\n') + '\n';

  /* ---------- blok bahasa ---------- */
  const series = ctx.series;
  const idx = series.articles.indexOf(art.slug);
  const part = idx + 1, total = series.articles.length;
  const label = (slug) => 'A' + (series.articles.indexOf(slug) + 1);
  const target = (slug) => ctx.articles[slug];
  const langSuffix = (l) => (sub ? l + '/' : '');
  const link = (slug, l) => (sub ? '../../' : '../') + slug + '/' + langSuffix(l);

  function block(l) {
    const I = I18N[l], D = ed[l];
    const hidden = sub ? (l === edition ? '' : ' hidden') : l === 'en' ? '' : ' hidden';
    const toggle = (cur) => LANGS.slice().sort().reverse() // id, en
      .map((x) => '<a href="' + (sub ? (x === edition ? './' : '../' + x + '/') : '#' + x) + '" data-l="' + x + '" hreflang="' + x + '" aria-current="' + (x === cur) + '">' + x.toUpperCase() + '</a>').join('');
    const pagerHref = (slug) => link(slug, l);
    let pager = '<nav class="series-pager" aria-label="' + fmt(I.pagerAria, { s: series.letter }) + '">';
    const prev = series.articles[idx - 1], next = series.articles[idx + 1];
    if (prev) pager += '<a class="sp-prev" href="' + pagerHref(prev) + '" rel="prev"><span class="sp-dir">' + fmt(I.prev, { p: label(prev) }) + '</span><span class="sp-title">' + target(prev).editions.page[l].title + '</span></a>';
    else pager += '<span class="sp-card sp-empty">' + I.pagerEmpty + '</span>';
    if (next) pager += '<a class="sp-next" href="' + pagerHref(next) + '" rel="next"><span class="sp-dir">' + fmt(I.next, { p: label(next) }) + '</span><span class="sp-title">' + target(next).editions.page[l].title + '</span></a>';
    else throw new Error('pager tanpa "berikutnya" belum didukung (tidak ada di contoh)');
    pager += '</nav><p class="sp-meta">' + fmt(I.spMeta, { s: series.letter, n: part, t: total }) + '<a href="' + link(series.slug, l) + '">' + I.seriesAll + '</a></p>';

    const cards = art.moreRead.map((m) => card(target(m.slug || m), l, I, !!m.plain)).join('');
    const cta = D.cta;
    const share = fmt(P('share.html'), { done: I.shareDone, copy: I.shareCopy });
    const body = shiftIf(D.body);
    function shiftIf(h) { return sub ? shiftHtml(h) : h; }
    return [
      '<div lang="' + l + '" data-language="' + l + '"' + hidden + '>',
      '<header class="site-header"><nav class="shell nav" aria-label="Primary navigation">',
      '  <a class="brand" href="' + HOME + '" aria-label="Febrianto Widyoutomo"><span class="brand-mark" aria-hidden="true">FW</span><strong>Febrianto Widyoutomo</strong></a>',
      '  <div class="nav-links"><a href="' + HOME + '#impact">' + I.nav[0] + '</a><a href="' + HOME + '#experience">' + I.nav[1] + '</a><a href="' + HOME + '#work">' + I.nav[2] + '</a><a href="' + BLOG + '" aria-current="page">' + I.blog + '</a><a href="' + HOME + '#contact">' + I.nav[3] + '</a></div>',
      '  <div class="lang-toggle" role="group" aria-label="Bahasa / Language">' + toggle(l) + '</div>',
      '</nav></header>',
      '<main>',
      '<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">',
      '  <div class="article-hero">',
      '    <div>',
      '      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + HOME + '">' + I.home + '</a><span aria-hidden="true">/</span><a href="' + BLOG + '">' + I.blog + '</a><span aria-hidden="true">/</span><span>' + D.cat + '</span></nav>',
      '      <p class="kicker">' + (l === 'en' ? 'Series ' : 'Serial ') + series.letter + ' · ' + series.title[l] + ' · A' + part + '</p>',
      '      <h1>' + D.title + '</h1>',
      '      <p class="lead">' + D.desc + '</p>',
      '      <div class="byline"><span class="avatar" aria-hidden="true">FW</span><a href="' + HOME + '">Febrianto Widyoutomo</a><span class="dot">·</span><time datetime="' + art.date + '">' + dateLabel(art.date, I) + '</time><span class="dot">·</span><span>' + fmt(I.readMin, { n: D.readMin }) + '</span>' + (D.bylineExtra || '') + '</div>',
      '    </div>',
      '    <figure class="hero-figure">' + heroPicture(art, D, sub) + '</figure>',
      '  </div>',
      '</div></section>',
      '<div class="shell post-layout">',
      '  <details class="toc" open><summary>' + I.toc + '</summary><ol>' + shiftIf(D.toc) + '</ol></details>',
      '  <article class="prose">',
      body,
      '      ' + pager,
      '  </article>',
      '  <aside class="aside">',
      '    <div class="cta-dark"><p class="kicker">// Checklist</p><h3>' + cta.title + '</h3><p>' + cta.text + '</p><a class="btn btn-lime btn-block" href="' + cta.href + '">' + cta.btn + '</a></div>',
      '    <div class="side-card"><p class="kicker">' + I.sideSeries + '</p><h3>' + series.title[l] + '</h3><p>' + fmt(I.sideSeriesLine, { s: series.letter, n: part, t: total }) + '</p><a class="more" href="' + link(series.slug, l) + '">' + I.seriesAll + '</a><br><a class="more" href="' + BLOG + '">' + I.allArticles + '</a></div>',
      '    <div class="side-card"><p class="kicker">' + I.shareKicker + '</p><h3>' + I.shareTitle + '</h3>' + share,
      '  </aside>',
      '</div>',
      '<section class="more-read"><div class="shell"><h2>' + I.moreRead + '</h2><div class="card-grid">' + cards + '</div></div></section>',
      '</main>',
      '<footer class="site-footer"><div class="shell footer-row"><span>© 2026 Febrianto Widyoutomo</span></div></footer>',
      '</div>',
    ].join('\n') + '\n';
  }

  function card(t, l, I, plain) {
    const href = (sub ? '../../' : '../') + t.slug + '/';
    const tt = t.editions.page[l].title, cat = (t.cardCat || {})[l] || t.editions.page[l].cat;
    const img = href + t.ogImage;
    if (!plain) {
      return '<article class="card"><a class="card-media" href="' + href + '" tabindex="-1" aria-hidden="true"><picture><source type="image/webp" srcset="' + img + '-800.webp 800w" sizes="(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc((100vw - 62px) / 2), (max-width: 1239px) calc((100vw - 84px) / 3), 385px" /><img src="' + img + '.png" width="1672" height="941" alt="" loading="lazy" /></picture></a><div class="card-body"><div class="card-top"><span class="cat">' + cat + '</span></div><h3><a href="' + href + '">' + tt + '</a></h3><p><a class="more" href="' + href + '">' + I.readArticle + '</a></p></div></article>';
    }
    return '<article class="card">\n<a class="card-media" href="' + href + '" tabindex="-1" aria-hidden="true">\n<img src="' + img + '.png" width="1672" height="941" alt="" loading="lazy" />\n</a>\n<div class="card-body">\n<div class="card-top">\n<span class="cat">' + cat.replace(/&/g, '&amp;') + '</span>\n</div>\n<h3>\n<a href="' + href + '">' + tt + '</a>\n</h3>\n<p>\n<a class="more" href="' + href + '">' + I.readArticle + '</a>\n</p>\n</div>\n</article>';
  }

  const order = edition === 'root' || edition === 'en' ? ['en', 'id'] : ['en', 'id'];
  const blocks = order.map(block).join('');
  return head + blocks + scripts(art, ed, edition, ctx, jsonld);
}

function heroPicture(art, D, sub) {
  const b = (sub ? '../' : './') + art.hero;
  return '<picture><source type="image/webp" srcset="' + b + '-800.webp 800w, ' + b + '-1600.webp 1600w" sizes="(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc(100vw - 40px), (max-width: 1239px) calc((100vw - 84px) * 0.475), 549px" /><img src="' + b + '.png" width="1672" height="941" alt="' + D.heroAlt + '" fetchpriority="high" /></picture>';
}

function buildJsonLd(art, ed, edition, htmlLang, url, rootUrl) {
  const L = ed.head[htmlLang].ld, T = ed[htmlLang];
  const image = rootUrl + L.image;
  const faq = faqObj(art, ed, L.faqLang, rootUrl);
  const alt = ed[other(htmlLang)].title;
  if (L.style === 'inline') { // gaya A2: penulis ditulis langsung, tanpa node Person/publisher
    delete faq.url;
    const o = { '@type': 'FAQPage', inLanguage: faq.inLanguage, mainEntity: faq.mainEntity };
    return { '@context': 'https://schema.org', '@graph': [
      { '@type': 'BlogPosting', headline: T.title, alternativeHeadline: alt, description: L.desc, inLanguage: htmlLang, author: { '@type': 'Person', name: 'Febrianto Widyoutomo', ...(L.authorUrl ? { url: SITE } : {}) }, datePublished: art.date, dateModified: ed.dateModified, mainEntityOfPage: url, url, image },
      o, crumbObj(ed, htmlLang, rootUrl, true)] };
  }
  const person = { '@type': 'Person', '@id': SITE + '#person', name: 'Febrianto Widyoutomo', ...(L.personUrl ? { url: SITE } : {}) };
  const author = { '@id': SITE + '#person', ...(L.authorUrl ? { url: SITE } : {}) };
  return { '@context': 'https://schema.org', '@graph': [
    person,
    { '@type': 'BlogPosting', mainEntityOfPage: url, headline: T.title, description: L.desc, inLanguage: htmlLang, author, publisher: { '@id': SITE + '#person' }, datePublished: art.date, dateModified: ed.dateModified, alternativeHeadline: alt, url, image },
    faq, crumbObj(ed, htmlLang, rootUrl)] };
}
function crumbObj(ed, l, rootUrl, noItem) {
  return { '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: I18N[l].home, item: SITE },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: SITE + 'blog/' },
    { '@type': 'ListItem', position: 3, name: ed[l].title, ...(noItem ? {} : { item: rootUrl }) },
  ] };
}
function faqObj(art, ed, l, rootUrl) {
  return { '@type': 'FAQPage', mainEntity: ed.faq[l].map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })), inLanguage: l, url: rootUrl };
}

function scripts(art, ed, edition, ctx, jsonld) {
  const sub = edition !== 'root';
  const rootUrl = SITE + 'blog/' + art.slug + '/';
  const config = { titles: { en: ed.en.title, id: ed.id.title }, descriptions: { en: ed.en.desc, id: ed.id.desc } };
  if (ed.langScript === 'v2') config.breadcrumb = { en: crumbObj(ed, 'en', rootUrl, true), id: crumbObj(ed, 'id', rootUrl, true) };
  config.faq = { en: faqObj(art, ed, 'en', rootUrl), id: faqObj(art, ed, 'id', rootUrl) };
  if (ed.langScript === 'v2') for (const l of ['en', 'id']) { const f = config.faq[l]; config.faq[l] = { '@type': f['@type'], inLanguage: f.inLanguage, mainEntity: f.mainEntity }; }
  const lang = P('script-lang-' + ed.langScript + '.js').replace('{{CONFIG}}', () => JSON.stringify(config)).replace('{{FROMLOC}}', () => sub ? P('fromloc-fixed.js').replace('{{L}}', edition).replace(ed.langScript === 'v2' ? '\n\n' : '\0', '\n') : P('fromloc-root.js'));
  let out = lang + P('script-share.js') + P('script-checklist.js') + (ed.pmKey ? P('script-pm.js').replace('{{K}}', ed.pmKey) : '');
  if (sub) out += P('script-sec.js');
  return out + '</body></html>\n';
}

module.exports = { renderArticle };
