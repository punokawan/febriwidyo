'use strict';
// Sekali jalan: membaca HTML live lalu menulis src/content/* dan src/partials/*.
// Pemakaian: node tools/extract.js <repo> slug1 slug2 ... (artikel penuh) --stub slugA slugB ... (hanya meta untuk pager/kartu)
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const { SITE, unshiftHtml } = require('./lib');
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
const grab = (s, re, what) => { const m = s.match(re); if (!m) throw new Error('tidak ketemu: ' + what); return m[1]; };

function parseBlock(html, sub) {
  const b = sub ? unshiftHtml(html) : html;
  const D = {};
  D.cat = grab(b, /<span>([^<]*)<\/span><\/nav>/, 'cat');
  D.title = grab(b, /<h1>([\s\S]*?)<\/h1>/, 'h1');
  D.desc = grab(b, /<p class="lead">([\s\S]*?)<\/p>/, 'lead');
  D.readMin = +grab(b, /<span>(\d+) (?:min read|menit baca)<\/span>/, 'read');
  D.bylineExtra = grab(b, /(?:min read|menit baca)<\/span>([\s\S]*?)<\/div>\n    <\/div>/, 'byline');
  const hero = b.match(/<figure class="hero-figure">([\s\S]*?)<\/figure>/)[1];
  D.heroAlt = grab(hero, /alt="([^"]*)"/, 'hero alt');
  D.heroBase = grab(hero, /<img src="\.\/([^"]*)\.png"/, 'hero src');
  D.toc = grab(b, /<details class="toc" open><summary>[^<]*<\/summary><ol>([\s\S]*?)<\/ol><\/details>/, 'toc');
  D.body = grab(b, /<article class="prose">\n([\s\S]*?)\n      <nav class="series-pager"/, 'body');
  const cta = b.match(/<div class="cta-dark"><p class="kicker">\/\/ Checklist<\/p><h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p><a class="btn btn-lime btn-block" href="([^"]*)">([\s\S]*?)<\/a><\/div>/);
  D.cta = { title: cta[1], text: cta[2], href: cta[3], btn: cta[4] };
  D.moreRead = [...b.matchAll(/<article class="card">(\n?)<a class="card-media" href="\.\.\/([^/]+)\/"/g)].map((x) => (x[1] ? { slug: x[2], plain: true } : x[2]));
  D._cards = [...b.matchAll(/<article class="card">\n?<a class="card-media" href="\.\.\/([^/]+)\/"[\s\S]*?<span class="cat">([^<]*)<\/span>/g)].map((x) => [x[1], x[2].replace(/&amp;/g, '&')]);
  return D;
}
function parseHead(head) {
  const out = {};
  out.jsonld = JSON.parse(grab(head, /<script id="structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/, 'jsonld'));
  out.styles = [...head.matchAll(/<style[^>]*>[\s\S]*?<\/style>/g)].map((x) => x[0]);
  out.ogImage = path.basename(grab(head, /<meta property="og:image" content="([^"]*)"/, 'og:image'), '.png');
  out.ogAlt = grab(head, /<meta property="og:image:alt" content="([^"]*)"/, 'og:alt');
  const mv = (re, w) => { const m = head.match(re); if (!m) throw new Error('tidak ketemu: ' + w); return m[1]; };
  out.meta = { title: mv(/<title>([^<]*)<\/title>/, 'title'), desc: mv(/<meta name="description" content="([^"]*)"/, 'desc'), ogTitle: mv(/<meta property="og:title" content="([^"]*)"/, 'ogTitle'), ogDesc: mv(/<meta property="og:description" content="([^"]*)"/, 'ogDesc'), ogAlt: out.ogAlt, twTitle: mv(/<meta name="twitter:title" content="([^"]*)"/, 'twTitle'), twDesc: mv(/<meta name="twitter:description" content="([^"]*)"/, 'twDesc') };
  return out;
}
const styleParts = new Map(); // text -> name (dibagi bila muncul di >1 berkas)
const allStyles = [];

function edition(slug, files, sub) {
  // files: {en:text,id:text} utk page ; {root:text} utk root
  const res = { en: null, id: null };
  const first = sub ? files.en : files.root;
  const sp = split(first);
  const ph = parseHead(sp.head);
  for (const l of ['en', 'id']) res[l] = parseBlock(sp.blocks[l], sub);
  const g = ph.jsonld['@graph'];
  const post = g.find((x) => x['@type'] === 'BlogPosting'), faq = g.find((x) => x['@type'] === 'FAQPage');
  const faqL = {};
  // FAQ kedua bahasa diambil dari config skrip (selalu memuat en & id)
  const cfg = JSON.parse(grab(sp.tail, /const config=(\{.*\});\n/, 'config'));
  for (const l of ['en', 'id']) faqL[l] = cfg.faq[l].mainEntity.map((q) => ({ q: q.name, a: q.acceptedAnswer.text }));
  const headMeta = {};
  for (const f of sub ? ['en', 'id'] : ['root']) {
    const h = parseHead(split(files[f]).head), g = h.jsonld['@graph'];
    const bp = g.find((x) => x['@type'] === 'BlogPosting'), fq = g.find((x) => x['@type'] === 'FAQPage'), pn = g.find((x) => x['@type'] === 'Person');
    headMeta[f === 'root' ? 'en' : f] = { ...h.meta, ld: { style: pn ? 'graph' : 'inline', image: bp.image.replace(SITE_BLOG + slug + '/', ''), desc: bp.description, faqLang: fq.inLanguage, personUrl: pn ? !!pn.url : undefined, authorUrl: !!bp.author.url } };
  }
  const pm = sp.tail.match(/var K='([^']*)'/);
  const abs = /<a class="brand" href="https:/.test(first);
  allStyles.push(...ph.styles);
  return { _ph: ph, _sp: sp, data: { langScript: cfg.breadcrumb ? 'v2' : 'v1', dateModified: post.dateModified, absHome: abs || undefined, pmKey: pm ? pm[1] : undefined, styles: ph.styles, head: headMeta, en: res.en, id: res.id, faq: faqL } };
}

function fullArticle(slug) {
  const root = edition(slug, { root: rd(slug + '/index.html') }, false);
  const page = edition(slug, { en: rd(slug + '/en/index.html'), id: rd(slug + '/id/index.html') }, true);
  const ph = root._ph;
  const post = ph.jsonld['@graph'].find((x) => x['@type'] === 'BlogPosting');
  const art = { slug, date: post.datePublished, hero: root.data.en.heroBase, ogImage: ph.ogImage, ogAlt: ph.ogAlt,
    moreRead: root.data.en.moreRead, editions: { root: root.data, page: page.data } };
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
for (const [s, c] of count) if (c > 1) { const idm = s.match(/<style id="([^"]+)"/); const name = 'style-' + (idm ? idm[1] : 'u' + crypto.createHash('md5').update(s).digest('hex').slice(0, 6)) + '.html'; styleParts.set(s, name); wr('partials/' + name, s); n++; }
const ref = (s) => (styleParts.has(s) ? '@' + styleParts.get(s) : s);
for (const { art } of results) {
  for (const ed of Object.values(art.editions)) ed.styles = ed.styles.map(ref);
  for (const ed of Object.values(art.editions)) for (const l of ['en', 'id']) {
    const D = ed[l];
    const file = art.slug + '/' + (ed === art.editions.root ? 'root' : 'page') + '.' + l + '.body.html';
    wr('content/' + file, D.body); D.body = file; delete D.heroBase; delete D.moreRead;
  }
  wr('content/' + art.slug + '.json', JSON.stringify(art, null, 2) + '\n');
}
const cardCat = {};
for (const { art } of results) for (const l of ['en', 'id']) for (const [slug, cat] of art.editions.root[l]._cards) { (cardCat[slug] = cardCat[slug] || {})[l] = cat; }
for (const { art } of results) for (const ed of Object.values(art.editions)) for (const l of ['en', 'id']) delete ed[l]._cards;
for (const s of stubSlugs) { const st = stub(s); if (cardCat[s]) st.cardCat = cardCat[s]; wr('content/' + s + '.json', JSON.stringify(st, null, 2) + '\n'); }

// ---- skrip bersama dari artikel pertama ----
const { scripts } = results[0];
const pieces = (t) => [...t.matchAll(/<script[^>]*>[\s\S]*?<\/script>\n/g)].map((x) => x[0]);
const pp = pieces(scripts.page), pr = pieces(scripts.root);
const lang = pp[0];
const seenV = {};
for (const { art, scripts: sc } of results) { const v = art.editions.root.langScript; if (seenV[v]) continue; seenV[v] = 1; const lr = [...sc.root.matchAll(/<script[^>]*>[\s\S]*?<\/script>\n/g)][0][0]; const a0 = lr.indexOf('function fromLocation()'), a1 = lr.lastIndexOf('})();</script>'); wr('partials/script-lang-' + v + '.js', lr.slice(0, a0).replace(/const config=.*;\n/, 'const config={{CONFIG}};\n') + '{{FROMLOC}}' + lr.slice(a1)); }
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
