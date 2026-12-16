'use strict';
// Halaman "Mulai dari sini": satu bahasa per halaman, jalur baca per tingkat dari data/start-here.json.
const header = require('../components/header.js');
const banner = require('../components/banner.js');
const footer = require('../components/footer.js');
const pageHead = require('../components/page-head.js');
const { esc } = require('../lib/util.js');

module.exports = function startHere(ctx, page) {
  ctx.page = page; ctx.up = '../../';
  const S = ctx.site, D = ctx.start, x = D[page], ui = S.ui[page];
  const live = (l) => S.blogUrl + 'start-here/' + l + '/';
  // pratinjau: jalur yang masih berisi draf (data/start-here.json: pv) menggantikan teks dan butir jalur yang sama
  const pv = ctx.preview && D.pv;
  const levels = x.levels.map((v) => (pv && pv.items[v.id] ? Object.assign({}, v, { why: pv[page].why[v.id], items: pv.items[v.id].map((slug) => ({ slug })) }) : v));
  const slugs = levels.flatMap((v) => v.items.filter((i) => i.slug && ctx.article(i.slug).meta.status === 'published').map((i) => i.slug));
  const ld = {
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: x.title, url: live(page), inLanguage: page, description: x.desc,
    isPartOf: { '@type': 'Blog', name: S.blogName, url: S.blogUrl }, author: { '@type': 'Person', name: S.author.name, url: S.base },
    mainEntity: { '@type': 'ItemList', itemListElement: slugs.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: S.blogUrl + s + '/' + page + '/', name: ctx.article(s).text[page].title })) },
  };
  const head = pageHead(ctx, {
    title: x.title, desc: x.desc, canonical: live(page), alts: [['id', live('id')], ['en', live('en')], ['x-default', live('en')]],
    og: [['og:locale', page === 'id' ? 'id_ID' : 'en_US'], ['og:type', 'website'], ['og:site_name', S.author.name], ['og:title', x.title], ['og:description', x.desc], ['og:url', live(page)], ['og:image', S.blogUrl + D.ogImage], ['og:image:alt', D.ogAlt]],
    twitter: [['twitter:card', 'summary_large_image']], ld, cfg: { page },
  });
  const item = (i, n) => {
    if (i.slug && ctx.article(i.slug).meta.status !== 'published') return '<li class="sh-draft"><span class="sh-n">' + n + '</span><span class="sh-body"><a href="' + ctx.pageHref(i.slug, page) + '">' + esc(ctx.article(i.slug).text[page].title) + '</a><span class="sh-badge">' + esc(pv[page].badgeDraft) + '</span></span></li>';
    if (i.slug) return '<li><span class="sh-n">' + n + '</span><span class="sh-body"><a href="' + ctx.pageHref(i.slug, page) + '">' + esc(ctx.article(i.slug).text[page].title) + '</a><span class="sh-badge is-pub">' + ui.published + '</span></span></li>';
    return '<li class="sh-draft"><span class="sh-n">' + n + '</span><span class="sh-body"><span>' + esc(i.title) + '</span><span class="sh-badge">' + esc(i.badge) + '</span></span></li>';
  };
  const level = (v) => '<section class="sh-level" aria-labelledby="' + v.id + '"><h2 id="' + v.id + '">' + esc(v.h) + '</h2><p class="sh-desc">' + esc(v.desc) + '</p><p class="sh-why">' + esc(v.why) + '</p><ol class="sh-path">\n' + v.items.map((i, k) => item(i, k + 1)).join('\n') + '\n</ol></section>';
  const hero = '<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">\n<div class="list-hero"><nav class="breadcrumb" aria-label="' + ui.breadcrumbLabel + '"><a href="' + S.base + '">' + ui.home + '</a><span aria-hidden="true">/</span><a href="' + ctx.blogHome + '">' + ui.blog + '</a><span aria-hidden="true">/</span><span>' + esc(x.crumb) + '</span></nav><p class="kicker">' + esc(x.kicker) + '</p><h1>' + esc(x.h1) + '</h1><p class="sub">' + esc(x.sub) + '</p></div>\n</div></section>';
  return '<!doctype html>\n<html lang="' + page + '"><head>\n' + head + '\n</head><body>\n' + banner(ctx) + '<div lang="' + page + '" data-language="' + page + '">\n' + header(ctx, page) + '\n<main>\n' + hero + '\n<div class="shell">\n' + levels.map(level).join('\n') + '\n</div>\n</main>\n' + footer(ctx) + '\n</div>\n<script src="../../assets/site.js"></script>\n</body></html>\n';
};
