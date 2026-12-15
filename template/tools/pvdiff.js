// node tools/pvdiff.js <repo> [filter] [maxlen] : rangkum beda out/preview terhadap repo. Head dibandingkan sebagai himpunan baris (urutan diabaikan), body per baris.
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const R = process.argv[2], F = process.argv[3] || '', W = +process.argv[4] || 200;
const OUT = path.join(__dirname, '..', 'out');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const cnt = new Map();
for (const f of walk(path.join(OUT, 'preview')).filter((x) => x.endsWith('.html')).sort()) {
  const rel = path.relative(OUT, f); if (!rel.includes(F)) continue;
  const slug = rel.split('/')[2];
  const a = fs.readFileSync(f, 'utf8'), b = fs.readFileSync(path.join(R, rel), 'utf8');
  const ia = a.indexOf('</head>'), ib = b.indexOf('</head>');
  const H = (t) => { const m = new Map(); for (const l of t.split('\n').map((x) => x.trim()).filter(Boolean)) m.set(l, (m.get(l) || 0) + 1); return m; };
  const ha = H(a.slice(0, ia)), hb = H(b.slice(0, ib));
  const add = (k) => cnt.set(k, (cnt.get(k) || 0) + 1);
  for (const [l, n] of hb) if ((ha.get(l) || 0) < n) add('HEAD repo> ' + l.replace(slug, 'SLUG').slice(0, W));
  for (const [l, n] of ha) if ((hb.get(l) || 0) < n) add('HEAD build> ' + l.replace(slug, 'SLUG').slice(0, W));
  const t1 = path.join(os.tmpdir(), 'pva'), t2 = path.join(os.tmpdir(), 'pvb');
  fs.writeFileSync(t1, b.slice(ib).replace(/></g, '>\n<')); fs.writeFileSync(t2, a.slice(ia).replace(/></g, '>\n<'));
  let d = ''; try { cp.execSync('diff ' + t1 + ' ' + t2, { encoding: 'utf8' }); } catch (e) { d = e.stdout || ''; }
  for (const l of d.split('\n').filter((x) => /^[<>]/.test(x))) add('BODY ' + (l[0] === '<' ? 'repo' : 'build') + '> ' + l.slice(2).replace(slug, 'SLUG').slice(0, W));
}
for (const [k, n] of [...cnt].sort((x, y) => y[1] - x[1])) console.log(String(n).padStart(4) + ' ' + k);
