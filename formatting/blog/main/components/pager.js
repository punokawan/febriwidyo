'use strict';
const { fill, esc } = require('../lib/util.js');

function pager(ctx, art, L) {
  const ui = ctx.site.ui[L];
  const ser = ctx.seriesOf(art.slug);
  if (!ser) return '';
  const i = ser.articles.indexOf(art.slug);
  const link = (slug) => ctx.pageHref(slug, ctx.page);
  const title = (slug) => esc(ctx.article(slug).text[L].title);
  let prev = '<span class="sp-card sp-empty">' + ui.first + '</span>';
  if (i > 0) {
    const s = ser.articles[i - 1];
    prev = ctx.article(s).proposal ? '<span class="sp-card sp-prev sp-soon"><span class="sp-dir">' + fill(ui.prev, { c: ctx.code(s) }) + ' · ' + ui.proposal + '</span><span class="sp-title">' + title(s) + '</span></span>'
      : '<a class="sp-prev" href="' + link(s) + '" rel="prev"><span class="sp-dir">' + fill(ui.prev, { c: ctx.code(s) }) + '</span><span class="sp-title">' + title(s) + '</span></a>';
  }
  let next;
  if (i < ser.articles.length - 1) {
    const s = ser.articles[i + 1];
    next = ctx.article(s).proposal ? '<span class="sp-card sp-next sp-soon"><span class="sp-dir">' + fill(ui.nextSoon, { c: ctx.code(s), s: ui.proposal }) + '</span><span class="sp-title">' + title(s) + '</span></span>'
      : '<a class="sp-next" href="' + link(s) + '" rel="next"><span class="sp-dir">' + fill(ui.next, { c: ctx.code(s) }) + '</span><span class="sp-title">' + title(s) + '</span></a>';
  } else if (ser.soon && ser.soon.length) {
    const s = ser.soon[0];
    next = '<span class="sp-card sp-next sp-soon"><span class="sp-dir">' + fill(ui.nextSoon, { c: s.code, s: (s.state || ui.notPublished)[L] || ui.notPublished }) + '</span><span class="sp-title">' + esc(s.title[L]) + '</span></span>';
  } else {
    next = '<a class="sp-next" href="' + ctx.seriesHref(ser, ctx.page) + '"><span class="sp-dir">' + fill(ui.complete, { l: ser.letter }) + '</span><span class="sp-title">' + ui.seeSeries + '</span></a>';
  }
  return '<nav class="series-pager" aria-label="' + fill(ui.pagerLabel, { l: ser.letter }) + '">' + prev + next + '</nav>' +
    '<p class="sp-meta">' + ui.series + ' ' + ser.letter + ' · ' + (art.meta.partLabel ? art.meta.partLabel[L] : ui.part + ' ' + (i + 1) + ' ' + ui.of + ' ' + ctx.total(ser)) + ' · <a href="' + ctx.seriesHref(ser, ctx.page) + '">' + ui.wholeSeries + '</a></p>';
}
module.exports = pager;
