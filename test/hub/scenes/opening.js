/* ฉากเปิดเรื่อง "ปิดเทอม กลับบ้านยาย" (P4) — หนัง 3D กล้องภาพยนตร์ ~48 วิ + หน้าไตเติล · กดข้ามได้ตลอด (ตั๋ว "ข้าม" มุมขวาบน)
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
 'op.sub':['ชุมทางสี่ภาค','The Four-Region Junction'],'op.start':['เริ่มเล่น','Start'],'op.startNo':['ตอนที่ 1 · เที่ยวแรก','Episode 1 · first trip']};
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
 '@media (orientation:landscape) and (max-height:520px){.op-ttl{top:calc(5% + env(safe-area-inset-top))}.op-ttl .op-words{max-width:none}.op-start{bottom:calc(7% + env(safe-area-inset-bottom))}.op-rule{margin-top:4px}.op-ttl .sub{margin-top:4px}}';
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

/* ================= ผู้กำกับ ================= */
const HC=()=>G.SC.hub,HB=()=>window.HUB;
/* เส้นทางกล้องแต่ละช็อต (ช็อตรถไฟ: x สัมพัทธ์กับหัวรถจักร) */
const CAM={
 room:trk([[0,.4,2.0,5.9,.05,1.72,0,56],[4.6,.15,1.86,3.9,0,1.76,0,52],[7.3,.5,1.6,2.2,.55,1.32,0,46],[8.6,.83,1.3,.98,.85,1.15,.08,40]]),
 train:trk([[0,13,1.9,9.6,2,2.3,0,50],[4.2,5,3.0,11.5,-5.5,1.8,0,50],[7.5,-1,6.5,13.5,3,1.6,-5,48],[10.5,-9,11,15,7,1.2,-4,50],[13,-14,16,17,6,1,-3,52]])};
const TX0=-66,TV=9.4;
/* ชานชาลา: ยายยืนที่มุม YA° · รถไฟจอดเยื้อง TH เรเดียน (หัวรถไม่บังยาย) · tickRot = ตารางรถไฟของฮับ (hub.js tickTrain) ใช้ผสมกลับก่อนส่งต่อให้ฮับ */
const PY=[2.0,5.2],YA=76,TH=.545,tickRot=t=>{const c=t%60;return c<20?0:-Math.PI*2*ez((c-20)/40);};
const SH=[
 {k:'room',dur:8.6,dis:1.5,wash:.34,caps:[[1.1,7.4,'op.c1']],
  begin(){K.use(O.rs);K.cut.off();G.A.loop('amb','amb_night');},
  ev:[[4.9,()=>O.kid&&K.once(O.kid,'Scratch_Head','Idle_Neutral')]],
  frame(t){camSet(O.rs.cam,CAM.room(t,CV));}},
 {k:'train',dur:13,dis:1.4,wash:.5,caps:[[1.6,10.8,'op.c2']],
  begin(){K.use(O.st);K.cut.off();G.A.loop('amb',G.A.AMB&&G.A.AMB.amb_train?'amb_train':'amb_day');},
  ev:[[.5,()=>G.A.sfx('sfx_whistle')],[7.6,()=>G.A.sfx('sfx_whistle')]],
  frame(t){const st=O.st,X=TX0+TV*t,tr=st.train;tr.position.set(X,.5+Math.sin(t*9.2)*.012,0);
   st.tg.userData.cars.forEach((c,i)=>{c.rotation.x=Math.sin(t*5.3+i*1.7)*.012;c.position.y=Math.abs(Math.sin(t*7.4+i*2.1))*.018;});
   const p=px();st.steam.userData.U.uPx.value=p;st.steam2.userData.U.uPx.value=p;camSet(st.cam,CAM.train(t,CV),X);}},
 {k:'platform',dur:11,caps:[[5.6,10.6,'op.c3','op.yai']],
  begin(){O.hubShot();const h=HC(),A=h.actors,H=HB(),yp=H.pol(YA,9.5),to=H.pol(YA+16,9.3);G.A.loop('amb','amb_day');
   h.place(A.yai,yp[0],yp[1],Math.atan2(to[0]-yp[0]+.9,to[1]-yp[1]+2.2),'Wave',.34);h.placeKids();O.hidePlayer(true);},
  ev:[[.4,()=>G.A.sfx('sfx_whistle')],[4.9,()=>G.A.sfx('sfx_bell')],[6.4,()=>{const y=HC().actors.yai;y&&K.once(y,'Beckon','Wave');}]],
  frame(t,rd,d){const h=HC(),H=HB(),A=h.actors;h.trainHold=TH+1.25*Math.pow(1-ss(0,5.0,t),1.7);h.rainForce=O.RAIN*(1-ss(8.5,11,t)*.5);
   /* หลานลงรถไฟ เดินไปหายาย */
   const p=A.player;if(p){const a=H.pol(YA+22.5,9.15),b=H.pol(YA+7,9.35),f=ss(4.7,8.2,t);if(t>=4.7){O.hidePlayer(false);const x=mixn(a[0],b[0],f),z=mixn(a[1],b[1],f);p.position.set(x,.34,z);p.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1])-.55*ss(7.9,9.2,t);K.setBlob(p.userData.blob,x,.34,z,p.userData.h*.55,h.st);O.pose(p,f<1?'Walk':'Idle');}}
   h.frame(d,rd);O.hubCam(CAM.platform(t,CV));}},
 {k:'yard',dur:9.4,caps:[[5.6,9.1,'op.c4','kid']],
  begin(){O.hubShot();O.hidePlayer(false);},
  ev:[[3.6,()=>{const a=HC().actors.kidA;if(a){K.once(a,'Squat_Flick','Squat_Aim');G.A.sfx('sfx_tok');}}],[5.4,()=>{const A=HC().actors;A.kidB&&K.play(A.kidB,'Wave',.3);A.kidA&&K.once(A.kidA,'Squat_Up','Wave');}],[7.2,()=>{const p=HC().actors.player;p&&p.position.z>0&&K.once(p,'Scratch_Head','Idle');}]],
  frame(t,rd,d){const h=HC(),A=h.actors;h.rainForce=O.RAIN*.5*(1-ss(0,2.6,t));h.trainHold=mixn(TH,tickRot(h.st.t),ss(1.0,6.6,t));
   /* หลานมายืนขอบลาน (ย้ายตอนอยู่หลังกล้อง) · เด็ก ๆ หันมาหา */
   const p=A.player;if(p&&t>=4.2&&(p.position.z<0||O.hold)){h.place(p,PY[0],PY[1],Math.atan2(.3-PY[0],2.9-PY[1]),'Idle');}
   const tf=ss(5.0,6.0,t);[['kidA',2.2],['kidB',-1.9]].forEach(q=>{const a=A[q[0]];if(a){const to=Math.atan2(.9-a.position.x,6.6-a.position.z);let dr=((to-q[1]+Math.PI*3)%(Math.PI*2))-Math.PI;a.rotation.y=q[1]+dr*tf;}});
   h.frame(d,rd);O.hubCam(CAM.yard(t,CV));}},
 {k:'title',dur:null,caps:[],
  begin(){O.hubShot();const h=HC();h.rainForce=0;O.hidePlayer(false);O.swv=0;},
  ev:[[.1,()=>{O.titleUI(0);const h=HC(),p=h.actors.player;p&&h.place(p,PY[0],PY[1],.4,'Wave');}],[2.7,()=>{O.titleUI(1);G.A.sfx('sfx_wood');}],[5.6,()=>{O.titleUI(2);G.A.sfx('sfx_bell');}]],
  frame(t,rd,d){const h=HC();h.trainHold=tickRot(h.st.t);h.frame(d,rd);
   /* ถอยขึ้นจากลาน → มุมภาพรวมของฮับ (ตรงกับ hub.enter พอดี) แล้วแกว่งช้า ๆ ระหว่างรอ */
   const e=ez(cl(t/6.4,0,1));O.swv+=((O.leave?0:Math.sin(Math.max(0,t-6.4)*.16)*2.4*ss(6.4,10,t))-O.swv)*Math.min(1,rd*7);const sw=O.swv,c1=h.overCam(sw),l1=h.overLook(sw);CAM.yard(99,CV);
   P0.set(CV[0],CV[1],CV[2]).lerp(c1,e);P0.y+=Math.sin(e*Math.PI)*2.6;P0.x+=Math.sin(e*Math.PI)*2.2;L0.set(CV[3],CV[4],CV[5]).lerp(l1,ez(cl(t/5.2,0,1)));
   if(O.push){const u=ez(cl((performance.now()-O.push)/900,0,1))*.42;P0.lerp(PUSHC,u);L0.lerp(PUSHL,u);}
   h.camSet(P0,L0,mixn(CV[6],62,e));h.scaleAll(1+.3*e);}}];
const O=G.SC.opening={st:null,rs:null,i:-1,t:0,done:false,RAIN:.35,SH,CAM,FX,
 /* สร้างเวทีห้อง + เวทีรถไฟ (อยู่ในโหลดแรกของผู้เล่นใหม่ — ใช้เฉพาะชุด lo ที่ฮับโหลดอยู่แล้ว) */
 async prepare(){if(O.st&&O.st.scene&&O.rs&&O.rs.scene)return O.st;if(O._pp)return O._pp;
  O._pp=(async()=>{const P3=K.P3,[veh,nat,bld,bld2]=await Promise.all([P3.load('veh','lo'),P3.load('nat','lo'),P3.load('bld','lo'),P3.load('bld2','lo')]);
   O.st=buildTrain({veh,nat,bld,bld2});O.rs=buildRoom(veh);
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
 async enter(p){O.replay=!!p.replay;O.i=-1;O.t=0;O.done=false;O.leave=false;O.push=0;O.sw=0;O.hold=false;O.capK=null;O.swv=0;css();FX.clear();await O.prepare();await HC().ensure();
  const h=G.q&&+G.q('opt');O.RAIN=G.q&&G.q('oprain')!=null?+G.q('oprain'):.35;G.A.loop('music','music_opening');O.go(0);if(h)O.seek(h);},
 /* ---- ลำดับช็อต ---- */
 go(i){O.i=i;O.t=0;O.evi=0;const sh=SH[i];O.ui();sh.begin();sh.frame(0,0,0);},
 frame(d,rd){if(O.done||O.i<0)return;rd=rd==null?d:rd;const sh=SH[O.i];if(!O.hold&&!O.sw)O.t+=rd;
  while(O.evi<sh.ev.length&&sh.ev[O.evi][0]<=O.t){try{sh.ev[O.evi][1]();}catch(e){console.warn('opening ev',e);}O.evi++;}
  sh.frame(sh.dur?Math.min(O.t,sh.dur):O.t,rd,d);O.capTick(sh);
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
  const who=k[3]=='kid'?G.T('kid.'+((G.kids&&G.kids[0])||'keng')):k[3]?S(k[3]):'';el.innerHTML=(who?'<small>'+who+'</small>':'')+S(k[2]);el.style.opacity=1;},
 titleUI(step){const el=$s();if(!el.querySelector('.op-cap'))O.ui();
  if(step>=0)el.classList.add('op-full');
  if(step>=1&&!el.querySelector('.op-ttl')){const en=G.lang&&G.lang()=='en';el.insertAdjacentHTML('beforeend','<div class="op-shade"></div><div class="op-shadeb"></div><div class="op-ttl'+(en?' en':'')+'"><div class="op-ep">'+G.T('ep1b')+'</div><div class="op-words"><span class="title">'+S('op.t1')+'</span><span class="title b">'+S('op.t2')+'</span></div><div class="op-rule"></div><div class="sub">'+S('op.sub')+'</div></div>'+
    '<div class="op-start">'+tk(S('op.start'),'train','',S('op.startNo'),'op-start')+'</div>');void el.offsetWidth;el.classList.add('op-on');}
  if(step>=2)el.classList.add('op-go');},
 /* ---- จบ ---- */
 /* กด "เริ่มเล่น": ไม่มีม่าน — ผู้เล่นเก่ากล้องอยู่ที่มุมภาพรวมของฮับแล้ว · ผู้เล่นใหม่โฉบลงสถานีแล้วละลายเข้าหน้าสร้างตัว */
 async start(){if(O.done||O.leave)return;O.leave=true;G.A.sfx('sfx_stamp');G.A.buzz(12);$s().classList.add('op-out');const done=G.S.hub().profile.done&&!(G.acct.needName&&G.acct.needName());
  if(!done){O.push=performance.now();G.A.sfx('sfx_whistle');}
  await new Promise(r=>setTimeout(r,done?520:860));if(O.done)return;
  if(!done)await new Promise(r=>afterRender(()=>{FX.snap();r();}));
  O.done=true;G.S.patchHub(h=>{h.seenOpening=1;});const ok=await G.go(done?'hub':'create',{curtain:false,welcome:done&&!O.replay});
  if(!done){if(ok)FX.fade(1.0,.3);else FX.clear();}},
 async finish(){if(O.done)return;O.done=true;O.leave=true;FX.clear();G.S.patchHub(h=>{h.seenOpening=1;});const done=G.S.hub().profile.done&&!(G.acct.needName&&G.acct.needName());
  await G.go(done?'hub':'create');},
 /* คืนฮับให้ P1: ปล่อยรถไฟ/ฝนกลับตารางของฮับ · ล้างฝนของช็อตชานชาลาทันที (กดข้ามกลางฝน → ฮับ/หน้าสร้างตัวไม่มีฝนค้าง แสงกลับค่าเวที) */
 exit(){const h=HC();if(h){O.hidePlayer(false);h.rainForce=null;h.trainHold=null;h.shotFn=null;if(h.rainF){h.rainF=0;h._lf=null;}}G.A.rain(0);G.A.stop('amb');
  if(O.hs){if(O.hs.parent)O.hs.parent.remove(O.hs);O.hs.geometry.dispose();O.hs.material.dispose();O.hs=null;}
  [O.st,O.rs].forEach(s=>{if(s&&s.scene)K.dispose(s);});O.st=O.rs=null;O.kid=null;O.i=-1;
  const el=$s();if(el)el.className='';},
 act(k){if(k=='skip'){O.finish();return true;}if(k=='op-start'){O.start();return true;}return false;},
 tap(){},
 /* ถ่ายภาพทดสอบ (รุ่น -dev): ไปที่วินาที T ของทั้งเรื่อง · hold = หยุดเวลาไว้ */
 seek(T0,hold){O.done=false;O.leave=false;O.push=0;O.sw=0;O.swv=0;FX.clear();let i=0,a=0;while(i<SH.length-1&&T0>=a+SH[i].dur){a+=SH[i].dur;i++;}
  const el=$s();el.className='';el.innerHTML='';for(let k=(i>=2?2:i);k<=i;k++){O.hold=true;O.go(k);}O.t=T0-a;O.hold=!!hold;const sh=SH[i];
  while(O.evi<sh.ev.length&&sh.ev[O.evi][0]<=O.t){try{sh.ev[O.evi][1]();}catch(e){}O.evi++;}sh.frame(sh.dur?Math.min(O.t,sh.dur):O.t,0,0);O.capK=null;O.capTick(sh);return {i,t:O.t};}};
/* เส้นทางกล้องในฮับ (พิกัดโลกของฮับ: สถานี z≈-10 · ลานลูกแก้ว (.3,2.9)) */
(function(){const H=window.HUB,pl=(a,r,y)=>{const q=H.pol(a,r);return [q[0],y,q[1]];};
 CAM.platform=trk([[0,1.95,1.22,-1.2,-.5,2.1,-7.4,62],[3.6,1.95,1.26,-1.8,.9,2.3,-7.8,60],[5.6,1.7,1.3,-2.3,1.6,2.2,-8,56],[11,1.5,1.47,-3.2,1.52,1.7,-8.05,50]]);
 CAM.yard=trk([[0,1.5,1.47,-3.2,1.52,1.7,-8.05,50],[2.2,1.25,1.6,-.6,.9,1.6,-6.5,52],[4.0,.6,1.6,3.0,.4,1.5,-3,56],[5.6,-.2,1.5,6.2,.3,1.4,0,58],[9.4,-.9,1.45,7.9,.3,1.35,2.0,58]]);})();
})();
