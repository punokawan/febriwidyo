'use strict';
// Hero halaman serial: breadcrumb, kicker, judul, subjudul, tautan glosarium.
const { SITE } = require('./_lib');

module.exports = {
  render(X, l, ctx) {
    const gl = X.glossary ? '<p class="sub" style="margin-top:10px"><a href="' + ctx.sh('../glosarium/' + X.glossary.l + '/') + '">' + X.glossary.text + '</a></p>' : '';
    return '<section class="top"><div class="grid-bg" aria-hidden="true"></div><div class="shell">\n  <div class="list-hero">\n    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="' + SITE + '">' + X.crumb.home + '</a><span aria-hidden="true">/</span><a href="' + ctx.sh('../') + '">Blog</a><span aria-hidden="true">/</span><span>' + X.crumb.series + '</span></nav>\n' +
      '    <p class="kicker">' + X.kicker + '</p>\n    <h1>' + X.h1.pre + '<span class="accent">' + X.h1.accent + '</span></h1>\n    <p class="sub">' + X.sub + '</p>' + (X.facts ? '\n    <p class="sd-facts">' + X.facts + '</p>' : '') + gl + '\n  </div>\n</div></section>\n';
  },
};
