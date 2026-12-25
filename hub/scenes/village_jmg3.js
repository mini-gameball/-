/* V3D · CAREERS-VILLAGE3D (16 ธ.ค. 2026) — มินิเกมอาชีพในฉากหมู่บ้าน G.JV3: ตกปลา bob · ยกยอ yo (P2) · ตำส้มตำ pound (K2) · ทอผ้า shuttle/tieshut (W2)
   ทางเดียว: ui/job.js playMg → V=G.JV3.view({ev,kind,job}) → G.JMG.play({...,view:V.view}) (o.view = สัญญาเดียวกับ F3) → V.end(ผล) — เวลา/การจดแตะ/ทางออกทั้งหมดเป็นของ G.JMG
     (h2jobs.mgJudge ตรวจเหมือนภาพ 2D ทุกอย่าง) · ไฟล์นี้วาดภาพในฉากอย่างเดียว ไม่ส่งอะไรถึงเซิร์ฟเวอร์
     ไม่อยู่หมู่บ้าน / ชนิดไม่ตรง / สร้างภาพไม่ได้ = G.JMG.play 2D เดิม · ภาพพังกลางทาง = G.JMG สลับเป็น 2D เอง (เวลาไม่เปลี่ยน)
   ท่า: ตัวผู้เล่นจริงทั้งตัว (ไม่มีมือลอย) · คลิปพื้นฐาน + IK สองท่อนให้มือจับของจริง (คันเบ็ด · คันยอ · สาก/ขอบครก · ฟืม/มือกระตุก)
     ลำตัวเอนหาเป้า ≤ 45° (สะโพกเลื่อนสวน) · นั่งม้านั่งกี่ = IK ขา + เท้าวางไม้เหยียบ · ยืนบนลังไม้หลังโต๊ะส้มตำ
   ของ (งบ draw): ของเคลื่อนไหวในรอบ = InstancedMesh ทรงรี 1 ก้อน + กลุ่มเก็บแยกของฉาก (คันยอ 2 · สาก 1 · ฟืม 1 · กระสวย 1 — village_jobs.js / village_market.js)
     ไม่มี texture/ไฟล์ใหม่ · ไม่ทอดเงา · ไม่มีเลือด · เด็กไม่ใช้ไฟ/มีด
   นอกรอบ: ลูกค้าคิวส้มตำ = เด็ก (โมเดลเดิม) ≤ 4 ตัวตามความยาวคิวจริง (G.job.view('cook').queue) เดินออกเมื่อเสิร์ฟ · เก็บเบ็ดราว/ไซ = ปลากระโดดลงข้อง
   ทางออก: Back/Esc/ปิด/ซ่อนแท็บ/ttl = G.JMG คืน h:[] · ออกฉากระหว่างเล่น = G.JMG.abort → h:[] · ปิดรอบ = คืน GPU (K.release) + คืนท่า/ที่ยืน/กล้อง/HUD/ชิ้นฉาก
   village.js: enter โหลดไฟล์นี้ · frame: if(G.JV3.frame(rd))return · exit: G.JV3.drop() · เทสต์: G.JV3.stat() */
(function(){
'use strict';
const G=window.G=window.G||{};
if(G.JV3||!window.THREE||!window.K)return;
const T=THREE,V3=T.Vector3,Q4=T.Quaternion,PI=Math.PI,UP=new V3(0,1,0);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,ez=u=>u<=0?0:u>=1?1:u*u*(3-2*u),eo=u=>u<=0?0:u>=1?1:1-(1-u)*(1-u),mix=(a,b,u)=>a+(b-a)*u,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const S={
 th:{bob:['ตกปลา','ทุ่นจมเมื่อไหร่ แตะยกคันเบ็ด'],yo:['ยกยอ','รอปลาเข้ายอ แล้วแตะกดคันยก'],pound:['ตำส้มตำ','แตะตอนสากลงครก · ครั้งสุดท้ายใส่เครื่องปรุง'],
  shuttle:['ทอผ้า','แตะส่งกระสวย แล้วแตะกระทบฟืม'],tieshut:['ทอผ้ามัดหมี่','แตะส่งกระสวย แล้วแตะกระทบฟืม'],season:'ปรุง',send:'ส่ง',beat:'กระทบ'},
 en:{bob:['Fishing','When the float sinks, tap to lift'],yo:['Lift net','Wait for fish, then tap to lift'],pound:['Pound','Tap as the pestle drops · last tap seasons'],
  shuttle:['Weave','Tap to send the shuttle, then tap to beat'],tieshut:['Ikat weave','Tap to send the shuttle, then tap to beat'],season:'Season',send:'Send',beat:'Beat'}};
const L=k=>{const D=G.lang&&G.lang()==='en'?S.en:S.th;return D[k]!=null?D[k]:S.th[k];};
const KIND={bob:'fish',yo:'fish',pound:'cook',shuttle:'weave',tieshut:'weave'};
const CC={},col=h=>CC[h]||(CC[h]=K.col?K.col(h):new T.Color(h));
const v3=(x,y,z)=>new V3(x,y,z),A3=a=>new V3(a[0],a[1],a[2]);
let M=null;   /* รอบที่เปิดอยู่ */
const VCf=()=>G.SC&&G.SC.village;
function ctx(){const vc=VCf(),J=window.JOBB&&window.JOBB.isan;if(!vc||!vc.st||!vc.st.scene||!vc.A||!vc.A.player||!J||!J.A||!J.rig)return null;
 if(G.app&&G.app.state&&G.app.state!=='village')return null;return {vc,st:vc.st,p:vc.A.player,J,A:J.A};}

/* ---------- ของในรอบ: InstancedMesh ทรงรี (1 draw) · seg = แท่งยืดระหว่างสองจุด ---------- */
function inst(par,n){const o=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshStandardMaterial({color:0xffffff,roughness:.82,metalness:0}),n);
 o.count=0;o.frustumCulled=false;o.castShadow=false;o.receiveShadow=false;o.name='jv3i';par.add(o);const D=new T.Object3D(),q=new Q4(),d=new V3();
 const F={};   /* GLB1: ปลา glb (fsh_* · vertex color วัสดุเดียว) = InstancedMesh ต่อชนิด สร้างเมื่อใช้ครั้งแรก · ยังไม่โหลด/โหลดไม่ได้ = ทรงรีเดิม */
 const I={o,n:0,begin(){I.n=0;for(const k in F)F[k].n=0;},
  fput(id,p,qq,s){let f=F[id];if(!f){const M=K.MODELS,g=M&&M.ok()&&M.geo(id);if(!g)return false;f=F[id]={o:new T.InstancedMesh(g,M.mat(),n),n:0};f.o.count=0;f.o.frustumCulled=false;f.o.castShadow=false;f.o.name='jv3f:'+id;par.add(f.o);}
   if(f.n<n){D.position.copy(p);D.quaternion.copy(qq);D.scale.setScalar(s);D.updateMatrix();f.o.setMatrixAt(f.n++,D.matrix);}return true;},
  put(p,qq,sx,sy,sz,h){if(I.n>=n)return;D.position.copy(p);if(qq)D.quaternion.copy(qq);else D.quaternion.identity();D.scale.set(sx,sy,sz);D.updateMatrix();o.setMatrixAt(I.n,D.matrix);o.setColorAt(I.n,col(h));I.n++;},
  seg(a,b,r,h){d.copy(b).sub(a);const l=d.length();if(l<1e-4)return;q.setFromUnitVectors(UP,d.multiplyScalar(1/l));I.put(D.position.copy(a).add(b).multiplyScalar(.5).clone(),q,r,l/2,r,h);},
  end(){o.count=I.n;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;for(const k in F){F[k].o.count=F[k].n;F[k].o.instanceMatrix.needsUpdate=true;}}};
 return I;}
/* ปลา (ไม่มีเลือด): ตัวรี + หาง · dir = ทิศหัว · id = ชนิด (fsh_*) → โมเดล glb หัว +X (GLB1) ถ้าโหลดแล้ว */
const _fq=new Q4(),FK=['fsh_nil','fsh_tapian','fsh_chon','fsh_mo','fsh_duk','fsh_siw'];
if(K.MODELS&&K.MODELS.ok())FK.concat(['fsh_kung','fsh_hoi']).forEach(id=>K.MODELS.load(id).catch(()=>{}));   /* สตรีมเบื้องหลัง (ไม่รอ) */
function fish(I,p,dir,s,h,id){const d=dir.clone();if(d.lengthSq()<1e-6)d.set(0,0,1);d.normalize();
 if(I.fput&&I.fput(id||FK[0],p,_fq.setFromUnitVectors(v3(1,0,0),d),s))return;
 _fq.setFromUnitVectors(v3(0,0,1),d);I.put(p,_fq,.032*s,.028*s,.085*s,h);
 I.put(p.clone().addScaledVector(d,-.085*s),_fq,.008*s,.03*s,.03*s,h);}
/* น้ำกระเซ็น (หยดน้ำ 6 เม็ด) */
function splash(I,c,u,r){if(u<0||u>1)return;for(let k=0;k<6;k++){const a=k*1.047+.4,rr=(r||.12)*eo(u),y=Math.sin(PI*u)*.09;I.put(v3(c.x+Math.cos(a)*rr,c.y+y,c.z+Math.sin(a)*rr),null,.012,.016,.012,0xe8f4f4);}}

/* ---------- กระดูก / IK สองท่อน ---------- */
function bones(p){const u=p.userData;if(u._jv3b)return u._jv3b;const b={};p.traverse(o=>{if(o.isBone&&!b[o.name])b[o.name]=o;});u._jv3b=b;return b;}
const NEED=['Hips','Abdomen','Chest','Neck','Head','UpperArmR','LowerArmR','WristR','UpperArmL','LowerArmL','WristL','UpperLegR','LowerLegR','FootR','UpperLegL','LowerLegL','FootL'];
const _q=new Q4(),_q2=new Q4();
function rotW(b,ax,a){if(!b||!a)return;_q.setFromAxisAngle(ax,a);b.getWorldQuaternion(_q2);_q.multiply(_q2);b.parent.getWorldQuaternion(_q2);b.quaternion.copy(_q2.invert().multiply(_q));b.updateWorldMatrix(false,true);}
function swing(b,from,to){if(from.lengthSq()<1e-10||to.lengthSq()<1e-10)return;_q.setFromUnitVectors(from.normalize(),to.normalize());b.getWorldQuaternion(_q2);_q.multiply(_q2);b.parent.getWorldQuaternion(_q2);b.quaternion.copy(_q2.invert().multiply(_q));b.updateWorldMatrix(false,true);}
function ik(U,Lb,end,tg,pole){const S0=U.getWorldPosition(new V3()),E=Lb.getWorldPosition(new V3()),W=end(new V3()),a=S0.distanceTo(E),b=E.distanceTo(W);if(a<1e-4||b<1e-4)return 9;
 const dv=tg.clone().sub(S0);let d=dv.length();if(d<1e-4)return 9;const dir=dv.multiplyScalar(1/d);d=clamp(d,Math.abs(a-b)+1e-3,a+b-1e-3);
 const ca=clamp((a*a+d*d-b*b)/(2*a*d),-1,1),sa=Math.sqrt(1-ca*ca),pd=pole.clone().sub(S0);pd.addScaledVector(dir,-pd.dot(dir));if(pd.lengthSq()<1e-8)pd.set(0,-1,0);pd.normalize();
 const E2=S0.clone().addScaledVector(dir,a*ca).addScaledVector(pd,a*sa);swing(U,E.sub(S0),E2.sub(S0));
 const E3=Lb.getWorldPosition(new V3()),W3=end(new V3());swing(Lb,W3.sub(E3),S0.clone().addScaledVector(dir,d).sub(E3));return end(new V3()).distanceTo(tg);}
/* มือ: เป้า = จุดจับ (ข้อมือถอยเข้าหาไหล่ ~4.5 ซม. = ฝ่ามือทับจุดจับ) */
function arm(P,sd,g,pole){const b=P.b,U=b['UpperArm'+sd],Lb=b['LowerArm'+sd],W=b['Wrist'+sd],s=U.getWorldPosition(new V3());return ik(U,Lb,v=>W.getWorldPosition(v),g.clone().addScaledVector(g.clone().sub(s).normalize(),-.045),pole);}
const palm=(P,sd)=>{const b=P.b,w=b['Wrist'+sd].getWorldPosition(new V3()),m=b['Middle1'+sd];return m?w.lerp(m.getWorldPosition(new V3()),.8):w;};   /* กลางฝ่ามือ (จุดจับของในมือ) */
function leg(P,sd,ank,pole){const b=P.b,U=b['UpperLeg'+sd],Lb=b['LowerLeg'+sd],F=b['Foot'+sd],sv=P.shin[sd],end=v=>Lb.localToWorld(v.copy(sv));ik(U,Lb,end,ank,pole);F.position.copy(F.parent.worldToLocal(end(new V3())));F.updateWorldMatrix(false,true);}

/* ไม่สะสมข้ามเฟรม: mixer ของ three เขียนกระดูกเฉพาะตอนค่าคลิปเปลี่ยน → จำค่าฐาน/ค่าที่เราเขียน (แบบ K.LIFE add) · ตรงกับที่เราเขียน = คืนฐานก่อนแต่ง · ปิดรอบ = คืนฐาน */
const FING=['Index','Middle','Ring','Pinky','Thumb'],MEMB=['Abdomen','Chest','Neck','Head','UpperArmR','LowerArmR','UpperArmL','LowerArmL','UpperLegR','LowerLegR','UpperLegL','LowerLegL','FootR','FootL'];
function memIn(P){if(!P.mem){P.mem=[];const b=P.b,add=o=>{if(o)P.mem.push({o,b:new Q4(),w:new Q4(),pb:new V3(),pw:new V3(),has:false});};MEMB.forEach(n=>add(b[n]));for(const sd of['R','L'])FING.forEach(f=>{for(let i=1;i<=3;i++)add(b[f+i+sd]);});}
 P.mem.forEach(m=>{const o=m.o;if(m.has&&o.quaternion.equals(m.w))o.quaternion.copy(m.b);else m.b.copy(o.quaternion);if(m.has&&o.position.equals(m.pw))o.position.copy(m.pb);else m.pb.copy(o.position);});}
function memOut(P){P.mem.forEach(m=>{m.w.copy(m.o.quaternion);m.pw.copy(m.o.position);m.has=true;});}
function memBack(P){if(P.mem)P.mem.forEach(m=>{if(m.has&&m.o.quaternion.equals(m.w))m.o.quaternion.copy(m.b);if(m.has&&m.o.position.equals(m.pw))m.o.position.copy(m.pb);m.has=false;});}
/* ---------- ท่าทั้งตัว (ทุกเฟรม หลัง mixer): ราก → ขา → ลำตัวเอน/หัน → หัว → แขน ---------- */
function clipAs(p,src,name){const u=p.userData;if(u.clips.find(c=>c.name===name))return name;const c=u.clips.find(c=>c.name===src);if(!c)return 'Idle';const k=c.clone();k.name=name;u.clips.push(k);return name;}   /* ชื่อใหม่ = ชั้นท่ายืนพักของ K.LIFE ไม่ทับ (หายใจ/มองรอบ) */
function poseOpen(R,o){const p=R.c.p,b=bones(p);if(NEED.some(n=>!b[n]))throw new Error('rig');
 const P={p,b,x:o.x,y:o.y||0,z:o.z,ry:o.ry,lean:o.lean||0,tw:0,aim:null,arms:{},legs:null,shin:{},save:{x:p.position.x,y:p.position.y,z:p.position.z,ry:p.rotation.y,vis:p.visible}};
 p.updateMatrixWorld(true);for(const sd of['L','R']){const Lb=b['LowerLeg'+sd],F=b['Foot'+sd],w=F.getWorldPosition(new V3()),k=Lb.getWorldPosition(new V3()),sc=Lb.getWorldScale(new V3()).x||1;P.shin[sd]=v3(0,k.distanceTo(w)/sc,0);}
 const F=p.userData.life;if(F){F.wI=0;F.wL=0;F.wH=0;F.look=0;F.lookT=null;}   /* ชั้นยืนพัก/เดินของ K.LIFE หยุดบวกทันที (คลิปของรอบไม่ใช่ท่ายืนพัก) */
 p.visible=true;R.clipStand=clipAs(p,p.userData.clips.some(c=>c.name==='Idle_Neutral')?'Idle_Neutral':'Idle','JV3_stand');R.clipCrouch=clipAs(p,'Squat_Aim','JV3_crouch');K.play(p,o.clip==='crouch'?R.clipCrouch:R.clipStand,.2);return P;}
function poseApply(P){const p=P.p,b=P.b,f=v3(Math.sin(P.ry),0,Math.cos(P.ry)),rt=v3(-f.z,0,f.x),lf=v3(f.z,0,-f.x);
 memIn(P);let tw=0;if(P.aim){tw=clamp(wrap(Math.atan2(P.aim.x-P.x,P.aim.z-P.z)-P.ry),-PI/4,PI/4);}P.tw+=(tw-P.tw)*.15;const k=P.tw/(PI/4);
 p.position.set(P.x-rt.x*k*.04,P.y,P.z-rt.z*k*.04);p.rotation.y=P.ry+P.tw*.35;p.updateMatrixWorld(true);   /* §18: ทั้งตัวหัน 35% · สะโพกเลื่อนสวน ≤ 4 ซม. */
 if(P.legs)for(const sd of['L','R'])leg(P,sd,P.legs[sd].a,P.legs[sd].pole);
 const f2=v3(Math.sin(p.rotation.y),0,Math.cos(p.rotation.y)),lf2=v3(f2.z,0,-f2.x);
 rotW(b.Abdomen,lf2,P.lean*.5);rotW(b.Chest,lf2,P.lean*.35);rotW(b.Chest,UP,P.tw*.4);
 if(P.look){const h=b.Head.getWorldPosition(new V3()),d=P.look.clone().sub(h),yaw=clamp(wrap(Math.atan2(d.x,d.z)-p.rotation.y-P.tw*.4),-.6,.6),pit=clamp(Math.atan2(-d.y,Math.hypot(d.x,d.z))-P.lean*.85,-.5,.6);
  rotW(b.Neck,UP,yaw*.4);rotW(b.Head,UP,yaw*.5);rotW(b.Head,v3(Math.cos(p.rotation.y+yaw*.9),0,-Math.sin(p.rotation.y+yaw*.9)),pit*.7);}
 for(const sd of['R','L']){const A=P.arms[sd];if(A&&A.g){A.err=arm(P,sd,A.g,A.pole);curl(b,sd,A.c==null?1:A.c);}}
 memOut(P);if(p.userData.blob!=null&&p.parent)K.setBlob(p.userData.blob,p.position.x,P.y>.05?P.y:0,p.position.z,p.userData.h*.55);}
/* กำมือจับของ: นิ้วงอรอบแกน x ของกระดูกนิ้ว (ทั้งสองมือทิศเดียวกัน · c 0..1) */
const _cq=new Q4(),XA=new V3(1,0,0);
function curl(b,sd,c){if(!c)return;for(const f of['Index','Middle','Ring','Pinky'])for(let i=1;i<=3;i++){const o=b[f+i+sd];if(o){o.quaternion.multiply(_cq.setFromAxisAngle(XA,-c*(i===1?.9:1.1)));}}
 for(let i=1;i<=3;i++){const o=b['Thumb'+i+sd];if(o)o.quaternion.multiply(_cq.setFromAxisAngle(XA,-c*.35));}b['Wrist'+sd].updateWorldMatrix(false,true);}
function poseClose(P){const p=P.p,s=P.save;memBack(P);p.updateMatrixWorld(true);p.position.set(s.x,s.y,s.z);p.rotation.y=s.ry;p.visible=s.vis;K.play(p,'Idle',.3);if(p.userData.blob!=null&&p.parent)K.setBlob(p.userData.blob,s.x,0,s.z,p.userData.h*.55);}
/* ศอกชี้ลง-ออกข้าง-ไปหลัง (เสาเล็ง IK) */
function elbow(P,sd,f,o){const p=P.p,r=v3(-f.z,0,f.x),c=p.position.clone();o=o||{};return c.addScaledVector(r,(sd==='R'?1:-1)*(o.out||.5)).addScaledVector(f,-(o.back||.25)).add(v3(0,o.y!=null?o.y:.3,0));}

/* ---------- กล้อง (หลัง-เหนือไหล่ · จอตั้ง/จอนอนต่างค่า) ---------- */
const portrait=()=>(K.W||innerWidth)<(K.H||innerHeight);
function camOpen(R){const cam=R.c.st.cam,d=new V3();cam.getWorldDirection(d);R.C={cam,fov0:cam.fov,look:cam.position.clone().addScaledVector(d,6)};}
function camSet(R,base,f,o){const pt=portrait(),q=pt?o.p:o.l,r=v3(-f.z,0,f.x);   /* q = [ถอย, ข้าง(+ขวา), สูง, มองไปข้างหน้า, ความสูงจุดมอง, fov, จุดมองเยื้องข้าง] */
 R.C.tp=base.clone().addScaledVector(f,-q[0]).addScaledVector(r,q[1]).setY(base.y+q[2]);R.C.tl=base.clone().addScaledVector(f,q[3]).addScaledVector(r,q[6]||0).setY(q[4]);R.C.tf=q[5];}
function camStep(R,rd){const C=R.C,cam=C.cam,k=Math.min(1,rd*4.2);if(!C.tp)return;cam.position.lerp(C.tp,k);C.look.lerp(C.tl,k);if(Math.abs(cam.fov-C.tf)>.01){cam.fov+=(C.tf-cam.fov)*k;cam.updateProjectionMatrix();}cam.lookAt(C.look);}
let camBack=null;   /* หลังปิดรอบ: fov ค่อยๆ คืน (ฉากหมู่บ้านไม่แตะ fov) */
/* ---------- ซ่อน HUD/หมุด/แผ่น/ข้อความระหว่างเล่น (§23 · จอสงบ) ---------- */
const HID=['hud','pins','sheets','toasts'];
function hud(R,off){if(off){R.hid=[];HID.forEach(id=>{const e=document.getElementById(id);if(e){R.hid.push([e,e.style.visibility]);e.style.visibility='hidden';}});
  document.querySelectorAll('#screen>.abs').forEach(e=>{R.hid.push([e,e.style.visibility]);e.style.visibility='hidden';});}
 else if(R.hid){R.hid.forEach(q=>{q[0].style.visibility=q[1];});R.hid=null;}}

/* ---------- เวลา/ผลจาก G.JMG (view) ---------- */
function view(R){return {ti:L(R.kind),
 pos:(i,W,H)=>{if(R.bad||!R.ring)return null;const w=R.ring(i);if(!w)return null;const q=K.proj(w.x,w.y,w.z);if(!q||q[2]>1)return null;const r=Math.max(22,Math.min(W,H)*.062),m=Math.max(18,Math.min(W,H)*.045);
  return [clamp(q[0],r*1.4,W-r*1.4),clamp(q[1],m*3.4+r,H-m*3.6-r),r];},
 frame:(t,res)=>{if(R.bad)throw R.bad;R.t0=performance.now()-t;R.res=res;},
 tag:R.tag||null};}
const now=R=>R.fixT!=null?R.fixT:R.t0==null?-1:performance.now()-R.t0;   /* fixT = เทสต์ภาพนิ่ง (G.JV3._open) */
const cue=(R,i)=>R.ev[i][0],ctr=(R,i)=>R.ev[i][0]+(R.ev[i][1]+R.ev[i][2])/2,endT=(R,i)=>R.ev[i][0]+R.ev[i][2];
function events(R,t){const res=R.res||[];for(let i=0;i<R.ev.length;i++){if(res[i]!=null&&R.hit[i]==null){
   for(let k=0;k<i;k++)if(R.hit[k]==null&&R.miss[k]==null){R.miss[k]=res[i];if(R.onMiss)R.onMiss(k,res[i]);}   /* ระยะเหตุการณ์ใดก็ได้: ถูกเหตุการณ์หลัง = ข้อก่อนหน้าที่ค้างพลาดก่อน (ท่าเรียงลำดับเสมอ) */
   R.hit[i]=res[i];if(R.onHit)R.onHit(i,res[i]);}
  else if(res[i]==null&&R.miss[i]==null&&R.hit[i]==null&&t>endT(R,i)){R.miss[i]=endT(R,i);if(R.onMiss)R.onMiss(i,R.miss[i]);}}
 while(R.tq.length){const tp=R.tq.shift();if(R.onTap)R.onTap(tp);}}
/* เหตุการณ์ที่ "กำลังเป็นของ" ช่วงเวลา t (ยังไม่ผ่าน · ใช้เล็งท่า/กล้อง) */
function cur(R,t){for(let i=0;i<R.ev.length;i++){if(R.hit[i]!=null||R.miss[i]!=null)continue;return i;}return -1;}

/* =================== ตกปลา (bob) — ปลายท่าน้ำ คันเบ็ดไม้ไผ่ ทุ่นแดงขาว =================== */
const BUILD={};
BUILD.bob=R=>{const p0=R.c.p,A=R.c.A.fish,dk=A.pier.deck,wy=A.water.y,cast=v3(A.cast[0],wy,A.cast[2]);
 const sp=v3(dk[0]+.32,0,clamp(cast.z,dk[2]+.18,dk[3]-.18)),ry=Math.atan2(cast.x-sp.x,cast.z-sp.z),f=v3(Math.sin(ry),0,Math.cos(ry)),rt=v3(-f.z,0,f.x);
 const P=R.P=poseOpen(R,{x:sp.x,z:sp.z,ry,lean:.1});P.look=cast.clone();
 const I=R.I=inst(R.g,40),creel=v3(A.creel[0],.3,A.creel[1]),RL=1.72;
 R.phi=1.25;R.fl=cast.clone();R.fly=null;R.fish=null;R.spl=[];R.tw=0;
 R.ring=i=>R.fl.clone().setY(wy+.03);
 camSet(R,sp,f,{p:[2.2,1.25,2.95,1.35,-.25,56,-.1],l:[2.0,1.6,2.1,1.1,0,46,-.2]});
 const NW=!!p0.userData.people,grip=()=>sp.clone().addScaledVector(f,NW?.36:.2).addScaledVector(rt,NW?.20:.13).setY((NW?1.08:.9)+(R.phi-.45)*.06).addScaledVector(f,-(R.phi-.45)*.03);   /* ถือคันข้างลำตัวขวา */
 const fr=cast.clone().sub(sp.clone().addScaledVector(rt,.16)).setY(0).normalize(),rdir=()=>fr.clone().multiplyScalar(Math.cos(R.phi)).setY(Math.sin(R.phi)).normalize();
 R.tip=()=>grip().addScaledVector(rdir(),RL-.1);
 const land=(t0)=>{R.fly={t0,d:420,a:null};};   /* ทุ่นลอยจากปลายคันลงน้ำ (เหวี่ยงคัน) */
 R.onHit=(i,th)=>{R.strike=th;R.fish={t0:th,p:R.fl.clone(),i};R.spl.push([th,R.fl.clone()]);};
 R.onMiss=(i,tm)=>{R.spl.push([tm,R.fl.clone()]);};
 R.onTap=tp=>{if(R.strike==null||tp-R.strike>500)R.jerk=tp;};
 R.step=(t,rd)=>{events(R,t);I.begin();
  /* คันเบ็ด: เหวี่ยงตอนเริ่ม → พัก .45 · ตวัดขึ้นตอนแตะ (ได้ปลา) → พักแล้วเหวี่ยงใหม่ */
  let phi=.45;if(t<0)phi=1.25;else if(t<320)phi=mix(1.25,.45,ez(t/320));
  if(t>=150&&!R.casted){R.casted=1;land(150);}
  if(R.strike!=null){const u=t-R.strike;if(u<620)phi=mix(.45,1.15,eo(u/110));else if(u<900)phi=mix(1.15,.45,ez((u-620)/280));if(u>=760&&!R.recast){R.recast=1;land(t);}if(u>900&&R.recast){R.strike=null;R.recast=0;}}
  if(R.jerk!=null){const u=t-R.jerk;if(u<300)phi+=.28*Math.sin(PI*clamp(u/300,0,1));else R.jerk=null;}
  R.phi=phi;const tip=R.tip();
  /* ทุ่น: ลอยลงน้ำ · จมตามเหตุการณ์ (cue → กลางกรอบ = จมสุด) · ตอดเบาๆ ก่อน cue */
  let fl=cast.clone(),dip=0,flying=false;
  if(R.fly){const u=(t-R.fly.t0)/R.fly.d;if(u<1){flying=true;const s=R.fly.s||(R.fly.s=tip.clone());fl=s.clone().lerp(cast,ez(u));fl.y+=Math.sin(PI*u)*.35;}else{if(!R.fly.done){R.fly.done=1;R.spl.push([t,cast.clone()]);}R.fly=null;}}
  else if(t<150)fl=tip.clone().add(v3(0,-.32,0));
  const ii=cur(R,t);
  if(!flying&&t>=150){for(let i=0;i<R.ev.length;i++){const c=cue(R,i),m=ctr(R,i),e=endT(R,i);if(R.hit[i]!=null)continue;
    if(t>=c-450&&t<c)dip=Math.max(dip,.18*Math.abs(Math.sin((t-c)*.025)));
    else if(t>=c&&t<=e+260)dip=Math.max(dip,t<m?ez((t-c)/(m-c)):t<=e?1:1-ez((t-e)/260));}
   fl.y=wy+.012-dip*.075+Math.sin(t*.004)*.004;}
  if(R.fish&&R.strike!=null&&t-R.strike<620)fl=null;   /* ทุ่นขึ้นจากน้ำพร้อมปลา */
  /* ปลาติดเบ็ด: ห้อยใต้ปลายคัน ดิ้น → ลงข้องหลังท่าน้ำ */
  let fishP=null;if(R.fish){const u=t-R.fish.t0;if(u<260)fishP=R.fish.p.clone().lerp(tip.clone().add(v3(0,-.42,0)),eo(u/260));else if(u<560){fishP=tip.clone().add(v3(Math.sin(u*.03)*.05,-.42,0));}
   else if(u<980){const w=(u-560)/420;fishP=tip.clone().add(v3(0,-.42,0)).lerp(creel,ez(w));fishP.y+=Math.sin(PI*w)*.5;}else R.fish=null;
   if(fishP)fish(I,fishP,u<560?v3(Math.sin(u*.05)*.3,1,0):creel.clone().sub(fishP),R.fish.i%2?1:.85,R.fish.i%2?0x9aa6a8:0xb7b39a,FK[R.fish.i%FK.length]);}
  R.fl=fl?fl.clone():(fishP||cast.clone());
  /* คัน 3 ท่อน (โคนหนา → ปลายเรียว) · สาย (โค้งหย่อน · ตึงตอนตวัด) · ทุ่นแดง/ขาว */
  const g=grip(),d=rdir();R.rod={d,tip};
  const end=fishP?fishP.clone().add(v3(0,.04,0)):fl?fl.clone().add(v3(0,.03,0)):tip;const sag=(R.strike!=null||flying)?.01:.14;let pr=tip;
  for(let k=1;k<=6;k++){const u=k/6,q=tip.clone().lerp(end,u);q.y-=sag*4*u*(1-u);I.seg(pr,q,.0035,0x2a2620);pr=q;}
  if(fl){I.put(fl,null,.03,.04,.03,0xd8352a);I.put(fl.clone().add(v3(0,.047,0)),null,.019,.03,.019,0xf2ece0);}
  R.spl=R.spl.filter(s=>t-s[0]<380);R.spl.forEach(s=>splash(I,s[1],(t-s[0])/380,.1));
  I.end();
  /* มือ: ขวากำโคน · ซ้ายจับถัดขึ้นไป · เอนหาเป้าปัจจุบัน */
  P.aim=ii>=0?R.fl:null;P.lean=.15+(phi-.45)*-.1;
  P.arms.R={g:g.clone(),f:1,pole:elbow(P,'R',f,{out:.45,back:.3,y:.35})};P.arms.L={g:g.clone().addScaledVector(d,NW?.17:.075).addScaledVector(rt,-.02),pole:elbow(P,'L',f,{out:.5,back:.2,y:.4})};};
 /* หลังจัดท่า: คันเบ็ดออกจากฝ่ามือขวาจริงไปปลายคัน (มือกับคันไม่แยกกัน) */
 R.post=()=>{if(!R.rod)return;const pm=palm(P,'R'),tip=R.rod.tip,d=tip.clone().sub(pm).normalize(),L0=pm.distanceTo(tip);
  I.seg(pm.clone().addScaledVector(d,-.12),pm.clone().addScaledVector(d,L0*.36),.021,0x9a7a3c);I.seg(pm.clone().addScaledVector(d,L0*.32),pm.clone().addScaledVector(d,L0*.7),.015,0xb08a48);I.seg(pm.clone().addScaledVector(d,L0*.66),tip,.009,0xc29a58);I.end();};
 R.restore=()=>{};};

/* =================== ยกยอ (yo) — คันโยกบนง่ามไม้ · ยอจุ่มน้ำ รอปลาเข้า แตะกดคันยก =================== */
BUILD.yo=R=>{const A=R.c.A.fish,Y=R.c.J.rig.yo,wy=A.water.y;if(!Y||!Y.L||!Y.N)throw new Error('yo rig');
 const u=v3(Y.u[0],0,Y.u[1]).normalize(),pv=A3(Y.pv),tip0=A3(Y.tip),bt0=A3(Y.butt),axW=A3(Y.ax).normalize(),q=new Q4(),pq=new Q4();
 const Lq0=Y.L.quaternion.clone(),Np0=Y.N.position.clone();
 const set=th=>{q.setFromAxisAngle(axW,th);Y.L.parent.getWorldQuaternion(pq);Y.L.quaternion.copy(pq.clone().invert().multiply(q).multiply(pq.clone()).multiply(Lq0));
  const tp=tip0.clone().sub(pv).applyQuaternion(q).add(pv);Y.N.position.copy(Y.N.parent.worldToLocal(tp));};
 const butt=th=>bt0.clone().sub(pv).applyQuaternion(q.setFromAxisAngle(axW,th)).add(pv);
 const gpt=th=>{const b=butt(th),d=pv.clone().sub(b);return b.addScaledVector(d,.95/d.length());};const TD=.24,TU=.07,net=v3((tip0.x),wy,(tip0.z)),bd=butt(TD),NW=!!R.c.p.userData.people,sp=(NW?gpt(TD).addScaledVector(u,-.12).addScaledVector(v3(-u.z,0,u.x),-.31):bd.clone().addScaledVector(u,-.21)).setY(0),ry=Math.atan2(u.x,u.z),f=u.clone(),rt=v3(-f.z,0,f.x);
 const P=R.P=poseOpen(R,{x:sp.x,z:sp.z,ry:NW?ry-.45:ry,lean:.08});P.look=net.clone();
 const I=R.I=inst(R.g,40);R.th=0;R.lift=null;R.spl=[];
 const fs=[0,1,2,3,4].map(k=>({a:k*1.256+.3,r:.9+(k%2)*.25,s:.8+(k%3)*.15}));   /* เงาปลาในน้ำ */
 const nc=k=>v3(net.x+Math.cos(k*2.1)*.16,0,net.z+Math.sin(k*2.1)*.16);
 R.ring=()=>net.clone().setY(wy+.05);
 camSet(R,sp,f,{p:[1.85,1.05,2.75,2.6,-.25,58,-.35],l:[2.2,1.6,2.2,1.8,.2,46]});
 R.onHit=(i,th)=>{R.lift={t0:th,ok:1};R.spl.push([th,net.clone()]);};
 R.onMiss=(i,tm)=>{R.lift={t0:tm,ok:0};};
 R.step=(t,rd)=>{events(R,t);I.begin();
  /* คัน: เริ่มจุ่มยอ (.9 วิ) → รอ (ไหวน้ำ) → ยก (แตะ = เร็ว · พลาด = ยกเปล่าช้าๆ) */
  let th=TU;if(t>=0)th=mix(TU,TD,ez(t/900));if(t>=900)th=TD+Math.sin(t*.003)*.006;
  if(R.lift){const w=(t-R.lift.t0)/(R.lift.ok?430:700);th=mix(TD,TU,eo(w));}
  set(th);R.th=th;
  /* เงาปลา: วนช้าๆ รอบยอ → ก่อนถึงคิวว่ายเข้ากลางยอ (ได้ = ติดยอขึ้นมา · พลาด = แตกหนี) */
  const c0=R.ev[0][0],nIn=R.lift&&R.lift.ok,gone=R.lift&&!R.lift.ok;
  if(!nIn)fs.forEach((o,k)=>{let r=o.r,a=o.a+t*.0006*(k%2?1:-1);if(t>c0-1600)r=mix(o.r,.12+k*.03,ez((t-c0+1600)/1400));if(gone)r+=(t-R.lift.t0)*.004;if(r>2.6)return;
   const p=v3(net.x+Math.cos(a)*r,wy+.004,net.z+Math.sin(a)*r);
   if(I.fput&&I.fput(FK[k%FK.length],p.setY(wy-.05),_fq.setFromUnitVectors(v3(1,0,0),v3(-Math.sin(a),0,Math.cos(a)).multiplyScalar(k%2?1:-1)),.8*o.s))return;   /* GLB1: ปลาว่ายใต้ผิวน้ำ */
   I.put(p.setY(wy+.004),_fq.setFromAxisAngle(UP,-a+(k%2?0:PI)),.03*o.s,.006,.07*o.s,0x3f4a3c);});
  if(t>=c0-300&&!R.lift){const w=((t-c0+300)%520)/520;splash(I,net.clone().add(v3(Math.cos(t*.002)*.2,0,.1)),w,.08);}   /* ปลาตอดผิวน้ำ = สัญญาณ */
  const tp=tip0.clone().sub(pv).applyQuaternion(q.setFromAxisAngle(axW,th)).add(pv),ny=tp.y-tip0.y;   /* ยอขยับตามปลายคัน */
  if(nIn){const w=t-R.lift.t0;for(let k=0;k<4;k++){const p=nc(k);p.y=.16-.24+ny+.035+Math.abs(Math.sin(w*.02+k))*.04;fish(I,p,v3(Math.cos(k+w*.01),0,Math.sin(k+w*.01)),.55+(k%2)*.15,k%2?0xd8c8b0:0x9aa6a8,FK[k%FK.length]);}}
  R.spl=R.spl.filter(s=>t-s[0]<380);R.spl.forEach(s=>splash(I,s[1],(t-s[0])/380,.25));
  I.end();
  /* มือทั้งสองกดโคนคัน (ขึ้นลงตามคัน) · ยกต่ำ = เอนตัวลงมาก */
  const b=NW?gpt(th):butt(th),bh=b.y;P.lean=NW?clamp(.05+(1.05-bh)*1.8,.04,.56):clamp(.1+(.95-bh)*2.9,.05,.72);P.aim=net;
  P.arms.R={g:NW?b.clone().addScaledVector(f,-.03):b.clone().addScaledVector(rt,.05).addScaledVector(f,-.02),pole:elbow(P,'R',f,{out:.5,back:.15,y:.2})};
  P.arms.L={g:NW?b.clone().addScaledVector(pv.clone().sub(b).normalize(),.085):b.clone().addScaledVector(rt,-.05).addScaledVector(f,.015),pole:elbow(P,'L',f,NW?{out:.10,back:-.60,y:.55}:{out:.5,back:.15,y:.2})};};
 R.restore=()=>{Y.L.quaternion.copy(Lq0);Y.N.position.copy(Np0);};};

/* =================== ตำส้มตำ (pound) — ยืนบนลังไม้หลังโต๊ะ สากของแผงจริง (ตำ 8 ครั้ง + ใส่เครื่องปรุง 1) =================== */
BUILD.pound=R=>{const A=R.c.A.cook,PG=window.VMK&&VMK.pestle;if(!PG||!PG.parent)throw new Error('pestle');
 const sg=PG.parent,gy=sg.getWorldPosition(new V3()).y,m=v3(A.mortar[0],gy+A.mortar[2]-.03,A.mortar[1]),st=v3(A.stand[0],gy,A.stand[1]);
 const toK=st.clone().sub(m).setY(0).normalize(),sp=m.clone().setY(gy).addScaledVector(toK,R.c.p.userData.people?.53:.47),ry=Math.atan2(-toK.x,-toK.z),f=toK.clone().negate(),rt=v3(-f.z,0,f.x);
 const P=R.P=poseOpen(R,{x:sp.x,y:gy+.3,z:sp.z,ry,lean:.3});P.look=m.clone();
 const I=R.I=inst(R.g,40),Pp0=PG.position.clone(),Pq0=PG.quaternion.clone(),a0=v3(.12,.44,-.08).normalize(),pq=new Q4(),qq=new Q4(),LEN=.556;
 const restB=PG.getWorldPosition(new V3()),restD=a0.clone().applyQuaternion(PG.getWorldQuaternion(new Q4())).normalize();
 const NW=!!R.c.p.userData.people,pdir=NW?v3(0,1,0).addScaledVector(rt,.80).addScaledVector(toK,-.10).normalize():v3(0,1,0).multiplyScalar(Math.cos(.32)).addScaledVector(toK,Math.sin(.32)).normalize();   /* สากเอียงเข้าหาตัว ~18° */
 const place=(B,D)=>{sg.getWorldQuaternion(pq);qq.setFromUnitVectors(a0,D);PG.quaternion.copy(pq.clone().invert().multiply(qq));PG.position.copy(sg.worldToLocal(B.clone()));};
 R.h=.13;R.str=[];R.bits=[];R.seas=null;
 R.ring=()=>m.clone().setY(m.y+.04);R.tag=i=>i===R.ev.length-1?L('season'):'';
 camSet(R,sp.clone().setY(gy),f,{p:[-1.75,1.35,2.35,.3,1.15,52,0],l:[-.95,2.15,2.55,.25,1.05,44,0]});
 const last=()=>R.ev.length-1;
 R.onHit=(i,th)=>{if(i===last()){R.seas={t0:th,ok:1};return;}R.str.push({t0:th,ok:1});};
 R.onMiss=(i,tm)=>{if(i===last()){R.seas={t0:tm,ok:0};return;}R.str.push({t0:tm,ok:0});};
 R.onTap=tp=>{const j=cur(R,tp);if(j>=0&&j<last()&&!R.str.some(s=>Math.abs(s.t0-tp)<120))R.tap=tp;};
 R.step=(t,rd)=>{events(R,t);I.begin();
  /* ความสูงสาก h (ปลายล่างเหนือผิวในครก): เริ่ม = ยกจากที่วาง → ค้างบน .2 · ตำ = ลง 70 มิลลิวิ แล้วยกกลับ 280 · แตะพลาดจังหวะ = กระแทกเบา */
  let h=.13,lastS=null;R.str.forEach(s=>{if(t>=s.t0&&(!lastS||s.t0>lastS.t0))lastS=s;});
  if(lastS){const u=t-lastS.t0;h=u<70?mix(.13,lastS.ok?0:.05,u/70):u<350?mix(lastS.ok?0:.05,.13,ez((u-70)/280)):.13;}
  if(R.tap!=null){const u=t-R.tap;if(u<240)h=Math.min(h,.13-.06*Math.sin(PI*u/240));else R.tap=null;}
  const sea=R.seas&&t>=R.seas.t0;if(R.seas&&t>R.seas.t0+700)h=Math.max(0,h-.13);
  let B=m.clone().addScaledVector(toK,.035).setY(m.y+h-.015),D=pdir;
  if(t<0){B=restB;D=restD;}else if(t<450){const w=ez(t/450);B=restB.clone().lerp(B,w);D=restD.clone().lerp(pdir,w).normalize();}
  place(B,D);R.h=h;
  /* ผักกระเด็นตอนตำโดน · เครื่องปรุงโรยจากมือซ้าย */
  R.str.forEach(s=>{const u=(t-s.t0-60)/420;if(u<0||u>1)return;const n=s.ok?6:2;for(let k=0;k<n;k++){const a=k*1.05+s.t0*.01,r=.05+.06*u,y=Math.sin(PI*u)*(.12+.04*(k%3));
   I.put(v3(m.x+Math.cos(a)*r,m.y+.01+y,m.z+Math.sin(a)*r),_fq.setFromAxisAngle(UP,a),.012,.006,.026,[0xc8dc8a,0xd84a30,0xb4cc74,0xe85a3a,0x5f9a3a,0xd8e6a0][k]);}});
  const hand=m.clone().addScaledVector(toK,.06).addScaledVector(rt,-.04).setY(m.y+.17);
  if(R.seas&&R.seas.ok){const u=(t-R.seas.t0)/420;if(u>0&&u<1.2)for(let k=0;k<8;k++){const w=clamp(u-k*.04,0,1),p=hand.clone().add(v3(Math.cos(k*2.4)*.02,-.02-w*(hand.y-m.y-.01),Math.sin(k*2.4)*.02));if(w<1)I.put(p,null,.006,.006,.006,k%2?0x9a5a1a:0xe8d8b8);}}
  I.end();
  /* มือขวาจับสาก (เหนือกลางลำ) · ซ้ายจับขอบครก → ช่วงเครื่องปรุงยกมือเหนือครก */
  const g=PG.getWorldPosition(new V3()).addScaledVector(D,LEN*.36);P.arms.R={g,pole:elbow(P,'R',f,{out:.55,back:.1,y:.15})};
  const li=last(),lc=cue(R,li),sw=R.seas?ez(1-(t-R.seas.t0-500)/300):ez((t-lc+250)/350);
  const rim=m.clone().addScaledVector(toK,.17).addScaledVector(rt,-.12).setY(m.y+.02);
  P.arms.L={g:rim.clone().lerp(hand,t>=lc-250?sw:0),pole:elbow(P,'L',f,{out:.55,back:.1,y:.15})};
  P.lean=(NW?.12:.3)+(.13-h)*.5;P.aim=null;};
 R.restore=()=>{PG.position.copy(Pp0);PG.quaternion.copy(Pq0);};};

/* =================== ทอผ้า (shuttle 8 · tieshut 16) — นั่งม้านั่งกี่กระตุก: ซ้ายดึงฟืม · ขวากระตุกเชือกส่งกระสวย =================== */
BUILD.shuttle=BUILD.tieshut=R=>{const lr=R.c.J.rig.loom&&R.c.J.rig.loom[0],L0=R.c.A.weave.loom[0];if(!lr||!lr.beater||!lr.shuttle)throw new Error('loom rig');
 const lg=lr.beater.parent,RB=lr.beater,SH=lr.shuttle,BP=lr.bp,BZ=lr.bz,hw=lr.hw,W=(x,y,z)=>lg.localToWorld(v3(x,y,z));
 const Sp0=SH.position.clone(),Bq0=RB.quaternion.clone(),ry=(L0.ry||0)+PI,f=v3(Math.sin(ry),0,Math.cos(ry)),rt=v3(-f.z,0,f.x),seat=W(0,0,1.0);
 const P=R.P=poseOpen(R,{x:seat.x,z:seat.z,ry,lean:.28});P.look=W(0,.75,BZ);
 /* นั่ง: สะโพกเหนือพื้นม้านั่ง (.505) · ขาลง เท้าวางปลายไม้เหยียบ */
 P.p.updateMatrixWorld(true);const hy0=P.b.Hips.getWorldPosition(new V3()).y-P.p.position.y;P.y=.6-hy0;
 P.legs={L:{a:W(-.12,.17,.66),pole:W(-.16,.9,.2)},R:{a:W(.12,.17,.66),pole:W(.16,.9,.2)}};   /* ม้านั่งสูงสำหรับเด็ก = เท้าห้อยเหนือไม้เหยียบ (ต้นขาราบ หน้าแข้งห้อย) */
 const I=R.I=inst(R.g,48),xb=hw-.07,TIE=R.kind==='tieshut';
 const race=(th,x)=>{const c=Math.cos(th),s=Math.sin(th),y0=.705-BP;return v3(x,BP+y0*c,BZ-y0*s);};   /* จุดบนรางฟืม (พิกัดกี่) ที่มุมแกว่ง th (เข้าหาตัว = +) */
 R.side=-1;R.th=.08;R.fl=null;R.weft=[];R.beatT=null;R.jk=null;
 const isThrow=i=>i%2===0;
 R.ring=i=>isThrow(i)?W(...race(R.th,-R.sideAt(i)*xb).toArray()):W(0,.98,BZ+.61*Math.sin(R.th));
 R.sideAt=i=>{let s=-1;for(let k=0;k<i;k++)if(isThrow(k))s=-s;return s;};   /* ข้างที่กระสวยอยู่ก่อนเหตุการณ์ i */
 R.tag=i=>isThrow(i)?L('send'):L('beat');
 camSet(R,seat,f,{p:[-1.25,1.9,1.62,.35,.8,56,.18],l:[-1.05,2.0,1.5,.3,.82,46,.12]});
 const WC=TIE?[[0x2e3f7a,0xece0c0,0xb8342c],[0xece0c0,0xd8a838,0x2e3f7a]]:[[0xece0c0,0xece0c0,0xece0c0],[0xd8cdb0,0xd8cdb0,0xd8cdb0]];   /* ด้ายพุ่ง: มัดหมี่ = ปล้องสีเรขาคณิต · ฝ้าย = ครีม */
 const throwAt=(i,t0,ok)=>{const s=R.sideAt(i);if(R.fl){R.side=-R.fl.from;R.fl=null;}   /* กระสวยเที่ยวก่อนยังวิ่ง (เหตุการณ์ชิด) = ถึงปลายทันที */R.fl={t0,from:s,d:ok?230:380};R.jk={t0,s};R.weft.push({k:R.weft.length,t0:t0+(ok?120:200),beat:null});};
 R.onHit=(i,th)=>{if(isThrow(i))throwAt(i,th,1);else{R.beatT={t0:th,ok:1};R.weft.forEach(w=>{if(w.beat==null)w.beat=th;});}};
 R.onMiss=(i,tm)=>{if(isThrow(i))throwAt(i,tm,0);else{R.beatT={t0:tm,ok:0};R.weft.forEach(w=>{if(w.beat==null)w.beat=tm;});}};
 R.step=(t,rd)=>{events(R,t);I.begin();
  /* ฟืม: พัก .08 · กระทบ = ดึงเข้าหาตัว .22 แล้วปล่อยกลับ */
  let th=.08;if(R.beatT){const u=t-R.beatT.t0;if(u<260)th=mix(.08,R.beatT.ok?.22:.16,Math.sin(PI*clamp(u/260,0,1)));}
  RB.quaternion.copy(Bq0).multiply(_fq.setFromAxisAngle(v3(1,0,0),-th));R.th=th;
  /* กระสวย: อยู่ในกล่องข้างหนึ่ง · ส่ง = วิ่งบนราง (ตามฟืม) ไปอีกข้าง */
  let sx=R.side*xb;if(R.fl){const u=(t-R.fl.t0)/R.fl.d;if(u>=1){R.side=-R.fl.from;R.fl=null;sx=R.side*xb;}else if(u>=0)sx=mix(R.fl.from*xb,-R.fl.from*xb,ez(u));else sx=R.fl.from*xb;}
  SH.position.copy(race(th,sx));SH.position.y+=.004;
  /* ด้ายพุ่ง: เส้นใหม่ตามรางหลังกระสวยผ่าน → กระทบ = เข้าแนวผ้า (เส้นเก่าเลื่อนออกทีละแถว) */
  const nb=R.weft.filter(w=>w.beat!=null&&t>=w.beat).length;
  R.weft.forEach((w,k)=>{if(t<w.t0)return;const cs=WC[k%2];const done=w.beat!=null&&t>=w.beat+120,rk=R.weft.filter(q=>q.beat!=null&&t>=q.beat+120&&q.k>w.k).length;
   const zf=BZ+.035+rk*.013,yf=.766;let a,b;
   if(!done){const rr=race(th,0);const x1=w===R.weft[R.weft.length-1]&&R.fl?Math.min(1,Math.max(0,(t-R.fl.t0)/R.fl.d)):1;a=v3(-xb+.02,rr.y+.03,rr.z+.04);b=a.clone();b.x=mix(-xb+.02,xb-.02,x1);if(w.beat!=null){const u=ez((t-w.beat)/120);a.lerp(v3(a.x,yf,zf),u);b.lerp(v3(b.x,yf,zf),u);}}
   else{if(zf>.79)return;a=v3(-xb+.02,yf,zf);b=v3(xb-.02,yf,zf);}
   for(let s=0;s<3;s++){const p0=a.clone().lerp(b,s/3),p1=a.clone().lerp(b,(s+1)/3);if(p1.distanceTo(p0)>.005)I.seg(W(...p0.toArray()),W(...p1.toArray()),.0045,cs[s]);}});
  /* มือกระตุก (ขวา) + เชือกสองเส้นไปกล่องกระสวย */
  const NW=!!R.c.p.userData.people;let hx=NW?.27:.1,hy=NW?.92:1.06,hz=BZ+(NW?.14:.2);if(R.jk){const u=(t-R.jk.t0)/160;if(u<1){hx+=R.jk.s*.13*Math.sin(PI*u);hy-=.05*Math.sin(PI*u);}else R.jk=null;}
  const hd=W(hx,hy,hz+.61*Math.sin(th)*.6);R.bx=[-1,1].map(s=>W(...race(th,s*(hw-.04)).toArray()).add(v3(0,.06,0)));
  I.end();
  /* มือซ้ายจับไม้บนของฟืม · ขวาถือมือกระตุก · ตัวหันหาเป้าถัดไป */
  const tb=W(NW?-.27:-.16,BP-.61*Math.cos(th),BZ+.61*Math.sin(th));const ii=cur(R,t);
  P.arms.L={g:tb,pole:elbow(P,'L',f,{out:.55,back:.2,y:.1})};P.arms.R={g:hd,f:1,pole:elbow(P,'R',f,{out:.55,back:.25,y:.1})};
  P.aim=ii>=0?W(isThrow(ii)?-R.sideAt(ii)*xb*.3:0,.75,BZ):null;P.lean=(NW?.03:.3)+(th-.08)*.6;};   /* หันตามกระสวยแค่เล็กน้อย (มือขวาถือมือกระตุกกลางกี่) */
 /* หลังจัดท่า: มือกระตุก + เชือก วาดที่ฝ่ามือขวาจริง (ไม่ลอยแม้มือเอื้อมไม่ถึงเป้าเต็มที่) */
 R.post=()=>{const pm=palm(P,'R');I.seg(pm.clone().add(v3(0,-.05,0)),pm.clone().add(v3(0,.05,0)),.016,0x8a6a40);if(R.bx)R.bx.forEach(b=>I.seg(pm.clone().add(v3(0,.04,0)),b,.003,0xb8a878));I.end();};
 R.restore=()=>{RB.quaternion.copy(Bq0);SH.position.copy(Sp0);};};

/* =================== เปิด/ปิดรอบ =================== */
function open(o){
 if(M)close(M);
 const kind=o&&o.kind;if(!BUILD[kind]||!Array.isArray(o.ev)||!o.ev.length)return null;if(o.job&&KIND[kind]!==o.job)return null;
 const c=ctx();if(!c)return null;
 const R={kind,o,c,ev:o.ev,res:null,hit:[],miss:[],tq:[],t0:null,g:new T.Group(),bad:null,hid:null,outro:null,outroMs:kind==='yo'?650:450};
 R.g.name='jv3';c.st.scene.add(R.g);
 try{camOpen(R);BUILD[kind](R);}catch(e){console.warn('jv3 build',kind,e);undo(R);return null;}
 const vc=c.vc;vc.walk=null;vc.goal=null;if(vc.mark)vc.mark.visible=false;if(K.CAM3&&K.CAM3.drop)K.CAM3.drop();
 hud(R,true);R.onPD=()=>{if(R.t0!=null)R.tq.push(performance.now()-R.t0);};document.addEventListener('pointerdown',R.onPD);
 R.view=view(R);M=R;return R;}
function undo(R){try{if(R.restore)R.restore();}catch(e){}try{if(R.P)poseClose(R.P);}catch(e){}try{if(R.g){if(R.g.parent)R.g.parent.remove(R.g);K.release(R.g);}}catch(e){}hud(R,false);}
function close(R){if(!R||R.closed)return;R.closed=true;if(M===R)M=null;document.removeEventListener('pointerdown',R.onPD);
 try{if(R.restore)R.restore();}catch(e){console.warn('jv3 restore',e);}try{if(R.P)poseClose(R.P);}catch(e){console.warn('jv3 pose',e);}
 try{if(R.g){if(R.g.parent)R.g.parent.remove(R.g);K.release(R.g);}}catch(e){console.warn('jv3 release',e);}
 const vc=VCf();if(R.C&&vc&&vc.st===R.c.st){if(vc.look)vc.look.copy(R.C.look);camBack={cam:R.C.cam,fov:R.C.fov0,st:R.c.st};}
 hud(R,false);if(vc&&vc.st===R.c.st&&vc.pins&&!(G.app&&G.app.busy))try{vc.pins();}catch(e){}}
/* ทุกเฟรมของรอบ */
function step(R,rd){const t=now(R);if(R.outro!=null&&performance.now()-R.outro>R.outroMs){close(R);return false;}
 R.step(t,rd);poseApply(R.P);if(R.post)R.post();camStep(R,rd);const A=R.P.arms,ea=x=>x&&!x.f&&x.err||0,e=Math.max(ea(A.R),ea(A.L));   /* f = ของในมือวาดตามฝ่ามือจริง (ไม่นับระยะเป้า) */if(e>(R.emax||0)){R.emax=e;R.emaxAt=[Math.round(t),ea(A.R)>ea(A.L)?'R':'L'];}return true;}

/* แผ่นอาชีพ (ui/job.js playMg): V=G.JV3.view(o) → G.JMG.play({...,view:V.view}) → V.end(ผล) · null = ภาพ 2D เดิม (ไม่อยู่หมู่บ้าน/ชนิดไม่ตรง/สร้างไม่ได้)
   end: จบปกติ = ท่าจบสั้นๆ (ยอขึ้นน้ำ/สากวาง) แล้วปิดเอง · ยกเลิก/ไม่มีผล/ภาพพัง = ปิดทันที */
function vopen(o){let R=null;try{R=open(o||{});}catch(e){console.warn('jv3 open',e);R=null;}if(!R)return null;
 return {view:R.view,end:res=>{if(!res||res.aborted||R.bad||R.closed)close(R);else R.outro=performance.now();}};}

/* =================== ลูกค้าคิวส้มตำ (เด็ก ≤ 4 ตามคิวจริง · ยืนพัก · เดินออกเมื่อเสิร์ฟ) =================== */
const QN={list:[],busy:0,pend:[],st:null,tk:0,seq:0};
const KIDS=['keng','fang','oi','kla'];
function qWant(){try{if(!G.job||typeof G.job.on!=='function'||!G.job.on('cook'))return 0;const v=G.job.view&&G.job.view('cook'),q=v&&v.queue;return q&&Array.isArray(q.o)?Math.min(4,q.o.length):0;}catch(e){return 0;}}
function qModel(){const vc=VCf(),pl=G.player,yard=(G.kids||[]).slice(),used=QN.list.filter(q=>q.st!=='out').map(q=>q.name).concat(QN.pend);
 const order=KIDS.filter(k=>k!==pl&&yard.indexOf(k)<0).concat(yard.filter(k=>k!==pl));for(const k of order)if(used.indexOf(k)<0)return k;return order[QN.seq%Math.max(1,order.length)];}
function qSpot(c,i){const Q=c.A.cook&&c.A.cook.queue;return Q&&Q[i]?Q[i]:null;}
function qOut(c){const Q=c.A.cook.queue,a=Q[0],b=Q[Q.length-1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return [b[0]+dx/l*3.2+(QN.seq%2?.8:-.8),b[1]+dz/l*3.2];}
function qWalk(c,q,x,z,ry){const N=c.vc.nav;q.goal=[x,z,ry];if(!N){q.o.position.x=x;q.o.position.z=z;q.o.rotation.y=ry;q.walk=0;return;}
 const ag=N.bind('jv3q'+q.id,q.o,{r:.2,mass:1,speed:1.5,anchored:false,turn:8,onMove:a=>{const o=a.o;if(o.userData.blob!=null&&o.visible)K.setBlob(o.userData.blob,o.position.x,0,o.position.z,o.userData.h*.55,c.st);}});
 if(!N.go(ag,x,z,true)){q.o.position.x=x;q.o.position.z=z;q.walk=0;ag.anchored=true;return;}q.ag=ag;q.walk=1;q.wt=0;K.play(q.o,'Walk',.2);}
function qSync(c){if(QN.list.some(q=>q.srv&&q.st!=='out'))return;const n=qWant(),live=QN.list.filter(q=>q.st!=='out');
 for(let i=live.length-1;i>=n;i--)qLeave(c,live[i]);
 live.slice(0,n).forEach((q,i)=>{const s=qSpot(c,i);if(s&&q.slot!==i){q.slot=i;qWalk(c,q,s[0],s[1],s[2]);}});
 if(live.length+QN.busy<n&&c.vc.nav){const i=live.length+QN.busy,name=qModel(),sx=c.A.cook.stall,pl=c.p.position,far=!sx||Math.hypot(pl.x-sx.x,pl.z-sx.z)>16,qs=qSpot(c,i),o0=far&&qs?qs:qOut(c),st=c.st;QN.busy++;QN.seq++;   /* ผู้เล่นอยู่ไกล = ยืนรอที่คิวเลย (ถึงแผงครั้งแรกก็เห็นคิว) · ใกล้ = เดินเข้าคิว */
  QN.pend.push(name);const un=()=>{QN.busy--;const j=QN.pend.indexOf(name);if(j>=0)QN.pend.splice(j,1);};
  const prev=K.st;K.st=st;let pr;try{pr=K.char(name,{x:o0[0],z:o0[1],ry:0,h:1.8,anim:'Idle',blob:false});}finally{K.st=prev;}
  pr.then(o=>{un();if(!o)return;if(QN.st!==st||!st.scene){K.dropChar(o,st);return;}const q={o,name,id:QN.seq,st:'in',slot:-1};o.userData.blob=qBlob(st);if(o.userData.blob!=null)K.setBlob(o.userData.blob,0,-60,0,.01,st);o.visible=false;qIdle(q);   /* ซ่อนก่อน · qVis เปิดตัว+เงาพร้อมกัน */if(far&&qs){q.slot=i;q.goal=qs;o.rotation.y=qs[2];o.visible=false;const N=c.vc.nav;if(N)q.ag=N.bind('jv3q'+q.id,o,{r:.2,mass:1,speed:1.5,anchored:true,turn:8});}QN.list.push(q);qSync(c);},()=>{un();});}}
function qLeave(c,q){if(q.st==='out')return;q.st='out';q.slot=-1;q.t=0;const o=qOut(c);qWalk(c,q,o[0],o[1],0);}
/* งบสามเหลี่ยม (เพดานระดับสูง 700k): ลูกค้าวาดเฉพาะตอนผู้เล่นอยู่ใกล้แผง (≤ 14 ม.) และอยู่ในกรอบกล้อง · ตัว glb ปิด frustumCulled ไว้ จึงคัดเอง */
const _fr=new T.Frustum(),_pm=new T.Matrix4(),_sp=new T.Sphere(),LODD=7;
/* ร่างไกลของลูกค้า (≥ 7 ม. จากกล้อง): รวมจุดยอดตามช่องตาราง 1/14 ของตัว (+ช่อง uv กันลายเลอะ) → ~700 สามเหลี่ยม (เต็ม ~4.3k) · ใช้บัฟเฟอร์จุดยอด/กระดูกเดิม มีแค่ index ใหม่ */
function qLod(q){if(q.lod!==undefined)return q.lod;q.lod=null;q.o.traverse(m=>{if(!q.mesh&&m.isSkinnedMesh)q.mesh=m;});const m=q.mesh;if(!m||!m.geometry.index)return null;
 const g=m.geometry,P=g.attributes.position,U=g.attributes.uv,I=g.index;g.computeBoundingBox();const bb=g.boundingBox,sz=new V3();bb.getSize(sz);const c=Math.max(sz.x,sz.y,sz.z)/14,map=new Map(),rep=new Uint32Array(P.count);
 for(let i=0;i<P.count;i++){const k=Math.floor((P.getX(i)-bb.min.x)/c)+','+Math.floor((P.getY(i)-bb.min.y)/c)+','+Math.floor((P.getZ(i)-bb.min.z)/c)+(U?','+Math.floor(U.getX(i)*6)+','+Math.floor(U.getY(i)*6):'');let r=map.get(k);if(r==null){r=i;map.set(k,i);}rep[i]=r;}
 const out=[],seen=new Set();for(let j=0;j<I.count;j+=3){const a=rep[I.getX(j)],b=rep[I.getX(j+1)],d=rep[I.getX(j+2)];if(a===b||b===d||a===d)continue;const k=a<b?(b<d?a+','+b+','+d:a<d?a+','+d+','+b:d+','+a+','+b):(a<d?b+','+a+','+d:b<d?b+','+d+','+a:d+','+b+','+a);if(seen.has(k))continue;seen.add(k);out.push(a,b,d);}
 const L=new T.BufferGeometry();for(const n in g.attributes)L.setAttribute(n,g.attributes[n]);L.setIndex(out);L.boundingSphere=g.boundingSphere;L.boundingBox=g.boundingBox;q.full=g;q.lod=L;return L;}
/* งบเฟรมเงา (สูงสุด 700k): ประมาณ = สามเหลี่ยมเฟรมปกติล่าสุด + ส่วนแผนที่เงา (วัดจากเฟรมเงาล่าสุด · ยังไม่เคยวัด = 220k) · ร่างเต็มได้ ≤ 1 ตัว (ใกล้กล้องสุด ≤ 7 ม.) เมื่อเหลือที่พอ */
const TB={main:0,sh:220000,cap:700000,full:3600};
function triBudget(){const L=K.last;if(!L||!L.tris)return;if(L.sh){if(TB.main)TB.sh=Math.max(0,L.tris-TB.main);}else TB.main=L.tris;}
function qVis(c){const cam=c.st.cam,s=c.A.cook&&c.A.cook.stall;if(!s)return;triBudget();let best=null;const fullNow=QN.list.find(q=>q.mesh&&q.full&&q.mesh.geometry===q.full);const pl=c.p.position,near=Math.hypot(pl.x-s.x,pl.z-s.z)<14||!!(M&&M.kind==='pound');
 _fr.setFromProjectionMatrix(_pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 QN.list.forEach(q=>{const o=q.o,v=near&&_fr.intersectsSphere(_sp.set(_sp.center.set(o.position.x,.9,o.position.z),1.1));
  if(v){const L=qLod(q);if(L&&q.mesh){const d=cam.position.distanceTo(_sp.center),want=d<=LODD&&(!best||d<best.d);if(want)best={q,d};if(q.mesh.geometry!==L)q.mesh.geometry=L;}}if(o.visible!==v){o.visible=v;if(o.userData.blob!=null&&c.st.blobs)K.setBlob(o.userData.blob,v?o.position.x:0,v?0:-60,v?o.position.z:0,v?o.userData.h*.55:.01,c.st);}});
 if(best){const extra=fullNow&&fullNow===best.q?0:TB.full;if(TB.main+TB.sh+extra<=TB.cap-2000)best.q.mesh.geometry=best.q.full;}QN.tb=[TB.main,TB.sh];}
function qTick(c,rd){if(QN.st!==c.st){qDrop();QN.st=c.st;}QN.tk-=rd;if(QN.tk<=0){QN.tk=.5;qSync(c);}
 const N=c.vc.nav;QN.list.slice().forEach(q=>{if(q.walk&&q.ag&&N){q.wt+=rd;const ev=N.update(q.ag,rd);if(ev||!q.ag.path||q.wt>9){N.stop(q.ag);q.walk=0;q.ag.anchored=true;if(q.st!=='out'){K.play(q.o,'Idle',.3);if(K.MV&&K.MV.on&&q.o.userData.mv)K.MV.face(q.o,q.goal[2]);else q.o.rotation.y=q.goal[2];}}}
  if(q.st==='out'){q.t+=rd;if(!q.walk||q.t>9)qKill(c.st,q);}});qVis(c);}
function qKill(st,q){const i=QN.list.indexOf(q);if(i>=0)QN.list.splice(i,1);const bi=q.o.userData.blob;q.o.userData.blob=null;if(bi!=null){if(st&&st.blobs)K.setBlob(bi,0,-60,0,.01,st);if(QN.bst===st)QN.bfree.push(bi);}   /* ช่องเงาวงกลมคืนเข้ากองของเวที (ใช้ซ้ำ ไม่เพิ่มช่องใหม่) */const N=VCf()&&VCf().nav;if(N&&q.ag)N.drop(q.ag);if(q.mesh&&q.full)q.mesh.geometry=q.full;   /* ร่างเต็มกลับก่อนคืน GPU (บัฟเฟอร์ร่วม) แล้วค่อยทิ้ง index ของร่างไกล */
 try{K.dropChar(q.o,st);}catch(e){}if(q.lod)try{q.lod.dispose();}catch(e){}}
function qDrop(){QN.list.slice().forEach(q=>qKill(QN.st,q));QN.list=[];}
/* เงาวงกลมลูกค้า: จองครั้งเดียวต่อเวที 4 ช่อง (st.blobs มี 16 ช่อง · K.dropChar แค่ซ่อนช่อง ไม่คืน) → หมุนใช้ซ้ำตลอดการเสิร์ฟ */
function qBlob(st){if(QN.bst!==st){QN.bst=st;QN.bfree=[];QN.bn=0;}if(QN.bfree.length)return QN.bfree.pop();if(QN.bn>=4||!K.addBlob)return null;const cap=st.blobs?st.blobs.instanceMatrix.count:16;if(st.blobs&&st.blobs.count>=cap)return null;QN.bn++;return K.addBlob(0,-60,0,.01,st);}
/* ร่างไกลสร้างตอนเครื่องว่าง (ไม่กระตุกตอนเห็นครั้งแรก) */
function qIdle(q){const f=()=>{try{if(QN.list.indexOf(q)>=0)qLod(q);}catch(e){}};if(window.requestIdleCallback)requestIdleCallback(f,{timeout:1500});else setTimeout(f,200);}
/* เสิร์ฟ (op 'run|cook|<เมนู>|<ช่องคิว>|<n>') → ลูกค้าคนนั้นเดินออก · ที่เหลือขยับเข้าคิวตอน sync */
function qServed(i){const c=ctx();if(!c)return;const live=QN.list.filter(q=>q.st!=='out').sort((a,b)=>a.slot-b.slot),q=live[i];if(q){const nd=K.MV&&K.MV.on&&q.o&&q.o.userData.mv;if(q.o)K.once(q.o,nd?'Nod':'Wave','Idle');if(nd){q.srv=1;K.MV.later(q.o,1.3,()=>qLeave(c,q));}else setTimeout(()=>qLeave(c,q),500);}}

/* =================== เก็บเบ็ดราว/ไซ: ปลากระโดดจากจุดในน้ำลงข้องบนท่าน้ำ (ไม่มีเลือด) =================== */
const FX=[];
function fxCollect(slot,res){const c=ctx();if(!c||!c.A.fish||!c.A.fish.lines)return;const A=c.A.fish,wy=A.water.y,src=[];
 const ln=i=>{const l=A.lines[i%A.lines.length];return v3(l.water[0],wy,l.water[1]);},tr=()=>v3(A.trap[0],.05,A.trap[1]);
 const m=/^(line|trap)(\d+)$/.exec(slot||'');if(m)src.push(m[1]==='line'?ln(+m[2]):tr());else if(slot==='all'){src.push(ln(0),ln(2),ln(4));if(A.trap)src.push(tr());}
 if(!src.length)return;let n=0;const g=res&&res.got||{};Object.keys(g).forEach(k=>{n+=+g[k]||0;});n=clamp(n||src.length,1,6);
 const grp=new T.Group();grp.name='jv3fx';c.st.scene.add(grp);const I=inst(grp,16),cr=v3(A.creel[0],.3,A.creel[1]);
 const kd=[];Object.keys(g).forEach(k=>{if(/^fsh_/.test(k))for(let i=0;i<(+g[k]||0);i++)kd.push(k);});   /* GLB1: ชนิดที่จับได้จริง (res.got) */
 FX.push({st:c.st,g:grp,I,t:0,f:Array.from({length:n},(x,k)=>({p:src[k%src.length],d:k*.22,id:kd[k]||FK[k%FK.length]}))});}
function fxTick(rd){for(let j=FX.length-1;j>=0;j--){const F=FX[j],c=ctx();if(!c||c.st!==F.st){fxKill(j);continue;}F.t+=rd;const cr=v3(c.A.fish.creel[0],.32,c.A.fish.creel[1]);F.I.begin();let live=0;
  F.f.forEach((q,k)=>{const u=(F.t-q.d)/.85;if(u<0)return;if(u<1){live=1;const p=q.p.clone().lerp(cr,ez(u));p.y+=Math.sin(PI*u)*1.1;fish(F.I,p,cr.clone().sub(q.p).setY(Math.cos(PI*u)*2),.9,k%2?0x9aa6a8:0xb7b39a,q.id);if(u<.2)splash(F.I,q.p,u*5,.08);}});
  F.I.end();if(!live&&F.t>.3)fxKill(j);}}
function fxKill(j){const F=FX[j];FX.splice(j,1);try{if(F.g.parent)F.g.parent.remove(F.g);K.release(F.g);}catch(e){}}

document.addEventListener('job-done',e=>{try{const d=e.detail||{},op=String(d.op||'');
 if(/^col\|fish\|/.test(op))fxCollect(op.split('|')[2],d.res);
 const m=/^run\|cook\|[^|]*\|(\d+)\|/.exec(op);if(m)qServed(+m[1]);}catch(er){console.warn('jv3 job-done',er);}});

/* =================== ทุกเฟรมของฉากหมู่บ้าน (village.js) =================== */
function frame(rd){const c=ctx();
 if(c){try{qTick(c,rd);fxTick(rd);}catch(e){console.warn('jv3 tick',e);}}
 if(camBack){const cb=camBack;if(!c||c.st!==cb.st||Math.abs(cb.cam.fov-cb.fov)<.05){if(c&&c.st===cb.st){cb.cam.fov=cb.fov;cb.cam.updateProjectionMatrix();}camBack=null;}else{cb.cam.fov+=(cb.fov-cb.cam.fov)*Math.min(1,rd*4);cb.cam.updateProjectionMatrix();}}
 const R=M;if(!R)return false;
 if(!c||c.st!==R.c.st){if(G.JMG&&G.JMG.active&&G.JMG.active())G.JMG.abort('scene');close(R);return false;}
 if(R.bad)return false;
 try{return step(R,rd);}catch(e){console.warn('jv3 frame',e);R.bad=e;try{if(R.restore)R.restore();if(R.P)poseClose(R.P);}catch(er){}return false;}}   /* ภาพพัง → JMG เห็น R.bad แล้วเล่นต่อแบบ 2D · ปิดเมื่อ JMG จบ */
/* ออกจากฉาก: รอบที่เล่นอยู่ = ยกเลิก (h:[]) · ลูกค้า/ปลา = ทิ้ง */
function drop(){if(M){if(G.JMG&&G.JMG.active&&G.JMG.active())G.JMG.abort('scene');close(M);}qDrop();QN.st=null;for(let j=FX.length-1;j>=0;j--)fxKill(j);camBack=null;}

G.JV3={view:vopen,frame,drop,active:()=>!!M,kinds:Object.keys(BUILD),
 stat:()=>({kind:M&&M.kind,t:M?now(M):null,n:M&&M.I?M.I.n:0,err:M&&M.P?{R:M.P.arms.R&&M.P.arms.R.err,L:M.P.arms.L&&M.P.arms.L.err,mx:M.emax||0,at:M.emaxAt}:null,bad:!!(M&&M.bad),
  tb:QN.tb,bn:QN.bn,q:QN.list.map(q=>({name:q.name,st:q.st,slot:q.slot,blob:q.o.userData.blob,lod:!!(q.mesh&&q.lod&&q.mesh.geometry===q.lod),vis:q.o.visible,x:+q.o.position.x.toFixed(2),z:+q.o.position.z.toFixed(2)})),qBusy:QN.busy,fx:FX.length,hid:!!(M&&M.hid)}),
 _open:open,_close:()=>{if(M)close(M);},_qWant:qWant};
})();
