/* ตัวสร้างฉากหมู่บ้านยาย "บ้านหนองบัว" (P3 ยกระดับ ธ.ค. 2026) · พฤติกรรมอยู่ใน village.js (P1)
   สัญญา: window.VB.build() → Promise<stage> · พิกัดจุดสำคัญคงที่ทั้งหมด:
     บ้านยาย -3.4,-2.9 (ry .25) · ลานลูกแก้ว 2.2,1.6 · ตลาด 5.6,4.6 · ป้ายรถ -5.6,12.5 · หนองน้ำ -3.6,8.6 · แปลงผัก x .4–5 z 6.2–10.6 · ทุ่งนา z<-7.5
   เรือนยาย: ชานอยู่ฝั่งซ้าย (vside -1) บันไดลงข้างเรือน ปลายบันไดชี้ไปจุดที่ยายยืน (-1.9,-.2) · ชานยื่นถึง z≈-.5 (ok() ใน village.js กันถึง z<-1.0 — แจ้ง P1 ใน REPORT_P3)
   P3c (3 ธ.ค. ดึก): ราวผ้า ลอมฟาง รั้วไม้ไผ่ กล้วย กะหล่ำ แคร่ สุ่ม เสาไฟ พุ่มดอก = glb ชุด prop2 · ควาย/ไก่มีกระดูก เดิน-กินหญ้าเอง (ชุด anim) · ดงไม้/หมู่เรือนกลางทุ่งไกล (ชุด far)
     ทั้งหมดสตรีมหลังเล่นได้ (K.P3.later) — ของโค้ดเดิมอยู่ในกลุ่ม p3old เป็นตัวแทนเฟรมแรก · พิกัดคงเดิม
   งบ: G/detail K.bake → ~1 draw ต่อวัสดุ · หญ้า InstancedMesh 1 draw (4 ระดับ) · กลุ่ม detail ซ่อนที่ระดับต่ำ */
(function(){
const T=THREE;const VB=window.VB={};
const clouds=(p,n,hex,op,y0,seed)=>{const r=K.rng(seed||3);for(let i=0;i<n;i++){const a=r()*6.28,d=150+r()*60;K.puff(p,Math.cos(a)*d,y0+r()*50,-Math.abs(Math.sin(a)*d)-20,70+r()*60,22+r()*16,hex,op*(.6+r()*.4),false,.5);}};
const vH=(x,z)=>{let h=(K.noise(x*.3,z*.3)-.5)*.12;h-=K.ss(2.4,1.2,Math.hypot((x+3.6)*.8,z-8.6))*.6;return h;};
const gm=(x,z)=>K.ss(.5,.68,K.fbm(x*.25+3,z*.25+7)),pathD=(x,z)=>Math.abs(x-(-.6+Math.sin(z*.3)*1.2));
const dike=(x,z)=>Math.abs((x+40)%5-2.5)<.16||Math.abs((z-60)%4+2)<.14;
/* COLL (4 ธ.ค. 2026): ข้อมูลชนของหมู่บ้าน (K.NAV · engine/collide.js · village.js) — ของ glb ทุกชิ้น (P3.put/inst) ได้รูปทรงอัตโนมัติจาก mesh
   ที่นี่ = ของที่สร้างด้วยโค้ด (ป้ายรถ/ศาลา) + ตัวแทนเฟรมแรกก่อนชุด prop2 สตรีมเข้า (รั้ว ราวผ้า เสาไฟ) · VB.hf = ความสูงพื้น (แถบสูงของรอยเท้า) */
/* MAP3 (8 ธ.ค. 2026 · engine/map3.js): ระยะจุดต่อจุด 3 เท่า — ของทุกชิ้นด้านล่างยัง "สร้างด้วยพิกัดผังเดิม" แล้วย้ายทั้งกลุ่มครั้งเดียว (บล็อก MAP3 ก่อนหญ้า)
   กลุ่ม (c = จุดปลายทางเดินของกลุ่ม): บ้านยาย · ลานดิน/จามจุรี · ตลาดนัด · สวนผัก · หนองน้ำ · ป้ายรถ · ทุ่งนา · ลานลอมฟาง/เล้าไก่ — O = (0,1)
   พิกัดใหม่ของจุดปลายทาง: บ้านยาย -3.75,.25 · ลานดิน 6,7.6 · ตลาด 14.1,8.5 · สวน -1.5,17.8 · ป้ายรถ -14.4,34 · หัวคันนา -2.7,-23 · จุดเกิด -2.4,31
   MARKET36 (9 ธ.ค.): ตลาดนัดอยู่ scenes/village_market.js (window.VMK · พิกัดโลกใหม่) — ทางลูกรังจากปากตลาดขึ้นเหนือเดินผ่านกลางตลาด (แทนทางเลียบเดิม 10,8.4→12.5,3)
     ในเขตตลาด (VMK.zone) ไม่มีหญ้า/หิน/ของแต่งทุ่ง · พื้นดินอัด · ของตลาดเดิม (แผง 2 หลัง เสื่อ ลัง กระสอบ ธง จักรยาน) ย้ายเข้าผังตลาดใหม่
   VB.M(x,z) = ผังเดิม → โลกใหม่ · VB.hf = ความสูงพื้นโลกใหม่ · VB.ok = ขอบโลก (วงรีเหลี่ยม) + หนอง · VB.PATHS = ทางลูกรัง (โลกใหม่) */
/* CAREERS B2 (10 ธ.ค.): จุดทำอาชีพอีสาน = scenes/village_jobs.js (window.JOBB.isan · โหลดก่อน VB.build) — สร้างหลัง VMK.build ก่อน K.bake · สีพื้นลานดิน/ทางแยก · พื้นท่าน้ำเดินได้ (VB.ok)
   ของสุ่มเดิม (หิน พุ่ม กล้วย หญ้า ดอกไม้) สร้างตามเดิมทุกตัวแล้วค่อยกรองออกเฉพาะที่ทับเขตจุด (JB.clear) → ส่วนอื่นของหมู่บ้านอยู่ที่เดิม · น้ำในหนองกลับมาอยู่ในหนอง (เดิม LAY.kids ย้ายซ้ำไปนอกโลก) */
const LAY=VB.L=K.MAP3.lay({O:[0,1],cl:[
 {id:'yai',c:[-1.25,.75],sh:[[-8.4,-6.2,.6,1.3]]},
 {id:'yard',c:[2.0,3.2],sh:[[2.2,1.6,2.5],[3,-2.8,5.1,1.2],[5.1,-.2,6.6,1.2]]},
 {id:'market',c:[4.7,3.5],sh:[[3.6,3.6,9.6,5.85],[5.5,5.85,9.6,7.2],[6.2,1.5,9.6,3.6]]},
 {id:'garden',c:[-.5,6.6],sh:[[0,5.9,5.4,11],[-1,6,0,7.6]]},
 {id:'pond',c:[-4.2,8.6],sh:[[-3.6,8.6,3.3],[-9,5.5,-1.4,11.2]]},
 {id:'bus',c:[-4.8,12.0],sh:[[-9.5,11.4,-3.6,14.5]]},
 {id:'field',c:[-.9,-7.0],sh:[[-200,-200,200,-7.9],[-2.4,-7.9,.6,-6.7]]},
 {id:'coop',c:[6.8,-3.0],sh:[[5.2,-6.8,9.6,-.3]]}]});
VB.M=(x,z,id)=>LAY.f(x,z,id);VB.WC=[1.5,4,27,38];VB.SPAWN=[-2.4,31.0];
VB.PATHS=[[[[-2.4,41],[-2.4,31],[-3,24.5],[-2.6,18.2],[-1,13],[1.5,10.2],[4.2,8.6],[6,7.6]],1.3],[[[1.5,10.2],[-.5,5.5],[-2.8,1.6],[-3.75,.25]],1.2],
 [[[-14.4,34],[-9,33],[-2.4,31]],1.2],[[[-14.4,34],[-13.5,28.5],[-8,25.6],[-3,24.5]],1.0],[[[6,7.6],[10,8.4],[14.1,8.5]],1.2],
 [[[-3.75,.25],[.4,-1.2],[.9,-5],[.6,-10],[-1.6,-17],[-2.7,-23],[-2.7,-26]],1.2],[[[14.1,8.5],[15.4,6.4],[15.4,-1.8],[15.6,-4.2],[17.6,-10.5]],1.2],
 [[[17.6,-10.5],[12,-17],[4.5,-20.5],[0,-21.8],[-2.7,-23]],1.0],[[[-13.5,28.5],[-16.5,24],[-16,14],[-12.5,5.5],[-11.4,3.2],[-7,2.4],[-3.75,.25]],1.0],
 [[[14.1,8.5],[12,14],[8,20],[6,24.5],[-3,24.5]],1.0]];
const PTH=VB.paths=K.MAP3.paths(VB.PATHS),FR=2.4,ZF=-7.9+LAY.d('field')[1],GX=-.9+LAY.d('field')[0],PDN=LAY.f(-3.6,8.6,'pond');
const dikeN=(X,Z)=>K.ss(.75,.3,Math.abs(Z-ZF-.25))*K.ss(1.0,1.5,Math.abs(X-GX));   /* คันนาขอบทุ่ง (เว้นช่องประตูหัวคันนา) */
const hN=(X,Z)=>{const q=LAY.inv(X,Z),w=K.ss(FR,0,q.sd),b=(K.noise(X*.3,Z*.3)-.5)*.12;return (w<=0?b:b+(vH(q.x,q.z)-b)*w)+dikeN(X,Z)*.16;};
VB.hf=hN;VB.ok=(x,z)=>{const W=VB.WC,a=(x-W[0])/W[2],b=(z-W[1])/W[3];if(a*a*a*a+b*b*b*b>1)return false;const J=window.JOBB&&JOBB.isan;if(J&&J.pier&&J.pier(x,z))return true;return Math.hypot((x-PDN[0])*.8,z-PDN[1])>=2.5;};   /* B2: พื้นท่าน้ำ = เดินได้ */
{const bs=(lx,lz)=>[-7.3+lx*Math.cos(.5)+lz*Math.sin(.5),13.3-lx*Math.sin(.5)+lz*Math.cos(.5)],rk=lx=>[-.6+lx*Math.cos(.1),-5.6-lx*Math.sin(.1)];
 VB.NAV=[{box:[...bs(0,-.3),1.12,.32,.5],tag:'bus_stop'},{c:[...bs(-.96,.46),.09],tag:'bus_stop'},{c:[...bs(.96,.46),.09],tag:'bus_stop'},{c:[-5.6,12.5,.08],tag:'bus_sign'},
  {line:[rk(-1.6),rk(1.6)],r:.12,tag:'clothline0'},{c:[-1.2,-.4,.1],tag:'lamp0'},
  {line:[[-7.2,-6.6],[-7.4,-3.6],[-7.2,-.6],[-7.5,2.2]],r:.07,tag:'fence0'},{line:[[7.6,-6.4],[8.2,-3.6],[8.4,-.6]],r:.07,tag:'fence0'},{line:[[.2,6],[5.2,6],[5.25,10.8],[.3,10.8],[.2,7.2]],r:.07,tag:'fence0'}].map(q=>LAY.shape(q));}
VB.build=async()=>{const MK=window.VMK||null,JB=window.JOBB&&JOBB.isan||null;const st=K.stage({name:'village',t0:5,exp:1.1,fog:0xe6cfb6,fogD:.0052,top:0x3f74c4,hor:0xffd2a4,sun:[-.7,.45,.35],sunCol:0xffbe84,sunGlow:0xffb878,sunI:2.6,hemi:.4,hemiTop:0xb0bce0,cam:[3.4,17.5,18.5],look:[.2,.4,-3.4],fov:42,shC:[VB.SPAWN[0],0,VB.SPAWN[1]-4],shS:21});
 const s=st.scene,G=new T.Group(),D=new T.Group(),CL=K.CELL2;G.name='vil';s.add(G);D.name='detail';D.userData.lodHide=2;s.add(D);K.root=G;const EX=[];
 /* P3b: โมเดล glb (Blender) — เก็บตำแหน่งแล้ววางด้วย K.P3.live (สลับ LOD ตามระดับ) */
 const ST=[],IN={},IND={};const put=(set,name,x,y,z,ry,sc)=>ST.push([set,name,x,y,z,ry||0,sc||1]),ins=(name,x,y,z,ry,sc,det)=>{const L=det?IND:IN;(L[name]=L[name]||[]).push([x,y,z,ry||0,sc||1]);};
 /* P3c: ของโค้ดเดิม → OLD/OLDD (ทิ้งเมื่อชุดใหม่มา) · ของใหม่: N2S N2I N2D ANI FARI */
 const OLD=new T.Group(),OLDD=new T.Group();OLD.name='p3old';OLDD.name='p3oldd';OLDD.userData.lodHide=2;s.add(OLD);s.add(OLDD);const N2S=[],N2I={},N2D={},ANI=[],FARI={};
 const put2=(name,x,y,z,ry,sc)=>N2S.push([name,x,y,z,ry||0,sc||1]),ins2=(name,x,y,z,ry,sc,det)=>{const L=det?N2D:N2I;(L[name]=L[name]||[]).push([x,y,z,ry||0,sc||1]);},
  farI=(name,x,z,sc,ry)=>(FARI[name]=FARI[name]||[]).push([x,vH(x,z)-.15,z,ry||0,sc||1]),bush=(name,x,z,sc)=>ins2(name,x,vH(x,z)-.02,z,x*7+z*3,sc,1);
 const fence=(grp,pts)=>{K.fence2(grp,pts,vH);for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/1.1)),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
   for(let k=0;k<n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;ins2('fence_bamboo',x,Math.max(0,vH(x,z)),z,ry,L/n/1.1,grp===OLDD);}if(i==pts.length-2)ins2('fence_post',b[0],Math.max(0,vH(b[0],b[1])),b[1],0,1,grp===OLDD);}};
 let pc=0;const jar=(g,x,z,sc)=>ins('jar',x,0,z,x,(sc||1)*1.3),bsk=(g,x,z,sc)=>ins((pc++)%2?'basket_fruit':'basket',x,vH(x,z),z,z*2,(sc||1)*1.25,1);
 const cO=(x,z,h)=>{const n=K.fbm(x*.35,z*.35),n2=K.noise(x*1.6,z*1.6),n3=K.fbm(x*.6+4,z*.6+9);let c;
  if(z<-7.5){if(dike(x,z))c=K.mix(0x7a6238,0x6a7a3a,n2*.6);else{c=K.mix(0xcdb052,0xa8963e,n2);if(K.h2(Math.floor((x+40)/5),Math.floor((z-60)/4))>.6)c=K.mix(0x93a84a,0x7f9c40,n2);}}
  else if(x>.4&&x<5&&z>6.2&&z<10.6)c=(Math.floor((z-6.2)/.55)%2)?K.mix(0x5a3c26,0x4c3220,n2):K.mix(0x6a4a30,0x76543a,n2);
  else{c=K.mix(0x9a5630,0x78462a,n*1.2-.2);c=K.mix(c,0xb8845a,K.ss(.5,.72,n3)*.35);const yard=Math.hypot(x-2.2,z-1.2);if(yard>3.4)c=K.mix(c,K.mix(0x74903e,0x86983e,n2),gm(x,z)*.9);
   if(Math.hypot(x-2.2,z-1.6)<1.6)c=K.mix(c,0xba8656,.45);const tr=Math.hypot(x-4.3,z+1.4);if(tr<2.6)c=K.mix(c,0x5e3a24,K.ss(2.6,.8,tr)*.45);
   /* MAP3: ทางเดิมแทนด้วยโครงข่าย VB.PATHS */if(h<-.2)c=K.mix(c,0x4a3a2c,.7);else if(h<-.06)c=K.mix(c,0x6a5a3a,.5);}
  const C=new T.Color(c);C.multiplyScalar(.93+K.noise(x*4.3,z*4.3)*.14);return C.getHex();};
 {const M3=K.MAP3,BP=LAY.f(-4.8,12.0,'bus'),g0=K.ground(88,122,108,150,hN,(X,Z,h)=>{const q=LAY.inv(X,Z),w=K.ss(FR,0,q.sd),sh=.93+K.noise(X*4.3,Z*4.3)*.14;let c=new T.Color(M3.meadow(X,Z)).multiplyScalar(sh).getHex();
   if(w>0){const co=cO(q.x,q.z,vH(q.x,q.z));c=w>=1?co:K.mix(c,co,w);}
   const bp=Math.hypot(X-BP[0],Z-BP[1]);if(bp<3.6)c=K.mix(c,new T.Color(M3.gravel(X,Z)).multiplyScalar(sh).getHex(),K.ss(3.6,2.4,bp)*.8);   /* ลานลูกรังหน้าป้ายรถ */
   const dk=dikeN(X,Z);if(dk>0)c=K.mix(c,K.mix(0x7a6238,0x6a7a3a,K.noise(X*1.6,Z*1.6)*.6),dk);if(MK)c=MK.ground(X,Z,c,sh);   /* MARKET36: ดินอัดในตลาด */
   if(JB){c=JB.ground(X,Z,c,sh);const jk=JB.pk(X,Z);if(jk>0)c=K.mix(c,new T.Color(M3.gravel(X,Z)).multiplyScalar(sh).getHex(),jk*.8);}   /* B2: ลานดินจุดอาชีพ + ทางแยกเข้าจุด */
   const pk=PTH.k(X,Z);if(pk>0&&h>-.12&&!(q.id=='garden'&&q.sd<-.15))c=K.mix(c,new T.Color(M3.gravel(X,Z)).multiplyScalar(sh).getHex(),pk*.85);return c;},.75,1.5,1);g0.userData.m3=1;}
 K.sea2({size:9,x:PDN[0],z:PDN[1],y:-.28,c:PDN,r0:1.2,r1:3.2,shallow:0x8ac8b0,deep:0x3f8a8a,far:0x3f8a8a,foam:.35,op:.9}).userData.m3=1;   /* B2: วางด้วยพิกัดโลกแล้ว → LAY.kids ห้ามย้ายซ้ำ (เดิมน้ำไปอยู่ -21.6,45.8 นอกโลก หนองเป็นดินแห้ง) */
 /* เรือนยาย + ของรอบเรือน */
 put('bld','house_yai',-3.4,0,-2.9,.25);EX.push([-3.4,-2.9,3.2],[-4.4,-.9,1.4]);
 K.clothline(OLD,-.6,-5.6,.1,3.2,['mudmee','khaoma','mudmee','silk']);put2('rack_isan',-.6,0,-5.6,.1,3.2/3);EX.push([-.6,-5.6,1.5]);jar(G,-.9,-1.5,1.1);jar(G,-.3,-1.9,.8);jar(G,-5.3,-.4,.9);K.shrub2(OLDD,-5.9,-.2,.3,3,0,0x5a8a3a);[['bush_chaba',-5.9,-.2,.8],['bush_khem',-6.3,-1.6,.75],['bush_khem',-1.9,-5.0,.7],['bush_chaba',1.3,-3.6,.85],['bush_khem',-.2,-.9,.55],...(MK?[]:[['bush_chaba',7.9,1.1,.8]]),['bush_khem',3.2,5.2,.6],['bush_khem',-4.9,5.9,.7],['bush_chaba',-8.6,11.6,.9]].forEach(q=>bush(q[0],q[1],q[2],q[3]));bsk(D,-4.4,-.35,1);bsk(D,-3.9,-.2,.8);
 put('nat','raintree',4.3,0,-1.4,2.1,1.14);EX.push([4.3,-1.4,1.2]);K.marbles(G,2.2,1.6);K.krae2(OLD,5.9,.2,-.5);put2('krae',5.9,0,.2,-.5);
 K.hay2(OLD,5.8,-4.6,1.2);ins2('haystack',5.8,0,-4.6,.8,1.2);ins2('haystack',-4.6,vH(-4.6,-13.5),-13.5,2.2,1.0);ins2('haystack',8.8,vH(8.8,-10.2),-10.2,1.1,.85);EX.push([5.8,-4.6,1.4]);K.firewood2(G,6.9,-2.6,.4);K.coop2(OLDD,7.2,-.9,1.1);ins2('coop',7.2,0,-.9,.4,1.1,1);
 [[6.4,-1.6,2.4,1],[7.6,-2.0,.5,0],[-.2,3.6,1.2,1],[6.9,-2.9,1,1]].forEach(q=>{K.chicken2(OLDD,q[0],q[1],q[2],q[3]);ANI.push({n:q[3]?'hen':'rooster',x:q[0],z:q[1],ry:q[2],r:1.5,det:1});});
 fence(OLDD,[[-7.2,-6.6],[-7.4,-3.6],[-7.2,-.6],[-7.5,2.2]]);fence(OLDD,[[7.6,-6.4],[8.2,-3.6],[8.4,-.6]]);fence(OLD,[[.2,6],[5.2,6],[5.25,10.8],[.3,10.8],[.2,7.2]]);
 /* ทุ่งนา: เถียงนา ควาย ตาล */
 put('bld','field_hut',4.2,vH(4.2,-11.5),-11.5,.3);EX.push([4.2,-11.5,1.6]);K.buffalo(OLD,-1.5,-11,.6);ANI.push({n:'buffalo',x:-1.5,z:-11,ry:.6,r:3.2,clip:'Graze'},{n:'buffalo',x:2.4,z:-13.5,ry:2.6,r:2.4,s:.8});[[7,-14,5.8],[-6,-16,5.2],[-8.4,-13,4.6],[9.5,-18,5.4],[-10.5,-19,5.8],[1.5,-20,5],[12.5,-12.5,5]].forEach((q,i)=>ins('palm_sugar',q[0],vH(q[0],q[1])-.05,q[1],i*2.4,q[2]/5.5));
 ins('bamboo',-9.6,0,-7.6,2,5/4.6);K.banana2(OLD,-8.3,-4.2,1.1,0,3);K.banana2(OLD,9.2,-5.2,1,0,5);ins2('banana',-8.3,0,-4.2,3,1.12);ins2('banana',9.2,0,-5.2,5,1.05);
 /* H2-3D ทางเข้าทุ่ง/สวน (ฉาก farm = FARMB.build ใน farm_build.js): หลักไม้ไผ่คู่หัวคันนา + ปากประตูสวน · จุดยึดให้ P1/H2-C ใช้ทำหมุด/เดิน: VB.farmGate (ไม่ย้ายพิกัดจุดสำคัญเดิม · ไม่เพิ่ม draw — instanced ชุดเดิม) */
 VB.farmGate={field:{to:LAY.f(-.9,-7.0,'field'),face:LAY.f(-.9,-9.5,'field'),pin:LAY.f3([-.9,2.0,-8.8],'field')},garden:{to:LAY.f(-.5,6.6,'garden'),face:LAY.f(1.2,7.4,'garden'),pin:LAY.f3([2.7,1.6,8.4],'garden')}};
 [[-1.7,-7.7],[-.1,-7.7]].forEach((q,i)=>{ins2('fence_post',q[0],Math.max(0,vH(q[0],q[1])),q[1],0,1.5);EX.push([q[0],q[1],.3]);});ins2('haystack',-2.9,vH(-2.9,-8.6),-8.6,1.3,.5);ins('basket',.5,vH(.5,-7.9),-7.9,1,1.2,1);
 /* หนองน้ำ: สะพานไม้ ใบบัว กล้วย ไผ่ */
 if(!JB){K.b2(2.3,.08,.8,0x7a5a3c,CL.plankH,-2.4,.12,7.4,G);for(const q of[[-3.3,7.1],[-3.3,7.7],[-1.6,7.1],[-1.6,7.7]])K.c2(.05,.06,.7,0x5a4030,CL.bark,q[0],-.2,q[1],G,5);}   /* B2: แผ่นไม้ลอยกลางน้ำเดิม → ท่าน้ำของ JB (ต่อถึงฝั่ง) */
 for(let i=0;i<8;i++){const x=-4.6+Math.cos(i*2.2)*1.6,z=8.9+Math.sin(i*1.7)*1.3;K.c2(.3+(i%3)*.05,.3,.02,[0x5a8a48,0x4f7c40,0x66964e][i%3],null,x,-.265,z,D,9,{ns:1});if(i%2)K.s2(.1,0xe6b0b8,x+.08,-.16,z,D,6,5);}
 K.banana2(OLD,-6.4,7.0,1.1,0,4);ins2('banana',-6.4,0,7.0,4,1.12);ins('bamboo',-7.6,0,10.4,6,1);K.shrub2(G,-6.3,9.6,.5,2);
 /* แปลงผัก */
 for(let r=0;r<4;r++)for(let i=0;i<6;i++){K.shrub2(OLD,.9+i*.7,6.75+r*1.1,.19+((r+i)%3)*.02,r+i,.02,[0x6aa044,0x7cb04c,0x5c9440][(r*2+i)%3]);ins2('cabbage',.9+i*.7,.03,6.75+r*1.1,(r*7+i)*1.3,1.15+((r+i)%3)*.12);}
 /* ตลาดนัด + ป้ายรถ/ศาลารอรถ */
 EX.push([8.3,3.4,1.8]);EX.push([5.6,4.6,1.8]);   /* MARKET36: แผง/เสื่อ/ลัง/กระสอบ/ธง/จักรยานของตลาดเดิม → VMK.build (ผังตลาดใหม่) · EX คงไว้ = ลานหน้าตลาดไม่มีหญ้าขึ้นเหมือนเดิม */
 if(!MK){put('bld2','stall_a',5.6,0,4.6,-.5);put('bld2','stall_b',8.3,0,3.4,-.95);}
 /* P3b ของประกอบแน่นขึ้น (มีคนอยู่จริง): ลัง กระสอบ กระติบ ถัง จักรยาน ป้ายผ้า ราวผ้า หิน มะพร้าวริมหนอง */
 [[-5.0,-.9,.9,.2]].forEach((q,i)=>ins(i%2?'crate_fruit':'crate',q[0],q[4]||0,q[1],q[3],q[2]*1.2,1));
 [[6.5,-3.6,.9]].forEach(q=>ins('sack',q[0],0,q[1],q[2],1.25,1));
 [[-4.9,-.2,1.2],[5.3,.5,1.1],[5.6,.75,.9]].forEach(q=>ins('kratip',q[0],0,q[1],q[0],q[2]*1.25,1));
 [[-.5,-1.2,1],[-2.6,6.5,1]].forEach(q=>ins('bucket',q[0],vH(q[0],q[1]),q[1],q[0],q[2]*1.25,1));
 ins('bicycle',-6.3,0,12.0,1.9,1.3,1);if(!MK){ins('bicycle',6.9,0,1.9,-.4,1.3,1);ins('banner',6.9,0,2.2,-.72,1.05);}ins('clothesline',-6.2,0,-4.6,1.35,1);
 [[-5.6,7.4,.5,1],[-1.5,9.9,.42,2],[-5.2,10.6,.6,3],[-1.0,6.4,.3,4],[8.9,-6.9,.7,5],[-8.6,1.2,.5,6],[9.6,7.6,.6,7],[2.2,-7.2,.45,8],[-11.5,-8.4,.9,9],[11.2,-7.8,.8,10],[-7.9,5.2,.34,11]].forEach(q=>ins(q[3]%3==0?'rock_c':'rock_a',q[0],vH(q[0],q[1])-.03,q[1],q[3]*1.7,q[3]%3==0?q[2]/.75:q[2]/.5));
 ins('rock_b',-13.5,-.4,-9.5,.6,.8);ins('rock_b',14.5,-.4,-10.5,2.4,.95);ins('palm_coco',-6.9,vH(-6.9,9.2)-.05,9.2,2.6,.95);ins('palm_coco',-8.4,vH(-8.4,6.2)-.05,6.2,.4,.85);EX.push([-6.9,9.2,.5],[-8.4,6.2,.5],[6.9,2.2,1.4],[-6.2,-4.6,1.6]);
 K.busStop2(G,-5.6,12.5,.5,-7.3,13.3);EX.push([-7.3,13.3,1.5]);
 {const g=new T.Group();g.position.set(-1.2,0,-.4);OLD.add(g);const wm=K.M(0x4a3526,.9);K.cyl(.06,.08,3,wm,0,1.5,0,g,6);K.box(.7,.06,.06,wm,.3,2.9,0,g);K.cyl(.13,.1,.26,K.M(0xffe2a8,.5,{emissive:0xffb050,emissiveIntensity:2.2}),.6,2.68,0,g,8);K.m(new T.ConeGeometry(.26,.14,8),K.M(0x6b6258,.6),.6,2.86,0,g);
  put2('lamp_post',-1.2,0,-.4,0,3/3.1);K.glow(G,-.6,2.68,-.4,1.9,0xffb460,.55);const L=K.plight(0xffb060,1.0,9);L.position.set(-.6,2.6,-.4);G.add(L);}[[1.2,3.4,.8,.5],[-.4,4.8,.6,.7],[3.6,3.2,.5,.6],[0,-7,.7,.5]].forEach(p=>K.puddle(...p));
 /* ขอบฟ้า: แนวไม้ + ภูซ้อนชั้น (หมอกอบในสี) */
 const RG=new T.Group(),RN=new T.Group();RG.position.set(VB.WC[0],0,VB.WC[1]);RG.scale.set(.72,1,1);RG.userData.m3=1;G.add(RG);RN.position.set(1.5,0,-12);RN.userData.m3=1;G.add(RN);   /* MAP3: แนวไม้ล้อมเขตเดิน (วงรี 33×46) · ภูถอยออกตามโลกที่กว้างขึ้น */
 K.ridge2(RG,{a0:0,a1:360,r:46,h:2.6,hex:0x4f7036,seed:5,trees:2.2,haze:.05,seg:150,freq:14,slope:.2,base:-.4,hazeHex:0xe8c8a8});
 K.ridge2(RN,{a0:6,a1:174,r:70,h:7,hex:0x5a7650,seed:6,flat:.6,haze:.3,seg:60,freq:4,slope:.6,base:-.5,top:0x7a8a52,hazeHex:0xe8c8a8});
 K.ridge2(RN,{a0:2,a1:178,r:100,h:13,hex:0x5c7494,seed:7,haze:.45,seg:56,freq:3.5,peak:1.6,base:-.5,hazeHex:0xe8c8a8});
 K.ridge2(RN,{a0:-4,a1:184,r:135,h:18,hex:0x7084a8,seed:8,haze:.62,seg:48,freq:3,peak:1.9,base:-.5,hazeHex:0xe8c8a8});
 for(let i=0;i<8;i++)K.shrub2(G,-22+i*6,-25-(i%3)*2,2.2+(i%3)*.8,i,-.3);
 /* P3c ทุ่งไกลมีชั้น: ดงไม้ + หมู่เรือน + ลอมฟางกลางนา (หมอกระยะเข้มขึ้นตามความไกล) */
 [[-17,-21,.8],[13,-23,.7],[-6,-27,.75],[22,-19,.85],[-27,-17,.9],[3,-33,.9],[-19,-34,1],[17,-36,1.05],[30,-30,1.1],[-31,-29,1.1]].forEach((q,i)=>farI('far_grove',q[0],q[1],q[2],i*1.7));
 [[-11,-31,.8,.4],[10,-29,.75,-.5],[25,-26,.85,1.2],[-25,-24,.8,2.2]].forEach(q=>farI('far_hamlet',q[0],q[1],q[2],q[3]));
 clouds(G,12,0xffc8a0,.75,24,5);clouds(G,6,0x8f8ab0,.6,60,7);{const a=LAY.f(1,-3,'yai'),b=LAY.f(-4,-4,'yai');K.shaft(a[0],8,a[1],6,18,.55,.1);K.shaft(b[0],8,b[1],3,18,.55,.07);}K.birds(-8,12,-34,7);K.puff(G,0,.6,-16,30,3,0xffe0c8,.3);
 /* ===== MAP3: ย้ายของทั้งหมดจากผังเดิม → โลกใหม่ (ครั้งเดียว) แล้วเติมของระหว่างกลุ่มด้วยพิกัดโลกใหม่ — instance ของชุดเดิมทั้งหมด (ไม่เพิ่ม draw) ===== */
 const MEADOW=[],MEADOW2=[],FLN=[],LIFE=[];
 {const L3=Lq=>Object.keys(Lq).forEach(n=>LAY.list(Lq[n],0,2));LAY.list(ST,2,4);LAY.list(N2S,1,3);[IN,IND,N2I,N2D,FARI].forEach(L3);ANI.forEach(q=>{const m=LAY.f(q.x,q.z);q.x=m[0];q.z=m[1];});LAY.kids([G,D,OLD,OLDD]);
  const free=(x,z,m)=>PTH.dist(x,z)>(m==null?1.6:m)&&VB.ok(x,z),open=(x,z,m)=>free(x,z,m)&&LAY.inv(x,z).sd>1.2&&(!MK||MK.zone(x,z)>1.0),gy=(x,z)=>Math.max(0,hN(x,z));
  /* ด้ายแดงนำทาง: จากจุดเกิดตามทางลูกรังไปบ้านยาย ปลายเป็นวงทอง */
  const tg=LAY.f(-1.3,.9,'yai'),cv=new T.CatmullRomCurve3([VB.SPAWN,[-3,24.5],[-2.6,18.2],[-1,13],[1.5,10.2],[-.5,5.5],[-2.8,1.6],[tg[0]+.3,tg[1]+.6]].map(q=>new T.Vector3(q[0],.07,q[1]))),nd=Math.round(cv.getLength()/1.3);
  const red=K.M(0xa8342c,.8,{emissive:0x5a1410,emissiveIntensity:.4});for(let i=1;i<nd-1;i++){const a=cv.getPointAt(i/nd),b=cv.getPointAt((i+.45)/nd),mx=(a.x+b.x)/2,mz=(a.z+b.z)/2,y=gy(mx,mz)+.1,d=K.box(.16,.06,a.distanceTo(b),red,mx,y,mz,G);d.lookAt(b.x,y,b.z);d.castShadow=false;d.userData.m3=1;}
  const ring=new T.Mesh(new T.RingGeometry(.55,.72,32),new T.MeshBasicMaterial({color:K.col(0xffe6a8,0),transparent:true,opacity:.95}));ring.rotation.x=-Math.PI/2;ring.position.set(tg[0],.07,tg[1]);ring.userData.m3=1;G.add(ring);
  /* ขอบกลุ่ม: รั้วไม้ไผ่หลังบ้านยาย/ข้างตลาด/ลานลอมฟาง (เว้นช่องตรงทางเข้า) */
  const fenN=(pts,det)=>{for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],Ln=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(Ln/1.1)),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
    for(let k=0;k<n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;ins2('fence_bamboo',x,gy(x,z),z,ry,Ln/n/1.1,det);}if(i==pts.length-2)ins2('fence_post',b[0],gy(b[0],b[1]),b[1],0,1,det);}};
  fenN([[-9.8,-7.4],[-6,-8.0],[-3.6,-7.7]]);   /* รอบ 3: เว้นมุมหลังบ้านด้านตะวันออก (เดิมปิดเป็นเกาะเดินเข้าไม่ได้ 8.6 ม²) */if(!MK)fenN([[19.9,6.0],[20.3,9.4],[19.7,12.9],[16.4,13.3]]);fenN([[18.2,-15.0],[21.3,-15.2]]);fenN([[18.0,-8.0],[22.0,-8.1]]);fenN([[-18.6,37.2],[-12.6,37.6]],1);
  /* แนวตาลริมคันนา · กอไผ่/มะพร้าว/กล้วยตามแนวเขต · ไม้โดดกลางทุ่ง (ทุกต้นห่างทาง ≥ 1.6 ม.) */
  [[-13,-25.5,5.4],[-8,-25.9,5],[4,-25.6,5.6],[10,-25.4,5],[16.5,-25.9,5.8],[9,-9,5.2],[-8.5,-14.5,5.6],[-9,12,5],[18,18.5,5.4],[-20,12,4.8],[3,30,5.2],[21,-1,5]].forEach((q,i)=>{if(open(q[0],q[1]))ins('palm_sugar',q[0],hN(q[0],q[1])-.05,q[1],i*2.4+1,q[2]/5.5);});
  [[-19,19,1],[-18.6,8.5,.9],[-15,-3,1.05],[24,5,.95],[12.5,24,1]].forEach((q,i)=>{if(open(q[0],q[1]))ins('bamboo',q[0],0,q[1],i*1.9,q[2]);});
  [[-18.8,30.6,.95],[-9.4,37.0,.9],[9.5,32,.85]].forEach((q,i)=>{if(open(q[0],q[1]))ins('palm_coco',q[0],hN(q[0],q[1])-.05,q[1],i*2.1,q[2]);});
  [[6.4,19.4,1.05],[6.0,22.6,1.1],[21.2,11.4,1],[-16.4,19.4,1.1],[.9,3.2,1],[-6.5,9.5,1.05],[13.5,-8,1],[-12,-9.5,1.1]].forEach((q,i)=>{if(open(q[0],q[1]))ins2('banana',q[0],0,q[1],i*1.7,q[2]);});
  [[9.5,-14.6,.9],[-9.5,-18.4,.8],[14.5,19,.85]].forEach((q,i)=>{if(open(q[0],q[1]))ins2('haystack',q[0],gy(q[0],q[1]),q[1],i*1.3,q[2]);});
  /* จุดพักข้างทาง (เจ้าของ 19:16 ไม่ให้โล่ง): แคร่ไม้ไผ่ + โอ่ง + ตะกร้า + กล้วย/กองฟาง/เสาไฟ/เล้าไก่ เป็นกลุ่มเล็ก ห่างทาง ≥ 2.2 ม. · ระดับต่ำ = ครึ่งเดียว · LIFE = จุดผีเสื้อ/ใบไม้ร่วง */
  {const lo=K.P3.lv()>=2;[[-5.6,12.4,.6,0],[4.8,14.6,-.9,1],[8.6,-6.2,2.2,2],[-6.2,-14.2,.3,3],[11.2,17.0,-2.2,0],[-10.4,29.6,1.2,1],[-18.6,15.2,1.6,2],[13.4,-14.4,-.6,3],[2.6,-13.5,2.8,1],[17.5,1.5,-1.5,0]].forEach((q,i)=>{if((lo&&i%2)||!open(q[0],q[1],2.2))return;
    const x=q[0],z=q[1],c=Math.cos(q[2]),s=Math.sin(q[2]),at=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c];put2('krae',x,gy(x,z),z,q[2]);let p=at(1.5,.3);ins('jar',p[0],0,p[1],i,1.2);p=at(1.9,-.5);ins('jar',p[0],0,p[1],i+2,.85,1);p=at(-1.4,.6);ins(i%2?'basket_fruit':'basket',p[0],gy(p[0],p[1]),p[1],i*2,1.25,1);
    p=at(-.4,-1.9);if(q[3]==0){ins2('banana',p[0],0,p[1],i*1.7,1.05);LIFE.push([p[0],0,p[1],'leaf']);}else if(q[3]==1){ins2('haystack',p[0],gy(p[0],p[1]),p[1],i,.8);p=at(1.2,1.7);ins('kratip',p[0],0,p[1],i,1.2,1);}
    else if(q[3]==2){put2('lamp_post',p[0],0,p[1],q[2],3/3.1);p=at(.9,1.8);ins('bucket',p[0],gy(p[0],p[1]),p[1],i,1.2,1);}else{ins2('coop',p[0],0,p[1],q[2]+.4,1.05,1);ANI.push({n:'hen',x:p[0]+1,z:p[1]+.6,ry:i,r:1.6,det:1},{n:i%4==3?'rooster':'hen',x:p[0]-.8,z:p[1]+1,ry:i+2,r:1.5,det:1});}
    p=at(-1.8,-.8);ins2(i%2?'bush_chaba':'bush_khem',p[0],hN(p[0],p[1])-.02,p[1],i*3,.7,1);LIFE.push([p[0],.35,p[1],'fly']);});
   [[9,-9],[-9,12],[18,18.5],[3,30]].forEach(q=>LIFE.push([q[0],0,q[1],'leaf']));[[-1.2,21],[3,9.4],[-6,4],[8,10.2],[-12,31.5],[2.2,-19]].forEach(q=>{if(VB.ok(q[0],q[1]))LIFE.push([q[0],.3,q[1],'fly']);});}
  if(MK)MK.build({G,D,ins,ins2,put,put2,gy,fence:fenN});   /* MARKET36: ตลาดนัด (พิกัดโลกใหม่ · หลังย้ายผัง · ก่อน bake) */
  if(JB){const mk=(f,A,B)=>(n,x,y,z,ry,sc,det)=>{f(n,x,y,z,ry,sc,det);const L=(det?B:A)[n];L[L.length-1].jb=1;};JB.build({G,D,ins:mk(ins,IN,IND),ins2:mk(ins2,N2I,N2D),put2,gy,hN});}   /* B2: จุดอาชีพ (ของ instance ติดธง jb = ไม่ถูกกรอง) */
  /* ก้อนหิน + พุ่มดอกข้างทาง (สุ่มคงที่) · หญ้าทุ่งเป็นหย่อม (ชิดขอบทางแน่นกว่า = เห็นแนวทางชัด) */
  {const r=K.rng(3030),W=VB.WC;let nr=0,nb=0;for(let i=0;i<900&&(nr<22||nb<16);i++){const x=W[0]+(r()-.5)*2*W[2],z=W[1]+(r()-.5)*2*W[3],d=PTH.dist(x,z);if(!open(x,z,1.2))continue;
     if(nr<22&&(d>4||r()<.3)){const k=nr++;ins(k%3==0?'rock_c':'rock_a',x,hN(x,z)-.03,z,k*1.7,k%3==0?(.35+r()*.4)/.75:(.3+r()*.35)/.5);}
     else if(nb<16&&d>2&&d<4.2){ins2(nb%2?'bush_chaba':'bush_khem',x,hN(x,z)-.02,z,x*7+z*3,.6+r()*.3,1);nb++;}}}
  {const r=K.rng(717),GC=K.GRASS2,W=VB.WC;for(let i=0;i<14000&&MEADOW.length<760;i++){const x=W[0]+(r()-.5)*2*W[2],z=W[1]+(r()-.5)*2*W[3];if(!VB.ok(x,z))continue;const d=PTH.dist(x,z);if(d<.45||LAY.inv(x,z).sd<.9||(MK&&MK.zone(x,z)<.4))continue;
     if(!(d<1.5&&r()<.5)&&K.fbm(x*.16+2,z*.16+8)<.56)continue;const q=[x,hN(x,z)-.02,z,.8+r()*.5,r()<.35?GC[6+Math.floor(r()*2)]:GC[Math.floor(r()*6)]];MEADOW.push(q);if(r()<.6)MEADOW2.push([x+(r()-.5)*.6,q[1],z+(r()-.5)*.6,q[3]*.9,q[4]]);if(MEADOW.length%13==0)FLN.push([x+.1,q[1],z+.07]);}}}
 /* หญ้า 4 ระดับ + ดอกหญ้า + ต้นข้าวในนา + กกริมหนอง */
 {const rr=K.rng(909),gp=[],GC=K.GRASS2,ok=(x,z)=>!EX.some(e=>Math.hypot(x-e[0],z-e[1])<e[2]),near=(x,z)=>EX.some(e=>{const d=Math.hypot(x-e[0],z-e[1]);return d>=e[2]&&d<e[2]+.5;});
  for(let i=0;i<9000&&gp.length<1000;i++){const x=-13+rr()*26,z=-7.4+rr()*23,h=vH(x,z);if(h<-.1||!ok(x,z)||(x>.1&&x<5.3&&z>5.9&&z<10.9)||pathD(x,z)<.75)continue;
   const nr=near(x,z),yard=Math.hypot(x-2.2,z-1.2);if(!nr&&(yard<3.6||gm(x,z)<.55))continue;if(nr&&yard<2.4)continue;gp.push([x,h-.02,z,(nr?.7:.8)+rr()*.45,rr()<.4?GC[6+Math.floor(rr()*2)]:GC[Math.floor(rr()*6)]]);}
  for(let i=0;i<60;i++){const a=rr()*6.28,d=2.5+rr()*.6,x=-3.6+Math.cos(a)*d/.8,z=8.6+Math.sin(a)*d;if(x>-3.5&&x<-1.4&&z>6.9&&z<7.9)continue;gp.push([x,vH(x,z)-.03,z,1.6+rr()*.7,[0x5d8a34,0x6f9436,0x86a83e][i%3]]);}
  for(let i=0;i<420;i++){const x=-15+rr()*30,z=-7.9-rr()*10;if(dike(x,z)||!ok(x,z))continue;gp.push([x,vH(x,z)-.02,z,.5+rr()*.25,[0xc9b85a,0xb8ac50,0xa8b04a,0x9ab04a][i%4]]);}
  const mkF=q=>!MK||MK.zone(q[0],q[2])>.3;   /* MARKET36: ไม่มีหญ้าในเขตตลาด */
  const jbF=JB?(q=>!JB.clear(q[0],q[2],.25)):(()=>true);   /* B2: ไม่มีหญ้า/กก/ดอกไม้ทับจุดอาชีพ */
  VB.grass=K.grass2(s,LAY.list(gp.map(q=>q.slice()),0,2).filter(mkF).concat(MEADOW).filter(jbF),{seed:31});
  /* ระดับสูง (§15): หญ้าแน่นขึ้น 3 เท่าในหย่อมเดิม — กลุ่ม userData.q='high' (K.Q เปิด/ปิดเอง) 1 draw + ดอกไม้เป็นหย่อม */
  {const hg=new T.Group();hg.name='grassHigh';hg.userData.q='high';s.add(hg);const jr=K.rng(8282),g2=[];gp.forEach(q=>{for(let k=0;k<2;k++){const x=q[0]+(jr()-.5)*.6,z=q[2]+(jr()-.5)*.6;if(ok(x,z)&&vH(x,z)>-.1&&!(x>.1&&x<5.3&&z>5.9&&z<10.9)&&(z<-7.6||pathD(x,z)>.2))g2.push([x,vH(x,z)-.02,z,q[3]*(.7+jr()*.5),q[4]]);}});K.grass2(hg,LAY.list(g2,0,2).filter(mkF).concat(MEADOW2.filter(mkF)).filter(jbF),{seed:32});}const fl=[];for(let i=0;i<gp.length;i+=11)if(gp[i][2]>-7)fl.push([gp[i][0]+.1,gp[i][1],gp[i][2]+.07]);{const fr=K.rng(616);for(let i=30;i<gp.length;i+=61){const c=gp[i];if(c[2]<-7)continue;for(let k=0;k<10;k++){const x=c[0]+(fr()-.5)*1.2,z=c[2]+(fr()-.5)*1.2;if(ok(x,z)&&vH(x,z)>-.08)fl.push([x,vH(x,z)-.02,z]);}}}K.flowers2(D,LAY.list(fl,0,2).filter(mkF).concat(FLN).filter(jbF));}
 /* ควันครัว ใบไม้ร่วง ฝุ่นทองในแดดเย็น หิ่งห้อยริมหนอง */
 K.root=null;const HY=LAY.f(-3.4,-2.9,'yai'),RT=LAY.f(4.3,-1.4,'yard'),YD=LAY.f(2,1.5,'yard'),sm=K.P3.smoke('house_yai',HY[0],HY[1],.25);K.smoke2([[sm.x,sm.y,sm.z,1.2]],{op:.36});K.leaves2(18,[RT[0],.15,RT[1]],[6.4,5.2,6.4],{seed:5});
 K.motes(30,[YD[0],.3,YD[1]],[10,2.4,8],{col:0xffe0b0,size:.11,amp:.8,blink:0,op:.5,drift:[.6,.1,.2],seed:4});K.motes(14,[PDN[0],.3,PDN[1]-.2],[6,1.2,5]);
 if(JB){const CLT=/^(rock_[abc]|bush_|banana|haystack|palm_|bamboo|bucket|basket|kratip|jar|crate|sack|krae|lamp_post|coop|cabbage)/,off=(q,x,z)=>!q.jb&&JB.clear(x,z,.35);   /* B2: กรองของสุ่ม/ของแต่งที่ทับเขตจุดอาชีพ (หลังสร้างครบ · ไม่เปลี่ยนลำดับสุ่ม) */
  [IN,IND,N2I,N2D].forEach(L=>Object.keys(L).forEach(n=>{if(CLT.test(n))L[n]=L[n].filter(q=>!off(q,q[0],q[2]));}));for(let i=N2S.length-1;i>=0;i--){const q=N2S[i];if(CLT.test(q[0])&&off(q,q[1],q[3]))N2S.splice(i,1);}}
 K.bake(G);K.bake(D);K.bake(OLD);K.bake(OLDD);OLDD.visible=K.P3.lv()<2;K.lodWatch2(st);VB.p3=await K.P3.live({st,ST,IN,IND,on:m=>{VB.p3Mode=m;}});
 /* P3c: ชุดสตรีมทีหลัง (prop2 + far + anim) → วางแล้วทิ้งของโค้ดเดิม */
 const dropAll=g=>K.release(g);
 const okAo=(x,z)=>!EX.some(e=>Math.hypot(x-e[0],z-e[1])<e[2]+.25)&&Math.hypot(x-2.2,z-1.6)>2&&vH(x,z)>-.05&&!(x>.1&&x<5.3&&z>5.9&&z<10.9),okA=(X,Z)=>{const q=LAY.inv(X,Z);return okAo(q.x,q.z)&&PTH.dist(X,Z)>.2;};   /* MAP3: ตรวจด้วยพิกัดผังเดิมของกลุ่ม (EX = ผังเดิม) */
 VB.life=K.MAP3.life(st,{spots:LIFE,who:()=>{const V=window.G&&window.G.SC.village;return V&&V.st===st&&V.A?V.A.player:null;}});
 VB.p3cMode=null;VB.p3c=K.P3.later({st,sets:['prop2','far','anim'],delay:1200,build:(PK,mode)=>{const lo=mode=='lo',P=K.P3,g=new T.Group();g.name='p3c';s.add(g);
   const sg=new T.Group();sg.name='p3cs';g.add(sg);N2S.forEach(q=>P.put(sg,PK.prop2,q[0],q[1],q[2],q[3],q[4],q[5],{night:false}));K.bake(sg);
   Object.keys(N2I).forEach(n=>P.inst(g,PK.prop2,n,N2I[n],{night:false,noShadow:n=='cabbage'}));
   const dg=new T.Group();dg.name='p3cd';dg.userData.lodHide=2;dg.visible=P.lv()<2;g.add(dg);Object.keys(N2D).forEach(n=>P.inst(dg,PK.prop2,n,N2D[n],{night:false}));
   Object.keys(FARI).forEach(n=>{const L=lo?FARI[n].filter((q,i)=>i%2==0):FARI[n];P.inst(g,PK.far,n,L,{night:false,far:2.4,noShadow:true});});
   const bl=P.blobIM(g,ANI.length),bd=P.blobIM(dg,ANI.length),AL=ANI.map((q,i)=>{const big=q.n=='buffalo',A=P.animal(q.det?dg:g,PK.anim,q.n,{st,x:q.x,y:hN(q.x,q.z),z:q.z,ry:q.ry,s:q.s||1,clip:q.clip,t:i*.9});
     return A&&P.roam(A,{home:[q.x,q.z],r:q.r,speed:big?.42:.5,walkScale:big?.55:.8,hf:hN,ok:big?((X,Z)=>{const q=LAY.inv(X,Z);return q.z<-8.6&&!EX.some(e=>Math.hypot(q.x-e[0],q.z-e[1])<e[2]+.8);}):okA,graze:big?.75:.6,seed:51+i*7,blob:{im:q.det?bd:bl,i,s:big?2.1*(q.s||1):.5}});});
   dropAll(OLD);dropAll(OLDD);VB.p3cMode=mode;VB.animals=AL;return ()=>{AL.forEach(A=>A&&A.kill());dropAll(g);};}});
 K.r.shadowMap.needsUpdate=true;return st;};

VB.build=K.guard(VB.build);   /* TEXLEAK L4 */
})();
