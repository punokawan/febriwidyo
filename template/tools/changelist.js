'use strict';
// node tools/changelist.js <out-lama> [filter] : bandingkan out/ dengan <out-lama> per halaman; tiap baris yang berubah diberi butir penyeragaman (B1..B11, X1, X2).
// Baris yang tidak cocok butir mana pun dicetak sebagai LAIN (harus nol). Keluaran: satu halaman per blok.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const OLD = path.resolve(process.argv[2]), NEW = path.join(__dirname, '..', 'out'), F = process.argv[3] || '';
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const RULES = [
  ['B1', /pv-banner/], ['B2', /name="robots"/], ['B5', /property="og:(url|image)"|name="twitter:image"/], ['B6', /preview-flag|<footer class="site-footer">/], ['B5', /"image": "|"mainEntityOfPage"/],
  ['B4', /rel="icon"|blog-v3\.css/], ['B5c', /Saat terbit: canonical/], ['B9', /Infrastructure|Infrastruktur|Security (&|&amp;) Infra|Keamanan (&|&amp;) Infra/], ['B7', /href="[^"]*\/(id|en)\/"/], ['B1', /Pratinjau, belum tayang|Preview, not live|^[<>] <\/div>$|^[<>] $|aria-hidden="true"> · </],
  ['B10', /faqLang|inLanguage/], ['X1', /<html lang=/], ['X2', /fromLocation\(\);/], ['B11', /never commit|never commit/], ['B8', /sp-next|series-pager/],
];
const out = []; let lain = 0, pages = 0;
for (const f of walk(NEW).filter((x) => x.endsWith('.html')).sort()) {
  const rel = path.relative(NEW, f); if (!rel.includes(F)) continue;
  const o = path.join(OLD, rel); const a = fs.readFileSync(f, 'utf8'), b = fs.existsSync(o) ? fs.readFileSync(o, 'utf8') : '';
  if (a === b) continue; pages++;
  fs.writeFileSync('/tmp/cl-a', b); fs.writeFileSync('/tmp/cl-b', a);
  let d = ''; try { cp.execSync('diff /tmp/cl-a /tmp/cl-b', { maxBuffer: 1 << 28 }); } catch (e) { d = e.stdout.toString(); }
  const tags = {}; const rest = [];
  for (const ln of d.split('\n').filter((x) => /^[<>] /.test(x))) {
    const norm = (x) => x.replace(/Infrastructure (&amp;|&) Security/g, 'Security $1 Infrastructure').replace(/Infrastruktur (&amp;|&) Keamanan/g, 'Keamanan $1 Infrastruktur');
    const hit = RULES.find((r) => r[1].test(ln));
    if (hit) { const k = hit[0] + (ln[0] === '<' ? '-' : '+'); tags[k] = (tags[k] || 0) + 1; } else { rest.push(ln.slice(0, 200)); }
  }
  lain += rest.length; out.push(rel + '\t' + Object.entries(tags).map(([k, v]) => k + ':' + v).join(' ') + (rest.length ? '\tLAIN:' + rest.length : ''));
  if (process.env.SHOW && rest.length) rest.slice(0, 6).forEach((x) => out.push('    ' + x));
}
console.log(out.join('\n')); console.log(JSON.stringify({ halamanBerubah: pages, barisLAIN: lain }));
