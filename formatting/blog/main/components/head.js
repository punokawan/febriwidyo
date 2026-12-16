'use strict';
const { escAttr, fill } = require('../lib/util.js');
const faqC = require('./faq.js');

// Semua tag SEO sama dengan live; satu tambahan: noindex.
function head(ctx, art, page, cfgJson, themeCss) {
  const S = ctx.site;
  const live = (l) => S.blogUrl + art.slug + '/' + l + '/';
  const h = art.head[page];
  const other = page === 'id' ? 'en' : 'id';
  const img = S.blogUrl + art.slug + '/' + art.meta.seo.ogImage;
  const tw = S.blogUrl + art.slug + '/' + art.meta.seo.twitterImage;
  const meta = (k, v, attr) => '<meta ' + (attr || 'name') + '="' + k + '" content="' + escAttr(v) + '" />';
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting', headline: h.title, alternativeHeadline: art.head[other].title, description: h.desc, inLanguage: page,
        author: { '@type': 'Person', name: S.author.name, url: S.base },
        datePublished: art.meta.date, dateModified: art.meta.seo.dateModified, url: live(page), mainEntityOfPage: live(page),
        image: S.blogUrl + art.slug + '/' + (art.meta.seo.ldImage || art.meta.seo.ogImage),
      },
      art.faqLd[page],
      {
        '@type': 'BreadcrumbList',
        itemListElement: [[S.ui[page].home, S.base], [S.ui[page].blog, S.blogUrl], [h.title, live(page)]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
      },
    ],
  };
  return [
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    meta('theme-color', S.themeColor),
    meta('color-scheme', 'light'),
    meta('robots', 'noindex,nofollow'),
    '<title>' + escAttr(h.title).replace(/&quot;/g, '"') + '</title>',
    meta('description', h.desc),
    '<link rel="canonical" href="' + live(page) + '" />',
    '<link rel="alternate" hreflang="en" href="' + live('en') + '" />',
    '<link rel="alternate" hreflang="id" href="' + live('id') + '" />',
    '<link rel="alternate" hreflang="x-default" href="' + S.blogUrl + art.slug + '/" />',
    '<link rel="icon" href="../../assets/favicon-green.svg" type="image/svg+xml" />',
    '<link rel="stylesheet" href="../../assets/site.css" />',
    ctx.preview ? '<link rel="stylesheet" href="../../assets/preview.css" />' : '',
    ...(art.meta.assets || []).map((x) => '<link rel="stylesheet" href="../../assets/' + x + '.css" />'),
    themeCss ? '<style id="theme">' + themeCss + '</style>' : '',
    meta('og:type', 'article', 'property'),
    meta('og:url', live(page), 'property'),
    meta('og:title', h.title, 'property'),
    meta('og:description', h.desc, 'property'),
    meta('og:image', img, 'property'),
    meta('og:image:alt', h.ogAlt, 'property'),
    meta('og:locale', page === 'id' ? 'id_ID' : 'en_US', 'property'),
    meta('og:locale:alternate', page === 'id' ? 'en_US' : 'id_ID', 'property'),
    meta('twitter:card', 'summary_large_image'),
    meta('twitter:title', h.title),
    meta('twitter:description', h.desc),
    meta('twitter:image', tw),
    '<script id="structured-data" type="application/ld+json">' + JSON.stringify(ld, null, 2) + '</script>',
    '<script id="fw-config" type="application/json">' + cfgJson + '</script>',
  ].filter(Boolean).join('\n');
}

// head halaman seri: CollectionPage; tag sama dengan live ditambah noindex
function seriesHead(ctx, ser, page, cfgJson, themeCss) {
  const S = ctx.site;
  const live = (l) => S.blogUrl + ser.slug + '/' + l + '/';
  const h = Object.assign({}, ser.head[page]);
  h.desc = fill(h.desc, { n: ctx.total(ser), m: ser.articles.length });
  const meta = (k, v, attr) => '<meta ' + (attr || 'name') + '="' + k + '" content="' + escAttr(v) + '" />';
  const ld = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: h.title.replace(/ \| .*$/, ''), description: h.desc, url: live(page), inLanguage: page,
    author: { '@type': 'Person', name: S.author.name }, dateModified: ser.dateModified,
    hasPart: ser.articles.filter((s) => !ctx.article(s).proposal).map((s) => ({ '@type': 'BlogPosting', headline: ctx.article(s).text[page].title, url: live(page).replace(ser.slug, s) })),
  };
  return [
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    meta('theme-color', S.themeColor),
    meta('robots', 'noindex,nofollow'),
    '<title>' + escAttr(h.title).replace(/&quot;/g, '"') + '</title>',
    meta('description', h.desc),
    '<link rel="canonical" href="' + live(page) + '" />',
    '<link rel="alternate" hreflang="en" href="' + live('en') + '" />',
    '<link rel="alternate" hreflang="id" href="' + live('id') + '" />',
    '<link rel="alternate" hreflang="x-default" href="' + S.blogUrl + ser.slug + '/" />',
    meta('og:type', 'website', 'property'),
    meta('og:url', live(page), 'property'),
    meta('og:title', h.title, 'property'),
    meta('og:description', h.desc, 'property'),
    meta('og:image', S.blogUrl + ser.ogImage, 'property'),
    meta('og:locale', page === 'id' ? 'id_ID' : 'en_US', 'property'),
    meta('og:locale:alternate', page === 'id' ? 'en_US' : 'id_ID', 'property'),
    meta('twitter:card', 'summary_large_image'),
    '<script type="application/ld+json">' + JSON.stringify(ld, null, 2) + '</script>',
    '<link rel="icon" href="../../assets/favicon-green.svg" type="image/svg+xml" />',
    '<link rel="stylesheet" href="../../assets/site.css" />',
    ctx.preview ? '<link rel="stylesheet" href="../../assets/preview.css" />' : '',
    themeCss ? '<style id="theme">' + themeCss + '</style>' : '',
    '<script id="fw-config" type="application/json">' + cfgJson + '</script>',
  ].filter(Boolean).join('\n');
}
module.exports = head;
module.exports.seriesHead = seriesHead;
