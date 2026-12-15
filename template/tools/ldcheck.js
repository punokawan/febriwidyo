// Bandingkan JSON-LD (diparse) hasil build vs live: daftar nilai per jalur, graf dikunci per @type.
const fs = require('fs'), path = require('path');
const R = process.argv[2];
const ld = (f) => JSON.parse(f.match(/<script id="structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const flat = (o, p, out) => {
  if (Array.isArray(o)) o.forEach((x, i) => flat(x, p + '[' + i + ']', out));
  else if (o && typeof o === 'object') { const g = o['@graph']; if (g) g.forEach((n) => flat(n, p + '/' + n['@type'], out)); else for (const k of Object.keys(o)) flat(o[k], p + '.' + k, out); }
  else out[p] = String(o);
  return out;
};
for (const f of process.argv.slice(3)) {
  const a = flat(ld(fs.readFileSync(path.join('out', f), 'utf8')), '', {}), b = flat(ld(fs.readFileSync(path.join(R, f), 'utf8')), '', {});
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort(), d = keys.filter((k) => a[k] !== b[k]);
  console.log(f + ': ' + (d.length ? d.length + ' beda' : 'JSON-LD sama'));
  d.forEach((k) => console.log('   ' + k + '\n      out : ' + (a[k] === undefined ? '(tidak ada)' : a[k].slice(0, 90)) + '\n      live: ' + (b[k] === undefined ? '(tidak ada)' : b[k].slice(0, 90))));
}
