'use strict';
// node tools/build.js  -> menulis out/blog/<slug>/{index.html,id/index.html,en/index.html}
const fs = require('fs'); const path = require('path');
const { renderArticle } = require('../src/templates/article');
const SRC = path.join(__dirname, '..', 'src'), OUT = path.join(__dirname, '..', 'out');
const seriesList = JSON.parse(fs.readFileSync(path.join(SRC, 'series.json'), 'utf8'));
const seriesOf = (slug) => seriesList.find((s) => s.articles.includes(slug));
const articles = {};
for (const f of fs.readdirSync(path.join(SRC, 'content')).filter((x) => x.endsWith('.json'))) {
  const a = JSON.parse(fs.readFileSync(path.join(SRC, 'content', f), 'utf8')); articles[a.slug] = a;
}
// isi badan artikel dari berkas .html di samping data
for (const a of Object.values(articles)) for (const ed of Object.values(a.editions)) for (const l of ['en', 'id']) {
  if (ed[l] && typeof ed[l].body === 'string' && ed[l].body.endsWith('.html')) ed[l].body = fs.readFileSync(path.join(SRC, 'content', ed[l].body), 'utf8');
}
for (const a of Object.values(articles)) { const ib = a.editions.page && a.editions.page.idBody; if (ib) for (const l of Object.keys(ib)) ib[l] = fs.readFileSync(path.join(SRC, 'content', ib[l]), 'utf8'); }
const ctx = { seriesList, seriesOf, articles };
const write = (p, s) => { fs.mkdirSync(path.dirname(path.join(OUT, p)), { recursive: true }); fs.writeFileSync(path.join(OUT, p), s); };
const full = Object.values(articles).filter((a) => a.editions.root);
for (const a of full) {
  write(`blog/${a.slug}/index.html`, renderArticle(a, 'root', ctx));
  write(`blog/${a.slug}/id/index.html`, renderArticle(a, 'id', ctx));
  write(`blog/${a.slug}/en/index.html`, renderArticle(a, 'en', ctx));
}
if (require.main === module) require('./build-series')(ctx, write);
console.log('selesai: ' + full.length * 3 + ' halaman artikel');
