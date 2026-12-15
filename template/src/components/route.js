'use strict';
// Peta urutan baca (jalur/lane + node) dan kotak peringatan.
module.exports = {
  render(X, l, ctx) {
    const A = (a) => ctx.sh('../' + a.s + '/' + a.l + '/');
    const node = (n) => '<li class="rm-node ' + n.st + '"><span class="rm-code">' + n.code + '</span><span class="rm-text"><span class="rm-title">' + (n.a ? '<a href="' + A(n.a) + '">' + n.title + '</a>' : n.title) + '</span><span class="rm-state">' + n.state + '</span></span></li>';
    const lane = (ln, i) => '<section class="' + ln.cls + '" aria-labelledby="' + l + '-rm-' + (i + 1) + '"><div class="rm-head"><span class="rm-tag">' + ln.tag + '</span><h3 id="' + l + '-rm-' + (i + 1) + '">' + ln.h + '</h3><p>' + ln.p + '</p></div><ol class="rm-track" style="--n:' + ln.n + '">' + ln.nodes.map(node).join('') + '</ol></section>';
    const fk = (t) => '<p class="rm-fork" aria-hidden="true"><span>' + t + '</span></p>';
    const per = X.lanes.some((ln) => ln.fork !== undefined); // jeda per jalur (halaman serial draf) atau satu jeda setelah jalur pertama
    const rest = X.lanes.slice(1).map((ln, i) => (per ? fk(ln.fork) : '') + lane(ln, i + 1)).join('');
    return '  <h2 id="' + l + '-order">' + X.order + '</h2>\n  <div class="route-map">' + lane(X.lanes[0], 0) + (per ? '' : fk(X.fork)) +
      (X.laneWrap ? '<div class="rm-next">' + rest + '</div>' : rest) + '</div>\n' + (X.warn ? '  <div class="warn-box"><p>' + X.warn + '</p></div>\n' : '');
  },
};
