'use strict';
// node tools/build.js  -> menulis out/blog/<slug>/{index.html,id/index.html,en/index.html} untuk semua artikel dan serial.
const fs = require('fs'); const path = require('path');
const { renderPage } = require('../src/templates/page');
const SRC = path.join(__dirname, '..', 'src'), OUT = path.join(__dirname, '..', 'out');
const rd = (...p) => fs.readFileSync(path.join(SRC, ...p), 'utf8');
const seriesList = JSON.parse(rd('series.json'));
const seriesOf = (slug) => seriesList.find((s) => s.articles.includes(slug));

const pages = {};
for (const f of fs.readdirSync(path.join(SRC, 'content')).filter((x) => x.endsWith('.json'))) {
  const a = JSON.parse(rd('content', f)); a.kind = a.kind || 'article'; pages[a.slug] = a;
}
for (const f of fs.readdirSync(path.join(SRC, 'content', 'series')).filter((x) => x.endsWith('.json'))) {
  const s = JSON.parse(rd('content', 'series', f)); s.kind = 'series'; s.langOrder = ['id', 'en']; pages[s.slug] = s;
}
// isi badan artikel (berkas .html di samping data), termasuk isi khusus halaman id
for (const a of Object.values(pages)) if (a.kind === 'article') {
  for (const ed of Object.values(a.editions)) {
    for (const l of ['en', 'id']) if (ed[l] && typeof ed[l].body === 'string' && ed[l].body.endsWith('.html')) ed[l].body = rd('content', ed[l].body);
    if (ed.idBody) for (const l of Object.keys(ed.idBody)) ed.idBody[l] = rd('content', ed.idBody[l]);
  }
}
const articles = Object.fromEntries(Object.values(pages).filter((p) => p.kind === 'article').map((p) => [p.slug, p]));
const global = { seriesList, seriesOf, articles };

const write = (p, s) => { fs.mkdirSync(path.dirname(path.join(OUT, p)), { recursive: true }); fs.writeFileSync(path.join(OUT, p), s); };
let n = 0;
for (const p of Object.values(pages)) {
  for (const [ed, sub] of [['root', ''], ['id', 'id/'], ['en', 'en/']]) { write('blog/' + p.slug + '/' + sub + 'index.html', renderPage(p, ed, global)); n++; }
}
console.log('selesai: ' + n + ' halaman (' + Object.values(pages).filter((p) => p.kind === 'article').length + ' artikel, ' + Object.values(pages).filter((p) => p.kind === 'series').length + ' serial)');
