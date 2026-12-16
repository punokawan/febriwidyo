'use strict';
const fs = require('fs');
const { esc, escAttr } = require('./md.js');

const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (v[k] === undefined ? m : v[k]));

// angka 1 sampai 12 sebagai kata berhuruf awal besar (untuk penanda {N} di teks seri); di atas itu angka biasa
const NUM_WORDS = {
  id: ['Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas', 'Dua belas'],
  en: ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'],
};
const numWord = (n, lang) => NUM_WORDS[lang][n - 1] || String(n);

function fmtDate(iso, lang, site) {
  const [y, m, d] = iso.split('-').map(Number);
  const mon = site.months[lang][m - 1];
  return lang === 'id' ? d + ' ' + mon + ' ' + y : mon + ' ' + d + ', ' + y;
}

// ukuran gambar dari kepala berkas webp (VP8, VP8L, VP8X)
function webpSize(file) {
  const b = fs.readFileSync(file);
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (kind === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
  if (kind === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error('webp tidak dikenal: ' + file);
}

// theme (accent, accentInk, ...) menjadi variabel CSS
const THEME_VARS = { accent: '--accent', accentInk: '--accent-ink', accentSoft: '--accent-soft', accentHi: '--accent-hi' };
function themeCss(...themes) {
  const merged = Object.assign({}, ...themes.filter(Boolean));
  const rows = Object.keys(THEME_VARS).filter((k) => merged[k]).map((k) => THEME_VARS[k] + ':' + merged[k] + ';');
  return rows.length ? ':root{' + rows.join('') + '}' : '';
}

module.exports = { esc, escAttr, fill, numWord, fmtDate, webpSize, themeCss };
