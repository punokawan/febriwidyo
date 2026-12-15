'use strict';
// Kepala situs + tombol bahasa. Dipanggil kerangka halaman untuk tiap blok bahasa (bukan dari daftar components).
const { SITE } = require('./_lib');
const I18N = require('../i18n.json');

module.exports = {
  render(d, l, ctx) {
    const { sub, ed, edition } = ctx;
    const art = ctx.kind === 'article';
    const I = I18N[l];
    const HOME = art ? ctx.HOME : SITE;
    const labels = art ? [I.nav[0], I.nav[1], I.nav[2], I.blog, I.nav[3]] : d.nav;
    const blogHref = art ? ctx.BLOG : ctx.sh('../');
    const toggle = ['id', 'en'].map((x) => art
      ? '<a href="' + ((((ed.head[ctx.headKey] || {}).toggleL || {})[l] || {})[x] || ((ed.head[ctx.headKey] || {}).toggle || {})[x] || (sub ? (x === (ed.toggleBlk ? l : edition) ? './' : '../' + x + '/') : '#' + x)) + '" data-l="' + x + '" hreflang="' + x + '" aria-current="' + (x === l) + '">' + x.toUpperCase() + '</a>'
      : '<a href="#' + x + '" data-l="' + x + '" hreflang="' + x + '">' + x.toUpperCase() + '</a>').join('');
    return [
      '<header class="site-header"><nav class="shell nav" aria-label="' + (d.navAria || 'Primary navigation') + '">',
      '  <a class="brand" href="' + HOME + '" aria-label="Febrianto Widyoutomo"><span class="brand-mark" aria-hidden="true">FW</span><strong>Febrianto Widyoutomo</strong></a>',
      '  <div class="nav-links"><a href="' + HOME + '#impact">' + labels[0] + '</a><a href="' + HOME + '#experience">' + labels[1] + '</a><a href="' + HOME + '#work">' + labels[2] + '</a><a href="' + blogHref + '"' + (art ? ' aria-current="page"' : '') + '>' + labels[3] + '</a><a href="' + HOME + '#contact">' + labels[4] + '</a></div>',
      '  <div class="lang-toggle" role="group" aria-label="Bahasa / Language">' + toggle + '</div>',
      '</nav></header>',
    ].join('\n') + '\n';
  },
};
