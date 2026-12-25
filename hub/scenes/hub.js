/* ฉากฮับ "ชุมทางสี่ภาค" (P1 คุมพฤติกรรม · ตัวสร้างโมเดลอยู่ใน hub_build.js = P3)
   ภาพรวม: ปัดเพื่อหมุนชุมทาง หยุดแบบสปริงที่แฉก (ทุก 90°) · แตะธงย่าน → กล้องเครนลงมาอยู่หลังตัวละคร → แตะพื้นเพื่อเดิน
   อากาศ: แยกภาค (ใต้ฝน · เหนือหมอก · อีสานฝุ่นแดง · กลางใบไม้ปลิว) + "ฝนทั้งเมือง" วันละ 1–2 ช่วงตามเวลาจริงของเครื่อง
   กลางวัน/กลางคืน: ตามนาฬิกาเครื่อง (06:00–17:59 = กลางวัน) · ทดสอบ: ?t=day|night · ?rain=1
   งบ: ≤120 draw call (วัดจริงใน tests/run_h1.py) · ตัวละครเต็ม ≤6 · เงาเรนเดอร์ครั้งเดียว (ของที่ขยับใช้เงาวงกลม)
   COLL (4 ธ.ค.): เดินด้วย K.NAV (engine/collide.js) — ชนอาคาร/ต้นไม้/รั้ว/ของ + เดินอ้อม + ปลายทางในสิ่งกีดขวาง = จุดใกล้สุด · ตัวละครอื่น = วงชนยืนนิ่ง · ขอบ r≤18.5 + น้ำ (H.h<-.22) */
(function(){
const T=THREE,G=window.G,H=window.HUB,M3RM=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):null;
const ZN={north:'ย่านเหนือ',isan:'ย่านอีสาน',central:'ย่านกลาง',south:'ย่านใต้'},ZS={north:'ร้านผ้า แต่งตัว',isan:'ทางไปบ้านยาย',central:'ตลาดริมคลอง',south:'จอหนัง มินิเกม'};
const TG=[0,.2,1.2],OVR={cam:SCcamAt(0,38,37,TG),pitch:31.5,fov:62};   /* MAP3b (เจ้าของ 9 ธ.ค.): ภาพรวม = ผังชิดแบบเดิม → กล้องกลับระยะเดิม (37 ม. เงย 38°) · ผังกว้างใช้ตอนเดินเท่านั้น (K.MAP3.W) */
/* ภาพรวมแยกตามมุมหมุน (P1 รอบ 2): el = มุมเงยของกล้องจากลาน · dist = ระยะ · pitch = ก้มของสายตา · cr/ce = กรวยจางของที่บังลาน (รัศมีที่ลาน / ส่วนของเส้นที่จาง)
   หมุนระหว่างแฉก = ผสมเชิงเส้นของสองแฉกข้างเคียง */
/*  0° เดิม (เห็นขอบฟ้า) · 90/180/270° เงยขึ้น 8–9° → ต้นไม้/สถานีหน้ากล้องเลื่อนลงใต้ลาน (เทียบภาพ shots_p1r2/sheet_*_hub.png) */
const OVY=[{el:38,dist:37,pitch:31.5,cr:8.5,ce:.8},{el:46,dist:36,pitch:38.5,cr:9,ce:.8},{el:47,dist:36,pitch:39,cr:9,ce:.8},{el:46,dist:36,pitch:38.5,cr:9,ce:.8}];
const ovAt=yaw=>{const a=((yaw%360)+360)%360/90,i=Math.floor(a)%4,j=(i+1)%4,f=a-Math.floor(a),A=OVY[i],B=OVY[j],o={};for(const k in A)o[k]=A[k]+(B[k]-A[k])*f;return o;};
/* กล้องเครนตามย่าน (P1 รอบ 2 จากข้อเสนอ P3b): back = ถอยเข้าหาลาน · side = เบี่ยงตามแนวราง · h = สูง · ahead/lookH = จุดมองหน้าตัวละคร · fov
   มุมก้ม ~21° เห็นเรือนทั้งหลังถึงสันหลังคา · ของที่บังระหว่างกล้องกับตัวละคร/ชิดกล้องจางด้วย K.cut
   ตัวละครอยู่ ~70% ของความสูงจอ (เท้าพ้นแถบปุ่มล่าง) · สันหลังคาอยู่ใต้แถบบน (จอ 390x844 · shots_p1r2/sheet_e5.png แบบ A)
   (CR เริ่มจากข้อเสนอ P3b: สูง 3.9 ถอย 3.7 เบี่ยง 1.3 มอง P+out×4.2 สูง 1.9 → ถอย/สูงขึ้นเล็กน้อย + ก้มอีก ~6° ให้พ้น HUD) */
const CR={def:{back:5.0,side:1.2,h:4.4,ahead:3.6,lookH:1.1,fov:60},isan:{turn:10},north:{turn:12,back:5.4,lookH:2.1},central:{turn:28},south:{turn:10},
 marble:{back:5.4,side:.6,h:3.1,ahead:2.6,lookH:.9,fov:52}};
function SCcamAt(yaw,pitch,dist,tg){const y=yaw*Math.PI/180,p=pitch*Math.PI/180;return [tg[0]+Math.sin(y)*Math.cos(p)*dist,tg[1]+Math.sin(p)*dist,tg[2]+Math.cos(y)*Math.cos(p)*dist];}
/* แสงต่อช่วงเวลา · กลางวัน = ค่าของ P3b (เดิม H.LOOK.day ใน hub_build.js — ย้ายเข้าเวทีแล้ว: หมอกบาง ฟ้าคราม แดดขาวอุ่น เงามีสีฟ้า) */
const LIGHT={
 day:{exp:.95,fog:0xc4d9e8,fogD:.0026,top:0x3a80d0,hor:0xdcebf2,skyPow:.62,sun:[.9,.42,.2],sunCol:0xffe6c0,sunGlow:0xffd9a0,sunI:2.6,hemi:.336,hemiTop:0xdde8f6,hemiBot:0x9a8660,lowPuff:.3},
 rain:{exp:1.0,fog:0xaaa6a4,fogD:.0085,top:0x5c667c,hor:0xcdbcac,sun:[.8,.6,.3],sunCol:0xe8cfb0,sunGlow:0xd8c0a0,sunI:1.25,hemi:.55,hemiTop:0xb0bcd4,hemiBot:0x6a5446},
 night:{exp:1.18,fog:0x23284a,fogD:.0052,top:0x0b1736,hor:0x3a3a62,sun:[-.35,.72,-.4],sunCol:0xaebcdc,sunGlow:0x9aa8d0,sunI:.75,hemi:.5,hemiTop:0x2b3454,hemiBot:0x241a12}};
const clouds=(p,n,hex,op,y0,seed)=>{const r=K.rng(seed||3);for(let i=0;i<n;i++){const a=r()*6.28,d=150+r()*60;K.puff(p,Math.cos(a)*d,y0+r()*50,-Math.abs(Math.sin(a)*d)-20,70+r()*60,22+r()*16,hex,op*(.6+r()*.4),false,.5);}};
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const V3=(a)=>new T.Vector3(a[0],a[1],a[2]);
/* ฝนทั้งเมือง: วันละ 1–2 ช่วง ช่วงละ 12 นาที สุ่มจากวันที่ (ทุกเครื่องตรงกันในวันเดียวกัน) */
const rainWindows=d=>{const r=K.rng(d.getFullYear()*372+d.getMonth()*31+d.getDate()+11);r();const w=[],s1=13*60+Math.floor(r()*180);w.push([s1,s1+12]);if(r()>.45){const s2=18*60+30+Math.floor(r()*150);w.push([s2,s2+12]);}return w;};
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()+d.getSeconds()/60;};
/* กลุ่มที่จางได้เมื่อบังกล้อง (K.cut) — สิ่งก่อสร้าง/ต้นไม้/ของ · ไม่รวมพื้น (base) ฉากไกล (far) ราง (track) */
/* กลุ่มที่จางเมื่อบังกล้อง (K.cut.scan เดินลูกทุกชั้น) · p3c = ของ P3c (ลูก p3cs/p3cd/p3i:*) · p3old/p3oldd = ตัวแทนเฟรมแรกก่อน p3c สตรีมเสร็จ · p3cf (ฉากไกล) ไม่จางโดยตั้งใจ — h1/p3d/CUTG_TODO.md */
const CUTG=['center','isan','north','central','south','detail','p3','p3s','p3d','p3t','p3c','p3old','p3oldd'];
const HC=G.SC.hub={st:null,mode:null,actors:{},view:'over',OVY,CR,   /* OVY/CR เปิดไว้ให้เครื่องมือจูนภาพ (shots_p1r2/exp.py) */
 timeMode(){const q=G.q('t');if(q=='day'||q=='night')return q;const h=new Date().getHours();return h>=6&&h<18?'day':'night';},
 cityRain(){if(G.q('rain')=='1')return {on:true,left:12};if(G.q('rain')=='0')return {on:false};const m=nowMin();for(const w of rainWindows(new Date()))if(m>=w[0]&&m<w[1])return {on:true,left:Math.ceil(w[1]-m)};return {on:false};},
 /* สร้างครั้งเดียว (เก็บไว้ตลอด) · เปลี่ยนช่วงเวลา = สร้างใหม่ */
 async ensure(){const mode=HC.timeMode();if(HC.st&&HC.mode==mode&&HC.st.scene)return HC.st;
  await G.L.script('engine/cam3.js').catch(e=>console.warn('cam3',e));   /* CAM3: มุมกล้อง 3 แบบตอนเดิน (K.CAM3) */
  await G.L.script('engine/collide.js').catch(e=>console.warn('coll',e));   /* COLL: ต้องมาก่อน H.build (ห่อ K.P3.put/inst เพื่อจดของที่วาง) */
  HC.ready=false;if(HC.st){K.dispose(HC.st);HC.st=null;HC.actors={};}
  HC._modeChanged=!!HC.mode&&HC.mode!==mode;HC._bt=null;HC._tc=null;   /* HATBUG r3: เปลี่ยนช่วงเวลา = ลุงตีระฆังเมื่อเข้าฉาก · วงจรงานใหม่ตามช่วง */
  HC.mode=mode;const L=LIGHT[mode];const cp=HC.overCam(0),lk=HC.overLook(0);
  const st=K.stage(Object.assign({name:'hub',night:mode=='night',wet:false,shC:[0,0,0],shS:37,t0:7,cam:cp.toArray(),look:[lk.x,lk.y,lk.z],fov:OVR.fov},L));HC.st=st;
  /* สีฟ้า/หมอกของฝนคำนวณครั้งเดียว (rainTick เขียนเฉพาะตอนความแรงฝนเปลี่ยน) */
  const R0=LIGHT.rain;HC.rc={top0:K.col(L.top,0),hor0:K.col(L.hor,0),top1:K.col(R0.top,0),hor1:K.col(R0.hor,0),fog1:K.col(R0.fog,0)};
  await H.build({mode});
  const s=st.scene,SP=H.zp('south',H.pol(315,13)),IP=H.zp('isan',H.pol(45,13)),CP=H.zp('central',H.pol(225,12));   /* MAP3: อากาศประจำภาคตามย่านที่เลื่อน */
  const sk=new T.Group();sk.name='sky';s.add(sk);
  clouds(sk,14,mode=='night'?0x2a3050:0xf4e2cc,mode=='night'?.35:.7,40,4);
  if(mode=='day'){const SF=H.zp('south',H.pol(310,17));for(let i=0;i<6;i++)K.puff(sk,SF[0]+(i-2.5)*3.4,11.5+(i%2)*1.4,SF[1]+(i%3)*1.5,12,4.5,0x6d7484,.78);
   for(let i=0;i<16;i++){const q=H.zp('north',H.pol(104+i*4.5,19+(i%4)*3.2));K.puff(sk,q[0],1.6+(i%3)*1.6,q[1],16,4.2,0xfbf6ee,.72*(L.lowPuff||1));}
   const IG=H.zp('isan',H.pol(45,16));K.glow(sk,IG[0],4,IG[1],26,0xffc070,.32);K.glow(sk,IG[0],2,IG[1],14,0xffd890,.25);}
  else{const SF=H.zp('south',H.pol(310,17));for(let i=0;i<5;i++)K.puff(sk,SF[0]+(i-2)*3.6,11.5+(i%2)*1.4,SF[1]+(i%3)*1.5,12,4.5,0x2a3046,.7);}
  K.bake(sk);
  /* ฝนประจำภาคใต้ (ตกเสมอ) + ฝนทั้งเมือง (uAll เปลี่ยนตามเวลา) = LineSegments อย่างละ 1 draw */
  HC.rainS=K.rain2(mode=='night'?900:1500,[SP[0]+1,7,SP[1]+1],[15,14,15],-.22,{local:true,all:1,op:mode=='night'?.35:.8,col:0xb4c2d2});
  HC.rainC=K.rain2(3000,[0,9,2],[74,20,74],-.22,{local:false,all:0,op:.5});HC.rainC.visible=false;HC.rainF=0;
  if(mode!='night')K.motes(140,[IP[0],.2,IP[1]],[12,2.6,12],{col:0xc8743e,size:.26,amp:1.6,blink:0,normal:true,op:.7,drift:[1.4,.2,0],seed:5});
  if(mode=='day')K.motes(26,[CP[0],.6,CP[1]],[10,3,10],{col:0x7f8f3a,size:.14,amp:2.2,blink:0,normal:true,op:.9,drift:[2.2,.5,.6],seed:8});
  if(mode=='night'){K.stars(220);K.motes(46,[0,.6,1],[22,2.6,22],{col:0xe8ff8a,size:.3,amp:.6});const p0=H.pol(337,9.6),p=H.mv(p0[0]*.85,p0[1]*.85),L2=K.plight(0xffc070,2,10);L2.position.set(p[0],1.8,p[1]);s.add(L2);}
  K.birds(-8,16,-20,7);
  H.train.traverse(m=>{if(m.isMesh)m.castShadow=false;});           /* รถไฟขยับ → ไม่ทำเงาบนแผนที่เงาที่เรนเดอร์ครั้งเดียว */
  /* ป้ายปลายทางเดิน */
  HC.mark=new T.Mesh(new T.RingGeometry(.35,.5,28),new T.MeshBasicMaterial({color:K.col(0xffe6a8,0),transparent:true,opacity:.9,depthWrite:false}));HC.mark.rotation.x=-Math.PI/2;HC.mark.visible=false;s.add(HC.mark);
  st.ticks.push(HC.tickTrain);
  /* ตัวละคร (≤6 เต็ม): ผู้เล่น ยาย เด็ก 2 · ผู้ใหญ่ 2 ตัวสตรีมเข้าทีหลัง */
  if(G.slowStart&&!HC._w1){HC._w1=1;try{K.use(st);HC.cutScan(true);K.r.shadowMap.needsUpdate=true;K.Q.render(st.scene,st.cam);}catch(e){console.warn('first drawing',e&&e.message);}   /* v10: drawn once behind the loading picture while the character is on the way: the graphics chip has everything when the curtain opens */
   if(K.WEAR)await K.WEAR.prep(G.player);}   /* his own clothes from the first picture */
  await HC.cast();HC.cutScan(true);HC.navInit();
  K.r.shadowMap.needsUpdate=true;HC.ready=true;return st;},
 /* ผูก K.cut กับวัสดุของกลุ่มที่บังได้ · เรียกซ้ำทุก ~0.5 วิ (ชุดโมเดล hi ของ P3 สตรีมเข้ามา/สลับ LOD = วัสดุใหม่) — ทำก่อนเรนเดอร์ครั้งแรกจึงไม่คอมไพล์ซ้ำ */
 /* MAP3b: ผังชิด ↔ ผังกว้าง — ภาพรวม m=1 (เรือนชิดล้อมราง) · เดิน/ภาพนิ่ง m=0 · ระหว่างเครนลง/ขึ้น เลื่อนนุ่ม ~1.1 วิ (ลดการเคลื่อนไหว = ตัดภาพกลางทาง) · ไม่สร้างอ็อบเจกต์ต่อเฟรม */
 m3x(){const W=K.MAP3&&K.MAP3.W;if(!W||!W.ok||W.st!==HC.st)return;const w=HC.tw;let m=W.m;
  if(w&&w.cut){if(w.m3a==null)w.m3a=W.m;   /* เลื่อนต่อจากค่าปัจจุบัน (เดินแล้วแตะธงย่านอื่น = คงผังกว้าง · เปลี่ยนทางกลางคันไม่กระโดด) */
   const f=Math.min(1,w.t/w.dur),to=w.cut[1]=='over'?1:0,e=M3RM&&M3RM.matches?(f<.5?0:1):ease(Math.min(1,f*1.25));m=w.m3a+(to-w.m3a)*e;}else if(HC.view=='over')m=1;else if(HC.view=='walk'||HC.view=='shot')m=0;
  if((HC._m3n=(HC._m3n||0)+1)%45==1){W.scan(HC.st.scene);if(HC._m3L&&HC._m3k===HC.st&&HC.m3lights())HC._m3d=1;}   /* วัสดุเชดเดอร์ + ไฟจุด ของชุดที่สตรีมมาทีหลัง */
  if(m===W.m&&HC._m3k===HC.st&&!HC._m3d)return;HC._m3d=0;if(HC._m3k!==HC.st)HC._m3L=null;   /* เวทีสร้างใหม่ (K.dispose) → เก็บรายการไฟใหม่ */HC._m3k=HC.st;W.set(m);const st=HC.st,R=H.R;if(R&&R.m3)R.m3.visible=m<1;
  const sc=st.sun&&st.sun.shadow&&st.sun.shadow.camera;if(sc){const S=37-17*W.m;sc.left=-S;sc.right=S;sc.top=S;sc.bottom=-S;sc.updateProjectionMatrix();if(K.r)K.r.shadowMap.needsUpdate=true;}
  if(!HC._m3L){HC._m3L=[];HC.m3lights();}
  const v=HC._m3v||(HC._m3v=new T.Vector3());for(let i=0,L=HC._m3L;i<L.length;i++){const l=L[i],P=l.userData.m3P,o=W.f(P[0],P[2]);l.position.copy(l.parent.worldToLocal(v.set(o[0],P[1],o[1])));}},   /* ตำแหน่งโลกที่วาด → พิกัดท้องถิ่นของพ่อแม่ (พ่อแม่หมุน/ย่อได้) */
 /* ไฟจุดที่อยู่ในฉากตอนนี้ (ของนิ่ง) · ตำแหน่งโลกผังกว้างเก็บครั้งแรกที่เจอ (userData.m3P) · ไฟของกลุ่มที่ถูกทิ้ง (K.release) หลุดจากรายการเอง → คืน true ถ้ารายการเปลี่ยน */
 m3lights(){const L=HC._m3L,st=HC.st,n0=L.length;let nw=0;L.length=0;st.scene.traverse(o=>{if(!o.isPointLight)return;if(o.userData.m3L!==st){o.userData.m3L=st;o.updateWorldMatrix(true,false);const v=new T.Vector3().setFromMatrixPosition(o.matrixWorld);o.userData.m3P=[v.x,v.y,v.z];nw++;}L.push(o);});return nw>0||L.length!==n0;},
 cutScan(now){const t=performance.now();if(!now&&t-(HC._cs||0)<500)return;HC._cs=t;if(HC.st&&HC.st.scene)K.cut.scan(HC.st.scene,CUTG);},
 /* ค่ากรวยจางตามมุมมอง: over = ลานกลาง · walk = ตัวผู้เล่น */
 cutOf(view){if(view=='over'){const o=ovAt(HC.yaw||0);return {c:[0,.6,.8],r:o.cr,near:0,end:o.ce,on:1,veg:1};}
  const p=HC.actors.player;if(!p)return {c:[0,.6,.8],r:0,near:0,end:0,on:0,veg:1};return {c:[p.position.x,p.position.y+1,p.position.z],r:1.2,near:2.4,end:.92,on:1,veg:0};},
 cutMix(a,b,e){const m=(x,y)=>x+(y-x)*e;return {c:[m(a.c[0],b.c[0]),m(a.c[1],b.c[1]),m(a.c[2],b.c[2])],r:m(a.r,b.r),near:m(a.near,b.near),end:m(a.end,b.end),on:m(a.on,b.on),veg:e<.5?a.veg:b.veg,y:.32,min:0};},
 async cast(){const st=HC.st,A=HC.actors,want=G.player,kids=['keng','fang','oi','kla'].filter(k=>k!==want).slice(0,2);G.kids=kids;
  const mk=async(key,name,o)=>{if(A[key]&&A[key].userData.name==name&&!(A[key].userData.simple&&G.L.got(name)))return A[key];if(A[key]){K.dropChar(A[key],st);A[key]=null;}
   if(!G.L.has(name)&&key!='player'&&key!='yai'&&key.indexOf('kid')<0)return null;const ch=await K.char(name,Object.assign({x:0,z:0,h:1.9},o));return HC.adopt(key,ch,st);};
  /* เด็ก: ใช้เลยถ้าดาวน์โหลดเสร็จแล้ว ไม่งั้นเติมทีหลัง (ไม่อยู่ในโหลดแรก) */
  const late=!A.yai&&!G.L.got('fit1_yai'),kn=[['kidA',kids[0]],['kidB',kids[1]]],now=kn.filter(k=>G.L.got(k[1])||A[k[0]]&&A[k[0]].userData.name==k[1]);
  const prev=K.st;K.st=st;const all=Promise.all([mk('player',want,{h:1.95,wear:1}),late?null:mk('yai','fit1_yai',{h:2.2})].concat(now.map(k=>mk(k[0],k[1],{}))));K.st=prev;await all;
  HC.placeOver();if(late)HC.lazyYai();if(now.length<2)HC.lazyKids(kn);},
 /* v10: slow line: grandma comes after the town, on her own (a friend whose file hangs does not hold her up, nor she the friends) */
 async lazyYai(){const st=HC.st,A=HC.actors;if(HC._ly===st)return;HC._ly=st;await (G.app.ready||Promise.resolve());try{await G.L.glb('fit1_yai');}catch(e){return;}if(HC.st!==st||!st.scene||A.yai)return;const prev=K.st;K.st=st;const pr=K.char('fit1_yai',{x:0,z:0,h:2.2});K.st=prev;const ch=await pr;if(!HC.adopt('yai',ch,st)||A.yai!==ch)return;
  const yp=H.pol(99,9.4);HC.place(ch,yp[0],yp[1],H.face(yp[0],yp[1]),'Idle',.34);HC.scaleAll(HC.view=='over'?1.3:1);HC.bindAll();},
 /* HATBUG: cast() ถูกเรียกทั้งใน ensure() และ enter() → เดิม lazyKids ทำงานซ้อน 2 ชุด สร้างเด็กซ้ำ (หมวกสองใบ) · ตอนนี้ทำทีละชุดต่อเวที + adopt ตรวจซ้ำหลัง await */
 async lazyKids(kn){const st=HC.st;if(HC._lk&&HC._lk.st===st)return HC._lk.p;const job={st};HC._lk=job;
  job.p=(async()=>{await (G.app.ready||Promise.resolve());const A=HC.actors;
  for(const [key,name] of kn){try{await G.L.glb(name);}catch(e){continue;}if(HC.st!==st||!st.scene||A[key]&&A[key].userData.name==name)continue;
   const prev=K.st;K.st=st;const pr=K.char(name,{x:0,z:0,h:1.9});K.st=prev;const ch=await pr;if(!HC.adopt(key,ch,st)||A[key]!==ch)continue;
   HC.placeKids();HC.scaleAll(HC.view=='over'?1.3:1);}})().finally(()=>{if(HC._lk===job)HC._lk=null;});return job.p;},
 /* HATBUG (§19 ข้อ 7): รับตัวที่เพิ่ง parse เข้าช่อง key — เวทีเปลี่ยน/มีตัวชื่อเดียวกันอยู่แล้ว = ทิ้งตัวใหม่ · มีตัวอื่นค้างในช่อง = ทิ้งตัวเก่า · ไม่มีตัวซ้ำในฉากเลย */
 adopt(key,ch,st){if(!ch)return null;const A=HC.actors;if(HC.st!==st||!st.scene){K.dropChar(ch,st);return null;}
  if(A[key]&&A[key]!==ch){if(A[key].userData.name==ch.userData.name){K.dropChar(ch,st);return A[key];}K.dropChar(A[key],st);}
  ch.userData.s0=ch.scale.x;A[key]=ch;return ch;},
 /* COLL: ตารางชน/เดินหลบของชุมทาง (สร้างครั้งเดียวต่อเวที · ชุดโมเดลสตรีม/สลับ LOD → K.NAV สร้างใหม่เอง) */
 navInit(){HC.nav=null;if(!K.NAV||!HC.st)return;HC.nav=K.MAP3.nav(K.NAV.build(HC.st,{name:'hub',cs:.15,wb:4,x0:-34.5,z0:-34.5,x1:34.5,z1:34.5,hf:H.h,yMin:0,walk:HC.walkable,shapes:HC.NAVS||[]}));   /* MAP3: เขตตารางตามโลกใหม่ */HC.bindAll();},
 walkable(x,z){return H.ok(x,z);},
 /* MAP3 รอบ 2: ภาพรวมถอยสูงเห็นทั้งแผนที่ → ระดับกลาง/ต่ำ ซ่อนของประกอบเล็ก (กลุ่ม lodHide) + หญ้าเหลือชุดระดับต่ำ เฉพาะตอนภาพรวม (ไกล 70–110 ม. มองไม่เห็นอยู่แล้ว) · ไม่สลับชุดโมเดล (ไม่แตะ K.lod2) · กลับมุมเดิน = คืนค่าตามระดับ */
 ovLod(on){const st=HC.st;if(!st||!st.scene||!K.P3)return;const lv=K.P3.lv();on=!!on&&lv>=1;const t=performance.now();if(on===HC._ovl&&(!on||t-(HC._ovT||0)<600))return;HC._ovl=on;HC._ovT=t;
  st.scene.traverse(o=>{const u=o.userData;if(u.lod2)o.count=u.lod2[on?Math.max(2,lv):Math.min(3,lv)];if(u.lodHide!=null)o.visible=on?false:lv<u.lodHide;});},   /* MAP3: รัศมีเดิม 18.5 ขยายแกนละ H.D3 + น้ำ */
 bindAll(){const N=HC.nav,A=HC.actors;if(!N||!HC.st||N.st!==HC.st)return null;const pa=A.player?N.bind('player',A.player,{r:.2,mass:1,speed:2.4,yf:(x,z)=>Math.max(0,H.h(x,z)),
   onMove:a=>{const p=a.o;if(p.userData.blob!=null)K.setBlob(p.userData.blob,p.position.x,p.position.y,p.position.z,p.userData.h*.55,HC.st);}}):null;
  ['yai','kidA','kidB','pho','lung'].forEach(k=>N.bind(k,A[k],{r:K.MV&&K.MV.on&&k!=='lung'?.34:.2,anchored:true}));HC.trainSync(N);if(pa){pa.anchored=HC.view!='walk';if(!HC.walk&&pa.path)N.stop(pa);}return pa;},
 /* COLL: รถไฟ = วงชนยืนนิ่ง 14 วงตามแนวขบวน (มุม 54°–119° ของราง หมุนตาม H.train) → จอดหรือวิ่งผ่าน ผู้เล่นก็ไม่เดินทะลุ (ถูกดันออกเบาๆ) */
 trainSync(N){if(!H.train)return;if(HC.trN!==N){HC.trN=N;HC.trP=[];for(let a=54;a<=122;a+=5){const o={position:{x:0,y:0,z:0},rotation:{y:0},parent:1,userData:{}};HC.trP.push([H.pol(a,H.RT),o]);N.bind('train'+a,o,{r:.7,anchored:true});}}
  const ry=H.train.rotation.y,c=Math.cos(ry),sn=Math.sin(ry);HC.trP.forEach(([q,o])=>{o.position.x=q[0]*c+q[1]*sn;o.position.z=-q[0]*sn+q[1]*c;});},
 /* ตำแหน่งเด็กตามมุมมอง: ช็อตลานของฉากเปิด / ลานลูกแก้ว */
 placeKids(){const A=HC.actors;if(HC.view=='shot'&&HC.shotName=='yard'){const at=(x,z)=>Math.atan2(.3-x,2.9-z);HC.place(A.kidA,1.25,3.75,at(1.25,3.75),'Squat_Flick');HC.place(A.kidB,-.5,1.2,.35,'Idle');}
  else{HC.place(A.kidA,-.9,3.7,2.2,'Squat_Aim');HC.place(A.kidB,1.7,2.0,-1.9,'Idle');}   /* HATBUG: kidB เดิม 'Cheer' วนไม่หยุด → ยืนดู · เชียร์เฉพาะตอนเพื่อนดีดโดน (K.yard) */
  HC.yard().reset();},
 /* HATBUG: วงจรเด็กลานลูกแก้ว (K.yard · engine/world.js) — กลางวง (.3,2.9) */
 /* HATBUG r2 (§19 ข้อ 8): ยาย = ยืนรอ ทักเมื่อเปิดฉาก/ผู้เล่นเดินเข้าใกล้ 3 ม./สุ่ม 8–15 วิ · ผู้เล่นมุมภาพรวม = ยืน โบกมือเป็นครั้งคราว (เฉพาะ view 'over') */
 /* HATBUG r3 (§19 ข้อ 8 ท่ากิจกรรม): พ่อขุดดินชุดละ 4–8 จอบ แล้วพัก 3–6 วิ (ยืดตัว Pose บางครั้ง) · ลุงไอติม: กลางวันยืนรอ ตีระฆัง 2–3 ครั้งเมื่อรถไฟเข้า/ออก
    และเมื่อเปลี่ยนช่วงเวลา · กลางคืนจัดของ (Interact) ชุดละ 3–5 ครั้ง พัก 5–9 วิ */
 bt(){if(!HC._bt)HC._bt=K.bout(43).add('pho',()=>HC.actors.pho,{clip:'Hoe',reps:[4,8],rest:[3,6],stretch:'Pose'})
  .add('lung',()=>HC.actors.lung,{clip:HC.mode=='night'?'Interact':null,reps:[3,5],rest:[5,9]});return HC._bt;},
 /* รถไฟเข้า (รอบ 60 วิ วนกลับ 0) / ออก (ผ่าน 20 วิ) ตาม tickTrain → ลุงตีระฆัง · ช่วงฉากเปิดถือรถไฟ (trainHold) = ไม่นับ */
 trainEv(){if(HC.trainHold!=null||!HC.st){HC._tc=null;return;}const c=HC.st.t%60,p=HC._tc;HC._tc=c;if(p==null)return;
  if(c<p||(p<20&&c>=20))HC.bt().burst('lung','Ring_Bell',2+(c<p?1:0));},
 amb(){if(!HC._am)HC._am=K.ambient(29).add('yai',()=>HC.actors.yai,{gest:['Wave','Wave','Beckon'],every:[8,15],near:{r:3,gest:'Wave',who:()=>HC.view=='walk'?HC.actors.player:null}})
  .add('player',()=>HC.actors.player,{gest:['Wave'],every:[9,15],on:()=>HC.view=='over'});return HC._am;},
 yard(){if(!HC._yd){const o={get:()=>[HC.actors.kidA,HC.actors.kidB],c:[.3,2.9],ry:[2.2,-1.9],seed:23};HC._yd=K.yard(o);HC._yd.o=o;}return HC._yd;},
 /* ผู้ใหญ่ที่สตรีมเสร็จแล้ว → เพิ่มเข้าฉาก (ไม่บล็อก) */
 async lazyAdults(){const A=HC.actors,st=HC.st;const P=HC._la||(HC._la={}),add=async(key,name,o)=>{if(A[key]||!G.L.has(name)||P[key]===st)return;P[key]=st;const prev=K.st;K.st=st;const pr=K.char(name,Object.assign({h:2.2},o));K.st=prev;const ch=await pr;if(P[key]===st)P[key]=null;if(HC.adopt(key,ch,st)===ch){HC.placeOver(true);if(key=='lung'&&HC._modeChanged){HC._modeChanged=false;HC.bt().burst('lung','Ring_Bell',3);}}};   /* HATBUG: enter() ซ้ำระหว่างโหลด = ไม่สร้างซ้ำ */
  const pp=H.zp('isan',H.pol(32,15.2)),lp=H.zp('south',H.pol(279,9.4)).map((q,i)=>q+(i?.34:.24));
  await G.L.glb('pho').then(()=>add('pho','pho',{x:pp[0],z:pp[1],y:H.h(pp[0],pp[1]),ry:K.MV&&K.MV.on?1.6:2.3,anim:'Idle'})).catch(()=>{});   /* HATBUG r3: เดิม 'Hoe'/'Ring_Bell' วนไม่หยุด → วงจร HC.bt */
  await G.L.glb('lung').then(()=>add('lung','lung',{x:lp[0],z:lp[1],ry:H.face(lp[0],lp[1]),anim:'Idle'})).catch(()=>{});},
 place(a,x,z,ry,anim,y){if(!a)return;a.position.set(x,y==null?Math.max(0,H.h(x,z)):y,z);a.rotation.y=ry;if(anim)K.play(a,anim,0);if(a.userData.blob!=null)K.setBlob(a.userData.blob,x,a.position.y,z,a.userData.h*.55,HC.st);},
 scaleAll(f){Object.values(HC.actors).forEach(a=>{if(a){a.scale.setScalar(a.userData.s0*f);if(a.userData.blob!=null)K.setBlob(a.userData.blob,a.position.x,a.position.y,a.position.z,a.userData.h*.55*f,HC.st);}});},
 placeOver(onlyNew){const A=HC.actors,yp=H.pol(99,9.4),pp=H.zp('isan',H.pol(32,15.2)),lp=H.zp('south',H.pol(279,9.4)).map((q,i)=>q+(i?.34:.24));
  if(!onlyNew){HC.place(A.player,2.0,5.2,.4,'Idle');HC.place(A.yai,yp[0],yp[1],H.face(yp[0],yp[1]),'Idle',.34);HC.placeKids();}   /* HATBUG r2: เดิม 'Wave' วนไม่หยุด → Idle + ทักเป็นครั้งคราว (HC.amb) */
  HC.place(A.pho,pp[0],pp[1],K.MV&&K.MV.on?1.6:2.3,null);HC.place(A.lung,lp[0],lp[1],H.face(lp[0],lp[1]),null);   /* HATBUG r3: ท่าของพ่อ/ลุงมาจากวงจร HC.bt (ไม่ตั้งทับ) */HC.scaleAll(HC.view=='over'?1.3:1);},
 overLook(yaw){const o=ovAt(yaw),p=o.pitch*Math.PI/180,c=V3(SCcamAt(0,o.el,o.dist,TG)),l=new T.Vector3(c.x,c.y-Math.sin(p)*20,c.z-Math.cos(p)*20);return l.applyAxisAngle(new T.Vector3(0,1,0),yaw*Math.PI/180);},
 overCam(yaw){const o=ovAt(yaw);return V3(SCcamAt(0,o.el,o.dist,TG)).applyAxisAngle(new T.Vector3(0,1,0),yaw*Math.PI/180);},
 /* รถไฟวนราง: จอดที่สถานี 20 วิ แล้ววิ่งรอบ 40 วิ */
 tickTrain(t){if(HC.trainHold!=null){H.train.rotation.y=HC.trainHold;return;}const c=t%60;H.train.rotation.y=c<20?0:-Math.PI*2*ease((c-20)/40);},
 /* ---------- เข้า/ออกฉาก ---------- */
 async enter(p){await HC.ensure();if(K.st!==HC.st)K.use(HC.st);HC.shotName=null;await HC.cast();if(HC.nav&&HC.nav.wake)HC.nav.wake();HC.trainHold=null;HC.rainForce=null;
  HC.view='over';HC.yaw=0;HC.yawV=0;HC.yawT=0;HC.tw=null;HC.walk=null;HC.mark.visible=false;HC.camSet(HC.overCam(0),HC.overLook(0),OVR.fov);HC.scaleAll(1.3);HC.amb().poke('yai');HC.amb().poke('player');   /* HATBUG r2: เปิดฉาก = ทักครั้งเดียว */
  HC.fingers();if(HC.last()=='walk')HC.craneTo('marble',{quick:1});else HC.overHud();
  if(p.welcome)setTimeout(()=>G.toast('<b>ถึงชุมทางสี่ภาคแล้ว</b><br>ยายรออยู่ที่บ้านในหมู่บ้านอีสาน',3600,'train'),500);
  HC.lazyAdults();G.A.loop('music','music_hub');G.A.loop('amb',HC.mode=='night'?'amb_night':'amb_day');
  G.acct.wallet().then(()=>G.HUD.coins());},
 exit(){HC.walk=null;HC.c3drop();K.cut.off();G.A.stop('amb');if(HC.nav&&HC.nav.sleep)HC.nav.sleep();},   /* MAP3 รอบ 3: เวทีชุมทางเก็บไว้ตลอด → ปล่อยตารางชนตอนออก (enter ปลุกใหม่) */
 /* CAM3: ฉากจะเคลื่อนกล้องเอง (เครน/ช่องตั๋ว/ออกฉาก) → ปล่อยกล้องมุมหลังไหล่/สายตา แล้วเริ่มจากทิศที่กล้องมองอยู่ (ไม่กระตุก) */
 c3drop(){const l=K.CAM3&&K.CAM3.drop();if(l&&HC.look)HC.look.copy(l);},
 camSet(pos,look,fov){const c=HC.st.cam;c.position.copy(pos);c.lookAt(look);if(fov&&c.fov!==fov){c.fov=fov;c.updateProjectionMatrix();}HC.look=look.clone();},
 pins(){const F=H.flags,S=H.spots(),w=HC.view!='over';const zone=HC.zone;
  const L=['north','isan','central','south'].map(k=>({id:k,xyz:F[k],icon:'flag',text:ZN[k],sub:w?ZS[k]:'',cls:zone==k?'sel':'',act:'zone:'+k}));
  L.push({id:'station',xyz:S.station,icon:'ticket',text:'สถานี',sub:'ช่องตั๋ว',act:'map'});
  L.push({id:'marble',xyz:S.marble,icon:'marble',text:'ลานลูกแก้ว',sub:w?G.kids.length+' คนรอ':'',act:'zone:marble'});
  G.P.set(L,{range:[w?110:150,150],dots:true,far:true});   /* MAP3 far: หมุดนอกจอเกาะขอบจอ */   /* CALM §19.2: หมุดเป็นจุดไอคอน · ชื่อเต็ม 1 ป้าย · คำรองอยู่ในแผ่นเมื่อแตะ */},
 /* ---------- อากาศ + ป้ายเวลา ---------- */
 weather(force){const now=performance.now();if(!force&&now-(HC.wxT||0)<15000)return;HC.wxT=now;
  const d=new Date(),hm=('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2),cr=HC.cityRain();HC.cr=cr;
  if(cr.on&&!HC.crToast){HC.crToast=1;G.toast('<b>ฝนทั้งเมือง</b> (วันละ 1–2 ช่วง)<br>ทุกคนหลบใต้ชายคา',3200,'rain');}if(!cr.on)HC.crToast=0;
  G.HUD.weather(cr.on?'<div class="wx">'+ic('rain',17)+hm+' · ฝนทั้งเมือง <span class="rg">อีก '+cr.left+' นาที</span></div>':
   '<div class="wx">'+ic(HC.mode=='night'?'moon':'sun',17)+hm+'<span class="rg" data-z="south">'+ic('rain',13)+'ใต้</span><span class="rg" data-z="north">'+ic('fog',13)+'เหนือ</span><span class="rg" data-z="isan">'+ic('dust',13)+'อีสาน</span><span class="rg" data-z="central">'+ic('wind',13)+'กลาง</span></div>');},
 rainTick(d){const want=HC.rainForce!=null?HC.rainForce:(HC.cr&&HC.cr.on?1:0);HC.rainF+=(want-HC.rainF)*Math.min(1,d*.8);if(Math.abs(want-HC.rainF)<.002)HC.rainF=want;
  const f=HC.rainF,st=HC.st,B=st.base,R=LIGHT.rain;HC.rainC.visible=f>.01;HC.rainC.material.uniforms.uAll.value=f;
  if(HC._lf===f)return;HC._lf=f;const night=HC.mode=='night',k=night?f*.35:f,rc=HC.rc;   /* เขียนเฉพาะเฟรมที่ความแรงฝนเปลี่ยน (ช่วงเฟดเข้า/ออก ~5 วิ) · สีคำนวณไว้ใน ensure */
  st.scene.fog.color.copy(B.fog).lerp(rc.fog1,k);st.scene.fog.density=B.fogD+(R.fogD-B.fogD)*f;st.sun.intensity=B.sunI+(R.sunI*K.LI*(night?.5:1)-B.sunI)*f;st.hemi.intensity=B.hemiI+(R.hemi*2.3*K.LI-B.hemiI)*k;
  const u=st.sky.material.uniforms;if(u.top&&u.hor){u.top.value.copy(rc.top0).lerp(rc.top1,k);u.hor.value.copy(rc.hor0).lerp(rc.hor1,k);}},
 /* ---------- ภาพยนตร์เปิดเรื่อง (opening.js เรียก) ---------- */
 shot(name){const A=HC.actors;HC.view='shot';HC.shotName=name;HC.walk=null;HC.tw=null;HC.scaleAll(1);
  if(name=='platform'){const c=H.pol(82,3.8),l=H.pol(92,9.6),kp=H.pol(87,8.3),ya=H.pol(94,9.7);HC.camSet(new T.Vector3(c[0],1.7,c[1]),new T.Vector3(l[0],1.45,l[1]),40);
   HC.trainHold=.7;HC.rainForce=1;HC.rainF=1;HC._lf=null;HC.place(A.yai,ya[0],ya[1],Math.atan2(kp[0]-ya[0],kp[1]-ya[1]),'Idle',.34);K.once(A.yai,'Wave','Idle');HC.place(A.player,kp[0],kp[1],Math.atan2(ya[0]-kp[0],ya[1]-kp[1]),'Walk',.34);
   HC.shotT=0;HC.shotFn=(dt)=>{HC.trainHold+=dt*.05;const a=A.player;if(!a)return;const dx=ya[0]-a.position.x,dz=ya[1]-a.position.z,dd=Math.hypot(dx,dz);if(dd>1.1){a.position.x+=dx/dd*dt*.55;a.position.z+=dz/dd*dt*.55;K.setBlob(a.userData.blob,a.position.x,.34,a.position.z,a.userData.h*.55,HC.st);}else if(a.userData.actName=='Walk')K.play(a,'Idle');};}
  if(name=='yard'){HC.trainHold=null;HC.rainForce=0;HC.rainF=0;HC._lf=null;HC.camSet(new T.Vector3(1.5,1.55,7.7),new T.Vector3(.1,.75,2.3),44);const at=(x,z)=>Math.atan2(.3-x,2.9-z);
   HC.placeKids();HC.place(A.player,-1.7,2.7,at(-1.7,2.7),'Scratch_Head');
   const yp=H.pol(99,9.4);HC.place(A.yai,yp[0],yp[1],H.face(yp[0],yp[1]),'Idle',.34);
   const c0=new T.Vector3(1.5,1.55,7.7),l0=new T.Vector3(.1,.75,2.3),c1=HC.overCam(0),l1=HC.overLook(0);HC.shotT=0;
   HC.shotFn=(dt)=>{HC.shotT+=dt;const f=Math.max(0,Math.min(1,(HC.shotT-4.2)/2.6));if(f>0){const e=ease(f);HC.camSet(c0.clone().lerp(c1,e),l0.clone().lerp(l1,e),44+(OVR.fov-44)*e);}};}},
 /* ---------- กล้อง ---------- */
 craneTo(zone,o){o=o||{};const A=HC.actors,p=A.player;if(!p)return;let P,out;
  if(zone=='marble'){P=new T.Vector3(1.4,0,4.6);out=new T.Vector3(-.25,0,-1).normalize();}
  else{const q0=H.pol(H.ZA[zone]+(zone=='south'?-8:zone=='central'?8:0),8.95),q=H.zp(zone,q0);P=new T.Vector3(q[0],0,q[1]);out=new T.Vector3(q0[0],0,q0[1]).normalize();}   /* MAP3: จุดลงเครน = ปากทางเข้าย่าน (เลื่อนตามย่าน) · หันออกตามทิศเดิม */
  HC.tq=0;const c=Object.assign({},CR.def,CR[zone]||{});if(o.to&&Math.hypot(o.to[0]-(o.at?o.at[0]:P.x),o.to[1]-(o.at?o.at[1]:P.z))>1.2){out.set(o.to[0]-(o.at?o.at[0]:P.x),0,o.to[1]-(o.at?o.at[1]:P.z)).normalize();c.turn=0;}if(c.turn)out.applyAxisAngle(new T.Vector3(0,1,0),c.turn*Math.PI/180);   /* turn = หันกล้อง/ตัวละครเข้าหาเรือนหลักของย่าน (องศา) */
  if(o.at){P.x=o.at[0];P.z=o.at[1];}HC.c3drop();P.y=Math.max(0,H.h(P.x,P.z));HC.zone=zone;HC.place(p,P.x,P.z,Math.atan2(out.x,out.z),'Idle');
  /* กล้องมุมสามส่วนสี่ระดับสายตาสูง: ถอยเข้าหาลานกลาง + เบี่ยงตามแนวราง · ค่าใน CR (ต่อย่านได้) */
  const tan=new T.Vector3(-out.z,0,out.x);
  const cEnd=P.clone().addScaledVector(out,-c.back).addScaledVector(tan,c.side).add(new T.Vector3(0,c.h,0)),lEnd=P.clone().addScaledVector(out,c.ahead).addScaledVector(tan,-c.side*.15).add(new T.Vector3(0,c.lookH,0));
  HC.off=cEnd.clone().sub(P);HC.lookOff=lEnd.clone().sub(P);
  HC.tw={t:0,dur:1.4,cut:['over','walk'],c0:HC.st.cam.position.clone(),l0:HC.look.clone(),c1:cEnd,l1:lEnd,f0:HC.st.cam.fov,f1:c.fov,s0:HC.view=='over'?1.3:1,s1:1,done:()=>{HC.view='walk';HC.last('walk');G.HUD.show('walk');HC.pins();HC.weather(true);HC.walkHint();if(!o.quick&&!o.to&&ZN[zone]&&ZS[zone])G.toast('<b>'+ZN[zone]+'</b><br>'+ZS[zone],2600,'flag');if(o.then)o.then();}};
  if(o.quick){const w=HC.tw;HC.tw=null;HC.camSet(w.c1.clone(),w.l1.clone(),w.f1);HC.scaleAll(1);w.done();return;}
  HC.view='tween';document.querySelectorAll('#toasts .toast').forEach(e=>{if(e._d&&e._d[2]=='walk')e.remove();});G.HUD.ctx(null);G.HUD.hint('');G.A.buzz(10);},
 walkHint(){const t='';if(K.CAM3)K.CAM3.hint(t);else G.HUD.hint(t);},
 craneUp(){HC.c3drop();HC.walk=null;HC.mark.visible=false;const yaw=HC.yaw;HC.zone=null;
  HC.tw={t:0,dur:1.3,cut:['walk','over'],c0:HC.st.cam.position.clone(),l0:HC.look.clone(),c1:HC.overCam(yaw),l1:HC.overLook(yaw),f0:HC.st.cam.fov,f1:OVR.fov,s0:1,s1:1.3,done:()=>{HC.view='over';HC.placeOver();HC.last('over');HC.overHud();}};HC.view='tween';G.HUD.ctx(null);},
 /* v8d: ภาพรวม = ปุ่ม "ลงเดิน" กลางล่าง · แตะพื้นตรงไหนก็ลงไปเดินตรงนั้น · จำมุมที่เลือกครั้งล่าสุด (hub.view) */
 overHud(){G.HUD.show('hub');HC.pins();HC.weather(true);G.HUD.hint('แตะพื้นเพื่อลงไปเดิน · ลากเพื่อหมุนดู');HC.goBtn();},
 goBtn(){const h=document.getElementById('hud');if(!h||G.HUD.mode!='hub')return;if(!h.classList.contains('over'))h.classList.add('over');G.HUD.ctx({text:'ลงเดิน',icon:'walk',act:'hub-down'});},
 last(v){try{if(v)G.S.raw('hub.view',v);else return G.S.raw('hub.view');}catch(e){}return v||null;},
 /* the wide ground point under a point of the overview picture (the overview is drawn pulled together, K.MAP3.W): the nearest place he can really reach */
 overPick(x,y,lift){const q=lift?HC.ground(x,y,lift):HC.ground(x,y),N=HC.nav,W=K.MAP3&&K.MAP3.W;if(!q)return null;const warp=W&&W.f&&W.m>0,at=(X,Z)=>{if(!warp)return Math.hypot(X-q.x,Z-q.z);const o=W.f(X,Z);return Math.hypot(o[0]-q.x,o[1]-q.z);},fr=(X,Z)=>H.ok(X,Z)&&(!N||!N.ready||N.free(X,Z,.24));
  let b=null,d=9;for(let X=-34;X<=34;X+=.75)for(let Z=-34;Z<=34;Z+=.75){const e=at(X,Z);if(e<d&&fr(X,Z)){d=e;b=[X,Z];}}if(!b)return null;
  if(d>.9&&!lift){const c=HC.overPick(x,y,1.6);if(c)return c;}if(d>9)return null;      /* a roof or a wall: the point of the ray at 1.6 above the ground lies nearer to its foot */
  for(const h of [.3,.1]){const c=b;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const X=c[0]+i*h,Z=c[1]+j*h,e=at(X,Z);if(e<d&&fr(X,Z)){d=e;b=[X,Z];}}}return b;},
 entry(zone){if(zone=='marble')return [1.4,4.6];return H.zp(zone,H.pol(H.ZA[zone]+(zone=='south'?-8:zone=='central'?8:0),8.95));},
 overTap(x,y){const g=HC.overPick(x,y);if(!g){G.toast('แตะพื้น หรือกดปุ่มลงเดิน',1800,'walk');return;}let z='marble',d=1e9;for(const k of ['marble','north','isan','central','south']){const e=HC.entry(k),q=Math.hypot(e[0]-g[0],e[1]-g[1]);if(q<d){d=q;z=k;}}
  /* he lands on his way from the entrance of that quarter, about 5 before the place, and walks there */
  const N=HC.nav,e=HC.entry(z),R=N&&N.ready&&N.plan?N.plan(e[0],e[1],g[0],g[1],.2):null;let at=null;if(R&&R.ok&&R.pts&&R.pts.length){const P=[e].concat(R.pts.map(p=>[p[0],p[1]]));let l=5;for(let i=P.length-1;i>0&&!at;i--){const s=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(s>=l){const u=l/s;at=[P[i][0]+(P[i-1][0]-P[i][0])*u,P[i][1]+(P[i-1][1]-P[i][1])*u];}else l-=s;}if(at&&!N.free(at[0],at[1],.2))at=null;}
  HC.craneTo(z,{at,to:g,then:()=>HC.goTo(g[0],g[1])});},
 /* v8e: the overview's flags; the right mouse button has no menu */
 fingers(){const el=document.getElementById('gl');if(!el||el._two)return;el._two=1;el.addEventListener('contextmenu',e=>e.preventDefault());
  /* overview: a swipe that begins on a flag turns the view as well (a touch on it stays a touch) */
  const L=document.getElementById('pins');if(!L)return;let d=null,no=-1e9;L.addEventListener('pointerdown',e=>{if(HC.view!='over'||G.app.state!='hub'||d)return;d={id:e.pointerId,x:e.clientX,y:e.clientY,l:e.clientX,on:false};});
  window.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;if(!d.on&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>8){d.on=true;HC.drag(0,0,'start',e);}if(d.on){HC.drag(e.clientX-d.l,0,'move',e);d.l=e.clientX;}});
  const end=e=>{if(!d||e.pointerId!==d.id)return;if(d.on){HC.drag(0,0,'end',e);no=performance.now();}d=null;};window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
  let at=null;L.addEventListener('pointerdown',e=>{at=[e.clientX,e.clientY,performance.now()];},true);
  L.addEventListener('click',e=>{if(performance.now()-no<400){e.stopPropagation();e.preventDefault();return;}if(HC.view!='over'||G.app.state!='hub'||!at||e.detail===0)return;const pin=e.target.closest('.pin.dot'),c=pin&&pin.querySelector('.pc');if(!c)return;const b=c.getBoundingClientRect(),x=at[0],y=at[1];if(Math.hypot(x-b.left-b.width/2,y-b.top-b.height/2)<=b.width/2+5)return;
   if(pin.classList.contains('foc')){const f=pin.getBoundingClientRect();if(x>f.left+6&&x<f.right-4&&y>f.top+6&&y<f.bottom-6)return;}e.stopPropagation();e.preventDefault();HC.tap(x,y);},true);},
 /* v8e: high camera: the finger turns the view round the child, softly; it stays where he leaves it */
 turn(dx){HC.tq=(HC.tq||0)-dx*.006;},
 turnStep(rd,p){const q=HC.tq||0;if(!q)return;const a=Math.abs(q)<.0005?q:q*Math.min(1,rd*13);HC.tq=q-a;const Y=HC._Y||(HC._Y=new T.Vector3(0,1,0)),c=HC.st.cam.position;HC.off.applyAxisAngle(Y,a);HC.lookOff.applyAxisAngle(Y,a);c.sub(p).applyAxisAngle(Y,a).add(p);HC.look.sub(p).applyAxisAngle(Y,a).add(p);},
 frame(d,rd){if(!HC.st||!HC.ready)return;rd=rd||d;HC.m3x();HC.ovLod(HC.view=='over'||HC.view=='shot'&&false);HC.yard().tick(d,HC.view!='shot');HC.bt().tick(d);HC.trainEv();if(HC.view!='shot')HC.amb().tick(d);   /* HATBUG: เวลาแอนิเมชัน (d) ไม่ใช่ rd → วงจรตรงกับคลิปแม้เครื่องช้า */HC.weather();HC.rainTick(rd);HC.cutScan();const pa=HC.bindAll();
  if(HC.view=='shot'){K.cut.off();HC.shotFn&&HC.shotFn(rd);return;}
  {const w=HC.tw;if(w&&w.cut)K.cut.set(HC.cutMix(HC.cutOf(w.cut[0]),HC.cutOf(w.cut[1]),ease(Math.min(1,w.t/w.dur))));else if(w)K.cut.off();else K.cut.set(HC.cutMix(HC.cutOf(HC.view),HC.cutOf(HC.view),0));}
  if(HC.tw){const w=HC.tw;w.t+=rd;const f=Math.min(1,w.t/w.dur),e=ease(f);const c=w.c0.clone().lerp(w.c1,e);c.y+=Math.sin(f*Math.PI)*(w.c1.y<w.c0.y?2.5:1.2);
   HC.camSet(c,w.l0.clone().lerp(w.l1,e),w.f0+(w.f1-w.f0)*e);HC.scaleAll(w.s0+(w.s1-w.s0)*e);if(f>=1){HC.tw=null;w.done();}return;}
  if(HC.view=='over'){HC.goBtn();if(!HC.dragging){let left=rd;while(left>1e-4){const h=Math.min(left,1/60);left-=h;const a=(HC.yawT-HC.yaw)*38-HC.yawV*11;HC.yawV+=a*h;HC.yaw+=HC.yawV*h;}}HC.camSet(HC.overCam(HC.yaw),HC.overLook(HC.yaw));return;}
  if(HC.view=='walk'){const p=HC.actors.player;if(!p)return;const w=HC.walk;
   if(pa){if(K.MAP3)K.MAP3.pace(HC.nav,pa,p,rd,!!w);const ev=HC.nav.update(pa,rd);if(w){if(ev){HC.walk=null;HC.mark.visible=false;K.play(p,'Idle');HC.idleT=0;}else HC.mark.material.opacity=.5+.4*Math.sin(performance.now()*.008);}if(K.CAM3&&K.CAM3.walkAnim)K.CAM3.walkAnim(p,rd,!!HC.walk);}   /* COLL · FIX31: ชนแล้วยืน · MAP3: เดินไกล = วิ่งเอง (pace ก่อน update เพราะ bindAll ตั้ง speed ใหม่ทุกเฟรม) */
   else if(w){const dx=w.x-p.position.x,dz=w.z-p.position.z,dd=Math.hypot(dx,dz);
    if(dd<.08){HC.walk=null;HC.mark.visible=false;K.play(p,'Idle');HC.idleT=0;}
    else{const sp=Math.min(dd,2.4*rd);p.position.x+=dx/dd*sp;p.position.z+=dz/dd*sp;p.position.y=Math.max(0,H.h(p.position.x,p.position.z));
     const ry=Math.atan2(dx,dz);let dr=((ry-p.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;p.rotation.y+=dr*Math.min(1,rd*10);K.setBlob(p.userData.blob,p.position.x,p.position.y,p.position.z,p.userData.h*.55,HC.st);
     HC.mark.material.opacity=.5+.4*Math.sin(performance.now()*.008);}}
   G.HUD.dock(!w||performance.now()-HC.walkT<3000);
   HC.turnStep(rd,p.position);const cDes=p.position.clone().add(HC.off),lDes=p.position.clone().add(HC.lookOff);const c=HC.st.cam.position.clone().lerp(cDes,Math.min(1,rd*4)),l=HC.look.clone().lerp(lDes,Math.min(1,rd*5));HC.camSet(c,l);
   /* CAM3: มุมหลังไหล่/สายตา คุมกล้องต่อจากมุมสูง (มุมสูง = ไม่แตะ) · ลากเดินชนด้วย K.NAV เดียวกัน */
   if(K.CAM3)K.CAM3.frame({st:HC.st,p,nav:HC.nav,agent:pa,rd,cut:true,hf:(x,z)=>Math.max(0,H.h(x,z)),ok:HC.walkable,stopWalk:()=>{HC.walk=null;HC.mark.visible=false;},
    onMove:()=>{p.position.y=Math.max(0,H.h(p.position.x,p.position.z));K.setBlob(p.userData.blob,p.position.x,p.position.y,p.position.z,p.userData.h*.55,HC.st);}});
   HC.context(p.position);}},
 context(pp){const S=H.spots(),tb=H.pol(112,9.9),yp=H.pol(99,9.4);let b=null;
  if(Math.hypot(pp.x-.3,pp.z-2.9)<2.7)b={text:'ชวนดีดลูกแก้ว',icon:'marble',act:'play-marble'};
  else if(Math.hypot(pp.x-tb[0],pp.z-tb[1])<3.4)b={text:'ดูแผนที่ผ้า',icon:'map',act:'map'};
  else if(Math.hypot(pp.x-yp[0],pp.z-yp[1])<2.8)b={text:'คุยกับยาย',icon:'home',act:'talk-yai'};
  G.HUD.ctx(b);},
 /* ---------- อินพุต ---------- */
 groundTap(x,y){if(HC.view!='walk')return false;const p=HC.ground(x,y);return !!p&&H.ok(p.x,p.z)&&!(K.CAM3&&K.CAM3.figure(x,y));},   /* v9: free ground under the finger? */
 walking(){return HC.view=='walk'&&(!!HC.walk||!!(K.CAM3&&K.CAM3.driving()));},   /* §23 */
 drag(dx,dy,ph,e){if(HC.view=='walk'&&K.CAM3&&K.CAM3.drag(dx,dy,ph,e))return;   /* CAM3: ลาก = เดิน/เลี้ยว */
  if(HC.view=='over'){if(ph=='start'){HC.dragging=true;HC.yawV=0;HC.yaw0=Math.round(HC.yaw/90);}if(ph=='move'){const v=-dx*.28;HC.yaw+=v;HC.yawV=v/Math.max(.016,1/60)*.5;}
   if(ph=='end'){HC.dragging=false;let t=Math.round((HC.yaw+HC.yawV*.22)/90);const d=HC.yaw-(HC.yaw0||0)*90;if(t===(HC.yaw0||0)&&Math.abs(d)>=Math.min(45,.28*K.W*.3))t+=Math.sign(d);HC.yawT=t*90;}return;}
  if(HC.view=='walk'&&ph=='move')HC.turn(dx);},
 tap(x,y){if(HC.view=='over'&&!HC.tw){HC.overTap(x,y);return;}if(HC.view!='walk')return;const p=HC.ground(x,y);if(!p)return;const r=Math.hypot(p.x,p.z);
  if(!H.ok(p.x,p.z)){G.toast('ตรงนั้นเดินไปไม่ได้',1400);return;}
  HC.goTo(p.x,p.z);},
 /* COLL: เดินไป (x,z) — อ้อมสิ่งกีดขวาง · ปลายทางในสิ่งกีดขวาง = จุดใกล้สุดที่ไปถึงได้ */
 goTo(x,z){const pl=HC.actors.player;if(!pl)return false;const pa=HC.bindAll();if(pa){const g=K.MV&&K.MV.on?K.MV.go(HC.nav,pa,x,z,[.3,2.9,1.45]):HC.nav.go(pa,x,z);if(!g){G.toast('ตรงนั้นเดินไปไม่ได้',1400);return false;}x=g.x;z=g.z;}
  HC.walk={x,z};HC.walkT=performance.now();HC.mark.position.set(x,Math.max(0,H.h(x,z))+.05,z);HC.mark.visible=true;K.play(pl,'Walk',.2);return true;},
 ground(x,y,up){const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x/K.W*2-1,-(y/K.H)*2+1),HC.st.cam);const o=ray.ray.origin,dir=ray.ray.direction;if(dir.y>-.01)return null;
  if(up)return o.clone().addScaledVector(dir,(up-o.y)/dir.y);
  let h=0,p=null;for(let i=0;i<3;i++){const t=(h-o.y)/dir.y;p=o.clone().addScaledVector(dir,t);h=Math.max(0,H.h(p.x,p.z));}return p;},
 act(k,arg){if(k=='zone'){if(HC.view=='tween')return true;HC.craneTo(arg);return true;}
  if(k=='hub-down'){if(HC.view!='over')return true;HC.craneTo('marble');return true;}
  if(k=='hub-up'){if(HC.view=='tween')return true;HC.craneUp();return true;}   /* MAP3b: กันกดขึ้นซ้ำระหว่างเลื่อน */
  if(k=='map'){HC.toMap();return true;}
  if(k=='wave'){const p=HC.actors.player;if(HC.view=='walk'&&p)K.once(p,'Wave','Idle');else G.toast('ลงไปเดินก่อน แล้วโบกมือทักเพื่อนได้',1800,'wave');return true;}
  if(k=='talk-yai'){const a=HC.actors;if(!(K.MV&&K.MV.on&&a.player&&K.MV.greet(a.player,a.yai)))K.once(HC.actors.yai,'Beckon','Idle');G.toast('<b>ยาย</b> “ยายกลับไปรอที่บ้านในหมู่บ้านอีสานเด้อ ขึ้นรถไฟที่ช่องตั๋วเลย”',3600,'home');return true;}
  return false;},
 /* ไปแผนที่: กล้องก้มเข้าช่องขายตั๋ว 0.8 วิ แล้วม่านทอ → โต๊ะแผนที่ */
 toMap(){if(HC.view=='tween'||G.app.busy)return;HC.c3drop();const tb=H.pol(112,9.9),c=new T.Vector3(tb[0]*.78,2.4,tb[1]*.78),l=new T.Vector3(tb[0],1.2,tb[1]);
  HC.tw={t:0,dur:.8,c0:HC.st.cam.position.clone(),l0:HC.look.clone(),c1:c,l1:l,f0:HC.st.cam.fov,f1:46,s0:HC.view=='over'?1.3:1,s1:1,done:()=>{G.go('map',{label:['ช่องขายตั๋ว','ticket','ชุมทางสี่ภาค']});}};HC.view='tween';G.HUD.show('none');G.P.clear();}};
HC.ensure=K.guard(HC.ensure);   /* TEXLEAK L4 */
})();
