'use strict';
module.exports = {
  render(X, l, ctx) { return '  <p class="sub" style="margin:28px 0 48px"><time datetime="' + ctx.page.dateModified + '">' + X.date + '</time></p>\n'; },
};
