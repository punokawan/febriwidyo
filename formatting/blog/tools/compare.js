'use strict';
// Pembanding: halaman pilot lawan halaman live. Pakai: node tools/compare.js <blog live> <out pilot> [slug...]
// Memeriksa teks terlihat per blok bahasa, tag SEO, urutan heading dan gambar. Tanda pisah di live dianggap '-' (selisih disengaja).
const fs = require('fs');
const path = require('path');
const H = require('./htmltree.js');

const LIVE = process.argv[2];
const OUT = process.argv[3];
const slugs = process.argv.slice(4);
const norm = (s) => s.replace(/[\u2013\u2014]/g, '-');
const words = (n) => norm(H.text({ t: 'div', a: {}, c: n.c }, { keepHidden: true })).split(/\s+/).filter(Boolean);
const T = (n) => norm(H.text(n, { keepHidden: true }).replace(/\s+/g, ' ').trim());

function firstDiff(a, b) {
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) return 'kata ke-' + i + ': live "' + a.slice(Math.max(0, i - 3), i + 4).join(' ') + '" | pilot "' + b.slice(Math.max(0, i - 3), i + 4).join(' ') + '"';
  return '';
}
function metaMap(t) {
  const m = {};
  for (const x of H.byTag(t, 'meta')) {
    const k = x.a.name || x.a.property;
    if (k && k !== 'viewport' && k !== 'charset') m[k] = norm(H.decode(x.a.content || ''));
  }
  for (const x of H.byTag(t, 'link')) if (x.a.rel === 'canonical' || x.a.rel === 'alternate') m['link:' + x.a.rel + ':' + (x.a.hreflang || '')] = x.a.href;
  const ti = H.find(t, (x) => x.t === 'title');
  m.title = norm(H.decode(ti.c.join('')));
  const ld = H.find(t, (x) => x.t === 'script' && x.a.type === 'application/ld+json');
  m.ld = JSON.parse(norm(ld.c[0]));
  if (!m.ld['@graph']) m.ld = { '@graph': [m.ld] };
  return m;
}
function order(blk) {
  const seq = [];
  H.walk({ t: 'x', a: {}, c: blk.c }, (n) => {
    if (n.t && /^h[1-3]$/.test(n.t)) seq.push(n.t + ':' + T(n));
    if (n.t === 'img') seq.push('img:' + norm(H.decode(n.a.alt || '')) + ':' + path.basename((n.a.src || '').replace(/\?.*$/, '')).replace(/(-640|-800|-960|-1600)?\.(png|webp)$/, ''));
  });
  return seq;
}
const canon = (x) => (Array.isArray(x) ? x.map(canon) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, canon(x[k])])) : x);
const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

const deviations = new Set();
// judul kartu "Keep reading" mengikuti H1 tujuan: bandingkan terpisah, bukan sebagai selisih teks
function maskCards(t, tag, store) {
  for (const c of H.byCls(t, 'card')) {
    const h = H.byTag(c, 'h3')[0];
    if (!h) continue;
    const a = H.byTag(h, 'a')[0];
    store.push(T(h));
    h.c = ['\u00a7kartu'];
    c.__a = a;
  }
}
const rows = [];
let bad = 0;
for (const slug of slugs) {
  for (const page of ['id', 'en']) {
    const lt = H.parse(fs.readFileSync(path.join(LIVE, slug, page, 'index.html'), 'utf8'));
    const pt = H.parse(fs.readFileSync(path.join(OUT, slug, page, 'index.html'), 'utf8'));
    const r = { page: slug + '/' + page, notes: [] };
    const lc = [], pc = [];
    maskCards(lt, 'live', lc);
    maskCards(pt, 'pilot', pc);
    lc.forEach((x, i) => { if (x !== pc[i]) deviations.add('kartu: live "' + x + '" | pilot "' + pc[i] + '"'); });
    for (const L of ['id', 'en']) {
      const lb = H.find(lt, (n) => n.a['data-language'] === L);
      const pb = H.find(pt, (n) => n.a['data-language'] === L);
      const lw = words(lb), pw = words(pb);
      r['teks ' + L] = same(lw, pw) ? 'SAMA ' + lw.length : 'BEDA';
      if (!same(lw, pw)) r.notes.push('teks ' + L + ' ' + firstDiff(lw, pw));
      const lo = order(lb), po = order(pb);
      r['urutan ' + L] = same(lo, po) ? 'SAMA ' + lo.length : 'BEDA';
      if (!same(lo, po)) r.notes.push('urutan ' + L + ' ' + firstDiff(lo, po));
    }
    const lm = metaMap(lt), pm = metaMap(pt);
    const diff = [];
    for (const k of new Set([...Object.keys(lm), ...Object.keys(pm)])) {
      if (k === 'ld') continue;
      if (k === 'robots') { if (pm[k] !== 'noindex,nofollow') diff.push('robots'); continue; }
      if (/^twitter:(title|description)$/.test(k) && lm[k] !== lm['og:' + k.slice(8)]) { deviations.add('live ' + slug + '/' + page + ' ' + k + ' tidak sama dengan og, pilot mengikuti og'); continue; }
      if (lm[k] !== pm[k]) diff.push(k + ': live "' + lm[k] + '" | pilot "' + pm[k] + '"');
    }
    const nld = (ld) => canon(ld['@graph'].filter((x) => x['@type'] !== 'Person').map((x) => {
      x = JSON.parse(JSON.stringify(x));
      delete x.publisher; delete x.author; delete x.inLanguage; if (x['@type'] === 'FAQPage') delete x.url;
      if (x['@type'] === 'BreadcrumbList') x.itemListElement.forEach((i) => { if (i.position === 3) delete i.item; });
      if (x['@type'] === 'BlogPosting') delete x.mainEntityOfPage;
      delete x.hasPart;
      return x;
    }));
    const hp = (ld) => (ld['@graph'].find((x) => x.hasPart) || { hasPart: [] }).hasPart.map((p) => p.headline);
    if (!same(hp(lm.ld), hp(pm.ld))) deviations.add('CollectionPage hasPart ' + slug + '/' + page + ': live ' + hp(lm.ld).length + ' bagian, pilot ' + hp(pm.ld).length + ' (judul mengikuti H1)');
    const nohp = (ld) => canon(ld['@graph'].map((x) => { x = JSON.parse(JSON.stringify(x)); delete x.hasPart; return x; }));
    if (!same(nohp(lm.ld), nohp(pm.ld)) && same(nld(lm.ld), nld(pm.ld))) deviations.add('JSON-LD: ' + slug + '/' + page + ' beda struktur (Person/publisher/inLanguage/item crumb terakhir), isi sama');
    if (!same(nld(lm.ld), nld(pm.ld))) {
      const g = (m) => m.ld['@graph'].map((x) => x['@type']);
      diff.push('JSON-LD beda: ' + JSON.stringify(g(lm)) + ' vs ' + JSON.stringify(g(pm)));
      lm.ld['@graph'].forEach((x, i) => { if (!same(x, pm.ld['@graph'][i])) diff.push('  LD ' + x['@type'] + ': ' + firstDiff(JSON.stringify(x).split(/(?<=[,{])/), JSON.stringify(pm.ld['@graph'][i] || {}).split(/(?<=[,{])/))); });
    }
    r.seo = diff.length ? 'BEDA' : 'SAMA';
    r.notes.push(...diff);
    if (/BEDA/.test(JSON.stringify(r))) bad++;
    rows.push(r);
  }
}
console.log('| halaman | teks id | teks en | SEO | urutan id | urutan en |\n|---|---|---|---|---|---|');
for (const r of rows) console.log('| ' + [r.page, r['teks id'], r['teks en'], r.seo, r['urutan id'], r['urutan en']].join(' | ') + ' |');
for (const r of rows) for (const n of r.notes) console.log('  ' + r.page + ': ' + n.slice(0, +process.env.W || 260));
console.log('SELISIH DISENGAJA (' + deviations.size + '):'); for (const d of [...deviations].sort()) console.log('  - ' + d);
console.log(bad ? bad + ' halaman ada selisih' : 'semua halaman sama');
process.exit(bad ? 1 : 0);
