'use strict';
// Pembungkus tata letak artikel: isi (anak) ditaruh di dalam .post-layout.
module.exports = { render(d, l, ctx, inner) { return '<div class="shell post-layout">\n' + inner + '</div>\n'; } };
