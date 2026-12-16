// Tombol bahasa: dua blok bahasa ada di halaman, satu disembunyikan. Data judul, deskripsi, FAQ dari #fw-config.
(function () {
  var cfg = JSON.parse(document.getElementById('fw-config').textContent);
  if (!cfg.titles) return;
  function setLang(l) {
    l = l === 'id' ? 'id' : 'en';
    document.documentElement.lang = l;
    document.querySelectorAll('[data-language]').forEach(function (e) { e.hidden = e.dataset.language !== l; });
    document.querySelectorAll('[data-l]').forEach(function (a) { a.setAttribute('aria-current', String(a.dataset.l === l)); });
    document.title = cfg.titles[l];
    function setMeta(sel, v) { var m = document.querySelector(sel); if (m) m.content = v; }
    if (cfg.descriptions) {
      setMeta('meta[name="description"]', cfg.descriptions[l]);
      ['og:title', 'og:description', 'twitter:title', 'twitter:description'].forEach(function (k) {
        setMeta('meta[' + (k.indexOf('og:') === 0 ? 'property' : 'name') + '="' + k + '"]', /title$/.test(k) ? cfg.titles[l] : cfg.descriptions[l]);
      });
    }
    setMeta('meta[property="og:locale"]', l === 'en' ? 'en_US' : 'id_ID');
    setMeta('meta[property="og:locale:alternate"]', l === 'en' ? 'id_ID' : 'en_US');
    var node = document.getElementById('structured-data');
    if (node && cfg.faq) {
      var data = JSON.parse(node.textContent);
      data['@graph'] = data['@graph'].map(function (x) { return x['@type'] === 'FAQPage' ? cfg.faq[l] : x; });
      node.textContent = JSON.stringify(data);
    }
    try { localStorage.setItem('fw-lang', l); } catch (e) { /* abaikan */ }
  }
  window.setLang = setLang;
  setLang(cfg.page);
})();
