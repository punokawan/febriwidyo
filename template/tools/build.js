'use strict';
// node tools/build.js            -> out/blog/<slug>/{index.html,id/index.html,en/index.html} (halaman live)
// node tools/build.js --preview  -> out/preview/blog/<slug>/... (artikel di src/preview/; kartu dan pager tetap memakai data live bila artikel tujuan tidak ada di preview)
const fs = require('fs'); const path = require('path');
const { renderPage } = require('../src/templates/page');
const { renderStub } = require('../src/templates/stub');
const PV = process.argv.includes('--preview');
const SRC = path.join(__dirname, '..', 'src'), OUT = path.join(__dirname, '..', 'out');
const rd = (...p) => fs.readFileSync(path.join(SRC, ...p), 'utf8');
const seriesList = JSON.parse(rd('series.json'));
// Mode pratinjau: src/preview/series.json menambah seri baru, atau (append:true) menambah artikel ke seri live dengan slug sama.
if (PV && fs.existsSync(path.join(SRC, 'preview', 'series.json'))) for (const s of JSON.parse(rd('preview', 'series.json'))) { const live = seriesList.find((x) => x.slug === s.slug); if (live && s.append) { live.articles.push(...s.articles); live.codes.push(...s.codes); if (live.rootCodes) live.rootCodes.push(...(s.rootCodes || s.codes)); } else seriesList.push(s); }
const seriesOf = (slug) => seriesList.find((s) => s.articles.includes(slug));

// Muat artikel dari satu folder data (isi badan .html di samping .json, termasuk isi khusus halaman id).
function loadArticles(dir) {
  const out = {};
  if (!fs.existsSync(path.join(SRC, dir))) return out;
  for (const f of fs.readdirSync(path.join(SRC, dir)).filter((x) => x.endsWith('.json') && x !== 'series.json')) {
    const a = JSON.parse(rd(dir, f)); a.kind = a.kind || 'article';
    for (const ed of Object.values(a.editions || {})) {
      for (const l of ['en', 'id']) if (ed[l] && typeof ed[l].body === 'string' && ed[l].body.endsWith('.html')) ed[l].body = rd(dir, ed[l].body);
      if (ed.idBody) for (const l of Object.keys(ed.idBody)) ed.idBody[l] = rd(dir, ed.idBody[l]);
    }
    out[a.slug] = a;
  }
  return out;
}
const live = loadArticles('content');
const pages = { ...live };
for (const f of fs.readdirSync(path.join(SRC, 'content', 'series')).filter((x) => x.endsWith('.json'))) {
  const s = JSON.parse(rd('content', 'series', f)); s.kind = 'series'; s.langOrder = ['id', 'en']; pages[s.slug] = s;
}
const pv = PV ? loadArticles('preview') : {};
const articles = { ...Object.fromEntries(Object.values(pages).filter((p) => p.kind === 'article').map((p) => [p.slug, p])), ...pv };
const global = { seriesList, seriesOf, articles };

const write = (p, s) => { fs.mkdirSync(path.dirname(path.join(OUT, p)), { recursive: true }); fs.writeFileSync(path.join(OUT, p), s); };
const todo = PV ? Object.values(pv) : Object.values(pages);
let n = 0;
for (const p of todo) {
  if (p.kind === 'stub') { for (const l of ['id', 'en']) { write('preview/blog/' + p.slug + '/' + l + '/index.html', renderStub(p, l)); n++; } continue; }
  for (const [ed, sub] of [['root', ''], ['id', 'id/'], ['en', 'en/']]) { if (ed === 'root' && p.skipRoot) continue; write((PV ? 'preview/' : '') + 'blog/' + p.slug + '/' + sub + 'index.html', renderPage(p, ed, global)); n++; }
}
console.log('selesai: ' + n + ' halaman' + (PV ? ' (preview)' : ' (' + Object.values(pages).filter((p) => p.kind === 'article').length + ' artikel, ' + Object.values(pages).filter((p) => p.kind === 'series').length + ' serial)'));
