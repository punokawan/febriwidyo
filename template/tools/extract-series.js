'use strict';
// Ekstrak halaman serial live (root, id/, en/) menjadi src/content/series-a.json + partials. Sekali jalan.
// Pakai: node tools/extract-series.js <repoRoot> <seriesDir>
const fs = require('fs'), path = require('path');
const { unshiftHtml } = require('./lib');
const [repo, dir] = process.argv.slice(2);
const base = path.join(repo, 'blog', dir);
const rd = (f) => fs.readFileSync(path.join(base, f), 'utf8');
const root = rd('index.html'), pid = rd('id/index.html');
const m1 = (s, re, what) => { const m = s.match(re); if (!m) throw new Error('tidak ketemu: ' + what); return m[1]; };
const block = (h, l) => m1(h, new RegExp('<div lang="' + l + '" data-language="' + l + '"[^>]*>\\n([\\s\\S]*?)\\n</div>\\n(?=<div lang|<script)'), 'blok ' + l);
const OUT = path.join(__dirname, '..', 'src');
// ---- partials: style/skrip mentah
const styles = [...root.matchAll(/<style[^>]*>[\s\S]*?<\/style>\n/g)].map((m) => m[0]);
const pageStyles = [...pid.matchAll(/<style[^>]*>[\s\S]*?<\/style>\n/g)].map((m) => m[0]);
const names = ['series-style-route.html', 'series-style-pv.html', 'series-style-dr.html', 'series-style-sa.html'];
styles.forEach((s, i) => fs.writeFileSync(path.join(OUT, 'partials', names[i]), s));
const extra = pageStyles.slice(styles.length); // fx-ideas, st-css
['series-style-fx.html', 'series-style-st.html'].forEach((n, i) => fs.writeFileSync(path.join(OUT, 'partials', n), extra[i]));
fs.writeFileSync(path.join(OUT, 'partials', 'series-script-sa.js'), m1(root, /(<script id="sa-js">[\s\S]*?<\/script>\n)/, 'sa-js'));
fs.writeFileSync(path.join(OUT, 'partials', 'series-script-sec.js'), m1(pid, /(<script id="fw-sec-js">[\s\S]*?<\/script>\n)/, 'fw-sec-js'));
// ---- data
const data = { slug: dir, defaultLang: 'id', dateModified: m1(root, /"dateModified":"([^"]+)"/, 'tgl'), ogImage: m1(root, /og:image" content="([^"]+)"/, 'og').replace('https://punokawan.github.io/febriwidyo/blog/', ''), titles: {}, lang: {}, episodes: [] };
const series = JSON.parse(fs.readFileSync(path.join(OUT, 'series.json'), 'utf8'));
const lead = (h) => unshiftHtml(h); // dari bentuk halaman ke bentuk root
for (const l of ['id', 'en']) {
  const b = block(root, l);
  const L = {};
  const head = (h, a) => m1(h, a, a);
  L.title = m1(root.split('</head>')[0].replace(/^[\s\S]*?(?=<title>)/, ''), /^<title>([^<]*)<\/title>/, 'title');
  if (l === 'en') L.title = m1(rd('en/index.html'), /<title>([^<]*)<\/title>/, 'title en');
  const pg = l === 'id' ? pid : rd('en/index.html');
  L.desc = m1(pg, /<meta name="description" content="([^"]*)"/, 'desc');
  L.ldDesc = JSON.parse(m1(pg, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/, 'ld')).description;
  L.hasPart = JSON.parse(m1(pg, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/, 'ld')).hasPart[0].headline;
  L.nav = [...m1(b, /<div class="nav-links">([\s\S]*?)<\/div>/, 'nav').matchAll(/<a href="[^"]*">([^<]*)<\/a>/g)].map((x) => x[1]);
  L.crumb = { home: m1(b, /Breadcrumb"><a href="[^"]*">([^<]*)<\/a>/, 'home'), series: m1(b, /<span>([^<]*)<\/span><\/nav>/, 'crumb') };
  L.kicker = m1(b, /<p class="kicker">([^<]*)<\/p>/, 'kicker');
  L.h1 = { pre: m1(b, /<h1>([^<]*)<span/, 'h1a'), accent: m1(b, /<span class="accent">([^<]*)<\/span><\/h1>/, 'h1b') };
  L.sub = m1(b, /<p class="sub">([^<]*)<\/p>/, 'sub');
  L.glossary = m1(b, /<p class="sub" style="margin-top:10px"><a href="[^"]*">([^<]*)<\/a>/, 'gloss');
  L.glossaryHref = m1(b, /<p class="sub" style="margin-top:10px"><a href="([^"]*)"/, 'glossh');
  // slider
  const sa = m1(b, /(<div class="sa-wrap">[\s\S]*?<\/section><\/div>)/, 'sa');
  L.sa = { role: m1(sa, /aria-roledescription="([^"]*)" aria-label/, 'role'), label: m1(sa, /<section class="sa"[^>]*aria-label="([^"]*)"/, 'label'), dot: m1(sa, /data-dot="([^"]*)"/, 'dot'),
    slideRole: m1(sa, /class="sa-slide" role="group" aria-roledescription="([^"]*)"/, 'srole'), prev: m1(sa, /aria-label="([^"]*)">&#8592;/, 'prev'), next: m1(sa, /aria-label="([^"]*)">&#8594;/, 'next'), hint: m1(sa, /<p class="sa-hint">([^<]*)<\/p>/, 'hint') };
  const slides = [...sa.matchAll(/<div class="sa-slide" role="group" aria-roledescription="[^"]*" aria-label="(\d+) (\S+) 10: ([^"]*)">([\s\S]*?)<\/div><\/div>|<div class="sa-slide" role="group" aria-roledescription="[^"]*" aria-label="(\d+) (\S+) 10: ([^"]*)">(<a[\s\S]*?<\/a>)<\/div>/g)];
  L.ofWord = slides[0][2] || slides[0][6];
  const cover = sa.match(/<div class="sa-card is-soon">[\s\S]*?<span class="sa-badge is-live">([^<]*)<\/span><\/span><span class="sa-title">([^<]*)<\/span>/);
  L.cover = { badge: cover[1], title: cover[2], aria: m1(sa, /aria-label="1 \S+ 10: ([^"]*)"/, 'cover aria') };
  L.state = m1(sa, /sa-badge is-live">([^<]*)<\/span><\/span><span class="sa-title">[^<]*<\/span><\/span><\/a>/, 'state');
  L.slides = [...sa.matchAll(/<a class="sa-card( is-draftcard)?" href="\.\.\/([^/]+)\/[a-z]{2}\/"><span class="sa-media">[\s\S]*?<span class="sa-code">(A\d)<\/span><span class="sa-badge is-live">([^<]*)<\/span><\/span><span class="sa-title">([^<]*)<\/span>/g)].map((x) => ({ slug: x[2], code: x[3], draft: !!x[1], short: x[5] }));
  // route map
  const rm = m1(b, /(<div class="route-map">[\s\S]*?<\/div><\/div>)\n/, 'route');
  L.fork = m1(rm, /<p class="rm-fork" aria-hidden="true"><span>([^<]*)<\/span>/, 'fork');
  L.lanes = [...rm.matchAll(/<section class="(rm-lane [^"]*)" aria-labelledby="[^"]*"><div class="rm-head"><span class="rm-tag">([^<]*)<\/span><h3 id="[^"]*">([^<]*)<\/h3><p>([^<]*)<\/p><\/div><ol class="rm-track" style="--n:(\d+)">([\s\S]*?)<\/ol>/g)].map((x) => ({ cls: x[1], tag: x[2], h: x[3], p: x[4], codes: [...x[6].matchAll(/<span class="rm-code">(A\d)<\/span>[\s\S]*?<a href="[^"]*">([^<]*)<\/a>/g)].map((y) => y[1]), titles: [...x[6].matchAll(/<span class="rm-code">(A\d)<\/span>[\s\S]*?<a href="[^"]*">([^<]*)<\/a>/g)].map((y) => y[2]) }));
  L.laneBreak = rm.indexOf('<div class="rm-next">') > 0;
  L.warn = m1(b, /<div class="warn-box"><p>([^<]*)<\/p><\/div>/, 'warn');
  L.order = m1(b, /<h2 id="[a-z]+-order">([^<]*)<\/h2>/, 'order');
  L.list = m1(b, /<h2 id="[a-z]+-list" style="margin-top:32px">([^<]*)<\/h2>/, 'list');
  L.cards = [...b.matchAll(/<article class="card"><a class="card-media" href="\.\.\/([^/]+)\/[a-z]{2}\/"[^>]*><picture><source type="image\/webp" srcset="([^"]*)" sizes="[^"]*" \/><img src="\.\.\/[^/]+\/([^"]*)" width="(\d+)" height="(\d+)" alt="" loading="lazy" \/><\/picture><\/a><div class="card-body"><div class="card-top"><span class="cat">([^<]*)<\/span><span class="badge-new">([^<]*)<\/span><\/div><h3><a href="[^"]*">([^<]*)<\/a><\/h3><p>([^<]*)<\/p><p><a href="[^"]*">([^<]*)<\/a><\/p>/g)].map((x) => ({ slug: x[1], srcset: x[2].replace(new RegExp('\\.\\./' + x[1] + '/', 'g'), ''), png: x[3], w: +x[4], h: +x[5], cat: x[6], badge: x[7], title: x[8], blurb: x[9], read: x[10] }));
  L.date = m1(b, /<time datetime="[^"]*">([^<]*)<\/time>/, 'date');
  // start-pick (hanya edisi halaman)
  const sp = m1(pid.replace(/data-language="en"[\s\S]*/, ''), /(<section class="start-pick"[\s\S]*?<\/section>)/, 'sp');
  if (l === 'id') {
    L.start = { h: m1(sp, /<h2 id="[^"]*">([^<]*)<\/h2>/, 'sph'), p: m1(sp, /<\/h2><p>([^<]*)<\/p>/, 'spp'), items: [...sp.matchAll(/<li><a href="\.\.\/\.\.\/([^/]+)\/[a-z]{2}\/">([^<]*)<\/a><span>([^<]*)<\/span><\/li>/g)].map((x) => ({ slug: x[1], label: x[2], note: x[3] })), note: m1(sp, /<p class="start-note">([^<]*)<\/p>/, 'spn') };
  } else {
    const spe = m1(rd('en/index.html').split('data-language="en"')[1], /(<section class="start-pick"[\s\S]*?<\/section>)/, 'spe');
    L.start = { h: m1(spe, /<h2 id="[^"]*">([^<]*)<\/h2>/, 'sph'), p: m1(spe, /<\/h2><p>([^<]*)<\/p>/, 'spp'), items: [...spe.matchAll(/<li><a href="\.\.\/\.\.\/([^/]+)\/[a-z]{2}\/">([^<]*)<\/a><span>([^<]*)<\/span><\/li>/g)].map((x) => ({ slug: x[1], label: x[2], note: x[3] })), note: m1(spe, /<p class="start-note">([^<]*)<\/p>/, 'spn') };
  }
  data.lang[l] = L;
}
fs.writeFileSync(path.join(OUT, 'content', 'series', 'series-a.json'), JSON.stringify(data, null, 1) + '\n');
console.log('ok', Object.keys(data.lang.id).join(','), data.lang.id.slides.length, data.lang.id.cards.length, data.lang.id.lanes.length, data.lang.id.start.items.length);
