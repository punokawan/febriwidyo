// Tombol salin untuk setiap blok perintah (.prose pre). Teks tombol dari data-copy pada <body>.
(function () {
  var LL = JSON.parse(document.getElementById('fw-config').textContent).copy;
  var cnt = {};
  function clean(t) { return t.replace(/\r/g, '').split('\n').map(function (x) { return x.replace(/[ \t ]+$/, ''); }).join('\n').replace(/^\n+|\n+$/g, ''); }
  function fallback(t) {
    var ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, t.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { /* abaikan */ }
    document.body.removeChild(ta);
    return ok;
  }
  function copyText(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).catch(function () { if (!fallback(t)) throw new Error('gagal'); });
    return new Promise(function (ok, no) { if (fallback(t)) ok(); else no(new Error('gagal')); });
  }
  document.querySelectorAll('.prose pre').forEach(function (pre) {
    var code = pre.querySelector('code') || pre;
    var box = pre.closest('[data-language]');
    var lg = ((box && box.dataset.language) || document.documentElement.lang || 'en').slice(0, 2) === 'id' ? 'id' : 'en';
    var L = LL[lg];
    cnt[lg] = (cnt[lg] || 0) + 1;
    var w = document.createElement('div');
    w.className = 'code-block';
    pre.parentNode.insertBefore(w, pre);
    w.appendChild(pre);
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'copy-btn'; b.textContent = L.copy;
    b.setAttribute('aria-label', L.aria + ' ' + cnt[lg]);
    var live = document.createElement('span');
    live.className = 'sr-only'; live.setAttribute('aria-live', 'polite');
    var tm;
    b.addEventListener('click', function () {
      copyText(clean(code.textContent)).then(function () { b.textContent = L.done; b.classList.add('done'); live.textContent = L.done; }, function () { b.textContent = L.fail; live.textContent = L.fail; }).then(function () {
        clearTimeout(tm);
        tm = setTimeout(function () { b.textContent = L.copy; b.classList.remove('done'); live.textContent = ''; }, 2000);
      });
    });
    w.appendChild(b); w.appendChild(live);
  });
})();
