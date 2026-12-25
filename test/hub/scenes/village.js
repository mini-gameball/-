/* หมู่บ้านยาย (อีสาน หลังฝน แดดเย็น) — H1: 3 จุด บ้านยาย · ลานดิน (= ประตูเข้าเกมดีดลูกแก้ว) · ตลาดนัด + ป้ายรถ (ออก)
   แตะพื้นเพื่อเดิน · แตะหมุด = เดินไปถึงแล้วเปิดแผ่นของจุดนั้น · ด้ายแดงประชี้ภารกิจถัดไป · ตราเช็คอินแบบตรายาง (สมุดแสตมป์ 20 จังหวัด)
   COLL (4 ธ.ค.): เดินด้วย K.NAV (engine/collide.js) — ชนเรือน/ต้นไม้/รั้ว/ของ + เดินอ้อม (A*) + ปลายทางในสิ่งกีดขวาง = จุดใกล้สุด · ยาย/เด็ก/แม่/พ่อ = วงชนยืนนิ่ง · ขอบโลก/หนอง = VC.ok
   ตัวสร้างฉาก (VB.build) = P3 ยกระดับได้ · พฤติกรรม (VC) = P1
   MARKET36 (9 ธ.ค.): ตลาดนัด = scenes/village_market.js (VMK · โหลดก่อน VB.build) — แม่ = แม่ค้าแผงรับซื้อ (ปากตลาด · ถือพัดสาน) · ลุง = แผงปลาแห้ง/ข้าวสาร (สตรีมทีหลังเหมือนแม่)
     หมุด/แผ่นตลาดเดิมไม่เปลี่ยน (เดินถึง 14.1,8.5 → เปิด GG.SCR.market · ระบบขายเปิดผ่านการ์ดในแผ่นเมื่อ G.farm.on() เท่านั้น) · แตะพื้นในแผงรับซื้อ = ไปตลาด · เดินผ่าน = VMK.life (หันมอง โบกพัด/กวักมือ) */
/* CAREERS B2 (10 ธ.ค.): จุดทำอาชีพอีสาน 5 จุด = scenes/village_jobs.js (window.JOBB.isan · โหลดหลังตลาด ก่อน VB.build) — PT เพิ่ม fish/weave/cook/tailor/toss (to/face จาก JOBB.isan.SPOT)
   หมุด/ถึงจุด/หยุดใกล้จุด เฉพาะเมื่อสวิตช์อาชีพเปิด (JOBB.isan.on(k) = G.job.on(k,'isan') ของ B1 · รุ่น -dev ?jobs=1) · ปิด = ฉากมีของประกอบเงียบๆ ไม่มีหมุด/ปุ่ม/ข้อความเพิ่ม
   หมุดใหม่อยู่ใน #pins → ซ่อนตอนเดินตาม §23 เอง · ถึงจุด = JOBB.isan.arrive(k) (event 'job-spot' + G.job.spot) · สวิตช์รู้ผลทีหลัง → event 'job-avail' = วาดหมุดใหม่ */
(function(){
const T=THREE,GG=window.G;const VB=window.VB;
const JB=()=>window.JOBB&&JOBB.isan&&JOBB.isan.A?JOBB.isan:null,jbOn=()=>{const J=JB();return J?J.keys().filter(k=>k=='toss'||J.on(k)):[];};   /* B8d: ลานทอยเส้น = ทางเข้ามินิเกม เปิดเสมอ (ไม่รอสวิตช์อาชีพ) */
['h2-avail','job-avail'].forEach(ev=>document.addEventListener(ev,()=>{if(GG.app&&GG.app.state=='village'&&!GG.app.busy&&GG.SC.village.st)GG.SC.village.pins();}));   /* H2: สวิตช์ฟาร์ม/อาชีพรู้ผลทีหลัง → หมุดเปลี่ยนตาม */   /* H2: สวิตช์ฟาร์มรู้ผลทีหลัง → หมุดทุ่ง/สวนเปลี่ยนตาม */
/* MAP3 (8 ธ.ค.): พิกัดในไฟล์นี้เขียนเป็น "ผังเดิม" แล้วแปลงด้วย MP/M3 (VB.M · กลุ่มตามชื่อ) → ระยะจุดปลายทางต่อจุด = 3 เท่า · จุดเกิด/ขอบโลก/ความสูง = VB.SPAWN · VB.ok · VB.hf */
const MP=(x,z,id)=>VB.M(x,z,id),M3=(p,id)=>{const q=VB.M(p[0],p[2],id);return [q[0],p[1],q[1]];};
const PT={yai:{to:MP(-1.0,1.25,'yai'),face:MP(-1.9,-.2,'yai')},marble:{to:MP(2.75,3.35,'yard'),face:MP(2.2,1.6,'yard')},market:{to:MP(4.7,3.5,'market'),face:MP(5.6,4.6,'market')},bus:{to:MP(-4.8,12.0,'bus'),face:MP(-5.6,12.5,'bus')}};
const NP={yai:MP(-1.9,-.2,'yai'),kidA:MP(1.5,2.6,'yard'),kidB:MP(3.4,1.9,'yard'),pho:MP(1.5,-10.3,'field'),mae:MP(5.1,5.6,'market'),yard:MP(2.2,1.75,'yard')},NR={mae:2.5,lung:-1.6};
const mkSet=()=>{const M=window.VMK;if(!M)return;PT.market.face=M.buy.face;if(K.MV&&K.MV.on&&M.V.mae)PT.market.to=[M.V.mae.x+1.78,M.V.mae.z-.5];for(const k in M.V){NP[k]=[M.V[k].x,M.V[k].z];NR[k]=M.V[k].ry;}};   /* MARKET36: จุดยืนแม่ค้า/หน้าแผงรับซื้อจากผังตลาด */
const jbSet=()=>{const J=JB();if(!J)return;J.keys().forEach(k=>{const S=J.SPOT[k];PT[k]={to:S.to.slice(),face:S.face.slice(),job:1};});};   /* B2: จุดอาชีพ (สร้างหลัง VB.build — แผงส้มตำ/ร้านตัดชุดใช้จุดยึดจาก VMK.JA) */
const SPAWN=VB.SPAWN,OFF=new T.Vector3(2.6,13.2,15.2),LOFF=new T.Vector3(0,0,-4.2);
const VC=GG.SC.village={st:null,A:{},PT,SPAWN,
 async enter(p){VC.look=null;await GG.L.script('engine/cam3.js').catch(e=>console.warn('cam3',e));await GG.L.script('engine/collide.js').catch(e=>console.warn('coll',e));await GG.L.script('scenes/village_market.js').catch(e=>console.warn('mk36',e));mkSet();await GG.L.script('scenes/village_jobs.js').catch(e=>console.warn('jobs',e));await GG.L.script('scenes/village_jmg3.js').catch(e=>console.warn('jmg3',e));const st=await VB.build();VC.st=st;jbSet();VC.A={};VC.walk=null;VC.goal=null;VC._c3g=null;
  const prev=K.st;K.st=st;const kids=GG.kids&&GG.kids.length?GG.kids:['keng','fang'];
  const ld=[['player',GG.player,{x:SPAWN[0],z:SPAWN[1],ry:Math.PI,h:1.85,wear:1}],['yai','fit1_yai',{x:NP.yai[0],z:NP.yai[1],ry:.6,anim:'Idle',h:2.2}],
   ['kidA',kids[0],{x:NP.kidA[0],z:NP.kidA[1],ry:2.4,anim:'Squat_Aim',h:1.8}],['kidB',kids[1],{x:NP.kidB[0],z:NP.kidB[1],ry:-1.7,anim:'Idle',h:1.8}]];   /* HATBUG: kidB เดิม 'Cheer' วนไม่หยุด → ยืนดู + วงจร K.yard */
  if(GG.L.has('pho'))ld.push(['pho','pho',{x:NP.pho[0],z:NP.pho[1],ry:.4,anim:'Idle',h:2.2}]);   /* HATBUG r3: เดิม 'Hoe' วน → วงจร VC.bt */
  const A=VC.A,me=ld.shift(),pm=K.char(me[1],me[2]).then(c=>{A.player=c;});K.st=prev;await Promise.all([pm,GG.guests(VC,st,A,ld,()=>VC.bindAll())]);K.use(st);   /* v10b: waits for the player only; the others come when their files are there */
  VC.yd=K.yard({get:()=>[VC.A.kidA,VC.A.kidB],c:NP.yard,ry:[2.4,-1.7],seed:31});
  /* HATBUG r2 (§19 ข้อ 8): ยายเดิม 'Beckon' วนไม่หยุด → ยืน + กวักมือ/โบกเมื่อเข้าฉาก · หลานเดินเข้าใกล้ 3.5 ม. · สุ่ม 8–15 วิ */
  VC.am=K.ambient(37).add('yai',()=>VC.A.yai,{gest:['Beckon','Beckon','Wave'],every:[8,15],on:()=>{const p=VC.A.player,y=VC.A.yai;const D=p&&y?Math.hypot(p.position.x-y.position.x,p.position.z-y.position.z):5;return !(K.MV&&K.MV.on)||D<9&&D>3.1;},near:{r:3.5,gest:'Beckon',who:()=>VC.A.player}});VC.am.poke('yai','Beckon');
  /* HATBUG r3 (§19 ข้อ 8 ท่ากิจกรรม): พ่อขุดดินชุดละ 4–8 จอบ พัก 3–6 วิ · แม่ทำของ (Interact) ชุดละ 3–6 ครั้ง พัก 3–6 วิ (เดิมวนไม่หยุดทั้งคู่) */
  VC.bt=K.bout(47).add('pho',()=>VC.A.pho,{clip:'Hoe',reps:[4,8],rest:[3,6],stretch:'Pose'}).add('mae',()=>VC.A.mae,{clip:'Interact',reps:[3,6],rest:[3,6]}).add('lung',()=>VC.A.lung,{clip:'Interact',reps:K.MV&&K.MV.on?[5,11]:[2,4],rest:K.MV&&K.MV.on?[2,4]:[4,8]});VC.navInit();GG.L.want('mae',1);VC.lazyMae();
  /* MARKET36: ลุงขายปลาแห้ง (มีในแคชถ้าผ่านชุมทางมา) · ชีวิตในตลาด = เดินผ่านแล้วแม่ค้าหันมอง โบกพัด/กวักมือ */
  if(window.VMK&&GG.L.has('lung')){GG.L.want('lung',2);VC.lazyNpc('lung');}VC.mk=window.VMK?VMK.life({who:()=>VC.A.player,get:k=>VC.A[k],bt:VC.bt,busy:()=>GG.app.busy}):null;
  VC.mark=new T.Mesh(new T.RingGeometry(.3,.44,28),new T.MeshBasicMaterial({color:K.col(0xffe6a8,0),transparent:true,opacity:.9,depthWrite:false}));VC.mark.rotation.x=-Math.PI/2;VC.mark.visible=false;st.scene.add(VC.mark);
  const pl=VC.A.player;VC.camSnap();
  GG.HUD.show('village');GG.HUD.weather('<div class="wx">'+ic('sun',17)+'บ้านหนองบัว<span class="rg">'+ic('dust',13)+'แดดเย็น หลังฝน</span></div>');
  VC.pins();{const t='แตะพื้นเพื่อเดิน · แตะป้ายเพื่อไปที่นั่น';if(K.CAM3)K.CAM3.hint(t);else GG.HUD.hint(t);}
  /* ตราเช็คอิน (ครั้งแรกของจังหวัด) */
  let first=false;GG.S.patchHub(h=>{h.stamps=h.stamps||{};if(!h.stamps.udon){h.stamps.udon=Date.now();first=true;}});
  if(first&&GG.farm&&GG.farm.step)GG.farm.step('stamp');   /* H2 ภารกิจหมวดหมู่บ้าน (ไคลเอนต์รายงาน · เซิร์ฟเวอร์จำกัด 20/วัน) */
  const n=Object.keys(GG.S.hub().stamps).length;
  const sc=document.getElementById('screen');sc.innerHTML='<div class="abs paper row stampc obs'+(first?' fresh':'')+'"><span style="color:#a0503a">'+ic('stamp',26)+'</span><span style="font-size:11px;line-height:1.2">เช็คอินแล้ว<br><b style="font-size:13.5px">บ้านหนองบัว · อุดรธานี</b></span><b class="stno">'+n+'/20</b></div>';
  setTimeout(()=>{const e=sc.querySelector('.stampc');if(e)e.classList.add('gone');GG.P.obstacles();},first?4200:2200);
  if(p.back)setTimeout(()=>GG.toast('<b>กลับมาจากลานดินแล้ว</b><br>ยายต้มข้าวโพดไว้ให้ที่บ้าน',3000,'home'),400);
  GG.A.loop('music','music_isan');GG.A.loop('amb','amb_day');},
 /* HATBUG (§19 ข้อ 7): ออก-เข้าหมู่บ้านเร็วระหว่างโหลดแม่ → เดิมสร้างแม่ซ้ำได้ · ผูกกับเวทีตอนเรียก + ตรวจซ้ำหลัง await */
 async lazyMae(){return VC.lazyNpc('mae');},
 /* MARKET36: แบบเดียวกับแม่ (กันสร้างซ้ำ) ใช้ได้ทั้งแม่และลุง · แม่ถือพัดสาน (VMK.fan) */
 async lazyNpc(k){const st=VC.st;try{await GG.L.glb(k);}catch(e){return;}const F='_n_'+k;if(!st||VC.st!==st||VC.A[k]||VC[F]===st)return;VC[F]=st;const prev=K.st;K.st=st;const pr=K.char(k,{x:NP[k][0],z:NP[k][1],ry:NR[k],anim:'Idle',h:k=='mae'?2.1:2.2});K.st=prev;const ch=await pr;if(VC[F]===st)VC[F]=null;
  if(!ch)return;if(VC.st!==st||VC.A[k]){K.dropChar(ch,st);return;}VC.A[k]=ch;if(k=='mae'&&window.VMK)VMK.fan(ch);VC.bindAll();},
 /* COLL: ตารางชน/เดินหลบของหมู่บ้าน (สร้างครั้งเดียวตอนเข้าฉาก · ชุดโมเดลสตรีมเข้ามา = K.NAV สร้างใหม่เอง) */
 navInit(){VC.nav=null;if(!K.NAV)return;VC.nav=K.MAP3.nav(K.NAV.build(VC.st,{name:'village',cs:.15,wb:4,x0:-26.5,z0:-35,x1:29.5,z1:43,hf:VB.hf,walk:VC.ok,shapes:(VB.NAV||[]).concat(window.VMK&&VMK.NAV||[]).concat(JB()&&JB().NAV||[])}));   /* MAP3: เขตตารางตามโลกใหม่ (VB.WC) */VC.bindAll();},
 bindAll(){const N=VC.nav,A=VC.A;if(!N||!A.player)return;N.bind('player',A.player,{r:.2,mass:1,speed:2.3,onMove:a=>{const p=a.o;if(p.userData.blob!=null)K.setBlob(p.userData.blob,p.position.x,0,p.position.z,p.userData.h*.55,VC.st);}});
  ['yai','kidA','kidB','pho','mae','lung'].forEach(k=>N.bind(k,A[k],{r:K.MV&&K.MV.on&&{yai:.36,kidA:.32,kidB:.32,pho:.36}[k]||.2,anchored:true}));},
 exit(){if(GG.JV3)GG.JV3.drop();if(K.CAM3)K.CAM3.drop();if(VC.st){K.dispose(VC.st);VC.st=null;}VC.A={};VC.yd=null;VC.am=null;VC.bt=null;VC.mk=null;VC.nav=null;GG.A.stop('amb');},
 pins(){const sel=VC.questGoal();GG.P.set([{id:'yai',xyz:M3([-3.4,5.4,-2.9],'yai'),icon:'home',text:'บ้านยาย',cls:sel=='yai'?'sel':'',act:'go:yai'},
  {id:'marble',xyz:M3([2.2,1.2,1.6],'yard'),icon:'marble',text:'ลานดิน',sub:'ดีดลูกแก้ว',cls:sel=='marble'?'sel':'',act:'go:marble'},
  {id:'market',xyz:window.VMK?VMK.buy.pin:M3([5.6,2.4,4.6],'market'),icon:'stall',text:'ตลาดนัด',act:'go:market'},   /* MARKET36: หมุดเดิมย้ายไปอยู่เหนือแผงรับซื้อ */
  ...jbOn().map(k=>{const J=JB(),S=J.SPOT[k];return {id:'j_'+k,xyz:S.pin,icon:S.icon,text:J.name(k),act:'go:'+k};}),   /* B2: หมุดจุดอาชีพ (สวิตช์เปิดเท่านั้น · จุดไอคอนเล็กแบบเดิม §19.2) */
  ...(GG.farm&&GG.farm.on&&GG.farm.on()?[{id:'field',xyz:M3([-.9,2.0,-8.8],'field'),icon:'rice',text:GG.T('h2c.toField'),act:'farm:field'},{id:'garden',xyz:M3([2.2,1.9,8.4],'garden'),icon:'sprout',text:GG.T('h2c.toGarden'),act:'farm:garden'}]:
   [{id:'field',xyz:M3([-.9,2.0,-8.8],'field'),icon:'rice',text:'ทุ่งนา',cls:'lock',sub:'เร็วๆ นี้',act:'soon:ทุ่งนา'}]),   /* H2: ทุ่ง/สวนเปิดเมื่อเซิร์ฟเวอร์เปิด (G.farm.on · acct/farm_api.js) */
  {id:'bus',xyz:M3([-5.6,2.6,12.5],'bus'),icon:'ticket',text:'ป้ายรถ',sub:'กลับชุมทาง',act:'go:bus'},
  {id:'say',xyz:M3([-1.9,2.55,-.2],'yai'),at:GG.P.over(()=>VC.A.yai,()=>VC.A.player),say:1,who:'ยาย',text:VC.yaiLine(),cls:'tap',act:'go:yai'}],{range:[110,150],dots:true,far:true});},   /* MAP3 far: หมุดนอกจอเกาะขอบจอ = แตะไปได้ทุกจุดจากทุกที่ */
 questGoal(){const q=GG.HUD.quests();const y=q.find(x=>x.k=='yai'),m=q.find(x=>x.k=='marble');return !y.done?'yai':!m.done?'marble':null;},
 yaiLine(){return VC.questGoal()=='yai'?'หลานมาแล้ว! มาหายายก่อน':VC.questGoal()=='marble'?'ไปเล่นลูกแก้วกับเพื่อนสิ':'กินข้าวโพดก่อนไหม';},
 camSnap(){const p=VC.A.player.position,c=VC.st.cam;VC.va=VC.tq=0;c.position.copy(p).add(OFF);VC.look=p.clone().add(LOFF);c.lookAt(VC.look);},
 /* v8e: high camera: the finger turns the view round the child, softly; it stays where he leaves it */
 YY:new T.Vector3(0,1,0),
 turnStep(rd,p){const q=VC.tq||0;if(!q)return;const a=Math.abs(q)<.0005?q:q*Math.min(1,rd*13),c=VC.st.cam.position;VC.tq=q-a;VC.va=(VC.va||0)+a;c.sub(p).applyAxisAngle(VC.YY,a).add(p);VC.look.sub(p).applyAxisAngle(VC.YY,a).add(p);},
 walkTo(x,z,goal){const p=VC.A.player;if(!p)return;const N=VC.nav;
  if(N){const g=K.MV&&K.MV.on?K.MV.go(N,N.bind('player',p),x,z,[NP.yard[0],NP.yard[1],1.45]):N.go(N.bind('player',p),x,z);if(!g){if(goal)VC.arrive(goal);else GG.toast('ตรงนั้นเดินไปไม่ได้',1400);return;}x=g.x;z=g.z;}   /* COLL: ปลายทางในสิ่งกีดขวาง → จุดใกล้สุดที่ไปถึงได้ */
  VC.walk={x,z};VC.goal=goal||null;VC.walkT=performance.now();VC.mark.position.set(x,.06,z);VC.mark.visible=!goal;K.play(p,'Walk',.2);GG.HUD.ctx(null);},
 /* ขอบโลก + หนอง (เรือน/ของทุกชิ้น = collider ของ K.NAV) */
 ok(x,z){return VB.ok(x,z);},   /* MAP3: ขอบโลก (วงรีเหลี่ยม VB.WC) + หนอง */
 frame(d,rd){rd=rd||d;if(!VC.st||!VC.look)return;if(VC.yd)VC.yd.tick(d,true);if(VC.am)VC.am.tick(d);if(VC.bt)VC.bt.tick(d);if(VC.mk)VC.mk.tick(d);const p=VC.A.player;if(!p)return;if(GG.JV3&&GG.JV3.frame(rd))return;const w=VC.walk;   /* V3D: มินิเกมอาชีพในฉาก (scenes/village_jmg3.js) คุมท่า/กล้องระหว่างเล่น · ลูกค้าคิวส้มตำ/ปลาเข้าข้อง */
  if(VC.nav){const pa=VC.nav.bind('player',p);if(!w&&pa.path)VC.nav.stop(pa);const ev=VC.nav.update(pa,rd);if(w&&ev){VC.walk=null;VC.mark.visible=false;K.play(p,'Idle');if(VC.goal)VC.arrive(VC.goal);}}   /* COLL: เดินตามเส้นทาง + ชน (ยืนอยู่ก็ถูกสัตว์/ตัวละครดันเบาๆ) */
  else if(w){const dx=w.x-p.position.x,dz=w.z-p.position.z,dd=Math.hypot(dx,dz);
   if(dd<.08){VC.walk=null;VC.mark.visible=false;K.play(p,'Idle');if(VC.goal)VC.arrive(VC.goal);}
   else{const sp=Math.min(dd,2.3*rd);p.position.x+=dx/dd*sp;p.position.z+=dz/dd*sp;const ry=Math.atan2(dx,dz);let dr=((ry-p.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;p.rotation.y+=dr*Math.min(1,rd*10);
    if(p.userData.blob!=null)K.setBlob(p.userData.blob,p.position.x,0,p.position.z,p.userData.h*.55,VC.st);}}
  if(K.CAM3&&K.CAM3.walkAnim)K.CAM3.walkAnim(p,rd,!!VC.walk);   /* FIX31: ติดชน = ท่ายืน */
  if(K.MAP3){K.MAP3.pace(VC.nav,VC.nav&&VC.nav.bind('player',p),p,rd,!!VC.walk);K.MAP3.shadow(VC.st,p.position.x-4*Math.sin(VC.va||0),p.position.z-4*Math.cos(VC.va||0));}   /* MAP3: เดินไกล = วิ่งเอง · กรอบเงาตามผู้เล่น */
  GG.HUD.dock(!w||performance.now()-VC.walkT<3000);
  VC.turnStep(rd,p.position);const c=VC.st.cam,va=VC.va||0;c.position.lerp(OFF.clone().applyAxisAngle(VC.YY,va).add(p.position),Math.min(1,rd*3.5));VC.look.lerp(LOFF.clone().applyAxisAngle(VC.YY,va).add(p.position),Math.min(1,rd*4));c.lookAt(VC.look);
  /* CAM3: มุมหลังไหล่/สายตา คุมกล้องต่อจากมุมสูง · ลากเดินแล้วหยุดใกล้จุด (บ้านยาย/ลานดิน/ตลาด) = ถึงจุดนั้นเหมือนแตะป้าย (ป้ายรถต้องแตะป้ายเอง) */
  if(K.CAM3)K.CAM3.frame({st:VC.st,p,nav:VC.nav,agent:VC.nav?VC.nav.bind('player',p):null,rd,hf:()=>0,ok:VC.ok,stopWalk:()=>{VC.walk=null;VC.goal=null;VC.mark.visible=false;},onStop:VC.c3near,
   onMove:()=>{if(p.userData.blob!=null)K.setBlob(p.userData.blob,p.position.x,0,p.position.z,p.userData.h*.55,VC.st);}});
  if(VC._c3g){const q=PT[VC._c3g].to;if(Math.hypot(p.position.x-q[0],p.position.z-q[1])>2.2)VC._c3g=null;}},
 c3near(){const p=VC.A.player;if(!p||!VC.st||GG.app.busy||GG.sheet.stack.length)return;for(const g of ['yai','marble','market'].concat(jbOn())){const q=PT[g].to;if(Math.hypot(p.position.x-q[0],p.position.z-q[1])<1.0){if(VC._c3g!==g){VC._c3g=g;VC.arrive(g);}return;}}},
 drag(dx,dy,ph,e){if(K.CAM3&&K.CAM3.drag(dx,dy,ph,e))return;if(ph=='move'&&!(GG.JV3&&GG.JV3.active&&GG.JV3.active()))VC.tq=(VC.tq||0)-dx*.006;},
 groundTap(x,y){const r=new T.Raycaster();r.setFromCamera(new T.Vector2(x/K.W*2-1,1-y/K.H*2),VC.st.cam);const o=r.ray.origin,d=r.ray.direction;if(d.y>-.01)return false;const X=o.x-d.x*o.y/d.y,Z=o.z-d.z*o.y/d.y;return !(window.VMK&&(VMK.buy.ray(r.ray)||VMK.buy.hit(X,Z)))&&VC.ok(X,Z)&&!(K.CAM3&&K.CAM3.figure(x,y));},   /* v9: free ground under the finger? */
 walking(){return !!VC.walk||!!(K.CAM3&&K.CAM3.driving());},   /* §23 */
 arrive(g){const P=PT[g],p=VC.A.player,MV=K.MV&&K.MV.on?K.MV:null,FR=Math.atan2(P.face[0]-p.position.x,P.face[1]-p.position.z);if(MV)MV.face(p,FR);else p.rotation.y=FR;
  if(g=='yai'){GG.HUD.questDone('yai');const w=MV?MV.greet(p,VC.A.yai):0,st=VC.st,op=()=>GG.sheet.open('yai',GG.SCR.yai(),{title:'บ้านยาย',icon:'home',onClose:()=>VC.pins()});if(w)setTimeout(()=>{if(VC.st===st&&!VC.walk&&!GG.app.busy&&!GG.sheet.stack.length)op();},Math.min(1300,w*620));else{K.once(VC.A.yai,'Wave','Idle');op();}}
  if(g=='marble'){GG.HUD.questDone('marble');K.once(p,'Wave','Idle');GG.sheet.open('marble',GG.SCR.marble(),{title:'ลานดิน',icon:'marble'});GG.HUD.ctx({text:'เล่นดีดลูกแก้ว',icon:'marble',act:'play-marble'});}
  if(g=='market'){if(MV&&VC.A.mae)MV.greet(p,VC.A.mae,{turn:false});const h=new Date().getHours();GG.sheet.open('market',GG.SCR.market(h>=17&&h<21),{title:'ตลาดนัด',icon:'stall'});}
  if(g=='bus')GG.go('map',{label:['ป้ายรถ','ticket','หมู่บ้าน → ชุมทาง']});
  if(g=='toss'){K.once(p,'Wave','Idle');GG.sheet.open('toss',GG.SCR.toss(),{title:'ลานทอยเส้น · โรงเรียน',icon:'kids'});GG.HUD.ctx({text:'เล่นทอยเส้น',icon:'kids',act:'play-toss'});}   /* B8d: แบบลานดิน (แผ่น + ปุ่มบริบท) → หน้าเกมทอยเส้น */
  else if(P.job){const J=JB();if(J&&J.on(g))J.arrive(g);}   /* B2: ถึงจุดอาชีพ → ระบบอาชีพ (B1) เปิดหน้าจอ/ฉากย่อย · สวิตช์ปิด = ไม่มีอะไรเกิด */
  VC.pins();},
 tap(x,y){const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x/K.W*2-1,-(y/K.H)*2+1),VC.st.cam);const o=ray.ray.origin,dir=ray.ray.direction;if(dir.y>-.01)return;
  const pt=o.clone().addScaledVector(dir,(0-o.y)/dir.y);if(window.VMK&&(VMK.buy.ray(ray.ray)||VMK.buy.hit(pt.x,pt.z))){VC.act('go','market');return;}   /* MARKET36: แตะแผงรับซื้อ (หลังคา/ป้าย/โต๊ะ/แม่ค้า/พื้นในแผง) = ไปตลาด (เหมือนแตะหมุด) */
  if(!VC.ok(pt.x,pt.z)){GG.toast('ตรงนั้นเดินไปไม่ได้',1400);return;}VC.walkTo(pt.x,pt.z);},
 act(k,arg){if(k=='go'){const P=PT[arg];VC.walkTo(P.to[0],P.to[1],arg);return true;}
  if(k=='farm'){GG.SC.farm.go(arg);return true;}   /* H2: village → farm (ม่านทอ) */
  if(k=='soon'){GG.toast('<b>'+arg+'</b> · อาชีพแรกจะเปิดในรุ่นถัดไป',2000,'lock');return true;}
  if(k=='village-exit'){VC.act('go','bus');return true;}
  if(k=='map'){GG.go('map',{label:['ป้ายรถ','ticket','หมู่บ้าน → ชุมทาง']});return true;}
  if(k=='wave'){K.once(VC.A.player,'Wave','Idle');return true;}
  return false;}};
})();
