/* ชุดสร้างโลก — ฉบับรวม (คัดลอกจาก world.js ของนักออกแบบ A แล้วเพิ่ม: รวม mesh ต่อวัสดุ (K.bake), billboard รวม, ฝน/หิ่งห้อยใน shader, ลมใน vertex shader)
   three.js r187 (WebGL2 · ColorManagement เปิด · หน่วยแสงแบบ physical) ไม่มีไฟล์ภาพภายนอก — กติกา API ดู CONTRACT §16 */
(function(){
const T=THREE,K={};window.K=K;
K.ticks=[];K.mixers=[];K.U={uTime:{value:0},uLin:{value:0}};   /* uLin=1 เมื่อเรนเดอร์ผ่านหลังภาพ (ผสมสีใน linear) */
const lerp=(a,b,t)=>a+(b-a)*t;K.lerp=lerp;
K.ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
K.h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);};
K.noise=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
 return lerp(lerp(K.h2(xi,yi),K.h2(xi+1,yi),u),lerp(K.h2(xi,yi+1),K.h2(xi+1,yi+1),u),v);};
K.fbm=(x,y)=>K.noise(x,y)*.55+K.noise(x*2.1,y*2.1)*.3+K.noise(x*4.3,y*4.3)*.15;
K.rng=(s)=>()=>{s=(s*16807+7)%2147483647;return (s&0xffff)/0x10000;};
/* สีทุกสีผ่าน K.col: hex = sRGB (ตามที่ตาเห็นในโปรแกรมวาด) · ปรับความสดใน sRGB แล้วเก็บเป็น linear (ColorManagement r187)
   K.DES = สัดส่วนลดความสดเริ่มต้น 0.1 (§15: สดขึ้นแบบภาพอ้างอิงแต่ไม่จัดจ้า — r128 ใช้ 0.2) · ส่ง a=0 = สีตรงตาม hex */
const LOOK=(window.H1_CFG&&H1_CFG.look)||{};
K.DES=LOOK.des!=null?LOOK.des:0.1;
K.col=(hex,a)=>{const c=new T.Color(hex),h={};c.getHSL(h,T.SRGBColorSpace);c.setHSL(h.h,h.s*(1-(a==null?K.DES:a)),h.l,T.SRGBColorSpace);return c;};
/* ค่าสีดิบแบบ r128 (ตัวเลขเป็น linear ตรงๆ ไม่แปลง) — ใช้เฉพาะของเดิมที่ตั้งค่าไว้แบบนั้น เช่น emissive ยกเงาผ้า */
K.lin=hex=>new T.Color().setRGB((hex>>16&255)/255,(hex>>8&255)/255,(hex&255)/255,T.LinearSRGBColorSpace);
/* หน่วยแสง: ตัวเลขความแรงแสงในฉากทั้งหมดเขียนแบบ r128 (legacy) → คูณ K.LI = π ตอนสร้างไฟ (r155+ ตัด π ออกจากสูตรแสง) */
K.LI=Math.PI;
/* ไฟจุด: ความแรง/ระยะแบบเดิม · decay 1 ใกล้เคียงการจางแบบ legacy decay 2 ในช่วง 1–6 ม. */
K.plight=(hex,I,dist)=>new T.PointLight(K.col(hex,0),I*K.LI,dist,1);
const mc={};
K.M=(hex,r,o)=>{r=r==null?.9:r;const k=hex+'|'+r+'|'+(o?JSON.stringify(o):'');
 if(!mc[k]){const p=Object.assign({color:K.col(hex),roughness:r,metalness:0},o||{});
  if(p.emissive!=null)p.emissive=K.col(p.emissive,0);mc[k]=new T.MeshStandardMaterial(p);}return mc[k];};
K.m=(geo,mat,x,y,z,p)=>{const o=new T.Mesh(geo,mat);o.position.set(x||0,y||0,z||0);o.castShadow=o.receiveShadow=true;if(p)p.add(o);return o;};
K.box=(w,h,d,mat,x,y,z,p)=>K.m(new T.BoxGeometry(w,h,d),mat,x,y,z,p);
K.cyl=(rt,rb,h,mat,x,y,z,p,s)=>K.m(new T.CylinderGeometry(rt,rb,h,s||10),mat,x,y,z,p);
K.sph=(r,mat,x,y,z,p,a,b)=>K.m(new T.SphereGeometry(r,a||14,b||10),mat,x,y,z,p);
K.blob=(r,mat,seed,amp)=>{const g=new T.SphereGeometry(r,20,14),P=g.attributes.position;amp=amp==null?.13:amp;
 for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);
  const n=1+(K.noise(x*1.7/r+seed,y*1.7/r+z*1.7/r+seed*3)-.5)*2*amp;P.setXYZ(i,x*n,y*n,z*n);}
 g.computeVertexNormals();const o=new T.Mesh(g,mat);o.castShadow=o.receiveShadow=true;return o;};
K.tex=(w,h,fn,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return t;};
K.glowTex=K.tex(64,64,(g)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);});
K.puffTex=K.tex(128,128,(g)=>{const r=K.rng(5);for(let i=0;i<22;i++){const x=24+r()*80,y=44+r()*40,R=14+r()*22;const q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);}});
K.glow=(p,x,y,z,s,hex,op)=>{const o=new T.Object3D();o.position.set(x,y,z);o.userData.bb={add:1,c:K.col(hex||0xffc070,0),a:op==null?.9:op,sx:s,sy:s,d:0};p.add(o);return o;};
K.puff=(p,x,y,z,sx,sy,hex,op,fog,drift)=>{const o=new T.Object3D();o.position.set(x,y,z);o.userData.bb={add:0,c:K.col(hex,0),a:op,sx,sy,d:drift||0};p.add(o);return o;};

/* ---------- renderer เดียวทั้งเกม (H1) + "เวที" ต่อฉาก ----------
   K.boot(el) ครั้งเดียว · K.stage(o) สร้างฉาก+กล้อง+แสงใหม่แล้วตั้งเป็นเวทีปัจจุบัน · K.use(st) สลับเวที (ฮับเก็บไว้ไม่ทิ้ง)
   K.dispose(st) คืนหน่วยความจำ GPU ของเวทีที่ไม่ใช้แล้ว · K.loop() วนเฟรมเดียวทั้งเกม */
/* tone mapping เดียวทุกระดับ (K.TM) = Khronos PBR Neutral: สีบนจอตรงกับ hex ที่ออกแบบ (ไม่เพี้ยนส้ม→เหลืองแบบ ACES ไม่ซีดแบบ AgX)
   เทียบภาพ ACES/AgX/Neutral แล้ว (h1/shots_r187/) · รุ่น -dev ลองได้ด้วย ?tm=aces|agx|neutral&des=0.1&exp=1 */
K.TM={aces:T.ACESFilmicToneMapping,agx:T.AgXToneMapping,neutral:T.NeutralToneMapping}[LOOK.tm||'neutral'];K.EXP=LOOK.exp||1;
/* ขอบเนียนของ canvas เอง: ระดับสูงวาดลงบัฟเฟอร์ MSAA ของ EffectComposer แล้วค่อยวางเต็มจอ → canvas ไม่ต้องมี MSAA ซ้ำ (ประหยัดหน่วยความจำ) · ระดับอื่นวาดตรงลง canvas = ต้องมี · เลือกได้ครั้งเดียวตอนเปิดหน้า (เงื่อนไขเดียวกับ Q.autoTier/Q.postOk/Q.probe) */
K.canvasAA=()=>{const mem=navigator.deviceMemory||0,u=/[?&]aa=([01])/.exec(location.search),M=window.MGB_RES;if(u)return u[1]=='1';if(mem&&mem<=3)return false;const q=M.quality();if((q=='auto'?M.autoTier():q)!='high')return true;
 let post=false,weak=false;try{const gl=document.createElement('canvas').getContext('webgl2');if(gl){post=!!(gl.getExtension('EXT_color_buffer_half_float')||gl.getExtension('EXT_color_buffer_float'));const d=gl.getExtension('WEBGL_debug_renderer_info'),n=String(gl.getParameter(d?d.UNMASKED_RENDERER_WEBGL:gl.RENDERER));weak=/Mali-(4|T[67])|Adreno \(TM\) [345]\d\d|PowerVR SGX|SwiftShader/i.test(n)||(gl.getParameter(gl.MAX_SAMPLES)||0)<4;const l=gl.getExtension('WEBGL_lose_context');if(l)l.loseContext();}}catch(e){}
 return !post||(q=='auto'&&weak);};
K.boot=(el)=>{const mem=navigator.deviceMemory||0;
 const r=new T.WebGLRenderer({antialias:K.canvasAA(),powerPreference:'high-performance'});
 r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=K.TM;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false;
 r.info.autoReset=false;                                         /* นับรวมทุก pass ของเฟรม (ฉาก + เงา + หลังภาพ) — รีเซ็ตเองใน K.loop */
 el.appendChild(r.domElement);K.r=r;K.resize();window.addEventListener('resize',()=>K.resize());
 if(K.Q){K.Q.probe();K.Q.restart();}
 r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();console.warn('webgl context lost');},false);return r;};
K.W=window.innerWidth||390;K.H=window.innerHeight||844;
K.resize=()=>{K.W=window.innerWidth||390;K.H=window.innerHeight||844;if(!K.r)return;K.r.setPixelRatio(K.Q?K.Q.pr():1);K.r.setSize(K.W,K.H,false);
 if(K.cam){K.cam.aspect=K.W/K.H;K.cam.updateProjectionMatrix();}};
K.skyMesh=(o,sunDir)=>new T.Mesh(new T.SphereGeometry(300,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:K.col(o.top,0)},hor:{value:K.col(o.hor,0)},sd:{value:sunDir},sc:{value:K.col(o.sunGlow||o.sunCol,0)}},
  vertexShader:'varying vec3 vd;void main(){vd=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top,hor,sc,sd;varying vec3 vd;void main(){vec3 d=normalize(vd);float h=clamp(d.y,0.,1.);vec3 c=mix(hor,top,pow(h,'+(+(o.skyPow||.5)).toFixed(3)+'));float s=max(dot(d,sd),0.);c+=sc*(pow(s,60.)*.9+pow(s,5.)*.28);if(d.y<0.)c=mix(hor,hor*.55,clamp(-d.y*3.,0.,1.));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
K.stage=(o)=>{const st={o,name:o.name||'stage',ticks:[],mixers:[],night:!!o.night,wet:!!o.wet,t:o.t0||0};
 K.st=st;K.ticks=st.ticks;K.mixers=st.mixers;K.night=st.night;K.wet=st.wet;
 const r=K.r,s=new T.Scene();s.fog=new T.FogExp2(K.col(o.fog,0),o.fogD);
 const cam=new T.PerspectiveCamera(o.fov||42,K.W/K.H,.3,400);cam.position.set(...o.cam);cam.lookAt(...o.look);
 const sunDir=new T.Vector3(...o.sun).normalize();const sky=K.skyMesh(o,sunDir);s.add(sky);
 if(o.env!==false)try{const pm=new T.PMREMGenerator(r),es=new T.Scene();es.add(K.skyMesh(o,sunDir));const ert=pm.fromScene(es,.04);s.environment=ert.texture;st.envRT=ert;es.children[0].geometry.dispose();es.children[0].material.dispose();pm.dispose();}catch(e){console.warn('env',e);}
 const hemi=new T.HemisphereLight(K.col(o.hemiTop||o.top,0),K.col(o.hemiBot||0x7a5644,0),(o.hemi==null?.35:o.hemi)*2.3*K.LI);s.add(hemi);
 const sun=new T.DirectionalLight(K.col(o.sunCol,0),o.sunI*K.LI);sun.position.copy(sunDir).multiplyScalar(60).add(new T.Vector3(...(o.shC||[0,0,0])));
 sun.target.position.set(...(o.shC||[0,0,0]));s.add(sun.target);sun.castShadow=true;const S=o.shS||22,sc=sun.shadow.camera;
 sc.left=-S;sc.right=S;sc.top=S;sc.bottom=-S;sc.near=5;sc.far=140;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;s.add(sun);
 K.stages.add(st);Object.assign(st,{scene:s,cam,sun,hemi,sky,base:{fogD:o.fogD,fog:s.fog.color.clone(),sunI:sun.intensity,hemiI:hemi.intensity,exp:o.exp||1}});K.use(st);return st;};
K.use=(st)=>{K.st=st;K.scene=st.scene;K.cam=st.cam;K.sun=st.sun;K.hemi=st.hemi;K.sky=st.sky;K.ticks=st.ticks;K.mixers=st.mixers;K.night=st.night;K.wet=st.wet;
 if(K.r){K.r.toneMappingExposure=(st.base?st.base.exp:1)*K.EXP;K.r.shadowMap.needsUpdate=true;}st.cam.aspect=K.W/K.H;st.cam.updateProjectionMatrix();if(K.Q)K.Q.apply();};
/* TEXLEAK: คืนหน่วยความจำ GPU ครบ — ทุกช่อง texture ของวัสดุ (ไม่ใช่แค่ map/emissiveMap) · bone texture ของ SkinnedMesh (skeleton) · แผนที่เงาของไฟ · env RT
   · ของที่ถูกถอดออกจากฉากกลางทาง (สลับ LOD/ชุดสตรีม) ใช้ K.release · ไม่ทิ้งของที่ฉากอื่นที่ยังเปิดอยู่ใช้ร่วม (ชุมทางเก็บไว้ตลอด) · userData.keep = แคช atlas: กลางฉาก (K.release) ไม่ทิ้ง · ออกจากฉาก (K.dispose) ทิ้งเฉพาะที่ไม่มีฉากเปิดอยู่ใช้ */
K.stages=new Set();K.keepT=new Set();   /* texture แคช (userData.keep) ทั้งหมด → ออกจากฉากคืน GPU ตัวที่ไม่มีฉากเปิดอยู่ใช้ */
const texOf=(m,f)=>{for(const k in m){const v=m[k];if(v&&v.isTexture)f(v);}if(m.uniforms)for(const k in m.uniforms){const v=m.uniforms[k]&&m.uniforms[k].value;if(v&&v.isTexture)f(v);}};
const resOf=(root,R)=>{R=R||{g:new Set(),m:new Set(),t:new Set(),sk:new Set()};if(!root)return R;
 if(root.isScene){if(root.environment&&root.environment.isTexture)R.t.add(root.environment);if(root.background&&root.background.isTexture)R.t.add(root.background);}
 root.traverse(o=>{if(o.geometry)R.g.add(o.geometry);if(o.skeleton)R.sk.add(o.skeleton);if(o.material)[].concat(o.material).forEach(m=>{if(!m||R.m.has(m))return;R.m.add(m);texOf(m,t=>R.t.add(t));});});return R;};
const usedLive=skip=>{const R=resOf(null);K.stages.forEach(st=>{if(st!==skip&&st.scene)resOf(st.scene,R);});return R;};
const freeRes=(R,U,trim)=>{R.g.forEach(g=>{if(!U.g.has(g))g.dispose();});R.m.forEach(m=>{if(!U.m.has(m))m.dispose();});
 R.t.forEach(t=>{if(!U.t.has(t)&&(trim||!(t.userData&&t.userData.keep)))t.dispose();});R.sk.forEach(k=>{if(!U.sk.has(k))k.dispose();});};
const dropObj=o=>{if(o.isInstancedMesh)o.dispose();if(o.isLight&&o.shadow&&o.shadow.map)o.shadow.dispose();};
K.release=(g)=>{if(!g)return;if(g.parent)g.parent.remove(g);const R=resOf(g);g.traverse(dropObj);freeRes(R,usedLive(null));};
K.dispose=(st)=>{if(!st||!st.scene)return;K.stages.delete(st);const sc=st.scene,R=resOf(sc);sc.traverse(dropObj);
 const U=usedLive(st);freeRes(R,U,true);K.keepT.forEach(t=>{if(!U.t.has(t))t.dispose();});   /* ออกจากฉาก: atlas แคช (keep) ที่ไม่มีฉากเปิดอยู่ใช้ → คืน GPU ด้วย (ภาพ/ข้อมูลยังอยู่ใน JS · เข้าฉากใหม่อัปโหลดเองอัตโนมัติ) */if(st.envRT){st.envRT.dispose();st.envRT=null;}
 st.ticks.length=0;st.mixers.length=0;st.scene=null;for(const k in mc)delete mc[k];for(const k in cm)delete cm[k];};
/* TEXLEAK L4: build ฉากล้มกลางทาง (เช่น โหลด GLB ไม่ได้) → ทิ้ง stage ที่สร้างระหว่างนั้น (ไม่ค้างใน K.stages) แล้วโยน error ต่อ */
K.guard=f=>async function(...a){const b=new Set(K.stages);try{return await f.apply(this,a);}catch(e){K.stages.forEach(s=>{if(!b.has(s))K.dispose(s);});throw e;}};
K.proj=(x,y,z)=>{const v=new T.Vector3(x,y,z).project(K.cam);return [(v.x*.5+.5)*K.W,(-v.y*.5+.5)*K.H,v.z];};
K.last={calls:0,tris:0};
K.last.scene=0;
K.loop=(onFrame)=>{const ck=new T.Timer();ck.connect(document);const f=(ts)=>{requestAnimationFrame(f);ck.update(ts);const raw=ck.getDelta(),d=Math.min(raw,.05),rd=Math.min(raw,.25);const st=K.st;if(!st||!st.scene||K.paused)return;
  st.t+=d;K.U.uTime.value=st.t;for(let i=0;i<st.mixers.length;i++)st.mixers[i].update(d);const tk=st.ticks.slice();for(let i=0;i<tk.length;i++)tk[i](st.t,d);
  if(onFrame)onFrame(d,rd);if(K.Q)K.Q.tick(raw);K.r.info.reset();const sh=K.r.shadowMap.enabled&&K.r.shadowMap.needsUpdate;if(K.Q)K.Q.render(st.scene,st.cam);else K.r.render(st.scene,st.cam);K.last.calls=K.r.info.render.calls;K.last.tris=K.r.info.render.triangles;K.last.sh=sh;};   /* sh = เฟรมนี้เรนเดอร์แผนที่เงาใหม่ (ครั้งคราว เช่น ของสตรีมเข้าฉาก) */requestAnimationFrame(f);
 document.addEventListener('visibilitychange',()=>{K.paused=document.hidden;});};

/* ---------- พื้นดิน ---------- */
K.ground=(w,d,sx,sz,hf,cf,rough,cx,cz)=>{const g=new T.PlaneGeometry(w,d,sx,sz);g.rotateX(-Math.PI/2);g.translate(cx||0,0,cz||0);const P=g.attributes.position,C=new Float32Array(P.count*3);
 for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),h=hf(x,z);P.setY(i,h);const c=K.col(cf(x,z,h));C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b;}
 g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();
 const o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:rough==null?.95:rough}));o.receiveShadow=true;(K.root||K.scene).add(o);return o;};
K.mix=(a,b,t)=>{const A=new T.Color(a),B=new T.Color(b);return A.lerp(B,Math.min(1,Math.max(0,t))).getHex();};
K.waterMat=(hex,op)=>new T.MeshStandardMaterial({color:K.col(hex),roughness:.06,metalness:.55,transparent:true,opacity:op==null?.9:op});
K.water=(w,d,y,hex,x,z)=>{const o=new T.Mesh(new T.PlaneGeometry(w,d),K.waterMat(hex));o.rotation.x=-Math.PI/2;o.position.set(x||0,y,z||0);o.receiveShadow=true;(K.root||K.scene).add(o);return o;};
K.puddle=(x,z,r,sq)=>{const o=new T.Mesh(new T.CircleGeometry(r,18),K.waterMat(0x93a6b8,.82));o.rotation.x=-Math.PI/2;o.scale.set(1,sq||.6,1);o.rotation.z=x;o.position.set(x,.03,z);(K.root||K.scene).add(o);
 const ri=new T.Mesh(new T.RingGeometry(r*.3,r*.34,20),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35}));ri.rotation.x=-Math.PI/2;ri.position.set(x+r*.2,.04,z);K.scene.add(ri);
 return o;};

/* ---------- ต้นไม้ ---------- */
const LEAF=[0x4f8a3a,0x5c9a40,0x43782f,0x6aa648];
K.tree=(p,x,z,h,R,seed,y)=>{const g=new T.Group();g.position.set(x,y||0,z);p.add(g);const r=K.rng(seed||3),bark=K.M(0x5a4030,.95),k=h/7;
 const tr=K.cyl(.3*k,.55*k,h*.55,bark,0,h*.27,0,g,9);tr.rotation.z=.04;
 for(let i=0;i<5;i++){const a=i*1.256+r(),b=K.cyl(.1*k,.22*k,h*.5,bark,Math.cos(a)*R*.28,h*.62,Math.sin(a)*R*.28,g,6);b.rotation.z=-Math.cos(a)*.75;b.rotation.x=Math.sin(a)*.75;}
 for(let i=0;i<12;i++){const a=r()*6.28,d=i<3?R*.12:R*(.4+r()*.5),s=K.blob(R*(.36+r()*.2),K.M(LEAF[i%4],.85),(seed||3)*10+i);
  s.position.set(Math.cos(a)*d,h*.8+r()*h*.1-(d/R)*h*.12,Math.sin(a)*d);s.scale.y=.5;s.userData.wind=1;s.userData.windW=d/R*.6+.4;g.add(s);}
 return g;};
K.bush=(p,x,z,s,seed,y)=>{const b=K.blob(s,K.M(LEAF[(seed||0)%4],.9),seed||1);b.position.set(x,(y||0)+s*.45,z);b.scale.y=.7;p.add(b);return b;};
K.sugarPalm=(p,x,z,h,y)=>{const g=new T.Group();g.position.set(x,y||0,z);p.add(g);K.cyl(.11,.17,h,K.M(0x4a3a2c,.95),0,h/2,0,g,7);
 const lm=K.M(0x4e7a30,.85);for(let i=0;i<9;i++){const a=i*.7,e=K.m(new T.ConeGeometry(.55,.12,7),lm,Math.cos(a)*.5,h+.15+Math.sin(i*2.1)*.35,Math.sin(a)*.5,g);e.rotation.set(Math.sin(a)*1.1,0,-Math.cos(a)*1.1);e.scale.set(1.25,1,1.25);e.userData.wind=4;e.userData.windW=.6;}
 K.sph(.42,lm,0,h+.1,0,g,8,6);return g;};
K.coco=(p,x,z,h,lean,y)=>{const g=new T.Group();g.position.set(x,y||0,z);p.add(g);const bm=K.M(0x6a5642,.95),lm=K.M(0x4b7d3a,.8);let px=0;
 for(let i=0;i<6;i++){const sg=K.cyl(.1,.13,h/6+.05,bm,px,h/6*(i+.5),0,g,6);sg.rotation.z=-lean*(i/5)*.6;px+=lean*(i/5)*.35;}
 for(let i=0;i<8;i++){const a=i*.785,l=K.sph(1,lm,px+Math.cos(a)*.9,h-.15,Math.sin(a)*.9,g,8,5);l.scale.set(1.15,.07,.24);l.rotation.y=-a;l.rotation.z=-.45;l.userData.wind=4;}
 return g;};

/* ---------- ลายผ้า (ออกแบบใหม่ ลายเรขาคณิตทั่วไป) ---------- */
K.cloth={
 mudmee:()=>K.tex(128,160,(g,w,h)=>{g.fillStyle='#2b3f5c';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=20)for(let x=-10;x<w;x+=20){g.strokeStyle=(y/20)%3==0?'#b9794e':'#d8cfb4';g.lineWidth=2.4;g.globalAlpha=.75;g.beginPath();g.moveTo(x,y+10);g.lineTo(x+10,y+2);g.lineTo(x+20,y+10);g.lineTo(x+10,y+18);g.closePath();g.stroke();}g.globalAlpha=.25;for(let x=0;x<w;x+=3){g.fillStyle=x%6?'#1d2c44':'#6b87a8';g.fillRect(x,0,1,h);}g.globalAlpha=1;g.fillStyle='#8c4a36';g.fillRect(0,h-16,w,16);g.fillStyle='#d8cfb4';g.fillRect(0,h-19,w,2);}),
 teenjok:()=>K.tex(128,160,(g,w,h)=>{g.fillStyle='#3a2a33';g.fillRect(0,0,w,h);for(let y=0;y<h-50;y+=12){g.fillStyle=y%24?'#4d3b55':'#5a3f3a';g.fillRect(0,y,w,6);}g.fillStyle='#8f3b34';g.fillRect(0,h-50,w,50);for(let r=0;r<3;r++)for(let x=0;x<w;x+=16){g.fillStyle=r==1?'#d9b45a':'#e8dcc0';g.beginPath();g.moveTo(x+8,h-46+r*15);g.lineTo(x+15,h-39+r*15);g.lineTo(x+8,h-32+r*15);g.lineTo(x+1,h-39+r*15);g.fill();}}),
 batik:()=>K.tex(128,160,(g,w,h)=>{g.fillStyle='#7d9c96';g.fillRect(0,0,w,h);const r=K.rng(9);for(let i=0;i<26;i++){const x=r()*w,y=r()*h;g.fillStyle=i%3?'#e6d3c0':'#c98d8a';for(let k=0;k<6;k++){g.beginPath();g.ellipse(x+Math.cos(k)*7,y+Math.sin(k)*7,5,2.6,k,0,7);g.fill();}g.fillStyle='#b98a4a';g.beginPath();g.arc(x,y,2.6,0,7);g.fill();}g.fillStyle='#4d6f6c';g.fillRect(0,h-12,w,12);}),
 khaoma:()=>K.tex(128,160,(g,w,h)=>{g.fillStyle='#e9e0cc';g.fillRect(0,0,w,h);g.globalAlpha=.6;for(let x=0;x<w;x+=20){g.fillStyle='#a5383a';g.fillRect(x,0,9,h);}for(let y=0;y<h;y+=20){g.fillStyle='#a5383a';g.fillRect(0,y,w,9);}g.globalAlpha=1;}),
 silk:()=>K.tex(128,160,(g,w,h)=>{g.fillStyle='#5a3050';g.fillRect(0,0,w,h);g.fillStyle='#c9a45a';for(let y=6;y<h-30;y+=14)for(let x=6+(y%28?7:0);x<w;x+=14){g.fillRect(x,y,3,3);}g.fillRect(0,h-26,w,3);g.fillRect(0,h-8,w,3);for(let x=0;x<w;x+=12){g.beginPath();g.moveTo(x,h-10);g.lineTo(x+6,h-22);g.lineTo(x+12,h-10);g.fill();}})};
K.clothline=(p,x,z,ry,len,kinds,y)=>{const g=new T.Group();g.position.set(x,y||0,z);g.rotation.y=ry||0;p.add(g);const bm=K.M(0xb59a5a,.7);
 K.cyl(.05,.06,2.1,bm,-len/2,1.05,0,g,6);K.cyl(.05,.06,2.1,bm,len/2,1.05,0,g,6);const rp=K.cyl(.015,.015,len,K.M(0x8a7a5a),0,1.95,0,g,4);rp.rotation.z=Math.PI/2;
 const n=kinds.length,w=(len-.3)/n;kinds.forEach((k,i)=>{const geo=new T.PlaneGeometry(w*.86,1.25,6,6);geo.translate(0,-.62,0);const P=geo.attributes.position;
  for(let j=0;j<P.count;j++){const yy=-P.getY(j)/1.25;P.setZ(j,Math.sin(P.getX(j)*5+i*2)*.09*yy+yy*yy*.12);}geo.computeVertexNormals();
  const m=new T.Mesh(geo,K.clothMat(k));m.castShadow=true;m.position.set(-len/2+.15+w*(i+.5),1.95,0);m.rotation.x=.1+Math.sin(i*1.7+x)*.08;m.userData.wind=2;m.userData.windW=K.windAmp||1;g.add(m);});return g;};

/* ---------- สิ่งปลูกสร้าง ---------- */
K.zinc=K.tex(64,64,(g)=>{for(let y=0;y<64;y+=8){const q=g.createLinearGradient(0,y,0,y+8);q.addColorStop(0,'#8d8a84');q.addColorStop(.5,'#b9b3a8');q.addColorStop(1,'#77736c');g.fillStyle=q;g.fillRect(0,y,64,8);}const r=K.rng(4);for(let i=0;i<14;i++){g.fillStyle='rgba(150,84,48,'+(.25+r()*.4)+')';g.beginPath();g.ellipse(r()*64,r()*64,4+r()*10,2+r()*4,0,0,7);g.fill();}},[1,1]);
K.thatch=K.tex(64,64,(g)=>{g.fillStyle='#b99a5c';g.fillRect(0,0,64,64);const r=K.rng(7);for(let i=0;i<260;i++){g.strokeStyle=['#8f7440','#d6bd7c','#a08448'][i%3];g.globalAlpha=.6;g.beginPath();const x=r()*64,y=r()*64;g.moveTo(x,y);g.lineTo(x+7+r()*5,y+(r()-.5)*2);g.stroke();}},[1,1]);
K.plank=K.tex(64,64,(g)=>{g.fillStyle='#8d6a48';g.fillRect(0,0,64,64);for(let x=0;x<64;x+=8){g.fillStyle=x%16?'rgba(60,36,20,.22)':'rgba(255,220,170,.10)';g.fillRect(x,0,7,64);g.fillStyle='rgba(40,24,14,.5)';g.fillRect(x+7,0,1,64);}},[2,1]);
K.roofMat=(kind,tint)=>new T.MeshStandardMaterial({map:kind=='thatch'?K.thatch:K.zinc,color:K.col(tint||0xffffff),roughness:kind=='thatch'?1:.55,metalness:kind=='thatch'?0:.25,side:T.DoubleSide});
K.roof=(w,d,h,mat,p,x,y,z)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return K.m(g,mat,x,y,z,p);};
/* บ้านใต้ถุนสูง: kind = isan | thai | teak | hut */
K.house=(p,o)=>{const g=new T.Group();g.position.set(o.x,o.y||0,o.z);g.rotation.y=o.ry||0;p.add(g);const w=o.w||3.4,d=o.d||2.6,st=o.st==null?1.5:o.st,hw=o.hw||1.7,post=K.M(o.post||0x4f3524,.9);
 for(const sx of[-1,0,1])for(const sz of[-1,1])K.cyl(.09,.1,st+.1,post,sx*(w/2-.15),st/2,sz*(d/2-.15),g,6);
 K.box(w+.3,.12,d+.3,K.M(0x6b4a30,.85),0,st,0,g);
 if(o.kind!='hut'){const wm=new T.MeshStandardMaterial({map:K.plank,color:K.col(o.wall||0xd8b890),roughness:.85});K.m(new T.BoxGeometry(w,hw,d),wm,0,st+hw/2+.06,0,g);
  const win=K.M(0xffd89a,.6,{emissive:0xffb060,emissiveIntensity:o.lit==null?1.1:o.lit});for(const sx of[-.8,.8])K.box(.55,.7,.05,win,sx*(w/4+.15),st+hw*.55,d/2+.01,g);K.box(.6,1.05,.05,K.M(0x4a3020,.8),0,st+.6,d/2+.01,g);
  for(let i=0;i<5;i++)K.box(.8,.07,.26,post,0,st-.15-i*.3,d/2+.3+i*.26,g);}
 const rh=o.rh||(o.kind=='thai'?1.9:1.1),rm=o.roof||K.roofMat(o.kind=='hut'||o.kind=='teak'?'thatch':'zinc',o.tint);const rf=K.roof(w+.9,d+.9,rh,rm,g,0,st+(o.kind=='hut'?1.5:hw+.05),0);
 if(o.kind=='thai'){const fm=K.M(0x5a3a26,.8);for(const sz of[-1,1]){const f=K.m(new T.ConeGeometry(.09,.7,5),fm,0,st+hw+rh+.25,sz*(d/2+.45),g);}}
 if(o.kind=='hut')for(const sx of[-1,1])for(const sz of[-1,1])K.cyl(.05,.05,1.5,post,sx*(w/2-.15),st+.75,sz*(d/2-.15),g,5);
 return g;};
K.jar=(p,x,z,s,y)=>{const j=K.sph(.42*s,K.M(0x7a4424,.3),x,(y||0)+.36*s,z,p);j.scale.y=.9;K.cyl(.2*s,.24*s,.1*s,K.M(0x5a3018,.4),x,(y||0)+.76*s,z,p);return j;};
K.hay=(p,x,z,s,y)=>{const c=K.m(new T.ConeGeometry(.9*s,1.9*s,10),new T.MeshStandardMaterial({map:K.thatch,color:K.col(0xf2dc9a),roughness:1}),x,(y||0)+.95*s,z,p);return c;};
K.buffalo=(p,x,z,ry,y)=>{const g=new T.Group();g.position.set(x,y||0,z);g.rotation.y=ry||0;p.add(g);const m=K.M(0x4d474b,.8);
 const b=K.sph(.6,m,0,.75,0,g);b.scale.set(1.5,.85,.8);const hd=K.sph(.32,m,1,.95,0,g);hd.scale.set(1.2,.85,.85);
 for(const s of[-1,1]){const hn=K.m(new T.TorusGeometry(.28,.045,5,10,2.2),K.M(0x8c8474,.6),1,1.18,s*.22,g);hn.rotation.set(s*1.2,s>0?0:3.14,.3);}
 for(const a of[-.5,.5])for(const s of[-1,1])K.cyl(.09,.08,.5,m,a,.25,s*.25,g,6);return g;};
K.lamp=(p,x,z,h,light,y)=>{const g=new T.Group();g.position.set(x,y||0,z);p.add(g);const wm=K.M(0x4a3526,.9);K.cyl(.06,.08,h,wm,0,h/2,0,g,6);const a=K.box(.7,.06,.06,wm,.3,h-.1,0,g);
 K.cyl(.13,.1,.26,K.M(0xffe2a8,.5,{emissive:0xffb050,emissiveIntensity:2.2}),.6,h-.32,0,g,8);K.m(new T.ConeGeometry(.26,.14,8),K.M(0x6b6258,.6),.6,h-.14,0,g);
 K.glow(g,.6,h-.32,0,1.9,0xffb460,K.night?.95:.55);
 if(light){const L=K.plight(0xffb060,light,9);L.position.set(.6,h-.4,0);g.add(L);}return g;};
K.sign=(p,text,w,h,x,y,z,ry,bg,fg,fs)=>{const t=K.tex(256,Math.round(256*h/w),(g,W,H)=>{g.fillStyle=bg||'#e7d6ae';g.fillRect(0,0,W,H);g.strokeStyle='#5a3a22';g.lineWidth=8;g.strokeRect(4,4,W-8,H-8);g.fillStyle=fg||'#3a2412';g.font='700 '+(fs||Math.round(H*.56))+'px Kanit';g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H/2+2);});
 const m=K.m(new T.BoxGeometry(w,h,.06),[0,0,0,0,0,0].map((_,i)=>i==4?new T.MeshStandardMaterial({map:t,roughness:.8}):K.M(0x6b4a30)),x,y,z,p);m.rotation.y=ry||0;return m;};
K.marbles=(p,x,z,y)=>{const cs=[0x2f7fc0,0xd9a03a,0x3a9a6a,0xb8443c,0xdfe8ea];cs.forEach((c,i)=>{K.sph(.13,new T.MeshStandardMaterial({color:K.col(c,.05),roughness:.04,metalness:.25,envMapIntensity:2.2}),x+Math.cos(i*1.9)*(.35+i*.14),(y||0)+.13,z+Math.sin(i*1.9)*(.35+i*.14),p,12,10);});
 const ring=new T.Mesh(new T.RingGeometry(1.25,1.31,40),new T.MeshBasicMaterial({color:K.col(0xe8d2a6),transparent:true,opacity:.7}));ring.rotation.x=-Math.PI/2;ring.position.set(x,(y||0)+.02,z);p.add(ring);
 const hole=new T.Mesh(new T.CircleGeometry(.2,14),new T.MeshBasicMaterial({color:0x1c0e06}));hole.rotation.x=-Math.PI/2;hole.position.set(x,(y||0)+.021,z);p.add(hole);};
K.boat=(p,x,y,z,ry,L,cols)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry||0;p.add(g);const geo=new T.BoxGeometry(L,.5,L*.26,12,1,4),P=geo.attributes.position;
 for(let i=0;i<P.count;i++){const u=P.getX(i)/(L/2),tp=1-Math.pow(Math.abs(u),2.4)*.92;P.setZ(i,P.getZ(i)*tp*(P.getY(i)>0?1:.6));P.setY(i,P.getY(i)+Math.pow(Math.abs(u),3)*.55);}geo.computeVertexNormals();
 K.m(geo,K.M(cols[0],.6),0,0,0,g);const s1=K.box(L*.8,.08,L*.262,K.M(cols[1],.6),0,.12,0,g),s2=K.box(L*.7,.06,L*.264,K.M(cols[2],.6),0,.0,0,g);
 for(const s of[-1,1]){const e=K.box(.14,.7,.1,K.M(cols[1],.6),s*L*.49,.75,0,g);e.rotation.z=-s*.45;}
 g.traverse(o=>{if(o.isMesh)o.userData.wind=3;});return g;};
K.karst=(p,x,z,r,h,seed)=>{const geo=new T.CylinderGeometry(r*.55,r,h,12,6),P=geo.attributes.position;for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i),n=1+(K.noise(X*1.3+seed,Y*.9+Z*1.3)-.5)*.6;P.setXYZ(i,X*n,Y,Z*n);}geo.computeVertexNormals();
 K.m(geo,K.M(0x8f8a80,.9),x,h/2-.5,z,p);for(let i=0;i<5;i++){const b=K.blob(r*(.45+i*.05),K.M(LEAF[i%4],.9),seed+i);b.position.set(x+Math.cos(i*1.4)*r*.35,h-.5+(i%2)*.2-.1,z+Math.sin(i*1.4)*r*.35);b.scale.y=.55;p.add(b);}};
K.mountain=(p,x,z,r,h,hex,seed)=>{const geo=new T.ConeGeometry(r,h,18,7),P=geo.attributes.position;for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i),n=1+(K.fbm(X*.25+seed,Z*.25+Y*.2)-.5)*.75;P.setXYZ(i,X*n,Y+(K.noise(X*.4,Z*.4+seed)-.5)*h*.08,Z*n);}geo.computeVertexNormals();const m=K.m(geo,K.M(hex,1),x,h/2-.4,z,p);m.castShadow=false;return m;};
K.umbrella=(p,x,y,z,hex,tilt)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.z=tilt||.3;p.add(g);K.m(new T.ConeGeometry(.6,.22,12),K.M(hex,.8),0,.95,0,g);K.cyl(.02,.02,1,K.M(0x6b4a30),0,.5,0,g,4);return g;};
K.track=(p,x0,x1,z,y)=>{y=y||0;const L=x1-x0,cx=(x0+x1)/2;K.box(L,.1,1.9,K.M(0x6f655c,1),cx,y+.03,z,p).castShadow=false;const rm=K.M(0x54504c,.35,{metalness:.8});K.box(L,.09,.07,rm,cx,y+.17,z-.5,p);K.box(L,.09,.07,rm,cx,y+.17,z+.5,p);
 const n=Math.floor(L/.6),im=new T.InstancedMesh(new T.BoxGeometry(.2,.08,1.5),K.M(0x4a3626,.95),n),d=new T.Object3D();for(let i=0;i<n;i++){d.position.set(x0+i*.6+.3,y+.1,z);d.updateMatrix();im.setMatrixAt(i,d.matrix);}im.receiveShadow=true;p.add(im);};
K.train=(p,x,z,cars,y)=>{const g=new T.Group();g.position.set(x,y||0,z);p.add(g);const body=K.M(0x3f6b63,.5),cream=K.M(0xe2d3ac,.6),dark=K.M(0x2d2a28,.6),roofm=K.M(0x77726a,.5,{metalness:.3}),win=K.M(0xffe0a0,.4,{emissive:0xffb860,emissiveIntensity:1.5});
 const car=(cx,L,loco)=>{K.box(L,.75,1.5,loco?K.M(0x8a4a34,.5):body,cx,.9,0,g);K.box(L,.75,1.5,loco?K.M(0xd9b45a,.5):cream,cx,1.65,0,g);const rf=K.cyl(.78,.78,L+.1,roofm,cx,1.98,0,g,12);rf.rotation.z=Math.PI/2;rf.scale.set(.42,1,1);
  K.box(L*.96,.12,1.3,dark,cx,.42,0,g);for(let i=0;i<4;i++){const w=K.cyl(.3,.3,1.56,dark,cx-L/2+.6+i*(L-1.2)/3,.32,0,g,10);w.rotation.x=Math.PI/2;}
  const n=loco?2:5;for(let i=0;i<n;i++)for(const s of[-1,1])K.box(.5,.42,.04,win,cx-L/2+(loco?L-.9-i*.8:.6+i*(L-1.2)/(n-1)),1.66,s*.76,g);
  if(!loco)K.box(L,.06,1.52,K.M(0x8a4a34,.5),cx,1.27,0,g);};
 car(0,3.4,true);for(let i=1;i<=cars;i++)car(-i*4.35+.25,4,false);
 K.sph(.16,K.M(0xfff0c0,.3,{emissive:0xffe0a0,emissiveIntensity:3}),1.72,1.5,0,g);K.glow(g,1.85,1.5,0,2.6,0xffe2b0,.9);
 const beam=new T.Mesh(new T.ConeGeometry(1.5,7,16,1,true),new T.MeshBasicMaterial({color:K.col(0xffe0b0,0),transparent:true,opacity:.09,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));beam.rotation.z=Math.PI/2;beam.position.set(5.2,1.4,0);g.add(beam);
 K.cyl(.12,.14,.3,dark,.6,2.4,0,g,8);for(let i=0;i<4;i++)K.puff(g,.5-i*.5,2.8+i*.55,0,1+i*.6,.8+i*.5,0xd8d2cc,.3-i*.05,true);
 return g;};
/* โรงหนังตะลุง: จอผ้าขาว ตัวหนังออกแบบใหม่ (เด็กดีดลูกแก้ว ควาย ต้นตาล) */
K.shadowStage=(p,x,z,ry)=>{const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry||0;p.add(g);const bm=K.M(0xb59a5a,.7);
 for(const sx of[-1,1])for(const sz of[-1,1])K.cyl(.07,.08,3.3,bm,sx*1.6,1.65,sz*.9,g,6);K.box(3.5,.14,2.1,K.M(0x6b4a30),0,1.0,0,g);
 const scr=K.tex(256,160,(c,W,H)=>{const q=c.createRadialGradient(W/2,H*.6,10,W/2,H*.6,W*.6);q.addColorStop(0,'#fff0c8');q.addColorStop(1,'#e2b878');c.fillStyle=q;c.fillRect(0,0,W,H);c.fillStyle='#2a1a12';
  c.fillRect(196,40,7,110);for(let i=0;i<7;i++){c.save();c.translate(199,44);c.rotate(-1.6+i*.52);c.beginPath();c.moveTo(0,0);c.lineTo(34,-7);c.lineTo(34,7);c.fill();c.restore();}
  c.beginPath();c.arc(108,70,15,0,7);c.fill();c.fillRect(98,84,22,36);c.save();c.translate(118,92);c.rotate(.35);c.fillRect(0,-4,36,8);c.restore();c.fillRect(96,118,9,30);c.fillRect(113,118,9,30);c.beginPath();c.arc(160,106,6,0,7);c.fill();
  c.beginPath();c.ellipse(46,112,28,16,0,0,7);c.fill();c.beginPath();c.arc(74,98,10,0,7);c.fill();c.fillRect(26,122,7,26);c.fillRect(56,122,7,26);c.lineWidth=4;c.strokeStyle='#2a1a12';c.beginPath();c.arc(76,82,10,3.4,5.6);c.stroke();
  c.fillStyle='#f6dca6';for(let i=0;i<5;i++){c.beginPath();c.arc(102+i*4,96+i*5%14,1.6,0,7);c.fill();c.beginPath();c.arc(32+i*7,110,1.8,0,7);c.fill();}
  c.fillStyle='#2a1a12';c.fillRect(0,148,W,12);});
 K.m(new T.PlaneGeometry(3,1.9),new T.MeshStandardMaterial({map:scr,emissiveMap:scr,emissive:new T.Color(0xffffff),emissiveIntensity:1.05,roughness:1}),0,2.1,.92,g).castShadow=false;
 K.roof(2.5,3.7,.6,K.roofMat('thatch'),g,0,3.3,0).rotation.y=Math.PI/2;K.glow(g,0,2.1,1.2,5,0xffc878,.35);const L=K.plight(0xffc070,1.2,8);L.position.set(0,1.6,2);g.add(L);return g;};
/* ---------- อากาศ ---------- */
K.birds=(x,y,z,n)=>{const P=[];for(let i=0;i<n;i++){const bx=x+Math.abs(i-n/2)*-1.1+i*.2,by=y+Math.abs(i-n/2)*.35,bz=z+(i-n/2)*1.3;P.push(bx,by,bz-.45,bx+.1,by-.14,bz,bx+.1,by-.14,bz,bx,by,bz+.45);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));const o=new T.LineSegments(g,new T.LineBasicMaterial({color:0x2a2420,fog:false}));K.scene.add(o);K.ticks.push((t,d)=>{o.position.x+=d*.8;});return o;};
K.shaft=(x,y,z,w,h,rz,op)=>{const t=K.tex(8,64,(g)=>{const q=g.createLinearGradient(0,0,0,64);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,8,64);});
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,color:K.col(0xffd8a0,0),transparent:true,opacity:op||.1,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));o.position.set(x,y,z);o.rotation.z=rz;K.scene.add(o);return o;};
/* ---------- ตัวละคร glb (m2chars) ---------- */
K.blobTex=K.tex(64,64,(g)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(40,22,14,.62)');r.addColorStop(.6,'rgba(40,22,14,.3)');r.addColorStop(1,'rgba(40,22,14,0)');g.fillStyle=r;g.fillRect(0,0,64,64);});
/* เงาวงกลมใต้ตัวละคร: InstancedMesh 1 draw ต่อเวที · ขยับได้ (ตัวที่เดิน) */
K.addBlob=(x,y,z,s,st)=>{st=st||K.st;if(!st.blobs){const geo=new T.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);st.blobs=new T.InstancedMesh(geo,new T.MeshBasicMaterial({map:K.blobTex,transparent:true,depthWrite:false}),16);st.blobs.count=0;st.blobs.frustumCulled=false;st.blobs.renderOrder=1;st.scene.add(st.blobs);}
 const i=st.blobs.count++;K.setBlob(i,x,y,z,s,st);return i;};
K.setBlob=(i,x,y,z,s,st)=>{st=st||K.st;const d=K._bd||(K._bd=new T.Object3D());d.position.set(x,y+.04,z);d.rotation.set(0,0,0);d.scale.set(s,1,s*.8);d.updateMatrix();st.blobs.setMatrixAt(i,d.matrix);st.blobs.instanceMatrix.needsUpdate=true;};
/* ตัวละคร glb: ดาวน์โหลดครั้งเดียว (G.L แคช ArrayBuffer) แล้ว parse ใหม่ทุกครั้งที่สร้างตัว · คืน root (userData: mx, clips, act, blob) */
K.char=(name,o)=>{const st=K.st,par=o.p||st.scene;
 return G.L.glb(name).then(buf=>new Promise(res=>{new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).parse(buf,'',g=>{if(!st.scene){res(null);return;}const s=g.scene;
  s.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;if(m.material)m.material.envMapIntensity=.6;}});
  const bb=new T.Box3().setFromObject(s),hh=bb.max.y-bb.min.y||1;s.scale.setScalar((o.h||1.5)/hh);s.position.set(o.x,o.y||0,o.z);s.rotation.y=o.ry||0;par.add(s);
  s.userData.name=name;s.userData.h=o.h||1.5;if(par===st.scene&&o.blob!==false)s.userData.blob=K.addBlob(o.x,o.y||0,o.z,(o.h||1.5)*.55,st);
  const mx=new T.AnimationMixer(s);s.userData.mx=mx;s.userData.clips=g.animations;st.mixers.push(mx);
  K.play(s,o.anim||'Idle',0);if(o.t)mx.update(o.t);res(s);},e=>{console.warn('char parse',name,e);res(null);});}))
  .catch(e=>{console.warn('char fail',name,e);return null;});};
K.play=(s,name,fade)=>{if(!s)return;const u=s.userData,cl=u.clips.find(a=>a.name==name)||u.clips.find(a=>a.name=='Idle');if(!cl)return;const a=u.mx.clipAction(cl);if(u.act===a)return;
 if(!(u.mv&&u.act&&fade!==0&&K.xf&&K.xf(u,a,fade||.28))){a.reset();a.setLoop(T.LoopRepeat,Infinity);a.clampWhenFinished=false;a.play();if(u.act){if(fade===0)u.act.stop();else a.crossFadeFrom(u.act,fade||.25,false);}}u.act=a;u.actName=name;};
/* ท่าครั้งเดียวแล้วกลับท่าเดิม (แตะตัวละคร = ท่าประจำตัว · ทักทาย) */
K.once=(s,name,back,fd)=>{if(!s)return;const u=s.userData,cl=u.clips.find(a=>a.name==name);if(!cl)return;const prev=back||u.actName||'Idle';let a=u.mx.clipAction(cl);if(u.mv&&K.again){a=K.again(u,a,cl);if(!a)return;}
 if(!(u.mv&&u.act&&K.xf&&K.xf(u,a,fd||.3,true))){a.reset();a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.play();if(u.act&&u.act!==a)a.crossFadeFrom(u.act,fd||.2,false);}u.act=a;u.actName=name;
 const fin=e=>{if(e.action!==a)return;u.mx.removeEventListener('finished',fin);if(u.act===a)K.play(s,prev,.3);};u.mx.addEventListener('finished',fin);};
/* HATBUG (4 ธ.ค. 2026 · CONTRACT §19 ข้อ 7): ทิ้งตัวละครออกจากฉาก + ซ่อนเงาวงกลมของมัน (ตัวซ้ำ/ตัวเก่า) — ห้ามมีตัวเดียวกันสองตัวในฉาก */
K.dropChar=(s,st)=>{if(!s)return;st=st||K.st;K.release(s);if(K.LIFE)K.LIFE.drop(st,s);   /* ANIM: ลบตัวที่ทิ้งออกจาก st.life */
    /* TEXLEAK: คืน GPU ของตัวที่ทิ้ง (bone texture + ภาพ/ทรงที่ parse แยกต่อตัว) */
 if(s.userData.blob!=null&&st&&st.blobs){K.setBlob(s.userData.blob,0,-60,0,.01,st);s.userData.blob=null;}
 const mx=s.userData.mx;if(mx&&st&&st.mixers){mx.stopAllAction();const i=st.mixers.indexOf(mx);if(i>=0)st.mixers.splice(i,1);}};
/* HATBUG (CONTRACT §18 · §19 ข้อ 8): วงจรท่าเด็กลานลูกแก้ว — คนหนึ่งนั่งยองเล็ง→ดีด อีกคนยืนดู · ดีด "โดน" (สุ่ม) = คนดูเชียร์ 1 ครั้งสั้นๆ ·
   ไม่โดน = เกาหัว/เฉย · ดีดครบ 2–3 ครั้ง = ผลัดตา (ลุกยืน / นั่งลง) · หันทั้งตัว (root) เข้าหาวงตอนนั่ง กลับมุมเดิมตอนยืน · ไม่มีท่าวนไม่หยุด
   o.get()=>[เด็ก0,เด็ก1] (ตัวอาจถูกแทนทีหลัง) · o.c=[x,z] กลางวง · o.ry=[มุมยืนเดิม] · o.seed · Y.reset() เมื่อวางตัวใหม่
   Y.tick(rd,full): full=false (ช็อตฉากเปิด) = ทำเฉพาะ "ปฏิกิริยาต่อการดีด" ไม่ผลัดตา/ไม่หมุนตัว · Y.log = เหตุการณ์ล่าสุด (เทสต์อ่าน) */
K.yard=o=>{const R=K.rng(o.seed||11),Y={sh:0,n:0,wait:0,q:[],cd:[0,0],log:[]};
 const nm=a=>a&&a.userData&&a.userData.actName||'',stand=a=>/^(Idle|Idle_Neutral|Wave)$/.test(nm(a)),ev=(s)=>{Y.log.push(s);if(Y.log.length>40)Y.log.shift();};
 Y.reset=()=>{Y.sh=0;Y.n=0;Y.wait=2+R()*2.5;Y.q=[];Y.cd=[0,0];};Y.reset();
 Y.tick=(rd,full)=>{const ks=o.get();
  for(let i=Y.q.length-1;i>=0;i--){const e=Y.q[i];e.t-=rd;if(e.t<=0){Y.q.splice(i,1);e.f();}}
  ks.forEach((a,i)=>{Y.cd[i]=Math.max(0,Y.cd[i]-rd);if(!a||!a.userData.act)return;const u=a.userData,ac=u.act,t=ac.time;
   /* จังหวะดีด (เวลาคลิป 0.55 วิ) — ใครสั่งก็ได้ (วงจรนี้/ฉากเปิด) → อีกคนตอบสนอง (มีพัก 5 วิ ไม่เชียร์ถี่) */
   if(u.actName=='Squat_Flick'&&u._ya===ac&&u._yt<.55&&t>=.55){const j=1-i,b=ks[j];
    if(b&&stand(b)&&Y.cd[j]<=0){Y.cd[j]=5;const hit=!full||R()<.5;ev((hit?'hit':'miss')+i);
     Y.q.push({t:.3,f:()=>{if(!stand(b))return;if(hit)K.once(b,'Cheer',nm(b));else if(R()<.4)K.once(b,'Scratch_Head',nm(b));}});}}
   u._ya=ac;u._yt=t;});
  if(!full)return;
  /* หมุนทั้งตัว: นั่ง (Squat_*) = หันเข้ากลางวง · ยืน = มุมเดิม */
  ks.forEach((a,i)=>{if(!a)return;const sq=/^Squat/.test(nm(a)),to=sq?Math.atan2(o.c[0]-a.position.x,o.c[1]-a.position.z):o.ry[i];let dr=((to-a.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;a.rotation.y+=dr*Math.min(1,rd*2.5);});
  const s=ks[Y.sh],w=ks[1-Y.sh];if(!s||!w)return;Y.wait-=rd;if(Y.wait>0)return;
  if(Y.n<2+(Y.sh?1:0)){if(nm(s)!='Squat_Aim'){K.play(s,'Squat_Aim',.3);Y.wait=1;return;}K.once(s,'Squat_Flick','Squat_Aim');Y.n++;ev('flick'+Y.sh);Y.wait=1.25+2.5+R()*3;return;}
  if(!stand(w)){Y.wait=.5;return;}   /* คนดูยังเชียร์/เกาหัวอยู่ → รอ */
  K.once(s,'Squat_Up','Idle');const W=w;Y.q.push({t:.9,f:()=>{if(stand(W))K.once(W,'Squat_Down','Squat_Aim');}});ev('swap'+Y.sh);Y.sh=1-Y.sh;Y.n=0;Y.wait=2.4+R()*2;};
 return Y;};
/* HATBUG r2 (§19 ข้อ 8): ท่าประจำตัวแบบวงจรธรรมชาติ — Idle เป็นหลัก · ท่าทัก (Wave/Beckon) ครั้งเดียวเป็นครั้งคราว (สุ่มห่าง every[0]–every[1] วิ)
   หรือเมื่อมีเหตุ: Y.poke(key) (เปิดฉาก/แตะ) · ผู้เล่นเดินเข้าใกล้ (o.near = {r, who:()=>Object3D|null}) ทักครั้งเดียวต่อการเข้ามา · ไม่ทักซ้อนท่าอื่น (ต้องอยู่ใน idle)
   Y.add(key,get,{idle,gest:[...],every:[8,15],near,on:()=>bool}) · Y.tick(d) ใช้เวลาแอนิเมชัน · Y.log เหตุการณ์ล่าสุด */
K.ambient=seed=>{const R=K.rng(seed||17),Y={E:{},log:[]};
 const nx=e=>e.every[0]+R()*(e.every[1]-e.every[0]);
 Y.add=(key,get,c)=>{const e=Object.assign({get,idle:'Idle',gest:['Wave'],every:[8,15],near:null,on:null,inN:false},c||{});e.t=nx(e)*.7;Y.E[key]=e;return Y;};
 Y.poke=(key,g)=>{const e=Y.E[key],a=e&&e.get();if(!a||!a.userData.act||a.userData.actName!==e.idle||(e.on&&!e.on()))return false;
  K.once(a,g||e.gest[Math.floor(R()*e.gest.length)%e.gest.length],e.idle);e.t=nx(e);Y.log.push(key);if(Y.log.length>30)Y.log.shift();return true;};
 Y.tick=d=>{for(const k in Y.E){const e=Y.E[k],a=e.get();if(!a)continue;
  if(e.near){const w=e.near.who&&e.near.who(),inn=!!w&&Math.hypot(w.position.x-a.position.x,w.position.z-a.position.z)<e.near.r;if(inn&&!e.inN&&!Y.poke(k,e.near.gest)){const F=a.userData.life;if(F)F.far=0;}e.inN=inn;}   /* MARKET36 (ผู้ตรวจ M2): กำลังทำท่าของฉากอยู่ = ถือว่าทักแล้ว K.LIFE ไม่ทัก Wave ซ้อน */
  e.t-=d;if(e.t<=0){if(!Y.poke(k))e.t=1.5;}}};
 return Y;};
/* HATBUG r3 (§19 ข้อ 8 ท่ากิจกรรม): ทำเป็นชุดแล้วพัก — คลิปงานวน n ครั้ง (reps) → พัก rest วิ (Idle · บางครั้งยืดตัว stretch ครั้งเดียว) → ชุดใหม่
   B.add(key,get,{clip,reps:[4,8],rest:[3,6],idle:'Idle',stretch}) · clip:null = ยืนเฉยจนมีเหตุ · B.burst(key,clip,n) = ทำสั้นๆ n ครั้งตามเหตุ (เช่นตีระฆังตอนรถไฟเข้า) แล้วพัก
   B.tick(d) ใช้เวลาแอนิเมชัน · B.log เหตุการณ์ล่าสุด (เทสต์/ดีบัก) */
K.bout=seed=>{const R=K.rng(seed||41),B={E:{},log:[]};
 const rr=a=>a[0]+R()*(a[1]-a[0]),dur=(a,c)=>{const x=a.userData.clips.find(q=>q.name==c);return x?x.duration:1;},lg=s=>{B.log.push(s);if(B.log.length>40)B.log.shift();};
 const work=(e,a,c,n)=>{K.play(a,c,.3);e.st='work';e.t=n*dur(a,c);lg(e.key+':'+c+'x'+n);};
 B.add=(key,get,c)=>{B.E[key]=Object.assign({key,get,clip:null,reps:[4,8],rest:[3,6],idle:'Idle',stretch:null,st:'rest',t:.5+R()*2},c||{});return B;};
 B.burst=(key,c,n)=>{const e=B.E[key],a=e&&e.get();if(!a||!a.userData.act)return false;work(e,a,c,n);return true;};
 B.tick=d=>{for(const k in B.E){const e=B.E[k],a=e.get();if(!a||!a.userData.act)continue;e.t-=d;if(e.t>0)continue;
  if(e.st=='work'){e.st='rest';const sx=e.stretch&&R()<.6;if(sx&&K.MV&&K.MV.on)K.once(a,e.stretch,e.idle,.55);else{K.play(a,e.idle,.35);if(sx)K.once(a,e.stretch,e.idle);}e.t=rr(e.rest);lg(k+':rest');}
  else if(e.clip)work(e,a,e.clip,Math.round(rr(e.reps)));else e.t=1e9;}};
 return B;};
/* ===================== ฉบับรวม: ส่วนเพิ่ม ===================== */
const cm={};
K.clothMat=k=>cm[k]||(cm[k]=new T.MeshStandardMaterial({map:K.cloth[k](),roughness:.95,side:T.DoubleSide,emissive:K.lin(0x221a12),emissiveIntensity:.5}));
/* ลมชุดเดียวทั้งฉาก (ART_BIBLE §6): คำนวณใน vertex shader จาก uTime + ตำแหน่งโลก · ระลอกลมวิ่งตามทิศ */
K.windify=(m,type)=>{m.onBeforeCompile=sh=>{sh.uniforms.uTime=K.U.uTime;
  sh.vertexShader='uniform float uTime;\nattribute float windW;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  { vec3 wp=(modelMatrix*vec4(transformed,1.)).xyz;
    float gust=.55+.45*sin(dot(wp.xz,vec2(.19,.08))-uTime*.9);
    float a=sin(uTime*1.3+wp.x*.35+wp.z*.25)*.6+sin(uTime*3.7+wp.x*1.3+wp.y*2.)*.18;
    float w=windW*${K.night?'.6':'1.'};
    ${type==1?'transformed.x+=a*.10*w*gust;transformed.z+=cos(uTime*1.1+wp.z*.3)*.06*w*gust;transformed.y+=sin(uTime*2.3+wp.x*2.)*.02*w;':''}
    ${type==2?'transformed.z+=(a*.24+.08)*w*gust;transformed.x+=sin(uTime*2.1+wp.y*3.+wp.x)*.06*w;':''}
    ${type==3?'transformed.y+=sin(uTime*1.2+wp.x*.7)*.05;':''}
    ${type==4?'transformed.y+=a*.05*w*gust;transformed.x+=a*.05*w;':''}
  }`);};
 m.customProgramCacheKey=()=>'wind'+type+(K.night?'n':'d');return m;};
/* คีย์วัสดุสำหรับการรวม: สีย้ายไปอยู่ใน vertex color → วัสดุสีต่างกันรวมเป็นก้อนเดียวได้ */
K.matInfo=(m,o)=>{const w=o.userData.wind||0;
 if(m.isMeshStandardMaterial){const em=!m.map&&m.emissive&&m.emissiveIntensity>0&&(m.emissive.r+m.emissive.g+m.emissive.b)>.05;
  if(em){const c=m.color.clone().multiplyScalar(.2).add(m.emissive.clone().multiplyScalar(m.emissiveIntensity*.8));return {key:'emis',kind:'emis',vcol:c};}
  const rb=m.roughness<.25?0:m.roughness<.7?1:2,mb=m.metalness>.3?1:0;
  return {key:['std',m.map?m.map.uuid:'-',m.emissiveMap?m.emissiveMap.uuid:'-',rb,mb,m.side,m.transparent?'t'+m.opacity.toFixed(2):'o',w,(m.envMapIntensity||1).toFixed(1),m.vertexColors?'vc':''].join('|'),kind:'std',src:m,vcol:m.vertexColors?new T.Color(1,1,1):m.color.clone(),wind:w};}
 if(m.isMeshBasicMaterial)return {key:['basic',m.map?m.map.uuid:'-',m.transparent,m.opacity.toFixed(2),m.blending,m.side,m.depthWrite].join('|'),kind:'basic',src:m,vcol:m.color.clone()};
 return null;};
const bakeRm=new Set();let bakeT=0;
K.bakeFree=()=>{bakeT=0;if(!bakeRm.size)return;const U=usedLive(null);bakeRm.forEach(g=>{if(!U.g.has(g))g.dispose();});bakeRm.clear();};
/* รวม mesh ทั้งกลุ่ม root ตามวัสดุ → 1 draw call ต่อวัสดุ (ต่อย่าน) */
K.bake=(root,o)=>{o=o||{};root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert();const B=new Map(),bbs=[],rm=[];
 const kept=x=>{for(let p=x;p&&p!==root;p=p.parent)if(p.userData.keep||p.userData.q)return true;return false;};   /* กลุ่มตามระดับ (userData.q) รวมแยกของมันเอง */
 root.traverse(x=>{if(x.userData.bb){const p=new T.Vector3();x.getWorldPosition(p).applyMatrix4(inv);bbs.push([p,x.userData.bb]);rm.push(x);return;}
  if(!x.isMesh||x.isInstancedMesh||x.isSkinnedMesh||kept(x)||x.name.startsWith('baked:')||x.name.startsWith('bb'))return;const ms=Array.isArray(x.material)?x.material:[x.material];if(ms.some(m=>!m||m.isShaderMaterial))return;
  const M=new T.Matrix4().multiplyMatrices(inv,x.matrixWorld),g=x.geometry,n=g.index?g.index.count:g.attributes.position.count;
  const grs=Array.isArray(x.material)&&g.groups.length?g.groups:[{start:0,count:n,materialIndex:0}];let ok=true;
  const its=grs.map(gr=>{const m=Array.isArray(x.material)?x.material[gr.materialIndex]:x.material,inf=m&&K.matInfo(m,x);if(!inf){ok=false;return null;}return [inf,{g,M,s:gr.start,c:Math.min(gr.count,n-gr.start),col:inf.vcol,wind:x.userData.wind||0,ww:x.userData.windW==null?1:x.userData.windW,cast:x.castShadow&&!x.userData.noShadow}];});
  if(!ok)return;its.forEach(([inf,it])=>{if(!B.has(inf.key))B.set(inf.key,{inf,items:[]});B.get(inf.key).items.push(it);});rm.push(x);});
 rm.forEach(x=>{if(x.parent)x.parent.remove(x);if(x.geometry)bakeRm.add(x.geometry);});if(!bakeT)bakeT=setTimeout(K.bakeFree,0);   /* TEXLEAK: ชิ้นต้นฉบับที่รวมแล้ว (อาจอัปโหลดไปแล้วถ้าฉากเรนเดอร์ระหว่าง build) → คืน GPU ถ้าไม่มีใครใช้ */
 const out=[],v=new T.Vector3(),nn=new T.Vector3(),nm=new T.Matrix3();
 B.forEach(({inf,items})=>{let nv=0,ni=0;items.forEach(it=>{nv+=it.g.attributes.position.count;ni+=it.c;});
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),C=new Float32Array(nv*3),Wt=new Float32Array(nv),I=new Uint32Array(ni);let bv=0,bi=0,cast=false;
  items.forEach(it=>{const g=it.g,PA=g.attributes.position,NA=g.attributes.normal,UA=g.attributes.uv,CA=g.attributes.color,ix=g.index;nm.getNormalMatrix(it.M);cast=cast||it.cast;
   let ylo=0;if(it.wind==2){ylo=1e9;for(let i=0;i<PA.count;i++)ylo=Math.min(ylo,PA.getY(i));}
   for(let i=0;i<PA.count;i++){v.fromBufferAttribute(PA,i);const ly=v.y;v.applyMatrix4(it.M);const q=(bv+i)*3;P[q]=v.x;P[q+1]=v.y;P[q+2]=v.z;
    if(NA){nn.fromBufferAttribute(NA,i).applyMatrix3(nm).normalize();N[q]=nn.x;N[q+1]=nn.y;N[q+2]=nn.z;}
    if(UA){U[(bv+i)*2]=UA.getX(i);U[(bv+i)*2+1]=UA.getY(i);}
    let r=it.col.r,gg=it.col.g,b=it.col.b;if(CA){r*=CA.getX(i);gg*=CA.getY(i);b*=CA.getZ(i);}C[q]=r;C[q+1]=gg;C[q+2]=b;
    Wt[bv+i]=it.wind==2?Math.min(1,Math.max(0,-ly/Math.max(.2,-ylo)))*it.ww:it.ww;}
   for(let j=0;j<it.c;j++)I[bi+j]=(ix?ix.getX(it.s+j):it.s+j)+bv;bv+=PA.count;bi+=it.c;});
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(P,3));geo.setAttribute('normal',new T.BufferAttribute(N,3));geo.setAttribute('uv',new T.BufferAttribute(U,2));geo.setAttribute('color',new T.BufferAttribute(C,3));
  if(inf.wind)geo.setAttribute('windW',new T.BufferAttribute(Wt,1));geo.setIndex(new T.BufferAttribute(I,1));geo.computeBoundingSphere();
  let mat;if(inf.kind=='emis')mat=new T.MeshBasicMaterial({vertexColors:true});
  else if(inf.kind=='basic'){const s=inf.src;mat=new T.MeshBasicMaterial({vertexColors:true,map:s.map,transparent:s.transparent,opacity:s.opacity,blending:s.blending,side:s.side,depthWrite:s.depthWrite});}
  else{const s=inf.src;mat=new T.MeshStandardMaterial({vertexColors:true,map:s.map,roughness:s.roughness,metalness:s.metalness,side:s.side,transparent:s.transparent,opacity:s.opacity,emissive:s.emissive,emissiveIntensity:s.emissiveIntensity,emissiveMap:s.emissiveMap,envMapIntensity:s.envMapIntensity});if(inf.wind)K.windify(mat,inf.wind);}
  const me=new T.Mesh(geo,mat);me.castShadow=cast&&inf.kind=='std'&&!mat.transparent;me.receiveShadow=inf.kind!='emis';me.name='baked:'+inf.key.slice(0,40);root.add(me);out.push(me);});
 if(bbs.length){[1,0].forEach(add=>{const L=bbs.filter(b=>b[1].add==add);if(L.length){const me=K.bbMesh(L,add);root.add(me);out.push(me);}});}
 return out;};
/* billboard รวม: เมฆ หมอก แสงไฟ = 2 draw call ต่อกลุ่ม (หันหาจอใน vertex shader) */
K.bbMesh=(L,add)=>{const n=L.length,P=new Float32Array(n*12),Cn=new Float32Array(n*8),Sz=new Float32Array(n*8),Cl=new Float32Array(n*16),Dr=new Float32Array(n*4),I=[];
 L.forEach(([p,b],i)=>{[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].forEach((c,k)=>{const q=i*4+k;P.set([p.x,p.y,p.z],q*3);Cn.set(c,q*2);Sz.set([b.sx,b.sy],q*2);Cl.set([b.c.r,b.c.g,b.c.b,b.a],q*4);Dr[q]=b.d;});I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('corner',new T.BufferAttribute(Cn,2));g.setAttribute('bsize',new T.BufferAttribute(Sz,2));g.setAttribute('bcol',new T.BufferAttribute(Cl,4));g.setAttribute('drift',new T.BufferAttribute(Dr,1));g.setIndex(I);
 const m=new T.ShaderMaterial({uniforms:{map:{value:add?K.glowTex:K.puffTex},uTime:K.U.uTime,uLin:K.U.uLin},transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,
  vertexShader:'attribute vec2 corner;attribute vec2 bsize;attribute vec4 bcol;attribute float drift;uniform float uTime;varying vec2 vUv;varying vec4 vC;void main(){vUv=corner+.5;vC=bcol;vec3 p=position;if(drift!=0.)p.x=mod(p.x+drift*uTime+260.,520.)-260.;vec4 mv=modelViewMatrix*vec4(p,1.);mv.xy+=corner*bsize;gl_Position=projectionMatrix*mv;}',
  /* หมอก/เมฆ (ผสมปกติ): เมื่อผสมใน linear (หลังภาพ) ลด alpha เป็น a^1.5 ให้ทึบเท่ากับผสมใน sRGB ของระดับกลาง/ต่ำ */
  fragmentShader:'uniform sampler2D map;uniform float uLin;varying vec2 vUv;varying vec4 vC;void main(){vec4 t=texture2D(map,vUv);float a=vC.a*t.a;'+(add?'':'a=mix(a,pow(a,1.5),uLin);')+'gl_FragColor=vec4(vC.rgb*t.rgb,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const me=new T.Mesh(g,m);me.frustumCulled=false;me.renderOrder=add?3:2;me.name='bb'+add;return me;};
/* ฝน: LineSegments 1 draw · ขยับใน vertex shader (CPU ≈ 0) · ความแรงแยกภาค (uReg: x,z,รัศมี,ความแรง) + ฝนทั้งเมือง (uAll) */
K.rain=(n,c,sz,slant,o)=>{o=o||{};const P=new Float32Array(n*6),E=new Float32Array(n*2),S=new Float32Array(n*2),Wv=new Float32Array(n*2),r=K.rng(11);
 for(let i=0;i<n;i++){const x=c[0]+(r()-.5)*sz[0],y=c[1]+(r()-.5)*sz[1],z=c[2]+(r()-.5)*sz[2],sp=16+r()*8,w=r();P.set([x,y,z,x,y,z],i*6);E.set([0,1],i*2);S.set([sp,sp],i*2);Wv.set([w,w],i*2);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('aEnd',new T.BufferAttribute(E,1));g.setAttribute('aSpd',new T.BufferAttribute(S,1));g.setAttribute('aW',new T.BufferAttribute(Wv,1));
 const regs=(o.regs||[]).concat([[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]]).slice(0,4).map(a=>new T.Vector4(...a));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:K.U.uTime,uAll:{value:o.all==null?1:o.all},uReg:{value:regs},uC:{value:new T.Vector3(...c)},uS:{value:new T.Vector3(...sz)},uCol:{value:K.col(o.col||0xdfe8f0,0)},uOp:{value:o.op||.46}},
  vertexShader:'attribute float aEnd;attribute float aSpd;attribute float aW;uniform float uTime;uniform float uAll;uniform vec4 uReg[4];uniform vec3 uC;uniform vec3 uS;varying float vA;\nvoid main(){float lo=uC.y-uS.y*.5;float y=mod(position.y-lo-aSpd*uTime,uS.y)+lo;float L=.55+aW*.45;\nvec3 p=vec3(position.x+('+slant.toFixed(3)+')*L*aEnd,y-L*aEnd,position.z);\nfloat k=uAll;for(int i=0;i<4;i++){float d=length(p.xz-uReg[i].xy);k=max(k,uReg[i].w*(1.-smoothstep(uReg[i].z*.6,uReg[i].z,d)));}\nvA=step(aW,k)*(1.-aEnd*.75);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:'uniform vec3 uCol;uniform float uOp;varying float vA;void main(){if(vA<.01)discard;gl_FragColor=vec4(uCol,uOp*vA);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const L=new T.LineSegments(g,m);L.frustumCulled=false;K.scene.add(L);return L;};
/* จุดลอย (หิ่งห้อย ฝุ่นแดง ใบไม้ปลิว): Points 1 draw ต่อชนิด ขยับใน shader */
K.motes=(n,c,sz,o)=>{o=o||{};const P=new Float32Array(n*3),Ph=new Float32Array(n),r=K.rng(o.seed||2);for(let i=0;i<n;i++){P.set([c[0]+(r()-.5)*sz[0],c[1]+r()*sz[1],c[2]+(r()-.5)*sz[2]],i*3);Ph[i]=r()*6.28;}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('ph',new T.BufferAttribute(Ph,1));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:o.normal?T.NormalBlending:T.AdditiveBlending,uniforms:{uTime:K.U.uTime,uCol:{value:K.col(o.col||0xe8ff8a,0)},uSize:{value:o.size||.5},uAmp:{value:o.amp||.6},uDrift:{value:new T.Vector3(...(o.drift||[0,0,0]))},uBlink:{value:o.blink==null?1:o.blink},uOp:{value:o.op||1}},
  vertexShader:'attribute float ph;uniform float uTime,uSize,uAmp,uBlink;uniform vec3 uDrift;varying float vA;void main(){vec3 p=position+vec3(sin(uTime*.5+ph)*uAmp,sin(uTime*.8+ph*2.)*uAmp*.5,cos(uTime*.4+ph)*uAmp)+uDrift*sin(uTime*.3+ph);\nvA=mix(1.,.5+.5*sin(uTime*1.7+ph*3.),uBlink);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=uSize*600./-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 uCol;uniform float uOp;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d);gl_FragColor=vec4(uCol,a*vA*uOp);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const pt=new T.Points(g,m);pt.frustumCulled=false;K.scene.add(pt);return pt;};
K.fireflies=(n,c,sz)=>K.motes(n,c,sz,{col:0xe8ff8a,size:.42,amp:.6});
K.stars=(n)=>{const P=new Float32Array(n*3),Ph=new Float32Array(n),r=K.rng(31);for(let i=0;i<n;i++){const a=r()*6.28,e=.06+r()*.9;P.set([Math.cos(a)*Math.cos(e)*240,Math.sin(e)*240,Math.sin(a)*Math.cos(e)*240],i*3);Ph[i]=r()*6.28;}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('ph',new T.BufferAttribute(Ph,1));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:K.U.uTime},vertexShader:'attribute float ph;uniform float uTime;varying float vA;void main(){vA=.55+.45*sin(uTime*1.3+ph*5.);vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=2.2+fract(ph)*2.6;gl_Position=projectionMatrix*mv;}',fragmentShader:'varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.97,.88,smoothstep(.5,.1,d)*vA);}'});
 const pt=new T.Points(g,m);pt.frustumCulled=false;K.scene.add(pt);return pt;};
/* ต้นจามจุรี: ลำต้นเตี้ยใหญ่ กิ่งแผ่ ทรงพุ่มร่มกว้าง */
K.raintree=(p,x,z,R,seed)=>{const g=new T.Group();g.position.set(x,0,z);p.add(g);const r=K.rng(seed||5),bark=K.M(0x4f3a2c,.95);
 K.cyl(.45,.75,2.6,bark,0,1.3,0,g,10);
 for(let i=0;i<6;i++){const a=i*1.047+r()*.4,b=K.cyl(.14,.32,R*.85,bark,Math.cos(a)*R*.3,3.1,Math.sin(a)*R*.3,g,7);b.rotation.z=-Math.cos(a)*1.05;b.rotation.x=Math.sin(a)*1.05;}
 const LC=[0x41702f,0x4d8236,0x386428,0x5a8f3c];
 for(let i=0;i<18;i++){const a=r()*6.28,d=i<4?R*.25*r():R*(.45+r()*.5),s=K.blob(R*(.3+r()*.16),K.M(LC[i%4],.85),(seed||5)*13+i);
  s.position.set(Math.cos(a)*d,4.3+r()*.7-(d/R)*.9,Math.sin(a)*d);s.scale.y=.42;s.userData.wind=1;s.userData.windW=.3+d/R*.7;g.add(s);}
 return g;};
/* ---------- จางของที่บังกล้อง (K.cut · P1 รอบ 2) ----------
   ของที่อยู่ "ระหว่างกล้องกับเป้า" (กรวยจากกล้อง → เป้า รัศมีที่เป้า = r) และของที่ "ชิดกล้อง" (< near) จางแบบ dither (ไม่ต้องเรียงความโปร่งใส · เงายังอยู่)
   ใช้กับวัสดุของสิ่งก่อสร้าง/ต้นไม้เท่านั้น (K.cutScan เลือกตามกลุ่ม) · พื้น/ราง/หญ้า/ตัวละครไม่จาง · ค่าใน uniform กลาง K.CUT (ปิด = on 0)
   set({c:[x,y,z], r, near, end, y, on, min, veg}) · end = ส่วนของเส้นกล้อง→เป้าที่จาง (0.6 = จางเฉพาะของที่อยู่ใกล้กล้องกว่า 60% ของระยะ) · y = ใต้ความสูงนี้ไม่จาง
   veg = 1 → จางเฉพาะพืช/ผ้า (วัสดุที่ scan ติดป้าย 'v': ต้นไม้ instanced ของ P3 + วัสดุที่ไหวตามลม) — ภาพรวมใช้แบบนี้ (เรือน/สถานีไม่หาย) */
K.CUT={uCutC:{value:new T.Vector3()},uCutP:{value:new T.Vector4(0,0,.6,.35)},uCutO:{value:new T.Vector3(0,0,0)}};
K.cut={set(o){const U=K.CUT;if(o.c)U.uCutC.value.set(o.c[0],o.c[1],o.c[2]);const P=U.uCutP.value;if(o.r!=null)P.x=o.r;if(o.near!=null)P.y=o.near;if(o.end!=null)P.z=o.end;if(o.y!=null)P.w=o.y;
  if(o.on!=null)U.uCutO.value.x=o.on;if(o.min!=null)U.uCutO.value.y=o.min;if(o.veg!=null)U.uCutO.value.z=o.veg;},
 off(){K.CUT.uCutO.value.x=0;},
 patch(m,veg){if(!m||m.userData.cut||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial)||m.transparent)return false;m.userData.cut=veg?2:1;
  const ob=m.onBeforeCompile,k0=String(m.customProgramCacheKey());   /* คีย์เดิม (โค้ด onBeforeCompile ชั้นใน) ต้องจับก่อนห่อ ไม่งั้นทุกวัสดุได้คีย์เดียวกัน */
  m.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);Object.assign(sh.uniforms,K.CUT);
   sh.vertexShader='varying vec3 vCutW;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 cw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\ncw=instanceMatrix*cw;\n#endif\nvCutW=(modelMatrix*cw).xyz;}');
   sh.fragmentShader='varying vec3 vCutW;uniform vec3 uCutC;uniform vec4 uCutP;uniform vec3 uCutO;\nconst float CUTB[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);\n'+
    sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(uCutO.x>0.&&vCutW.y>uCutP.w'+(veg?'':'&&uCutO.z<.5')+'){vec3 dv=uCutC-cameraPosition,wv=vCutW-cameraPosition;float t=dot(wv,dv)/max(dot(dv,dv),1e-4),a=1.;'+
     'if(t>0.&&t<uCutP.z){float R=uCutP.x*t,d=length(wv-dv*t);a=smoothstep(R*.72,R,d)+smoothstep(uCutP.z*.85,uCutP.z,t);}'+
     'a=min(a,smoothstep(uCutP.y*.55,uCutP.y,length(wv)));a=mix(1.,max(a,uCutO.y),uCutO.x);ivec2 q=ivec2(mod(gl_FragCoord.xy,4.));if(a<(CUTB[q.x+q.y*4]+.5)/16.)discard;}');};
  m.customProgramCacheKey=()=>k0+(veg?'|cutv':'|cut');m.needsUpdate=true;return true;},
 /* เลือกวัสดุในกลุ่มที่ชื่ออยู่ใน names (เช่น ['center','isan','p3s','p3']) · ข้าม SkinnedMesh/โปร่งใส/ShaderMaterial · เรียกซ้ำได้ (วัสดุที่ทำแล้วข้าม) */
 /* veg = ต้นไม้/พืช instanced ของ P3 (รวมกล้วย พุ่มเข็ม/ชบา กะหล่ำ — CUTG_TODO ของ P3d) หรือวัสดุไหวตามลม
    พืชที่ใช้วัสดุ atlas ร่วมกับของที่ไม่ใช่พืช (patch เป็นแบบไม่ใช่พืชไปแล้ว) → ใช้สำเนาวัสดุสำหรับพืช 1 ชุดต่อวัสดุ (WeakMap · ไม่เพิ่ม draw call) */
 VEG:/^p3i:(tree|palm|bamboo|banana|bush_|cabbage)/,_vc:new WeakMap(),
 vegMat(m){if(!m||m.userData.cut!==1)return m;let c=K.cut._vc.get(m);if(!c){c=m.clone();delete c.userData.cut;K.cut._vc.set(m,c);}return c;},
 scan(root,names){let n=0;const walk=(o,on)=>{on=on||names.indexOf(o.name)>=0;
   if(on&&o.isMesh&&!o.isSkinnedMesh){const veg=K.cut.VEG.test(o.name)||!!(o.geometry&&o.geometry.attributes.windW);
    if(veg){if(Array.isArray(o.material))o.material=o.material.map(K.cut.vegMat);else o.material=K.cut.vegMat(o.material);}
    [].concat(o.material).forEach(m=>{if(K.cut.patch(m,veg))n++;});}
   for(const c of o.children)walk(c,on);};if(root)walk(root,false);return n;}};
/* นับ draw call / สามเหลี่ยม ของเฟรมล่าสุด (รวม shadow pass) */
K.stats=()=>({calls:K.r.info.render.calls,tris:K.r.info.render.triangles,geos:K.r.info.memory.geometries,tex:K.r.info.memory.textures,progs:(K.r.info.programs||[]).length});
[K.glowTex,K.puffTex,K.zinc,K.thatch,K.plank,K.blobTex].forEach(t=>{t.userData=t.userData||{};t.userData.keep=true;K.keepT.add(t);});
})();

/* ===================== P3: ชุดโมเดลยกระดับ (ฟังก์ชันใหม่ ลงท้ายด้วย 2 — ไม่แตะฟังก์ชันเดิมของ P1) =====================
   หลัก: texture แผ่นเดียว (atlas 512 วาด canvas) + สี/เงาอบใน vertex color → K.bake รวมเป็น 1 draw ต่อย่าน
   ของซ้ำ (หญ้า) = InstancedMesh 1 draw · ควัน/ใบไม้ร่วง = Points 1 draw (ขยับใน shader) · 4 ระดับคุณภาพผ่าน K.lodWatch2 */
(function(){
const T=THREE,K=window.K,N=K.noise;
const PAD=3/512,cuv=(c,u,v)=>[(c%4)*.25+PAD+u*(.25-2*PAD),1-((c>>2)*.25+PAD+v*(.25-2*PAD))];
const CL=K.CELL2={thatch:0,plankV:1,plankH:2,pakon:3,zinc:4,plaster:5,louver:6,tile:7,weave:8,white:9,car:10,door:11,bark:12,awning:13,stone:14,leaf:15};
let AT=null;const am={};
K.atlas2=()=>{if(AT)return AT;const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d'),r=K.rng(41);
 const cell=(i,fn)=>{g.save();g.translate((i%4)*128,(i>>2)*128);g.beginPath();g.rect(0,0,128,128);g.clip();fn();g.restore();g.globalAlpha=1;};
 const fill=(c2)=>{g.fillStyle=c2;g.fillRect(0,0,128,128);},ln=(x0,y0,x1,y1,c2,w)=>{g.strokeStyle=c2;g.lineWidth=w||1;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();};
 const vg=(y0,y1,c0,c1)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,c0);q.addColorStop(1,c1);g.fillStyle=q;g.fillRect(0,y0,128,y1-y0);};
 const grain=(n,vert,a)=>{for(let i=0;i<n;i++){const x=r()*128,y=r()*128,l=8+r()*30;ln(x,y,vert?x+(r()-.5)*2:x+l,vert?y+l:y+(r()-.5)*2,i%2?'rgba(60,36,18,'+a+')':'rgba(255,235,200,'+a+')',1);}};
 cell(0,()=>{fill('#c2a76a');for(let i=0;i<900;i++){const x=r()*128,y=r()*128-10,l=12+r()*30;ln(x,y,x+(r()-.5)*5,y+l,['rgba(120,92,44,.55)','rgba(232,214,150,.5)','rgba(160,130,70,.5)','rgba(246,232,176,.4)','rgba(96,74,38,.5)'][i%5],1+r());}
  vg(0,44,'rgba(52,30,10,.62)','rgba(52,30,10,0)');vg(96,128,'rgba(255,244,196,0)','rgba(255,244,196,.3)');for(let i=0;i<40;i++){const x=r()*128;ln(x,112+r()*8,x+(r()-.5)*3,128,'rgba(70,48,20,.5)',1.5);}});
 cell(1,()=>{fill('#d6c3a0');for(let x=0;x<128;x+=16){g.fillStyle='rgba(50,30,14,'+(r()*.2).toFixed(2)+')';g.fillRect(x,0,16,128);g.fillStyle='rgba(30,16,8,.6)';g.fillRect(x+15,0,1.5,128);g.fillStyle='rgba(255,240,210,.22)';g.fillRect(x,0,1,128);if(r()>.5){g.fillStyle='rgba(60,34,16,.5)';g.beginPath();g.ellipse(x+4+r()*8,r()*128,2.5,4,0,0,7);g.fill();}}
  grain(240,1,.13);vg(92,128,'rgba(34,40,22,0)','rgba(34,40,22,.42)');vg(0,22,'rgba(20,10,4,.35)','rgba(20,10,4,0)');for(let i=0;i<8;i++){g.fillStyle='rgba(30,20,12,.55)';g.fillRect(4+i*16,60+((i*7)%5),2,2);}});
 cell(2,()=>{fill('#d2bf9c');for(let y=0;y<128;y+=16){g.fillStyle='rgba(50,30,14,'+(r()*.22).toFixed(2)+')';g.fillRect(0,y,128,16);g.fillStyle='rgba(24,12,6,.62)';g.fillRect(0,y+14,128,2);g.fillStyle='rgba(255,240,210,.25)';g.fillRect(0,y,128,1.2);
   for(let k=0;k<2;k++){const x=r()*128;g.fillStyle='rgba(30,16,8,.5)';g.fillRect(x,y,1.2,14);}}
  grain(240,0,.13);vg(88,128,'rgba(40,44,26,0)','rgba(40,44,26,.4)');for(let i=0;i<16;i++){const x=r()*128,y=r()*100;g.fillStyle='rgba(60,40,24,.16)';g.fillRect(x,y,2+r()*3,14+r()*26);}});
 cell(3,()=>{fill('#cfb991');grain(160,1,.1);for(let i=0;i<2;i++)for(let j=0;j<2;j++){const x=6+i*62,y=6+j*62;g.fillStyle='rgba(40,22,10,.3)';g.fillRect(x,y,54,54);g.fillStyle='rgba(20,10,4,.55)';g.fillRect(x,y,54,2.5);g.fillRect(x,y,2.5,54);g.fillStyle='rgba(255,236,200,.3)';g.fillRect(x,y+52,54,2);g.fillRect(x+52,y,2,54);
   g.fillStyle='rgba(255,236,200,.12)';g.fillRect(x+10,y+10,34,34);g.strokeStyle='rgba(30,16,8,.4)';g.strokeRect(x+10,y+10,34,34);}
  vg(96,128,'rgba(30,30,16,0)','rgba(30,30,16,.35)');});
 cell(4,()=>{for(let x=0;x<128;x+=8){const q=g.createLinearGradient(x,0,x+8,0);q.addColorStop(0,'#8e8c85');q.addColorStop(.45,'#d2cfc6');q.addColorStop(1,'#84827b');g.fillStyle=q;g.fillRect(x,0,8,128);}
  g.fillStyle='rgba(40,36,30,.5)';g.fillRect(0,62,128,2);for(let i=0;i<46;i++){const x=r()*128,y=i<20?58+r()*14:r()*128,h=6+r()*30;g.fillStyle='rgba(158,82,40,'+(.1+r()*.26).toFixed(2)+')';g.beginPath();g.ellipse(x,y+h*.4,2+r()*7,h*.5,0,0,7);g.fill();}
  vg(100,128,'rgba(120,60,30,0)','rgba(120,60,30,.34)');for(let i=0;i<10;i++){const x=r()*128;ln(x,r()*60,x,128,'rgba(110,60,30,.3)',1+r()*2);}});
 cell(5,()=>{fill('#efe8da');for(let i=0;i<30;i++){g.fillStyle='rgba(120,108,86,.07)';g.beginPath();g.ellipse(r()*128,r()*128,10+r()*26,8+r()*18,r()*3,0,7);g.fill();}
  for(let i=0;i<16;i++){const x=r()*128,l=18+r()*70,q=g.createLinearGradient(0,0,0,l);q.addColorStop(0,'rgba(60,70,52,.3)');q.addColorStop(1,'rgba(60,70,52,0)');g.fillStyle=q;g.fillRect(x,0,2+r()*7,l);}
  vg(100,128,'rgba(70,56,40,0)','rgba(70,56,40,.5)');for(let i=0;i<4;i++){let x=r()*128,y=r()*90;g.strokeStyle='rgba(60,48,38,.5)';g.lineWidth=.8;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=(r()-.5)*14;y+=4+r()*8;g.lineTo(x,y);}g.stroke();}
  for(let k=0;k<5;k++){g.fillStyle='rgba(176,96,62,.5)';g.fillRect(86+(k%2)*5+(k>>1)*9.5,104+(k>>1)*5,9,4);}});
 cell(6,()=>{fill('#e4ddce');for(let y=8;y<120;y+=7){g.fillStyle='rgba(0,0,0,.4)';g.fillRect(8,y+4,112,2.4);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(8,y,112,1.2);}
  g.strokeStyle='rgba(40,30,22,.55)';g.lineWidth=5;g.strokeRect(3,3,122,122);g.fillStyle='rgba(40,30,22,.5)';g.fillRect(61,3,5,122);vg(90,128,'rgba(40,30,20,0)','rgba(40,30,20,.25)');
  for(let i=0;i<10;i++){g.fillStyle='rgba(255,255,255,.3)';g.fillRect(r()*128,r()*128,3+r()*8,2+r()*5);}});
 cell(7,()=>{fill('#d8c2a8');for(let y=0;y<128;y+=16)for(let x=-8;x<128;x+=16){const X=x+((y/16)%2?8:0);g.fillStyle='rgba(60,26,12,'+(r()*.26).toFixed(2)+')';g.fillRect(X,y,16,16);const q=g.createLinearGradient(0,y,0,y+16);q.addColorStop(0,'rgba(30,12,6,.5)');q.addColorStop(.3,'rgba(30,12,6,0)');q.addColorStop(1,'rgba(255,230,200,.16)');g.fillStyle=q;g.fillRect(X,y,16,16);
   g.strokeStyle='rgba(40,18,10,.5)';g.lineWidth=1.2;g.beginPath();g.moveTo(X,y);g.lineTo(X,y+10);g.quadraticCurveTo(X+8,y+19,X+16,y+10);g.stroke();}
  for(let i=0;i<22;i++){g.fillStyle='rgba(74,92,52,.22)';g.beginPath();g.ellipse(r()*128,r()*128,3+r()*7,2+r()*4,0,0,7);g.fill();}});
 cell(8,()=>{fill('#d6c28c');for(let y=0;y<128;y+=16)for(let x=0;x<128;x+=16){const hz=((x+y)/16)%2;g.fillStyle=hz?'rgba(255,240,190,.22)':'rgba(70,50,20,.2)';g.fillRect(x,y,16,16);g.fillStyle='rgba(50,34,14,.5)';if(hz){g.fillRect(x,y,16,1.3);g.fillRect(x,y+8,16,1);}else{g.fillRect(x,y,1.3,16);g.fillRect(x+8,y,1,16);}}
  vg(96,128,'rgba(40,40,20,0)','rgba(40,40,20,.3)');});
 cell(9,()=>{fill('#ffffff');for(let i=0;i<120;i++){g.fillStyle='rgba(0,0,0,.035)';g.fillRect(r()*128,r()*128,2+r()*6,2+r()*6);}});
 cell(10,()=>{fill('#ebe6dc');for(let x=0;x<128;x+=8){g.fillStyle='rgba(0,0,0,.13)';g.fillRect(x,0,1,128);}g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,2,128,7);g.fillRect(0,118,128,8);for(let x=4;x<128;x+=8){g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x-1,4,2,2);g.fillRect(x-1,121,2,2);}
  for(let i=0;i<14;i++){const x=r()*128,l=20+r()*60,q=g.createLinearGradient(0,8,0,8+l);q.addColorStop(0,'rgba(70,44,22,.22)');q.addColorStop(1,'rgba(70,44,22,0)');g.fillStyle=q;g.fillRect(x,8,2+r()*5,l);}vg(96,128,'rgba(60,40,24,0)','rgba(60,40,24,.3)');});
 cell(11,()=>{fill('#cbb38c');grain(120,1,.1);g.fillStyle='rgba(20,10,4,.7)';g.fillRect(63,0,2,128);for(let i=0;i<2;i++)for(let j=0;j<2;j++){const x=8+i*64,y=8+j*60;g.fillStyle='rgba(40,22,10,.3)';g.fillRect(x,y,48,j?54:46);g.strokeStyle='rgba(20,10,4,.55)';g.lineWidth=1.5;g.strokeRect(x,y,48,j?54:46);}
  g.fillStyle='rgba(30,24,20,.8)';g.fillRect(56,62,4,7);g.fillRect(68,62,4,7);vg(104,128,'rgba(40,30,20,0)','rgba(40,30,20,.45)');});
 cell(12,()=>{fill('#b9a690');for(let i=0;i<70;i++){let x=r()*128,y=-10;g.strokeStyle=i%3?'rgba(44,28,16,.5)':'rgba(236,220,196,.3)';g.lineWidth=.8+r()*2.4;g.beginPath();g.moveTo(x,y);while(y<138){x+=(r()-.5)*5;y+=8+r()*14;g.lineTo(x,y);}g.stroke();}
  for(let i=0;i<14;i++){g.fillStyle='rgba(150,164,130,.22)';g.beginPath();g.ellipse(r()*128,r()*128,3+r()*8,3+r()*6,0,0,7);g.fill();}});
 cell(13,()=>{for(let x=0;x<128;x+=16){g.fillStyle=(x/16)%2?'#bdb6a6':'#f3ecdc';g.fillRect(x,0,16,128);}vg(0,128,'rgba(255,250,236,0)','rgba(255,250,236,.3)');for(let i=0;i<12;i++){g.fillStyle='rgba(90,70,50,.14)';g.beginPath();g.ellipse(r()*128,r()*128,6+r()*14,4+r()*10,0,0,7);g.fill();}
  g.fillStyle='rgba(60,40,24,.4)';g.fillRect(0,122,128,2);for(let x=0;x<128;x+=6){g.fillStyle='rgba(60,40,24,.3)';g.fillRect(x,0,.8,128);}});
 cell(14,()=>{fill('#cdc6b9');for(let i=0;i<520;i++){g.fillStyle=i%2?'rgba(40,36,30,.16)':'rgba(255,255,255,.2)';g.fillRect(r()*128,r()*128,1+r()*2.5,1+r()*2.5);}g.fillStyle='rgba(40,34,28,.5)';g.fillRect(0,63,128,1.6);g.fillRect(63,0,1.6,128);
  for(let i=0;i<3;i++){let x=r()*128,y=r()*128;g.strokeStyle='rgba(40,34,28,.45)';g.lineWidth=.8;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=(r()-.5)*26;y+=(r()-.5)*26;g.lineTo(x,y);}g.stroke();}
  for(let i=0;i<14;i++){g.fillStyle='rgba(84,104,60,.2)';g.beginPath();g.ellipse(r()*128,i%2?r()*10:118+r()*10,5+r()*9,3+r()*4,0,0,7);g.fill();}});
 cell(15,()=>{fill('#c4c4c4');for(let i=0;i<330;i++){g.save();g.translate(r()*128,r()*128);g.rotate(r()*6.28);g.fillStyle=i%3==0?'rgba(0,0,0,.3)':i%3==1?'rgba(255,255,255,.55)':'rgba(255,255,255,.25)';g.beginPath();g.ellipse(0,0,6.5+r()*3,2.8+r()*1.4,0,0,7);g.fill();if(i%3==1){g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=.6;g.beginPath();g.moveTo(-6,0);g.lineTo(6,0);g.stroke();}g.restore();}});
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.userData={keep:true};AT={tex:t};return AT;};
/* วัสดุ atlas (สีไปอยู่ใน vertex color ตอน bake → ทุกสีรวมเป็น draw เดียว) */
K.A2=(hex,o)=>{K.atlas2();const k=hex+'|'+(o?JSON.stringify(o):'');return am[k]||(am[k]=new T.MeshStandardMaterial(Object.assign({map:AT.tex,color:K.col(hex),roughness:.9,metalness:0,side:T.DoubleSide},o||{})));};
const setCell=(g,c,u0,u1,v0,v1)=>{const U=g.attributes.uv;u0=u0||0;u1=u1==null?1:u1;v0=v0||0;v1=v1==null?1:v1;for(let i=0;i<U.count;i++){const q=cuv(c,u0+U.getX(i)*(u1-u0),v0+(1-U.getY(i))*(v1-v0));U.setXY(i,q[0],q[1]);}return g;};
const shade=(g,fn)=>{const P=g.attributes.position,C=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const s=fn(P.getX(i),P.getY(i),P.getZ(i));C[i*3]=C[i*3+1]=C[i*3+2]=s;}g.setAttribute('color',new T.BufferAttribute(C,3));return g;};
const vgrad=(g,lo,hi)=>{g.computeBoundingBox();const b=g.boundingBox,h=(b.max.y-b.min.y)||1;return shade(g,(x,y)=>lo+(hi-lo)*(y-b.min.y)/h);};
K.setCell2=setCell;K.shade2=shade;K.vgrad2=vgrad;
const fin=(m,o)=>{if(!o)return m;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz;if(o.rx)m.rotation.x=o.rx;if(o.ns)m.castShadow=false;if(o.wind){m.userData.wind=o.wind;m.userData.windW=o.ww==null?.5:o.ww;}return m;};
/* กล่อง/ทรงกระบอก/ทรงกลม ใช้ atlas: cell = ช่องลาย · lo/hi = เงาไล่จากโคนถึงยอด (อบใน vertex color) */
K.b2=(w,h,d,hex,cell,x,y,z,p,o)=>{o=o||{};const g=vgrad(setCell(new T.BoxGeometry(w,h,d),cell==null?9:cell,o.u0,o.u1,o.v0,o.v1),o.lo==null?.8:o.lo,o.hi==null?1:o.hi);return fin(K.m(g,K.A2(hex),x,y,z,p),o);};
K.c2=(rt,rb,h,hex,cell,x,y,z,p,seg,o)=>{o=o||{};const g=vgrad(setCell(new T.CylinderGeometry(rt,rb,h,seg||7),cell==null?9:cell),o.lo==null?.75:o.lo,o.hi==null?1:o.hi);return fin(K.m(g,K.A2(hex),x,y,z,p),o);};
K.s2=(r,hex,x,y,z,p,ws,hs,o)=>{o=o||{};const g=vgrad(setCell(new T.SphereGeometry(r,ws||8,hs||6),o.cell==null?9:o.cell),o.lo==null?.6:o.lo,o.hi==null?1.05:o.hi);return fin(K.m(g,K.A2(hex),x,y,z,p),o);};
/* ตัวต่อรูปทรงอิสระ (สามเหลี่ยมไม่ใช้ index) — s = ความสว่าง (ตัวเลข) หรือ [r,g,b] ต่อจุด */
const GB=K.GB2=()=>{const P=[],U=[],C=[];const o={n:0,
 tri(a,b,c,cell,ua,ub,uc,s){P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);for(const q of[ua,ub,uc]){const w=cuv(cell,q[0],q[1]);U.push(w[0],w[1]);}
  for(let i=0;i<3;i++){const t=Array.isArray(s)?s[i]:s;if(t.length)C.push(t[0],t[1],t[2]);else C.push(t,t,t);}o.n++;return o;},
 quad(a,b,c,d,cell,s,u0,u1,v0,v1){u0=u0||0;u1=u1==null?1:u1;v0=v0||0;v1=v1==null?1:v1;const S=(Array.isArray(s)&&s.length==4)?s:[s,s,s,s];
  o.tri(a,d,c,cell,[u0,v0],[u0,v1],[u1,v1],[S[0],S[3],S[2]]);o.tri(a,c,b,cell,[u0,v0],[u1,v1],[u1,v0],[S[0],S[2],S[1]]);return o;},
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();return g;},
 mesh(hex,p,op){return fin(K.m(o.geo(),K.A2(hex),0,0,0,p),op);}};return o;};
/* หลังคาซ้อนชั้น: thatch = ตับจาก/หญ้าคา (ชายรุ่ย) · zinc = สังกะสี (แผ่นสนิมสุ่ม) · tile = กระเบื้องดินเผา/แป้นเกล็ด
   o: w กว้างรวมชายคา · d ยาวตามสัน · h สูง · curve>1 = หลังคาแอ่นแบบเรือนไทย · style: thai (ปั้นลม+เหงา) | kalae | plain */
K.roof2=(p,o)=>{const g=new T.Group();g.position.set(o.x||0,o.y||0,o.z||0);g.rotation.y=o.ry||0;p.add(g);
 const kind=o.kind||'thatch',cell={thatch:0,zinc:4,tile:7}[kind],w=o.w,d=o.d,h=o.h,cv=o.curve||1,n=o.n||(kind=='thatch'?5:kind=='zinc'?2:6),th=o.th==null?(kind=='thatch'?.1:kind=='zinc'?.025:.045):o.th,
  S=Math.max(2,Math.round(d/(kind=='zinc'?.66:.5))),sd=o.seed||7,r=K.rng(sd),b=GB(),jit=kind=='thatch'?.08:.012,hex=o.hex||(kind=='thatch'?0xd9c48a:kind=='zinc'?0xc9c2b8:0xb0603c),rust=o.rust==null?1:o.rust;
 const prof=t=>[t*w/2,h*Math.pow(Math.max(0,1-t),cv)+(o.flare||0)*K.ss(.6,1.04,t)];
 for(const sx of[-1,1])for(let i=0;i<n;i++){const t0=i/n,t1=Math.min(1.05,(i+1)/n+(i<n-1?.07:.03)),A=prof(t0),B=prof(t1),tone=.84+r()*.22,dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
  for(let s=0;s<S;s++){const z0=-d/2+d*s/S,z1=-d/2+d*(s+1)/S,j0=(K.h2(s+i*7.3+sd,sx)-.5)*jit*2,j1=(K.h2(s+1+i*7.3+sd,sx)-.5)*jit*2,sh=K.h2(s*3.1+i*1.7,sx+2+sd);
   let c=tone*(.93+K.h2(s,i+sd)*.14);if(kind=='zinc'){const k=sh>.6?Math.min(1,(sh-.6)*2.4)*rust:0;c=[c*(1-.08*k),c*(1-.27*k),c*(1-.4*k)];}else if(kind=='tile'&&sh>.8)c=[c*.86,c*.95,c*.8];
   const a=[sx*(A[0]+nx*th*.3),A[1]+ny*th*.3,z0],bq=[sx*(A[0]+nx*th*.3),A[1]+ny*th*.3,z1],cq=[sx*(B[0]+nx*th),B[1]+ny*th+j1,z1],dq=[sx*(B[0]+nx*th),B[1]+ny*th+j0,z0],fl=K.h2(s,i)>.5;
   b.quad(a,bq,cq,dq,cell,c,fl?1:0,fl?0:1,0,1);
   if(th>.03){const dk=typeof c=='number'?c*.5:[c[0]*.5,c[1]*.5,c[2]*.5];b.quad(dq,cq,[cq[0]-sx*nx*th,cq[1]-ny*th,z1],[dq[0]-sx*nx*th,dq[1]-ny*th,z0],cell,dk,0,1,.86,1);}}}
 b.mesh(hex,g);
 const rg=K.c2(kind=='thatch'?.15:.07,kind=='thatch'?.15:.07,d+.06,kind=='zinc'?0x9a8478:hex,cell,0,h+th*.5,0,g,6,{lo:.8,hi:.95});rg.rotation.x=Math.PI/2;
 const m=7,gi=o.inset==null?.22:o.inset;
 if(o.gable!==false){const gb=GB(),gc=o.gcell==null?CL.plankV:o.gcell;for(const sz of[-1,1])for(const sx of[-1,1])for(let i=0;i<m;i++){const A=prof(i/m*.9),B=prof((i+1)/m*.9),z=sz*(d/2-gi);
   gb.quad([sx*A[0],A[1],z],[sx*B[0],B[1],z],[sx*B[0],-.02,z],[sx*A[0],-.02,z],gc,[.74,.74,.9,.9],i/m*.5,(i+1)/m*.5,0,1);}gb.mesh(o.ghex||0x9a7a54,g);}
 if(o.barge!==false){const bb=GB(),bw=o.bw||.16,st=o.style||'plain';for(const sz of[-1,1])for(const sx of[-1,1]){const z=sz*(d/2+.03);
   for(let i=0;i<m;i++){const A=prof(i/m*1.05),B=prof((i+1)/m*1.05);bb.quad([sx*A[0],A[1]+th+.03,z],[sx*B[0],B[1]+th+.03,z],[sx*B[0],B[1]+th+.03-bw,z],[sx*A[0],A[1]+th+.03-bw,z],CL.plankH,.92,i/m,(i+1)/m,0,.2);}
   const E=prof(1.05),Tp=prof(0);
   if(st=='thai'){bb.tri([sx*E[0],E[1]+th+.03,z],[sx*(E[0]+.34),E[1]+th+.34,z],[sx*E[0],E[1]+th-.13,z],CL.plankH,[0,0],[1,0],[0,.2],.9);bb.tri([sx*.02,Tp[1]+th,z],[0,Tp[1]+th+.42,z],[sx*.16,Tp[1]+th-.14,z],CL.plankH,[0,0],[1,0],[0,.2],.9);}
   if(st=='kalae'){const P1=prof(.15),ul=Math.hypot(P1[0],Tp[1]-P1[1]),ux=-sx*P1[0]/ul,uy=(Tp[1]-P1[1])/ul,ay=Tp[1]+th,L=.95;
    bb.quad([-uy*.07,ay+ux*.07,z],[ux*L-uy*.035,ay+uy*L+ux*.035,z],[ux*L+uy*.035,ay+uy*L-ux*.035,z],[uy*.07,ay-ux*.07,z],CL.plankH,.9,0,1,0,.2);}}
  bb.mesh(o.bhex||0x5a3a26,g);}
 g.userData.top=h;return g;};
/* ---------- พืช ---------- */
K.blob2=(r,hex,seed,o)=>{o=o||{};const g=new T.SphereGeometry(r,o.ws||10,o.hs||7),P=g.attributes.position,amp=o.amp==null?.17:o.amp,C=new Float32Array(P.count*3),lo=o.lo==null?.5:o.lo,hi=o.hi==null?1.2:o.hi,sy=o.sy||1;
 for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),n=1+(N(x*1.9/r+seed,y*1.9/r+z*1.9/r+seed*3)-.5)*2*amp;P.setXYZ(i,x*n,y*n*sy,z*n);
  const s=(lo+(hi-lo)*K.ss(-.85,.9,y/r))*(.88+N(x*3/r+seed,z*3/r+y)*.24);C[i*3]=C[i*3+1]=C[i*3+2]=s;}
 setCell(g,o.cell==null?CL.leaf:o.cell);g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();const m=K.m(g,K.A2(hex));m.userData.wind=o.wind==null?1:o.wind;m.userData.windW=o.ww==null?.6:o.ww;return m;};
const LC2=[0x4a7a32,0x568a38,0x3f6c2c,0x639640,0x4d8034];
/* จามจุรีใหญ่: โคนพูพอน กิ่งแผ่โค้ง พุ่มร่มซ้อนชั้น · top = ความสูงยอดพุ่ม (คุมไม่ให้บังสถานีในภาพรวม) */
K.raintree2=(p,x,z,R,seed,o)=>{o=o||{};const g=new T.Group();g.position.set(x,o.y||0,z);p.add(g);const r=K.rng(seed||5),top=o.top||6.3,th=top*.44,bark=0x7a6450;
 {const geo=new T.CylinderGeometry(.4,.78,th,11,5),P=geo.attributes.position;for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i),yy=Y/th+.5,a=Math.atan2(Z,X),f=1+Math.pow(Math.max(0,1-yy),2.2)*.75*(.5+.5*Math.cos(a*5+seed))+(N(a*2+seed,yy*4)-.5)*.16;P.setXYZ(i,X*f+yy*yy*.12,Y,Z*f);}
  geo.computeVertexNormals();vgrad(setCell(geo,CL.bark),.55,1);K.m(geo,K.A2(bark),0,th/2,0,g);}
 for(let i=0;i<6;i++){const a=i*1.047+r()*.5,ca=Math.cos(a),sa=Math.sin(a),e=top-1.3,cv=new T.CatmullRomCurve3([new T.Vector3(ca*.15,th-.5,sa*.15),new T.Vector3(ca*R*.26,th+.45,sa*R*.26),new T.Vector3(ca*R*.58,e-.35,sa*R*.58),new T.Vector3(ca*R*.9,e-.2,sa*R*.9)]);
  const tg=new T.TubeGeometry(cv,7,.17,5,false),P=tg.attributes.position;for(let k=0;k<P.count;k++){const t=Math.floor(k/6)/7,c=cv.getPoint(t),f=1.25-t*.85;P.setXYZ(k,c.x+(P.getX(k)-c.x)*f,c.y+(P.getY(k)-c.y)*f,c.z+(P.getZ(k)-c.z)*f);}
  tg.computeVertexNormals();vgrad(setCell(tg,CL.bark),.6,.85);K.m(tg,K.A2(bark),0,0,0,g);
  const a2=a+.55,b2=K.c2(.05,.1,R*.5,bark,CL.bark,Math.cos(a2)*R*.5,e-.3,Math.sin(a2)*R*.5,g,5,{lo:.6,hi:.8});b2.rotation.z=-Math.cos(a2)*1.2;b2.rotation.x=Math.sin(a2)*1.2;}
 const nb=o.n||27;for(let i=0;i<nb;i++){const ring=i<1?0:i<8?1:i<19?2:3,d=[0,.4,.72,.97][ring]*R*(.9+r()*.2),a=i*2.4+r()*.5,s=R*([.42,.36,.3,.21][ring]+r()*.07),bl=K.blob2(s,[0x4f8236,0x5c923c,0x457630,0x6a9e44,0x528838][i%5],(seed||5)*13+i,{sy:.56,ww:.25+.6*d/R,ws:ring==3?8:10,hs:ring==3?6:7,lo:.58,hi:1.32});
  bl.position.set(Math.cos(a)*d,top-s*.56-Math.pow(d/R,2)*1.25-(ring==3?.25:0)+r()*.2,Math.sin(a)*d);g.add(bl);}
 return g;};
/* ต้นตาลโตนด: ใบพัดจีบ + ใบแก่ห้อย */
const fanGeo=()=>{const b=GB(),n=11;for(let k=0;k<n-1;k++){const f=q=>{const a=(-1.75+3.5*q/(n-1)),R=(q%2?.8:1);return [Math.cos(a)*R,(q%2?-.07:.07)-Math.abs(a)*.1,Math.sin(a)*R];};b.tri([0,0,0],f(k),f(k+1),CL.leaf,[.5,1],[k/n,0],[(k+1)/n,0],[.78,1.2,1.2]);}return b.geo();};
K.palm2=(p,x,z,h,y,seed)=>{const g=new T.Group();g.position.set(x,y||0,z);p.add(g);const r=K.rng((seed||1)*7+3),lean=(r()-.5)*.08;g.rotation.z=lean;g.rotation.y=r()*6;
 K.c2(.12,.2,h,0x6e5c4c,CL.bark,0,h/2,0,g,7,{lo:.6,hi:.9});K.c2(.3,.15,.55,0x54463a,CL.bark,0,h-.32,0,g,7,{lo:.7,hi:.9});
 for(let i=0;i<15;i++){const hd=new T.Group();hd.position.y=h-.05;hd.rotation.y=i*2.4;g.add(hd);const dead=i%5==4,el=dead?-.9-r()*.3:-.25+((i*7)%11)/11*1.35,s=.95+r()*.35,m=K.m(fanGeo(),K.A2(dead?0xa89458:[0x6f9e40,0x5f8e38,0x7caa48][i%3]),Math.cos(el)*.5,Math.sin(el)*.5,0,hd);
  m.rotation.z=el;m.scale.setScalar(s);m.userData.wind=4;m.userData.windW=dead?.9:.55;const st=K.b2(.5,.03,.04,0x6a7a3a,null,Math.cos(el)*.25,Math.sin(el)*.25,0,hd,{rz:el,ns:1});}
 for(let i=0;i<3;i++)K.s2(.11,0x3a2a30,Math.cos(i*2.1)*.2,h-.42,Math.sin(i*2.1)*.2,g,6,5);return g;};
/* มะพร้าว: ลำต้นโค้ง ทางใบเป็นซี่ */
const frondGeo=(seed)=>{const b=GB(),n=12,sp=q=>{const t=q/n;return [t,Math.sin(t*1.9)*.26-t*t*.5,0];};for(let k=0;k<n;k++){const A=sp(k),B=sp(k+1),t=(k+.5)/n,w=.36*Math.sin(Math.PI*(t*.86+.1)),dr=.1+t*.12;
  b.quad([A[0],A[1]+.012,0],[B[0],B[1]+.012,0],[B[0],B[1]-.012,0],[A[0],A[1]-.012,0],CL.white,.7);
  for(const s of[-1,1])b.quad([A[0]+.01,A[1],0],[A[0]+.062,A[1],0],[A[0]+.13,A[1]-dr,s*w],[A[0]+.075,A[1]-dr,s*w],CL.leaf,[.75,.75,1.12,1.12],0,.3,0,1);}return b.geo();};
K.coco2=(p,x,z,h,lean,y,seed)=>{const g=new T.Group();g.position.set(x,y||0,z);p.add(g);const r=K.rng((seed||1)*11+5),n=7,px=t=>lean*h*.3*t*t;g.rotation.y=r()*.4;
 for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,x0=px(t0),x1=px(t1),dy=h/n,L=Math.hypot(x1-x0,dy),sg=K.c2(.1+.05*(1-t1),.1+.05*(1-t0),L+.03,i%2?0x8c7a64:0x7c6c58,CL.bark,(x0+x1)/2,h*(t0+t1)/2,0,g,6,{lo:.72,hi:1});sg.rotation.z=-Math.atan2(x1-x0,dy);}
 const cx=px(1);for(let i=0;i<11;i++){const hd=new T.Group();hd.position.set(cx,h,0);hd.rotation.y=i*.571*2+r()*.3;g.add(hd);const el=.75-(i%4)*.38,m=K.m(frondGeo(i),K.A2([0x4f8438,0x5a903c,0x457a32][i%3]),0,0,0,hd);m.rotation.z=el;m.scale.set(2.1+r()*.6,2.2,2.2);m.userData.wind=4;m.userData.windW=.9;}
 for(let i=0;i<4;i++)K.s2(.13,[0x6f7f3a,0x8a7a3e][i%2],cx+Math.cos(i*1.6)*.17,h-.2,Math.sin(i*1.6)*.17,g,6,5);return g;};
/* กล้วย */
const banGeo=()=>{const b=GB(),n=6;for(let k=0;k<n;k++){const f=q=>{const t=q/n;return [t,Math.sin(t*2.2)*.32-t*t*.42,.19*Math.sin(Math.PI*Math.min(1,t*.9+.08))];};const A=f(k),B=f(k+1);
  for(const s of[-1,1])b.quad([A[0],A[1],0],[B[0],B[1],0],[B[0],B[1]-.05,s*B[2]],[A[0],A[1]-.05,s*A[2]],CL.leaf,[.7,.7,1.1,1.1],k/n,(k+1)/n,0,1);}return b.geo();};
K.banana2=(p,x,z,s,y,seed)=>{const g=new T.Group();g.position.set(x,y||0,z);g.scale.setScalar(s||1);p.add(g);const r=K.rng((seed||1)*5+1);
 for(let k=0;k<3;k++){const ox=Math.cos(k*2.2)*.3*k,oz=Math.sin(k*2.2)*.3*k,hh=1.5-k*.3;K.c2(.08,.13,hh,0x8a9a5c,CL.bark,ox,hh/2,oz,g,6,{lo:.7,hi:1});
  for(let i=0;i<6-k;i++){const hd=new T.Group();hd.position.set(ox,hh,oz);hd.rotation.y=i*1.1+k+r();g.add(hd);const m=K.m(banGeo(),K.A2([0x5f9a3a,0x6aa844,0x528a34][i%3]),0,0,0,hd);m.rotation.z=.95-i*.22;m.scale.set(1.5+r()*.4,1.5,1.5);m.userData.wind=4;m.userData.windW=.8;}}return g;};
/* ยางพารา: ลำตรงผอม รอยกรีด + ถ้วยรองน้ำยาง */
K.rubber2=(p,x,z,h,y,seed)=>{const g=new T.Group();g.position.set(x,y||0,z);p.add(g);const r=K.rng((seed||1)*3+2);g.rotation.y=r()*6;K.c2(.07,.11,h,0xa3978a,CL.bark,0,h/2,0,g,6,{lo:.7,hi:1});
 K.b2(.03,.34,.12,0x3a2a20,null,.1,1.15,0,g,{rx:.7,ns:1});K.c2(.07,.05,.09,0x2a2420,null,.13,.92,0,g,6);
 for(let i=0;i<4;i++){const a=i*1.7+r(),bl=K.blob2(.75+r()*.3,[0x3f7a3a,0x4a8a40,0x366c34][i%3],seed*9+i,{sy:.75,ws:8,hs:6,ww:.5});bl.position.set(Math.cos(a)*.55,h+.2+(i%2)*.5,Math.sin(a)*.55);g.add(bl);}
 const br=K.c2(.03,.05,1.1,0xa3978a,CL.bark,.3,h-.5,0,g,5);br.rotation.z=-.8;return g;};
/* สนดอย */
K.pine2=(p,x,z,h,y,seed)=>{const g=new T.Group();g.position.set(x,y||0,z);p.add(g);K.c2(.07,.16,h*.5,0x6a5444,CL.bark,0,h*.25,0,g,6);
 for(let i=0;i<4;i++){const R=h*(.3-i*.058),hh=h*.36,geo=new T.ConeGeometry(R,hh,9,2),P=geo.attributes.position;for(let k=0;k<P.count;k++){const X=P.getX(k),Y=P.getY(k),Z=P.getZ(k),f=1+(N(X*3+seed+i,Z*3+Y)-.5)*.5;P.setXYZ(k,X*f,Y-(Math.hypot(X,Z)/R)*hh*.12,Z*f);}
  geo.computeVertexNormals();vgrad(setCell(geo,CL.leaf),.55,1.15);const m=K.m(geo,K.A2([0x3a6a4e,0x437654][i%2]),0,h*(.38+i*.19),0,g);m.userData.wind=4;m.userData.windW=.25;}return g;};
/* กอไผ่ */
K.bamboo2=(p,x,z,h,y,seed)=>{const g=new T.Group();g.position.set(x,y||0,z);p.add(g);const r=K.rng((seed||1)*13+7);
 for(let i=0;i<7;i++){const a=i*.9+r(),ln=.12+r()*.22,hh=h*(.7+r()*.3),c=K.c2(.025,.04,hh,i%2?0x8a9a4a:0x9aa656,null,Math.cos(a)*(.15+ln*hh*.5),hh*.5,Math.sin(a)*(.15+ln*hh*.5),g,5,{lo:.7,hi:1});c.rotation.z=-Math.cos(a)*ln;c.rotation.x=Math.sin(a)*ln;
  for(let k=0;k<2;k++){const t=.7+k*.3,bl=K.blob2(.5+r()*.25,[0x7a9a3e,0x8aa848,0x6a8c38][(i+k)%3],seed*7+i*2+k,{sy:.5,ws:7,hs:5,ww:.9,amp:.3});bl.position.set(Math.cos(a)*(.15+ln*hh*t*1.1),hh*t,Math.sin(a)*(.15+ln*hh*t*1.1));g.add(bl);}}return g;};
/* พุ่มไม้เตี้ย/ไม้ดอก */
K.shrub2=(p,x,z,s,seed,y,hex)=>{const b=K.blob2(s,hex||LC2[(seed||0)%5],seed||1,{sy:.75,ws:8,hs:6,ww:.35});b.position.set(x,(y||0)+s*.5,z);p.add(b);return b;};
/* ---------- หญ้าใบโค้ง (InstancedMesh 1 draw) · pts = [[x,y,z,ขนาด,สี]] · 4 ระดับ: 100% / 55% / 26% / 0 ---------- */
const tuftGeo=()=>{const r=K.rng(77),P=[],C=[],Hh=[],Nn=[],I=[];let v=0;
 for(let b=0;b<6;b++){const a=b*1.047+r()*.6,lean=.14+r()*.42,hg=.3+r()*.3,w0=.022+r()*.014,ca=Math.cos(a),sa=Math.sin(a);
  for(let k=0;k<4;k++){const t=k/3,w=w0*(1-t*.92),cx=ca*(.03+lean*t*t*hg),cz=sa*(.03+lean*t*t*hg),y=hg*t*(1-.16*t),s=.66+.52*t;
   P.push(cx+sa*w,y,cz-ca*w,cx-sa*w,y,cz+ca*w);C.push(s,s,s,s,s,s);Hh.push(t*hg,t*hg);Nn.push(0,1,0,0,1,0);}
  for(let k=0;k<3;k++){const q=v+k*2;I.push(q,q+1,q+3,q,q+3,q+2);}v+=8;}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));g.setAttribute('gh',new T.Float32BufferAttribute(Hh,1));g.setIndex(I);return g;};
const grassMat=()=>{const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),night=K.night;m.onBeforeCompile=sh=>{sh.uniforms.uTime=K.U.uTime;
  sh.vertexShader='uniform float uTime;attribute float gh;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {
  #ifdef USE_INSTANCING
   vec3 wp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
  #else
   vec3 wp=(modelMatrix*vec4(transformed,1.)).xyz;
  #endif
   float gust=.55+.45*sin(dot(wp.xz,vec2(.19,.08))-uTime*.9);
   float a=sin(uTime*1.3+wp.x*.35+wp.z*.25)*.6+sin(uTime*4.1+wp.x*2.3+wp.z*1.7)*.16;
   float b=gh*gh*${night?'.6':'1.'};
   transformed.x+=(a*.36+.14)*b*gust;transformed.z+=(a*.17+.05)*b*gust;transformed.y-=abs(a)*.09*b*gust;
  }`);
 sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);');};   /* r187 Lambert คิดแสงต่อพิกเซล: ด้านหลังใบหญ้าใช้แสงด้านหน้า (แทนการสลับ vLightBack ของ r128) */
 m.customProgramCacheKey=()=>'grass2'+(night?'n':'d');return m;};
K.grass2=(parent,pts,o)=>{o=o||{};const n=pts.length;if(!n)return null;const r=K.rng(o.seed||9173);for(let i=n-1;i>0;i--){const j=Math.floor(r()*(i+1)),t=pts[i];pts[i]=pts[j];pts[j]=t;}
 const geo=tuftGeo(),im=new T.InstancedMesh(geo,grassMat(),n),d=new T.Object3D(),bb=new T.Box3();
 for(let i=0;i<n;i++){const q=pts[i],s=q[3]||1;d.position.set(q[0],q[1],q[2]);d.scale.set(s*(.8+r()*.5),s*(.75+r()*.5),s*(.8+r()*.5));d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,K.col(q[4]||0x7fa03c));bb.expandByPoint(d.position);}
 geo.boundingSphere=bb.getBoundingSphere(new T.Sphere());geo.boundingSphere.radius+=1.5;
 im.castShadow=false;im.receiveShadow=true;im.name='grass2';im.userData.lod2=[n,Math.round(n*.55),Math.round(n*.26),0];parent.add(im);return im;};
K.GRASS2=[0x7fa03c,0x93aa40,0x6f9436,0x86a83e,0x7fa03c,0x6f9436,0xb0a84e,0xbfae5c,0x5d8a34];
/* ดอกหญ้า: จุดสีครีม/เหลืองบนก้าน (รวมเป็น draw เดียวกับของประกอบ) */
K.flowers2=(p,pts)=>{const b=GB();pts.forEach((q,i)=>{const x=q[0],y=q[1],z=q[2],h=.32+K.h2(i,3)*.3,c=[[1,.95,.8],[1,.85,.36],[.92,.86,1]][i%3];
  b.quad([x-.008,y+h,z],[x+.008,y+h,z],[x+.008,y,z],[x-.008,y,z],CL.white,[.45,.6,.3]);b.quad([x-.06,y+h+.03,z-.04],[x+.06,y+h+.03,z+.04],[x+.05,y+h-.05,z+.04],[x-.05,y+h-.05,z-.04],CL.white,c);b.quad([x+.04,y+h+.03,z-.06],[x-.04,y+h+.03,z+.06],[x-.04,y+h-.05,z+.05],[x+.04,y+h-.05,z-.05],CL.white,c);});
 const m=b.mesh(0xffffff,p,{ns:1});m.userData.wind=4;m.userData.windW=.5;return m;};
/* ระดับคุณภาพของงานโมเดล: 0 สูง · 1 กลาง (หญ้า 55%) · 2 ต่ำ (หญ้า 26% ซ่อนของประกอบ) · 3 ปิด (ไม่มีหญ้า) — โหมดอัตโนมัติตาม K.Q.step · K.lod2(n) บังคับ (-1 = อัตโนมัติ) */
K._lodF=-1;K.lod2=lv=>{K._lodF=lv==null?-1:lv;};
K.lodWatch2=st=>{st=st||K.st;st.ticks.push(()=>{const lv=K._lodF>=0?Math.min(3,K._lodF):(K.Q?K.Q.lod():0);if(lv===st._lv2||!st.scene)return;st._lv2=lv;
  st.scene.traverse(o=>{const u=o.userData;if(u.lod2)o.count=u.lod2[lv];if(u.lodHide!=null)o.visible=lv<u.lodHide;});});};
/* ควันไฟ/ไอหม้อ: Points 1 draw ต่อชุด · ems = [[x,y,z,ขนาด]] */
K.smoke2=(ems,o)=>{o=o||{};const per=o.per||7,n=ems.length*per,P=new Float32Array(n*3),A=new Float32Array(n*2);ems.forEach((e,i)=>{for(let k=0;k<per;k++){const q=i*per+k;P.set([e[0],e[1],e[2]],q*3);A[q*2]=(k+K.h2(i,k)*.6)/per;A[q*2+1]=e[3]||1;}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('aP',new T.BufferAttribute(A,2));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:K.U.uTime,uCol:{value:K.col(o.col||0xe8e0d6,0)},uOp:{value:o.op||.34}},
  vertexShader:'attribute vec2 aP;uniform float uTime;varying float vA;void main(){float t=fract(uTime*.09+aP.x);float s=aP.y;vec3 p=position+vec3(sin(t*5.+aP.x*20.)*.22*t+t*t*1.5,t*3.4,cos(t*4.+aP.x*13.)*.2*t+t*t*.5)*s;vA=sin(t*3.14159)*(1.-t*.45);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=min(160.,(.45+t*1.5)*s*520./-mv.z);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 uCol;uniform float uOp;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uCol,smoothstep(.5,.05,d)*vA*uOp);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const pt=new T.Points(g,m);pt.frustumCulled=false;pt.name='smoke2';K.scene.add(pt);return pt;};
/* ใบไม้ร่วงใต้ต้นไม้: Points 1 draw · ร่วง ส่าย หมุน ใน shader */
K.leaves2=(n,c,sz,o)=>{o=o||{};const P=new Float32Array(n*3),Ph=new Float32Array(n),r=K.rng(o.seed||21);for(let i=0;i<n;i++){P.set([c[0]+(r()-.5)*sz[0],c[1]+r()*sz[1],c[2]+(r()-.5)*sz[2]],i*3);Ph[i]=r();}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('ph',new T.BufferAttribute(Ph,1));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:K.U.uTime,uLo:{value:c[1]},uH:{value:sz[1]},uSize:{value:o.size||.16}},
  vertexShader:'attribute float ph;uniform float uTime,uLo,uH,uSize;varying float vP;varying float vA;void main(){float y=mod(position.y-uLo-(.42+ph*.3)*uTime,uH);vec3 p=vec3(position.x+sin(uTime*1.1+ph*40.)*.45+(uH-y)*.22,uLo+y,position.z+cos(uTime*.9+ph*31.)*.38);vP=ph*6.283+uTime*(1.+ph*2.);vA=smoothstep(0.,.5,y)*smoothstep(uH,uH-.6,y);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=uSize*(.7+ph*.6)*600./-mv.z;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying float vP;varying float vA;void main(){vec2 q=gl_PointCoord-.5;float c=cos(vP),s=sin(vP);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);float d=length(q*vec2(1.,2.3+sin(vP*.7)));if(d>.48)discard;vec3 col=mix(vec3(.62,.60,.16),vec3(.50,.30,.10),fract(vP*.37));gl_FragColor=vec4(col,vA*.95);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const pt=new T.Points(g,m);pt.frustumCulled=false;pt.name='leaves2';K.scene.add(pt);return pt;};
/* แนวเขา/แนวป่าไกลเป็นชั้น: ริบบิ้นโค้งตามขอบฟ้า เงาร่างจาก noise + หมอกอบในสี (ไกล = จางเข้าหาสีขอบฟ้า)
   o: a0,a1 องศา · r รัศมี · h สูง · base · seed · hex · haze 0..1 · flat (ยอดตัดแบบภู) · trees (หยักแนวต้นไม้) · peak (ความแหลม) */
K.ridge2=(p,o)=>{const seg=o.seg||64,rows=4,P=[],C=[],I=[],nt=K.night,hz=K.col(nt?0x1a2240:(o.hazeHex||0xc9cfd2),0),c0=K.col(o.hex),c1=K.col(o.top||o.hex),cc=new T.Color();
 for(let i=0;i<=seg;i++){const f=i/seg,a=(o.a0+(o.a1-o.a0)*f)*Math.PI/180,e=Math.pow(Math.sin(Math.PI*f),.55);let hh=o.h*e*(.3+1.05*Math.pow(K.fbm(f*(o.freq||5)+o.seed,o.seed*1.7),o.peak||1.2));
  if(o.flat)hh=Math.min(hh,o.h*o.flat*e)+N(f*30+o.seed,2)*o.h*.03;if(o.trees)hh+=(K.h2(i,o.seed)*.6+N(i*.7,o.seed)*.8)*o.trees*e;
  for(let k=0;k<rows;k++){const t=k/(rows-1),R=o.r+t*hh*(o.slope==null?.25:o.slope);P.push(Math.cos(a)*R,(o.base||0)+hh*t,-Math.sin(a)*R);
   cc.copy(c0).lerp(c1,t).multiplyScalar((.86+N(f*46+k*3,o.seed+k)*.26)*(nt?.16:1)).lerp(hz,Math.min(1,(o.haze||0)+(1-t)*(o.mist==null?.5:o.mist)));C.push(cc.r,cc.g,cc.b);}}
 for(let i=0;i<seg;i++)for(let k=0;k<rows-1;k++){const q=i*rows+k;I.push(q,q+rows,q+1,q+1,q+rows,q+rows+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.setIndex(I);g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}));m.castShadow=false;m.receiveShadow=false;p.add(m);return m;};
/* ---------- ชิ้นส่วนเรือน ---------- */
const WD=0x5a4030,WD2=0x6e4c30,BM=0xb59a5a;
const lit=i=>K.M(0xffd89a,.6,{emissive:0xffb060,emissiveIntensity:i});
K.wpos2=(o,a)=>{o.updateWorldMatrix(true,false);return new T.Vector3(a[0],a[1],a[2]).applyMatrix4(o.matrixWorld);};
const posts=(g,w,d,st,nx,nz,hex,rr,sd,cz,dn)=>{dn=dn||0;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const c=K.c2(rr*.85,rr,st+.12+dn,hex,CL.bark,-w/2+.14+(w-.28)*i/(nx-1),(st-dn)/2,(cz||0)-d/2+.14+(d-.28)*j/(nz-1),g,6,{lo:.5,hi:.95});c.rotation.z=(K.h2(i+sd,j)-.5)*.06;c.rotation.x=(K.h2(j+sd,i+3)-.5)*.06;}};
const deck=(g,w,d,y,hex,cz)=>{K.b2(w,.1,d,hex,CL.plankH,0,y,cz||0,g,{lo:.7,hi:1});for(const s of[-1,1])K.b2(w+.06,.14,.1,0x4f3524,CL.plankH,0,y-.1,(cz||0)+s*(d/2-.05),g);};
const stair=(g,x,z,top,ry,wd,hex)=>{const s=new T.Group();s.position.set(x,0,z);s.rotation.y=ry||0;g.add(s);wd=wd||.8;const n=Math.max(3,Math.round(top/.27)),run=top*.8,L=Math.hypot(top,run);
 for(let i=0;i<n;i++)K.b2(wd,.05,.21,hex||WD2,CL.plankH,0,top*(i+.5)/n,run*(1-(i+.5)/n),s);
 for(const sx of[-1,1]){const b=K.b2(.06,.11,L,0x4f3524,CL.plankH,sx*wd/2,top/2,run/2,s);b.rotation.x=Math.atan2(top,run);}return s;};
const win=(g,x,y,z,ry,w,h,o)=>{o=o||{};const s=new T.Group();s.position.set(x,y,z);s.rotation.y=ry||0;g.add(s);
 K.box(w,h,.04,o.dark?K.M(0x2a1c14,.9):lit(o.lit==null?1.1:o.lit),0,0,0,s).castShadow=false;const f=o.fhex||0x4f3524;
 K.b2(w+.12,.07,.09,f,null,0,h/2+.03,0,s,{ns:1});K.b2(w+.16,.07,.13,f,null,0,-h/2-.03,.02,s,{ns:1});for(const sx of[-1,1])K.b2(.06,h,.09,f,null,sx*(w/2+.03),0,0,s,{ns:1});K.b2(.035,h,.05,f,null,0,0,.012,s,{ns:1});
 if(o.sh=='prop'){const a=.95;K.b2(w+.06,h,.035,o.shex||0x8a6a48,CL.plankV,0,h/2-Math.cos(a)*h/2,.05+Math.sin(a)*h/2,s,{rx:-a});K.b2(.03,h*.7,.03,f,null,w*.3,-h*.12,.05+h*.3,s,{rx:.6,ns:1});}
 if(o.sh=='leaf'){const a=o.open==null?1.25:o.open;for(const sx of[-1,1])K.b2(w/2,h,.035,o.shex||0x8a6a48,o.scell==null?CL.louver:o.scell,sx*(w/2+Math.cos(a)*w/4),0,.05+Math.sin(a)*w/4,s,{ry:-sx*a});}
 return s;};
/* ชายคาเพิง (ลาดเดียว): เริ่มที่ z=0,y=0 ลาดไป +z */
K.lean2=(p,o)=>{const g=new T.Group();g.position.set(o.x||0,o.y||0,o.z||0);g.rotation.y=o.ry||0;p.add(g);const kind=o.kind||'thatch',cell={thatch:0,zinc:4,tile:7,awning:13}[kind],n=o.n||(kind=='awning'?1:3),S=Math.max(1,Math.round(o.w/(kind=='zinc'?.66:.55))),b=GB(),th=kind=='thatch'?.08:.02,sd=o.seed||5,r=K.rng(sd),w=o.w;
 for(let i=0;i<n;i++){const t0=i/n,t1=Math.min(1.03,(i+1)/n+(i<n-1?.08:0)),tone=.86+r()*.2;for(let s=0;s<S;s++){const x0=-w/2+w*s/S,x1=-w/2+w*(s+1)/S,j0=(K.h2(s+i*5.1+sd,1)-.5)*(kind=='thatch'?.14:.02),j1=(K.h2(s+1+i*5.1+sd,1)-.5)*(kind=='thatch'?.14:.02),sh=K.h2(s*2.3+i,sd);
   let c=tone*(.93+K.h2(s,i+sd)*.14);if(kind=='zinc'){const k=sh>.58?Math.min(1,(sh-.58)*2.4)*(o.rust==null?1:o.rust):0;c=[c*(1-.08*k),c*(1-.27*k),c*(1-.4*k)];}
   const A=[o.run*t0,-o.drop*t0+th*.3],B=[o.run*t1,-o.drop*t1+th];b.quad([x0,A[1],A[0]],[x1,A[1],A[0]],[x1,B[1]+j1,B[0]],[x0,B[1]+j0,B[0]],cell,c,kind=='awning'?s/S:0,kind=='awning'?(s+1)/S:1,0,1);
   if(th>.03){const dk=c*.5;b.quad([x0,B[1]+j0,B[0]],[x1,B[1]+j1,B[0]],[x1,B[1]+j1-th,B[0]],[x0,B[1]+j0-th,B[0]],cell,dk,0,1,.86,1);}}}
 const m=b.mesh(o.hex||(kind=='thatch'?0xd9c48a:kind=='zinc'?0xc9c2b8:kind=='awning'?0xb8605a:0xb0603c),g);if(o.wind){m.userData.wind=4;m.userData.windW=o.wind;}
 if(o.posts){for(const sx of[-1,1])K.c2(.04,.05,o.posts,o.phex||WD,CL.bark,sx*(w/2-.12),-o.drop-o.posts/2+.05,o.run-.12,g,5);}return g;};
const rail=(g,x0,z0,x1,z1,y,h,hex,n)=>{const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0),cx=(x0+x1)/2,cz=(z0+z1)/2;K.b2(L,.05,.06,hex,null,cx,y+h,cz,g,{ry:a,ns:1});K.b2(L,.04,.04,hex,null,cx,y+h*.5,cz,g,{ry:a,ns:1});
 n=n||Math.max(2,Math.round(L/.45));for(let i=0;i<=n;i++)K.b2(.045,h,.045,hex,null,x0+(x1-x0)*i/n,y+h/2,z0+(z1-z0)*i/n,g,{ns:1});};
/* แคร่ไม้ไผ่ · กองฟืน · กระบุง · รั้วไม้ไผ่ · ลอมฟาง · สุ่มไก่ · ร่มกระดาษ */
K.krae2=(p,x,z,ry,y)=>{const g=new T.Group();g.position.set(x,y||0,z);g.rotation.y=ry||0;p.add(g);K.b2(1.5,.07,.85,BM,CL.weave,0,.45,0,g);for(const sx of[-1,1])for(const sz of[-1,1])K.c2(.04,.04,.45,0x9a8448,null,sx*.68,.22,sz*.36,g,5);K.b2(1.5,.05,.05,0x9a8448,null,0,.36,.4,g);K.b2(1.5,.05,.05,0x9a8448,null,0,.36,-.4,g);return g;};
K.firewood2=(p,x,z,ry,y)=>{const g=new T.Group();g.position.set(x,y||0,z);g.rotation.y=ry||0;p.add(g);for(let i=0;i<9;i++){const row=i<4?0:i<7?1:2,k=i-[0,4,7][row],c=K.c2(.07,.07,.8,[0x7a5a40,0x8a6a4c,0x6a4c36][i%3],CL.bark,(k-[1.5,1,.5][row])*.15,.07+row*.125,0,g,5,{lo:.8,hi:1});c.rotation.x=Math.PI/2;}return g;};
K.basket2=(p,x,z,s,y)=>{K.c2(.24*s,.17*s,.34*s,0xc2a468,CL.weave,x,(y||0)+.17*s,z,p,8);return K.c2(.25*s,.25*s,.03*s,0x9a8448,null,x,(y||0)+.34*s,z,p,8);};
K.fence2=(p,pts,hf,o)=>{o=o||{};for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/1.1)),an=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
  for(let k=0;k<=n;k++){if(k==n&&i<pts.length-2)continue;const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n,c=K.c2(.03,.04,.95,o.hex||BM,null,x,(hf?hf(x,z):0)+.45,z,p,5,{lo:.7,hi:1});c.rotation.z=(K.h2(k+i,3)-.5)*.14;}
  for(const yy of[.38,.74]){const y0=(hf?hf(a[0],a[1]):0),y1=(hf?hf(b[0],b[1]):0),m=K.b2(L,.035,.035,o.hex||BM,null,(a[0]+b[0])/2,(y0+y1)/2+yy+(K.h2(i,yy)-.5)*.05,(a[1]+b[1])/2,p,{ry:an,ns:1});m.rotation.z=Math.atan2(y1-y0,L)+(K.h2(i+1,yy)-.5)*.03;}}};
K.hay2=(p,x,z,s,y)=>{const g=new T.Group();g.position.set(x,y||0,z);g.scale.setScalar(s||1);p.add(g);const geo=new T.SphereGeometry(1,11,7,0,6.283,0,1.75),P=geo.attributes.position;for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i),f=1+(N(X*3+x,Z*3+Y*2)-.5)*.22;P.setXYZ(i,X*f*.95,(Y+.2)*1.45*f,Z*f*.95);}
 geo.computeVertexNormals();vgrad(setCell(geo,CL.thatch,0,1,.2,1),.6,1.1);K.m(geo,K.A2(0xe6cf8a),0,.12,0,g);K.c2(.035,.045,2.3,WD,null,0,1.15,0,g,5);return g;};
K.coop2=(p,x,z,s,y)=>{const geo=new T.SphereGeometry(.5*s,9,5,0,6.283,0,1.57);vgrad(setCell(geo,CL.weave),.75,1.1);return K.m(geo,K.A2(0xc9ad6c),x,y||0,z,p);};
K.umbrella2=(p,x,y,z,hex,tilt,ry)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.set(0,ry||0,tilt||.3,'YXZ');p.add(g);const b=GB(),n=14;for(let i=0;i<n;i++){const a0=i/n*6.283,a1=(i+1)/n*6.283,s=i%2?1:.86;
  b.tri([0,1.08,0],[Math.cos(a0)*.7,.86,Math.sin(a0)*.7],[Math.cos(a1)*.7,.86,Math.sin(a1)*.7],CL.white,[.5,0],[0,1],[1,1],[s*.8,s,s]);b.tri([Math.cos(a0)*.7,.86,Math.sin(a0)*.7],[Math.cos(a1)*.7,.86,Math.sin(a1)*.7],[Math.cos(a1)*.72,.8,Math.sin(a1)*.72],CL.white,[0,0],[1,0],[1,1],[[.95,.88,.6],[.95,.88,.6],[.95,.88,.6]]);}
 b.mesh(hex,g);K.c2(.018,.022,1.1,0x8a6a44,null,0,.52,0,g,5);K.s2(.035,0x5a3a26,0,1.1,0,g,5,4);return g;};
/* ---------- เรือนอีสานใต้ถุนสูง: ฝาไม้แป้นตีเกล็ด บานกระทุ้ง หลังคาสังกะสีสนิม ชานหน้ามุงจาก ใต้ถุนมีแคร่ กี่ โอ่ง ฟืน ---------- */
K.houseIsan2=(p,o)=>{const g=new T.Group();g.position.set(o.x,o.y||0,o.z);g.rotation.y=o.ry||0;p.add(g);const w=o.w||3.8,d=o.d||2.8,st=o.st||1.75,hw=o.hw||1.7,wall=o.wall||0xb89468,L=o.lit==null?1.1:o.lit,y0=st+.05;
 posts(g,w,d,st,3,3,0x5e4a3a,.115,1);deck(g,w+.3,d+.3,st,0x7a5a3c);
 K.b2(w,hw,d,wall,CL.plankH,0,y0+hw/2,0,g,{lo:.7,hi:1});for(const sx of[-1,1])for(const sz of[-1,1])K.b2(.11,hw,.11,WD,CL.plankV,sx*w/2,y0+hw/2,sz*d/2,g);K.b2(w+.14,.1,d+.14,WD,CL.plankH,0,y0+hw+.03,0,g);
 K.b2(.64,1.18,.05,0x7a5638,CL.door,-.15,y0+.62,d/2+.025,g,{ns:1});win(g,-w/2+.72,y0+hw*.56,d/2+.03,0,.52,.58,{lit:L,sh:'prop'});win(g,w/2-.72,y0+hw*.56,d/2+.03,0,.52,.58,{lit:L,sh:'prop'});
 win(g,w/2+.03,y0+hw*.56,-.1,Math.PI/2,.6,.58,{lit:L*.8,sh:'prop'});win(g,-w/2-.03,y0+hw*.56,.2,-Math.PI/2,.6,.58,{dark:1,sh:'prop'});win(g,-.9,y0+hw*.56,-d/2-.03,Math.PI,.6,.55,{lit:L*.7});win(g,.9,y0+hw*.56,-d/2-.03,Math.PI,.6,.55,{dark:1,sh:'prop'});
 K.roof2(g,{kind:'zinc',w:d+1.3,d:w+1.1,h:o.rh||1.3,y:y0+hw+.08,ry:Math.PI/2,hex:o.tint||0xc9bdb0,seed:o.seed||3,gcell:CL.weave,ghex:0xb59a5a,n:3,rust:1.25,bhex:0x6a4a34});
 /* ชานหน้า + เพิงมุงจาก + บันได */
 const vs=o.vside||1,vd=o.vd||1.5,vw=w*.62,vx=vs*(w/2-vw/2+.1),vy=st-.32,vz=d/2+.1+vd/2;posts(g,vw,vd,vy,2,2,0x5e4a3a,.09,7,vz);g.children.slice(-4).forEach(c=>c.position.x+=vx);
 K.b2(vw+.2,.09,vd+.1,0x8a6a48,CL.plankH,vx,vy,vz,g,{lo:.75,hi:1});rail(g,vx-vw/2,vz+vd/2,vx+vw/2,vz+vd/2,vy,.6,BM);rail(g,vx+vs*vw/2,vz-vd/2+.1,vx+vs*vw/2,vz+vd/2,vy,.6,BM);
 K.lean2(g,{kind:'thatch',w:vw+.7,run:vd+.25,drop:.62,x:vx,y:y0+hw-.12,z:d/2+.02,seed:9,posts:(y0+hw-.12-.62)-vy,phex:0x8a7444});
 stair(g,vx-vs*(vw/2+.08),vz,vy,-vs*Math.PI/2,.8);
 /* ใต้ถุน: ของใช้ + แสงอุ่น (ไม่เป็นโพรงมืด) */
 K.krae2(g,-w/2+1.05,-.15,0);K.firewood2(g,w/2-.6,-d/2+.5,.2);K.jar(g,w/2-.45,d/2-.35,1.05);K.jar(g,w/2-1.05,d/2-.2,.75);K.basket2(g,-w/2+.5,d/2-.4,1.1);K.basket2(g,-w/2+1.5,.2,.8,.5);
 {const lm=new T.Group();lm.position.set(.25,0,-.25);g.add(lm);for(const x of[-.5,.5])for(const z of[-.5,.5])K.b2(.07,1.15,.07,WD2,null,x,.57,z,lm);for(const z of[-.5,.5])K.b2(1.1,.06,.06,WD2,null,0,1.15,z,lm);K.b2(.06,.06,1.1,WD2,null,-.5,.5,0,lm);K.b2(.06,.06,1.1,WD2,null,.5,.5,0,lm);const cl=K.m(new T.PlaneGeometry(.9,1.05),K.clothMat('mudmee'),0,.78,0,lm);cl.rotation.x=-1.2;}
 K.glow(g,0,.95,.1,2.6,0xffb460,K.night?.5:.16);
 /* ครัวไฟท้ายเรือน (ควัน) */
 K.lean2(g,{kind:'zinc',w:1.7,run:1.0,drop:.35,x:-w/2+.7,y:y0+hw-.25,z:-d/2-.02,ry:Math.PI,seed:4,rust:1.5});K.b2(1.5,.9,.05,0x9a8058,CL.weave,-w/2+.7,y0+.45,-d/2-.9,g);
 g.userData.smoke=[-w/2+.7,y0+hw+.2,-d/2-.6];g.userData.top=y0+hw+1.5;return g;};
/* ---------- เถียงนา ---------- */
K.fieldHut2=(p,x,z,ry,y,s)=>{const g=new T.Group();g.position.set(x,y||0,z);g.rotation.y=ry||0;g.scale.setScalar(s||1);p.add(g);posts(g,2,1.7,2.05,2,2,0x7a6448,.07,5);K.b2(2.15,.07,1.85,BM,CL.weave,0,.75,0,g);for(const sz of[-1,1])K.b2(2.1,.06,.06,0x8a7444,null,0,.68,sz*.85,g);
 K.roof2(g,{kind:'thatch',w:2.9,d:2.7,h:.85,y:2.05,ry:Math.PI/2,seed:11,gcell:CL.weave,ghex:0xb59a5a,n:4,inset:.3,bhex:0x7a6448,bw:.08});
 for(let i=0;i<3;i++)K.b2(.5,.04,.05,0x8a7444,null,1.25,.2+i*.22,.3,g);for(const sz of[.05,.55])K.b2(.04,.85,.04,0x8a7444,null,1.25,.42,sz,g,{rz:.2});
 const cl=K.m(new T.PlaneGeometry(.55,.8,2,3),K.clothMat('khaoma'),-.6,1.5,.86,g);cl.userData.wind=2;cl.userData.windW=.5;K.jar(g,-.6,.2,.6,.78);return g;};
/* ---------- เรือนไม้สักล้านนา: หน้าจั่วหันออก กาแลไขว้ เติ๋นโล่ง หลังคาแป้นเกล็ด ร้านน้ำ ---------- */
K.houseTeak2=(p,o)=>{const g=new T.Group();g.position.set(o.x,o.y||0,o.z);g.rotation.y=o.ry||0;p.add(g);const w=o.w||3.9,d=o.d||2.9,st=o.st||1.25,hw=o.hw||1.55,wall=o.wall||0x7a5234,L=o.lit==null?1.2:o.lit,y0=st+.05,vd=1.55,D=d+vd;
 posts(g,w,D,st,3,4,0x4f3a2c,.12,2,vd/2);deck(g,w+.25,D+.2,st,0x6a4a32,vd/2);
 K.b2(w,hw,d,wall,CL.plankV,0,y0+hw/2,0,g,{lo:.72,hi:1});for(const sx of[-1,1])for(const sz of[-1,1])K.b2(.12,hw,.12,0x4a3020,CL.plankV,sx*w/2,y0+hw/2,sz*d/2,g);
 K.b2(.7,1.2,.05,0x5a3a24,CL.door,.5,y0+.62,d/2+.025,g,{ns:1});win(g,-.95,y0+hw*.55,d/2+.03,0,.6,.62,{lit:L,sh:'leaf',shex:0x6a452c,scell:CL.plankV});
 for(const sx of[-1,1]){win(g,sx*(w/2+.03),y0+hw*.55,-.5,sx*Math.PI/2,.56,.6,{lit:sx>0?L*.8:0,dark:sx<0,sh:'leaf',shex:0x6a452c,scell:CL.plankV});win(g,sx*(w/2+.03),y0+hw*.55,.55,sx*Math.PI/2,.56,.6,{lit:L*.6,sh:'leaf',shex:0x6a452c,scell:CL.plankV,open:.5});}
 win(g,0,y0+hw*.55,-d/2-.03,Math.PI,.7,.6,{lit:L*.6,sh:'leaf',shex:0x6a452c,scell:CL.plankV});
 /* เติ๋น: เสา ราว */
 for(const sx of[-1,1])K.b2(.12,hw,.12,0x4a3020,CL.plankV,sx*w/2,y0+hw/2,d/2+vd-.12,g);rail(g,-w/2,d/2+vd-.1,w/2-1.1,d/2+vd-.1,y0,.55,0x5a3a26);rail(g,-w/2,d/2+.1,-w/2,d/2+vd-.1,y0,.55,0x5a3a26);rail(g,w/2,d/2+.1,w/2,d/2+vd-.1,y0,.55,0x5a3a26);
 K.roof2(g,{kind:'tile',w:w+1.5,d:D+.9,h:o.rh||1.75,y:y0+hw+.02,z:vd/2,hex:o.tint||0x8a715a,seed:o.seed||5,style:'kalae',gcell:CL.plankV,ghex:0x6a452c,n:7,bhex:0x3f2a1c,bw:.2,inset:.3,curve:1.12});
 stair(g,w/2-.55,d/2+vd+.08,st,0,.85,0x5a3e28);
 /* ร้านน้ำ + กระถางดอก + ใต้ถุนเตี้ยเก็บฟืน/กระบุง + ระแนง */
 {const s=new T.Group();s.position.set(-w/2+.45,y0,d/2+vd-.45);g.add(s);K.b2(.7,.05,.4,0x6a4a32,null,0,.75,0,s);for(const x of[-.3,.3])K.b2(.05,.75,.05,0x4a3020,null,x,.37,0,s);K.jar(s,-.14,0,.42,.78);K.jar(s,.18,0,.36,.78);}
 for(let i=0;i<3;i++){K.c2(.11,.08,.16,0x8a4c2a,null,-w/2+.5+i*.42,y0+.08,d/2+.18,g,7);K.shrub2(g,-w/2+.5+i*.42,d/2+.18,.17,i+3,y0+.1,[0xc0507a,0xe0a03a,0x5a8a3a][i]);}
 K.firewood2(g,-w/2+.8,-.4,0);K.basket2(g,.5,.2,1.2);K.basket2(g,1.0,-.3,1);K.b2(w-.3,.5,.04,0x8a6a48,CL.weave,0,st-.3,-d/2+.06,g);
 K.glow(g,0,.7,.6,2.2,0xffb460,K.night?.45:.12);g.userData.smoke=[-w/2-.2,y0+hw+.4,-d/2+.3];g.userData.top=y0+hw+1.9;return g;};
/* ---------- เรือนไทยภาคกลาง: ฝาปะกน หลังคาทรงสูงแอ่น ปั้นลม ชานกว้าง ท่าน้ำ ---------- */
K.houseThai2=(p,o)=>{const g=new T.Group();g.position.set(o.x,o.y||0,o.z);g.rotation.y=o.ry||0;p.add(g);const w=o.w||3.2,d=o.d||2.5,st=o.st||1.6,hw=o.hw||1.7,wall=o.wall||0x94603c,L=o.lit==null?1:o.lit,y0=st+.05,td=o.td||2.1,D=d+td;
 posts(g,w+1.2,D,st,4,4,0x4f3a2c,.115,3,td/2,o.dn||0);deck(g,w+1.5,D+.25,st,0x7a5438,td/2);
 const body=K.b2(w,hw,d,wall,CL.pakon,0,y0+hw/2,0,g,{lo:.72,hi:1});for(const sx of[-1,1])for(const sz of[-1,1])K.b2(.12,hw+.1,.12,0x5a3624,CL.plankV,sx*w/2,y0+hw/2,sz*d/2,g);
 K.b2(.66,1.25,.05,0x6a4028,CL.door,0,y0+.64,d/2+.025,g,{ns:1});K.b2(.9,.08,.2,0x5a3624,null,0,y0+.02,d/2+.1,g);
 for(const sx of[-1,1]){win(g,sx*1.05,y0+hw*.56,d/2+.03,0,.5,.72,{lit:L,sh:'leaf',shex:0x7a4c30,scell:CL.pakon,open:1.1});win(g,sx*(w/2+.03),y0+hw*.56,0,sx*Math.PI/2,.6,.72,{lit:L*.7,sh:'leaf',shex:0x7a4c30,scell:CL.pakon});}
 win(g,-.7,y0+hw*.56,-d/2-.03,Math.PI,.55,.7,{dark:1,sh:'leaf',shex:0x7a4c30,scell:CL.pakon,open:.4});win(g,.7,y0+hw*.56,-d/2-.03,Math.PI,.55,.7,{lit:L*.6,sh:'leaf',shex:0x7a4c30,scell:CL.pakon});
 const rf=o.roof||0xa8583a;K.roof2(g,{kind:'tile',w:d+.9,d:w+.6,h:o.rh||2.25,curve:1.7,flare:.1,y:y0+hw+.2,ry:Math.PI/2,hex:rf,seed:o.seed||8,style:'thai',gcell:CL.pakon,ghex:wall,n:8,bhex:0x7a4a30,bw:.2,inset:.16});
 /* กันสาดปีกนกรอบเรือน */
 K.lean2(g,{kind:'tile',w:w+1.5,run:.75,drop:.34,x:0,y:y0+hw+.22,z:d/2-.05,hex:rf,seed:2});K.lean2(g,{kind:'tile',w:w+1.5,run:.75,drop:.34,x:0,y:y0+hw+.22,z:-d/2+.05,ry:Math.PI,hex:rf,seed:3});
 for(const sx of[-1,1])K.lean2(g,{kind:'tile',w:d+.5,run:.7,drop:.32,x:sx*(w/2-.05),y:y0+hw+.22,z:0,ry:sx*Math.PI/2,hex:rf,seed:4+sx});
 /* ชาน: ราวลูกกรง ซุ้มบันได กระถางบัว */
 const fx=(w+1.5)/2-.06,fz=d/2+td+.06;rail(g,-fx,fz,.2,fz,y0,.5,0x6a4028);rail(g,1.2,fz,fx,fz,y0,.5,0x6a4028,2);rail(g,-fx,d/2+.3,-fx,fz,y0,.5,0x6a4028);rail(g,fx,d/2+.3,fx,fz,y0,.5,0x6a4028);
 stair(g,.7,fz+.02,st+(o.dn?.5:0),0,.9,0x6a4a30).position.y=o.dn?-.5:0;
 K.jar(g,-fx+.45,d/2+td-.4,.7,y0);K.shrub2(g,-fx+.45,d/2+td-.4,.2,2,y0+.5,0x6aa648);K.c2(.2,.15,.22,0x8a4c2a,null,fx-.4,y0+.11,d/2+.5,g,8);K.shrub2(g,fx-.4,d/2+.5,.26,4,y0+.18,0x4f8a3a);K.krae2(g,-fx+1.0,d/2+.75,0,y0).scale.setScalar(.75);
 K.jar(g,-1.2,-.3,1.1);K.jar(g,-.4,-.6,.85);K.basket2(g,1.1,.4,1.1);K.firewood2(g,1.3,-.6,.3);K.glow(g,0,.9,.6,2.6,0xffb460,K.night?.45:.12);
 g.userData.smoke=[w/2+.3,y0+hw+.5,-d/2];g.userData.top=y0+hw+2.5;return g;};
/* แผงตลาด: โต๊ะไม้ กระจาดผลไม้ ผ้าใบซีด */
K.stall2=(p,x,z,ry,awn,y)=>{const g=new T.Group();g.position.set(x,y||0,z);g.rotation.y=ry;p.add(g);K.b2(2,.1,1,0x7a5a3c,CL.plankH,0,.78,0,g);for(const sx of[-1,1])for(const sz of[-1,1])K.b2(.08,.78,.08,WD,null,sx*.9,.39,sz*.42,g);K.b2(1.9,.5,.04,0x9a8058,CL.weave,0,.45,.46,g);
 K.lean2(g,{kind:'awning',w:2.4,run:1.5,drop:.4,x:0,y:2.15,z:-.55,hex:awn||0xb8605a,wind:.3});for(const sx of[-1,1]){K.c2(.035,.04,2.15,0x8a7444,null,sx*1.05,1.07,-.5,g,5);K.c2(.035,.04,1.78,0x8a7444,null,sx*1.05,.89,.9,g,5);}
 [[0xd9a03a,-.62],[0xb8443c,-.2],[0x7a9a3e,.22],[0xe0c070,.64]].forEach((f,i)=>{K.c2(.2,.15,.12,0xc2a468,CL.weave,f[1],.89,.05,g,8);for(let k=0;k<4;k++)K.s2(.075,f[0],f[1]+Math.cos(k*1.6)*.09,.98+(k==3?.07:0),.05+Math.sin(k*1.6)*.09,g,6,5,{lo:.8,hi:1.15});});
 for(let k=0;k<5;k++){const b=K.c2(.03,.03,.22,0xe6c84a,null,-.85+k*.06,1.55,-.3,g,5);b.rotation.z=.2-k*.1;}K.basket2(g,1.25,.3,1.1);K.basket2(g,-1.3,.5,.9);return g;};
K.chicken2=(p,x,z,ry,hen,y)=>{const g=new T.Group();g.position.set(x,y||0,z);g.rotation.y=ry;p.add(g);const bc=hen?0xb87a4a:0xd8c8a8,b=K.s2(.22,bc,0,.32,0,g,9,7);b.scale.set(1.2,1,1);
 K.s2(.12,hen?0xb87a4a:0xe8dcc8,.22,.52,0,g,7,5);K.c2(0,.05,.12,0xb0252a,null,.24,.66,0,g,5);const bk=K.c2(0,.04,.1,0xd9a03a,null,.36,.5,0,g,4);bk.rotation.z=-1.57;
 const t=K.c2(0,.12,.3,hen?0x6a3a24:0x3a5a3a,null,-.26,.48,0,g,6);t.rotation.z=.9;for(const s of[-.07,.07])K.c2(.015,.015,.2,0xd9a03a,null,0,.1,s,g,4);return g;};
/* ศาลารอรถ + ป้ายรถ (ป้ายสีพื้น ไม่มีตรา/ตัวอักษร) */
K.busStop2=(p,x,z,ry,sx,sz)=>{const g=new T.Group();g.position.set(sx,0,sz);g.rotation.y=ry;p.add(g);posts(g,2.2,1.2,2.0,2,2,0x6a4a34,.07,4);K.b2(1.9,.07,.45,0x7a5638,CL.plankH,0,.48,-.25,g);for(const q of[-.8,.8])K.b2(.07,.48,.4,WD,null,q,.24,-.25,g);K.b2(2.1,1.0,.04,0x9a8058,CL.weave,0,1.05,-.56,g);
 K.roof2(g,{kind:'zinc',w:2.0,d:2.8,h:.5,y:2.0,ry:Math.PI/2,hex:0xc9bdb0,seed:17,gcell:CL.weave,ghex:0xb59a5a,n:2,rust:1.3,bhex:0x6a4a34,bw:.1,inset:.2});
 K.c2(.04,.05,2.5,0x8a8478,null,x,1.25,z,p,6);K.b2(.9,.4,.05,0x39506e,CL.car,x,2.3,z,p,{ry:ry});K.b2(.6,.07,.06,0xe8d8a8,null,x,2.3,z,p,{ry:ry}).translateZ(.01);return g;};
/* ---------- ห้องแถวชิโน-โปรตุกีส: ซุ้มทางเดินโค้ง หน้าต่างบานเกล็ดหัวโค้ง ปูนซีดคราบน้ำ กระเบื้องดินเผา หลังบ้านเพิงสังกะสี ---------- */
K.shophouse2=(p,o)=>{const g=new T.Group();g.position.set(o.x,o.y||0,o.z);g.rotation.y=o.ry||0;p.add(g);const w=o.w||2.35,d=o.d||3,h1=1.62,h2=o.h2||1.55,wall=o.wall||0xd8a8a0,sh=o.shut||0x5f8a8a,tr=o.trim||0xeee6d6,L=o.lit==null?.8:o.lit,zf=d/2,H=h1+h2;
 K.b2(w,h2,d,wall,CL.plaster,0,h1+h2/2,0,g,{lo:.86,hi:1});K.b2(w,h1,d-.9,wall,CL.plaster,0,h1/2,-.45,g,{lo:.66,hi:.92});
 for(const sx of[-1,1])K.b2(.3,h1,.32,tr,CL.plaster,sx*(w/2-.15),h1/2,zf-.16,g,{lo:.68,hi:1});
 {const b=GB(),a=w/2-.3,n=8;for(let i=0;i<n;i++){const x0=-a+2*a*i/n,x1=-a+2*a*(i+1)/n,f=x=>h1-.52+.4*Math.sqrt(Math.max(0,1-x*x/(a*a)));b.quad([x0,h1,zf-.02],[x1,h1,zf-.02],[x1,f(x1),zf-.02],[x0,f(x0),zf-.02],CL.plaster,.95,i/n,(i+1)/n,0,.25);}b.mesh(wall,g);}
 K.b2(w,.07,.95,0xb8b0a4,CL.stone,0,.035,zf-.45,g,{lo:.9,hi:1});
 K.b2(w-.56,1.22,.05,o.door||0x6a4a34,CL.door,0,.64,zf-.88,g,{ns:1});K.box(w-.56,.2,.04,lit(L),0,1.38,zf-.88,g).castShadow=false;
 const nw=o.nw||2;for(let i=0;i<nw;i++){const x=(i-(nw-1)/2)*(w-.5)/nw*1.02,ww=nw==3?.36:.46,open=K.h2(i,o.x)>.6;
  if(open){K.box(ww,.8,.04,lit(L),x,h1+.72,zf+.01,g).castShadow=false;for(const sx of[-1,1])K.b2(ww/2,.8,.03,sh,CL.louver,x+sx*(ww/2+.08),h1+.72,zf+.13,g,{ry:-sx*1.1,ns:1});}else K.b2(ww,.8,.05,sh,CL.louver,x,h1+.72,zf+.03,g,{ns:1});
  const b=GB(),n=6;for(let k=0;k<n;k++){const a0=Math.PI*k/n,a1=Math.PI*(k+1)/n,R=ww/2+.05;b.tri([x,h1+1.12,zf+.045],[x+Math.cos(a0)*R,h1+1.12+Math.sin(a0)*R*.8,zf+.045],[x+Math.cos(a1)*R,h1+1.12+Math.sin(a1)*R*.8,zf+.045],CL.louver,[.5,1],[k/n,0],[(k+1)/n,0],.95);}b.mesh(open?0xf2e2b0:tr,g,{ns:1});
  K.b2(ww+.16,.06,.13,tr,CL.plaster,x,h1+.29,zf+.05,g,{ns:1});}
 for(const sx of[-1,0,1])if(sx||nw==2)K.b2(.12,h2-.1,.07,tr,CL.plaster,sx*(w/2-.06),h1+h2/2,zf+.03,g,{ns:1});
 K.b2(w+.08,.1,.18,tr,CL.plaster,0,h1+.03,zf+.05,g);K.b2(w+.12,.15,.22,tr,CL.plaster,0,H-.03,zf+.07,g);
 K.b2(w,.34,.1,wall,CL.plaster,0,H+.2,zf-.03,g,{lo:.9,hi:1});if(o.ped!==0){K.b2(o.ped==2?1.3:.9,.24,.1,tr,CL.plaster,0,H+.47,zf-.03,g);if(o.ped==2)K.b2(.5,.16,.1,tr,CL.plaster,0,H+.66,zf-.03,g);}
 K.roof2(g,{kind:'tile',w:d+.25,d:w-.02,h:.9,y:H+.02,z:-.06,ry:Math.PI/2,hex:o.roof||0xa8583a,seed:o.seed||4,gcell:CL.plaster,ghex:wall,n:6,barge:false,inset:.02});
 if(o.awn)K.lean2(g,{kind:'awning',w:w-.5,run:.75,drop:.3,x:0,y:h1-.12,z:zf+.02,hex:o.awn,wind:.25});
 if(o.sign){K.b2(.95,.3,.05,o.sign,CL.car,0,h1+.03,zf+.2,g,{ns:1});K.b2(.6,.1,.06,0xe8d8a8,null,0,h1+.03,zf+.21,g,{ns:1});}
 /* หลังบ้าน */
 K.lean2(g,{kind:'zinc',w:w-.3,run:1.0,drop:.4,x:0,y:h1+.25,z:-zf+.02,ry:Math.PI,seed:(o.seed||4)+3,rust:1.6,posts:h1-.15});win(g,-.45,h1+.85,-zf-.03,Math.PI,.5,.6,{dark:1,sh:'leaf',shex:sh,open:.5});K.box(.5,.6,.04,lit(L*.7),.5,h1+.85,-zf-.02,g).castShadow=false;
 K.jar(g,w/2-.4,-zf-.5,.9);K.b2(.5,.75,.4,0x8a8478,CL.zinc,-w/2+.45,.38,-zf-.3,g);
 g.userData.top=H+1;return g;};
/* ---------- เรือกอและ (ลวดลายเรขาคณิตออกแบบเอง) ---------- */
K.kolae2=(p,x,y,z,ry,L)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry||0;p.add(g);const geo=new T.BoxGeometry(L,.6,L*.25,18,3,4),P=geo.attributes.position,C=new Float32Array(P.count*3),cc=new T.Color();
 const band=[0xe0863a,0x2f6f9a,0xf0e6cc,0x3f8a5a,0xb8443c];
 for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i),u=X/(L/2),yf=Y/.6+.5,tp=1-Math.pow(Math.abs(u),2.3)*.94;
  let hex=yf>.72?band[(Math.floor((u+1)*9))%5]:yf>.5?0xf0e6cc:yf>.3?(Math.floor((u+1)*18)%2?0xd9a03a:0x2f6f9a):0x3a8f8c;if(Math.abs(u)>.86)hex=yf>.4?0xb8443c:0xf0e6cc;if(Math.abs(Z)<L*.1&&Y>.2)hex=0xb89a6a;
  cc.copy(K.col(hex,.1)).multiplyScalar(.75+yf*.3);C[i*3]=cc.r;C[i*3+1]=cc.g;C[i*3+2]=cc.b;
  P.setXYZ(i,X,Y+Math.pow(Math.abs(u),2.6)*(u>0?1.0:.7)*L*.22,Z*tp*(Y>0?1:.55));}
 geo.setAttribute('color',new T.BufferAttribute(C,3));setCell(geo,CL.white);geo.computeVertexNormals();const hull=K.m(geo,K.A2(0xffffff),0,.3,0,g);hull.material.color.setRGB(1,1,1);
 for(let i=0;i<3;i++)K.b2(.12,.04,L*.2,0x8a6a48,CL.plankH,-L*.22+i*L*.22,.52,0,g);
 const pr=K.b2(.5,.09,.05,0xb8443c,null,L*.52,1.02+L*.1,0,g,{rz:1.0});K.b2(.4,.08,.05,0x2f6f9a,null,-L*.5,.86+L*.06,0,g,{rz:-1.1});
 K.c2(.02,.025,1.5,0x8a6a44,null,-L*.1,1.2,0,g,5);{const f=K.m(new T.PlaneGeometry(.45,.3,3,2),K.A2(0xe0863a),-L*.1+.24,1.78,0,g);setCell(f.geometry,CL.white);vgrad(f.geometry,1,1);f.userData.wind=4;f.userData.windW=1.4;}
 const net=K.blob2(.3,0x9ab0a4,7,{sy:.5,ws:7,hs:5,cell:CL.weave,wind:0});net.position.set(L*.2,.6,0);net.userData.wind=0;g.add(net);for(let i=0;i<3;i++)K.s2(.07,[0xe0863a,0xf0e6cc,0xb8443c][i],L*.2+Math.cos(i*2)*.28,.66,Math.sin(i*2)*.2,g,6,5);return g;};
/* ---------- โรงหนังตะลุง: โรงไม้ไผ่ยกพื้น มุงจาก จอผ้าขาว เงาตัวหนังออกแบบเอง (เด็กดีดลูกแก้ว ควาย ต้นตาล) ธงราว ---------- */
K.stage2=(p,x,z,ry,o)=>{o=o||{};const g=new T.Group();g.position.set(x,o.y||0,z);g.rotation.y=ry||0;p.add(g);const W=3.6,D=2.2,fh=1.0;
 posts(g,W,D,3.1,3,2,0xa89050,.07,6);K.b2(W+.15,.1,D+.15,BM,CL.weave,0,fh,0,g);K.b2(W+.15,.5,.05,0x8a7444,CL.weave,0,fh-.3,D/2+.05,g);for(const sx of[-1,1])K.b2(.05,1.15,D,0xb59a5a,CL.weave,sx*W/2,fh+.62,0,g);K.b2(W,2.1,.05,0xb59a5a,CL.weave,0,fh+1.05,-D/2,g);
 const scr=K.tex(256,160,(c,Wd,Hd)=>{const q=c.createRadialGradient(Wd*.5,Hd*.62,8,Wd*.5,Hd*.6,Wd*.62);q.addColorStop(0,'#fffdf2');q.addColorStop(.55,'#f6ecd2');q.addColorStop(1,'#d9c39a');c.fillStyle=q;c.fillRect(0,0,Wd,Hd);c.fillStyle='#241710';
  /* ต้นตาล */c.fillRect(206,44,7,106);for(let i=0;i<7;i++){c.save();c.translate(209,46);c.rotate(-1.75+i*.58);c.beginPath();c.moveTo(0,0);c.lineTo(36,-9);c.lineTo(30,0);c.lineTo(36,9);c.fill();c.restore();}
  /* เด็กนั่งยองดีดลูกแก้ว */c.beginPath();c.arc(112,74,15,0,7);c.fill();c.beginPath();c.moveTo(98,88);c.lineTo(126,88);c.lineTo(132,122);c.lineTo(96,122);c.fill();c.save();c.translate(124,98);c.rotate(.42);c.fillRect(0,-4,38,8);c.restore();c.beginPath();c.moveTo(96,120);c.lineTo(132,120);c.lineTo(146,148);c.lineTo(90,148);c.fill();c.beginPath();c.moveTo(104,60);c.lineTo(112,50);c.lineTo(121,60);c.fill();
  c.beginPath();c.arc(168,142,6,0,7);c.fill();c.beginPath();c.arc(186,143,5,0,7);c.fill();
  /* ควาย */c.beginPath();c.ellipse(46,114,30,17,0,0,7);c.fill();c.beginPath();c.arc(78,100,11,0,7);c.fill();c.fillRect(24,124,8,24);c.fillRect(58,124,8,24);c.lineWidth=4.5;c.strokeStyle='#241710';c.beginPath();c.arc(80,84,11,3.5,5.7);c.stroke();c.beginPath();c.moveTo(16,108);c.quadraticCurveTo(6,118,10,134);c.stroke();
  /* รูฉลุ */c.fillStyle='#fbeecc';for(let i=0;i<6;i++){c.beginPath();c.arc(104+i*5,98+(i*7)%16,1.7,0,7);c.fill();c.beginPath();c.arc(28+i*7,112+(i%2)*5,1.9,0,7);c.fill();}
  c.fillStyle='#241710';c.fillRect(0,148,Wd,12);c.strokeStyle='rgba(120,90,50,.35)';c.lineWidth=3;c.strokeRect(2,2,Wd-4,Hd-4);});
 const sm=K.m(new T.PlaneGeometry(3,1.9),new T.MeshStandardMaterial({map:scr,emissiveMap:scr,emissive:new T.Color(0xffffff),emissiveIntensity:K.night?1.15:.9,roughness:1,side:T.DoubleSide}),0,fh+1.12,D/2+.02,g);sm.castShadow=false;
 for(const sx of[-1,1])K.b2(.07,2.05,.07,0x8a7444,null,sx*1.54,fh+1.1,D/2+.03,g);K.b2(3.2,.07,.07,0x8a7444,null,0,fh+2.1,D/2+.03,g);
 K.roof2(g,{kind:'thatch',w:D+1.2,d:W+.8,h:.8,y:3.1,ry:Math.PI/2,seed:13,gcell:CL.weave,ghex:0xb59a5a,n:4,bhex:0x8a7444,bw:.09});
 {const b=GB(),n=12,col=[[.85,.3,.26],[.95,.78,.3],[.2,.5,.62],[.95,.92,.82],[.3,.6,.42]];for(let i=0;i<n;i++){const x0=-W/2-.2+(W+.4)*i/n,x1=x0+(W+.4)/n*.8,y=3.0-Math.sin(Math.PI*i/(n-1))*.14;b.tri([x0,y,D/2+.62],[x1,y,D/2+.62],[(x0+x1)/2,y-.3,D/2+.62],CL.white,[0,0],[1,0],[.5,1],[col[i%5],col[i%5],col[i%5]]);}const m=b.mesh(0xffffff,g,{ns:1});m.userData.wind=4;m.userData.windW=.7;}
 K.krae2(g,-.7,D/2+1.5,.1);K.krae2(g,1.0,D/2+1.9,-.15);K.glow(g,0,fh+1.2,D/2+.3,5,0xffc878,K.night?.5:.22);
 if(o.light!==false){const Lt=K.plight(0xffc070,1.2,8);Lt.position.set(0,1.6,D/2+1.6);g.add(Lt);}g.userData.top=4;return g;};
/* ---------- สถานีไม้ชุมทาง: ฝาสองสี มุขจั่วกลาง นาฬิกา ชายคาชานชาลา ระบายลูกไม้ ระฆัง ม้านั่ง (ไม่มีตราหน่วยงาน) ---------- */
K.station2=(p,o)=>{const g=new T.Group();g.position.set(o.x,o.y||0,o.z);g.rotation.y=o.ry||0;p.add(g);const W=5.6,D=2.4,Hh=o.h||3.0,cr=0xe6cf9a,mr=0x8a4a34,L=o.lit==null?1.1:o.lit;
 K.b2(W+.2,.36,D+.2,0x9a9084,CL.stone,0,.18,0,g,{lo:.8,hi:1});K.b2(W,1.05,D,mr,CL.plankV,0,.36+.52,0,g,{lo:.72,hi:1});K.b2(W,Hh-1.05,D,cr,CL.plankH,0,.36+1.05+(Hh-1.05)/2,0,g,{lo:.88,hi:1});
 for(let i=0;i<5;i++)K.b2(.12,Hh,.1,0x6a3a2a,CL.plankV,-W/2+W*i/4,.36+Hh/2,D/2+.02,g,{ns:1});K.b2(W+.1,.1,.12,0x6a3a2a,null,0,.36+1.07,D/2+.03,g,{ns:1});
 for(const x of[-2.1,-.7,2.1])win(g,x,.36+1.85,D/2+.04,0,.6,.85,{lit:L,fhex:0x6a3a2a});K.b2(.8,1.8,.05,0x6a3a2a,CL.door,.7,.36+.9,D/2+.04,g,{ns:1});
 for(const sx of[-1,1])win(g,sx*(W/2+.03),.36+1.85,0,sx*Math.PI/2,.7,.85,{lit:L*.8,fhex:0x6a3a2a});
 K.roof2(g,{kind:'zinc',w:D+1.5,d:W+1.1,h:1.25,y:.36+Hh,ry:Math.PI/2,hex:0xc89a84,seed:6,gcell:CL.plankV,ghex:cr,n:3,rust:.9,bhex:0x6a3a2a,bw:.2});
 /* มุขจั่วกลาง + นาฬิกา + ป้ายชื่อ */
 K.b2(2.3,1.0,.5,cr,CL.plankH,0,.36+Hh+.5,D/2+.05,g,{lo:.9,hi:1});K.roof2(g,{kind:'zinc',w:2.9,d:1.9,h:.95,y:.36+Hh+1.0,z:D/2-.45,hex:0xc89a84,seed:9,gcell:CL.plankV,ghex:cr,n:2,rust:.8,bhex:0x6a3a2a,bw:.18,inset:.08});
 {const c=K.c2(.3,.3,.06,0xf4ecd8,null,0,.36+Hh+1.42,D/2+.52,g,14,{lo:1,hi:1});c.rotation.x=Math.PI/2;const rg=K.m(new T.TorusGeometry(.3,.035,5,16),K.A2(0x6a3a2a),0,.36+Hh+1.42,D/2+.54,g);setCell(rg.geometry,CL.white);vgrad(rg.geometry,.9,1);
  K.b2(.035,.2,.02,0x2a1c14,null,.03,.36+Hh+1.5,D/2+.56,g,{rz:-.3,ns:1});K.b2(.03,.14,.02,0x2a1c14,null,-.05,.36+Hh+1.44,D/2+.56,g,{rz:1.1,ns:1});}
 K.sign(g,o.name||'ชุมทางสี่ภาค',2.1,.46,0,.36+Hh+.42,D/2+.33,0);
 /* ชายคาชานชาลา + เสาค้ำ + ระบายลูกไม้ */
 const run=o.run||1.35,cz=D/2+run,cy=.36+Hh-.1,hp=cy-.48;K.lean2(g,{kind:'zinc',w:W+1.4,run:run+.15,drop:.16,x:0,y:cy+.08,z:D/2-.02,hex:0xc89a84,seed:12,rust:.9});
 for(let i=0;i<4;i++){const x=-W/2+.3+(W-.6)*i/3;K.b2(.13,hp,.13,0x6a3a2a,CL.plankV,x,.34+hp/2,cz-.2,g);K.b2(.07,.07,.7,0x6a3a2a,null,x,cy-.42,cz-.48,g,{rx:-.75,ns:1});for(const sx of[-1,1])K.b2(.55,.06,.06,0x6a3a2a,null,x+sx*.22,cy-.36,cz-.2,g,{rz:sx*.75,ns:1});}
 K.b2(W+1.3,.1,.1,0x6a3a2a,null,0,cy-.14,cz-.2,g);{const b=GB(),n=26;for(let i=0;i<n;i++){const x0=-W/2-.65+(W+1.3)*i/n,x1=x0+(W+1.3)/n;b.tri([x0,cy-.1,cz-.02],[x1,cy-.1,cz-.02],[(x0+x1)/2,cy-.36,cz-.02],CL.plankV,[0,0],[1,0],[.5,.4],.98);}b.mesh(0xeee0c0,g,{ns:1});}
 for(const x of[-1.6,1.9]){const bn=new T.Group();bn.position.set(x,.36,D/2+.5);g.add(bn);K.b2(1.2,.07,.4,0x7a5638,CL.plankH,0,.42,0,bn);K.b2(1.2,.4,.06,0x7a5638,CL.plankH,0,.72,-.2,bn,{rx:-.15});for(const sx of[-1,1])K.b2(.07,.42,.36,WD,null,sx*.5,.21,0,bn);}
 {const bx=W/2+.75;K.c2(.05,.06,2.3,0x6a3a2a,null,bx,1.35,D/2+.9,g,6);K.b2(.5,.06,.06,0x6a3a2a,null,bx-.2,2.4,D/2+.9,g);const bl=K.c2(.07,.16,.24,0xc9a24a,null,bx-.36,2.2,D/2+.9,g,9,{lo:.8,hi:1.1});K.s2(.04,0x5a3a26,bx-.36,2.05,D/2+.9,g,5,4);}
 K.b2(.6,.42,.4,0x7a5a3c,CL.plankH,-W/2+.5,.57,D/2+.5,g);K.b2(.5,.3,.34,0x9a6a44,CL.door,-W/2+.5,.93,D/2+.5,g);K.basket2(g,-W/2+1.1,D/2+.45,1,.36);
 for(const x of[-W/2+.1,W/2-.1]){K.shrub2(g,x,cz-.2,.2,x>0?2:5,cy-.62,x>0?0xc0507a:0x6aa648);}
 K.glow(g,-1.4,cy-.4,cz-.3,1.8,0xffb460,K.night?.9:.4);K.glow(g,1.4,cy-.4,cz-.3,1.8,0xffb460,K.night?.9:.4);g.userData.top=.36+Hh+2;return g;};
/* ---------- รถไฟ (วาดใหม่): หัวรถจักรไอน้ำถังข้างคันเล็ก + ตู้ไม้สองสีหลังคาโค้งมีช่องแสง — แกนยาว = x · y=0 คือหัวราง ---------- */
K.car2=(g,L,loco,o)=>{o=o||{};const dk=0x2d2a28,win=K.M(0xffe0a0,.4,{emissive:0xffb860,emissiveIntensity:K.night?2:1.15});
 const axle=(x,r)=>{const c=K.c2(r,r,1.42,dk,null,x,r,0,g,10,{lo:.8,hi:1});c.rotation.x=Math.PI/2;for(const s of[-1,1]){const h=K.c2(r*.42,r*.42,.05,loco?0xa83c30:0x6a6660,null,x,r,s*.72,g,8,{lo:1,hi:1});h.rotation.x=Math.PI/2;}};
 K.b2(L*.98,.14,1.2,dk,null,0,.5,0,g,{lo:.8,hi:1});
 if(loco){const gr=o.body||0x2f5f4e,rd=0xa83c30,br=0xd0a850;[-L*.3,0,L*.28].forEach(x=>axle(x,.34));for(const s of[-1,1])K.b2(L*.62,.06,.05,rd,null,0,.3,s*.76,g,{ns:1});
  const bo=K.c2(.47,.47,L*.56,gr,CL.car,L*.1,1.1,0,g,12,{lo:.7,hi:1.05});bo.rotation.z=Math.PI/2;const sb=K.c2(.5,.5,.3,0x2a2826,null,L*.41,1.1,0,g,12,{lo:.8,hi:1});sb.rotation.z=Math.PI/2;
  for(const x of[-.02,.22])for(const q of[x*L]){const bd=K.c2(.485,.485,.05,br,null,q,1.1,0,g,12,{lo:.9,hi:1.1});bd.rotation.z=Math.PI/2;}
  for(const s of[-1,1])K.b2(L*.4,.42,.2,gr,CL.car,L*.08,.86,s*.56,g,{lo:.8,hi:1});
  K.c2(.17,.12,.5,0x2a2826,null,L*.36,1.78,0,g,9);K.c2(.2,.17,.1,br,null,L*.36,2.06,0,g,9,{lo:1,hi:1.1});K.s2(.19,br,L*.1,1.6,0,g,9,6,{lo:.8,hi:1.15});K.c2(.07,.09,.2,br,null,-L*.08,1.64,0,g,6);
  K.b2(L*.3,1.25,1.4,o.cab||0x8a3c30,CL.car,-L*.33,1.2,0,g,{lo:.8,hi:1});const cr=K.c2(.78,.78,L*.36,0x55504a,null,-L*.33,1.82,0,g,10,{lo:.9,hi:1});cr.rotation.z=Math.PI/2;cr.scale.set(.32,1,1);
  for(const s of[-1,1]){K.box(.5,.42,.04,win,-L*.33,1.42,s*.71,g).castShadow=false;K.b2(.6,.05,.05,br,null,-L*.33,1.14,s*.72,g,{ns:1});}K.box(.04,.36,.5,win,-L*.33+L*.151,1.5,0,g).castShadow=false;
  K.b2(.12,.3,1.4,rd,null,L*.49,.55,0,g);{const b=GB();for(const s of[-1,1])b.quad([L*.5,.62,0],[L*.5,.62,s*.7],[L*.5+.42,.1,s*.62],[L*.5+.5,.1,0],CL.white,[.9,.9,.6,.6]);b.mesh(0x3a3634,g);}
  K.c2(.12,.12,.1,br,null,L*.47,1.72,0,g,8).rotation.z=Math.PI/2;K.box(.05,.16,.16,K.M(0xfff0c0,.3,{emissive:0xffe0a0,emissiveIntensity:3}),L*.5,1.72,0,g).castShadow=false;K.glow(g,L*.52,1.72,0,2.0,0xffe2b0,.9);
  for(let i=0;i<4;i++)K.puff(g,L*.36-i*.45,2.5+i*.5,(i%2-.5)*.2,.9+i*.55,.8+i*.45,0xe4ded6,.36-i*.07);
 }else{const lo=o.body||0x3f6b63,up=o.up||0xe9dfc0,bL=L-.5;for(const x of[-L*.36,-L*.22,L*.22,L*.36])axle(x,.24);for(const x of[-L*.29,L*.29])for(const s of[-1,1])K.b2(L*.22,.12,.06,0x3a3634,null,x,.3,s*.7,g,{ns:1});
  K.b2(bL,.68,1.42,lo,CL.car,0,.94,0,g,{lo:.78,hi:1});K.b2(bL,.62,1.42,up,CL.car,0,1.59,0,g,{lo:.92,hi:1});K.b2(bL+.02,.05,1.45,o.stripe||0xc9a24a,null,0,1.28,0,g,{ns:1});
  const nW=o.nw||4;for(let i=0;i<nW;i++){const x=-bL/2+.45+(bL-.9)*i/(nW-1);for(const s of[-1,1]){K.box(.42,.4,.04,win,x,1.6,s*.715,g).castShadow=false;K.b2(.5,.04,.05,lo,null,x,1.38,s*.72,g,{ns:1});}}
  const rf=K.c2(.8,.8,L-.2,0x8a8378,CL.car,0,1.86,0,g,12,{lo:.85,hi:1});rf.rotation.z=Math.PI/2;rf.scale.set(.36,1,1);K.b2(bL*.8,.14,.5,0x9a9388,null,0,2.14,0,g,{lo:.9,hi:1});K.b2(bL*.84,.03,.62,0x7a746a,null,0,2.22,0,g);
  for(const sx of[-1,1]){K.b2(.24,.06,1.3,0x4a4642,null,sx*(L/2-.13),.58,0,g);for(const s of[-1,1])K.b2(.03,.6,.03,dk,null,sx*(L/2-.03),.9,s*.6,g,{ns:1});K.b2(.03,.03,1.2,dk,null,sx*(L/2-.03),1.2,0,g,{ns:1});K.b2(.04,1.1,.5,o.door||0x6a4a34,CL.door,sx*(bL/2+.005),1.15,0,g,{ns:1});}}
 return g;};
/* ---------- P3 รอบ 3: แนวเขาไกลมีมิติ (K.range2) · ฝนธรรมชาติ (K.rain2) ----------
   range2: ตาข่าย seg×rows ตามแนวโค้งขอบฟ้า · สันเขาจาก noise แบบสัน + ร่องเขา · แสงอบจากทิศแดดของเวที · ไล่สีตามความสูง
           · จางเข้าหาสีหมอกของเวทีตามระยะ (haze) และตีนเขาจมหมอก (mist) → 1 draw เมื่อ K.bake
   o: a0,a1 องศา · r รัศมีสัน · h สูง · dep ความลึกลาดด้านหน้า · pw ความชัน (<1 = หน้าผาภูยอดตัด) · flat · trees · peak · haze · mist */
K.range2=(p,o)=>{const seg=o.seg||72,rows=o.rows||7,dep=o.dep||o.h*1.5,P=[],C=[],I=[],nt=K.night,so=(K.st&&K.st.o)||{},sd=o.seed||1,fq=o.freq||5,
  hz=K.col(o.hazeHex||so.fog||(nt?0x23284a:0xd9c8b4),0),c0=K.col(o.hex),c1=K.col(o.top||o.hex),cs=K.col(o.shade||(nt?0x0c1226:0x2c3c50),0),cc=new T.Color(),
  sun=new T.Vector3(...(so.sun||[.9,.42,.2])).normalize(),base=o.base||0,pw=o.pw||1.3,W=rows+1;
 for(let i=0;i<=seg;i++){const f=i/seg,a=(o.a0+(o.a1-o.a0)*f)*Math.PI/180,ca=Math.cos(a),sa=-Math.sin(a),e=Math.pow(Math.sin(Math.PI*f),.5),rd=1-Math.abs(N(f*fq*2.3+sd*3,sd)-.5)*2;
  let hh=o.h*e*(.34+.8*Math.pow(K.fbm(f*fq+sd,sd*1.7),o.peak||1.2)+.22*rd*rd);
  if(o.flat)hh=Math.min(hh,o.h*o.flat*e)+N(f*30+sd,2)*o.h*.03;
  for(let k=0;k<=rows;k++){const t=k/rows,sp=N(f*fq*6+sd*5,t*2.2+sd)-.5,R=o.r-dep*(1-t)*(1+sp*.4*(1-t));
   P.push(ca*R,base+hh*Math.pow(t,pw)*(1+sp*.55*Math.sin(Math.PI*t))+(k==rows&&o.trees?(K.h2(i,sd)*.6+N(i*.7,sd)*.8)*o.trees*e:0),sa*R);}}
 for(let i=0;i<seg;i++)for(let k=0;k<rows;k++){const q=i*W+k;I.push(q,q+W,q+1,q+1,q+W,q+W+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const Nn=g.attributes.normal;
 for(let i=0;i<=seg;i++){const f=i/seg;for(let k=0;k<=rows;k++){const q=i*W+k,t=k/rows;let nx=Nn.getX(q),ny=Nn.getY(q),nz=Nn.getZ(q);if(ny<0){nx=-nx;ny=-ny;nz=-nz;}
   const ndl=Math.max(0,nx*sun.x+ny*sun.y+nz*sun.z),li=nt?.45+.55*ndl:.38+.9*ndl,tex=.9+N(f*seg*.9+k*2.1,sd+k*.7)*.2;
   cc.copy(c0).lerp(c1,Math.pow(t,1.5)).lerp(cs,(1-Math.min(1,li))*.6).multiplyScalar(Math.min(1.25,.5+li*.65)*tex*(nt?.2:1));
   cc.lerp(hz,Math.min(1,(o.haze||0)+Math.pow(1-t,1.6)*(o.mist==null?.5:o.mist)));C.push(cc.r,cc.g,cc.b);}}
 g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));
 const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}));m.castShadow=false;m.receiveShadow=false;p.add(m);return m;};
/* rain2: เส้นฝนไล่จางจากหัวถึงหาง ยาว/เร็ว/สว่างไม่เท่ากัน เอนตามระลอกลมชุดเดียวกับหญ้า (ลมแรง = เอนมาก) จางตามระยะกล้อง
   ฝนประจำถิ่น (o.all=1 หรือ o.local) = ทรงกระบอกขอบบาง เม็ดบางลงที่ขอบ ไม่ล้ำไปย่านอื่น + เพดานใต้เมฆ · ฝนทั้งเมือง (uAll 0..1) = ทั้งกล่อง
   + วงน้ำกระเซ็นบนพื้น (Points ลูกของเส้นฝน ใช้ uAll เดียวกัน) · CPU ≈ 0 · สัญญาเดิมของ K.rain ครบ (visible, material.uniforms.uAll/uReg) */
K.rain2=(n,c,sz,slant,o)=>{o=o||{};const local=o.local==null?(o.all==null||o.all>=1):!!o.local,P=new Float32Array(n*6),E=new Float32Array(n*2),S=new Float32Array(n*2),Wv=new Float32Array(n*2),Rn=new Float32Array(n*2),r=K.rng(o.seed||11);
 const spot=()=>{if(local){const a=r()*6.283,d=Math.sqrt(r())*.5;return [c[0]+Math.cos(a)*d*sz[0],c[2]+Math.sin(a)*d*sz[2]];}return [c[0]+(r()-.5)*sz[0],c[2]+(r()-.5)*sz[2]];};
 for(let i=0;i<n;i++){const q=spot(),y=c[1]+(r()-.5)*sz[1],sp=11+r()*10,w=r(),rn=r();P.set([q[0],y,q[1],q[0],y,q[1]],i*6);E.set([0,1],i*2);S.set([sp,sp],i*2);Wv.set([w,w],i*2);Rn.set([rn,rn],i*2);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('aEnd',new T.BufferAttribute(E,1));g.setAttribute('aSpd',new T.BufferAttribute(S,1));g.setAttribute('aW',new T.BufferAttribute(Wv,1));g.setAttribute('aR',new T.BufferAttribute(Rn,1));
 const regs=(o.regs||[]).concat([[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]]).slice(0,4).map(a=>new T.Vector4(...a));
 const U={uTime:K.U.uTime,uAll:{value:o.all==null?1:o.all},uReg:{value:regs},uC:{value:new T.Vector3(...c)},uS:{value:new T.Vector3(...sz)},uCol:{value:K.col(o.col||0xdfe8f0,0)},uOp:{value:o.op||.46},
  uRad:{value:local?Math.min(sz[0],sz[2])*.5:0},uCeil:{value:local?(o.ceil||c[1]+sz[1]*.5-3.2):1e4}};
 const MASK='float k=uAll;for(int i=0;i<4;i++){float d=length(p.xz-uReg[i].xy);k=max(k,uReg[i].w*(1.-smoothstep(uReg[i].z*.6,uReg[i].z,d)));}\nfloat m=uRad>0.?1.-smoothstep(uRad*.45,uRad,length(p.xz-uC.xz)):1.;';
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,
  vertexShader:'attribute float aEnd;attribute float aSpd;attribute float aW;attribute float aR;uniform float uTime;uniform float uAll;uniform float uRad;uniform float uCeil;uniform vec4 uReg[4];uniform vec3 uC;uniform vec3 uS;varying float vA;\nvoid main(){float lo=uC.y-uS.y*.5;float y=mod(position.y-lo-aSpd*uTime,uS.y)+lo;float fall=lo+uS.y-y;\nfloat g=.55+.45*sin(dot(position.xz,vec2(.19,.08))-uTime*.9);\nfloat sx=('+slant.toFixed(3)+')*(.35+1.15*g)+(aR-.5)*.07;float sz=(fract(aR*7.31)-.5)*.09+.05*sin(uTime*.6+position.x*.27);\nvec3 p=vec3(position.x+sx*fall,y,position.z+sz*fall);\n'+MASK+'\nfloat L=aSpd*.031*(.55+.9*fract(aR*3.7));p+=normalize(vec3(-sx,1.,-sz))*L*aEnd;\nvec4 mv=modelViewMatrix*vec4(p,1.);\nvA=step(aW,k*m)*(1.-aEnd*.9)*(.55+.45*fract(aR*5.3))*(.45+.55*m)*smoothstep(0.,2.,fall)*smoothstep(uCeil,uCeil-3.,y)*mix(.7,1.,smoothstep(80.,16.,-mv.z));gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 uCol;uniform float uOp;varying float vA;void main(){if(vA<.004)discard;gl_FragColor=vec4(uCol,uOp*vA);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const L=new T.LineSegments(g,mat);L.frustumCulled=false;L.name='rain2';
 {const ns=Math.min(260,Math.round(n*.14)),SP=new Float32Array(ns*3),SA=new Float32Array(ns*2),hf=K.rainGround2;for(let i=0;i<ns;i++){const q=spot();SP.set([q[0],hf?hf(q[0],q[1]):.04,q[1]],i*3);SA.set([r(),r()],i*2);}
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(SP,3));sg.setAttribute('aP',new T.BufferAttribute(SA,2));
  const sm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,
   vertexShader:'attribute vec2 aP;uniform float uTime;uniform float uAll;uniform float uRad;uniform vec4 uReg[4];uniform vec3 uC;varying float vA;\nvoid main(){vec3 p=position;'+MASK+'\nfloat t=fract(uTime*(1.5+aP.y)+aP.x*7.);vA=step(aP.x,k*m)*(1.-t)*(.5+.5*m);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp((.1+.36*t)*520./-mv.z,1.5,16.);gl_Position=projectionMatrix*mv;}',
   fragmentShader:'uniform vec3 uCol;uniform float uOp;varying float vA;void main(){if(vA<.01)discard;float d=length((gl_PointCoord-.5)*vec2(1.,2.2));float a=smoothstep(.5,.4,d)*smoothstep(.14,.32,d);if(a<.02)discard;gl_FragColor=vec4(uCol,a*vA*uOp*1.1);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  const pt=new T.Points(sg,sm);pt.frustumCulled=false;pt.name='rain2splash';L.add(pt);}
 K.scene.add(L);return L;};
/* ---------- P3 รอบ 3: ชุดของประกอบฉาก (set dressing) — ทุกชิ้นใช้ atlas เดียว → รวมเป็น draw เดิมของกลุ่ม ---------- */
K.crate2=(p,x,z,s,ry,y,hex)=>{s=s||1;const g=new T.Group();g.position.set(x,y||0,z);g.rotation.y=ry||0;p.add(g);const h=.42*s,w=.58*s;K.b2(w,h,w*.8,hex||0xa98458,CL.plankH,0,h/2,0,g,{lo:.62,hi:1.05});
 for(const sx of[-1,1])for(const sz of[-1,1])K.b2(.06*s,h+.02,.06*s,0x6a4a30,null,sx*w*.5,h/2,sz*w*.4,g,{ns:1,lo:.7,hi:1});K.b2(w+.04,.05*s,w*.8+.04,0x7a5a3c,CL.plankH,0,h,0,g,{ns:1});return g;};
K.sack2=(p,x,z,s,ry,y,hex)=>{s=s||1;const m=K.s2(.3*s,hex||0xcdbb94,x,(y||0)+.24*s,z,p,8,6,{cell:CL.weave,lo:.55,hi:1.1});m.scale.set(1,.82,.74);m.rotation.y=ry||0;K.c2(.05*s,.09*s,.1*s,0xb8a57c,null,x,(y||0)+.5*s,z,p,5,{ns:1});return m;};
K.bucket2=(p,x,z,s,y,hex)=>{s=s||1;K.c2(.17*s,.13*s,.3*s,hex||0x8f9aa0,CL.zinc,x,(y||0)+.15*s,z,p,9,{lo:.6,hi:1.05});return K.c2(.15*s,.15*s,.02,0x5c7c8c,null,x,(y||0)+.27*s,z,p,9,{ns:1});};
K.kratip2=(p,x,z,s,y)=>{s=s||1;K.c2(.13*s,.11*s,.2*s,0xcdb476,CL.weave,x,(y||0)+.1*s,z,p,8,{lo:.7,hi:1.05});K.c2(.14*s,.14*s,.07*s,0xb89a5a,CL.weave,x,(y||0)+.23*s,z,p,8,{ns:1});return K.s2(.03*s,0x8a6a40,x,(y||0)+.28*s,z,p,5,4);};
/* หินสไตไลซ์เหลี่ยมมน: หน้าตัดชัด ไล่สีโคนเข้ม-ยอดสว่าง มีคราบมอส */
K.rock2=(p,x,z,s,seed,y,hex)=>{const geo=new T.IcosahedronGeometry(s,1),P=geo.attributes.position;seed=seed||1;for(let i=0;i<P.count;i++){const X=P.getX(i),Y=P.getY(i),Z=P.getZ(i),f=1+(N(Math.round(X*3/s)+seed,Math.round(Y*3/s)*1.7+Math.round(Z*3/s)*.6+seed)-.5)*.5;P.setXYZ(i,X*f*1.15,Math.max(-s*.3,Y*f*.72),Z*f);}
 geo.computeVertexNormals();setCell(geo,CL.stone);shade(geo,(X,Y)=>.62+.5*K.ss(-s*.3,s*.7,Y));const m=K.m(geo,K.A2(hex||0x9a948a),x,(y||0)+s*.22,z,p);m.rotation.y=seed*1.7;return m;};
/* จักรยานเก่า (พิงผนัง/รั้ว): ล้อ 2 วง โครงสามเหลี่ยม ตะกร้าหน้า */
K.bike2=(p,x,z,ry,y,hex)=>{const g=new T.Group();g.position.set(x,y||0,z);g.rotation.set(0,ry||0,.16,'YXZ');p.add(g);hex=hex||0x4f6a7a;
 for(const sx of[-1,1]){const w=K.m(new T.TorusGeometry(.3,.028,5,14),K.A2(0x2a2826),sx*.48,.33,0,g);setCell(w.geometry,CL.white);vgrad(w.geometry,.8,1);K.c2(.035,.035,.05,0x9a9a94,null,sx*.48,.33,0,g,6,{ns:1}).rotation.x=Math.PI/2;}
 const bar=(x0,y0,x1,y1,t)=>{const L=Math.hypot(x1-x0,y1-y0);return K.b2(L,t||.035,t||.035,hex,null,(x0+x1)/2,(y0+y1)/2,0,g,{rz:Math.atan2(y1-y0,x1-x0),ns:1});};
 bar(-.48,.33,-.12,.36);bar(-.12,.36,.3,.78);bar(-.2,.82,.3,.78);bar(-.12,.36,-.2,.82);bar(-.48,.33,-.2,.82);bar(.48,.33,.34,.95);K.b2(.04,.04,.46,0x3a3430,null,.34,.97,0,g,{ns:1});K.b2(.26,.05,.14,0x4a3626,null,-.22,.87,0,g,{ns:1});
 K.c2(.15,.12,.18,0xc2a468,CL.weave,.52,.78,0,g,7,{ns:1});K.b2(.3,.03,.16,0x3a3430,null,-.5,.68,0,g,{ns:1});return g;};
/* ราวธงผ้าสามเหลี่ยม (ผ้าซีด) ระหว่าง 2 จุด [x,y,z] หย่อนกลาง ปลิวตามลม */
K.bunting2=(p,a,b,n,sag,cols)=>{const g=GB(),col=cols||[[.8,.34,.3],[.9,.76,.36],[.3,.52,.6],[.92,.89,.8],[.36,.58,.44]];n=n||10;const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-Math.sin(Math.PI*t)*(sag==null?.3:sag),a[2]+(b[2]-a[2])*t];
 for(let i=0;i<n;i++){const A=at(i/n),B=at((i+.72)/n),M=at((i+.36)/n),c=col[i%col.length];g.tri(A,B,[M[0],M[1]-.3,M[2]],CL.white,[0,0],[1,0],[.5,1],[c,c,[c[0]*.8,c[1]*.8,c[2]*.8]]);g.quad(at(i/n),at((i+1)/n),[at((i+1)/n)[0],at((i+1)/n)[1]-.015,at((i+1)/n)[2]],[A[0],A[1]-.015,A[2]],CL.white,.35);}
 const m=g.mesh(0xffffff,p,{ns:1});m.userData.wind=4;m.userData.windW=.6;return m;};
/* กองของขาย (ผลไม้/ผัก/ผ้าพับ) วางบนแผงหรือเสื่อ: w×d ที่ความสูง y */
K.goods2=(p,x,y,z,w,d,seed,ry)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry||0;p.add(g);const r=K.rng((seed||1)*17+3),pal=[0xd9a03a,0xb8443c,0x7a9a3e,0xe0863a,0x8a4a7a,0xd8c060,0x5f8a48];
 const nx=Math.max(2,Math.round(w/.36));for(let i=0;i<nx;i++){const cx=-w/2+w*(i+.5)/nx,kind=Math.floor(r()*3),hex=pal[Math.floor(r()*pal.length)];
  if(kind==0){K.c2(.15,.12,.1,0xc2a468,CL.weave,cx,.05,0,g,7,{ns:1});for(let k=0;k<5;k++)K.s2(.06,hex,cx+Math.cos(k*1.3)*.07,.12+(k==4?.06:0),Math.sin(k*1.3)*.07,g,5,4,{lo:.7,hi:1.15});}
  else if(kind==1){for(let k=0;k<3;k++)K.b2(.26,.045,d*.5,[hex,0xf0e6d0,pal[(i+k)%7]][k],CL.weave,cx,.03+k*.047,(r()-.5)*.06,g,{ns:1,ry:(r()-.5)*.3});}
  else{for(let k=0;k<6;k++){const a=k*1.05;K.s2(.075,hex,cx+Math.cos(a)*.09*(k<5?1:0),.07+(k==5?.1:0),Math.sin(a)*.09*(k<5?1:0),g,5,4,{lo:.7,hi:1.15});}}}
 return g;};
/* จบชุด P3 */
})();
/* ===================== P3b (ธ.ค. 2026): ชุดโมเดล glb จาก Blender — assets/p3/<ชุด>_<hi|lo>.glb =====================
   ชุด: bld (เรือนอีสาน/เหนือ สถานี เถียงนา) · bld2 (เรือนไทย ห้องแถว โรงหนังตะลุง แผงตลาด) · veh (รถไฟ เรือ) · nat (ต้นไม้ หิน) · prop (ของประกอบ)
   ทุกชุด = atlas วาดมือแผ่นเดียว (AO + ไล่สี + ขอบสว่าง bake จาก Blender · สคริปต์ h1/p3_blender/) + meshopt + webp
   K.P3.load(ชุด,'hi'|'lo') → Promise<pack> (แคช · โหลดผ่าน G.L.wantUrl(url, hi?1:0) นับไบต์) · K.P3.put(กลุ่ม,pack,ชื่อ,x,y,z,ry,s) วาง 1 ชิ้น (ให้ K.bake รวมต่อ)
   K.P3.inst(กลุ่ม,pack,ชื่อ,[[x,y,z,ry,s],...]) = InstancedMesh 1 draw ต่อชนิด · หน้าต่าง/จอ = วัสดุเรือง (emissiveMap = atlas) สว่างตอนค่ำ */
(function(){
const T=THREE,packs={},mats=new Map();
const P3=K.P3={dir:'assets/p3/',
 /* P3d: บีบไฮไลต์ขาว/เทาอ่อนของ atlas (หลังคาสังกะสี ผ้าขาว) ไม่ให้จ้าเกิน — ชุดที่มีหลังคา · texel สว่าง (luma>.5) สีไม่สด (sat<.22) ลดลงสูงสุด 38% แบบเนียน */
 TAME:{bld:1,bld2:1,mini:1},
 tame(tex){const im=tex.image;if(!im||tex.userData.tamed||!im.width||typeof document=='undefined')return;tex.userData.tamed=1;
  try{const w=im.width,h=im.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,w,h),a=d.data;
   for(let i=0;i<a.length;i+=4){const r=a[i],g=a[i+1],b=a[i+2],mx=Math.max(r,g,b);if(mx<140)continue;const l=(.2126*r+.7152*g+.0722*b)/255,sat=(mx-Math.min(r,g,b))/mx;if(l<.5||sat>=.22)continue;
    let t=Math.min(1,(l-.5)/.28);t=t*t*(3-2*t);const k=1-.38*t*(1-sat/.22);a[i]=r*k;a[i+1]=g*k;a[i+2]=b*k;}
   x.putImageData(d,0,0);tex.image=c;tex.needsUpdate=true;}catch(e){console.warn('p3 tame',e);}},
 /* จุดควันครัวของเรือน (พิกัดท้องถิ่น x,y,z ของ three) — จาก out/*_meta.json */
 SMOKE:{house_isan:[-1.4,4.4,-1.9],house_yai:[1.5,4.4,-1.8],house_north:[-1.35,4.15,-1.15],house_central:[-1.2,4.95,-1.05]},
 /* pri (P3c): มีค่า = มาทางคิวสตรีม G.L.wantUrl (1 = ชุด hi ของย่านที่เห็น · 2 = ของเสริม) ไม่นับเป็นโหลดแรก · ไม่ใส่ = โหลดทันที (ชุด lo ของโหลดแรก) */
 load(set,lod,pri){const k=set+'_'+lod;if(packs[k]){if(pri===0&&G.L.wantUrl)G.L.wantUrl(P3.dir+k+'.glb',0).catch(()=>{});return packs[k];}
  packs[k]=G.L.wantUrl(P3.dir+k+'.glb',pri!=null?pri:(lod=='hi'?1:0)).then(buf=>new Promise((res,rej)=>{new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).parse(buf,'',g=>{
    const P={set,lod,key:k,models:{},map:null};g.scene.updateMatrixWorld(true);
    g.scene.children.forEach(n=>{const pr=[];n.traverse(m=>{if(!m.isMesh)return;const mt=m.material;if(!P.map&&mt.map){P.map=mt.map;P.map.userData.keep=true;K.keepT.add(P.map);P.map.anisotropy=4;}
      /* meshopt/KHR_mesh_quantization: ตำแหน่งเป็น int16 + เมทริกซ์ของ node → แปลงเป็น float ในพิกัดโมเดลจริง (K.bake และ InstancedMesh ใช้ตรง ๆ ได้) */
      {const g=m.geometry,PA=g.attributes.position,NA=g.attributes.normal,M=m.matrixWorld,nm=new T.Matrix3().getNormalMatrix(M),v=new T.Vector3(),P=new Float32Array(PA.count*3);
       for(let i=0;i<PA.count;i++){v.fromBufferAttribute(PA,i).applyMatrix4(M);P[i*3]=v.x;P[i*3+1]=v.y;P[i*3+2]=v.z;}g.setAttribute('position',new T.BufferAttribute(P,3));
       if(NA){const N=new Float32Array(NA.count*3);for(let i=0;i<NA.count;i++){v.fromBufferAttribute(NA,i).applyMatrix3(nm).normalize();N[i*3]=v.x;N[i*3+1]=v.y;N[i*3+2]=v.z;}g.setAttribute('normal',new T.BufferAttribute(N,3));}
       g.computeBoundingSphere();g.computeBoundingBox();}pr.push({geo:m.geometry,glow:/^p3glow/.test(mt.name||''),sway:/^p3sway/.test(mt.name||'')});});if(pr.length)P.models[n.name]=pr;});
    if(P.map&&P3.TAME[set])P3.tame(P.map);res(P);},e=>rej(e));})).catch(e=>{packs[k]=null;throw e;});
  return packs[k];},
 has(set,lod){return !!packs[set+'_'+lod];},
 mat(P,glow,night){const k=P.key+(glow?'g':'')+(night?'n':'d');let m=mats.get(k);
  if(!m){m=new T.MeshStandardMaterial({map:P.map,roughness:.9,metalness:0,side:T.DoubleSide,envMapIntensity:.5});
   if(glow){m.emissive=new T.Color(1,.86,.6);m.emissiveMap=P.map;m.emissiveIntensity=night?1.5:.3;}mats.set(k,m);}return m;},
 /* วัสดุต้นไม้ instanced: ไหวตามลมใน vertex shader (ยอดไหวมาก โคนนิ่ง · เฟสต่างกันตามตำแหน่งต้น) — CPU 0 */
 matSway(P,night){const k=P.key+'sw'+(night?'n':'d');let m=mats.get(k);if(m)return m;m=P3.mat(P,false,night).clone();m.onBeforeCompile=sh=>{sh.uniforms.uTime=K.U.uTime;
   sh.vertexShader='uniform float uTime;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n{float hh=max(0.,transformed.y-1.);vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);float ph=uTime*1.15+ip.x*.35+ip.z*.27;transformed.x+=sin(ph)*.011*hh*hh;transformed.z+=cos(ph*.8+1.3)*.008*hh*hh;}\n#endif');};
  m.customProgramCacheKey=()=>'p3sway';mats.set(k,m);return m;},
 put(parent,P,name,x,y,z,ry,s,o){o=o||{};const pr=P.models[name];if(!pr){console.warn('p3: ไม่มีโมเดล',name);return null;}const g=new T.Group();g.name='p3:'+name;g.position.set(x,y,z);g.rotation.y=ry||0;if(s!=null&&s!==1)g.scale.setScalar(s);
  pr.forEach(q=>{let geo=q.geo,top=0;
   /* P3c ผ้าไหวลม (วัสดุ p3sway): ย้ายจุดบนสุดของผ้าไปที่ y=0 ให้ K.bake คิดน้ำหนักลมจากขอบบน (wind 2) */
   if(q.sway&&!o.noSway){if(!q.sgeo){q.top=q.geo.boundingBox.max.y;q.sgeo=q.geo.clone();q.sgeo.translate(0,-q.top,0);}geo=q.sgeo;top=q.top;}
   const m=new T.Mesh(geo,P3.mat(P,q.glow,o.night==null?K.night:o.night));if(top){m.position.y=top;m.userData.wind=2;m.userData.windW=o.windW==null?.9:o.windW;}m.castShadow=!o.noShadow&&!q.glow;m.receiveShadow=true;g.add(m);});parent.add(g);return g;},
 inst(parent,P,name,list,o){o=o||{};const pr=P.models[name];if(!pr||!list.length)return null;const d=new T.Object3D(),out=[];
  const sway=/^(palm|tree|bamboo)/.test(name);
  /* P3d: o.sec=N (live: {ชื่อ:N}) → แบ่งรายการเป็น N ลิ่มตามมุมรอบจุดกำเนิด (แต่ละลิ่ม = InstancedMesh ของตัวเอง) ให้ frustum culling ตัดลิ่มที่อยู่นอกจอ — ลดสามเหลี่ยมฮับโดยภาพเท่าเดิม */
  const parts=[];if(o.sec>1&&list.length>=6){const B=[];for(let i=0;i<o.sec;i++)B.push([]);list.forEach(t=>B[Math.min(o.sec-1,Math.floor((Math.atan2(t[2],t[0])/(Math.PI*2)+.5)*o.sec))].push(t));B.forEach(b=>{if(b.length)parts.push(b);});}else parts.push(list);
  pr.forEach(q=>parts.forEach(L=>{const nt=o.night==null?K.night:o.night,im=new T.InstancedMesh(q.geo,o.far?P3.matFar(P,q.glow,nt,o.far):sway&&!q.glow?P3.matSway(P,nt):P3.mat(P,q.glow,nt),L.length);
   L.forEach((t,i)=>{d.position.set(t[0],t[1],t[2]);d.rotation.set(t[5]||0,t[3]||0,0);d.scale.setScalar(t[4]||1);d.updateMatrix();im.setMatrixAt(i,d.matrix);});
   im.instanceMatrix.needsUpdate=true;im.computeBoundingSphere();im.castShadow=!o.noShadow;im.receiveShadow=true;im.name='p3i:'+name;parent.add(im);out.push(im);}));return out;},
 /* ทิ้งกลุ่มโมเดลชุดเก่า (ตอนสลับ LOD): mesh ที่ K.bake รวมแล้วมี geometry ของตัวเอง → dispose · InstancedMesh ใช้ geometry ของ pack (ไม่ dispose) */
 /* วางทั้งฉาก + สลับ LOD อัตโนมัติ: โหลดแรก = ชุด lo (เล็ก) แล้วระดับสูง/กลางสตรีมชุด hi ทีหลัง (≥2.5 วิ ไม่นับในโหลดแรก) · ระดับต่ำใช้ lo ตลอด
    o: {st, ST:[[ชุด,ชื่อ,x,y,z,ry,s]] (รวมเป็น ~1 draw ต่อ atlas), IN/IND:{ชื่อ:[[x,y,z,ry,s]]} (instanced · IND = ของประกอบ ซ่อนที่ระดับต่ำ), SETOF:{ชื่อ:ชุด}, TRN+piv (ของที่ขยับ ไม่ทำเงา), on(mode)} */
 async live(o){const st=o.st,s=st.scene,night=!!st.night,SETOF=o.SETOF||P3.SETOF,L={mode:null,g:null,t:null};
  const used={};(o.ST||[]).forEach(q=>used[q[0]]=1);[o.IN,o.IND].forEach(I=>I&&Object.keys(I).forEach(n=>used[SETOF[n]]=1));if(o.TRN&&o.TRN.length)used.veh=1;const sets=Object.keys(used);
  const heavy={bld:1,bld2:1,veh:1},need=(m,k)=>m=='lo'?'lo':m=='hi'?'hi':heavy[k]?'hi':'lo';
  const loadFor=async m=>{const PK={};await Promise.all(sets.map(async k=>{const l=need(m,k);PK[k]=await P3.load(k,l,m!='lo'&&l=='hi'?1:undefined);}));return PK;};
  const lvNow=()=>K._lodF>=0?Math.min(3,K._lodF):(K.Q?K.Q.lod():0);
  const apply=(mode,PK)=>{if(!st.scene)return;const g=new T.Group();g.name='p3';s.add(g);
   /* P3d: (เฉพาะ mode กลาง/สูง — ระดับต่ำไม่แบ่ง เพราะ draw call แพงกว่าสามเหลี่ยม) o.secS=N → รวม mesh (K.bake) แยกเป็น N ลิ่มตามมุม ให้ culling ตัดอาคารที่อยู่นอกจอ (สามเหลี่ยมฮับสูงลดลง · +draw เล็กน้อย) */
   {const N=mode!='lo'&&o.secS>1?o.secS:1,gs=[];for(let i=0;i<N;i++){const x=new T.Group();x.name='p3s';x.userData.n=0;g.add(x);gs.push(x);}
    (o.ST||[]).forEach(q=>{const x=gs[N>1?Math.min(N-1,Math.floor((Math.atan2(q[4],q[2])/(Math.PI*2)+.5)*N)):0];x.userData.n++;P3.put(x,PK[q[0]],q[1],q[2],q[3],q[4],q[5],q[6],{night});});
    gs.forEach(x=>{if(x.userData.n)K.bake(x);else g.remove(x);});}
   if(o.IN)Object.keys(o.IN).forEach(n=>P3.inst(g,PK[SETOF[n]],n,o.IN[n],{night,sec:mode!='lo'&&o.sec&&o.sec[n]}));
   const dg=new T.Group();dg.name='p3d';dg.userData.lodHide=2;g.add(dg);if(o.IND)Object.keys(o.IND).forEach(n=>P3.inst(dg,PK[SETOF[n]],n,o.IND[n],{night,sec:mode!='lo'&&o.sec&&o.sec[n]}));dg.visible=lvNow()<2;
   let tg=null;if(o.piv&&o.TRN){tg=new T.Group();tg.name='p3t';o.piv.add(tg);o.TRN.forEach(q=>P3.put(tg,PK.veh,q[0],q[1],q[2],q[3],q[4],1,{night,noShadow:true}));K.bake(tg);}
   P3.drop(L.g);P3.drop(L.t);L.g=g;L.t=tg;L.mode=mode;if(o.on)o.on(mode);if(K.r)K.r.shadowMap.needsUpdate=true;};
  apply('lo',await loadFor('lo'));
  const t0=performance.now();let busy=false;st.ticks.push(()=>{if(busy||!st.scene)return;const lv=lvNow(),want=lv>=2?'lo':lv==1?'mid':'hi';if(want===L.mode)return;if(want!='lo'&&performance.now()-t0<2500)return;
   busy=true;loadFor(want).then(PK=>apply(want,PK)).catch(e=>console.warn('p3 lod',e)).then(()=>{busy=false;});});
  return L;},
 SETOF:{palm_sugar:'nat',palm_coco:'nat',tree_rubber:'nat',tree_pine:'nat',bamboo:'nat',rock_a:'nat',rock_b:'nat',rock_c:'nat',crate:'prop',crate_fruit:'prop',basket:'prop',basket_fruit:'prop',kratip:'prop',jar:'prop',bucket:'prop',sack:'prop',bicycle:'prop',banner:'prop',clothesline:'prop'},
 smoke(name,x,z,ry){const a=P3.SMOKE[name],c=Math.cos(ry),sn=Math.sin(ry);return new T.Vector3(x+a[0]*c+a[2]*sn,a[1],z-a[0]*sn+a[2]*c);},
 drop(g){K.release(g);}};   /* TEXLEAK: ทิ้งทุกอย่างในกลุ่มที่ฉากที่ยังเปิดอยู่ไม่ได้ใช้ (pack geometry ที่ยังใช้อยู่ไม่โดน) */
/* ทะเล/น้ำมีคลื่น + สีไล่ตื้น→ลึก + ฟองคลื่นวิ่งเข้าฝั่ง + ประกายแดด (shader เดียว 1 draw · ใช้ได้ทุกระดับ)
   o: {y, size, c:[x,z] ศูนย์กลางฝั่ง, r0 รัศมีน้ำตื้น, r1 รัศมีน้ำลึก, shallow, deep, foam, op} */
K.sea2=(o)=>{o=o||{};const night=K.night,U=T.UniformsUtils.merge([T.UniformsLib.fog,{uC:{value:new T.Vector2(o.c?o.c[0]:0,o.c?o.c[1]:0)},uR:{value:new T.Vector2(o.r0||12,o.r1||30)},
   cS:{value:K.col(o.shallow||(night?0x2a5a6a:0x6fd6c6),0)},cD:{value:K.col(o.deep||(night?0x14304e:0x2a7fb4),0)},cF:{value:K.col(o.far||(night?0x1a2c4a:0x7fb6d2),0)},cW:{value:K.col(night?0x9ab4d0:0xffffff,0)},uOp:{value:o.op==null?.92:o.op},uFoam:{value:o.foam==null?(night?.35:1):o.foam}}]);
 U.uTime=K.U.uTime;
 const m=new T.ShaderMaterial({uniforms:U,transparent:true,fog:true,depthWrite:false,
  vertexShader:'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){vec4 wp=modelMatrix*vec4(position,1.);vW=wp.xyz;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:`uniform vec2 uC,uR;uniform vec3 cS,cD,cF,cW;uniform float uTime,uOp,uFoam;varying vec3 vW;
#include <fog_pars_fragment>
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=vW.xz;float r=length(p-uC);float n=vn(p*.35+uTime*.05),n2=vn(p*1.3-uTime*.12);
 float dp=smoothstep(uR.x,uR.y,r+(n-.5)*3.);vec3 c=mix(cS,cD,dp);c=mix(c,cF,smoothstep(uR.y,uR.y*3.2,r));
 /* ลูกคลื่น: แถบสว่าง-มืดเคลื่อนเข้าฝั่ง + ระลอกเล็ก */
 float w=sin(r*1.15-uTime*.8+n*5.)*.5+.5,w2=sin(p.x*.9+p.y*.6+uTime*.6+n2*4.)*.5+.5;c*=.9+.16*w*w+.06*w2;
 /* ฟองคลื่นขาวใกล้ฝั่ง + เส้นฟองกลางน้ำ */
 float sh=1.-smoothstep(uR.x-1.5,uR.x+5.,r);float fo=smoothstep(.86,.98,sin(r*1.15-uTime*.8+n*5.))*smoothstep(.25,.7,n2);
 float cr=smoothstep(.8,.97,w2*w)*.5*(1.-dp*.6);c=mix(c,cW,clamp(fo*sh*.9+cr*.35,0.,1.)*uFoam);
 /* ประกายแดด */
 float sp=step(.965,vn(p*5.+vec2(uTime*.35,-uTime*.2)))*step(.5,vn(p*.8+uTime*.1));c+=cW*sp*.5*uFoam;
 float a=uOp*mix(.62,1.,smoothstep(uR.x-2.,uR.x+4.,r));gl_FragColor=vec4(c,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
}`});
 const me=new T.Mesh(new T.PlaneGeometry(o.size||320,o.size||320),m);me.rotation.x=-Math.PI/2;me.position.set(o.x||0,o.y==null?-.36:o.y,o.z||0);me.name='sea2';(K.root||K.scene).add(me);return me;};
})();
/* ===================== P3c (ธ.ค. 2026): ของสตรีมทีหลัง (ไม่อยู่ในโหลดแรก) =====================
   ชุด glb ใหม่: prop2 (ช่องตั๋ว ชานชาลา เสาไฟ ม้านั่ง เสาธง ราวผ้า 4 ภาค ลอมฟาง รั้วไม้ไผ่ กล้วย พุ่มเข็ม/ชบา กะหล่ำ แคร่ สุ่มไก่ เสาสัญญาณ)
     · anim (ควาย แม่ไก่ ไก่โต้ง — SkinnedMesh + ท่า Idle/Walk/Graze) · far (เกาะ ดงไม้ หมู่เรือนไกล เรือประมง) · mini (ของบนโต๊ะแผนที่)
   K.P3.later({st,sets,build(PK,mode)→ฟังก์ชันล้าง,delay,lodOf:{ชุด:'lo'}}) · ชุดใน lodOf โหลดตรง (pri 0 หลังเล่นได้แล้ว ไม่นับโหลดแรก) ไม่เข้าคิวสตรีม hi = โหลดหลังเล่นได้แล้ว (≥2.5 วิ) · ระดับต่ำใช้ lo · กลาง/สูงใช้ hi · เปลี่ยนระดับ → สร้างใหม่
   K.P3.zoo(lod) / K.P3.animal(กลุ่ม,Z,ชื่อ,o) / K.P3.roam(A,o) = สัตว์เดินเล่น-กินหญ้าเอง · K.P3.matFar = หมอกระยะเข้มขึ้นสำหรับของไกล
   K.farGround2 = ผืนดินไกลแบบวงแหวน (ละเอียดใกล้ หยาบไกล) + ลายแปลงนา · K.sea3 = ทะเลมีฟองตามแนวฝั่งจริง (แผนที่ความลึก) · K.hazeRing2 = ม่านหมอกขอบฟ้า
   วิธีใช้รถไฟ/สถานีเดี่ยว ๆ (ฉากเปิด/หน้าสร้างตัว): K.P3.kit — ดู h1/p3_blender/USAGE.md */
(function(){
const T=THREE,P3=K.P3,zoos={},fmats=new Map(),PRE={buffalo:'bf_',hen:'hn_',rooster:'rs_'};
const lvNow=()=>K._lodF>=0?Math.min(3,K._lodF):(K.Q?K.Q.lod():0);P3.lv=lvNow;
Object.assign(P3.SETOF,{ticket_booth:'prop2',platform:'prop2',lamp_post:'prop2',bench:'prop2',flag_pole:'prop2',rack_isan:'prop2',rack_north:'prop2',rack_central:'prop2',rack_south:'prop2',haystack:'prop2',fence_bamboo:'prop2',fence_post:'prop2',
 banana:'prop2',bush_khem:'prop2',bush_chaba:'prop2',cabbage:'prop2',krae:'prop2',coop:'prop2',signal:'prop2',island_a:'far',island_b:'far',island_c:'far',far_grove:'far',far_hamlet:'far',far_boat:'far'});
/* ของไกล: หมอกระยะเข้มกว่าหมอกฉาก k เท่า (ใช้สี/ความหนาแน่นของหมอกเวที → ฝนตก/กลางคืนตามเอง) */
P3.fogBoost=(m,k,tag)=>{const U={value:k||3.2};
 m.onBeforeCompile=sh=>{sh.uniforms.uFarK=U;sh.fragmentShader='uniform float uFarK;\n'+sh.fragmentShader.replace('#include <fog_fragment>','#ifdef USE_FOG\n#ifdef FOG_EXP2\n{float fd=fogDensity*uFarK;float ff=1.-exp(-fd*fd*vFogDepth*vFogDepth);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,ff);}\n#else\n{float ff=smoothstep(fogNear,fogFar,vFogDepth);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,ff);}\n#endif\n#endif');};
 m.customProgramCacheKey=()=>'p3far'+(tag||'');return m;};
P3.matFar=(P,glow,night,k)=>{const key=P.key+'far'+(glow?'g':'')+(night?'n':'d')+(k||3.2);let m=fmats.get(key);if(m)return m;m=P3.fogBoost(P3.mat(P,glow,night).clone(),k,glow?'g':'');fmats.set(key,m);return m;};
/* ชุดที่สตรีมทีหลัง: build(PK,mode) วางของแล้วคืนฟังก์ชันล้าง (เรียกเมื่อสลับระดับ) · PK.anim = ผลของ zoo */
P3.later=o=>{const st=o.st,L={mode:null,clean:null,fail:0},t0=performance.now();let busy=false;
 st.ticks.push(()=>{if(busy||!st.scene)return;const w=lvNow()>=2?'lo':'hi',now=performance.now();if(w===L.mode||now-t0<(o.delay==null?2500:o.delay)||now-L.fail<8000)return;busy=true;
  Promise.all(o.sets.map(k=>k=='anim'?P3.zoo(w,2):P3.load(k,(o.lodOf&&o.lodOf[k])||w,o.lodOf&&o.lodOf[k]?0:2))).then(arr=>{if(!st.scene)return;const PK={};o.sets.forEach((k,i)=>PK[k]=arr[i]);const prev=L.clean;L.clean=o.build(PK,w)||null;if(prev)prev();L.mode=w;if(K.r)K.r.shadowMap.needsUpdate=true;})
   .catch(e=>{L.fail=performance.now();console.warn('p3 later',e);}).then(()=>{busy=false;});});return L;};
/* ---------- สัตว์มีกระดูก ---------- */
P3.zoo=(lod,pri)=>{const k='anim_'+lod;if(zoos[k]){if(pri===0&&G.L.wantUrl)G.L.wantUrl(P3.dir+k+'.glb',0).catch(()=>{});return zoos[k];}
 zoos[k]=G.L.wantUrl(P3.dir+k+'.glb',pri!=null?pri:(lod=='hi'?1:0)).then(buf=>new Promise((res,rej)=>{new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).parse(buf,'',g=>{const Z={key:k,lod,roots:{},clips:g.animations,mat:null};
   g.scene.traverse(m=>{if(m.isMesh&&!Z.mat){const mp=m.material.map;if(mp){mp.userData.keep=true;K.keepT.add(mp);mp.anisotropy=4;}Z.mat=new T.MeshStandardMaterial({map:mp,roughness:.9,metalness:0,side:T.DoubleSide,envMapIntensity:.5});}});
   g.scene.children.forEach(n=>{Z.roots[n.name.replace(/_rig$/,'')]=n;});res(Z);},rej);})).catch(e=>{zoos[k]=null;throw e;});return zoos[k];};
/* วางสัตว์ 1 ตัว (หัวหันไป +X ของกลุ่ม) → A {g, play(ท่า,เวลาผสม), kill()} · ท่า: Idle | Walk | Graze */
P3.animal=(parent,Z,name,o)=>{o=o||{};const src=Z.roots[name];if(!src){console.warn('p3: ไม่มีสัตว์',name);return null;}const st=o.st||K.st,s=T.SkeletonUtils.clone(src),g=new T.Group();g.name='p3a:'+name;g.add(s);
 g.position.set(o.x||0,o.y||0,o.z||0);g.rotation.y=o.ry||0;g.scale.setScalar(o.s||1);
 s.traverse(m=>{if(m.isMesh){m.material=Z.mat;m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;}});
 const mx=new T.AnimationMixer(s),acts={},pre=PRE[name]||'';Z.clips.forEach(c=>{if(c.name.indexOf(pre)==0)acts[c.name.slice(pre.length)]=mx.clipAction(c);});
 const A={g,mx,acts,cur:null,clip:null,st,name,dead:false,
  play(n,fade){const a=acts[n]||acts.Idle;if(!a||a===A.cur)return;a.reset().play();if(A.cur){if(fade)A.cur.crossFadeTo(a,fade,false);else A.cur.stop();}A.cur=a;A.clip=n;},
  kill(){const i=st.mixers.indexOf(mx);if(i>=0)st.mixers.splice(i,1);A.dead=true;mx.stopAllAction();mx.uncacheRoot(s);K.release(g);}};   /* TEXLEAK: คืน bone texture/วัสดุของตัวที่ถูกทิ้ง (เดิมถอดออกเฉย ๆ ก่อน dropAll → ค้าง GPU) */
 st.mixers.push(mx);A.play(o.clip||'Idle',0);if(o.t)mx.update(o.t);g.userData.an=A;parent.add(g);return A;};
/* เดินเล่นรอบจุด home: ยืน → เดิน → กินหญ้า วนไป · o: {home:[x,z], r, speed, hf(x,z), ok(x,z), graze 0..1, seed, blob:{im,i,s}} */
P3.roam=(A,o)=>{o=o||{};const st=A.st,r=K.rng(o.seed||7),p=A.g.position,home=o.home||[p.x,p.z],R=o.r||2,sp=o.speed||.5,hf=o.hf||(()=>p.y),S={mode:A.clip||'Idle',t:.5+r()*4,tx:0,tz:0},d0=new T.Object3D();
 if(A.acts.Walk)A.acts.Walk.timeScale=o.walkScale||1;
 const blob=()=>{const b=o.blob;if(!b)return;d0.position.set(p.x,p.y+.04,p.z);d0.scale.set(b.s,1,b.s*.8);d0.updateMatrix();b.im.setMatrixAt(b.i,d0.matrix);b.im.instanceMatrix.needsUpdate=true;};blob();
 const tick=(t,d)=>{if(A.dead||!st.scene){const i=st.ticks.indexOf(tick);if(i>=0)st.ticks.splice(i,1);return;}
  if(S.mode=='Walk'){const dx=S.tx-p.x,dz=S.tz-p.z,dd=Math.hypot(dx,dz);
   if(dd<.08){S.mode=r()<(o.graze==null?.6:o.graze)?'Graze':'Idle';S.t=(S.mode=='Graze'?4:1.5)+r()*5;A.play(S.mode,.35);}
   else{let da=Math.atan2(-dz,dx)-A.g.rotation.y;da=Math.atan2(Math.sin(da),Math.cos(da));A.g.rotation.y+=da*Math.min(1,d*3.5);const stp=Math.min(dd,sp*d*Math.max(0,Math.cos(da)));p.x+=dx/dd*stp;p.z+=dz/dd*stp;p.y=hf(p.x,p.z);blob();}}
  else{S.t-=d;if(S.t>0)return;
   if(r()<.62){for(let i=0;i<6&&S.mode!='Walk';i++){const a=r()*6.2832,q=Math.sqrt(r())*R,x=home[0]+Math.cos(a)*q,z=home[1]+Math.sin(a)*q;if(!o.ok||o.ok(x,z)){S.tx=x;S.tz=z;S.mode='Walk';A.play('Walk',.3);}}if(S.mode!='Walk')S.t=1;}
   else{S.mode=S.mode=='Graze'?'Idle':'Graze';S.t=3+r()*5;A.play(S.mode,.4);}}};
 st.ticks.push(tick);A.S=S;return A;};
/* เงาวงกลมของสัตว์ทั้งชุด (1 draw) */
P3.blobIM=(parent,n)=>{const geo=new T.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);const im=new T.InstancedMesh(geo,new T.MeshBasicMaterial({map:K.blobTex,transparent:true,depthWrite:false}),n);im.frustumCulled=false;im.renderOrder=1;im.name='p3blob';
 const d=new T.Object3D();d.scale.setScalar(0);d.updateMatrix();for(let i=0;i<n;i++)im.setMatrixAt(i,d.matrix);parent.add(im);return im;};
/* ---------- ชุดใช้เดี่ยว: รถไฟ / สถานี / ชานชาลา สำหรับฉากเปิดและหน้าสร้างตัว (ไม่ต้องมีฮับ) ----------
   await K.P3.kit.train(กลุ่ม,{lod:'hi'|'lo',cars:['loco','car_a','car_b'],gap:3.06,night}) → Group (หัวรถหันไป +X · ล้อแตะ y=0 · ยาวคันละ ~3.0) · userData.cars=[Group...]
   await K.P3.kit.put(กลุ่ม,'station'|'platform'|'ticket_booth'|...,{x,y,z,ry,s,lod,bake}) → Group */
P3.kit={
 async train(parent,o){o=o||{};const P=await P3.load('veh',o.lod||'lo'),g=new T.Group(),cars=o.cars||['loco','car_a','car_b'],gap=o.gap||3.06;g.name='p3kit:train';g.userData.cars=[];
  cars.forEach((n,i)=>{const c=P3.put(g,P,n,-i*gap,0,0,0,1,{night:o.night,noShadow:o.noShadow});if(c)g.userData.cars.push(c);});
  g.position.set(o.x||0,o.y||0,o.z||0);g.rotation.y=o.ry||0;if(o.s)g.scale.setScalar(o.s);parent.add(g);if(o.bake)K.bake(g);return g;},
 async put(parent,name,o){o=o||{};const set=o.set||P3.SETOF[name]||({station:'bld',field_hut:'bld',house_isan:'bld',house_yai:'bld',house_north:'bld',loco:'veh',car_a:'veh',car_b:'veh',boat_kolae:'veh',boat_row:'veh',raintree:'nat'})[name]||'bld2';
  const P=await P3.load(set,o.lod||'lo'),g=P3.put(parent,P,name,o.x||0,o.y||0,o.z||0,o.ry||0,o.s||1,{night:o.night,noShadow:o.noShadow});if(g&&o.bake)K.bake(g);return g;}};
/* ---------- ผืนดินไกลแบบวงแหวน: ตาข่ายเชิงขั้ว (ถี่ใกล้ ห่างไกล) + สีต่อจุด × ลายแปลงนา/ดงไม้ (o.map) ---------- */
K.farGround2=o=>{const r0=o.r0||19,r1=o.r1||178,na=o.na||160,nr=o.nr||40,n=(na+1)*(nr+1),P=new Float32Array(n*3),C=new Float32Array(n*3),U=new Float32Array(n*2),I=[],S=o.uvS||r1*2;let k=0;
 for(let j=0;j<=nr;j++){const r=r0*Math.pow(r1/r0,j/nr);for(let i=0;i<=na;i++,k++){const a=i/na*6.2831853,x=Math.cos(a)*r,z=Math.sin(a)*r,h=o.hf(x,z),c=K.col(o.cf(x,z,h));P[k*3]=x;P[k*3+1]=h;P[k*3+2]=z;C[k*3]=c.r;C[k*3+1]=c.g;C[k*3+2]=c.b;U[k*2]=x/S+.5;U[k*2+1]=z/S+.5;}}
 for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const a=j*(na+1)+i,b=a+1,c=a+na+1,d=c+1;I.push(a,b,c,b,d,c);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 const mt=new T.MeshStandardMaterial({vertexColors:true,roughness:o.rough==null?.95:o.rough,map:o.map||null});if(o.fogK)P3.fogBoost(mt,o.fogK,'gnd');
 const m=new T.Mesh(g,mt);m.receiveShadow=true;m.name='farGround2';m.userData.keep=1;(K.root||K.scene).add(m);return m;};
/* แผนที่ความสูงพื้น (R8 · h -2..+1 ม.) สำหรับฟองคลื่นตามแนวฝั่ง · bumps=[[x,z,รัศมี,สูง]] = เกาะที่วางเพิ่ม */
K.depthTex2=(hf,size,res,bumps)=>{res=res||256;const D=new Uint8Array(res*res);for(let j=0;j<res;j++)for(let i=0;i<res;i++){const x=((i+.5)/res-.5)*size,z=((j+.5)/res-.5)*size;let h=hf(x,z);
   if(bumps)for(const b of bumps){const d=Math.hypot(x-b[0],z-b[1])/b[2];if(d<1.25)h=Math.max(h,b[3]-(b[3]+1.7)*d*d);}D[j*res+i]=Math.max(0,Math.min(255,Math.round((h+2)/3*255)));}
 const t=new T.DataTexture(D,res,res,T.RedFormat);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t;};
/* ทะเลรุ่น 3 = sea2 + น้ำตื้น/ฟองคลื่นตามแนวฝั่งจริงจากแผนที่ความสูง (o.dep, o.depSize) → เห็นฝั่ง/เกาะมีขอบคลื่นทุกมุมหมุน */
K.sea3=o=>{o=o||{};const night=K.night,U=T.UniformsUtils.merge([T.UniformsLib.fog,{uC:{value:new T.Vector2(o.c?o.c[0]:0,o.c?o.c[1]:0)},uR:{value:new T.Vector2(o.r0||12,o.r1||30)},uDS:{value:o.depSize||350},uY:{value:o.y==null?-.36:o.y},
   cS:{value:K.col(o.shallow||(night?0x2a5a6a:0x6fd6c6),0)},cD:{value:K.col(o.deep||(night?0x14304e:0x2a7fb4),0)},cF:{value:K.col(o.far||(night?0x1a2c4a:0x7fb6d2),0)},cW:{value:K.col(night?0x9ab4d0:0xffffff,0)},uOp:{value:o.op==null?.92:o.op},uFoam:{value:o.foam==null?(night?.35:1):o.foam},uFogK:{value:o.fogK||1}}]);
 U.uTime=K.U.uTime;U.uDep={value:o.dep};
 const m=new T.ShaderMaterial({uniforms:U,transparent:true,fog:true,depthWrite:false,
  vertexShader:'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){vec4 wp=modelMatrix*vec4(position,1.);vW=wp.xyz;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
  fragmentShader:`uniform vec2 uC,uR;uniform vec3 cS,cD,cF,cW;uniform float uTime,uOp,uFoam,uDS,uY,uFogK;uniform sampler2D uDep;varying vec3 vW;
#include <fog_pars_fragment>
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=vW.xz;float r=length(p-uC);float n=vn(p*.35+uTime*.05),n2=vn(p*1.3-uTime*.12);
 float dp=smoothstep(uR.x,uR.y,r+(n-.5)*3.);vec3 c=mix(cS,cD,dp);c=mix(c,cF,smoothstep(uR.y,uR.y*3.2,r));
 float w=sin(r*1.15-uTime*.8+n*5.)*.5+.5,w2=sin(p.x*.9+p.y*.6+uTime*.6+n2*4.)*.5+.5;c*=.9+.16*w*w+.06*w2;
 float sh=1.-smoothstep(uR.x-1.5,uR.x+5.,r);float fo=smoothstep(.86,.98,sin(r*1.15-uTime*.8+n*5.))*smoothstep(.25,.7,n2);
 float cr=smoothstep(.8,.97,w2*w)*.5*(1.-dp*.6);c=mix(c,cW,clamp(fo*sh*.9+cr*.35,0.,1.)*uFoam);
 /* แนวฝั่งไกล/เกาะ: ความลึก = ระดับน้ำ - ความสูงพื้น → น้ำตื้นสีเขียวใส + ฟองคลื่นซัดเป็นระลอก */
 float far=smoothstep(uR.x+3.,uR.x+9.,r);float dep=uY-(texture2D(uDep,p/uDS+.5).r*3.-2.);
 float sh2=(1.-smoothstep(.05,1.25,dep))*far;c=mix(c,mix(cS,cW,.12),sh2*.8);
 float fo2=(1.-smoothstep(.0,.5,dep))*(.45+.55*smoothstep(.2,.9,sin(dep*11.-uTime*1.3+n*6.)*.5+.5))*far;c=mix(c,cW,clamp(fo2,0.,1.)*uFoam*.9);
 float sp=step(.965,vn(p*5.+vec2(uTime*.35,-uTime*.2)))*step(.5,vn(p*.8+uTime*.1));c+=cW*sp*.5*uFoam;
 float a=uOp*mix(.62,1.,smoothstep(uR.x-2.,uR.x+4.,r));gl_FragColor=vec4(c,a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #ifdef USE_FOG
 #ifdef FOG_EXP2
 {float fd=fogDensity*uFogK;gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,1.-exp(-fd*fd*vFogDepth*vFogDepth));}
 #else
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear,fogFar,vFogDepth));
 #endif
 #endif
}`});
 const me=new T.Mesh(new T.PlaneGeometry(o.size||320,o.size||320),m);me.rotation.x=-Math.PI/2;me.position.set(o.x||0,o.y==null?-.36:o.y,o.z||0);me.name='sea3';(K.root||K.scene).add(me);return me;};
/* ม่านหมอกขอบฟ้า: ทรงกระบอกเปิด ไล่ความทึบจากพื้นขึ้นบน สีตามหมอกของเวที (1 draw) → ขอบทะเล/ทุ่งไกลกลืนเข้าฟ้า ไม่เห็นเส้นตัด */
K.hazeRing2=o=>{o=o||{};const r=o.r||150,h=o.h||22,y0=o.y0==null?-.3:o.y0,g=new T.CylinderGeometry(r,r,h,48,1,true);g.translate(0,y0+h/2,0);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,fog:false,uniforms:{uC:{value:o.color||K.scene.fog.color},uOp:{value:o.op==null?.8:o.op},uY:{value:new T.Vector2(y0,h)},uP:{value:o.pw||2.2}},
  vertexShader:'varying float vH;uniform vec2 uY;void main(){vH=(position.y-uY.x)/uY.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 uC;uniform float uOp,uP;varying float vH;void main(){float a=pow(1.-clamp(vH,0.,1.),uP)*uOp;gl_FragColor=vec4(uC,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const me=new T.Mesh(g,m);me.name='hazeRing2';me.renderOrder=o.order==null?2:o.order;me.frustumCulled=false;(K.root||K.scene).add(me);return me;};
})();
