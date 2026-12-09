/* ตัวสร้างแผนที่ผ้าบนโต๊ะ · พฤติกรรมอยู่ใน map.js (P1)
   P3c (3 ธ.ค. 2026): ผ้าปักมีลายจริง — ทะเลย้อมคราม + ฝีเข็มคลื่น · เนื้อผ้าทอ/ไหมปักนูน (normal map คำนวณจากแผนที่ความสูงของฝีเข็ม) · แถบลายขิดรอบผืน · เข็มทิศปัก
     หมากจิ๋วประจำภาค = โมเดล Blender ชุดเดียวกับฮับ (bld/bld2/veh/nat/prop ฉบับ lo ที่แคชแล้ว) ตั้งบนฐานไม้กลึง + ชุด mini (ดอย เขาหินปูน หมุด) · รถไฟจิ๋ว = loco + car_a ชุด veh
     ของบนโต๊ะช่างปัก (ชุด mini): สะดึง หลอดด้าย กรรไกร ปลอกนิ้ว หมอนเข็ม ตะเกียงรั้ว แก้วสังกะสี ตั๋ว เหรียญ เข็มทิศ ผ้าขาวม้าพับ · ควายจิ๋วขยับได้ (ชุด anim)
   สัญญา: window.MAPB.build() → Promise<stage> · MAPB.toW(lon,lat) → [x,y,z] บนผ้า · MAPB.mini = รถไฟจิ๋ว (Object3D) */
(function(){
const T=THREE;const SC=window.MAPB={};
const RG={ /* ขอบเขตภาค (ลองจิจูด, ละติจูด) จาก C */
N:[[98.55,16.6],[97.75,17.3],[97.85,18.2],[97.35,18.7],[97.75,19.6],[98.5,19.9],[99.3,20.15],[99.88,20.43],[100.1,20.3],[100.4,20.15],[100.5,19.7],[100.95,19.6],[101.15,19.3],[101.05,18.5],[100.9,17.8],[101.15,17.5],[100.9,16.6],[100.0,16.4],[99.2,16.5]],
I:[[101.15,17.5],[101.7,17.95],[102.1,18.05],[102.6,17.95],[103.1,18.2],[103.65,18.37],[104.3,17.9],[104.78,17.4],[104.75,16.5],[105.2,16.05],[105.5,15.4],[105.6,14.4],[104.9,14.4],[104.2,14.4],[103.5,14.35],[102.95,14.25],[102.55,14.0],[102.45,14.3],[101.9,14.55],[101.4,14.75],[101.4,15.4],[101.1,16.1],[101.2,16.8]],
E:[[102.45,14.3],[102.55,14.0],[102.4,13.6],[102.3,13.3],[102.15,12.5],[102.4,12.2],[102.9,11.75],[102.3,12.0],[101.5,12.6],[100.95,13.0],[100.95,13.35],[101.3,14.0],[101.4,14.75],[101.9,14.55]],
C:[[98.55,16.6],[99.2,16.5],[100.0,16.4],[100.9,16.6],[101.2,16.8],[101.1,16.1],[101.4,15.4],[101.4,14.75],[101.3,14.0],[100.95,13.35],[100.5,13.5],[100.1,13.4],[99.9,13.0],[99.95,12.55],[99.8,11.8],[99.5,11.1],[99.1,11.1],[99.45,11.4],[99.45,12.0],[99.2,12.8],[98.95,13.4],[98.4,14.0],[98.6,14.4],[98.4,15.0],[98.9,16.0]],
S:[[99.5,11.1],[99.3,10.5],[99.25,9.8],[99.2,9.3],[99.9,8.6],[100.0,8.2],[100.3,7.7],[100.6,7.2],[101.3,6.9],[101.9,6.4],[101.8,5.95],[101.1,6.2],[100.5,6.5],[100.1,6.5],[99.6,7.0],[99.5,7.5],[99.0,7.9],[98.4,8.1],[98.3,8.7],[98.35,9.5],[98.6,10.0],[98.7,10.6],[98.65,11.0],[99.1,11.1]]};
SC.RG=RG;
const MW=768,MH=1152,LO0=96.75,LA0=20.95,PX=72;            /* 72 px ต่อองศา ทั้งสองแกน (ไม่บิดรูปประเทศ) */
const mx=lo=>(lo-LO0)*PX,my=la=>(LA0-la)*PX;
const SEA={ /* ทะเล (ลองจิจูด, ละติจูด) โดยประมาณ — ใช้ย้อมครามและปักคลื่น */
G:[[100.5,13.5],[100.95,13.35],[100.95,13.0],[101.5,12.6],[102.3,12.0],[102.9,11.75],[103.6,10.6],[104.7,9.0],[104.7,5.2],[102.3,5.2],[101.9,6.4],[101.3,6.9],[100.6,7.2],[100.3,7.7],[100.0,8.2],[99.9,8.6],[99.2,9.3],[99.25,9.8],[99.3,10.5],[99.5,11.1],[99.8,11.8],[99.95,12.55],[99.9,13.0],[100.1,13.4]],
A:[[98.6,10.0],[98.35,9.5],[98.3,8.7],[98.4,8.1],[99.0,7.9],[99.5,7.5],[99.6,7.0],[100.1,6.5],[99.7,5.2],[96.9,5.2],[96.9,14.2],[97.6,13.4],[98.1,11.8],[98.65,11.0],[98.7,10.6]]};
/* คืน {map, normalMap}: วาดสี (c) และความสูงฝีเข็ม (hc · ขาว = นูน) คู่กัน แล้วแปลงความสูงเป็น normal map */
SC.mapTex=async()=>{const c=document.createElement('canvas'),hc=document.createElement('canvas');c.width=hc.width=MW;c.height=hc.height=MH;const g=c.getContext('2d'),hg=hc.getContext('2d'),r=K.rng(3);
 const path=(q,pts,close)=>{q.beginPath();pts.forEach((p,i)=>{const X=mx(p[0]),Y=my(p[1]);i?q.lineTo(X,Y):q.moveTo(X,Y);});if(close!==false)q.closePath();};
 /* 1) ผ้าลินินทอมือ: เส้นยืน-เส้นพุ่ง */
 g.fillStyle='#dccaa2';g.fillRect(0,0,MW,MH);for(let i=0;i<14000;i++){g.fillStyle=i%2?'rgba(120,90,50,.11)':'rgba(255,250,235,.12)';g.fillRect(r()*MW,r()*MH,1+r()*3,1);}
 for(let y=0;y<MH;y+=3){g.fillStyle='rgba(90,70,40,.085)';g.fillRect(0,y,MW,1);}for(let x=0;x<MW;x+=3){g.fillStyle='rgba(90,70,40,.06)';g.fillRect(x,0,1,MH);}
 hg.fillStyle='#565656';hg.fillRect(0,0,MW,MH);for(let y=0;y<MH;y+=3){hg.fillStyle='rgba(255,255,255,.16)';hg.fillRect(0,y,MW,1);}for(let x=0;x<MW;x+=3){hg.fillStyle='rgba(0,0,0,.14)';hg.fillRect(x,0,1,MH);}
 /* 1.5) ดอกปักกากบาทโปรยทั่วผืน (ผืนภาค/ทะเลทับทีหลัง → เหลือเฉพาะพื้นลินิน) */
 for(let j=0,y=64;y<MH-50;y+=38,j++)for(let x=62+(j%2)*19;x<MW-50;x+=38){const cc=['#b9684e','#5f7f9a','#c9a24a','#6f9a6a'][(j+Math.floor(x/38))%4];for(const [q2,st] of[[g,cc],[hg,'#e6e6e6']]){q2.strokeStyle=st;q2.lineWidth=2;q2.lineCap='round';q2.globalAlpha=q2===g?.6:.8;q2.beginPath();q2.moveTo(x-4,y-4);q2.lineTo(x+4,y+4);q2.moveTo(x+4,y-4);q2.lineTo(x-4,y+4);q2.stroke();q2.globalAlpha=1;}
   g.fillStyle='#f2e6c8';g.fillRect(x-1,y-1,2,2);}
 /* 2) ทะเลย้อมคราม + ฝีเข็มคลื่นซ้อนเกล็ด + ฝีเข็มเดินเส้นรอบฝั่ง */
 for(const k of['G','A']){g.save();path(g,SEA[k]);g.clip();const q=g.createLinearGradient(0,my(14),0,my(5));q.addColorStop(0,'#a9c3cb');q.addColorStop(1,'#6f9bb2');g.fillStyle=q;g.fillRect(0,0,MW,MH);
   for(let i=0;i<2600;i++){g.fillStyle=i%2?'rgba(40,70,100,.07)':'rgba(240,250,255,.09)';g.fillRect(r()*MW,my(14.5)+r()*(MH-my(14.5)),2+r()*5,1);}
   hg.save();path(hg,SEA[k]);hg.clip();hg.fillStyle='#4c4c4c';hg.fillRect(0,0,MW,MH);
   for(let row=0,y=my(14.3);y<MH;y+=17,row++)for(let x=(row%2)*13-8;x<MW;x+=26){for(const [q2,st,lw] of[[g,row%3?'rgba(244,250,250,.62)':'rgba(52,96,136,.5)',2],[hg,'rgba(255,255,255,.75)',2.6]]){q2.strokeStyle=st;q2.lineWidth=lw;q2.lineCap='round';q2.beginPath();q2.arc(x+13,y+9,10.5,Math.PI*1.12,Math.PI*1.88);q2.stroke();}}
   g.restore();hg.restore();}
 /* 3) ผืนภาค: ลายผ้าประจำภาค + ไหมปักเป็นริ้วตามทิศของแต่ละภาค (นูน) */
 const pats={N:FAB.T.teenjok(),I:FAB.T.mudmee(FAB.P.lac,FAB.P.cream,'#4a5a74'),E:FAB.T.khaoma('#8a6a44','#e9dcc0','#4a5a74'),C:FAB.T.silk('#5f7a45','#e8cf8a'),S:FAB.T.batik()},dir={N:.5,I:-.6,E:1.2,C:0,S:.9};
 for(const k of['N','C','E','S','I']){const im=await FAB.toImg(pats[k]);g.save();path(g,RG[k]);g.clip();g.fillStyle=g.createPattern(im,'repeat');g.setTransform(1.15,0,0,1.15,0,0);g.fillRect(0,0,MW,MH);g.setTransform(1,0,0,1,0,0);
  if(k!='I'){g.fillStyle='rgba(232,220,192,.36)';g.fillRect(0,0,MW,MH);}
  else{const q=g.createRadialGradient(mx(103.2),my(16),10,mx(103.2),my(16),260);q.addColorStop(0,'rgba(255,230,170,.2)');q.addColorStop(1,'rgba(0,0,0,.1)');g.fillStyle=q;g.fillRect(0,0,MW,MH);}
  hg.save();path(hg,RG[k]);hg.clip();hg.fillStyle=k=='I'?'#8c8c8c':'#787878';hg.fillRect(0,0,MW,MH);
  for(const [q2,a,b] of[[g,'rgba(30,18,8,.13)','rgba(255,246,220,.13)'],[hg,'rgba(0,0,0,.42)','rgba(255,255,255,.36)']]){q2.save();q2.translate(MW/2,MH/2);q2.rotate(dir[k]);q2.lineWidth=1.3;for(let y=-900;y<900;y+=4){q2.strokeStyle=(y/4)%2?a:b;q2.beginPath();q2.moveTo(-900,y);q2.lineTo(900,y);q2.stroke();}q2.restore();}
  g.restore();hg.restore();}
 /* 4) ขอบประเทศ = เชือกไหมน้ำตาลเข้ม + ตะเข็บทองเดินเส้น · ขอบอีสานเน้นทอง */
 for(const k of['N','I','E','C','S']){for(const [q2,st,lw] of[[g,'#3a2414',5.5],[hg,'#f2f2f2',6.5]]){path(q2,RG[k]);q2.lineJoin='round';q2.strokeStyle=st;q2.lineWidth=lw;q2.stroke();}}
 for(const k of['N','I','E','C','S']){for(const [q2,st] of[[g,'#d9b862'],[hg,'#ffffff']]){path(q2,RG[k]);q2.setLineDash([7,5]);q2.strokeStyle=st;q2.lineWidth=2.4;q2.stroke();q2.setLineDash([]);}}
 path(g,RG.I);g.strokeStyle='#ecd28a';g.lineWidth=7;g.globalAlpha=.55;g.stroke();g.globalAlpha=1;
 /* 5) แม่น้ำ (ฝีเข็มลูกโซ่ฟ้า) · ด้ายแดง ชุมทาง → บ้านยาย */
 const ln=(pts,w)=>{for(const [q2,st,ww] of[[g,'#4f86a4',w],[hg,'#e8e8e8',w+1]]){path(q2,pts,false);q2.strokeStyle=st;q2.lineWidth=ww;q2.lineCap='round';q2.setLineDash([6,3.5]);q2.stroke();q2.setLineDash([]);}};
 ln([[100.1,20.3],[100.5,19.7],[101.1,18.5],[101.7,17.95],[102.6,17.95],[103.65,18.37],[104.3,17.9],[104.78,17.4],[104.75,16.5],[105.2,16.05],[105.5,15.4]],4);
 ln([[99.1,18.6],[99.6,17],[100.1,15.7],[100.4,14.5],[100.55,13.6]],3);ln([[102,15.3],[103.2,15.2],[104.4,15.25],[105.4,15.3]],3);
 for(const [q2,st,ww] of[[g,'#8a2c26',5],[hg,'#ffffff',6.5]]){q2.beginPath();q2.moveTo(mx(100.6),my(14.9));q2.bezierCurveTo(mx(101.4),my(15.6),mx(102.1),my(15.9),mx(103.0),my(16.25));q2.strokeStyle=st;q2.lineWidth=ww;q2.setLineDash([12,7]);q2.lineCap='round';q2.stroke();q2.setLineDash([]);}
 /* 6) เข็มทิศปัก (มุมขวาบน) + ปลา/เรือปักในทะเล (ไม่มีตัวอักษร) */
 const star=(q2,x,y,R,cA,cB,hh)=>{for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,L=i%2?R*.52:R,w=R*.16;q2.fillStyle=hh||(i%2?cB:cA);q2.beginPath();q2.moveTo(x+Math.cos(a)*L,y+Math.sin(a)*L);q2.lineTo(x+Math.cos(a+1.57)*w,y+Math.sin(a+1.57)*w);q2.lineTo(x+Math.cos(a-1.57)*w,y+Math.sin(a-1.57)*w);q2.fill();}
  q2.strokeStyle=hh||cA;q2.lineWidth=2.2;q2.setLineDash([4,3]);q2.beginPath();q2.arc(x,y,R*1.14,0,6.3);q2.stroke();q2.setLineDash([]);q2.fillStyle=hh||'#d9b862';q2.beginPath();q2.arc(x,y,R*.12,0,6.3);q2.fill();};
 star(g,mx(105.6),my(19.3),50,'#8a2c26','#2f4a6a');star(hg,mx(105.6),my(19.3),50,0,0,'#f4f4f4');
 const fish=(x,y,s,fl,col)=>{for(const [q2,st] of[[g,col],[hg,'#f0f0f0']]){q2.save();q2.translate(x,y);q2.scale(fl*s,s);q2.fillStyle=st;q2.beginPath();q2.ellipse(0,0,13,6,0,0,6.3);q2.fill();q2.beginPath();q2.moveTo(-11,0);q2.lineTo(-21,-7);q2.lineTo(-21,7);q2.fill();q2.restore();}g.fillStyle='#f4ecd8';g.beginPath();g.arc(x+fl*s*7,y-s*1.5,1.6*s,0,6.3);g.fill();};
 fish(mx(102.4),my(9.6),1.1,1,'#c8573f');fish(mx(103.3),my(8.5),.8,1,'#d9a03a');fish(mx(101.6),my(11.2),.9,-1,'#2f5f8a');fish(mx(97.6),my(7.4),1,1,'#d9a03a');fish(mx(97.9),my(10.9),.8,-1,'#c8573f');fish(mx(103.6),my(6.6),1,-1,'#2f5f8a');
 /* 7) แถบลายขิดรอบผืน (ข้าวหลามตัดสลับฟันปลา) + ตะเข็บริมผ้า */
 {const B=30,C2=['#8a2c26','#2f4a6a','#c9a24a','#3f7a5a'];for(const [q2,hh] of[[g,0],[hg,1]]){q2.fillStyle=hh?'#8a8a8a':'#efe2c2';q2.fillRect(10,10,MW-20,B);q2.fillRect(10,MH-10-B,MW-20,B);q2.fillRect(10,10,B,MH-20);q2.fillRect(MW-10-B,10,B,MH-20);
   const dm=(x,y,i)=>{q2.fillStyle=hh?'#ffffff':C2[i%4];q2.beginPath();q2.moveTo(x,y-11);q2.lineTo(x+9,y);q2.lineTo(x,y+11);q2.lineTo(x-9,y);q2.fill();q2.fillStyle=hh?'#b0b0b0':'#efe2c2';q2.beginPath();q2.moveTo(x,y-4.5);q2.lineTo(x+3.6,y);q2.lineTo(x,y+4.5);q2.lineTo(x-3.6,y);q2.fill();};
   for(let i=0,x=36;x<MW-26;x+=22,i++){dm(x,10+B/2,i);dm(x,MH-10-B/2,i+2);}for(let i=0,y=58;y<MH-48;y+=22,i++){dm(10+B/2,y,i+1);dm(MW-10-B/2,y,i+3);}
   q2.strokeStyle=hh?'#ffffff':'#8a3c35';q2.lineWidth=2.5;q2.setLineDash([9,6]);q2.strokeRect(10+B+5,10+B+5,MW-2*(15+B),MH-2*(15+B));q2.strokeRect(6,6,MW-12,MH-12);q2.setLineDash([]);}}
 /* ความสูง → normal map (Sobel) */
 const W=MW,Hh=MH,src=hg.getImageData(0,0,W,Hh).data,out=hg.createImageData(W,Hh),O=out.data,hv=(x,y)=>src[((y<0?0:y>=Hh?Hh-1:y)*W+(x<0?0:x>=W?W-1:x))*4],SK=4.6/255;
 for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const dx=(hv(x+1,y)-hv(x-1,y))*SK,dy=(hv(x,y+1)-hv(x,y-1))*SK,l=1/Math.sqrt(dx*dx+dy*dy+1),i=(y*W+x)*4;O[i]=(-dx*l*.5+.5)*255;O[i+1]=(dy*l*.5+.5)*255;O[i+2]=(l*.5+.5)*255;O[i+3]=255;}
 hg.putImageData(out,0,0);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const nt=new T.CanvasTexture(hc);nt.anisotropy=4;return {map:t,normalMap:nt};};
SC.build=async()=>{const st=K.stage({name:'map',t0:2,exp:.98,fog:0x5a4030,fogD:.01,top:0x8a6a50,hor:0xd8b890,sun:[-.5,.74,.45],sunCol:0xffd8a8,sunI:1.6,hemi:.6,hemiTop:0xf0dcc0,hemiBot:0x5a3a22,cam:[0,23.4,6.5],look:[0,0,.3],fov:38,shC:[0,0,0],shS:9});
 const s=st.scene;const G=new T.Group();G.name='table';s.add(G);K.root=G;const P=K.P3,lo=P.lv()>=2,md=lo?'lo':'hi';
 const tw=new T.MeshStandardMaterial({map:K.plank,color:K.col(0x7c5636),roughness:.62});K.m(new T.BoxGeometry(14,.4,16),tw,0,-.2,0,G);
 const tex=await SC.mapTex();const MWu=7.2,MHu=MWu*MH/MW;
 const cl=K.m(new T.PlaneGeometry(MWu,MHu,20,30),new T.MeshStandardMaterial({map:tex.map,normalMap:tex.normalMap,normalScale:new T.Vector2(2.4,2.4),roughness:.88}),0,.03,-.55,G);cl.rotation.x=-Math.PI/2;cl.userData.keep=1;
 {const Pp=cl.geometry.attributes.position;for(let i=0;i<Pp.count;i++){Pp.setZ(i,(K.noise(Pp.getX(i)*1.3,Pp.getY(i)*1.3)-.5)*.06);}cl.geometry.computeVertexNormals();}
 const toW=(lo,la)=>[(mx(lo)/MW-.5)*MWu,.06,(my(la)/MH-.5)*MHu-.55];SC.toW=toW;
 /* ชายผ้ารุ่ย (พู่ด้ายสามสี) ที่หัว-ท้ายผืน */
 {const b=K.GB2(),n=96,z0=-.55-MHu/2,z1=-.55+MHu/2;for(let i=0;i<n;i++){const x=-MWu/2+MWu*(i+.5)/n,w=MWu/n*.3,c=i%3==0?[.42,.12,.1]:i%3==1?[.62,.54,.36]:[.14,.2,.34];for(const e of[[z0,-1],[z1,1]]){const L=.2+K.h2(i,e[1])*.12,sk=(K.h2(i+3,e[1])-.5)*.06;b.quad([x-w,.03,e[0]],[x+w,.03,e[0]],[x+w+sk,.012,e[0]+e[1]*L],[x-w+sk,.012,e[0]+e[1]*L],K.CELL2.white,[c,c,c,c]);}}b.mesh(0xffffff,G,{ns:1});}
 /* โมเดล: ชุดฮับฉบับ lo (แคชแล้ว) + ชุด mini · prop2/anim ใช้ถ้าโหลดได้ (ปกติแคชจากฮับแล้ว) */
 const [PB,PB2,PV,PN,PP,PM,P2,Z]=await Promise.all([P.load('bld','lo'),P.load('bld2','lo'),P.load('veh','lo'),P.load('nat','lo'),P.load('prop','lo'),P.load('mini',md,0),P.load('prop2',md,0).catch(()=>null),P.zoo(md,0).catch(()=>null)]);
 if(!st.scene)return st;
 /* หมากจิ๋ว: โมเดลย่อส่วนตั้งบนฐานไม้กลึง · fig(ชุด,ชื่อ,ลองจิจูด,ละติจูด,สเกล,หัน,รัศมีฐาน) */
 const fig=(PK,name,lo2,la,sc,ry,br)=>{const p=toW(lo2,la);br*=.74;if(br)P.put(G,PM,'mini_base',p[0],.045,p[2],0,br/.5,{night:false});if(PK)P.put(G,PK,name,p[0],br?.045+.085*br/.5:.06,p[2],ry||0,sc,{night:false});return p;};
 let p=toW(101.9,15.62);const tr=new T.Group();s.add(tr);P.put(tr,PV,'loco',0,0,0,0,1,{night:false,noShadow:true});P.put(tr,PV,'car_a',-3.06,0,0,0,1,{night:false,noShadow:true});
 tr.scale.setScalar(.17);tr.position.set(p[0],.06,p[2]);tr.rotation.y=.45;SC.mini=tr;
 fig(PB,'house_yai',103.15,16.55,.14,.35,.52);fig(PN,'palm_sugar',102.55,17.05,.12,1,.2);fig(PN,'palm_sugar',104.15,16.95,.11,2.4,.2);fig(PB,'field_hut',104.45,15.45,.16,-.5,.34);
 if(P2){fig(P2,'haystack',103.95,16.05,.2,.6,.26);fig(P2,'rack_isan',102.75,15.25,.17,.25,0);fig(P2,'banana',104.5,16.2,.14,1.2,.22);}
 fig(PM,'mini_doi',99.15,19.15,.62,.4,0);fig(PB,'house_north',99.3,17.75,.125,.5,.5);fig(PN,'tree_pine',100.35,18.6,.12,0,.2);fig(PN,'tree_pine',98.45,17.9,.105,1.3,.18);
 fig(PB2,'house_central',100.15,15.55,.12,.35,.48);fig(PB2,'stall_a',99.45,14.55,.14,.8,.3);fig(PV,'boat_row',100.35,13.95,.2,.9,0);
 fig(PB2,'shop_b',99.5,8.95,.15,.6,.36);fig(PV,'boat_kolae',100.85,8.1,.2,.5,0);fig(PN,'palm_coco',98.95,9.75,.12,2,.2);fig(PM,'mini_karst',98.25,8.25,.62,.3,0);fig(PM,'mini_karst',98.0,7.2,.42,1.9,0);
 fig(PP,'crate_fruit',101.75,13.55,.5,.4,.26);fig(PP,'basket_fruit',102.15,12.95,.5,1.4,.2);fig(PN,'tree_rubber',101.45,12.95,.11,.6,.18);
 p=fig(PM,'mini_pin',100.6,14.9,1.05,0,0);
 /* ของบนโต๊ะช่างปัก — วางบนผ้าช่วงทะเล/มุมผืน และขอบโต๊ะที่กล้องเห็น */
 const tp=(name,x,z,ry,sc,y)=>P.put(G,PM,name,x,y==null?.045:y,z,ry||0,sc||1,{night:false});
 tp('lantern',3.72,-6.75,.5,1.35,0);K.glow(G,3.72,.78,-6.75,2.6,0xffb460,.6);{const L=K.plight(0xffb060,1.5,9);L.position.set(3.4,1.5,-6.3);G.add(L);}
 tp('mug',-3.85,-6.6,.8,1.05,0);tp('pincushion',-2.75,-6.5,0,1.25,0);tp('hoop',3.05,4.05,.7,.86);tp('spool_red',2.2,1.75,.9,.9);tp('spool_blue',-3.1,.25,2.2,.82);tp('spool_gold',1.55,3.2,4.1,.72);
 tp('scissors',-2.45,2.55,.95,.95);tp('thimble',-1.9,3.6,0,1.15);tp('thimble',2.95,2.4,0,1);tp('compass',2.75,-.35,.4,.78);tp('coins',-3.05,4.7,.3,.62);tp('tickets',-3.6,6.3,.25,.8,0);tp('pencil',3.3,6.1,2.5,1,0);tp('folded_cloth',4.35,-2.6,.2,1,0);tp('folded_cloth',-4.5,1.8,1.4,.9,0);
 K.marbles(G,3.9,5.2);K.c2(.3,.36,.42,0x6b4a30,K.CELL2.bark,-4.3,.24,-3.9,G,12);K.c2(.2,.24,.14,0x4f3524,null,-4.3,.5,-3.9,G,10);K.c2(.37,.37,.08,0x8a3c35,null,-4.3,.04,-3.9,G,12);
 /* ควายจิ๋วกินหญ้าบนผืนอีสาน (มีกระดูก · ขยับจริง) */
 if(Z){const q=toW(103.85,15.75);P.put(G,PM,'mini_base',q[0],.045,q[2],0,.62,{night:false});P.animal(s,Z,'buffalo',{st,x:q[0],y:.1,z:q[2],ry:.5,s:.2,clip:'Graze'});}
 K.root=null;K.bake(G);K.bake(tr);K.r.shadowMap.needsUpdate=true;return st;};

SC.build=K.guard(SC.build);   /* TEXLEAK L4 */
})();
