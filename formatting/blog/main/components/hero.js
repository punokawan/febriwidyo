'use strict';
const { fill, fmtDate, esc } = require('../lib/util.js');
const { picture } = require('./figure.js');

function hero(ctx, art, L) {
  const ui = ctx.site.ui[L];
  const f = art.text[L];
  const ser = ctx.seriesOf(art.slug);
  const cat = art.meta.catLabel ? art.meta.catLabel[L] : ctx.site.cats[art.meta.cat][L];
  const time = (iso) => '<time datetime="' + iso + '">' + fmtDate(iso, L, ctx.site) + '</time>';
  // draft: tanggal bisa berawalan ("Draf", "Perkiraan terbit") atau teks bebas bila belum dijadwalkan
  const date = art.meta.dateText ? '<span>' + esc(art.meta.dateText[L]) + '</span>' : art.meta.dateLabel && art.meta.dateLabel[L] ? '<time datetime="' + art.meta.date + '">' + esc(art.meta.dateLabel[L]) + ' ' + fmtDate(art.meta.date, L, ctx.site) + '</time>' : time(art.meta.date);
  const checked = art.meta.checked ? '<span class="dot">·</span><span class="checked">' + (art.meta.checkedLabel ? art.meta.checkedLabel[L] : ui.lastChecked) + ' ' + time(art.meta.checked) + '</span>' : '';
  return '<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">\n  <div class="article-hero">\n    <div>\n' +
    '      <nav class="breadcrumb" aria-label="' + ui.breadcrumbLabel + '"><a href="' + ctx.site.base + '">' + ui.home + '</a><span aria-hidden="true">/</span><a href="' + ctx.site.blogUrl + '">' + ui.blog + '</a><span aria-hidden="true">/</span><span>' + cat + '</span></nav>\n' +
    '      <p class="kicker">' + (ser ? ui.series + ' ' + ser.letter + ' · ' + ser.title[L] + ' · ' + ctx.code(art.slug) + (art.meta.status === 'draft' ? ' <span class="badge-draft">' + ui.draftBadge + '</span>' : '') : esc(art.meta.kicker[L])) + '</p>\n' +
    '      <h1>' + esc(f.title) + '</h1>\n      <p class="lead">' + esc(f.lead) + '</p>\n' +
    '      <div class="byline"><span class="avatar" aria-hidden="true">' + ctx.site.author.mark + '</span><a href="' + ctx.site.base + '">' + ctx.site.author.name + '</a><span class="dot">·</span>' + date + '<span class="dot">·</span><span>' + fill(ui.minRead, { n: art.meta.readMin[L] }) + '</span>' + checked + '</div>\n' +
    '    </div>\n    <figure class="hero-figure">' + picture(ctx, art, art.meta.hero, f.heroAlt, 'hero', '../') + (f.heroNote ? '<figcaption class="ai-note" style="font-size:13px;opacity:.75;margin-top:8px">' + esc(f.heroNote) + '</figcaption>' : '') + '</figure>\n  </div>\n</div></section>';
}
module.exports = hero;
