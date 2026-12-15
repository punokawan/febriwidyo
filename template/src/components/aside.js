'use strict';
// Kolom samping: kotak CTA, kartu serial, kartu bagikan (skrip bagikan ikut dari sini).
const { fmt, shiftHtml } = require('../../tools/lib');
const { P, seriesInfo } = require('./_lib');
const I18N = require('../i18n.json');

module.exports = {
  render(D, l, ctx) {
    const { sub, ed, edition, BLOG } = ctx;
    const I = I18N[l];
    const { series, part, total, serLink } = seriesInfo(ctx);
    const cta = D.cta;
    const share = fmt(P(ed.shareVar ? 'share-' + ed.shareVar + '.html' : 'share.html'), { done: I.shareDone, copy: I.shareCopy });
    return [
      '  <aside class="aside">',
      '    <div class="cta-dark"><p class="kicker">// ' + (cta.kick || 'Checklist') + '</p><h3>' + cta.title + '</h3><p>' + cta.text + '</p><a class="btn btn-lime btn-block" href="' + cta.href + '">' + cta.btn + '</a></div>',
      '    <div class="side-card"><p class="kicker">' + (D.sideKick ? '// ' + D.sideKick : I.sideSeries) + '</p><h3>' + (D.sideTitle || series.title[l]) + '</h3><p>' + (D.sideLine ? (sub ? shiftHtml(D.sideLine).replace(/(<a href="[^"]*)\/(en|id)\/"/g, ed.sideLineBlk ? '$1/' + l + '/"' : '$1/' + edition + '/"') : D.sideLine) : fmt(I.sideSeriesLine, { s: series.letter, n: part, t: total })) + '</p>' + (D.sideSolo ? '' : '<a class="more" href="' + serLink(ed.sideEd ? edition : l) + '">' + (D.seriesAllText || I.seriesAll) + '</a>' + (ed.sideSep || '<br>')) + '<a class="more" href="' + BLOG + '">' + I.allArticles + '</a></div>',
      '    <div class="side-card"><p class="kicker">' + I.shareKicker + '</p><h3>' + I.shareTitle + '</h3>' + share,
      (ed.asideClose4 ? '    ' : '  ') + '</aside>',
    ].join('\n') + '\n';
  },
  script(ctx) { return P(ctx.ed.shareScriptVar ? 'script-share-' + ctx.ed.shareScriptVar + '.js' : 'script-share.js'); },
};
