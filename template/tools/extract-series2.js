'use strict';
// Ekstrak halaman serial B, F, M (tanpa carousel) dari halaman live ke src/content/series/<slug>.json. Sekali jalan.
// Pakai: node tools/extract-series2.js <repoRoot> <seriesSlug>...
const fs = require('fs'), path = require('path');
const [repo, ...slugs] = process.argv.slice(2);
const OUT = path.join(__dirname, '..', 'src');
const SITE = 'https://punokawan.github.io/febriwidyo/';
const m1 = (s, re, what) => { const m = s.match(re); if (!m) throw new Error('tidak ketemu: ' + what); return m[1]; };
const block = (h, l) => m1(h, new RegExp('<div lang="' + l + '" data-language="' + l + '"[^>]*>\\n([\\s\\S]*?)\\n</div>\\n(?=<div lang|<script)'), 'blok ' + l);
// alamat tautan artikel: ../slug/id/ atau ../../slug/id/ -> {s, l}
const lnk = (h) => { const m = h.match(/^(?:\.\.\/)+([^/]+)\/(id|en)\/$/); if (!m) throw new Error('tautan tak dikenal: ' + h); return { s: m[1], l: m[2] }; };
function parseBlock(b) {
  const L = {};
  L.nav = [...m1(b, /<div class="nav-links">([\s\S]*?)<\/div>/, 'nav').matchAll(/<a href="[^"]*">([^<]*)<\/a>/g)].map((x) => x[1]);
  L.crumb = { home: m1(b, /Breadcrumb"><a href="[^"]*">([^<]*)<\/a>/, 'home'), series: m1(b, /<span>([^<]*)<\/span><\/nav>/, 'crumb') };
  L.kicker = m1(b, /<p class="kicker">([^<]*)<\/p>/, 'kicker');
  L.h1 = { pre: m1(b, /<h1>([^<]*)<span/, 'h1a'), accent: m1(b, /<span class="accent">([^<]*)<\/span><\/h1>/, 'h1b') };
  L.sub = m1(b, /<p class="sub">([^<]*)<\/p>/, 'sub');
  const g = b.match(/<p class="sub" style="margin-top:10px"><a href="([^"]*)">([^<]*)<\/a><\/p>/);
  if (g) L.glossary = { text: g[2], l: g[1].match(/glosarium\/(id|en)\//)[1] };
  const sp = b.match(/<section class="start-pick"[\s\S]*?<\/section>/);
  if (sp) {
    const s = sp[0];
    L.start = { h: m1(s, /<h2 id="[^"]*">([^<]*)<\/h2>/, 'sph'), p: m1(s, /<\/h2><p>([^<]*)<\/p>/, 'spp'),
      items: [...s.matchAll(/<li>(?:<a href="([^"]*)">([^<]*)<\/a>|<strong>([^<]*)<\/strong>)<span>([^<]*)<\/span><\/li>/g)].map((x) => x[1] ? { a: lnk(x[1]), label: x[2], note: x[4] } : { label: x[3], note: x[4] }),
      note: m1(s, /<p class="start-note">([^<]*)<\/p>/, 'spn') };
  }
  L.order = m1(b, /<h2 id="[a-z]+-order">([^<]*)<\/h2>/, 'order');
  const rm = m1(b, /(<div class="route-map">[\s\S]*?<\/div>)\n  <div class="warn-box">/, 'route');
  L.fork = m1(rm, /<p class="rm-fork" aria-hidden="true"><span>([^<]*)<\/span>/, 'fork');
  L.laneWrap = rm.includes('<div class="rm-next">');
  L.lanes = [...rm.matchAll(/<section class="(rm-lane [^"]*)" aria-labelledby="[^"]*"><div class="rm-head"><span class="rm-tag">([^<]*)<\/span><h3 id="[^"]*">([^<]*)<\/h3><p>([^<]*)<\/p><\/div><ol class="rm-track" style="--n:(\d+)">([\s\S]*?)<\/ol>/g)].map((x) => ({ cls: x[1], tag: x[2], h: x[3], p: x[4], n: +x[5],
    nodes: [...x[6].matchAll(/<li class="rm-node (is-[a-z]+)"><span class="rm-code">([^<]*)<\/span><span class="rm-text"><span class="rm-title">(?:<a href="([^"]*)">([^<]*)<\/a>|([^<]*))<\/span><span class="rm-state">([^<]*)<\/span><\/span><\/li>/g)].map((y) => ({ st: y[1], code: y[2], a: y[3] ? lnk(y[3]) : undefined, title: y[4] || y[5], state: y[6] })) }));
  const nn = L.lanes.reduce((a, x) => a + x.nodes.length, 0), nr = (rm.match(/<li class="rm-node/g) || []).length;
  if (nn !== nr) throw new Error('node peta jalur tak cocok ' + nn + '/' + nr);
  L.warn = m1(b, /<div class="warn-box"><p>([^<]*)<\/p><\/div>/, 'warn');
  L.list = m1(b, /<h2 id="[a-z]+-list" style="margin-top:32px">([^<]*)<\/h2>/, 'list');
  const grid = m1(b, /<div class="card-grid">([\s\S]*?)<\/div>\n  <p class="sub"/, 'grid');
  L.cards = grid.split('<article class="card">').slice(1).map((c) => {
    const a = lnk(m1(c, /^<a class="card-media" href="([^"]*)"/, 'card href'));
    const pic = c.match(/<picture><source type="image\/webp" srcset="([^"]*)" sizes="([^"]*)" \/><img src="((?:\.\.\/)+)[^/]+\/([^"]*)" width="(\d+)" height="(\d+)"/);
    const img = pic ? { srcset: pic[1].replace(/(\.\.\/)+[^/]+\//g, ''), sizes: pic[2], src: pic[4], w: +pic[5], h: +pic[6] } : (() => { const q = c.match(/<img src="(?:\.\.\/)+[^/]+\/([^"]*)" width="(\d+)" height="(\d+)"/); return { src: q[1], w: +q[2], h: +q[3] }; })();
    return { a, img, cat: m1(c, /<span class="cat">([^<]*)<\/span>/, 'cat'), badge: m1(c, /<span class="badge-new">([^<]*)<\/span>/, 'badge'), title: m1(c, /<h3><a href="[^"]*">([^<]*)<\/a><\/h3>/, 'ct'), blurb: m1(c, /<\/h3><p>([^<]*)<\/p>/, 'blurb'), read: m1(c, /<p><a href="[^"]*">([^<]*)<\/a><\/p><\/div><\/article>/, 'read') };
  });
  L.date = m1(b, /<time datetime="[^"]*">([^<]*)<\/time>/, 'date');
  return L;
}
for (const slug of slugs) {
  const base = path.join(repo, 'blog', slug);
  const rd = (f) => fs.readFileSync(path.join(base, f), 'utf8');
  const files = { root: rd('index.html'), id: rd('id/index.html'), en: rd('en/index.html') };
  const data = { slug, dateModified: m1(files.root, /"dateModified":"([^"]+)"/, 'tgl'), head: {}, editions: {} };
  for (const ed of ['root', 'id', 'en']) {
    const h = files[ed];
    data.head[ed] = { title: m1(h, /<title>([^<]*)<\/title>/, 'title'), desc: m1(h, /<meta name="description" content="([^"]*)"/, 'desc'), ld: m1(h, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/, 'ld'),
      og: m1(h, /og:image" content="([^"]+)"/, 'og').replace(SITE + 'blog/', '') };
    data.head[ed].styles = [...h.matchAll(/<style[^>]*>[\s\S]*?<\/style>\n/g)].map((m) => { const id = (m[0].match(/^<style id="([^"]*)"/) || [])[1] || require('crypto').createHash('md5').update(m[0]).digest('hex').slice(0, 6); const f = 'series2-style-' + id + '.html'; fs.writeFileSync(path.join(OUT, 'partials', f), m[0]); return f; });
    data.head[ed].sec = h.includes('<script id="fw-sec-js">');
    data.editions[ed] = { id: parseBlock(block(h, 'id')), en: parseBlock(block(h, 'en')) };
  }
  fs.mkdirSync(path.join(OUT, 'content', 'series'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'content', 'series', slug + '.json'), JSON.stringify(data, null, 1) + '\n');
  console.log('ok', slug);
}
