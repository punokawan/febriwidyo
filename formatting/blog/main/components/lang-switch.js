'use strict';
// Data untuk tombol bahasa (scripts/lang.js): judul, deskripsi, FAQ per bahasa, dan teks tombol salin dan checklist.
module.exports = function langConfig(ctx, art, page) {
  const ui = ctx.site.ui;
  const pick = (f) => ({ id: f('id'), en: f('en') });
  return {
    page,
    titles: pick((l) => art.head[l].title),
    descriptions: pick((l) => art.head[l].desc),
    faq: pick((l) => art.faqLd[l]),
    copy: pick((l) => ({ copy: ui[l].copy, done: ui[l].copied, fail: ui[l].copyFail, aria: ui[l].copyAria })),
    checklist: pick((l) => ({ count: ui[l].checklistCount, reset: ui[l].checklistReset, note: ui[l].checklistNote })),
  };
};
