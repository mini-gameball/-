/* ชุมทางสี่ภาค — ตัวสร้างโมเดลฮับ (P3 ยกระดับ ธ.ค. 2026) · พฤติกรรมอยู่ใน hub.js (P1)
   ผัง "แผนที่ไทยย่อส่วน": เหนือ = หลังซ้าย · อีสาน = หลังขวา · กลาง = หน้าซ้าย · ใต้ = หน้าขวา · ลานจามจุรีกลาง · รางวน RT
   พิกัดจุดสำคัญ (pol(องศา, รัศมีก่อนคูณ KR)):
     คงเดิม  : สถานี pol(90,11.6) · ช่องตั๋ว pol(112,9.9) · ชานชาลา r 9.2–9.55 (สูง .34) · ลานลูกแก้ว (.3,2.9) · ธงย่าน pol(ZA±8,9.4) · แผงตลาด pol(214,9.5) · จามจุรี (-.6,-1)
     ย้าย (แจ้งใน REPORT_P3): เรือนอีสาน pol(48,11.6)→pol(50,15.4) · เรือนไม้สัก pol(132,11.8)→pol(140,15.2) · เรือนไทย pol(238,10.8)→pol(226,12.7) หันหน้าลงคลอง
       ห้องแถว 3 คูหา → (7.05..7.25, 3.5..8.2) หันหน้า -x · จอหนังตะลุง pol(326,10.4)→(4.4,10.3) · คลอง r 13.4→16.2 · นาขั้นบันได r>18 · นาอีสาน r>17.6 · หาด r>14.8
       ขบวนรถจอดที่ 66/88/110° (เดิม 76/102/130) · พุ่มจามจุรีสูงไม่เกิน 5 ม. · หมุดสถานีสูง 5.2 (อาคารสูงขึ้น)
       รอบ 3: เรือนไทย pol(226,12.7)→pol(243,13.1) (เห็นเต็มในภาพรวม) · ห้องแถวเอียง .14 rad ศูนย์กลาง (7.08,5.63) · ธงย่าน → pol(120|30|223|292, 9.4) (กลาง r 9.2 · ใต้ r 9.0)
       ท่าน้ำ pol(247)→pol(254) · เรือ 243→259 · พุ่มจามจุรีรัศมี 3.5→3.15
       P3b (3 ธ.ค. ค่ำ): โมเดลหลักมาจาก glb (Blender · assets/p3 · K.P3) — เรือน 4 ภาค สถานี รถไฟ ต้นไม้ หิน แผง ของประกอบ · พิกัดเรือน/สถานี/ราง/ชานชาลา/ลานลูกแก้วคงเดิม
         ย้าย: โรงหนังตะลุง (4.4,10.3)→(6.35,10.05) หันจอเข้ากล้องเครนใต้ (ry -2.42) และพ้นแนวกล้องลานลูกแก้ว · รถเข็นไอติม pol(285,9.7)→pol(273,9.9) · ธงย่านใต้ 292°→318° (ไม่บังกล้องลานลูกแก้ว)
         แสง/หมอก/ฟ้า = LIGHT ใน hub.js (P1) · น้ำ = K.sea2 (คลื่น+สีไล่) · หญ้าระดับสูง 3 เท่า → ~2.2 เท่า
     เหตุผล: กล้องเครน (hub.js craneTo) ลงที่ pol(ZA±8,8.95) มองออกนอก — เรือนต้องถอยให้เห็นลานหน้าเรือน ไม่จมใต้ถุน และตู้รถที่จอดไม่บังย่านเหนือ
       P3c (3 ธ.ค. ดึก): ของที่เคยสร้างด้วยโค้ด → glb ชุด prop2 (ช่องตั๋ว ชานชาลา เสาไฟ ม้านั่ง เสาธง ราวผ้า ลอมฟาง รั้ว กล้วย พุ่มดอก แคร่ สุ่ม เสาสัญญาณ) + สัตว์มีกระดูกชุด anim (ควาย ไก่ เดิน/กินหญ้าเอง)
         + ฉากไกลชุด far (เกาะ ดงไม้ หมู่เรือน เรือ) — ทั้งหมดสตรีมหลังเล่นได้ (K.P3.later) · ของโค้ดเดิมอยู่ในกลุ่ม p3old เป็นตัวแทนเฟรมแรก แล้วถูกทิ้งเมื่อชุดใหม่มา · พิกัดทุกจุดคงเดิม
         ผืนดินไกล = K.farGround2 (วงแหวน + ลายแปลงนา H.farTex) · เนินชายฝั่ง r>21 (นอกเขตเดิน) · ทะเล K.sea3 (ฟองตามแนวฝั่ง/เกาะ) · ม่านหมอกขอบฟ้า K.hazeRing2
   งบ: ทุกย่าน K.bake → ~1 draw ต่อวัสดุ · หญ้า = InstancedMesh 1 draw (4 ระดับ) · กลุ่ม detail ซ่อนเมื่อระดับต่ำ */
(function(){
const T=THREE,H={};window.HUB=H;
const RT=7.6;
const ZA={isan:45,north:135,central:225,south:315};
const rad=d=>d*Math.PI/180;
const KR=.86;
const pol=(a,r)=>[r*KR*Math.cos(rad(a)),-r*KR*Math.sin(rad(a))];
const angOf=(x,z)=>(Math.atan2(-z,x)*180/Math.PI+360)%360;
const dA=(a,b)=>Math.abs(((a-b+540)%360)-180);
const face=(x,z)=>Math.atan2(-x,-z);
const tang=(a)=>rad(a);
H.RT=RT;H.ZA=ZA;H.pol=pol;H.face=face;
/* MAP3 (8 ธ.ค. 2026 · engine/map3.js): ระยะจุดต่อจุด ~3 เท่า — แกนกลาง (ลานจามจุรี+รางวน+สถานี/ชานชาลา = โมเดลชิ้นเดียว ยืดไม่ได้) อยู่ที่เดิม · 4 ย่านเลื่อนออกแนวทแยงแกนละ D3 ม.
   ของทุกชิ้นยัง "สร้างด้วยพิกัดผังเดิม" แล้วย้ายครั้งเดียว (บล็อก MAP3 ก่อนหญ้า) ตามกติกา zoneOf: r<8.68 (ในราง) / กรอบสถานี / เสาสัญญาณ = แกนกลาง · นอกนั้น = ย่านตามจตุภาค
   พื้น: H.h/H.c (โลกใหม่) = ของเดิม (hO/cO) ที่จุดย้อนกลับ inv() · ระหว่างย่าน = ทุ่งโล่งรูปกากบาทกว้าง 2*D3 + วงทุ่งรอบแกนกลาง + ถนน/ทางลูกรัง H.PATHS3
   H.zp(ย่าน,[x,z]) / H.mv(x,z) = ผังเดิม → โลกใหม่ · H.ok(x,z) = เขตเดิน (รัศมีเดิม 18.5 ขยายแกนละ D3) */
const D3=15,RCA=(RT+1.08)*KR,SG={isan:[1,-1],north:[-1,-1],central:[-1,1],south:[1,1]};
const inSt=(x,z)=>Math.abs(x)<3.9&&z<-6.9&&z>-13.7;
const zoneOf=(x,z)=>{const r=Math.hypot(x,z)/KR;if(x>4.9&&z>2.0&&r>6.6)return 'south';if(r<8.68||inSt(x,z))return null;if(r<9.3){const a=angOf(x,z);if(a>50&&a<128)return null;}return x>=0?(z<0?'isan':'south'):(z<0?'north':'central');};
const zd=k=>k?[SG[k][0]*D3,SG[k][1]*D3]:null,MV=(x,z)=>{const d=zd(zoneOf(x,z));return d?[x+d[0],z+d[1]]:[x,z];},ZP=(k,q)=>[q[0]+SG[k][0]*D3,q[1]+SG[k][1]*D3];
const coreAt=(X,Z)=>Math.hypot(X,Z)<RCA||inSt(X,Z);
const inv=(X,Z)=>{const ax=Math.abs(X)-D3,az=Math.abs(Z)-D3;return [ax>0?(X<0?-ax:ax):0,az>0?(Z<0?-az:az):0,Math.min(ax,az)];};
const DEAD3=[[-27.7,-26.1,2.9],[-25.7,-20.1,1.4],[-31.3,-20.9,1.4]];   /* รอบ 3: ซอกหลังเรือนเหนือที่เดินเข้าไม่ถึง (ผู้ตรวจ L1) → ปิดเป็นเดินไม่ได้ */
H.D3=D3;H.zoneOf=zoneOf;H.mv=MV;H.zp=ZP;H.inv=(X,Z)=>coreAt(X,Z)?[X,Z,9]:inv(X,Z);
H.ok=(X,Z)=>{const ax=Math.abs(X),az=Math.abs(Z);if(ax<26&&az<26&&(ax<D3||az<D3))return true;   /* แกนกลาง + ทุ่งกากบาทช่วงใน = ไม่มีน้ำ (ทางลัดให้ K.NAV สร้างตารางเร็ว) */
 if(coreAt(X,Z))return H.h(X,Z)>=-.22;for(const e of DEAD3)if(Math.hypot(X-e[0],Z-e[1])<e[2])return false;const q=inv(X,Z);return Math.hypot(q[0],q[1])<=18.5&&H.h(X,Z)>=-.22;};
const CAN=a=>16.2+Math.sin(rad(a)*3)*.4;
/* ตำแหน่งหลัก */
const PI=pol(50,15.4),PN=pol(140,15.2),PC=pol(243,13.1),PS=[[6.75,3.3],[7.08,5.63],[7.41,7.96]],PSR=.14,PST=[6.35,10.05],PSTR=-2.42,PG=pol(31,15.6);
/* มุมธงย่าน: เยื้องจากจุดลงเครน 11° ไปทางฝั่งกล้อง (เสาธงไม่ยืนกลางจอบังตัวละคร) */
const FA={north:120,isan:30,central:223,south:318},FR={north:9.4,isan:9.4,central:9.2,south:9.0};
/* ทางเท้าหน้าห้องแถว (แนวเอียง PSR): คืน [ตามแนว, ระยะหน้าตึก] หรือ null */
const pave=(x,z)=>{const dx=x-PS[1][0],dz=z-PS[1][1],sn=Math.sin(PSR),cs=Math.cos(PSR),u=dx*sn+dz*cs,t=-dx*cs+dz*sn;return t>1.05&&t<2.3&&Math.abs(u)<3.95?[u,t]:null;};
const YARDS=[[PI[0]-1.2,PI[1]+1.4,4.6],[PN[0]+1.3,PN[1]+1.3,4.6],[PC[0]*.74,PC[1]*.74,3.0],[-6.8,4.6,2.2],[4.2,8.9,2.6],[PG[0],PG[1],1.9]];
const LD={isan:pol(45,8.95),north:pol(135,8.95),central:pol(233,8.95),south:pol(307,8.95)};
/* MAP3 ถนน/ทาง (โลกใหม่): ถนนสี่ทิศกลางทุ่งกากบาท · ทางรอบแกนกลาง (เว้นหลังสถานี) · ทางทแยงเข้าย่าน · ทางวงนอกผ่านปากทางทุกย่าน (วิ่งรอบได้ ไม่มีทางตัน) */
{const LN={};Object.keys(LD).forEach(k=>LN[k]=ZP(k,LD[k]));const arc=[];for(let a=128;a<=412;a+=12)arc.push(pol(a,10.9));
 H.LD3=LN;H.PATHS3=[[arc,1.2],[[[9.4,0],[33.5,0]],2.0],[[[0,9.4],[0,32]],2.0],[[[-9.4,0],[-33.5,0]],2.0],[[[0,-15],[0,-33.5]],2.0],[[pol(128,10.9),[-5.4,-12.6],[0,-15],[5.4,-12.6],pol(52,10.9)],1.2],
  [[pol(45,10.9),LN.isan],1.3],[[pol(135,10.9),LN.north],1.3],[[pol(233,10.9),LN.central],1.3],[[pol(307,10.9),LN.south],1.3],
  [[LN.isan,[27,0],LN.south,[0,27],LN.central,[-27,0],LN.north,[0,-27],LN.isan],1.2]];
 /* รอบ 2: ทางรอง (ทางเท้าแคบ) จากทางรอบแกนกลางไปแปลงนา/แปลงผักเล็กกลางทุ่ง 8 แปลง (H.PLOT3: [x,z,ครึ่งกว้าง,ครึ่งลึก,ชนิด 0 นา 1 ผัก]) — วาดด้วยสีพื้น ไม่เพิ่มสามเหลี่ยม */
 H.PLOT3=[];for(let i=0;i<8;i++){const a=(22.5+i*45)*Math.PI/180,b=a+.27;H.PLOT3.push([Math.cos(a)*21.6,-Math.sin(a)*21.6,2.6,2.0,i%2]);if(i!=1&&i!=2)H.PATHS3.push([[[Math.cos(b)*9.4,-Math.sin(b)*9.4],[Math.cos(b)*14,-Math.sin(b)*14],[Math.cos(a+.17)*19.4,-Math.sin(a+.17)*19.4]],.7]);}}
let PTH3=null;const pth3=()=>PTH3||(PTH3=K.MAP3.paths(H.PATHS3));H.paths3=pth3;
const PATHS=[[LD.isan,[PI[0]-1.6,PI[1]+1.9]],[LD.north,[PN[0]+1.7,PN[1]+1.6]],[LD.central,[PC[0]*.8,PC[1]*.8]],[LD.south,[5.4,5.9]],[[4.85,2.0],[5.94,9.73]],[[5.7,8.7],[4.6,9.2]]];
const segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);};
const yardK=(x,z)=>{let k=0;for(const y of YARDS)k=Math.max(k,K.ss(y[2],y[2]*.5,Math.hypot(x-y[0],z-y[1])));return k;};
const pathK=(x,z)=>{let k=0;for(let i=0;i<PATHS.length;i++)k=Math.max(k,K.ss(i==4?.95:.6,.25,segD(x,z,PATHS[i][0],PATHS[i][1])));return k;};
/* ---------- ความสูงพื้น ---------- */
const hO=(x,z)=>{const r=Math.hypot(x,z)/KR,a=angOf(x,z);let h=(K.noise(x*.3,z*.3)-.5)*.1;
 if(r<6.4)h*=.3;
 h+=K.ss(RT+1.3,RT+.9,r)*K.ss(RT-1.3,RT-.9,r)*.08;
 if(dA(a,ZA.north)<52&&r>18){const t=Math.min(r-18,9.5);h+=(Math.floor(t/1.9)*.55+K.ss(0,.45,t%1.9)*.55)*K.ss(52,40,dA(a,ZA.north));}
 if(dA(a,ZA.south)<50&&r>14.8){h-=Math.min(1.6,(r-14.8)*.32)*K.ss(50,38,dA(a,ZA.south));}
 if(dA(a,ZA.central)<34&&r>12)h-=K.ss(1.25,.55,Math.abs(r-CAN(a)))*.8*K.ss(34,26,dA(a,ZA.central));
 if(r>19)h+=(K.fbm(x*.04,z*.04)-.45)*1.4*K.ss(19,40,r);
 /* P3c: แนวเนินชายฝั่งสองข้างอ่าวใต้ (ฝั่งอีสานสูงกว่า) + ทุ่งไกลเป็นลูกคลื่น — เฉพาะ r>21 (เขตเดินสุดที่ 18.5) */
 if(r>21){const dS=dA(a,ZA.south);if(dS>44){const cb=K.ss(45,53,dS)*K.ss(82,60,dS);
   if(cb>0)h+=cb*K.ss(22,42,r)*(a>180?2.4:4.2)*(.3+K.fbm(x*.06+7,z*.06+3)*1.4)*(1-.45*K.ss(90,170,r));
   if(r>42)h+=(K.fbm(x*.017+11,z*.017+5)-.42)*5.5*K.ss(42,110,r)*K.ss(46,58,dS);}}
 return h;};
H.hO=hO;
H.h=(X,Z)=>{if(coreAt(X,Z))return hO(X,Z);const q=inv(X,Z),rq=Math.hypot(q[0],q[1]),b=(K.noise(X*.3,Z*.3)-.5)*.06;
 if(rq<RCA){const t=K.ss(RCA,RCA+1.5,Math.hypot(X,Z));return t>=1?b:hO(X,Z)*(1-t)+b*t;}
 const w=K.ss(RCA,RCA+2,rq);let h=w>=1?hO(q[0],q[1]):b+(hO(q[0],q[1])-b)*w;
 /* ทุ่งกากบาทฝั่งทะเล (ใต้/ตะวันออก): กลางทุ่งถมเป็นสันทรายให้ถนนไปถึงหาด (ขอบสองข้างคงระดับเดิมต่อกับย่าน) → ชายฝั่งโค้ง ไม่เป็นเส้นตรงตัดทุ่ง */
 if(q[2]<0&&h<.02){const ax=Math.abs(X)-D3,u=(ax<0?X:Z)/D3,al=ax<0?Math.abs(Z)-D3:ax,f=1-u*u;h+=(.02-h)*f*f*K.ss(21,15,al);}return h;};
const paddy=(x,z)=>((x*.7+z*.3)%3+3)%3<.13||((z*.7-x*.3)%2.6+2.6)%2.6<.13;
let ROAD3=false;
const cO=(x,z,h)=>{const r=Math.hypot(x,z)/KR,a=angOf(x,z),n=K.fbm(x*.35,z*.35),n2=K.noise(x*1.7,z*1.7),n3=K.fbm(x*.6+4,z*.6+9),wet=K.wet?.78:1;let c;
 const road=ROAD3&&(Math.abs(x)<1.05||Math.abs(z)<1.05)&&r>RT+1&&r<17;   /* MAP3: ถนนสี่ทิศเดิมย้ายไปกลางทุ่งกากบาท (H.PATHS3) · MAP3b: สีชุดผังชิด (ROAD3) ยังมีถนนเดิม */
 if(r<6.3){c=K.mix(0x99592f,0x76462a,n*1.2-.2);c=K.mix(c,0xb8845a,K.ss(.5,.72,n3)*.4);if(Math.hypot(x-.3,z-2.9)<1.7)c=K.mix(c,0xba8656,.5);const tr=Math.hypot(x+.6,z+1);if(tr<2.4)c=K.mix(c,0x5e3a24,K.ss(2.4,.7,tr)*.5);if(r>5.6)c=K.mix(c,0x7f8a40,K.ss(5.6,6.3,r)*K.ss(.4,.6,n3)*.7);}
 else if(Math.abs(r-RT)<1.05){c=K.mix(0x6a6058,0x8a7e70,n2);if(Math.abs(Math.abs(r-RT)-.56)<.14)c=K.mix(c,0x5c4638,.6);}
 else if(road){c=K.mix(0xb48e5e,0x9a7448,n2*.8);const o=Math.min(Math.abs(x),Math.abs(z));if(Math.abs(o-.5)<.13)c=K.mix(c,0x7a583a,.45);}
 else if(dA(a,ZA.isan)<45){c=K.mix(0xa2553a,0x8c4a2e,n);c=K.mix(c,0x9c9a4c,K.ss(.52,.7,n3)*.45);
  if(r>17.6){c=paddy(x,z)?0x7a6238:K.mix(0xcdb052,0xa8963e,n2);if(!paddy(x,z)&&K.h2(Math.floor((x*.7+z*.3)/3),Math.floor((z*.7-x*.3)/2.6))>.62)c=K.mix(0x8fa848,0x7a9a3e,n2);}else if(r>16)c=K.mix(c,0x8a9a4a,K.ss(16,17.6,r)*.6);
  const gd=Math.hypot(x-PG[0],z-PG[1]);if(gd<1.7)c=K.mix(c,((x*1.2+z*2.6)%1+1)%1<.5?0x5a3a26:0x6f4a30,K.ss(1.7,1.2,gd));}
 else if(dA(a,ZA.north)<45){c=K.mix(0x5f7e3e,0x4f6e36,n);c=K.mix(c,0x7a8a44,K.ss(.5,.7,n3)*.4);
  if(r>18){const t=(r-18)%1.9,ix=Math.floor((r-18)/1.9);c=r>27.5?K.mix(0x4f6c36,0x5f7c3e,n2):t<.3?0x5a4a30:ix%3==1?K.mix(0xb0aa50,0x9a9a44,n2):ix%3==2?K.mix(0x7f9c8c,0x6f8c7a,n2):K.mix(0x74a04a,0x88a64e,n2);}}
 else if(dA(a,ZA.central)<45){c=K.mix(0x6f8c3e,0x5d7c36,n);c=K.mix(c,0x8a9446,K.ss(.5,.7,n3)*.4);const cr=Math.abs(r-CAN(a));if(cr<1.7&&dA(a,ZA.central)<34)c=K.mix(0x7a6040,0x5a4630,1-cr/1.7);else if(r>18.2)c=paddy(x,z)?0x5f5a30:(K.h2(Math.floor((x*.7+z*.3)/3),Math.floor((z*.7-x*.3)/2.6))>.5?K.mix(0x7fa646,0x6f9840,n2):K.mix(0x93aa48,0x86a040,n2));}
 else{c=K.mix(0xc4ae84,0xb09a70,n);if(r<11)c=K.mix(c,0x9a7a52,K.ss(11,8.5,r)*.6);if(r>14.4)c=K.mix(0xe2d2a8,0xd2c092,n2);if(h<-.2)c=K.mix(c,0x9c8a68,.6);
  const pv=pave(x,z);if(pv)c=K.mix(((pv[0]*1.6)%1+1)%1<.07||((pv[1]*1.6)%1+1)%1<.07?0x8a7e6e:0xb4a892,0xa49884,n2);}
 if(!road&&r>6.4&&Math.abs(r-RT)>1.05){const yk=yardK(x,z),pk=pathK(x,z),south=dA(a,ZA.south)<45,isan=dA(a,ZA.isan)<45;
  if(yk>0)c=K.mix(c,K.mix(isan?0xae6a44:south?0xbfa67c:0xa98058,isan?0x94583a:0x8f6a46,n2),yk*.85);if(pk>0&&!pave(x,z))c=K.mix(c,isan?0xb87850:0xb69264,pk*.8);}
 if(r>17.5){const f=K.ss(17.5,30,r),za=dA(a,ZA.isan)<45?0:dA(a,ZA.north)<45?1:dA(a,ZA.central)<45?2:3;c=K.mix(c,K.mix(0x5f8238,0x8a963e,K.fbm(x*.08,z*.08)),f*(za<2?.55:1));
  /* ทุ่งไกล: ผืนนา/ไร่/ป่าเป็นแปลงสลับสี (ไม่เป็นแถบสีเรียบ) */
  if(r>23&&za<3){const u=x*.82+z*.57,v=z*.82-x*.57,W=za==1?15:11,D=za==1?10:7.5,hh=K.h2(Math.floor(u/W)*1.3+7.1,Math.floor(v/D)*2.1+3.3),
    pal=[[0xc8b45a,0xa9a64c,0xb07848,0x8aa246,0xd2bf6a],[0x4f7a3a,0x5f8a40,0x6f9a48,0x47703a,0x7a9a4c],[0x7fa646,0x93b04e,0x86a898,0x6f9840,0xa6b455]][za];
   c=K.mix(c,K.mix(pal[Math.floor(hh*5)%5],0x6a8a48,n*.35),K.ss(23,29,r)*.8);}}
 if(h<-.3&&!(dA(a,ZA.south)<50))c=K.mix(c,0x4a3a2c,.6);
 /* P3c: ชายฝั่งไกล = หาดทรายริมน้ำ · เนินชายฝั่ง = ป่าเขียวเข้มไล่ตามความสูง */
 if(r>20){const dS=dA(a,ZA.south);if(dS>36&&dS<70){const sk=K.ss(.7,-.1,h)*K.ss(70,56,dS)*K.ss(20,23,r);if(sk>0)c=K.mix(c,K.mix(0xe6d6a6,0xd6c292,n2),sk);}
  if(h>.9&&dS>44)c=K.mix(c,K.mix(0x4c8a3c,0x3a7034,n),K.ss(.9,2.8,h)*.8);}
 const C=new T.Color(c);C.multiplyScalar((.93+K.noise(x*4.3,z*4.3)*.14)*wet);return C.getHex();};
/* MAP3: สีพื้นโลกใหม่ — แกนกลาง = เดิม · ย่าน = เดิมที่จุดย้อนกลับ · ทุ่งระหว่างย่าน = หญ้าโทนของย่านข้างเคียง (อีสานแห้งแดง เหนือเขียวเข้ม กลางเขียวสด ใต้ทราย) + ถนน/ทางลูกรัง */
const i3=(X,Z)=>K.h2(Math.floor(X/2.6),Math.floor(Z/2))>.45;
const MPAL={isan:{a:0x8f9a48,b:0xa29a4c,dry:0xb89a52,soil:0xa2553a},north:{a:0x5f7e3e,b:0x6f8c44,dry:0x86964a,soil:0x6a5a3c},central:{a:0x6f8c3e,b:0x82983f,dry:0x9aa048,soil:0x8a6a44},south:{a:0x9aa056,b:0xb0a868,dry:0xc8b884,soil:0xc4ae84}};
H.c=(X,Z,h)=>{if(coreAt(X,Z))return cO(X,Z,h);const q=inv(X,Z),rq=Math.hypot(q[0],q[1]),w=K.ss(0,4.6,q[2]+(K.fbm(X*.21+3,Z*.21+5)-.5)*5)*K.ss(RCA,RCA+2,rq),k=X>=0?(Z<0?'isan':'south'):(Z<0?'north':'central'),R=Math.hypot(X,Z);
 let c=K.MAP3.meadow(X,Z,MPAL[k]);if(R>30)c=K.mix(c,K.mix(0x5f8238,0x8a963e,K.fbm(X*.08,Z*.08)),K.ss(30,46,R)*.7);if(h<-.04)c=K.mix(c,k=='south'||X>0&&Z>-D3?0xe2d2a8:0x6a5a44,K.ss(-.04,-.2,h));
 const sh=(.93+K.noise(X*4.3,Z*4.3)*.14)*(K.wet?.78:1);c=new T.Color(c).multiplyScalar(sh).getHex();
 if(w>0){const co=cO(q[0],q[1],hO(q[0],q[1]));c=w>=1?co:K.mix(c,co,w);}
 if(R<27&&R>17&&h>-.02&&w<=0)for(const P of H.PLOT3){const dx=Math.abs(X-P[0]),dz=Math.abs(Z-P[1]);if(dx<P[2]+.5&&dz<P[3]+.5){const n2=K.noise(X*1.7,Z*1.7),ed=Math.max(dx-P[2],dz-P[3]);
   c=ed>-.45?K.mix(0x7a6238,0x6a7a3a,n2*.6):P[4]?(((Z-P[1]+9)%1.1)<.55?K.mix(0x5a3c26,0x4c3220,n2):K.mix(0x6aa044,0x5c9440,n2)):K.mix(i3(X,Z)?0xcdb052:0x93a84a,0xa8963e,n2*.6);c=new T.Color(c).multiplyScalar(sh).getHex();break;}}
 if(R<36&&h>-.12){const pk=pth3().k(X,Z);if(pk>0)c=K.mix(c,new T.Color(K.MAP3.gravel(X,Z,{a:0xb48e5e,b:0x9a7448})).multiplyScalar(sh).getHex(),pk*.85);}return c;};
/* ---------- ส่วนประกอบเฉพาะฮับ ---------- */
const kite=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);const s=new T.Shape();s.moveTo(0,.7);s.lineTo(.5,0);s.lineTo(0,-.9);s.lineTo(-.5,0);s.closePath();
 const k=K.m(new T.ShapeGeometry(s),K.M(0xb8605a,.8,{side:T.DoubleSide}),0,0,0,g);k.rotation.x=-.4;k.castShadow=false;k.userData.wind=4;
 const k2=K.m(new T.ShapeGeometry(s),K.M(0xe0c070,.8,{side:T.DoubleSide}),0,0,.01,g);k2.scale.set(.5,.5,1);k2.rotation.x=-.4;k2.castShadow=false;k2.userData.wind=4;
 for(let i=0;i<5;i++){const b=K.box(.18,.05,.02,K.M([0xe0c070,0xb8605a][i%2],.8),Math.sin(i*.9)*.15,-1-i*.3,0,g);b.castShadow=false;b.userData.wind=2;b.userData.windW=.6;}return g;};
const chicken=(p,x,z,ry,hen)=>K.chicken2(p,x,z,ry,hen),stall=(p,x,z,ry,awn)=>K.stall2(p,x,z,ry,awn);
/* รถเข็นไอติมของลุง (ไม่มีตรา/ตัวอักษร) */
const cart=(p,x,z,ry)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;p.add(g);K.b2(1.1,.6,.7,0xf0e6d2,K.CELL2.car,0,.72,0,g);K.b2(1.12,.12,.72,0xb8443c,null,0,.72,0,g,{ns:1});K.b2(1.16,.05,.76,0x8a8478,null,0,1.04,0,g);
 for(const s of[-1,1]){const w=K.c2(.3,.3,.06,0x3a3430,null,.1,.3,s*.4,g,12);w.rotation.x=Math.PI/2;const hb=K.c2(.08,.08,.08,0xc9a24a,null,.1,.3,s*.42,g,6);hb.rotation.x=Math.PI/2;}
 K.b2(.5,.04,.04,0x5a4030,null,-.75,.95,.3,g);K.b2(.5,.04,.04,0x5a4030,null,-.75,.95,-.3,g);K.b2(.04,.04,.64,0x5a4030,null,-1,.95,0,g);K.c2(.04,.04,.4,0x5a4030,null,-.4,.2,0,g,5);
 K.umbrella2(g,.2,1.0,0,0xd8c088,.06,0).scale.setScalar(1.25);K.c2(.05,.09,.1,0xc9a24a,null,-.45,1.16,.25,g,7);return g;};
const karst=(p,a,r,rd,h,seed)=>{const q=pol(a,r),geo=new T.CylinderGeometry(rd*.5,rd,h,11,6),P=geo.attributes.position;for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i),n=1+(K.noise(X*1.3+seed,Y*.9+Z*1.3)-.5)*.7;P.setXYZ(i,X*n,Y,Z*n);}
 geo.computeVertexNormals();K.vgrad2(K.setCell2(geo,K.CELL2.stone),.7,1.05);K.m(geo,K.A2(0x9a968c),q[0],h/2-.6,q[1],p).castShadow=false;
 for(let i=0;i<4;i++){const b=K.blob2(rd*(.5+i*.06),[0x4a7a3a,0x568a40,0x3f6c34][i%3],seed+i,{sy:.55,wind:0,ws:9,hs:6});b.position.set(q[0]+Math.cos(i*1.6)*rd*.3,h-.6+(i%2)*.25,q[1]+Math.sin(i*1.6)*rd*.3);b.castShadow=false;p.add(b);}};
/* ธงย่าน: เสาไม้ + ผืนผ้าลายประจำภาค — 4 ผืนใช้ texture แผ่นเดียว (atlas) */
H.flagAtlas=async()=>{const c=document.createElement('canvas');c.width=512;c.height=160;const g=c.getContext('2d');const keys=['north','isan','central','south'];
 for(let i=0;i<4;i++){const im=await FAB.toImg(FAB.REGION[keys[i]].make());if(im){const pt=g.createPattern(im,'repeat');g.save();g.translate(i*128,0);g.fillStyle=pt;g.scale(1.3,1.3);g.fillRect(0,0,100,130);g.restore();}
  g.fillStyle='rgba(30,16,8,.18)';g.fillRect(i*128,0,128,160);g.fillStyle='#c9a24a';g.fillRect(i*128,0,128,8);g.fillStyle='#3a2414';g.fillRect(i*128,8,128,2);
  for(let k=0;k<10;k++){g.fillStyle=k%2?'#e8cf8a':'#8a3c35';g.fillRect(i*128+k*13,146,7,14);}}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshStandardMaterial({map:t,roughness:.95,side:T.DoubleSide,emissive:K.lin(0x221a12),emissiveIntensity:.4});};
H.flag=(p,x,z,idx,mat,ry,old)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry||0;p.add(g);let og=g;if(old){og=new T.Group();og.position.set(x,0,z);og.rotation.y=ry||0;old.add(og);}K.c2(.07,.09,4.6,0x6a4a30,K.CELL2.bark,0,2.3,0,og,6);K.sph(.16,K.M(0xc9a24a,.3,{metalness:.6}),0,4.68,0,og,10,8);
 const geo=new T.PlaneGeometry(1.25,1.9,5,8);geo.translate(.66,-.95,0);const U=geo.attributes.uv;for(let i=0;i<U.count;i++)U.setX(i,(idx+U.getX(i))/4);
 const m=new T.Mesh(geo,mat);m.position.set(.05,4.45,0);m.castShadow=true;m.userData.wind=2;m.userData.windW=1.2;g.add(m);
 K.b2(1.4,.07,.07,0x6a4a30,null,.7,4.47,0,og);return g;};
/* P3c ลายผืนดินไกล (คูณกับสีต่อจุดของ H.c): คันนา แถวปลูก ดงไม้มีเงา หลังคาเรือน สระ ลำน้ำ เส้นชั้นนาขั้นบันได — วาดลง canvas ครั้งเดียว (ไม่มีไฟล์โหลด)
   แปลงใช้กรอบเดียวกับ H.c (u=x*.82+z*.57, v=z*.82-x*.57) → สีแปลงกับคันนาตรงกัน */
H.farTex=N=>{const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),S=356,k=N/S,r=K.rng(2025),mul=(a,b,cc)=>'rgb('+Math.round(Math.min(1,a)*255)+','+Math.round(Math.min(1,b)*255)+','+Math.round(Math.min(1,cc)*255)+')';
 g.fillStyle=mul(.8,.76,.66);g.fillRect(0,0,N,N);g.save();g.translate(N/2,N/2);g.scale(k,k);g.transform(.82,.57,-.57,.82,0,0);
 const cells=(W,D,north)=>{for(let iu=Math.floor(-190/W);iu<190/W;iu++)for(let iv=Math.floor(-190/D);iv<190/D;iv++){const u=(iu+.5)*W,v=(iv+.5)*D,x=u*.82-v*.57,z=u*.57+v*.82,rr=Math.hypot(x,z)/KR,a=angOf(x,z);
    if(rr<20||rr>205||dA(a,ZA.south)<47||(dA(a,ZA.north)<45)!=north)continue;const sh=.8+r()*.2,w=r();
    g.fillStyle=mul(sh*(1+(w-.5)*.1),sh,sh*(1-(w-.5)*.16));g.fillRect(iu*W+.28,iv*D+.28,W-.56,D-.56);
    if(r()<.5){g.strokeStyle='rgba(40,50,20,.13)';g.lineWidth=.3;g.beginPath();const al=r()<.5;for(let t=1.1;t<(al?D:W)-.5;t+=1.15){if(al){g.moveTo(iu*W+.5,iv*D+t);g.lineTo(iu*W+W-.5,iv*D+t);}else{g.moveTo(iu*W+t,iv*D+.5);g.lineTo(iu*W+t,iv*D+D-.5);}}g.stroke();}
    if(r()<.07){g.fillStyle=mul(.5,.74,.9);g.beginPath();g.ellipse(u,v,W*.28,D*.26,r()*3,0,6.3);g.fill();g.strokeStyle='rgba(255,255,240,.5)';g.lineWidth=.35;g.stroke();}
    const nt=r()<.55?1+Math.floor(r()*3):0;for(let t=0;t<nt;t++){const tx=iu*W+(r()<.5?0:W)+(r()-.5)*2,ty=iv*D+r()*D,tr=1.1+r()*1.3;
     g.fillStyle='rgba(20,30,40,.22)';g.beginPath();g.ellipse(tx+tr*.55,ty+tr*.45,tr,tr*.8,0,0,6.3);g.fill();g.fillStyle=mul(.4,.58,.34);g.beginPath();g.arc(tx,ty,tr,0,6.3);g.fill();g.fillStyle=mul(.62,.8,.46);g.beginPath();g.arc(tx-tr*.28,ty-tr*.28,tr*.55,0,6.3);g.fill();}
    if(r()<.04){for(let t=0;t<3;t++){const hx=u+(r()-.5)*W*.6,hy=v+(r()-.5)*D*.6;g.fillStyle='rgba(20,30,40,.25)';g.fillRect(hx+.5,hy+.5,2.3,1.8);g.fillStyle=[mul(1,.56,.44),mul(.9,.9,.88),mul(.95,.82,.5)][t%3];g.fillRect(hx,hy,2.3,1.8);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(hx,hy+.9,2.3,.9);}}}};
 cells(11,7.5,false);cells(15,10,true);g.restore();
 const X=x=>(x/S+.5)*N,ln=(pts,w,col)=>{g.beginPath();pts.forEach((q,i)=>i?g.lineTo(X(q[0]),X(q[1])):g.moveTo(X(q[0]),X(q[1])));g.lineWidth=w*k;g.lineJoin=g.lineCap='round';g.strokeStyle=col;g.stroke();};
 /* ลำน้ำ: คลองภาคกลางไหลออกทุ่ง · ลำห้วยอีสาน (ริมฝั่งเขียวเข้ม) */
 [[212,[17,26,38,52,70,92,120,160],[0,5,-3,6,-2,7,2,5]],[58,[24,34,46,60,78,100,130,168],[0,-6,3,-7,2,-5,4,-2]]].forEach(R=>{const pts=R[1].map((rr,i)=>pol(R[0]+R[2][i],rr));ln(pts,5.5,mul(.5,.68,.42));ln(pts,2.6,mul(.5,.76,.92));ln(pts,.5,'rgba(255,255,255,.35)');});
 /* ทางเกวียนต่อจากถนนสี่ทิศ */
 [[2,[18,40,70,110,170]],[92,[18,30]],[182,[18,40,72,115,170]]].forEach(R=>{const pts=R[1].map((rr,i)=>pol(R[0]+Math.sin(i*2.3)*4,rr));ln(pts,1.6,mul(1,.9,.72));ln(pts,.3,'rgba(90,60,30,.35)');});
 /* เส้นชั้นนาขั้นบันได/ไหล่เขาเหนือ */
 g.strokeStyle='rgba(30,50,30,.2)';g.lineWidth=.4*k;for(let rr=29;rr<74;rr+=3.1){g.beginPath();for(let a=94;a<=176;a+=2){const q=pol(a,rr+Math.sin(a*.21+rr)*1.2);a==94?g.moveTo(X(q[0]),X(q[1])):g.lineTo(X(q[0]),X(q[1]));}g.stroke();}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.flipY=false;return t;};
/* ---------- สร้างฮับ ---------- */
H.build=async(o)=>{o=o||{};const s=K.scene,R={},CL=K.CELL2;['base','center','isan','north','central','south','far','track','detail','m3'].forEach(k=>{R[k]=new T.Group();R[k].name=k;s.add(R[k]);});
 R.detail.userData.lodHide=2;const EX=[],ems=[],lt=K.night?1.7:1.1;let p;
 /* ----- P3b: โมเดล glb (Blender) — เก็บตำแหน่งไว้ก่อน แล้ววางจริงใน apply() (สลับ LOD ได้ทีหลัง) ----- */
 const st=K.st,ST=[],TRN=[],IN={},IND={};H.p3Mode=null;H.p3cMode=null;
 const put=(set,name,x,y,z,ry,sc)=>ST.push([set,name,x,y,z,ry||0,sc||1]);
 const ins=(name,x,y,z,ry,sc,det)=>{const L=det?IND:IN;(L[name]=L[name]||[]).push([x,y,z,ry||0,sc||1]);};
 const smk=K.P3.smoke;
 /* P3c: ของโค้ดเดิม (ตัวแทนเฟรมแรก) → OLD/OLDD · ของใหม่จาก glb: N2S (รวม mesh) N2I/N2D (instanced · D = ซ่อนที่ระดับต่ำ) ANI (สัตว์) FARI (ฉากไกล) */
 const OLD=new T.Group(),OLDD=new T.Group();OLD.name='p3old';OLDD.name='p3oldd';OLDD.userData.lodHide=2;s.add(OLD);s.add(OLDD);
 const N2S=[],N2I={},N2D={},ANI=[],FARI={},ISL=[],GLW=[],low=K.P3.lv()>=2;
 const put2=(name,x,y,z,ry,sc)=>N2S.push([name,x,y,z,ry||0,sc||1]),ins2=(name,x,y,z,ry,sc,det)=>{const L=det?N2D:N2I;(L[name]=L[name]||[]).push([x,y,z,ry||0,sc||1]);},
  farI=(name,a,r,sc,ry,y)=>{const q=pol(a,r+18);(FARI[name]=FARI[name]||[]).push([q[0],y==null?H.h(q[0],q[1])-.1-(/^far_(grove|hamlet)$/.test(name)?.9*(sc||1):0):y,q[1],ry==null?face(q[0],q[1]):ry,sc||1]);return q;};
 const fence=(pts,hex)=>{K.fence2(OLDD,pts,hO,hex?{hex}:undefined);for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/1.1)),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
   for(let k=0;k<n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;ins2('fence_bamboo',x,Math.max(0,hO(x,z)),z,ry,L/n/1.1,1);}if(i==pts.length-2)ins2('fence_post',b[0],Math.max(0,hO(b[0],b[1])),b[1],0,1,1);}};
 const rack=(g,name,a,r,len,kinds)=>{const q=pol(a,r);K.clothline(OLD,q[0],q[1],tang(a)+Math.PI/2,len,kinds);put2(name,q[0],0,q[1],tang(a)+Math.PI/2,len/3);EX.push([q[0],q[1],1.3]);};
 const bush=(name,x,z,sc,det)=>ins2(name,x,Math.max(0,hO(x,z))-.02,z,x*7+z*3,sc,det);
 const oldLamp=(x,z,h)=>{const g=new T.Group();g.position.set(x,0,z);OLD.add(g);const wm=K.M(0x4a3526,.9);K.cyl(.06,.08,h,wm,0,h/2,0,g,6);K.box(.7,.06,.06,wm,.3,h-.1,0,g);K.cyl(.13,.1,.26,K.M(0xffe2a8,.5,{emissive:0xffb050,emissiveIntensity:2.2}),.6,h-.32,0,g,8);K.m(new T.ConeGeometry(.26,.14,8),K.M(0x6b6258,.6),.6,h-.14,0,g);};
 let pc=0;const PR={crate2:(g,x,z,sc,ry,y)=>ins((pc++)%3==1?'crate_fruit':'crate',x,y||0,z,ry,(sc||1)*1.2,1),sack2:(g,x,z,sc,ry,y)=>ins('sack',x,y||0,z,ry,(sc||1)*1.25,1),kratip2:(g,x,z,sc,y)=>ins('kratip',x,y||0,z,x*3,(sc||1)*1.25,1),
  basket2:(g,x,z,sc,y)=>ins((pc++)%2?'basket_fruit':'basket',x,y||0,z,z*2,(sc||1)*1.25,1),bucket2:(g,x,z,sc,y)=>ins('bucket',x,y||0,z,x,(sc||1)*1.25,1),bike2:(g,x,z,ry,y)=>ins('bicycle',x,y||0,z,ry,1.3,1),
  jar:(g,x,z,sc)=>ins('jar',x,0,z,x,(sc||1)*1.35,0),rock2:(g,x,z,sc,seed,y)=>ins(seed%3==0?'rock_c':'rock_a',x,(y||0)-.02,z,seed*1.7,seed%3==0?sc/.75:sc/.5,0)};
 K.root=R.base;{const gs=K.P3.lv()?124:144;K.ground(72,72,gs,gs,H.h,H.c,.92,0,0);}   /* MAP3: โลกเดิน ±33.5 */
 K.farGround2({r0:35.2,r1:178,na:low?112:168,nr:low?30:42,hf:(x,z)=>H.h(x,z)-(Math.abs(x)<38&&Math.abs(z)<38?.3:0),cf:(x,z,h)=>H.c(x,z,h+(Math.abs(x)<38&&Math.abs(z)<38?.3:0)),map:H.farTex(low?512:1024),fogK:3});
 /* เกาะ/เรือกลางทะเลใต้ 3 ระยะ (ใกล้ 40–60 · กลาง 60–85 · ไกล 90+ ต่อด้วยเงาเกาะ range2) — ตำแหน่งเก็บไว้ก่อน โมเดลสตรีมทีหลัง · ISL = รอยเกาะในแผนที่ความลึก (ฟองคลื่นรอบเกาะ) */
 [['island_a',307,50,1.0],['island_b',327,64,1.0],['island_c',287,62,.9],['island_a',334,82,1.25],['island_c',314,90,1.15],['island_b',297,104,1.45],['island_b',348,98,1.25],['island_a',281,92,1.1],['island_c',341,56,.8]].forEach(k=>{
   const q=farI(k[0],k[1],k[2],k[3],null,-.3),R=({island_a:8.2,island_b:6.4,island_c:6.5})[k[0]]*k[3];ISL.push([q[0],q[1],R,.5]);
   if(k[0]=='island_c'){const ry=face(q[0],q[1]),c=Math.cos(ry),sn=Math.sin(ry);for(const e of[-1,1])ISL.push([q[0]+c*e*6.5*k[3],q[1]-sn*e*6.5*k[3],5.2*k[3],.4]);}});
 [[311,31,1],[324,46,1.1],[295,45,.9],[338,66,1.2],[303,72,1.1],[319,62,1],[284,74,1.2]].forEach((k,i)=>farI('far_boat',k[0],k[1],k[2],i*1.9,-.42));
 H.sea=K.sea3({y:-.36,c:[D3,D3],r0:12.0,r1:27,dep:K.depthTex2(H.h,350,low?128:256,ISL),depSize:350,fogK:2.3});
 /* ----- ขอบฟ้าเป็นชั้น: ดอยเหนือ · ภูยอดตัดอีสาน · แนวสวนภาคกลาง · เกาะหินปูนใต้ ----- */
 const F=R.far;K.root=F;const rg=(a0,a1,r,h,hex,seed,q)=>K.range2(F,Object.assign({a0,a1,r:r+16,h,hex,seed,base:-.6,hazeHex:K.night?0x23284a:0xbdd5e8},q));
 /* เหนือ: ดอยซ้อน 6 ชั้น เขียวป่า → ครามจาง */
 rg(84,200,27,6,0x4c7a3e,1,{dep:3.5,top:0x6e9a48,trees:.6,freq:7,haze:0,mist:.1,seg:80,rows:5,shade:0x24402e});
 rg(78,206,34,8,0x447444,14,{dep:8,top:0x5f9050,trees:.4,freq:6,peak:1.3,haze:.05,mist:.28,seg:84,rows:7,shade:0x243a38});
 rg(72,210,43,10.5,0x3f6e4e,2,{dep:12,top:0x5c8a5e,freq:6,peak:1.4,haze:.14,mist:.4,seg:84,rows:8,trees:.25});
 rg(64,216,62,15,0x47747a,3,{dep:17,top:0x6a94a0,freq:7,peak:1.6,haze:.3,mist:.5,seg:84,rows:8});
 rg(58,222,88,17,0x5f86a4,4,{dep:22,top:0x86a6c0,freq:8,peak:1.8,haze:.48,mist:.55,seg:80,rows:7});
 rg(52,228,122,16,0x7896b4,13,{dep:26,top:0x9ab0c8,freq:6,peak:2,haze:.66,mist:.5,seg:72,rows:6});
 /* อีสาน: แนวไม้ + ภูยอดตัดซ้อนชั้น */
 rg(6,84,27,1.4,0x567a3a,5,{trees:1.4,dep:2,haze:0,mist:.1,freq:8,seg:60,rows:3});
 rg(0,86,46,5.5,0x6a8a4e,6,{flat:.6,pw:.62,dep:8,top:0x93a25e,haze:.12,mist:.36,freq:5,seg:64,rows:7,shade:0x4a3a3a});
 rg(-6,90,72,9,0x6e8f8e,7,{flat:.55,pw:.62,dep:13,top:0x9aaa90,haze:.32,mist:.48,freq:4,seg:60,rows:7});
 rg(-10,94,104,12,0x7f9ab0,12,{flat:.6,pw:.7,dep:18,top:0x9cb0c0,haze:.56,mist:.5,freq:3,seg:52,rows:6});
 /* กลาง: แนวสวนริมคลอง + เขาเตี้ยไกล */
 rg(176,262,26,1.8,0x4a7438,8,{trees:1.7,dep:2,haze:0,mist:.1,freq:9,seg:70,rows:3});
 rg(170,268,44,3.2,0x4f7c4c,9,{trees:1.5,dep:5,haze:.12,mist:.3,freq:6,seg:64,rows:4});
 rg(164,272,80,8,0x6f90a4,10,{dep:16,haze:.44,mist:.55,freq:5,seg:56,rows:6});
 /* ใต้: เกาะไกลกลางทะเล */
 rg(266,366,134,11,0x6f94b8,11,{dep:16,peak:2.4,haze:.42,mist:.3,freq:6,seg:52,rows:6});
 /* หมอกคั่นระหว่างชั้นเขา + ไอแดดขอบฟ้า (billboard รวม 1 draw) */
 [[110,36,3,44],[150,38,3.4,48],[95,52,4.6,58],[140,54,5.2,62],[178,56,4.6,54],[120,74,6.5,78],[160,78,6.5,80],[80,76,5.5,70],[40,58,2.6,58],[15,60,2.6,54],[62,86,4,78]].forEach((m,i)=>{const q=pol(m[0],m[1]+16);K.puff(F,q[0],m[2],q[1],m[3],m[3]*.12,K.night?0x3a4468:0xf4f0ea,K.night?.24:.26,false,q[1]<-34?.25+(i%3)*.1:0);});
 /* กลุ่มไม้กลางทุ่ง (ทุ่งไม่โล่งแบน) */
 {const rr=K.rng(909);for(let i=0;i<44;i++){const a=rr()*360,r=22.5+rr()*34,q=pol(a,r+19),s=1.5+rr()*2.1;if(dA(a,ZA.south)<54||dA(a,ZA.north)<58)continue;
   const b=K.blob2(s,[0x3f6a34,0x4a7a3a,0x56843c][i%3],i+60,{ws:7,hs:5,sy:.62,wind:0,lo:.5,hi:1.15,amp:.25});b.position.set(q[0],H.h(q[0],q[1])+s*.2,q[1]);b.scale.x=1+rr()*1.2;b.rotation.y=rr()*3;b.castShadow=false;F.add(b);}}
 /* ดงไม้/หมู่เรือนกลางทุ่ง: ชุดใกล้ (r 30–44 หน้าแนวเขาชั้นแรก) + ชุดไกล (r 52–105 แทรกระหว่างชั้นเขา — หมอกระยะเข้ม ให้กลืนกับชั้นเขา ไม่ลอยเด่น) */
 {const rr=K.rng(3131);let n1=0,n2=0,nh=0;for(let i=0;i<600&&(n1<9||n2<12||nh<7);i++){const near=rr()<.4,a=rr()*360,r=near?30+rr()*14:52+Math.pow(rr(),1.2)*53,q=pol(a,r),hh=hO(q[0],q[1]),dN=dA(a,ZA.north);
   if(dA(a,ZA.south)<56||hh<.05||(near?dN<60:dN<52&&r<66))continue;
   if(near){if(n1<9){farI('far_grove',a,r,.7+rr()*.3,rr()*6.28);n1++;}}else if(nh<7&&hh<2.6&&rr()<.4){farI('far_hamlet',a,r,1.2+rr()*.4,rr()*6.28);nh++;}else if(n2<12){farI('far_grove',a,r,1.0+rr()*.5,rr()*6.28);n2++;}}}
 K.hazeRing2({r:160,h:22,op:K.night?.32:.9,pw:2.1});K.hazeRing2({r:92,h:8,op:K.night?.08:.3,pw:1.6,y0:-.2});
 [[104,25.5,7,1],[122,26,8.2,2],[141,27,8.6,3],[160,26,7.6,4],[178,27,7,5]].forEach(m=>{const q=ZP('north',pol(m[0],m[1])),b=K.blob2(m[2],[0x44683e,0x4d7442,0x3f6240][m[3]%3],m[3]+20,{ws:14,hs:9,sy:.72,wind:0,lo:.62,hi:1.12,amp:.2});b.position.set(q[0],H.h(q[0],q[1])-m[2]*.25,q[1]);b.castShadow=false;F.add(b);});
 for(let i=0;i<12;i++){const a=98+i*7.2+(i%3)*1.6,r=23+(i%4)*1.7,q=pol(a,r);ins('tree_pine',q[0],hO(q[0],q[1])+2+(i%4)*.9,q[1],i*1.7,(4.2+(i%3)*.8)/4.8*1.15);}
 for(let i=0;i<10;i++){const a=10+i*7.8,r=23.5+(i%3)*4.5,q=pol(a,r);ins('palm_sugar',q[0],hO(q[0],q[1])-.05,q[1],i*2.4,(4.6+(i%3))/5.5);}
 [[286,27,2,6,3],[300,35,2.8,8.5,8],[350,31,1.9,5,12],[338,45,3.2,9.5,14],[278,41,2.4,7,16],[318,58,3.6,8,19]].forEach(k=>{const q=pol(k[0],k[1]);ins('rock_b',q[0],-.7,q[1],k[4]*1.3,k[3]/3.6*1.12);});
 /* ----- ราง วนรอบลานกลาง + ไม้หมอน instanced + สถานี + ชานชาลา + ช่องตั๋ว + เสาสัญญาณ ----- */
 const TR=R.track;K.root=TR;const ring=(r,y,tb,mat)=>{const m=K.m(new T.TorusGeometry(r,tb,4,120),mat,0,y,0,TR);m.rotation.x=Math.PI/2;m.castShadow=false;return m;};
 const rm=K.M(0x5a504a,.35,{metalness:.8});ring(RT*KR-.48,.2,.05,rm);ring(RT*KR+.48,.2,.05,rm);
 {const n=96,im=new T.InstancedMesh(new T.BoxGeometry(1.5,.08,.2),K.M(0x4a3626,.95),n),d=new T.Object3D();for(let i=0;i<n;i++){const a=i/n*Math.PI*2;d.position.set(Math.cos(a)*RT*KR,.12,Math.sin(a)*RT*KR);d.rotation.y=-a+(K.h2(i,1)-.5)*.08;d.updateMatrix();im.setMatrixAt(i,d.matrix);}im.receiveShadow=true;TR.add(im);}
 p=pol(90,11.6);put('bld','station',p[0],0,p[1],face(p[0],p[1]));EX.push([p[0],p[1]+.8,4.2]);
 put2('platform',0,0,0,0,1);
 for(let i=0;i<14;i++){const a=62+i*4.2,q=pol(a,9.55);K.b2(1.32,.34,1.95,i%3?0xa39888:0x978c7c,CL.stone,q[0],.17,q[1],OLD,{ry:tang(a),lo:.75,hi:1,ns:1});}
 {p=pol(112,9.9);const tb=new T.Group();tb.position.set(p[0],0,p[1]);tb.rotation.y=face(p[0],p[1]);OLD.add(tb);put2('ticket_booth',p[0],0,p[1],face(p[0],p[1]));EX.push([p[0],p[1],1.6]);K.b2(1.8,.75,1.3,0x8a4a34,CL.plankV,0,.375,0,tb,{lo:.7,hi:1});K.b2(1.8,1.2,1.3,0xdcc08c,CL.plankH,0,1.35,0,tb,{lo:.88,hi:1});
  K.box(.95,.6,.05,K.M(0xffe0a0,.5,{emissive:0xffb060,emissiveIntensity:1.6}),0,1.25,.67,tb).castShadow=false;K.b2(1.2,.06,.3,0x6a3a2a,null,0,.9,.78,tb);for(const sx of[-1,1])K.b2(.07,.7,.07,0x6a3a2a,null,sx*.52,1.25,.68,tb,{ns:1});
  K.roof2(tb,{kind:'zinc',w:1.9,d:2.3,h:.55,y:1.95,ry:Math.PI/2,hex:0xc89a84,seed:21,gcell:CL.plankV,ghex:0xdcc08c,n:2,rust:1.1,bhex:0x6a3a2a,bw:.12,inset:.1});K.lean2(tb,{kind:'awning',w:1.7,run:.8,drop:.3,x:0,y:1.9,z:.66,hex:0xb04a40,wind:.25});}
 {p=pol(57,9.15);put2('signal',p[0],0,p[1],face(p[0],p[1])+Math.PI/2);K.c2(.05,.07,3.4,0xe8e0d0,null,p[0],1.7,p[1],OLD,6);const ar=K.b2(.95,.16,.04,0xb8342c,null,p[0],3.15,p[1],OLD,{ry:face(p[0],p[1])});ar.rotation.z=-.5;ar.translateX(.4);K.b2(.14,.17,.05,0xf4ecd8,null,p[0],3.15,p[1],OLD,{ry:face(p[0],p[1])}).translateX(.2);K.s2(.07,0x3a3430,p[0],3.42,p[1],OLD,6,5);}
 /* ----- ลานกลาง: จามจุรีใหญ่ วงลูกแก้ว แคร่ ม้านั่ง ตะเกียง ธงย่าน ----- */
 const C=R.center;K.root=C;put('nat','raintree',-.6,0,-1.0,.6);K.marbles(C,.3,2.9);EX.push([-.6,-1,1.3]);
 for(const a of[200,340]){const q=pol(a,4.6),g=new T.Group();g.position.set(q[0],0,q[1]);g.rotation.y=face(q[0],q[1]);OLD.add(g);put2('bench',q[0],0,q[1],face(q[0],q[1]));K.b2(1.8,.09,.46,0x7a5638,CL.plankH,0,.5,0,g);K.b2(1.8,.36,.06,0x7a5638,CL.plankH,0,.82,-.22,g,{rx:-.14});for(const x of[-.7,.7])K.b2(.1,.5,.42,0x4f3524,null,x,.25,0,g);}
 K.krae2(OLD,-2.4,-.2,.5);put2('krae',-2.4,0,-.2,.5);PR.jar(C,-1.9,-2.3,.8);
 for(const a of[45,135,225,315]){const q=pol(a,5.9),li=a==225||a==315?(K.night?2.2:.6):0;oldLamp(q[0],q[1],3.1);put2('lamp_post',q[0],0,q[1],0,1);K.glow(C,q[0]+.6,3.1-.32,q[1],1.9,0xffb460,K.night?.95:.55);
  if(li){const L=K.plight(0xffb060,li,9);L.position.set(q[0]+.6,3.1-.4,q[1]);C.add(L);}}
 /* P3c ชานชาลา: ม้านั่ง + เสาไฟ (ไม่มีไฟจุดเพิ่ม — แสงเรืองอย่างเดียว) */
 for(const a of[82,98]){const q=pol(a,10.25);put2('bench',q[0],.34,q[1],face(q[0],q[1]));}
 for(const a of[70,105.5]){const q=pol(a,10.35),ry=tang(a)+Math.PI;put2('lamp_post',q[0],.34,q[1],ry,.9);GLW.push([q[0]+Math.cos(ry)*.54,.34+2.5,q[1]-Math.sin(ry)*.54]);}
 [[1.8,1.2,.7,.55],[-2.4,2.2,.6,.7],[2.8,-2,.55,.6],[-1.6,4.6,.5,.5]].forEach(q=>K.puddle(...q));
 const fm=await H.flagAtlas();H.flags={};['north','isan','central','south'].forEach((k,i)=>{const q=pol(FA[k],FR[k]);{const m=MV(q[0],q[1]);H.flags[k]=[m[0],4.6,m[1]];}H.flag(C,q[0],q[1],i,fm,face(q[0],q[1])+Math.PI/2,OLD);put2('flag_pole',q[0],0,q[1],face(q[0],q[1])+Math.PI/2);});
 const DT=R.detail;[[-3.2,3.2,.6,1],[-2.6,3.9,2.2,0],[3.6,1.4,-1.2,1]].forEach(q=>{chicken(OLDD,q[0],q[1],q[2],q[3]);ANI.push({n:q[3]?'hen':'rooster',x:q[0],z:q[1],ry:q[2],r:1.5,det:1});});p=pol(273,9.9);cart(DT,p[0],p[1],face(p[0],p[1])+1.2);
 /* ----- อีสาน (หลังขวา): เรือนใต้ถุนสูง เถียงนา ลอมฟาง ควาย ตาล กล้วย ไผ่ แปลงผัก ----- */
 const I=R.isan;K.root=I;
 {const ry=face(PI[0],PI[1])+.12;put('bld','house_isan',PI[0],0,PI[1],ry);ems.push(smk('house_isan',PI[0],PI[1],ry));}EX.push([PI[0],PI[1],3.3],[PI[0]-1.2,PI[1]+1.5,2.2]);
 rack(I,'rack_isan',27,11.4,3,['mudmee','mudmee','khaoma','mudmee']);
 p=pol(66,12.4);K.hay2(OLD,p[0],p[1],1.15);ins2('haystack',p[0],0,p[1],1.2,1.15);EX.push([p[0],p[1],1.3]);p=pol(71,14.2);K.hay2(OLD,p[0],p[1],.9);ins2('haystack',p[0],0,p[1],3.4,.9);EX.push([p[0],p[1],1.1]);p=pol(52,20.4);ins2('haystack',p[0],hO(p[0],p[1]),p[1],.4,1.0);
 p=pol(60,18.8);K.buffalo(OLD,p[0],p[1],2.2,hO(p[0],p[1]));ANI.push({n:'buffalo',x:p[0],z:p[1],ry:2.2,r:2.6,clip:'Graze'});p=pol(44,19.4);ANI.push({n:'buffalo',x:p[0],z:p[1],ry:.4,r:2.2,s:.82});p=pol(38,20.6);put('bld','field_hut',p[0],hO(p[0],p[1]),p[1],face(p[0],p[1])+.5);EX.push([p[0],p[1],1.6]);
 [[16,17.5,5.6],[72,19.6,6.2],[30,22.4,5],[64,22.6,5.8],[48,23,5.2],[82,16.4,5.4],[22,20,6]].forEach((q,i)=>{const w=pol(q[0],q[1]);ins('palm_sugar',w[0],hO(w[0],w[1])-.05,w[1],i*2.4,q[2]/5.5);});
 p=pol(63,10.3);K.banana2(OLD,p[0],p[1],1.05,0,2);ins2('banana',p[0],0,p[1],2,1.08);EX.push([p[0],p[1],.7]);p=pol(20,13.6);ins('bamboo',p[0],0,p[1],3,1);EX.push([p[0],p[1],.8]);
 fence([pol(33,11.2),pol(37,10.5),pol(41,10.3)]);fence([pol(55,10.6),pol(59,10.9),pol(62,11.6),pol(64,12.8)]);
 p=pol(57,11.9);K.coop2(OLDD,p[0],p[1],1.1);ins2('coop',p[0],0,p[1],.4,1.1,1);chicken(OLDD,p[0]-.9,p[1]+.5,1.2,1);chicken(OLDD,p[0]-.3,p[1]+1.1,-.6,0);ANI.push({n:'hen',x:p[0]-.9,z:p[1]+.5,ry:1.2,r:1.3,det:1},{n:'rooster',x:p[0]-.3,z:p[1]+1.1,ry:-.6,r:1.4,det:1});
 for(let i=0;i<10;i++){const x=PG[0]-1.0+(i%5)*.5,z=PG[1]-.4+Math.floor(i/5)*.8;K.shrub2(OLDD,x,z,.17,i,hO(PG[0],PG[1]),i%2?0x5f9a3c:0x74a844);ins2('cabbage',x,hO(PG[0],PG[1])+.02,z,i*1.3,1.0+(i%3)*.12,1);}
 [[PI[0]-3.4,PI[1]+1.2,'bush_khem',.8],[PI[0]+2.9,PI[1]+2.3,'bush_chaba',.85],[PI[0]-3.9,PI[1]+2.0,'bush_khem',.6]].forEach(q=>bush(q[2],q[0],q[1],q[3],1));
 /* ----- เหนือ (หลังซ้าย): เรือนไม้สักกาแล ร่มกระดาษสาตากแดด ผ้าตีนจก ไม้ดอก สนดอย นาขั้นบันได ----- */
 const N=R.north;K.root=N;
 {const ry=face(PN[0],PN[1])-.1;put('bld','house_north',PN[0],0,PN[1],ry);ems.push(smk('house_north',PN[0],PN[1],ry));}EX.push([PN[0],PN[1],3.3],[PN[0]+1.4,PN[1]+1.4,2.2]);
 [[113.5,10.3,0xa64a3c],[120,10.6,0x4f6a8a],[112,11.2,0xc9a04a],[129,10.9,0x8a4a5a],[121,12,0x5a8a6a]].forEach((u,i)=>{const q=pol(u[0],u[1]);K.umbrella2(N,q[0],0,q[1],u[2],1.0+i*.13,i*1.3).scale.setScalar(1.2);EX.push([q[0],q[1],.7]);});
 rack(N,'rack_north',157,10.6,2.8,['teenjok','teenjok','silk']);
 [[102,15.5,4.6],[163,15,5.2],[172,13,4.2],[152,19,5],[96,18,4.4],[178,17,4.8],[124,19.5,5.2],[110,21,4.6],[168,19.5,4.4]].forEach((q,i)=>{const w=pol(q[0],q[1]);ins('tree_pine',w[0],hO(w[0],w[1])-.05,w[1],i*1.7,q[2]/4.8*1.1);});
 for(let i=0;i<8;i++){const q=pol(126+i*1.5,11.9+(i%2)*.7);K.shrub2(OLDD,q[0],q[1],.26+(i%3)*.06,i,hO(q[0],q[1])-.03,[0xc0507a,0xf0e6d0,0xe0a03a,0x9a5ac0][i%4]);bush(i%3==1?'bush_chaba':'bush_khem',q[0],q[1],.62+(i%3)*.12,1);}
 [[PN[0]+3.3,PN[1]+.6,'bush_chaba',.9],[PN[0]-2.6,PN[1]+2.6,'bush_khem',.8]].forEach(q=>bush(q[2],q[0],q[1],q[3],1));
 for(let i=0;i<7;i++){const q=pol(106+i*11,18+(i%2)*2.6);K.shrub2(N,q[0],q[1],.8+(i%3)*.3,i,hO(q[0],q[1])-.1);}
 fence([pol(148,10.4),pol(151,11.6),pol(152,13)],0x7a5a3c);p=pol(168,10.6);ins('bamboo',p[0],0,p[1],5,4.2/4.6);EX.push([p[0],p[1],.8]);
 /* ----- กลาง (หน้าซ้าย): เรือนไทยฝาปะกนริมคลอง ท่าน้ำ เรือพาย แผงตลาด ตาล กล้วย บัว ----- */
 const Ce=R.central;K.root=Ce;
 {const ry=Math.atan2(PC[0],PC[1])+.06;put('bld2','house_central',PC[0],0,PC[1],ry);ems.push(smk('house_central',PC[0],PC[1],ry));}EX.push([PC[0],PC[1],3.3]);
 p=pol(214,9.5);put('bld2','stall_a',p[0],0,p[1],.9);EX.push([p[0],p[1],1.7]);p=pol(205,10.4);put('bld2','stall_b',p[0],0,p[1],.35);EX.push([p[0],p[1],1.7]);
 [[206,0],[259,1]].forEach(q=>{const w=pol(q[0],CAN(q[0]));put('veh','boat_row',w[0],-.42,w[1],tang(q[0])+Math.PI/2+q[1]*.4,1.15);});
 {const q=pol(254,14.9),g=new T.Group();g.position.set(q[0],0,q[1]);g.rotation.y=face(q[0],q[1]);Ce.add(g);K.b2(1.1,.08,2.6,0x7a5a3c,CL.plankH,0,.16,0,g);for(const sx of[-1,1])for(const sz of[-1,0,1])K.c2(.05,.06,1.1,0x5a4030,CL.bark,sx*.5,-.25,sz*1.15,g,5);EX.push([q[0],q[1],1.5]);}
 for(let i=0;i<9;i++){const a=198+i*6.6,q=pol(a,CAN(a)+((i%3)-1)*.5),l=K.c2(.3+(i%3)*.06,.3,.02,[0x5a8a48,0x4f7c40,0x66964e][i%3],null,q[0],-.345,q[1],DT,9,{ns:1});if(i%3==0)K.s2(.09,0xe6a8b8,q[0]+.1,-.24,q[1],DT,6,5);}
 K.windAmp=1.7;rack(Ce,'rack_central',257,10.4,2.6,['silk','silk','khaoma']);K.windAmp=1;
 [[198,19.8,5.6],[212,20.6,5],[190,17.4,6],[183,19.5,5.2],[204,22.5,4.8]].forEach((q,i)=>{const w=pol(q[0],q[1]);ins('palm_sugar',w[0],hO(w[0],w[1])-.05,w[1],i*2.4+1,q[2]/5.5);});
 p=pol(229,12.9);K.banana2(OLD,p[0],p[1],1.1,0,4);ins2('banana',p[0],0,p[1],4,1.12);EX.push([p[0],p[1],.7]);p=pol(194,12.4);ins('bamboo',p[0],0,p[1],7,4.8/4.6);EX.push([p[0],p[1],.8]);p=pol(238,18.2);K.banana2(OLD,p[0],p[1],.95,hO(p[0],p[1]),6);ins2('banana',p[0],hO(p[0],p[1]),p[1],6,1.0);
 [[PC[0]*.82-1.6,PC[1]*.82+.4,'bush_chaba',.95],[PC[0]*.8+1.9,PC[1]*.8-.3,'bush_khem',.8],[pol(219,11.2)[0],pol(219,11.2)[1],'bush_chaba',.7]].forEach(q=>bush(q[2],q[0],q[1],q[3],1));
 /* ----- ใต้ (หน้าขวา): ห้องแถวชิโน-โปรตุกีส จอหนังตะลุง หาด เรือกอและ มะพร้าว สวนยาง ว่าว ----- */
 const S=R.south;K.root=S;
 ['shop_a','shop_b','shop_c'].forEach((n,i)=>{put('bld2',n,PS[i][0],0,PS[i][1],-Math.PI/2+PSR);EX.push([PS[i][0],PS[i][1],1.9]);});
 put('bld2','theatre',PST[0],0,PST[1],PSTR);EX.push([PST[0],PST[1],2.6],[4.2,8.6,1.6]);
 p=pol(299,16.1);put('veh','boat_kolae',p[0],hO(p[0],p[1])+.02,p[1],tang(299)+.4,1);p=pol(326,17.6);put('veh','boat_kolae',p[0],-.5,p[1],tang(326)-.3,.85);
 [[318,16.6,5,.8],[332,15.6,4.4,-.7],[346,14.4,5.2,.6],[305,16.1,4.2,.7],[338,17.4,4.2,-.5],[326,18.2,4.8,.7]].forEach((q,i)=>{const w=pol(q[0],q[1]);ins('palm_coco',w[0],hO(w[0],w[1])-.05,w[1],(q[3]>0?0:Math.PI)+i*.5,q[2]/5);});
 for(let i=0;i<12;i++){const q=pol(349+(i%4)*5.2,13.4+Math.floor(i/4)*2.2);ins('tree_rubber',q[0],hO(q[0],q[1])-.03,q[1],i*1.3,(4+(i%3)*.4)/4.2);}
 rack(S,'rack_south',348,9.6,2.4,['batik','batik','batik']);
 p=pol(318,13);kite(S,p[0],8.5,p[1]);PR.basket2(DT,6.05,9.75,1.2);PR.basket2(DT,5.7,10.05,1);PR.jar(DT,5.15,1.95,.8);
 /* ----- ของประกอบฉากแน่นทุกย่าน (มีคนอยู่จริง): ลัง กระสอบ ถัง กระติบ จักรยาน หิน ราวธงผ้า ของบนแผง — กลุ่ม detail (ซ่อนที่ระดับต่ำ) ----- */
 {const hh=(q)=>Math.max(0,hO(q[0],q[1])),P2=(a,r)=>pol(a,r),sn=Math.sin(PSR),cs=Math.cos(PSR),pw=(u,t)=>[PS[1][0]+u*sn-t*cs,PS[1][1]+u*cs+t*sn];let q;
  /* ชานชาลา/ลานกลาง */
  q=P2(75,9.45);PR.crate2(DT,q[0],q[1],1,.4,.34);PR.crate2(DT,q[0]+.08,q[1]+.05,.7,1.1,.78,0x8a6a48);q=P2(71,9.5);PR.sack2(DT,q[0],q[1],1,.3,.34);q=P2(69,9.35);PR.sack2(DT,q[0],q[1],.85,1.4,.34,0xb8a888);q=P2(105,9.5);PR.crate2(DT,q[0],q[1],.9,.8,.34,0x7a5a40);PR.kratip2(DT,q[0]+.5,q[1]+.1,1.2,.34);
  q=P2(119,10.7);PR.bike2(DT,q[0],q[1],face(q[0],q[1])+1.5);[[.5,.9,.3],[-1.6,-.2,.26],[-.9,-2.1,.34],[.3,-1.6,.22]].forEach((k,i)=>PR.rock2(DT,-.6+k[0],-1+k[1],k[2],i+2));PR.bucket2(DT,-1.5,-2.7,1);PR.kratip2(DT,-2.4,-.2,1.1,.5);PR.kratip2(DT,-2.0,-.05,.9,.5);
  /* อีสาน */
  PR.crate2(DT,PI[0]-2.9,PI[1]+2.3,1,.5);PR.sack2(DT,PI[0]-2.3,PI[1]+2.9,1.1,.2);PR.sack2(DT,PI[0]-1.8,PI[1]+3.1,1,1.2,0,0xc4b088);PR.sack2(DT,PI[0]-2.1,PI[1]+3.0,.9,.7,.36);PR.kratip2(DT,PI[0]-3.3,PI[1]+2.9,1.3);PR.bucket2(DT,PI[0]-.2,PI[1]+2.8,1);PR.bucket2(DT,PI[0]+.2,PI[1]+3.0,.8,0,0x9a7a5a);
  q=P2(38,10.75);PR.bike2(DT,q[0],q[1],tang(38)+.2,0,0x7a4a3a);q=P2(22,12.6);PR.rock2(DT,q[0],q[1],.5,5);q=P2(17.5,13.1);PR.rock2(DT,q[0],q[1],.34,6);q=P2(68,13.4);PR.crate2(DT,q[0],q[1],.9,1.9);PR.basket2(DT,q[0]-.6,q[1]+.2,1.1);q=P2(44,11.6);PR.basket2(DT,q[0],q[1],1);PR.kratip2(DT,q[0]+.4,q[1]+.15,1);
  /* เหนือ */
  PR.crate2(DT,PN[0]+2.9,PN[1]+2.3,1,.3,0,0x8a6444);PR.crate2(DT,PN[0]+3.2,PN[1]+2.9,.8,1.2);PR.sack2(DT,PN[0]+2.3,PN[1]+3.0,1,.8,0,0xb89a8a);PR.basket2(DT,PN[0]+1.2,PN[1]+3.3,1.1);K.goods2(DT,PN[0]+1.9,.02,PN[1]+3.5,.9,.5,4,.6);PR.bucket2(DT,PN[0]+3.7,PN[1]+1.5,.9);
  [[100,17.2,.7],[108,17.5,.45],[118,17.3,.9],[127,16.6,.55],[131,17.4,.75],[148,17.6,.5],[158,17.3,.85],[166,17.6,.6],[174,17.2,.45],[122,16.4,.32]].forEach((k,i)=>{q=P2(k[0],k[1]);PR.rock2(DT,q[0],q[1],k[2],i+11,hO(q[0],q[1])-.05,i%3?0x8f8c84:0x7f8878);});q=P2(151,11.0);PR.bike2(DT,q[0],q[1],tang(151)+1.3,0,0x5a6a4a);
  /* กลาง: แผงตลาดของเต็ม */
  q=P2(214,9.5);const s1=[q[0],2.25,q[1]];q=P2(205,10.4);K.bunting2(DT,s1,[q[0],2.25,q[1]],9,.28);
  q=P2(210,10.9);PR.crate2(DT,q[0],q[1],1,.2);PR.crate2(DT,q[0]+.1,q[1],.7,.9,.44,0x8a6a48);q=P2(218,10.5);PR.crate2(DT,q[0],q[1],.9,1.3);PR.basket2(DT,q[0]+.55,q[1]+.3,1.1);PR.bucket2(DT,q[0]-.5,q[1]+.4,1);q=P2(200,9.8);PR.bike2(DT,q[0],q[1],tang(200)+.3);
  q=P2(251,14.3);PR.sack2(DT,q[0],q[1],1,.4);PR.sack2(DT,q[0]+.45,q[1]+.1,.9,1.3,0,0xc0ac84);PR.crate2(DT,q[0]-.6,q[1]-.2,.9,.6);q=P2(236,11.3);PR.kratip2(DT,q[0],q[1],1.2);PR.basket2(DT,q[0]+.5,q[1],.9);q=P2(226,10.2);PR.rock2(DT,q[0],q[1],.3,31);
  /* ใต้: ทางเท้าห้องแถว ชายหาด */
  q=pw(-3.3,1.4);PR.crate2(DT,q[0],q[1],1,PSR);q=pw(-2.75,1.35);PR.crate2(DT,q[0],q[1],.75,PSR+.5,0,0x8a6a48);q=pw(-.5,1.36);PR.sack2(DT,q[0],q[1],1,.3);q=pw(0,1.42);PR.sack2(DT,q[0],q[1],.9,1.4,0,0xc0ac84);q=pw(1.5,1.3);PR.bucket2(DT,q[0],q[1],1,0,0x5f8a8a);q=pw(3.0,1.32);PR.bike2(DT,q[0],q[1],PSR-Math.PI/2,0,0x8a4a3a);
  q=pw(.9,1.6);K.goods2(DT,q[0],.02,q[1],1.0,.5,7,PSR+Math.PI/2);q=pw(3.5,1.2);K.bunting2(DT,[q[0],3.05,q[1]],[PST[0]+.6,3.0,PST[1]-1.3],9,.45);
  [[300,14.4,.55],[306,15.0,.3],[322,14.9,.7],[336,13.9,.45],[313,15.5,.4],[343,14.6,.6]].forEach((k,i)=>{q=P2(k[0],k[1]);PR.rock2(DT,q[0],q[1],k[2],i+41,hO(q[0],q[1])-.05,0x9a9690);});q=P2(303,15.1);PR.basket2(DT,q[0],q[1],1.2,hO(q[0],q[1]));PR.bucket2(DT,q[0]+.5,q[1]-.2,1,hO(q[0],q[1]),0x5f8a8a);PR.crate2(DT,q[0]-.7,q[1]-.4,.9,.7,hO(q[0],q[1]));}
 /* ----- รถไฟ: วนบนราง (hub.js หมุน pivot) · หัวรถจักรนำ จอดหน้าสถานีที่ 70/92/114° ----- */
 const piv=new T.Group();piv.name='train';s.add(piv);K.root=piv;
 [[66,'loco'],[88,'car_a'],[110,'car_b']].forEach(c=>{const w=pol(c[0],RT);TRN.push([c[1],w[0],.25,w[1],rad(c[0])-Math.PI/2]);});
 H.train=piv;
 /* ===== MAP3: ย้ายของทั้งหมดจากผังเดิม → โลกใหม่ (ครั้งเดียว) แล้วเติมของในทุ่งระหว่างย่าน (instance ของชุดเดิม · ไม่เพิ่ม draw) ===== */
 const MEADOW=[],MEADOW2=[],LIFE=[];let gapOK=null;const mapG=A=>A.map(q=>{const m=MV(q[0],q[2]),c=q.slice();c[0]=m[0];c[2]=m[1];return c;});
 {const mvL=(A,ix,iz)=>A.forEach(q=>{const m=MV(q[ix],q[iz]);q[ix]=m[0];q[iz]=m[1];}),L3=Lq=>Object.keys(Lq).forEach(n=>mvL(Lq[n],0,2));
  mvL(ST,2,4);mvL(N2S,1,3);mvL(GLW,0,2);[IN,IND,N2I,N2D].forEach(L3);ANI.forEach(q=>{const m=MV(q.x,q.z);q.x=m[0];q.z=m[1];});ems.forEach(v=>{const m=MV(v.x,v.z);v.x=m[0];v.z=m[1];});
  K.MAP3.lay({cl:[{id:'x',c:[0,0],sh:[[0,0,1]]}]}).kids([R.center,R.isan,R.north,R.central,R.south,R.detail,OLD,OLDD],(x,z)=>zd(zoneOf(x,z)));
  const PT3=pth3(),gapAt=(X,Z)=>{if(coreAt(X,Z))return false;const q=inv(X,Z);return q[2]<-.6||Math.hypot(q[0],q[1])<RCA-.4;},free=(X,Z,m)=>gapAt(X,Z)&&H.ok(X,Z)&&H.h(X,Z)>-.02&&PT3.dist(X,Z)>(m==null?1.6:m);
  /* ขอบย่าน: แนวต้นไม้ตามขอบทุ่งกากบาท (ไม้ประจำภาค) + รั้วไม้ไผ่สองข้างปากทางเข้าย่าน */
  const TK={isan:['palm_sugar',5.4/5.5],north:['tree_pine',4.8/4.8*1.1],central:['palm_sugar',5/5.5],south:['palm_coco',4.6/5]};
  Object.keys(SG).forEach((k,zi)=>{const sx=SG[k][0],sz=SG[k][1],T2=TK[k];for(let i=0;i<(K.P3.lv()?2:4);i++){const t=D3+4.5+i*(K.P3.lv()?9:5.6)+(i%2)*.8;[[sx*(D3-1.3),sz*t],[sx*t,sz*(D3-1.3)]].forEach((q,j)=>{if(free(q[0],q[1],2))ins(T2[0],q[0],H.h(q[0],q[1])-.05,q[1],(i*2+j)*1.9+zi,T2[1]*(.9+((i+j)%3)*.08));});}
   const cx=sx*D3,cz=sz*D3,a0=Math.atan2(-(H.LD3[k][1]-cz),H.LD3[k][0]-cx),arc=(f0,f1)=>{const pts=[];for(let f=f0;f<=f1+1e-6;f+=(f1-f0)/3){const a=a0+f;pts.push([cx+Math.cos(a)*7.6,cz-Math.sin(a)*7.6]);}return pts;},clr=(x,z)=>!EX.some(e=>Math.hypot(x-cx-e[0],z-cz-e[1])<e[2]+.7);
   [arc(.2,.62),arc(-.62,-.2)].forEach(pts=>{for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],Ln=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(Ln/1.1)),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
     for(let j=0;j<n;j++){const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;if(clr(x,z)&&clr(b[0],b[1]))ins2('fence_bamboo',x,Math.max(0,H.h(x,z)),z,ry,Ln/n/1.1,1);}if(i==pts.length-2&&clr(b[0],b[1]))ins2('fence_post',b[0],Math.max(0,H.h(b[0],b[1])),b[1],0,1,1);}});});
  gapOK=(X,Z)=>gapAt(X,Z)&&H.h(X,Z)>-.02&&PT3.dist(X,Z)>.4;
  /* จุดพักในทุ่ง (เจ้าของ 19:16 ไม่ให้โล่ง): แคร่ + โอ่ง + ตะกร้า/กระติบ + กล้วย/กองฟาง/เสาไฟ/เล้าไก่ · 16 จุด (ระดับต่ำ 8) รอบแกนกลางและริมถนนวงนอก ห่างทาง ≥ 2.2 ม. · LIFE = จุดผีเสื้อ/ใบไม้ร่วง */
  {const SP=[];for(let i=0;i<8;i++){const a=(22.5+i*45)*Math.PI/180;SP.push([Math.cos(a)*17,-Math.sin(a)*17,i]);}for(let i=0;i<8;i++){const a=(i*45+(i%2?12:-12))*Math.PI/180,rr=i%2?31:29.5;SP.push([Math.cos(a)*rr,-Math.sin(a)*rr,i+3]);}
   const lv=K.P3.lv();SP.forEach((q,i)=>{if((low&&i%2)||(lv==1&&i>=8)||!free(q[0],q[1],2.2))return;   /* ระดับกลาง 12 จุด · ต่ำ 8 จุด */const x=q[0],z=q[1],ry=face(x,z)+(i%3-1)*.5,c=Math.cos(ry),s=Math.sin(ry),at=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c],gy=(p)=>Math.max(0,H.h(p[0],p[1])),k=q[2]%4;
    put2('krae',x,gy(q),z,ry);let p=at(1.5,.3);PR.jar(0,p[0],p[1],.9);p=at(1.9,-.5);ins('jar',p[0],0,p[1],i,1.0,1);p=at(-1.4,.6);PR.basket2(0,p[0],p[1],1,gy(p));p=at(-.4,-1.9);
    if(k==0){ins2('banana',p[0],gy(p),p[1],i*1.7,1.05);LIFE.push([p[0],0,p[1],'leaf']);}else if(k==1){ins2('haystack',p[0],gy(p),p[1],i,.85);p=at(1.2,1.7);PR.kratip2(0,p[0],p[1],1,gy(p));p=at(-1.9,1.9);PR.sack2(0,p[0],p[1],1,i,gy(p));}
    else if(k==2){put2('lamp_post',p[0],gy(p),p[1],ry,1);GLW.push([p[0]+Math.cos(ry)*.6,gy(p)+2.78,p[1]-Math.sin(ry)*.6]);p=at(.9,1.8);PR.bucket2(0,p[0],p[1],1,gy(p));p=at(2.6,1.2);PR.bike2(0,p[0],p[1],ry+1,gy(p));}
    else{ins2('coop',p[0],gy(p),p[1],ry+.4,1.05,1);if(i<8&&lv==0)ANI.push({n:'hen',x:p[0]+1,z:p[1]+.6,ry:i,r:1.6,det:1},{n:i==3?'rooster':'hen',x:p[0]-.8,z:p[1]+1,ry:i+2,r:1.5,det:1});   /* ไก่เฉพาะเล้าวงใน (งบระดับกลาง) */p=at(1.4,1.6);PR.crate2(0,p[0],p[1],1,i,gy(p));}
    p=at(-1.8,-.8);ins2(i%2?'bush_chaba':'bush_khem',p[0],gy(p)-.02,p[1],i*3,.7,1);LIFE.push([p[0],.35,p[1],'fly']);});
   for(let i=0;i<12;i++){const a=(i*30+15)*Math.PI/180,rr=i%2?12.5:23,x=Math.cos(a)*rr,z=-Math.sin(a)*rr;if(free(x,z,.3))LIFE.push([x,.3,z,'fly']);}
   Object.keys(SG).forEach(k=>{const sx=SG[k][0],sz=SG[k][1];LIFE.push([sx*(D3-1.3),0,sz*(D3+4.5),'leaf'],[sx*(D3+10.1),0,sz*(D3-1.3),'leaf']);});}
  /* รอบ 2: แนวพุ่มไม้ราคาถูก (K.shrub2 ~100 สามเหลี่ยม/พุ่ม รวม draw กับย่าน) ตามขอบทุ่งกากบาท + มุมแปลง · กองฟางข้างแปลงนา · ระดับกลาง/ต่ำ = ครึ่งเดียว */
  {const lv=K.P3.lv(),HG=new T.Group();HG.name='m3hedge';HG.userData.m3=1;R.m3.add(HG);   /* MAP3b: ของทุ่งล้วนอยู่กลุ่ม m3 (ซ่อนตอนผังชิด) */let n=0;const sh2=(x,z,s)=>{if(free(x,z,1.5)){K.shrub2(HG,x,z,s,n++,Math.max(0,H.h(x,z))-.1);}};
   Object.keys(SG).forEach(k=>{const sx=SG[k][0],sz=SG[k][1];for(let i=0;i<(lv?2:5);i++){const t=D3+2+i*(lv?9:3.8);sh2(sx*(D3-.4),sz*t,.7+(i%3)*.15);sh2(sx*t,sz*(D3-.4),.65+(i%2)*.2);}});
   H.PLOT3.forEach((P,i)=>{if(lv&&i%2)return;sh2(P[0]+P[2]+.9,P[1]+P[3]+.8,.55);sh2(P[0]-P[2]-.9,P[1]-P[3]-.7,.6);if(!P[4]&&free(P[0]-P[2]-1.6,P[1]+P[3]+.4,1.5))ins2('haystack',P[0]-P[2]-1.6,Math.max(0,H.h(P[0]-P[2]-1.6,P[1]+P[3]+.4)),P[1]+P[3]+.4,i,.7);});}
  /* ก้อนหิน + พุ่มดอกในทุ่ง (สุ่มคงที่ ห่างทาง) · หญ้าทุ่งเป็นหย่อม (ชิดขอบถนนแน่นกว่า = เห็นแนวทางชัด) */
  {const r=K.rng(2727);let nr=0,nb=0;for(let i=0;i<1500&&(nr<20||nb<14);i++){const x=(r()-.5)*66,z=(r()-.5)*66,d=PT3.dist(x,z);if(!free(x,z,1.3))continue;
     if(nr<20&&(d>4||r()<.3)){const k=nr++;ins(k%3==0?'rock_c':'rock_a',x,H.h(x,z)-.02,z,k*1.7,k%3==0?(.35+r()*.4)/.75:(.3+r()*.35)/.5,0);}
     else if(nb<14&&d>2&&d<4.4){ins2(nb%2?'bush_chaba':'bush_khem',x,Math.max(0,H.h(x,z))-.02,z,x*7+z*3,.6+r()*.3,1);nb++;}}}
  {const r=K.rng(919),GC=K.GRASS2;for(let i=0;i<16000&&MEADOW.length<(K.P3.lv()?240:660);i++){const x=(r()-.5)*68,z=(r()-.5)*68;if(!free(x,z,.5))continue;const d=PT3.dist(x,z);if(!(d<1.6&&r()<.5)&&K.fbm(x*.16+2,z*.16+8)<.57)continue;
     const dry=x>0?.5:.2,q=[x,H.h(x,z)-.02,z,.8+r()*.5,r()<dry?GC[6+Math.floor(r()*2)]:GC[Math.floor(r()*6)]];MEADOW.push(q);if(r()<.3)MEADOW2.push([x+(r()-.5)*.6,q[1],z+(r()-.5)*.6,q[3]*.9,q[4]]);}}}
 /* ----- หญ้า (4 ระดับ) + ดอกหญ้า ----- */
 {const rr=K.rng(4242),gp=[],G=K.GRASS2,ok=(x,z)=>!EX.some(e=>Math.hypot(x-e[0],z-e[1])<e[2]),near=(x,z)=>EX.some(e=>{const d=Math.hypot(x-e[0],z-e[1]);return d>=e[2]&&d<e[2]+.55;});
  for(let i=0;i<9000&&gp.length<1250;i++){const a=rr()*360,r=6.95+Math.pow(rr(),.85)*12.8,q=pol(a,r),x=q[0],z=q[1],h=hO(x,z);
   if(h<-.1||Math.abs(r-RT)<1.3||((Math.abs(x)<1.3||Math.abs(z)<1.3)&&r<17.5)||!ok(x,z)||pave(x,z)||pave(x-.12,z)||pave(x+.12,z))continue;
   const isan=dA(a,ZA.isan)<45,north=dA(a,ZA.north)<45,south=dA(a,ZA.south)<45;if(isan&&r>17.6&&!paddy(x,z)&&rr()>.25)continue;if(north&&r>18&&(r-18)%1.9>.4&&rr()>.3)continue;if(south&&r>14.6)continue;
   const nr=near(x,z),dn=K.fbm(x*.22+9,z*.22+3),th=isan?.5:north?.4:south?.56:.42;if(!nr&&(dn<th||yardK(x,z)>.55||pathK(x,z)>.3))continue;
   const dry=isan?.6:south?.5:north?.12:.25,hex=rr()<dry?G[6+Math.floor(rr()*2)]:G[Math.floor(rr()*6)];gp.push([x,h-.02,z,(nr?.7:.8)+rr()*.5,hex]);}
  for(let i=0;i<70;i++){const a=i*5.14,q=pol(a,6.05+K.h2(i,2)*.4);if(Math.abs(q[0])<1.2||Math.abs(q[1])<1.2)continue;gp.push([q[0],hO(q[0],q[1])-.02,q[1],.55+K.h2(i,5)*.3,G[i%9]]);}
  for(let i=0;i<260;i++){const a=4+rr()*82,r=17.9+rr()*3.2,q=pol(a,r);if(paddy(q[0],q[1])||!ok(q[0],q[1]))continue;gp.push([q[0],hO(q[0],q[1])-.02,q[1],.5+rr()*.25,[0xc9b85a,0xb8ac50,0xa8b04a][i%3]]);}
  for(let i=0;i<240;i++){const a=96+rr()*80,r=18.3+rr()*4.6,q=pol(a,r);if((r-18)%1.9<.42||Math.floor((r-18)/1.9)%3==2||!ok(q[0],q[1]))continue;gp.push([q[0],hO(q[0],q[1])-.02,q[1],.5+rr()*.25,[0x86a83e,0x93aa40,0xa8b04a][i%3]]);}
  H.grass=K.grass2(s,mapG(gp),{seed:77});H.grassM=K.grass2(R.m3,MEADOW,{seed:79});   /* MAP3b: หญ้าทุ่งแยกชุด (ซ่อนตอนผังชิด) */
  /* ระดับสูง (§15/§16.3): หญ้าแน่นขึ้น ~2.2 เท่าในหย่อมเดิม (P3b ลดจาก 3 เท่า แลกสามเหลี่ยมให้โมเดล glb) — กลุ่มแยก userData.q='high' (K.Q เปิด/ปิดเอง) · InstancedMesh 1 draw */
  {const hg=new T.Group();hg.name='grassHigh';hg.userData.q='high';s.add(hg);const jr=K.rng(8181),kp=K.rng(6161),g2=[];gp.forEach((q,gi)=>{for(let k=0;k<(gi%4==0?2:1);k++){const x=q[0]+(jr()-.5)*.6,z=q[2]+(jr()-.5)*.6;/* P3d: ชั้นหญ้าเสริมของระดับสูง — ลานกลาง (r<12) เกือบเต็ม รอบนอกบางลง (ลด ~35k สามเหลี่ยม) */if(kp()>(Math.hypot(x,z)<12?.86:.3))continue;if(ok(x,z)&&!pave(x,z)&&Math.abs(Math.hypot(x,z)/KR-RT)>1.3)g2.push([x,hO(x,z)-.02,z,q[3]*(.7+jr()*.5),q[4]]);}});K.grass2(hg,mapG(g2),{seed:78});{const hm=new T.Group();hm.name='grassHighM';hm.userData.q='high';R.m3.add(hm);K.grass2(hm,MEADOW2,{seed:80});}}const fl=[];for(let i=0;i<gp.length;i+=17)if(Math.hypot(gp[i][0],gp[i][2])<15)fl.push([gp[i][0]+.12,gp[i][1],gp[i][2]+.08]);{const fr=K.rng(515);for(let i=40;i<gp.length;i+=83){const c=gp[i];if(Math.hypot(c[0],c[2])>15.5)continue;for(let k=0;k<9;k++){const x=c[0]+(fr()-.5)*1.1,z=c[2]+(fr()-.5)*1.1;if(ok(x,z)&&!pave(x,z))fl.push([x,hO(x,z)-.02,z]);}}}K.flowers2(DT,mapG(fl));}
 /* ----- ควันครัว + ใบจามจุรีร่วง (Points: K.Q ปิดเองเมื่อเครื่องช้า) ----- */
 K.rainGround2=(x,z)=>Math.max(H.h(x,z),-.36)+.03;
 K.root=null;K.smoke2(ems.map(v=>[v.x,v.y,v.z,1.1]),{op:K.night?.2:.34});K.leaves2(K.night?12:22,[-.6,.15,-1],[6.6,4.2,6.6]);
 /* ----- รวม mesh ----- */
 H.baked={};Object.keys(R).forEach(k=>{H.baked[k]=K.bake(R[k]).length;});H.baked.train=K.bake(piv).length;H.R=R;
 /* MAP3b: ผัง 2 แบบ — ภาพรวม = ผังชิด (บิดตอนวาด K.MAP3.W) · เดิน = ผังกว้าง · พื้น = M3G · ของทุ่งล้วน = M3H */
 {const W=K.MAP3.W;W.cfg({D:D3,R:RCA,st:[3.9,-13.7,-6.9]});W.bind(st);W.tag(R.base,'M3G');
  /* สีพื้นชุดผังชิด: จุดในย่าน = สีผังเดิมล้วน (มีถนนสี่ทิศเดิม ไม่ผสมสีทุ่ง) → attribute m3c */
  R.base.traverse(o=>{const g=o.isMesh&&o.geometry,C=g&&g.attributes.color,P=g&&g.attributes.position;if(!C||!P||o.material.userData.m3d!='M3G'||g.attributes.m3c)return;const A=new Float32Array(C.array);ROAD3=true;
   for(let i=0;i<P.count;i++){const X=P.getX(i),Z=P.getZ(i);if(coreAt(X,Z)||Math.hypot(X,Z)>40)continue;const q=inv(X,Z);if(q[2]<0)continue;const c=K.col(cO(q[0],q[1],hO(q[0],q[1])));A[i*3]=c.r;A[i*3+1]=c.g;A[i*3+2]=c.b;}
   ROAD3=false;g.setAttribute('m3c',new T.BufferAttribute(A,3));o.material.defines.M3C=1;o.material.needsUpdate=true;});W.tag(R.m3,'M3H');W.sea(H.sea&&H.sea.material);W.scan(s);}
K.lodWatch2(K.st);
 /* ----- P3b: วางโมเดล glb · โหลดแรก = ชุด lo (เล็ก) · ระดับสูง/กลางสตรีมชุด hi ทีหลังแล้วสลับ (ไม่นับในโหลดแรก) · ระดับต่ำใช้ lo ตลอด ----- */
 H.p3=await K.P3.live({st,ST,IN,IND,TRN,piv,secS:8,sec:{tree_pine:8,palm_sugar:8,palm_coco:6,tree_rubber:6},on:m=>{H.p3Mode=m;if(H.p3)piv.traverse(x=>{if(x.isMesh)x.castShadow=false;});}});
 /* ----- P3c: ของใหม่สตรีมหลังเล่นได้ (prop2 + far + anim) → วางแล้วทิ้งของโค้ดเดิม (OLD) · สลับ hi/lo ตามระดับ ----- */
 K.bake(OLD);K.bake(OLDD);OLDD.visible=K.P3.lv()<2;
 const dropAll=g=>K.release(g);
 const okAo=(x,z)=>!EX.some(e=>Math.hypot(x-e[0],z-e[1])<e[2]+.25)&&Math.hypot(x-.3,z-2.9)>2.1&&Math.abs(Math.hypot(x,z)/KR-RT)>1.5&&hO(x,z)>-.05&&!pave(x,z),okA=(X,Z)=>{if(coreAt(X,Z))return okAo(X,Z);const q=inv(X,Z);return q[2]>.3?okAo(q[0],q[1]):!!(gapOK&&gapOK(X,Z));};   /* MAP3: ตรวจด้วยพิกัดผังเดิมของย่าน */
 H.life=K.MAP3.life(st,{spots:LIFE,who:()=>{const C=window.G&&window.G.SC.hub;return C&&C.st===st&&C.view=='walk'?C.actors.player:null;}});
 H.p3c=K.P3.later({st,sets:['prop2','far','anim'],lodOf:{far:'lo'},/* ฉากไกลหมอกลง ใช้ชุด lo ทุกระดับ — ลด ~40k สามเหลี่ยม */build:(PK,mode)=>{const night=!!st.night,lo=mode=='lo',P=K.P3,g=new T.Group();g.name='p3c';s.add(g);
   const sg=new T.Group();sg.name='p3cs';g.add(sg);N2S.forEach(q=>P.put(sg,PK.prop2,q[0],q[1],q[2],q[3],q[4],q[5],{night}));GLW.forEach(q=>K.glow(sg,q[0],q[1],q[2],1.6,0xffb460,night?.9:.5));K.bake(sg);
   Object.keys(N2I).forEach(n=>P.inst(g,PK.prop2,n,N2I[n],{night}));
   const dg=new T.Group();dg.name='p3cd';dg.userData.lodHide=2;dg.visible=P.lv()<2;g.add(dg);Object.keys(N2D).forEach(n=>P.inst(dg,PK.prop2,n,N2D[n],{night,noShadow:n=='cabbage'}));
   const fg=new T.Group();fg.name='p3cf';s.add(fg);/* ฉากไกล แยกจาก p3c เพื่อไม่ถูก K.cut จาง (CUTG ใส่ 'p3c' ได้) */
   Object.keys(FARI).forEach(n=>{const L=lo?FARI[n].filter((q,i)=>i%2==0):FARI[n],land=n=='far_grove'||n=='far_hamlet',nr=land?L.filter(q=>Math.hypot(q[0],q[2])<46*KR):[],fr=land?L.filter(q=>Math.hypot(q[0],q[2])>=46*KR):L;
     if(nr.length)P.inst(fg,PK.far,n,nr,{night,far:3,noShadow:true});if(fr.length)P.inst(fg,PK.far,n,fr,{night,far:land?4:3.3,noShadow:true});});
   /* เงาโคนดงไม้/หมู่เรือนไกล (1 draw) — ให้เห็นว่าตั้งบนพื้น ไม่ลอยเหนือชั้นเขาที่จางเป็นฟ้า */
   {const L=[].concat(FARI.far_grove||[],FARI.far_hamlet||[]).filter((q,i)=>!lo||i%2==0),bi=P.blobIM(fg,L.length),d0=new T.Object3D();bi.material.opacity=1;bi.material.color.set(0x7a8a6a);bi.name='p3blobf';
    L.forEach((q,i)=>{const sc=q[4],r=Math.hypot(q[0],q[2]);d0.position.set(q[0],H.h(q[0],q[2])+.45,q[2]);d0.scale.set(17*sc,1,17*sc);d0.rotation.y=-q[3];d0.updateMatrix();bi.setMatrixAt(i,d0.matrix);});bi.instanceMatrix.needsUpdate=true;}
   const bl=P.blobIM(g,ANI.length),bd=P.blobIM(dg,ANI.length),AL=ANI.map((q,i)=>{const big=q.n=='buffalo',A=P.animal(q.det?dg:g,PK.anim,q.n,{st,x:q.x,y:Math.max(big?-9:0,H.h(q.x,q.z)),z:q.z,ry:q.ry,s:q.s||1,clip:q.clip,t:i*.9});
     return A&&P.roam(A,{home:[q.x,q.z],r:q.r,speed:big?.42:.5,walkScale:big?.55:.8,hf:(x,z)=>Math.max(big?-9:0,H.h(x,z)),ok:big?((x,z)=>H.h(x,z)>-.1):okA,graze:big?.75:.6,seed:31+i*7,blob:{im:q.det?bd:bl,i,s:big?2.1*(q.s||1):.5}});});
   dropAll(OLD);dropAll(OLDD);H.p3cMode=mode;H.animals=AL;
   return ()=>{AL.forEach(A=>A&&A.kill());dropAll(g);dropAll(fg);};}});
 return R;};
/* ตำแหน่งจุดสำคัญ (ใช้วางหมุด HTML) */
{const m3=(p,y)=>{const m=MV(p[0],p[1]);return [m[0],y,m[1]];};
H.spots=()=>({south2:m3(PS[1],3.9),station:[pol(90,11.6)[0],5.2,pol(90,11.6)[1]],ticket:[pol(112,9.9)[0],2.6,pol(112,9.9)[1]],marble:[.3,1.1,2.9],
 north:m3(PN,5.2),isan:m3(PI,5.4),central:m3(PC,6),south:m3(PST,4.2),market:m3(pol(214,9.5),2.6)});}
})();
