'use strict';
// Pengekstrak sekali jalan: indeks blog live (root, id, en) -> src/site/index-live.json + partials. node tools/extract-index.js <repo>
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const REPO = path.resolve(process.argv[2]); const SRC = path.join(__dirname, '..', 'src');
const part = (s, pre) => { const n = pre + '-' + crypto.createHash('md5').update(s).digest('hex').slice(0, 6) + '.html'; fs.writeFileSync(path.join(SRC, 'partials', n), s); return '@' + n; };
const out = { pages: {} };
const IX = require('../src/templates/index.js');
const articles = {}; for (const f of fs.readdirSync(path.join(SRC, 'content')).filter((x) => x.endsWith('.json'))) { const a = JSON.parse(fs.readFileSync(path.join(SRC, 'content', f), 'utf8')); if (a.editions && a.slug) articles[a.slug] = a; }
const seriesList = JSON.parse(fs.readFileSync(path.join(SRC, 'series.json'), 'utf8')); const seriesOf = (slug) => seriesList.find((x) => x.articles.includes(slug));
const cardRe = /<article class="card" data-card data-cat="([^"]*)" data-level="([^"]*)" data-tags="([^"]*)" data-text="([^"]*)"><a class="card-media" href="(PFX)([^/]+)\/(id|en)\/" tabindex="-1" aria-hidden="true">(.*?)<\/a><div class="card-body"><div class="card-top"><span class="cat">(.*?)<\/span>(?:<a class="s-tag" href="[^"]*" title="([^"]*)">([^<]*)<\/a>)?<\/div><h3><a href="[^"]*">(.*?)<\/a><\/h3><p>(.*?)<\/p><p class="card-out">(.*?)<\/p><p class="meta-line"><span class="lvl lv-(\d)" title="(?:Tingkat|Level): ([^"]*)"><b aria-hidden="true"><i><\/i><i><\/i><i><\/i><\/b>([^<]*)<\/span><span>·<\/span><span>(\d+) (?:menit baca|min read)<\/span><time datetime="([^"]*)" class="ml-date">([^<]*)<\/time><\/p><\/div><\/article>/;
const slideRe = /<div class="sa-slide" role="group" aria-roledescription="[^"]*" aria-label="([^"]*)"><a class="sa-card" href="PFX([^/]+)\/(?:id|en)\/"><span class="sa-media">(.*?)<\/span><span class="sa-cap"><span class="sa-row"><span class="sa-code">([^<]*)<\/span><span class="sa-badge is-live">([^<]*)<\/span><\/span><span class="sa-title">(.*?)<\/span><\/span><\/a><\/div>/g;
for (const [key, file] of [['root', 'blog/index.html'], ['id', 'blog/id/index.html'], ['en', 'blog/en/index.html']]) {
  const h = fs.readFileSync(path.join(REPO, file), 'utf8'); const pfx = key === 'root' ? './' : '../';
  const P = { key };
  const hi = h.indexOf('</head><body>'); const head = h.slice(0, hi);
  const ldm = head.match(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"CollectionPage".*)<\/script>/);
  if (ldm) { const ld = JSON.parse(ldm[1]); P.ldBase = JSON.stringify({ ...ld, mainEntity: undefined }); P.ldItems = ld.mainEntity.itemListElement; P.head = part(head.replace(ldm[1], '{{LD}}'), 'ix'); } else P.head = part(head, 'ix');
  const bs = [...h.matchAll(/<div lang="(id|en)" data-language="\1"( hidden)?>\n/g)];
  const lastEnd = h.indexOf('<script>(function(){\nvar T=');
  P.afterBlocks = part(h.slice(lastEnd), 'ixjs');
  P.blocks = bs.map((m, i) => {
    const st = m.index; const en = i + 1 < bs.length ? bs[i + 1].index : lastEnd; let b = h.slice(st, en);
    const B = { lang: m[1], hidden: !!m[2] };
    const pi = b.indexOf('<div class="card-grid">'); const si = b.indexOf('<div class="card-grid s-grid">');
    const pe = b.indexOf('<p class="empty" data-empty hidden>'); const pEnd = b.indexOf('</p>', pe) + 4;
    const posts = b.slice(pi + '<div class="card-grid">'.length, pe); const empty = b.slice(pe, pEnd);
    const sEnd = b.indexOf('</div>\n  </div>\n  </div>\n</div>\n</main>');
    const series = b.slice(si + '<div class="card-grid s-grid">'.length, sEnd);
    B.cards = posts.split(/(?=<article class="card" data-card)/).filter(Boolean).map((c, ci0, arr) => { const nb = ci0 > 0 && !arr[ci0 - 1].endsWith('\n'); c = c.replace(/\n$/, '');
      const m2 = c.split('href="' + pfx).join('href="PFX').match(cardRe);
      if (!m2) throw new Error(key + ' kartu: ' + c.slice(0, 300));
      return { ...(nb ? { nb: 1 } : {}), cat: m2[1], level: m2[2], tags: m2[3], text: m2[4], slug: m2[6], media: m2[8].split('src="' + pfx).join('src="PFX').split('srcset="' + pfx).join('srcset="PFX'), catLabel: m2[9], sTag: m2[10] ? { title: m2[10], label: m2[11], href: (c.match(/class="s-tag" href="([^"]*)"/) || [])[1] } : null, title: m2[12], desc: m2[13], out: m2[14], lv: +m2[15], lvTitle: m2[16], lvLabel: m2[17], min: +m2[18], date: m2[19], dateLabel: m2[20] };
    });
    B.cards.forEach((c) => {
      const d = IX.derive(c.slug, B.lang, articles, seriesOf);
      for (const k of ['title', 'desc', 'min', 'date', 'dateLabel']) if (String(c[k]) === String(d[k])) delete c[k];
      if (c.sTag && d.sTag && c.sTag.label === d.sTag.label && c.sTag.title === d.sTag.title && c.sTag.href.endsWith(d.sTag.slug + '/' + B.lang + '/')) delete c.sTag;
      else if (c.sTag) c.sTag = { title: c.sTag.title, label: c.sTag.label, slug: c.sTag.href.replace(/^(\.\.?\/)/, '').replace(/\/(id|en)\/$/, '') };
      else if (d.sTag) c.sTag = null; else delete c.sTag;
      delete c.lvLabel; delete c.lvTitle;
    });
    B.empty = empty;
    B.serials = series.split('<article class="card s-card">').slice(1).map((c) => {
      c = c.replace(new RegExp('(href|src|srcset)="' + pfx.replace('.', '\\.'), 'g'), '$1="PFX').replace(/ ([\w./-]+\.webp\S*) (\d+w)/g, ' $1 $2');
      const ci = c.indexOf('<div class="sa-ctrl">'); const slides = [...c.slice(0, ci).matchAll(slideRe)];
      if (!slides.length || c.slice(0, ci).replace(/<section[^>]*><div class="sa-track" id="([^"]*)" tabindex="0">/, '').replace(slideRe, '').replace('</div>', '') !== '') throw new Error(key + ' serial slides tak cocok');
      const trk = c.match(/aria-label="([^"]*)" data-dot="([^"]*)"><div class="sa-track" id="([^"]*)"/);
      const ctrl = c.slice(ci);
      const m3 = ctrl.match(/aria-label="([^"]*)">&#8592;.*?aria-label="([^"]*)">&#8594;<\/button><\/div><\/section><div class="card-body"><div class="card-top"><span class="cat">([^<]*)<\/span><\/div><h3><a href="PFX([^/]+)\/(?:id|en)\/">(.*?)<\/a><\/h3><p>(.*?)<\/p><p class="s-meta">(\d+) (\S+), (\d+) (\S+)<\/p><div class="s-bar" role="img" aria-label="([^"]*)"><span style="width:([\d.]+)%"><\/span><\/div><p><a class="btn btn-dark" href="[^"]*">([^<]*)<\/a><\/p><\/div><\/article>/);
      if (!m3) throw new Error(key + ' serial ctrl ' + ctrl.slice(0, 600));
      return { aria: trk[1], dot: trk[2], id: trk[3], prev: m3[1], next: m3[2], cat: m3[3], slug: m3[4], title: m3[5], desc: m3[6], units: [m3[8], m3[10]], barAria: m3[11], width: m3[12], btn: m3[13],
        slides: slides.map((s) => ({ aria: s[1], slug: s[2], media: s[3], code: s[4], badge: s[5], title: s[6] })), total: +m3[7], pub: +m3[9], _m: m3[11], _w: m3[12] };
    });
    B.serials.forEach((x) => { const S = seriesList.find((q) => q.slug === x.slug); const tot = S.total || S.articles.length; if (x.total === tot && x.pub === S.articles.length) { delete x.total; delete x.pub; } delete x.units; delete x.barAria; delete x.width; delete x._m; delete x._w; x.slides.forEach((q, i) => { const T = IX.T[B.lang]; if (q.aria === (i + 1) + ' ' + T.part[1] + ' ' + x.slides.length + ': ' + q.code + ' ' + q.title + ', ' + q.badge) delete q.aria; }); });
    // kerangka: posts/series diganti penanda, angka diganti token
    let t = b.slice(0, pi + '<div class="card-grid">'.length) + '\u0001POSTS\u0001' + b.slice(pe + 0, pe) + '\u0001EMPTY\u0001' + b.slice(pEnd, si + '<div class="card-grid s-grid">'.length) + '\u0001SERIES\u0001' + b.slice(sEnd);
    t = t.replace(/(<p class="kicker">\/\/ )(\d+)( [^<]*? · )(\d+)( )/, '$1{{posts}}$3{{groups}}$5')
      .replace(/(<strong>)\d+(<\/strong>)/, '$1{{shown}}$2')
      .replace(/(<span>(?:Tulisan|Posts)<\/span><b>)\d+(<\/b>)/, '$1{{posts}}$2').replace(/(<span>Serial<\/span><b>)\d+(<\/b>)/, '$1{{series}}$2');
    B.chips = [...t.matchAll(/<button type="button" class="chip" data-cat="([^"]*)" aria-pressed="(true|false)">(.*?) <b>(\d+)<\/b><\/button>/g)].map((x) => ({ cat: x[1], pressed: x[2], label: x[3], n: +x[4] }));
    t = t.replace(/<button type="button" class="chip" data-cat="[^"]*" aria-pressed="(?:true|false)">.*? <b>\d+<\/b><\/button>/g, '\u0002CHIP\u0002');
    B.shell = part(t.replace(/\u0002CHIP\u0002/g, '\u0002'), 'ixb'); B.pressed = B.chips.map((x) => x.pressed);
    return B;
  });
  // ld ItemList dan kepala: hitung jumlah item dari data
  P.ld = (head.match(/<script type="application\/ld\+json">(.*)<\/script>/) || [])[1];
  out.pages[key] = P;
}
fs.writeFileSync(path.join(SRC, 'site', 'index-live.json'), JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out.pages).map((k) => k + ':' + out.pages[k].blocks.map((b) => b.cards.length + '/' + b.serials.length).join(',')).join(' '));
