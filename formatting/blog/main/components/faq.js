'use strict';
const { inline, plain } = require('../lib/md.js');
// daftar FAQ yang tampil; data yang sama dipakai untuk JSON-LD lewat faqEntities
const html = (items, hooks) => '<div class="faq-list">' + items.map((x) => '<details class="faq-item"><summary>' + inline(x.q, hooks) + '</summary><p>' + inline(x.a, hooks) + '</p></details>').join('\n') + '</div>';
const faqEntities = (items) => items.map((x) => ({ '@type': 'Question', name: plain(x.q), acceptedAnswer: { '@type': 'Answer', text: plain(x.a) } }));
module.exports = html;
module.exports.faqEntities = faqEntities;
