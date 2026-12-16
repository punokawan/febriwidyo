'use strict';
const { card, glossaryCard } = require('./card.js');
module.exports = (ctx, art, L) => '<section class="more-read"><div class="shell"><h2>' + ctx.site.ui[L].keepReading + '</h2><div class="card-grid">' +
  art.meta.related.filter((r) => r.startsWith('glossary:') || ctx.visible(r)).map((r) => (r.startsWith('glossary:') ? glossaryCard(ctx, ctx.seriesByLetter(r.slice(9)), L) : card(ctx, r, L))).join('') + '</div></div></section>';
