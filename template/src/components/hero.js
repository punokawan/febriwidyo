'use strict';
// Hero artikel: breadcrumb, kicker, judul, lead, byline, gambar.
const { fmt, dateLabel } = require('../../tools/lib');
const { seriesInfo } = require('./_lib');
const I18N = require('../i18n.json');

function heroPicture(art, D, sub) {
  const b = (sub ? '../' : './') + art.hero;
  if (art.heroFmt === 'webp' || art.heroFmt === 'png') { const [w, h] = (art.heroDims || '1672x941').split('x'); return '<img src="' + b + '.' + art.heroFmt + '" width="' + w + '" height="' + h + '" alt="' + D.heroAlt + '" fetchpriority="high" />'; }
  return '<picture><source type="image/webp" srcset="' + b + '-800.webp 800w, ' + b + '-1600.webp 1600w" sizes="(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc(100vw - 40px), (max-width: 1239px) calc((100vw - 84px) * 0.475), 549px" /><img src="' + b + '.png" width="1672" height="941" alt="' + D.heroAlt + '" fetchpriority="high" /></picture>';
}

module.exports = {
  render(D, l, ctx) {
    const { page: art, sub, HOME, BLOG } = ctx;
    const I = I18N[l];
    const { series, label } = seriesInfo(ctx);
    return [
      '<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">',
      '  <div class="article-hero">',
      '    <div>',
      '      <nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + HOME + '">' + I.home + '</a><span aria-hidden="true">/</span><a href="' + BLOG + '">' + I.blog + '</a><span aria-hidden="true">/</span><span>' + D.cat + '</span></nav>',
      '      <p class="kicker">' + (D.kicker || (l === 'en' ? 'Series ' : 'Serial ') + series.letter + ' · ' + series.title[l] + ' · ' + label(art.slug)) + '</p>',
      '      <h1>' + D.title + '</h1>',
      '      <p class="lead">' + D.desc + '</p>',
      '      <div class="byline"><span class="avatar" aria-hidden="true">FW</span><a href="' + HOME + '">Febrianto Widyoutomo</a><span class="dot">·</span>' + (D.noTime ? '<span>' + D.dateText + '</span>' : '<time datetime="' + (art.bylineDate || art.date) + '">' + (D.dateText || dateLabel(art.bylineDate || art.date, I)) + '</time>') + '<span class="dot">·</span><span>' + fmt(I.readMin, { n: D.readMin }) + '</span>' + (D.bylineExtra || '') + '</div>',
      '    </div>',
      '    <figure class="hero-figure">' + (D.heroFigure ? ctx.shift(D.heroFigure) : heroPicture(art, D, sub)) + '</figure>',
      '  </div>',
      '</div></section>',
    ].join('\n') + '\n';
  },
};
