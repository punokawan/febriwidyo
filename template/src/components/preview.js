'use strict';
// Mode pratinjau (opsional, belum dipakai halaman mana pun): noindex, font Google, banner "Pratinjau, belum tayang".
// Dipasang dengan menaruh "preview" di components. Bentuk disalin dari halaman preview/blog; belum diuji terhadap berkas preview.
module.exports = {
  head() {
    return [
      '<meta name="robots" content="noindex,nofollow" />',
      '<link rel="preconnect" href="https://fonts.googleapis.com" />',
      '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />',
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Sora:wght@400;500;600;700&display=swap" />',
      '<style>.pv-banner{position:relative;z-index:60;background:var(--dark,#0b1410);color:var(--lime,#b5f86b);font:600 12px/1.4 var(--mono,monospace);letter-spacing:.1em;text-transform:uppercase;text-align:center;padding:8px 12px}</style>',
    ];
  },
  bodyStart() {
    return '<div class="pv-banner" role="note">\n<span lang="id">Pratinjau, belum tayang</span>\n<span aria-hidden="true"> · </span>\n<span lang="en">Preview, not live</span>\n</div>\n';
  },
};
