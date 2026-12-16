'use strict';
const { inline } = require('../lib/md.js');
module.exports = (ctx, art, L, items) => '<table data-fw-checklist="' + art.slug + '">\n<thead><tr><th>' + ctx.site.ui[L].checkStep + '</th><th>' + ctx.site.ui[L].checkDone + '</th></tr></thead>\n<tbody>\n' +
  items.map((t) => '<tr><td>' + inline(t, ctx.mdHooks) + '</td><td>☐</td></tr>').join('\n') + '\n</tbody>\n</table>';
