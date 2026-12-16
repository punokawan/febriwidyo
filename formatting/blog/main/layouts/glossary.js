'use strict';
// Glosarium bersama: dua blok bahasa, daftar A-Z datar dengan tag seri (filter, cari, muat bertahap) dari data/glosarium.json, lalu daftar rujukan.
const header = require('../components/header.js');
const banner = require('../components/banner.js');
const footer = require('../components/footer.js');
const pageHead = require('../components/page-head.js');
const { esc, escAttr } = require('../lib/util.js');

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// Seri yang tampil sebagai tag: lintas serial (x) selalu, seri lain hanya bila sudah dibangun (live: hanya yang terbit).
const seriesOk = (ctx, k) => k === 'x' || !!ctx.seriesByLetter(k.toUpperCase());
// Seri tanpa tag kurasi di glosarium.json (selain a, b, x): tag diturunkan dari seri artikel penjelas istilah itu.
const derivedTags = (ctx, t, L) => [...new Set(ctx.glossaryUsed(t.k || t.id).map((s) => ctx.article(s).meta.series.toLowerCase()))].filter((k) => !(k in ctx.glossary.text[L].seri)).sort();
function term(ctx, t, L) {
  const G = ctx.glossary, x = G.text[L];
  const tags = (t.seri || [t.sec]).concat(derivedTags(ctx, t, L)).filter((k) => seriesOk(ctx, k)).join(' ');
  const used = ctx.glossaryUsed(t.k || t.id);
  const usedHtml = used.length ? '<p class="gl-used"><span>' + esc(x.usedLabel) + '</span> ' + used.map((s) => { const title = ctx.code(s) + ': ' + ctx.article(s).text[L].title; return '<a href="' + ctx.pageHref(s, ctx.page) + '" title="' + escAttr(title) + '" aria-label="' + escAttr(title) + '">' + ctx.code(s) + '</a>'; }).join('') + '</p>' : '';
  const ref = t.ref ? '<p class="gl-ref"><span>' + esc(x.refLabel) + '</span> ' + t.ref.map((n) => '<a href="#rujukan-' + n + '">R' + n + '</a>').join('') + '<span>' + esc(x.refNote) + '</span></p>' : '';
  return '<article class="gl-item" data-seri="' + tags + '" id="' + L + '-t-' + t.id + '" data-q="' + escAttr(norm(t.t + ' ' + t.d)) + '"><details class="gl-d"><summary><span class="gl-hd"><span class="gl-term">' + esc(t.t) + '</span><span class="gl-tags"></span></span><span class="gl-def">' + esc(t.d) + '</span></summary><div class="gl-more">' + usedHtml + ref + '</div></details></article>';
}
function block(ctx, L) {
  const G = ctx.glossary, x = G.text[L], ui = ctx.site.ui[L], S = ctx.site, total = G.terms[L].length;
  const terms = G.terms[L].slice().sort((p, q) => p.t.localeCompare(q.t, L));
  const groups = {};
  terms.forEach((t) => { (groups[t.t[0].toUpperCase()] = groups[t.t[0].toUpperCase()] || []).push(t); });
  const letters = Object.keys(groups);
  const labels = {};
  const extra = [...new Set(terms.flatMap((t) => derivedTags(ctx, t, L)))].sort();
  Object.keys(x.seri).filter((k) => k !== 'x').concat(extra, ['x']).filter((k) => seriesOk(ctx, k)).forEach((k) => { labels[k] = x.seri[k] || x.seri.a.replace(/A$/, k.toUpperCase()); });
  const cover = G.cover;
  const hero = '<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell"><div class="list-hero gl-hero"><div class="gl-intro"><nav class="breadcrumb" aria-label="' + ui.breadcrumbLabel + '"><a href="' + S.base + '">' + ui.home + '</a><span aria-hidden="true">/</span><a href="' + ctx.blogHome + '">' + ui.blog + '</a><span aria-hidden="true">/</span><span>' + esc(x.crumb) + '</span></nav><p class="kicker">' + esc(x.kicker.replace('{n}', total)) + '</p><h1>' + esc(x.h1[0]) + '<span class="accent">' + esc(x.h1[1]) + '</span></h1><p class="sub">' + esc(x.sub) + '</p>' +
    x.notes.map((n) => '<p class="gl-note">' + esc(n) + '</p>').join('') + '</div><figure class="gl-cover"><img src="' + ctx.up + 'glosarium/' + cover.file + '" width="' + cover.w + '" height="' + cover.h + '" alt="' + escAttr(x.coverAlt) + '" loading="lazy" decoding="async" /></figure></div></div></section>';
  const qid = 'gq-' + ctx.page + '-' + L;
  const body = '<div class="shell gl" data-gl="" data-total="' + total + '" data-tpl="' + escAttr(x.tpl) + '" data-seri-labels=\'' + escAttr(JSON.stringify(labels)) + '\' data-more="' + escAttr(x.more) + '" data-shown="' + escAttr(x.shown) + '" data-all="' + escAttr(x.all) + '" data-fl="' + escAttr(x.fl) + '">' +
    '<div class="gl-bar"><form class="gl-search" role="search" hidden onsubmit="return false"><label class="gl-sr" for="' + qid + '">' + esc(x.form.label) + '</label><div class="gl-row"><input class="gl-q" id="' + qid + '" type="search" placeholder="' + escAttr(x.form.ph) + '" autocomplete="off" enterkeyhint="search" /><button type="button" class="gl-x" hidden>' + esc(x.form.clear) + '</button></div></form>' +
    '<div class="gl-filter" role="group" aria-label="' + escAttr(x.fl) + '" hidden></div><nav class="gl-az" aria-label="' + escAttr(x.azAria) + '">' + letters.map((l) => '<a href="#' + L + '-g-' + l + '">' + l + '</a>').join('') + '</nav></div>' +
    '<p class="gl-count" aria-live="polite">' + esc(x.tpl.replace('{a}', total).replace('{b}', total)) + '</p>' +
    '<div class="gl-list">' + letters.map((l) => '<section class="gl-group" aria-labelledby="' + L + '-g-' + l + '"><h3 id="' + L + '-g-' + l + '" class="gl-letter">' + l + '</h3>' + groups[l].map((t) => term(ctx, t, L)).join('') + '</section>').join('') + '</div>' +
    '<p class="gl-empty" hidden>' + esc(x.empty) + '</p><div class="gl-foot" hidden><p aria-live="polite"></p><button type="button" class="gl-showmore">' + esc(x.more) + '</button></div>' +
    '<button type="button" class="gl-top" hidden aria-label="' + escAttr(x.topLabel) + '" title="' + escAttr(x.topLabel) + '">↑</button>' +
    '<p class="sub" style="margin:28px 0 48px"><time datetime="' + x.time[0] + '">' + esc(x.time[1]) + '</time></p></div>';
  return '<div lang="' + L + '" data-language="' + L + '"' + (L === ctx.page ? '' : ' hidden') + '>\n' + header(ctx, L) + '\n<main>' + hero + body + '</main>\n</div>';
}
function refs(ctx) {
  const R = ctx.glossary.refs, page = ctx.page;
  const span = (arr) => ['id', 'en'].map((l, i) => '<span data-language="' + l + '"' + (l === page ? '' : ' hidden') + '>' + esc(arr[i]) + '</span>').join('');
  return '<section class="shell gl-refs" aria-labelledby="gl-ref-h"><h2 id="gl-ref-h">' + span(R.h) + '</h2><p class="gl-note">' + span(R.note) + '</p><ul class="gl-reflist">' +
    R.items.map((r) => '<li id="rujukan-' + r.n + '"><span class="gl-rn">R' + r.n + '</span><a href="' + r.u + '" rel="noopener noreferrer">' + esc(r.t) + '</a> <span class="gl-rd">' + span(r.d) + '</span>' + (r.note ? ' <span class="gl-rnote">' + span(r.note) + '</span>' : '') + '</li>').join('') + '</ul></section>';
}
module.exports = function glossary(ctx, page) {
  ctx.page = page; ctx.up = '../../';
  const S = ctx.site, G = ctx.glossary, x = G.text[page], desc = x.desc.replace('{n}', G.terms[page].length);
  const live = (l) => S.blogUrl + 'glosarium/' + l + '/';
  const terms = G.terms[page];
  const ld = { '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: x.ldName, url: live(page), inLanguage: page, dateModified: G.dateModified, author: { '@type': 'Person', name: S.author.name },
    hasDefinedTerm: terms.map((t) => ({ '@type': 'DefinedTerm', name: t.t, description: t.d, url: live(page) + '#' + page + '-t-' + t.id, inDefinedTermSet: live(page) })) };
  const head = pageHead(ctx, {
    title: x.title, desc, canonical: live(page), alts: [['id', live('id')], ['en', live('en')], ['x-default', live('id')]],
    og: [['og:type', 'website'], ['og:url', live(page)], ['og:title', x.title], ['og:description', desc], ['og:image', S.blogUrl + G.ogImage], ['og:locale', page === 'id' ? 'id_ID' : 'en_US'], ['og:locale:alternate', page === 'id' ? 'en_US' : 'id_ID']],
    twitter: [['twitter:card', 'summary_large_image']], ld, cfg: { page, titles: { id: G.text.id.title, en: G.text.en.title } },
  });
  return '<!doctype html>\n<html lang="' + page + '"><head>\n' + head + '\n</head><body>\n' + banner(ctx) + block(ctx, 'id') + '\n' + block(ctx, 'en') + '\n' + refs(ctx) + '\n' + footer(ctx) + '\n<script src="../../assets/site.js"></script>\n</body></html>\n';
};
