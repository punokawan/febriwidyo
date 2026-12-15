'use strict';
// Sekali jalan: membaca halaman serial draf preview/blog/series-*/{id,en}/index.html dan menulis src/preview/<slug>.json
// (kind "series", tanpa edisi root). Setelah data ada, sunting data, bukan HTML hasil build.
// Pemakaian: node tools/extract-series-preview.js <repo> slug...
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { unshiftHtml } = require('./lib');
const SRC = path.join(__dirname, '..', 'src');
const [repo, ...slugs] = process.argv.slice(2);
const rd = (p) => fs.readFileSync(path.join(repo, 'preview', 'blog', p), 'utf8');
const grab = (s, re, w) => { const m = s.match(re); if (!m) throw new Error('tidak ketemu: ' + w); return m[1]; };
const meta = (t, k, attr = 'property') => { const m = t.match(new RegExp('<meta ' + attr + '="' + k + '" content="([^"]*)"')); return m ? m[1] : undefined; };
const RE_A = /^\.\.\/([^/]+)\/(id|en)\/$/;
const link = (u) => { const m = u.match(RE_A); if (!m) throw new Error('tautan tak dikenal: ' + u); return { s: m[1], l: m[2] }; };

function styles(t) {
  const head = t.slice(0, t.indexOf('</head>')); const out = []; const parts = fs.readdirSync(path.join(SRC, 'partials')).filter((x) => x.endsWith('.html'));
  for (const m of head.matchAll(/<style[^>]*>[\s\S]*?<\/style>/g)) {
    const st = m[0];
    let name = parts.find((p) => fs.readFileSync(path.join(SRC, 'partials', p), 'utf8').replace(/\n$/, '') === st);
    if (!name) { name = 'sv-' + crypto.createHash('md5').update(st).digest('hex').slice(0, 6) + '.html'; fs.writeFileSync(path.join(SRC, 'partials', name), st + '\n'); parts.push(name); }
    out.push('@' + name);
  }
  return out;
}
function card(h) {
  const c = { cls: grab(h, /^<article class="([^"]*)">/, 'cls') };
  const med = h.match(/<(a|div) class="card-media"( href="([^"]*)")?( tabindex="-1")?( aria-hidden="true")?( style="([^"]*)")?>([\s\S]*?)<\/\1>/); if (!med) throw new Error('media: ' + h.slice(0, 400));
  const im = med[8].match(/<img ([^>]*) \/>/)[1], at = {};
  for (const m of im.matchAll(/(\w+)="([^"]*)"/g)) at[m[1]] = m[2];
  c.img = { src: at.src, w: +at.width, h: +at.height, alt: at.alt };
  if (at.srcset) { c.img.srcset = at.srcset; c.img.sizes = at.sizes; }
  if (at.decoding) c.img.dec = true;
  if (med[1] === 'a') { c.a = link(med[3]); if (med[7]) c.aStyle = med[7]; }
  if (!med[5]) c.noAria = true;
  const lab = med[8].match(/<span class="cover-label"[\s\S]*?<\/span>/); if (lab) c.label = lab[0];
  c.cat = grab(h, /<span class="cat">([^<]*)<\/span>/, 'cat');
  const st = h.match(/<span class="s-tag" title="([^"]*)">([^<]*)<\/span>/); c.sTag = { title: st[1], text: st[2] };
  const bd = h.match(/<span class="(badge-draft|sa-badge is-prop)">([^<]*)<\/span>/); c.badge = { cls: bd[1], text: bd[2] };
  const h3 = grab(h, /<h3>([\s\S]*?)<\/h3>/, 'h3'); const h3a = h3.match(/^<a href="([^"]*)">([\s\S]*)<\/a>$/);
  if (h3a) { const k = link(h3a[1]); if (!c.a || c.a.s !== k.s) throw new Error('h3 tak cocok'); c.title = h3a[2]; } else c.title = h3;
  const bl = h.match(/<\/h3>(<p>[\s\S]*?<\/p>)?<p class="card-out">/); if (bl[1]) c.blurb = bl[1].slice(3, -4);
  c.out = grab(h, /<p class="card-out">([\s\S]*?)<\/p>/, 'out');
  const ml = grab(h, /<p class="meta-line">([\s\S]*?)<\/p>/, 'meta');
  const lv = ml.match(/<span class="lvl (lv-\d)" title="([^"]*)"><b aria-hidden="true"><i><\/i><i><\/i><i><\/i><\/b>([^<]*)<\/span>/);
  c.lvl = { cls: lv[1], title: lv[2], label: lv[3] };
  const rd2 = ml.match(/<span>·<\/span><span>([^<]*)<\/span>/); if (rd2) c.read = rd2[1];
  c.date = grab(ml, /<span class="ml-date">([^<]*)<\/span>/, 'date');
  return c;
}
function block(t, l) {
  const b = unshiftHtml(grab(t, new RegExp('(<div lang="' + l + '" data-language="' + l + '">\\n[\\s\\S]*?</footer>\\n</div>\\n)'), 'blok ' + l)); // bentuk root
  const X = {};
  X.nav = [...grab(b, /<div class="nav-links">([\s\S]*?)<\/div>\n/, 'nav').matchAll(/<a href="[^"]*">([^<]*)<\/a>/g)].map((m) => m[1]);
  const cr = b.match(/<nav class="breadcrumb" aria-label="Breadcrumb"><a href="[^"]*">([^<]*)<\/a><span aria-hidden="true">\/<\/span><a href="[^"]*">Blog<\/a><span aria-hidden="true">\/<\/span><span>([^<]*)<\/span><\/nav>/);
  X.crumb = { home: cr[1], series: cr[2] };
  X.kicker = grab(b, /<p class="kicker">([\s\S]*?)<\/p>/, 'kicker');
  const h1 = b.match(/<h1>([\s\S]*?)<span class="accent">([\s\S]*?)<\/span><\/h1>/); X.h1 = { pre: h1[1], accent: h1[2] };
  X.sub = grab(b, /<p class="sub">([\s\S]*?)<\/p>\n    <p class="sd-facts">/, 'sub');
  X.facts = grab(b, /<p class="sd-facts">([\s\S]*?)<\/p>/, 'facts');
  X.cover = grab(b, /(<figure class="sd-cover">[\s\S]*?<\/figure>)/, 'cover');
  const sp = grab(b, /(<section class="start-pick"[\s\S]*?<\/section>)\n/, 'start');
  X.start = { h: grab(sp, /<h2 id="\w+-start">([\s\S]*?)<\/h2>/, 'sh'), p: grab(sp, /<\/h2><p>([\s\S]*?)<\/p><ul/, 'sp'), items: [], note: grab(sp, /<p class="start-note">([\s\S]*?)<\/p>/, 'sn') };
  for (const m of grab(sp, /<ul class="start-list">([\s\S]*?)<\/ul>/, 'ul').matchAll(/<li>(?:<a href="([^"]*)">([\s\S]*?)<\/a>|<strong>([\s\S]*?)<\/strong>)<span>([\s\S]*?)<\/span><\/li>/g)) X.start.items.push(m[1] ? { a: link(m[1]), label: m[2], note: m[4] } : { label: m[3], note: m[4] });
  X.order = grab(b, /<h2 id="\w+-order">([\s\S]*?)<\/h2>/, 'order');
  const rm = grab(b, /<div class="route-map">([\s\S]*?)<\/div>\n  <h2 id="\w+-list"/, 'rm');
  X.lanes = [];
  let pendingFork = null;
  for (const m of rm.matchAll(/<p class="rm-fork" aria-hidden="true"><span>([\s\S]*?)<\/span><\/p>|<section class="(rm-lane[^"]*)" aria-labelledby="\w+-rm-\d+"><div class="rm-head"><span class="rm-tag">([\s\S]*?)<\/span><h3 id="[^"]*">([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p><\/div><ol class="rm-track" style="--n:(\d+)">([\s\S]*?)<\/ol><\/section>/g)) {
    if (m[1] !== undefined) { pendingFork = m[1]; continue; }
    const ln = { cls: m[2], tag: m[3], h: m[4], p: m[5], n: +m[6], nodes: [] };
    if (pendingFork !== null) { ln.fork = pendingFork; pendingFork = null; }
    for (const q of m[7].matchAll(/<li class="rm-node ([^"]*)"><span class="rm-code">([^<]*)<\/span><span class="rm-text"><span class="rm-title">(?:<a href="([^"]*)">([\s\S]*?)<\/a>|([\s\S]*?))<\/span><span class="rm-state">([\s\S]*?)<\/span><\/span><\/li>/g)) {
      const n = { st: q[1], code: q[2], title: q[3] ? q[4] : q[5], state: q[6] }; if (q[3]) n.a = link(q[3]); ln.nodes.push(n);
    }
    if (ln.nodes.length !== ln.n) throw new Error('jumlah node');
    X.lanes.push(ln);
  }
  X.list = grab(b, /<h2 id="\w+-list" style="margin-top:32px">([\s\S]*?)<\/h2>/, 'list');
  const grid = grab(b, /<div class="card-grid">([\s\S]*?)<\/div>\n  <p class="sub"/, 'grid');
  X.cards = grid.split(/(?<=<\/article>)(?=<article )/).map(card);
  X.date = grab(b, /<p class="sub" style="margin:28px 0 48px"><time datetime="[^"]*">([^<]*)<\/time><\/p>/, 'date');
  return X;
}
for (const slug of slugs) {
  const files = { id: rd(slug + '/id/index.html'), en: rd(slug + '/en/index.html') };
  const page = { slug, kind: 'series', skipRoot: true, langOrder: ['id', 'en'], dateModified: grab(files.id, /<time datetime="([^"]*)">/, 'dm'), mainCls: grab(files.id, /<main class="([^"]*)">/, 'main'), editions: {} };
  for (const k of ['id', 'en']) {
    const t = files[k];
    const ld = grab(t, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/, 'ld');
    const T = JSON.parse(grab(t, /var T=(\{[^}]*\}),D=/, 'T'));
    page.editions[k] = {
      head: { title: grab(t, /<title>([^<]*)<\/title>/, 'title'), desc: meta(t, 'description', 'name'), og: grab(meta(t, 'og:image'), /blog\/(.*)$/, 'og'), ld, T, noCanon: true, tQuoted: true },
      components: ['meta-collection', 'preview', 'series-hero', { shell: ['series-cover', 'start', 'route', 'cards-draft', 'updated'] }, 'sec'],
      pv: { banner: 'line' },
      styles: styles(t),
      id: block(t, 'id'), en: block(t, 'en'),
    };
  }
  fs.writeFileSync(path.join(SRC, 'preview', slug + '.json'), JSON.stringify(page, null, 1) + '\n');
  console.log('ditulis: ' + slug);
}
