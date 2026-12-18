/* ===== 404 / error pages: cursor + spotlight without GSAP (script.js needs the full homepage) ===== */
(function(){
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches,RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!FINE)return;
const c=document.querySelector('.cur'),spots=[...document.querySelectorAll('.spot')],root=document.documentElement;
let px=0,py=0,sq=false;
/* batch reads and writes into one frame, like the spotlight in script.js */
const paint=()=>{sq=false;c.style.transform='translate('+(px+12)+'px,'+(py+12)+'px)';if(RM)return;
const rs=spots.map(el=>el.getBoundingClientRect());spots.forEach((el,i)=>{el.style.setProperty('--mx',(px-rs[i].left)+'px');el.style.setProperty('--my',(py-rs[i].top)+'px')})};
addEventListener('mousemove',e=>{px=e.clientX;py=e.clientY;root.classList.remove('spot-off');if(!sq){sq=true;requestAnimationFrame(paint)}},{passive:true});
addEventListener('mousedown',()=>c.classList.add('dn'));addEventListener('mouseup',()=>c.classList.remove('dn'));
document.addEventListener('mouseleave',()=>root.classList.add('spot-off'));
document.querySelectorAll('.btn,.tlink,nav a').forEach(el=>{el.addEventListener('mouseenter',()=>{c.textContent='PLAY';c.classList.add('l')});el.addEventListener('mouseleave',()=>{c.textContent='';c.classList.remove('l')})});
})();
