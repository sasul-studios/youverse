/* Youverse: the night sky behind the home page, the help page and My Space (client, Dec 2026).
   Load it right after <body>. It adds a fixed sky behind the page: a smooth indigo-to-violet gradient with a whisper of grain,
   few stars twinkling on three canvases drawn once (only their opacity animates), four soft glows that breathe, and every
   4 to 6 seconds a meteor with a long thin tail, from a different place each time and in either direction.
   Everything that moves only changes transform or opacity, so scrolling stays smooth. Nothing moves for visitors who ask for less motion.
   The bottom of the sky is one flat violet, the same colour as the page behind it: Safari on iOS 26 never draws a fixed layer under its
   floating bottom bar and shows the page colour there instead, so the sky and that strip now meet without a line (client, Dec 2026).
   At the end of the page that strip sits under the footer, so once the footer reaches the bar the page colour turns the footer's navy. */
(function(){
if(document.getElementById('sky'))return;
const css=`html{background:#282066}   /* = the flat bottom of the sky below */
#sky{position:fixed;left:0;right:0;top:0;height:100vh;height:100lvh;z-index:-1;pointer-events:none;overflow:hidden;   /* its height does not change when the phone's address bar hides */
 background:linear-gradient(180deg,rgba(40,32,102,0) 70%,#282066 84%),   /* the lowest sixth is flat, whatever the height of the phone's bottom bar */
  radial-gradient(120% 42% at 50% -6%,rgba(112,140,255,.22),rgba(112,140,255,0) 70%),radial-gradient(140% 58% at 50% 118%,rgba(138,104,246,.42),rgba(138,104,246,0) 72%),
  radial-gradient(60% 30% at 92% 30%,rgba(92,225,230,.07),rgba(92,225,230,0) 70%),linear-gradient(180deg,#070A23 0%,#0C1035 36%,#14164A 68%,#20195C 100%)}
#sky:before{content:"";position:absolute;inset:0;background:url(img/worlds/grain.webp);opacity:.18}
#tw,#bks,#mets{position:absolute;inset:0}
#tw canvas{position:absolute;left:0;top:0;width:100%;height:100%;animation:yvtw var(--d) ease-in-out var(--dl) infinite}
@keyframes yvtw{0%,100%{opacity:.15}50%{opacity:1}}
#bks i{position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(214,226,255,.38),rgba(214,226,255,0));animation:yvbk var(--d) ease-in-out var(--dl) infinite alternate}
@keyframes yvbk{from{opacity:.12;transform:translateY(6px)}to{opacity:.55;transform:translateY(-8px)}}
.met{position:absolute;left:0;top:0;height:1.5px;width:var(--len);opacity:0;border-radius:2px;transform-origin:0 50%;rotate:var(--a);background:linear-gradient(90deg,rgba(255,255,255,.95) 0%,rgba(226,236,255,.55) 12%,rgba(210,225,255,.16) 55%,rgba(210,225,255,0) 100%)}
.met:before{content:"";position:absolute;left:-2px;top:50%;width:4px;height:4px;margin-top:-2px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.9),rgba(255,255,255,0))}
.met.go{animation:yvmet var(--t) cubic-bezier(.3,.15,.55,1) forwards}
@keyframes yvmet{0%{opacity:0;translate:var(--x0) var(--y0);scale:.45 1}12%{opacity:.75}35%{scale:1 1}70%{opacity:.6}100%{opacity:0;translate:var(--x1) var(--y1);scale:1 1}}
@media (prefers-reduced-motion:reduce){#tw canvas,#bks i{animation:none!important}#mets{display:none}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const sky=document.createElement('div');sky.id='sky';sky.setAttribute('aria-hidden','true');sky.innerHTML='<div id="tw"></div><div id="bks"></div><div id="mets"></div>';
document.body.prepend(sky);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* stars, drawn once at screen size on three canvases, each group twinkling on its own rhythm */
function paintTw(box,seed){if(!box)return;const w=box.clientWidth||innerWidth,h=box.clientHeight||innerHeight,dpr=Math.min(devicePixelRatio||1,2);
 let G=[...box.children];if(!G.length){for(let i=0;i<3;i++){const c=document.createElement('canvas');c.style.setProperty('--d',[2.9,3.9,5.3][i]+'s');c.style.setProperty('--dl',(-1.3*i)+'s');box.appendChild(c);}G=[...box.children];}
 const xs=G.map(c=>{c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);const x=c.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);return x;});
 let sd=seed;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;
 const n=Math.round(Math.min(110,30+w*h/1e6*45));   /* a clean sky: few stars */
 for(let i=0;i<n;i++){const x=xs[i%3],px=rnd()*w,py=rnd()*h,big=rnd()<.06,r=big?1.3+rnd()*.8:.45+Math.pow(rnd(),2)*.95,col=rnd()<.32?'200,222,255':'255,255,255';
  const g=x.createRadialGradient(px,py,0,px,py,r*(big?4.2:2.6));g.addColorStop(0,'rgba('+col+','+(big?.38:.3)+')');g.addColorStop(1,'rgba('+col+',0)');
  x.fillStyle=g;x.beginPath();x.arc(px,py,r*(big?4.2:2.6),0,6.2832);x.fill();
  x.fillStyle='rgba('+col+','+(.75+rnd()*.25)+')';x.beginPath();x.arc(px,py,r,0,6.2832);x.fill();
  if(big){x.fillStyle='rgba('+col+',.4)';const Ls=r*3.6,lw=.9;x.fillRect(px-Ls,py-lw/2,2*Ls,lw);x.fillRect(px-lw/2,py-Ls,lw,2*Ls);}}}
const TW=sky.querySelector('#tw');paintTw(TW,17);
/* a few soft glows that breathe, like the blurred lights in the client's sample */
(function(){const b=sky.querySelector('#bks');let s=29;const r=()=>(s=(s*9301+49297)%233280)/233280;
 for(let i=0;i<4;i++){const d=Math.round(16+r()*30),e=document.createElement('i');e.style.cssText=`width:${d}px;height:${d}px;left:${(r()*94).toFixed(1)}%;top:${(4+r()*74).toFixed(1)}%;--d:${(7+r()*7).toFixed(1)}s;--dl:${(-r()*9).toFixed(1)}s`;b.appendChild(e);}})();
/* meteors: one every 4 to 6 seconds, never while the page is hidden */
(function(){if(RM)return;const box=sky.querySelector('#mets'),rand=(a,b)=>a+Math.random()*(b-a);
 const pool=[0,1].map(()=>{const e=document.createElement('i');e.className='met';box.appendChild(e);e.addEventListener('animationend',()=>e.classList.remove('go'));return e;});
 let lastX=-1;
 function one(){const e=pool.find(x=>!x.classList.contains('go'));if(!e)return;const W=box.clientWidth,H=box.clientHeight,mob=W<700;
  const dir=Math.random()<.5?-1:1,a=rand(12,34)*Math.PI/180,len=mob?rand(110,170):rand(170,280),dist=W*(mob?rand(.4,.65):rand(.22,.38));
  let x0;do{x0=dir<0?W*rand(.25,1.05):W*rand(-.05,.75);}while(lastX>=0&&Math.abs(x0-lastX)<W*.25);lastX=x0;   /* not where the last one was */
  const y0=H*rand(.03,.72),th=Math.atan2(-Math.sin(a),-dir*Math.cos(a))*180/Math.PI;   /* the tail points back along the path */
  const S=e.style;S.setProperty('--len',Math.round(len)+'px');S.setProperty('--a',th.toFixed(1)+'deg');S.setProperty('--t',rand(1,1.5).toFixed(2)+'s');
  S.setProperty('--x0',Math.round(x0)+'px');S.setProperty('--y0',Math.round(y0)+'px');S.setProperty('--x1',Math.round(x0+dir*Math.cos(a)*dist)+'px');S.setProperty('--y1',Math.round(y0+Math.sin(a)*dist)+'px');
  e.classList.remove('go');void e.offsetWidth;e.classList.add('go');}
 function tick(){if(!document.hidden)one();setTimeout(tick,rand(4000,6000));}
 setTimeout(tick,2000);})();
let lastW=innerWidth,rz=0;addEventListener('resize',()=>{if(Math.abs(innerWidth-lastW)<2)return;lastW=innerWidth;clearTimeout(rz);rz=setTimeout(()=>paintTw(TW,17),200);});
/* the page colour follows the footer: the sky's violet while the footer is below the phone's bottom bar, the footer's navy once it
   reaches the bar, so under the footer at the end of the page there is navy, not violet. The bar's top edge is read from a fixed probe
   at bottom:0 (Safari keeps fixed layers above its bar). Checked once per frame at most, only while scrolling or resizing. */
(function(){const pr=document.createElement('i');pr.setAttribute('aria-hidden','true');pr.style.cssText='position:fixed;left:0;bottom:0;width:1px;height:0;visibility:hidden;pointer-events:none';document.body.appendChild(pr);
 const R=document.documentElement;let ft=null,on=null,q=0;
 const chk=()=>{q=0;if(!ft||!ft.isConnected)ft=[...document.querySelectorAll('footer,.yf')].pop()||null;
  const v=!!ft&&ft.getBoundingClientRect().top<pr.getBoundingClientRect().top;if(v!==on){on=v;R.style.backgroundColor=v?'#0A0B20':'';}};
 const ask=()=>{if(!q)q=requestAnimationFrame(chk);};
 addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);addEventListener('load',ask);document.addEventListener('DOMContentLoaded',ask);
 if(window.ResizeObserver)new ResizeObserver(ask).observe(document.body);ask();})();
})();
