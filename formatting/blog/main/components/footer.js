'use strict';
// pv: halaman draft atau usulan (pratinjau) memuat tanda "Draf · pratinjau" di kaki halaman
module.exports = (ctx, L, pv) => '<footer class="site-footer"><div class="shell footer-row"><span>© 2026 ' + ctx.site.author.name + '</span>' + (pv ? '<span class="preview-flag">' + ctx.site.ui[L].pvFooter + '</span>' : '') + '</div></footer>';
