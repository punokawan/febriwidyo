'use strict';
const { escAttr } = require('../lib/util.js');

// kepala situs + tombol bahasa untuk blok bahasa L pada halaman berbahasa page
function header(ctx, L) {
  const ui = ctx.site.ui[L];
  const links = ui.nav.map(([href, label]) => {
    if (href === 'blog') return '<a href="' + ctx.site.blogUrl + '" aria-current="page">' + label + '</a>';
    return '<a href="' + ctx.site.base + href + '">' + label + '</a>';
  }).join('');
  const sw = (l) => '<a href="' + (l === ctx.page ? './' : '../' + l + '/') + '" data-l="' + l + '" hreflang="' + l + '" aria-current="' + (l === L) + '">' + l.toUpperCase() + '</a>';
  return '<header class="site-header"><nav class="shell nav" aria-label="' + ui.navLabel + '">\n' +
    '  <a class="brand" href="' + ctx.site.base + '" aria-label="' + escAttr(ctx.site.author.name) + '"><span class="brand-mark" aria-hidden="true">' + ctx.site.author.mark + '</span><strong>' + ctx.site.author.name + '</strong></a>\n' +
    '  <div class="nav-links">' + links + '</div>\n' +
    '  <div class="lang-toggle" role="group" aria-label="' + ui.langLabel + '">' + sw('id') + sw('en') + '</div>\n</nav></header>';
}
module.exports = header;
