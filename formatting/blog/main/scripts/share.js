// Kartu bagikan, daftar isi (buka di layar lebar, tutup di layar sempit), dan penanda bagian aktif.
(function () {
  function u() { return location.href.split('#')[0]; }
  document.querySelectorAll('[data-share]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var k = a.dataset.share, url = encodeURIComponent(u()), t = encodeURIComponent(document.title);
      if (k === 'copy') {
        e.preventDefault();
        var s = a.closest('.side-card').querySelector('.share-status');
        (navigator.clipboard ? navigator.clipboard.writeText(u()) : Promise.reject()).then(function () { s.textContent = a.dataset.done; }, function () { s.textContent = u(); });
        return;
      }
      a.href = k === 'wa' ? 'https://wa.me/?text=' + t + '%20' + url : k === 'li' ? 'https://www.linkedin.com/sharing/share-offsite/?url=' + url : 'https://x.com/intent/post?url=' + url + '&text=' + t;
    });
  });
  var mq = window.matchMedia('(max-width: 900px)');
  function tocMode() { document.querySelectorAll('details.toc').forEach(function (d) { d.open = !mq.matches; }); }
  tocMode();
  if (mq.addEventListener) mq.addEventListener('change', tocMode);
  document.querySelectorAll('details.toc a').forEach(function (a) { a.addEventListener('click', function () { if (mq.matches) a.closest('details').open = false; }); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          var id = e.target.id;
          document.querySelectorAll('.toc a').forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + id); });
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    document.querySelectorAll('.prose h2[id]').forEach(function (h) { io.observe(h); });
  }
})();
