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

// Daftar periksa: kotak centang tersimpan di browser (localStorage), ada hitungan dan tombol reset.
(function () {
  var T = JSON.parse(document.getElementById('fw-config').textContent).checklist;
  function load(k) { try { var v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function save(k, v) { try { if (v.length) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); } catch (e) { /* abaikan */ } }
  document.querySelectorAll('[data-fw-checklist]').forEach(function (box) {
    var slug = box.getAttribute('data-fw-checklist');
    var wrap = box.closest('[data-language]');
    var lg = (wrap && wrap.getAttribute('data-language')) === 'id' ? 'id' : 'en';
    var L = T[lg], key = 'fw-checklist:' + slug + ':' + lg;
    var rows = box.querySelectorAll('tbody tr'), saved = load(key), cbs = [];
    Array.prototype.forEach.call(rows, function (r, i) {
      var id = 'fwc-' + slug + '-' + lg + '-' + (i + 1), cb = document.createElement('input'), lab = document.createElement('label');
      cb.type = 'checkbox'; cb.id = id; cb.className = 'fwc-box'; cb.checked = saved.indexOf(i) > -1; lab.htmlFor = id;
      var td = r.querySelectorAll('td');
      if (td.length < 2) return;
      while (td[0].firstChild) lab.appendChild(td[0].firstChild);
      td[0].appendChild(lab);
      td[td.length - 1].textContent = '';
      td[td.length - 1].appendChild(cb);
      r.classList.toggle('fwc-done', cb.checked);
      cbs.push({ cb: cb, r: r, i: i });
    });
    if (!cbs.length) return;
    var head = document.createElement('div');
    head.className = 'fwc-head';
    head.innerHTML = '<div class="fwc-bar"><span class="fwc-count" aria-live="polite"></span><button type="button" class="fwc-reset"></button></div><p class="fwc-note"></p>';
    var cnt = head.querySelector('.fwc-count'), btn = head.querySelector('.fwc-reset');
    btn.textContent = L.reset;
    head.querySelector('.fwc-note').textContent = L.note;
    box.parentNode.insertBefore(head, box);
    function upd() {
      var on = [];
      cbs.forEach(function (o) { o.r.classList.toggle('fwc-done', o.cb.checked); if (o.cb.checked) on.push(o.i); });
      cnt.textContent = L.count.replace('{x}', on.length).replace('{n}', cbs.length);
      return on;
    }
    cbs.forEach(function (o) { o.cb.addEventListener('change', function () { save(key, upd()); }); });
    btn.addEventListener('click', function () { cbs.forEach(function (o) { o.cb.checked = false; }); save(key, upd()); });
    upd();
  });
})();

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

/* Slider Serial A: panah, titik, keyboard; tanpa autoplay, tanpa pustaka */
(function(){var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.sa').forEach(function(sa){var t=sa.querySelector('.sa-track'),s=[].slice.call(t.children),dots=sa.querySelector('.sa-dots'),pv=sa.querySelector('.sa-prev'),nx=sa.querySelector('.sa-next'),st=sa.querySelector('.sa-status'),cur=0,raf=0,forced=null,D=-1,tm=0,tl=0;
 sa.classList.add('sa-js');
 s.forEach(function(el,i){var b=document.createElement('button');b.type='button';b.className='sa-dot';b.setAttribute('aria-label',sa.getAttribute('data-dot')+' '+(i+1));b.setAttribute('aria-controls',t.id);b.addEventListener('click',function(){go(i)});dots.appendChild(b)});
 function idx(){var L=t.getBoundingClientRect().left,best=0,d=1e9;s.forEach(function(el,i){var x=Math.abs(el.getBoundingClientRect().left-L);if(x<d){d=x;best=i}});return best}
 function go(i){i=Math.max(0,Math.min(s.length-1,i));forced=i;tl=s[i].offsetLeft-s[0].offsetLeft;t.scrollTo({left:tl,behavior:rm?'auto':'smooth'});if(!raf)raf=requestAnimationFrame(upd)}
 function paint(i){[].forEach.call(dots.children,function(d,j){if(j===i)d.setAttribute('aria-current','true');else d.removeAttribute('aria-current')})}
 function step(){tm=0;if(D===cur)return;D+=D<cur?1:-1;paint(D);if(D!==cur)tm=setTimeout(step,80)}
 function upd(){raf=0;var i=idx(),end=t.scrollLeft+t.clientWidth>=t.scrollWidth-4;if(forced!==null){if(!end&&Math.abs(t.scrollLeft-tl)<=2)forced=null;else i=forced}else if(end){i=s.length-1}cur=i;if(D<0||rm){D=i;paint(i)}else if(D!==i&&!tm)step();
  pv.disabled=t.scrollLeft<=2;nx.disabled=i>=s.length-1;var w=s[0].getBoundingClientRect().width,vis=w?Math.max(1,Math.round((t.clientWidth+16)/(w+16))):1,last=Math.min(s.length,i+vis);if(end)last=s.length;if(st)st.textContent=(last>i+1?(i+1)+'-'+last:(i+1))+' / '+s.length}
 t.addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(upd)},{passive:true});
 window.addEventListener('resize',function(){if(!raf)raf=requestAnimationFrame(upd)});
 ['wheel','touchstart','pointerdown'].forEach(function(n){t.addEventListener(n,function(){forced=null},{passive:true})});
 pv.addEventListener('click',function(){go(cur-1)});nx.addEventListener('click',function(){go(cur+1)});
 t.addEventListener('keydown',function(e){var k=e.key;if(k==='ArrowRight'){e.preventDefault();go(cur+1)}else if(k==='ArrowLeft'){e.preventDefault();go(cur-1)}else if(k==='Home'){e.preventDefault();go(0)}else if(k==='End'){e.preventDefault();go(s.length-1)}});
 document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[data-l],[role=tab]'))setTimeout(upd,60)});
 upd()})})();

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

// Glosarium: cari (tanpa aksen), filter tag seri, lompat huruf, muat bertahap, tombol ke atas.
(function(){function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
var PAGE=30;
document.querySelectorAll('[data-gl]').forEach(function(r){var f=r.querySelector('.gl-search'),q=r.querySelector('.gl-q'),x=r.querySelector('.gl-x'),c=r.querySelector('.gl-count'),e=r.querySelector('.gl-empty'),bar=r.querySelector('.gl-filter'),sb=r.querySelector('.gl-bar'),foot=r.querySelector('.gl-foot'),fs=foot.querySelector('p'),mb=foot.querySelector('button'),top=r.querySelector('.gl-top'),
it=[].slice.call(r.querySelectorAll('.gl-item')),g=[].slice.call(r.querySelectorAll('.gl-group')),T=it.length,tp=r.dataset.tpl,L={},cnt={},tags=[],cur='',btns=[],limit=PAGE,az={};
try{L=JSON.parse(r.dataset.seriLabels||'{}')}catch(z){}
function lab(t){return L[t]||t.toUpperCase()}
r.querySelectorAll('.gl-az a').forEach(function(a){az[a.getAttribute('href').slice(1)]=a});
it.forEach(function(i){i._t=(i.dataset.seri||'').split(/\s+/).filter(Boolean);i._g=i.parentNode;i._d=i.querySelector('details');i._t.forEach(function(t){if(!cnt.hasOwnProperty(t)){cnt[t]=0;tags.push(t)}cnt[t]++})});
var ord=Object.keys(L);tags.sort(function(a,b){var p=ord.indexOf(a),o=ord.indexOf(b);p=p<0?999:p;o=o<0?999:o;return p-o||(a<b?-1:1)});
function mk(t,text){var b=document.createElement('button');b.type='button';b.className='gl-fb';b.textContent=text;b.dataset.tag=t;b.setAttribute('aria-pressed','false');b.addEventListener('click',function(){setTag(t,1)});bar.appendChild(b);btns.push(b)}
mk('',(r.dataset.all||'All')+' ('+T+')');tags.forEach(function(t){mk(t,lab(t)+' ('+cnt[t]+')')});
it.forEach(function(i){var w=i.querySelector('.gl-tags');i._t.forEach(function(t){var b=document.createElement('span');b.className='gl-tag';b.textContent=lab(t);b.dataset.tag=t;b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();setTag(cur===t?'':t,1)});w.appendChild(b)})});
bar.hidden=!tags.length;
var M=[];
function run(){var v=norm(q.value.trim());M=[];g.forEach(function(s){s._c=0;s._m=0;s._last=-1});
it.forEach(function(i){var ok=(!cur||i._t.indexOf(cur)>-1)&&(!v||i.dataset.q.indexOf(v)>-1);i._ok=ok;if(ok){i._g._m++;i._g._last=M.length;M.push(i)}});
it.forEach(function(i){var k=i._ok&&M.indexOf(i)<limit;i.hidden=!k;if(k)i._g._c++});
g.forEach(function(s){s.hidden=!s._c;var a=az[s.querySelector('.gl-letter').id];if(a)a.hidden=!s._m});
var n=M.length;e.hidden=n>0;x.hidden=!q.value;c.textContent=tp.replace('{a}',n).replace('{b}',T);
var sh=Math.min(limit,n);foot.hidden=n<=PAGE;fs.textContent=r.dataset.shown.replace('{a}',sh).replace('{b}',n);mb.hidden=sh>=n;
r.style.setProperty('--glbar',sb.offsetHeight+'px')}
function syncTag(){btns.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.tag===cur))});it.forEach(function(i){[].forEach.call(i.querySelectorAll('.gl-tag'),function(b){b.classList.toggle('on',b.dataset.tag===cur)})})}
function setTag(t,user){cur=t;limit=PAGE;syncTag();
if(user){try{var u=new URL(location.href);if(cur)u.searchParams.set('seri',cur);else u.searchParams.delete('seri');history.replaceState(null,'',u.pathname+u.search+u.hash)}catch(z){}}run()}
function go(id){var el=document.getElementById(id);if(!el||!r.contains(el))return false;
if(el.classList.contains('gl-item')){if(!el._ok||M.indexOf(el)>=limit){if(cur||q.value){cur='';q.value='';syncTag()}limit=Math.max(limit,it.indexOf(el)+1);run()}
if(el._d)el._d.open=true;el.scrollIntoView({block:'start'});return true}
var gr=el.parentNode;if(gr&&gr._m){limit=Math.max(limit,gr._last+1);run();el.scrollIntoView({block:'start'});return true}
return false}
f.hidden=false;var p0;try{p0=(new URLSearchParams(location.search).get('seri')||'').toLowerCase()}catch(z){p0=''}
setTag(cnt.hasOwnProperty(p0)?p0:'',0);
q.addEventListener('input',function(){limit=PAGE;run()});x.addEventListener('click',function(){q.value='';limit=PAGE;run();q.focus()});q.addEventListener('keydown',function(k){if(k.key==='Escape'&&q.value){q.value='';limit=PAGE;run()}});
mb.addEventListener('click',function(){limit+=PAGE;run()});
r.querySelector('.gl-az').addEventListener('click',function(ev){var a=ev.target.closest&&ev.target.closest('a');if(!a)return;ev.preventDefault();var id=a.getAttribute('href').slice(1);if(go(id)){try{history.replaceState(null,'','#'+id)}catch(z){}}});
function vis(){return !r.closest('[data-language]').hidden}
function fromHash(){if(!vis())return;var h=decodeURIComponent(location.hash.slice(1));if(h)go(h)}
window.addEventListener('hashchange',fromHash);window.addEventListener('resize',function(){if(vis())run()});
window.addEventListener('scroll',function(){if(vis())top.hidden=window.scrollY<500},{passive:true});
top.addEventListener('click',function(){window.scrollTo({top:0})});
fromHash()})})();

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
