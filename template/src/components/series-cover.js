'use strict';
// Sampul halaman serial draf (gambar dalam <figure class="sd-cover">, alamat bentuk root).
module.exports = { render(X, l, ctx) { return X.cover ? '  ' + ctx.shift(X.cover) + '\n' : ''; } };
