'use strict';
// Kartu halaman indeks blog: kartu pilihan, kartu artikel (tab Posts), dan kartu serial dengan slider ringkas (tab Serial).
const { fill, fmtDate, esc, escAttr } = require('../lib/util.js');
const { picture } = require('./figure.js');
const { inline } = require('../lib/md.js');

const ICON = {
  posts: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  series: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M6 5h12M9 2h6"/></svg>',
  search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
};
const norm = (s) => s.toLowerCase();

// atribut indeks artikel: terbit dari meta.idx; draft dan usulan (pratinjau) diturunkan dari meta.sc, kode, dan status
function ix(ctx, slug) {
  const a = ctx.article(slug), m = a.meta;
  if (m.idx) return m.idx;
  const I = ctx.index, sc = m.sc;
  return { cat: I.cats.find((c) => c.id === sc.cat.id).key, level: typeof sc.lvl === 'string' ? sc.lvl : I.levels[sc.lvl.n - 1].key, tags: (a.proposal ? 'usulan proposal ' : m.status + ' ') + ctx.code(slug).toLowerCase(), out: sc.out };
}
// teks pencarian: judul, ringkasan, kategori artikel dan indeks, tingkat (dua bahasa), tag
function searchText(ctx, slug, L) {
  const a = ctx.article(slug), m = a.meta, I = ctx.index, x = ix(ctx, slug), pending = m.status !== 'published', ui = ctx.site.ui;
  const cat = I.cats.find((c) => c.key === x.cat), lv = I.levels.find((l) => l.key === x.level);
  const tags = x.tags.split(' ');
  return norm([a.text[L].title, (x.card || m.card || { [L]: '' })[L], pending ? ui.id[m.status] + ' ' + ui.en[m.status] : ctx.site.cats[m.cat][L], cat[L], lv.en, lv.id].join(' ')) + ' ' + I.tags.filter((t) => tags.includes(t.key)).map((t) => norm(t[L])).join(' ');
}
function attrs(ctx, slug, L, kind) {
  const m = ix(ctx, slug);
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
// kartu draft dan usulan di tab Posts (pratinjau): lencana status; usulan tanpa tautan ke halaman
function pendingPostCard(ctx, slug, L) {
  const a = ctx.article(slug), I = ctx.index, m = a.meta, sc = m.sc, ui = ctx.site.ui[L], x = I.text[L], prop = a.proposal, href = prop ? '' : ctx.pageHref(slug, ctx.page);
  const lv = typeof sc.lvl === 'string' ? I.levels.find((l) => l.key === sc.lvl) : sc.lvl, ser = ctx.seriesOf(slug), st = ser && seriesTag(ctx, slug, L);
  const media = picture(ctx, a, m.cardImage || m.hero, m.imgAlt ? m.imgAlt[L] : '', 'card', ctx.imageDir(slug));
  const read = m.readMin && sc.read ? '<span>·</span><span>' + fill(ui.minRead, { n: m.readMin[L] }) + '</span>' : '';
  return '<article class="card ' + (prop ? 'card-prop' : 'card-draft') + '"' + attrs(ctx, slug, L, 'card') + '>' + (prop ? '<div class="card-media" aria-hidden="true">' + media + '</div>' : '<a class="card-media" href="' + href + '" tabindex="-1" aria-hidden="true">' + media + '</a>') +
    '<div class="card-body"><div class="card-top"><span class="cat">' + esc(sc.cat[L]) + '</span>' + (ser ? '<a class="s-tag" href="' + ctx.seriesHref(ser, ctx.page) + '" title="' + escAttr(st.title) + '">' + esc(st.text) + '</a>' : '') + '<span class="' + (prop ? 'sa-badge is-prop' : 'badge-draft') + '">' + ctx.badge(slug, L) + '</span></div>' +
    '<h3>' + (prop ? esc(a.text[L].title) : '<a href="' + href + '">' + esc(a.text[L].title) + '</a>') + '</h3>' + (m.card ? '<p>' + esc(m.card[L]) + '</p>' : '') + '<p class="card-out">' + esc(sc.out[L]) + '</p>' +
    '<p class="meta-line"><span class="lvl lv-' + lv.n + '" title="' + escAttr(x.levelTitle + ' ' + lv[L]) + '"><b aria-hidden="true"><i></i><i></i><i></i></b>' + esc(lv[L]) + '</span>' + read + '<span class="ml-date">' + esc(sc.date ? sc.date[L] : x.unscheduled) + '</span></p></div></article>';
}
function postCard(ctx, slug, L) {
  if (ctx.article(slug).meta.status !== 'published') return pendingPostCard(ctx, slug, L);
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
  // pratinjau: filter status (terbit, draf, usulan)
  const stField = ctx.preview ? '<div class="field"><label for="st-' + L + '">' + esc(x.statusLabel) + '</label><select id="st-' + L + '" data-st="">' + opt('', x.statusAll) + opt('pub', x.statusPub) + opt('draft', x.statusDraft) + opt('prop', x.statusProp) + '</select></div>' : '';
  return '<div class="search-card" role="search">\n    <h2>' + esc(x.searchTitle) + '</h2>\n    <div class="search-row">\n' +
    '      <div class="field"><label for="q-' + L + '">' + esc(x.qLabel) + '</label><div class="input-wrap">' + ICON.search + '<input id="q-' + L + '" type="search" data-q="" placeholder="' + escAttr(x.qPlaceholder) + '" autocomplete="off"></div></div>\n' +
    '      <div class="field"><label for="c-' + L + '">' + esc(x.cLabel) + '</label><select id="c-' + L + '" data-c="">' + opt('', x.cAll) + I.cats.map((c) => opt(c.key, c[L])).join('') + '</select></div>\n' +
    '      <div class="field"><label for="t-' + L + '">' + esc(x.tLabel) + '</label><select id="t-' + L + '" data-t="">' + opt('', x.tAll) + I.tags.map((t) => opt(t.key, t[L])).join('') + '</select></div>\n' +
    '      <div class="field"><label for="lv-' + L + '">' + esc(x.lvLabel) + '</label><select id="lv-' + L + '" data-lv="">' + opt('', x.lvAll) + I.levels.map((l) => opt(l.key, l[L])).join('') + '</select></div>' + stField + '\n    </div>\n' +
    '    <p class="result-line" aria-live="polite" data-result="">' + esc(I.text[L].result).replace('{n}', '<strong>' + I.order.length + '</strong>') + '</p>\n  </div>';
}
function topics(ctx, L) {
  const I = ctx.index, x = I.text[L], n = (k) => I.order.filter((s) => ix(ctx, s).cat === k).length;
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
  const I = ctx.index, x = I.text[L], ui = ctx.site.ui[L], c = ser.indexCover || ser.pageCover, pc = ctx.preview && ser.pvCard, sid = 'sa-s' + ser.letter.toLowerCase() + '-' + L;
  // artikel tanpa lembar tidak masuk slider; di pratinjau draft dan usulan ikut (usulan tanpa tautan), lalu entri "segera" seri sebagai lembar kosong
  const shown = ser.articles.filter((s) => ctx.article(s).meta.slide || (ctx.preview && ctx.article(s).meta.status !== 'published'));
  const soon = ctx.preview ? ser.soon || [] : [];
  const count = (st) => ser.articles.filter((s) => ctx.article(s).meta.status === st).length;
  const published = count('published'), drafts = count('draft'), props = count('proposal'), total = ctx.total(ser);
  const sizes = '(max-width:600px) 92vw, 380px';
  const imgSet = (dir, base) => '<img src="' + ctx.up + dir + '/' + base + '-960.webp?v=' + (c.v || 1) + '" srcset="' + ctx.up + dir + '/' + base + '-640.webp?v=' + (c.v || 1) + ' 640w, ' + ctx.up + dir + '/' + base + '-960.webp?v=' + (c.v || 1) + ' 960w" sizes="' + sizes + '" width="960" height="540" alt="" loading="lazy" decoding="async">';
  const aria = (i, t) => escAttr(fill(ui.slideOf, { i, n: shown.length + soon.length + 1 }) + ': ' + t);
  // lembar memakai teks pendek "belum dijadwalkan" bila jadwal di kartu artikel belum ada (kartu bisa memuat awalan lain, mis. "Prioritas 1 ·")
  const slideDate = (t) => (!t || /belum dijadwalkan|not scheduled/i.test(t) ? x.unscheduled : t);
  const slideEl = (i, label, href, media, code, badge, state, title, cls, date) => '<div class="sa-slide" role="group" aria-roledescription="' + x.carousel.slideRole + '" aria-label="' + aria(i, label) + '"><' + (href ? 'a' : 'div') + ' class="sa-card' + (cls || '') + '"' + (href ? ' href="' + href + '"' : '') + '><span class="sa-media">' + media + '</span><span class="sa-cap"><span class="sa-row"><span class="sa-code">' + code + '</span><span class="sa-badge is-' + state + '">' + esc(badge) + '</span></span><span class="sa-title">' + esc(title) + '</span>' + (date ? '<span class="sa-date">' + esc(date) + '</span>' : '') + '</span></' + (href ? 'a' : 'div') + '></div>';
  // sampul seri di pratinjau: live, soon (terjadwal atau usulan), atau draft (data seri: pvCard.cover)
  const cv = pc ? { live: ['', 'live'], soon: [' is-soon', 'prop'], draft: ['', 'draft'] }[pc.cover] : ['', 'live'];
  const slides = [slideEl(1, ui.series + ' ' + ser.letter + ': ' + ser.title[L], ctx.seriesHref(ser, ctx.page), imgSet(c.dir, c.base), ser.letter, pc && pc.badge ? pc.badge[L] : ser.text[L].coverBadge || fill(ui.parts, { n: total }), cv[1], ser.title[L], cv[0])]
    .concat(shown.map((slug, i) => {
      const a = ctx.article(slug), s = a.meta.slide || a.meta.route.title, code = ctx.code(slug), draft = a.meta.status !== 'published', prop = a.proposal;
      const media = s.own ? imgSet(slug, s.own) : s.img ? imgSet(ser.slug + '/slides', s.img) : picture(ctx, a, a.meta.cardImage || a.meta.hero, '', 'card', ctx.imageDir(slug));
      const badge = prop ? ctx.badge(slug, L) : draft ? ui.draftBadge : ctx.badge(slug, L);
      return slideEl(i + 2, code + ' ' + (draft ? a.text[L].title : s[L]) + ', ' + badge, prop ? '' : ctx.pageHref(slug, ctx.page), media, code, badge, prop ? 'prop' : draft ? 'draft' : 'live', s[L], prop ? ' is-soon' : draft ? ' is-draftcard' : '', draft ? slideDate(a.meta.sc.date && a.meta.sc.date[L]) : '');
    }), soon.map((e, i) => slideEl(shown.length + i + 2, e.code + ' ' + e.title[L] + ', ' + e.state[L], '', '<span class="sa-ph" aria-hidden="true"><b>' + esc(e.ph || '') + '</b><small>' + esc(e.state[L]) + '</small></span>', e.code, e.state[L], 'prop', e.title[L], ' is-soon', x.unscheduled)));
  // pratinjau: status seri (terbit bila ada yang terbit, lalu draf, lalu usulan), bar terbit atau draf, tanggal dari fakta seri, dan catatan
  const stKey = published ? 'live' : drafts ? 'draft' : 'prop', stCls = { live: 'is-live', draft: 'is-draft', prop: 'is-prop' }[stKey];
  const pct = Math.round((published || drafts) / total * 1000) / 10 + '%';
  const dateFact = pc && pc.date !== null && (ser.text[L].facts || []).find((f) => f.indexOf('**') === 0);
  const one = total === 1 && x.sMetaOne;
  // pratinjau: ringkasan seri menyebut draf dan usulan (pvCard.meta bila tidak bisa diturunkan dari hitungan)
  const pvMeta = pc && (pc.meta ? pc.meta[L] : drafts + props ? [fill(ui.parts, { n: total })].concat(published ? fill(ui.kickerLive, { n: published }) : [], drafts ? fill(drafts === 1 ? x.sDraftOne : ui.kickerDraft, { n: drafts, d: drafts }) : [], props ? fill(props === 1 ? x.sPropOne : ui.kickerProposal, { n: props, p: props }) : []).join(', ') : '');
  const meta = pvMeta || fill(one ? x.sMetaOne : x.sMeta, { n: total, m: published });
  return '<article class="card s-card' + (pc && pc.prop ? ' s-prop' : '') + (pc && pc.th ? ' th-' + pc.th : '') + '"><section class="sa sa-compact" aria-roledescription="' + x.carousel.role + '" aria-label="' + escAttr(fill(x.carouselLabel, { l: ser.letter })) + '" data-dot="' + escAttr(x.carousel.dot) + '"><div class="sa-track" id="' + sid + '" tabindex="0">' + slides.join('') + '</div>' +
    '<div class="sa-ctrl"><button type="button" class="sa-btn sa-prev" aria-controls="' + sid + '" aria-label="' + escAttr(x.carousel.prev) + '">&#8592;</button><div class="sa-dots"></div><span class="sa-status" aria-live="polite"></span><button type="button" class="sa-btn sa-next" aria-controls="' + sid + '" aria-label="' + escAttr(x.carousel.next) + '">&#8594;</button></div></section>' +
    '<div class="card-body"><div class="card-top"><span class="cat">' + esc(x.seriesCat + ' ' + ser.letter) + '</span>' + (pc ? '<span class="sa-badge s-st ' + stCls + '">' + esc(ui[{ live: 'published', draft: 'draft', prop: 'proposal' }[stKey]]) + '</span>' : '') + '</div><h3><a href="' + ctx.seriesHref(ser, ctx.page) + '">' + esc(ser.title[L]) + '</a></h3><p>' + esc(ser.text[L].blurb) + '</p>' +
    '<p class="s-meta">' + esc(meta) + '</p>' + (dateFact ? '<p class="s-date">' + inline(pc.date ? pc.date[L] : dateFact) + '</p>' : '') +
    '<div class="s-bar' + (pc && !published && !drafts ? ' s-bar-prop' : '') + '" role="img" aria-label="' + escAttr(pvMeta ? fill(x.sBarLabelPv, { t: meta }) : fill(one ? x.sBarLabelOne : x.sBarLabel, { n: total, m: published })) + '">' + (pc && !published && !drafts ? '' : '<span' + (pc && !published ? ' class="dr"' : '') + ' style="width:' + pct + '"></span>') + '</div>' + (pc && pc.note ? '<p class="s-note">' + esc(pc.note[L]) + '</p>' : '') +
    '<p><a class="btn btn-dark" href="' + ctx.seriesHref(ser, ctx.page) + '">' + esc(x.sBtn) + '</a></p></div></article>';
}
module.exports = { ix, featured, postCard, searchCard, topics, tabs, seriesCard };
