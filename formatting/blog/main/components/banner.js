'use strict';
// Pita atas pratinjau (role="note"), satu per halaman, hanya dengan --preview. plain: versi tanpa kata "Draf" (indeks).
module.exports = (ctx, plain) => ctx.preview
  ? '<div class="pv-banner' + (plain ? '' : ' is-draft') + '" role="note"><span lang="id">' + (plain ? '' : 'DRAF · ') + 'Pratinjau, belum tayang</span><span aria-hidden="true"> · </span><span lang="en">' + (plain ? '' : 'DRAFT · ') + 'Preview, not live</span></div>\n'
  : '';
