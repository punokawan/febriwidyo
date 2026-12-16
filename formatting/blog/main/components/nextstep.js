'use strict';
const { esc } = require('../lib/md.js');
module.exports = (ctx, art, L) => {
  const f = art.text[L];
  const ui = ctx.site.ui[L];
  return '<div class="next-step"><div><p class="kicker">' + (f.nextKicker || ui.nextKicker) + '</p><h2>' + esc(f.nextTitle) + '</h2><p>' + esc(f.nextText) + '</p></div>' +
    '<a class="btn btn-lime" href="' + ctx.mdHooks.link(f.nextHref, L) + '">' + esc(f.nextBtn) + '</a></div>';
};
