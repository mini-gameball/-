/* ตลาดนัดหมู่บ้าน "บ้านหนองบัว" (ทีม MARKET36 · BOARD 3.6 · 9 ธ.ค. 2026) — window.VMK · โหลดโดย village.js ก่อน VB.build (G.L.script)
   ผัง (พิกัดโลกใหม่หลัง MAP3 · ไม่ผ่าน LAY): ทางเดินในตลาดแนวเหนือ–ใต้ = ทางลูกรังต่อจากปากตลาด (14.1,8.5 = จุดปลายทางเดิม) ไปทางเหนือถึง z≈-4
     แถวตะวันตก (หน้าแผงหัน +x) x≈12.3 · แถวตะวันออก (หน้าแผงหัน -x) x≈18.5 · ทางเดินโล่ง x 13.9–16.9 (กว้าง ≥ 3 ม. · §22) · ช่องระหว่างแผง ≈ .9 ม.
     แผงรับซื้อป้าคำ (แม่ · ตาชั่งแขวน · กระดานราคาเป็นภาพ) = แผงแรกฝั่งตะวันตกที่ปากตลาด = จุดแตะเปิดแผ่นตลาดเดิม (หมุด 'market' เดิม)
   ของทั้งหมด = atlas เดิม (K.b2/c2/s2/GB2 → K.bake รวมเข้ากลุ่ม vil/detail เดิม · ไม่เพิ่ม draw) + instance ชุด prop/prop2/bld2 เดิม (ไม่มีไฟล์ใหม่ ไม่มี texture ใหม่)
     instance ใช้รายการ/ชั้นเดียวกับที่หมู่บ้านใช้อยู่แล้ว (ลัง กระสอบ กระติบ ตะกร้า = ชั้น detail · โอ่ง/ธง = ชั้นหลัก) → ไม่เกิด InstancedMesh ใหม่
     ป้ายแผง = ภาพล้วน (รวงข้าว ปลา พริก ตะกร้า มะม่วง ผ้าขาวม้า) ไม่มีตัวอักษร · ของละเอียด (ผลไม้ลูกเล็ก ปลาแห้ง) อยู่กลุ่ม detail = ซ่อนที่ระดับต่ำ
   ชน: VMK.NAV (กล่อง/วงกลมพิกัดโลก) → village.js ต่อท้าย VB.NAV ตอนสร้าง K.NAV · ของ glb (instance/put) ได้รูปทรงอัตโนมัติจาก collide.js
   ชีวิต: VMK.life() — แม่ค้า/พ่อค้าเห็นผู้เล่นเดินผ่าน (≤ 4.3 ม. = เดินกลางทางเดินก็เห็น) → พักงาน หันตัวมอง + โบกพัด/กวักมือ 1 ครั้ง → หันกลับทำงานต่อ · ต้องเดินออก > 6.5 ม. และห่างครั้งก่อน ≥ 20 วิ จึงทักซ้ำ
     (แบบเดียวกับ K.MAP3.life · ไม่มีรางวัล ไม่มีปุ่ม ไม่มีเสียงใหม่) · แม่ถือพัดสาน (ของถือ 1 ชิ้นที่ PropHand · §19 ข้อ 7) */
/* CAREERS B2 (10 ธ.ค. 2026): แผงอาชีพ 2 แผง — (1) ร้านตัดชุด = แผง 'cloth' เดิมฝั่งตะวันออกท้ายตลาด (id/ตำแหน่ง/ผังเดิม · เปลี่ยนจากโมเดลแผงผลไม้ stall_b เป็นโครงไม้ไผ่ผ้าใบ + จักรเย็บผ้า ผ้าพับ หุ่นลองเสื้อ ราวเสื้อ)
     (2) แผงส้มตำของหลาน = VMK.J (ลานหน้าตลาดฝั่งทางเข้า 17.6,16.4 · นอก VMK.S → เทสต์ MARKET36 6 แผงเดิมไม่เปลี่ยน) — SPEC §5: แผงในตลาดห่างแผงรับซื้อ+ร้านตัดชุด ≥ 3 เท่าไม่ได้ → ใช้ลานหน้าตลาด
     จุดยึดให้ทีมอาชีพ: VMK.JA = {cook:{stall,vendor,queue[4],stand,counter}, tailor:{stall,npc,stand,counter}} (พิกัดโลก) · ของทั้งหมด atlas เดิม → K.bake รวมเข้ากลุ่ม vil/detail (ไม่เพิ่ม draw) */
(function(){
'use strict';
const T=THREE,PI=Math.PI;
const VMK=window.VMK={};
/* เขตตลาด (สี่เหลี่ยมมุมมน) — พื้นดินอัด · ไม่มีหญ้า/หิน/ของแต่งทุ่งข้างใน */
const ZN={x0:10.9,x1:21.0,z0:-3.6,z1:9.4,r:1.3};
VMK.zone=(x,z)=>{const cx=(ZN.x0+ZN.x1)/2,cz=(ZN.z0+ZN.z1)/2,hx=(ZN.x1-ZN.x0)/2-ZN.r,hz=(ZN.z1-ZN.z0)/2-ZN.r,dx=Math.abs(x-cx)-hx,dz=Math.abs(z-cz)-hz;
 return Math.hypot(Math.max(dx,0),Math.max(dz,0))+Math.min(Math.max(dx,dz),0)-ZN.r;};
/* สีพื้นในตลาด (ดินอัดแน่น อมแดง มีรอยเหยียบ) — village_build เรียกใน K.ground */
VMK.ground=(X,Z,c,sh)=>{const m=VMK.zone(X,Z);if(m>1.4)return c;const n=K.noise(X*1.3,Z*1.3),n2=K.noise(X*4.1+7,Z*4.1+3);
 let e=K.mix(0x9a6440,0x86543a,n);e=K.mix(e,0xb08058,K.ss(.62,.8,n2)*.35);e=new T.Color(e).multiplyScalar(sh).getHex();return K.mix(c,e,K.ss(1.4,-.3,m)*.88);};
/* แผง: x,z = กลางแผง · ry = หันหน้า (หน้า = +z ของแผง) · kind zinc|tarp|glb · goods · sign = ภาพป้าย · v = คนขาย (ชื่อตัวละคร) */
const R90=PI/2;
const S=VMK.S=[
 {id:'buy',x:12.3,z:5.9,ry:R90,kind:'zinc',goods:'buy',sign:'rice',v:'mae'},
 {id:'fruit',x:12.3,z:2.4,ry:R90,kind:'glb',model:'stall_a',sign:'mango'},
 {id:'craft',x:12.3,z:-1.3,ry:R90,kind:'tarp',tarp:0x3f7fc0,goods:'craft',sign:'basket'},
 {id:'fish',x:18.5,z:5.7,ry:-R90,kind:'tarp',tarp:0xd8782e,goods:'fish',sign:'fish',v:'lung'},
 {id:'veg',x:18.5,z:2.0,ry:-R90,kind:'zinc',goods:'veg',sign:'chili'},
 {id:'cloth',x:18.5,z:-1.7,ry:-R90,kind:'tarp',tarp:0x2f7f78,goods:'tailor',sign:'shirt'}];   /* B2: ร้านตัดชุด (เดิม glb stall_b ของผลไม้ + ป้ายผ้า) */
/* B2: แผงอาชีพนอกแถวตลาด (ลานหน้าตลาด) — สร้างด้วยโครงเดียวกับ S แต่ไม่อยู่ใน S */
const SJ=VMK.J=[{id:'somtam',x:17.6,z:16.4,ry:-R90,kind:'tarp',tarp:0x4f9a52,goods:'somtam',sign:'somtam',open:1}];
const W=2.5,D=1.5,HF=2.2,HB=1.95,TY=.78,SC=1.2;   /* กว้าง ลึก สูงชายคาหน้า/หลัง ความสูงโต๊ะ (ขนาดจริง) · SC = สเกลโลก (ตัวละครผู้ใหญ่สูง 2.1–2.2 · ของ instance ในหมู่บ้าน ×1.25) */
const lw=(s,lx,lz)=>{const c=Math.cos(s.ry),n=Math.sin(s.ry);return [s.x+lx*c+lz*n,s.z-lx*n+lz*c];};   /* พิกัดในแผง → โลก (เหมือน rotation.y) */
VMK.lw=lw;
/* คนขาย: ยืนหลังโต๊ะ หันหน้าเข้าทางเดิน */
VMK.V={};S.forEach(s=>{if(s.v){const p=lw(s,-.15*SC,-.42*SC);VMK.V[s.v]={x:p[0],z:p[1],ry:s.ry,stall:s.id};}});
const B=S[0],BC=lw(B,0,0);VMK.buy={face:lw(B,0,.75*SC),pin:[BC[0],HF*SC+.55,BC[1]],   /* หมุด [x,y,z] เหนือหลังคาแผงรับซื้อ */
 hit:(x,z)=>{const c=Math.cos(B.ry),n=Math.sin(B.ry),dx=x-B.x,dz=z-B.z,lx=dx*c-dz*n,lz=dx*n+dz*c;return Math.abs(lx)<W*SC/2+.2&&lz>-D*SC/2-.2&&lz<D*SC/2+.3;}};
/* ผู้ตรวจ M1: แตะตัวแผง (หลังคา/ป้าย/โต๊ะ/แม่ค้า) = รังสีชนกล่องครอบแผงรับซื้อ (พิกัดในแผง) */
{const BB=new T.Box3(new T.Vector3(-W*SC/2-.2,0,-D*SC/2-.2),new T.Vector3(W*SC/2+.2,HF*SC+.3,D*SC/2+.3)),IM=new T.Matrix4().makeRotationY(B.ry).setPosition(B.x,0,B.z).invert(),RL=new T.Ray();
 VMK.buy.ray=r=>RL.copy(r).applyMatrix4(IM).intersectsBox(BB);}   /* แตะพื้นในแผงรับซื้อ = ไปตลาด */
/* ทางในตลาด (ปากตลาด → กลางตลาด → ออกเหนือ) เขียนไว้ใน VB.PATHS ของ village_build.js (คำนวณตอนโหลดสคริปต์ ก่อนไฟล์นี้) */
/* ---------- ตัวช่วยรูปทรง (atlas) ---------- */
const lin=h=>{const c=new T.Color(h);return [c.r,c.g,c.b];};
const CL=()=>K.CELL2;
const BAM=0xc8b06c,BAMD=0x8c7440,WEAVE=0xc9a868;
const bam=(p,x,y,z,h,r,o)=>{const m=K.c2(r||.045,r||.045,h,BAM,CL().bark,x,y+h/2,z,p,7,Object.assign({lo:.85,hi:1},o||{}));for(let i=1;i<Math.floor(h/.55);i++)K.c2((r||.045)+.008,(r||.045)+.008,.025,BAMD,CL().bark,x,y+i*.55,z,p,7);return m;};
const beam=(p,x0,x1,y,z,r)=>{const m=K.c2(r||.04,r||.04,x1-x0,BAM,CL().bark,(x0+x1)/2,y,z,p,7,{lo:.85,hi:1});m.rotation.z=R90;return m;};
const rod=(p,a,b,r,hex)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz),m=K.c2(r,r,L,hex||0x4a3a2a,CL().white,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,p,4,{lo:1,hi:1,ns:1});
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx/L,dy/L,dz/L));return m;};
/* กระด้ง (ถาดสานกลมแบน) · ของในกระด้ง */
const kradong=(p,x,y,z,r,o)=>{o=o||{};const g=new T.Group();g.position.set(x,y,z);if(o.rx)g.rotation.x=o.rx;if(o.ry)g.rotation.y=o.ry;if(o.rz)g.rotation.z=o.rz;p.add(g);
 K.c2(r,r*.96,.03,WEAVE,CL().weave,0,.015,0,g,14,{lo:.82,hi:1});K.c2(r+.014,r+.014,.045,0xa8854a,CL().weave,0,.022,0,g,14,{lo:.75,hi:.95,u1:.25});return g;};
const pile=(p,x,y,z,r,n,hex,sz,seed,o)=>{const R=K.rng(seed||7);o=o||{};const hs=Array.isArray(hex)?hex:[hex];for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R())*r,h=(1-d/r)*(o.dome==null?.05:o.dome),s=sz*(.8+R()*.4);
  const m=K.s2(s,hs[i%hs.length],x+Math.cos(a)*d,y+h+s*.6,z+Math.sin(a)*d,p,o.ws||5,o.hs||3,{lo:.7,hi:1.1});   /* V3D: ของกองเล็ก 5×3 ส่วน (เดิม 6×4) — งบสามเหลี่ยมเฟรมเงาของตลาด ≤ 700k (ขนาด 2–4 ซม. มองไม่ออก) */if(o.sy)m.scale.y=o.sy;if(o.sx){m.scale.x=o.sx;m.rotation.y=R()*PI;}}};
/* ปลาแห้ง (แผ่นแบนรูปปลา) — GB2 ในระนาบ xy ของตัวเอง */
const fishGB=(b,cx,cy,cz,s,ry,col,rot,flat)=>{const c=Math.cos(ry),n=Math.sin(ry),cr=Math.cos(rot||0),sr=Math.sin(rot||0),P=(u,v)=>{const X=(u*cr-v*sr)*s,Y=(u*sr+v*cr)*s;return flat?[cx+X*c+Y*n,cy,cz-X*n+Y*c]:[cx+X*c,cy+Y,cz-X*n];},
  q=[[-.95,0],[-.55,.32],[.15,.36],[.6,.14],[.6,-.14],[.15,-.36],[-.55,-.32]],L=lin(col),Dk=L.map(v=>v*.62);
 for(let i=1;i<q.length-1;i++)b.tri(P(...q[0]),P(...q[i]),P(...q[i+1]),9,[.5,.5],[.5,.5],[.5,.5],[L,i==3?L:Dk.map((v,k)=>(v+L[k])/2),L]);
 b.tri(P(.55,0),P(1,.36),P(.86,0),9,[.5,.5],[.5,.5],[.5,.5],[Dk,Dk,Dk]);b.tri(P(.55,0),P(.86,0),P(1,-.36),9,[.5,.5],[.5,.5],[.5,.5],[Dk,Dk,Dk]);};
/* ---------- ภาพป้าย (ไม่มีตัวอักษร) ---------- */
const PIC={
 rice:(F)=>{F.strip([[-.05,-.85],[.02,-.2],[.12,.35],[.32,.8]],.05,0x6f8a34);[[.02,-.15,-.5],[.08,.08,.5],[.13,.3,-.5],[.2,.5,.5],[.27,.68,-.5],[.06,-.02,.5]].forEach((g,i)=>F.ell(g[0]+g[2]*.2,g[1],.16,.07,g[2]>0?.6:-.6,i%2?0xe2b23e:0xd49a2a));F.tri([[-.05,-.6],[-.55,-.05],[-.1,-.35]],0x7a9a3c);},
 fish:(F)=>{F.poly([[-.9,0],[-.5,.36],[.2,.4],[.62,.15],[.62,-.15],[.2,-.4],[-.5,-.36]],0xd99a3a);F.tri([[.55,0],[.98,.4],[.84,0]],0xb87a2a);F.tri([[.55,0],[.84,0],[.98,-.4]],0xb87a2a);
  F.poly([[-.2,.38],[.1,.62],[.25,.38]],0xc0842e);F.ell(-.56,.1,.07,.07,0,0x2a1e14);F.strip([[-.25,-.22],[-.05,.02],[-.25,.25]],.03,0xa86a24);},
 chili:(F)=>{F.strip([[-.55,.55],[-.2,.2],[.15,-.15],[.45,-.6]],.2,0xc8352a,.25);F.poly([[-.72,.62],[-.55,.78],[-.38,.62],[-.52,.44]],0x5a8a2e);F.strip([[-.55,.72],[-.62,.92]],.05,0x4a7a26);
  F.strip([[-.25,.32],[.05,0]],.05,0xf07a5a);},
 basket:(F)=>{F.poly([[-.62,.2],[.62,.2],[.46,-.72],[-.46,-.72]],0xb4823e);F.poly([[-.7,.34],[.7,.34],[.7,.2],[-.7,.2]],0x8a5e2a);[-.18,-.45].forEach(y=>F.poly([[-.6+(.2-y)*.12,y+.05],[.6-(.2-y)*.12,y+.05],[.6-(.2-y)*.12,y-.05],[-.6+(.2-y)*.12,y-.05]],0x8e6230));
  F.strip([[-.5,.34],[-.4,.72],[0,.86],[.4,.72],[.5,.34]],.06,0x8a5e2a);},
 mango:(F)=>{F.ell(0,-.1,.52,.68,-.5,0xf0b030);F.ell(-.12,.05,.26,.36,-.5,0xf6cc56);F.tri([[.22,.52],[.7,.78],[.45,.42]],0x5c9a36);F.strip([[.12,.5],[.24,.66]],.04,0x5a4020);},
 cloth:(F)=>{const C=[0xc8342c,0xf2ead8,0x3a64a8];for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x=-.6+i*.4,y=-.6+j*.4;F.poly([[x,y],[x+.4,y],[x+.4,y+.4],[x,y+.4]],C[(i+j)%2?(i%2?2:1):0]);}
  F.poly([[-.6,.6],[.6,.6],[.6,.66],[-.6,.66]],0x7a2a20);},
 /* B2: ครกไม้ + สาก + มะละกอ + พริก (แผงส้มตำ) · เสื้อลายมัดหมี่ + เข็มด้าย (ร้านตัดชุด) — ภาพล้วน ไม่มีตัวอักษร */
 somtam:(F)=>{F.ell(.42,.2,.26,.42,-.35,0x6a9e3a);F.ell(.36,.28,.1,.18,-.35,0x8cbc54);F.strip([[.52,.6],[.6,.74]],.04,0x5a4020);
  F.poly([[-.72,.18],[.12,.18],[.02,-.62],[-.62,-.62]],0x8a5634);F.poly([[-.78,.26],[.18,.26],[.18,.16],[-.78,.16]],0x6a3e22);F.ell(-.3,.21,.36,.05,0,0x3a2414);
  F.strip([[-.18,.12],[-.02,.52],[.12,.86]],.11,0xc89a60,.7);F.strip([[-.62,-.78],[-.36,-.66],[-.1,-.8]],.09,0xc8352a,.3);},
 shirt:(F)=>{F.poly([[-.36,.6],[-.78,.34],[-.62,.08],[-.42,.2],[-.42,-.72],[.42,-.72],[.42,.2],[.62,.08],[.78,.34],[.36,.6],[.14,.46],[-.14,.46]],0x3a4f9a);
  [[-.2,.1],[.2,.1],[0,-.2],[-.2,-.5],[.2,-.5]].forEach(q=>F.poly([[q[0],q[1]+.11],[q[0]+.09,q[1]],[q[0],q[1]-.11],[q[0]-.09,q[1]]],0xf0e2b8));F.poly([[-.42,-.6],[.42,-.6],[.42,-.72],[-.42,-.72]],0xb8342c);
  F.strip([[.56,-.2],[.86,-.86]],.035,0x8a8a92);F.strip([[.56,-.2],[.5,-.02],[.66,.02],[.7,-.3]],.02,0xc8352a);}};
/* วาดภาพลงระนาบ (cx,cy,cz) หันหน้า ry · s = ครึ่งขนาด */
const drawPic=(b,kind,cx,cy,cz,s,ry)=>{const c=Math.cos(ry),n=Math.sin(ry),P=(u,v)=>[cx+u*s*c,cy+v*s,cz-u*s*n],put=(a,b2,c2,col)=>{const L=lin(col);b.tri(P(...a),P(...b2),P(...c2),9,[.5,.5],[.5,.5],[.5,.5],[L,L,L]);};
 const F={tri:(q,col)=>put(q[0],q[1],q[2],col),poly:(q,col)=>{for(let i=1;i<q.length-1;i++)put(q[0],q[i],q[i+1],col);},
  ell:(x,y,rx,ry2,a,col)=>{const ca=Math.cos(a),sa=Math.sin(a),q=[];for(let i=0;i<10;i++){const t=i/10*6.283,u=Math.cos(t)*rx,v=Math.sin(t)*ry2;q.push([x+u*ca-v*sa,y+u*sa+v*ca]);}F.poly(q,col);},
  strip:(pts,w,col,taper)=>{for(let i=0;i<pts.length-1;i++){const a=pts[i],b2=pts[i+1],dx=b2[0]-a[0],dy=b2[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,w0=w*(taper?1-i/(pts.length-1)*(1-taper):1),w1=w*(taper?1-(i+1)/(pts.length-1)*(1-taper):1);
   F.poly([[a[0]+nx*w0/2,a[1]+ny*w0/2],[b2[0]+nx*w1/2,b2[1]+ny*w1/2],[b2[0]-nx*w1/2,b2[1]-ny*w1/2],[a[0]-nx*w0/2,a[1]-ny*w0/2]],col);}}};
 PIC[kind](F);};
/* ป้ายแผง: แผ่นไม้แขวนใต้ชายคาหน้า (สองเชือก) · ภาพด้านหน้า */
const board=(g,w,h,x,y,z)=>{K.b2(w,h,.03,0x8a6440,CL().plankH,x,y,z,g,{lo:.9,hi:1});K.b2(w-.06,h-.06,.034,0xf0e4c4,CL().white,x,y,z,g,{lo:.96,hi:1});};   /* แผ่นไม้ทาสีครีม ขอบไม้ */
const sign=(g,b,kind,y,x,z)=>{const w=.56,h=.4;board(g,w,h,x,y,z);rod(g,[x-w*.36,y+h/2,z],[x-w*.36,HF-.02,z],.006);rod(g,[x+w*.36,y+h/2,z],[x+w*.36,HF-.02,z],.006);drawPic(b,kind,x,y,z+.019,.17,0);};
/* ---------- โครงแผง ---------- */
const frame=(g,s)=>{[[-W/2,D/2,HF],[W/2,D/2,HF],[-W/2,-D/2,HB],[W/2,-D/2,HB]].forEach(q=>bam(g,q[0],0,q[1],q[2]+.08));beam(g,-W/2-.12,W/2+.12,HF,D/2);beam(g,-W/2-.12,W/2+.12,HB,-D/2);
 [-W/2,W/2].forEach(x=>rod(g,[x,HF,D/2],[x,HB,-D/2],.035,BAM));
 /* ร้านไม้ไผ่: พื้นระแนง + ขอบหน้า + ขา */
 K.b2(W-.16,.045,.66,0xcdb078,CL().plankH,0,TY,.36,g,{lo:.86,hi:1});K.b2(W-.12,.16,.03,0xb0905a,CL().plankV,0,TY-.1,.7,g,{lo:.75,hi:.95});
 [[-W/2+.12,.06],[W/2-.12,.06],[-W/2+.12,.66],[W/2-.12,.66]].forEach(q=>bam(g,q[0],0,q[1],TY-.02,.028));};
/* หลังคาผ้าใบ (ตกท้องช้าง) + ชายผ้าหยัก */
const tarp=(g,hex)=>{const b=K.GB2(),nx=6,nz=3,w=W+.34,d=D+.36,sag=.1,P=(u,v)=>{const y=HF+.06+(HB-HF)*v-sag*Math.sin(PI*u)*(.55+.45*Math.sin(PI*v));return [-w/2+w*u,y,d/2-d*v];};
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const u0=i/nx,u1=(i+1)/nx,v0=j/nz,v1=(j+1)/nz,sh=(u,v)=>.86+.14*Math.cos(PI*(u-.5))*(1-.25*v);b.quad(P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1),9,[sh(u0,v0),sh(u1,v0),sh(u1,v1),sh(u0,v1)],u0,u1,v0,v1);}
 for(let i=0;i<9;i++){const u0=i/9,u1=(i+1)/9,a=P(u0,0),c=P(u1,0),m=[(a[0]+c[0])/2,(a[1]+c[1])/2-.15,a[2]];b.quad(a,c,[c[0],c[1]-.07,c[2]],[a[0],a[1]-.07,a[2]],9,.8);b.tri([a[0],a[1]-.07,a[2]],[c[0],c[1]-.07,c[2]],m,9,[0,0],[1,0],[.5,1],.74);}
 b.mesh(hex,g);};
/* หลังคาสังกะสี (เพิงลาดหลัง) — แผ่นลอนต่อกัน สนิมเป็นแถบ */
const zinc=(g,seed)=>{const b=K.GB2(),R=K.rng(seed||3),n=4,w=W+.4,d=D+.42;for(let i=0;i<n;i++){const x0=-w/2+w*i/n-.02,x1=-w/2+w*(i+1)/n+.02,y0=HF+.12+(i%2)*.006,y1=HB+.02+(i%2)*.006,k=R(),c=k>.55?[.95,.78,.62]:[.98,.97,.95];
  b.quad([x0,y0,d/2],[x1,y0,d/2],[x1,y1,-d/2],[x0,y1,-d/2],CL().zinc,[c,c,[c[0]*.92,c[1]*.9,c[2]*.88],[c[0]*.92,c[1]*.9,c[2]*.88]],0,1,0,1);}
 b.mesh(0xc4bfb6,g);K.b2(w,.06,.06,0x7a5a3c,CL().plankH,0,HF+.07,D/2,g);K.b2(w,.06,.06,0x7a5a3c,CL().plankH,0,HB-.03,-D/2,g);};
/* ตาชั่งแขวน (หน้าปัดกลม + จานชั่ง) */
const scale=(g,d,x,z)=>{const y0=HF-.03;rod(g,[x,y0,z],[x,y0-.32,z],.007,0x3a3a3a);const dy=y0-.42;K.c2(.09,.09,.045,0xc8402e,CL().white,x,dy,z,g,14,{rx:R90,lo:.9,hi:1});K.c2(.074,.074,.05,0xf4efe2,CL().white,x,dy,z,g,14,{rx:R90,lo:1,hi:1});
 K.b2(.008,.06,.006,0x1e1e1e,CL().white,x+.012,dy+.02,z+.028,g,{rz:-.5});K.c2(.012,.012,.03,0x2a2a2a,CL().white,x,dy,z+.03,g,6,{rx:R90});
 const py=dy-.42;rod(g,[x,dy-.09,z],[x,dy-.16,z],.008,0x5a5a5a);[[.15,0],[-.075,.13],[-.075,-.13]].forEach(q=>rod(g,[x,dy-.16,z],[x+q[0],py+.03,z+q[1]],.004,0x6a6a6a));
 K.c2(.17,.12,.045,0xb9bdc0,CL().white,x,py,z,g,12,{lo:.7,hi:1});pile(d,x,py+.02,z,.1,7,[0xc8352a,0x3f8a30],.028,21,{sx:1.8,dome:.02});};
/* ของพื้นฐาน */
const kraboong=(p,x,z,y,fill,seed)=>{K.c2(.19,.14,.34,0xb89458,CL().weave,x,y+.17,z,p,9,{lo:.75,hi:1});K.c2(.205,.205,.04,0x9a7646,CL().weave,x,y+.34,z,p,9);
 if(fill)pile(p,x,y+.3,z,.16,fill[2]||9,fill[0],fill[1],seed,{dome:.06});};
const riceSack=(p,x,z,y)=>{K.c2(.19,.21,.46,0xe6dcc4,CL().white,x,y+.23,z,p,9,{lo:.8,hi:1});K.c2(.215,.215,.07,0xd8ccb0,CL().white,x,y+.46,z,p,9,{lo:.85,hi:1});
 const m=K.s2(.19,0xf4f2ea,x,y+.44,z,p,10,5,{lo:.92,hi:1.05});m.scale.y=.32;K.c2(.05,.06,.07,0xb6babe,CL().white,x+.08,y+.5,z+.04,p,8,{rz:.5});};
const stool=(p,x,z,hat)=>{K.b2(.34,.04,.3,0x8a6a48,CL().plankH,x,.34,z,p);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(q=>K.c2(.02,.024,.33,0x6a4e34,CL().plankV,x+q[0]*.13,.165,z+q[1]*.11,p,5));
 if(hat)K.c2(.008,.21,.13,0xd8c08a,CL().weave,x,.42,z,p,12,{lo:.8,hi:1});};
const greens=(p,x,y,z,ry,n,seed)=>{const R=K.rng(seed||5);for(let i=0;i<n;i++){const g=new T.Group();g.position.set(x+(i-(n-1)/2)*.11,y+.045,z+(R()-.5)*.06);g.rotation.y=ry+(R()-.5)*.2;p.add(g);
  const m=K.c2(.045,.035,.34,i%2?0x5f9a3a:0x4f8a30,CL().leaf,0,0,0,g,6,{lo:.8,hi:1.05});m.rotation.x=R90;K.c2(.05,.05,.025,0xc8a060,CL().weave,0,0,-.05,g,6,{rx:R90});}};
/* กล้วยทั้งเครือแขวน: ก้านกลาง + หวี 3 ชั้น ลูกชี้ขึ้นบานออก */
const bananas=(p,x,y,z,seed)=>{const R=K.rng(seed||9);rod(p,[x,y+.2,z],[x,y-.3,z],.014,0x6a5a30);for(let t=0;t<3;t++)for(let i=0;i<6;i++){const a=i/6*6.283+t*.5+R()*.3,rr=.055,yy=y-.02-t*.1,m=K.c2(.018,.014,.15,t==2?0xb8c050:0xe6c44a,CL().white,x+Math.cos(a)*rr,yy,z+Math.sin(a)*rr,p,5,{lo:.75,hi:1.1});
  m.rotation.z=-Math.cos(a)*.55;m.rotation.x=Math.sin(a)*.55;}};
const pumpkin=(p,x,z,y,s)=>{const m=K.s2(.13*s,0xd27a2c,x,y+.09*s,z,p,9,6,{lo:.75,hi:1.05});m.scale.y=.7;K.c2(.012,.016,.05,0x6a7a3a,CL().white,x,y+.18*s,z,p,5);};
/* ---------- B2: ของประกอบอาชีพ (atlas · ขนาดจริงในพิกัดแผง) ---------- */
/* จักรเย็บผ้ามือหมุน (สีดำเรียบ คาดเส้นทอง · ไม่มีโลโก้/ตัวอักษร) — ฐานไม้ · แท่น · เสา · แขน · หัวจักร · เข็ม · มือหมุน */
const sewing=(g,d,x,y,z)=>{const p=new T.Group();p.position.set(x,y,z);p.rotation.y=-.12;g.add(p);const BK=0x1e1e24,SV=0xb8bcc0;
 K.b2(.46,.05,.24,0x7a4a2c,CL().plankH,0,.025,0,p,{lo:.75,hi:1});K.b2(.4,.04,.18,BK,CL().white,0,.07,0,p,{lo:.6,hi:1});K.b2(.075,.18,.1,BK,CL().white,.14,.17,0,p,{lo:.6,hi:1.05});
 K.b2(.33,.065,.085,BK,CL().white,-.01,.285,0,p,{lo:.75,hi:1.1});K.b2(.08,.15,.095,BK,CL().white,-.165,.23,0,p,{lo:.7,hi:1.05});K.b2(.3,.008,.088,0xc8a040,CL().white,-.01,.262,0,p,{lo:1,hi:1});
 K.c2(.005,.005,.075,SV,CL().white,-.165,.118,.03,p,4);K.b2(.025,.01,.035,SV,CL().white,-.165,.096,.03,p);
 K.c2(.068,.068,.026,0x2a2a32,CL().white,.205,.2,0,p,14,{rz:R90,lo:.8,hi:1.05});K.c2(.01,.01,.06,0x8a5a34,null,.235,.245,.05,p,5,{rx:R90});K.s2(.016,0x8a5a34,.235,.245,.085,p,5,4);
 K.b2(.22,.004,.15,0x3a4f9a,CL().white,-.13,.093,.02,d,{ry:.2});};
/* ผ้าพับซ้อน (สีตามลำดับจากล่างขึ้นบน) */
const stack=(g,x,y,z,cols,ry)=>{cols.forEach((h,i)=>K.b2(.27-(i%2)*.02,.036,.2,h,CL().weave,x+(i%2?.012:-.01),y+.018+i*.038,z,g,{ry:(ry||0)+(i%3-1)*.05,lo:.8,hi:1.05,u0:.1,u1:.4,v0:.1,v1:.4}));};
/* เสื้อ/ผ้าซิ่นแขวน (ระนาบ xy · ลายเรขาคณิตจากสีจุดยอด) */
const garment=(b,cx,yt,cz,kind,C)=>{const L=C.map(lin),P=(u,v)=>[cx+u,yt+v,cz],tri=(a,b2,c,col)=>b.tri(P(...a),P(...b2),P(...c),9,[.5,.5],[.5,.5],[.5,.5],[col,col,col]),poly=(q,col)=>{for(let i=1;i<q.length-1;i++)tri(q[0],q[i],q[i+1],col);};
 if(kind=='shirt'){poly([[-.1,0],[-.25,-.08],[-.3,-.2],[-.18,-.24],[-.16,-.62],[.16,-.62],[.18,-.24],[.3,-.2],[.25,-.08],[.1,0],[.05,-.04],[-.05,-.04]],L[0]);
  [[-.08,-.2],[.08,-.2],[0,-.32],[-.08,-.44],[.08,-.44]].forEach(q=>poly([[q[0],q[1]+.035],[q[0]+.03,q[1]],[q[0],q[1]-.035],[q[0]-.03,q[1]]],L[1]));}
 else{const w=.21,h=.78;for(let j=0;j<6;j++){const y0=-j*h/6,y1=-(j+1)*h/6;poly([[-w,y0],[w,y0],[w,y1],[-w,y1]],L[j%2?2:0]);}
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){const cx2=-w+.05+i*(2*w-.1)/3,cy=-(2*j+1.5)*h/6;poly([[cx2,cy+.035],[cx2+.028,cy],[cx2,cy-.035],[cx2-.028,cy]],L[1]);}}};
/* หุ่นลองเสื้อ: ขาตั้งสามขา · เสา · ลำตัว (ผ้าครามมีลายข้าวหลามตัด) · คอ */
const mannequin=(g,d,x,z,hex)=>{const p=new T.Group();p.position.set(x,0,z);g.add(p);for(let i=0;i<3;i++){const a=i*2.094+.4;rod(p,[0,.32,0],[Math.cos(a)*.19,.01,Math.sin(a)*.19],.012,0x5a3a24);}
 K.c2(.016,.016,.72,0x5a3a24,CL().plankV,0,.66,0,p,5);const t=K.s2(.155,hex,0,1.09,0,p,10,8,{cell:CL().weave,lo:.65,hi:1.08});t.scale.set(1.05,1.45,.72);
 K.c2(.045,.055,.1,0xe8d8b8,CL().white,0,1.34,0,p,8);K.s2(.048,0xe8d8b8,0,1.41,0,p,8,5);
 const bd=K.GB2(),Lc=lin(0xf0e2b8);[[-.07,1.14],[.07,1.14],[0,1.04],[-.07,.94],[.07,.94]].forEach(q=>{const z0=.118,a=[q[0],q[1]+.03,z0],c=[q[0]+.024,q[1],z0],e=[q[0],q[1]-.03,z0],f=[q[0]-.024,q[1],z0];
  bd.tri(a,c,e,9,[.5,.5],[.5,.5],[.5,.5],[Lc,Lc,Lc]);bd.tri(a,e,f,9,[.5,.5],[.5,.5],[.5,.5],[Lc,Lc,Lc]);});bd.mesh(0xffffff,p);};
/* ครกไม้ใหญ่ + สากไม้ (มะละกอสับในครก) */
const mortarW=(g,d,x,y,z)=>{K.c2(.15,.115,.27,0x8a5a34,CL().plankV,x,y+.135,z,g,12,{lo:.65,hi:1});K.c2(.162,.162,.035,0x6e4426,CL().plankV,x,y+.28,z,g,12,{lo:.8,hi:1});
 K.c2(.12,.12,.012,0x3a2414,null,x,y+.29,z,g,12,{lo:1,hi:1});pile(d,x,y+.29,z,.08,7,[0xc8dc8a,0xd84a30],.022,95,{sx:2,sy:.5,dome:.01});
 /* V3D (16 ธ.ค.): สาก = กลุ่มเก็บแยก (keep · 1 draw · ไม่ทอดเงา) จุดกำเนิด = ปลายล่างในครก → มินิเกมตำ (scenes/village_jmg3.js) หยิบขึ้นมาตำได้ ไม่มีสากซ้อนสองอัน */
 const PG=new T.Group();PG.name='mk_pestle';PG.userData.keep=true;PG.position.set(x+.03,y+.22,z-.02);g.add(PG);
 rod(PG,[0,0,0],[.12,.44,-.08],.024,0xc89a60);K.s2(.032,0xb88a50,.125,.455,-.085,PG,6,4);K.bake(PG).forEach(m=>{m.castShadow=false;});PG.traverse(m=>{if(m.isMesh)m.castShadow=false;});
 VMK.pestle=PG;};
/* มะละกอดิบวางบนตะกร้า */
const papayas=(g,x,y,z,n,seed)=>{const R=K.rng(seed||9);for(let i=0;i<n;i++){const a=i/n*6.283+R()*.5,r=i==n-1?0:.1,m=K.s2(.062,i%3?0x5e9a36:0x6aa83e,x+Math.cos(a)*r,y+(i==n-1?.06:0),z+Math.sin(a)*r,g,8,6,{lo:.7,hi:1.1});m.scale.set(1,1.5,1);m.rotation.set(R90+(R()-.5)*.4,a,0);}};
/* ---------- สินค้าตามแผง (พิกัดในแผง · หน้าแผง = +z) ---------- */
const GOODS={
 buy(g,d,b,s,o){scale(g,d,.68,D/2-.02);
  kradong(g,-.62,TY+.03,.36,.3);{const m=K.s2(.24,0xd4a844,-.62,TY+.07,.36,g,12,6,{lo:.8,hi:1.05});m.scale.y=.22;}pile(d,-.62,TY+.1,.36,.16,14,[0xe6c46a,0xc89a38],.014,11,{dome:.02,sx:2});   /* ข้าวเปลือกกองในกระด้ง */
  K.c2(.17,.13,.16,0xb89458,CL().weave,.05,TY+.1,.34,g,9);pile(d,.05,TY+.17,.34,.13,8,[0x4f8a30,0x6aa044],.05,12,{dome:.03});
  K.b2(.18,.02,.13,0xf2ead6,CL().white,.42,TY+.035,.5,d);K.b2(.012,.012,.12,0x3a5aa8,CL().white,.46,TY+.05,.5,d,{ry:.4});   /* สมุดจด + ดินสอ */
  /* กระดานดำราคาเป็นภาพ แขวนหน้าร้าน (รวงข้าว พริก มะม่วง + ขีดชอล์ก · ไม่มีตัวอักษร) */
  const bx=-.62,by=TY-.25,bz=D/2+.06;K.b2(.58,.4,.025,0x6a4c32,CL().plankH,bx,by,bz,g,{lo:.9,hi:1});K.b2(.52,.34,.03,0x2e3a30,CL().white,bx,by,bz,g,{lo:1,hi:1});
  rod(g,[bx-.2,by+.2,bz],[bx-.2,TY-.02,bz-.04],.005);rod(g,[bx+.2,by+.2,bz],[bx+.2,TY-.02,bz-.04],.005);
  [['rice',.1],['chili',0],['mango',-.1]].forEach(q=>{drawPic(b,q[0],bx-.13,by+q[1],bz+.017,.045,0);K.b2(.17,.014,.004,0xe8e4d8,CL().white,bx+.09,by+q[1],bz+.017,g,{lo:1,hi:1});});
  o.ins('sack',-.75,0,-.05,.4,1.25,1);o.ins('crate_fruit',.62,0,.32,0,1.1,1);riceSack(g,W/2+.3,.55,0);o.ins('basket',W/2+.32,0,.05,.6,1.2,1);},
 craft(g,d,b,s,o){/* กระด้งตั้งพิงเสา · กระบุงซ้อน · กระติบบนโต๊ะ · ตะกร้าแขวน */
  [[-.62,.36,.1],[.28,.3,-.08],[.82,.24,.12]].forEach(q=>kradong(g,q[0],q[1]*.97+.012,D/2+.1+q[1]*.24,q[1],{rx:R90-.25,ry:q[2]}));
  kraboong(g,-.55,.32,TY+.02,null);kraboong(g,-.55,.32,TY+.2,null);kraboong(g,.1,.4,TY+.02,null);
  o.ins('kratip',.55,TY+.02,.4,.4,1.1,1);o.ins('kratip',.78,TY+.02,.25,1.2,.95,1);o.ins('basket',-.1,TY+.02,.18,.2,1.0,1);
  [[-.55,.25],[0,.3],[.55,.22]].forEach((q,i)=>{const y=HF-.28-i%2*.06;rod(g,[q[0],HF-.02,D/2-.06],[q[0],y+.12,D/2-.06],.005);K.c2(.13,.1,.12,0xa8844e,CL().weave,q[0],y+.06,D/2-.06,g,8);});
  kraboong(g,-W/2-.3,D/2+.1,0,null);kraboong(g,W/2+.28,D/2+.18,0,[[0xf2efe6],.035,8],31);o.ins('kratip',W/2+.3,0,-.2,2,1.2,1);stool(g,.6,-.4,1);},
 fish(g,d,b,s,o){/* ปลาแห้งแขวนราว + ในกระด้ง · ไหปลาร้า · ข้าวสาร */
  const ry=0;rod(g,[-W/2,HF-.34,D/2-.04],[W/2,HF-.34,D/2-.04],.012,BAM);for(let i=0;i<8;i++){const x=-W/2+.2+i*(W-.4)/7,y=HF-.6-(i%2)*.05;rod(d,[x,HF-.34,D/2-.04],[x,y+.17,D/2-.04],.004);fishGB(b,x,y,D/2-.04,.15,ry+(i%2?.25:-.2),i%3?0x9c7a50:0x8a6a46,R90+(i%2?.06:-.05));}
  kradong(g,-.6,TY+.03,.36,.3);for(let i=0;i<7;i++)fishGB(b,-.6+(i%3-1)*.14,TY+.062+i*.004,.36+(Math.floor(i/3)-1)*.11,.1,.3+i*.9,i%2?0xa8865a:0x96744c,0,1);
  kradong(g,.15,TY+.03,.4,.26);pile(d,.15,TY+.06,.4,.2,22,[0xa8323a,0x8a2a40,0xb84a48],.032,41,{dome:.04});   /* หอมแดง */
  kraboong(g,.75,.36,TY+.02,[[0xf6f3ea],.032,10],43);
  o.ins('jar',-W/2-.32,0,.45,.3,.62);o.ins('jar',-W/2-.3,0,-.05,1.4,.52);o.ins('jar',-W/2-.62,0,.18,2.1,.48,1);riceSack(g,W/2+.32,.5,0);riceSack(g,W/2+.36,-.05,0);o.ins('sack',.3,0,-.05,.5,1.2,1);},
 veg(g,d,b,s,o){/* ผักผลไม้: พริก กระเทียม มะนาว ฟักทอง กล้วยแขวน ผักบุ้งมัด */
  kradong(g,-.7,TY+.03,.38,.26);pile(d,-.7,TY+.06,.38,.2,26,[0xc8352a,0xd84a30,0x3f8a30],.026,51,{sx:2.2,dome:.04});
  kradong(g,-.12,TY+.03,.4,.24);pile(d,-.12,TY+.06,.4,.18,18,[0xf0eadc,0xe4dcc8],.036,53,{dome:.04});
  K.c2(.16,.13,.14,0xb89458,CL().weave,.45,TY+.09,.42,g,9);pile(d,.45,TY+.15,.42,.12,12,[0x8ab83a,0x6fa030],.03,55,{dome:.04});
  greens(g,.1,TY,.1,0,4,57);[[-.75,.0],[.85,0]].forEach((q,i)=>bananas(d,q[0],HF-.32,D/2-.05,59+i));rod(g,[-.75,HF-.02,D/2-.05],[-.75,HF-.12,D/2-.05],.006);rod(g,[.85,HF-.02,D/2-.05],[.85,HF-.12,D/2-.05],.006);
  [[-.5,D/2+.2,1],[-.2,D/2+.28,.85],[.2,D/2+.2,.95]].forEach(q=>pumpkin(d,q[0],q[1],0,q[2]));o.ins('basket_fruit',.62,0,D/2+.22,.7,1.15,1);o.ins('crate_fruit',-.55,0,.32,0,1.05,1);o.ins('cabbage',.3,0,.35,1,1.3,0,2);
  stool(g,.65,-.4,1);},
 /* B2 ร้านตัดชุด (ป้าช่างยืนหลังโต๊ะ = จุด npc ของ VMK.JA · ผู้เล่นยืนหน้าร้านในทางเดิน): จักรเย็บผ้ามือหมุน · ผ้าพับซ้อน · หลอดด้าย · สายวัด · หุ่นลองเสื้อ · ราวเสื้อ/ผ้าซิ่น (ลายเรขาคณิตล้วน) */
 tailor(g,d,b,s,o){const bd=K.GB2();sewing(g,d,-.5,TY+.023,.36);
  stack(g,.36,TY+.023,.38,[0x3a4f9a,0xb8342c,0xf0e2b8,0x6a4a8a,0x2f7f6a],.1);stack(g,.82,TY+.023,.44,[0xd8a838,0x8a3040,0x3a4f9a,0xe8dcc0],-.08);
  [0x3a4f9a,0xb8342c,0xd8a838,0x2f7f6a,0xf0e2b8].forEach((h,i)=>{const x=.02+i*.075;K.c2(.017,.017,.05,h,CL().white,x,TY+.05,.6,d,6,{lo:.85,hi:1.05});K.c2(.023,.023,.008,0xc8a878,null,x,TY+.076,.6,d,6);K.c2(.023,.023,.008,0xc8a878,null,x,TY+.026,.6,d,6);});
  K.s2(.035,0xc8352a,.18,TY+.05,.24,d,6,4,{lo:.7,hi:1.1});K.b2(.026,.004,.46,0xe8c838,CL().white,.6,TY+.03,.47,d,{ry:.12});K.b2(.026,.22,.004,0xe8c838,CL().white,.62,TY-.08,.71,d,{rz:.05});   /* หมอนเข็ม · สายวัดพาดขอบโต๊ะ */
  rod(g,[-W/2+.1,HB-.3,-D/2+.14],[W/2-.1,HB-.3,-D/2+.14],.014,BAM);   /* ราวเสื้อหลังร้าน */
  [[-.62,'shirt',[0x3a4f9a,0xf0e2b8]],[-.05,'sin',[0x8a3040,0xd8a838,0x2e2a44]],[.5,'shirt',[0x2f7f6a,0xf0e2b8]],[.98,'sin',[0x3a4f9a,0xe8dcc0,0xb8342c]]].forEach(q=>{rod(g,[q[0],HB-.3,-D/2+.14],[q[0],HB-.4,-D/2+.14],.004,0x6a6a6a);garment(bd,q[0],HB-.4,-D/2+.14,q[1],q[2]);});
  mannequin(g,d,.98,-.24,0x5a74c0);stool(g,-.62,-.36,0);bd.mesh(0xffffff,g);},
 /* B2 แผงส้มตำของหลาน (ผู้เล่น = คนขาย ยืนหลังโต๊ะ · ลูกค้าต่อคิวหน้าแผง): ครกไม้ใหญ่+สาก · ตะกร้ามะละกอดิบ · ถาดมะละกอสับ · พริก มะเขือเทศ มะนาว ถั่วฝักยาว · ขวดน้ำปลา/ปลาร้า (ไม่มีฉลาก) · จานซ้อน · กระติบข้าวเหนียว */
 somtam(g,d,b,s,o){mortarW(g,d,.0,TY+.023,.38);K.b2(.36,.19,.3,0x8a6a48,CL().plankH,0,.095,-.08,g,{lo:.7,hi:.95});   /* V3D: ลังไม้รองเท้าหลังโต๊ะ (เด็กขึ้นยืนตำ · สูง .23 ม.) */
  kradong(g,.6,TY+.03,.38,.22);pile(d,.6,TY+.06,.38,.15,16,[0xc8dc8a,0xb4cc74,0xd8e6a0],.03,81,{sx:2.8,sy:.45,dome:.03});   /* มะละกอสับ */
  kradong(g,-.58,TY+.03,.42,.2);pile(d,-.58,TY+.06,.42,.14,16,[0xc8352a,0xd84a30,0x3f8a30],.022,83,{sx:2.4,dome:.03});   /* พริก */
  pile(d,-.92,TY+.05,.28,.08,5,[0xd84a30,0xe85a3a],.042,85,{dome:.02});pile(d,-.3,TY+.05,.6,.06,4,[0x7ab83a,0x6aa832],.03,87,{dome:.01});   /* มะเขือเทศ · มะนาว */
  for(let i=0;i<6;i++){const m=K.c2(.008,.008,.42,i%2?0x5f9a3a:0x4f8a30,CL().leaf,-.2+i*.018,TY+.035+(i%3)*.012,.18,d,4,{lo:.85,hi:1.05});m.rotation.z=R90;m.rotation.y=.25;}   /* ถั่วฝักยาวมัด */
  [[.95,.2,0x9a5a1a],[1.03,.34,0x3e3226]].forEach(q=>{K.c2(.034,.038,.17,q[2],CL().white,q[0],TY+.11,q[1],g,8,{lo:.7,hi:1.05});K.c2(.013,.016,.06,q[2],CL().white,q[0],TY+.225,q[1],g,6);K.c2(.016,.016,.02,0xd8d4cc,null,q[0],TY+.26,q[1],d,6);});   /* ขวดไม่มีฉลาก */
  for(let i=0;i<5;i++)K.c2(.1,.085,.012,0xf4f0e6,CL().white,-.92,TY+.03+i*.014,.58,g,12,{lo:.9,hi:1.02});   /* จานซ้อน */
  o.ins('kratip',.38,TY+.02,.12,.4,.95,1);o.ins('kratip',.62,TY+.02,.1,1.3,.85,1);
  kraboong(g,-W/2-.32,D/2+.05,0,null);papayas(g,-W/2-.32,.34,D/2+.05,5,91);kraboong(g,W/2+.3,-.35,0,null);papayas(g,W/2+.3,.34,-.35,4,93);   /* ตะกร้ามะละกอดิบ 2 ใบ */
  o.ins('jar',W/2+.36,0,.42,.5,.62);stool(g,-.5,-.42,0);}};
/* ---------- สร้างทั้งตลาด (เรียกจาก VB.build หลังย้ายผัง MAP3 · ก่อน K.bake) ---------- */
VMK.build=o=>{const G=new T.Group(),Dg=new T.Group();G.name='mk36';Dg.name='mk36d';G.userData.m3=1;Dg.userData.m3=1;o.G.add(G);o.D.add(Dg);const nav=[];
 S.concat(SJ).forEach((s,k)=>{const gy=Math.max(0,o.gy(s.x,s.z)),g=new T.Group(),d=new T.Group();g.position.set(s.x,gy,s.z);g.rotation.y=s.ry;g.scale.setScalar(SC);d.position.copy(g.position);d.rotation.y=s.ry;d.scale.setScalar(SC);G.add(g);Dg.add(d);
  const L=(lx,lz)=>lw(s,lx*SC,lz*SC),oi={ins:(n,lx,y,lz,ry,sc,det,set)=>{const p=L(lx,lz);(set==2?o.ins2:o.ins)(n,p[0],y*SC,p[1],s.ry+(ry||0),sc||1,det);}};   /* พิกัดในแผง (ขนาดจริง) → โลก ×SC · ของ instance ขนาดตามหมู่บ้านอยู่แล้ว */
  const b=K.GB2();
  if(s.kind=='glb'){o.put('bld2',s.model,s.x,0,s.z,s.ry+PI);   /* หน้าโมเดลแผง glb = -z ของตัวเอง → หมุนกลับให้หันเข้าทางเดิน */
   const sx=-W/2-.2,sz=D/2+.15;bam(g,sx,0,sz,1.5,.028);board(g,.5,.38,sx,1.62,sz+.03);drawPic(b,s.sign,sx,1.62,sz+.049,.16,0);
   nav.push({c:[...L(sx,sz),.08],tag:'mk_sign'});}
  else{frame(g,s);if(s.kind=='tarp')tarp(g,s.tarp);else zinc(g,k*7+3);sign(g,b,s.sign,HF-.42,s.goods=='buy'?-.3:0,D/2+.02);GOODS[s.goods](g,d,b,s,oi);
   const fe=s.goods=='craft'?.45:s.goods=='veg'?.45:.08,z0=s.open?-.06:-D/2-.06,z1=D/2+fe,tg=(s.open?'mkj_':'mk_')+s.id;nav.push({box:[...L(0,(z0+z1)/2),(W/2+.08)*SC,(z1-z0)/2*SC,s.ry],tag:tg});
   if(s.open){[-1,1].forEach(sx=>nav.push({c:[...L(sx*W/2,-D/2),.06*SC],tag:tg}));   /* B2 แผงที่ผู้เล่นเป็นคนขาย: กล่องชน = โต๊ะหน้าร้าน · หลังโต๊ะเดินเข้าได้จากด้านข้าง/หลัง (เสาหลัง = วงกลม) */
    if(s.goods=='somtam')nav.push({c:[...L(-W/2-.32,D/2+.05),.24*SC],tag:tg},{c:[...L(W/2+.3,-.35),.24*SC],tag:tg},{c:[...L(W/2+.36,.42),.2*SC],tag:tg});}
   if(s.goods=='buy')nav.push({c:[...L(W/2+.3,.55),.24*SC],tag:'mk_sack'});
   if(s.goods=='fish')nav.push({c:[...L(-W/2-.4,.2),.36*SC],tag:'mk_jar'},{c:[...L(W/2+.34,.22),.32*SC],tag:'mk_sack'});
   if(s.goods=='craft')nav.push({c:[...L(-W/2-.3,D/2+.1),.22*SC],tag:'mk_bsk'},{c:[...L(W/2+.28,D/2+.18),.22*SC],tag:'mk_bsk'});
  }
  if(b.n)b.mesh(0xffffff,g);});
 /* ปากตลาด: ธงผ้า + จักรยานจอด (ของเดิมย้ายมา) · เสื่อขายข้าวเหนียว/พริกหน้าแผงปลา (เจ้าเดียวกับลุง) */
 o.ins('banner',17.3,0,8.15,-R90+.3,1.05);o.ins('bicycle',18.6,0,10.4,1.1,1.3,1);nav.push({c:[17.3,8.15,.12],tag:'mk_banner'});
 {const mx=19.5,mz=8.4,mg=new T.Group();mg.position.set(mx,Math.max(0,o.gy(mx,mz)),mz);mg.rotation.y=-R90;mg.scale.setScalar(SC);Dg.add(mg);const m2=new T.Group();m2.position.copy(mg.position);m2.rotation.y=-R90;m2.scale.setScalar(SC);G.add(m2);
  K.b2(1.3,.02,.85,0xc8b07a,CL().weave,0,.012,0,m2,{lo:.9,hi:1,ns:1});kraboong(m2,-.35,-.15,.02,[[0xf6f3ea],.034,10],61);kraboong(m2,.05,-.2,.02,[[0xc8352a,0xd84a30],.03,10],63);
  kradong(m2,.42,.035,.12,.22);pile(mg,.42,.06,.12,.16,14,[0x8a2a40,0xa8323a],.03,65,{dome:.03});pumpkin(mg,-.4,.25,.02,1);pumpkin(mg,-.15,.3,.02,.8);
  nav.push({box:[mx,mz,.45*SC,.68*SC,0],tag:'mk_mat'});}
 /* รั้วไม้ไผ่หลังแถวตะวันออก (ขอบเขตตลาด) */
 o.fence([[21.2,-3.6],[21.4,.6],[21.1,4.6],[21.3,8.4],[20.4,11.2],[19.7,12.9],[16.4,13.3]]);
 VMK.NAV=nav;VMK.groups=[G,Dg];return {G,D:Dg};};
/* B2 จุดยึดแผงอาชีพ (พิกัดโลก [x,z,ry]) — ทีม B4/B5 วางคนขาย/ลูกค้า/มินิเกมตามนี้ · ry = ทิศที่หัน (atan2(dx,dz) แบบ rotation.y ของตัวละคร) */
{const an=(s,lx,lz,dr)=>{const p=lw(s,lx*SC,lz*SC);return [+p[0].toFixed(3),+p[1].toFixed(3),+(s.ry+(dr||0)).toFixed(4)];},J=SJ[0],C=S.find(q=>q.id=='cloth');
 VMK.JA={cook:{stall:{x:J.x,z:J.z,ry:J.ry,w:W*SC,d:D*SC},vendor:an(J,0,-.36),stand:an(J,0,-.36),counter:an(J,0,.38).slice(0,2).concat([(TY+.03)*SC]),mortar:an(J,0,.38).slice(0,2).concat([(TY+.31)*SC]),
   queue:[0,1,2,3].map(i=>an(J,(i%2?.12:-.12),D/2+.72+i*.74,PI))},
  tailor:{stall:{x:C.x,z:C.z,ry:C.ry,w:W*SC,d:D*SC},npc:an(C,-.15,-.42),stand:an(C,0,D/2+.62,PI),counter:an(C,.36,.38).slice(0,2).concat([(TY+.03)*SC]),sew:an(C,-.5,.36).slice(0,2).concat([(TY+.11)*SC])}};}
/* ---------- พัดสานในมือแม่ค้า (ข้อมือขวา = ตำแหน่ง PropHand · ไม่ bake · วัสดุแบบเดียวกับของ bake = ไม่เพิ่ม shader) ---------- */
VMK.fan=ch=>{const h=ch&&(ch.getObjectByName('WristR')||ch.getObjectByName('PropHand'));if(!h||h.getObjectByName('mk_fan'))return null;K.atlas2();   /* ติดกระดูกข้อมือ (PropHand ถูกคลิปย่อสเกลซ่อนไว้) */
 const b=K.GB2(),cw=K.CELL2.weave,L=lin(0xd8c08a),Lr=lin(0xb04a32),n=12;for(let i=0;i<n;i++){const a0=-.9+1.8*i/n,a1=-.9+1.8*(i+1)/n,p=a=>[Math.sin(a)*.13,.1+Math.cos(a)*.13,0],r=a=>[Math.sin(a)*.145,.1+Math.cos(a)*.145,0];
  b.tri([0,-.02,0],p(a0),p(a1),cw,[.5,0],[0,1],[1,1],[L,L,L]);b.tri(p(a0),r(a0),r(a1),9,[.5,.5],[.5,.5],[.5,.5],[Lr,Lr,Lr]);b.tri(p(a0),r(a1),p(a1),9,[.5,.5],[.5,.5],[.5,.5],[Lr,Lr,Lr]);}
 const Hd=lin(0x8a6a40);[[[-.008,-.12,0],[.008,-.12,0],[.008,.02,0]],[[-.008,-.12,0],[.008,.02,0],[-.008,.02,0]]].forEach(t=>b.tri(t[0],t[1],t[2],9,[.5,.5],[.5,.5],[.5,.5],[Hd,Hd,Hd]));
 const FM=new T.MeshStandardMaterial({vertexColors:true,map:K.atlas2().tex,roughness:.9,metalness:0,side:T.DoubleSide});   /* พารามิเตอร์เดียวกับวัสดุ K.bake = shader เดิม */
 const m=new T.Mesh(b.geo(),FM);m.name='mk_fan';m.castShadow=true;ch.updateMatrixWorld(true);const k=SC/(h.getWorldScale(new T.Vector3()).x||1);m.scale.setScalar(k);   /* เมตรโลก (×SC) → หน่วยกระดูก */
 m.rotation.set(0,R90,0);m.position.set(0,.03*k,0);h.add(m);return m;};
/* ---------- ชีวิตในตลาด: เดินผ่าน = หันมอง + โบกพัด/กวักมือ 1 ครั้ง ---------- */
VMK.life=o=>{const E=Object.keys(VMK.V).map(k=>({k,home:VMK.V[k].ry,gest:k=='mae'?'Wave':'Beckon',arm:true,st:0,t:0,g:0,cd:0})),Lg=[],RR=K.rng(53);   /* cd = คูลดาวน์ทัก 20 วิ (ผู้ตรวจ L1) · RR = สุ่มซ้ำได้ (L2) */
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const Y={log:Lg,E,tick(d){const p=o.who&&o.who();for(const e of E){const a=o.get(e.k);if(!a||!a.userData.act)continue;const bt=o.bt&&o.bt.E[e.k];
   const dx=p?p.position.x-a.position.x:99,dz=p?p.position.z-a.position.z:99,dd=Math.hypot(dx,dz),busy=o.busy&&o.busy();
   if(dd>6.5)e.arm=true;if(e.cd>0)e.cd-=d;
   if(e.st==0&&e.arm&&e.cd<=0&&dd<4.3&&p&&p.visible!==false&&!busy){e.arm=false;e.st=1;e.t=0;e.g=0;e.cd=20;if(bt){bt.st='rest';bt.t=1e9;}K.play(a,'Idle',.25);Lg.push([e.k,'see',+(K.st?K.st.t:0).toFixed(1)]);if(Lg.length>30)Lg.shift();}
   if(e.st==1){e.t+=d;const to=e.home+Math.max(-1.1,Math.min(1.1,wrap(Math.atan2(dx,dz)-e.home)));a.rotation.y+=wrap(to-a.rotation.y)*Math.min(1,d*4);
    if(e.t>.5&&!e.g){e.g=1;if(a.userData.clips.find(c=>c.name==e.gest))K.once(a,e.gest,'Idle');Lg.push([e.k,e.gest]);}
    if(e.t>3.6){e.st=2;}}
   else if(e.st==2){const r=wrap(e.home-a.rotation.y);a.rotation.y+=r*Math.min(1,d*2.5);if(Math.abs(r)<.02){a.rotation.y=e.home;e.st=0;if(bt){bt.st='rest';bt.t=1+RR()*2;}}}}}};
 return Y;};
})();
