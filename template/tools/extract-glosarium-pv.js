'use strict';
// Pengekstrak sekali jalan (tata letak v2, pratinjau): preview/blog/glosarium -> src/site/glosarium-preview.json. node tools/extract-glosarium-pv.js <repo>
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const REPO = path.resolve(process.argv[2]); const SRC = path.join(__dirname, '..', 'src');
const part = (s, pre) => { const n = pre + '-' + crypto.createHash('md5').update(s).digest('hex').slice(0, 6) + '.html'; fs.writeFileSync(path.join(SRC, 'partials', n), s); return '@' + n; };
function parseLink(a) {
  const m = a.match(/<a href="([^"]*)"(?: title="([^"]*)" aria-label="([^"]*)")?>([^<]*)<\/a>/);
  if (!m) throw new Error('link ' + a);
  if (m[1].startsWith('#rujukan-')) return { r: +m[1].slice(9) };
  const s = m[1].match(/^((?:\.\.\/){2}|(?:\.\.\/){4}blog\/)([^/]+)\/[a-z]{2}\/$/);
  if (!s || m[2] !== m[3]) return { href: m[1], title: m[2], aria: m[3], text: m[4] };
  const o = { c: m[4], s: s[2], title: m[2] }; if (s[1].length > 6) o.live = 1; return o;
}
const out = { pages: {}, both: [] };
for (const l of ['id', 'en']) {
  const h = fs.readFileSync(path.join(REPO, 'preview/blog/glosarium', l, 'index.html'), 'utf8');
  const g = (re, s = h) => { const m = s.match(re); if (!m) throw new Error(l + ' ' + re); return m[1]; };
  const P = { l, title: g(/<title>(.*)<\/title>/), desc: g(/<meta name="description" content="([^"]*)"/) };
  P.og = g(/<meta property="og:image" content="([^"]*)"/).replace('https://punokawan.github.io/febriwidyo/', '');
  const ld = JSON.parse(g(/<script type="application\/ld\+json">(.*)<\/script>/)); P.ldName = ld.name; P.dateModified = ld.dateModified;
  P.styles = [...h.matchAll(/<style(?: id="gl-css")?>[\s\S]*?<\/style>/g)].map((m) => m[0]).filter((x) => !x.includes('.pv-banner')).map((x) => part(x, 'glp'));
  P.tail = part(g(/(<script>\(function\(\)\{\nvar T=[\s\S]*?<\/script>\n)<script id="gl-js">/), 'gltail');
  P.jsPart = part(g(/(<script id="gl-js">[\s\S]*?<\/script>\n)<\/body>/), 'gljs');
  P.blocks = {};
  for (const m of h.matchAll(/<div lang="(id|en)" data-language="\1"( hidden)?>\n<header[\s\S]*?<\/nav><\/header>\n(<main>[\s\S]*?<\/main>)\n<\/div>/g)) {
    const bl = m[1], b = m[3]; const B = {};
    B.nav = [...g(/<div class="nav-links">(.*?)<\/div>/, m[0]).matchAll(/>([^<]+)<\/a>/g)].map((x) => x[1]);
    B.crumb = [g(/<nav class="breadcrumb"[^>]*><a href="[^"]*">([^<]*)<\/a>/, b), g(/<span aria-hidden="true">\/<\/span><span>([^<]*)<\/span><\/nav>/, b)];
    B.kicker = g(/<p class="kicker">([^<]*)<\/p>/, b);
    const h1 = b.match(/<h1>(.*?)<span class="accent">(.*?)<\/span><\/h1>/); B.h1 = [h1[1], h1[2]];
    B.sub = g(/<p class="sub">([^<]*)<\/p>/, b); B.notes = [...b.matchAll(/<p class="gl-note">([^<]*)<\/p>/g)].map((x) => x[1]);
    const cv = b.match(/<figure class="gl-cover"><img src="([^"]*)" width="(\d+)" height="(\d+)" alt="([^"]*)" loading="lazy" decoding="async" \/><\/figure>/); B.cover = { src: cv[1], w: +cv[2], h: +cv[3], alt: cv[4] };
    B.tpl = g(/data-tpl="([^"]*)"/, b); B.seriLabels = g(/data-seri-labels='([^']*)'/, b); B.more = g(/data-more="([^"]*)"/, b); B.shown = g(/data-shown="([^"]*)"/, b); B.all = g(/data-all="([^"]*)"/, b); B.fl = g(/data-fl="([^"]*)"/, b);
    B.form = { label: g(/<label class="gl-sr" for="[^"]*">([^<]*)<\/label>/, b), ph: g(/placeholder="([^"]*)"/, b), clear: g(/<button type="button" class="gl-x" hidden>([^<]*)<\/button>/, b) };
    B.azAria = g(/<nav class="gl-az" aria-label="([^"]*)">/, b); B.azLetters = [...g(/<nav class="gl-az"[^>]*>(.*?)<\/nav>/, b).matchAll(/>([^<]*)<\/a>/g)].map((x) => x[1]).join('');
    B.empty = g(/<p class="gl-empty" hidden>([^<]*)<\/p>/, b); B.showmore = g(/<button type="button" class="gl-showmore">([^<]*)<\/button>/, b);
    const top = b.match(/<button type="button" class="gl-top" hidden aria-label="([^"]*)" title="([^"]*)">/); B.top = [top[1], top[2]];
    B.time = [g(/<time datetime="([^"]*)">/, b), g(/<time datetime="[^"]*">([^<]*)<\/time>/, b)];
    B.terms = [...b.matchAll(/<article class="gl-item" data-seri="([^"]*)" id="\w+-t-([^"]*)" data-q="([^"]*)"><details class="gl-d"><summary><span class="gl-hd"><span class="gl-term">([^<]*)<\/span><span class="gl-tags"><\/span><\/span><span class="gl-def">([^<]*)<\/span><\/summary><div class="gl-more">((?:<p class="gl-(?:used|ref)">[\s\S]*?<\/p>)*)<\/div><\/details><\/article>/g)].map((t) => {
      const o = { id: t[2], seri: t[1], t: t[4], d: t[5] };
      o.p = [...t[6].matchAll(/<p class="gl-(used|ref)">(?:<span>([^<]*)<\/span> )?((?:<a [^>]*>[^<]*<\/a>)*)(?:<span>([^<]*)<\/span>)?<\/p>/g)].map((p) => { const r = { cls: p[1] }; if (p[2]) r.label = p[2]; r.links = [...p[3].matchAll(/<a [^>]*>[^<]*<\/a>/g)].map((a) => parseLink(a[0])); if (p[4]) r.note = p[4]; return r; });
      return o;
    });
    B.terms.filter((t) => t.seri === 'a b').forEach((t) => { if (!out.both.includes(t.id)) out.both.push(t.id); }); delete B.terms; P.blocks[bl] = B;
  }
  out.pages[l] = P;
}
fs.writeFileSync(path.join(SRC, 'site', 'glosarium-preview.json'), JSON.stringify(out, null, 1));
console.log(out.both.length);
