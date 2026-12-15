'use strict';
// Skrip penanda progres (kunci penyimpanan dari data: pmKey). Hanya skrip.
const { P } = require('./_lib');
module.exports = { script(ctx) { return P('script-pm.js').replace('{{K}}', ctx.ed.pmKey); } };
