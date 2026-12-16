'use strict';
// Build: data/ + main/ menjadi halaman statis. Pakai: node tools/build.js [--out <folder>] [--data <folder>]
// Tanpa dependensi, tanpa tanda waktu: dua kali build menghasilkan berkas yang sama persis.
const fs = require('fs');
const path = require('path');
const md = require('../main/lib/md.js');
const { webpSize } = require('../main/lib/util.js');
const faqEntities = require('../main/components/faq.js').faqEntities;
const blogContent = require('../main/layouts/blog-content.js');
const seriesContent = require('../main/layouts/series-content.js');
const posts = require('../main/layouts/posts.js');
const startHere = require('../main/layouts/start-here.js');
const glossary = require('../main/layouts/glossary.js');
const redirect = require('../main/layouts/redirect.js');
const moved = require('../main/layouts/moved.js');
const { feed, sitemap } = require('../main/layouts/feed.js');
const { fill } = require('../main/lib/util.js');

const ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? path.resolve(process.argv[i + 1]) : d; };
const OUT = arg('--out', path.join(ROOT, '..', '..', 'out', 'preview', 'formatting', 'blog'));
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
    return s;
  });
  const articles = {};
  const drafts = new Set();
  for (const ser of series) {
    const kept = [];
    for (const slug of ser.articles) {
      const dir = path.join(DATA, 'contents', slug);
      const meta = readJson(path.join(dir, 'meta.json'));
      // satu-satunya tempat status disaring: draft tidak masuk ser.articles, jadi tidak ada di kartu, rute, slide, pager, penomoran, dan JSON-LD
      if (meta.status !== 'published' && meta.status !== 'draft') throw new Error(slug + ': status harus draft atau published');
      if (meta.status === 'draft' && !PREVIEW) { drafts.add(slug); continue; }
      kept.push(slug);
      const art = { slug, dir, meta, text: {}, ast: {}, head: {}, faqLd: {} };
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
    }
    ser.articles = kept;
  }
  const index = readJson(path.join(DATA, 'index.json'));
  index.order = index.order.filter((s) => articles[s]);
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
    visible: (slug) => !drafts.has(slug),
    isDraft: (slug) => articles[slug].meta.status === 'draft',
    badge: (slug, L) => site.ui[L][articles[slug].meta.status === 'draft' ? 'draft' : 'published'],
    seriesOf: (slug) => series.find((s) => s.articles.includes(slug)),
    seriesByLetter: (l) => series.find((s) => s.letter === l),
    code: (slug) => { const s = ctx.seriesOf(slug); return articles[slug].meta.code || s.codePrefix + (s.articles.indexOf(slug) + 1); },
    total: (ser) => ser.total || ser.articles.length,
    // artikel di pilot: tautan ke halaman pilot; di luar pilot: halaman live
    pageHref: (slug, lang) => (drafts.has(slug) ? ctx.article(slug) : articles[slug] || series.some((s) => s.slug === slug) ? ctx.up + slug + '/' + lang + '/' : site.blogUrl + slug + '/' + lang + '/'),
    seriesHref: (ser, lang) => ctx.up + ser.slug + '/' + lang + '/',
    imageDir: (slug) => ctx.up + slug + '/',
    hasVariants: (slug, base) => fs.existsSync(path.join(articles[slug].dir, base + '-800.webp')),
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
  const d = load();
  const ctx = makeCtx(d);
  fs.rmSync(OUT, { recursive: true, force: true });
  const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;
  const S = d.site;
  for (const slug of Object.keys(d.articles).sort()) {
    if (only && slug !== only) continue;
    const art = d.articles[slug];
    for (const l of LANGS) write(path.join(OUT, slug, l, 'index.html'), blogContent(ctx, art, l));
    for (const f of fs.readdirSync(art.dir).sort()) if (f.endsWith('.webp')) fs.copyFileSync(path.join(art.dir, f), path.join(OUT, slug, f));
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
  const js = ['lang', 'sec', 'share', 'copy', 'checklist', 'pm', 'slider', 'index', 'glossary'].map((n) => fs.readFileSync(path.join(sc, n + '.js'), 'utf8')).join('\n');
  write(path.join(OUT, 'assets', 'site.js'), js);
  fs.copyFileSync(path.join(MAIN, 'styles', 'site.css'), path.join(OUT, 'assets', 'site.css'));
  fs.copyFileSync(path.join(MAIN, 'styles', 'favicon-green.svg'), path.join(OUT, 'assets', 'favicon-green.svg'));
  console.log('build selesai:', OUT);
}
build();
