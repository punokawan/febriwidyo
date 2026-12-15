'use strict';
// Skrip pengalih bahasa (milik kerangka halaman; selalu pertama). Artikel: konfigurasi judul, deskripsi, FAQ, breadcrumb. Serial: judul tiap bahasa.
const { SITE, P } = require('./_lib');
const faq = require('./faq');
const breadcrumb = require('./breadcrumb');

module.exports = {
  script(ctx) {
    return ctx.kind === 'article' ? article(ctx) : series(ctx);
  },
};

function article(ctx) {
  const { page: art, ed, edition, sub, rootUrl } = ctx;
  const config = { titles: { en: ed.en.title, id: ed.id.title }, descriptions: { en: ed.en.desc, id: ed.id.desc } };
  if (ed.langScript === 'v2') config.breadcrumb = { en: breadcrumb.jsonld(ed, 'en', rootUrl, true), id: breadcrumb.jsonld(ed, 'id', rootUrl, true) };
  config.faq = { en: faq.jsonld(ctx, 'en', 'en', rootUrl), id: faq.jsonld(ctx, 'id', 'id', rootUrl) };
  const keys = ed.head[sub ? edition : 'en'].ld.cfgFaq;
  if (keys) for (const l of ['en', 'id']) { const f = config.faq[l]; config.faq[l] = Object.fromEntries(keys.map((k) => [k, f[k]])); }
  else if (ed.langScript === 'v2') for (const l of ['en', 'id']) { const f = config.faq[l]; config.faq[l] = { '@type': f['@type'], inLanguage: f.inLanguage, mainEntity: f.mainEntity }; }
  return P('script-lang-' + ed.langScript + '.js').replace(ed.cfgNoSemi ? '{{CONFIG}};' : '\0', '{{CONFIG}}').replace('{{CONFIG}}', () => JSON.stringify(config)).replace('{{L}}', edition)
    .replace('{{FROMLOC}}', () => sub ? P('fromloc-fixed.js').replace('{{L}}', edition).replace(ed.fromLocGap ? '\0' : '\n\n', '\n') : P('fromloc-root.js'));
}

function series(ctx) {
  const { ed, edition, sub } = ctx;
  const T = ed.head.T;
  return '<script>(function(){\nvar T={id:' + JSON.stringify(T.id) + ',en:' + JSON.stringify(T.en) + '},D="' + (sub ? edition : (ed.head.defLang || 'id')) + '";\n' + P('series-script-lang.js') + '})();</script>\n';
}
