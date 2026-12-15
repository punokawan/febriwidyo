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
  D.dateText = grab(b, /<div class="byline">[\s\S]*?<time datetime="[^"]*">([^<]*)<\/time>/, 'tanggal');
  D.readMin = +grab(b, /<span>(\d+) (?:min read|menit baca)<\/span>/, 'read');
  D.heroAlt = grab(b.match(/<figure class="hero-figure">([\s\S]*?)<\/figure>/)[1], /alt="([^"]*)"/, 'alt');
  D.toc = grab(b, /<details class="toc" open><summary>[^<]*<\/summary><ol>([\s\S]*?)<\/ol><\/details>/, 'toc');
  const noPager = !/<nav class="series-pager"/.test(b);
  D.body = grab(b, noPager ? /<article class="prose">\n([\s\S]*?)\n  <\/article>/ : /<article class="prose">\n([\s\S]*?)\n      <nav class="series-pager"/, 'body');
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
for (const slug of slugs) {
  const live = JSON.parse(fs.readFileSync(path.join(SRC, 'content', slug + '.json'), 'utf8'));
  const art = JSON.parse(JSON.stringify(live));
  const files = { root: rd(slug + '/index.html'), id: rd(slug + '/id/index.html'), en: rd(slug + '/en/index.html') };
  const post = JSON.parse(grab(files.root, /<script id="structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/, 'ld'))['@graph'].find((x) => x['@type'] === 'BlogPosting');
  art.date = post.datePublished;
  { const bd = files.root.match(/<div class="byline">[\s\S]*?<time datetime="([^"]*)"/)[1]; if (bd !== art.date) art.bylineDate = bd; else delete art.bylineDate; }
  { const hero = files.root.match(/<figure class="hero-figure">([\s\S]*?)<\/figure>/)[1]; const pic = /<picture>/.test(hero); const ext = hero.match(/<img src="[^"]*\.(png|webp)"/)[1]; if (pic) delete art.heroFmt; else art.heroFmt = ext; }
  for (const [edn, ed] of Object.entries(art.editions)) {
    const sub = edn === 'page';
    const srcs = sub ? ['en', 'id'] : ['root'];
    ed.dateModified = post.dateModified;
    ed.pv = detect(files[sub ? 'en' : 'root'], sub, slug); ed.components = ['preview', ...ed.components.filter((c) => c !== 'preview')];
    if (sub) { const m = (blocks(files.id).en || '').match(/class="card-media" href="[^"]*\/(en|id)\/"/); if (m) ed.cardSfx = m[1] === 'en' ? 'l' : true; else if (!/class="card-media"/.test(blocks(files.id).en || '')) ed.cardSfx = ed.cardSfx; else delete ed.cardSfx; }
    for (const hk of Object.keys(ed.head || {})) { const hd = ed.head[hk]; const src = sub ? files[hk] : files.root; if (hd && hd.ld && hd.ld.raw && src) hd.ld.raw = JSON.parse(grab(src, /<script id="structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/, 'ld')); }
    ed.styles = styles(files[sub ? 'en' : 'root']);
    for (const f of srcs) {
      const bl = blocks(files[f]);
      for (const l of ['en', 'id']) {
        if (f === 'id' && l === 'en' && false) continue;
        const D = readBlock(bl[l], sub, ed[l]);
        if (f === 'id' || f === 'root' || f === 'en') {
          const tgt = ed[l];
          for (const k of ['cat', 'title', 'desc', 'readMin', 'heroAlt', 'toc']) tgt[k] = D[k];
          if (/badge-draft/.test(D.kicker || '') || !/^(Series|Serial) [A-Z] · .* · [A-Z]+\d+$/.test(D.kicker || '')) tgt.kicker = D.kicker; else delete tgt.kicker;
          if (D.dateText !== dateLabel(art.bylineDate || art.date, I18N[l])) tgt.dateText = D.dateText; else delete tgt.dateText;
          raw.push({ slug, ed, edn, f, l, html: sub ? unshiftHtml(bl[l]) : bl[l], sub });
          const name = slug + '/' + (sub ? 'page' : 'root') + '.' + l + (f === 'id' ? '.id-ed' : '') + '.body.html';
          const fm = D.body.match(/<div class="faq-list">([\s\S]*?)<\/div>/);
          let body = D.body;
          if (fm) { const items = [...fm[1].matchAll(/<details class="faq-item"><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map((x) => ({ q: x[1], a: x[2] }));
            const ind = (fm[1].match(/<\/details>\n( +)<details/) || [])[1]; if (ind) ed.faqIndent = ind.length; else delete ed.faqIndent;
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
  const sec = (html.match(/<section class="more-read">[\s\S]*?<\/section>/) || [''])[0];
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
  { const sp = (html.match(/<div class="side-card"><p class="kicker">[^<]*<\/p>[\s\S]*?<a class="more" href="[^"]*">[^<]*<\/a>([\s\S]*?)<a class="more"/) || [])[1]; if (sp !== undefined) { if (sp === '<br>') delete ed.sideSep; else ed.sideSep = sp; } }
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
for (const [slug, art] of Object.entries(arts)) wr('preview/' + slug + '.json', JSON.stringify(art, null, 2) + '\n');


if (notes.length) console.log('catatan:', JSON.stringify(notes.reduce((o, k) => ((o[k] = (o[k] || 0) + 1), o), {})));
