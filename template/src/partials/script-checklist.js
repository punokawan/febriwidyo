<script id="fw-checklist-js">(function(){
var T={id:{c:function(x,n){return x+' dari '+n+' selesai';},r:'Reset centang',n:'Centangmu hanya tersimpan di browser ini.'},en:{c:function(x,n){return x+' of '+n+' done';},r:'Reset checks',n:'Your checks are saved only in this browser.'}};
function load(k){try{var v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[];}catch(e){return [];}}
function save(k,v){try{if(v.length)localStorage.setItem(k,JSON.stringify(v));else localStorage.removeItem(k);}catch(e){}}
document.querySelectorAll('[data-fw-checklist]').forEach(function(box){
 var slug=box.getAttribute('data-fw-checklist'),wrap=box.closest('[data-language]'),lg=(wrap&&wrap.getAttribute('data-language'))==='id'?'id':'en',L=T[lg],key='fw-checklist:'+slug+':'+lg;
 var isT=box.tagName==='TABLE',rows=isT?box.querySelectorAll('tbody tr'):box.children,saved=load(key),cbs=[];
 Array.prototype.forEach.call(rows,function(r,i){
  var id='fwc-'+slug+'-'+lg+'-'+(i+1),cb=document.createElement('input'),lab=document.createElement('label');
  cb.type='checkbox';cb.id=id;cb.className='fwc-box';cb.checked=saved.indexOf(i)>-1;lab.htmlFor=id;
  if(isT){var td=r.querySelectorAll('td');if(td.length<2)return;while(td[0].firstChild)lab.appendChild(td[0].firstChild);td[0].appendChild(lab);td[td.length-1].textContent='';td[td.length-1].appendChild(cb);}
  else{var f=r.firstChild;if(f&&f.nodeType===3)f.nodeValue=f.nodeValue.replace(/^\s*☐\s*/,'');while(r.firstChild)lab.appendChild(r.firstChild);r.appendChild(cb);r.appendChild(lab);}
  r.classList.toggle('fwc-done',cb.checked);cbs.push({cb:cb,r:r,i:i});});
 if(!cbs.length)return;
 if(!isT)box.classList.add('fwc-list');
 var head=document.createElement('div');head.className='fwc-head';
 head.innerHTML='<div class="fwc-bar"><span class="fwc-count" aria-live="polite"></span><button type="button" class="fwc-reset"></button></div><p class="fwc-note"></p>';
 var cnt=head.querySelector('.fwc-count'),btn=head.querySelector('.fwc-reset');btn.textContent=L.r;head.querySelector('.fwc-note').textContent=L.n;
 box.parentNode.insertBefore(head,box);
 function upd(){var on=[];cbs.forEach(function(o){o.r.classList.toggle('fwc-done',o.cb.checked);if(o.cb.checked)on.push(o.i);});cnt.textContent=L.c(on.length,cbs.length);return on;}
 cbs.forEach(function(o){o.cb.addEventListener('change',function(){save(key,upd());});});
 btn.addEventListener('click',function(){cbs.forEach(function(o){o.cb.checked=false;});save(key,upd());});
 upd();});
})();</script>
