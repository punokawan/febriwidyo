'use strict';
module.exports = {
  render(d, l, ctx) {
    const flag = ctx.preview ? '<span class="preview-flag">' + (l === 'en' ? 'Draft · preview · not indexed' : 'Draf · pratinjau · tidak diindeks') + '</span>' : '';
    return '<footer class="site-footer"><div class="shell footer-row"><span>© 2026 Febrianto Widyoutomo</span>' + flag + '</div></footer>\n';
  },
};
