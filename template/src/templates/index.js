'use strict';
// Halaman indeks blog (root, id, en), live. Data: src/site/index-live.json (metadata kartu dan teks per bahasa); judul, deskripsi, menit baca,
// tanggal, label serial, hitungan, dan JSON-LD ItemList diturunkan dari data artikel dan src/series.json. Nilai yang berbeda disimpan sebagai `ov`.
const fs = require('fs'); const path = require('path');
const SITE = 'https://punokawan.github.io/febriwidyo/';
const P_ = (n) => fs.readFileSync(path.join(__dirname, '..', 'partials', n.slice(1)), 'utf8');
const T = {
  id: { lv: ['', 'Pemula', 'Menengah', 'Lanjut'], lvT: 'Tingkat', min: 'menit baca', ser: 'Serial', part: ['Bagian', 'dari'], mon: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], units: ['bagian', 'terbit'], sAria: 'Kemajuan serial' },
  en: { lv: ['', 'Beginner', 'Intermediate', 'Advanced'], lvT: 'Level', min: 'min read', ser: 'Series', part: ['Part', 'of'], mon: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], units: ['parts', 'published'], sAria: 'Series progress' },
};
const edOf = (a, l) => { const e = a.editions; return ((e.page && e.page[l]) || (e.root && e.root[l]) || {}); };
function dateLabel(iso, l) { const [y, m, d] = iso.split('-'); return l === 'id' ? (+d) + ' ' + T.id.mon[m - 1] + ' ' + y : T.en.mon[m - 1] + ' ' + (+d) + ', ' + y; }
// Nilai kartu yang dapat diturunkan dari data artikel dan seri.
function derive(slug, l, articles, seriesOf) {
  const a = articles[slug]; const e = edOf(a, l); const t = T[l]; const s = seriesOf(slug); const o = {};
  o.title = e.title; o.desc = e.desc; o.min = e.readMin; o.date = a.date; o.dateLabel = dateLabel(a.date, l);
  if (s) { const i = s.articles.indexOf(slug) + 1; const n = s.total || s.articles.length; o.sTag = { label: t.ser + ' ' + s.letter + ' · ' + i + '/' + n, title: t.part[0] + ' ' + i + ' ' + t.part[1] + ' ' + n + ', ' + t.ser + ' ' + s.letter, slug: s.slug }; }
  return o;
}
const card = (c, l, pfx, d) => {
  const t = T[l]; const f = (k) => (c[k] !== undefined ? c[k] : d[k]);
  const lvl = c.lv; const st = c.sTag === undefined ? d.sTag : c.sTag;
  return '<article class="card" data-card data-cat="' + c.cat + '" data-level="' + c.level + '" data-tags="' + c.tags + '" data-text="' + c.text + '"><a class="card-media" href="' + pfx + c.slug + '/' + l + '/" tabindex="-1" aria-hidden="true">' + c.media.split('PFX').join(pfx) + '</a><div class="card-body"><div class="card-top"><span class="cat">' + c.catLabel + '</span>' +
    (st ? '<a class="s-tag" href="' + pfx + st.slug + '/' + l + '/" title="' + st.title + '">' + st.label + '</a>' : '') + '</div><h3><a href="' + pfx + c.slug + '/' + l + '/">' + f('title') + '</a></h3><p>' + f('desc') + '</p><p class="card-out">' + c.out + '</p><p class="meta-line"><span class="lvl lv-' + lvl + '" title="' + t.lvT + ': ' + t.lv[lvl] + '"><b aria-hidden="true"><i></i><i></i><i></i></b>' + t.lv[lvl] + '</span><span>·</span><span>' + f('min') + ' ' + t.min + '</span><time datetime="' + f('date') + '" class="ml-date">' + f('dateLabel') + '</time></p></div></article>';
};
function serial(s, l, pfx, seriesList, articles) {
  const t = T[l]; const S = seriesList.find((x) => x.slug === s.slug); const total = s.total !== undefined ? s.total : (S.total || S.articles.length); const pub = S.articles.length;
  const n = S.articles.length + 1;
  const sl = s.slides.map((x, i) => '<div class="sa-slide" role="group" aria-roledescription="' + (l === 'id' ? 'lembar' : 'slide') + '" aria-label="' + (x.aria !== undefined ? x.aria.replace(/^(\d+ (?:of|dari) )\d+/, '$1' + s.slides.length) : (i + 1) + ' ' + t.part[1] + ' ' + s.slides.length + ': ' + x.code + ' ' + x.title + ', ' + x.badge) + '"><a class="sa-card" href="' + pfx + x.slug + '/' + l + '/"><span class="sa-media">' + x.media.split('PFX').join(pfx) + '</span><span class="sa-cap"><span class="sa-row"><span class="sa-code">' + x.code + '</span><span class="sa-badge is-live">' + x.badge + '</span></span><span class="sa-title">' + x.title + '</span></span></a></div>').join('');
  const w = pub >= total ? '100' : (Math.round(pub / total * 1000) / 10).toString();
  const meta = total + ' ' + (l === 'en' && total === 1 ? 'part' : t.units[0]) + ', ' + pub + ' ' + t.units[1];
  return '<article class="card s-card"><section class="sa sa-compact" aria-roledescription="' + (l === 'id' ? 'korsel' : 'carousel') + '" aria-label="' + s.aria + '" data-dot="' + s.dot + '"><div class="sa-track" id="' + s.id + '" tabindex="0">' + sl + '</div><div class="sa-ctrl"><button type="button" class="sa-btn sa-prev" aria-controls="' + s.id + '" aria-label="' + s.prev + '">&#8592;</button><div class="sa-dots"></div><span class="sa-status" aria-live="polite"></span><button type="button" class="sa-btn sa-next" aria-controls="' + s.id + '" aria-label="' + s.next + '">&#8594;</button></div></section><div class="card-body"><div class="card-top"><span class="cat">' + s.cat + '</span></div><h3><a href="' + pfx + s.slug + '/' + l + '/">' + s.title + '</a></h3><p>' + s.desc + '</p><p class="s-meta">' + meta + '</p><div class="s-bar" role="img" aria-label="' + t.sAria + ': ' + meta + '"><span style="width:' + w + '%"></span></div><p><a class="btn btn-dark" href="' + pfx + s.slug + '/' + l + '/">' + s.btn + '</a></p></div></article>';
}
function render(D, key, ctx) {
  const { articles, seriesOf, seriesList, cmp } = ctx; const P = D.pages[key]; const pfx = key === 'root' ? './' : '../';
  const counts = {};
  // Hanya artikel dan serial yang ada di data (status published) yang tampil; kartu terbaru dulu, slide mengikuti urutan serial.
  const blocks = P.blocks.map((B0) => {
    const B = { ...B0, cards: B0.cards.filter((c) => articles[c.slug]).sort((x, y) => cmp(x.slug, y.slug)), serials: B0.serials.filter((s) => seriesList.some((q) => q.slug === s.slug)).map((s) => ({ ...s, slides: s.slides.filter((x) => articles[x.slug] || seriesList.some((q) => q.slug === x.slug)) })) };
    const l = B.lang;
    const cards = B.cards.map((c) => card(c, l, pfx, derive(c.slug, l, articles, seriesOf)));
    const cats = {}; B.cards.forEach((c) => { cats[c.cat] = (cats[c.cat] || 0) + 1; });
    const chips = B.chips.map((x, i) => '<button type="button" class="chip" data-cat="' + x.cat + '" aria-pressed="' + B.pressed[i] + '">' + x.label + ' <b>' + (x.cat === '' ? B.cards.length : cats[x.cat] || 0) + '</b></button>').join('\u0003');
    let ci = 0; let t = P_(B.shell).replace(/\u0002/g, () => chips.split('\u0003')[ci++]);
    const nSer = B.serials.length;
    t = t.replace(/{{posts}}/g, B.cards.length).replace(/{{groups}}/g, Object.keys(cats).length).replace(/{{shown}}/g, B.cards.length).replace(/{{series}}/g, nSer)
      .replace('\u0001POSTS\u0001', cards.map((c, i) => (i && !B.cards[i].nb ? '\n' : '') + c).join('')).replace('\u0001EMPTY\u0001', B.empty).replace('\u0001SERIES\u0001', B.serials.map((s) => serial(s, l, pfx, seriesList, articles)).join(''));
    counts[l] = B.cards.map((c) => ({ slug: c.slug, title: c.title !== undefined ? c.title : derive(c.slug, l, articles, seriesOf).title }));
    return t;
  });
  let head = P_(P.head);
  if (P.ldBase) { const ld = JSON.parse(P.ldBase); const L = P.blocks[0].lang; ld.mainEntity = { '@type': 'ItemList', numberOfItems: counts[L].length, itemListElement: counts[L].map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + 'blog/' + c.slug + '/' + L + '/', name: c.name !== undefined ? c.name : c.title })) }; head = head.replace('{{LD}}', JSON.stringify(ld)); }
  return head + '</head><body>\n' + blocks.join('') + P_(P.afterBlocks);
}
// Pratinjau: teks "x bagian, y terbit, z draf pratinjau, w usulan" dan lebar bar dari total seri (series.json) dan status bagian.
function pvMeta(S, cnt, l) {
  const t = T[l]; const id = l === 'id'; const n = S.total;
  let m;
  if (!cnt.live && !cnt.draft) m = n + ' ' + t.units[0] + (id ? ', usulan, menunggu persetujuan' : ', proposal, awaiting approval');
  else m = [n + ' ' + t.units[0], cnt.live && cnt.live + ' ' + t.units[1], cnt.draft && cnt.draft + (id ? ' draf pratinjau' : cnt.draft === 1 ? ' preview draft' : ' preview drafts'), cnt.prop && cnt.prop + (id ? ' usulan' : cnt.prop === 1 ? ' proposal' : ' proposals')].filter(Boolean).join(', ');
  const k = cnt.live || cnt.draft; const w = !k ? null : k >= n ? '100' : (Math.round(k / n * 1000) / 10).toString();
  return { meta: m, width: w };
}
const pvCount = (B) => { const c = { live: 0, draft: 0, prop: 0 }; B.cards.forEach((x) => c[x.v]++); return c; };
// Indeks pratinjau: data src/site/index-preview.json (kartu dan serial sebagai HTML ber-token). Token: \u0005 label serial, \u0006T/D judul dan deskripsi,
// \u0007M/W/N teks meta, lebar bar, jumlah bagian.
function renderPv(D, key, ctx) {
  const { articles, seriesList } = ctx; const P = D.pages[key]; const pfx = key === 'root' ? './' : '../';
  const blocks = P.blocks.map((B) => {
    const l = B.lang; const t = T[l]; const cnt = pvCount(B);
    const cards = B.cards.map((c) => {
      let h = c.h;
      if (c.s) { const S = seriesList.find((x) => x.slug === c.s.slug); h = h.replace('\u0005', '<a class="s-tag" href="PFX' + S.slug + '/' + l + '/" title="' + t.part[0] + ' ' + c.s.n + ' ' + t.part[1] + ' ' + S.total + ', ' + t.ser + ' ' + S.letter + (c.s.t ? ' · ' + S.title[l] : '') + '">' + t.ser + ' ' + S.letter + ' · ' + c.s.n + '/' + S.total + '</a>'); }
      if (h.includes('\u0006')) { const sl = h.match(/<h3><a href="PFX([^"/]+)\//)[1]; const e = articles[sl].editions; const ed = (e.page && e.page[l]) || (e.root && e.root[l]); h = h.replace('\u0006T', ed.title).replace('\u0006D', ed.desc); }
      return h.split('PFX').join(pfx);
    });
    const cats = {}; B.cards.forEach((c) => { cats[c.cat] = (cats[c.cat] || 0) + 1; });
    const chips = B.chips.map((x) => '<button type="button" class="chip" data-cat="' + x.cat + '" aria-pressed="' + x.pressed + '">' + x.label + ' <b>' + (x.cat === '' ? B.cards.length : cats[x.cat] || 0) + '</b></button>');
    let ci = 0; let s = P_(B.shell).replace(/\u0002/g, () => chips[ci++]);
    const ser = B.serials.map((x) => { const S = seriesList.find((q) => q.slug === x.slug); const sl = x.h.slice(0, x.h.indexOf('<div class="sa-ctrl">')); const c2 = { live: 0, draft: 0, prop: 0 }; [...sl.matchAll(/<span class="sa-badge is-(live|draft|prop)">/g)].slice(1).forEach((q) => c2[q[1]]++); const d = pvMeta(S, c2, l);
      return x.h.replace(/\u0007M/g, d.meta).replace('\u0007W', d.width).replace('\u0007N', S.total + ' ' + t.units[0]).split('PFX').join(pfx); });
    s = s.replace(/{{pub}}/g, cnt.live).replace('{{draft}}', cnt.draft).replace('{{prop}}', cnt.prop).replace(/{{posts}}/g, B.cards.length).replace(/{{series}}/g, B.serials.length)
      .replace('\u0001POSTS\u0001', cards.map((c, i) => (i && !B.cards[i].nb ? '\n' : '') + c).join('')).replace('\u0001EMPTY\u0001', B.empty).replace('\u0001SERIES\u0001', ser.join(''));
    return s;
  });
  const L = P.blocks[0].lang; const live = P.blocks[0].cards.filter((c) => c.v === 'live');
  let head = P_(P.head); if (P.ldBase) { const ld = JSON.parse(P.ldBase); ld.mainEntity = { '@type': 'ItemList', numberOfItems: live.length, itemListElement: live.map((c, i) => { const sl = c.h.match(/<h3><a href="PFX([^"/]+)\//)[1]; const e = articles[sl].editions; const ed = (e.page && e.page[L]) || (e.root && e.root[L]); return { '@type': 'ListItem', position: i + 1, url: SITE + 'preview/blog/' + sl + '/' + L + '/', name: ed.title }; }) }; head = head.replace('{{LD}}', JSON.stringify(ld)); }
  return head + '</head><body>\n' + (P.pre ? P_(P.pre) : '') + blocks.join('') + P_(P.afterBlocks);
}
module.exports = { render, derive, T, pvMeta, renderPv };
