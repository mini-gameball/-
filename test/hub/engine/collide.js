/* ระบบชน + เดินหลบ (ทีม COLL · 4 ธ.ค. 2026 · เจ้าของสั่ง 17:34 "ทำกฎฟิสิกส์ เดินหลบสิ่งกีดขวางต่างๆ ไม่ให้เดินทะลุ") — K.NAV
   โหลด: ฉาก (hub.js village.js farm.js) เรียก G.L.script('engine/collide.js') ก่อนสร้างโมเดล (ต้องห่อ K.P3.put/inst ก่อนวางของ) · ไม่อยู่ใน index.html/H1_CFG.engine
   1) ทะเบียนของ: ห่อ K.P3.put / K.P3.inst → จดชื่อโมเดล+ตำแหน่ง/หมุน/สเกล ต่อกลุ่มแม่ (WeakMap) · กลุ่มที่ถูกทิ้ง (สลับ LOD) / ซ่อน (ระดับต่ำ) / ขยับ (รถไฟ) = ไม่นับ
   2) รูปทรงชน 2D อัตโนมัติจาก mesh: จุดยอด + จุดตัดขอบสามเหลี่ยมในแถบสูง BAND (.12–1.65 ม. เหนือพื้น) → แบ่งกลุ่ม (ช่อง .15 ม.) → convex hull ต่อกลุ่ม (≤ 12 จุด)
      ตาราง FOOT ปรับมือ (ข้าม / วงกลม / กล่อง) + รูปทรงเฉพาะฉาก o.shapes (แปลงนา แปลงผัก ป้ายรถ …) · ขอบโลก/น้ำ = o.walk(x,z) (ตาราง ระยะแบบ EDT)
   3) ชน: วงกลม / แคปซูล / โพลีกอนนูน (มนได้) + spatial hash 1 ม. · เดินทีละ ≤ SUB (.08 ม.) แล้วดันออกตาม normal = ไถลตามผนัง ไม่สั่น ไม่ทะลุแม้ dt ใหญ่
   4) เดินหลบ: ตาราง CS (.1 ม.) เก็บระยะถึงสิ่งกีดขวาง D → A* 8 ทิศ (ไม่ตัดมุม) → string-pulling (ตรวจเส้นแบบแม่นยำทุก .05 ม.)
      ปลายทางอยู่ในสิ่งกีดขวาง/คนละเกาะ → จุดใกล้สุดที่ไปถึงได้ (component ของตาราง)
   5) ตัวละคร: N.bind(key,obj,{r,mass,anchored,speed}) · ชนกันเบาๆ แบบวงกลมตามมวล (ยืนนิ่ง anchored = ไม่ถูกดัน) · คืบหน้าไม่ได้ .4 วิ → วางเส้นทางใหม่หลบตัวอื่น · ซ้ำ 3 ครั้ง → หยุด (ไม่ค้างเกิน 2 วิ)
      หันทั้งตัวตามทิศเดิน (CONTRACT §18) — หมุน rotation.y ของราก ไม่มีส่วนใดหมุนแยก
   6) สัตว์ (ควาย ไก่): K.P3.roam ใช้ระบบเดียวกันเมื่อฉากมี st.nav (บ้านอยู่นอกเขตเดิน = แบบเดิม)
   7) ดีบัก: ?coll=1 (รุ่น -dev เท่านั้น) หรือ K.NAV.debug(true) → เส้น collider (แดง = อัตโนมัติ · ส้ม = ปรับมือ/ฉาก · ฟ้า = ขอบโลก/น้ำ) เส้นทาง (เหลือง) วงตัวละคร (เขียว) · รุ่นเว็บปิด
   งบ: สร้างตอนโหลดฉาก/เมื่อชุดโมเดลเปลี่ยน (ไม่ต่อเฟรม) · ต่อเฟรม = ตามเส้นทาง + ชนของตัวละครที่ขยับ · N.perf() = เวลา CPU ต่อเฟรม */
(function(){
'use strict';
if(!window.K||K.NAV)return;
const T=THREE,P3=K.P3;
const CS=.1,CAP=.6,BAND=[.12,1.65],SUB=.08,HB=1,RP=.23,RT=.1;
const NAV=K.NAV={CS,BAND,SUB,RP,REG:new WeakMap(),regVer:0,
 /* ตารางปรับมือต่อชื่อโมเดล: 'skip' = เดินผ่านได้ · {c:r} = วงกลมรัศมี r (หน่วยโมเดล) ที่จุดกำเนิด · {box:[hx,hz]} · {band:[lo,hi]} = แถบสูงเฉพาะ · {grow:m} = ขยายขอบ */
 FOOT:{
  /* พื้นราบ/ของที่ข้ามได้ */
  grass:'skip',plot_corner:'skip',bed_frame:'skip',lock_sign:'skip',far_grove:'skip',far_hamlet:'skip',far_boat:'skip',island_a:'skip',island_b:'skip',island_c:'skip',
  /* แยกกลุ่ม: ต้นไม้/กอไม้ (ลำต้นแยกกัน) · เสากระป๋องกลางนา = เฉพาะโคนเสา (เชือกสูงเหนือหัว เดินลอดได้) */
  raintree:{split:1},bamboo:{split:1},banana:{split:1},can_poles:{split:1,band:[.12,.45]},
  /* ประตูเปิดอยู่: ประตูสวนข้าม (เสาประตู = fence_post ชนอยู่แล้ว · บานที่แง้มเข้าในสวนไม่ปิดทาง) · ประตูนาแยกเสา/บาน */
  garden_gate:'skip',field_gate:{split:1},
  /* ของถือ/ของวางเล็ก: หดขอบ 5 ซม. (หูหิ้ว/พวยกาไม่ปิดช่องเดินแคบ ๆ ข้างแปลง) */
  bucket:{grow:-.05},water_can:{grow:-.05},basket:{grow:-.05},basket_fruit:{grow:-.05},kratip:{grow:-.05},sack:{grow:-.05}},
 nav:null};

/* ---------- 1) ทะเบียนการวางของ ---------- */
const LOP={};   /* ชุด lo ล่าสุดต่อชื่อชุด (ใช้คำนวณรอยเท้าแทนชุด hi) */
const rec=(par,P,name,x,y,z,ry,s)=>{if(!par||!P||!P.models||!P.models[name])return;if(P.lod==='lo'&&P.set)LOP[P.set]=P;let L=NAV.REG.get(par);if(!L){L=[];NAV.REG.set(par,L);}L.push({P,name,x:+x||0,y:+y||0,z:+z||0,ry:+ry||0,s:s==null||!s?1:+s});NAV.regVer++;};
if(P3&&!P3._nav){P3._nav=1;const put0=P3.put,inst0=P3.inst;
 P3.put=function(par,P,name,x,y,z,ry,s){const g=put0.apply(P3,arguments);if(g)rec(par,P,name,x,y,z,ry,s);return g;};
 P3.inst=function(par,P,name,list){const r=inst0.apply(P3,arguments);if(r&&list)for(const t of list)rec(par,P,name,t[0],t[1],t[2],t[3],t[4]);return r;};}

/* ---------- 2) รอยเท้าอัตโนมัติจาก mesh (หน่วยโมเดล · แคชต่อชุด/ชื่อ/แถบ) ---------- */
const FP=new Map();
const hull=P=>{if(P.length<3)return P.slice();P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];
 for(const p of P){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=1e-12)lo.pop();lo.push(p);}
 for(let i=P.length-1;i>=0;i--){const p=P[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=1e-12)up.pop();up.push(p);}
 up.pop();lo.pop();return lo.concat(up);};
const simplify=(H,max)=>{H=H.slice();while(H.length>max){let bi=0,ba=1e18;for(let i=0;i<H.length;i++){const a=H[(i+H.length-1)%H.length],b=H[i],c=H[(i+1)%H.length],ar=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));if(ar<ba){ba=ar;bi=i;}}H.splice(bi,1);}return H;};
/* คืน [{pts:[[x,z]..]} | {c:[x,z,r]}] ในพิกัดโมเดล */
/* แคชต่อชุด+ชื่อ (ไม่แยก hi/lo — รูปร่างเท่ากัน) + แถบสูง */
const fkey=(P,name,lo,hi,cell)=>(P.set||P.key)+'|'+name+'|'+lo.toFixed(2)+'|'+hi.toFixed(2)+'|'+cell.toFixed(3);
/* โมเดลชุด hi ใช้เรขาคณิตชุด lo ชื่อเดียวกันถ้ามี (รูปร่างเท่ากัน สามเหลี่ยมน้อยกว่ามาก) · แบ่งเฟรมทุก 4000 สามเหลี่ยม */
function* footprintGen(P,name,lo,hi,cell){
 const key=fkey(P,name,lo,hi,cell);let F=FP.get(key);if(F)return F;const LP=LOP[P.set];if(LP&&LP!==P&&LP.models[name])P=LP;let tri=0;
 const pts=[];for(const q of P.models[name]||[]){const g=q.geo,A=g.attributes.position.array,I=g.index?g.index.array:null,n=I?I.length:A.length/3|0;
  for(let t=0;t+2<n;t+=3){if(++tri%4000===0)yield;const V=I?[I[t],I[t+1],I[t+2]]:[t,t+1,t+2],ya=A[V[0]*3+1],yb=A[V[1]*3+1],yc=A[V[2]*3+1];
   if((ya<lo&&yb<lo&&yc<lo)||(ya>hi&&yb>hi&&yc>hi))continue;
   for(let e=0;e<3;e++){const i=V[e],j=V[(e+1)%3],yi=A[i*3+1],yj=A[j*3+1];if(yi>=lo&&yi<=hi)pts.push([A[i*3],A[i*3+2]]);
    for(const L of [lo,hi])if((yi-L)*(yj-L)<0){const f=(L-yi)/(yj-yi);pts.push([A[i*3]+(A[j*3]-A[i*3])*f,A[i*3+2]+(A[j*3+2]-A[i*3+2])*f]);}}}}
 F=[];if(pts.length){const B=new Map(),k=(i,j)=>i*65536+j;for(const p of pts){const i=Math.floor(p[0]/cell)+32768,j=Math.floor(p[1]/cell)+32768,kk=k(i,j);let b=B.get(kk);if(!b){b=[];B.set(kk,b);}b.push(p);}
  const seen=new Set();for(const kk of B.keys()){if(seen.has(kk))continue;const st=[kk],cl=[];seen.add(kk);
   while(st.length){const c=st.pop();for(const p of B.get(c))cl.push(p);const i=Math.floor(c/65536),j=c%65536;for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){const nk=k(i+di,j+dj);if(B.has(nk)&&!seen.has(nk)){seen.add(nk);st.push(nk);}}}
   const H=hull(cl);if(H.length>=3){let ar=0;for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length];ar+=a[0]*b[1]-b[0]*a[1];}if(Math.abs(ar)>2*cell*cell*.05){F.push({pts:simplify(H,12)});continue;}}
   let cx=0,cz=0;cl.forEach(p=>{cx+=p[0];cz+=p[1];});cx/=cl.length;cz/=cl.length;let r=0;cl.forEach(p=>{r=Math.max(r,Math.hypot(p[0]-cx,p[1]-cz));});F.push({c:[cx,cz,Math.max(r,cell*.4)]});}}
 FP.set(key,F);return F;}
function footprint(P,name,lo,hi,cell){const g=footprintGen(P,name,lo,hi,cell);let r=g.next();while(!r.done)r=g.next();return r.value;}

/* ---------- 3) รูปทรงชน + ระยะมีเครื่องหมาย (ลบ = อยู่ข้างใน) ---------- */
const mkCircle=(x,z,r,tag,man)=>({k:0,x,z,r,x0:x-r,z0:z-r,x1:x+r,z1:z+r,tag,man});
const mkCap=(ax,az,bx,bz,r,tag,man)=>({k:1,ax,az,bx,bz,r,x0:Math.min(ax,bx)-r,z0:Math.min(az,bz)-r,x1:Math.max(ax,bx)+r,z1:Math.max(az,bz)+r,tag,man});
function mkPoly(pts,r,tag,man){const H=hull(pts.map(p=>[p[0],p[1]]));if(H.length<3){let cx=0,cz=0;pts.forEach(p=>{cx+=p[0];cz+=p[1];});cx/=pts.length;cz/=pts.length;let rr=0;pts.forEach(p=>{rr=Math.max(rr,Math.hypot(p[0]-cx,p[1]-cz));});return mkCircle(cx,cz,rr+(r||0),tag,man);}
 const n=H.length,px=new Float64Array(n),pz=new Float64Array(n),nx=new Float64Array(n),nz=new Float64Array(n);let cx=0,cz=0;H.forEach((p,i)=>{px[i]=p[0];pz[i]=p[1];cx+=p[0]/n;cz+=p[1]/n;});
 for(let i=0;i<n;i++){const j=(i+1)%n,dx=px[j]-px[i],dz=pz[j]-pz[i],L=Math.hypot(dx,dz)||1;let a=dz/L,b=-dx/L;if((px[i]-cx)*a+(pz[i]-cz)*b<0){a=-a;b=-b;}nx[i]=a;nz[i]=b;}
 r=r||0;return {k:2,n,px,pz,nx,nz,r,x0:Math.min(...px)-r,z0:Math.min(...pz)-r,x1:Math.max(...px)+r,z1:Math.max(...pz)+r,tag,man};}
const mkBox=(cx,cz,hx,hz,ry,tag,man,r)=>{const c=Math.cos(ry||0),s=Math.sin(ry||0);return mkPoly([[-hx,-hz],[hx,-hz],[hx,hz],[-hx,hz]].map(q=>[cx+q[0]*c+q[1]*s,cz-q[0]*s+q[1]*c]),r,tag,man);};
function sd(S,x,z,o){
 if(S.k===0){const dx=x-S.x,dz=z-S.z,L=Math.hypot(dx,dz);if(o){if(L>1e-9){o.nx=dx/L;o.nz=dz/L;}else{o.nx=1;o.nz=0;}}return L-S.r;}
 if(S.k===1){const ax=S.ax,az=S.az,dx=S.bx-ax,dz=S.bz-az,ll=dx*dx+dz*dz;let t=ll>0?((x-ax)*dx+(z-az)*dz)/ll:0;t=t<0?0:t>1?1:t;const qx=x-ax-dx*t,qz=z-az-dz*t,L=Math.hypot(qx,qz);
  if(o){if(L>1e-9){o.nx=qx/L;o.nz=qz/L;}else{const m=Math.hypot(dx,dz)||1;o.nx=-dz/m;o.nz=dx/m;}}return L-S.r;}
 const n=S.n,px=S.px,pz=S.pz,NX=S.nx,NZ=S.nz;let mx=-1e18,mi=0;for(let i=0;i<n;i++){const s=(x-px[i])*NX[i]+(z-pz[i])*NZ[i];if(s>mx){mx=s;mi=i;}}
 if(mx<=0){if(o){o.nx=NX[mi];o.nz=NZ[mi];}return mx-S.r;}
 let best=1e18,bx=0,bz=0;for(let i=0;i<n;i++){const j=i+1<n?i+1:0,ax=px[i],az=pz[i],dx=px[j]-ax,dz=pz[j]-az,ll=dx*dx+dz*dz;let t=ll>0?((x-ax)*dx+(z-az)*dz)/ll:0;t=t<0?0:t>1?1:t;const qx=ax+dx*t,qz=az+dz*t,d2=(x-qx)*(x-qx)+(z-qz)*(z-qz);if(d2<best){best=d2;bx=qx;bz=qz;}}
 const L=Math.sqrt(best);if(o){if(L>1e-9){o.nx=(x-bx)/L;o.nz=(z-bz)/L;}else{o.nx=NX[mi];o.nz=NZ[mi];}}return L-S.r;}
NAV.sd=sd;

/* ระยะแบบยุคลิด (Felzenszwalb) ของตารางบูลีน → ระยะถึงช่อง src ที่ใกล้สุด (หน่วยช่อง) */
function edt(src,nx,nz){const INF=1e20,f=new Float32Array(Math.max(nx,nz)),d=new Float32Array(Math.max(nx,nz)),v=new Int32Array(Math.max(nx,nz)),zz=new Float32Array(Math.max(nx,nz)+1),out=new Float32Array(nx*nz);
 const one=(n)=>{let k=0;v[0]=0;zz[0]=-INF;zz[1]=INF;for(let q=1;q<n;q++){let s;while(true){const p=v[k];s=((f[q]+q*q)-(f[p]+p*p))/(2*q-2*p);if(s<=zz[k]){k--;if(k<0){k=0;break;}}else break;}k++;v[k]=q;zz[k]=s;zz[k+1]=INF;}
  k=0;for(let q=0;q<n;q++){while(zz[k+1]<q)k++;const p=v[k];d[q]=(q-p)*(q-p)+f[p];}};
 for(let j=0;j<nz;j++){for(let i=0;i<nx;i++)f[i]=src[j*nx+i]?0:INF;one(nx);for(let i=0;i<nx;i++)out[j*nx+i]=d[i];}
 for(let i=0;i<nx;i++){for(let j=0;j<nz;j++)f[j]=out[j*nx+i];one(nz);for(let j=0;j<nz;j++)out[j*nx+i]=Math.sqrt(d[j]);}return out;}

/* ---------- ฉาก: K.NAV.build(st,o) ----------
   o: {x0,z0,x1,z1 (เขตตาราง), hf(x,z) ความสูงพื้น, walk(x,z) เดินได้ (ขอบโลก/น้ำ), shapes:[{c:[x,z,r]}|{cap:[ax,az,bx,bz,r]}|{box:[cx,cz,hx,hz,ry]}|{poly:[[x,z]..]}|{line:[[x,z]..],r}] (+tag),
       foot:{ชื่อ:ปรับมือ}, skipG:[ชื่อกลุ่มที่ไม่นับ], name} */
NAV.build=(st,o)=>{o=o||{};const N=new Nav(st,o);st.nav=N;NAV.nav=N;
 if(window.H1_CFG&&H1_CFG.dev&&/[?&]coll=1/.test(location.search))N.debug(true);return N;};
NAV.debug=on=>{if(NAV.nav)NAV.nav.debug(on);};

function Nav(st,o){const N=this;N.st=st;N.o=o;N.name=o.name||st.name;N.hf=o.hf||null;N.agents=[];N.shapes=[];N.ready=false;N.pf={acc:0,ring:new Float32Array(600),n:0,i:0,build:0,plans:0,planMs:0,planMax:0,upd:0,chk:0,job:0};
 const CS=N.cs=o.cs||NAV.CS,x0=N.x0=o.x0,z0=N.z0=o.z0,nx=N.nx=Math.ceil((o.x1-o.x0)/CS),nz=N.nz=Math.ceil((o.z1-o.z0)/CS),n=nx*nz;   /* MAP3 รอบ 3: ขนาดช่องต่อฉาก o.cs (ค่าเริ่ม .1 ม. · แผนที่ใหญ่ใช้ .15 = ช่อง ×.44) */
 N.D=new Float32Array(n);N.C=new Uint16Array(n);N.n=n;scratch(n);   /* ตารางชั่วคราวของ A-star และ flood ใช้ร่วมทุกฉาก (ขนาดใหญ่สุด) · D2/C2 จองตอนสร้างใหม่ */
 N.hx=Math.ceil((o.x1-o.x0)/HB);N.hz=Math.ceil((o.z1-o.z0)/HB);N.hash=new Array(N.hx*N.hz);N.hs=new Uint32Array(1);N.hstamp=1;
 /* ขอบโลก/น้ำ: ระยะมีเครื่องหมายถึงขอบ (ม.) — คำนวณครั้งเดียว (ไม่เปลี่ยน) */
 N.terrain();
 N.O={nx:0,nz:0};N.sig=-1;N.chkT=0;
 st.ticks.push(N.tick=(t,d)=>N.frame(d));
 N.rebuild(null,true);}
const NP=Nav.prototype;
NP.terrain=function(){const N=this,o=N.o,CS=N.cs,x0=N.x0,z0=N.z0,nx=N.nx,nz=N.nz,n=N.n;{const t0=performance.now(),W=new Uint8Array(n),B=new Uint8Array(n),walk=o.walk||(()=>true);
  /* ขอบโลก/น้ำเปลี่ยนช้า → ถามทีละ 2×2 ช่อง (.2 ม.) แล้วถามละเอียดเฉพาะบล็อกที่มุมไม่ตรงกัน */
  const BS=Math.max(2,o.wb|0);   /* MAP3 รอบ 3: o.wb = ขนาดบล็อกถามหยาบ (ค่าเริ่ม 2 ช่อง · แผนที่ใหญ่ 4 = .6 ม. ถาม 5 จุด: สี่มุม + กลาง) */
  for(let j=0;j<nz;j+=BS)for(let i=0;i<nx;i+=BS){const i1=Math.min(i+BS-1,nx-1),j1=Math.min(j+BS-1,nz-1),a=walk(x0+(i+.5)*CS,z0+(j+.5)*CS),b=walk(x0+(i1+.5)*CS,z0+(j1+.5)*CS);
   if(a===b&&(BS<3||(walk(x0+((i+i1)/2+.5)*CS,z0+((j+j1)/2+.5)*CS)===a&&walk(x0+(i1+.5)*CS,z0+(j+.5)*CS)===a&&walk(x0+(i+.5)*CS,z0+(j1+.5)*CS)===a))){const v=a?1:0;for(let jj=j;jj<=j1;jj++)for(let ii=i;ii<=i1;ii++){W[jj*nx+ii]=v;B[jj*nx+ii]=1-v;}}
   else for(let jj=j;jj<=j1;jj++)for(let ii=i;ii<=i1;ii++){const v=walk(x0+(ii+.5)*CS,z0+(jj+.5)*CS)?1:0;W[jj*nx+ii]=v;B[jj*nx+ii]=1-v;}}
  const dOut=edt(B,nx,nz),dIn=edt(W,nx,nz),TD=N.TD=new Float32Array(n);for(let k=0;k<n;k++)TD[k]=W[k]?Math.min(CAP*4,dOut[k]*CS-CS*.5-(CS-NAV.CS)):-(dIn[k]*CS-CS*.5);   /* ช่องใหญ่กว่า .1 → ขอบโลก/น้ำหดเข้าเท่าส่วนต่าง (กันล้ำขอบจากความหยาบ) */N.W=W;N.pf.terrain=performance.now()-t0;}
};
/* MAP3 รอบ 3: ฉากที่เก็บเวทีไว้ (ชุมทาง) ปล่อยตารางตอนออกฉาก → sleep() · กลับเข้า → wake() สร้างใหม่ (ตัวละคร/สัตว์ที่ผูกไว้อยู่ครบ) */
NP.sleep=function(){const N=this;N.D=N.C=N.TD=N.W=N.D2=N.C2=null;N.job=null;N.ready=false;N.asleep=true;};
NP.wake=function(){const N=this;if(!N.asleep)return;N.asleep=false;N.D=new Float32Array(N.n);N.C=new Uint16Array(N.n);scratch(N.n);N.terrain();N.sig=-1;N.rebuild(null,true);};
/* ต่อเฟรม (st.ticks): ปิดรอบเวลา CPU · ตรวจทะเบียนทุก .5 วิ (ชุดโมเดลเปลี่ยน/ซ่อน → สร้างใหม่) */
NP.frame=function(d){const N=this;if(!N.st.scene||N.asleep)return;const pf=N.pf;pf.ring[pf.i]=pf.acc;pf.i=(pf.i+1)%pf.ring.length;pf.n=Math.min(pf.n+1,pf.ring.length);pf.acc=0;
 /* งานสร้างใหม่: 2.5 มิลลิวิ/เฟรม หรือ 10% ของเวลาเฟรมจริงถ้าเครื่องช้ากว่า 25 fps (ไม่ให้ค้างเป็นนาทีบนเครื่องช้า) · ไม่เกิน 40 */
 const now=performance.now(),fdt=N.lastF?now-N.lastF:16;N.lastF=now;if(N.job){N.runJob(Math.min(40,Math.max(2.5,fdt*.1)));pf.job+=performance.now()-now;}
 /* ตรวจทะเบียนเฉพาะเมื่อมีการวางของใหม่ (regVer) / ระดับ LOD เปลี่ยน (กลุ่มซ่อน-แสดง) / ทุก 5 วิ — การเดินฉากทั้งต้นไม้ไม่ทำทุกเฟรม */
 const lv=K.P3&&K.P3.lv?K.P3.lv():0,el=now-(N.chkT||0);if(el>=500&&(NAV.regVer!==N.rv||lv!==N.lv||el>=5000)){N.chkT=now;N.rv=NAV.regVer;N.lv=lv;const t0=performance.now();const s=N.signature();if(s!==N.sig&&s!==N.jsig){N.jsig=s;N.rebuild(s);}const dt=performance.now()-t0;pf.acc+=dt;pf.chk+=dt;}
 if(N.dbg)N.dbgDyn();};
NP.perfReset=function(){const pf=this.pf;pf.ring.fill(0);pf.n=0;pf.i=0;pf.upd=pf.chk=pf.job=pf.planMs=0;pf.plans=0;pf.planMax=0;};
NP.perf=function(){const pf=this.pf,a=Array.from(pf.ring.slice(0,pf.n)).sort((x,y)=>x-y);if(!a.length)return {n:0};const s=a.reduce((x,y)=>x+y,0);
 const fr=Math.max(1,a.length);return {n:a.length,avg:+(s/a.length).toFixed(4),updF:+(pf.upd/fr).toFixed(4),chkF:+(pf.chk/fr).toFixed(4),jobF:+(pf.job/fr).toFixed(4),planF:+(pf.planMs/fr).toFixed(4),p95:+a[Math.floor(a.length*.95)].toFixed(4),max:+a[a.length-1].toFixed(4),build:+pf.build.toFixed(2),terrain:+(pf.terrain||0).toFixed(2),plans:pf.plans,planAvg:+(pf.planMs/Math.max(1,pf.plans)).toFixed(3),planMax:+pf.planMax.toFixed(3),shapes:this.shapes.length};};
/* ของในทะเบียนที่ยังอยู่ในฉากและมองเห็น · fn(กลุ่ม, รายการ, เมทริกซ์โลกของกลุ่ม|null ถ้าเป็นเอกลักษณ์) · กลุ่มชื่อใน skipG (ผี/รถไฟที่ขยับ) ไม่นับ */
NP.walkReg=function(fn){const N=this,skip=new Set(N.o.skipG||[]),REG=NAV.REG;skip.add('h2ghost');skip.add('p3t');skip.add('navdbg');
 const rec=x=>{if(!x.visible||skip.has(x.name)||x.isSkinnedMesh||x.isBone)return;const L=REG.get(x);if(L){x.updateWorldMatrix(true,false);const e=x.matrixWorld.elements;
   const id=Math.abs(e[0]-1)<1e-6&&Math.abs(e[10]-1)<1e-6&&Math.abs(e[2])<1e-6&&Math.abs(e[8])<1e-6&&Math.abs(e[12])<1e-6&&Math.abs(e[14])<1e-6;fn(x,L,id?null:x.matrixWorld);}
  const c=x.children;for(let i=0;i<c.length;i++)rec(c[i]);};
 const s=N.st.scene;if(s)s.children.forEach(rec);};
NP.signature=function(){let h=7;this.walkReg((x,L)=>{h=(Math.imul(h,31)+x.id*7+L.length)|0;});return h;};
/* สร้าง collider ใหม่ทั้งชุด: รวบรวมของ (ทันที) → รอยเท้าของโมเดลที่ยังไม่เคยคำนวณ (แบ่งเฟรม) → hash + ตาราง (แบ่งเฟรม ≤ 2.5 มิลลิวิ) → สลับทั้งชุดพร้อมกัน
   ระหว่างสร้าง: ชน/วางเส้นทางด้วยชุดเดิม (ของที่เพิ่งสตรีมเข้าจะ "แข็ง" ช้ากว่าภาพเล็กน้อย) · ตอนสร้างฉาก = ทำจนเสร็จ */
NP.rebuild=function(sig,sync){const N=this;N.job=N.buildGen(sig==null?N.signature():sig);N.jobT=0;if(sync||!N.ready)N.runJob(null);};
NP.buildGen=function*(sig){const N=this,o=N.o,FOOT=Object.assign({},NAV.FOOT,o.foot||{}),S=[],bx0=N.x0,bz0=N.z0,bx1=N.x0+N.nx*N.cs,bz1=N.z0+N.nz*N.cs,E=[];
 const inB=s=>s.x1>bx0&&s.x0<bx1&&s.z1>bz0&&s.z0<bz1;
 N.walkReg((x,L,M)=>{for(const e0 of L){const ov=FOOT[e0.name];if(ov==='skip')continue;let e=e0;
   if(M){const m=M.elements,sc=Math.hypot(m[0],m[2]),gy=Math.atan2(m[8],m[0]);e=Object.assign({},e0,{x:m[0]*e0.x+m[8]*e0.z+m[12],y:e0.y*m[5]+m[13],z:m[2]*e0.x+m[10]*e0.z+m[14],ry:e0.ry+gy,s:e0.s*sc});}
   if(e.x<bx0-12||e.x>bx1+12||e.z<bz0-12||e.z>bz1+12)continue;E.push([e,ov]);}});
 for(const [e,ov] of E){const c=Math.cos(e.ry),sn=Math.sin(e.ry),s=e.s,W=(lx,lz)=>[e.x+s*(lx*c+lz*sn),e.z+s*(-lx*sn+lz*c)];
  if(ov&&ov.c!=null){const sh=mkCircle(e.x,e.z,ov.c*s,e.name,1);if(inB(sh))S.push(sh);continue;}
  if(ov&&ov.box){const sh=mkBox(e.x+(ov.at?W(ov.at[0],ov.at[1])[0]-e.x:0),e.z+(ov.at?W(ov.at[0],ov.at[1])[1]-e.z:0),ov.box[0]*s,ov.box[1]*s,e.ry,e.name,1);if(inB(sh))S.push(sh);continue;}
  const g=N.hf?N.hf(e.x,e.z):0,band=ov&&ov.band||BAND,lo=(band[0]+g-e.y)/s,hi=(band[1]+g-e.y)/s;if(hi<=lo)continue;
  let fp=FP.get(fkey(e.P,e.name,lo,hi,.15/s));const fresh=!fp;if(fresh)fp=yield* footprintGen(e.P,e.name,lo,hi,.15/s);const grow=(ov&&ov.grow)||0;
  /* ค่าเริ่ม: รวมทุกกลุ่มเป็นรูปเดียว (เรือนใต้ถุน/แผง/เกวียน ไม่มีช่องให้ลอด) · split = แยกกลุ่ม (ต้นไม้ กอไผ่ เสาเชือก ประตูเปิด) */
  if(!(ov&&ov.split)&&fp.length>1){if(!fp.merged){const A=[];fp.forEach(f=>{if(f.c){for(let i=0;i<8;i++)A.push([f.c[0]+Math.cos(i*.785)*f.c[2]*1.08,f.c[1]+Math.sin(i*.785)*f.c[2]*1.08]);}else f.pts.forEach(q=>A.push(q));});fp.merged=[{pts:simplify(hull(A),12)}];}fp=fp.merged;}
  for(const f of fp){let sh;if(f.c){const q=W(f.c[0],f.c[1]);sh=mkCircle(q[0],q[1],Math.max(.03,f.c[2]*s+grow),e.name,0);}else sh=mkPoly(f.pts.map(p=>W(p[0],p[1])),grow,e.name,0);if(inB(sh))S.push(sh);}
  if(fresh)yield;}
 (o.shapes||[]).forEach(q=>{const tag=q.tag||'scene';let sh=null;if(q.c)sh=mkCircle(q.c[0],q.c[1],q.c[2],tag,1);else if(q.cap)sh=mkCap(q.cap[0],q.cap[1],q.cap[2],q.cap[3],q.cap[4],tag,1);else if(q.box)sh=mkBox(q.box[0],q.box[1],q.box[2],q.box[3],q.box[4]||0,tag,1,q.r);else if(q.poly)sh=mkPoly(q.poly,q.r,tag,1);
  else if(q.line){for(let i=0;i+1<q.line.length;i++){const a=q.line[i],b=q.line[i+1];S.push(mkCap(a[0],a[1],b[0],b[1],q.r||.06,tag,1));}}if(sh)S.push(sh);});
 /* spatial hash (ชุดใหม่) */
 const hx=N.hx,hz=N.hz,H=new Array(hx*hz);
 S.forEach((s,id)=>{const i0=Math.max(0,Math.floor((s.x0-N.x0)/HB)),i1=Math.min(hx-1,Math.floor((s.x1-N.x0)/HB)),j0=Math.max(0,Math.floor((s.z0-N.z0)/HB)),j1=Math.min(hz-1,Math.floor((s.z1-N.z0)/HB));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*hx+i;(H[k]||(H[k]=[])).push(id);}});
 yield;yield* N.gridGen(S);
 /* สลับทั้งชุด */
 if(N.hs.length<S.length)N.hs=new Uint32Array(S.length*2);
 N.shapes=S;N.hash=H;N.sig=sig;N.D=N.D2;N.C=N.C2;N.D2=N.C2=null;N.ready=true;N.builds=(N.builds||0)+1;
 N.agents.forEach(a=>{a.dirty=1;});   /* รูปทรงเปลี่ยน → ตัวที่ยืนนิ่งตรวจทับใหม่ */
 if(N.dbg)N.dbgStatic();
 N.agents.forEach(a=>{if(a.path&&a.goal)N.go(a,a.goal.tx,a.goal.tz,true);});};
NP.runJob=function(budget){const N=this,t0=performance.now();
 while(N.job){const r=N.job.next();if(r.done){N.job=null;N.pf.build=N.jobT+performance.now()-t0;break;}if(budget!=null&&performance.now()-t0>budget)break;}
 const dt=performance.now()-t0;if(N.job)N.jobT+=dt;N.pf.acc+=dt;};
NP.gridGen=function*(S){const N=this,nx=N.nx,nz=N.nz,D=N.D2=new Float32Array(N.n),C=N.C2=new Uint16Array(N.n),TD=N.TD;
 /* D = min(ระยะขอบโลก, ระยะถึงรูปทรง) ที่จุดกลางช่อง (ข้ามช่องที่กรอบรูปทรงไกลกว่าค่าเดิม) */
 for(let k=0;k<D.length;k++)D[k]=TD[k]<CAP?TD[k]:CAP;yield;
 let cnt=0;for(const s of S){const i0=Math.max(0,Math.floor((s.x0-CAP-N.x0)/N.cs)),i1=Math.min(nx-1,Math.floor((s.x1+CAP-N.x0)/N.cs)),j0=Math.max(0,Math.floor((s.z0-CAP-N.z0)/N.cs)),j1=Math.min(nz-1,Math.floor((s.z1+CAP-N.z0)/N.cs));
  for(let j=j0;j<=j1;j++){const z=N.z0+(j+.5)*N.cs,ez=z<s.z0?s.z0-z:z>s.z1?z-s.z1:0;for(let i=i0;i<=i1;i++){const k=j*nx+i,x=N.x0+(i+.5)*N.cs,ex=x<s.x0?s.x0-x:x>s.x1?x-s.x1:0;if(D[k]>0&&ex*ex+ez*ez>=D[k]*D[k])continue;const d=sd(s,x,z,null);if(d<D[k])D[k]=d;}}
  if(++cnt%6===0)yield;}
 /* component (4 ทิศ = เท่ากับ A* ที่ไม่ตัดมุม) สำหรับรัศมีคน RP */
 yield;let lab=0,work=0;const stk=scratch(N.n).STK;
 for(let k0=0;k0<C.length;k0++){if(C[k0]||D[k0]<RP)continue;if(lab>=65000)break;lab++;let sp=0;stk[sp++]=k0;C[k0]=lab;
  while(sp){const k=stk[--sp],i=k%nx;let q;q=k-1;if(i>0&&!C[q]&&D[q]>=RP){C[q]=lab;stk[sp++]=q;}q=k+1;if(i<nx-1&&!C[q]&&D[q]>=RP){C[q]=lab;stk[sp++]=q;}q=k-nx;if(q>=0&&!C[q]&&D[q]>=RP){C[q]=lab;stk[sp++]=q;}q=k+nx;if(q<C.length&&!C[q]&&D[q]>=RP){C[q]=lab;stk[sp++]=q;}
   if(++work%40000===0)yield;}}};

/* ---------- คำถามระยะ ---------- */
/* ระยะถึงรูปทรงที่ใกล้สุดภายใน R (คืน R ถ้าไม่มี) · o = normal ของรูปทรงที่ใกล้สุด */
NP.sdNear=function(x,z,R,o){const N=this,hx=N.hx,i0=Math.max(0,Math.floor((x-R-N.x0)/HB)),i1=Math.min(hx-1,Math.floor((x+R-N.x0)/HB)),j0=Math.max(0,Math.floor((z-R-N.z0)/HB)),j1=Math.min(N.hz-1,Math.floor((z+R-N.z0)/HB));
 let best=R;const st=++N.hstamp,HS=N.hs,S=N.shapes,O=N.O;if(st>4e9){N.hs.fill(0);N.hstamp=1;}
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const L=N.hash[j*hx+i];if(!L)continue;for(let m=0;m<L.length;m++){const id=L[m];if(HS[id]===st)continue;HS[id]=st;const s=S[id];
   if(x<s.x0-best||x>s.x1+best||z<s.z0-best||z>s.z1+best)continue;const d=sd(s,x,z,o?O:null);if(d<best){best=d;if(o){o.nx=O.nx;o.nz=O.nz;o.s=s;}}}}
 return best;};
/* ระยะขอบโลก (bilinear) + เกรเดียนต์ */
NP.tds=function(x,z,g){if(!this.TD)return -1;const N=this,fx=(x-N.x0)/N.cs-.5,fz=(z-N.z0)/N.cs-.5;let i=Math.floor(fx),j=Math.floor(fz);const nx=N.nx,nz=N.nz;if(i<0||j<0||i>=nx-1||j>=nz-1)return -1;
 const u=fx-i,v=fz-j,k=j*nx+i,T=N.TD,a=T[k],b=T[k+1],c=T[k+nx],d=T[k+nx+1];if(g){g.x=((b-a)*(1-v)+(d-c)*v)/N.cs;g.z=((c-a)*(1-u)+(d-b)*u)/N.cs;}
 return a*(1-u)*(1-v)+b*u*(1-v)+c*(1-u)*v+d*u*v;};
/* จุดนี้ยืนได้ไหม (รัศมี r) — ตรวจแบบแม่นยำ */
NP.free=function(x,z,r){return this.sdNear(x,z,r+.05,null)>=r&&this.tds(x,z)>=Math.min(r,RT);};
NP.clear=function(x,z){return this.sdNear(x,z,CAP,null);};   /* ระยะถึง collider ใกล้สุด (ทดสอบ) */
NP.cell=function(x,z){const i=Math.floor((x-this.x0)/this.cs),j=Math.floor((z-this.z0)/this.cs);return i<0||j<0||i>=this.nx||j>=this.nz?-1:j*this.nx+i;};
NP.cx=function(k){return this.x0+(k%this.nx+.5)*this.cs;};NP.cz=function(k){return this.z0+(Math.floor(k/this.nx)+.5)*this.cs;};
/* ช่องว่างที่ใกล้ (x,z) ที่สุด (ระยะยุคลิดจริง) ใน component cmp (-1 = ใดก็ได้) ภายใน maxR */
NP.nearest=function(x,z,thr,cmp,maxR,noDy){const N=this,nx=N.nx,nz=N.nz,ci=Math.floor((x-N.x0)/N.cs),cj=Math.floor((z-N.z0)/N.cs),R=Math.ceil(maxR/N.cs),D=N.D,C=N.C;let best=-1,bd=1e18;
 for(let r=0;r<=R;r++){if(best>=0&&(r-1)*this.cs>Math.sqrt(bd))break;
  for(let j=cj-r;j<=cj+r;j++){if(j<0||j>=nz)continue;const edge=j===cj-r||j===cj+r;for(let i=ci-r;i<=ci+r;i+=edge?1:2*r||1){if(i<0||i>=nx)continue;const k=j*nx+i;
    if(D[k]<thr||(cmp>0&&C[k]!==cmp)||(!noDy&&SCR.DY[k]===SCR.dgen))continue;const dx=N.x0+(i+.5)*N.cs-x,dz=N.z0+(j+.5)*N.cs-z,d2=dx*dx+dz*dz;if(d2<bd){bd=d2;best=k;}}}}
 return best;};
/* เส้นตรงผ่านได้ไหม (ตรวจทุก .05 ม. แบบแม่นยำ) · thr0 = เกณฑ์ช่วงต้น (ตัวละครยืนชิดผนังอยู่แล้ว) · dyn = วงตัวละครอื่น */
NP.los=function(ax,az,bx,bz,r,thr0,dyn){const N=this,L=Math.hypot(bx-ax,bz-az),rt=Math.min(r,RT),D=N.D;if(L<1e-6)return true;const ux=(bx-ax)/L,uz=(bz-az)/L;let t=0;
 /* เดินตามเส้นแบบ sphere tracing: ตาราง D (แม่นที่กลางช่อง · คลาดได้ ≤ ครึ่งทแยงช่อง) บอกว่าข้างหน้าว่างแน่ ๆ อีกเท่าไร → กระโดดข้าม · ใกล้ของ = ตรวจแม่นยำทุก .05 ม. */
 for(let g=0;g<4000;g++){const x=ax+ux*t,z=az+uz*t,th=(thr0!=null&&t<.3)?Math.min(thr0,r+.02):r+.02,k=N.cell(x,z);if(k<0)return false;let step=.05;const lb=D[k]-N.cs*.708;
  if(lb>=th)step=Math.max(.05,lb-th);else if(N.sdNear(x,z,th+.05,null)<th)return false;
  if(N.tds(x,z)<rt)return false;if(dyn)for(const c of dyn)if((x-c[0])*(x-c[0])+(z-c[1])*(z-c[1])<c[2]*c[2])return false;
  if(t>=L)return true;t=Math.min(L,t+step);}return true;};

/* ---------- 4) A* บนตาราง (8 ทิศ ไม่ตัดมุม) → string-pulling ---------- */
const HEAPK=new Int32Array(1<<17),HEAPF=new Float32Array(1<<17);
/* หน่วยความจำชั่วคราวร่วม: G (ระยะ A*) PA (พ่อ) SG/SC (ตราเปิด/ปิด) DY (ตราตัวละครขวาง) STK (flood) — ตราเป็นเลขรุ่นรวม ไม่ต้องล้าง */
const SCR={n:0,G:null,PA:null,SG:null,SC:null,DY:null,STK:null,gen:1,dgen:1};
function scratch(n){if(SCR.n>=n)return SCR;SCR.n=n;SCR.G=new Float32Array(n);SCR.PA=new Int32Array(n);SCR.SG=new Uint32Array(n);SCR.SC=new Uint32Array(n);SCR.DY=new Uint32Array(n);SCR.STK=new Int32Array(n);SCR.gen=1;SCR.dgen=1;return SCR;}
NP.astar=function(s,g,thr,maxExp){const N=this,nx=N.nx,nz=N.nz,D=N.D,R=scratch(N.n),G=R.G,PA=R.PA,SG=R.SG,SC=R.SC,DY=R.DY,dg=R.dgen,gx=g%nx,gz=(g/nx)|0,SQ=Math.SQRT2,W=1.15;
 let gen=++R.gen;if(gen>4e9){SG.fill(0);SC.fill(0);R.gen=gen=1;}
 let hn=0;const HK=HEAPK,HF=HEAPF,CAPH=HK.length;
 const h=k=>{const dx=Math.abs(k%nx-gx),dz=Math.abs(((k/nx)|0)-gz);return (dx+dz+(SQ-2)*(dx<dz?dx:dz))*W;};
 G[s]=0;PA[s]=-1;SG[s]=gen;HK[0]=s;HF[0]=h(s);hn=1;let best=s,bh=HF[0],exp=0;
 while(hn){/* pop */const k=HK[0];{const lk=HK[--hn],lf=HF[hn];let i=0;while(true){let c=2*i+1;if(c>=hn)break;if(c+1<hn&&HF[c+1]<HF[c])c++;if(HF[c]>=lf)break;HK[i]=HK[c];HF[i]=HF[c];i=c;}HK[i]=lk;HF[i]=lf;}
  if(SC[k]===gen)continue;SC[k]=gen;if(k===g){best=g;break;}const hk=h(k);if(hk<bh){bh=hk;best=k;}if(++exp>maxExp)break;
  const i=k%nx,j=(k/nx)|0,gk=G[k];
  const oL=i>0&&D[k-1]>=thr&&DY[k-1]!==dg,oR=i<nx-1&&D[k+1]>=thr&&DY[k+1]!==dg,oU=j>0&&D[k-nx]>=thr&&DY[k-nx]!==dg,oD=j<nz-1&&D[k+nx]>=thr&&DY[k+nx]!==dg;
  for(let m=0;m<8;m++){let q,c;
   switch(m){case 0:if(!oL)continue;q=k-1;c=1;break;case 1:if(!oR)continue;q=k+1;c=1;break;case 2:if(!oU)continue;q=k-nx;c=1;break;case 3:if(!oD)continue;q=k+nx;c=1;break;
    case 4:if(!(oL&&oU))continue;q=k-nx-1;c=SQ;break;case 5:if(!(oR&&oU))continue;q=k-nx+1;c=SQ;break;case 6:if(!(oL&&oD))continue;q=k+nx-1;c=SQ;break;default:if(!(oR&&oD))continue;q=k+nx+1;c=SQ;}
   if(m>=4&&(D[q]<thr||DY[q]===dg))continue;if(SC[q]===gen)continue;const ng=gk+c;if(SG[q]===gen&&ng>=G[q])continue;SG[q]=gen;G[q]=ng;PA[q]=k;
   /* push */if(hn>=CAPH)continue;const f=ng+h(q);let ii=hn++;while(ii>0){const pp=(ii-1)>>1;if(HF[pp]<=f)break;HK[ii]=HK[pp];HF[ii]=HF[pp];ii=pp;}HK[ii]=q;HF[ii]=f;}}
 N.pf.lastExp=exp;const out=[];for(let k=best;k>=0;k=PA[k]){out.push(k);if(k===s)break;}out.reverse();return {cells:out,reached:best===g};};
/* วางเส้นทางจาก (ax,az) ไป (x,z) สำหรับรัศมี r → {pts:[[x,z]..], x,z (ปลายจริง), reach (ถึงจุดที่ขอ), ok} */
NP.plan=function(ax,az,x,z,r,dyn){const N=this,t0=performance.now(),thr=r+.03;
 const done=v=>{const ms=performance.now()-t0;N.pf.plans++;N.pf.planMs+=ms;N.pf.planMax=Math.max(N.pf.planMax,ms);N.pf.acc+=ms;return v;};
 if(!N.ready)return done({ok:false});
 const R=scratch(N.n),DY=R.DY;R.dgen++;if(dyn)dyn.forEach(c=>{const rc=Math.ceil(c[2]/N.cs)+1,ci=Math.floor((c[0]-N.x0)/N.cs),cj=Math.floor((c[1]-N.z0)/N.cs);for(let j=cj-rc;j<=cj+rc;j++)for(let i=ci-rc;i<=ci+rc;i++){if(i<0||j<0||i>=N.nx||j>=N.nz)continue;const dx=N.x0+(i+.5)*N.cs-c[0],dz=N.z0+(j+.5)*N.cs-c[1];if(dx*dx+dz*dz<c[2]*c[2])DY[j*N.nx+i]=R.dgen;}});
 /* จุดเริ่ม: ช่องว่างใกล้ตัวที่สุด (เกาะ/component ดูจากตารางนิ่ง ไม่นับตัวละครอื่น) · ถ้าช่องนั้นมีตัวละครอื่นขวาง → ช่องว่างใกล้สุดในเกาะเดียวกัน */
 let s=N.cell(ax,az);if(s<0||N.D[s]<thr)s=N.nearest(ax,az,thr,-1,1.2,true);if(s<0)return done({ok:false});
 const cmp=N.C[s]>0&&thr<=RP+.03?N.C[s]:-1;if(DY[s]===R.dgen){s=N.nearest(ax,az,thr,cmp,1.5);if(s<0)return done({ok:false});}
 let gc=N.cell(x,z),exact=gc>=0&&N.free(x,z,r+.02)&&!(dyn&&dyn.some(c=>Math.hypot(x-c[0],z-c[1])<c[2]));
 if(gc<0||N.D[gc]<thr||(cmp>0&&N.C[gc]!==cmp)||DY[gc]===R.dgen){gc=N.nearest(x,z,thr,cmp,30);exact=false;if(gc<0)return done({ok:false});}
 const A=N.astar(s,gc,thr,60000);const pts=A.cells.map(k=>[N.cx(k),N.cz(k)]);
 const last=pts[pts.length-1];let gx=last[0],gz=last[1],reach=false;
 if(A.reached&&exact&&N.los(gx,gz,x,z,r,null,dyn)){pts.push([x,z]);gx=x;gz=z;reach=true;}
 /* string-pulling: กระโดดไกลสุดที่มองเห็น (ขยายทีละสองเท่า แล้วหาแบบทวิภาค) */
 const st0=N.sdNear(ax,az,r+.1,null),P=[[ax,az]].concat(pts),out=[];let i=0;
 while(i<P.length-1){const vis=j=>N.los(P[i][0],P[i][1],P[j][0],P[j][1],r,i===0?st0:null,dyn);let j=i+1,step=1;
  while(j+step<P.length&&vis(j+step)){j+=step;step*=2;}let hi=Math.min(P.length-1,j+step);while(hi-j>1){const m=(j+hi)>>1;if(vis(m))j=m;else hi=m;}
  out.push(P[j]);i=j;}
 return done({ok:true,pts:out,x:gx,z:gz,reach:reach||Math.hypot(gx-x,gz-z)<.05});};

/* ---------- 5) ตัวละคร ---------- */
/* N.bind(key,obj,o): ผูก/เปลี่ยน obj ของตัวละครชื่อ key · o: {r, mass, anchored, speed, turn, face:'z'|'x' (สัตว์หันหัว +X), turnFirst, yf(x,z), onMove(a)} */
NP.bind=function(key,obj,o){const N=this;let a=key?N.agents.find(q=>q.key===key):null;if(!obj){if(a)N.drop(a);return null;}
 if(a&&a.o===obj){if(o)Object.assign(a,o);return a;}if(a)N.drop(a);
 a=Object.assign({key,o:obj,r:.2,mass:1,anchored:false,speed:2.3,turn:10,face:'z',path:null,k:0,goal:null,stuck:0,stT:0,stRem:0,moved:false,dirty:1},o||{});N.agents.push(a);return a;};
NP.drop=function(a){const i=this.agents.indexOf(a);if(i>=0)this.agents.splice(i,1);};
/* สั่งเดินไป (x,z) → {x,z,reach} หรือ null (ไปไม่ได้เลย) */
NP.go=function(a,x,z,quiet,dyn){const N=this,p=a.o.position,R=N.plan(p.x,p.z,x,z,a.r,dyn);if(!R.ok){if(!quiet){a.path=null;}return null;}
 a.path=R.pts;a.k=0;a.goal={tx:x,tz:z,x:R.x,z:R.z,reach:R.reach};a.stuck=0;a.stT=0;a.stRem=N.remain(a);a.last=R;return {x:R.x,z:R.z,reach:R.reach,n:R.pts.length};};
NP.stop=function(a){a.path=null;a.goal=null;};
NP.remain=function(a){if(!a.path)return 0;const p=a.o.position;let s=0,px=p.x,pz=p.z;for(let i=a.k;i<a.path.length;i++){s+=Math.hypot(a.path[i][0]-px,a.path[i][1]-pz);px=a.path[i][0];pz=a.path[i][1];}return s;};
/* ดันออกจากรูปทรง + ขอบโลก (รวมแรงทุกชิ้นที่ทับ ทำซ้ำ ≤ 4 รอบ · ดันต่อครั้งไม่เกิน .3 ม. กันกระโดด) */
const PO={nx:0,nz:0,s:null},GR={x:0,z:0};
NP.statics=function(a){const N=this,p=a.o.position,r=a.r,rt=Math.min(r,RT);let hit=false,tot=0;
 for(let it=0;it<4;it++){let px=0,pz=0,any=false;const hx=N.hx,R=r+.02,i0=Math.max(0,Math.floor((p.x-R-N.x0)/HB)),i1=Math.min(hx-1,Math.floor((p.x+R-N.x0)/HB)),j0=Math.max(0,Math.floor((p.z-R-N.z0)/HB)),j1=Math.min(N.hz-1,Math.floor((p.z+R-N.z0)/HB));
  const st=++N.hstamp,HS=N.hs,S=N.shapes;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const L=N.hash[j*hx+i];if(!L)continue;for(let m=0;m<L.length;m++){const id=L[m];if(HS[id]===st)continue;HS[id]=st;const s=S[id];
    if(p.x<s.x0-r||p.x>s.x1+r||p.z<s.z0-r||p.z>s.z1+r)continue;const d=sd(s,p.x,p.z,PO);if(d<r){const k=r-d+1e-4;px+=PO.nx*k;pz+=PO.nz*k;any=true;}}}
  const t=N.tds(p.x,p.z,GR);if(t>-1&&t<rt){const gl=Math.hypot(GR.x,GR.z);if(gl>1e-6){const k=rt-t+1e-4;px+=GR.x/gl*k;pz+=GR.z/gl*k;any=true;}}
  if(!any)return true;const L=Math.hypot(px,pz),cap=Math.min(L,.3-tot);if(cap<=0)break;p.x+=px/L*cap;p.z+=pz/L*cap;tot+=cap;hit=true;}
 return false;};   /* true = ไม่ทับอะไรแล้ว (ตรวจครบในรอบสุดท้าย) */
/* ตำแหน่งนี้ถูกต้องไหม (ไม่ทับรูปทรง · ไม่ลงน้ำ/นอกขอบ) */
NP.valid=function(a,x,z){const t=this.tds(x,z);return t>=Math.min(a.r,RT)-1e-3&&this.sdNear(x,z,a.r+.02,null)>=a.r-1e-4;};
/* ก้าวย่อย: เลื่อน → ดันตัวละคร → ดันออกจากรูปทรง · ยังทับอยู่ (ซอกแคบกว่าตัว/มุมอับ) = ถอยกลับที่เดิม → ไม่มีวันจบเฟรมในสิ่งกีดขวาง */
NP.sub=function(a,dx,dz){const N=this,p=a.o.position,x0=p.x,z0=p.z;p.x+=dx;p.z+=dz;const hit=N.mutual(a);if(!dx&&!dz&&!hit&&!a.dirty)return true;   /* ยืนนิ่งไม่มีใครชน = ไม่ต้องตรวจ */
 if(N.statics(a)){a.dirty=0;return true;}if(a.dirty&&N.valid(a,p.x,p.z)){a.dirty=0;return true;}if(!N.valid(a,p.x,p.z)){p.x=x0;p.z=z0;if(!N.valid(a,x0,z0))N.statics(a);return false;}return true;};
/* ชนกันเบาๆ ระหว่างตัวละคร (วงกลม · แบ่งตามมวล · ยืนนิ่ง = ไม่ถูกดัน) */
NP.mutual=function(a){const N=this,p=a.o.position;let hit=false;
 for(const b of N.agents){if(b===a||b.off||!b.o.parent)continue;const q=b.o.position,dx=p.x-q.x,dz=p.z-q.z,rr=a.r+b.r;if(dx>rr||dx<-rr||dz>rr||dz<-rr)continue;const L=Math.hypot(dx,dz);if(L>=rr)continue;
  const nx=L>1e-6?dx/L:1,nz=L>1e-6?dz/L:0,ov=(rr-L)*.6;hit=true;
  if(b.anchored){p.x+=nx*ov;p.z+=nz*ov;}else{const w=b.mass/(a.mass+b.mass),bx=q.x,bz=q.z;p.x+=nx*ov*w;p.z+=nz*ov*w;q.x-=nx*ov*(1-w);q.z-=nz*ov*(1-w);if(!N.statics(b)&&!N.valid(b,q.x,q.z)&&N.valid(b,bx,bz)){q.x=bx;q.z=bz;}if(b.onMove)b.onMove(b);}}
 return hit;};
/* ต่อเฟรม: เดินตามเส้นทาง (sub-step ≤ SUB) + ชน + หันตัว → 'arrive' | 'stop' (ไปต่อไม่ได้) | null */
NP.update=function(a,dt){const N=this,t0=performance.now(),o=a.o,p=o.position;if(a.anchored||a.off||!N.ready)return null;let ev=null,hx=0,hz=0;const x0=p.x,z0=p.z;
 if(a.path){let bud=a.speed*dt;
  if(a.turnFirst){const w=a.path[a.k],dx=w[0]-p.x,dz=w[1]-p.z,ry=a.face==='x'?Math.atan2(-dz,dx):Math.atan2(dx,dz);let da=ry-o.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));bud*=Math.max(0,Math.cos(da));hx=dx;hz=dz;}
  /* ANIM (3.1c): ผู้เล่นหันตัวก่อนออกเดินเมื่อเป้าอยู่เกิน ~90° (turnFirst:2 · ค่าเริ่มของ key 'player' เมื่อมี K.LIFE) — หมุนอยู่กับที่จนเหลือ < ~30° แล้วจึงก้าว · ไม่นับเป็นติด */
  else if(a.turnFirst2||(a.turnFirst2==null&&a.key==='player'&&window.K&&K.LIFE&&K.LIFE.on)){if(a._tfP!==a.path){a._tf=0;a._tfP=a.path;}const w=a.path[a.k],dx=w[0]-p.x,dz=w[1]-p.z;if(Math.hypot(dx,dz)>.3){let da=Math.atan2(dx,dz)-o.rotation.y;da=Math.abs(Math.atan2(Math.sin(da),Math.cos(da)));
    if(a._tf?da>(o.userData&&o.userData.mv?.22:.5):da>(o.userData&&o.userData.mv?1.05:1.6)){a._tf=1;bud=0;a.stT=0;hx=dx;hz=dz;}else{a._tf=0;if(o.userData&&o.userData.mv)bud*=Math.max(.2,Math.min(1,Math.cos(da)*1.12));}}else a._tf=0;}
  let guard=0;while(a.path&&guard++<64){const w=a.path[a.k],dx=w[0]-p.x,dz=w[1]-p.z,dd=Math.hypot(dx,dz),lastW=a.k>=a.path.length-1;
   if(dd<(lastW?.02:.06)){a.k++;if(a.k>=a.path.length){a.path=null;ev='arrive';}continue;}
   if(bud<=1e-6)break;hx=dx;hz=dz;const s=Math.min(bud,dd,SUB);N.sub(a,dx/dd*s,dz/dd*s);bud-=s;}
  /* ติด: ระยะที่เหลือลดลงน้อยกว่า 25% ของที่ควรใน .4 วิ → วางใหม่หลบตัวอื่น (2 ครั้ง) → หยุด */
  if(a.path){a.stT+=dt;if(a.stT>=.4){const rem=N.remain(a);if(a.stRem-rem<a.speed*a.stT*.25)a.stuck++;else a.stuck=0;a.stRem=rem;a.stT=0;
    if(a.stuck>=3){a.path=null;ev='stop';}else if(a.stuck>0&&a.goal){const dyn=N.agents.filter(b=>b!==a&&!b.off&&b.o.parent).map(b=>[b.o.position.x,b.o.position.z,b.r+a.r+.06]);const g=a.goal,k=a.stuck;
     N.go(a,g.tx,g.tz,true,dyn);a.stuck=k;if(!a.path){a.path=null;ev='stop';}}}}}
 else N.sub(a,0,0);
 if(hx||hz){const ry=a.face==='x'?Math.atan2(-hz,hx):Math.atan2(hx,hz);let dr=ry-o.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));let q=dr*Math.min(1,dt*(a._tf&&a.path?Math.min(a.turn,7):a.turn));const mv=o.userData&&o.userData.mv;if(mv&&dt>0){const w=(mv.kid?5.6:3)*dt;q=Math.max(-w,Math.min(w,q));a._w=(a._w||0)+(q/dt-(a._w||0))*Math.min(1,dt*16);q=a._w*dt;if(Math.abs(q)>Math.abs(dr)||q*dr<0){q=q*dr<0?0:dr;a._w=0;}}o.rotation.y+=q;}else a._w=0;
 a.moved=Math.abs(p.x-x0)+Math.abs(p.z-z0)>1e-6;if(a.moved){if(a.yf)p.y=a.yf(p.x,p.z);if(a.onMove)a.onMove(a);}
 const dt0=performance.now()-t0;N.pf.acc+=dt0;N.pf.upd+=dt0;return ev;};
/* ขยับเอง (จอยสติ๊ก/ทดสอบ): เลื่อน (dx,dz) แบบ sub-step + ชน → ระยะที่ขยับได้จริง */
NP.move=function(a,dx,dz){const N=this,p=a.o.position,L=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(L/SUB)),x0=p.x,z0=p.z;for(let i=0;i<n;i++)N.sub(a,dx/n,dz/n);
 if(a.yf)p.y=a.yf(p.x,p.z);if(a.onMove)a.onMove(a);return Math.hypot(p.x-x0,p.z-z0);};

/* ---------- 6) สัตว์เดินเล่น (แทน K.P3.roam เมื่อฉากมี st.nav) ---------- */
if(P3&&!P3._navRoam&&P3.roam){P3._navRoam=1;
 P3.roam=(A,o)=>{o=o||{};const st=A.st,r=K.rng(o.seed||7),p=A.g.position,home=o.home||[p.x,p.z],R=o.r||2,sp=o.speed||.5,hf=o.hf||(()=>p.y),S={mode:A.clip||'Idle',t:.5+r()*4,tx:0,tz:0},d0=new T.Object3D(),big=A.name==='buffalo';
  if(A.acts.Walk)A.acts.Walk.timeScale=o.walkScale||1;
  const blob=()=>{const b=o.blob;if(!b)return;d0.position.set(p.x,p.y+.04,p.z);d0.scale.set(b.s,1,b.s*.8);d0.updateMatrix();b.im.setMatrixAt(b.i,d0.matrix);b.im.instanceMatrix.needsUpdate=true;};blob();
  let ag=null,navOk=null;
  const settle=()=>{S.mode=r()<(o.graze==null?.6:o.graze)?'Graze':'Idle';S.t=(S.mode==='Graze'?4:1.5)+r()*5;A.play(S.mode,.35);};
  const tick=(t,d)=>{const N=st.nav;if(A.dead||!st.scene){const i=st.ticks.indexOf(tick);if(i>=0)st.ticks.splice(i,1);if(ag&&N)N.drop(ag);return;}
   if(N&&N.ready&&navOk===null){navOk=!!R&&N.free(home[0],home[1],.14);if(navOk){ag=N.bind(null,A.g,{r:big?.5*(A.g.scale.x||1):.14,mass:big?6:.3,speed:sp,face:'x',turnFirst:true,turn:3.5,yf:hf,onMove:blob,kind:A.name});if(S.mode==='Walk')settle();}}
   if(ag){
    if(S.mode==='Walk'){const ev=N.update(ag,d);if(ev||!ag.path)settle();return;}
    N.update(ag,d);S.t-=d;if(S.t>0)return;
    if(r()<.62){for(let i=0;i<6&&S.mode!=='Walk';i++){const a=r()*6.2832,q=Math.sqrt(r())*R,x=home[0]+Math.cos(a)*q,z=home[1]+Math.sin(a)*q;
      if((!o.ok||o.ok(x,z))&&N.free(x,z,big&&K.MV&&K.MV.on?1.25*(A.g.scale.x||1):ag.r)){const g=N.go(ag,x,z,true);if(g&&g.reach){S.mode='Walk';A.play('Walk',.3);}else N.stop(ag);}}if(S.mode!=='Walk')S.t=1;}
    else{S.mode=S.mode==='Graze'?'Idle':'Graze';S.t=3+r()*5;A.play(S.mode,.4);}return;}
   /* แบบเดิม (ยังไม่มี nav / บ้านอยู่นอกเขตเดิน) */
   if(S.mode==='Walk'){const dx=S.tx-p.x,dz=S.tz-p.z,dd=Math.hypot(dx,dz);
    if(dd<.08)settle();
    else{let da=Math.atan2(-dz,dx)-A.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));A.g.rotation.y+=da*Math.min(1,d*3.5);const stp=Math.min(dd,sp*d*Math.max(0,Math.cos(da)));p.x+=dx/dd*stp;p.z+=dz/dd*stp;p.y=hf(p.x,p.z);blob();}}
   else{S.t-=d;if(S.t>0)return;
    if(r()<.62){for(let i=0;i<6&&S.mode!=='Walk';i++){const a=r()*6.2832,q=Math.sqrt(r())*R,x=home[0]+Math.cos(a)*q,z=home[1]+Math.sin(a)*q;if(!o.ok||o.ok(x,z)){S.tx=x;S.tz=z;S.mode='Walk';A.play('Walk',.3);}}if(S.mode!=='Walk')S.t=1;}
    else{S.mode=S.mode==='Graze'?'Idle':'Graze';S.t=3+r()*5;A.play(S.mode,.4);}}};
  tick._roam=1;st.ticks.push(tick);A.S=S;A.nav=()=>ag;return A;};}

/* ---------- 7) ดีบัก (รุ่น -dev เท่านั้น) ---------- */
NP.debug=function(on){const N=this;if(on&&!(window.H1_CFG&&H1_CFG.dev))return;if(!N.st.scene)return;
 if(!on){if(N.dbg){N.dbg.forEach(m=>{if(m.parent)m.parent.remove(m);m.geometry.dispose();m.material.dispose();});N.dbg=null;}return;}
 if(N.dbg)return;const mk=(col,fill,op)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(6),3));const mt=fill?new T.MeshBasicMaterial({color:col,depthTest:false,transparent:true,opacity:op||.28,fog:false,toneMapped:false,side:T.DoubleSide}):new T.LineBasicMaterial({color:col,depthTest:false,transparent:true,opacity:.95,fog:false,toneMapped:false});
  const m=fill?new T.Mesh(g,mt):new T.LineSegments(g,mt);m.frustumCulled=false;m.renderOrder=fill?998:999;m.name='navdbg';N.st.scene.add(m);return m;};
 N.dbg=[mk(0xff2a2a),mk(0xffa020),mk(0x2aa8ff),mk(0x30ff60),mk(0xffff40),mk(0xff2a2a,1),mk(0xffa020,1),mk(0x30ff60,1,.35)];N.dbgStatic();N.dbgDyn();};
const setLines=(m,arr)=>{const n=arr.length/3;let a=m.geometry.attributes.position;if(a.count<n){m.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(Math.max(n,a.count*2)*3),3));a=m.geometry.attributes.position;}a.array.set(arr);a.needsUpdate=true;m.geometry.setDrawRange(0,n);};
NP.dbgY=function(x,z){return (this.hf?Math.max(this.o.yMin==null?-9:this.o.yMin,this.hf(x,z)):0)+.06;};
/* จุดรอบขอบรูปทรง (รวมขอบมน) */
const ring=s=>{const P=[];if(s.k===0){for(let i=0;i<20;i++){const a=i/20*6.2832;P.push([s.x+Math.cos(a)*s.r,s.z+Math.sin(a)*s.r]);}}
 else if(s.k===1){const dx=s.bx-s.ax,dz=s.bz-s.az,a0=Math.atan2(dz,dx);for(let i=0;i<=8;i++){const a=a0-Math.PI/2+i/8*Math.PI;P.push([s.bx+Math.cos(a)*s.r,s.bz+Math.sin(a)*s.r]);}for(let i=0;i<=8;i++){const a=a0+Math.PI/2+i/8*Math.PI;P.push([s.ax+Math.cos(a)*s.r,s.az+Math.sin(a)*s.r]);}}
 else{for(let i=0;i<s.n;i++){const j=(i+1)%s.n;P.push([s.px[i]+s.nx[i]*s.r,s.pz[i]+s.nz[i]*s.r],[s.px[j]+s.nx[i]*s.r,s.pz[j]+s.nz[i]*s.r]);}}return P;};
NP.outline=function(s,L,F){const N=this,P=ring(s),n=P.length;let cx=0,cz=0;P.forEach(p=>{cx+=p[0]/n;cz+=p[1]/n;});const cy=N.dbgY(cx,cz);
 for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],ya=N.dbgY(a[0],a[1]),yb=N.dbgY(b[0],b[1]);L.push(a[0],ya,a[1],b[0],yb,b[1]);if(F)F.push(cx,cy,cz,a[0],ya,a[1],b[0],yb,b[1]);}};
NP.dbgStatic=function(){const N=this;if(!N.dbg)return;const A=[],M=[],W=[],FA=[],FM=[];N.shapes.forEach(s=>N.outline(s,s.man?M:A,s.man?FM:FA));
 const nx=N.nx,nz=N.nz,Wm=N.W,x0=N.x0,z0=N.z0,y=(x,z)=>N.dbgY(x,z);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*nx+i;if(i+1<nx&&Wm[k]!==Wm[k+1]){const x=x0+(i+1)*this.cs,za=z0+j*this.cs,zb=za+this.cs;W.push(x,y(x,za),za,x,y(x,zb),zb);}if(j+1<nz&&Wm[k]!==Wm[k+nx]){const z=z0+(j+1)*this.cs,xa=x0+i*this.cs,xb=xa+this.cs;W.push(xa,y(xa,z),z,xb,y(xb,z),z);}}
 setLines(N.dbg[0],A);setLines(N.dbg[1],M);setLines(N.dbg[2],W);setLines(N.dbg[5],FA);setLines(N.dbg[6],FM);};
NP.dbgDyn=function(){const N=this;if(!N.dbg)return;const C=[],P=[],F=[];
 N.agents.forEach(a=>{if(!a.o.parent)return;const p=a.o.position;N.outline({k:0,x:p.x,z:p.z,r:a.r},C,F);if(a.path){let px=p.x,pz=p.z;for(let i=a.k;i<a.path.length;i++){const q=a.path[i];P.push(px,N.dbgY(px,pz)+.02,pz,q[0],N.dbgY(q[0],q[1])+.02,q[1]);px=q[0];pz=q[1];}}});
 setLines(N.dbg[3],C);setLines(N.dbg[4],P);setLines(N.dbg[7],F);};
})();
