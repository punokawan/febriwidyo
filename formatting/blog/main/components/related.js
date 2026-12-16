'use strict';
const { card, glossaryCard } = require('./card.js');
module.exports = (ctx, art, L) => '<section class="more-read"><div class="shell"><h2>' + ctx.site.ui[L].keepReading + '</h2><div class="card-grid">' +
  art.meta.related.map((r) => (typeof r === 'string' ? { slug: r } : r)).filter((r) => r.slug.startsWith('glossary:') || ctx.visible(r.slug)).map((r) => (r.slug.startsWith('glossary:') ? glossaryCard(ctx, ctx.seriesByLetter(r.slug.slice(9)), L) : card(ctx, r.slug, L, r.desc))).join('') + '</div></div></section>';
