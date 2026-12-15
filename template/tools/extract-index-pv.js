'use strict';
// Pengekstrak sekali jalan: indeks blog pratinjau (root, id, en) -> src/site/index-preview.json + partials. node tools/extract-index-pv.js <repo>
// Kartu dan serial disimpan sebagai HTML dengan token untuk bagian turunan (label serial, judul, deskripsi, teks "x bagian, y terbit", lebar bar).
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const REPO = path.resolve(process.argv[2]); const SRC = path.join(__dirname, '..', 'src');
const part = (s, pre) => { const n = pre + '-' + crypto.createHash('md5').update(s).digest('hex').slice(0, 6) + '.html'; fs.writeFileSync(path.join(SRC, 'partials', n), s); return '@' + n; };
const IX = require('../src/templates/index.js');
const rdj = (f) => JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8'));
const articles = {};
for (const d of ['content', 'preview']) for (const f of fs.readdirSync(path.join(SRC, d)).filter((x) => x.endsWith('.json') && x !== 'series.json')) { const a = rdj(d + '/' + f); if (a.editions && a.slug && (a.kind || 'article') === 'article') articles[a.slug] = a; }
const seriesList = rdj('series.json'); for (const s of rdj('preview/series.json')) { const l = seriesList.find((x) => x.slug === s.slug); if (l && s.append) { l.articles.push(...s.articles); } else seriesList.push(s); }
const out = { pages: {} };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const stats = { sTag: 0, sTagLit: 0, title: 0, desc: 0, meta: 0, metaLit: 0 };
for (const [key, file] of [['root', 'preview/blog/index.html'], ['id', 'preview/blog/id/index.html'], ['en', 'preview/blog/en/index.html']]) {
  const h = fs.readFileSync(path.join(REPO, file), 'utf8'); const pfx = key === 'root' ? './' : '../';
  const toP = (s) => s.replace(new RegExp('(")' + esc(pfx) + '(?=[a-z0-9])|(, )' + esc(pfx) + '(?=[a-z0-9])', 'g'), (m, a, b) => (a || b) + 'PFX');
  const P = { key };
  const hi = h.indexOf('</head><body>'); const head = h.slice(0, hi);
  const ldm = head.match(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"CollectionPage".*)<\/script>/);
  if (ldm) { const ld = JSON.parse(ldm[1]); P.ldBase = JSON.stringify({ ...ld, mainEntity: undefined }); P.head = part(head.replace(ldm[1], '{{LD}}'), 'ixp'); } else P.head = part(head, 'ixp');
  const bs = [...h.matchAll(/<div lang="(id|en)" data-language="\1"( hidden)?>\n/g)];
  const lastEnd = h.indexOf('<script>(function(){\nvar T=');
  const pre = h.slice(hi + '</head><body>\n'.length, bs[0].index); if (pre) P.pre = part(pre, 'ixppre');
  P.afterBlocks = part(h.slice(lastEnd), 'ixpjs');
  P.blocks = bs.map((m, i) => {
    const st = m.index; const en = i + 1 < bs.length ? bs[i + 1].index : lastEnd; const b = h.slice(st, en); const l = m[1];
    const B = { lang: l, hidden: !!m[2] }; const T = IX.T[l];
    const pi = b.indexOf('<div class="card-grid">'); const si = b.indexOf('<div class="card-grid s-grid">');
    const pe = b.indexOf('<p class="empty" data-empty hidden>'); const pEnd = b.indexOf('</p>', pe) + 4;
    const posts = b.slice(pi + '<div class="card-grid">'.length, pe); const empty = b.slice(pe, pEnd);
    const sEnd = b.indexOf('</div>\n  </div>\n  </div>\n</div>\n</main>');
    const series = b.slice(si + '<div class="card-grid s-grid">'.length, sEnd);
    B.cards = posts.split(/(?=<article class="card)/).filter(Boolean).map((c0, k, arr) => {
      const nb = k > 0 && !arr[k - 1].endsWith('\n'); let c = toP(c0.replace(/\n$/, '')); const R = { ...(nb ? { nb: 1 } : {}) };
      R.v = /class="card card-draft/.test(c) ? 'draft' : /class="card card-prop/.test(c) ? 'prop' : 'live';
      R.cat = (c.match(/data-cat="([^"]*)"/) || [])[1];
      const sm = c.match(/<a class="s-tag" href="PFX([^"/]+)\/(?:id|en)\/" title="([^"]*)">([^<]*)<\/a>/);
      if (sm) { const S = seriesList.find((x) => x.slug === sm[1]); const nm = sm[3].match(/ · (\d+)\/(\d+)$/);
        if (S && nm && sm[3] === T.ser + ' ' + S.letter + ' · ' + nm[1] + '/' + S.total && (sm[2] === T.part[0] + ' ' + nm[1] + ' ' + T.part[1] + ' ' + S.total + ', ' + T.ser + ' ' + S.letter || sm[2] === T.part[0] + ' ' + nm[1] + ' ' + T.part[1] + ' ' + S.total + ', ' + T.ser + ' ' + S.letter + ' · ' + S.title[l])) { R.s = { slug: S.slug, n: +nm[1], ...(sm[2].includes(' · ') ? { t: 1 } : {}) }; c = c.replace(sm[0], '\u0005'); stats.sTag++; } else stats.sTagLit++; }
      const hm = c.match(/<h3><a href="PFX([^"/]+)\/(?:id|en)\/">(.*?)<\/a><\/h3>(?:<p>(.*?)<\/p>)?/);
      if (hm && articles[hm[1]]) { const e = articles[hm[1]].editions; const ed = ((e.page && e.page[l]) || (e.root && e.root[l]) || {});
        if (ed.title === hm[2]) { c = c.replace('<h3><a href="PFX' + hm[1] + '/' + l + '/">' + hm[2], '<h3><a href="PFX' + hm[1] + '/' + l + '/">\u0006T'); stats.title++; }
        if (hm[3] !== undefined && ed.desc === hm[3]) { c = c.replace('</a></h3><p>' + hm[3] + '</p>', '</a></h3><p>\u0006D</p>'); stats.desc++; } }
      R.h = c; return R;
    });
    B.empty = empty;
    B.serials = series.split(/(?=<article class="card s-card)/).filter(Boolean).map((c0) => {
      let c = toP(c0); const R = {};
      const sl = c.slice(0, c.indexOf('<div class="sa-ctrl">')); const bd = c.slice(c.indexOf('<div class="card-body">'));
      const slug = bd.match(/<h3><a href="PFX([^"/]+)\//)[1]; const S = seriesList.find((x) => x.slug === slug); R.slug = slug;
      const sts = [...sl.matchAll(/<span class="sa-badge is-(live|draft|prop)">/g)].slice(1).map((x) => x[1]);
      const cnt = { live: 0, draft: 0, prop: 0 }; sts.forEach((x) => cnt[x]++);
      const meta = bd.match(/<p class="s-meta">([^<]*)<\/p>/)[1];
      const dm = IX.pvMeta(S, cnt, l); const wm = bd.match(/<span(?: class="dr")? style="width:([\d.]+)%">/);
      if (dm.meta === meta) { c = c.replace('<p class="s-meta">' + meta + '</p>', '<p class="s-meta">\u0007M</p>').replace('aria-label="' + T.sAria + ': ' + meta + '"', 'aria-label="' + T.sAria + ': \u0007M"'); stats.meta++; } else stats.metaLit++;
      if (wm && dm.width === wm[1]) c = c.replace('style="width:' + wm[1] + '%"', 'style="width:\u0007W%"');
      const cov = sl.match(/<span class="sa-badge is-\w+">(\d+ [^<]*)<\/span>/); if (cov && cov[1] === S.total + ' ' + T.units[0]) c = c.replace(cov[0], cov[0].replace(cov[1], '\u0007N'));
      R.h = c; return R;
    });
    let t = b.slice(0, pi + '<div class="card-grid">'.length) + '\u0001POSTS\u0001' + b.slice(pe, pe) + '\u0001EMPTY\u0001' + b.slice(pEnd, si + '<div class="card-grid s-grid">'.length) + '\u0001SERIES\u0001' + b.slice(sEnd);
    t = t.replace(/(<p class="kicker">\/\/ )(\d+)( [^<]*? · )(\d+)( [^<]*? · )(\d+)( )/, '$1{{pub}}$3{{draft}}$5{{prop}}$7')
      .replace(/(<strong>)\d+(<\/strong>)/, '$1{{pub}}$2')
      .replace(/(<span>(?:Tulisan|Posts)<\/span><b>)\d+(<\/b>)/, '$1{{posts}}$2').replace(/(<span>Serial<\/span><b>)\d+(<\/b>)/, '$1{{series}}$2');
    B.chips = [...t.matchAll(/<button type="button" class="chip" data-cat="([^"]*)" aria-pressed="(true|false)">(.*?) <b>(\d+)<\/b><\/button>/g)].map((x) => ({ cat: x[1], pressed: x[2], label: x[3] }));
    t = t.replace(/<button type="button" class="chip" data-cat="[^"]*" aria-pressed="(?:true|false)">.*? <b>\d+<\/b><\/button>/g, '\u0002');
    B.shell = part(t, 'ixpb');
    return B;
  });
  out.pages[key] = P;
}
fs.writeFileSync(path.join(SRC, 'site', 'index-preview.json'), JSON.stringify(out) + '\n');
console.log(JSON.stringify(stats), Object.keys(out.pages).map((k) => k + ':' + out.pages[k].blocks.map((b) => b.cards.length + '/' + b.serials.length).join(',')).join(' '));
