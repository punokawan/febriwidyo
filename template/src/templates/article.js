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
  const htmlLang = edition === 'root' ? (ed.defLang || 'en') : edition;
  const headKey = edition === 'root' ? 'en' : edition;
  const url = SITE + 'blog/' + art.slug + '/' + (edition === 'root' ? '' : edition + '/');
  const rootUrl = SITE + 'blog/' + art.slug + '/';
  const text = (k, l) => ed[l][k];
  const ogImage = rootUrl + art.ogImage + '.' + (art.ogExt || 'png');

  /* ---------- head ---------- */
  const jsonld = ed.head[headKey].ld.raw || buildJsonLd(art, ed, edition, htmlLang, url, rootUrl);
  const H = ed.head[headKey]; // nilai meta diambil dari halaman itu sendiri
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
  const series = ctx.seriesOf(art.slug);
  const idx = series.articles.indexOf(art.slug);
  const part = idx + 1, total = series.total || series.articles.length;
  const label = (slug) => (!sub && series.rootCodes ? series.rootCodes : series.codes)[series.articles.indexOf(slug)];
  const target = (slug) => ctx.articles[slug];
  const langSuffix = (l) => (sub ? l + '/' : '');
  const link = (slug, l) => (sub ? '../../' : '../') + slug + '/' + langSuffix(l);

  const serLink = (x) => (!sub && ed.rootSerSfx ? '../' + series.slug + '/' + x + '/' : link(series.slug, x));
  function block(l) {
    const I = I18N[l], D = ed[l];
    const hidden = (ed.defLang ? l === ed.defLang : sub ? l === edition : l === 'en') ? '' : ' hidden';
    const toggle = (cur) => LANGS.slice().sort().reverse() // id, en
      .map((x) => '<a href="' + (sub ? (x === (ed.toggleBlk ? l : edition) ? './' : '../' + x + '/') : '#' + x) + '" data-l="' + x + '" hreflang="' + x + '" aria-current="' + (x === cur) + '">' + x.toUpperCase() + '</a>').join('');
    const LL = ed.pagerEdLang ? edition : l; // bahasa pada akhiran alamat (sebagian halaman memakai bahasa edisi di kedua blok)
    const pagerHref = (slug) => link(slug, LL);
    let pager = '<nav class="series-pager" aria-label="' + (D.pagerAria || fmt(I.pagerAria, { s: series.letter })) + '">';
    const prev = series.articles[idx - 1], next = series.articles[idx + 1];
    if (prev) pager += '<a class="sp-prev" href="' + pagerHref(prev) + '" rel="prev"><span class="sp-dir">' + fmt(I.prev, { p: label(prev) }) + '</span><span class="sp-title">' + ((D.pagerTitles || {}).prev || target(prev).editions.page[l].title) + '</span></a>';
    else if (!D.noEmpty) pager += '<span class="sp-card sp-empty">' + I.pagerEmpty + '</span>';
    if (next) pager += '<a class="sp-next" href="' + pagerHref(next) + '" rel="next"><span class="sp-dir">' + fmt(I.next, { p: label(next) }) + '</span><span class="sp-title">' + ((D.pagerTitles || {}).next || target(next).editions.page[l].title) + '</span></a>';
    else if (D.tail) { const t = D.tail; pager += t.soon ? '<span class="sp-card sp-next sp-soon"><span class="sp-dir">' + t.dir + '</span><span class="sp-title">' + t.title + '</span></span>' : '<a class="sp-next" href="' + link(series.slug, LL) + '"><span class="sp-dir">' + t.dir + '</span><span class="sp-title">' + t.title + '</span></a>'; }
    pager += '</nav><p class="sp-meta">' + (D.spMeta || fmt(I.spMeta, { s: series.letter, n: part, t: total })) + '<a href="' + serLink(ed.metaBlk ? l : LL) + '">' + I.seriesAll + '</a></p>';

    const cards = art.moreRead.map((m) => card(target(m.slug || m), l, I, !!m.plain)).join('') + (D.glos ? glosCard(ctx.seriesList.find((x) => x.slug === D.glos), l) : '');
    const cta = D.cta;
    const share = fmt(P('share.html'), { done: I.shareDone, copy: I.shareCopy });
    const body = shiftIf(edition === 'id' && ed.idBody && ed.idBody[l] ? ed.idBody[l] : D.body);
    function shiftIf(h) { return sub ? shiftHtml(h) : h; }
    return [
      '<div lang="' + l + '" data-language="' + l + '"' + hidden + '>',
      '<header class="site-header"><nav class="shell nav" aria-label="' + (D.navAria || 'Primary navigation') + '">',
      '  <a class="brand" href="' + HOME + '" aria-label="Febrianto Widyoutomo"><span class="brand-mark" aria-hidden="true">FW</span><strong>Febrianto Widyoutomo</strong></a>',
      '  <div class="nav-links"><a href="' + HOME + '#impact">' + I.nav[0] + '</a><a href="' + HOME + '#experience">' + I.nav[1] + '</a><a href="' + HOME + '#work">' + I.nav[2] + '</a><a href="' + BLOG + '" aria-current="page">' + I.blog + '</a><a href="' + HOME + '#contact">' + I.nav[3] + '</a></div>',
      '  <div class="lang-toggle" role="group" aria-label="Bahasa / Language">' + toggle(l) + '</div>',
      '</nav></header>',
      '<main>',
      '<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">',
      '  <div class="article-hero">',
      '    <div>',
      '      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + HOME + '">' + I.home + '</a><span aria-hidden="true">/</span><a href="' + BLOG + '">' + I.blog + '</a><span aria-hidden="true">/</span><span>' + D.cat + '</span></nav>',
      '      <p class="kicker">' + (D.kicker || (l === 'en' ? 'Series ' : 'Serial ') + series.letter + ' · ' + series.title[l] + ' · ' + label(art.slug)) + '</p>',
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
      ...(D.noPager ? [] : ['      ' + pager]),
      '  </article>',
      '  <aside class="aside">',
      '    <div class="cta-dark"><p class="kicker">// ' + (cta.kick || 'Checklist') + '</p><h3>' + cta.title + '</h3><p>' + cta.text + '</p><a class="btn btn-lime btn-block" href="' + cta.href + '">' + cta.btn + '</a></div>',
      '    <div class="side-card"><p class="kicker">' + (D.sideKick ? '// ' + D.sideKick : I.sideSeries) + '</p><h3>' + (D.sideTitle || series.title[l]) + '</h3><p>' + (D.sideLine ? (sub ? shiftHtml(D.sideLine).replace(/(<a href="[^"]*)\/en\/"/g, '$1/' + edition + '/"') : D.sideLine) : fmt(I.sideSeriesLine, { s: series.letter, n: part, t: total })) + '</p><a class="more" href="' + serLink(ed.sideEd ? edition : l) + '">' + (D.seriesAllText || I.seriesAll) + '</a>' + (ed.sideSep || '<br>') + '<a class="more" href="' + BLOG + '">' + I.allArticles + '</a></div>',
      '    <div class="side-card"><p class="kicker">' + I.shareKicker + '</p><h3>' + I.shareTitle + '</h3>' + share,
      '  </aside>',
      '</div>',
      '<section class="more-read"><div class="shell"><h2>' + I.moreRead + '</h2><div class="card-grid">' + cards + '</div></div></section>',
      '</main>',
      '<footer class="site-footer"><div class="shell footer-row"><span>© 2026 Febrianto Widyoutomo</span></div></footer>',
      '</div>',
    ].join('\n') + '\n';
  }

  function glosCard(GS, l) {
    const G = GS.glossary[l];
    const h = (sub ? '../../' : '../') + GS.slug + '/glosarium/' + ((sub && ed.cardSfx) || (!sub && ed.rootCardSfx) ? (sub && ed.glosEd ? edition : l) + '/' : '');
    return '<article class="card card-glos"><a class="card-media glos-media" href="' + h + '" tabindex="-1" aria-hidden="true">A-Z</a><div class="card-body"><div class="card-top"><span class="cat">' + G.cat + '</span></div><h3><a href="' + h + '">' + G.title + '</a></h3><p>' + G.desc + '</p><p><a class="more" href="' + h + '">' + G.cta + '</a></p></div></article>';
  }
  function card(t, l, I, plain) {
    const base = (sub ? '../../' : '../') + t.slug + '/', href = base + (sub && ed.cardSfx ? edition + '/' : !sub && ed.rootCardSfx ? ed.rootCardSfx + '/' : '');
    const tt = (ed[l].cardTitles || {})[t.slug] || t.editions.page[l].title, cat = (ed[l].cardCats || {})[t.slug] || t.editions.page[l].cat;
    const img = base + t.ogImage;
    if (t.ogExt === 'webp') return '<article class="card"><a class="card-media" href="' + href + '" tabindex="-1" aria-hidden="true"><img src="' + img + '.webp" width="1672" height="941" alt="" loading="lazy" /></a><div class="card-body"><div class="card-top"><span class="cat">' + cat + '</span></div><h3><a href="' + href + '">' + tt + '</a></h3><p><a class="more" href="' + href + '">' + I.readArticle + '</a></p></div></article>';
    if (!plain) {
      return '<article class="card"><a class="card-media" href="' + href + '" tabindex="-1" aria-hidden="true"><picture><source type="image/webp" srcset="' + img + '-800.webp 800w' + ((ed[l].card1600 || []).includes(t.slug) ? ', ' + img + '-1600.webp 1600w' : '') + '" sizes="(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc((100vw - 62px) / 2), (max-width: 1239px) calc((100vw - 84px) / 3), 385px" /><img src="' + img + '.png" width="1672" height="941" alt="" loading="lazy" /></picture></a><div class="card-body"><div class="card-top"><span class="cat">' + cat + '</span></div><h3><a href="' + href + '">' + tt + '</a></h3><p><a class="more" href="' + href + '">' + I.readArticle + '</a></p></div></article>';
    }
    return '<article class="card">\n<a class="card-media" href="' + href + '" tabindex="-1" aria-hidden="true">\n<img src="' + img + '.png" width="1672" height="941" alt="" loading="lazy" />\n</a>\n<div class="card-body">\n<div class="card-top">\n<span class="cat">' + cat.replace(/&/g, '&amp;') + '</span>\n</div>\n<h3>\n<a href="' + href + '">' + tt + '</a>\n</h3>\n<p>\n<a class="more" href="' + href + '">' + I.readArticle + '</a>\n</p>\n</div>\n</article>';
  }

  const order = edition === 'root' || edition === 'en' ? ['en', 'id'] : ['en', 'id'];
  const blocks = order.map(block).join('');
  return head + blocks + scripts(art, ed, edition, ctx, jsonld);
}

function heroPicture(art, D, sub) {
  const b = (sub ? '../' : './') + art.hero;
  if (art.heroFmt === 'webp') return '<img src="' + b + '.webp" width="' + (art.heroDims || '1672x941').split('x')[0] + '" height="' + (art.heroDims || '1672x941').split('x')[1] + '" alt="' + D.heroAlt + '" fetchpriority="high" />';
  return '<picture><source type="image/webp" srcset="' + b + '-800.webp 800w, ' + b + '-1600.webp 1600w" sizes="(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc(100vw - 40px), (max-width: 1239px) calc((100vw - 84px) * 0.475), 549px" /><img src="' + b + '.png" width="1672" height="941" alt="' + D.heroAlt + '" fetchpriority="high" /></picture>';
}

function buildJsonLd(art, ed, edition, htmlLang, url, rootUrl) {
  const L = ed.head[htmlLang].ld, T = ed[htmlLang];
  const image = rootUrl + L.image;
  const faq = faqObj(art, ed, htmlLang, L.faqLang, rootUrl);
  const alt = ed[other(htmlLang)].title;
  if (L.style === 'inline') { // penulis ditulis langsung, tanpa node Person/publisher; urutan kunci dari live
    delete faq.url;
    const o = { '@type': 'FAQPage', inLanguage: faq.inLanguage, mainEntity: faq.mainEntity };
    const au = { '@type': 'Person', name: 'Febrianto Widyoutomo', ...(L.authorUrl ? { url: SITE } : {}) };
    const v = { headline: T.title, alternativeHeadline: alt, description: L.desc, inLanguage: htmlLang, author: au, datePublished: art.date, dateModified: ed.dateModified, mainEntityOfPage: url, url, image: L.image === undefined ? undefined : image };
    const bp = { '@type': 'BlogPosting' }; for (const k of L.bp) bp[k] = v[k];
    return { '@context': 'https://schema.org', '@graph': [bp, o, ...(L.crumb ? [crumbObj(ed, htmlLang, L.crumb === 'itemPage' ? url : rootUrl, L.crumb === 'noitem')] : [])] };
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
function faqObj(art, ed, l, faqLang, rootUrl) {
  return { '@type': 'FAQPage', mainEntity: ed.faq[faqLang || l].map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })), inLanguage: faqLang, url: rootUrl };
}

function scripts(art, ed, edition, ctx, jsonld) {
  const sub = edition !== 'root';
  const rootUrl = SITE + 'blog/' + art.slug + '/';
  const config = { titles: { en: ed.en.title, id: ed.id.title }, descriptions: { en: ed.en.desc, id: ed.id.desc } };
  if (ed.langScript === 'v2') config.breadcrumb = { en: crumbObj(ed, 'en', rootUrl, true), id: crumbObj(ed, 'id', rootUrl, true) };
  const edF = edition === 'id' && ed.cfgFaqId ? { ...ed, faq: ed.cfgFaqId } : ed;
  config.faq = { en: faqObj(art, edF, 'en', 'en', rootUrl), id: faqObj(art, edF, 'id', 'id', rootUrl) };
  const keys = ed.head[sub ? edition : 'en'].ld.cfgFaq;
  if (keys) for (const l of ['en', 'id']) { const f = config.faq[l]; config.faq[l] = Object.fromEntries(keys.map((k) => [k, f[k]])); }
  else if (ed.langScript === 'v2') for (const l of ['en', 'id']) { const f = config.faq[l]; config.faq[l] = { '@type': f['@type'], inLanguage: f.inLanguage, mainEntity: f.mainEntity }; }
  const lang = P('script-lang-' + ed.langScript + '.js').replace(ed.cfgNoSemi ? '{{CONFIG}};' : '\0', '{{CONFIG}}').replace('{{CONFIG}}', () => JSON.stringify(config)).replace('{{L}}', edition).replace('{{FROMLOC}}', () => sub ? P('fromloc-fixed.js').replace('{{L}}', edition).replace(ed.fromLocGap ? '\0' : '\n\n', '\n') : P('fromloc-root.js'));
  let out = lang + P('script-share.js') + (ed.noChecklist ? '' : P('script-checklist.js')) + (ed.pmKey ? P('script-pm.js').replace('{{K}}', ed.pmKey) : '');
  if (sub && !ed.noSec) out += P('script-sec.js');
  return out + (ed.bodyGap ? '\n' : '') + '</body></html>\n';
}

module.exports = { renderArticle };
