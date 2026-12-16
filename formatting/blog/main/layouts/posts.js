'use strict';
// Halaman indeks blog (blog/id/ dan blog/en/): kartu pilihan, tab Posts (artikel) dan tab Serial (kartu serial). Satu blok bahasa per halaman (seperti live); tombol bahasa berupa tautan ke halaman bahasa lain.
const header = require('../components/header.js');
const footer = require('../components/footer.js');
const pageHead = require('../components/page-head.js');
const { featured, postCard, searchCard, topics, tabs } = require('../components/index-cards.js');
const seriesPanel = require('./series.js');
const { fill, esc } = require('../lib/util.js');

function block(ctx, L) {
  const I = ctx.index, x = I.text[L], ui = ctx.site.ui[L];
  const kinds = new Set(I.order.map((s) => ctx.article(s).meta.idx.cat)).size;
  const hero = '<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">\n  <div class="list-hero">\n' +
    '    <nav class="breadcrumb" aria-label="' + ui.breadcrumbLabel + '"><a href="' + ctx.site.base + '">' + ui.home + '</a><span aria-hidden="true">/</span><span>' + ui.blog + '</span></nav>\n' +
    '    <p class="kicker">' + esc(fill(x.kicker, { n: I.order.length, k: kinds })) + '</p>\n    <h1>' + esc(x.titleLead) + ' <span class="accent">' + esc(x.accent) + '</span></h1>\n    <p class="sub">' + esc(x.sub) + '</p>\n  </div>\n' +
    '  <p class="start-link" style="margin:0 0 14px"><a class="btn btn-ghost" href="' + ctx.up + 'start-here/' + ctx.page + '/">' + esc(x.startLink) + '</a></p>\n' + searchCard(ctx, L) + '\n</div></section>';
  const grid = '<div class="card-grid">' + I.order.map((s) => postCard(ctx, s, L)).join('\n') + '\n<p class="empty" data-empty="" hidden>' + esc(x.empty) + '</p></div>';
  return '<div lang="' + L + '" data-language="' + L + '"' + (L === ctx.page ? '' : ' hidden') + '>\n' + header(ctx, L) + '\n<main>\n' + hero + '\n<div class="shell">\n  ' + featured(ctx, I.featured, L) + '\n' +
    '  <div class="ig-wrap" data-tabs="">\n  ' + tabs(ctx, L) + '\n  <div class="ig-panel" role="tabpanel" id="panel-posts-' + L + '" data-panel="posts" aria-labelledby="tab-posts-' + L + '">\n  ' + topics(ctx, L) + '\n  ' + grid + '\n  </div>\n' +
    '  ' + seriesPanel(ctx, L) + '\n  </div>\n</div>\n</main>\n' + footer(ctx) + '\n</div>';
}

function indexHead(ctx, page) {
  const S = ctx.site, I = ctx.index, h = I.head[page];
  const url = (l) => S.blogUrl + l + '/';
  const ld = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: S.blogName, url: url(page), inLanguage: page, description: h.desc,
    isPartOf: { '@type': 'Blog', name: S.blogName, url: S.blogUrl }, author: { '@type': 'Person', name: S.author.name, url: S.base },
    mainEntity: { '@type': 'ItemList', numberOfItems: I.order.length, itemListElement: I.order.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: S.blogUrl + s + '/' + page + '/', name: ctx.article(s).text[page].title })) },
  };
  return pageHead(ctx, {
    title: h.title, desc: h.desc, canonical: url(page),
    alts: [['id', url('id')], ['en', url('en')], ['x-default', S.blogUrl]],
    og: [['og:locale', page === 'id' ? 'id_ID' : 'en_US'], ['og:type', 'website'], ['og:site_name', S.author.name], ['og:title', S.blogName], ['og:description', h.desc], ['og:url', url(page)], ['og:image', S.blogUrl + I.ogImage], ['og:image:alt', h.ogAlt]],
    twitter: [['twitter:card', 'summary_large_image']],
    ld, links: ['<link rel="alternate" type="application/rss+xml" title="' + S.blogName + '" href="' + ctx.up + 'feed.xml" />'],
    cfg: { page, titles: { id: I.head.id.title, en: I.head.en.title }, descriptions: { id: I.head.id.desc, en: I.head.en.desc }, result: { id: { one: I.text.id.resultOne, other: I.text.id.result }, en: { one: I.text.en.resultOne, other: I.text.en.result } } },
  });
}

module.exports = function posts(ctx, page) {
  ctx.page = page; ctx.up = '../';
  return '<!doctype html>\n<html lang="' + page + '"><head>\n' + indexHead(ctx, page) + '\n</head><body>\n' + block(ctx, page) + '\n<script src="../assets/site.js"></script>\n</body></html>\n';
};
