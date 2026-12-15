'use strict';
// Bagian head khusus halaman serial (CollectionPage): title, canonical, hreflang, og, JSON-LD, ikon, css.
const { SITE } = require('./_lib');

module.exports = {
  head(ctx) {
    const { page: S, ed, edition, sub, url, htmlLang: hl } = ctx;
    const H = ed.head;
    const al = hl === 'id' ? 'en' : 'id';
    const loc = { id: 'id_ID', en: 'en_US' };
    return [
      '<title>' + H.title + '</title>',
      '<meta name="description" content="' + H.desc + '" />',
      ...(H.noCanon ? [] : [
        '<link rel="canonical" href="' + url + '" />',
        ...['en', 'id'].map((x) => '<link rel="alternate" hreflang="' + x + '" href="' + SITE + 'blog/' + S.slug + '/' + x + '/" />'),
        '<link rel="alternate" hreflang="x-default" href="' + SITE + 'blog/' + S.slug + '/" />',
      ]),
      '<meta property="og:type" content="website" />',
      '<meta property="og:url" content="' + url + '" />',
      '<meta property="og:title" content="' + H.title + '" />',
      '<meta property="og:description" content="' + H.desc + '" />',
      '<meta property="og:image" content="' + SITE + 'blog/' + H.og + '" />',
      '<meta property="og:locale" content="' + loc[hl] + '" />',
      '<meta property="og:locale:alternate" content="' + loc[al] + '" />',
      '<meta name="twitter:card" content="summary_large_image" />',
      '<script type="application/ld+json">' + H.ld + '</script>',
      '<link rel="icon" href="' + ctx.sh('../../favicon-green.svg') + '" type="image/svg+xml" />',
      '<link rel="stylesheet" href="' + ctx.sh('../blog-v3.css') + '" />',
    ];
  },
};
