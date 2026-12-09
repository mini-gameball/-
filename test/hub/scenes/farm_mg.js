/* H2-C — มินิเกมดูแล 5 ชนิด (ทุ่ง/สวน) · ไม่ออกจากฉาก (กล้องของ farm.js เลื่อนเข้าแปลงก่อนเริ่ม) · ไม่ส่งคะแนน
   กติกา (H2_SPEC §0 ข้อ 5 · SCREENS §6): ฝีมือไม่สร้างเหรียญ/XP — ผลต่อเซิร์ฟเวอร์มีแค่ "ทำแล้ว" (farm.js เรียก care/plant/harvest ทีหลัง) · เล่นดี = ยายชม + ประกายเท่านั้น
   ชนิด: plant ดำนา (แตะตามจังหวะบนเชือก) · water เปิดฝาย (ลากไม้กั้นขึ้น แล้วแตะปิดเมื่อน้ำถึงขีด) · weed ถอนหญ้าแดง (ปัด) · bird ไล่นก (แตะนก/ดึงเชือกกระป๋อง) · harvest เกี่ยวข้าว (ปาดเคียวเป็นแถว)
   ทุกชนิด ≤ 10–15 วิ (หมดเวลา = จบแบบทำแล้ว ไม่มีแพ้) · ปุ่ม "ข้าม" เมื่อเคยเล่นแล้ว (farm.js ส่ง o.skip)
   งบ CPU ≤ 2 ms/เฟรม: วาดบนผืน canvas 2D แผ่นเดียว (≤ 16 ชิ้น) · ตำแหน่งบนจอคำนวณครั้งเดียวตอนเริ่ม/จอเปลี่ยนขนาด · วัดเวลาต่อเฟรมจริงใน G.FMG.stats
   §18 (ท่าทางผู้เล่น): ไม่วาดมือ/แขน/เครื่องมือลอย · ตัวหลานในฉากทำท่าจริง (scenes/farm.js FC.pose) หันตามจุด G.FMG.aim() · กล้องผูกกับลำตัว
   ใช้: G.FMG.play(kind, {F, target, skip, sharp, title}) → Promise<{done, great, skipped, score, of}> · farm.js เรียก G.FMG.frame(rd) ทุกเฟรม · ข้อความทั้งหมดผ่าน G.T('h2c.mg.*') */
(function(){
'use strict';
const G=window.G=window.G||{};
if(G.FMG)return;
const T=(k,p)=>G.T(k,p),$=id=>document.getElementById(id);
const DUR={plant:12,water:10,weed:10,bird:10,harvest:12};
const ICO={plant:'sprout',water:'rain',weed:'weed',bird:'bird',harvest:'sickle'};
const ST={frames:0,sum:0,max:0,list:[],kinds:{}};
let A=null;                                   /* มินิเกมที่กำลังเล่น */
const rng=s=>()=>{s=(s*16807)%2147483647;return (s%10000)/10000;};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* ---------- ตำแหน่ง: มุมแปลงบนจอ (K.proj) · จุดบนจอ → u,v ของแปลง (ยิงลำแสงลงระนาบแปลง) ---------- */
function geom(a){const t=a.tg,y=t.y,hw=t.w/2,hd=t.d/2,P=(x,z,yy)=>K.proj(x,yy==null?y:yy,z);
 a.q=[P(t.x-hw,t.z-hd),P(t.x+hw,t.z-hd),P(t.x-hw,t.z+hd),P(t.x+hw,t.z+hd)];         /* ไกลซ้าย ไกลขวา ใกล้ซ้าย ใกล้ขวา */
 a.W=K.W;a.H=K.H;a.pw=Math.hypot(a.q[3][0]-a.q[2][0],a.q[3][1]-a.q[2][1]);a.sz=clamp(a.pw/9,14,42);
 a.items.forEach(it=>{if(it.u!=null){const p=a.at(it.u,it.v,it.h);it.x=p[0];it.y=p[1];}});
 if(a.kind=='water'){const w=t.weir||[t.x-hw-.4,.3,t.z];const p=K.proj(w[0],w[1],w[2]);a.plank={x:clamp(p[0],a.sz*1.3+8,a.W-a.sz*1.3-8),y:clamp(p[1],140,a.H-170)};}
 if(a.kind=='bird'){const r=t.rope||[t.x,1.5,t.z-hd-.3];const p=K.proj(r[0],r[1],r[2]);a.rope={x:clamp(p[0],50,a.W-50),y:clamp(p[1],150,a.H-220)};}}
function at(a,u,v,h){const q=a.q,l=[q[0][0]+(q[2][0]-q[0][0])*v,q[0][1]+(q[2][1]-q[0][1])*v],r=[q[1][0]+(q[3][0]-q[1][0])*v,q[1][1]+(q[3][1]-q[1][1])*v];
 const x=l[0]+(r[0]-l[0])*u,y=l[1]+(r[1]-l[1])*u;if(!h)return [x,y];
 const t=a.tg,P=K.proj(t.x-t.w/2+u*t.w,t.y+h,t.z-t.d/2+v*t.d);return [P[0],P[1]];}
let RC=null,PL=null,V2=null,V3=null;
function toUV(a,sx,sy){const TT=window.THREE;if(!RC){RC=new TT.Raycaster();PL=new TT.Plane(new TT.Vector3(0,1,0),0);V2=new TT.Vector2();V3=new TT.Vector3();}
 V2.set(sx/K.W*2-1,-(sy/K.H)*2+1);RC.setFromCamera(V2,K.cam);PL.constant=-a.tg.y;if(!RC.ray.intersectPlane(PL,V3))return null;
 return [(V3.x-(a.tg.x-a.tg.w/2))/a.tg.w,(V3.z-(a.tg.z-a.tg.d/2))/a.tg.d];}
/* ---------- รูปวาด (เส้นหนาหัวมน สีอุ่น ภาษาเดียวกับไอคอน) ---------- */
function bird(g,x,y,s,flap,dir){g.save();g.translate(x,y);g.scale(dir||1,1);g.fillStyle='#8a5a2c';g.strokeStyle='#2e1a0c';g.lineWidth=Math.max(1.5,s*.07);
 g.beginPath();g.ellipse(0,0,s*.42,s*.26,0,0,6.283);g.fill();g.stroke();                                   /* ตัว */
 g.fillStyle='#e9c46a';g.beginPath();g.ellipse(s*.05,s*.1,s*.26,s*.13,0,0,6.283);g.fill();                    /* อกเหลือง (นกกระจาบ) */
 g.fillStyle='#6a4020';g.beginPath();g.arc(s*.36,-s*.16,s*.17,0,6.283);g.fill();g.stroke();                   /* หัว */
 g.fillStyle='#2e1a0c';g.beginPath();g.moveTo(s*.5,-s*.18);g.lineTo(s*.66,-s*.12);g.lineTo(s*.5,-s*.08);g.fill();
 g.fillStyle='#fff';g.beginPath();g.arc(s*.4,-s*.2,s*.04,0,6.283);g.fill();
 g.fillStyle='#5a3418';g.beginPath();g.moveTo(-s*.1,-s*.1);g.quadraticCurveTo(-s*.3,-s*.5*flap-s*.1,-s*.45,-s*.35*flap);g.lineTo(-s*.25,-s*.02);g.fill();g.stroke();   /* ปีก */
 g.restore();}
function weed(g,x,y,s,k){g.save();g.translate(x,y);g.scale(k,k);g.strokeStyle='#7a2a1e';g.lineWidth=Math.max(2,s*.09);g.lineCap='round';
 for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(i*s*.06,0);g.quadraticCurveTo(i*s*.14,-s*.35,i*s*.22,-s*(.55+.1*(2-Math.abs(i))));g.stroke();}
 g.strokeStyle='#c8523a';g.lineWidth=Math.max(1.2,s*.05);for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(i*s*.06,0);g.quadraticCurveTo(i*s*.14,-s*.35,i*s*.22,-s*(.55+.1*(2-Math.abs(i))));g.stroke();}
 g.restore();}
function sprout(g,x,y,s,k){g.save();g.translate(x,y);g.scale(k,k);g.strokeStyle='#2f6a1e';g.lineWidth=Math.max(2,s*.08);g.lineCap='round';
 [[-.18,-.5],[0,-.62],[.18,-.5]].forEach(q=>{g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(q[0]*s*.4,-s*.3,q[0]*s,q[1]*s);g.stroke();});
 g.strokeStyle='#8fd05a';g.lineWidth=Math.max(1,s*.04);[[-.18,-.5],[0,-.62],[.18,-.5]].forEach(q=>{g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(q[0]*s*.4,-s*.3,q[0]*s,q[1]*s);g.stroke();});g.restore();}
function ring(g,x,y,r,col,w){g.strokeStyle=col;g.lineWidth=w||3;g.beginPath();g.arc(x,y,r,0,6.283);g.stroke();}
function pill(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
/* ---------- ชนิดมินิเกม: setup(a) · step(a,dt) · draw(a,g) · down/move/up(a,x,y) ---------- */
const K5={
 plant:{of:8,
  setup(a){for(let i=0;i<8;i++)a.items.push({u:.1+i*.8/7,v:.52,on:0,t:0});a.cur=-.06;a.speed=1.1/9.5;},
  step(a,dt){a.cur+=a.speed*dt;if(a.cur>1.06)a.end();},
  down(a){const hit=a.items.find(it=>!it.on&&Math.abs(it.u-a.cur)<.055);if(hit){hit.on=1;hit.t=a.t;a.score++;a.prog();a.F&&a.F.rice&&a.F.rice(a.tg.id,{lv:.12+.5*a.score/8});if(a.score>=8)a.end(.5);}else a.miss=a.t;},
  draw(a,g){const L=a.at(0,.52),R=a.at(1,.52);g.strokeStyle='rgba(60,36,18,.85)';g.lineWidth=3;g.beginPath();g.moveTo(L[0]-14,L[1]);g.lineTo(R[0]+14,R[1]);g.stroke();
   g.strokeStyle='#e8d8a8';g.lineWidth=1.5;g.setLineDash([6,5]);g.beginPath();g.moveTo(L[0]-14,L[1]);g.lineTo(R[0]+14,R[1]);g.stroke();g.setLineDash([]);
   a.items.forEach(it=>{if(it.on){sprout(g,it.x,it.y,a.sz,Math.min(1,(a.t-it.t)*5));}else{g.fillStyle='rgba(255,231,168,.85)';g.beginPath();g.arc(it.x,it.y,a.sz*.16,0,6.283);g.fill();ring(g,it.x,it.y,a.sz*.32,'rgba(255,231,168,.6)',2);}});
   const c=a.at(clamp(a.cur,0,1),.52),hit=a.items.some(it=>!it.on&&Math.abs(it.u-a.cur)<.055);
   /* §18: ไม่วาดมือ/กำกล้าลอย — ตัวหลานในฉากเป็นคนปัก (farm.js) · บนจอมีแค่วงเป้าบนเชือก */
   ring(g,c[0],c[1],a.sz*(hit?.5:.36),hit?'#ffe7a8':'rgba(255,231,168,.75)',hit?3.5:2.5);g.strokeStyle='rgba(255,231,168,.75)';g.lineWidth=2;g.beginPath();g.moveTo(c[0],c[1]-a.sz*.9);g.lineTo(c[0],c[1]-a.sz*.45);g.stroke();if(a.miss&&a.t-a.miss<.25)ring(g,c[0],c[1],a.sz*.55,'rgba(200,82,58,.8)',3);}},
 water:{of:1,
  setup(a){a.lv=0;a.open=0;a.drag=null;a.band=[.68,.86];a.closed=0;},
  step(a,dt){if(a.open&&!a.closed){a.lv=Math.min(1,a.lv+dt/3.2);if(a.lv>=1){a.closed=1;a.score=1;a.prog();a.end(.6);}}},
  down(a,x,y){if(a.closed)return;const p=a.plank;if(!a.open){if(Math.hypot(x-p.x,y-p.y)<a.sz*2.2)a.drag={y0:y};}
   else{a.closed=1;const ok=a.lv>=a.band[0]&&a.lv<=a.band[1];a.score=1;a.great=ok;a.prog();a.end(.6);}},
  move(a,x,y){if(a.drag&&!a.open&&a.drag.y0-y>28){a.open=1;a.drag=null;a.F&&a.F.fx&&a.F.fx.water&&a.F.fx.water(a.tg.id);a.F&&a.F.rice&&a.F.rice(a.tg.id,{water:true});}},
  up(a){a.drag=null;},
  draw(a,g){const p=a.plank,s=a.sz,dy=a.open?-s*1.4:0;
   g.save();g.translate(p.x,p.y+dy);g.fillStyle='#8a5a36';g.strokeStyle='#2a180c';g.lineWidth=3;pill(g,-s*1.1,-s*.45,s*2.2,s*.9,6);g.fill();g.stroke();
   g.strokeStyle='rgba(255,226,170,.35)';g.lineWidth=2;for(let i=-1;i<=1;i++){g.beginPath();g.moveTo(-s*.95,i*s*.22);g.lineTo(s*.95,i*s*.22);g.stroke();}g.restore();
   if(!a.open){const k=(Math.sin(a.t*6)+1)/2;g.strokeStyle='rgba(255,231,168,'+(0.5+.4*k)+')';g.lineWidth=3;g.beginPath();g.moveTo(p.x,p.y-s*.8);g.lineTo(p.x,p.y-s*1.8);g.moveTo(p.x-s*.3,p.y-s*1.5);g.lineTo(p.x,p.y-s*1.8);g.lineTo(p.x+s*.3,p.y-s*1.5);g.stroke();}
   else if(!a.closed){g.strokeStyle='rgba(160,214,232,.85)';g.lineWidth=4;for(let i=0;i<3;i++){const o=((a.t*2+i/3)%1);g.beginPath();g.moveTo(p.x-s*.6+i*s*.6,p.y-s*.2+o*s*.9);g.lineTo(p.x-s*.6+i*s*.6,p.y+s*.1+o*s*.9);g.stroke();}}
   const gx=Math.min(a.W-40,Math.max(a.q[1][0],a.q[3][0])+28),gy=clamp((a.q[1][1]+a.q[3][1])/2,180,a.H-200),gh=Math.min(170,a.H*.22),gw=22;
   g.fillStyle='rgba(30,18,10,.6)';g.strokeStyle='#ecd28a';g.lineWidth=2;pill(g,gx-gw/2,gy-gh/2,gw,gh,8);g.fill();g.stroke();
   g.fillStyle='rgba(120,200,90,.35)';g.fillRect(gx-gw/2+3,gy+gh/2-gh*a.band[1],gw-6,gh*(a.band[1]-a.band[0]));
   g.fillStyle='#7fc4d2';g.fillRect(gx-gw/2+3,gy+gh/2-3-(gh-6)*a.lv,gw-6,(gh-6)*a.lv);
   g.strokeStyle='#ffe7a8';g.lineWidth=2.5;const my=gy+gh/2-gh*(a.band[0]+a.band[1])/2;g.beginPath();g.moveTo(gx-gw/2-6,my);g.lineTo(gx+gw/2+6,my);g.stroke();}},
 weed:{of:7,
  setup(a){const r=rng(a.seed);for(let i=0;i<7;i++)a.items.push({u:.12+r()*.76,v:.15+r()*.7,h:0,on:0,t:0,dx:(r()-.5)*2});a.down0=false;},
  step(a){},
  down(a,x,y){a.down0=true;K5.weed.move(a,x,y);},
  move(a,x,y){if(!a.down0)return;a.items.forEach(it=>{if(!it.on&&Math.hypot(x-it.x,y-it.y+a.sz*.25)<a.sz*.8){it.on=1;it.t=a.t;a.score++;a.prog();}});
   if(a.score>=7){a.F&&a.F.rice&&a.tg.kind=='rice'&&a.F.rice(a.tg.id,{weeds:false});a.F&&a.F.veg&&a.tg.kind=='veg'&&a.F.veg(a.tg.id,{weeds:false});a.great=a.t<6.5;a.end(.6);}},
  up(a){a.down0=false;},
  draw(a,g){a.items.forEach(it=>{if(!it.on)weed(g,it.x,it.y,a.sz*1.1,1);else{const u=Math.min(1,(a.t-it.t)*2.2);if(u<1){g.globalAlpha=1-u;weed(g,it.x+it.dx*u*a.sz,it.y-u*a.sz*2.4,a.sz*1.1,1-u*.3);g.globalAlpha=1;}}});}},
 bird:{of:6,
  setup(a){const r=rng(a.seed+7),rice=a.tg.kind=='rice';for(let i=0;i<6;i++)a.items.push({u:.12+r()*.76,v:rice?.18+r()*.64:.14+r()*.56,h:rice?.75:.35,on:0,t:0,ph:r()*6,dir:r()<.5?-1:1});a.pull=null;a.cans=-9;},   /* FARM35: แปลงผักเล็ก นกไม่ลงแถวชิดตัวหลาน (v ≤ .70) — หัวหลานไม่บังนก */
  step(a){},
  down(a,x,y){const R=a.rope;if(R&&Math.hypot(x-R.x,y-R.y)<a.sz*1.6){a.pull={y0:y};return;}
   let best=null,bd=1e9;a.items.forEach(it=>{if(it.on)return;const d=Math.hypot(x-it.x,y-it.y);if(d<bd){bd=d;best=it;}});if(best&&bd<a.sz*1.3)K5.bird.scare(a,best);},
  move(a,x,y){if(a.pull&&y-a.pull.y0>26){a.pull=null;a.cans=a.t;a.F&&a.F.fx&&a.F.fx.cans&&a.F.fx.cans();const left=a.items.filter(it=>!it.on).slice(0,3);left.forEach(it=>K5.bird.scare(a,it));}},
  up(a){a.pull=null;},
  scare(a,it){it.on=1;it.t=a.t;a.score++;a.prog();if(a.score>=6){const k=a.tg.kind=='rice'?'rice':'veg';a.F&&a.F[k]&&a.F[k](a.tg.id,{birds:2});a.great=a.t<6;a.end(.7);}},
  draw(a,g){const R=a.rope;if(R){const pulled=a.t-a.cans<.6,dy=pulled?Math.sin((a.t-a.cans)*30)*4+10:0;g.strokeStyle='#3a2414';g.lineWidth=3;g.beginPath();g.moveTo(R.x-a.W*.38,R.y-a.sz);g.quadraticCurveTo(R.x,R.y+dy,R.x+a.W*.38,R.y-a.sz);g.stroke();
    for(let i=-2;i<=2;i++){if(!i)continue;const cx=R.x+i*a.W*.15,cy=R.y-a.sz*.55+dy*.6+(pulled?Math.sin(a.t*40+i)*3:0);g.fillStyle='#b8bcc0';g.strokeStyle='#3a3a3a';g.lineWidth=1.5;g.fillRect(cx-6,cy,12,15);g.strokeRect(cx-6,cy,12,15);}
    g.fillStyle='#ecd28a';g.strokeStyle='#3a2414';g.lineWidth=2.5;g.beginPath();g.arc(R.x,R.y+dy+a.sz*.5,a.sz*.42,0,6.283);g.fill();g.stroke();
    g.fillStyle='#3a2414';g.beginPath();g.moveTo(R.x-a.sz*.18,R.y+dy+a.sz*.42);g.lineTo(R.x+a.sz*.18,R.y+dy+a.sz*.42);g.lineTo(R.x,R.y+dy+a.sz*.72);g.fill();}
   a.items.forEach(it=>{if(!it.on){const hop=Math.abs(Math.sin(a.t*3+it.ph))*a.sz*.12,pk=Math.sin(a.t*5+it.ph)>.7?a.sz*.08:0;bird(g,it.x,it.y-hop+pk,a.sz,.4+.2*Math.sin(a.t*4+it.ph),it.dir);}
    else{const u=(a.t-it.t);if(u<1.2){g.globalAlpha=Math.max(0,1-u/1.2);bird(g,it.x+it.dir*u*a.W*.35,it.y-u*u*a.H*.35-u*40,a.sz,Math.sin(a.t*28),it.dir);g.globalAlpha=1;}}});}},
 harvest:{of:4,
  setup(a){const n=a.sharp?3:4;a.of=n;for(let i=0;i<n;i++)a.items.push({row:i,v0:i/n,v1:(i+1)/n,on:0,t:0,mn:9,mx:-9});a.st=null;},
  step(a){},
  down(a,x,y){a.st={};K5.harvest.move(a,x,y);},
  move(a,x,y){if(!a.st)return;const uv=toUV(a,x,y);a.trail.push([x,y,a.t]);if(a.trail.length>24)a.trail.shift();if(!uv)return;
   const row=a.items.find(r=>!r.on&&uv[1]>=r.v0-.08&&uv[1]<=r.v1+.08);if(!row)return;row.mn=Math.min(row.mn,uv[0]);row.mx=Math.max(row.mx,uv[0]);
   if(row.mx-row.mn>=.62){row.on=1;row.t=a.t;a.score++;a.prog();if(a.score==1&&a.F&&a.F.fx&&a.F.fx.dust)a.F.fx.dust(a.tg.id);
    if(a.score>=a.of){a.F&&a.F.fx&&a.F.fx.sheaf&&a.F.fx.sheaf(a.tg.id);a.F&&a.F.rice&&a.F.rice(a.tg.id,{lv:6,birds:0});a.great=a.t<8;a.end(.8);}}},
  up(a){a.st=null;a.items.forEach(r=>{if(!r.on){r.mn=9;r.mx=-9;}});},
  draw(a,g){a.items.forEach(r=>{const p=[a.at(0,r.v0),a.at(1,r.v0),a.at(1,r.v1),a.at(0,r.v1)];
    g.beginPath();g.moveTo(p[0][0],p[0][1]);p.slice(1).forEach(q=>g.lineTo(q[0],q[1]));g.closePath();
    if(!r.on){const k=(Math.sin(a.t*4+r.row)+1)/2;g.fillStyle='rgba(240,190,70,'+(.16+.1*k)+')';g.fill();g.strokeStyle='rgba(255,231,168,.7)';g.lineWidth=2;g.setLineDash([7,6]);g.stroke();g.setLineDash([]);
     if(r.mx>r.mn){const A=a.at(clamp(r.mn,0,1),(r.v0+r.v1)/2),B=a.at(clamp(r.mx,0,1),(r.v0+r.v1)/2);g.strokeStyle='rgba(255,240,190,.9)';g.lineWidth=5;g.beginPath();g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1]);g.stroke();}}
    else{const u=Math.min(1,(a.t-r.t)*2);g.fillStyle='rgba(120,90,40,'+(.25*(1-u))+')';g.fill();
     for(let i=0;i<3;i++){const c=a.at(.25+i*.25,(r.v0+r.v1)/2);g.save();g.translate(c[0],c[1]-u*a.sz*.6);g.fillStyle='#e3b84a';g.strokeStyle='#6a4a1a';g.lineWidth=2;g.beginPath();g.moveTo(-a.sz*.25,a.sz*.3);g.lineTo(0,-a.sz*.45);g.lineTo(a.sz*.25,a.sz*.3);g.closePath();g.fill();g.stroke();g.strokeStyle='#8a3c35';g.beginPath();g.moveTo(-a.sz*.2,0);g.lineTo(a.sz*.2,0);g.stroke();g.restore();}}});
   if(a.trail.length>1){g.lineCap='round';for(let i=1;i<a.trail.length;i++){const q=a.trail[i],o=a.trail[i-1],age=a.t-q[2];if(age>.35)continue;g.strokeStyle='rgba(255,250,225,'+(1-age/.35)*.9+')';g.lineWidth=8*(1-age/.35)+1;g.beginPath();g.moveTo(o[0],o[1]);g.lineTo(q[0],q[1]);g.stroke();}}}}};
/* ---------- กรอบ (หน้าตาจาก G.H2UI.V.mg ของ H2-U) + canvas ---------- */
function vm(a){const left=Math.max(0,a.dur-a.t);return {ico:ICO[a.kind],title:a.title||T('h2c.mg.'+a.kind),leftSec:left,pct:Math.round(left/a.dur*100),
 progress:T('h2c.mg.prog',{n:a.score,m:a.of}),skip:!!a.o.skip,say:{who:T('h2c.yai'),text:a.sayTx||T('h2c.mg.'+a.kind+'.say')},note:T('h2c.mg.'+a.kind+'.note')};}
function mount(a){const sc=$('screen');const v=G.H2UI&&G.H2UI.V&&G.H2UI.V.mg?G.H2UI.V.mg(vm(a)):{html:'<div class="h2mg"></div>'};
 const w=document.createElement('div');w.className='h2mgw';w.style.cssText='position:absolute;inset:0;z-index:4';w.innerHTML=v.html;
 const cv=document.createElement('canvas');cv.className='h2mgc';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:auto;touch-action:none';
 w.insertBefore(cv,w.firstChild);sc.appendChild(w);a.el=w;a.cv=cv;a.g=cv.getContext('2d');a.bar=w.querySelector('.h2mgbar i');a.lab=w.querySelector('.h2mg>.t');a.bub=w.querySelector('.h2bubble');
 const dpr=Math.min(2,window.devicePixelRatio||1);a.dpr=dpr;size(a);
 const pt=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
 const track=p=>{const uv=toUV(a,p[0],p[1]);if(uv){a.aimUV=[clamp(uv[0],-.6,1.6),clamp(uv[1],-.6,1.6)];a.aimT=a.t;}};
 cv.addEventListener('pointerdown',e=>{if(a.over)return;try{cv.setPointerCapture(e.pointerId);}catch(x){}const p=pt(e);track(p);a.k.down&&a.k.down(a,p[0],p[1]);a.trail.push([p[0],p[1],a.t]);e.preventDefault();});
 cv.addEventListener('pointermove',e=>{if(a.over)return;const p=pt(e);if(e.buttons||e.pressure)track(p);a.k.move&&a.k.move(a,p[0],p[1]);});
 const up=e=>{if(a.over)return;const p=pt(e);a.k.up&&a.k.up(a,p[0],p[1]);};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 if(G.P&&G.P.obstacles)G.P.obstacles();}
function size(a){const W=K.W,H=K.H;a.cv.width=Math.round(W*a.dpr);a.cv.height=Math.round(H*a.dpr);a.g.setTransform(a.dpr,0,0,a.dpr,0,0);geom(a);}
function hud(a){const left=Math.max(0,a.dur-a.t),pc=Math.round(left/a.dur*100);if(a.bar&&a._pc!==pc){a._pc=pc;a.bar.style.width=pc+'%';}
 const s=Math.ceil(left)+':'+a.score;if(a.lab&&a._lb!==s){a._lb=s;a.lab.textContent=T('h2.mg.left',{n:Math.ceil(left)})+' · '+T('h2c.mg.prog',{n:a.score,m:a.of});}}
/* ---------- เล่น ---------- */
function play(kind,o){if(A)finish(A,true);o=o||{};const k=K5[kind];if(!k)return Promise.resolve({done:true,skipped:true});
 const t=o.target;const a={kind,k,o,F:o.F,tg:{id:t.id,kind:t.kind,x:t.x,z:t.z,w:t.w,d:t.d,y:(t.c&&t.c[1])||0,weir:o.weir,rope:o.rope},sharp:!!o.sharp,title:o.title,
  t:0,dur:(o.dur||DUR[kind]),score:0,of:k.of,great:false,items:[],trail:[],seed:(o.seed||7)+kind.length*31,over:false,sayTx:null};
 a.at=(u,v,h)=>at(a,u,v,h);a.prog=()=>{if(o.onProg)try{o.onProg(a.score,a.kind);}catch(e){}};a.end=(delay)=>{if(a.over)return;a.over=true;a.endAt=a.t+(delay||.5);if(a.great||a.score>=a.of){a.sayTx=T(a.great?'h2c.mg.great':'h2c.mg.good');if(a.bub)a.bub.innerHTML='<small>'+T('h2c.yai')+'</small>'+a.sayTx;if(a.great&&a.F&&a.F.fx&&a.F.fx.praise)a.F.fx.praise(a.tg.x,a.tg.y+1,a.tg.z);}};
 k.setup(a);mount(a);geom(a);a.p=new Promise(res=>{a.res=res;});A=a;ST.kinds[kind]=(ST.kinds[kind]||0)+1;
 return a.p;}
function finish(a,skipped){if(!a||a.done)return;a.done=true;if(A===a)A=null;
 if(skipped){/* ข้าม = ทำแล้ว (เซิร์ฟเวอร์ไม่ดูฝีมือ) · ตั้งภาพปลายทางให้ตรง */
  const F=a.F,id=a.tg.id,rk=a.tg.kind=='rice'?'rice':'veg';
  if(F){if(a.kind=='weed')F[rk]&&F[rk](id,{weeds:false});if(a.kind=='bird')F[rk]&&F[rk](id,{birds:2});if(a.kind=='water'&&rk=='rice'){F.rice(id,{water:true});F.fx&&F.fx.water&&F.fx.water(id);}if(a.kind=='harvest'){F.fx&&F.fx.sheaf&&F.fx.sheaf(id);F.rice&&F.rice(id,{lv:6,birds:0});}}}
 if(a.el)a.el.remove();if(G.P&&G.P.obstacles)G.P.obstacles();
 a.res({done:true,great:!!a.great&&!skipped,skipped:!!skipped,score:a.score,of:a.of,kind:a.kind,secs:+a.t.toFixed(2)});}
/* ---------- เฟรม (farm.js เรียก) — วัดเวลา CPU ต่อเฟรมของมินิเกมเอง (อัปเดต + วาด) ---------- */
function frame(rd){const a=A;if(!a)return;const t0=performance.now();
 if(a.W!==K.W||a.H!==K.H)size(a);else geom(a);   /* กล้องผูกกับตัวผู้เล่น (§18) → ตำแหน่งบนจอเปลี่ยนทุกเฟรม (≤ 16 จุด) */
 a.t+=Math.min(rd||0,.1);if(!a.over){a.k.step(a,Math.min(rd||0,.1));if(a.t>=a.dur&&!a.over){a.great=false;a.end(.4);}}
 const g=a.g;g.clearRect(0,0,a.W,a.H);a.k.draw(a,g);hud(a);
 if(a.over&&a.t>=a.endAt)finish(a,false);
 const ms=performance.now()-t0;ST.frames++;ST.sum+=ms;if(ms>ST.max)ST.max=ms;ST.list.push(ms);if(ST.list.length>2000)ST.list.shift();}
/* วัดต้นทุน CPU ต่อเฟรมแบบแยกจากโหลดเครื่อง: วนอัปเดต+วาด+HUD ของมินิเกมที่กำลังเล่น n รอบ (เวลาเกม +1/60 ต่อรอบ) → ms/เฟรม (มัธยฐานของ 5 ชุด) */
function bench(n){const a=A;if(!a)return null;n=n||60;const r=[];for(let k=0;k<5;k++){const t0=performance.now();for(let i=0;i<n;i++){a.t+=1/60;if(!a.over)a.k.step(a,1/60);a.g.clearRect(0,0,a.W,a.H);a.k.draw(a,a.g);hud(a);}r.push((performance.now()-t0)/n);}
 r.sort((x,y)=>x-y);return +r[2].toFixed(4);}
/* จุดที่ตัวหลานหันไปทำงาน (พิกัดโลก) — farm.js ใช้หันทั้งตัว+กล้อง (§18) · แตะล่าสุด < 0.7 วิ > เป้าของมินิเกมนั้น */
function aim(){const a=A;if(!a)return null;if(a.aimForce)return a.aimForce.slice();const t=a.tg,W=(u,v,h)=>[t.x-t.w/2+u*t.w,t.y+(h||0),t.z-t.d/2+v*t.d];
 if(a.aimUV&&a.t-a.aimT<.7)return W(a.aimUV[0],a.aimUV[1]);
 if(a.kind=='water'&&!a.open&&a.tg.weir)return [a.tg.weir[0],t.y,a.tg.weir[2]];
 if(a.kind=='plant')return W(clamp(a.cur,0,1),.52);
 if(a.kind=='harvest'){const r=a.items.find(i=>!i.on);return r?W(.5,(r.v0+r.v1)/2):W(.5,.5);}
 const it=a.items.find(i=>!i.on&&i.u!=null);return it?W(it.u,it.v,it.h):W(.5,.5);}
function stats(){const l=ST.list.slice().sort((x,y)=>x-y),p=q=>l.length?l[Math.min(l.length-1,Math.floor(l.length*q))]:0;
 return {frames:ST.frames,avg:ST.frames?+(ST.sum/ST.frames).toFixed(3):0,p50:+p(.5).toFixed(3),p95:+p(.95).toFixed(3),p99:+p(.99).toFixed(3),max:+ST.max.toFixed(3),kinds:Object.assign({},ST.kinds)};}
G.FMG={play,frame,stats,bench,aim,active:()=>!!A,kind:()=>A&&A.kind,skip:()=>{if(A&&A.o.skip)finish(A,true);},cancel:()=>{if(A)finish(A,true);},_cur:()=>A,_K:K5,
 resetStats(){ST.frames=0;ST.sum=0;ST.max=0;ST.list=[];}};
G.UIACT=G.UIACT||{};G.UIACT['mg-skip']=()=>G.FMG.skip();
})();
