'use strict';
const { fill, esc } = require('../lib/util.js');
const { inline } = require('../lib/md.js');
// kepala halaman seri: breadcrumb, kicker, judul beraksen, ringkasan, tautan glosarium bersama
// kicker: seri yang semua terbit memakai teks bawaan; bila ada draft atau usulan, rincian per status
function kicker(ctx, ser, ui, n) {
  const st = (s) => ctx.article(s).meta.status;
  const c = { published: 0, draft: 0, proposal: 0 };
  ser.articles.forEach((s) => { c[st(s)]++; });
  if (!c.draft && !c.proposal) return fill(n === 1 && ui.seriesKickerOne ? ui.seriesKickerOne : ui.seriesKickerFull, { l: ser.letter, n, m: c.published });
  const parts = [['kickerLive', c.published], ['kickerDraft', c.draft], ['kickerProposal', c.proposal]].filter((p) => p[1]).map((p) => fill(ui[p[0]], { n: p[1] }));
  return fill(ui.seriesKickerFull.replace(/ \u00b7 \{m\}.*$/, ''), { l: ser.letter, n }) + ' \u00b7 ' + parts.join(' \u00b7 ');
}
module.exports = (ctx, ser, L) => {
  const ui = ctx.site.ui[L];
  const x = ser.text[L];
  const n = ctx.total(ser);
  return '<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">\n  <div class="list-hero">\n' +
    '    <nav class="breadcrumb" aria-label="' + ui.breadcrumbLabel + '"><a href="' + ctx.site.base + '">' + ui.home + '</a><span aria-hidden="true">/</span><a href="' + ctx.site.blogUrl + '">' + ui.blog + '</a><span aria-hidden="true">/</span><span>' + ui.series + ' ' + ser.letter + '</span></nav>\n' +
    '    <p class="kicker">' + kicker(ctx, ser, ui, n) + '</p>\n' +
    '    <h1>' + ui.series + ' ' + ser.letter + ': <span class="accent">' + esc(ser.title[L]) + '.</span></h1>\n' +
    '    <p class="sub">' + esc(x.sub) + '</p>' + (x.facts ? '<p class="sd-facts">' + x.facts.map((f) => '<span>' + inline(f) + '</span>').join('') + '</p>' : '') + (x.glossText ? '<p class="sub" style="margin-top:10px"><a href="' + ctx.site.blogUrl + 'glosarium/' + ctx.page + '/">' + esc(x.glossText) + '</a></p>' : '') + '\n  </div>\n</div></section>';
};
