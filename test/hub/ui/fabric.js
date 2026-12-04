/* ผ้าของยาย — ตัวสร้างลายผ้า (คัดลอกจาก kit.js ของนักออกแบบ B) ใช้เป็น "วัสดุรอง" เท่านั้น:
   สถานะเลือกอยู่ · ชายผ้า (selvage) · ธงย่าน · หน้าโหลด/ม่านทอ · แผนที่ผ้า
   กติกา: ลายผ้าเด่นไม่เกิน 2 ชนิดต่อจอ (จาก B) */
(function(){
const P = {
  ink:'#3a2414', ink2:'#5a3a22',
  paper:'#efe3c8', paper2:'#e2d2ae', paperShade:'#cdb88c',
  wood:'#a97a4e', woodD:'#73492a', woodDD:'#4a2e1a',
  bamboo:'#b59a5a', straw:'#dcc47c',
  gold:'#c9a24a', goldL:'#e8cf8a', goldD:'#8e6c2a',
  indigo:'#36496a', indigoD:'#1f3148', indigoL:'#6f87a3',
  lac:'#8a3c35', lacD:'#6e2622', plum:'#5a2748', plumL:'#8a4a72',
  leaf:'#5f7a45', rice:'#8ea250', sky:'#7f9fb8', cream:'#e9dcc0', teal:'#3f6f6a'
};
const enc = s => 'url("data:image/svg+xml;utf8,' + encodeURIComponent(s) + '")';
const svg = (w,h,body) => `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`;

/* ---------- ลายผ้า (pattern tile) ---------- */
const T = {};
// มัดหมี่: เพชรขั้นบันได ขอบเหลื่อม (ลักษณะด้ายมัดย้อม)
T.mudmee = (bg=P.indigo, fg=P.cream, ac=P.lac, s=28) => {
  const h=s/2; let b=`<rect width='${s}' height='${s}' fill='${bg}'/>`;
  const dia=(cx,cy,r,c,o)=>{ let d=''; for(let i=-r;i<=r;i+=2){ const w=(r-Math.abs(i)); const j=((i*7)%3)-1; d+=`<rect x='${cx-w+j}' y='${cy+i}' width='${w*2}' height='2' fill='${c}' opacity='${o}'/>`;} return d; };
  b+=dia(h,h,h-2,fg,.9)+dia(h,h,h-7,ac,.95)+dia(h,h,2,fg,1);
  b+=dia(0,0,5,fg,.7)+dia(s,0,5,fg,.7)+dia(0,s,5,fg,.7)+dia(s,s,5,fg,.7);
  return enc(svg(s,s,b));
};
// ตีนจก: แถบลายขอเกี่ยว/เพชร ซ้อนแถว
T.teenjok = (bg=P.lacD, c1=P.goldL, c2='#3d6b5a', c3=P.cream, s=24) => {
  let b=`<rect width='${s}' height='${s}' fill='${bg}'/>`;
  b+=`<rect y='0' width='${s}' height='2' fill='${c1}'/><rect y='${s-2}' width='${s}' height='2' fill='${c1}'/>`;
  b+=`<path d='M12 4 L20 12 L12 20 L4 12Z' fill='none' stroke='${c1}' stroke-width='2'/>`;
  b+=`<path d='M12 8 L16 12 L12 16 L8 12Z' fill='${c2}'/><rect x='11' y='11' width='2' height='2' fill='${c3}'/>`;
  b+=`<path d='M0 6 L3 6 L3 9 M24 6 L21 6 L21 9 M0 18 L3 18 L3 15 M24 18 L21 18 L21 15' stroke='${c3}' stroke-width='1.5' fill='none'/>`;
  return enc(svg(s,s,b));
};
// บาติก/ปาเต๊ะ: ดอกกลม ใบโค้ง จุดเทียน
T.batik = (bg='#3f5f5a', c1='#d8b98a', c2='#7a4a34', s=40) => {
  let b=`<rect width='${s}' height='${s}' fill='${bg}'/>`;
  const fl=(x,y,r)=>{let d=`<circle cx='${x}' cy='${y}' r='${r}' fill='${c2}' stroke='${c1}' stroke-width='1.4'/>`;for(let i=0;i<8;i++){const a=i*Math.PI/4;d+=`<circle cx='${(x+Math.cos(a)*r*1.55).toFixed(1)}' cy='${(y+Math.sin(a)*r*1.55).toFixed(1)}' r='${(r*.32).toFixed(1)}' fill='${c1}'/>`;}return d+`<circle cx='${x}' cy='${y}' r='${r*.35}' fill='${c1}'/>`;};
  b+=fl(10,10,5)+fl(30,30,5);
  b+=`<path d='M22 6 q8 4 4 12 M6 26 q4 8 12 6' stroke='${c1}' stroke-width='1.6' fill='none'/>`;
  b+=`<circle cx='34' cy='8' r='1.2' fill='${c1}'/><circle cx='4' cy='36' r='1.2' fill='${c1}'/><circle cx='20' cy='20' r='1' fill='${c1}'/>`;
  return enc(svg(s,s,b));
};
// ผ้าไหม (ภาคกลาง) ลายยกดอกเล็ก เส้นทองบาง
T.silk = (bg='#7a3a4a', c1=P.goldL, s=20) => enc(svg(s,s,`<rect width='${s}' height='${s}' fill='${bg}'/><path d='M10 3 L13 10 L10 17 L7 10Z' fill='none' stroke='${c1}' stroke-width='1' opacity='.8'/><circle cx='0' cy='0' r='2' fill='${c1}' opacity='.6'/><circle cx='20' cy='0' r='2' fill='${c1}' opacity='.6'/><circle cx='0' cy='20' r='2' fill='${c1}' opacity='.6'/><circle cx='20' cy='20' r='2' fill='${c1}' opacity='.6'/>`));
// ผ้าขาวม้า: ตาหมากรุก
T.khaoma = (a=P.lac, b2=P.cream, c=P.indigo, s=24) => enc(svg(s,s,`<rect width='${s}' height='${s}' fill='${a}'/><rect x='0' y='8' width='${s}' height='4' fill='${b2}' opacity='.8'/><rect x='8' y='0' width='4' height='${s}' fill='${b2}' opacity='.8'/><rect x='0' y='18' width='${s}' height='2' fill='${c}' opacity='.8'/><rect x='18' y='0' width='2' height='${s}' fill='${c}' opacity='.8'/>`));
// จักสาน ลายขัด (ไม้ไผ่)
T.weave = (a=P.bamboo, b2=P.straw, d=P.woodD, s=16) => enc(svg(s,s,`<rect width='${s}' height='${s}' fill='${a}'/><rect x='0' y='0' width='8' height='8' fill='${b2}'/><rect x='8' y='8' width='8' height='8' fill='${b2}'/><path d='M0 8H16M8 0V16' stroke='${d}' stroke-width='.8' opacity='.5'/><path d='M1 2H7M9 10H15M10 1V7M2 9V15' stroke='#fff' stroke-width='.6' opacity='.25'/>`));
// จักสาน ลายสอง (เฉียง) สำหรับขอบ
T.twill = (a='#9c7f45', b2='#d3b874', s=12) => enc(svg(s,s,`<rect width='${s}' height='${s}' fill='${a}'/><path d='M-3 3 L3 -3 M0 12 L12 0 M9 15 L15 9' stroke='${b2}' stroke-width='3.2'/>`));
// กระดาษสา: เส้นใยด้วย turbulence
T.saa = (base=P.paper, id='n') => enc(svg(200,200,`<filter id='${id}'><feTurbulence type='fractalNoise' baseFrequency='.9 .06' numOctaves='3' seed='4'/><feColorMatrix values='0 0 0 0 .45  0 0 0 0 .33  0 0 0 0 .18  0 0 0 .55 -.18'/></filter><rect width='200' height='200' fill='${base}'/><rect width='200' height='200' filter='url(#${id})' opacity='.55'/>`));
// เส้นด้ายยืน (ล็อก = ผ้ายังไม่ได้ทอ)
T.warp = (bg='#5c5246', c='#cdbf9f', s=8) => enc(svg(s,s,`<rect width='${s}' height='${s}' fill='${bg}'/><rect x='1' width='1.6' height='${s}' fill='${c}' opacity='.75'/><rect x='5' width='1' height='${s}' fill='${c}' opacity='.45'/>`));
// ผ้าเปียก (รอชั่วคราว) เส้นทแยงจาง
T.damp = (bg='#8c8273', c='#b9b0a0', s=10) => enc(svg(s,s,`<rect width='${s}' height='${s}' fill='${bg}'/><path d='M-2 2 L2 -2 M0 10 L10 0 M8 12 L12 8' stroke='${c}' stroke-width='1.4' opacity='.6'/>`));


/* ธงประจำย่าน: ภาค -> ลาย */
const REGION = {
  north:{name:'เหนือ', css:'--teenjok', make:()=>T.teenjok()},
  isan:{name:'อีสาน', css:'--mudmee-lac', make:()=>T.mudmee(P.lac,P.cream,'#4a5a74')},
  central:{name:'กลาง', css:'--silk', make:()=>T.silk()},
  south:{name:'ใต้', css:'--batik', make:()=>T.batik()}
};
/* โหลดลายเป็น Image เพื่อวาดลง canvas (ใช้ทำ texture แผนที่ผ้า/ธงใน 3D) */
const toImg = url => new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=url.slice(5,-2);});
window.FAB = {P, T, REGION, enc, toImg};
const r = document.documentElement.style;
r.setProperty('--mudmee', T.mudmee());
r.setProperty('--mudmee-lac', T.mudmee(P.lac, P.cream, '#4a5a74'));
r.setProperty('--teenjok', T.teenjok());
r.setProperty('--batik', T.batik());
r.setProperty('--silk', T.silk());
r.setProperty('--khaoma', T.khaoma());
r.setProperty('--weave', T.weave());
r.setProperty('--saa', T.saa());
r.setProperty('--warp', T.warp());
r.setProperty('--damp', T.damp());
})();
