'use strict';
// node tools/verify.js <repo>  : bandingkan out/ dengan berkas live (md5 + selisih).
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const repo = process.argv[2]; const OUT = path.join(__dirname, '..', 'out');
const md5 = (b) => crypto.createHash('md5').update(b).digest('hex');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
let same = 0, diff = 0;
for (const f of walk(OUT).filter((x) => x.endsWith('.html')).sort()) {
  const rel = path.relative(OUT, f); const live = path.join(repo, rel);
  const a = fs.readFileSync(f), b = fs.readFileSync(live);
  const ok = md5(a) === md5(b); ok ? same++ : diff++;
  console.log((ok ? 'SAMA   ' : 'BEDA   ') + md5(a).slice(0, 8) + ' ' + md5(b).slice(0, 8) + ' ' + a.length + '/' + b.length + ' ' + rel);
}
console.log(`identik ${same}, beda ${diff}`);
