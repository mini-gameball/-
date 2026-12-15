/* H2-U — UI อาชีพชาวนา + ชิ้นส่วนเงิน 2 ชั้น (ไฟล์ใหม่ · ฮับ P2 เดิมยังไม่ถูกแตะ)
   หน้าที่: ตัวช่วยร่วม (เหรียญ 2 สกุล · ป้ายที่มา · ไม่เสื่อม/แถบทนทาน · ป้ายล็อกนับถอยหลัง · แผ่น · กล่องยืนยัน · นาฬิกาเซิร์ฟเวอร์)
            + ตัวเรนเดอร์หน้าจอ H2 ทุกจอจาก "view-model" (ตัวเลข/ราคา/สิทธิ์/เวลาทุกตัวมาจากเซิร์ฟเวอร์ผ่าน G.farm / G.money — ไฟล์นี้ไม่คิดเอง)
   ใช้: G.H2UI.open('plot', vm) → แผ่นล่าง (G.sheet) · G.H2UI.html('market', vm) → สตริง HTML (ทดสอบ/เกมดีด) · G.H2UI.hudCoins() → ป้ายเหรียญ 2 สกุลของ HUD
   ปุ่มของหน้า H2 ส่งการกระทำด้วย data-act ตามตารางล่าง (H2-C ลงทะเบียนใน G.UIACT) · ไม่เรียกฉาก/Firebase ตรง
   ── ชื่อการกระทำ ──
   plot-harvest:id  plot-plant:id  plot-all  plot-tool:id | seed:crop  plant-go  plant-water | quest-claim:k  quest-go:k  quest-swap  quest-close
   mk-qty:crop:±1  mk-sell  mk-book | tool-buy:id | deco-buy:id  deco-try:id  deco-col:id | mg-skip | unlock:id  repair:id  inv-tab:k  inv-use:id | h2x:buy|sell (แลกเหรียญ → exchange.js)
   ── view-model (ทุกฟิลด์จากเซิร์ฟเวอร์) ──
   plot  {name, cropName, cropIco, st:'ripe'|'grow'|'young'|'empty', pct, cycleH, readyAt(ms เซิร์ฟเวอร์), care:[{k:'water'|'weed'|'bird',done}], est, barn:{n,max}, plantAll:{lock,lv}}
   plant {slot, backAt(ms), seeds:[{k,name,ico,hours,cost,yield,ask,hot,lock:{lv}|null,sel}], waterAll}
   yai   {leftSec, quests:[{k,lvl:'e'|'m'|'h',ico,title,sub,pct,reward,done,got,go:{ico,t}}], bonus, stamps:{n,max}, swapLeft, kid}
   market{capLeft,capMax,hot:[{ico,name}],rows:[{k,ico,name,have,price,pct,fresh:'fresh'|'old'|'text',freshTxt,hold,qty,sum,hot}],total,capFull}
   joblv {lv,title,xp,need,toNext,pct,path:[{lv,ico,txt,st}],tools:[{id,ico,name,st:'own'|'buy'|'lock',price,lv}],buy:{id,name,price,benefit}}
   plv   {lv,title,xp,need,toNext,pct,cap:{used,max},src:[{ico,text,tag,xp}],gates:[{ico,txt,lv,ok}],note}
   deco  {cols:[{name,sel,soon}],own,total,items:[{id,ico,name,tier:'c'|'r'|'u',price,st:'own'|'lock'|'play'|'buy',lv,tag,sel}],buy:{name,price}}
   eco   {village,stats:[{l,v,sub}],lagae:{name,daysLeft,pct,mine,done},tail,mkt,fund}
   mg    {ico,title,leftSec,pct,note,progress,skip,say:{who,text}}
   mgshop{c,m,unlimited(เงินเปิด=ซื้อไม่จำกัด · false=กติกาเดิมมีแล้วซื้อซ้ำไม่ได้),items:[{id,ico,name,tier,price,own,count(own[id].count),o,d,dmax,lockUntil,tone:'c'|'r'|'u'}],need:{label,short,cost}}
   gres  {ico,name,tier,o,inv:'marble'|'village',lockUntil,unlockCost,shop,dup,dmax,fx}
   inv   {tab,tabs:[{k,label,n}],rows:[{id,ico,name,o,d,dmax,fx,lockUntil,unlockCost,repairCost,using,usable}]} */
(function(){
'use strict';
const G=window.G=window.G||{};
if(G.H2UI)return;
const $=id=>document.getElementById(id);
const T=(k,p)=>G.T(k,p);
const N=n=>(n==null||isNaN(n))?'–':Number(n).toLocaleString('th-TH');
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* ---------- ไอคอนใหม่ (เส้นเดียว หัวมน ภาษาเดียวกับ icons.js · แพตช์ย้ายเข้า icons.js ภายหลัง — ตอนนี้ลงทะเบียนตอนโหลด) ---------- */
const NEWIC={
 bird:'<path d="M3 13c3-1 5-4 9-4 3 0 5 2 6 4l3 1-3 1c-1 3-4 5-8 5-3 0-5-1-7-3"/><path d="M9 9c0-3 2-5 4-6-1 2 0 4 1 6"/><circle cx="16" cy="11.5" r=".8"/>',
 can:'<path d="M5 10h10v9H5z"/><path d="M15 12l5-4"/><path d="M20 8l1.5-1M19.5 6.5l1-1.5M21.5 9.5l1.5-.5"/><path d="M7 10V8a3 3 0 0 1 6 0v2"/>',
 weed:'<path d="M12 21V10"/><path d="M12 14c-3 0-5-2-6-5 3 0 5 2 6 5zM12 12c3 0 5-2 6-5-3 0-5 2-6 5z"/><path d="M8 21c0-2 1-3 2-4M16 21c0-2-1-3-2-4"/><path d="M4 21h16"/>',
 sickle:'<path d="M14 4c4 0 7 3 7 7-2-3-5-4-8-3"/><path d="M13 8l-8 8"/><path d="M5 16l-1.5 1.5a1.5 1.5 0 0 0 2 2L7 18"/>',
 scare:'<circle cx="12" cy="5" r="2.2"/><path d="M8.5 4.5h7"/><path d="M12 7.5V21"/><path d="M4 10h16"/><path d="M8 10l-1 6h10l-1-6"/>',
 barn:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/><path d="M9 14l6 6M15 14l-6 6"/>',
 tractor:'<circle cx="7" cy="16" r="4"/><circle cx="18" cy="17.5" r="2.5"/><path d="M11 16h4.5M7 12V7h5l2 5"/><path d="M14 12h4l1 3"/><path d="M4 7h3"/>',
 chili:'<path d="M6 18c6 1 12-3 13-10"/><path d="M6 18c-2 0-2-2 0-2 5 0 9-3 11-8"/><path d="M19 8c0-2-1-3-2-4"/>',
 tomato:'<circle cx="12" cy="13" r="7"/><path d="M9 6.5l3 2 3-2M12 8.5V5"/>',
 onion:'<path d="M9 21c-1-5-1-10 0-17M12 21c0-6 0-11 1-17M15 21c1-5 1-9 2-14"/><path d="M8 18h8"/>',
 leafy:'<path d="M12 21V11"/><path d="M12 11c-4 0-7-3-7-7 4 0 7 3 7 7zM12 13c4 0 7-3 7-7-4 0-7 3-7 7z"/><path d="M12 17c-2.5 0-4.5-1.5-5-3.5M12 17c2.5 0 4.5-1.5 5-3.5"/>',
 bean:'<path d="M5 4c2 6 6 12 14 16"/><path d="M8 4c2 5 5 10 11 13"/><circle cx="10" cy="9" r=".7"/><circle cx="13" cy="13" r=".7"/>',
 grass:'<path d="M12 21C12 13 10 7 7 3M12 21c0-7 2-12 5-16M12 21c-1-4-4-7-7-8M12 21c1-4 4-6 7-7"/>',
 papaya:'<path d="M12 4c4 0 6 5 6 10s-3 7-6 7-6-2-6-7 2-10 6-10z"/><path d="M12 4V2"/><path d="M10 12c1 1 3 1 4 0"/>',
 gift:'<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M4 13h16M12 9v11"/><path d="M12 9c-2-4-6-3-5-1 0 1 2 1 5 1zM12 9c2-4 6-3 5-1 0 1-2 1-5 1z"/>',
 chest:'<path d="M4 11a8 6 0 0 1 16 0z"/><rect x="4" y="11" width="16" height="9" rx="1.5"/><path d="M4 15h16"/><rect x="10.5" y="13.5" width="3" height="3.4" rx=".6"/>',
 swap:'<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
 up:'<path d="M12 19V5M6 11l6-6 6 6"/>',
 /* CAREERS-FARM: พืชไร่/สวน + เครื่องมือ f2 (เส้นเดียวหัวมนแบบเดียวกัน) */
 corn:'<path d="M12 21c-3-2-4-6-4-10 0-3 2-6 4-8 2 2 4 5 4 8 0 4-1 8-4 10z"/><path d="M12 5v14M9 9h6M9 13h6"/><path d="M8 18c-2-1-3-3-3-5M16 18c2-1 3-3 3-5"/>',
 peanut:'<path d="M9 3.5c-3 1.5-3 5 0 6.5s3 4 0 6c-1 1-1 3 1 4 3 1 6-1 6-4 0-2-1-3-2-4 1-1 2-2 2-4 0-3-4-6-7-4.5z"/><circle cx="11" cy="8" r=".7"/><circle cx="13.5" cy="16" r=".7"/>',
 cassava:'<path d="M5 19c-1-2 0-4 2-6l8-8c2-1 4 0 4 2 0 1-1 2-2 3l-8 8c-2 2-3 2-4 1z"/><path d="M8 14l2 2M11 11l2 2"/>',
 cane:'<path d="M8 21L10 4M13 21l1-17M17 21l-1-17"/><path d="M9 9h2M9.5 14h2M13.5 8h2M14 15h2"/><path d="M10 4c-2-1-4-1-5 0M14 4c2-1 4-1 5 0"/>',
 durian:'<circle cx="12" cy="13" r="7"/><path d="M12 6V3M8 8L6.5 6.5M16 8l1.5-1.5M5 13H3M19 13h2M7.5 18L6 19.5M16.5 18l1.5 1.5"/><path d="M9 11l1.5 1.5M13 14l1.5 1.5M9 15l1 1"/>',
 banana:'<path d="M5 6c1 8 6 13 14 12-1 1-3 2-5 2-6 0-10-5-9-14z"/><path d="M6 6L5 4"/>',
 mango:'<path d="M12 4c5 0 8 4 7 9s-5 8-9 7-6-5-5-9c1-3 3-7 7-7z"/><path d="M12 4c0-1 1-2 2-2"/>',
 cup:'<path d="M6 8h12l-1.5 11h-9z"/><path d="M6 8c0-2 12-2 12 0"/><path d="M9 12h6"/>',
 pole:'<path d="M4 20L16 6"/><path d="M16 6c1-2 3-3 5-2-1 2-2 3-4 3"/><path d="M14 8l-3-1M18 4l1 3"/>',
 oxcart:'<circle cx="7" cy="17" r="3"/><circle cx="17" cy="17" r="3"/><path d="M3 12h18l-2 3H5zM6 12V7M18 12V7M12 12V8"/>',
 bucket:'<path d="M5 8h14l-2 12H7z"/><path d="M5 8c0-3 14-3 14 0"/><path d="M8 4c0-2 8-2 8 0"/>'};
if(window.ICONS)for(const k in NEWIC)if(!window.ICONS[k])window.ICONS[k]=NEWIC[k];
const ic=(n,s)=>window.ic(n,s);
/* ---------- นาฬิกาเซิร์ฟเวอร์: เวลาแสดงผล = serverNow + (performance.now() − t ที่ได้คำตอบ) · ไม่ใช้ Date.now() ตัดสินอะไร ---------- */
let CK={off:0,ok:false};
const now=()=>CK.ok?CK.off+performance.now():null;
const sync=(serverNow)=>{if(typeof serverNow=='number'&&isFinite(serverNow)){CK.off=serverNow-performance.now();CK.ok=true;}};
const pad=n=>(n<10?'0':'')+n;
const fmtDur=(sec,withSec)=>{sec=Math.max(0,sec);if(withSec){sec=Math.floor(sec);return pad(Math.floor(sec/3600))+':'+pad(Math.floor(sec%3600/60))+':'+pad(sec%60);}const tm=Math.ceil(sec/60);return Math.floor(tm/60)+':'+pad(tm%60);};   /* นาทีปัดขึ้น: เหลือ 17:41:30 แสดง 17:42 (ไม่บอกเวลาน้อยกว่าจริง) */
const fmtDays=sec=>{const m=Math.ceil(Math.max(0,sec)/60),h=Math.floor(m/60);return h>=48?T('h2c.tick.d',{d:Math.floor(h/24),h:h%24}):Math.floor(m/60)+':'+pad(m%60);};   /* CAREERS-FARM: ≥ 48 ชม. แสดงเป็นวัน (ทุเรียน 7 วัน) */
const thClock=(ms)=>{const t=new Date(ms+7*3600e3);return pad(t.getUTCHours())+':'+pad(t.getUTCMinutes());};   /* แสดงนาฬิกาไทย (UTC+7) ของเวลาเซิร์ฟเวอร์ */
const remain=(until)=>{const n=now();return n==null?null:Math.max(0,(until-n)/1000);};
setInterval(()=>{const els=document.querySelectorAll('[data-until]');if(!els.length)return;
 els.forEach(e=>{const r=remain(+e.dataset.until);if(r==null)return;const fmt=e.dataset.fmt||'hms',lab=e.querySelector('.tx');
  const txt=r<=0?T('h2.ready'):(fmt=='hmd'?fmtDays(r):fmt=='hm'?fmtDur(r):fmtDur(r,true));if(lab&&lab.textContent!==txt)lab.textContent=txt;
  if(r<=0&&!e.dataset.zero){e.dataset.zero=1;try{document.dispatchEvent(new CustomEvent('h2-tick-zero',{detail:e.dataset.id||null}));}catch(x){}}});},1000);
/* ---------- ชิ้นส่วน ---------- */
const coin=(n,cls)=>'<span class="h2rw '+(cls||'')+'"><span class="h2coin">'+ic('coin',14)+'</span>'+(n==null?'':N(n))+'</span>';
const mcoin=(n,cls)=>'<span class="h2rw '+(cls||'')+'"><span class="h2coin mc">'+ic('marble',14)+'</span>'+(n==null?'':N(n))+'</span>';
const cur=(c,n)=>c=='m'?mcoin(n):coin(n);
const ORG={gacha:['g','chest','h2.o.gacha'],shop:['s','stall','h2.o.shop'],reward:['w','stamp','h2.o.reward']};
const origin=o=>{const r=ORG[o]||ORG.shop;return '<span class="h2origin '+r[0]+'">'+ic(r[1],11)+T(r[2])+'</span>';};
const forever=()=>'<span class="h2forever">'+ic('check',11)+T('h2.forever')+'</span>';
const dur=(d,x,fx)=>{const p=x?Math.max(0,Math.min(100,d/x*100)):0;return '<span class="h2dur'+(p<30?' low':'')+'" aria-label="'+T(fx?'h2.fxPower':'h2.durab')+' '+d+'/'+x+'"><i><b style="width:'+p.toFixed(0)+'%"></b></i>'+d+'/'+x+'</span>';};
const lockT=(until,id)=>'<span class="h2lockt" data-until="'+until+'" data-id="'+E(id||'')+'">'+ic('sand',12)+'<span class="tx">'+(remain(until)==null?'–':fmtDur(remain(until),true))+'</span></span>';
const tg=(txt,cls,icon)=>'<span class="h2tg '+(cls||'')+'">'+(icon?ic(icon,12):'')+txt+'</span>';
const chip=(txt,act,st)=>'<span class="chip '+(st||'')+'" data-act="'+act+'">'+txt+'</span>';
const bar=(p,st)=>'<div class="h2bar"'+(st?' style="'+st+'"':'')+'><i style="width:'+Math.max(0,Math.min(100,p||0)).toFixed(0)+'%"></i></div>';
/* ช่องไอคอนของชิ้น: ส่ง id มาด้วย = ใช้รูปจริงจาก atlas (ui/item_art.js · GACHAART) · ภาพยังไม่มา = ไอคอนเดิม + data-aid ให้ G.ART.patch ใส่รูปทับในที่
   โหลดไฟล์รูปเฉพาะตอนวาดหน้าที่มีของ (ร้านของแต่งบ้าน · ผลหีบ · คลัง · ร้านลูกแก้ว) ไม่อยู่ในโหลดแรก */
const ART_JS=(()=>{try{return new URL('item_art.js',document.currentScript&&document.currentScript.src||location.href).href;}catch(e){return 'ui/item_art.js';}})();
let artP=null;
const artWant=()=>{if(artP)return artP;const js=G.ART?Promise.resolve():(G.L&&G.L.script?G.L.script(ART_JS):Promise.reject());artP=js.then(()=>G.ART?G.ART.load():false).catch(()=>false).then(v=>{if(!v)setTimeout(()=>{artP=null;},30000);return v;});return artP;};
const ci=(ico,cls,s,id)=>{if(!id)return '<div class="h2ci '+(cls||'')+'">'+ic(ico,s||22)+'</div>';const A=G.ART&&G.ART.has&&G.ART.has(id);if(!A)artWant();
 return '<div class="h2ci '+(cls||'')+(A?' has-art'+(G.ART.full(id)?' art-full':''):'')+'" data-aid="'+E(id)+'">'+ic(ico,s||22)+(A?G.ART.html(id):'')+'</div>';};
const tkx=(text,icon,cls,sub,act)=>window.tk(text,icon,cls,sub,act);
const rbx=(icon,label,st,tag,act)=>window.rb(icon,label,st,'',tag,act);
/* ---------- แผ่น: ใช้ G.sheet ของฮับ · ไม่มี (เกมดีด) = แผ่นสำรองในตัว ---------- */
const SH={own:[],
 open(id,html,o){o=o||{};if(G.sheet&&G.sheet.open){const el=G.sheet.open(id,'<div class="h2v">'+html+'</div>',{title:o.title,icon:o.icon,onClose:o.onClose});return el;}
  let L=$('h2layer');if(!L){L=document.createElement('div');L.id='h2layer';L.className='h2layer';document.body.appendChild(L);}
  const dim=document.createElement('div');dim.className='h2sdim';const el=document.createElement('div');el.className='h2sh plate';el.dataset.sheet=id;
  el.innerHTML='<div class="grab"></div><div class="h2row sb shead"><div class="h2row" style="min-width:0"><span style="color:#ecd28a">'+ic(o.icon||'bell',26)+'</span><span class="h1 h2ttl">'+E(o.title||'')+'</span></div>'+
   window.rb('close','','','','','').replace('class="rb"','class="rb" data-h2sh="x" style="width:40px;height:40px"')+'</div><div class="sbody"><div class="h2v">'+html+'</div></div>';
  L.appendChild(dim);L.appendChild(el);const close=()=>SH.close(id);dim.addEventListener('pointerup',close);el.querySelector('[data-h2sh]').addEventListener('click',close);
  requestAnimationFrame(()=>{el.classList.add('on');dim.classList.add('on');});SH.own.push({id,el,dim,onClose:o.onClose});return el;},
 set(id,html,title){if(G.sheet&&G.sheet.set&&G.sheet.stack.some(s=>s.id==id)){G.sheet.set(id,'<div class="h2v">'+html+'</div>',title);return;}
  const s=SH.own.find(x=>x.id==id);if(!s)return;const b=s.el.querySelector('.sbody'),sc=b.scrollTop;b.innerHTML='<div class="h2v">'+html+'</div>';b.scrollTop=sc;if(title)s.el.querySelector('.h2ttl').textContent=title;},
 close(id){if(G.sheet&&G.sheet.stack&&G.sheet.stack.some(s=>s.id==id)){while(G.sheet.top()&&G.sheet.top().id!=id)G.sheet.close();G.sheet.close();return;}
  const i=SH.own.findIndex(x=>x.id==id);if(i<0)return;const s=SH.own.splice(i,1)[0];s.el.classList.remove('on');s.dim.classList.remove('on');setTimeout(()=>{s.el.remove();s.dim.remove();},230);s.onClose&&s.onClose();},
 isOpen(id){return (G.sheet&&G.sheet.stack&&G.sheet.stack.some(s=>s.id==id))||SH.own.some(x=>x.id==id);}};
/* ---------- กล่องยืนยันกลางจอ (ใช้ทั้งแลกเหรียญ ปลดล็อกทันที จ่ายเหรียญ) ----------
   o: {title, icon, rows:[[label, valueHtml]], note, ok:{text,icon}, cancel, onOk(ctrl), onCancel()} → ctrl {lock(bool,txt), close(), el}
   กดยืนยันแล้ว = ปุ่มล็อกจนเรียก ctrl.lock(false) หรือ ctrl.close() (กันกดซ้ำระหว่างรอเซิร์ฟเวอร์) */
function confirm(o){
 let host=$('sheets')||$('h2layer');if(!host){host=document.createElement('div');host.id='h2layer';host.className='h2layer';document.body.appendChild(host);}
 const w=document.createElement('div');w.className='h2cfw';w.style.cssText='position:absolute;inset:0;z-index:3;pointer-events:none';
 w.innerHTML='<div class="h2scrim"></div><div class="h2dlgw"><div class="h2dlg plate" role="dialog" aria-modal="true"><div class="h2row" style="color:#ffe7a8;gap:8px">'+ic(o.icon||'swap',24)+'<span class="h1">'+E(o.title)+'</span></div>'+
  '<div class="h2paper">'+o.rows.map(r=>'<div><span>'+r[0]+'</span><b>'+r[1]+'</b></div>').join('')+'</div>'+(o.note?'<div class="t" style="font-size:11px;margin-top:9px;line-height:1.45">'+o.note+'</div>':'')+
  '<div class="btns"><span class="chip" data-cf="no">'+E(o.cancel||T('h2.cancel'))+'</span>'+tkx(E(o.ok&&o.ok.text||T('h2.confirm')),o.ok&&o.ok.icon||'check','sm','').replace('class="tkw','data-cf="ok" class="tkw')+'</div></div></div>';
 host.appendChild(w);const dlg=w.querySelector('.h2dlg'),scrim=w.querySelector('.h2scrim');let locked=false,done=false;
 requestAnimationFrame(()=>{scrim.classList.add('on');dlg.classList.add('on');});
 const ctrl={el:w,
  lock(v,txt){locked=!!v;const t=w.querySelector('.tkw[data-cf="ok"]'),c=w.querySelector('.chip[data-cf="no"]');if(!t)return;t.classList.toggle('wait',locked);c.classList.toggle('wait',locked);
   const tx=t.querySelector('.tx');if(tx){if(locked){t._tx=tx.textContent;tx.textContent=txt||T('h2.waiting');}else if(t._tx)tx.textContent=t._tx;}},
  close(){if(done)return;done=true;scrim.classList.remove('on');dlg.classList.remove('on');setTimeout(()=>w.remove(),200);}};
 w.style.pointerEvents='none';
 w.addEventListener('click',e=>{const b=e.target.closest('[data-cf]');if(!b&&e.target===scrim&&!locked){ctrl.close();o.onCancel&&o.onCancel();return;}if(!b||locked)return;
  if(b.dataset.cf=='no'){ctrl.close();o.onCancel&&o.onCancel();}else{ctrl.lock(true);o.onOk&&o.onOk(ctrl);}});
 return ctrl;}
/* ---------- HUD: เหรียญ 2 สกุล · แตะป้ายใดก็ได้ = หน้าต่างแลก (ไม่มีปุ่ม "+") ----------
   รับค่าจาก G.money.bal() = {c, m} (null = ยังไม่รู้) · ซ่อนสกุลลูกแก้วเมื่อสวิตช์ money ปิด (G.money.on()==false = พฤติกรรม 5.26 เดิม) */
function hudCoins(){
 const M=G.money,b=M&&M.bal?M.bal():{c:G.acct&&G.acct.coins,m:null},on=!!(M&&M.on&&M.on());
 const cc=b.c==null?'–':N(b.c),mm=b.m==null?'–':N(b.m);
 return '<div class="h2hc" id="h2hc"><div class="pill'+(b.c==null?' dim':'')+'" id="hudCoinP" data-act="h2x:buy" role="button" aria-label="'+T('h2.cMain')+' '+cc+'" title="'+T('h2.cMain')+'">'+ic('coin',18)+'<span id="hudCoin">'+cc+'</span></div>'+
  (on?'<div class="pill mc'+(b.m==null?' dim':'')+'" id="hudMcP" data-act="h2x:sell" role="button" aria-label="'+T('h2.cMarble')+' '+mm+'" title="'+T('h2.cMarble')+'">'+ic('marble',16)+'<span id="hudMc">'+mm+'</span></div>':'')+'</div>';}
function hudCoinsUpdate(){const M=G.money,b=M&&M.bal?M.bal():null;if(!b)return;
 const c=$('hudCoin'),m=$('hudMc'),p=$('hudCoinP'),q=$('hudMcP');if(c)c.textContent=b.c==null?'–':N(b.c);if(p){p.classList.toggle('dim',b.c==null);p.setAttribute('aria-label',T('h2.cMain')+' '+(b.c==null?'–':N(b.c)));}
 if(m)m.textContent=b.m==null?'–':N(b.m);if(q){q.classList.toggle('dim',b.m==null);q.setAttribute('aria-label',T('h2.cMarble')+' '+(b.m==null?'–':N(b.m)));}
 const h=$('h2hc');if(h&&M.on&&!!q!==!!M.on()){const par=h.parentNode;if(par){par.innerHTML=hudCoins();}}}
document.addEventListener('h2-money',hudCoinsUpdate);
/* ---------- หน้าจอ ---------- */
const hdr=(title,icon)=>({title,icon});
const V={};
/* แผ่นแปลง (ทุ่ง) */
V.plot=vm=>{const st=vm.st,ripe=st=='ripe',emp=st=='empty',n=now(),rem=vm.readyAt!=null&&n!=null?Math.max(0,(vm.readyAt-n)/1000):null,tx=vm.tx||{};
 const stT=emp?T('h2.plot.empty'):ripe?T('h2.plot.ripe'):st=='young'?T('h2.plot.young'):T('h2.plot.grow');
 const done=(vm.care||[]).filter(c=>c.done).length;
 /* ไร่/สวน (vm.ext): นับถอยหลังเป็นวัน · ไม้ยืนต้นที่เก็บแล้ว = "เก็บได้อีกใน" (จากรอบ re ของเซิร์ฟเวอร์) */
 const wait=!ripe&&rem!=null?(vm.ext?'<div class="h2row" style="margin-top:7px;gap:6px;font-size:12px"><span>'+T(vm.regrow?'h2c.plot.regrow':'h2c.plot.first',{t:''}).trim()+'</span><span class="h2lockt" data-until="'+vm.readyAt+'" data-fmt="hmd">'+ic('sand',12)+'<span class="tx">'+fmtDays(rem)+'</span></span></div>':
  '<div class="h2lockt" data-until="'+vm.readyAt+'" data-fmt="hm" style="margin-top:7px">'+ic('sand',12)+'<span class="tx">'+T('h2.plot.readyIn',{t:fmtDur(rem)})+'</span></div>'):'';
 let h='';
 if(!emp)h+='<div class="h2row sb" style="margin-top:8px;font-size:12px;gap:8px"><span style="min-width:0">'+stT+' · '+T('h2.plot.cycle',{h:vm.cycleH})+'</span>'+tg((ripe?100:Math.min(99,vm.pct||0))+'%',ripe?'ok':'',ripe?'check':'')+'</div>'+bar(ripe?100:vm.pct)+wait+(vm.tree?'<div class="t" style="font-size:11px;margin-top:5px">'+T('h2c.plot.tree')+'</div>':'');
 else h+='<div class="t" style="margin-top:8px">'+(tx.hint||T('h2.plot.emptyHint'))+'</div>';
 if(!emp)h+='<div class="h2row sb" style="margin-top:12px;align-items:flex-end;gap:8px"><div style="min-width:0"><div class="t" style="font-size:11px">'+T('h2.plot.care',{n:done,m:(vm.care||[]).length})+'</div><div class="h2dots" style="margin-top:4px">'+(vm.care||[]).map(c=>'<b class="'+(c.done?'ok':'')+'" title="'+T('h2.care.'+c.k)+'">'+ic(c.k=='water'?'can':c.k=='weed'?'weed':'bird',13)+'</b>').join('')+'</div></div>'+
  '<div style="text-align:right"><div class="t" style="font-size:11px">'+T('h2.plot.est')+'</div><div class="h1" style="color:#ffe7a8">'+(tx.est?T('h2c.plot.est1',{n:N(vm.est),u:tx.est}):T('h2.plot.estN',{n:N(vm.est)}))+'</div></div>'+
  (vm.barn&&vm.barn.max>0?'<div style="text-align:right"><div class="t" style="font-size:11px">'+T('h2.plot.barn')+'</div><div class="h2s">'+N(vm.barn.n)+'/'+N(vm.barn.max)+'</div></div>':'')+'</div>';
 const pa=vm.plantAll;
 h+='<div class="h2row h2foot" style="gap:10px"><div style="flex:1;min-width:0">'+
  (ripe?tkx(tx.harvest||T('h2.plot.harvest'),'sickle','',T('h2.mg10'),'plot-harvest:'+vm.id):emp?tkx(tx.plant||T('h2.plot.plant'),'sprout','',T('h2.plot.pickSeed'),'plot-plant:'+vm.id):tkx(T('h2.plot.notYet'),'sand','wait',rem!=null?(vm.ext?fmtDays(rem):T('h2.plot.readyIn',{t:fmtDur(rem)})):''))+'</div>'+
  (pa===null?'':rbx('tractor',T('h2.plot.plantAll'),(pa||{}).lock?'lock':'',(pa||{}).lock?T('h2.skill',{n:pa.lv}):'','plot-all'))+'</div>';
 return {title:(vm.name||'')+(vm.cropName?' · '+vm.cropName:''),icon:vm.cropIco||'rice',html:h};};
/* ปลูกอะไรดี (สวน) */
V.plant=vm=>{const card=s=>{const lk=s.lock,cs=s.cost?(s.cost==1?T('h2.seedCost1'):T('h2.seedCost',{n:N(s.cost)})):T('h2.free');return '<div class="h2seed'+(s.sel?' sel':'')+(lk?' lock':'')+'"'+(lk?'':' data-act="seed:'+s.k+'"')+'>'+ci(s.ico,'',22)+'<div><b>'+E(s.name)+'</b><span class="sd">'+(lk?T('h2.skillShort',{n:lk.lv}):(s.durT?T('h2c.seedLineT',{t:s.durT,c:cs}):T('h2.seedLine',{h:s.hours,c:cs}))+'<br>'+T('h2.yield',{y:s.yield}))+'</span>'+(lk?'':'<span class="sd1">'+(s.durT?T('h2c.seedShortT',{t:s.durT,y:E(s.yield||'–'),c:cs}):T('h2.seedShort',{h:s.hours,y:E(s.yield||'–'),c:cs}))+'</span>')+'</div>'+
   (s.ask?'<i class="ask">'+T('h2.yaiAsks')+'</i>':'')+(s.hot?'<span class="corner">'+tg(T('h2.hot'),'hot')+'</span>':'')+(lk?'<span class="corner">'+tg(T('h2.skill',{n:lk.lv}),'','lock')+'</span>':'')+'</div>';};
 const sel=(vm.seeds||[]).find(s=>s.sel);
 return {title:vm.title||T('h2.plant.title',{n:vm.slot}),icon:'sprout',html:'<div class="t" style="margin:2px 0 10px">'+(vm.backAt!=null?T('h2.plant.back',{t:thClock(vm.backAt)}):'')+'</div><div class="h2g2">'+(vm.seeds||[]).map(card).join('')+'</div>'+
  '<div class="h2row h2foot" style="gap:10px"><div style="flex:1;min-width:0">'+(sel?tkx(T('h2.plant.go',{n:sel.name,c:sel.cost?N(sel.cost):T('h2.free')}),'sprout','',T('h2.plant.waterNow'),'plant-go'):tkx(T('h2.plant.pick'),'sprout','wait',''))+'</div>'+
  (vm.waterAll===null?'':rbx('can',T('h2.plant.waterAll'),vm.waterAll?'sel':'','','plant-water'))+'</div>'};};
/* ภารกิจยาย */
V.yai=vm=>{const L={e:T('h2.lvE'),m:T('h2.lvM'),h:T('h2.lvH')},r=vm.leftSec;
 const q=x=>'<div class="h2qc'+(x.done&&!x.got?' done':'')+(x.got?' got':'')+'"><span class="lv '+x.lvl+'">'+L[x.lvl]+'</span><div class="qi">'+ic(x.ico,22)+'</div><div class="qt"><b>'+E(x.title)+'</b><span>'+E(x.sub||'')+'</span>'+(x.done||x.got?'':bar(x.pct,'margin-top:4px;height:7px'))+'</div><div class="qr">'+
  (x.got?tg(T('h2.got'),'ok','check'):x.done?'<button class="h2mini gold" data-act="quest-claim:'+x.k+'">'+ic('check',16)+T('h2.claim')+' '+coin(x.reward)+'</button>':coin(x.reward)+'<button class="h2mini wood" data-act="quest-go:'+x.k+'">'+ic(x.go.ico,16)+E(x.go.t)+'</button>')+'</div></div>';
 const sp=vm.stamps||{n:0,max:7};
 return {title:T('h2.yai.title'),icon:'slate',html:'<div class="h2row" style="gap:10px;margin-top:6px"><div class="h2ci" style="background:#e7d6ae;color:#5a3a22;flex-basis:40px">'+ic('home',24)+'</div><div class="t" style="flex:1;min-width:0;font-size:12.5px;line-height:1.4">'+E(vm.say||T('h2.yai.say'))+'<br><span style="color:#ecd28a">'+(r!=null?T('h2.yai.left',{t:fmtDur(r)}):T('h2.yai.midnight'))+'</span></div></div>'+
  (vm.quests||[]).map(q).join('')+
  '<div class="h2row sb" style="margin-top:12px;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.25);border:1px dashed rgba(236,210,138,.45);gap:8px"><div style="min-width:0"><div class="h2s" style="color:#ffe7a8">'+T('h2.yai.all',{n:vm.bonus})+'</div><div class="t" style="font-size:10.5px">'+T('h2.yai.stampNote',{m:sp.max})+'</div></div>'+
  '<div class="h2stamps">'+Array.from({length:sp.max},(_,i)=>i<sp.n?'<i class="on">'+T('h2.yai.stamp')+'</i>':(i==sp.max-1?'<i>'+ic('gift',14)+'</i>':'<i></i>')).join('')+'</div></div>'+
  '<div class="h2row sb wrap" style="gap:10px;margin-top:12px">'+(vm.swapLeft>0?chip(ic('swap',16)+T('h2.yai.swap',{n:vm.swapLeft}),'quest-swap','') :chip(ic('swap',16)+T('h2.yai.swapNone'),'quest-swap','lock'))+'<div class="t" style="font-size:11px;flex:1;min-width:120px;text-align:right">'+T('h2.yai.free')+'</div></div>'+
  (vm.kid?'<div class="t" style="font-size:11px;margin-top:8px">'+T('h2.yai.kid')+'</div>':'')};};
/* ตลาด */
V.market=vm=>{const row=x=>'<div class="h2mrow">'+ci(x.ico,'',20)+'<div class="nm"><b>'+E(x.name)+(x.hot?' '+tg(T('h2.mk.short'),'hot'):'')+'</b><span class="sd">'+T('h2.mk.price',{p:x.price})+' <span class="'+(x.pct>=0?'h2up':'h2dn')+'">'+(x.pct>=0?'↑':'↓')+Math.abs(x.pct)+'%</span> · '+
  (x.hold?tg(T('h2.mk.hold',{n:x.hold})):x.fresh=='old'?tg(x.gd?T('job.wilt',{m:x.gd.m,o:x.gd.o}):T('h2.mk.old'),'old'):x.fresh=='fresh'?tg(x.gd?T('job.fresh',{h:x.gd.h}):T('h2.mk.fresh'),'ok'):E(x.freshTxt||''))+(x.q1?' '+tg(T('job.q1',{n:x.q1}),'ok','sparkle'):'')+'</span></div>'+
  '<div class="h2step"><button data-act="mk-qty:'+x.k+':-1" aria-label="−">−</button><b>'+N(x.qty)+'</b><button data-act="mk-qty:'+x.k+':1" aria-label="+">+</button></div><div class="sum">'+coin(x.sum)+'</div></div>';
 const capP=vm.capMax?100-vm.capLeft/vm.capMax*100:0;
 return {title:T('h2.mk.title'),icon:'stall',html:'<div class="t" style="margin-top:4px">'+T('h2.mk.cap',{n:'<b style="color:#ffe7a8">'+N(vm.capLeft)+'</b>',m:N(vm.capMax)})+'</div><div class="h2cap" style="margin-top:5px"><i style="width:'+capP.toFixed(0)+'%"></i></div>'+
  '<div class="h2row wrap" style="gap:6px;margin-top:9px"><span class="t" style="font-size:11px">'+T('h2.mk.hotLbl')+'</span>'+(vm.hot||[]).map(x=>tg(ic(x.ico,12)+E(x.name),'hot')).join('')+'</div>'+
  '<div style="margin-top:6px">'+(vm.rows||[]).map(row).join('')+'</div>'+
  '<div class="t" style="font-size:11px;margin-top:9px">'+T('h2.mk.note')+'</div>'+
  '<div class="h2row h2foot" style="gap:10px"><div style="flex:1;min-width:0">'+(vm.capFull||vm.total<=0?tkx(vm.capFull?T('h2.mk.full'):T('h2.mk.none'),'coin','wait',''):tkx(T('h2.mk.sell',{n:N(vm.total)}),'coin','',vm.total>=vm.capLeft?T('h2.mk.fills'):'','mk-sell'))+'</div>'+rbx('book',T('h2.mk.book'),'','','mk-book')+'</div>'};};
/* ฝีมือชาวนา */
V.joblv=vm=>{const nd=p=>'<div class="h2node '+p.st+'"><div class="lvb">'+ic(p.ico,26)+'</div><em>'+T('h2.skillN',{n:p.lv})+'</em><small>'+p.txt+'</small></div>';
 const many=(vm.tools||[]).length>7,tl=t=>'<div class="h2tool"'+(many?' style="flex:0 0 19%"':'')+'>'+rbx(t.ico,'',t.st=='own'?'sel':t.st=='lock'?'lock':'',t.st=='lock'?T('h2.skill',{n:t.lv}):'',t.st=='buy'?'tool-buy:'+t.id:'')+'<small>'+E(t.name)+'<br>'+(t.st=='own'?T('h2.have'):t.st=='buy'?N(t.price):'')+'</small></div>';
 return {title:T('h2.joblv.title'),icon:'rice',html:'<div class="h2row" style="gap:12px;margin-top:8px"><div class="rbw sel"><button class="rb" style="width:62px;height:62px" aria-label="'+T('h2.skillN',{n:vm.lv})+'"><b style="font-size:24px">'+vm.lv+'</b><i class="gem">'+ic('check',11)+'</i></button></div>'+
  '<div style="flex:1;min-width:0"><div class="h2s" style="color:#ffe7a8">'+E(vm.title)+'</div><div class="h2row sb" style="font-size:11px;margin:3px 0;gap:6px"><span>'+T('h2.xpOf',{x:N(vm.xp),m:N(vm.need)})+'</span><span>'+T('h2.toSkill',{n:N(vm.toNext),l:vm.lv+1})+'</span></div>'+bar(vm.pct)+'<div class="t" style="font-size:10.5px;margin-top:4px">'+T('h2.joblv.same')+'</div></div></div>'+
  '<div class="h2s" style="margin-top:14px">'+T('h2.joblv.path')+'</div><div class="h2track">'+(vm.path||[]).map(nd).join('')+'</div>'+
  '<div class="h2s" style="margin-top:14px">'+T('h2.joblv.tools')+'</div><div class="h2row'+(many?' wrap':'')+'" style="gap:2px'+(many?' 4px':'')+';margin-top:8px;align-items:flex-start">'+(vm.tools||[]).map(tl).join('')+'</div>'+
  (vm.barn?'<div class="h2row sb" style="margin-top:10px;font-size:12px;gap:8px">'+tg(ic('barn',12)+T('h2c.barn.cap',{n:N(vm.barn.n),m:N(vm.barn.max)}))+'<span class="t" style="font-size:11px;text-align:right">'+T('h2c.joblv.barnNote')+'</span></div>':'')+
  (vm.buy?'<div class="h2foot">'+tkx(T('h2.joblv.buy',{n:E(vm.buy.name),p:N(vm.buy.price)}),'scare','',E(vm.buy.benefit),'tool-buy:'+vm.buy.id)+'</div>':'')};};
/* สมุดของฝากยาย (หน้าใหม่ f2 = ตำไทย ข้าวโพดต้ม กล้วยบวชชี มะม่วงน้ำปลาหวาน) · vm {pages:[{id,name,done,need:[{k,name,have,n}],can}]} · ปุ่ม book-give:id */
V.book=vm=>{const pg=x=>'<div class="h2mrow" style="align-items:flex-start;flex-wrap:wrap;gap:6px 10px"><div class="nm" style="flex:1 1 150px"><b>'+E(x.name)+'</b><span class="sd" style="white-space:normal;display:block;margin-top:3px">'+
  x.need.map(q=>'<span style="'+(q.have>=q.n?'color:#bfe8a8':'')+'">'+E(q.name)+' '+N(q.have)+'/'+N(q.n)+'</span>').join(' · ')+'</span></div>'+
  '<div class="sum">'+(x.done?tg(T('h2c.book.done'),'ok','check'):x.can?'<button class="h2mini gold" data-act="book-give:'+x.id+'">'+ic('gift',16)+T('h2c.book.give')+'</button>':tg(T('h2c.book.none'),'','lock'))+'</div></div>';
 return {title:T('h2c.book.title'),icon:'book',html:'<div class="t" style="margin-top:4px;font-size:12px;line-height:1.4">'+T('h2c.book.sub')+'</div><div style="margin-top:6px">'+(vm.pages||[]).map(pg).join('')+'</div>'};};
/* ชั้น (เลเวลรวม) */
V.plv=vm=>{const src=s=>'<div class="h2rowline">'+ic(s.ico,20)+'<span>'+E(s.text)+'</span>'+tg(E(s.tag))+'<b>+'+N(s.xp)+'</b></div>';
 const gate=g=>'<div class="h2tool">'+rbx(g.ico,'',g.ok?'sel':'lock',g.ok?'':T('h2.lvN',{n:g.lv}),'')+'<small>'+g.txt+'</small></div>';
 return {title:T('h2.plv.title'),icon:'stamp',html:'<div class="h2row" style="gap:12px;margin-top:8px"><div class="rbw sel"><button class="rb" style="width:66px;height:66px" aria-label="'+T('h2.lvN',{n:vm.lv})+'"><b style="font-size:26px">'+vm.lv+'</b><i class="gem">'+ic('check',11)+'</i></button></div>'+
  '<div style="flex:1;min-width:0"><div class="h2s" style="color:#ffe7a8">'+E(vm.title)+'</div><div class="h2row sb" style="font-size:11px;margin:3px 0;gap:6px"><span>'+T('h2.xpOf',{x:N(vm.xp),m:N(vm.need)})+'</span><span>'+T('h2.toLv',{n:N(vm.toNext),l:vm.lv+1})+'</span></div>'+bar(vm.pct)+'<div class="t" style="font-size:10.5px;margin-top:4px">'+T('h2.plv.never')+'</div></div></div>'+
  '<div class="h2row sb wrap" style="margin-top:12px;gap:6px"><span class="h2s">'+T('h2.plv.today')+'</span>'+tg(T('h2.plv.cap',{u:N(vm.cap&&vm.cap.used),m:N(vm.cap&&vm.cap.max)}))+'</div>'+
  '<div style="margin-top:2px">'+(vm.src||[]).map(src).join('')+'</div>'+
  '<div class="h2s" style="margin-top:12px">'+T('h2.plv.gates')+'</div><div class="h2row" style="gap:2px;margin-top:8px;align-items:flex-start">'+(vm.gates||[]).map(gate).join('')+'</div>'+
  '<div class="h2row" style="gap:8px;margin-top:12px;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.25);border:1px dashed rgba(236,210,138,.45)"><span style="color:#ecd28a">'+ic('gift',22)+'</span><div class="t" style="font-size:11px;line-height:1.4">'+E(vm.note||T('h2.plv.note'))+'</div></div>'};};
/* ร้านของตกแต่ง */
V.deco=vm=>{const it=x=>'<div class="h2seed col'+(x.st=='own'?' sel':'')+(x.st=='lock'?' lock':'')+'"'+(x.st=='buy'||x.st=='own'?' data-act="deco-sel:'+x.id+'"':'')+'><div class="h2row" style="gap:8px">'+ci(x.ico,x.tier,22,x.id)+'<div style="min-width:0;flex:1"><b>'+E(x.name)+'</b><span class="sd">'+T('h2.tier.'+x.tier)+'</span></div></div>'+
  '<div class="h2row sb" style="min-height:22px">'+(x.st=='own'?tg(T('h2.deco.own'),'ok','check'):x.st=='lock'?tg(T('h2.lvN',{n:x.lv}),'','lock'):x.st=='play'?tg(E(x.tag||T('h2.deco.play')),'','gift'):coin(x.price))+'</div></div>';
 return {title:T('h2.deco.title'),icon:'basket',html:'<div class="t" style="margin-top:2px">'+T('h2.deco.sub')+'</div>'+
  '<div class="h2row wrap" style="gap:7px;margin-top:9px">'+(vm.cols||[]).map(c=>c.soon?'<div class="chip wait">'+ic('sand',14)+E(c.name)+' · '+T('h2.soon')+'</div>':chip(E(c.name),'deco-col:'+c.id,c.sel?'sel':'')).join('')+'</div>'+
  '<div class="h2row" style="gap:6px;margin-top:14px"><span class="t nw" style="font-size:11px">'+T('h2.deco.have',{n:vm.own,m:vm.total})+'</span><div class="h2bar" style="flex:1;height:7px"><i style="width:'+(vm.total?vm.own/vm.total*100:0).toFixed(0)+'%"></i></div></div>'+
  '<div class="h2g2" style="margin-top:12px">'+(vm.items||[]).map(it).join('')+'</div>'+
  '<div class="h2row h2foot" style="gap:10px"><div style="flex:1;min-width:0">'+(vm.buy?tkx(T('h2.deco.buy',{n:E(vm.buy.name),p:N(vm.buy.price)}),'home','',T('h2.deco.place'),'deco-buy:'+vm.buy.id):tkx(T('h2.deco.pick'),'home','wait',''))+'</div>'+rbx('eye',T('h2.deco.try'),vm.buy?'':'lock','','deco-try:'+(vm.buy?vm.buy.id:''))+'</div>'};};
/* ป้ายประกาศหมู่บ้าน */
V.eco=vm=>{const st=s=>'<div class="h2bal" style="text-align:center"><span>'+s.l+'</span><b style="justify-content:center">'+s.v+'</b><span>'+s.sub+'</span></div>';const l=vm.lagae||{};
 return {title:T('h2.eco.title',{v:E(vm.village)}),icon:'flag',html:'<div class="h2row" style="gap:8px;margin-top:8px;align-items:stretch">'+(vm.stats||[]).map(st).join('')+'</div>'+
  '<div class="h2card" style="margin-top:12px"><div class="h2row sb" style="gap:8px"><b class="h2s" style="color:#ffe7a8;min-width:0">'+T('h2.eco.lagae',{n:E(l.name)})+'</b>'+tg(T('h2.eco.days',{n:l.daysLeft}))+'</div><div class="t" style="font-size:11px;margin-top:3px">'+T('h2.eco.lagaeNote')+'</div>'+
  '<div class="h2row" style="gap:8px;margin-top:8px"><div style="flex:1">'+bar(l.pct)+'</div><b>'+(l.pct||0)+'%</b></div><div class="h2row sb" style="margin-top:8px;gap:8px"><span class="t" style="font-size:11px;min-width:0">'+E(l.mine||'')+'</span>'+(l.done?tg(T('h2.eco.mineDone'),'ok','check'):'')+'</div><div class="t" style="font-size:10.5px;margin-top:6px">'+E(vm.tail||'')+'</div></div>'+
  '<div class="h2row" style="gap:8px;margin-top:12px;align-items:stretch"><div class="h2card" style="flex:1"><div class="h2s">'+T('h2.eco.mkt')+'</div><div class="t" style="font-size:11px">'+E(vm.mkt||'')+'</div></div><div class="h2card" style="flex:1"><div class="h2s">'+T('h2.eco.fund')+'</div><div class="t" style="font-size:11px">'+E(vm.fund||'')+'</div></div></div>'+
  '<div class="t" style="font-size:10.5px;margin-top:10px">'+T('h2.eco.foot')+'</div>'};};
/* มินิเกมดูแล (กรอบ ไม่ใช่แผ่น: วางใน #screen) */
V.mg=vm=>{return {screen:true,html:'<div class="h2mg"><div class="top"><div class="plate">'+ic(vm.ico,22)+'<span class="h2s" style="min-width:0">'+E(vm.title)+'</span></div>'+(vm.skip?rbx('skip',T('skip'),'','','mg-skip'):'')+'</div>'+
  '<div class="h2mgbar" role="progressbar" aria-valuenow="'+(vm.pct||0)+'"><i style="width:'+(vm.pct||0)+'%"></i></div><div class="t" style="position:absolute;left:24px;right:24px;top:calc(110px + env(safe-area-inset-top));font-size:11px">'+T('h2.mg.left',{n:Math.ceil(vm.leftSec||0)})+' · '+E(vm.progress||'')+'</div>'+
  (vm.say?'<div class="h2mgsay"><div class="h2bubble"><small>'+E(vm.say.who)+'</small>'+E(vm.say.text)+'</div></div>':'')+'<div class="h2mgnote">'+E(vm.note||'')+'</div></div>'};};
/* ร้านลูกแก้ว (ในเกมดีด) */
const invMeta=x=>{const o=x.o||'shop',fx=x.fx;let m=origin(o);
 if(o=='shop')m+=forever();else if(x.dmax!=null)m+=dur(x.d,x.dmax,fx);return m;};
V.mgshop=vm=>{const unl=vm.unlimited!==false&&vm.moneyOn!==false;const card=x=>'<div class="h2seed col"><div class="h2row" style="gap:8px">'+ci(x.ico,'mc',22,x.id)+'<div style="min-width:0;flex:1"><b>'+E(x.name)+'</b><span class="sd">'+T('h2.tier.'+(x.tone||'c'))+'</span></div></div><div class="h2row wrap" style="gap:4px">'+
  (unl?(x.own?tg(T('h2.mgshop.haveN',{n:N(Math.max(1,x.count||1))}),'ok','check')+invMeta(x)+'</div><div class="h2row wrap" style="gap:4px;margin-top:4px"><span class="t" style="font-size:11px">'+T('h2.mgshop.buyMore')+'</span>'+mcoin(x.price):mcoin(x.price)):(x.own?tg(T('h2.deco.own'),'ok','check')+invMeta(x):mcoin(x.price)))+'</div></div>';const nd=vm.need;
 return {title:T('h2.mgshop.title'),icon:'marble',html:'<div class="h2shophd"><div class="t" style="flex:1;min-width:0;line-height:1.4">'+T('h2.mgshop.note')+' <b style="color:#ffe7a8">'+T('h2.mgshop.forever')+'</b> · '+T('h2.mgshop.gacha')+'</div>'+rbx('swap',T('h2.exch'),'','','h2x:buy')+'</div>'+
  '<div class="h2row sb" style="margin-top:8px;gap:8px"><span class="h2s">'+T('h2.cMarble')+'</span><span style="font-size:15px">'+mcoin(vm.m)+'</span></div><div class="h2row sb" style="gap:8px"><span class="t">'+T('h2.cMain')+'</span>'+coin(vm.c)+'</div>'+
  '<div class="h2g2" style="margin-top:10px">'+(vm.items||[]).map(card).join('')+'</div>'+
  (nd?'<div class="h2card" style="margin-top:12px"><div class="h2row" style="gap:10px">'+ci('sparkle','mc',24)+'<div style="flex:1;min-width:0"><div class="h2s">'+T('h2.mgshop.short',{n:N(nd.short)})+'</div><div class="t" style="font-size:11px">'+E(nd.label)+'</div></div></div><div style="margin-top:10px">'+tkx(T('h2.mgshop.exbuy',{n:N(nd.cost)}),'swap','',T('h2.mgshop.exbuyNote'),'h2x:need')+'</div></div>':'')};};
/* ผลกาชา v2 */
V.gres=vm=>{const lk=vm.lockUntil!=null&&(remain(vm.lockUntil)==null||remain(vm.lockUntil)>0);
 return {title:T('h2.gres.title'),icon:'chest',html:'<div class="h2gres" style="margin-top:6px">'+ci(vm.ico,vm.tier,36,vm.id)+'<div class="h1">'+E(vm.name)+'</div><div class="h2row wrap" style="gap:6px;justify-content:center">'+tg(T('h2.tier.'+vm.tier))+origin('gacha')+'</div>'+
  (vm.dup?'<div class="h2s" style="color:#ffe7a8">'+T('h2.gres.dup',{n:N(vm.dup)})+'</div><div class="t">'+T('h2.gres.dupNote')+'</div>':
   '<div class="t">'+T(vm.inv=='village'?'h2.gres.inVillage':'h2.gres.inMarble')+'</div>'+(lk?lockT(vm.lockUntil,vm.id):'')+
   '<div class="t" style="font-size:11px">'+(vm.dmax!=null?T('h2.gres.dur',{n:vm.dmax}):vm.fx?T('h2.gres.fx',{n:vm.fx}):'')+'</div>')+'</div>'+
  (!vm.dup&&lk?'<div style="margin-top:14px">'+tkx(T('h2.gres.unlock',{p:N(vm.unlockCost)+' '+T(vm.inv=='village'?'h2.cMainS':'h2.cMarbleS')}),'check','',T('h2.gres.unlockNote',{p:N(vm.shop)}),'unlock:'+vm.id)+'</div><div class="t" style="text-align:center;margin-top:10px;font-size:11.5px">'+T('h2.gres.wait')+'</div>':'')+
  '<div class="h2row" style="justify-content:center;margin-top:12px">'+chip(ic('basket',14)+T('h2.gres.toInv'),'inv-open','')+'</div>'};};
/* คลังพร้อมที่มา */
V.inv=vm=>{const row=x=>{const lk=x.lockUntil!=null&&(remain(x.lockUntil)==null||remain(x.lockUntil)>0),o=x.o||'shop';
 return '<div class="h2inv'+(lk?' lockd':'')+'">'+ci(x.ico,'mc',20,x.id)+'<div class="nm"><b>'+E(x.name)+'</b><div class="meta">'+(lk?origin(o)+lockT(x.lockUntil,x.id):(x.count>1?tg(T('h2.mgshop.haveN',{n:N(x.count)}),'ok'):'')+invMeta(x)+(x.usable&&!x.using&&o=='shop'?tg(T('h2.inv.ready')):''))+'</div></div>'+
  (lk?'<button class="h2mini gold" data-act="unlock:'+x.id+'">'+T('h2.inv.unlock')+' '+mcoin(x.unlockCost)+'</button>':x.using?tg(T('h2.inv.using'),'ok','check'):(o!='shop'&&x.dmax!=null&&x.d<x.dmax&&x.repairCost!=null)?'<button class="h2mini wood" data-act="repair:'+x.id+'">'+T('h2.inv.repair')+' '+mcoin(x.repairCost)+'</button>':'')+'</div>';};
 return {title:T('h2.inv.title'),icon:'basket',html:'<div class="h2row wrap" style="gap:7px;margin-top:8px">'+(vm.tabs||[]).map(t=>chip(E(t.label)+' '+t.n,'inv-tab:'+t.k,t.k==vm.tab?'sel':'')).join('')+'</div>'+
  '<div style="margin-top:8px">'+(vm.rows||[]).map(row).join('')+'</div><div class="t" style="font-size:10.5px;margin-top:10px;line-height:1.45">'+T('h2.inv.note')+'</div>'};};
const html=(name,vm)=>V[name](vm).html;
const open=(name,vm,o)=>{const v=V[name](vm);if(v.screen)return v;const el=SH.open('h2-'+name,v.html,Object.assign({title:v.title,icon:v.icon},o));return el;};
const set=(name,vm)=>{const v=V[name](vm);SH.set('h2-'+name,v.html,v.title);};
/* ตั๋วปุ่มหลักในหน้าต่างของ H2: ข้อความยาว (เช่น EN) หดตัวอักษรลงให้พอดีบรรทัดเดียว — ไม่ตัดคำ ไม่ทับป้ายเล็ก */
let fitQ=0;
function fitTk(){fitQ=0;document.querySelectorAll('.h2v .tkw .tx,.h2dlg .tkw .tx').forEach(tx=>{
  tx.style.whiteSpace='nowrap';tx.style.minWidth='0';tx.style.overflow='hidden';tx.style.textOverflow='ellipsis';tx.style.fontSize='';
  let fs=parseFloat(getComputedStyle(tx).fontSize)||20;
  const cs=getComputedStyle(tx),room=()=>tx.clientWidth-(parseFloat(cs.paddingRight)||0)-(parseFloat(cs.paddingLeft)||0)-22,rg=document.createRange();rg.selectNodeContents(tx);
  while(rg.getBoundingClientRect().width>room()&&fs>11){fs-=1;tx.style.fontSize=fs+'px';}
  });}
let fitT=0;const askFit=()=>{if(!fitQ)fitQ=requestAnimationFrame(fitTk);clearTimeout(fitT);fitT=setTimeout(fitTk,450);};
try{new MutationObserver(askFit).observe(document.body||document.documentElement,{childList:true,subtree:true,characterData:true});}catch(e){}
window.addEventListener('resize',askFit);if(document.fonts){document.fonts.ready.then(askFit);document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',askFit);}
G.H2UI={V,html,open,set,sheet:SH,confirm,sync,now,remain,fmtDur,thClock,N,E,coin,mcoin,cur,origin,forever,dur,lockT,tg,bar,chip,hudCoins,hudCoinsUpdate,ic:NEWIC};
})();
