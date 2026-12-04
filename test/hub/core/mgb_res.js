/* สัญญากลาง "ความละเอียดภาพ" (MGB_RES) — ใช้ร่วมกันทุกเกม: ฮับ + มินิเกมทุกตัว (รวมดีดลูกแก้วตอนเชื่อม)
   ไฟล์นี้เป็นต้นฉบับเดียว: มินิเกมคัดลอกไปใช้ได้ทั้งไฟล์ ห้ามแก้สูตรแยกกัน
   ตั้งค่าได้ที่เดียว: หน้าตั้งค่าของฮับ · ค่าเริ่มต้น 'auto'
   localStorage key 'mgb.res' = 'auto' | 'hd' | 'fhd'  (ค่าอื่น/ไม่มี = 'auto')
   เจ้าของกำหนด (VERDICT §8): HD = 720 เส้น "ด้านสั้น" · FHD = 1080 เส้นด้านสั้น
     pixelRatio = max(0.5, min( lines / ด้านสั้นของพื้นที่เกม(CSS px), devicePixelRatio, เพดาน deviceMemory/lines ))
     ตัวอย่าง จอ 390×844 CSS (dpr 3): HD → 720×1558 · FHD → 1080×2337
   เพดานตาม navigator.deviceMemory: ≤2GB → ไม่เกิน 720 เส้น · ≤4GB → ไม่เกิน 1080 เส้น · มากกว่า/ไม่ทราบ → เหลือแค่ dpr
   auto: เริ่มที่ 1080 (หลังเพดาน) · เกมลดเองตามลำดับ เอฟเฟกต์ → เงา → ความละเอียด (autoLow = 720)
   เปลี่ยนค่า: MGB_RES.set(m) → บันทึก + ยิง event 'mgb-res' {mode} บน window → เกมเรียก renderer.setPixelRatio(MGB_RES.pixelRatio(...)) ทันที ไม่ต้องรีโหลด
   ระดับคุณภาพ (เพิ่ม 3 ธ.ค. — CONTRACT §15–16, ไม่แตะสูตรความละเอียดข้างบน):
     localStorage key 'mgb.q' = 'auto' | 'high' | 'mid' | 'low'  (ค่าอื่น/ไม่มี = 'auto')
     autoTier(): เดาระดับเริ่มจากเครื่อง — deviceMemory ≤2GB → low · ≤4GB หรือ CPU ≤4 แกน → mid · นอกนั้น (รวมไม่ทราบ เช่น iPhone) → high
       เกมตรวจ GPU/fps ต่อเองแล้วลดลงได้ (ไม่ขยับเกินระดับเริ่ม)
     setQuality(q) → บันทึก + ยิง event 'mgb-res' {q} เหมือนกัน (เกมเดิมที่ฟังแค่ mode ไม่กระทบ) */
(function(){
var KEY='mgb.res',MODES=['auto','hd','fhd'],LINES={hd:720,fhd:1080,auto:1080};
var R=window.MGB_RES={KEY:KEY,MODES:MODES,LINES:LINES,
 get:function(){try{var v=localStorage.getItem(KEY);return MODES.indexOf(v)>=0?v:'auto';}catch(e){return 'auto';}},
 set:function(m){if(MODES.indexOf(m)<0)m='auto';try{localStorage.setItem(KEY,m);}catch(e){}
  try{window.dispatchEvent(new CustomEvent('mgb-res',{detail:{mode:m}}));}catch(e){}return m;},
 /* o: {cssW, cssH, dpr, mem, autoLow} — ไม่ส่ง = อ่านจากหน้าต่าง/เครื่อง */
 lines:function(mode,o){o=o||{};mode=mode||R.get();var mem=o.mem!=null?o.mem:(navigator.deviceMemory||0);
  var l=(mode=='auto'&&o.autoLow)?720:LINES[mode]||1080;var cap=mem&&mem<=2?720:mem&&mem<=4?1080:1e9;return Math.min(l,cap);},
 pixelRatio:function(mode,o){o=o||{};var w=o.cssW||window.innerWidth||390,h=o.cssH||window.innerHeight||844,dpr=o.dpr||window.devicePixelRatio||1;
  var shortSide=Math.max(1,Math.min(w,h));return Math.max(.5,Math.min(dpr,R.lines(mode,o)/shortSide));},
 buffer:function(mode,o){o=o||{};var w=o.cssW||window.innerWidth||390,h=o.cssH||window.innerHeight||844,pr=R.pixelRatio(mode,o);
  return {pr:+pr.toFixed(3),w:Math.round(w*pr),h:Math.round(h*pr)};},
 QKEY:'mgb.q',QMODES:['auto','high','mid','low'],
 quality:function(){try{var v=localStorage.getItem(R.QKEY);return R.QMODES.indexOf(v)>=0?v:'auto';}catch(e){return 'auto';}},
 setQuality:function(q){if(R.QMODES.indexOf(q)<0)q='auto';try{localStorage.setItem(R.QKEY,q);}catch(e){}
  try{window.dispatchEvent(new CustomEvent('mgb-res',{detail:{q:q}}));}catch(e){}return q;},
 autoTier:function(o){o=o||{};var mem=o.mem!=null?o.mem:(navigator.deviceMemory||0),cpu=o.cpu!=null?o.cpu:(navigator.hardwareConcurrency||0);
  return mem&&mem<=2?'low':(mem&&mem<=4)||(cpu&&cpu<=4)?'mid':'high';}};
})();
