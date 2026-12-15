'use strict';
module.exports = { render(d, l, ctx, inner) { return '  <article class="prose">\n' + inner + (ctx.ed.proseClose0 ? '' : '  ') + '</article>\n'; } };
