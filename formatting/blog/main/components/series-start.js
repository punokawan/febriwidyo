'use strict';
const { esc } = require('../lib/util.js');
module.exports = (ctx, ser, L) => {
  const s = ser.text[L].start;
  const items = ser.articles.filter((slug) => ctx.article(slug).meta.start).map((slug) => Object.assign({ slug }, ctx.article(slug).meta.start[L]));
  return '<section class="start-pick" aria-labelledby="' + L + '-start"><h2 id="' + L + '-start">' + esc(s.title) + '</h2><p>' + esc(s.intro) + '</p><ul class="start-list">' +
    items.map((i) => '<li><a href="' + ctx.pageHref(i.slug, ctx.page) + '">' + esc(i.text) + '</a><span>' + esc(i.detail) + '</span></li>').join('') +
    '</ul><p class="start-note">' + esc(s.note) + '</p></section>';
};
