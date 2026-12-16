// Pindah bahasa tetap di bagian yang sama: tombol bahasa menambah #sec-N, halaman tujuan menggulir ke bagian itu.
(function () {
  function box(l) { return document.querySelector('[data-language="' + l + '"]'); }
  function hs(b) { return b ? [].slice.call(b.querySelectorAll('.prose h2,.prose h3')) : []; }
  function cur() { var b = document.querySelector('[data-language]:not([hidden])'); return b ? b.dataset.language : document.documentElement.lang; }
  function same() { var a = hs(box('id')), b = hs(box('en')); return a.length && a.length === b.length; }
  function idx() {
    var h = hs(box(cur())), n = 0, d = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    for (var i = 0; i < h.length; i++) {
      var y = Math.max(110, d + (parseFloat(getComputedStyle(h[i]).scrollMarginTop) || 0) + 24);
      if (h[i].getBoundingClientRect().top <= y) n = i + 1; else break;
    }
    return n;
  }
  function go(n, l) { var h = hs(box(l || cur()))[n - 1]; if (h) h.scrollIntoView({ block: 'start', behavior: 'auto' }); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.lang-toggle a[data-l]');
    if (!a || a.dataset.l === cur()) return;
    var n = same() ? idx() : 0;
    var href = a.getAttribute('href') || '';
    if (href.charAt(0) === '#') { if (n) setTimeout(function () { go(n, a.dataset.l); }, 0); return; }
    a.setAttribute('href', href.split('#')[0] + (n ? '#sec-' + n : ''));
  }, true);
  var m = /^#sec-(\d+)$/.exec(location.hash);
  if (m && same()) { var n = +m[1]; go(n); window.addEventListener('load', function () { go(n); }); }
})();
