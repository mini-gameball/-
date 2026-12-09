/* หลักวางแผนที่ "ระยะ 3 เท่า" (ทีม MAP3 · 8 ธ.ค. 2026 · เจ้าของสั่ง: จุดต่างๆ ติดกันเกิน → ห่าง 3 เท่า มีที่วิ่งโล่ง มีทางเดิน แยกส่วนชัด) — K.MAP3
   โหลด: core/config.js engine[] ต่อจาก world.js (ก่อนตัวสร้างฉากทุกตัว) · ไม่มีไฟล์/โมเดลภายนอก
   หลัก (ใช้กับฉากปัจจุบันและฉากในอนาคตทุกฉาก):
     1) ฉาก = "กลุ่ม" (cluster) หลายกลุ่ม · ของในกลุ่มวางชิดกันตามขนาดจริง (เรือน+ของรอบเรือน · ลาน · แผง) = ผังย่อเดิม
     2) จุดยึดของกลุ่ม c = จุดปลายทางเดิน (หมุด/ป้าย) ของกลุ่มนั้น · ตำแหน่งใหม่ = c + (S-1)*(c - O)  (S = 3 · O = จุดอ้างของฉาก) → ระยะจุดปลายทางต่อจุดปลายทาง = S เท่าพอดี
        ของทุกชิ้นในกลุ่มเลื่อนด้วย offset เดียวกัน d = (S-1)*(c-O) → รูปกลุ่มไม่เปลี่ยน (กล้องใกล้/มินิเกม/จุดยืนเดิมใช้ได้)
     3) พื้นระหว่างกลุ่ม = ทุ่งโล่ง (วิ่งได้ ไม่มีสิ่งกีดขวางบนทาง) + ทางดินลูกรังเชื่อมทุกจุดปลายทาง (ไม่มีทางตัน: ทุกจุดมีทางเข้า ≥ 1 เส้น และโครงข่ายต่อถึงกันหมด)
     4) ขอบกลุ่มเห็นด้วยตา: รั้วไม้ไผ่ / แนวต้นไม้ / คันนา / ลานดินคนละสี — ไม่ใช้ป้ายข้อความ
     5) ของแต่งระหว่างทาง = instance ของชุดที่ฉากมีอยู่แล้ว (ไม่เพิ่ม draw call) · ห่างทางเดิน ≥ 1.6 ม.
     6) เดินไกล > 12 ม. (K.MAP3.FAR) = วิ่งอัตโนมัติ (K.MAP3.pace) → จุดไกลสุดถึงใน ≤ ~25 วิ · เงา = กรอบเงาตามผู้เล่น (K.MAP3.shadow)
   ใช้:  const L=K.MAP3.lay({O:[x,z],cl:[{id,c:[x,z],sh:[[x0,z0,x1,z1]|[x,z,r],…]}]})   (พิกัด "ผังเดิม")
         L.f(x,z) → [X,Z] ใหม่ · L.of(x,z) → ดัชนีกลุ่ม (กลุ่มที่ใกล้สุด) · L.inv(X,Z) → {k,x,z,sd} (กลุ่มที่ใกล้สุดในโลกใหม่ + พิกัดผังเดิม + ระยะถึงขอบกลุ่ม: ลบ = อยู่ใน)
         L.list(arr,ix,iz) / L.kids([กลุ่ม three]) = ย้ายรายการ/ลูกของกลุ่มที่สร้างด้วยพิกัดผังเดิมไปโลกใหม่ (ครั้งเดียว · ติดธง userData.m3) */
(function(){
'use strict';
if(!window.K||K.MAP3)return;
const T=THREE;
const M=K.MAP3={S:3,WALK:2.3,RUN:4.6,FAR:12,SHD:5};
const sdS=(s,x,z)=>{if(s.length===3)return Math.hypot(x-s[0],z-s[1])-s[2];const dx=Math.max(s[0]-x,x-s[2]),dz=Math.max(s[1]-z,z-s[3]);return dx>0&&dz>0?Math.hypot(dx,dz):Math.max(dx,dz);};
M.segD=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l<1e-9?0:Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);};
/* ---------- ผังกลุ่ม ---------- */
M.lay=function(o){const S=o.S||M.S,O=o.O||[0,0],cl=o.cl.map(q=>Object.assign({},q,{d:q.d||[(S-1)*(q.c[0]-O[0]),(S-1)*(q.c[1]-O[1])]})),n=cl.length;
 const sd=(k,x,z)=>{const sh=cl[k].sh;let m=1e9;for(let i=0;i<sh.length;i++){const v=sdS(sh[i],x,z);if(v<m)m=v;}return m;};
 const L={S,O,cl,sd,
  k(id){return cl.findIndex(q=>q.id===id);},
  d(id){return cl[typeof id=='number'?id:L.k(id)].d;},
  of(x,z){let b=0,m=1e9;for(let k=0;k<n;k++){const v=sd(k,x,z);if(v<m){m=v;b=k;}}return b;},
  f(x,z,id){const d=id!=null?L.d(id):cl[L.of(x,z)].d;return [x+d[0],z+d[1]];},
  f3(p,id){const q=L.f(p[0],p[2],id);return [q[0],p[1],q[1]];},
  inv(X,Z){let b=0,m=1e9;for(let k=0;k<n;k++){const d=cl[k].d,v=sd(k,X-d[0],Z-d[1]);if(v<m){m=v;b=k;}}const d=cl[b].d;return {k:b,id:cl[b].id,x:X-d[0],z:Z-d[1],sd:m};},
  /* รายการ [..x..z..] (ดัชนี ix,iz) → โลกใหม่ */
  list(A,ix,iz){A.forEach(q=>{const m=L.f(q[ix],q[iz]);q[ix]=m[0];q[iz]=m[1];});return A;},
  /* รูปทรงชนของ K.NAV ({c}|{box}|{cap}|{line}|{poly}) → โลกใหม่ (ทั้งรูปเลื่อนด้วยกลุ่มของจุดกึ่งกลาง ไม่ยืด) */
  shape(q){const r=Object.assign({},q);let cx,cz,pts=q.line||q.poly;if(q.c){cx=q.c[0];cz=q.c[1];}else if(q.box){cx=q.box[0];cz=q.box[1];}else if(q.cap){cx=(q.cap[0]+q.cap[2])/2;cz=(q.cap[1]+q.cap[3])/2;}
   else if(pts){cx=0;cz=0;pts.forEach(p=>{cx+=p[0];cz+=p[1];});cx/=pts.length;cz/=pts.length;}else return r;
   const d=cl[L.of(cx,cz)].d;if(q.c)r.c=[q.c[0]+d[0],q.c[1]+d[1],q.c[2]];if(q.box){r.box=q.box.slice();r.box[0]+=d[0];r.box[1]+=d[1];}if(q.cap)r.cap=[q.cap[0]+d[0],q.cap[1]+d[1],q.cap[2]+d[0],q.cap[3]+d[1],q.cap[4]];
   if(q.line)r.line=q.line.map(p=>[p[0]+d[0],p[1]+d[1]]);if(q.poly)r.poly=q.poly.map(p=>[p[0]+d[0],p[1]+d[1]]);return r;},
  /* ลูกชั้นแรกของกลุ่ม three ที่สร้างด้วยพิกัดผังเดิม → เลื่อนทั้งชิ้นตามกลุ่มของจุดยึด (position หรือกึ่งกลางกรอบถ้า position = 0) */
  kids(groups,pick){const b=new T.Box3(),v=new T.Vector3();groups.forEach(g=>{if(!g)return;g.updateMatrixWorld(true);g.children.forEach(c=>{if(c.userData.m3)return;c.userData.m3=1;let x=c.position.x,z=c.position.z;
    if(Math.abs(x)<1e-6&&Math.abs(z)<1e-6){b.setFromObject(c);if(b.isEmpty())return;b.getCenter(v);x=v.x;z=v.z;}
    const d=pick?pick(x,z,c):cl[L.of(x,z)].d;if(!d)return;c.position.x+=d[0];c.position.z+=d[1];});});}};
 return L;};
/* ---------- ทางเดิน: เส้นหักหลายเส้น [[จุด…],กว้าง] → ฟังก์ชันน้ำหนัก 0..1 + ระยะถึงทางที่ใกล้สุด ---------- */
M.paths=function(P){const S=[];P.forEach(q=>{const pts=q[0],w=q[1]||1;for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1];S.push([a,b,w,Math.min(a[0],b[0])-w-2.2,Math.max(a[0],b[0])+w+2.2,Math.min(a[1],b[1])-w-2.2,Math.max(a[1],b[1])+w+2.2]);}});
 const dist=(x,z)=>{let m=1e9;for(let i=0;i<S.length;i++){const s=S[i];if(x<s[3]-m||x>s[4]+m||z<s[5]-m||z>s[6]+m)continue;const d=M.segD(x,z,s[0],s[1])-s[2]*.5;if(d<m)m=d;}return m;};   /* ระยะถึงขอบทาง (ลบ = อยู่บนทาง) */
 const k=(x,z)=>{let m=0;for(let i=0;i<S.length;i++){const s=S[i];if(x<s[3]||x>s[4]||z<s[5]||z>s[6])continue;const v=K.ss(s[2]*.5+.35,s[2]*.5-.25,M.segD(x,z,s[0],s[1]));if(v>m)m=v;}return m;};
 return {k,dist,segs:S,P};};
/* สีทุ่งระหว่างกลุ่ม (หญ้าเขียวอมเหลือง มีหย่อมดินแดง) + สีทางลูกรัง (มีก้อนกรวด) */
M.meadow=(x,z,o)=>{o=o||{};const n=K.fbm(x*.11+5,z*.11+2),n2=K.noise(x*1.6,z*1.6),n3=K.fbm(x*.5+9,z*.5+4);let c=K.mix(o.a||0x7d9c40,o.b||0x94a644,n2);c=K.mix(c,o.dry||0xb0a04e,K.ss(.5,.75,n)*.55);c=K.mix(c,o.soil||0x9a6238,K.ss(.62,.8,n3)*.35);return c;};
M.gravel=(x,z,o)=>{o=o||{};const n2=K.noise(x*2.3,z*2.3),sp=K.h2(Math.floor(x*2.2),Math.floor(z*2.2));let c=K.mix(o.a||0xb9784a,o.b||0xa5683e,n2);if(sp>.86)c=K.mix(c,0x8a7a68,.6);else if(sp<.1)c=K.mix(c,0xd0a070,.5);return c;};
/* ---------- เงา: กรอบเงาตามผู้เล่น (แผนที่เงาเรนเดอร์ใหม่เฉพาะเมื่อเดินเกิน SHD ม.) ---------- */
M.shadow=(st,x,z,force)=>{const sun=st&&st.sun;if(!sun)return;const u=st._m3s||(st._m3s={x:1e9,z:1e9,off:sun.position.clone().sub(sun.target.position)});
 if(!force&&Math.abs(x-u.x)<M.SHD&&Math.abs(z-u.z)<M.SHD)return;u.x=x;u.z=z;sun.target.position.set(x,0,z);sun.position.set(x,0,z).add(u.off);sun.target.updateMatrixWorld();sun.updateMatrixWorld();if(K.r)K.r.shadowMap.needsUpdate=true;};
/* ---------- เดินไกล = วิ่งอัตโนมัติ: ปรับความเร็วของตัวละครใน K.NAV ตามระยะที่เหลือ + ท่า Walk/Run (ติดชน = ยืน ตาม K.CAM3.walkAnim) ---------- */
M.pace=(nav,a,p,rd,walking)=>{const u=p.userData;if(a&&a.speed0==null)a.speed0=a.speed;if(!walking||!a){if(a)a.speed=a.speed0;u._m3run=0;u._m3v=null;return;}
 const rem=nav&&a.path?nav.remain(a):0;if(u._m3v==null)u._m3v=a.speed0;
 if(!u._m3run&&rem>M.FAR)u._m3run=1;else if(u._m3run&&rem<2.2)u._m3run=0;
 const want=u._m3run?M.RUN:a.speed0;u._m3v+=(want-u._m3v)*Math.min(1,rd*3);a.speed=u._m3v;   /* ฉากที่ bind ทุกเฟรม (ชุมทาง) ตั้ง speed กลับค่าเดิม → เก็บความเร็วปัจจุบันไว้ที่ตัวละคร แล้วเรียก pace ก่อน nav.update */
 const idle=u._wa&&u._wa.idle,clip=a.speed>3.3?'Run':'Walk';if(!idle&&(u.actName==='Walk'||u.actName==='Run')&&u.actName!==clip&&u.clips&&u.clips.find(c=>c.name===clip))K.play(p,clip,.25);
 const act=u.act;if(act&&!idle&&u.actName==='Run'){const ts=Math.max(.8,Math.min(1.2,a.speed/3.9));if(act.timeScale!==ts)act.timeScale=ts;}};
M.paceOff=(a,p)=>{if(a&&a.speed0!=null)a.speed=a.speed0;if(p&&p.userData){p.userData._m3run=0;const u=p.userData;if(u.mx&&u.clips)['Run'].forEach(n=>{const c=u.clips.find(q=>q.name===n);if(c)u.mx.clipAction(c).timeScale=1;});}};
/* ---------- กิจกรรมเล็กๆ เมื่อเดินผ่าน (เจ้าของสั่ง 8 ธ.ค. 19:16 · บรรยากาศล้วน ไม่มีรางวัล/ปุ่ม/เสียงใหม่) ----------
   K.MAP3.life(st,{spots:[[x,y,z,ชนิด]],who:()=>ตัวผู้เล่น|null}) — Points ชุดเดียว (1 draw ต่อฉาก) · ชนิด 'fly' = ผีเสื้อ/แมลงปอเกาะพุ่มไม้ บินวนขึ้นเมื่อผู้เล่นเข้าใกล้ 3.2 ม. แล้วกลับมาเกาะ
   'leaf' = ใบไม้ร่วงโปรยจากร่มไม้เมื่อเดินผ่าน · คำนวณเฉพาะจุดที่กำลังทำงาน (ไกล = ไม่กิน CPU) · ระดับต่ำ = จำนวนต่อจุดลดลง */
M.life=(st,o)=>{const S=o.spots||[];if(!S.length||!st||!st.scene)return null;const low=K.P3&&K.P3.lv&&K.P3.lv()>=2,per=low?3:5,n=S.length*per,P=new Float32Array(n*3),C=new Float32Array(n*3),r=K.rng(o.seed||4141),A=[];
 const FC=[[1,.86,.3],[1,.6,.25],[.95,.95,.9],[.55,.8,1],[.9,.5,.7]],LC=[[.86,.72,.25],[.6,.72,.28],[.8,.5,.22]];
 S.forEach((q,i)=>{const leaf=q[3]==='leaf';A.push({t0:-99,leaf,sd:[],arm:true});for(let k=0;k<per;k++){const j=i*per+k,a=r()*6.28,d=.25+r()*.6,c=(leaf?LC:FC)[Math.floor(r()*(leaf?3:5))];A[i].sd.push([a,d,r(),r()]);
   P[j*3]=q[0]+Math.cos(a)*d;P[j*3+1]=leaf?-9:q[1]+.25+r()*.5;P[j*3+2]=q[2]+Math.sin(a)*d;C[j*3]=c[0];C[j*3+1]=c[1];C[j*3+2]=c[2];}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));
 const tx=K.tex(32,32,(c)=>{c.fillStyle='#fff';c.beginPath();c.ellipse(9,13,8,10,-.5,0,6.3);c.ellipse(23,13,8,10,.5,0,6.3);c.fill();c.fillRect(15,8,2,18);});
 const m=new T.Points(g,new T.PointsMaterial({size:low?.2:.17,map:tx,vertexColors:true,transparent:true,alphaTest:.35,depthWrite:false,sizeAttenuation:true}));m.frustumCulled=false;m.name='m3life';st.scene.add(m);
 const L={m,spots:S,A,fired:0};st.ticks.push((t,d)=>{const p=o.who&&o.who();let any=false;for(let i=0;i<S.length;i++){const q=S[i],a=A[i],u=t-a.t0,D=a.leaf?4.2:7.5;
   if(u>D+2&&p&&p.visible!==false){const dx=p.position.x-q[0],dz=p.position.z-q[2],dd=dx*dx+dz*dz;if(dd>25)a.arm=true;else if(a.arm&&dd<10.2){a.arm=false;a.t0=t;L.fired++;}continue;}   /* ยืนนิ่งในระยะ = ไม่บินซ้ำ · ต้องเดินออกเกิน 5 ม. แล้วกลับมา */
   if(u>D+.2)continue;any=true;const e=Math.min(1,u/D);for(let k=0;k<per;k++){const j=(i*per+k)*3,s=a.sd[k],ph=t*(a.leaf?1.6:5.5)+s[0]*3;
    if(a.leaf){const f=Math.min(1,Math.max(0,(u-s[2]*.9)/3));P[j]=q[0]+Math.cos(s[0])*(s[1]*1.6)+Math.sin(ph)*.35;P[j+1]=f>=1||u<s[2]*.9?-9:q[1]+3.1*(1-f)+.05;P[j+2]=q[2]+Math.sin(s[0])*(s[1]*1.6)+Math.cos(ph*.8)*.3;}
    else{const up=Math.sin(Math.min(1,e*1.15)*Math.PI),rr=s[1]+up*(.9+s[3]);P[j]=q[0]+Math.cos(s[0]+up*2.4*(s[2]-.5)*4)*rr+Math.sin(ph)*.12*up;P[j+1]=q[1]+.25+s[2]*.5+up*(1.3+s[3]*.9)+Math.sin(ph*1.7)*.08*up;P[j+2]=q[2]+Math.sin(s[0]+up*2.4*(s[2]-.5)*4)*rr+Math.cos(ph)*.12*up;}}}
  if(any)g.attributes.position.needsUpdate=true;});return L;};
/* ---------- MAP3b (9 ธ.ค. 2026 · เจ้าของ: ภาพรวมชุมทาง = เรือนชิดล้อมรางแบบเดิม · ลงเดิน = ขยาย 3 เท่า) — K.MAP3.W ----------
   ฉาก "สร้างครั้งเดียวด้วยผังกว้าง" (ชน/นำทาง/จุดยืน = ผังกว้างเสมอ) · ผังชิด = บิดตำแหน่งตอนวาดในเชดเดอร์ (uM3w.x = m: 0 กว้าง → 1 ชิด) ไม่ย้ายอ็อบเจกต์ ไม่สร้างอะไรต่อเฟรม
   กฎ (พิกัดโลก · D = ระยะเลื่อนย่าน · แกนกลาง = วงกลมรัศมี R ∪ กรอบสถานี):
     แกนกลาง = อยู่กับที่ · ย่าน (|x|≥D และ |z|≥D) = เลื่อนเข้าแกนละ D·m ทั้งชิ้น (ชิ้นที่มีจุดยึด: instance/ตัวละคร/โมเดลเดี่ยว ใช้จุดยึดตัดสิน → ไม่บิดรูป · mesh รวม (จุดยึด 0,0) ตัดสินรายจุด)
     ทุ่งระหว่างย่าน = บีบเข้าแนวแกน + ของจมลงใต้ดิน (uM3w.w) · พื้น (define M3G) = บีบอย่างเดียว ส่วนที่ทับแกนกลางจมหลบ · define M3H = ของทุ่งล้วน (จมเสมอ) · นอกเกาะ (รัศมี 40–46 ขึ้นไป) = ดึงเข้าตามแนวรัศมี D·m แล้วค่อยๆ หมดที่ 150 ม. (ฉากไกลไม่ถูกบีบแบน)
   ใช้: W.cfg({D,R,st:[ครึ่งกว้าง,z0,z1]}) · W.bind(st) (บิดเฉพาะตอนเรนเดอร์ฉากนี้) · W.set(m) · W.f(x,z)→W.o[0..2] (ตำแหน่งบนจอของจุดผังกว้าง · K.proj ห่อให้แล้ว) · W.scan(scene) (วัสดุเชดเดอร์เขียนเอง) · W.sea(mat) · W.tag(root,'M3G'|'M3H') */
M.W=(function(){
 const U={value:new T.Vector4(0,15,7.465,0)},UC={value:new T.Vector4(3.9,-13.7,-6.9,1.2)},W={U,UC,m:0,k:0,on:false,st:null,o:[0,0,0]},SC=T.ShaderChunk;
 const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
 const PARS=`
#ifndef M3W_PARS
#define M3W_PARS
uniform vec4 uM3w;
uniform vec4 uM3c;
vec3 m3P;
float m3core(vec2 a,float g){return max(uM3w.z+g-length(a),min(min(uM3c.x+g-abs(a.x),a.y-uM3c.y+g),uM3c.z+g-a.y));}
vec3 m3wf(vec3 p,vec2 a,float pv){
 float m=uM3w.x,D=uM3w.y,r=length(a);
 if(r>=150.)return p;
 #if defined(M3G)||defined(M3H)
 float B=0.,g=0.;
 #else
 float B=pv*uM3c.w,g=pv*1.5;
 #endif
 if(m3core(a,g)>0.)return p;
 vec2 aa=abs(a),k=vec2(aa.x>=D-B?D:aa.x,aa.y>=D-B?D:aa.y),off=-sign(a)*k*m;
 float t=smoothstep(40.,46.,r);
 if(t>0.)off=mix(off,-a/r*D*m*(1.-smoothstep(44.,150.,r)),t);
 p.xz+=off;
 #ifdef M3G
 float pen=m3core(a+off,0.);
 if(pen>0.)p.y-=1.6*smoothstep(0.,.35,pen);
 #else
 bool gap=aa.x<D-B||aa.y<D-B;
 #ifdef M3H
 gap=true;
 #endif
 if(!gap&&pv<.5){vec2 q=aa-D;float l=length(q);gap=l<uM3w.z-.3&&!(a.x>0.&&a.y>0.&&q.x>4.9&&q.y>2.&&l>5.6);}
 if(gap)p.y-=uM3w.w*10.*(1.-smoothstep(34.5,38.,length(a)));
 #endif
 return p;}
#endif
`,VTX=`
vec4 m3mv(vec3 p){if(uM3w.x>0.){vec4 q=modelMatrix*vec4(p,1.);return viewMatrix*vec4(m3wf(q.xyz,q.xz,1.),1.);}return modelViewMatrix*vec4(p,1.);}
`,UN=`
uniform vec4 uM3w;
vec2 m3un(vec2 c){float m=uM3w.x,D=uM3w.y,rc=length(c);if(m<=0.||rc<uM3w.z)return c;float e=D*(1.-m),i=1./max(1.-m,.001),rg=rc+D*m;
 vec2 ac=abs(c),ax=sign(c)*vec2(ac.x>=e?ac.x+D*m:ac.x*i,ac.y>=e?ac.y+D*m:ac.y*i);
 return mix(ax,c*(1.+D*m*(1.-smoothstep(44.,150.,rg))/rc),smoothstep(40.,46.,mix(length(ax),rg,.5)));}
`;
 if(SC&&SC.common!=null&&SC.project_vertex&&SC.project_vertex.indexOf('mvPosition = modelViewMatrix * mvPosition;')>=0&&!SC._m3w){SC._m3w=1;
  SC.common=PARS+SC.common;
  SC.project_vertex=SC.project_vertex.replace('mvPosition = modelViewMatrix * mvPosition;',`if(uM3w.x>0.){vec4 m3q=modelMatrix*mvPosition;float m3v=0.;
#ifdef USE_INSTANCING
vec2 m3a=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xz;
#else
vec2 m3a=modelMatrix[3].xz;if(dot(m3a,m3a)<1e-4){m3a=m3q.xz;m3v=1.;}
#endif
m3P=m3wf(m3q.xyz,m3a,m3v);mvPosition=viewMatrix*vec4(m3P,1.);}else mvPosition = modelViewMatrix * mvPosition;
#if defined(M3C)&&defined(USE_COLOR)
vColor.rgb=mix(vColor.rgb,m3c,uM3w.x);
#endif`);
  if(SC.color_pars_vertex!=null)SC.color_pars_vertex+='\n#ifdef M3C\nattribute vec3 m3c;\n#endif';   /* M3C: สีพื้นชุดผังชิด (attribute m3c) ผสมตาม m */
  SC.worldpos_vertex+='\n#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0\nif(uM3w.x>0.)worldPosition.xyz=m3P;\n#endif';
  /* ทุกวัสดุได้ uniform ร่วม: ค่าปริยายของ onBeforeCompile + ห่อของที่ตั้งเอง (คีย์โปรแกรมคงตามโค้ดชั้นใน) · K.cut: จุดตัดใช้ตำแหน่งที่บิดแล้ว */
  const put=sh=>{sh.uniforms.uM3w=U;sh.uniforms.uM3c=UC;},DF=function(sh){put(sh);};
  Object.defineProperty(T.Material.prototype,'onBeforeCompile',{configurable:true,get(){return this._m3obc||DF;},
   set(f){if(typeof f!='function'){this._m3obc=undefined;return;}const w=function(sh,r){f.call(this,sh,r);put(sh);if(sh.vertexShader&&sh.vertexShader.indexOf('vCutW=(modelMatrix*cw).xyz;')>=0)sh.vertexShader=sh.vertexShader.replace('vCutW=(modelMatrix*cw).xyz;','vCutW=(modelMatrix*cw).xyz;if(uM3w.x>0.)vCutW=m3P;');};
    w.toString=()=>'/*m3w*/'+f.toString();this._m3obc=w;}});
  /* ผังชิด: ตำแหน่งที่วาด ≠ กรอบของอ็อบเจกต์ → ไม่คัดทิ้งด้วยกรอบกล้อง (เฉพาะตอนเรนเดอร์ฉากที่ bind และ m>0) */
  const F=T.Frustum&&T.Frustum.prototype;if(F){const io=F.intersectsObject,is=F.intersectsSprite,sp=new T.Sphere();
   /* คัดด้วยทรงกลมที่ย้ายตามกฎเดียวกัน: ชิ้นเล็ก (r≤6) เลื่อนทั้งชิ้นตามจุดกลาง (+1.5) · ชิ้นใหญ่/รวมหลายย่าน เผื่อ 22 ม. · ของทุ่งชิ้นเล็กที่จมมิดแล้ว (m=1) = ไม่วาด */
   F.intersectsObject=function(o){if(!W.on)return io.call(this,o);let b=o.boundingSphere;if(b===null&&o.computeBoundingSphere){o.computeBoundingSphere();b=o.boundingSphere;}   /* แบบ three: Instanced/Skinned ใช้ทรงกลมรวมทุกชิ้น */
    if(b===undefined||b===null){const g=o.geometry;if(!g)return true;if(g.boundingSphere===null)g.computeBoundingSphere();b=g.boundingSphere;}
    sp.copy(b).applyMatrix4(o.matrixWorld);const r=sp.radius,c=sp.center,x=c.x,z=c.z,q=W.f(x,z);if(r<=6&&q[2]===1&&W.m>=1&&!o.isSkinnedMesh&&Math.hypot(x,z)<34)return false;c.x=q[0];c.z=q[1];sp.radius=r+(r>6?22:1.5);return this.intersectsSphere(sp);};
   if(is)F.intersectsSprite=function(o){return W.on||is.call(this,o);};}
  W.ok=true;}
 W.cfg=o=>{U.value.y=o.D;U.value.z=o.R;if(o.st)UC.value.set(o.st[0],o.st[1],o.st[2],o.B==null?1.2:o.B);};
 W.set=m=>{W.m=m<0?0:m>1?1:m;W.k=ss(0,.25,W.m);   /* L3: ของทุ่งจมเร็วขึ้น (ไม่เห็นพุ่มไร้ลำต้นไถลช่วง m≈.3) */};
 W.live=()=>W.m>0&&W.st&&K.st===W.st;
 W.bind=st=>{W.st=st;const s=st.scene;s.onBeforeRender=()=>{U.value.x=W.m;U.value.w=W.k;W.on=W.m>0;};s.onAfterRender=()=>{U.value.x=0;U.value.w=0;W.on=false;};};
 /* จุดผังกว้าง → ตำแหน่งที่วาด ณ m ปัจจุบัน (กฎเดียวกับเชดเดอร์แบบจุดยึด · ไม่จม) → W.o */
 W.f=(x,z,m)=>{const o=W.o;o[0]=x;o[1]=z;o[2]=0;if(m==null)m=W.m;if(m<=0)return o;const D=U.value.y,R=U.value.z,c=UC.value,r=Math.hypot(x,z);
  if(r>=150||r<R||(Math.abs(x)<c.x&&z>c.y&&z<c.z))return o;const ax=Math.abs(x),az=Math.abs(z);const t=ss(40,46,r),g=t>0?D*m*(1-ss(44,150,r))/r:0;o[0]=x-(1-t)*Math.sign(x)*Math.min(ax,D)*m-t*x*g;o[1]=z-(1-t)*Math.sign(z)*Math.min(az,D)*m-t*z*g;o[2]=ax<D||az<D?1:0;return o;};
 /* วัสดุเชดเดอร์เขียนเอง (ป้ายหมอก/แสง · ควัน · ใบไม้ · หิ่งห้อย · ฝน): ใส่การบิดครั้งเดียวต่อวัสดุ */
 const A='vec4 mv=modelViewMatrix*vec4(p,1.);',B2='gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);';
 const one=o=>{const m=o.material;if(!m||!m.isShaderMaterial||m.userData.m3w)return;m.userData.m3w=1;const v=m.vertexShader;if(v.indexOf(A)<0&&v.indexOf(B2)<0)return;
  m.vertexShader=PARS+VTX+v.replace(A,'vec4 mv=m3mv(p);').replace(B2,'gl_Position=projectionMatrix*m3mv(p);');m.needsUpdate=true;};
 W.scan=sc=>{if(sc&&W.ok)sc.traverse(one);};
 /* ผิวน้ำ (K.sea3): ผืนน้ำอยู่กับที่ แต่อ่านความลึก/ฟองจากพิกัดผังกว้างของจุดนั้น */
 W.sea=m=>{if(!m||!W.ok||m.userData.m3w||!m.isShaderMaterial||m.fragmentShader.indexOf('void main(){vec2 p=vW.xz;')<0)return;m.userData.m3w=1;
  m.fragmentShader=UN+m.fragmentShader.replace('void main(){vec2 p=vW.xz;','void main(){vec2 p=m3un(vW.xz);');m.uniforms.uM3w=U;m.needsUpdate=true;};
 /* ติด define ให้วัสดุของ mesh ใต้ root (พื้น = M3G · ของทุ่งล้วน = M3H) — วัสดุที่ไม่มี onBeforeCompile ของตัวเองถูก clone ก่อน (กันกระทบ mesh อื่นที่ใช้วัสดุร่วม) */
 W.tag=(root,d)=>{if(root&&W.ok)root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.material||Array.isArray(o.material)||o.material.isShaderMaterial)return;let m=o.material;if(m.userData.m3d===d)return;
   if(!m._m3obc){m=o.material=m.clone();}m.defines=Object.assign({},m.defines);m.defines[d]=1;m.userData.m3d=d;m.needsUpdate=true;});};
 /* K.proj (หมุด/ป้ายบนจอ): จุดผังกว้าง → ตำแหน่งที่วาดจริงขณะผังชิด */
 if(K.proj&&!K.proj._m3){const pj=K.proj;K.proj=(x,y,z)=>{if(W.live()){const o=W.f(x,z);return pj(o[0],y,o[1]);}return pj(x,y,z);};K.proj._m3=1;}
 return W;})();
/* แผนที่ใหญ่: เพดานการค้นเส้นทางของ K.NAV (เดิม 60000 ช่อง พอสำหรับฉาก ~40 ม.) → 400000 · ห่อที่ตัว nav ของฉาก ไม่แก้ engine/collide.js */
M.nav=N=>{if(N&&!N._m3){N._m3=1;const a=N.astar;N.astar=function(s,g,thr,mx){return a.call(this,s,g,thr,Math.max(mx||0,400000));};}return N;};
/* ---------- ตำแหน่งที่บันทึกจากรุ่นผังเดิม → โลกใหม่ (หรือจุดเกิดถ้าไม่อยู่ในที่เดินได้) ---------- */
/* pos = [x,z] ที่บันทึกไว้ · old = true ถ้าบันทึกจากรุ่นผังเดิม (ก่อน MAP3) · f = ตัวแปลงผังเดิม → โลกใหม่ (L.f / H.mv / …) · ok = เดินได้ · nav = K.NAV ของฉาก (มี = ขยับออกจากของที่ทับ ≤ 3 ม.)
   ทุกวันนี้ core/store.js ไม่มีคีย์เก็บตำแหน่ง (ทุกฉากเริ่มที่จุดเกิด) — ใช้ฟังก์ชันนี้เมื่อเพิ่มการจำตำแหน่ง และใส่เลขรุ่นผัง K.MAP3.VER คู่กับตำแหน่งเสมอ */
M.VER=3;
M.fix=(pos,old,f,ok,spawn,nav)=>{if(!pos||!isFinite(pos[0])||!isFinite(pos[1]))return spawn.slice(0,2);let q=old?f(pos[0],pos[1]):[pos[0],pos[1]];if(!ok(q[0],q[1]))return spawn.slice(0,2);
 if(nav&&nav.ready&&!nav.free(q[0],q[1],.2)){const k=nav.nearest(q[0],q[1],.23,-1,3,true);if(k<0)return spawn.slice(0,2);q=[nav.cx(k),nav.cz(k)];}return q;};
})();
