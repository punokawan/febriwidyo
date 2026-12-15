'use strict';
// Pengekstrak sekali jalan: halaman start-here dari repo -> src/site/start-here.json + partials gaya. Pemakaian: node tools/extract-starthere.js <repo>
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const REPO = path.resolve(process.argv[2]); const SRC = path.join(__dirname, '..', 'src');
const SITE = 'https://punokawan.github.io/febriwidyo/';
const out = {};
const style = (s) => { const n = 'sh-' + crypto.createHash('md5').update(s).digest('hex').slice(0, 6) + '.html'; fs.writeFileSync(path.join(SRC, 'partials', n), s); return '@' + n; };
for (const [key, base] of [['live', 'blog'], ['preview', 'preview/blog']]) for (const l of ['id', 'en']) {
  const h = fs.readFileSync(path.join(REPO, base, 'start-here', l, 'index.html'), 'utf8');
  const g = (re) => { const m = h.match(re); if (!m) throw new Error(key + l + ' ' + re); return m[1]; };
  const styles = [...h.matchAll(/<style[^>]*>[\s\S]*?<\/style>\n/g)].map((m) => ({ i: m.index, s: m[0] }));
  const ogAt = h.indexOf('<meta property="og:type"');
  const pre = styles.filter((x) => x.i < ogAt), post = styles.filter((x) => x.i > ogAt);
  const keep = (x) => !/\.pv-banner/.test(x.s) || !/^<style>\.pv-banner/.test(x.s);
  const di = [...h.matchAll(/<li( class="sh-draft")?><span class="sh-n">\d+<\/span><span class="sh-body">(?:<a href="\.\.\/\.\.\/([^/]+)\/[a-z]{2}\/">([^<]*)<\/a>|<span>([^<]*)<\/span>)<span class="sh-badge( is-pub)?">([^<]*)<\/span><\/span><\/li>/g)];
  const ld = JSON.parse(g(/<script type="application\/ld\+json">(.*)<\/script>/));
  const slugsInLd = ld.mainEntity.itemListElement.map((x) => x.url.match(/blog\/([^/]+)\/[a-z]{2}\/$/)[1]);
  const levels = [...h.matchAll(/<section class="sh-level" aria-labelledby="(sh-\w+)"><h2 id="\1">([^<]*)<\/h2><p class="sh-desc">([^<]*)<\/p><p class="sh-why">([^<]*)<\/p><ol class="sh-path">([\s\S]*?)<\/ol><\/section>/g)].map((m) => ({
    id: m[1], h: m[2], desc: m[3], why: m[4],
    items: [...m[5].matchAll(/<li( class="sh-draft")?><span class="sh-n">\d+<\/span><span class="sh-body">(?:<a href="\.\.\/\.\.\/([^/]+)\/[a-z]{2}\/">([^<]*)<\/a>|<span>([^<]*)<\/span>)<span class="sh-badge( is-pub)?">([^<]*)<\/span><\/span><\/li>/g)].map((x) => { const t = x[3] || x[4]; const o = { t, badge: x[6] }; if (x[2]) o.slug = x[2]; else { const f = ld.mainEntity.itemListElement.find((e) => e.name === t); if (f) o.slug = f.url.match(/blog\/([^/]+)\/[a-z]{2}\/$/)[1]; o.draft = true; } return o; }),
  }));
  const nav = [...g(/<div class="nav-links">(.*?)<\/div>/).matchAll(/>([^<]+)<\/a>/g)].map((m) => m[1]);
  const cr = h.match(/<nav class="breadcrumb"[^>]*><a href="[^"]*">([^<]*)<\/a><span aria-hidden="true">\/<\/span><a href="[^"]*">([^<]*)<\/a><span aria-hidden="true">\/<\/span><span>([^<]*)<\/span>/);
  out[key + '-' + l] = {
    title: g(/<title>(.*)<\/title>/), desc: g(/<meta name="description" content="([^"]*)"/), og: g(/<meta property="og:image" content="([^"]*)"/).replace(SITE, ''), ogAlt: g(/<meta property="og:image:alt" content="([^"]*)"/),
    stylesA: pre.filter(keep).map((x) => style(x.s)), stylesB: post.map((x) => style(x.s)),
    nav, crumb: [cr[1], cr[3]], kicker: g(/<p class="kicker">([^<]*)<\/p>/), h1: g(/<h1>([^<]*)<\/h1>/), sub: g(/<p class="sub">([^<]*)<\/p>/), levels,
  };
  void di; void slugsInLd;
}
fs.writeFileSync(path.join(SRC, 'site', 'start-here.json'), JSON.stringify(out, null, 1));
console.log(Object.keys(out).map((k) => k + ': ' + out[k].levels.map((x) => x.items.length).join('/') + ' A' + out[k].stylesA.length + ' B' + out[k].stylesB.length).join('\n'));
