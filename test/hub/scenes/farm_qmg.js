/* F3 (CAREERS · 15 ธ.ค. 2026) — มินิเกมคุณภาพของไร่/สวนแบบท่าในฉาก (G.FQ3) · แทนภาพ 2D ของ G.JMG ที่จุดเดียว FC.qmg (scenes/farm.js)
   เวลา/การจดแตะ/ทางออก (Back/ปิด/ซ่อนแท็บ/ttl → h:[]) = ของ G.JMG ทั้งหมดผ่าน o.view → เซิร์ฟเวอร์ (h2jobs.mgJudge) ตรวจเหมือนกันทุกอย่าง · ไฟล์นี้วาดภาพอย่างเดียว ไม่ส่งอะไร
   ชนิด (mg ของพืช): harvest ข้าวโพด/ถั่วลิสง/มัน (แตะฝัก/กอ → ลงตะกร้า) · pick มะละกอ/กล้วย/มะม่วง (แตะผลสุก → ลงตะกร้า) · ทุเรียน (pick) = พ่อหย่อนเชือก หลานแตะรับ
     cane อ้อย = หลานปัดขวางโคนลำ พ่อฟัน (หลานไม่ถือพร้า) แล้วแตะมัดรวม · latex ยางก้อนถ้วย = แตะถ้วยที่เต็ม ก้อนยางเทลงถัง (ไม่แสดงมีดกรีด)
   §18: หลานยืนทางเดินกลางชิดขอบข้างแปลง หันเข้าหาเป้า ท่าทั้งตัวจากคลิป (FC.poseStart/poseFrame) เอน/หันตามเป้า (FC.aimFn) · ไม่มีมือ/ของลอย (ผลบินลงตะกร้า · เชือกผูกกระดูก PropHand ของพ่อ)
   งบ (เทียบ B10-3D ≤ +5 draw): ผล/เป้า InstancedMesh 1 + ตะกร้า/ถัง 1 + พ่อ 1 + เชือก InstancedMesh 1 = ≤ 4 · ไม่มี texture ใหม่ (สีต่อ instance) · ผลเก็บ = ซ่อนส่วน "พร้อมเก็บ" ของต้นจริงชั่วคราว (F.extPlot st 3)
   ปิด (close) = คืน GPU ของทุกชิ้น (K.release) · พ่อ (pho) สร้างครั้งแรกที่ต้องใช้ แล้วซ่อนไว้จนออกฉาก (ไม่ parse glb ซ้ำ · ไม่กินช่องเงาวงกลมเพิ่ม)
   ใช้: const V=await G.FQ3.open(plotId) → null (ใช้ภาพ 2D) | {bind(r)→view|null, close()} · ภาษา: ไทยก่อน (G.lang()=='en' = อังกฤษ) */
(function(){
'use strict';
const G=window.G=window.G||{};
if(G.FQ3)return;
const S={
 th:{corn:['เก็บข้าวโพด','แตะฝักเมื่อวงกลมหดชนเป้า'],peanut:['ถอนถั่วลิสง','แตะกอถั่วเมื่อวงกลมหดชนเป้า'],cassava:['ถอนมันสำปะหลัง','แตะหัวมันเมื่อวงกลมหดชนเป้า'],
  papaya:['เก็บมะละกอ','แตะผลสุกเมื่อวงกลมหดชนเป้า'],banana:['เก็บกล้วย','แตะหวีกล้วยเมื่อวงกลมหดชนเป้า'],mango:['เก็บมะม่วง','แตะผลสุกเมื่อวงกลมหดชนเป้า'],
  durian:['รับทุเรียน','พ่อหย่อนเชือก แตะรับเมื่อวงกลมหดชนเป้า'],sugarcane:['เก็บอ้อย','ปัดขวางโคนลำให้พ่อฟัน แล้วแตะมัดรวม'],rubber_cup:['เก็บยางก้อนถ้วย','แตะถ้วยที่เต็มแล้วเทลงถัง'],cut:'ปัด',tie:'มัด'},
 en:{corn:['Pick corn','Tap the cob when the ring meets it'],peanut:['Pull peanuts','Tap the plant when the ring meets it'],cassava:['Pull cassava','Tap the root when the ring meets it'],
  papaya:['Pick papaya','Tap ripe fruit when the ring meets it'],banana:['Pick bananas','Tap a hand when the ring meets it'],mango:['Pick mangoes','Tap ripe fruit when the ring meets it'],
  durian:['Catch durian','Dad lowers it by rope: tap to catch on the ring'],sugarcane:['Sugarcane','Swipe the base for Dad to cut, then tap to bundle'],rubber_cup:['Rubber cups','Tap full cups to pour into the bucket'],cut:'Swipe',tie:'Bundle'}};
const L=k=>{const D=G.lang&&G.lang()==='en'?S.en:S.th;return D[k]||S.th[k];};
/* พืช → ชนิดภาพ · ตำแหน่งผล/ฝักในพิกัดต้น (ตรงกับรูปทรงใน scenes/farm_build.js XGEO ระดับ 4) · at() = [x,y,z, ขนาด octahedron x,y,z] · deco = ชิ้นประกอบที่ไม่ใช่เป้า */
const ON=(c,R,th,ph,k)=>[c[0]+R[0]*Math.cos(th)*Math.cos(ph)*k,c[1]+R[1]*Math.sin(ph)*k,c[2]+R[2]*Math.sin(th)*Math.cos(ph)*k];
const CROP={
 corn:{t:'row',clip:'Idle',hit:'Interact',col:0xd8c45c,at:()=>[[.75,1.2],[1.0,2.2]].map(q=>[Math.cos(q[1])*.08,q[0],Math.sin(q[1])*.08,.075,.2,.075])},
 peanut:{t:'row',clip:'Squat_Aim',hit:'Squat_Flick',col:0xd8b07a,at:()=>[[0,.05,.13,.12,.05,.08]]},
 cassava:{t:'row',clip:'Squat_Aim',hit:'Squat_Flick',col:0x96603a,at:()=>[[.02,.05,.2,.21,.07,.07]]},
 papaya:{t:'tree',clip:'Idle',hit:'Interact',col:0xec9a32,at:()=>[0,1,2,3,4].map(i=>{const a=.6+i*.5;return [Math.cos(a)*.12,1.74+(i%2)*.12,Math.sin(a)*.12,.085,.135,.085];})},
 banana:{t:'tree',clip:'Idle',hit:'Interact',col:0xd2cc52,at:()=>[0,1,2,3].map(i=>[0,1.27-i*.1,.3+i*.02,.135-i*.012,.058,.135-i*.012]),
  deco:[[0,1.08,.33,.024,.26,.024,0x7a9a40],[0,.88,.36,.05,.09,.05,0x8a2c48]]},   /* ก้านเครือ + หัวปลี (ระดับ 4 ของต้นถูกซ่อนตอนเล่น) */
 mango:{t:'tree',clip:'Idle',hit:'Interact',col:0xe8c040,at:()=>[0,1,2,3,4,5,6,7,8,9].map(i=>ON([0,1.95,0],[1.22,.8,1.22],.2+i*.3,-.34+(i%3)*.2,1.05).concat([.09,.125,.09]))},
 durian:{t:'durian',clip:'Idle',hit:'Interact',col:0x8e8e36},
 sugarcane:{t:'cane',clip:'Idle',hit:'Interact',col:0x8a5446},
 rubber_cup:{t:'latex',clip:'Idle',hit:'Interact',col:0xf2eee2}};
/* กล้อง (§18.3 หลัง-เหนือไหล่ · หมุนตามลำตัว 35%): หลานยืนทางเดินกลางระหว่างแถวไร่กับแถวสวน (โล่ง) ชิดขอบข้างแปลง หันเข้าหาต้น/กลางแปลง
   กล้องถอยไปตามทางเดิน (ทิศใต้) → เส้นสายตาไม่ผ่านแปลงข้างเคียงที่มีต้นสูงถึง ~3.4 ม. · p/l = [ถอย, สูง, fov, k, ly] จอตั้ง/จอนอน · k = จุดมอง (สัดส่วนจากตัวไปเป้ากลาง · จอตั้งแคบ = ใกล้ตัว ให้เห็นทั้งหลานและเป้า) · ly = ความสูงจุดมอง */
const CAM={tree:{p:[3.6,3.7,58,.38,1.2],l:[3.0,3.7,48,.38,.85]},dur:{p:[3.4,3.6,58,.3,1.1],l:[2.9,3.6,48,.3,.8]},row:{p:[3.4,3.9,56,.33,.45],l:[2.8,3.6,46,.36,.3]}};
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
let A=null,DAD=null;   /* A = รอบที่เปิดอยู่ · DAD = {st,o} พ่อของฉากนี้ (ซ่อนไว้ระหว่างรอบ) */
const T3=()=>window.THREE;
function hud(on){Array.from(document.querySelectorAll('#screen>.abs')).concat([document.getElementById('hud')]).forEach(e=>e&&(e.style.visibility=on?'':'hidden'));}
/* พ่อ: K.char ครั้งแรกของฉาก (glb โหลดไว้แล้วตอนเริ่มเกม) · ไม่ลงทะเบียน LIFE (ท่าสุ่มจะทับท่าทำงาน) · ไม่ทันใน 4 วิ = รอบนี้ไม่มีพ่อ → ภาพ 2D
   โหลดครั้งเดียวต่อฉาก (DADP): รอบถัดไปที่เริ่มก่อนพ่อมาถึงรอสัญญาเดิม (ไม่สร้างตัวซ้อนที่ซ่อนอยู่) · มาถึงแล้วซ่อนไว้ก่อน แสดงเฉพาะรอบที่ยังรออยู่ */
let DADP=null;
function dadPut(st,o,x,z,ry){o.visible=true;o.position.set(x,0,z);o.rotation.y=ry;if(o.userData.blob!=null)K.setBlob(o.userData.blob,x,0,z,o.userData.h*.55,st);K.play(o,'Idle',0);return o;}
function dadGet(st,x,z,ry){if(DAD&&DAD.st===st&&DAD.o&&DAD.o.parent)return Promise.resolve(dadPut(st,DAD.o,x,z,ry));
 if(!K.char||K.st!==st)return Promise.resolve(null);
 if(!DADP||DADP.st!==st){const p=K.char('pho',{x,z,ry,h:2.2,anim:'Idle',life:false}).then(o=>{if(DADP&&DADP.p===p)DADP=null;if(!o)return null;if(FC().st!==st){K.dropChar(o,st);return null;}DAD={st,o};dadHide();return o;},()=>{if(DADP&&DADP.p===p)DADP=null;return null;});DADP={st,p};}
 let late=false;const q=DADP.p.then(o=>!late&&o&&DAD&&DAD.o===o&&FC().st===st?dadPut(st,o,x,z,ry):null);
 return Promise.race([q,new Promise(r=>setTimeout(()=>{late=true;r(null);},4000))]);}
function dadHide(){const o=DAD&&DAD.o;if(!o)return;o.visible=false;if(o.userData.blob!=null&&DAD.st&&DAD.st.blobs)K.setBlob(o.userData.blob,0,-60,0,.01,DAD.st);if(o.userData.mx)o.userData.mx.stopAllAction();o.userData.act=null;o.userData.actName=null;}
const FC=()=>G.SC&&G.SC.farm;
/* ---------- เปิดรอบ: เดินไปช่องหน้าแปลง ตั้งท่า สร้างของ (ก่อน mgStart) ---------- */
async function open(id){
 const fc=FC(),TT=T3();if(A||!fc||!fc.st||!fc.F||!fc.F.extInst||!TT||!window.FARMB||!G.farm)return null;
 const p=G.farm.plot(id),cid=p&&p.c,C=CROP[cid],d=(FARMB.XPLOTS||[]).find(q=>q.id===id),M=fc.F.extInst(id);
 if(!C||!d||!M||!M.length||!fc.A.player)return null;
 /* ยืนทางเดินกลาง (ระหว่างแถวไร่กับแถวสวน · โล่ง) ชิดขอบข้างแปลง หันเข้าหาเป้ากลาง (ต้นไม้/กลางแปลง) · s = ฝั่งทางเดิน (ไร่ +x · สวน -x) · พ่อยืนทางเดินด้านหน้า (ทิศเหนือ) */
 const st=fc.st,s=d.kind=='field'?1:-1,spot=[d.x+s*(d.w/2+.32),d.z+.55],need=C.t=='durian'||C.t=='cane';
 const fo=C.t=='row'?[d.x,d.z]:C.t=='cane'?[d.x+s*.7,d.z]:[M.reduce((v,m)=>v+m.elements[12],0)/M.length,M.reduce((v,m)=>v+m.elements[14],0)/M.length],S0=spot.slice(),F0=fo.slice(),NW=K.MV&&K.MV.on?K.MV.fq.spot(C,M,d,s,spot,fo,wp):0,Y0=Math.atan2(fo[0]-spot[0],fo[1]-spot[1]);
 const dadAt=K.MV&&K.MV.on&&C.t=='cane'?K.MV.fq.dad(d,s):[spot[0]+s*.12,spot[1]-(K.MV&&K.MV.on?1.55:1.1)];
 G.P&&G.P.clear();hud(false);
 const dp=need?dadGet(st,dadAt[0],dadAt[1],Y0):Promise.resolve(null);
 const ck=C.t=='row'||C.t=='cane'?'row':C.t=='durian'?'dur':'tree';
 await fc.poseStart(cid,d,{spot,Y0,clip:C.clip,cam:NW&&/^(tree|latex)$/.test(C.t)?camFn(ck,S0,F0,s,Y0):camFn(ck,spot,fo,s,Y0),settle:350});
 const dad=await dp;
 if(fc.st!==st||!fc.mgP||(need&&!dad)){if(dad)dadHide();if(fc.mgP&&fc.mgP.st===st)fc.poseEnd();else if(fc.st!==st)fc.mgP=null;hud(true);if(fc.st===st){fc.camTo(fc.base());fc.pins();}return null;}
 const a=A={id,cid,C,d,s,Y0,st,spot,M,dad,g:new TT.Group(),ims:[],t:0,res:[],done:[],aim:null,r:null,ev:null,closed:false};a.g.name='fq3';st.scene.add(a.g);
 try{build(a);}catch(e){console.warn('fq3 build',e);close(a);return null;}
 fc.aimFn=()=>A===a?a.aim:null;
 return {bind:r=>bind(a,r),close:()=>close(a)};}
function camFn(k,b,fo,s,Yb){const Q=CAM[k];return (P,yaw)=>{const q=K.W<K.H?Q.p:Q.l,dy=Math.max(-.8,Math.min(.8,wrap(yaw-Yb)))*.35,cs=Math.cos(dy),sn=Math.sin(dy),
  R=(x,z)=>[b[0]+x*cs+z*sn,b[1]-x*sn+z*cs],pc=R(s*.7,q[0]),pl=R((fo[0]-b[0])*q[3],(fo[1]-b[1])*q[3]);
  return {pos:[pc[0],q[1],pc[1]],look:[pl[0],q[4],pl[1]],fov:q[2]};};}
/* ---------- ของในรอบ ---------- */
const v3=(x,y,z)=>new (T3().Vector3)(x,y,z);
const wp=(M,l)=>v3(l[0],l[1],l[2]).applyMatrix4(M);
const sc=M=>{const s=new (T3().Vector3)();M.decompose(new (T3().Vector3)(),new (T3().Quaternion)(),s);return (s.x+s.y+s.z)/3;};
function im(a,geo,n,col){const TT=T3(),m=new TT.MeshLambertMaterial({color:0xffffff}),o=new TT.InstancedMesh(geo,m,n);o.count=0;o.frustumCulled=false;o.castShadow=false;o.receiveShadow=false;
 for(let i=0;i<n;i++)o.setColorAt(i,K.col(col));a.g.add(o);a.ims.push(o);return o;}
function lathe(a,pts,col){const TT=T3(),g=new TT.LatheGeometry(pts.map(q=>new TT.Vector2(q[0],q[1])),10),m=new TT.MeshLambertMaterial({color:K.col(col),side:TT.DoubleSide}),o=new TT.Mesh(g,m);o.castShadow=false;a.g.add(o);return o;}
/* ตะกร้าสาน/เข่ง/ถังยาง: ทรงกลึง 1 draw · วางทางเดินข้างหน้าตัวหลาน (ทิศเหนือ · กล้องเห็น ไม่บังตัว) */
function box(a,kind,x,z){const P=kind=='bucket'?[[0,0],[.13,0],[.15,.28],[.155,.29],[.145,.29]]:kind=='khaeng'?[[0,0],[.18,0],[.27,.34],[.29,.36],[.27,.36]]:[[0,0],[.15,0],[.2,.17],[.22,.19],[.2,.19]];
 const o=lathe(a,P,kind=='bucket'?0x5f7f96:0xb08a50);o.position.set(x,0,z);a.box=o;a.boxTop=v3(x,kind=='bucket'?.24:kind=='khaeng'?.3:.15,z);return o;}
function build(a){const TT=T3(),C=a.C,s=a.spot,fc=FC(),OCT=new TT.OctahedronGeometry(1,0);a.D=new TT.Object3D();
 if(C.t=='row'||C.t=='tree'){
  const L0=[];a.M.forEach((M,k)=>C.at().forEach((l,j)=>L0.push({p:wp(M,l),s:[l[3],l[4],l[5]].map(v=>v*sc(M)),ry:Math.atan2(M.elements[8],M.elements[10]),k,j,col:C.col})));
  if(C.deco)a.M.forEach(M=>C.deco.forEach(l=>L0.push({p:wp(M,l),s:[l[3],l[4],l[5]].map(v=>v*sc(M)),ry:0,col:l[6],deco:1})));
  a.items=L0;a.fr=im(a,OCT,L0.length,C.col);L0.forEach((q,i)=>a.fr.setColorAt(i,K.col(q.col)));
  box(a,'basket',s[0]+a.s*.05,s[1]-.5);}
 else if(C.t=='durian'){
  a.fr=im(a,new TT.OctahedronGeometry(1,1),8,C.col);
  const fx=Math.sin(a.Y0),fz=Math.cos(a.Y0),tc=wp(a.M[0],[0,0,0]);a.C0=K.MV&&K.MV.on?v3(s[0]+fx*.54-fz*.10,1.10,s[1]+fz*.54+fx*.10):v3(s[0]+fx*.38-fz*.16,.82,s[1]+fz*.38+fx*.16);   /* จุดรับ = หน้ามือ เยื้องขวา */
  const hx=a.C0.x-tc.x,hz=a.C0.z-tc.z,hl=Math.hypot(hx,hz)||1;a.A0=v3(tc.x+hx/hl*.9,1.78,tc.z+hz/hl*.9);a.top=v3(a.A0.x+hx/hl*.06,K.MV&&K.MV.on?1.58:1.36,a.A0.z+hz/hl*.06);   /* กิ่งคล้องเชือก = ขอบพุ่มทางจุดรับ · ลูกเริ่มหย่อนใต้พุ่ม */
  a.rope=im(a,new TT.CylinderGeometry(1,1,1,4,1,true).translate(0,.5,0),2,0x6a5232);a.rope.count=2;
  a.ph=a.dad.getObjectByName('PropHand');a.dad.rotation.y=Math.atan2(a.A0.x-a.dad.position.x,a.A0.z-a.dad.position.z);K.play(a.dad,'Ring_Bell',.2);
  box(a,'khaeng',s[0]+a.s*.08,s[1]-.55);}
 else if(C.t=='cane'){
  const P=a.M.map(M=>wp(M,[0,0,0])).sort((u,v)=>v.z-u.z||u.x-v.x),z0=P[0].z;a.clumps=P.filter(q=>Math.abs(q.z-z0)<.2).sort((u,v)=>Math.abs(u.x-s[0])-Math.abs(v.x-s[0]));
  a.fr=im(a,new TT.CylinderGeometry(.03,.036,1,5,1,true).translate(0,.5,0),16,C.col);a.pile=v3(a.d.x+a.s*(a.d.w/2-.14),.05,a.d.z+a.d.d/2-.2);a.LIE=v3(0,.02,-1).normalize();a.pmid=a.pile.clone().addScaledVector(a.LIE,.75);if(K.MV&&K.MV.on)K.MV.fq.cane(a);}   /* กอใกล้ตัวก่อน · กองนอนแถบขอบแปลงข้างตัว (โคนทางใต้ ปลายชี้เหนือ · เอนถึงได้ ไม่ต้องหันทั้งตัว) */
 else if(C.t=='latex'){
  a.cups=a.M.map(M=>wp(M,[-.07,.71,.2])).sort((u,v)=>Math.abs(u.x-s[0])-Math.abs(v.x-s[0]));a.fr=im(a,OCT,8,C.col);box(a,'bucket',s[0]+a.s*.05,s[1]-.5);}
 if(C.t!='cane')fc.F.extPlot(a.id,{st:3});   /* ซ่อนผล/ฝัก/ก้อนยางระดับ 4 ของต้นจริง (ของในรอบวางแทน) · อ้อยคงไว้ (ลำที่ตัดวางหน้ากอ) */
 step(a,-1);}
/* ---------- ผูกตารางเหตุการณ์ของเซิร์ฟเวอร์ (r.ev) → เป้าแต่ละเหตุการณ์ ---------- */
function bind(a,r){if(!r||a.closed||A!==a||CROP[a.cid]==null)return null;const kind=r.mg,C=a.C;
 const want=C.t=='latex'?'latex':C.t=='cane'?'cane':C.t=='row'?'harvest':'pick';if(kind!==want)return null;   /* ชนิดไม่ตรงพืช = ใช้ภาพ 2D */
 a.ev=r.ev;a.r=r;const n=r.ev.length,s=a.spot;
 if(C.t=='row'||C.t=='tree'){
  /* เป้า = ผลที่ใกล้ตัว (แถวหน้า) เรียงซ้ายไปขวา (หันตัวน้อยสุด) · ผลอื่นค้างบนต้น */
  const cand=a.items.map((q,i)=>i).filter(i=>!a.items[i].deco&&(C.t=='tree'||a.items[i].j===0));
  cand.sort((i,j)=>Math.hypot(a.items[i].p.x-s[0],a.items[i].p.z-s[1])-Math.hypot(a.items[j].p.x-s[0],a.items[j].p.z-s[1]));
  const pick=cand.slice(0,n).sort((i,j)=>a.items[i].p.x-a.items[j].p.x);a.tg=r.ev.map((e,i)=>pick[i%pick.length]);}
 else if(C.t=='cane'){let c=0;a.kd=r.ev.map((e,i)=>i==n-1||i%3==2?'tie':'cut');a.tg=a.kd.map(k=>k=='cut'?a.clumps[(c++)%a.clumps.length]:null);}
 else if(C.t=='latex')a.tg=r.ev.map((e,i)=>i%a.cups.length);
 a.res=r.ev.map(()=>null);a.done=r.ev.map(()=>0);
 return {ti:L(a.cid),pos:(i,W,H,t)=>pos(a,i,W,H,t),frame:(t,res,c,W,H)=>frame(a,t,res,c,W,H),tag:C.t=='cane'?i=>L(a.kd[i]):null};}
/* จุดวางวงบนจอ (โลก → จอ) · หลังกล้อง = ไม่วาด · ชิดขอบ = ดันเข้าในกรอบ (เว้นแถบหัว/ท้าย) */
function ringAt(a,i){const C=a.C;if(C.t=='row'||C.t=='tree')return a.items[a.tg[i]].p;
 if(C.t=='durian')return a.C0;if(C.t=='latex')return a.cups[a.tg[i]];if(a.kd[i]=='tie')return a.pmid;const q=a.tg[i];return v3(q.x,.2,q.z+.08);}
function pos(a,i,W,H){const p=ringAt(a,i);if(!p)return null;const q=K.proj(p.x,p.y,p.z);if(!q||q[2]>1)return null;const R=Math.max(22,Math.min(W,H)*.062),m=Math.max(18,Math.min(W,H)*.045);
 return [Math.max(R*1.4,Math.min(W-R*1.4,q[0])),Math.max(m*3.4+R,Math.min(H-m*3.6-R,q[1])),R];}
/* ---------- ทุกเฟรม (นาฬิกาของ G.JMG) ---------- */
const ez=u=>u<0?0:u>1?1:u*u*(3-2*u);
function frame(a,t,res,c,W,H){if(a.closed)return;a.t=t;for(let i=0;i<res.length;i++)if(res[i]!=null&&!a.done[i]){a.done[i]=1;a.res[i]=res[i];hit(a,i);}
 step(a,t);
 /* อ้อย: ลูกศรปัดขวางโคนลำ (ช่วงกรอบเวลาของลำนั้น) */
 if(a.C.t=='cane'&&a.ev)for(let i=0;i<a.ev.length;i++){const e=a.ev[i];if(a.kd[i]!='cut'||a.res[i]!=null||t<e[0]||t>e[0]+e[2])continue;const p=pos(a,i,W,H);if(!p)continue;
  const x=p[0],y=p[1],R=p[2],w=R*2.1,k=((t-e[0])%700)/700;c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=3;c.beginPath();c.moveTo(x-w,y+R*.15);c.lineTo(x+w,y-R*.15);c.stroke();
  c.fillStyle='#fff';c.beginPath();c.arc(x-w+2*w*k,y+R*.15-R*.3*k,4,0,6.2832);c.fill();}}
function hit(a,i){const fc=FC(),p=fc&&fc.A.player,C=a.C;if(!p)return;
 if(C.t=='cane'&&a.kd[i]=='cut'){if(K.MV&&K.MV.on){K.MV.fq.cut(a,i,a.t);return;}K.once(p,'Interact',C.clip);if(a.dad){const q=a.tg[i];a.dad.rotation.y=Math.atan2(q.x-a.dad.position.x,q.z-a.dad.position.z);K.once(a.dad,'Hoe','Idle');}}
 else if(C.t=='cane'){if(K.MV&&K.MV.on)K.MV.fq.tie(a,i,a.t);else K.once(p,'Plant',C.clip);}
 else if(!(K.MV&&K.MV.on&&C.hit==='Interact'))K.once(p,C.hit,C.clip);}
/* ตำแหน่งบินลงตะกร้า (โค้ง) */
function fly(p0,p1,u,h){const k=ez(u);return v3(p0.x+(p1.x-p0.x)*k,p0.y+(p1.y-p0.y)*k+Math.sin(Math.PI*Math.min(1,Math.max(0,u)))*h,p0.z+(p1.z-p0.z)*k);}
function put(a,o,n,p,s,ry,rx){const D=a.D;D.position.copy(p);D.rotation.set(rx||0,ry||0,0);if(s.length)D.scale.set(s[0],s[1],s[2]);else D.scale.setScalar(s);D.updateMatrix();o.setMatrixAt(n,D.matrix);}
function step(a,t){const C=a.C,ev=a.ev,fr=a.fr;let n=0,aim=null;const live=ev&&t>=0;
 if(C.t=='row'||C.t=='tree'){const gone={},fl=[];
  if(live)ev.forEach((e,i)=>{const k=a.tg[i],th=a.res[i];if(th!=null){const u=(t-th)/(K.MV&&K.MV.on?K.MV.fq.ms:520);if(u<1)fl.push([k,u]);gone[k]=1;}else if(!aim&&t>=e[0]-250&&t<=e[0]+e[2])aim=a.items[k].p;});
  a.items.forEach((q,k)=>{if(gone[k])return;let ry=q.ry;if(live){const i=a.tg.indexOf(k),e=i>=0?ev[i]:null;if(e&&a.res[i]==null&&t>=e[0]-250&&t<=e[0]+e[2])ry+=Math.sin(t*.03)*.35*Math.min(1,(t-e[0]+250)/500);}   /* เป้าที่ถึงคิว = ส่ายเบาๆ */
   fr.setColorAt(n,K.col(q.col));put(a,fr,n++,q.p,q.s,ry);});
  fl.forEach(f=>{const q=a.items[f[0]];fr.setColorAt(n,K.col(q.col));put(a,fr,n++,K.MV&&K.MV.on?K.MV.fq.path(a,q.p,f[1]):fly(q.p,a.boxTop,f[1],.35),q.s.map(v=>v*(1-.35*f[1])),q.ry+f[1]*(K.MV&&K.MV.on?1:4));});
  if(!aim&&live){const nx=ev.findIndex((e,i)=>a.res[i]==null&&t<e[0]);if(nx>=0&&ev[nx][0]-t<700)aim=a.items[a.tg[nx]].p;}}
 else if(C.t=='durian'){let hang=null;const S3=[.15,.19,.15];
  if(live)ev.forEach((e,i)=>{const t0=e[0]-150,ctr=e[0]+(e[1]+e[2])/2,end=e[0]+e[2],th=a.res[i];if(t<t0)return;let p=null;
   if(th!=null){if(t<th+260)p=t<=ctr?v3(a.C0.x,a.top.y+(a.C0.y-a.top.y)*ez((th-t0)/(ctr-t0)),a.C0.z):a.C0.clone();   /* รับไว้ในมือ (หน้ามือ ~ .25 วิ) */
    else{const u=(t-th-260)/(K.MV&&K.MV.on?760:480);if(u<1)p=K.MV&&K.MV.on?K.MV.fq.sack(a,u):fly(a.C0,a.boxTop,u,.3);}}
   else if(t<=ctr){p=v3(a.C0.x,a.top.y+(a.C0.y-a.top.y)*ez((t-t0)/(ctr-t0)),a.C0.z);hang=hang||p;}
   else{const u=Math.min(1,(t-ctr)/260),y=a.C0.y+(.16-a.C0.y)*u*u;if(t<end+900)p=v3(a.C0.x,y,a.C0.z);}   /* พลาด = ตกลงพื้น นอนค้างครู่หนึ่ง */
   if(p){fr.setColorAt(n,K.col(C.col));put(a,fr,n++,p,S3,i*1.3);}});
  aim=a.C0;
  /* เชือก: มือพ่อ (PropHand) → กิ่ง → ลูกที่กำลังหย่อน (ไม่มี = ปลายเชือกห้อยใต้กิ่ง) */
  const h=a.ph?a.ph.getWorldPosition(v3(0,0,0)):v3(a.dad.position.x,1.25,a.dad.position.z),e2=hang?v3(hang.x,hang.y+.17,hang.z):v3(a.A0.x,a.A0.y-.45,a.A0.z);
  [[h,a.A0],[a.A0,e2]].forEach((q,k)=>{const dv=q[1].clone().sub(q[0]),len=dv.length()||.01;a.D.position.copy(q[0]);a.D.quaternion.setFromUnitVectors(v3(0,1,0),dv.normalize());a.D.scale.set(.011,len,.011);a.D.updateMatrix();a.rope.setMatrixAt(k,a.D.matrix);});
  a.D.rotation.set(0,0,0);a.rope.instanceMatrix.needsUpdate=true;}
 else if(C.t=='cane'){const s0=a.pile,UP=v3(0,1,0),LIE=a.LIE;let b=0,j=0;
  /* ลำ = ทรงกระบอกตามทิศ (ฐานที่โคน): ยืน → พ่อฟัน ล้มออกทางตัวหลาน → ลากเข้ากองขอบแปลง นอนแนวเหนือใต้ · แตะมัด = ห่วงเชือกรอบกอง · ลำที่พลาด = ยืนต่อ */
  const stalk=(p,dir,len)=>{a.D.position.copy(p);a.D.quaternion.setFromUnitVectors(UP,dir);a.D.scale.set(1,len,1);a.D.updateMatrix();fr.setColorAt(n,K.col(C.col));fr.setMatrixAt(n++,a.D.matrix);};
  if(live)ev.forEach((e,i)=>{const th=a.res[i];
   if(a.kd[i]=='tie'){if(th!=null){const tight=K.MV&&K.MV.on?K.MV.fq.tied(a,i,t,th):ez((t-th)/250);if(K.MV&&K.MV.on&&!tight)return;a.D.position.set(a.pmid.x,.06+.1*b,a.pmid.z);a.D.quaternion.setFromUnitVectors(UP,LIE);a.D.scale.set(3.2-.4*tight,.08,3.2-.4*tight);a.D.updateMatrix();fr.setColorAt(n,K.col(0xc8a060));fr.setMatrixAt(n++,a.D.matrix);b++;j=0;}
    else if(!aim&&t>=e[0]-250&&t<=e[0]+e[2])aim=a.pmid;return;}
   const q=a.tg[i];if(th==null&&!aim&&t>=e[0]-250&&t<=e[0]+e[2])aim=v3(q.x,.2,q.z);
   for(let k=0;k<2;k++){const bs=v3(q.x+(k?.05:-.05),0,q.z+.09),len=1.95+k*.12;
    if(th==null){stalk(bs,UP,len);continue;}
    const D=K.MV&&K.MV.on?K.MV.fq.down(a,i,t):-1,u=D<0?ez((t-th-220)/380):D*D,w=D<0?ez((t-th-600)/320):ez(D),fall=D<0?v3(a.s*Math.sin(u*1.45),Math.cos(u*1.45),0):v3(0,Math.cos(u*1.55),Math.sin(u*1.55)),dst=v3(s0.x+(j&1?.036:-.036),.04+.035*(j>>1)+.1*b,s0.z);j++;
    stalk(bs.clone().lerp(dst,w),fall.clone().lerp(LIE,w).normalize(),len);}});}
 else if(C.t=='latex'){const S4=[.085,.05,.085],box=a.boxTop;let fill=0;
  if(live)ev.forEach((e,i)=>{const cp=a.cups[a.tg[i]],th=a.res[i],first=a.tg.indexOf(a.tg[i])===i,g=first?1:ez((t-(e[0]-700))/600);
   if(th!=null){const u=(t-th)/(K.MV&&K.MV.on?K.MV.fq.ms:520);if(u<1){fr.setColorAt(n,K.col(C.col));put(a,fr,n++,K.MV&&K.MV.on?K.MV.fq.path(a,cp,u):fly(cp,box,u,.3),S4);}else fill++;return;}
   if(t>e[0]+e[2]+400||(!first&&g<=0))return;
   if(!aim&&t>=e[0]-250)aim=cp;fr.setColorAt(n,K.col(C.col));put(a,fr,n++,cp,S4.map(v=>v*Math.max(.05,g)));});
  else a.cups.forEach(cp=>{fr.setColorAt(n,K.col(C.col));put(a,fr,n++,cp,S4);});
  if(fill){fr.setColorAt(n,K.col(C.col));put(a,fr,n++,v3(box.x,(K.MV&&K.MV.on&&a.box?a.box.position.y:0)+.05+Math.min(.18,fill*.035),box.z),[.13,.02,.13]);}}   /* น้ำยางในถังสูงขึ้นทีละถ้วย */
 if(fr){fr.count=n;fr.instanceMatrix.needsUpdate=true;if(fr.instanceColor)fr.instanceColor.needsUpdate=true;}
 a.aim=aim?[aim.x,aim.y,aim.z]:null;if(K.MV&&K.MV.on)K.MV.fq.frame(a,t,aim);}
/* ---------- ปิดรอบ: คืน GPU · คืนระดับต้นจริง · ท่า/กล้อง/HUD กลับปกติ ---------- */
function close(a){if(!a||a.closed)return;a.closed=true;if(K.MV&&K.MV.on)K.MV.fq.end(a);if(A===a)A=null;const fc=FC();
 try{if(a.g){if(a.g.parent)a.g.parent.remove(a.g);K.release(a.g);}}catch(e){console.warn('fq3 release',e);}
 if(a.dad)dadHide();
 if(!fc)return;fc.aimFn=null;
 if(fc.st===a.st){if(fc.F&&fc.F.extPlot){fc.vis[a.id]=null;fc.refreshVis(true);}if(fc.mgP&&fc.mgP.st===a.st)fc.poseEnd();fc.camTo(fc.base());}
 hud(true);if(fc.st)fc.pins();}
function cancel(){if(A)close(A);DAD=null;DADP=null;}
G.FQ3={open,cancel,active:()=>!!A,stat:()=>A?{cid:A.cid,t:A.t,n:A.fr?A.fr.count:0,aim:A.aim,dad:A.dad?[A.dad.position.x,A.dad.position.z,A.dad.visible]:null,spot:A.spot}:null,CROP,CAM};
})();
