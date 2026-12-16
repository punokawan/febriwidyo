'use strict';
// Pemeriksa glosarium: hubungan artikel ke istilah ada di data/contents/<slug>/meta.json (field "glosarium": [kunci istilah]).
// Kunci istilah = "k" bila ada, selain itu "id" (data/glosarium.json). Dipakai build.js dan check.js.
// Galat: artikel terbit tanpa "glosarium" (kecuali "glosarium": false), kunci tidak dikenal, istilah hanya di satu bahasa.
// Peringatan: draf tanpa "glosarium", istilah yang tidak dipakai artikel terbit (atau terbit dan draf bila preview).
const fs = require('fs');
const path = require('path');

module.exports = function checkGlosarium(dataDir, preview) {
  const errors = [], warnings = [];
  const G = JSON.parse(fs.readFileSync(path.join(dataDir, 'glosarium.json'), 'utf8'));
  const key = (t) => t.k || t.id;
  const keys = { id: new Set(G.terms.id.map(key)), en: new Set(G.terms.en.map(key)) };
  for (const k of keys.id) if (!keys.en.has(k)) errors.push('istilah hanya ada di satu bahasa: ' + k + ' (ada di ID, tidak ada di EN)');
  for (const k of keys.en) if (!keys.id.has(k)) errors.push('istilah hanya ada di satu bahasa: ' + k + ' (ada di EN, tidak ada di ID)');
  const used = new Set();
  const cdir = path.join(dataDir, 'contents');
  for (const slug of fs.readdirSync(cdir).sort()) {
    const m = JSON.parse(fs.readFileSync(path.join(cdir, slug, 'meta.json'), 'utf8'));
    if (m.status === 'proposal') continue;
    const g = m.glosarium;
    if (g === false) continue;
    if (g === undefined && m.status === 'draft' && !preview) continue;
    if (g === undefined || (Array.isArray(g) && !g.length)) {
      (m.status === 'published' ? errors : warnings).push(slug + ': ' + (m.status === 'published' ? 'artikel terbit' : 'draf') + ' tanpa "glosarium" di meta.json (isi minimal 1 kunci istilah, atau "glosarium": false bila sengaja)');
      continue;
    }
    if (!Array.isArray(g)) { errors.push(slug + ': "glosarium" harus daftar kunci istilah atau false'); continue; }
    for (const k of g) {
      if (!keys.id.has(k) && !keys.en.has(k)) errors.push(slug + ': kunci glosarium tidak ada di data/glosarium.json: ' + k);
      else if (m.status === 'published' || preview) used.add(k);
    }
  }
  for (const k of keys.id) if (!used.has(k)) warnings.push('istilah tidak dipakai artikel ' + (preview ? 'terbit atau draf' : 'terbit') + ' mana pun: ' + k);
  return { errors, warnings };
};
