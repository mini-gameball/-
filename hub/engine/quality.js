/* ระบบคุณภาพ (K.Q) — three r187 · CONTRACT §5 + §15 + §16
   ค่าตั้ง 2 ตัว (core/mgb_res.js): 'mgb.res' = ความละเอียด auto|hd|fhd · 'mgb.q' = ระดับภาพ auto|high|mid|low
   ระดับ (งบต่อเฟรม §15):
     high  หลังภาพ: EffectComposer (MSAA 4 HalfFloat) + bloom แบบ threshold (เฉพาะของสว่างเกิน ~1 เช่น โคม หน้าต่าง ไฟหน้ารถไฟ) + OutputPass (tone map + sRGB)
           เงา PCF นุ่ม 2048 (radius 3) · เอฟเฟกต์ฉากครบ · ของที่ติด userData.q='high' แสดง · ≤250 draw · ≤700k สามเหลี่ยม
     mid   เรนเดอร์ตรง (tone map ในวัสดุ + MSAA ของ context) · เงา PCF 1024 · เอฟเฟกต์ครบ · ≤160 draw · ≤400k
     low   เรนเดอร์ตรง · เงา Basic 1024 เรนเดอร์ครั้งเดียว (= bake) + เงาวงกลมใต้ตัวละคร · ปิดเอฟเฟกต์ฉาก (Points/billboard/userData.fx) · ≤120 draw · ≤260k
   auto (mgb.q='auto'): เริ่มที่ MGB_RES.autoTier() แล้วตรวจ GPU (ไม่มี half-float/MSAA → ไม่ใช้หลังภาพ) · วัด fps ทุก 2 วิ
     <30 → ลด 1 ขั้นตามบันได LADDER (เอฟเฟกต์ → เงา → ความละเอียด 720) · >50 ต่อเนื่อง 10 วิ → ขยับกลับ (ไม่เกินระดับเริ่ม)
   ระดับคงที่ (high/mid/low): ไม่ลดเอง · ความละเอียดตาม mgb.res (auto = 1080 เส้น)
   tone mapping เดียวกันทุกระดับ (สีไม่กระโดดเมื่อเปลี่ยนระดับ) · ฉากที่ต้องการล็อก (ถ่ายภาพทดสอบ) ตั้ง K.Q.lock=true */
(function(){
const K=window.K,M=window.MGB_RES,T=THREE,C=window.H1_CFG||{};
const TIER={
 high:{i:0,post:true,shType:T.PCFShadowMap,shMap:2048,shRad:3,fx:true,calls:250,tris:700000},
 mid:{i:1,post:false,shType:T.PCFShadowMap,shMap:1024,shRad:1,fx:true,calls:160,tris:400000},
 low:{i:2,post:false,shType:T.BasicShadowMap,shMap:1024,shRad:0,fx:false,calls:120,tris:260000}};
/* บันไดลดของ auto: [ระดับ, เงาเปิด, ความละเอียดต่ำ(720)] */
const LADDER=[['high',1,0],['mid',1,0],['low',1,0],['low',0,0],['low',0,1]];
const P={c:null,loading:false,ok:null};
const FT={acc:0,n:0,good:0};                                     /* หน้าต่างวัด fps 2 วิ (เดิมเป็นตัวแปรในปิดล้อม → ค้างค่าจากเฟรมจริงข้ามการทดสอบ) */                         /* หลังภาพ (สร้างเมื่อใช้ระดับสูงครั้งแรก) */
const Q=K.Q={shk:1,TIER,LADDER,mode:M.get(),q:M.quality(),lvl:0,start:0,lock:false,fpsAvg:60,gpu:null,
 tier(){return Q.q=='auto'?LADDER[Q.lvl][0]:Q.q;},
 T(){return TIER[Q.tier()];},
 fx(){return Q.T().fx;},
 shadow(){return Q.q=='auto'?!!LADDER[Q.lvl][1]:true;},
 post(){return Q.T().post&&Q.postOk();},
 lowRes(){return Q.q=='auto'&&!!LADDER[Q.lvl][2];},
 pr(){return M.pixelRatio(Q.mode,{cssW:K.W,cssH:K.H,autoLow:Q.mode=='auto'&&Q.lowRes()});},
 budget(){const t=Q.T();return {calls:t.calls,tris:t.tris};},
 /* ความละเอียด (หน้าตั้งค่าเดิม 'res:') */
 set(m){Q.mode=M.set(m);Q.apply();return Q.info();},
 /* ระดับภาพ ('q:') */
 setQ(q){Q.q=M.setQuality(q);Q.restart();return Q.info();},
 restart(){Q.start=Q.q=='auto'?Math.max(LADDER.findIndex(l=>l[0]==Q.autoTier()),0):0;Q.lvl=Q.start;Q.fpsReset();Q.apply();},
 /* ล้างหน้าต่างวัด fps (เริ่มนับใหม่) — เรียกเมื่อเปลี่ยนระดับ: เฟรมก่อนเปลี่ยน (และเฟรมกระตุกตอนคอมไพล์ shader ใหม่) ไม่ปนกับการวัดรอบถัดไป */
 fpsReset(){FT.acc=0;FT.n=0;FT.good=0;},
 /* ระดับเริ่มของเครื่องนี้ = ค่าเดาจาก RAM/CPU แล้วกดลงถ้า GPU ไม่พร้อม */
 autoTier(){let t=M.autoTier();if(t=='high'&&!Q.postOk())t='mid';const g=Q.gpu;if(g&&g.weak&&t!='low')t=TIER[t].i<1?'mid':t;return t;},
 /* GPU ทำหลังภาพได้ไหม: WebGL2 + render target แบบ half-float + MSAA */
 postOk(){if(P.ok!=null)return P.ok;const r=K.r;if(!r)return false;const gl=r.getContext(),ex=r.extensions;
  P.ok=!!(ex.has('EXT_color_buffer_half_float')||ex.has('EXT_color_buffer_float'));return P.ok;},
 probe(){const r=K.r;if(!r)return;const gl=r.getContext();let name='';try{const d=gl.getExtension('WEBGL_debug_renderer_info');name=d?gl.getParameter(d.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);}catch(e){}
  const ms=gl.getParameter(gl.MAX_SAMPLES)||0;Q.gpu={name:String(name).slice(0,80),samples:ms,weak:/Mali-(4|T[67])|Adreno \(TM\) [345]\d\d|PowerVR SGX|SwiftShader/i.test(name)||ms<4};},
 apply(){const r=K.r;if(!r)return;const t=Q.T(),fx=t.fx,sh=Q.shadow(),ti=t.i;
  if(t.post&&Q.postOk()&&!T.EffectComposer)Q.loadPost();
  Q.ver++;Q.vis(K.st);
  let recompile=false;
  if(r.shadowMap.enabled!=sh){r.shadowMap.enabled=sh;recompile=true;}
  if(r.shadowMap.type!==t.shType){r.shadowMap.type=t.shType;recompile=true;}
  /* ตราชนิดเงา (shk) ต่อวัสดุ: วัสดุที่ไม่ได้อยู่ในฉากตอน apply (สัตว์/ของสตรีมเข้ามา/ที่ซ่อนอยู่) หรือยังใช้โปรแกรมเก่า จะถูก needsUpdate ตอนถูกวาดครั้งแรกหลังชนิดเงาเปลี่ยน
     (ไม่งั้นโปรแกรม sampler2DShadow/sampler2D เก่าชนกับแผนที่เงาใหม่ = GL_INVALID_OPERATION 1 เฟรม หลัง auto ลดระดับ PCF→Basic) */
  if(recompile)Q.shk++;
  /* วัสดุคอมไพล์ตามชนิดเงา → เวทีที่เก็บไว้ (ฮับ) ซึ่งคอมไพล์ด้วยชนิดเก่า ต้องคอมไพล์ใหม่ตอนกลับมาใช้ด้วย (จำคีย์ต่อเวที) */
  const shKey=r.shadowMap.enabled+'|'+r.shadowMap.type,st=K.st;
  if(st&&st.scene&&st._shKey!==shKey){if(st._shKey!=null||recompile)st.scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true);});st._shKey=shKey;}
  /* แผนที่เงาสร้างใหม่เมื่อขนาดหรือชนิดเปลี่ยน (r187: PCF = depth texture + sampler2DShadow · Basic = ไม่เปรียบเทียบ → ใช้ของเดิมข้ามชนิด = GL_INVALID_OPERATION "Mismatch between texture format and sampler type") */
  const sun=K.sun;if(sun&&sun.castShadow){const s=sun.shadow;if(s.mapSize.x!==t.shMap||s._qk!==shKey){s.mapSize.set(t.shMap,t.shMap);if(s.map){s.map.dispose();s.map=null;}}s._qk=shKey;s.radius=t.shRad;}
  r.shadowMap.needsUpdate=true;
  const pr=Q.pr();if(Math.abs(r.getPixelRatio()-pr)>.001){r.setPixelRatio(pr);r.setSize(K.W,K.H,false);}
  if(P.c)Q.postSize();},
 /* การมองเห็นตามระดับ: userData.q ('high'|'mid' = แสดงตั้งแต่ระดับนั้นขึ้นไป) · เอฟเฟกต์ฉาก (Points, billboard bb0/bb1, userData.fx) ตาม fx
    K.loop เรียก sync ทุกเฟรม → ทำงานจริงเฉพาะเมื่อระดับเปลี่ยนหรือมีของเพิ่มเข้าฉาก (ฉากสร้างเสร็จ/ตัวละครสตรีมเข้ามา) */
 ver:0,
 vis(st){if(!st||!st.scene)return;const t=Q.T(),fx=t.fx,ti=t.i;st._qv=Q.ver;st._qc=st.scene.children.length;
  st.scene.traverse(o=>{const u=o.userData;
   if(u.q){o.visible=ti<=TIER[u.q].i;return;}
   if(o.isPoints||o.isLineSegments&&u.fx||o.name=='bb0'||o.name=='bb1'||u.fx)o.visible=fx;});},
 sync(st){if(st&&st.scene&&(st._qv!==Q.ver||st._qc!==st.scene.children.length))Q.vis(st);},
 /* ---------- หลังภาพ (ระดับสูง) ---------- */
 loadPost(){if(P.loading||T.EffectComposer||!C.post||!window.G||!G.L)return;P.loading=true;
  G.L.script(C.post).then(()=>{P.loading=false;Q.apply();}).catch(e=>{P.loading=false;P.ok=false;console.warn('post',e&&e.message);Q.apply();});},
 postMake(){if(P.c)return P.c;if(!T.EffectComposer||!Q.postOk())return null;const r=K.r,gl=r.getContext();
  /* MSAA 4 · บัฟเฟอร์ใหญ่ (>1.6 ล้านพิกเซล เช่น FHD บนจอ dpr 3) ใช้ 2 — ประหยัดหน่วยความจำ/แบนด์วิดท์ resolve บนมือถือ */
  const px=K.W*K.H*r.getPixelRatio()*r.getPixelRatio(),rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:Math.min(px>1.6e6?2:4,gl.getParameter(gl.MAX_SAMPLES)||0)});
  const c=new T.EffectComposer(r,rt),rp=new T.RenderPass(K.scene,K.cam),bl=new T.UnrealBloomPass(new T.Vector2(256,256),.3,.4,.9);
  const rr=rp.render.bind(rp);rp.render=function(){rr.apply(null,arguments);K.last.scene=r.info.render.calls;};   /* นับ draw call ของฉากแยกจากหลังภาพ */
  c.addPass(rp);c.addPass(bl);c.addPass(new T.OutputPass());P.c=c;P.rp=rp;P.bl=bl;Q.postSize();return c;},
 postSize(){if(!P.c)return;P.c.setPixelRatio(K.r.getPixelRatio());P.c.setSize(K.W,K.H);},
 /* bloom ต่อเวที: st.o.bloom = {s:แรง, r:รัศมี, t:threshold} · ค่าเริ่ม กลางวันเบา กลางคืนชัด */
 /* threshold เป็นความสว่าง HDR ก่อน tone map: กลางวันพื้นผิวขาวโดนแดด ≈1.5–2 → ตั้ง 2.0 ให้เรืองเฉพาะของเปล่งแสงจริง · กลางคืนพื้นมืด → 0.9 */
 bloomOf(st){const b=st&&st.o&&st.o.bloom||{},n=st&&st.night;return {s:b.s!=null?b.s:n?.6:.4,r:b.r!=null?b.r:n?.55:.5,t:b.t!=null?b.t:n?.9:2.0};},
 /* ระดับ LOD ของงานโมเดล (K.lodWatch2 ของ P3): 0 เต็ม · 1 กลาง · 2 ต่ำ · 3 ปิดของประกอบ */
 lod(){return Q.q=='auto'?[0,1,2,2,3][Q.lvl]:Q.T().i;},
 render(scene,cam){const r=K.r;Q.sync(K.st);Q.camTrack(cam);
  if(Q.post()){const c=Q.postMake();if(c){P.rp.scene=scene;P.rp.camera=cam;const b=Q.bloomOf(K.st);P.bl.strength=b.s;P.bl.radius=b.r;P.bl.threshold=b.t;K.U.uLin.value=1;c.render();return;}}
  K.U.uLin.value=0;r.render(scene,cam);K.last.scene=r.info.render.calls;},
 preview(m){return M.buffer(m,{cssW:K.W,cssH:K.H});},
 info(){const pr=K.r?K.r.getPixelRatio():1,t=Q.T();return {mode:Q.mode,q:Q.q,tier:Q.tier(),lvl:Q.lvl,pr:+pr.toFixed(2),w:Math.round(K.W*pr),h:Math.round(K.H*pr),fx:t.fx,shadow:Q.shadow(),shMap:Q.shadow()?t.shMap:0,lowRes:Q.lowRes(),lod:Q.lod(),post:Q.post()&&!!P.c,budget:Q.budget(),fps:Math.round(Q.fpsAvg),gpu:Q.gpu};},
 tick(d){if(d>1)return;FT.acc+=d;FT.n++;if(FT.acc<2)return;const fps=FT.n/FT.acc;Q.fpsAvg=fps;FT.acc=0;FT.n=0;if(Q.q!='auto'||Q.lock)return;
  const last=Q.mode=='auto'?LADDER.length-1:LADDER.length-2;
  if(fps<30&&Q.lvl<last){Q.lvl++;Q.fpsReset();Q.apply();}else if(fps>50){FT.good+=2;if(FT.good>=10&&Q.lvl>Q.start){Q.lvl--;Q.fpsReset();Q.apply();}}else FT.good=0;}};
/* onBeforeRender ปริยายของ Object3D (ว่าง) ถูกเรียกก่อนเลือกโปรแกรมของวัตถุนั้นทุกครั้ง → ใช้ตราวัสดุตามชนิดเงา · วัตถุที่ตั้ง onBeforeRender เองไม่ผ่านจุดนี้ (ยังครอบด้วย traverse ใน apply) */
T.Object3D.prototype.onBeforeRender=function(r,sc,cam,g,m){if(m&&m._shk!==Q.shk){if(m._shk!==undefined)m.needsUpdate=true;m._shk=Q.shk;}};
/* ---------- จังหวะสลับ LOD (ลด pop-in lo→hi) ----------
   camTrack: วัดการเคลื่อนกล้องทุกเฟรม (ระยะ + มุมหัน) · swapGate(ms): Promise ที่คืนเมื่อ "ตาไม่จับการสลับ" = กล้องกำลังเคลื่อน (หมุนชุมทาง/เครน/เดิน)
   หรือม่าน/หน้าโหลดปิดจออยู่ หรือแท็บซ่อน · ไม่เกิน ms (ค่าเริ่ม 7 วิ) แล้วสลับเลย */
const CT={p:new T.Vector3(),d:new T.Vector3(),v:new T.Vector3(),tMove:0,init:false};
Q.camTrack=cam=>{if(!cam)return;cam.getWorldPosition(CT.v);const dp=CT.v.distanceTo(CT.p);CT.p.copy(CT.v);cam.getWorldDirection(CT.v);const da=1-CT.v.dot(CT.d);CT.d.copy(CT.v);
 if(CT.init&&(dp>.015||da>2e-5))CT.tMove=performance.now();CT.init=true;};
Q.quiet=()=>{const G=window.G;return document.hidden||!!document.getElementById('loading')||!!(G&&G.curtain&&G.curtain.isOn&&G.curtain.isOn());};
Q.moving=()=>performance.now()-CT.tMove<150;
Q.swapGate=ms=>new Promise(res=>{const t0=performance.now(),lim=ms==null?7000:ms;const ck=()=>{if(Q.quiet()||Q.moving()||performance.now()-t0>lim)res();else setTimeout(ck,60);};ck();});
/* ชุดโมเดล P3 (K.P3.load ใน world.js ท้ายไฟล์ ของ P3): ชุด hi เข้าคิวสตรีม G.L.wantUrl (pri 1 นับไบต์ · ไม่แย่งไฟล์ที่ต้องใช้ทันที) แล้วรอ swapGate ก่อนคืนให้ K.P3.live สลับ
   ห่อจากภายนอก (ไม่แก้บล็อกของ P3) · ถ้า P3 ใช้ wantUrl/swapGate เองแล้ว ตั้ง K.P3.gated=true เพื่อข้าม */
if(K.P3&&K.P3.load&&!K.P3.gated&&!K.P3._wrapQ){const ld=K.P3.load;K.P3._wrapQ=1;
 K.P3.load=function(set,lod){if(lod!=='hi'||K.P3.gated||K.P3.has(set,lod)||!window.G||!G.L||!G.L.wantUrl)return ld.call(K.P3,set,lod);
  return G.L.wantUrl(K.P3.dir+set+'_'+lod+'.glb',1).then(()=>ld.call(K.P3,set,lod)).then(P=>Q.swapGate().then(()=>P));};}
window.addEventListener('mgb-res',e=>{const d=e.detail||{};if(d.mode&&d.mode!==Q.mode){Q.mode=d.mode;Q.apply();}if(d.q&&d.q!==Q.q){Q.q=d.q;Q.restart();}});
})();
