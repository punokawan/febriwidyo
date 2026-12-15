'use strict';
// Pembantu bersama komponen (bukan komponen). Awalan "_" berarti dilewati pemuat komponen.
const fs = require('fs');
const path = require('path');
const { SITE, shiftHtml, deeper } = require('../../tools/lib');

const P = (n) => fs.readFileSync(path.join(__dirname, '..', 'partials', n), 'utf8');
const strip = (h) => h.replace(/ ?(<sup class="cite">.*?<\/sup>)+/g, "").replace(/<[^>]+>/g, "").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

// Info serial dari sebuah artikel: kode bagian, tautan sebelum/sesudah, dst.
function seriesInfo(ctx) {
  const { page: art, sub, ed, edition } = ctx;
  const series = ctx.global.seriesOf(art.slug) || { slug: '', articles: [], codes: [], title: {} }; // artikel di luar serial (kicker dan kartu samping dari data)
  const idx = series.articles.indexOf(art.slug);
  const label = (slug) => (!sub && series.rootCodes ? series.rootCodes : series.codes)[series.articles.indexOf(slug)];
  const link = (slug, l) => (sub ? '../../' : '../') + slug + '/' + (sub ? l + '/' : '');
  const serLink = (x) => (!sub && ed.serLinkUp ? '../' : !sub && ed.rootSerSfx ? '../' + series.slug + '/' + x + '/' : link(series.slug, x));
  return { series, idx, part: idx + 1, total: series.total || series.articles.length, label, link, serLink, target: (slug) => ctx.global.articles[slug] };
}
// Teks FAQ yang dipakai halaman ini (halaman id kadang punya teks sendiri, ed.faqId).
const faqItems = (ed, edition, l) => (edition === 'id' && ed.faqId && ed.faqId[l]) || ed.faq[l];

module.exports = { SITE, P, strip, seriesInfo, faqItems, shiftHtml, deeper };
