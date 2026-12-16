'use strict';
// Halaman pengalih glosarium Serial A ke glosarium bersama (noindex; di pratinjau noindex,nofollow).
const { esc } = require('../lib/util.js');
module.exports = function moved(ctx, lang, depth) {
  const S = ctx.site, m = S.ui[lang].glossaryMoved;
  const up = '../'.repeat(depth);
  const to = up + 'glosarium/' + lang + '/';
  return '<!doctype html>\n<html lang="' + lang + '"><head>\n<meta charset="utf-8" />\n<meta name="viewport" content="width=device-width, initial-scale=1" />\n<meta http-equiv="refresh" content="0; url=' + to + '" />\n<meta name="robots" content="' + (ctx.preview ? 'noindex,nofollow' : 'noindex') + '" />\n' +
    '<link rel="canonical" href="' + S.blogUrl + 'glosarium/' + lang + '/" />\n<title>' + esc(m.title) + ' | ' + S.author.name + '</title>\n</head><body>\n<p>' + esc(m.text) + ' <a href="' + to + '">' + esc(m.link) + '</a></p>\n</body></html>\n';
};
