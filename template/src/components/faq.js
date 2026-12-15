'use strict';
// FAQ ditulis sekali di data (ed.faq[bahasa] = [{q, a}] dengan HTML tampil).
// Komponen ini membuat daftar yang tampil (penanda {{faq}} di isi artikel) dan simpul FAQPage JSON-LD (teks polos).
const { strip, faqItems } = require('./_lib');

module.exports = {
  inline: true, // dirender lewat penanda {{faq}} di isi artikel, bukan sebagai bagian tersendiri
  render(d, l, ctx) {
    const items = faqItems(ctx.ed, ctx.edition, l);
    const ind = ctx.ed.faqIndent || 0;
    const sep = ind ? '\n' + ' '.repeat(ind) : '\n';
    return '<div class="faq-list">' + items.map((f) => '<details class="faq-item"><summary>' + f.q + '</summary><p>' + f.a + '</p></details>').join(sep) + (ind ? '\n' + ' '.repeat(ind - 2) : '') + '</div>';
  },
  // Simpul FAQPage untuk bahasa l. Hasil tanpa kunci tambahan; pemanggil memilih kunci yang diperlukan.
  jsonld(ctx, l, faqLang, rootUrl) {
    const items = faqItems(ctx.ed, ctx.edition, faqLang || l);
    return { '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: strip(f.q), acceptedAnswer: { '@type': 'Answer', text: strip(f.a) } })), inLanguage: faqLang, url: rootUrl };
  },
};
