'use strict';
const { esc, escAttr, fill } = require('../lib/util.js');
const { picture } = require('./figure.js');

// kartu artikel; gambar dan judul diambil dari data artikel tujuan, judul sama dengan H1 tujuan
function card(ctx, slug, L, desc) {
  const a = ctx.article(slug);
  const href = ctx.pageHref(slug, ctx.page);
  const dir = ctx.imageDir(slug);
  return '<article class="card"><a class="card-media" href="' + href + '" tabindex="-1" aria-hidden="true">' + picture(ctx, a, a.meta.cardImage || a.meta.hero, '', 'card', dir) + '</a>' +
    '<div class="card-body"><div class="card-top"><span class="cat">' + (a.meta.catLabel ? a.meta.catLabel[L] : a.meta.sc ? a.meta.sc.cat[L] : ctx.site.cats[a.meta.cat][L]) + '</span>' + (a.meta.status === 'draft' ? '<span class="badge-draft">' + ctx.site.ui[L].draftBadge + '</span>' : '') + '</div>' +
    '<h3><a href="' + href + '">' + esc(a.text[L].title) + '</a></h3>' + (desc && desc[L] ? '<p>' + esc(desc[L]) + '</p>' : '') + '<p><a class="more" href="' + href + '">' + ctx.site.ui[L].readArticle + '</a></p></div></article>';
}
// kartu glosarium serial (halaman glosarium belum masuk pilot, tautan ke live)
function glossaryCard(ctx, ser, L) {
  const g = ser.glossary[L];
  const href = ctx.site.blogUrl + ser.slug + '/glosarium/' + ctx.page + '/';
  return '<article class="card card-glos"><a class="card-media glos-media" href="' + href + '" tabindex="-1" aria-hidden="true">A-Z</a><div class="card-body"><div class="card-top"><span class="cat">' + esc(g.cat) + '</span></div>' +
    '<h3><a href="' + href + '">' + esc(g.title) + '</a></h3><p>' + esc(g.desc) + '</p><p><a class="more" href="' + href + '">' + esc(g.cta) + '</a></p></div></article>';
}
// kartu draft dan usulan di halaman seri (pratinjau): kategori, bagian, lencana, ringkasan, tingkat, dan jadwal dari meta.sc; usulan tanpa tautan
function pendingCard(ctx, ser, slug, i, L) {
  const a = ctx.article(slug);
  const ui = ctx.site.ui[L];
  const sc = a.meta.sc;
  const prop = a.proposal;
  const href = prop ? '' : ctx.pageHref(slug, ctx.page);
  const lv = typeof sc.lvl === 'string' ? ctx.index.levels.find((l) => l.key === sc.lvl) : sc.lvl;
  const lvN = lv.n;
  const media = picture(ctx, a, a.meta.cardImage || a.meta.hero, a.meta.imgAlt ? a.meta.imgAlt[L] : '', 'card', ctx.imageDir(slug));
  const h3 = prop ? esc(a.text[L].title) : '<a href="' + href + '">' + esc(a.text[L].title) + '</a>';
  const n = ctx.total(ser);
  const read = a.meta.readMin && sc.read ? '<span>·</span><span>' + fill(ui.minRead, { n: a.meta.readMin[L] }) + '</span>' : '';
  return '<article class="card ' + (prop ? 'card-prop' : 'card-draft') + '">' + (prop ? '<div class="card-media" aria-hidden="true">' + media + '</div>' : '<a class="card-media" href="' + href + '" tabindex="-1" aria-hidden="true">' + media + '</a>') +
    '<div class="card-body"><div class="card-top"><span class="cat">' + esc(sc.cat[L]) + '</span><span class="s-tag" title="' + fill(ui.partOf, { p: i + 1, n, l: ser.letter }) + '">' + ui.series + ' ' + ser.letter + ' · ' + (i + 1) + '/' + n + '</span><span class="' + (prop ? 'sa-badge is-prop' : 'badge-draft') + '">' + ctx.badge(slug, L) + '</span></div>' +
    '<h3>' + h3 + '</h3>' + (a.meta.card ? '<p>' + esc(a.meta.card[L]) + '</p>' : '') + '<p class="card-out">' + esc(sc.out[L]) + '</p>' +
    '<p class="meta-line"><span class="lvl lv-' + lvN + '" title="' + escAttr(ctx.index.text[L].levelTitle + ' ' + lv[L]) + '"><b aria-hidden="true"><i></i><i></i><i></i></b>' + esc(lv[L]) + '</span>' + read + (sc.date ? '<span class="ml-date">' + esc(sc.date[L]) + '</span>' : '') + '</p></div></article>';
}
// kartu daftar artikel di halaman seri: bagian, lencana terbit, ringkasan kartu dari data seri
function seriesCard(ctx, ser, slug, i, L) {
  const a = ctx.article(slug);
  const ui = ctx.site.ui[L];
  if (a.meta.status !== 'published') return pendingCard(ctx, ser, slug, i, L);
  const href = ctx.pageHref(slug, ctx.page);
  return '<article class="card"><a class="card-media" href="' + href + '" tabindex="-1" aria-hidden="true">' + picture(ctx, a, a.meta.cardImage || a.meta.hero, '', 'card', ctx.imageDir(slug)) + '</a>' +
    '<div class="card-body"><div class="card-top"><span class="cat">' + (a.meta.cardCat ? esc(a.meta.cardCat[L]) : ui.partCat.replace('{p}', i + 1).replace('{c}', ctx.code(slug))) + '</span><span class="badge-new">' + ctx.badge(slug, L) + '</span></div>' +
    '<h3><a href="' + href + '">' + esc(a.text[L].title) + '</a></h3><p>' + esc(a.meta.card[L]) + '</p><p><a href="' + href + '">' + ui.readShort + '</a></p></div></article>';
}
module.exports = { card, glossaryCard, seriesCard };
