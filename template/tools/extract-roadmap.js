// Sekali pakai: node tools/extract-roadmap.js <repo>. Membaca preview/blog/series-roadmap/index.html
// dan menulis src/preview/series-roadmap.json plus partial roadmap-css.html dan roadmap-js.html.
const fs = require('fs'), path = require('path');
const repo = process.argv[2], root = path.join(__dirname, '..', 'src');
const h = fs.readFileSync(path.join(repo, 'preview/blog/series-roadmap/index.html'), 'utf8');
const css = /<style>(\.pv-banner[\s\S]*?)<\/style>/.exec(h)[1];
const js = /<script>([\s\S]*?)<\/script>/.exec(h)[1];
fs.writeFileSync(path.join(root, 'partials/roadmap-css.html'), css);
fs.writeFileSync(path.join(root, 'partials/roadmap-js.html'), js);
const T = /<script>[\s\S]*?var T=\{en:\{title:'([^']*)',desc:'([^']*)'\},id:\{title:'([^']*)',desc:'([^']*)'\}\}/.exec(h);
const out = { slug: 'series-roadmap', kind: 'roadmap', title: { en: T[1], id: T[3] }, desc: { en: T[2], id: T[4] }, lang: {}, groups: [] };
const blocks = {};
for (const l of ['en', 'id']) blocks[l] = new RegExp('<div lang="' + l + '" data-language="' + l + '"[^>]*>([\\s\\S]*?)\\n</div>\\n').exec(h)[1];
const ban = /<div class="pv-banner"[\s\S]*?<\/div>/.exec(h)[0];
out.banner = ban;
const un = (s) => s;
for (const l of ['en', 'id']) {
  const b = blocks[l];
  const m = /^\n(<header[\s\S]*?<\/header>)\n<main>\n<section class="top">[\s\S]*?<div class="list-hero">\n    ([\s\S]*?)\n  <\/div>\n  (<div class="rc-legend">[\s\S]*?<\/div>)\n  <nav class="rc-chips" aria-label="([^"]*)">/.exec(b);
  out.lang[l] = { header: m[1], hero: m[2], legend: m[3], chipsLabel: m[4] };
  const secs = [...b.matchAll(/<section class="rc-group" id="(?:en|id)-([^"]*)" aria-labelledby="[^"]*">\n<div class="rc-head"><span class="rc-letter" aria-hidden="true">([^<]*)<\/span><div><h2 id="[^"]*">([\s\S]*?)<\/h2><p>([\s\S]*?)<\/p><p class="rc-info">([\s\S]*?)<\/p><\/div><\/div>\n<div class="rc-grid">([\s\S]*?)<\/div><\/section>/g)];
  const chips = [...b.matchAll(/<a class="rc-chip" href="#(?:en|id)-([^"]*)">([\s\S]*?) <b>(\d+)<\/b><\/a>/g)];
  secs.forEach((s, i) => {
    let g = out.groups[i];
    if (!g) g = out.groups[i] = { id: s[1], letter: s[2], title: {}, desc: {}, info: {}, chip: {}, cards: [] };
    g.title[l] = s[3]; g.desc[l] = s[4]; g.info[l] = s[5]; g.chip[l] = chips.find((x) => x[1] === s[1])[2];
    const cards = [...s[6].matchAll(/<article class="rc is-(\w+)">\n<div class="rc-top"><span class="rc-code">([^<]*)<\/span><span class="rc-badge is-\w+">([^<]*)<\/span><\/div>\n<h3>(<a href="([^"]*)">)?([\s\S]*?)(<\/a>)?<\/h3>\n<p class="rc-alt" lang="(\w+)"><span>(\w+)<\/span> ([\s\S]*?)<\/p>\n<p class="rc-sum">([\s\S]*?)<\/p>\n<dl class="rc-meta">([\s\S]*?)<\/dl>\n(?:<a class="rc-go" href="([^"]*)">([\s\S]*?) <span aria-hidden="true">&#8594;<\/span><\/a>|<p class="rc-nolink">([\s\S]*?)<\/p>)\n<\/article>/g)];
    if (cards.length !== (s[6].match(/<article /g) || []).length) throw new Error('kartu tidak cocok di ' + s[1] + ' ' + l);
    cards.forEach((c, j) => {
      let k = g.cards[j];
      if (!k) k = g.cards[j] = { code: c[2], st: c[1], t: {}, alt: {}, sum: {}, meta: {}, go: {}, nolink: {} };
      k.t[l] = c[6]; if (c[5]) k.href = k.href || {}, k.href[l] = c[5];
      k.alt[l] = c[10]; 
      k.sum[l] = c[11]; k.badge = k.badge || {}; k.badge[l] = c[3];
      k.meta[l] = [...c[12].matchAll(/<div><dt>([^<]*)<\/dt><dd>([\s\S]*?)<\/dd><\/div>/g)].map((x) => [x[1], x[2]]);
      if (c[13]) k.go[l] = { href: c[13], text: c[14] }; else k.nolink[l] = c[15];
    });
  });
}
fs.writeFileSync(path.join(root, 'preview/series-roadmap.json'), JSON.stringify(out, null, 1));
console.log(out.groups.map((g) => g.id + ':' + g.cards.length).join(' '));
