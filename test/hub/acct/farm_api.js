/* H2-C — การเรียกเซิร์ฟเวอร์ของ H2 (ไฟล์เดียวที่ฮับใช้คุยกับ callable farm/market/yai/exchange/gacha-unlock) · สัญญา: h2/server/API_LOCK.md · CONTRACT §17.1
   G.farm  = ฟาร์ม/ตลาด/ยาย (+ ตัวควบคุมแผ่นของ scenes/farm.js เติมเข้ามาทีหลัง)   G.money = เงิน 2 ชั้น (ตามสัญญาหัว ui/exchange.js · + buyOn/sellOn/sellWhy · unlimited()/ownCount(own[id]) ของร้านลูกแก้ว ร8)
   หลัก:
   - ส่งได้แค่เจตนา: คีย์ที่อนุญาต = ALLOWED (§17.1 ข้อ 1) — คีย์อื่นถูกตัดทิ้งก่อนส่งเสมอ (ไม่มีเวลา/ราคา/จำนวนเหรียญ/XP หลุดออกไป)
   - op ที่เปลี่ยนสถานะได้ rid ใหม่ต่อการกดหนึ่งครั้ง · เน็ตหลุด/หมดเวลา = ลองซ้ำ ≤ 3 ครั้งด้วย rid เดิม (เซิร์ฟเวอร์คืนผลเดิม replay:1 ไม่ทำซ้ำ)
     ลองครบแล้วยังหลุด = เก็บเจตนาไว้ในหน่วยความจำ (pending · เฉพาะ farm/market/yai) → heal(): ส่ง rid เดิมอีกครั้งเมื่อเน็ตกลับ/ก่อนคำขอถัดไป แล้วดึงสถานะใหม่จากเซิร์ฟเวอร์
     (exchange/gacha ไม่ส่งซ้ำเอง: ผู้เล่นกดยืนยันอีกครั้งด้วย rid เดิมจากหน้าต่าง — ไม่มีการแลกเงินที่ผู้เล่นไม่ได้กดในจังหวะนั้น)
     ข้อผิดพลาดจากเซิร์ฟเวอร์ (รหัส API_LOCK §7) = ไม่ลองซ้ำ · คืน Error ที่ .code = รหัส
   - เวลา: skew = res.now − performance.now() ตอนได้คำตอบ → G.farm.now() = performance.now() + skew (ไม่ใช้ Date.now() ตัดสินอะไร)
   - สวิตช์: getMe.h2.on → G.farm.on() · getMe.money===1 → G.money.on() (ข6) · Functions รุ่นเก่า (not-deployed/not-found) = ปิดทั้งคู่ ฮับทำงานแบบ H1
   - mock: H1_CFG.fb='mock' + รุ่น -dev + (?h2mock=1 หรือ H1_CFG.h2mock) → โหลด acct/mockfarm.js แล้ว MockFarm.install(window,{persist:'h2.mock'}) (ไม่ติดตั้งเองโดยไม่ขอ — เทสต์ H1 ที่ตั้ง __mockFns เองไม่ถูกทับ)
   เหตุการณ์ (document): 'h2-avail' {farm,money} · 'h2-farm' {fn,op,res} หลังทุกคำตอบสำเร็จ · 'h2-money' เมื่อยอดเปลี่ยน (ui/farm_ui.js ฟังเพื่ออัปเดต HUD) */
(function(){
'use strict';
const G=window.G=window.G||{},C=window.H1_CFG||{};
if(G.farm&&G.farm._api)return;
/* §17.1 ข้อ 1: คีย์ที่ไคลเอนต์ H2 ส่งได้ (เจตนา) */
const ALLOWED=['op','plot','crop','ev','items','q','k','page','what','id','slot','g','n','ex','rid','mg'];
/* op ที่เปลี่ยนสถานะ = ต้องมี rid (API_LOCK ตารางคอลัมน์ rid) */
const WRITE={farm:{plant:1,plantAll:1,care:1,harvest:1,unlock:1},market:{sell:1,donate:1,buy:1},yai:{claim:1,swap:1},exchange:{buy:1,sell:1},gacha:{unlock:1}};
WRITE.farm['job.start']=WRITE.farm['job.collect']=WRITE.farm['job.make']=WRITE.farm['job.gather']=WRITE.farm['job.buy']=WRITE.farm['job.tailor']=1;   /* C1: op อาชีพที่ต้องมี rid (job.mgStart/job.state ไม่ใช้) */
/* รหัสผิดพลาดของเซิร์ฟเวอร์ (API_LOCK §7) — เจอ = ไม่ลองซ้ำ */
const CODES='off locked migrated bad-op bad-fn bad-rid bad-items bad-n bad-g bad-plot bad-crop bad-item bad-slot bad-page bad-q bad-step bad-what coins skill level plot-busy not-ready empty barn-full tool max owned not-owned locked-item no-event early missed done not-enough not-needed cap-full not-for-sale not-open not-done claimed swap-used no-swap buy-cap buy-ops sell-used too-much too-small rate no-item not-locked unauthenticated bad-k bad-id no-mg slot-busy cool day order no-customer rid-op'.split(' ');
const GONE=['not-deployed','not-found','functions/not-found'];          /* Functions รุ่นเก่า: ยังไม่มี callable นี้ */
const NET=/unavailable|deadline|internal|timeout|timed out|network|offline|failed to fetch|fetch|aborted|cancelled/i;
const HEAL={farm:1,market:1,yai:1};                                    /* callable ที่ heal() ส่งเจตนาค้างซ้ำให้เอง */
const CFG={retries:3,backoff:[350,900,1800],healEvery:20000};
const RID_RE=/^[A-Za-z0-9][A-Za-z0-9_-]{7,63}$/;
function mkRid(){let s='h';try{const a=new Uint8Array(12);crypto.getRandomValues(a);a.forEach(b=>{s+=(b%36).toString(36);});}catch(e){for(let i=0;i<12;i++)s+=Math.floor(Math.random()*36).toString(36);}return s;}
function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
function emit(n,d){try{document.dispatchEvent(new CustomEvent(n,{detail:d||null}));}catch(e){}}
/* ตัดทุกคีย์ที่ไม่ใช่เจตนา · items = {crop: จำนวนเต็ม} เท่านั้น */
function clean(fn,data){const o={};data=data||{};
 ALLOWED.forEach(k=>{if(data[k]===undefined||data[k]===null)return;let v=data[k];
  if(k=='items'){if(typeof v!='object')return;const it={};Object.keys(v).forEach(c=>{const n=Math.floor(+v[c]);if(/^[a-z0-9_]{1,24}$/.test(c)&&n>0&&n<=9999)it[c]=n;});v=it;}
  else if(k=='n'||k=='q'){v=Math.floor(+v);if(!isFinite(v))return;}
  else if(k=='ex')v=!!v;
  else if(k=='mg'){if(!v||typeof v!='object'||typeof v.sid!='string'||!/^[a-z0-9]{1,16}$/.test(v.sid)||!Array.isArray(v.h))return;v={sid:v.sid,h:v.h.slice(0,64).map(x=>Math.floor(+x)).filter(x=>isFinite(x)&&x>=0&&x<=1e6)};}   /* C1: มินิเกม {sid, h[] ms} */
  else if(typeof v!='string')v=String(v);
  o[k]=v;});
 return o;}
function codeOf(e){const m=String((e&&(e.message||e.code))||e||'');const c=m.replace(/^functions\//,'');return c;}
function isNet(e){const c=codeOf(e);if(CODES.indexOf(c)>=0||GONE.indexOf(c)>=0)return false;const raw=String((e&&e.code)||'')+' '+String((e&&e.message)||e||'');return NET.test(raw)||c=='';}
function err(code,net){const e=new Error(code);e.code=code;e.net=!!net;return e;}

/* ---------- นาฬิกาเซิร์ฟเวอร์ ---------- */
const CK={skew:null};
function syncClock(now){if(typeof now=='number'&&isFinite(now)){CK.skew=now-performance.now();if(G.H2UI&&G.H2UI.sync)G.H2UI.sync(now);}}
function now(){return CK.skew==null?null:performance.now()+CK.skew;}

/* ---------- สถานะที่จำไว้ (สำเนาคำตอบเซิร์ฟเวอร์ล่าสุด · ไม่คิดเอง) ---------- */
const S={home:null,me:null,getMe:null,farm:null,plots:{},prices:null,yai:null,shop:null,ex:null,exLast:null,avail:{farm:null,money:null},init:null,mock:false};
const pending=new Map();          /* rid → {fn,d,t} เจตนาที่ส่งไม่ถึง (เน็ตหลุดหลังลองซ้ำครบ) */
const stats={calls:0,retries:0,replays:0,healed:0,netFail:0,log:[]};

function applyMe(me){if(!me||typeof me!='object')return;const old=S.me;S.me=me;
 const c0=old&&old.coins,m0=old&&old.mc&&old.mc.m;
 if(typeof me.coins=='number'&&G.acct){G.acct.coins=me.coins;}
 if(me.mc&&typeof me.mc.m=='number'&&G.acct){G.acct.mc=Object.assign({},G.acct.mc||{},{m:me.mc.m});}
 if(c0!==me.coins||m0!==(me.mc&&me.mc.m)){emit('h2-money');if(G.HUD&&G.HUD.coins)try{G.HUD.coins();}catch(e){}}}
function applyPlots(list){if(!Array.isArray(list))return;list.forEach(p=>{if(p&&p.id)S.plots[p.id]=p;});}
function onRes(fn,d,r){if(!r||typeof r!='object')return;syncClock(r.now);if(r.replay)stats.replays++;
 if(r.me)applyMe(r.me);
 if(fn=='farm'){if(d.op=='state'){S.farm=r;S.plots={};}applyPlots(r.plots);if(r.plot&&r.plot.id)S.plots[r.plot.id]=r.plot;
  if(r.home)S.home=r.home;if(r.own&&S.farm)S.farm.own=r.own;if(r.tools&&S.farm&&Array.isArray(r.tools))S.farm.tools=r.tools;
  if(d.op=='state'&&r.on===0)setAvail('farm',false);}
 if(fn=='market'&&d.op=='prices')S.prices=r;
 if(fn=='market'&&d.op=='shop')S.shop=r;
 if(fn=='yai'&&d.op=='state')S.yai=r;
 if(fn=='exchange'&&r.ex)S.ex=r.ex;if(fn=='exchange'&&d.op=='info')S.ex=r;
 emit('h2-farm',{fn,op:d.op,res:r});}
function setAvail(k,v){if(S.avail[k]===v)return;S.avail[k]=v;emit('h2-avail',Object.assign({},S.avail));if(k=='money')emit('h2-money');}

/* ---------- เรียก callable ผ่าน G.acct.call (live = httpsCallable · mock = window.__mockFns) ---------- */
function raw(fn,d){if(!G.acct||!G.acct.call)return Promise.reject(err('offline',true));stats.calls++;stats.log.push({fn,d:JSON.parse(JSON.stringify(d))});if(stats.log.length>400)stats.log.shift();return G.acct.call(fn,d);}
async function call(fn,data,o){o=o||{};
 await init();
 if(!o.noHeal&&pending.size)await heal(true);
 const d=clean(fn,data),w=!!(WRITE[fn]&&WRITE[fn][d.op]);
 if(w&&!(d.rid&&RID_RE.test(d.rid)))d.rid=mkRid();
 let last=null;
 for(let a=0;a<=CFG.retries;a++){
  if(a>0){stats.retries++;await sleep(CFG.backoff[Math.min(a-1,CFG.backoff.length-1)]);}
  try{const r=await raw(fn,d);pending.delete(d.rid);onRes(fn,d,r);return r;}
  catch(e){const c=codeOf(e);last=e;
   if(GONE.indexOf(c)>=0){if(fn=='exchange')setAvail('money',false);else if(fn!='gacha')setAvail('farm',false);throw err(c);}
   if(!isNet(e))throw err(c);}}
 stats.netFail++;
 if(w&&HEAL[fn])pending.set(d.rid,{fn,d,t:performance.now()});   /* แลกเหรียญ/กาชา ไม่ส่งซ้ำเอง — หน้าต่างแลก (exchange.js) คง rid ให้ผู้เล่นกดยืนยันอีกครั้งเอง */
 throw err(codeOf(last)||'offline',true);}
/* heal: ส่งเจตนาที่ค้าง (rid เดิม) อีกครั้ง แล้วดึงสถานะใหม่ · quiet = ไม่โยน */
let healing=null;
function heal(quiet){if(healing)return healing;if(!pending.size&&quiet)return Promise.resolve(0);
 healing=(async()=>{let n=0;for(const [rid,p] of Array.from(pending.entries())){
   try{const r=await raw(p.fn,p.d);pending.delete(rid);onRes(p.fn,p.d,r);n++;stats.healed++;emit('h2-healed',{fn:p.fn,op:p.d.op,res:r});}
   catch(e){if(isNet(e))break;pending.delete(rid);}}
  if(n){try{await refresh();}catch(e){}}return n;})().finally(()=>{healing=null;});
 return quiet?healing.catch(()=>0):healing;}
window.addEventListener('online',()=>{if(pending.size)heal(true);});
setInterval(()=>{if(pending.size&&!healing)heal(true);},CFG.healEvery);

/* ---------- เริ่มต้น: mock (ถ้าขอ) → บัญชี → getMe (สวิตช์ + ยอด) ---------- */
function wantMock(){if(C.fb!=='mock'||!C.dev)return false;if(window.__mockFns&&window.__mockFns.farm)return false;
 const q=G.q?G.q('h2mock'):null;return q==='1'||C.h2mock===true;}
function init(){if(S.init)return S.init;
 S.init=(async()=>{
  if(wantMock()){try{await G.L.script('acct/mockfarm.js');if(window.MockFarm&&!(window.__mockFns&&window.__mockFns.farm)){window.MockFarm.install(window,{persist:'h2.mock',wallet:{coins:500}});S.mock=true;}}catch(e){console.warn('h2 mock',e&&e.message);}}
  try{if(G.acct&&G.acct.init)await G.acct.init();}catch(e){}
  await refreshMe();})();
 return S.init;}
async function refreshMe(){let r=null;
 try{r=await raw('getMe',{});}catch(e){const c=codeOf(e);setAvail('farm',false);setAvail('money',false);return null;}
 S.getMe=r||{};syncClock(r&&r.now);
 setAvail('money',!!(r&&r.money===1));setAvail('farm',!!(r&&r.h2&&r.h2.on));
 if(r&&typeof r.coins=='number'){const me=Object.assign({},S.me||{},{coins:r.coins,mc:r.mc||(S.me&&S.me.mc)||null,lv:r.lv,xp:r.xp,need:r.need});if(r.sk)me.sk=Object.assign({},(S.me&&S.me.sk)||{},r.sk);if(r.title!=null)me.title=r.title;if(r.all)me.all=r.all;applyMe(me);}
 return r;}
async function refresh(){const ps=[];if(S.avail.farm){ps.push(call('farm',{op:'state'},{noHeal:true}).catch(()=>null),call('market',{op:'prices'},{noHeal:true}).catch(()=>null),call('yai',{op:'state'},{noHeal:true}).catch(()=>null));}
 else ps.push(refreshMe());return Promise.all(ps);}
/* เริ่มเมื่อบัญชีพร้อม (ไม่บล็อกบูต) */
window.addEventListener('hub-acct',e=>{if(e&&e.detail&&e.detail.ready&&!S.init)init();});

/* ---------- G.farm ---------- */
const F=G.farm=Object.assign(G.farm||{},{_api:1,S,stats,CFG,ALLOWED,pending,
 on:()=>S.avail.farm===true,known:()=>S.avail.farm!=null,init,refresh,refreshMe,heal,now,call,
 me:()=>S.me,
 /* farm */
 state:()=>call('farm',{op:'state'}),
 plant:(plot,crop)=>call('farm',{op:'plant',plot,crop}),
 plantAll:(crop)=>call('farm',{op:'plantAll',crop}),
 care:(plot,ev)=>call('farm',{op:'care',plot,ev}),
 harvest:(plot,mg)=>call('farm',{op:'harvest',plot,mg}),                       /* F2: mg = {sid,h[]} จาก G.JMG (ไม่ส่ง = คุณภาพฐาน) */
 mgStart:(plot)=>call('farm',{op:'mgStart',plot}),                                  /* F2: รอบมินิเกมเก็บเกี่ยว (เฉพาะ farm.f2=1) → {sid,mg,ev,ttl,minMs} */
 unlock:(what)=>call('farm',{op:'unlock',what}),
 place:(slot,id)=>call('farm',{op:'place',slot,id}),
 /* C1 อาชีพ (op job.*) — k = fish|cook|weave · rid ใหม่ต่อการกด (ส่ง rid เดิมซ้ำได้ = replay) · mg = {sid, h[]} จาก G.JMG */
 jobState:(k)=>call('farm',k?{op:'job.state',k}:{op:'job.state'}),
 jobMgStart:(k,id,slot)=>call('farm',{op:'job.mgStart',k,id,slot}),
 jobStart:(k,id,slot,mg,rid)=>call('farm',{op:'job.start',k,id,slot,mg,rid}),
 jobCollect:(k,slot,rid)=>call('farm',{op:'job.collect',k,slot,rid}),
 jobMake:(k,id,n,slot,mg,rid)=>call('farm',{op:'job.make',k,id,n,slot,mg,rid}),
 jobGather:(k,id,rid)=>call('farm',{op:'job.gather',k,id,rid}),
 jobBuy:(k,id,n,rid)=>call('farm',{op:'job.buy',k,id,n,rid}),
 jobTailor:(id,rid)=>call('farm',{op:'job.tailor',id,rid}),
 /* market */
 prices:()=>call('market',{op:'prices'}),
 shop:()=>call('market',{op:'shop'}),
 sell:(items)=>call('market',{op:'sell',items}),
 donate:(items,page)=>call('market',{op:'donate',items,page}),
 buy:(id)=>call('market',{op:'buy',id}),
 /* yai */
 yai:()=>call('yai',{op:'state'}),
 claim:(q)=>call('yai',{op:'claim',q}),
 swap:(q)=>call('yai',{op:'swap',q}),
 step:(k)=>F.on()?call('yai',{op:'step',k}).catch(e=>{if(!e.net)console.info('h2 step',e.code);return null;}):Promise.resolve(null),
 /* gacha v2: ปลดล็อกทันที (P6-v2 เป็นเจ้าของ UI · ที่นี่ = ทางเรียกเดียวของฮับ) */
 gachaUnlock:(id)=>call('gacha',{op:'unlock',id}),
 /* ผู้ช่วย: plot ล่าสุด · ระดับภาพ ณ ตอนนี้ (เกณฑ์ 20/50/80% ตาม API_LOCK §1 จากเวลาเซิร์ฟเวอร์) */
 plot:id=>S.plots[id]||null,
 frac(p,t){if(!p||!p.c||p.r==null||p.t0==null)return 0;t=t==null?now():t;if(t==null)return 0;return Math.max(0,Math.min(1,(t-p.t0)/Math.max(1,p.r-p.t0)));},
 stage(p,t){if(!p||!p.c)return 0;const f=F.frac(p,t);return f>=1?5:f>=.8?4:f>=.5?3:f>=.2?2:1;},
 evOpen(p,t){t=t==null?now():t;return ((p&&p.ev)||[]).filter(e=>!e.s&&!e.au&&(t==null?e.open:(t>=e.a&&t<e.b)));}});

/* ---------- G.money (สัญญาหัว ui/exchange.js) ---------- */
const MAPC={'coins':'no-coins','off':'killswitch','buy-cap':'over-limit','buy-ops':'ops-used','too-much':'over-limit','rate':'busy','bad-g':'bad-n'};
function exView(r){if(!r)return null;const same=S.exLast&&S.exLast.reset===r.resetAt;
 return {ok:true,now:S.ex&&S.ex.now||now(),c:r.coins,m:r.mc,rate:{buy:r.buy,sell:r.sell},sellFrac:r.sellFrac,buyLeft:r.buyLeft,buyOpsLeft:r.buyOpsLeft,buyOpsMax:r.buyOpsMax!=null?r.buyOpsMax:r.buyOps,sellUsed:!!r.sellUsed,
  sellMax:r.sellMax,sellMaxFrac:r.sellMaxFrac!=null?r.sellMaxFrac:r.lim40,sellWhy:r.sellWhy,sellBack:r.sellBack,capLeft:r.capLeft,cap:r.cap,resetAt:r.resetAt,
  buyOn:r.buyOn!==0&&!!r.on,sellOn:r.sellOn!==0&&!!r.on,                       /* flags/exch · flags/exchSell (API_LOCK §4) — UI ซ่อน/ล็อกปุ่มตามนี้ */
  last:r.sellUsed&&same?{n:S.exLast.n,back:S.exLast.back}:null,off:{exch:!r.on||r.buyOn===0,sell:!r.on||r.sellOn===0}};}
/* ร้านลูกแก้ว (ร8 เจ้าของ): เงินเปิด = ซื้อได้ไม่จำกัด · จำนวนลูกที่เป็นของ = own[id].count ของเซิร์ฟเวอร์ (ไม่มี = นับ copies ที่ไม่ใช่ลูกเช่า · ข้อมูลเก่า) */
function ownCount(o){if(!o||typeof o!='object')return 0;if(typeof o.count=='number')return o.count;return Array.isArray(o.copies)?o.copies.reduce((a,q)=>a+(q&&q.rt?0:(q&&q.n)||1),0):1;}
const M=G.money=Object.assign(G.money||{},{
 on:()=>S.avail.money===true,
 /* ยอดแสดง = G.acct (เจ้าของค่าล่าสุด: applyMe + gacha/แลก/wallet อัปเดตที่นี่) ก่อน · S.me/getMe เป็นแค่ตัวสำรอง (อาจเก่า → HUD ค้างยอดเดิมหลังสุ่มกาชา) */
 bal(){const me=S.me,gm=S.getMe,A=G.acct;const num=v=>typeof v=='number'&&isFinite(v);
  const c=A&&num(A.coins)?A.coins:me&&num(me.coins)?me.coins:null;
  const m=A&&A.mc&&num(A.mc.m)?A.mc.m:me&&me.mc&&num(me.mc.m)?me.mc.m:gm&&gm.mc&&num(gm.mc.m)?gm.mc.m:null;return {c:c,m:M.on()?m:null};},
 async info(g){const r=await call('exchange',{op:'info',g:g||'m'});const v=exView(r);if(v)v.now=r.now;return v;},
 async buy(g,n,rid){return ex('buy',g,n,rid);},
 async sell(g,n,rid){return ex('sell',g,n,rid);},
 unlimited:()=>S.avail.money===true,ownCount,
 own:()=>(S.getMe&&S.getMe.own)||{},
 /* view-model ร้านลูกแก้ว (ui/farm_ui.js V.mgshop · H2-U) จากคำตอบ getMe/ร้านของเซิร์ฟเวอร์ ({shop, own} · ไม่ส่ง = getMe ล่าสุด)
    o: {names:{id:ชื่อ}, icons:{id:ไอคอน}, need:{label,short,cost}, filter(id,item)} · ราคา/จำนวน/ที่มา/ล็อก มาจากเซิร์ฟเวอร์ทั้งหมด
    unlimited = เงินเปิด (ร8 ซื้อไม่จำกัด · ป้าย "มี n ลูก" จาก own[id].count) · เงินปิด = false (ป้าย "มีแล้ว" แบบ 5.26) */
 mgshopVM(src,o){o=o||{};src=src||S.getMe||{};const shop=src.shop||{},own=src.own||{},b=M.bal(),unl=M.unlimited(),TONE={c:1,r:1,u:1};
  const items=Object.keys(shop).filter(id=>{const it=shop[id];return it&&it.t!=='o'&&(!o.filter||o.filter(id,it));}).map(id=>{const it=shop[id],ow=own[id],cp=ow&&Array.isArray(ow.copies)?ow.copies.find(q=>!q.rt)||ow.copies[0]:null,orig=cp&&cp.o&&cp.o!=='rent'?cp.o:'shop';
   return {id,ico:(o.icons&&o.icons[id])||(it.t==='m'?'marble':'sparkle'),name:(o.names&&o.names[id])||id,tier:it.tr||it.k||'c',tone:TONE[it.tr]?it.tr:'c',price:it.p,lv:it.lv||0,
    own:!!ow&&ownCount(ow)>0,count:ow?ownCount(ow):0,o:orig,d:orig==='shop'?null:(cp?cp.d:null),dmax:orig==='shop'?null:(cp?cp.g:null),lockUntil:ow&&typeof ow.ua=='number'&&ow.ua>0?ow.ua:null};});
  return {c:b.c,m:b.m,unlimited:unl,moneyOn:M.on(),items,need:o.need||null};},
 refresh:refreshMe});
async function ex(op,g,n,rid){try{const r=await call('exchange',{op,g:g||'m',n,rid});
  if(op=='sell'&&r&&r.ex)S.exLast={n:r.n,back:r.back,reset:r.ex.resetAt};
  return {ok:true,got:op=='sell'?r.back:r.got,n:r.n,replay:!!r.replay};}
 catch(e){if(e.net)throw e;return {ok:false,code:MAPC[e.code]||e.code};}}
})();
