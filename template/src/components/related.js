'use strict';
// "Baca lagi": kartu artikel lain (art.moreRead) + kartu glosarium bila D.glos diisi.
const { P, seriesInfo } = require('./_lib');
const I18N = require('../i18n.json');

module.exports = {
  render(D, l, ctx) {
    const { sub, ed, edition, page: art } = ctx;
    const I = I18N[l];
    const target = (slug) => ctx.global.articles[slug];
    if (D.relatedRaw) return '<section class="more-read"><div class="shell"><h2>' + I.moreRead + '</h2><div class="card-grid">' + ctx.shift(D.relatedRaw) + '</div></div></section>\n';
    const cards = art.moreRead.map((m) => card(target(m.slug || m), l, I, !!m.plain, ctx, !!m.flat)).join('') + (D.glos ? glosCard(ctx.global.seriesList.find((x) => x.slug === D.glos), l, ctx) : '');
    return '<section class="more-read"><div class="shell"><h2>' + I.moreRead + '</h2><div class="card-grid">' + cards + '</div></div></section>\n';
  },
};

function glosCard(GS, l, ctx) {
  const { sub, ed, edition } = ctx;
  const G = GS.glossary[l];
  const h = (sub ? '../../' : '../') + GS.slug + '/glosarium/' + ((sub && ed.cardSfx) || (!sub && ed.rootCardSfx) ? (sub && ed.glosEd ? edition : l) + '/' : '');
  return '<article class="card card-glos"><a class="card-media glos-media" href="' + h + '" tabindex="-1" aria-hidden="true">A-Z</a><div class="card-body"><div class="card-top"><span class="cat">' + G.cat + '</span></div><h3><a href="' + h + '">' + G.title + '</a></h3><p>' + G.desc + '</p><p><a class="more" href="' + h + '">' + G.cta + '</a></p></div></article>';
}
function card(t, l, I, plain, ctx, flat) {
  const { sub, ed, edition } = ctx;
  const base = (sub ? '../../' : '../') + t.slug + '/', href = base + (sub && ed.cardSfx ? (ed.cardSfx === 'l' || !t.editions ? l : edition) + '/' : !sub && ed.rootCardSfx ? ed.rootCardSfx + '/' : '');
  const pg = t.editions ? t.editions.page[l] : t.langs[l]; // artikel biasa, atau stub (satu berkas per bahasa, kategori dari cardCats)
  const tt = (ed[l].cardTitles || {})[t.slug] || pg.title, cat = (ed[l].cardCats || {})[t.slug] || pg.cat;
  const S = (ed[l].cardImgSrc || {})[t.slug]; // sampul penuh {src, w, h}, jalur dari folder blog
  const img = base + (((ed[l].cardImgs || {})[t.slug]) || t.ogImage);
  const bd = (nl) => (nl ? '\n' : '') + (((ed[l].cardBadges || []).includes(t.slug)) ? '<span class="badge-draft">' + I.draftBadge + '</span>' + (nl ? '\n' : '') : '');
  if (S || t.ogExt === 'webp' || flat) return '<article class="card"><a class="card-media" href="' + href + '" tabindex="-1" aria-hidden="true"><img src="' + (S ? (sub ? '../../' : '../') + S.src : img + '.' + (t.ogExt || 'png')) + '" width="' + (S ? S.w : 1672) + '" height="' + (S ? S.h : 941) + '" alt="" loading="lazy" /></a><div class="card-body"><div class="card-top"><span class="cat">' + cat + '</span>' + bd(false) + '</div><h3><a href="' + href + '">' + tt + '</a></h3><p><a class="more" href="' + href + '">' + I.readArticle + '</a></p></div></article>';
  if (!plain) {
    return '<article class="card"><a class="card-media" href="' + href + '" tabindex="-1" aria-hidden="true"><picture><source type="image/webp" srcset="' + img + '-800.webp 800w' + ((ed[l].card1600 || []).includes(t.slug) ? ', ' + img + '-1600.webp 1600w' : '') + '" sizes="(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc((100vw - 62px) / 2), (max-width: 1239px) calc((100vw - 84px) / 3), 385px" /><img src="' + img + '.png" width="1672" height="941" alt="" loading="lazy" /></picture></a><div class="card-body"><div class="card-top"><span class="cat">' + cat + '</span>' + bd(false) + '</div><h3><a href="' + href + '">' + tt + '</a></h3><p><a class="more" href="' + href + '">' + I.readArticle + '</a></p></div></article>';
  }
  return '<article class="card">\n<a class="card-media" href="' + href + '" tabindex="-1" aria-hidden="true">\n<img src="' + img + '.png" width="1672" height="941" alt="" loading="lazy" />\n</a>\n<div class="card-body">\n<div class="card-top">\n<span class="cat">' + cat.replace(/&/g, '&amp;') + '</span>' + bd(true) + '</div>\n<h3>\n<a href="' + href + '">' + tt + '</a>\n</h3>\n<p>\n<a class="more" href="' + href + '">' + I.readArticle + '</a>\n</p>\n</div>\n</article>';
}
