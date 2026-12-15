'use strict';
// Daftar kartu artikel pada halaman serial. Judul kartu: X.cards[i].title, atau judul artikel sasaran bila kosong.
module.exports = {
  render(X, l, ctx) {
    const { sh } = ctx;
    const A = (a) => sh('../' + a.s + '/' + a.l + '/');
    const card = (c) => {
      const u = A(c.a), d = (f) => sh('../' + c.a.s + '/' + f);
      const im = c.img.srcset && !(ctx.ed.pv || {}).png
        ? '<picture><source type="image/webp" srcset="' + c.img.srcset.split(', ').map((p) => d(p.split(' ')[0]) + ' ' + p.split(' ')[1]).join(', ') + '" sizes="' + c.img.sizes + '" /><img src="' + d(c.img.src) + '" width="' + c.img.w + '" height="' + c.img.h + '" alt="" loading="lazy" /></picture>'
        : '<img src="' + d(c.img.src) + '" width="' + c.img.w + '" height="' + c.img.h + '" alt="" loading="lazy" />';
      const title = c.title || ctx.global.articles[c.a.s].editions.page[l].title;
      return '<article class="card"><a class="card-media" href="' + u + '" tabindex="-1" aria-hidden="true">' + im + '</a><div class="card-body"><div class="card-top"><span class="cat">' + c.cat + '</span><span class="badge-new">' + c.badge + '</span></div><h3><a href="' + u + '">' + title + '</a></h3><p>' + c.blurb + '</p><p><a href="' + u + '">' + c.read + '</a></p></div></article>';
    };
    return '  <h2 id="' + l + '-list" style="margin-top:32px">' + X.list + '</h2>\n  <div class="card-grid">' + X.cards.map(card).join('') + '</div>\n';
  },
};
