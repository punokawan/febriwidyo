'use strict';
// node tools/build.js            -> out/blog/<slug>/{index.html,id/index.html,en/index.html} (halaman live)
// node tools/build.js --preview  -> out/preview/blog/<slug>/... (artikel di src/preview/; kartu dan pager tetap memakai data live bila artikel tujuan tidak ada di preview)
const fs = require('fs'); const path = require('path');
const { renderPage } = require('../src/templates/page');
const { renderStub } = require('../src/templates/stub');
const { renderRoadmap } = require('../src/templates/roadmap');
const { renderReview } = require('../src/templates/review');
const site = require('../src/templates/site');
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
// Pratinjau turunan: src/preview/<slug>.json berisi {slug, kind:"series", derive:{banner, noCanon, png}}. Halaman dibangun dari data serial live
// dengan slug sama, ditambah komponen preview (noindex, font, banner). png: kartu memakai gambar png (berkas webp belum ada di folder pratinjau).
for (const p of Object.values(pv)) {
  if (!p.derive) continue;
  const base = JSON.parse(JSON.stringify(pages[p.slug])); const dv = p.derive;
  for (const ed of Object.values(base.editions)) {
    ed.components.splice(ed.components.indexOf('meta-collection') + 1, 0, 'preview');
    ed.pv = dv.png ? { png: true } : {};
    if (dv.noCanon) ed.head.noCanon = true;
  }
  pv[p.slug] = base;
}
const global = { seriesList, seriesOf, articles };

if (process.argv.includes('--fit-roadmap')) { const f = path.join(SRC, 'preview', 'series-roadmap.json'); const p = JSON.parse(fs.readFileSync(f, 'utf8')); const d = require('../src/templates/roadmap').fit(p, global); fs.writeFileSync(f, JSON.stringify(p, null, 1)); console.log(d.map((x) => x.join(' | ')).join('\n')); console.log('selisih: ' + d.length); process.exit(0); }
if (process.argv.includes('--fit-review')) { const f = path.join(SRC, 'preview', 'review-konten.json'); const p = JSON.parse(fs.readFileSync(f, 'utf8')); const d = require('../src/templates/review').fit(p, global); fs.writeFileSync(f, JSON.stringify(p, null, 1)); console.log(d.map((x) => x.join(' | ')).join('\n')); console.log('selisih: ' + d.length); process.exit(0); }
const write = (p, s) => { fs.mkdirSync(path.dirname(path.join(OUT, p)), { recursive: true }); fs.writeFileSync(path.join(OUT, p), s); };
const todo = PV ? Object.values(pv) : Object.values(pages);
let n = 0;
for (const p of todo) {
  if (p.kind === 'roadmap') { write('preview/blog/' + p.slug + '/index.html', renderRoadmap(p, global)); n++; continue; }
    if (p.kind === 'review') { write('preview/blog/' + p.slug + '/index.html', renderReview(p, global)); n++; continue; }
  if (p.kind === 'stub') { for (const l of ['id', 'en']) { write('preview/blog/' + p.slug + '/' + l + '/index.html', renderStub(p, l)); n++; } continue; }
  for (const [ed, sub] of [['root', ''], ['id', 'id/'], ['en', 'en/']]) { if (ed === 'root' && p.skipRoot) continue; write((PV ? 'preview/' : '') + 'blog/' + p.slug + '/' + sub + 'index.html', renderPage(p, ed, global)); n++; }
}
const SITE = JSON.parse(rd('site.json'));
write((PV ? 'preview/' : '') + 'blog/feed.xml', site.renderFeed(PV ? SITE.feed.preview : SITE.feed.live, articles)); n++;
for (const [ed, sub] of [['root', ''], ['id', 'id/'], ['en', 'en/']]) { write((PV ? 'preview/' : '') + 'blog/series-secure-vps-to-ai-agents/glosarium/' + sub + 'index.html', site.renderGlossaryMoved(ed)); n++; }
const SH = JSON.parse(rd('site', 'start-here.json'));
for (const l of ['id', 'en']) { write((PV ? 'preview/' : '') + 'blog/start-here/' + l + '/index.html', site.renderStartHere(SH[(PV ? 'preview-' : 'live-') + l], l, PV, articles)); n++; }
if (PV) { const IXD = JSON.parse(rd('site', 'index-preview.json')); for (const [k, sub] of [['root', ''], ['id', 'id/'], ['en', 'en/']]) { write('preview/blog/' + sub + 'index.html', require('../src/templates/index').renderPv(IXD, k, { articles, seriesList })); n++; } }
if (!PV) { const IXD = JSON.parse(rd('site', 'index-live.json')); for (const [k, sub] of [['root', ''], ['id', 'id/'], ['en', 'en/']]) { write('blog/' + sub + 'index.html', require('../src/templates/index').render(IXD, k, { articles, seriesOf, seriesList })); n++; } }
{ const GL = JSON.parse(rd('site', 'glosarium-live.json')); const GP = PV ? JSON.parse(rd('site', 'glosarium-preview.json')) : null; for (const l of ['id', 'en']) { write((PV ? 'preview/' : '') + 'blog/glosarium/' + l + '/index.html', site.renderGlossary(GL, l, PV, GP).html); n++; } }
if (PV) { write('preview/blog/llms.txt', site.renderLlms(SITE.llms, articles)); n++; }
console.log('selesai: ' + n + ' halaman' + (PV ? ' (preview)' : ' (' + Object.values(pages).filter((p) => p.kind === 'article').length + ' artikel, ' + Object.values(pages).filter((p) => p.kind === 'series').length + ' serial)'));
