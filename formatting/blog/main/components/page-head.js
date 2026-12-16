'use strict';
const { escAttr } = require('../lib/util.js');
const pvAssets = require('./pv-assets.js');

// <head> umum untuk halaman di luar artikel dan seri (indeks, mulai dari sini, glosarium, pengalihan).
// o: { title, desc, canonical, alts: [[hreflang, url]], og: [[property, isi]], twitter: [[name, isi]], ld, links: [html], cfg, locale, noicon }
function pageHead(ctx, o) {
  const S = ctx.site;
  const meta = (k, v, attr) => '<meta ' + (attr || 'name') + '="' + k + '" content="' + escAttr(v) + '" />';
  return [
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    meta('theme-color', S.themeColor),
    ctx.preview ? meta('robots', 'noindex,nofollow') : '',
    '<title>' + escAttr(o.title).replace(/&quot;/g, '"') + '</title>',
    meta('description', o.desc),
    '<link rel="canonical" href="' + o.canonical + '" />',
    (o.alts || []).map(([l, u]) => '<link rel="alternate" hreflang="' + l + '" href="' + u + '" />').join('\n'),
    (o.og || []).map(([k, v]) => meta(k, v, 'property')).join('\n'),
    (o.twitter || []).map(([k, v]) => meta(k, v)).join('\n'),
    o.ld ? '<script id="structured-data" type="application/ld+json">' + JSON.stringify(o.ld, null, 2) + '</script>' : '',
    (o.links || []).join('\n'),
    '<link rel="icon" href="' + ctx.up + 'assets/favicon-green.svg" type="image/svg+xml" />',
    '<link rel="stylesheet" href="' + ctx.up + 'assets/site.css" />',
    pvAssets(ctx, ctx.up, true),
    '<script id="fw-config" type="application/json">' + JSON.stringify(o.cfg) + '</script>',
  ].filter(Boolean).join('\n');
}
module.exports = pageHead;
