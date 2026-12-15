'use strict';
// Sekali jalan per artikel: membaca halaman preview/blog/<slug>/ dan menulis src/preview/<slug>.json + isi per bahasa.
// Dasar data diambil dari artikel live dengan slug sama (src/content/<slug>.json); hanya yang beda dari berkas preview ditimpa.
// Pemakaian: node tools/extract-preview.js <repo> slug...
const fs = require('fs'), path = require('path');
const { unshiftHtml } = require('./lib');
const SRC = path.join(__dirname, '..', 'src');
const [repo, ...slugs] = process.argv.slice(2);
const rd = (p) => fs.readFileSync(path.join(repo, 'preview', 'blog', p), 'utf8');
const wr = (p, s) => { fs.mkdirSync(path.dirname(path.join(SRC, p)), { recursive: true }); fs.writeFileSync(path.join(SRC, p), s); };
const grab = (s, re, w) => { const m = s.match(re); if (!m) throw new Error('tidak ketemu: ' + w); return m[1]; };
const blocks = (t) => { const o = {}; const re = /<div lang="(\w+)" data-language="\w+"( hidden)?>\n/g; let m; const st = []; while ((m = re.exec(t))) st.push({ l: m[1], at: m.index }); const end = '</footer>\n</div>\n'; for (const s of st) o[s.l] = t.slice(s.at, t.indexOf(end, s.at) + end.length); return o; };

function readBlock(html, sub, live) {
  const b = sub ? unshiftHtml(html) : html;
  const D = {};
  D.cat = grab(b, /<span>([^<]*)<\/span><\/nav>/, 'cat');
  D.title = grab(b, /<h1>([\s\S]*?)<\/h1>/, 'h1');
  D.desc = grab(b, /<p class="lead">([\s\S]*?)<\/p>/, 'lead');
  D.kicker = (b.match(/<p class="kicker">([\s\S]*?)<\/p>\n?\s*<h1>/) || [])[1];
  const tm = b.match(/<div class="byline">[\s\S]*?<time datetime="[^"]*">([^<]*)<\/time>/);
  if (tm) D.dateText = tm[1]; else { D.dateText = grab(b, /<div class="byline">[\s\S]*?<\/a><span class="dot">·<\/span><span>([^<]*)<\/span>/, 'tanggal'); D.noTime = true; }
  D.readMin = +grab(b, /<span>(\d+) (?:min read|menit baca)<\/span>/, 'read');
  D.heroAlt = grab(b.match(/<figure class="hero-figure">([\s\S]*?)<\/figure>/)[1], /alt="([^"]*)"/, 'alt');
  D.toc = grab(b, /<details class="toc" open><summary>[^<]*<\/summary><ol>([\s\S]*?)<\/ol><\/details>/, 'toc');
  const noPager = !/<nav class="series-pager"/.test(b);
  D.body = grab(b, noPager ? /<article class="prose">\n([\s\S]*?)\n *<\/article>/ : /<article class="prose">\n([\s\S]*?)\n      <nav class="series-pager"/, 'body');
  return D;
}
const crypto = require('crypto');
const { dateLabel } = require('./lib');
const I18N = require(path.join(SRC, 'i18n.json'));
const raw = [], arts = {};
const notes = [];
function styles(t) {
  const head = t.slice(0, t.indexOf('</head>')); const out = []; const seen = new Set();
  const parts = fs.readdirSync(path.join(SRC, 'partials')).filter((x) => x.endsWith('.html'));
  for (const m of head.matchAll(/<style[^>]*>[\s\S]*?<\/style>/g)) {
    const st = m[0]; if (seen.has(st)) { notes.push('gaya ganda'); continue; } seen.add(st);
    let name = parts.find((p) => fs.readFileSync(path.join(SRC, 'partials', p), 'utf8').replace(/\n$/, '') === st);
    if (!name) { name = 'pv-' + crypto.createHash('md5').update(st).digest('hex').slice(0, 6) + '.html'; fs.writeFileSync(path.join(SRC, 'partials', name), st + '\n'); parts.push(name); }
    const joined = m.index > 0 && head[m.index - 1] !== '\n';
    // gaya yang menempel pada penutup skrip JSON-LD dipindah ke depan daftar (urutan gaya di head tidak dinilai)
    if (joined && head.slice(m.index - 9, m.index) === '</script>') out.unshift('+@' + name); else out.push((joined ? '+' : '') + '@' + name);
  }
  return out;
}
function detect(t, sub, slug) {
  const head = t.slice(0, t.indexOf('</head>')), pv = {};
  const rob = (head.match(/<meta name="robots"/g) || []).length; if (rob !== 1) pv.robots = rob;
  const css = head.match(/href="([^"]*)blog-v3\.css"/)[1]; if (css !== (sub ? '../../' : '../')) { if (css !== (sub ? '../' : './')) throw new Error('jalur css tak dikenal: ' + css + ' ' + slug); pv.assets = 'local'; }
  if (!/rel="canonical"/.test(head)) pv.noCanon = true;
  if (!/property="og:url"/.test(head)) pv.noOgUrl = true;
  if (!/og:image"/.test(head)) pv.noOgImage = true;
  if (/Saat terbit/.test(head)) pv.comment = true;
  const body = t.slice(t.indexOf('</head><body>\n') + 14, t.indexOf('<div lang="'));
  const nb = (body.match(/pv-banner/g) || []).length;
  const bn = [...body.matchAll(/class="pv-banner( is-draft)?"/g)].map((m) => (m[1] ? 'draft' : 'plain'));
  if (bn.length) pv.banner = bn.length === 1 ? bn[0] : bn; if (bn.length > 1) notes.push('banner ganda');
  if (/preview-flag/.test(t)) pv.footerFlag = true;
  return pv;
}
const NEWSER = {};
const has = (t, x) => t.includes(x);
// bagian edisi artikel baru yang tidak ada di dasar live: head, daftar komponen, bahasa yang tampil
function fillNewEd(art, ed, edn, sub, files, slug) {
  const keys = sub ? ['en', 'id'] : ['en'];
  const vis = (t) => { const o = []; for (const m of t.matchAll(/<div lang="(\w+)" data-language="\w+"( hidden)?>/g)) o.push([m[1], !m[2]]); return o; };
  for (const k of keys) {
    const t = sub ? files[k] : files.root, ld = JSON.parse(grab(t, /<script id="structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/, 'ld'));
    const fq = ld['@graph'].find((x) => x['@type'] === 'FAQPage');
    ed.head[k] = { title: grab(t, /<title>([^<]*)<\/title>/, 'title'), desc: meta(t, 'description', 'name'), ogTitle: meta(t, 'og:title'), ogDesc: meta(t, 'og:description'), ogAlt: meta(t, 'og:image:alt') || '', twTitle: meta(t, 'twitter:title', 'name'), twDesc: meta(t, 'twitter:description', 'name'), ld: { raw: ld, rawFaqLang: fq ? (fq.inLanguage || faqLangOf(t, fq) || k) : 'en' } };
  }
  for (const k of Object.keys(ed.head)) { // alamat canonical, x-default, komentar kepala, dan tautan tombol bahasa bila beda dari pola
    const t = sub ? files[k] : files.root, H = ed.head[k], root = 'https://punokawan.github.io/febriwidyo/blog/' + slug + '/';
    const rel = (u) => (u && u.startsWith(root) ? u.slice(root.length) : u);
    const cn = rel((t.match(/rel="canonical" href="([^"]*)"/) || [])[1]), xd = rel((t.match(/hreflang="x-default" href="([^"]*)"/) || [])[1]);
    if (cn !== undefined && cn !== (sub ? k + '/' : '')) H.canon = cn;
    if (xd !== undefined && xd !== '') H.xDef = xd;
    const cm = [...t.slice(0, t.indexOf('</head>')).matchAll(/<!--[\s\S]*?-->/g)].map((x) => x[0]).filter((x) => !/^<!-- Saat terbit:/.test(x)); if (cm.length) H.comments = cm;
    const tg = {}; for (const x of ['id', 'en']) { const m = t.match(new RegExp('<a href="([^"]*)" data-l="' + x + '"')); const dflt = sub ? (x === k ? './' : '../' + x + '/') : '#' + x; if (m && m[1] !== dflt) tg[x] = m[1]; }
    if (Object.keys(tg).length) H.toggle = tg;
    { const tl = {}; for (const x of ['id', 'en']) for (const m of t.matchAll(new RegExp('<a href="([^"]*)" data-l="' + x + '"', 'g'))) { const bl = (t.slice(0, m.index).match(/<div lang="(id|en)" data-language/g) || []).pop(); if (!bl) continue; const L2 = bl.slice(11, 13); const dflt = (H.toggle && H.toggle[x]) || (sub ? (x === k ? './' : '../' + x + '/') : '#' + x); if (m[1] !== dflt) (tl[L2] = tl[L2] || {})[x] = m[1]; } if (Object.keys(tl).length) H.toggleL = tl; else delete H.toggleL; }
  }
  const t0 = sub ? files.en : files.root;
  if (/\n<\/article>\n  <aside/.test(t0)) ed.proseClose0 = true; else delete ed.proseClose0;
  if (!sub) { const hl = (t0.match(/<html lang="(\w+)"/) || [])[1]; const dflt = (vis(files.root).find((x) => x[1]) || [])[0]; if (hl && hl !== dflt) ed.htmlLang = hl; else delete ed.htmlLang; }
  if (/\n    <\/aside>/.test(t0)) ed.asideClose4 = true; else delete ed.asideClose4;
  if (!sub && /fromLocation\(\);\nfromLocation\(\);\n/.test(t0)) ed.fromLocDup = true; else delete ed.fromLocDup;
  { const fx = !sub && t0.match(/function fromLocation\(\)\{setLang\('(id|en)'\);\}/); if (fx) ed.rootFixed = fx[1]; else delete ed.rootFixed; }
  { // varian blok bagikan dan skripnya bila beda dari partial standar
    const PD = path.join(SRC, 'partials'); const std = (n) => fs.readFileSync(path.join(PD, n), 'utf8');
    const sh = t0.match(/<div class="share">[\s\S]*?<p class="share-status" aria-live="polite"><\/p><\/div>/);
    const shn = sh && sh[0].replace(/data-done="[^"]*"/, 'data-done="{done}"').replace(/(data-share="copy"[^>]*?) aria-label="[^"]*"/, '$1 aria-label="{copy}"');
    const sc2 = t0.match(/<script>\(function\(\)\{\nfunction u\(\)[\s\S]*?<\/script>\n/);
    const vr = (txt, base, ext) => { if (!txt || txt === std(base + ext)) return ''; const h = crypto.createHash('md5').update(txt).digest('hex').slice(0, 6); const nm = base + '-' + h + ext; if (!fs.existsSync(path.join(PD, nm))) fs.writeFileSync(path.join(PD, nm), txt); return h; };
    const v1 = vr(shn, 'share', '.html'), v2 = vr(sc2 && sc2[0], 'script-share', '.js');
    if (v1) ed.shareVar = v1; else delete ed.shareVar; if (v2) ed.shareScriptVar = v2; else delete ed.shareScriptVar;
  }
  if (!/og:image:alt/.test(t0)) ed.pv.noOgAlt = true;
  if (!/fonts\.googleapis\.com/.test(t0)) ed.pv.noFonts = true; else delete ed.pv.noFonts;
  const v = vis(files.root); const dl = v.find((x) => x[1]); if (!sub && dl[0] !== 'en') ed.defLang = dl[0];
  if (sub) { const dd = {}; for (const f of ['id', 'en']) { const vv = vis(files[f]).find((x) => x[1]); if (vv && vv[0] !== f) dd[f] = vv[0]; } if (Object.keys(dd).length) ed.defLang = dd; else delete ed.defLang; }
  if (!sub) ed.langs = v.map((x) => x[0]); else { const vi = vis(files.id), ve = vis(files.en); if (vi.length === 1 || ve.length === 1) ed.langs = { id: vi.map((x) => x[0]), en: ve.map((x) => x[0]) }; }
  const hasPager = has(t0, 'class="series-pager"'), hasFaq = has(t0, 'faq-item'), hasRel = has(t0, 'class="more-read"');
  ed.components = ['preview', 'meta-article', 'hero', { 'post-layout': ['toc', { prose: ['body', ...(hasFaq ? ['faq'] : []), ...(hasPager ? ['pager'] : [])] }, 'aside'] }, ...(hasRel ? ['related'] : [])];
  { // skrip tambahan (urutan seperti di halaman), kunci pm, dan alamat beranda mutlak
    const sentinel = { checklist: 'id="fw-checklist-js"', sec: 'id="fw-sec-js"', pm: 'id="pm-toggle-js"', dg: "document.querySelectorAll('.dg')" };
    const found = Object.entries(sentinel).map(([n, k]) => [n, t0.indexOf(k)]).filter((x) => x[1] >= 0).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
    ed.components.push(...found);
    const pk = t0.match(/<script id="pm-toggle-js">\(function\(\)\{var K='([^']*)'/); if (pk) ed.pmKey = pk[1];
    if (!sub && /<a class="sp-(prev|next)" href="\.\.\/[^"\/]+\/(id|en)\/"/.test(t0)) ed.pagerRootSfx = true;
    if (/<a class="brand" href="https:/.test(t0)) ed.absHome = true;
    if (/<div lang="\w+" data-language="\w+"( hidden)?>\n\n/.test(sub ? files.en : files.root)) ed.blkGap = true;
    for (const hk of Object.keys(ed.head)) { // urutan kunci FAQ di skrip bahasa (config.faq)
      const tt = sub ? files[hk] : files.root; const cm = tt.match(/\nconst config=(\{[^\n]*\});?\n/); if (!cm) continue;
      { const cc = JSON.parse(cm[1]); for (const l2 of ['en', 'id']) { if (cc.descriptions && cc.descriptions[l2] !== ed[l2].desc) ed[l2].cfgDesc = cc.descriptions[l2]; else delete ed[l2].cfgDesc; if (cc.titles && cc.titles[l2] !== ed[l2].title) ed[l2].cfgTitle = cc.titles[l2]; else delete ed[l2].cfgTitle; } }
      const fk = Object.keys(JSON.parse(cm[1]).faq && Object.values(JSON.parse(cm[1]).faq)[0] || {});
      if (fk.length && fk.join() !== '@type,mainEntity,inLanguage,url' && fk.join() !== '@type,mainEntity,inLanguage') ed.head[hk].ld.cfgFaq = fk;
      if (fk.includes('@id')) { const fq = JSON.parse(cm[1]).faq; ed.head[hk].ld.cfgFaqId = { en: fq.en['@id'], id: fq.id['@id'] }; } else delete ed.head[hk].ld.cfgFaqId;
    }
  }
  const sc = { v1: 'script-lang-v1.js', v2: 'script-lang-v2.js', v3: 'script-lang-v3.js' };
  const det = (t) => Object.keys(sc).find((k) => { const p = fs.readFileSync(path.join(SRC, 'partials', sc[k]), 'utf8'); const tail = p.slice(p.indexOf('{{CONFIG}}') + 12, p.indexOf('{{CONFIG}}') + 400); return t.includes(tail); }) || (/const config=/.test(t) ? 'v1' : 'none');
  if (sub) { const di = det(files.id), de = det(files.en); ed.langScript = di === de ? di : { id: di, en: de }; } else ed.langScript = det(t0);
  { const cf = (sub ? files.id : t0).match(/^const config=.*$/m); if (cf && !/;$/.test(cf[0])) ed.cfgNoSemi = true; else delete ed.cfgNoSemi; }
}
function newBlock(tgt, b, slug, l) {
  tgt.heroFigure = grab(b, /<figure class="hero-figure">([\s\S]*?)<\/figure>/, 'hero');
  const c = b.match(/<div class="cta-dark"><p class="kicker">\/\/ ([^<]*)<\/p><h3>([^<]*)<\/h3><p>([^<]*)<\/p><a class="btn btn-lime btn-block" href="([^"]*)">([^<]*)<\/a><\/div>/);
  if (c) tgt.cta = { kick: c[1], title: c[2], text: c[3], href: c[4], btn: c[5] }; else throw new Error('cta tak dikenal');
  const r = b.match(/<section class="more-read"><div class="shell"><h2>[^<]*<\/h2><div class="card-grid">([\s\S]*?)<\/div><\/div><\/section>/);
  if (r) tgt.relatedRaw = r[1]; else delete tgt.relatedRaw;
  if (/series-pager/.test(b) && !/sp-prev|sp-empty/.test(b)) tgt.noEmpty = true; else delete tgt.noEmpty;
  { const na = b.match(/<nav class="shell nav" aria-label="([^"]*)">/); if (na && na[1] !== 'Primary navigation') tgt.navAria = na[1]; else delete tgt.navAria; }
  { const be = b.match(/<div class="byline">.*?<\/(?:span)>((?:<span class="dot">·<\/span><span class="checked">[^<]*<\/span>)+)<\/div>/); if (be) tgt.bylineExtra = be[1]; else delete tgt.bylineExtra; }
  { const tl = b.match(/<a class="sp-next" href="[^"]*"><span class="sp-dir">([^<]*)<\/span><span class="sp-title">([^<]*)<\/span><\/a><\/nav>/); if (tl) tgt.tail = { dir: tl[1], title: tl[2] }; else delete tgt.tail; }
  const pa = b.match(/<nav class="series-pager" aria-label="([^"]*)">/); if (pa) tgt.pagerAria = pa[1]; else delete tgt.pagerAria;
  const sm = b.match(/<p class="sp-meta">([\s\S]*?)<a href="[^"]*">[^<]*<\/a><\/p>/); if (sm) tgt.spMeta = sm[1]; else delete tgt.spMeta;
  const sc = b.match(/<div class="side-card"><p class="kicker">\/\/ ([^<]*)<\/p><h3>([^<]*)<\/h3><p>([\s\S]*?)<\/p><a class="more"/);
  { const so = b.match(/<div class="side-card"><p class="kicker">\/\/ [^<]*<\/p><h3>[^<]*<\/h3><p>[\s\S]*?<\/p><a class="more" href="[^"]*">[^<]*<\/a><\/div>/); if (so && (so[0].match(/class="more"/g) || []).length === 1) tgt.sideSolo = true; else delete tgt.sideSolo; }
  if (sc) { tgt.sideKick = sc[1]; tgt.sideTitle = sc[2]; tgt.sideLine = sc[3]; }
  // seri: huruf, judul, tautan seri, kode bagian, jumlah
  const sd = b.match(/<div class="side-card"><p class="kicker">\/\/ (?:Series|Serial)<\/p><h3>([^<]*)<\/h3><p>(?:Series|Serial) ([A-Z]+), (?:part|bagian) (\d+) (?:of|dari) (\d+)\.<\/p><a class="more" href="[^"]*?([^\/"]+)\/(?:en|id)?\/?">/);
  const kc = (b.match(/<p class="kicker">[^<]*?· ([A-Z]+\d+)\b/) || [])[1];
  const code = kc && kc.startsWith(sd && sd[2]) && /^\d/.test(kc.slice(sd[2].length)) ? kc : sd && sd[2] + sd[3];
  if (sd) { const S = (NEWSER[sd[2]] = NEWSER[sd[2]] || { letter: sd[2], slug: sd[5], title: {}, total: +sd[4], byCode: {} }); S.title[l] = sd[1]; S.byCode[code] = slug; }
} // seri baru yang ditemukan dari halaman (src/preview/series.json)
const meta = (t, k, attr) => { const m = t.match(new RegExp('<meta ' + (attr || 'property') + '="' + k + '" content="([^"]*)"')); return m ? m[1] : undefined; };
// bahasa FAQ JSON-LD tanpa inLanguage: dicari dari blok halaman yang memuat pertanyaan pertamanya
function faqLangOf(t, fq) { const q = (fq.mainEntity && fq.mainEntity[0] && fq.mainEntity[0].name || '').slice(0, 25); const bl = blocks(t); return Object.keys(bl).find((l) => bl[l].includes('<summary>' + q)); }
function newArt(slug, files) {
  const mk = (sub) => ({ langScript: 'v1', components: [], dateModified: '', styles: [], head: {}, en: {}, id: {}, faq: {}, pv: {} });
  const root = files.root, tz = (t) => (t.match(/<time datetime="([^"]*)"/) || [])[1];
  const ogi = (meta(files.en, 'og:image') || '').split('/').pop();
  const art = { slug, kind: 'article', date: tz(root) || '', ogImage: ogi ? ogi.replace(/\.[a-z]+$/, '') : undefined, ogAlt: meta(files.en, 'og:image:alt'), moreRead: [], editions: { root: mk(false), page: mk(true) }, __new: true };
  if (ogi && !/\.png$/.test(ogi)) art.ogExt = ogi.split('.').pop();
  return art;
}
for (const slug of slugs) {
  const isNew = !fs.existsSync(path.join(SRC, 'content', slug + '.json'));
  const files = { root: rd(slug + '/index.html'), id: rd(slug + '/id/index.html'), en: rd(slug + '/en/index.html') };
  const live = isNew ? newArt(slug, files) : JSON.parse(fs.readFileSync(path.join(SRC, 'content', slug + '.json'), 'utf8'));
  const art = JSON.parse(JSON.stringify(live));
  const post = JSON.parse(grab(files.root, /<script id="structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/, 'ld'))['@graph'].find((x) => x['@type'] === 'BlogPosting');
  if (!isNew) art.date = post.datePublished;
  if (!isNew) { const bd = files.root.match(/<div class="byline">[\s\S]*?<time datetime="([^"]*)"/)[1]; if (bd !== art.date) art.bylineDate = bd; else delete art.bylineDate; }
  if (!isNew) { const hero = files.root.match(/<figure class="hero-figure">([\s\S]*?)<\/figure>/)[1]; const pic = /<picture>/.test(hero); const ext = hero.match(/<img src="[^"]*\.(png|webp)"/)[1]; if (pic) delete art.heroFmt; else art.heroFmt = ext; }
  for (const [edn, ed] of Object.entries(art.editions)) {
    const sub = edn === 'page';
    const srcs = sub ? ['en', 'id'] : ['root'];
    ed.dateModified = post.dateModified;
    ed.pv = detect(files[sub ? 'en' : 'root'], sub, slug);
    if (isNew) fillNewEd(art, ed, edn, sub, files, slug);
    ed.components = ['preview', ...ed.components.filter((c) => c !== 'preview')];
    if (sub) { const m = (blocks(files.id).en || '').match(/class="card-media" href="[^"]*\/(en|id)\/"/); if (m) ed.cardSfx = m[1] === 'en' ? 'l' : true; else if (!/class="card-media"/.test(blocks(files.id).en || '')) ed.cardSfx = ed.cardSfx; else delete ed.cardSfx; }
    for (const hk of Object.keys(ed.head || {})) { const hd = ed.head[hk]; const src = sub ? files[hk] : files.root; if (hd && hd.ld && hd.ld.raw && src) hd.ld.raw = JSON.parse(grab(src, /<script id="structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/, 'ld')); }
    ed.styles = styles(files[sub ? 'en' : 'root']);
    for (const f of srcs) {
      const bl = blocks(files[f]);
      for (const l of ['en', 'id']) {
        if (f === 'id' && l === 'en' && false) continue;
        if (!bl[l]) continue;
        const D = readBlock(bl[l], sub, ed[l]);
        if (f === 'id' || f === 'root' || f === 'en') {
          const tgt = ed[l];
          for (const k of ['cat', 'title', 'desc', 'readMin', 'heroAlt', 'toc']) tgt[k] = D[k];
          if (/badge-draft/.test(D.kicker || '') || !/^(Series|Serial) [A-Z] · .* · [A-Z]+\d+$/.test(D.kicker || '')) tgt.kicker = D.kicker; else delete tgt.kicker;
          if (D.noTime || D.dateText !== dateLabel(art.bylineDate || art.date, I18N[l])) tgt.dateText = D.dateText; else delete tgt.dateText;
          if (D.noTime) tgt.noTime = true; else delete tgt.noTime;
          if (isNew) newBlock(tgt, sub ? unshiftHtml(bl[l]) : bl[l], slug, l);
          raw.push({ slug, ed, edn, f, l, html: sub ? unshiftHtml(bl[l]) : bl[l], sub });
          const name = slug + '/' + (sub ? 'page' : 'root') + '.' + l + (f === 'id' ? '.id-ed' : '') + '.body.html';
          const fms = [...D.body.matchAll(/<div class="faq-list">([\s\S]*?)<\/div>/g)]; const fm = fms.find((m) => /<\/h2>$/.test(D.body.slice(0, m.index))) || (fms.length === 1 ? fms[0] : null);
          let body = D.body;
          if (fm) { const items = [...fm[1].matchAll(/<details class="faq-item"><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map((x) => ({ q: x[1], a: x[2] }));
            const ind = (fm[1].match(/<\/details>\n( +)<details/) || [])[1]; if (ind) ed.faqIndent = ind.length; else delete ed.faqIndent; if (/<\/details><details/.test(fm[1])) ed.faqJoin0 = true; else delete ed.faqJoin0; if (fm[1].startsWith('\n')) ed.faqOpenNl = true; else delete ed.faqOpenNl; if (!ind && /<\/details>\n$/.test(fm[1])) ed.faqCloseNl = true; else delete ed.faqCloseNl;
            const key = f === 'id' && sub ? 'faqId' : 'faq'; if (key === 'faqId') { if (JSON.stringify(items) !== JSON.stringify(ed.faq[l])) (ed.faqId = ed.faqId || {})[l] = items; } else { ed.faq = ed.faq || {}; ed.faq[l] = items; }
            body = body.replace(fm[0], '{{faq}}'); }
          wr('preview/' + name, body);
          if (f === 'id') (ed.idBody = ed.idBody || {})[l] = name; else tgt.body = name;
        }
      }
    }
  }
  arts[slug] = art;
}

// Putaran kedua: kartu "Baca lagi", pager, tautan serial. Dibandingkan dengan judul/kategori artikel sasaran (versi pratinjau bila ada, kalau tidak live).
const liveJ = (s) => { const p = path.join(SRC, 'content', s + '.json'); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };
const tgtJ = (s) => arts[s] || liveJ(s);
const un = (x) => x.replace(/&amp;/g, '&');
const sfxOf = (h) => (h && (h.match(/\/(en|id)\/$/) || [])[1]) || null;
const T = (s, l) => { const a = tgtJ(s); return a && a.editions.page[l]; };
const setFlag = (o, k, v) => { if (v) o[k] = v; else delete o[k]; };
for (const r of raw) {
  const { ed, l, html, slug, f, sub } = r; const art = arts[slug], D = ed[l];
  const sec = art.__new ? '' : (html.match(/<section class="more-read">[\s\S]*?<\/section>/) || [''])[0];
  if (f === 'id') {
    const side = (html.match(/<div class="side-card"><p class="kicker">[^<]*<\/p>[\s\S]*?<a class="more" href="([^"]*)">/) || [])[1];
    const meta = (html.match(/<p class="sp-meta">[\s\S]*?<a href="([^"]*)">/) || [])[1];
    const pg = (html.match(/<a class="sp-(?:prev|next)" href="([^"]*)" rel/) || [])[1];
    { const sl = (html.match(/<div class="side-card"><p class="kicker">[^<]*<\/p><h3>[^<]*<\/h3><p>[^<]*<a href="[^"]*\/(en|id)\/"/) || [])[1]; if (sl) { if (sl === l) ed.sideLineBlk = true; else if (l === 'en') delete ed.sideLineBlk; } }
    const gl = (html.match(/class="card-media glos-media" href="[^"]*\/(en|id)\/"/) || [])[1];
    if (l === 'en' && gl) setFlag(ed, 'glosEd', gl === 'id');
    if (l === 'en') {
      if (side) setFlag(ed, 'sideEd', sfxOf(side) === 'id');
      if (meta) setFlag(ed, 'metaBlk', sfxOf(meta) === 'en');
      if (pg) setFlag(ed, 'pagerEdLang', sfxOf(pg) === 'id');
    }
    continue;
  }
  if (!sub) {
    const side = (html.match(/<div class="side-card"><p class="kicker">[^<]*<\/p>[\s\S]*?<a class="more" href="([^"]*)">/) || [])[1];
    if (side) { setFlag(ed, 'rootSerSfx', !!sfxOf(side)); setFlag(ed, 'serLinkUp', side === '../'); }
    const cm = sec.match(/class="card-media" href="([^"]*)"/); if (cm) { const s = sfxOf(cm[1]); if (s) ed.rootCardSfx = s; else delete ed.rootCardSfx; }
  }
  { const sp = (html.match(/<div class="side-card"><p class="kicker">[^<]*<\/p>[\s\S]*?<a class="more" href="[^"]*">[^<]*<\/a>([\s\S]*?)<a class="more"/) || [])[1]; if (sp !== undefined && !sp.includes('</div>')) { if (sp === '<br>') delete ed.sideSep; else ed.sideSep = sp; } }
  delete D.cardBadges; delete D.cardTitles; delete D.cardCats; delete D.cardImgs; delete D.pagerTitles;
  const order = [];
  for (const c of sec.split('<article class="card').slice(1)) {
    if (/card-glos/.test(c)) continue;
    const m = c.match(/<h3>\s*<a href="[^"]*?([^\/"]+)\/(?:(?:en|id)\/)?">([\s\S]*?)<\/a>\s*<\/h3>/); if (!m) continue;
    const s = m[1], t = T(s, l), flat = !/<picture>/.test(c) && !/\n<span class="cat">/.test(c), plain = /\n<span class="cat">/.test(c); order.push({ slug: s, plain, flat: flat && !(t && t.ogExt === 'webp') && !(tgtJ(s) && tgtJ(s).ogExt === 'webp') });
    if (/badge-draft/.test(c)) (D.cardBadges = D.cardBadges || []).push(s);
    if (!t) { notes.push('sasaran kartu tak dikenal'); continue; }
    if (m[2] !== t.title) (D.cardTitles = D.cardTitles || {})[s] = m[2];
    const cat = (c.match(/<span class="cat">([\s\S]*?)<\/span>/) || [])[1]; const c2 = plain ? un(cat) : cat;
    if (c2 !== t.cat) (D.cardCats = D.cardCats || {})[s] = c2;
    const im = (c.match(/<img src="[^"]*?([^\/"]+)\.(?:png|webp)"[^>]*alt="" loading="lazy"/) || [])[1];
    if (im && im !== tgtJ(s).ogImage) (D.cardImgs = D.cardImgs || {})[s] = im;
    if (!sub && l === 'en' && f === 'root') {}
  }
  if (f === 'root' && l === 'en') {
    const norm = (x) => ({ slug: x.slug || x, plain: !!x.plain, flat: !!x.flat }); const cur = art.moreRead.map(norm);
    const want = order.map((x) => ({ slug: x.slug, plain: x.flat ? false : x.plain || (!!tgtJ(x.slug) && tgtJ(x.slug).ogExt === 'webp' && !!(cur.find((y) => y.slug === x.slug) || {}).plain), flat: x.flat }));
    if (JSON.stringify(cur) !== JSON.stringify(want)) { art.moreRead = want.map((x) => (x.plain || x.flat ? Object.assign({ slug: x.slug }, x.plain && { plain: true }, x.flat && { flat: true }) : x.slug)); notes.push('kartu beda dari live'); }
  }
  const pt = {};
  const pp = html.match(/<a class="sp-prev" href="[^"]*?([^\/"]+)\/(?:(?:en|id)\/)?" rel="prev"><span class="sp-dir">[^<]*<\/span><span class="sp-title">([^<]*)<\/span>/);
  if (pp && T(pp[1], l) && pp[2] !== T(pp[1], l).title) pt.prev = pp[2];
  const pn = html.match(/<a class="sp-next" href="[^"]*?([^\/"]+)\/(?:(?:en|id)\/)?" rel="next"><span class="sp-dir">[^<]*<\/span><span class="sp-title">([^<]*)<\/span>/);
  if (pn && T(pn[1], l) && pn[2] !== T(pn[1], l).title) pt.next = pn[2];
  if (Object.keys(pt).length) D.pagerTitles = pt;
  delete D.nextSoon; delete D.nextOverride;
  { const ser = JSON.parse(fs.readFileSync(path.join(SRC, 'series.json'), 'utf8')).find((x) => x.articles.includes(slug)); const nx = ser && ser.articles[ser.articles.indexOf(slug) + 1];
    const pn2 = html.match(/<a class="sp-next" href="[^"]*?([^\/"]+)\/(?:(?:en|id)\/)?" rel="next"><span class="sp-dir">([^<]*)<\/span><span class="sp-title">([^<]*)<\/span>/);
    if (pn2 && pn2[1] !== nx) D.nextOverride = { slug: pn2[1], dir: pn2[2], title: pn2[3] }; }
  if (!pn && /class="series-pager"/.test(html)) {
    const so = html.match(/<span class="sp-card sp-next sp-soon"><span class="sp-dir">([^<]*)<\/span><span class="sp-title">([^<]*)<\/span>/);
    const an = html.match(/<a class="sp-next" href="[^"]*"><span class="sp-dir">([^<]*)<\/span><span class="sp-title">([^<]*)<\/span>/);
    if (so) { D.tail = { soon: true, dir: so[1], title: so[2] }; D.nextSoon = true; } else if (an) D.tail = { dir: an[1], title: an[2] }; else delete D.tail;
  }
}
for (const art of Object.values(arts)) delete art.__new;
if (Object.keys(NEWSER).length) wr('preview/series.json', JSON.stringify(Object.values(NEWSER).map((S) => { const codes = Object.keys(S.byCode).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })); return { letter: S.letter, slug: S.slug, title: S.title, total: S.total, articles: codes.map((c) => S.byCode[c]), codes, ...(S.letter === 'F' ? { append: true, rootCodes: codes.map((c) => c.replace(/^F/, 'T')) } : {}) }; }), null, 2) + '\n');
for (const [slug, art] of Object.entries(arts)) wr('preview/' + slug + '.json', JSON.stringify(art, null, 2) + '\n');


if (notes.length) console.log('catatan:', JSON.stringify(notes.reduce((o, k) => ((o[k] = (o[k] || 0) + 1), o), {})));
