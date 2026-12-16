'use strict';
const { fill, esc } = require('../lib/util.js');
// kepala halaman seri: breadcrumb, kicker, judul beraksen, ringkasan, tautan glosarium bersama
module.exports = (ctx, ser, L) => {
  const ui = ctx.site.ui[L];
  const x = ser.text[L];
  const n = ctx.total(ser);
  return '<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">\n  <div class="list-hero">\n' +
    '    <nav class="breadcrumb" aria-label="' + ui.breadcrumbLabel + '"><a href="' + ctx.site.base + '">' + ui.home + '</a><span aria-hidden="true">/</span><a href="' + ctx.site.blogUrl + '">' + ui.blog + '</a><span aria-hidden="true">/</span><span>' + ui.series + ' ' + ser.letter + '</span></nav>\n' +
    '    <p class="kicker">' + fill(n === 1 && ui.seriesKickerOne ? ui.seriesKickerOne : ui.seriesKickerFull, { l: ser.letter, n, m: ser.articles.filter((s) => !ctx.isDraft(s)).length }) + '</p>\n' +
    '    <h1>' + ui.series + ' ' + ser.letter + ': <span class="accent">' + esc(ser.title[L]) + '.</span></h1>\n' +
    '    <p class="sub">' + esc(x.sub) + '</p>' + (x.glossText ? '<p class="sub" style="margin-top:10px"><a href="' + ctx.site.blogUrl + 'glosarium/' + ctx.page + '/">' + esc(x.glossText) + '</a></p>' : '') + '\n  </div>\n</div></section>';
};
