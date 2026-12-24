/* ตัวสร้างฉาก "ทุ่งนา + สวนผักหลังบ้านยาย" (H2-3D · ธ.ค. 2026) · พฤติกรรม/แตะ/เซิร์ฟเวอร์ = scenes/farm.js ของ H2-C
   สัญญา: window.FARMB.build(o) → Promise<stage> · stage.farm = F (จุดยึด/หมุด/กล้อง + ตัวตั้งภาพพืช) · FARMB.F = ตัวล่าสุด
     o = ไม่ใส่ | {t:'day'|'eve'|'night', hold:ms} | เวทีที่สร้างแล้ว (มี .scene → สร้างลงเวทีนั้น ไม่สร้างแสง/ฟ้าใหม่)
   พิกัด = โลกเดียวกับหมู่บ้าน (village_build.js): เรือนยาย -3.4,-2.9 (ry .25) · สวนผักในรั้ว x -.9–5.3 z 5.9–10.9 · ทุ่งนา z<-7.5
   เวทีเดียว 3 มุมกล้อง: F.cams.field · F.cams.garden · F.cams.home (ของแต่งบ้าน) · fieldSheet/gardenSheet = มุมเดียวกันแต่ยกแปลงขึ้นครึ่งบนของจอ (ตอนแผ่นล่างเปิด) + F.camFor(id) = มุมใกล้ของแปลง/ช่องวาง (มินิเกม/ลองวาง)
   ---- ตัวตั้งภาพ (ไม่สร้าง mesh ใหม่ — เขียนค่า instance เท่านั้น) ----
   F.rice(id|i,{lv,water,lock,weeds,birds})   lv: 0 ว่าง · 1 กล้าเขียวอ่อน · 2 แตกกอ · 3 ตั้งท้อง · 4 ออกรวง · 5 รวงทอง · 6 ตอซัง (ทศนิยมได้ = โตต่อเนื่อง)
   F.veg(id|i,{crop,st,wilt,wet,lock,weeds,birds})   crop = คีย์ h2_config.crops · st: 0 ว่าง · 1 กล้า · 2 โต · 3 พร้อมเก็บ · wilt 0..1 (ใบเหี่ยว)
        birds: 0 ไม่มี · 1 ลงจิก · 2 บินหนี (ครั้งเดียว)
   F.tool(ชื่อ,on)   compost basket can2 scare gate tak + pole cart bucket (ไร่/สวน · แสดงเมื่อทุ่งขยายเปิด) (คีย์ h2_config.tools)
   F.ext(on) ทุ่งขยาย (B10-3D: แถวไร่ f0–f3 + แถวสวน o0–o3) · F.extPlot(id,{crop,st,lock}) st: 0 ว่าง · 1 เมล็ด · 2 ต้นอ่อน · 3 โต · 4 พร้อมเก็บ
   F.deco.set({slot:d_id}) · F.deco.ghost(d_id,slot|null) · F.deco.slots / .items / .fits(id,slot) / .def(id)
   ช่องของแต่งบ้าน = ชื่อของเซิร์ฟเวอร์ u1–u4 y1–y3 v1 v2 g1 g2 w1 w2 (ชื่อร่างเดิม un1/yd1/… รับผ่าน FARMB.SLOT_ALIAS) · กล้องแนวนอน F.cams.fieldL/gardenL
   เอฟเฟกต์ = sprite มีรูปทรง/แถบน้ำ/โมเดลฟ่อน (ไม่ใช่จุดอนุภาค) · ระดับต่ำ = จำนวนครึ่งเดียว + เงาวงกลมใต้ของหลัก
   F.fx.sheaf(id) ฟ่อนข้าวลอยเข้าเกวียน · F.fx.water(id) น้ำไหลเข้านา · F.fx.dust(id) ฝุ่นตอนเกี่ยว · F.fx.praise(x,y,z) ประกายยายชม · F.fx.cans() เชือกกระป๋องสั่น
   F.pick(x,z) → {kind:'rice'|'veg'|'field'|'orchard',id,i}|null (จุดบนพื้น · field/orchard: id = รหัสเซิร์ฟเวอร์ f0/o0) · F.hf(x,z) ความสูงพื้น · F.ok(x,z) เดินได้
   ชุดโมเดล: assets/h2/farm_<hi|lo>.glb (ของทุ่ง/สวน + ผัก 8×3) · assets/h2/deco_<hi|lo>.glb (ของแต่งบ้าน 27) — โหลดผ่าน K.P3 (ชื่อชุด '../h2/farm' → URL assets/p3/../h2/farm_lo.glb)
     + ชุด P3 เดิม (bld nat prop prop2 anim far) ที่หมู่บ้านโหลดไว้แล้ว (แคช) · เข้าฉาก = lo ทั้งหมด → ระดับกลาง/สูงสตรีม hi แล้วสลับ
   งบ (§15): สูง ≤250 draw/700k · กลาง ≤160/400k · ต่ำ ≤120/260k — ของนิ่งรวมด้วย K.bake · พืช = InstancedMesh (ข้าว 1–2 draw · ผัก ≤1 draw/ชนิด) */
(function(){
const T=THREE,FB=window.FARMB={};
const S_FARM='../h2/farm',S_DECO='../h2/deco';
FB.HAS={farm:true,deco:true};                                  /* มีไฟล์ glb ของ H2 แล้วหรือยัง (ร่าง lo = ยังไม่มี → ใช้ตัวแทนที่สร้างด้วยโค้ด) */
FB.LIGHT={
 day:{exp:1.04,fog:0xd4e6ee,fogD:.0046,top:0x2c7fd8,hor:0xd2e8f2,sun:[-.52,.78,.42],sunCol:0xfff0d4,sunGlow:0xffe8bc,sunI:2.9,hemi:.44,hemiTop:0xcfe0f6,hemiBot:0x8a7a52},
 eve:{exp:1.1,fog:0xe6cfb6,fogD:.0052,top:0x3f74c4,hor:0xffd2a4,sun:[-.7,.42,.38],sunCol:0xffbe84,sunGlow:0xffb878,sunI:2.6,hemi:.4,hemiTop:0xb0bce0,hemiBot:0x7a5644},
 night:{exp:1.18,fog:0x23284a,fogD:.0052,top:0x0b1736,hor:0x3a3a62,sun:[-.35,.72,.4],sunCol:0xaebcdc,sunGlow:0x9aa8d0,sunI:.75,hemi:.5,hemiTop:0x2b3454,hemiBot:0x241a12,night:true}};
/* ---------- FARM35 ไม้เก่า/ใหม่ (BOARD 3.5) — วัสดุเดียวกับ atlas เดิม + โค้ดใน shader (ไม่เพิ่ม texture · ไม่เพิ่มสามเหลี่ยม) ----------
   อายุไม้ (uniform ต่อชิ้น/กลุ่ม): 1 = เก่า (ซีดเทาเงิน · หมอง · ร่องลายลึก · รอยแตก · ตะไคร่โคนเสา/ผิวหงาย) · .5 = ตามภาพต้นฉบับ · 0 = ใหม่ (สีสดอุ่น · ลายไม้คม · ผิวเนียนขึ้น)
   แยกเฉพาะพิกเซล "เนื้อไม้" จากสีของ atlas เอง (โทนอุ่น ไม่เขียว ไม่ขาว/ดำจัด) → หลังคาสังกะสี/ผ้า/ใบไม้ไม่เปลี่ยน · ลายร่อง = high-pass ของ atlas (ตัวอย่าง mip เบลอ) · แตก/ตะไคร่ = noise ตามพิกัดโลก
   โปรแกรม shader เพิ่ม 2 ตัว: ของรวม (K.bake · สีจุดยอด) + instanced — ทุกชิ้นใช้โค้ดเดียวกัน (customProgramCacheKey เดียว) ต่างกันแค่ uniform */
FB.WOOD={field_hut:'hut',weir:'weir',field_gate:'weir',can_poles:'poles',compost_pit:'compost',garden_gate:'fence',fence_bamboo:'fence',fence_post:'fence',oxcart:'cart',coop:'coop',krae:'krae','krae|road':'kraeRoad',lock_sign:'lock',granary:'granary',granary_big:'tool',scarecrow:'tool',bamboo_trough:'tool'};
FB.WOOD_PI={bed_frame:'bed',plot_corner:'plot'};   /* ทีละชิ้นตามแปลง: ล็อก (ยังไม่ซ่อม) = เก่า · ปลดล็อกแล้ว = ใหม่ */
FB.WOOD0={hut:.85,weir:.85,poles:.85,compost:.85,fence:.85,cart:.7,coop:.8,krae:.7,kraeRoad:.75,lock:.92,granary:1,tool:0};
const WVS='vec4 wWP=vec4(transformed,1.);vec3 wWN=objectNormal;\n#ifdef USE_INSTANCING\nwWP=instanceMatrix*wWP;wWN=mat3(instanceMatrix)*wWN;\n#endif\nwWP=modelMatrix*wWP;vWoodP=wWP.xyz;vWoodN=normalize(mat3(modelMatrix)*wWN);\n';
const WNZ='uniform float uWAge;varying vec3 vWoodP;varying vec3 vWoodN;float wWear=0.,wNew=0.;\nfloat wH(vec3 p){p=fract(p*.3183099+vec3(.11,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n'+
 'float wN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(wH(i),wH(i+vec3(1,0,0)),f.x),mix(wH(i+vec3(0,1,0)),wH(i+vec3(1,1,0)),f.x),f.y),mix(mix(wH(i+vec3(0,0,1)),wH(i+vec3(1,0,1)),f.x),mix(wH(i+vec3(0,1,1)),wH(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
const WFS=['{vec3 c=diffuseColor.rgb;const vec3 LW=vec3(.299,.587,.114);float mx=max(c.r,max(c.g,c.b)),Lc=dot(c,LW);',
 'float wm=smoothstep(.36,.5,(c.r-c.b)/max(mx,.02))*(1.-smoothstep(.0,.1,c.g-c.r))*smoothstep(.16,.3,c.g/max(c.r,.01))*smoothstep(.012,.04,mx)*(1.-smoothstep(.7,.92,mx));',   /* เนื้อไม้: อุ่นพอ (ผ้าครีม/ขาวนวลไม่เข้า) ไม่เขียว ไม่แดงจัด (ผ้า/หมอน) ไม่ขาว/ดำจัด */
 'float hp=0.;\n#ifdef USE_MAP\nvec3 cb=texture2D(map,vMapUv,3.).rgb;\n#ifdef USE_COLOR\ncb*=vColor.rgb;\n#endif\nhp=Lc-dot(cb*diffuse,LW);\n#endif\n',
 'float od=smoothstep(.3,1.,uWAge)*wm,nw=(1.-smoothstep(.0,.6,uWAge))*wm;',
 'if(od>.001){vec3 o=mix(c,vec3(Lc)*vec3(1.03,1.,.92)+.004,.7)*.8;',   /* ซีด + หมอง */
 'o*=1.-smoothstep(.0,.04,-hp)*.7;',                                       /* ร่องลายไม้ลึก (ตามลายเดิมของ atlas) */
 'vec3 q=vWoodP*vec3(2.6,.85,2.6);float n1=wN(q*2.4),cr=(1.-smoothstep(.0,.055,abs(n1-.5)))*smoothstep(.38,.62,wN(q*.6+7.3));o*=1.-cr*.75;',   /* รอยแตกเป็นเส้น เป็นหย่อม */
 'float mn=wN(vWoodP*2.6+3.1)*.65+wN(vWoodP*7.3+1.7)*.35,ms=smoothstep(.38,.66,mn)*clamp((1.-smoothstep(.1,1.1,vWoodP.y))*.9+smoothstep(.35,.9,vWoodN.y)*.6+smoothstep(.0,.05,-hp)*.3,0.,1.);',
 'o=mix(o,vec3(.07,.12,.03)*(.7+.7*mn),ms*.88);c=mix(c,o,od);}',        /* ตะไคร่ */
 'if(nw>.001){vec3 n=c+hp*2.4;float ln=dot(n,LW);n=max(mix(vec3(ln),n,1.08)*vec3(1.03,1.,.95),0.);c=mix(c,n,nw);}',   /* ใหม่: สด อุ่น ลายคม */
 'diffuseColor.rgb=c;wWear=od;wNew=nw;}'].join('\n');
const WOBC=function(sh){sh.uniforms.uWAge=this.userData.wU;
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWoodP;varying vec3 vWoodN;').replace('#include <project_vertex>',WVS+'#include <project_vertex>');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+WNZ).replace('#include <color_fragment>','#include <color_fragment>\n'+WFS)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,1.,wWear),.6,wNew);');};
const WKEY=()=>'farm35wood';
FB.woodify=(m,U)=>{if(!m||!m.isMeshStandardMaterial||m.emissiveMap||!m.map)return false;m.onBeforeCompile=WOBC;m.customProgramCacheKey=WKEY;m.userData.wU=U;m.needsUpdate=true;return true;};
/* ---------- ผัง (คงที่ — H2-C/H2-U อ้างได้ก่อน build) ---------- */
/* MAP3 (8 ธ.ค. 2026 · engine/map3.js): ระยะจุดต่อจุด 3 เท่า — 3 กลุ่ม: ลานบ้านยาย (อยู่ที่เดิม · จุดอ้าง O = -1,1.5) · ทุ่งนา (ทุกอย่างอิง X0,ZC → เลื่อน DF) · สวนผัก+แผงรับซื้อ (เลื่อน GX,GZ)
   d = 2*(จุดเกิดของมุมมอง - O): ทุ่ง (6.4,-7.4) → DF = (14.8,-17.8) · สวน (.3,9.25) → GD = (2.6,15.5) · ระหว่างกลุ่ม = ทุ่งหญ้า + ทางลูกรัง FB.PATHS */
const DF=[14.8,-17.8],GD=[2.6,15.5],GX=GD[0],GZ=GD[1],gq=p=>[p[0]+GX,p[1],p[2]+GZ];FB.M3={O:[-1,1.5],DF,GD};
const PW=2.8,PD=4.4,BW=1.25,BD=1.7,X0=9.4+DF[0],ZC=-12.6+DF[1];                 /* X0,ZC = ศูนย์กลางทุ่ง 2×2 (เยื้องขวาของเรือน/ต้นจามจุรี ให้กล้องมองจากลานบ้านไม่ถูกบัง) */
FB.PLOTS=[['r1',X0-1.65,ZC-2.45],['r2',X0+1.65,ZC-2.45],['r3',X0-1.65,ZC+2.45],['r4',X0+1.65,ZC+2.45]].map((q,i)=>({i,id:q[0],kind:'rice',x:q[1],z:q[2],w:PW,d:PD}));
FB.BEDS=[['v1',1.2,7.35],['v2',2.75,7.35],['v3',4.3,7.35],['v4',1.2,9.45],['v5',2.75,9.45],['v6',4.3,9.45]].map((q,i)=>({i,id:q[0],kind:'veg',x:q[1]+GX,z:q[2]+GZ,w:BW,d:BD}));
/* ผัก: n ต้นต่อแปลง (cols×rows) · s ขนาด · proc = รูปตัวแทนตอนยังไม่มี glb */
FB.CROPS={kangkong:{c:4,r:4,s:1,col:0x5fae3c},onion:{c:4,r:4,s:1,col:0x6fba54},coriander:{c:4,r:4,s:1,col:0x7cc24a},yardlong:{c:3,r:2,s:1,col:0x4f9a3a,tall:1},
 chili:{c:3,r:3,s:1,col:0x3f8a34,fr:0xd8342c},tomato:{c:3,r:2,s:1,col:0x4a9438,fr:0xe2452e,tall:1},lemongrass:{c:3,r:2,s:1,col:0x8fbf5a},papaya:{c:2,r:1,s:1,col:0x4f9a40,fr:0xe8a23a,tall:2}};
/* B10-3D ทุ่งขยาย (เกษตรกร · เจ้าของ 10 ธ.ค.): แถวไร่ f0–f3 + แถวสวน o0–o3 ทางตะวันออกของนา (เลยที่จอดอีแต๋น X0+5.3) · id = รหัสแปลงของเซิร์ฟเวอร์ (f0/o0 = ใต้สุด ใกล้ทางเข้านา · ปลดตามลำดับ)
   แสดงเฉพาะเมื่อเซิร์ฟเวอร์ส่ง farm.f2 = 1 (F.ext) · เลเวล/ราคาปลด = S.farm.next ของเซิร์ฟเวอร์ (ไม่มีตารางราคาในไคลเอนต์) */
const XW=2.8,XD=2.3,OW=3.0,XF=X0+8.4,XO=X0+12.8,XZ=[ZC+3.9,ZC+1.3,ZC-1.3,ZC-3.9];
FB.XPLOTS=XZ.map((z,i)=>({i,id:'f'+i,kind:'field',x:XF,z,w:XW,d:XD})).concat(XZ.map((z,i)=>({i:4+i,id:'o'+i,kind:'orchard',x:XO,z,w:OW,d:XD})));
/* พืชไร่/สวน (คีย์ = crops ของเซิร์ฟเวอร์): lay = [คอลัมน์,แถว] ต่อแปลง หรือจุดต้น [x,z] (ไม้ยืนต้น) · tree = ขนาดเงาวงกลมใต้ต้น · dry = ใบเหลืองตอนพร้อมเก็บ */
FB.XCROPS={corn:{lay:[4,3],dry:.45},peanut:{lay:[4,4],dry:.5},cassava:{lay:[3,3]},sugarcane:{lay:[4,3],dry:.15},durian:{lay:[[0,.05]],tree:2.4},
 papaya:{lay:[[-.72,.06],[.72,-.06]],tree:1.1},banana:{lay:[[-.78,0],[.78,.1]],tree:1.5},mango:{lay:[[0,0]],tree:2.3},rubber_cup:{lay:[[-.8,.05],[.8,-.05]],tree:1.2}};
FB.XTOOLS={pole:1,cart:1,bucket:1};   /* เครื่องมือของไร่/สวน (server tools f2) — แสดงเมื่อมี ∧ ทุ่งขยายเปิด */
FB.CAMS={field:{pos:[X0+.6,16.6,ZC+13.0],look:[X0,0,ZC+.5],fov:46},fieldSheet:{pos:[X0+.6,19.5,ZC+17.5],look:[X0,0,ZC+6.2],fov:46},fieldL:{pos:[X0+2.6,9.6,ZC+13.2],look:[X0+2.5,0,ZC-.2],fov:40},garden:{pos:gq([7.3,9.4,20.6]),look:gq([1.9,.3,5.9]),fov:42},gardenSheet:{pos:gq([7.6,10.4,22.0]),look:gq([2.1,.1,10.6]),fov:42},gardenL:{pos:gq([8.6,6.4,17.6]),look:gq([3.4,.6,5.2]),fov:36},home:{pos:[1.2,6.2,10.6],look:[-3.1,1.2,-2.2],fov:42}};
/* ช่องวางของแต่งบ้าน: zone u ใต้ถุน · y ลาน · v ชาน · g สวน/ทุ่ง · w ผนัง/คาน · sz 1 เล็ก 2 กลาง 3 ใหญ่ — พิกัดโลก (อิงเรือนยาย -3.4,-2.9 ry .25) */
const HY=[-3.4,-2.9,.25],HL=(lx,lz)=>[HY[0]+lx*Math.cos(HY[2])+lz*Math.sin(HY[2]),HY[1]-lx*Math.sin(HY[2])+lz*Math.cos(HY[2])];   /* พิกัดท้องถิ่นเรือนยาย (กว้าง 4 ลึก 2.6 ใต้ถุนสูง 1.7 · ชานหน้าซ้าย x -2.1–.38 z 1.4–2.55 พื้น 1.38) → โลก */
const hs=(id,zone,sz,lx,y,lz,ry)=>{const q=HL(lx,lz);return [id,zone,sz,q[0],y,q[1],HY[2]+(ry||0)];};
/* ชื่อช่อง = ของเซิร์ฟเวอร์ (API_LOCK: config/h2/home/slots) u1–u4 ใต้ถุน · y1–y3 ลานหน้าบ้าน · v1 v2 ระเบียง(ชาน) · g1 g2 สวน/ทุ่ง · w1 w2 ผนัง — 13 ช่อง
   u2 = ใต้ชาน (เพดานเตี้ย low:1 → ของสูงวางไม่ได้) · u3 = ริมใต้ถุนด้านข้าง (หันออก ไม่ถูกบันไดบัง) · u4 = โคนเสามุมหน้า · g1 = ใต้ต้นจามจุรี · g2 = ข้างทุ่งนา · w1 = ใต้คานหน้าเรือน · w2 = ผนังด้านข้าง */
FB.SLOTS=[
 hs('u1','u',3,-.9,0,.72,Math.PI/2),hs('u2','u',3,-.86,0,2.0,0),hs('u3','u',2,1.68,0,-.12,Math.PI/2),hs('u4','u',1,2.32,0,.95,.35),
 ['y1','y',3,1.6,0,2.8,-.5],['y2','y',3,-6.6,0,2.4,.5],['y3','y',3,-1.0,0,4.7,0],
 hs('v1','v',1,-1.85,1.42,2.3,.3),hs('v2','v',1,-.45,1.42,1.75,0),
 ['g1','g',3,5.4,0,-.7,.9],['g2','g',3,X0+5.9,0,ZC-.5,-.6],
 hs('w1','w',1,1.2,1.15,1.38,0),hs('w2','w',1,2.07,2.7,.88,Math.PI/2)].map(q=>({id:q[0],zone:q[1],sz:q[2],x:q[3],y:q[4],z:q[5],ry:q[6],low:q[0]=='u2'}));
/* ชื่อช่องร่างแรก (un1 yd1 …) ยังรับได้ → แปลงเป็นชื่อเซิร์ฟเวอร์ */
FB.SLOT_ALIAS={un1:'u1',un2:'u2',uv1:'u2',un3:'u3',un4:'u4',un5:'u4',yd1:'y1',yd2:'y2',yd3:'y3',yd9:'y3',vr1:'v1',vr2:'v2',tr1:'g1',fd1:'g2',fd2:'g2',fd3:'g2',wl1:'w1',wl2:'w2',wl3:'w1',wl4:'w2'};
/* ของ 27 ชิ้น (คีย์ = h2_config.deco.items) → โมเดลชื่อเดียวกับคีย์ในชุด deco · zone ที่วางได้ · ขนาด · glow = เรืองตอนค่ำ */
FB.DECO={d_mat:['u y',2],d_broom:['u y',1],d_marigold:['y v',1],d_kratip:['w',1],d_basket:['u y v',1],d_jar:['y u',2],d_grater:['u y',1],d_mortar:['u y v',1],d_rail:['y',3],d_khrae:['u y',3],
 d_cal:['w',1],d_dragonjar:['y u',2],d_swing:['g',3],d_radio:['v u',1],d_lamp:['w v',1,1],d_cabinet:['u',2,0,1],d_bike:['y g',2],d_vine:['y g',3],d_hut:['g',3],d_loom:['u',3,0,1],d_cart:['y g',3],
 d_scare2:['g',2],d_sign:['y g',1],d_flag:['g y',1,0,0,1.45],d_minicart:['y u v',1],d_kradong:['w',1],d_rooster:['v y u',1]};                     /* [โซน, ขนาด, เรือง, สูง (ห้ามช่อง low), สเกล] */
const DEF={d_loom:'u1',d_khrae:'u2',d_mat:'u2',d_cabinet:'u3',d_grater:'u3',d_mortar:'u4',d_basket:'u4',d_broom:'u4',d_cart:'y1',d_dragonjar:'y1',d_bike:'y1',d_rail:'y2',d_jar:'y2',d_minicart:'y2',d_vine:'y3',d_marigold:'y3',d_sign:'y3',
 d_rooster:'v1',d_radio:'v2',d_kratip:'w1',d_kradong:'w1',d_cal:'w2',d_lamp:'w2',d_swing:'g1',d_hut:'g2',d_scare2:'g2',d_flag:'g2'};
/* ช่องว่างของจอที่ UI ไม่บัง (px): ใต้ HUD (#hud .obs) ถึงเหนือแผ่น (#sheets) — วัดจาก DOM จริงตอนเรียก · ไม่มีแผ่นเปิด = ประมาณแผ่นสูง 30% (จอตั้ง) */
FB.band=()=>{const W=window.innerWidth||390,H=window.innerHeight||844,R=e=>e.getBoundingClientRect(),vis=r=>r.width>6&&r.height>6,Q=q=>[].slice.call(document.querySelectorAll(q));
 /* สิ่งบัง = ลูกชั้นแรก/ชั้นสองของ #hud และ #screen (ป้ายผู้เล่น ป้ายภารกิจ/ฝีมือ/ตลาด รางปุ่มขวา แถบปุ่มล่าง คำใบ้) ไม่นับม่านไล่สี/กล่องเต็มจอ */
 const obs=Q('#hud > *,#screen > *,#screen > * > *').filter(e=>!/shade/.test(String(e.className))).map(R).filter(r=>vis(r)&&!(r.width>=W*.95&&r.height>H*.3)),sh=Q('#sheets > *').map(R).filter(r=>vis(r)&&!(r.top<=2&&r.height>=H-4));
 let x0=10,x1=W-10,y0=8,y1=H-10,side=false;sh.forEach(r=>{if(r.width>W*.75||r.left>W*.02&&r.right<W*.98&&r.width>W*.6)y1=Math.min(y1,r.top-10);else if(r.left>W*.35){x1=Math.min(x1,r.left-10);side=true;}else{x0=Math.max(x0,r.right+10);side=true;}});
 obs.forEach(r=>{if(r.top>H*.5&&r.top<y1&&r.width>W*.2)y1=Math.min(y1,r.top-8);});                                             /* แถบล่าง/คำใบ้ */
 obs.forEach(r=>{if(r.bottom<H*.5&&r.left<W*.5&&r.right>x0+30&&r.left<x1&&r.bottom<y1-60)y0=Math.max(y0,r.bottom+8);});        /* กองป้ายซ้ายบน */
 obs.forEach(r=>{if(r.left>=W*.5&&r.bottom>y0+10&&r.top<y1&&r.width<W*.4)x1=Math.min(x1,r.left-8);});                           /* รางปุ่มขวา */
 if(y1-y0<70){/* ไม่มีช่องระหว่าง HUD กับแผ่น (จอเตี้ย/แผ่นสูง): ใช้ช่องเหนือแผ่น ยอมทับ HUD — ok=false */const yy=Math.max(8,y1-120);return {x0,y0:yy,x1,y1,ok:false,side};}
 return {x0,y0,x1,y1,ok:x1-x0>=90,side};};
/* ---------- พื้น ---------- */
const inR=(x,z,x0,x1,z0,z1)=>x>x0&&x<x1&&z>z0&&z<z1;
const FX0=X0-3.55,FX1=X0+3.55,FZ0=ZC-5.15,FZ1=ZC+5.15,IX=3.1,IZ=4.7;       /* IX,IZ = ครึ่งกว้าง/ลึกด้านในคันนานอก */                        /* ขอบนอกคันนา */
const WAL=[X0-3.9,FZ0-2.7,1.6];                                        /* ปลักควาย x,z,r */
const EX0=XF-XW/2-.3,EX1=XO+OW/2+.3,EZ0=XZ[3]-XD/2-.3,EZ1=XZ[0]+XD/2+.3;   /* B10-3D: ขอบนอกคันดินของไร่+สวน */
const hf=FB.hf=(x,z)=>{let h=(K.noise(x*.3,z*.3)-.5)*.12;const f=K.ss(1.6,0,Math.max(Math.max(FX0-x,x-FX1),Math.max(FZ0-z,z-FZ1)));h*=1-f;   /* ทุ่ง/สวนเรียบ */
 const gx=x-GX,gz=z-GZ,g=K.ss(1.2,0,Math.max(Math.max(-.9-gx,gx-5.3),Math.max(5.9-gz,gz-10.9)));h*=1-g;h-=K.ss(WAL[2],WAL[2]*.45,Math.hypot(x-WAL[0],z-WAL[1]))*.34;return h;};
/* MAP3 ทางลูกรัง: ลานบ้าน → ประตูสวน · ลานบ้าน → หัวคันนา · แยกไปแผงรับซื้อ · ทางเกวียนสวน ↔ ทุ่ง (วงรอบ) */
FB.PATHS=[[[[-1,2.2],[-1.2,8],[-.5,15],[.6,21],[1.25,23.55],[2.3,23.6]],1.2],[[[-1,2.2],[.5,-1],[.15,-4.7],[2.5,-8.5],[6,-12.5],[13,-19],[19.5,-23.4],[X0-2.6,ZC+5.9]],1.2],
 [[[-.5,15],[5,18.3],[9,19.6]],1.0],[[[9,19.6],[14,10],[17,-5],[19.6,-17],[19.5,-23.4]],1.0]];
let PTH=null;const pth=()=>PTH||(PTH=K.MAP3.paths(FB.PATHS)),pathD=(x,z)=>pth().dist(x,z)+.55,inG=(x,z,x0,x1,z0,z1)=>inR(x-GX,z-GZ,x0,x1,z0,z1);
/* COLL (4 ธ.ค. 2026): ข้อมูลชนของทุ่ง/สวน (K.NAV · engine/collide.js · farm.js) — ของ glb ทุกชิ้น (P3.put/inst) ได้รูปทรงอัตโนมัติจาก mesh
   ที่นี่ = เขตตาราง FB.NAVB · FB.walk = ขอบโลก + ปลักควาย + คลองส่งน้ำ · FB.NAVS = แปลงนา (หดจากขอบ .3 ม. → เดินบนคันนาได้ ไม่ลุยกลางนา) + แปลงผัก (หด .1 ม.) */
FB.NAVB=[-12,FZ0-5.5,X0+8,15+GZ];   /* B10-3D: F.ext(true) ขยาย [2] → X0+15.5 (อ่านตอน farm.js สร้างตารางเดิน · ปิด = ขนาดเดิม) */
/* B10-3D: ทุ่งขยายเปิด (FB._ext · ตั้งโดย F.ext) = เดินได้ถึงหลังแถวสวน · ปิด = ขอบเดิม */
const inXR=(x,z)=>x>X0+7&&x<X0+14.9&&z>ZC-6.4&&z<ZC+8.4;
FB._ext=false;
FB.walk=(x,z)=>!(x<-11.5||(x>X0+7.5&&!(FB._ext&&inXR(x,z)))||z<FZ0-5||z>14.5+GZ)&&Math.hypot(x-WAL[0],z-WAL[1])>WAL[2]&&!(Math.abs(x-(X0-4.05))<.45&&Math.abs(z-ZC)<5.7);
FB.NAVS=FB.PLOTS.map(p=>({box:[p.x,p.z,p.w/2-.3,p.d/2-.3,0],tag:'paddy'})).concat(FB.BEDS.map(p=>({box:[p.x,p.z,p.w/2-.1,p.d/2-.1,0],tag:'bed'})));
FB.NAVX=FB.XPLOTS.map(p=>({box:[p.x,p.z,p.w/2-.15,p.d/2-.15,0],tag:p.kind}));   /* ใส่/ถอดจาก FB.NAVS ตาม F.ext */
/* ---------- ต้นข้าว: InstancedMesh เดียว · ระดับการโตเป็นค่า instance (aL) → vertex shader ปั้นความสูง/การแตกกอ/รวง/สี + ลม ---------- */
const riceGeo=(nb,np,seed)=>{const r=K.rng(seed),P=[],C=[],N=[],Gh=[],Bi=[],Po=[],I=[];let v=0;
 for(let b=0;b<nb;b++){const a=b/nb*6.283+r()*.7,ca=Math.cos(a),sa=Math.sin(a),w0=.03+r()*.014,lean=(b<3?.05:.2+r()*.26),h=(b<3?1:.72+r()*.24),rk=b<3?b*.1:(.3+.7*(b-3)/Math.max(1,nb-3));
  for(let k=0;k<4;k++){const t=k/3,w=w0*(1-t*.9),cx=ca*(.035+lean*t*t),cz=sa*(.035+lean*t*t),y=h*t*(1-.14*t),s=.55+.6*t;
   P.push(cx+sa*w,y,cz-ca*w,cx-sa*w,y,cz+ca*w);C.push(s,s,s,s,s,s);N.push(0,1,0,0,1,0);Gh.push(t,t);Bi.push(rk,rk);Po.push(0,0,0,0,0,0);}
  for(let k=0;k<3;k++){const q=v+k*2;I.push(q,q+1,q+3,q,q+3,q+2);}v+=8;}
 for(let p=0;p<np;p++){const a=p/np*6.283+1+r()*.8,ca=Math.cos(a),sa=Math.sin(a),ax=ca*.06,az=sa*.06,ay=.86,L=.24+r()*.07;
  for(let k=0;k<3;k++){const u=k/2,w=.03*(1-u*.35)+.01;P.push(ax,ay,az,ax,ay,az);C.push(1,1,1,1,1,1);N.push(0,1,0,0,1,0);Gh.push(1+u*.5,1+u*.5);Bi.push(0,0);
   Po.push(ca*L*u+sa*w,u,sa*L*u-ca*w,ca*L*u-sa*w,u,sa*L*u+ca*w);}
  for(let k=0;k<2;k++){const q=v+k*2;I.push(q,q+1,q+3,q,q+3,q+2);}v+=6;}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));
 g.setAttribute('gh',new T.Float32BufferAttribute(Gh,1));g.setAttribute('bi',new T.Float32BufferAttribute(Bi,1));g.setAttribute('po',new T.Float32BufferAttribute(Po,3));g.setIndex(I);return g;};
const RICE_C=[0xb9d86a,0xa9d45e,0x5fb03c,0x3f9136,0x5c9c36,0xd2aa3a,0xc9b274],RICE_P=[0xa9c462,0xe9b136];
const riceMat=(night,HIT)=>{const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),U={uRC:{value:RICE_C.map(h=>K.col(h))},uPC:{value:RICE_P.map(h=>K.col(h,.02))}};
 m.onBeforeCompile=sh=>{sh.uniforms.uTime=K.U.uTime;sh.uniforms.uRC=U.uRC;sh.uniforms.uPC=U.uPC;sh.uniforms.uHit=HIT;
  sh.vertexShader=`uniform float uTime;uniform vec3 uRC[7];uniform vec3 uPC[2];uniform float uHit[4];attribute float gh;attribute float bi;attribute vec3 po;attribute vec3 aL;
const float RH[7]=float[7](.0,.26,.5,.74,.92,.86,.13);const float RS[7]=float[7](.3,.34,1.,.92,.86,1.06,.55);const float RN[7]=float[7](.3,.42,1.,1.,1.,1.,1.);
`+sh.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
  {float L=clamp(aL.x,0.,6.);int li=int(floor(L));int lj=min(li+1,6);float lf=L-float(li);vec3 c=mix(uRC[li],uRC[lj],lf);
   float isP=step(1.,gh);c=mix(c,mix(uPC[0],uPC[1],smoothstep(4.,5.,L)),isP);c*=(.74+.24*aL.y);vColor.rgb*=c;}`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
  {float L=clamp(aL.x,0.,6.);int li=int(floor(L));int lj=min(li+1,6);float lf=L-float(li);
   float hh=mix(RH[li],RH[lj],lf)*(.86+.28*aL.y),sp=mix(RS[li],RS[lj],lf),nb=mix(RN[li],RN[lj],lf);
   {float e=uTime-uHit[int(aL.z+.5)];if(e>0.&&e<.75){float sq=e<.16?1.-.32*sin(e/.16*1.5708):e<.3?.68+.56*((e-.16)/.14):1.24-.24*smoothstep(.3,.75,e);hh*=sq;sp*=mix(1.,1./sq,.6);}}
   float show=step(bi,nb)*step(.01,L);float ps=smoothstep(3.3,4.,L)*step(L,5.5)*show;float dr=smoothstep(4.,5.,L);
   vec3 p=vec3(position.x*sp,position.y*hh,position.z*sp)*show;
   p.xz+=po.xz*ps*(.85+.3*dr);p.y+=(.16*po.y-(.12+.3*dr)*po.y*po.y)*ps;
   vec3 wp=(modelMatrix*instanceMatrix*vec4(p,1.)).xyz;
   float gust=.55+.45*sin(dot(wp.xz,vec2(.19,.08))-uTime*.9);
   float a=sin(uTime*1.3+wp.x*.35+wp.z*.25)*.6+sin(uTime*4.1+wp.x*2.3+wp.z*1.7)*.16;
   float b=gh*gh*hh*${night?'.6':'1.'}*(1.+.35*dr);
   p.x+=(a*.3+.1)*b*gust;p.z+=(a*.15+.04)*b*gust;p.y-=abs(a)*.07*b*gust;transformed=p;}`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);');};
 m.customProgramCacheKey=()=>'h2rice'+(night?'n':'d');return m;};
/* ผืนต้นข้าว: pts=[[x,y,z,สเกล,แปลง]] → {im, set(แปลง,lv)} */
const riceField=(parent,pts,nb,np,seed,night,HIT)=>{const n=pts.length,geo=riceGeo(nb,np,seed),im=new T.InstancedMesh(geo,riceMat(night,HIT),n),d=new T.Object3D(),r=K.rng(seed+5),A=new Float32Array(n*3);
 pts.forEach((q,i)=>{d.position.set(q[0],q[1],q[2]);d.rotation.y=r()*6.28;const s=q[3]*(.9+r()*.25);d.scale.set(s,s,s);d.updateMatrix();im.setMatrixAt(i,d.matrix);A[i*3]=0;A[i*3+1]=r();A[i*3+2]=q[4];});
 const at=new T.InstancedBufferAttribute(A,3);at.setUsage(T.DynamicDrawUsage);geo.setAttribute('aL',at);im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;im.name='h2rice';parent.add(im);
 return {im,set(pl,lv){for(let i=0;i<n;i++)if(pts[i][4]===pl)A[i*3]=lv;at.needsUpdate=true;}};};
/* ---------- ผัก: InstancedMesh ต่อชนิด · เรขาคณิต = 3 ระดับรวมกัน (vs ต่อจุด) · aS ต่อ instance = (ระดับ, เหี่ยว) → shader ซ่อนระดับอื่น ---------- */
const vegPatch=(m,night)=>{m.onBeforeCompile=sh=>{sh.uniforms.uTime=K.U.uTime;
  sh.vertexShader='uniform float uTime;attribute float vs;attribute vec2 aS;varying float vWilt;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float on=step(abs(vs-aS.x),.5);vWilt=aS.y;float hy=max(0.,transformed.y);
   transformed.xz*=1.+.22*aS.y*min(1.,hy*2.);transformed.y*=1.-.4*aS.y;
   vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);float ph=uTime*1.4+ip.x*1.7+ip.z*1.3;
   transformed.x+=sin(ph)*.035*hy*${night?'.5':'1.'};transformed.z+=cos(ph*.8)*.025*hy;transformed*=on;}`);
  sh.fragmentShader='varying float vWilt;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.66,.3)*(l*1.25+.05),vWilt*.72);}');};
 m.customProgramCacheKey=()=>'h2veg'+(night?'n':'d')+(m.map?'m':'c');return m;};
/* รวมเรขาคณิต 3 ระดับ (แต่ละระดับ = รายการ BufferGeometry) → เรขาคณิตเดียว + attribute vs */
const vegMerge=stages=>{let nv=0,ni=0;stages.forEach(L=>L.forEach(g=>{nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;}));
 const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),C=new Float32Array(nv*3).fill(1),V=new Float32Array(nv),I=new Uint32Array(ni);let bv=0,bi=0;
 stages.forEach((L,s)=>L.forEach(g=>{const a=g.attributes,n=a.position.count;P.set(a.position.array.subarray(0,n*3),bv*3);if(a.normal)N.set(a.normal.array.subarray(0,n*3),bv*3);
  if(a.uv)for(let i=0;i<n;i++){U[(bv+i)*2]=a.uv.getX(i);U[(bv+i)*2+1]=a.uv.getY(i);}if(a.color)for(let i=0;i<n;i++){C[(bv+i)*3]=a.color.getX(i);C[(bv+i)*3+1]=a.color.getY(i);C[(bv+i)*3+2]=a.color.getZ(i);}
  for(let i=0;i<n;i++)V[bv+i]=s+1;const ix=g.index,c=ix?ix.count:n;for(let j=0;j<c;j++)I[bi+j]=(ix?ix.getX(j):j)+bv;bv+=n;bi+=c;}));
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('vs',new T.BufferAttribute(V,1));g.setIndex(new T.BufferAttribute(I,1));
 g.computeBoundingSphere();return g;};
/* ตัวแทนผัก (ยังไม่มี glb): กอใบ 3 ขนาด + ผลเป็นจุดสี */
const vegProc=(k)=>{const c=FB.CROPS[k],col=K.col(c.col),fr=c.fr?K.col(c.fr):null,r=K.rng(k.length*31+7),st=[];
 for(let s=0;s<3;s++){const sc=[.34,.7,1][s]*(c.tall==2?1.7:c.tall?1.15:.5),nl=5+s*2,P=[],C=[],N=[];
  const tri=(a,b,d,cc,sh)=>{[a,b,d].forEach((q,i)=>{P.push(q[0],q[1],q[2]);const k2=sh[i];C.push(cc.r*k2,cc.g*k2,cc.b*k2);N.push(0,1,0);});};
  if(c.tall)tri([-.02,0,0],[.02,0,0],[0,sc,0],K.col(0x8a7448),[.7,.7,1]);
  for(let i=0;i<nl;i++){const a=i/nl*6.283+r(),ca=Math.cos(a),sa=Math.sin(a),L=sc*(c.tall?.42:.62)*(.8+r()*.4),y0=c.tall?sc*(.45+.5*r()):.02,w=L*.34;
   tri([0,y0,0],[ca*L*.6+sa*w,y0+L*.42,sa*L*.6-ca*w],[ca*L,y0+L*.3,sa*L],col,[.62,.95,1.1]);tri([0,y0,0],[ca*L,y0+L*.3,sa*L],[ca*L*.6-sa*w,y0+L*.42,sa*L*.6+ca*w],col,[.62,1.1,.9]);}
  if(fr&&s==2)for(let i=0;i<5;i++){const a=r()*6.283,q=sc*.3,x=Math.cos(a)*q,z=Math.sin(a)*q,y=c.tall?sc*(.5+.3*r()):sc*.3,e=sc*(c.tall==2?.1:.07);tri([x-e,y,z],[x+e,y,z],[x,y+e*1.6,z],fr,[.8,.8,1.1]);tri([x,y,z-e],[x,y,z+e],[x,y+e*1.6,z],fr,[.8,.8,1.1]);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));st.push([g]);}
 return vegMerge(st);};
/* ---------- เอฟเฟกต์มีรูปทรง: แผ่น sprite รวมเป็น mesh เดียวต่อชนิด (1 draw เฉพาะตอนเล่น · เวลาเริ่มเป็น uniform → CPU 0)
   shape: puff ก้อนฝุ่น · star ประกาย 4 แฉก · ring วงน้ำ/วงแสง (นอนราบ) · sliver เศษฟาง (หมุนปลิว) · leaf ใบ/แกลบ · drop ละอองน้ำ
   mode: arc ลอยโค้งจาก A→B · rise ลอยขึ้นบาน · toss สาดขึ้นแล้วร่วง · flow ไหลจาก A→B · ring ขยายอยู่กับที่ · ระดับต่ำ = จำนวนครึ่งเดียว รูปแบบเดิม ---------- */
const SHAPE={puff:'a=texture2D(map,vUv*.5+.5).a;',star:'float d=abs(p.x)*abs(p.y);a=smoothstep(.035,.0,d)*smoothstep(1.,.2,length(p))+smoothstep(.34,.0,length(p))*.85;',
 ring:'float l=length(p);a=smoothstep(.13,.0,abs(l-.82))*.9+smoothstep(.08,.0,abs(l-.5))*.35;',sliver:'a=step(abs(p.y),.13)*step(abs(p.x),.95)*(.75+.25*step(0.,p.y));',leaf:'a=step(length(p*vec2(1.,2.1)),1.)*(.8+.2*step(0.,p.y));',drop:'a=smoothstep(1.,.45,length(p));'};
const MODE={arc:'c=mix(uA,uB,u*u*(3.-2.*u))+(aR.xyz-.5)*uSz*(1.-u*.7);c.y+=sin(u*3.14159)*(1.5+aR.y);',rise:'c=uA+(aR.xyz-.5)*uSz+vec3((aR.x-.5)*u*1.3,u*(.5+aR.y*1.2),(aR.z-.5)*u*1.3);',
 toss:'c=uA+(aR.xyz-.5)*uSz+vec3((aR.w-.5)*2.6*u,max(.05-uA.y,(1.5+aR.y*1.8)*u-(2.6+aR.z)*u*u),(aR.x-.5)*2.6*u);',flow:'c=mix(uA,uB,u)+(aR.xyz-.5)*uSz;c.y+=sin(u*3.14159)*.22;',
 rest:'float uu=min(1.,u*5.);c=uA+(aR.xyz-.5)*uSz+vec3((aR.w-.5)*1.6*uu,0.,(aR.x-.5)*1.6*uu);c.y=max(uB.y,uA.y+(1.2+aR.y)*uu-(1.2+aR.y+uA.y-uB.y)*uu*uu);',ring:'c=uB+(aR.xyz-.5)*uSz;'};
const fxSprite=(n,o)=>{const P=new Float32Array(n*12),Cn=new Float32Array(n*8),A=new Float32Array(n*16),I=[],r=K.rng(o.seed||3),CR=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
 for(let i=0;i<n;i++){const a=[r(),r(),r(),r()];for(let k=0;k<4;k++){Cn.set(CR[k],(i*4+k)*2);A.set(a,(i*4+k)*4);}I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('corner',new T.BufferAttribute(Cn,2));g.setAttribute('aR',new T.BufferAttribute(A,4));g.setIndex(I);
 const U={uTime:K.U.uTime,uLin:K.U.uLin,map:{value:K.puffTex},uT0:{value:-99},uDur:{value:o.dur||1.4},uA:{value:new T.Vector3()},uB:{value:new T.Vector3()},uSz:{value:new T.Vector3(1,1,1)},uCol:{value:K.col(o.col,0)},uCol2:{value:K.col(o.col2||o.col,0)},uSize:{value:o.size||.2},uOp:{value:o.op||1}};
 const flat=o.shape=='ring',spin=o.shape=='sliver'||o.shape=='leaf',asp=o.shape=='sliver'?'vec2(1.,.22)':o.shape=='leaf'?'vec2(1.,.55)':'vec2(1.)',grow=o.grow||(o.shape=='puff'?'(.45+u*1.3)':flat?'(.15+u*1.1)':o.shape=='star'?'sin(u*3.14159)':'1.'),still=o.mode=='rest';
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:o.add?T.AdditiveBlending:T.NormalBlending,uniforms:U,
  vertexShader:`attribute vec2 corner;attribute vec4 aR;uniform float uTime,uT0,uDur,uSize;uniform vec3 uA,uB,uSz;varying vec2 vUv;varying float vA;varying float vK;
void main(){float t=(uTime-uT0)/uDur-aR.x*${(o.stagger==null?.35:o.stagger).toFixed(2)};float u=clamp(t,0.,1.);vK=aR.z;vUv=corner*2.;vec3 c;${MODE[o.mode]}
 float s=uSize*(.6+aR.z*.8)*${grow};float an=${spin?(still?'aR.w*6.283+min(1.,u*5.)*(4.+aR.y*9.)':'aR.w*6.283+uTime*(2.+aR.y*7.)'):'0.'};vec2 q=corner*${asp};q=vec2(q.x*cos(an)-q.y*sin(an),q.x*sin(an)+q.y*cos(an))*s;
 ${flat||still?'vec4 mv=modelViewMatrix*vec4(c+vec3(q.x,0.,q.y)'+(still?'*step(.2,u)+vec3(q.x,q.y,0.)*(1.-step(.2,u))':'')+',1.);':'vec4 mv=modelViewMatrix*vec4(c,1.);mv.xy+=q;'}
 vA=step(0.,t)*step(t,1.)*${o.grow&&flat?'smoothstep(0.,.3,u)':flat?'(1.-u)':o.shape=='puff'?'sin(u*3.14159)':still?'smoothstep(0.,.02,u)*(1.-smoothstep(.8,1.,u))':'smoothstep(0.,.12,u)*(1.-smoothstep(.75,1.,u))'};gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D map;uniform vec3 uCol,uCol2;uniform float uOp,uLin;varying vec2 vUv;varying float vA;varying float vK;
void main(){vec2 p=vUv;float a=0.;${SHAPE[o.shape]}a*=vA*uOp;if(a<.01)discard;gl_FragColor=vec4(mix(uCol,uCol2,vK),a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
 const me=new T.Mesh(g,m);me.frustumCulled=false;me.name='h2fx:'+o.shape;me.visible=false;me.renderOrder=4;me.userData.tEnd=-1;
 me.fire=(a,b,sz,dl)=>{dl=dl||0;U.uA.value.set(a[0],a[1],a[2]);U.uB.value.set(b[0],b[1],b[2]);U.uSz.value.set(sz[0],sz[1],sz[2]);U.uT0.value=K.U.uTime.value+dl;g.setDrawRange(0,(K.P3.lv()>=2?Math.ceil(n/2):n)*6);me.visible=true;me.userData.tEnd=K.U.uTime.value+dl+U.uDur.value*(1.05+(o.stagger==null?.35:o.stagger));};return me;};
/* สายน้ำไหลเข้านา: แถบโค้งจากปากราง/คันนาลงผิวน้ำ ลายฟองวิ่งตามเวลา */
const fxRibbon=()=>{const g=new T.PlaneGeometry(1,1,10,1),U={uTime:K.U.uTime,uT0:{value:-99},uDur:{value:2.8},uA:{value:new T.Vector3()},uB:{value:new T.Vector3()},uCol:{value:K.col(0xbfe6f0,0)},uCol2:{value:K.col(0xffffff,0)}};
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,
  vertexShader:'uniform float uTime,uT0,uDur;uniform vec3 uA,uB;varying vec2 vUv;varying float vA;void main(){vUv=uv;float u=uv.x;float t=(uTime-uT0)/uDur;vec3 c=mix(uA,uB,u);c.y=mix(uA.y,uB.y,u*u)+sin(u*3.14159)*.1;vec3 d=normalize(vec3(-(uB.z-uA.z),0.,uB.x-uA.x));c+=d*(uv.y-.5)*(.04+.24*smoothstep(.05,.4,t))*(1.+.5*u);vA=smoothstep(0.,.15,t)*(1.-smoothstep(.8,1.,t))*step(u,t*4.);gl_Position=projectionMatrix*modelViewMatrix*vec4(c,1.);}',
  fragmentShader:'uniform float uTime;uniform vec3 uCol,uCol2;varying vec2 vUv;varying float vA;void main(){float f=sin(vUv.x*26.-uTime*14.+sin(vUv.y*9.)*1.5)*.5+.5;float e=smoothstep(.5,.2,abs(vUv.y-.5));gl_FragColor=vec4(mix(uCol,uCol2,smoothstep(.55,.9,f)),(.55+.4*f)*e*vA);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
 const me=new T.Mesh(g,m);me.frustumCulled=false;me.name='h2fx:ribbon';me.visible=false;me.renderOrder=4;me.userData.tEnd=-1;
 me.fire=(a,b)=>{U.uA.value.set(a[0],a[1],a[2]);U.uB.value.set(b[0],b[1],b[2]);U.uT0.value=K.U.uTime.value;me.visible=true;me.userData.tEnd=K.U.uTime.value+U.uDur.value;};return me;};
/* ฟ่อนข้าวลอยเข้าเกวียน: โมเดลฟ่อนจริง (instanced) หมุนตีลังกาตามโค้ง — ใช้เมื่อมีชุด farm */
const sheafMat=(base)=>{const m=base.clone(),U={uT0:{value:-99},uA:{value:new T.Vector3()},uB:{value:new T.Vector3()},uSz:{value:new T.Vector3()}};m.userData.U=U;m.onBeforeCompile=sh=>{sh.uniforms.uTime=K.U.uTime;sh.uniforms.uT0=U.uT0;sh.uniforms.uA=U.uA;sh.uniforms.uB=U.uB;sh.uniforms.uSz=U.uSz;
  sh.vertexShader='uniform float uTime,uT0;uniform vec3 uA,uB,uSz;attribute vec3 aR;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float t=(uTime-uT0)/1.5-aR.x*.5;float u0=clamp(t,0.,1.);float u=smoothstep(.1,1.,u0);float sc=step(0.,t)*step(t,1.)*smoothstep(0.,.06,u0)*(1.-smoothstep(.94,1.,u0))*1.35;
   float st=1.+.4*sin(u*3.14159)-.35*(1.-smoothstep(0.,.1,u0))-.3*smoothstep(.9,1.,u0);transformed.y*=st;transformed.xz*=1./sqrt(max(.4,st));
   float an=u*6.283*(1.+aR.y);float cs=cos(an),sn=sin(an);vec3 p=transformed-vec3(0.,.3,0.);p=vec3(p.x*cs-p.y*sn,p.x*sn+p.y*cs,p.z)*sc;
   vec3 ctr=mix(uA,uB,u*u*(3.-2.*u))+(aR-.5)*uSz*(1.-u);ctr.y+=sin(u*3.14159)*(2.+aR.z);transformed=p+ctr;}`);};m.customProgramCacheKey=()=>'h2sheaf';return m;};
/* ---------- นกกระจาบ: InstancedMesh 1 draw · ปีกกระพือ/บินหนีใน vertex shader ---------- */
const birdGeo=()=>{const P=[],C=[],N=[],W=[];const tri=(a,b,c,col,w)=>{[a,b,c].forEach((q,i)=>{P.push(q[0],q[1],q[2]);C.push(col[0],col[1],col[2]);N.push(0,1,0);W.push(w[i]);});};
 const br=[.62,.46,.24],yl=[.92,.74,.24],dk=[.36,.26,.16];
 tri([-.1,.05,0],[.1,.07,0],[0,.1,.045],br,[0,0,0]);tri([-.1,.05,0],[0,.1,-.045],[.1,.07,0],br,[0,0,0]);tri([-.1,.05,0],[.1,.07,0],[0,.02,0],yl,[0,0,0]);
 tri([.1,.07,0],[.16,.1,0],[.1,.12,0],yl,[0,0,0]);tri([.16,.1,0],[.2,.09,0],[.16,.085,0],dk,[0,0,0]);tri([-.1,.05,0],[-.2,.06,.03],[-.2,.06,-.03],dk,[0,0,0]);
 tri([-.04,.09,.03],[.06,.09,.03],[0,.1,.2],dk,[0,0,1]);tri([-.04,.09,-.03],[0,.1,-.2],[.06,.09,-.03],dk,[0,0,-1]);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('wg',new T.Float32BufferAttribute(W,1));return g;};
const birdMat=()=>{const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=sh=>{sh.uniforms.uTime=K.U.uTime;
  sh.vertexShader='uniform float uTime;attribute float wg;attribute vec3 aB;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float md=aB.x,ph=aB.y,ft=max(0.,uTime-aB.z);float fly=step(1.5,md);float on=step(.5,md)*(1.-fly*smoothstep(2.2,2.6,ft));
   float ar=(1.-fly)*(1.-clamp(ft/1.5-ph*.4,0.,1.));float air=max(fly,step(.02,ar));
   float flap=mix(sin(uTime*3.+ph*9.)*.12,sin(uTime*26.+ph*9.)*.9,air);transformed.y+=abs(wg)*flap*.16;transformed.z*=1.-abs(wg)*abs(flap)*.25*fly;
   float peck=(1.-air)*max(0.,sin(uTime*5.+ph*20.))*step(.55,fract(uTime*.31+ph));transformed.y-=peck*.05*step(.02,transformed.x);transformed.y+=(1.-fly)*abs(sin(uTime*2.3+ph*13.))*.03;
   transformed.y+=fly*(ft*ft*1.1+ft*.9);transformed.x+=fly*ft*(2.4+ph*2.);transformed.z+=fly*sin(ft*5.+ph*6.)*.35;
   vec3 offW=ar*ar*vec3(-7.-ph*3.,3.4+ph*1.6,2.5+ph)+sin(ar*3.14159)*ar*vec3(0.,1.2,-3.2);transformed+=transpose(mat3(instanceMatrix))*offW/1.5625;transformed*=on;}`);};
 m.customProgramCacheKey=()=>'h2bird2';return m;};
/* ---------- B10-3D พืชไร่/สวน: โค้ดโพลีต่ำ 1 เรขาคณิตต่อชนิด → InstancedMesh 1 draw ต่อชนิดที่ปลูกอยู่ (ไม่ใช้ texture) ----------
   ทุกระดับอยู่ในเรขาคณิตเดียว: vr = ช่วงระดับที่ส่วนนั้นแสดง [จาก,ถึง] · aS ต่อ instance = (ระดับ, ใบเหลือง 0..1) → ส่วนที่ไม่ตรงระดับ = สเกล 0 ใน vertex shader
   ระดับ: 1 เมล็ด/ท่อนพันธุ์ (เนินดิน+หน่อ/หลักไม้ไผ่) · 2 ต้นอ่อน · 3 โตเต็มที่ · 4 พร้อมเก็บ (ฝัก/หัว/ผล/ก้อนยางในถ้วย) · ไม้ยืนต้นเก็บแล้ว = ค้างที่ 3 จนผลรอบใหม่ (re) สุก
   lf = น้ำหนักลมไหว (ใบ 1 · ลำต้น/ผล 0) · ผล/ฝักหันหน้า +z (ทางกล้อง) ให้อ่านออกจากมุมสูง */
const XICO=new T.IcosahedronGeometry(1,0),XOCT=new T.OctahedronGeometry(1,0),UPN=[0,1,0];
const XB=()=>{const P=[],C=[],N=[],V=[],W=[],o={
 t(a,b,c,col,r,lf,n){P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);const q=K.col(col),m3=Array.isArray(n[0]);for(let i=0;i<3;i++){const m=m3?n[i]:n;C.push(q.r,q.g,q.b);N.push(m[0],m[1],m[2]);V.push(r[0],r[1]);W.push(lf||0);}return o;},
 /* ใบ (ว่าว 2 สามเหลี่ยม): โคน B · ทิศ a · ยาว L · กว้าง w · ยก ri · ปลายตก dr */
 leaf(B,a,L,w,ri,dr,col,r,lf){const c=Math.cos(a),s=Math.sin(a),M=[B[0]+c*L*.5,B[1]+ri*.8,B[2]+s*L*.5],E=[B[0]+c*L,B[1]+ri-dr,B[2]+s*L],n=[c*.3,1,s*.3],f=lf==null?1:lf;
  return o.t(B,[M[0]-s*w/2,M[1],M[2]+c*w/2],E,col,r,f,n).t(B,E,[M[0]+s*w/2,M[1],M[2]-c*w/2],col,r,f,n);},
 /* ใบพาย (กล้วย · 4 สามเหลี่ยม ปลายมน) */
 paddle(B,a,L,w,ri,dr,col,r){const c=Math.cos(a),s=Math.sin(a),at=(u,h,k)=>[B[0]+c*L*u-s*w*k,B[1]+h,B[2]+s*L*u+c*w*k],n=[c*.25,1,s*.25],L1=at(.3,ri*.7,.42),R1=at(.3,ri*.7,-.42),L2=at(.78,ri*.9-dr*.5,.5),R2=at(.78,ri*.9-dr*.5,-.5),E=at(1,ri-dr,0);
  return o.t(B,L1,R1,col,r,1,n).t(L1,L2,R2,col,r,1,n).t(L1,R2,R1,col,r,1,n).t(L2,E,R2,col,r,1,n);},
 /* ใบแฉกแบบฝ่ามือ (มันสำปะหลัง/มะละกอ): k แฉกรอบทิศ a · แฉกละ 2 สามเหลี่ยม */
 palm(B,a,L,k,col,r,dr){for(let i=0;i<k;i++){const u=i-(k-1)/2,b=a+u*(k>3?.5:.6),c=Math.cos(b),s=Math.sin(b),w=L*.15,E=[B[0]+c*L,B[1]-(dr||.25)*L*(.6+.8*Math.abs(u)/k),B[2]+s*L],M=[B[0]+c*L*.5,B[1]+L*.06,B[2]+s*L*.5],l=[M[0]-s*w,M[1],M[2]+c*w],q=[M[0]+s*w,M[1],M[2]-c*w];
   o.t(B,l,q,col,r,1,UPN).t(l,E,q,col,r,1,UPN);}return o;},
 /* ลำต้นเหลี่ยม ns ด้าน (ไม่มีฝา) y0→y1 · ปลายเอน dx,dz */
 stem(x,z,y0,y1,r0,r1,ns,col,r,lf,dx,dz){dx=dx||0;dz=dz||0;for(let i=0;i<ns;i++){const a0=i/ns*6.2832+.3,a1=(i+1)/ns*6.2832+.3,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1),
   A=[x+c0*r0,y0,z+s0*r0],B=[x+c1*r0,y0,z+s1*r0],Cc=[x+dx+c1*r1,y1,z+dz+s1*r1],D=[x+dx+c0*r1,y1,z+dz+s0*r1],n0=[c0,.15,s0],n1=[c1,.15,s1];
   o.t(A,B,Cc,col,r,lf,[n0,n1,n1]).t(A,Cc,D,col,r,lf,[n0,n1,n0]);}return o;},
 /* ก้อน (พุ่มใบ ico 20 / ผล oct 8 สามเหลี่ยม): สีล่าง→บน · ry หมุนรอบแกนตั้ง */
 blob(c,R,col,col2,r,lf,seed,oct,ry){const g=oct?XOCT:XICO,p=g.attributes.position,rn=K.rng(seed||1),J={},cr=Math.cos(ry||0),sr=Math.sin(ry||0);
  for(let i=0;i<p.count;i+=3){const v=[0,1,2].map(k=>{const vx=p.getX(i+k),vy=p.getY(i+k),vz=p.getZ(i+k),key=Math.round(vx*99)+','+Math.round(vy*99)+','+Math.round(vz*99);if(J[key]==null)J[key]=oct?1:.86+rn()*.28;
     const j=J[key],lx=vx*R[0]*j,lz=vz*R[2]*j;return {p:[c[0]+lx*cr+lz*sr,c[1]+vy*R[1]*j,c[2]-lx*sr+lz*cr],n:[vx*cr+vz*sr,vy,-vx*sr+vz*cr]};});
   const my=(v[0].n[1]+v[1].n[1]+v[2].n[1])/3;o.t(v[0].p,v[1].p,v[2].p,new T.Color(col2==null?col:K.mix(col,col2,my*.5+.5)).multiplyScalar(oct?1:.88+rn()*.22),r,lf,[v[0].n,v[1].n,v[2].n]);}return o;},
 /* เนินดิน (พีระมิด 4 ด้าน) */
 mound(x,z,R,h,col,r){for(let i=0;i<4;i++){const a0=i*1.5708+.785,a1=a0+1.5708,am=(a0+a1)/2;o.t([x+Math.cos(a0)*R,0,z+Math.sin(a0)*R],[x+Math.cos(a1)*R,0,z+Math.sin(a1)*R],[x,h,z],col,r,0,[Math.cos(am)*.6,.8,Math.sin(am)*.6]);}return o;},
 /* จุดบนผิวพุ่มรี (ใส่ผลให้โผล่พ้นใบ): ทิศ th (0 = +x · π/2 = +z ทางกล้อง) · เงย ph */
 on(c,R,th,ph,k){k=k||1.08;return [c[0]+R[0]*Math.cos(th)*Math.cos(ph)*k,c[1]+R[1]*Math.sin(ph)*k,c[2]+R[2]*Math.sin(th)*Math.cos(ph)*k];},
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));
  g.setAttribute('vr',new T.Float32BufferAttribute(V,2));g.setAttribute('lf',new T.Float32BufferAttribute(W,1));g.computeBoundingSphere();return g;}};return o;};
const XSL=0x7a4a2c,XBM=0xc8b070,XSP=0x8cc84a,S1=[1,1],S2=[2,2],S3=[3,3],S34=[3,4],S4=[4,4];   /* ดินเนิน · หลักไม้ไผ่ · หน่ออ่อน · ช่วงระดับ */
const XGEO={
 corn(o){o.mound(0,0,.12,.07,XSL,S1).leaf([0,.05,0],0,.13,.05,.07,0,XSP,S1).leaf([0,.05,0],3.14,.13,.05,.07,0,XSP,S1);
  o.stem(0,0,0,.36,.022,.016,3,0x86b44a,S2,.4);for(let i=0;i<4;i++)o.leaf([0,.1+i*.07,0],i*2.4,.3,.07,.12,.1,0x63a33a,S2);
  o.stem(0,0,0,1.6,.04,.024,3,0x7fae48,S34,.3);for(let i=0;i<6;i++)o.leaf([0,.28+i*.2,0],i*2.5+.4,.56-i*.03,.1,.2,.34,0x5c9c36,S34);
  for(let i=0;i<3;i++)o.leaf([0,1.58,0],i*2.1,.2,.03,.2,.05,0xd8c27a,S34,.6);                                                     /* ช่อดอกตัวผู้ */
  for(const q of [[.75,1.2],[1.0,2.2]]){const c=Math.cos(q[1])*.08,s=Math.sin(q[1])*.08;o.blob([c,q[0],s],[.075,.2,.075],0xc4c060,0xe4d474,S4,.2,3,true).blob([c*1.4,q[0]+.21,s*1.4],[.04,.06,.04],0x8a5a2a,null,S4,.2,4,true);}},   /* ฝัก + ไหม */
 peanut(o){o.mound(0,0,.1,.05,XSL,S1).leaf([0,.04,0],.8,.08,.05,.05,0,XSP,S1).leaf([0,.04,0],3.9,.08,.05,.05,0,XSP,S1);
  for(let i=0;i<5;i++)o.leaf([0,.02,0],i*1.26,.12,.08,.07,.01,0x6aac44,S2);
  for(let i=0;i<8;i++)o.leaf([0,.03+(i%2)*.05,0],i*.785+(i%2)*.4,.2-(i%2)*.05,.11,.15,.05,0x4f9a38,S34);
  for(let i=0;i<3;i++){const a=i*2.1+.3,x=Math.cos(a)*.1,z=Math.sin(a)*.1;o.t([x-.035,.17,z],[x+.035,.17,z],[x,.2,z+.03],0xf2c230,S3,.5,UPN);}             /* ดอกเหลือง */
  for(let i=0;i<4;i++){const a=i*1.571+.5;o.blob([Math.cos(a)*.2,.035,Math.sin(a)*.2],[.075,.038,.038],0xd2ac72,0xeed49a,S4,0,7+i,true,-a);}},   /* ฝักถั่วบนดิน */
 cassava(o){o.mound(0,0,.12,.07,XSL,S1).stem(0,0,0,.24,.018,.018,3,0x9a7458,S1,0,.03,0).leaf([.03,.24,0],.5,.07,.05,.04,0,XSP,S1).leaf([.03,.24,0],3.6,.07,.05,.04,0,XSP,S1);
  o.stem(0,0,0,.52,.02,.016,3,0x9a7458,S2,.2);o.palm([.02,.52,0],.4,.2,5,0x5a9a3c,S2).palm([-.02,.46,.02],3.5,.17,5,0x5a9a3c,S2);
  o.stem(0,0,0,1.25,.03,.02,3,0x8e6a50,S34,.15,.12,.05).stem(0,0,0,1.05,.028,.02,3,0x8e6a50,S34,.15,-.1,-.08);
  for(let i=0;i<5;i++){const b=i%2?[-.1,1.04,-.08]:[.12,1.24,.05];o.palm([b[0],b[1]+(i>2?.08:0),b[2]],i*1.26+.3,.3,5,0x4a8a34,S34);}
  for(let i=0;i<4;i++){const a=i*1.57+.3;o.blob([Math.cos(a)*.2,.045,Math.sin(a)*.2],[.21,.07,.07],0x8a5432,0xb47c4c,S4,0,11+i,true,-a);}},   /* หัวมันโผล่ดิน */
 sugarcane(o){o.mound(0,0,.14,.06,XSL,S1);for(const s of [-1,1])o.stem(s*.05,0,0,.12,.022,.02,3,0x9aa84a,S1);o.leaf([.05,.1,0],.3,.12,.035,.12,0,XSP,S1).leaf([-.05,.1,0],3.4,.12,.035,.12,0,XSP,S1);
  for(let i=0;i<4;i++){const a=i*1.57+.4,x=Math.cos(a)*.05,z=Math.sin(a)*.05;o.leaf([x,0,z],a,.34,.05,.32,.1,0x7cbf4a,S2).leaf([x,.05,z],a+2.6,.28,.045,.26,.06,0x6fb244,S2);}
  for(let i=0;i<4;i++){const a=i*1.57+.4,c=Math.cos(a),s=Math.sin(a),x=c*.07,z=s*.07,h=1.55+(i%2)*.2,H=1.9+(i%2)*.25;
   o.stem(x,z,0,h,.032,.026,3,0x8faa4a,S3,.2,c*.08,s*.08).leaf([x+c*.06,h*.7,z+s*.06],a,.62,.07,.22,.45,0x6cae42,S3).leaf([x+c*.08,h-.05,z+s*.08],a+2.2,.55,.065,.25,.4,0x78b84a,S3);
   o.stem(x,z,0,H,.036,.03,3,0x8a5a46,S4,.2,c*.1,s*.1).leaf([x+c*.08,H*.72,z+s*.08],a,.6,.07,.18,.5,0x9aa850,S4).leaf([x+c*.1,H-.05,z+s*.1],a+2.2,.55,.065,.22,.42,0x86ac48,S4);}   /* ลำม่วงแดง สูงกว่า */
  o.leaf([.05,2.05,0],0,.06,.12,.35,0,0xf0ead8,S4,.8).leaf([.05,2.05,0],3.14,.06,.12,.35,0,0xf0ead8,S4,.8);},   /* ช่อดอกขาว */
 durian(o){o.mound(0,0,.28,.1,XSL,S1).stem(.1,0,0,.5,.012,.012,3,XBM,S1).stem(0,0,0,.28,.014,.01,3,0x6a8a3a,S1).leaf([0,.26,0],.3,.1,.06,.04,0,XSP,S1).leaf([0,.2,0],3.4,.1,.06,.04,0,XSP,S1);
  o.stem(0,0,0,1.0,.045,.03,4,0x6a4a34,S2).stem(.12,0,0,.9,.012,.012,3,XBM,S2).blob([0,.78,0],[.32,.22,.32],0x3e6e2e,0x5a8a3a,S2,.3,21,true).blob([0,1.05,0],[.22,.2,.22],0x3e6e2e,0x5a8a3a,S2,.3,22,true);
  const c0=[0,1.55,0],R0=[1.05,.7,1.0];o.stem(0,0,0,1.7,.15,.09,5,0x6a4a34,S34).blob(c0,R0,0x264f20,0x3f6e2c,S34,.25,23).blob([.05,2.25,0],[.82,.62,.8],0x2a5422,0x44742f,S34,.25,24).blob([0,2.85,0],[.5,.5,.5],0x2e5a24,0x4a7c34,S34,.25,25);
  for(let i=0;i<6;i++)o.blob(o.on(c0,R0,.35+i*.48,-.35+(i%2)*.3,1.02),[.13,.17,.13],0x8a8a34,0xb0a444,S4,0,30+i,true,i);},   /* ลูกทุเรียน (หันทางกล้อง) */
 papaya(o){o.mound(0,0,.2,.08,XSL,S1).stem(0,0,0,.22,.015,.012,3,0x9aa070,S1).palm([0,.22,0],0,.08,3,XSP,S1,.1).palm([0,.22,0],3.14,.08,3,XSP,S1,.1);
  o.stem(0,0,0,.85,.04,.03,4,0x9aa07a,S2);for(let i=0;i<5;i++){const a=i*1.26;o.palm([Math.cos(a)*.12,.85,Math.sin(a)*.12],a,.3,3,0x6aaa42,S2,.3);}
  o.stem(0,0,0,2.1,.09,.06,4,0x9a9c7a,S34);for(let i=0;i<7;i++){const a=i*.9;o.leaf([0,2.06,0],a,.34,.025,.12,0,0x9ab060,S34,.5).palm([Math.cos(a)*.32,2.16+(i%2)*.05,Math.sin(a)*.32],a,.5,3,0x62a23c,S34,.35);}
  for(let i=0;i<5;i++){const a=.6+i*.5,c=[Math.cos(a)*.12,1.74+(i%2)*.12,Math.sin(a)*.12];o.blob(c,[.075,.12,.075],0x5f9a38,0x7aae44,S3,0,40+i,true).blob(c,[.08,.13,.08],0xe8902c,0xf4b040,S4,0,45+i,true);}},   /* ผลดิบ → สุกส้ม */
 banana(o){o.mound(0,0,.2,.08,XSL,S1).stem(0,0,0,.3,.05,.03,3,0x8aa848,S1).leaf([0,.28,0],.5,.18,.07,.15,.02,0x86c44a,S1);
  o.stem(0,0,0,.62,.075,.06,4,0x8aa848,S2);for(let i=0;i<3;i++)o.paddle([0,.6,0],i*2.1,.55,.2,.25,.15,0x80c04a,S2);
  o.stem(0,0,0,1.5,.11,.085,5,0x86a446,S34).stem(-.3,-.1,0,.55,.06,.045,3,0x8aa848,S34).paddle([-.3,.5,-.1],3.6,.35,.14,.2,.1,0x86c44a,S34);
  for(let i=0;i<7;i++){const a=i*.9+.2;o.paddle([Math.cos(a)*.05,1.45+(i%3)*.06,Math.sin(a)*.05],a,.95-(i%2)*.15,.34,.38,.55+(i%3)*.12,i%3==2?0x8aa844:0x5fa63c,S34);}
  o.stem(0,.08,1.4,1.0,.022,.02,3,0x7a9a40,S4,0,0,.26);for(let i=0;i<4;i++)o.blob([0,1.27-i*.1,.3+i*.02],[.13-i*.012,.055,.13-i*.012],0xb0c04a,0xd8d058,S4,0,50+i,true,i*.4);
  o.blob([0,.88,.36],[.05,.09,.05],0x7a2440,0x9a3a52,S4,0,55,true);},   /* เครือกล้วย + หัวปลี (หันทางกล้อง) */
 mango(o){o.mound(0,0,.26,.1,XSL,S1).stem(.1,0,0,.5,.012,.012,3,XBM,S1).stem(0,0,0,.3,.014,.01,3,0x5a4a30,S1).blob([0,.32,0],[.08,.06,.08],0x4a8a34,0x6aa040,S1,.4,60,true);
  o.stem(0,0,0,.75,.04,.03,4,0x5a3e2a,S2).stem(.12,0,0,.8,.012,.012,3,XBM,S2).blob([0,.82,0],[.34,.26,.34],0x2f5e2a,0x4c7c36,S2,.3,61,true).blob([.1,1.02,.05],[.22,.18,.22],0x2f5e2a,0x4c7c36,S2,.3,62,true);
  const c0=[0,1.95,0],R0=[1.22,.8,1.22];o.stem(0,0,0,1.05,.16,.12,5,0x5a3e2a,S34);for(let i=0;i<3;i++){const a=i*2.09+.4;o.stem(0,0,.9,1.55,.07,.04,3,0x5a3e2a,S34,0,Math.cos(a)*.55,Math.sin(a)*.55);}
  o.blob([0,2.2,0],[.75,.6,.75],0x24501f,0x3c6a2c,S34,.2,63);for(let i=0;i<5;i++){const a=i*1.257+.3;o.blob([Math.cos(a)*.66,1.75+(i%2)*.16,Math.sin(a)*.66],[.6,.5,.6],0x224c1e,0x3a682a,S34,.2,64+i);}
  for(let i=0;i<10;i++)o.blob(o.on(c0,R0,.2+i*.3,-.34+(i%3)*.2,1.05),[.085,.12,.085],0xc4b838,0xf4c444,S4,0,70+i,true);},   /* มะม่วงสุกบนผิวพุ่ม */
 rubber_cup(o){o.mound(0,0,.2,.08,XSL,S1).stem(.08,0,0,.45,.012,.012,3,XBM,S1).stem(0,0,0,.3,.012,.01,3,0x7a8a5a,S1).blob([0,.33,0],[.07,.05,.07],0x5a9a3c,0x74b048,S1,.4,80,true);
  o.stem(0,0,0,1.15,.035,.025,4,0xa89f86,S2);for(let i=0;i<3;i++){const a=i*2.1;o.blob([Math.cos(a)*.12,.95+i*.1,Math.sin(a)*.12],[.18,.12,.18],0x4a7e30,0x66a040,S2,.3,81+i,true);}
  o.stem(0,0,0,2.5,.11,.065,5,0xb0a88e,S34).blob([0,2.55,0],[.62,.5,.6],0x355f26,0x52823a,S34,.2,84).blob([.3,2.2,-.1],[.45,.36,.42],0x355f26,0x52823a,S34,.2,85).blob([-.28,2.3,.05],[.4,.34,.4],0x355f26,0x52823a,S34,.2,86);
  o.t([-.09,.95,.108],[.1,1.08,.1],[.1,1.04,.104],0x4a3a2a,S34,0,[0,0,1]).t([-.09,.95,.108],[.1,1.04,.104],[-.09,.91,.11],0x4a3a2a,S34,0,[0,0,1]);   /* รอยกรีด */
  o.stem(-.07,.2,.58,.74,.05,.095,5,0x6a4a30,S34).t([-.12,.58,.2],[-.02,.58,.2],[-.07,.58,.25],0x5a3a24,S34,0,UPN).t([-.12,.58,.2],[-.07,.58,.15],[-.02,.58,.2],0x5a3a24,S34,0,UPN);   /* ถ้วยกะลา */
  o.blob([-.07,.72,.2],[.085,.05,.085],0xf2eee2,0xffffff,S4,0,87,true).t([-.1,.93,.112],[-.075,.74,.18],[-.055,.93,.112],0xf2eee2,S4,0,[0,0,1]);}};   /* ก้อนยางขาวในถ้วย + น้ำยางไหล */
const xMat=night=>{const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=sh=>{sh.uniforms.uTime=K.U.uTime;
  sh.vertexShader='uniform float uTime;attribute vec2 vr;attribute float lf;attribute vec2 aS;varying float vDry;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float s=aS.x;float on=step(.5,s)*step(vr.x-.5,s)*step(s,vr.y+.5);vDry=aS.y*lf;float hy=max(0.,transformed.y);
   vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);float ph=uTime*1.3+ip.x*1.7+ip.z*1.3;
   transformed.x+=sin(ph)*.03*hy*lf*${night?'.5':'1.'};transformed.z+=cos(ph*.8)*.022*hy*lf;transformed*=on;}`);
  sh.fragmentShader='varying float vDry;\n'+sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);')
   .replace('#include <color_fragment>','#include <color_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.68,.36)*(.55+l),vDry);}');};
 m.customProgramCacheKey=()=>'h2x'+(night?'n':'d');return m;};
/* ---------- สร้างฉาก ---------- */
FB.build=async(o)=>{o=o||{};const given=o&&o.scene?o:null;const tm=given?(given.night?'night':'day'):(o.t||(G.q&&(G.q('ft')||G.q('t')))||(()=>{const h=new Date().getHours();return h>=6&&h<16?'day':h>=16&&h<19?'eve':'night';})());
 const L=FB.LIGHT[tm]||FB.LIGHT.day,night=!!L.night,C0=FB.CAMS.field;
 const st=given||K.stage(Object.assign({name:'farm',t0:5,cam:C0.pos,look:C0.look,fov:C0.fov,shC:[C0.look[0],0,C0.look[2]],shS:19.5,bloom:night?null:{s:.3,r:.5,t:2.0}},L));
 const s=st.scene,GR=new T.Group(),D=new T.Group(),CL=K.CELL2,P3=K.P3;GR.name='farm';s.add(GR);D.name='detail';D.userData.lodHide=2;s.add(D);K.root=GR;
 const EX=[[-3.4,-2.9,3.1],[-4.4,-.9,1.4],[4.3,-1.4,1.2]];
 const F=st.farm=FB.F={st,tm,night,plots:FB.PLOTS.map(p=>Object.assign({},p)),beds:FB.BEDS.map(p=>Object.assign({},p)),cams:FB.CAMS,hf,pins:{},state:{rice:[],veg:[],tools:{},home:{},ghost:null}};
 /* FARM35 ไม้เก่า/ใหม่: uniform อายุต่อกลุ่ม (คงอยู่ข้ามการสลับ LOD/สร้างกลุ่มเครื่องมือใหม่) · F.wood({คีย์:อายุ 0..1}) · ซ่อมเสร็จ (อายุลด ≥ .3 ระหว่างเล่น) = ค่อยๆ ใหม่ 1.4 วิ + ประกาย/ฝุ่น
    ตั้งเองในไฟล์นี้: bed/plot (ทีละแปลงตามล็อก) · fence (สัดส่วนแปลงผักที่ยังล็อก) · hut (สัดส่วนนาที่ยังล็อก) · weir/poles/compost (มีเครื่องมือ gate/scare/compost) · granary เก่า/tool ใหม่
    ให้ฉาก (farm.js) ตั้ง: coop krae cart (ตามเลเวลอาชีพ) */
 const WU={};Object.keys(FB.WOOD0).forEach(k=>{WU[k]={value:FB.WOOD0[k]};});WU.old1={value:1};WU.new0={value:0};WU.bedT={value:0};WU.plotT={value:0};const WA={},WPI={};
 const wpos=k=>{const P=F.pins;return ({hut:P.hut,weir:P.weir,poles:P.scare,compost:P.compost,fence:P.gate,cart:P.cart,coop:[-6.3,1.2,3.4],krae:[5.6,.8,.4]})[k];};
 /* ผลตรวจ H1/M1 (§20): ข้อมูลชุดแรกหลังเข้าฉาก/ข้อมูลมาช้า = ตั้งทันทีในที่ (F.woodQuiet(1) ระหว่างนั้น) · ค่อยๆ ใหม่ + ประกาย เฉพาะซ่อม/ซื้อ/เลเวลอัปจริงระหว่างอยู่ในฉาก */
 let WQ=0;F.woodQuiet=v=>{WQ=v?1:0;};
 F.wood=(o,anim)=>{Object.keys(o||{}).forEach(k=>{const U=WU[k],v=Math.max(0,Math.min(1,+o[k]));if(!U||!isFinite(v)||WPI[k]||/T$/.test(k)||k=='old1'||k=='new0')return;
   if(anim!==false&&!WQ&&F._live&&U.value-v>.3&&!WA[k]){WA[k]={a:U.value,b:v,t0:K.U.uTime.value};const P=wpos(k);if(P&&F.fx&&F.fx._unlock)F.fx._unlock(P[0],P[1],P[2]);}else if(WQ||!WA[k]||Math.abs(WA[k].b-v)>.01){delete WA[k];U.value=v;}});};
 F.woodState=()=>{const o={};Object.keys(WU).forEach(k=>{if(k!='old1'&&k!='new0'&&!/T$/.test(k))o[k]=+WU[k].value.toFixed(3);});Object.keys(WPI).forEach(k=>{o[k]=WPI[k].old.slice();});return o;};
 st.ticks.push(t=>{for(const k in WA){const w=WA[k],u=Math.min(1,Math.max(0,(t-w.t0)/1.4)),e=u*u*(3-2*u);WU[k].value=w.a+(w.b-w.a)*e;if(u>=1){delete WA[k];if(w.done)w.done();}}});
 /* ทีละแปลง: 3 ชุด instanced ของรุ่นเดียวกัน — เก่า / ใหม่ / กำลังซ่อม (uniform <คีย์>T เฟด 1→0 1.4 วิ ตอนปลดล็อกระหว่างเล่น) · ชุดหนึ่งวาดเฉพาะชิ้นของตัวเอง (count · ว่าง = ซ่อน)
    → สามเหลี่ยมเท่าเดิม · draw +1 ต่อชนิด (+1 เฉพาะช่วงเฟด) */
 const wpiSet=k=>{const R=WPI[k];if(!R||!R.ims)return;const tr=R.tr||[];R.ims.forEach((L,j)=>L.forEach(im=>{let n=0;R.old.forEach((o,i)=>{const t=tr.indexOf(i)>=0;if(j==2?t:!t&&!!o===(j==0))im.setMatrixAt(n++,R.m0[i]);});im.count=n;im.visible=n>0;im.instanceMatrix.needsUpdate=true;}));};
 const wpiAge=(k,old)=>{const R=WPI[k]||(WPI[k]={old:[],tr:[],m0:[],ims:null});const fix=old.map((o,i)=>!!R.old[i]&&!o&&i<R.old.length).map((v,i)=>v?i:-1).filter(i=>i>=0),ch=old.some((o,i)=>!!o!==!!R.old[i]);R.old=old.map(o=>!!o);
  if(ch&&fix.length&&R.ims&&R.ims[2]&&F._live&&!WQ){R.tr=fix;WU[k+'T'].value=1;WA[k+'T']={a:1,b:0,t0:K.U.uTime.value,done:()=>{R.tr=[];wpiSet(k);}};}else if(ch){R.tr=[];delete WA[k+'T'];}if(ch||!R.ims)wpiSet(k);};
 const woodLocks=()=>{const rl=F.plots.map((p,i)=>!!(F.state.rice[i]&&F.state.rice[i].lock)),vl=F.beds.map((p,i)=>!!(F.state.veg[i]&&F.state.veg[i].lock));wpiAge('plot',rl);wpiAge('bed',vl);
  const nb=vl.filter(x=>x).length,np=rl.filter(x=>x).length;F.wood({fence:nb?.5+.5*Math.min(4,nb)/4:0,hut:np?.5+.5*Math.min(3,np)/3:0});};
 const woodTools=()=>{const t=F.state.tools;F.wood({weir:t.gate?0:1,poles:t.scare?0:1,compost:t.compost?0:1});};
 /* กลุ่มของรวมแยกตามคีย์ (ลูกของ par · keep = ไม่ถูก K.bake ของ par รวมไป) → K.bake ต่อคีย์ + ใส่ shader ไม้ */
 const wGrp=(G,par,n)=>{const k=FB.WOOD[n];if(!k||!WU[k])return null;if(!G[k]){const x=new T.Group();x.name='h2wood:'+k;x.userData.keep=1;par.add(x);G[k]=x;}return G[k];};
 const wBake=G=>Object.keys(G).forEach(k=>{const x=G[k];x.userData.keep=0;K.bake(x).forEach(me=>{if(!me.geometry.attributes.windW)FB.woodify(me.material,WU[k]);});});
 const wMats=new Map(),wInst=(ims,k)=>{if(!ims||!WU[k])return;ims.forEach(im=>{const m0=im.material;if(!m0||!m0.isMeshStandardMaterial||m0.emissiveMap||!m0.map)return;const key=m0.uuid+k;let m=wMats.get(key);
   if(!m){m=m0.clone();FB.woodify(m,WU[k]);wMats.set(key,m);}im.material=m;});};
 F.plots.forEach(p=>{p.c=[p.x,.06,p.z];p.pin=[p.x,1.25,p.z];});F.beds.forEach(p=>{p.c=[p.x,.14,p.z];p.pin=[p.x,1.0,p.z];});
 /* ---- พื้นดิน ---- */
 const gm=(x,z)=>K.ss(.42,.64,K.fbm(x*.25+3,z*.25+7));
 K.ground(88,114,108,140,hf,(x,z,h)=>{const n=K.fbm(x*.35,z*.35),n2=K.noise(x*1.6,z*1.6),n3=K.fbm(x*.6+4,z*.6+9);let c;
  const fd=Math.max(Math.max(FX0-x,x-FX1),Math.max(FZ0-z,z-FZ1));
  if(z<FZ1+2.5+(K.fbm(x*.17+1,z*.17+6)-.5)*9||fd<1.4){c=K.mix(0x74a042,0x639238,n2);   /* MAP3: ขอบทุ่งหญ้าเขียวรอบนาเป็นแนวธรรมชาติ (เดิมเส้นตรง z<-7.2) */c=K.mix(c,0xb8b452,K.ss(.5,.74,n3)*.3);if(fd<.9)c=K.mix(c,0x8a6a42,K.ss(.9,.2,fd)*.8);
   if(z<FZ0-6.5){const cx=((x+41.25)%5.5+5.5)%5.5,cz=((z+60)%4.4+4.4)%4.4;if(cx<.3||cz<.26)c=K.mix(0x7a6a3c,0x6f8a3c,n2*.7);else c=K.h2(Math.floor((x+41.25)/5.5),Math.floor((z+60)/4.4))>.5?K.mix(0xd6bc56,0xbfa648,n2):K.mix(0x8fb548,0x7aa63e,n2);}
   const w=Math.hypot(x-WAL[0],z-WAL[1]);if(w<WAL[2]+.5)c=K.mix(c,0x6a5238,K.ss(WAL[2]+.5,WAL[2]-.4,w));}
  else if(inG(x,z,-1.0,5.4,5.8,11.0))c=K.mix(0x9a6a44,0x8a5c3a,n2);
  else{c=K.mix(0xb06c40,0x96583a,n*1.2-.2);c=K.mix(c,0xc89a68,K.ss(.5,.72,n3)*.35);const yard=Math.hypot((x+1.6)*.8,z-1.2);if(yard>4.6)c=K.mix(c,K.mix(0x7fae40,0x90b446,n2),Math.max(gm(x,z),K.ss(7,15,yard)*.82)*.92);   /* MAP3: ไกลลานบ้าน = ทุ่งหญ้าเป็นหลัก (ดินแดงเฉพาะหย่อม) */
   const tr=Math.hypot(x-4.3,z+1.4);if(tr<2.6)c=K.mix(c,0x6a4228,K.ss(2.6,.8,tr)*.4);}
  const pk=pth().k(x,z);if(pk>0&&!inG(x,z,-.75,5.4,5.8,11.0)&&Math.max(Math.max(FX0-x,x-FX1),Math.max(FZ0-z,z-FZ1))>.1)c=K.mix(c,K.MAP3.gravel(x,z,{a:0xcfa06a,b:0xb98a58}),pk*.8);   /* MAP3: ทางลูกรัง */
  const C=new T.Color(c);C.multiplyScalar(.93+K.noise(x*4.3,z*4.3)*.14);return C.getHex();},.82,10,-9);
 /* ---- ดินแปลง (InstancedMesh แผ่นเดียว · สีต่อแปลง = แห้ง/เปียก/ล็อก) + ผิวน้ำในนา ---- */
 const soilTex=K.tex(256,256,(g,W,H)=>{g.fillStyle='#b9b0a6';g.fillRect(0,0,W,H);const r=K.rng(77);for(let y=0;y<H;y+=32){const q=g.createLinearGradient(0,y,0,y+32);q.addColorStop(0,'rgba(0,0,0,.22)');q.addColorStop(.35,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(0,0,0,.14)');g.fillStyle=q;g.fillRect(0,y,W,32);}
  for(let i=0;i<900;i++){g.fillStyle=['rgba(0,0,0,.13)','rgba(255,255,255,.14)','rgba(60,30,10,.12)'][i%3];const x=r()*W,y=r()*H,q=1+r()*3.4;g.beginPath();g.ellipse(x,y,q*1.5,q,0,0,6.3);g.fill();}});soilTex.wrapS=soilTex.wrapT=T.RepeatWrapping;
 const slab=(list,h,name,rep,par)=>{const geo=new T.BoxGeometry(1,1,1,1,1,1);geo.translate(0,-.5,0);const U=geo.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*rep[0],U.getY(i)*rep[1]);
  const sm=new T.MeshStandardMaterial({map:soilTex,roughness:1,envMapIntensity:.9});sm.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n#ifdef USE_COLOR\n roughnessFactor=mix(.22,1.,smoothstep(.05,.2,dot(vColor.rgb,vec3(.333))));\n#endif');};sm.customProgramCacheKey=()=>'h2soil';
  const im=new T.InstancedMesh(geo,sm,list.length),d=new T.Object3D();list.forEach((p,i)=>{d.position.set(p.x,p.c[1],p.z);d.scale.set(p.w,h,p.d);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,K.col(0x7a5236));});
  im.receiveShadow=true;im.castShadow=false;im.name=name;(par||GR).add(im);return im;};
 const soilR=slab(F.plots,.3,'h2soilR',[2,2]),soilV=slab(F.beds,.4,'h2soilV',[1,3]);
 const SOIL={dry:K.col(0xb08a62),mud:K.col(0x6f4e34),wet:K.col(0x57402c),lock:K.col(0xb7a084),bed:K.col(0x80563a),bedWet:K.col(0x5c3e2a),bedLock:K.col(0xa48a70),stub:K.col(0xa98a54)};
 const wmat=new T.MeshStandardMaterial({color:K.col(night?0x34466a:0x9ad2de,0),roughness:.05,metalness:.5,transparent:true,opacity:night?.66:.62,envMapIntensity:1.9});
 wmat.onBeforeCompile=sh=>{sh.uniforms.uTime=K.U.uTime;sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader='uniform float uTime;varying vec3 vWp;\n'+sh.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize(normal+vec3(sin(vWp.x*7.+uTime*1.3)*.035+sin(vWp.z*11.-uTime)*.025,cos(vWp.z*6.+uTime*1.1)*.035+sin(vWp.x*13.+vWp.z*5.+uTime*1.7)*.02,0.));');};wmat.customProgramCacheKey=()=>'h2water';
 const wgeo=new T.PlaneGeometry(1,1);wgeo.rotateX(-Math.PI/2);const water=new T.InstancedMesh(wgeo,wmat,4);water.name='h2water';water.frustumCulled=false;water.receiveShadow=true;water.renderOrder=1;GR.add(water);
 const wd=new T.Object3D(),setWater=(i,on,lv)=>{const p=F.plots[i];wd.position.set(p.x,p.c[1]+(lv==null?.035:lv),p.z);wd.scale.set(on?p.w-.04:0,1,on?p.d-.04:0);wd.updateMatrix();water.setMatrixAt(i,wd.matrix);water.instanceMatrix.needsUpdate=true;};
 /* ---- คันนา + ขอบแปลงผัก (โค้ด · รวมเป็น 1 draw กับของประกอบ) ---- */
 {const b=K.GB2(),er=[.3,.19,.1],er2=[.2,.12,.065],gr=[.13,.24,.06];
  FB.DK=[];const dike=(x0,x1,z0,z1,h,t)=>{FB.DK.push([x0,x1,z0,z1,h,t]);const a=[x0,0,z0],bb=[x1,0,z0],c=[x1,0,z1],dd=[x0,0,z1],A=[x0+t,h,z0+t],B=[x1-t,h,z0+t],Cc=[x1-t,h,z1-t],Dd=[x0+t,h,z1-t];
   b.quad(A,B,Cc,Dd,CL.white,gr);b.quad(dd,c,Cc,Dd,CL.white,[er2,er2,er,er]);b.quad(bb,a,A,B,CL.white,[er2,er2,er,er]);b.quad(a,dd,Dd,A,CL.white,[er2,er2,er,er]);b.quad(c,bb,B,Cc,CL.white,[er2,er2,er,er]);};
  [[FX0,X0-3.05],[X0-.25,X0+.25],[X0+3.05,FX1]].forEach(q=>dike(q[0],q[1],FZ0,FZ1,.2,.09));[[FZ0,ZC-4.65],[ZC-.25,ZC+.25],[ZC+4.65,FZ1]].forEach(q=>dike(FX0,FX1,q[0],q[1],.2,.09));
  const m=b.mesh(0xffffff,GR);m.castShadow=true;}
 /* ---- ต้นข้าว (ระดับต่ำ 80 กอ/แปลง · ระดับสูงเพิ่มกอแซมอีกชุด userData.q='high') ---- */
 const rpts=[],rpts2=[];{const rr=K.rng(4411);F.plots.forEach((p,pi)=>{for(let j=0;j<14;j++)for(let i=0;i<9;i++){const x=p.x-PW/2+.18+(i+.5)*(PW-.36)/9+(rr()-.5)*.05,z=p.z-PD/2+.18+(j+.5)*(PD-.36)/14+(rr()-.5)*.05;rpts.push([x,p.c[1],z,1,pi]);
    rpts2.push([x+(PW-.36)/18,p.c[1],z+(rr()-.5)*.1,.95,pi]);if(j<13)rpts2.push([x+(rr()-.5)*.08,p.c[1],z+(PD-.36)/28,.95,pi]);}});}
 const HIT={value:[-99,-99,-99,-99]},rice=riceField(GR,rpts,7,3,21,night,HIT),hgR=new T.Group();hgR.name='riceHigh';hgR.userData.q='high';s.add(hgR);const rice2=riceField(hgR,rpts2,9,3,22,night,HIT);
 /* หญ้าแดงในนา/แปลงผัก (วัชพืช): InstancedMesh 1 draw · ซ่อน = สเกล 0 */
 const WN=7,wpts=[];{const rr=K.rng(88);F.plots.forEach(p=>{for(let k=0;k<WN;k++)wpts.push([p.x+(rr()-.5)*(p.w-.5),p.c[1],p.z+(rr()-.5)*(p.d-.5),2.0+rr()*.6]);});F.beds.forEach(p=>{for(let k=0;k<WN;k++)wpts.push([p.x+(rr()-.5)*(p.w-.3),p.c[1],p.z+(rr()-.5)*(p.d-.3),.9+rr()*.3]);});}
 const weeds=K.grass2(GR,wpts.map(q=>[q[0],q[1],q[2],q[3],0xc8402c]),{seed:1});weeds.userData.lod2=null;weeds.name='h2weeds';weeds.frustumCulled=false;
 const wm=[];{const m4=new T.Matrix4();for(let i=0;i<wpts.length;i++){weeds.getMatrixAt(i,m4);wm.push(m4.clone());}}   /* K.grass2 สลับลำดับ → จำเมทริกซ์จริงไว้ แล้วแบ่งกลุ่มตามตำแหน่ง */
 const wOf=wm.map(m=>{const x=m.elements[12],z=m.elements[14];const a=F.plots.findIndex(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2);if(a>=0)return a;const b=F.beds.findIndex(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2);return b<0?-1:4+b;});
 const Z4=new T.Matrix4().makeScale(0,0,0),wOn={},wAn={},wT=new T.Matrix4(),wV=new T.Vector3();
 /* หญ้า: ขึ้น = งอกเด้ง (.7 วิ) · ถอน = ถูกดึงขึ้นแล้วหด + ดินกระเด็น (ครั้งแรกตอนสร้างฉาก = ตั้งค่าทันที) */
 const setWeeds=(slot,on)=>{on=!!on;if(wOn[slot]===on)return;const first=wOn[slot]===undefined;wOn[slot]=on;if(first||!F._live){wOf.forEach((w,i)=>{if(w===slot)weeds.setMatrixAt(i,on?wm[i]:Z4);});weeds.instanceMatrix.needsUpdate=true;return;}
  wAn[slot]={t0:K.U.uTime.value,on};if(!on&&F.fx&&F.fx._dirt){const p=slot<4?F.plots[slot]:F.beds[slot-4];F.fx._dirt(p);}};
 st.ticks.push(t=>{let any=false;for(const k in wAn){const a=wAn[k],sl=+k,u=Math.min(1,(t-a.t0)/(a.on?.7:.45));any=true;
   wOf.forEach((w,i)=>{if(w!==sl)return;const ph=(i%7)*.06,v=Math.min(1,Math.max(0,(u-ph)/(1-.36)));let sy,sx,up=0;
    if(a.on){const e=1-Math.pow(1-v,3);sy=e*(1+.35*Math.sin(v*3.14159));sx=e*(1-.2*Math.sin(v*3.14159));}else{sy=(1+.5*Math.sin(v*1.5708))*(1-v*v);sx=1-v;up=v*.35;}
    wT.copy(wm[i]).scale(wV.set(sx,sy,sx));wT.elements[13]+=up;weeds.setMatrixAt(i,sx<=0?Z4:wT);});if(u>=1)delete wAn[k];}if(any)weeds.instanceMatrix.needsUpdate=true;});
 /* นก: 5 ตัว/แปลงนา + 3 ตัว/แปลงผัก */
 const BN=[5,3],bslots=[];F.plots.forEach((p,i)=>{for(let k=0;k<BN[0];k++)bslots.push([i,p,.78]);});F.beds.forEach((p,i)=>{for(let k=0;k<BN[1];k++)bslots.push([4+i,p,.42]);});
 const bgeo=birdGeo(),bA=new Float32Array(bslots.length*3),birds=new T.InstancedMesh(bgeo,birdMat(),bslots.length);{const rr=K.rng(303),d=new T.Object3D();bslots.forEach((q,i)=>{const p=q[1];d.position.set(p.x+(rr()-.5)*(p.w-.5),p.c[1]+q[2]*(.8+rr()*.3),p.z+(rr()-.5)*(p.d-.5));d.rotation.y=rr()*6.28;d.scale.setScalar(1.25);d.updateMatrix();birds.setMatrixAt(i,d.matrix);bA[i*3+1]=rr();});}
 const bAt=new T.InstancedBufferAttribute(bA,3);bAt.setUsage(T.DynamicDrawUsage);bgeo.setAttribute('aB',bAt);birds.frustumCulled=false;birds.castShadow=false;birds.name='h2birds';GR.add(birds);
 const setBirds=(slot,md)=>{let fl=false;bslots.forEach((q,i)=>{if(q[0]!==slot)return;if(md==2&&bA[i*3]<.5)return;if(md==1&&bA[i*3]<.5)bA[i*3+2]=F._live?K.U.uTime.value:-99;if(md==2&&bA[i*3]==1){bA[i*3+2]=K.U.uTime.value+bA[i*3+1]*.25;fl=true;}bA[i*3]=md;});bAt.needsUpdate=true;
  if(fl&&F._live&&F.fx&&F.fx._feather){const p=slot<4?F.plots[slot]:F.beds[slot-4];F.fx._feather(p,slot<4?.8:.45);}};
 /* ---- ผัก: 1 InstancedMesh ต่อชนิด (สร้างครั้งเดียวต่อชุดโมเดล) ---- */
 const VEG={},CAP=16;let vegG=null;
 const vegMake=(PK)=>{if(vegG){vegG.traverse(m=>{if(m.isInstancedMesh){m.geometry.dispose();m.dispose();}});s.remove(vegG);}vegG=new T.Group();vegG.name='h2veg';s.add(vegG);const pk=PK&&PK[S_FARM];
  Object.keys(FB.CROPS).forEach(k=>{let geo=null,mat;if(pk&&pk.models['veg_'+k+'_1']){geo=vegMerge([1,2,3].map(n=>(pk.models['veg_'+k+'_'+n]||[]).map(q=>q.geo)));mat=vegPatch(P3.mat(pk,false,night).clone(),night);}
   else{geo=vegProc(k);mat=vegPatch(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),night);}
   const n=F.beds.length*CAP,im=new T.InstancedMesh(geo,mat,n),A=new Float32Array(n*2),at=new T.InstancedBufferAttribute(A,2);at.setUsage(T.DynamicDrawUsage);geo.setAttribute('aS',at);
   im.count=0;im.frustumCulled=false;im.castShadow=false;im.receiveShadow=true;im.visible=false;im.name='h2veg:'+k;vegG.add(im);VEG[k]={im,A,at,beds:F.beds.map(()=>null)};});};
 /* อัดรายการ instance ของชนิดนั้นใหม่จากดัชนี 0 (im.count = จำนวนต้นจริง → ไม่วาดต้นที่ไม่มี) */
 const vegPack=V=>{let n=0;V.beds.forEach(L=>{if(!L)return;L.forEach(q=>{V.im.setMatrixAt(n,q[0]);V.A[n*2]=q[1];V.A[n*2+1]=q[2];n++;});});V.im.count=n;V.im.visible=n>0;V.im.instanceMatrix.needsUpdate=true;V.at.needsUpdate=true;};
 const vd=new T.Object3D(),vegPut=(bi,crop,stg,wilt)=>{const p=F.beds[bi];Object.keys(VEG).forEach(k=>{const V=VEG[k];if(k!==crop&&V.beds[bi]){V.beds[bi]=null;vegPack(V);}});
  const V=VEG[crop];if(!V)return;if(!stg){if(V.beds[bi]){V.beds[bi]=null;vegPack(V);}return;}const c=FB.CROPS[crop],r=K.rng(bi*17+crop.length),L=[];
  for(let a=0;a<c.r;a++)for(let b=0;b<c.c;b++){vd.position.set(p.x-p.w/2+.12+(b+.5)*(p.w-.24)/c.c+(r()-.5)*.05,p.c[1],p.z-p.d/2+.14+(a+.5)*(p.d-.28)/c.r+(r()-.5)*.05);vd.rotation.y=c.tall?(r()-.5)*.5:r()*6.28;vd.scale.setScalar(c.s*(.9+r()*.2));vd.updateMatrix();L.push([vd.matrix.clone(),stg,wilt||0]);}
  V.beds[bi]=L;vegPack(V);};
 /* ---- ตัวตั้งภาพ ---- */
 const idx=(L,id)=>typeof id=='number'?id:L.findIndex(p=>p.id===id),slotOf=id=>FB.SLOTS.find(q=>q.id===id)||FB.SLOTS.find(q=>q.id===FB.SLOT_ALIAS[id]);
 const wRise={};st.ticks.push(t=>{for(const k in wRise){const u=Math.max(0,Math.min(1,(t-wRise[k])/2.2)),S=F.state.rice[k];setWater(+k,S&&S.water&&!S.lock,-.03+.065*(u*u*(3-2*u)));if(u>=1)delete wRise[k];}});
 F.rice=(id,v)=>{const i=idx(F.plots,id);if(i<0)return;const S=F.state.rice[i]=Object.assign(F.state.rice[i]||{lv:0,water:false,lock:false,weeds:false,birds:0},v||{});
  const lv=S.lock?0:S.lv;rice.set(i,lv);rice2.set(i,lv);if(!wRise[i])setWater(i,!S.lock&&S.water);soilR.setColorAt(i,S.lock?SOIL.lock:S.lv>=5?SOIL.stub:S.water?SOIL.wet:S.lv>0?SOIL.mud:SOIL.dry);soilR.instanceColor.needsUpdate=true;
  setWeeds(i,!S.lock&&S.weeds);setBirds(i,S.lock?0:S.birds||0);if(S.birds==2)S.birds=0;setLocks();};
 F.veg=(id,v)=>{const i=idx(F.beds,id);if(i<0)return;const S=F.state.veg[i]=Object.assign(F.state.veg[i]||{crop:null,st:0,wilt:0,wet:false,lock:false,weeds:false,birds:0},v||{});
  vegPut(i,S.lock?null:S.crop,S.lock?0:S.st,S.wilt);soilV.setColorAt(i,S.lock?SOIL.bedLock:S.wet?SOIL.bedWet:SOIL.bed);soilV.instanceColor.needsUpdate=true;setWeeds(4+i,!S.lock&&S.weeds);setBirds(4+i,S.lock?0:S.birds||0);if(S.birds==2)S.birds=0;setLocks();};
 /* ---- B10-3D ทุ่งขยาย: ไร่ f0–f3 + สวน o0–o3 · สร้างของจริง (ดิน คันดิน พืช 9 ชนิด เงา) ครั้งแรกที่เซิร์ฟเวอร์เปิด (F.ext(true)) → ปิดอยู่ = ฉากเหมือนเดิมทุกอย่าง
    F.ext(on) → true ถ้าสถานะเปลี่ยน (ผู้เรียกสร้างตารางเดินใหม่) · F.extPlot(id|i,{crop,st,lock}) st: 0 ว่าง · 1 เมล็ด · 2 ต้นอ่อน · 3 โต · 4 พร้อมเก็บ (ยังไม่สร้าง = จำสถานะไว้)
    งบเมื่อเปิด: ดิน 1 draw · คันดิน 1 draw · พืช 1 draw/ชนิดที่ปลูก (≤ 8) · เงาวงกลมใต้ไม้ยืนต้น 1 draw · ป้ายล็อก = instance ท้ายชุดเดิม (ปิด = ไม่วาด) */
 let XG=null,XON=false,soilX=null,XC=null,xBl=null;
 FB._ext=false;FB.NAVB[2]=X0+8;{const L=FB.NAVS;for(let i=L.length-1;i>=0;i--)if(FB.NAVX.indexOf(L[i])>=0)L.splice(i,1);}   /* ค่าระดับโมดูลค้างจากรอบก่อน → คืนค่าเริ่มทุกครั้งที่สร้างฉาก */
 F.xplots=FB.XPLOTS.map(p=>Object.assign({},p,{c:[p.x,p.kind=='field'?.1:.08,p.z],pin:[p.x,1.3,p.z+.3]}));F.state.ext=[];
 const SOILX={field:K.col(0xa8683f),fieldP:K.col(0x8a5232),orchard:K.col(0x7e5c3a),orchardP:K.col(0x6a4a2e)},xd=new T.Object3D();
 const xBuild=()=>{XG=new T.Group();XG.name='h2ext';s.add(XG);soilX=slab(F.xplots,.25,'h2soilX',[2,1.6],XG);
  {const b=K.GB2(),er=[.32,.2,.11],er2=[.22,.13,.07],gr=[.15,.25,.07];   /* คันดินรอบแถว + คั่นแปลง (แบบคันนา · ฐานจมดิน .1 กันลอยบนพื้นไม่เรียบ) */
   const bund=(x0,x1,z0,z1,h,t)=>{if(FB.DK)FB.DK.push([x0,x1,z0,z1,h,t]);const y=-.1,a=[x0,y,z0],bb=[x1,y,z0],c=[x1,y,z1],dd=[x0,y,z1],A=[x0+t,h,z0+t],B=[x1-t,h,z0+t],Cc=[x1-t,h,z1-t],Dd=[x0+t,h,z1-t];
    b.quad(A,B,Cc,Dd,CL.white,gr);b.quad(dd,c,Cc,Dd,CL.white,[er2,er2,er,er]);b.quad(bb,a,A,B,CL.white,[er2,er2,er,er]);b.quad(a,dd,Dd,A,CL.white,[er2,er2,er,er]);b.quad(c,bb,B,Cc,CL.white,[er2,er2,er,er]);};
   [[XF,XW],[XO,OW]].forEach(q=>{const x0=q[0]-q[1]/2-.3,x1=q[0]+q[1]/2+.3;bund(x0,x0+.3,EZ0,EZ1,.2,.08);bund(x1-.3,x1,EZ0,EZ1,.2,.08);
    [EZ0,XZ[3]+XD/2,XZ[2]+XD/2,XZ[1]+XD/2,XZ[0]+XD/2].forEach(z=>bund(x0+.25,x1-.25,z,z+.3,.2,.08));});
   const bg=new T.Group();bg.name='h2extBund';XG.add(bg);b.mesh(0xffffff,bg).castShadow=false;K.bake(bg);}   /* bake = สีจุดยอดแบบคันนา */
  const xm=xMat(night),XS=new T.Sphere(new T.Vector3((EX0+EX1)/2,1.5,(EZ0+EZ1)/2),Math.hypot(EX1-EX0,EZ1-EZ0)/2+2.5);XC={};
  Object.keys(FB.XCROPS).forEach(k=>{const c=FB.XCROPS[k],per=typeof c.lay[0]=='number'?c.lay[0]*c.lay[1]:c.lay.length,n=F.xplots.length*per,geo=(o=>{XGEO[k](o);return o.geo();})(XB()),im=new T.InstancedMesh(geo,xm,n),A=new Float32Array(n*2),at=new T.InstancedBufferAttribute(A,2);
   at.setUsage(T.DynamicDrawUsage);geo.setAttribute('aS',at);im.count=0;im.boundingSphere=XS.clone();im.castShadow=false;im.receiveShadow=true;im.visible=false;im.name='h2x:'+k;XG.add(im);XC[k]={im,A,at,pl:F.xplots.map(()=>null)};});
  xBl=P3.blobIM(XG,F.xplots.length*2);for(let i=0;i<F.xplots.length*2;i++)xBl.setMatrixAt(i,Z4);xBl.instanceMatrix.needsUpdate=true;
  F.xplots.forEach((p,i)=>xApply(i));};
 const xBlob=(i,L)=>{for(let j=0;j<2;j++){const q=L&&L[j];if(q){xd.position.set(q[0],F.xplots[i].c[1]+.012,q[1]);xd.rotation.set(0,0,0);xd.scale.set(q[2],1,q[2]*.85);xd.updateMatrix();xBl.setMatrixAt(i*2+j,xd.matrix);}else xBl.setMatrixAt(i*2+j,Z4);}xBl.instanceMatrix.needsUpdate=true;};
 const xPack=V=>{let n=0;V.pl.forEach(L=>{if(!L)return;L.forEach(q=>{V.im.setMatrixAt(n,q[0]);V.A[n*2]=q[1];V.A[n*2+1]=q[2];n++;});});V.im.count=n;V.im.visible=n>0&&XON;V.im.instanceMatrix.needsUpdate=true;V.at.needsUpdate=true;};
 const xPut=(i,crop,stg)=>{const p=F.xplots[i];Object.keys(XC).forEach(k=>{const V=XC[k];if(k!==crop&&V.pl[i]){V.pl[i]=null;xPack(V);}});const V=XC[crop],c=FB.XCROPS[crop];
  if(!V||!stg){if(V&&V.pl[i]){V.pl[i]=null;xPack(V);}xBlob(i,null);return;}
  const r=K.rng(i*31+crop.length*7),pts=[],dry=stg>=4?(c.dry||0):0;
  if(typeof c.lay[0]=='number'){const nc=c.lay[0],nr=c.lay[1];for(let a=0;a<nr;a++)for(let b=0;b<nc;b++)pts.push([p.x-p.w/2+.2+(b+.5)*(p.w-.4)/nc+(r()-.5)*.08,p.z-p.d/2+.18+(a+.5)*(p.d-.36)/nr+(r()-.5)*.08,r()*6.28,.88+r()*.24]);}
  else c.lay.forEach(q=>pts.push([p.x+q[0],p.z+q[1],(r()-.5)*.5,.94+r()*.12]));   /* ไม้ยืนต้นหันผลทางกล้อง (+z) */
  V.pl[i]=pts.map(q=>{xd.position.set(q[0],p.c[1],q[1]);xd.rotation.set(0,q[2],0);xd.scale.setScalar(q[3]);xd.updateMatrix();return [xd.matrix.clone(),stg,dry];});xPack(V);
  xBlob(i,c.tree?pts.map(q=>[q[0],q[1],c.tree*[.25,.45,1,1][stg-1]]):null);};
 const xApply=i=>{if(!XC)return;const S=F.state.ext[i]||{lock:true},st0=S.lock||!S.crop?0:Math.max(0,Math.min(4,S.st|0)),k=F.xplots[i].kind;
  xPut(i,S.lock?null:S.crop,st0);soilX.setColorAt(i,S.lock?SOIL.lock:st0?SOILX[k+'P']:SOILX[k]);soilX.instanceColor.needsUpdate=true;};
 const navX=()=>{const L=FB.NAVS;for(let i=L.length-1;i>=0;i--)if(FB.NAVX.indexOf(L[i])>=0)L.splice(i,1);if(XON)FB.NAVX.forEach(q=>L.push(q));};
 F.ext=on=>{on=!!on;if(on===XON)return false;XON=on;if(on&&!XG)xBuild();FB._ext=on;FB.NAVB[2]=on?X0+15.5:X0+8;if(XG)XG.visible=on;if(F._gx)F._gx(on);if(XC)Object.keys(XC).forEach(k=>{XC[k].im.visible=on&&XC[k].im.count>0;});navX();setLocks();rebTools();K.r.shadowMap.needsUpdate=true;return true;};
 F.extOn=()=>XON;
 F.extInst=id=>{const i=idx(F.xplots,id),S=F.state.ext[i],V=XC&&S&&S.crop&&XC[S.crop];return V&&V.pl[i]?V.pl[i].map(q=>q[0].clone()):null;};   /* F3: เมทริกซ์ต้น/กอในแปลง (มินิเกมในฉากวางผล/เป้าตามต้นจริง) */
 F.extPlot=(id,v)=>{const i=idx(F.xplots,id);if(i<0)return;F.state.ext[i]=Object.assign(F.state.ext[i]||{crop:null,st:0,lock:true},v||{});
  xApply(i);setLocks();};
 F.pick=(x,z)=>{for(const p of F.plots)if(Math.abs(x-p.x)<p.w/2+.2&&Math.abs(z-p.z)<p.d/2+.2)return {kind:'rice',id:p.id,i:p.i};for(const p of F.beds)if(Math.abs(x-p.x)<p.w/2+.12&&Math.abs(z-p.z)<p.d/2+.12)return {kind:'veg',id:p.id,i:p.i};
  if(XON)for(const p of F.xplots)if(Math.abs(x-p.x)<p.w/2+.15&&Math.abs(z-p.z)<p.d/2+.15)return {kind:p.kind,id:p.id,i:p.i%4};return null;};
 F.ok=(x,z)=>{if(x<-11.5||(x>X0+7.5&&!(XON&&inXR(x,z)))||z<FZ0-5||z>14.5+GZ)return false;if(XON&&F.xplots.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return false;if(Math.abs(x+3.4)<2.3&&Math.abs(z+2.9)<1.9)return false;if(inR(x,z,X0-IX,X0+IX,ZC-IZ,ZC+IZ)&&!(Math.abs(x-X0)<.25||Math.abs(z-ZC)<.25))return false;
  if(F.beds.some(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(z-p.z)<p.d/2))return false;return Math.hypot(x-WAL[0],z-WAL[1])>WAL[2];};
 /* กล้องเข้าแปลง: จัดให้ "ทั้งแปลง" อยู่ในช่องว่างของจอ B={x0,y0,x1,y1} (px) = ระหว่างขอบล่าง HUD กับขอบบนแผ่น (FARMB.band() วัดจาก DOM จริง) — คำนวณด้วยกล้องจำลอง ไม่แตะกล้องเวที
    F.camFor(id)            แปลง/ช่องวาง: ใช้ FARMB.band() ตอนเรียก (เรียกหลังแผ่นเปิดแล้ว = พอดีช่อง · ก่อนเปิด = ประมาณแผ่นสูง 30% ของจอ)
    F.camFor(id,{band:B})   กำหนดช่องเอง · F.camFor('field'|'garden',o) = ทั้งผืนในช่องเดียวกัน */
 const fitCam=(L,B,top,pitDeg)=>{const cam=new T.PerspectiveCamera(42,K.W/K.H,.3,400),pit=(pitDeg||60)*Math.PI/180,dir=new T.Vector3(.05,Math.sin(pit),Math.cos(pit)).normalize(),v=new T.Vector3();
  let X0b=1e9,X1b=-1e9,Z0b=1e9,Z1b=-1e9,yb=0;L.forEach(p=>{X0b=Math.min(X0b,p.x-p.w/2);X1b=Math.max(X1b,p.x+p.w/2);Z0b=Math.min(Z0b,p.z-p.d/2);Z1b=Math.max(Z1b,p.z+p.d/2);yb=p.c[1];});
  let D=14,lx=(X0b+X1b)/2,lz=(Z0b+Z1b)/2;const pr=()=>{cam.position.set(lx+dir.x*D,dir.y*D,lz+dir.z*D);cam.lookAt(lx,0,lz);cam.updateMatrixWorld(true);const a=[1e9,1e9,-1e9,-1e9];
    [[X0b,yb+top,Z0b],[X1b,yb+top,Z0b],[X0b,yb,Z0b],[X1b,yb,Z0b],[X0b,yb,Z1b],[X1b,yb,Z1b]].forEach(q=>{v.set(q[0],q[1],q[2]).project(cam);const X=(v.x*.5+.5)*K.W,Y=(-v.y*.5+.5)*K.H;a[0]=Math.min(a[0],X);a[1]=Math.min(a[1],Y);a[2]=Math.max(a[2],X);a[3]=Math.max(a[3],Y);});return a;};
  const bw=Math.max(40,B.x1-B.x0),bh=Math.max(40,B.y1-B.y0);
  for(let i=0;i<18;i++){let a=pr();const sc=Math.max((a[2]-a[0])/bw,(a[3]-a[1])/bh);D=Math.min(70,Math.max(2.5,D*(1+(sc*1.04-1)*.85)));a=pr();const wpp=2*D*Math.tan(21*Math.PI/180)/K.H;lx+=((a[0]+a[2])/2-(B.x0+B.x1)/2)*wpp;lz+=((a[1]+a[3])/2-(B.y0+B.y1)/2)*wpp/Math.sin(pit);}
  return {pos:[lx+dir.x*D,dir.y*D,lz+dir.z*D],look:[lx,0,lz],fov:42};};
 F.camFor=(id,o)=>{o=o||{};const B=o.band||FB.band(),grp=id=='field'?F.plots:id=='garden'?F.beds:id=='ext'?F.xplots:null;if(grp)return fitCam(grp,B,id=='field'?.9:id=='ext'?2.6:.7,62);
  const p=F.plots.find(q=>q.id===id)||F.beds.find(q=>q.id===id)||F.xplots.find(q=>q.id===id);if(p)return fitCam([p],B,({rice:.9,veg:.75,field:1.8,orchard:2.8})[p.kind],p.kind=='rice'?60:p.kind=='orchard'?52:56);
  const sl=slotOf(id);if(sl){const far=sl.id=='g2'?8:sl.zone=='w'||sl.zone=='v'?3.6:sl.sz>2?6:4.6;return {pos:[sl.x+1.6,sl.y+far*.5,sl.z+far],look:[sl.x,sl.y+(sl.id=='g2'?1.3:.6),sl.z],fov:42};}return null;};
 /* ---- เอฟเฟกต์ ---- */
 const fxG=new T.Group();fxG.name='h2fxg';s.add(fxG);const FXS={straw:fxSprite(26,{shape:'sliver',mode:'arc',col:0xe8c050,col2:0xc89a34,size:.3,dur:1.6,seed:5}),sheafS:fxSprite(8,{shape:'leaf',mode:'arc',col:0xe9b136,col2:0xd2aa3a,size:.5,dur:1.5,seed:15}),
  drops:fxSprite(40,{shape:'drop',mode:'flow',col:0xe6f6fa,col2:0x9fd2e2,size:.11,dur:1.7,stagger:.6,seed:6,op:.95}),rings:fxSprite(12,{shape:'ring',mode:'ring',col:0xf2fbff,col2:0xbfe2ee,size:1.5,dur:2.0,stagger:1.6,seed:16,op:.8}),ribbon:fxRibbon(),
  dust:fxSprite(18,{shape:'puff',mode:'rise',col:0xe8cf96,col2:0xd0b070,size:1.5,dur:2.0,op:.5,seed:7}),chaff:fxSprite(44,{shape:'sliver',mode:'toss',col:0xe8c858,col2:0xb8964c,size:.26,dur:1.7,stagger:.25,seed:17}),chaffL:fxSprite(20,{shape:'leaf',mode:'toss',col:0x9cc24a,col2:0xd8b84a,size:.2,dur:1.9,stagger:.3,seed:18}),
  litter:fxSprite(36,{shape:'sliver',mode:'rest',col:0xe2c458,col2:0xb8964c,size:.24,dur:7.5,stagger:.04,seed:27}),thump:fxSprite(8,{shape:'puff',mode:'rise',col:0xe8d8a8,col2:0xd0b880,size:1.0,dur:1.1,stagger:.15,op:.5,seed:28}),
  splash:fxSprite(22,{shape:'drop',mode:'toss',col:0xf4fcff,col2:0xb8e0ec,size:.1,dur:.9,stagger:.3,seed:29,op:.95}),dirt:fxSprite(20,{shape:'drop',mode:'toss',col:0x6a4a30,col2:0x8a6a44,size:.11,dur:.9,stagger:.3,seed:30}),dpuff:fxSprite(6,{shape:'puff',mode:'rise',col:0xb89a70,col2:0x9a7a54,size:.7,dur:1.0,stagger:.2,op:.45,seed:31}),
  feather:fxSprite(12,{shape:'leaf',mode:'rest',col:0xf2ead8,col2:0xb89060,size:.13,dur:3.2,stagger:.06,seed:32}),pre:fxSprite(2,{shape:'ring',mode:'ring',grow:'(1.15-u)',col:0xfff0b0,col2:0xffd070,size:2.2,dur:.26,stagger:.2,add:1,seed:33,op:.9}),glit:fxSprite(20,{shape:'drop',mode:'toss',col:0xfff6c8,col2:0xffc860,size:.07,dur:1.7,stagger:.3,add:1,seed:34}),
  stars:fxSprite(18,{shape:'star',mode:'rise',col:0xfff6c8,col2:0xffc860,size:.9,dur:1.4,add:1,seed:8}),halo:fxSprite(3,{shape:'ring',mode:'ring',col:0xffe9a0,col2:0xffd070,size:2.0,dur:1.0,stagger:.5,add:1,seed:9,op:.8})};Object.values(FXS).forEach(q=>fxG.add(q));
 let sheafIM=null;
 st.ticks.push(t=>{for(const k in FXS){const q=FXS[k];if(q.visible&&t>q.userData.tEnd)q.visible=false;}if(sheafIM&&sheafIM.visible&&t>sheafIM.userData.tEnd)sheafIM.visible=false;});
 const CART=[X0-1.7,.9,FZ0-1.9];
 /* ลำดับจังหวะ: ก่อน (ย่อ/รวบ) → กระทบ (พุ่ง/แตก) → หลัง (ของค้าง: ฟางบนพื้น วงน้ำค่อยนิ่ง ขนร่วง) · หน่วงเวลาด้วย uniform (ไม่มี timer) */
 const now=()=>K.U.uTime.value,P=id=>F.plots[idx(F.plots,id)]||F.beds[idx(F.beds,id)];
 F.fx={hit(id){const i=idx(F.plots,id);if(i>=0)HIT.value[i]=now();},
  sheaf(id){const p=F.plots[idx(F.plots,id)];if(!p)return;const a=[p.x,.5,p.z],sz=[p.w*.8,.3,p.d*.8],D=.22;F.fx.hit(id);FXS.straw.fire(a,CART,sz,D);FXS.litter.fire([p.x,.5,p.z],[p.x,p.c[1]+.03,p.z],[p.w*.85,.2,p.d*.85],D);
   FXS.thump.fire([CART[0],CART[1]+.1,CART[2]],CART,[1.2,.2,.8],D+1.35);
   if(sheafIM){const U=sheafIM.material.userData.U;U.uA.value.set(a[0],a[1],a[2]);U.uB.value.set(CART[0],CART[1],CART[2]);U.uSz.value.set(sz[0],sz[1],sz[2]);U.uT0.value=now()+D;sheafIM.count=K.P3.lv()>=2?4:7;sheafIM.visible=true;sheafIM.userData.tEnd=now()+D+2.3;}else FXS.sheafS.fire(a,CART,sz,D);},
  water(id){const i=idx(F.plots,id),p=F.plots[i];if(!p)return;const L=p.x<X0,a=[L?X0-3.1:X0+.2,.34,p.z],b=[L?X0-2.45:X0+.85,p.c[1]+.04,p.z];FXS.ribbon.fire(a,b);FXS.drops.fire(a,[b[0]+.2,b[1]+.02,b[2]],[.1,.05,.26],.25);
   FXS.splash.fire([b[0]+.1,b[1]+.02,b[2]],b,[.3,.02,.4],.45);FXS.rings.fire(b,[b[0]+.7,p.c[1]+.045,p.z],[1.5,0,2.6],.45);if(F.state.rice[i]&&F.state.rice[i].water)wRise[i]=now()+.4;},
  dust(id){const p=F.plots[idx(F.plots,id)];if(!p)return;const a=[p.x,.45,p.z],sz=[p.w*.9,.3,p.d*.9];F.fx.hit(id);FXS.dust.fire(a,a,sz,.18);FXS.chaff.fire(a,a,sz,.18);FXS.chaffL.fire(a,a,sz,.2);FXS.litter.fire(a,[p.x,p.c[1]+.03,p.z],sz,.2);},
  praise(x,y,z){const c=[x,y,z];FXS.pre.fire(c,[x,Math.max(.12,y-.9),z],[.1,0,.1]);FXS.stars.fire(c,c,[1.0,.5,1.0],.2);FXS.halo.fire(c,[x,Math.max(.12,y-.9),z],[.1,0,.1],.2);FXS.glit.fire([x,y+.3,z],c,[.8,.4,.8],.3);},
  cans(){F._cansT=now();},
  _dirt(p){FXS.dirt.fire([p.x,p.c[1]+.1,p.z],[p.x,p.c[1],p.z],[p.w*.8,.05,p.d*.8],.12);FXS.dpuff.fire([p.x,p.c[1]+.15,p.z],[p.x,0,p.z],[p.w*.7,.1,p.d*.7],.15);},
  _feather(p,h){FXS.feather.fire([p.x,p.c[1]+h+.3,p.z],[p.x,p.c[1]+.04,p.z],[p.w*.7,.4,p.d*.7],.15);FXS.dpuff.fire([p.x,p.c[1]+h,p.z],[p.x,0,p.z],[p.w*.5,.2,p.d*.5],.05);},
  _unlock(x,y,z){FXS.pre.fire([x,y,z],[x,y,z+.02],[.05,0,.05]);FXS.stars.fire([x,y+.2,z],[x,y,z],[.5,.3,.5],.18);FXS.dpuff.fire([x,.2,z],[x,0,z],[.6,.1,.6],.55);}};
 /* ---- ขอบฟ้า เมฆ บรรยากาศ ---- */
 const hz=night?0x23284a:tm=='eve'?0xe8c8a8:0xcfe2ec;
 const RG=new T.Group(),RN=new T.Group();RG.position.set(10,0,-5);RG.scale.set(.76,1,1);GR.add(RG);RN.position.set(10,0,-22);GR.add(RN);   /* MAP3: แนวไม้ล้อมเขตเดิน (วงรี 38×50) · ภูถอยออก */
 K.ridge2(RG,{a0:0,a1:360,r:50,h:2.6,hex:night?0x26402c:0x5a8a3c,seed:5,trees:2.2,haze:.05,seg:150,freq:14,slope:.2,base:-.4,hazeHex:hz});
 K.ridge2(RN,{a0:6,a1:174,r:74,h:7,hex:night?0x2a3c3a:0x5f8656,seed:6,flat:.6,haze:.3,seg:60,freq:4,slope:.6,base:-.5,top:night?0x34463c:0x86a05a,hazeHex:hz});
 K.ridge2(RN,{a0:2,a1:178,r:104,h:13,hex:night?0x2a3454:0x5c7ea4,seed:7,haze:.45,seg:56,freq:3.5,peak:1.6,base:-.5,hazeHex:hz});
 K.ridge2(RN,{a0:-4,a1:184,r:138,h:18,hex:night?0x2c3458:0x7492b8,seed:8,haze:.62,seg:48,freq:3,peak:1.9,base:-.5,hazeHex:hz});
 {const r=K.rng(5),cc=night?0x3a4468:tm=='eve'?0xffc8a0:0xffffff,op=night?.3:tm=='eve'?.75:.8;for(let i=0;i<12;i++){const a=r()*6.28,d=150+r()*60;K.puff(GR,Math.cos(a)*d,26+r()*50,-Math.abs(Math.sin(a)*d)-20,70+r()*60,22+r()*16,cc,op*(.6+r()*.4),false,.5);}}
 if(!night){K.shaft(X0-2,8,ZC+4.6,6,18,.55,tm=='eve'?.1:.05);K.birds(X0-8,12,ZC-17.4,7);K.puff(GR,X0-4,.6,ZC-15.4,40,3,tm=='eve'?0xffe0c8:0xf2f6f8,.26);}
 /* ---- ของนิ่ง (ชุด P3 เดิม + ชุด H2) : รายการ → วางใน place() ทุกครั้งที่สลับ lo/hi ---- */
 const ST=[],IN={},IND={},HS=[],HI={},HID={},ANI=[];
 const put=(set,n,x,y,z,ry,sc)=>ST.push([set,n,x,y,z,ry||0,sc||1]),ins=(set,n,x,y,z,ry,sc,det)=>{const Lq=det?IND:IN,k=set+'|'+n;(Lq[k]=Lq[k]||[]).push([x,y,z,ry||0,sc||1]);};
 const hput=(n,x,y,z,ry,sc)=>HS.push([n,x,y,z,ry||0,sc||1]),hins=(n,x,y,z,ry,sc,det)=>{const Lq=det?HID:HI;(Lq[n]=Lq[n]||[]).push([x,y,z,ry||0,sc||1]);};
 put('bld','house_yai',-3.4,0,-2.9,.25);put('nat','raintree',4.3,0,-1.4,2.1,1.14);put('bld','field_hut',X0+.9,0,FZ0-3.0,.15,1.1);EX.push([X0+.9,FZ0-3.0,1.8]);
 [[X0+7.4,FZ0-6,5.8],[-8.6,-20,5.2],[-9.4,-13,4.6],[X0+2.4,FZ0-8,5.4],[-12.5,-24,5.8],[.5,-27,5],[X0-6.6,FZ0-5.5,5],[-14,-9,4.8],[X0-9.5,ZC+13,5.2],[1.2,-13.5,4.9],[-6.5,14.5,5],[9.5,8,5.4],[11,-4,4.8],[16.5,24,5.2],[-9,24,5]].forEach((q,i)=>ins('nat','palm_sugar',q[0],hf(q[0],q[1])-.05,q[1],i*2.4,q[2]/5.5));
 ins('nat','bamboo',-9.6,0,-7.2,2,5/4.6);ins('nat','bamboo',-9.4,0,5.2,4,1);ins('nat','palm_coco',8.6+GX,0,8.8+GZ,2.6,.95);ins('nat','bamboo',-8.5,0,17.5,1,1);ins('nat','bamboo',15.5,0,-11,3,.95);
 [[-6.4,-7.4,.5,1],[X0-5.4,-7.0,.42,2],[-8.9,2.2,.6,3],[7.9,-2.9,.5,5],[9.6+GX,7.6+GZ,.6,7],[-7.6,-18.4,.7,9],[4.5,11.5,.5,4],[-5,19,.45,8],[11.5,-9,.6,6],[8,-17.5,.5,10],[13,14.5,.4,11],[-9,10.5,.55,12]].forEach(q=>ins('nat',q[3]%3==0?'rock_c':'rock_a',q[0],hf(q[0],q[1])-.03,q[1],q[3]*1.7,q[3]%3==0?q[2]/.75:q[2]/.5));
 /* MAP3 จุดพักข้างทาง (เจ้าของ 19:16 ไม่ให้โล่ง): แคร่ + โอ่ง + ตะกร้า + กล้วย/กองฟาง · LIFE = จุดผีเสื้อ/ใบไม้ร่วง (K.MAP3.life) */
 const LIFE=[];{const lo=P3.lv()>=2;[[-4.2,10.2,.6,0],[8.6,2.4,-1.2,1],[12.4,-14.6,2.4,0],[3.4,17.2,-.4,1],[15.2,-2.2,1.9,0],[-6.2,19.4,.9,1]].forEach((q,i)=>{if((lo&&i%2)||pathD(q[0],q[1])<2.6||!FB.walk(q[0],q[1]))return;const x=q[0],z=q[1],c=Math.cos(q[2]),s=Math.sin(q[2]),at=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c];
   (IN['prop2|krae|road']=IN['prop2|krae|road']||[]).push([x,0,z,q[2],1]);let p=at(1.5,.3);   /* FARM35: แคร่จุดพักข้างทาง = คีย์ไม้แยก (ไม่ซ่อมตามเลเวล) */
   ins('prop','jar',p[0],0,p[1],i,1.2);p=at(-1.4,.6);ins('prop',i%2?'basket_fruit':'basket',p[0],0,p[1],i*2,1.25,1);p=at(-.4,-1.9);
   if(q[3]==0){ins('prop2','banana',p[0],0,p[1],i*1.7,1.05);LIFE.push([p[0],0,p[1],'leaf']);}else{ins('prop2','haystack',p[0],0,p[1],i,.8);p=at(1.2,1.7);ins('prop','kratip',p[0],0,p[1],i,1.2,1);}
   p=at(-1.8,-.8);ins('prop2',i%2?'bush_chaba':'bush_khem',p[0],hf(p[0],p[1])-.02,p[1],i*3,.7,1);LIFE.push([p[0],.35,p[1],'fly']);});
  [[-1.5,12],[2,19.5],[4,-9.5],[11,-17],[16,-21.5],[X0-5.2,ZC+6.6],[GX-2.2,GZ+8.2]].forEach(q=>{if(FB.walk(q[0],q[1]))LIFE.push([q[0],.3,q[1],'fly']);});}
 /* รั้วสวน (ไม้ไผ่ขัดแตะ) เว้นประตูด้านซ้ายหน้า */
 {const pts=[[-.9,7.4],[-.9,5.9],[5.3,5.9],[5.3,10.9],[-.9,10.9],[-.9,8.7]].map(q=>[q[0]+GX,q[1]+GZ]);for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],Ln=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(Ln/1.1)),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);
   for(let k=0;k<n;k++)ins('prop2','fence_bamboo',a[0]+(b[0]-a[0])*k/n,0,a[1]+(b[1]-a[1])*k/n,ry,Ln/n/1.1);if(i==pts.length-2)ins('prop2','fence_post',b[0],0,b[1],0,1);}ins('prop2','fence_post',-.9+GX,0,7.4+GZ,0,1);}
 ins('prop','jar',-.35+GX,0,6.55+GZ,.4,1.45);ins('prop','jar',.25+GX,0,6.4+GZ,2,1.05);ins('prop','bucket',-.3+GX,0,7.3+GZ,1,1.25);ins('prop','basket',5.75+GX,0,8.2+GZ,.4,1.25,1);ins('prop','basket_fruit',5.9+GX,0,8.9+GZ,2,1.2,1);ins('prop','kratip',-.5+GX,0,9.9+GZ,1,1.3,1);
 ins('prop2','banana',6.6+GX,0,6.6+GZ,3,1.1);ins('prop2','banana',-3.2,0,12.5,1,1.05);ins('prop2','banana',10.5,0,-13.5,2,1.1);ins('prop2','haystack',6.5,0,4.5,1.1,.8);ins('prop2','banana',-7.4,0,-5.2,5,1.05);ins('prop2','haystack',X0+6.6,0,FZ0-4.8,.8,1.15);ins('prop2','haystack',X0-5.6,0,FZ1+2.4,2.0,.6);ins('prop2','haystack',-9.2,0,-15.4,2.2,.95);ins('prop2','coop',-6.3,0,3.4,.4,1.1,1);ins('prop2','krae',5.6,0,.4,-.5,1);
 [['bush_chaba',-5.9,-.2,.8],['bush_khem',-6.3,-1.6,.75],['bush_khem',-1.4,-5.3,.7],['bush_chaba',1.5,-4.2,.85],['bush_khem',6.0+GX,11.3+GZ,.7],['bush_chaba',-1.6+GX,11.4+GZ,.8],['bush_khem',3.7+GX,12.1+GZ,.75],['bush_chaba',.9+GX,12.4+GZ,.8],['bush_khem',5.2+GX,13.2+GZ,.6],['bush_chaba',-2.9,9.5,.7],['bush_khem',1.2,16.5,.65],['bush_chaba',4.6,-10.5,.7],['bush_khem',10.6,-15.4,.65],['bush_chaba',15.4,1.5,.7],['bush_khem',-5.4,-7.6,.7],['bush_chaba',X0+4.3,FZ1+.9,.75],['bush_khem',X0-4.9,FZ1+.8,.6]].forEach(q=>ins('prop2',q[0],q[1],hf(q[1],q[2])-.02,q[2],q[1]*7,q[3],1));
 ins('prop','sack',X0+3.4,0,FZ0-2.2,.4,1.25,1);ins('prop','sack',X0+3.0,0,FZ0-1.8,1.6,1.15,1);ins('prop','crate',X0+5.9,0,FZ0-1.7,.3,1.2,1);ins('prop','basket',X0+1.2,0,FZ1+.7,.4,1.3);ins('prop','bucket',X0-3.3,0,FZ1+.6,1,1.2,1);ins('prop','kratip',X0+.7,0,FZ1+.9,2,1.3,1);
 [[-17,-25,.8],[13,-27,.7],[-6,-31,.75],[22,-23,.85],[-27,-21,.9],[3,-37,.9],[-19,-38,1],[17,-40,1.05]].map(q=>[q[0]*1.7+10,q[1]-36,q[2]]).forEach((q,i)=>ins('far','far_grove',q[0],hf(q[0],q[1])-.15,q[1],i*1.7,q[2]));
 [[-11,-35,.8,.4],[10,-33,.75,-.5],[25,-30,.85,1.2]].map(q=>[q[0]*1.7+10,q[1]-36,q[2],q[3]]).forEach(q=>ins('far','far_hamlet',q[0],hf(q[0],q[1])-.15,q[1],q[3],q[2]));
 ANI.push({n:'buffalo',x:WAL[0]+.2,z:WAL[1]+.1,ry:.5,y:-.3,r:0,clip:'Idle'},{n:'buffalo',x:X0+3.2,z:FZ1+2.3,ry:2.6,r:1.5,s:.85,clip:'Graze'},{n:'hen',x:X0+3.6,z:FZ0-1.6,ry:2.4,r:1.2},{n:'hen',x:X0-1.4,z:FZ1+1.5,ry:1,r:1.1,det:1},{n:'hen',x:-5.6,z:2.6,ry:.5,r:1.4,det:1},{n:'rooster',x:X0+4.9,z:FZ0-.8,ry:1,r:1.3,det:1},{n:'hen',x:-1.6,z:4.6,ry:1.2,r:1.2,det:1},{n:'hen',x:2.4+GX,z:12.3+GZ,ry:2.2,r:1.0});
 /* ชุด H2 (เมื่อมี glb): ยุ้ง ฝาย เกวียน เสากระป๋อง ขอบแปลง ป้ายล็อก บัว บ่อปุ๋ย แผงรับซื้อ ฯลฯ — ตำแหน่งอยู่ใน F.pins */
 const PIN=F.pins;Object.assign(PIN,{hut:[X0+.9,3.6,FZ0-3.0],granary:[X0+4.5,3.4,FZ0-3.5],cart:[CART[0],2.0,CART[2]],weir:[X0-4.05,1.3,ZC],scare:[X0,2.6,ZC],rope:[X0,1.5,FZ1+.3],wallow:[WAL[0],1.7,WAL[1]],tak:[X0+5.3,2.0,ZC-2.6],
  jar:gq([-.35,1.7,6.55]),compost:gq([-.3,1.2,10.1]),cans:gq([-.3,1.0,8.3]),gate:gq([-.9,1.6,8.05]),yai:[-3.4,5.4,-2.9],exitField:[X0-2.6,1.4,FZ1+1.0],exitGarden:gq([-1.9,1.4,8.1]),stallBuy:gq([7.4,2.6,5.2]),stallDeco:gq([9.3,2.6,7.4])});
 if(FB.HAS.farm){hput('oxcart',CART[0],0,CART[2],.3);hput('weir',X0-4.05,0,ZC,0);hput('can_poles',X0,0,ZC,0);hput('wallow_post',WAL[0]+1.6,0,WAL[1]+1.3,.4);
  F.plots.forEach(p=>hins('plot_corner',p.x,0,p.z,0,1));F.beds.forEach(p=>hins('bed_frame',p.x,0,p.z,0,1));hput('water_can',-.3+GX,0,8.3+GZ,.6);hput('compost_pit',-.3+GX,0,10.1+GZ,0);hput('garden_gate',-.9+GX,0,8.05+GZ,Math.PI/2);
  hput('stall_buy',7.4+GX,0,5.2+GZ,-.6);hput('stall_basketry',9.3+GX,0,7.4+GZ,-.95);hput('field_gate',X0-2.6,0,FZ1+.6,0);hins('sheaf',CART[0]+.1,.95,CART[2],.3,1,1);hins('sheaf',CART[0]-.3,.98,CART[2]+.2,1.4,1,1);hins('sheaf',X0+2.2,0,FZ1+.6,.6,1.1);hins('sheaf',X0+2.55,0,FZ1+.85,2.2,1.1);hins('sheaf',X0+2.3,0,FZ1+1.1,4,1.1,1);}
 else{/* ร่าง: ตัวแทนด้วยโค้ด (ยุ้ง เกวียน ฝาย หุ่นไล่กา เสาเชือก ขอบแปลง) — ถูกแทนด้วย glb ชุด farm */
  const bm=0xb89a5a,dw=0x6a4a30;{const g=new T.Group();g.position.set(X0+4.5,0,FZ0-3.5);g.rotation.y=-.35;GR.add(g);for(const sx of[-1,1])for(const sz of[-1,1])K.c2(.07,.09,1.0,dw,CL.bark,sx*.8,.5,sz*.6,g,6);K.b2(2.0,1.3,1.6,0xc2a468,CL.weave,0,1.65,0,g);K.roof2(g,{w:2.9,d:2.4,h:1.0,y:2.3,kind:'thatch'});}
  {const g=new T.Group();g.position.set(CART[0],0,CART[2]);g.rotation.y=.3;GR.add(g);K.b2(1.9,.12,1.0,0x8a6a44,CL.plankH,0,.75,0,g);for(const sz of[-1,1]){const w=K.c2(.55,.55,.08,dw,CL.plankV,0,.55,sz*.6,g,12);w.rotation.x=Math.PI/2;K.b2(1.9,.4,.05,0x9a7a50,CL.plankH,0,1.0,sz*.48,g);}K.b2(1.4,.06,.06,dw,CL.bark,1.6,.7,0,g);}
  K.b2(.9,.5,.16,0x7a5a3c,CL.plankH,X0-4.05,.3,ZC,GR);
  F.plots.forEach(p=>{for(const sx of[-1,1])for(const sz of[-1,1])K.c2(.04,.05,.5,bm,CL.bark,p.x+sx*(p.w/2+.1),.25,p.z+sz*(p.d/2+.1),GR,5);});
  F.beds.forEach(p=>{for(const sz of[-1,1])K.b2(p.w+.12,.2,.06,bm,CL.weave,p.x,.1,p.z+sz*(p.d/2+.03),GR);for(const sx of[-1,1])K.b2(.06,.2,p.d+.12,bm,CL.weave,p.x+sx*(p.w/2+.03),.1,p.z,GR);});
  [[X0-3.5,ZC-5.1],[X0+3.5,ZC-5.1],[X0-3.5,ZC+5.1],[X0+3.5,ZC+5.1]].forEach(q=>K.c2(.04,.05,1.9,bm,CL.bark,q[0],.95,q[1],GR,5));}
 /* แนวคลองส่งน้ำข้างนา + ปลักควาย (ผิวน้ำ) */
 {const w=new T.Mesh(new T.PlaneGeometry(.5,11.4),K.waterMat(night?0x44506c:0x7fb0b8,.8));w.rotation.x=-Math.PI/2;w.position.set(X0-4.05,.05,ZC);w.receiveShadow=true;w.name='h2ditch';GR.add(w);
  const b=K.GB2(),er=[.27,.17,.09],e2=[.18,.11,.06];for(const sx of[-1,1]){const x0=X0-4.05+sx*.25,x1=X0-4.05+sx*.5;b.quad([x0,.02,ZC-5.7],[x1,.14,ZC-5.7],[x1,.14,ZC+5.7],[x0,.02,ZC+5.7],CL.white,sx>0?[e2,er,er,e2]:[e2,er,er,e2]);}b.mesh(0xffffff,GR);
  const m=new T.Mesh(new T.CircleGeometry(WAL[2]*.86,20),new T.MeshStandardMaterial({color:K.col(night?0x3a3630:0x7a644a),roughness:.25,metalness:.2}));m.rotation.x=-Math.PI/2;m.scale.set(1,.82,1);m.position.set(WAL[0],-.2,WAL[1]);m.receiveShadow=true;m.name='h2wallow';GR.add(m);}
 /* ---- หญ้า (1 draw + ชุดแน่นของระดับสูง) + ดอกหญ้า ---- */
 {const rr=K.rng(909),gp=[],GC=K.GRASS2,okg=(x,z)=>!EX.some(e=>Math.hypot(x-e[0],z-e[1])<e[2])&&!inG(x,z,-1.1,5.5,5.7,11.1)&&!inR(x,z,X0-IX,X0+IX,ZC-IZ,ZC+IZ)&&Math.hypot(x-WAL[0],z-WAL[1])>WAL[2]&&(Math.abs(x-X0+4.05)>.55||z>ZC+5.8||z<ZC-5.8);
  for(let i=0;i<14000&&gp.length<1050;i++){const x=-13+rr()*32,z=-9+rr()*(23.2+GZ+2.5);if(!okg(x,z)||pathD(x,z)<.95)continue;const yard=Math.hypot((x+1.6)*.8,z-1.2);if(yard<4.9||(gm(x,z)<.5&&!(pathD(x,z)<1.9&&rr()<.5)))continue;   /* MAP3: ทุ่งระหว่างลานบ้าน–สวน (ชิดขอบทางแน่นกว่า) */gp.push([x,hf(x,z)-.02,z,.8+rr()*.45,rr()<.3?GC[6+Math.floor(rr()*2)]:GC[Math.floor(rr()*6)]]);}
  for(let i=0;i<9000&&gp.length<1850;i++){const x=-2+rr()*(X0+10),z=FZ0-5+rr()*27;if(!okg(x,z)||pathD(x,z)<.95)continue;const fd=Math.max(Math.max(FX0-x,x-FX1),Math.max(FZ0-z,z-FZ1));if(fd<0&&!(Math.abs(x-X0)<.2||Math.abs(x-X0)>IX+.1||Math.abs(z-ZC)<.2||Math.abs(z-ZC)>IZ+.1))continue;
   gp.push([x,hf(x,z)+(fd<0?.18:-.02),z,(fd<0?.5:.75)+rr()*.4,GC[Math.floor(rr()*9)]]);}
  for(let i=0;i<260;i++){const x=X0-5.2+rr()*10.4,z=FZ1+.05+rr()*3.6;if(!okg(x,z)||pathD(x,z)<.55)continue;gp.push([x,hf(x,z)-.02,z,(z<FZ1+.5?1.2:.85)+rr()*.5,GC[Math.floor(rr()*9)]]);}
  for(let i=0;i<46;i++){const a=rr()*6.28,d=WAL[2]*(.9+rr()*.25),x=WAL[0]+Math.cos(a)*d,z=WAL[1]+Math.sin(a)*d*.85;gp.push([x,hf(x,z)-.04,z,1.5+rr()*.7,[0x5d8a34,0x6f9436,0x86a83e][i%3]]);}
  F.grass=K.grass2(s,gp,{seed:31});
  const hg=new T.Group();hg.name='grassHigh';hg.userData.q='high';s.add(hg);const jr=K.rng(8282),g2=[];gp.forEach(q=>{for(let k=0;k<2;k++){const x=q[0]+(jr()-.5)*.6,z=q[2]+(jr()-.5)*.6;if(okg(x,z)&&pathD(x,z)>.9)g2.push([x,q[1],z,q[3]*(.7+jr()*.5),q[4]]);}});const gh=K.grass2(hg,g2,{seed:32});
  /* B10-3D: หญ้าที่อยู่ในเขตทุ่งขยาย = ซ่อนเฉพาะตอนเปิด (สเกล 0 · จำเมทริกซ์เดิม) → ปิด = หญ้าเดิมครบทุกต้น ไม่เพิ่ม draw */
  const inX=q=>inR(q[0],q[2],EX0-.2,EX1+.2,EZ0-.2,EZ1+.2),GH=[];
  F._gx=on=>{if(!GH.length)[F.grass,gh].forEach(im=>{if(!im)return;const m4=new T.Matrix4(),L=[];for(let i=0;i<im.instanceMatrix.count;i++){im.getMatrixAt(i,m4);if(inX([m4.elements[12],0,m4.elements[14]]))L.push([i,m4.clone()]);}GH.push([im,L]);});
   GH.forEach(q=>{q[1].forEach(e=>q[0].setMatrixAt(e[0],on?Z4:e[1]));q[0].instanceMatrix.needsUpdate=true;});};
  const fl=[];for(let i=0;i<gp.length;i+=7)if(!inX(gp[i]))fl.push([gp[i][0]+.1,gp[i][1],gp[i][2]+.07]);K.flowers2(D,fl);}
 /* ---- บรรยากาศ: ควันครัว ใบไม้ร่วง ฝุ่นแดด/หิ่งห้อย ดาว ---- */
 K.root=null;const sm=P3.smoke('house_yai',-3.4,-2.9,.25);K.smoke2([[sm.x,sm.y,sm.z,1.2]],{op:night?.2:.36});K.leaves2(night?8:16,[4.3,.15,-1.4],[6.4,5.2,6.4],{seed:5});
 if(night){K.stars(260);K.fireflies(26,[X0,.4,ZC],[9,1.6,11]);K.motes(12,[2.2+GX,.3,8.4+GZ],[6,1.2,5]);K.glow(GR,-3.0,2.9,-1.5,2.4,0xffb460,.5);}
 else{K.motes(tm=='eve'?34:20,[X0,.4,ZC],[10,2.2,8],{col:tm=='eve'?0xffe0b0:0xfff4d8,size:.1,amp:.8,blink:0,op:tm=='eve'?.5:.32,drift:[.7,.1,.25],seed:4});K.motes(16,[2+GX,.3,7+GZ],[9,2.2,7],{col:0xfff0c8,size:.09,amp:.7,blink:0,op:.3,drift:[.5,.1,.2],seed:9});}
 K.bake(GR);K.bake(D);K.lodWatch2(st);
 /* ---- วางชุดโมเดล (lo ตอนเข้า → hi เมื่อสตรีมเสร็จ) ---- */
 const sets=['bld','nat','prop','prop2','far','anim'].concat(FB.HAS.farm?[S_FARM]:[],FB.HAS.deco?[S_DECO]:[]);
 const loadAll=(w,pri)=>Promise.all(sets.map(k=>k=='anim'?P3.zoo(w,pri):P3.load(k,k=='far'?'lo':w,pri))).then(a=>{const PK={};sets.forEach((k,i)=>PK[k]=a[i]);return PK;});
 const dropAll=g=>K.release(g);
 const okA=(x,z)=>F.ok(x,z)&&!EX.some(e=>Math.hypot(x-e[0],z-e[1])<e[2]+.25)&&!inG(x,z,-1.2,5.6,5.6,11.2)&&pathD(x,z)>.75&&!inR(x,z,X0-4.8,X0+4,FZ0-.4,FZ1+.3);
 let cur=null,PKc=null;
 /* เครื่องมือ + ของแต่งบ้าน: กลุ่มแยก รวม draw ใหม่เมื่อเปลี่ยน (เหตุการณ์นาน ๆ ครั้ง) */
 const TOOLS={scare:[['scarecrow',X0,0,ZC,.3,1]],gate:[['bamboo_trough',X0-1.75,0,ZC,0,1]],tak:[['etaen',X0+5.3,0,ZC-2.6,-.5,1]],compost:[['compost_heap',-.3+GX,0,10.1+GZ,0,1]],can2:[['water_can',-.05+GX,0,8.75+GZ,2.2,1]],basket:[['granary_big',X0+4.5,0,FZ0-3.5,-.35,1]],
  pole:[['basket_fruit',XO-1.25,0,EZ1+.8,.5,1.2,'prop']],cart:[['oxcart',XF+.6,0,EZ1+1.7,-.35,1]],bucket:[['bucket',XO+1.25,0,EZ1+.75,.8,1.2,'prop']]};   /* B10-3D: [โมเดล,x,y,z,ry,s,ชุด (ไม่ใส่ = farm)] */
 /* B10-3D ส่วนประกอบโค้ดของเครื่องมือไร่/สวน (รวม draw กับกลุ่มเครื่องมือ) · ไม้สอยพาดหลักง่าม · อ้อย+กระสอบมันบนเกวียน · แคร่ตากยางก้อนถ้วย */
 const TOOLX={pole:g=>{const x=XO-.3,z=EZ1+.85;for(const dx of[-.85,.85])K.c2(.03,.036,.5,0x8a6a44,CL.bark,x+dx,.25,z,g,5);const pl=K.c2(.022,.028,2.7,0xc8b070,CL.bark,x+.25,.52,z,g,5);pl.rotation.z=Math.PI/2;
   const bk=K.c2(.1,.06,.16,0xb89a5a,CL.weave,x+1.62,.55,z,g,7);bk.rotation.z=Math.PI/2;},
  cart:(g,PK)=>{const q=new T.Group();q.position.set(XF+.6,0,EZ1+1.7);q.rotation.y=-.35;g.add(q);for(let i=0;i<6;i++){const m=K.c2(.034,.034,1.5,i%2?0x8a5a46:0x9a6a50,CL.bark,-.2,1.03+Math.floor(i/3)*.065,-.28+(i%3)*.075+Math.floor(i/3)*.04,q,5);m.rotation.z=Math.PI/2;}
   if(PK&&PK.prop){P3.put(q,PK.prop,'sack',.45,.97,.2,.4,1,{night});P3.put(q,PK.prop,'sack',.55,.97,-.2,1.7,.95,{night});}},
  bucket:g=>{const x=XO+1.25,z=EZ1+.75;K.b2(.62,.05,.26,0x9a7a50,CL.plankH,x+.6,.2,z+.05,g);for(const dx of[-.24,.24])K.b2(.05,.18,.22,0x8a6a44,CL.plankH,x+.6+dx,.09,z+.05,g);
   for(let i=0;i<3;i++)K.c2(.075,.065,.06,0xf0ece0,CL.white,x+.42+i*.18,.255,z+.05,g,7);}};
 let toolG=null,decoG=null,ghostG=null,lockIM=null;
 /* ป้ายล็อก: ปลดล็อก = กุญแจ/ป้ายเด้งขึ้น (ย่อ-ยืด) แล้วล้มหงายหายไป + ประกาย + ฝุ่น */
 const lPrev={},lAn={},lT=new T.Matrix4(),lR=new T.Matrix4(),lV=new T.Vector3();
 const NL=10+F.xplots.length;   /* B10-3D: ป้ายล็อก 0–3 นา · 4–9 ผัก · 10–17 ไร่/สวน (แสดงเฉพาะเมื่อทุ่งขยายเปิด · ปิด = หายเงียบ ไม่เล่นท่าปลด) */
 const setLocks=()=>{woodLocks();for(let i=0;i<NL;i++){const S=i<4?F.state.rice[i]:i<10?F.state.veg[i-4]:F.state.ext[i-10],lk=!!(S&&S.lock)&&(i<10||XON);if(lPrev[i]===true&&!lk&&F._live&&lockIM&&(i<10||XON)){lAn[i]=K.U.uTime.value;const e=lockIM[0].userData.m0[i].elements;F.fx._unlock(e[12],e[13]+1.0,e[14]);}lPrev[i]=lk;}
  if(!lockIM)return;lockIM.forEach(im=>{im.count=XON?NL:10;for(let i=0;i<NL;i++){if(lAn[i]!=null)continue;im.setMatrixAt(i,lPrev[i]?im.userData.m0[i]:Z4);}im.instanceMatrix.needsUpdate=true;});};
 st.ticks.push(t=>{let any=false;for(const k in lAn){any=true;const i=+k,u=Math.min(1,(t-lAn[k])/1.0);let hop=0,sy=1,sx=1,ang=0,sc=1;
   if(u<.12){sy=1-.3*(u/.12);sx=1+.18*(u/.12);}else if(u<.42){const v=(u-.12)/.3;hop=.42*Math.sin(v*3.14159);sy=1+.25*Math.sin(v*3.14159);sx=1-.1*Math.sin(v*3.14159);}else{const v=(u-.42)/.58;ang=-1.5*v*v;sc=1-smoothstep01((v-.75)/.25);}
   if(lockIM)lockIM.forEach(im=>{lT.copy(im.userData.m0[i]);lT.multiply(lR.makeTranslation(0,hop,0)).multiply(lR.makeRotationX(ang)).scale(lV.set(sx*sc,sy*sc,sx*sc));im.setMatrixAt(i,u>=1?Z4:lT);im.instanceMatrix.needsUpdate=true;});if(u>=1)delete lAn[k];}});
 const smoothstep01=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
 const rebTools=()=>{dropAll(toolG);toolG=null;const pk=PKc&&PKc[S_FARM];if(!pk||!st.scene)return;toolG=new T.Group();toolG.name='h2tools';s.add(toolG);const WG={};Object.keys(TOOLS).forEach(k=>{if(F.state.tools[k]&&(!FB.XTOOLS[k]||XON))TOOLS[k].forEach(q=>{const P=q[6]?PKc[q[6]]:pk;if(P)P3.put(wGrp(WG,toolG,q[0])||toolG,P,q[0],q[1],q[2],q[3],q[4],q[5],{night});});if(TOOLX[k]&&F.state.tools[k]&&XON)TOOLX[k](toolG,PKc);});if(!F.state.tools.basket)P3.put(wGrp(WG,toolG,'granary')||toolG,pk,'granary',X0+4.5,0,FZ0-3.5,-.35,1,{night});K.bake(toolG);wBake(WG);woodTools();K.r.shadowMap.needsUpdate=true;};
 const rebDeco=()=>{dropAll(decoG);decoG=null;dropAll(ghostG);ghostG=null;if(F._lampL){F._lampL.forEach(l=>s.remove(l));F._lampL=null;}const pk=PKc&&PKc[S_DECO];if(!pk||!st.scene)return;decoG=new T.Group();decoG.name='h2deco';s.add(decoG);const lamps=[];
  /* ของใต้ถุน: วัสดุเรืองอ่อน (เหมือนแสงสะท้อนจากลานที่ bake ไว้) ให้อ่านรูปทรงออกในเงาเรือน */
  if(!F._uMat||F._uMat.map!==pk.map){F._uMat=P3.mat(pk,false,night).clone();F._uMat.emissive=new T.Color(1,.93,.8);F._uMat.emissiveMap=pk.map;F._uMat.emissiveIntensity=night?.2:.42;}
  Object.keys(F.state.home).forEach(sl=>{const id=F.state.home[sl],q=slotOf(sl);if(!q||!FB.DECO[id]||!pk.models[id])return;const dg=P3.put(decoG,pk,id,q.x,q.y,q.z,q.ry,FB.DECO[id][4]||1,{night});if(q.zone=='u'&&q.id!='u4')dg.traverse(m=>{if(m.isMesh&&!m.material.emissiveMap)m.material=F._uMat;});if(FB.DECO[id][2]){K.glow(decoG,q.x,q.y+.35,q.z+.1,night?1.7:.9,0xffb460,night?.9:.35);lamps.push(q);}});if(F.mode=='lo'||(cur&&cur.mode=='lo')){const ks=Object.keys(F.state.home).filter(sl=>{const q=slotOf(sl);return q&&q.zone!='w'&&q.zone!='v';});if(ks.length){const bi=P3.blobIM(decoG,ks.length),d0=new T.Object3D();ks.forEach((sl,i)=>{const q=slotOf(sl),r=[0,1.1,2.0,3.2][q.sz];d0.position.set(q.x,hf(q.x,q.z)+.03,q.z);d0.scale.set(r,1,r*.85);d0.updateMatrix();bi.setMatrixAt(i,d0.matrix);});bi.instanceMatrix.needsUpdate=true;}}
  K.bake(decoG);
  if(night&&lamps.length){F._lampL=lamps.slice(0,2).map(q=>{const l=K.plight(0xffb060,1.1,7);l.position.set(q.x,q.y+.3,q.z+.3);s.add(l);return l;});}
  const gh=F.state.ghost;if(gh){const q=slotOf(gh[1]);if(q&&pk.models[gh[0]]){ghostG=new T.Group();ghostG.name='h2ghost';s.add(ghostG);const g=P3.put(ghostG,pk,gh[0],q.x,q.y,q.z,q.ry,FB.DECO[gh[0]][4]||1,{night,noShadow:true});
    const gm2=new T.MeshStandardMaterial({map:pk.map,transparent:true,opacity:.62,roughness:.9,emissive:K.col(0xffe6a8,0),emissiveIntensity:.35,depthWrite:false});g.traverse(m=>{if(m.isMesh){m.material=gm2;m.castShadow=false;}});
    const y0=q.y;st.ticks.push(function bob(t){if(!ghostG||!ghostG.parent||g.parent!==ghostG){const i=st.ticks.indexOf(bob);if(i>=0)st.ticks.splice(i,1);return;}g.position.y=y0+.06+Math.sin(t*3)*.04;});}}
  K.r.shadowMap.needsUpdate=true;};
 F.tool=(k,on)=>{F.state.tools[k]=!!on;rebTools();};
 F.deco={slots:FB.SLOTS,items:FB.DECO,def:id=>DEF[id]||null,fits:(id,sl)=>{const d=FB.DECO[id],q=slotOf(sl);return !!(d&&q&&d[0].split(' ').indexOf(q.zone)>=0&&d[1]<=q.sz&&!(q.low&&d[3]));},
  set(home){F.state.home=Object.assign({},home||{});rebDeco();},ghost(id,sl){F.state.ghost=id&&sl?[id,sl]:null;rebDeco();}};
 const place=(PK,mode)=>{const g=new T.Group();g.name='h2p';s.add(g);const sg=new T.Group();sg.name='h2ps';g.add(sg);
  wMats.clear();const WG={};ST.forEach(q=>P3.put(wGrp(WG,g,q[1])||sg,PK[q[0]],q[1],q[2],q[3],q[4],q[5],q[6],{night}));if(PK[S_FARM])HS.forEach(q=>P3.put(wGrp(WG,g,q[0])||sg,PK[S_FARM],q[0],q[1],q[2],q[3],q[4],q[5],{night}));K.bake(sg);wBake(WG);
  const dg=new T.Group();dg.name='h2pd';dg.userData.lodHide=2;dg.visible=P3.lv()<2;g.add(dg);
  const I2=(Lq,par)=>Object.keys(Lq).forEach(k=>{const a=k.split('|'),far=a[0]=='far',wk=FB.WOOD[a.slice(1).join('|')],ims=P3.inst(par,PK[a[0]],a[1],far&&mode=='lo'?Lq[k].filter((q,i)=>i%2==0):Lq[k],{night,far:far?2.4:0,noShadow:far});if(!far&&wk)wInst(ims,wk);});I2(IN,g);I2(IND,dg);
  if(PK[S_FARM]){Object.keys(HI).forEach(n=>{const k=FB.WOOD_PI[n];if(!k){P3.inst(g,PK[S_FARM],n,HI[n],{night});return;}const R=WPI[k]||(WPI[k]={old:HI[n].map(()=>true),tr:[],m0:[],ims:null}),A=P3.inst(g,PK[S_FARM],n,HI[n],{night})||[],B=P3.inst(g,PK[S_FARM],n,HI[n],{night})||[],C=P3.inst(g,PK[S_FARM],n,HI[n],{night})||[];wInst(A,'old1');wInst(B,'new0');wInst(C,k+'T');R.m0=[];if(A[0])for(let i=0;i<HI[n].length;i++){const m4=new T.Matrix4();A[0].getMatrixAt(i,m4);R.m0.push(m4);}R.ims=[A,B,C];wpiSet(k);});Object.keys(HID).forEach(n=>P3.inst(dg,PK[S_FARM],n,HID[n],{night}));}
  const bl=P3.blobIM(g,ANI.length),bd=P3.blobIM(dg,ANI.length),AL=ANI.map((q,i)=>{const big=q.n=='buffalo',A=P3.animal(q.det?dg:g,PK.anim,q.n,{st,x:q.x,y:hf(q.x,q.z)+(q.y||0),z:q.z,ry:q.ry,s:q.s||1,clip:q.clip,t:i*.9});
    if(!A||!q.r)return A;return P3.roam(A,{home:[q.x,q.z],r:q.r,speed:big?.42:.5,walkScale:big?.55:.8,hf,ok:okA,graze:big?.75:.6,seed:51+i*7,blob:{im:q.det?bd:bl,i,s:big?2.1*(q.s||1):.5}});});
  lockIM=PK[S_FARM]?P3.inst(g,PK[S_FARM],'lock_sign',F.plots.map(p=>[p.x,p.c[1],p.z+p.d/2-.9,.2,1.25]).concat(F.beds.map(p=>[p.x,p.c[1],p.z+.1,-.15,.9]),F.xplots.map(p=>[p.x,p.c[1],p.z+p.d/2-.5,.15,1.05])),{night,noShadow:true}):null;if(lockIM){wInst(lockIM,'lock');}if(lockIM)lockIM.forEach(im=>{im.frustumCulled=false;im.userData.m0=[];for(let i=0;i<NL;i++){const m4=new T.Matrix4();im.getMatrixAt(i,m4);im.userData.m0.push(m4);}});
  if(PK[S_FARM]&&PK[S_FARM].models.sheaf){const q=PK[S_FARM].models.sheaf[0],sg2=q.geo.clone(),n=7,R=new Float32Array(n*3),rr=K.rng(41);for(let i=0;i<n*3;i++)R[i]=rr();sg2.setAttribute('aR',new T.InstancedBufferAttribute(R,3));
   sheafIM=new T.InstancedMesh(sg2,sheafMat(P3.mat(PK[S_FARM],false,night)),n);sheafIM.frustumCulled=false;sheafIM.castShadow=false;sheafIM.visible=false;sheafIM.name='h2fx:sheaf';sheafIM.userData.tEnd=-1;g.add(sheafIM);}else sheafIM=null;
  /* ระดับต่ำ (เงา Basic แข็ง/ของเล็กไม่มีเงานุ่ม): เงาวงกลมนุ่มใต้ของหลัก 1 draw */
  if(mode=='lo'){const BL=[[X0+4.5,FZ0-3.5,3.4],[X0+.9,FZ0-3.0,3.4],[CART[0],CART[2],2.6],[X0-4.05,ZC,1.5],[X0,ZC,1.2],[X0-2.6,FZ1+.6,2.2],[-.3+GX,8.3+GZ,.8],[-.3+GX,10.1+GZ,1.6],[-.35+GX,6.55+GZ,1.5],[.25+GX,6.4+GZ,1.1],[7.4+GX,5.2+GZ,3.4],[9.3+GX,7.4+GZ,3.4],[-.9+GX,8.05+GZ,1.6],[X0+2.3,FZ1+.85,1.3]]
     .concat(F.beds.map(p=>[p.x,p.z,2.3])),bi=P3.blobIM(g,BL.length),d0=new T.Object3D();BL.forEach((q,i)=>{d0.position.set(q[0],hf(q[0],q[1])+(i>=14?.012:.035),q[1]);d0.scale.set(q[2],1,q[2]*(i>=14?1.25:.85));d0.updateMatrix();bi.setMatrixAt(i,d0.matrix);});bi.instanceMatrix.needsUpdate=true;}
  const prev=cur;cur={g,AL,mode};PKc=PK;if(prev){prev.AL.forEach(A=>A&&A.kill());dropAll(prev.g);}
  vegMake(PK);F.state.veg.forEach((S,i)=>S&&F.veg(i));setLocks();rebTools();rebDeco();F.mode=mode;K.r.shadowMap.needsUpdate=true;};
 F.life=K.MAP3.life(st,{spots:LIFE,who:()=>{const C=window.G&&window.G.SC.farm;return C&&C.st===st&&C.A?C.A.player:null;}});
 place(await loadAll('lo',0),'lo');
 const t0=performance.now();let busy=false,fail=0;st.ticks.push(()=>{if(busy||!st.scene)return;const w=P3.lv()>=2?'lo':'hi',now=performance.now();if(w===F.mode||now-t0<(o.hold==null?1500:o.hold)||now-fail<8000)return;busy=true;
  loadAll(w,w=='hi'?1:0).then(PK=>{if(st.scene)place(PK,w);}).catch(e=>{fail=performance.now();console.warn('farm lod',e);}).then(()=>{busy=false;});});
 /* เชือกกระป๋องสั่น (ไล่นก): โยกกลุ่มเครื่องมือเล็กน้อย 1.2 วิ — CPU เฉพาะช่วงสั่น */
 st.ticks.push(t=>{if(F._cansT==null)return;const u=(t-F._cansT)/1.2;if(u>1){F._cansT=null;if(toolG)toolG.rotation.z=0;return;}if(toolG)toolG.rotation.z=Math.sin(u*40)*.012*(1-u);});
 /* สถานะเริ่ม: แปลงว่างทั้งหมด (H2-C ตั้งจริงจากเซิร์ฟเวอร์) */
 F.plots.forEach((p,i)=>F.rice(i,{}));F.beds.forEach((p,i)=>F.veg(i,{}));F.xplots.forEach((p,i)=>F.extPlot(i,{}));F._live=true;
 K.r.shadowMap.needsUpdate=true;return st;};
/* ตัวอย่างสถานะสำหรับภาพตรวจ/ทดสอบ (ไม่ใช้ในเกมจริง): FARMB.demo(F,ชุด) */
FB.demo=(F,n)=>{const ks=Object.keys(FB.CROPS);n=n||0;
 if(n==0){F.rice(0,{lv:5,birds:1});F.rice(1,{lv:4,water:true});F.rice(2,{lv:1,water:true});F.rice(3,{lock:true});
  F.veg(0,{crop:'kangkong',st:3});F.veg(1,{crop:'yardlong',st:2,wet:true});F.veg(2,{crop:'chili',st:3,birds:1});F.veg(3,{crop:null,st:0});F.veg(4,{lock:true});F.veg(5,{lock:true});}
 else if(n>=1&&n<=6){for(let i=0;i<4;i++)F.rice(i,{lv:n,water:n<4,lock:false,weeds:n==3&&i==1,birds:n>=5&&i==0?1:0});for(let i=0;i<6;i++)F.veg(i,{crop:ks[i],st:Math.min(3,Math.ceil(n/2)),lock:false,wet:n%2==0});}
 else if(n==7){for(let i=0;i<4;i++)F.rice(i,{lv:[2,3,4,5][i],water:i<2,lock:false});for(let i=0;i<6;i++)F.veg(i,{crop:ks[2+i],st:[3,3,3,3,2,3][i],lock:false,wilt:i==0?1:0,weeds:i==3});}};
FB.build=K.guard(FB.build);   /* TEXLEAK L4 */
})();
