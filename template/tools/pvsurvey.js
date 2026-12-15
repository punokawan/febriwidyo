'use strict';
// node tools/pvsurvey.js [dir] : matriks fitur pratinjau per halaman (banner, robots, og, footer, jalur aset), dikelompokkan.
const fs = require('fs'), path = require('path');
const root = process.argv[2] || path.join(__dirname, '..', 'out', 'preview', 'blog');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const rows = {};
for (const f of walk(root).filter((x) => x.endsWith('index.html'))) {
  const h = fs.readFileSync(f, 'utf8');
  const bn = (h.match(/<div class="pv-banner[^"]*"/g) || []).join('|').replace(/<div class=/g, '');
  const k = ['ban=' + (bn || '-'), 'rob=' + (h.match(/<meta name="robots"/g) || []).length, 'ogu=' + /<meta property="og:url"/.test(h), 'ogi=' + /<meta property="og:image" /.test(h),
    'foot=' + /preview-flag/.test(h.replace(/<style[\s\S]*?<\/style>/g, '')), 'css=' + (h.match(/<link rel="stylesheet" href="((?:\.\.?\/)+blog-v3\.css)"/) || [0, '-'])[1].replace(/\.\.\//g, 'U').replace('./', 'D')].join(' ');
  (rows[k] = rows[k] || []).push(path.relative(root, f));
}
for (const k in rows) console.log(rows[k].length + '\t' + k + '\t' + rows[k].slice(0, 2).join(' '));
