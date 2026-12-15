<script>(function(){
const config={{CONFIG}};
function setLang(l){
 l=l==='id'?'id':'en';
 document.documentElement.lang=l;
 document.querySelectorAll('[data-language]').forEach(function(e){e.hidden=e.dataset.language!==l;});
  document.title=config.titles[l];
 document.querySelector('meta[name="description"]').content=config.descriptions[l];
 ['og:title','twitter:title','og:description','twitter:description'].forEach(function(key){document.querySelector('meta['+(key.startsWith('og:')?'property':'name')+'="'+key+'"]').content=key.endsWith('title')?config.titles[l]:config.descriptions[l];});
 document.querySelector('meta[property="og:locale"]').content=l==='en'?'en_US':'id_ID';
 document.querySelector('meta[property="og:locale:alternate"]').content=l==='en'?'id_ID':'en_US';
 const node=document.getElementById('structured-data'),data=JSON.parse(node.textContent);
 data['@graph']=data['@graph'].map(function(x){return x['@type']==='FAQPage'?config.faq[l]:x;});node.textContent=JSON.stringify(data);
 try{localStorage.setItem('fw-lang',l);}catch(e){}
}
window.setLang=setLang;
function fromLocation(){setLang('{{L}}');}
document.querySelectorAll('[data-l]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();const l=a.dataset.l;history.replaceState(null,'',location.pathname+location.search+'#'+l);setLang(l);});});
fromLocation();
})();</script>
