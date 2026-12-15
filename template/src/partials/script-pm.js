<script id="pm-toggle-js">(function(){var K='{{K}}',cur='ready';try{var v=sessionStorage.getItem(K);if(v==='fill')cur=v;}catch(e){}
function apply(){document.querySelectorAll('[data-pm-panel]').forEach(function(p){p.hidden=p.getAttribute('data-pm-panel')!==cur;});document.querySelectorAll('.pm-btn').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-pm')===cur?'true':'false');});}
document.querySelectorAll('.pm-toggle').forEach(function(t){t.hidden=false;});
document.querySelectorAll('.pm-btn').forEach(function(b){b.addEventListener('click',function(){cur=b.getAttribute('data-pm');try{sessionStorage.setItem(K,cur);}catch(e){}apply();});});
apply();})();</script>
