'use strict';
// Build: data/ + main/ menjadi halaman statis. Pakai: node tools/build.js [--out <folder>] [--data <folder>]
// Tanpa dependensi, tanpa tanda waktu: dua kali build menghasilkan berkas yang sama persis.
const fs = require('fs');
const path = require('path');
const md = require('../main/lib/md.js');
const { webpSize, numWord } = require('../main/lib/util.js');
const faqEntities = require('../main/components/faq.js').faqEntities;
const blogContent = require('../main/layouts/blog-content.js');
const seriesContent = require('../main/layouts/series-content.js');
const posts = require('../main/layouts/posts.js');
const startHere = require('../main/layouts/start-here.js');
const glossary = require('../main/layouts/glossary.js');
const redirect = require('../main/layouts/redirect.js');
const moved = require('../main/layouts/moved.js');
const checkGlosarium = require('./glosarium.js');
const { feed, sitemap } = require('../main/layouts/feed.js');
const { fill } = require('../main/lib/util.js');

const ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? path.resolve(process.argv[i + 1]) : d; };
// Keluaran bawaan: out/blog (live) atau out/preview/blog (--preview)
const OUT = arg('--out', path.join(ROOT, '..', '..', 'out', ...(process.argv.includes('--preview') ? ['preview', 'blog'] : ['blog'])));
const DATA = arg('--data', path.join(ROOT, 'data'));
const MAIN = path.join(ROOT, 'main');
const LANGS = ['id', 'en'];
// --preview: artikel draft ikut dibangun (dengan banner dan lencana Draf). Tanpa itu, draft tidak dibangun sama sekali.
const PREVIEW = process.argv.includes('--preview');

const readJson = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
function write(file, text) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); }

function load() {
  const site = readJson(path.join(DATA, 'site.json'));
  const series = fs.readdirSync(path.join(DATA, 'series')).sort().map((l) => {
    const s = readJson(path.join(DATA, 'series', l, 'series.json'));
    s.dir = path.join(DATA, 'series', l);
    // pv: teks dan sampul khusus pratinjau (hanya dipakai dengan --preview), mis. seri yang sebagian sudah terbit
    if (PREVIEW && s.pv) { for (const l of LANGS) s.text[l] = Object.assign({}, s.text[l], s.pv.text[l]); s.pageCover = s.pv.pageCover; if (s.pv.head) s.head = s.pv.head; }
    delete s.pv;
    return s;
  });
  const articles = {};
  const drafts = new Set();
  const addArticle = (slug, ser) => {
    const dir = path.join(DATA, 'contents', slug);
    const meta = readJson(path.join(dir, 'meta.json'));
    // satu-satunya tempat status disaring: draft dan usulan tidak masuk ser.articles, jadi tidak ada di kartu, rute, slide, pager, penomoran, dan JSON-LD
    if (!['published', 'draft', 'proposal'].includes(meta.status)) throw new Error(slug + ': status harus published, draft, atau proposal');
    if (meta.status !== 'published' && !PREVIEW) { drafts.add(slug); return false; }
    const art = { slug, dir, meta, text: {}, ast: {}, head: {}, faqLd: {}, proposal: meta.status === 'proposal' };
    if (art.proposal) {
      // usulan: hanya kartu dan rute, tanpa halaman
      for (const l of LANGS) art.text[l] = { title: meta.title[l] };
      articles[slug] = art;
      return true;
    }
    for (const l of LANGS) {
      const parsed = md.parse(fs.readFileSync(path.join(dir, l + '.md'), 'utf8'));
      art.text[l] = parsed.front;
      art.ast[l] = parsed;
      const f = parsed.front;
      art.head[l] = { title: f.headTitle || f.title, desc: f.headDesc || f.lead, ogAlt: f.ogAlt || f.heroAlt };
      const faqBox = parsed.blocks.find((b) => b.type === 'box' && b.name === 'faq');
      const nested = faqBox || findFaq(parsed.blocks);
      art.faqLd[l] = { '@type': 'FAQPage', inLanguage: l, mainEntity: faqEntities(nested.blocks[0].items) };
    }
    articles[slug] = art;
    return true;
  };
  for (const ser of series) {
    ser.articles = ser.articles.filter((slug) => addArticle(slug, ser));
    // usulan atau draft yang sudah jadi artikel tidak lagi dobel sebagai "segera"
    if (PREVIEW && ser.soon) ser.soon = ser.soon.filter((x) => !ser.articles.some((s) => articles[s].meta.code === x.code));
  }
  // artikel tanpa seri
  for (const slug of fs.readdirSync(path.join(DATA, 'contents')).sort()) {
    if (articles[slug] || drafts.has(slug)) continue;
    const meta = readJson(path.join(DATA, 'contents', slug, 'meta.json'));
    if (meta.standalone) addArticle(slug, null);
  }
  // seri tanpa satu pun artikel yang dibangun tidak ikut (mis. seri baru yang masih draft di build tanpa --preview)
  const keep = series.filter((s) => s.articles.length);
  series.length = 0;
  keep.forEach((s) => series.push(s));
  // penanda di teks seri yang ikut status: {N} = jumlah bagian sebagai kata (Delapan, Eight), {code:<slug>} = kode artikel itu (SD3, A6)
  const codeOf = (slug) => {
    const s = series.find((x) => x.articles.includes(slug));
    if (!s) throw new Error('{code:' + slug + '}: artikel tidak terbit atau tidak ada di seri');
    return articles[slug].meta.code || s.codePrefix + (s.articles.indexOf(slug) + 1);
  };
  const mark = (v, ser, l) => (typeof v === 'string' ? v.replace(/\{N\}/g, () => numWord(ser.total || ser.articles.length, l)).replace(/\{code:([\w-]+)\}/g, (m, slug) => codeOf(slug))
    : Array.isArray(v) ? v.map((x) => mark(x, ser, l)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, mark(x, ser, l)])) : v);
  for (const ser of series) for (const l of LANGS) ser.text[l] = mark(ser.text[l], ser, l);
  const index = readJson(path.join(DATA, 'index.json'));
  // pratinjau: indeks memuat juga draft dan usulan (urutan, seri, kategori, dan teks tambahan di index.pv)
  const pv = index.pv; delete index.pv;
  if (PREVIEW && pv) {
    index.order = pv.order; index.seriesOrder = pv.seriesOrder; index.cats = index.cats.concat(pv.cats);
    for (const l of LANGS) index.text[l] = Object.assign({}, index.text[l], pv.text[l]);
  }
  index.order = index.order.filter((s) => articles[s]);
  // artikel yang baru terbit tanpa baris idx: kartu Posts diturunkan dari sc (sama dengan kartu draf), tanpa tag pencarian
  for (const a of Object.values(articles)) {
    const m = a.meta;
    if (m.status !== 'published' || m.idx || !m.sc) continue;
    const cat = index.cats.find((c) => c.id === m.sc.cat.id);
    if (!cat) throw new Error(a.slug + ': kategori "' + m.sc.cat.id + '" tidak ada di data/index.json (cats)');
    m.idx = { cat: cat.key, level: typeof m.sc.lvl === 'string' ? m.sc.lvl : index.levels[m.sc.lvl.n - 1].key, tags: '', out: m.sc.out };
  }
  // seri yang baru punya artikel terbit: masuk ke tab Serial menurut urutan huruf, seri yang sudah terdaftar tidak berubah
  for (const ser of series) {
    if (index.seriesOrder.includes(ser.letter)) continue;
    const at = index.seriesOrder.findIndex((l) => l > ser.letter);
    index.seriesOrder.splice(at < 0 ? index.seriesOrder.length : at, 0, ser.letter);
  }
  // artikel terbit yang belum ada di urutan Posts: masuk menurut tanggal (terbaru di atas), daftar yang sudah ada tidak berubah
  for (const slug of Object.keys(articles)) {
    if (articles[slug].meta.status !== 'published' || index.order.includes(slug)) continue;
    const at = index.order.findIndex((o) => articles[o].meta.date <= articles[slug].meta.date);
    index.order.splice(at < 0 ? index.order.length : at, 0, slug);
  }
  return { site, series, articles, drafts, index, glossary: readJson(path.join(DATA, 'glosarium.json')), start: readJson(path.join(DATA, 'start-here.json')) };
}
function findFaq(blocks) {
  for (const b of blocks) {
    if (b.type === 'box' && b.name === 'faq') return b;
    if (b.blocks) { const r = findFaq(b.blocks); if (r) return r; }
  }
  throw new Error('artikel tanpa :::faq');
}

function makeCtx({ site, series, articles, drafts, index, glossary, start }) {
  const ctx = {
    site, series, articles, index, glossary, start, page: 'id', up: '../../',
    article: (slug) => { if (!articles[slug]) throw new Error('artikel di luar pilot atau draft: ' + slug); return articles[slug]; },
    // daftar rekomendasi boleh memuat draft: dilewati. Tautan langsung di isi artikel ke draft tidak boleh (tautan mati): galat
    visible: (slug) => !drafts.has(slug) && !(articles[slug] && articles[slug].proposal),
    isDraft: (slug) => articles[slug].meta.status !== 'published',
    preview: PREVIEW,
    // tautan "Blog" di navigasi dan breadcrumb: indeks pratinjau bila --preview, selain itu blog live
    blogHome: PREVIEW ? site.previewBlogUrl : site.blogUrl,
    badge: (slug, L) => site.ui[L][articles[slug].meta.status === 'published' ? 'published' : articles[slug].meta.status],
    seriesOf: (slug) => series.find((s) => s.articles.includes(slug)),
    seriesByLetter: (l) => series.find((s) => s.letter === l),
    code: (slug) => { const s = ctx.seriesOf(slug); return articles[slug].meta.code || (s ? s.codePrefix + (s.articles.indexOf(slug) + 1) : ''); },
    total: (ser) => ser.total || ser.articles.length,
    // artikel di pilot: tautan ke halaman pilot; di luar pilot: halaman live
    pageHref: (slug, lang) => (drafts.has(slug) ? ctx.article(slug) : articles[slug] || series.some((s) => s.slug === slug) ? ctx.up + slug + '/' + lang + '/' : site.blogUrl + slug + '/' + lang + '/'),
    seriesHref: (ser, lang) => ctx.up + ser.slug + '/' + lang + '/',
    // artikel yang memuat istilah (meta.glosarium), urutan seri lalu bagian; live hanya terbit, --preview terbit dan draf
    glossaryUsed: (key) => Object.keys(articles).filter((s) => !articles[s].proposal && (articles[s].meta.glosarium || []).includes(key)),
    imageDir: (slug) => ctx.up + slug + '/',
    // 800 (bawaan) atau 640 (kartu seri); false bila gambar tunggal
    hasVariants: (slug, base) => (fs.existsSync(path.join(articles[slug].dir, base + '-800.webp')) ? 800 : fs.existsSync(path.join(articles[slug].dir, base + '-640.webp')) ? 640 : false),
    imageSize: (slug, file) => webpSize(path.join(articles[slug].dir, file)),
  };
  ctx.mdHooks = {
    link: (u, L) => {
      let m;
      if ((m = /^slug:([\w-]+)$/.exec(u))) return ctx.pageHref(m[1], ctx.page);
      if ((m = /^slug:([\w-]+)\/glosarium$/.exec(u))) return site.blogUrl + m[1] + '/glosarium/' + ctx.page + '/';
      if (u[0] === '#') return '#' + L + '-' + u.slice(1);
      return u;
    },
    forLang: (L) => ({ link: (u) => ctx.mdHooks.link(u, L) }),
  };
  return ctx;
}

function build() {
  const g = checkGlosarium(DATA, PREVIEW);
  g.warnings.forEach((w) => console.log('PERINGATAN glosarium: ' + w));
  if (g.errors.length) { g.errors.forEach((e) => console.error('GAGAL glosarium: ' + e)); process.exit(1); }
  const d = load();
  const ctx = makeCtx(d);
  fs.rmSync(OUT, { recursive: true, force: true });
  const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;
  const S = d.site;
  for (const slug of Object.keys(d.articles).sort()) {
    if (only && slug !== only) continue;
    const art = d.articles[slug];
    if (!art.proposal) for (const l of LANGS) write(path.join(OUT, slug, l, 'index.html'), blogContent(ctx, art, l));
    fs.mkdirSync(path.join(OUT, slug), { recursive: true });
    for (const f of fs.readdirSync(art.dir).sort()) if (f.endsWith('.webp')) fs.copyFileSync(path.join(art.dir, f), path.join(OUT, slug, f));
    if (art.proposal) continue;
    // edisi akar: hanya pengalihan ke id/
    const h = art.head.en;
    write(path.join(OUT, slug, 'index.html'), redirect(ctx, { title: h.title, desc: h.desc, rootUrl: S.blogUrl + slug + '/', idUrl: S.blogUrl + slug + '/id/', ogType: 'article', image: S.blogUrl + slug + '/' + art.meta.seo.ogImage, imageAlt: h.ogAlt, twImage: S.blogUrl + slug + '/' + art.meta.seo.twitterImage }));
  }
  for (const ser of d.series) {
    if (only) continue;
    for (const l of LANGS) write(path.join(OUT, ser.slug, l, 'index.html'), seriesContent(ctx, ser, l));
    const h = ser.head.en;
    write(path.join(OUT, ser.slug, 'index.html'), redirect(ctx, { title: h.title, desc: fill(h.desc, { n: ctx.total(ser), m: ser.articles.length }), rootUrl: S.blogUrl + ser.slug + '/', idUrl: S.blogUrl + ser.slug + '/id/', ogType: 'website', image: S.blogUrl + ser.ogImage }));
    const used = [ser.cover, ser.indexCover && ser.indexCover.base].concat(ser.articles.map((s) => d.articles[s].meta.slide && d.articles[s].meta.slide.img)).filter(Boolean);
    const img = path.join(ser.dir, 'img');
    for (const f of fs.existsSync(img) ? fs.readdirSync(img).sort().filter((n) => used.some((u) => n.startsWith(u + '-'))) : []) {
      const shared = ser.indexCover && f.startsWith(ser.indexCover.base + '-') && ser.indexCover.dir.indexOf(ser.slug) < 0;
      const to = shared ? path.join(OUT, ser.indexCover.dir) : path.join(OUT, ser.slug, 'slides');
      fs.mkdirSync(to, { recursive: true });
      fs.copyFileSync(path.join(img, f), path.join(to, f));
    }
    if (ser.pageCover) {
      const to = path.join(OUT, ser.pageCover.dir);
      fs.mkdirSync(to, { recursive: true });
      for (const f of fs.readdirSync(path.join(ser.dir, 'img')).sort()) if (f.startsWith(ser.pageCover.base + '-')) fs.copyFileSync(path.join(ser.dir, 'img', f), path.join(to, f));
    }
    // glosarium Serial A pindah ke glosarium bersama: halaman pengalih
    if (ser.glossary) {
      write(path.join(OUT, ser.slug, 'glosarium', 'index.html'), moved(ctx, 'id', 2));
      for (const l of LANGS) write(path.join(OUT, ser.slug, 'glosarium', l, 'index.html'), moved(ctx, l, 3));
    }
  }
  if (!only) {
    for (const l of LANGS) {
      write(path.join(OUT, l, 'index.html'), posts(ctx, l));
      write(path.join(OUT, 'start-here', l, 'index.html'), startHere(ctx, l));
      write(path.join(OUT, 'glosarium', l, 'index.html'), glossary(ctx, l));
    }
    const ih = d.index.head.en;
    write(path.join(OUT, 'index.html'), redirect(ctx, { title: ih.title, desc: ih.desc, rootUrl: S.blogUrl, idUrl: S.blogUrl + 'id/', ogType: 'website', image: S.blogUrl + d.index.ogImage, imageAlt: ih.ogAlt }));
    fs.copyFileSync(path.join(DATA, 'glosarium', d.glossary.cover.file), (fs.mkdirSync(path.join(OUT, 'glosarium'), { recursive: true }), path.join(OUT, 'glosarium', d.glossary.cover.file)));
    write(path.join(OUT, 'feed.xml'), feed(ctx));
    write(path.join(OUT, 'sitemap-blog.xml'), sitemap(ctx));
  }
  // aset bersama: satu salinan
  const sc = path.join(MAIN, 'scripts');
  const js = ['lang', 'sec', 'share', 'copy', 'checklist', 'pm', 'slider', 'index', 'glossary'].concat(PREVIEW ? ['index-pv'] : []).map((n) => fs.readFileSync(path.join(sc, n + '.js'), 'utf8')).join('\n');
  write(path.join(OUT, 'assets', 'site.js'), js);
  fs.copyFileSync(path.join(MAIN, 'styles', 'site.css'), path.join(OUT, 'assets', 'site.css'));
  fs.copyFileSync(path.join(MAIN, 'styles', 'favicon-green.svg'), path.join(OUT, 'assets', 'favicon-green.svg'));
  // halaman alat pratinjau: review-konten dan series-roadmap dirakit dari data (hanya dengan --preview)
  if (PREVIEW) {
    write(path.join(OUT, 'review-konten', 'index.html'), require('../main/layouts/review.js')(ctx, readJson(path.join(DATA, 'preview', 'review-konten.json'))));
    write(path.join(OUT, 'series-roadmap', 'index.html'), require('../main/layouts/roadmap.js')(ctx, readJson(path.join(DATA, 'preview', 'series-roadmap.json'))));
  }
  if (PREVIEW) fs.copyFileSync(path.join(MAIN, 'styles', 'preview.css'), path.join(OUT, 'assets', 'preview.css'));
  // aset opsional per artikel (meta.assets), hanya yang dipakai
  for (const x of new Set(Object.values(d.articles).flatMap((a) => a.meta.assets || []))) {
    fs.copyFileSync(path.join(MAIN, 'styles', x + '.css'), path.join(OUT, 'assets', x + '.css'));
    fs.copyFileSync(path.join(sc, x + '.js'), path.join(OUT, 'assets', x + '.js'));
  }
  console.log('build selesai:', OUT);
}
build();
