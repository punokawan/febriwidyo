'use strict';
// Pembantu bersama: path relatif antar-varian, format tanggal/teks.
const SITE = 'https://punokawan.github.io/febriwidyo/';
const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);

// Konten disimpan dalam bentuk "root" (relatif terhadap blog/<slug>/).
// Varian id/ dan en/ satu folder lebih dalam: ./x -> ../x dan ../x -> ../../x.
const deeper = (u) => /^(https?:|#|data:|mailto:|mailto)/.test(u) ? u : u.startsWith('./') ? '../' + u.slice(2) : u.startsWith('../') ? '../' + u : u;
const shallower = (u) => /^(https?:|#|data:|mailto:)/.test(u) ? u : u.startsWith('../../') || (u.startsWith('../') && u.slice(3).startsWith('..')) ? u.slice(3) : u.startsWith('../') ? './' + u.slice(3) : u;
function mapUrls(html, fn) {
  html = html.replace(/srcset="([^"]*)"/g, (m, v) => 'srcset="' + v.split(',').map((p) => { p = p.trim(); const i = p.indexOf(' '); return i < 0 ? fn(p) : fn(p.slice(0, i)) + p.slice(i); }).join(', ') + '"');
  return html.replace(/((?<![a-z])(?:href|src)=")([^"]*)"/g, (m, a, u) => a + fn(u) + '"');
}
const shiftHtml = (h) => mapUrls(h, deeper);
const unshiftHtml = (h) => mapUrls(h, shallower);

function dateLabel(iso, i18n) {
  const [y, m, d] = iso.split('-').map(Number);
  return fmt(i18n.dateFmt, { mon: i18n.months[m - 1], d, y });
}
module.exports = { SITE, fmt, shiftHtml, unshiftHtml, deeper, shallower, dateLabel };
