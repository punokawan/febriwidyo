'use strict';
// Slide/carousel bagian serial (opsional). Data: X.carousel = {role, label, dot, prev, next, hint, slideRole, slides[]}.
const DOT = '(max-width:600px) 86vw, (max-width:900px) 46vw, 360px';

module.exports = {
  render(X, l, ctx) {
    const C = X.carousel;
    if (!C) return '';
    const { sh, edition, sub, page: S } = ctx;
    const trackId = (sub ? 'sa-s' + edition + '-' : 'sa-sr-') + l;
    const media = (n) => '<span class="sa-media"><img src="' + sh('../' + S.slug + '/slides/sa-' + n + '-960.webp?v=3') + '" srcset="' + sh('../' + S.slug + '/slides/sa-' + n + '-640.webp?v=3') + ' 640w, ' + sh('../' + S.slug + '/slides/sa-' + n + '-960.webp?v=3') + ' 960w" sizes="' + DOT + '" width="960" height="540" alt="" ';
    const open = (s) => '<div class="sa-slide" role="group" aria-roledescription="' + C.slideRole + '" aria-label="' + s.aria + '">';
    const cap = (s) => '<span class="sa-cap"><span class="sa-row"><span class="sa-code">' + s.code + '</span><span class="sa-badge is-live">' + s.badge + '</span></span><span class="sa-title">' + s.title + '</span></span>';
    const slides = C.slides.map((s) => s.a
      ? open(s) + '<a class="sa-card' + (s.draft ? ' is-draftcard' : '') + '" href="' + sh('../' + s.a.s + '/' + s.a.l + '/') + '">' + media(s.n) + 'loading="lazy" decoding="async" /></span>' + cap(s) + '</a></div>'
      : open(s) + '<div class="sa-card is-soon">' + media(s.n) + 'decoding="async" /></span>' + cap(s) + '</div></div>').join('');
    return '  <div class="sa-wrap"><section class="sa" aria-roledescription="' + C.role + '" aria-label="' + C.label + '" data-dot="' + C.dot + '"><div class="sa-track" id="' + trackId + '" tabindex="0">' + slides + '</div><div class="sa-ctrl"><button type="button" class="sa-btn sa-prev" aria-controls="' + trackId + '" aria-label="' + C.prev + '">&#8592;</button><div class="sa-dots"></div><span class="sa-status" aria-live="polite"></span><button type="button" class="sa-btn sa-next" aria-controls="' + trackId + '" aria-label="' + C.next + '">&#8594;</button></div><p class="sa-hint">' + C.hint + '</p></section></div>\n';
  },
};
