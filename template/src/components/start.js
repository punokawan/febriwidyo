'use strict';
// Kotak "Mulai dari mana?" (opsional; tidak tampil bila blok tidak punya X.start).
module.exports = {
  render(X, l, ctx) {
    if (!X.start) return '';
    const A = (a) => ctx.sh('../' + a.s + '/' + a.l + '/');
    return '  <section class="start-pick" aria-labelledby="' + l + '-start"><h2 id="' + l + '-start">' + X.start.h + '</h2><p>' + ctx.shift(X.start.p) + '</p><ul class="start-list">' +
      X.start.items.map((it) => '<li>' + (it.a ? '<a href="' + A(it.a) + '">' + it.label + '</a>' : '<strong>' + it.label + '</strong>') + '<span>' + it.note + '</span></li>').join('') + '</ul><p class="start-note">' + X.start.note + '</p></section>\n';
  },
};
