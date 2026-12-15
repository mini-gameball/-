/* WEAR (§20 · เจ้าของ 10 ธ.ค. 06:35) — ตัวผู้เล่นในชุมทาง/หมู่บ้าน/ทุ่งนา ใส่ทุกชิ้นที่ใส่อยู่ (ผม เสื้อ ผ้านุ่ง รองเท้า หมวก acch ของถือ ผ้าคาด accb) + สีผิว
   ทางเดียวกับหน้าตัวละคร (chars/v…/chars/charui.js): chars.json (ผัง atlas · ชิ้นประจำตัว d/own · เมช/ลายของแต่ละชิ้น) · parts.glb (ทรงทุกชิ้น)
     · kid_<b>.jpg (atlas ฐานของตัว) · tiles.jpg (ลายของแต่ละชิ้น) — โฟลเดอร์ chars/ ของเกมดีด (H1_CFG.wearBase หรือคิดจาก marbleUrl แบบ base() ของ marbleChar)
   วิธี (ไม่สลับตัว ไม่ parse ตัวใหม่ = เปลี่ยนชุดทันที): เมชเดิมของตัวฮับ (kla_merged ฯลฯ · โครงกระดูก/ท่าเดิมทั้งหมด) เปลี่ยนเฉพาะ
     geometry = ชิ้นที่เลือกจาก parts.glb รวมเป็นเมชเดียว (draw call เท่าเดิม · ตรวจแล้ว: กระดูก 67 ชิ้นชื่อ/ลำดับ/IBM เท่ากันทุกไฟล์) — ใช้เมื่อมีชิ้นที่ใส่ ≥1
     map      = atlas ใหม่ (kid jpg + เปลี่ยนสีผิวแบบ charui T() + วางลายชิ้นที่ใส่) ใช้ร่วมทุกตัวผู้เล่น — ใช้เมื่อมีชิ้นที่ใส่ หรือสีผิวต่างจากสีประจำตัว
     วัสดุเดิมไม่เปลี่ยน (กะพริบตาของ K.LIFE · แท็ก MAP3 · เงา/แสงเดิม) · ไม่มีงานต่อเฟรม (ไม่มี tick/mixer เพิ่ม) · ผัง atlas ของตัวฮับ = ผังเดียวกับ kid jpg
   ข้อมูล: แคชในเครื่อง marble.cosCache {o:{ช่อง:id}, av:{b,k}} (คีย์ร่วมกับเกมดีด · รูปแบบเดิม) ใช้ทันทีตอนบูต → เซิร์ฟเวอร์ (eq จาก getMe/equip ผ่าน G.acct.call → 'hub-eq')
     มาถึง = ใช้ค่าจริงทันที + เขียนแคชกลับ · แท็บอื่น/กลับจากหน้าตัวละคร (storage · pageshow · visibilitychange) = อ่านแคชใหม่
   กันข้อมูลเก่า/เสีย: ช่องที่ไม่รู้จัก · id รูปแบบผิด · ชิ้นที่ไม่มีใน chars.json (ชิ้นผู้ใหญ่ a:1 / ชิ้นรุ่นใหม่กว่าไฟล์) · ช่องไม่ตรงชิ้น = ใช้ชิ้นประจำตัวของช่องนั้น
     · ตัวพื้นฐาน/สีผิวที่ไม่รู้จัก = ไม่แต่ง/สีประจำตัว · โหลดไฟล์ไม่ได้ = ตัวเดิม (ไม่ error) แล้วลองใหม่รอบหน้า
   ใช้: K.char(name,{…,wear:1}) (ชุมทาง/หมู่บ้าน/ทุ่งนา) · ปิด: ?wear=0 · เทสต์อ่าน K.WEAR.stat() / K.WEAR.log */
(function(){
const T=THREE,K=window.K,G=window.G,C=window.H1_CFG||{};if(!K||K.WEAR)return;
const SLOTS=['shirt','pants','accb','acch','shoes','hair','item'];   /* = ลำดับวางลายของ charui W() */
const MANF='chars.acfe6170.json',TFR=/^tiles\.[0-9a-f]{8}\.jpg$/;   /* W3: chars.json รุ่นใหม่ (ชื่อตามเนื้อหา · เดิมไม่แตะ) */
const OID=/^o_[a-z0-9_]{1,30}$/,KIDS=['kla','keng','fang','oi'],CK='marble.cosCache';
const TONES={light:[212,164,128],tan:[188,134,98],deep:[160,108,78],dark:[122,80,56]};   /* = สีผิวปลายทางของ charui (ตาราง e) */
const TONE0={kla:'tan',keng:'deep',fang:'light',oi:'tan'};   /* = chars.json kids[*].tone — ใช้ตัดสิน "ต้องโหลดไหม" ก่อนมี chars.json เท่านั้น (มีไฟล์แล้วใช้ค่าในไฟล์) */
const own=(o,k)=>!!o&&typeof o=='object'&&Object.prototype.hasOwnProperty.call(o,k);
const W=K.WEAR={on:!/[?&]wear=0/.test(location.search),srv:null,log:[],ms:0,bytes:0,live:[],A:{man:null,geo:null,bones:null,kid:{},tiles:null,P:{},fail:{}}};
const A=W.A,ev=(...a)=>{W.log.push(a);if(W.log.length>60)W.log.shift();};
/* ที่อยู่ไฟล์ชุด (ลองตามลำดับ · chars.json โหลดได้จากที่ไหน = ใช้ที่นั่นทุกไฟล์):
   1) H1_CFG.wearBase (APK/build ตั้งเองได้) 2) โฟลเดอร์ chars/ ของเกมดีดจาก marbleUrl: /-/hub/ → /-/chars/ · /-/test/hub/ → /-/test/ → ../chars/ (แบบ base() ของ marbleChar)
   3) chars/ ของฮับเอง (H1_CFG.chars — APK ที่ไม่มีเกมดีดคู่กันวางไฟล์ชุดไว้ข้าง *_merged.glb ได้) · ไม่เจอเลย = ตัวเดิม + เตือนใน console ครั้งเดียว (ไม่เงียบ) */
W.bases=()=>{const L=[],add=u=>{try{const h=new URL(u,location.href).href;if(L.indexOf(h)<0)L.push(h);}catch(e){}};if(C.wearBase)add(C.wearBase);
 try{const mu=new URL(C.marbleUrl||'../',location.href);add(new URL(/\/test\//.test(mu.pathname)?'../chars/':'chars/',mu).href);}catch(e){}if(C.chars)add(C.chars);return L;};
W.base=()=>A.baseUrl||W.bases()[0];

/* ---------- ข้อมูลที่ต้องการ (อ่านใหม่ทุกครั้งที่มีเหตุการณ์ · ไม่อ่านต่อเฟรม) ---------- */
const okK=k=>own(TONES,k)?k:'';
const cleanO=o=>{const r={};if(!o||typeof o!='object'||Array.isArray(o))return r;SLOTS.forEach(s=>{if(own(o,s)&&typeof o[s]=='string'&&OID.test(o[s]))r[s]=o[s];});return r;};
W.cache=()=>{let c=null;try{c=JSON.parse((G.S?G.S.raw(CK):localStorage.getItem(CK))||'null');}catch(e){c=null;}
 if(!c||typeof c!='object'||Array.isArray(c))return {o:{},av:null};
 const av=c.av&&typeof c.av=='object'&&!Array.isArray(c.av)?{b:KIDS.indexOf(c.av.b)>=0?c.av.b:'',k:okK(c.av.k)}:null;
 return {o:cleanO(c.o),av};};   /* รูปแบบเก่า: o เป็นสตริง/อาร์เรย์ (ก่อนแยกช่อง) = ไม่นับ (เซิร์ฟเวอร์ eqOf ก็ทิ้งแบบเดียวกัน) */
const putCache=(kind,val)=>{try{let c=JSON.parse(localStorage.getItem(CK)||'null');if(!c||typeof c!='object'||Array.isArray(c))c={};
  if(JSON.stringify(c[kind])===JSON.stringify(val))return;c[kind]=val;if(G.S)G.S.raw(CK,JSON.stringify(c));else localStorage.setItem(CK,JSON.stringify(c));}catch(e){}};
/* สีผิว: เซิร์ฟเวอร์ → โปรไฟล์ฮับ → marble.av.k → แคช (ตัว/สีผิวที่เปลี่ยนในเครื่องแต่ยังรอซิงก์ (คิว av) = ค่าในเครื่องก่อน) · ชุด: เซิร์ฟเวอร์ (ถ้ามาแล้ว) → แคชในเครื่อง */
W.want=b=>{const c=W.cache(),s=W.srv;let pk='',pend=false;try{pk=okK(G.S.hub().profile.k);pend=!!(G.acct&&G.acct._pending&&G.acct._pending('av'));}catch(e){}
 let mk='';try{mk=okK(G.S?G.S.raw('marble.av.k'):localStorage.getItem('marble.av.k'));}catch(e){}
 const sk=s&&s.k||'';return {b,k:(pend?pk||mk||sk:sk||pk||mk)||(c.av&&c.av.k)||'',o:s?s.o:c.o,src:s?'srv':'cache'};};

/* ---------- W3 ชุดทอเอง "ขอบทอง" (q:1 · ภาพอย่างเดียว · CAREERS W3) ----------
   chars.json items[id].q1 = แผ่นปะ [sx,sy,w,h,dx,dy] ทับ tile ธรรมดา · ชิ้นไหนเป็นขอบทอง = marble.cosCache.q {id:1} (คีย์ร่วมกับหน้าตัวละคร charui)
   ที่มา: คำตอบร้านตัดชุด (h2-farm op job.tailor · {q, parts}) = ทันที · ชิ้นทอเองที่ใส่อยู่อ่าน wallet/<uid>/inv/<id>/q (สำเร็จ = ครั้งเดียวต่อรอบเปิด · ล้ม = ลองใหม่ 2 วิ → 6 วิ · สูงสุด 3 ครั้ง) */
const CRAFT=/^o_[a-z]+_craft_[a-z0-9_]+$/;
const cleanQ=q=>{const r={};if(q&&typeof q=='object'&&!Array.isArray(q))Object.keys(q).forEach(k=>{if(OID.test(k)&&q[k]===1)r[k]=1;});return r;};
W.goldMap=()=>{let c=null;try{c=JSON.parse((G.S?G.S.raw(CK):localStorage.getItem(CK))||'null');}catch(e){c=null;}return cleanQ(c&&typeof c=='object'?c.q:null);};
const setGold=(id,on)=>{const q=W.goldMap();if(!!q[id]===!!on)return false;if(on)q[id]=1;else delete q[id];putCache('q',q);return true;};
const qT={};
W.pullGold=o=>{const a=G.acct;if(!a||!a.uid||!a._get)return;Object.keys(o||{}).forEach(s=>{const id=o[s];if(typeof id!='string'||!CRAFT.test(id)||qT[id]===-1||(qT[id]|0)>=3||qT[id+'@'])return;
 qT[id]=(qT[id]|0)+1;qT[id+'@']=1;a._get('wallet/'+a.uid+'/inv/'+id+'/q').then(v=>{qT[id]=-1;delete qT[id+'@'];if(setGold(id,v===1))W.refresh('gold');},
  ()=>{setTimeout(()=>{delete qT[id+'@'];if(W.srv)W.pullGold(W.srv.o);},2000*Math.pow(3,qT[id]-1));});});};
document.addEventListener('h2-farm',e=>{const d=e&&e.detail,r=d&&d.res;if(!d||d.op!=='job.tailor'||!r||!r.parts||typeof r.parts!='object')return;
 let ch=false;Object.keys(r.parts).forEach(id=>{if(OID.test(id))ch=setGold(id,r.q===1)||ch;});if(ch)W.refresh('gold');});

/* ---------- แผนการแต่ง (ต้องมี chars.json · ไม่มีไฟล์ = ตัดสินจากข้อมูลดิบว่าต้องโหลดไหม) ---------- */
W.plan=b=>{const w=W.want(b),M=A.man;
 if(!M){const n=Object.keys(w.o).length,td=!!w.k&&w.k!==TONE0[b];return n||td?{need:['man']}:{sig:'none',geo:false,tex:false};}
 const kid=M.kids&&M.kids[b];if(!kid)return {sig:'none',geo:false,tex:false};
 const items={},gold={},gq=W.goldMap();SLOTS.forEach(s=>{const id=w.o[s],it=id&&own(M.items,id)?M.items[id]:null;if(it&&it.slot===s&&typeof it.mesh=='string'&&Array.isArray(it.tile)){items[s]=id;if(gq[id]&&Array.isArray(it.q1)&&it.q1.length)gold[s]=1;}});
 const k=w.k||kid.tone,toneOn=k!==kid.tone&&!!(M.skin&&M.skin[kid.tone]&&TONES[k]),geo=Object.keys(items).length>0,tex=geo||toneOn;
 const kk=toneOn?k:kid.tone,tsig=b+'|'+kk+'|'+SLOTS.map(s=>(items[s]||'')+(gold[s]?'*':'')).join(','),fresh=!(A.tex&&A.tsig===tsig);   /* atlas เดิมตรงแล้ว = ไม่ต้องใช้ภาพต้นทาง */
 const need=[];if(tex&&fresh&&!A.kid[b])need.push('kid');if(geo&&!A.geo)need.push('parts');if(geo&&fresh&&!A.tiles)need.push('tiles');
 const p={b,k:kk,items,gold,geo,tex,src:w.src,need,tsig};if(need.length)return p;
 if(geo){const sel={};let shirt=null;
  SLOTS.forEach(s=>{const mesh=items[s]?M.items[items[s]].mesh:kid.d&&kid.d[s];if(mesh){sel[mesh]=1;if(s=='shirt')shirt=mesh;}});   /* = charui a1() */
  sel[(M.body||{})[shirt||'shirt_tee']]=1;sel.head=1;sel[kid.legs&&A.geo[kid.legs]?kid.legs:'legs']=1;
  (kid.own||[]).forEach(n=>{const r=/^(hair|item|acch)_/.exec(n);if(!(r&&items[r[1]]))sel[n]=1;});   /* ชิ้นติดตัว (ผม/ของถือ/โบว์) ถอดเมื่อช่องนั้นมีชิ้นที่ใส่ — 1 ช่อง 1 ชิ้น */
  p.meshes=Object.keys(sel).filter(n=>own(A.geo,n)).sort();}
 p.sig=(geo?'g':'-')+(tex?'t':'-')+'|'+p.tsig;return p;};

/* ---------- โหลด (ครั้งเดียว · ล้ม = จำไว้ 20 วิ แล้วลองใหม่ได้ · คีย์ผูก URL) ----------
   ดึงตรงเอง ไม่ผ่านแคช G.L.buf: ฮับอยู่ใต้ service worker ของเกมดีด (/-/) ซึ่งตอนออฟไลน์ตอบ /-/chars/* ด้วย index.html (200 text/html)
   → ตรวจ content-type + ไบต์หัวไฟล์ (glb = "glTF" · jpg = FF D8 FF) ไม่ผ่าน = ทิ้ง (ไม่ค้างในแคช) แล้วลองใหม่ภายหลังได้ · นับไบต์ใน G.L เหมือนเดิม */
const url=f=>W.base()+f;
const once=(key,f)=>{if(A.P[key])return A.P[key];if(A.fail[key]&&performance.now()-A.fail[key]<20000)return Promise.reject(new Error('wear-fail '+key));
 A.P[key]=Promise.resolve().then(f).then(v=>{delete A.fail[key];return v;},e=>{A.P[key]=null;A.fail[key]=performance.now();ev('fail',key,String(e&&e.message||e));throw e;});return A.P[key];};
const MAG={glb:[0x67,0x6c,0x54,0x46],jpg:[0xff,0xd8,0xff]};
const getBuf=(u,kind,opt)=>fetch(u,opt).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status+' '+u);if(/text\/html/i.test(r.headers.get('content-type')||''))throw new Error('html '+u);return r.arrayBuffer();})
 .then(b=>{const m=MAG[kind],v=new Uint8Array(b,0,Math.min(4,b.byteLength));if(m&&m.some((x,i)=>v[i]!==x))throw new Error('bad bytes '+u);G.L._count(u,b.byteLength);W.bytes+=b.byteLength;return b;});
const img=buf=>new Promise((res,rej)=>{const u=URL.createObjectURL(new Blob([buf],{type:'image/jpeg'})),im=new Image();
 im.onload=()=>{URL.revokeObjectURL(u);res(im);};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('img'));};im.src=u;});
const ld={
 man:()=>once('man',()=>{const L=W.bases(),errs=[];let i=0;
  const F=[];L.forEach(b=>{F.push([b,MANF],[b,'chars.json']);});   /* แต่ละที่: ไฟล์รุ่นใหม่ก่อน แล้วค่อย chars.json เดิม (APK เก่า) */
  const next=()=>{if(i>=F.length){if(!A.warned){A.warned=1;console.warn('wear: โหลด chars.json ไม่ได้ ('+errs.join(' · ')+') → ตัวผู้เล่นใช้ชุดเดิม · ลองใหม่อัตโนมัติ · APK ตั้ง H1_CFG.wearBase ได้');}throw new Error('chars.json');}
   const [base,fn]=F[i++];return getBuf(base+fn,'json',{cache:'no-cache'}).then(b=>{const m=JSON.parse(new TextDecoder().decode(b));
    if(!m||!m.kids||!m.items||!m.layout)throw new Error('chars.json shape');A.man=m;A.baseUrl=base;return m;}).catch(e=>{errs.push(base+fn+': '+(e&&e.message||e));return next();});};
  return next();}),
 kid:b=>{const u=url('kid_'+b+'.jpg');return once('kid@'+u,()=>getBuf(u,'jpg').then(img).then(im=>{A.kid[b]=im;return im;}));},
 /* tiles.jpg (1024×3776 ≈ 15.5 MB เมื่อถอดรหัส): เก็บไฟล์บีบอัด (~0.5 MB) · ภาพที่ถอดแล้วคืนหน่วยความจำ 30 วิหลังสร้าง atlas (เปลี่ยนชุดหลังจากนั้น = ถอดใหม่จากไฟล์ในหน่วยความจำ ไม่โหลดซ้ำ) */
 tiles:()=>{const u=url(A.man&&TFR.test(A.man.tilesF)?A.man.tilesF:'tiles.jpg');return once('tiles@'+u,()=>(A.tilesBuf&&A.tilesU===u?Promise.resolve(A.tilesBuf):getBuf(u,'jpg').then(b=>{A.tilesBuf=b;A.tilesU=u;return b;})).then(img).then(im=>{A.tiles=im;return im;}));},
 parts:()=>{const u=url('parts.glb');return once('parts@'+u,()=>getBuf(u,'glb').then(buf=>new Promise((res,rej)=>new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).parse(buf,'',res,rej))).then(g=>{
  const geo={};let bones=null;g.scene.traverse(o=>{if(o.isMesh&&o.geometry&&!own(geo,o.name))geo[o.name]=o.geometry;if(o.isSkinnedMesh&&!bones)bones=o.skeleton.bones.map(x=>x.name);});
  if(!bones)throw new Error('parts: no skin');A.geo=geo;A.bones=bones;return geo;}));}};
let relT=null;
W.releaseTiles=()=>{clearTimeout(relT);relT=null;if(!A.tiles)return;A.tiles=null;Object.keys(A.P).forEach(k=>{if(k.indexOf('tiles@')===0)A.P[k]=null;});ev('tiles-free');};
/* ดาวน์โหลดเริ่มคู่ขนานทันที (ไม่รอ chars.json) เมื่อข้อมูลดิบบอกว่ามีชิ้นที่ใส่ — ใช้ตอนบูตให้มาพร้อมตัวละคร */
W.kick=b=>{if(!W.on||KIDS.indexOf(b)<0)return;const w=W.want(b),n=Object.keys(w.o).length,td=!!w.k&&w.k!==TONE0[b];if(!n&&!td)return;
 const q=f=>f().catch(()=>null);q(ld.man);q(()=>ld.kid(b));if(n){q(ld.parts);if(!A.tiles)q(()=>ld.man().then(()=>ld.tiles()));}};   /* ชื่อไฟล์ลายอยู่ใน chars.json → รอ manifest (ไฟล์เล็ก) ก่อน */
/* ลองใหม่เอง (ออฟไลน์/ไฟล์เสีย): 21 วิ → 63 วิ → 189 วิ · กลับมาออนไลน์ = ลองทันที */
let rT=null,rN=0;const retryLater=()=>{if(rT||rN>=3)return;rT=setTimeout(()=>{rT=null;rN++;W.refresh('retry');},21000*Math.pow(3,rN));};
addEventListener('online',()=>{A.fail={};rN=0;W.refresh('online');});
/* โหลดทุกอย่างที่แผนของตัว b ต้องใช้ → resolve เสมอ (สำเร็จ/ล้ม) */
W.load=b=>{if(!W.on||KIDS.indexOf(b)<0)return Promise.resolve(false);W.kick(b);
 const p0=W.plan(b);if(!p0.need)return Promise.resolve(true);
 return (A.man?Promise.resolve(A.man):ld.man()).then(()=>{const p=W.plan(b);if(!p.need||!p.need.length)return true;
   return Promise.all(p.need.map(k=>k=='kid'?ld.kid(b):k=='parts'?ld.parts():k=='tiles'?ld.tiles():ld.man())).then(()=>true);})
  .then(ok=>{rN=0;return ok;},e=>{console.warn('wear load',e&&e.message);retryLater();return false;});};
const wait=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(false),ms))]);
W.prep=(b,ms)=>wait(W.load(b),ms||8000);   /* บูต: รอไฟล์ก่อนสร้างฉาก (ตัวแรกที่เห็นใส่ชุดแล้ว) · เกินเวลา = ไปต่อ แล้วแต่งเมื่อไฟล์มา */

/* ---------- atlas (ใช้ร่วมทุกตัวผู้เล่น · สร้างใหม่เฉพาะเมื่อชุด/สีผิวเปลี่ยน) ---------- */
function recolor(g,f,t,L){['face','skin','hair'].forEach(r=>{const q=L[r];if(!q)return;const d=g.getImageData(q[0],q[1],q[2],q[3]),a=d.data;   /* = charui T() */
 for(let i=0;i<a.length;i+=4){const x=a[i]/f[0],y=a[i+1]/f[1],z=a[i+2]/f[2],m=(x+y+z)/3;
  if(m<.55||m>1.35||Math.abs(x-m)>.12||Math.abs(y-m)>.12||Math.abs(z-m)>.12)continue;a[i]=Math.min(255,t[0]*x);a[i+1]=Math.min(255,t[1]*y);a[i+2]=Math.min(255,t[2]*z);}
 g.putImageData(d,q[0],q[1]);});}
function baseCv(b,k){const key=b+'|'+k;if(A.base&&A.baseKey===key)return A.base;
 const cv=A.base||(A.base=document.createElement('canvas'));cv.width=cv.height=1024;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(A.kid[b],0,0,1024,1024);
 const kid=A.man.kids[b],f=A.man.skin&&A.man.skin[kid.tone],t=TONES[k];if(f&&t&&k!==kid.tone)recolor(g,f,t,A.man.layout);A.baseKey=key;return cv;}
function atlas(p,ref){if(A.tex&&A.tsig===p.tsig)return A.tex;
 if(!A.atlas){A.atlas=document.createElement('canvas');A.atlas.width=A.atlas.height=1024;}
 const g=A.atlas.getContext('2d'),L=A.man.layout;g.drawImage(baseCv(p.b,p.k),0,0);
 SLOTS.forEach(s=>{const id=p.items[s];if(!id||!L[s])return;const it=A.man.items[id],t=it.tile,l=L[s];g.drawImage(A.tiles,t[0],t[1],t[2],t[3],l[0],l[1],l[2],l[3]);
  if(p.gold&&p.gold[s]){const kx=l[2]/t[2],ky=l[3]/t[3];it.q1.forEach(r=>{if(Array.isArray(r)&&r.length===6)g.drawImage(A.tiles,r[0],r[1],r[2],r[3],l[0]+r[4]*kx,l[1]+r[5]*ky,r[2]*kx,r[3]*ky);});}});   /* W3 ขอบทอง q:1 = แผ่นปะ [sx,sy,w,h,dx,dy] */
 if(A.tiles){clearTimeout(relT);relT=setTimeout(W.releaseTiles,30000);}
 if(!A.tex){const x=A.tex=new T.CanvasTexture(A.atlas);x.flipY=false;x.colorSpace=T.SRGBColorSpace;x.name='wear_atlas';
  if(ref){x.wrapS=ref.wrapS;x.wrapT=ref.wrapT;x.magFilter=ref.magFilter;x.minFilter=ref.minFilter;x.anisotropy=ref.anisotropy;}
  x.userData.keep=true;if(K.keepT)K.keepT.add(x);}   /* keep: กลางฉากไม่ทิ้ง · ออกจากฉาก K.dispose คืน GPU ได้ (canvas ยังอยู่ ใช้ใหม่ = อัปโหลดเอง) */
 else A.tex.needsUpdate=true;A.tsig=p.tsig;return A.tex;}

/* ---------- geometry: รวมชิ้นจาก parts.glb เป็นเมชเดียว · ดัชนีกระดูกแปลงตามชื่อ (ปกติตรงกันทุกตัว) ---------- */
function remap(sk){const names=sk.bones.map(x=>x.name),key=names.join(',');if(A.rmKey===key)return A.rm;
 const m=A.bones.map(n=>names.indexOf(n));if(m.some(i=>i<0))throw new Error('wear: กระดูกไม่ตรง');A.rmKey=key;A.rm=m;return m;}
function compose(names,sk){const rm=remap(sk),src=names.map(n=>A.geo[n]);let nv=0,ni=0;
 src.forEach(g=>{nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;});
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),J=new (rm.length<256?Uint8Array:Uint16Array)(nv*4),Wt=new Float32Array(nv*4),I=new (nv<65536?Uint16Array:Uint32Array)(ni);
 let vo=0,io=0;const cp=(dst,a,sz,o)=>{if(!a)return;if(!a.isInterleavedBufferAttribute&&!a.normalized&&a.itemSize===sz&&a.array instanceof Float32Array){dst.set(a.array.subarray(0,a.count*sz),o*sz);return;}
  for(let i=0;i<a.count;i++)for(let c=0;c<sz;c++)dst[(o+i)*sz+c]=a.getComponent(i,c);};
 src.forEach(g=>{const a=g.attributes,n=a.position.count;cp(P,a.position,3,vo);cp(N,a.normal,3,vo);cp(U,a.uv,2,vo);cp(Wt,a.skinWeight,4,vo);
  const si=a.skinIndex;if(si)for(let i=0;i<n;i++)for(let c=0;c<4;c++){const j=si.getComponent(i,c);J[(vo+i)*4+c]=rm[j]>=0?rm[j]:0;}
  if(g.index){const ix=g.index;for(let i=0;i<ix.count;i++)I[io+i]=ix.getX(i)+vo;io+=ix.count;}else{for(let i=0;i<n;i++)I[io+i]=vo+i;io+=n;}vo+=n;});
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(P,3));geo.setAttribute('normal',new T.BufferAttribute(N,3));geo.setAttribute('uv',new T.BufferAttribute(U,2));
 geo.setAttribute('skinIndex',new T.BufferAttribute(J,4));geo.setAttribute('skinWeight',new T.BufferAttribute(Wt,4));geo.setIndex(new T.BufferAttribute(I,1));
 geo.computeBoundingBox();geo.computeBoundingSphere();geo.name='wear';return geo;}

/* ---------- แต่งตัวหนึ่งตัว (ทำทันทีในเฟรมเดียว · ไฟล์ยังไม่ครบ = คืน false แล้วแต่งเมื่อมา) ---------- */
const meshOf=s=>{let m=null;s.traverse(o=>{if(!m&&o.isSkinnedMesh&&o.material&&!Array.isArray(o.material))m=o;});return m;};
W.apply=s=>{if(!W.on||!s||!s.userData)return false;const u=s.userData,b=u.name;if(KIDS.indexOf(b)<0)return false;
 const m=meshOf(s);if(!m)return false;if(!u.wear0)u.wear0={geo:m.geometry,map:m.material.map};
 let p;try{p=W.plan(b);}catch(e){console.warn('wear plan',e);return false;}
 if(p.need&&p.need.length){W.load(b).then(ok=>{if(ok)W.refresh('load');});return false;}
 if(u.wearSig===p.sig)return true;const t0=performance.now(),o=u.wear0;
 try{const g0=m.geometry,g1=p.geo?compose(p.meshes,m.skeleton):o.geo;
  const t1=p.tex?atlas(p,o.map):o.map;
  if(g1!==g0){m.geometry=g1;g0.dispose();}   /* ตัวเดิม (o.geo) = คืน GPU แต่เก็บข้อมูลไว้ใช้กลับ · ชุดก่อนหน้า = ทิ้ง */
  if(m.material.map!==t1){const old=m.material.map;m.material.map=t1;if(old&&old===o.map)old.dispose();}
 }catch(e){console.warn('wear apply',e&&e.message);return false;}
 u.wearSig=p.sig;W.ms=+(performance.now()-t0).toFixed(2);ev('apply',b,p.sig,W.ms,p.src);return true;};
/* ตัวที่ต้องตามแต่ง: เก็บคู่ (ตัว, เวที) · เวทีถูกทิ้ง/ตัวถูกถอด = ลบออก (ไม่ค้างอ้างอิงฉากเก่า) */
const prune=()=>{W.live=W.live.filter(e=>e.s.parent&&e.st&&e.st.scene&&K.stages.has(e.st));};
W.refresh=why=>{if(!W.on)return;prune();let n=0;W.live.forEach(e=>{if(W.apply(e.s))n++;});ev('refresh',why,n);return n;};

/* ---------- ข้อมูลจริงจากเซิร์ฟเวอร์ (eq ของ getMe/equip/buy) → ใช้ทันที + จำในเครื่อง (รูปแบบเดียวกับเกมดีด reconcile) ---------- */
W.fromEq=eq=>{if(!eq||typeof eq!='object')return;const o=cleanO(eq.o),av=eq.av&&typeof eq.av=='object'?eq.av:null;
 const b=av&&KIDS.indexOf(av.b)>=0?av.b:'',k=av?okK(av.k):'';W.srv={o,k,b,t:Date.now()};
 putCache('o',o);W.pullGold(o);if(b){const pa=W.cache().av,kk=k||(pa&&pa.b===b&&pa.k)||'';putCache('av',kk?{b,k:kk}:{b});}W.refresh('srv');};   /* ไม่มีสีผิวในคำตอบ = คงสีเดิมในแคช ไม่เขียน k:'' */
/* แคชเปลี่ยนจากที่อื่น (แท็บเกมดีด/หน้าตัวละคร · กลับมาจาก bfcache) = ข้อมูลใหม่กว่าที่เซิร์ฟเวอร์ตอบรอบก่อน */
const fromCache=why=>{const c=W.cache();if(W.srv){W.srv.o=c.o;if(c.av&&c.av.k)W.srv.k=c.av.k;}W.refresh(why);};
addEventListener('hub-eq',e=>W.fromEq(e&&e.detail&&e.detail.eq));
addEventListener('storage',e=>{if(e.key===CK||e.key==='marble.av.k'||e.key===null)fromCache('storage');});
addEventListener('pageshow',e=>{if(e.persisted)fromCache('pageshow');});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&W.live.length)fromCache('visible');});
addEventListener('hub-acct',()=>{if(W.live.length)W.refresh('acct');});   /* สีผิวจากเซิร์ฟเวอร์ (_pull เขียน marble.av.k/โปรไฟล์) */
if(G.acct&&G.acct.lastEq)W.fromEq(G.acct.lastEq);

/* ---------- ห่อ K.char: ตัวที่ขอ wear (ผู้เล่น) = แต่งก่อนคืนตัว (ไฟล์พร้อมแล้ว = เฟรมแรกใส่ชุดเลย · ยังไม่พร้อม = รอไม่เกิน 4 วิ แล้วแต่งตามมา) ---------- */
const char0=K.char;
K.char=(name,o)=>{const st=K.st,p=char0(name,o);if(!W.on||!o||!o.wear)return p;
 return p.then(s=>{if(!s)return s;const done=()=>{W.apply(s);return s;};
  try{prune();W.live.push({s,st});const pl=W.plan(name);if(pl.need&&pl.need.length)return wait(W.load(name),4000).then(done);W.apply(s);}catch(e){console.warn('wear',e);}return s;});};   /* แต่งไม่ได้ = คืนตัวเดิมเสมอ (ฉากไม่ล้ม) */
W.stat=()=>{const pl=G.player,p=KIDS.indexOf(pl)>=0?W.plan(pl):null;
 return {on:W.on,b:pl,base:A.baseUrl||null,bases:W.bases(),tiles:!!A.tiles,plan:p&&{sig:p.sig,need:p.need,items:p.items,gold:p.gold,k:p.k,geo:p.geo,tex:p.tex,meshes:p.meshes},srv:W.srv,live:W.live.length,ms:W.ms,bytes:W.bytes,
  dressed:W.live.map(e=>({stage:e.st.name,sig:e.s.userData.wearSig||null,v:(meshOf(e.s)||{geometry:{attributes:{position:{count:0}}}}).geometry.attributes.position.count}))};};
})();
