'use strict';
// Kerangka halaman tunggal (artikel dan serial): head, kepala situs + tombol bahasa, <main>, footer, skrip.
// Isi <main> dirakit dari daftar components di data tiap edisi; tiap komponen ada di src/components/<nama>.js.
const fs = require('fs');
const path = require('path');
const { SITE, shiftHtml, deeper } = require('../../tools/lib');
const { P } = require('../components/_lib');

// Komponen dimuat dari folder: menambah komponen cukup menambah berkas (nama berkas = nama komponen).
const DIR = path.join(__dirname, '..', 'components');
const COMP = {};
for (const f of fs.readdirSync(DIR)) if (f.endsWith('.js') && !f.startsWith('_')) COMP[f.slice(0, -3)] = require(path.join(DIR, f));

// Item daftar: "nama" atau {pembungkus: [anak...]}. Mengembalikan [nama, anak|null].
const parts = (item) => (typeof item === 'string' ? [item, null] : [Object.keys(item)[0], Object.values(item)[0]]);
function names(list, out = []) {
  for (const it of list) { const [n, kids] = parts(it); out.push(n); if (kids) names(kids, out); }
  return out;
}
const need = (n) => { if (!COMP[n]) throw new Error('komponen tidak ada: ' + n + ' (src/components/' + n + '.js)'); return COMP[n]; };

// edition: 'root' | 'id' | 'en'. global: { seriesList, seriesOf, articles }.
function renderPage(page, edition, global) {
  const sub = edition !== 'root';
  const ed = page.editions[edition] || page.editions[sub ? 'page' : 'root'];
  const kind = page.kind;
  const rootUrl = SITE + 'blog/' + page.slug + '/';
  const used = names(ed.components);
  const preview = used.includes('preview');
  const ctx = {
    kind, page, ed, edition, preview, sub, global, rootUrl,
    url: rootUrl + (sub ? edition + '/' : ''),
    htmlLang: kind === 'article' ? (edition === 'root' ? (ed.htmlLang || ed.defLang || 'en') : edition) : (sub ? edition : 'id'),
    headKey: edition === 'root' ? 'en' : edition,
    HOME_REL: sub ? '../../../' : '../../', BLOG: sub ? '../../' : '../',
    shift: (h) => (sub ? shiftHtml(h) : h), // alamat bentuk root -> bentuk halaman
    sh: (u) => (sub ? deeper(u) : u),
    component: (n) => { if (!used.includes(n)) throw new Error('komponen "' + n + '" dipakai tetapi tidak ada di components halaman ' + page.slug); return need(n); },
  };
  ctx.HOME = ed.absHome ? SITE : ctx.HOME_REL;
  const blockData = (l) => (ed.blocksFrom ? { ...page.editions[ed.blocksFrom][l], ...ed[l] } : ed[l]);
  const LANGS = (Array.isArray(ed.langs) ? ed.langs : ed.langs && ed.langs[edition]) || page.langOrder || ['en', 'id']; // ed.langs: daftar, atau per berkas {id:[..], en:[..]} untuk halaman satu bahasa

  const hooks = (h) => used.map((n) => need(n)[h]).map((f, i) => (f ? f(ctx) : null)).filter((x) => x !== null);
  const headLines = used.flatMap((n) => (need(n).head ? need(n).head(ctx) : []));
  // awalan '+' pada ed.styles: gaya ditempel tanpa baris baru setelah baris sebelumnya (dipakai di beberapa halaman pratinjau)
  const styles = (ed.styles || []).reduce((acc, s0) => { const j = s0.startsWith('+'), s = j ? s0.slice(1) : s0; const t0 = (s.startsWith('@') ? P(s.slice(1)) : s), t = preview ? t0.split(COMP.preview.DRAFT_CSS).join('') : t0; return (j ? acc.replace(/\n$/, '') : acc) + (t.endsWith('\n') ? t : t + '\n'); }, '\n' + headLines.join('\n') + '\n');
  const head = '<!doctype html>\n<html lang="' + (kind === 'article' && edition === 'root' && typeof ed.defLang === 'string' ? ed.defLang : ctx.htmlLang) + '"><head>\n<meta charset="utf-8" />\n<meta name="viewport" content="width=device-width, initial-scale=1" />\n<meta name="theme-color" content="#f7f4ec" />' +
    styles + '</head><body>\n' + used.map((n) => (need(n).bodyStart ? need(n).bodyStart(ctx) : '')).join('');

  function render(list, d, l) {
    return list.map((it) => {
      const [n, kids] = parts(it); const c = need(n);
      if (c.inline || !c.render) return '';
      return c.render(d, l, ctx, kids ? render(kids, d, l) : undefined);
    }).join('');
  }
  const block = (l) => {
    const d = blockData(l);
    const hidden = kind === 'article' && !(((typeof ed.defLang === 'object' ? ed.defLang[edition] : ed.defLang) ? l === (typeof ed.defLang === 'object' ? ed.defLang[edition] : ed.defLang) : sub ? l === edition : l === 'en')) ? ' hidden' : '';
    return '<div lang="' + l + '" data-language="' + l + '"' + hidden + '>\n' + (ed.blkGap ? '\n' : '') + COMP.header.render(d, l, ctx) + '<main' + (page.mainCls ? ' class="' + page.mainCls + '"' : '') + '>\n' + render(ed.components, d, l) + '</main>\n' + COMP.footer.render(d, l, ctx) + '</div>\n';
  };

  const scripts = COMP['lang-script'].script(ctx) + used.map((n) => (need(n).script ? need(n).script(ctx) : '')).join('');
  return head + LANGS.map(block).join('') + scripts + (ed.bodyGap ? '\n' : '') + '</body></html>\n';
}

module.exports = { renderPage, COMP };
