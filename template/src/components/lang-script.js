'use strict';
// Skrip pengalih bahasa (milik kerangka halaman; selalu pertama). Artikel: konfigurasi judul, deskripsi, FAQ, breadcrumb. Serial: judul tiap bahasa.
const { SITE, P } = require('./_lib');
const faq = require('./faq');
const breadcrumb = require('./breadcrumb');

const ls = (ctx) => (typeof ctx.ed.langScript === 'object' ? ctx.ed.langScript[ctx.edition] : ctx.ed.langScript); // string, atau {id, en} bila beda per berkas

module.exports = {
  script(ctx) {
    if (ls(ctx) === 'none') return ''; // halaman satu bahasa tanpa pengalih
    return ctx.kind === 'article' ? article(ctx) : series(ctx);
  },
};

function article(ctx) {
  const { page: art, ed, edition, sub, rootUrl } = ctx; const LS = ls(ctx);
  const config = { titles: { en: ed.en.cfgTitle || ed.en.title, id: ed.id.cfgTitle || ed.id.title }, descriptions: { en: ed.en.cfgDesc || ed.en.desc, id: ed.id.cfgDesc || ed.id.desc } };
  if (LS === 'v2') config.breadcrumb = { en: breadcrumb.jsonld(ed, 'en', rootUrl, true), id: breadcrumb.jsonld(ed, 'id', rootUrl, true) };
  config.faq = { en: faq.jsonld(ctx, 'en', 'en', rootUrl), id: faq.jsonld(ctx, 'id', 'id', rootUrl) };
  const keys = ed.head[sub ? edition : 'en'].ld.cfgFaq;
  const fid = ed.head[sub ? edition : 'en'].ld.cfgFaqId;
  if (keys) for (const l of ['en', 'id']) { const f = config.faq[l]; if (fid) f['@id'] = fid[l]; config.faq[l] = Object.fromEntries(keys.map((k) => [k, f[k]])); }
  else if (LS === 'v2') for (const l of ['en', 'id']) { const f = config.faq[l]; config.faq[l] = { '@type': f['@type'], inLanguage: f.inLanguage, mainEntity: f.mainEntity }; }
  return P('script-lang-' + LS + '.js').replace(ed.cfgNoSemi ? '{{CONFIG}};' : '\0', '{{CONFIG}}').replace('{{CONFIG}}', () => JSON.stringify(config)).replace('{{L}}', edition)
    .replace('{{FROMLOC}}', () => sub ? P('fromloc-fixed.js').replace('{{L}}', edition).replace(ed.fromLocGap ? '\0' : '\n\n', '\n') : ed.rootFixed ? P('fromloc-fixed.js').replace('{{L}}', ed.rootFixed).replace(ed.fromLocGap ? '\0' : '\n\n', '\n') : P('fromloc-root.js') + (ed.fromLocDup ? 'fromLocation();\n' : ''));
}

function series(ctx) {
  const { ed, edition, sub } = ctx;
  const T = ed.head.T;
  return '<script>(function(){\nvar T={' + (ed.head.tQuoted ? '"id"' : 'id') + ':' + JSON.stringify(T.id) + ',' + (ed.head.tQuoted ? '"en"' : 'en') + ':' + JSON.stringify(T.en) + '},D="' + (sub ? edition : (ed.head.defLang || 'id')) + '";\n' + P('series-script-lang.js') + '})();</script>\n';
}
