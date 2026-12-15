'use strict';
// Sekali jalan: membaca HTML live lalu menulis src/content/* dan src/partials/*.
// Pemakaian: node tools/extract.js <repo> slug1 slug2 ... (artikel penuh) --stub slugA slugB ... (hanya meta untuk pager/kartu)
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const { SITE, unshiftHtml, fmt } = require('./lib');
const I18N = require('../src/i18n.json');
const [repo, ...rest] = process.argv.slice(2);
const stubAt = rest.indexOf('--stub');
const fullSlugs = stubAt < 0 ? rest : rest.slice(0, stubAt);
const stubSlugs = stubAt < 0 ? [] : rest.slice(stubAt + 1);
const SRC = path.join(__dirname, '..', 'src');
const rd = (p) => fs.readFileSync(path.join(repo, 'blog', p), 'utf8');
const wr = (p, s) => { fs.mkdirSync(path.dirname(path.join(SRC, p)), { recursive: true }); fs.writeFileSync(path.join(SRC, p), s); };
const dec = (s) => s;

function split(text) {
  const hi = text.indexOf('</head><body>\n');
  const head = text.slice(0, hi);
  const re = /<div lang="(\w+)" data-language="\w+"( hidden)?>\n/g; const starts = []; let m;
  while ((m = re.exec(text))) starts.push({ l: m[1], at: m.index, hidden: !!m[2] });
  const blocks = {};
  const endMark = '</footer>\n</div>\n';
  let last = 0;
  for (const s of starts) { const e = text.indexOf(endMark, s.at) + endMark.length; blocks[s.l] = text.slice(s.at, e); last = e; }
  const tail = text.slice(last);
  return { head, blocks, tail, order: starts.map((s) => s.l) };
}
const SITE_BLOG = 'https://punokawan.github.io/febriwidyo/blog/';
const grab = (s, re, what) => { const m = s.match(re); if (!m) throw new Error('tidak ketemu: ' + what + ' @ ' + (global.__cur||'')); return m[1]; };

const SERIES = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'series.json'), 'utf8'));
function parseBlock(html, sub, slug, l) {
  const b = sub ? unshiftHtml(html) : html;
  const D = {};
  D.cat = grab(b, /<span>([^<]*)<\/span><\/nav>/, 'cat');
  D.title = grab(b, /<h1>([\s\S]*?)<\/h1>/, 'h1');
  D.desc = grab(b, /<p class="lead">([\s\S]*?)<\/p>/, 'lead');
  D.readMin = +grab(b, /<span>(\d+) (?:min read|menit baca)<\/span>/, 'read');
  D.bylineExtra = grab(b, /(?:min read|menit baca)<\/span>([\s\S]*?)<\/div>\n    <\/div>/, 'byline');
  const hero = b.match(/<figure class="hero-figure">([\s\S]*?)<\/figure>/)[1];
  { const hd = hero.match(/width="(\d+)" height="(\d+)"/); if (hd && hd[1] + 'x' + hd[2] !== '1672x941') D._hd = hd[1] + 'x' + hd[2]; }
  D.heroAlt = grab(hero, /alt="([^"]*)"/, 'hero alt');
  const hm = hero.match(/<img src="\.{1,2}\/([^"]*)\.(png|webp)"/); if (!hm) throw new Error('tidak ketemu: hero src');
  D.heroBase = hm[1]; D.heroExt = hm[2];
  { const na = b.match(/<nav class="shell nav" aria-label="([^"]*)"/); if (na && na[1] !== 'Primary navigation') D.navAria = na[1]; }
  { const w = [...b.matchAll(/<article class="card">\n?<a class="card-media" href="\.\.\/(?:\.\.\/)?([^"\/]+)\/(?:en\/|id\/)?"[^>]*><picture><source type="image\/webp\" srcset="[^"]* 800w, [^"]*1600\.webp 1600w"/g)].map((x) => x[1]); if (w.length) D.card1600 = w; }
  D.toc = grab(b, /<details class="toc" open><summary>[^<]*<\/summary><ol>([\s\S]*?)<\/ol><\/details>/, 'toc');
  D.noPager = !/<nav class="series-pager"/.test(b) || undefined;
  D.body = grab(b, D.noPager ? /<article class="prose">\n([\s\S]*?)\n  <\/article>/ : /<article class="prose">\n([\s\S]*?)\n      <nav class="series-pager"/, 'body');
  const cta = b.match(/<div class="cta-dark"><p class="kicker">\/\/ ([^<]*)<\/p><h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p><a class="btn btn-lime btn-block" href="([^"]*)">([\s\S]*?)<\/a><\/div>/);
  D.cta = { title: cta[2], text: cta[3], href: cta[4], btn: cta[5] }; if (cta[1] !== 'Checklist') D.cta.kick = cta[1];
  D.moreRead = [...b.matchAll(/<article class="card">(\n?)<a class="card-media" href="\.\.\/([^/]+)\/(?:en\/|id\/)?"/g)].map((x) => (x[1] ? { slug: x[2], plain: true } : x[2]));
  { const gl = b.match(/card-glos"><a class="card-media glos-media" href="[^"]*\/glosarium\/(en|id)\/"/); D.glosL = gl ? gl[1] : undefined; }
  { const g = b.match(/<article class="card card-glos"><a class="card-media glos-media" href="\.\.\/([^/]+)\/glosarium\//); D.glos = g ? g[1] : undefined; }
  D.cardCats = Object.fromEntries([...b.matchAll(/<article class="card">\n?<a class="card-media" href="\.\.\/([^/]+)\/(?:en\/|id\/)?"[\s\S]*?<span class="cat">([^<]*)<\/span>/g)].map((x) => [x[1], x[2].replace(/&amp;/g, '&')]));
  // pager: teks yang menyimpang dari bawaan template disimpan sebagai pengganti
  const ser = SERIES.find((x) => x.articles.includes(slug));
  const aria = D.noPager ? '' : grab(b, /<nav class="series-pager" aria-label="([^"]*)"/, 'pager aria'), meta = D.noPager ? '' : grab(b, /<p class="sp-meta">([\s\S]*?)<a href=/, 'sp-meta');
  const pos = ser.articles.indexOf(slug) + 1, tot = ser.total || ser.articles.length;
  const kick = grab(b, /<\/nav>\n\s*<p class="kicker">([^<]*)<\/p>/, "kicker"), kickExp = (l === 'en' ? 'Series ' : 'Serial ') + ser.letter + ' · ' + ser.title[l] + ' · ' + ser.codes[pos - 1];
  if (kick !== kickExp) D.kicker = kick;
  { const sk = b.match(/<div class="side-card"><p class="kicker">\/\/ (Seri[^<]*)<\/p>/), sa = b.match(/<div class="side-card"><p class="kicker">\/\/ Seri[^<]*<\/p><h3>[^<]*<\/h3><p>[\s\S]*?<\/p><a class="more" href="([^"]*)">([^<]*)<\/a>/);
    { const st = b.match(/<div class="side-card"><p class="kicker">\/\/ Seri[^<]*<\/p><h3>([^<]*)<\/h3>/); if (st && st[1] !== ser.title[l]) D.sideTitle = st[1]; }
    if (sk && '// ' + sk[1] !== I18N[l].sideSeries) D.sideKick = sk[1];
    if (sa && sa[2] !== I18N[l].seriesAll) D.seriesAllText = sa[2];
    if (sub && sa) { const m = sa[1].match(/\/(en|id)\/$/); D._sl = m && m[1]; } }
  const sl = grab(b, /<div class="side-card"><p class="kicker">\/\/ Seri[^<]*<\/p><h3>[^<]*<\/h3><p>([\s\S]*?)<\/p><a class="more"/, 'side');
  if (sl !== fmt(I18N[l].sideSeriesLine, { s: ser.letter, n: pos, t: tot })) D.sideLine = sl;
  if (!D.noPager && aria !== fmt(I18N[l].pagerAria, { s: ser.letter })) D.pagerAria = aria;
  if (!D.noPager && meta !== fmt(I18N[l].spMeta, { s: ser.letter, n: ser.articles.indexOf(slug) + 1, t: ser.total || ser.articles.length })) D.spMeta = meta;
  if (!D.noPager && !/class="sp-prev"/.test(b) && !/sp-empty/.test(b)) D.noEmpty = true;
  if (!/rel="next"/.test(b)) { const t = b.match(/<span class="sp-card sp-next sp-soon"><span class="sp-dir">([^<]*)<\/span><span class="sp-title">([^<]*)<\/span><\/span>/), e = b.match(/<a class="sp-next" href="[^"]*"><span class="sp-dir">([^<]*)<\/span><span class="sp-title">([^<]*)<\/span><\/a>/); D.tail = t ? { soon: true, dir: t[1], title: t[2] } : e ? { dir: e[1], title: e[2] } : undefined; }
  { const ct = {}; for (const m of b.matchAll(/<article class="card">\n?<a class="card-media" href="\.\.\/([^/]+)\/(?:en\/|id\/)?"[\s\S]*?<h3>\n?<a href="[^"]*">([^<]*)<\/a>/g)) ct[m[1]] = m[2]; D._ct = ct; }
  { const pt = {}; for (const k of ['prev', 'next']) { const m = b.match(new RegExp('<a class="sp-' + k + '" href="[^"]*"[^>]*><span class="sp-dir">[^<]*</span><span class="sp-title">([^<]*)</span>')); if (m) pt[k] = m[1]; } D._pt = pt;
    if (!sub) { const rc = b.match(/<article class="card">\n?<a class="card-media" href="\.\.\/[^"\/]+\/(en|id)\/"/); D._rcs = rc ? rc[1] : undefined; }
    D._rs = !sub && (/<p class="sp-meta">[\s\S]*?<a href="[^"]*\/(?:en|id)\/"/.test(b) || /<a class="more" href="\.\.\/series-[^"]*\/(?:en|id)\/">/.test(b)) || undefined;
    const sb = b.match(/<div class="side-card"><p class="kicker">\/\/ Seri[\s\S]*?<\/a>(<br>|\n)<a class="more" href=/); D._sep = sb ? sb[1] : undefined; }
  if (sub) { const pv = b.match(/class="sp-(?:prev|next)" href="[^"]*\/(en|id)\/"/), cs = /<article class="card">\n?<a class="card-media" href="\.\.\/[^"\/]+\/(en|id)\/"/.test(b); D._pv = pv && pv[1]; { const ml = b.match(/<p class="sp-meta">[\s\S]*?<a href="[^"]*\/(en|id)\/"/); D._ml = ml && ml[1]; } D._cs = cs || undefined; }
  return D;
}
function parseHead(head) {
  const out = {};
  out.jsonld = JSON.parse(grab(head, /<script id="structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/, 'jsonld'));
  out.styles = [...head.matchAll(/<style[^>]*>[\s\S]*?<\/style>/g)].map((x) => x[0]);
  { const ob = path.basename(grab(head, /<meta property="og:image" content="([^"]*)"/, 'og:image')); out.ogExt = path.extname(ob).slice(1); out.ogImage = ob.slice(0, -out.ogExt.length - 1); }
  out.ogAlt = grab(head, /<meta property="og:image:alt" content="([^"]*)"/, 'og:alt');
  const mv = (re, w) => { const m = head.match(re); if (!m) throw new Error('tidak ketemu: ' + w); return m[1]; };
  out.meta = { title: mv(/<title>([^<]*)<\/title>/, 'title'), desc: mv(/<meta name="description" content="([^"]*)"/, 'desc'), ogTitle: mv(/<meta property="og:title" content="([^"]*)"/, 'ogTitle'), ogDesc: mv(/<meta property="og:description" content="([^"]*)"/, 'ogDesc'), ogAlt: out.ogAlt, twTitle: mv(/<meta name="twitter:title" content="([^"]*)"/, 'twTitle'), twDesc: mv(/<meta name="twitter:description" content="([^"]*)"/, 'twDesc') };
  return out;
}
const RAW_LD = new Set(['ai-recap-2026']); // JSON-LD yang menyimpang jauh: disimpan apa adanya
const styleParts = new Map(); // text -> name (dibagi bila muncul di >1 berkas)
const usedNames = new Map();
const allStyles = [];

function edition(slug, files, sub) { global.__cur = slug + (sub ? ' page' : ' root');
  // files: {en:text,id:text} utk page ; {root:text} utk root
  const res = { en: null, id: null };
  const first = sub ? files.en : files.root;
  const sp = split(first);
  const ph = parseHead(sp.head);
  for (const l of ['en', 'id']) res[l] = parseBlock(sp.blocks[l], sub, slug, l);
  const g = ph.jsonld['@graph'];
  const post = g.find((x) => x['@type'] === 'BlogPosting'), faq = g.find((x) => x['@type'] === 'FAQPage');
  const faqL = {};
  // FAQ kedua bahasa diambil dari config skrip (selalu memuat en & id)
  const cfg = JSON.parse(grab(sp.tail, /const config=(\{[^\n]*\});?\n/, 'config'));
  for (const l of ['en', 'id']) faqL[l] = cfg.faq[l].mainEntity.map((q) => ({ q: q.name, a: q.acceptedAnswer.text }));
  const headMeta = {};
  for (const f of sub ? ['en', 'id'] : ['root']) {
    const h = parseHead(split(files[f]).head), g = h.jsonld['@graph'];
    const bp = g.find((x) => x['@type'] === 'BlogPosting'), fq = g.find((x) => x['@type'] === 'FAQPage'), pn = g.find((x) => x['@type'] === 'Person');
    headMeta[f === 'root' ? 'en' : f] = { ...h.meta, ld: { raw: RAW_LD.has(slug) ? h.jsonld : undefined, style: pn ? 'graph' : 'inline', image: bp.image ? bp.image.replace(SITE_BLOG + slug + '/', '') : undefined, bp: Object.keys(bp).slice(1), crumb: g.some((x) => x['@type'] == 'BreadcrumbList') ? ((it) => (it ? (it === SITE_BLOG + slug + '/' ? 'item' : 'itemPage') : 'noitem'))(g.find((x) => x['@type'] == 'BreadcrumbList').itemListElement[2].item) : false, cfgFaq: Object.keys(JSON.parse(grab(split(files[f]).tail, /const config=(\{[^\n]*\});?\n/, 'config')).faq.en), desc: bp.description, faqLang: fq.inLanguage, personUrl: pn ? !!pn.url : undefined, authorUrl: !!bp.author.url } };
  }
  const pm = sp.tail.match(/var K='([^']*)'/);
  const abs = /<a class="brand" href="https:/.test(first);
  allStyles.push(...ph.styles);
  return { _ph: ph, _sp: sp, data: { rootCardSfx: res.en._rcs || res.id._rcs, defLang: /<div lang="en" data-language="en" hidden>/.test(first) ? 'id' : undefined, toggleBlk: sub && /<a href="\.\/" data-l="id"/.test(sp.blocks.id) || undefined, noChecklist: !/fw-checklist-js/.test(sp.tail) || undefined, sideEd: (res.id._sl && res.id._sl === 'en') || undefined, metaBlk: (res.id._pv && res.id._pv !== 'id' && res.id._ml === 'id') || undefined, rootSerSfx: res.en._rs || res.id._rs, sideSep: res.en._sep === '\n' ? '\n' : undefined, cfgNoSemi: /const config=\{[^\n]*\}\n/.test(sp.tail) || undefined, noSec: sub && !/fw-sec-js/.test(sp.tail) || undefined, bodyGap: /\n\n<\/body><\/html>\n?$/.test(sp.tail) || undefined, glosEd: sub && (res.id.glosL && res.id.glosL !== 'id') || undefined, langScript: sub && !/setAttribute\('aria-current'/.test(sp.tail) ? 'v3' : cfg.breadcrumb ? 'v2' : 'v1', pagerEdLang: (res.id._pv && res.id._pv !== 'id') || undefined, cardSfx: res.en._cs, fromLocGap: /function fromLocation\(\)\{[^}]*\}\n\nfromLocation/.test(sp.tail) || undefined, dateModified: post.dateModified, absHome: abs || undefined, pmKey: pm ? pm[1] : undefined, styles: ph.styles, head: headMeta, en: res.en, id: res.id, faq: faqL } };
}

function fullArticle(slug) {
  const root = edition(slug, { root: rd(slug + '/index.html') }, false);
  const page = edition(slug, { en: rd(slug + '/en/index.html'), id: rd(slug + '/id/index.html') }, true);
  const ph = root._ph;
  { const idp = split(rd(slug + '/id/index.html')); { const c = JSON.parse(grab(idp.tail, /const config=(\{[^\n]*\});?\n/, 'config id')), F = {}; for (const l of ['en', 'id']) F[l] = c.faq[l].mainEntity.map((q) => ({ q: q.name, a: q.acceptedAnswer.text })); if (JSON.stringify(F) !== JSON.stringify(page.data.faq)) page.data.cfgFaqId = F; } for (const l of ['en', 'id']) { const b = parseBlock(idp.blocks[l], true, slug, l).body; if (b !== page.data[l].body) (page.data.idBody = page.data.idBody || {})[l] = b; } }
  const post = ph.jsonld['@graph'].find((x) => x['@type'] === 'BlogPosting');
  const art = { slug, date: post.datePublished, hero: root.data.en.heroBase, ...(root.data.en.heroExt === 'webp' ? { heroFmt: 'webp' } : {}), ogImage: ph.ogImage, ...(ph.ogExt !== 'png' ? { ogExt: ph.ogExt } : {}), ogAlt: ph.ogAlt,
    moreRead: root.data.en.moreRead, ...(root.data.en._hd ? { heroDims: root.data.en._hd } : {}), editions: { root: root.data, page: page.data } };
  return { art, scripts: { root: root._sp.tail, page: page._sp.tail } };
}
function stub(slug) {
  const en = rd(slug + '/en/index.html'), id = rd(slug + '/id/index.html');
  const sp = split(en); const ph = parseHead(sp.head);
  const mk = (t) => { const s = split(t); const b = unshiftHtml(s.blocks[t === en ? 'en' : 'id']); return { title: grab(b, /<h1>([\s\S]*?)<\/h1>/, 'h1'), cat: grab(b, /<span>([^<]*)<\/span><\/nav>/, 'cat') }; };
  const e = mk(en); const i = mk(id);
  return { slug, ogImage: ph.ogImage, editions: { page: { en: e, id: i } } };
}

// ---- jalankan ----
const results = fullSlugs.map(fullArticle);
// gaya yang muncul >1 kali -> partial bersama
const count = new Map(); for (const s of allStyles) count.set(s, (count.get(s) || 0) + 1);
let n = 0;
for (const [s, c] of count) if (c > 1) { const idm = s.match(/<style id="([^"]+)"/); const h6 = crypto.createHash('md5').update(s).digest('hex').slice(0, 6); let name = 'style-' + (idm ? idm[1] : 'u' + h6) + '.html'; if (usedNames.has(name) && usedNames.get(name) !== s) name = name.replace('.html', '-' + h6 + '.html'); usedNames.set(name, s); styleParts.set(s, name); wr('partials/' + name, s); n++; }
const ref = (s) => (styleParts.has(s) ? '@' + styleParts.get(s) : s);
{ const titleOf = (s, l) => (results.find((r) => r.art.slug === s) || {}).art?.editions.page[l].title;
  for (const { art } of results) { const ser = SERIES.find((x) => x.articles.includes(art.slug)), i = ser.articles.indexOf(art.slug);
    for (const ed of Object.values(art.editions)) for (const l of ['en', 'id']) { const D = ed[l], pt = D._pt || {}, o = {};
      for (const [k, s] of [['prev', ser.articles[i - 1]], ['next', ser.articles[i + 1]]]) if (pt[k] !== undefined && s && pt[k] !== titleOf(s, l)) o[k] = pt[k];
      if (Object.keys(o).length) D.pagerTitles = o;
      { const cto = {}; for (const [s, t] of Object.entries(D._ct || {})) if (titleOf(s, l) !== undefined && t !== titleOf(s, l)) cto[s] = t; if (Object.keys(cto).length) D.cardTitles = cto; delete D._ct; }
      delete D._pt; delete D._rs; delete D._sep; } } }
for (const { art } of results) for (const ed of Object.values(art.editions)) for (const l of ['en', 'id']) { delete ed[l].glosL; delete ed[l]._hd; delete ed[l]._pv; delete ed[l]._rcs; delete ed[l]._sl; delete ed[l]._ct; delete ed[l]._ml; delete ed[l]._cs; }
for (const { art } of results) {
  for (const ed of Object.values(art.editions)) ed.styles = ed.styles.map(ref);
  for (const ed of Object.values(art.editions)) for (const l of ['en', 'id']) {
    const D = ed[l];
    const file = art.slug + '/' + (ed === art.editions.root ? 'root' : 'page') + '.' + l + '.body.html';
    wr('content/' + file, D.body); D.body = file; delete D.heroBase; delete D.heroExt; delete D.moreRead;
  }
  { const pg = art.editions.page; if (pg.idBody) for (const l of Object.keys(pg.idBody)) { const f = art.slug + '/page.id-ed.' + l + '.body.html'; wr('content/' + f, pg.idBody[l]); pg.idBody[l] = f; } }
  wr('content/' + art.slug + '.json', JSON.stringify(art, null, 2) + '\n');
}
for (const s of stubSlugs) { const st = stub(s); wr('content/' + s + '.json', JSON.stringify(st, null, 2) + '\n'); }

// ---- skrip bersama dari artikel pertama ----
const { scripts } = results[0];
const pieces = (t) => [...t.matchAll(/<script[^>]*>[\s\S]*?<\/script>\n/g)].map((x) => x[0]);
const pp = pieces(scripts.page), pr = pieces(scripts.root);
const lang = pp[0];
const seenV = {};
for (const { art, scripts: sc } of results) { const v = art.editions.root.langScript; if (seenV[v]) continue; seenV[v] = 1; const lr = [...sc.root.matchAll(/<script[^>]*>[\s\S]*?<\/script>\n/g)][0][0]; const a0 = lr.indexOf('function fromLocation()'), a1 = lr.lastIndexOf('})();</script>'); wr('partials/script-lang-' + v + '.js', lr.slice(0, a0).replace(/const config=.*\n/, 'const config={{CONFIG}};\n') + '{{FROMLOC}}' + lr.slice(a1)); }
const i0 = lang.indexOf('function fromLocation()'), i1 = lang.lastIndexOf('})();</script>');
wr('partials/fromloc-fixed.js', lang.slice(i0, i1).replace("setLang('en')", "setLang('{{L}}')"));
const langR = pr[0]; const r0 = langR.indexOf('function fromLocation()'), r1 = langR.lastIndexOf('})();</script>');
wr('partials/fromloc-root.js', langR.slice(r0, r1));
wr('partials/script-share.js', pr[1]);
wr('partials/script-checklist.js', pr[2]);
const pmP = pr.find((x) => x.includes('id="pm-toggle-js"'));
if (pmP) wr('partials/script-pm.js', pmP.replace(/var K='[^']*'/, "var K='{{K}}'"));
wr('partials/script-sec.js', pp.find((x) => x.includes('id="fw-sec-js"')));
// blok share (HTML statis dengan string bahasa)
const shareBlk = fs.readFileSync(path.join(repo, 'blog', fullSlugs[0], 'en/index.html'), 'utf8').match(/<div class="share">[\s\S]*?<p class="share-status" aria-live="polite"><\/p><\/div>/)[0];
wr('partials/share.html', shareBlk.replace('data-done="Link copied."', 'data-done="{done}"').replace('aria-label="Copy link"', 'aria-label="{copy}"'));
console.log('partials gaya dibagi:', n);
