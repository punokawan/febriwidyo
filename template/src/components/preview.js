'use strict';
// Mode pratinjau: noindex, font Google, banner "Pratinjau, belum tayang". Dipasang dengan menaruh "preview" di components;
// pilihan per edisi ada di ed.pv (banner: 'plain' | 'draft', robots: jumlah baris). Gaya banner ikut di ed.styles.
const BANNER = {
  plain: '<div class="pv-banner" role="note">\n<span lang="id">Pratinjau, belum tayang</span>\n<span aria-hidden="true"> · </span>\n<span lang="en">Preview, not live</span>\n</div>\n',
  line: '<div class="pv-banner" role="note"><span lang="id">Pratinjau, belum tayang</span><span aria-hidden="true"> · </span><span lang="en">Preview, not live</span></div>\n',
  draft: '<div class="pv-banner is-draft" role="note"><span lang="id">DRAF · Pratinjau, belum tayang</span><span aria-hidden="true"> · </span><span lang="en">DRAFT · Preview, not live</span></div>\n',
};
module.exports = {
  head(ctx) {
    const pv = ctx.ed.pv || {};
    return [
      ...Array((pv.robots === undefined ? 1 : pv.robots)).fill('<meta name="robots" content="noindex,nofollow" />'),
      ...(pv.noFonts ? [] : [
      '<link rel="preconnect" href="https://fonts.googleapis.com" />',
      '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />',
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Sora:wght@400;500;600;700&display=swap" />',
      ]),
    ];
  },
  bodyStart(ctx) { return [].concat((ctx.ed.pv || {}).banner || []).map((k) => BANNER[k]).join(''); },
};
