/* Shared header for the stand-alone pages (YouFinder space, YouMentor): same look as the platform header.
   Client, Dec 2026: one bar on every page - dark aqua glass like the buttons, with the light logo.
   Use: <div id="yv-shell" data-page="finder"></div> then load this script (after yv-icons.js). */
(function(){
const en=new URLSearchParams(location.search).get('lang')==='en';
const V3=/-v3\.html$/.test(location.pathname),X=V3?'-v3':'';
const APP='app'+X+'.html',TEST='test'+X+'.html',FINDER='finder'+X+'.html',MENTOR='mentor'+X+'.html',PARTNER='partner.html';
let light=null;try{light=localStorage.getItem('yvLight');}catch(e){}
let ses=null;try{ses=JSON.parse(localStorage.getItem('sb-bhcvhdyutwanorlpesnu-auth-token')||'null');}catch(e){}
const U=ses&&ses.user||null,UM=U&&U.user_metadata||{},first=U?String(UM.full_name||'').trim().split(/\s+/)[0]||'':'';
if(!/^[HFOSC]$/.test(light||''))light=/^[HFOSC]$/.test(UM.light||'')?UM.light:null;
const LN={ar:{H:'الأفق',F:'الصانع',O:'المدار',S:'الشرارة',C:'البوصلة'},en:{H:'Horizon',F:'Forge',O:'Orbit',S:'Spark',C:'Compass'}};
const box=document.getElementById('yv-shell');const page=box&&box.dataset.page||'';
const T=en?{home:'Home',finder:'YouFinder',partner:'YouPartner',mentor:'YouMentor',login:'Log in',test:'Take the test',your:'Your Light: ',lang:'عربي',menu:'Menu',help:'Help',helpL:'Help & contact'}
          :{home:'الرئيسية',finder:'عالم يو فايندر',partner:'عالم يو بارتنر',mentor:'عالم يو مينتور',login:'تسجيل الدخول',test:'ابدأ الاختبار',your:'ضوؤك: ',lang:'EN',menu:'القائمة',help:'المساعدة',helpL:'المساعدة والتواصل'};
const q=en?'?lang=en':'',h=en?'#en':'#home';
const I={home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',finder:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
 partner:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2.5 20a5.5 5.5 0 0 1 11 0M10.5 20a5.5 5.5 0 0 1 11 0"/>',
 mentor:'<path d="M4.5 5.5h15a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4.5 3.5v-3.5h-1a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z"/><path d="M8.5 10h7M8.5 13h4.5"/>',
 you:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'};
I.help='<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.7M12 17h.01"/>';
const svg=k=>'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+I[k]+'</svg>';
const HOME='home.html'+q;   /* the platform home */
const HELP='help.html'+q,onHelp=page==='help'?' class="on" aria-current="page"':'';   /* help & contact: an icon in the header, a full line in the phone menu */
const links=[['home',T.home,HOME],['finder',T.finder,FINDER+q],['partner',T.partner,PARTNER+q],['mentor',T.mentor,MENTOR+q],['you',en?'My Space':'مساحتي',APP+(en?'#you-en':'#you')]];
const nav=links.map(([k,t,u])=>'<a href="'+u+'"'+(k===page?' class="on" aria-current="page"':'')+'>'+svg(k)+'<span>'+t+'</span></a>').join('');
const other=location.pathname.split('/').pop()+(en?'':'?lang=en');
box.outerHTML=`<header class="ys" dir="${en?'ltr':'rtl'}"><div class="ys-row">
<a class="ys-logo" href="${HOME}" aria-label="Youverse"><img src="img/logo-light.webp" alt="Youverse" width="86" height="32"></a>
<nav class="ys-nav">${nav}</nav>
<div class="ys-acts"><a class="ys-help${page==='help'?' on':''}" href="${HELP}" title="${T.helpL}">${svg('help')}<span>${T.help}</span></a>${U?'':`<a class="ys-sec" href="${APP}#${en?'register-en':'register'}">${T.login}</a>`}<a class="ys-lang" href="${other}">${svg('globe')}<span>${T.lang}</span></a><a class="ys-test" href="${TEST+q}"${light?' hidden':''}>${T.test}</a><div class="ys-me"${U||light?'':' hidden'}></div>
<button class="ys-burger" type="button" aria-label="${T.menu}" aria-expanded="false"><i></i><i></i><i></i></button></div>
<div class="ys-drawer"><nav>${nav}<a href="${HELP}"${onHelp}>${svg('help')}<span>${T.helpL}</span></a></nav><a class="ys-sec ys-dl" href="${APP}#${en?'register-en':'register'}">${T.login}</a></div></div></header>`;
const css=`.ys{position:sticky;top:0;z-index:60;font-family:Almarai,sans-serif;   /* dark aqua glass: a bright top edge and a cyan rim; solid, so nothing behind it is blurred on every frame */
 background:linear-gradient(180deg,rgba(255,255,255,.11) 0%,rgba(255,255,255,.04) 48%,rgba(255,255,255,0) 52%,rgba(255,255,255,.03) 100%),linear-gradient(180deg,#0B2034,#071425);
 border-bottom:1px solid rgba(150,235,240,.24);box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 10px 30px -18px rgba(92,225,230,.35)}
.ys a{text-decoration:none}.ys-row{max-width:1240px;margin:0 auto;padding:10px 32px;display:flex;align-items:center;gap:26px;position:relative}
.ys-logo img{height:32px;display:block}.ys-nav{display:flex;align-items:center;gap:4px;flex:1}
.ys-nav a{display:flex;align-items:center;gap:7px;color:rgba(232,246,248,.82);font-size:14px;font-weight:700;padding:8px 12px;border-radius:10px;transition:background .15s,color .15s}
.ys-nav a:hover,.ys-nav a.on{color:#fff;background:rgba(255,255,255,.1);box-shadow:inset 0 1px 0 rgba(255,255,255,.14)}.ys-nav a.on svg{color:#5CE1E6}
.ys-acts{display:flex;align-items:center;gap:10px}.ys-help{display:flex;align-items:center;gap:6px;color:rgba(232,246,248,.82);font-weight:700;font-size:14px;padding:8px 10px;border-radius:10px;transition:background .15s,color .15s}.ys-help:hover,.ys-help.on{color:#fff;background:rgba(255,255,255,.1)}
@media (max-width:1180px){.ys-help span{display:none}.ys-row{gap:14px;padding:10px 20px}.ys-nav a{padding:8px 8px;gap:5px;white-space:nowrap}.ys-acts{gap:6px}.ys-sec{padding:8px 8px;white-space:nowrap}}
@media (max-width:1060px){.ys-nav a svg,.ys-lang svg{display:none}}.ys-sec{color:rgba(232,246,248,.9);font-weight:700;font-size:14px;padding:8px 12px;border-radius:10px;transition:background .15s,color .15s}.ys-sec:hover{color:#fff;background:rgba(255,255,255,.1)}
.ys-lang{display:flex;align-items:center;gap:6px;color:rgba(232,246,248,.82);font-weight:700;font-size:14px;padding:7px 10px;border-radius:10px;font-family:${en?'Almarai':'Lora'},serif}
.ys-test{--g:#5CE1E6;color:#04343C!important;font-weight:800;font-size:14px;padding:9px 18px;border-radius:12px;white-space:nowrap;transition:transform .2s,filter .2s;
 background:linear-gradient(180deg,rgba(255,255,255,.5),rgba(255,255,255,.14) 45%,rgba(255,255,255,.06)),linear-gradient(180deg,color-mix(in srgb,var(--g) 90%,transparent),color-mix(in srgb,var(--g) 74%,transparent));
 box-shadow:inset 0 0 0 1px rgba(214,252,253,.7),inset 0 1px 0 rgba(255,255,255,.8),0 8px 24px -12px rgba(92,225,230,.8)}
.ys-test:hover{transform:translateY(-1px);filter:brightness(1.06)}
.ys-burger{display:none;width:40px;height:38px;border-radius:12px;border:0;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18),inset 0 1px 0 rgba(255,255,255,.25);flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;padding:0}
.ys-burger i{display:block;width:17px;height:2px;border-radius:2px;background:#fff;transition:transform .25s,opacity .2s}
.ys.open .ys-burger i:nth-child(1){transform:translateY(6px) rotate(45deg)}.ys.open .ys-burger i:nth-child(2){opacity:0}.ys.open .ys-burger i:nth-child(3){transform:translateY(-6px) rotate(-45deg)}
.ys-drawer{display:none}
.ys-test[hidden],.ys-me[hidden]{display:none!important}
.ys-me{position:relative}   /* the student: their Light's planet and name; a small card opens under it (client, Dec 2026) */
.ys-chip{display:flex;align-items:center;gap:8px;height:34px;box-sizing:border-box;padding:0;padding-inline:5px 12px;border-radius:999px;border:1px solid color-mix(in srgb,var(--lc) 55%,transparent);background:rgba(255,255,255,.07);box-shadow:inset 0 1px 0 rgba(255,255,255,.12);color:#EAF6F8;font:700 14px Almarai,sans-serif;cursor:pointer;transition:background .15s}
.ys-chip:hover,.ys-me.open .ys-chip{background:rgba(255,255,255,.13)}
.ys-pl{width:26px;height:26px;flex:none;display:block;border-radius:50%}.ys-pl img{width:100%;height:100%;display:block}
.ys-av{display:flex;align-items:center;justify-content:center;background:rgba(92,225,230,.16);color:#8FEFF2}.ys-av svg{width:16px;height:16px}
.ys-nm{max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ys-nm.lc{color:var(--lc)}
.ys-chip>svg{width:14px;height:14px;color:rgba(232,246,248,.6);transition:transform .2s}.ys-me.open .ys-chip>svg{transform:rotate(180deg)}
.ys-card{position:absolute;top:calc(100% + 10px);inset-inline-end:0;width:290px;padding:8px;border-radius:18px;z-index:5;
 background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.02)),#09182E;border:1px solid rgba(150,235,240,.22);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 28px 60px -24px rgba(0,0,0,.7);
 opacity:0;transform:translateY(-8px);pointer-events:none;transition:opacity .2s,transform .2s}
.ys-me.open .ys-card{opacity:1;transform:none;pointer-events:auto}
.ys-ch{display:flex;align-items:center;gap:12px;padding:10px 10px 12px}.ys-ch .ys-pl{width:46px;height:46px}.ys-ch .ys-av svg{width:22px;height:22px}
.ys-ch b{display:block;color:var(--lc);font-size:16px}.ys-ch small{display:block;color:rgba(232,246,248,.62);font-size:13px;margin-top:4px;overflow-wrap:anywhere}
.ys-hr{display:block;height:1px;background:rgba(255,255,255,.09);margin:4px 8px}
.ys-mi{display:flex;align-items:center;gap:11px;padding:11px 12px;border-radius:12px;color:rgba(232,246,248,.9);font-size:14.5px;font-weight:700;line-height:1.5}
.ys-mi svg{width:18px;height:18px;flex:none;color:var(--lc)}a.ys-mi:hover{background:rgba(255,255,255,.08);color:#fff}
.ys-mi.off{color:rgba(232,246,248,.55);font-weight:400;font-size:13.5px}
button.ys-mi{width:100%;border:0;background:none;font-family:inherit;text-align:start;cursor:pointer}button.ys-mi:hover{background:rgba(255,255,255,.08);color:#fff}.ys-mi.off svg{color:rgba(232,246,248,.42)}
@media (max-width:899px){.ys-row{padding:10px 14px;gap:8px}.ys-nav,.ys-acts .ys-sec,.ys-acts .ys-help{display:none}.ys-acts{margin-inline-start:auto;gap:7px}.ys-burger{display:flex}
 .ys-lang{border:1px solid rgba(255,255,255,.2);height:38px;padding:0 11px;border-radius:12px;background:rgba(255,255,255,.07)}.ys-lang svg{display:none}
 .ys-test{font-size:13px;padding:0 13px;height:38px;display:flex;align-items:center;border-radius:12px}
 .ys-drawer{display:block;position:absolute;top:calc(100% + 8px);left:12px;right:12px;background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.02)),rgba(9,24,46,.97);border:1px solid rgba(150,235,240,.22);border-radius:22px;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 28px 60px -24px rgba(0,0,0,.7);padding:8px;opacity:0;transform:translateY(-8px);pointer-events:none;transition:opacity .22s,transform .22s}
 .ys.open .ys-drawer{opacity:1;transform:none;pointer-events:auto}.ys-drawer nav{display:flex;flex-direction:column;gap:2px}
 .ys-drawer nav a{display:flex;align-items:center;gap:10px;padding:14px 16px;border-radius:14px;font-size:17px;font-weight:700;color:rgba(232,246,248,.9)}.ys-drawer nav a svg{width:18px;height:18px;color:#5CE1E6}
 .ys-drawer nav a.on{background:rgba(92,225,230,.13);color:#fff}.ys-dl{display:block;text-align:center;margin-top:6px;border-top:1px solid rgba(255,255,255,.1);padding:14px!important}
 .ys-me{position:static}.ys-chip{height:38px;gap:6px;padding-inline:4px 10px}.ys-chip .ys-pl{width:30px;height:30px}.ys-nm{max-width:88px;font-size:13px}
 .ys-card{left:12px;right:12px;width:auto;top:calc(100% + 8px);border-radius:22px}.ys-mi{padding:14px;font-size:16px}.ys-mi.off{font-size:14.5px}
 .ys-me.nol .ys-nm,.ys-me.nol .ys-chip>svg{display:none}.ys-me.nol .ys-chip{padding:0 4px}}   /* no Light yet: the test button needs the room, so only the round picture */
@media (max-width:380px){.ys-chip>svg{display:none}.ys-nm{max-width:72px}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const hd=document.querySelector('header.ys');
const me=hd.querySelector('.ys-me');
hd.querySelector('.ys-burger').onclick=e=>{e.stopPropagation();me.classList.remove('open');const o=hd.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o);};
document.addEventListener('click',e=>{if(!e.target.closest('.ys-drawer'))hd.classList.remove('open');if(!e.target.closest('.ys-me'))me.classList.remove('open');});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){hd.classList.remove('open');me.classList.remove('open');}});
/* the student's chip (client, Dec 2026): their Light's planet and first name, instead of a second «مساحتي» and the "Your Light" button.
   It opens a small card: their Light and world, their world in YouFinder, their full result, when the test can be taken again,
   then My Space and log out (a visitor with a Light is asked to keep it in an account instead). */
const LC={H:'#7FB2FF',F:'#F2A93B',O:'#5CE1E6',S:'#F08BB4',C:'#A99BFF'};
const WN={ar:{H:'عالم المؤسسين',F:'عالم الصنّاع',O:'عالم التأثير',S:'عالم المبدعين',C:'عالم الاكتشاف'},en:{H:'The Founders World',F:'The Makers World',O:'The Influence World',S:'The Creators World',C:'The Discovery World'}};
const M=en?{your:'Your Light: ',world:'Your world: ',inF:'Your world in YouFinder',full:'Your full result',again:'Retake the test',wait:d=>'You can retake the test from '+d,space:'My Space',out:'Log out',keep:'Create an account to keep your Light',share:'Share your Light',pass:'Youverse passport',passL:l=>'My passport · level '+l,none:'You have not found your Light yet',take:'Find your Light',acct:'My account',hi:n=>'Hi, '+n,open:'Your account',fd:'YouFinder dashboard'}
          :{your:'ضوؤك: ',world:'عالمك: ',inF:'عالمك في يو فايندر',full:'نتيجتك كاملة',again:'أعد الاختبار',wait:d=>'إعادة الاختبار متاحة من '+d,space:'مساحتي',out:'تسجيل الخروج',keep:'أنشئ حساباً واحفظ ضوءك',share:'شارك ضوءك',pass:'جواز Youverse',passL:l=>'جوازي · المستوى '+l,none:'لم تكتشف ضوءك بعد',take:'اكتشف ضوءك',acct:'حسابي',hi:n=>'أهلاً، '+n,open:'حسابك',fd:'لوحة اليوفايندر'};
I.planet='<circle cx="12" cy="12" r="5"/><path d="M5.2 15.9C2.6 17.6 1.6 19.2 2.3 20c1.2 1.4 6.4-.6 11.6-4.4s8.8-8 7.9-9.6c-.5-.8-2.3-.6-4.7.4"/>';
I.doc='<path d="M7 3.5h7l4.5 4.5V20a.6.6 0 0 1-.6.6H7a.6.6 0 0 1-.6-.6V4.1a.6.6 0 0 1 .6-.6Z"/><path d="M14 3.5V8h4.5M9.5 12.5h5.5M9.5 16h5.5"/>';
I.again='<path d="M20 12a8 8 0 1 1-2.4-5.7L20 8.6"/><path d="M20 3.5v5.1h-5.1"/>';I.clock='<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>';
I.out='<path d="M14.5 4H18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3.5"/><path d="M9.5 8 5.5 12l4 4M5.5 12H15"/>';I.keep='<circle cx="10" cy="8" r="4"/><path d="M3 20a7 7 0 0 1 11.2-5.6M18 14v6M15 17h6"/>';
I.spark='<path d="M12 3.5 14 10l6.5 2-6.5 2-2 6.5-2-6.5-6.5-2L10 10z"/>';I.board='<rect x="3.5" y="3.5" width="7" height="8" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="5" rx="1.6"/><rect x="13.5" y="11.5" width="7" height="9" rx="1.6"/><rect x="3.5" y="14.5" width="7" height="6" rx="1.6"/>';I.down='<path d="m6 9.5 6 6 6-6"/>';I.pass='<rect x="5" y="3.5" width="14" height="17" rx="2"/><circle cx="12" cy="10.5" r="3.2"/><path d="M9 16.5h6"/>';I.share='<path d="M12 14.5V3.5M7.8 7.7 12 3.5l4.2 4.2"/><path d="M5.5 11.5v7a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-7"/>';
let lastAt=0;try{lastAt=+localStorage.getItem('yvTestAt')||0;}catch(e){}
/* is this account a YouFinder? '1', or '0|<when checked>' (checked again after a day), cached per account */
let fnd=null;try{fnd=U?localStorage.getItem('yvF:'+U.id):null;}catch(e){}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const amp=(u,k)=>u+(u.includes('?')?'&':'?')+k;
function drawMe(){
 hd.querySelector('.ys-test').hidden=!!light;me.hidden=!(U||light);if(me.hidden)return;
 const K=light,lc=K?LC[K]:'#5CE1E6',open=me.classList.contains('open'),LL=LN[en?'en':'ar'];
 const pic=()=>K?`<span class="ys-pl"><img src="img/worlds/${K}-96.webp" alt="" width="46" height="46"></span>`:`<span class="ys-pl ys-av">${svg('you')}</span>`;
 const name=first?esc(first):'',label=name||(K?LL[K]:M.acct);
 const mi=(k,t,u,c)=>u==='#share'?`<button class="ys-mi" type="button" role="menuitem" data-share>${svg(k)}<span>${t}</span></button>`:u?`<a class="ys-mi" role="menuitem" href="${u}">${svg(k)}<span>${t}</span></a>`:`<span class="ys-mi ${c||''}">${svg(k)}<span>${t}</span></span>`;
 let card='<div class="ys-ch">'+pic()+'<div>'+(K?`<b>${M.your+LL[K]}</b><small>${M.world+WN[en?'en':'ar'][K]}</small>`:`<b>${name?M.hi(name):M.open}</b><small>${M.none}</small>`)+'</div></div>';
 if(K){const wait=lastAt&&Date.now()-lastAt<30*864e5;
  card+=mi('planet',M.inF,amp(FINDER+q,'w='+K))+mi('share',M.share,'#share')+mi('doc',M.full,amp(TEST+q,'see=1'))
   +(wait?mi('clock',M.wait(new Date(lastAt+30*864e5).toLocaleDateString(en?'en-GB':'ar-u-nu-latn',{day:'numeric',month:'long',year:'numeric'})),'','off'):mi('again',M.again,amp(TEST+q,'again=1')));}
 else card+=mi('spark',M.take,TEST+q);
 let pv=null;try{pv=U?JSON.parse(localStorage.getItem('yvPass:'+U.id)||'null'):null;}catch(e){}   /* the level, as the passport page last showed it */
 card+='<i class="ys-hr"></i>'+(U?(fnd==='1'?mi('board',M.fd,'finder-me.html'+q):'')+mi('pass',pv&&pv.l?M.passL(pv.l):M.pass,'passport.html'+q)+mi('you',M.space,'space.html'+q)+mi('out',M.out,amp('account.html'+q,'mode=logout')):mi('keep',M.keep,'account.html'+q));
 me.innerHTML=`<button class="ys-chip" type="button" aria-haspopup="menu" aria-expanded="${open}"${U&&U.email?` title="${esc(U.email)}"`:''}>${pic()}<span class="ys-nm${name?'':' lc'}">${label}</span>${svg('down')}</button><div class="ys-card" role="menu">${card}</div>`;
 me.style.setProperty('--lc',lc);me.classList.toggle('nol',!K);
 const sh=me.querySelector('[data-share]');if(sh)sh.onclick=()=>{me.classList.remove('open');window.YVShareOpen({light:K,name:first,en});};
 me.querySelector('.ys-chip').onclick=e=>{e.stopPropagation();hd.classList.remove('open');const o=me.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o);if(o)sync();};}
/* the account knows best: its Light (on a new device) and its last test date, read once with the student's own session */
let synced=false;
function sync(){if(synced||!U||!ses.access_token)return;synced=true;
 const B='https://bhcvhdyutwanorlpesnu.supabase.co/rest/v1/',H={apikey:'sb_publishable_mKEqP1C7P-lnGcWQwaQM3w_cm1A1NXm',Authorization:'Bearer '+ses.access_token},id=encodeURIComponent(U.id);
 const get=u=>fetch(B+u,{headers:H}).then(r=>r.ok?r.json():[]).catch(()=>[]);
 const fresh=fnd==='1'||(fnd&&Date.now()-(+fnd.split('|')[1]||0)<864e5);
 Promise.all([light?[]:get('profiles?select=light&id=eq.'+id),get('test_results?select=created_at&user_id=eq.'+id+'&order=created_at.desc&limit=1'),
  fresh?null:fetch(B+'rpc/my_finder',{method:'POST',headers:Object.assign({'Content-Type':'application/json'},H),body:'{}'}).then(r=>r.ok?r.json():null).catch(()=>null)]).then(([p,r,f])=>{
  let ch=false;const l=p&&p[0]&&p[0].light;if(!light&&/^[HFOSC]$/.test(l||'')){light=l;window.YV_SHELL.light=l;try{localStorage.setItem('yvLight',l);}catch(e){}ch=true;}
  const t=r&&r[0]&&Date.parse(r[0].created_at);if(t&&t>lastAt){lastAt=t;ch=true;}
  if(Array.isArray(f)){const v=f.length?'1':'0|'+Date.now();if(v[0]!==String(fnd||'')[0])ch=true;fnd=v;try{localStorage.setItem('yvF:'+U.id,v);}catch(e){}}
  if(ch)drawMe();});}
/* «شارك ضوءك»: the card script loads only when someone opens it */
window.YVShareOpen=o=>{const go=()=>window.YVShare.open(o);if(window.YVShare)return go();const s=document.createElement('script');s.src='yv-share.js';s.onload=go;document.head.appendChild(s);};
window.YV_SHELL={en,APP,TEST,FINDER,MENTOR,light};
drawMe();if(U&&(!light||fnd===null))sync();
})();
