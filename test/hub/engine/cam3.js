/* มุมกล้อง 3 แบบตอนเดิน + ลากนิ้วเดียวเดิน (ทีม CAM3 · 5 ธ.ค. 2026 · เจ้าของสั่ง 09:07 "อยากเข้าไปวิ่งเล่นอยู่ในแผนที่") — K.CAM3
   โหลด: ฉากที่ผู้เล่นเดิน (hub.js village.js farm.js) เรียก G.L.script('engine/cam3.js') คู่กับ collide.js · ไม่อยู่ในโหลดแรก · ฉากเปิด/สร้างตัวละครไม่ใช้
   มุม (จำใน localStorage คีย์ hub.cam): top = มุมสูงเดิมของฉาก (ไฟล์นี้ไม่แตะกล้องเลย) · tps = หลังตัวละครระดับไหล่ · fps = สายตาตัวละคร (ซ่อนตัวผู้เล่น)
   ฉากเรียกทุกเฟรม "หลัง" ตั้งกล้องมุมสูงของตัวเอง:  K.CAM3.frame({st,p,nav,agent,rd,active,stopWalk,onStop,cut,fov}) → true = ไฟล์นี้คุมกล้องเฟรมนี้
   ลาก (tps/fps):  K.CAM3.drag(dx,dy,phase,e) → true = รับไว้แล้ว (ฉากไม่ต้องหมุน/เลื่อนกล้องเดิม)
     ลากขึ้น = เดินหน้า (ลากไกล = วิ่ง) · ซ้าย/ขวา = เลี้ยว (ทั้งตัว §18) · ปล่อย = หยุด · ลากลง = ถอยหลังช้าๆ (กล้องไม่เหวี่ยงกลับ 180° = ไม่เวียนหัว)
     เดินผ่าน N.move ของ K.NAV = ชนสิ่งกีดขวาง/ขอบโลก/น้ำ เหมือนการเดินด้วยการแตะ · แตะพื้น/แตะป้าย = ระบบเดิม (A*) กล้องหมุนตามตัวเอง
   กล้องไม่ทะลุ: เส้นจากไหล่ → กล้อง ตรวจกับรูปทรงชน 2D ของ K.NAV (ข้ามของเล็กกว่า .35 ม. เช่น เสา) → ดึงกล้องเข้าหาตัวทันที ถอยออกช้าๆ · ชิดมาก = ซ่อนตัวผู้เล่น
     fps: กล้องอยู่กลางวงชนของตัวละคร (รัศมี .2) + near .1 → ไม่มองทะลุผนัง
   นุ่ม: ความเร็ว/อัตราเลี้ยวหน่วง · กล้องตามแบบ lerp (rd) · สลับมุม/เข้า-ออก = ผสมท่ากล้อง .5 วิ · fps ส่ายหัวขึ้นลง ≤ 1.2 ซม. ไม่เอียง (prefers-reduced-motion = ไม่ส่าย)
   ข้อความ: ui/strings.js คีย์ cam3.* · ปุ่ม: ui/hud.js (.hcam · data-act="cam3") */
(function(){
'use strict';
if(!window.K||K.CAM3)return;
const T=THREE,G=window.G,KEY='hub.cam',MODES=['top','tps','fps'];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
/* ค่าจูน: back/side/up = ตำแหน่งกล้องจากจุดไหล่ · look = จุดมอง (หน้า, สูงจากไหล่) · ค่าคู่ = [จอแนวตั้ง, จอแนวนอน] (แนวนอนถอย/ก้มมากกว่า ให้เท้าพ้นแถบปุ่มล่าง) */
const CFG={tps:{back:[3.9,4.6],side:.5,up:[.7,.85],ahead:5,lookUp:[-.45,-1.28],fov:[64,52],kYaw:[6.5,3.2],kPos:9},
 fps:{eye:.875,ahead:4,lookUp:-.3,fov:[70,54],kYaw:[14,5],bob:.012},
 walk:1.72,run:3.9,back:.85,turn:2.3,dead:.13,blend:.5,near:.1,rc:.16};
const C=K.CAM3={MODES,CFG,mode:'top',R:null,J:{on:false,x:0,y:0},topHint:null,
 load(){let m=null;try{m=G.S.raw(KEY);}catch(e){}C.mode=MODES.indexOf(m)>=0?m:'top';return C.mode;},
 on(){return C.mode!=='top';},
 live(){return !!(C.R&&!C.R.out);},
 /* v9: is a person or an animal under the finger? (line from the feet to the head on the screen, as wide as the body) */
 figure(x,y){const st=K.st,cam=st&&st.cam;if(!cam)return false;const V=new T.Vector3(),W=new T.Vector3(),f=K.H/2/Math.tan(cam.fov*Math.PI/360),hit=(o,h,r)=>{V.copy(o.position);W.copy(V).applyMatrix4(cam.matrixWorldInverse);if(W.z>-.3)return false;const px=f/-W.z;W.copy(V);W.y+=h;V.project(cam);W.project(cam);const ax=(V.x+1)*K.W/2,ay=(1-V.y)*K.H/2,bx=(W.x+1)*K.W/2-ax,by=(1-W.y)*K.H/2-ay,u=clamp(((x-ax)*bx+(y-ay)*by)/(bx*bx+by*by||1),0,1);return Math.hypot(x-ax-bx*u,y-ay-by*u)<r*px+3;};
  for(const p of K.PPL?K.PPL.live:[])if(p.st===st&&p.s.parent&&p.s.visible&&hit(p.s,(p.s.userData.h||1.6)*.95,.24))return true;
  const S=window.hubAnimals&&hubAnimals.st;if(S&&S.ready&&K.st._anm===S)for(const A of S.V.map(v=>v.A).concat(S.Z)){const z=A.M&&A.M.size;if(z&&A.root.visible&&!A.fl&&hit(A.root,z[1]*A.s*.8,z[2]*A.s*.4))return true;}
  return false;},
 /* v8e: high camera: one finger turns the view (each scene turns its own camera in drag()), a touch walks */
 TO:null,topLive(){const q=C.TO;return !!(q&&q.on&&C.mode==='top'&&performance.now()-q.at<600);},
 /* §23: กำลังเดินด้วยคันบังคับ/คีย์บอร์ดจริง (ความเร็ว/การเลี้ยวหน่วงนุ่มยังไม่ศูนย์) — นิ้วค้างนิ่ง = ไม่นับ */
 driving(){const R=C.R;return !!(R&&!R.out&&R.driving&&(Math.abs(R.v)>.06||Math.abs(R.w)>.03));},
 set(m){if(MODES.indexOf(m)<0)return C.mode;C.mode=m;try{G.S.raw(KEY,m);}catch(e){}C.J.on=false;if(G.HUD&&G.HUD.cam)G.HUD.cam();if(C.topHint!=null)C.hint(C.topHint);return m;},
 cycle(){return C.set(MODES[(MODES.indexOf(C.mode)+1)%MODES.length]);},
 /* คำแนะนำล่างตามมุม: ฉากส่งข้อความของมุมสูงมา · tps/fps ใช้ cam3.hint */
 hint(top){C.topHint=top;const pc=G.PC&&G.PC();G.HUD.hint(C.on()?G.T(pc?'cam3.hintpc':'cam3.hint'):G.T('cam3.hinttop')+(pc?' · '+G.T('cam3.zoomhint'):''));},   /* L6 */
 /* ---------- ลาก = คันบังคับเสมือน (จุดเริ่ม = จุดที่วางนิ้ว) ---------- */
 drag(dx,dy,ph,e){const J=C.J;if(!C.live()){J.on=false;stick(false);return false;}
  if(ph==='start'){J.on=true;J.x=0;J.y=0;}else if(ph==='move'&&J.on){J.x+=dx;J.y+=dy;if(e&&e.clientX!=null)stick(true,e.clientX-J.x,e.clientY-J.y,J.x,J.y);}else if(ph==='end'){J.on=false;stick(false);}
  return true;},
 /* ปล่อยกล้องทันที (ฉากจะเคลื่อนกล้องเอง/ออกจากฉาก) → คืน near/การมองเห็นตัวผู้เล่น · คืนจุดที่กล้องกำลังมอง (ให้ฉากเริ่ม tween ต่อเนื่อง) */
 drop(){if(C.TO)C.TO.on=false;const R=C.R;C.R=null;C.J.on=false;stick(false);if(!R)return null;restore(R);const cam=R.st&&R.st.cam;if(!cam)return null;const d=new T.Vector3();cam.getWorldDirection(d);return cam.position.clone().addScaledVector(d,8);},
 /* ---------- ต่อเฟรม ---------- */
 frame(o){let R=C.R;const st=o.st,p=o.p,want=C.mode!=='top'&&o.active!==false&&!!p&&!!st&&!!st.scene;
  if(R&&R.st!==st){C.drop();R=null;}
  zoomStep(o,want);
  if(C.mode==='top'){C.TO={at:performance.now(),on:o.active!==false&&!!p};if(!pdOn){pdOn=true;pinDrag();}}
  if(!want){if(!R)return false;if(!R.out)outStart(R,o);return outStep(R,o);}
  if(G.app&&G.app.busy){C.J.on=false;for(const k in KD)KD[k]=false;}
  if(!R||R.out||R.mode!==C.mode)R=attach(R,o);
  drive(R,o);pose(R,o);return true;}};
/* ---------- DESK2: คอม — คีย์บอร์ด + ล้อเมาส์ (ไม่แตะการลาก/แตะของมือถือ) ----------
   WASD/ลูกศร เดิน-เลี้ยว (มุม tps/fps · Shift = วิ่ง) · ล้อ = ซูมมุมสูง (fov ÷ z · 0.8–1.8 · หน่วงนุ่ม · รีเซ็ตเมื่อเปลี่ยนฉาก) · C = สลับมุม (เมื่อมีปุ่มกล้องบนจอ)
   ใช้ e.code (ตำแหน่งปุ่มจริง) = ทำงานได้แม้เปิดแป้นไทย · ไม่ดักเมื่อกำลังพิมพ์ในช่อง/มี Ctrl-Alt-Meta · ไม่ทำงานเมื่อมีแผ่นเปิด/ม่าน/เปลี่ยนฉาก */
const KD={f:false,b:false,l:false,r:false,shift:false},KM={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'};
const typing=t=>!!(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)));
const blocked=()=>!!((G.app&&G.app.busy)||(G.sheet&&G.sheet.stack&&G.sheet.stack.length)||(G.curtain&&G.curtain.isOn&&G.curtain.isOn())||document.hidden||document.querySelector('#gacha.on,#screen .h2mgw'));   /* M1: หีบกาชา/มินิเกมทุ่งอยู่นอก G.sheet */
function kbIn(){if(!C.live()||blocked())return null;const f=(KD.f?1:0)-(KD.b?1:0),t=(KD.r?1:0)-(KD.l?1:0);if(!f&&!t)return null;
 return{f:f>0?(KD.shift?1:.6):f<0?-.6:0,t:t*.85};}
const kClear=()=>{for(const k in KD)KD[k]=false;};
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey||typing(e.target))return;
 const m=KM[e.code];
 if(m){if(!C.live()||blocked())return;if(!e.repeat&&G.CW)G.CW.tapShown=false;KD[m]=true;KD.shift=e.shiftKey;e.preventDefault();return;}
 if(e.code==='KeyC'&&!e.repeat){if(blocked()||!document.getElementById('hudCam'))return;C.cycle();e.preventDefault();}
 else if((e.code==='ShiftLeft'||e.code==='ShiftRight')&&(KD.f||KD.b||KD.l||KD.r))KD.shift=true;});
window.addEventListener('keyup',e=>{const m=KM[e.code];if(m)KD[m]=false;if(e.code==='ShiftLeft'||e.code==='ShiftRight'||!e.shiftKey)KD.shift=e.shiftKey;});
window.addEventListener('blur',kClear);document.addEventListener('visibilitychange',()=>{if(document.hidden)kClear();});
/* ซูมมุมสูง */
const ZR=[.8,1.8];let zt=1,zs=1,zst=null,zb=null,zf=null,zat=0;
function zoomStep(o,want){const st=o.st,cam=st&&st.cam;if(!cam)return;
 if(zst!==st){zst=st;zt=zs=1;zb=zf=null;}
 /* ฐาน fov = ที่ฉากตั้ง (ถ้าฉากเขียน fov ใหม่ = cam.fov ไม่เท่าที่เราตั้งไว้) */
 if(zf!=null&&Math.abs(cam.fov-zf)<1e-6){cam.fov=zb;cam.updateProjectionMatrix();}else zb=cam.fov;zf=null;
 const now=performance.now();if(now-zat>1000){zt=zs=1;}      /* M3: ไม่มีเฟรมเกิน 1 วิ (กันเฟรมช้าบนเครื่องอ่อน · ภาพรวมชุมทางใช้เวลา >1 วิ) (ขึ้นภาพรวม/เปลี่ยนมุม) = ล้างซูม ไม่ค้าง/ไม่กระโดด */
 if(want||o.active===false){zt=zs=1;return;}       /* มุม tps/fps หรือฉากไม่ได้คุมกล้องอิสระ = ไม่ซูม */
 if(blocked()){zat=now;return;}   /* L1: มีแผ่น/หน้าต่างเปิด = คืน fov ฐานแต่คงค่าซูมไว้ ปิดแล้วกลับมาซูมเดิม */
 zat=now;zs+=(zt-zs)*Math.min(1,(o.rd||.016)*10);if(Math.abs(zt-zs)<.002)zs=zt;
 if(Math.abs(zs-1)>.002){const f=zb/zs;cam.fov=f;zf=f;cam.updateProjectionMatrix();}}
function wheelSetup(){const el=document.getElementById('gl');if(!el||el._c3w)return;el._c3w=1;
 el.addEventListener('wheel',e=>{if(e.ctrlKey||C.mode!=='top'||performance.now()-zat>1500||blocked())return;e.preventDefault();
  const d=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*400:e.deltaY;zt=clamp(zt*Math.exp(-clamp(d,-240,240)*.0012),ZR[0],ZR[1]);},{passive:false});}
wheelSetup();
/* v9: high camera, two fingers: apart/together = zoom (same limits and same soft follow as the wheel); twisted or slid sideways together they turn the view, after a small dead way. Until all fingers are up nothing counts as a touch or a one-finger turn (C.two) */
const PT=new Map();let P0=null;C.two=false;
(function(){const on=e=>e.pointerType==='touch'&&e.target.closest&&e.target.closest('#gl,#pins'),
  now2=()=>{const [a,b]=[...PT.values()];return {d:Math.max(30,Math.hypot(a.x-b.x,a.y-b.y)),w:Math.atan2(b.y-a.y,b.x-a.x),m:(a.x+b.x)/2};};let last=-1e9;
 window.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;if(e.isPrimary){PT.clear();P0=null;C.two=false;}if(!on(e))return;PT.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(PT.size===2&&C.mode==='top'&&performance.now()-zat<1500&&!blocked()){P0=now2();P0.tw=P0.mx=0;C.two=true;if(G.CW)G.CW.tapShown=false;}},true);
 window.addEventListener('pointermove',e=>{const q=PT.get(e.pointerId);if(!q)return;q.x=e.clientX;q.y=e.clientY;if(!P0||PT.size!==2||C.mode!=='top'||blocked())return;
  const n=now2(),dw=wrap(n.w-P0.w),dm=n.m-P0.m;zt=clamp(zt*n.d/P0.d,ZR[0],ZR[1]);let dx=0;if(Math.abs(P0.tw)>.26)dx-=dw/.006;else P0.tw+=dw;if(Math.abs(P0.mx)>24)dx+=dm;else P0.mx+=dm;P0.d=n.d;P0.w=n.w;P0.m=n.m;
  const c=G.SC&&G.app&&!G.app.busy&&G.SC[G.app.state];if(dx&&c&&c.drag)c.drag(dx,0,'move',e);},true);
 const up=e=>{if(!PT.delete(e.pointerId))return;if(PT.size<2)P0=null;if(C.two)last=performance.now();};window.addEventListener('pointerup',up,true);window.addEventListener('pointercancel',up,true);
 window.addEventListener('click',e=>{if(performance.now()-last<400&&e.target.closest&&e.target.closest('#gl,#pins')){e.stopPropagation();e.preventDefault();}},true);})();
/* ---------- จุดบอกคันบังคับ (DOM เล็ก ไม่รับการแตะ · เห็นเฉพาะตอนลาก) ---------- */
let SE=null;
function stick(on,ox,oy,jx,jy){if(!on){if(SE)SE.style.display='none';return;}
 if(!SE){const u=document.getElementById('ui');if(!u)return;SE=document.createElement('div');SE.id='c3stick';SE.innerHTML='<i></i>';u.appendChild(SE);}
 const r=jr(),L=Math.hypot(jx,jy)||1,k=Math.min(1,r/L);SE.style.display='block';SE.style.transform='translate('+(ox-r).toFixed(0)+'px,'+(oy-r).toFixed(0)+'px)';SE.style.width=SE.style.height=(r*2).toFixed(0)+'px';
 SE.firstChild.style.transform='translate('+(jx*k).toFixed(0)+'px,'+(jy*k).toFixed(0)+'px)';}
const jr=()=>clamp(Math.min(K.W,K.H)*.2,60,104);
/* มุมต่ำ = หมุดมากองกลางจอตรงที่นิ้วลาก → เริ่มลากบนหมุดก็เดินได้ (ลากเกิน 8px = ลากเดิน ไม่นับเป็นแตะหมุด · แตะเฉยๆ = หมุดทำงานเหมือนเดิม) */
let pdOn=false;
function pinDrag(){const F=(x,y,ph,e)=>{if(C.live())C.drag(x,y,ph,e);else{const c=G.SC&&G.app&&G.SC[G.app.state];if(c&&c.drag)c.drag(x,y,ph,e);}};   /* v8e: a finger that starts on a pin turns the high camera as well */const L=document.getElementById('pins');if(!L||L._c3)return;L._c3=1;let d=null,no=0;
 L.addEventListener('pointerdown',e=>{if(!C.live()&&!C.topLive()||d)return;d={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,drag:false};});
 window.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;if(C.two){d.lx=e.clientX;d.ly=e.clientY;return;}if(!d.drag&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>8){d.drag=true;if(G.CW)G.CW.tapShown=false;F(0,0,'start',e);}
  if(d.drag){F(e.clientX-d.lx,e.clientY-d.ly,'move',e);d.lx=e.clientX;d.ly=e.clientY;}});
 const up=e=>{if(!d||e.pointerId!==d.id)return;if(d.drag){F(0,0,'end',e);no=performance.now();}d=null;};
 window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
 const rs=()=>{if(d&&d.drag)C.drag(0,0,'end');d=null;};window.addEventListener('blur',rs);document.addEventListener('visibilitychange',()=>{if(document.hidden)rs();});   /* FIX31: ค่า d ไม่ค้างเมื่อหลุดโฟกัส */
 L.addEventListener('click',e=>{if(performance.now()-no<400){e.stopPropagation();e.preventDefault();}},true);}
/* ---------- เข้า/ออก ---------- */
const TQ=new T.Quaternion();
function restore(R){const st=R.st,cam=st&&st.cam;if(R.p){R.p.visible=true;tsReset(R.p);}if(cam&&R.near0!=null&&cam.near!==R.near0){cam.near=R.near0;cam.updateProjectionMatrix();}}
function attach(old,o){const cam=o.st.cam,p=o.p;if(old&&old.p&&old.p!==p)old.p.visible=true;
 const R={st:o.st,p,mode:C.mode,out:null,near0:old?old.near0:cam.near,fov0:old?old.fov0:cam.fov,sp:(old?old.lp:cam.position).clone(),sq:(old?old.lq:cam.quaternion).clone(),sf:old?old.lf:cam.fov,bt:0,lf:old?old.lf:cam.fov,
  yaw:old&&!old.out?old.yaw:p.rotation.y,dist:old&&!old.out?old.dist:1,pos:null,v:0,w:0,driving:false,run:false,ph:0,tp:new T.Vector3(),tq:new T.Quaternion(),tf:cam.fov,lp:(old?old.lp:cam.position).clone(),lq:(old?old.lq:cam.quaternion).clone()};
 if(cam.near!==CFG.near){cam.near=CFG.near;cam.updateProjectionMatrix();}pinDrag();C.R=R;return R;}
function outStart(R,o){const cam=R.st.cam;endDrive(R,o,true);R.out={t:0,sp:R.lp.clone(),sq:R.lq.clone(),sf:R.lf};restore(R);C.J.on=false;stick(false);}
/* ออก: ผสมจากท่าล่าสุดของ cam3 ไปหาท่าที่ฉากตั้งไว้ในเฟรมนี้ (.5 วิ) */
function outStep(R,o){const cam=R.st.cam,O=R.out;O.t+=o.rd;const e=ease(Math.min(1,O.t/CFG.blend)),f1=o.fov||R.fov0;
 cam.position.lerpVectors(O.sp,cam.position,e);TQ.copy(cam.quaternion);cam.quaternion.slerpQuaternions(O.sq,TQ,e);const f=mix(O.sf,f1,e);if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix();}
 cam.updateMatrixWorld();R.lp.copy(cam.position);R.lq.copy(cam.quaternion);R.lf=cam.fov; if(e>=1){C.R=null;}return true;}
/* ---------- ท่าเดิน/วิ่งตามความเร็ว (คลิปเดิม Walk · Run) ---------- */
function anim(p,name,ts){if(p.userData.actName!==name)K.play(p,name,.18);const a=p.userData.act;if(a&&a.timeScale!==ts)a.timeScale=ts;}
function tsReset(p){const u=p.userData;if(!u||!u.mx||!u.clips)return;['Walk','Run'].forEach(n=>{const c=u.clips.find(a=>a.name===n);if(c)u.mx.clipAction(c).timeScale=1;});}
function endDrive(R,o,quiet){if(!R.driving)return;R.driving=false;R.v=0;R.w=0;R.run=false;const p=R.p;tsReset(p);if(p.userData.actName==='Walk'||p.userData.actName==='Run')K.play(p,'Idle',.2);if(!quiet&&o.onStop)o.onStop();}
/* ---------- ลากเดิน ---------- */
function drive(R,o){const J=C.J,p=R.p,rd=o.rd;let vT=0,wT=0;const kb=J.on?null:kbIn(),ON=J.on||!!kb;   /* DESK2: คีย์บอร์ด WASD/ลูกศร = คันบังคับเสมือนอีกทาง (ลากเมาส์ชนะถ้าลากอยู่) */
 if(ON){const r=jr(),dz=CFG.dead,ax=v=>{const a=Math.abs(v);return a<dz?0:Math.sign(v)*Math.min(1,(a-dz)/(1-dz));},f=J.on?ax(-J.y/r):kb.f,t=J.on?ax(J.x/r):kb.t;
  vT=f>0?(f<=.6?mix(.9,CFG.walk,f/.6):(f<.72?CFG.walk:mix(2.9,CFG.run,(f-.72)/.28))):f<0?-CFG.back*Math.min(1,-f/.6):0;
  wT=Math.sign(t)*(.35*Math.abs(t)+.65*t*t)*CFG.turn*(R.mode==='fps'?.85:1);}
 R.v+=(vT-R.v)*Math.min(1,rd*(ON?7:14));R.w+=(wT-R.w)*Math.min(1,rd*(ON?9:16));
 const mv=Math.abs(R.v)>.06||Math.abs(R.w)>.03;
 if(ON&&(mv||R.driving)){if(!R.driving){R.driving=true;if(o.stopWalk)o.stopWalk();if(o.agent&&o.agent.path&&o.nav)o.nav.stop(o.agent);}}
 if(!R.driving)return;
 if(!ON&&!mv){endDrive(R,o);return;}
 p.rotation.y=wrap(p.rotation.y-R.w*rd);
 const s=R.v*rd,dx=Math.sin(p.rotation.y)*s,dzz=Math.cos(p.rotation.y)*s;let moved=0;
 if(Math.abs(s)>1e-5){if(o.nav&&o.agent&&o.nav.ready&&!o.agent.anchored)moved=o.nav.move(o.agent,dx,dzz);
  else if(!o.nav){const x=p.position.x+dx,z=p.position.z+dzz;if(!o.ok||o.ok(x,z)){p.position.x=x;p.position.z=z;moved=Math.abs(s);if(o.onMove)o.onMove();}}}
 R.moved=moved;let av=Math.abs(R.v);
 /* FIX31: ติดชน (ความเร็วจริงแทบศูนย์) → ท่ายืน/เดินช้า ไม่วิ่งอยู่กับที่ · วัดความเร็วจริงแบบหน่วงนุ่ม + กันกระตุก (เข้า idle < .1 · กลับเดิน > .22) */
 if(Math.abs(s)>1e-5){const sp=moved/Math.max(rd,1e-3);R.as=R.as==null?sp:R.as+(sp-R.as)*Math.min(1,rd*8);}else R.as=R.as==null?0:R.as*.9;
 if(av>.06){const ev=R.as*1.1+.04;if(ev<av)av=ev;if(R.stk?av<.22:av<.1){R.stk=1;av=0;}else R.stk=0;}else R.stk=0;
 if(R.v<-.06&&av>0)anim(p,'Walk',-clamp(av/CFG.back,.5,1)*.8);
 else if(av>.06){if(!R.run&&av>2.45)R.run=true;else if(R.run&&av<2.1)R.run=false;if(R.run)anim(p,'Run',clamp(av/CFG.run,.7,1.05));else anim(p,'Walk',clamp(av/CFG.walk,.55,1.25));}
 else anim(p,'Idle',1);
 R.ph+=rd*Math.PI*2*1.9*(av/CFG.walk);}
/* ---------- กล้องไม่ทะลุ: ระยะถึงรูปทรงชน (ข้ามของเล็ก) + เดินตามเส้นไหล่ → กล้อง ---------- */
/* v10: beds, jars, low fences and so on: lower than 1.3, the camera looks over them */
const LOW=/^(bed|paddy|water_can|weir|compost_pit|basket|basket_fruit|crate|crate_fruit|sack|jar|fence_bamboo|coop|dry_table|rock_b|cabbage|kratip|bucket|mk_mat|mk_sack|mk_bsk|mk_jar|jb_fish|jb_bench|jb_bike|bicycle|bench|krae|boat_row|sheaf)$/;
function sdBig(N,x,z,R){const hx=N.hx,i0=Math.max(0,Math.floor(x-R-N.x0)),i1=Math.min(hx-1,Math.floor(x+R-N.x0)),j0=Math.max(0,Math.floor(z-R-N.z0)),j1=Math.min(N.hz-1,Math.floor(z+R-N.z0)),S=N.shapes,sd=K.NAV.sd;let best=R;
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const L=N.hash[j*hx+i];if(!L)continue;for(let m=0;m<L.length;m++){const s=S[L[m]];if(!s)continue;
   if(s._lo==null)s._lo=LOW.test(s.tag||'')?1:0;if(s._lo||Math.max(s.x1-s.x0,s.z1-s.z0)<.35)continue;if(x<s.x0-best||x>s.x1+best||z<s.z0-best||z>s.z1+best)continue;const d=sd(s,x,z,null);if(d<best)best=d;}}
 return best;}
function freeFrac(N,ax,az,bx,bz,r){if(!N||!N.ready||!N.hash)return 1;const L=Math.hypot(bx-ax,bz-az);if(L<1e-4)return 1;
 /* ตัวละครถูกวาง/ดันมาชิดของจนช่องว่าง < r (เช่น วาร์ปลงจุด) → ใช้ช่องว่างที่มีอยู่ ไม่งั้นได้ 0 ทุกทิศ กล้องจมตัว */
 const d0=sdBig(N,ax,az,r+.7);if(d0<r)r=Math.max(.03,d0-.01);const ux=(bx-ax)/L,uz=(bz-az)/L;let t=0,safe=0;
 for(let g=0;g<80;g++){const d=sdBig(N,ax+ux*t,az+uz*t,r+.7);if(d<r)break;safe=t;if(t>=L)break;t=Math.min(L,t+Math.max(.04,d-r));}
 return safe/L;}
C.freeFrac=freeFrac;C.sdBig=sdBig;
/* FIX31: แตะเดินแล้วชนของ/NPC (ติด) → ท่ายืนอย่างนุ่ม แล้วกลับท่าเดินเมื่อขยับได้อีก · ฉากเรียกทุกเฟรมหลัง nav.update ขณะ walking · walking=false ล้างสถานะ */
C.walkAnim=function(p,rd,walking){const u=p.userData;if(!walking){u._wa=null;return;}const x=p.position.x,z=p.position.z,y=p.rotation.y;let w=u._wa;if(!w){u._wa=w={x,z,y,s:2.3,t:0,idle:false};return;}
 const dt=Math.max(rd,1e-3),sp=Math.hypot(x-w.x,z-w.z)/dt+Math.abs(wrap(y-w.y))/dt*.4;w.x=x;w.z=z;w.y=y;w.s+=(sp-w.s)*Math.min(1,rd*8);
 if(!w.idle){if(w.s<.12){w.t+=rd;if(w.t>.25){w.idle=true;K.play(p,'Idle',.3);}}else w.t=0;}
 else if(w.s>.35){w.idle=false;w.t=0;K.play(p,'Walk',.25);}};
/* ---------- ท่ากล้อง ---------- */
const CO=[0,.35,-.35,.7,-.7,1.05,-1.05],V=()=>new T.Vector3(),tP=V(),tL=V(),UP=new T.Vector3(0,1,0),M4=new T.Matrix4();
const RM=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
function pose(R,o){const cam=R.st.cam,p=R.p,rd=o.rd,m=R.mode,c=CFG[m],asp=K.W/K.H,la=clamp((asp-.8)/.5,0,1),h=p.userData.h||1.85,pp=p.position;
 R.yaw+=wrap(p.rotation.y-R.yaw)*Math.min(1,rd*c.kYaw[R.driving?0:1]);
 /* tps ชิดของ: หมุนกล้องอ้อมไปฝั่งที่โล่ง (R.co ≤ 60°) แทนการดึงชิดตัวจนต้องซ่อนผู้เล่น · โล่งแล้วกลับหลังตัวช้าๆ */
 let back=0;if(m==='tps'){back=mix(c.back[0],c.back[1],la);R.co=R.co||0;const ff=a=>{const fx=Math.sin(a),fz=Math.cos(a);return freeFrac(o.nav,pp.x,pp.z,pp.x-fx*back-fz*c.side,pp.z-fz*back+fx*c.side,CFG.rc);};
  let goal=0;if(ff(R.yaw)<.999){let bs=-9;for(const q of CO){const sc=ff(R.yaw+q)-Math.abs(q)*.22-Math.abs(q-R.co)*.12;if(sc>bs){bs=sc;goal=q;}}}
  const fc=goal||R.co?ff(R.yaw+R.co):1;R.co+=(goal-R.co)*Math.min(1,rd*(goal?3+9*(1-fc):1.4));if(Math.abs(R.co)<1e-3)R.co=0;}
 let cy=R.yaw+(R.co&&m==='tps'?R.co:0);if(m==='tps'){if(R.cl!=null){const q=wrap(cy-R.cl),w=4.4*rd;if(Math.abs(q)>w)cy=R.cl+Math.sign(q)*w;}R.cl=cy;}else R.cl=null;   /* v10: the view turns at most 4.2 degrees in a sixtieth of a second, also when it goes round a corner */
 const fx=Math.sin(cy),fz=Math.cos(cy),rx=-fz,rz=fx;   /* หน้า · ขวา (ขวามือของตัวละคร = -X เมื่อหัน +Z) */
 let hide=false;
 if(m==='tps'){const sy=pp.y+h*.78,tx=pp.x-fx*back+rx*c.side,tz=pp.z-fz*back+rz*c.side;
  const f=freeFrac(o.nav,pp.x,pp.z,tx,tz,CFG.rc);
  /* v10: where he will be in .3 s, with a little more room: so it begins to come in before the corner is there */
  const dt=Math.max(rd,1e-3);if(R.px==null){R.px=pp.x;R.pz=pp.z;R.vx=R.vz=0;}const kv=Math.min(1,rd*8);R.vx+=(clamp((pp.x-R.px)/dt,-5,5)-R.vx)*kv;R.vz+=(clamp((pp.z-R.pz)/dt,-5,5)-R.vz)*kv;R.px=pp.x;R.pz=pp.z;
  const ax=pp.x+R.vx*.3,az=pp.z+R.vz*.3,ay=cy+wrap(p.rotation.y-R.yaw)*.6,afx=Math.sin(ay),afz=Math.cos(ay),g=Math.min(f,freeFrac(o.nav,ax,az,ax-afx*back-afz*c.side,az-afz*back+afx*c.side,CFG.rc+.1));
  if(g<R.dist-.02)R.hold=.9;else if(R.hold>0)R.hold-=rd;
  if(f<R.dist)R.dist=Math.max(f,R.dist-rd*(4+6*(R.dist-f)));else if(g<R.dist)R.dist+=(g-R.dist)*Math.min(1,rd*5);else if(!(R.hold>0)&&(g-R.dist>.05||g>.995))R.dist+=Math.min((g-R.dist)*rd*1.8,rd*.45);const k=R.dist;
  tP.set(pp.x+(tx-pp.x)*k,sy+mix(c.up[0],c.up[1],la)+(1-k)*.35,pp.z+(tz-pp.z)*k);
  const p0=R.pos&&R.pos.clone();if(R.pos)R.pos.lerp(tP,Math.min(1,rd*c.kPos));else R.pos=tP.clone();
  /* หน่วงตำแหน่งแล้วต้องไม่หลุดเข้าไปในของ/หลังของ: เส้นไหล่ → จุดที่หน่วง ต้องโล่ง ไม่งั้นใช้จุดบนเส้นที่ตรวจแล้ว */
  if(freeFrac(o.nav,pp.x,pp.z,R.pos.x,R.pos.z,CFG.rc-.02)<1){if(p0)R.pos.copy(p0).lerp(tP,Math.min(1,rd*20));else R.pos.copy(tP);}
  if(p0){const q=R.pos.distanceTo(p0),m=rd*17;if(q>m)R.pos.lerpVectors(p0,R.pos,m/q);}   /* v10: never more than 17 u a second: no leap */
  tP.copy(R.pos);tL.set(pp.x+fx*c.ahead+rx*c.side*.5,sy+mix(c.lookUp[0],c.lookUp[1],la)+(1-k)*.3,pp.z+fz*c.ahead+rz*c.side*.5);hide=k*back<.95;
  if(o.cut)K.cut.set({c:[pp.x,sy,pp.z],r:.5,near:.8,end:.94,on:1,veg:0,y:.32,min:0});}
 else{const ey=pp.y+h*c.eye,bob=RM&&RM.matches?0:Math.sin(R.ph)*c.bob*Math.min(1,Math.abs(R.v)/CFG.walk);
  tP.set(pp.x,ey+bob,pp.z);tL.set(pp.x+fx*c.ahead,ey+c.lookUp,pp.z+fz*c.ahead);R.pos=tP.clone();R.dist=1;if(o.cut)K.cut.off();}
 /* พื้น: กล้องไม่จมดิน */
 if(o.hf){const gy=o.hf(tP.x,tP.z)+.3;if(tP.y<gy)tP.y=gy;}
 M4.lookAt(tP,tL,UP);R.tq.setFromRotationMatrix(M4);R.tp.copy(tP);R.tf=mix(c.fov[0],c.fov[1],la);
 R.bt+=rd;const e=ease(Math.min(1,R.bt/CFG.blend));
 if(e<1){cam.position.lerpVectors(R.sp,R.tp,e);cam.quaternion.slerpQuaternions(R.sq,R.tq,e);}else{cam.position.copy(R.tp);cam.quaternion.copy(R.tq);}
 const f=mix(R.sf,R.tf,e);if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix();}
 R.lp.copy(cam.position);R.lq.copy(cam.quaternion);R.lf=cam.fov;cam.updateMatrixWorld();   /* FIX31: ฉากตั้งกล้องมุมสูงก่อน cam3 ทับ → เมทริกซ์ค้างเป็นมุมสูง = K.proj (หมุด/ป้าย) ผิดตำแหน่งในมุม tps/fps · อัปเดตทันทีหลังวางท่าสุดท้าย */
 const vis=!(m==='fps'?e>.55:hide);if(p.visible!==vis)p.visible=vis;}
C.load();
G.UIACT=G.UIACT||{};G.UIACT.cam3=()=>{C.cycle();if(G.A&&G.A.buzz)G.A.buzz(8);};
window.addEventListener('blur',()=>{C.J.on=false;stick(false);});
/* เปลี่ยนภาษากลางฉาก: HUD เขียนคำแนะนำเดิมซ้ำ (ภาษาเก่า) → เขียนคำแนะนำของมุมลากเดินใหม่ตามภาษา */
document.addEventListener('h1-lang',()=>{if(C.R&&C.on()&&C.topHint!=null)C.hint(C.topHint);});
})();
