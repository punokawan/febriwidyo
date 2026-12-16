'use strict';
// Pembanding: halaman hasil build lawan halaman live. Pakai: node tools/compare.js <blog live> <out> [--live] [halaman...]
// Bawaan: robots di pratinjau harus noindex,nofollow. Dengan --live: tag robots dibandingkan apa adanya dengan live.
// Halaman = jalur relatif ke blog (slug, seri, start-here, glosarium, atau "." untuk indeks blog id/ dan en/).
// Memeriksa teks terlihat per blok bahasa, tag SEO (termasuk JSON-LD), urutan heading dan gambar. Pemisah panjang di live dianggap '-' (selisih disengaja).
const fs = require('fs');
const path = require('path');
const H = require('./htmltree.js');

const LIVE = process.argv[2];
const OUT = process.argv[3];
const MODE_LIVE = process.argv.includes('--live');
const pages = process.argv.slice(4).filter((a) => a !== '--live');
const norm = (s) => s.replace(new RegExp('[' + String.fromCharCode(8211, 8212) + ']', 'g'), '-');
const words = (n) => norm(H.text({ t: 'div', a: {}, c: n.c }, { keepHidden: true })).split(/\s+/).filter(Boolean);
const T = (n) => norm(H.text(n, { keepHidden: true }).replace(/\s+/g, ' ').trim());
const deviations = new Set();

// Salah ketik di live yang dibetulkan di data baru (teks live diganti sebelum dibandingkan, dan dicatat).
const LIVE_TYPOS = [
  [/with a 11 December 2026/g, 'with an 11 December 2026', 'ai-recap-2026: blok en pada halaman id live menulis "a 11 December" (halaman en live dan data baru: "an 11")'],
];
function fixLive(ws, page) {
  let s = ws.join(' ');
  for (const [re, to, why] of LIVE_TYPOS) if (re.test(s)) { s = s.replace(re, to); deviations.add(why); }
  return s.split(' ');
}

function firstDiff(a, b) {
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) return 'kata ke-' + i + ': live "' + a.slice(Math.max(0, i - 3), i + 4).join(' ') + '" | baru "' + b.slice(Math.max(0, i - 3), i + 4).join(' ') + '"';
  return '';
}
function metaMap(t) {
  const m = {};
  for (const x of H.byTag(t, 'meta')) {
    const k = x.a.name || x.a.property;
    if (k && k !== 'viewport' && k !== 'charset') m[k] = norm(H.decode(x.a.content || ''));
  }
  for (const x of H.byTag(t, 'link')) if (x.a.rel === 'canonical' || x.a.rel === 'alternate' && x.a.hreflang) m['link:' + x.a.rel + ':' + (x.a.hreflang || '')] = x.a.href;
  const ti = H.find(t, (x) => x.t === 'title');
  m.title = norm(H.decode(ti.c.join('')));
  const ld = H.find(t, (x) => x.t === 'script' && x.a.type === 'application/ld+json');
  m.ld = ld ? JSON.parse(norm(ld.c[0])) : null;
  if (m.ld && !m.ld['@graph']) m.ld = { '@graph': [m.ld] };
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

// JSON-LD: bandingkan hanya kunci yang ada di live; kunci tambahan di data baru, struktur penulis dan bahasa, serta judul daftar dicatat sebagai selisih disengaja
const IGNORE = new Set(['publisher', 'author', 'inLanguage', 'mainEntityOfPage']);
function ldDiff(live, mine, where, notes, bad, p) {
  if (Array.isArray(live) && Array.isArray(mine)) {
    if (live.length !== mine.length) { (/hasPart|itemListElement/.test(p) ? notes : bad).push(where + ' ' + p + ': ' + live.length + ' butir di live, ' + mine.length + ' di data baru'); }
    live.forEach((x, i) => { if (i < mine.length) ldDiff(x, mine[i], where, notes, bad, p + '[' + i + ']'); });
    return;
  }
  if (live && mine && typeof live === 'object' && typeof mine === 'object') {
    for (const k of Object.keys(live)) {
      if (IGNORE.has(k)) continue;
      if (!(k in mine)) { (k === 'url' ? notes : bad).push(where + ' ' + p + (k === 'url' ? ': data baru tidak memuat url (halaman pilot A/B)' : '.' + k + ' hilang')); continue; }
      ldDiff(live[k], mine[k], where, notes, bad, p + '.' + k);
    }
    for (const k of Object.keys(mine)) if (!IGNORE.has(k) && !(k in live) && !/^@/.test(k)) notes.push(where + ' ' + p + ': data baru menambah ' + k);
    return;
  }
  if (live !== mine) { (/(name|headline)$/.test(p) && /hasPart|itemListElement/.test(p) ? notes : bad).push(where + ' ' + p + ': live "' + String(live).slice(0, 60) + '" | baru "' + String(mine).slice(0, 60) + '"'); }
}
function ldCompare(lm, pm, where, bad) {
  if (!lm.ld && !pm.ld) return;
  const notes = [];
  const strip = (g) => g.filter((x) => x['@type'] !== 'Person');
  const lg = strip(lm.ld['@graph']), pg = strip(pm.ld['@graph']);
  if (lg.length !== pg.length) { bad.push('JSON-LD: ' + lg.length + ' simpul di live, ' + pg.length + ' di data baru'); return; }
  lg.forEach((x, i) => {
    const y = pg[i];
    if (x['@type'] !== y['@type']) { bad.push('JSON-LD simpul ' + i + ': ' + x['@type'] + ' vs ' + y['@type']); return; }
    if (x['@type'] === 'BreadcrumbList') {
      const ln = x.itemListElement.map((c) => c.name), pn = y.itemListElement.map((c) => c.name);
      if (!same(ln, pn)) { notes.push('BreadcrumbList ' + where + ': live ' + ln.join(' > ') + ' | data baru ' + pn.join(' > ')); return; }
      x.itemListElement.forEach((c) => { delete c.item; }); y.itemListElement.forEach((c) => { delete c.item; });
    }
    ldDiff(x, y, where, notes, bad, x['@type']);
  });
  notes.forEach((n) => deviations.add(n.replace(where, '').replace(/\s+/g, ' ').trim() ? 'JSON-LD ' + n.replace(/^[^ ]+ /, '') : n));
}

function maskCards(t, store) {
  for (const c of H.byCls(t, 'card')) {
    const h = H.byTag(c, 'h3')[0];
    if (!h) continue;
    store.push(T(h));
    h.c = ['§kartu'];
  }
}
const rows = [];
let bad = 0;
for (const slug of pages) {
  for (const page of ['id', 'en']) {
    const lf = path.join(LIVE, slug, page, 'index.html');
    const pf = path.join(OUT, slug, page, 'index.html');
    const lt = H.parse(fs.readFileSync(lf, 'utf8'));
    const pt = H.parse(fs.readFileSync(pf, 'utf8'));
    const r = { page: (slug === '.' ? '' : slug + '/') + page, notes: [] };
    const lc = [], pc = [];
    maskCards(lt, lc); maskCards(pt, pc);
    lc.forEach((x, i) => { if (x !== pc[i]) deviations.add('judul kartu: live "' + x + '" | baru "' + pc[i] + '"'); });
    for (const L of ['id', 'en']) {
      const lb = H.find(lt, (n) => n.a['data-language'] === L);
      const pb = H.find(pt, (n) => n.a['data-language'] === L);
      if (!lb || !pb) { r['teks ' + L] = r['urutan ' + L] = lb ? 'BEDA' : pb && !lb ? 'tanpa blok live' : '-'; if (lb && !pb) r.notes.push('blok ' + L + ' hilang di data baru'); continue; }
      const lw = fixLive(words(lb), r.page), pw = words(pb);
      r['teks ' + L] = same(lw, pw) ? 'SAMA ' + lw.length : 'BEDA';
      if (!same(lw, pw)) r.notes.push('teks ' + L + ' ' + firstDiff(lw, pw));
      const lo = order(lb), po = order(pb);
      r['urutan ' + L] = same(lo, po) ? 'SAMA ' + lo.length : 'BEDA';
      if (!same(lo, po)) r.notes.push('urutan ' + L + ' ' + firstDiff(lo, po));
    }
    // teks di luar blok bahasa (daftar rujukan glosarium): bandingkan per bahasa lewat span data-language
    const lr = H.find(lt, (n) => /gl-refs/.test(n.a.class || '')), pr = H.find(pt, (n) => /gl-refs/.test(n.a.class || ''));
    if (lr && pr) {
      const lw = words(lr), pw = words(pr);
      r['rujukan'] = same(lw, pw) ? 'SAMA ' + lw.length : 'BEDA';
      if (!same(lw, pw)) r.notes.push('rujukan ' + firstDiff(lw, pw));
    }
    const lm = metaMap(lt), pm = metaMap(pt);
    const diff = [];
    for (const k of new Set([...Object.keys(lm), ...Object.keys(pm)])) {
      if (k === 'ld') continue;
      if (k === 'robots' && !MODE_LIVE) { if (pm[k] !== 'noindex,nofollow') diff.push('robots'); continue; }
      if (k === 'link:alternate:' && true) continue;
      if (/^twitter:(title|description)$/.test(k) && lm[k] !== lm['og:' + k.slice(8)]) { deviations.add('live ' + r.page + ' ' + k + ' tidak sama dengan og, data baru mengikuti og'); continue; }
      if (lm[k] !== pm[k]) diff.push(k + ': live "' + lm[k] + '" | baru "' + pm[k] + '"');
    }
    ldCompare(lm, pm, r.page, diff);
    r.seo = diff.length ? 'BEDA' : 'SAMA';
    r.notes.push(...diff);
    if (/BEDA/.test(JSON.stringify(r))) bad++;
    rows.push(r);
  }
}
console.log('| halaman | teks id | teks en | SEO | urutan id | urutan en | rujukan |\n|---|---|---|---|---|---|---|');
for (const r of rows) console.log('| ' + [r.page, r['teks id'], r['teks en'], r.seo, r['urutan id'], r['urutan en'], r.rujukan || '-'].join(' | ') + ' |');
for (const r of rows) for (const n of r.notes) console.log('  ' + r.page + ': ' + n.slice(0, +process.env.W || 260));
console.log('SELISIH DISENGAJA (' + deviations.size + '):'); for (const d of [...deviations].sort()) console.log('  - ' + d);
console.log(bad ? bad + ' halaman ada selisih' : 'semua halaman sama');
process.exit(bad ? 1 : 0);
