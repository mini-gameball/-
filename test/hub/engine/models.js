/* GLB1 (17 ธ.ค. 2026): ของเพิ่มจาก Blender (models3d) — K.MODELS · เจ้าของเลือก "เอาเฉพาะของที่ได้เพิ่ม" (ไม่แทนของเดิมในเกม)
   ไฟล์: models/<id>.<hash8>.glb (ชื่อมี hash ของเนื้อไฟล์) · โหลดผ่านคิวสตรีม G.L.wantUrl(url,2) (ไม่นับโหลดแรก · ไม่บล็อกฉาก)
   GLTFLoader มีใน vendor/three-r187/three.r187.min.js อยู่แล้ว (SRI เดิม) → ไม่เพิ่มไฟล์ vendor · CSP เดิมใช้ได้ (connect-src 'self')
   ทางกลับ: โหลดไม่ได้ / ไฟล์เสีย / ระดับภาพต่ำ (P3.lv() ≥ 2) = ไม่แสดงของเพิ่ม (ของเดิมในฉากไม่ถูกแตะ) · เตือนใน console ครั้งเดียวต่อไฟล์
   ทรง: glb ชุดนี้ไม่มี normal/uv (ตั้งใจให้แรเงาแบบหน้าเรียบ) → แตกสามเหลี่ยม (non-indexed) แล้วคิด normal ต่อหน้า = flat เท่ากัน และ K.bake ใช้ต่อได้
     สีวัสดุ × COLOR_0 (ถ้ามี) → vertex color (ลดความสดตาม K.DES เหมือน K.col) · วัสดุเดียว K.M ขาว vertexColors สองหน้า (แสงกลางคืน/หมอก/เงาตามฉาก)
     node head tail leg_* (สัตว์) แยกเป็นชิ้นขยับได้ หมุนรอบจุดกำเนิดของ node · ที่เหลือรวมเป็นชิ้นเดียว (1 draw)
   ใช้: (1) EXTRA = ของเพิ่มต่อฉาก วางเองเมื่อฉากพร้อม (st.nav พร้อม) · ของ = K.P3.put ชุดปลอม 'm3d' → collide.js จดรูปทรงชนให้ (ไม่ทับทางเดิน)
          สัตว์ = ยืนที่เดิม ขยับหัว/หางเบา ๆ (ไม่ชน · วางห่างทางเดิน) (2) K.MODELS.geo(id) = ทรงรวมชิ้นเดียว (ปลาใน InstancedMesh ของ village_jmg3.js)
   เพิ่มโมเดล: models3d/hub_tools/glb_add.py MANIFEST.json --only id,id → คัดลอก+ตั้งชื่อ hash+เขียน LIST · แล้วเพิ่มจุดวางใน EXTRA */
(function(){
const T=THREE,P3=K.P3;
const LIST=/*LIST>*/{
  "boar": {"file": "boar.398e07c1.glb"},
 "cat": {"file": "cat.1e3c2260.glb"},
 "chick": {"file": "chick.641b4f24.glb"},
 "dog": {"file": "dog.b38f05e2.glb"},
 "duck": {"file": "duck.4c10ae48.glb"},
 "fsh_chon": {"file": "fsh_chon.145672fd.glb"},
 "fsh_duk": {"file": "fsh_duk.93ab60e6.glb"},
 "fsh_hoi": {"file": "fsh_hoi.96c2a4ba.glb"},
 "fsh_kung": {"file": "fsh_kung.ba02ec99.glb"},
 "fsh_mo": {"file": "fsh_mo.79e1e61e.glb"},
 "fsh_nil": {"file": "fsh_nil.a7764950.glb"},
 "fsh_siw": {"file": "fsh_siw.ab7fbbff.glb"},
 "fsh_tapian": {"file": "fsh_tapian.d10ebb76.glb"},
 "krabung": {"file": "krabung.7d1d27c6.glb"},
 "kratip": {"file": "kratip.d9c1036d.glb"},
 "mortar_rice": {"file": "mortar_rice.2adc0f46.glb"},
 "mortar_stone": {"file": "mortar_stone.45aab942.glb"},
 "plara_jar": {"file": "plara_jar.9686fe2a.glb"},
 "veg_trellis": {"file": "veg_trellis.0a34715b.glb"},
 "water_jar": {"file": "water_jar.fdb4b541.glb"}
}/*<LIST*/;
/* จุดวางของเพิ่ม (พิกัดโลกของฉาก · ตรวจแล้วด้วย test/spot_fix.py + rv_overlap.py: ห่างทางเดิน ≥1.2 ม. · ไม่ทับของเดิม/ช่องแต่งบ้าน)
   [id, x, z, ry, s, y?] · y ไม่ใส่ = ความสูงพื้น (st.nav.hf) · หัวโมเดล +X → ry = atan2(-dz,dx) ของทิศที่หัน */
const EXTRA={
 village:[
  ['cat',-5.6,-2.7,1.2],['dog',-6.6,-3.4,.3],                                    /* ใต้ถุนบ้านยาย (ในรอยเสาบ้าน ผู้เล่นเดินไม่ถึง) */
  ['chick',-3.9,-14.2,2.6],['chick',-3.6,-14.6,2.2],['chick',-4.0,-14.9,2.9],     /* ข้างเล้า นอกวงเดินของแม่ไก่ (บ้าน -6.1,-15.3 · r 1.6) */
  ['duck',-13.22,24.44,2.5,1,-.36],['duck',-13.75,23.95,1.0,1,-.36],                 /* ลอยในหนอง (ผิวน้ำ y −.28) ห่างยอ/สายเบ็ดเดิม */
  ['plara_jar',-8.09,-1.66,0],['kratip',-8.0,-2.2,.6],['mortar_stone',-6.68,-.19,0],['krabung',-7.3,.2,.4],   /* ครัวข้างบ้าน */
  ['mortar_rice',-3.06,-4.61,.8],['boar',-11.36,-18.83,.8]],                           /* ครกไม้ตำข้าวข้างบ้าน · หมูป่าชายดง */
 farm:[   /* ห่างกลางช่องของแต่งบ้าน (FB.SLOTS) ≥1.6 ม. (ช่องขนาด 3) / ≥1.0 ม. (ขนาด 2) — test/rv_overlap.py farm ต้องไม่มี h2deco */
  ['chick',-7.0,4.75,2.2],['chick',-6.72,4.3,2.6],['chick',-7.08,4.44,1.9],            /* นอกช่อง y2 และนอกวงเดินแม่ไก่ (-5.6,2.6 · r 1.4) */
  ['dog',-3.3,-3.96,1.4],['cat',-4.4,-3.9,.6],['mortar_rice',-5.6,-5.4,0],          /* ใต้ถุนด้านหลัง (ช่อง u1–u4 อยู่ด้านหน้า) */
  ['veg_trellis',5.25,28.5,0],                                                  /* ค้างไม้ท้ายสวนผัก (ไม่ทับแปลง) */
  ['boar',5.4,-27.6,.5],['duck',19.6,-27.5,0],['duck',19.5,-28.3,.3],   /* หมูป่าชายดง · เป็ดริมลำราง */
  ['plara_jar',31.4,-37.8,0],['water_jar',31.1,-36.2,0]]};                       /* ข้างยุ้ง */
const RIG=/^(head|tail|leg_(fl|fr|bl|br|l|r))$/,tpl={},pend={},fail={},warned={},geos={};
const M=K.MODELS={dir:'models/',LIST,EXTRA,tpl,fail,
 ok(){return !(P3&&P3.lv&&P3.lv()>=2);},
 url(id){const e=LIST[id];return e?M.dir+e.file:null;},
 /* โหลด + เตรียมแม่แบบ (ครั้งเดียว · ซ้ำ = Promise เดิม · พลาด = จำไว้ ไม่ลองซ้ำทั้งรอบเล่น) */
 load(id){if(tpl[id])return Promise.resolve(tpl[id]);if(fail[id])return Promise.reject(fail[id]);if(pend[id])return pend[id];const u=M.url(id);if(!u)return Promise.reject(new Error('glb: ไม่มีในตาราง '+id));
  pend[id]=G.L.wantUrl(u,2).then(buf=>{const b=new Uint8Array(buf,0,4);if(b[0]!==0x67||b[1]!==0x6c||b[2]!==0x54||b[3]!==0x46)throw new Error('ไม่ใช่ไฟล์ glb');
    return new Promise((res,rej)=>new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).parse(buf,'',res,rej));}).then(g=>{tpl[id]=prep(id,g.scene);delete pend[id];return tpl[id];})
   .catch(e=>{delete pend[id];fail[id]=e;if(!warned[id]){warned[id]=1;console.warn('glb: โหลดไม่ได้ ไม่แสดงของเพิ่ม',id,e&&e.message);}throw e;});
  return pend[id];},
 mat(){return K.M(0xffffff,.9,{vertexColors:true,envMapIntensity:.5,side:T.DoubleSide});},
 /* ชิ้นใหม่จากแม่แบบ (ยังไม่โหลด = null) · geometry ใช้ร่วมกันทุกชิ้น */
 make(id,o){o=o||{};const t=tpl[id];if(!t)return null;const root=new T.Group(),mat=M.mat();root.name='glb:'+id;
  t.parts.forEach(p=>{const m=new T.Mesh(p.geo,mat);m.name=p.name;m.position.fromArray(p.piv);m.castShadow=!!o.cast;m.receiveShadow=true;root.add(m);});root.userData.glb=id;return root;},
 /* ทรงรวมชิ้นเดียวทั้งโมเดล (ชิ้นขยับได้กลับที่เดิม) — สำหรับ InstancedMesh / K.P3.put */
 geo(id){if(geos[id])return geos[id];const t=tpl[id];if(!t)return null;const L=t.parts.map(p=>{const g=p.geo.clone();g.translate(p.piv[0],p.piv[1],p.piv[2]);return g;});
  const g=L.length>1?T.BufferGeometryUtils.mergeGeometries(L):L[0];if(L.length>1)L.forEach(x=>x.dispose());g.computeBoundingBox();g.computeBoundingSphere();return geos[id]=g;},
 hy(st,x,z){const N=st.nav;return N&&N.hf?N.hf(x,z):0;}};

/* แม่แบบ: รวมทุก primitive ต่อชิ้น (body / node ขยับได้) → BufferGeometry (position normal color) */
const lin=new T.Color(),hsl={};
function vcol(r,g,b){lin.setRGB(r,g,b);lin.getHSL(hsl,T.SRGBColorSpace);lin.setHSL(hsl.h,hsl.s*(1-K.DES),hsl.l,T.SRGBColorSpace);return lin;}
function prep(id,scene){scene.updateMatrixWorld(true);const B={},piv={body:[0,0,0]},v=new T.Vector3();let tris=0;
 scene.traverse(n=>{if(RIG.test(n.name)&&!piv[n.name]){n.getWorldPosition(v);piv[n.name]=[v.x,v.y,v.z];}});
 scene.traverse(m=>{if(!m.isMesh)return;let k='body';for(let p=m;p;p=p.parent)if(RIG.test(p.name)){k=p.name;break;}
  let g=m.geometry.clone();for(const a in g.attributes)if(a!=='position'&&a!=='color')g.deleteAttribute(a);g.morphAttributes={};if(g.index)g=g.toNonIndexed();
  g.applyMatrix4(m.matrixWorld);if(k!=='body')g.translate(-piv[k][0],-piv[k][1],-piv[k][2]);g.computeVertexNormals();   /* non-indexed → normal ต่อหน้า (flat) */
  const src=[].concat(m.material)[0],mc=src&&src.color?src.color:new T.Color(1,1,1),CA=g.attributes.color,n=g.attributes.position.count,C=new Float32Array(n*3);
  for(let i=0;i<n;i++){const c=vcol(mc.r*(CA?CA.getX(i):1),mc.g*(CA?CA.getY(i):1),mc.b*(CA?CA.getZ(i):1));C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b;}
  g.setAttribute('color',new T.BufferAttribute(C,3));tris+=n/3;(B[k]=B[k]||[]).push(g);});
 const parts=Object.keys(B).map(k=>{const geo=B[k].length>1?T.BufferGeometryUtils.mergeGeometries(B[k]):B[k][0];if(B[k].length>1)B[k].forEach(g=>g.dispose());
  geo.computeBoundingBox();geo.computeBoundingSphere();return {name:k,geo,piv:piv[k]};});
 scene.traverse(m=>{if(m.isMesh){m.geometry.dispose();[].concat(m.material).forEach(x=>x&&x.dispose());}});
 return {id,parts,tris,rig:parts.length>1};}

/* ---------- ของเพิ่มต่อฉาก ---------- */
/* สัตว์ยืนที่เดิม: หัวพยัก/หันช้า ๆ · หางแกว่ง (หมาแกว่งเร็ว) — CPU 1 tick ต่อฉาก · ลูกเจี๊ยบ (ตัวเล็กมาก) นิ่ง */
const idle=(L,t)=>{for(const a of L){const P=a.P,ph=a.ph;if(P.head){P.head.rotation.z=Math.sin(t*.9+ph)*.07-.03;P.head.rotation.y=Math.sin(t*.31+ph*1.7)*.3;}
 if(P.tail)P.tail.rotation.y=Math.sin(t*(a.id==='dog'?7:1.8)+ph)*(a.id==='dog'?.45:.25);}};
const STILL={chick:1};
function place(st,list){const s=st.scene;if(!s)return;const g=new T.Group();g.name='m3d';g.userData.lodHide=2;s.add(g);const AN=[];let n=0;
 const FP=id=>({set:'m3d',lod:'hi',key:'m3d:'+id,map:null,models:{[id]:[{geo:M.geo(id),glow:false,sway:false}]}});
 list.forEach(q=>{const [id,x,z,ry,sc,yy]=q,t=tpl[id];if(!t)return;const y=yy!=null?yy:M.hy(st,x,z),s1=sc||1;n++;
  if(t.rig){const o=M.make(id,{cast:false});o.position.set(x,y,z);o.rotation.y=ry||0;o.scale.setScalar(s1);g.add(o);const P={};
   if(!STILL[id])o.children.forEach(c=>{if(c.name==='head'||c.name==='tail'){P[c.name]=c;c.userData.keep=true;}});   /* หัว/หาง = ชิ้นขยับ (ไม่รวม) · ตัว/ขา = รวมกับของอื่น */
   if(P.head||P.tail)AN.push({g:o,P,id,ph:x*1.3+z*.7});}
  else{const o=P3.put(g,FP(id),id,x,y,z,ry||0,s1);if(o)o.traverse(m=>{if(m.isMesh)m.material=M.mat();});}});   /* P3.put → collide.js จดรูปทรงชน */
 K.bake(g);   /* ของนิ่งทั้งหมด (ของ + ตัว/ขาสัตว์) → 1 draw · ชิ้นที่ userData.keep (หัว/หาง) คงไว้ */
 if(K.r)K.r.shadowMap.needsUpdate=true;
 st.ticks.push(function tk(tt){if(!st.scene||!g.parent){const i=st.ticks.indexOf(tk);if(i>=0)st.ticks.splice(i,1);return;}const on=M.ok();if(g.visible!==on){g.visible=on;if(K.r)K.r.shadowMap.needsUpdate=true;}if(on&&AN.length)idle(AN,tt);});
 st.m3d={g,n,an:AN.length};return g;}
/* ทุกเวทีใหม่: รอ nav ของฉากพร้อม (= build เสร็จ ความสูงพื้นใช้ได้) แล้วโหลดเฉพาะโมเดลของฉากนั้น → วาง (ไม่รอ ไม่บล็อก) */
const stage0=K.stage;
K.stage=function(o){const st=stage0.apply(this,arguments),L=EXTRA[st.name];if(!L||!L.length)return st;let go=false;
 st.ticks.push(function tk(){const N=st.nav;if(go||!st.scene){const i=st.ticks.indexOf(tk);if(i>=0)st.ticks.splice(i,1);return;}if(!N||!N.ready||!M.ok())return;go=true;
  const ids=[...new Set(L.map(q=>q[0]))];Promise.all(ids.map(id=>M.load(id).catch(()=>null))).then(()=>{if(st.scene&&!st.m3d)place(st,L);});});
 return st;};
})();
