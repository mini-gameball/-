/* สร้างตัวละคร (ระเบียงท้ายรถไฟ · วิวไทยไหลผ่าน) — ≤4 ขั้น: เลือกตัว → หน้าตา(สีผิว) → ชื่อ → ช่วงอายุ → "ออกเดินทาง"
   ผู้เล่นเก่าของเกมดีดลูกแก้ว: ชื่อเดิมล็อกไว้ (ไม่จองซ้ำ) · ช่วงอายุที่ตอบแล้วไม่ถามอีก · ตัวละครเดิม (marble.av.b) เลือกไว้ให้
   ตัวละครเป็น glb จริง (โหลดเฉพาะตัวที่แตะ) · แตะตัวละคร = ท่าประจำตัว
   บันทึก: G.acct.claimName / setBand / setAvatar (เซิร์ฟเวอร์ยังไม่พร้อม = เก็บในเครื่องแล้วซิงก์ทีหลัง) */
(function(){
const T=THREE,G=window.G;
const VIEWS=['ทะเลหมอกยามเช้า','ทุ่งดอกกระเจียว','นาขั้นบันได','สามพันโบก','ตลาดน้ำ','สะพานข้ามโขง'];
const FOG=[0xe6d2c2,0xe8cfd4,0xd8dcc0,0xd2dad8,0xe2d6bc,0xe0cdbd];
const SIG={kla:'Wave',keng:'Pose',fang:'Cheer',oi:'Scratch_Head'};
const NAMES=['ต้นกล้า','ข้าวหอม','บักเสือ','ฝนแก้ว','ดาวเรือง','นกเอี้ยง','บุญมา','แก้วตา','ทองดี','ลมโชย','ภูผา','มะปราง','ขวัญข้าว','จักจั่น','ตะวัน'];
const CR=G.SC.create={st:null,
 async enter(p){const ex=G.acct.existing(),h=G.S.hub();
  CR.s={b:G.player||ex.av.b||'kla',k:ex.av.k||h.profile.k||'tan',name:ex.name||h.profile.name||'',locked:!!ex.name,band:ex.band,age:null,step:1,view:[VIEWS[0],VIEWS[1]],vi:0,busy:false,err:''};
  if(CR.s.locked)CR.s.step=3;
  const st=K.stage({name:'create',exp:1.1,fog:0xe6d2c2,fogD:.013,top:0x6f8fbc,hor:0xffd6b0,sun:[.55,.32,.8],sunCol:0xffcf9a,sunGlow:0xffd0a0,sunI:2.4,hemi:.45,hemiTop:0xc8d4ee,cam:[0,2.15,7.6],look:[0,.72,.4],fov:40,shC:[0,0,0],shS:6,t0:4});CR.st=st;
  const s=st.scene,B=new T.Group();B.name='balc';s.add(B);K.root=B;
  const wm=new T.MeshStandardMaterial({map:K.plank,color:K.col(0xb08a60),roughness:.7});K.m(new T.BoxGeometry(7,.3,4),wm,0,-.15,.6,B);
  const rm=K.M(0x3f6b63,.5);for(const x of[-2.6,-1.3,1.3,2.6])K.box(.09,1.0,.09,rm,x,.5,-1.2,B);K.box(5.4,.1,.14,K.M(0xd9b45a,.4,{metalness:.5}),0,1.02,-1.2,B);K.box(5.4,.06,.08,rm,0,.5,-1.2,B);
  K.lamp(B,-2.5,-1.1,2.9,0);K.root=null;K.bake(B);
  const F=new T.Group();F.name='far';s.add(F);K.root=F;CR.far=F;
  K.ground(160,120,60,60,(x,z)=>-6+(K.fbm(x*.05,z*.05)-.5)*5,(x,z)=>K.mix(0x55705a,0x6f8a5c,K.noise(x*.2,z*.2)),1,0,-70);
  [[-16,-34,11,6,0x3f5f44,1],[14,-38,13,7,0x46683f,2],[-2,-46,12,6,0x4d6a5c,3],[-40,-36,12,6,0x46683f,4],[38,-40,12,7,0x3f5f44,5]].forEach(m=>{const b=K.blob(m[2],K.M(m[4],1),m[5],.15);b.position.set(m[0],-6.5,m[1]);b.scale.y=m[3]/m[2];F.add(b);});
  [[-30,-70,22,14,0x5c7884,4],[22,-74,24,16,0x6a8494,5],[0,-96,30,20,0x7f97a8,6],[-70,-80,26,14,0x6a8494,7],[64,-84,26,15,0x5c7884,8]].forEach(m=>K.mountain(F,m[0],m[1],m[2],m[3],m[4],m[5]).position.y-=6);
  for(let i=0;i<14;i++)K.puff(F,-52+i*8,-1.5+(i%3)*1.4,-18-(i%4)*9,30,7,0xfff0e2,.62);for(let i=0;i<7;i++)K.puff(F,-36+i*12,2.5,-52,34,8,0xffe6d2,.5);
  K.root=null;K.bake(F);
  const sk=new T.Group();s.add(sk);K.root=sk;K.birds(-5,7,-24,5);K.shaft(3,6,-8,5,16,-.5,.1);K.root=null;
  st.ticks.push((t,d)=>{CR.far.position.x=Math.sin(t*.045)*9;});
  K.r.shadowMap.needsUpdate=true;
  await CR.setKid(CR.s.b,true);CR.render();
  CR.timer=setInterval(()=>{CR.s.vi=(CR.s.vi+1)%VIEWS.length;CR.s.view=[VIEWS[CR.s.vi],VIEWS[(CR.s.vi+1)%VIEWS.length]];
   const v=document.getElementById('pcView'),n=document.getElementById('pcNext');if(v){v.textContent=G.tr(CR.s.view[0]);n.textContent=G.T('cr.next')+G.tr(CR.s.view[1]);}   /* สองภาษา (ตรวจ H1 ข6) */
   CR.st.scene.fog.color.copy(K.col(FOG[CR.s.vi],0));},7000);},
 exit(){clearInterval(CR.timer);if(K.MV&&K.MV.on)K.MV.board(CR,null);if(CR.st){K.dispose(CR.st);CR.st=null;}CR.ch=null;},
 async setKid(b,first){CR.s.b=b;G.player=b;const tok=CR.tok=(CR.tok||0)+1;if(!G.L.has(b))G.toast('กำลังพาตัวละครขึ้นรถไฟ…',1200);
  if(!first&&K.MV&&K.MV.on)K.MV.board(CR,b);const prev=K.st;K.st=CR.st;const pr=K.char(b,{x:0,z:.4,ry:.12,anim:'Idle',h:2.55});K.st=prev;const ch=await pr;if(!CR.st||tok!==CR.tok){if(ch){if(CR.st)K.dropChar(ch,CR.st);else K.release(ch);}return;}   /* TEXLEAK M1: คืน GPU ตัวที่ไม่ใช้ */
 
  const RS=c=>K.MV&&K.MV.on?K.MV.rest(c):'Idle';if(K.MV&&K.MV.on)K.MV.board(CR,null);if(CR.ch)K.dropChar(CR.ch,CR.st);CR.ch=ch;if(ch&&RS(ch)!='Idle')K.play(ch,RS(ch),0);if(ch&&!first)K.once(ch,SIG[b]||'Wave',RS(ch));},
 render(){const el=document.getElementById('screen');el.innerHTML=CR.s.panel=='age'?G.SCR.createB(CR.s):G.SCR.createA(CR.s);
  const inp=document.getElementById('nameIn');if(inp&&!CR.s.locked)inp.addEventListener('input',()=>{CR.s.name=inp.value;document.getElementById('nameCnt').textContent=G.acct.cleanName(inp.value).length+'/16';document.getElementById('nameErr').textContent='';});},
 tap(x,y){if(y<K.H*.55&&CR.ch&&CR.ch.visible)K.once(CR.ch,SIG[CR.s.b]||'Wave',K.MV&&K.MV.on?K.MV.rest(CR.ch):'Idle');},
 act(k,arg){const s=CR.s;if(s.busy)return true;
  if(k=='kid'){if(arg!==s.b){s.step=Math.max(s.step,2);CR.setKid(arg);CR.keepName();CR.render();}else if(CR.ch&&CR.ch.visible)K.once(CR.ch,SIG[arg],K.MV&&K.MV.on?K.MV.rest(CR.ch):'Idle');return true;}
  if(k=='tone'){s.k=arg;s.step=Math.max(s.step,3);CR.keepName();CR.render();return true;}
  if(k=='randname'){s.name=NAMES[Math.floor(Math.random()*NAMES.length)];s.err='';s.step=Math.max(s.step,3);CR.render();return true;}
  if(k=='create-next'){CR.keepName();CR.next();return true;}
  if(k=='create-back'){s.panel=null;CR.render();return true;}
  if(k=='age'){s.age=arg;CR.render();return true;}
  if(k=='create-go'){CR.go();return true;}
  return false;},
 keepName(){const i=document.getElementById('nameIn');if(i&&!CR.s.locked)CR.s.name=i.value;},
 async next(){const s=CR.s,name=G.acct.cleanName(s.name);
  if(!s.locked){if(!G.acct.validName(name)){s.err=name.length<2?'ชื่อต้องยาว 2–16 ตัว':'ใช้ได้เฉพาะ ไทย อังกฤษ ตัวเลข ช่องว่าง _ -';CR.render();return;}
   s.busy=true;CR.render();const r=await G.acct.claimName(name);s.busy=false;
   if(!r.ok){s.err=r.reason=='taken'?'ชื่อนี้มีคนใช้แล้ว ลองชื่ออื่น':r.reason=='bad'?'ชื่อนี้ใช้ไม่ได้ ลองชื่ออื่น':r.reason=='rate'?'ตั้งชื่อบ่อยเกินไป รอสักครู่':'ชื่อไม่ถูกรูปแบบ';CR.render();return;}
   s.name=r.name;s.via=r.via;s.locked=true;}
  if(s.band){return CR.finish(s.band);}            /* ผู้เล่นเก่าตอบช่วงอายุแล้ว */
  /* 5.28.2 AGEOFF: สวิตช์ปิดอายุทั้งระบบ → ไม่ถามอายุ (รอค่าสวิตช์ไม่เกิน 1.5 วิ) */
  if(G.acct.ageOff()||await Promise.race([G.acct.ageOffP||Promise.resolve(false),new Promise(r=>setTimeout(()=>r(false),1500))]))return CR.finish('');
  s.panel='age';CR.render();},
 async go(){const s=CR.s;if(!s.age)return;const band=s.age=='a20'?'a20':s.age=='u13'?'u13':'t13_19';s.busy=true;CR.render();await G.acct.setBand(band);CR.finish(band);},
 async finish(band){const s=CR.s;s.busy=true;await G.acct.setAvatar(s.b,s.k);
  G.S.patchHub(h=>{h.profile={done:1,b:s.b,k:s.k,name:G.acct.cleanName(s.name),band,t:Date.now()};});G.player=s.b;
  G.go('hub',{welcome:true,label:['ออกเดินทาง','train','ชุมทางสี่ภาค']});}};
})();
