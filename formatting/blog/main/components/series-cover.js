'use strict';
const { fill, esc } = require('../lib/util.js');
// slider lembar episode (sampul seri + satu lembar per bagian); gambar sampul disalin satu kali per seri
module.exports = (ctx, ser, L) => {
  const c = ser.text[L].carousel;
  if (!c) return '';
  const ui = ctx.site.ui[L];
  const items = ser.articles.filter((s) => ctx.article(s).meta.slide);
  const n = items.length + 1;
  const id = 'sa-sid-' + L;
  const sizes = '(max-width:600px) 86vw, (max-width:900px) 46vw, 360px';
  const img = (base, lazy) => {
    const b = '../../' + ser.slug + '/slides/' + base;
    return '<span class="sa-media"><img src="' + b + '-960.webp" srcset="' + b + '-640.webp 640w, ' + b + '-960.webp 960w" sizes="' + sizes + '" width="960" height="540" alt=""' + (lazy ? ' loading="lazy"' : '') + ' decoding="async"></span>';
  };
  const aria = (i, text) => fill(ui.slideOf, { i, n }) + ': ' + text;
  const slides = ['<div class="sa-slide" role="group" aria-roledescription="' + c.slideRole + '" aria-label="' + esc(aria(1, ui.series + ' ' + ser.letter + ': ' + ser.title[L])) + '"><div class="sa-card is-soon">' + img(ser.cover, false) +
    '<span class="sa-cap"><span class="sa-row"><span class="sa-code">' + ser.letter + '</span><span class="sa-badge is-live">' + fill(ui.parts, { n: ser.articles.length }) + '</span></span><span class="sa-title">' + esc(c.coverTitle) + '</span></span></div></div>']
    .concat(items.map((slug, i) => {
      const m = ctx.article(slug).meta.slide;
      const code = ctx.code(slug);
      return '<div class="sa-slide" role="group" aria-roledescription="' + c.slideRole + '" aria-label="' + esc(aria(i + 2, code + ' ' + m[L] + ', ' + ctx.badge(slug, L))) + '"><a class="sa-card" href="' + ctx.pageHref(slug, ctx.page) + '">' + img(m.img, true) +
        '<span class="sa-cap"><span class="sa-row"><span class="sa-code">' + code + '</span><span class="sa-badge ' + (ctx.isDraft(slug) ? 'is-draft' : 'is-live') + '">' + ctx.badge(slug, L) + '</span></span><span class="sa-title">' + esc(m[L]) + '</span></span></a></div>';
    }));
  return '<div class="sa-wrap"><section class="sa" aria-roledescription="' + c.role + '" aria-label="' + esc(c.label) + '" data-dot="' + esc(c.dot) + '"><div class="sa-track" id="' + id + '" tabindex="0">' + slides.join('') + '</div>' +
    '<div class="sa-ctrl"><button type="button" class="sa-btn sa-prev" aria-controls="' + id + '" aria-label="' + esc(c.prev) + '">&#8592;</button><div class="sa-dots"></div><span class="sa-status" aria-live="polite"></span><button type="button" class="sa-btn sa-next" aria-controls="' + id + '" aria-label="' + esc(c.next) + '">&#8594;</button></div>' +
    '</section><p class="sa-hint">' + esc(c.hint) + '</p></div>';
};
