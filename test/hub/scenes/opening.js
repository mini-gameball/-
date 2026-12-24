/* ฉากเปิดเรื่อง "ปิดเทอม กลับบ้านยาย" (P4 · P4b เร็วขึ้น ~10% + ดนตรี/เสียงพูด/เสียงเด็กเล่น) — หนัง 3D กล้องภาพยนตร์ ~42.6 วิ ถึงปุ่มเริ่ม · กดข้ามได้ตลอด (ตั๋ว "ข้าม" มุมขวาบน)
   ยังไม่เคยแตะ (มือถือเล่นเสียงไม่ได้) → ค้างภาพแรก "แตะเพื่อเริ่ม" (≤8 วิ แล้วเล่นต่อแบบเงียบ + ป้าย "แตะเพื่อเปิดเสียง") · เสียงทั้งหมดอยู่บล็อก SND ด้านล่าง
   ช็อต (O.i):
     0 room     ห้องในเมืองยามเย็น เด็กเหม่อริมหน้าต่าง · รถไฟของเล่น + โหลลูกแก้วบนขอบหน้าต่าง → กล้องดันเข้าหารถไฟของเล่น
     1 train    รถไฟชุด P3 (K.P3.kit.train) วิ่งผ่านนาภาคกลาง → ดอยเหนือ → ทุ่งอีสาน ฟ้ากว้าง (เวทีเดียว ภูมิประเทศ 3 ภาคเรียงตามราง)
     2 platform ชานชาลาชุมทาง (เวทีฮับ) รถไฟเข้าเทียบ ฝนพรำแดดออก ยายโบกมือ "มาแล้วบ่ หลานยาย"
     3 yard     กล้องกวาดต่อเนื่องจากชานชาลาไปลานลูกแก้ว เด็ก ๆ หันมา "มาเล่นนำกันบ่"
     4 title    กล้องถอยขึ้นเห็นชุมทางสี่ภาคทั้งเมือง + ไตเติล + ตั๋ว "เริ่มเล่น" (ค้างจนกด)
   การต่อช็อต: ข้ามเวที = ภาพละลาย (ถ่ายเฟรมสุดท้ายลง canvas แล้วจางออก — ไม่มีจอดำ ไม่มีม่าน) · ในเวทีฮับ = กล้องเคลื่อนต่อเนื่อง
   "เริ่มเล่น": ผู้เล่นเก่า → ฮับ (กล้องจบที่มุมภาพรวมของฮับพอดี ไม่ตัดจอ) · ผู้เล่นใหม่ → กล้องโฉบลงสถานีแล้วละลายเข้าหน้าสร้างตัว
   ทุกอย่างเป็นฟังก์ชันของเวลา (O.i, O.t) → เครื่องช้ายังจบตามเวลาจริง และ O.seek(วินาที) ใช้ถ่ายภาพทดสอบได้ (รุ่น -dev)
   โหลด: ใช้ชุด lo ที่อยู่ในโหลดแรกของฮับอยู่แล้ว (ไม่เพิ่มไฟล์) · หลังเล่นได้ สตรีมชุด hi/สัตว์/ฉากไกล ระหว่างสองช็อตแรก (O.warm)
   เขตไฟล์ P4: ไฟล์นี้เท่านั้น · ฮับใช้ผ่าน G.SC.hub (shot/camSet/place/overCam + ตัวแปร trainHold/rainForce) ไม่แก้ hub.js
   ข้อความ: ตารางสองภาษาของ P2 (G.T) · คีย์ที่ยังไม่มีใช้ค่าสำรอง FB ด้านล่าง (รายการอยู่ที่ h1/p4/STRINGS_TODO.md) */
(function(){
const T=THREE,G=window.G;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);},ez=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,mixn=(a,b,t)=>a+(b-a)*t;
/* ---------- ข้อความ (ค่าสำรองจนกว่า P2 เพิ่มคีย์ใน ui/strings.js) ---------- */
const FB={'op.c1':['“ปิดเทอมนี้ แม่ส่งไปอยู่บ้านยาย”','“This school break, Mum is sending me to Grandma’s.”'],
 'op.c2':['รถไฟสายสี่ภาค ข้ามทุ่ง ข้ามดอย<br>ไกลกว่าที่เคยไป','The four-region line, across fields and hills —<br>farther than I have ever been.'],
 'op.c3':['“มาแล้วบ่ หลานยาย”','“There you are, my grandchild!”'],'op.c4':['“มาเล่นนำกันบ่”','“Wanna come play with us?”'],
 'op.yai':['ยาย','Grandma'],'op.t1':['ปิดเทอม','School Break'],'op.t2':['ที่บ้านยาย','at Grandma’s'],
 'op.sub':['ชุมทางสี่ภาค','The Four-Region Junction'],'op.start':['เริ่มเล่น','Start'],'op.startNo':['ตอนที่ 1 · เที่ยวแรก','Episode 1 · first trip'],
 /* P4b (diff ถึง P2/H2-U: h2/patches/p4b_strings.diff) */
 'op.c3a':['“ยาย!”','“Grandma!”'],'op.tap':['แตะเพื่อเริ่ม','Tap to begin'],'op.tapSnd':['เปิดเสียงเพื่อฟังเพลงประกอบ','Turn your sound on for the music'],'op.snd':['แตะเพื่อเปิดเสียง','Tap for sound']};
const S=k=>{const D=G.STR&&G.STR.D;if(D&&D[k])return G.T(k);const f=FB[k];return f?f[G.lang&&G.lang()=='en'?1:0]:k;};
/* ---------- เส้นทางกล้อง: คีย์ [t, px,py,pz, lx,ly,lz, fov] ต่อด้วย Hermite (ความเร็วต่อเนื่อง ปลายสองข้างนิ่ง) ---------- */
const trk=keys=>{const n=keys.length,m=keys.map((k,i)=>{const a=keys[Math.max(0,i-1)],b=keys[Math.min(n-1,i+1)],dt=(b[0]-a[0])||1;return k.map((v,j)=>j&&i&&i<n-1?(b[j]-a[j])/dt:0);});
 return (t,o)=>{t=cl(t,keys[0][0],keys[n-1][0]);let i=0;while(i<n-2&&t>keys[i+1][0])i++;const a=keys[i],b=keys[i+1],h=b[0]-a[0],u=(t-a[0])/h,u2=u*u,u3=u2*u;
  for(let j=1;j<8;j++)o[j-1]=(2*u3-3*u2+1)*a[j]+(u3-2*u2+u)*h*m[i][j]+(-2*u3+3*u2)*b[j]+(u3-u2)*h*m[i+1][j];return o;};};
const CV=new Float32Array(7),P0=new T.Vector3(),L0=new T.Vector3(),PUSHC=new T.Vector3(0,5,-1.5),PUSHL=new T.Vector3(0,1.6,-8.4);
const camSet=(cam,v,ox)=>{cam.position.set(v[0]+(ox||0),v[1],v[2]);cam.lookAt(v[3]+(ox||0),v[4],v[5]);if(Math.abs(cam.fov-v[6])>.01){cam.fov=v[6];cam.updateProjectionMatrix();}};
/* ---------- ไอน้ำ/ควันหัวรถจักร: Points 1 draw ในพิกัดของ parent (ขยับตามรถ) ---------- */
const steam=(parent,x,y,z,o)=>{o=o||{};const n=o.n||30,P=new Float32Array(n*3),A=new Float32Array(n),r=K.rng(o.seed||5);for(let i=0;i<n;i++){P.set([x,y,z],i*3);A[i]=(i+r()*.8)/n;}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('aP',new T.BufferAttribute(A,1));
 const U={uTime:K.U.uTime,uCol:{value:K.col(o.col||0xf6f1ea,0)},uOp:{value:o.op==null?.5:o.op},uV:{value:new T.Vector3(...(o.v||[-2.4,2.8,0]))},uS:{value:o.size||1},uRate:{value:o.rate||.3},uPx:{value:1}};
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,
  vertexShader:'attribute float aP;uniform float uTime,uS,uRate,uPx;uniform vec3 uV;varying float vA;void main(){float t=fract(uTime*uRate+aP),w=aP*37.;vec3 p=position+uV*t*(.7+.6*fract(w))+vec3(sin(t*4.+w)*.3*t,t*t*.6,cos(t*3.+w*1.7)*.34*t);vA=smoothstep(0.,.07,t)*pow(1.-t,1.35);vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=min(240.*uPx,(.5+2.6*t)*uS*uPx*560./-mv.z);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 uCol;uniform float uOp;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uCol*(.84+.16*(1.-gl_PointCoord.y)),smoothstep(.5,.1,d)*vA*uOp);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const pt=new T.Points(g,m);pt.frustumCulled=false;pt.name='opSteam';pt.renderOrder=4;parent.add(pt);pt.userData.U=U;return pt;};
const px=()=>K.r.getPixelRatio()*K.H/844;
/* ---------- ภาพละลายข้ามเวที: ถ่ายเฟรม GL ล่าสุดลง canvas 2D (ชั้นบน #gl ใต้ UI) แล้วจางออก + แสงฟุ้งอุ่นกลางทาง ---------- */
const FX={el:null,t0:null,
 mk(){if(FX.el)return;const gl=document.getElementById('gl'),c=document.createElement('canvas'),w=document.createElement('div');c.id='opFx';w.id='opWash';
  c.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;opacity:0;display:none';
  w.style.cssText='position:absolute;inset:0;z-index:2;pointer-events:none;opacity:0;display:none;background:radial-gradient(ellipse 95% 75% at 50% 44%,rgba(255,244,222,.95),rgba(255,222,170,.6) 62%,rgba(255,204,150,.3))';
  gl.parentNode.insertBefore(w,gl.nextSibling);gl.parentNode.insertBefore(c,w);FX.el=c;FX.wash=w;FX.g=c.getContext('2d');},
 snap(){FX.mk();const s=K.r.domElement,c=FX.el,w=Math.min(s.width,720),h=Math.max(1,Math.round(w*s.height/s.width));if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
  try{FX.g.drawImage(s,0,0,w,h);}catch(e){return false;}FX.t0=null;c.style.display='block';c.style.opacity=1;return true;},
 fade(dur,wash){FX.dur=dur;FX.w=wash||0;FX.t0=performance.now();FX.wash.style.display=wash?'block':'none';
  const f=()=>{if(FX.t0==null)return;const u=cl((performance.now()-FX.t0)/(FX.dur*1000),0,1);FX.el.style.opacity=1-u*u*(3-2*u);FX.wash.style.opacity=Math.sin(u*Math.PI)*FX.w;if(u<1)requestAnimationFrame(f);else FX.clear();};requestAnimationFrame(f);},
 clear(){FX.t0=null;if(FX.el){FX.el.style.display='none';FX.el.style.opacity=0;FX.wash.style.display='none';FX.wash.style.opacity=0;}}};
/* เรียก fn หลังเรนเดอร์เฟรมถัดไป (rAF ที่ขอระหว่าง K.loop จะรันหลัง K.loop ของเฟรมหน้า = บัฟเฟอร์ GL ยังอยู่) */
const afterRender=fn=>requestAnimationFrame(fn);
/* ---------- CSS ของไตเติล (คลาส op-* เท่านั้น · ตัวอักษร/ตั๋วใช้ภาษาปุ่มรวมของ ui.css) ---------- */
const css=()=>{if(document.getElementById('opCss'))return;const s=document.createElement('style');s.id='opCss';s.textContent=
 '#screen .bar{transition:height 1.5s cubic-bezier(.4,0,.2,1)}#screen.op-full .bar{height:0!important}'+
 '#screen .op-cap{transition:opacity .4s ease}#screen.op-full .op-cap,#screen.op-full .stp,#screen.op-full .stl,#screen.op-full>.abs.t{opacity:0;transition:opacity .6s ease}'+
 '#screen.op-go .op-skip{opacity:0;pointer-events:none;transition:opacity .5s ease}#screen.op-go .op-skip *{pointer-events:none!important}'+
 '.op-shade{position:absolute;left:0;right:0;top:0;height:46%;pointer-events:none;opacity:0;transition:opacity 1.6s ease;background:linear-gradient(rgba(24,14,8,.62),rgba(24,14,8,.34) 52%,transparent)}'+
 '.op-shadeb{position:absolute;left:0;right:0;bottom:0;height:30%;pointer-events:none;opacity:0;transition:opacity 1.6s ease;background:linear-gradient(transparent,rgba(24,14,8,.6))}'+
 '.op-on .op-shade,.op-on .op-shadeb{opacity:1}'+
 '.op-ttl{position:absolute;left:0;right:0;top:calc(9.5% + env(safe-area-inset-top));display:flex;flex-direction:column;align-items:center;pointer-events:none;text-align:center}'+
 '.op-ttl .op-ep{font-size:13px;font-weight:600;letter-spacing:3px;color:#f1dfc0;text-shadow:0 1px 2px #1a0e06;opacity:0;transform:translateY(8px);transition:opacity .8s ease .1s,transform .8s ease .1s}'+
 '.op-ttl .op-words{display:flex;flex-wrap:wrap;justify-content:center;column-gap:.24em;max-width:360px;margin-top:6px}'+
 '.op-ttl .title{font-size:clamp(34px,min(15.4vw,13vh),68px);line-height:1.12;display:inline-block;opacity:0;transform:translateY(22px) scale(.94);filter:blur(5px);transition:opacity .9s cubic-bezier(.2,.7,.2,1),transform 1.1s cubic-bezier(.2,.8,.2,1),filter .9s ease}'+
 '.op-ttl .title.b{transition-delay:.38s}.op-ttl.en .title{font-size:clamp(28px,min(11.4vw,11vh),52px)}'+
 '.op-rule{width:0;height:9px;margin-top:10px;border-radius:2px;background:var(--teenjok);background-size:9px;border-top:1.5px solid #e8cf8a;border-bottom:1.5px solid #e8cf8a;box-shadow:0 2px 0 rgba(36,20,11,.7);transition:width 1.1s cubic-bezier(.3,.7,.2,1) .7s}'+
 '.op-ttl .sub{margin-top:9px;font-size:14px;font-weight:600;letter-spacing:2.5px;color:#fbeed0;text-shadow:0 1px 0 #24140b,0 0 8px rgba(20,10,5,.9);opacity:0;transition:opacity .9s ease 1.1s}'+
 '.op-on .op-ttl .op-ep,.op-on .op-ttl .sub{opacity:1;transform:none}.op-on .op-ttl .title{opacity:1;transform:none;filter:none}.op-on .op-rule{width:168px}'+
 '.op-start{position:absolute;left:50%;bottom:calc(12.5% + env(safe-area-inset-bottom));width:min(270px,72vw);margin-left:calc(min(270px,72vw)/-2);opacity:0;transform:translateY(16px);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.8,.2,1)}'+
 '.op-go .op-start{opacity:1;transform:none}.op-go .op-start .tkw{animation:opPulse 2.4s ease-in-out 1s infinite}'+
 '@keyframes opPulse{0%,100%{transform:none}50%{transform:translateY(-3px) scale(1.025)}}'+
 '#screen.op-out>*{opacity:0!important;transition:opacity .4s ease!important}'+
 /* P4b: แตะเพื่อเริ่ม (ภาพแรกของห้องยามเย็นนิ่ง ฝุ่น/พัดลมยังขยับ) + ป้ายเล็ก "แตะเพื่อเปิดเสียง" */
 '.op-gate{position:absolute;inset:0;z-index:2;pointer-events:none;opacity:0;transition:opacity .9s ease;background:radial-gradient(ellipse 95% 62% at 50% 45%,rgba(24,14,8,.08),rgba(24,14,8,.42))}'+
 '.op-gate.on{opacity:1}.op-gate.off{opacity:0;transition:opacity .5s ease}.op-gin{position:absolute;left:0;right:0;bottom:calc(4% + 30px + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center}'+
 '.op-gt{font-size:24px;font-weight:600;letter-spacing:3px;color:#fbeed0;text-shadow:0 1px 0 #24140b,0 0 12px rgba(20,10,5,.9);animation:opBreath 2.6s ease-in-out infinite}'+
 '.op-rule2{width:124px;height:7px;margin:7px 0 8px;border-radius:2px;background:var(--teenjok);background-size:7px;border-top:1.5px solid #e8cf8a;border-bottom:1.5px solid #e8cf8a;box-shadow:0 2px 0 rgba(36,20,11,.7)}'+
 '.op-gs,.op-chip{display:flex;align-items:center;gap:7px;font-size:13px;letter-spacing:1px;color:#f1dfc0;text-shadow:0 1px 2px #1a0e06}'+
 '.op-chip{position:absolute;left:calc(16px + env(safe-area-inset-left));top:calc(62px + env(safe-area-inset-top));padding:5px 11px 5px 9px;border-radius:14px;background:rgba(36,20,11,.55);border:1px solid rgba(232,207,138,.5);opacity:0;transition:opacity .6s ease;animation:opBreath 2.6s ease-in-out infinite}'+
 '.op-chip.on{opacity:1}#screen.op-full .op-chip{display:none}'+
 '@keyframes opBreath{0%,100%{opacity:.62;transform:scale(.985)}50%{opacity:1;transform:none}}'+
 '@media (orientation:landscape) and (max-height:520px){.op-gin{bottom:calc(17% + 14px)}.op-ttl{top:calc(5% + env(safe-area-inset-top))}.op-ttl .op-words{max-width:none}.op-start{bottom:calc(7% + env(safe-area-inset-bottom))}.op-rule{margin-top:4px}.op-ttl .sub{margin-top:4px}}';
 document.head.appendChild(s);};
const $s=()=>document.getElementById('screen');

/* ================= เวที 1: ห้องในเมืองยามเย็น ================= */
function buildRoom(VE){const CL=K.CELL2,lo=K.P3.lv()>=2;
 const st=K.stage({name:'openRoom',exp:1.02,fog:0xeaa987,fogD:.0105,top:0x3d4c8c,hor:0xffb573,skyPow:.5,sun:[-.33,.6,-.72],sunCol:0xffb26e,sunGlow:0xffc488,sunI:3.3,hemi:.25,hemiTop:0xe2bfc4,hemiBot:0x6e4c3a,
  cam:[1.25,1.95,5.2],look:[-.15,1.75,0],fov:44,shC:[0,1,1.6],shS:8,t0:2,bloom:{s:.5,r:.6,t:1.7}});
 const s=st.scene;s.environmentIntensity=.55;
 const R=new T.Group();R.name='room';s.add(R);
 const WALL=0xead9bb,WD=0x7a4e2c,WD2=0x9a6a40,TEAL=0x4f8f84;
 /* ผนังหน้าต่าง (z=0) เจาะช่อง x ±1.15 · y 1.0–3.0 */
 [[-2.2,1.85,2.1,3.7],[2.2,1.85,2.1,3.7],[0,.5,2.3,1.0],[0,3.35,2.3,.7]].forEach(q=>K.b2(q[2],q[3],.26,WALL,CL.plaster,q[0],q[1],-.13,R,{lo:.72,hi:1}));
 K.b2(.22,3.7,7.2,0xe4d1b0,CL.plaster,-3.36,1.85,3.4,R,{lo:.7});K.b2(.22,3.7,7.2,0xe4d1b0,CL.plaster,3.36,1.85,3.4,R,{lo:.7});
 K.b2(7,.22,7.6,0xd8c8ac,CL.plaster,0,3.81,3.3,R);                                                    /* เพดาน */
 const fm=new T.MeshStandardMaterial({map:K.plank,color:K.col(0xb88e62),roughness:.62});K.m(new T.BoxGeometry(6.6,.2,7.4),fm,0,-.1,3.4,R).castShadow=false;
 K.b2(6.5,.16,.05,WD,CL.plankH,0,.08,.03,R);                                                         /* บัวพื้น */
 /* วงกบ + ลูกกรงกลาง + ช่องแสงบน + บานเกล็ดเปิดออกนอก */
 K.b2(2.46,.1,.34,WD,CL.plankH,0,3.03,-.1,R);K.b2(.1,2.06,.34,WD,CL.plankV,-1.19,2.0,-.1,R);K.b2(.1,2.06,.34,WD,CL.plankV,1.19,2.0,-.1,R);
 K.b2(2.3,.06,.1,WD,CL.plankH,0,2.52,-.14,R);K.b2(.06,.5,.1,WD,CL.plankV,0,2.78,-.14,R);
 K.b2(2.7,.09,.56,WD2,CL.plankH,0,.99,.06,R,{lo:.9});                                                /* ขอบหน้าต่าง (วางของ) */
 for(const sx of[-1,1]){const sh=K.b2(.9,1.5,.06,TEAL,CL.louver,sx*1.52,1.78,-.62,R,{ry:sx*1.05,lo:.8});sh.castShadow=true;}
 /* ม่านสองข้าง (ไหวตามลม) + ราว */
 const cm=new T.MeshStandardMaterial({map:K.tex(64,64,g=>{g.fillStyle='#f0dcb8';g.fillRect(0,0,64,64);for(let x=0;x<64;x+=16){g.fillStyle='rgba(168,84,62,.5)';g.fillRect(x,0,3,64);g.fillStyle='rgba(60,110,104,.35)';g.fillRect(x+7,0,1.5,64);}g.fillStyle='rgba(168,84,62,.55)';g.fillRect(0,54,64,4);}),roughness:.95,side:T.DoubleSide,transparent:true,opacity:.86,emissive:K.lin(0x3a2416),emissiveIntensity:.5});
 for(const sx of[-1,1]){const g=new T.PlaneGeometry(.46,2.12,8,8),P=g.attributes.position;g.translate(0,-1.06,0);for(let i=0;i<P.count;i++){const yy=-P.getY(i)/2.12;P.setZ(i,Math.sin(P.getX(i)*34)*.045+yy*.04);}g.computeVertexNormals();
  const m=K.m(g,cm,sx*1.34,3.1,.16,R);m.userData.wind=2;m.userData.windW=.5;m.castShadow=false;}
 const rod=K.cyl(.022,.022,3.1,K.M(0x5a3a22,.6),0,3.13,.16,R,6);rod.rotation.z=Math.PI/2;
 /* ของบนขอบหน้าต่าง: รถไฟของเล่น (โมเดลจริงย่อส่วน → ละลายเป็นรถไฟจริง) + โหลลูกแก้ว */
 if(VE){K.P3.put(R,VE,'loco',.86,1.035,.08,0,.085,{noShadow:false});K.P3.put(R,VE,'car_a',.6,1.035,.08,0,.085,{});K.P3.put(R,VE,'car_b',.34,1.035,.08,0,.085,{});}
 const jar=new T.Group();jar.position.set(-.12,1.035,.1);R.add(jar);
 [0x2f7fc0,0xd9a03a,0x3a9a6a,0xb8443c,0xdfe8ea,0x7a5ac8,0x2f9fb0].forEach((c,i)=>{K.sph(.034,new T.MeshStandardMaterial({color:K.col(c,.02),roughness:.05,metalness:.2,envMapIntensity:2.4}),Math.cos(i*2.4)*.045*(i%3?1:.2),.036+(i>3?.062:0),Math.sin(i*2.4)*.045*(i%3?1:.2),jar,10,8).castShadow=false;});
 [[.2,.02,0x3a9a6a],[.27,-.05,0xd9a03a],[-.3,.03,0x2f7fc0]].forEach(q=>K.sph(.034,new T.MeshStandardMaterial({color:K.col(q[2],.02),roughness:.05,metalness:.2,envMapIntensity:2.4}),q[0],.034,q[1],jar,10,8));
 const glass=new T.Mesh(new T.CylinderGeometry(.085,.08,.19,14,1,true),new T.MeshStandardMaterial({color:K.col(0xdff2f0,0),roughness:.04,metalness:.1,transparent:true,opacity:.3,side:T.DoubleSide,envMapIntensity:2.2,depthWrite:false}));glass.position.set(-.12,1.13,.1);glass.userData.keep=1;glass.renderOrder=3;s.add(glass);
 /* โต๊ะหนังสือ + โคม + หนังสือ + เก้าอี้ (ขวา) */
 K.b2(1.5,.07,.82,WD2,CL.plankH,2.45,1.06,1.15,R);for(const x of[1.8,3.1])for(const z of[.82,1.48])K.b2(.08,1.04,.08,WD,CL.plankV,x,.52,z,R);
 [[2.2,.07,0x9a3c38,.42,.3],[2.22,.13,0x2f6a8a,.38,.28],[2.18,.185,0xd9b45a,.34,.26]].forEach(b=>K.b2(b[3],.055,b[4],b[2],CL.white,b[0],1.06+b[1],1.02,R,{ry:b[1]*2}));
 K.c2(.07,.09,.14,0x8a5a36,CL.weave,2.9,1.17,.9,R,8);[0xd9a03a,0xb8443c,0x2f7fc0].forEach((c,i)=>K.b2(.018,.2,.018,c,CL.white,2.88+i*.025,1.3,.9+i*.02,R,{rz:(i-1)*.18}));
 K.c2(.1,.13,.04,0x3a5f58,CL.white,2.75,1.115,1.4,R,10);K.b2(.03,.46,.03,0x3a5f58,CL.white,2.75,1.34,1.4,R,{rz:.25});K.c2(.07,.17,.16,0x3a8f84,CL.white,2.64,1.6,1.4,R,10,{rz:.5});
 K.sph(.055,K.M(0xfff0c8,.4,{emissive:0xffc070,emissiveIntensity:3.2}),2.6,1.55,1.4,R,8,6).castShadow=false;
 const dl=K.plight(0xffc890,1.5,5.5);dl.position.set(2.5,1.55,1.4);s.add(dl);
 K.b2(.5,.06,.5,WD2,CL.plankH,2.05,.6,1.9,R,{ry:.5});for(const a of[0,1,2,3])K.b2(.05,.6,.05,WD,CL.plankV,2.05+Math.cos(a*1.571+.5+.785)*.3,.3,1.9-Math.sin(a*1.571+.5+.785)*.3,R);K.b2(.5,.6,.05,WD2,CL.plankV,2.17,.93,2.12,R,{ry:.5});
 /* เตียง + ผ้าห่มผ้าขาวม้า + หมอน (ซ้าย) */
 K.b2(1.5,.34,3.0,WD,CL.plankH,-2.5,.2,3.1,R);K.b2(1.44,.2,2.9,0xf0e6d2,CL.white,-2.5,.47,3.1,R);K.m(new T.BoxGeometry(1.48,.08,1.7),K.clothMat('khaoma'),-2.5,.6,3.6,R);
 K.b2(.9,.16,.5,0xfbf4e6,CL.white,-2.5,.64,1.95,R);K.b2(1.5,.9,.1,WD,CL.plankV,-2.5,.55,1.58,R);
 /* กระเป๋าเดินทาง + เป้นักเรียน (เก็บของเสร็จแล้ว) + เสื่อ */
 K.b2(.86,.6,.32,0x9a4a38,CL.door,.62,.3,1.62,R,{ry:-.25});K.b2(.3,.05,.06,0x3a2a22,CL.white,.62,.63,1.62,R,{ry:-.25});for(const x of[-.26,.26])K.b2(.06,.62,.34,0xd9b45a,CL.white,.62+x*Math.cos(.25),.3,1.62+x*Math.sin(.25),R,{ry:-.25});
 K.b2(.46,.52,.26,0x2f5f8a,CL.weave,1.12,.26,1.2,R,{ry:.4});K.b2(.4,.2,.28,0x3a74a6,CL.weave,1.12,.5,1.21,R,{ry:.4,rx:.2});
 const mat=K.m(new T.BoxGeometry(2.4,.03,1.5),new T.MeshStandardMaterial({map:K.cloth.mudmee(),roughness:.95}),-.3,.015,1.7,R);mat.castShadow=false;mat.rotation.y=.12;
 /* ผนัง: นาฬิกาไม่มีตัวเลข · ชุดนักเรียนแขวน · กรอบรูปทุ่งนา */
 K.c2(.3,.3,.05,WD,CL.plankV,-2.25,2.75,.03,R,18,{rx:Math.PI/2});K.c2(.25,.25,.06,0xf4ecd8,CL.white,-2.25,2.75,.04,R,18,{rx:Math.PI/2});K.b2(.025,.17,.02,0x2a2422,CL.white,-2.25,2.82,.08,R,{rz:-.5});K.b2(.02,.21,.02,0x2a2422,CL.white,-2.2,2.68,.08,R,{rz:2.4});
 K.b2(.6,.03,.05,WD,CL.plankH,2.3,2.72,.05,R);K.b2(.52,.6,.05,0xfbfbf4,CL.white,2.3,2.38,.07,R,{lo:.86});K.b2(.16,.3,.05,0xfbfbf4,CL.white,1.98,2.5,.07,R,{rz:-.35});K.b2(.16,.3,.05,0xfbfbf4,CL.white,2.62,2.5,.07,R,{rz:.35});K.b2(.5,.44,.05,0x2d4470,CL.white,2.3,1.86,.07,R,{lo:.86});
 K.b2(.05,.7,.95,WD,CL.plankV,3.22,2.3,2.6,R);K.b2(.03,.56,.8,0x8fbf6a,CL.white,3.2,2.24,2.6,R,{lo:.9,hi:1});K.b2(.031,.26,.8,0x9ad0ee,CL.white,3.19,2.45,2.6,R);
 K.bake(R);
 /* พัดลมตั้งพื้น (ใบหมุน) */
 const fan=new T.Group();fan.userData.keep=1;fan.position.set(-1.12,0,.62);fan.rotation.y=.75;s.add(fan);const FM=K.M(0x6fa39a,.5),FD=K.M(0x3d3a36,.5);
 K.cyl(.26,.3,.06,FM,0,.03,0,fan,14);K.cyl(.035,.035,1.25,FD,0,.66,0,fan,6);K.cyl(.13,.13,.2,FM,0,1.36,-.06,fan,10).rotation.x=Math.PI/2;
 const ring=new T.Mesh(new T.TorusGeometry(.33,.018,6,22),FD);ring.position.set(0,1.36,.1);fan.add(ring);const ring2=ring.clone();ring2.position.z=-.02;fan.add(ring2);
 const bl=new T.Group();bl.position.set(0,1.36,.05);fan.add(bl);for(let i=0;i<3;i++){const pv=new T.Group();pv.rotation.z=i*2.094;bl.add(pv);K.box(.12,.27,.012,K.M(0xbfe0d8,.4,{transparent:true,opacity:.75}),0,.16,0,pv).castShadow=false;}
 st.ticks.push((t,d)=>{bl.rotation.z-=d*16;});
 /* ---- นอกหน้าต่าง: เมืองยามเย็นซ้อน 3 ชั้น + หน้าต่างเปิดไฟ + ถังน้ำ/เสาอากาศ + เสาไฟฟ้าสายระโยง ---- */
 const X=new T.Group();X.name='city';s.add(X);const r=K.rng(2026);
 const winA=K.M(0xffe2a0,.5,{emissive:0xffc060,emissiveIntensity:2.6}),winB=K.M(0xffd0a0,.5,{emissive:0xff9a50,emissiveIntensity:2.0}),winC=K.M(0xc8e0ff,.5,{emissive:0x9ac8ff,emissiveIntensity:1.6}),winD=K.M(0x3c3a48,.35);
 const PALB=[0xd8c4a8,0xc9a890,0xb8c0b0,0xe0d0b8,0xa8a8b4,0xc8b4a0,0xd0b8b8,0xb0b8a4];
 const bld=(x,z,w,d,top,lit,far)=>{const hex=PALB[Math.floor(r()*PALB.length)],h=top+30;K.b2(w,h,d,far?K.mix(hex,0x8a8ab0,.45):hex,CL.plaster,x,top-h/2,z,X,{lo:.5,hi:1,ns:1});
  K.b2(w+.24,.3,d+.24,K.mix(hex,0x4a3a38,.35),CL.plaster,x,top+.12,z,X,{ns:1});
  const nx=Math.max(1,Math.floor(w/(far?2.2:1.55))),ny=Math.min(far?9:6,Math.floor((top+12)/(far?2.2:1.75)));
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const q=r(),m=q<lit?(q<lit*.55?winA:q<lit*.85?winB:winC):winD;if(m===winD&&far)continue;K.box(far?.9:.66,far?1.1:.84,.06,m,x-w/2+(i+.5)*w/nx,top-1.15-j*(far?2.2:1.75),z+d/2+.02,X).castShadow=false;}
  if(!far){if(r()<.7)K.c2(.5,.5,1.0,0x8fa0a8,CL.zinc,x+(r()-.5)*w*.5,top+.8,z+(r()-.5)*d*.3,X,9,{ns:1});if(r()<.6)K.b2(1.3,1.1,1.2,K.mix(hex,0x6a5a50,.3),CL.plaster,x-(r()-.5)*w*.5,top+.7,z-d*.2,X,{ns:1});
   if(r()<.8){const ax=x+(r()-.5)*w*.7;K.b2(.05,2.2,.05,0x3a3432,CL.white,ax,top+1.3,z,X,{ns:1});K.b2(.7,.04,.04,0x3a3432,CL.white,ax,top+2.1,z,X,{ns:1});K.b2(.5,.04,.04,0x3a3432,CL.white,ax,top+1.8,z,X,{ns:1});}}};
 {let x=-24;while(x<24){const w=3.2+r()*3;bld(x+w/2,-10-r()*3,w,6,-4.4+r()*2.6,.42);x+=w+.25;}}
 {let x=-46;while(x<46){const w=2.6+r()*2.6;bld(x+w/2,-24-r()*8,w,8,-.9+r()*4.4,.55);x+=w+.4+r()*1.6;}}
 {let x=-90;while(x<90){const w=4.5+r()*6;bld(x+w/2,-56-r()*30,w,10,1.5+r()*r()*13,.4,1);x+=w+2+r()*7;}}
 /* พุ่มไม้ระหว่างตึก */
 for(let i=0;i<6;i++){const b=K.blob2(.9+r()*.7,[0x3f6a44,0x4a7a4a,0x567a3c][i%3],i+9,{ws:7,hs:5,sy:.8,wind:0,lo:.5,hi:1.1,amp:.25});b.position.set(-17+i*6.8+r()*2,-2.6+r()*1.2,-17-r()*4);b.castShadow=false;X.add(b);}
 /* เสาไฟฟ้า + หม้อแปลง */
 K.b2(.22,30,.22,0x8a8078,CL.plaster,-3.3,-11.4,-3.6,X,{ns:1});K.b2(2.0,.12,.12,0x4a4440,CL.white,-3.3,3.3,-3.6,X,{ns:1});K.b2(1.5,.1,.1,0x4a4440,CL.white,-3.3,2.7,-3.6,X,{ns:1});K.c2(.24,.24,.6,0x6a6a6a,CL.zinc,-2.86,2.2,-3.6,X,8,{ns:1});
 /* เมฆเย็น + แสงอาทิตย์หลังตึก (billboard) */
 const cr=K.rng(8);for(let i=0;i<13;i++){const cx=-150+i*25+cr()*14,cy=5+cr()*30,cz=-170-cr()*60;K.puff(X,cx,cy,cz,60+cr()*60,13+cr()*10,i%3?0xffb48a:0xff9a7a,.62+cr()*.25,false,.5+cr()*.5);K.puff(X,cx+8,cy-5,cz+2,50+cr()*40,9+cr()*6,0x8a6a98,.5,false,.5);}
 K.glow(X,-9,4,-190,150,0xffc070,.5);K.glow(X,-9,5,-190,56,0xffe6b0,.7);
 K.bake(X);
 /* สายไฟหย่อน (1 draw) */
 {const P=[];[[3.3,0],[3.3,.9],[2.7,-.7],[2.7,.7]].forEach((w,k)=>{const a=[-3.3+w[1],w[0],-3.6],b=[26,w[0]+2.5-k*.4,-13-k*2];for(let i=0;i<18;i++){const f0=i/18,f1=(i+1)/18,sg=f=>-Math.sin(f*Math.PI)*(1.6+k*.2);P.push(mixn(a[0],b[0],f0),mixn(a[1],b[1],f0)+sg(f0),mixn(a[2],b[2],f0),mixn(a[0],b[0],f1),mixn(a[1],b[1],f1)+sg(f1),mixn(a[2],b[2],f1));}
   const c=[-30,w[0]+1.2,-6-k*1.5];for(let i=0;i<18;i++){const f0=i/18,f1=(i+1)/18,sg=f=>-Math.sin(f*Math.PI)*1.8;P.push(mixn(a[0],c[0],f0),mixn(a[1],c[1],f0)+sg(f0),mixn(a[2],c[2],f0),mixn(a[0],c[0],f1),mixn(a[1],c[1],f1)+sg(f1),mixn(a[2],c[2],f1));}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));const L=new T.LineSegments(g,new T.LineBasicMaterial({color:0x2a2220}));L.name='wires';s.add(L);}
 /* ลำแสงเย็นลอดหน้าต่าง (แผ่นเอียงตามทิศแดด · ซ่อนที่ระดับต่ำ) + ฝุ่นในลำแสง + นก */
 {const sd=st.sun.position.clone().sub(st.sun.target.position).normalize().multiplyScalar(-1),bt=K.tex(8,64,g=>{const q=g.createLinearGradient(0,0,0,64);q.addColorStop(0,'rgba(255,255,255,.95)');q.addColorStop(.6,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,8,64);});
  const P=[],U=[],I=[];[1.2,1.65,2.1,2.55,2.95].forEach((y,k)=>{const t=(y+.0)/-sd.y,a=[-1.08,y,.02],b=[1.08,y,.02],o=k*4;P.push(...a,...b,b[0]+sd.x*t,.02,b[2]+sd.z*t,a[0]+sd.x*t,.02,a[2]+sd.z*t);U.push(0,1,1,1,1,0,0,0);I.push(o,o+1,o+2,o,o+2,o+3);});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:bt,color:K.col(0xffc890,0),transparent:true,opacity:.085,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.userData.fx=1;m.name='beams';m.renderOrder=3;s.add(m);}
 K.motes(46,[.35,.25,1.9],[2.4,2.5,3.2],{col:0xffd9a8,size:.05,amp:.22,blink:.6,seed:4});
 K.birds(-9,7,-30,7);K.birds(14,12,-52,5);
 st.fan=fan;K.r.shadowMap.needsUpdate=true;return st;}

/* ================= เวที 2: รถไฟผ่านสามภาค (กลาง → เหนือ → อีสาน เรียงตามราง +X) ================= */
const GX=400,GZ=200,GX0=-200,GZ0=-130;                      /* ผืนดิน x -200..200 · z -130..70 (รางอยู่ที่ z=0) */
const canalZ=x=>-12.5+Math.sin(x*.035)*2.4;
const hill=(x,z)=>ss(-22,-60,z)*ss(-46,-16,x)*ss(56,22,x);
const hf=(x,z)=>{const az=Math.abs(z);let h=.1+(K.noise(x*.08,z*.08)-.5)*.34*ss(3,14,az)+(az<1.75?.34*ss(1.75,.95,az):0);
 if(x<-18){const d=Math.abs(z-canalZ(x));h-=.62*ss(4.6,2.4,d)*ss(-18,-30,x);}
 {const d=Math.hypot(x-55,z+16);h-=.6*ss(7.5,4.6,d);}
 const hl=hill(x,z);if(hl>0)h+=hl*(5+K.fbm(x*.035,z*.035)*11);
 return h;};
const fieldTex=(W,Hh)=>K.tex(W,Hh,(g,w,h)=>{const r=K.rng(77),sx=w/GX,sz=h/GZ,PX=x=>(x-GX0)*sx,PZ=z=>(z-GZ0)*sz;
 const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#7fb04c');q.addColorStop(.4,'#79aa4e');q.addColorStop(.55,'#86ac50');q.addColorStop(.66,'#c6b860');q.addColorStop(1,'#cdb662');g.fillStyle=q;g.fillRect(0,0,w,h);
 const PAL=[['#86ba4c','#74aa43','#9cc65a','#8fc152','#6aa8a2','#a9cb5e','#7db446'],['#6f9f4c','#62964a','#82ac52','#78a158','#8db65a','#5f9c8c','#74a64e'],['#d8c468','#caaf52','#bcbe5e','#e2ce7c','#aab454','#cb9e5c','#d2b860']];
 const CW=11,CD=8.5,pt=(i,j)=>{const x=GX0+i*CW+(K.h2(i*3.1+7,j*1.7+3)-.5)*CW*.5+j*1.5-30,z=GZ0+j*CD+(K.h2(i*5.3+1,j*2.9+11)-.5)*CD*.5+Math.sin(i*.35)*3;return [PX(x),PZ(z),x,z];};
 g.lineJoin='round';
 for(let j=-1;j<GZ/CD+1;j++)for(let i=-1;i<GX/CW+5;i++){const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1),cx=(a[2]+c[2])/2,cz=(a[3]+c[3])/2;
  const e=ss(18,36,cx),f=ss(-30,-12,cx),zi=r()<e?2:r()<f?1:0,col=PAL[zi][Math.floor(r()*7)];
  g.fillStyle=col;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath();g.fill();
  if(Math.abs(cz)<60){g.strokeStyle=zi==2?'rgba(110,92,40,.16)':'rgba(40,70,24,.15)';g.lineWidth=Math.max(.6,.1*sx);g.beginPath();for(let k=1;k<7;k++){const u=k/7;g.moveTo(mixn(a[0],d[0],u),mixn(a[1],d[1],u));g.lineTo(mixn(b[0],c[0],u),mixn(b[1],c[1],u));}g.stroke();}
  g.strokeStyle=zi==2?'rgba(126,98,54,.78)':'rgba(88,96,46,.8)';g.lineWidth=Math.max(1,.36*sx);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.lineTo(d[0],d[1]);g.closePath();g.stroke();}
 /* ป่าบนเนินเหนือ */
 for(let i=0;i<520;i++){const x=-50+r()*112,z=-128+r()*108,hl=hill(x,z);if(hl<.12+r()*.3)continue;g.fillStyle=['#4f8642','#5c9248','#447c3c','#689a4a'][i%4];g.globalAlpha=.55+hl*.4;g.beginPath();g.arc(PX(x),PZ(z),(1.6+r()*2.6)*sx,0,7);g.fill();}g.globalAlpha=1;
 /* ตลิ่งคลอง + ขอบสระ */
 g.strokeStyle='rgba(74,104,52,.85)';g.lineWidth=11*sz;g.beginPath();for(let x=-200;x<=-17;x+=4){const X=PX(x),Z=PZ(canalZ(x));x==-200?g.moveTo(X,Z):g.lineTo(X,Z);}g.stroke();
 g.strokeStyle='rgba(120,98,62,.8)';g.lineWidth=7.4*sz;g.stroke();
 g.fillStyle='rgba(122,104,60,.85)';g.beginPath();g.arc(PX(55),PZ(-16),8.2*sx,0,7);g.fill();g.fillStyle='rgba(96,84,52,.9)';g.beginPath();g.arc(PX(55),PZ(-16),6.4*sx,0,7);g.fill();
 /* ทางเกวียนดินแดง (อีสาน) ตัดข้ามราง */
 const road=[[26,70],[31,30],[38,7],[40,-6],[45,-24],[64,-46],[96,-66],[140,-80]];const rd=(wd,st2)=>{g.strokeStyle=st2;g.lineWidth=wd*sx;g.lineCap='round';g.beginPath();g.moveTo(PX(road[0][0]),PZ(road[0][1]));for(let i=1;i<road.length-1;i++){const mx=(road[i][0]+road[i+1][0])/2,mz=(road[i][1]+road[i+1][1])/2;g.quadraticCurveTo(PX(road[i][0]),PZ(road[i][1]),PX(mx),PZ(mz));}g.stroke();};
 rd(4.2,'rgba(150,96,58,.9)');rd(3.0,'#b9744a');g.setLineDash([2.2*sx,1.2*sx]);rd(.5,'rgba(226,170,120,.7)');g.setLineDash([]);
 /* แนวราง: หญ้าริมทาง + หินโรยทาง */
 {const q2=g.createLinearGradient(0,PZ(-6.5),0,PZ(6.5));q2.addColorStop(0,'rgba(116,150,66,0)');q2.addColorStop(.22,'rgba(116,150,66,.95)');q2.addColorStop(.36,'#8d8474');q2.addColorStop(.64,'#8d8474');q2.addColorStop(.78,'rgba(116,150,66,.95)');q2.addColorStop(1,'rgba(116,150,66,0)');g.fillStyle=q2;g.fillRect(0,PZ(-6.5),w,13*sz);}
 /* รอยพู่กัน */
 for(let i=0;i<900;i++){g.fillStyle=i%2?'rgba(255,246,200,.05)':'rgba(30,50,20,.05)';g.beginPath();g.ellipse(r()*w,r()*h,(1.5+r()*5)*sx,(1+r()*2.5)*sz,r()*3,0,7);g.fill();}});
function buildTrain(PK){const CL=K.CELL2,lv=K.P3.lv(),lo=lv>=2,P3=K.P3;
 const st=K.stage({name:'openTrain',exp:.98,fog:0xc6dbea,fogD:.0023,top:0x2c74d0,hor:0xd9eaf4,skyPow:.42,sun:[.8,.52,.42],sunCol:0xffe4bc,sunGlow:0xffdca8,sunI:2.75,hemi:.36,hemiTop:0xdde8f6,hemiBot:0x9a8660,
  cam:[-50,2,9],look:[-60,2,0],fov:44,shC:[0,0,-4],shS:64,t0:5,bloom:{s:.35,r:.5,t:2.0}});
 const s=st.scene,G2=new T.Group();G2.name='field';s.add(G2);K.root=G2;
 const gm=K.ground(GX,GZ,lo?120:200,lo?52:84,hf,(x,z)=>K.mix(0xd9d9cc,0xffffff,K.noise(x*.21,z*.21)),.95,0,GZ0+GZ/2);gm.material.map=fieldTex(lo?1024:2048,lo?512:1024);gm.material.map.anisotropy=8;gm.userData.keep=1;
 K.root=null;
 /* น้ำ: คลองภาคกลาง + สระอีสาน */
 const wm=K.waterMat(0x6fb0c0,.9);wm.envMapIntensity=1.5;const w1=new T.Mesh(new T.PlaneGeometry(186,12),wm);w1.rotation.x=-Math.PI/2;w1.position.set(-110,-.14,-12.5);w1.receiveShadow=true;w1.name='canal';s.add(w1);
 const w2=new T.Mesh(new T.CircleGeometry(7.6,24),wm);w2.rotation.x=-Math.PI/2;w2.position.set(55,-.14,-16);w2.receiveShadow=true;s.add(w2);
 /* ราง + เสาโทรเลข */
 const TR=new T.Group();TR.name='track';s.add(TR);K.track(TR,-196,196,0,.3);
 for(let x=-190;x<=190;x+=17){K.c2(.07,.1,5.4,0x6a5038,CL.bark,x,2.9,-3.1,TR,6);K.b2(.09,.09,1.3,0x5a4430,CL.plankH,x,5.2,-3.1,TR);K.b2(.08,.08,.9,0x5a4430,CL.plankH,x,4.75,-3.1,TR);}
 K.bake(TR);
 {const P=[];for(let x=-190;x<190;x+=17)for(const w of[[5.2,-.6],[5.2,.6],[4.75,-.4],[4.75,.4]])for(let i=0;i<6;i++){const f0=i/6,f1=(i+1)/6,sg=f=>-Math.sin(f*Math.PI)*.42;P.push(x+17*f0,w[0]+.06+sg(f0),-3.1+w[1],x+17*f1,w[0]+.06+sg(f1),-3.1+w[1]);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));const L=new T.LineSegments(g,new T.LineBasicMaterial({color:0x3a3230}));L.name='wires';s.add(L);}
 /* รถไฟ (ชุด lo ก่อน → สลับ hi เมื่อสตรีมเสร็จ: O.warm) */
 const train=new T.Group();train.name='train';s.add(train);st.train=train;st.carNames=['loco','car_a','car_b','car_a','car_b'];
 st.setTrain=(P)=>{const old=st.tg;const g=new T.Group();g.userData.cars=[];st.carNames.forEach((n,i)=>{const c=P3.put(g,P,n,-i*3.06,0,0,0,1,{night:false,noShadow:true});if(c)g.userData.cars.push(c);});train.add(g);st.tg=g;if(old){train.remove(old);}};
 st.setTrain(PK.veh);
 const sh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:K.blobTex,transparent:true,depthWrite:false,opacity:.95}));sh.rotation.x=-Math.PI/2;sh.scale.set(18.5,4.4,1);sh.position.set(-6.3,.06,-.5);sh.renderOrder=1;sh.name='trainShadow';train.add(sh);
 st.steam=steam(train,1.0,2.25,0,{n:lo?4:34,v:[-6.5,3.4,.5],size:1.25,rate:.34,op:.55});st.steam2=steam(train,1.35,.55,.75,{n:14,v:[-1.6,.5,1.3],size:.7,rate:.8,op:.3,seed:9});
 /* พืช instanced: ตาล (กลาง+อีสาน) มะพร้าวริมคลอง สน+ไผ่ (เหนือ) จามจุรีกลางทุ่งอีสาน หิน */
 const r=K.rng(404),NA=PK.nat,inst=(n,L,o)=>P3.inst(s,NA,n,L,o),okc=(x,z)=>x>-18||Math.abs(z-canalZ(x))>5.5;
 {const L=[];for(let i=0;i<34;i++){const x=-170+r()*152,z=r()<.8?-5.5-r()*52:5.5+r()*5;if(!okc(x,z)||Math.abs(z)<4.6)continue;L.push([x,hf(x,z)-.05,z,r()*6.28,.95+r()*.5]);}
  for(let i=0;i<13;i++){const x=20+r()*120,z=r()<.8?-7-r()*50:6+r()*5;if(Math.hypot(x-55,z+16)<9)continue;L.push([x,hf(x,z)-.05,z,r()*6.28,1+r()*.5]);}
  [[-37,6.2],[9,6.6],[71,6.4]].forEach(q=>L.push([q[0],hf(q[0],q[1])-.05,q[1],r()*6.28,1.25]));inst('palm_sugar',L);}
 {const L=[];for(let i=0;i<11;i++){const x=-150+i*12.5+r()*5,z=canalZ(x)+(i%2?5.8:-6.2)+r()*1.2;L.push([x,hf(x,z)-.05,z,r()*6.28,.9+r()*.35]);}inst('palm_coco',L);}
 {const L=[],np=lo?40:90;for(let i=0;i<np;i++){const x=-44+r()*98,z=-24-r()*74;if(hill(x,z)<.22)continue;L.push([x,hf(x,z)-.1,z,r()*6.28,.9+r()*.8]);}
  [[-14,-7.5],[-9,-9.2],[4,-6.8],[13,-8.5],[19,-6.4],[-3,-12]].forEach(q=>L.push([q[0],hf(q[0],q[1])-.05,q[1],r()*6.28,.85+r()*.3]));inst('tree_pine',L);}
 inst('bamboo',[[-22,hf(-22,-6.5),-6.5,.4,1],[-1,hf(-1,-5.8),-5.8,2,1.1],[11,hf(11,6.4),6.4,1,.9],[24,hf(24,-7),-7,3,1.05],[-30,hf(-30,-22),-22,1,1.2]]);
 inst('raintree',[[47,hf(47,-8.5)-.05,-8.5,.6,1.15],[86,hf(86,-22)-.05,-22,2.2,1.3],[-92,hf(-92,-27)-.05,-27,1,1.1]]);
 {const L=[];for(let i=0;i<9;i++){const x=-34+r()*76,z=-9-r()*22;L.push([x,hf(x,z)-.1,z,r()*6.28,.5+r()*.6]);}inst('rock_b',L);inst('rock_a',L.map(q=>[q[0]+1.2,q[1],q[2]+.6,q[3]+1,q[4]*.8]));}
 /* เรือน: เรือนไทยริมคลอง (กลาง) เรือนไม้เชิงดอย (เหนือ) เถียงนา+เรือนอีสาน · ลอมฟาง รั้ว */
 const B=new T.Group();B.name='houses';s.add(B);
 P3.put(B,PK.bld2,'house_central',-66,hf(-66,-21.5),-21.5,.25,1,{});P3.put(B,PK.bld,'house_north',-6,hf(-6,-22),-22,-.2,1,{});P3.put(B,PK.bld,'field_hut',34,hf(34,-7.6),-7.6,-.35,1.1,{});P3.put(B,PK.bld,'house_isan',70,hf(70,-20),-20,-.3,1,{});P3.put(B,PK.bld,'field_hut',-118,hf(-118,-8),-8,.3,1,{});
 [[40,-9.6,1.2],[42.6,-10.6,.9],[66,-13,1.15],[96,-9,1],[26,7.4,.8]].forEach(q=>K.hay2(B,q[0],q[1],q[2],hf(q[0],q[1])));
 K.fence2(B,[[62,-12.5],[74,-12.8],[78,-17]],hf,{});
 K.bake(B);
 /* หญ้าริมราง (instanced · ลดตามระดับ) */
 {const gp=[],gr=K.rng(808);for(let i=0;i<3300;i++){const x=-84+gr()*158,near=gr()<.72,z=near?2.15+Math.pow(gr(),1.4)*4.6:-2.2-gr()*4.2,e=ss(18,36,x);gp.push([x,hf(x,z)-.03,z,.8+gr()*.9,gr()<e*.8?[0xbfae5c,0xb0a84e,0xc8b866][i%3]:K.GRASS2[i%9]]);}K.grass2(s,gp,{seed:91});}
 K.lodWatch2(st);
 /* ขอบฟ้าเป็นชั้น: ดอยเหนือซ้อน 5 ชั้น · ภูยอดตัดอีสาน · แนวสวนภาคกลาง */
 const F=new T.Group();F.name='far';s.add(F);const rg=(a0,a1,rr,h,hex,seed,q)=>K.range2(F,Object.assign({a0,a1,r:rr,h,hex,seed,base:-.4,hazeHex:0xc2d8e8},q));
 rg(54,124,74,9,0x4c7e3e,1,{dep:9,top:0x70a04a,trees:.6,freq:7,haze:.02,mist:.14,seg:72,rows:6,shade:0x24402e});
 rg(48,132,92,16,0x447644,14,{dep:14,top:0x62945a,trees:.4,freq:6,peak:1.3,haze:.1,mist:.3,seg:80,rows:7,shade:0x243a38});
 rg(40,138,118,24,0x44747a,3,{dep:20,top:0x6a96a2,freq:7,peak:1.6,haze:.28,mist:.5,seg:80,rows:8});
 rg(32,146,150,31,0x5a84a6,4,{dep:26,top:0x86a8c4,freq:8,peak:1.8,haze:.48,mist:.55,seg:76,rows:7});
 rg(24,154,186,34,0x7698b8,13,{dep:30,top:0x9cb4cc,freq:6,peak:2,haze:.66,mist:.5,seg:68,rows:6});
 rg(2,50,84,2.0,0x5a7c3a,5,{trees:1.6,dep:2,haze:.04,mist:.1,freq:8,seg:56,rows:3});
 rg(-6,50,118,10,0x6c8c50,6,{flat:.6,pw:.62,dep:12,top:0x98a662,haze:.2,mist:.36,freq:5,seg:60,rows:7,shade:0x4a3a3a});
 rg(-14,48,160,15,0x7e9ab2,12,{flat:.6,pw:.7,dep:20,top:0x9eb2c2,haze:.5,mist:.5,freq:3,seg:52,rows:6});
 rg(128,186,78,2.4,0x4a7638,8,{trees:1.8,dep:2,haze:.04,mist:.1,freq:9,seg:64,rows:3});
 rg(130,192,120,6,0x4f7e4c,9,{trees:1.4,dep:8,haze:.25,mist:.3,freq:6,seg:60,rows:4});
 rg(124,200,168,11,0x6f92a6,10,{dep:18,haze:.55,mist:.55,freq:5,seg:52,rows:6});
 rg(186,356,150,4,0x5a8448,21,{trees:1.6,dep:6,haze:.4,mist:.4,freq:8,seg:60,rows:4});                  /* แนวไม้ด้านหลังกล้อง */
 /* หมอกเช้าคั่นชั้นเขา + เมฆก้อน + แสงอาทิตย์ */
 [[-12,-42,2.6,44],[18,-48,3.2,50],[-30,-70,5,64],[10,-76,6,70],[44,-64,3,56],[-70,-40,1.6,46],[-120,-30,1.5,50],[80,-44,1.8,48],[-150,-60,2.4,60],[130,-70,3,64]].forEach((m,i)=>K.puff(F,m[0],m[2],m[1],m[3],m[3]*.11,0xfbf7f0,.3,false,.15+(i%3)*.08));
 {const cr=K.rng(12);for(let i=0;i<11;i++){const cx=-230+i*46+cr()*20,cy=34+cr()*52,cz=-235-cr()*25;for(let k=0;k<4;k++)K.puff(F,cx+(k-1.5)*17+cr()*8,cy+(k%2?7:0)+cr()*5,cz-k,44+cr()*30,19+cr()*10,0xfffaf0,.82,false,.7);K.puff(F,cx+2,cy-9,cz+3,82,13,0xb4bcd6,.5,false,.7);}}
 K.bake(F);
 K.hazeRing2({r:215,h:30,op:.85,pw:2.1});
 K.motes(44,[0,.6,4],[150,3,8],{col:0xfff0b0,size:.085,amp:.8,blink:.4,seed:3});
 K.birds(-70,15,-30,7);K.birds(10,22,-55,6);
 st.zoo=null;K.r.shadowMap.needsUpdate=true;return st;}

/*@@SND ================= เสียงฉากเปิด (P4b) — แต่งและสังเคราะห์เองทั้งหมด ไม่มีไฟล์ดาวน์โหลด ไม่มีเสียงจากภายนอก =================
   ดนตรี: เพนทาโทนิก D (D E F# A B) แต่งใหม่ · เครื่องดนตรีสังเคราะห์: ระนาด โปงลาง ขลุ่ย พิณ (Karplus-Strong) แคน ฉิ่ง โทน โหม่ง
     ห้องในเมือง เหงาเบา (Bm→D) → รถไฟ สดใส 126 bpm ฉิ่ง-ฉับ → ชานชาลา แคนกับขลุ่ยอบอุ่น → ลาน สนุก → ไตเติล ทำนองหลักเต็มวง + เพลงรอ (วน)
   เรนเดอร์ล่วงหน้าทีละท่อนด้วย OfflineAudioContext (32 kHz) ระหว่างช็อตก่อนหน้า → ตอนเล่น = BufferSource เดียวต่อชั้น (CPU ≈ 0) · ทิ้งท่อนที่ผ่านแล้ว
   ทุกเสียงเข้าช่องของ G.A (P2 · ค่าตั้ง mgb.snd · ปุ่มปิดเสียง · ปลดล็อกตอนแตะ) ผ่านตารางเดิมที่ audio.js เปิดไว้ (ไม่แก้ audio.js):
     music = G.A.AMB.music_opening (ตัวรับของ startLoop) · amb = amb_train / op_kids · sfx = op_me op_yai op_kid op_flick op_steam
   เสียงพูด = พึมพำเป็นพยางค์สไตล์เกม (formant 3 ช่อง + ระดับเสียงตามวรรณยุกต์ไทยของคำในซับ) หลานเสียงเด็กสูง ยายเสียงต่ำอบอุ่นสั่นนิด */
const SND=(()=>{
const AC=window.OfflineAudioContext||window.webkitOfflineAudioContext,SR=32000,OP=()=>G.SC.opening;
const mtof=m=>440*Math.pow(2,(m-69)/12),NN={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const nm=s=>{const r=/^([A-G])(#?)(\d)$/.exec(s);return 12*(+r[3]+1)+NN[r[1]]+(r[2]?1:0);};
/* ทำนอง "โน้ต/จังหวะ[/แรง]" (r = พัก) → [[จังหวะเริ่ม, midi, ยาว, แรง]] */
const mel=s=>{let b=0;const o=[];s.trim().split(/\s+/).forEach(k=>{const p=k.split('/'),d=+p[1];if(p[0]!='r')o.push([b,nm(p[0]),d,p[2]==null?1:+p[2]]);b+=d;});return o;};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
/* ---- ชุดผสมต่อการเรนเดอร์: master (+คอมเพรสเซอร์) · ห้องก้อง (convolver) · ช่องเครื่องดนตรี (แพน/ส่งก้อง) ---- */
const irB=(c,sec)=>{const n=Math.floor(sec*SR),b=c.createBuffer(2,n,SR),r=rng(77);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;
 for(let i=0;i<n;i++){const x=i/SR,k=.15+.72*Math.min(1,x/sec);y=y*k+(r()*2-1)*(1-k);d[i]=x<.012?0:y*Math.exp(-6.9*x/sec)*(1.5-k);}}return b;};
const mkX=(c,R,ch)=>{const X={c,ch,I:{},KB:{},r:rng(R.seed||11)},m=X.m=c.createGain();m.gain.value=R.g||1;let o=m;
 if(R.comp!==false){const k=c.createDynamicsCompressor();k.threshold.value=-14;k.knee.value=10;k.ratio.value=3;k.attack.value=.005;k.release.value=.2;m.connect(k);o=k;}
 o.connect(c.destination);const nb=X.nz=c.createBuffer(1,SR,SR),nd=nb.getChannelData(0),r=rng(5);for(let i=0;i<SR;i++)nd[i]=r()*2-1;
 if(R.rv){const cv=c.createConvolver();cv.buffer=irB(c,R.rt||1.6);X.wet=c.createGain();X.wet.gain.value=R.rv;X.wet.connect(cv);cv.connect(m);}return X;};
const inst=(X,k,pan,send,g,fx)=>{if(X.I[k])return X.I[k];const c=X.c,i=c.createGain();i.gain.value=g;let n=fx?fx(c,i):i;
 if(X.ch>1&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;n.connect(p);n=p;}n.connect(X.m);
 if(send&&X.wet){const s=c.createGain();s.gain.value=send;n.connect(s);s.connect(X.wet);}return X.I[k]=i;};
const dk=(p,t,a,pk,tau)=>{p.setValueAtTime(0,t);p.linearRampToValueAtTime(pk,t+a);p.setTargetAtTime(0,t+a,tau);};
const sn=(X,D,t,f,a,pk,tau,ty)=>{const c=X.c,o=c.createOscillator(),g=c.createGain();o.type=ty||'sine';o.frequency.value=f;dk(g.gain,t,a,pk,tau);o.connect(g);g.connect(D);o.start(t);o.stop(t+a+tau*7+.02);};
const nh=(X,D,t,ty,f,q,pk,tau)=>{const c=X.c,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=X.nz;s.loop=true;b.type=ty;b.frequency.value=f;b.Q.value=q;dk(g.gain,t,.0015,pk,tau);s.connect(b);b.connect(g);g.connect(D);s.start(t,X.r()*.7);s.stop(t+tau*7+.03);};
/* ช่วงเสียงต่อเนื่องที่วนได้: ค่อยขึ้น 0→T และค่อยลงหลัง L (ส่วนเกินถูกพับกลับมาทับช่วงขึ้น = รอยต่อไม่สะดุด) */
const xf=(p,v,L,T)=>{p.setValueAtTime(0,0);p.linearRampToValueAtTime(v,T);p.setValueAtTime(v,L);p.linearRampToValueAtTime(0,L+T);};
/* พิณ: Karplus-Strong (สายดีด สว่าง) · แคชต่อการเรนเดอร์ */
const ksb=(X,m)=>{if(X.KB[m])return X.KB[m];const f=mtof(m),n=Math.floor(1.7*SR),S=.62,L=SR/f-(1-S),Ni=Math.floor(L),fr=L-Ni,rho=Math.pow(.001,1/(f*(f<300?2.1:1.6))),y=new Float32Array(n),r=rng(m*13+1);
 let lp=0;for(let i=0;i<Ni+2;i++){lp=lp*.35+(r()*2-1)*.65;y[i]=lp;}const pp=Math.max(1,Math.floor(Ni*.16));for(let i=Ni+1;i>=pp;i--)y[i]-=.6*y[i-pp];
 for(let i=Ni+2;i<n;i++){const a=y[i-Ni]*(1-fr)+y[i-Ni-1]*fr,b=y[i-Ni-1]*(1-fr)+y[i-Ni-2]*fr;y[i]=rho*(S*a+(1-S)*b);}
 let mx=0;for(let i=0;i<n;i++)mx=Math.max(mx,Math.abs(y[i]));const b=X.c.createBuffer(1,n,SR),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=y[i]/mx;return X.KB[m]=b;};
const IN={
 /* ระนาด: แท่งไม้ แหลม ไม้ตีแข็ง (โหมด 1 : 3.93 : 9.2) */
 ranat:(X,t,m,d,v)=>{const f=mtof(m),D=inst(X,'ranat',.18,.34,.4),dec=.42*Math.pow(523/f,.4);sn(X,D,t,f,.0015,v,dec);sn(X,D,t,f*3.93,.001,v*.26,dec*.2);if(f*9.2<14500)sn(X,D,t,f*9.2,.0008,v*.07,dec*.08);nh(X,D,t,'bandpass',2600,1.3,v*.26,.006);},
 /* โปงลาง: ท่อนไม้กลวง นุ่มกว่า สั้นกว่า */
 pong:(X,t,m,d,v)=>{const f=mtof(m),D=inst(X,'pong',-.3,.24,.48),dec=.26*Math.pow(392/f,.3);sn(X,D,t,f,.002,v,dec);sn(X,D,t,f*2.76,.0015,v*.17,dec*.3);sn(X,D,t,f*5.4,.001,v*.05,dec*.12);nh(X,D,t,'lowpass',1300,.7,v*.24,.01);},
 /* ขลุ่ย: ไซน์ + ฮาร์มอนิกบาง ลมหายใจ ลูกคอหน่วง · o.gr = โน้ตประดับก่อนเข้าเสียง */
 khlui:(X,t,m,d,v,o)=>{o=o||{};d=Math.max(.12,d);const c=X.c,f=mtof(m),D=inst(X,'khlui',-.08,.4,.3),g=c.createGain(),lf=c.createOscillator(),lg=c.createGain(),e=t+d,a=.045,end=e+.16,f0=o.gr?mtof(o.gr):f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.linearRampToValueAtTime(v*.84,t+Math.max(a+.01,d*.6));g.gain.linearRampToValueAtTime(v*.72,e);g.gain.linearRampToValueAtTime(0,end);
  lf.frequency.value=5.3;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(0,t+Math.min(.22,d*.4));lg.gain.linearRampToValueAtTime(d>.3?15:4,t+Math.min(.6,d*.9));lf.connect(lg);
  [[1,'sine',1],[1,'triangle',.15],[2,'sine',.1],[3,'sine',.035]].forEach(h=>{const x=c.createOscillator(),xg=c.createGain();x.type=h[1];x.frequency.setValueAtTime(f0*h[0],t);if(f0!==f)x.frequency.linearRampToValueAtTime(f*h[0],t+.05);lg.connect(x.detune);xg.gain.value=h[2];x.connect(xg);xg.connect(g);x.start(t);x.stop(end+.02);});
  const n=c.createBufferSource(),nb=c.createBiquadFilter(),ng=c.createGain();n.buffer=X.nz;n.loop=true;nb.type='bandpass';nb.frequency.value=f*1.6;nb.Q.value=1.4;ng.gain.value=.075;n.connect(nb);nb.connect(ng);ng.connect(g);n.start(t,X.r()*.5);n.stop(end+.02);
  nh(X,D,t,'bandpass',Math.min(9000,f*3),1.5,v*.1,.02);g.connect(D);lf.start(t);lf.stop(end+.02);},
 /* พิณ: สายดีด + ตัวกล่อง (peaking 260 Hz + เสียงแหลมสาย) · o.ring = ปล่อยให้ก้องจนหมด */
 phin:(X,t,m,d,v,o)=>{const c=X.c,D=inst(X,'phin',.24,.22,.34,(c,i)=>{const p=c.createBiquadFilter(),h=c.createBiquadFilter();p.type='peaking';p.frequency.value=260;p.Q.value=1;p.gain.value=4;h.type='highshelf';h.frequency.value=2800;h.gain.value=4;i.connect(p);p.connect(h);return h;}),
  s=c.createBufferSource(),g=c.createGain(),b=ksb(X,m);s.buffer=b;g.gain.setValueAtTime(v,t);if(!(o&&o.ring))g.gain.setTargetAtTime(0,t+Math.max(.08,d),.1);s.connect(g);g.connect(D);s.start(t);s.stop(t+b.duration);},
 /* แคน: ลิ้นโลหะหลายลำพร้อมกัน (ซอว์ทูธคู่เพี้ยนนิด + กรองต่ำ + เน้นช่วงกลาง) · o.pul = ลมเป่าเป็นจังหวะ */
 khaen:(X,t,ms,d,v,o)=>{o=o||{};const c=X.c,D=inst(X,'khaen',.04,.3,.1,(c,i)=>{const p=c.createBiquadFilter();p.type='peaking';p.frequency.value=1100;p.Q.value=1.2;p.gain.value=4;i.connect(p);return p;}),g=c.createGain(),lp=c.createBiquadFilter(),a=Math.min(o.a||.3,d),r=o.r||.45,e=t+d;
  lp.type='lowpass';lp.frequency.value=o.lp||1700;lp.Q.value=.6;
  if(o.loopL){xf(g.gain,v,o.loopL,o.loopT);}else{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,e);g.gain.linearRampToValueAtTime(0,e+r);}
  if(o.pul){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=o.pul;lg.gain.value=v*(o.pd||.3);l.connect(lg);lg.connect(g.gain);l.start(t);l.stop(e+r+.05);}
  ms.forEach((m,k)=>[-5,5].forEach(dc=>{const x=c.createOscillator();x.type='sawtooth';x.frequency.value=mtof(m);x.detune.value=dc+k*1.7;x.connect(lp);x.start(t);x.stop(e+r+.05);}));lp.connect(g);g.connect(D);},
 /* ฉิ่ง (เปิด = ก้องยาว) / ฉับ (ปิด = สั้น) */
 ching:(X,t,v,open)=>{const D=inst(X,'ching',.34,.18,.18);[[2960,1],[4180,.7],[5390,.55],[6930,.4],[8710,.25]].forEach((p,i)=>sn(X,D,t,p[0],.001,v*p[1]*.5,open?(1.05-i*.15)*.5:.03));nh(X,D,t,'highpass',5200,.7,v*(open?.22:.55),open?.015:.028);},
 /* โทน: ตุ้ม (ต่ำ) / ป๊ะ (ตบขอบ) */
 tone:(X,t,v,slap)=>{const c=X.c,D=inst(X,'tone',-.14,.1,.7),o=c.createOscillator(),g=c.createGain();
  if(!slap){o.frequency.setValueAtTime(165,t);o.frequency.exponentialRampToValueAtTime(98,t+.07);dk(g.gain,t,.003,v,.13);nh(X,D,t,'lowpass',520,.7,v*.3,.02);}
  else{o.frequency.setValueAtTime(340,t);o.frequency.exponentialRampToValueAtTime(255,t+.04);dk(g.gain,t,.001,v*.45,.045);nh(X,D,t,'bandpass',1900,1.2,v*.55,.028);}
  o.connect(g);g.connect(D);o.start(t);o.stop(t+.9);},
 /* โหม่ง: เสียงทุ้มกังวาน มีจังหวะตีกันของสองโทน */
 gong:(X,t,m,v)=>{const f=mtof(m),D=inst(X,'gong',0,.3,.42);sn(X,D,t,f,.012,v,1.5);sn(X,D,t,f*1.008,.012,v*.55,1.3);sn(X,D,t,f*2,.006,v*.22,.7);sn(X,D,t,f*2.98,.004,v*.09,.35);nh(X,D,t,'lowpass',320,.8,v*.35,.05);},
 /* ลูกแก้วกระทบกัน: คลิกสั้นแหลม + เสียงก้องแก้วความถี่สูง */
 glass:(X,D,t,v)=>{sn(X,D,t,4150+X.r()*320,.0005,v*.5,.032);sn(X,D,t,6350+X.r()*420,.0005,v*.34,.022);sn(X,D,t,9050+X.r()*500,.0005,v*.18,.014);nh(X,D,t,'highpass',2600,.7,v*.65,.004);}};
/* ---- เสียงพูดพึมพำ: ต้นเสียง (คลื่นฮาร์มอนิกลาดลง) → formant 3 ช่อง · พยางค์ = [ต้น, สระ, สะกด, วรรณยุกต์, ยาว, เว้น, คูณระดับ, คูณดัง] ---- */
const VW={a:[820,1320,2750],e:[460,2150,2850],E:[650,1850,2650],i:[320,2500,3150],o:[470,900,2650],O:[620,1000,2650],u:[350,850,2550]};
const ON={m:[280,1150,2500],n:[280,1550,2600],l:[360,1350,2650],r:[360,1350,2650],j:[300,2250,3000],w:[330,760,2400],b:[400,950,2300],d:[400,1650,2650],t:[400,1750,2700],k:[400,1900,2500]};
const CD={n:[300,1500,2600],m:[290,1050,2450],j:[320,2300,3000],w:[340,780,2400]};
const TN={M:[[0,1],[1,.96]],L:[[0,.9],[1,.8]],F:[[0,1.1],[.3,1.17],[1,.82]],H:[[0,1.03],[.7,1.16],[1,1.13]],R:[[0,.92],[.45,.87],[1,1.16]],Q:[[0,.95],[.5,.98],[1,1.24]],Y:[[0,1.08],[.35,1.3],[1,1.02]]};
const SPK={kla:{f0:300,fs:1.16,tilt:1.35,br:.12,vib:10},keng:{f0:282,fs:1.14,tilt:1.35,br:.12,vib:10},fang:{f0:345,fs:1.2,tilt:1.3,br:.15,vib:12},oi:{f0:362,fs:1.22,tilt:1.3,br:.15,vib:12},
 yai:{f0:198,fs:1.0,tilt:1.75,br:.3,vib:30,vr:5.1}};
const voice=(X,D,t0,S,sp)=>{const c=X.c,fs=sp.fs,src=c.createOscillator(),am=c.createGain(),an=c.createGain(),ns=c.createBufferSource(),mix=c.createGain(),vb=c.createOscillator(),vg=c.createGain(),N=48,re=new Float32Array(N),im=new Float32Array(N);
 for(let n=1;n<N;n++)im[n]=Math.pow(n,-sp.tilt);src.setPeriodicWave(c.createPeriodicWave(re,im));ns.buffer=X.nz;ns.loop=true;src.connect(am);ns.connect(an);
 const F=[0,1,2].map(k=>{const b=c.createBiquadFilter(),g=c.createGain();b.type='bandpass';b.Q.value=[5,10,13][k];g.gain.value=[1,1.1,1.0][k];am.connect(b);an.connect(b);b.connect(g);g.connect(mix);return b;});
 const lp=c.createBiquadFilter(),lg=c.createGain(),hp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=480*fs;lg.gain.value=.2;am.connect(lp);lp.connect(lg);lg.connect(mix);hp.type='highpass';hp.frequency.value=sp.f0*.7;mix.connect(hp);hp.connect(D);
 vb.frequency.value=sp.vr||5.6;vg.gain.value=sp.vib||8;vb.connect(vg);vg.connect(src.detune);am.gain.setValueAtTime(0,t0);an.gain.setValueAtTime(0,t0);
 const setF=(V,at,tau)=>F.forEach((b,k)=>b.frequency.setTargetAtTime(V[k]*fs,at,tau)),jumpF=(V,at)=>F.forEach((b,k)=>b.frequency.setValueAtTime(V[k]*fs,at));let t=t0;
 S.forEach(s=>{const on=s[0],V=VW[s[1]],cd=s[2],T=TN[s[3]]||TN.M,d=s[4],f0=sp.f0*(s[6]||1),pk=.8*(s[7]||1),nas=cd=='n'||cd=='m';let tv=t;
  if(on=='h'){jumpF(V,t);an.gain.setValueAtTime(0,t);an.gain.linearRampToValueAtTime(.35+sp.br,t+.02);an.gain.linearRampToValueAtTime(0,t+.065);tv=t+.045;}
  else if('ptkbd'.indexOf(on)>=0){jumpF(ON[on],t);tv=t+.03;an.gain.setValueAtTime(0,t+.024);an.gain.linearRampToValueAtTime(on=='b'||on=='d'?.15:.4,t+.026);an.gain.linearRampToValueAtTime(0,t+.036);}
  else jumpF(ON[on]||V,t);
  setF(V,tv+.012,.028);src.frequency.setValueAtTime(f0*T[0][1],tv);for(let i=1;i<T.length;i++)src.frequency.linearRampToValueAtTime(f0*T[i][1],tv+T[i][0]*d);
  am.gain.setValueAtTime(0,tv);if('mnlrjw'.indexOf(on)>=0){am.gain.linearRampToValueAtTime(pk*.4,tv+.02);am.gain.linearRampToValueAtTime(pk,tv+.075);}else am.gain.linearRampToValueAtTime(pk,tv+.015);
  const te=tv+d;if(sp.br&&d>.16){an.gain.setValueAtTime(0,tv+.07);an.gain.linearRampToValueAtTime(sp.br*pk*.35,tv+.09);an.gain.setValueAtTime(sp.br*pk*.35,te-.02);an.gain.linearRampToValueAtTime(0,te+.03);}
  if(CD[cd]&&d>.13){const tc=tv+d*.62;setF(CD[cd],tc,.03);if(nas){am.gain.setValueAtTime(pk,tc);am.gain.linearRampToValueAtTime(pk*.45,tc+.05);}}
  const lv=nas&&d>.13?pk*.45:pk*.85;if(lv===pk*.45)am.gain.setValueAtTime(lv,te);else am.gain.linearRampToValueAtTime(lv,te);am.gain.linearRampToValueAtTime(0,te+.045);t=te+.045+(s[5]||0);});
 const end=t+.2;[src,ns,vb].forEach(x=>{x.start(t0);x.stop(end);});return t-t0;};
const LN={me:[['j','a','j','Y',.46]],                                                                     /* ยาย! */
 yai:[['m','a','','M',.17,.03],['l','E','w','H',.22,.04],['b','O','','L',.17,.16],['l','a','n','R',.3,.04],['j','a','j','M',.44]],   /* มาแล้วบ่ หลานยาย */
 kid:[['m','a','','M',.14,.02],['l','e','n','F',.18,.03],['n','a','m','M',.15,.02],['k','a','n','M',.15,.03],['b','O','','Q',.26]],   /* มาเล่นนำกันบ่ */
 ha:n=>Array.from({length:n},(_,k)=>['h','a','','M',.085,.05,1.24-k*.07,1-k*.13]),hi:n=>Array.from({length:n},(_,k)=>['h','i','','M',.06,.045,1.34-k*.04,.8]),
 yeh:[['j','e','','Y',.42]],don:[['d','o','n','H',.3]],maa:[['m','a','','M',.16,.06],['m','a','','R',.22]],tarao:[['t','a','','M',.15,.03],['r','a','w','M',.28]],reo:[['r','e','w','H',.17,.05],['r','e','w','H',.2]]};
const say=(X,t,line,sp,pan,amp,mul)=>{const D=inst(X,'v'+pan,pan,.3,amp);return voice(X,D,t,line,Object.assign({},sp,{f0:sp.f0*(mul||1)}));};
const who=k=>SPK[k]||SPK.kla;
/* ---- นก (สังเคราะห์ทั้งหมด · ไกล = กรองสูงออก + ก้อง) · แต่ละเสียงเป็นชิ้นสั้นแยก วางตามช่องว่างของเพลง ไม่ทับเสียงพูด ---- */
const BD={
 /* โน้ตนกสั้น: ไซน์กวาดความถี่ f0→f1 (+ฮาร์มอนิก 2 นิด) · vb = สั่นเร็วแบบนกเอี้ยง */
 tw:(X,D,t,f0,f1,d,v,vb)=>{const c=X.c,o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),g2=c.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);o2.frequency.setValueAtTime(f0*2,t);o2.frequency.exponentialRampToValueAtTime(f1*2,t+d);
  if(vb){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=vb;lg.gain.value=f0*.06;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d+.05);}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.012,d*.3));g.gain.setValueAtTime(v,t+d*.6);g.gain.linearRampToValueAtTime(0,t+d);g2.gain.value=.12;o.connect(g);o2.connect(g2);g2.connect(g);g.connect(D);o.start(t);o2.start(t);o.stop(t+d+.02);o2.stop(t+d+.02);},
 /* ปีกกระพือ: ก้อนนอยส์สั้นถี่ ๆ ค่อยห่าง */
 wing:(X,D,t,n,rate,v,f)=>{for(let k=0;k<n;k++)nh(X,D,t+k/(rate*(1-k/(n*2.2)))+X.r()*.012,'bandpass',f||1100,.9,v*(1-k/n*.6),.018);},
 /* เสียงร้องมีเนื้อ (กา/ไก่): ต้นเสียงซอว์ทูธตามเส้นระดับเสียง → formant · nz = เสียงแหบ */
 call:(X,D,t,pts,fm,v,nz)=>{const c=X.c,o=c.createOscillator(),g=c.createGain(),m=c.createGain(),d=pts[pts.length-1][0];o.type='sawtooth';o.frequency.setValueAtTime(pts[0][1],t);pts.slice(1).forEach(q=>o.frequency.linearRampToValueAtTime(q[1],t+q[0]));
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.setValueAtTime(v,t+d-.06);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);
  fm.forEach((f,k)=>{const b=c.createBiquadFilter(),bg=c.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=4;bg.gain.value=[1,.7,.4][k];g.connect(b);b.connect(bg);bg.connect(m);});
  if(nz){const s=c.createBufferSource(),b=c.createBiquadFilter(),ng=c.createGain();s.buffer=X.nz;s.loop=true;b.type='bandpass';b.frequency.value=1500;b.Q.value=.8;ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(v*nz,t+.03);ng.gain.setValueAtTime(v*nz,t+d-.06);ng.gain.linearRampToValueAtTime(0,t+d);s.connect(b);b.connect(ng);ng.connect(m);s.start(t);s.stop(t+d+.02);}
  m.connect(D);o.start(t);o.stop(t+d+.02);}};
const far=(c,i,lp)=>{const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;i.connect(f);return f;};
/* ---- สูตรแต่ละท่อน: dur วินาที · tail หาง · loop = วน (พับหาง) · rv/rt ห้องก้อง · norm = ปรับยอดคลื่น ---- */
const P=(X,fn,t0,B,s,vs,o)=>mel(s).forEach(n=>fn(X,t0+n[0]*B,n[1],n[2]*B,n[3]*vs,o));
const THA='A4/1 F#4/.5 A4/.5 B4/1 A4/.5 F#4/.5 E4/.5 F#4/.5 A4/1 F#4/.5 E4/.5 D4/1 B4/1 D5/.5 B4/.5 A4/1 F#4/.5 A4/.5 B4/.5 A4/.5 F#4/.5 E4/.5 D4/2';   /* ทำนองหลัก (แต่งใหม่) */
const BT=11.4/24;                                                                                    /* รถไฟ/ลาน 126.3 bpm: 1 ห้อง = 1.9 วิ */
const groove=(X,b0,bars,B,pat,vo)=>{for(let br=0;br<bars;br++){const s=b0+br*4;(br==bars-1&&pat.fill?pat.fill:pat.dr).forEach(q=>IN.tone(X,(s+q[0])*B,(q[1]?.4:.58)*(vo||1),q[1]));
 for(let k=0;k<4;k++)IN.ching(X,(s+k)*B,(k%2?.34:.24)*(vo||1),k%2==0);}};
const REC={
 m_room:{dur:7.6,tail:2.8,rv:.36,rt:2.3,g:1.1,fn:X=>{const B=.789;
  IN.khaen(X,0,[nm('B2'),nm('F#3'),nm('D4')],4*B,.26,{a:1.6,r:1.4,lp:700});IN.khaen(X,4*B,[nm('D3'),nm('A3'),nm('F#4')],5.6*B,.26,{a:1.4,r:1.8,lp:850});
  P(X,IN.phin,0,B,'B3/4/.9 D4/2 A3/2',.3,{ring:1});
  P(X,IN.ranat,0,B,'r/.5 F#5/1 E5/.5 D5/1 B4/2.5 A4/.5 B4/.5 D5/1 E5/.5 F#5/.5 A5/1',.36);
  P(X,IN.pong,8.63*B,B,'D5/.25/.4 E5/.25/.6 F#5/.25/.8 A5/.25/1',.42);}},
 m_train:{dur:11.4,tail:2.6,rv:.22,rt:1.5,g:.9,fn:X=>{const B=BT;
  groove(X,0,6,B,{dr:[[0,0],[1.5,1],[2,0],[3,1],[3.5,1]],fill:[[0,0],[1,1],[1.5,1],[2,0],[2.5,1],[3,1],[3.25,1],[3.5,1],[3.75,1]]});
  for(let br=0;br<5;br++)['A4','D5','A4','E5','A4','F#5','A4','E5'].forEach((n,k)=>IN.pong(X,(br*4+k*.5)*B,nm(n),.5*B,k==0?.48:.32));
  [1,2,3,4].forEach(br=>IN.khaen(X,br*4*B,[nm('D3'),nm('A3'),nm('D4')],3.9*B,.2,{a:.25,r:.3}));
  IN.ranat(X,0,nm('D6'),1,.5);IN.ranat(X,0,nm('D5'),1,.35);
  P(X,IN.phin,4*B,B,THA,.85);P(X,IN.ranat,12*B,B,'B5/1 D6/.5 B5/.5 A5/1 F#5/.5 A5/.5 B5/.5 A5/.5 F#5/.5 E5/.5 D5/2',.28);
  P(X,IN.khlui,20*B,B,'A5/.5 B5/.5 D6/.5 B5/.5 A5/.5 F#5/.5 E5/.5 D5/1.5',.5);IN.khaen(X,23*B,[nm('D3'),nm('A3'),nm('F#4')],1.5,.2,{a:.2,r:1.2});}},
 m_plat:{dur:10.2,tail:3,rv:.34,rt:2.1,g:1.1,fn:X=>{const B=.833;
  IN.khaen(X,0,[nm('D3'),nm('A3')],10.6*B,.2,{a:2.2,r:2,lp:1100,pul:.35,pd:.15});IN.khaen(X,8*B,[nm('F#4'),nm('A4')],3.6*B,.12,{a:1,r:1.6,lp:1300});
  P(X,IN.phin,0,B,'D4/1 A4/1 F#4/1 A4/1 D5/1.6',.42);IN.phin(X,5.3*B,nm('A3'),1,.22,{ring:1});
  IN.khlui(X,8.1*B,nm('D5'),.5*B,.55,{gr:nm('E5')});P(X,IN.khlui,8.6*B,B,'E5/.5 F#5/1 E5/.5 D5/.5 A4/1.5',.55);
  P(X,IN.phin,7.8*B,B,'D4/.5 A4/.5 F#4/.5 A4/.5 D4/.5 A4/.5 E4/.5 A4/.5',.24);IN.ranat(X,8.1*B,nm('D6'),1,.12);}},
 m_yard:{dur:8.35,tail:1.8,rv:.2,rt:1.4,g:.95,fn:X=>{const B=BT;
  groove(X,0,4,B,{dr:[[0,0],[1,1],[1.5,0],[2,0],[3,1],[3.5,1]]});groove(X,16,1,B,{dr:[[0,0],[.5,1],[1,1],[1.5,1]]});
  for(let br=0;br<4;br++)['D5','A5','D5','B5','D5','A5','F#5','A5'].forEach((n,k)=>IN.pong(X,(br*4+k*.5)*B,nm(n),.4*B,(k==0?.42:.28)*(br==2?.65:1)));
  P(X,IN.phin,2*B,B,'D5/1 E5/.5 D5/.5 B4/1 A4/1 B4/.5 D5/.5 B4/.5 A4/.5',.8);
  P(X,IN.khlui,12.8*B,B,'D5/.5 E5/.5 F#5/.5 E5/.5 D5/.5 B4/.5 A4/.5',.42);P(X,IN.phin,12.8*B,B,'D5/.5 E5/.5 F#5/.5 E5/.5 D5/.5 B4/.5 A4/.5',.5);
  P(X,IN.ranat,16.1*B,B,'D5/.25/.3 E5/.25/.42 F#5/.25/.54 A5/.25/.68 B5/.25/.82 D6/.25/1',.4);}},
 m_title:{dur:9.4,tail:3.2,rv:.32,rt:2.4,g:.95,fn:X=>{const T0=2.41,B=.6,c=X.c;
  IN.khaen(X,0,[nm('D3'),nm('A3'),nm('D4'),nm('F#4')],T0+6.2*B,.24,{a:2.2,r:2.4,lp:1500});
  for(let t=.12,k=0;t<T0-.1;t+=1/11,k++)IN.ranat(X,t,nm(k%2?'A4':'A5'),.1,.06+.3*Math.pow(t/T0,2));
  {const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=X.nz;s.loop=true;b.type='highpass';b.frequency.value=6000;g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(.03,T0-.02);g.gain.linearRampToValueAtTime(0,T0);s.connect(b);b.connect(g);g.connect(X.m);s.start(0);s.stop(T0+.05);}
  ['D6','B5','A5','F#5','E5'].forEach((n,k)=>IN.pong(X,T0-.5+k*.1,nm(n),.1,.3+k*.04));
  const TH='B5/1 D6/.5 B5/.5 A5/1 F#5/.5 A5/.5 B5/.5 A5/.5 F#5/.5 E5/.5 D5/2';P(X,IN.ranat,T0,B,TH,.5);P(X,IN.khlui,T0,B,TH,.38);
  for(let k=0;k<12;k++)IN.phin(X,T0+k*.5*B,nm(['D4','A4','F#4','A4'][k%4]),.5*B,.32);
  for(let k=0;k<6;k++){IN.tone(X,T0+k*B,k%2?.3:.46,k%2==1);IN.ching(X,T0+k*B,k%2?.3:.2,k%2==0);}
  const E=T0+6*B;IN.gong(X,E,nm('D3'),.6);IN.ching(X,E,.4,true);[nm('D4'),nm('A4'),nm('D5'),nm('F#5')].forEach((m,k)=>IN.phin(X,E+k*.035,m,2,.4,{ring:1}));IN.ranat(X,E,nm('D6'),1,.4);}},
 m_wait:{dur:9.6,loop:9.6,tail:2.6,rv:.3,rt:2.2,g:1.05,fn:X=>{const B=.6,L=9.6;
  IN.khaen(X,0,[nm('D3'),nm('A3')],L,.17,{loopL:L,loopT:1.4,lp:1100,pul:.25,pd:.12});
  for(let k=0;k<32;k++)IN.phin(X,k*.5*B,nm(['D4','A4','D5','A4'][k%4]),.5*B,k%4==0?.26:.19);
  P(X,IN.pong,2*B,B,'F#5/.5 E5/.5 D5/1',.24);P(X,IN.pong,10*B,B,'A5/.5 B5/.5 A5/1',.2);[0,4,8,12].forEach(b=>IN.ching(X,b*B,.12,true));}},
 /* รถไฟ: ล้อกระทบรอยต่อราง "ฉึกฉัก" + ไอน้ำเป็นจังหวะ (ตรงจังหวะเพลงรถไฟ) + ครางต่ำ · วน 2 ห้อง */
 amb_train:{dur:3.8,loop:3.8,tail:.7,ch:1,comp:false,norm:.8,fn:X=>{const c=X.c,L=3.8,D=inst(X,'tr',0,0,1);
  [['lowpass',170,.7,.55],['bandpass',650,.5,.1],['highpass',5000,.7,.025]].forEach(q=>{const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=X.nz;s.loop=true;b.type=q[0];b.frequency.value=q[1];b.Q.value=q[2];xf(g.gain,q[3],L,.6);s.connect(b);b.connect(g);g.connect(D);s.start(0,X.r()*.5);s.stop(L+.7);});
  for(let p=0;p<4;p++)[[0,1],[.12,.7],[.4,.85],[.52,.6]].forEach(q=>{const t=p*.95+q[0];sn(X,D,t,95,.001,.42*q[1],.045);nh(X,D,t,'bandpass',1400,1.1,.5*q[1],.02);nh(X,D,t,'bandpass',3300,10,.22*q[1],.05);});
  for(let k=0;k<8;k++)nh(X,D,k*BT+.03,'bandpass',1900,.5,k%2?.16:.28,.08);}},
 /* เด็ก ๆ เล่นลูกแก้ว: หัวเราะ เชียร์ เรียกกัน ลูกแก้วกระทบ · วน 12 วิ (ช่วง 4.4–6.8 เงียบไว้ให้ประโยค "มาเล่นนำกันบ่") */
 op_kids:{dur:12,loop:12,tail:1.2,rv:.28,rt:1.3,norm:.7,fn:X=>{const g=who('fang'),b=who('keng'),D=inst(X,'gl',.15,.25,1);
  [[.85,.5],[1.0,.18],[2.3,.3],[6.95,.16],[7.4,.45],[7.52,.28],[7.6,.16],[10.9,.34]].forEach(q=>IN.glass(X,D,q[0],q[1]));
  say(X,1.35,LN.ha(4),g,-.35,.55,1.02);say(X,2.6,LN.maa,b,.5,.38,1.05);say(X,3.75,LN.yeh,g,-.2,.5,1);say(X,3.79,LN.yeh,b,.25,.42,.95);
  say(X,7.75,LN.don,b,.35,.45);say(X,8.25,LN.ha(3),b,.4,.4,1.04);say(X,9.3,LN.tarao,g,-.3,.42,.97);say(X,10.2,LN.hi(4),g,-.45,.36,1.06);say(X,11.35,LN.reo,b,.45,.38,1.08);}},
 /* ดีดลูกแก้วในช็อตลาน: นิ้วดีด → กลิ้งบนดิน → แก้วกระทบ (ตรงท่า Squat_Flick) */
 op_flick:{dur:1.1,ch:1,rv:.15,rt:.9,norm:.85,fn:X=>{const c=X.c,D=inst(X,'f',0,.2,1);nh(X,D,0,'bandpass',1100,1.5,.35,.012);sn(X,D,0,620,.001,.15,.02);
  const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=X.nz;s.loop=true;b.type='lowpass';b.frequency.value=850;g.gain.setValueAtTime(0,.02);g.gain.linearRampToValueAtTime(.08,.06);g.gain.linearRampToValueAtTime(.05,.33);g.gain.linearRampToValueAtTime(.03,.5);g.gain.linearRampToValueAtTime(0,.85);s.connect(b);b.connect(g);g.connect(D);s.start(0);s.stop(.9);
  IN.glass(X,D,.34,.95);IN.glass(X,D,.47,.35);IN.glass(X,D,.55,.14);}},
 /* ไอน้ำตอนรถไฟจอด "ฟู่ว" */
 op_steam:{dur:1.9,ch:1,rv:.2,rt:1.2,norm:.6,fn:X=>{const c=X.c,D=inst(X,'s',0,.25,1);[['bandpass',3200,.4,.5],['highpass',6500,.7,.12]].forEach(q=>{const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=X.nz;s.loop=true;b.type=q[0];b.frequency.value=q[1];b.Q.value=q[2];
  g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(q[3],.06);g.gain.setValueAtTime(q[3],.45);g.gain.setTargetAtTime(0,.45,.33);s.connect(b);b.connect(g);g.connect(D);s.start(0);s.stop(1.9);});}},
 /* นกกระจอกบนสายไฟไกล ๆ (ห้องในเมือง เหงา) */
 bd_sparrow:{dur:1.1,rv:.4,rt:1.4,norm:.8,fn:X=>{const D=inst(X,'b',.55,.5,1,(c,i)=>far(c,i,6500));[[0,1],[.15,.8],[.52,.7]].forEach(q=>{BD.tw(X,D,q[0],5300,3900,.07,q[1]);BD.tw(X,D,q[0]+.075,4300,4900,.04,q[1]*.6);});}},
 /* ฝูงนกกระจาบ/นกเอี้ยงบินขึ้นจากทุ่งตอนรถผ่าน: ปีกพรึ่บ + จิ๊บจ๊าบ + นกเอี้ยงผิวปาก */
 bd_flock:{dur:1.9,rv:.3,rt:1.2,norm:.8,fn:X=>{const L=inst(X,'l',-.45,.35,1,(c,i)=>far(c,i,7000)),R=inst(X,'r',.4,.35,1,(c,i)=>far(c,i,7000));BD.wing(X,L,0,16,17,.5,1000);BD.wing(X,R,.05,14,15,.45,1300);
  for(let k=0;k<11;k++){const t=.08+X.r()*1.2,f=3400+X.r()*2600;BD.tw(X,k%2?L:R,t,f,f*(.75+X.r()*.4),.05+X.r()*.05,.35+X.r()*.3);}
  BD.tw(X,R,.5,1850,2500,.22,.55,32);BD.tw(X,R,.78,2650,1900,.2,.5,32);BD.tw(X,L,1.15,2200,2900,.16,.4,28);}},
 /* กาไกล ๆ "กา กา" */
 bd_crow:{dur:1.6,rv:.45,rt:1.6,norm:.7,fn:X=>{const D=inst(X,'c',-.5,.6,1,(c,i)=>far(c,i,3200));BD.call(X,D,0,[[0,560],[.12,600],[.3,500]],[1150,1750,2600],.8,.55);BD.call(X,D,.5,[[0,540],[.12,585],[.28,480]],[1150,1750,2600],.7,.55);}},
 /* นกเขาขัน "ครู่-ครู้-ครู" (ชานชาลา บ้านนอก อบอุ่น) */
 bd_dove:{dur:1.9,rv:.35,rt:1.4,norm:.75,fn:X=>{const c=X.c,D=inst(X,'d',.5,.4,1,(c,i)=>far(c,i,2400));[[0,.2,590,560,.7],[.3,.38,560,640,1],[.8,.34,610,520,.8]].forEach(q=>{const o=c.createOscillator(),g=c.createGain(),tg=c.createGain(),l=c.createOscillator(),lg=c.createGain(),t=q[0],d=q[1];
  o.frequency.setValueAtTime(q[2],t);o.frequency.linearRampToValueAtTime(q[3],t+d);tg.gain.value=.72;l.frequency.value=24;lg.gain.value=.28;l.connect(lg);lg.connect(tg.gain);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.6*q[4],t+.05);g.gain.setValueAtTime(.6*q[4],t+d-.08);g.gain.linearRampToValueAtTime(0,t+d);
  o.connect(g);g.connect(tg);tg.connect(D);[o,l].forEach(x=>{x.start(t);x.stop(t+d+.02);});});}},
 /* ไก่ขันไกล ๆ "เอ้ก-อี-เอ้ก-เอ้ก" */
 bd_rooster:{dur:2.1,rv:.5,rt:1.8,norm:.65,fn:X=>{const D=inst(X,'k',-.55,.6,1,(c,i)=>far(c,i,2600));BD.call(X,D,0,[[0,620],[.18,720]],[900,1700,2800],.6,.3);BD.call(X,D,.24,[[0,760],[.16,800]],[900,1750,2800],.6,.25);
  BD.call(X,D,.46,[[0,820],[.25,930],[.5,760]],[900,1700,2800],.8,.3);BD.call(X,D,1.0,[[0,700],[.3,560],[.42,480]],[850,1600,2700],.6,.35);}},
 /* นกปรอดร้อง "จิบ ๆ" ในลาน (เบา ไม่กลบเด็ก) */
 bd_bulbul:{dur:.9,rv:.3,rt:1.2,norm:.7,fn:X=>{const D=inst(X,'u',.6,.35,1,(c,i)=>far(c,i,7000));[[0,2300,3100,.09],[.13,3200,2500,.08],[.26,2600,3400,.1]].forEach(q=>BD.tw(X,D,q[0],q[1],q[2],q[3],.8));}},
 /* ไตเติล: ฝูงนกบินผ่านจากซ้ายไปขวาพร้อมโน้ตจบ */
 bd_pass:{dur:2.4,rv:.3,rt:1.4,norm:.75,fn:X=>{const c=X.c,D=inst(X,'p',0,.35,1,(c,i)=>{const p=c.createStereoPanner?c.createStereoPanner():null,f=far(c,i,6500);if(!p)return f;p.pan.setValueAtTime(-.8,0);p.pan.linearRampToValueAtTime(.8,1.8);f.connect(p);return p;});
  BD.wing(X,D,0,24,13,.55,900);BD.wing(X,D,.1,18,11,.4,1400);[[.35,3600,4600,.06],[.5,4200,3500,.05],[.9,3900,5000,.06],[1.3,4600,3800,.05],[1.5,3500,4300,.07]].forEach(q=>BD.tw(X,D,q[0],q[1],q[2],q[3],.45));}},
 v_me:{dur:.7,ch:1,rv:.12,rt:.8,comp:false,norm:.85,fn:X=>say(X,.02,LN.me,who(G.player),0,1)},
 v_yai:{dur:2.2,ch:1,rv:.14,rt:.9,comp:false,norm:.85,fn:X=>say(X,.02,LN.yai,SPK.yai,0,1)},
 v_kid:{dur:1.5,ch:1,rv:.12,rt:.8,comp:false,norm:.85,fn:X=>say(X,.02,LN.kid,who(G.kids&&G.kids[0]),0,1)}};
/* ---- เรนเดอร์ (คิวทีละงาน) ---- */
const post=(c,b,R)=>{let o=b;if(R.loop){const L=Math.round(R.loop*SR),n=b.length;o=c.createBuffer(b.numberOfChannels,L,SR);for(let ch=0;ch<b.numberOfChannels;ch++){const s=b.getChannelData(ch),d=o.getChannelData(ch);for(let i=0;i<n;i++)d[i%L]+=s[i];}}
 if(R.norm){let m=0;const C=[];for(let ch=0;ch<o.numberOfChannels;ch++){const d=o.getChannelData(ch);C.push(d);for(let i=0;i<d.length;i++){const v=d[i]<0?-d[i]:d[i];if(v>m)m=v;}}if(m>0){const s=R.norm/m;C.forEach(d=>{for(let i=0;i<d.length;i++)d[i]*=s;});}}return o;};
const SEC=['m_room','m_train','m_plat','m_yard','m_title'],TB=7.21,
 NEED=[['m_room','bd_sparrow'],['amb_train','m_train','bd_flock','bd_crow'],['m_plat','v_me','v_yai','op_steam','bd_dove','bd_rooster'],['m_yard','v_kid','op_flick','op_kids','bd_bulbul'],['m_title','m_wait','bd_pass']],
 SFXK={op_me:['v_me',.75],op_yai:['v_yai',.85],op_kid:['v_kid',.8],op_flick:['op_flick',.8],op_steam:['op_steam',.55],
  op_bd_sparrow:['bd_sparrow',.2],op_bd_flock:['bd_flock',.32],op_bd_crow:['bd_crow',.2],op_bd_dove:['bd_dove',.3],op_bd_rooster:['bd_rooster',.17],op_bd_bulbul:['bd_bulbul',.2],op_bd_pass:['bd_pass',.34]};
const A={buf:{},pend:{},Q:Promise.resolve(),M:null,live:[],kidsH:null,trainH:null,REC,SEC,TB,SR,SFXK,
 can:k=>{if(!AC)return false;const s=G.S&&G.S.snd?G.S.snd():'all';return s=='all'||(s=='amb'&&k.slice(0,2)!='m_');},
 render(k){if(A.buf[k])return Promise.resolve(A.buf[k]);if(A.pend[k])return A.pend[k];const R=REC[k];if(!R||!AC)return Promise.resolve(null);
  const p=new Promise(res=>{let c;try{const ch=R.ch||2;c=new AC(ch,Math.ceil((R.dur+(R.tail||0))*SR),SR);R.fn(mkX(c,R,ch));}catch(e){console.warn('opening snd',k,e&&e.message);res(null);return;}
   const fin=b=>{try{res(b?post(c,b,R):null);}catch(e){res(null);}};c.oncomplete=e=>fin(e.renderedBuffer);const pr=c.startRendering();if(pr&&pr.then)pr.then(fin,()=>fin(null));})
   .then(b=>{if(A.pend[k]===p)delete A.pend[k];if(b&&A.gen===p.gen)A.buf[k]=b;return b;});p.gen=A.gen;A.pend[k]=p;return p;},
 want(keys){keys.forEach(k=>{if(!A.buf[k]&&A.can(k))A.Q=A.Q.then(()=>A.render(k));});return A.Q;},
 jit(i){A.want([].concat(NEED[i]||[],NEED[i+1]||[],NEED[i+2]||[]));for(let j=0;j<i-1;j++)NEED[j].forEach(k=>{delete A.buf[k];});},
 reset(){A.gen=(A.gen||0)+1;A.buf={};A.pend={};A.Q=Promise.resolve();},
 lg(){const L=window.__alog;if(L)L.push([performance.now()].concat([].slice.call(arguments)));},
 /* ลงทะเบียนกับ G.A (P2) — ช่อง music/amb ผ่าน AMB (ตัวรับของ startLoop) · sfx ผ่าน SFX · ไม่ทับคีย์ที่ P2 ใส่ไฟล์จริง/เสียงไว้แล้ว */
 reg(){const GA=G.A;if(!GA||!GA.AMB||A.done)return;A.done=1;
  if(!GA.AMB.music_opening)GA.AMB.music_opening=A.hook;if(!GA.AMB.amb_train)GA.AMB.amb_train=A.amb('amb_train',.55,1);GA.AMB.op_kids=A.amb('op_kids',.5,3);
  Object.keys(SFXK).forEach(k=>{GA.SFX[k]=A.one(SFXK[k][0],SFXK[k][1]);});},
 /* ดนตรี: ตัวรับของ startLoop (ช่อง music) — เรียกเมื่อปลดล็อก/เปิดเสียง → เข้าร่วมท่อนปัจจุบันที่วินาทีปัจจุบัน */
 hook(c,out){const M=A.M={c,g:c.createGain(),src:[]};M.g.connect(out);const O=OP();if(O&&O.i>=0&&!O.gate)A.join(M,O.i);
  return ()=>{if(A.M===M)A.M=null;M.tok=null;M.g.gain.setTargetAtTime(0,c.currentTime,.12);setTimeout(()=>{M.src.forEach(s=>{try{s.stop();}catch(e){}});try{M.g.disconnect();}catch(e){}},700);};},
 cue(i){A.lg('cue',i);A.jit(i);if(A.M)A.join(A.M,i);},
 join(M,i){const c=M.c,t=c.currentTime;M.src.forEach(s=>{s.g.gain.setTargetAtTime(0,t,.4);setTimeout(()=>{try{s.stop();}catch(e){}},2600);});M.src=[];
  const k=SEC[i],tok=M.tok={},go=b=>{if(b&&A.M===M&&M.tok===tok){const O=OP();A.play(M,b,O&&O.i===i?O.t:0,i,tok);}};A.buf[k]?go(A.buf[k]):A.can(k)&&A.render(k).then(go);},
 play(M,b,off,i,tok){const c=M.c,t=c.currentTime+.02,mk=(bf,lp)=>{const s=c.createBufferSource(),g=c.createGain();s.buffer=bf;s.loop=!!lp;s.connect(g);g.connect(M.g);s.g=g;M.src.push(s);return s;};
  if(off<b.duration-.05){const s=mk(b);if(off>.05){s.g.gain.setValueAtTime(0,t);s.g.gain.linearRampToValueAtTime(1,t+.35);}s.start(t,off);}
  if(i===4){const bed=w=>{if(!w||A.M!==M||M.tok!==tok)return;const s=mk(w,1),d=TB-off;if(d>0)s.start(t+d);else{s.g.gain.setValueAtTime(0,t);s.g.gain.linearRampToValueAtTime(1,t+.6);s.start(t,(-d)%w.duration);}};A.buf.m_wait?bed(A.buf.m_wait):A.render('m_wait').then(bed);}},
 /* หรี่ดนตรี/เสียงเด็กระหว่างตัวละครพูด */
 duck(d){A.lg('duck',d);const M=A.M,h=A.kidsH;if(M){const t=M.c.currentTime;M.g.gain.setTargetAtTime(.45,t,.06);M.g.gain.setTargetAtTime(1,t+d,.35);}
  if(h&&!h.dead){const t=h.c.currentTime;h.d.gain.setTargetAtTime(.45,t,.06);h.d.gain.setTargetAtTime(1,t+d,.35);}},
 say(k){const b=A.buf['v_'+k];if(b)A.duck(b.duration+.15);G.A.sfx('op_'+k);},
 one(k,v){return (c,t,d)=>{const b=A.buf[k];if(!b)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(d);s.start(t);const L={s,g};A.live.push(L);s.onended=()=>{const j=A.live.indexOf(L);if(j>=0)A.live.splice(j,1);};};},
 /* บรรยากาศวน (ช่อง amb): เข้าร่วมที่วินาทีปัจจุบันของช็อต · คืนฟังก์ชันหยุด (startLoop ของ P2 เฟดให้) */
 amb(k,v,shot){return (c,out)=>{const h={c,dead:false,s:null,g:c.createGain(),d:c.createGain()};h.g.gain.value=v;h.g.connect(h.d);h.d.connect(out);if(k=='amb_train')A.trainH=h;else A.kidsH=h;
  A.render(k).then(b=>{if(h.dead||!b)return;const s=c.createBufferSource(),O=OP();s.buffer=b;s.loop=true;s.connect(h.g);s.start(c.currentTime+.01,O&&O.i===shot?O.t%b.duration:0);h.s=s;});
  return ()=>{h.dead=true;try{if(h.s)h.s.stop();h.d.disconnect();}catch(e){}};};},
 /* รถไฟเข้าเทียบ: เสียงล้อช้าลงและเบาลง */
 slow(d){A.lg('slow',d);const h=A.trainH;if(h&&h.s&&!h.dead){const t=h.c.currentTime,p=h.s.playbackRate;p.setValueAtTime(1,t);p.linearRampToValueAtTime(.42,t+d);h.g.gain.setValueAtTime(h.g.gain.value,t);h.g.gain.linearRampToValueAtTime(h.g.gain.value*.5,t+d);}},
 /* กด "เริ่มเล่น": ดนตรีค่อยจางพร้อมกล้อง (หยุดจริงตอน exit) */
 end(){A.lg('end');const M=A.M,h=A.kidsH;if(M)M.g.gain.setTargetAtTime(0,M.c.currentTime,.4);if(h&&!h.dead)h.g.gain.setTargetAtTime(0,h.c.currentTime,.4);},
 kidsLv(v,d){A.lg('klv',v,d);const h=A.kidsH;if(h&&!h.dead)h.g.gain.setTargetAtTime(.5*v,h.c.currentTime,d/3);},
 /* ออกจากฉาก/กดข้าม: เฟดทุกอย่างที่เป็นของฉากนี้ (ดนตรี/บรรยากาศหยุดผ่าน G.A.stop ซึ่งเฟดเอง) */
 hush(){A.live.forEach(L=>{try{L.g.gain.setTargetAtTime(0,L.g.context.currentTime,.1);setTimeout(()=>{try{L.s.stop();}catch(e){}},600);}catch(e){}});A.live=[];}};
return A;})();
/*@@SND_END*/

/* ================= ผู้กำกับ ================= */
const HC=()=>G.SC.hub,HB=()=>window.HUB;
/* เส้นทางกล้องแต่ละช็อต (ช็อตรถไฟ: x สัมพัทธ์กับหัวรถจักร) */
const CAM={
 room:trk([[0,.4,2.0,5.9,.05,1.72,0,56],[4.6,.15,1.86,3.9,0,1.76,0,52],[7.3,.5,1.6,2.2,.55,1.32,0,46],[8.6,.83,1.3,.98,.85,1.15,.08,40]]),
 train:trk([[0,13,1.9,9.6,2,2.3,0,50],[4.2,5,3.0,11.5,-5.5,1.8,0,50],[7.5,-1,6.5,13.5,3,1.6,-5,48],[10.5,-9,11,15,7,1.2,-4,50],[13,-14,16,17,6,1,-3,52]])};
const TX0=-66,TV=9.4;
/* ชานชาลา: ยายยืนที่มุม YA° · รถไฟจอดเยื้อง TH เรเดียน (หัวรถไม่บังยาย) · tickRot = ตารางรถไฟของฮับ (hub.js tickTrain) ใช้ผสมกลับก่อนส่งต่อให้ฮับ */
const PY=[2.0,5.2],YA=76,TH=.545,tickRot=t=>{const c=t%60;return c<20?0:-Math.PI*2*ez((c-20)/40);};
/* P4b: เร็วขึ้น ~10% (เดิม 47.6 วิ ถึงปุ่มเริ่ม → 42.6) — W = ตารางบีบเวลา [[เวลาใหม่, เวลาเดิม], ...] เส้นตรงเป็นช่วง (เลยจุดท้าย = ความชันช่วงท้าย)
   frame() ของทุกช็อตยังคิดด้วยเวลาเดิมของ P4 (กล้อง/ท่าทาง) · dur/ev/caps เขียนเป็นเวลาใหม่ · ชานชาลา 4.2–7.7 (หลานลงรถ เดินไปหายายที่โบกมือ) และลาน 3.05–5.45 (ดีดลูกแก้ว เด็ก ๆ หันมา) คง 1:1 ไม่ห้วน */
const warp=W=>t=>{let i=0;while(i<W.length-2&&t>W[i+1][0])i++;const a=W[i],b=W[i+1];return a[1]+(t-a[0])*(b[1]-a[1])/(b[0]-a[0]);};
const SH=[
 {k:'room',dur:7.6,dis:1.35,wash:.34,W:warp([[0,0],[7.6,8.6]]),caps:[[1.0,6.5,'op.c1']],
  begin(){K.use(O.rs);K.cut.off();G.A.loop('amb','amb_night');},
  ev:[[2.95,()=>G.A.sfx('op_bd_sparrow')],[4.33,()=>O.kid&&K.once(O.kid,'Scratch_Head','Idle_Neutral')]],
  frame(t){camSet(O.rs.cam,CAM.room(t,CV));}},
 {k:'train',dur:11.4,dis:1.25,wash:.5,W:warp([[0,0],[11.4,13]]),caps:[[1.4,9.5,'op.c2']],
  begin(){K.use(O.st);K.cut.off();G.A.loop('amb',G.A.AMB&&G.A.AMB.amb_train?'amb_train':'amb_day');},
  ev:[[.44,()=>G.A.sfx('sfx_whistle')],[5.15,()=>G.A.sfx('op_bd_flock')],[6.67,()=>G.A.sfx('sfx_whistle')],[8.6,()=>G.A.sfx('op_bd_crow')]],
  frame(t){const st=O.st,X=TX0+TV*t,tr=st.train;tr.position.set(X,.5+Math.sin(t*9.2)*.012,0);
   st.tg.userData.cars.forEach((c,i)=>{c.rotation.x=Math.sin(t*5.3+i*1.7)*.012;c.position.y=Math.abs(Math.sin(t*7.4+i*2.1))*.018;});
   const p=px();st.steam.userData.U.uPx.value=p;st.steam2.userData.U.uPx.value=p;camSet(st.cam,CAM.train(t,CV),X);}},
 {k:'platform',dur:10.2,W:warp([[0,0],[4.2,4.7],[7.7,8.2],[10.2,11]]),caps:[[4.35,4.95,'op.c3a','me'],[5.35,9.85,'op.c3','op.yai']],
  begin(){O.hubShot();const h=HC(),A=h.actors,H=HB(),yp=H.pol(YA,9.5),to=H.pol(YA+16,9.3);
   h.place(A.yai,yp[0],yp[1],Math.atan2(to[0]-yp[0]+.9,to[1]-yp[1]+2.2),'Idle',.34);A.yai&&K.once(A.yai,'Wave','Idle');   /* HATBUG r2 (§19 ข้อ 8): โบกครั้งเดียวตอนรถไฟเข้า (เดิมวนทั้งช็อต) */h.placeKids();O.hidePlayer(true);SND.slow(4.0);},
  ev:[[.36,()=>G.A.sfx('sfx_whistle')],[1.75,()=>G.A.sfx('op_bd_dove')],[3.3,()=>G.A.sfx('sfx_bell')],[3.4,()=>{const y=HC().actors.yai;y&&K.MV&&K.MV.on&&K.once(y,'Beckon','Idle');}],[3.75,()=>G.A.sfx('op_steam')],[4.05,()=>G.A.loop('amb','amb_day')],[4.4,()=>SND.say('me')],[5.35,()=>SND.say('yai')],
   [5.9,()=>{const y=HC().actors.yai;y&&!(K.MV&&K.MV.on)&&K.once(y,'Beckon','Idle');}],[6.55,()=>{const A=HC().actors;if(K.MV&&K.MV.on&&A.player&&A.yai){const m=A.yai.userData.mv;if(m)m.met=null;K.MV.greet(A.player,A.yai,{turn:false});}}],[9.0,()=>G.A.sfx('op_bd_rooster')]],
  frame(t,rd,d){const h=HC(),H=HB(),A=h.actors;h.trainHold=TH+1.25*Math.pow(1-ss(0,5.0,t),1.7);h.rainForce=O.RAIN*(1-ss(8.5,11,t)*.5);
   /* หลานลงรถไฟ เดินไปหายาย */
   const p=A.player;if(p){const a=H.pol(YA+22.5,9.15),b=H.pol(YA+7,9.35),f=K.MV&&K.MV.on?ss(4.7,7.0,t):ss(4.7,8.2,t);if(t>=4.7){O.hidePlayer(false);const x=mixn(a[0],b[0],f),z=mixn(a[1],b[1],f);p.position.set(x,.34,z);p.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1])-.55*(K.MV&&K.MV.on?ss(10.4,11.4,t):ss(7.9,9.2,t));K.setBlob(p.userData.blob,x,.34,z,p.userData.h*.55,h.st);if(!(f>=1&&/^(Wai|Nod)$/.test(p.userData.actName||'')))O.pose(p,f<1?'Walk':'Idle');}}
   h.frame(d,rd);O.hubCam(CAM.platform(t,CV));}},
 {k:'yard',dur:8.35,W:warp([[0,0],[3.05,3.6],[5.45,6.0],[8.35,9.4]]),caps:[[5.1,8.1,'op.c4','kid']],
  begin(){O.hubShot();O.hidePlayer(false);G.A.loop('amb','op_kids');},
  ev:[[.35,()=>G.A.sfx('op_bd_bulbul')],[3.05,()=>{const a=HC().actors.kidA;if(a){K.once(a,'Squat_Flick','Squat_Aim');G.A.sfx(SND.buf.op_flick?'op_flick':'sfx_tok');}}],[4.45,()=>G.A.sfx('op_bd_bulbul')],[4.85,()=>{const A=HC().actors;A.kidB&&K.once(A.kidB,'Wave','Idle');A.kidA&&K.once(A.kidA,'Squat_Up','Idle');}],
   [5.1,()=>SND.say('kid')],[5.35,()=>{const a=HC().actors.kidA;a&&K.once(a,'Wave','Idle');}],   /* HATBUG r2: เด็กโบกครั้งเดียวแล้วยืน (เดิม Wave วนถึงจบฉากเปิด) */[6.51,()=>{const p=HC().actors.player;p&&p.position.z>0&&K.once(p,'Scratch_Head','Idle');}]],
  frame(t,rd,d){const h=HC(),A=h.actors;h.rainForce=O.RAIN*.5*(1-ss(0,2.6,t));h.trainHold=mixn(TH,tickRot(h.st.t),ss(1.0,6.6,t));
   /* หลานมายืนขอบลาน (ย้ายตอนอยู่หลังกล้อง) · เด็ก ๆ หันมาหา */
   const p=A.player;if(p&&t>=4.2&&(p.position.z<0||O.hold)){h.place(p,PY[0],PY[1],Math.atan2(.3-PY[0],2.9-PY[1]),'Idle');}
   const tf=ss(5.0,6.0,t);[['kidA',2.2],['kidB',-1.9]].forEach(q=>{const a=A[q[0]];if(a){const to=Math.atan2(.9-a.position.x,6.6-a.position.z);let dr=((to-q[1]+Math.PI*3)%(Math.PI*2))-Math.PI;a.rotation.y=q[1]+dr*tf;}});
   h.frame(d,rd);O.hubCam(CAM.yard(t,CV));}},
 {k:'title',dur:null,W:warp([[0,0],[5.0,5.6],[6,6.6]]),caps:[],
  begin(){O.hubShot();const h=HC();h.rainForce=0;O.hidePlayer(false);O.swv=0;SND.kidsLv(.6,2.4);},
  ev:[[.1,()=>{O.titleUI(0);const h=HC(),p=h.actors.player;p&&h.place(p,PY[0],PY[1],.4,'Idle');p&&K.once(p,'Wave','Idle');}],[2.41,()=>{O.titleUI(1);G.A.sfx('sfx_wood');}],[5.0,()=>{O.titleUI(2);G.A.sfx('sfx_bell');}],[6.05,()=>G.A.sfx('op_bd_pass')]],
  frame(t,rd,d){const h=HC();h.trainHold=tickRot(h.st.t);h.frame(d,rd);
   /* ถอยขึ้นจากลาน → มุมภาพรวมของฮับ (ตรงกับ hub.enter พอดี) แล้วแกว่งช้า ๆ ระหว่างรอ */
   const e=ez(cl(t/6.4,0,1));O.swv+=((O.leave?0:Math.sin(Math.max(0,t-6.4)*.16)*2.4*ss(6.4,10,t))-O.swv)*Math.min(1,rd*7);const sw=O.swv,c1=h.overCam(sw),l1=h.overLook(sw);CAM.yard(99,CV);
   P0.set(CV[0],CV[1],CV[2]).lerp(c1,e);P0.y+=Math.sin(e*Math.PI)*2.6;P0.x+=Math.sin(e*Math.PI)*2.2;L0.set(CV[3],CV[4],CV[5]).lerp(l1,ez(cl(t/5.2,0,1)));
   if(O.push){const u=ez(cl((performance.now()-O.push)/900,0,1))*.42;P0.lerp(PUSHC,u);L0.lerp(PUSHL,u);}
   h.camSet(P0,L0,mixn(CV[6],62,e));h.scaleAll(1+.3*e);}}];
const SPKI='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.2l4.3 3.6V5.9L7.2 9.5z"/><path d="M15.2 9.3a3.8 3.8 0 0 1 0 5.4M17.8 6.7a7.4 7.4 0 0 1 0 10.6"/></svg>';
const O=G.SC.opening={st:null,rs:null,i:-1,t:0,done:false,RAIN:.35,SH,CAM,FX,SND,GATE:8,
 /* สร้างเวทีห้อง + เวทีรถไฟ (อยู่ในโหลดแรกของผู้เล่นใหม่ — ใช้เฉพาะชุด lo ที่ฮับโหลดอยู่แล้ว) */
 async prepare(){if(O.st&&O.st.scene&&O.rs&&O.rs.scene)return O.st;if(O._pp)return O._pp;
  O._pp=(async()=>{const P3=K.P3,[veh,nat,bld,bld2]=await Promise.all([P3.load('veh','lo'),P3.load('nat','lo'),P3.load('bld','lo'),P3.load('bld2','lo')]);
   SND.reg();SND.jit(0);O.st=buildTrain({veh,nat,bld,bld2});O.rs=buildRoom(veh);
   const prev=K.st;K.st=O.rs;const kp=K.char(G.player||'kla',{x:-.5,z:.72,ry:Math.PI-.22,h:1.95,anim:'Idle_Neutral',t:1.2});K.st=prev;O.kid=await kp;
   O.warm();return O.st;})();
  try{return await O._pp;}finally{O._pp=null;}},
 /* หลังเล่นได้: สตรีมชุด hi ของรถไฟ/ฮับ + สัตว์ + ฉากไกล ระหว่างสองช็อตแรก (ฮับสลับ lo→hi ใต้ภาพละลาย ไม่เห็น pop) */
 warm(){const st=O.st,P3=K.P3;(G.app.ready||Promise.resolve()).then(()=>{if(!st.scene)return;const lv=P3.lv(),hi=lv<2?'hi':'lo',q=p=>p&&p.catch&&p.catch(()=>{});
   if(lv<2)P3.load('veh','hi',1).then(P=>{if(st.scene&&P3.lv()<2){st.setTrain(P);}}).catch(()=>{});
   if(lv<2){q(P3.load('bld','hi',1));q(P3.load('bld2','hi',1));}if(lv<1){q(P3.load('nat','hi',1));q(P3.load('prop','hi',1));}
   P3.zoo(hi,2).then(Z=>{if(!st.scene||st.zoo)return;st.zoo=Z;const im=P3.blobIM(st.scene,8),mk=(n,x,z,ry,s,clip,i,o)=>{const A=P3.animal(st.scene,Z,n,{st,x,y:hf(x,z),z,ry,s,clip,t:i*.7});if(A)P3.roam(A,Object.assign({home:[x,z],r:3,speed:.4,walkScale:.55,hf,graze:.75,seed:i+3,blob:{im,i,s:s*1.5},ok:(x,z)=>z<-6&&Math.hypot(x-55,z+16)>8.6},o));};
    mk('buffalo',50,-9.5,2.6,1,'Graze',0);mk('buffalo',58,-8,.4,.92,'Idle',1);mk('buffalo',45,-11,1.2,.7,'Walk',2,{ok:(x,z)=>Math.hypot(x-55,z+16)>8.6&&z<-4});mk('buffalo',-44,-6.5,2.9,1,'Graze',3,{ok:(x,z)=>z<-4.5&&z>-9});
    mk('hen',36,-5.4,1,1,'Graze',4,{r:1.6,speed:.3,ok:(x,z)=>z<-4});mk('rooster',33.5,-5.9,2,1,'Idle',5,{r:1.6,speed:.3,ok:(x,z)=>z<-4});mk('hen',31.6,-6.6,0,.9,'Graze',6,{r:1.4,speed:.3,ok:(x,z)=>z<-4});}).catch(()=>{});
   P3.load('far',hi,2).then(P=>{if(!st.scene)return;const r=K.rng(66),L=[],Hm=[];for(let i=0;i<14;i++){const x=-180+r()*360,z=-34-r()*40;if(hill(x,z)>.1)continue;L.push([x,hf(x,z),z,r()*6.28,.8+r()*.5]);}
    [[-140,-44],[110,-50],[150,-36],[-96,-58]].forEach(q=>Hm.push([q[0],hf(q[0],q[1]),q[1],r()*6.28,1.2]));P3.inst(st.scene,P,'far_grove',L,{far:1.6});P3.inst(st.scene,P,'far_hamlet',Hm,{far:1.6});if(K.r&&K.st===st)K.r.shadowMap.needsUpdate=true;}).catch(()=>{});
   q(P3.load('prop2',hi,2));});},
 async enter(p){O.replay=!!p.replay;O.i=-1;O.t=0;O.done=false;O.leave=false;O.push=0;O.sw=0;O.hold=false;O.capK=null;O.swv=0;O.gate=false;css();FX.clear();SND.reg();SND.jit(0);await O.prepare();await HC().ensure();
  const h=G.q&&+G.q('opt');O.RAIN=G.q&&G.q('oprain')!=null?+G.q('oprain'):.35;SND.reg();G.A.loop('music','music_opening');O.go(0);
  /* ยังไม่เคยแตะ (มือถือยังเล่นเสียงไม่ได้) และไม่ได้ปิดเสียง → จังหวะ "แตะเพื่อเริ่ม" บนภาพแรกของห้อง */
  if(!h&&!(G.A.info&&G.A.info().unlocked)&&G.S.snd()!='off')O.gateShow();if(h)O.seek(h);},
 /* ---- แตะเพื่อเริ่ม (P4b): ค้างภาพแรกจนแตะ (แตะ = ปลดล็อกเสียงในจังหวะเดียวกัน ดนตรีเริ่มพร้อมภาพ) · ไม่แตะ GATE วิ = เล่นต่อแบบเงียบ + ป้ายเล็ก ---- */
 gateShow(){O.gate=true;O.gateT=0;const el=$s();if(!el.querySelector('.op-gate'))el.insertAdjacentHTML('beforeend','<div class="op-gate"><div class="op-gin"><div class="op-gt">'+S('op.tap')+'</div><div class="op-rule2"></div><div class="op-gs">'+SPKI+S('op.tapSnd')+'</div></div></div>');
  requestAnimationFrame(()=>{const g=el.querySelector('.op-gate');if(g&&O.gate)g.classList.add('on');});
  if(!O._gl){O._gl=e=>{if(e.target&&e.target.closest&&e.target.closest('.op-skip'))return;O.gateGo(true);};document.addEventListener('pointerdown',O._gl,true);}},
 gateGo(tap){if(!O.gate)return;O.gate=false;O.gateOff(true);if(tap){try{G.A.unlock();}catch(e){}}else if(!G.A.info().unlocked)O.chipOn();},
 gateOff(fade){if(O._gl){document.removeEventListener('pointerdown',O._gl,true);O._gl=null;}const g=document.querySelector('#screen .op-gate');if(g){if(fade){g.classList.add('off');setTimeout(()=>g.remove(),600);}else g.remove();}},
 chipOn(){const el=$s();if(el.querySelector('.op-chip'))return;el.insertAdjacentHTML('beforeend','<div class="op-chip">'+SPKI+S('op.snd')+'</div>');O.chip=1;requestAnimationFrame(()=>{const c=el.querySelector('.op-chip');c&&c.classList.add('on');});},
 chipOff(){O.chip=0;const c=document.querySelector('#screen .op-chip');if(c){c.classList.remove('on');setTimeout(()=>c.remove(),650);}},
 /* ---- ลำดับช็อต ---- */
 go(i){O.i=i;O.t=0;O.evi=0;const sh=SH[i];O.ui();sh.begin();SND.cue(i);sh.frame(0,0,0);},
 frame(d,rd){if(O.done||O.i<0)return;rd=rd==null?d:rd;const sh=SH[O.i];
  if(O.gate){O.gateT+=rd;if(O.gateT>O.GATE)O.gateGo(false);}else if(!O.hold&&!O.sw)O.t+=rd;
  if(O.chip&&(O.chipT=(O.chipT||0)+rd)>.5){O.chipT=0;if(G.A.info().unlocked||O.i>=4)O.chipOff();}
  while(O.evi<sh.ev.length&&sh.ev[O.evi][0]<=O.t){try{sh.ev[O.evi][1]();}catch(e){console.warn('opening ev',e);}O.evi++;}
  sh.frame(sh.W(sh.dur?Math.min(O.t,sh.dur):O.t),rd,d);O.capTick(sh);
  if(sh.dur&&O.t>=sh.dur&&!O.sw&&!O.hold){
   if(sh.dis){O.sw=1;const i=O.i;afterRender(()=>{if(O.done||G.app.state!='opening'||O.i!==i){O.sw=0;return;}const ok=FX.snap();O.sw=0;O.go(i+1);if(ok)FX.fade(sh.dis,sh.wash);});}
   else O.go(O.i+1);}},
 /* ---- เวทีฮับในโหมดช็อต ---- */
 hubShot(){const h=HC(),H=HB();if(K.st!==h.st)K.use(h.st);if(h.view!='shot'||h.shotName!='p4'){h.shot('p4');h.rainF=O.RAIN;h._lf=null;}h.shotFn=null;h.rainForce=O.RAIN;K.cut.off();
  if(!O.hs&&H.train){const q=H.pol(66,H.RT),c=Math.sin(66*Math.PI/180),d=Math.cos(66*Math.PI/180);O.hs=steam(H.train,q[0]+c,2.5,q[1]+d,{n:26,v:[-c*.9+.2,2.7,-d*.9-.5],size:1.15,rate:.3,op:.5,seed:3});O.hs.visible=K.Q.fx();}
  if(O.hs)O.hs.userData.U.uPx.value=px();},
 hubCam(v){P0.set(v[0],v[1],v[2]);L0.set(v[3],v[4],v[5]);HC().camSet(P0,L0,v[6]);},
 hidePlayer(hide){const h=HC(),p=h.actors.player;if(!p)return;if(p.visible===!hide)return;p.visible=!hide;if(hide&&p.userData.blob!=null)K.setBlob(p.userData.blob,0,-60,0,.01,h.st);},
 pose(a,name){if(a&&a.userData.actName!==name)K.play(a,name,.25);},
 /* ---- UI: แถบหนัง/ตั๋วข้าม/คำบรรยายของ P2 (G.SCR.opening) · ไตเติลของ P4 ---- */
 ui(){const el=$s();if(!el.querySelector('.op-cap')){el.className='';el.innerHTML=G.SCR.opening(O.i+1,SH.length,'');const c=el.querySelector('.op-cap');c.classList.remove('fadein');c.style.opacity=0;O.capK=null;}
  el.querySelectorAll('.stp').forEach((s,k)=>s.classList.toggle('on',k<=O.i));},
 capTick(sh){const el=$s().querySelector('.op-cap');if(!el)return;let k=null;for(const c of sh.caps)if(O.t>=c[0]&&O.t<c[1])k=c;
  if(k===O.capK)return;const now=performance.now();if(O.capK&&el.style.opacity!=='0'&&!O.hold){el.style.opacity=0;O.capT=now;O.capK=undefined;return;}
  if(O.capK===undefined&&now-O.capT<380&&!O.hold)return;O.capK=k;if(!k){el.style.opacity=0;return;}
  const who=k[3]=='kid'?G.T('kid.'+((G.kids&&G.kids[0])||'keng')):k[3]=='me'?G.T('kid.'+(G.player||'kla')):k[3]?S(k[3]):'';el.innerHTML=(who?'<small>'+who+'</small>':'')+S(k[2]);el.style.opacity=1;},
 titleUI(step){const el=$s();if(!el.querySelector('.op-cap'))O.ui();
  if(step>=0)el.classList.add('op-full');
  if(step>=1&&!el.querySelector('.op-ttl')){const en=G.lang&&G.lang()=='en';el.insertAdjacentHTML('beforeend','<div class="op-shade"></div><div class="op-shadeb"></div><div class="op-ttl'+(en?' en':'')+'"><div class="op-ep">'+G.T('ep1b')+'</div><div class="op-words"><span class="title">'+S('op.t1')+'</span><span class="title b">'+S('op.t2')+'</span></div><div class="op-rule"></div><div class="sub">'+S('op.sub')+'</div></div>'+
    '<div class="op-start">'+tk(S('op.start'),'train','',S('op.startNo'),'op-start')+'</div>');void el.offsetWidth;el.classList.add('op-on');}
  if(step>=2)el.classList.add('op-go');},
 /* ---- จบ ---- */
 /* กด "เริ่มเล่น": ไม่มีม่าน — ผู้เล่นเก่ากล้องอยู่ที่มุมภาพรวมของฮับแล้ว · ผู้เล่นใหม่โฉบลงสถานีแล้วละลายเข้าหน้าสร้างตัว */
 async start(){if(O.done||O.leave)return;O.leave=true;SND.end();G.A.sfx('sfx_stamp');G.A.buzz(12);$s().classList.add('op-out');const done=G.S.hub().profile.done&&!(G.acct.needName&&G.acct.needName());
  if(!done){O.push=performance.now();G.A.sfx('sfx_whistle');}
  await new Promise(r=>setTimeout(r,done?520:860));if(O.done)return;
  if(!done)await new Promise(r=>afterRender(()=>{FX.snap();r();}));
  O.done=true;G.S.patchHub(h=>{h.seenOpening=1;});const ok=await G.go(done?'hub':'create',{curtain:false,welcome:done&&!O.replay});
  if(!done){if(ok)FX.fade(1.0,.3);else FX.clear();}},
 async finish(){if(O.done)return;O.done=true;O.leave=true;FX.clear();G.S.patchHub(h=>{h.seenOpening=1;});const done=G.S.hub().profile.done&&!(G.acct.needName&&G.acct.needName());
  await G.go(done?'hub':'create');},
 /* คืนฮับให้ P1: ปล่อยรถไฟ/ฝนกลับตารางของฮับ · ล้างฝนของช็อตชานชาลาทันที (กดข้ามกลางฝน → ฮับ/หน้าสร้างตัวไม่มีฝนค้าง แสงกลับค่าเวที) */
 exit(){const h=HC();if(h){O.hidePlayer(false);h.rainForce=null;h.trainHold=null;h.shotFn=null;if(h.rainF){h.rainF=0;h._lf=null;}}G.A.rain(0);G.A.stop('amb');
  /* เสียงของฉากเปิดหยุดนุ่มนวล: ดนตรี/บรรยากาศ = เฟดของ G.A · เสียงพูด/เอฟเฟกต์ที่ค้าง = เฟด 0.1 วิ · ทิ้งบัฟเฟอร์ที่เรนเดอร์ไว้ */
  G.A.stop('music');SND.hush();SND.reset();O.gateOff();O.chipOff();O.gate=false;
  if(O.hs){if(O.hs.parent)O.hs.parent.remove(O.hs);O.hs.geometry.dispose();O.hs.material.dispose();O.hs=null;}
  [O.st,O.rs].forEach(s=>{if(s&&s.scene)K.dispose(s);});O.st=O.rs=null;O.kid=null;O.i=-1;
  const el=$s();if(el)el.className='';},
 act(k){if(k=='skip'){O.finish();return true;}if(k=='op-start'){O.start();return true;}return false;},
 tap(){},
 /* ถ่ายภาพทดสอบ (รุ่น -dev): ไปที่วินาที T ของทั้งเรื่อง · hold = หยุดเวลาไว้ */
 seek(T0,hold){O.done=false;O.leave=false;O.push=0;O.sw=0;O.swv=0;FX.clear();O.gate=false;O.gateOff();O.chipOff();let i=0,a=0;while(i<SH.length-1&&T0>=a+SH[i].dur){a+=SH[i].dur;i++;}
  const el=$s();el.className='';el.innerHTML='';for(let k=(i>=2?2:i);k<=i;k++){O.hold=true;O.go(k);}O.t=T0-a;O.hold=!!hold;const sh=SH[i];
  while(O.evi<sh.ev.length&&sh.ev[O.evi][0]<=O.t){try{sh.ev[O.evi][1]();}catch(e){}O.evi++;}sh.frame(sh.W(sh.dur?Math.min(O.t,sh.dur):O.t),0,0);O.capK=null;O.capTick(sh);return {i,t:O.t};}};
/* เส้นทางกล้องในฮับ (พิกัดโลกของฮับ: สถานี z≈-10 · ลานลูกแก้ว (.3,2.9)) */
(function(){const H=window.HUB,pl=(a,r,y)=>{const q=H.pol(a,r);return [q[0],y,q[1]];};
 CAM.platform=trk([[0,1.95,1.22,-1.2,-.5,2.1,-7.4,62],[3.6,1.95,1.26,-1.8,.9,2.3,-7.8,60],[5.6,1.7,1.3,-2.3,1.6,2.2,-8,56],[11,1.5,1.47,-3.2,1.52,1.7,-8.05,50]]);
 CAM.yard=trk([[0,1.5,1.47,-3.2,1.52,1.7,-8.05,50],[2.2,1.25,1.6,-.6,.9,1.6,-6.5,52],[4.0,.6,1.6,3.0,.4,1.5,-3,56],[5.6,-.2,1.5,6.2,.3,1.4,0,58],[9.4,-.9,1.45,7.9,.3,1.35,2.0,58]]);})();
})();
