<script id="sa-js">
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
</script>
