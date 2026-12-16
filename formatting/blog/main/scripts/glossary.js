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
