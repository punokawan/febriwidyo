// Glosarium: pencarian istilah (tanpa aksen, tanpa huruf besar), hitung dan pesan kosong.
(function () {
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  document.querySelectorAll('[data-gl]').forEach(function (r) {
    var f = r.querySelector('.gl-search'), q = r.querySelector('.gl-q'), x = r.querySelector('.gl-x'), c = r.querySelector('.gl-count'), e = r.querySelector('.gl-empty');
    var it = [].slice.call(r.querySelectorAll('.gl-item')), g = [].slice.call(r.querySelectorAll('.gl-group')), sc = [].slice.call(r.querySelectorAll('.gl-section'));
    var T = +r.dataset.total, tp = r.dataset.tpl;
    f.hidden = false;
    function run() {
      var v = norm(q.value.trim()), n = 0;
      it.forEach(function (i) { var ok = !v || i.dataset.q.indexOf(v) > -1; i.hidden = !ok; if (ok) n++; });
      g.forEach(function (s) { s.hidden = !s.querySelector('.gl-item:not([hidden])'); });
      sc.forEach(function (s) { s.hidden = !s.querySelector('.gl-item:not([hidden])'); });
      e.hidden = n > 0; x.hidden = !q.value; c.textContent = tp.replace('{a}', n).replace('{b}', T);
    }
    q.addEventListener('input', run);
    x.addEventListener('click', function () { q.value = ''; run(); q.focus(); });
    q.addEventListener('keydown', function (k) { if (k.key === 'Escape' && q.value) { q.value = ''; run(); } });
  });
})();
