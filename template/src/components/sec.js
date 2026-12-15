'use strict';
// Skrip bagian aman (hanya skrip). Dipasang lewat daftar components edisi yang memerlukannya.
const { P } = require('./_lib');
module.exports = { script(ctx) { return P(ctx.kind === 'article' ? 'script-sec.js' : 'series-script-sec.js'); } };
