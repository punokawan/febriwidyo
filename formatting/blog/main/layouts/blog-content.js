'use strict';
// Layout artikel: satu kerangka untuk semua artikel. Dua blok bahasa (en tersembunyi dulu), skrip bersama di akhir.
const header = require('../components/header.js');
const banner = require('../components/banner.js');
const footer = require('../components/footer.js');
const hero = require('../components/hero.js');
const toc = require('../components/toc.js');
const body = require('../components/body.js');
const nextstep = require('../components/nextstep.js');
const pager = require('../components/pager.js');
const aside = require('../components/aside.js');
const related = require('../components/related.js');
const head = require('../components/head.js');
const langConfig = require('../components/lang-switch.js');
const { themeCss } = require('../lib/util.js');

function block(ctx, art, L) {
  return '<div lang="' + L + '" data-language="' + L + '"' + (L === ctx.page ? '' : ' hidden') + '>\n' +
    header(ctx, L) + '\n<main>\n' + hero(ctx, art, L) + '\n<div class="shell post-layout">\n  ' + toc(ctx, art, L) + '\n  <article class="prose">\n' +
    body(ctx, art, L, art.ast[L].blocks, 0) + '\n\n    ' + (art.text[L].nextTitle ? nextstep(ctx, art, L) + '\n      ' : '') + pager(ctx, art, L) + '\n  </article>\n  ' + aside(ctx, art, L) + '\n</div>\n' +
    related(ctx, art, L) + '\n</main>\n' + footer(ctx, L, art.meta.status !== 'published') + '\n</div>';
}

module.exports = function blogContent(ctx, art, page) {
  ctx.page = page;
  const ser = ctx.seriesOf(art.slug);
  const css = themeCss(ser && ser.theme, art.meta.theme);
  const cfg = JSON.stringify(langConfig(ctx, art, page));
  return '<!doctype html>\n<html lang="' + page + '"><head>\n' + head(ctx, art, page, cfg, css) + '\n</head><body data-pm-key="' + (art.meta.pmKey || art.slug + '-pm') + '">\n' + banner(ctx) +
    block(ctx, art, 'en') + '\n' + block(ctx, art, 'id') + '\n<script src="../../assets/site.js"></script>\n' + (art.meta.assets || []).map((x) => '<script src="../../assets/' + x + '.js"></script>\n').join('') + '</body></html>\n';
};
