'use strict';
const I18N = require('../i18n.json');
module.exports = { render(D, l, ctx) { return '  <details class="toc" open><summary>' + I18N[l].toc + '</summary><ol>' + ctx.shift(D.toc) + '</ol></details>\n'; } };
