'use strict';
const fs = require('fs'); const path = require('path');
const { renderSeries } = require('../src/templates/series');
module.exports = (ctx, write) => {
  const S = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'content', 'series', 'series-a.json'), 'utf8'));
  write(`blog/${S.slug}/index.html`, renderSeries(S, 'root', ctx));
  write(`blog/${S.slug}/id/index.html`, renderSeries(S, 'id', ctx));
  write(`blog/${S.slug}/en/index.html`, renderSeries(S, 'en', ctx));
  console.log('selesai: 3 halaman serial');
};
