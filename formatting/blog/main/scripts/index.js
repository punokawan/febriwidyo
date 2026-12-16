// Indeks blog: filter (cari, kategori, tag, tingkat, chip topik), tab Posts/Serial lewat hash, dan tombol bahasa yang mempertahankan tab Serial.
(function () {
  var cfgEl = document.getElementById('fw-config');
  var cfg = cfgEl ? JSON.parse(cfgEl.textContent) : {};
  document.querySelectorAll('[data-language]').forEach(function (root) {
    var lang = root.dataset.language, q = root.querySelector('[data-q]');
    if (!q || !cfg.result) return;
    var c = root.querySelector('[data-c]'), t = root.querySelector('[data-t]'), lvs = root.querySelector('[data-lv]');
    function apply() {
      var qv = q.value.trim().toLowerCase(), cv = c.value, tv = t.value, lv = lvs ? lvs.value : '', n = 0;
      root.querySelectorAll('[data-card]').forEach(function (el) {
        var ok = (!lv || el.dataset.level === lv) && (!cv || el.dataset.cat === cv) && (!tv || el.dataset.tags.indexOf(tv) > -1) && (!qv || el.dataset.text.indexOf(qv) > -1);
        el.hidden = !ok; if (ok) n++;
      });
      root.querySelector('[data-empty]').hidden = n > 0;
      var r = cfg.result[lang];
      root.querySelector('[data-result]').innerHTML = (n === 1 ? r.one : r.other).replace('{n}', '<strong>' + n + '</strong>');
      root.querySelectorAll('.chip').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cat === cv)); });
    }
    q.addEventListener('input', apply); c.addEventListener('change', apply); t.addEventListener('change', apply); if (lvs) lvs.addEventListener('change', apply);
    root.querySelectorAll('.chip').forEach(function (b) { b.addEventListener('click', function () { c.value = b.dataset.cat; apply(); }); });
  });
  function cur() { return /(^#|-)series$/.test(location.hash) ? 'series' : 'posts'; }
  function show(t, focus) {
    document.querySelectorAll('[data-tabs]').forEach(function (w) {
      w.querySelectorAll('[role="tab"]').forEach(function (b) { var on = b.dataset.tab === t; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus && !w.closest('[hidden]')) b.focus(); });
      w.querySelectorAll('[role="tabpanel"]').forEach(function (p) { p.hidden = p.dataset.panel !== t; });
    });
  }
  function go(t, focus) {
    var m = location.hash.match(/^#(id|en)(-|$)/), lg = m ? m[1] : '';
    var n = t === 'series' ? (lg ? lg + '-' : '') + 'series' : lg;
    history.replaceState(null, '', location.pathname + location.search + (n ? '#' + n : ''));
    show(t, focus);
  }
  document.querySelectorAll('[data-tabs]').forEach(function (w) {
    var bar = w.querySelector('[role="tablist"]'); bar.hidden = false;
    var tabs = [].slice.call(bar.querySelectorAll('[role="tab"]'));
    tabs.forEach(function (b, i) {
      b.addEventListener('click', function () { go(b.dataset.tab, false); });
      b.addEventListener('keydown', function (e) {
        var j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % tabs.length; else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); go(tabs[j].dataset.tab, true); }
      });
    });
    document.querySelectorAll('[data-language]').forEach(function (root) {
      var back = function () { if (cur() !== 'posts') go('posts', false); };
      root.querySelectorAll('[data-q]').forEach(function (e) { e.addEventListener('input', back); });
      root.querySelectorAll('[data-c],[data-t],[data-lv]').forEach(function (e) { e.addEventListener('change', back); });
    });
    window.addEventListener('hashchange', function () { show(cur(), false); });
    show(cur(), false);
    // tombol bahasa: tetap di tab Serial
    document.querySelectorAll('[data-l]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (cur() !== 'series') return;
        e.preventDefault();
        try { localStorage.setItem('fw-lang', a.dataset.l); } catch (x) { /* abaikan */ }
        location.href = a.getAttribute('href') + '#series';
      });
    });
  });
})();
