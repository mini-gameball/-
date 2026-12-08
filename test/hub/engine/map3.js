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
/* แผนที่ใหญ่: เพดานการค้นเส้นทางของ K.NAV (เดิม 60000 ช่อง พอสำหรับฉาก ~40 ม.) → 400000 · ห่อที่ตัว nav ของฉาก ไม่แก้ engine/collide.js */
M.nav=N=>{if(N&&!N._m3){N._m3=1;const a=N.astar;N.astar=function(s,g,thr,mx){return a.call(this,s,g,thr,Math.max(mx||0,400000));};}return N;};
/* ---------- ตำแหน่งที่บันทึกจากรุ่นผังเดิม → โลกใหม่ (หรือจุดเกิดถ้าไม่อยู่ในที่เดินได้) ---------- */
/* pos = [x,z] ที่บันทึกไว้ · old = true ถ้าบันทึกจากรุ่นผังเดิม (ก่อน MAP3) · f = ตัวแปลงผังเดิม → โลกใหม่ (L.f / H.mv / …) · ok = เดินได้ · nav = K.NAV ของฉาก (มี = ขยับออกจากของที่ทับ ≤ 3 ม.)
   ทุกวันนี้ core/store.js ไม่มีคีย์เก็บตำแหน่ง (ทุกฉากเริ่มที่จุดเกิด) — ใช้ฟังก์ชันนี้เมื่อเพิ่มการจำตำแหน่ง และใส่เลขรุ่นผัง K.MAP3.VER คู่กับตำแหน่งเสมอ */
M.VER=3;
M.fix=(pos,old,f,ok,spawn,nav)=>{if(!pos||!isFinite(pos[0])||!isFinite(pos[1]))return spawn.slice(0,2);let q=old?f(pos[0],pos[1]):[pos[0],pos[1]];if(!ok(q[0],q[1]))return spawn.slice(0,2);
 if(nav&&nav.ready&&!nav.free(q[0],q[1],.2)){const k=nav.nearest(q[0],q[1],.23,-1,3,true);if(k<0)return spawn.slice(0,2);q=[nav.cx(k),nav.cz(k)];}return q;};
})();
