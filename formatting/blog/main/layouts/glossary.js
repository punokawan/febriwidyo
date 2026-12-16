'use strict';
// Glosarium bersama: dua blok bahasa, istilah per kelompok dan huruf dari data/glosarium.json, lalu daftar rujukan.
const header = require('../components/header.js');
const banner = require('../components/banner.js');
const footer = require('../components/footer.js');
const pageHead = require('../components/page-head.js');
const { esc, escAttr } = require('../lib/util.js');

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function term(ctx, t, L) {
  const G = ctx.glossary, x = G.text[L];
  const used = t.used ? '<p class="gl-used"><span>' + esc(x.usedLabel) + '</span> ' + t.used.map((s) => { const title = ctx.code(s) + ': ' + ctx.article(s).text[L].title; return '<a href="' + ctx.pageHref(s, ctx.page) + '" title="' + escAttr(title) + '" aria-label="' + escAttr(title) + '">' + ctx.code(s) + '</a>'; }).join('') + '</p>' : '';
  const ref = t.ref ? '<p class="gl-ref"><span>' + esc(x.refLabel) + '</span> ' + t.ref.map((n) => '<a href="#rujukan-' + n + '">R' + n + '</a>').join('') + '<span>' + esc(x.refNote) + '</span></p>' : '';
  return '<article class="gl-item" id="' + L + '-t-' + t.id + '" data-q="' + escAttr(norm(t.t + ' ' + t.d)) + '"><h4>' + esc(t.t) + '</h4><p class="gl-def">' + esc(t.d) + '</p>' + used + ref + '</article>';
}
function section(ctx, s, terms, L) {
  const G = ctx.glossary, x = G.text[L];
  const groups = {};
  terms.forEach((t) => { (groups[t.t[0].toUpperCase()] = groups[t.t[0].toUpperCase()] || []).push(t); });
  const letters = Object.keys(groups);
  return '<section class="gl-section" id="' + L + '-s-' + s.k + '" aria-labelledby="' + L + '-sh-' + s.k + '"><h2 class="gl-series" id="' + L + '-sh-' + s.k + '">' + esc(s.h[L]) + '<small>' + terms.length + ' ' + esc(s.unit[L]) + '</small></h2><nav class="gl-az" aria-label="' + escAttr(x.azAria + ': ' + s.h[L]) + '">' +
    letters.map((l) => '<a href="#' + L + '-g-' + s.k + '-' + l + '">' + l + '</a>').join('') + '</nav>' +
    letters.map((l) => '<section class="gl-group" aria-labelledby="' + L + '-g-' + s.k + '-' + l + '"><h3 id="' + L + '-g-' + s.k + '-' + l + '" class="gl-letter">' + l + '</h3>' + groups[l].map((t) => term(ctx, t, L)).join('') + '</section>').join('') + '</section>';
}
function block(ctx, L) {
  const G = ctx.glossary, x = G.text[L], ui = ctx.site.ui[L], S = ctx.site, total = G.terms[L].length;
  const terms = G.terms[L];
  const cover = G.cover;
  const hero = '<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell"><div class="list-hero"><nav class="breadcrumb" aria-label="' + ui.breadcrumbLabel + '"><a href="' + S.base + '">' + ui.home + '</a><span aria-hidden="true">/</span><a href="' + ctx.blogHome + '">' + ui.blog + '</a><span aria-hidden="true">/</span><span>' + esc(x.crumb) + '</span></nav><p class="kicker">' + esc(x.kicker) + '</p><h1>' + esc(x.h1[0]) + '<span class="accent">' + esc(x.h1[1]) + '</span></h1><p class="sub">' + esc(x.sub) + '</p>' +
    x.notes.map((n) => '<p class="gl-note">' + esc(n) + '</p>').join('') + '<figure class="gl-cover"><img src="' + ctx.up + 'glosarium/' + cover.file + '" width="' + cover.w + '" height="' + cover.h + '" alt="' + escAttr(x.coverAlt) + '" loading="lazy" decoding="async" /></figure></div></div></section>';
  const body = '<div class="shell gl" data-gl="" data-total="' + total + '" data-tpl="' + escAttr(x.tpl) + '"><form class="gl-search" role="search" hidden onsubmit="return false"><label for="gq-' + ctx.page + '-' + L + '">' + esc(x.form.label) + '</label><div class="gl-row"><input class="gl-q" id="gq-' + ctx.page + '-' + L + '" type="search" placeholder="' + escAttr(x.form.ph) + '" autocomplete="off" enterkeyhint="search"><button type="button" class="gl-x" hidden>' + esc(x.form.clear) + '</button></div><p class="gl-count" aria-live="polite">' + esc(x.tpl.replace('{a}', total).replace('{b}', total)) + '</p></form>' +
    '<nav class="gl-snav" aria-label="' + escAttr(x.snavAria) + '">' + x.snav.map((s) => '<a href="#' + L + '-s-' + s.k + '">' + esc(s.t) + ' (' + terms.filter((t) => t.sec === s.k).length + ')</a>').join('') + '</nav>' +
    '<div class="gl-list">' + G.sections.map((s) => section(ctx, s, terms.filter((t) => t.sec === s.k), L)).join('') + '</div><p class="gl-empty" hidden>' + esc(x.empty) + '</p><p class="sub" style="margin:28px 0 48px"><time datetime="' + x.time[0] + '">' + esc(x.time[1]) + '</time></p></div>';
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
  const S = ctx.site, G = ctx.glossary, x = G.text[page];
  const live = (l) => S.blogUrl + 'glosarium/' + l + '/';
  const terms = G.terms[page];
  const ld = { '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: x.ldName, url: live(page), inLanguage: page, dateModified: G.dateModified, author: { '@type': 'Person', name: S.author.name },
    hasDefinedTerm: terms.map((t) => ({ '@type': 'DefinedTerm', name: t.t, description: t.d, url: live(page) + '#' + page + '-t-' + t.id, inDefinedTermSet: live(page) })) };
  const head = pageHead(ctx, {
    title: x.title, desc: x.desc, canonical: live(page), alts: [['id', live('id')], ['en', live('en')], ['x-default', live('id')]],
    og: [['og:type', 'website'], ['og:url', live(page)], ['og:title', x.title], ['og:description', x.desc], ['og:image', S.blogUrl + G.ogImage], ['og:locale', page === 'id' ? 'id_ID' : 'en_US'], ['og:locale:alternate', page === 'id' ? 'en_US' : 'id_ID']],
    twitter: [['twitter:card', 'summary_large_image']], ld, cfg: { page, titles: { id: G.text.id.title, en: G.text.en.title } },
  });
  return '<!doctype html>\n<html lang="' + page + '"><head>\n' + head + '\n</head><body>\n' + banner(ctx) + block(ctx, 'id') + '\n' + block(ctx, 'en') + '\n' + refs(ctx) + '\n' + footer(ctx) + '\n<script src="../../assets/site.js"></script>\n</body></html>\n';
};
