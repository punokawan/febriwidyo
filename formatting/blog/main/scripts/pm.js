// Pilihan versi prompt (siap pakai atau isi sendiri). Pilihan diingat per sesi dengan kunci dari data-pm-key.
(function () {
  var K = document.body.getAttribute('data-pm-key') || 'pm', cur = 'ready';
  try { var v = sessionStorage.getItem(K); if (v === 'fill') cur = v; } catch (e) { /* abaikan */ }
  function apply() {
    document.querySelectorAll('[data-pm-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-pm-panel') !== cur; });
    document.querySelectorAll('.pm-btn').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-pm') === cur ? 'true' : 'false'); });
  }
  document.querySelectorAll('.pm-toggle').forEach(function (t) { t.hidden = false; });
  document.querySelectorAll('.pm-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      cur = b.getAttribute('data-pm');
      try { sessionStorage.setItem(K, cur); } catch (e) { /* abaikan */ }
      apply();
    });
  });
  apply();
})();
