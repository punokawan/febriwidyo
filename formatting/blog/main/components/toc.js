'use strict';
const { inline } = require('../lib/md.js');

// daftar isi dari semua h2 yang punya id
function toc(ctx, art, L) {
  const items = art.ast[L].blocks.flatMap(function flat(b) { return b.type === 'h2' && b.id && !b.notoc ? [b] : b.blocks ? b.blocks.flatMap(flat) : []; });
  return '<details class="toc" open><summary>' + ctx.site.ui[L].toc + '</summary><ol>' +
    items.map((h) => '<li><a href="#' + L + '-' + h.id + '">' + inline(h.text) + '</a></li>').join('') + '</ol></details>';
}
module.exports = toc;
