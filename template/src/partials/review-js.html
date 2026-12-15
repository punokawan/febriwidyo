(function(){var K='febri-review-v1',st={};try{st=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
var rows=[].slice.call(document.querySelectorAll('tr[data-key]'));
function save(){try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}}
function count(){var n=rows.filter(function(r){return r.querySelector('.cb').checked}).length;document.getElementById('cnt').textContent=n+' dicentang (tersimpan di peramban ini)'}
rows.forEach(function(r){var k=r.getAttribute('data-key'),cb=r.querySelector('.cb'),nt=r.querySelector('.note'),s=st[k]||{};cb.checked=!!s.c;nt.value=s.n||'';r.classList.toggle('on',cb.checked);
function u(){st[k]={c:cb.checked,n:nt.value};r.classList.toggle('on',cb.checked);save();count()}cb.addEventListener('change',u);nt.addEventListener('input',u)});count();
function toast(t){var e=document.getElementById('toast');e.textContent=t;e.className='toast show';setTimeout(function(){e.className='toast'},2200)}
function title(r){return r.querySelector('b').textContent}
function build(){var a=[],b=[];rows.forEach(function(r){if(!r.querySelector('.cb').checked)return;var n=r.querySelector('.note').value.trim(),l='- '+title(r)+(n?' (catatan: '+n+')':'');(r.getAttribute('data-key').charAt(0)==='A'?a:b).push(l)});
return 'APPROVE LAUNCH (draf):\n'+(a.length?a.join('\n'):'- tidak ada')+'\n\nAPPROVE DIBUAT (proposal):\n'+(b.length?b.join('\n'):'- tidak ada')+'\n\nDitandai di halaman review konten (belum resmi sampai dikirim di chat).'}
document.getElementById('copy').addEventListener('click',function(){var t=build(),o=document.getElementById('out');o.hidden=false;o.value=t;
function fb(){var x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy');toast('Daftar disalin. Tempel ke chat.')}catch(e){toast('Gagal menyalin, salin manual dari kotak')}document.body.removeChild(x)}
if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(t).then(function(){toast('Daftar disalin. Tempel ke chat.')},fb)}else fb()});
function norm(x){return (x||'').toLowerCase()}
function sname(t){return t.replace(/ \u00b7 \d+\/\d+$/,'')}
function cell(r,l){var c=r.querySelector('td[data-l="'+l+'"]');return c?c.textContent.trim():''}
var SORTABLE={Judul:1,Serial:1,Tingkat:1,Status:1,'Cek fakta Widura':1,Ringkasan:1,Skor:1};
[].slice.call(document.querySelectorAll('.flt')).forEach(function(bar){
var tb=document.getElementById(bar.getAttribute('data-for')),body=tb.tBodies[0],trs=[].slice.call(body.rows),total=trs.length;
trs.forEach(function(r,i){r._i=i});
var sel=bar.querySelector('.fs'),q=bar.querySelector('.fq'),so=bar.querySelector('.fsort'),ct=bar.querySelector('.fc');
var names={};trs.forEach(function(r){names[sname(cell(r,'Serial'))]=1});
Object.keys(names).sort(function(a,b){return a.localeCompare(b,'id',{numeric:true})}).forEach(function(n){var o=document.createElement('option');o.value=n;o.textContent=n;sel.appendChild(o)});
var ths=[].slice.call(tb.tHead.rows[0].cells),cols=[],sk=null,sd=1;
var o0=document.createElement('option');o0.value='';o0.textContent='Urutan awal';so.appendChild(o0);
ths.forEach(function(th){var l=th.textContent.trim();if(!SORTABLE[l])return;cols.push(l);var b=document.createElement('button');b.type='button';b.className='sb';b.textContent=l;th.textContent='';th.appendChild(b);th.setAttribute('aria-sort','none');th._l=l;b.addEventListener('click',function(){if(sk===l){if(sd===1)sd=-1;else{sk=null;sd=1}}else{sk=l;sd=1}sortNow()});
[['asc',l+' naik'],['desc',l+' turun']].forEach(function(p){var o=document.createElement('option');o.value=l+'|'+p[0];o.textContent=p[1];so.appendChild(o)})});
so.addEventListener('change',function(){var v=so.value.split('|');if(!v[0]){sk=null;sd=1}else{sk=v[0];sd=v[1]==='asc'?1:-1}sortNow()});
function val(r,l){var t=cell(r,l);if(l==='Skor'){var m=/^(\d+(?:[.,]\d+)?)/.exec(t);return m?parseFloat(m[1].replace(',','.')):null}return t}
function sortNow(){
ths.forEach(function(th){if(th._l)th.setAttribute('aria-sort',th._l===sk?(sd===1?'ascending':'descending'):'none')});
so.value=sk?sk+'|'+(sd===1?'asc':'desc'):'';
var arr=trs.slice();
arr.sort(function(a,b){if(!sk)return a._i-b._i;var x=val(a,sk),y=val(b,sk),c;
if(sk==='Skor'){if(x===null&&y===null)return a._i-b._i;if(x===null)return 1;if(y===null)return -1;c=x-y}
else c=x.localeCompare(y,'id',{numeric:true,sensitivity:'base'});
return c?c*sd:a._i-b._i});
arr.forEach(function(r){body.appendChild(r)})}
function apply(){var s=sel.value,w=norm(q.value.trim()),n=0;
trs.forEach(function(r){var ok=(!s||sname(cell(r,'Serial'))===s);
if(ok&&w){var h=norm(cell(r,'Judul')+' '+cell(r,'Serial')+' '+cell(r,'Ringkasan')+' '+r.querySelector('.note').value);ok=h.indexOf(w)>-1}
r.hidden=!ok;if(ok)n++});
ct.textContent='Tampil '+n+' dari '+total+(n?'':' (tidak ada yang cocok)')}
sel.addEventListener('change',apply);q.addEventListener('input',apply);
apply()});
document.getElementById('reset').addEventListener('click',function(){rows.forEach(function(r){r.querySelector('.cb').checked=false;r.classList.remove('on')});st={};save();count();toast('Semua centang dihapus')});
})();
