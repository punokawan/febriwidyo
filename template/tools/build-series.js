'use strict';
const fs = require('fs'); const path = require('path');
const { renderSeries } = require('../src/templates/series');
module.exports = (ctx, write) => {
  const S = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'content', 'series', 'series-a.json'), 'utf8'));
  write(`blog/${S.slug}/index.html`, renderSeries(S, 'root', ctx));
  write(`blog/${S.slug}/id/index.html`, renderSeries(S, 'id', ctx));
  write(`blog/${S.slug}/en/index.html`, renderSeries(S, 'en', ctx));
  const { renderSeriesLite } = require('../src/templates/series-lite');
  let n = 3;
  for (const f of fs.readdirSync(path.join(__dirname, '..', 'src', 'content', 'series')).filter((x) => x !== 'series-a.json')) {
    const T = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'content', 'series', f), 'utf8'));
    for (const [ed, p] of [['root', ''], ['id', 'id/'], ['en', 'en/']]) write('blog/' + T.slug + '/' + p + 'index.html', renderSeriesLite(T, ed));
    n += 3;
  }
  console.log('selesai: ' + n + ' halaman serial');
};
