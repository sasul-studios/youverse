/* «شارك ضوءك» (client, Dec 2026): a story card (1080x1920) with the student's planet, their Light and world, drawn in the browser.
   On phones «شارك» opens the share sheet (Instagram, Snapchat, WhatsApp...); everywhere «احفظ الصورة» saves it.
   Use: YVShare.open({light:'S', name:'سارة', en:false}). Sharing or saving earns the «شاركت ضوءك» passport stamp.
   Drawn once per change (no animation), so it costs nothing while the sheet is open. */
(function(){
if(window.YVShare)return;
const SBU='https://bhcvhdyutwanorlpesnu.supabase.co',SBK='sb_publishable_mKEqP1C7P-lnGcWQwaQM3w_cm1A1NXm';   /* publishable key: safe in the page */
const LC={H:'#7FB2FF',F:'#F2A93B',O:'#5CE1E6',S:'#F08BB4',C:'#A99BFF'};
const D={ar:{names:{H:'الأفق',F:'الصانع',O:'المدار',S:'الشرارة',C:'البوصلة'},
  worlds:{H:'عالم المؤسسين',F:'عالم الصنّاع',O:'عالم التأثير',S:'عالم المبدعين',C:'عالم الاكتشاف'},
  tags:{H:'أنت ترى ما لم يبنه العالم بعد.',F:'أنت لا تحلم به فقط. أنت تبنيه.',O:'الناس لا يحبونك فقط. هم يلتفّون حولك.',S:'أنت تصنع الأشياء. هذه حقيقتك.',C:'أنت لست تائهاً. أنت تستكشف.'},
  my:'ضوئي',of:n=>'ضوء '+n,cta:'اكتشف ضوءك على youverse.qa',
  title:'شارك ضوءك',sub:'بطاقة جاهزة لقصتك على إنستغرام وسناب شات.',style:'الشكل',styles:{sky:'سماء',orbit:'مدار'},
  showName:'أظهر اسمي',share:'شارك',save:'احفظ الصورة',hint:'في إنستغرام اختر «قصتك»، ثم أضف ملصق الرابط: youverse.qa',saved:'حُفظت الصورة',close:'إغلاق',making:'نجهّز بطاقتك…'},
 en:{names:{H:'Horizon',F:'Forge',O:'Orbit',S:'Spark',C:'Compass'},
  worlds:{H:'The Founders World',F:'The Makers World',O:'The Influence World',S:'The Creators World',C:'The Discovery World'},
  tags:{H:'You see what the world hasn’t built yet.',F:'You don’t just dream it. You build it.',O:'People don’t just like you. They gather around you.',S:'You make things. That is your truth.',C:'You are not lost. You are exploring.'},
  my:'My Light',of:n=>n+'’s Light',cta:'Find your Light at youverse.qa',
  title:'Share your Light',sub:'A card ready for your Instagram and Snapchat story.',style:'Style',styles:{sky:'Sky',orbit:'Orbit'},
  showName:'Show my name',share:'Share',save:'Save image',hint:'On Instagram choose “Your story”, then add a link sticker: youverse.qa',saved:'Image saved',close:'Close',making:'Making your card…'}};
/* occasion styles (National Day, Eid…): the admin uploads a template with its dates in the dashboard («قوالب المناسبات»),
   and during those days (Qatar time) it shows here as an extra style. Loaded once per page, after the sheet opens. */
const today=()=>{try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Qatar'}).format(new Date());}catch(e){return new Date().toISOString().slice(0,10);}};
let occP=null;
function occasions(){return occP||(occP=(async()=>{try{const d=today();
 const r=await fetch(`${SBU}/rest/v1/share_occasions?select=id,name_ar,name_en,bg_path,accent&active=is.true&starts_on=lte.${d}&ends_on=gte.${d}&order=starts_on.asc,created_at.asc`,{headers:{apikey:SBK}});
 return r.ok?(await r.json()).map(x=>({id:x.id,ar:x.name_ar,en:x.name_en||x.name_ar,src:`${SBU}/storage/v1/object/public/share-templates/${encodeURIComponent(x.bg_path)}`,c:x.accent})):[];}catch(e){return [];}})());}
const W=1080,H=1920;
const imgs={};const img=src=>imgs[src]||(imgs[src]=new Promise((ok,no)=>{const i=new Image();if(/^https?:/.test(src))i.crossOrigin='anonymous';   /* a template from storage: the card can still be saved */
 i.onload=()=>ok(i);i.onerror=no;i.src=src;}));
let fontsP=null;
function fonts(){return fontsP||(fontsP=(async()=>{
 if(!document.querySelector('link[href*="family=Amiri"]')){const l=document.createElement('link');l.rel='stylesheet';
  l.href='https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Almarai:wght@400;700;800&family=Lora:wght@500;600;700&display=swap';
  await new Promise(r=>{l.onload=l.onerror=r;document.head.appendChild(l);setTimeout(r,3000);});}
 await Promise.all(['700 170px Amiri','400 56px Amiri','800 40px Almarai','700 44px Almarai','600 150px Lora','500 50px Lora'].map(f=>document.fonts.load(f,'ضوء Light').catch(()=>{})));})());}
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;};
function stars(x,n,seed,col){const r=rng(seed);for(let i=0;i<n;i++){const px=r()*W,py=r()*H,s=.6+r()*r()*2.4,a=.25+r()*.7;
  x.fillStyle=col||`rgba(255,255,255,${a})`;if(col)x.globalAlpha=a;x.beginPath();x.arc(px,py,s,0,7);x.fill();
  if(s>2.2){x.globalAlpha=a*.55;x.fillRect(px-s*4,py-.6,s*8,1.2);x.fillRect(px-.6,py-s*4,1.2,s*8);}x.globalAlpha=1;}}
function wrap(x,t,max){if(x.measureText(t).width<=max)return[t];const w=t.split(' ');let best=null,bw=1e9;   /* two balanced lines, never a lone last word */
 for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),m=Math.max(x.measureText(a).width,x.measureText(b).width);if(m<bw){bw=m;best=[a,b];}}
 if(best&&bw<=max)return best;const L=[];let l='';for(const s of w){const c=l?l+' '+s:s;if(x.measureText(c).width>max&&l){L.push(l);l=s;}else l=c;}if(l)L.push(l);return L;}
function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath();}   /* roundRect is missing on older iPhones */
function pill(x,cx,cy,t,font,stroke,fill,txt){x.font=font;const w=x.measureText(t).width+88,h=86;rr(x,cx-w/2,cy-h/2,w,h,h/2);x.fillStyle=fill;x.fill();
 x.lineWidth=2.5;x.strokeStyle=stroke;x.stroke();x.fillStyle=txt;x.fillText(t,cx,cy+2);}
async function draw(cv,o){
 const oc=o.style==='occ'&&o.occ,x=cv.getContext('2d'),K=o.light,c=oc?oc.c:LC[K],T=o.en?D.en:D.ar,V=window.YV_TEST&&YV_TEST[o.en?'en':'ar'],L=V&&V.lights&&V.lights[K];
 const name=(L&&L.name)||T.names[K],tag=(L&&L.tagline)||T.tags[K],world=T.worlds[K],orb=o.style==='orbit';
 const [pl,logo,bg]=await Promise.all([img(`img/worlds/${K}-1024.webp`),img('img/logo-light.webp'),oc?img(oc.src):null]);await fonts();
 x.save();x.clearRect(0,0,W,H);x.direction=o.en?'ltr':'rtl';x.textAlign='center';x.textBaseline='middle';
 /* the sky, or the occasion's template (cover-fitted, with a soft shade behind the text) */
 let g;const cy=orb?800:790;cv.dir=o.en?'ltr':'rtl';
 if(bg){const k=Math.max(W/bg.width,H/bg.height),bw=bg.width*k,bh=bg.height*k;x.drawImage(bg,(W-bw)/2,(H-bh)/2,bw,bh);
  g=x.createRadialGradient(540,1020,60,540,1020,880);g.addColorStop(0,'rgba(0,0,0,.30)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
  g=x.createRadialGradient(540,cy,40,540,cy,600);g.addColorStop(0,hexA(c,.28));g.addColorStop(1,hexA(c,0));x.fillStyle=g;x.fillRect(0,0,W,H);}
 else{g=x.createLinearGradient(0,0,0,H);
 if(orb){g.addColorStop(0,'#0B0E26');g.addColorStop(.55,'#141640');g.addColorStop(1,'#0A0B20');}
 else{g.addColorStop(0,'#070A1C');g.addColorStop(.46,'#141344');g.addColorStop(1,'#282066');}
 x.fillStyle=g;x.fillRect(0,0,W,H);
 g=x.createRadialGradient(540,cy,40,540,cy,orb?700:640);g.addColorStop(0,hexA(c,.42));g.addColorStop(1,hexA(c,0));x.fillStyle=g;x.fillRect(0,0,W,H);
 g=x.createRadialGradient(900,1700,20,900,1700,700);g.addColorStop(0,'rgba(120,90,230,.30)');g.addColorStop(1,'rgba(120,90,230,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
 stars(x,orb?110:230,7+K.charCodeAt(0),null);}
 /* the logo, the label */
 const lw=200,lh=lw*logo.height/logo.width;x.drawImage(logo,540-lw/2,236,lw,lh);
 const ly=orb?380:410;
 pill(x,540,ly,o.name?T.of(o.name):T.my,`800 40px Almarai`,hexA(c,.85),hexA(c,.13),c);
 /* the planet, with its orbit passing in front */
 const ps=orb?560:1000;
 if(orb){[230,290,350].forEach((r,i)=>{x.lineWidth=2;x.strokeStyle=hexA(c,.32-i*.08);x.beginPath();x.arc(540,cy,r,0,7);x.stroke();
   const a=[-.6,2.3,4.1][i];x.fillStyle=c;x.beginPath();x.arc(540+r*Math.cos(a),cy+r*Math.sin(a),[9,7,6][i],0,7);x.fill();});}
 else{x.save();x.translate(540,cy+40);x.rotate(-.24);x.lineWidth=3;x.strokeStyle=hexA(c,.32);x.beginPath();x.ellipse(0,0,440,118,0,Math.PI,2*Math.PI);x.stroke();x.restore();}
 x.drawImage(pl,540-ps/2,cy-ps/2,ps,ps);
 if(!orb){x.save();x.translate(540,cy+40);x.rotate(-.24);x.lineWidth=3.5;x.strokeStyle=hexA(c,.85);x.beginPath();x.ellipse(0,0,440,118,0,0,Math.PI);x.stroke();
  x.fillStyle='#fff';x.shadowColor=c;x.shadowBlur=24;x.beginPath();x.arc(440*Math.cos(.55),118*Math.sin(.55),11,0,7);x.fill();x.restore();}
 /* the Light, the world, the line */
 x.shadowColor=hexA(c,.7);x.shadowBlur=46;x.fillStyle='#fff';x.font=o.en?'600 150px Lora':'700 170px Amiri';x.fillText(name,540,1240);x.shadowBlur=0;
 /* the lines below follow the Light's name, so a deep letter (like ع) never touches them */
 const wy=1240+Math.max(60,x.measureText(name).actualBoundingBoxDescent||0)+58;
 if(bg){x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=18;}
 x.font='700 44px Almarai';x.fillStyle=c;x.fillText(world,540,wy);
 x.font=o.en?'500 50px Lora':'400 56px Amiri';x.fillStyle='rgba(255,255,255,.9)';const tl=wrap(x,tag,860).slice(0,2);tl.forEach((l,i)=>x.fillText(l,540,wy+88+i*76));
 /* the way to the site, above the story's reply bar */
 pill(x,540,wy+88+(tl.length-1)*76+100,T.cta,'800 38px Almarai','rgba(255,255,255,.3)','rgba(255,255,255,.1)','#fff');
 x.restore();}

/* the passport stamp: with the account's own session; if that fails, the passport page sends it later */
function stamp(){try{localStorage.setItem('yvShared',String(Date.now()));const s=JSON.parse(localStorage.getItem('sb-bhcvhdyutwanorlpesnu-auth-token')||'null');
 if(!s||!s.access_token||s.expires_at*1000<Date.now())return;
 fetch(SBU+'/rest/v1/rpc/passport_mark',{method:'POST',headers:{apikey:SBK,Authorization:'Bearer '+s.access_token,'Content-Type':'application/json'},body:'{"p_kind":"share"}'})
  .then(r=>{if(r.ok)localStorage.removeItem('yvShared');}).catch(()=>{});}catch(e){}}

const css=`.ysh{position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(3,6,20,.74);opacity:0;transition:opacity .22s;font-family:Almarai,sans-serif}
.ysh.on{opacity:1}.ysh *{box-sizing:border-box}
.ysh-p{position:relative;width:min(880px,100%);max-height:calc(100dvh - 40px);overflow:auto;display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:28px;align-items:center;padding:28px;border-radius:26px;color:#EAF4F6;
 background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.02)),#0B1430;border:1px solid rgba(150,235,240,.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 40px 90px -30px rgba(0,0,0,.8);transform:translateY(14px);transition:transform .26s}
.ysh.on .ysh-p{transform:none}
.ysh-cv{width:100%;aspect-ratio:9/16;border-radius:18px;box-shadow:0 24px 60px -24px rgba(0,0,0,.9),0 0 0 1px rgba(255,255,255,.08);display:block;background:#0A0B20}
.ysh h2{margin:0;font:700 30px/1.4 Amiri,serif;color:#fff}html[lang=en] .ysh h2{font-family:Lora,serif}
.ysh-s{margin:8px 0 0;color:rgba(234,244,246,.72);font-size:15px;line-height:1.8}
.ysh-l{display:block;margin:22px 0 10px;font-size:13px;font-weight:800;color:rgba(234,244,246,.6)}
.ysh-ch{display:flex;gap:8px;flex-wrap:wrap}
.ysh-ch button{height:42px;padding:0 16px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:rgba(234,244,246,.9);font:700 14px Almarai,sans-serif;cursor:pointer}
.ysh-ch button[aria-checked=true]{background:var(--c);border-color:transparent;color:#06222A}
.ysh-tg{display:flex;align-items:center;gap:12px;margin-top:18px;font-size:15px;font-weight:700;cursor:pointer;user-select:none}
.ysh-tg input{appearance:none;width:46px;height:28px;border-radius:999px;background:rgba(255,255,255,.16);position:relative;cursor:pointer;margin:0;transition:background .2s;flex:none}
.ysh-tg input:after{content:'';position:absolute;top:3px;inset-inline-start:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .2s}
.ysh-tg input:checked{background:var(--c)}.ysh-tg input:checked:after{transform:translateX(18px)}html[dir=rtl] .ysh-tg input:checked:after{transform:translateX(-18px)}
.ysh-b{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}
.ysh-b button{height:48px;padding:0 22px;border-radius:14px;font:800 15.5px Almarai,sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#fff}
.ysh-b .pr{color:#04343C;border-color:rgba(214,252,253,.7);background:linear-gradient(180deg,rgba(255,255,255,.5),rgba(255,255,255,.14) 45%,rgba(255,255,255,.06)),var(--c);box-shadow:inset 0 1px 0 rgba(255,255,255,.8),0 14px 34px -16px var(--c)}
.ysh-b button:disabled{opacity:.5;cursor:default}
.ysh-h{margin:16px 0 0;font-size:13px;line-height:1.8;color:rgba(234,244,246,.6)}
.ysh-x{position:absolute;top:14px;inset-inline-end:14px;width:38px;height:38px;border-radius:12px;border:0;background:rgba(255,255,255,.08);color:#fff;font-size:22px;line-height:1;cursor:pointer}
.ysh-t{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:210;background:#0B1430;border:1px solid rgba(150,235,240,.25);color:#fff;border-radius:14px;padding:12px 18px;font:700 14.5px Almarai,sans-serif}
@media (max-width:720px){.ysh{align-items:flex-end;padding:0}.ysh-p{grid-template-columns:1fr;gap:16px;border-radius:24px 24px 0 0;padding:22px 18px calc(20px + env(safe-area-inset-bottom));max-height:94dvh}
 .ysh-cv{width:auto;height:min(44dvh,420px);margin:0 auto}.ysh h2{font-size:25px}.ysh-l{margin-top:16px}.ysh-b button{flex:1;justify-content:center}}
@media (prefers-reduced-motion:reduce){.ysh,.ysh-p{transition:none}}`;

let box=null;
async function open(o){o=Object.assign({light:'O',name:'',en:document.documentElement.lang==='en'},o||{});if(!LC[o.light])return;
 const T=o.en?D.en:D.ar,canShare=!!(navigator.canShare&&navigator.share);
 if(!document.getElementById('ysh-css')){const s=document.createElement('style');s.id='ysh-css';s.textContent=css;document.head.appendChild(s);}
 const st={style:'sky',name:!!o.name},nm=String(o.name||'').trim().split(/\s+/)[0].slice(0,16);
 box=document.createElement('div');box.className='ysh';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',T.title);box.style.setProperty('--c',LC[o.light]);
 box.innerHTML=`<div class="ysh-p"><button class="ysh-x" type="button" aria-label="${T.close}">×</button>
  <canvas class="ysh-cv" width="${W}" height="${H}" aria-label="${T.title}"></canvas>
  <div><h2>${T.title}</h2><p class="ysh-s">${T.sub}</p>
   <span class="ysh-l">${T.style}</span><div class="ysh-ch" role="radiogroup" aria-label="${T.style}">${['sky','orbit'].map(k=>`<button type="button" role="radio" data-s="${k}" aria-checked="${k==='sky'}">${T.styles[k]}</button>`).join('')}</div>
   ${nm?`<label class="ysh-tg"><input type="checkbox" ${st.name?'checked':''}>${T.showName}</label>`:''}
   <div class="ysh-b">${canShare?`<button class="pr" type="button" data-a="share" disabled>${T.share}</button>`:''}<button type="button" class="${canShare?'':'pr'}" data-a="save" disabled>${T.save}</button></div>
   <p class="ysh-h">${T.hint}</p></div></div>`;
 document.body.appendChild(box);const back=document.activeElement;requestAnimationFrame(()=>box.classList.add('on'));
 const cv=box.querySelector('canvas'),bs=box.querySelectorAll('[data-a]'),me=box;let file=null,ver=0,occ=[];
 occasions().then(L=>{if(box!==me||!L.length)return;occ=L;const ch=me.querySelector('.ysh-ch');
  L.forEach(t=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked','false');b.dataset.s='occ:'+t.id;b.textContent=o.en?t.en:t.ar;ch.appendChild(b);});});
 async function redo(){const v=++ver;bs.forEach(b=>b.disabled=true);file=null;const t=occ.find(x=>'occ:'+x.id===st.style);
  try{await draw(cv,{light:o.light,en:o.en,style:t?'occ':st.style,occ:t,name:st.name?nm:''});}
  catch(e){if(v!==ver||!t)return;   /* the template did not load: drop it and go back to the sky */
   occ=occ.filter(x=>x!==t);const b=me.querySelector(`[data-s="occ:${t.id}"]`);if(b)b.remove();st.style='sky';me.querySelectorAll('[data-s]').forEach(x=>x.setAttribute('aria-checked',x.dataset.s==='sky'));return redo();}
  if(v!==ver)return;
  cv.toBlob(b=>{if(v!==ver||!b)return;file=new File([b],`youverse-light-${o.light}.jpg`,{type:'image/jpeg'});
   bs.forEach(x=>x.disabled=x.dataset.a==='share'&&!(navigator.canShare&&navigator.canShare({files:[file]})));},'image/jpeg',.92);}
 function close(){document.removeEventListener('keydown',key);box.classList.remove('on');const b=box;box=null;setTimeout(()=>b.remove(),240);if(back&&back.focus)back.focus();}
 function key(e){if(e.key==='Escape')close();}
 function toast(m){const t=document.createElement('div');t.className='ysh-t';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2400);}
 document.addEventListener('keydown',key);
 box.addEventListener('click',async e=>{if(e.target===box||e.target.closest('.ysh-x'))return close();
  const s=e.target.closest('[data-s]');if(s){st.style=s.dataset.s;box.querySelectorAll('[data-s]').forEach(b=>b.setAttribute('aria-checked',b===s));return redo();}
  const a=e.target.closest('[data-a]');if(!a||!file)return;
  if(a.dataset.a==='share'){try{await navigator.share({files:[file]});stamp();}catch(err){}return;}   /* the file is ready before the tap, so the share sheet opens at once */
  const u=URL.createObjectURL(file),l=document.createElement('a');l.href=u;l.download=file.name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);stamp();toast(T.saved);});
 const tg=box.querySelector('.ysh-tg input');if(tg)tg.onchange=()=>{st.name=tg.checked;redo();};
 redo();setTimeout(()=>{const b=box&&box.querySelector('.ysh-b .pr');if(b)b.focus();},60);}
window.YVShare={open,draw,W,H};
})();
