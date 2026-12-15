'use strict';
// Bagian head khusus artikel: title, canonical, hreflang, og, twitter, JSON-LD.
const { SITE, P } = require('./_lib');
const faq = require('./faq');
const breadcrumb = require('./breadcrumb');
const other = (l) => (l === 'en' ? 'id' : 'en');

function buildJsonLd(ctx, htmlLang) {
  const { page: art, ed, url, rootUrl } = ctx;
  const L = ed.head[htmlLang].ld, T = ed[htmlLang];
  const image = rootUrl + L.image;
  const f = faq.jsonld(ctx, htmlLang, L.faqLang, rootUrl);
  const alt = ed[other(htmlLang)].title;
  if (L.style === 'inline') { // penulis ditulis langsung, tanpa node Person/publisher; urutan kunci dari live
    delete f.url;
    const o = { '@type': 'FAQPage', inLanguage: f.inLanguage, mainEntity: f.mainEntity };
    const au = { '@type': 'Person', name: 'Febrianto Widyoutomo', ...(L.authorUrl ? { url: SITE } : {}) };
    const v = { headline: T.title, alternativeHeadline: alt, description: L.desc, inLanguage: htmlLang, author: au, datePublished: art.date, dateModified: ed.dateModified, mainEntityOfPage: url, url, image: L.image === undefined ? undefined : image };
    const bp = { '@type': 'BlogPosting' }; for (const k of L.bp) bp[k] = v[k];
    return { '@context': 'https://schema.org', '@graph': [bp, o, ...(L.crumb ? [breadcrumb.jsonld(ed, htmlLang, L.crumb === 'itemPage' ? url : rootUrl, L.crumb === 'noitem')] : [])] };
  }
  const person = { '@type': 'Person', '@id': SITE + '#person', name: 'Febrianto Widyoutomo', ...(L.personUrl ? { url: SITE } : {}) };
  const author = { '@id': SITE + '#person', ...(L.authorUrl ? { url: SITE } : {}) };
  return { '@context': 'https://schema.org', '@graph': [
    person,
    { '@type': 'BlogPosting', mainEntityOfPage: url, headline: T.title, description: L.desc, inLanguage: htmlLang, author, publisher: { '@id': SITE + '#person' }, datePublished: art.date, dateModified: ed.dateModified, alternativeHeadline: alt, url, image },
    f, breadcrumb.jsonld(ed, htmlLang, rootUrl)] };
}

// JSON-LD tulisan tangan (ld.raw): hanya daftar tanya/jawab FAQPage yang tetap diambil dari data faq (ld.rawFaqLang).
function rawLd(ctx, ld) {
  const o = JSON.parse(JSON.stringify(ld.raw));
  for (const n of o['@graph']) if (n['@type'] === 'FAQPage') n.mainEntity = faq.jsonld(ctx, ld.rawFaqLang, ld.rawFaqLang, ctx.rootUrl).mainEntity;
  return o;
}

// artikel pratinjau tanpa gambar sampul sendiri: pakai gambar hero yang tampil di halaman (berkasnya ada di preview/blog/<folder>/)
const heroUrl = ({ ed, htmlLang, page }) => {
  const fig = [htmlLang, 'id', 'en'].map((l) => (ed[l] || {}).heroFigure).find(Boolean) || '';
  const m = /<img src="([^"?]+)/.exec(fig);
  return m ? new URL(m[1], SITE + 'preview/blog/' + page.slug + '/').href : SITE + 'preview/blog/' + page.slug + '/';
};

module.exports = {
  head(ctx) {
    const { page: art, ed, sub, url, rootUrl, htmlLang, headKey, HOME_REL } = ctx;
    const H = ed.head[headKey]; // nilai meta diambil dari halaman itu sendiri
    const jsonld = H.ld.raw ? rawLd(ctx, H.ld) : buildJsonLd(ctx, htmlLang);
    const pv = ed.pv || {};
    const ogImage = art.ogImage ? rootUrl + art.ogImage + '.' + (art.ogExt || 'png') : heroUrl(ctx);
    const lines = [
      '<meta name="color-scheme" content="light" />',
      '<title>' + H.title + '</title>',
      '<meta name="description" content="' + H.desc + '" />',
      '<link rel="canonical" href="' + (H.canon === undefined ? url : rootUrl + H.canon) + '" />',
      '<link rel="alternate" hreflang="en" href="' + rootUrl + 'en/" />',
      '<link rel="alternate" hreflang="id" href="' + rootUrl + 'id/" />',
      '<link rel="alternate" hreflang="x-default" href="' + rootUrl + (H.xDef || '') + '" />',
      '<link rel="icon" href="' + HOME_REL + 'favicon-green.svg" type="image/svg+xml" />',
      '<link rel="stylesheet" href="' + (sub ? '../../' : '../') + 'blog-v3.css" />',
      '<meta property="og:type" content="article" />',
      '<meta property="og:url" content="' + (H.canon === undefined ? url : rootUrl + H.canon) + '" />',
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
    ];
    // pratinjau: tanpa canonical dan hreflang bila ed.pv.noCanon; og:url dan og:image selalu ada
    const drop = [pv.noCanon && /rel="canonical"|rel="alternate"/, pv.noOgAlt && /og:image:alt/].filter(Boolean);
    const out = lines.filter((x) => !drop.some((r) => r.test(x)));
    if (H.comments) out.push(...H.comments);
    return out;
  },
};
