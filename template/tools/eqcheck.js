// node tools/eqcheck.js <repo> [filter] : untuk tiap berkas di out/, nilai SAMA (byte), URUTAN-HEAD (head sama setelah baris diurut dan dirapikan, body byte sama), atau BEDA.
const fs = require('fs'), path = require('path');
const R = process.argv[2], F = process.argv[3] || '';
const OUT = path.join(__dirname, '..', 'out');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const norm = (h) => h.split('\n').map((x) => x.trim()).filter(Boolean).sort().join('\n');
const cnt = { SAMA: 0, 'URUTAN-HEAD': 0, BEDA: 0 };
for (const f of walk(OUT).filter((x) => x.endsWith('.html')).sort()) {
  const rel = path.relative(OUT, f); if (!rel.includes(F)) continue;
  const a = fs.readFileSync(f, 'utf8'), b = fs.readFileSync(path.join(R, rel), 'utf8');
  let r = 'BEDA';
  if (a === b) r = 'SAMA';
  else { const i = a.indexOf('</head>'), j = b.indexOf('</head>'); if (a.slice(i) === b.slice(j) && norm(a.slice(0, i)) === norm(b.slice(0, j))) r = 'URUTAN-HEAD'; }
  cnt[r]++; console.log(r.padEnd(12) + rel);
}
console.log(JSON.stringify(cnt));
