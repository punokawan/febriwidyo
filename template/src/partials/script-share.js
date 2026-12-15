<script>(function(){
function u(){return location.href.split('#')[0];}
document.querySelectorAll('[data-share]').forEach(function(a){
 a.addEventListener('click',function(e){var k=a.dataset.share,url=encodeURIComponent(u()),t=encodeURIComponent(document.title);
  if(k==='copy'){e.preventDefault();var s=a.closest('.side-card').querySelector('.share-status');(navigator.clipboard?navigator.clipboard.writeText(u()):Promise.reject()).then(function(){s.textContent=a.dataset.done;},function(){s.textContent=u();});return;}
  a.href=k==='wa'?'https://wa.me/?text='+t+'%20'+url:k==='li'?'https://www.linkedin.com/sharing/share-offsite/?url='+url:'https://x.com/intent/post?url='+url+'&text='+t;});});
var mq=window.matchMedia('(max-width: 900px)');function tocMode(){document.querySelectorAll('details.toc').forEach(function(d){d.open=!mq.matches;});}
tocMode();mq.addEventListener&&mq.addEventListener('change',tocMode);
document.querySelectorAll('details.toc a').forEach(function(a){a.addEventListener('click',function(){if(mq.matches)a.closest('details').open=false;});});
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var id=e.target.id;document.querySelectorAll('.toc a').forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+id);});}});},{rootMargin:'-20% 0px -70% 0px'});
document.querySelectorAll('.prose h2[id]').forEach(function(h){io.observe(h);});}
var LL={id:{c:'Salin',d:'Tersalin',f:'Gagal menyalin',a:'Salin perintah'},en:{c:'Copy',d:'Copied!',f:'Copy failed',a:'Copy command'}},cnt={};
function cleanCode(t){return t.replace(/\r/g,'').split('\n').map(function(x){return x.replace(/[ \t ]+$/,'');}).join('\n').replace(/^\n+|\n+$/g,'');}
function fallback(t){var ta=document.createElement('textarea');ta.value=t;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.top='-1000px';ta.style.opacity='0';document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,t.length);var ok=false;try{ok=document.execCommand('copy');}catch(e){}document.body.removeChild(ta);return ok;}
function copyText(t){if(navigator.clipboard&&window.isSecureContext){return navigator.clipboard.writeText(t).catch(function(){if(!fallback(t))throw new Error('x');});}return new Promise(function(ok,no){fallback(t)?ok():no(new Error('x'));});}
document.querySelectorAll('.prose pre').forEach(function(pre){var code=pre.querySelector('code')||pre;var box=pre.closest('[data-language]');var lg=((box&&box.dataset.language)||document.documentElement.lang||'en').slice(0,2)==='id'?'id':'en';var L=LL[lg];cnt[lg]=(cnt[lg]||0)+1;var i=cnt[lg]-1;
 var w=document.createElement('div');w.className='code-block';pre.parentNode.insertBefore(w,pre);w.appendChild(pre);
 var b=document.createElement('button');b.type='button';b.className='copy-btn';b.textContent=L.c;b.setAttribute('aria-label',L.a+' '+(i+1));
 var live=document.createElement('span');live.className='sr-only';live.setAttribute('aria-live','polite');
 var tm;b.addEventListener('click',function(){copyText(cleanCode(code.textContent)).then(function(){b.textContent=L.d;b.classList.add('done');live.textContent=L.d;},function(){b.textContent=L.f;live.textContent=L.f;}).then(function(){clearTimeout(tm);tm=setTimeout(function(){b.textContent=L.c;b.classList.remove('done');live.textContent='';},2000);});});
 w.appendChild(b);w.appendChild(live);});
})();</script>
