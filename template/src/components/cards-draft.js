'use strict';
// Kartu artikel halaman serial draf: kartu Draf (ada tautan) dan Usulan (tanpa tautan), dengan label seri, hasil baca, tingkat, dan perkiraan terbit.
module.exports = {
  render(X, l, ctx) {
    const { sh } = ctx;
    // sTag {s:huruf, n:urutan, t:1} diturunkan dari data seri: label "Serial G · n/total" dan judul "Bagian n dari total, Serial G" (+ " · judul seri" bila t).
    const tag = (g) => { if (!g.s) return g; const S = ctx.global.seriesList.find((x) => x.letter === g.s); const id = l === 'id', w = id ? 'Serial' : 'Series'; return { text: w + ' ' + g.s + ' · ' + g.n + '/' + S.total, title: (id ? 'Bagian ' + g.n + ' dari ' + S.total : 'Part ' + g.n + ' of ' + S.total) + ', ' + w + ' ' + g.s + (g.t ? ' · ' + S.title[l] : '') }; };
    const card = (c) => {
      const u = c.a ? sh('../' + c.a.s + '/' + c.a.l + '/') : null;
      const i = c.img, img = '<img src="' + sh(i.src) + '"' + (i.srcset ? ' srcset="' + i.srcset.split(', ').map((p) => sh(p.split(' ')[0]) + ' ' + p.split(' ')[1]).join(', ') + '" sizes="' + i.sizes + '"' : '') + ' width="' + i.w + '" height="' + i.h + '" alt="' + i.alt + '" loading="lazy"' + (i.dec ? ' decoding="async"' : '') + ' />';
      const media = u ? '<a class="card-media" href="' + u + '" tabindex="-1" aria-hidden="true"' + (c.aStyle ? ' style="' + c.aStyle + '"' : '') + '>' + img + (c.label || '') + '</a>' : '<div class="card-media"' + (c.noAria ? '' : ' aria-hidden="true"') + '>' + img + '</div>';
      const meta = '<span class="lvl ' + c.lvl.cls + '" title="' + c.lvl.title + '"><b aria-hidden="true"><i></i><i></i><i></i></b>' + c.lvl.label + '</span>' + (c.read ? '<span>·</span><span>' + c.read + '</span>' : '') + '<span class="ml-date">' + c.date + '</span>';
      return '<article class="' + c.cls + '">' + media + '<div class="card-body"><div class="card-top"><span class="cat">' + c.cat + '</span><span class="s-tag" title="' + tag(c.sTag).title + '">' + tag(c.sTag).text + '</span><span class="' + c.badge.cls + '">' + c.badge.text + '</span></div>' +
        '<h3>' + (u ? '<a href="' + u + '">' + c.title + '</a>' : c.title) + '</h3>' + (c.blurb ? '<p>' + c.blurb + '</p>' : '') + '<p class="card-out">' + c.out + '</p><p class="meta-line">' + meta + '</p></div></article>';
    };
    return '  <h2 id="' + l + '-list" style="margin-top:32px">' + X.list + '</h2>\n  <div class="card-grid">' + X.cards.map(card).join('') + '</div>\n';
  },
};
