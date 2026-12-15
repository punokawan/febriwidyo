'use strict';
// node tools/build.js            -> out/blog/<slug>/{index.html,id/index.html,en/index.html} (hanya status published)
// node tools/build.js --preview  -> out/preview/blog/<slug>/... (semua artikel dan serial, draft dan published; halaman published memakai revisi `preview` bila ada)
const fs = require('fs'); const path = require('path');
const { renderPage } = require('../src/templates/page');
const { renderStub } = require('../src/templates/stub');
const { renderRoadmap } = require('../src/templates/roadmap');
const { renderReview } = require('../src/templates/review');
const site = require('../src/templates/site');
const PV = process.argv.includes('--preview');
const SRC = path.join(__dirname, '..', 'src'), OUT = path.join(__dirname, '..', 'out');
const rd = (...p) => fs.readFileSync(path.join(SRC, ...p), 'utf8');
// Satu sumber data: src/content/<slug>.json (artikel, stub, review, roadmap) dan src/content/series/<slug>.json (halaman serial).
// Tiap berkas punya `status`: "draft" atau "published". Build live hanya memakai "published". Mode pratinjau memakai semuanya.
// Berkas published boleh punya `preview`: revisi khusus pratinjau, digabung ke data (objek digabung per kunci, larik dan nilai lain diganti, null = hapus kunci).
// `preview.derive` = halaman pratinjau turunan dari data live (banner Draf, noindex, dan png).
const isO = (v) => v && typeof v === 'object' && !Array.isArray(v);
const merge = (a, p) => { const o = { ...a }; for (const k of Object.keys(p)) { if (p[k] === null) delete o[k]; else o[k] = isO(a[k]) && isO(p[k]) ? merge(a[k], p[k]) : p[k]; } return o; };
const clean = (a) => { const o = { ...a }; delete o.status; delete o.preview; return o; };
// Muat satu berkas data dan isi badan .html di sampingnya (jalur relatif terhadap src/content, termasuk isi khusus halaman id).
// Mode live membuang komponen preview (banner Draf, noindex): artikel draf yang diterbitkan tampil sebagai halaman biasa.
const noPreview = (c) => (Array.isArray(c) ? c.filter((x) => x !== 'preview').map(noPreview) : isO(c) ? Object.fromEntries(Object.entries(c).map(([k, v]) => [k, noPreview(v)])) : c);
function inflate(a) {
  a = JSON.parse(JSON.stringify(a)); a.kind = a.kind || 'article';
  if (!PV) for (const ed of Object.values(a.editions || {})) {
    if (ed.components) ed.components = noPreview(ed.components);
    for (const l of ['en', 'id']) if (ed[l]) { // penanda draf di teks halaman: lencana di kicker, "Perkiraan terbit", lencana kartu terkait
      if (typeof ed[l].kicker === 'string') ed[l].kicker = ed[l].kicker.replace(/ <span class="badge-draft">[^<]*<\/span>/, '');
      delete ed[l].dateText; delete ed[l].cardBadges;
    }
  }
  for (const ed of Object.values(a.editions || {})) {
    for (const l of ['en', 'id']) if (ed[l] && typeof ed[l].body === 'string' && ed[l].body.endsWith('.html')) ed[l].body = rd('content', ed[l].body);
    if (ed.idBody) for (const l of Object.keys(ed.idBody)) ed.idBody[l] = rd('content', ed.idBody[l]);
  }
  return a;
}
const raw = {};
for (const [dir, files] of [['content', fs.readdirSync(path.join(SRC, 'content')).filter((x) => x.endsWith('.json'))], [path.join('content', 'series'), fs.readdirSync(path.join(SRC, 'content', 'series')).filter((x) => x.endsWith('.json'))]]) for (const f of files) { const a = JSON.parse(rd(dir, f)); if (!['draft', 'published'].includes(a.status)) throw new Error('status tidak valid di ' + dir + '/' + f); raw[a.slug] = a; }
const published = Object.values(raw).filter((a) => a.status === 'published');
// Daftar serial: satu berkas. Mode live hanya memuat serial yang halamannya published, berisi artikel published saja (codes dan rootCodes ikut disaring).
const allSeries = JSON.parse(rd('series.json'));
const pubArticle = new Set(published.filter((a) => (a.kind || 'article') === 'article').map((a) => a.slug));
const seriesList = PV ? allSeries : allSeries.filter((s) => raw[s.slug] && raw[s.slug].status === 'published').map((s) => { const ix = s.articles.map((x, i) => (pubArticle.has(x) ? i : -1)).filter((i) => i >= 0); const o = { ...s, articles: ix.map((i) => s.articles[i]), codes: ix.map((i) => s.codes[i]) }; if (s.rootCodes) o.rootCodes = ix.map((i) => s.rootCodes[i]); return o; });
const seriesOf = (slug) => seriesList.find((s) => s.articles.includes(slug));

const pages = {};
for (const a of published) { const p = inflate(clean(a)); if (p.kind === 'series') p.langOrder = p.langOrder || ['id', 'en']; pages[a.slug] = p; }
const pv = {};
if (PV) for (const a of Object.values(raw)) {
  if (a.status === 'draft') pv[a.slug] = inflate(clean(a));
  else if (a.preview && !a.preview.derive) pv[a.slug] = inflate(merge(clean(a), a.preview));
}
const articles = { ...Object.fromEntries(Object.values(pages).filter((p) => p.kind === 'article').map((p) => [p.slug, p])), ...pv };
// Pratinjau turunan: halaman dibangun dari data serial live dengan slug sama, ditambah komponen preview (noindex, font, banner). preview.derive = {banner, noCanon, png}.
// png: kartu memakai gambar png (berkas webp belum ada di folder pratinjau).
if (PV) for (const a of Object.values(raw)) {
  if (!(a.preview && a.preview.derive)) continue;
  const base = JSON.parse(JSON.stringify(pages[a.slug])); const dv = a.preview.derive;
  for (const ed of Object.values(base.editions)) {
    ed.components.splice(ed.components.indexOf('meta-collection') + 1, 0, 'preview');
    ed.pv = dv.png ? { png: true } : {};
    if (dv.noCanon) ed.head.noCanon = true;
  }
  pv[a.slug] = base;
}
const SITE = JSON.parse(rd('site.json'));
// Urutan terbaru dulu: tanggal terbit menurun, seri tanggal sama mengikuti daftar SITE.order (slug yang belum terdaftar didahulukan).
const newest = (x, y) => (x.date < y.date ? 1 : x.date > y.date ? -1 : 0) || SITE.order.indexOf(x.slug) - SITE.order.indexOf(y.slug);
const cmp = (x, y) => newest(articles[x], articles[y]);
if (!PV) { const pub = Object.values(articles).filter((a) => a.kind === 'article').sort(newest); SITE.feed.live = { lastBuildDate: new Date(pub[0].date + 'T00:00:00Z').toUTCString(), items: pub.map((a) => a.slug) }; }
const global = { seriesList, seriesOf, articles };

if (process.argv.includes('--fit-roadmap')) { const f = path.join(SRC, 'content', 'series-roadmap.json'); const p = JSON.parse(fs.readFileSync(f, 'utf8')); const d = require('../src/templates/roadmap').fit(p, global); fs.writeFileSync(f, JSON.stringify(p, null, 1)); console.log(d.map((x) => x.join(' | ')).join('\n')); console.log('selisih: ' + d.length); process.exit(0); }
if (process.argv.includes('--fit-review')) { const f = path.join(SRC, 'content', 'review-konten.json'); const p = JSON.parse(fs.readFileSync(f, 'utf8')); const d = require('../src/templates/review').fit(p, global); fs.writeFileSync(f, JSON.stringify(p, null, 1)); console.log(d.map((x) => x.join(' | ')).join('\n')); console.log('selisih: ' + d.length); process.exit(0); }
// Mode live: peringatan bila halaman memuat tautan ke artikel atau serial yang belum published (mis. kartu "Baca lagi" mentah yang masih menunjuk draf).
const known = new Set(Object.keys(pages)); const dangling = new Set();
const write = (p, s) => {
  fs.mkdirSync(path.dirname(path.join(OUT, p)), { recursive: true }); fs.writeFileSync(path.join(OUT, p), s);
  if (!PV && p.endsWith('.html')) for (const m of s.matchAll(/href="(?:\.\.\/){1,2}([a-z0-9][a-z0-9-]*)\/(?:id|en)\/"/g)) if (!known.has(m[1]) && m[1] !== 'glosarium' && m[1] !== 'start-here') dangling.add(p.split('/')[1] + ' -> ' + m[1]);
};
const todo = PV ? Object.values(pv) : Object.values(pages);
let n = 0;
for (const p of todo) {
  if (p.kind === 'roadmap') { write('preview/blog/' + p.slug + '/index.html', renderRoadmap(p, global)); n++; continue; }
    if (p.kind === 'review') { write('preview/blog/' + p.slug + '/index.html', renderReview(p, global)); n++; continue; }
  if (p.kind === 'stub') { for (const l of ['id', 'en']) { write('preview/blog/' + p.slug + '/' + l + '/index.html', renderStub(p, l)); n++; } continue; }
  for (const [ed, sub] of [['root', ''], ['id', 'id/'], ['en', 'en/']]) { if (ed === 'root' && p.skipRoot) continue; write((PV ? 'preview/' : '') + 'blog/' + p.slug + '/' + sub + 'index.html', renderPage(p, ed, global)); n++; }
}
write((PV ? 'preview/' : '') + 'blog/feed.xml', site.renderFeed(PV ? SITE.feed.preview : SITE.feed.live, articles)); n++;
for (const [ed, sub] of [['root', ''], ['id', 'id/'], ['en', 'en/']]) { write((PV ? 'preview/' : '') + 'blog/series-secure-vps-to-ai-agents/glosarium/' + sub + 'index.html', site.renderGlossaryMoved(ed)); n++; }
const SH = JSON.parse(rd('site', 'start-here.json'));
for (const l of ['id', 'en']) { write((PV ? 'preview/' : '') + 'blog/start-here/' + l + '/index.html', site.renderStartHere(SH[(PV ? 'preview-' : 'live-') + l], l, PV, articles)); n++; }
if (PV) { const IXD = JSON.parse(rd('site', 'index-preview.json')); for (const [k, sub] of [['root', ''], ['id', 'id/'], ['en', 'en/']]) { write('preview/blog/' + sub + 'index.html', require('../src/templates/index').renderPv(IXD, k, { articles, seriesList })); n++; } }
if (!PV) { const IXD = JSON.parse(rd('site', 'index-live.json')); for (const [k, sub] of [['root', ''], ['id', 'id/'], ['en', 'en/']]) { write('blog/' + sub + 'index.html', require('../src/templates/index').render(IXD, k, { articles, seriesOf, seriesList, cmp })); n++; } }
{ const GL = JSON.parse(rd('site', 'glosarium-live.json')); const GP = PV ? JSON.parse(rd('site', 'glosarium-preview.json')) : null; for (const l of ['id', 'en']) { write((PV ? 'preview/' : '') + 'blog/glosarium/' + l + '/index.html', site.renderGlossary(GL, l, PV, GP).html); n++; } }
if (PV) { write('preview/blog/llms.txt', site.renderLlms(SITE.llms, articles)); n++; }
if (dangling.size) console.warn('PERINGATAN tautan ke halaman belum published:\n  ' + [...dangling].sort().join('\n  '));
console.log('selesai: ' + n + ' halaman' + (PV ? ' (preview)' : ' (' + Object.values(pages).filter((p) => p.kind === 'article').length + ' artikel, ' + Object.values(pages).filter((p) => p.kind === 'series').length + ' serial)'));
