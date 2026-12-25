/* H2-C — ฉาก "ทุ่งนา + สวนผักหลังบ้านยาย" (G.SC.farm) · เวทีเดียว 2 มุมกล้อง (field · garden) · village ⇄ farm (ม่านทอ)
   โมเดล/จุดยึด/ตัวตั้งภาพพืช = scenes/farm_build.js (H2-3D · FARMB) · มินิเกม = scenes/farm_mg.js (G.FMG) · เซิร์ฟเวอร์ = acct/farm_api.js (G.farm/G.money) · หน้าจอ = ui/farm_ui.js (G.H2UI · H2-U)
   โหลด: ไฟล์นี้อยู่ใน index.html (เล็ก ไม่ใช้ THREE ตอนโหลด) · farm_build.js + farm_mg.js โหลดตอนเข้าฉากครั้งแรก (G.L.script — ไม่อยู่ในโหลดแรก)
   หลัก (CONTRACT §17.1): ภาพทุกอย่างมาจากสำเนาคำตอบเซิร์ฟเวอร์ (G.farm.S) + เวลาเซิร์ฟเวอร์ (G.farm.now) · ระดับภาพพืช = t0/r ของแปลง (เกณฑ์ 20/50/80%) · ไม่ใช้ Date.now() ตัดสิน
     ปุ่มส่งแค่เจตนา (แปลงไหน พืชอะไร ขายอะไรกี่หน่วย) · ตัวเลขที่ "คาดว่า" (ยอดขายโดยประมาณ) คิดจากตารางราคาของเซิร์ฟเวอร์ แสดงอย่างเดียว ผลจริง = got ในคำตอบ
   ผังแปลง: เซิร์ฟเวอร์ p0..p3 (นา) = FARMB.PLOTS[0..3] (r1..r4) · b0..b5 (ผัก) = FARMB.BEDS[0..5] (v1..v6) · แปลงที่ไม่อยู่ใน state.plots = ยังไม่ปลด
   การกระทำ: ปุ่มหน้า H2 (data-act ตามตารางหัว ui/farm_ui.js) ลงทะเบียนใน G.UIACT ที่นี่ · หมุดในฉากใช้ชื่อ f* (fplot fev fpick funlock fyai fstall fdeco fbarn) ผ่าน act() ของฉาก
   ข้อความ: ตาราง STR (คีย์ h2c.*) เติมเข้า G.STR.D เมื่อยังไม่มีคีย์ — ข้อเสนอย้ายเข้า ui/strings_h2.js อยู่ที่ h2/patches/h2c_strings_for_h2u.txt */
(function(){
'use strict';
const G=window.G=window.G||{};G.SC=G.SC||{};
const $=id=>document.getElementById(id);
/* ---------- ข้อความ (ไทย/อังกฤษ) ---------- */
const STR={};   /* ข้อความ h2c.* ย้ายไป ui/strings_h2.js แล้ว (ฝั่ง H2-U) */
function regStr(){const D=G.STR&&G.STR.D;if(!D)return false;for(const k in STR)if(!D[k])D[k]=STR[k];return true;}
let strOk=regStr();
const T=(k,p)=>{if(!strOk)strOk=regStr();if(G.T)return G.T(k,p);const d=STR[k];return d?d[0].replace(/\{(\w+)\}/g,(m,n)=>p&&p[n]!=null?p[n]:m):k;};
const rel2deg=a=>a*180/Math.PI;
const U=()=>G.H2UI,FA=()=>G.farm,FS=()=>G.farm.S;
const CICO={rice_kk6:'rice',rice_hom:'rice',kangkong:'leafy',onion:'onion',coriander:'leafy',yardlong:'bean',chili:'chili',tomato:'tomato',lemongrass:'grass',papaya:'papaya',grain:'rice',corn:'corn',peanut:'peanut',cassava:'cassava',sugarcane:'cane',durian:'durian',banana:'banana',mango:'mango',rubber_cup:'cup'};   /* F1: พืชไร่/สวน (ไอคอนลงทะเบียนใน ui/farm_ui.js) */
if(window.JOBIC)Object.assign(CICO,window.JOBIC);   /* C3: ไอคอนสินค้าอาชีพ (ui/icons.js) */
const EICO={water:'can',weed:'weed',bird:'bird'};
const TICO={compost:'sprout',basket:'barn',can2:'can',scare:'scare',sickle:'sickle',gate:'rain',tak:'tractor',pole:'pole',cart:'oxcart',bucket:'bucket'};
const QICO={farm:'rice',garden:'sprout',yai:'home',market:'stall',marble:'marble',village:'stamp',field:'corn',orchard:'papaya'};
const cname=c=>T('h2c.c.'+c);
const N=n=>U()?U().N(n):String(n);
const toast=(k,p,ms,icon)=>G.toast&&G.toast(T(k,p),ms||2400,icon||'check');
const errToast=e=>{if(!e)return;const c=e.net?'net':e.code;const k='h2c.e.'+c;const has=(G.STR&&G.STR.D&&G.STR.D[k])||STR[k];G.toast&&G.toast(T(has?k:'h2c.e.other'),3000,e.net?'rain':'lock');};
/* ---------- h2.v1 (UI เท่านั้น: seenTut · mgSeen · lastVisit — §17.2) · ยังไม่ลงทะเบียน = เก็บในหน่วยความจำ (ไม่เตือนคอนโซล) ---------- */
const MEM={};
const h2v=()=>{if(G.S&&G.S.KEYS&&G.S.KEYS['h2.v1']){const v=G.S.json('h2.v1');return v&&typeof v=='object'?v:{};}return MEM.v||{};};
const h2save=fn=>{const v=h2v();v.mgSeen=v.mgSeen||{};fn(v);if(G.S&&G.S.KEYS&&G.S.KEYS['h2.v1'])G.S.json('h2.v1',v);else MEM.v=v;return v;};
/* ---------- ผัง ---------- */
const slotOf=id=>({kind:id&&id[0]=='p'?'rice':id&&id[0]=='f'?'field':id&&id[0]=='o'?'orchard':'veg',i:+String(id).slice(1)});   /* B10-3D: f = ไร่ · o = สวน */
const PK={rice:'paddy',veg:'bed',field:'field',orchard:'orchard'};   /* ชนิดแปลง (ฝั่งไคลเอนต์) → crops[k].plot ของเซิร์ฟเวอร์ · F1: คัดเมล็ดตามชนิดแปลง */
const isExt=k=>k=='field'||k=='orchard';
const f2on=()=>!!(FS().farm&&FS().farm.f2===1&&FA().on());   /* F2: คุณภาพดี/ไร่/สวน เปิดเมื่อเซิร์ฟเวอร์ส่ง farm.f2 = 1 เท่านั้น */
const sid=(kind,i)=>(kind=='rice'?'p':kind=='field'?'f':kind=='orchard'?'o':'b')+i;
const defOf=id=>{const B=window.FARMB;if(!B)return null;const s=slotOf(id);if(s.kind=='field'||s.kind=='orchard')return (B.XPLOTS||[]).find(p=>p.id===id)||null;return (s.kind=='rice'?B.PLOTS:B.BEDS)[s.i]||null;};
const fid=id=>{const d=defOf(id);return d?d.id:null;};                     /* r1..r4 / v1..v6 ของ FARMB */
const crops=()=>(FS().farm&&FS().farm.crops)||{};
const uOf=c=>{const cr=crops()[c];return c&&c.indexOf('rice')==0||cr&&cr.kind=='grain'?'h2c.u.grain':cr&&cr.kind=='good'?'h2c.u.cup':cr&&cr.tree?'h2c.u.fruit':'h2c.u.veg';};
const spanT=m=>m>=1440&&m%1440===0?T('h2c.span.d',{n:m/1440}):T('h2c.span.h',{n:+(m/60).toFixed(1)});
const hasTool=k=>{const t=FS().farm&&FS().farm.tools;return !!(t&&t.find(x=>x.id==k&&x.has));};
const sk=()=>{const me=FS().me;return me&&me.sk?me.sk.lv:1;};
const now=()=>FA().now();
const evOf=(p,k)=>((p&&p.ev)||[]).find(e=>e.k==k);
const evOpen=(p,k,t)=>{const e=evOf(p,k);t=t==null?now():t;return !!(e&&!e.s&&!e.au&&t!=null&&t>=e.a&&t<e.b);};
const evDone=(p,k)=>{const e=evOf(p,k);return !!(e&&(e.s||e.au));};
const fmtH=sec=>U()?U().fmtDur(sec):Math.ceil(sec/60)+'m';
/* ---------- view-model (ตัวเลขทุกตัวจากเซิร์ฟเวอร์) ---------- */
const UI={slot:null,sel:null,waterAll:true,qty:{},deco:null};
function plotVM(id){const p=FA().plot(id),s=slotOf(id),c=p&&p.c,cr=c&&crops()[c],stg=FA().stage(p),f=FA().frac(p),ext=isExt(s.kind);
 const g=FS().farm&&FS().farm.grain,regrow=!!(p&&p.tree&&p.h>0),grain=s.kind=='rice'||(cr&&cr.kind=='grain'&&ext);
 const vm={id,name:T('h2c.plotName.'+s.kind,{n:s.i+1}),cropName:c?cname(c):'',cropIco:CICO[c]||(s.kind=='rice'?'rice':'sprout'),
  st:!c?'empty':stg>=5?'ripe':regrow?'grow':stg<=1?'young':'grow',pct:Math.round(f*100),cycleH:cr?+(((regrow&&cr.re?cr.re:cr.min))/60).toFixed(1):'',readyAt:c?p.r:null,
  care:((p&&p.ev)||[]).map(e=>({k:e.k,done:!!(e.s||e.au)})),est:p?p.est:0,
  barn:grain&&g?{n:g.n,max:g.cap}:{n:c&&FS().me&&FS().me.inv&&FS().me.inv[c]?FS().me.inv[c].n:0,max:null},
  plantAll:ext?null:{lock:!hasTool(s.kind=='rice'?'tak':'can2'),lv:s.kind=='rice'?15:4}};
 if(ext)Object.assign(vm,{ext:1,regrow,tree:!!(p&&p.tree),tx:{est:T(uOf(c)),plant:T('h2c.plot.plantF'),hint:T('h2c.plot.emptyHintF'),harvest:T(cr&&cr.mg=='latex'?'h2c.plot.latex':cr&&cr.mg=='pick'?'h2c.plot.pick':'h2c.plot.harvestF')}});
 return vm;}
function wants(c){const y=FS().yai;if(!y||!y.q)return false;return y.q.some(q=>!q.c&&!q.done&&q.need&&((q.need.k=='give'&&q.need.c==c)||(q.need.k=='give_set'&&q.need.set&&q.need.set[c])||(q.need.k=='plant_paddy'&&/^rice/.test(c))));}
function plantVM(id){const s=slotOf(id),cs=crops(),pr=FS().prices,hot=(pr&&pr.hot)||[],ext=isExt(s.kind);
 const seeds=Object.keys(cs).filter(k=>cs[k].plot==PK[s.kind]).map(k=>{const c=cs[k],evn=(c.ev||[]).length,a=c.n,b=c.n+evn*(c.cb!=null?c.cb:1),u=T(uOf(k));
  const durT=ext?(c.rot==-1?T('h2c.seed.first',{t:spanT(c.min)}):spanT(c.min))+(c.re&&c.rot!=1?' · '+T('h2c.seed.again',{t:spanT(c.re)}):''):null;   /* F1: ไม้ยืนต้น "ครั้งแรก 7 วัน" แล้วเก็บซ้ำตามรอบ re */
  return {k,name:cname(k),ico:CICO[k]||'sprout',hours:+(c.min/60).toFixed(1),durT,cost:c.seed,yield:a==b?T('h2c.yield1',{a,u}):T('h2c.yield',{a,b,u}),
   ask:wants(k),hot:hot.indexOf(k)>=0,lock:c.lv>sk()?{lv:c.lv}:null,sel:UI.sel==k};});
 return {slot:s.i+1,backAt:null,seeds,waterAll:ext?null:s.kind=='veg'&&hasTool('can2')&&UI.waterAll,title:ext?T('h2c.plantTitle.'+s.kind,{n:s.i+1}):null};}
function yaiVM(){const y=FS().yai||{q:[]},t=now();
 return {leftSec:y.resetAt&&t!=null?Math.max(0,(y.resetAt-t)/1000):null,bonus:y.allReward,stamps:{n:(y.stamp||0)%7,max:7},swapLeft:Math.max(0,(y.swMax||0)-(y.sw||0)),kid:!!(G.acct&&G.acct.isChild&&G.acct.isChild()),
  quests:(y.q||[]).map(q=>({k:q.i,lvl:q.t,ico:QICO[q.cat]||'slate',title:T('h2c.q.'+q.id),sub:N(Math.min(q.prog,q.of))+'/'+N(q.of),pct:q.of?Math.min(100,q.prog/q.of*100):0,reward:q.reward,done:!!q.done&&!q.c,got:!!q.c,
   go:{ico:QICO[q.cat]||'map',t:T('h2c.go.'+q.cat)}}))};}
/* ตลาด: ยอด "คาดว่าได้" = ตารางราคา/ขั้น/ความสดของเซิร์ฟเวอร์ (market prices) — แสดงผลอย่างเดียว ผลจริง = got */
function estRaw(pr,c,q,inv){const px=pr.px[c];if(!px||q<=0)return 0;const sold=(pr.soldToday&&pr.soldToday[c])||0,old=(inv&&inv.old)||0;
 const gd=pr.goods&&pr.goods[c],tiers=(gd&&gd.tiers)||pr.tiers,om=gd&&gd.oldMul!=null?gd.oldMul:pr.fresh.oldMul,qm=gd&&gd.qm>1?gd.qm:1,q1=(inv&&inv.q1)||0,n=(inv&&inv.n)||q;   /* C3: สินค้าอาชีพมีขั้นราคา/ความสด/คุณภาพของตัวเอง (pr.goods) · ล็อตเก่าสุดขายก่อน → ชิ้นคุณภาพดีสมมุติว่าอยู่ท้าย */
 let s=0;for(let k=0;k<q;k++){const u=sold+k+1,tier=(tiers.find(t=>u<=t[0])||[0,tiers[tiers.length-1][1]])[1],fr=k<old?om:1;s+=px.p*tier*fr*(qm>1&&k>=n-q1?qm:1);}return s;}
function holdOf(c){const y=FS().yai;if(!y||!y.q)return 0;let h=0;y.q.forEach(q=>{if(q.c)return;const n=q.need||{};if(n.k=='give'&&n.c==c)h+=n.n;if(n.k=='give_set'&&n.set&&n.set[c])h+=n.set[c];});return h;}
function marketVM(){const pr=FS().prices,me=FS().me||{},inv=me.inv||{};if(!pr)return null;
 const rows=Object.keys(inv).filter(c=>inv[c]&&inv[c].n>0&&pr.px[c]).map(c=>{const I=inv[c],px=pr.px[c],hold=Math.min(I.n,holdOf(c)),gd=pr.goods&&pr.goods[c];
  if(UI.qty[c]==null)UI.qty[c]=Math.max(0,I.n-hold);UI.qty[c]=Math.max(0,Math.min(I.n,UI.qty[c]));const raw=estRaw(pr,c,UI.qty[c],I);
  return {k:c,ico:CICO[c]||'sprout',name:cname(c),have:I.n,price:+px.p.toFixed(2),pct:Math.round((px.p/px.base-1)*100),fresh:I.old>0?(I.full>0?'text':'old'):'fresh',freshTxt:T(gd?'job.mixed':'h2c.mk.mixed',{f:I.full,o:I.old}),q1:I.q1||0,qm:gd&&gd.qm>1?gd.qm:null,gd:gd&&gd.fullH?{h:gd.fullH,o:gd.oldH,m:gd.oldMul}:null,hold,qty:UI.qty[c],sum:Math.floor(raw),hot:!!px.hot,_raw:raw};});
 const left=pr.cap?pr.cap.left:0,tot=Math.min(left,Math.floor(rows.reduce((a,r)=>a+r._raw,0)+(pr.fr||0)));
 return {capLeft:left,capMax:pr.cap?pr.cap.sell.max:0,hot:(pr.hot||[]).map(c=>({ico:CICO[c]||'sprout',name:cname(c)})),rows,total:tot,capFull:left<=0};}
/* สมุดของฝากยาย (F4): หน้า/ของที่ต้องส่ง/ที่ส่งแล้ว มาจาก market shop.book ของเซิร์ฟเวอร์ · ของในมือ = me.inv */
const haveOf=k=>{const inv=(FS().me&&FS().me.inv)||{};return k=='grain'?Object.keys(inv).filter(c=>c.indexOf('rice')==0).reduce((a,c)=>a+(inv[c].n||0),0):(inv[k]&&inv[k].n)||0;};
function bookVM(){const b=FS().shop&&FS().shop.book;if(!b)return null;
 return {pages:Object.keys(b).map(id=>{const P=b[id],need=Object.keys(P.need).map(k=>({k,name:cname(k),n:P.need[k],have:P.done?P.need[k]:Math.min(P.need[k],(P.have&&P.have[k])||0)}));
  return {id,name:T('h2c.book.'+id),done:!!P.done,need,can:!P.done&&need.some(q=>q.have<q.n&&haveOf(q.k)>0)};})};}
function jobVM(){const me=FS().me||{},s=me.sk||{lv:1,xp:0,need:60},st=FS().farm||{},cs=st.crops||{},tl=st.tools||[];
 const ms=[];Object.keys(cs).forEach(k=>ms.push({lv:cs[k].lv,ico:CICO[k]||'sprout',txt:T('h2c.job.crop',{c:cname(k)})}));tl.forEach(t=>ms.push({lv:t.lv,ico:TICO[t.id]||'sparkle',txt:T('h2c.t.'+t.id)}));
 if(st.next&&st.next.bed)ms.push({lv:st.next.bed.lv,ico:'sprout',txt:T('h2c.job.bed')});if(st.next&&st.next.paddy)ms.push({lv:st.next.paddy.lv,ico:'rice',txt:T('h2c.job.paddy')});
 ms.sort((a,b)=>a.lv-b.lv);const i0=Math.max(0,ms.findIndex(m=>m.lv>=s.lv)-1),path=ms.slice(i0,i0+5).map(m=>Object.assign(m,{st:m.lv<s.lv?'done':m.lv==s.lv?'cur':'next'}));
 const tools=tl.map(t=>({id:t.id,ico:TICO[t.id]||'sparkle',name:T('h2c.t.'+t.id),st:t.has?'own':t.lv<=s.lv?'buy':'lock',price:t.cost,lv:t.lv}));
 const b=tools.find(t=>t.st=='buy');
 const g=st.grain;return {lv:s.lv,title:T('h2c.job.title',{n:s.lv}),xp:s.xp,need:s.need,toNext:Math.max(0,s.need-s.xp),pct:s.need?s.xp/s.need*100:0,path,tools,barn:g&&f2on()?{n:g.n,max:g.cap}:null,buy:b?{id:b.id,name:b.name,price:b.price,benefit:T('h2c.tb.'+b.id)}:null};}
function decoVM(){const sh=FS().shop,me=FS().me||{};if(!sh||!sh.deco)return null;const D=sh.deco,ids=Object.keys(D);
 const items=ids.map(id=>{const d=D[id],st=d.own?'own':d.src?'play':(d.lv&&d.lv>(me.lv||1))?'lock':'buy';return {id,ico:d.k=='u'?'sparkle':d.k=='r'?'basket':'home',name:T('h2c.d.'+id),tier:d.k,price:d.p,st,lv:d.lv,tag:d.src?T('h2c.d.src'):'',sel:UI.deco==id};});
 const sel=items.find(x=>x.id==UI.deco&&x.st=='buy');
 return {cols:[{id:'d1',name:T('h2c.col.d1'),sel:true},{id:'d2',name:T('h2c.col.d2'),soon:true}],own:items.filter(x=>x.st=='own').length,total:items.length,items,buy:sel?{id:sel.id,name:sel.name,price:sel.price}:null};}
/* ---------- แผ่น (ใช้ได้ทุกฉาก: หมู่บ้าน/ทุ่ง) ---------- */
const open=(n,vm,o)=>{if(!U()||!vm)return null;return U().open(n,vm,o);};
const isOpen=n=>U()&&U().sheet.isOpen('h2-'+n);
function rerender(){if(!U())return;if(isOpen('yai'))U().set('yai',yaiVM());if(isOpen('market')){const v=marketVM();if(v)U().set('market',v);}if(isOpen('joblv'))U().set('joblv',jobVM());
 if(isOpen('plant')&&UI.slot){const s=slotOf(UI.slot),vm=plantVM(UI.slot);U().sheet.set('h2-plant',U().html('plant',vm),s.kind=='rice'?T('h2c.riceTitle',{n:s.i+1}):vm.title);}
 if(isOpen('book'))U().set('book',bookVM());
 if(isOpen('plot')&&UI.plot){const v=U().V.plot(plotVM(UI.plot));U().sheet.set('h2-plot',v.html,v.title);}if(isOpen('deco')){const v=decoVM();if(v)U().set('deco',v);}}
async function ensure(){await FA().init();if(!FA().on()){toast('h2c.off',null,2400,'lock');return false;}return true;}
const CTRL={
 async openQuests(){if(!await ensure())return;try{await FA().yai();}catch(e){errToast(e);if(!FS().yai)return;}open('yai',yaiVM());},
 async openMarket(){if(!await ensure())return;UI.qty={};try{await Promise.all([FA().prices(),FS().yai?null:FA().yai().catch(()=>null)]);}catch(e){errToast(e);if(!FS().prices)return;}open('market',marketVM());},
 async openJob(){if(!await ensure())return;if(!FS().farm)try{await FA().state();}catch(e){errToast(e);return;}open('joblv',jobVM());},
 async openBook(){if(!await ensure())return;try{await FA().shop();}catch(e){errToast(e);if(!FS().shop)return;}const v=bookVM();if(v)open('book',v);},
 async openDeco(){if(!await ensure())return;try{await FA().shop();}catch(e){errToast(e);if(!FS().shop)return;}open('deco',decoVM());},
 openPlot(id){if(!FS().farm)return;UI.plot=id;const p=FA().plot(id);if(!p)return;if(!p.c)return CTRL.openPlant(id);open('plot',plotVM(id),{onClose(){UI.plot=null;if(FC.focusId===id)FC.unfocus();}});if(G.app&&G.app.state=='farm')FC.focusSoon(id);},
 openPlant(id){UI.slot=id;const s=slotOf(id),cs=crops();const ok=k=>cs[k].plot==PK[s.kind],first=Object.keys(cs).find(k=>ok(k)&&cs[k].lv<=sk());if(!Object.keys(cs).some(ok))return;UI.sel=UI.sel&&cs[UI.sel]&&ok(UI.sel)&&cs[UI.sel].lv<=sk()?UI.sel:(first||null);
  if(G.app&&G.app.state=='farm')setTimeout(()=>FC.focusSoon(id),0);
  const vm=plantVM(id);open('plant',vm,Object.assign({onClose(){UI.slot=null;if(FC.focusId===id)FC.unfocus();}},s.kind=='rice'?{title:T('h2c.riceTitle',{n:s.i+1}),icon:'rice'}:{}));}};
/* ---------- การกระทำ (ตารางหัว ui/farm_ui.js) ---------- */
const A=G.UIACT=G.UIACT||{};
let busy=false;
const guard=fn=>async(...a)=>{if(busy)return;busy=true;try{await fn(...a);}catch(e){errToast(e);}finally{busy=false;FC.refreshVis();rerender();}};
A['plot-harvest']=id=>{closeH2();FC.harvestFlow(id);};
A['plot-plant']=id=>{if(U())U().sheet.close('h2-plot');CTRL.openPlant(id);};
A['plot-all']=()=>{const s=slotOf(UI.plot||'p0');if(!hasTool(s.kind=='rice'?'tak':'can2')){G.toast&&G.toast(T('h2.skillShort',{n:s.kind=='rice'?15:4}),2200,'lock');return;}UI.all=s.kind;if(U())U().sheet.close('h2-plot');CTRL.openPlant(sid(s.kind,FC.firstEmpty(s.kind)));};
A.seed=c=>{UI.sel=c;rerender();};
A['plant-water']=()=>{if(!hasTool('can2')){G.toast&&G.toast(T('h2.skillShort',{n:4}),2200,'lock');return;}UI.waterAll=!UI.waterAll;rerender();};
A['plant-go']=()=>{const id=UI.slot,c=UI.sel,all=UI.all;UI.all=null;if(!id||!c)return;closeH2();FC.plantFlow(id,c,all);};
A['quest-claim']=guard(async k=>{const r=await FA().claim(+k);const got=r.got||0,q=(FS().yai&&FS().yai.q||[]).find(x=>x.i==+k);
 if(q&&got<q.reward)toast('h2c.claimCut',{n:got},2600,'coin');else toast('h2c.claimed',{n:got},2400,'coin');if(r.all&&r.all.got)toast('h2c.claimed',{n:r.all.got},2400,'gift');await FA().yai().catch(()=>null);});
A['quest-go']=k=>{const q=(FS().yai&&FS().yai.q||[]).find(x=>x.i==+k);if(!q)return;closeAll();const cat=q.cat,st=G.app&&G.app.state;
 if(cat=='market')return CTRL.openMarket();if(cat=='marble')return G.act('play-marble');
 if(cat=='village'){if(st=='farm')G.go('village',{label:[T('h2c.back'),'home','']});return;}
 const view=cat=='farm'?'field':'garden';if(st=='farm')FC.view(view);else FC.go(view);};
A['quest-swap']=guard(async()=>{const y=FS().yai;if(!y)return;const c=y.q.filter(q=>!q.c&&!q.done).sort((a,b)=>a.prog/a.of-b.prog/b.of)[0];if(!c){toast('h2c.e.swap-used',null,2000,'lock');return;}await FA().swap(c.i);await FA().yai().catch(()=>null);toast('h2c.swapped',null,2000,'swap');});
A['quest-close']=()=>{if(U())U().sheet.close('h2-yai');};
A['mk-qty']=a=>{const i=a.lastIndexOf(':'),c=a.slice(0,i),d=+a.slice(i+1);UI.qty[c]=(UI.qty[c]||0)+d;rerender();};
A['mk-sell']=guard(async()=>{const vm=marketVM();if(!vm)return;const items={};vm.rows.forEach(r=>{if(r.qty>0)items[r.k]=r.qty;});if(!Object.keys(items).length)return;
 const r=await FA().sell(items);if(K.MV&&K.MV.on)K.MV.trade();toast('h2c.sold',{n:N(r.got||0)},2600,'coin');if(r.rest&&Object.keys(r.rest).length)toast('h2c.rest',null,3000,'basket');UI.qty={};await FA().prices().catch(()=>null);FC.chips();});
A['mk-book']=()=>{if(f2on())CTRL.openBook();else toast('h2c.mk.book',null,2400,'book');};
A['book-give']=guard(async id=>{const P=FS().shop&&FS().shop.book&&FS().shop.book[id];if(!P)return;const items={},inv=(FS().me&&FS().me.inv)||{};
 Object.keys(P.need).forEach(k=>{let left=P.need[k]-((P.have&&P.have[k])||0);if(left<=0)return;
  (k=='grain'?Object.keys(inv).filter(c=>c.indexOf('rice')==0):[k]).forEach(c=>{const n=Math.min(left,(inv[c]&&inv[c].n)||0);if(n>0){items[c]=n;left-=n;}});});
 if(!Object.keys(items).length){toast('h2c.book.none',null,2000,'lock');return;}
 const r=await FA().donate(items,id);toast(r.done?'h2c.book.full':'h2c.book.sent',{p:T('h2c.book.'+id)},2800,'book');if(r.done&&r.deco)toast('h2c.book.deco',null,2600,'gift');
 FC.afterXp(r);await Promise.all([FA().shop().catch(()=>null),FA().prices().catch(()=>null)]);});
A['mk-seed']=()=>{G.sheet&&G.sheet.closeAll&&G.sheet.closeAll();CTRL.openMarket();};
A['mk-open']=()=>CTRL.openMarket();
A['h2-joblv']=()=>CTRL.openJob();
A['tool-buy']=id=>{const t=(FS().farm&&FS().farm.tools||[]).find(x=>x.id==id);if(!t||!U())return;
 U().confirm({title:T('h2c.cfTool'),icon:TICO[id]||'sparkle',rows:[[T('h2c.cfWhat'),U().E(T('h2c.t.'+id))],[T('h2c.cfPrice'),U().coin(t.cost)]],note:T('h2c.tb.'+id),
  onOk:async ctrl=>{try{await FA().unlock('tool:'+id);ctrl.close();toast('h2c.unlocked',null,2200,TICO[id]);await FA().state().catch(()=>null);}catch(e){ctrl.close();errToast(e);}FC.refreshVis();rerender();}});};
A['deco-sel']=id=>{UI.deco=id;rerender();};A['deco-col']=()=>{};
/* ช่องวางของแต่งบ้าน = ชื่อของเซิร์ฟเวอร์ (u1–u4 y1–y3 v1 v2 g1 g2 w1 w2 · API_LOCK "decor slots") — ฉาก 3D ใช้ชื่อเดียวกันแล้ว
   ช่องที่วางได้มาจาก `market shop` deco[id].fit ของเซิร์ฟเวอร์เท่านั้น (ไม่มีตารางในไคลเอนต์) · เลือก: ช่องเริ่มต้นของฉาก (ถ้าอยู่ใน fit และว่าง) → ช่องว่างแรกใน fit → ช่องแรกใน fit (วางทับ) */
const home3d=h=>Object.assign({},h||{});
const fitOf=id=>{const d=FS().shop&&FS().shop.deco&&FS().shop.deco[id];return d&&Array.isArray(d.fit)?d.fit:null;};
const slotFor=id=>{const fit=fitOf(id),used=FS().home||{},F=FC.F,def=F&&F.deco?F.deco.def(id):null;if(!fit||!fit.length)return null;
 const free=s=>!used[s]||used[s]===id;if(def&&fit.indexOf(def)>=0&&free(def))return def;return fit.find(free)||fit[0];};
A['deco-buy']=id=>{const d=FS().shop&&FS().shop.deco&&FS().shop.deco[id];if(!d||!U())return;
 U().confirm({title:T('h2c.cfDeco'),icon:'home',rows:[[T('h2c.cfWhat'),U().E(T('h2c.d.'+id))],[T('h2c.cfPrice'),U().coin(d.p)]],note:T('h2c.cfNote'),
  onOk:async ctrl=>{try{await FA().buy(id);const sl=slotFor(id);if(sl){const r=await FA().place(sl,id).catch(()=>null);if(r&&r.home){FS().home=r.home;if(FC.F)FC.F.deco.set(home3d(r.home));}}ctrl.close();toast('h2c.bought',null,2400,'home');await FA().shop().catch(()=>null);}catch(e){ctrl.close();errToast(e);}rerender();}});};
A['deco-try']=id=>{if(!id)return;FC.tryDeco(id);};
A['farm-back']=()=>G.go('village',{label:[T('h2c.back'),'home','']});
A['farm-view']=v=>{if(G.app&&G.app.state=='farm')FC.view(v);else FC.go(v);};
function closeH2(){if(!U())return;['plot','plant'].forEach(n=>U().sheet.close('h2-'+n));}
function closeAll(){if(G.sheet&&G.sheet.closeAll)G.sheet.closeAll();}
Object.assign(G.farm=G.farm||{},CTRL);
G.farm.vm={plot:plotVM,plant:plantVM,yai:yaiVM,market:marketVM,job:jobVM,deco:decoVM};   /* ทดสอบ/ตรวจ: view-model ปัจจุบัน */

/* ================= ฉาก ================= */
/* MAP3: พิกัดเขียนเป็นผังเดิม + เลื่อนตามกลุ่ม (FARMB.M3.DF ทุ่ง · GD สวน) ตอนใช้ — FARMB โหลดทีหลังไฟล์นี้ */
const VIEWS={field:{spawn:[6.4,-7.4,Math.PI],kind:'rice',k:'DF'},garden:{spawn:[.3,9.25,Math.PI*.9],kind:'veg',k:'GD'}},m3d=k=>(window.FARMB&&FARMB.M3&&FARMB.M3[k])||[0,0],spw=v=>{const s=VIEWS[v].spawn,d=m3d(VIEWS[v].k);return [s[0]+d[0],s[1]+d[1],s[2]];},g3=p=>{const d=m3d('GD');return [p[0]+d[0],p[1],p[2]+d[1]];};   /* COLL: จุดเกิดสวนเดิม (-.1,10.3) อยู่ในบ่อปุ๋ย → ขยับมาทางว่างข้างแปลง v4 */
const FC=G.SC.farm={spawnOf:v=>spw(v),st:null,F:null,A:{},vw:'field',cam:null,camT:null,pan:0,walk:null,acc:0,sig:'',vis:{},
 async enter(p){p=p||{};FC._gh=0;FC.vw=p.view=='garden'?'garden':'field';FC.A={};FC.walk=null;FC.vis={};FC.sig='';FC.pan=0;FC.pz=0;FC.va=0;FC.tq=0;FC.acc=0;
  await Promise.all([G.L.script('scenes/farm_build.js'),G.L.script('scenes/farm_mg.js'),G.L.script('scenes/farm_qmg.js').catch(e=>console.warn('fq3',e)),G.L.script('engine/collide.js').catch(e=>console.warn('coll',e)),G.L.script('engine/cam3.js').catch(e=>console.warn('cam3',e))]);   /* COLL: collide.js ต้องมาก่อน FARMB.build (ห่อ P3.put/inst) */
  const ready=FA().init().then(()=>FA().on()?FA().refresh():null).catch(()=>null);
  const st=await FARMB.build(p.t?{t:p.t}:undefined);FC.st=st;FC.F=st.farm;if(G.deco)G.deco.attach(()=>FC.F);await ready;if(G.deco)G.deco.sync();
  const g_=FC.vw=='garden',sp=K.W/K.H<.54?[m3d(g_?'GD':'DF')[0]+(g_?.55:7),m3d(g_?'GD':'DF')[1]+(g_?8.49:-7.4),spw(FC.vw)[2]]:spw(FC.vw),prev=K.st;K.st=st;
  const A=FC.A,pm=K.char(G.player||'kla',{x:sp[0],z:sp[1],ry:sp[2],h:1.85,wear:1}).then(c=>{A.player=c;});K.st=prev;   /* v10b: waits for the player only; grandma comes when her file is there */
  await Promise.all([pm,G.guests(FC,st,A,[['yai','fit1_yai',{x:g3([K.MV&&K.MV.on?-1.05:.05,0,K.MV&&K.MV.on?5.1:8.45])[0],z:g3([K.MV&&K.MV.on?-1.05:.05,0,K.MV&&K.MV.on?5.1:8.45])[2],ry:Math.PI*.5,anim:'Idle',h:2.2}]],()=>{if(FC.nav&&A.yai)FC.nav.bind('yai',A.yai,{r:.2,anchored:true});})]);K.use(st);FC.extVis(true);FC.navInit();   /* B10-3D: ตั้งทุ่งขยายก่อนสร้างตารางเดิน (ไม่สร้างซ้ำตอนเข้าฉาก) */
  FC.camSnap(FC.vw);FC.refreshVis(true);if(G.deco)G.deco.sync();else if(FS().home)FC.F.deco.set(home3d(FS().home));
  G.HUD.show('farm');FC.hud();FC.pins();
  h2save(v=>{v.lastVisit=now();});
  if(!FA().on())toast('h2c.off',null,2600,'lock');
  G.A&&G.A.loop&&(G.A.loop('music','music_isan'),G.A.loop('amb','amb_day'));},
 exit(){if(G.deco)G.deco.detach();if(window.K&&K.CAM3)K.CAM3.drop();if(G.FMG)G.FMG.cancel();if(G.FQ3)G.FQ3.cancel();closeAll();if(FC.st){K.dispose(FC.st);FC.st=null;}FC.F=null;FC.A={};FC.nav=null;G.A&&G.A.stop&&G.A.stop('amb');h2save(v=>{v.lastVisit=now();});},
 go(view){if(!FA().on()){toast('h2c.off',null,2400,'lock');return;}const f=view=='garden';G.go('farm',{view,label:[T(f?'h2c.toGarden':'h2c.toField'),f?'sprout':'rice',T(f?'h2c.wx.garden':'h2c.wx.field')]});},
 /* ---------- กล้อง: 2 มุม + มุมใกล้แปลง (มินิเกม) · เคลื่อนต่อเนื่องด้วย lerp (rd) ---------- */
 camSnap(v){const c=FC.base(v),cam=FC.st.cam;cam.position.set(c.pos[0],c.pos[1],c.pos[2]);cam.fov=c.fov;cam.updateProjectionMatrix();FC.cam={pos:c.pos.slice(),look:c.look.slice(),fov:c.fov};FC.camT=null;FC.look=c.look.slice();cam.lookAt(c.look[0],c.look[1],c.look[2]);},
 camTo(c,cb){if(!c)return;FC.camT={pos:c.pos.slice(),look:c.look.slice(),fov:c.fov,cb};},
 /* มุมหลักของมุมมอง (แนวนอนใช้ fieldL/gardenL ของ H2-3D ถ้ามี) */
 base(v){const C=FC.F.cams;v=v||FC.vw;return (K.W>K.H&&C[v+'L'])||C[v];},
 /* แผ่นแปลง/ปลูกเปิดอยู่ → กล้องเข้าแปลงที่เลือก ในช่องว่างระหว่าง HUD กับแผ่น (FARMB.band() วัด DOM จริง) · band().ok=false (ไม่มีช่อง) = กล้องหลักเดิม */
 sheetOpen(){return !!(U()&&(U().sheet.isOpen('h2-plot')||U().sheet.isOpen('h2-plant')));},
 focus(){const id=FC.focusId;if(!FC.st||!id||!FC.sheetOpen()||(G.FMG&&G.FMG.active()))return;const d=defOf(id),B=window.FARMB&&FARMB.band?FARMB.band():null;
  const c=B&&B.ok&&d?FC.F.camFor(d.id,{band:B}):null;FC.focusB=B;FC.camTo(c||FC.base());},
 /* แผ่นเลื่อนขึ้น (transition) → วัดช่องตอนเริ่ม แล้ววัดซ้ำเมื่อ transition ของแผ่นจบ (+ สำรองตามเวลา เผื่อไม่มี transitionend) */
 focusSoon(id){FC.focusId=id;FC.pins();clearTimeout(FC._ft);clearTimeout(FC._ft2);requestAnimationFrame(()=>FC.focus());
  const el=document.querySelector('#sheets .sheet:last-of-type, #h2layer .h2sh:last-of-type');if(el){const h=e=>{if(e.target!==el)return;el.removeEventListener('transitionend',h);FC.focus();};el.addEventListener('transitionend',h);}
  FC._ft=setTimeout(FC.focus,450);FC._ft2=setTimeout(FC.focus,1000);},
 unfocus(){clearTimeout(FC._ft);clearTimeout(FC._ft2);if(!FC.focusId)return;FC.focusId=null;if(FC.st&&!(G.FMG&&G.FMG.active()))FC.pins();if(FC.st&&!(G.FMG&&G.FMG.active()))FC.camTo(FC.base());},
 view(v){if(!VIEWS[v]||!FC.st)return;FC.vw=v;FC.camT=FC.base(v);FC.bake();FC.camT=null;FC.pan=0;FC.pz=0;FC.focusId=null;FC.camTo(FC.base(v));const sp=FC.inPic(v),p=FC.A.player,MV=K.MV;if(MV&&MV.on&&p&&MV.toWork&&!FC.mgP){const W=MV.wayNew(FC.st,p);p.userData.mvHurry=1;FC.walkTo(sp[0],sp[1]);W.own=1;W.free=1;MV.under(W,MV.toWork(FC,[sp[0],sp[1]],FC.base(v),W)).then(()=>MV.wayEnd(W));}else FC.walkTo(sp[0],sp[1]);FC.hud();FC.pins();},
 hud(){const v=FC.vw,f=v=='field';G.HUD.weather('<div class="wx">'+ic(f?'rice':'sprout',17)+T('h2c.wx.'+v)+'</div>');{const t=T('h2c.hint.'+v);if(window.K&&K.CAM3)K.CAM3.hint(t);else G.HUD.hint(t);}
  const sc=$('screen');sc.innerHTML='<div class="abs obs h2cside" style="left:calc(12px + env(safe-area-inset-left));display:flex;flex-direction:column;gap:7px;align-items:flex-start"></div>'+
   '<div class="abs obs hback">'+rb('back',T('h2c.back'),'','','','farm-back')+'</div>'+
   '<div class="abs obs h2cview" style="right:calc(12px + env(safe-area-inset-right));bottom:calc(130px + env(safe-area-inset-bottom));z-index:2">'+rb(f?'sprout':'rice',T(f?'h2c.toGarden':'h2c.toField'),'','','','farm-view:'+(f?'garden':'field'))+'</div>';
  FC.chips();requestAnimationFrame(()=>{FC.place();G.P.obstacles();});},
 chips(){const e=document.querySelector('#screen .h2cside');if(!e)return;const me=FS().me,pr=FS().prices;
  e.innerHTML=(me&&me.sk?'<span class="chip" data-act="h2-joblv">'+ic('rice',15)+T('h2c.skill',{n:me.sk.lv})+'</span>':'')+(pr&&pr.cap?'<span class="chip" data-act="mk-open">'+ic('stall',15)+T('h2c.mkcap',{u:N(pr.cap.sell.used),m:N(pr.cap.sell.max)})+'</span>':'');FC.place();},
 place(){const e=document.querySelector('#screen .h2cside'),q=document.querySelector('#hud .hq');if(!e)return;const sz=parseFloat(getComputedStyle(document.getElementById('screen')).zoom)||1,b=q?q.getBoundingClientRect().bottom:120;e.style.top=Math.round((b+8)/sz)+'px';   /* M2: #screen ถูก zoom บนคอม → พิกัดจอจริงหารด้วย zoom */
  const v=document.querySelector('#screen .h2cview');if(v){const land=K.W>K.H;v.style.right=land?'auto':'calc(12px + env(safe-area-inset-right))';v.style.left=land?'calc(92px + env(safe-area-inset-left))':'auto';}},   /* แนวนอน: รางปุ่มขวายาวลงมา → ปุ่มสลับมุมไปอยู่ข้างปุ่มกลับ */
 /* ---------- ภาพพืชจากสำเนาเซิร์ฟเวอร์ (ไม่สร้าง mesh ใหม่: F.rice/F.veg เขียนค่า instance เท่านั้น) ---------- */
 refreshVis(force){const F=FC.F;if(!F||!FC.st)return;const wq=!FC.vis.woodOk&&F.woodQuiet;if(wq)F.woodQuiet(1);const S=FS(),t=now(),own=S.farm&&S.farm.own||{bed:0,paddy:0};
  for(let i=0;i<4;i++){const p=S.plots['p'+i];let v;
   if(!S.farm||!p)v={lock:true,lv:0,water:false,weeds:false,birds:0};
   else if(!p.c)v={lock:false,lv:0,water:false,weeds:false,birds:0};
   else{const f=FA().frac(p,t),stg=FA().stage(p,t),lo=[0,.2,.5,.8,1][stg-1]||0,hi=[.2,.5,.8,1,1][stg-1]||1;const lv=stg>=5?5:+(stg+Math.min(.9,(f-lo)/Math.max(1e-6,hi-lo)*.9)).toFixed(2);
    v={lock:false,lv,water:evDone(p,'water')||(!evOf(p,'water')),weeds:evOpen(p,'weed',t),birds:evOpen(p,'bird',t)?1:0};}
   const k=JSON.stringify(v);if(force||FC.vis['p'+i]!==k){const was=FC.vis['p'+i];FC.vis['p'+i]=k;if(was&&JSON.parse(was).birds==1&&!v.birds)v.birds=2;F.rice(i,v);}}
  for(let i=0;i<6;i++){const p=S.plots['b'+i];let v;
   if(!S.farm||!p)v={lock:true,crop:null,st:0,wet:false,weeds:false,birds:0,wilt:0};
   else if(!p.c)v={lock:false,crop:null,st:0,wet:false,weeds:false,birds:0,wilt:0};
   else{const stg=FA().stage(p,t),age=t!=null&&p.r?(t-p.r)/3600e3:0;v={lock:false,crop:p.c,st:stg>=5?3:stg>=3?2:1,wet:evDone(p,'water'),weeds:evOpen(p,'weed',t),birds:evOpen(p,'bird',t)?1:0,wilt:stg>=5&&age>24?+Math.min(.8,(age-24)/48*.8).toFixed(2):0};}
   const k=JSON.stringify(v);if(force||FC.vis['b'+i]!==k){const was=FC.vis['b'+i];FC.vis['b'+i]=k;if(was&&JSON.parse(was).birds==1&&!v.birds)v.birds=2;F.veg(i,v);}}
  FC.extVis(force);   /* B10-3D ทุ่งขยาย (ไร่/สวน) */
  const tl=(S.farm&&S.farm.tools)||[],tk=['compost','basket','can2','scare','gate','tak','pole','cart','bucket'].map(k=>k+(tl.find(x=>x.id==k&&x.has)?1:0)).join(',');
  if(FC.vis.tools!==tk){FC.vis.tools=tk;let last=null;tk.split(',').forEach(q=>{const k=q.slice(0,-1),on=q.slice(-1)=='1';F.state.tools[k]=on;last=[k,on];});if(last)F.tool(last[0],last[1]);}FC.woodVis(S);FC.vis.woodOk=!!(S.farm&&S.me);if(wq)F.woodQuiet(0);},   /* ผลตรวจ H1/M1: จนกว่าข้อมูลจริงชุดแรกมาถึง อายุไม้ตั้งทันที (ไม่เฟด/ไม่ประกาย) */
 /* B10-3D ทุ่งขยาย: แสดงเมื่อเซิร์ฟเวอร์ส่ง farm.f2 = 1 (h2/on ∧ regions/isan/on ∧ jobs/farm/on) · ปิด = ซ่อนทั้งแถว (แปลง/ต้นที่ค้างในกระเป๋าไม่แสดง) · สลับ = ตารางเดินใหม่
    ตั้งสถานะแปลงก่อนเปิดแถว (ข้อมูลชุดแรก = ไม่เล่นท่าปลดป้ายล็อก) · ระดับภาพ: 1 เมล็ด (0–20%) · 2 ต้นอ่อน (20–50) · 3 โต (50–100 · ไม้ยืนต้นที่เก็บแล้ว p.h>0 ค้างที่ 3 จนสุกรอบใหม่) · 4 พร้อมเก็บ */
 extVis(force){const F=FC.F;if(!F||!F.ext)return;const S=FS(),t=now(),on2=!!(S.farm&&S.farm.f2===1&&FA().on());
  if(on2)(window.FARMB.XPLOTS||[]).forEach(d=>{const p=S.plots[d.id];let v;
   if(!p)v={lock:true,crop:null,st:0};else if(!p.c)v={lock:false,crop:null,st:0};
   else{const stg=FA().stage(p,t);v={lock:false,crop:p.c,st:stg>=5?4:p.tree&&p.h>0?3:stg>=3?3:stg};}
   const k=JSON.stringify(v);if(force||FC.vis[d.id]!==k){FC.vis[d.id]=k;F.extPlot(d.id,v);}});
  if(F.ext(on2)&&FC.nav&&FC.nav.rebuild){const N=FC.nav,pl=FC.A.player;N.terrain();N.rebuild(null,true);   /* สวิตช์เปลี่ยนกลางฉาก (นาน ๆ ครั้ง): เขตเดินใหม่ทันที (ตารางเดิม · เปิดกลางฉากที่เข้ามาตอนปิด = เดินเข้าแถวใหม่ได้หลังเข้าฉากรอบหน้า) */
   if(pl&&!N.free(pl.position.x,pl.position.z,.2)){const k=N.nearest(pl.position.x,pl.position.z,.23,-1,9,true);FC.walk=null;N.stop(N.bind('player',pl));K.play(pl,'Idle');   /* ปิดขณะยืนในแถวใหม่ → วางที่จุดเดินได้ใกล้สุด */
    if(k>=0){pl.position.x=N.cx(k);pl.position.z=N.cz(k);if(pl.userData.blob!=null)K.setBlob(pl.userData.blob,pl.position.x,0,pl.position.z,pl.userData.h*.55,FC.st);}}}},
 /* FARM35 ไม้เก่า/ใหม่ (BOARD 3.5): ของที่ซ่อม/อัปเกรดด้วยเครื่องมือ/ปลดล็อกแปลง ตั้งเองใน farm_build (F.wood) · เล้า/แคร่/เกวียน ไม่มีของซื้อผูก → ซ่อมตามเลเวลอาชีพ (ภาพเท่านั้น ไม่แตะเซิร์ฟเวอร์)
    WOODLV[คีย์] = [เลเวลที่เริ่มซ่อม (เก่า → ตามต้นฉบับ), เลเวลที่ใหม่เอี่ยม] */
 WOODLV:{coop:[4,8],krae:[6,12],cart:[9,16]},
 woodVis(S){const F=FC.F;if(!F||!F.wood)return;const me=(S||FS()).me;let lv;   /* §20: ข้อมูลผู้เล่นยังไม่มา = ใช้เลเวลที่จำไว้ (h2.v1 · ภาพเท่านั้น) · ไม่มีที่จำ = ยังไม่ตั้ง (ไม่เดาเลเวล 1) */
  if(me){lv=(me.sk||{}).lv||1;if(h2v().wlv!==lv)h2save(v=>{v.wlv=lv;});}else{lv=h2v().wlv;if(lv==null)return;}const W=FC.WOODLV,o={};Object.keys(W).forEach(k=>{o[k]=lv>=W[k][1]?0:lv>=W[k][0]?.5:1;});const sg=JSON.stringify(o);if(FC.vis.wood!==sg){FC.vis.wood=sg;F.wood(o);}},
 firstEmpty(kind){const S=FS();for(let i=0;i<(kind=='rice'?4:6);i++){const p=S.plots[sid(kind,i)];if(p&&!p.c)return i;}return 0;},
 /* ---------- หมุด ---------- */
 pinList(){const F=FC.F,S=FS(),t=now(),v=FC.vw,kind=VIEWS[v].kind,n=kind=='rice'?4:6,L=[],own=S.farm&&S.farm.own,nx=S.farm&&S.farm.next;
  const defs=kind=='rice'?F.plots:F.beds;let ripe=0;
  for(let i=0;i<n;i++){const id=sid(kind,i),p=S.plots[id],d=defs[i],xyz=d.pin;
   if(!S.farm)continue;
   if(!p){const nk=kind=='rice'?'paddy':'bed';if(own&&own[nk]===i&&nx&&nx[nk])L.push({id,xyz,icon:'lock',text:T('h2c.pin.unlock'),sub:T('h2c.pin.unlockSub',{n:nx[nk].lv,c:N(nx[nk].cost)}),cls:nx[nk].lv<=sk()?'':'lock',act:'funlock:'+nk});continue;}
   if(!p.c){L.push({id,xyz,icon:'sprout',text:T(kind=='rice'?'h2c.pin.plant':'h2c.pin.sow'),act:'fplot:'+id});continue;}
   const stg=FA().stage(p,t),evs=['bird','weed','water'].filter(k=>evOpen(p,k,t));
   if(evs.length&&!(stg>=5&&evs[0]=='bird')){const k=evs[0];L.push({id,xyz,icon:EICO[k],text:T(k=='water'&&kind=='veg'?'h2c.ev.waterV':'h2c.ev.'+k),sub:cname(p.c),cls:'sel',act:'fev:'+id+':'+k});continue;}
   if(stg>=5){ripe++;L.push({id,xyz,icon:kind=='rice'?'sickle':'basket',text:T(kind=='rice'?'h2c.pin.harvest':'h2c.pin.pick'),sub:cname(p.c),cls:'sel',act:'fplot:'+id});continue;}
   L.push({id,xyz,icon:'sand',text:cname(p.c),sub:T('h2c.pin.left',{t:fmtH(Math.max(0,(p.r-t)/1000))}),act:'fplot:'+id,_t:id});}
  if(kind=='rice'){const g=S.farm&&S.farm.grain;L.push({id:'barn',xyz:F.pins.granary,icon:'barn',text:T('h2c.pin.barn'),sub:g?N(g.n)+'/'+N(g.cap):'',act:'fbarn'});}
  if(kind=='rice'&&F.extOn&&F.extOn())F.xplots.forEach(d=>{const p=S.plots[d.id],id=d.id,xyz=d.pin;if(!p)return;   /* F1: หมุดแปลงไร่/สวน (ปลูก · ดูแล · เก็บ · นับถอยหลัง) */
   if(!p.c){L.push({id,xyz,icon:'sprout',text:T('h2c.plot.plantF'),act:'fplot:'+id});return;}
   const stg=FA().stage(p,t),evs=['bird','weed','water'].filter(k=>evOpen(p,k,t));
   if(evs.length&&!(stg>=5&&evs[0]=='bird')){const k=evs[0];L.push({id,xyz,icon:EICO[k],text:T('h2c.ev.'+k),sub:cname(p.c),cls:'sel',act:'fev:'+id+':'+k});return;}
   if(stg>=5){L.push({id,xyz,icon:'basket',text:T('h2c.pin.pick'),sub:cname(p.c),cls:'sel',act:'fplot:'+id});return;}
   L.push({id,xyz,icon:'sand',text:cname(p.c),sub:T('h2c.pin.left',{t:fmtH(Math.max(0,(p.r-t)/1000))}),act:'fplot:'+id,_t:id});});
  if(kind=='rice'&&F.extOn&&F.extOn()&&own&&nx)['field','orchard'].forEach(nk=>{const i=own[nk]||0,d=i<4?F.xplots[(nk=='orchard'?4:0)+i]:null;if(!d||!nx[nk]||S.plots[d.id])return;   /* B10-3D: หมุดปลดแปลงไร่/สวนถัดไป (เลเวล/ราคาจากเซิร์ฟเวอร์) */
   L.push({id:d.id,xyz:d.pin,icon:'lock',text:T('h2c.pin.unlock'),sub:T('h2c.pin.unlockSub',{n:nx[nk].lv,c:N(nx[nk].cost)}),cls:nx[nk].lv<=sk()?'':'lock',act:'funlock:'+nk});});
  else{if(ripe>=2)L.push({id:'all',xyz:g3([2.75,1.75,8.4]),icon:'basket',text:T('h2c.pin.pickAll'),cls:'sel',act:'fpick:all'});
   L.push({id:'stall',xyz:F.pins.stallBuy,icon:'stall',text:T('h2c.pin.stall'),act:'fstall'},{id:'deco',xyz:F.pins.stallDeco,icon:'basket',text:T('h2c.pin.deco'),act:'fdeco'});
   L.push({id:'say',xyz:g3([K.MV&&K.MV.on?-1.05:.05,2.45,K.MV&&K.MV.on?5.1:8.45]),say:1,who:T('h2c.yai'),text:FC.yaiLine(),cls:'tap',act:'fyai'});}
  return L;},
 yaiLine(){const S=FS(),t=now(),pre=FC.vw=='garden'?'b':'p';let ripe=false,ev=false;Object.keys(S.plots).forEach(id=>{const p=S.plots[id];if(!p||!p.c||id[0]!=pre)return;if(FA().stage(p,t)>=5)ripe=true;if(['bird','weed'].some(k=>evOpen(p,k,t)))ev=true;});
  return T(ev?'h2c.say.ev':ripe?(FC.vw=='garden'?'h2c.say.pick':'h2c.say.ripe'):S.yai?'h2c.say.done':'h2c.say.0');},
 pins(){if(!FC.st)return;if(FC.mgP||(G.FMG&&G.FMG.active())||(FC.focusId&&FC.sheetOpen())){G.P.clear();FC.sig=FC.sigOf();return;}   /* แผ่นแปลงเปิด = ซ่อนหมุดในฉาก ไม่ให้บังแปลงที่เลือก */
 const L=FC.pinList();FC.sig=FC.sigOf();G.P.set(L,{range:[110,150]});},
 sigOf(){const S=FS(),t=now();return FC.vw+'|'+Object.keys(S.plots).sort().map(id=>{const p=S.plots[id];if(!p||!p.c)return id+':e';return id+':'+FA().stage(p,t)+':'+['bird','weed','water'].filter(k=>evOpen(p,k,t)).join(',');}).join(';')+'|'+(S.farm?S.farm.own.bed+','+S.farm.own.paddy+','+(S.farm.own.field||0)+','+(S.farm.own.orchard||0)+','+(S.farm.f2||0):'')+'|'+(S.farm&&S.farm.grain?S.farm.grain.n:'')+'|'+sk();},
 tick(){FC.refreshVis();if(FC.sigOf()!==FC.sig)FC.pins();else{const t=now();G.P.items.forEach(it=>{if(!it._t)return;const p=FA().plot(it._t);if(!p)return;const s=T('h2c.pin.left',{t:fmtH(Math.max(0,(p.r-t)/1000))});if(s!==it.sub){it.sub=s;G.P.fill(it.e,it);}});}},
 /* ---------- ผู้เล่นเดิน (ตกแต่ง — ไม่บล็อกการกระทำ) ---------- */
 /* COLL: K.NAV เดินอ้อมของ/แปลง · ปลายทางในแปลง/สิ่งกีดขวาง = จุดใกล้สุดที่ไปถึงได้ (คันนา/ขอบแปลง) · นอกขอบโลก = ไม่เดิน */
 navInit(){FC.nav=null;const B=window.FARMB;if(!K.NAV||!B||!B.NAVB)return;const b=B.NAVB;FC.nav=K.MAP3.nav(K.NAV.build(FC.st,{name:'farm',x0:b[0],z0:b[1],x1:b[2],z1:b[3],hf:B.hf,walk:B.walk,shapes:B.NAVS}));   /* MAP3: แผนที่ใหญ่ */
  FC.nav.bind('player',FC.A.player,{r:.2,mass:1,speed:2.3,onMove:a=>{const p=a.o;if(p.userData.blob!=null)K.setBlob(p.userData.blob,p.position.x,0,p.position.z,p.userData.h*.55,FC.st);}});FC.nav.bind('yai',FC.A.yai,{r:.2,anchored:true});
  {const p=FC.A.player.position,N=FC.nav;if(!N.free(p.x,p.z,.2)){const k=N.nearest(p.x,p.z,.23,-1,2,true);if(k>=0){p.x=N.cx(k);p.z=N.cz(k);}}}},   /* จุดเกิดทับของ (สวน: บ่อปุ๋ย) → ช่องว่างใกล้สุด */
 walkTo(x,z,say){const p=FC.A.player,w=K.MV&&K.MV.on&&K.MV.way;if(p&&say&&w&&w.own&&w.free&&w.st===FC.st)K.MV.wayEnd(w,'touch');if(!p||K.MV&&K.MV.on&&K.MV.way&&K.MV.way.own&&K.MV.way.st===FC.st)return;const N=FC.nav;
  const no=()=>{if(say)G.toast('ตรงนั้นเดินไปไม่ได้',1400);};if(N){if(!FARMB.walk(x,z)){no();return;}const g=N.go(N.bind('player',p),x,z);if(!g){no();return;}FC.walk={x:g.x,z:g.z};K.play(p,'Walk',.2);return;}
  if(FC.F&&!FC.F.ok(x,z))return;FC.walk={x,z};K.play(p,'Walk',.2);},
 toPlot(id){const d=defOf(id);if(!d)return;FC.walkTo(d.x+(d.kind=='rice'?0:-.2),d.z+d.d/2+(d.kind=='rice'?.75:.45));},
 /* ---------- ลำดับงาน: มินิเกม → เรียกเซิร์ฟเวอร์ (ไม่ส่งคะแนน) ---------- */
 async mg(kind,id){if(!G.FMG||isExt(slotOf(id).kind))return {done:true,skipped:true};   /* F1: ไร่/สวนยังไม่มีท่าในฉาก (F3) → ข้ามมินิเกมดูแลในฉาก */
  const d=defOf(id);if(!d||!FC.F)return {done:true};const seen=!!(h2v().mgSeen||{})[kind],st0=FC.st;
  G.P.clear();await FC.poseStart(kind,d);   /* FARM35 (ผลตรวจ H2): ออกฉากระหว่างหลานเดินไปแปลง = ยกเลิก ไม่ซ่อน HUD ไม่แตะฉากใหม่ · ผู้เรียกไม่ส่งคำสั่งเซิร์ฟเวอร์ */
  if(FC.st!==st0){if(FC.mgP&&FC.mgP.st===st0)FC.mgP=null;return {done:false,aborted:true};}G.P.clear();   /* §18: หลานยืนขอบแปลง ทำท่าจริง · กล้องผูกกับลำตัว · COLL: ช่วงเดินไปขอบแปลง (เดินจริงแล้ว) FC.tick อาจตั้งหมุดใหม่ → ล้างอีกครั้ง */
  const scr=Array.from(document.querySelectorAll('#screen>.abs')).concat([$('hud')]);scr.forEach(e=>e&&(e.style.visibility='hidden'));
  if(kind=='bird'){const rk=d.kind=='rice'?'rice':'veg';FC.F[rk](d.i,{birds:0});FC.vis[id]=null;}   /* นกบนจอ = นกของมินิเกม (ไม่ซ้อนนก 3D) */
  const r=await G.FMG.play(kind,{F:FC.F,target:d,skip:seen,sharp:hasTool('sickle'),weir:d.kind=='rice'?FC.F.pins.weir:null,rope:d.kind=='rice'?FC.F.pins.rope:FC.F.pins.cans,seed:d.i+1,onProg:()=>FC.poseHit()});
  if(!seen)h2save(v=>{v.mgSeen[kind]=1;});scr.forEach(e=>e&&(e.style.visibility=''));FC.poseEnd();
  if(FC.st!==st0)return {done:false,aborted:true};   /* ออกฉากกลางมินิเกม = ไม่นับว่าทำแล้ว */
  if(FC.st){FC.camTo(FC.base());FC.pins();}return r;},
 /* ================= §18 ท่าทางผู้เล่นในมินิเกม (CONTRACT §18) =================
    1 ทั้งตัวขยับเป็นหนึ่งเดียว: ท่าทั้งตัวจากคลิป (ไม่มีแขน/มือหมุนอิสระ) + การหันแบ่งเป็นสายเดียว ราก 50% · ท้อง 20% · อก 30% (ไหล่/แขนตามอก)
    2 ถ่วงน้ำหนัก: ลำตัวเอียงไปทางเป้า สะโพกเลื่อนสวนอีกทาง
    3 กล้องผูกกับตัว: อยู่หลัง-เหนือไหล่ หมุนตามลำตัว (หน่วงนุ่ม) เห็นตัวทั้งตัวเสมอ (ระยะปรับตามสัดส่วนจอให้แปลงพอดี)
    4 เอนได้ ±45° จากทิศที่ตั้งท่า (Y0) · เป้าเกินนั้น = หันทั้งตัว+กล้องไปตั้งท่าใหม่อย่างนุ่มนวล (P.turning) จนเหลือ < 10°
    เป้า = G.FMG.aim() (จุดที่แตะ/เป้าถัดไปของมินิเกม) */
 POSE:{plant:{clip:'Plant',hit:null},water:{clip:'Interact',hit:null},weed:{clip:'Squat_Aim',hit:'Squat_Flick'},bird:{clip:'Wave',hit:'Throw'},harvest:{clip:'Squat_Flick',hit:null},LEAN:Math.PI/4},
 /* §18.3 กล้องผูกกับลำตัว (ค่าเดียวกับที่ poseFrame ใช้ · FARM35 แยกเป็นฟังก์ชันให้ "ยายหลบ" คำนวณมุมกล้องล่วงหน้าได้)
    เหนือไหล่ขวา (side) ให้ตัวหลานอยู่ซ้ายล่างของจอ ไม่บังเป้ากลางแปลง · แปลงผักเล็ก = กล้องสูงชันกว่าเพื่อเห็นแปลงข้างหน้าตัว
    FARM35: แปลงผัก หัวหลานเคยบังกลางแปลงทั้งแปลง (กล้องเกือบตรงหลังหัว) → หลานยืนค่อนซ้ายของแปลง (stand · สัดส่วนครึ่งกว้าง) + กล้องสูงชันขึ้น/เยื้องขวามากขึ้น */
 MGCAM:{rice:{back:2.3,hi:3.7,ahead:2.7,side:.75,half:1.55,stand:0},veg:{back:1.4,hi:4.5,ahead:1.2,side:.28,half:.75,stand:.7}},
 mgCam(P,yaw,asp){const TT=THREE,C=FC.MGCAM[P.rice?'rice':'veg'],cf=new TT.Vector3(Math.sin(yaw),0,Math.cos(yaw)),cr=new TT.Vector3(-cf.z,0,cf.x),fov=50,hf=Math.atan(Math.tan(fov*Math.PI/360)*(asp||K.W/K.H));
  const back=C.back,hi=C.hi,ahead=C.ahead,side=C.side,half=C.half*1.12,Dl=Math.hypot(back+ahead,hi),sc=Math.max(1,half/(Dl*Math.tan(hf))),bx=P.base[0],bz=P.base[1];
  return {pos:[bx-cf.x*back*sc+cr.x*side,hi*sc,bz-cf.z*back*sc+cr.z*side],look:[bx+cf.x*ahead+cr.x*side*.6,.3,bz+cf.z*ahead+cr.z*side*.6],fov};},
 /* ---------- FARM35 ยายหลบ: มินิเกมในสวน ยายยืนข้างแปลงหน้า/ติดเสาเชือกกระป๋อง → บังนก/เป้าดึงเชือก (จอนอนเห็นทุกแปลง) ----------
    มุมกล้องที่จะเกิดจริง: หลานเอนหาเป้าได้ ±45° (§18) → ช่วงมุมกล้อง = มุมจากจุดยืนไปมุมในของแปลง (u .12/.88 · v .18/.82 = ช่วงที่นก/หญ้าเกิด) ตัดที่ ±45°
    จุดให้เลือก: ที่เดิม + YAI.spots (พิกัดสวนก่อนเลื่อน MAP3 → g3) + 3 จุด "หลังกล้อง" (นอกจอทุกมุม) · จำลองกล้องมินิเกมจริง (mgCam · สัดส่วนจอตอนนั้น)
    ฉายกล่องตัวยาย → ห้ามทับ แปลง (+ขอบเผื่อนก) · เป้าเชือก · ตัวหลาน · คะแนน = ระยะเดินจริง + 1.5 ถ้าพ้นจอ (ยืนดูหลานในจอได้เมื่อไม่บัง)
    เดินจริงด้วย nav (อ้อมรั้ว/แปลง) เริ่มพร้อมหลานเดินไปขอบแปลง · จบมินิเกม = เดินกลับที่เดิม หันหน้าเดิม · แปลงไกลยาย > 14 ม. (ทุ่งนา) = ไม่ขยับ */
 YAI:{get home(){return K.MV&&K.MV.on?[-1.05,5.1,Math.PI*.35]:[.05,8.45,Math.PI*.5];},spots:[[-2.1,8.05],[-2.3,6.75],[-2.3,9.6],[5.95,8.1],[6.2,10.9]],R:14,pad:26},
 yaiPlan(d,spot){const y=FC.A.yai,N=FC.nav;if(!y||!N||!FC.F)return null;const Y=FC.YAI,H=g3([Y.home[0],0,Y.home[1]]);if(Math.hypot(H[0]-d.x,H[2]-d.z)>Y.R)return null;
  const TT=THREE,W=K.W,Hh=K.H,cam=new TT.PerspectiveCamera(50,W/Hh,.1,300),rice=d.kind=='rice',P={rice,base:spot},v=new TT.Vector3(),ag=N.bind('yai',y),LN=FC.POSE.LEAN;
  if(!FC._yb||FC._yb.o!==y){const bb=new TT.Box3().setFromObject(y);FC._yb={o:y,r:Math.max(.25,Math.min(.6,Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)*.5)),h:Math.max(1,bb.max.y-bb.min.y)};}
  const yb=FC._yb,rp=rice?FC.F.pins.rope:FC.F.pins.cans,pad=Y.pad,hit=(a,b)=>a&&b&&a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1],grow=(a,k)=>a&&[a[0]-k,a[1]-k,a[2]+k,a[3]+k];
  const rect=(x0,x1,y0,y1,z0,z1)=>{let r=null;for(let i=0;i<8;i++){v.set(i&1?x1:x0,i&2?y1:y0,i&4?z1:z0).applyMatrix4(cam.matrixWorldInverse);if(v.z>-.1)continue;   /* มุมหลังกล้อง = ไม่เห็น (ตัดทิ้ง) */
    v.applyMatrix4(cam.projectionMatrix);const sx=(v.x+1)/2*W,sy=(1-v.y)/2*Hh;r=r?[Math.min(r[0],sx),Math.min(r[1],sy),Math.max(r[2],sx),Math.max(r[3],sy)]:[sx,sy,sx,sy];}return r;};
  let a0=0,a1=0;[[.12,.18],[.88,.18],[.12,.82],[.88,.82]].forEach(q=>{const x=d.x-d.w/2+q[0]*d.w,z=d.z-d.d/2+q[1]*d.d,r=Math.atan2(Math.sin(Math.atan2(x-spot[0],z-spot[1])-Math.PI),Math.cos(Math.atan2(x-spot[0],z-spot[1])-Math.PI));a0=Math.min(a0,r);a1=Math.max(a1,r);});
  const yaws=[Math.max(-LN,a0),0,Math.min(LN,a1)];let cz=null;
  const V=yaws.map((dy,k)=>{const m=FC.mgCam(P,Math.PI+dy);if(k==1)cz=m.pos;cam.position.set(m.pos[0],m.pos[1],m.pos[2]);cam.lookAt(m.look[0],m.look[1],m.look[2]);cam.updateMatrixWorld();cam.updateProjectionMatrix();
    const bed=grow(rect(d.x-d.w/2,d.x+d.w/2,0,rice?.8:.45,d.z-d.d/2,d.z+d.d/2),pad),pl=rect(spot[0]-.3,spot[0]+.3,0,1.9,spot[1]-.3,spot[1]+.3);
    let ro=rect(rp[0],rp[0],rp[1],rp[1],rp[2],rp[2]);if(ro)ro=[Math.max(50,Math.min(W-50,ro[0])),Math.max(150,Math.min(Hh-220,ro[1]))];ro=ro&&[ro[0]-pad*1.6,ro[1]-pad*1.6,ro[0]+pad*1.6,ro[1]+pad*1.6];
    return {at:(x,z)=>rect(x-yb.r,x+yb.r,0,yb.h,z-yb.r,z+yb.r),bed,pl,ro};});
  const len=(x,z)=>{if(Math.hypot(x-y.position.x,z-y.position.z)<.15)return 0;if(!N.valid(ag,x,z))return null;const R=N.plan(y.position.x,y.position.z,x,z,ag.r);if(!R||!R.ok||!R.reach)return null;
    let s=0,px=y.position.x,pz=y.position.z;R.pts.forEach(q=>{s+=Math.hypot(q[0]-px,q[1]-pz);px=q[0];pz=q[1];});return s;};
  const C=[[H[0],H[2]]].concat(Y.spots.map(s=>{const q=g3([s[0],0,s[1]]);return [q[0],q[2]];}),[[-1.1,1.3],[1.1,1.3],[0,1.7]].map(o=>[cz[0]+o[0],cz[2]+o[1]]));let best=null;
  C.forEach((q,i)=>{const L=len(q[0],q[1]);if(L==null)return;let blk=false,vis=false;V.forEach((w,k)=>{const r=w.at(q[0],q[1]);if(hit(r,w.bed)||hit(r,w.ro)||hit(r,w.pl))blk=true;if(k==1&&hit(r,[0,0,W,Hh]))vis=true;});
   const s=(blk?1e3:0)+L+(vis?0:1.5);if(!best||s<best.s)best={i,x:q[0],z:q[1],s,blk,vis,L};});
  return best;},
 yaiAside(d,spot){const b=FC.yaiPlan(d,spot);FC.yaiLast=b;if(!b||b.L<.15)return;FC.yaiWalk(b.x,b.z,Math.atan2(d.x-b.x,d.z-b.z));},
 yaiHome(){const y=FC.A.yai;if(!y||!FC.nav)return;const Y=FC.YAI,H=g3([Y.home[0],0,Y.home[1]]);if(Math.hypot(H[0]-y.position.x,H[2]-y.position.z)<.15&&!FC.yw)return;FC.yaiWalk(H[0],H[2],Y.home[2]);},
 yaiWalk(x,z,ry){const y=FC.A.yai,N=FC.nav;if(!y||!N)return;const ag=N.bind('yai',y);ag.anchored=false;ag.speed=1.9;ag.turn=8;ag.onMove=a=>{const o=a.o;if(o.userData.blob!=null)K.setBlob(o.userData.blob,o.position.x,0,o.position.z,o.userData.h*.55,FC.st);};
  if(!N.go(ag,x,z,true)){ag.anchored=true;return;}ag.speed=N.remain(ag)>2.6?2.4:1.9;FC.yw={ag,ry,t:0,done:0};K.play(y,'Walk',.2);},
 yaiFrame(rd){const w=FC.yw,y=FC.A.yai;if(!w)return;if(!y||!FC.nav||!y.parent||w.ag.o!==y){FC.yw=null;return;}w.t+=rd;
  if(w.done){const dr=Math.atan2(Math.sin(w.ry-y.rotation.y),Math.cos(w.ry-y.rotation.y));y.rotation.y+=dr*Math.min(1,rd*6);if(Math.abs(dr)<.02){y.rotation.y=w.ry;FC.yw=null;}return;}
  const ev=FC.nav.update(w.ag,rd);if(ev||!w.ag.path||w.t>7){FC.nav.stop(w.ag);w.ag.anchored=true;w.done=1;K.play(y,'Idle',.3);}},
 async poseStart(kind,d,o){o=o||{};const p=FC.A.player,F=FC.F,st0=FC.st;if(!p||!F)return;const rice=d.kind=='rice';
  const spot=o.spot||[d.x-(FC.MGCAM[rice?'rice':'veg'].stand||0)*d.w/2,d.z+d.d/2+(rice?(K.MV&&K.MV.on?.27:.55):K.MV&&K.MV.on?.30:.42)];FC.yaiAside(d,spot);const Yc=o.Y0!=null?o.Y0:Math.PI,W=K.MV&&K.MV.on?K.MV.wayNew(st0,p):null,ok=()=>FC.st===st0&&(!W||K.MV.wayOk(W));if(W)p.userData.mvHurry=1;FC.walkTo(spot[0],spot[1]);if(W)W.own=1;const t0=performance.now();if(W){await K.MV.under(W,K.MV.toWork(FC,spot,(o.cam||FC.mgCam)({kind,d,rice,base:spot.slice(),Y0:Yc,yaw:Yc,ls:0},Yc),W));if(!ok()){if(W)K.MV.wayEnd(W,'left');return;}}
  await new Promise(res=>{const w=()=>{if(!FC.walk||performance.now()-t0>(K.MV&&K.MV.on?9000:1600)||FC.st!==st0)return res();setTimeout(w,60);};w();});
  if(FC.st!==st0)return;FC.walk=null;if(FC.nav)FC.nav.stop(FC.nav.bind('player',p));const eg=[p.position.x,p.position.z];if(K.MV&&K.MV.on&&Math.hypot(eg[0]-spot[0],eg[1]-spot[1])>.06)await K.MV.under(W,K.MV.stepTo(p,spot[0],spot[1],1000));if(!ok()){if(W)K.MV.wayEnd(W,'left');return;}p.position.x=spot[0];p.position.z=spot[1];if(p.userData.blob!=null)K.setBlob(p.userData.blob,spot[0],0,spot[1],p.userData.h*.55,FC.st);
  const B={};p.traverse(o=>{if(o.isBone&&/^(Hips|Abdomen|Chest)$/.test(o.name))B[o.name]=o;});
  const Y0=o.Y0!=null?o.Y0:Math.PI;if(K.MV&&K.MV.on){K.play(p,'Idle',.25);K.MV.face(p,Y0);await K.MV.under(W,K.MV.turned(p));if(!ok()){if(W)K.MV.wayEnd(W,'left');return;}K.MV.job(p,kind);}p.rotation.y=Y0;K.play(p,o.clip||(K.MV&&K.MV.on?K.MV.clip(p,kind,(FC.POSE[kind]||{}).clip):(FC.POSE[kind]||{}).clip)||'Idle',.25);
  FC.mgP={st:st0,kind,d,rice,cf:o.cam,Y0,yaw:Y0,ls:0,camYaw:Y0,turning:false,turns:0,B,spot,edge:eg,base:spot.slice(),log:[]};FC.camT=null;FC.pan=0;if(W)K.MV.wayEnd(W);
  await new Promise(res=>setTimeout(res,K.MV&&K.MV.on?250:o.settle||700));const t1=performance.now();await new Promise(res=>{const w=()=>{if(!FC.yw||FC.yw.done||FC.st!==st0||performance.now()-t1>(K.MV&&K.MV.on?Math.max(0,3600-(t1-t0)):1600))return res();setTimeout(w,60);};w();});},   /* FARM35: รอยายเดินถึงจุดหลบ (≤ 1.6 วิ) ไม่ให้เดินผ่านหน้ากล้องตอนเริ่ม */
 poseHit(){const P=FC.mgP,p=FC.A.player;if(!P||!p)return;const h=(FC.POSE[P.kind]||{}).hit;if(h)K.once(p,h,(FC.POSE[P.kind]||{}).clip);},
 poseEnd(){const P=FC.mgP,p=FC.A.player;FC.mgP=null;if(K.MV&&K.MV.on)K.MV.job(p,null);FC.yaiHome();if(!p||!FC.st)return;if(P&&P.q)['Abdomen','Chest'].forEach(n=>{const Q=P.q[n],b=P.B[n];if(Q&&b&&Q.post&&b.quaternion.equals(Q.post))b.quaternion.copy(Q.pre);});FC.lastPose=P;p.rotation.y=P?P.yaw:p.rotation.y;p.position.x=P?P.base[0]:p.position.x;p.position.z=P?P.base[1]:p.position.z;K.play(p,'Idle',.3);if(K.MV&&K.MV.on&&P&&P.edge&&Math.hypot(P.edge[0]-p.position.x,P.edge[1]-p.position.z)>.06)K.MV.stepTo(p,P.edge[0],P.edge[1]).then(()=>K.MV.outOf&&K.MV.outOf(FC,P));else if(K.MV&&K.MV.on&&P&&K.MV.outOf)K.MV.outOf(FC,P);
  const cam=FC.st.cam,lk=new THREE.Vector3();cam.getWorldDirection(lk);FC.cam={pos:[cam.position.x,cam.position.y,cam.position.z],look:[cam.position.x+lk.x*6,cam.position.y+lk.y*6,cam.position.z+lk.z*6],fov:cam.fov};},
 poseFrame(rd){const P=FC.mgP,p=FC.A.player;if(!P||!p)return;const TT=THREE,wrap=a=>((a+Math.PI*3)%(Math.PI*2))-Math.PI,L=FC.POSE.LEAN;
  if(P.wish){const wx=P.wish[0]-P.base[0],wz=P.wish[1]-P.base[1],wd=Math.hypot(wx,wz),ws=Math.min(wd,.9*rd);if(wd>.012){P.base[0]+=wx/wd*ws;P.base[1]+=wz/wd*ws;}}
  const aim=G.FMG&&G.FMG.active()?G.FMG.aim():FC.aimFn?FC.aimFn():null;
  if(aim){const D=Math.atan2(aim[0]-P.base[0],aim[2]-P.base[1]),rel=wrap(D-P.Y0);
   if(!P.turning&&Math.abs(rel)>L){P.turning=true;P.turns++;}                                       /* §18.4 เกิน 45° → หันทั้งตัว */
   if(P.turning){P.Y0+=wrap(D-P.Y0)*Math.min(1,rd*3);if(Math.abs(wrap(D-P.Y0))<.17)P.turning=false;}
   const r2=wrap(D-P.Y0),lean=Math.max(-L,Math.min(L,r2));P.ls+=(lean-P.ls)*Math.min(1,rd*8);P.rel=rel;}
  else P.ls+=(0-P.ls)*Math.min(1,rd*6);
  const ls=P.ls,k=ls/L;P.yaw=P.Y0+ls*.5;p.rotation.y=P.yaw;
  const fwd=new TT.Vector3(Math.sin(P.yaw),0,Math.cos(P.yaw)),right=new TT.Vector3(-fwd.z,0,fwd.x),up=new TT.Vector3(0,1,0);
  /* §18.2 ถ่วงน้ำหนัก: สะโพก (ราก) เลื่อนสวนทางเป้า ≤ 7 ซม. · ลำตัวเอียงไปทางเป้า */
  p.position.x=P.base[0]-right.x*k*.07;p.position.z=P.base[1]-right.z*k*.07;
  const rot=(b,axis,ang)=>{if(!b||!b.parent)return;const pq=b.parent.getWorldQuaternion(new TT.Quaternion()).invert(),ax=axis.clone().applyQuaternion(pq).normalize();b.quaternion.premultiply(new TT.Quaternion().setFromAxisAngle(ax,ang));};
  /* กระดูกที่คลิปไม่ได้ขยับ = ค่าเฟรมก่อนยังค้าง → คืนค่าก่อนแก้ (กันมุมสะสม) */
  P.q=P.q||{};['Abdomen','Chest'].forEach(n=>{const b=P.B[n];if(!b)return;const Q=P.q[n];if(Q&&b.quaternion.equals(Q.post))b.quaternion.copy(Q.pre);P.q[n]={pre:b.quaternion.clone(),post:null};});
  p.updateMatrixWorld(true);rot(P.B.Abdomen,up,ls*.2);rot(P.B.Chest,up,ls*.3);rot(P.B.Abdomen,fwd,-k*.16);rot(P.B.Chest,fwd,-k*.08);['Abdomen','Chest'].forEach(n=>{if(P.q[n])P.q[n].post=P.B[n].quaternion.clone();});
  /* §18.3 กล้องผูกกับลำตัว: หลัง-เหนือไหล่ หมุนตามทิศอก (ราก+บิด) หน่วงนุ่ม · ระยะพอให้แปลงทั้งแปลงอยู่ในจอแคบ */
  const ty=P.Y0+ls;P.camYaw+=wrap(ty-P.camYaw)*Math.min(1,rd*4.5);
  const M=(P.cf||FC.mgCam)(P,P.camYaw),tp=M.pos,tl=M.look,fov=M.fov,c=FC.cam,kk=Math.min(1,rd*5);
  for(let i=0;i<3;i++){c.pos[i]+=(tp[i]-c.pos[i])*kk;c.look[i]+=(tl[i]-c.look[i])*kk;}c.fov+=(fov-c.fov)*kk;
  if(P.log.length<4000)P.log.push([+(rel2deg(P.rel||0)).toFixed(1),+rel2deg(ls).toFixed(1),+rel2deg(wrap(P.camYaw-P.yaw)).toFixed(1),P.turning?1:0]);},
 async careFlow(id,k){if(busy)return;busy=true;try{const p=FA().plot(id),s=slotOf(id);
   if(!(s.kind=='veg'&&k=='water')&&(await FC.mg(k,id)).aborted)return;
   const r=await FA().care(id,k);toast('h2c.cared',null,1800,EICO[k]);FC.afterXp(r);}
  catch(e){errToast(e);await FA().state().catch(()=>null);}finally{busy=false;FC.refreshVis();FC.pins();rerender();FC.chips();}},
 /* F2: รอบมินิเกมเก็บเกี่ยวที่เซิร์ฟเวอร์จับเวลา (เฉพาะ f2=1) → {sid,h[]} หรือ null (ข้าม/ออก/เซิร์ฟเวอร์ปฏิเสธรอบ = คุณภาพฐาน ไม่บล็อกการเก็บ) · F3 เปลี่ยนภาพเป็นท่าในฉากได้ที่จุดเดียวนี้ */
 async qmg(id){let V=null,r,o;const st0=FC.st;   /* F3: ไร่/สวน = ท่าในฉากที่แปลง (G.FQ3 · scenes/farm_qmg.js) เตรียมก่อน mgStart (เวลาเริ่มนับตอนได้คำตอบ) · สร้างไม่ได้ = ภาพ 2D ของ G.JMG */
  if(G.FQ3&&G.JMG&&isExt(slotOf(id).kind)){try{V=await G.FQ3.open(id);}catch(e){console.warn('fq3',e);V=null;}if(FC.st!==st0){if(V)V.close();return null;}}   /* ออกฉากระหว่างเดินไปแปลง = ไม่เริ่มรอบ */
  try{try{r=await FA().mgStart(id);}catch(e){if(e.net)throw e;return null;}
   if(!G.JMG||!r||!Array.isArray(r.ev)||!r.ev.length)return null;
   let vw=null;if(V)try{vw=V.bind(r);}catch(e){console.warn('fq3 bind',e);vw=null;}   /* ผูกเป้า 3D ไม่ได้ = ภาพ 2D */
   o=await G.JMG.play({ev:r.ev,ttl:r.ttl,minMs:r.minMs,kind:r.mg,view:vw});}
  finally{if(V)V.close();}
  return o&&!o.aborted&&o.h&&o.h.length?{sid:r.sid,h:o.h}:null;},
 async harvestFlow(id){if(busy)return;busy=true;try{const s=slotOf(id);let p=FA().plot(id);if(!p||!p.c)return;
   FC.toPlot(id);
   if(evOpen(p,'bird')){if((await FC.mg('bird',id)).aborted)return;try{await FA().care(id,'bird');}catch(e){if(e.net)throw e;}}
   const q2=f2on();
   if(!q2&&s.kind=='rice'&&(await FC.mg('harvest',id)).aborted)return;
   if(q2){const g=FS().farm&&FS().farm.grain,cr=crops()[p.c];if(g&&g.cap!=null&&g.n>=g.cap&&(s.kind=='rice'||(cr&&cr.kind=='grain'&&isExt(s.kind)))){toast(isExt(s.kind)?'h2c.barnFullF':'h2c.barnFull',null,3000,'barn');return;}}   /* ยุ้งเต็ม: ไม่เล่นมินิเกมให้เสียเปล่า */
   const mg=q2?await FC.qmg(id):null;
   const r=await FA().harvest(id,mg);const got=r.got||{};Object.keys(got).forEach(c=>toast('h2c.got',{c:cname(c),n:N(got[c]),u:T(uOf(c))},2400,CICO[c]||'basket'));
   if(r.q1)Object.keys(r.q1).forEach(c=>toast('h2c.qgood',{c:cname(c),n:N(r.q1[c])},2600,'sparkle'));
   if(r.full)toast(isExt(s.kind)?'h2c.barnFullF':'h2c.barnFull',null,3000,'barn');FC.afterXp(r);
   if(s.kind=='veg'&&FC.F&&FC.F.fx&&FC.F.fx.praise){const d=defOf(id);FC.F.fx.praise(d.x,.6,d.z);}}
  catch(e){errToast(e);await FA().state().catch(()=>null);}finally{busy=false;FC.refreshVis(true);FC.pins();rerender();FC.chips();}},
 async pickAll(){if(busy)return;busy=true;try{const S=FS(),t=now();const ids=Object.keys(S.plots).filter(id=>id[0]=='b'&&S.plots[id].c&&FA().stage(S.plots[id],t)>=5);
   for(const id of ids){const r=await FA().harvest(id).catch(e=>{errToast(e);return null;});if(r&&r.got)Object.keys(r.got).forEach(c=>toast('h2c.got',{c:cname(c),n:N(r.got[c]),u:T('h2c.u.veg')},2000,CICO[c]||'basket'));}}
  finally{busy=false;FC.refreshVis(true);FC.pins();FC.chips();}},
 async plantFlow(id,crop,all){if(busy)return;busy=true;try{const s=slotOf(id);FC.toPlot(id);
   if(s.kind=='rice'&&(await FC.mg('plant',id)).aborted)return;
   let r;if(all){r=await FA().plantAll(crop);}else r=await FA().plant(id,crop);
   const p=FA().plot(id);if(p&&p.r!=null&&U())toast('h2c.planted',{c:cname(crop),t:U().thClock(p.r)},2600,'sprout');FC.afterXp(r);
   FC.refreshVis(true);
   if(s.kind=='rice'){const ids=all&&r.plots?r.plots.filter(x=>/^p/.test(x)):[id];const pp=FA().plot(id);if(pp&&evOpen(pp,'water')){if((await FC.mg('water',id)).aborted)return;for(const x of ids){try{await FA().care(x,'water');}catch(e){if(e.net)throw e;}}}}
   else{if(s.kind=='veg'&&UI.waterAll&&hasTool('can2')){await FA().care('all','water').catch(e=>{if(e.net)throw e;});}else{const pp=FA().plot(id);if(pp&&evOpen(pp,'water'))await FA().care(id,'water').catch(e=>{if(e.net)throw e;});}}
   await FA().state().catch(()=>null);}
  catch(e){errToast(e);await FA().state().catch(()=>null);}finally{busy=false;FC.refreshVis(true);FC.pins();rerender();FC.chips();}},
 async unlockFlow(what){const S=FS(),nx=S.farm&&S.farm.next&&S.farm.next[what];if(!nx||!U())return;if(nx.lv>sk()){if(f2on())G.toast(T('h2c.pin.unlockSub',{n:nx.lv,c:N(nx.cost)}),2400,'lock');else G.toast(T('h2.skillShort',{n:nx.lv}),2200,'lock');return;}
  U().confirm({title:T('h2c.cfUnlock'),icon:what=='paddy'?'rice':'sprout',rows:[[T('h2c.cfWhat'),T('h2c.job.'+(what=='paddy'||what=='field'||what=='orchard'?what:'bed'))],[T('h2c.cfPrice'),U().coin(nx.cost)]],note:T('h2c.cfNote'),
   onOk:async ctrl=>{try{await FA().unlock(what);ctrl.close();toast('h2c.unlocked',null,2000,'check');await FA().state();}catch(e){ctrl.close();errToast(e);}FC.refreshVis(true);FC.pins();}});},
 afterXp(r){const x=r&&r.xp;if(x&&x.skn)toast('h2c.lv',{n:FS().me&&FS().me.sk?FS().me.sk.lv:''},2600,'rice');FC.chips();},
 tryDeco(id){const F=FC.F;if(!F||!F.deco)return;const sl=slotFor(id);if(!sl)return;closeAll();F.deco.ghost(id,sl);FC._gh=1;FC.camTo(F.camFor(sl)||F.cams.home);clearTimeout(FC._gt);FC._gt=setTimeout(()=>{FC._gh=0;if(FC.F){FC.F.deco.ghost(null);FC.camTo(FC.base());}},4500);},
 /* ---------- เฟรม/อินพุต ---------- */
 /* v8e: high camera: the finger turns the view round the middle of the picture; the angle goes into the camera as well before the scene moves it by itself */
 turned(c){const x=c.pos[0]-c.look[0],z=c.pos[2]-c.look[2],a=FC.va||0,k=Math.cos(a),s=Math.sin(a);return a?[x*k+z*s,z*k-x*s]:[x,z];},
 /* v8d: before the scene moves its camera by itself (a plot, a job), the way the camera has followed so far goes into the camera, so nothing jumps */
 inPic(v){const s=spw(v),N=FC.nav,b=FC.base(v);if(!N||!N.ready||!b)return s;const c=FC._ic||(FC._ic=new THREE.PerspectiveCamera(40,1,.1,300)),V=new THREE.Vector3(),q=(x,z)=>{V.set(x,.8,z).project(c);return Math.abs(V.x)<.8&&Math.abs(V.y)<.75;};c.fov=b.fov;c.aspect=K.W/K.H;c.position.set(b.pos[0],b.pos[1],b.pos[2]);c.lookAt(b.look[0],b.look[1],b.look[2]);c.updateProjectionMatrix();c.updateMatrixWorld();
  for(let r=0;r<3;r+=.2)for(let i=0;i<(r?20:1);i++){const x=s[0]+Math.sin(i*.314)*r,z=s[1]+Math.cos(i*.314)*r;let ok=q(x,z)&&N.free(x,z,.24)&&FARMB.walk(x,z)&&!FC.F.plots.concat(FC.F.beds).some(p=>Math.abs(x-p.x)<p.w/2+.03&&Math.abs(z-p.z)<p.d/2+.03);if(ok&&r&&N.plan){const R=N.plan(s[0],s[1],x,z,.2);ok=!!(R&&R.ok&&R.reach);}if(ok)return [x,z,s[2]];}return s;},
 bake(){const c=FC.cam,W=K.MV&&K.MV.way;if(!c||!FC.pan&&!FC.pz&&!FC.va&&!FC.tq||!(FC.camT||FC.mgP||FC._gh||W&&W.own))return;const O=FC.turned(c);c.pos=c.pos.slice();c.look=c.look.slice();c.pos[0]=c.look[0]+O[0]+FC.pan;c.pos[2]=c.look[2]+O[1]+(FC.pz||0);c.look[0]+=FC.pan;c.look[2]+=FC.pz||0;FC.pan=0;FC.pz=0;FC.va=0;FC.tq=0;},
 /* the high camera follows: he stays in the middle part of the picture while he walks, and always in the picture */
 follow(rd){const p=FC.A.player,cam=FC.st&&FC.st.cam,W=K.MV&&K.MV.way;if(!p||!cam||FC.camT||FC.mgP||FC._gh||W&&W.own||G.FMG&&G.FMG.active()||FC.focusId&&FC.sheetOpen()||K.CAM3&&K.CAM3.on())return;
  cam.updateMatrixWorld();const go=FC.walking(),v=FC._fv||(FC._fv=new THREE.Vector3()),c=FC.cam;v.set(p.position.x,.9,p.position.z).applyMatrix4(cam.matrixWorldInverse);const D=-v.z;if(D<.5)return;const hh=D*Math.tan(cam.fov*Math.PI/360),hw=hh*cam.aspect,X=v.x/hw,Y=v.y/hh;
  const by=go&&K.CAM3&&K.CAM3.driving(),tn=!!(FC.va||FC.tq),lx=by?.45:tn?.7:go?.84:.95,y0=by?-.5:tn?-.7:go?-.78:-.9,y1=by?.32:tn?.7:go?.8:.9,ex=X>lx?X-lx:X<-lx?X+lx:0,ey=Y>y1?Y-y1:Y<y0?Y-y0:0;if(!ex&&!ey)return;
  const O=FC.turned(c),dx=-O[0],dy=c.look[1]-c.pos[1],dz=-O[1],n=Math.hypot(dx,dz)||1,fx=dx/n,fz=dz/n,sp=Math.max(.3,-dy/Math.hypot(n,dy)),k=Math.min(1,rd*3.2),a=ex*hw*k,b=ey*hh/sp*k;FC.pan+=-fz*a+fx*b;FC.pz=(FC.pz||0)+fx*a+fz*b;},
 frame(d,rd){rd=rd||d;if(!FC.st||!FC.cam)return;if(FC.mgP&&FC.mgP.st!==FC.st)FC.mgP=null;   /* FARM35: ท่ามินิเกมค้างจากฉากก่อน (ออกฉากระหว่างเดินไปแปลง) → ทิ้ง */
  FC.bake();if(FC.mgP){FC.camT=null;FC.pan=0;FC.pz=0;FC.poseFrame(rd);}const c=FC.cam,tg=FC.camT,cam=FC.st.cam;
  if(tg){const k=Math.min(1,rd*3.2);for(let i=0;i<3;i++){c.pos[i]+=(tg.pos[i]-c.pos[i])*k;c.look[i]+=(tg.look[i]-c.look[i])*k;}c.fov+=(tg.fov-c.fov)*k;
   if(Math.abs(tg.pos[0]-c.pos[0])+Math.abs(tg.pos[1]-c.pos[1])+Math.abs(tg.pos[2]-c.pos[2])<.03){const cb=tg.cb;FC.camT=null;cb&&cb();}}
  FC.follow(rd);{const q=FC.tq||0;if(q){const a=Math.abs(q)<.0005?q:q*Math.min(1,rd*13);FC.tq=q-a;FC.va=(FC.va||0)+a;const P=FC.A.player&&FC.A.player.position;if(P){const x=c.look[0]+FC.pan-P.x,z=c.look[2]+(FC.pz||0)-P.z,k=Math.cos(a),s=Math.sin(a);FC.pan+=x*k+z*s-x;FC.pz=(FC.pz||0)+z*k-x*s-z;}}}const px=FC.pan,pz=FC.pz||0,O=FC.turned(c);cam.position.set(c.look[0]+O[0]+px,c.pos[1],c.look[2]+O[1]+pz);if(Math.abs(cam.fov-c.fov)>.01){cam.fov=c.fov;cam.updateProjectionMatrix();}cam.lookAt(c.look[0]+px,c.look[1],c.look[2]+pz);
  const p=FC.A.player,w=FC.walk;
  if(K.MAP3){const live=K.CAM3&&K.CAM3.live()&&p;K.MAP3.shadow(FC.st,live?p.position.x:c.look[0]+FC.pan,live?p.position.z:c.look[2]+(FC.pz||0));}   /* MAP3: กรอบเงาตามจุดที่กล้องมอง (หรือผู้เล่นในมุมหลังตัว/สายตา) */
  if(p&&FC.nav){const pa=FC.nav.bind('player',p);pa.anchored=!!FC.mgP;if(!w&&pa.path)FC.nav.stop(pa);if(!FC.mgP){const ev=FC.nav.update(pa,rd);if(w&&ev){FC.walk=null;K.play(p,'Idle');}if(K.CAM3&&K.CAM3.walkAnim)K.CAM3.walkAnim(p,rd,!!FC.walk);if(K.MAP3)K.MAP3.pace(FC.nav,pa,p,rd,!!FC.walk);}}   /* FIX31: ติดชน = ท่ายืน · MAP3: เดินไกล = วิ่งเอง */   /* COLL: มินิเกม = ท่าทางคุมตำแหน่งเอง (ไม่ชน) */
  else if(p&&w&&!FC.mgP){const dx=w.x-p.position.x,dz=w.z-p.position.z,dd=Math.hypot(dx,dz);
   if(dd<.08){FC.walk=null;K.play(p,'Idle');}else{const sp=Math.min(dd,2.3*rd);p.position.x+=dx/dd*sp;p.position.z+=dz/dd*sp;const ry=Math.atan2(dx,dz);let dr=((ry-p.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;p.rotation.y+=dr*Math.min(1,rd*10);
    if(p.userData.blob!=null)K.setBlob(p.userData.blob,p.position.x,0,p.position.z,p.userData.h*.55,FC.st);}}
  /* CAM3: มุมหลังไหล่/สายตา คุมกล้องต่อจากมุมสูง — พักเมื่อมินิเกม (§18 กล้องผูกลำตัว) / แผ่นแปลงเปิด (กล้องเข้าแปลง) / ลองวางของแต่งบ้าน */
  if(p&&K.CAM3)K.CAM3.frame({st:FC.st,p,nav:FC.nav,agent:FC.nav?FC.nav.bind('player',p):null,rd,fov:c.fov,active:!FC.mgP&&!(G.FMG&&G.FMG.active())&&!(FC.focusId&&FC.sheetOpen())&&!FC._gh,hf:()=>0,ok:FC.F&&FC.F.ok,stopWalk:()=>{FC.walk=null;},
   onMove:()=>{if(p.userData.blob!=null)K.setBlob(p.userData.blob,p.position.x,0,p.position.z,p.userData.h*.55,FC.st);}});
  FC.acc+=rd;if(FC.acc>=1){FC.acc=0;if(!FC.mgP&&(!G.FMG||!G.FMG.active()))FC.tick();}
  FC.yaiFrame(rd);if(G.FMG)G.FMG.frame(rd);},
 groundTap(x,y){const r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2(x/K.W*2-1,1-y/K.H*2),FC.st.cam);const o=r.ray.origin,d=r.ray.direction;if(d.y>-.01)return false;const at=h=>[o.x+d.x*(h-o.y)/d.y,o.z+d.z*(h-o.y)/d.y],a=at(0),b=at(.12);return FARMB.walk(a[0],a[1])&&!FC.F.pick(a[0],a[1])&&!FC.F.pick(b[0],b[1])&&!(K.CAM3&&K.CAM3.figure(x,y));},   /* v9: free ground under the finger? */
 walking(){return !FC.mgP&&!(G.FMG&&G.FMG.active())&&(!!FC.walk||!!(K.CAM3&&K.CAM3.driving()));},   /* §23 */
 drag(dx,dy,ph,e){if(G.FMG&&G.FMG.active())return;if(K.CAM3&&K.CAM3.drag(dx,dy,ph,e))return;   /* CAM3: ลาก = เดิน/เลี้ยว */
  if(ph=='move'&&!FC.mgP&&!FC.camT)FC.tq=(FC.tq||0)-dx*.006;},
 tap(x,y){if(!FC.st||(G.FMG&&G.FMG.active()))return;const TT=THREE,ray=new TT.Raycaster();ray.setFromCamera(new TT.Vector2(x/K.W*2-1,-(y/K.H)*2+1),FC.st.cam);const o=ray.ray.origin,dir=ray.ray.direction;if(dir.y>-.01)return;
  for(const yy of [.12,0]){const pt=o.clone().addScaledVector(dir,(yy-o.y)/dir.y),hit=FC.F.pick(pt.x,pt.z);
   if(hit&&(hit.kind=='field'||hit.kind=='orchard')){const S=FS(),nk=hit.kind;if(!FA().plot(hit.id)){if(S.farm&&(S.farm.own[nk]||0)===hit.i&&S.farm.next&&S.farm.next[nk])FC.unlockFlow(nk);else if(S.farm&&S.farm.next&&S.farm.next[nk])G.toast(T('h2c.pin.unlockSub',{n:S.farm.next[nk].lv,c:N(S.farm.next[nk].cost)}),2200,'lock');return;}
    FC.act('fplot',hit.id);return;}   /* F1: แตะแปลงไร่/สวน = เดินไปที่แปลง + เปิดแผ่นปลูก/เก็บ */
   if(hit){const id=sid(hit.kind,hit.i);const p=FA().plot(id);
    if(!p){const S=FS(),nk=hit.kind=='rice'?'paddy':'bed';if(S.farm&&S.farm.own[nk]===hit.i)FC.unlockFlow(nk);else if(S.farm&&S.farm.next&&S.farm.next[nk])G.toast(f2on()?T('h2c.pin.unlockSub',{n:S.farm.next[nk].lv,c:N(S.farm.next[nk].cost)}):T('h2c.pin.lock',{n:S.farm.next[nk].lv}),f2on()?2200:1600,'lock');return;}
    FC.act('fplot',id);return;}}
  const pt=o.clone().addScaledVector(dir,-o.y/dir.y);if(FC.nav||FC.F.ok(pt.x,pt.z))FC.walkTo(pt.x,pt.z,1);},
 act(k,arg){
  if(k=='fplot'){const p=FA().plot(arg);if(!p)return true;FC.toPlot(arg);const t=now();if(p.c&&FA().stage(p,t)>=5){if(slotOf(arg).kind=='veg'){FC.harvestFlow(arg);return true;}}CTRL.openPlot(arg);return true;}
  if(k=='fev'){const i=arg.lastIndexOf(':');FC.toPlot(arg.slice(0,i));FC.careFlow(arg.slice(0,i),arg.slice(i+1));return true;}
  if(k=='fpick'){FC.pickAll();return true;}
  if(k=='funlock'){FC.unlockFlow(arg);return true;}
  if(k=='fyai'){if(FC.A.yai&&!FC.yw){const a=FC.A.player,y=FC.A.yai;if(!(K.MV&&K.MV.on&&a&&!FC.walk&&Math.hypot(a.position.x-y.position.x,a.position.z-y.position.z)<4.5&&K.MV.greet(a,y)))K.once(y,'Wave','Idle');}CTRL.openQuests();return true;}
  if(k=='fstall'){CTRL.openMarket();return true;}
  if(k=='fdeco'){CTRL.openDeco();return true;}
  if(k=='fbarn'){CTRL.openJob();return true;}
  if(k=='hub-up'||k=='village-exit'){A['farm-back']();return true;}
  if(k=='map'){G.go('map',{label:['ป้ายรถ','ticket','ทุ่งนา → ชุมทาง']});return true;}
  if(k=='wave'){if(FC.A.player)K.once(FC.A.player,'Wave','Idle');return true;}
  return false;}};
/* ข้อมูลเปลี่ยน (heal/คำตอบจากที่อื่น) → ภาพ/หมุดตาม */
document.addEventListener('h2-healed',()=>{if(FC.st){FC.refreshVis(true);FC.pins();FC.chips();}rerender();});
window.addEventListener('resize',()=>{if(!FC.st)return;setTimeout(()=>{FC.place();if(G.FMG&&G.FMG.active())return;if(FC.focusId&&FC.sheetOpen())FC.focus();else FC.camTo(FC.base());},140);});   /* เปลี่ยนขนาด/หมุนจอ: วัดช่องใหม่ */
document.addEventListener('h1-lang',()=>{if(FC.st&&!(G.FMG&&G.FMG.active())){FC.hud();FC.pins();}rerender();});   /* เปลี่ยนภาษากลางฉาก */
})();
