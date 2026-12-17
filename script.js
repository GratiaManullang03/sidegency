/* ===== JS: BRAND (replace name, email, whatsapp here) ===== */
const BRAND={name:'SideGency',email:'hello@sidegency.example',whatsapp:'+62 000 0000 0000',
// form backend URL (Formspree, Web3Forms, your own API). Empty = the form opens the visitor's email app instead
formEndpoint:''};
/* ===== JS: UTILS ===== */
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const ok=!!(window.gsap&&window.ScrollTrigger&&window.Draggable&&window.Lenis);
$$('[data-brand-name]').forEach(e=>{e.textContent=BRAND.name;if(e.hasAttribute('aria-label'))e.setAttribute('aria-label',BRAND.name)});
$$('[data-brand-email]').forEach(e=>{e.textContent=BRAND.email;if(e.href)e.href='mailto:'+BRAND.email});
$$('[data-brand-whatsapp]').forEach(e=>e.textContent=BRAND.whatsapp);
$('#yr').textContent=new Date().getFullYear();
// split text into word/char spans (keeps <i> highlight children untouched)
function split(el,mode){const txt=el.textContent.replace(/\s+/g,' ').trim();const walk=n=>[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(t=>{if(!t.trim()){f.append(t);return}const s=document.createElement('span');s.className='w';s.setAttribute('aria-hidden','true');if(mode==='ch'){[...t].forEach(x=>{const k=document.createElement('span');k.className='ch';k.textContent=x;s.append(k)})}else s.textContent=t;f.append(s)});c.replaceWith(f)}else if(c.nodeType===1&&c.tagName!=='I'&&!c.classList.contains('sr'))walk(c)});walk(el);
// letter spans are aria-hidden; one visually hidden copy keeps the text whole for screen readers
if(!el.querySelector(':scope>.sr')){const sr=document.createElement('span');sr.className='sr';sr.textContent=txt;el.prepend(sr)}return $$(mode==='ch'?'.ch':'.w',el)}
// hero seam works even without GSAP: keyboard on the knob
/* tapes: repeat the words until half the strip is wider than the tilted tape, so the -50% loop never shows an empty end */
$$('.tape .mq').forEach(m=>{const need=m.parentElement.offsetWidth*1.25;let g=0;while(m.scrollWidth/2<need&&g++<6)[...m.children].forEach(c=>m.append(c.cloneNode(true)))});
const hero=$('#hero'),knob=$('#knob');let seamX=50;
const tapes=$('.tapes');
function setSeam(v){seamX=Math.min(96,Math.max(4,v));hero.style.setProperty('--x',seamX+'%');tapes.style.setProperty('--x',seamX+'%');tapes.style.setProperty('--xn',seamX);knob.setAttribute('aria-valuenow',Math.round(seamX));knob.setAttribute('aria-valuetext',seamX>55?'Mostly Side A':seamX<45?'Mostly Side B':'Half Side A, half Side B')}
/* ===== JS: CONTACT FORM: works with or without GSAP. Success shows only after a real send ===== */
function wireForm(){const f=$('#f'),okb=$('#ok'),er=$('#ferr'),btn=$('button[type=submit]',f),anim=window.gsap&&!RM;
f.addEventListener('submit',async e=>{e.preventDefault();er.hidden=true;let good=true;
$$('.fld',f).forEach(d=>{const i=$('input,select,textarea',d);const v=i.value.trim();const b=!v||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(v));d.classList.toggle('bad',b);if(b){good=false;if(anim)gsap.fromTo(d,{x:-10},{x:0,duration:.4,ease:'steps(6)'})}});
if(!good)return;
const done=t=>{$('b',okb).textContent=t;okb.style.display='grid';if(anim)gsap.fromTo('#ok b',{scale:2.2,opacity:0},{scale:1,opacity:1,duration:.3,ease:'steps(3)'})};
const fd=new FormData(f);
if(!BRAND.formEndpoint){const body='Name: '+fd.get('name')+'\nEmail: '+fd.get('email')+'\nProject: '+fd.get('type')+'\n\n'+fd.get('message');
location.href='mailto:'+BRAND.email+'?subject='+encodeURIComponent('Project: '+fd.get('type'))+'&body='+encodeURIComponent(body);done('Mail ready');return}
btn.disabled=true;
try{const r=await fetch(BRAND.formEndpoint,{method:'POST',body:fd,headers:{Accept:'application/json'}});if(!r.ok)throw new Error(r.status);done('Received')}
catch(_){er.textContent="That didn't send. Email us at "+BRAND.email+' instead.';er.hidden=false}
finally{btn.disabled=false}})}
wireForm();
/* service demos wait off-screen, play once when scrolled into view and rest on the finished state */
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('wait');io.unobserve(e.target)}}),{threshold:.35});$$('.tk .mock,.prc').forEach(m=>{m.classList.add('wait');io.observe(m)})}
if(!ok){$('#pre').style.display='none';document.documentElement.classList.add('no-js');
// without GSAP: core interactions still work, only the animation is gone
document.body.classList.add('mob');
$('#cm').textContent='Rp 2.450.000';$$('#cr .crd').forEach(c=>c.classList.add('hit'));
$$('.fi').forEach(i=>{const b=$('button',i);b.addEventListener('click',()=>b.setAttribute('aria-expanded',i.classList.toggle('open')))});
{const b=$('#bg'),m=$('#menu'),set=o=>{m.style.display=o?'flex':'none';b.classList.toggle('x',o);b.setAttribute('aria-expanded',o)};
b.addEventListener('click',()=>set(m.style.display!=='flex'));$$('#menu a').forEach(a=>a.addEventListener('click',()=>set(false)))}
knob.addEventListener('keydown',e=>{const d={ArrowLeft:-5,ArrowRight:5}[e.key];if(d){e.preventDefault();setSeam(seamX+d)}});}
else{
const root=document.documentElement;if(RM)root.classList.add('nm');
gsap.registerPlugin(ScrollTrigger,Draggable);
/* ===== JS: MOTION LANGUAGE =====
   Hard, physical, stop-motion. No soft fades on their own.
   - SNAP: things arrive fast and stop dead (expo.out, about 0.5s).
   - DROP: cards fall onto the page and their hard shadow "lands" (shadow grows 0 to 8px).
   - CUT: labels and posters appear in stepped wipes, like a tape counter.
   - KINETIC TYPE: headings rise letter by letter and stretch from narrow to wide.
   - Loops (mocks, reels, stamps) run in steps(), so the page ticks like a machine.
   INT scales travel distances: 1 = default, 0.6 = calmer, 1.4 = wilder. */
const INT=1;
const M={snap:'expo.out',drop:'back.out(2.4)',cut:n=>'steps('+n+')',dur:.55,scrub:.4};
gsap.defaults({duration:M.dur,ease:M.snap});
const once=(trigger,start='top 82%')=>({trigger,start,once:true});
const cut=(t,trigger)=>{if(RM)return;gsap.from(t,{clipPath:'inset(0 100% 0 0)',ease:M.cut(5),duration:.4,stagger:.08,scrollTrigger:once(trigger||t)})};
const drop=(t,trigger,o={})=>{if(RM)return;gsap.fromTo(t,{y:-90*INT,rotate:i=>i%2?5:-5,opacity:0,'--o':'0px'},{y:0,rotate:0,opacity:1,'--o':'8px',duration:.6,ease:M.drop,stagger:.12,...o,scrollTrigger:once(trigger||t),onComplete(){gsap.utils.toArray(t).forEach(e=>{e.style.removeProperty('--o');gsap.set(e,{clearProps:'transform'})})}})};
const kin=(el,trigger,start='top 85%')=>{const c=split(el,'ch');if(RM)return c;gsap.fromTo(c,{yPercent:110,'--w':62},{yPercent:0,'--w':112,duration:.7,ease:M.snap,stagger:.025,scrollTrigger:once(trigger||el,start)});return c};
// headings: wrap the text in a mask line so letters rise from below it
$$('.h2x.kt,#ch').forEach(h=>{const ln=document.createElement('span');ln.className='ln';while(h.firstChild)ln.append(h.firstChild);h.append(ln);h.classList.add('kt')});
/* ===== JS: LENIS ===== */
const lenis=new Lenis({lerp:RM?1:.12,smoothWheel:!RM});
lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);lenis.stop();
const go=h=>lenis.scrollTo(h,{offset:0,duration:RM?0:1.1,easing:t=>1-Math.pow(1-t,4)});
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const h=a.getAttribute('href');if(h.length>1&&$(h)){e.preventDefault();closeMenu();go(h)}}));
/* ===== JS: CURSOR ===== */
function initCursor(){const c=$('.cur');if(!FINE)return;
const qx=gsap.quickTo(c,'x',{duration:RM?0:.12,ease:'power3.out'}),qy=gsap.quickTo(c,'y',{duration:RM?0:.12,ease:'power3.out'});
addEventListener('mousemove',e=>{qx(e.clientX+12);qy(e.clientY+12)});
addEventListener('mousedown',()=>c.classList.add('dn'));addEventListener('mouseup',()=>c.classList.remove('dn'));
const lab=(sel,t)=>$$(sel).forEach(el=>{el.addEventListener('mouseenter',()=>{c.textContent=t;c.classList.add('l')});el.addEventListener('mouseleave',()=>{c.textContent='';c.classList.remove('l')})});
lab('.btn,nav a,.ab button,.burger,.fi button,.tlink','PLAY');lab('.stk','DRAG');lab('.knob','◀ A|B ▶');lab('.pos,.mxc','VIEW');lab('.tp2','FLIP')}
/* ===== JS: VELOCITY: tapes speed up and headings lean when you scroll fast ===== */
function initVelocity(){if(RM)return;
const loops=[gsap.fromTo('.t1 .mq',{xPercent:0},{xPercent:-50,ease:'none',duration:24,repeat:-1}),gsap.fromTo('.t2 .mq',{xPercent:-50},{xPercent:0,ease:'none',duration:24,repeat:-1})];
const heads=$$('.h2x').map(h=>gsap.quickTo(h,'skewX',{duration:.35,ease:'power3.out'}));
let dir=1;lenis.on('scroll',({velocity})=>{if(velocity)dir=velocity>0?1:-1;const s=(1+Math.min(Math.abs(velocity)/3,7))*dir;loops.forEach(l=>gsap.to(l,{timeScale:s,duration:.3,overwrite:true}));const k=gsap.utils.clamp(-9,9,velocity*-.4);heads.forEach(q=>q(k))})}
/* ===== JS: PRELOADER: the two halves split open ===== */
function initPre(){const o={v:0},pn=$('#pn');
const done=()=>{$('#pre').style.display='none';lenis.start();ScrollTrigger.refresh()};
if(RM){done();return}
const end=()=>{initHeroIn();
gsap.timeline({onComplete:done}).to('#pre .pc',{scale:0,rotate:-12,duration:.3,ease:'back.in(2)'}).to('#pre .pa',{yPercent:-100,duration:.55,ease:'expo.inOut'},'-=.05').to('#pre .pb',{yPercent:100,duration:.55,ease:'expo.inOut'},'<')};
gsap.to(o,{v:100,duration:1.1,ease:'steps(20)',onUpdate:()=>pn.textContent=String(Math.round(o.v)).padStart(3,'0'),onComplete:end})}
/* ===== JS: NAV ===== */
let menuOpen=false;const bg=$('#bg'),menu=$('#menu');
function closeMenu(){if(!menuOpen)return;menuOpen=false;bg.classList.remove('x');bg.setAttribute('aria-expanded','false');menu.style.display='none';lenis.start()}
function initNav(){const nav=$('#nav');let last=0;
lenis.on('scroll',({scroll})=>{nav.classList.toggle('hide',scroll>last&&scroll>200&&!menuOpen);last=scroll});
bg.addEventListener('click',()=>{if(menuOpen){closeMenu();return}menuOpen=true;bg.classList.add('x');bg.setAttribute('aria-expanded','true');menu.style.display='flex';lenis.stop();if(!RM)gsap.from('#menu a',{xPercent:-30,clipPath:'inset(0 100% 0 0)',stagger:.04,duration:.4,ease:M.cut(4)})});
$('#goA').onclick=()=>go('#hero');$('#goB').onclick=()=>go('#bt');
const side=s=>{nav.classList.remove('A','B');nav.classList.add(s);$('#goA').classList.toggle('on',s==='A');$('#goB').classList.toggle('on',s==='B');$('#goA').setAttribute('aria-pressed',s==='A');$('#goB').setAttribute('aria-pressed',s==='B')};
ScrollTrigger.create({trigger:'#bt',start:'top 64px',endTrigger:'#contact',end:'top 64px',refreshPriority:-1,onToggle:s=>side(s.isActive?'B':'A')});
ScrollTrigger.create({trigger:'body',start:0,end:'max',onUpdate:s=>$('#cn').textContent=String(Math.round(s.progress*100)).padStart(3,'0')})}
/* ===== JS: HERO ===== */
const heroChars=$$('#hero .hx-word .ln').map(l=>split(l,'ch')).flat();
const seam={v:50};let demo=null;
function moveSeam(v,d=.45){if(demo){demo.kill();demo=null}gsap.to(seam,{v,duration:RM?0:d,ease:'power4.out',overwrite:true,onUpdate:()=>setSeam(seam.v)})}
function initHeroIn(){
gsap.timeline({delay:.25})
.fromTo(heroChars,{yPercent:115,'--w':62},{yPercent:0,'--w':112,duration:.7,ease:M.snap,stagger:{each:.03,from:'random'}},0)
.from('#hero .hx-eye',{clipPath:'inset(0 100% 0 0)',ease:M.cut(5),duration:.4},.2)
.from('#hero .hx-sub,#hero .hx-sub2',{clipPath:'inset(0 100% 0 0)',ease:M.cut(8),duration:.6},.4)
.fromTo('#hero .seam',{scaleY:0},{scaleY:1,transformOrigin:'top',ease:M.cut(6),duration:.45},.1)
.fromTo('#hero .hx-cta',{y:-80,rotate:-6,opacity:0},{y:0,rotate:0,opacity:1,ease:M.drop,duration:.55},.55)
.fromTo('#hero .stk',{scale:0,rotate:-30},{scale:1,rotate:0,ease:'back.out(3)',duration:.45,stagger:.08},.7)
// the terminal prints line by line, the receipt feeds out of the printer, then SOLD is stamped once
.from('#hero .term .code',{clipPath:'inset(0 0 100% 0)',ease:'steps(7)',duration:.9},.75)
.fromTo('#hero .rcpt',{clipPath:'inset(-40px -40px 100% -40px)'},{clipPath:'inset(-40px -40px -40px -40px)',ease:'steps(8)',duration:.8,clearProps:'clipPath'},.95)
.from('#hero .rcpt .stamp',{opacity:0,scale:1.6,ease:'steps(3)',duration:.24},1.85);
// demo: sweep the seam once so people see both sides, then settle in the middle
demo=gsap.timeline({delay:1.6}).to(seam,{v:80,duration:.6,ease:'power4.inOut',onUpdate:()=>setSeam(seam.v)}).to(seam,{v:22,duration:.7,ease:'power4.inOut',onUpdate:()=>setSeam(seam.v)},'+=.5').to(seam,{v:50,duration:.5,ease:'power4.out',onUpdate:()=>setSeam(seam.v)},'+=.5')}
function initHero(){let dragging=false;
// desktop: the seam follows the mouse, snaps back to the middle on leave
if(FINE&&!RM){hero.addEventListener('pointermove',e=>{if(!dragging&&e.pointerType==='mouse'&&!e.target.closest('.stk'))moveSeam(e.clientX/innerWidth*100,.35)});
hero.addEventListener('mouseleave',()=>{if(!dragging)moveSeam(50,.5)})}
// knob: drag on touch and mouse, arrow keys for keyboard
knob.addEventListener('pointerdown',e=>{dragging=true;knob.classList.add('drag');knob.setPointerCapture(e.pointerId);if(demo){demo.kill();demo=null}});
knob.addEventListener('pointermove',e=>{if(dragging){gsap.killTweensOf(seam);seam.v=e.clientX/innerWidth*100;setSeam(seam.v)}});
const up=()=>{dragging=false;knob.classList.remove('drag')};knob.addEventListener('pointerup',up);knob.addEventListener('pointercancel',up);
knob.addEventListener('keydown',e=>{const d={ArrowLeft:-6,ArrowRight:6,ArrowDown:-6,ArrowUp:6}[e.key];if(d){e.preventDefault();moveSeam(seamX+d,.25)}if(e.key==='Home'){e.preventDefault();moveSeam(4)}if(e.key==='End'){e.preventDefault();moveSeam(96)}});
// kinetic type: letters near the cursor stretch wide, far ones squeeze
if(FINE&&!RM){const qs=heroChars.map(c=>gsap.quickTo(c,'--w',{duration:.3,ease:'power3.out'}));
let hx=0,hy=0,hq=false;const kin=()=>{hq=false;heroChars.forEach((c,i)=>{const r=c.getBoundingClientRect();if(!r.width)return;const d=Math.hypot(hx-(r.left+r.width/2),hy-(r.top+r.height/2));qs[i](gsap.utils.mapRange(0,420,125,96,Math.min(d,420)))})};
hero.addEventListener('mousemove',e=>{hx=e.clientX;hy=e.clientY;if(!hq){hq=true;requestAnimationFrame(kin)}});
hero.addEventListener('mouseleave',()=>qs.forEach(q=>q(112)))}
$$('#hero .stk').forEach(s=>Draggable.create(s,{type:'x,y',bounds:'#hero',onPress(){gsap.to(s,{scale:1.08,boxShadow:'10px 10px 0 #1F2326',duration:.12})},onRelease(){gsap.to(s,{scale:1,boxShadow:'5px 5px 0 #1F2326',duration:.3,ease:'back.out(3)'})}}));
if(RM)return;
// scroll out: the two halves split apart vertically
const st={trigger:'#hero',start:'top top',end:'bottom top',scrub:M.scrub};
// split the two sides apart on scroll: move the contents, not the layers, so the textured ground never opens a gap
gsap.to('#hero .hA>*',{y:()=>-innerHeight*.14,ease:'none',scrollTrigger:{...st,invalidateOnRefresh:true}});gsap.to('#hero .hB>*',{y:()=>innerHeight*.14,ease:'none',scrollTrigger:{...st,invalidateOnRefresh:true}});
$$('#hero .stk-w').forEach(w=>gsap.to(w,{y:-160*INT*w.dataset.depth,rotate:w.dataset.depth*20,ease:'none',scrollTrigger:st}))}
/* ===== JS: MANIFESTO: words cut on, one by one ===== */
function initMan(){const w=split($('#mp'));if(RM)return;
// the seal is a reel: it only turns while the tape plays (you scroll)
gsap.to('.seal svg',{rotate:540,ease:'none',scrollTrigger:{trigger:'#man',start:'top bottom',end:'bottom top',scrub:.4}});
gsap.to(w,{opacity:1,stagger:.1,ease:'steps(1)',scrollTrigger:{trigger:'#mp',start:'top 78%',end:'bottom 55%',scrub:true}});
$$('.hl').forEach(h=>gsap.timeline({scrollTrigger:{trigger:h,start:'top 70%',end:'top 50%',scrub:true}}).to($('i',h),{scaleX:1,ease:'steps(6)'},0).to(h,{color:'#0B1020',ease:'steps(1)'},.5));
gsap.to('.ghost',{xPercent:-25,ease:'none',scrollTrigger:{trigger:'#man',start:'top bottom',end:'bottom top',scrub:true}})}
/* ===== JS: SECTION HEADS ===== */
function initHeads(){$$('.h2x .ln').forEach(l=>kin(l,l.closest('section')));kin($('#ch .ln'),'#contact','top 70%');$$('.sh').forEach(s=>cut(s,s));$$('.nm2').forEach(n=>split(n,'ch'))}
/* ===== JS: TRACKS A: cards drop onto the stack, the one below gets pushed down ===== */
function initTracksA(){const mm=gsap.matchMedia();
mm.add('(min-width:901px) and (prefers-reduced-motion:no-preference)',()=>{$('#tA').classList.add('pinned');const c=$$('#stA .tk');
const tl=gsap.timeline({scrollTrigger:{trigger:'#tA',start:'top top',end:'+=2000',pin:true,scrub:M.scrub}});
c.forEach((k,i)=>{if(!i)return;tl.fromTo(k,{yPercent:115,rotate:i%2?7:-7,'--o':'0px'},{yPercent:0,rotate:0,'--o':'10px',ease:'back.out(1.6)',duration:1},i).to(c[i-1],{scale:.93,yPercent:-4,rotate:i%2?-2:2,ease:'power2.in',duration:.6},i+.4)});
tl.to({},{duration:.3});
return()=>$('#tA').classList.remove('pinned')});
mm.add('(max-width:900px)',()=>{drop('#stA .tk','#stA')})}
/* ===== JS: FLIP: blinds cut to Side B, the tape turns in stop-motion ===== */
function initFlip(){if(RM)return;
gsap.timeline({scrollTrigger:{trigger:'#flip',start:'top top',end:'+=1600',pin:true,scrub:M.scrub}})
.to('#cs',{rotationY:180,ease:'steps(9)',duration:1},0)
.to('#cs',{y:-40,ease:'power2.out',duration:.5},0).to('#cs',{y:0,ease:'bounce.out',duration:.5},.5)
.to('#flip .blinds i',{scaleY:1,ease:'steps(4)',duration:.5,stagger:.06},.05)
.to('#flip .fa h2',{opacity:0,ease:'steps(1)',duration:.1},.45)
.to('#flip .fb',{opacity:1,ease:'steps(1)',duration:.1},.6)
.to({},{duration:.3})}
/* ===== JS: TRACKS B ===== */
function initTracksB(){const cm=$('#cm'),cr=$$('#cr .crd'),o={v:0};if(RM){cm.textContent='Rp 2.450.000';return}
drop('#bt .pan','#bt .grid');
const show=()=>cm.textContent='Rp '+Math.round(o.v).toLocaleString('id-ID');
const tl=gsap.timeline({paused:true});
tl.call(()=>{cr.forEach(c=>c.classList.remove('hit'))},null,0).set(o,{v:0,onComplete:show},0);
cr.forEach((c,i)=>{const t=.3+i*.7;tl.call(()=>c.classList.add('hit'),null,t).to(o,{v:Math.round(2450000*(i+1)/cr.length),duration:.5,ease:'steps(10)',onUpdate:show},t)});
ScrollTrigger.create({trigger:'#cr',start:'top 85%',once:true,onEnter:()=>tl.play()})}
/* ===== JS: MIXTAPES ===== */
function initMix(){$$('.mxc').forEach(c=>{const t=c.dataset.t.split(' ');
const on=()=>$$('li',c).forEach((l,i)=>{const m=t.includes(l.dataset.t);l.classList.toggle('on',m);l.classList.toggle('off',!m);if(!RM&&m)gsap.fromTo(l,{x:-14},{x:0,duration:.3,delay:i*.04,ease:'back.out(3)'})});
c.addEventListener('mouseenter',on);c.addEventListener('focusin',on);const off=()=>$$('li',c).forEach(l=>l.className='');c.addEventListener('mouseleave',off);c.addEventListener('focusout',e=>{if(!c.contains(e.relatedTarget))off()})});
drop('.mxc','.mxg')}
/* ===== JS: PROCESS: horizontal track, cards drop as they come in ===== */
function initProc(){const mm=gsap.matchMedia();
mm.add('(min-width:901px) and (prefers-reduced-motion:no-preference)',()=>{const t=$('#trk'),d=()=>t.scrollWidth-innerWidth+60;
const tw=gsap.to(t,{x:()=>-d(),ease:'none',scrollTrigger:{trigger:'#proc',start:'top top',end:()=>'+='+d(),pin:true,scrub:M.scrub,invalidateOnRefresh:true}});
gsap.fromTo('#tp',{strokeDashoffset:1000},{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:'#proc',start:'top top',end:()=>'+='+d(),scrub:M.scrub}});
$$('.st').forEach((s,i)=>{if(!i)return;gsap.fromTo(s,{y:-140,'--o':'0px'},{y:0,'--o':'8px',ease:'steps(5)',scrollTrigger:{trigger:s,containerAnimation:tw,start:'left 100%',end:'left 72%',scrub:true}})});
$$('.st .n').forEach(n=>{const v=+n.dataset.n,o={v:0};gsap.to(o,{v,duration:.4,ease:'steps('+v+')',scrollTrigger:{trigger:n,containerAnimation:tw,start:'left 85%',toggleActions:'play none none none'},onUpdate:()=>n.textContent='0'+Math.max(1,Math.ceil(o.v))})})});
mm.add('(max-width:900px),(prefers-reduced-motion:reduce)',()=>{document.body.classList.add('mob');drop('.st','#trk');return()=>document.body.classList.remove('mob')})}
/* ===== JS: WORK: posters print on in hard steps ===== */
function initWork(){if(RM)return;gsap.fromTo('.pos',{clipPath:'inset(100% -30px -30px -30px)'},{clipPath:'inset(-30px -30px -30px -30px)',ease:M.cut(6),duration:.6,stagger:.15,scrollTrigger:once('#work .wall'),onComplete(){gsap.set('.pos',{clearProps:'clipPath'})}})}
/* ===== JS: TEAM: names stretch on hover ===== */
function initTeam(){$$('.tp2').forEach(p=>{const c=$$('.nm2 .ch',p);p.addEventListener('click',()=>{$$('.tp2').forEach(x=>x.classList.remove('big2'));p.classList.add('big2')});p.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();p.click()}});
if(RM)return;p.addEventListener('mouseenter',()=>gsap.to(c,{'--w':125,duration:.35,stagger:.03,ease:'back.out(3)'}));p.addEventListener('mouseleave',()=>gsap.to(c,{'--w':112,duration:.3,stagger:.02}))})}
/* ===== JS: FAQ ===== */
function initFaq(){$$('.fi').forEach(i=>{const b=$('button',i),a=$('.fa2',i);b.addEventListener('click',()=>{const o=i.classList.toggle('open');b.setAttribute('aria-expanded',o);gsap.to(a,{height:o?'auto':0,duration:RM?0:.3,ease:o?'steps(5)':'power4.in',onComplete:()=>ScrollTrigger.refresh()})})});
drop('.fi','.fq',{stagger:.06})}
/* ===== JS: CONTACT ===== */
function initContact(){drop('#f','#contact');cut('#contact .cl .mono','#contact');
}
/* ===== JS: FOOTER: the wordmark letters react to the cursor ===== */
function initFoot(){$('#ej').onclick=()=>go(0);const c=split($('#wm'),'ch');if(RM||!FINE)return;
const qs=c.map(x=>gsap.quickTo(x,'--w',{duration:.25,ease:'power3.out'})),qy=c.map(x=>gsap.quickTo(x,'yPercent',{duration:.25,ease:'power3.out'}));
$('footer').addEventListener('mousemove',e=>c.forEach((x,i)=>{const r=x.getBoundingClientRect(),d=Math.abs(e.clientX-(r.left+r.width/2));const k=Math.max(0,1-d/360);qs[i](62+k*63);qy[i](-k*8)}));
$('footer').addEventListener('mouseleave',()=>{qs.forEach(q=>q(112));qy.forEach(q=>q(0))})}
/* ===== JS: INIT ===== */
initCursor();initNav();initHero();initVelocity();initHeads();initMan();initTracksA();initFlip();initTracksB();initMix();initProc();initWork();initTeam();initFaq();initContact();initFoot();
if(document.fonts)document.fonts.ready.then(()=>ScrollTrigger.refresh());
addEventListener('load',()=>ScrollTrigger.refresh());
initPre();
}

/* ===== UPGRADE LAYER JS: vanilla, independent of the main script ===== */
(function(){try{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const sp=document.getElementById('sp');let tick=false;
const prog=()=>{const h=document.documentElement.scrollHeight-innerHeight;sp.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')';tick=false};
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(prog)}},{passive:true});prog();
if(!FINE||RM)return;
/* spotlight across every .spot host: same cursor point, measured from each host, so the
   light spills over section edges. Re-measured on scroll because the page moves under a still cursor. */
const spots=[...document.querySelectorAll('.spot')],root=document.documentElement;let px=null,py=null,sq=false;
const paint=()=>{sq=false;if(px===null)return;const R=600;
const rs=spots.map(el=>el.getBoundingClientRect());spots.forEach((el,i)=>{const r=rs[i],far=r.bottom<py-R||r.top>py+R||r.right<px-R||r.left>px+R;
el.style.setProperty('--mx',far?'-9999px':(px-r.left)+'px');el.style.setProperty('--my',far?'-9999px':(py-r.top)+'px')})};
const queue=()=>{if(!sq){sq=true;requestAnimationFrame(paint)}};
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;px=e.clientX;py=e.clientY;root.classList.remove('spot-off');queue()},{passive:true});
addEventListener('scroll',queue,{passive:true});
document.addEventListener('mouseleave',()=>root.classList.add('spot-off'));
document.addEventListener('mouseenter',()=>root.classList.remove('spot-off'));
/* magnetic buttons (uses the independent "translate" property so the press animation still works) */
document.querySelectorAll('.btn').forEach(b=>{
b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.18)+'px '+((e.clientY-r.top-r.height/2)*.28)+'px'});
b.addEventListener('pointerleave',()=>{b.style.translate=''})});
/* 3D tilt on the case-study posters */
document.querySelectorAll('.pos').forEach(c=>{
c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(900px) rotateX('+(-y*7)+'deg) rotateY('+(x*9)+'deg)'});
c.addEventListener('pointerleave',()=>{c.style.transform=''})});
}catch(e){}})();
