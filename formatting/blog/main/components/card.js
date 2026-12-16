'use strict';
const { esc, escAttr } = require('../lib/util.js');
const { picture } = require('./figure.js');

// kartu artikel; gambar dan judul diambil dari data artikel tujuan, judul sama dengan H1 tujuan
function card(ctx, slug, L) {
  const a = ctx.article(slug);
  const href = ctx.pageHref(slug, ctx.page);
  const dir = ctx.imageDir(slug);
  return '<article class="card"><a class="card-media" href="' + href + '" tabindex="-1" aria-hidden="true">' + picture(ctx, a, a.meta.cardImage || a.meta.hero, '', 'card', dir) + '</a>' +
    '<div class="card-body"><div class="card-top"><span class="cat">' + ctx.site.cats[a.meta.cat][L] + '</span></div>' +
    '<h3><a href="' + href + '">' + esc(a.text[L].title) + '</a></h3><p><a class="more" href="' + href + '">' + ctx.site.ui[L].readArticle + '</a></p></div></article>';
}
// kartu glosarium serial (halaman glosarium belum masuk pilot, tautan ke live)
function glossaryCard(ctx, ser, L) {
  const g = ser.glossary[L];
  const href = ctx.site.blogUrl + ser.slug + '/glosarium/' + ctx.page + '/';
  return '<article class="card card-glos"><a class="card-media glos-media" href="' + href + '" tabindex="-1" aria-hidden="true">A-Z</a><div class="card-body"><div class="card-top"><span class="cat">' + esc(g.cat) + '</span></div>' +
    '<h3><a href="' + href + '">' + esc(g.title) + '</a></h3><p>' + esc(g.desc) + '</p><p><a class="more" href="' + href + '">' + esc(g.cta) + '</a></p></div></article>';
}
// kartu daftar artikel di halaman seri: bagian, lencana terbit, ringkasan kartu dari data seri
function seriesCard(ctx, ser, slug, i, L) {
  const a = ctx.article(slug);
  const ui = ctx.site.ui[L];
  const href = ctx.pageHref(slug, ctx.page);
  return '<article class="card"><a class="card-media" href="' + href + '" tabindex="-1" aria-hidden="true">' + picture(ctx, a, a.meta.cardImage || a.meta.hero, '', 'card', ctx.imageDir(slug)) + '</a>' +
    '<div class="card-body"><div class="card-top"><span class="cat">' + (a.meta.cardCat ? esc(a.meta.cardCat[L]) : ui.partCat.replace('{p}', i + 1).replace('{c}', ctx.code(slug))) + '</span><span class="badge-new">' + ctx.badge(slug, L) + '</span></div>' +
    '<h3><a href="' + href + '">' + esc(a.text[L].title) + '</a></h3><p>' + esc(a.meta.card[L]) + '</p><p><a href="' + href + '">' + ui.readShort + '</a></p></div></article>';
}
module.exports = { card, glossaryCard, seriesCard };
