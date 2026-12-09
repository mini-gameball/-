/* GACHAART — รูปจริงของชิ้นของ (หีบผ้ายาย · คลัง · ร้านของแต่งบ้าน) จาก atlas แผ่นเดียว assets/gacha/art.json + art.<แฮช>.webp|png
   - ไม่อยู่ในเส้นทางโหลดแรกของฮับ: gacha.js / farm_ui.js โหลดไฟล์นี้ (G.L.script) ตอนเปิดหีบ/คลัง/ร้านครั้งแรก แล้วค่อย G.ART.load()
   - ภาพ: ของแต่งบ้าน = เรนเดอร์จาก assets/h2/deco_hi.glb · ลูกแก้ว/เอฟเฟกต์ = เรนเดอร์จากโค้ดลาย/เอฟเฟกต์จริงของเกมดีด · ชุดหมวดของ (ถือ/หมวก/รองเท้า) = parts.glb ของหน้าตัวละคร
     (ทำออฟไลน์ด้วย team/gachaart/work/ · ไม่มีโลโก้ ไม่มีตัวอักษรในภาพ)
   - กันแคชเก่า: art.json ขอแบบตรวจซ้ำ (no-cache) · ชื่อภาพมีแฮช · ใช้ภาพเมื่อขนาดภาพจริง = W×H ใน json เท่านั้น · webp ไม่ได้ = png · ไม่ได้ทั้งคู่ = ไม่มีรูป (ผู้เรียกใช้ไอคอนเดิม)
   - ใช้: G.ART.load() → Promise<bool> · G.ART.has(id) · G.ART.css(id) → สตริง style ของ background (ใส่ใน <i>) · G.ART.full(id) = ภาพฉากเต็มช่อง (เอฟเฟกต์)
     G.ART.html(id, cls) → '<i class="iart …" style="…"></i>' หรือ '' · เมื่อพร้อม: ยิงเหตุการณ์ document 'h2-art' + แทนที่ [data-aid] ที่วาดไว้ก่อนภาพมา (ผ่าน G.ART.patch) */
(function(){
'use strict';
const G=window.G=window.G||{};
if(G.ART)return;
const cs=document.currentScript&&document.currentScript.src;
const C=window.H1_CFG||{};
const BASE=C.gachaArt||new URL('../assets/gacha/',cs||location.href).href;
const ID=/^[a-z]{1,3}_[a-z0-9_]{1,40}$/;
let M=null,P=null,url='';
const okMeta=j=>!!j&&j.v===1&&j.cell>0&&j.W>0&&j.H>0&&j.img&&typeof j.img.webp=='string'&&/^art\.[0-9a-f]{8}\.(webp|png)$/.test(j.img.webp)&&/^art\.[0-9a-f]{8}\.png$/.test(String(j.img.png||''))&&j.items&&typeof j.items=='object';
function tryImg(src,j){return new Promise(res=>{const im=new Image();im.decoding='async';
 im.onload=()=>res(im.naturalWidth===j.W&&im.naturalHeight===j.H?src:null);   /* ภาพไม่ตรงขนาดใน json (แคชคนละรุ่น) = ไม่ใช้ */
 im.onerror=()=>res(null);im.src=src;});}
function load(){if(P)return P;
 P=fetch(BASE+'art.json',{cache:'no-cache',credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(j=>{if(!okMeta(j))return false;
   return tryImg(BASE+j.img.webp,j).then(s=>s||tryImg(BASE+j.img.png,j)).then(s=>{if(!s)return false;M=j;url=s;injectCss();
     try{document.dispatchEvent(new CustomEvent('h2-art'));}catch(e){}patch(document);return true;});})
  .catch(()=>false).then(v=>{if(!v)P=null;return v;});   /* ไม่สำเร็จ = เปิดครั้งหน้าลองใหม่ */
 return P;}
/* ช่องไอคอนกลมของหน้า H2 (farm_ui.js .h2ci): จานครีมรองรูป · ล็อก = จาง · หน้าหีบผ้า (gacha.js) มี CSS ของตัวเอง */
function injectCss(){if(document.getElementById('itemArtCss'))return;const s=document.createElement('style');s.id='itemArtCss';
 s.textContent='.h2ci.has-art{position:relative;overflow:hidden;color:transparent;background:radial-gradient(circle at 50% 38%,#fffaf0,#f1e3c3 58%,#dcc394)!important}'+
  '.h2ci.has-art>.ic{display:none}.h2ci .iart{position:absolute;inset:5%;pointer-events:none}.h2ci.art-full .iart{inset:0;border-radius:50%}'+
  '.h2seed.lock .h2ci.has-art,.h2inv.lockd .h2ci.has-art{filter:saturate(.35) brightness(.8)}';
 document.head.appendChild(s);}
const has=id=>!!M&&typeof id=='string'&&ID.test(id)&&Object.prototype.hasOwnProperty.call(M.items,id)&&Array.isArray(M.items[id]);
const full=id=>has(id)&&M.items[id][2]===1;
function css(id){if(!has(id))return '';const q=M.items[id],c=M.cell,f=n=>(Math.round(n*1e4)/1e4)+'%';
 return 'background-image:url(&quot;'+url+'&quot;);background-repeat:no-repeat;background-size:'+f(M.W/c*100)+' '+f(M.H/c*100)+';background-position:'+f(M.W>c?q[0]/(M.W-c)*100:0)+' '+f(M.H>c?q[1]/(M.H-c)*100:0);}
const html=(id,cls)=>has(id)?'<i class="iart'+(full(id)?' iaf':'')+(cls?' '+cls:'')+'" style="'+css(id)+'"></i>':'';
/* แทนที่ช่องที่วาดไว้ก่อนภาพพร้อม: ตัวเรียกใส่ data-aid="<id>" ที่ช่องไอคอน → ใส่ <i class="iart"> ทับ + class has-art (ไม่วาดหน้าใหม่ ไม่กระทบแอนิเมชันการ์ด) */
function patch(root){if(!M||!root||!root.querySelectorAll)return;root.querySelectorAll('[data-aid]').forEach(e=>{const id=e.getAttribute('data-aid');if(!has(id)||e.classList.contains('has-art'))return;
 e.classList.add('has-art');if(full(id))e.classList.add('art-full');e.insertAdjacentHTML('beforeend',html(id));});}
/* ช่วยตัวเรียก: โหลดไฟล์นี้ + atlas ครั้งเดียว (ไม่โหลดในโหลดแรก) */
G.ART={load,has,full,css,html,patch,ready:()=>!!M,base:BASE};
})();
