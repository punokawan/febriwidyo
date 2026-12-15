'use strict';
// Pengekstrak sekali jalan (tata letak v1, live): glosarium repo -> src/site/glosarium-live.json + partials. node tools/extract-glosarium.js <repo>
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const REPO = path.resolve(process.argv[2]); const SRC = path.join(__dirname, '..', 'src');
const SITE = 'https://punokawan.github.io/febriwidyo/';
const part = (s, pre) => { const n = pre + '-' + crypto.createHash('md5').update(s).digest('hex').slice(0, 6) + '.html'; fs.writeFileSync(path.join(SRC, 'partials', n), s); return '@' + n; };
const out = { refs: null, pages: {} };
const un = (s) => s;
function parseLink(a, l) { // <a href title aria-label>TEXT</a>
  const m = a.match(/<a href="([^"]*)"(?: title="([^"]*)" aria-label="([^"]*)")?>([^<]*)<\/a>/);
  if (!m) throw new Error('link ' + a);
  if (m[1].startsWith('#rujukan-')) return { r: +m[1].slice(9) };
  const s = m[1].match(/^\.\.\/\.\.\/([^/]+)\/[a-z]{2}\/$/);
  if (!s || m[2] !== m[3]) return { href: m[1], title: m[2], aria: m[3], text: m[4] };
  return { c: m[4], s: s[1], title: m[2] };
}
for (const l of ['id', 'en']) {
  const h = fs.readFileSync(path.join(REPO, 'blog/glosarium', l, 'index.html'), 'utf8');
  const g = (re, s = h) => { const m = s.match(re); if (!m) throw new Error(l + ' ' + re); return m[1]; };
  const P = { l, title: g(/<title>(.*)<\/title>/), desc: g(/<meta name="description" content="([^"]*)"/), og: g(/<meta property="og:image" content="([^"]*)"/).replace(SITE, ''), ogAlt: (h.match(/<meta property="og:image:alt" content="([^"]*)"/) || [])[1] };
  const ld = JSON.parse(g(/<script type="application\/ld\+json">(.*)<\/script>/));
  P.ldName = ld.name; P.dateModified = ld.dateModified; P.xdef = g(/hreflang="x-default" href="([^"]*)"/).replace(SITE, '');
  P.styles = [...h.matchAll(/<style[^>]*>[\s\S]*?<\/style>/g)].map((m) => part(m[0], 'gl'));
  P.tail = part(g(/(<script>\(function\(\)\{\nvar T=[\s\S]*?<\/script>\n)<script id="gl-js">/), 'gltail').replace(/x/, 'x'); // skrip bahasa (T, D)
  P.jsPart = part(g(/(<script id="gl-js">[\s\S]*?<\/script>\n)<\/body>/), 'gljs');
  P.order = [...h.matchAll(/<div lang="(id|en)" data-language="\1"( hidden)?>/g)].map((m) => m[1]); P.hiddenFirst = /<div lang="(id|en)" data-language="\1" hidden>\n<header/.test(h);
  P.blocks = {};
  for (const m of h.matchAll(/<div lang="(id|en)" data-language="\1"( hidden)?>\n<header[\s\S]*?<\/nav><\/header>\n(<main>[\s\S]*?<\/main>)\n<\/div>/g)) {
    const bl = m[1], b = m[3]; const B = {};
    B.nav = [...g(/<div class="nav-links">(.*?)<\/div>/, m[0]).matchAll(/>([^<]+)<\/a>/g)].map((x) => x[1]);
    B.crumb = [g(/<nav class="breadcrumb"[^>]*><a href="[^"]*">([^<]*)<\/a>/, b), g(/<span aria-hidden="true">\/<\/span><span>([^<]*)<\/span><\/nav>/, b)];
    B.kicker = g(/<p class="kicker">([^<]*)<\/p>/, b);
    const h1 = b.match(/<h1>(.*?)<span class="accent">(.*?)<\/span><\/h1>/); B.h1 = [h1[1], h1[2]];
    B.sub = g(/<p class="sub">([^<]*)<\/p>/, b); B.notes = [...b.matchAll(/<p class="gl-note">([^<]*)<\/p>/g)].map((x) => x[1]);
    const cv = b.match(/<figure class="gl-cover"><img src="([^"]*)" width="(\d+)" height="(\d+)" alt="([^"]*)" loading="lazy" decoding="async" \/><\/figure>/); B.cover = { src: cv[1], w: +cv[2], h: +cv[3], alt: cv[4] };
    B.tpl = g(/data-tpl="([^"]*)"/, b); B.form = { label: g(/<label for="[^"]*">([^<]*)<\/label>/, b), ph: g(/placeholder="([^"]*)"/, b), clear: g(/<button type="button" class="gl-x" hidden>([^<]*)<\/button>/, b) };
    B.snavAria = g(/<nav class="gl-snav" aria-label="([^"]*)">/, b);
    B.snav = [...g(/<nav class="gl-snav"[^>]*>(.*?)<\/nav>/, b).matchAll(/<a href="#[a-z]+-s-(\w+)">([^<]*) \((\d+)\)<\/a>/g)].map((x) => ({ k: x[1], t: x[2] }));
    B.empty = g(/<p class="gl-empty" hidden>([^<]*)<\/p>/, b); B.time = [g(/<time datetime="([^"]*)">/, b), g(/<time datetime="[^"]*">([^<]*)<\/time>/, b)];
    B.sections = [...b.matchAll(/<section class="gl-section" id="\w+-s-(\w+)" aria-labelledby="[^"]*"><h2 class="gl-series" id="[^"]*">([^<]*)<small>(\d+) ([^<]*)<\/small><\/h2><nav class="gl-az" aria-label="[^"]*">.*?<\/nav>((?:<section class="gl-group"[\s\S]*?<\/section>)+)<\/section>/g)].map((s) => ({
      k: s[1], h: s[2], unit: s[4],
      terms: [...s[5].matchAll(/<article class="gl-item" id="\w+-t-([^"]*)" data-q="([^"]*)"><h4>([^<]*)<\/h4><p class="gl-def">([^<]*)<\/p>((?:<p class="gl-(?:used|ref)">[\s\S]*?<\/p>)*)<\/article>/g)].map((t) => {
        const o = { id: t[1], t: t[3], d: t[4] }; if (t[2] !== (t[3] + ' ' + t[4]).toLowerCase()) o.q = t[2];
        o.p = [...t[5].matchAll(/<p class="gl-(used|ref)">(?:<span>([^<]*)<\/span> )?((?:<a [^>]*>[^<]*<\/a>)*)(?:<span>([^<]*)<\/span>)?<\/p>/g)].map((p) => { const r = { cls: p[1] }; if (p[2]) r.label = p[2]; r.links = [...p[3].matchAll(/<a [^>]*>[^<]*<\/a>/g)].map((a) => parseLink(a[0], bl)); if (p[4]) r.note = p[4]; return r; });
        return o;
      }),
    }));
    P.blocks[bl] = B;
  }
  out.pages[l] = P;
  if (l === 'id') {
    const r = h.match(/<section class="shell gl-refs"[\s\S]*?<\/section>/)[0];
    out.refs = { h: [g(/<span data-language="id">([^<]*)<\/span><span data-language="en" hidden>[^<]*<\/span><\/h2>/, r), g(/<span data-language="id">[^<]*<\/span><span data-language="en" hidden>([^<]*)<\/span><\/h2>/, r)], note: [g(/<p class="gl-note"><span data-language="id">([^<]*)<\/span>/, r), g(/<p class="gl-note"><span data-language="id">[^<]*<\/span><span data-language="en" hidden>([^<]*)<\/span>/, r)],
      items: [...r.matchAll(/<li id="rujukan-(\d+)"><span class="gl-rn">R\d+<\/span><a href="([^"]*)" rel="noopener noreferrer">([^<]*)<\/a> <span class="gl-rd"><span data-language="id">([^<]*)<\/span><span data-language="en" hidden>([^<]*)<\/span><\/span>(?: <span class="gl-rnote"><span data-language="id">([^<]*)<\/span><span data-language="en" hidden>([^<]*)<\/span><\/span>)?<\/li>/g)].map((x) => { const o = { n: +x[1], u: x[2], t: x[3], d: [x[4], x[5]] }; if (x[6]) o.note = [x[6], x[7]]; return o; }) };
  }
}
fs.writeFileSync(path.join(SRC, 'site', 'glosarium-live.json'), JSON.stringify(out, null, 1));
const c = out.pages.id.blocks.id.sections.map((s) => s.terms.length); console.log(c, out.refs.items.length, Object.keys(out.pages.en.blocks));
