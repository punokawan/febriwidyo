'use strict';
// Isi artikel dari berkas body per bahasa. Penanda {{nama}} diganti keluaran komponen bernama itu (mis. {{faq}}).
module.exports = {
  render(D, l, ctx) {
    const { ed, edition } = ctx;
    let html = edition === 'id' && ed.idBody && ed.idBody[l] ? ed.idBody[l] : D.body;
    html = html.replace(/\{\{(\w[\w-]*)\}\}/g, (m, name) => {
      const c = ctx.component(name);
      if (!c || !c.render) throw new Error('komponen "' + name + '" tidak ada (penanda ' + m + ')');
      return c.render(D, l, ctx);
    });
    return ctx.shift(html) + '\n';
  },
};
