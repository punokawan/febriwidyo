// Indeks pratinjau (setelah index.js): filter status (terbit, draf, usulan) dan muat lagi per 12 kartu. Hanya dimuat dengan --preview.
(function () {
  var cfgEl = document.getElementById('fw-config');
  var cfg = cfgEl ? JSON.parse(cfgEl.textContent) : {};
  if (!cfg.pv) return;
  var PAGE = 12;
  document.querySelectorAll('[data-language]').forEach(function (root) {
    var lang = root.dataset.language, st = root.querySelector('[data-st]'), more = root.querySelector('[data-more]'), note = root.querySelector('[data-more-status]');
    if (!st || !more) return;
    var cards = [].slice.call(root.querySelectorAll('[data-card]')), limit = PAGE, matched = [];
    function status(el) { return el.classList.contains('card-draft') ? 'draft' : el.classList.contains('card-prop') ? 'prop' : 'pub'; }
    function apply() {
      var q = root.querySelector('[data-q]').value.trim().toLowerCase(), c = root.querySelector('[data-c]').value, t = root.querySelector('[data-t]').value, lv = root.querySelector('[data-lv]').value, sv = st.value;
      matched = cards.filter(function (el) { return (!sv || status(el) === sv) && (!lv || el.dataset.level === lv) && (!c || el.dataset.cat === c) && (!t || el.dataset.tags.indexOf(t) > -1) && (!q || el.dataset.text.indexOf(q) > -1); });
      limit = PAGE; render();
      var r = cfg.result[lang];
      root.querySelector('[data-empty]').hidden = matched.length > 0;
      root.querySelector('[data-result]').innerHTML = (matched.length === 1 ? r.one : r.other).replace('{n}', '<strong>' + matched.length + '</strong>');
    }
    function render() {
      cards.forEach(function (el) { el.hidden = matched.indexOf(el) < 0 || matched.indexOf(el) >= limit; });
      var x = Math.min(limit, matched.length);
      more.hidden = x >= matched.length;
      note.textContent = matched.length > PAGE ? (x >= matched.length ? cfg.pv.showingAll : cfg.pv.showing).replace('{x}', x).replace('{n}', matched.length) : '';
    }
    more.addEventListener('click', function () { var from = Math.min(limit, matched.length); limit += PAGE; render(); if (matched[from]) { var a = matched[from].querySelector('h3 a'); if (a) a.focus(); } });
    st.addEventListener('change', apply);
    ['[data-q]', '[data-c]', '[data-t]', '[data-lv]'].forEach(function (s) { var e = root.querySelector(s); e.addEventListener(e.tagName === 'INPUT' ? 'input' : 'change', apply); });
    root.querySelectorAll('.chip').forEach(function (b) { b.addEventListener('click', apply); });
    apply();
  });
})();
