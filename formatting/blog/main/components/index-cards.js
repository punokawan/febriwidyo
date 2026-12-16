'use strict';
// Kartu halaman indeks blog: kartu pilihan, kartu artikel (tab Posts), dan kartu serial dengan slider ringkas (tab Serial).
const { fill, fmtDate, esc, escAttr } = require('../lib/util.js');
const { picture } = require('./figure.js');

const ICON = {
  posts: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  series: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M6 5h12M9 2h6"/></svg>',
  search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
};
const norm = (s) => s.toLowerCase();

// teks pencarian: judul, ringkasan, kategori artikel dan indeks, tingkat (dua bahasa), tag
function searchText(ctx, slug, L) {
  const a = ctx.article(slug), m = a.meta, I = ctx.index;
  const cat = I.cats.find((c) => c.key === m.idx.cat), lv = I.levels.find((l) => l.key === m.idx.level);
  const tags = m.idx.tags.split(' ');
  return norm([a.text[L].title, (m.idx.card || m.card)[L], ctx.site.cats[m.cat][L], cat[L], lv.en, lv.id].join(' ')) + ' ' + I.tags.filter((t) => tags.includes(t.key)).map((t) => norm(t[L])).join(' ');
}
function attrs(ctx, slug, L, kind) {
  const m = ctx.article(slug).meta.idx;
  return ' data-' + kind + '="" data-cat="' + m.cat + '" data-level="' + m.level + '" data-tags="' + escAttr(m.tags) + '" data-text="' + escAttr(searchText(ctx, slug, L)) + '"';
}
const byline = (ctx, a, L) => '<div class="byline"><span class="avatar" aria-hidden="true">' + ctx.site.author.mark + '</span><span>' + ctx.site.author.name + '</span><span class="dot">·</span><time datetime="' + a.meta.date + '">' + fmtDate(a.meta.date, L, ctx.site) + '</time><span class="dot">·</span><span>' + fill(ctx.site.ui[L].minRead, { n: a.meta.readMin[L] }) + '</span></div>';

function featured(ctx, slug, L) {
  const a = ctx.article(slug), I = ctx.index, x = I.text[L], href = ctx.pageHref(slug, ctx.page);
  const cat = I.cats.find((c) => c.key === a.meta.idx.cat);
  return '<article class="featured"' + attrs(ctx, slug, L, 'post') + '>\n    <a class="featured-media" href="' + href + '" tabindex="-1" aria-hidden="true">' + picture(ctx, a, a.meta.cardImage || a.meta.hero, '', 'card', ctx.imageDir(slug)) + '</a>\n' +
    '    <div class="featured-body">\n      <div class="meta-line"><span class="cat">' + esc(cat[L]) + '</span><span class="badge-new">' + esc(x.newBadge) + '</span></div>\n' +
    '      <h2><a href="' + href + '">' + esc(a.text[L].title) + '</a></h2>\n      <p>' + esc(a.meta.card[L]) + '</p>\n      ' + byline(ctx, a, L) + '\n' +
    '      <div><a class="btn btn-dark" href="' + href + '">' + esc(x.readBtn) + '</a></div>\n    </div>\n  </article>';
}

// penanda seri pada kartu: "Serial F · 2/14" atau, bila artikel punya partLabel, "Serial M · Edisi Tahunan 2026"
function seriesTag(ctx, slug, L) {
  const a = ctx.article(slug), ser = ctx.seriesOf(slug), ui = ctx.site.ui[L], x = ctx.index.text[L];
  const p = ser.articles.indexOf(slug) + 1, n = ctx.total(ser);
  const m = a.meta;
  if (m.partLabel) return { text: ui.series + ' ' + ser.letter + ' · ' + m.partLabel[L], title: fill(x.sTagEdition, { c: ctx.code(slug), l: ser.letter, t: ser.title[L] }) };
  return { text: ui.series + ' ' + ser.letter + ' · ' + p + '/' + n, title: ui.part + ' ' + p + ' ' + ui.of + ' ' + n + ', ' + ui.series + ' ' + ser.letter };
}
function postCard(ctx, slug, L) {
  const a = ctx.article(slug), I = ctx.index, m = a.meta, ui = ctx.site.ui[L], x = I.text[L], href = ctx.pageHref(slug, ctx.page);
  const cat = I.cats.find((c) => c.key === m.idx.cat), lv = I.levels.find((l) => l.key === m.idx.level);
  const ser = ctx.seriesOf(slug), st = seriesTag(ctx, slug, L);
  return '<article class="card"' + attrs(ctx, slug, L, 'card') + '><a class="card-media" href="' + href + '" tabindex="-1" aria-hidden="true">' + picture(ctx, a, m.cardImage || m.hero, '', 'card', ctx.imageDir(slug)) + '</a>' +
    '<div class="card-body"><div class="card-top"><span class="cat">' + esc((m.idx.catLabel || cat)[L]) + '</span><a class="s-tag" href="' + ctx.seriesHref(ser, ctx.page) + '" title="' + escAttr(st.title) + '">' + esc(st.text) + '</a></div>' +
    '<h3><a href="' + href + '">' + esc(a.text[L].title) + '</a></h3><p>' + esc((m.idx.card || m.card)[L]) + '</p><p class="card-out">' + esc(m.idx.out[L]) + '</p>' +
    '<p class="meta-line"><span class="lvl lv-' + lv.n + '" title="' + escAttr(x.levelTitle + ' ' + lv[L]) + '"><b aria-hidden="true"><i></i><i></i><i></i></b>' + esc(lv[L]) + '</span><span>·</span><span>' + fill(ui.minRead, { n: m.readMin[L] }) + '</span><time datetime="' + m.date + '" class="ml-date">' + fmtDate(m.date, L, ctx.site) + '</time></p></div></article>';
}

function searchCard(ctx, L) {
  const I = ctx.index, x = I.text[L];
  const opt = (v, t) => '<option value="' + escAttr(v) + '">' + esc(t) + '</option>';
  return '<div class="search-card" role="search">\n    <h2>' + esc(x.searchTitle) + '</h2>\n    <div class="search-row">\n' +
    '      <div class="field"><label for="q-' + L + '">' + esc(x.qLabel) + '</label><div class="input-wrap">' + ICON.search + '<input id="q-' + L + '" type="search" data-q="" placeholder="' + escAttr(x.qPlaceholder) + '" autocomplete="off"></div></div>\n' +
    '      <div class="field"><label for="c-' + L + '">' + esc(x.cLabel) + '</label><select id="c-' + L + '" data-c="">' + opt('', x.cAll) + I.cats.map((c) => opt(c.key, c[L])).join('') + '</select></div>\n' +
    '      <div class="field"><label for="t-' + L + '">' + esc(x.tLabel) + '</label><select id="t-' + L + '" data-t="">' + opt('', x.tAll) + I.tags.map((t) => opt(t.key, t[L])).join('') + '</select></div>\n' +
    '      <div class="field"><label for="lv-' + L + '">' + esc(x.lvLabel) + '</label><select id="lv-' + L + '" data-lv="">' + opt('', x.lvAll) + I.levels.map((l) => opt(l.key, l[L])).join('') + '</select></div>\n    </div>\n' +
    '    <p class="result-line" aria-live="polite" data-result="">' + esc(I.text[L].result).replace('{n}', '<strong>' + I.order.length + '</strong>') + '</p>\n  </div>';
}
function topics(ctx, L) {
  const I = ctx.index, x = I.text[L], n = (k) => I.order.filter((s) => ctx.article(s).meta.idx.cat === k).length;
  const chip = (k, t, c, on) => '<button type="button" class="chip" data-cat="' + k + '" aria-pressed="' + on + '">' + esc(t) + ' <b>' + c + '</b></button>';
  return '<div class="topics"><span>' + esc(x.topics) + '</span><div class="chips" role="group" aria-label="' + escAttr(x.topics) + '">' + chip('', x.chipAll, I.order.length, true) + I.cats.map((c) => chip(c.key, c[L], n(c.key), false)).join('') + '</div></div>';
}
function tabs(ctx, L) {
  const I = ctx.index, x = I.text[L];
  const tab = (k, icon, t, n, on) => '<button type="button" role="tab" class="ig-tab" id="tab-' + k + '-' + L + '" data-tab="' + k + '" aria-controls="panel-' + k + '-' + L + '" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '">' + icon + '<span>' + esc(t) + '</span><b>' + n + '</b></button>';
  return '<div class="ig-tabs" role="tablist" aria-label="' + escAttr(x.tabsLabel) + '" hidden>' + tab('posts', ICON.posts, x.tabPosts, I.order.length, true) + tab('series', ICON.series, x.tabSeries, I.seriesOrder.length, false) + '</div>';
}

// kartu serial dengan slider ringkas: sampul seri lalu satu lembar per artikel terbit
function seriesCard(ctx, ser, L) {
  const I = ctx.index, x = I.text[L], ui = ctx.site.ui[L], c = ser.indexCover, sid = 'sa-s' + ser.letter.toLowerCase() + '-' + L;
  const shown = ser.articles.filter((s) => ctx.article(s).meta.slide); // artikel tanpa lembar (draft, usulan) tidak masuk slider
  const published = ser.articles.filter((s) => ctx.article(s).meta.status === 'published').length, total = ctx.total(ser);
  const sizes = '(max-width:600px) 92vw, 380px';
  const imgSet = (dir, base) => '<img src="' + ctx.up + dir + '/' + base + '-960.webp?v=' + c.v + '" srcset="' + ctx.up + dir + '/' + base + '-640.webp?v=' + c.v + ' 640w, ' + ctx.up + dir + '/' + base + '-960.webp?v=' + c.v + ' 960w" sizes="' + sizes + '" width="960" height="540" alt="" loading="lazy" decoding="async">';
  const aria = (i, t) => escAttr(fill(ui.slideOf, { i, n: shown.length + 1 }) + ': ' + t);
  const slideEl = (i, label, href, media, code, badge, live, title) => '<div class="sa-slide" role="group" aria-roledescription="' + x.carousel.slideRole + '" aria-label="' + aria(i, label) + '"><a class="sa-card" href="' + href + '"><span class="sa-media">' + media + '</span><span class="sa-cap"><span class="sa-row"><span class="sa-code">' + code + '</span><span class="sa-badge ' + (live ? 'is-live' : 'is-draft') + '">' + esc(badge) + '</span></span><span class="sa-title">' + esc(title) + '</span></span></a></div>';
  const slides = [slideEl(1, ui.series + ' ' + ser.letter + ': ' + ser.title[L], ctx.seriesHref(ser, ctx.page), imgSet(c.dir, c.base), ser.letter, ser.text[L].coverBadge, true, ser.title[L])]
    .concat(shown.map((slug, i) => {
      const a = ctx.article(slug), s = a.meta.slide, code = ctx.code(slug);
      const media = s.img ? imgSet(ser.slug + '/slides', s.img) : picture(ctx, a, a.meta.cardImage || a.meta.hero, '', 'card', ctx.imageDir(slug));
      return slideEl(i + 2, code + ' ' + s[L] + ', ' + ctx.badge(slug, L), ctx.pageHref(slug, ctx.page), media, code, ctx.badge(slug, L), !ctx.isDraft(slug), s[L]);
    }));
  const pct = Math.round(published / total * 1000) / 10 + '%';
  const one = total === 1 && x.sMetaOne, meta = fill(one ? x.sMetaOne : x.sMeta, { n: total, m: published });
  return '<article class="card s-card"><section class="sa sa-compact" aria-roledescription="' + x.carousel.role + '" aria-label="' + escAttr(fill(x.carouselLabel, { l: ser.letter })) + '" data-dot="' + escAttr(x.carousel.dot) + '"><div class="sa-track" id="' + sid + '" tabindex="0">' + slides.join('') + '</div>' +
    '<div class="sa-ctrl"><button type="button" class="sa-btn sa-prev" aria-controls="' + sid + '" aria-label="' + escAttr(x.carousel.prev) + '">&#8592;</button><div class="sa-dots"></div><span class="sa-status" aria-live="polite"></span><button type="button" class="sa-btn sa-next" aria-controls="' + sid + '" aria-label="' + escAttr(x.carousel.next) + '">&#8594;</button></div></section>' +
    '<div class="card-body"><div class="card-top"><span class="cat">' + esc(x.seriesCat + ' ' + ser.letter) + '</span></div><h3><a href="' + ctx.seriesHref(ser, ctx.page) + '">' + esc(ser.title[L]) + '</a></h3><p>' + esc(ser.text[L].blurb) + '</p>' +
    '<p class="s-meta">' + esc(meta) + '</p><div class="s-bar" role="img" aria-label="' + escAttr(fill(one ? x.sBarLabelOne : x.sBarLabel, { n: total, m: published })) + '"><span style="width:' + pct + '"></span></div>' +
    '<p><a class="btn btn-dark" href="' + ctx.seriesHref(ser, ctx.page) + '">' + esc(x.sBtn) + '</a></p></div></article>';
}
module.exports = { featured, postCard, searchCard, topics, tabs, seriesCard };
