'use strict';
const { fill, fmtDate, esc } = require('../lib/util.js');
const { picture } = require('./figure.js');

function hero(ctx, art, L) {
  const ui = ctx.site.ui[L];
  const f = art.text[L];
  const ser = ctx.seriesOf(art.slug);
  const cat = ctx.site.cats[art.meta.cat][L];
  const time = (iso) => '<time datetime="' + iso + '">' + fmtDate(iso, L, ctx.site) + '</time>';
  const checked = art.meta.checked ? '<span class="dot">·</span><span class="checked">' + (art.meta.checkedLabel ? art.meta.checkedLabel[L] : ui.lastChecked) + ' ' + time(art.meta.checked) + '</span>' : '';
  return '<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">\n  <div class="article-hero">\n    <div>\n' +
    '      <nav class="breadcrumb" aria-label="' + ui.breadcrumbLabel + '"><a href="' + ctx.site.base + '">' + ui.home + '</a><span aria-hidden="true">/</span><a href="' + ctx.site.blogUrl + '">' + ui.blog + '</a><span aria-hidden="true">/</span><span>' + cat + '</span></nav>\n' +
    '      <p class="kicker">' + ui.series + ' ' + ser.letter + ' · ' + ser.title[L] + ' · ' + ctx.code(art.slug) + '</p>\n' +
    (art.meta.status === 'draft' ? '      <p class="warn-box"><strong>' + ui.draft + '</strong></p>\n' : '') +
    '      <h1>' + esc(f.title) + '</h1>\n      <p class="lead">' + esc(f.lead) + '</p>\n' +
    '      <div class="byline"><span class="avatar" aria-hidden="true">' + ctx.site.author.mark + '</span><a href="' + ctx.site.base + '">' + ctx.site.author.name + '</a><span class="dot">·</span>' + time(art.meta.date) + '<span class="dot">·</span><span>' + fill(ui.minRead, { n: art.meta.readMin[L] }) + '</span>' + checked + '</div>\n' +
    '    </div>\n    <figure class="hero-figure">' + picture(ctx, art, art.meta.hero, f.heroAlt, 'hero', '../') + '</figure>\n  </div>\n</div></section>';
}
module.exports = hero;
