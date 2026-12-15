'use strict';
// Sekali jalan: node tools/extract-stub.js <repo> slug... : membaca preview/blog/<slug>/{en,id}/index.html (artikel stub satu bahasa per berkas)
// dan menulis src/preview/<slug>.json (kind "stub"), isi badan di src/preview/<slug>/<l>.body.html, dan partial stub-* bila belum ada.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const SRC = path.join(__dirname, '..', 'src'), [repo, ...slugs] = process.argv.slice(2);
const rd = (s, l) => fs.readFileSync(path.join(repo, 'preview', 'blog', s, l, 'index.html'), 'utf8');
const wr = (p, t) => { fs.mkdirSync(path.dirname(path.join(SRC, p)), { recursive: true }); fs.writeFileSync(path.join(SRC, p), t); };
const g = (t, re, w) => { const m = t.match(re); if (!m) throw new Error('tidak ketemu: ' + w); return m[1]; };
const part = (name, txt) => { const f = path.join(SRC, 'partials', name); if (fs.existsSync(f) && fs.readFileSync(f, 'utf8') !== txt) throw new Error('partial beda: ' + name); wr('partials/' + name, txt); };
for (const slug of slugs) {
  const d = { slug, kind: 'stub', langs: {} };
  for (const l of ['en', 'id']) {
    const t = rd(slug, l);
    const L = {};
    const iT = t.indexOf('<title>'), iIcon = t.indexOf('<link rel="icon"'), iCm = t.indexOf('<!-- '), iLd = t.indexOf('<script id="structured-data"'), iLdE = t.indexOf('</script>', iLd) + 10;
    part('stub-pre-' + l + '.html', t.slice(0, iT));
    L.title = g(t, /<title>([^<]*)<\/title>/, 'title'); L.desc = g(t, /<meta name="description" content="([^"]*)" \/>/, 'desc');
    const mid = t.slice(iIcon, iCm); const hm = crypto.createHash('md5').update(mid).digest('hex').slice(0, 6); part('stub-mid-' + hm + '.html', mid); L.mid = hm;
    L.comment = g(t, /<!-- ([^\n]*) -->/, 'komentar');
    const ld = JSON.parse(g(t, /<script id="structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/, 'ld'));
    const bp = ld['@graph'][0]; L.dateModified = bp.dateModified; L.series = bp.isPartOf.name; L.crumb = ld['@graph'][2].itemListElement.map((x) => x.name);
    const fq = ld['@graph'][1]; L.faqLd = fq.mainEntity.map((x) => ({ q: x.name, a: x.acceptedAnswer.text }));
    const iSp = t.indexOf('<style id="sp-css">'), iHb = t.indexOf('</head><body>\n');
    part('stub-spcss.html', t.slice(iSp, iHb));
    const bn = t.slice(iHb + 14, t.indexOf('<div lang="')); L.banner = bn;
    const iHdr = t.indexOf('<header class="site-header">'), iMain = t.indexOf('<main>\n');
    part('stub-header-' + l + '.html', t.slice(iHdr, iMain));
    L.crumbSeries = g(t, /<span aria-hidden="true">\/<\/span><span>([^<]*)<\/span><\/nav>/, 'crumb');
    L.kicker = g(t, /<p class="kicker">([\s\S]*?) <span class="badge-draft">/, 'kicker'); L.badge = g(t, /<span class="badge-draft">([^<]*)<\/span>/, 'badge');
    L.h1 = g(t, /<h1>([\s\S]*?)<\/h1>/, 'h1'); L.lead = g(t, /<p class="lead">([\s\S]*?)<\/p>/, 'lead');
    L.dt = g(t, /<time datetime="([^"]*)">/, 'dt'); L.dateText = g(t, /<time datetime="[^"]*">([^<]*)<\/time>/, 'dateText'); L.read = g(t, /<\/time><span class="dot">·<\/span><span>([^<]*)<\/span><\/div>/, 'read');
    const hf = g(t, /<figure class="hero-figure">([\s\S]*?)<\/figure>/, 'hero'); L.heroSrc = g(hf, /src="([^"]*)"/, 'src'); L.heroAlt = g(hf, /alt="([^"]*)"/, 'alt'); { const w = g(hf, /width="(\d+)"/, 'w'), h = g(hf, /height="(\d+)"/, 'h'); if (w + 'x' + h !== '1600x900') L.heroSize = w + 'x' + h; }
    L.tocTitle = g(t, /<details class="toc" open><summary>([^<]*)<\/summary>/, 'toc'); L.toc = g(t, /<details class="toc" open><summary>[^<]*<\/summary><ol>([\s\S]*?)<\/ol><\/details>/, 'tocol');
    const iPr = t.indexOf('  <article class="prose">\n') + 26, iPg = t.indexOf('      <nav class="series-pager"');
    let body = t.slice(iPr, iPg);
    const fm = body.match(/<div class="faq-list">([\s\S]*?)<\/div>\n/);
    if (fm) { L.faq = [...fm[1].matchAll(/<details class="faq-item"><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map((x) => ({ q: x[1], a: x[2] })); body = body.replace(fm[0], '{{faq}}'); }
    wr('preview/' + slug + '/' + l + '.body.html', body); L.body = l + '.body.html';
    const iAs = t.indexOf('  </article>\n  <aside class="aside">\n');
    L.pager = t.slice(iPg + 6, iAs).replace(/\n$/, '');
    const as = t.slice(iAs); L.cta = g(as, /<div class="cta-dark">([\s\S]*?)<\/div>\n/, 'cta');
    L.sideLine = g(as, /<div class="side-card"><p class="kicker">\/\/ [^<]*<\/p><h3>[^<]*<\/h3><p>([^<]*)<\/p>/, 'sideLine'); L.sideKick = g(as, /<div class="side-card"><p class="kicker">\/\/ ([^<]*)<\/p><h3>/, 'sk');
    L.seriesSlug = g(as, /<a class="more" href="\.\.\/\.\.\/([^/]*)\/(?:en|id)\/">/, 'serslug');
    L.moreSeries = g(as, /<a class="more" href="[^"]*">([^<]*)&nbsp;→<\/a><br>/, 'ms'); L.moreAll = g(as, /<br><a class="more" href="[^"]*">([^<]*)&nbsp;→<\/a>/, 'ma');
    const iSh = as.indexOf('<div class="side-card"><p class="kicker">// ' + (l === 'en' ? 'Share' : 'Bagikan'));
    part('stub-tail-' + l + '.html', as.slice(iSh));
    d.langs[l] = L;
  }
  wr('preview/' + slug + '.json', JSON.stringify(d, null, 1) + '\n');
}
