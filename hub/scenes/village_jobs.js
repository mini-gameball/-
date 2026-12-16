/* จุดทำอาชีพภาคอีสานในหมู่บ้าน "บ้านหนองบัว" (CAREERS B2 · 10 ธ.ค. 2026) — window.JOBB.isan · โหลดโดย village.js หลัง village_market.js ก่อน VB.build (G.L.script)
   ฉาก/จุดยึด/ทางเดิน/ตัวชนเท่านั้น — ไม่มีตรรกะเกม ไม่ต่อ API เงิน (B0 ล็อกแล้ว · หน้าจออาชีพ = B1 · มินิเกม = B3–B5 · ทอยเส้น = B8)
   จุด 5 แห่ง (พิกัดโลก MAP3 · ห่างจุดหลักเดิม/กันเอง ≥ 8.1 ม. = ระยะจุดหลักที่ใกล้สุดของหมู่บ้านหลัง MAP3 · §22):
     fish   ท่าน้ำหาปลา ฝั่งตะวันออกของหนอง: ท่าน้ำไม้ (เดินขึ้นได้ · VB.ok เปิดเฉพาะพื้นท่า) · ยอ (คันโยกบนง่ามไม้ริมฝั่งเหนือ) · เบ็ดราว 6 หลักริมกกฝั่งใต้ · ไซ · ข้อง · เรือพายลำเล็กผูกท่า · ตอไม้ · คันเบ็ด+ทุ่น
     weave  ใต้ถุนเล้าข้าวหลังบ้านยาย (มุมหลังบ้านด้านตะวันออก): กี่ทอผ้า + ผ้ามัดหมี่ที่ทอค้าง + ม้านั่ง · ช่องกี่ตัวที่สอง (ว่าง · ของเก็บ) · หม้อย้อมคราม 3 ใบ + ราวตากด้ายมัดหมี่ (ผู้ใหญ่ย้อม)
     cook   แผงส้มตำของหลาน (village_market.js VMK.J · ลานหน้าตลาด) · tailor ร้านตัดชุด (แผง 'cloth' ในตลาด · VMK.S) — จุดยึดจาก VMK.JA
     toss   ลานทอยเส้นข้างเล้าไก่ (ลานดินอัดระหว่างทางท้ายตลาดกับทางไปทุ่ง): เส้นขีดบนดิน · ขีดยืน · ฝาจีบเรียบ 4 สี (ไม่มีโลโก้) · หิน · ไม้วัด · ขอนนั่งดู → เป็นทางเข้าเกมแยก (B8)
            B8d r2 (15 ธ.ค.): ลาน = ลานดินหน้าโรงเรียนประถมเล็กๆ (SCH: อาคารเรียนชั้นเดียว พื้นปูนยก ผนังไม้ หลังคากระเบื้อง · เสาธงเปล่า ไม่มีธง/ตรา · ม้านั่ง · จักรยาน · รองเท้าแตะเด็ก) · เส้นชอล์กขาว
            ป้ายไม้ 2 ป้าย (IS.signs): "ลานดีดลูกแก้ว" ข้างลานดินใต้จามจุรี · "ลานทอยเส้น · โรงเรียน" ปากลานข้างทางลูกรัง — ตัวอักษร = CanvasTexture เดียว (512×256) ทั้งสองป้าย = +1 draw +1 texture · ที่เหลือ atlas เดิม (bake · ไม่เพิ่ม draw)
   ของทั้งหมด = atlas เดิม (K.b2/c2/s2/GB2/roof2 → K.bake รวมเข้ากลุ่ม vil (หลัก) / detail (ซ่อนที่ระดับต่ำ) → ไม่เพิ่ม draw call) + instance ชุดที่หมู่บ้านใช้อยู่แล้ว (โอ่ง ตะกร้า กระสอบ หิน ถัง)
   ไม่มีโลโก้ ยันต์ พระ สัญลักษณ์ศาสนา ลายนาค emoji · ลายผ้า = เรขาคณิต (ข้าวหลามตัด/ตาราง) จากสีจุดยอด · ปลาไม่มีเลือด · เด็กไม่ใช้ไฟ/มีด (ไม่มีเตา/มีดในฉาก)
   สวิตช์: IS.on(k) = G.job.on(k,'isan') (B1 ทำ · k = fish|weave|cook|tailor|toss) หรือ ?jobs=1 (รุ่น -dev เท่านั้น) · ปิด = ของประกอบเงียบๆ ไม่มีหมุด/ปุ่ม/ข้อความ
   ถึงจุด (เปิดอยู่): IS.arrive(k) → document 'job-spot' {r,k,a} + G.job.spot(k,a,'isan') ถ้ามี (ไม่มี = toast สั้น "เร็วๆ นี้") · สวิตช์เปลี่ยนทีหลัง → document 'job-avail' (หรือ 'h2-avail') = หมุดหมู่บ้านวาดใหม่
   ใช้ (village_build.js): JB.build({G,D,ins,ins2,put2,gy}) หลัง VMK.build ก่อน K.bake · JB.ground/pk (สีพื้น) · JB.clear (กันหญ้า/หิน/พุ่มสุ่มทับจุด) · JB.pier (พื้นท่าน้ำเดินได้)
   จุดยึด: JB.A = {fish:{pier,stand,cast,yo,lines[6],boat,trap,creel}, weave:{loom[2],dye,hong,shed,tailor}, cook:{stall,vendor,stand,counter,mortar,queue[4]}, tailor:{…}, toss:{yard,line,throw,kids[2],stand}}
   ry = ทิศที่หันแบบ rotation.y ของตัวละคร (หันไป (sin ry, cos ry))
   V3D (16 ธ.ค.): IS.rig = {yo:{L,N,pv,tip,butt,ax,u}, loom:[{beater,shuttle,bz,bp,hw,s0}]} ชิ้นที่มินิเกมในฉาก (scenes/village_jmg3.js) ขยับ — ภาพนิ่งเหมือนเดิม ยกเว้นกี่ (ฟืมย้ายมาใกล้ม้านั่ง = กี่กระตุก) */
(function(){
'use strict';
if(!window.K||!window.THREE)return;
const T=THREE,PI=Math.PI,R90=PI/2;
const JB=window.JOBB=window.JOBB||{};
const IS=JB.isan={r:'isan',ver:1};
const CL=()=>K.CELL2,lin=h=>{const c=new T.Color(h);return [c.r,c.g,c.b];},f3=v=>+(+v).toFixed(3);
const BAM=0xc8b06c,WD=0x6e4e34,WDL=0x8a6a48,INDIGO=0x2e3f7a,CREAM=0xece0c0;
/* ---------- ผัง (พิกัดโลก) ---------- */
const PD=window.VB&&VB.M?VB.M(-3.6,8.6,'pond'):[-12,23.8];   /* กลางหนอง = จุดเดียวกับ VB.ok / น้ำ */
const ZP=PD[1]-.9,PX0=PD[0]+.75,PX1=PD[0]+3.75,TOP=.03;      /* แนวท่าน้ำ (แกน x) · พื้นท่าเดินได้ x PX0..PX1 · z ZP±.5 · ผิวพื้นท่า y */
const SH={x:-2.55,z:-9.95,w:2.8,d:2.0,fl:2.3};               /* เล้าข้าวหลังบ้านยาย: กลาง · กว้าง(x) · ลึก(z) · พื้นยกสูง */
const LM=[{x:-3.25,z:-9.95,ry:0},{x:-1.85,z:-9.95,ry:0}];     /* กี่ 2 ช่อง (ช่องที่ 2 = ว่าง ใช้เมื่อมีกี่ตัวที่สอง) · หน้ากี่ (ฝั่งคนทอ) = +z */
const TY={x:12.6,z:-11.0,w:4.4,d:3.2,lx:11.2,tx:14.2};       /* ลานทอยเส้น · เส้นเป้า x=lx · ขีดยืน x=tx (ทอยไปทาง -x) */
const SCH={x:9.7,z:-14.75,w:5.2,d:1.9,fp:[10.0,-12.7]};     /* B8d r2: โรงเรียน (กลางพื้นปูน · หน้าอาคาร = +z หันหาลาน) · fp = เสาธง (นอกแนวทอย) */
const SGN=[{x:3.2,z:7.6,ry:.2,row:0},{x:15.0,z:-8.4,ry:.2,row:1}];   /* B8d r2: ป้ายไม้ ลานดีดลูกแก้ว (ลานจามจุรี) · ลานทอยเส้น · โรงเรียน (ปากลานข้างทาง) · ry = หันหน้าไป (sin ry, cos ry) */
IS.SPOT={
 fish:{to:[PD[0]+1.5,ZP],face:[PD[0]-.25,PD[1]+.75],pin:[PD[0]+2.2,2.2,ZP],icon:'fish',th:'ท่าน้ำหาปลา',en:'Fishing pier'},
 weave:{to:[LM[0].x,-8.25],face:[LM[0].x,-9.6],pin:[SH.x,5.0,SH.z],icon:'shuttle',th:'กี่ทอผ้าใต้ถุน',en:'Loom'},
 cook:{to:null,face:null,pin:null,icon:'papaya',th:'แผงส้มตำ',en:'Som tam stall'},
 tailor:{to:null,face:null,pin:null,icon:'shirt',th:'ร้านตัดชุด',en:'Tailor'},
 toss:{to:[TY.tx+.75,TY.z-.55],face:[TY.lx,TY.z],pin:[11.0,2.4,-12.6],icon:'kids',th:'ลานทอยเส้น · โรงเรียน',en:'Line toss · school yard'}};   /* B8d r2: หมุดอยู่ลานโรงเรียน (ระหว่างอาคารกับแนวทอย) */
IS.KEYS=['fish','weave','cook','tailor','toss'];
/* ทางเดินแยกเข้าจุด (ต่อจากทางลูกรังเดิม VB.PATHS · สีพื้นเท่านั้น — ไม่แตะ VB.PATHS เพื่อให้ของสุ่มเดิมของหมู่บ้านอยู่ที่เดิม) */
IS.PATHS=[[[[-2.8,21.6],[-5.4,22.25],[-8.1,22.85]],1.0],[[[.68,-8.35],[-1.2,-8.3],[-3.0,-8.25]],1.0],[[[12.25,13.4],[14.4,15.2],[15.6,16.1]],1.0]];
const PTK=K.MAP3?K.MAP3.paths(IS.PATHS):null;
IS.pk=(x,z)=>PTK?PTK.k(x,z):0;
/* เขตจุด (กันของสุ่ม/หญ้าทับ + สีพื้นดินอัด g) — e = วงรี [cx,cz,rx,rz] · r = กรอบ [x0,z0,x1,z1] */
const ZN=IS.ZN=[{e:[-3.55,-9.75,3.9,2.2],g:1},{e:[TY.x,TY.z,3.0,2.25],g:2},{r:[SCH.x-SCH.w/2-.6,SCH.z-1.25,SCH.x+SCH.w/2+.2,SCH.fp[1]+.5],g:2},...SGN.map(q=>({e:[q.x,q.z,1.5,.5]})),   /* B8d r2: ลานโรงเรียน + ที่ตั้งป้าย */{e:[16.9,16.3,3.3,2.3],g:1},
 {r:[PX0-.15,ZP-.75,PX1+.5,ZP+.75]},{e:[13.75,-7.8,.55,.55]},{r:[PD[0]-.4,ZP+.45,PD[0]+2.7,ZP+1.45]},{e:[PX1+.35,ZP-.35,1.6,1.45],g:1},{e:[PD[0]-.45,PD[1]-3.45,1.35,1.3]}];
const inZ=(q,x,z,m)=>{if(q.e){const a=(x-q.e[0])/(q.e[2]+m),b=(z-q.e[1])/(q.e[3]+m);return a*a+b*b;}const r=q.r;return x>r[0]-m&&x<r[2]+m&&z>r[1]-m&&z<r[3]+m?0:9;};
IS.clear=(x,z,m)=>{m=m||0;for(const q of ZN)if(inZ(q,x,z,m)<1)return true;return PTK?PTK.dist(x,z)<m+.15:false;};
/* สีพื้น: ดินอัดแดง (ลานบ้าน/แผง) · ลานทอยเส้นฝุ่นอ่อนกว่า · เรียกจาก K.ground ของ village_build */
IS.ground=(X,Z,c,sh)=>{let w=0,g=1;for(const q of ZN){if(!q.g)continue;const v=inZ(q,X,Z,0);if(v<1.5){const k=K.ss(1.45,.75,v);if(k>w){w=k;g=q.g;}}}if(w<=0)return c;
 const n=K.noise(X*1.3+3,Z*1.3+1),n2=K.noise(X*4.1+5,Z*4.1+9);let e=g==2?K.mix(0xb88a5c,0xa47650,n):K.mix(0x9a6440,0x86543a,n);e=K.mix(e,g==2?0xc8a070:0xb08058,K.ss(.6,.8,n2)*.35);
 e=new T.Color(e).multiplyScalar(sh).getHex();return K.mix(c,e,w*.86);};
/* พื้นท่าน้ำเดินได้ (VB.ok เรียก) — ไม่ถึงกลางหนอง */
IS.pier=(x,z)=>x>=PX0&&x<=PX1&&Math.abs(z-ZP)<=.5;
/* ---------- สวิตช์ / ข้อความ / ถึงจุด ---------- */
IS.on=k=>{const G=window.G;if(!G)return false;try{if(G.q&&G.q('jobs')=='1')return true;if(G.job&&typeof G.job.on=='function')return !!G.job.on(k,'isan');}catch(e){}return false;};
IS.any=()=>IS.KEYS.some(IS.on);
IS.name=k=>{const G=window.G,s=IS.SPOT[k],key='job.spot.'+k,D=G&&G.STR&&G.STR.D;if(D&&D[key])return G.T(key);return G&&G.lang&&G.lang()=='en'?s.en:s.th;};
IS.arrive=k=>{const G=window.G,a=IS.A&&IS.A[k];try{document.dispatchEvent(new CustomEvent('job-spot',{detail:{r:'isan',k,a}}));}catch(e){}
 if(G&&G.job&&typeof G.job.spot=='function'){G.job.spot(k,a,'isan');return true;}
 if(G&&G.toast)G.toast('<b>'+IS.name(k)+'</b> · '+(G.lang&&G.lang()=='en'?'opening soon':'เร็วๆ นี้'),1800,IS.SPOT[k].icon);return false;};
/* ---------- ตัวช่วยรูปทรง (atlas) ---------- */
const V0=new T.Vector3(),V1=new T.Vector3();
const rod=(p,a,b,r,hex,cell,seg,o)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz)||1e-3,m=K.c2(r,r,L,hex,cell==null?CL().bark:cell,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,p,seg||5,Object.assign({lo:.8,hi:1},o||{}));
 m.quaternion.setFromUnitVectors(V0.set(0,1,0),V1.set(dx/L,dy/L,dz/L));return m;};
const grp=(p,x,y,z,ry)=>{const g=new T.Group();g.position.set(x,y||0,z);g.rotation.y=ry||0;p.add(g);return g;};
const bez=(a,c,b,t)=>[0,1,2].map(i=>(1-t)*(1-t)*a[i]+2*t*(1-t)*c[i]+t*t*b[i]);
const curve=(p,a,c,b,n,r,hex,cell)=>{let q=a;for(let i=1;i<=n;i++){const w=bez(a,c,b,i/n);rod(p,q,w,r,hex,cell,4,{ns:1});q=w;}};
/* V3D: กลุ่มชิ้นที่มินิเกมขยับ (ไม่รวมกับก้อนใหญ่ของฉาก · K.bake ของมันเอง = 1 draw/ก้อน · ไม่ทอดเงาเพราะแผนที่เงาไม่อัปเดตทุกเฟรม) */
const rel=(a,o)=>[a[0]-o[0],a[1]-o[1],a[2]-o[2]];
const kg=(p,name,o)=>{const g=grp(p,o[0],o[1],o[2],0);g.name=name;g.userData.keep=true;return g;};
const bk=g=>{K.bake(g).forEach(m=>{m.castShadow=false;});g.traverse(m=>{if(m.isMesh)m.castShadow=false;});return g;};
const torus=(p,R,r,hex,x,y,z,sx,sy,sz,ry)=>{const g=K.vgrad2(K.setCell2(new T.TorusGeometry(R,r,5,12),CL().weave,.1,.5,.1,.5),.7,1.06),m=K.m(g,K.A2(hex),x,y,z,p);m.scale.set(sx,sy,sz);m.rotation.y=ry||0;m.castShadow=false;return m;};
/* ผืนลายเรขาคณิต (ข้าวหลามตัดมัดหมี่) จากสีจุดยอด: ระนาบ u (ซ้าย-ขวา) × v (ตามยาว) · P(u,v) → [x,y,z] */
const weaveCloth=(b,P,nu,nv,C,o)=>{o=o||{};const L=C.map(lin),cell=9,uv=[.5,.5];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u0=i/nu,u1=(i+1)/nu,v0=j/nv,v1=(j+1)/nv,cu=(i+.5)/nu,cv=(j+.5)/nv;
  let k=0;if(o.kind=='stripe')k=j%4==0?1:j%4==2?2:0;else{const du=Math.abs(((cu*o.rep)%1)-.5),dv=Math.abs(((cv*o.rep*(o.asp||1))%1)-.5),d=du+dv;k=d<.1?2:d<.21?1:d>.43?3:0;}
  const col=L[Math.min(k,L.length-1)],A=P(u0,v0),B=P(u1,v0),Cc=P(u1,v1),Dd=P(u0,v1);b.tri(A,B,Cc,cell,uv,uv,uv,[col,col,col]);b.tri(A,Cc,Dd,cell,uv,uv,uv,[col,col,col]);}};
/* ---------- กี่ทอผ้า (พิกัดท้องถิ่น: หน้า/คนทอ = +z · กว้าง x 1.15 · ยาว z 1.9 · สูง 1.65) — IS.mk.loom ให้ B5 สร้างกี่ตัวที่สองที่จุดยึดเดียวกันได้ ---------- */
/* V3D (16 ธ.ค. · มินิเกมทอผ้า W2): กี่กระตุกพื้นบ้าน — ฟืมแขวนที่ z=BZ ใกล้คนทอ (เดิม -.06 ไกลเกินแขนเด็ก) แกว่งเข้าหาตัวตอนกระทบ · กระสวยวิ่งบนรางล่างของฟืมระหว่างกล่องสองข้าง
   ฟืม (+กล่องกระสวย) และกระสวย = กลุ่มเก็บแยก (keep · 1 draw ต่อก้อน · ไม่ทอดเงา) → g.userData.rig = {beater, shuttle, bz, bp} ให้ scenes/village_jmg3.js ขยับ · ตะกอย้ายตามไปหลังฟืม · ผืนที่ทอแล้ว = BZ → ไม้รับหน้าผ้า */
const loom=(p,d,x,z,ry,o)=>{o=o||{};const g=grp(p,x,0,z,ry),gd=d===p?g:grp(d,x,0,z,ry),hw=.55,hz=.92,H=1.65,wd=WD,BZ=.52,BP=H-.06;
 [[-hw,-hz],[hw,-hz],[-hw,hz],[hw,hz]].forEach(q=>K.b2(.075,H,.075,wd,CL().plankV,q[0],H/2,q[1],g,{lo:.6,hi:1}));
 for(const sx of[-hw,hw])K.b2(.07,.07,2*hz+.1,wd,CL().plankH,sx,H-.03,0,g,{lo:.8,hi:1});
 for(const zz of[-hz,.19,BZ,hz])K.b2(2*hw+.1,.07,.07,wd,CL().plankH,0,H-.03,zz,g,{lo:.8,hi:1});
 for(const sx of[-hw,hw])K.b2(.06,.06,2*hz,0x5a3e28,CL().plankH,sx,.32,0,g,{lo:.7,hi:.9});   /* คานล่าง */
 K.b2(2*hw+.06,.08,.09,WDL,CL().plankH,0,.72,.8,g,{lo:.75,hi:1});                          /* ไม้รับหน้าผ้า */
 K.c2(.065,.065,2*hw+.04,0x7a5a3c,CL().plankV,0,.8,-.84,g,8,{rz:R90});K.c2(.085,.085,2*hw-.16,CREAM,CL().weave,0,.8,-.84,g,10,{rz:R90,u0:.1,u1:.5});   /* ไม้ม้วนด้ายยืน + ด้ายพัน */
 K.c2(.07,.07,2*hw-.12,0x8a3040,CL().weave,0,.5,.74,g,10,{rz:R90,u0:.1,u1:.5});              /* ผ้าที่ทอแล้วม้วนใต้หน้าผ้า */
 const b=K.GB2(),bw=hw-.08;
 /* ด้ายยืน (ไม้ม้วนหลัง → ฟืม) · ผืนที่ทอค้าง (ฟืม → ไม้รับหน้าผ้า) ลายข้าวหลามตัดมัดหมี่ */
 weaveCloth(b,(u,v)=>[-bw+2*bw*u,.88-.12*v,-.84+(BZ+.84)*v],14,3,[CREAM,INDIGO,0xb8342c],{kind:'stripe'});
 weaveCloth(b,(u,v)=>[-bw+2*bw*u,.762,BZ+.03+(.77-BZ)*v],24,7,o.cols||[INDIGO,CREAM,0xd8a838,0x8a3040],{rep:4,asp:.85*(.77-BZ)/.8});
 b.mesh(0xffffff,g);
 /* ตะกอ 2 ชุด + เชือกแขวน (หลังฟืม) · ฟืมแขวน + กล่องกระสวย (กลุ่มแกว่ง) · ไม้เหยียบ 2 · ม้านั่ง · กระสวยในกล่องซ้าย */
 for(const zz of[.26,.12]){K.b2(2*hw-.1,.03,.03,0x6a4c34,CL().plankH,0,1.05,zz,g);K.b2(2*hw-.1,.03,.03,0x6a4c34,CL().plankH,0,.6,zz,g);K.b2(2*hw-.14,.42,.008,CREAM,CL().weave,0,.83,zz,g,{lo:.8,hi:1.05});}
 for(const sx of[-.42,.42])rod(g,[sx,H-.06,.19],[sx,1.07,.19],.006,0x8a7a5a,CL().white,4,{ns:1});
 const RB=kg(g,'jb_beater',[0,BP,BZ]),y=v=>v-BP;
 K.b2(2*hw-.06,.04,.05,0x5a3e28,CL().plankH,0,y(.98),0,RB);K.b2(2*hw+.02,.035,.09,0x5a3e28,CL().plankH,0,y(.66),0,RB);K.b2(2*hw-.1,.28,.012,0x7a6448,CL().weave,0,y(.82),0,RB,{lo:.6,hi:.9});
 for(const sx of[-1,1]){K.b2(.1,.06,.09,0x4e3622,CL().plankH,sx*(hw-.04),y(.71),0,RB);rod(RB,[sx*.42,0,0],[sx*.42,y(1.0),0],.006,0x8a7a5a,CL().white,4,{ns:1});}
 const SHG=kg(g,'jb_shuttle',[-(hw-.07),.705,BZ]);{const m=K.s2(.03,0x8a5a34,0,0,0,SHG,8,5,{lo:.7,hi:1.1});m.scale.set(4.2,1,1.2);K.c2(.016,.016,.08,0xd8a838,CL().weave,0,.01,0,SHG,6,{rz:R90});}
 bk(RB);bk(SHG);g.userData.rig={beater:RB,shuttle:SHG,bz:BZ,bp:BP,hw,s0:[-(hw-.07),.705,BZ]};
 for(const sx of[-.14,.14])K.b2(.07,.04,.85,WDL,CL().plankH,sx,.06,.15,g,{rx:-.08});
 K.b2(1.0,.05,.28,WDL,CL().plankH,0,.48,1.13,g,{lo:.75,hi:1});for(const sx of[-.42,.42])K.b2(.06,.46,.22,wd,CL().plankV,sx,.23,1.13,g);
  if(o.seatHint)K.b2(.4,.04,.28,0x8a3040,CL().weave,0,.51,1.13,gd);   /* เบาะผ้าบนม้านั่ง */
 return g;};
IS.mk={loom:(p,a,o)=>loom(p,p,a.x,a.z,a.ry||0,o)};
/* ---------- หนอง: ท่าน้ำ ยอ เบ็ดราว ไซ ข้อง เรือ ตอไม้ คันเบ็ด ---------- */
const buildFish=(o,nav,A)=>{const G=o.G,D=o.D,x0=PX0-.45,x1=PX1+.1,n=Math.round((x1-x0)/.2);
 for(let i=0;i<n;i++){const x=x0+(i+.5)*(x1-x0)/n,h=K.h2(i,7);K.b2((x1-x0)/n-.025,.05,1.12+(h-.5)*.08,[0x8a6a48,0x7a5a3c,0x94744e][i%3],CL().plankV,x,TOP-.025,ZP+(h-.5)*.05,G,{lo:.72,hi:1,ry:(h-.5)*.06});}
 for(const sz of[-.42,.42])K.b2(x1-x0,.07,.07,0x5e4630,CL().bark,(x0+x1)/2,TOP-.085,ZP+sz,G,{lo:.65,hi:.9});
 for(let i=0;i<4;i++){const x=x0+.15+i*(PX0+2.2-x0)/3;for(const sz of[-.52,.52])K.c2(.055,.065,1.0,0x5a4030,CL().bark,x,TOP-.52,ZP+sz,G,6,{lo:.5,hi:.9});}
 for(const sz of[-.52,.52]){K.c2(.05,.058,.62,0x6a4c34,CL().bark,x0+.08,TOP+.2,ZP+sz,G,6,{lo:.6,hi:1});nav.push({c:[x0+.08,ZP+sz,.07],tag:'jb_fish'});}
 /* เรือพายลำเล็กผูกท่า (ลอยน้ำ) */
 {const bx=PD[0]+1.05,bz=ZP+.95,g=grp(G,bx,-.12,bz,.06),b=K.GB2(),Lb=2.3,B=.56,Hh=.26,ns=8,sec=t=>({w:B/2*Math.pow(Math.max(0,Math.sin(PI*t)),.55)+.006,h:Hh*(.78+.22*Math.pow(Math.abs(2*t-1),2)),x:-Lb/2+Lb*t});
  for(let i=0;i<ns;i++){const a=sec(i/ns),c=sec((i+1)/ns);for(const sd of[-1,1]){b.quad([a.x,0,sd*a.w],[c.x,0,sd*c.w],[c.x,-c.h*.7,sd*c.w*.72],[a.x,-a.h*.7,sd*a.w*.72],CL().plankH,.95);b.quad([a.x,-a.h*.7,sd*a.w*.72],[c.x,-c.h*.7,sd*c.w*.72],[c.x,-c.h,0],[a.x,-a.h,0],CL().plankH,.72);}
   b.quad([a.x,-a.h*.55,-a.w*.6],[c.x,-c.h*.55,-c.w*.6],[c.x,-c.h*.55,c.w*.6],[a.x,-a.h*.55,a.w*.6],CL().plankH,.58);}
  b.mesh(0x7a5638,g);for(const xx of[.25,-.45])K.b2(.08,.035,B*.86,0x5a3e28,CL().plankH,xx,-.05,0,g);
  rod(g,[-.75,-.04,.09],[.55,.02,-.05],.017,0xa07a4c,CL().plankV);K.b2(.3,.012,.1,0xa07a4c,CL().plankV,.68,.02,-.065,g,{ry:.1});
  rod(G,[bx-Lb/2+.12,-.1,bz-.04],[x0+.08,TOP+.35,ZP+.52],.008,0xb8a878,CL().white,4,{ns:1});
  A.boat=[f3(bx),f3(bz),f3(-R90+.06)];}
 /* ยอ: ง่ามไม้ริมฝั่งเหนือ + คันโยกไม้ไผ่ + เชือก + โครงไม้ไผ่โค้งสี่แฉก + ตาข่าย (ยกพ้นน้ำ) */
 {const PV=[PD[0]-.55,1.25,PD[1]-2.85],NC=[PD[0]-.92,PD[1]-.6],dx=NC[0]-PV[0],dz=NC[1]-PV[2],dH=Math.hypot(dx,dz),ux=dx/dH,uz=dz/dH,TIP=[NC[0],2.35,NC[1]],k=(TIP[1]-PV[1])/dH,BT=[PV[0]-ux*1.2,PV[1]-k*1.2,PV[2]-uz*1.2];
  K.c2(.05,.06,PV[1],0x6a4c34,CL().bark,PV[0],PV[1]/2,PV[2],G,6);for(const s of[-1,1])rod(G,[PV[0],PV[1]-.05,PV[2]],[PV[0]+uz*s*.12,PV[1]+.18,PV[2]-ux*s*.12],.025,0x6a4c34);
  /* V3D (16 ธ.ค.): คันโยก (หมุนรอบง่าม PV) + ยอ (แขวนที่ปลายคัน) = กลุ่มเก็บแยก (keep) 2 ก้อน → มินิเกมยกยอ (scenes/village_jmg3.js) ขยับได้ · ไม่ทอดเงา (เงาคงที่) */
  const YL=kg(G,'jb_yoL',PV),YN=kg(G,'jb_yoN',TIP),r0=a=>rel(a,PV),r1=a=>rel(a,TIP);
  rod(YL,r0(BT),r0(TIP),.035,BAM,CL().bark,6);rod(YL,r0(BT),r0([BT[0],BT[1]-.25,BT[2]]),.01,0xb8a878,CL().white,4,{ns:1});
  const HB=[NC[0],1.85,NC[1]],r=.62,C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(q=>[NC[0]+q[0]*r,.16,NC[1]+q[1]*r]);rod(YN,r1(TIP),r1(HB),.008,0xb8a878,CL().white,4,{ns:1});
  C.forEach(c=>curve(YN,r1(HB),r1([HB[0]*.3+c[0]*.7,HB[1]+.25,HB[2]*.3+c[2]*.7]),r1(c),5,.014,BAM,CL().bark));
  const ny=(u,v)=>.16-.24*(1-u*u)*(1-v*v);for(let i=0;i<=4;i++){const t=-1+i/2;let qa=null,qb=null;for(let j=0;j<=4;j++){const s=-1+j/2,a=[NC[0]+t*r,ny(t,s),NC[1]+s*r],b2=[NC[0]+s*r,ny(s,t),NC[1]+t*r];if(qa){rod(YN,r1(qa),r1(a),.005,0x3a3428,CL().white,3,{ns:1});rod(YN,r1(qb),r1(b2),.005,0x3a3428,CL().white,3,{ns:1});}qa=a;qb=b2;}}
  bk(YL);bk(YN);IS.rig.yo={L:YL,N:YN,pv:PV.slice(),tip:TIP.slice(),butt:BT.slice(),ax:[uz,0,-ux],u:[ux,uz]};
  nav.push({c:[PV[0],PV[2],.1],tag:'jb_fish'});const st=[BT[0]-ux*.35,BT[2]-uz*.35];
  A.yo={pivot:PV.map(f3),tip:TIP.map(f3),butt:BT.map(f3),net:[f3(NC[0]),f3(NC[1])],r,stand:[f3(st[0]),f3(st[1]),f3(Math.atan2(ux,uz))]};}
 /* เบ็ดราว 6 หลักริมกกฝั่งใต้ (สายลงน้ำ + ทุ่นเล็ก) */
 A.lines=[];[30,43,56,69,82,95].forEach((deg,i)=>{const a=deg*PI/180,cx=Math.cos(a),sz=Math.sin(a),sx=PD[0]+2.62*cx,szz=PD[1]+2.12*sz,tip=[sx-.22*cx,.78+K.h2(i,3)*.12,szz-.18*sz],w=[PD[0]+1.55*cx,-.27,PD[1]+1.25*sz];
  rod(D,[sx,-.12,szz],tip,.016,BAM,CL().bark,4);rod(D,tip,w,.004,0x2a2620,CL().white,3,{ns:1});K.s2(.026,i%2?0xd8352a:0xf2ece0,w[0],w[1]+.02,w[2],D,5,4);A.lines.push({stake:[f3(sx),f3(szz)],tip:tip.map(f3),water:[f3(w[0]),f3(w[2])]});});
 /* ไซ (ดักปลา) ริมน้ำฝั่งเหนือของท่า · ข้อง (ใส่ปลา) โคนท่า · ตอไม้ + กระด้งปลาตากแห้ง · คันเบ็ดไม้ไผ่ 2 คันพิงหลัก + สาย + ทุ่น · ถังเหยื่อ */
 {const tx=PD[0]+2.1,tz=ZP-.62,g=grp(G,tx,.08,tz,-.5);K.c2(.03,.17,.72,0xc2a468,CL().weave,0,0,0,g,10,{rz:R90,lo:.7,hi:1.05});K.c2(.18,.18,.04,0x9a8448,CL().weave,-.36,0,0,g,10,{rz:R90});K.c2(.1,.05,.18,0xb09058,CL().weave,-.28,0,0,g,8,{rz:-R90});
  A.trap=[f3(tx),f3(tz)];}
 {const cx=PX1-.25,cz=ZP+.85;K.c2(.12,.1,.22,0xc2a468,CL().weave,cx,.11,cz,G,10,{lo:.65,hi:1.05});K.c2(.07,.125,.08,0xb89a5a,CL().weave,cx,.26,cz,G,10);K.c2(.05,.065,.08,0xc2a468,CL().weave,cx,.34,cz,G,8);K.c2(.058,.058,.02,0x9a8448,null,cx,.385,cz,G,8);
  rod(G,[cx-.08,.3,cz],[cx+.08,.3,cz],.008,0x8a6a40,CL().white,4,{ns:1});nav.push({c:[cx,cz,.16],tag:'jb_fish'});A.creel=[f3(cx),f3(cz)];o.ins('bucket',cx+.42,0,cz-.12,.6,1.1,1);}
 {const sx=PX1+.75,sz=ZP-1.25;K.c2(.21,.26,.42,0x6a4a32,CL().bark,sx,.21,sz,G,9,{lo:.6,hi:.95});K.c2(.205,.205,.02,0xc8a070,CL().plankH,sx,.425,sz,G,9,{lo:1,hi:1});nav.push({c:[sx,sz,.3],tag:'jb_fish'});
  K.c2(.2,.19,.025,0xc9a868,CL().weave,sx,.45,sz,D,12,{lo:.85,hi:1});for(let i=0;i<4;i++){const a=i*1.6,b=K.GB2(),Lf=lin(i%2?0xa8865a:0x96744c),Dk=lin(0x6e5236),q=[[-.95,0],[-.55,.32],[.15,.36],[.6,.14],[.6,-.14],[.15,-.36],[-.55,-.32]],s=.075,c=Math.cos(a),n=Math.sin(a),P=(u,v)=>[sx+Math.cos(i*1.57+.3)*.09+(u*c-v*n)*s,.466,sz+Math.sin(i*1.57+.3)*.09+(u*n+v*c)*s];
   for(let j=1;j<q.length-1;j++)b.tri(P(...q[0]),P(...q[j]),P(...q[j+1]),9,[.5,.5],[.5,.5],[.5,.5],[Lf,Lf,Lf]);b.tri(P(.55,0),P(1,.36),P(.86,0),9,[.5,.5],[.5,.5],[.5,.5],[Dk,Dk,Dk]);b.tri(P(.55,0),P(.86,0),P(1,-.36),9,[.5,.5],[.5,.5],[.5,.5],[Dk,Dk,Dk]);b.mesh(0xffffff,D);}}
 {const px=PX1+.15,pz=ZP-.72;K.c2(.045,.055,1.1,0x6a4c34,CL().bark,px,.55,pz,G,6);nav.push({c:[px,pz,.12],tag:'jb_fish'});
  [[-.55,-1.15,2.5],[.25,-1.25,2.3]].forEach((q,i)=>{const b=[px+.08*(i?1:-1),.02,pz-.1],t=[px+q[0],q[2],pz+q[1]];rod(G,b,t,.018,BAM,CL().bark,5);const fl=[t[0]-.05,1.0+i*.12,t[2]];rod(D,t,fl,.003,0x2a2620,CL().white,3,{ns:1});K.s2(.028,0xd8352a,fl[0],fl[1],fl[2],D,5,4);K.s2(.02,0xf2ece0,fl[0],fl[1]+.035,fl[2],D,5,4);});}
 A.pier={deck:[f3(PX0),f3(PX1),f3(ZP-.5),f3(ZP+.5)],y:TOP,ry:-R90};A.stand=[f3(IS.SPOT.fish.to[0]),f3(ZP),f3(Math.atan2(IS.SPOT.fish.face[0]-IS.SPOT.fish.to[0],IS.SPOT.fish.face[1]-ZP))];
 A.cast=[f3(PD[0]-.25),-.28,f3(PD[1]+.75)];A.water={c:[f3(PD[0]),f3(PD[1])],rx:2.25,rz:1.8,y:-.28};};
/* ---------- ใต้ถุนเล้าข้าวหลังบ้านยาย: กี่ทอผ้า · หม้อย้อม · ราวตากด้ายมัดหมี่ ---------- */
const buildWeave=(o,nav,A)=>{const G=o.G,D=o.D,S=SH,FL=S.fl,xs=[S.x-1.4,S.x,S.x+1.4],zs=[S.z+1.0,S.z-1.0];
 xs.forEach(x=>zs.forEach(z=>{K.c2(.075,.09,FL,0x5e4a3a,CL().bark,x,FL/2,z,G,7,{lo:.55,hi:.95});K.c2(.13,.13,.1,0xb8b0a0,CL().stone,x,.05,z,G,7);nav.push({c:[x,z,.1],tag:'jb_weave'});}));
 for(const z of zs)K.b2(S.w+.4,.12,.12,0x5a4434,CL().plankH,S.x,FL-.06,z,G,{lo:.7,hi:.95});
 for(let i=0;i<9;i++)K.b2(.33,.06,S.d+.35,[0x7a5a3c,0x86643f,0x6e5236][i%3],CL().plankV,S.x-S.w/2-.1+(i+.5)*(S.w+.2)/9,FL+.03,S.z,G,{lo:.7,hi:1});
 /* ตัวเล้า (ฝาไม้ตีตั้ง) + ประตูบานเล็ก + หลังคาจาก */
 const WH=1.15,y0=FL+.06;K.b2(S.w,WH,.05,0x9a7a52,CL().plankV,S.x,y0+WH/2,S.z+S.d/2-.02,G,{lo:.75,hi:1});K.b2(S.w,WH,.05,0x9a7a52,CL().plankV,S.x,y0+WH/2,S.z-S.d/2+.02,G,{lo:.75,hi:1});
 for(const sx of[-1,1])K.b2(.05,WH,S.d,0x92724c,CL().plankV,S.x+sx*(S.w/2-.02),y0+WH/2,S.z,G,{lo:.75,hi:1});
 K.b2(.6,.75,.03,0x6a4c34,CL().door,S.x+.7,y0+.42,S.z+S.d/2+.01,G,{lo:.8,hi:1});
 K.roof2(G,{kind:'thatch',w:2.9,d:3.6,h:1.05,x:S.x,y:y0+WH,z:S.z,ry:R90,seed:21,n:4,inset:.3,gcell:CL().weave,ghex:0xb59a5a,bhex:0x6e5236,bw:.08});
 /* บันไดพาดฝั่งตะวันออก */
 {const b0=[S.x+.55,0,S.z-S.d/2-.9],t0=[S.x+.55,FL+.1,S.z-S.d/2-.08];for(const dx of[-.2,.2])rod(G,[b0[0]+dx,b0[1],b0[2]],[t0[0]+dx,t0[1],t0[2]],.03,0x8a6a48,CL().bark,5);
  for(let i=1;i<6;i++){const t=i/6,z=b0[2]+(t0[2]-b0[2])*t,y=b0[1]+(t0[1]-b0[1])*t;K.b2(.46,.04,.05,0x8a6a48,CL().plankH,b0[0],y,z,G);}nav.push({line:[[b0[0],b0[2]],[t0[0],t0[2]+.05]],r:.24,tag:'jb_weave'});}
 /* กี่ตัวที่ 1 (ทอค้าง) · ช่องกี่ตัวที่ 2 = ของเก็บใต้ถุน (กระสอบ ตะกร้าหลอดด้าย ไม้ม้วน) */
 IS.rig.loom[0]=loom(G,D,LM[0].x,LM[0].z,LM[0].ry,{seatHint:1}).userData.rig;nav.push({box:[LM[0].x,LM[0].z-.05,.62,.98,0],tag:'jb_loom'},{box:[LM[0].x,LM[0].z+1.13,.52,.16,0],tag:'jb_loom'});
 {const x=LM[1].x,z=LM[1].z;o.ins('sack',x-.25,0,z-.55,.4,1.1,1);o.ins('sack',x+.3,0,z-.7,1.6,1.0,1);o.ins('basket',x+.2,0,z+.35,.3,1.15,1);
  K.c2(.2,.17,.26,0xc2a468,CL().weave,x-.3,.13,z+.25,G,9,{lo:.65,hi:1.05});for(let i=0;i<7;i++){const a=i*.9,r=i?.1:0;K.c2(.025,.025,.14,[INDIGO,0xb8342c,0xd8a838,CREAM][i%4],CL().weave,x-.3+Math.cos(a)*r,.3,z+.25+Math.sin(a)*r,D,6,{rz:R90*.6,ry:a});}
  K.c2(.06,.06,1.1,0x7a5a3c,CL().plankV,x+.05,.07,z-.05,G,8,{rx:R90,ry:.2});nav.push({box:[x,z-.1,.6,.95,0],tag:'jb_weave'});}
 /* หม้อย้อมคราม 3 ใบ (ผู้ใหญ่ย้อม) + ไม้คน · ราวตากด้ายมัดหมี่ (ไจด้ายสีคราม/แดง/เหลือง + ไจมัดหมี่ขาวมีปล้องคราม) · ม้านั่งเตี้ย */
 const DP=[[S.x-2.35,S.z+.45,.32],[S.x-2.95,S.z-.25,.3],[S.x-2.25,S.z-.5,.22]];
 DP.forEach((q,i)=>{const r=q[2],h=r*1.55;K.c2(r,r*.7,h*.75,0x9a5a3a,CL().stone,q[0],h*.375,q[1],G,12,{lo:.55,hi:1});K.c2(r*.82,r,h*.28,0xa8664a,CL().stone,q[0],h*.75+h*.14,q[1],G,12,{lo:.8,hi:1.05});
  K.c2(r*.84,r*.84,.05,0x8a4e34,CL().stone,q[0],h*1.04,q[1],G,12,{lo:.9,hi:1});K.c2(r*.74,r*.74,.012,0x1c2650,null,q[0],h*1.0,q[1],G,12,{lo:1,hi:1});nav.push({c:[q[0],q[1],r+.04],tag:'jb_dye'});
  if(i<2)rod(G,[q[0]-r*.6,h*1.02,q[1]+.05],[q[0]+r*1.2,h*1.55,q[1]-.15],.016,0x8a6a48,CL().plankV,5);});
 const RK=[[S.x-4.6,S.z-1.0],[S.x-2.7,S.z-1.05]],RY=1.75;RK.forEach(q=>{K.c2(.045,.055,RY,0x6a4c34,CL().bark,q[0],RY/2,q[1],G,6);for(const s of[-1,1])rod(G,[q[0],RY-.04,q[1]],[q[0]+s*.12,RY+.14,q[1]],.022,0x6a4c34);nav.push({c:[q[0],q[1],.08],tag:'jb_dye'});});
 rod(G,[RK[0][0]-.15,RY+.05,RK[0][1]],[RK[1][0]+.15,RY+.05,RK[1][1]],.03,BAM,CL().bark,6);
 const HK=[[INDIGO,0],[0xb8342c,0],[CREAM,1],[0xd8a838,0],[CREAM,1],[0x6a3a7a,0],[INDIGO,0]];HK.forEach((q,i)=>{const t=(i+.6)/(HK.length+.2),x=RK[0][0]+(RK[1][0]-RK[0][0])*t,z=RK[0][1]+(RK[1][1]-RK[0][1])*t,y=RY-.42;
  torus(G,.1,.026,q[0],x,y,z,1,3.6,.38,.1*(i%2?1:-1));if(q[1])for(const dy of[-.22,0,.22])torus(D,.11,.012,INDIGO,x,y+dy,z+.005,1.05,.55,.5);});
 nav.push({line:[RK[0],RK[1]],r:.07,tag:'jb_dye'});
 {const bx=S.x-3.65,bz=S.z+.45;K.b2(.24,.04,.5,WDL,CL().plankH,bx,.3,bz,G);for(const sz of[-.2,.2])K.b2(.2,.28,.05,WD,CL().plankV,bx,.14,bz+sz,G);nav.push({box:[bx,bz,.15,.28,0],tag:'jb_dye'});o.ins('basket',bx-.05,0,bz-.55,.7,1.1,1);}
 A.loom=LM.map((q,i)=>({x:f3(q.x),z:f3(q.z),ry:q.ry,w:1.15,d:1.9,seat:[f3(q.x),f3(q.z+1.13),f3(PI)],stand:[f3(q.x),f3(-8.25),f3(PI)],used:i==0?1:0}));
 A.dye={pots:DP.map(q=>[f3(q[0]),f3(q[1]),q[2]]),stand:[f3(S.x-2.35),f3(S.z+1.25),f3(PI)],rack:[[f3(RK[0][0]),RY,f3(RK[0][1])],[f3(RK[1][0]),RY,f3(RK[1][1])]]};
 A.hong=[f3(S.x-1.5),f3(S.z+1.6),0];A.shed={x:S.x,z:S.z,w:S.w,d:S.d,floor:FL};};
/* ---------- ลานทอยเส้นข้างเล้าไก่ ---------- */
/* ---------- B8d r2: โรงเรียนประถมเล็กๆ ข้างลานทอยเส้น (atlas เดิมทั้งหมด → bake ไม่เพิ่ม draw · ไม่มีธง ตรา ป้ายชื่อ) ---------- */
const buildSchool=(o,nav)=>{const G=o.G,D=o.D,S=SCH,hw=S.w/2,hd=S.d/2,F=.38,g=grp(G,S.x,o.gy(S.x,S.z)-.02,S.z,0),gd=grp(D,S.x,o.gy(S.x,S.z)-.02,S.z,0),CON=0xcfc9bc,WALL=0xeee0b8,TRIM=0x3f7f86;
 K.b2(S.w,F,S.d,CON,CL().plaster,0,F/2,0,g,{lo:.75,hi:1});K.b2(S.w+.1,.04,S.d+.1,0xb8b2a6,CL().plaster,0,F-.01,0,g,{lo:.85,hi:1,ns:1});   /* พื้นปูนยก */
 K.b2(S.w-.2,.2,.34,CON,CL().plaster,0,.1,hd+.17,g,{lo:.7,hi:1});                                                                   /* บันไดปูนยาวหน้าอาคาร */
 const wz0=-hd+.05,wz1=.25,wh=2.2,lw=.75;K.b2(S.w-.2,lw,wz1-wz0,0xd8d0c0,CL().plaster,0,F+lw/2,(wz0+wz1)/2,g,{lo:.8,hi:1});       /* ผนังล่างปูน (ตัวละครสูง 1.85 → ประตู 1.75) */
 K.b2(S.w-.2,wh-lw,wz1-wz0,WALL,CL().plankV,0,F+lw+(wh-lw)/2,(wz0+wz1)/2,g,{lo:.8,hi:1});                                             /* ผนังบนไม้ทาสีครีม */
 for(const dx of[-.95,.95])K.b2(.7,1.75,.04,0x7a5236,CL().door,dx,F+.875,wz1+.02,g,{lo:.8,hi:1});                                     /* ประตูห้องเรียน 2 บาน */
 for(const dx of[-2.0,0,2.0]){K.b2(.78,.72,.04,TRIM,CL().louver,dx,F+1.3,wz1+.02,g,{lo:.8,hi:1});K.b2(.86,.06,.07,0xe8e4da,CL().white,dx,F+.92,wz1+.04,g);}   /* หน้าต่างบานเกล็ดสีเขียวหัวเป็ด + ขอบปูน */
 for(const dx of[-1.6,0,1.6])K.b2(.72,.66,.04,TRIM,CL().louver,dx,F+1.3,wz0-.02,g,{lo:.8,hi:1});                                        /* หน้าต่างด้านหลัง */
 for(let i=0;i<5;i++){const px=-hw+.15+i*(S.w-.3)/4;K.b2(.1,wh,.1,0xe8e4da,CL().plaster,px,F+wh/2,hd-.08,g,{lo:.8,hi:1});}           /* เสาระเบียงปูน */
 K.b2(S.w-.1,.12,.12,0xe8e4da,CL().plaster,0,F+wh-.04,hd-.08,g);                                                                       /* คานหน้า */
 K.roof2(g,{x:0,y:F+wh-.02,z:-.02,ry:R90,w:S.d+.7,d:S.w+.35,h:.95,kind:'tile',hex:0xa65a3a,gcell:CL().plankV,ghex:WALL,bhex:0xe8e4da,seed:41});   /* หลังคากระเบื้อง · หน้าจั่วไม้สีครีม */
 [[-1.1,0x2f6fc0],[-.9,0x2f6fc0],[.8,0xc0392b],[1.0,0xc0392b],[1.2,0xe8e4dc],[1.4,0xe8e4dc]].forEach((q,i)=>K.b2(.085,.016,.21,q[1],CL().white,q[0],.01,hd+.5+(i%2)*.04,gd,{ry:(i%2?.25:-.15),ns:1,lo:.85,hi:1}));   /* รองเท้าแตะเด็กถอดไว้หน้าบันได */
 nav.push({box:[S.x,S.z+.1,hw+.05,hd+.3,0],tag:'jb_school'});
 /* เสาธงเปล่า (ไม่มีธง ไม่มีตรา) + ฐานปูน + เชือก */
 {const x=S.fp[0],z=S.fp[1],y0=o.gy(x,z);K.b2(.56,.2,.56,CON,CL().plaster,x,y0+.1,z,G,{lo:.7,hi:1});K.b2(.4,.12,.4,0xe0dbd0,CL().plaster,x,y0+.26,z,G);
  K.c2(.032,.05,4.6,0xf0efe8,CL().zinc,x,y0+2.6,z,G,8,{lo:.85,hi:1.05});K.s2(.06,0xd8d2c4,x,y0+4.93,z,G,8,6);rod(D,[x+.055,y0+.5,z],[x+.04,y0+4.85,z],.006,0xd8d0bc,CL().white,3,{ns:1});
  nav.push({c:[x,z,.32],tag:'jb_flag'});}
 /* ม้านั่งไม้ยาว 2 ตัว (ข้างลาน) */
 for(const q of[[12.3,-8.5,0],[9.0,-11.4,R90]]){const b=grp(G,q[0],o.gy(q[0],q[1]),q[1],q[2]);K.b2(1.4,.05,.3,0x8a6a48,CL().plankH,0,.42,0,b,{lo:.8,hi:1});for(const s of[-.55,.55])K.b2(.06,.4,.26,0x6a4a32,CL().plankV,s,.2,0,b,{lo:.7,hi:1});
  nav.push({box:[q[0],q[1],.72,.17,q[2]],tag:'jb_bench'});}
 for(const q of[[6.55,-13.6,.35],[6.4,-15.2,.2]]){o.ins('bicycle',q[0],o.gy(q[0],q[1]),q[1],q[2],1.3,1);nav.push({c:[q[0],q[1],.3],tag:'jb_bike'});}   /* จักรยานจอดหน้าโรงเรียน (instance ชุดเดิม) */
};
/* ---------- B8d r2: ป้ายไม้ (แผ่นไม้+เสา = atlas · ตัวอักษร = CanvasTexture เดียว 512×256 แถวละป้าย · รวมเป็น mesh เดียว = +1 draw) ---------- */
IS.SIGN_TXT=['ลานดีดลูกแก้ว','ลานทอยเส้น · โรงเรียน'];
IS.signs=(G,nav)=>{const W=512,H=256,cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d'),RH=H/2,FONT='Kanit, Loma, "Noto Sans Thai", Tahoma, sans-serif';
 const draw=()=>{const r=K.rng(5);for(let k=0;k<2;k++){const y0=k*RH;cx.fillStyle='#6a482c';cx.fillRect(0,y0,W,RH);
   for(let i=0;i<26;i++){const yy=y0+4+r()*(RH-8);cx.strokeStyle=r()>.5?'rgba(40,24,12,.35)':'rgba(150,110,70,.28)';cx.lineWidth=1+r()*2.2;cx.beginPath();cx.moveTo(0,yy);cx.bezierCurveTo(W*.3,yy+(r()-.5)*6,W*.7,yy+(r()-.5)*6,W,yy+(r()-.5)*4);cx.stroke();}
   cx.strokeStyle='#3a2414';cx.lineWidth=6;cx.strokeRect(5,y0+5,W-10,RH-10);
   let fs=64;cx.font='700 '+fs+'px '+FONT;const tw=cx.measureText(IS.SIGN_TXT[k]).width;if(tw>W-48){fs=Math.floor(fs*(W-48)/tw);cx.font='700 '+fs+'px '+FONT;}
   cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=7;cx.strokeStyle='#2a180c';cx.strokeText(IS.SIGN_TXT[k],W/2,y0+RH*.56);cx.fillStyle='#f4e6c4';cx.fillText(IS.SIGN_TXT[k],W/2,y0+RH*.56);}};
 draw();const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 try{if(document.fonts&&document.fonts.load)document.fonts.load('700 64px Kanit',IS.SIGN_TXT.join('')).then(f=>{if(f&&f.length){draw();tex.needsUpdate=true;}}).catch(()=>{});}catch(e){}   /* ฟอนต์ของเกมมาทีหลัง → วาดใหม่ */
 const P=[],U=[],I=[],BW=2.6,BH=.7,TW=2.48,TH=.58,Y=1.75;   /* ป้ายใหญ่พออ่านได้จากกล้องเดินปกติ (~20 ม.) */
 SGN.forEach((q,n)=>{const y0=K.MAP3&&window.VB&&VB.hf?VB.hf(q.x,q.z):0,c=Math.cos(q.ry),s=Math.sin(q.ry),g=grp(G,q.x,y0,q.z,q.ry);
  for(const sx of[-1.1,1.1])K.c2(.06,.07,Y+BH/2+.1,0x6e4e34,CL().bark,sx,(Y+BH/2+.1)/2,-.04,g,6,{lo:.7,hi:1});                   /* เสาไม้ 2 ต้น */
  K.b2(BW,BH,.06,0x6a482c,CL().plankH,0,Y,0,g,{lo:.8,hi:1});K.b2(BW+.12,.06,.12,0x5a3a22,CL().plankH,0,Y+BH/2+.03,0,g);              /* แผ่นป้าย + บัวหลังคาป้าย */
  const f=.033,v0=q.row?0:.5,v1=q.row?.5:1,cr=(lx,ly)=>[q.x+c*lx+s*f,y0+Y+ly,q.z-s*lx+c*f],b=P.length/3;
  [cr(-TW/2,-TH/2),cr(TW/2,-TH/2),cr(TW/2,TH/2),cr(-TW/2,TH/2)].forEach(v=>P.push(...v));U.push(0,v0,1,v0,1,v1,0,v1);I.push(b,b+1,b+2,b,b+2,b+3);
  nav.push({box:[q.x,q.z,BW/2+.05,.12,q.ry],tag:'jb_sign'});});
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setIndex(I);geo.computeVertexNormals();
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({map:tex,roughness:.9,metalness:0}));m.name='jb_signs';m.userData.keep=true;m.castShadow=false;m.receiveShadow=true;G.add(m);return m;};
const buildToss=(o,nav,A)=>{const G=o.G,D=o.D,t=TY,y=.012;
 K.b2(.06,.014,2.6,0xf2efe6,CL().white,t.lx,y,t.z,G,{lo:1,hi:1,ns:1});for(const s of[-1,1])K.b2(.035,.012,2.56,0xd6ccb8,CL().white,t.lx+s*.045,y-.001,t.z,G,{lo:1,hi:1,ns:1});   /* B8d r2: เส้นชอล์กขาวตรง (แกนขาว + ขอบฝุ่นชอล์กจาง) */
 K.b2(.045,.012,1.1,0xeae4d6,CL().white,t.tx,y,t.z,G,{lo:1,hi:1,ns:1});for(const s of[-1,1]){const m=K.c2(.012,.014,.3,BAM,CL().bark,t.tx,.12,t.z+s*.58,G,4);m.rotation.z=.15*s;}   /* ขีดยืน + หลักไม้ 2 หลัก */
 [[t.lx-.15,t.z+.42,0xd23b32],[t.lx+.22,t.z-.18,0x2f6fc0],[t.lx-.4,t.z-.5,0xe8b628],[t.lx+.38,t.z+.8,0x3a9a4a],[t.lx+.1,t.z-.92,0xd23b32],[t.lx+.75,t.z-.38,0xe8b628],[t.lx+.02,t.z+.05,0x2f6fc0],[t.lx-.62,t.z+.15,0x3a9a4a]].forEach((q,i)=>{
  K.c2(.052,.055,.016,q[2],CL().white,q[0],.01,q[1],D,14,{lo:.8,hi:1.08});K.c2(.058,.058,.009,q[2],CL().white,q[0],.005,q[1],D,20,{lo:.55,hi:.8});});   /* ฝาจีบเรียบ 4 สี (หยักขอบ ไม่มีโลโก้) */
 [[t.lx-.9,t.z+1.05,.36],[t.x+1.85,t.z-1.35,.24],[t.lx-.6,t.z-1.2,.26]].forEach((q,i)=>o.ins('rock_a',q[0],o.gy(q[0],q[1])-.03,q[1],i*1.9,q[2],0));
 {const cx=t.x+1.05,cz=t.z-1.75;K.c2(.075,.075,.13,0xa8aeb2,CL().zinc,cx,.065,cz,G,10,{lo:.7,hi:1.05});[[0xd23b32,0],[0x2f6fc0,1],[0xe8b628,2]].forEach(q=>K.c2(.044,.047,.014,q[0],CL().white,cx+Math.cos(q[1]*2.1)*.025,.135+q[1]*.006,cz+Math.sin(q[1]*2.1)*.025,D,14,{rx:.3*(q[1]-1),lo:.8,hi:1.08}));}   /* กระป๋องใส่ฝาจีบข้างขอน */
 {const m=K.b2(.92,.02,.045,BAM,CL().bark,t.x-.4,.012,t.z+1.25,D,{ry:.35});m.castShadow=false;}   /* ไม้วัด (ไม้ไผ่ซีก) */
 {const lx=t.x+.1,lz=t.z-1.75,m=K.c2(.16,.17,1.7,0x6a4a32,CL().bark,lx,.17,lz,G,8,{rz:R90,lo:.6,hi:.95});m.rotation.y=.05;K.c2(.155,.155,.02,0xc8a070,CL().plankH,lx-.85,.17,lz,G,8,{rz:R90});K.c2(.155,.155,.02,0xc8a070,CL().plankH,lx+.85,.17,lz,G,8,{rz:R90});
  for(const s of[-.6,.6])K.b2(.1,.08,.36,0x5a3e28,CL().plankH,lx+s,.04,lz,G);nav.push({box:[lx,lz,.88,.2,0],tag:'jb_toss'});}   /* ขอนนั่งดู */
 buildSchool(o,nav);IS.signs(G,nav);   /* B8d r2 */
 A.yard={x:t.x,z:t.z,w:t.w,d:t.d,ry:0,dir:[-1,0]};A.line=[[t.lx,f3(t.z-1.2)],[t.lx,f3(t.z+1.2)]];A.throw=[[t.tx,f3(t.z-.55)],[t.tx,f3(t.z+.55)]];
 A.kids=[[f3(t.tx-.2),f3(t.z+.3),f3(-R90)],[f3(t.lx+.45),f3(t.z-.55),f3(R90+.35)]];A.stand=[f3(IS.SPOT.toss.to[0]),f3(IS.SPOT.toss.to[1]),f3(-R90)];A.seat=[f3(t.x+.1),f3(t.z-1.75)];};
/* ---------- สร้างทั้งหมด (เรียกจาก VB.build หลัง VMK.build · พิกัดโลก · ก่อน K.bake) ---------- */
IS.build=o=>{IS.rig={loom:[]};const G=new T.Group(),D=new T.Group();G.name='jb_isan';D.name='jb_isand';G.userData.m3=1;D.userData.m3=1;o.G.add(G);o.D.add(D);const nav=[],A={fish:{},weave:{},toss:{}},oo=Object.assign({},o,{G,D});
 buildFish(oo,nav,A.fish);buildWeave(oo,nav,A.weave);buildToss(oo,nav,A.toss);
 const M=window.VMK&&VMK.JA;if(M){A.cook=M.cook;A.tailor=M.tailor;A.weave.tailor=M.tailor;
  const c=M.cook,tl=M.tailor;IS.SPOT.cook.to=[c.stand[0],c.stand[1]];IS.SPOT.cook.face=[c.stand[0]+Math.sin(c.stand[2])*2,c.stand[1]+Math.cos(c.stand[2])*2];IS.SPOT.cook.pin=[c.stall.x,3.3,c.stall.z];
  IS.SPOT.tailor.to=[tl.stand[0],tl.stand[1]];IS.SPOT.tailor.face=[tl.stall.x,tl.stall.z];IS.SPOT.tailor.pin=[tl.stall.x,3.3,tl.stall.z];}
 IS.NAV=nav;IS.A=A;IS.groups=[G,D];return {G,D,A};};
/* จุดที่ใช้ได้ (มี to) */
IS.keys=()=>IS.KEYS.filter(k=>IS.SPOT[k].to);
})();
