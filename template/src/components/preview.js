'use strict';
// Mode pratinjau: satu baris robots noindex,nofollow, font Google, satu banner "DRAF" di awal body, gaya banner, dan bendera "Draf" di footer.
// Dipasang dengan menaruh "preview" di components. Satu-satunya pilihan per edisi: ed.pv.noFonts. (ed.pv.png dibaca komponen cards.)
const BANNER = '<div class="pv-banner is-draft" role="note"><span lang="id">DRAF · Pratinjau, belum tayang</span><span aria-hidden="true"> · </span><span lang="en">DRAFT · Preview, not live</span></div>\n';
const DRAFT_CSS = '.pv-banner.is-draft{background:#fde7b0;color:#6b4200}';
module.exports = {
  DRAFT_CSS,
  head(ctx) {
    const pv = ctx.ed.pv || {};
    return [
      '<meta name="robots" content="noindex,nofollow" />',
      '<style>' + DRAFT_CSS + '</style>',
      ...(pv.noFonts ? [] : [
      '<link rel="preconnect" href="https://fonts.googleapis.com" />',
      '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />',
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Sora:wght@400;500;600;700&display=swap" />',
      ]),
    ];
  },
  bodyStart() { return BANNER; },
};
