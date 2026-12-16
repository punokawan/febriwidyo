'use strict';
// Tab Serial pada indeks blog: satu kartu per seri, urut sesuai data/index.json (seriesOrder).
const { seriesCard } = require('../components/index-cards.js');
module.exports = (ctx, L) => '<div class="ig-panel" role="tabpanel" id="panel-series-' + L + '" data-panel="series" aria-labelledby="tab-series-' + L + '">\n  <div class="card-grid s-grid">' +
  ctx.index.seriesOrder.map((l) => seriesCard(ctx, ctx.seriesByLetter(l), L)).join('') + '</div>\n  </div>';
