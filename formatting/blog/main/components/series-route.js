'use strict';
const { esc } = require('../lib/util.js');
// peta "Urutan baca": jalur utama, penanda lanjutan, lalu jalur lanjutan
module.exports = (ctx, ser, L) => {
  const r = ser.text[L].route;
  let k = 0;
  // simpul tiap jalur = artikel terbit seri ini yang meta.route.lane-nya sama dengan key jalur, urut sesuai articles
  const nodesOf = (l) => ser.articles.filter((s) => (ctx.article(s).meta.route || {}).lane === l.key).map((s) => ({ slug: s, title: ctx.article(s).meta.route.title[L] }));
  const lane = (l) => {
    k++;
    const nodes = nodesOf(l);
    const soon = l.soon ? '<li class="rm-node is-soon' + (l.soon.prop ? ' is-prop' : '') + '"><span class="rm-code">' + esc(l.soon.code) + '</span><span class="rm-text"><span class="rm-title">' + esc(l.soon.title) + '</span><span class="rm-state">' + esc(l.soon.state) + '</span></span></li>' : '';
    return '<section class="rm-lane ' + l.cls + '" aria-labelledby="' + L + '-rm-' + k + '"><div class="rm-head"><span class="rm-tag">' + esc(l.tag) + '</span><h3 id="' + L + '-rm-' + k + '">' + esc(l.title) + '</h3><p>' + esc(l.text) + '</p></div>' +
      '<ol class="rm-track" style="--n:' + (nodes.length + (l.soon ? 1 : 0)) + '">' + nodes.map((n) => { const prop = ctx.article(n.slug).proposal; return '<li class="rm-node ' + (ctx.isDraft(n.slug) ? 'is-soon' : 'is-live') + (prop ? ' is-prop' : '') + '"><span class="rm-code">' + ctx.code(n.slug) + '</span><span class="rm-text"><span class="rm-title">' + (prop ? esc(n.title) : '<a href="' + ctx.pageHref(n.slug, ctx.page) + '">' + esc(n.title) + '</a>') + '</span><span class="rm-state">' + (prop ? ctx.badge(n.slug, L) : ctx.isDraft(n.slug) ? ctx.site.ui[L].draftBadge : ctx.badge(n.slug, L)) + '</span></span></li>'; }).join('') + soon + '</ol></section>';
  };
  const next = r.next.filter((l) => nodesOf(l).length || l.soon);
  return '<div class="route-map">' + lane(r.main) + (next.length ? '<p class="rm-fork" aria-hidden="true"><span>' + esc(r.fork) + '</span></p>' + (next.length > 1 ? '<div class="rm-next">' + next.map(lane).join('') + '</div>' : next.map(lane).join('')) : '') + '</div>';
};
