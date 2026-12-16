'use strict';
// Edisi akar (blog/<slug>/, blog/<seri>/, blog/): hanya pengalihan ke id/. Canonical ke id/, meta refresh 0, tag og dan twitter tetap, tautan manual ke kedua bahasa. Noindex hanya dengan --preview.
const { escAttr, esc } = require('../lib/util.js');

// o: { title, desc, rootUrl, idUrl, ogType, image, imageAlt, twImage }
module.exports = function redirect(ctx, o) {
  const S = ctx.site;
  const meta = (k, v, attr) => '<meta ' + (attr || 'name') + '="' + k + '" content="' + escAttr(v) + '" />';
  const t = S.ui.id.redirect, e = S.ui.en.redirect;
  return '<!doctype html>\n<html lang="en"><head>\n' + [
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    '<meta http-equiv="refresh" content="0; url=id/" />',
    ctx.preview ? meta('robots', 'noindex,nofollow') : '',
    '<title>' + escAttr(o.title).replace(/&quot;/g, '"') + '</title>',
    meta('description', o.desc),
    '<link rel="canonical" href="' + o.idUrl + '" />',
    meta('og:type', o.ogType, 'property'), meta('og:url', o.rootUrl, 'property'), meta('og:title', o.title, 'property'), meta('og:description', o.desc, 'property'),
    o.image ? meta('og:image', o.image, 'property') : '', o.imageAlt ? meta('og:image:alt', o.imageAlt, 'property') : '',
    meta('og:locale', 'en_US', 'property'), meta('og:locale:alternate', 'id_ID', 'property'),
    meta('twitter:card', 'summary_large_image'),
    o.twImage ? meta('twitter:title', o.title) + '\n' + meta('twitter:description', o.desc) + '\n' + meta('twitter:image', o.twImage) : '',
  ].filter(Boolean).join('\n') + '\n</head><body>\n<p>' + esc(t.text) + ' <a href="id/">' + esc(t.link) + '</a> · ' + esc(e.text) + ' <a href="en/">' + esc(e.link) + '</a></p>\n</body></html>\n';
};
