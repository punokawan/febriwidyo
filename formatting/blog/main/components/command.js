'use strict';
const { esc, escAttr } = require('../lib/md.js');
// label "di mana dijalankan" + blok kode; tombol salin dipasang oleh scripts/copy.js
module.exports = (title, code, mod) => '<p class="where"><strong>' + esc(title) + '</strong></p>\n' + codeBlock(code, mod);
function codeBlock(code, mod) {
  return '<pre' + (mod === 'wrap' ? ' class="pre-wrap"' : mod === 'wrapscroll' ? ' class="pre-wrap pre-scroll"' : '') + '><code>' + esc(code) + '</code></pre>';
}
module.exports.codeBlock = codeBlock;
