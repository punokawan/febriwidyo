'use strict';
// feed.xml dan sitemap-blog.xml dibangkitkan dari data (urutan indeks, tanggal artikel, judul dan deskripsi tiap bahasa).
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
// pratinjau: draft dan usulan ada di indeks, tetapi feed dan sitemap hanya memuat yang terbit
const published = (ctx) => ctx.index.order.filter((s) => ctx.article(s).meta.status === 'published');
const rfc = (iso) => new Date(iso + 'T00:00:00Z').toUTCString();

function feed(ctx) {
  const S = ctx.site, F = S.feed, items = [];
  for (const slug of published(ctx)) {
    const a = ctx.article(slug);
    for (const l of ['en', 'id']) {
      const url = S.blogUrl + slug + '/' + l + '/';
      items.push('<item>\n<title>' + esc(a.head[l].title) + ' (' + l.toUpperCase() + ')</title>\n<link>' + url + '</link>\n<guid isPermaLink="true">' + url + '</guid>\n<pubDate>' + rfc(a.meta.date) + '</pubDate>\n<description>' + esc(a.head[l].desc) + '</description>\n</item>');
    }
  }
  const last = published(ctx).map((s) => ctx.article(s).meta.date).sort().pop();
  return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n<title>' + esc(S.blogName) + '</title>\n<link>' + S.blogUrl + '</link>\n<atom:link href="' + S.blogUrl + 'feed.xml" rel="self" type="application/rss+xml" />\n<description>' + esc(F.desc) + '</description>\n<language>' + F.language + '</language>\n<lastBuildDate>' + rfc(last) + '</lastBuildDate>\n' + items.join('\n') + '\n</channel>\n</rss>\n';
}

// sitemap-blog.xml dirujuk dari sitemap.xml akar (sitemapindex). Tanpa edisi akar (pengalihan): tiap artikel dan seri dua bahasa, glosarium, indeks, mulai dari sini
function sitemap(ctx) {
  const S = ctx.site, out = [];
  const last = published(ctx).map((s) => ctx.article(s).meta.date).sort().pop();
  const entry = (path, lastmod, alt) => '  <url><loc>' + S.blogUrl + path + '</loc><lastmod>' + lastmod + '</lastmod>' + (alt ? '\n' + ['en', 'id'].map((l) => '    <xhtml:link rel="alternate" hreflang="' + l + '" href="' + S.blogUrl + alt + l + '/" />').join('\n') + '\n    <xhtml:link rel="alternate" hreflang="x-default" href="' + S.blogUrl + alt + 'id/" />\n  ' : '') + '</url>';
  for (const slug of published(ctx)) for (const l of ['en', 'id']) out.push(entry(slug + '/' + l + '/', ctx.article(slug).meta.seo.dateModified, slug + '/'));
  for (const ser of ctx.series) for (const l of ['en', 'id']) out.push(entry(ser.slug + '/' + l + '/', ser.dateModified, ser.slug + '/'));
  for (const l of ['en', 'id']) out.push(entry('glosarium/' + l + '/', ctx.glossary.dateModified));
  for (const l of ['id', 'en']) out.push(entry(l + '/', last));
  for (const l of ['id', 'en']) out.push(entry('start-here/' + l + '/', last));
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + out.join('\n') + '\n</urlset>\n';
}
module.exports = { feed, sitemap };
