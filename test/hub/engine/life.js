/* ANIM (9 ธ.ค. 2026 · BOARD 3.1c "ท่าทางมีชีวิต") — K.LIFE: ชั้นท่าทางเสริมของตัวละคร glb (เด็ก/ผู้ใหญ่/ยาย) · โค้ดทีมเองทั้งหมด ไม่มีไฟล์ท่าเพิ่ม
   ทำงานโดยห่อ K.char / K.play / mixer.update ของตัวละคร (ไม่แก้ world.js · cam3.js · map3.js):
   ก่อน mixer : ก้าวเท้าตรงความเร็วจริง (timeScale ของ Walk/Run = ความเร็วพื้น ÷ ความเร็วก้าวของคลิป)
   หลัง mixer : บวกมุมกระดูกเล็กน้อย (ไม่สะสม — จำค่าที่เขียนไว้ ถ้า mixer ไม่เขียนทับจะใช้ฐานเดิม)
     ยืนพัก  = หายใจ · ย้ายน้ำหนักซ้าย/ขวา · มองรอบ/มองคนใกล้ — สลับแบบเองทุก 6–12 วิ (ยาย 8–14 วิ)
     เดิน/วิ่ง = เอนตัวตามความเร็ว · เอียงเข้าโค้ง · หันหัวนำเลี้ยว
     ยาย     = หลังค่อมเล็กน้อย + ทักทาย (Wave 1 ครั้ง) เมื่อผู้เล่นเดินเข้าใกล้ (พัก 25 วิ)
     ของสวม  = หมวก/ของคาดเอว/ของสะพายหลัง ไหวตามแรงเร่ง (สปริงหน่วง 3 กระดูกเดิม ไม่มีฟิสิกส์)
     กะพริบตา = shader บนวัสดุเดิม (บีบช่องตาใน atlas · ไม่เพิ่มสามเหลี่ยม/texture)
   K.play ที่ห่อ: เปลี่ยนท่ายืน/เดิน/วิ่ง ผสม .2–.3 วิ ตามความเร็ว + เดิน↔วิ่ง ต่อจังหวะเท้าเดิม
   ระดับต่ำ (K.Q.tier()=='low') : ปิดของสวมไหว + มองคนใกล้ (เหลือ กะพริบตา หายใจ ย้ายน้ำหนัก ก้าวเท้า)
   LOD (LIFEPERF 9 ธ.ค.): ตัวที่นอกจอ หรือห่างทั้งกล้องและผู้เล่น > 18 ม. (ระดับต่ำ 12 ม.) = อัปเดต mixer+ชั้นท่าทาง ทุก 3 เฟรม (นอกจอ 4 · ระดับต่ำ +1)
     โดยสะสม dt (ท่าไม่สะดุดตอนกลับมาใกล้) · ข้ามกะพริบตา + ของสวมไหว · ผู้เล่นทำทุกเฟรมเสมอ · ประเมินใหม่ทุก .25 วิ · ปรับที่ K.LIFE.lod
   ปิดทั้งหมด: K.LIFE.on=false (หรือ ?life=0) · เทสต์อ่าน K.LIFE.log / s.userData.life */
(function(){
const T=THREE,K=window.K;if(!K||K.LIFE)return;
const L=K.LIFE={on:!/[?&]life=0/.test(location.search),log:[],ms:0,n:0,
 /* ความเร็วก้าวของคลิป (หน่วยโมเดล/วิ ที่ timeScale 1 · วัดจากเท้าช่วงแตะพื้น — tools/measure ใน h1/anim) × สเกลตัว */
 stride:{kid:{W:.779,R:1.783,b0:1.0,b1:1.7},adult:{W:1.157,R:2.737,b0:1.45,b1:2.5}},ph:{Walk:0,Run:.3667},
 eye:[.21875,.2385,.08095,.0330,.0465]};   /* atlas 1024: กึ่งกลางสองตา (u,v) · ครึ่งระยะห่างตา · ครึ่งกว้าง/สูงช่องตา (m2chars tiles.face) */
/* M1 (ผู้ตรวจ): หน้าที่ไม่มีตาเปิด (ตายิ้มปิด) ไม่กะพริบ — เช็กใหม่เมื่อเพิ่มตัวใน m2chars (ดูช่องตาใน atlas ทุกตัว) */
L.noBlink=/^(fit\d_)?(oi|lung)$|^swap4$/;
/* L5: คัตซีนฉากเปิด/หน้าสร้างตัว = ไม่สุ่มมองรอบ ไม่มองคนใกล้ ไม่ทักเอง (เหลือ กะพริบตา หายใจ) */
L.quiet=()=>!!(window.H1&&/^(opening|create)$/.test(H1.state||''));
const IDLE=/^(Idle|Idle_Neutral|Pose)$/,LOCO=/^(Walk|Run)$/,HUNCH=/^(Idle|Idle_Neutral|Pose|Walk|Wave|Beckon|Interact|Ring_Bell)$/;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const Q1=new T.Quaternion(),Q2=new T.Quaternion(),Q3=new T.Quaternion(),E=new T.Euler(),FR=new T.Frustum(),M4=new T.Matrix4(),SP=new T.Sphere(),V3=new T.Vector3();
/* LOD: near = ระยะเต็ม (ม. · จากกล้องหรือผู้เล่น ค่าที่ใกล้กว่า) · lo = ระยะเต็มที่ระดับต่ำ · hy = กันกระพือ · nF/nO = ทุกกี่เฟรม (ไกลในจอ/นอกจอ) · dt = ประเมินใหม่ทุกกี่วิ */
L.lod={on:true,near:18,lo:12,hy:1.5,nF:3,nO:4,dt:.25};
const ev=(s,k,i)=>{L.log.push([k,s.userData.name,i==null?0:i,+(K.st?K.st.t:0).toFixed(2)]);if(L.log.length>80)L.log.shift();};
const low=()=>!!(K.Q&&K.Q.tier&&K.Q.tier()=='low');
/* แบบยืนพัก: [เอียงสะโพก, หันมอง, ก้ม(+)/เงย(−), แอ่นอก] */
const VAR={kid:[[.05,0,0,0],[-.05,0,0,0],[.025,.55,0,0],[-.025,-.55,0,0],[.03,.15,-.24,-.05],[-.03,-.1,.2,.03],[0,0,0,0]],
           old:[[.035,0,0,0],[-.035,0,0,0],[.02,.34,.04,0],[-.02,-.34,.04,0],[.03,0,.1,.02],[0,0,0,0]]};

/* ---------- กะพริบตา: บีบช่องตาใน atlas ลงเป็นเปลือกตา ---------- */
function patchMat(m,U){if(!m||!m.map||m.userData.life)return;m.userData.life=1;const ob=m.onBeforeCompile,k0=String(m.customProgramCacheKey());
 m.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);sh.uniforms.uLifeB=U;const e=L.eye,f=v=>v.toFixed(5);
  sh.fragmentShader='uniform float uLifeB;\n'+sh.fragmentShader.replace('#include <map_fragment>',
   '#ifdef USE_MAP\n vec4 sampledDiffuseColor=texture2D(map,vMapUv);\n'+
   ' if(uLifeB>.001){vec2 le=vec2(abs(vMapUv.x-'+f(e[0])+')-'+f(e[2])+',vMapUv.y-'+f(e[1])+');\n'+
   '  if(abs(le.x)<'+f(e[3])+'&&abs(le.y)<'+f(e[4])+'){float lx=le.x/'+f(e[3])+',lt=(le.y+'+f(e[4])+')/'+f(e[4]*2)+'+lx*lx*.14,ld=uLifeB*1.02;\n'+
   '   if(lt<ld){vec4 sk=textureLod(map,vec2('+f(e[0])+','+f(e[1])+'),0.);float lh=smoothstep(ld-.13,ld-.05,lt)*step(abs(lx),.86)*smoothstep(.25,.6,uLifeB);\n'+
   '    sampledDiffuseColor=mix(sk,vec4(.035,.02,.016,1.),lh*.9);}}}\n diffuseColor*=sampledDiffuseColor;\n#endif');};
 m.customProgramCacheKey=()=>k0+'|life1';m.needsUpdate=true;}

/* ---------- ท่าเกี่ยวข้าว 'Reap' (สร้างจากท่าก้ม 'Plant' เดิม + มุมบวก: ก้มลึกขึ้น · บิดลำตัว · แขนขวากวาดเคียว · แขนซ้ายยื่นจับกอ) ----------
   ไม่มีไฟล์ท่าเพิ่ม · K.play(ตัว,'Reap',.25) สร้างให้เองตอนเรียกครั้งแรก (track ที่ไม่แก้ใช้ร่วมกับ Plant) · ปรับมุมที่ L.reapCfg */
L.reapCfg={N:16,bend:.2,twist:.3,arm:[-.55,.95,.35],fore:.5,left:[-.45,.25]};
L.reap=function(s){const u=s.userData,src=u.clips.find(c=>c.name=='Plant');if(!src||u.clips.find(c=>c.name=='Reap'))return null;const C=L.reapCfg,tr={},B={};src.tracks.forEach(t=>{tr[t.name]=t;});s.traverse(o=>{if(o.isBone&&!B[o.name])B[o.name]=o;});
 const qa=new T.Quaternion(),qb=new T.Quaternion(),P=new T.Quaternion(),D=new T.Quaternion(),E2=new T.Euler();
 const at=(b,t,out)=>{const k=tr[b.name+'.quaternion'];if(!k)return out.copy(b.quaternion);const ti=k.times;let i=0;while(i<ti.length-1&&ti[i+1]<=t)i++;const j=Math.min(i+1,ti.length-1);out.fromArray(k.values,i*4);if(j>i){qb.fromArray(k.values,j*4);out.slerp(qb,clamp((t-ti[i])/(ti[j]-ti[i]),0,1));}return out;};
 /* มุมบวก (แกนตัวละคร) ต่อกระดูก ณ เฟส f: ลำดับพ่อ→ลูก · ค่าที่แก้แล้วของพ่อถูกใช้ต่อ */
 const mod={},names=['Abdomen','Chest','UpperArmR','LowerArmR','UpperArmL'].filter(n=>B[n]&&tr[n+'.quaternion']);if(names.length<5)return null;
 const N=C.N,times=new Float32Array(N+1),vals={};names.forEach(n=>vals[n]=new Float32Array((N+1)*4));
 for(let i=0;i<=N;i++){const f=i/N,t=f*src.duration;times[i]=t;const sw=Math.sin(f*6.2832),pull=Math.max(0,Math.sin(f*6.2832+1.2));
  const dl={Abdomen:[C.bend,0,0],Chest:[C.bend*.4,C.twist*sw,0],UpperArmR:[C.arm[0],C.arm[1]*sw,C.arm[2]],LowerArmR:[0,C.fore*pull,0],UpperArmL:[C.left[0],C.left[1],0]},done={};
  for(const n of names){const b=B[n];P.identity();const ch=[];for(let p=b.parent;p&&p!==s;p=p.parent)ch.unshift(p);for(const p of ch){if(done[p.name])P.multiply(done[p.name]);else P.multiply(at(p,t,qa));}
   const q=at(b,t,new T.Quaternion()),d=dl[n];D.setFromEuler(E2.set(d[0],d[1],d[2],'YXZ'));q.premultiply(qa.copy(P).invert().multiply(D).multiply(P));done[n]=q;q.toArray(vals[n],i*4);}}
 names.forEach(n=>{const v=vals[n];for(let k=0;k<4;k++)v[N*4+k]=v[k];});   /* ปิดวง */
 const tracks=src.tracks.filter(t=>!names.some(n=>t.name==n+'.quaternion'));names.forEach(n=>tracks.push(new T.QuaternionKeyframeTrack(n+'.quaternion',times,vals[n])));
 const clip=new T.AnimationClip('Reap',src.duration,tracks);u.clips.push(clip);return clip;};

/* ---------- ลงทะเบียนตัวละคร ---------- */
L.add=function(s){const u=s.userData;if(!L.on||u.life||!u.mx)return;const B={};s.traverse(o=>{if(o.isBone&&!B[o.name])B[o.name]=o;});if(!B.Hips||!B.Head)return;
 const nm=u.name||'',kind=/yai/.test(nm)?'old':/^(fit\d_)?(mae|pho|lung)/.test(nm)?'adult':'kid',R=K.rng((nm.length*131+Math.round(s.position.x*37+s.position.z*91))|0||7);
 const mk=n=>{const b=B[n];if(!b)return null;const ch=[];for(let p=b.parent;p&&p!==s;p=p.parent)ch.unshift(p);return {b,ch,w:new T.Quaternion(),base:new T.Quaternion(),has:false};};
 const F=u.life={kind,R,B,U:{value:0},J:{},x:s.position.x,z:s.position.z,ry:s.rotation.y,v:0,b:0,cr:0,cyc:.75,fade:.25,co:null,runC:null,acc:0,wy:0,wI:0,wL:0,wH:0,t:R()*9,
  bt:1+R()*3,bk:-1,bd:0,vi:6,vt:2+R()*5,vn:0,tg:[0,0,0,0],cu:[0,0,0,0],look:0,lookT:0,lt:R()*.3,near:9,gcd:6,sp:{Hat:[0,0,0,0],PropBack:[0,0,0,0],PropWaist:[0,0,0,0]}};
 ['Hips','UpperLegL','UpperLegR','Abdomen','Torso','Chest','Neck','Head','Hat','PropBack','PropWaist'].forEach(n=>{F.J[n]=mk(n);});
 if(!L.noBlink.test(nm))s.traverse(o=>{if(o.isMesh){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>patchMat(m,F.U));}});
 const rc=u.clips.find(c=>c.name=='Run');if(rc&&u.clips.find(c=>c.name=='Walk')){F.runC=new T.AnimationClip('Run~life',rc.duration,rc.tracks);   /* L3: ใช้ track ร่วมกับ Run (ไม่สำเนาข้อมูล) */}
 F.lod=0;F.lc=R()*L.lod.dt;F.ak=Math.floor(R()*3);F.ad=0;   /* LOD: เริ่มสุ่มจังหวะ (ตัวไกลไม่อัปเดตเฟรมเดียวกันหมด) */
 const mx=u.mx,up=mx.update.bind(mx);mx.update=function(d){if(!L.on||!s.parent)return up(d);
  if((F.lc-=d)<=0){F.lc=L.lod.dt;lodEval(s,F);}
  if(F.lod){F.ad+=d;if(++F.ak<F.lod)return mx;d=F.ad;F.ad=0;F.ak=0;}else if(F.ad){d+=F.ad;F.ad=0;F.ak=0;}   /* กลับมาใกล้: ใช้ dt ที่ค้างทั้งหมด (ท่าต่อเนื่อง) */
  const t0=performance.now();pre(s,F,d);up(d);post(s,F,d);L.ms+=performance.now()-t0;L.n++;return mx;};
 const st=K.st;if(st&&st.mixers&&st.mixers.indexOf(mx)>=0)(st.life=st.life||[]).push(s);};
/* ทิ้งตัวละคร: ลบออกจากรายการของเวที + หยุดคลิปคู่ผสม — ให้ K.dropChar (world.js) เรียก K.LIFE.drop(st,ตัว) ตอนรวม */
L.drop=(st,s)=>{st=st||K.st;const a=st&&st.life,i=a?a.indexOf(s):-1;if(i>=0)a.splice(i,1);const F=s&&s.userData&&s.userData.life;if(F&&F.co){try{F.co.stop();}catch(e){}F.co=null;}};
L.each=f=>{const a=K.st&&K.st.life;if(a)for(let i=a.length-1;i>=0;i--){if(a[i].parent)f(a[i]);else a.splice(i,1);}};
/* เปิด/ปิดทั้งชั้น (เทสต์/เทียบภาพ): ปิด = คืนน้ำหนักคลิป + คืนมุมกระดูกที่บวกไว้ */
L.set=on=>{L.on=!!on;if(!L.on)L.each(s=>{const u=s.userData,F=u.life;if(F.co&&F.co.isRunning())F.co.stop();F.b=0;F.cr=0;u.clips.forEach(c=>{const a=u.mx.existingAction(c);if(a)a.weight=1;});F.U.value=0;
  for(const k in F.J){const j=F.J[k];if(j){if(j.has&&j.b.quaternion.equals(j.w))j.b.quaternion.copy(j.base);j.has=false;}}});return L.on;};

/* ---------- LOD: ไกล/นอกจอ → ลดความถี่ (ไม่สร้างอ็อบเจกต์ · ใช้ FR/M4/SP/V3 ร่วม) ---------- */
function lodEval(s,F){const C=L.lod,cam=K.st&&K.st.cam,p=agentP();if(!C.on||s===p||!cam||F.pin||L.quiet()){F.lod=0;return;}   /* ผู้เล่น · คัตซีน · F.pin (ฉากสั่ง) = เต็มเสมอ */
 cam.updateMatrixWorld();FR.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 const k=s.scale.y||1;s.getWorldPosition(V3);V3.y+=.9*k;SP.center.copy(V3);SP.radius=1.3*k;const vis=s.visible&&FR.intersectsSphere(SP);
 let dd=V3.distanceTo(cam.position);if(p&&p.parent){const dp=Math.hypot(p.position.x-s.position.x,p.position.z-s.position.z);if(dp<dd)dd=dp;}
 const lo=low(),thr=(lo?C.lo:C.near)+(F.lod?-C.hy:C.hy),n=!vis?C.nO:dd>thr?C.nF:0;F.lod=n?n+(lo?1:0):0;}

/* ---------- ก่อน mixer: ความเร็วจริง → จังหวะก้าว (เดิน⇄วิ่งเหยาะ ผสมตามความเร็ว เฟสเท้าล็อกกัน) ----------
   ท่า 'Walk' ของฉาก = คลิป Walk (น้ำหนัก 1−b) + คลิป Run สำเนา (น้ำหนัก b) · b ขึ้นตามความเร็ว · รอบก้าว/วิ = ความเร็ว ÷ ระยะก้าวผสม → เท้าไม่ไถล
   ผลรวมน้ำหนักคงที่ 1 ตลอดการผสมท่า (cr ไต่ขึ้น/ลงเป็นเส้นตรงเท่าช่วง crossfade ของ K.play) */
function spd(u,F){const D=L.stride[F.kind=='kid'?'kid':'adult'],q=u.people&&u.people.spd,m=K.MV&&K.MV.on;return {W:q&&q.Walk||D.W,R:q&&q.Run||D.R,b0:m&&F.kind=='kid'?1.55:D.b0,b1:m&&F.kind=='kid'?1.95:D.b1};}
function pre(s,F,d){const u=s.userData,p=s.position;if(d>1e-4){const dx=p.x-F.x,dz=p.z-F.z,sp=Math.min(9,Math.hypot(dx,dz)/d),k=Math.min(1,d*10),v0=F.v;
  F.v+=(sp-F.v)*k;F.acc+=((F.v-v0)/d-F.acc)*Math.min(1,d*6);F.wy+=(wrap(s.rotation.y-F.ry)/d-F.wy)*Math.min(1,d*8);F.x=p.x;F.z=p.z;F.ry=s.rotation.y;}
 const a=u.act,n=u.actName,S=F.S||(F.S=spd(u,F)),vm=F.v/(s.scale.x||1),walk=n==='Walk'&&!!a,fd=F.fade>0?F.fade:0;
 F.cr=fd?clamp(F.cr+(walk?d:-d)/fd,0,1):(walk?1:0);
 if(walk){const dW=a.getClip().duration,back=a.timeScale<0;
  if(back||!F.runC){F.b+=(0-F.b)*Math.min(1,d*8);const ts=F.v<.2?.62:clamp(vm/S.W,.3,1.5);a.timeScale=back?-ts:ts;a.weight=1-F.b;F.cyc=ts/dW;}
  else{const bT=F.v<.2?0:clamp((vm-S.b0)/(S.b1-S.b0),0,1);F.b+=(bT-F.b)*Math.min(1,d*5);const st=S.W*dW+(S.R*F.runC.duration-S.W*dW)*F.b;
   const cyc=F.v<.2?.62/dW:clamp(vm/st,.5/dW,1.5/F.runC.duration);F.cyc+=(cyc-F.cyc)*Math.min(1,d*10);a.timeScale=F.cyc*dW;a.weight=1-F.b;}}
 else if(a&&n==='Run'){a.timeScale=clamp(vm/S.R,.6,1.6);a.weight=1;}
 /* คลิป Run สำเนา (คู่ผสมของท่าเดิน) */
 const w=F.b*F.cr;if(w>.002&&F.runC){let c=F.co;if(!c){c=F.co=u.mx.clipAction(F.runC);c.setLoop(T.LoopRepeat,Infinity);}if(!c.isRunning()){c.reset();c.play();}
  c.weight=w;const dR=F.runC.duration;c.timeScale=F.cyc*dR;if(walk){const dW=a.getClip().duration;c.time=(((a.time/dW+L.ph.Run-L.ph.Walk)%1+1)%1)*dR;}}
 else if(F.co&&F.co.isRunning()){F.co.stop();if(!walk)F.b=0;}}

/* บวกมุม (แกนตัวละคร: x=ก้ม y=หัน z=เอียง) ให้กระดูก j โดยไม่สะสมข้ามเฟรม */
function add(j,x,y,z){if(!j)return;const b=j.b,q=b.quaternion;if(Math.abs(x)+Math.abs(y)+Math.abs(z)<4e-4){j.has=false;return;}
 if(j.has&&q.equals(j.w))q.copy(j.base);else j.base.copy(q);
 Q1.identity();const c=j.ch;for(let i=0;i<c.length;i++)Q1.multiply(c[i].quaternion);
 Q2.setFromEuler(E.set(x,y,z,'YXZ'));Q3.copy(Q1).invert().multiply(Q2).multiply(Q1);q.premultiply(Q3);j.w.copy(q);j.has=true;}
function spring(S,tx,tz,d,k,c){S[1]+=((tx-S[0])*k-S[1]*c)*d;S[0]+=S[1]*d;S[3]+=((tz-S[2])*k-S[3]*c)*d;S[2]+=S[3]*d;}

/* ---------- หลัง mixer ---------- */
function post(s,F,d){const u=s.userData,n=u.actName||'',J=F.J,R=F.R,old=F.kind=='old',lo=low();F.t+=d;
 const idle=IDLE.test(n),loco=LOCO.test(n),kf=Math.min(1,d*6);F.wI+=((idle?1:0)-F.wI)*kf;F.wL+=((loco?1:0)-F.wL)*kf;F.wH+=((old&&HUNCH.test(n)?1:0)-F.wH)*kf;
 if(F.wI<.004)F.wI=0;if(F.wL<.004)F.wL=0;if(F.wH<.004)F.wH=0;
 /* กะพริบตา (.055 วิ หลับ · ค้าง .045 · .1 วิ ลืม · บางครั้งสองที) */
 if(F.lod){F.bk=-1;if(F.bt<=0)F.bt=.5;F.U.value=F.hold!=null?F.hold:0;}else{   /* LOD: ไกล/นอกจอ ไม่กะพริบ (ตาเปิด) */
 if(F.bk<0){F.bt-=d;if(F.bt<=0){F.bk=0;F.bd=F.bd?0:(R()<.18?1:0);}}else{F.bk+=d;if(F.bk>(old?.26:.2)){F.bk=-1;F.bt=F.bd?.12:(old?3:2.2)+R()*3.6;}}
 F.U.value=F.hold!=null?F.hold:F.bk<0?0:F.bk<.055?F.bk/.055:F.bk<.1?1:Math.max(0,1-(F.bk-.1)/(old?.16:.1));}
 /* สลับแบบยืนพักทุก 6–12 วิ (นับเฉพาะตอนยืนพัก) */
 if(idle&&!F.q){F.vt-=d;if(F.vt<=0){const V=VAR[old?'old':'kid'];let i=F.vi;for(let g=0;g<4&&i==F.vi;g++)i=Math.floor(R()*V.length)%V.length;F.vi=i;F.vn++;F.vt=(old?8:6)+R()*6;F.tg=V[i];ev(s,'var',i);
   /* ผู้เล่นยืนนาน: เกาหัว 1 ครั้งเป็นบางรอบ (คลิปเดิม) */
   if(!old&&F.vn>2&&R()<.16&&n=='Idle'&&isPlayer(s)&&!(K.MV&&K.MV.on&&F.near<4)&&u.clips.find(c=>c.name=='Scratch_Head')){K.once(s,'Scratch_Head','Idle');ev(s,'clip','Scratch_Head');}}}
 const c=F.cu,g=F.tg,ks=Math.min(1,d*(old?1.1:1.6));for(let i=0;i<4;i++)c[i]+=(g[i]-c[i])*ks;
 /* มองคนใกล้ (NPC มองผู้เล่น · ผู้เล่นมองคนใกล้สุด) ทุก .3 วิ */
 F.lt-=d;if(F.lt<=0){F.lt=.3;F.lookT=null;F.near=9;F.q=L.quiet();if(F.q){F.tg=VAR.kid[6];}else if(!lo||old){const o=target(s);if(o){const dx=o.position.x-s.position.x,dz=o.position.z-s.position.z,dd=Math.hypot(dx,dz);F.near=dd;
    if(dd<4.2&&dd>.25){const a=wrap(Math.atan2(dx,dz)-s.rotation.y);if(Math.abs(a)<1.7)F.lookT=clamp(a,-1.05,1.05);}}}}
 /* ยายทักทายเมื่อผู้เล่นเข้าใกล้ */
 if(old){F.gcd-=d;if(F.near<3.1&&F.gcd<=0&&n=='Idle'&&F.far&&!F.q&&F.t-(F.gT==null?-99:F.gT)>6&&u.clips.find(c=>c.name=='Wave')){F.gcd=25;F.far=0;K.once(s,'Wave','Idle');ev(s,'greet');}if(F.near>4.4)F.far=1;}
 const lk=F.lookT!=null?F.lookT:c[1];F.look+=(lk-F.look)*Math.min(1,d*4.5);
 const wI=F.wI,wL=F.wL,wH=F.wH,br=Math.sin(F.t*(old?1.35:1.75))*(old?.014:.011)*(wI+wL*.4),sw=Math.sin(F.t*.43+1.3)*.012*wI;
 const vn=clamp(F.v/3.9,0,1),lean=wL*(vn*.075+clamp(F.acc*.012,-.05,.07)),bank=wL*clamp(-F.wy*.045,-.1,.1),yawL=wL*clamp(F.wy*.11,-.28,.28);
 const roll=(c[0]+sw)*wI,yaw=F.look*wI+yawL,pit=c[2]*wI;
 add(J.Hips,0,0,roll);add(J.UpperLegL,0,0,-roll);add(J.UpperLegR,0,0,-roll);
 add(J.Abdomen,wH*.1+lean*.6,yaw*.08,-roll*.55+bank*.5);
 add(J.Torso,wH*.09+lean*.4,yaw*.1,-roll*.3);
 add(J.Chest,wH*.07+c[3]*wI-br,yaw*.14,-roll*.15+bank*.5);
 add(J.Neck,-wH*.1+pit*.4+br*.5,yaw*.3,0);
 add(J.Head,-wH*.07+pit*.6-lean*.5,yaw*.38,-bank*.6);
 /* ของสวมไหว: หมวก · ของคาดเอว · ของสะพายหลัง */
 if(!lo&&!F.lod){const dd=Math.min(d,.05),a=u.act,bob=wL&&a?Math.sin((a.time/(a.getClip().duration||1))*12.566)*.022*wL*(.5+vn):0,ax=clamp(-F.acc*.016,-.14,.14),az=clamp(F.wy*.03,-.1,.1);
  spring(F.sp.Hat,ax*.6+bob*.5,az*.6,dd,70,10);spring(F.sp.PropWaist,ax+bob,az,dd,46,7);spring(F.sp.PropBack,ax*.8+bob*.8,az*.8,dd,58,8);
  add(J.Hat,F.sp.Hat[0],0,F.sp.Hat[2]);add(J.PropWaist,F.sp.PropWaist[0],0,F.sp.PropWaist[2]);add(J.PropBack,F.sp.PropBack[0],0,F.sp.PropBack[2]);}}

function agentP(){const N=K.st&&K.st.nav;if(!N||!N.agents)return null;for(let i=0;i<N.agents.length;i++)if(N.agents[i].key==='player')return N.agents[i].o;return null;}
function isPlayer(s){return agentP()===s;}
function target(s){const p=agentP();if(!p)return null;if(p!==s)return p.parent&&p.visible?p:null;
 const N=K.st.nav;let best=null,bd=3.2;for(let i=0;i<N.agents.length;i++){const o=N.agents[i].o;if(o===s||!o||!o.userData||!o.userData.life||!o.parent)continue;const dd=Math.hypot(o.position.x-s.position.x,o.position.z-s.position.z);if(dd<bd){bd=dd;best=o;}}return best;}

/* ---------- ห่อ K.char: ลงทะเบียนทุกตัวที่สร้าง ---------- */
const char0=K.char;K.char=(name,o)=>char0(name,o).then(s=>{if(s&&!(o&&o.life===false))try{L.add(s);}catch(e){console.warn('life',e);}return s;});
/* ---------- ห่อ K.play / K.once: ผสมท่าตามความเร็ว (.2–.3 วิ) + ต่อจังหวะเท้า เดิน↔วิ่ง ---------- */
const play0=K.play;K.play=(s,name,fade)=>{const u=s&&s.userData,F=u&&u.life;if(!F||!L.on)return play0(s,name,fade);
 if(name==='Reap'&&!u.clips.find(c=>c.name=='Reap'))try{L.reap(s);}catch(e){console.warn('life reap',e);}   /* L3: สร้างตอนเรียกครั้งแรก */
 const a0=u.act,n0=u.actName||'';if(n0===name&&a0)return play0(s,name,fade);const g0=IDLE.test(n0)||LOCO.test(n0),g1=IDLE.test(name)||LOCO.test(name);
 if(fade!==0&&g0&&g1)fade=clamp(.3-.1*clamp(F.v/3.9,0,1),.2,.3);
 const ph=a0&&LOCO.test(n0)&&LOCO.test(name)?(a0.time/(a0.getClip().duration||1))-L.ph[n0]:null,neg=a0&&a0.timeScale<0;
 play0(s,name,fade);const a=u.act;if(a&&a!==a0){F.fade=fade==null?.25:fade;if(a.weight!==1&&name!=='Walk')a.weight=1;
  if(ph!=null){a.time=(((ph+L.ph[name])%1+1)%1)*a.getClip().duration;if(neg&&name==='Walk')a.timeScale=-1;}if(fade!==0)ev(s,'fade',+F.fade.toFixed(3));}};
const once0=K.once;K.once=(s,name,back,fd)=>{const u=s&&s.userData,F=u&&u.life,a0=u&&u.act;once0(s,name,back,fd);if(F){F.gT=F.t;const o=target(s);if(o){F.near=Math.hypot(o.position.x-s.position.x,o.position.z-s.position.z);if(F.near<4.4)F.far=0;}}   /* M2: ท่าที่ฉากสั่งตอนผู้เล่นอยู่ใกล้ = ทักไปแล้ว · ทักเองได้เมื่อห่างจากท่าก่อนหน้า > 6 วิ */
 if(F&&u.act!==a0){F.fade=.2;if(u.act)u.act.weight=1;}};
})();
