'use strict';
// Layout halaman seri: satu kerangka untuk semua seri; bagian opsional (slider) hanya muncul bila datanya ada.
const header = require('../components/header.js');
const banner = require('../components/banner.js');
const footer = require('../components/footer.js');
const hero = require('../components/series-hero.js');
const cover = require('../components/series-cover.js');
const start = require('../components/series-start.js');
const route = require('../components/series-route.js');
const { seriesCard } = require('../components/card.js');
const { seriesHead } = require('../components/head.js');
const { fmtDate, esc, escAttr, themeCss } = require('../lib/util.js');

// sampul besar di atas halaman seri (opsional): sd-cover, dua ukuran webp di folder bersama
function pageCover(ser, L) {
  if (!ser.pageCover) return '';
  const b = '../../' + ser.pageCover.dir + '/' + ser.pageCover.base;
  return '<figure class="sd-cover"><img src="' + b + '-960.webp" srcset="' + b + '-640.webp 640w, ' + b + '-960.webp 960w" sizes="(max-width:600px) 92vw, 760px" width="960" height="540" alt="' + escAttr(ser.pageCover.alt ? ser.pageCover.alt[L] : '') + '" fetchpriority="high" decoding="async"></figure>\n  ';
}

function block(ctx, ser, L) {
  const x = ser.text[L];
  const cards = ser.articles.map((s, i) => seriesCard(ctx, ser, s, i, L)).join('');
  return '<div lang="' + L + '" data-language="' + L + '"' + (L === ctx.page ? '' : ' hidden') + '>\n' + header(ctx, L) + '\n<main>\n' + hero(ctx, ser, L) + '\n<div class="shell">\n  ' + pageCover(ser, L) + cover(ctx, ser, L) + '\n  ' + start(ctx, ser, L) + '\n' +
    '  <h2 id="' + L + '-order">' + esc(x.orderTitle) + '</h2>\n  ' + route(ctx, ser, L) + '\n  ' + (x.warn ? '<div class="warn-box"><p>' + esc(x.warn) + '</p></div>' : '') + '\n' +
    '  <h2 id="' + L + '-list" style="margin-top:32px">' + esc(x.listTitle) + '</h2>\n  <div class="card-grid">' + cards + '</div>\n' +
    '  <p class="sub" style="margin:28px 0 48px"><time datetime="' + ser.dateModified + '">' + fmtDate(ser.dateModified, L, ctx.site) + '</time></p>\n</div>\n</main>\n' + footer(ctx, L, ctx.preview) + '\n</div>';
}

module.exports = function seriesContent(ctx, ser, page) {
  ctx.page = page;
  const cfg = JSON.stringify({ page, titles: { id: ser.head.id.title, en: ser.head.en.title } });
  return '<!doctype html>\n<html lang="' + page + '"><head>\n' + seriesHead(ctx, ser, page, cfg, themeCss(ser.theme)) + '\n</head><body>\n' + banner(ctx) +
    block(ctx, ser, 'id') + '\n' + block(ctx, ser, 'en') + '\n<script src="../../assets/site.js"></script>\n</body></html>\n';
};
