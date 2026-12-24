/* DECO32 — ของแต่งบ้านยาย "แสดงทันที" (CONTRACT §20) · ฮับ H2
   หลัก: จำเฉพาะภาพ (slot→id) ใน localStorage 'h2.deco.v1' · ไม่ใช่สิทธิ์ · เซิร์ฟเวอร์ตัดสินเสมอ
   1) เข้าฉากทุ่ง/สวน → วางของจากที่จำไว้ทันที (ก่อนข้อมูลเซิร์ฟเวอร์) ไม่ต้องรอ getMe/state
   2) ข้อมูลจริงมา → ปรับให้ตรงในที่ (ตรวจถี่ 0.22 วิ ช่วงแรก 12 วิ แล้วค่อยห่าง + ทันทีเมื่อมีเหตุการณ์ h2-farm/h2-avail/h2-deco)
   3) ของที่ไม่มีสิทธิ์จริง (ร้านบอกไม่ได้เป็นเจ้าของ) · สวิตช์ h2/on ปิด · บัญชีอื่น → เอาออกเงียบ ๆ (ปิดจริง = ล้างที่จำไว้)
   4) เตรียมแพ็กโมเดลของแต่งบ้านล่วงหน้าตอนเครื่องว่างที่ฮับ/หมู่บ้าน (ถ้ามีของที่จำไว้)
   หมายเหตุข้อมูล: คำตอบ farm.state ของเซิร์ฟเวอร์ "ไม่มี home" (มีเฉพาะคำตอบ place) → อ่าน home/{uid} ตรง ๆ (rules: อ่านได้เฉพาะเจ้าของ) · mock อ่านจาก __mockFarm.home */
(function(){
'use strict';
const G=window.G=window.G||{};
if(G.deco&&G.deco._v)return;
const KEY='h2.deco.v1',MAXN=16,POLL0=220,POLL1=1000,FAST_MS=12000,PRE_URL='assets/p3/../h2/nopic/deco_';
const SLOT=/^[a-z]{1,2}[0-9]{1,2}$/,ID=/^d_[a-z0-9_]{1,24}$/;
const FA=()=>G.farm||null,S_=()=>(G.farm&&G.farm.S)||{};
const store=()=>G.S&&G.S.KEYS&&G.S.KEYS[KEY]?G.S:null;
const uidNow=()=>(G.acct&&G.acct.uid)||null;
/* ทำความสะอาดแผนที่ช่อง → ของ: เฉพาะช่อง/ชื่อที่หน้าตาถูก (ข้อมูลนอกไม่ไว้ใจ) */
function clean(h){const o={};if(!h||typeof h!='object'||Array.isArray(h))return o;let n=0;
 Object.keys(h).forEach(k=>{if(n>=MAXN||!SLOT.test(k))return;const v=h[k];if(typeof v!='string'||!ID.test(v))return;o[k]=v;n++;});return o;}
const same=(a,b)=>{a=a||{};b=b||{};const ka=Object.keys(a),kb=Object.keys(b);return ka.length===kb.length&&ka.every(k=>a[k]===b[k]);};

/* ---------- ที่จำ (ภาพอย่างเดียว) ---------- */
const cache={
 get(){const s=store();if(!s)return null;const v=s.json(KEY);if(!v||typeof v!='object'||v.v!==1)return null;
  const u=uidNow();if(!v.u){return null;}                                     /* ไม่มี uid = ใช้ไม่ได้ (set ใส่ uid เสมอ) */
  if(u&&v.u!==u){cache.clear();return null;}   /* บัญชีอื่นในเครื่องเดียวกัน = ไม่ใช้ + ล้าง */
  return {u:v.u||null,h:clean(v.h)};},
 set(h,u){const s=store();if(!s)return;h=clean(h);const o=cache.get();if(o&&same(o.h,h)&&(o.u||null)===(u||null))return;s.json(KEY,{v:1,u:u||null,h});},
 clear(){const s=store();if(s&&s.raw(KEY)!=null)s.raw(KEY,null);}};

/* ---------- ความจริงจากเซิร์ฟเวอร์ ---------- */
let srv=null,srvUid=null,fetching=null,tries=0,tAt=0,epoch=0;       /* srv = home จากเซิร์ฟเวอร์ (null = ยังไม่รู้) */
function emit(n,d){try{document.dispatchEvent(new CustomEvent(n,{detail:d||null}));}catch(e){}}
function setSrv(h,u,auth){if(auth)epoch++;h=clean(h);const ch=srv==null||!same(srv,h)||(u&&srvUid!==u);srv=h;if(u)srvUid=u;if(ch)emit('h2-deco',{home:Object.assign({},h)});return ch;}
function fetchHome(){if(fetching)return fetching;
 fetching=(async()=>{try{const f=FA();if(f&&f.init)await f.init();}catch(e){}
  const A=G.acct,u=A&&A.uid;if(!u)return null;const ep=epoch;
  try{let h;
   if(window.__mockFarm&&window.__mockFarm.home)h=await window.__mockFarm.home(u);
   else if(A._get)h=await A._get('home/'+u);
   else return null;
   if(ep===epoch){setSrv(h||{},u);const f=S_();if(f.home==null)f.home=Object.assign({},srv);}return srv;}   /* ใส่ S.home ถ้ายังว่าง: slotFor (farm.js) จะเห็นช่องที่มีของ ไม่วางทับ (M2) */   /* ระหว่างรอ มีคำตอบ place ใหม่กว่าแล้ว = ทิ้งค่าเก่านี้ */
  catch(e){return null;}})().finally(()=>{fetching=null;});
 return fetching;}
/* สวิตช์ H2: getMe ตอบแล้วว่าปิด = ปิดจริง (ล้างที่จำ) · ตอบไม่ได้/ออฟไลน์ = ไม่รู้ (ไม่ล้าง แต่ไม่แสดงเมื่อฟาร์มปิดอยู่) */
function offKnown(){const g=S_().getMe,f=S_().farm;return !!((g&&typeof g=='object'&&g.h2&&!g.h2.on)||(f&&typeof f=='object'&&f.on===0));}   /* getMe.h2.on=false หรือ farm.state ตอบ on:0 */
function offNow(){const f=FA();return !!(f&&f.known&&f.known()&&!f.on());}
/* ร้านบอกว่าไม่ได้เป็นเจ้าของ → ไม่แสดง (ร้านยังไม่มา = ไม่กรอง) · ของที่เพิ่งวางสำเร็จในรอบนี้ (เซิร์ฟเวอร์ตรวจแล้ว) ยกเว้นจนกว่าร้านจะตอบใหม่ (กันร้านเก่าตัดของที่เพิ่งซื้อ) */
const proven=new Set();
function ownFilter(h){const sh=S_().shop&&S_().shop.deco;if(!sh||typeof sh!='object')return h;const o={};Object.keys(h).forEach(k=>{const d=sh[h[k]];if((d&&d.own)||proven.has(h[k]))o[k]=h[k];});return o;}
/* ของที่ควรอยู่บนจอตอนนี้ */
function want(){if(offNow())return {};
 let h=srv;const f=S_();if(h==null&&f.home&&typeof f.home=='object')h=clean(f.home);   /* home จากคำตอบ place ในรอบนี้ */
 if(h==null){const c=cache.get();h=c?c.h:{};}
 return ownFilter(h);}

/* ---------- ผูกกับฉาก ---------- */
let getF=null,timer=0,t0=0,lastSync=0;
function F(){return getF?getF():null;}
function sync(){const f=F();if(!f||!f.deco||!f.state)return false;
 if(offKnown()){cache.clear();}
 else if(srv!=null&&!offNow()){cache.set(ownFilter(srv),srvUid||uidNow());}
 const w=want();lastSync=performance.now();
 if(same(f.state.home,w))return false;
 f.deco.set(w);return true;}
function poll(){if(!F()){detach();return;}
 sync();
 if(srv==null&&!fetching&&tries<3&&performance.now()-tAt>8000){tries++;tAt=performance.now();fetchHome();}
 if(performance.now()-t0>FAST_MS&&timer){if(srv!=null||tries>=3){clearInterval(timer.id);timer=0;}      /* เลิกตรวจ: เหตุการณ์ h2-* ครอบการเปลี่ยนแล้ว */
  else if(timer.ms==POLL0){clearInterval(timer.id);timer={id:setInterval(poll,POLL1),ms:POLL1};}}}
const onEvt=()=>{if(F())sync();};
function attach(get){detach();getF=get;t0=performance.now();tries=0;tAt=performance.now();
 srv=null;srvUid=null;                                  /* ทุกครั้งที่เข้าฉาก ถามเซิร์ฟเวอร์ใหม่ (ไม่ใช้ค่าค้างของรอบก่อน) */
 sync();                                                /* เฟรมแรก: ใช้ที่จำไว้ทันที */
 ['h2-farm','h2-avail','h2-deco'].forEach(n=>document.addEventListener(n,onEvt));
 timer={id:setInterval(poll,POLL0),ms:POLL0};
 if(!offNow())fetchHome();
 const f=FA();if(f&&f.on&&f.on()&&f.shop&&!S_().shop)f.shop().catch(()=>null);   /* รายการของที่เป็นเจ้าของ (กรองของที่ไม่มีสิทธิ์) · เบื้องหลัง */
 else if(f&&f.init)f.init().then(()=>{if(F()&&f.on()&&!S_().shop)f.shop().catch(()=>null);}).catch(()=>null);}
function detach(){if(timer){clearInterval(timer.id);timer=0;}['h2-farm','h2-avail','h2-deco'].forEach(n=>document.removeEventListener(n,onEvt));getF=null;}

/* ---------- คำตอบ place (home ของจริงจากเซิร์ฟเวอร์) ---------- */
document.addEventListener('h2-farm',e=>{const d=e&&e.detail,r=d&&d.res;if(d&&d.fn=='market'&&d.op=='shop')proven.clear();
 if(d&&d.fn=='farm'&&r&&r.home&&typeof r.home=='object'){if(typeof r.id=='string'&&ID.test(r.id))proven.add(r.id);setSrv(r.home,uidNow(),true);const h=ownFilter(clean(r.home));cache.set(Object.keys(h).length?h:clean(r.home),uidNow());}});

/* ---------- เตรียมโมเดลล่วงหน้า (ตอนเครื่องว่างที่ฮับ/หมู่บ้าน ถ้ามีของที่จำไว้) ---------- */
let pre=0;
function prewarm(){if(pre>=2)return;const A=G.app&&G.app.state;if(A=='loading'||A=='opening'||A=='create'||!G.L||!G.L.wantUrl)return;
 const f=FA(),c=cache.get();if(!c||!Object.keys(c.h).length)return;
 if(!(f&&f.known&&f.known()&&f.on()))return;   /* ยังไม่รู้สวิตช์/ปิดอยู่ = ไม่โหลดล่วงหน้า */
 const lo=window.K&&K.P3&&K.P3.lv?K.P3.lv()>=2:true;
 pre=2;G.L.wantUrl(PRE_URL+'lo.glb',3).catch(()=>null);
 if(!lo)G.L.wantUrl(PRE_URL+'hi.glb',3).catch(()=>null);}
let pw=0,pn=0;const arm=ms=>{clearTimeout(pw);pw=setTimeout(()=>{prewarm();if(pre<2&&++pn<15)arm(4000);},ms);};
if(typeof window!='undefined'&&document)arm(5000);

G.deco={_v:1,KEY,cache,attach,detach,sync,want,fetchHome,prewarm,clean,
 dbg:()=>({live:{timer:!!timer,getF:!!getF},srv,srvUid,cache:cache.get(),want:want(),off:offNow(),offKnown:offKnown(),lastSync})};
})();
