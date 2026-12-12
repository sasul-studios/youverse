/* «أهدِ ماستركلاس لمن تحب» (client, Dec 2026): the gift card, drawn in the browser (1080x1350, for WhatsApp and Instagram).
   Four occasions: عيد, تخرّج, نجاح, and a gift «لمن تحب». The same drawing is the preview on the gift page, the card the recipient
   opens, and the image the admin downloads. YVGift.draw(canvas,{occasion,to,from,message,title,finder,en}). */
(function(){
if(window.YVGift)return;
const W=1080,H=1350;
const OCC={
 eid:{c:'#F2C86B',bg:['#0A1230','#17255C','#0A1230'],ar:'عيدكم مبارك',en:'Eid Mubarak',nar:'عيد',nen:'Eid'},
 grad:{c:'#5CE1E6',bg:['#05202B','#0C3A48','#061B24'],ar:'مبروك التخرّج',en:'Happy Graduation',nar:'تخرّج',nen:'Graduation'},
 success:{c:'#F2C86B',bg:['#190E3A','#3C1B62','#160C33'],ar:'مبروك النجاح',en:'Congratulations!',nar:'نجاح',nen:'Success'},
 love:{c:'#F08BB4',bg:['#2A0E2E','#4C1B4B','#220C2C'],ar:'هدية لك',en:'A gift for you',nar:'لمن تحب',nen:'For someone you love'}};
const imgs={};const img=src=>imgs[src]||(imgs[src]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src;}));
let fontsP=null;
function fonts(){return fontsP||(fontsP=(async()=>{
 if(!document.querySelector('link[href*="family=Amiri"]')){const l=document.createElement('link');l.rel='stylesheet';
  l.href='https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Almarai:wght@400;700;800&family=Lora:wght@500;600;700&display=swap';
  await new Promise(r=>{l.onload=l.onerror=r;document.head.appendChild(l);setTimeout(r,3000);});}
 await Promise.all(['700 104px Amiri','400 50px Amiri','800 44px Almarai','700 36px Almarai','600 92px Lora','500 46px Lora'].map(f=>document.fonts.load(f,'هدية Gift').catch(()=>{})));})());}
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;};
function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath();}
function wrap(x,t,max,n){const w=t.split(/\s+/).filter(Boolean),L=[];let l='';for(const s of w){const c=l?l+' '+s:s;if(x.measureText(c).width>max&&l){L.push(l);l=s;}else l=c;}if(l)L.push(l);
 if(L.length>n){L.length=n;L[n-1]=L[n-1].replace(/\s*\S*$/,'')+'…';}return L;}
function star(x,cx,cy,r1,r2,p){x.beginPath();for(let i=0;i<p*2;i++){const r=i%2?r2:r1,a=-Math.PI/2+i*Math.PI/p;x.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a));}x.closePath();}
/* the four pictures, centred on (540,380) */
const ART={
 eid(x,c){const o=document.createElement('canvas');o.width=o.height=460;const y=o.getContext('2d');
  y.fillStyle=c;y.beginPath();y.arc(230,230,170,0,7);y.fill();y.globalCompositeOperation='destination-out';y.beginPath();y.arc(292,196,150,0,7);y.fill();
  x.save();x.shadowColor=hexA(c,.6);x.shadowBlur=60;x.drawImage(o,540-230-20,380-230);x.restore();
  x.fillStyle=c;star(x,640,300,34,14,5);x.fill();star(x,708,402,16,7,5);x.fill();
  /* two lanterns hanging from the top */
  [[330,120,150],[760,100,120]].forEach(([lx,ty,len])=>{x.strokeStyle=hexA(c,.7);x.lineWidth=2.5;x.beginPath();x.moveTo(lx,0);x.lineTo(lx,ty+len-40);x.stroke();
   const y0=ty+len-40;x.fillStyle=hexA(c,.9);x.beginPath();x.moveTo(lx-18,y0);x.lineTo(lx+18,y0);x.lineTo(lx+28,y0+20);x.lineTo(lx-28,y0+20);x.closePath();x.fill();
   x.fillStyle=hexA(c,.22);x.strokeStyle=c;x.lineWidth=3;rr(x,lx-26,y0+20,52,74,12);x.fill();x.stroke();
   x.fillStyle=hexA('#FFE3A0',.85);x.shadowColor='#FFD27A';x.shadowBlur=30;x.beginPath();x.ellipse(lx,y0+57,9,16,0,0,7);x.fill();x.shadowBlur=0;
   x.fillStyle=c;x.beginPath();x.moveTo(lx-28,y0+94);x.lineTo(lx+28,y0+94);x.lineTo(lx,y0+118);x.closePath();x.fill();});},
 grad(x,c){x.save();x.translate(540,370);x.shadowColor=hexA(c,.55);x.shadowBlur=50;
  x.fillStyle='rgba(255,255,255,.1)';x.strokeStyle='#fff';x.lineWidth=6;x.lineJoin='round';
  x.beginPath();x.moveTo(-120,20);x.lineTo(120,20);x.lineTo(104,104);x.quadraticCurveTo(0,140,-104,104);x.closePath();x.fill();x.stroke();   /* the cap */
  x.beginPath();x.moveTo(0,-90);x.lineTo(210,0);x.lineTo(0,90);x.lineTo(-210,0);x.closePath();x.fillStyle='#0E3E4C';x.fill();x.stroke();   /* the board */
  x.shadowBlur=0;x.strokeStyle='#F2C86B';x.lineWidth=5;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(140,10,168,40);x.lineTo(168,140);x.stroke();
  x.fillStyle='#F2C86B';x.beginPath();x.arc(0,0,10,0,7);x.fill();x.beginPath();x.moveTo(156,140);x.lineTo(180,140);x.lineTo(188,196);x.lineTo(148,196);x.closePath();x.fill();x.restore();},
 success(x,c){x.save();x.translate(540,380);for(let i=0;i<16;i++){x.rotate(Math.PI/8);const L=i%2?150:230;const g=x.createLinearGradient(0,0,L,0);g.addColorStop(0,hexA(c,.55));g.addColorStop(1,hexA(c,0));
   x.fillStyle=g;x.beginPath();x.moveTo(0,-9);x.lineTo(L,0);x.lineTo(0,9);x.closePath();x.fill();}
  x.shadowColor=hexA(c,.8);x.shadowBlur=60;const g=x.createLinearGradient(0,-120,0,120);g.addColorStop(0,'#FFE7A8');g.addColorStop(1,c);x.fillStyle=g;star(x,0,0,130,56,5);x.fill();
  x.shadowBlur=0;x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=3;star(x,0,0,130,56,5);x.stroke();x.restore();},
 love(x,c){x.save();x.translate(540,390);x.shadowColor=hexA(c,.55);x.shadowBlur=60;
  let g=x.createLinearGradient(0,-40,0,150);g.addColorStop(0,'#F7A9C9');g.addColorStop(1,'#C2507F');x.fillStyle=g;rr(x,-125,-20,250,170,18);x.fill();   /* the box */
  x.shadowBlur=0;g=x.createLinearGradient(0,-80,0,-20);g.addColorStop(0,'#FBC3DA');g.addColorStop(1,'#E27AA6');x.fillStyle=g;rr(x,-145,-78,290,62,16);x.fill();   /* the lid */
  x.fillStyle='#F2C86B';x.fillRect(-16,-78,32,228);
  x.strokeStyle='#F2C86B';x.lineWidth=16;x.lineCap='round';[[-1],[1]].forEach(([s])=>{x.beginPath();x.ellipse(s*52,-112,54,30,s*-.5,0,7);x.stroke();});
  x.fillStyle='#F2C86B';x.beginPath();x.arc(0,-96,20,0,7);x.fill();x.restore();}};
async function draw(cv,o){
 const k=OCC[o.occasion]?o.occasion:'love',O=OCC[k],c=O.c,x=cv.getContext('2d'),en=!!o.en;
 const logo=await img('img/logo-light.webp');await fonts();
 x.save();x.clearRect(0,0,W,H);x.direction=en?'ltr':'rtl';cv.dir=en?'ltr':'rtl';x.textAlign='center';x.textBaseline='middle';
 let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,O.bg[0]);g.addColorStop(.5,O.bg[1]);g.addColorStop(1,O.bg[2]);x.fillStyle=g;x.fillRect(0,0,W,H);
 g=x.createRadialGradient(540,380,30,540,380,560);g.addColorStop(0,hexA(c,.28));g.addColorStop(1,hexA(c,0));x.fillStyle=g;x.fillRect(0,0,W,H);
 const r=rng(k.length*977);for(let i=0;i<150;i++){const px=r()*W,py=r()*H,s=.6+r()*r()*2.6;x.globalAlpha=.25+r()*.6;
  if(k==='grad'&&i%3===0){x.save();x.translate(px,py);x.rotate(r()*3);x.fillStyle=['#5CE1E6','#F2C86B','#F08BB4'][(i>>1)%3];x.fillRect(-7,-3,14,6);x.restore();}
  else{x.fillStyle=i%9===0?c:'#fff';x.beginPath();x.arc(px,py,s,0,7);x.fill();}}
 x.globalAlpha=1;
 /* a thin frame */
 x.strokeStyle=hexA(c,.45);x.lineWidth=2;rr(x,36,36,W-72,H-72,30);x.stroke();
 ART[k](x,c);
 const lw=170,lh=lw*logo.height/logo.width;x.drawImage(logo,540-lw/2,70,lw,lh);
 /* the greeting, the names, the message */
 x.shadowColor=hexA(c,.6);x.shadowBlur=36;x.fillStyle='#fff';x.font=en?'600 92px Lora':'700 104px Amiri';x.fillText(en?O.en:O.ar,540,650);x.shadowBlur=0;
 let y=650+70;
 const to=String(o.to||'').trim(),from=String(o.from||'').trim(),msg=String(o.message||'').trim();
 if(to){x.font='800 44px Almarai';x.fillStyle=c;x.fillText((en?'To ':'إلى ')+to,540,y+22);y+=86;}
 if(msg){x.font=en?'500 44px Lora':'400 50px Amiri';x.fillStyle='rgba(255,255,255,.92)';const L=wrap(x,msg,840,3);L.forEach((l,i)=>x.fillText(l,540,y+20+i*70));y+=L.length*70+14;}
 if(from){x.font='700 36px Almarai';x.fillStyle='rgba(255,255,255,.72)';x.fillText((en?'From ':'من ')+from,540,y+20);}
 /* what the gift is */
 const py=1092,ph=176;x.fillStyle='rgba(255,255,255,.08)';rr(x,90,py,900,ph,28);x.fill();x.strokeStyle=hexA(c,.5);x.lineWidth=2;x.stroke();
 x.font='800 30px Almarai';x.fillStyle=c;x.fillText(en?'Your gift: a masterclass on Youverse':'هديتك: ماستركلاس على Youverse',540,py+44);
 x.font=en?'600 46px Lora':'700 50px Amiri';x.fillStyle='#fff';const t=wrap(x,String(o.title||(en?'A masterclass of your choice':'ماستركلاس من اختيارك')),800,1)[0];x.fillText(t,540,py+98);
 if(o.finder){x.font='700 28px Almarai';x.fillStyle='rgba(255,255,255,.68)';x.fillText((en?'with ':'مع ')+o.finder,540,py+146);}
 x.restore();}
window.YVGift={draw,OCC,W,H};
})();
