'use strict';
// Halaman artikel stub (satu bahasa per berkas, tanpa halaman root): preview/blog/<slug>/{en,id}/index.html.
// Bagian tetap ada di src/partials/stub-*.html; yang berubah per artikel ada di data (src/preview/<slug>.json).
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..');
const P = (n) => fs.readFileSync(path.join(SRC, 'partials', n), 'utf8');
const SITE = 'https://punokawan.github.io/febriwidyo/';
const META = { en: { loc: 'en_US', alt: 'id_ID' }, id: { loc: 'id_ID', alt: 'en_US' } };

function renderStub(page, l) {
  const L = page.langs[l], O = page.langs[l === 'en' ? 'id' : 'en'], slug = page.slug, base = SITE + 'blog/' + slug + '/';
  const url = base + l + '/', faq = L.faq || [];
  const body = fs.readFileSync(path.join(SRC, 'preview', slug, L.body), 'utf8');
  const faqHtml = '<div class="faq-list">' + faq.map((x) => '<details class="faq-item"><summary>' + x.q + '</summary><p>' + x.a + '</p></details>').join('\n') + '</div>\n';
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'BlogPosting', headline: L.title, description: L.desc, inLanguage: l, author: { '@type': 'Person', name: 'Febrianto Widyoutomo', url: SITE }, dateModified: L.dateModified, url, mainEntityOfPage: url, isPartOf: { '@type': 'CreativeWorkSeries', name: L.series } },
    { '@type': 'FAQPage', inLanguage: l, mainEntity: (L.faqLd || faq).map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) },
    { '@type': 'BreadcrumbList', itemListElement: [[L.crumb[0], SITE], [L.crumb[1], SITE + 'blog/'], [L.crumb[2], url]].map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[0], item: x[1] })) },
  ] };
  return P('stub-pre-' + l + '.html') + '<title>' + L.title + '</title>\n<meta name="description" content="' + L.desc + '" />\n' + P('stub-mid-' + L.mid + '.html')
    + '<!-- ' + L.comment + ' -->\n'
    + '<link rel="canonical" href="' + url + '" />\n<link rel="alternate" hreflang="id" href="' + base + 'id/" />\n<link rel="alternate" hreflang="en" href="' + base + 'en/" />\n<link rel="alternate" hreflang="x-default" href="' + base + 'en/" />\n'
    + '<meta property="og:type" content="article" />\n<meta property="og:url" content="' + url + '" />\n<meta property="og:title" content="' + L.title + '" />\n<meta property="og:description" content="' + L.desc + '" />\n'
    + '<meta property="og:locale" content="' + META[l].loc + '" />\n<meta property="og:locale:alternate" content="' + META[l].alt + '" />\n'
    + '<meta name="twitter:card" content="summary_large_image" />\n<meta name="twitter:title" content="' + L.title + '" />\n<meta name="twitter:description" content="' + L.desc + '" />\n'
    + '<script id="structured-data" type="application/ld+json">' + JSON.stringify(ld, null, 2) + '</script>\n'
    + P('stub-spcss.html') + '</head><body>\n' + L.banner + '<div lang="' + l + '" data-language="' + l + '">\n' + P('stub-header-' + l + '.html') + '<main>\n'
    + '<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">\n  <div class="article-hero">\n    <div>\n'
    + '      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + SITE + '">' + L.crumb[0] + '</a><span aria-hidden="true">/</span><a href="../../">' + L.crumb[1] + '</a><span aria-hidden="true">/</span><span>' + L.crumbSeries + '</span></nav>\n'
    + '      <p class="kicker">' + L.kicker + ' <span class="badge-draft">' + L.badge + '</span></p>\n      <h1>' + L.h1 + '</h1>\n      <p class="lead">' + L.lead + '</p>\n'
    + '      <div class="byline"><span class="avatar" aria-hidden="true">FW</span><a href="' + SITE + '">Febrianto Widyoutomo</a><span class="dot">·</span><time datetime="' + L.dt + '">' + L.dateText + '</time><span class="dot">·</span><span>' + L.read + '</span></div>\n    </div>\n'
    + '    <figure class="hero-figure"><img src="' + L.heroSrc + '" width="' + (L.heroSize || '1600x900').split('x')[0] + '" height="' + (L.heroSize || '1600x900').split('x')[1] + '" alt="' + L.heroAlt + '" fetchpriority="high" /></figure>\n  </div>\n</div></section>\n'
    + '<div class="shell post-layout">\n  <details class="toc" open><summary>' + L.tocTitle + '</summary><ol>' + L.toc + '</ol></details>\n  <article class="prose">\n'
    + body.replace('{{faq}}', () => faqHtml) + '      ' + L.pager + '\n  </article>\n  <aside class="aside">\n    <div class="cta-dark">' + L.cta + '</div>\n'
    + '    <div class="side-card"><p class="kicker">// ' + L.sideKick + '</p><h3>' + L.crumbSeries + '</h3><p>' + L.sideLine + '</p><a class="more" href="../../' + L.seriesSlug + '/' + l + '/">' + L.moreSeries + '&nbsp;→</a><br><a class="more" href="../../">' + L.moreAll + '&nbsp;→</a></div>\n'
    + '    ' + P('stub-tail-' + l + '.html');
}
module.exports = { renderStub };
