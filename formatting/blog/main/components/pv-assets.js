'use strict';
// Tambahan head khusus pratinjau (--preview): font Google seperti pratinjau lama dan preview.css. up: jalur ke folder blog ('../../' atau '../').
module.exports = (ctx, up, withCss) => ctx.preview ? [
  '<link rel="preconnect" href="https://fonts.googleapis.com" />',
  '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />',
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Sora:wght@400;500;600;700&display=swap" />',
  withCss ? '<link rel="stylesheet" href="' + up + 'assets/preview.css" />' : '',
].filter(Boolean).join('\n') : '';
