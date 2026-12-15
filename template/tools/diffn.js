// node tools/diffn.js <repo> <relpath> [n] : selisih head (baris diurut) lalu selisih body (karakter pertama per baris).
const fs = require('fs'), path = require('path');
const [R, rel, N] = process.argv.slice(2);
const a = fs.readFileSync(path.join(__dirname, '..', 'out', rel), 'utf8'), b = fs.readFileSync(path.join(R, rel), 'utf8');
const [ia, ib] = [a.indexOf('</head>'), b.indexOf('</head>')];
const L = (h) => h.split('\n').map((x) => x.trim()).filter(Boolean);
const ha = L(a.slice(0, ia)), hb = L(b.slice(0, ib));
const cut = (s) => s.slice(0, 200);
ha.filter((x) => !hb.includes(x)).forEach((x) => console.log('HEAD out saja : ' + cut(x)));
hb.filter((x) => !ha.includes(x)).forEach((x) => console.log('HEAD live saja: ' + cut(x)));
const A = a.slice(ia).split('\n'), B = b.slice(ib).split('\n'); let shown = 0;
for (let i = 0; i < Math.max(A.length, B.length) && shown < (+N || 4); i++) {
  const x = A[i] || '', y = B[i] || ''; if (x === y) continue;
  let k = 0; while (k < x.length && x[k] === y[k]) k++; let ex = x.length, ey = y.length; while (ex > k && ey > k && x[ex - 1] === y[ey - 1]) { ex--; ey--; }
  console.log('BODY L' + (i + 1) + ' out : ' + JSON.stringify(x.slice(Math.max(0, k - 40), ex + 20)).slice(0, 300)); console.log('BODY L' + (i + 1) + ' live: ' + JSON.stringify(y.slice(Math.max(0, k - 40), ey + 20)).slice(0, 300)); shown++;
}
