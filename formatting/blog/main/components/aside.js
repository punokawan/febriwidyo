'use strict';
const { fill, esc } = require('../lib/util.js');

const SVG = {
  wa: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.7-.3Z"/></svg>',
  li: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.9 8.8H3.5V20h3.4V8.8ZM5.2 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM20.5 13.6c0-3-.7-5.1-4.1-5.1-1.7 0-2.8.9-3.2 1.8V8.8H9.9V20h3.4v-5.6c0-1.5.3-2.9 2.1-2.9s1.8 1.7 1.8 3V20h3.4l-.1-6.4Z"/></svg>',
  x: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.3-8.3L2 3h6.3l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z"/></svg>',
  copy: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7.1-7.1l-1.1 1.1"/><path d="M14 11a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7.1 7.1l1.1-1.1"/></svg>',
};

function aside(ctx, art, L) {
  const ui = ctx.site.ui[L];
  const f = art.text[L];
  const ser = ctx.seriesOf(art.slug);
  const n = ser && ctx.total(ser);
  const p = ser && ser.articles.indexOf(art.slug) + 1;
  const also = art.meta.alsoRead && ctx.visible(art.meta.alsoRead) ? ' ' + ui.alsoRead + ' <a href="' + ctx.pageHref(art.meta.alsoRead, ctx.page) + '">' + ctx.code(art.meta.alsoRead) + ', ' + esc(ctx.article(art.meta.alsoRead).text[L].title) + '</a>.' : '';
  const share = '<div class="share">\n' +
    '      <a data-share="wa" href="#" target="_blank" rel="noopener" aria-label="WhatsApp">' + SVG.wa + '</a>\n' +
    '      <a data-share="li" href="#" target="_blank" rel="noopener" aria-label="LinkedIn">' + SVG.li + '</a>\n' +
    '      <a data-share="x" href="#" target="_blank" rel="noopener" aria-label="X">' + SVG.x + '</a>\n' +
    '      <button type="button" data-share="copy" data-done="' + ui.linkCopied + '" aria-label="' + ui.copyLink + '">' + SVG.copy + '</button>\n    </div><p class="share-status" aria-live="polite"></p>';
  return '<aside class="aside">\n' +
    '    <div class="cta-dark"><p class="kicker">' + esc(f.ctaKicker || ui.ctaKicker) + '</p><h3>' + esc(f.ctaTitle) + '</h3><p>' + esc(f.ctaText) + '</p><a class="btn btn-lime btn-block" href="' + ctx.mdHooks.link(f.ctaHref, L) + '">' + esc(f.ctaBtn) + '</a></div>\n' +
    (ser ? '    <div class="side-card"><p class="kicker">' + ui.seriesKicker + '</p><h3>' + ser.title[L] + '</h3><p>' + (art.meta.sideNote ? esc(art.meta.sideNote[L]) : fill(ui.seriesNote, { l: ser.letter, p, n })) + also + '</p><a class="more" href="' + ctx.seriesHref(ser, ctx.page) + '">' + ui.wholeSeries + '</a><br><a class="more" href="' + ctx.site.blogUrl + '">' + ui.allArticles + '</a></div>\n'
      : '    <div class="side-card"><p class="kicker">' + esc(art.meta.sideCard.kicker[L]) + '</p><h3>' + esc(art.meta.sideCard.title[L]) + '</h3><p>' + esc(art.meta.sideCard.note[L]) + '</p><a class="more" href="' + ctx.site.blogUrl + '">' + ui.allArticles + '</a></div>\n') +
    '    <div class="side-card"><p class="kicker">' + ui.shareKicker + '</p><h3>' + ui.shareTitle + '</h3>' + share + '</div>\n  </aside>';
}
module.exports = aside;
