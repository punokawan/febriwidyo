'use strict';
// Simpul BreadcrumbList JSON-LD dari judul halaman (satu sumber: judul di data).
const { SITE } = require('./_lib');
const I18N = require('../i18n.json');

module.exports = {
  jsonld(ed, l, itemUrl, noItem) {
    return { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: I18N[l].home, item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: SITE + 'blog/' },
      { '@type': 'ListItem', position: 3, name: ed[l].title, ...(noItem ? {} : { item: itemUrl }) },
    ] };
  },
};
