'use strict';
const { esc } = require('../lib/util.js');
// "Mulai dari mana?": butir dari meta.start tiap artikel terbit, lalu butir tanpa tautan (text.start.extra) untuk bagian yang belum terbit
module.exports = (ctx, ser, L) => {
  const s = ser.text[L].start;
  const items = s.items ? [] : ser.articles.filter((slug) => ctx.article(slug).meta.start).map((slug) => Object.assign({ slug }, ctx.article(slug).meta.start[L]));
  // s.items: daftar urut dari data seri; butir tanpa slug (atau ke usulan) tanpa tautan
  const listed = (s.items || []).map((i) => (i.slug && ctx.visible(i.slug) ? '<li><a href="' + ctx.pageHref(i.slug, ctx.page) + '">' + esc(i.text) + '</a><span>' + esc(i.detail) + '</span></li>' : '<li><strong>' + esc(i.text) + '</strong><span>' + esc(i.detail) + '</span></li>')).join('');
  return '<section class="start-pick" aria-labelledby="' + L + '-start"><h2 id="' + L + '-start">' + esc(s.title) + '</h2><p>' + esc(s.intro) + '</p><ul class="start-list">' +
    items.map((i) => '<li><a href="' + ctx.pageHref(i.slug, ctx.page) + '">' + esc(i.text) + '</a><span>' + esc(i.detail) + '</span></li>').join('') +
    listed + (s.extra || []).map((i) => '<li><strong>' + esc(i.text) + '</strong><span>' + esc(i.detail) + '</span></li>').join('') +
    '</ul><p class="start-note">' + esc(s.note) + '</p></section>';
};
