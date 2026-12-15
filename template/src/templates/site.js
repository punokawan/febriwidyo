'use strict';
// Halaman situs di luar artikel/serial: feed RSS (dibuat dari data artikel). Data urutan dan override: src/site.json.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const HOST = 'https://punokawan.github.io/febriwidyo/blog/';
const date = (iso) => new Date(iso + 'T00:00:00Z').toUTCString();

function renderFeed(cfg, articles) {
  const items = [];
  for (const it of cfg.items) {
    const slug = typeof it === 'string' ? it : it.slug; const a = articles[slug];
    for (const l of ['en', 'id']) {
      const e = a.editions.page[l]; const url = HOST + slug + '/' + l + '/';
      const d = (it.desc && it.desc[l]) || e.desc;
      items.push('<item>\n<title>' + esc(e.title) + ' (' + l.toUpperCase() + ')</title>\n<link>' + url + '</link>\n<guid isPermaLink="true">' + url + '</guid>\n<pubDate>' + date(a.date) + '</pubDate>\n<description>' + esc(d) + '</description>\n</item>');
    }
  }
  return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n<title>Blog Febrianto Widyoutomo</title>\n<link>' + HOST + '</link>\n<atom:link href="' + HOST + 'feed.xml" rel="self" type="application/rss+xml" />\n<description>Practical notes on AI, future tech and the systems behind them, in English and Indonesian. / Catatan praktis tentang AI, future tech, dan sistem di baliknya.</description>\n<language>en</language>\n<lastBuildDate>' + cfg.lastBuildDate + '</lastBuildDate>\n' + items.join('\n') + '\n</channel>\n</rss>\n';
}
const LLMS = { en: 'Series A: From a secure VPS to AI agents (English)', id: 'Serial A: Dari VPS aman ke agent AI (Bahasa Indonesia)' };
function renderLlms(cfg, articles) {
  const sec = (l) => '## ' + LLMS[l] + '\n\n' + cfg.slugs.map((s) => { const e = articles[s].editions.page[l]; return '- [' + e.title + '](' + HOST + s + '/' + l + '/): ' + e.desc; }).join('\n') + '\n';
  return '# Blog Febrianto Widyoutomo\n\n> Practical, bilingual (English and Indonesian) notes on AI, future tech and the systems behind them, for AI beginners and builders. Every article page exists in English (/en/) and Indonesian (/id/). Facts are sourced and dated; model names, prices and quotas change quickly, so check the date on each article.\n\nAuthor: Febrianto Widyoutomo (https://punokawan.github.io/febriwidyo/)\nBlog: ' + HOST + '\nRSS: ' + HOST + 'feed.xml\n\n' + sec('en') + '\n' + sec('id');
}
// Glosarium Serial A sudah jadi glosarium bersama: halaman pengalih (root memakai bahasa id).
const MOVED = {
  id: { title: 'Glosarium sudah pindah', text: 'Glosarium Serial A kini menjadi glosarium bersama.', link: 'Buka glosarium bersama' },
  en: { title: 'The glossary has moved', text: 'The Series A glossary is now the shared glossary.', link: 'Open the shared glossary' },
};
function renderGlossaryMoved(ed) {
  const l = ed === 'en' ? 'en' : 'id'; const m = MOVED[l]; const to = (ed === 'root' ? '../../' : '../../../') + 'glosarium/' + l + '/';
  return '<!doctype html>\n<html lang="' + l + '"><head>\n<meta charset="utf-8" />\n<meta name="viewport" content="width=device-width, initial-scale=1" />\n<meta http-equiv="refresh" content="0; url=' + to + '" />\n<meta name="robots" content="noindex" />\n<link rel="canonical" href="' + HOST + 'glosarium/' + l + '/" />\n<title>' + m.title + ' | Febrianto Widyoutomo</title>\n</head><body>\n<p>' + m.text + ' <a href="' + to + '">' + m.link + '</a></p>\n</body></html>\n';
}
// Halaman "Mulai dari sini" (start-here): data di src/site/start-here.json (satu entri per live/preview dan bahasa).
const fs = require('fs'); const path = require('path');
const { SITE } = require('../../tools/lib');
const PV = require('../components/preview');
const P = (n) => fs.readFileSync(path.join(__dirname, '..', 'partials', n.slice(1)), 'utf8');
const LOC = { id: 'id_ID', en: 'en_US' };
function renderStartHere(D, l, preview, articles) {
  const ed = (preview ? 'preview/' : '') + 'blog/start-here/' + l + '/'; const url = SITE + ed;
  const other = l === 'id' ? 'en' : 'id';
  const slugs = D.levels.flatMap((v) => v.items.filter((i) => i.slug).map((i) => i));
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: D.title, url, inLanguage: l, description: D.desc, isPartOf: { '@type': 'Blog', name: 'Blog Febrianto Widyoutomo', url: SITE + 'blog/' }, author: { '@type': 'Person', name: 'Febrianto Widyoutomo', url: SITE }, mainEntity: { '@type': 'ItemList', itemListElement: slugs.map((i, n) => ({ '@type': 'ListItem', position: n + 1, url: SITE + (preview ? 'preview/' : '') + 'blog/' + i.slug + '/' + l + '/', name: i.t })) } };
  const swap = (s) => (preview && s === '@sh-97c811.html' ? '@sh-d4dbce.html' : s);
  const css = (a) => a.map((s) => P(swap(s))).join('');
  const pvHead = preview ? PV.head({ ed: {} }).join('\n') + '\n' : '';
  const alt = (x) => '<link rel="alternate" hreflang="' + x + '" href="' + SITE + (preview ? 'preview/' : '') + 'blog/start-here/' + x + '/" />\n';
  const head = '<!doctype html>\n<html lang="' + l + '"><head>\n<meta charset="utf-8" />\n' + (preview ? pvHead.split('\n').slice(0, 1).join('\n') + '\n' : '') + '<meta name="viewport" content="width=device-width, initial-scale=1" />\n<link rel="canonical" href="' + url + '" />\n' + alt('id') + alt('en') + alt('x-default').replace('hreflang="x-default" href="' + SITE + (preview ? 'preview/' : '') + 'blog/start-here/x-default/', 'hreflang="x-default" href="' + SITE + (preview ? 'preview/' : '') + 'blog/start-here/en/') +
    '<meta property="og:locale" content="' + LOC[l] + '" />\n<meta name="theme-color" content="#f7f4ec" />\n<title>' + D.title + '</title>\n<meta name="description" content="' + D.desc + '" />\n<link rel="icon" href="../../../favicon-green.svg" type="image/svg+xml" />\n<link rel="stylesheet" href="../../blog-v3.css" />\n' +
    (preview ? pvHead.split('\n').slice(1).join('\n') : '') + css(D.stylesA) +
    '<meta property="og:type" content="website" />\n<meta property="og:site_name" content="Febrianto Widyoutomo" />\n<meta property="og:title" content="' + D.title + '" />\n<meta property="og:description" content="' + D.desc + '" />\n<meta property="og:url" content="' + url + '" />\n<meta property="og:image" content="' + SITE + D.og + '" />\n<meta property="og:image:alt" content="' + D.ogAlt + '" />\n<meta name="twitter:card" content="summary_large_image" />\n<script type="application/ld+json">' + JSON.stringify(ld) + '</script>\n' + css(D.stylesB) + '</head><body>\n';
  const lvl = (v) => '<section class="sh-level" aria-labelledby="' + v.id + '"><h2 id="' + v.id + '">' + v.h + '</h2><p class="sh-desc">' + v.desc + '</p><p class="sh-why">' + v.why + '</p><ol class="sh-path">\n' + v.items.map((i, n) => '<li' + (i.draft ? ' class="sh-draft"' : '') + '><span class="sh-n">' + (n + 1) + '</span><span class="sh-body">' + (i.draft ? '<span>' + i.t + '</span>' : '<a href="../../' + i.slug + '/' + l + '/">' + i.t + '</a>') + '<span class="sh-badge' + (i.draft ? '' : ' is-pub') + '">' + i.badge + '</span></span></li>\n').join('') + '</ol></section>\n';
  const nav = D.nav;
  return head + (preview ? PV.bodyStart() : '') + '<div lang="' + l + '" data-language="' + l + '">\n<header class="site-header"><nav class="shell nav" aria-label="Primary navigation">\n  <a class="brand" href="' + SITE + '" aria-label="Febrianto Widyoutomo"><span class="brand-mark" aria-hidden="true">FW</span><strong>Febrianto Widyoutomo</strong></a>\n  <div class="nav-links"><a href="' + SITE + '#impact">' + nav[0] + '</a><a href="' + SITE + '#experience">' + nav[1] + '</a><a href="' + SITE + '#work">' + nav[2] + '</a><a href="../../' + l + '/">' + nav[3] + '</a><a href="' + SITE + '#contact">' + nav[4] + '</a></div>\n  <div class="lang-toggle" role="group" aria-label="Bahasa / Language">' + ['id', 'en'].map((x) => '<a href="' + (x === l ? './' : '../' + x + '/') + '" hreflang="' + x + '" lang="' + x + '" aria-current="' + (x === l) + '">' + x.toUpperCase() + '</a>').join('') + '</div>\n</nav></header>\n<main>\n<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">\n<div class="list-hero"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + SITE + '">' + D.crumb[0] + '</a><span aria-hidden="true">/</span><a href="../../' + l + '/">Blog</a><span aria-hidden="true">/</span><span>' + D.crumb[1] + '</span></nav><p class="kicker">' + D.kicker + '</p><h1>' + D.h1 + '</h1><p class="sub">' + D.sub + '</p></div>\n</div></section>\n<div class="shell">\n' + D.levels.map(lvl).join('') + '</div>\n</main>\n' + require('../components/footer').render({}, l, { preview }) + '</div>\n<script>document.querySelectorAll(".lang-toggle a").forEach(function(a){a.addEventListener("click",function(){try{localStorage.setItem("fw-lang",a.getAttribute("hreflang"));}catch(e){}});});</script>\n</body></html>\n';
}
module.exports = { renderFeed, renderLlms, renderGlossaryMoved, renderStartHere };

// Glosarium bersama, tata letak v1 (live). Data: src/site/glosarium-live.json (istilah per bahasa + daftar rujukan).
const unesc = (x) => x.replace(/&amp;/g, '&');
const norm = (x) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function glLink(x, l) {
  if (x.r) return '<a href="#rujukan-' + x.r + '">R' + x.r + '</a>';
  return '<a href="../../' + x.s + '/' + l + '/" title="' + x.title + '" aria-label="' + x.title + '">' + x.c + '</a>';
}
function glItem(t, l, sk) {
  const p = t.p.map((q) => '<p class="gl-' + q.cls + '"><span>' + q.label + '</span> ' + q.links.map((x) => glLink(x, l)).join('') + (q.note ? '<span>' + q.note + '</span>' : '') + '</p>').join('');
  return '<article class="gl-item" id="' + l + '-t-' + t.id + '" data-q="' + norm(t.t + ' ' + t.d) + '"><h4>' + t.t + '</h4><p class="gl-def">' + t.d + '</p>' + p + '</article>';
}
function glSection(s, b, l) {
  const g = {}; s.terms.forEach((t) => { const L = unesc(t.t)[0].toUpperCase(); (g[L] = g[L] || []).push(t); });
  const Ls = Object.keys(g);
  return '<section class="gl-section" id="' + l + '-s-' + s.k + '" aria-labelledby="' + l + '-sh-' + s.k + '"><h2 class="gl-series" id="' + l + '-sh-' + s.k + '">' + s.h + '<small>' + s.terms.length + ' ' + s.unit + '</small></h2><nav class="gl-az" aria-label="' + b.azAria + ': ' + s.h + '">' + Ls.map((L) => '<a href="#' + l + '-g-' + s.k + '-' + L + '">' + L + '</a>').join('') + '</nav>' +
    Ls.map((L) => '<section class="gl-group" aria-labelledby="' + l + '-g-' + s.k + '-' + L + '"><h3 id="' + l + '-g-' + s.k + '-' + L + '" class="gl-letter">' + L + '</h3>' + g[L].map((t) => glItem(t, l)).join('') + '</section>').join('') + '</section>';
}
function glBlock(G, P, bl, l, vis, total, prefix) {
  const b = P.blocks[bl];
  const hdr = '<header class="site-header"><nav class="shell nav" aria-label="Primary navigation">\n  <a class="brand" href="' + SITE + '" aria-label="Febrianto Widyoutomo"><span class="brand-mark" aria-hidden="true">FW</span><strong>Febrianto Widyoutomo</strong></a>\n  <div class="nav-links"><a href="' + SITE + '#impact">' + b.nav[0] + '</a><a href="' + SITE + '#experience">' + b.nav[1] + '</a><a href="' + SITE + '#work">' + b.nav[2] + '</a><a href="../../">' + b.nav[3] + '</a><a href="' + SITE + '#contact">' + b.nav[4] + '</a></div>\n  <div class="lang-toggle" role="group" aria-label="Bahasa / Language"><a href="../id/" data-l="id" hreflang="id">ID</a><a href="../en/" data-l="en" hreflang="en">EN</a></div>\n</nav></header>\n';
  const c = b.cover;
  const main = '<main><section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell"><div class="list-hero"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + SITE + '">' + b.crumb[0] + '</a><span aria-hidden="true">/</span><a href="../../">Blog</a><span aria-hidden="true">/</span><span>' + b.crumb[1] + '</span></nav><p class="kicker">' + b.kicker + '</p><h1>' + b.h1[0] + '<span class="accent">' + b.h1[1] + '</span></h1><p class="sub">' + b.sub + '</p>' + b.notes.map((n) => '<p class="gl-note">' + n + '</p>').join('') +
    '<figure class="gl-cover"><img src="' + c.src + '" width="' + c.w + '" height="' + c.h + '" alt="' + c.alt + '" loading="lazy" decoding="async" /></figure></div></div></section><div class="shell gl" data-gl data-total="' + total + '" data-tpl="' + b.tpl + '"><form class="gl-search" role="search" hidden onsubmit="return false"><label for="gq-' + l + '-' + bl + '">' + b.form.label + '</label><div class="gl-row"><input class="gl-q" id="gq-' + l + '-' + bl + '" type="search" placeholder="' + b.form.ph + '" autocomplete="off" enterkeyhint="search" /><button type="button" class="gl-x" hidden>' + b.form.clear + '</button></div><p class="gl-count" aria-live="polite">' + b.tpl.replace('{a}', total).replace('{b}', total) + '</p></form><nav class="gl-snav" aria-label="' + b.snavAria + '">' +
    b.snav.map((x) => '<a href="#' + bl + '-s-' + x.k + '">' + x.t + ' (' + b.sections.find((s) => s.k === x.k).terms.length + ')</a>').join('') + '</nav><div class="gl-list">' + b.sections.map((s) => glSection(s, { azAria: bl === 'id' ? 'Lompat ke huruf' : 'Jump to letter' }, bl)).join('') + '</div><p class="gl-empty" hidden>' + b.empty + '</p><p class="sub" style="margin:28px 0 48px"><time datetime="' + b.time[0] + '">' + b.time[1] + '</time></p></div></main>\n';
  return '<div lang="' + bl + '" data-language="' + bl + '"' + (bl === l ? '' : ' hidden') + '>\n' + hdr + main + '</div>\n';
}
// Pratinjau (tata letak v2): istilah dan rujukan diambil dari data live; PVJ hanya memuat teks bingkai, daftar istilah 'a b' dan lompat huruf (dari istilah).
function pvTerms(G, PVJ, bl) {
  const both = new Set(PVJ.both); const sec = {};
  G.pages.id.blocks[bl].sections.forEach((s) => s.terms.forEach((t) => { sec[t.id] = s.k; }));
  return G.pages.id.blocks[bl].sections.flatMap((s) => s.terms).map((t) => ({ ...t, seri: both.has(t.id) ? 'a b' : sec[t.id] })).sort((a, b) => unesc(a.t).localeCompare(unesc(b.t), bl));
}
function glLinkPv(x, l) {
  if (x.r) return '<a href="#rujukan-' + x.r + '">R' + x.r + '</a>';
  return '<a href="' + (/^A\d+$/.test(x.c) ? '../../../../blog/' : '../../') + x.s + '/' + l + '/" title="' + x.title + '" aria-label="' + x.title + '">' + x.c + '</a>';
}
function glBlockPv(G, P, bl, l, total) {
  const b = P.blocks[bl]; const terms = pvTerms(G, P.__pv, bl);
  const grp = {}; terms.forEach((t) => { const L = unesc(t.t)[0].toUpperCase(); (grp[L] = grp[L] || []).push(t); });
  const Ls = Object.keys(grp); const c = b.cover;
  const hdr = '<header class="site-header"><nav class="shell nav" aria-label="Primary navigation">\n  <a class="brand" href="' + SITE + '" aria-label="Febrianto Widyoutomo"><span class="brand-mark" aria-hidden="true">FW</span><strong>Febrianto Widyoutomo</strong></a>\n  <div class="nav-links"><a href="' + SITE + '#impact">' + b.nav[0] + '</a><a href="' + SITE + '#experience">' + b.nav[1] + '</a><a href="' + SITE + '#work">' + b.nav[2] + '</a><a href="../../">' + b.nav[3] + '</a><a href="' + SITE + '#contact">' + b.nav[4] + '</a></div>\n  <div class="lang-toggle" role="group" aria-label="Bahasa / Language"><a href="../id/" data-l="id" hreflang="id">ID</a><a href="../en/" data-l="en" hreflang="en">EN</a></div>\n</nav></header>\n';
  const item = (t) => '<article class="gl-item" data-seri="' + t.seri + '" id="' + bl + '-t-' + t.id + '" data-q="' + norm(t.t + ' ' + t.d) + '"><details class="gl-d"><summary><span class="gl-hd"><span class="gl-term">' + t.t + '</span><span class="gl-tags"></span></span><span class="gl-def">' + t.d + '</span></summary><div class="gl-more">' + t.p.map((q) => '<p class="gl-' + q.cls + '"><span>' + q.label + '</span> ' + q.links.map((x) => glLinkPv(x, bl)).join('') + (q.note ? '<span>' + q.note + '</span>' : '') + '</p>').join('') + '</div></details></article>';
  const main = '<main><section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell"><div class="list-hero"><nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + SITE + '">' + b.crumb[0] + '</a><span aria-hidden="true">/</span><a href="../../">Blog</a><span aria-hidden="true">/</span><span>' + b.crumb[1] + '</span></nav><p class="kicker">' + b.kicker + '</p><h1>' + b.h1[0] + '<span class="accent">' + b.h1[1] + '</span></h1><p class="sub">' + b.sub + '</p>' + b.notes.map((n) => '<p class="gl-note">' + n + '</p>').join('') +
    '<figure class="gl-cover"><img src="' + c.src + '" width="' + c.w + '" height="' + c.h + '" alt="' + c.alt + '" loading="lazy" decoding="async" /></figure></div></div></section><div class="shell gl" data-gl data-total="' + total + '" data-tpl="' + b.tpl + "\" data-seri-labels='" + b.seriLabels + "' data-more=\"" + b.more + '" data-shown="' + b.shown + '" data-all="' + b.all + '" data-fl="' + b.fl + '"><div class="gl-bar"><form class="gl-search" role="search" hidden onsubmit="return false"><label class="gl-sr" for="gq-' + l + '-' + bl + '">' + b.form.label + '</label><div class="gl-row"><input class="gl-q" id="gq-' + l + '-' + bl + '" type="search" placeholder="' + b.form.ph + '" autocomplete="off" enterkeyhint="search" /><button type="button" class="gl-x" hidden>' + b.form.clear + '</button></div></form><div class="gl-filter" role="group" aria-label="' + b.fl + '" hidden></div><nav class="gl-az" aria-label="' + b.azAria + '">' + Ls.map((L) => '<a href="#' + bl + '-g-' + L + '">' + L + '</a>').join('') + '</nav></div><p class="gl-count" aria-live="polite">' + b.tpl.replace('{a}', total).replace('{b}', total) + '</p><div class="gl-list">' +
    Ls.map((L) => '<section class="gl-group" aria-labelledby="' + bl + '-g-' + L + '"><h3 id="' + bl + '-g-' + L + '" class="gl-letter">' + L + '</h3>' + grp[L].map(item).join('') + '</section>').join('') + '</div><p class="gl-empty" hidden>' + b.empty + '</p><div class="gl-foot" hidden><p aria-live="polite"></p><button type="button" class="gl-showmore">' + b.showmore + '</button></div><button type="button" class="gl-top" hidden aria-label="' + b.top[0] + '" title="' + b.top[1] + '">↑</button><p class="sub" style="margin:28px 0 48px"><time datetime="' + b.time[0] + '">' + b.time[1] + '</time></p></div></main>\n';
  return '<div lang="' + bl + '" data-language="' + bl + '"' + (bl === l ? '' : ' hidden') + '>\n' + hdr + main + '</div>\n';
}
function renderGlossary(G, l, preview, PVJ) {
  const P = preview ? { ...PVJ.pages[l], order: ['id', 'en'], xdef: 'preview/blog/glosarium/id/', __pv: PVJ } : G.pages[l]; const u = SITE + (preview ? 'preview/' : '') + 'blog/glosarium/' + l + '/';
  const total = G.pages.id.blocks.id.sections.reduce((n, s) => n + s.terms.length, 0);
  const terms = G.pages[l].blocks[l].sections.flatMap((s) => s.terms);
  const ld = { '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: P.ldName, url: u, inLanguage: l, dateModified: P.dateModified, author: { '@type': 'Person', name: 'Febrianto Widyoutomo' }, hasDefinedTerm: terms.map((t) => ({ '@type': 'DefinedTerm', name: unesc(t.t), description: unesc(t.d), url: u + '#' + l + '-t-' + t.id, inDefinedTermSet: u })) };
  const alt = (x, h) => '<link rel="alternate" hreflang="' + x + '" href="' + SITE + h + '" />\n';
  const og = (SITE + P.og);
  const head = '<!doctype html>\n<html lang="' + l + '"><head>\n<meta charset="utf-8" />\n' + (preview ? '<meta name="robots" content="noindex,nofollow" />\n' : '') + '<meta name="viewport" content="width=device-width, initial-scale=1" />\n<meta name="theme-color" content="#f7f4ec" />\n<title>' + P.title + '</title>\n<meta name="description" content="' + P.desc + '" />\n<link rel="canonical" href="' + u + '" />\n' +
    alt('id', (preview ? 'preview/' : '') + 'blog/glosarium/id/') + alt('en', (preview ? 'preview/' : '') + 'blog/glosarium/en/') + alt('x-default', P.xdef) +
    '<meta property="og:type" content="website" />\n<meta property="og:url" content="' + u + '" />\n<meta property="og:title" content="' + P.title + '" />\n<meta property="og:description" content="' + P.desc + '" />\n<meta property="og:image" content="' + og + '" />\n<meta property="og:locale" content="' + LOC[l] + '" />\n<meta property="og:locale:alternate" content="' + LOC[l === 'id' ? 'en' : 'id'] + '" />\n<meta name="twitter:card" content="summary_large_image" />\n<script type="application/ld+json">' + JSON.stringify(ld) + '</script>\n' +
    '<link rel="icon" href="../../../favicon-green.svg" type="image/svg+xml" />\n<link rel="preconnect" href="https://fonts.googleapis.com" />\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Sora:wght@400;500;600;700&display=swap" />\n<link rel="stylesheet" href="../../blog-v3.css" />\n\n' + P.styles.map(P_).join('') + '</head><body>\n';
  const R = G.refs; const hd = (x) => 'data-language="' + x + '"' + (x === l ? '' : ' hidden');
  const refs = '<section class="shell gl-refs" aria-labelledby="gl-ref-h"><h2 id="gl-ref-h"><span ' + hd('id') + '>' + R.h[0] + '</span><span ' + hd('en') + '>' + R.h[1] + '</span></h2><p class="gl-note"><span ' + hd('id') + '>' + R.note[0] + '</span><span ' + hd('en') + '>' + R.note[1] + '</span></p><ul class="gl-reflist">' +
    R.items.map((r) => '<li id="rujukan-' + r.n + '"><span class="gl-rn">R' + r.n + '</span><a href="' + r.u + '" rel="noopener noreferrer">' + r.t + '</a> <span class="gl-rd"><span ' + hd('id') + '>' + r.d[0] + '</span><span ' + hd('en') + '>' + r.d[1] + '</span></span>' + (r.note ? ' <span class="gl-rnote"><span ' + hd('id') + '>' + r.note[0] + '</span><span ' + hd('en') + '>' + r.note[1] + '</span></span>' : '') + '</li>').join('') + '</ul></section>\n';
  return { ld, html: (preview ? head.replace("</head><body>\n", P_("/gl-pv-banner.html") + "<style>" + PV.DRAFT_CSS + "</style>\n</head><body>\n" + PV.bodyStart()) : head) + P.order.map((bl) => (preview ? glBlockPv(G, P, bl, l, total) : glBlock(G, P, bl, l, null, total))).join('') + refs + (preview ? require('../components/footer').render({}, l, { preview }) : '<footer class="site-footer"><div class="shell footer-row"><span>© 2026 Febrianto Widyoutomo</span></div></footer>\n') + P_(P.tail) + P_(P.jsPart) + '</body></html>\n' };
}
function P_(n) { return fs.readFileSync(path.join(__dirname, '..', 'partials', n.slice(1)), 'utf8'); }
module.exports.renderGlossary = renderGlossary;
