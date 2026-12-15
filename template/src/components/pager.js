'use strict';
// Pager sebelum/sesudah dalam serial + baris "Bagian x dari y".
const { fmt } = require('../../tools/lib');
const { seriesInfo } = require('./_lib');
const I18N = require('../i18n.json');

module.exports = {
  render(D, l, ctx) {
    if (D.noPager) return '';
    const { sub, ed, edition, page: art } = ctx;
    const I = I18N[l];
    const { series, idx, part, total, label, link, serLink, target } = seriesInfo(ctx);
    const LL = ed.pagerEdLang ? edition : l; // sebagian halaman memakai bahasa edisi di kedua blok
    const href = (slug) => (ed.pagerRootSfx && !sub ? '../' + slug + '/' + LL + '/' : link(slug, LL)); // pagerRootSfx: tautan pager di berkas root memakai akhiran bahasa
    let pager = '<nav class="series-pager" aria-label="' + (D.pagerAria || fmt(I.pagerAria, { s: series.letter })) + '">';
    const prev = series.articles[idx - 1], next = series.articles[idx + 1];
    const pt = D.pagerTitles || {};
    if (prev) pager += '<a class="sp-prev" href="' + href(prev) + '" rel="prev"><span class="sp-dir">' + fmt(I.prev, { p: label(prev) }) + '</span><span class="sp-title">' + (pt.prev || target(prev).editions.page[l].title) + '</span></a>';
    else if (D.prevSoon) pager += '<span class="sp-card sp-prev sp-soon"><span class="sp-dir">' + D.prevSoon.dir + '</span><span class="sp-title">' + D.prevSoon.title + '</span></span>'; // bagian sebelumnya masih usulan: kartu tanpa tautan
    else if (!D.noEmpty) pager += '<span class="sp-card sp-empty">' + I.pagerEmpty + '</span>';
    const no = D.nextOverride;
    if (no) pager += '<a class="sp-next" href="' + href(no.slug) + '" rel="next"><span class="sp-dir">' + no.dir + '</span><span class="sp-title">' + no.title + '</span></a>';
    else if (next && !D.nextSoon) pager += '<a class="sp-next" href="' + href(next) + '" rel="next"><span class="sp-dir">' + fmt(I.next, { p: label(next) }) + '</span><span class="sp-title">' + (pt.next || target(next).editions.page[l].title) + '</span></a>';
    else if (D.tail && !no) { const t = D.tail; pager += t.soon ? '<span class="sp-card sp-next sp-soon"><span class="sp-dir">' + t.dir + '</span><span class="sp-title">' + t.title + '</span></span>' : '<a class="sp-next" href="' + href(series.slug) + '"><span class="sp-dir">' + t.dir + '</span><span class="sp-title">' + t.title + '</span></a>'; }
    pager += '</nav><p class="sp-meta">' + (D.spMeta || fmt(I.spMeta, { s: series.letter, n: part, t: total })) + '<a href="' + serLink(ed.metaBlk ? l : LL) + '">' + I.seriesAll + '</a></p>';
    return '      ' + pager + '\n';
  },
};
