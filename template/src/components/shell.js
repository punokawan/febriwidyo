'use strict';
// Pembungkus .shell untuk isi halaman serial.
module.exports = { render(d, l, ctx, inner) { return '<div class="shell">\n' + inner + '</div>\n'; } };
