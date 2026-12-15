function fromLocation(){let saved='en';try{saved=localStorage.getItem('fw-lang')||'en';}catch(e){}setLang(location.hash==='#id'?'id':location.hash==='#en'?'en':saved);}
document.querySelectorAll('[data-l]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();const l=a.dataset.l;history.replaceState(null,'',location.pathname+location.search+'#'+l);setLang(l);});});
window.addEventListener('hashchange',fromLocation);fromLocation();
