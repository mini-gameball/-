/* ทอยเส้น · ปิดเทอมที่บ้านยาย — build bd2df588 (careers/toss/build.py) · ไม่มีโค้ดภายนอกนอกจาก three r187 (vendor) */

/* ==== src/lib/mgb_res.js ==== */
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


/* ==== src/lib/store.js ==== */
/* ที่เก็บในเครื่อง (localStorage) — ทุกคีย์ต้องลงทะเบียนในตาราง KEYS นี้ และใน CONTRACT.md §8
   กลุ่ม marble.* = คีย์เดิมของเกมดีดลูกแก้ว (โดเมนเดียวกัน ใช้ร่วมกัน ห้ามเปลี่ยนรูปแบบ)
   กลุ่ม mgb.*    = ค่าตั้งกลางทุกเกม (ฮับเป็นคนตั้ง มินิเกมอ่าน)
   กลุ่ม hub.*    = ของฮับเอง */
(function(){
var G=window.G=window.G||{};
var KEYS={
 'marble.online.name':'ชื่อผู้เล่น (เกมเดิมเขียน · ฮับเขียนเมื่อจองชื่อสำเร็จ)',
 'marble.ab':'ช่วงอายุ {b:u13|t13_19|a20, t, uid}',
 'marble.abSync':"'0' = ช่วงอายุยังไม่ได้ส่งเซิร์ฟเวอร์ (safety.html ของเกมเดิมก็ซิงก์ตามธงนี้)",
 'marble.av.b':'ตัวละครพื้นฐาน kla|keng|fang|oi (charpage v5.26)',
 'marble.av.k':'สีผิว light|tan|deep|dark',
 'marble.playerKey':'กุญแจเครื่อง (ทางเก่าของชื่อ)',
 'marble.nameSecret':'กุญแจลับของชื่อ v5.17',
 'marble.nk':"'1' = เขียน nameKeys สำเร็จแล้ว",
 'mgb.res':'ความละเอียด auto|hd|fhd (mgb_res.js)',
 'mgb.q':'ระดับภาพ auto|high|mid|low (mgb_res.js · CONTRACT §16)',
 'mgb.vib':"สั่นเมื่อกด '1'|'0' (ค่าเริ่มต้น '1')",
 'mgb.snd':"เสียง all|amb|off (ค่าเริ่มต้น all)",
 'hub.v1':'สถานะฮับ JSON {seenOpening, lang:th|en, profile:{done,b,k,band,name,nameBad?:{n,why:bad|taken,t}}, quests, stamps}',
 'h2.v1':'H2 UI เท่านั้น JSON {seenTut, mgSeen:{plant,water,weed,bird,harvest}, lastVisit(ms เวลาเซิร์ฟเวอร์)} — ไม่มีสถานะเกม (CONTRACT §17.2)',
 'h2.deco.v1':'ของแต่งบ้านยายที่วางไว้ (ภาพอย่างเดียว · CONTRACT §20) JSON {v:1, u:uid|null, h:{slot:id}} — ไม่ใช่สิทธิ์/เหรียญ · เซิร์ฟเวอร์ตัดสินเสมอ · ปิดสวิตช์ H2/เปลี่ยนบัญชี = ล้าง (ui/deco_cache.js)',
 'hub.cam':'มุมกล้องตอนเดิน top|tps|fps (engine/cam3.js · ค่าเริ่ม top = มุมสูงเดิม)',
 'hub.sync':'คิวซิงก์ JSON [{op:check|name|band|av, data, t, uid?, n?, at?, e?}] — งานที่เซิร์ฟเวอร์ยังไม่รับ (ฟังก์ชันยังไม่ deploy/ออฟไลน์) · uid = บัญชีเจ้าของ (ผูกตอนล็อกอินแรกถ้าเกิดก่อนรู้ uid) · n/at/e = ครั้งที่ล้ม/เวลาลองใหม่/รหัสผิดพลาด'
};
var mem={};
function raw(k,v){
 if(!KEYS[k])console.warn('store: คีย์ไม่ได้ลงทะเบียน',k);
 try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,String(v));}
 catch(e){if(v===undefined)return mem[k]==null?null:mem[k];if(v===null)delete mem[k];else mem[k]=String(v);}
 return v;}
G.S={KEYS:KEYS,raw:raw,
 json:function(k,v){if(v===undefined){try{return JSON.parse(raw(k)||'null');}catch(e){return null;}}return raw(k,v===null?null:JSON.stringify(v));},
 hub:function(){var h=G.S.json('hub.v1');if(!h||typeof h!='object')h={};h.profile=h.profile||{};h.quests=h.quests||{};return h;},
 saveHub:function(h){G.S.json('hub.v1',h);},
 patchHub:function(fn){var h=G.S.hub();fn(h);G.S.saveHub(h);return h;},
 vib:function(v){if(v===undefined)return raw('mgb.vib')!=='0';raw('mgb.vib',v?'1':'0');},
 snd:function(v){if(v===undefined){var s=raw('mgb.snd');return s=='amb'||s=='off'?s:'all';}raw('mgb.snd',v);}};
})();


/* ==== src/lib/audio.js ==== */
/* เสียง (G.A) — P2 เป็นเจ้าของ · สังเคราะห์ด้วย Web Audio เป็นค่าเริ่มต้น (ไม่มีไฟล์ดาวน์โหลด) + โครงรองรับไฟล์เสียงจริงภายหลัง
   3 ช่อง: music (ดนตรี พิณ/แคน — ยังไม่มีไฟล์ = เงียบ) · amb (บรรยากาศ ฝน จิ้งหรีด ลม) · sfx (ปุ่ม ระฆัง หวูด)
   ค่าตั้ง mgb.snd: all = ดนตรี+บรรยากาศ+เอฟเฟกต์ · amb = ไม่มีดนตรี · off = เงียบ (หยุดโหนดเสียงทั้งหมด ไม่กินแบต)
   ใส่ไฟล์จริง: ใส่ URL ใน A.FILES[key] (ลำดับสำคัญกว่าเสียงสังเคราะห์) → ระบบเล่นแทนทันที ไม่ต้องแก้ที่อื่น
   คีย์: music_hub music_isan music_opening · amb_rain amb_night amb_day · sfx_tok(ก๊อก) sfx_wood(ไม้ เปิดแผ่น) sfx_bell(กระดิ่ง) sfx_whistle(หวูด) sfx_stamp(ตรายาง) sfx_deny(ปุ่มล็อก)
   iOS/Android ต้องปลดล็อกจากการแตะครั้งแรก → unlock() ผูกกับ pointerdown แรกใน app.js · ก่อนปลดล็อก G.A.loop() แค่จำไว้ แล้วเริ่มเล่นตอนปลดล็อก
   ฝน: ตรวจ G.SC.hub.rainF ทุก 1 วิ (อ่านอย่างเดียว) เปิดชั้นเสียงฝนเองในฮับ/ฉากเปิด — ฉากไม่ต้องเรียก */
(function(){
var G=window.G=window.G||{};
var FILES={/* key: url (null = ใช้เสียงสังเคราะห์/เงียบ) */
 music_hub:null,music_isan:null,music_opening:null,amb_rain:null,amb_night:null,amb_day:null,
 sfx_tok:null,sfx_wood:null,sfx_bell:null,sfx_whistle:null,sfx_stamp:null,sfx_deny:null};
var ctx=null,bus={},cur={music:null,amb:null},want={music:null,amb:null},bufs={},noise=null,unlocked=false,rainH=null,rainMan=0,rainAuto=0;
function mk(){if(ctx)return ctx;if(!unlocked)return null;var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
 try{ctx=new AC();}catch(e){return null;}
 ['music','amb','sfx'].forEach(function(k){bus[k]=ctx.createGain();bus[k].connect(ctx.destination);});A.apply();return ctx;}
function nz(){if(noise)return noise;var n=ctx.sampleRate*2,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;return noise=b;}
function noiseSrc(){var s=ctx.createBufferSource();s.buffer=nz();s.loop=true;s.start(0,Math.random()*1.5);return s;}
function env(g,t,a,peak,d){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);}
function osc(c,type,f0,f1,t,dur,dest,peak,a){var o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur*.6);env(g,t,a||.003,peak,dur);o.connect(g);g.connect(dest);o.start(t);o.stop(t+dur+.05);return o;}
function click(c,t,f,q,dur,peak,dest){var s=c.createBufferSource();s.buffer=nz();var bp=c.createBiquadFilter(),g=c.createGain();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q;env(g,t,.001,peak,dur);s.connect(bp);bp.connect(g);g.connect(dest);s.start(t,Math.random());s.stop(t+dur+.03);}
/* ---------- เสียงสั้น (สังเคราะห์) ---------- */
var SFX={
 /* ก๊อก: ปุ่มไม้ — กลวงสั้น + เสียงเคาะ */
 sfx_tok:function(c,t,d){osc(c,'sine',880,480,t,.09,d,.55);osc(c,'triangle',1320,760,t,.05,d,.18);click(c,t,2400,2.5,.03,.5,d);},
 /* ไม้: เปิดแผ่น — ไม้กระดานเลื่อน สองจังหวะ */
 sfx_wood:function(c,t,d){osc(c,'triangle',300,190,t,.1,d,.4);click(c,t,900,1.5,.05,.4,d);osc(c,'sine',420,260,t+.07,.09,d,.25);click(c,t+.07,1400,2,.03,.25,d);},
 /* กระดิ่งวัว: สองโทนไม่กลมกลืนกัน เสียงโลหะกลวง */
 sfx_bell:function(c,t,d){[[587,.22],[845,.18],[1760,.05]].forEach(function(p,i){var o=c.createOscillator(),g=c.createGain(),bp=c.createBiquadFilter();o.type=i<2?'square':'sine';o.frequency.value=p[0];bp.type='bandpass';bp.frequency.value=1250;bp.Q.value=1.1;
  env(g,t,.002,p[1],i<2?.55:.25);o.connect(bp);bp.connect(g);g.connect(d);o.start(t);o.stop(t+.7);});},
 sfx_stamp:function(c,t,d){osc(c,'sine',150,55,t,.16,d,.7);click(c,t,500,1,.05,.5,d);click(c,t+.01,3000,3,.02,.2,d);},
 sfx_deny:function(c,t,d){osc(c,'triangle',170,105,t,.1,d,.3);click(c,t,600,1,.03,.2,d);},
 /* หวูดรถไฟ: คอร์ดสามเสียง + สั่นเล็กน้อย */
 sfx_whistle:function(c,t,d){var lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1500;lp.connect(d);
  [523,659,784].forEach(function(f,i){var o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.type='sawtooth';o.frequency.value=f;l.frequency.value=5.5;lg.gain.value=f*.006;l.connect(lg);lg.connect(o.frequency);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06-i*.01,t+.08);g.gain.setValueAtTime(.06-i*.01,t+.9);g.gain.linearRampToValueAtTime(0,t+1.25);
   o.connect(g);g.connect(lp);o.start(t+i*.02);l.start(t);o.stop(t+1.3);l.stop(t+1.3);});}
};
/* ---------- บรรยากาศวนต่อเนื่อง (สังเคราะห์) · คืนฟังก์ชันหยุด ---------- */
var AMB={
 /* ฝน: นอยส์ผ่านกรองสองชั้น + ระลอกแรง-เบา */
 amb_rain:function(c,out){var a=noiseSrc(),b=noiseSrc(),f1=c.createBiquadFilter(),f2=c.createBiquadFilter(),g1=c.createGain(),g2=c.createGain(),l=c.createOscillator(),lg=c.createGain();
  f1.type='bandpass';f1.frequency.value=1400;f1.Q.value=.5;g1.gain.value=.22;f2.type='highpass';f2.frequency.value=4500;g2.gain.value=.05;l.frequency.value=.17;lg.gain.value=.05;l.connect(lg);lg.connect(g1.gain);
  a.connect(f1);f1.connect(g1);g1.connect(out);b.connect(f2);f2.connect(g2);g2.connect(out);l.start();return function(){try{a.stop();b.stop();l.stop();}catch(e){}};},
 /* คืนในหมู่บ้าน: จิ้งหรีดเป็นช่วง + ลมเบา */
 amb_night:function(c,out){var o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),h=c.createGain(),l1=c.createOscillator(),l1g=c.createGain(),l2=c.createOscillator(),l2g=c.createGain(),w=noiseSrc(),wf=c.createBiquadFilter(),wg=c.createGain();
  o.type='sine';o.frequency.value=4300;o2.type='sine';o2.frequency.value=5100;g.gain.value=.014;l1.frequency.value=26;l1g.gain.value=.014;l1.connect(l1g);l1g.connect(g.gain);h.gain.value=.5;l2.frequency.value=2.2;l2g.gain.value=.5;l2.connect(l2g);l2g.connect(h.gain);
  o.connect(g);o2.connect(g);g.connect(h);h.connect(out);wf.type='lowpass';wf.frequency.value=420;wg.gain.value=.05;w.connect(wf);wf.connect(wg);wg.connect(out);
  o.start();o2.start();l1.start();l2.start();return function(){try{o.stop();o2.stop();l1.stop();l2.stop();w.stop();}catch(e){}};},
 /* กลางวัน: ลมเบา + นกร้องนานๆ ครั้ง */
 amb_day:function(c,out){var w=noiseSrc(),wf=c.createBiquadFilter(),wg=c.createGain(),l=c.createOscillator(),lg=c.createGain(),tm=null,dead=false;
  wf.type='lowpass';wf.frequency.value=520;wg.gain.value=.07;l.frequency.value=.11;lg.gain.value=.03;l.connect(lg);lg.connect(wg.gain);w.connect(wf);wf.connect(wg);wg.connect(out);l.start();
  function chirp(){if(dead)return;var t=c.currentTime,n=2+Math.floor(Math.random()*3),f=2600+Math.random()*900;for(var i=0;i<n;i++){var o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(f,t+i*.13);o.frequency.exponentialRampToValueAtTime(f*1.3,t+i*.13+.07);env(g,t+i*.13,.01,.03,.08);o.connect(g);g.connect(out);o.start(t+i*.13);o.stop(t+i*.13+.12);}
   tm=setTimeout(chirp,3500+Math.random()*7000);}
  tm=setTimeout(chirp,1800);return function(){dead=true;clearTimeout(tm);try{w.stop();l.stop();}catch(e){}};}
};
/* เริ่มเล่นวนหนึ่งชั้น (ไฟล์จริงมาก่อนเสียงสังเคราะห์) → Promise<{stop}> · มีเฟดเข้า/ออก */
function startLoop(key,dest){var out=ctx.createGain();out.gain.setValueAtTime(0,ctx.currentTime);out.gain.linearRampToValueAtTime(1,ctx.currentTime+.8);out.connect(dest);
 function wrap(stopFn){return {stop:function(){var t=ctx.currentTime;out.gain.cancelScheduledValues(t);out.gain.setValueAtTime(out.gain.value,t);out.gain.linearRampToValueAtTime(0,t+.5);setTimeout(function(){try{stopFn();out.disconnect();}catch(e){}},650);}};}
 if(FILES[key])return A._load(key).then(function(b){if(!b)return null;var s=ctx.createBufferSource();s.buffer=b;s.loop=true;s.connect(out);s.start();return wrap(function(){s.stop();});});
 if(AMB[key])return Promise.resolve(wrap(AMB[key](ctx,out)));return Promise.resolve(null);}
var A=G.A={FILES:FILES,SFX:SFX,AMB:AMB,
 unlock:function(){unlocked=true;var c=mk();if(!c)return;if(c.state=='suspended')c.resume();['music','amb'].forEach(function(ch){if(want[ch]&&!cur[ch])A.loop(ch,want[ch]);});},
 apply:function(){if(!ctx)return;var s=G.S.snd();bus.music.gain.value=s=='all'?.6:0;bus.amb.gain.value=s=='off'?0:.7;bus.sfx.gain.value=s=='off'?0:.8;
  if(s=='off'){['music','amb'].forEach(function(ch){A._halt(ch);});A._rainStop();}else{['music','amb'].forEach(function(ch){if(want[ch]&&!cur[ch])A.loop(ch,want[ch]);});A._rainSync();}},
 /* เล่น/หยุดตามสถานที่ (ไม่มีไฟล์และไม่มีเสียงสังเคราะห์ = เงียบ ไม่ error) · จำคีย์ไว้เพื่อเริ่มเองหลังปลดล็อก/หลังเปิดเสียงอีกครั้ง */
 loop:function(ch,key){want[ch]=key;if(cur[ch]&&cur[ch].key==key)return;A._halt(ch);if(!mk()||G.S.snd()=='off')return;
  var rec=cur[ch]={key:key,h:null};startLoop(key,bus[ch]).then(function(h){if(!h)return;if(cur[ch]!==rec){h.stop();return;}rec.h=h;});},
 stop:function(ch){want[ch]=null;A._halt(ch);},
 _halt:function(ch){var r=cur[ch];cur[ch]=null;if(r&&r.h)r.h.stop();},
 _load:function(key){if(bufs[key])return bufs[key];bufs[key]=fetch(FILES[key]).then(function(r){return r.arrayBuffer();}).then(function(a){return ctx.decodeAudioData(a);}).catch(function(){return null;});return bufs[key];},
 sfx:function(key){var c=mk();if(!c||G.S.snd()=='off')return;if(c.state=='suspended')return;
  if(FILES[key])return A._load(key).then(function(b){if(!b)return;var s=c.createBufferSource();s.buffer=b;s.connect(bus.sfx);s.start();});
  if(SFX[key])SFX[key](c,c.currentTime,bus.sfx);},
 /* ชั้นเสียงฝน (0–1) — มีสองผู้สั่งแยกกัน: ตัวตรวจฝนของฮับ (auto=true) กับฉากอื่น (auto=false) · ระดับจริง = ค่ามากสุดของสองฝั่ง
    ทางเข้าเดียว _rainSync() ตัดสินเริ่ม/ปรับ/หยุด → ตัวตรวจไม่ทับชั้นที่ฉากสั่งเอง · ปิดเสียงแล้วเปิดใหม่ ฝนที่ยังต้องการกลับมาเอง */
 rain:function(lv,auto){lv=Math.max(0,Math.min(1,+lv||0));if(auto)rainAuto=lv;else rainMan=lv;A._rainSync();},
 _rainSync:function(){var lv=Math.max(rainMan,rainAuto);
  if(lv<=.05||G.S.snd()=='off'||!mk()){A._rainStop();return;}
  if(!rainH){var rec=rainH={h:null,g:ctx.createGain(),dead:false};rec.g.gain.value=lv;rec.g.connect(bus.amb);
   startLoop('amb_rain',rec.g).then(function(h){if(rec.dead||rainH!==rec){if(h)h.stop();return;}rec.h=h;});}   /* ถูกหยุดระหว่างรอโหลด → หยุดโหนดที่เพิ่งมา ไม่ทิ้งค้าง */
  rainH.g.gain.setTargetAtTime(lv,ctx.currentTime,.5);},
 _rainStop:function(){var r=rainH;rainH=null;if(!r)return;r.dead=true;if(r.h)r.h.stop();try{r.g.gain.setTargetAtTime(0,ctx.currentTime,.2);setTimeout(function(){try{r.g.disconnect();}catch(e){}},900);}catch(e){}},
 /* สถานะสำหรับทดสอบ (อ่านอย่างเดียว) */
 info:function(){return {unlocked:unlocked,ctx:ctx?ctx.state:null,music:cur.music&&cur.music.key||null,amb:cur.amb&&cur.amb.key||null,want:{music:want.music,amb:want.amb},rain:!!rainH,rainWant:Math.max(rainMan,rainAuto),gains:ctx?{music:bus.music.gain.value,amb:bus.amb.gain.value,sfx:bus.sfx.gain.value}:null};},
 /* สั่น 10ms ตามค่าตั้ง mgb.vib */
 buzz:function(ms){if(G.S.vib()&&navigator.vibrate)try{navigator.vibrate(ms||10);}catch(e){}}};
/* ตัวตรวจฝนของฮับ (อ่านอย่างเดียว) — เขียนแค่ฝั่ง auto · ไม่แตะชั้นที่ฉากอื่นสั่งเอง */
setInterval(function(){if(!ctx)return;var st=G.app&&G.app.state,h=G.SC&&G.SC.hub;var lv=(st=='hub'||st=='opening')&&h&&h.rainF>.2?h.rainF:0;if(lv!==rainAuto)A.rain(lv,true);},1000);
})();

/* ==== core/toss_core.js ==== */
/* ทอยเส้น · แกนฟิสิกส์ (B8a) — toss_core.js
 * IIFE/UMD ไม่มี DOM/three · node: require('./toss_core.js') · เบราว์เซอร์: window.TOSS
 * กฎ deterministic: ส่วนจำลองใช้แค่ + − × ÷ Math.sqrt · Math.floor/round/abs/min/max/imul · ค่าคงที่ตัวเลข
 *   ห้าม Math.sin/cos/tan/atan/pow/exp/log/hypot/random และตัวดำเนินการ ** (ตรวจโดย test/unit_test.js)
 * หน่วย: เมตร · วินาที · ผู้ทอยยืนที่ z=0 หันไป −z · เส้นอยู่ที่ z = −dist · +x = ขวามือคนทอย · +y = ขึ้น
 * เอกสาร: API.md
 */
(function (root, factory) {
  var T = factory();
  if (typeof module === 'object' && module.exports) module.exports = T;
  else root.TOSS = T;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ===== ค่าคงที่ (SPEC §7.4) =====
  var VERSION = 1;
  var G = 9.81;
  var DT = 1 / 240;
  var MAXSTEP = 1440;           // 6 วิ
  var REC = 4;                  // บันทึกเส้นทางทุก 4 สเต็ป = 60 เฟรม/วิ
  var COS30 = 0.8660254037844386, SIN30 = 0.5;   // มุมยก 30° (ค่าคงที่ตาราง)
  var V0 = 2.2, VK = 6.0;       // ความเร็ว = 2.2 + 6.0 × แรง(0–1)
  var E_CAP = 0.5, E_STONE = 0.35;   // เด้ง/เสียดทานพื้นอยู่ใน COIN
  var REL_Y = 0.45, REL_Z = -0.25;   // จุดปล่อยมือ (ทอยลอดแขน Toss_Under)
  var EDGE_C = 0.12;            // |cos เอียง| < ค่านี้ตอนกระทบ = ตั้งสัน (ช่วงแคบ ~83°–97°)
  var ROLL_DAMP = 0.9825931938526898;   // = 0.9 ต่อ 1/40 วิ (0.9^(1/6) ต่อสเต็ป · คำนวณไว้ล่วงหน้า)
  var SETTLE_K = 0.15;          // อัตราล้มราบต่อสเต็ป
  var RC_STONE = 0.67;          // รัศมีทรงกลมแทนเหรียญเวลาชนหิน = 0.67 r
  var Q = 10000;                // ปัด 1e-4 ม.
  var TIE_Q = 10;               // เสมอ < 1 มม.
  var YARD_HW = 2.0, YARD_BACK = 0.6, YARD_FAR = 2.0;
  var NG = 32;                  // ตารางปุ่มดิน 32×32
  var POWER_MAX = 22;           // สเกล power ของช็อตออนไลน์เดิม

  // รุ่นฟิสิกส์: เพิ่ม PHYS_REV ทุกครั้งที่แก้ตรรกะจำลอง (ค่าคงที่ถูกรวมใน PHYS อัตโนมัติ)
  var PHYS_REV = 4;   // 2 = จังหวะปล่อย rel + แรงอากาศ (08:03) · 3 = เหรียญโลหะเกลี้ยงน้ำหนักเดียว (08:13) · 4 = ความนิ่งตามเลเวล (08:29)
  // ===== เลเวลผู้เล่น (เลเวลรวมบัญชี w.lv จากเซิร์ฟเวอร์ · ไม่มีเพดานในเซิร์ฟเวอร์ → ใช้ 1..30 = ตำแหน่งสูงสุด titles[30]) =====
  // q(lv) = 1 − ((30−lv)/29)² ∈ [0,1] (โตเร็วช่วงต้น อิ่มตัวที่ 30) → หน้าต่างจังหวะดีกว้างขึ้น ≤ +25% · ผลปล่อยผิดจังหวะ (ท่า/แรงอากาศ/ส่าย) ลด ≤ 25%
  // ปล่อยตรงจังหวะ (rel 0) ทุกเลเวลได้ผลเท่ากันทุกบิต
  var LV_MAX = 30, LV_WIN = 0.25, LV_CALM = 0.25;
  // ===== เหรียญ (เจ้าของ 08:13: น้ำหนักเดียว · ลายเหรียญเป็นแค่ภาพ) · r รัศมี · hh ครึ่งความหนา · m มวล · e/mu เด้ง/เสียดทานพื้น · air ความไวแรงอากาศ =====
  var COIN = { r: 0.0125, hh: 0.0010, m: 0.006, e: 0.22, mu: 0.55, air: 1.0, rq: 125 };   // เหรียญโลหะเกลี้ยง Ø25 × 2 มม. 6 ก. (น้ำหนักเดียว)
  // ===== จังหวะปล่อย (สัญญากับ UI · API.md "ท่าโยน") =====
  var SW_T = 1200, SW_BEST = 900, SW_WIN = 160;   // ms ต่อรอบ · ms ที่ดีที่สุดในรอบ (เฟส 0.75) · หน้าต่างจังหวะดี |rel|
  // rel → ความคลาดท่า g ∈ [0,1]: ในหน้าต่างโตแบบกำลังสองถึง G_WIN · นอกหน้าต่างโค้งขึ้นถึง 1
  var G_WIN = 0.04;
  var PITCH_MAX = 0.5, ROLL_MAX = 1.0;   // พารามิเตอร์ Cayley (มุมจริง = 2·atan(x/2) ≈ 28° · 53°)
  var WT_G0 = 0.15, WT_K = 9;   // อัตราตีลังกาสูงสุด (rad/วิ × (0.5+แรง)) เมื่อคลาดเต็มที่
  var KD0 = 0.02, KD1 = 0.04, KL = 0.30, KS = 0.13;   // แรงอากาศต่อ v² (ปรับจาก test/rel_table.js)
  var M_FLY = 1, M_SLIDE = 2, M_ROLL = 3, M_REST = 0, M_DEAD = 4;

  // ===== RNG จำนวนเต็ม (mulberry32) =====
  function seedU32(seed) {
    if (typeof seed === 'number' && isFinite(seed)) return (Math.floor(Math.abs(seed)) % 4294967296) >>> 0;
    var s = String(seed), h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function Rng(seed) { this.s = seedU32(seed) | 0; }
  Rng.prototype.u32 = function () {
    this.s = (this.s + 0x6D2B79F5) | 0;
    var t = Math.imul(this.s ^ (this.s >>> 15), 1 | this.s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  };
  Rng.prototype.f = function () { return this.u32() / 4294967296; };
  Rng.prototype.int = function (n) { return this.u32() % n; };
  // ปกติมาตรฐานโดยประมาณ (Irwin–Hall 4 ตัว · σ = 1 · ช่วง ±3.46)
  Rng.prototype.gauss = function () { return (this.f() + this.f() + this.f() + this.f() - 2) * 1.7320508075688772; };

  // ===== hash 32 บิต =====
  function mix(h, v) { h = Math.imul(h ^ (v | 0), 16777619); return (h ^ (h >>> 13)) | 0; }
  function hex(h) { var s = (h >>> 0).toString(16); while (s.length < 8) s = '0' + s; return s; }
  var F64 = new Float64Array(1), U32 = new Uint32Array(F64.buffer);
  function mixD(h, x) { F64[0] = x; return mix(mix(h, U32[0]), U32[1]); }

  var PHYS = (function () {
    var h = mix(-2128831035, VERSION), K = [PHYS_REV, LV_MAX, LV_WIN, LV_CALM, SW_T, SW_BEST, SW_WIN, G_WIN, PITCH_MAX, ROLL_MAX, WT_G0, WT_K, KD0, KD1, KL, KS, G, DT, MAXSTEP, REC, COS30, SIN30, V0, VK, E_CAP, E_STONE,
      REL_Y, REL_Z, EDGE_C, ROLL_DAMP, SETTLE_K, RC_STONE, Q, TIE_Q, YARD_HW, YARD_BACK, YARD_FAR, NG, POWER_MAX];
    for (var i = 0; i < K.length; i++) h = mixD(h, K[i]);
    var c = COIN; h = mixD(mixD(mixD(mixD(mixD(mixD(mixD(h, c.r), c.hh), c.m), c.e), c.mu), c.air), c.rq);
    return hex(h);
  })();
  var PHYS_I = parseInt(PHYS, 16) | 0;
  function qz(x) { return Math.round(x * Q) / Q; }
  function qi(x) { return Math.round(x * Q); }

  // ===== โลก (ลาน + ปุ่มดิน + หิน) จาก seed =====
  var WCACHE = {}, WCN = 0;
  // ===== แปลงชนิดแบบเข้ม (ทุกเครื่องต้องได้ค่าเดียวกัน · ผิดชนิด = throw) =====
  function bad(msg) { throw new TypeError('TOSS: ' + msg); }
  function boolOf(v, def, name) { // true/false/1/0 เท่านั้น (ไม่มีค่า = ค่าเริ่ม)
    if (v == null) return def;
    if (v === true || v === 1) return true;
    if (v === false || v === 0) return false;
    return bad(name + ' ต้องเป็น boolean (true/false/1/0)');
  }
  function numOf(v, def, name) {
    if (v == null) return def;
    if (typeof v !== 'number' || !isFinite(v)) return bad(name + ' ต้องเป็นตัวเลข');
    return v;
  }
  function intOf(v, def, lo, hi, name) {
    v = numOf(v, def, name);
    if (Math.floor(v) !== v || v < lo || v > hi) return bad(name + ' ต้องเป็นจำนวนเต็ม ' + lo + '–' + hi);
    return v;
  }
  // seed ของลาน = จำนวนเต็ม 0 … 2^32−1 (ตัวเลข หรือสตริงเลขฐานสิบ "12345") → เก็บเป็นตัวเลขเสมอ
  function seedOf(seed) {
    if (typeof seed === 'string' && /^[0-9]{1,10}$/.test(seed)) seed = +seed;
    if (typeof seed !== 'number' || Math.floor(seed) !== seed || seed < 0 || seed > 4294967295) return bad('seed ต้องเป็นจำนวนเต็ม 0–4294967295');
    return seed;
  }
  function coinOf() { return COIN; }
  // เลเวลต่อผู้เล่น (ล็อกตอนเริ่มแมตช์): จำนวนเต็ม · ตัดเป็น 1..30 · ไม่มี = 1 ทุกคน
  function lvsOf(v, np) {
    var out = [], i;
    if (v == null) { for (i = 0; i < np; i++) out.push(1); return out; }
    if (!Array.isArray(v) || v.length !== np) return bad('lvs ต้องเป็นอาร์เรย์ยาว np');
    for (i = 0; i < np; i++) {
      var x = v[i];
      if (typeof x !== 'number' || Math.floor(x) !== x) return bad('lvs[i] ต้องเป็นจำนวนเต็ม');
      out.push(x < 1 ? 1 : x > LV_MAX ? LV_MAX : x);
    }
    return out;
  }
  function cfgOf(layout) {
    layout = layout || {};
    var d = numOf(layout.dist, 4, 'dist'); if (d < 2 || d > 6) bad('dist ต้องอยู่ใน 2–6');
    return {
      dist: Math.round(d * 100) / 100, np: intOf(layout.np, 2, 2, 4, 'np'), rounds: intOf(layout.rounds, 5, 1, 9, 'rounds'),
      overDead: boolOf(layout.overDead, false, 'overDead'), knock: boolOf(layout.knock, true, 'knock'),
      maxTb: intOf(layout.maxTb, 3, 0, 5, 'maxTb'), flat: boolOf(layout.flat, false, 'flat'),
      lvs: lvsOf(layout.lvs, intOf(layout.np, 2, 2, 4, 'np'))
    };
  }
  function makeWorld(seed, cfg) {
    var key = seedU32(seed) + '|' + cfg.dist + '|' + (cfg.flat ? 1 : 0);
    if (WCACHE[key]) return WCACHE[key];
    var zL = -cfg.dist, zMin = zL - YARD_FAR, zMax = YARD_BACK;
    var W = {
      key: key, zL: zL, xMin: -YARD_HW, xMax: YARD_HW, zMin: zMin, zMax: zMax,
      sx: (2 * YARD_HW) / (NG - 1), sz: (zMax - zMin) / (NG - 1),
      h: new Array(NG * NG), stones: [], gh: 0, gx: 0, gz: 0
    };
    var i, j, rng = new Rng(seedU32(seed) ^ 0x5eed7055);
    for (i = 0; i < NG * NG; i++) W.h[i] = 0;
    if (!cfg.flat) {
      // ปุ่มดิน: กองนูนจำนวนเต็ม (มม.) + ผิวขรุขระ 0–1 มม.
      var nb = 18 + rng.int(10);
      for (var b = 0; b < nb; b++) {
        var cx = rng.int(NG), cz = rng.int(NG), amp = 3 + rng.int(6), rr = 1 + rng.int(3);
        for (var dz = -rr; dz <= rr; dz++) for (var dx = -rr; dx <= rr; dx++) {
          var x = cx + dx, z = cz + dz; if (x < 0 || z < 0 || x >= NG || z >= NG) continue;
          var w = rr + 1 - Math.max(Math.abs(dx), Math.abs(dz));
          W.h[z * NG + x] += Math.floor(amp * w / (rr + 1));
        }
      }
      for (i = 0; i < NG * NG; i++) W.h[i] += rng.int(2);
      // หิน 3–5 ก้อน (ครึ่งจม) ไม่ชิดกัน ไม่อยู่ใกล้ที่ยืน
      var ns = 3 + rng.int(3), tries = 0;
      while (W.stones.length < ns && tries < 60) {
        tries++;
        var sx = (rng.int(32001) - 16000) / 10000;                         // −1.6..1.6
        var sz = (-10000 - rng.int(Math.floor((cfg.dist + 1.2) * 10000))) / 10000;   // −1.0..zL−1.2
        var rs = (250 + rng.int(251)) / 10000;                              // 2.5–5 ซม.
        var ok = true;
        for (j = 0; j < W.stones.length; j++) {
          var o = W.stones[j], ddx = o.x - sx, ddz = o.z - sz;
          if (ddx * ddx + ddz * ddz < 0.09) { ok = false; break; }
        }
        if (!ok) continue;
        W.stones.push({ x: sx, z: sz, r: rs, y: 0 });
      }
      for (j = 0; j < W.stones.length; j++) { gnd(W, W.stones[j].x, W.stones[j].z); W.stones[j].y = W.gh - 0.35 * W.stones[j].r; }
    }
    if (++WCN > 64) { WCACHE = {}; WCN = 1; }
    WCACHE[key] = W;
    return W;
  }
  // ความสูงพื้น + ความชัน (bilinear) → W.gh W.gx W.gz
  function gnd(W, x, z) {
    var fx = (x - W.xMin) / W.sx, fz = (z - W.zMin) / W.sz;
    if (fx < 0) fx = 0; else if (fx > NG - 1.000001) fx = NG - 1.000001;
    if (fz < 0) fz = 0; else if (fz > NG - 1.000001) fz = NG - 1.000001;
    var i = Math.floor(fx), j = Math.floor(fz), tx = fx - i, tz = fz - j, k = j * NG + i, H = W.h;
    var h00 = H[k] * 0.001, h10 = H[k + 1] * 0.001, h01 = H[k + NG] * 0.001, h11 = H[k + NG + 1] * 0.001;
    var a = h00 + (h10 - h00) * tx, c = h01 + (h11 - h01) * tx;
    W.gh = a + (c - a) * tz;
    W.gx = ((h10 - h00) * (1 - tz) + (h11 - h01) * tz) / W.sx;
    W.gz = (c - a) / W.sz;
  }

  // ===== state =====
  function init(seed, layout) {
    var cfg = cfgOf(layout), order = [];
    seed = seedOf(seed);
    for (var i = 0; i < cfg.np; i++) order.push(i);
    if (layout && layout.order != null) {
      if (!Array.isArray(layout.order) || !layout.order.every(function (x) { return typeof x === 'number'; }) || !sameSet(layout.order, order)) bad('order ต้องเป็นลำดับของ 0..np−1');
      order = layout.order.slice();
    }
    var st = {
      v: VERSION, seed: seed, cfg: cfg,
      phase: 'play', round: 1, tb: 0, order: order, k: 0, active: order.slice().sort(num),
      caps: [], stars: zeros(cfg.np), sparks: zeros(cfg.np), hist: [], winners: [], draw: false, shots: 0
    };
    makeWorld(st.seed, cfg);
    return st;
  }
  function num(a, b) { return a - b; }
  function zeros(n) { var a = []; for (var i = 0; i < n; i++) a.push(0); return a; }
  function sameSet(a, b) {
    if (a.length !== b.length) return false;
    var x = a.map(Number).sort(num), y = b.slice().sort(num);
    for (var i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
    return true;
  }
  function cloneCap(c) { return { p: c.p, x: c.x, z: c.z, face: c.face, yx: c.yx, yz: c.yz, dead: c.dead || '' }; }
  function clone(s) {
    var o = {
      v: s.v, seed: s.seed, cfg: {}, phase: s.phase, round: s.round, tb: s.tb, order: s.order.slice(), k: s.k,
      active: s.active.slice(), caps: s.caps.map(cloneCap), stars: s.stars.slice(), sparks: s.sparks.slice(),
      hist: s.hist.slice(), winners: s.winners.slice(), draw: s.draw, shots: s.shots
    };
    for (var key in s.cfg) o.cfg[key] = s.cfg[key];
    o.cfg.lvs = s.cfg.lvs.slice();
    return o;
  }
  function current(s) { return s.phase === 'play' ? s.order[s.k] : -1; }
  function world(s) { return makeWorld(s.seed, s.cfg); }

  // ===== ตัววัด / จัดอันดับ =====
  // ระยะ = |z − zเส้น| − r (หน่วย 1e-4 ม. · ≤ 0 = ทับเส้น) · คำนวณเป็นจำนวนเต็ม → ทับเส้นพอดีตัดสินแน่นอน
  function rankCaps(caps, cfg) {
    var zLq = -Math.round(cfg.dist * Q), out = [], live = [];
    for (var i = 0; i < caps.length; i++) {
      var c = caps[i], e = { p: c.p, d: null, dq: null, on: false, dead: c.dead || '', x: c.x, z: c.z };
      if (!e.dead) {
        var rq = coinOf(cfg, c.p).rq, zq = qi(c.z), dq = Math.abs(zq - zLq) - rq;
        if (cfg.overDead && (zLq - zq) > rq) e.dead = 'over';
        else { e.dq = dq; e.d = dq / Q; e.on = dq <= 0; }
      }
      out.push(e);
      if (!e.dead) live.push(e);
    }
    out.sort(function (a, b) {
      if (a.dead && b.dead) return a.p - b.p;
      if (a.dead) return 1; if (b.dead) return -1;
      return a.dq - b.dq || a.p - b.p;
    });
    var star = -1, tie = false;
    if (live.length) {
      if (out.length > 1 && !out[1].dead && out[1].dq - out[0].dq < TIE_Q) tie = true;
      else star = out[0].p;
    }
    for (i = 0; i < out.length; i++) out[i].rank = out[i].dead ? 0 : i + 1;
    return { list: out, star: star, tie: tie };
  }
  function measure(s) { return rankCaps(s.caps, s.cfg); }

  // ===== ตัวช่วยเวกเตอร์ =====
  function setCayley(b, key, ang) { // หมุนด้วยพารามิเตอร์ Cayley (ไม่ใช้ sin/cos): มุมจริง = 2·atan(ang/2) ≈ ang
    var t = ang * 0.5, d = 1 / (1 + t * t);
    b[key + 'c'] = (1 - t * t) * d; b[key + 's'] = 2 * t * d;
  }
  function renorm(b) {
    var l = Math.sqrt(b.nx * b.nx + b.ny * b.ny + b.nz * b.nz);
    b.nx /= l; b.ny /= l; b.nz /= l;
    var d = b.ux * b.nx + b.uy * b.ny + b.uz * b.nz;
    b.ux -= d * b.nx; b.uy -= d * b.ny; b.uz -= d * b.nz;
    l = Math.sqrt(b.ux * b.ux + b.uy * b.uy + b.uz * b.uz);
    if (l < 1e-6) { // u ขนาน n → เลือกใหม่
      if (b.nx * b.nx < 0.5) { b.ux = 1 - b.nx * b.nx; b.uy = -b.nx * b.ny; b.uz = -b.nx * b.nz; }
      else { b.ux = -b.nz * b.nx; b.uy = -b.nz * b.ny; b.uz = 1 - b.nz * b.nz; }
      l = Math.sqrt(b.ux * b.ux + b.uy * b.uy + b.uz * b.uz);
    }
    b.ux /= l; b.uy /= l; b.uz /= l;
  }
  function tumble(b) { // หมุน n,u รอบแกนนอน a ด้วย (tc,ts)
    var c = b.tc, s = b.ts, k = 1 - c, ax = b.ax, az = b.az;
    // a = (ax,0,az) · a×v = (0*vz − az*vy, az*vx − ax*vz, ax*vy − 0*vx)
    var d = ax * b.nx + az * b.nz;
    var nx = b.nx * c + (-az * b.ny) * s + ax * d * k;
    var ny = b.ny * c + (az * b.nx - ax * b.nz) * s;
    var nz = b.nz * c + (ax * b.ny) * s + az * d * k;
    b.nx = nx; b.ny = ny; b.nz = nz;
    d = ax * b.ux + az * b.uz;
    var ux = b.ux * c + (-az * b.uy) * s + ax * d * k;
    var uy = b.uy * c + (az * b.ux - ax * b.uz) * s;
    var uz = b.uz * c + (ax * b.uy) * s + az * d * k;
    b.ux = ux; b.uy = uy; b.uz = uz;
  }
  function spin(b, c, s) { // หมุน u รอบ n (u ⟂ n): u' = u c + (n×u) s
    var cx = b.ny * b.uz - b.nz * b.uy, cy = b.nz * b.ux - b.nx * b.uz, cz = b.nx * b.uy - b.ny * b.ux;
    b.ux = b.ux * c + cx * s; b.uy = b.uy * c + cy * s; b.uz = b.uz * c + cz * s;
  }
  function settle(b, tx, ty, tz) { // n → เป้า (ล้มราบ)
    b.nx += SETTLE_K * (tx - b.nx); b.ny += SETTLE_K * (ty - b.ny); b.nz += SETTLE_K * (tz - b.nz);
  }
  function offOf(b, c) { var ac = c < 0 ? -c : c, q = 1 - c * c; return b.r * (q > 0 ? Math.sqrt(q) : 0) + b.hh * ac; }
  function ev(E, t, type, b, extra) {
    if (!E) return;
    var o = { t: Math.round(t * 1000) / 1000, type: type, p: b ? b.p : -1 };
    if (extra) for (var k in extra) o[k] = extra[k];
    E.push(o);
  }

  // ===== ตัวฝาในการจำลอง =====
  // ตัวเหรียญในการจำลอง — ฟิลด์ครบชุดเดียวกันเสมอ (รูปวัตถุเดียว → เร็ว)
  function Body(p, k) {
    this.r = k.r; this.hh = k.hh; this.m = k.m; this.ce = k.e; this.cmu = k.mu; this.air = k.air;
    this.p = p; this.mode = M_REST; this.dead = ''; this.x = 0; this.y = 0; this.z = 0; this.vx = 0; this.vy = 0; this.vz = 0;
    this.nx = 0; this.ny = 1; this.nz = 0; this.ux = 1; this.uy = 0; this.uz = 0; this.hs = 1;
    this.face = 0; this.ax = 1; this.az = 0; this.tc = 1; this.ts = 0; this.sc = 1; this.ss = 0; this.fx = 0; this.fz = -1; this.s = 0; this.L = 0;
    this.off = k.hh; this.landed = true; this.moved = false; this.flips = 0; this.aero = 0; this.kd = 0; this.kl = 0; this.ks = 0;
  }
  function bodyFromCap(c, W, cfg) {
    gnd(W, c.x, c.z);
    var l = Math.sqrt(1 + W.gx * W.gx + W.gz * W.gz), f = c.face || 1, k = coinOf(cfg, c.p), b = new Body(c.p, k);
    b.mode = c.dead ? M_DEAD : M_REST; b.dead = c.dead || ''; b.x = c.x; b.y = W.gh + k.hh; b.z = c.z;
    b.nx = -W.gx / l * f; b.ny = 1 / l * f; b.nz = -W.gz / l * f; b.ux = c.yx == null ? 1 : c.yx; b.uz = c.yz == null ? 0 : c.yz; b.face = f;
    renorm(b);
    return b;
  }
  // ความคลาดท่าจาก rel (จำนวนเต็ม −1000..1000) → [ก้ม/เชิด δ, เอียง ρ] (ลบ = เร็ว: ก้ม+ซ้าย · บวก = ช้า: เชิด+ขวา)
  function lvQ(lv) { var d = (LV_MAX - lv) / (LV_MAX - 1); return 1 - d * d; }
  function relAttitude(rel, lv) {
    var q = lvQ(lv == null ? 1 : lv), a = (rel < 0 ? -rel : rel) / 1000, w = SW_WIN * (1 + LV_WIN * q) / 1000, g;
    if (a <= w) { g = a / w; g = G_WIN * g * g; }
    else { var u = (a - w) / (1 - w); g = G_WIN + (1 - G_WIN) * (0.4 * u + 0.6 * u * u); }
    g *= 1 - LV_CALM * q;
    var sg = rel < 0 ? -1 : 1;
    return [sg * g * PITCH_MAX, sg * g * ROLL_MAX, g];
  }
  function winOf(lv) { return Math.floor(SW_WIN * (1 + LV_WIN * lvQ(lv))); }   // หน้าต่างจังหวะดี (หน่วย rel) ของเลเวลนี้ สำหรับ UI
  function launch(p, dx, dz, p01, rel, k, lv) {
    k = k || COIN;
    var v = V0 + VK * p01, vh = v * COS30, at = relAttitude(rel || 0, lv), dl = at[0], rl = at[1];
    // ท่าฝาตอนปล่อย: ระนาบฝาขนานกับทิศพุ่ง (ขอบหน้าตัดลม) → n ⟂ v0 (เอนหลัง 30°)
    // แล้วเชิด/ก้มอีก δ (รอบแกนขวา) และเอียง ρ (รอบแกนทิศพุ่ง) · หมุนด้วย Cayley ไม่ใช้ sin/cos
    var t = dl * 0.5, d = 1 / (1 + t * t), c = (1 - t * t) * d, sn = 2 * t * d;
    var nf = -(SIN30 * c + COS30 * sn), nu = COS30 * c - SIN30 * sn;     // ในระนาบ (f, up)
    t = rl * 0.5; d = 1 / (1 + t * t); var cr = (1 - t * t) * d, sr = 2 * t * d;
    var rx = -dz, rz = dx;                                               // ขวามือ = (−fz, 0, fx)
    var b = new Body(p, k);
    b.mode = M_FLY; b.x = 0; b.y = REL_Y; b.z = REL_Z; b.vx = dx * vh; b.vy = v * SIN30; b.vz = dz * vh;
    b.nx = nf * dx * cr + rx * sr; b.ny = nu * cr; b.nz = nf * dz * cr + rz * sr;
    b.ux = dx * COS30; b.uy = SIN30; b.uz = dz * COS30;
    b.ax = dz; b.az = -dx; b.fx = dx; b.fz = dz; b.off = 0; b.landed = false; b.moved = true;
    b.aero = 1; b.kd = k.air * (KD0 + KD1 * (dl * dl + rl * rl)); b.kl = k.air * KL * dl; b.ks = k.air * KS * rl;
    renorm(b);
    b.off = offOf(b, b.ny);
    // ฝาหมุนรอบแกนตัวเอง (ไจโรนิ่ง) · ปล่อยผิดจังหวะ = ส่ายตีลังกาตามความคลาด g (เร็ว: คะมำไปหน้า · ช้า: หงายไปหลัง)
    // แรงอากาศคิดจากท่าตอนปล่อย (kd/kl/ks) → ทิศเบี่ยงคงเส้นคงวา · การตีลังกามีผลแค่ท่าตอนตก (เด้ง/พลิก/ตั้งสัน)
    setCayley(b, 's', (12 + 12 * p01) * DT);
    var wg = (at[2] - WT_G0) / (1 - WT_G0), wt = wg > 0 ? k.air * WT_K * wg * (0.5 + p01) : 0, sg = rl < 0 ? -1 : 1;   // เริ่มส่ายเมื่อคลาดเกิน ~±400
    if (wt > 0) { b.ax = sg * rx; b.az = sg * rz; setCayley(b, 't', wt * DT); }
    return b;
  }
  // แรงอากาศแบบง่าย (บินก่อนแตะพื้นครั้งแรก): ต้าน −kd·|v|·v · ยก kl·v²·û (û ⟂ v ในแนวตั้ง) · ข้าง ks·v²·ŝ (ขวามือ)
  function aero(b) {
    var vx = b.vx, vy = b.vy, vz = b.vz, v2 = vx * vx + vy * vy + vz * vz;
    if (v2 < 1e-12) return;
    var v = Math.sqrt(v2), fx = vx / v, fy = vy / v, fz = vz / v, h = Math.sqrt(fx * fx + fz * fz);
    if (h < 1e-9) return;
    var sx = -fz / h, sz = fx / h;                          // ŝ แนวนอน ขวามือ
    var ux = -sz * fy, uy = sz * fx - sx * fz, uz = sx * fy; // û = ŝ × f̂
    var k = b.kd * v, L = b.kl * v2, S = b.ks * v2;
    b.vx += (-k * vx + L * ux + S * sx) * DT;
    b.vy += (-k * vy + L * uy) * DT;
    b.vz += (-k * vz + L * uz + S * sz) * DT;
  }

  // ===== ตัวจำลองหลัก =====
  // bodies: ฝาทั้งหมดในลาน (ตัวที่ทอยเป็นตัวสุดท้าย) · คืนจำนวนสเต็ป
  var GN = { x: 0, y: 1, z: 0 };
  function gnormal(W) { var l = Math.sqrt(1 + W.gx * W.gx + W.gz * W.gz); GN.x = -W.gx / l; GN.y = 1 / l; GN.z = -W.gz / l; }

  function outOf(W, b) { return b.x < W.xMin || b.x > W.xMax || b.z < W.zMin || b.z > W.zMax; }
  function kill(b, why, E, t) { b.mode = M_DEAD; b.dead = why; b.vx = b.vy = b.vz = 0; ev(E, t, 'out', b, { x: qz(b.x), z: qz(b.z) }); }

  function toSlide(b, face) {
    b.mode = M_SLIDE; b.vy = 0; if (face) b.face = face;
  }
  function rollFall(b, E, t, k) {
    var f = b.L >= 0 ? 1 : -1;
    b.vx = b.fx * b.s * k; b.vz = b.fz * b.s * k; b.s = 0;
    toSlide(b, f);
    ev(E, t, 'fall', b, { face: f });
  }

  function impact(b, W, E, t) {
    gnormal(W);
    var Nx = GN.x, Ny = GN.y, Nz = GN.z;
    var c = b.nx * Nx + b.ny * Ny + b.nz * Nz, ac = c < 0 ? -c : c;
    var vn = b.vx * Nx + b.vy * Ny + b.vz * Nz;
    var tx = b.vx - vn * Nx, ty = b.vy - vn * Ny, tz = b.vz - vn * Nz;
    var vtl = Math.sqrt(tx * tx + ty * ty + tz * tz);
    var first = !b.landed;
    b.landed = true;
    if (first) ev(E, t, 'land', b, { v: Math.round(-vn * 100) / 100, tilt: Math.round((1 - ac) * 100) / 100 });
    // ตั้งสันกลิ้ง: กระทบเกือบตั้งฉาก + วิ่งไปตามระนาบฝา
    if (b.face === 0 && ac < EDGE_C && vtl > 0.4) {
      var hx = b.nx - c * Nx, hz = b.nz - c * Nz, hl = Math.sqrt(hx * hx + hz * hz);
      var along = hl > 1e-9 ? (tx * hx + tz * hz) / hl : 0, al = along < 0 ? -along : along;
      // ความเร็วตามระนาบฝา (ส่วนที่ชนหน้าฝาหายไปตอนกระทบ) ≥ 0.6 ม./วิ จึงกลิ้งได้
      var rx = tx - (hl > 1e-9 ? along * hx / hl : 0), rz = tz - (hl > 1e-9 ? along * hz / hl : 0);
      var rl = Math.sqrt(rx * rx + rz * rz);
      if (al >= 0 && rl > 0.6) {
        {
          b.mode = M_ROLL; b.fx = rx / rl; b.fz = rz / rl; b.s = rl * 0.85;
          b.hs = (b.nx * -b.fz + b.nz * b.fx) >= 0 ? 1 : -1;
          b.L = c >= 0 ? (c < 0.02 ? 0.02 : c) : (c > -0.02 ? -0.02 : c);
          b.vy = 0; b.vx = b.fx * b.s; b.vz = b.fz * b.s;
          ev(E, t, 'roll', b, { v: Math.round(b.s * 100) / 100 });
          return;
        }
      }
    }
    // ตัดสินหน้า: ทำนายการตีลังกาต่ออีก ~0.04 วิ (ถ้ากำลังพลิกข้ามแนวตั้ง = พลิกหน้า)
    if (b.face === 0) {
      var w = b.ts / DT * 0.04; // มุมโดยประมาณใน 0.04 วิ
      var px = b.nx + w * (-b.az * b.ny), py = b.ny + w * (b.az * b.nx - b.ax * b.nz), pz = b.nz + w * (b.ax * b.ny);
      var pc = px * Nx + py * Ny + pz * Nz;
      b.face = pc >= 0 ? 1 : -1;
      if ((c >= 0 ? 1 : -1) !== b.face) b.flips++;
    }
    var e = b.ce + 0.25 * (1 - ac), mu = b.cmu * (0.6 + 0.4 * ac);
    if (vn < 0) {
      var vn2 = -e * vn, jt = mu * (1 + e) * (-vn);
      if (vtl > 1e-9) { var kk = jt >= vtl ? 0 : 1 - jt / vtl; tx *= kk; ty *= kk; tz *= kk; }
      b.vx = tx + vn2 * Nx; b.vy = ty + vn2 * Ny; b.vz = tz + vn2 * Nz;
      halfSpin(b);
      if (vn2 > 0.5) { ev(E, t, 'bounce', b, { v: Math.round(vn2 * 100) / 100 }); return; }
    }
    b.vx = tx; b.vz = tz; toSlide(b, 0);
    ev(E, t, 'slide', b, { v: Math.round(Math.sqrt(tx * tx + tz * tz) * 100) / 100, face: b.face });
  }
  function halfSpin(b) { b.ss *= 0.5; b.sc = Math.sqrt(1 - b.ss * b.ss); }

  function stepFly(b, W, E, t) {
    if (b.aero && !b.landed) aero(b);
    b.vy -= G * DT;
    b.x += b.vx * DT; b.y += b.vy * DT; b.z += b.vz * DT;
    if (b.face === 0) { if (b.ts !== 0) tumble(b); } else settle(b, 0, b.face, 0);
    if (b.ss !== 0) spin(b, b.sc, b.ss);
    renorm(b);
    b.off = offOf(b, b.ny);
    if (outOf(W, b)) { kill(b, 'out', E, t); return; }
  }
  // แยกจาก stepFly: ตรวจพื้นหลังตรวจชนฝา (ฝาที่ตกลงบนฝาอื่นต้องโดนฝาก่อนถึงพื้น)
  function flyGround(b, W, E, t) {
    gnd(W, b.x, b.z);
    if (b.vy < 0 && b.y - b.off <= W.gh) { b.y = W.gh + b.off; impact(b, W, E, t); }
  }

  function stepSlide(b, W, E, t) {
    gnd(W, b.x, b.z); gnormal(W);
    var fx = b.face * GN.x, fy = b.face * GN.y, fz = b.face * GN.z;
    // ความชัน (ปุ่มดิน) + แรงเสียดทานไถล
    var vx = b.vx - G * W.gx * DT, vz = b.vz - G * W.gz * DT;
    var sp = Math.sqrt(vx * vx + vz * vz), dv = b.cmu * G * DT;
    if (sp <= dv) { vx = 0; vz = 0; sp = 0; } else { var k = 1 - dv / sp; vx *= k; vz *= k; sp -= dv; }
    b.vx = vx; b.vz = vz; b.vy = 0;
    b.x += vx * DT; b.z += vz * DT;
    settle(b, fx, fy, fz);
    if (b.ss !== 0) { spin(b, b.sc, b.ss); b.ss *= 0.985; if (b.ss < 2e-4 && b.ss > -2e-4) { b.ss = 0; b.sc = 1; } else b.sc = Math.sqrt(1 - b.ss * b.ss); }
    renorm(b);
    var c = b.nx * GN.x + b.ny * GN.y + b.nz * GN.z;
    b.off = offOf(b, c);
    b.y = W.gh + b.off;
    if (outOf(W, b)) { kill(b, 'out', E, t); return; }
    if (sp === 0 && c * b.face > 0.9995) {
      b.mode = M_REST;
      ev(E, t, 'rest', b, { x: qz(b.x), z: qz(b.z), face: b.face });
    }
  }

  function stepRoll(b, W, E, t) {
    b.s *= ROLL_DAMP;
    var aL = b.L < 0 ? -b.L : b.L, sg = b.L < 0 ? -1 : 1;
    b.L += sg * (0.35 + 3 * aL) / (1 + b.s) * DT;
    // เลี้ยวไปทางที่เอียง: หมุน f รอบแกนตั้งด้วยมุม 4·L·dt (Cayley)
    var ang = 4 * b.L * DT, th = ang * 0.5, d = 1 / (1 + th * th), c = (1 - th * th) * d, s = 2 * th * d;
    // up × f = (fz, 0, −fx) → f' = f c + (up×f) s
    var nfx = b.fx * c + b.fz * s, nfz = b.fz * c - b.fx * s;
    var fl = Math.sqrt(nfx * nfx + nfz * nfz); b.fx = nfx / fl; b.fz = nfz / fl;
    b.vx = b.fx * b.s; b.vz = b.fz * b.s; b.vy = 0;
    b.x += b.vx * DT; b.z += b.vz * DT;
    // แกนฝา n = h·√(1−L²) + up·L · h = f × up = (−fz, 0, fx)
    var L = b.L, q = 1 - L * L, sq = q > 0 ? Math.sqrt(q) : 0;
    b.nx = -b.fz * sq * b.hs; b.ny = L; b.nz = b.fx * sq * b.hs;
    var ra = b.s * DT / b.r * 0.5, rd = 1 / (1 + ra * ra);
    spin(b, (1 - ra * ra) * rd, -2 * ra * rd);
    renorm(b);
    gnd(W, b.x, b.z);
    b.off = offOf(b, L);
    b.y = W.gh + b.off;
    if (outOf(W, b)) { kill(b, 'out', E, t); return; }
    if (aL >= 0.55 || b.s < 0.1) rollFall(b, E, t, 0.6);
  }

  function hitStones(b, W, E, t) {
    var S = W.stones;
    for (var k = 0; k < S.length; k++) {
      var st = S[k], dx = b.x - st.x, dz = b.z - st.z, lim = st.r + RC_STONE * b.r;
      if (dx > lim || dx < -lim || dz > lim || dz < -lim) continue;
      var dy = (b.y - st.y), d2 = dx * dx + dy * dy + dz * dz;
      if (d2 >= lim * lim) continue;
      var d = Math.sqrt(d2); if (d < 1e-9) { dx = 1; dy = 0; dz = 0; d = 1; }
      var nx = dx / d, ny = dy / d, nz = dz / d, pen = lim - d;
      b.x += nx * pen; b.z += nz * pen; if (b.mode === M_FLY) b.y += ny * pen;
      if (b.mode === M_ROLL) { b.vx = b.fx * b.s; b.vz = b.fz * b.s; }
      var vn = b.vx * nx + b.vy * ny + b.vz * nz;
      if (vn < 0) {
        var vx = b.vx - (1 + E_STONE) * vn * nx, vy = b.vy - (1 + E_STONE) * vn * ny, vz = b.vz - (1 + E_STONE) * vn * nz;
        var v2 = vx * nx + vy * ny + vz * nz; // แยกส่วนสัมผัส ลดด้วยแรงเสียดทาน
        b.vx = v2 * nx + (vx - v2 * nx) * 0.85; b.vy = v2 * ny + (vy - v2 * ny) * 0.85; b.vz = v2 * nz + (vz - v2 * nz) * 0.85;
        ev(E, t, 'stone', b, { v: Math.round(-vn * 100) / 100 });
        if (b.mode === M_ROLL) { var f = b.L >= 0 ? 1 : -1; b.s = 0; toSlide(b, f); ev(E, t, 'fall', b, { face: f }); }
        if (b.mode === M_SLIDE || b.mode === M_REST) {
          if (b.vy > 0.4) { b.mode = M_FLY; if (!b.face) b.face = 1; }
          else { b.vy = 0; b.mode = M_SLIDE; }
        }
      }
    }
  }

  function wake(b, E, t) {
    if (b.mode === M_REST) { b.mode = M_SLIDE; b.moved = true; }
    else if (b.mode === M_ROLL) { var f = b.L >= 0 ? 1 : -1; b.vx = b.fx * b.s; b.vz = b.fz * b.s; b.s = 0; toSlide(b, f); ev(E, t, 'fall', b, { face: f }); }
  }
  function hitCaps(a, b, E, t) {
    var dx = a.x - b.x, dz = a.z - b.z, rr = a.r + b.r;
    if (dx >= rr || dx <= -rr || dz >= rr || dz <= -rr) return;
    var d2 = dx * dx + dz * dz; if (d2 >= rr * rr) return;
    var dy = a.y - b.y, ext = a.off + b.off + 0.002;
    if (dy >= ext || dy <= -ext) return;
    var d = Math.sqrt(d2), nx, nz;
    if (d < 1e-9) { nx = 1; nz = 0; d = 0; } else { nx = dx / d; nz = dz / d; }
    // ตกทับข้างบน → เด้งออกด้านข้าง
    // ตกทับ = สเต็ปก่อนหน้าก้นฝาบนอยู่สูงกว่าหลังฝาล่าง
    var top = null, low = null;
    if (a.mode === M_FLY && a.vy < 0 && d < 0.9 * rr && a.y - a.vy * DT - a.off >= b.y + b.off - 0.001) { top = a; low = b; }
    else if (b.mode === M_FLY && b.vy < 0 && d < 0.9 * rr && b.y - b.vy * DT - b.off >= a.y + a.off - 0.001) { top = b; low = a; nx = -nx; nz = -nz; }
    if (top) {
      var mx = nx * 0.5, mz = nz * 0.5, ml = Math.sqrt(mx * mx + 1 + mz * mz); mx /= ml; var my = 1 / ml; mz /= ml;
      var vn = top.vx * mx + top.vy * my + top.vz * mz;
      top.y = low.y + low.off + top.off;
      if (vn < 0) {
        // เด้งตามแนวตั้งฉาก + แรงเสียดทานผิวฝา (μ 0.4) ลดความเร็วตามผิว
        var ttx = top.vx - vn * mx, tty = top.vy - vn * my, ttz = top.vz - vn * mz, ttl = Math.sqrt(ttx * ttx + tty * tty + ttz * ttz);
        var kt = ttl > 1e-9 ? 1 - 0.4 * (1 + E_CAP) * (-vn) / ttl : 0; if (kt < 0) kt = 0;
        top.vx = ttx * kt - E_CAP * vn * mx; top.vy = tty * kt - E_CAP * vn * my; top.vz = ttz * kt - E_CAP * vn * mz;
        if (top.face === 0) top.face = top.ny >= 0 ? 1 : -1;
        ev(E, t, 'hit', top, { q: low.p, v: Math.round(-vn * 100) / 100, top: 1 });
        // ฝาล่างโดนกดเบาๆ ไถลออก
        var kp = 0.15 * (-vn) * top.m / low.m; wake(low, E, t); low.vx -= nx * kp; low.vz -= nz * kp;
      }
      return;
    }
    if (a.mode === M_ROLL) { a.vx = a.fx * a.s; a.vz = a.fz * a.s; }
    if (b.mode === M_ROLL) { b.vx = b.fx * b.s; b.vz = b.fz * b.s; }
    var vr = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
    var pen = rr - d;
    var am = a.mode !== M_REST || vr < 0, bm = b.mode !== M_REST || vr < 0;
    if (am && bm) { a.x += nx * pen * 0.5; a.z += nz * pen * 0.5; b.x -= nx * pen * 0.5; b.z -= nz * pen * 0.5; }
    else if (am) { a.x += nx * pen; a.z += nz * pen; } else if (bm) { b.x -= nx * pen; b.z -= nz * pen; }
    if (vr < 0) {
      var J = -(1 + E_CAP) * vr / (1 / a.m + 1 / b.m);   // แรงกระแทกตามมวลจริง
      wake(a, E, t); wake(b, E, t);
      a.vx += J / a.m * nx; a.vz += J / a.m * nz; b.vx -= J / b.m * nx; b.vz -= J / b.m * nz;
      if (a.mode === M_FLY && !a.face) a.face = a.ny >= 0 ? 1 : -1;
      if (b.mode === M_FLY && !b.face) b.face = b.ny >= 0 ? 1 : -1;
      if (-vr > 0.05) ev(E, t, 'hit', a.moved ? a : b, { q: a.moved ? b.p : a.p, v: Math.round(-vr * 100) / 100 });
      b.moved = true; a.moved = true;
    }
  }

  function quat(b, out, o) { // แกน X = u · Y = n · Z = u × n → quaternion (Shepperd · ใช้ sqrt เท่านั้น)
    var m00 = b.ux, m10 = b.uy, m20 = b.uz, m01 = b.nx, m11 = b.ny, m21 = b.nz;
    var m02 = b.uy * b.nz - b.uz * b.ny, m12 = b.uz * b.nx - b.ux * b.nz, m22 = b.ux * b.ny - b.uy * b.nx;
    var tr = m00 + m11 + m22, s, x, y, z, w;
    if (tr > 0) { s = 0.5 / Math.sqrt(tr + 1); w = 0.25 / s; x = (m21 - m12) * s; y = (m02 - m20) * s; z = (m10 - m01) * s; }
    else if (m00 > m11 && m00 > m22) { s = 2 * Math.sqrt(1 + m00 - m11 - m22); w = (m21 - m12) / s; x = 0.25 * s; y = (m01 + m10) / s; z = (m02 + m20) / s; }
    else if (m11 > m22) { s = 2 * Math.sqrt(1 + m11 - m00 - m22); w = (m02 - m20) / s; x = (m01 + m10) / s; y = 0.25 * s; z = (m12 + m21) / s; }
    else { s = 2 * Math.sqrt(1 + m22 - m00 - m11); w = (m10 - m01) / s; x = (m02 + m20) / s; y = (m12 + m21) / s; z = 0.25 * s; }
    out[o] = x; out[o + 1] = y; out[o + 2] = z; out[o + 3] = w;
  }
  // บัฟเฟอร์เส้นทางใช้ซ้ำ (ลดขยะ/GC) · P = {n}
  var PBUF = new Float64Array(1 << 15);
  function record(P, bodies) {
    var need = P.n + bodies.length * 7;
    if (need > PBUF.length) { var nb = new Float64Array(PBUF.length * 2); nb.set(PBUF); PBUF = nb; }
    for (var i = 0; i < bodies.length; i++) {
      var b = bodies[i], o = P.n;
      quat(b, PBUF, o + 3);
      PBUF[o] = b.x; PBUF[o + 1] = b.y; PBUF[o + 2] = b.z;
      P.n = o + 7;
    }
  }

  function run(W, bodies, knock, opts, E) {
    var path = opts && opts.path === false ? null : { n: 0 }, deep = opts && opts.deep ? -2128831035 : 0;
    var n = bodies.length, step = 0, i, j, b, moving;
    if (path) record(path, bodies);
    for (step = 1; step <= MAXSTEP; step++) {
      var t = step * DT;
      moving = 0;
      for (i = 0; i < n; i++) {
        b = bodies[i];
        if (b.mode === M_FLY) stepFly(b, W, E, t);
        else if (b.mode === M_SLIDE) stepSlide(b, W, E, t);
        else if (b.mode === M_ROLL) stepRoll(b, W, E, t);
        else continue;
        if (b.mode !== M_DEAD) hitStones(b, W, E, t);
      }
      if (knock && n > 1) {
        for (i = 0; i < n; i++) {
          b = bodies[i];
          if (b.mode === M_DEAD) continue;
          for (j = i + 1; j < n; j++) {
            var o = bodies[j];
            if (o.mode === M_DEAD) continue;
            if ((b.mode === M_REST) && (o.mode === M_REST)) continue;
            hitCaps(b, o, E, t);
          }
        }
      }
      moving = 0;
      for (i = 0; i < n; i++) {
        b = bodies[i];
        if (b.mode === M_FLY) flyGround(b, W, E, t);
        if (b.mode !== M_REST && b.mode !== M_DEAD) moving++;
      }
      if (deep) for (i = 0; i < n; i++) {
        b = bodies[i];
        deep = mixD(mixD(mixD(deep, b.x), b.y), b.z); deep = mixD(mixD(mixD(deep, b.vx), b.vy), b.vz);
        deep = mixD(mixD(mixD(deep, b.nx), b.ny), b.nz); deep = mix(deep, b.mode);
      }
      if (path && step % REC === 0) record(path, bodies);
      if (!moving) break;
    }
    if (step > MAXSTEP) {
      step = MAXSTEP;
      for (i = 0; i < n; i++) {
        b = bodies[i];
        if (b.mode !== M_REST && b.mode !== M_DEAD) {
          if (!b.face) b.face = b.ny >= 0 ? 1 : -1;
          b.mode = M_REST; b.vx = b.vy = b.vz = 0;
          ev(E, MAXSTEP * DT, 'timeout', b, null);
        }
      }
    }
    if (knock && n > 1) separate(W, bodies);
    return { steps: step, path: path, deep: deep };
  }
  // แยกฝาที่ยังเหลื่อมกันตอนหยุด (ดันออกตามแนวศูนย์กลาง · ฝาที่ไม่ได้ขยับในช็อตนี้ไม่ถูกดันถ้าเลี่ยงได้)
  function separate(W, bodies) {
    var n = bodies.length;
    for (var it = 0; it < 8; it++) {
      var any = false;
      for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) {
        var a = bodies[i], b = bodies[j];
        if (a.mode === M_DEAD || b.mode === M_DEAD) continue;
        var dx = a.x - b.x, dz = a.z - b.z, d2 = dx * dx + dz * dz;
        var rr = a.r + b.r;
        if (d2 >= rr * rr - 1e-9) continue;
        var d = Math.sqrt(d2), nx = 1, nz = 0;
        if (d > 1e-9) { nx = dx / d; nz = dz / d; }
        var pen = rr - d + 0.0002, wa = a.moved ? (b.moved ? 0.5 : 1) : (b.moved ? 0 : 0.5);
        a.x += nx * pen * wa; a.z += nz * pen * wa; b.x -= nx * pen * (1 - wa); b.z -= nz * pen * (1 - wa);
        any = true;
      }
      if (!any) break;
    }
    for (var k = 0; k < n; k++) if (bodies[k].mode !== M_DEAD && outOf(W, bodies[k])) kill(bodies[k], 'out', null, 0);
  }

  // วางฝาที่หยุดแล้วบนตำแหน่งปัด 1e-4 (ทุกเครื่องเริ่มช็อตถัดไปจากค่าเดียวกัน)
  function finalize(W, b) {
    var c = { p: b.p, x: qz(b.x), z: qz(b.z), face: b.face || 1, yx: 1, yz: 0, dead: b.dead || '' };
    if (!c.dead) {
      // ทิศลายฝา (หมุนรอบแกน) สำหรับภาพเท่านั้น
      var yl = Math.sqrt(b.ux * b.ux + b.uz * b.uz);
      if (yl > 1e-6) { c.yx = qz(b.ux / yl); c.yz = qz(b.uz / yl); }
      if (c.yx === 0 && c.yz === 0) c.yx = 1;
    }
    return c;
  }

  function capHash(h, c) {
    h = mix(h, c.p); h = mix(h, qi(c.x)); h = mix(h, qi(c.z)); h = mix(h, c.face);
    h = mix(h, c.dead === 'out' ? 1 : c.dead === 'skip' ? 2 : c.dead ? 3 : 0);
    h = mix(h, qi(c.yx)); h = mix(h, qi(c.yz));
    return h;
  }
  function hashState(s) {
    var h = -2128831035, i, c = s.cfg;
    h = mix(h, PHYS_I); h = mix(h, s.seed); h = mix(h, qi(c.dist)); h = mix(h, c.np); h = mix(h, c.rounds); h = mix(h, c.maxTb);
    h = mix(h, (c.overDead ? 1 : 0) | (c.knock ? 2 : 0) | (c.flat ? 4 : 0));
    for (i = 0; i < c.lvs.length; i++) h = mix(h, 1000 + c.lvs[i]);
    h = mix(h, s.v); h = mix(h, s.round); h = mix(h, s.tb); h = mix(h, s.k); h = mix(h, s.shots);
    h = mix(h, s.phase === 'over' ? 1 : 0); h = mix(h, s.draw ? 1 : 0);
    for (i = 0; i < s.order.length; i++) h = mix(h, s.order[i]);
    for (i = 0; i < s.stars.length; i++) { h = mix(h, s.stars[i]); h = mix(h, s.sparks[i]); }
    for (i = 0; i < s.winners.length; i++) h = mix(h, 100 + s.winners[i]);
    for (i = 0; i < s.caps.length; i++) h = capHash(h, s.caps[i]);
    var L = s.hist[s.hist.length - 1];
    if (L) { h = mix(h, L.star); for (i = 0; i < L.caps.length; i++) h = capHash(h, L.caps[i]); }
    return hex(h);
  }

  function normShot(shot) {
    var dx = shot.dx, dz = shot.dz, power = shot.power;
    if (typeof dx !== 'number' || typeof dz !== 'number' || typeof power !== 'number') return null;
    if (!isFinite(dx) || !isFinite(dz) || !isFinite(power)) return null;
    var skip = power === 0 && dx === 0 && dz === 0, rel = 0;
    if (!skip) {
      rel = shot.rel;
      if (typeof rel !== 'number' || Math.floor(rel) !== rel) return null;   // ต้องเป็นจำนวนเต็ม
      if (rel > 1000) rel = 1000; else if (rel < -1000) rel = -1000;
    }
    var l = Math.sqrt(dx * dx + dz * dz);
    if (!(l <= 1e3)) return null;   // ทิศยาวเกิน/ล้น (dx² → ∞) → bad-num (กันแกนหมุน NaN)
    if (l < 1e-9) { dx = 0; dz = -1; } else { dx /= l; dz /= l; }
    if (power > POWER_MAX) power = POWER_MAX; if (!(power >= 0)) power = 0;
    return { dx: dx, dz: dz, power: power, p01: power / POWER_MAX, skip: skip, rel: rel };
  }

  // ===== จบตา / จบแมตช์ =====
  function nextOrder(s, star) {
    var act = s.active, ord = s.order.filter(function (p) { return act.indexOf(p) >= 0; });
    if (star < 0 || act.indexOf(star) < 0) return ord;
    var a = act.slice().sort(num), i = a.indexOf(star), o = [];
    for (var k = 0; k < a.length; k++) o.push(a[(i + k) % a.length]);
    return o;
  }
  function endRound(s, E, t) {
    var rk = rankCaps(s.caps, s.cfg), star = rk.star, i;
    var rec = { r: s.round, tb: s.tb, star: star, tie: rk.tie, rank: rk.list, caps: s.caps.map(cloneCap) };
    for (i = 0; i < rk.list.length; i++) if (rk.list[i].on && !rk.list[i].dead) s.sparks[rk.list[i].p]++;
    if (s.tb === 0 && star >= 0) s.stars[star]++;
    s.hist.push(rec);
    ev(E, t, 'round', null, { r: s.round, tb: s.tb, star: star, tie: rk.tie });
    s.caps = []; s.k = 0;
    if (s.tb > 0) { // ตาตัดสิน
      if (star >= 0) return over(s, [star], E, t);
      if (s.tb >= s.cfg.maxTb) return over(s, s.active.slice(), E, t);
      s.tb++; s.order = nextOrder(s, -1); return rec;
    }
    if (s.round >= s.cfg.rounds) {
      var best = -1, lead = [];
      for (i = 0; i < s.stars.length; i++) best = Math.max(best, s.stars[i]);
      for (i = 0; i < s.stars.length; i++) if (s.stars[i] === best) lead.push(i);
      if (lead.length === 1 || s.cfg.maxTb === 0) return over(s, lead, E, t);
      s.active = lead; s.tb = 1; s.round++;
      s.order = nextOrder(s, star);
      ev(E, t, 'tiebreak', null, { players: lead.slice() });
      return rec;
    }
    s.round++;
    s.order = nextOrder(s, star);
    return rec;
  }
  function over(s, winners, E, t) {
    s.phase = 'over'; s.winners = winners.slice().sort(num); s.draw = winners.length > 1;
    ev(E, t, 'over', null, { winners: s.winners.slice(), draw: s.draw });
    return s.hist[s.hist.length - 1];
  }

  // ===== API หลัก: ช็อตหนึ่งครั้ง =====
  // shot = {pi, dx, dz, power(0–22)} · คืน {ok, state, events, path, hash, caps, post, roundEnd, over}
  function sim(state, shot, opts) {
    if (!state || state.phase !== 'play') return { ok: false, err: 'over', state: state };
    if (!shot || typeof shot !== 'object' || typeof shot.pi !== 'number' || shot.pi !== current(state)) return { ok: false, err: 'not-turn', state: state };
    var ns = normShot(shot);
    if (!ns) return { ok: false, err: 'bad-num', state: state };
    var s = clone(state), W = world(s), E = [], pi = shot.pi, i;
    var bodies = [];
    for (i = 0; i < s.caps.length; i++) bodies.push(bodyFromCap(s.caps[i], W, s.cfg));
    var nb, r;
    if (ns.skip) {
      nb = new Body(pi, COIN); nb.mode = M_DEAD; nb.dead = 'skip'; nb.y = REL_Y; nb.z = REL_Z; nb.face = 1;
      bodies.push(nb);
      ev(E, 0, 'skip', nb, null);
      r = { steps: 0, path: opts && opts.path === false ? null : { n: 0 }, deep: 0 };
      if (r.path) record(r.path, bodies);
    } else {
      nb = launch(pi, ns.dx, ns.dz, ns.p01, ns.rel, COIN, s.cfg.lvs[pi]);
      bodies.push(nb);
      ev(E, 0, 'throw', nb, { power: Math.round(ns.p01 * 1000) / 1000, rel: ns.rel });
      r = run(W, bodies, s.cfg.knock, opts, E);
    }
    var caps = [];
    for (i = 0; i < bodies.length; i++) caps.push(finalize(W, bodies[i]));
    s.caps = caps;
    s.shots++;
    s.k++;
    var tEnd = r.steps * DT;
    var path = null;
    if (r.path) {
      // เฟรมสุดท้าย = ตำแหน่งปัดแล้ว (ตรงกับ state)
      var fin = [];
      for (i = 0; i < bodies.length; i++) fin.push(bodyFromCap(caps[i], W, s.cfg));
      for (i = 0; i < bodies.length; i++) if (caps[i].dead) { fin[i].y = bodies[i].y; fin[i].nx = bodies[i].nx; fin[i].ny = bodies[i].ny; fin[i].nz = bodies[i].nz; renorm(fin[i]); }
      record(r.path, fin);
      var nf = r.path.n / (7 * bodies.length);
      path = { fps: 60, frames: nf, dur: tEnd, ps: bodies.map(function (b) { return b.p; }), data: new Float32Array(PBUF.subarray(0, r.path.n)) };
    }
    var post = [];
    for (i = 0; i < caps.length; i++) if (!caps[i].dead) {
      var zq = qi(caps[i].z), dq = Math.abs(zq + Math.round(s.cfg.dist * Q)) - coinOf(s.cfg, caps[i].p).rq;
      post.push({ p: caps[i].p, x: caps[i].x, z: caps[i].z, holed: dq <= 0 });
    }
    var roundEnd = null;
    if (s.k >= s.order.length) roundEnd = endRound(s, E, tEnd);
    var res = {
      ok: true, state: s, events: E, path: path, steps: r.steps, caps: caps, post: post,
      roundEnd: roundEnd, over: s.phase === 'over', hash: hashState(s)
    };
    if (opts && opts.deep) res.deep = hex(r.deep);
    return res;
  }

  // เส้นทาง: ค่าที่เวลา t (วิ) → out[i*7..] = x,y,z,qx,qy,qz,qw ของฝาลำดับ i ใน path.ps
  function pathAt(path, t, out) {
    var n = path.ps.length, F = path.frames, D = path.data;
    var f = t * path.fps; if (f < 0) f = 0; if (f > F - 1) f = F - 1;
    var a = Math.floor(f), b = a + 1 < F ? a + 1 : a, w = f - a;
    out = out || new Array(n * 7);
    for (var i = 0; i < n; i++) {
      var A = (a * n + i) * 7, B = (b * n + i) * 7, o = i * 7, k;
      for (k = 0; k < 3; k++) out[o + k] = D[A + k] + (D[B + k] - D[A + k]) * w;
      var dot = D[A + 3] * D[B + 3] + D[A + 4] * D[B + 4] + D[A + 5] * D[B + 5] + D[A + 6] * D[B + 6], sg = dot < 0 ? -1 : 1, l = 0;
      for (k = 3; k < 7; k++) { out[o + k] = D[A + k] + (sg * D[B + k] - D[A + k]) * w; l += out[o + k] * out[o + k]; }
      l = Math.sqrt(l); for (k = 3; k < 7; k++) out[o + k] /= l;
    }
    return out;
  }

  // ===== ข้อมูลลานสำหรับวาด =====
  function layoutInfo(state) {
    var W = world(state);
    return {
      dist: state.cfg.dist, lineZ: W.zL, yard: { xMin: W.xMin, xMax: W.xMax, zMin: W.zMin, zMax: W.zMax },
      grid: { n: NG, sx: W.sx, sz: W.sz, x0: W.xMin, z0: W.zMin, unit: 0.001, h: W.h.slice() },
      stones: W.stones.map(function (s) { return { x: s.x, y: s.y, z: s.z, r: s.r }; }),
      release: { x: 0, y: REL_Y, z: REL_Z }, coinR: COIN.r, coinH: 2 * COIN.hh
    };
  }
  function heightAt(state, x, z) { var W = world(state); gnd(W, x, z); return W.gh; }

  function score(s) {
    var last = s.hist[s.hist.length - 1] || null;
    return {
      phase: s.phase, round: s.round, rounds: s.cfg.rounds, tb: s.tb, cur: current(s), order: s.order.slice(), k: s.k,
      stars: s.stars.slice(), sparks: s.sparks.slice(), winners: s.winners.slice(), draw: s.draw, active: s.active.slice(),
      last: last ? { r: last.r, tb: last.tb, star: last.star, tie: last.tie, rank: last.rank } : null
    };
  }

  // ตรวจ/ปรับปัดเศษจาก post (ระหว่างตา) — ออนไลน์ไม่ควรใช้แทนผลจำลองในเครื่อง (ดู API.md)
  // คืน {state, changed, far} · ต่างเกิน tol (ม. · ค่าเริ่ม 2 มม.) = ไม่ย้าย (นับใน far = สัญญาณ desync/โกง)
  function applyPost(state, marbles, tol) {
    var s = clone(state), changed = 0, far = 0, by = {}, i;
    tol = typeof tol === 'number' && tol >= 0 && tol <= 0.002 ? tol : 0.002;
    if (marbles && !Array.isArray(marbles)) marbles = Object.keys(marbles).map(function (k) { return marbles[k]; });
    (marbles || []).forEach(function (m) { if (m && isFinite(m.x) && isFinite(m.z)) by[m.p] = m; });
    for (i = 0; i < s.caps.length; i++) {
      var c = s.caps[i], m = by[c.p];
      if (!m || c.dead) continue;
      var x = qz(+m.x), z = qz(+m.z);
      if (Math.abs(x - c.x) > tol || Math.abs(z - c.z) > tol) { far++; continue; }
      if (x !== c.x || z !== c.z) { c.x = x; c.z = z; changed++; }
    }
    return { state: s, changed: changed, far: far, hash: hashState(s) };
  }

  // ===== จังหวะแขน (UI ต้องใช้ฟังก์ชันนี้ ไม่คำนวณเอง) =====
  function holdMs(ms) { if (typeof ms !== 'number' || !isFinite(ms) || ms < 0) return 0; return Math.round(ms); }
  function relFromHold(ms) { // เวลากดค้าง (ms) → rel จำนวนเต็ม −1000..998
    var t = holdMs(ms) % SW_T, d = t - SW_BEST;
    if (d < -SW_T / 2) d += SW_T; else if (d >= SW_T / 2) d -= SW_T;
    return Math.round(d * 1000 / (SW_T / 2));
  }
  function armPhase(ms) { return (holdMs(ms) % SW_T) / SW_T; }   // φ: 0 = ระดับสายตา · 0.75 = จังหวะดีที่สุด
  // ส่ง rel ผ่าน power (ไม่ต้องแก้ rules ห้อง): code = round(power×100)×2001 + (rel+1000) · power_wire = code / 200200 (≤ 21.999)
  var PK_D = 200200;
  function packPower(p22, rel) {
    if (typeof p22 !== 'number' || !isFinite(p22)) p22 = 0;
    var c = Math.round(p22 * 100); if (c < 0) c = 0; if (c > 2200) c = 2200;
    if (typeof rel !== 'number' || !isFinite(rel)) rel = 0;
    rel = Math.round(rel); if (rel > 1000) rel = 1000; if (rel < -1000) rel = -1000;
    return (c * 2001 + rel + 1000) / PK_D;
  }
  function unpackShot(sh) { // ช็อตจากห้อง (power แบบ pack) → {pi,dx,dz,power,rel} · ข้ามตา (0,0,0) ผ่านตรง · ผิด = คืนตามเดิม (sim จะปฏิเสธ)
    if (!sh || typeof sh !== 'object') return sh;
    var o = { pi: sh.pi, dx: sh.dx, dz: sh.dz, power: sh.power, rel: 0 };
    if (sh.power === 0 && sh.dx === 0 && sh.dz === 0) return o;
    if (typeof sh.power !== 'number' || !(sh.power >= 0 && sh.power <= 22.001)) { o.rel = undefined; return o; }
    var code = Math.round(sh.power * PK_D), c = Math.floor(code / 2001);
    o.rel = code - c * 2001 - 1000; o.power = c / 100;
    return o;
  }

  function serialize(s) { return JSON.stringify(s); }
  // ตรวจโครงสร้างเข้ม (state ที่ผิด = throw) · ออนไลน์แนะนำ replay() แทนการโหลด state จากห้อง
  function isInt(v, lo, hi) { return typeof v === 'number' && Math.floor(v) === v && v >= lo && v <= hi; }
  function checkCaps(caps, cfg, W, what) {
    if (!Array.isArray(caps) || caps.length > cfg.np) bad(what + ' ไม่ถูกต้อง');
    var seen = {};
    caps.forEach(function (c) {
      if (!c || !isInt(c.p, 0, cfg.np - 1) || seen[c.p]) bad(what + '.p ไม่ถูกต้อง');
      seen[c.p] = 1;
      if (typeof c.x !== 'number' || typeof c.z !== 'number' || !isFinite(c.x) || !isFinite(c.z)) bad(what + ' x/z ไม่ใช่ตัวเลข');
      if (c.face !== 1 && c.face !== -1) bad(what + '.face ต้องเป็น ±1');
      if (typeof c.yx !== 'number' || typeof c.yz !== 'number' || !isFinite(c.yx) || !isFinite(c.yz)) bad(what + ' yx/yz ไม่ใช่ตัวเลข');
      if (c.dead !== '' && c.dead !== 'out' && c.dead !== 'skip') bad(what + '.dead ไม่ถูกต้อง');
      if (!c.dead && (c.x < W.xMin || c.x > W.xMax || c.z < W.zMin || c.z > W.zMax)) bad(what + ' อยู่นอกลาน');
      if (qz(c.x) !== c.x || qz(c.z) !== c.z) bad(what + ' ไม่ได้ปัด 1e-4');
    });
  }
  function checkPlayers(a, np, what, exact) {
    if (!Array.isArray(a) || !a.length || a.length > np) bad(what + ' ไม่ถูกต้อง');
    var seen = {};
    a.forEach(function (p) { if (!isInt(p, 0, np - 1) || seen[p]) bad(what + ' ไม่ถูกต้อง'); seen[p] = 1; });
    if (exact && a.length !== np) bad(what + ' ต้องครบทุกคน');
  }
  function deserialize(str) {
    var s = typeof str === 'string' ? JSON.parse(str) : str;
    if (!s || typeof s !== 'object' || s.v !== VERSION) bad('state version');
    var o = {
      v: VERSION, seed: seedOf(s.seed), cfg: cfgOf(s.cfg), phase: s.phase, round: s.round, tb: s.tb,
      order: s.order, k: s.k, active: s.active, caps: s.caps, stars: s.stars, sparks: s.sparks, hist: s.hist,
      winners: s.winners, draw: s.draw, shots: s.shots
    };
    var np = o.cfg.np, W = makeWorld(o.seed, o.cfg), i;
    if (o.phase !== 'play' && o.phase !== 'over') bad('phase');
    if (!isInt(o.round, 1, o.cfg.rounds + o.cfg.maxTb) || !isInt(o.tb, 0, o.cfg.maxTb) || !isInt(o.shots, 0, 1e6)) bad('round/tb/shots');
    if (typeof o.draw !== 'boolean') bad('draw');
    checkPlayers(o.active, np, 'active', false);
    checkPlayers(o.order, np, 'order', false);
    o.order.forEach(function (p) { if (o.active.indexOf(p) < 0) bad('order ต้องอยู่ใน active'); });
    if (o.phase === 'play' ? !isInt(o.k, 0, o.order.length - 1) : o.k !== 0) bad('k');
    [o.stars, o.sparks].forEach(function (a) { if (!Array.isArray(a) || a.length !== np || !a.every(function (v) { return isInt(v, 0, 1e4); })) bad('stars/sparks'); });
    if (!Array.isArray(o.winners) || !o.winners.every(function (p) { return isInt(p, 0, np - 1); })) bad('winners');
    if ((o.phase === 'over') !== (o.winners.length > 0)) bad('winners/phase');
    checkCaps(o.caps, o.cfg, W, 'caps');
    if (o.caps.length !== o.k) bad('caps ต้องเท่ากับจำนวนที่ทอยแล้วในตา');
    for (i = 0; i < o.caps.length; i++) if (o.caps[i].p !== o.order[i]) bad('caps ต้องเรียงตาม order');
    if (!Array.isArray(o.hist)) bad('hist');
    o.hist = o.hist.map(function (h) {
      if (!h || !isInt(h.r, 1, 99) || !isInt(h.tb, 0, 9) || !isInt(h.star, -1, np - 1)) bad('hist');
      checkCaps(h.caps, o.cfg, W, 'hist.caps');
      var rk = rankCaps(h.caps, o.cfg);   // คำนวณอันดับใหม่จาก caps (ไม่เชื่อค่าที่ส่งมา)
      if (rk.star !== h.star) bad('hist.star ไม่ตรงกับ caps');
      return { r: h.r, tb: h.tb, star: rk.star, tie: rk.tie, rank: rk.list, caps: h.caps.map(cloneCap) };
    });
    o.caps = o.caps.map(cloneCap);
    o.order = o.order.slice(); o.active = o.active.slice(); o.stars = o.stars.slice(); o.sparks = o.sparks.slice(); o.winners = o.winners.slice();
    return o;
  }

  // สร้าง state ใหม่จาก seed + ช็อตทั้งหมดตามลำดับ (วิธีที่แนะนำตอนกลับเข้าห้อง/ซิงก์ใหม่)
  // ช็อตที่ผิดกติกาถูกข้ามแบบเดียวกับตอนเล่นสด · คืน {state, hashes:[ต่อช็อต หรือ 'ERR:<err>'], errs, last}
  function replay(seed, layout, shots) {
    var st = init(seed, layout), hashes = [], errs = 0, last = null;
    for (var i = 0; i < (shots ? shots.length : 0); i++) {
      if (st.phase !== 'play') { hashes.push('ERR:over'); errs++; continue; }
      var r = sim(st, shots[i], { path: false });
      if (r.ok) { st = r.state; last = r; hashes.push(r.hash); } else { errs++; hashes.push('ERR:' + r.err); }
    }
    return { state: st, hashes: hashes, errs: errs, last: last, hash: hashState(st) };
  }

  // ท่าฝาที่หยุดนิ่ง (วาดตอนกลับเข้าห้อง/ข้ามแอนิเมชัน) → [{p, x,y,z, qx,qy,qz,qw, face, dead}]
  // caps = state.caps (ค่าเริ่ม) หรือ roundEnd.caps / hist[i].caps
  function pose(state, caps) {
    var W = world(state), out = [], q = [0, 0, 0, 0];
    caps = caps || state.caps;
    for (var i = 0; i < caps.length; i++) {
      var c = caps[i], b = bodyFromCap(c, W, state.cfg);
      quat(b, q, 0);
      out.push({ p: c.p, x: c.x, y: b.y, z: c.z, qx: q[0], qy: q[1], qz: q[2], qw: q[3], face: c.face, dead: c.dead || '' });
    }
    return out;
  }
  // สำเนาข้อมูลลาน (ห้ามแก้ของในแคช)
  function worldCopy(state) { var W = world(state); return { zL: W.zL, xMin: W.xMin, xMax: W.xMax, zMin: W.zMin, zMax: W.zMax, sx: W.sx, sz: W.sz, h: W.h.slice(), stones: W.stones.map(function (o) { return { x: o.x, y: o.y, z: o.z, r: o.r }; }) }; }

  // แผนแปลงแรง: power ออนไลน์ 0–22 ↔ 0–1
  function power22(p01) { var p = +p01; if (!(p >= 0)) p = 0; if (p > 1) p = 1; return Math.round(p * POWER_MAX * 10000) / 10000; }
  function power01(p22) { var p = +p22; if (!(p >= 0)) p = 0; if (p > POWER_MAX) p = POWER_MAX; return p / POWER_MAX; }

  // ใช้ภายใน (บอท): จำลองแบบไม่บันทึกเส้นทาง บนโลกที่กำหนด
  function simOn(state, shot, flatWorld) {
    if (!flatWorld) return sim(state, shot, { path: false });
    var ns = normShot(shot), W = makeWorld(0, { dist: state.cfg.dist, flat: true });
    var b = launch(0, ns.dx, ns.dz, ns.p01, ns.rel, COIN, 1), E = [];
    run(W, [b], false, { path: false }, E);
    var rolled = false; for (var i = 0; i < E.length; i++) if (E[i].type === 'roll') rolled = true;
    return { x: b.x, z: b.z, dead: b.dead, rolled: rolled };
  }

  return {
    VERSION: VERSION, R: COIN.r, CAP_H: 2 * COIN.hh, COIN: Object.freeze({ r: COIN.r, h: 2 * COIN.hh, m: COIN.m }), DT: DT, MAX_T: MAXSTEP * DT, POWER_MAX: POWER_MAX,
    init: init, sim: sim, shot: sim, current: current, measure: measure, rankCaps: rankCaps, score: score,
    hash: hashState, applyPost: applyPost, serialize: serialize, deserialize: deserialize, clone: clone,
    replay: replay, pose: pose, PHYS: PHYS, PHYS_REV: PHYS_REV, seedOf: seedOf,
    SWING: { T_MS: SW_T, BEST: SW_BEST / SW_T, BEST_MS: SW_BEST, WIN: SW_WIN }, relFromHold: relFromHold, armPhase: armPhase,
    relAttitude: relAttitude, LV_MAX: LV_MAX, winOf: winOf, lvQ: lvQ, packPower: packPower, unpackShot: unpackShot,
    pathAt: pathAt, layout: layoutInfo, heightAt: heightAt,
    power22: power22, power01: power01, Rng: Rng, seedU32: seedU32,
    _simOn: simOn, _world: worldCopy
  };
});


/* ==== core/bots.js ==== */
/* ทอยเส้น · บอท 3 ระดับ (B8a) — bots.js · ต้องโหลดหลัง toss_core.js
 * TOSS.bot(state, lv, rnd) → shot {pi,dx,dz,power}
 * TOSS.botPlan(state, lv, rnd) → { step(maxSims) → true เมื่อเสร็จ, shot, sims } (คิดข้ามเฟรมได้)
 * lv: ตัวเลขเท่านั้น 0 = ง่าย · 1 = กลาง · 2 = ยาก (9 = ผู้เล่นจำลองระดับกลาง ใช้ในเทสต์) · อื่น = throw
 * rnd: seed จำนวนเต็ม · TOSS.Rng · ฟังก์ชันคืน [0,1) · ไม่ส่ง = seed จาก (state.seed, state.shots) ทุกเครื่องได้ค่าเดียวกัน
 * ไม่ใช้ sin/cos/pow/Math.random — หมุนทิศด้วยพารามิเตอร์ Cayley
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./toss_core.js'));
  else factory(root.TOSS);
})(typeof self !== 'undefined' ? self : this, function (T) {
  'use strict';
  var DEG = 0.017453292519943295;
  var LV = {
    // sr = คลาดจังหวะปล่อย σ (หน่วย rel · 160 = ขอบหน้าต่างจังหวะดี)
    // plv = เลเวลที่ให้ที่นั่งบอทใน init(…, {lvs}) (ง่ายต่ำ · ยากสูง) — ดู TOSS.botLv(lv)
    easy: { id: 0, name: 'น้องเพิ่งหัดทอย', sp: 0.10, sd: 6, sr: 200, knock: 0, look: 0, knockD: 0, plv: 3 },
    mid: { id: 1, name: 'เด็กลานดิน', sp: 0.06, sd: 3, sr: 150, knock: 0.3, look: 0, knockD: 0.10, plv: 10 },
    hard: { id: 2, name: 'ขาประจำทอยเส้น', sp: 0.038, sd: 1.2, sr: 60, knock: 0, look: 24, knockD: 0.25, plv: 30 },
    sim: { id: 9, name: 'ผู้เล่นจำลองระดับกลาง', sp: 0.06, sd: 3, sr: 150, knock: 0, look: 0, knockD: 0, plv: 10 }
  };
  var BY_ID = { 0: LV.easy, 1: LV.mid, 2: LV.hard, 9: LV.sim };
  function lvOf(lv) {
    if (typeof lv !== 'number' || !BY_ID[lv]) throw new TypeError('TOSS.bot: lv ต้องเป็นตัวเลข 0/1/2');
    return BY_ID[lv];
  }
  function rngOf(rnd, state) {
    if (rnd && typeof rnd.f === 'function' && typeof rnd.gauss === 'function') return rnd;
    if (typeof rnd === 'function') {
      return { f: rnd, gauss: function () { return (rnd() + rnd() + rnd() + rnd() - 2) * 1.7320508075688772; } };
    }
    if (rnd == null) return new T.Rng((T.seedOf(state.seed) ^ Math.imul(state.shots + 1, 0x9E3779B1)) >>> 0);
    return new T.Rng(rnd);
  }

  // ===== ตารางแรง→ระยะ (ลานเรียบ ไม่มีหิน · ช็อตตรง) ต่อระยะเส้น =====
  var CAL = {}, CAL_N = 81;   // p = 0.15 … 0.95
  function calP(i) { return 0.15 + 0.8 * i / (CAL_N - 1); }
  function calKey(st) { return String(st.cfg.dist); }
  function calStep(st, budget) { // คืนจำนวนที่ทำ
    var key = calKey(st), c = CAL[key];
    if (!c) c = CAL[key] = { i: 0, z: [], rolled: [], dead: [] };
    var n = 0;
    while (c.i < CAL_N && n < budget) {
      var r = T._simOn(st, { pi: 0, dx: 0, dz: -1, power: T.power22(calP(c.i)), rel: 0 }, true);
      c.z.push(r.z); c.rolled.push(r.rolled); c.dead.push(!!r.dead); c.i++; n++;
    }
    return n;
  }
  function calDone(st) { var c = CAL[calKey(st)]; return !!c && c.i >= CAL_N; }
  // แรงที่ทำให้ฝาหยุดที่ระยะ range (ม. จากจุดยืน) — เลือกจากจุดที่ไม่กลิ้ง/ไม่ออก แล้วประมาณเชิงเส้น
  function powerFor(st, range) {
    var c = CAL[calKey(st)], best = -1, be = 1e9, i;
    for (i = 0; i < CAL_N; i++) {
      if (c.rolled[i] || c.dead[i]) continue;
      var e = -c.z[i] - range; if (e < 0) e = -e;
      if (e < be) { be = e; best = i; }
    }
    if (best < 0) return 0.5;
    var p = calP(best), r0 = -c.z[best];
    var j = r0 < range ? best + 1 : best - 1;
    if (j >= 0 && j < CAL_N && !c.rolled[j] && !c.dead[j]) {
      var r1 = -c.z[j];
      if ((r1 - range) * (r0 - range) <= 0 && r1 !== r0) p = p + (calP(j) - p) * (range - r0) / (r1 - r0);
    }
    return p;
  }

  function rot(dx, dz, ang) { // หมุนเวกเตอร์ (dx,dz) ด้วยมุม ang (เรเดียน · Cayley)
    var t = ang * 0.5, d = 1 / (1 + t * t), c = (1 - t * t) * d, s = 2 * t * d;
    return [dx * c - dz * s, dx * s + dz * c];
  }
  function noisy(L, rng, pi, dx, dz, p01) {
    var p = p01 * (1 + L.sp * rng.gauss());
    if (p < 0.02) p = 0.02; if (p > 1) p = 1;
    var v = rot(dx, dz, L.sd * DEG * rng.gauss());
    var l = Math.sqrt(v[0] * v[0] + v[1] * v[1]);
    var rel = Math.round(L.sr * rng.gauss()); if (rel > 1000) rel = 1000; if (rel < -1000) rel = -1000;
    return { pi: pi, dx: Math.round(v[0] / l * 1e6) / 1e6, dz: Math.round(v[1] / l * 1e6) / 1e6, power: T.power22(p), rel: rel };
  }
  // ฝาคู่แข่งที่นำอยู่ (ใกล้เส้นสุดที่ยังไม่ตาย)
  function leader(st, me) {
    var rk = T.rankCaps(st.caps, st.cfg).list;
    for (var i = 0; i < rk.length; i++) if (!rk[i].dead && rk[i].p !== me) return rk[i];
    return null;
  }
  function aimAt(x, z) { var dz = z - 0, l = Math.sqrt(x * x + dz * dz); return [x / l, dz / l, l]; }

  // ประเมินผลช็อต (ยิ่งน้อยยิ่งดี · เมตร): ระยะเรา − ระยะคู่แข่งที่ดีที่สุด
  function value(st, res, me) {
    var rk = T.rankCaps(res.caps, st.cfg).list, my = 2.0, op = 2.0;
    for (var i = 0; i < rk.length; i++) {
      var e = rk[i], d = e.dead ? 2.0 : (e.d < -0.03 ? -0.03 : e.d);
      if (d > 2.0) d = 2.0;
      if (e.p === me) my = d; else if (d < op) op = d;
    }
    return my - op + 0.25 * my;   // ชนะให้ขาด + ยังอยากใกล้เส้นเอง
  }

  function botPlan(state, lv, rnd) {
    var L = lvOf(lv), rng = rngOf(rnd, state), me = T.current(state);
    var plan = { shot: null, sims: 0, lv: L.id, name: L.name, why: '', done: false };
    var cands = null, vals = [], ci = 0, kind = [];
    function decideSimple() {
      var range = state.cfg.dist, dx = 0, dz = -1, why = 'line';
      var ld = L.knock > 0 && state.cfg.knock ? leader(state, me) : null;
      if (ld && ld.d < L.knockD && rng.f() < L.knock) {
        var a = aimAt(ld.x, ld.z); dx = a[0]; dz = a[1]; range = a[2] + 0.25; why = 'knock';
      }
      var p = powerFor(state, range);
      plan.why = why;
      plan.shot = noisy(L, rng, me, dx, dz, p);
    }
    function buildCands() {
      var p0 = powerFor(state, state.cfg.dist), i, n = L.look;
      cands = [];
      var ld = state.cfg.knock ? leader(state, me) : null, nk = 0;
      if (ld && ld.d < L.knockD) {
        var a = aimAt(ld.x, ld.z), pk = powerFor(state, a[2] + 0.25);
        nk = 8;
        for (i = 0; i < nk; i++) { cands.push({ dx: a[0], dz: a[1], p: pk + (i - 3.5) * 0.012 }); kind.push(1); }
      }
      var nl = n - nk;
      for (i = 0; i < nl; i++) { cands.push({ dx: 0, dz: -1, p: p0 + (i - (nl - 1) / 2) * (0.14 / (nl - 1)) }); kind.push(0); }
    }
    function pick() {
      var best = -1, bv = 1e9, i;
      for (i = 0; i < cands.length; i++) {
        // ทนคลาด: เฉลี่ยกับเพื่อนบ้านในกลุ่มเดียวกัน (ชุดแรงเรียงกัน)
        var v = vals[i] * 2, w = 2;
        if (i > 0 && kind[i - 1] === kind[i]) { v += vals[i - 1]; w++; }
        if (i + 1 < cands.length && kind[i + 1] === kind[i]) { v += vals[i + 1]; w++; }
        v /= w;
        if (v < bv) { bv = v; best = i; }
      }
      var c = cands[best];
      plan.why = kind[best] ? 'knock' : 'look';
      plan.shot = noisy(L, rng, me, c.dx, c.dz, c.p < 0.02 ? 0.02 : c.p > 1 ? 1 : c.p);
    }
    plan.step = function (maxSims) {
      if (plan.done) return true;
      var budget = maxSims == null ? 1e9 : Math.max(1, maxSims | 0);
      if (me < 0) { plan.done = true; return true; }
      if (!calDone(state)) { var n = calStep(state, budget); plan.sims += n; budget -= n; if (!calDone(state) || budget <= 0) return false; }
      if (!L.look) { decideSimple(); plan.done = true; return true; }
      if (!cands) buildCands();
      while (ci < cands.length && budget > 0) {
        var c = cands[ci], p = c.p < 0.02 ? 0.02 : c.p > 1 ? 1 : c.p;
        var r = T.sim(state, { pi: me, dx: c.dx, dz: c.dz, power: T.power22(p), rel: 0 }, { path: false });
        vals.push(r.ok ? value(state, r, me) : 9);
        ci++; budget--; plan.sims++;
      }
      if (ci < cands.length) return false;
      pick(); plan.done = true; return true;
    };
    // คิดจนหมดเวลา ms (now = ฟังก์ชันเวลาของผู้เรียก เช่น performance.now) · คืน true เมื่อเสร็จ
    plan.stepMs = function (ms, now) {
      var t0 = now();
      while (!plan.step(1)) if (now() - t0 >= ms) return false;
      return true;
    };
    return plan;
  }
  function bot(state, lv, rnd) { var pl = botPlan(state, lv, rnd); pl.step(); return pl.shot; }
  // อุ่นตารางล่วงหน้า (เรียกตอนโหลดหน้า/รอผู้เล่น) — คืน true เมื่อพร้อม
  // อุ่นตารางของระยะเส้นนี้ (ทีละ maxSims) — คืน true เมื่อพร้อม
  function botWarm(state, maxSims) { if (!calDone(state)) calStep(state, maxSims == null ? 1e9 : maxSims); return calDone(state); }

  T.BOT_LV = LV;
  T.bot = bot;
  T.botLv = function (lv) { return lvOf(lv).plv; };   // เลเวลของที่นั่งบอท (ใส่ใน layout.lvs)
  T.botPlan = botPlan;
  T.botWarm = botWarm;
  T._powerFor = function (state, range) { botWarm(state); return powerFor(state, range); };
  return T;
});


/* ==== src/gen/net_toss.js ==== */
/* สร้างอัตโนมัติด้วย tools/gen_net.py — ห้ามแก้มือ (แก้ต้นฉบับเกมดีดแล้วสร้างใหม่)
   ต้นฉบับ: srccopy/online_build/online.js · net_guard.html · sha256 a657258b84e5 */
(function () {
  'use strict';
  var FB_CFG = {
    apiKey: "AIzaSyCHYFgrIcvWONHKt7DGqq2PBdLwxWftYCU",
    authDomain: "marble-gameball.firebaseapp.com",
    databaseURL: "https://marble-gameball-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "marble-gameball",
    storageBucket: "marble-gameball.firebasestorage.app",
    messagingSenderId: "595949959968",
    appId: "1:595949959968:web:80689a558f97afa69ef545",
    measurementId: "G-43TKM2MR5W"
  };

  // ---------- ตัวช่วย ----------
  function cleanName(s) {
    s = (s || '').trim().replace(/\s+/g, ' ');
    return s.slice(0, 16);
  }
  function validName(s) {
    if (!s || s.length < 2 || s.length > 16) return false;
    // อนุญาต ไทย/อังกฤษ/ตัวเลข/ช่องว่าง/ขีด
    return /^[฀-๿a-zA-Z0-9 _\-]+$/.test(s);
  }
  function lower(s) { return (s || '').toLowerCase(); }
  // v5.16c: ชื่อผู้ใช้ + รหัสผ่าน — Firebase ต้องใช้อีเมล → แปลงชื่อผู้ใช้ (ไทยได้) เป็นอีเมลภายในแบบคงที่ด้วย SHA-256 (ไม่ใช่อีเมลจริง ไม่มีการส่งเมล)
  function sha256Hex(str) {
    var u = unescape(encodeURIComponent(str)), b = [], i, j;
    for (i = 0; i < u.length; i++) b.push(u.charCodeAt(i));
    var K = [], H = [], n = 2, c = 0;
    function frac(x) { return ((x - Math.floor(x)) * 4294967296) | 0; }
    while (c < 64) { var p = true; for (j = 2; j * j <= n; j++) if (n % j === 0) { p = false; break; } if (p) { if (c < 8) H[c] = frac(Math.pow(n, 1 / 2)); K[c] = frac(Math.pow(n, 1 / 3)); c++; } n++; }
    var l = b.length * 8; b.push(0x80); while (b.length % 64 !== 56) b.push(0);
    for (i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (l >>> (i * 8)) & 255);
    var W = [];
    for (i = 0; i < b.length; i += 64) {
      for (j = 0; j < 64; j++) {
        if (j < 16) W[j] = (b[i + j * 4] << 24) | (b[i + j * 4 + 1] << 16) | (b[i + j * 4 + 2] << 8) | b[i + j * 4 + 3];
        else { var x = W[j - 15], y = W[j - 2]; W[j] = (((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3)) + W[j - 16] + (((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10)) + W[j - 7] | 0; }
      }
      var a = H[0], bb = H[1], cc = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (j = 0; j < 64; j++) {
        var t1 = h + (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) + ((e & f) ^ (~e & g)) + K[j] + W[j] | 0;
        var t2 = (((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) + ((a & bb) ^ (a & cc) ^ (bb & cc)) | 0;
        h = g; g = f; f = e; e = d + t1 | 0; d = cc; cc = bb; bb = a; a = t1 + t2 | 0;
      }
      H[0] = H[0] + a | 0; H[1] = H[1] + bb | 0; H[2] = H[2] + cc | 0; H[3] = H[3] + d | 0; H[4] = H[4] + e | 0; H[5] = H[5] + f | 0; H[6] = H[6] + g | 0; H[7] = H[7] + h | 0;
    }
    var s = ''; for (i = 0; i < 8; i++) s += ('00000000' + (H[i] >>> 0).toString(16)).slice(-8);
    return s;
  }
  // M3: 'dusk' (เย็น) เป็นภาพอย่างเดียว · rules ห้อง config.tod รับแค่ day|night → ส่ง day ไปก่อน (จนกว่าจะแก้ rules ให้รับ dusk)
  function todNet(t) { return t === 'night' ? 'night' : 'day'; }
  function rid() { return Math.random().toString(36).slice(2, 9); }
  // ---------- v5.23 รุ่นฟิสิกส์ของห้อง (ตัวชนของตกแต่งรอบลาน: เครื่องต่างรุ่นลูกชนของไม่เหมือนกัน → ห้ามเล่นด้วยกัน) ----------
  //  rules ปิดฟิลด์ใหม่ทั้งหมด → ใส่ป้ายรุ่นท้ายรหัสห้อง: "<push-key>-p2" (รูปแบบ ^[A-Za-z0-9_-]{1,64}$ เดิม) · ห้องไม่มีป้าย = รุ่น 1 (v5.22 ลงไป)
  //  เครื่องรุ่นนี้: สร้างห้องมีป้ายเท่านั้น · รับคำเชิญ/เข้าห้องเฉพาะป้ายตรงรุ่น · ตอบรับเขียน host:false (ฟิลด์เดิมที่ rules อนุญาต)
  //  → หัวห้องรู้ว่าสมาชิกที่ตอบรับแต่ไม่มีคีย์ host = เครื่องรุ่นเก่า (ห้องรุ่นใหม่ที่เครื่องเก่ากดรับ) → ไม่ให้เริ่มเกม
  //  v5.24 (M1-AC): รุ่นโปรโตคอลห้อง 3 — ข้ามตาแบบ deterministic (ช็อตข้ามตา + ts เวลาเซิร์ฟเวอร์) · present กลับมาหลังเน็ตหลุด (รอ 15 วิก่อนตัด)
  //   · post ต้องมี by · เกมจบเพราะคู่แข่งออก = ขึ้นหน้าผล — เครื่อง 5.23.x ตัดสินต่างจากนี้ → แยกห้องด้วยป้าย -p3 (เครื่องเก่าเห็นว่า "รุ่นใหม่กว่า ให้รีเฟรช")
  //  M3 (ราวตากผ้าลานดินมีตัวชน): รุ่น 4 — เครื่องรุ่น 3 ไม่มีตัวชนนี้ ผลช็อตที่ชนราวจะไม่ตรงกัน → แยกห้องด้วยป้าย -p4
  var PHYS_VER = 2, PHYS_TAG = '-t' + PHYS_VER + '-p99';   /* ทอยเส้น (gen_net.py): ห้อง <push-key>-t2-p99 · -p99 = rules บังคับ ts === now + มี ts (shots) */
  //  รหัสยาว 20 ตัวพอดี = push-key ล้วนของรุ่นเก่า (แม้บังเอิญลงท้าย -pN) · รุ่นนี้ = push-key + ป้าย (23 ตัว)
  //  CAREERS B8b: ห้อง "<push-key>-t<n>-p99" = เกมทอยเส้น (หน้าแยก ใช้ระบบห้อง/เชิญเดียวกัน · ป้าย -p99 ให้ rules บังคับ ts = เวลาเซิร์ฟเวอร์)
  //   ตรวจ -t ก่อน -p เสมอ → เกมดีดไม่เปิด ไม่รับคำเชิญ ไม่ตอบปฏิเสธแทน (คำเชิญค้างให้หน้าทอยเส้นรับ) · สงวน -p99 ไว้ให้ทอยเส้น (PHYS_VER ของเกมดีดห้ามถึง 99)
  function tossRoom(id) { return typeof id === 'string' && /^[A-Za-z0-9_-]{20}-t\d{1,3}(-p\d{1,3})?$/.test(id); }
  function physRoomVer(id) { var m = typeof id === 'string' && /^[A-Za-z0-9_-]{20}-t(\d{1,3})(-p\d{1,3})?$/.exec(id); return !m ? 0 : m[2] === '-p99' ? +m[1] : 0.5; }   /* ทอยเส้น: 0 = ห้องเกมดีด · 0.5 = ห้องทอยเส้นไม่มี -p99 (ไม่รับ) */
  function physRoomOk(id) { return physRoomVer(id) === PHYS_VER; }
  function physRoomMsg(id, who) {   /* ทอยเส้น (gen_net.py) */
    var n = String(who || '').slice(0, 16) || 'เพื่อน', v = physRoomVer(id);
    if (!v) return 'คำเชิญนี้เป็นเกมดีดลูกแก้ว — เปิดจากลานลูกแก้วในหมู่บ้าน';
    return v > PHYS_VER
      ? 'คำเชิญจาก ' + n + ' มาจากเกมทอยเส้นรุ่นใหม่กว่า — รีเฟรชหน้าเกมก่อน แล้วให้ ' + n + ' ชวนใหม่'
      : 'คำเชิญจาก ' + n + ' มาจากเกมทอยเส้นรุ่นเก่า — บอก ' + n + ' ให้รีเฟรชหน้าเกม แล้วชวนใหม่';
  }
  var THEME_IDS = ['rural', 'temple', 'school', 'grass', 'isan'];   // config.theme (เลข 1..) ของห้อง -p2 → ธีมเดียวกันทุกเครื่อง (ต่อท้ายเท่านั้น ห้ามสลับลำดับ)

  // ============================================================
  //  Net — ชั้นเชื่อม Firebase (ไม่ยุ่งกับ DOM)
  // ============================================================
  var Net = {
    cfg: FB_CFG,
    app: null, auth: null, db: null,
    uid: null, name: null,
    ready: false, offset: 0,
    roomId: null,
    _listeners: [],      // {ref, ev, fn} ไว้ถอด
    _presenceRef: null,

    // โหลดสคริปต์ gstatic แต่ละไฟล์ "ครั้งเดียว" (กัน app-compat โหลดซ้ำแล้ว app หาย)
    _scriptP: {},
    _loadScript: function (file) {
      var self = this;
      if (self._scriptP[file]) return self._scriptP[file];
      var base = 'https://www.gstatic.com/firebasejs/10.12.5/';
      self._scriptP[file] = new Promise(function (res, rej) {
        var s = document.createElement('script');
        s.src = base + file; s.async = false;
        s.onload = res;
        s.onerror = function () { self._scriptP[file] = null; rej(new Error('โหลดไม่ได้: ' + file)); };
        document.head.appendChild(s);
      });
      return self._scriptP[file];
    },
    _loadSeq: function (files) {
      var self = this;
      return files.reduce(function (p, f) { return p.then(function () { return self._loadScript(f); }); }, Promise.resolve());
    },
    // สร้าง/ผูก default app จากสถานะ firebase จริง (ไม่พึ่ง self.app ที่อาจค้างหลังโหลดซ้ำ)
    _ensureApp: function () {
      if (window.firebase && firebase.apps && firebase.apps.length) this.app = firebase.app();
      else this.app = firebase.initializeApp(this.cfg);
      return this.app;
    },

    // ===== v5.25 (M1-CS) ความปลอดภัยเด็ก: ตัวช่วยที่ add-on safety.html ใช้ร่วม =====
    // เรียก Cloud Function (ใช้ตัวเรียกของ coins.html ถ้ามี) · ไม่มีฟังก์ชันบนเซิร์ฟเวอร์ (Functions รุ่นเก่า) = reject → ทางเดิม
    callFn: function (name, data) {
      var C = window.marbleCoins;
      if (C && typeof C.call === 'function') return C.call(name, data || {});
      var self = this;
      return self._loadScript('firebase-functions-compat.js').then(function () {
        return firebase.app().functions('asia-southeast1').httpsCallable(name, { timeout: 15000 })(data || {});
      }).then(function (r) { return r && r.data; });
    },
    // ช่วงอายุที่จำในเครื่อง (ค่าจริงอยู่ที่เซิร์ฟเวอร์ ageBand/{uid}) · ยังไม่ตอบ = 'unknown' = ถือเป็นเด็ก
    //  รอบ 3 (ร2-ต1): marble.ab = {b, t, uid} ผูกกับบัญชีที่ตอบ — ค่าที่จำไว้ของบัญชีอื่น (เครื่องใช้ร่วมกันในบ้าน) = 'unknown' (ต้องถามบัญชีนี้ใหม่)
    band: function () {
      try {
        var v = JSON.parse(localStorage.getItem('marble.ab') || 'null');
        if (v && /^(u13|t13_19|a20)$/.test(v.b)) { var cu = this.curUid(); if (v.uid && cu && v.uid !== cu) return 'unknown'; return v.b; }
      } catch (e) { }
      return 'unknown';
    },
    curUid: function () { try { var u = this.auth && this.auth.currentUser; return (u && u.uid) || this.uid || null; } catch (e) { return this.uid || null; } },
    isChild: function () { if (this.ageOff()) return false; var b = this.band(); return b !== 't13_19' && b !== 'a20'; },
    // AGEOFF (5.28.2): สวิตช์ config/safety/ageOff (เจ้าของ 5 ธ.ค.: ยังไม่เปิดเงินจริง → ปิดการถามอายุ) — safety.html อ่านแล้วจำใน marble.ageOff='1'
    //   เปิด = ไม่มีใครเป็นเด็ก (สถานะออนไลน์ · สติกเกอร์แซว ฯลฯ) · band() ยังคืนค่าจริงที่ตอบไว้ · Analytics (anOk) ไม่ใช้สวิตช์นี้ (ยังเริ่มเฉพาะคนที่ตอบอายุแล้วและไม่ใช่เด็ก)
    ageOff: function () { try { return localStorage.getItem('marble.ageOff') === '1'; } catch (e) { return false; } },
    // ผู้เล่นที่เราบล็อก (สำเนาในเครื่องจากเซิร์ฟเวอร์) → ซ่อนคำเชิญ/สติกเกอร์
    isBlocked: function (uid) {
      try { var a = JSON.parse(localStorage.getItem('marble.blk') || '[]'); return Array.isArray(a) && a.indexOf(uid) >= 0; } catch (e) { return false; }
    },
    hideStatus: function () { try { return localStorage.getItem('marble.hideSt') === '1'; } catch (e) { return false; } },
    // presence/{uid} = {s} (rules v525: เพื่อนเท่านั้นอ่านได้ · เด็กเขียนไม่ได้) — rules เดิมไม่มี path นี้ = ข้ามเงียบๆ
    _presenceSet: function (st) {
      var self = this;
      if (!self.db || !self.uid || !self.name) return;
      var pref = self.db.ref('presence/' + self.uid);
      try {
        if (self.isChild() || self.hideStatus()) { pref.remove().catch(function () { }); return; }
        pref.onDisconnect().set({ s: 'offline' }).then(function () { return pref.set({ s: st }); }).catch(function () { });
      } catch (e) { }
    },

    // รอบ 4 (ผลตรวจ ร3-ค2): Analytics เฉพาะเมื่อรู้บัญชี (uid) แล้ว และช่วงอายุที่จำไว้เป็นของบัญชีนั้น (ผูก uid ตรง) และไม่ใช่เด็ก/ไม่ระบุ
    //   เครื่องใช้ร่วมกัน: ตอนเปิดเกมยังไม่รู้ uid = ไม่เริ่ม · รู้ทีหลังว่าเป็นบัญชีอื่น/เด็ก = หยุดเก็บ
    anOk: function () {
      try { var v = JSON.parse(localStorage.getItem('marble.ab') || 'null'), cu = this.curUid(); return !!(v && (v.b === 't13_19' || v.b === 'a20') && v.uid && cu && v.uid === cu); } catch (e) { return false; }
    },
    anCheck: function () {
      var self = this;
      try {
        if (self.anOk()) { if (!self._anDone) self.initAnalytics(); else if (window.firebase && firebase.analytics) firebase.analytics().setAnalyticsCollectionEnabled(true); }
        else if (self._anDone && window.firebase && firebase.analytics) firebase.analytics().setAnalyticsCollectionEnabled(false);
      } catch (e) { }
    },
    // นับทุกการเปิดเกม (ออฟไลน์ + ออนไลน์) ผ่าน Firebase Analytics — ฟรี ไม่กินโควตา connection
    initAnalytics: function () {
      var self = this;
      if (self._anDone) return; self._anDone = true;
      self._loadSeq(['firebase-app-compat.js', 'firebase-analytics-compat.js']).then(function () {
        try {
          if (!window.firebase || !firebase.analytics) return;
          self._ensureApp();
          firebase.analytics().logEvent('app_open');   // นับการเปิดเกม 1 ครั้ง
        } catch (e) { }
      }).catch(function () { });
    },

    // โหลด SDK แล้ว init + ล็อกอิน anonymous
    // รองรับการเข้าออนไลน์ซ้ำหลังเคยกดปิด (goOffline) — ต้อง goOnline ปลุก connection
    online: function () {
      var self = this;
      return self._loadSDK().then(function () {
        self._ensureApp();
        self.auth = firebase.auth();
        // ต้นตอ "ต่อDB:✗ ค้างถาวร": SDK ตั้งธง firebase:previous_websocket_failure ใน localStorage ทุกครั้งที่เปิด WebSocket
        // และลบออกเมื่อการเชื่อมต่อ "สุขภาพดี" เท่านั้น — ถ้ารีโหลด/เน็ตสะดุดก่อนนั้น ธงค้าง → รอบหน้า SDK เริ่มด้วย long-polling
        // (โหลด <script> จาก firebasedatabase.app) ซึ่งเคยโดน CSP บล็อก → ต่อไม่ได้จนกว่าจะล้าง localStorage
        // แก้: ล้างธงก่อนสร้าง database() ให้เริ่มด้วย WebSocket ทุกครั้ง (CSP ก็เปิด long-polling เป็นทางสำรองแล้ว)
        try { if (!self.db && localStorage.getItem('marble.forceLP') !== '1') localStorage.removeItem('firebase:previous_websocket_failure'); } catch (e) { }
        // โหมดทนทาน: บังคับ long-polling แทน WebSocket (เผื่อเครือข่าย/พร็อกซีบล็อก WS) — ต้องเรียกก่อน database()
        try {
          if (!self.db && localStorage.getItem('marble.forceLP') === '1' &&
              firebase.database.INTERNAL && firebase.database.INTERNAL.forceLongPolling) {
            firebase.database.INTERNAL.forceLongPolling();
          }
        } catch (e) { }
        self.db = firebase.database();
        try { self.db.goOnline(); } catch (e) { }   // สำคัญ: ปลุก connection หลังเคยปิด
        if (!self._offsetBound) {
          self._offsetBound = true;
          self.db.ref('.info/serverTimeOffset').on('value', function (s) { self.offset = s.val() || 0; self._offsetKnown = true; });
        }
        // ติดตามสถานะต่อฐานข้อมูลจริง (ไม่บล็อก) — ใช้เลือกข้อความ error
        if (!self._connBound) {
          self._connBound = true;
          self.db.ref('.info/connected').on('value', function (s) {
            self.connected = (s.val() === true);
            if (self.connected) self._everConnected = true;
            // v5.24 (M1-AC V-01) ต่อเน็ตใหม่ระหว่างอยู่ในห้อง → ตั้ง onDisconnect + present:true ใหม่ (เดิมตั้งครั้งเดียว เน็ตหลุดแป๊บเดียว = ถูกตัดถาวร)
            if (self.connected && self.roomId && self._roomPresent === self.roomId) { try { self.markPresentInRoom(self.roomId); } catch (e) { } }
          });
        }
        // v5.16b: รอ SDK กู้เซสชันที่บันทึกไว้ก่อน — ถ้าเช็ก currentUser ทันที (ยังว่าง) แล้วเรียก signInAnonymously()
        // SDK จะสร้างบัญชีนิรนามใหม่ "ทับ" บัญชี Google ที่ผูกไว้ทุกครั้งที่รีโหลด (อาการ: ผูกแล้วแต่ไม่จำการเข้าบัญชี)
        return self._authReady().then(function () {
          var cu = self.auth.currentUser;
          if (cu) { self.uid = cu.uid; self.ready = true; self._scheduleCleanup(); return self.uid; }
          if (!self._anonP) {
            self._anonP = self.auth.signInAnonymously().then(function (c) { self._anonP = null; return c; }, function (e) { self._anonP = null; throw e; });
          }
          return self._anonP.then(function (cred) {
            self.uid = (cred && cred.user && cred.user.uid) || (self.auth.currentUser && self.auth.currentUser.uid);
            self.ready = true; self._scheduleCleanup();
            return self.uid;
          });
        });
      });
    },

    // รอ callback แรกของ onAuthStateChanged (= SDK อ่านเซสชันจาก IndexedDB เสร็จ) + กระจายอีเวนต์ marble:auth ทุกครั้งที่สถานะเปลี่ยน
    _authReady: function () {
      var self = this, a = self.auth;
      if (self._authReadyP && self._authReadyFor === a) return self._authReadyP;
      self._authReadyFor = a;
      self._authReadyP = new Promise(function (res) {
        if (!a || typeof a.onAuthStateChanged !== 'function') return res();
        var first = true;
        var t = setTimeout(function () { if (first) { first = false; self._log('authReady timeout'); res(); } }, 12000);
        try {
          a.onAuthStateChanged(function (u) {
            if (first) { first = false; clearTimeout(t); res(); }
            try { document.dispatchEvent(new CustomEvent('marble:auth', { detail: { linked: !!(u && u.isAnonymous === false) } })); } catch (e) { }
          });
        } catch (e) { first = false; clearTimeout(t); res(); }
      });
      return self._authReadyP;
    },

    _loadSDK: function () {
      return this._loadSeq(['firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-database-compat.js']);
    },

    now: function () { return Date.now() + this.offset; },

    _track: function (ref, ev, fn, rid) { this._listeners.push({ ref: ref, ev: ev, fn: fn, rid: rid || null }); return fn; },
    // v5.19: ถอด listener ตัวเดียว (ที่ได้จาก watch*) — ให้เกมผูก/ถอดตัวฟังช็อตของแต่ละห้องเองได้
    _untrack: function (fn) {
      if (!fn) return;
      this._listeners = this._listeners.filter(function (l) {
        if (l.fn !== fn) return true;
        try { l.ref.off(l.ev, l.fn); } catch (e) { }
        return false;
      });
    },

    // จองชื่อไม่ซ้ำด้วย transaction
    // กุญแจเครื่อง (คงที่ใน localStorage) — ใช้ยืนยันสิทธิ์ชื่อข้ามบัญชี (กรณีบัญชีใหม่)
    _ensureKey: function () {
      if (this.key) return this.key;
      var k = ''; try { k = localStorage.getItem('marble.playerKey') || ''; } catch (e) { }
      if (!k) { k = 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); try { localStorage.setItem('marble.playerKey', k); } catch (e) { } }
      this.key = k; return k;
    },
    // v5.17: กุญแจลับของชื่อ — เก็บที่ nameKeys/{ชื่อ} (rules อ่านไม่ได้) แทน names/{ชื่อ}.key ที่ใครก็อ่านได้
    //  แยกจาก playerKey เดิม (ค่าเดิมเคยเปิดเผยใน names แล้ว ใช้ต่อไม่ปลอดภัย)
    _ensureSecret: function () {
      if (this._secret) return this._secret;
      var s = ''; try { s = localStorage.getItem('marble.nameSecret') || ''; } catch (e) { }
      if (!/^[0-9a-f]{32}$/.test(s)) {
        var a = new Uint8Array(16);
        try { crypto.getRandomValues(a); } catch (e) { for (var i = 0; i < 16; i++) a[i] = Math.floor(Math.random() * 256); }
        s = ''; for (var j = 0; j < 16; j++) s += (a[j] < 16 ? '0' : '') + a[j].toString(16);
        try { localStorage.setItem('marble.nameSecret', s); } catch (e) { }
      }
      this._secret = s; return s;
    },
    _nkOk: function () { try { return localStorage.getItem('marble.nk') === '1'; } catch (e) { return false; } },
    // หลังได้ชื่อ: เขียนกุญแจลับ แล้วถอด key สาธารณะออกจาก names — rules ยังไม่รองรับ (ยังไม่ publish) = คง key เดิมไว้
    _syncNameKey: function (nl, snapVal) {
      var self = this, nameRef = self.db.ref('names/' + nl);
      return self.db.ref('nameKeys/' + nl).set({ k: self._ensureSecret() }).then(function () {
        try { localStorage.setItem('marble.nk', '1'); } catch (e) { }
        if (snapVal && snapVal.key) return nameRef.child('key').remove();
      }).catch(function (e) {
        self._log('nameKeys: ' + ((e && (e.code || e.message)) || e));
        try { localStorage.removeItem('marble.nk'); } catch (x) { }
        if (snapVal && !snapVal.key) return nameRef.child('key').set(self._ensureKey()).catch(function () { });   // คืน key เดิมไว้ให้กู้ชื่อได้
      });
    },
    // v5.16: ชื่อที่เจ้าของไม่ได้เข้าเล่นเกิน 30 วัน (และไม่มีเหรียญค้าง) = ปล่อยให้คนอื่นตั้งได้
    INACTIVE_MS: 30 * 86400000,
    _staleOwnerOf: function (nl) {
      var self = this;
      return self.db.ref('names/' + nl).once('value').then(function (s) {
        var cur = s.val();
        if (!cur || typeof cur.uid !== 'string' || cur.uid === self.uid) return null;
        return self.db.ref('users').orderByChild('nameLower').equalTo(nl).limitToFirst(5).once('value').then(function (q) {
          var ls = null;
          q.forEach(function (c) { if (c.key === cur.uid) { var v = c.val() || {}; ls = v.lastSeen; } });
          return (typeof ls === 'number' && self.now() - ls > self.INACTIVE_MS) ? cur.uid : null;
        }, function () { return cur.uid; });   // v5.25 rules v525 ปิด query users (G1) → ลองรับช่วงแล้วให้ rules ตัดสินว่าเงียบเกิน 30 วันจริงไหม
      }).catch(function () { return null; });
    },
    // v5.23.4: เปิดจากลิงก์ย้ายเบราว์เซอร์ (?mvt=) → รอแลกกุญแจลับของชื่อก่อน (ไม่เกิน 8 วิ) ไม่งั้น _ensureSecret สร้างกุญแจใหม่ทับ
    registerName: function (name) {
      var self = this, w = window.__mvRedeem;
      if (!w) return self._registerName(name);
      return Promise.race([Promise.resolve(w).catch(function () { }), new Promise(function (r) { setTimeout(r, 8000); })]).then(function () {
        window.__mvRedeem = null; self._secret = null;
        return self._registerName(name);
      });
    },
    // v5.25 (M1-CS) ตัวกรองชื่อที่เซิร์ฟเวอร์: ชื่อที่ยังไม่ใช่ของเรา → checkName (เขียน nameOk ที่ rules v525 ต้องใช้)
    //  ไม่ผ่าน = { ok:false, reason:'bad'|'rate' } · Functions ยังไม่ขึ้น/เน็ตช้า (8 วิ) = ข้าม (rules เดิมไม่ต้องใช้ nameOk)
    _nameCheck: function (name, nl) {
      var self = this;
      return self.db.ref('names/' + nl).once('value').then(function (s) { var v = s.val(); return !!(v && v.uid === self.uid); }, function () { return false; }).then(function (mine) {
        if (mine) return null;
        var p = self.callFn('checkName', { name: name }).then(function (r) { return r || null; }, function () { return null; });
        return Promise.race([p, new Promise(function (res) { setTimeout(function () { res(null); }, 8000); })]);
      }).then(function (r) {
        if (r && r.ok === false) return { ok: false, reason: r.why === 'rate' ? 'rate' : 'bad' };
        return null;
      });
    },
    _registerName: function (name) {
      var self = this;
      return self._nameCheck(name, lower(name)).then(function (bad) { self._lastNameReason = bad ? bad.reason : null; return bad || self._registerName2(name); });
    },
    _registerName2: function (name) {
      var self = this, nl = lower(name), key = self._ensureKey();
      var nameRef = self.db.ref('names/' + nl);
      var canG = false;   // ธง g (ชื่อของบัญชีที่ล็อกอินกู้คืนได้) — ใส่เฉพาะเมื่อ token ผ่านเงื่อนไขของ rules จริง ไม่งั้นทั้งรายการถูกปฏิเสธ
      var nkOk = self._nkOk();   // v5.17: เคยเขียน nameKeys สำเร็จ = ไม่ต้องเขียน key สาธารณะลง names อีก
      function claim(staleUid, viaSecret) {
        return nameRef.transaction(function (cur) {
          function rec(c, k) { var o = { uid: self.uid, name: name, createdAt: c }; if (!nkOk || k) o.key = key; if (canG) o.g = true; return o; }
          if (cur && cur.uid === self.uid && cur.g && !canG) return;   // ชื่อเราที่ล็อกไว้แล้ว แต่ token รอบนี้ยังไม่ยืนยัน → ไม่แตะ (ถือว่าเป็นของเรา)
          if (cur === null) return rec(firebase.database.ServerValue.TIMESTAMP);
          // เป็นของเรา (uid เดิม) หรือกุญแจเครื่องตรงกัน (บัญชีใหม่แต่เครื่องเดิม · ชื่อของบัญชี Google ใช้กุญแจไม่ได้) → เคลมชื่อคืน
          //  กุญแจลับ (nameKeys) rules เป็นคนเทียบ · key เดิมในชื่อ = ทางเก่า (ใช้ได้เฉพาะชื่อที่ยังไม่ย้ายไป nameKeys)
          if (cur.uid === self.uid || (!cur.g && viaSecret)) return rec(cur.createdAt || firebase.database.ServerValue.TIMESTAMP);
          if (!cur.g && cur.key && cur.key === key) return rec(cur.createdAt || firebase.database.ServerValue.TIMESTAMP, true);   // ทางเก่า: rules ต้องเห็น key เดิมใน newData
          // เจ้าของเดิมไม่ได้เข้าเล่นเกิน 30 วัน → รับช่วงชื่อ (ชื่อใหม่ของเรา)
          if (staleUid && cur.uid === staleUid) return rec(firebase.database.ServerValue.TIMESTAMP);
          return;                               // ชื่อของคนอื่น → ยกเลิก
        });
      }
      function mine(r) { var v = r && r.snapshot && r.snapshot.val(); return !!(v && v.uid === self.uid); }
      // ชื่อชน → ลองกู้ด้วยกุญแจลับ: เขียนคำขอ nameClaims/{ชื่อ}/{uid เรา} แล้วให้ rules เทียบกับ nameKeys (เราอ่านกุญแจจริงไม่ได้)
      function bySecret(r) {
        var pv = (r && r.snapshot) ? Promise.resolve(r.snapshot.val()) : nameRef.once('value').then(function (s) { return s.val(); }, function () { return null; });
        return pv.then(function (v) {
          if (!v || v.g || typeof v.uid !== 'string' || v.uid === self.uid) return r;
          var cref = self.db.ref('nameClaims/' + nl + '/' + self.uid);
          return cref.set(self._ensureSecret()).then(function () {
            return claim(null, true).catch(function () { return r; });
          }, function () { return r; }).then(function (r2) {
            cref.remove().catch(function () { });
            return r2;
          });
        });
      }
      var firstErr = null;
      return self._canG().then(function (c) { canG = c; return claim(null, false); }).catch(function (e) {
        var msg = String((e && (e.code || e.message)) || e);
        self._log('จองชื่อไม่สำเร็จ: ' + msg);
        if (!/permission/i.test(msg)) throw e;          // เน็ต/อื่นๆ = พังจริง
        firstErr = e; return { committed: false, snapshot: null };   // rules ปฏิเสธ (เช่น key เดิมใช้ไม่ได้แล้ว) → ลองทางกุญแจลับต่อ
      }).then(function (r) {
        return mine(r) ? r : bySecret(r);
      }).then(function (r) {
        if (mine(r)) return { committed: true, snapshot: r.snapshot };
        // ชื่อไม่ว่าง → ดูว่าเจ้าของหายไปนานเกิน 30 วันไหม (อ่านเพิ่มเฉพาะกรณีชื่อชน)
        return self._staleOwnerOf(nl).then(function (staleUid) { return staleUid ? claim(staleUid, false).catch(function () { return r; }) : r; });
      }).then(function (r) {
        if (!r.committed && !mine(r)) { if (firstErr && !r.snapshot) throw firstErr; return { ok: false, reason: 'taken' }; }
        var v = r.snapshot.val();
        if (v && v.uid !== self.uid) return { ok: false, reason: 'taken' };
        self._syncNameKey(nl, v);   // ไม่ต้องรอ — พลาดแล้ว key เดิมยังอยู่
        self.name = name;
        try { localStorage.setItem('marble.online.name', name); } catch (e) { }
        return self.db.ref('users/' + self.uid).update({
          name: name, nameLower: nl, status: 'online',
          lastSeen: firebase.database.ServerValue.TIMESTAMP, roomId: null
        }).then(function () { try { self._armPresence(); } catch (e) { } return { ok: true, name: name }; });
      });
    },

    // presence: ตั้งสถานะ + onDisconnect ให้เป็น offline เมื่อหลุด
    // ตั้งสถานะออนไลน์ + onDisconnect ของ "uid ปัจจุบัน" — ทำได้เมื่อมีชื่อแล้วเท่านั้น
    // (rules: users/{uid} ต้องมี name → บัญชีใหม่ที่ยังไม่ตั้งชื่อเขียนสถานะไม่ได้ = PERMISSION_DENIED)
    _armPresence: function () {
      var self = this;
      if (!self.db || !self.uid || !self.name) return;
      var uref = self.db.ref('users/' + self.uid);   // อ้าง uid ล่าสุดเสมอ (หลัง recoverAuth uid เปลี่ยน)
      self._presenceRef = uref;
      uref.onDisconnect().update({ status: 'offline', lastSeen: firebase.database.ServerValue.TIMESTAMP, roomId: null }).then(function () {
        return uref.update({ status: self.roomId ? 'ingame' : 'online', lastSeen: firebase.database.ServerValue.TIMESTAMP });
      }).catch(function () { });
      self._presenceSet(self.roomId ? 'ingame' : 'online');   // v5.25 สถานะสำหรับเพื่อน (เด็ก/ซ่อนสถานะ = ไม่ประกาศ)
    },
    setupPresence: function () {
      var self = this;
      if (self._presenceBound) { self._armPresence(); return; }   // ผูก listener ครั้งเดียว (รอดข้าม goOffline/goOnline)
      self._presenceBound = true;
      self.db.ref('.info/connected').on('value', function (s) {
        if (s.val() === false) return;
        self._armPresence();
      });
    },

    setStatus: function (st) {
      if (!this.ready || !this.name) return;   // ยังไม่มีชื่อ = ยังไม่มีโหนด users ที่ผ่าน rules
      this.db.ref('users/' + this.uid).update({ status: st, lastSeen: firebase.database.ServerValue.TIMESTAMP, roomId: this.roomId || null })
        .catch(function () { });
      this._presenceSet(st);
    },

    // เขย่าการเชื่อมต่อ (แก้อาการ "เข้าไม่ได้ค้าง") — v5.24 (U1): ห้ามออกจากระบบ/ลบ IndexedDB ของ firebase auth ทุกชนิดบัญชี
    //  เดิมบัญชีนิรนามถูก signOut → เปิดใหม่ได้ uid ใหม่ เหรียญ/ของ/แรงค์ค้างที่ uid เก่า · ตอนนี้ uid เดิมเสมอ
    resetSession: function () {
      var self = this;
      try { if (self.db) { self.db.goOffline(); self.db.goOnline(); } } catch (e) { }
      return Promise.resolve();
    },
    // token รีเฟรชไม่ได้เพราะ "บัญชีไม่มีแล้วจริง" (ถูกลบ/ปิดฝั่งเซิร์ฟเวอร์) — เน็ตล่ม/ช้า ไม่นับ (ห้ามสร้างบัญชีใหม่ทับ)
    _authGone: function (e) {
      var c = String((e && (e.code || e.message)) || '');
      return /user-not-found|user-token-expired|invalid-user-token/.test(c);
    },

    // รอจนต่อฐานข้อมูลจริง (.info/connected=true) — แยก "auth ผ่าน" ออกจาก "ต่อ DB ได้"
    // ถ้า auth ผ่านแต่ตรงนี้ false = ชนลิมิต connection พร้อมกัน / เน็ตบล็อก wss (ไม่ใช่ quota auth)
    waitConnected: function (ms) {
      var self = this;
      return new Promise(function (res) {
        try {
          if (!self.db) return res(false);
          var ref = self.db.ref('.info/connected');
          if (ref.__lastVal === true) { }   // (ไม่มี cache — อ่านสดทุกครั้ง)
          var fin = false;
          var t = setTimeout(function () { if (fin) return; fin = true; try { ref.off('value', cb); } catch (e) { } res(false); }, ms || 9000);
          var cb = function (s) {
            if (fin) return;
            if (s.val() === true) { fin = true; clearTimeout(t); try { ref.off('value', cb); } catch (e) { } res(true); }
          };
          ref.on('value', cb);
        } catch (e) { res(false); }
      });
    },

    // ค้นหาผู้เล่นด้วยชื่อ (prefix)
    searchUsers: function (q) {
      var self = this, ql = lower(q);
      if (!ql) return Promise.resolve([]);
      // AGEOFF2 (5.28.3): สวิตช์ ageOff เปิด → ค้นผ่าน Functions (social find) · rules ปิดอ่าน users ของคนอื่นตั้งแต่ v5.25 (query ตรงถูกปฏิเสธ)
      if (self.ageOff()) return self.callFn('social', { op: 'find', q: q }).then(function (r) {
        return ((r && r.list) || []).filter(function (u) { return u && u.uid && u.uid !== self.uid && u.name; }).map(function (u) { return { uid: u.uid, name: u.name, status: u.st || 'offline' }; });
      });
      return self.db.ref('users').orderByChild('nameLower').startAt(ql).endAt(ql + '').limitToFirst(12).once('value').then(function (snap) {
        var out = [];
        snap.forEach(function (c) {
          var v = c.val();
          if (c.key !== self.uid && v && v.name) out.push({ uid: c.key, name: v.name, status: v.status || 'offline' });
        });
        return out;
      });
    },

    // สร้างห้อง + เขียนคำเชิญให้ทุกคน
    createRoom: function (invitees, config) {
      var self = this;
      var roomId = self.db.ref('rooms').push().key + PHYS_TAG;   // v5.23 ป้ายรุ่นฟิสิกส์ท้ายรหัสห้อง
      var roomRef = self.db.ref('rooms/' + roomId);
      var members = {};
      members[self.uid] = { name: self.name, joined: true, present: true, host: true };
      invitees.forEach(function (u) { members[u.uid] = { name: u.name, joined: false, present: false }; });
      var kind = invitees.length > 1 ? 'group' : 'single';
      return roomRef.set({
        host: self.uid,
        status: 'waiting',
        kind: kind,
        config: config,
        createdAt: firebase.database.ServerValue.TIMESTAMP,
        members: members
      }).then(function () {
        self.roomId = roomId;
        self._rememberRoom(roomId);
        self.setStatus('ingame');
        var jobs = invitees.map(function (u) {
          return self.db.ref('invites/' + u.uid).push({
            fromUid: self.uid, fromName: self.name, roomId: roomId, kind: kind,
            createdAt: firebase.database.ServerValue.TIMESTAMP, status: 'pending'
          });
        });
        return Promise.all(jobs).then(function () { return roomId; });
      });
    },

    watchInvites: function (cb) {
      var self = this;
      var ref = self.db.ref('invites/' + self.uid).orderByChild('status').equalTo('pending');
      var fn = ref.on('child_added', function (snap) {
        // v5.16: คำเชิญค้าง pending นานเกิน 2 ชม. = ห้องเลิกไปแล้ว ไม่โชว์ (ตัวล้างจะลบทิ้งให้) · ใช้เมื่อรู้เวลาเซิร์ฟเวอร์แล้วเท่านั้น (นาฬิกาเครื่องเพี้ยนไม่ซ่อนคำเชิญใหม่)
        var v = snap.val();
        if (self._offsetKnown && v && typeof v.createdAt === 'number' && self.now() - v.createdAt > self.INV_PENDING_TTL) return;
        if (!v || !physRoomVer(v.roomId)) return;   /* ทอยเส้น: ข้ามคำเชิญเกมดีด */
        cb(snap.key, v);
      });
      this._track(ref, 'child_added', fn);
    },

    acceptInvite: function (inviteId, inv) {
      var self = this, roomId = inv.roomId;
      if (!physRoomOk(roomId)) { var er = new Error(physRoomMsg(roomId, inv.fromName)); er.code = 'PHYS_VER'; return Promise.reject(er); }   // v5.23 ห้องต่างรุ่น: ไม่ตอบรับ ไม่เข้าห้อง
      // v5.24 (M1-AC V-05) ห้องที่เริ่มไปแล้ว/ไม่มีแล้ว = ไม่รับ (เดิมเข้าแมตช์ที่เล่นไม่ได้) · V-12 ตั้ง roomId หลังเขียนสมาชิกสำเร็จเท่านั้น
      return self.db.ref('rooms/' + roomId + '/status').once('value').then(function (st) {
        var v = st && st.val();
        if (v !== 'waiting') { var e1 = new Error(v ? 'เกมเริ่มไปแล้ว' : 'ห้องนี้ปิดไปแล้ว'); e1.code = v ? 'STARTED' : 'GONE'; throw e1; }
        return self.db.ref('invites/' + self.uid + '/' + inviteId).update({ status: 'accepted' });
      }).then(function () {
        return self.db.ref('rooms/' + roomId + '/members/' + self.uid).update({ name: self.name, joined: true, present: true, host: false });   // host:false = ป้ายเครื่องรุ่นนี้
      }).then(function () {
        self.roomId = roomId;
        self.setStatus('ingame');
        return roomId;
      }, function (e) {
        if (self.roomId === roomId) { self.roomId = null; self.setStatus('online'); }
        throw e;
      });
    },

    // v5.25 (M1-CS) เข้าห้องจากรหัสห้อง: Functions ใส่ชื่อเราเป็นสมาชิก (joined:false) แล้ว → ตอบรับแบบเดียวกับคำเชิญ
    joinRoomById: function (roomId) {
      var self = this;
      if (!physRoomOk(roomId)) { var er = new Error(physRoomMsg(roomId, '')); er.code = 'PHYS_VER'; return Promise.reject(er); }
      return self.db.ref('rooms/' + roomId + '/members/' + self.uid).update({ name: self.name, joined: true, present: true, host: false }).then(function () {
        self.roomId = roomId;
        self.setStatus('ingame');
        return roomId;
      });
    },

    declineInvite: function (inviteId) {
      return this.db.ref('invites/' + this.uid + '/' + inviteId).update({ status: 'declined' });
    },

    watchRoom: function (roomId, cb) {
      var ref = this.db.ref('rooms/' + roomId);
      var fn = ref.on('value', function (snap) { cb(snap.val()); });
      this._track(ref, 'value', fn, roomId);
    },
    // v5.23 รายชื่อสมาชิกที่ตอบรับแล้วแต่เป็นเครื่องรุ่นเก่า (ไม่มีคีย์ host) — อ่านข้อมูลดิบ (ตัวกรองห้องแปลง host เป็น true/false ให้แล้ว แยกไม่ได้)
    oldPeers: function (members) {
      var out = [], self = this;
      Object.keys(members || {}).forEach(function (u) {
        var m = members[u];
        if (u !== self.uid && m && typeof m === 'object' && m.joined === true && !Object.prototype.hasOwnProperty.call(m, 'host')) out.push(String(m.name || 'เพื่อน').slice(0, 16));
      });
      return out;
    },
    watchOldPeers: function (roomId, cb) {
      var self = this, ref = this.db.ref('rooms/' + roomId + '/members');
      var fn = ref.on('value', function (snap) { cb(self.oldPeers(snap.val())); });
      this._track(ref, 'value', fn, roomId);
    },

    // presence ภายในห้อง: ออกจากห้องอัตโนมัติถ้าเน็ตหลุด
    markPresentInRoom: function (roomId) {
      var self = this;
      var mref = self.db.ref('rooms/' + roomId + '/members/' + self.uid);
      self._roomPresent = roomId;                      // v5.24 จำห้องที่ต้องคง present (ต่อเน็ตใหม่ตั้งซ้ำ)
      self._presT = Date.now();
      try { mref.onDisconnect().update({ present: false }); } catch (e) { }
      try { var pr = mref.update({ present: true }); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { }
    },

    startRoom: function (roomId, startAt) {
      return this.db.ref('rooms/' + roomId).update({ status: 'playing', startAt: startAt });
    },

    // v5.24 (ผลตรวจ ก1) จำ key ช็อตของเราที่เซิร์ฟเวอร์ยังไม่ยืนยัน: ระหว่างนั้น ts ในแคชเป็น "ค่าประมาณ" (เวลาเครื่อง + offset) ไม่ใช่เวลาที่เซิร์ฟเวอร์บันทึกจริง
    _pendShots: {},
    sendShot: function (roomId, shot) {
      var self = this, r = this.db.ref('rooms/' + roomId + '/shots').push(shot), k = r && r.key;
      if (k) {
        self._pendShots[k] = 1;
        var done = function () { delete self._pendShots[k]; try { if (window.game && game._roomId === roomId) setTimeout(function () { game._reconcileShots(); }, 0); } catch (e) { } };
        try { r.then(done, done); } catch (e) { delete self._pendShots[k]; }
      }
      return r;
    },
    watchShots: function (roomId, cb) {
      var ref = this.db.ref('rooms/' + roomId + '/shots');
      var fn = ref.on('child_added', function (snap) { cb(snap.key, snap.val()); });
      return this._track(ref, 'child_added', fn, roomId);
    },
    sendPost: function (roomId, seq, post) {
      return this.db.ref('rooms/' + roomId + '/post/' + seq).set(post);
    },
    watchPost: function (roomId, cb) {
      var ref = this.db.ref('rooms/' + roomId + '/post');
      var fn = ref.on('child_added', function (snap) { cb(snap.key, snap.val()); });
      // v5.24 (M1-AC V-06) ฟัง child_changed ด้วย: rules เดิมยอมให้คนอื่นเขียน post ก่อน แล้วคนดีดเขียนทับ (ค่าจริงมาเป็น child_changed)
      var fn2 = ref.on('child_changed', function (snap) { cb(snap.key, snap.val()); });
      this._track(ref, 'child_changed', fn2, roomId);
      return this._track(ref, 'child_added', fn, roomId);
    },
    // สติ๊กเกอร์: เขียนลง node ของตัวเอง (สมาชิกเขียน members/{uid} ได้ — ไม่ต้องแก้ rules)
    sendSticker: function (roomId, k, i) {
      return this.db.ref('rooms/' + roomId + '/members/' + this.uid + '/stk')
        .set({ k: k, i: i, ts: firebase.database.ServerValue.TIMESTAMP });
    },
    // ฟังสติ๊กเกอร์ของสมาชิกคนอื่น (child_changed ของ members)
    watchStickers: function (roomId, cb) {
      var self = this, seen = {};
      var ref = this.db.ref('rooms/' + roomId + '/members');
      var fn = ref.on('child_changed', function (snap) {
        var uid = snap.key; if (uid === self.uid) return;
        var m = snap.val() || {}, s = m.stk;
        if (!s || !s.ts) return;
        if (seen[uid] === s.ts) return; seen[uid] = s.ts;
        cb(uid, m.name || 'เพื่อน', s.k, s.i);
      });
      return this._track(ref, 'child_changed', fn, roomId);
    },

    leaveRoom: function () {
      var self = this;
      self._roomPresent = null;                         // v5.24 ไม่ต้องคง present แล้ว
      if (self.roomId) {
        var rid2 = self.roomId;
        try { self.db.ref('rooms/' + rid2 + '/members/' + self.uid).update({ present: false, joined: false }); } catch (e) { }
        self._dropRoomListeners(rid2);
      }
      self.roomId = null;
      self.setStatus('online');
    },

    // v5.16: ถอด listener ของห้องที่ออกแล้ว (ห้อง/ช็อต/post/สติ๊กเกอร์) — เดิมค้างสะสมทุกรอบแก้มือ
    _dropRoomListeners: function (rid) {
      if (!rid) return;
      this._listeners = this._listeners.filter(function (l) {
        if (l.rid !== rid) return true;
        try { l.ref.off(l.ev, l.fn); } catch (e) { }
        return false;
      });
    },

    // v5.16: ล้างของเก่าใน Firebase ที่เป็นของเราเอง (ไม่แตะของคนอื่น)
    //  - ห้องที่เราเป็นหัวห้อง อายุเกิน 2 ชม. (จำ id ไว้ในเครื่องตอนสร้าง) → ลบทั้งห้อง (ต้องใช้ rules ที่ให้หัวห้องลบห้องตัวเองได้ — ถ้ายังไม่ publish จะลบไม่ได้ ข้ามเงียบๆ)
    //  - คำเชิญในกล่องเรา: ตอบแล้ว (รับ/ไม่รับ) เกิน 10 นาที หรือค้าง pending เกิน 2 ชม. → ลบ (rules เดิมอนุญาตเจ้าของกล่องอยู่แล้ว)
    ROOM_TTL: 2 * 3600 * 1000, INV_DONE_TTL: 10 * 60 * 1000, INV_PENDING_TTL: 2 * 3600 * 1000,
    _myRooms: function (list) {
      try {
        if (list) { localStorage.setItem('marble.myRooms', JSON.stringify(list.slice(-40))); return list; }
        var a = JSON.parse(localStorage.getItem('marble.myRooms') || '[]');
        return Array.isArray(a) ? a.filter(function (x) { return x && typeof x.r === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(x.r) && typeof x.t === 'number'; }) : [];
      } catch (e) { return []; }
    },
    _rememberRoom: function (rid) {
      var a = this._myRooms().filter(function (x) { return x.r !== rid; });
      a.push({ r: rid, t: Date.now() }); this._myRooms(a);
    },
    cleanupOld: function () {
      var self = this;
      if (!self.db || !self.uid || !self.ready) return;
      var now = Date.now();
      // ห้องของเรา (ทีละไม่เกิน 10 ห้อง/รอบ)
      var keep = [], tries = 0;
      self._myRooms().forEach(function (x) {
        if (x.r === self.roomId || now - x.t < self.ROOM_TTL || tries >= 10) { keep.push(x); return; }
        if (now - x.t > 7 * 86400000) return;               // ลองมา 7 วันแล้วยังลบไม่ได้ (เช่น ห้องหายไปแล้ว) → เลิกจำ
        tries++; keep.push(x);
        self.db.ref('rooms/' + x.r).remove().then(function () {
          self._myRooms(self._myRooms().filter(function (y) { return y.r !== x.r; }));
        }).catch(function () { });
      });
      self._myRooms(keep);
      // คำเชิญเก่าในกล่องเรา (ต้องรู้เวลาเซิร์ฟเวอร์ก่อน กันนาฬิกาเครื่องเพี้ยนลบของใหม่)
      if (!self._offsetKnown) return;
      self.db.ref('invites/' + self.uid).once('value').then(function (snap) {
        var t = Date.now() + (self.offset || 0);
        snap.forEach(function (c) {
          var v = c.val() || {}, age = t - (typeof v.createdAt === 'number' ? v.createdAt : 0);
          var old = v.status === 'pending' ? age > self.INV_PENDING_TTL : age > self.INV_DONE_TTL;
          var shown = v.status === 'pending' && window.game && window.game._pendingInvites && window.game._pendingInvites[c.key];
          if (old && !shown) self.db.ref('invites/' + self.uid + '/' + c.key).remove().catch(function () { });   // คำเชิญที่ยังโชว์อยู่ในกระดิ่งตอนนี้ ไม่ลบ
        });
      }).catch(function () { });
    },
    _scheduleCleanup: function () {
      var self = this;
      if (self._cleanT) return;
      self._cleanT = setTimeout(function run() {               // รอ 20 วิหลังต่อติด (ไม่แย่งงานตอนเปิดเกม) แล้วทุก 30 นาที
        try { self.cleanupOld(); } catch (e) { }
        self._cleanT = setTimeout(run, 30 * 60 * 1000);
      }, 20000);
    },

    // ===== v5.16 เฟส B: บัญชี Google =====
    // ผูก = linkWithPopup บนบัญชีนิรนามเดิม → uid/ชื่อ/ของเดิมอยู่ครบ · บัญชี Google เคยผูกกับเกมแล้ว → สลับไปใช้บัญชีนั้น
    // (เจ้าของเลือก: ใช้ข้อมูลของบัญชี Google อย่างเดียว ไม่รวมกับข้อมูลที่เล่นแบบไม่ล็อกอินในเครื่องนี้)
    _log: function (m) { try { if (window.__marbleLog) window.__marbleLog('NET', m); } catch (e) { } },
    isLinked: function () { var u = this.auth && this.auth.currentUser; return !!(u && u.isAnonymous === false); },   // ของจริงเป็น boolean เสมอ (ตัวทดสอบที่ไม่มีค่า = นิรนาม)
    // ชนิดบัญชีที่ผูก: google / facebook / password (ชื่อผู้ใช้ + รหัสผ่าน)
    accountKind: function () {
      var u = this.auth && this.auth.currentUser; if (!u || !this.isLinked()) return '';
      var ids = (u.providerData || []).map(function (p) { return p && p.providerId; });
      if (ids.indexOf('google.com') >= 0) return 'google';
      if (ids.indexOf('facebook.com') >= 0) return 'facebook';
      if (ids.indexOf('password') >= 0) return 'password';
      return 'google';
    },
    googleEmail: function () {
      var u = this.auth && this.auth.currentUser; if (!u || !this.isLinked()) return '';
      if (this.accountKind() === 'password') return '';   // อีเมลภายใน ไม่ใช่ของผู้เล่น
      var e = u.email || ''; (u.providerData || []).forEach(function (p) { if (!e && p && p.email) e = p.email; });
      return e;
    },
    accountLabel: function () {
      var k = this.accountKind(), u = this.auth && this.auth.currentUser;
      if (k === 'password') { var l = ''; try { l = localStorage.getItem('marble.login') || ''; } catch (e) { } return l ? 'ชื่อผู้ใช้ ' + l : 'ชื่อผู้ใช้ + รหัสผ่าน'; }
      if (k === 'facebook') { var dn = ''; (u && u.providerData || []).forEach(function (p) { if (p && p.providerId === 'facebook.com' && p.displayName) dn = p.displayName; }); return dn || 'Facebook'; }
      return this.googleEmail();
    },
    // token ปัจจุบันผ่านเงื่อนไขธง g ของ rules ไหม (อีเมลยืนยันแล้ว หรือ ล็อกอินด้วย Google/Facebook/รหัสผ่าน)
    _canG: function () {
      var u = this.auth && this.auth.currentUser;
      if (!u || !this.isLinked()) return Promise.resolve(false);
      if (typeof u.getIdTokenResult !== 'function') return Promise.resolve(true);
      return u.getIdTokenResult().then(function (t) {
        var c = (t && t.claims) || {}, p = (t && t.signInProvider) || (c.firebase && c.firebase.sign_in_provider) || '';
        return c.email_verified === true || p === 'google.com' || p === 'facebook.com' || p === 'password';
      }).catch(function () { return false; });
    },
    _provider: function (kind) {
      var pv;
      if (kind === 'facebook') { pv = new firebase.auth.FacebookAuthProvider(); try { pv.setCustomParameters({ display: 'popup' }); } catch (e) { } }
      else { pv = new firebase.auth.GoogleAuthProvider(); try { pv.setCustomParameters({ prompt: 'select_account' }); } catch (e) { } }
      return pv;
    },
    // หลังผูกสำเร็จ: token ใหม่ (rules ใช้ตรวจธง g) → จองชื่อซ้ำให้ได้ธง g → สำรองแต้มทันที
    _afterLink: function () {
      var self = this, u = self.auth.currentUser;
      return Promise.resolve(u && u.getIdToken(true)).catch(function () { }).then(function () {
        if (self.name) return self.registerName(self.name).catch(function () { });
      }).then(function () {
        return self.ptsBackup(window.__ptsGet ? window.__ptsGet() : null).catch(function () { });
      });
    },
    // ผูก = linkWithPopup บนบัญชีนิรนามเดิม → uid/ชื่อ/ของเดิมอยู่ครบ · บัญชีเคยผูกกับเกมแล้ว → { mode:'exists' } ให้ถามก่อนสลับ
    linkProvider: function (kind) {
      var self = this, u = self.auth && self.auth.currentUser;
      if (!u) return Promise.reject({ code: 'auth/no-current-user' });
      var go = !self.isLinked() ? u.linkWithPopup(self._provider(kind)) : Promise.resolve({ user: u });
      return go.then(function () {
        return self._afterLink().then(function () { return { mode: 'linked', kind: kind, email: self.googleEmail() }; });
      }, function (e) {
        if (e && (e.code === 'auth/credential-already-in-use' || e.code === 'auth/email-already-in-use') && e.credential)
          return { mode: 'exists', kind: kind, cred: e.credential, email: e.email || '' };
        throw e;
      });
    },
    linkGoogle: function () { return this.linkProvider('google'); },
    // อีเมลภายในของชื่อผู้ใช้ (ตัวพิมพ์เล็ก/ใหญ่และช่องว่างหัวท้ายไม่มีผล)
    loginEmail: function (login) {
      var n = lower(String(login || '').replace(/\s+/g, ' ').trim());
      return 'u' + sha256Hex('marble:' + n).slice(0, 32) + '@marble-gameball.firebaseapp.com';
    },
    // ตั้งชื่อผู้ใช้ + รหัสผ่านให้บัญชีปัจจุบัน (นิรนาม → บัญชีถาวร uid เดิม)
    setPassword: function (login, pw) {
      var self = this, u = self.auth && self.auth.currentUser;
      if (!u) return Promise.reject({ code: 'auth/no-current-user' });
      if (self.isLinked()) return Promise.reject({ code: 'already-linked' });
      var cred = firebase.auth.EmailAuthProvider.credential(self.loginEmail(login), pw);
      return u.linkWithCredential(cred).then(function () {
        try { localStorage.setItem('marble.login', String(login).trim()); } catch (e) { }
        return self._afterLink().then(function () { return { mode: 'linked', kind: 'password' }; });
      }, function (e) {
        var c = e && e.code;
        if (c === 'auth/email-already-in-use' || c === 'auth/credential-already-in-use') throw { code: 'login-taken' };
        throw e;
      });
    },
    // ตรวจรหัสผ่านด้วยแอป Firebase ตัวที่สอง (ไม่แตะเซสชันหลัก) — ผิด = ไม่มีอะไรหาย
    _checkPassword: function (email, pw) {
      var self = this, app2;
      try { app2 = firebase.app('pwcheck'); } catch (e) { app2 = null; }
      try { if (!app2) app2 = firebase.initializeApp(self.cfg, 'pwcheck'); } catch (e) { return Promise.resolve('skip'); }
      if (!app2 || typeof app2.auth !== 'function') return Promise.resolve('skip');
      var a2 = app2.auth();
      var none = (firebase.auth.Auth && firebase.auth.Auth.Persistence && firebase.auth.Auth.Persistence.NONE) || 'none';
      return Promise.resolve(a2.setPersistence ? a2.setPersistence(none) : null).catch(function () { })
        .then(function () { return a2.signInWithEmailAndPassword(email, pw); })
        .then(function () { return Promise.resolve(a2.signOut()).catch(function () { }); });
    },
    // เข้าสู่ระบบด้วยชื่อผู้ใช้ + รหัสผ่าน (เครื่องใหม่/หลังออกจากระบบ) → ตรวจรหัสก่อน แล้วค่อยลบข้อมูลนิรนามในเครื่องและสลับ
    signInPassword: function (login, pw) {
      var self = this, email = self.loginEmail(login);
      return self._checkPassword(email, pw).then(function (chk) {
        // ตรวจล่วงหน้าไม่ได้ (สร้างแอปตัวที่สองไม่ได้) → ล็อกอินก่อน ไม่ลบข้อมูลนิรนาม (รหัสผิด = ไม่เสียอะไร)
        return self.switchTo(firebase.auth.EmailAuthProvider.credential(email, pw), chk === 'skip');
      }).then(function (r) { try { localStorage.setItem('marble.login', String(login).trim()); } catch (e) { } r.kind = 'password'; return r; });
    },
    // สลับไปบัญชีที่เคยผูกแล้ว: ลบข้อมูลบัญชีนิรนามในเครื่องนี้ก่อน (ชื่อ/โปรไฟล์/คำเชิญ/ห้อง) แล้วล็อกอิน
    // คืนข้อมูลของบัญชีนั้น: { name, pts } — ตัวเรียกเอาไปเขียนลงเครื่องแล้วโหลดหน้าใหม่
    switchTo: function (cred, keepAnon) {
      var self = this;
      var wipe = (!keepAnon && self.uid && self.auth.currentUser && !self.isLinked()) ? self._deleteMyData().catch(function () { }) : Promise.resolve();
      return wipe.then(function () { return self.auth.signInWithCredential(cred); }).then(function (res) {
        var u = res.user || self.auth.currentUser; self.uid = u.uid; self.ready = true;
        return Promise.all([
          self.db.ref('users/' + u.uid + '/name').once('value').then(function (s) { return s.val(); }).catch(function () { return null; }),
          self.db.ref('pts/' + u.uid).once('value').then(function (s) { return s.val(); }).catch(function () { return null; })
        ]).then(function (r) { return { name: r[0] || '', pts: r[1] || null, uid: u.uid }; });
      });
    },
    switchToGoogle: function (cred) { return this.switchTo(cred); },
    signOutGoogle: function (local) {
      var self = this;
      return self.ptsBackup(local).then(function () { return self._signOutNow(); });
    },
    _signOutNow: function () {
      var self = this;
      try { self.leaveRoom(); } catch (e) { }
      try { if (self.uid) self.db.ref('users/' + self.uid).onDisconnect().cancel(); } catch (e) { }
      try { if (self.uid && self.name) self.db.ref('users/' + self.uid).update({ status: 'offline', lastSeen: firebase.database.ServerValue.TIMESTAMP, roomId: null }); } catch (e) { }
      self.name = null;
      return Promise.resolve(self.auth && self.auth.signOut()).catch(function () { }).then(function () {
        try { self.db.goOffline(); } catch (e) { } self.ready = false; self.uid = null;
      });
    },

    // ===== v5.16 กันโกงชั้น 2: สำเนาแต้มบนเซิร์ฟเวอร์ pts/{uid} = {p,w,l,g,b,t} (rules ตรวจทุกครั้ง) =====
    // หลังจบเกม: เซิร์ฟเวอร์มีค่าใหม่กว่า/เท่าเครื่อง (เล่นเครื่องอื่นด้วยบัญชี Google เดียวกัน) → บวกผลเกมนี้ต่อจากค่าเซิร์ฟเวอร์
    _ptsVal: function (o) { return { p: o.pts, w: o.w, l: o.l, g: o.g, b: o.best, t: firebase.database.ServerValue.TIMESTAMP }; },
    ptsAfterGame: function (local, before, d, win) {
      var self = this;
      if (!self.db || !self.uid || !self.ready || !local) return Promise.resolve(null);
      var ref = self.db.ref('pts/' + self.uid);
      return ref.once('value').then(function (s) {
        var cur = s.val(), nv;
        if (cur && typeof cur.g === 'number' && before && cur.g >= before.g && (cur.g !== before.g || cur.p !== before.pts)) {
          var p = Math.max(0, (+cur.p || 0) + d);
          nv = { p: p, w: (+cur.w || 0) + (win ? 1 : 0), l: (+cur.l || 0) + (win ? 0 : 1), g: cur.g + 1, b: Math.max(+cur.b || 0, p), t: firebase.database.ServerValue.TIMESTAMP };
        } else nv = self._ptsVal(local);
        return ref.set(nv).then(function () { return nv; });
      }).catch(function (e) { self._log('ส่งแต้มหลังจบเกมไม่สำเร็จ: ' + ((e && (e.code || e.message)) || e)); return null; });
    },
    // สำรองแต้มในเครื่องขึ้นเซิร์ฟเวอร์ (ถ้าเซิร์ฟเวอร์ยังไม่มี/ตามหลัง) — ล้มเหลว = reject (ใช้ก่อนออกจากระบบ)
    ptsBackup: function (local) {
      var self = this;
      if (!self.db || !self.uid || !self.ready) return Promise.reject({ code: 'offline' });
      var ref = self.db.ref('pts/' + self.uid);
      return ref.once('value').then(function (s) {
        var cur = s.val();
        if (!local || !(local.g > 0) || (cur && typeof cur.g === 'number' && cur.g >= local.g)) return { ok: true, server: cur };
        return ref.set(self._ptsVal(local)).then(function () { return { ok: true, server: { p: local.pts, w: local.w, l: local.l, g: local.g, b: local.best } }; });
      }).catch(function (e) {
        if (e && e.ok) return e;
        self._log('สำรองแต้มไม่สำเร็จ: ' + ((e && (e.code || e.message)) || e));
        throw { code: 'pts-backup-failed', cause: e };
      });
    },
    ptsRead: function () {
      if (!this.db || !this.uid || !this.ready) return Promise.resolve(null);
      return this.db.ref('pts/' + this.uid).once('value').then(function (s) { return s.val(); }).catch(function () { return null; });
    },
    // เปิดเกม: ยังไม่มีสำเนา/เครื่องเล่นไปมากกว่า → ส่งค่าในเครื่องขึ้น · บัญชี Google และเซิร์ฟเวอร์ไปไกลกว่า → ดึงลงเครื่อง
    ptsBootSync: function (local) {
      var self = this;
      if (!self.db || !self.uid || !self.ready || !local) return Promise.resolve(null);
      var ref = self.db.ref('pts/' + self.uid);
      return ref.once('value').then(function (s) {
        var cur = s.val();
        if (cur && typeof cur.g === 'number' && cur.g > local.g) return self.isLinked() ? { restore: cur } : null;
        if (local.g > 0 && (!cur || local.g > cur.g)) return ref.set(self._ptsVal(local)).then(function () { return { sent: true }; });
        return null;
      }).catch(function (e) { self._log('ส่งแต้มตอนเปิดเกมไม่สำเร็จ: ' + ((e && (e.code || e.message)) || e)); return null; });
    },

    // v5.16: ลบบัญชี (ผู้เล่นเลือกเอง) — ลบข้อมูลของเราใน Firebase แล้วลบบัญชีนิรนาม
    //  ห้องที่เราเป็นหัวห้อง · กล่องคำเชิญ · ชื่อ (ถ้ายังเป็นของเรา = ปล่อยให้คนอื่นใช้) · โปรไฟล์ users/{uid} · บัญชี Auth
    //  คืน Promise — ล้มเหลว (เช่นเน็ตหลุด) = ไม่ได้ลบชื่อ/โปรไฟล์ ให้ลองใหม่
    deleteAccount: function () {
      var self = this;
      if (!self.db || !self.uid || !self.ready) return Promise.reject(new Error('offline'));
      var uid = self.uid;
      // v5.25 (M1-CS G5) ลบที่เซิร์ฟเวอร์ทั้งหมดในครั้งเดียว (ทุก path + บัญชี Auth) · Functions รุ่นเก่าไม่มี eraseAccount → ทางเดิม
      try { self.leaveRoom(); } catch (e) { }
      return Promise.race([self.callFn('eraseAccount', {}), new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, 20000); })]).then(function (r) {
        if (!r || r.ok !== true) throw new Error('erase');
        try { localStorage.removeItem('marble.ab'); localStorage.removeItem('marble.abSync'); } catch (e) { }   // รอบ 3 (ร2-ต1): ช่วงอายุเป็นของบัญชีที่ลบ — บัญชีถัดไปต้องตอบเอง
        try { self._listeners.forEach(function (l) { try { l.ref.off(l.ev, l.fn); } catch (e) { } }); self._listeners = []; } catch (e) { }
        self.name = null;
        return Promise.resolve(self.auth && self.auth.signOut()).catch(function () { }).then(function () {
          try { self.db.goOffline(); } catch (e) { }
          self.ready = false; self.uid = null; self.roomId = null;
          return true;
        });
      }, function (e) {
        if (self.uid !== uid) throw e;
        return self._deleteAccountOld();
      });
    },
    _deleteAccountOld: function () {
      var self = this;
      if (!self.db || !self.uid || !self.ready) return Promise.reject(new Error('offline'));
      var uid = self.uid, keepName = self.name;
      return self._deleteMyData().then(function () {
        try { self._listeners.forEach(function (l) { try { l.ref.off(l.ev, l.fn); } catch (e) { } }); self._listeners = []; } catch (e) { }
        var u = self.auth && self.auth.currentUser;
        function within(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); })]); }
        return within(u ? u.delete() : Promise.resolve(), 8000).catch(function () {
          // ลบบัญชีเองไม่ได้ (ต้องล็อกอินใหม่) → ออกจากระบบแทน (ข้อมูลลบหมดแล้ว)
          return Promise.resolve(self.auth && self.auth.signOut()).catch(function () { });
        });
      }).then(function () {
        try { localStorage.removeItem('marble.ab'); localStorage.removeItem('marble.abSync'); } catch (e) { }   // รอบ 3 (ร2-ต1)
        try { self.db.goOffline(); } catch (e) { }
        self.ready = false; self.uid = null; self.roomId = null;
        return true;
      }, function (e) {
        if (self.uid === uid && !self.name) { self.name = keepName; try { self._armPresence(); } catch (x) { } }   // ลบไม่สำเร็จ → กลับมาใช้งานต่อได้
        throw e;
      });
    },
    // ลบข้อมูลของบัญชีปัจจุบันใน Firebase (ไม่แตะบัญชี Auth): ห้องที่เป็นหัวห้อง · คำเชิญ · ชื่อ · โปรไฟล์ · สำเนาแต้ม
    _deleteMyData: function () {
      var self = this;
      if (!self.db || !self.uid || !self.ready) return Promise.reject(new Error('offline'));
      var uid = self.uid, nl = lower(self.name || (function () { try { return localStorage.getItem('marble.online.name') || ''; } catch (e) { return ''; } })());
      function soft(p) { return Promise.resolve(p).catch(function () { }); }
      function within(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); })]); }
      try { self.leaveRoom(); } catch (e) { }
      self.name = null;                                   // กัน presence/สถานะเขียนโปรไฟล์กลับมา
      var uref = self.db.ref('users/' + uid);
      var jobs = [soft(uref.onDisconnect().cancel())];
      self._myRooms().forEach(function (x) { jobs.push(soft(self.db.ref('rooms/' + x.r).remove())); });
      // กล่องคำเชิญ: rules ให้ลบทีละใบ (ลบทั้งก้อน invites/{uid} ไม่ได้)
      jobs.push(soft(self.db.ref('invites/' + uid).once('value').then(function (snap) {
        var ds = []; snap.forEach(function (c) { ds.push(soft(self.db.ref('invites/' + uid + '/' + c.key).remove())); });
        return Promise.all(ds);
      })));
      return within(Promise.all(jobs).then(function () {
        if (!nl) return null;
        // กุญแจลับของชื่อก่อน (rules: ลบได้ตอนชื่อยังเป็นของเรา) — rules เก่าไม่มี path นี้ = ข้าม
        return soft(self.db.ref('nameKeys/' + nl).remove()).then(function () { return self.db.ref('names/' + nl).transaction(function (cur) {
          if (cur && cur.uid === uid) return null;           // ของเรา → ลบ
          return;                                          // ไม่ใช่ของเราแล้ว → ไม่แตะ
        }); });
      }).then(function () { return soft(self.db.ref('pts/' + uid).remove()); }).then(function () { return uref.remove(); }), 12000);
    },

    // ถอด listener ทั้งหมด + ปลด connection (ประหยัดโควตา)
    offline: function () {
      var self = this;
      try { self.leaveRoom(); } catch (e) { }
      self._listeners.forEach(function (l) { try { l.ref.off(l.ev, l.fn); } catch (e) { } });
      self._listeners = [];
      try { self.setStatus('offline'); } catch (e) { }
      try { if (self.db) self.db.goOffline(); } catch (e) { }
      self.ready = false; self.roomId = null;
    },

    reonline: function () { try { if (this.db) this.db.goOnline(); this.ready = true; } catch (e) { } },
    // บัญชีนิรนามถูกลบฝั่งเซิร์ฟเวอร์ (token รีเฟรชไม่ได้) → สร้างบัญชีใหม่ในที่ แล้วเขย่าการเชื่อมต่อ
    recoverAuth: function () {
      var self = this;
      if (self.isLinked()) { try { self.db.goOffline(); self.db.goOnline(); } catch (e) { } return Promise.resolve(self.uid); }
      return Promise.resolve()
        .then(function () { try { if (self.auth && self.auth.currentUser) return self.auth.signOut(); } catch (e) { } })
        .catch(function () { })
        .then(function () { return self.auth.signInAnonymously(); })
        .then(function (cred) {
          self.uid = (cred && cred.user && cred.user.uid) || (self.auth.currentUser && self.auth.currentUser.uid);
          self.ready = true;
          try { self.db.goOffline(); self.db.goOnline(); } catch (e) { }
          return self.uid;
        });
    }
  };

  window.Net = Net; Net.physRoomVer = physRoomVer; Net.PHYS_TAG = PHYS_TAG;
  Net.PHYS_VER = PHYS_VER; Net.physRoomOk = physRoomOk; Net.physRoomMsg = physRoomMsg;   // v5.25 รหัสห้อง (safety.html) ใช้ตรวจรุ่นห้อง

  // ---- ภาพสติกเกอร์ (เกมดีด) ----
  var STK_SKIN = '#f0c08a', STK_SKIN_D = '#e0a86f', STK_HAIR = '#2b241f', STK_HAIR_H = '#4a3d33',
      STK_MOUTH = '#8a4a3c', STK_MOUTHIN = '#7a3b35', STK_TONGUE = '#ef9a9a', STK_BLUSH = '#f0938c';
  function stkHair(w) {
    if (w === 'girl') return '<path d="M56,96 Q48,24 110,24 Q172,24 164,96 Q168,120 150,132 Q150,96 110,92 Q70,96 70,132 Q52,120 56,96 Z" fill="' + STK_HAIR + '"/><circle cx="110" cy="26" r="15" fill="' + STK_HAIR + '"/><circle cx="110" cy="24" r="6" fill="' + STK_HAIR_H + '"/><rect x="101" y="38" width="18" height="7" rx="3.5" fill="#d84b6b"/><g transform="translate(140,46)"><circle r="5" fill="#ff6f91"/><circle cx="-6" cy="-2" r="4" fill="#ff8fab"/><circle cx="6" cy="-2" r="4" fill="#ff8fab"/><circle cx="-3" cy="5" r="4" fill="#ff8fab"/><circle cx="3" cy="5" r="4" fill="#ff8fab"/><circle r="2.6" fill="#ffd166"/></g><path d="M64,78 Q110,52 156,78 Q150,96 128,88 Q120,74 110,84 Q100,74 92,88 Q70,96 64,78 Z" fill="' + STK_HAIR + '"/>';
    return '<path d="M70,70 Q72,54 90,52 Q78,66 80,84 Q72,80 70,70 Z" fill="' + STK_HAIR + '"/><path d="M150,70 Q148,54 130,52 Q142,66 140,84 Q148,80 150,70 Z" fill="' + STK_HAIR + '"/><path d="M92,44 Q110,16 128,44 Q124,58 110,58 Q96,58 92,44 Z" fill="' + STK_HAIR + '"/><circle cx="110" cy="30" r="6" fill="' + STK_HAIR_H + '"/><rect x="101" y="46" width="18" height="7" rx="3.5" fill="#cc3b3b"/><path d="M84,74 Q110,62 136,74 Q128,84 110,80 Q92,84 84,74 Z" fill="' + STK_HAIR + '"/>';
  }
  function stkFace(e) {
    var eL = '<g><ellipse cx="92" cy="92" rx="6" ry="8" fill="#2b241f"/><circle cx="90" cy="89" r="2" fill="#fff"/></g>',
        eR = '<g><ellipse cx="128" cy="92" rx="6" ry="8" fill="#2b241f"/><circle cx="126" cy="89" r="2" fill="#fff"/></g>';
    var eyes = eL + eR, mouth = '', extra = '', brow = '';
    function arc(c) { return '<path d="M' + (c - 9) + ',94 Q' + c + ',84 ' + (c + 9) + ',94" fill="none" stroke="#2b241f" stroke-width="3.4" stroke-linecap="round"/>'; }
    switch (e) {
      case 'happy': eyes = arc(92) + arc(128); mouth = '<path d="M96,114 Q110,128 124,114" fill="none" stroke="' + STK_MOUTH + '" stroke-width="4" stroke-linecap="round"/>'; break;
      case 'happyBig': mouth = '<path d="M94,110 Q110,136 126,110 Z" fill="' + STK_MOUTHIN + '"/><path d="M104,120 Q110,130 116,120 Z" fill="' + STK_TONGUE + '"/>'; break;
      case 'cool': eyes = '<rect x="80" y="84" width="60" height="16" rx="7" fill="#20242a"/><rect x="80" y="84" width="60" height="5" rx="2.5" fill="#3a4049"/>'; mouth = '<path d="M100,116 Q114,122 124,112" fill="none" stroke="' + STK_MOUTH + '" stroke-width="4" stroke-linecap="round"/>'; break;
      case 'cry': eyes = '<path d="M84,94 Q92,86 100,94" fill="none" stroke="#2b241f" stroke-width="3.4" stroke-linecap="round"/><path d="M120,94 Q128,86 136,94" fill="none" stroke="#2b241f" stroke-width="3.4" stroke-linecap="round"/>'; mouth = '<ellipse cx="110" cy="120" rx="9" ry="8" fill="' + STK_MOUTHIN + '"/>'; extra = '<path d="M88,100 q-4,12 0,20 q5,-8 0,-20" fill="#7cc5ff"/><path d="M132,100 q4,12 0,20 q-5,-8 0,-20" fill="#7cc5ff"/>'; break;
      case 'worry': mouth = '<path d="M98,120 Q110,112 122,120" fill="none" stroke="' + STK_MOUTH + '" stroke-width="4" stroke-linecap="round"/>'; break;
      case 'humble': eyes = arc(92) + arc(128); mouth = '<path d="M100,116 Q110,122 120,116" fill="none" stroke="' + STK_MOUTH + '" stroke-width="4" stroke-linecap="round"/>'; break;
      case 'determined': mouth = '<path d="M98,114 Q110,124 122,114 Z" fill="' + STK_MOUTHIN + '"/>'; brow = '<path d="M82,82 L101,86" stroke="#2b241f" stroke-width="3.4" stroke-linecap="round"/><path d="M138,82 L119,86" stroke="#2b241f" stroke-width="3.4" stroke-linecap="round"/>'; break;
      case 'smileSoft': eyes = arc(92) + arc(128); mouth = '<path d="M98,115 Q110,123 122,115" fill="none" stroke="' + STK_MOUTH + '" stroke-width="4" stroke-linecap="round"/>'; break;
      case 'wink': eyes = '<ellipse cx="92" cy="92" rx="6" ry="8" fill="#2b241f"/><circle cx="90" cy="89" r="2" fill="#fff"/><path d="M120,93 Q128,86 136,93" fill="none" stroke="#2b241f" stroke-width="3.6" stroke-linecap="round"/>'; mouth = '<path d="M98,114 Q112,122 122,113 Z" fill="' + STK_MOUTHIN + '"/><path d="M116,116 Q124,124 118,126 Q112,121 116,116 Z" fill="' + STK_TONGUE + '"/>'; break;
      case 'laugh': eyes = arc(92) + arc(128); mouth = '<path d="M94,110 Q110,134 126,110 Z" fill="' + STK_MOUTHIN + '"/><path d="M103,120 Q110,129 117,120 Z" fill="' + STK_TONGUE + '"/>'; break;
      case 'smug': eyes = '<path d="M84,92 Q92,88 100,92" fill="none" stroke="#2b241f" stroke-width="3.6" stroke-linecap="round"/><path d="M120,92 Q128,88 136,92" fill="none" stroke="#2b241f" stroke-width="3.6" stroke-linecap="round"/>'; mouth = '<path d="M100,117 Q114,121 124,112" fill="none" stroke="' + STK_MOUTH + '" stroke-width="4" stroke-linecap="round"/>'; break;
      default: mouth = '<path d="M100,115 Q110,123 120,115" fill="none" stroke="' + STK_MOUTH + '" stroke-width="4" stroke-linecap="round"/>';
    }
    var blush = '<ellipse cx="76" cy="106" rx="8" ry="4.5" fill="' + STK_BLUSH + '" opacity=".55"/><ellipse cx="144" cy="106" rx="8" ry="4.5" fill="' + STK_BLUSH + '" opacity=".55"/>';
    return brow + eyes + blush + mouth + extra;
  }
  function stkArm(sx, sy, hx, hy, sl) {
    var s = sl ? '<line x1="' + sx + '" y1="' + sy + '" x2="' + ((sx + hx) / 2) + '" y2="' + ((sy + hy) / 2) + '" stroke="' + sl + '" stroke-width="20" stroke-linecap="round"/>' : '';
    return '<line x1="' + sx + '" y1="' + sy + '" x2="' + hx + '" y2="' + hy + '" stroke="' + STK_SKIN + '" stroke-width="15" stroke-linecap="round"/>' + s + '<circle cx="' + hx + '" cy="' + hy + '" r="10" fill="' + STK_SKIN + '" stroke="' + STK_SKIN_D + '" stroke-width="1.5"/>';
  }
  function stkPose(w) {
    var Lsx = 78, Lsy = 168, Rsx = 142, Rsy = 168, sl = w === 'girl' ? '#e86a8e' : null;
    return { rest: stkArm(Lsx, Lsy, 70, 206, sl) + stkArm(Rsx, Rsy, 150, 206, sl), raiseBoth: stkArm(Lsx, Lsy, 46, 112, sl) + stkArm(Rsx, Rsy, 174, 112, sl), fistUp: stkArm(Lsx, Lsy, 70, 206, sl) + stkArm(Rsx, Rsy, 178, 98, sl), clap: stkArm(Lsx, Lsy, 100, 150, sl) + stkArm(Rsx, Rsy, 120, 150, sl), reach: stkArm(Lsx, Lsy, 70, 206, sl) + stkArm(Rsx, Rsy, 186, 156, sl), cover: stkArm(Lsx, Lsy, 88, 122, sl) + stkArm(Rsx, Rsy, 132, 122, sl), bow: stkArm(Lsx, Lsy, 74, 204, sl) + stkArm(Rsx, Rsy, 146, 204, sl), rub: stkArm(Lsx, Lsy, 150, 204, sl) + stkArm(Rsx, Rsy, 120, 96, sl), point: stkArm(Lsx, Lsy, 70, 206, sl) + stkArm(Rsx, Rsy, 184, 150, sl) };
  }
  function stkBody(w) {
    if (w === 'girl') return '<path d="M74,176 Q66,210 72,220 L148,220 Q154,210 146,176 Q128,196 110,196 Q92,196 74,176 Z" fill="#e86a8e"/><path d="M74,176 Q92,196 110,196 Q128,196 146,176" fill="none" stroke="#ffd166" stroke-width="4"/>';
    return '<path d="M80,176 Q74,210 80,220 L140,220 Q146,210 140,176 Q126,192 110,192 Q94,192 80,176 Z" fill="' + STK_SKIN + '"/><path d="M78,182 L150,214" stroke="#cc3b3b" stroke-width="15" stroke-linecap="round"/><path d="M78,182 L150,214" stroke="#fff" stroke-width="15" stroke-linecap="round" stroke-dasharray="3 9" opacity=".55"/>';
  }
  function stkExtras(E) {
    E = E || []; var s = '';
    if (E.indexOf('crown') >= 0) s += '<path d="M84,34 l9,16 l17,-14 l17,14 l9,-16 l-7,26 l-38,0 z" fill="#f5c542" stroke="#c9971f" stroke-width="2"/>';
    if (E.indexOf('trophy') >= 0) s += '<g transform="translate(178,96)"><path d="M-12,-10 h24 v6 q0,12 -12,12 q-12,0 -12,-12 z" fill="#ffd166" stroke="#c9971f" stroke-width="2"/><rect x="-4" y="8" width="8" height="8" fill="#c9971f"/><rect x="-11" y="16" width="22" height="5" rx="2" fill="#c9971f"/></g>';
    if (E.indexOf('sparkle') >= 0) s += '<g fill="#ffe08a"><path d="M48,60 l3,8 l8,3 l-8,3 l-3,8 l-3,-8 l-8,-3 l8,-3 z"/><path d="M176,52 l2,6 l6,2 l-6,2 l-2,6 l-2,-6 l-6,-2 l6,-2 z"/></g>';
    if (E.indexOf('confetti') >= 0) s += '<g><rect x="40" y="70" width="7" height="7" rx="1.5" fill="#ff6f91" transform="rotate(20 43 73)"/><rect x="172" y="66" width="7" height="7" rx="1.5" fill="#7bd88f"/><circle cx="48" cy="140" r="3.5" fill="#ff8fab"/></g>';
    if (E.indexOf('sweat') >= 0) s += '<path d="M150,76 q-6,10 0,16 q6,-6 0,-16 z" fill="#7cc5ff"/>';
    if (E.indexOf('note') >= 0) s += '<g transform="translate(166,70)" fill="#ffe08a"><circle cx="0" cy="12" r="5"/><rect x="4" y="-6" width="3.5" height="18"/></g>';
    if (E.indexOf('marble') >= 0) s += '<circle cx="186" cy="156" r="13" fill="url(#stkmb)" stroke="#2f6aa0" stroke-width="1.5"/>';
    return s;
  }
  function stkChar(sp) {
    return '<svg viewBox="0 0 220 230" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="stkskin" cx="40%" cy="35%" r="75%"><stop offset="0%" stop-color="#f8d3a6"/><stop offset="100%" stop-color="' + STK_SKIN + '"/></radialGradient><radialGradient id="stkmb" cx="35%" cy="30%" r="80%"><stop offset="0%" stop-color="#fff"/><stop offset="45%" stop-color="#9fd0ff"/><stop offset="100%" stop-color="#3f78b5"/></radialGradient></defs>' + stkBody(sp.who) + (stkPose(sp.who)[sp.pose] || stkPose(sp.who).rest) + '<ellipse cx="62" cy="98" rx="9" ry="11" fill="url(#stkskin)"/><ellipse cx="158" cy="98" rx="9" ry="11" fill="url(#stkskin)"/><ellipse cx="110" cy="92" rx="52" ry="50" fill="url(#stkskin)"/>' + stkHair(sp.who) + stkFace(sp.expr) + stkExtras(sp.extra) + '</svg>';
  }
  window.stkChar = stkChar;
})();
/* ---- net_guard (เกมดีด addons/net_guard.html) ---- */
(function () {
  var ID = /^[A-Za-z0-9_-]{1,64}$/;          // รูปแบบ id ที่ Firebase push() สร้างจริง
  var MAX_INV = 20, STK_GAP = 1500;           // คำเชิญค้างสูงสุดที่แสดง · ระยะห่างสติ๊กเกอร์ต่อคน (ฝั่งส่งปกติเว้น 3.5 วิ)
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  // ชื่อ: ต้องเป็นข้อความ ≤ 16 ตัว · ตัดอักขระควบคุมและตัวกลับทิศข้อความ (ใช้ปลอมชื่อให้ดูเหมือนคนอื่น)
  function nm(v) {
    if (typeof v !== 'string') v = (typeof v === 'number' && isFinite(v)) ? String(v) : '';
    v = v.replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁩﻿]/g, '').trim().slice(0, 16);
    return v || 'ผู้เล่น';
  }
  function opts(group) { // ค่าที่หน้าตั้งค่ามีให้เลือกจริง
    var out = [];
    try { Array.prototype.forEach.call(document.querySelectorAll('#settings-modal .opt[data-group="' + group + '"]'), function (b) { out.push(b.getAttribute('data-val')); }); } catch (e) { }
    return out;
  }
  function cleanInvite(id, inv) {
    if (typeof id !== 'string' || !ID.test(id) || !inv || typeof inv !== 'object') return null;
    if (typeof inv.roomId !== 'string' || !ID.test(inv.roomId)) return null;
    return { fromUid: typeof inv.fromUid === 'string' ? inv.fromUid.slice(0, 128) : '', fromName: nm(inv.fromName), roomId: inv.roomId, kind: inv.kind === 'group' ? 'group' : 'single', createdAt: +inv.createdAt || 0, status: inv.status };
  }
  function cleanRoom(r) {
    if (!r || typeof r !== 'object') return null;
    var o = {}, k; for (k in r) if (own(r, k)) o[k] = r[k];
    var src = (r.members && typeof r.members === 'object') ? r.members : {}, m = {};
    Object.keys(src).forEach(function (uid) {
      var v = src[uid]; if (!v || typeof v !== 'object') return;
      var c = { name: nm(v.name), joined: !!v.joined, host: !!v.host };
      if (v.present === false) c.present = false; else if (v.present !== undefined) c.present = !!v.present;
      if (v.stk && typeof v.stk === 'object') c.stk = v.stk;
      m[uid] = c;
    });
    o.members = m;
    var cf = (r.config && typeof r.config === 'object') ? r.config : {}, st = opts('stage'), ds = opts('dist'), s = String(cf.stage);
    o.config = {
      stage: (st.length ? st.indexOf(s) >= 0 : /^[1-9]$/.test(s)) ? +s : 1,
      theme: +cf.theme || 1,
      dist: (typeof cf.dist === 'string' && (ds.length ? ds.indexOf(cf.dist) >= 0 : /^[a-z]{1,12}$/.test(cf.dist))) ? cf.dist : 'near',
      tod: cf.tod === 'night' ? 'night' : 'day',
      maxPlayers: +cf.maxPlayers || 0,
      lvs: (Array.isArray(cf.lvs) && cf.lvs.length >= 2 && cf.lvs.length <= 4 && cf.lvs.every(function (x) { return typeof x === 'number' && x === (x | 0) && x >= 1 && x <= 999; })) ? cf.lvs.slice() : undefined   /* ทอยเส้น (gen_net.py · R3-1) */
    };
    if (o.status !== undefined && typeof o.status !== 'string') o.status = '';
    if (o.startAt !== undefined) { o.startAt = +o.startAt; if (!isFinite(o.startAt)) o.startAt = 0; }
    return o;
  }
  function wrap() {
    var N = window.Net; if (!N || !N.watchInvites) return setTimeout(wrap, 30);
    if (N._guard) return; N._guard = true;
    var wi = N.watchInvites, wr = N.watchRoom, ws = N.watchStickers, su = N.searchUsers;
    // ค้นหาเพื่อน: /users ยังมีบัญชีเก่าของคนที่ได้ uid ใหม่แล้ว (ล้างข้อมูล/เปลี่ยนเครื่อง/ล้างเซสชัน แล้วเรียกชื่อคืน) → ชื่อเดียวกันขึ้น 2 รายการ
    // เชิญบัญชีเก่า = ไม่มีใครได้รับ → แสดงเฉพาะ uid ที่เป็นเจ้าของชื่อตัวจริงใน /names (อ่านไม่ได้/ไม่มีการจอง = คงไว้ตามเดิม)
    if (su) N.searchUsers = function () {
      var self = this;
      return su.apply(this, arguments).then(function (list) {
        if (!list || !list.length || !self.db) return list;
        var keys = {}; list.forEach(function (r) { keys[String(r && r.name || '').toLowerCase()] = 1; });
        return Promise.all(Object.keys(keys).map(function (k) {
          try { return self.db.ref('names/' + k).once('value').then(function (sn) { return [k, sn.val()]; }, function () { return [k, undefined]; }); }
          catch (e) { return Promise.resolve([k, undefined]); }
        })).then(function (rs) {
          var own = {}; rs.forEach(function (x) { own[x[0]] = x[1]; });
          return list.filter(function (r) { var o = own[String(r && r.name || '').toLowerCase()]; return !o || typeof o !== 'object' || !o.uid || o.uid === r.uid; });
        }, function () { return list; });
      });
    };
    N.watchInvites = function (cb) {
      return wi.call(this, function (id, inv) {
        var c = cleanInvite(id, inv); if (!c) return;                    // คำเชิญผิดรูป → ไม่แสดง
        var G = window.game, pend = G && G._pendingInvites;
        if (pend && !own(pend, id) && Object.keys(pend).length >= MAX_INV) return; // กันถล่มคำเชิญ
        cb(id, c);
      });
    };
    if (wr) N.watchRoom = function (rid, cb) { return wr.call(this, rid, function (room) { cb(cleanRoom(room)); }); };
    if (ws) N.watchStickers = function (rid, cb) {
      var last = {};
      return ws.call(this, rid, function (uid, name, k, i) {
        if (typeof k !== 'string' || !/^[a-z]{1,16}$/.test(k) || (k in {})) return;   // หมวดสติ๊กเกอร์ต้องเป็นคำธรรมดา (ไม่ใช่ชื่อพิเศษของอ็อบเจกต์)
        if (typeof i !== 'number' || i !== Math.floor(i) || i < 0 || i > 63) return;
        var now = Date.now(); if (last[uid] && now - last[uid] < STK_GAP) return; last[uid] = now;
        cb(uid, nm(name), k, i);
      });
    };
  }
  wrap();
})();


/* ==== src/gen/hand_toss.js ==== */
/* gen/hand_toss.js — สร้างโดย tools/gen_hand.py จาก online_build/flick.js (sha 641409658234) ห้ามแก้มือ
   มือ 3D ของเกมดีด (FlickRig) แปลงสำหรับ three r187 · ใช้ใน js/hand.js (มือจับฝาจีบ)
   โมเดลมือ generic-hand จาก @webxr-input-profiles/assets:
   MIT License
   
   Copyright (c) 2019 Amazon
   
   Permission is hereby granted, free of charge, to any person obtaining a copy
   of this software and associated documentation files (the "Software"), to deal
   in the Software without restriction, including without limitation the rights
   to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
   copies of the Software, and to permit persons to whom the Software is furnished
   to do so, subject to the following conditions:
   
   The above copyright notice and this permission notice (including the next
   paragraph) shall be included in all copies or substantial portions of the
   Software.
   
   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
   IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
   FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS
   OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
   WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF
   OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
*/
window.TossHandRig = (function () {
const HAND_DATA = {"nv":1864,"bmin":[-0.05828,-0.572,-0.04176],"bmax":[0.08762,0.18968,0.05777],"P":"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","N":"Ij1qShtkJnAuT14gGnvuNGvUdTEGYfFQSlHAYfFQZrQCdTEGasrUSlHAXOqrQACSOxmSVcqyTMirWbPQWtKzYLvTQvyTWNOxPP+QTp3wUqDxTq3INtlsLLNbTKw6RZog20xf02g5yT5gvl031XTl6Xvr9Gi4BXHHOxmSQACSIlSnHD6VRZogTKw6NBqPAjqPOgeP+kWVYOuwOgePWtmwNBqPbs3bYr3UXavwbL39TJ4cW7EnW7EnTJ4cNrRWKKROuhlnrxxeqT5EpkE9Xqr7S6AkWafxR54nqFoPp1cYo0Y0EzSOPP+QCDeOQvyTK6VNJqROS6AkR54n0lNVzE1X0D9jyDpixkhXwUNYwDVguDRbK5c6+6tfGpQ94Mxv/a1gVqMJK5c6S5wYGpQ9YAauZOW2XPWpYN60GgV8wvJuGgF8wO5sZhpHZRlIRyGc6wyDQySa6RKEm/qznfSyhusbh+Yb81NfPFpD4HsGPm73uDtXlEMLh+ogm/ezeRzleB/mPRiTQByWeCbveSXx3UGZ4HsGJ0eePm73nSG3lEMLHAF8wO1shuIWoe+t6wqDSB+ceSHtZxZGCht8EwN+YidHaRlDvvRsuQVp6wOD6wWDofqsoPeuggEOhuocPxWUPBaTeRzkdC7pGgZ8uOlmFgR9suhhh9sMht0Jh9sMoeyvht0JnOu05giE4geFRx6bRR2aeSDqeCHmahpCaxw/5weE5AWE7A6Dm/K1h+ccmvG2ieckRR+aeSPwxfFwGgN8ZBhKwPBsFwB9xPNvGAB9ZxVHZxRHeB/meSPwh+cch+ogJwV5xuduJP56weBqaR5BZxxE3w+GmfG42gyHmfO2JQh5w+htaiE+MiCQOSaV+0tnPlRI3XUhQW0KwChmnz42huUYm/C0h+AXnuuydC3ncy7lNyWU2QOH3AeGLh6ONCGRx0am3XUhH1GjQW0Kjx7Onz42m+22hfIciN4XidgTnO605AuF3wSF3AGGoeyuGRl6JA55YTFCZiVCxPVvvgJscS7dbjvmwuFqJwB5h90RidgTh90Rn/Gw6QWDOyOVdSvoaB5CIf57ueRmhuIQhuIQnvaw4Q2FNiKSdSniaBtEcyveMRuOJwp5aiA+h90UJwZ5wuhsaR5AyPBxciracyjcMh2Ph9sKciracyjcCVVeRk9G+3/+U2D4wkFZoVMQp/6mgvoMqfqkgvgN8jqQ+3/+OTedU2D4qy2toVMQ8AKC8wOC9PqCQQiTQAyTDCR5FBR8WylOYBtPsghksRdhrfegggoKfBbteCXvqf1cAwF/rfpgB/p/fgn2Tg+dfgvxSBCYXwVUXwNUmiJDAw9+pARYAfx/hBXtgQb4rRGhhBXtpw6ngQb4WhKoBRODWhCoAw+Cfg/5fgz7WgFaWg5ZpgJaBAp/gfv/gf7/pAKoowepgfv/gf7/+AuC9xGDUQ+ffgn3YAtS9A+C9giCRhSYRQqWpQCoEQt9rgFhDQp+rgBhYhBPYhJPsgNkEQx9YhNPfA/rfA3qRAaVgvkKoQasgv0MfBTsov5WAAJ/gf/6pQaogf/6/RCCWAylfgr4YAhTCAF/qvddBPp/p/RaXQxWXAhYAFZeQFZE7n4ETGb/vEFVnEwVfRP2fhL5UBegUxmj7DuR7n4EOjufTGb/pyStnEwVrvGh8/iCq/Gj9fqCrPmh+QOBqAGl+w6C8vaCPhCSQQmTWC9PByp4XSJQDBZ9rAhfrhhequylggMNgvQCdS/ufBr3fhH+fhD8VhimWBCmnvZQoPxTgvf4gvP7gvEECg9+XRtTSQmYfRH0TRKcfRTzrwFiRwaXfRb0EgWCAAeBDwyC/wmB8AeC8QiCBgiBFQWDGAqEKQeIGQ6EMQmL1AqJzQeM2gaH1AaJzguM0Q2L2AyI4AqFsQ6esQ+dwBKUuw+WDj+TPWfXwkisuWjznkfayEpXG3fb8HE4rV7t3l1PhR8JzyluARN+uPVoDwV++CB7NBpxeA8mfg/5ew3lWhWpew3lEiSI1DWVnkfaG3fbGFGhbzz1SiqiLC2SCzuQRSKbczLt3A2H3wyGRSGb6TKO0TeXjvTKhegUlPDAht4M70KVE3TPqD27rV7tzSyVtS2kZ8PVasjWZ8LWa8PgX6wDZbMBV+2mX96zxxhvuhtm79Z3EbVl/Nx6Ib9o3M5vTaw5P6I5Taw5P6I5XbjPNctnVctOJqVQTqo08RJ98Ql+6hB86wd9zypt0ixu3B923R136x95/yJ62yhz7Sl30ypvvjddvTJf5wZ8rPpf4wd7qvVdEBR8ExB9KRB3KRF3KBR3KBd2GA18Ggl8CAl+CgR/8QF+7AF97/1+DRl8+Bd9FhB8Aw5+JRx2KRZ2KRl2Jxl23vt6DAx+4gF7EBF9p+tYp+9Z4yB3+QJ/+wB/AX8HBnI3/1FiEAl+8DB1BOl94Bt43O54Bs10zudy+L9twWnh4lyutWPnt2Ph01uz11mw/c100gZ2yPhyy/xzth1j01ZS2mBK8mRO9nI4x/Fw9r1s+xt85S10wzBk8yF6/B979xx8Bid5/xZ9ETRy+hx8sgdk6Cd3qghdegngfgwPKx+MXxKtZxq7YAStQlRGKzxnG2JMB1FhTmAaJXMmSmbvK3f4dyPkex7zczX6dykSfRX+dRDRbxLFahC8Zgy1cSLQWQamXQWqVwakVwCjw28K1XYQqFYetTJaqk8zqydWsGIKwUNXtjtVsTBXzxxy7m876Xkd7VxVxjphVvajc8r3eNkOZOS3b+vGd/bUWfSnYP2tYAetTv+cTQSbNg6OtguZzBeOmfG3ieramvm1ie7XiPTZngKvifHXnP6xhvjdngawlPi9gvUImPW3gvQIg/nrmgO1huMVhegWhe4ahewXhvIhhe4ahvIhiuTameu5h98XxC1m1CZx3Pd6p+hX2fR4p+ZWhuMVh98XjNrdkOfJitkb7x16Bih4Dxl8/w5+6fp99s911+93qd9Witkb+9J2Acx0/7tr/bpq789097hp1ctr4bFfxqtKt8FTjM7zitTxoLIfmr8nEb9sJqVQNctn+810+PR+j9MkwrpW38Bp9Mly19508Op8sdRZxQyQyxCO5QeE5gSEHwqFIgWG0g6K4RKGwhCSuAqY5wuE6A2E4wyF5A2F0xKL1RCKxA+RwwmRzReOxhmSkg7CqhqnEhmFFxiFCQ6CCguCHw+GCA+C5g+F7hGD4xKG4xOG9AyC8wuC8g+D4A+G3Q2H3hCH2hGI1QuJwwSRqvyiqvejrAahBiSGyiaT/yGFqyCnAhCC6w+EQwWURwOXSAOXSv6ZUPaeQgCUOwKQOASOywmNyAyPuvBpE/1+gvQIg+wNm/O0g+wN4Q6GKymQbTbaHElkDDVzYylEczLtaBlFdinohegUtuhlFPt9FUZodinohR8JHPZ8u+RnheQOnvaw7BGEPSKWdSzpZRVJZChDAPt/ovlVgf75ogur/RCCWBCmfgz2XgJVBPt/Af1/m/5Ngfr2gvf4ov+qgfr2oQas/w2C/gyCXhatXBCqfhMEfg37XwRUWQVaht4MIy+P8VCeXP6pIy+Pc9racskEXr41Xr41OcVhskNKxiZqD955rVYs5gN8gQj+iSv1oQpUWB1WfBsBfhMEBQ5+JEphXBerfBsBgQj+oA6viSv1ARGCp/lbBP9/WghZAwl/o/tWXQ5WCAh/Cgl+q/pfrvthXRFUXBRW/RODpQeo/hOCpgampQCn/w2CgfoAgfgAgvT/gfoAgvT/gvH/gvP/fRH0fRTzBQR/gvP7pvqnAQqBWw2ofg39XwlTgf759RGDoQetgv4LCwF/rftgYgxQRheYfBTrogKr9AyCgf0HsedgE/x+heIGmfG4heIG4AyGRSGbdyPmaxdBpAWo/BKCgfcBhuIWt+RkHft8heQOnvmwheQO6RGEQh+YdyfoaBdGrgufpP6pyA2PsAieQ/lsZPlPQvdsZPVOe/8efPscegzeegbdWRKnWgyn+RKD9hWD7g2D5QyFBhKCBheDKBWJKRCJJ/d5Q/lsJvh5Qvds/vl/AfZ/Efh+EvZ9xvZwxvZx5vh86PZ8X+1SO/Bve/Ibe/7fXQiq8hSD+A+CBg2CLAyKIPV6O/BvDfp+/fp/6Ph8yPRyofdUovJV0BOMzwGLmwW0ovqqNeJvWeFVeugaevvdXwis8hCD5ROFBw+CBw+CMA6LNeJvFt95/O5+Cep9zely6+18qONXhOQBj94vnAuyxhaR2idz1Cxv0ERgxktVKz+aAV2pwlw+Kz+aVAyiSzClYAGsct7SbtXTccYGbL4FW8E+W8A8W8E+O85lW8A8O9BmXR6vZfO0bc3XarsEWLk6WLk6L8lo1yJz1VtN2XAsxW8T833r5m7FTkq8YzPDMGPBFXHJivcvsv5k6AF9qfxc5gd8FQp9ExZ8KhF3JxF4Jh52IBp4GAp8EBJ9CgV+Bgx+/gN/9gZ+/Qt+9g5+ivcv/gZ/Bwp+Hxp4GSN37hZ85xB75wh87/9+7fx99wh+eg3efhAJegngh+YbhusbieckeCbvhuocggEOeSXxeSHtdC7oeRzkeSDqeCHmeRzliN4XhuUYhfIch90UcyvedC3ncy7lbjvmcS7ddSvodSnih9sKh+AXfBbtfA/rgvgNggoKfBTsfBTrgf0HeCXvfgz7fgn2fgn3gv0MgvkKfA3qgvoMgfcBgfgAgvQCggMNfRP2dS/ufBr3fhL5fhH+fg37fg39gvP/gvH/fRb0gvEE1RCK8AmCJASGwxKSuWjz2F9KPWfX+30YhegWhewXFOh7CeN7gvUIZRBLbBNAdRwodykSfRX+Z0oKZ0oKZT0w9QR+7f9+xqtKt8FTovJVqONXi/AuoL80oL80zxOM5gmEE3TPbTbaheQOdSzpfgz2bzz1fhD8fgr4fgvxgv4Lifstiv8vofdUovhW4vp7gvgJp/1bbjfeYE/mECh45Bh6CBZ9FiJ5HSp0AhJ+6x168hh8+RZ99y52Ah57/hN++yR6eg3eYQqulP++gvgJ2CON1x2LvRyYvhOVHSaKDiqJ3huJCB2FyhGOuxKXsASdOhGQHBh6CBJ9+hV9Igt6QQ9s6x16Ajhy4jdu8UJs3Uhj8gp++QB/+w5+CAZ//v5/DgR++BF+7RF87TJz5i9zbRM+dA4yFyB58xl8+gh/Dw99Ng9yRhtmVi1S5lZZtmXr0l23uGn71GO92Ph4FuR6gvIKhPfmh/Pb9f5+j9MkiP/Xgf4I8gR+3mo9dyPmdyfoThJjLAx3MgWL2xCI/TCLFh+HKQ6JMwaM5DNx5h946BF76gh97wJ+9f9/8gZ+5xt53Cxy1DtozUhbzU5WMGPBSmbvXA5XygGN6Q+EovhWpwGlgQMIiwfQ/4jW/4jW/4jW/4jW/4jWAIjWAIjWAIjW/4jWAYjWAIjWAIjWAIjWAIjW/ojW/IjW+YnV/ojXCIbeEIbihPbnhfnhrAOh0AmL4xCF9xOD+RGC/RGCBhCCFBCEKw+JXAqpef/ae/3ie+0aYONOTeFgNd9uFtx4E9x4B+F7/uJ7/ON87eB5z91wq9tXjuAvg+wGg/3qhv/epAaowgqR1w+J7RGE9xCCAhCCEQ+DIw+HOg6QYQuveQPZfALnffYXae9FWO5aQuxrJOp4Gup6Ce59+u5+8O993e15wepsoupTi+0ugvYJggbuhwfZmwqzsgycyA6P4A+G9A6CCQ6CHw6GNQ6OTA2bZwy2eAnXfQjtfgMScwA2ZABOUP9jN/5zI/56DAB+9QB/4QB7yv9zsf5jmv5Lif8sggMMgg3xiQ3Vlg27qA2lvg2U1w2I8g2CDg2CKQ2IQg2UWA2lag27dw3Vfg3xfg0Pdw0rag1FWA1bQg1sKQ14Dg1+8g1+1w14vg1sqA1blg1FiQ0rgg0Pgw3xiQ3Ulg26qQ2lvw2U2A2I8g2CDg2CKA2IQQ2UVw2lag27dw3UfQ3xfQ0Pdw0sag1FVw1bQQ1sKA14Dg1+8g1+2A14vw1sqQ1blg1FiQ0sgw0Pgw3xig3Ulw26qQ2kwA2T2A2I8w2CDQ2CKA2IQA2TVw2kaQ26dg3UfQ3xfQ0Pdg0saQ1GVw1cQA1tKA14DQ1+8w1+2A14wA1tqQ1clw1Gig0sgw0Pgw3xig3Ulw26qg2kwA2T2A2I8w2CDQ2CKA2IQA2TVw2kaQ26dg3UfQ3xfQ0Pdg0saQ1GVw1cQA1tKA14DQ1+8w1+2A14wA1tqQ1clw1Gig0sgw0Pgw3xig3Ulw26qg2kwA2T2A2I8w2CDQ2CKA2IQA2TVg2kaQ26dg3UfQ3xfQ0Pdg0saQ1GVw1cQA1tKA14DQ1+8w1+2A14wA1tqg1clw1Gig0sgw0Pgw3xig3Ulw26qQ2kvw2T2A2I8w2CDQ2CKA2IQQ2TVw2kaQ26dg3UfQ3xfQ0Pdg0saQ1GVw1cQQ1tKA14DQ1+8w1+2A14vw1tqQ1clw1Gig0sgw0Pgw3xig3Ulw26qQ2kvw2U2A2I8g2CDg2CKA2IQQ2UVw2kaQ26dg3UfQ3xfQ0Pdw0saQ1GVw1cQQ1sKA14Dg1+8g1+2A14vw1sqQ1clw1Gig0sgw0Pgw3xiQ3Ulw26qQ2lvw2U2A2I8g2CDg2CKA2IQQ2UVw2laQ26dw3UfQ3xfQ0Pdw0sag1FVw1bQQ1sKA14Dg1+8g1+2A14vw1sqQ1blw1GiQ0sgw0Pgg3xiQ3Vlg27qA2lvg2U1w2I8g2CDg2CKA2IQQ2UWA2lag27dw3Vfg3xfg0Pdw0rag1FWA1bQg1sKQ14Dg1+8g1+1w14vw1sqA1blg1FiQ0rgg0Pgg3xiQ3Vlg27qA2lvg2U1w2I8g2CDg2CKQ2IQg2UWA2lag27dw3Vfg3xfg0Pdw0rag1FWA1bQg1sKQ14Dg1+8g1+1w14vg1sqA1blg1FiQ0rgg0Pgg3xiQ3Vlg27qA2lvg2U1w2I8g2CDg2CKQ2IQg2UWA2lag27dw3Vfg3xfg0Pdw0rag1FWA1aQg1sKQ14Dg1+8g1+1w14vg1sqA1blg1FiQ0rgg0Pgg3yiQ3Vlg28qA2mvg2U1w2I8g2CDg2CKQ2IQg2UWA2mag28dw3Vfg3yfg0Odw0rag1EWA1aQg1sKQ14Dg1+8g1+1w14vg1sqA1alg1EiQ0rgg0Ogg3yiQ3Wlg28pw2mvQ2V1w2J8g2CDg2CKQ2JQw2VWQ2mag28dw3Wfg3yfg0Odw0qaw1EWQ1aQw1rKQ13Dg1+8g1+1w13vQ1rpw1alg1EiQ0qgg0Ogg3yiQ3WlQ28pw2mvQ2V1w2J8g2CDg2CKQ2JQw2VWQ2maw28dw3Wfg3yfg0Odw0qaw1EWQ1aQw1rKQ13Dg1+8g1+1w13vQ1rpw1alQ1EiQ0qgg0Ogg3yiQ3WlQ28pw2mvQ2V1w2J8g2CDg2CKQ2JQw2VWQ2maw28dw3Wfg3yfg0Odw0qaw1EWQ1aQw1rKQ13Dg1+8g1+1w13vQ1rpw1alQ1EiQ0qgg0O","J":"AwAAAAMAAAADAAAAAwAAAAMAAAADAAAAAwAAAAMAAAADAAAAAwAAAAMAAAADAAAAAwAAAAMAAAADAAAAAwIAAAMAAAADAgAAAwAAAAMCAAADAgAAAwIAAAMCAAACAwAAAgMAAAMAAAADAgAAAwAAAAMAAAADAgAAAwAAAAMCAAADAAAAAwAAAAMCAAADAgAAAwAAAAMAAAADAgAAAwAAAAMAAAADAgAAAwAAAAMCAAADAgAAAwAAAAIDAQACAwAAAgMAAAIDAQACAQMAAgMAAAIDAAACAwEAAgEDAAIDAAACAwAAAgEDAAIDAAACAQMAAgEDAAIDAAACAQMAAgMAAAIDAQACAwAAAgMBAAIDAAADAgAAAwIAAAIDAAACAwAAAwIAAAIDAAACAwAAAwIAAAIDAAACAwAAAwIAAAMCAAACAwAAAwIAAAIDAAABAgUAAQUCAAEFAgABBQIAAQUCCgEFCgIBBQoAAQoFAAABAAAAAQoAAAEAAAABCg8AAQoAAAEAAAABAAAAAQAAAAEAAAEFAAIBAAUCAQUAAgEAAAARAAAAEQAAABEAAAARAAAAEQAAABEAAAAREAAAERAAABESAAAREgAAERIQABEQAAAREhAAERASABIAAAASAAAAEgAAABIAAAASAAAAEgAAABESAAAREgAAEhEAABESAAASEQAAERIAABESEAAREAAAEgAAABIAAAASAAAAEgAAABIAAAASAAAAERAAABEQAAAREAAAERAAABEQAAAREAAAERAAABEQAAASAAAAEhEAABIAAAASEQAAEgAAABIAAAASAAAAEhEAABIAAAASEQAAEgAAABIRAAASEQAAEgAAABIRAAASAAAAERAAABEQAAAQEQsAEBEAABEQAAAQEQAAERAAABEQAAAQEQAAEBEAABEQAAAQEQAAERAAABARAAAREAAAEBELABEQAAAQEQsAERIAABIRAAAREgAAERIAABESAAASEQAAEhEAABESAAAREgAAERIAABESAAAREgAAERIAABESAAASEQAAEhEAABIRAAAREgAAERIAABESAAAREgAAERIAABYXFQAWFxUAFhUXABYVFwAWFxUAFhUXABYXFQAWFxUAFhcAABYXAAAWFwAAFhcVABYXAAAWFwAAFhcVABcAAAAXAAAAFwAAABcAAAAXAAAAFwAAABcWAAAXFgAAFxYAABcWAAAWFxUAFhUXABYVFwAXFgAAFwAAABcWAAAXAAAAFwAAABcAAAAXAAAAFwAAABcAAAAXAAAAFwAAABcAAAAWFxUAFhUXABYVFwAWFRcAFxYAABcWAAAXFgAAFwAAABcWAAAXAAAAFxYAABcWAAAXAAAAFxYAABcAAAAWFRcAFhUXABYVFwAWFRcAFhUXABYVFwAWFQAAFhUXABYVFwAWFQAAFhUAABYVAAAWFRcAFhUXABYVAAAWFQAAFhUAABYVAAAWFQAAFhcVABYXAAAXFgAAFxYAABYXFQAWFwAAFxYAABYXAAAXFgAAFxYAABYXAAAXFgAAFxYAABcWAAAWFwAACAAAAAgAAAAIAAAACAAAAAgAAAAIAAAACAcAAAgHAAAIBwAACAcAAAgAAAAIAAAACAAAAAgAAAAIAAAACAAAAAgHAAAIBwAACAAAAAgAAAAIBwAACAcAAAgAAAAIAAAACAAAAAgHAAAIBwAACAAAAAgAAAAIBwAACAAAAAcGAAAHBgAABwYIAAcGCAAHBggABwYIAAcGCAAHBggABwYAAAcGCAAGCwUABgULAAYLBQcGCwcFBgsFAAYLBQcGCwUKBgsFAAYLAAAGCwUHBgUHAAYFBwAGBQcABgAAAAYFAAAGBQcABgcACwYFCwAGBwAABgcAAAcGAAAGBwAABwYAAAYHAAAHBgAABgcAAAcGAAAGBwAABgcAAAYHAAAHBgAABwgGAAgHAAAHCAYACAcAAAgHAAAIBwAACAcAAAcIBgAHCAYACAcAAAcIBgAIBwAACAcAAAgHAAAIBwAACAcAAAgHAAAIBwAABwgAAAcIAAAHCAYABgcLAAYHAAAGBwsABgcAAAYHCwAGBwAABgcAAAYHAAAGBwAADAsNAAwNCwAMCw0ADAsNAAwLDQAMCw0ADQAAAA0AAAANAAAADQAAAA0AAAANAAAADA0LAAwLDQAMDQsADAsNAA0AAAANAAAADQAAAA0AAAANAAAADQAAAA0MAAANDAAADQwAAA0MAAAMDQAADA0AAAwNAAAMDQAADQAAAA0AAAANDAAADQAAAA0MAAANAAAADQAAAA0AAAANAAAADQAAAA0MAAANDAAADQAAAA0MAAAMCw0ACwwAAAwLAAALDAAACwwQAAsMEAALDBAACwwAAA0MAAANDAAADQwAAAwNAAAMDQAADA0LAAwNCwANDAAADQwAAA0MAAAKCwAACgsQAAoLEAAKCxAACg8LEAoPCxAKCwAACgsAAAoAAAAKBQAACgAAAAoFAAAPEAAADxAAAA8KEAsPChALDxQQFQ8UEBUPEAsADwoQCxQPEBUUDxUQFA8QFRQPEBUQCw8KEAsPABALCg8QCw8KBgsFCgYLBQoGCwoFBgsFChUQFA8VEA8UEBUPFBAVDxQQCw8VEBUUDxALDxUGBQsKBgULCgYFAAAGBQAABgUAAAYFCwAGBQAABgULAAYFCwoGCwUKBgsKBQYLCgULBgoFCwYKBQoLBQYFBgoLEAsPABALDwAQDwsAEAAAABALEQ8QDwoLChALDxAVDwAQFQ8AEAARABAUEQAVDxQQFRAPFBUQDxQVEBQPFQ8UEA8VEBQBAAAAAQACAAEAAAABAAAAAQAAAAEAAAABBQAAAQAAAAEACgUBAAoFAQAKAAEAAAABAAAAAQAAAAABCgABAAAAAQAAAAEAAAABAAAAAgMAAAABAAAAAQAAAAEAAAABAAALChAGCwoQBgsKBgUKCwUGCgEFEAoFAQsKBQEQCgUBCwoPAQUKDxQBCgEPBQoPARQKAQ8FAQoFAAEKDwUUFRAAFBUQABQVEAAUFRAAFA8VEBQVDxAPFBAVFA8VEA8UEAoUDxUQDwoQFA8KEBQKDxALCg8QCwoLEA8KCwUGCgsFDw8KFBAKDxABDwoUEAoPEBUPFAoVDxQKFRQPFRAUDxUQFBUAABQPFRAUFRAAFA8VEBQAAAAUFQAACg8BBQoPCxAKCw8QAwAAAAMAAAADAAAAAwAAAAMAAAADAAAAAwIAAAIBAwACAQMAAgMAAAIDAAADAgAAAwIAAAIDAAADAgAAAgMAAAMCAAADAgAAAwIAAAEACgUBAAoPAQAKDwEFAgoBBQIAAQUCAAEFAgACAwAAAgMAAAYFCwoGCwUKCxAKDwsQCg8LCgYQCwoGEBAVDxQQDwsVFRAUDxUUEAAVFBYAFRQQABUUAAAFBgEABQYBAAUGCgsFBgsAAQUCAAEFAAIFAQIGBQEGAgUBAgYFAQIGBQECBgUBAgAFAQIAAQUCAAUBAgAFAQAABQECAAUBAgYFAQYABQYBAAUBBgAFAQIABQECAAUBAgAFAQYABQYBCwUBAAAFAQAAAwIAAAMAAAACAwEAAwIAAAMCAAACAwAAAwIAAAEFCgIBCgUAAQoABQEABQoDAAAAAwAAAAMAAAABCgUABQEAAAABAAAAAQAAAQAAAAABAAAAAQAABQEACgAFAQoAAQAABQoAAQUACgEACgAAFRQPEBUUDxAUAAAAFAAAABQAAAAUAAAAFAAAABQQFQAUAAAAFBAAABQVAAAUFRAAFRQQABUUEAAVFA8AFRQWABQVEAAUFRAAFAAAABQAAAAUFQAAFBUAABQVAAAUFQAAFBUAABQAAAAUAAAAFAAAAAEKDwABCg8AFAAAABQAAAAUAAAAFAAAABQAAAAUAAAAFAAAAAAUAAAUAAAAFAAPAQ8UCgAUDwABFAAPAQAUAQ8ACg8BFAAAABQAAAAUAAAAAA8AAAAAAAAADxQBAA8BAAAPAAAAFA8AAA8AAAAUDwAAFAAAABQAABQAAAAAFAAAFAAAAAAUAAAAAQAAAAEAAAABAAAAFA8BABQPARQAAAAUAAAAFAAPAAAUDwAUAAAAFAAPARQAAAAPFBAVDxQQFQ8KEAsPChALCgULBgoFCwAPChALDwoQCw8UEBUUDxAVDwoAEA8KAAAPCgAQDwoAABQPABAUDwAAFA8QABQPAAAQDwsVDxALABAPFQAPEBUUCgsGEAoFCwYKAAAACgALAAoAAAAKAAAADwoAAA8ACgAPABQADwAAAAoPAAAKDwALDwoAAA8UAAAPABAADxQAAA8UABAUDwAAFA8AABQPAAAUAA8AFA8AAAoLEAYKCxAPCwoQBgsQCg8KCxAGCg8LEAUKBgsFCgEGBQoBAAUKAQAFAQoABQoAAQUKAAAFCgsADxAVAA8QFBUVFBYAFRQQFhUUFgAVFAAAFRQAABUUAAAVFA8AFRQQABUQFA8VEA8UFRQQDxALDwAQCw8AEAsRDxALEQ8QFQ8AEBEVFBARCxUQCw8AEAsRDxAVDxQVFhAAFRYAABUWFAAVFhQAFRYQABUWEAAVFhAAFRYQABUQFg8GBwsABgcLAAYHCwAGBwsABgcAAAYHAAAGBwAABgcAAAsMEAYLBhAKCxAPAAsQAAALDBAACwwQAAsQAAALEAoMCwoMAAsMAAALDAoGCwwAAAsGBQwLDAYACwwGAAsGCgAQFBEAAgEAAAIBFAACAQAAAgEAAAIBAAACAQAAAgEAAAIBAAACAQAAAgEFAAIBAAACAQAAAgEFAAIBAAALEAAACxAAAAsQDwYLBgoQCwYKAAsGBQwLCgYQCwYKEAsGCgwLBgoACxAAAAsQDwwLEAAACwoQBgwLAAAMCwAADAsAAAsMAAALDAAACwwAAAwNCwAMDQAADA0LAAwNAAAMDQsADA0AAAwLAAAMCwAADAsAAAwLAAALDAAACwwAAAwLAAAMCw0ACwwAAAwLAAALDAAADA0AAAwNAAAMDQAADA0LAAsMAAALDAAACwwAAAsMAAALDAAACwwAAAsMAAAGBwsABwgGAAcIBgAHCAYABwgGAAcIBgAHCAYABwYIAAcIBgAHBggABwYIAAcGCAAQERUAEBELABARFQAQEQAAEBEVABARAAAQEQsAEBELABARCwAMDQsADA0LAAwNCwAREAAAFRYAABUWAAAVFgAAFRYAABUWAAAVFgAAFRYQABUWEAAVFhAAFA8QABQADwAADxQAFA8VEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABQAAAAPAAAAFAAAABQAAAAAAAAADwAAAAAAAAECBQABAgAAAQIFAAIBAAACAQUAAgEFAAIBBQACAQUAAgEAAAECFAABAgAAAgEAAAECAAACAQAAAQIAAAIBAAABAgAAAgEAAAIBAAABAgAAAQIAAAECBQABAgAUAQACAAEAAgABAAIAAQACAAEAAgABBQIAAQIFAAIBBQACAQUAAgEFAAIBBQABAgUAAQUCAAECBQACAQUAFBUQABQVEAAUFRAAFBUQABQVEAAUFQ8QFBUQDxQPFRAPEBQVFBUQDw8QFRQPEAoVEA8LFQoPEAsQDwoLCgsQDwoLEA8LChAPCwoQDxQVEAAUDwABFA8AABQPAQAPFAoBCg8FAQoFDwEKBQsBCgULDwoFCwYKDwsQBQYBAAUGAQAFBgEAERASABESEAASEQAAERIQABIRAAASAAAAERAAABEQAAASAAAAEhEAABEQAAAQEQsAEhEAABYXFQAXFgAAFwAAABYXFQAWFxUAFhcVABYVFwAXAAAAFxYAABYVFwAWFQAAFxYAABcWAAAIBwAACAcAAAgHAAAIAAAABwgGAAcIBgAHBggACAAAAAYFBwAHBggABgcAAAcIAAAIBwAACAcAAAgHAAAMDQsADAsNAA0MAAANDAAADA0LAA0AAAANDAAADAsNAAwLDQALDAYACwwAAAwNAAAMDQAADQwAAA0MAAAPFBAVCg8LEAoFCwAUDxAVEAsPChALCg8QCw8AAQIFABQAAAAUFQAAAQIAAAEAAgAVFBAABgUKAAYFCgEFAQYCBQECBgUBBgAFAQIABQECAAUBAgYBAgUAAQACBQAUAAAAFAAAAAAAAAAUAAAAAAAAFAAAABQAAAAUDxAVDwoQCxUQDxQVEBQPFRYUABUWEAAGBwAACwYKBQsMAAAGBwAABwYIAAcIBgAAAAAAAAAAAAAAAAAAAAAAAQAAABQVAAAUFRAABQECAAUBAgAVFBAPFRQQABAPCxUQDxUUFRAUDxALCg8LCgYFCwoQBgsKEA8LCgYFEAsPCgsQCg8QCwoPBQYBAAUGCwAUFRAAFBUAAA8KEAsPChALDxQVEBQPFRAKBQsGBQoGCwoPCxAKCxAGDxALFQ8QFRQUFQ8QBQYKCwYFCwoGBQsKBgULCgYFCgsGBQoLBgsFCgUBBgIFAQoCBQECCgUBCgIFBgsKBQYKCwYFCwoFBgoLBQYKCwUGCgsGBQsKBgULCgUBCgYFAQoGBQYBAgUGAQAFAQYKBQoBBgUKBgEFBgoBBQYBCgUGAQIFAQYCAQUCCgIDAAACAwAAAgEFAAIBBQABAAoAAQIAAAAAAAAAAAAAABQAABQADwEUAAAAAAAAAAAAAAABAgAAAQIFABARCwAVFhAABQYKAAUGCgsKBQAADxQAAAUGCgsFCgYLBQoGCwUKCwYLBgoFCwYKBQsGCgULBQoGBQoLBgUKBgsFCgYLBQoBBgUKAQYFAQoCAQUKAgEFAgoBAgUABQECAAUGAQAAAAAADwoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAAAZGgAAGRoAABkaAA==","W":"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/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA8A8AAPAPAADwDwAA8A8AAPAPAADwDwAA8A8AAPAPAADwDwAA8A8AAPAPAADwDwAA8A8AAPAPAADwDwAA8A8AAPAPAADwDwAA8A8AAPAPAADwDwAA8A8AAPAPAADwDwAA8A8AAPAPAADwDwAA8A8AALJMAACyTAAAskwAALJMAACyTAAAskwAALJMAACyTAAAskwAALJMAACyTAAAskwAALJMAACyTAAAskwAALJMAACyTAAAskwAALJMAACyTAAAskwAALJMAACyTAAAskwAALJMAACyTAAAskwAALJMAABNsgAATbIAAE2yAABNsgAATbIAAE2yAABNsgAATbIAAE2yAABNsgAATbIAAE2yAABNsgAATbIAAE2yAABNsgAATbIAAE2yAABNsgAATbIAAE2yAABNsgAATbIAAE2yAABNsgAATbIAAE2yAABNsgAACvUAAAr1AAAK9QAACvUAAAr1AAAK9QAACvUAAAr1AAAK9QAACvUAAAr1AAAK9QAACvUAAAr1AAAK9QAACvUAAAr1AAAK9QAACvUAAAr1AAAK9QAACvUAAAr1AAAK9QAACvUAAAr1AAAK9QAACvUAAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA4B8AAOAfAADgHwAA4B8AAOAfAADgHwAA4B8AAOAfAADgHwAA4B8AAOAfAADgHwAA4B8AAOAfAADgHwAA4B8AAOAfAADgHwAA4B8AAOAfAADgHwAA4B8AAOAfAADgHwAA4B8AAOAfAADgHwAA4B8AAJRrAACUawAAlGsAAJRrAACUawAAlGsAAJRrAACUawAAlGsAAJRrAACUawAAlGsAAJRrAACUawAAlGsAAJRrAACUawAAlGsAAJRrAACUawAAlGsAAJRrAACUawAAlGsAAJRrAACUawAAlGsAAJRrAAA4xwAAOMcAADjHAAA4xwAAOMcAADjHAAA4xwAAOMcAADjHAAA4xwAAOMcAADjHAAA4xwAAOMcAADjHAAA4xwAAOMcAADjHAAA4xwAAOMcAADjHAAA4xwAAOMcAADjHAAA4xwAAOMcAADjHAAA4xwAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AA==","I":"AAABAAIAAgABAAMABAACAAUABQACAAMAAwABAAYABgABAAcABQADAAgACAADAAYACQAKAAsACwAKAAwADQALAA4ADgALAAwADwAQABEAEQAQABIAEQATABQAFAATABUAFgAXABgAFwAWABQAGQAaABsAGwAaABMAHAAdAB4AHgAdAB8AIAAhACIAIgAhACMAJAAlACYAJgAlACcAGwATABIAEgATABEAKAApACoAKgApACsAGgAZACwALAAZAC0ALgAvADAALwAuADEAMgAzADQAMwAyADUANgA0ADcANAA2ADIAOAA5ADcANwA5ADYAOgA7ADgAOAA7ADkAPAA9AD4APgA9AD8AQABBAEIAQgBBAEMAKgAFACgAKAAFAAgABwABAB4AHgABABwACQAtAAoACgAtABkADQAOABAAEAAOABIAGQAbAAoACgAbAAwAEgAOABsAGwAOAAwARAAaAEUARQAaACwAGgBEABMAEwBEABUAOABGADoAOgBGAEcASABJAEoASgBJAEMASwBMAE0ATABLAE4ATwBQAFEAUQBQAFIADwAUABYAFAAPABEAUQAfAE8ATwAfAB0AKwBOAEsATgArACkAUwBUAFUAVQBUAFYAVwBYAFkAWQBYAFoAWQBWAFcAVwBWAFQAWwBcAF0AXABeAF8AYABhAGIAYgBhAGMAZABlAGYAZgBlAGcAaABpAGoAagBpAGsAbABoAG0AbQBoAGoAbgBvAHAAcABvAHEAcgBzAHQAdABzAHUAbwBzAHEAcQBzAHIAdgB3AHgAeAB3AHkAdgB4AHoAegB4AHsAfAB9AHQAdAB9AHIAfgB/AIAAgAB/AIEAcACCAG4AbgCCAIMAhACFAIYAhgCFAIcAhACIAIUAhQCIAIkAagBrAIoAigBrAIsAdQBzAIwAjABzAI0AcwBvAI0AjQBvAI4AbwBuAI4AjgBuAI8AgwCQAG4AbgCQAI8AagCKAG0AbQCKAJEAkgCTAJQAlACTAJUAkwCSAJYAlgCSAJcAmACZAJoAmgCZAJsAmgCbAJwAnACbAJ0AngCfAKAAoACfAKEAngCZAJ8AnwCZAJgAogCjAKQApACjAKUApgCnAKMAowCnAKUAqACpAKoAqgCpAKsArACtAKkAqQCtAKsArgCvAKwArACvAK0AsACxAK4ArgCxAK8AsgCiALMAswCiAKQAhwChAIYAhgChAJ8AnACJAJoAmgCJAIgAnwCYAIYAhgCYAIQAmgCIAJgAmACIAIQAdgCSAHcAdwCSAJQAkgB2AJcAlwB2AHoAgQC0AIAAgAC0ALUAcQByALYAtgByAH0AtwC4ALkAuQC4ALoAcAC7AIIAggC7ALwAaQBoAL0AvQBoAL4AbAC/AGgAaAC/AL4AcQC2AHAAcAC2ALsAtAC3ALUAtQC3ALkAwADBAMIAwgDBAMMAwwDBAMQAxADBAMUAvgDBAL0AvQDBAMAAxQDBAL8AvwDBAL4AtACBALYAtgCBALsAtgB9ALQAtAB9ALcAfQB8ALcAtwB8ALgAvAC7AH8AfwC7AIEAxgDFAMcAxwDFAL8AyADJAMAAwADJAL0AygDLAMwAzADLAM0AzgDKAM8AzwDKAMwA0ADRANIA0gDRANMAygDUAMsAywDUANUAygDOANQA1ADOANYA0gDXANAA0ADXANgA2QDaANsA2wDaANwA3QDZAN4A3gDZANsA3wDgAOEA4QDgAOIA4wDkANgA2ADkAOUA5gDnAOgA6ADnAOkA6gDrAOwA7ADrAO0A6gDuAOsA6wDuAO8A5wDmAPAA8ADmAOAA4ADfAPAA8ADfAPEA8gDRAPMA8wDRAPQA0QDQAPQA9ADQAPUA2ADlANAA0ADlAPUA9gD3AOIA4gD3APgA+QD6APsA+wD6APwA+gD5AP0A/QD5AP4A6ADpAP8A/wDpAAABzQABAcwAzAABAQIBAwEBAQQBBAEBAc0A8wD0AAUBBQH0AAYB9AD1AAYBBgH1AAcB9QDlAAcBBwHlAAgB5QDkAAgBCAHkAAkBzAACAc8AzwACAQoB7QAAAewA7AAAAekA7wDuAPEA8QDuAPAA6QDnAOwA7ADnAOoA8ADuAOcA5wDuAOoA2QD5ANoA2gD5APsA/gD5AN0A3QD5ANkAAgEBAQsBCwEBAQwBAQEDAQwBDAEDAQ0BBQEGAQ4BDgEGAQ8BDwEGARABEAEGAQcBEAEHAREBEQEHAQgBEQEIARIBEgEIAQkBCgECARMBEwECAQsB4wDYABQBFAHYANcA1wDSABUBFQHSAPcAFgEXAfoA+gAXAfwAGAHTAPIA8gDTANEA1AAZAdUA1QAZARoBGwEZAdYA1gAZAdQAFgEcARkBGQEcARoBFwEWARsBGwEWARkBHQEeAR8BHwEeARUB4QDiACABIAHiAPgA9wD2ABUBFQH2AB8B0wD4ANIA0gD4APcAGAEgAdMA0wAgAfgAFQEeAdcA1wAeARQBIQEXASIBIgEXARsB4ADmAOIA4gDmAPYA+gD9ABYBFgH9ABwB/wAdAegA6AAdAR8B5gDoAPYA9gDoAB8BIwEkASUBJQEkASYBIwElAScBJwElASgBKQEqASsBKwEqASwBLQEuAS8BLwEuATABLQExAS4BLgExATIBKwEzASkBKQEzATQBNQE2ATMBMwE2ATcBOAE5AToBOgE5ATsBOQE4ATwBPAE4AT0BPgE1ASsBKwE1ATMBPgErAT8BPwErASwBNwE2AUABQAE2AUEBQgFDAUQBRAFDAUUBRgFHAUgBSAFHAUkBQwFKAUUBRQFKAUsBMAFBAS8BLwFBATYBMgExAT8BPwExAT4BNgE1AS8BLwE1AS0BPgExATUBNQExAS0BIwE4ASQBJAE4AToBPQE4AScBJwE4ASMBTAFNAU4BTgFNAU8BUAFMAVEBUQFMAU4BUgFTAVQBVAFTAVUBVgFXAVgBWAFXAVkBWgFWAVsBWwFWAVgBTwFNAVwBXAFNAV0BQgFeAUMBQwFeAV8BYAFhAUIBQgFhAV4BYgFjAWQBZAFjAWUBYgFmAWMBYwFmAWcBZgFHAWcBZwFHAWgBRwFGAWgBaAFGAWkBSgFDAWoBagFDAV8BawFsAW0BbQFsAW4BNAFsASkBKQFsAW8BcAFxAXIBcgFxAXMBdAFwAXUBdQFwAXIBcQFwAXYBdgFwAXcBcAF0AXcBdwF0AXgBeQF6AXsBewF6AW4BbwF8ASkBKQF8ASoBewFuATQBNAFuAWwBbwFsAX0BfQFsAWsBfAFvAX4BfgFvAX0BbQFuAX8BfwFuAXoBgAGBAV4BXgGBAV8BYQGCAV4BXgGCAYABgwGEAWMBYwGEAWUBhQGDAWcBZwGDAWMBhgGFAWgBaAGFAWcBhwGGAWkBaQGGAWgBgQGIAV8BXwGIAWoBdgF3ATwBPAF3ATkBOwE5AXgBeAE5AXcBewE3AXkBeQE3AUABewE0ATcBNwE0ATMBiQGKAYsBiwGKAYwBjQGJAY4BjgGJAYsBjwGQAZEBkQGQAZIBjwGRAZMBkwGRAZQBlQGWAZcBlwGWAZgBmQGaAZsBmwGaAZwBmQGdAZoBmgGdAZ4BnwGgAaEBoQGgAaIBowGkAaUBpQGkAaYBpwGoAaABoAGoAakBqgGrAawBrAGrAa0BrQGrAa4BrgGrAa8BsAGnAZ8BnwGnAaABsAGfAbEBsQGfAbIBqAGzAakBqQGzAbQBtQG2AbcBtwG2AbgBmwGcAagBqAGcAbMBngGdAbEBsQGdAbABqAGnAZsBmwGnAZkBsAGdAacBpwGdAZkBqwGqAY8BjwGqAZABqwGPAa8BrwGPAZMBuQG6AbsBuwG6AbwBvQGyAaEBoQGyAZ8BvgG/Aa0BrQG/AawBwAHBAcIBwgHBAcMBrgHEAa0BrQHEAb4BqQG0AcUBxQG0AcYBoAGpAaIBogGpAcUBxwHIAckByQHIAcoByAHLAcoBygHLAcwByAHHAc0BzQHHAc4BzwHQAdEB0QHQAdIB0wHUAdUB1QHUAdYB1AHTAdcB1wHTAdgB2QHTAdoB2gHTAdUB2wHcAd0B3QHcAd4B3wHgAeEB4QHgAeIBUAHjAUwBTAHjAeQB5QHmAeMB4wHmAeQB5wHoAekB6QHoAeoB6gHrAewB7AHrAe0B7gFNAeQB5AFNAUwBXQFNAe8B7wFNAe4BXQHwAfEB8QHwAfIB8wFWAfQB9AFWAVoBVwFWAfUB9QFWAfMBUgFXAfYB9gFXAfUBUwFSAfcB9wFSAfYB+AH5AfoB+gH5AfsB+wH5AfwB/AH5Af0B3wH+AeAB4AH+Af8BAAIBAv4B/gEBAgICAwLfAQQCBALfAeEBBQIGAgcCBwIGAggCCQIKAgsCCwIKAgwCDQIJAg4CDgIJAgsCDwJnABACEAJnAGUAEQJgABICEgJgAGIAEwIPAhQCFAIPAhACZgBnABUCFQJnABYCZwAPAhYCFgIPAhECDwITAhECEQITAmAAWQBaABcCFwJaABgCGQIaAhsCGwIaAhwCGgIZAlwAXAAZAh0CHgIcAh8CHwIcAhoCFAIgAhMCEwIgAiECYQBgACECIQJgABMCXABbABoCGgJbAB8CNwAiAjgAOAAiAkYAGAA0ADMANAAYABcAPQBSAD8APwBSAFAANAAXADcANwAXACICTQAwAC8AMABNAEwAFQAiAhQAFAAiAhcARQBHAEQARABHAEYAIgIVAEYARgAVAEQAIwIkAiUCJQIkAiYCJQImAmMAYwAmAmIAJwIoAikCKQIoAioCKwIsAi0CLQIsAi4CLwIwAjECMQIwAjICKwIzAjQCNAIzAjUCNgI3AjgCOAI3AjkCOAI6AjYCNgI6AjsCPAI9Aj4CPgI9Aj8CPgJAAjwCPAJAAkECQAJCAkECQQJCAkMCKgJEAkUCRQJEAkYCRwJIAkkCSQJIAkoCSwJHAkwCTAJHAkkCTAJNAksCSwJNAk4CTwJQAlECUQJQAlICUwJPAlQCVAJPAlECLQJVAisCKwJVAjMCVgJGAlcCVwJGAkQCWAJZAgQABABZAgIAWgIAAFkCWQIAAAIAWwJcAl0CXQJcAl4CXwJgAmECYQJgAmICAABaAlsCWwJaAlwCYwIkAGQCZAIkACYAZQJmAmcCZwJmAmgCXQJeAmkCaQJeAmoCHQJrAmwCbAJrAm0CbgJvAnACcAJvAnECcgJhAnMCcwJhAmICdALuAXUCdQLuAeQBdgJ3AngCeAJ3AnkCegJ7AuoB6gF7AusBfAJ6AugB6AF6AuoBfQJ+An8CfwJ+AoACgQLyAYICggLyAfAB9QHzAYMCgwLzAYQChQJkAIYChgJkAGYAhwKIAokCiQKIAooCiwKHAowCjAKHAokCjQKLAo4CjgKLAowCjwKQApECkQKQApICkwKQApQClAKQApUCkAKPApUClQKPApYClwKWApgCmAKWAo8CmQKaApUClQKaApQCmwKZApYClgKZApUCnAKbApcClwKbApYCIwAhAJ0CnQIhAJ4CQgBDAJ8CnwJDAEkAoAIiAKECoQIiACMAQQCiAkMAQwCiAkoAagJyAmkCaQJyAnMCowJIAKECoQJIAEoAoQIjAKMCowIjAJ0CWACkAqUCpQJaAFgApQKmAloAWgCmAhgCFwKnAlkAWQCnAlYAoQJKAKACoAJKAKICqAKpAiEAIQCpAp4CIACqAiEAIQCqAqgCqwI0AqQCpAI0AqUCNAI1AqUCpQI1AqYCFQKsAmYAZgCsAoYCEgJiAK0CrQJiACYCrQImAq4CrgImAiQCEgKvAhECEQKvAhYCrQKwAhICEgKwAq8CsAKtArECsQKtAq4CFQIWArICsgIWAq8CsAKzAq8CrwKzArICswKwArQCtAKwArECtQKyArYCtgKyArMCtgKzArcCtwKzArQCuAK5Ag0CDQK5AgkCugK7ArwCvAK7Ar0CvgK/AsACwAK/AsECwgLDAr4CvgLDAr8CxALFAsYCxgLFAscCyALJAsICwgLJAsMCuwLKAr0CvQLKAssCzAK+As0CzQK+AsACvgLMAsICwgLMAs4CzwI5AtAC0AI5AjcCuwK6AtEC0QK6AtICygK7AtMC0wK7AtECMQIyAtQC1AIyAtUC1gLXAtgC2ALXAtkC1wLaAtkC2QLaAtsC0QLSAtwC3ALSAt0C0wLRAt4C3gLRAtwC3wLVAuAC4ALVAjIC4ALhAt8C3wLhAuIC4wLkAl4AXgBsAuMC2ALZAuUC5QLZAuYC5wLmAtsC2wLmAtkC6ALpAuoC6gLpAusC7ALtAu4C7gLtAu8C8ALxAu8C7wLxAu4C8gLzAvQC9ALzAvUCXwD2AvcC9wL2AvgC+QLkAvoC+gLkAuMC6gLrAvkC+QLrAuQC8gL7AtwC3AL7At4C8ALvAvwC/ALvAv0C/gL9Au0C7QL9Au8C/QL+Av8C/wL+AgAD/AL9AgEDAQP9Av8CAgMDA94B3gEDA90BBAMFA9YB1gEFA9UByQEGA8cBxwEGAwcD1gEIAwQDBAMIAwkDCgMCAwsDCwMCA94BDAMNAw4DDgMNAw8DEAMRAxIDEgMRAxMDFAMVAxYDFgMVAxcDFQMUAwMCAwIUA98BGAMZA8kByQEZAwYD0QEaA88BzwEaAxsDHAMdA9EB0QEdAxoDHgMfAyADIAMfAyEDGgMiAxsDGwMiAyMDHQMkAxoDGgMkAyIDDwMeAyUDJQMeAyADDgMPAyYDJgMPAyUDJwMoAyUDJQMoAyYDEQMpAxMDEwMpAyoDEwMqAysDKwMqAywDEgMTAy0DLQMTAysDLgMvAzADMAMvAzED+wH8ATADMAP8AS4DMgMYA8oBygEYA8kBygHMATIDMgPMATMDNAOaAjUDNQOaApkCNgM1A5sCmwI1A5kCNwM2A5wCnAI2A5sCsgI4AxUCFQI4A6wCsgK1AjgDOAO1AjkDNwM6AzYDNgM6AzsDPAPUAT0DPQPUAdcB1AE8A9YB1gE8AwgDfgJ9Aj4DPgN9Aj8DQAN+AkEDQQN+Aj4DxgLHAkIDQgPHAkMDRAO5AkIDQgO5AsYCRQMJAkQDRAMJArkCCQJFAwoCCgJFA0YDRwN9AkgDSAN9An8CSQNKA0sDSwNKA0wDTQPpAewB7AHpAeoB7AHtAU4DTgPtAU8D7QFJA08DTwNJA0sD6wFQA+0B7QFQA0kDAAIUAwUCBQIUAxYD/gECAv8B/wECAlED/gHfAQACAALfARQDBQIHAgACAAIHAgECBgIFAlIDUgMFAhYDUwNUAz8DPwNUAz4DVQNWA0MDQwNWA0IDQgNWA0QDRANWA1cDRANXA0UDRQNXA1gDRQNYA0YDRgNYA1kDWgNTA1sDWwNTAz8DTwFcA04BTgFcA10DXgNfA1UBVQFfA1QBXwNgA1QBVAFgA1kBYANhA1kBWQFhA1gBYQNiA1gBWAFiA1sBXANPAWMDYwNPAVwBZAO5AWUDZQO5AWYDuQG7AWYDZgO7AWcDaANpA2oDagNpA2sDawNpA2wDbANpA20DbANtA24DbgNtA28DbgNvA3ADcANvA3EDcgNkA3MDcwNkA2UD7AFOA00DTQNOA3QDMQB1A3YDdQMxAC4ANQB3A3gDdwM1ADIAMgB5A3cDeQMyADYANgB6A3kDegM2ADkAegM5AHsDewM5ADsAfAM8AH0DfQM8AD4AQgB+A0AAQAB+A38DfQM+AIADgAM+AGACfgNCAIEDgQNCAJ8CgANgAoIDggNgAl8CgwOEA4UDhQOEA3YChgOHA3MDcwOHA4gDiQNlA4UDhQNlA2YDeAKJA3YCdgKJA4UDeAKKA4kDiQOKA4YDiQOGA2UDZQOGA3MDiwNuA4wDjANuA3AD+wGLA/oB+gGLA4wDjQOOA48DjwOOAzEDagNrA40DjQNrA44DbAOQA2sDawOQA44DkAMwA44DjgMwAzEDkANsA4sDiwNsA24DMAOQA/sB+wGQA4sDkQOSA4wBjAGSA4sBkgOTA4sBiwGTA44BkgORA5QDlAORA5UDkwOSA5YDlgOSA5QDlwOYA5kDmQOYA5oDlwObA5gDmAObA5wDnQOeA58DnwOeA6ADnQOfA7cBtwGfA5gBngOdA6EDoQOdA6IDtwG4AZ0DnQO4AaIDtwGYAbUBtQGYAZYBngOjA6ADoAOjA6QDpQOVA6YDpgOVA5EDowOeA6cDpwOeA6EDwAHCAaQBpAHCAaYBowGlAagDqAOlAakDqgOcA6sDqwOcA5sDrAO6AWQDZAO6AbkBaAOtA2kDaQOtA64DrgOvA2kDaQOvA20DbQOvA28DbwOvA7ADbwOwA3EDcQOwA7EDsgOsA3IDcgOsA2QDXQOAAbMDswOAAYIBtAO1A2sBawG1A30BtQO2A30BfQG2A34BcgFzAbcDtwNzAbgDdQFyAbkDuQNyAbcDugO0A20BbQG0A2sBfwG7A20BbQG7A7oDtQO0A7wDvAO0A70DvAO+A7UDtQO+A7YDRAFFAbgDuANFAbcDRQFLAbcDtwNLAbkDvQO0A0kBSQG0A7oDugO7A0kBSQG7A0gBvQNJAWYBZgFJAUcBvgO8A2QBZAG8A2IBvAO9A2IBYgG9A2YBvwPAA6UApQDAA6QApwDBA6UApQDBA78DwgPDA6sAqwDDA6oArQDEA6sAqwDEA8IDrwDFA60ArQDFA8QDxQOvAMYDxgOvALEAwAPHA6QApADHA7MApQGmAcgDyAOmAckDyAPKA6UBpQHKA6kDiQGXA4oBigGXA5kDiQGNAZcDlwONAZsDyQOmAZcBlwGmAcIByQOXAZ8DnwOXAZgBoAOkA8gDyAOkA8oDyAPJA6ADoAPJA58DwgHDAZcBlwHDAZUBigCLAKIAogCLAKMAiwDLA6MAowDLA6YAjACNAKgAqACNAKkAjQCOAKkAqQCOAKwArACOAK4ArgCOAI8ArgCPALAAsACPAJAAkQCKALIAsgCKAKIAmQC1AJsAmwC1ALkAwgDDAJYAlgDDAJMAkwDDAJUAlQDDAMQAmwC5AJ0AnQC5ALoAoAB+AJ4AngB+AIAAngCAAJkAmQCAALUAzAPNAwwBDAHNAwsBzgPMAw0BDQHMAwwBzwPQAw8BDwHQAw4B0QPPAxABEAHPAw8B0gPRAxEBEQHRAxAB0wPSAxIBEgHSAxEBzQPUAwsBCwHUAxMB2wG/AtwB3AG/AsMCvwLbAcECwQLbAdUDKwO6Ai0DLQO6ArwCLAPSAisDKwPSAroC3QLSAtYD1gPSAiwDKgPXAywDLAPXA9YD3AHYA94B3gHYAwsD+gP5A+AD+wP6A+ID4gP6A+AD5QP8A+MD4wP8A/0D/QP+A+MD4wP+A+cD/gP/A+cD5wP/A+oD4gPqA/sD+wPqA/8DCAQJBAoECgQJBAsEDAQNBCMCIwINBCQC+AP3AwwEDAT3Aw0EDQQOBCQCJAIOBK4C9wP5Aw0EDQT5Aw4E+QP6Aw4EDgT6Aw8EDgQPBK4CrgIPBLEC+gP7Aw8EDwT7AxAEDwQQBLECsQIQBLQCHwMRBCEDIQMRBBIEEQT9AxIEEgT9A/wDEwQRBBQEFAQRBB8D/gP9AxMEEwT9AxEEFQQTBLcCtwITBBQE/wP+AxUEFQT+AxMEtwK0AhUEFQS0AhAE+wP/AxAEEAT/AxUE+AL2AhYEFgT2AhcEAAQBBBcEFwQBBBYE6AIYBOkC6QIYBBkE7gIaBOwC7AIaBBsE8QIcBO4C7gIcBBoEBwQaBBwE8wIdBPUC9QIdBB4ECgQfBAgECAQfBCAEHwTWAyAEIATWA9cDIQQiBCMEIwQiBCQEJQR2A3UDdgMlBCYEfgMkBH8DfwMkBCIEJAR+AycEJwR+A4EDKAQpBCoEKgQpBCsEKQQsBCsEKwQsBC0ELAQuBC0ELQQuBC8ELgQwBC8ELwQwBDEEMgQzBDQENAQzBDUELAR3A3kDdwMsBCkELgR5A3oDeQMuBCwEMAR6A3sDegMwBC4EMwR8A30DfAMzBDIEKQR4A3cDeAMpBCgEKgQrBDYENgQrBDcEKwQtBDcENwQtBDgELQQvBDgEOAQvBDkELwQxBDkEOQQxBDoENAQ1BDsEOwQ1BDwEPQQhBFUAVQAhBCMEIwQkBD4EPgQkBCcEPwRABEEEQQRABEIEQwQqBEQERAQqBDYEJQRFBCYEJgRFBEYEwgLOAsgCyALOAkcESARJBEoESgRJBEsESQRMBEsESwRMBE0ETgRPBFAEUARPBFEETwRSBFEEUQRSBFMEUgRUBFMEUwRUBFUEVgRXBFgEWARXBFkENwI2AkgESAQ2AkkETARJBDsCOwJJBDYCPQI8Ak4ETgQ8Ak8EUgRPBEECQQJPBDwCVARSBEMCQwJSBEECVwQoAlkEWQQoAicCVwJEAlYEVgREAlcESARaBDcCNwJaBNAC2AJbBNYC1gJbBFwEKgIoAkQCRAIoAlcE4QLgAl0EXQTgAl4ESAJHAi8CLwJHAjACUAJPAlwEXARPAtYCTwJTAtYC1gJTAtcCVQItAl8EXwQtAmAELQIuAmAEYAQuAmEEMAJeBDICMgJeBOACXQReBE4CTgJeBEsCYARhBGIEYgRhBGMEZARiBFYCVgJiBEYCXwRgBGQEZARgBGIESQJKAkACQAJKAkICTAJJAj4CPgJJAkACTQJMAj8CPwJMAj4CUQJSAjgCOAJSAjoCOAI5AlECUQI5AlQCRQJGAmMEYwRGAmIEgQKCAmUEZQSCAmYEzQLAAssCywLAAr0C9AFnBPMB8wFnBIQCPgRTACMEIwRTAFUAaARrAGkEaQRrAGkAyADAAGoEagTAAMIAvwBsAMcAxwBsAGsElgCXAGwEbASXAG0EbABtAGsEawRtAG4EywOLAGgEaASLAGsAbQCRAG4EbgSRAG8EcASUAHEEcQSUAJUAlwB6AG0EbQR6AHsAcgSyAHMEcwSyALMAeQB3AHAEcAR3AJQAaQRpAMkAyQBpAL0AxADFAHQEdATFAMYABAHNAHUEdQTNAMsA/QD+AHYEdgT+AHcEywDVAHUEdQTVAHgEeQTWAHoEegTWAM4AegTOAHsEewTOAM8AfAT7AH0EfQT7APwA/gDdAHcEdwTdAN4AzwAKAXsEewQKAX4E3ADaAHwEfATaAPsAfgQKAX8EfwQKARMB1QAaAXgEeAQaAYAE/AAXAX0EfQQXASEBgAQaAYEEgQQaARwBIgEbAXkEeQQbAdYAHAH9AIEEgQT9AHYEggQ7AYMEgwQ7AXgBPAE9AYQEhAQ9AYUEdQG5A4YEhgS5A4cERAGIBEIBQgGIBGABiQQ6AYIEggQ6ATsBPQEnAYUEhQQnASgBJgEkAYkEiQQkAToBXAFdAYoEigRdAfEBiwRKAYwEjARKAWoBjQRzAY4EjgRzAXEBgwR4AY8EjwR4AXQBjgRxAZAEkARxAXYBjwR0AYYEhgR0AXUBdgE8AZAEkAQ8AYQEigGRBIwBjAGRBJIErgGvAZMEkwSvAZQEqwObA5UElQSbA40BlgSqAZcElwSqAawBrwGTAZQElASTAZQBmASOAZkEmQSOAZMDkgGQAZYElgSQAaoBcgOaBLIDsgOaBJsEnASZA50EnQSZA5oDvwGeBKwBrAGeBJcExAGuAZ8EnwSuAZMEKAOgBCYDJgOgBNkBGwMjA80BzQEjA6EEzwEbA84BzgEbA80BywHIAaEEoQTIAc0B0AHPAaIEogTPAc4BxwEHA84BzgEHA6IEJgPZAQ4DDgPZAdoB0wHZAdgB2AHZAaAEowQSA9UD1QMSAy0D1QPbAaMEowTbAd0BhAOkBHYCdgKkBKUESgNJA6YEpgRJA1ADRgSOAkEEQQSOAqcEUwKoBNcC1wKoBNoCqARTAqkEqQRTAlQCNQSqBDwEPASqBKsErASAAkADQAOAAn4C8AGtBIICggKtBK4ErwSwBLEEkwKSApACRQSNAkYERgSNAo4CkQKSArIEswSwBLQEmAKFApcClwKFAoYCrAKcAoYChgKcApcCtQS2BKoEqgS2BKsE9AL1ArcEtwT1ArgEuQS6BLsEuwS6BB4E9AK3BLwEvQTwAvwCvgQQA6MEowQQAxIDAwO+BN0B3QG+BKMEvwQMA9oB2gEMAw4DBQO/BNUB1QG/BNoBnAKsAjcDNwOsAjgDOAM5AzcDNwM5AzoDRwPABFsDWwPABMEEVAPCBD4DPgPCBEEDwQTDBFsDWwPDBFoDXQOzA04BTgGzA1EBigTEBFwBXAHEBGMDmgRyA4gDiANyA3MDhQNmA4MDgwNmA2cDigPFBIYDhgPFBIcDpgORA5IEkgSRA4wBmQSTA8YExgSTA5YDYwPEBIgBiAHEBMcEhwS5A8gEyAS5A0sByQS4A40EjQS4A3MBiAREAckEyQREAbgDyARLAYsEiwRLAUoBkQSKAZwEnASKAZkDlQSNAZgEmASNAY4BbwSRAHIEcgSRALIAxAB0BJUAlQB0BHEEwgCWAGoEagSWAGwEwQLVA7wCvALVAy0D9QIeBLgEuAQeBLoENgQ3BGQAZAA3BGUANwQ4BGUAZQA4BBACOAQ5BBACEAI5BBQCOQQ6BBQCFAI6BCACOwQ8BB4CHgI8BBwCtgTOBKsEqwTOBBsCpwI9BFYAVgA9BFUAcQKnBIwCjAKnBI4CRAQ2BIUChQI2BGQAzwRaBEoEzwRKBNAEqQRUAs8CzwJUAjkCwALBAr0CvQLBArwC0QSRAtIE0gSRArIERATRBEMEQwTRBNIE0QREBJgCmAJEBIUCkQLRBI8CjwLRBJgC0wTUBE0ETQTUBEsESgRLBNAE0ARLBNQE1QTWBFMEUwTWBFEEUARRBNcE1wRRBNYE2ATVBFUEVQTVBFME2QTaBCkCKQLaBCcC2gTbBCcCJwLbBFkE2gTZBHkCeQLZBNwE1QTYBHsCewLYBN0E1gTVBHoCegLVBHsC1wTWBHwCfALWBHoCWARZBN4E3gRZBNsE2wTaBHcCdwLaBHkC0ATUBIACgALUBH8C1ATTBH8CfwLTBEgD3gTbBN8E3wTbBHcCZwTgBIQChALgBOEE4gTjBMQCxALjBMUCzwTQBKwErATQBIACyQLIAuIE4gTIAuMEBALkBAMCAwLkBOUE5AQJA+UE5QQJAwgDDgLmBA0CDQLmBOcE5gQKA+cE5wQKAwsD/AH9AegE6AT9AekEMwPqBDIDMgPqBOsE6wTqBC4DLgPqBC8D6ATrBPwB/AHrBC4DGAMyA+gE6AQyA+sE7AQ8A+0E7QQ8Az0DPAPsBAgDCAPsBOUEAwLlBBUDFQPlBOwE7gS4AucE5wS4Ag0C4QTvBIQChALvBIMC6ATpBBgDGAPpBBkDFQPsBBcDFwPsBO0EmgI0A+EE4QQ0A+8E2APuBAsDCwPuBOcE4ASUAuEE4QSUApoCRwTjBMgCSgRaBEgElALgBJMCsQRlBGYE7wHuAfAE8ATuAXQC8AR0AvEE8QR0AvIE8QTzBPAE8ATzBPQE8gR0AvUE9QR0AnUC9gT3BPgE+AT3BPkE+gT7BPwE/AT7BP0E+wT+BP0E/QT+BP8E8gT1BAAFAAX1BAEFAgUDBfYE9gQDBfcErwRmBAQFZgSvBLEEZgSCAgUFBQWCAq4ELAIrAqsCqwIrAjQCBgUHBQIFAgUHBQMFAQX6BAAFAAX6BPwECAUJBf4E/gQJBf8EiAL2BIoCigL2BPgECgUGBQsFBgUKBQkF/AT9BPEE8QT9BPME8QTyBPwE/ATyBAAFBgWIAgsFCwWIAgwF+QQNBfgE+AQNBYoCDgVlAg8FDwVlAmcCJQBYAicAJwBYAgQAZgJjAmgCaAJjAmQCQAQQBUIEQgQQBREFzgQSBRsCGwISBRkCEgVrAhkCGQJrAh0CDwVnAjEAMQBnAi8AJgAnACsAKwAnACoAHABbAh0AHQBbAl0CJwAEACoAKgAEAAUAYgJgAj8APwBgAj4AAQAAABwAHAAAAFsCPASrBBwCHAKrBBsCZwJoAi8ALwBoAk0AUABPAHMCcwJPAGkCgAMTBX0DfQMTBTMETwAdAGkCaQIdAF0CJgArAGQCZAIrAEsAXAAdAl4AXgAdAmwCJgRGBEIEQgRGBEEEcAJxAokCiQJxAowCPwBQAGICYgJQAHMCTQBoAksASwBoAmQC1ALVAm0CbQLVAmwC1QLfAmwCbALfAuMC8wLyAt0C3QLyAtwCFAUdBBUFFQUdBBYF+gLjAuIC4gLjAt8C+wLyArwEvATyAvQC/wIAA+UC5QIAAxcF5QLmAv8C/wLmAgED5gLnAgEDAQPnAhgFDwURBQ4FDgURBRAFDwV2AxEFdgMPBTEAFQUZBRQF3QIWBfMC8wIWBR0EuwQeBBQFFAUeBB0EJgQRBXYDEQUmBEIEMwQTBTUENQQTBaoEggMbBYADgAMbBRMFGwW1BBMFEwW1BKoEHAU/BKcEpwQ/BEEE/AIBA70EvQQBAxgFbwIcBXECcQIcBacEDQVwAooCigJwAokCWwTYAhcFFwXYAuUCXAOBAV0DXQOBAYABhAGDAV4DXgODAV8DgwGFAV8DXwOFAWADhQGGAWADYAOGAWEDhgGHAWEDYQOHAWIDYwOIAVwDXAOIAYEBugGsA5UDlQOsA5QDpQO8AZUDlQO8AboBrgOtA6EDoQOtA6cDrwOuA6IDogOuA6EDuAGwA6IDogOwA68DsQOwA7YBtgGwA7gBsgObBJYDlgObBMYElAOsA5YDlgOsA7IDwAO/A08DTwO/A04DTgO/A3QDdAO/A8EDCALDAwcCBwLDA8IDBwLCAwECAQLCA8QDAQLEAwICAgLEA8UDAgLFA1EDUQPFA8YDHQXHA0wDTAPHA0sDxwPAA0sDSwPAA08DzQPMA1MDUwPMA1QDzAPOA1QDVAPOA8IE0APPA1UDVQPPA1YDVgPPA1cDVwPPA9EDVwPRA1gDWAPRA9IDWAPSA1kDWQPSA9MDwwQeBVoDWgMeBdQD1APNA1oDWgPNA1MDiAHHBGoBagHHBIwExwMdBbMAswAdBXME1AMeBRMBEwEeBX8EHQMcAxQEFAQcA7cC7wGtBF0BXQGtBPAB9ATzBB8FHwXzBCAF/QT/BPME8wT/BCAFCgUgBQkFCQUgBf8ECAUHBQkFCQUHBQYFRwJLAjACMAJLAl4EXwBdAFwAXQBfAPcCxAGfBJoDmgOfBJ0ExAGaA74BvgGaA5gDvwG+AZwDnAO+AZgDngS/AaoDqgO/AZwDxQHGAcABwAHGAcEBpAGiAcABwAGiAcUBoQGiAaMBowGiAaQBowGoA6EBoQGoA70BtwIcA7YCtgIcAyEFHwMkAxQEFAQkAx0D1wMqAyIFIgUqAykD3AHDAtgD2APDAskC4gTuBMkCyQLuBNgDuALuBMQCxALuBOIExALGArgCuALGArkCXgDkAl8AXwDkAusCXwDrAvYC9gLrAukC9gLpAhcEFwTpAhkEGQQABBcEVwFSAVkBWQFSAVQBgwIjBfUB9QEjBfYB7wQkBYMCgwIkBSMFJAXvBCUFJQXvBDQDNQMmBTQDNAMmBSUFJgU1AzsDOwM1AzYD0gEhBdEB0QEhBRwDdQLkAScFJwXkAeYBfQJHAz8DPwNHA1sD3wR3AqUEpQR3AnYCigN4AtwE3AR4AnkCdQInBfUE9QQnBSgF9QQoBQEFAQUoBSkFKgX6BCkFKQX6BAEFUAPrAd0E3QTrAXsCKwX7BCoFKgX7BPoELAX+BCsFKwX+BPsELQUIBSwFLAUIBf4ELgUHBS0FLQUHBQgFBwUuBQMFAwUuBS8FAwUvBfcE9wQvBTAF9wQwBfkE+QQwBTEFMQUyBfkE+QQyBQ0FcAINBW4CbgINBTIFKgRDBCgEKARDBDMFNAUzBdIE0gQzBUME0gSyBDQFjQKzBIsChwKLArQEtASLArMErwQEBQwFDAUEBQsFCgUfBSAFHwUKBTUFrQTvAfQE9ATvAfAErQT0BK4ErgT0BB8FNQUFBR8FHwUFBa4ENQULBQQFCwU1BQoFZgQFBQQFBAUFBTUFtAQMBYcChwIMBYgCDAW0BK8ErwS0BLAEiAIGBfYE9gQGBQIFJQMgAycDJwMgAyIF1wMiBSEDIQMiBSADIQMSBNcD1wMSBCAEEgT8AyAEIAT8AwgECQQIBOUD5QMIBPwDDQM3BQ8DDwM3BR4DHwMeAyQDJAMeAzcFFgXdAh8EHwTdAtYDFQUWBQoECgQWBR8ECgQLBBUFFQULBBkF9gH5AfcB9wH5AfgB+QH2Af0B/QH2ASMF/QEjBekE6QQjBSQF4gGPA+EB4QGPAzEDBALhAS8DLwPhATEDLwPqBAQCBALqBOQEDAJSAwsCCwJSAxYDDgILAhcDFwMLAhYDFwPtBA4CDgLtBOYEigPmAcUExQTmAeUB5gGKAycFJwWKA9wEJwXcBCgFKAXcBNkEKAXZBCkFKQXZBCkCpASmBKUEpQSmBFAD3QTfBFADUAPfBKUE2ATeBN0E3QTeBN8EVQRYBNgE2ARYBN4ERwPoAcAEwAToAecBSAN8AkcDRwN8AugB0wTXBEgDSAPXBHwCTQRQBNME0wRQBNcECQPkBDMDMwPkBOoEBAMJA8wBzAEJAzMDCgPmBD0DPQPmBO0EAgMKA9cB1wEKAz0D6QQkBRkDGQMkBSUFGQMlBQYDBgMlBSYFBgMmBQcDBwMmBTsDBwM7A6IEogQ7AzoDOQPQAToDOgPQAaIE0AE5A9IB0gE5A7UCtgIhBbUCtQIhBdIBBQMEA8sBywEEA8wBoQS/BMsBywG/BAUDIwMMA6EEoQQMA78EIgMNAyMDIwMNAwwDJAM3BSIDIgM3BQ0DAwMCA9gB2AECA9cBvgQDA6AEoAQDA9gBoAQoA74EvgQoAxADEQMQAycDJwMQAygDIgUpAycDJwMpAxEDTAROBE0ETQROBFAEOwI9AkwETAQ9Ak4EPQI7Aj8CPwI7AjoCUgJNAjoCOgJNAj8CTQJSAk4CTgJSAlACXARdBFACUAJdBE4CWwThAlwEXAThAl0E4QJbBOIC4gJbBBcFAAP6AhcFFwX6AuIC/gL5AgADAAP5AvoC7QLqAv4C/gLqAvkC7QLsAuoC6gLsAugCGAToAhsEGwToAuwCRQIrBSoCKgIrBSoFYwQsBUUCRQIsBSsFYQQtBWMEYwQtBSwFLgIuBWEEYQQuBS0FLgUuAi8FLwUuAiwCLwUsAjAFMAUsAqsCMAWrAjEFMQWrAqQCMgUxBVgAWAAxBaQCbgIyBVcAVwAyBVgAbwJuAlQAVABuAlcAHAVvAlMAUwBvAlQAPwQcBT4EPgQcBVMAQAQ/BCcEJwQ/BD4EJwSBA0AEQASBAxAFDgUQBZ8CnwIQBYEDZQIOBUkASQAOBZ8CSQBIAGUCZQJIAGYCSACjAmYCZgKjAmMCJABjAp0CnQJjAqMCJQAkAJ4CngIkAJ0CngKpAiUAJQCpAlgCqAJZAqkCqQJZAlgCqgJaAqgCqAJaAlkCWgKqAlwCXAKqAiAAXAIgAF4CXgIgACIAXgIiAGoCagIiAKACcgJqAqICogJqAqACYQJyAkEAQQByAqICQQBAAGECYQJAAF8CggNfAn8DfwNfAkAAzgS2BKcCpwK2BD0EawIYAm0CbQIYAqYCMQIzAi8CLwIzAlUCVARWBFUEVQRWBFgEQwJXAlQEVARXAlYEQgJWAkMCQwJWAlcCSgJkBEICQgJkBFYCSAJfBEoCSgJfBGQELwJVAkgCSAJVAl8EMwIxAjUCNQIxAtQCbQKmAtQC1AKmAjUCFwIYAhIFEgUYAmsCpwIXAs4EzgQXAhIFIQQ9BLUEtQQ9BLYEIgQhBBsFGwUhBLUEfwMiBIIDggMiBBsFKQUpAioFKgUpAioCUAVRBWwFUQVtBWwFUQVSBW0FUgVuBW0FUgVTBW4FUwVvBW4FUwVUBW8FVAVwBW8FVAVVBXAFVQVxBXAFVQVWBXEFVgVyBXEFVgVXBXIFVwVzBXIFVwVYBXMFWAV0BXMFWAVZBXQFWQV1BXQFWQVaBXUFWgV2BXUFWgVbBXYFWwV3BXYFWwVcBXcFXAV4BXcFXAVdBXgFXQV5BXgFXQVeBXkFXgV6BXkFXgVfBXoFXwV7BXoFXwVgBXsFYAV8BXsFYAVhBXwFYQV9BXwFYQViBX0FYgV+BX0FYgVjBX4FYwV/BX4FYwVkBX8FZAWABX8FZAVlBYAFZQWBBYAFZQVmBYEFZgWCBYEFZgVnBYIFZwWDBYIFZwVoBYMFaAWEBYMFaAVpBYQFaQWFBYQFaQVqBYUFagWGBYUFagVrBYYFawWHBYYFawVQBYcFUAVsBYcFbAVtBYgFbQWJBYgFbQVuBYkFbgWKBYkFbgVvBYoFbwWLBYoFbwVwBYsFcAWMBYsFcAVxBYwFcQWNBYwFcQVyBY0FcgWOBY0FcgVzBY4FcwWPBY4FcwV0BY8FdAWQBY8FdAV1BZAFdQWRBZAFdQV2BZEFdgWSBZEFdgV3BZIFdwWTBZIFdwV4BZMFeAWUBZMFeAV5BZQFeQWVBZQFeQV6BZUFegWWBZUFegV7BZYFewWXBZYFewV8BZcFfAWYBZcFfAV9BZgFfQWZBZgFfQV+BZkFfgWaBZkFfgV/BZoFfwWbBZoFfwWABZsFgAWcBZsFgAWBBZwFgQWdBZwFgQWCBZ0FggWeBZ0FggWDBZ4FgwWfBZ4FgwWEBZ8FhAWgBZ8FhAWFBaAFhQWhBaAFhQWGBaEFhgWiBaEFhgWHBaIFhwWjBaIFhwVsBaMFbAWIBaMFiAWJBaQFiQWlBaQFiQWKBaUFigWmBaUFigWLBaYFiwWnBaYFiwWMBacFjAWoBacFjAWNBagFjQWpBagFjQWOBakFjgWqBakFjgWPBaoFjwWrBaoFjwWQBasFkAWsBasFkAWRBawFkQWtBawFkQWSBa0FkgWuBa0FkgWTBa4FkwWvBa4FkwWUBa8FlAWwBa8FlAWVBbAFlQWxBbAFlQWWBbEFlgWyBbEFlgWXBbIFlwWzBbIFlwWYBbMFmAW0BbMFmAWZBbQFmQW1BbQFmQWaBbUFmgW2BbUFmgWbBbYFmwW3BbYFmwWcBbcFnAW4BbcFnAWdBbgFnQW5BbgFnQWeBbkFngW6BbkFngWfBboFnwW7BboFnwWgBbsFoAW8BbsFoAWhBbwFoQW9BbwFoQWiBb0FogW+Bb0FogWjBb4FowW/Bb4FowWIBb8FiAWkBb8FpAWlBcAFpQXBBcAFpQWmBcEFpgXCBcEFpgWnBcIFpwXDBcIFpwWoBcMFqAXEBcMFqAWpBcQFqQXFBcQFqQWqBcUFqgXGBcUFqgWrBcYFqwXHBcYFqwWsBccFrAXIBccFrAWtBcgFrQXJBcgFrQWuBckFrgXKBckFrgWvBcoFrwXLBcoFrwWwBcsFsAXMBcsFsAWxBcwFsQXNBcwFsQWyBc0FsgXOBc0FsgWzBc4FswXPBc4FswW0Bc8FtAXQBc8FtAW1BdAFtQXRBdAFtQW2BdEFtgXSBdEFtgW3BdIFtwXTBdIFtwW4BdMFuAXUBdMFuAW5BdQFuQXVBdQFuQW6BdUFugXWBdUFugW7BdYFuwXXBdYFuwW8BdcFvAXYBdcFvAW9BdgFvQXZBdgFvQW+BdkFvgXaBdkFvgW/BdoFvwXbBdoFvwWkBdsFpAXABdsFwAXBBdwFwQXdBdwFwQXCBd0FwgXeBd0FwgXDBd4FwwXfBd4FwwXEBd8FxAXgBd8FxAXFBeAFxQXhBeAFxQXGBeEFxgXiBeEFxgXHBeIFxwXjBeIFxwXIBeMFyAXkBeMFyAXJBeQFyQXlBeQFyQXKBeUFygXmBeUFygXLBeYFywXnBeYFywXMBecFzAXoBecFzAXNBegFzQXpBegFzQXOBekFzgXqBekFzgXPBeoFzwXrBeoFzwXQBesF0AXsBesF0AXRBewF0QXtBewF0QXSBe0F0gXuBe0F0gXTBe4F0wXvBe4F0wXUBe8F1AXwBe8F1AXVBfAF1QXxBfAF1QXWBfEF1gXyBfEF1gXXBfIF1wXzBfIF1wXYBfMF2AX0BfMF2AXZBfQF2QX1BfQF2QXaBfUF2gX2BfUF2gXbBfYF2wX3BfYF2wXABfcFwAXcBfcF3AXdBfgF3QX5BfgF3QXeBfkF3gX6BfkF3gXfBfoF3wX7BfoF3wXgBfsF4AX8BfsF4AXhBfwF4QX9BfwF4QXiBf0F4gX+Bf0F4gXjBf4F4wX/Bf4F4wXkBf8F5AUABv8F5AXlBQAG5QUBBgAG5QXmBQEG5gUCBgEG5gXnBQIG5wUDBgIG5wXoBQMG6AUEBgMG6AXpBQQG6QUFBgQG6QXqBQUG6gUGBgUG6gXrBQYG6wUHBgYG6wXsBQcG7AUIBgcG7AXtBQgG7QUJBggG7QXuBQkG7gUKBgkG7gXvBQoG7wULBgoG7wXwBQsG8AUMBgsG8AXxBQwG8QUNBgwG8QXyBQ0G8gUOBg0G8gXzBQ4G8wUPBg4G8wX0BQ8G9AUQBg8G9AX1BRAG9QURBhAG9QX2BREG9gUSBhEG9gX3BRIG9wUTBhIG9wXcBRMG3AX4BRMG+AX5BRQG+QUVBhQG+QX6BRUG+gUWBhUG+gX7BRYG+wUXBhYG+wX8BRcG/AUYBhcG/AX9BRgG/QUZBhgG/QX+BRkG/gUaBhkG/gX/BRoG/wUbBhoG/wUABhsGAAYcBhsGAAYBBhwGAQYdBhwGAQYCBh0GAgYeBh0GAgYDBh4GAwYfBh4GAwYEBh8GBAYgBh8GBAYFBiAGBQYhBiAGBQYGBiEGBgYiBiEGBgYHBiIGBwYjBiIGBwYIBiMGCAYkBiMGCAYJBiQGCQYlBiQGCQYKBiUGCgYmBiUGCgYLBiYGCwYnBiYGCwYMBicGDAYoBicGDAYNBigGDQYpBigGDQYOBikGDgYqBikGDgYPBioGDwYrBioGDwYQBisGEAYsBisGEAYRBiwGEQYtBiwGEQYSBi0GEgYuBi0GEgYTBi4GEwYvBi4GEwb4BS8G+AUUBi8GFAYVBjAGFQYxBjAGFQYWBjEGFgYyBjEGFgYXBjIGFwYzBjIGFwYYBjMGGAY0BjMGGAYZBjQGGQY1BjQGGQYaBjUGGgY2BjUGGgYbBjYGGwY3BjYGGwYcBjcGHAY4BjcGHAYdBjgGHQY5BjgGHQYeBjkGHgY6BjkGHgYfBjoGHwY7BjoGHwYgBjsGIAY8BjsGIAYhBjwGIQY9BjwGIQYiBj0GIgY+Bj0GIgYjBj4GIwY/Bj4GIwYkBj8GJAZABj8GJAYlBkAGJQZBBkAGJQYmBkEGJgZCBkEGJgYnBkIGJwZDBkIGJwYoBkMGKAZEBkMGKAYpBkQGKQZFBkQGKQYqBkUGKgZGBkUGKgYrBkYGKwZHBkYGKwYsBkcGLAZIBkcGLAYtBkgGLQZJBkgGLQYuBkkGLgZKBkkGLgYvBkoGLwZLBkoGLwYUBksGFAYwBksGMAYxBkwGMQZNBkwGMQYyBk0GMgZOBk0GMgYzBk4GMwZPBk4GMwY0Bk8GNAZQBk8GNAY1BlAGNQZRBlAGNQY2BlEGNgZSBlEGNgY3BlIGNwZTBlIGNwY4BlMGOAZUBlMGOAY5BlQGOQZVBlQGOQY6BlUGOgZWBlUGOgY7BlYGOwZXBlYGOwY8BlcGPAZYBlcGPAY9BlgGPQZZBlgGPQY+BlkGPgZaBlkGPgY/BloGPwZbBloGPwZABlsGQAZcBlsGQAZBBlwGQQZdBlwGQQZCBl0GQgZeBl0GQgZDBl4GQwZfBl4GQwZEBl8GRAZgBl8GRAZFBmAGRQZhBmAGRQZGBmEGRgZiBmEGRgZHBmIGRwZjBmIGRwZIBmMGSAZkBmMGSAZJBmQGSQZlBmQGSQZKBmUGSgZmBmUGSgZLBmYGSwZnBmYGSwYwBmcGMAZMBmcGTAZNBmgGTQZpBmgGTQZOBmkGTgZqBmkGTgZPBmoGTwZrBmoGTwZQBmsGUAZsBmsGUAZRBmwGUQZtBmwGUQZSBm0GUgZuBm0GUgZTBm4GUwZvBm4GUwZUBm8GVAZwBm8GVAZVBnAGVQZxBnAGVQZWBnEGVgZyBnEGVgZXBnIGVwZzBnIGVwZYBnMGWAZ0BnMGWAZZBnQGWQZ1BnQGWQZaBnUGWgZ2BnUGWgZbBnYGWwZ3BnYGWwZcBncGXAZ4BncGXAZdBngGXQZ5BngGXQZeBnkGXgZ6BnkGXgZfBnoGXwZ7BnoGXwZgBnsGYAZ8BnsGYAZhBnwGYQZ9BnwGYQZiBn0GYgZ+Bn0GYgZjBn4GYwZ/Bn4GYwZkBn8GZAaABn8GZAZlBoAGZQaBBoAGZQZmBoEGZgaCBoEGZgZnBoIGZwaDBoIGZwZMBoMGTAZoBoMGaAZpBoQGaQaFBoQGaQZqBoUGagaGBoUGagZrBoYGawaHBoYGawZsBocGbAaIBocGbAZtBogGbQaJBogGbQZuBokGbgaKBokGbgZvBooGbwaLBooGbwZwBosGcAaMBosGcAZxBowGcQaNBowGcQZyBo0GcgaOBo0GcgZzBo4GcwaPBo4GcwZ0Bo8GdAaQBo8GdAZ1BpAGdQaRBpAGdQZ2BpEGdgaSBpEGdgZ3BpIGdwaTBpIGdwZ4BpMGeAaUBpMGeAZ5BpQGeQaVBpQGeQZ6BpUGegaWBpUGegZ7BpYGewaXBpYGewZ8BpcGfAaYBpcGfAZ9BpgGfQaZBpgGfQZ+BpkGfgaaBpkGfgZ/BpoGfwabBpoGfwaABpsGgAacBpsGgAaBBpwGgQadBpwGgQaCBp0GggaeBp0GggaDBp4GgwafBp4GgwZoBp8GaAaEBp8GhAaFBqAGhQahBqAGhQaGBqEGhgaiBqEGhgaHBqIGhwajBqIGhwaIBqMGiAakBqMGiAaJBqQGiQalBqQGiQaKBqUGigamBqUGigaLBqYGiwanBqYGiwaMBqcGjAaoBqcGjAaNBqgGjQapBqgGjQaOBqkGjgaqBqkGjgaPBqoGjwarBqoGjwaQBqsGkAasBqsGkAaRBqwGkQatBqwGkQaSBq0GkgauBq0GkgaTBq4GkwavBq4GkwaUBq8GlAawBq8GlAaVBrAGlQaxBrAGlQaWBrEGlgayBrEGlgaXBrIGlwazBrIGlwaYBrMGmAa0BrMGmAaZBrQGmQa1BrQGmQaaBrUGmga2BrUGmgabBrYGmwa3BrYGmwacBrcGnAa4BrcGnAadBrgGnQa5BrgGnQaeBrkGnga6BrkGngafBroGnwa7BroGnwaEBrsGhAagBrsGoAahBrwGoQa9BrwGoQaiBr0Goga+Br0GogajBr4Gowa/Br4GowakBr8GpAbABr8GpAalBsAGpQbBBsAGpQamBsEGpgbCBsEGpganBsIGpwbDBsIGpwaoBsMGqAbEBsMGqAapBsQGqQbFBsQGqQaqBsUGqgbGBsUGqgarBsYGqwbHBsYGqwasBscGrAbIBscGrAatBsgGrQbJBsgGrQauBskGrgbKBskGrgavBsoGrwbLBsoGrwawBssGsAbMBssGsAaxBswGsQbNBswGsQayBs0GsgbOBs0GsgazBs4GswbPBs4Gswa0Bs8GtAbQBs8GtAa1BtAGtQbRBtAGtQa2BtEGtgbSBtEGtga3BtIGtwbTBtIGtwa4BtMGuAbUBtMGuAa5BtQGuQbVBtQGuQa6BtUGugbWBtUGuga7BtYGuwbXBtYGuwagBtcGoAa8BtcGvAa9BtgGvQbZBtgGvQa+BtkGvgbaBtkGvga/BtoGvwbbBtoGvwbABtsGwAbcBtsGwAbBBtwGwQbdBtwGwQbCBt0GwgbeBt0GwgbDBt4GwwbfBt4GwwbEBt8GxAbgBt8GxAbFBuAGxQbhBuAGxQbGBuEGxgbiBuEGxgbHBuIGxwbjBuIGxwbIBuMGyAbkBuMGyAbJBuQGyQblBuQGyQbKBuUGygbmBuUGygbLBuYGywbnBuYGywbMBucGzAboBucGzAbNBugGzQbpBugGzQbOBukGzgbqBukGzgbPBuoGzwbrBuoGzwbQBusG0AbsBusG0AbRBuwG0QbtBuwG0QbSBu0G0gbuBu0G0gbTBu4G0wbvBu4G0wbUBu8G1AbwBu8G1AbVBvAG1QbxBvAG1QbWBvEG1gbyBvEG1gbXBvIG1wbzBvIG1wa8BvMGvAbYBvMG2AbZBvQG2Qb1BvQG2QbaBvUG2gb2BvUG2gbbBvYG2wb3BvYG2wbcBvcG3Ab4BvcG3AbdBvgG3Qb5BvgG3QbeBvkG3gb6BvkG3gbfBvoG3wb7BvoG3wbgBvsG4Ab8BvsG4AbhBvwG4Qb9BvwG4QbiBv0G4gb+Bv0G4gbjBv4G4wb/Bv4G4wbkBv8G5AYAB/8G5AblBgAH5QYBBwAH5QbmBgEH5gYCBwEH5gbnBgIH5wYDBwIH5wboBgMH6AYEBwMH6AbpBgQH6QYFBwQH6QbqBgUH6gYGBwUH6gbrBgYH6wYHBwYH6wbsBgcH7AYIBwcH7AbtBggH7QYJBwgH7QbuBgkH7gYKBwkH7gbvBgoH7wYLBwoH7wbwBgsH8AYMBwsH8AbxBgwH8QYNBwwH8QbyBg0H8gYOBw0H8gbzBg4H8wYPBw4H8wbYBg8H2Ab0Bg8H9Ab1BhAH9QYRBxAH9Qb2BhEH9gYSBxEH9gb3BhIH9wYTBxIH9wb4BhMH+AYUBxMH+Ab5BhQH+QYVBxQH+Qb6BhUH+gYWBxUH+gb7BhYH+wYXBxYH+wb8BhcH/AYYBxcH/Ab9BhgH/QYZBxgH/Qb+BhkH/gYaBxkH/gb/BhoH/wYbBxoH/wYABxsHAAccBxsHAAcBBxwHAQcdBxwHAQcCBx0HAgceBx0HAgcDBx4HAwcfBx4HAwcEBx8HBAcgBx8HBAcFByAHBQchByAHBQcGByEHBgciByEHBgcHByIHBwcjByIHBwcIByMHCAckByMHCAcJByQHCQclByQHCQcKByUHCgcmByUHCgcLByYHCwcnByYHCwcMBycHDAcoBycHDAcNBygHDQcpBygHDQcOBykHDgcqBykHDgcPByoHDwcrByoHDwf0BisH9AYQBysHEAcRBywHEQctBywHEQcSBy0HEgcuBy0HEgcTBy4HEwcvBy4HEwcUBy8HFAcwBy8HFAcVBzAHFQcxBzAHFQcWBzEHFgcyBzEHFgcXBzIHFwczBzIHFwcYBzMHGAc0BzMHGAcZBzQHGQc1BzQHGQcaBzUHGgc2BzUHGgcbBzYHGwc3BzYHGwccBzcHHAc4BzcHHAcdBzgHHQc5BzgHHQceBzkHHgc6BzkHHgcfBzoHHwc7BzoHHwcgBzsHIAc8BzsHIAchBzwHIQc9BzwHIQciBz0HIgc+Bz0HIgcjBz4HIwc/Bz4HIwckBz8HJAdABz8HJAclB0AHJQdBB0AHJQcmB0EHJgdCB0EHJgcnB0IHJwdDB0IHJwcoB0MHKAdEB0MHKAcpB0QHKQdFB0QHKQcqB0UHKgdGB0UHKgcrB0YHKwdHB0YHKwcQB0cHEAcsB0cH","A":"/////////////////////////f/////+//////////////////////////////3///v///z9//3//f///////////v////////7//////////////////vz//f///v/////+/v//////5f/g8u7x//T/9vbLwP/9//3//9735eD6+NbG///9/f///9669v/utev///v5/P////////z7/Onu/9L/yLOvs/av9f//7e6tneTf/////+3/+fXf8f/29P/6//n34N/t3v/////q7P///////+bg1f/z/ef///////+tntj//+7n//3t5//////////+///////v7v//s77////////905fn///////+1onnqOX/6v///+r/qarm/6mq//////jp4LrlwP/////u6fz8/P////////T06cT//+3/8f/////////P/+D/W2fPW81n//3//f/////s/5eU1tWXlPz8/////Pz//9v/8//x///0//////+02rH/5f+H0of9/////+7/6+fm////////t6/7+v/////+//3//P/6//n///79/f/3//v9//339+ulo/r5zdq2xfD/9vvD+772/eH////////////////////////////////4atV+aOmJzJTKhN/8zv3//////////+Voidtl9vz711D//+b//+OK75D4e9WU//v//////////f/+//////////////3///////7/+Pn5+fb08/X29vX////////9/v3++v38/f///vT4+fj7/P7+////////+P3///////////////////3////////89/z9+vf////94vv9/fr8+v///////v/////z/Pv86fbq6/r59PL6///////////////7//////r59//////5///9+/////////////////////////////////////////////////Ty////////////9vX+/fz///////////////////77//////3//v///////////////////////////////////+f6///////////////////////////////9/+3////////////////////////9zUrs/89Q23SKzP7qdIT//////cNZ59v/4nnO/f//////xZ22753t///x83yQ08+Q+PD/+P/+/////P//+P95Zs/OaHz96fBoeepm/+j/4//k3v//8vPp8//2//f1/9Xe0NXQ7OnDvv/F8//3mdh5/Nmt//L////Y/KTE/6TzpP/qht74/+K6///////9w3jm/////////////////////////////////////////////////v////////////////////////7//f/////////+/////////////////v3y5/jy//j//////////////////////////fj36enw/Ojk//////////79/v39/v7///////////33+fr8/f/6//z/wMv51vz/xrXu6a2d5f////+orZ6+s5eJ/////8DE//+k/////7G0/7ri3vf9t/frr6WQmens4fD/////fs5q8P/////////s8vrn5+3//////////////3tK/1n/ZaP//63/////////+u3///3+/v/+/f/+/v/5//////////////////////////////76/fn///////////n6+Pr+////+PHu+vv6+PH//////////////YZ4/v////r////5/////////Pr6+fro6vr//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////w==","joints":[[0.0,0.0,0.0,0.0,0.70711,-0.70711,0.0,-1],[0.02803,0.03596,0.01916,0.71003,0.47637,-0.48622,0.18029,0],[0.04496,0.05922,0.03431,0.64064,0.47674,-0.59087,0.11478,1],[0.06691,0.08312,0.04371,0.71942,0.39142,-0.56562,0.09644,2],[0.0779,0.09168,0.04891,0.72214,0.39479,-0.56069,0.09097,3],[0.01016,0.02921,0.00706,0.0592,0.70863,-0.70247,-0.02951,0],[0.02355,0.08855,0.00732,0.01683,0.73929,-0.6726,0.02804,5],[0.02202,0.13375,0.01055,-0.01529,0.73885,-0.67337,0.02097,6],[0.02069,0.15792,0.01277,0.04156,-0.68641,0.72535,-0.03144,7],[0.01943,0.16942,0.01216,0.04998,-0.68628,0.72459,-0.03852,8],[0.00343,0.02911,0.00605,-0.02484,0.70996,-0.70155,-0.05623,0],[0.00173,0.09165,0.00254,-0.04152,0.74273,-0.6677,0.02832,10],[-0.00264,0.13812,0.00702,-0.06258,0.73804,-0.67085,0.03657,11],[-0.00569,0.16536,0.00979,0.08099,-0.67049,0.73735,-0.01419,12],[-0.0073,0.17741,0.00876,0.07821,-0.67131,0.73699,-0.00809,13],[-0.0081,0.02699,0.00605,-0.13643,0.7081,-0.69151,-0.0424,0],[-0.01747,0.08469,0.00653,-0.1199,0.73721,-0.66328,0.04698,15],[-0.02676,0.12631,0.01088,-0.15844,0.73346,-0.65987,0.03869,16],[-0.03319,0.15189,0.01417,-0.13198,0.71797,-0.68342,0.00645,17],[-0.03552,0.16357,0.01494,-0.13417,0.71873,-0.68221,0.00346,18],[-0.023,0.03407,0.00942,-0.243,0.70296,-0.6663,-0.05331,0],[-0.03505,0.0739,0.01369,-0.16643,0.73719,-0.65485,-0.00459,20],[-0.04237,0.1074,0.01812,-0.22877,0.71814,-0.65712,0.01154,21],[-0.04895,0.1264,0.02097,-0.19454,0.70285,-0.68399,-0.01783,22],[-0.05193,0.13791,0.02176,-0.21569,0.70317,-0.67752,0.00126,23],[-0.00114,-0.03,0.00122,0,0,0,1,-1],[-0.00114,-0.252,0.00122,0,0,0,1,25]],"names":["wrist","thumb-metacarpal","thumb-phalanx-proximal","thumb-phalanx-distal","thumb-tip","index-finger-metacarpal","index-finger-phalanx-proximal","index-finger-phalanx-intermediate","index-finger-phalanx-distal","index-finger-tip","middle-finger-metacarpal","middle-finger-phalanx-proximal","middle-finger-phalanx-intermediate","middle-finger-phalanx-distal","middle-finger-tip","ring-finger-metacarpal","ring-finger-phalanx-proximal","ring-finger-phalanx-intermediate","ring-finger-phalanx-distal","ring-finger-tip","pinky-finger-metacarpal","pinky-finger-phalanx-proximal","pinky-finger-phalanx-intermediate","pinky-finger-phalanx-distal","pinky-finger-tip","forearm","upperarm"],"SL":{"n":1881,"ks":56,"bmin":[-0.05901,-0.572,-0.05742],"bmax":[0.05687,-0.33,0.05918],"P":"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P+5ddBFL6/RddGBX1PlddKFkqPxddIxyMf1ddMGAfftddNWOkfdddFyc9vFddBSpH+tddOW0h+NddPC/U9tddE7KmtJddCTUTslddIfdQL9ddFTmR7RddEzuTKhddAT1Z5tddCL6zY1ddDH93H9ddBP++nFddKf8h2RddDL5y1dddPbz20tddHXtt0BddPflOzZddM3dTixddATV6iJddIzLIhpddErBSRJddAy2qwtddNSpxQZddK6c3gNddN+ONgNddMGAnQPma8GARwXma81y8Ajma1ZlOw7ma5dYyhTma7BMIhzma4BBMSTmawE31izmawwtNDbma7MjX0DmawobbUvmazMTfFfma7QMamTma9sH/3HmaxUF3H/ma20EnY3ma/wF7prma3YJkafma5cOerPma94Ur77maxAcTsnma/MjcNPma34sE93ma8M1FObma+w/EO7mayxLtPTma3dXivnma7RkR/zma5hytvzma8GA6/rma8OOAffmazmcg/Hma+mo3urma8K0f+Pma+a/g9vma2/K9tLma3vUwMnmaxDesL/mawHnobTmawPvhqjma6X1gZvma4360Y3ma0z93H/ma9H9C3Lmawv8umTma034KFjma+LyYkzma1TsXkHma+bk8Dbma+Pc/Szma07UgiPmawzLmxrma/jAoxLma9218Avma7mpBAfma52cKQTma9WOnQPma8GACQRwY8GAyQVwY91yfQlwY3hlxA5wY8pYRBVwY+9MhhxwY8RBeiRwY0E3CC1wY0MtUzZwY+EjdEBwYzIbf0twY2ATjldwY/AMfWRwYzEIDHJwY4sF3H9wYwIFi41wY6kGxZpwYzAKVKdwY00PLrNwY4MVXb5wY5kcAMlwY1wkK9NwY8gs29xwY/Y15OVwYxBA4O1wY0dLevRwY45XPflwY8hk4PtwY6VyOPxwY8GAcfpwY7WOoPZwYyCcSvFwY9Go0epwY7i0muNwY/O/uttwY5fKONNwY7jU+slwY1Te1L9wYzXnqLRwYwzvdKhwY2r1YZtwY/35t41wY2P83H9wY5n8M3JwY5v6EWVwY8b2qVhwY2rx/kxwYwnr/kFwY+DjfTdwYyvcZi1wY9/TviNwY9fKrhpwY+jAnBJwY9y15gtwY7qpDwdwY5mcXwRwY86OCQRwY8GAeAT5WsGATgb5Wu1yCgr5Wptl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","N":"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","W":"AAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8AAAD/AAAA/wAAAP8A","A":"c3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3NzsrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKysrKy9/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f32tra2tra2tra2tra2tra2tra2tra2tra2tra2tra2tra2tra2tra2tra2tra2tra2tra2tra2tra9ff39O/q5OHf3+Ln7PL19/f07+rk4d/f4ufs8vX08Orj3NfT09Xb4urx9ff28erj29bT09fe5u719vf28+7p5ODf4OPo7fL29/bz7unk4N/g4+jt8vb18e3o49/d3d/j6Ozv8O/r5N3W0M3M0Nbe5/D29vf28u3o4+Df4OTp7vP29/by7ejj4N/g5Onu8/b29PHs5+Pg3t3f4OLj4+Hd2NPPzMzO1Nvj6/L29/f28u3n4t/f4OTp7/T39/by7efi39/g5Onv9Pf39vLs5d/Z1dPT1NbY2drZ19XU09TX3OLo7/T39/f18ezm4t/f4eXq8PT39/Xx7Obi39/h5erw9Pf39O7m3dXPy8nLztPZ3eDi4uHf3d3e4eXq7/T39/f08Ovl4d/f4ebr8fX39/Tw6+Xh39/h5uvx9ff18Ojf1s/KyMrP1t7l6+7v7erl4d7d3+Ln7fP39/f07+rl4d/f4ufs8fX39/Tv6uXh39/i5+zx9ff07ebd1tHP0NXc5Ozz9vf07ufg2tfW2N3k6/L39/bz7unk4N/g4+jt8vb39vPu6eTg3+Dj6O3y9vfz7ufh3NnZ3ODn7fL19PHr49vUz83O09vj7PP39/bz7ujj4N/g4+ju8/b39vPu6OPg3+Dj6O7z9vf08Ovm4t/f4OLm6erq6OPc1s/KycrO1t7n7/X39/by7efi39/g5Onv8/f39vLt5+Lf3+Dk6e/z9/f18u3n4t3b2drb3N3d29nV0c7NzdHW3eXt8/b39/Xx7Obi39/h5erw9Pf39fHs5uLf3+Hl6vD09/f18Ori29XRz8/R1Nfa29zb2djX2Nvf5Orw9Pf39/Xw6+bh39/h5uvw9ff39fDr5uHf3+Hm6/D19/fz7eTb083Kys3S2N/k5+no5uPg39/h5Onu8vX39/Tw6uXh39/i5uzx9ff39PDq5eHf3+Lm7PH19/fx6eDY0c7N0Nbe5u3y9PPv6uTf29nb3uTq8PT39/Pv6eTg39/j5+3y9vf38+/p5ODf3+Pn7fL29/fw6eHa1tXX3OPq8fb39fHq4dnT0NDT2eDo7/T39vPu6OPg3+Dj6O7z9vf28+7o4+Df4OPo7vP29/bx6uXg3d3f4+jt8PHv6uPb08zIyMvR2eLr8vX29vLt5+Pg3+Dk6e/z9vf28u3n4+Df4OTp7/P29/by7Ofj397e3+Lj5OPh3NbQy8jIytDY4Onw9ff29fHs5+Lf3+Hl6u/09/f18ezn4t/f4eXq7/T39/Xx7Obf2tfV1dbY2tra2NbT0dDS1drh6O/09/f19fHr5uHf3+Hl6/D19/f18evm4d/f4eXr8PX39/Xv6ODZ08/Nz9LW2t7g4eHf3tzc3uHl6u/z9fb19PDq5eHf3+Lm7PH19/f08Orl4d/f4ubs8fX39/Tt5NzUz83O0tng5uzu7+3p5eHe3d7h5urv8vT09O/p5ODf3+Ln7fL29/f07+nk4N/f4uft8vb39/Ts49vV09TY3ubt8/b28+7n39nV09XZ3+bs8fP08+7p4+Df4OPo7fL29/bz7unj4N/g4+jt8vb39vPs5N/b2t3h5+3y9fXx6uLZ0czJys7V3ubt8vTz8u3o4+Df4OTp7vP29/by7ejj4N/g5Onu8/b39vLs5+Lf3+Dj5urr6+ji29TNx8XGytHa5Ozy9fXy8ezn4t/f4eXq7/T39/Xx7Ofi39/h5erv9Pf39fHs5+Le3Nvc3d7f3tzY1M/MysvO1Nzk7PL29/Xx8evm4t/f4eXr8PT39/Xx6+bi39/h5evw9Pf39fHr5N3Y1NPT1dfa29zb2tjW1tfa3+Tq8PT29vTx8Orl4d/f4ubr8fX39/Tw6uXh39/i5uvx9ff39PDo4NjTz8/S1tvh5ejo5+Xi4N/f4eTo7fDy8/Lw7+rk4d/f4ufs8vX39/Tv6uTh39/i5+zy9ff39O/m3tfT0tTZ4Oju8vTz7+nj3trY2dzh5uvu8PDv7unk4N/g4+jt8vb39vPu6eTg3+Dj6O3y9vf28+7m3tnW19zi6fD19/by7OTc1dHP0dbc4+nu8PDu","rows":33,"flip":1,"cuff":0.335,"y0":0.003}};
const FlickRig = (() => {
    const D = HAND_DATA, NB = D.names.length;
    const b64 = (s, T) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new T(u.buffer); };
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const FING = ['thumb', 'index', 'middle', 'ring', 'pinky'];
    const BFA = D.names.indexOf('forearm'), BUA = D.names.indexOf('upperarm'), ARM = D.names.map((n, i) => i === BFA || i === BUA);
    const boneFinger = D.names.map(n => { for (let k = 0; k < 5; k++) if (n.indexOf(FING[k]) === 0) return /metacarpal/.test(n) && k > 0 ? -1 : k; return -1; });
    // ท่าพักของกระดูก (พิกัดมือ)
    const REST = D.joints.map(j => ({ p: new THREE.Vector3(j[0], j[1], j[2]), q: new THREE.Quaternion(j[3], j[4], j[5], j[6]).normalize() }));
    REST.forEach(r => { r.qi = r.q.clone().invert(); });

    // ---------- เรขาคณิต ----------
    let GEO = null;
    function decode() {
        const nv = D.nv, Pq = b64(D.P, Uint16Array), J = b64(D.J, Uint8Array), W = b64(D.W, Uint8Array), I = b64(D.I, Uint16Array), A = D.A ? b64(D.A, Uint8Array) : null;
        // เชื่อมจุดที่ตำแหน่งซ้ำกัน (รอยต่อ) ให้เป็นจุดเดียว เพื่อให้แบ่งย่อยได้เรียบ
        const map = new Map(), remap = new Int32Array(nv), P = [], Wd = [], AO = [], cnt = [];
        for (let i = 0; i < nv; i++) {
            const x = D.bmin[0] + Pq[i * 3] / 65535 * (D.bmax[0] - D.bmin[0]), y = D.bmin[1] + Pq[i * 3 + 1] / 65535 * (D.bmax[1] - D.bmin[1]), z = D.bmin[2] + Pq[i * 3 + 2] / 65535 * (D.bmax[2] - D.bmin[2]);
            const key = Math.round(x * 2e4) + ',' + Math.round(y * 2e4) + ',' + Math.round(z * 2e4);
            let k = map.get(key);
            if (k === undefined) {
                k = P.length / 3; map.set(key, k); P.push(x, y, z); AO.push(0); cnt.push(0);
                const w = new Float32Array(NB); let s = 0; for (let j = 0; j < 4; j++) s += W[i * 4 + j];
                for (let j = 0; j < 4; j++) w[J[i * 4 + j]] += W[i * 4 + j] / (s || 1);
                Wd.push(w);
            }
            AO[k] += A ? A[i] / 255 : 1; cnt[k]++; remap[i] = k;
        }
        for (let k = 0; k < AO.length; k++) AO[k] /= cnt[k];
        const T = new Uint32Array(I.length); for (let i = 0; i < I.length; i++) T[i] = remap[I[i]];
        return { P: Float64Array.from(P), W: Wd, AO: Float64Array.from(AO), T };
    }
    // แบ่งย่อยแบบ Loop 1 รอบ (ผิวโค้งเรียบขึ้น ข้อนิ้ว/ปลายนิ้วไม่เป็นเหลี่ยม) — น้ำหนักกระดูกและเงาซอกเฉลี่ยตามสูตรเดียวกัน
    function loop(M) {
        const { P, W, AO, T } = M, n = P.length / 3, nt = T.length / 3;
        const emap = new Map(), E = [];                      // edge: [a, b, opp1, opp2]
        const ek = (a, b) => a < b ? a * 1048576 + b : b * 1048576 + a;
        for (let t = 0; t < nt; t++) for (let e = 0; e < 3; e++) {
            const a = T[t * 3 + e], b = T[t * 3 + (e + 1) % 3], c = T[t * 3 + (e + 2) % 3], key = ek(a, b);
            let i = emap.get(key);
            if (i === undefined) { i = E.length; emap.set(key, i); E.push([a, b, c, -1]); } else E[i][3] = c;
        }
        const nbr = Array.from({ length: n }, () => []), bnd = Array.from({ length: n }, () => []);
        for (const [a, b, , d] of E) { nbr[a].push(b); nbr[b].push(a); if (d < 0) { bnd[a].push(b); bnd[b].push(a); } }
        const N = n + E.length, P2 = new Float64Array(N * 3), W2 = new Array(N), A2 = new Float64Array(N);
        const mix = (out, list) => {                         // list: [[index, weight], ...]
            let x = 0, y = 0, z = 0, ao = 0; const w = new Float32Array(NB);
            for (const [i, k] of list) { x += P[i * 3] * k; y += P[i * 3 + 1] * k; z += P[i * 3 + 2] * k; ao += AO[i] * k; const wi = W[i]; for (let j = 0; j < NB; j++) w[j] += wi[j] * k; }
            P2[out * 3] = x; P2[out * 3 + 1] = y; P2[out * 3 + 2] = z; A2[out] = ao; W2[out] = w;
        };
        for (let v = 0; v < n; v++) {
            if (bnd[v].length >= 2) mix(v, [[v, 0.75], [bnd[v][0], 0.125], [bnd[v][1], 0.125]]);
            else { const k = nbr[v].length, be = k > 3 ? 3 / (8 * k) : 3 / 16; mix(v, [[v, 1 - k * be], ...nbr[v].map(u => [u, be])]); }
        }
        E.forEach(([a, b, c, d], i) => mix(n + i, d < 0 ? [[a, 0.5], [b, 0.5]] : [[a, 0.375], [b, 0.375], [c, 0.125], [d, 0.125]]));
        const T2 = new Uint32Array(nt * 12);
        for (let t = 0; t < nt; t++) {
            const a = T[t * 3], b = T[t * 3 + 1], c = T[t * 3 + 2];
            const ab = n + emap.get(ek(a, b)), bc = n + emap.get(ek(b, c)), ca = n + emap.get(ek(c, a));
            T2.set([a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca], t * 12);
        }
        return { P: P2, W: W2, AO: A2, T: T2 };
    }
    const SRGB = (h) => new THREE.Color(h);
    const SKIN = { back: SRGB(0x9c6a4c), palm: SRGB(0xc58e78), tip: SRGB(0xc7806e), knuckle: SRGB(0x82523e), crease: SRGB(0xa86a5a), web: SRGB(0xae6c5a), arm: SRGB(0xa27052) };
    function handGeo() {
        if (GEO) return GEO;
        const M = loop(decode()), n = M.P.length / 3, T = M.T;
        const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
        const skin = new Float32Array(n * 4), tip = new Float32Array(n * 2);
        for (let i = 0; i < n * 3; i++) pos[i] = M.P[i];
        // normal เรียบ (ถ่วงด้วยพื้นที่)
        const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), fn = new THREE.Vector3();
        for (let t = 0; t < T.length; t += 3) {
            const i0 = T[t], i1 = T[t + 1], i2 = T[t + 2];
            a.fromArray(pos, i0 * 3); b.fromArray(pos, i1 * 3); c.fromArray(pos, i2 * 3);
            fn.subVectors(b, a).cross(c.sub(a));
            for (const i of [i0, i1, i2]) { nor[i * 3] += fn.x; nor[i * 3 + 1] += fn.y; nor[i * 3 + 2] += fn.z; }
        }
        const v = new THREE.Vector3(), nn = new THREE.Vector3(), d = new THREE.Vector3(), cl = new THREE.Color();
        // รูปทรงหลังมือ: ปุ่มข้อนิ้ว (โคน/กลาง) + เส้นเอ็นจากข้อมือไปข้อนิ้ว — ดันผิวออกตาม normal ในท่าพัก แล้วคำนวณ normal ใหม่
        {
            const BUMP = [], TEND = [], up = new THREE.Vector3(), pp = new THREE.Vector3(), q = new THREE.Vector3();
            D.names.forEach((nm, i) => {
                const dor = new THREE.Vector3(0, 1, 0).applyQuaternion(REST[i].q);
                if (/finger-phalanx-proximal/.test(nm)) BUMP.push({ c: REST[i].p.clone().addScaledVector(dor, 0.006), dor, a: 0.0019, s2: 0.0068 * 0.0068 });
                if (/finger-phalanx-intermediate/.test(nm)) BUMP.push({ c: REST[i].p.clone().addScaledVector(dor, 0.005), dor, a: 0.0009, s2: 0.0042 * 0.0042 });
                if (/finger-metacarpal/.test(nm) || nm === 'thumb-metacarpal') {
                    const ch = D.names.indexOf(nm.replace('metacarpal', 'phalanx-proximal'));
                    const a0 = REST[i].p.clone().addScaledVector(dor, 0.008), a1 = REST[ch].p.clone().addScaledVector(dor, 0.007);
                    if (nm !== 'thumb-metacarpal') a0.lerp(a1, 0.18);
                    TEND.push({ a0, a1, dor, amp: nm === 'thumb-metacarpal' ? 0.0007 : 0.00085 });
                }
            });
            const nr0 = new Float32Array(nor);
            for (let i = 0; i < n; i++) {
                v.fromArray(pos, i * 3); nn.fromArray(nr0, i * 3).normalize();
                let dsp = 0;
                for (const B of BUMP) { const dd = v.distanceToSquared(B.c); if (dd < B.s2 * 9) dsp += B.a * Math.exp(-dd / B.s2) * Math.max(0, nn.dot(B.dor)); }
                for (const T2 of TEND) {
                    pp.subVectors(T2.a1, T2.a0); const L2 = pp.lengthSq(); q.subVectors(v, T2.a0); const u = Math.max(0, Math.min(1, q.dot(pp) / L2));
                    const dd = q.addScaledVector(pp, -u).lengthSq(), fade = Math.sin(Math.PI * Math.min(1, u * 1.15));
                    if (dd < 6e-5) dsp += T2.amp * Math.exp(-dd / (0.0024 * 0.0024)) * fade * Math.max(0, nn.dot(T2.dor));
                }
                if (dsp) { pos[i * 3] += nn.x * dsp; pos[i * 3 + 1] += nn.y * dsp; pos[i * 3 + 2] += nn.z * dsp; }
            }
            nor.fill(0);
            for (let t = 0; t < T.length; t += 3) {
                const i0 = T[t], i1 = T[t + 1], i2 = T[t + 2];
                a.fromArray(pos, i0 * 3); b.fromArray(pos, i1 * 3); c.fromArray(pos, i2 * 3);
                fn.subVectors(b, a).cross(c.sub(a));
                for (const i of [i0, i1, i2]) { nor[i * 3] += fn.x; nor[i * 3 + 1] += fn.y; nor[i * 3 + 2] += fn.z; }
            }
        }
        // ข้อพับ: (กระดูกลูก, รัศมีอิทธิพล) — รอยย่นอยู่รอบจุดหมุนของข้อ
        const CREASE = [];
        D.names.forEach((nm, i) => {
            if (/phalanx-(proximal|intermediate|distal)/.test(nm)) {
                const sig = /proximal/.test(nm) ? (nm.indexOf('thumb') === 0 ? 0.0048 : 0.0058) : /intermediate/.test(nm) ? 0.0044 : 0.0036;
                const ax = new THREE.Vector3(0, 0, -1).applyQuaternion(REST[i].q), dor = new THREE.Vector3(0, 1, 0).applyQuaternion(REST[i].q);
                CREASE.push({ i, f: boneFinger[i], p: REST[i].p, ax, dor, sig });
            }
        });
        for (let i = 0; i < n; i++) {
            v.fromArray(pos, i * 3); nn.fromArray(nor, i * 3).normalize(); nn.toArray(nor, i * 3);
            // น้ำหนักกระดูก: เก็บ 4 อันดับแรก
            const w = M.W[i], ord = Array.from(w.keys()).sort((x, y) => w[y] - w[x]).slice(0, 4);
            let s = 0; for (const j of ord) s += w[j];
            ord.forEach((j, k) => { si[i * 4 + k] = j; sw[i * 4 + k] = w[j] / (s || 1); });
            // ฝั่งฝ่ามือ: ทิศ -Y ของกระดูกหลัก (ไม่นับท่อนแขน) ผสมกับ +Z ของมือตามน้ำหนักท่อนแขน → สีต่อเนื่องที่ข้อมือ
            let dom = ord[0]; if (ARM[dom]) { const alt = ord.find(j => !ARM[j] && w[j] > 0); dom = alt === undefined ? 0 : alt; }
            const fa = Math.min(1, (BFA >= 0 ? w[BFA] : 0) + (BUA >= 0 ? w[BUA] : 0)), pd = (1 - fa) * -nn.clone().applyQuaternion(REST[dom].qi).y + fa * nn.z;
            const palmar = sm(-0.2, 0.5, pd);
            // นิ้วไหน + น้ำหนักปลายนิ้ว
            const fw = [0, 0, 0, 0, 0]; let tw = 0;
            for (let j = 0; j < NB; j++) { const f = boneFinger[j]; if (f >= 0) fw[f] += w[j]; if (/distal|tip/.test(D.names[j])) tw += w[j]; }
            let fid = 0; for (let k = 1; k < 5; k++) if (fw[k] > fw[fid]) fid = k;
            tip[i * 2] = tw * palmar; tip[i * 2 + 1] = fw[fid] > 0.5 ? fid : 5;
            // ข้อพับที่ใกล้ที่สุดบนนิ้วเดียวกัน
            let km = 0, kp = 0;
            for (const C of CREASE) {
                if (C.f !== fid || fw[fid] < 0.3) continue;
                d.subVectors(v, C.p); const ax = d.dot(C.ax), rad = d.addScaledVector(C.ax, -ax).length();
                if (rad > 0.017) continue;
                const m = Math.exp(-(ax / C.sig) * (ax / C.sig));
                if (m > km) { km = m; kp = ax; }
            }
            const web = fid > 0 && fw[fid] > 0.2 && fw[fid] < 0.8 ? (1 - Math.abs(fw[fid] - 0.5) * 3.3) * palmar : 0;     // ง่ามนิ้วฝั่งฝ่ามือ
            skin[i * 4] = M.AO[i]; skin[i * 4 + 1] = km; skin[i * 4 + 2] = kp; skin[i * 4 + 3] = palmar;
            // สีผิวพื้นฐาน
            cl.copy(SKIN.back).lerp(SKIN.arm, fa).lerp(SKIN.palm, palmar * (1 - 0.55 * fa));
            cl.lerp(SKIN.tip, tw * palmar * 0.75);
            cl.lerp(SKIN.knuckle, km * (1 - palmar) * 0.5);
            cl.lerp(SKIN.crease, km * palmar * 0.35);
            cl.lerp(SKIN.web, web * 0.4);
            col[i * 3] = cl.r; col[i * 3 + 1] = cl.g; col[i * 3 + 2] = cl.b;
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
        g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
        g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
        g.setAttribute('aSkin', new THREE.BufferAttribute(skin, 4));
        g.setAttribute('aTip', new THREE.BufferAttribute(tip, 2));
        g.setIndex(new THREE.BufferAttribute(n > 65535 ? T : Uint16Array.from(T), 1));
        g.computeBoundingSphere(); g.boundingSphere.radius *= 2;
        return (GEO = g);
    }

    // ---------- เล็บ: แผ่นโค้งแนบหลังปลายนิ้ว (สร้างจากผิวจริงของนิ้วในท่าพัก) ----------
    const NAILS = {};
    function nailGeo(tipName) {
        if (NAILS[tipName]) return NAILS[tipName];
        const g0 = handGeo(), P = g0.attributes.position.array, ti = D.names.indexOf(tipName), R = REST[ti];
        const L = [], v = new THREE.Vector3();
        for (let i = 0; i < P.length; i += 3) {
            v.set(P[i], P[i + 1], P[i + 2]).sub(R.p).applyQuaternion(R.qi);
            if (v.y > 0 && v.z > -0.003 && v.z < 0.02 && Math.abs(v.x) < 0.012) L.push(v.x, v.y, v.z);
        }
        const thumb = tipName.indexOf('thumb') === 0;
        const nx = 7, nz = 10, z0 = 0.0012, z1 = thumb ? 0.0135 : 0.0118;
        const surf = (x, z) => {                             // ความสูงผิวด้านหลังนิ้ว ณ (x, z)
            let sw = 0, sy = 0, mx = -1;
            for (let k = 0; k < L.length; k += 3) { const dx = L[k] - x, dz = L[k + 2] - z, w = Math.exp(-(dx * dx + dz * dz) / 2.2e-6); if (w > 0.02) { sw += w; sy += w * L[k + 1]; } if (Math.abs(dx) < 0.0016 && Math.abs(dz) < 0.0016) mx = Math.max(mx, L[k + 1]); }
            return sw > 0 ? Math.max(sy / sw, mx) : -1;
        };
        // แนวกลางเล็บ + ความกว้าง: ช่วง x ที่ผิวหลังนิ้วสูงไม่ต่ำกว่ายอดเกิน 2 มม. (นิ้วโป้งหน้าตัดไม่สมมาตร)
        const span = (z) => {
            let ym = -1, xm = 0; for (let x = -0.009; x <= 0.009; x += 0.0006) { const y = surf(x, z); if (y > ym) { ym = y; xm = x; } }
            let lo = xm, hi = xm; while (lo > -0.011 && surf(lo - 0.0005, z) > ym - 0.0021) lo -= 0.0005; while (hi < 0.011 && surf(hi + 0.0005, z) > ym - 0.0021) hi += 0.0005;
            return { c: (lo + hi) / 2, w: Math.max(0.006, hi - lo) };
        };
        const SP = span((z0 + z1) * 0.55);
        const pos = [], col = [], idx = [];
        const bed = SRGB(0xb88a7a), lun = SRGB(0xc8a394), edge = SRGB(0xd2bba8), fold = SRGB(0x9a6c5a), c = new THREE.Color();
        for (let j = 0; j <= nz; j++) {
            const u = j / nz, z = z0 + (z1 - z0) * u, wz = SP.w * (thumb ? 0.98 : 0.95) * (0.86 + 0.14 * Math.sin(Math.min(1, u * 1.6) * Math.PI / 2));
            for (let i = 0; i <= nx; i++) {
                const s = i / nx * 2 - 1, x = SP.c + s * wz / 2;
                const tipRound = u < 0.18 ? Math.sqrt(Math.max(0, 1 - Math.pow((0.18 - u) / 0.18, 2))) : 1;     // ปลายเล็บโค้งมน
                const xx = SP.c + (x - SP.c) * (0.55 + 0.45 * tipRound);
                let y = surf(xx, z); if (y < 0) y = 0.006;
                y += 0.0007 - 0.00045 * s * s - (u > 0.92 ? (u - 0.92) * 0.006 : 0);                  // ขอบเล็บจมใต้ผิว (โคน/ข้าง)
                pos.push(xx, y, z);
                const lu = u > 0.72 ? sm(0.72, 0.86, u) * (1 - s * s) : 0;
                c.copy(bed).lerp(lun, lu * 0.5).lerp(edge, (1 - sm(0.02, 0.10, u)) * 0.6).lerp(fold, sm(0.9, 1.0, u) * 0.7 + Math.max(0, Math.abs(s) - 0.8) * 1.5);
                col.push(c.r, c.g, c.b);
            }
        }
        for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
            const a = j * (nx + 1) + i, b = a + 1, cc = a + nx + 1, dd = cc + 1;
            idx.push(a, cc, b, b, cc, dd);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
        g.setIndex(idx); g.computeVertexNormals();
        const nr = g.attributes.normal; for (let i = 0; i < nr.count; i++) if (nr.getY(i) < 0) nr.setXYZ(i, -nr.getX(i), -nr.getY(i), -nr.getZ(i));
        return (NAILS[tipName] = g);
    }

    // ---------- วัสดุผิว ----------
    const VERT_PRE = `attribute vec4 aSkin;\nattribute vec2 aTip;\nvarying vec3 vRest;\nvarying vec4 vSkin;\nvarying vec2 vTip;\n`;
    const FRAG_PRE = `
uniform vec4 uPress; uniform float uPressP; uniform float uSkinScale; uniform float uCut;
varying vec3 vRest; varying vec4 vSkin; varying vec2 vTip;
float skHash(vec3 p) { p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float skNoise(vec3 x) { vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(skHash(i), skHash(i + vec3(1.0, 0.0, 0.0)), f.x), mix(skHash(i + vec3(0.0, 1.0, 0.0)), skHash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
     mix(mix(skHash(i + vec3(0.0, 0.0, 1.0)), skHash(i + vec3(1.0, 0.0, 1.0)), f.x), mix(skHash(i + vec3(0.0, 1.0, 1.0)), skHash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
`;
    const FRAG_COLOR = `
	if (vRest.y < uCut) discard;   // ผิวที่อยู่ใต้แขนเสื้อ ไม่ต้องวาด (กันผิวทะลุผ้าตรงข้อพับ)
	vec3 skQ = vRest * 1000.0;
	float skFw = max(length(fwidth(skQ)), 1e-4);
	float skMot = skNoise(skQ * 0.085) * 0.6 + skNoise(skQ * 0.21 + 7.0) * 0.4;
	diffuseColor.rgb *= 0.92 + 0.16 * skMot;
	float skSpot = smoothstep(0.80, 0.93, skNoise(skQ * 0.5 + 3.0)) * (1.0 - vSkin.w);
	diffuseColor.rgb *= 1.0 - 0.10 * skSpot;
	float skFid = floor(vTip.y + 0.5);
	float skPr = (skFid < 0.5 ? uPress.x : skFid < 1.5 ? uPress.y : skFid < 2.5 ? uPress.z : skFid < 3.5 ? uPress.w : skFid < 4.5 ? uPressP : 0.0) * vTip.x;
	diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.08, 1.04, 0.88) + vec3(0.035, 0.03, 0.01), clamp(skPr, 0.0, 1.0) * 0.6);
	float skKp = vSkin.z * 1000.0;
	float skKw = vSkin.y * (0.5 + 0.5 * cos(skKp * 4.0 + skNoise(skQ * 0.6) * 2.6)) * (1.0 - smoothstep(0.35, 1.3, skFw));
	float skPores = (skNoise(skQ * 2.2) - 0.5) * (1.0 - smoothstep(0.10, 0.42, skFw));
	float skLines = (skNoise(vec3(skQ.x * 1.5, skQ.y * 0.4, skQ.z * 1.5)) - 0.5) * (1.0 - smoothstep(0.22, 0.8, skFw));
	float skH = 0.035 * skPores + 0.045 * skLines - 0.11 * skKw * (1.0 - vSkin.w) - 0.10 * vSkin.y * vSkin.w * exp(-skKp * skKp * 0.5);
`;
    const FRAG_ROUGH = `
	roughnessFactor = clamp(roughnessFactor + 0.10 * skKw + 0.08 * (skMot - 0.5) - 0.12 * vTip.x + 0.06 * (1.0 - vSkin.x), 0.28, 0.92);
`;
    const FRAG_NORMAL = `
	{
		vec3 skDx = dFdx(-vViewPosition), skDy = dFdy(-vViewPosition);
		vec3 skR1 = cross(skDy, normal), skR2 = cross(normal, skDx);
		float skDet = dot(skDx, skR1) * faceDirection;
		vec2 skDh = vec2(dFdx(skH), dFdy(skH)) * 0.001 * uSkinScale;
		vec3 skG = sign(skDet) * (skDh.x * skR1 + skDh.y * skR2);
		normal = normalize(abs(skDet) * normal - skG);
	}
`;
    const FRAG_AO = `
	reflectedLight.indirectDiffuse *= vSkin.x;
	reflectedLight.indirectSpecular *= mix(1.0, vSkin.x, 0.75);
	reflectedLight.directDiffuse *= mix(1.0, vSkin.x, 0.3);
`;
    // แสงทะลุผิว (subsurface): แสงห่อเข้าไปฝั่งเงาได้มากในช่องแดง → ขอบเงานุ่มอมแดงแบบผิวคน
    const SSS_FROM = 'reflectedLight.directDiffuse += ( 1.0 - clearcoatDHR ) * irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );';
    const SSS_TO = `{
		float skNL = dot( geometry.normal, directLight.direction );
		vec3 skW = vec3( 0.46, 0.17, 0.10 );
		vec3 skIrr = clamp( ( vec3( skNL ) + skW ) / ( 1.0 + skW ), 0.0, 1.0 ) * directLight.color;
		#ifndef PHYSICALLY_CORRECT_LIGHTS
			skIrr *= PI;
		#endif
		reflectedLight.directDiffuse += ( 1.0 - clearcoatDHR ) * skIrr * BRDF_Diffuse_Lambert( material.diffuseColor );
	}`;
    function patchSkin(sh, U) {
        Object.assign(sh.uniforms, U);
        sh.vertexShader = VERT_PRE + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvRest = position; vSkin = aSkin; vTip = aTip;');
        const lp = THREE.ShaderChunk.lights_physical_pars_fragment;
        sh.fragmentShader = sh.fragmentShader
            .replace('#include <common>', '#include <common>\n' + FRAG_PRE)
            .replace('#include <color_fragment>', '#include <color_fragment>\n' + FRAG_COLOR)
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + FRAG_ROUGH)
            .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + FRAG_NORMAL)
            .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + FRAG_AO)
            .replace('#include <lights_physical_pars_fragment>', lp.indexOf(SSS_FROM) >= 0 ? lp.replace(SSS_FROM, SSS_TO) : lp);
    }
    // scale = หน่วยฉากต่อ 1 เมตรของมือ (ใช้คิดความลึกลายผิว)
    const skinMat = (scale = 1) => {
        const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.56, metalness: 0, clearcoat: 0.16, clearcoatRoughness: 0.4, envMapIntensity: 0.55 });
        const U = { uPress: { value: new THREE.Vector4() }, uPressP: { value: 0 }, uSkinScale: { value: scale }, uCut: { value: -10 } };
        m.userData.U = U; m.extensions = { derivatives: true };
        m.onBeforeCompile = (sh) => patchSkin(sh, U);
        m.customProgramCacheKey = () => 'flickSkin2';
        return m;
    };
    let NM = null;
    const nailMat = () => NM || (NM = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.4, metalness: 0, clearcoat: 0.22, clearcoatRoughness: 0.25, envMapIntensity: 0.45 }));


    // ---------- v5.10 แขนเสื้อนักเรียนสีขาวแขนสั้น (ผ้าหลวม ทิ้งตัว ชายแขนพับเย็บ) ----------
    let SGEO = null, WEAVE = null;
    function sleeveGeo() {
        if (SGEO || !D.SL) return SGEO;
        const S = D.SL, n = S.n, ks = S.ks, Pq = b64(S.P, Uint16Array), Nq = b64(S.N, Int8Array), Wq = b64(S.W, Uint8Array), Aq = b64(S.A, Uint8Array);
        const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
            for (let k = 0; k < 3; k++) { pos[i * 3 + k] = S.bmin[k] + Pq[i * 3 + k] / 65535 * (S.bmax[k] - S.bmin[k]); nor[i * 3 + k] = Nq[i * 3 + k] / 127; }
            uv[i * 2] = (i % (ks + 1)) / ks * 6; uv[i * 2 + 1] = (S.y0 - pos[i * 3 + 1]) * 38;
            si[i * 4 + 1] = BFA; si[i * 4 + 2] = BUA;
            for (let k = 0; k < 4; k++) sw[i * 4 + k] = Wq[i * 4 + k] / 255;
            const a = Aq[i] / 255; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = a;
        }
        const idx = []; const R = S.rows;
        for (let r = 0; r < R - 1; r++) for (let k = 0; k < ks; k++) {
            const a = r * (ks + 1) + k, b = a + 1, c = a + ks + 1, e = c + 1;
            if (S.flip) idx.push(a, b, c, b, e, c); else idx.push(a, c, b, b, c, e);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
        g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
        g.setIndex(idx); g.computeBoundingSphere(); g.boundingSphere.radius *= 2;
        return (SGEO = g);
    }
    // ลายผ้าฝ้ายทอ: เส้นยืน/เส้นพุ่ง + ปุ่มฝ้าย (slub) + สีซีดไม่เท่ากัน
    function weaveTex() {
        if (WEAVE) return WEAVE;
        const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N;
        const x = cv.getContext('2d'), im = x.createImageData(N, N), d = im.data;
        const h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
            const wx = Math.sin(i * Math.PI / 2) * 0.5 + 0.5, wy = Math.sin(j * Math.PI / 2) * 0.5 + 0.5;
            const over = ((i >> 1) + (j >> 1)) & 1, th = over ? wx : wy;
            const slub = h(Math.floor(i / 9), j) > 0.93 ? 0.12 : 0, fade = 0.06 * Math.sin(i * 0.05 + h(1, j >> 4) * 6) + 0.05 * h(i >> 3, j >> 5);
            const v = 0.80 + 0.14 * th + slub + fade + 0.05 * (h(i, j) - 0.5), o = (j * N + i) * 4;
            d[o] = Math.min(255, 255 * v); d[o + 1] = Math.min(255, 255 * v); d[o + 2] = Math.min(255, 255 * v); d[o + 3] = 255;
        }
        x.putImageData(im, 0, 0);
        WEAVE = new THREE.CanvasTexture(cv); WEAVE.colorSpace = THREE.SRGBColorSpace; WEAVE.wrapS = WEAVE.wrapT = THREE.RepeatWrapping; WEAVE.anisotropy = 4;
        return WEAVE;
    }
    const sleeveMat = () => { const m = new THREE.MeshStandardMaterial({ map: weaveTex(), bumpMap: weaveTex(), bumpScale: 0.0004, vertexColors: true, roughness: 0.93, metalness: 0, envMapIntensity: 0.35 }); m.color.set(0xeeede6); return m; };   // ผ้าฝ้ายขาวเสื้อนักเรียน
    // v5.10: มือจางเฉพาะจุดบนจอ (ตรงที่บังลูกแก้วคู่แข่ง) — สุ่มทิ้งพิกเซลแบบ dither ในวงกลม (x, y พิกเซลบัฟเฟอร์, รัศมี, ความแรง) · ใช้กับมือในฉากจริงเท่านั้น
    const FADE_GLSL = `
	for (int fi = 0; fi < 4; fi++) { vec4 FD = uFade[fi]; if (FD.z > 0.0) {
		float fdd = length(gl_FragCoord.xy - FD.xy), fa = 1.0 - FD.w * (1.0 - smoothstep(FD.z * 0.5, FD.z, fdd));
		float fn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
		if (fn > fa) discard; } }
`;
    function addFade(mat, U) {
        const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
        mat.onBeforeCompile = function (sh, r) {
            if (prev) prev.call(this, sh, r);
            sh.uniforms.uFade = U.uFade;
            sh.fragmentShader = 'uniform vec4 uFade[4];\n' + sh.fragmentShader.replace('void main() {', 'void main() {\n' + FADE_GLSL);
        };
        mat.customProgramCacheKey = () => key + '|fade';
        mat.needsUpdate = true;
        return mat;
    }
    const FINGERS = ['index', 'middle', 'ring', 'pinky'];
    const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _down = new THREE.Vector3(0, -1, 0);
    class Hand {
        // side: 1 = มือขวา, -1 = มือซ้าย
        constructor(side, mat, nailM, sleeveM) {
            this.side = side; this.mat = mat;
            this.root = new THREE.Group(); this.root.scale.x = side;
            const bones = []; this.rest = []; this.byName = {};
            D.joints.forEach((j, i) => {
                const b = new THREE.Bone(); b.name = D.names[i];
                if (j[7] < 0) { b.position.copy(REST[i].p); b.quaternion.copy(REST[i].q); this.root.add(b); }
                else { const pq = REST[j[7]].qi; b.position.copy(REST[i].p).sub(REST[j[7]].p).applyQuaternion(pq); b.quaternion.copy(pq).multiply(REST[i].q); bones[j[7]].add(b); }
                this.rest.push(b.quaternion.clone()); bones.push(b); this.byName[b.name] = i;
            });
            this.bones = bones;
            this.mesh = new THREE.SkinnedMesh(handGeo(), mat); this.mesh.frustumCulled = false;
            this.root.add(this.mesh);
            this.root.updateMatrixWorld(true);
            this.mesh.bind(new THREE.Skeleton(bones));
            if (sleeveM && D.SL) { this.sleeve = new THREE.SkinnedMesh(sleeveGeo(), sleeveM); this.sleeve.frustumCulled = false; this.sleeve.castShadow = true; this.sleeve.receiveShadow = true; this.root.add(this.sleeve); this.root.updateMatrixWorld(true); this.sleeve.bind(this.mesh.skeleton); if (mat.userData.U) mat.userData.U.uCut.value = D.SL.y0 - D.SL.cuff - 0.014; }
            const nm = nailM || nailMat();
            for (const f of ['thumb', 'index', 'middle', 'ring', 'pinky']) {
                const tn = f === 'thumb' ? 'thumb-tip' : f + '-finger-tip';
                const n = new THREE.Mesh(nailGeo(tn), nm); n.castShadow = false; n.receiveShadow = true;
                bones[this.byName[tn]].add(n);
            }
        }
        // แรงกดที่ปลายนิ้ว (0..1) → ปลายนิ้วซีด: [โป้ง, ชี้, กลาง, นาง, ก้อย]
        press(a) { const U = this.mat.userData.U; if (!U) return; U.uPress.value.set(a[0] || 0, a[1] || 0, a[2] || 0, a[3] || 0); U.uPressP.value = a[4] || 0; }
        // หมุนข้อต่อจากท่าพัก (เรเดียน ในแกนของข้อเอง): x = งอ(+)/แอ่นหลัง(-), y = กาง, z = บิด
        joint(name, x = 0, y = 0, z = 0) {
            const i = this.byName[name]; if (i === undefined) return;
            _e.set(-x, y, z, 'YXZ'); _q.setFromEuler(_e);
            this.bones[i].quaternion.copy(this.rest[i]).multiply(_q);
        }
        // นิ้ว (ชี้/กลาง/นาง/ก้อย): [โคนนิ้ว, ข้อกลาง, ข้อปลาย, กาง]
        finger(f, a) {
            const n = f + '-finger-';
            this.joint(n + 'phalanx-proximal', a[0], a[3] || 0, 0);
            this.joint(n + 'phalanx-intermediate', a[1]);
            this.joint(n + 'phalanx-distal', a[2]);
        }
        // นิ้วโป้ง: [โคน งอ, โคน กาง, โคน บิด, ข้อกลาง, ข้อปลาย]
        thumb(a) {
            this.joint('thumb-metacarpal', a[0], a[1], a[2]);
            this.joint('thumb-phalanx-proximal', a[3]);
            this.joint('thumb-phalanx-distal', a[4]);
        }
        // หันท่อนแขน (ข้อมือ→ศอก) ไปตามทิศในเฟรมของกลุ่มที่มืออยู่ (งอที่ข้อมือ)
        forearm(dirWorld) {
            const b = this.bones[this.byName.forearm]; if (!b) return;
            _q.copy(this.root.quaternion).invert();
            _v.copy(dirWorld).applyQuaternion(_q); _v.x *= this.side; _v.normalize();
            b.quaternion.setFromUnitVectors(_down, _v);
        }
        // หันต้นแขน (ศอก→ไหล่) ไปตามทิศในเฟรมของกลุ่ม (เรียกหลัง forearm)
        upperarm(dirWorld) {
            const b = this.bones[this.byName.upperarm], fb = this.bones[this.byName.forearm]; if (!b || !fb) return;
            _q.copy(this.root.quaternion).invert();
            _v.copy(dirWorld).applyQuaternion(_q); _v.x *= this.side;
            _q.copy(fb.quaternion).invert(); _v.applyQuaternion(_q).normalize();
            b.quaternion.setFromUnitVectors(_down, _v);
        }
        apply(P) {
            FINGERS.forEach(f => this.finger(f, P[f] || [0, 0, 0, 0]));
            this.thumb(P.thumb || [0, 0, 0, 0, 0]);
        }
        // จุดบนข้อ (พิกัดโลก): off ในแกนของข้อ (x = แกนงอ, y = หลังนิ้ว, z = ถอยจากปลาย)
        point(name, off, out) {
            const b = this.bones[this.byName[name]];
            return b.localToWorld((out || new THREE.Vector3()).copy(off || _zero));
        }
    }
    const _zero = new THREE.Vector3();
    const lerpPose = (A, B, t, out = {}) => {
        for (const k of ['thumb', 'index', 'middle', 'ring', 'pinky']) {
            const a = A[k] || [], b = B[k] || [], n = k === 'thumb' ? 5 : 4, o = out[k] || (out[k] = []);
            for (let i = 0; i < n; i++) o[i] = (a[i] || 0) + ((b[i] || 0) - (a[i] || 0)) * t;
        }
        return out;
    };
    return { Hand, FINGERS, lerpPose, skinMat, handGeo, nailMat, sleeveMat, addFade };
})();
return FlickRig;
})();


/* ==== src/js/toss_log.js ==== */
/* ทอยเส้น · ตัวอ่านบันทึกช็อตของห้อง (TL) — ล้วน ไม่มี DOM/three/Firebase · ใช้ได้ทั้งเบราว์เซอร์และ node (เทสต์/เซิร์ฟเวอร์ B8c)
   หลัก (API.md ข้อ 1–5): ทุกเครื่องสร้าง state จาก "seed ห้อง + รายการ shots ตามลำดับ key" เอง → ผลตรงทุกบิต · ไม่เชื่อตำแหน่งใน post
   รูปแบบช็อตในห้อง (สคีมาเดิมของเกมดีด · rules v528 ไม่ต้องแก้): {by, pi, dx, dz, power, ts}
     ปกติ      : by = เจ้าของ pi · pi = คนที่ถึงตา · (dx,dz) ทิศ · power = TOSS.packPower(แรง 0–22, rel) (จังหวะปล่อยฝังในแรง · ไม่ต้องแก้ rules · API.md ทางเลือก B)
     ข้ามตาเอง  : by = เจ้าของ · (0,0,0)                         → core ฝาตาย 'skip'
     ข้ามตาแทน  : by ≠ เจ้าของ · (0,0,0) · ts ≥ จุดตั้งต้น + SKIP_MS → 'skip' (เจ้าของตาค้าง/เน็ตหลุด)
     ออกจากเกม  : (0,+1,0) "ทอยถอยหลังแรง 0" (UI ทำไม่ได้) · by = เจ้าของ = ออกเอง (ทันที)
                  · by ≠ เจ้าของ ตอนถึงตาเขา + ts ≥ จุดตั้งต้น + SKIP_MS = ตัดคนที่หลุดนาน → ตาต่อๆ ไปของคนนั้นข้ามอัตโนมัติ
     อื่นๆ (ผิดตา/ผิดเจ้าของ/เร็วเกิน/ตัวเลขผิด) = ข้ามทิ้ง ทุกเครื่องเหมือนกัน
   จุดตั้งต้น (anchor) = ts ของช็อตล่าสุดที่เล่นจริง (ตาแรก = room.startAt) · ts ของช็อตเราเองที่เซิร์ฟเวอร์ยังไม่ยืนยัน = ค่าประมาณ → รอ (wait) */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('../../core/bots.js'));
  else root.TL = factory(root.TOSS);
})(typeof self !== 'undefined' ? self : this, function (TOSS) {
  'use strict';
  var TL = { SKIP_MS: 45000, DIST: { near: 3, mid: 4, far: 5 }, TAG: '-t2-p99' };   // -t2: แกน PHYS bd2df588 (PHYS_REV 4 · rel · เหรียญ Ø25 มม. · เลเวลความนิ่ง · ช็อต power แบบ pack) เล่นร่วมกับ -t1 ไม่ได้   // -p99: rules เดิมบังคับ shots.ts === now (เวลาเซิร์ฟเวอร์) สำหรับห้องลงท้าย -p3…-p99 (ผลตรวจ H1)

  // seed ห้อง: rules ห้องรับ config.stage 1–9 เท่านั้น → ผสมกับรหัสห้อง (push-key สุ่ม · ทุกเครื่องเห็นเหมือนกัน) = uint32
  TL.seedOf = function (roomId, stage) {
    var h = 0x811c9dc5 | 0, s = String(roomId || '');
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= Math.imul((stage | 0) + 1, 0x9E3779B1);
    h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h ^= h >>> 12;
    return h >>> 0;
  };
  // รายชื่อผู้เล่น (uid เรียง = ลำดับ pi ตรงกันทุกเครื่อง) + ตั้งค่าแมตช์จาก config ห้อง
  TL.roster = function (members) {
    members = members || {};
    return Object.keys(members).filter(function (u) { return members[u] && members[u].joined; }).sort()
      .map(function (u) { return { uid: u, name: String(members[u].name || 'ผู้เล่น').slice(0, 16) }; });
  };
  TL.matchCfg = function (roomId, config, np) {
    var c = config || {}, seed = TL.seedOf(roomId, c.stage), first = seed % np, order = [];
    for (var i = 0; i < np; i++) order.push((first + i) % np);   // คนทอยก่อนตาแรกหมุนตาม seed (หัวห้องไม่ได้ทอยก่อนทุกครั้ง)
    var cfg = { dist: TL.DIST[c.dist] || 4, np: np, rounds: 5, order: order }, lv = TL.lvsOf(c.lvs, np);
    if (lv) cfg.lvs = lv;
    return { seed: seed, cfg: cfg };
  };
  // เลเวลความนิ่ง (API.md "เลเวลกับความนิ่ง"): อ่านจาก config.lvs ของห้องเท่านั้น (Cloud Function เขียน · rules ห้ามไคลเอนต์ · B8c)
  //   ผิดรูปแบบ/ไม่มี = ทุกคน 1 (ไม่ใช้ค่าที่สมาชิกเขียนเอง/getMe ของตัวเองแทนคนอื่น)
  TL.lvsOf = function (a, np) {
    if (!Array.isArray(a) || a.length !== np) return null;
    for (var i = 0; i < np; i++) if (typeof a[i] !== 'number' || a[i] !== (a[i] | 0)) return null;
    return a.map(function (v) { return Math.max(1, Math.min(TOSS.LV_MAX || 30, v)); });
  };
  TL.isZero = function (s) { return s.dx === 0 && s.dz === 0 && s.power === 0; };
  TL.isQuit = function (s) { return s.dx === 0 && s.dz === 1 && s.power === 0; };
  // ช็อตที่ส่งขึ้นห้อง: ปัดทศนิยมก่อน (คนทอยจำลองด้วยค่าที่ปัดแล้วเหมือนเครื่องอื่น)
  //   rel = จังหวะปล่อย (TOSS.relFromHold · จำนวนเต็ม −1000..1000) → ฝังใน power (TOSS.packPower) · ผู้ทอยเองจำลองด้วยค่าที่ unpack แล้ว เหมือนเครื่องอื่น
  TL.quant = function (dx, dz, power, rel) {
    var L = Math.sqrt(dx * dx + dz * dz) || 1;
    dx = Math.round(dx / L * 1e6) / 1e6; dz = Math.round(dz / L * 1e6) / 1e6;
    if (dx === 0 && dz === 0) dz = -1;
    return { dx: dx, dz: dz, power: TOSS.packPower(Math.max(0, Math.min(22, power)), rel | 0) };
  };
  // ช็อตในห้อง → ช็อตของแกน {pi,dx,dz,power,rel} (ข้ามตา (0,0,0) ผ่านตรง)
  TL.shotOf = function (pi, s) { return TOSS.unpackShot({ pi: pi, dx: s.dx, dz: s.dz, power: s.power }); };
  function okShot(s) {
    return s && typeof s === 'object' && typeof s.by === 'string' && typeof s.pi === 'number' && s.pi === (s.pi | 0) &&
      typeof s.dx === 'number' && typeof s.dz === 'number' && typeof s.power === 'number' && isFinite(s.dx) && isFinite(s.dz) && isFinite(s.power);
  }

  // ช็อต "ออก" ที่นั่งตัวเองแบบถูกรูป (R3-1): by = เจ้าของที่นั่ง · (0,1,0) · รูปช็อตถูก · มี ts — ใช้ทั้งใน resolve และ shotList ของเซิร์ฟเวอร์ (ความหมายเดียวกัน)
  TL.isSelfQuit = function (s, uids) { return !!s && TL.isQuit(s) && okShot(s) && typeof s.ts === 'number' && isFinite(s.ts) && uids[s.pi] === s.by; };

  TL.MAX_SHOTS = 500;   // ช็อตขยะ (ผลตรวจ L2 · R2-1): นับเฉพาะช็อตที่ "อ่าน" (ไม่นับช็อตของ uid ที่โดนเพดานปฏิเสธ) · เกิน = จบ ended 'abort' ทุกเครื่องเหมือนกัน (ไม่ค้าง · B8c ไม่จ่าย) · แมตช์ปกติ ≤ ~60
  TL.REJ_MAX = 40;      // R2-1: ช็อตที่ถูกปฏิเสธต่อ uid เกินนี้ → ไม่อ่านช็อตอื่นของ uid นั้นอีก (ยกเว้น "ออกครั้งแรก" ของที่นั่งตัวเอง · R3-1) · คนเล่นปกติโดนปฏิเสธแทบไม่เกิน 2–3
  // ลำดับบันทึก (ผลตรวจ H2): เรียงตาม (ts เซิร์ฟเวอร์, key) ไม่ใช่ key อย่างเดียว — key แทรกย้อนหลังได้ แต่ ts ถูก rules บังคับ = เวลาที่มาถึงเซิร์ฟเวอร์
  //   ช็อตของเราที่ยังไม่ยืนยัน (ts ยังเป็นค่าประมาณ) ไว้ท้ายสุด · ไม่มี ts = ท้ายสุด (และถือว่าผิด)
  TL.order = function (list, pend) {
    pend = pend || {};
    return list.map(function (s, j) {
      var k = String(s && s.key), t = s && typeof s.ts === 'number' && isFinite(s.ts) ? s.ts : Infinity;
      return { s: s, t: pend[k] ? Infinity : t, p: pend[k] ? 1 : 0, k: k, j: j };
    }).sort(function (a, b) { return (a.t === b.t ? 0 : a.t < b.t ? -1 : 1) || a.p - b.p || (a.k < b.k ? -1 : a.k > b.k ? 1 : a.j - b.j); }).map(function (x) { return x.s; });
  };
  /* อ่านบันทึกทั้งหมดใหม่ทุกครั้ง (ถูก: ~0.05 ms/ช็อต · แมตช์ ≤ ~40 ช็อต)
     ctx = {seed, cfg, uids:[uid ตาม pi], startAt} · list = [{key, by, pi, dx, dz, power, ts}] เรียงตาม key · pend = {key:1} ช็อตเราที่ยังไม่ยืนยัน
     คืน {state, steps:[{i, key, by, pi, shot, virt, kind, res}], quit:{pi:1}, anchorTs, anchorKey, wait, next, ended}
       ended = 'leave' เมื่อเหลือผู้เล่นที่ไม่ออก ≤ 1 คน (ผลตรวจ M2: จบเพราะคนออกเป็นเหตุการณ์ในบันทึก ทุกเครื่อง/เซิร์ฟเวอร์ได้ผลเดียวกัน)
       ended = 'abort' เมื่อช็อตที่อ่านเกิน MAX_SHOTS (R2-1 · บันทึกผิดปกติ: จบทุกเครื่องเหมือนกัน แทนการค้าง)
       i ของ step = ลำดับในรายการที่เรียงแล้ว (TL.order) · ใช้เป็นเลข post
       steps = ช็อตที่ "เล่นจริง" ตามลำดับ (virt = ข้ามตาอัตโนมัติของคนที่ออกแล้ว ไม่มีในห้อง) · next = index ช็อตถัดไปที่ยังไม่ได้อ่าน */
  TL.resolve = function (ctx, list, pend, prev) {
    pend = pend || {};
    list = TL.order(list, pend);
    var st, steps, quit, anchorTs, anchorKey, anchorI = -1, wait = false, i, i0 = 0, skipped, ended = '', rej, cnt = 0;
    var np = ctx.uids.length;
    // ต่อจากผลก่อนหน้า (ประหยัดบนมือถือ): ใช้ได้เมื่อ key ช่วงต้นเหมือนเดิมและรอบก่อนไม่ได้ "รอ" · ts ของจุดตั้งต้นอ่านใหม่จากรายการล่าสุด
    if (prev && prev.ctx === ctx && !prev.wait && !prev.ended && prev.keys && prev.keys.length <= list.length && prev.keys.every(function (k, j) { return list[j] && list[j].key === k; })) {
      st = prev.state; steps = prev.steps.slice(); quit = Object.assign({}, prev.quit); anchorTs = prev.anchorTs; anchorKey = prev.anchorKey; anchorI = prev.anchorI; skipped = prev.skipped.slice(); i0 = prev.next; rej = Object.assign({}, prev.rej); cnt = prev.cnt;
      if (anchorI >= 0 && list[anchorI] && typeof list[anchorI].ts === 'number') anchorTs = list[anchorI].ts;
    } else {
      st = TOSS.init(ctx.seed, ctx.cfg); steps = []; quit = {}; anchorTs = typeof ctx.startAt === 'number' ? ctx.startAt : 0; anchorKey = null; skipped = []; rej = {};
    }
    function autoSkip() {
      var g = 0;
      while (st.phase === 'play' && quit[TOSS.current(st)] && g++ < 64) {
        var pi = TOSS.current(st), r = TOSS.sim(st, { pi: pi, dx: 0, dz: 0, power: 0 }, { path: false });
        if (!r.ok) break;
        steps.push({ i: -1, key: null, by: null, pi: pi, shot: { pi: pi, dx: 0, dz: 0, power: 0 }, virt: true, kind: 'auto', res: r });
        st = r.state;
      }
    }
    function left() { var a = 0; for (var q = 0; q < np; q++) if (!quit[q]) a++; return a; }
    // ช็อตเราที่ยังไม่ยืนยัน: ts จริงยังไม่รู้ → ช็อตที่ยืนยันแล้วซึ่งเวลาใกล้/หลังค่าประมาณของเรา อาจอยู่ "หลัง" ช็อตเราจริง → รอ
    var pendMin = Infinity;
    list.forEach(function (x) { if (x && pend[x.key] && typeof x.ts === 'number' && x.ts < pendMin) pendMin = x.ts; });
    if (!i0) autoSkip();
    var by0 = '';
    function rejAdd(k) { if (by0) rej[by0] = (rej[by0] || 0) + 1; }
    var skipped0 = skipped;
    skipped = { push: function (e) { skipped0.push(e); if (e[1] !== 'rej' && e[1] !== 'over') rejAdd(); return skipped0.length; } };   // ทุกการปฏิเสธนับให้ uid ผู้เขียน (R2-1)
    for (i = i0; i < list.length; i++) {
      var s = list[i];
      by0 = s && typeof s.by === 'string' ? s.by : '';
      var selfQ = TL.isSelfQuit(s, ctx.uids), q1 = selfQ && !quit[s.pi];   // R3-1: ยกเว้นเพดานปฏิเสธเฉพาะ "ออกครั้งแรก" ของที่นั่ง
      if (by0 && (rej[by0] || 0) >= TL.REJ_MAX && !q1) { skipped.push([i, 'rej']); continue; }   // R2-1: ไม่อ่าน · ไม่นับเพดานรวม
      if (selfQ && !q1) { skipped.push([i, 'dup-quit']); continue; }   // R3-1: ออกซ้ำ (ออกแล้ว/ถูกตัดแล้ว) = ขยะของผู้เขียน · ไม่นับตัวนับ MAX_SHOTS (ออกซ้ำทำให้ห้อง abort ไม่ได้)
      if (st.phase === 'play' && !ended && ++cnt > TL.MAX_SHOTS) { ended = 'abort'; skipped.push([i, 'cap']); continue; }
      if (!okShot(s) || typeof s.ts !== 'number' || !isFinite(s.ts)) { skipped.push([i, 'bad']); continue; }   // ไม่มี ts = ผิด (H1)
      if (st.phase !== 'play' || ended) { skipped.push([i, 'over']); continue; }
      if (!pend[s.key] && pendMin < Infinity && s.ts >= pendMin - 3000) { wait = true; break; }
      var owner = ctx.uids[s.pi];
      if (!owner) { skipped.push([i, 'no-player']); continue; }
      var cur = TOSS.current(st), mine = s.by === owner;
      if (TL.isQuit(s)) {
        if (mine) {
          quit[s.pi] = 1; steps.push({ i: i, key: s.key, by: s.by, pi: s.pi, shot: null, virt: false, kind: 'quit', res: null });   // ออกซ้ำถูกคัดออกข้างบนแล้ว (R3-1)
          if (s.pi === cur) { anchorTs = s.ts; anchorKey = s.key || null; anchorI = i; }   // ออกตอนถึงตาตัวเอง = จุดตั้งต้นใหม่ของคนถัดไป (M1)
          autoSkip(); if (left() <= 1) ended = 'leave'; continue;
        }
        // ตัดคนที่หลุด (ทำแทน) — ต้องถึงตาเขา + เลยเวลา + ตาก่อนของเขาถูก "ข้ามแทน" มาแล้ว (หมดเวลาสองตาติด · M1)
        if (s.pi !== cur || quit[s.pi]) { skipped.push([i, 'not-turn']); continue; }
        if (anchorKey && pend[anchorKey]) { wait = true; break; }
        if (s.ts < anchorTs + TL.SKIP_MS) { skipped.push([i, 'early']); continue; }
        var lastOwn = null; for (var j = steps.length - 1; j >= 0; j--) if (steps[j].pi === s.pi && !steps[j].virt) { lastOwn = steps[j]; break; }
        if (!lastOwn || lastOwn.kind !== 'skip') { skipped.push([i, 'kick-first']); continue; }
        quit[s.pi] = 1; steps.push({ i: i, key: s.key, by: s.by, pi: s.pi, shot: null, virt: false, kind: 'kick', res: null });
        anchorTs = s.ts; anchorKey = s.key || null; anchorI = i;
        autoSkip(); if (left() <= 1) ended = 'leave'; continue;
      }
      if (s.pi !== cur) { skipped.push([i, 'not-turn']); continue; }
      var kind = 'shot';
      if (!mine) {
        if (!TL.isZero(s)) { skipped.push([i, 'not-owner']); continue; }
        if (pend[s.key] || (anchorKey && pend[anchorKey])) { wait = true; break; }   // เวลาเซิร์ฟเวอร์ยังไม่ยืนยัน → รอ
        if (s.ts < anchorTs + TL.SKIP_MS) { skipped.push([i, 'early']); continue; }
        kind = 'skip';
      } else if (TL.isZero(s)) kind = 'self-skip';
      var shot = TL.shotOf(s.pi, s), r = TOSS.sim(st, shot, { path: false });
      if (!r.ok) { skipped.push([i, r.err]); continue; }
      steps.push({ i: i, key: s.key, by: s.by, pi: s.pi, shot: shot, virt: false, kind: kind, res: r });
      st = r.state;
      if (typeof s.ts === 'number') anchorTs = s.ts;
      anchorKey = s.key || null; anchorI = i;
      autoSkip();
    }
    return { state: st, steps: steps, quit: quit, anchorTs: anchorTs, anchorKey: anchorKey, anchorI: anchorI, wait: wait, next: i, skipped: skipped0, ctx: ctx, ended: ended, rej: rej, cnt: cnt,
      keys: list.slice(0, i).map(function (x) { return x && x.key; }) };
  };

  // hash 8 หลัก ↔ post.order (rules: order.$i = ตัวเลข 0–5 · ไม่มีฟิลด์ h) → 8 ตัว ค่า nibble/4 (0–3.75 แม่นยำในเลขฐานสอง)
  TL.hashToOrder = function (h) {
    var o = {}; h = String(h || '');
    for (var i = 0; i < 8; i++) o[i] = parseInt(h.charAt(i) || '0', 16) / 4;
    return o;
  };
  TL.orderToHash = function (o) {
    if (!o || typeof o !== 'object') return '';
    var s = '';
    for (var i = 0; i < 8; i++) { var v = o[i]; if (typeof v !== 'number' || !(v >= 0 && v <= 3.75)) return ''; s += (Math.round(v * 4) & 15).toString(16); }
    return s;
  };
  // post ของคนทอย (ตรวจ desync เท่านั้น · rules: phase toss|play · marbles.$i 0–9 {p,x,z,holed})
  TL.makePost = function (by, res) {
    var p = { by: by, phase: 'toss', order: TL.hashToOrder(res.hash) }, m = {}, n = 0;
    (res.post || []).slice(0, 10).forEach(function (c) { m[n++] = { p: c.p, x: c.x, z: c.z, holed: !!c.holed }; });
    if (n) p.marbles = m;
    return p;
  };
  // เทียบ post กับผลในเครื่อง → '' ตรง · 'hash' ไม่ตรง · 'pos' ตำแหน่งไม่ตรง · 'by' ไม่ใช่คนทอย
  TL.checkPost = function (post, step) {
    if (!post || !step || !step.res) return '';
    if (post.by !== step.by) return 'by';
    var h = TL.orderToHash(post.order);
    if (h && h !== step.res.hash) return 'hash';
    var a = post.marbles ? Object.keys(post.marbles).map(function (k) { return post.marbles[k]; }) : [], b = step.res.post || [];
    if (a.length !== b.length) return 'pos';
    for (var i = 0; i < a.length; i++) if (!a[i] || a[i].p !== b[i].p || a[i].x !== b[i].x || a[i].z !== b[i].z) return 'pos';
    return '';
  };
  return TL;
});


/* ==== src/js/scene.js ==== */
/* ทอยเส้น · ฉาก 3D (TS.W) — ลานดินหน้าบ้านในหมู่บ้านอีสานยามเย็น
   ทุกอย่างสร้างด้วยโค้ด (ไม่มีไฟล์ภาพ/โมเดลใหม่) · texture วาด canvas ≤ 512 · ของนิ่งรวม mesh ตามวัสดุ (≈ 11 draw)
   พิกัดเดียวกับแกนฟิสิกส์ (API.md): เมตร · คนทอยยืน z = 0 หันไป −z · เส้นที่ z = −dist · ลาน x ∈ [−2,2]
   ความสูงลาน = TOSS.heightAt (ตารางปุ่มดินจาก seed) · หินตาม TOSS.layout · ไม่มีสัญลักษณ์ศาสนา/โลโก้ */
(function () {
  'use strict';
  var T = THREE, TS = window.TS = window.TS || {};
  var BGU = T.BufferGeometryUtils;
  // ---------- สุ่มแบบคงที่ (ภาพเหมือนเดิมทุกครั้ง · ไม่ใช่ฟิสิกส์) ----------
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function col(hex) { return new T.Color(hex); }   // sRGB hex → linear (ColorManagement)
  TS.col = col;
  // ---------- ตัวช่วยรูปทรง (ทุกชิ้น non-indexed · position/normal/color) ----------
  function prep(g, hex, jit, R, uvw) {
    g = g.index ? g.toNonIndexed() : g;
    g.deleteAttribute('uv');
    if (uvw) {   // ไม้กระดาน: uv จากตำแหน่งโลก (1 ม. = 1 ช่วงลาย) ตามทิศหน้า
      if (!g.attributes.normal) g.computeVertexNormals();
      var P = g.attributes.position, Nn = g.attributes.normal, U = new Float32Array(P.count * 2);
      for (var q = 0; q < P.count; q++) {
        var nx = Math.abs(Nn.getX(q)), ny = Math.abs(Nn.getY(q)), nz = Math.abs(Nn.getZ(q)), x = P.getX(q), y = P.getY(q), z = P.getZ(q);
        if (ny > 0.6) { U[q * 2] = x; U[q * 2 + 1] = z; } else if (nx > nz) { U[q * 2] = z; U[q * 2 + 1] = y; } else { U[q * 2] = x; U[q * 2 + 1] = y; }
      }
      g.setAttribute('uv', new T.BufferAttribute(U, 2));
    }
    var n = g.attributes.position.count, c = new Float32Array(n * 3), base = col(hex), tmp = new T.Color();
    for (var i = 0; i < n; i += 3) {   // สีต่อสามเหลี่ยม (ดูเป็นเหลี่ยมงานไม้/ใบไม้)
      var k = jit ? 1 + (R() - 0.5) * jit : 1;
      tmp.setRGB(Math.min(1, base.r * k), Math.min(1, base.g * k), Math.min(1, base.b * k));
      for (var j = 0; j < 3 && i + j < n; j++) { c[(i + j) * 3] = tmp.r; c[(i + j) * 3 + 1] = tmp.g; c[(i + j) * 3 + 2] = tmp.b; }
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    return g;
  }
  function place(g, x, y, z, ry, rx, rz) {
    var m = new T.Matrix4(), e = new T.Euler(rx || 0, ry || 0, rz || 0, 'YXZ');
    m.makeRotationFromEuler(e); m.setPosition(x, y, z); g.applyMatrix4(m); return g;
  }
  function Bucket(R, uvw) { this.list = []; this.R = R; this.uvw = !!uvw; }
  Bucket.prototype.add = function (g, hex, jit) { this.list.push(prep(g, hex, jit == null ? 0.12 : jit, this.R, this.uvw)); return g; };
  Bucket.prototype.mesh = function (mat, name) {
    if (!this.list.length) return null;
    var g = BGU.mergeGeometries(this.list, false); this.list.forEach(function (x) { x.dispose(); });
    g.computeBoundingSphere();
    var m = new T.Mesh(g, mat); m.name = name; m.matrixAutoUpdate = false; m.updateMatrix(); return m;
  };
  function box(w, h, d) { return new T.BoxGeometry(w, h, d); }
  function cyl(r0, r1, h, s) { return new T.CylinderGeometry(r0, r1, h, s || 7, 1); }
  // ---------- texture จาก canvas ----------
  function canvasTex(w, h, draw, srgb, rep) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    var t = new T.CanvasTexture(c); if (srgb !== false) t.colorSpace = T.SRGBColorSpace;
    if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; }
    t.anisotropy = 4; return t;
  }
  // วาดซ้ำรอบขอบ (ให้ต่อกันไร้รอย)
  function wrapDraw(g, W, H, x, y, r, fn) { for (var ox = -1; ox <= 1; ox++) for (var oy = -1; oy <= 1; oy++) { var X = x + ox * W, Y = y + oy * H; if (X + r < 0 || X - r > W || Y + r < 0 || Y - r > H) continue; fn(X, Y); } }
  // ดินลาน: สีพื้น + ด่าง + กรวด + รอยแตก + รอยกวาดไม้กวาด (ลานกวาด) · คืน {map, bump}
  function dirtTex(q) {
    var S = q === 'low' ? 256 : 512, R = rng(11), marks = [];
    var R2 = rng(11);
    for (var i = 0; i < 260; i++) marks.push({ k: 'b', x: R2() * S, y: R2() * S, r: (6 + R2() * 46) * S / 512, l: R2() < 0.5 ? -1 : 1, a: 0.04 + R2() * 0.08 });
    for (i = 0; i < 46; i++) { var cx = R2() * S, cy = R2() * S, a0 = R2() * 6.28, rr = (60 + R2() * 120) * S / 512; marks.push({ k: 's', x: cx, y: cy, r: rr, a0: a0, a1: a0 + 0.5 + R2() * 0.9, n: 3 + (R2() * 5 | 0) }); }
    for (i = 0; i < 16; i++) { var pts = [], x = R2() * S, y = R2() * S, an = R2() * 6.28; for (var k = 0; k < 6; k++) { pts.push([x, y]); an += (R2() - 0.5) * 1.4; x += Math.cos(an) * 9 * S / 512; y += Math.sin(an) * 9 * S / 512; } marks.push({ k: 'c', pts: pts }); }
    for (i = 0; i < 520; i++) marks.push({ k: 'p', x: R2() * S, y: R2() * S, r: (0.8 + R2() * R2() * 3.6) * S / 512, t: R2() });
    for (i = 0; i < 26; i++) marks.push({ k: 'l', x: R2() * S, y: R2() * S, r: (3 + R2() * 4) * S / 512, a: R2() * 6.28, t: R2() });
    function paint(g, bump) {
      g.fillStyle = bump ? '#808080' : '#b88a60'; g.fillRect(0, 0, S, S);
      // เม็ดดินละเอียด
      var id = g.getImageData(0, 0, S, S), d = id.data, Rr = rng(5);
      for (var p = 0; p < d.length; p += 4) { var v = (Rr() - 0.5) * (bump ? 40 : 26); d[p] += v; d[p + 1] += v * 0.9; d[p + 2] += v * 0.75; }
      g.putImageData(id, 0, 0);
      marks.forEach(function (m) {
        if (m.k === 'b') wrapDraw(g, S, S, m.x, m.y, m.r, function (X, Y) {
          var gr = g.createRadialGradient(X, Y, 0, X, Y, m.r);
          var c = bump ? (m.l > 0 ? '160,160,160' : '96,96,96') : (m.l > 0 ? '226,190,148' : '120,80,52');
          gr.addColorStop(0, 'rgba(' + c + ',' + (m.a * (bump ? 0.5 : 1)) + ')'); gr.addColorStop(1, 'rgba(' + c + ',0)');
          g.fillStyle = gr; g.beginPath(); g.arc(X, Y, m.r, 0, 6.29); g.fill();
        });
        else if (m.k === 's') wrapDraw(g, S, S, m.x, m.y, m.r + 4, function (X, Y) {   // รอยไม้กวาด: เส้นโค้งขนานบางๆ
          for (var j = 0; j < m.n; j++) { g.beginPath(); g.arc(X, Y, m.r + j * 2.2 * S / 512, m.a0, m.a1); g.strokeStyle = bump ? 'rgba(70,70,70,.35)' : 'rgba(110,74,48,.16)'; g.lineWidth = 0.9 * S / 512; g.stroke();
            g.beginPath(); g.arc(X, Y, m.r + j * 2.2 * S / 512 + 0.9, m.a0, m.a1); g.strokeStyle = bump ? 'rgba(190,190,190,.3)' : 'rgba(236,206,166,.12)'; g.stroke(); }
        });
        else if (m.k === 'c') { g.beginPath(); m.pts.forEach(function (pt, j) { if (j) g.lineTo(pt[0], pt[1]); else g.moveTo(pt[0], pt[1]); }); g.strokeStyle = bump ? 'rgba(40,40,40,.7)' : 'rgba(92,60,38,.45)'; g.lineWidth = 1.1 * S / 512; g.stroke(); }
        else if (m.k === 'p') wrapDraw(g, S, S, m.x, m.y, m.r + 1, function (X, Y) {   // กรวด
          if (bump) { g.fillStyle = 'rgba(235,235,235,.9)'; g.beginPath(); g.arc(X, Y, m.r, 0, 6.29); g.fill(); return; }
          var sh = m.t < 0.5 ? '142,128,112' : m.t < 0.8 ? '168,140,108' : '110,96,84';
          g.fillStyle = 'rgba(60,40,26,.35)'; g.beginPath(); g.arc(X + m.r * 0.35, Y + m.r * 0.35, m.r, 0, 6.29); g.fill();
          g.fillStyle = 'rgb(' + sh + ')'; g.beginPath(); g.arc(X, Y, m.r, 0, 6.29); g.fill();
          g.fillStyle = 'rgba(255,240,220,.35)'; g.beginPath(); g.arc(X - m.r * 0.3, Y - m.r * 0.3, m.r * 0.45, 0, 6.29); g.fill();
        });
        else if (m.k === 'l' && !bump) wrapDraw(g, S, S, m.x, m.y, m.r * 2, function (X, Y) {   // ใบไม้แห้ง (มะขาม: ใบเล็ก)
          g.save(); g.translate(X, Y); g.rotate(m.a); g.fillStyle = m.t < 0.5 ? 'rgba(150,104,46,.75)' : 'rgba(118,92,40,.7)';
          g.beginPath(); g.ellipse(0, 0, m.r, m.r * 0.38, 0, 0, 6.29); g.fill(); g.restore();
        });
      });
    }
    return { map: canvasTex(S, S, function (g) { paint(g, false); }, true, true), bump: canvasTex(S, S, function (g) { paint(g, true); }, false, true) };
  }
  // ร่องเส้น (ขีดด้วยไม้บนดิน): กลางเข้ม ขอบดินนูนสว่าง ปลายจาง
  function grooveTex(soft) {
    return canvasTex(256, 32, function (g, w, h) {
      g.clearRect(0, 0, w, h);
      var R = rng(soft ? 3 : 7);
      for (var x = 0; x < w; x++) {
        var e = Math.min(1, x / 18, (w - x) / 18), wob = Math.sin(x * 0.11) * 0.8 + (R() - 0.5) * 1.2;
        var c = h / 2 + wob, a = e * (soft ? 0.5 : 1);
        g.fillStyle = 'rgba(232,204,160,' + 0.5 * a + ')'; g.fillRect(x, c - 10, 1, 3); g.fillRect(x, c + 7, 1, 3);
        g.fillStyle = 'rgba(86,50,26,' + 0.95 * a + ')'; g.fillRect(x, c - 7, 1, 14);
        g.fillStyle = 'rgba(46,24,12,' + 0.95 * a + ')'; g.fillRect(x, c - 3, 1, 6);
        if (R() < 0.25) { g.fillStyle = 'rgba(200,170,130,' + 0.6 * a + ')'; g.fillRect(x, c + (R() - 0.5) * 8, 1, 1); }
      }
    }, true, false);
  }
  function plankTex() {
    return canvasTex(256, 256, function (g, w, h) {
      var R = rng(21); g.fillStyle = '#7a5434'; g.fillRect(0, 0, w, h);
      for (var x = 0; x < w; x += 32) {
        var v = (R() - 0.5) * 34;
        g.fillStyle = 'rgb(' + (122 + v | 0) + ',' + (86 + v * 0.8 | 0) + ',' + (54 + v * 0.6 | 0) + ')'; g.fillRect(x + 1, 0, 30, h);
        for (var k = 0; k < 14; k++) { g.strokeStyle = 'rgba(60,36,20,' + (0.12 + R() * 0.2) + ')'; g.lineWidth = 1; g.beginPath(); var yy = R() * h; g.moveTo(x + 2 + R() * 26, yy); g.bezierCurveTo(x + R() * 30, yy + 30, x + R() * 30, yy + 60, x + 2 + R() * 26, yy + 90); g.stroke(); }
        g.fillStyle = 'rgba(30,18,10,.75)'; g.fillRect(x, 0, 1.6, h);
        g.fillStyle = 'rgba(255,220,170,.12)'; g.fillRect(x + 2, 0, 1, h);
      }
      g.fillStyle = 'rgba(40,24,14,.25)'; for (var y = 0; y < h; y += 64) g.fillRect(0, y + 30, w, 2);
    }, true, true);
  }
  function skyTex() {
    return canvasTex(4, 256, function (g, w, h) {
      var gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#26315f'); gr.addColorStop(0.28, '#4d4d84'); gr.addColorStop(0.42, '#93698a'); gr.addColorStop(0.5, '#d98d70');
      gr.addColorStop(0.535, '#f2b57c'); gr.addColorStop(0.56, '#f6cc94'); gr.addColorStop(1, '#c89470');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }, true, false);
  }
  function glowTex() {
    return canvasTex(128, 128, function (g, w) {
      var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(255,246,214,1)'); gr.addColorStop(0.12, 'rgba(255,220,150,.9)'); gr.addColorStop(0.35, 'rgba(255,170,100,.32)'); gr.addColorStop(1, 'rgba(255,140,90,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    }, true, false);
  }
  function grassTex() {
    return canvasTex(128, 128, function (g, w, h) {
      var R = rng(31); g.clearRect(0, 0, w, h);
      for (var i = 0; i < 34; i++) {
        var x = 18 + R() * 92, lean = (R() - 0.5) * 40, ht = 50 + R() * 74, wd = 2.5 + R() * 3;
        var t = R(); g.fillStyle = t < 0.35 ? '#9aa04e' : t < 0.7 ? '#7e8c3e' : '#c8b46a';
        g.beginPath(); g.moveTo(x - wd, h); g.quadraticCurveTo(x + lean * 0.3, h - ht * 0.6, x + lean, h - ht); g.quadraticCurveTo(x + lean * 0.3 + 1, h - ht * 0.6, x + wd, h); g.fill();
      }
    }, true, false);
  }
  TS.tex = { canvas: canvasTex, rng: rng };

  /* ---------- สร้างโลก ----------
     W.build(opts) — ฉากหลังถาวร (บ้าน ยุ้ง ต้นไม้ รั้ว ฟ้า แสง) สร้างครั้งเดียว
     W.yard(st)    — พื้นลาน/เส้น/หิน ตาม seed + ระยะเส้นของแมตช์ (สร้างใหม่เมื่อเปลี่ยนแมตช์) */
  var W = TS.W = { scene: null, sun: null, hemi: null, yardG: null, q: 'high' };
  W.build = function (o) {
    o = o || {}; W.q = o.q || 'high';
    var sc = W.scene = new T.Scene();
    sc.fog = new T.FogExp2(col(0xe0a888), 0.011);
    // แสงเย็น: ดวงอาทิตย์ต่ำ หน้าซ้าย (ย้อนแสงอุ่น) + ฟ้าม่วงฟ้า
    var hemi = W.hemi = new T.HemisphereLight(col(0xb9c4ee), col(0x8a5e3e), 1.55); sc.add(hemi);
    var sun = W.sun = new T.DirectionalLight(col(0xffc08c), 3.1);
    W.sunDir = new T.Vector3(-0.9, 0.36, -0.24).normalize();   // แดดเย็นจากซ้าย (ตะวันตก) ต่ำ ~20° · เงาบ้าน/ยุ้งไม่พาดลาน
    sun.position.copy(W.sunDir).multiplyScalar(30); sun.target.position.set(0, 0, -4); sc.add(sun); sc.add(sun.target);
    // ฟ้า
    var sky = new T.Mesh(new T.SphereGeometry(90, 24, 16), new T.MeshBasicMaterial({ map: skyTex(), side: T.BackSide, fog: false, depthWrite: false }));
    sky.name = 'sky'; sky.renderOrder = -10; sc.add(sky); W.sky = sky;
    var glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: col(0xffd9a8), transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending }));
    glow.position.copy(W.sunDir).multiplyScalar(80); glow.position.y = 12; glow.scale.set(26, 26, 1); glow.renderOrder = -9; sc.add(glow); W.glow = glow;
    W.mats = {
      wood: new T.MeshLambertMaterial({ vertexColors: true }),
      plank: new T.MeshLambertMaterial({ map: plankTex(), vertexColors: true }),
      roof: new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.5 }),
      leaf: new T.MeshLambertMaterial({ vertexColors: true }),
      grass: new T.MeshLambertMaterial({ map: grassTex(), alphaTest: 0.5, side: T.DoubleSide, vertexColors: true }),
      stone: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 }),
      ground: null, line: null, stand: null
    };
    var dt = dirtTex(W.q);
    W.mats.ground = new T.MeshLambertMaterial({ map: dt.map, bumpMap: W.q === 'low' ? null : dt.bump, bumpScale: 1.4, vertexColors: true });
    W.mats.line = new T.MeshLambertMaterial({ map: grooveTex(false), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
    W.mats.stand = new T.MeshLambertMaterial({ map: grooveTex(true), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, opacity: 0.8 });
    buildBackdrop(sc);
    // แสงสะท้อนจากฟ้าเย็น (PMREM ครั้งเดียว) — ฝาโลหะ/สีเคลือบมีประกาย ไม่ดำ
    try {
      var es = new T.Scene(), sk2 = new T.Mesh(new T.SphereGeometry(10, 16, 10), new T.MeshBasicMaterial({ map: W.sky.material.map, side: T.BackSide }));
      es.add(sk2); var gl2 = new T.Mesh(new T.SphereGeometry(1.6, 12, 8), new T.MeshBasicMaterial({ color: col(0xffe0b0) })); gl2.position.copy(W.sunDir).multiplyScalar(8.5); es.add(gl2);
      var gd = new T.Mesh(new T.CircleGeometry(10, 24), new T.MeshBasicMaterial({ color: col(0x9a6a46) })); gd.rotation.x = -Math.PI / 2; gd.position.y = -0.4; es.add(gd);
      W.envScene = es;
    } catch (e) { }
    return sc;
  };

  // ---------- ฉากหลัง: เรือนใต้ถุนสูง ยุ้งข้าว มะขามใหญ่ ต้นตาล รั้วไม้ไผ่ กองฟาง โอ่ง แคร่ ----------
  function buildBackdrop(sc) {
    var R = rng(77), wood = new Bucket(R), plank = new Bucket(R, true), roof = new Bucket(R), leaf = new Bucket(R), grass = new Bucket(R), stone = new Bucket(R);
    var hi = W.q !== 'low';
    function xf(g, P, ry, x, y, z) { // วางในพิกัดของกลุ่ม (P = {x,z,ry})
      place(g, x, y, z, ry || 0); var m = new T.Matrix4().makeRotationY(P.ry); m.setPosition(P.x, 0, P.z); g.applyMatrix4(m); return g;
    }
    // เรือนอีสาน
    var H = { x: 4.9, z: -11.4, ry: -0.42 }, hw = 2.7, hd = 1.95, fl = 1.95, wl = 1.9;
    [[-hw, -hd], [0, -hd], [hw, -hd], [-hw, 0], [0, 0], [hw, 0], [-hw, hd], [0, hd], [hw, hd]].forEach(function (p) {
      wood.add(xf(box(0.17, fl + wl, 0.17), H, 0, p[0], (fl + wl) / 2, p[1]), 0x6a4a32, 0.1);
    });
    wood.add(xf(box(hw * 2 + 0.5, 0.12, hd * 2 + 0.6), H, 0, 0, fl, 0.1), 0x7a5638);
    wood.add(xf(box(hw * 2 + 0.6, 0.1, 0.12), H, 0, 0, fl - 0.12, hd + 0.35), 0x5e3e26);   // คาน
    plank.add(xf(box(hw * 2, wl, 0.06), H, 0, 0, fl + wl / 2, -hd), 0xd8c4a8, 0.04);
    plank.add(xf(box(0.06, wl, hd * 2), H, 0, -hw, fl + wl / 2, 0), 0xd2bea2, 0.04);
    plank.add(xf(box(0.06, wl, hd * 2), H, 0, hw, fl + wl / 2, 0), 0xd2bea2, 0.04);
    // หน้าบ้าน: ผนังเว้นช่องประตู + หน้าต่าง
    plank.add(xf(box(hw - 0.55, wl, 0.06), H, 0, -hw / 2 - 0.28, fl + wl / 2, hd), 0xe0cdb0, 0.04);
    plank.add(xf(box(hw - 0.55, wl, 0.06), H, 0, hw / 2 + 0.28, fl + wl / 2, hd), 0xe0cdb0, 0.04);
    plank.add(xf(box(1.1, 0.5, 0.06), H, 0, 0, fl + wl - 0.25, hd), 0xe0cdb0, 0.04);
    wood.add(xf(box(1.1, wl - 0.5, 0.04), H, 0, 0, fl + (wl - 0.5) / 2, hd - 0.08), 0x2a1a10, 0.05);   // ช่องประตูมืด
    [-1.6, 1.6].forEach(function (wx) {
      wood.add(xf(box(0.8, 0.7, 0.05), H, 0, wx, fl + 1.1, hd + 0.01), 0x2c1c12, 0.05);   // หน้าต่าง
      wood.add(xf(box(0.42, 0.74, 0.04), H, -0.9, wx - 0.6, fl + 1.1, hd + 0.18), 0x6e4a2e, 0.08);   // บานเปิด
      wood.add(xf(box(0.42, 0.74, 0.04), H, 0.9, wx + 0.6, fl + 1.1, hd + 0.18), 0x6e4a2e, 0.08);
    });
    // บันได (ลงทางลาน)
    for (var s = 0; s < 7; s++) wood.add(xf(box(0.9, 0.05, 0.26), H, 0, 0, 0.28 + s * 0.26, hd + 2.0 - s * 0.24), 0x8a6040, 0.1);
    [[-0.47], [0.47]].forEach(function (p) { var g = box(0.07, 0.07, 2.5); place(g, 0, 0, 0, 0, -0.66); xf(g, H, 0, p[0], 1.02, hd + 1.17); wood.add(g, 0x5e3e26); });
    // หลังคาสังกะสีจั่ว (ลอนจากสีสลับ)
    var rw = hw + 0.55, rd = hd + 0.7, rh = 1.25, run = Math.sqrt(rd * rd + rh * rh), ang = Math.atan2(rh, rd);
    [-1, 1].forEach(function (sd) {
      var nL = 14;
      for (var i = 0; i < nL; i++) {
        var g = box(rw * 2 / nL + 0.005, 0.035, run + 0.1); place(g, 0, 0, 0, 0, sd * ang);
        xf(g, H, 0, -rw + (i + 0.5) * rw * 2 / nL, fl + wl + rh / 2 + 0.05, sd * rd / 2);
        roof.add(g, i % 2 ? 0x9aa0a4 : 0x80878c, 0.06);
      }
      roof.add(xf(box(rw * 2 + 0.05, 0.05, 0.22), H, 0, 0, fl + wl + rh + 0.06, 0), 0x6e6a66, 0.05);
    });
    // หน้าจั่ว (ไม้)
    [-1, 1].forEach(function (sd) {
      var tri = new T.BufferGeometry(), x = sd * hw;
      tri.setAttribute('position', new T.Float32BufferAttribute([x, fl + wl, -hd - 0.05, x, fl + wl, hd + 0.05, x, fl + wl + rh - 0.04, 0, x, fl + wl, hd + 0.05, x, fl + wl, -hd - 0.05, x, fl + wl + rh - 0.04, 0], 3));
      tri.computeVertexNormals(); xf(tri, H, 0, 0, 0, 0); plank.add(tri, 0xcab490, 0.03);
    });
    // ใต้ถุน: แคร่ไม้ไผ่ + โอ่ง + เปลญวน
    wood.add(xf(box(2.0, 0.07, 0.9), H, 0, -1.2, 0.46, 0.2), 0xb89a5c, 0.15);
    [[-2.1, -0.2], [-0.3, -0.2], [-2.1, 0.6], [-0.3, 0.6]].forEach(function (p) { wood.add(xf(box(0.06, 0.44, 0.06), H, 0, p[0], 0.22, p[1]), 0x8a7040); });
    function jar(x, z, s, hex) {
      var pts = []; [[0, 0], [0.18, 0.02], [0.3, 0.16], [0.34, 0.34], [0.3, 0.52], [0.2, 0.62], [0.17, 0.66], [0.19, 0.7], [0.16, 0.7]].forEach(function (p) { pts.push(new T.Vector2(p[0] * s, p[1] * s)); });
      var g = new T.LatheGeometry(pts, hi ? 14 : 9); return xf(g, H, 0, x, 0, z), wood.add(g, hex, 0.06);
    }
    jar(1.6, 0.9, 1.0, 0x6a3e22); jar(2.15, 1.25, 0.82, 0x5a3420); jar(-2.95, 2.4, 0.9, 0x6e4426);
    // เปลญวน (ผ้าตาราง → สีพื้น)
    var hm = new T.BufferGeometry(), hp = [], N = 10;
    for (var i = 0; i < N; i++) {
      var t0 = i / N, t1 = (i + 1) / N, y0 = 1.25 - Math.sin(t0 * Math.PI) * 0.55, y1 = 1.25 - Math.sin(t1 * Math.PI) * 0.55, z0 = -hd + 0.05 + t0 * hd * 0.95, z1 = -hd + 0.05 + t1 * hd * 0.95;
      hp.push(hw - 0.02, y0, z0, hw - 0.62, y0 - 0.05, z0, hw - 0.62, y1 - 0.05, z1, hw - 0.02, y0, z0, hw - 0.62, y1 - 0.05, z1, hw - 0.02, y1, z1);
    }
    hm.setAttribute('position', new T.Float32BufferAttribute(hp, 3)); hm.computeVertexNormals(); xf(hm, H, 0, 0, 0, 0); wood.add(hm, 0x3f6a8a, 0.18);
    // ยุ้งข้าว (หลังคาหญ้าคา)
    var Y = { x: -4.4, z: -10.2, ry: 0.46 }, yw = 1.35, yd = 1.1, yf = 1.05, yh = 1.5;
    [[-yw, -yd], [yw, -yd], [-yw, yd], [yw, yd], [0, -yd], [0, yd]].forEach(function (p) { wood.add(xf(box(0.15, yf + yh, 0.15), Y, 0, p[0], (yf + yh) / 2, p[1]), 0x5e4430, 0.1); });
    wood.add(xf(box(yw * 2 + 0.3, 0.1, yd * 2 + 0.3), Y, 0, 0, yf, 0), 0x6e4e34);
    plank.add(xf(box(yw * 2, yh, yd * 2), Y, 0, 0, yf + yh / 2, 0), 0xc8aa84, 0.05);
    wood.add(xf(box(0.7, 0.9, 0.04), Y, 0, 0.3, yf + 0.55, yd + 0.01), 0x3a2416);
    var th = new T.CylinderGeometry(0.05, 1, 1, 4, 1, false, Math.PI / 4); th.scale(yw * 2.15, 1.25, yd * 2.25); xf(th, Y, 0, 0, yf + yh + 0.62, 0); wood.add(th, 0xb89458, 0.22);
    // กองฟาง
    var hs = new T.SphereGeometry(1, hi ? 14 : 9, 8, 0, Math.PI * 2, 0, Math.PI / 2); hs.scale(1.25, 1.3, 1.25); place(hs, -2.3, 0, -12.6); wood.add(hs, 0xc9a35a, 0.2);
    wood.add(place(cyl(0.04, 0.04, 2.0, 5), -2.3, 1.0, -12.6), 0x6a4a2e);
    // มะขามใหญ่ (ซ้าย ทอดกิ่งเข้าลาน)
    function tree(x, z, s, hexs, nB) {
      var tr = cyl(0.22 * s, 0.36 * s, 3.0 * s, 8); place(tr, x, 1.5 * s, z, 0, 0, 0.06); wood.add(tr, 0x4e3a2c, 0.12);
      var b1 = cyl(0.1 * s, 0.17 * s, 2.0 * s, 6); place(b1, x + 0.6 * s, 3.3 * s, z + 0.1, 0, 0.3, -0.75); wood.add(b1, 0x4e3a2c, 0.12);
      var b2 = cyl(0.09 * s, 0.15 * s, 1.8 * s, 6); place(b2, x - 0.5 * s, 3.2 * s, z - 0.3, 0, -0.4, 0.7); wood.add(b2, 0x4e3a2c, 0.12);
      for (var i = 0; i < nB; i++) {
        var a = R() * 6.28, d = R() * 1.6 * s, g = new T.IcosahedronGeometry((0.95 + R() * 0.75) * s, hi ? 1 : 0);
        g.scale(1, 0.72, 1); place(g, x + Math.cos(a) * d + 0.5 * s, (3.6 + R() * 1.6) * s, z + Math.sin(a) * d, R() * 3);
        leaf.add(g, hexs[i % hexs.length], 0.22);
      }
    }
    tree(-6.4, 1.8, 1.15, [0x4f6a32, 0x5c7a3a, 0x445e2c, 0x6a8442], 11);   // มะขามใหญ่ข้างที่ยืนทอย (เงาไม่พาดเส้นเป้า)
    tree(-9.0, -14.5, 1.05, [0x4a6330, 0x5c7a3a, 0x445e2c], 9);
    tree(9.6, -15.5, 1.0, [0x4a6330, 0x58733a], 8);
    tree(-9.5, 3.5, 0.9, [0x4f6a32, 0x5c7a3a], 7);
    // ต้นตาล (ต้นตรงสูง + ทางใบพัด)
    function palm(x, z, h) {
      var tk = cyl(0.17, 0.24, h, 7); place(tk, x, h / 2, z); wood.add(tk, 0x4a4038, 0.1);
      for (var i = 0; i < (hi ? 16 : 10); i++) {
        var a = i / (hi ? 16 : 10) * 6.28, fan = new T.CircleGeometry(1.25, hi ? 9 : 6, -0.7, 1.4);
        place(fan, 0, 0, 0, 0, -Math.PI / 2 + 0.5 + (i % 3) * 0.25, 0); fan.translate(0, 0, 0);
        var m = new T.Matrix4().makeRotationY(a); m.setPosition(x, h + 0.1, z); fan.applyMatrix4(m);
        leaf.add(fan, i % 2 ? 0x55703a : 0x6a8040, 0.2);
      }
    }
    palm(-12.5, -24, 10.5); palm(13.5, -27, 11.5); palm(3.5, -35, 9.5); palm(-20, -14, 9); palm(19, -9, 10);
    // แนวไม้ไกล (ทุ่งราบอีสาน: พุ่มไม้เตี้ยเป็นแนว + ต้นสูงแซม · ไม่มีภูเขา)
    for (var i = 0; i < 56; i++) {
      var x = -46 + i * 1.7 + R() * 1.2, z = -34 - R() * 8, r0 = 1.2 + R() * 1.4, g = new T.IcosahedronGeometry(r0, 1); g.scale(1.25, 0.62 + R() * 0.25, 1);
      place(g, x, 0.9 + r0 * 0.35 + (i % 5 === 0 ? 1.6 : 0), z, R() * 3); leaf.add(g, R() < 0.5 ? 0x3c5a2c : 0x4a6634, 0.12);
      if (i % 5 === 0) wood.add(place(cyl(0.12, 0.18, 2.6, 5), x, 1.3, z), 0x3e342c, 0.1);
    }
    for (i = 0; i < 22; i++) { var a = (i / 22) * 6.28, d = 28 + R() * 6; if (Math.sin(a) < -0.25) continue; var g2 = new T.IcosahedronGeometry(1.3 + R() * 1.2, 1); g2.scale(1.3, 0.6, 1.3); place(g2, Math.cos(a) * d, 1.0, Math.sin(a) * d + 8); leaf.add(g2, 0x44603a, 0.15); }
    // พุ่มไม้รอบลาน
    [[-4.4, -1.5], [4.6, -2.8], [5.4, 0.8], [-4.8, 2.6], [3.2, 4.6], [-2.4, 5.2], [6.5, -6.2], [-7.6, -8.5], [1.0, 6.4]].forEach(function (p) {
      for (var k = 0; k < 3; k++) { var g = new T.IcosahedronGeometry(0.45 + R() * 0.35, hi ? 1 : 0); g.scale(1, 0.75, 1); place(g, p[0] + (R() - 0.5) * 0.9, 0.3, p[1] + (R() - 0.5) * 0.9); leaf.add(g, R() < 0.5 ? 0x5a7436 : 0x6c8440, 0.2); }
    });
    // รั้วไม้ไผ่ (เสา + ราว 2 เส้น)
    function fence(x0, z0, x1, z1) {
      var L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / 1.6)), ry = Math.atan2(x1 - x0, z1 - z0);
      for (var i = 0; i <= n; i++) { var t = i / n; wood.add(place(cyl(0.045, 0.05, 1.1, 6), x0 + (x1 - x0) * t, 0.55, z0 + (z1 - z0) * t), 0x9a8a52, 0.15); }
      [0.45, 0.85].forEach(function (y) { var g = cyl(0.03, 0.03, L, 5); place(g, 0, 0, 0, 0, Math.PI / 2); place(g, (x0 + x1) / 2, y, (z0 + z1) / 2, ry); wood.add(g, 0xb0a060, 0.12); });
    }
    fence(-7.2, 3.8, -7.2, -8.6); fence(7.4, 2.4, 7.4, -7.0); fence(-7.2, 3.8, -1.8, 6.6); fence(2.4, 6.4, 7.4, 2.4);
    // หญ้าเป็นกอ (รอบนอกลานเท่านั้น)
    function tuft(x, z, s, hex) {
      for (var k = 0; k < 2; k++) { var g = new T.PlaneGeometry(0.55 * s, 0.42 * s); g.translate(0, 0.21 * s, 0); place(g, x, 0, z, k * Math.PI / 2 + R()); grass.list.push(prepUV(g, hex, R)); }
    }
    var nT = W.q === 'low' ? 70 : 150;
    for (i = 0; i < nT; i++) {
      var x = (R() - 0.5) * 24, z = 4 - R() * 22;
      if (x > -2.9 && x < 2.9 && z > -8.2 && z < 1.8) continue;
      if (Math.hypot(x - 4.9, z + 11.4) < 3.6 || Math.hypot(x + 4.4, z + 10.2) < 2.2) continue;
      tuft(x, z, 0.7 + R() * 0.9, R() < 0.5 ? 0xd8e0b0 : 0xffffff);
    }
    // กรวดรอบนอก (นอกลานเท่านั้น — ในลานมีเฉพาะหินจากแกนฟิสิกส์)
    for (i = 0; i < 70; i++) {
      var px = (R() - 0.5) * 14, pz = 2.5 - R() * 14;
      if (px > -2.35 && px < 2.35 && pz > -7.6 && pz < 1.2) continue;
      var r = 0.02 + R() * R() * 0.08, g3 = new T.IcosahedronGeometry(r, 0); g3.scale(1, 0.6, 1); place(g3, px, r * 0.15, pz, R() * 3);
      stone.add(g3, R() < 0.5 ? 0x8a8278 : 0x9a8a74, 0.2);
    }
    [['wood', wood], ['plank', plank], ['roof', roof], ['leaf', leaf], ['grass', grass], ['pebble', stone]].forEach(function (e) {
      var m = e[1].mesh(W.mats[e[0] === 'pebble' ? 'stone' : e[0]], 'bd_' + e[0]); if (!m) return;
      m.castShadow = e[0] !== 'grass' && e[0] !== 'pebble'; m.receiveShadow = e[0] !== 'leaf';
      sc.add(m);
    });
  }
  function prepUV(g, hex, R) {   // หญ้า: ต้องมี uv + สี
    g = g.toNonIndexed(); var n = g.attributes.position.count, c = new Float32Array(n * 3), b = col(hex), k = 0.85 + R() * 0.3;
    for (var i = 0; i < n; i++) { c[i * 3] = b.r * k; c[i * 3 + 1] = b.g * k; c[i * 3 + 2] = b.b * k; }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); return g;
  }

  /* ---------- ลาน (ต่อแมตช์) ---------- */
  W.yard = function (st) {
    var sc = W.scene, L = TOSS.layout(st), q = W.q;
    if (W.yardG) { W.yardG.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); sc.remove(W.yardG); }
    var g = W.yardG = new T.Group(); g.name = 'yard'; sc.add(g);
    W.L = L; W.lineZ = L.lineZ;
    var y = L.yard, zMin = y.zMin, zMax = y.zMax;
    // พื้นในลาน: ตามตารางปุ่มดินจริง (ฝาวางบนผิวเดียวกับฟิสิกส์ ±<1 มม.)
    var ex = 0.7, x0 = y.xMin - ex, x1 = y.xMax + ex, z0 = zMin - ex, z1 = zMax + 1.0, step = q === 'low' ? 0.16 : q === 'mid' ? 0.11 : 0.08;
    var nx = Math.ceil((x1 - x0) / step), nz = Math.ceil((z1 - z0) / step);
    var pg = new T.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); pg.rotateX(-Math.PI / 2); pg.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    var P = pg.attributes.position, n = P.count, C = new Float32Array(n * 3), UV = pg.attributes.uv, sunX = W.sunDir.x, sunZ = W.sunDir.z;
    for (var i = 0; i < n; i++) {
      var x = P.getX(i), z = P.getZ(i), inside = x >= y.xMin && x <= y.xMax && z >= zMin && z <= zMax, h;
      if (inside) h = TOSS.heightAt(st, x, z);
      else { var dx = Math.max(y.xMin - x, 0, x - y.xMax), dz = Math.max(zMin - z, 0, z - zMax), e = Math.min(1, Math.hypot(dx, dz) / ex);
        var hx = TOSS.heightAt(st, Math.max(y.xMin, Math.min(y.xMax, x)), Math.max(zMin, Math.min(zMax, z))); h = hx * (1 - e) - 0.004 * e; }
      P.setY(i, h);
      UV.setXY(i, x / 2.4, z / 2.4);
      // สี: ลานกวาดสว่างกว่า · ขอบเริ่มมีเศษหญ้า · เงาหินปลอม (ทิศตรงข้ามดวงอาทิตย์)
      var k = 1.04, gr = 0;
      var dEdge = Math.max(y.xMin - x, x - y.xMax, zMin - z, z - zMax);
      if (dEdge > -0.25) { var t = Math.min(1, (dEdge + 0.25) / 0.95); k = 1.04 - 0.1 * t; gr = t * 0.5; }
      var sh = 0;
      L.stones.forEach(function (s) {
        var ox = x - (s.x - sunX * s.r * 1.6), oz = z - (s.z - sunZ * s.r * 1.6), dd = Math.sqrt(ox * ox + oz * oz);
        var rr = Math.sqrt(Math.max(0, s.r * s.r - s.y * s.y)) * 1.25; if (dd < rr * 1.6) sh = Math.max(sh, 1 - dd / (rr * 1.6));
      });
      k *= 1 - sh * 0.35;
      C[i * 3] = k * (1 - gr * 0.25); C[i * 3 + 1] = k * (1 - gr * 0.08); C[i * 3 + 2] = k * (1 - gr * 0.4);
    }
    pg.setAttribute('color', new T.BufferAttribute(C, 3)); pg.computeVertexNormals();
    var gm = new T.Mesh(pg, W.mats.ground); gm.name = 'yardGround'; gm.receiveShadow = true; g.add(gm);
    // พื้นรอบนอก (กว้าง · ต่ำกว่า 4 มม. · หญ้าแห้ง/ทุ่งตอซังไกลออกไป)
    if (!W.outer) {
      var og = new T.PlaneGeometry(90, 90, q === 'low' ? 40 : 72, q === 'low' ? 40 : 72); og.rotateX(-Math.PI / 2); og.translate(0, 0, -8);
      var OP = og.attributes.position, on = OP.count, OC = new Float32Array(on * 3), OU = og.attributes.uv, R = rng(9);
      for (i = 0; i < on; i++) {
        var ox = OP.getX(i), oz = OP.getZ(i), dd = Math.max(Math.abs(ox) - 3.0, -oz - 8.5, oz - 2.0, 0), far = Math.min(1, dd / 6);
        OP.setY(i, -0.006 + far * far * (Math.sin(ox * 0.21) * Math.cos(oz * 0.17) * 0.25 + 0.1) * Math.min(1, dd / 12));
        OU.setXY(i, ox / 2.4, oz / 2.4);
        var hv = R() * 0.08, field = ox > 8.5 ? Math.min(1, (ox - 8.5) / 3) : 0;
        var r = 0.94 - far * 0.2 + hv, gg = 0.9 - far * 0.04 + hv, b = 0.84 - far * 0.34 + hv;
        if (field) { r = r * (1 - field) + 1.08 * field; gg = gg * (1 - field) + 0.92 * field; b = b * (1 - field) + 0.5 * field; }
        var tree = Math.hypot(ox + 6.4, oz - 1.8); if (tree < 3.2) { var tt = 1 - tree / 3.2; r *= 1 - tt * 0.3; gg *= 1 - tt * 0.25; b *= 1 - tt * 0.25; }
        OC[i * 3] = r; OC[i * 3 + 1] = gg; OC[i * 3 + 2] = b;
      }
      og.setAttribute('color', new T.BufferAttribute(OC, 3)); og.computeVertexNormals();
      var om = W.outer = new T.Mesh(og, W.mats.ground); om.name = 'outerGround'; om.receiveShadow = true; om.matrixAutoUpdate = false; om.updateMatrix(); sc.add(om);
    }
    // เส้นเป้า (ร่องดิน) + เส้นยืน — แถบตามผิวดิน
    function strip(zc, xa, xb, w, mat, name) {
      var seg = 48, pos = [], uv = [], idx = [];
      for (var j = 0; j <= seg; j++) {
        var xx = xa + (xb - xa) * j / seg;
        [-w / 2, w / 2].forEach(function (dz, s) {
          var zz = zc + dz, hh = (xx >= y.xMin && xx <= y.xMax && zz >= zMin && zz <= zMax) ? TOSS.heightAt(st, xx, zz) : 0;
          pos.push(xx, hh + 0.0015, zz); uv.push(j / seg, s);
        });
        if (j < seg) { var a = j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      }
      var sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); sg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); sg.setIndex(idx); sg.computeVertexNormals();
      var m = new T.Mesh(sg, mat); m.name = name; m.renderOrder = 1; m.receiveShadow = true; g.add(m); return m;
    }
    W.lineMesh = strip(L.lineZ, -1.85, 1.9, 0.055, W.mats.line, 'line');
    strip(0.08, -0.9, 0.9, 0.04, W.mats.stand, 'standLine');
    // หิน (ตาม layout: ทรงกลมจมดิน)
    var sb = new Bucket(rng(st.seed % 1000 + 3));
    L.stones.forEach(function (s, k) {
      var R2 = rng(st.seed + k * 7), ig = new T.IcosahedronGeometry(s.r, q === 'low' ? 1 : 2), p = ig.attributes.position;
      for (var j = 0; j < p.count; j++) { var v = new T.Vector3().fromBufferAttribute(p, j), f = 1 + (Math.sin(v.x * 140 + k) * Math.cos(v.z * 120) * 0.06) + (R2() - 0.5) * 0.04; p.setXYZ(j, v.x * f, v.y * f * 0.96, v.z * f); }
      ig.computeVertexNormals(); place(ig, s.x, s.y, s.z, R2() * 6);
      sb.add(ig, k % 2 ? 0x8c847a : 0x9c8e7c, 0.14);
    });
    var stm = sb.mesh(W.mats.stone, 'stones'); if (stm) { stm.castShadow = true; stm.receiveShadow = true; g.add(stm); }
    // ไม้ที่ใช้ขีดเส้น วางปลายเส้น (นอกลาน)
    var stick = cyl(0.012, 0.016, 0.62, 6); place(stick, 2.35, 0.012, L.lineZ + 0.12, 0.3, 0, Math.PI / 2 - 0.02);
    var stb = new Bucket(rng(5)); stb.add(stick, 0x6a4a2c, 0.1); var stk = stb.mesh(W.mats.wood, 'stick'); g.add(stk);
    W.fitShadow(L);
    return L;
  };
  // กล่องเงาครอบลาน + ฉากหลังใกล้ (เรนเดอร์ครั้งเดียว · ของขยับไม่ cast)
  W.fitShadow = function (L) {
    var sun = W.sun, cam = sun.shadow.camera, d = W.sunDir;
    var tgt = new T.Vector3(0.5, 0, (L.lineZ - 3) / 2 - 2.5);
    sun.target.position.copy(tgt); sun.position.copy(tgt).addScaledVector(d, 30);
    sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
    var view = new T.Matrix4().lookAt(sun.position, sun.target.position, new T.Vector3(0, 1, 0)); view.setPosition(sun.position); view.invert();
    var mn = new T.Vector3(1e9, 1e9, 1e9), mx = new T.Vector3(-1e9, -1e9, -1e9), v = new T.Vector3();
    [-7.5, 8.5].forEach(function (x) { [3.5, -15].forEach(function (z) { [0, 6].forEach(function (y) { v.set(x, y, z).applyMatrix4(view); mn.min(v); mx.max(v); }); }); });
    cam.left = mn.x; cam.right = mx.x; cam.bottom = mn.y; cam.top = mx.y; cam.near = Math.max(0.5, -mx.z - 2); cam.far = -mn.z + 8;
    cam.updateProjectionMatrix();
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    sun.shadow.needsUpdate = true;
  };
})();


/* ==== src/js/stamps.js ==== */
/* ทอยเส้น · ตราปั๊มกลางเหรียญ 12 นักษัตร (TS.Stamps) — เจ้าของ 08:13/08:15
   - ภาพสัตว์ "โปรไฟล์ข้าง" แบบเหรียญปั๊ม วาดด้วยโค้ดล้วน (canvas path) → height map → normal map (Sobel) · ไม่ใช้ภาพภายนอก
   - บนเหรียญไม่มีตัวอักษร/ชื่อปี/ตัวเลข/ตรา/สัญลักษณ์ศาสนา · ชื่อแสดงใน UI ร้านเท่านั้น · มะโรง = งูใหญ่แบบนิทานเรียบๆ (ไม่ใช่พญานาค ไม่มีเครื่องประดับ)
   - ระดับ (ร้านแบบร้านลูกแก้ว · มีผลแค่รูปลักษณ์): c ธรรมดา ทองแดง/บรอนซ์ ปั๊มตื้น · r หายาก เงิน ปั๊มคม ขอบลูกปัด
     e หายากพิเศษ ทอง ปั๊มคม ขอบเกลียว ประกาย + แสงตามตอนบิน · l ตำนาน (กาชาเท่านั้น) หยก + รุ้ง เรืองแสง แสงรุ้งตามตอนบิน
   - เหรียญพื้นฐาน (ฟรี) = เกลี้ยง ไม่มีตรา */
(function () {
  'use strict';
  var TS = window.TS = window.TS || {};
  var St = TS.Stamps = {};
  // ลำดับนักษัตร (id ภาษาอังกฤษใช้ในไอดีของ · ชื่อไทยแสดงใน UI เท่านั้น)
  St.ANIMALS = [
    ['rat', 'ชวด', 'หนู'], ['ox', 'ฉลู', 'วัว'], ['tiger', 'ขาล', 'เสือ'], ['rabbit', 'เถาะ', 'กระต่าย'],
    ['dragon', 'มะโรง', 'งูใหญ่'], ['snake', 'มะเส็ง', 'งูเล็ก'], ['horse', 'มะเมีย', 'ม้า'], ['goat', 'มะแม', 'แพะ'],
    ['monkey', 'วอก', 'ลิง'], ['rooster', 'ระกา', 'ไก่'], ['dog', 'จอ', 'หมา'], ['pig', 'กุน', 'หมู']
  ];
  St.TIERS = {
    c: { name: 'ธรรมดา', metal: 0xb87a52, rough: 0.42, depth: 0.55, blur: 3, rim: 'plain', lbl: 'ทองแดง ปั๊มตื้น' },
    r: { name: 'หายาก', metal: 0xe9e6c6, rough: 0.24, depth: 1.0, blur: 1.4, rim: 'beads', lbl: 'เงิน ปั๊มคม ขอบลาย' },
    e: { name: 'หายากพิเศษ', metal: 0xe8bd52, rough: 0.2, depth: 1.05, blur: 1.2, rim: 'rope', lbl: 'ทอง ประกาย แสงตามตอนบิน', sparkle: true, trail: 0xffd36a },
    l: { name: 'ตำนาน (กาชา)', metal: 0x5fbf98, rough: 0.16, depth: 1.1, blur: 1.1, rim: 'beads2', lbl: 'หยกรุ้ง เรืองแสง', sparkle: true, glow: 0x6fe0b8, irid: true, trail: 'rainbow', gacha: true }
  };
  // ---------- วาดสัตว์ (กล่อง 100×100 หันขวา · สีขาว = นูน) ----------
  function E(g, x, y, rx, ry, a) { g.beginPath(); g.ellipse(x, y, rx, ry, a || 0, 0, 6.2832); g.fill(); }
  function L(g, w, pts) { g.lineWidth = w; g.beginPath(); g.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); }
  function Q(g, w, x0, y0, cx, cy, x1, y1) { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); }
  function C(g, w, x0, y0, c1x, c1y, c2x, c2y, x1, y1) { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(c1x, c1y, c2x, c2y, x1, y1); g.stroke(); }
  function P(g, pts) { g.beginPath(); g.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); }
  function RR(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); }   // roundRect (Safari เก่าไม่มี)
  function cut(g, fn) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.strokeStyle = '#000'; fn(); g.restore(); }
  var DRAW = {
    rat: function (g) {
      E(g, 48, 60, 24, 15, -0.08); E(g, 70, 54, 13, 10, 0.25); P(g, [76, 48, 92, 58, 78, 63]);   // ตัว · หัว · จมูกแหลม
      E(g, 66, 42, 7, 8, 0); C(g, 3, 25, 64, 10, 70, 8, 50, 16, 38);                              // หูกลม · หางยาว
      L(g, 5, [38, 70, 36, 80]); L(g, 5, [58, 70, 62, 80]);
      cut(g, function () { E(g, 79, 53, 1.8, 1.8); });
    },
    ox: function (g) {
      RR(g, 20, 40, 54, 26, 10); E(g, 79, 50, 11, 10, 0.5); E(g, 87, 58, 7, 6, 0);   // ตัว · หัว · จมูก
      C(g, 5, 74, 40, 70, 28, 80, 24, 86, 30); L(g, 7, [28, 62, 27, 82]); L(g, 7, [40, 62, 40, 82]); L(g, 7, [58, 62, 59, 82]); L(g, 7, [68, 62, 70, 82]);
      C(g, 3, 21, 46, 12, 52, 12, 64, 14, 72); E(g, 14, 73, 3, 4);                                    // หาง + พู่
      cut(g, function () { E(g, 82, 47, 1.8, 1.8); });
    },
    tiger: function (g) {
      E(g, 47, 56, 27, 13); E(g, 78, 48, 12, 11); E(g, 70, 38, 4, 5); E(g, 82, 37, 4, 5); E(g, 88, 53, 6, 5);
      L(g, 6, [28, 62, 24, 80]); L(g, 6, [38, 64, 40, 80]); L(g, 6, [56, 64, 58, 80]); L(g, 6, [66, 60, 70, 80]);
      C(g, 4, 21, 52, 8, 46, 8, 30, 18, 26);
      cut(g, function () { g.lineCap = 'round'; for (var i = 0; i < 4; i++) L(g, 2.6, [34 + i * 9, 46, 31 + i * 9, 58]); E(g, 82, 45, 1.8, 1.8); });
    },
    rabbit: function (g) {
      E(g, 46, 62, 22, 18); E(g, 68, 46, 12, 11, 0.2); E(g, 24, 58, 6, 6);                          // ตัวนั่ง · หัว · หางปุย
      g.save(); g.translate(62, 36); g.rotate(-0.35); E(g, 0, -13, 4.5, 15); g.restore();
      g.save(); g.translate(68, 36); g.rotate(0.05); E(g, 0, -14, 4.5, 15); g.restore();          // หูยาวสองข้าง
      E(g, 56, 78, 13, 4); L(g, 5, [62, 64, 66, 76]);
      cut(g, function () { E(g, 72, 44, 1.8, 1.8); });
    },
    dragon: function (g) {   // งูใหญ่แบบนิทาน: ลำตัวโค้ง S หนา หัวมน เขาสั้นสองติ่ง ขาเล็ก (ไม่มีเครื่องประดับ)
      g.lineCap = 'round'; C(g, 10, 12, 70, 28, 88, 40, 42, 58, 56); C(g, 9, 58, 56, 70, 66, 74, 50, 74, 40);
      E(g, 80, 34, 11, 7.5, -0.2); L(g, 3, [74, 28, 70, 20]); L(g, 3, [79, 27, 77, 19]);
      L(g, 4, [36, 64, 34, 76]); L(g, 4, [58, 60, 60, 72]); C(g, 3, 12, 70, 6, 66, 4, 60, 8, 56);
      cut(g, function () { E(g, 82, 32, 1.6, 1.6); });
    },
    snake: function (g) {   // งูเล็ก: ขดเป็นวงก้นหอยเตี้ยๆ หัวเล็กเชิดเด่น ตาโต ลิ้นแฉก (ต่างจากมะโรงที่ลำตัวหนาเป็นคลื่นยาว มีเขา มีขา)
      g.lineCap = 'round'; g.lineWidth = 6;
      g.beginPath(); for (var i = 0; i <= 64; i++) { var a = i / 64 * 6.2832 * 1.75 + 1.2, r = 6 + i / 64 * 20; var x = 46 + Math.cos(a) * r * 1.25, y = 66 + Math.sin(a) * r * 0.55; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
      C(g, 6, 70, 70, 78, 62, 76, 50, 70, 42);                     // คอยกขึ้นจากขด
      E(g, 74, 35, 9, 6.5, -0.35);                                 // หัวเล็กกลมรี
      L(g, 1.8, [82, 31, 89, 28]); L(g, 1.6, [89, 28, 93, 25]); L(g, 1.6, [89, 28, 93, 30]);   // ลิ้นแฉก
      cut(g, function () { E(g, 76, 33, 2.2, 2.2); });
    },
    horse: function (g) {
      E(g, 44, 54, 23, 12); P(g, [58, 48, 66, 26, 76, 28, 70, 52]); E(g, 80, 32, 11, 6.5, 0.55);   // ตัว · คอ · หัวยาว
      P(g, [68, 24, 70, 14, 74, 24]);
      g.lineCap = 'round'; L(g, 5, [28, 60, 26, 84]); L(g, 5, [36, 62, 38, 84]); L(g, 5, [54, 62, 54, 84]); L(g, 5, [62, 60, 66, 84]);
      C(g, 5, 22, 50, 12, 52, 10, 64, 12, 74);
      cut(g, function () { E(g, 76, 29, 1.6, 1.6); });
    },
    goat: function (g) {
      E(g, 44, 58, 22, 12); E(g, 72, 44, 10, 7.5, 0.5); P(g, [70, 50, 76, 50, 72, 62]);           // ตัว · หัว · เครา
      g.lineCap = 'round'; C(g, 4, 66, 38, 60, 26, 52, 28, 54, 36);                               // เขาโค้งไปหลัง
      L(g, 4.5, [30, 64, 29, 82]); L(g, 4.5, [38, 66, 39, 82]); L(g, 4.5, [52, 66, 52, 82]); L(g, 4.5, [60, 64, 62, 82]);
      L(g, 4, [24, 54, 18, 46]); E(g, 62, 50, 6, 9, 0.6);
      cut(g, function () { E(g, 74, 41, 1.5, 1.5); });
    },
    monkey: function (g) {   // ลิงนั่งด้านข้าง: หัวกลมใหญ่ หูกลม หน้ายื่น (ปากกระบอก) แขนยาว หางยาวม้วนปลาย
      E(g, 46, 62, 15, 18); E(g, 56, 34, 12, 11.5);                            // ตัว · หัว
      E(g, 47, 33, 5.5, 6.5); E(g, 67, 38, 6.5, 5.5);                          // หูกลม · ปากกระบอก
      g.lineCap = 'round'; C(g, 5.5, 54, 50, 68, 54, 70, 66, 62, 72);          // แขนยาวลงมาเกาะเข่า
      L(g, 6, [40, 76, 37, 85]); L(g, 6, [54, 76, 58, 85]);                    // ขา
      C(g, 4, 32, 72, 14, 76, 12, 54, 22, 50); g.lineWidth = 3.4; g.beginPath(); g.arc(25, 46, 4.5, 2.6, 7.6); g.stroke();   // หางยาว ปลายม้วน
      cut(g, function () { g.lineWidth = 1.6; g.beginPath(); g.ellipse(60, 35, 6.5, 7.5, 0, 0, 6.2832); g.stroke(); E(g, 61, 32, 1.7, 1.7); E(g, 47, 33, 2.4, 3.2); L(g, 1.2, [66, 41, 71, 40]); });   // วงหน้า · ตา · ในหู · ปาก
    },
    rooster: function (g) {
      E(g, 48, 56, 18, 14); E(g, 66, 38, 8, 8); P(g, [72, 36, 82, 40, 72, 42]);                    // ตัว · หัว · ปาก
      E(g, 62, 28, 3.5, 4); E(g, 67, 27, 3.5, 4.5); E(g, 72, 29, 3, 3.5); E(g, 71, 47, 3, 4.5);   // หงอน · เหนียง
      P(g, [60, 46, 70, 40, 64, 56]);
      g.lineCap = 'round'; C(g, 5, 32, 52, 18, 40, 18, 26, 28, 22); C(g, 4.5, 32, 56, 14, 52, 10, 36, 16, 30); C(g, 4, 34, 60, 16, 64, 8, 50, 10, 42);   // หางโค้ง
      L(g, 3.5, [44, 68, 42, 82]); L(g, 3.5, [54, 68, 56, 82]); L(g, 2.5, [42, 82, 36, 83]); L(g, 2.5, [56, 82, 62, 83]);
      cut(g, function () { E(g, 68, 36, 1.4, 1.4); });
    },
    dog: function (g) {
      E(g, 46, 56, 22, 11); E(g, 72, 42, 10, 9); E(g, 82, 46, 7, 5, 0.2); P(g, [62, 36, 66, 26, 70, 36]);   // ตัว · หัว · ปาก · หูตั้ง
      P(g, [62, 44, 70, 50, 60, 56]);
      g.lineCap = 'round'; L(g, 5, [30, 62, 28, 80]); L(g, 5, [38, 62, 40, 80]); L(g, 5, [54, 62, 54, 80]); L(g, 5, [62, 60, 66, 80]);
      C(g, 4.5, 25, 52, 14, 46, 14, 34, 22, 30);
      cut(g, function () { E(g, 74, 39, 1.6, 1.6); });
    },
    pig: function (g) {
      E(g, 48, 58, 26, 17); E(g, 74, 52, 11, 10); RR(g, 82, 48, 7, 9, 2);   // ตัวกลม · หัว · จมูก
      P(g, [66, 44, 70, 34, 76, 44]);
      g.lineCap = 'round'; L(g, 6, [32, 70, 32, 80]); L(g, 6, [42, 72, 42, 80]); L(g, 6, [56, 72, 56, 80]); L(g, 6, [64, 70, 66, 80]);
      g.lineWidth = 2.6; g.beginPath(); g.arc(19, 52, 4, 0.3, 5.6); g.stroke();
      cut(g, function () { E(g, 75, 48, 1.6, 1.6); E(g, 85, 52, 0.9, 1.4); });
    }
  };
  St.DRAW = DRAW;
  // ---------- height map ----------
  var N = 256, cache = {};
  function blur(a, w, r) {   // box blur แยกแนว (ไม่พึ่ง ctx.filter — Safari เก่าไม่มี)
    if (r < 0.5) return a;
    var R = Math.round(r), b = new Float32Array(a.length), x, y, k, s;
    for (y = 0; y < w; y++) for (x = 0; x < w; x++) { s = 0; for (k = -R; k <= R; k++) s += a[y * w + Math.min(w - 1, Math.max(0, x + k))]; b[y * w + x] = s / (2 * R + 1); }
    for (y = 0; y < w; y++) for (x = 0; x < w; x++) { s = 0; for (k = -R; k <= R; k++) s += b[Math.min(w - 1, Math.max(0, y + k)) * w + x]; a[y * w + x] = s / (2 * R + 1); }
    return a;
  }
  // หน้าเหรียญ (uv 0..1 → ทั้งหน้า): ตรากลาง (วงใน 0.66 ของรัศมี) + ขอบตามระดับ · ค่า 0..1
  St.height = function (animal, tier) {
    var key = animal + ':' + tier; if (cache[key]) return cache[key];
    var T0 = St.TIERS[tier] || St.TIERS.c, cv = document.createElement('canvas'); cv.width = cv.height = N;
    var g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, N, N);
    g.fillStyle = g.strokeStyle = '#fff'; g.lineJoin = 'round';
    if (animal && DRAW[animal]) { g.save(); var s = N * 0.8 / 100; g.translate(N * 0.1, N * 0.07); g.scale(s, s); DRAW[animal](g); g.restore(); }
    var id = g.getImageData(0, 0, N, N).data, h = new Float32Array(N * N), i, x, y;
    for (i = 0; i < N * N; i++) h[i] = id[i * 4] / 255;
    blur(h, N, T0.blur); blur(h, N, T0.blur * 0.6);
    // ขอบ: วงเส้นเล็กรอบตรา + ลวดลายขอบตามระดับ (เรขาคณิตล้วน)
    var c = N / 2;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      var dx = (x + 0.5 - c) / c, dy = (y + 0.5 - c) / c, r = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx), v = 0;
      if (animal) v = Math.max(v, 0.55 * Math.max(0, 1 - Math.abs(r - 0.79) / 0.012));       // เส้นวงรอบตรา
      if (T0.rim === 'beads' || T0.rim === 'beads2') { var nb = T0.rim === 'beads2' ? 56 : 40, ab = (a / 6.2832 * nb % 1 + 1) % 1 - 0.5, dd = Math.sqrt(ab * ab * 0.0012 * nb * nb / 40 + (r - 0.86) * (r - 0.86)); v = Math.max(v, Math.max(0, 1 - dd / 0.022)); }
      if (T0.rim === 'rope') { var w2 = 0.5 + 0.5 * Math.sin(a * 48 + (r - 0.86) * 160); v = Math.max(v, w2 * Math.max(0, 1 - Math.abs(r - 0.86) / 0.025)); }
      if (r > 0.94) v = 0;
      h[y * N + x] = Math.min(1, h[y * N + x] * (r < 0.78 ? 1 : 0) + v);
    }
    return cache[key] = h;
  };
  // normal map (Sobel) + albedo (ร่องเข้ม/ผิวนูนสว่างนิด ให้อ่านออกในขนาดเล็ก) · tangent space
  St.maps = function (animal, tier) {
    var key = 'm:' + animal + ':' + tier; if (cache[key]) return cache[key];
    var h = St.height(animal, tier), T0 = St.TIERS[tier] || St.TIERS.c, k = 6 * T0.depth;
    var cn = document.createElement('canvas'); cn.width = cn.height = N; var gn = cn.getContext('2d'), im = gn.createImageData(N, N), d = im.data;
    var ca = document.createElement('canvas'); ca.width = ca.height = N; var ga = ca.getContext('2d'), ia = ga.createImageData(N, N), e = ia.data;
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var xm = Math.max(0, x - 1), xp = Math.min(N - 1, x + 1), ym = Math.max(0, y - 1), yp = Math.min(N - 1, y + 1);
      var gx = (h[y * N + xp] - h[y * N + xm]) * 2 + h[ym * N + xp] - h[ym * N + xm] + h[yp * N + xp] - h[yp * N + xm];
      var gy = (h[yp * N + x] - h[ym * N + x]) * 2 + h[yp * N + xm] - h[ym * N + xm] + h[yp * N + xp] - h[ym * N + xp];
      var nx = -gx * k, ny = gy * k, nz = 1, l = Math.sqrt(nx * nx + ny * ny + 1), o = (y * N + x) * 4;
      d[o] = (nx / l * 0.5 + 0.5) * 255; d[o + 1] = (ny / l * 0.5 + 0.5) * 255; d[o + 2] = (nz / l * 0.5 + 0.5) * 255; d[o + 3] = 255;
      var slope = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 1.6), hv = h[y * N + x], al = 255 * (0.86 + 0.14 * hv - 0.32 * slope);
      e[o] = e[o + 1] = e[o + 2] = Math.max(0, Math.min(255, al)); e[o + 3] = 255;
    }
    gn.putImageData(im, 0, 0); ga.putImageData(ia, 0, 0);
    return cache[key] = { normal: cn, albedo: ca };
  };
  // ภาพย่อ 2D สำหรับ UI ร้าน (แสงเฉียงจากซ้ายบน · สีโลหะตามระดับ) → dataURL
  St.thumb = function (animal, tier, px) {
    var key = 't:' + animal + ':' + tier + ':' + px; if (cache[key]) return cache[key];
    px = px || 96; var h = animal ? St.height(animal, tier) : null, T0 = St.TIERS[tier] || { metal: 0xc9ccd0 };
    var cv = document.createElement('canvas'); cv.width = cv.height = px; var g = cv.getContext('2d'), im = g.createImageData(px, px), d = im.data;
    var mr = (T0.metal >> 16 & 255) / 255, mg = (T0.metal >> 8 & 255) / 255, mb = (T0.metal & 255) / 255;
    for (var y = 0; y < px; y++) for (var x = 0; x < px; x++) {
      var u = (x + 0.5) / px, v = (y + 0.5) / px, dx = u * 2 - 1, dy = v * 2 - 1, r = Math.sqrt(dx * dx + dy * dy), o = (y * px + x) * 4;
      if (r > 1) { d[o + 3] = 0; continue; }
      var sh = 0.78 - 0.22 * (dx + dy) * 0.5;
      if (h) { var X = Math.min(N - 2, Math.floor(u * N)), Y = Math.min(N - 2, Math.floor(v * N)), hx = h[Y * N + X + 1] - h[Y * N + X], hy = h[(Y + 1) * N + X] - h[Y * N + X]; sh += (-hx - hy) * 3.2 * (T0.depth || 1) + h[Y * N + X] * 0.16; }
      if (r > 0.95) sh *= 0.7; else if (r > 0.9) sh *= 1.12;
      d[o] = Math.min(255, 255 * mr * sh * 1.05); d[o + 1] = Math.min(255, 255 * mg * sh * 1.05); d[o + 2] = Math.min(255, 255 * mb * sh * 1.05); d[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return cache[key] = cv.toDataURL();
  };
})();


/* ==== src/js/caps.js ==== */
/* ทอยเส้น · เหรียญทอย (TS.Caps — ชื่อเดิมของโมดูล) — เจ้าของ 08:06/08:13/08:15: เหรียญโลหะน้ำหนักเดียว
   - เหรียญพื้นฐาน (ฟรี) = โลหะเกลี้ยง ไม่มีลาย/ตัวเลข/ตรา · ขอบเรียบ (ไม่เหมือนเหรียญบาท)
   - ของในร้าน = ตราปั๊มกลางเหรียญ 12 นักษัตร × 4 ระดับ (js/stamps.js) · มีผลแค่รูปลักษณ์ (ฟิสิกส์/น้ำหนักเท่ากันทุกเหรียญ)
   - รูปทรงตามแกนฟิสิกส์: รัศมี TOSS.R · หนา TOSS.CAP_H · แกน +Y = หน้าตรา (หงาย)
   - แยกของผู้เล่นในลาน = วงสีที่นั่งบนพื้นใต้เหรียญ (เหรียญไม่ทาสี) · draw: 2 ต่อเหรียญ (หน้าตรา + ตัว) · วงสี/เงา = InstancedMesh อย่างละ 1 draw */
(function () {
  'use strict';
  var T = THREE, TS = window.TS = window.TS || {}, col = function (h) { return new T.Color(h); };
  // สีผู้เล่นตามที่นั่ง (pi) — ใช้กับ UI + วงบนพื้นใต้เหรียญ
  var SEAT = [0xc2452d, 0x2f6aa0, 0x4f8a3a, 0xe0b23a];
  var PLAIN = 0xdcd8bc;   // นิกเกิลเกลี้ยง (อุ่นกลาง · แสงเย็นไม่ออกม่วง · ผลตรวจ R3-3)
  // ไอดีของ: t_coin = พื้นฐานฟรี · t_z_<สัตว์>_<ระดับ c|r|e|l> = ตรา 12 นักษัตร (l = กาชาเท่านั้น)
  var SKINS = { t_coin: { name: 'เหรียญเกลี้ยง', free: true, tier: '' } };
  TS.Stamps.ANIMALS.forEach(function (a) {
    ['c', 'r', 'e', 'l'].forEach(function (t) { SKINS['t_z_' + a[0] + '_' + t] = { name: a[1] + ' (' + a[2] + ')', animal: a[0], tier: t, gacha: t === 'l' }; });
  });
  var Caps = TS.Caps = { SEAT: SEAT, SKINS: SKINS, DEF: 't_coin', list: [], geo: null };
  // ---------- รูปทรงเหรียญ (lathe ทำเอง: หน้าตราแบน + ขอบยกนิด + ลบมุม + ผนังเรียบ) ----------
  function buildGeo(seg) {
    var R = TOSS.R, HH = TOSS.CAP_H / 2, pos = [], uv = [], rings = [];
    function ring(r, y, part) { rings.push({ r: r, y: y, part: part }); }
    ring(0, HH - 0.00005, 0); ring(R * 0.5, HH - 0.00005, 0); ring(R * 0.9, HH - 0.00005, 0);   // หน้าตรา (กลุ่ม 0 · uv ระนาบ)
    ring(R * 0.93, HH + 0.00008, 1); ring(R * 0.975, HH + 0.00008, 1); ring(R, HH - 0.00045, 1); // ขอบยก + ลบมุม
    ring(R, -HH + 0.00045, 1); ring(R * 0.975, -HH - 0.00008, 1); ring(R * 0.93, -HH - 0.00008, 1);
    ring(R * 0.9, -HH + 0.00005, 1); ring(0, -HH + 0.00005, 1);                                  // หลังเหรียญเกลี้ยง
    var nr = rings.length, s, k;
    for (k = 0; k < nr; k++) for (s = 0; s <= seg; s++) {
      var a = s / seg * Math.PI * 2, rg = rings[k], x = Math.cos(a) * rg.r, z = Math.sin(a) * rg.r;
      pos.push(x, rg.y, z); uv.push(0.5 + x / (2 * R * 0.9) * 0.9, 0.5 - z / (2 * R * 0.9) * 0.9);
    }
    var g0 = [], g1 = [];
    for (k = 0; k < nr - 1; k++) {
      var tgt = rings[k].part === 0 && rings[k + 1].part === 0 ? g0 : g1;
      for (s = 0; s < seg; s++) { var a0 = k * (seg + 1) + s, a1 = a0 + 1, b0 = a0 + seg + 1, b1 = b0 + 1; tgt.push(a0, a1, b0, a1, b1, b0); }
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(g0.concat(g1)); g.computeVertexNormals();
    g.addGroup(0, g0.length, 0); g.addGroup(g0.length, g1.length, 1); g.computeBoundingSphere();
    return g;
  }
  // ---------- วัสดุ (แคชต่อไอดี · ใช้ร่วมกันได้ ไม่ dispose) ----------
  var matCache = {};
  function mats(skin) {
    var id = SKINS[skin] ? skin : 't_coin'; if (matCache[id]) return matCache[id];
    var sk = SKINS[id], Tt = sk.tier ? TS.Stamps.TIERS[sk.tier] : null, color = Tt ? Tt.metal : PLAIN, face, body;
    var cool = !Tt || Tt === TS.Stamps.TIERS.r;   // เงิน/นิกเกิล: สะท้อนฟ้าเย็นน้อยลง + ผิวด้านขึ้นนิด → อ่านเป็นสีเงินอุ่น ไม่ม่วง
    var base = { color: col(color), metalness: cool ? 0.75 : 0.85, roughness: (Tt ? Tt.rough + 0.1 : 0.4) + (cool ? 0.08 : 0), envMapIntensity: cool ? 0.45 : 0.8 };   // โลหะสะท้อนฟ้าเย็นน้อยลงนิด ให้ยังดูเป็นสีโลหะ
    body = Tt && Tt.irid ? new T.MeshPhysicalMaterial(Object.assign({ iridescence: 0.9, iridescenceIOR: 1.6, iridescenceThicknessRange: [250, 700], emissive: col(Tt.glow), emissiveIntensity: 0.12 }, base)) : new T.MeshStandardMaterial(base);
    if (sk.animal) {
      var m = TS.Stamps.maps(sk.animal, sk.tier), nt = new T.CanvasTexture(m.normal), at = new T.CanvasTexture(m.albedo);
      nt.colorSpace = T.NoColorSpace; at.colorSpace = T.SRGBColorSpace; nt.anisotropy = at.anisotropy = 4;
      var fo = Object.assign({ map: at, normalMap: nt, normalScale: new T.Vector2(1, 1) }, base);
      face = Tt.irid ? new T.MeshPhysicalMaterial(Object.assign({ iridescence: 0.9, iridescenceIOR: 1.6, iridescenceThicknessRange: [250, 700], emissive: col(Tt.glow), emissiveIntensity: 0.12 }, fo)) : new T.MeshStandardMaterial(fo);
    } else face = body;
    return matCache[id] = [face, body];
  }
  Caps.colorOf = function (pi) { return SEAT[pi % 4]; };
  Caps.css = function (pi) { return '#' + new T.Color(Caps.colorOf(pi)).getHexString(T.SRGBColorSpace); };
  Caps.metalCss = function (skin) { var sk = SKINS[skin], Tt = sk && sk.tier ? TS.Stamps.TIERS[sk.tier] : null; return '#' + new T.Color(Tt ? Tt.metal : PLAIN).getHexString(T.SRGBColorSpace); };
  Caps.thumb = function (skin, px) { var sk = SKINS[skin] || SKINS.t_coin; return TS.Stamps.thumb(sk.animal || null, sk.tier || 'x', px); };
  // ประกาย (ระดับ e/l): ดาวเล็กวิบวับที่ขอบเหรียญ (สไปรต์ลูก 1 ชิ้น · เวลาเท่านั้น ไม่มีสุ่ม)
  var glintTex = null;
  function glint(m, sk) {
    if (!glintTex) glintTex = TS.tex.canvas(64, 64, function (g) { var r = g.createRadialGradient(32, 32, 0, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,240,1)'); r.addColorStop(0.25, 'rgba(255,240,190,.5)'); r.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(255,255,245,.9)'; g.fillRect(31, 4, 2, 56); g.fillRect(4, 31, 56, 2); }, true, false);
    var sp = new T.Sprite(new T.SpriteMaterial({ map: glintTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: col(sk.tier === 'l' ? 0xc8ffe8 : 0xfff2c0) }));
    sp.name = 'glint'; sp.renderOrder = 6; sp.scale.set(TOSS.R * 0.9, TOSS.R * 0.9, 1);
    sp.onBeforeRender = function () { var t = performance.now() / 1000 + m.userData.pi * 0.7, ph = (t * 0.55) % 1, a = ph * 6.2832; sp.position.set(Math.cos(a) * TOSS.R * 0.92, TOSS.CAP_H * 0.6, Math.sin(a) * TOSS.R * 0.92); sp.material.opacity = Math.max(0, Math.sin(t * 3.1)) * 0.9; };
    m.add(sp);
  }
  function setSkin(m, skin) {
    var sk = SKINS[skin] || SKINS.t_coin; m.material = mats(skin);
    var g = m.getObjectByName('glint'); if (g) { m.remove(g); g.material.dispose(); }
    if (sk.tier && TS.Stamps.TIERS[sk.tier].sparkle) glint(m, sk);
    m.userData.skin = SKINS[skin] ? skin : 't_coin';
  }
  // ---------- สร้างเหรียญ (ต่อผู้เล่น) ----------
  Caps.make = function (pi, skin) {
    if (!Caps.geo) Caps.geo = buildGeo(TS.W.q === 'low' ? 40 : 64);
    var m = new T.Mesh(Caps.geo, mats('t_coin'));
    m.castShadow = false; m.receiveShadow = false; m.userData = { pi: pi, skin: null };
    setSkin(m, skin || 't_coin');
    return m;
  };
  // §20: เปลี่ยนเหรียญของผู้เล่น "ทันทีในที่" (ในมือ/ในลาน)
  Caps.reskin = function (mesh, skin) { if (!mesh || mesh.userData.skin === skin) return; setSkin(mesh, skin); };
  Caps.prewarm = function (ids) { ids.forEach(function (id) { mats(id); }); };
  // แสงตามตอนบินตามระดับ (e ทอง · l รุ้ง) — ใช้กับรอยบินของเหรียญที่กำลังบิน
  Caps.trailStyle = function (skin) { var sk = SKINS[skin], Tt = sk && sk.tier ? TS.Stamps.TIERS[sk.tier] : null; return Tt && Tt.trail ? Tt.trail : null; };
  // ---------- เงาสัมผัส (ทุกฝา 1 draw) ----------
  var shadow = null, dmy = new T.Object3D();
  Caps.shadows = function (scene) {
    if (shadow) { scene.add(shadow); return shadow; }
    var t = TS.tex.canvas(64, 64, function (g) { var r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(30,16,8,.62)'); r.addColorStop(0.55, 'rgba(30,16,8,.32)'); r.addColorStop(1, 'rgba(30,16,8,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, true, false);
    var geo = new T.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
    shadow = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 }), 12);
    shadow.count = 0; shadow.frustumCulled = false; shadow.renderOrder = 2; shadow.name = 'capShadows';
    scene.add(shadow); return shadow;
  };
  // ตำแหน่งเงา: ใต้ฝาบนพื้น · ยิ่งสูงยิ่งจางและเยื้องตามแดด
  Caps.syncShadows = function (caps, st) {
    if (!shadow) return;
    var n = 0, d = TS.W.sunDir;
    for (var i = 0; i < caps.length; i++) {
      var c = caps[i]; if (!c || !c.visible) continue;
      var p = c.getWorldPosition(dmy.position), gy = TS.groundY ? TS.groundY(p.x, p.z) : 0, hgt = Math.max(0, p.y - gy - TOSS.CAP_H / 2);
      var s = TOSS.R * 2.9 * (1 + hgt * 1.5), fade = Math.max(0, 1 - hgt * 1.4);
      if (fade <= 0.02) continue;
      dmy.position.set(p.x - d.x * (0.004 + hgt * 0.6), gy + 0.0008, p.z - d.z * (0.004 + hgt * 0.6));
      dmy.rotation.set(0, 0, 0); dmy.scale.set(s * fade, 1, s * 0.86 * fade); dmy.updateMatrix();
      shadow.setMatrixAt(n++, dmy.matrix);
    }
    shadow.count = n; shadow.instanceMatrix.needsUpdate = true;
    // วงสีที่นั่งบนพื้นใต้เหรียญที่นิ่งแล้ว (บอกว่าเหรียญใคร · เหรียญไม่ทาสี)
    if (!rings) return;
    var k = 0;
    for (i = 0; i < caps.length; i++) {
      var cc = caps[i]; if (!cc || !cc.visible) continue;
      var q = cc.getWorldPosition(dmy.position), gq = TS.groundY ? TS.groundY(q.x, q.z) : 0; if (q.y - gq > 0.03) continue;
      dmy.position.set(q.x, gq + 0.0012, q.z); dmy.rotation.set(0, 0, 0); dmy.scale.set(1, 1, 1); dmy.updateMatrix();
      rings.setMatrixAt(k, dmy.matrix); rings.setColorAt(k, ringCol.set(SEAT[cc.userData.pi % 4])); k++;
    }
    rings.count = k; rings.instanceMatrix.needsUpdate = true; if (rings.instanceColor) rings.instanceColor.needsUpdate = true;
  };
  var rings = null, ringCol = new T.Color();
  Caps.seatRings = function (scene) {
    if (rings) { scene.add(rings); return rings; }
    var g = new T.RingGeometry(TOSS.R * 1.12, TOSS.R * 1.32, 40); g.rotateX(-Math.PI / 2);
    rings = new T.InstancedMesh(g, new T.MeshBasicMaterial({ transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -7, fog: false }), 12);
    rings.count = 0; rings.frustumCulled = false; rings.renderOrder = 2; rings.name = 'seatRings'; scene.add(rings); return rings;
  };
  // ---------- เส้นวัดระยะ + วงผู้ชนะ (ตอนวัดผล) ----------
  var meas = null;
  Caps.measure = function (scene, list, lineZ) {
    Caps.clearMeasure();
    meas = new T.Group(); meas.name = 'measure'; scene.add(meas);
    var dashT = TS.tex.canvas(64, 8, function (g) { g.clearRect(0, 0, 64, 8); g.fillStyle = 'rgba(255,246,216,.95)'; for (var x = 0; x < 64; x += 16) g.fillRect(x, 1, 9, 6); }, true, false);
    dashT.wrapS = T.RepeatWrapping;
    list.forEach(function (e) {
      if (e.dead) return;
      var R = TOSS.R, sgn = e.z > lineZ ? 1 : -1, z0 = e.z - sgn * R, len = Math.abs(z0 - lineZ);
      if (!e.on && len > 0.004) {
        var g = new T.PlaneGeometry(0.006, len); g.rotateX(-Math.PI / 2);
        var mt = new T.MeshBasicMaterial({ map: dashT.clone(), transparent: true, depthWrite: false, fog: false });
        mt.map.needsUpdate = true; mt.map.repeat.set(1, Math.max(1, len / 0.05)); mt.map.rotation = Math.PI / 2;
        var m = new T.Mesh(g, mt); m.position.set(e.x, (TS.groundY ? TS.groundY(e.x, (z0 + lineZ) / 2) : 0) + 0.004, (z0 + lineZ) / 2); m.renderOrder = 3; meas.add(m);
      }
      if (e.rank === 1) {
        var rg = new T.RingGeometry(R * 1.25, R * 1.5, 40); rg.rotateX(-Math.PI / 2);
        var rm = new T.Mesh(rg, new T.MeshBasicMaterial({ color: col(e.on ? 0xffe7a8 : 0xfff6d8), transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
        rm.position.set(e.x, (TS.groundY ? TS.groundY(e.x, e.z) : 0) + 0.003, e.z); rm.renderOrder = 3; rm.userData.pulse = true; meas.add(rm);
      }
    });
    return meas;
  };
  Caps.tickMeasure = function (t) {
    if (!meas) return;
    meas.children.forEach(function (m) { if (m.userData.pulse) { var s = 1 + Math.sin(t * 5) * 0.08; m.scale.set(s, 1, s); m.material.opacity = 0.65 + Math.sin(t * 5) * 0.2; } });
  };
  Caps.clearMeasure = function () {
    if (!meas) return;
    meas.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
    if (meas.parent) meas.parent.remove(meas); meas = null;
  };
  // ---------- รอยฝาตอนบิน (จุดจางตามหลัง · 1 draw) ----------
  var trail = null, tr = [], trT = 0;
  Caps.trail = function (scene) {
    if (trail) return trail;
    var t = TS.tex.canvas(32, 32, function (g) { var r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,240,210,.9)'); r.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }, true, false);
    trail = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, opacity: 0.7 }), 14);
    trail.count = 0; trail.frustumCulled = false; trail.renderOrder = 4; trail.name = 'capTrail'; scene.add(trail); return trail;
  };
  Caps.trailReset = function (style) {
    tr = []; trT = 0; if (trail) { trail.count = 0; trStyle = style || null; trail.material.color.set(typeof trStyle === 'number' ? trStyle : 0xffffff); trail.material.opacity = trStyle ? 0.95 : 0.7; } if (halo) halo.visible = false;
  };
  var trStyle = null;
  var halo = null;
  Caps.halo = function (scene) {
    if (halo) return halo;
    var t = TS.tex.canvas(64, 64, function (g) { var r = g.createRadialGradient(32, 32, 6, 32, 32, 32); r.addColorStop(0, 'rgba(255,246,220,0)'); r.addColorStop(0.45, 'rgba(255,246,220,.55)'); r.addColorStop(0.6, 'rgba(255,246,220,.25)'); r.addColorStop(1, 'rgba(255,246,220,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, true, false);
    halo = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false, fog: false }));
    halo.scale.set(0.16, 0.16, 1); halo.visible = false; halo.renderOrder = 5; halo.name = 'capHalo'; scene.add(halo); return halo;
  };
  Caps.trailTick = function (dt, p, air, cam) {
    if (!trail) return;
    trT += dt;
    if (air && trT > 0.028) { trT = 0; tr.unshift({ x: p.x, y: p.y, z: p.z, a: 1 }); if (tr.length > 14) tr.pop(); }
    var n = 0;
    for (var i = 0; i < tr.length; i++) {
      var e = tr[i]; e.a -= dt * (air ? 1.6 : 3.5); if (e.a <= 0) continue;
      var sc = 0.018 * e.a + 0.004; dmy.position.set(e.x, e.y, e.z); dmy.quaternion.copy(cam.quaternion); dmy.scale.set(sc, sc, sc); dmy.updateMatrix(); trail.setMatrixAt(n++, dmy.matrix);
    }
    trail.count = n; trail.instanceMatrix.needsUpdate = true;
    if (trStyle === 'rainbow') trail.material.color.setHSL((performance.now() / 900) % 1, 0.8, 0.7);   // ตำนาน: แสงรุ้งตาม
    if (halo) { halo.visible = air; if (air) { halo.position.copy(p); var d = cam.position.distanceTo(p); halo.scale.setScalar(Math.max(0.1, d * 0.06)); } }
  };
  // ---------- จุดคาดทาง (ช่วงต้นเท่านั้น · ไม่บอกจุดตก) ----------
  var dots = null;
  Caps.aimDots = function (scene) {
    if (dots) return dots;
    var t = TS.tex.canvas(32, 32, function (g) { var r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,246,216,1)'); r.addColorStop(0.5, 'rgba(255,246,216,.85)'); r.addColorStop(1, 'rgba(255,246,216,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }, true, false);
    var geo = new T.PlaneGeometry(1, 1);
    dots = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false }), 7);
    dots.count = 0; dots.frustumCulled = false; dots.renderOrder = 4; dots.name = 'aimDots';
    scene.add(dots); return dots;
  };
  Caps.setAimDots = function (on, x0, z0, dx, dz, p01, cam) {
    if (!dots) return;
    if (!on) { dots.count = 0; return; }
    var v = 2.2 + 6.0 * p01, vh = v * 0.866, vy = v * 0.5, n = 6, q = cam.quaternion;
    for (var i = 0; i < n; i++) {
      var t = 0.035 + i * 0.033, x = x0 + dx * vh * t, z = z0 + dz * vh * t, y = 0.45 + vy * t - 4.905 * t * t, s = 0.022 - i * 0.0022;
      dmy.position.set(x, y, z); dmy.quaternion.copy(q); dmy.scale.set(s, s, s); dmy.updateMatrix(); dots.setMatrixAt(i, dmy.matrix);
    }
    dots.count = n; dots.instanceMatrix.needsUpdate = true;
    dots.material.opacity = 0.55 + p01 * 0.4;
  };
})();


/* ==== src/js/kids.js ==== */
/* ทอยเส้น · เด็กในลาน (TS.Kids) — ตัวละครเดิมของฮับ (m2chars · ตัดท่าที่ไม่ใช้ด้วย tools/trim_glb.py)
   ท่า: Idle (ยืน) · ท่าทอย = ง้าง/เหวี่ยงแขนแบบโปรซีเยอร์ (wind · swing) แบบเดียวกับแขนตาเรา · Cheer (ดีใจ 1 ครั้ง) · Scratch_Head (เกาหัว 1 ครั้ง) — วงจรธรรมชาติ ไม่มีท่าวนไม่หยุด (§19.8)
   §18: ตอนเล็ง/ง้าง ลำตัว ไหล่ แขน สะโพก ขยับพร้อมกัน (แขนง้างหลัง + ลำตัวเอนหน้า + สะโพกถ่วงสวน + บิดลำตัวตามทิศ ≤ 20°) · เกินนั้นหันทั้งตัว
   ตัวที่ขยับไม่ cast เงาจริง → เงาวงกลม instanced 1 draw (CONTRACT §6) */
(function () {
  'use strict';
  var T = THREE, TS = window.TS = window.TS || {};
  var Kids = TS.Kids = { list: [], H: 1.28, buf: {}, blob: null };
  var NAMES = { kla: 'กล้า', keng: 'เก่ง', fang: 'ฝาง', oi: 'อ้อย' };
  Kids.NAMES = NAMES; Kids.ALL = ['fang', 'keng', 'kla', 'oi'];
  Kids.url = function (name) { return (window.TOSS_CFG.chars || 'gen/chars/') + name + '.glb'; };
  Kids.fetch = function (name, onProg) {
    if (Kids.buf[name]) return Kids.buf[name];
    var u = Kids.url(name);
    return Kids.buf[name] = TS.load.buf(u, onProg).catch(function (e) { Kids.buf[name] = null; throw e; });
  };
  var tmpQ = new T.Quaternion(), tmpQ2 = new T.Quaternion(), tmpV = new T.Vector3(), axX = new T.Vector3(1, 0, 0), axY = new T.Vector3(0, 1, 0);
  // หมุนกระดูกรอบแกนโลก (ใช้ได้ไม่ว่าแกนกระดูกในไฟล์จะหันทางไหน) : L' = (P⁻¹ · Rw · P) · L
  function rotW(bone, axisW, ang) {
    if (!bone || !ang) return;
    bone.parent.getWorldQuaternion(tmpQ);
    tmpQ2.setFromAxisAngle(axisW, ang);
    var inv = tmpQ.clone().invert();
    bone.quaternion.premultiply(inv.multiply(tmpQ2).multiply(tmpQ));
  }
  Kids.make = function (scene, name, o) {
    return Kids.fetch(name).then(function (buf) {
      return new Promise(function (res) {
        new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).parse(buf.slice(0), '', function (g) {
          var root = new T.Group(), s = g.scene; root.add(s); root.name = 'kid_' + name;
          s.traverse(function (m) { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; if (m.material) m.material.envMapIntensity = 0.6; } });
          var bb = new T.Box3().setFromObject(s), hh = bb.max.y - bb.min.y || 1; s.scale.setScalar(Kids.H / hh);
          s.rotation.y = Math.PI;   // โมเดลหัน +z → root หัน −z (ทิศทอย) เมื่อ yaw = 0
          var mx = new T.AnimationMixer(s), clips = {};
          g.animations.forEach(function (c) { clips[c.name] = mx.clipAction(c); });
          var bones = {};
          ['UpperArmR', 'LowerArmR', 'ShoulderR', 'Chest', 'Torso', 'Abdomen', 'Hips', 'Head', 'Neck', 'PropHand', 'UpperArmL'].forEach(function (b) { bones[b] = s.getObjectByName(b); });
          var rest = {}; Object.keys(bones).forEach(function (k) { if (bones[k]) rest[k] = bones[k].quaternion.clone(); });
          var K = { name: name, label: NAMES[name] || name, root: root, mx: mx, clips: clips, bones: bones, rest: rest, act: null, actName: '',
            yaw: 0, wind: 0, twist: 0, lean: 0, blob: -1, once: null, home: null };
          scene.add(root);
          K.play = function (n, fade) {
            var a = clips[n] || clips.Idle; if (!a || K.act === a) return;
            a.reset(); a.setLoop(T.LoopRepeat, Infinity); a.clampWhenFinished = false; a.enabled = true; a.setEffectiveWeight(1); a.play();
            if (K.act) { if (fade === 0) K.act.stop(); else a.crossFadeFrom(K.act, fade || 0.25, false); }
            K.act = a; K.actName = n;
          };
          // ท่าครั้งเดียวแล้วกลับยืน · from = เริ่มกลางท่า (วิ)
          K.playOnce = function (n, from, speed, back) {
            var a = clips[n]; if (!a) return;
            a.reset(); a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; a.timeScale = speed || 1; a.enabled = true; a.setEffectiveWeight(1); a.play();
            if (from) a.time = from;
            if (K.act && K.act !== a) a.crossFadeFrom(K.act, 0.12, false);
            K.act = a; K.actName = n; K.once = { a: a, back: back || 'Idle' };
          };
          mx.addEventListener('finished', function (e) { if (K.once && e.action === K.once.a) { var b = K.once.back; K.once = null; K.play(b, 0.3); } });
          K.play('Idle', 0); mx.update(o && o.t ? o.t : (Kids.list.length * 0.37) % 1.6);
          K.blob = Kids.addBlob(scene);
          Kids.list.push(K);
          res(K);
        }, function (e) { console.warn('kid parse', name, e); res(null); });
      });
    });
  };
  Kids.FOLD = 1;
  Kids.place = function (K, x, z, yaw) { K.root.position.set(x, 0, z); K.yaw = yaw; K.root.rotation.y = yaw; };
  // ตำแหน่งมือ (สำหรับเริ่มเส้นทางฝา) — โลก
  Kids.handPos = function (K, out) { var b = K.bones.PropHand || K.bones.UpperArmR; K.root.updateMatrixWorld(true); return b.getWorldPosition(out || new T.Vector3()); };
  Kids.frame = function (dt) {
    for (var i = 0; i < Kids.list.length; i++) {
      var K = Kids.list[i];
      Object.keys(K.rest).forEach(function (k) { K.bones[k].quaternion.copy(K.rest[k]); });   // กระดูกที่ไม่มีช่องท่า → คืนค่า (ไม่สะสม)
      K.mx.update(dt);
      K.root.rotation.y = K.yaw;
      // §18 ชั้นท่าทางตามการเล็ง (ทำหลังท่าหลัก): แกนโลกของตัว
      if (K.wind || K.twist || K.lean || K.swing) {
        K.root.updateMatrixWorld(true);
        var right = tmpV.set(Math.cos(K.yaw), 0, -Math.sin(K.yaw)).clone();   // ขวามือของเด็ก (yaw 0 = หัน −z → ขวา = +x)
        var w = K.wind, tw = K.twist, sw = K.swing || 0;
        // มุมบวกรอบแกนขวา = เอนไปหลัง · มุมลบ = ก้มไปหน้า
        rotW(K.bones.Hips, axY, -tw * 0.25);                 // สะโพกถ่วงสวน (บิดสวนลำตัว)
        rotW(K.bones.Hips, right, w * 0.06);                 // สะโพกถอยหลังนิดตอนง้าง (ถ่วงน้ำหนัก)
        rotW(K.bones.Abdomen, right, -(K.lean * 0.5 + w * 0.1));
        rotW(K.bones.Torso, axY, tw * 0.45);                // ลำตัวบิดตามทิศ
        rotW(K.bones.Chest, right, -(K.lean * 0.4 + w * 0.14));
        rotW(K.bones.Chest, axY, tw * 0.35 - w * 0.12);      // ไหล่ขวาถอยตามแขนที่ง้าง
        rotW(K.bones.ShoulderR, right, w * 0.12);
        rotW(K.bones.UpperArmR, right, -w * 0.85 + sw * 1.35);   // แขนห้อยลง: มุมลบ = ปลายแขนไปหลัง (+z) · swing = เหวี่ยงขึ้นไปหน้า
        rotW(K.bones.LowerArmR, right, Kids.FOLD * w * 0.9 * Math.max(0, 1 - sw));   // ศอกพับตามแรงง้าง แล้วเหยียดตอนเหวี่ยง (เหมือนแขนตาเรา)
        rotW(K.bones.Head, axY, -tw * 0.3);                 // ศีรษะมองเป้าตลอด
      }
      if (K.blob >= 0) Kids.setBlob(K.blob, K.root.position.x, K.root.position.z, K.root.visible);
    }
  };
  // ---------- เงาวงกลม ----------
  var dmy = new T.Object3D();
  Kids.addBlob = function (scene) {
    if (!Kids.blob) {
      var t = TS.tex.canvas(64, 64, function (g) { var r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(36,20,12,.55)'); r.addColorStop(0.6, 'rgba(36,20,12,.26)'); r.addColorStop(1, 'rgba(36,20,12,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, true, false);
      var geo = new T.PlaneGeometry(1, 1); geo.rotateX(-Math.PI / 2);
      Kids.blob = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5 }), 8);
      Kids.blob.count = 0; Kids.blob.frustumCulled = false; Kids.blob.renderOrder = 1; Kids.blob.name = 'kidBlobs'; scene.add(Kids.blob);
    }
    return Kids.blob.count++;
  };
  Kids.setBlob = function (i, x, z, vis) {
    var d = TS.W.sunDir, s = vis ? 1 : 0.0001;
    dmy.position.set(x - d.x * 0.35, (TS.groundY ? TS.groundY(x, z) : 0) + 0.002, z - d.z * 0.35);
    dmy.rotation.set(0, Math.atan2(-d.x, -d.z), 0); dmy.scale.set(0.62 * s, 1, 1.25 * s); dmy.updateMatrix();
    Kids.blob.setMatrixAt(i, dmy.matrix); Kids.blob.instanceMatrix.needsUpdate = true;
  };
  Kids.byName = function (n) { for (var i = 0; i < Kids.list.length; i++) if (Kids.list[i].name === n) return Kids.list[i]; return null; };
})();


/* ==== src/js/hand.js ==== */
/* ทอยเส้น · มือจับฝาจีบ มุมตาเรา (TS.Hand) — มือ 3D ตัวเดียวกับเกมดีด (gen/hand_toss.js = FlickRig แปลง r187)
   คำสั่งเจ้าของ 06:49 + 08:03:
   - กล้อง = มุมตาแบบเกมดีด (ตาต่ำแบบนั่งยอง) · เริ่มเล็ง: แขน+ฝาอยู่ระดับสายตา เห็นฝาที่ปลายนิ้วกลางจอ เล็งไปที่เส้น
   - จับแบบ "ตะเกียบ": นิ้วโป้ง+นิ้วชี้ยื่นตรงไปข้างหน้า คีบเหรียญ (Ø25 มม. TOSS.COIN) ที่ปลายนิ้ว · นิ้วกลาง นาง ก้อย กำ
   - กดค้างลากลง = แรง (§21 เดิม) · ระหว่างกดค้าง แขนโยกขึ้นลงเป็นจังหวะ (พับ/เหยียดศอก) · ถึงจังหวะดี = วงแสงเรืองที่ฝา (ไม่มีตัวเลข)
   - ปล่อยนิ้ว = เหรียญหลุดที่เฟสนั้นทันที · rel = TOSS.relFromHold(เวลากดค้าง) (จำนวนเต็ม −1000..1000) → ช็อต {..., rel} · ออนไลน์ฝากใน power (TOSS.packPower · TL.quant)
   มือเป็นภาพอย่างเดียว: แรง/ทิศ/เส้นทางฝาเป็นของแกน (ไม่แตะฟิสิกส์ · ไม่แตะสัญญา core)
   เฟรมของมือ (กลุ่ม G): จุดกำเนิด = จุดปล่อยของแกนบนพื้น (0, 0, −0.25) · หมุนตามทิศลำตัว (±45°) · หน่วยเมตรผู้ใหญ่ × k (มือเด็ก) */
(function () {
  'use strict';
  var TS = window.TS = window.TS || {}, T;
  var H = TS.Hand = { ok: false, on: false, k: 0.84, yaw: 0, ph: 'off', t: 0, CAPOUT: 0.011,
    holdMs: 0, phi: 0, glow: 0, toNext: 1, lastRel: null };
  var L1 = 0.222, L2 = 0.30, PIV = 0.03;                     // ข้อมือ→ศอก · ศอก→ไหล่ (ค่าเดียวกับเกมดีด) · จุดหมุนข้อมือ
  var REL_Z = -0.25, D2R = Math.PI / 180;
  // ท่าแขนตามเฟสของแกน (TOSS.armPhase · API.md "ท่าโยน"): φ 0 = ระดับสายตาด้านหน้า → 0.25 ผ่านสะโพกไปหลัง → 0.5 หลังสุด → 0.75 ผ่านสะโพกขึ้นหน้า (จังหวะดี) → 1 ระดับสายตา
  //   th = ต้นแขน (องศาจากแนวดิ่ง ไปหน้า +) · fold = พับศอก · c = ใกล้ท่าเล็ง (1 = ระดับสายตา) · ay = ทิศปลายนิ้ว (องศาจากแนวดิ่ง) · roll = บิดมือ
  H.ARM = { thMid: 22, thAmp: 80, fold0: 18, foldAmp: 62, aimAy: 92, roll: 0.12, inU: -0.26, inF: -0.16 };
  function armAt(phi, o) {
    var A = H.ARM, cs = Math.cos(2 * Math.PI * phi), c = 0.5 + 0.5 * cs;
    o.th = A.thMid + A.thAmp * cs; o.fold = A.fold0 + A.foldAmp * (1 - c); o.c = c;
    var fa = o.th + o.fold;
    o.ay = A.aimAy * c * c * c + (fa - 12) * (1 - c * c * c); o.roll = A.roll; return o;
  }
  // นิ้ว: คีบแบบตะเกียบ (โป้ง+ชี้ยื่นตรง ปลายชนกันที่ขอบเหรียญ · กลาง นาง ก้อย กำ) · ปล่อย (โป้ง-ชี้แยก)
  var GRIP = { thumb: [0.5, -0.3, -0.8, 0.0, 0.1], index: [0.3, 0.12, 0.06, 0.2], middle: [1.45, 1.55, 0.95, -0.02], ring: [1.5, 1.55, 0.95, -0.06], pinky: [1.5, 1.45, 0.9, -0.12] };
  var OPEN = { thumb: [0.05, 0.6, 0.25, 0.0, 0.0], index: [0.08, 0.02, 0.02, 0.1], middle: [1.3, 1.4, 0.85, -0.02], ring: [1.4, 1.45, 0.88, -0.06], pinky: [1.45, 1.4, 0.85, -0.12] };
  var G, S, E, A, X, Y, Z, U, F, v1, v2, v3, q1, m4, cur = {}, EYE, P0 = {}, PC = {}, PT = {}, glowS = null;
  // สร้างมือครั้งแรกตอนเครื่องว่างหลังโหลด (ไม่บวกเวลาโหลดแรก) · ถ้าถึงตาเราก่อน สร้างทันที
  H.ensure = function () { if (!H.ok && H.scene && !H.failed) H.failed = !H.init(H.scene); return H.ok; };
  H.init = function (scene) {
    T = THREE; var R = window.TossHandRig;
    if (!R || !R.Hand) { console.warn('toss hand: rig missing'); return false; }
    var t0 = performance.now();
    G = H.G = new T.Group(); G.name = 'fpHand'; G.scale.setScalar(H.k); G.visible = false; scene.add(G);
    S = new T.Vector3(); E = new T.Vector3(); A = new T.Vector3(); X = new T.Vector3(); Y = new T.Vector3(); Z = new T.Vector3(); U = new T.Vector3(); F = new T.Vector3();
    v1 = new T.Vector3(); v2 = new T.Vector3(); v3 = new T.Vector3(); q1 = new T.Quaternion(); m4 = new T.Matrix4(); EYE = new T.Vector3();
    H.mats = [R.skinMat(H.k)]; H.nail = R.nailMat ? R.nailMat() : null; H.sleeve = R.sleeveMat ? R.sleeveMat() : null;
    if (H.nail) H.mats.push(H.nail); if (H.sleeve) H.mats.push(H.sleeve);
    H.h = new R.Hand(1, H.mats[0], H.nail, H.sleeve);
    H.h.root.traverse(function (o) { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } });
    G.add(H.h.root);
    // วงแสงจังหวะ (สไปรต์เดียว · บวกแสง) — ไม่มีตัวเลข ใช้ได้ทั้งออฟไลน์/ออนไลน์
    var cv = document.createElement('canvas'); cv.width = cv.height = 64; var g = cv.getContext('2d'), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255,246,200,1)'); rg.addColorStop(0.35, 'rgba(255,214,110,.75)'); rg.addColorStop(0.62, 'rgba(255,190,70,.28)'); rg.addColorStop(0.8, 'rgba(255,236,170,.5)'); rg.addColorStop(1, 'rgba(255,200,90,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    var tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace;
    glowS = H.glowS = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, opacity: 0 }));
    glowS.renderOrder = 20; glowS.visible = false; glowS.name = 'rhythmGlow'; scene.add(glowS);
    calib();
    if (TS.r && TS.Cam && TS.Cam.cam) { G.visible = true; try { TS.r.compile(scene, TS.Cam.cam); } catch (e) { } G.visible = false; }   // คอมไพล์เชดเดอร์ผิวไว้ก่อน (ไม่กระตุกตอนเข้าตาแรก)
    H.ok = true; H.initMs = performance.now() - t0;
    return true;
  };
  function lerpP(a, b, t, o) { o.th = a.th + (b.th - a.th) * t; o.fold = a.fold + (b.fold - a.fold) * t; o.c = a.c + (b.c - a.c) * t; o.ay = a.ay + (b.ay - a.ay) * t; o.roll = a.roll + (b.roll - a.roll) * t; return o; }
  // FK ระนาบหน้า-หลัง (ไหล่ → ศอก → ข้อมือ) · ท่าเล็งแขนเฉียงเข้ากลางตัว (ปลายนิ้วอยู่กลางจอ) · มือ: นิ้วไปตาม ay · นิ้วโป้งหันไปทางที่แขนเหวี่ยง · ฝ่ามือเข้าหาลำตัว
  function pose(k, open) {
    var h = H.h, Ar = H.ARM, th = k.th * D2R, fa = (k.th + k.fold) * D2R, ay = k.ay * D2R;
    U.set(Ar.inU * k.c, -Math.cos(th), -Math.sin(th)).normalize();
    E.copy(S).addScaledVector(U, L2);
    F.set(Ar.inF * k.c, -Math.cos(fa), -Math.sin(fa)).normalize();
    A.copy(E).addScaledVector(F, L1);
    Y.set(Ar.inF * 0.6 * k.c, -Math.cos(ay), -Math.sin(ay)).normalize();          // ปลายนิ้ว
    X.set(0, Math.sin(ay), -Math.cos(ay)); X.addScaledVector(Y, -X.dot(Y)).normalize();   // ฝั่งนิ้วโป้ง = ทิศที่แขนเหวี่ยงขึ้น (ท่าเล็ง = ข้างบน)
    if (k.roll) { q1.setFromAxisAngle(Y, k.roll); X.applyQuaternion(q1); }
    Z.crossVectors(X, Y).normalize();                                      // ฝ่ามือ (X × Y = Z) → หันเข้าหาลำตัว
    m4.makeBasis(X, Y, Z); h.root.quaternion.setFromRotationMatrix(m4);
    h.root.position.copy(A).sub(v3.set(0, -PIV, 0).applyQuaternion(h.root.quaternion));
    h.forearm(v3.copy(F).negate());
    h.upperarm(v3.copy(U).negate());
    window.TossHandRig.lerpPose(GRIP, OPEN, open || 0, cur); h.apply(cur);
  }
  // จุดจับฝา (โลก): กึ่งกลางปลายนิ้วโป้ง-นิ้วชี้ · หน้าฝาตั้งฉากกับแนวบีบ (ฝานอนแบน) · ตัวฝายื่นพ้นปลายนิ้วไปข้างหน้า (หัวลูกศร)
  var OFF_T = null, OFF_I = null;
  H.grip = function (pos, quat) {
    var h = H.h; G.updateMatrixWorld(true);
    if (!OFF_T) { OFF_T = new T.Vector3(0, -0.005, 0.005); OFF_I = new T.Vector3(0, -0.005, 0.005); }
    var a = h.point('thumb-tip', OFF_T, v1), b = h.point('index-finger-tip', OFF_I, v2);
    pos.copy(b);   // ปลายนิ้วชี้ (โป้งกดอยู่ด้านบน) — โป้งของโมเดลสั้นกว่านิ้วชี้ จึงยึดปลายนิ้วชี้เป็นหลัก
    var n = v3.setFromMatrixColumn(h.root.matrixWorld, 0).normalize();   // หน้าเหรียญ = ฝั่งนิ้วโป้ง (ท่าเล็ง = ข้างบน) → เหรียญนอนแบนคีบที่ปลายนิ้ว ขอบชี้ไปหน้า (หัวลูกศร)
    var fy = h.point('index-finger-tip', null, Z).sub(h.point('index-finger-phalanx-intermediate', null, X)).normalize();   // ทิศปลายนิ้วชี้ (ข้อกลาง → ปลาย)
    fy.addScaledVector(n, -fy.dot(n)); if (fy.lengthSq() < 1e-6) fy.set(0, 0, -1); fy.normalize();
    pos.addScaledVector(fy, H.CAPOUT).addScaledVector(n, 0.0035);
    if (quat) quat.setFromUnitVectors(Y.set(0, 1, 0), n);
    return pos;
  };
  function calib() {
    // ตา (พิกัดกลุ่ม): สูงราว 0.72 ม. (นั่งยอง) หลังจุดปล่อย ~0.42 ม. · ไหล่ใต้ตา 18.5 ซม. ออกข้าง 16 ซม. (armCfg เกมดีด)
    EYE.set(-0.02, 0.72 / H.k, 0.42 / H.k);
    S.copy(EYE).add(v1.set(0.16, -0.185, -0.025));
    H.S = S.clone(); H.EYE = EYE.clone();
    G.position.set(0, 0, REL_Z); G.rotation.set(0, 0, 0); G.updateMatrixWorld(true);
    pose(armAt(0, PC), 0);
  }
  // ---------- สถานะ ----------
  H.show = function (on) {
    if (!H.ok) return;
    H.on = !!on; G.visible = H.on; glowS.visible = false;
    if (H.on) { H.ph = 'aim'; H.t = 0; H.holdMs = 0; H.phi = 0; H.glow = 0; H.lastRel = null; H.fade = false; H.ft = 0; setOp(1); pose(armAt(0, PC), 0); }
  };
  function setOp(o) {
    H.op = o;
    H.mats.forEach(function (m) { m.opacity = o; var tr = o < 0.999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } });
    G.visible = H.on && o > 0.01;
  }
  H.place = function (yaw) { H.yaw = yaw; G.position.set(0, 0, REL_Z); G.rotation.set(0, yaw, 0); G.updateMatrixWorld(true); };
  // จังหวะ (ของแกนทั้งหมด): เวลากดค้าง holdMs (เวลาเกม = ภาพที่เห็นตอนปล่อยตรงกับ rel) → φ = TOSS.armPhase · rel = TOSS.relFromHold
  H.relNow = function () { return TOSS.relFromHold(Math.round(H.holdMs)); };
  H.rhythm = function (active, p, dt) {
    var SW = TOSS.SWING;
    if (active) H.holdMs += dt * 1000; else H.holdMs = 0;
    H.phi = active ? TOSS.armPhase(Math.round(H.holdMs)) : 0;
    var rel = active ? H.relNow() : 1000, ar = Math.abs(rel), WN = H.win || SW.WIN;   // หน้าต่างตามเลเวล (TOSS.winOf · match ตั้ง)
    H.glow = !active ? 0 : ar <= WN ? 1 - 0.35 * (ar / WN) * (ar / WN) : Math.max(0, 0.4 - (ar - WN) / 400);
    H.toNext = active ? ((SW.BEST - H.phi) % 1 + 1) % 1 : 1;
    return H.phi;
  };
  H.armAt = armAt;
  H.aim = function (yaw, active, p, dt) {
    H.rhythm(active, p, dt);
    if (!H.on) return;
    H.ph = 'aim'; H.place(yaw);
    armAt(H.phi, PT); lerpP(PC, PT, active ? 1 : Math.min(1, dt * 8), PC); pose(PC, 0);   // ไม่กด = กลับระดับสายตานุ่มๆ
  };
  // วงแสงจังหวะที่เหรียญ (ตำแหน่งโลก) · เห็นเมื่อเหรียญอยู่ในจอ (ตอนจังหวะดีมืออยู่ระดับสะโพก → ตัวบอกหลักคือ U.beat กลางล่างจอ)
  H.glowAt = function (pos, on) {
    if (!glowS) return;
    var g = on ? H.glow : 0; glowS.visible = g > 0.05;
    if (!glowS.visible) return;
    glowS.position.copy(pos); var s = 0.06 + 0.05 * g; glowS.scale.set(s, s, 1); glowS.material.opacity = 0.2 + 0.8 * g;
  };
  // ปล่อยนิ้ว: เหรียญหลุดทันทีที่เฟสนี้ · แขนเหวี่ยงต่อขึ้นไปหน้าจนระดับสายตา ศอกเหยียด · โป้ง-ชี้แยก
  H.release = function (yaw) {
    H.lastRel = H.relNow(); if (glowS) glowS.visible = false;
    if (!H.on) return H.lastRel;
    H.place(yaw); H.ph = 'swing'; H.t = 0; lerpP(PC, PC, 0, P0);
    var ph = H.phi; P0.dir = ph > 0.5 || ph < 0.02 ? 1 : -1;   // ขาลง (φ < 0.5) = แขนกำลังเหวี่ยงไปหลัง → ปล่อยแล้วกลับขึ้นหน้า
    return H.lastRel;
  };
  var FOL = { th: 104, fold: 12, c: 1, ay: 86, roll: 0.12 };
  H.frame = function (dt) {
    if (!H.on || H.ph !== 'swing') return;
    H.t += dt; var t = H.t, u = Math.min(1, t / 0.32);
    lerpP(P0, FOL, 1 - (1 - u) * (1 - u) * (1 - u), PC); pose(PC, Math.min(1, t / 0.06));
    if (H.fade) { H.ft = (H.ft || 0) + dt; setOp(Math.max(0, 1 - H.ft / 0.16)); }   // จางตอนกล้องแพนตามเหรียญ (match สั่ง · ออนไลน์รอผลจากห้องได้ไม่จาง)
    if (H.op <= 0.01) { H.on = false; H.ph = 'off'; G.visible = false; setOp(1); H.on = false; G.visible = false; }
  };
  H.hide = function () { if (!H.ok) return; H.on = false; H.ph = 'off'; G.visible = false; glowS.visible = false; };
  // ---------- กล้องตาเรา ----------
  // ตาต่ำแบบนั่งยอง · มองตรงไปที่เส้นเป้า (ฝาที่ปลายนิ้วอยู่กลางจอใกล้เส้นขอบฟ้า)
  H.CAM = { port: { back: 0.0, up: 0.0, side: 0.0, pitch: 0.2 }, land: { back: 0.0, up: 0.0, side: 0.0, pitch: 0.11 } };
  H.cam = function (land, pos, look, dist) {
    var c = H.CAM[land ? 'land' : 'port'];
    v1.set(EYE.x + c.side, EYE.y + c.up, EYE.z + c.back);
    G.updateMatrixWorld(true); pos.copy(v1).applyMatrix4(G.matrixWorld);
    var d = Math.max(2, dist || 4);
    look.set(0, -Math.sin(c.pitch), -Math.cos(c.pitch)).multiplyScalar(d).applyAxisAngle(v2.set(0, 1, 0), H.yaw).add(pos);
    return pos;
  };
  H.shoulder = function (out) { G.updateMatrixWorld(true); return (out || new T.Vector3()).copy(S).applyMatrix4(G.matrixWorld); };
  H.eye = function (out) { G.updateMatrixWorld(true); return (out || new T.Vector3()).copy(EYE).applyMatrix4(G.matrixWorld); };
  H.GRIP = GRIP; H.OPEN = OPEN; H.pose = pose; H.PC = PC;
})();


/* ==== src/js/input.js ==== */
/* ทอยเส้น · การลากทอย (TS.Arm) — CONTRACT §21 ครบทุกข้อ (ต้นแบบ armBegin/armDown/armTrack/armShot ของเกมดีด 5.27.2)
   1 แตะเฉยๆ ไม่ทอย · 2 ต้องลากลงเกิน 10% ก่อน (พร้อม) — ไม่เคยเกินแล้วปล่อย = ยกเลิก + บอกวิธี (ไม่ถี่กว่า 8 วิ)
   3 พร้อมแล้วเพิ่ม/ลดแรงได้ ปล่อย = ทอยเสมอ (ต่ำสุด 5% ในทิศล่าสุด) · 4 ลากลงเท่านั้น (นิ้วเหนือจุดเริ่ม = แรง 0)
   5 แถบแรงมีขีด 10% · ก่อนพร้อม "ลากลงให้เกิน 10%" (ออนไลน์ "ลากลงให้เกินขีด" ไม่มีตัวเลข) · พร้อมแล้ว ขีดหาย + "ความแรง"
   ทิศ: แนวนอนของการลาก (แบบหนังสติ๊ก: ลากซ้าย = ทอยไปขวา) ±45° · เกิน ±20° จากลำตัว = หันทั้งตัว (match.js · §18)
   สองโหมด: ลากบนจอ (แนวตั้ง) · แผ่นลาก #pad (แนวนอน/คอม · เมาส์) — กติกาเดียวกัน */
(function () {
  'use strict';
  var TS = window.TS = window.TS || {};
  var ARM_MIN = 0.10, ARM_FLOOR = 0.05, YAW_MAX = 0.785;
  var A = TS.Arm = { on: false, active: false, armed: false, max: 0, p: 0, yaw: 0, yaw0: 0, src: '', hintT: -1e9, online: false };
  var y0 = 0, x0 = 0, range = 200, pid = null;
  A.ARM_MIN = ARM_MIN; A.ARM_FLOOR = ARM_FLOOR;
  // เปิดรับการลาก (ตาเรา) · yaw0 = ทิศเริ่ม (ลำตัว)
  A.enable = function (on, yaw0) { A.on = !!on; if (!on) A.cancel(true); else { A.yaw = A.yaw0 = yaw0 || 0; } TS.ui && TS.ui.power(false); };
  A.cancel = function (quiet) { A.active = false; A.armed = false; A.max = 0; A.p = 0; pid = null; if (!quiet && TS.ui) TS.ui.power(false); A.onAim && A.onAim(); };
  function rangeFor(src) { return src === 'pad' ? 92 : Math.max(170, Math.min(innerHeight, 900) * 0.3); }
  function begin(e, src) {
    if (!A.on || A.active) return false;
    if (e.pointerType === 'mouse' && e.button !== 0) return false;
    A.active = true; A.armed = false; A.max = 0; A.p = 0; A.src = src; pid = e.pointerId;
    y0 = e.clientY; x0 = e.clientX; range = rangeFor(src); A.yawStart = A.yaw;
    if (TS.ui) { TS.ui.power(true); TS.ui.powerSet(0, false); }
    A.onBegin && A.onBegin();
    return true;
  }
  function move(e) {
    if (!A.active || e.pointerId !== pid) return;
    var dy = e.clientY - y0, dx = e.clientX - x0;
    var ratio = dy > 0 ? Math.min(1, dy / range) : 0;                  // ข้อ 4: ลากขึ้น = 0
    if (ratio > A.max) A.max = ratio;
    if (!A.armed && ratio >= ARM_MIN) A.armed = true;                  // ข้อ 2
    A.p = ratio;
    var yw = A.yawStart + dx / range * 0.62;                           // หนังสติ๊ก: ลากขวา (dx>0) = ทอยไปซ้าย (yaw +)
    A.yaw = Math.max(-YAW_MAX, Math.min(YAW_MAX, yw));
    if (TS.ui) TS.ui.powerSet(ratio, A.armed);
    A.onAim && A.onAim();
  }
  function end(e) {
    if (!A.active || (e && e.pointerId !== pid)) return;
    var armed = A.armed, mx = A.max, p = A.p, yaw = A.yaw;
    A.active = false; A.armed = false; A.max = 0; A.p = 0; pid = null;
    if (TS.ui) TS.ui.power(true), TS.ui.powerSet(0, false);
    if (!armed) {                                                      // ข้อ 1–2: แตะ/ลากน้อย = ไม่ทอย ไม่เสียตา
      var now = performance.now();
      if (mx > 0.03 && now - A.hintT > 8000) { A.hintT = now; TS.ui && TS.ui.toast(A.online ? 'ลากนิ้วลงให้เกินขีดก่อนปล่อย ฝาถึงจะทอยออก' : 'ลากนิ้วลงให้แรงเกิน 10% ก่อนปล่อย ฝาถึงจะทอยออก'); }
      A.onAim && A.onAim();
      return;
    }
    A.on = false;
    if (TS.ui) TS.ui.power(false);
    A.onShot && A.onShot({ yaw: yaw, p: Math.max(p, ARM_FLOOR) });   // ข้อ 3
  }
  A.bind = function (canvas, pad) {
    canvas.addEventListener('pointerdown', function (e) { if (begin(e, 'screen')) { try { canvas.setPointerCapture(e.pointerId); } catch (x) { } } });
    canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', function () { A.cancel(); });
    if (pad) {
      pad.addEventListener('pointerdown', function (e) { e.stopPropagation(); if (begin(e, 'pad')) { try { pad.setPointerCapture(e.pointerId); } catch (x) { } } });
      pad.addEventListener('pointermove', function (e) { move(e); if (A.active) TS.ui.padKnob(e.clientX - x0, Math.max(0, e.clientY - y0)); });
      pad.addEventListener('pointerup', function (e) { end(e); TS.ui.padKnob(0, 0); });
      pad.addEventListener('pointercancel', function () { A.cancel(); TS.ui.padKnob(0, 0); });
    }
    window.addEventListener('blur', function () { if (A.active) A.cancel(); });        // สลับแอประหว่างลาก = ยกเลิก ไม่ทอยเอง
    window.addEventListener('touchstart', function (e) { if (A.active && e.touches.length > 1) A.cancel(); }, { passive: true });
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  };
  // คำแนะนำตอนรอลาก (ข้อ 5) — ข้อความเดียวกับแถบแรง
  A.label = function (r, armed) {
    var pct = Math.round(r * 100);
    if (armed) return A.online ? 'ความแรง' : 'ความแรง ' + pct + '%';
    return A.online ? 'ลากลงให้เกินขีด' : 'ลากลงให้เกิน 10% · ' + pct + '%';
  };
})();


/* ==== src/js/ui.js ==== */
/* ทอยเส้น · หน้าจอ (TS.ui) — §19 จอเรียบ: ฉากเป็นพระเอก · ปุ่มถาวรระหว่างเล่น ≤ 3 (เมนู · มุมกล้อง · สติกเกอร์เมื่อออนไลน์)
   ข้อความผู้เล่นอยู่ใน STR ที่นี่ที่เดียว (เตรียมแปล) · ไม่มี emoji/โลโก้/เหรียญบาทจริง */
(function () {
  'use strict';
  var TS = window.TS = window.TS || {};
  var STR = TS.STR = {
    title: 'ทอยเส้น', sub: 'ทอยเหรียญให้ใกล้เส้นที่สุด',
    me: 'เรา', round: function (r, n, tb) { return tb ? 'ตาตัดสิน <b>' + tb + '</b>' : 'ตา <b>' + r + '/' + n + '</b>'; },
    playBots: 'เล่นกับเด็กในหมู่บ้าน', playFriends: 'เล่นกับเพื่อน', shop: 'ร้านเหรียญ', back: 'กลับหมู่บ้าน', start: 'เริ่มทอย',
    nBots: 'จำนวนคู่แข่ง', level: 'ฝีมือ', dist: 'ระยะเส้น', distL: { near: 'ใกล้ 3 ม.', mid: 'กลาง 4 ม.', far: 'ไกล 5 ม.' },
    lv: ['น้องเพิ่งหัดทอย', 'เด็กลานดิน', 'ขาประจำทอยเส้น'], lvS: ['ง่าย', 'กลาง', 'ยาก'],
    next: 'ตาต่อไป', again: 'เล่นอีก', toLobby: 'กลับลาน', yourTurn: 'ตาเรา', turnOf: function (n) { return 'ตาของ ' + n; },
    onLine: 'ทับเส้น', out: 'ออกนอกลาน', over: 'เลยเส้น', skip: 'ข้ามตา', cm: function (d) { return d < 0.01 ? (Math.round(d * 1000) || 1) + ' มม.' : Math.round(d * 100) + ' ซม.'; },
    win1: function (n, on) { return n + (on ? 'ทับเส้น' : 'ใกล้เส้นที่สุด') + ' ได้ 1 ดาว'; }, tie: 'ใกล้เท่ากัน ไม่มีใครได้ดาว', none: 'ไม่มีเหรียญในลาน ไม่มีใครได้ดาว',
    nextFirst: function (n) { return 'ตาหน้า' + n + 'ทอยก่อน'; },
    wins: function (n) { return n + 'ชนะ'; }, draw: 'เสมอกัน', tbStart: 'ดาวเท่ากัน — ตาตัดสิน',
    menu: 'เมนู', sound: 'เสียง', quality: 'ภาพ', leave: 'ออกจากเกม', leaveQ: 'ออกจากเกมนี้ไหม', leaveOnline: 'เพื่อนจะเล่นต่อโดยข้ามตาของเรา', stay: 'เล่นต่อ',
    friends: 'เพื่อนของฉัน', invite: 'ชวน', invited: 'ชวนแล้ว', ingame: 'อยู่ในเกม', noFriends: 'ยังไม่มีเพื่อน — เพิ่มเพื่อนด้วยรหัสเพื่อนในเกมดีดลูกแก้ว แล้วกลับมาชวนที่นี่',
    makeRoom: 'สร้างห้องและชวน', room: 'ห้องทอยเส้น', waiting: 'รอเพื่อนตอบรับ', ready: 'เข้าแล้ว', host: 'หัวห้อง', startGame: 'เริ่มเกม', waitHost: 'รอหัวห้องเริ่มเกม',
    invites: 'คำชวนเล่นทอยเส้น', accept: 'รับ', decline: 'ไม่รับ', from: function (n) { return n + ' ชวนเล่น'; },
    connecting: 'กำลังต่อออนไลน์', offline: 'ออนไลน์ไม่ได้ตอนนี้ — เล่นกับเด็กในหมู่บ้านได้', needName: 'ตั้งชื่อในเกมดีดลูกแก้วก่อน แล้วกลับมาเล่นกับเพื่อน',
    left: function (n) { return n + ' ออกจากเกมแล้ว'; }, allLeft: 'เพื่อนออกจากเกมหมดแล้ว — จบเกม', abort: 'ห้องนี้มีข้อมูลผิดปกติ — จบเกม (ไม่นับผล)', rejoin: 'กลับเข้าเกมเดิม',
    timeout: 'หมดเวลา — ข้ามตา', skipOf: function (n) { return n + ' หมดเวลา — ข้ามตา'; }, desync: 'เกมไม่ตรงกับเพื่อน — รีโหลดหน้าเกม',
    shopSoon: 'ร้านเหรียญเปิดพร้อมระบบเหรียญทอย — เร็วๆ นี้', capCoins: 'เหรียญทอย', reward: function (n) { return 'ได้เหรียญทอย ' + n; },   // ชื่อสกุลรางวัลชั่วคราว (B8c กำหนด)
    coinPick: 'เลือกเหรียญ', coinFree: 'ฟรี', coinOwn: 'มีแล้ว', coinGacha: 'กาชาเท่านั้น', coinLocked: 'ล็อก', coinNote: 'ทุกเหรียญน้ำหนักเท่ากัน ตราเปลี่ยนแค่หน้าตา',
    stk: 'สติกเกอร์', hintAim: 'กดค้างแล้วลากลง = แรง · ปล่อยตอนวงหดถึงเหรียญ · ซ้ายขวาเพื่อเล็ง', stkCaps: { win: ['แชมป์ทอยเส้น!', 'ง่ายไป๊~', 'เก่งใช่ไหมล่ะ'], lose: ['แง้ แพ้อีกแล้ว!', 'โอ๊ย มือลั่น', 'ยอมเลย เก่งจริง'], cheer: ['สู้ ๆ นะเพื่อน', 'ทอยสวยมาก!', 'ไว้ค่อยแก้มือ'], tease: ['แหม~ เลยเส้นซะงั้น', 'ช้าไปป่าวเพื่อน', 'เอางี้เลยเหรอ'] },
    stkCat: { win: 'ชนะ', lose: 'แพ้', cheer: 'กำลังใจ', tease: 'หยอก' }
  };
  // ภาพสติกเกอร์เดิมของเกมดีด (stkChar) + ข้อความทอยเส้น · ลำดับ k/i เดียวกัน (members/stk)
  var STK_ART = {
    win: [{ who: 'girl', expr: 'happy', pose: 'raiseBoth', extra: ['crown', 'sparkle'] }, { who: 'boy', expr: 'cool', pose: 'rest', extra: ['sparkle'] }, { who: 'girl', expr: 'happyBig', pose: 'fistUp', extra: ['confetti'] }],
    lose: [{ who: 'boy', expr: 'cry', pose: 'rub', extra: [] }, { who: 'girl', expr: 'worry', pose: 'cover', extra: ['sweat'] }, { who: 'boy', expr: 'humble', pose: 'bow', extra: [] }],
    cheer: [{ who: 'girl', expr: 'determined', pose: 'fistUp', extra: [] }, { who: 'boy', expr: 'happy', pose: 'clap', extra: ['note'] }, { who: 'girl', expr: 'smileSoft', pose: 'reach', extra: [] }],
    tease: [{ who: 'boy', expr: 'wink', pose: 'point', extra: [] }, { who: 'girl', expr: 'laugh', pose: 'point', extra: [] }, { who: 'boy', expr: 'smug', pose: 'rest', extra: [] }]
  };
  var IC = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 7h14M5 12h14M5 17h14"/></svg>',
    cam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="13" height="11" rx="2"/><path d="M16 11l5-2.5v8L16 14"/></svg>',
    stk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.2c1.8 2 5.2 2 7 0"/><circle cx="9" cy="10" r=".9" fill="currentColor"/><circle cx="15" cy="10" r=".9" fill="currentColor"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    star: '<svg class="st" viewBox="0 0 24 24"><path fill="#ffd36a" stroke="#8a5a20" stroke-width="1.4" d="M12 2.8l2.7 6 6.5.6-4.9 4.3 1.5 6.4L12 16.8 6.2 20.1l1.5-6.4L2.8 9.4l6.5-.6z"/></svg>'
  };
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var U = TS.ui = { esc: esc, IC: IC, labelsData: [] };
  U.init = function () {
    var ui = $('ui');
    ui.innerHTML =
      '<div id="labels" class="np"></div>' +
      '<div id="score" class="np hide"></div><div id="round" class="np hide"></div><div id="timer" class="np hide"></div>' +
      '<button id="bMenu" class="rb hide" aria-label="' + STR.menu + '">' + IC.menu + '</button>' +
      '<button id="bBell" class="rb hide" aria-label="' + STR.invites + '">' + IC.bell + '<span class="badge">0</span></button>' +
      '<button id="bCam" class="rb hide" aria-label="มุมกล้อง">' + IC.cam + '</button>' +
      '<button id="bStk" class="rb hide" aria-label="' + STR.stk + '">' + IC.stk + '</button>' +
      '<div id="pow" class="np hide"><i></i><div class="tk"></div></div><div id="powl" class="np hide"></div>' +
      '<div id="pad" class="hide" aria-label="แผ่นลากทอย"><div class="knob"></div></div>' +
      '<div id="beat" class="np hide" aria-hidden="true"><i class="ring"></i><i class="coin"></i></div>' +
      '<div id="hint" class="np hide"></div><div id="toast" class="np"></div>' +
      '<div id="card" class="card hide np"><h3></h3><p></p></div>' +
      '<button id="next" class="tk hide"></button>' +
      '<div id="lobby" class="hide"><div class="top"></div><div class="bot"></div></div>' +
      '<div id="scrim"></div><div id="sheet"><div class="in"></div></div>';
    $('bMenu').onclick = function () { TS.match.menu(); };
    $('bCam').onclick = function () { TS.match.toggleCam(); TS.A.sfx('sfx_tok'); };
    $('bStk').onclick = function () { U.stkTray(); };
    $('bBell').onclick = function () { TS.online && TS.online.invitesSheet(); };
    $('scrim').onclick = function () { U.closeSheet(); };
    U.layout();
  };
  U.show = function (id, on) { var e = $(id); if (e) e.classList.toggle('hide', !on); };
  U.layout = function () {
    var land = innerWidth > innerHeight, fine = matchMedia && matchMedia('(pointer:fine)').matches;
    U.padMode = land || fine;
    document.body.classList.toggle('land', land);
    if (TS.Arm && TS.Arm.on) U.show('pad', U.padMode);
  };
  // ---------- คะแนน ----------
  U.score = function (players, S, cur, me) {
    var el = $('score'); if (!players) { U.show('score', false); return; }
    el.innerHTML = players.map(function (p, i) {
      var cls = 'p' + (i === me ? ' me' : '') + (i === cur ? ' cur' : '') + (p.out ? ' out' : '');
      return '<div class="' + cls + '"><span class="d" style="background:' + p.css + '"></span><span class="n">' + esc(i === me ? STR.me : p.name) + '</span><b>' + IC.star + (S.stars[i] || 0) + '</b></div>';
    }).join('');
    U.show('score', true);
  };
  U.round = function (html) { var e = $('round'); if (!html) { U.show('round', false); return; } e.innerHTML = html; U.show('round', true); };
  U.timer = function (txt, warn) { var e = $('timer'); if (!txt) { U.show('timer', false); return; } e.textContent = txt; e.classList.toggle('warn', !!warn); U.show('timer', true); };
  var toastT = 0;
  U.toast = function (m, ms) { var e = $('toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { e.classList.remove('on'); }, ms || 2600); U.lastToast = m; (U.toasts = U.toasts || []).push(m); };
  U.hint = function (t) { var e = $('hint'); if (!t) { U.show('hint', false); return; } e.textContent = t; U.show('hint', true); };
  // ---------- แถบแรง ----------
  U.power = function (on) {
    U.show('pow', on); U.show('powl', on); U.show('pad', on && U.padMode);
    if (on) U.powerSet(0, false);
  };
  U.powerSet = function (r, armed) {
    var w = $('pow'), l = $('powl');
    w.classList.toggle('armed', !!armed); l.classList.toggle('armed', !!armed);
    w.querySelector('i').style.height = 'calc(' + (Math.max(0.03, r) * 100).toFixed(1) + '% - 6px)';
    l.textContent = TS.Arm.label(r, armed);
  };
  // ---------- ตัวบอกจังหวะปล่อย (สำหรับเด็ก · ไม่มีตัวเลข · ออนไลน์ก็แสดง) ----------
  // วงนอกหดเข้าหาเหรียญ ถึงเหรียญพอดี = จังหวะดี (เหรียญเรืองทอง) · toNext = เวลาถึงจังหวะดีถัดไป (0..1 ของรอบ) · g = ความเรือง 0..1
  var beatOn = false;
  U.beat = function (on, toNext, g) {
    var e = $('beat'); if (!e) return;
    if (!on) { if (beatOn) { U.show('beat', false); beatOn = false; } return; }
    if (!beatOn) { U.show('beat', true); beatOn = true; }
    e.firstChild.style.transform = 'scale(' + (1 + 1.7 * toNext).toFixed(3) + ')';
    e.firstChild.style.opacity = (0.35 + 0.65 * (1 - toNext)).toFixed(2);
    e.style.setProperty('--g', g.toFixed(2)); e.classList.toggle('hit', g > 0.5);
  };
  U.padKnob = function (dx, dy) { var k = document.querySelector('#pad .knob'); if (!k) return; k.style.transform = 'translate(' + Math.max(-40, Math.min(40, dx)) + 'px,' + Math.min(62, dy * 0.66) + 'px)'; };
  // ---------- ป้ายวัดระยะ (ติดจุดในฉาก) ----------
  var v3 = null;
  U.labels = function (list) {
    U.labelsData = list || [];
    var box = $('labels'); box.innerHTML = U.labelsData.map(function (l, i) { return '<div class="lb ' + (l.cls || '') + '" data-i="' + i + '">' + esc(l.text) + '</div>'; }).join('');
    U.frame(0);
  };
  U.frame = function () {
    if (!U.labelsData.length || !TS.Cam.cam) return;
    if (!v3) v3 = new THREE.Vector3();
    var els = $('labels').children, W = innerWidth, H = innerHeight, cam = TS.Cam.cam;
    for (var i = 0; i < els.length; i++) {
      var l = U.labelsData[i]; v3.set(l.x, l.y || 0, l.z).project(cam);
      var x = (v3.x + 1) / 2 * W + (l.ox || 0), y = (1 - v3.y) / 2 * H + (l.oy || 0);
      els[i].style.left = x.toFixed(1) + 'px'; els[i].style.top = y.toFixed(1) + 'px'; els[i].style.display = v3.z < 1 ? '' : 'none';
    }
  };
  U.card = function (h, p) { if (!h) { U.show('card', false); return; } var c = $('card'); c.querySelector('h3').textContent = h; c.querySelector('p').textContent = p || ''; U.show('card', true); };
  U.next = function (txt, cb) { var b = $('next'); if (!txt) { U.show('next', false); b.onclick = null; return; } b.textContent = txt; b.onclick = function () { TS.A.sfx('sfx_tok'); U.show('next', false); cb && cb(); }; U.show('next', true); };
  // ---------- แผ่น ----------
  U.sheet = function (title, html, bind) {
    var sh = $('sheet'), inn = sh.querySelector('.in');
    inn.innerHTML = '<div class="sh-t"><h2>' + esc(title) + '</h2><button class="sh-x" data-x="1" aria-label="ปิด">' + IC.x + '</button></div>' + html;
    inn.querySelector('[data-x]').onclick = function () { U.closeSheet(); };
    sh.classList.add('open'); $('scrim').classList.add('on'); U.sheetOpen = title;
    if (bind) bind(inn);
    return inn;
  };
  U.closeSheet = function () { $('sheet').classList.remove('open'); $('scrim').classList.remove('on'); var f = U.onSheetClose; U.onSheetClose = null; U.sheetOpen = null; if (f) f(); };
  U.chips = function (name, opts, cur) {
    return '<div class="row" data-group="' + name + '">' + opts.map(function (o) { return '<button class="chip' + (String(o[0]) === String(cur) ? ' on' : '') + '" data-v="' + esc(o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>';
  };
  U.bindChips = function (root, cb) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-group]'), function (g) {
      g.addEventListener('click', function (e) {
        var b = e.target.closest('.chip'); if (!b) return;
        Array.prototype.forEach.call(g.children, function (c) { c.classList.toggle('on', c === b); });
        TS.A.sfx('sfx_tok'); cb(g.getAttribute('data-group'), b.getAttribute('data-v'));
      });
    });
  };
  // ---------- หน้าเริ่ม ----------
  U.lobby = function (on, o) {
    U.show('lobby', on); if (!on) return;
    o = o || {};
    var lb = $('lobby');
    lb.querySelector('.top').innerHTML = '<div class="plate" style="padding:10px 26px 8px"><h1>' + STR.title + '</h1><small>' + STR.sub + '</small></div>';
    lb.querySelector('.bot').innerHTML =
      '<button class="tk" data-a="bots">' + STR.playBots + '</button>' +
      '<div class="row"><button class="tk wood" data-a="friends">' + STR.playFriends + '</button><button class="tk wood" data-a="shop">' + STR.shop + '</button></div>' +
      '<button class="mini" data-a="back">' + STR.back + '</button>';
    lb.querySelector('.bot').onclick = function (e) { var b = e.target.closest('[data-a]'); if (!b) return; TS.A.sfx('sfx_tok'); TS.match.lobbyAct(b.getAttribute('data-a')); };
  };
  U.bell = function (n) { var b = $('bBell'); b.querySelector('.badge').textContent = n; U.show('bBell', n > 0 && !TS.match.inGame()); };
  U.inGameButtons = function (on, online) { U.show('bMenu', on); U.show('bCam', on); U.show('bStk', on && online); };
  // ---------- สติกเกอร์ (ออนไลน์ · สติกเกอร์สำเร็จรูปเดิม ไม่มีแชต) ----------
  U.stkArt = function (k, i) { var a = STK_ART[k] && STK_ART[k][i]; return a && window.stkChar ? window.stkChar(a) : ''; };
  U.stkTray = function () {
    var kids = TS.online && TS.online.isChild && TS.online.isChild();
    var cats = ['win', 'lose', 'cheer'].concat(kids ? [] : ['tease']), cur = U._stkCur || 'cheer';
    function body() {
      return U.chips('stkc', cats.map(function (k) { return [k, STR.stkCat[k]]; }), cur) + '<div id="stkTray" style="margin-top:10px">' +
        STR.stkCaps[cur].map(function (c, i) { return '<button class="s" data-i="' + i + '">' + U.stkArt(cur, i) + '<div>' + esc(c) + '</div></button>'; }).join('') + '</div>';
    }
    var inn = U.sheet(STR.stk, body(), function bind(root) {
      U.bindChips(root, function (g, v) { cur = U._stkCur = v; var r2 = U.sheet(STR.stk, body(), bind); });
      root.querySelector('#stkTray').onclick = function (e) { var b = e.target.closest('.s'); if (!b) return; U.closeSheet(); TS.online.sendSticker(cur, +b.getAttribute('data-i')); };
    });
    return inn;
  };
  U.stkPop = function (who, k, i) {
    var cap = STR.stkCaps[k] && STR.stkCaps[k][i]; if (!cap) return;
    var f = document.createElement('div'); f.className = 'stkpop np';
    f.innerHTML = '<div class="who">' + esc(who) + '</div>' + U.stkArt(k, i) + '<div class="cap">' + esc(cap) + '</div>';
    $('ui').appendChild(f); void f.offsetWidth; f.classList.add('go');
    setTimeout(function () { f.classList.remove('go'); setTimeout(function () { f.remove(); }, 400); }, 2400);
  };
})();


/* ==== src/js/sfx.js ==== */
/* ทอยเส้น · เสียง (TS.A) — ใช้ระบบเสียงเดิมของฮับ (core/audio.js · G.A · ค่าตั้ง mgb.snd) + เพิ่มเสียงสังเคราะห์ของฝาจีบในตาราง G.A.SFX
   (ไม่มีไฟล์เสียงดาวน์โหลด · ใส่ไฟล์จริงทีหลังได้ทาง G.A.FILES[key]) */
(function () {
  'use strict';
  var TS = window.TS = window.TS || {}, G = window.G;
  var nzb = null;
  function noise(c) { if (nzb) return nzb; var n = c.sampleRate, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return nzb = b; }
  function env(g, t, a, p, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, p), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function burst(c, t, dest, f, q, dur, peak, type) {
    var s = c.createBufferSource(); s.buffer = noise(c); var bp = c.createBiquadFilter(), g = c.createGain();
    bp.type = type || 'bandpass'; bp.frequency.value = f; bp.Q.value = q; env(g, t, 0.002, peak, dur);
    s.connect(bp); bp.connect(g); g.connect(dest); s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.05);
  }
  function ping(c, t, dest, f, dur, peak, type) { var o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); env(g, t, 0.002, peak, dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05); }
  var V = 1;   // ความดังตามความเร็ว (ตั้งก่อนเรียก)
  if (G && G.A) {
    var S = G.A.SFX;
    S.toss_throw = function (c, t, d) { burst(c, t, d, 900, 0.8, 0.22, 0.16 * V, 'bandpass'); };                       // ลมมือ
    S.toss_land = function (c, t, d) { burst(c, t, d, 520, 1.2, 0.07, 0.5 * V); burst(c, t, d, 2400, 2, 0.03, 0.22 * V); ping(c, t, d, 2900 + Math.random() * 500, 0.05, 0.05 * V, 'triangle'); };   // ฝาตกดิน (ตุ้บ + กรวด)
    S.toss_bounce = function (c, t, d) { burst(c, t, d, 1400, 2, 0.04, 0.3 * V); ping(c, t, d, 3400, 0.04, 0.05 * V, 'triangle'); };
    S.toss_slide = function (c, t, d) { var s = c.createBufferSource(); s.buffer = noise(c); var f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(700, t + 0.3); f.Q.value = 0.9;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.14 * V, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32); s.connect(f); f.connect(g); g.connect(d); s.start(t); s.stop(t + 0.36); };   // ไถลบนดิน
    S.toss_hit = function (c, t, d) { ping(c, t, d, 3150, 0.12, 0.22 * V, 'triangle'); ping(c, t, d, 4720, 0.08, 0.1 * V); burst(c, t, d, 5200, 3, 0.02, 0.18 * V); };   // ฝากระทบฝา (โลหะ)
    S.toss_stone = function (c, t, d) { burst(c, t, d, 2600, 3, 0.03, 0.35 * V); ping(c, t, d, 1900, 0.05, 0.1 * V, 'square'); };
    S.toss_roll = function (c, t, d) { for (var i = 0; i < 4; i++) ping(c, t + i * 0.07, d, 2600 - i * 200, 0.03, 0.05 * V, 'triangle'); };
    S.toss_star = function (c, t, d) { [880, 1175, 1568].forEach(function (f, i) { ping(c, t + i * 0.09, d, f, 0.35, 0.12, 'sine'); }); };
    S.toss_spark = function (c, t, d) { [1047, 1319, 1568, 2093].forEach(function (f, i) { ping(c, t + i * 0.07, d, f, 0.45, 0.12, 'sine'); ping(c, t + i * 0.07, d, f * 2, 0.2, 0.03, 'sine'); }); };
    // บรรยากาศเย็น: ลมเบา + จิ้งหรีดเป็นช่วง (เบากว่ากลางคืน) + นกกลับรังนานๆ ครั้ง
    G.A.AMB.amb_dusk = function (c, out) {
      var w = c.createBufferSource(); w.buffer = noise(c); w.loop = true; var wf = c.createBiquadFilter(), wg = c.createGain(); wf.type = 'lowpass'; wf.frequency.value = 480; wg.gain.value = 0.05; w.connect(wf); wf.connect(wg); wg.connect(out); w.start();
      var o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), h = c.createGain(), l2 = c.createOscillator(), l2g = c.createGain();
      o.frequency.value = 4400; g.gain.value = 0.006; l.frequency.value = 24; lg.gain.value = 0.006; l.connect(lg); lg.connect(g.gain); h.gain.value = 0.5; l2.frequency.value = 0.4; l2g.gain.value = 0.5; l2.connect(l2g); l2g.connect(h.gain);
      o.connect(g); g.connect(h); h.connect(out); o.start(); l.start(); l2.start();
      var dead = false, tm = null;
      function bird() { if (dead) return; var t = c.currentTime, f = 2200 + Math.random() * 700; for (var i = 0; i < 2; i++) { var oo = c.createOscillator(), gg = c.createGain(); oo.frequency.setValueAtTime(f, t + i * 0.16); oo.frequency.exponentialRampToValueAtTime(f * 0.8, t + i * 0.16 + 0.12); env(gg, t + i * 0.16, 0.01, 0.02, 0.12); oo.connect(gg); gg.connect(out); oo.start(t + i * 0.16); oo.stop(t + i * 0.16 + 0.15); } tm = setTimeout(bird, 6000 + Math.random() * 9000); }
      tm = setTimeout(bird, 2500);
      return function () { dead = true; clearTimeout(tm); try { w.stop(); o.stop(); l.stop(); l2.stop(); } catch (e) { } };
    };
  }
  var A = TS.A = {
    sfx: function (k, v) { if (!G || !G.A) return; V = v == null ? 1 : Math.max(0.15, Math.min(1, v)); try { G.A.sfx(k); } catch (e) { } },
    amb: function (on) { if (!G || !G.A) return; if (on) G.A.loop('amb', 'amb_dusk'); else G.A.stop('amb'); },
    // เหตุการณ์จากแกน → เสียง (ความดังตามความเร็ว)
    event: function (e) {
      var v = Math.min(1, (e.v || 0) / 4);
      if (e.type === 'land') A.sfx('toss_land', 0.35 + v);
      else if (e.type === 'bounce') A.sfx('toss_bounce', v + 0.2);
      else if (e.type === 'slide') A.sfx('toss_slide', v + 0.3);
      else if (e.type === 'hit') A.sfx('toss_hit', v + 0.3);
      else if (e.type === 'stone') A.sfx('toss_stone', v + 0.3);
      else if (e.type === 'roll') A.sfx('toss_roll', 0.7);
    }
  };
  // ปลดล็อกเสียงจากการแตะครั้งแรก (iOS/Android)
  var un = function () { try { G.A.unlock(); A.amb(true); } catch (e) { } window.removeEventListener('pointerdown', un, true); };
  window.addEventListener('pointerdown', un, true);
})();


/* ==== src/js/capskin.js ==== */
/* ทอยเส้น · เหรียญที่ใช้ (§20 แสดงไอเทมทันที) + ร้านเหรียญ (แบบร้านลูกแก้ว · ปิดไว้จนกว่า B8c เปิดเซิร์ฟเวอร์) + รางวัล (stub)
   ของ: t_coin = เหรียญเกลี้ยง ฟรี · t_z_<นักษัตร>_<c|r|e|l> = ตราปั๊ม 12 นักษัตร × 4 ระดับ (l = กาชาเท่านั้น) · มีผลแค่รูปลักษณ์ (น้ำหนัก/ฟิสิกส์เท่ากัน)
   1 จำในเครื่อง: localStorage 'toss.coin.v1' = {v:1, u:uid|null, c:id} — ภาพอย่างเดียว ไม่ใช่สิทธิ์
   2 แสดงทันที: เหรียญในมือ/ในลานใช้ค่าที่จำไว้ตั้งแต่เฟรมแรก   3 ข้อมูลจริงมา → ตรวจทุก 0.2 วิ แล้วสลับ "ในที่" · ใช้ไม่ได้ = คืนเหรียญเกลี้ยง
   4 เตรียมวัสดุล่วงหน้า (texture สร้างตอนเครื่องว่าง)   5 ผู้เล่นอื่น: rules ห้องปัจจุบันไม่มีช่องเหรียญ → เหรียญเกลี้ยง + วงสีที่นั่ง (B8c: เสนอ members/$uid/tc)
   แหล่งข้อมูลจริง = TS.capSkin.src() → Promise<{own:{id:1}, eq:id} | null> (B8c: getMe.tcoin) · ตอนนี้ปิด (TOSS_CFG.capSrv) */
(function () {
  'use strict';
  var TS = window.TS = window.TS || {}, KEY = 'toss.coin.v1', DEF = 't_coin';
  var CS = TS.capSkin = { cur: DEF, real: null, t0: 0 };
  // ราคาตามระดับ (หน่วย = เหรียญทอย · ชั่วคราว · B8c เป็นคนกำหนดจริงฝั่งเซิร์ฟเวอร์) · l = ไม่ขาย (กาชา)
  var PRICE_T = { c: 150, r: 450, e: 1200 };
  CS.price = function (id) { var sk = TS.Caps.SKINS[id]; return sk && sk.tier && PRICE_T[sk.tier] || 0; };
  function uid() { try { return (window.Net && Net.curUid && Net.curUid()) || null; } catch (e) { return null; } }
  CS.load = function () {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!o || o.v !== 1 || typeof o.c !== 'string' || !TS.Caps.SKINS[o.c]) return DEF;
      var u = uid(); if (o.u && u && o.u !== u) return DEF;     // บัญชีอื่นในเครื่องเดียวกัน
      return o.c;
    } catch (e) { return DEF; }
  };
  CS.save = function (c) { try { if (c === DEF) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify({ v: 1, u: uid(), c: c })); } catch (e) { } };
  CS.apply = function () {
    CS.cur = CS.load();
    // เลเวลบัญชี (getMe.lv ของเซิร์ฟเวอร์) — ใช้กับที่นั่งเราตอนเล่นกับบอทในเครื่องเท่านั้น · ออนไลน์ใช้ config.lvs ของห้อง
    TS.lvMine = TS.lvMine || 1;
    if (window.Net && Net.callFn && window.TOSS_CFG.fb !== 'off' && !window.__mock) setTimeout(function () { try { Net.callFn('getMe', {}).then(function (r) { if (r && typeof r.lv === 'number') TS.lvMine = Math.max(1, Math.min(30, r.lv | 0)); }, function () { }); } catch (e) { } }, 1500);
    setTimeout(function () { TS.Caps.prewarm([CS.cur]); }, 0);
    CS.poll();
  };
  CS.mine = function () { return CS.cur; };
  CS.set = function (c) {
    if (!TS.Caps.SKINS[c]) c = DEF;
    CS.cur = c; CS.save(c);
    var M = TS.match, me = M.me;
    if (M.players && M.players[me] && (M.mode === 'online' || M.players[me].human)) {
      M.players[me].skin = c;
      if (M.caps[me]) TS.Caps.reskin(M.caps[me], c);
      if (M.handCap && M.handCap.userData.pi === me) TS.Caps.reskin(M.handCap, c);
      if (M.inGame()) M.hud();
    }
  };
  CS.src = function () {
    if (window.__tossCapSrv) return Promise.resolve(window.__tossCapSrv());   // เทสต์ §20 ก/ข/ค
    if (!window.TOSS_CFG.capSrv || !window.Net || !Net.callFn) return Promise.resolve(null);
    return Net.callFn('getMe', {}).then(function (r) { return r && r.tcoin ? { own: r.tcoin.own || {}, eq: r.tcoin.eq || DEF } : null; }, function () { return null; });
  };
  CS.owns = function (id) { return id === DEF || !!(CS.real && CS.real.own && CS.real.own[id]); };
  CS.poll = function () {
    if (CS._p) return; CS._p = true; CS.t0 = performance.now();
    var pend = null;
    var tick = function () {
      if (!pend) pend = CS.src().then(function (d) { pend = null; if (d) { CS.real = d; var eq = d.eq; if (eq !== DEF && !(d.own && d.own[eq])) eq = DEF; if (!TS.Caps.SKINS[eq]) eq = DEF; CS.at = performance.now(); if (eq !== CS.cur) CS.set(eq); else CS.save(eq); } return d; }, function () { pend = null; });
      if (!CS.real && performance.now() - CS.t0 < 20000) setTimeout(tick, 200); else CS._p = false;
    };
    tick();
  };
  // ---------- ร้าน/เลือกเหรียญ (แบบร้านลูกแก้ว: ระดับ · ราคา · กาชา) ----------
  CS.tab = 'c';
  CS.shopSheet = function () {
    var U = TS.ui, STR = TS.STR, S = TS.Caps.SKINS, on = !!window.TOSS_CFG.shop, TI = TS.Stamps.TIERS;
    var card = function (id) {
      var sk = S[id], own = CS.owns(id), cur = id === CS.cur, sub = id === DEF ? STR.coinFree : own ? STR.coinOwn : sk.gacha ? STR.coinGacha : CS.price(id) + (on ? '' : ' · ' + STR.coinLocked);
      return '<button class="coinc' + (cur ? ' on' : '') + (own ? '' : ' lock') + '" data-id="' + id + '" aria-label="' + U.esc(sk.name) + '"><img alt="" src="' + TS.Caps.thumb(id, 72) + '"><b>' + U.esc(sk.name) + '</b><small>' + U.esc(sub) + '</small></button>';
    };
    var tabs = ['c', 'r', 'e', 'l'].map(function (t) { return '<button class="chip' + (CS.tab === t ? ' on' : '') + '" data-t="' + t + '">' + TI[t].name + '</button>'; }).join('');
    var ids = Object.keys(S).filter(function (id) { return S[id].tier === CS.tab; });
    var html = '<p class="note">' + STR.coinNote + (on ? '' : ' · ' + STR.shopSoon) + '</p>' +
      '<div class="coins">' + card(DEF) + '</div><div class="row tabs">' + tabs + '</div><p class="note">' + U.esc(TI[CS.tab].lbl) + '</p>' +
      '<div class="coins">' + ids.map(card).join('') + '</div>';
    U.sheet(STR.coinPick, html, function (root) {
      root.querySelector('.tabs').onclick = function (e) { var b = e.target.closest('[data-t]'); if (!b) return; CS.tab = b.getAttribute('data-t'); TS.A.sfx('sfx_tok'); CS.shopSheet(); };
      root.querySelectorAll('.coins').forEach(function (el) {
        el.onclick = function (e) {
          var b = e.target.closest('[data-id]'); if (!b) return; var id = b.getAttribute('data-id');
          if (CS.owns(id)) { CS.set(id); TS.A.sfx('sfx_tok'); CS.shopSheet(); return; }
          if (!on || S[id].gacha) { TS.A.sfx('sfx_deny'); TS.ui.toast(S[id].gacha ? STR.coinGacha : STR.shopSoon); return; }
          // B8c: ซื้อ/ใส่ผ่านเซิร์ฟเวอร์ (econ g='t' · id ตามแคตตาล็อก) แล้วข้อมูลจริงมาทาง CS.src → สลับในที่
        };
      });
    });
  };
  // ---------- รางวัลจบเกม (B8c · ปิดไว้) ----------
  TS.reward = {
    after: function (M) {
      if (!window.TOSS_CFG.reward || M.mode !== 'online' || !window.Net) return '';
      return '';   // B8c: แสดง TS.STR.reward(n) เมื่อ claimMatch ตอบกลับ
    }
  };
})();


/* ==== src/js/match.js ==== */
/* ทอยเส้น · ตัวคุมแมตช์ (TS.match) — เล่นกับบอท (ในเครื่อง) และออนไลน์ (ช็อตจากบันทึกห้อง · TS.online)
   ทุกผลมาจาก TOSS.sim ในเครื่อง · ภาพเล่นตาม path ของแกน (ไม่มีฟิสิกส์ฝั่งภาพ) · บอทคิดด้วย botPlan.stepMs ≤ 3 ms/เฟรม (ห้าม bot() บนเธรดหลัก) */
(function () {
  'use strict';
  var T, TS = window.TS = window.TS || {}, STR, U;
  var M = TS.match = { phase: 'boot', mode: 'local', st: null, players: [], me: 0, queue: [], caps: [], shown: 0, lv: 1 };
  var PREF_KEY = 'toss.v1';
  function pref(v) {
    if (v === undefined) { try { var o = JSON.parse(localStorage.getItem(PREF_KEY) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
    try { localStorage.setItem(PREF_KEY, JSON.stringify(v)); } catch (e) { }
  }
  M.pref = pref;
  M.avatar = function () { var b = ''; try { b = localStorage.getItem('marble.av.b') || ''; } catch (e) { } return /^(kla|keng|fang|oi)$/.test(b) ? b : 'kla'; };
  M.fp = function () { return TS.Cam.view !== 'high' && !!(TS.Hand && TS.Hand.ensure()); };   // มุมตาเรา + มือจับฝา (คำสั่งเจ้าของ 06:49)
  M.fpOff = function () { M.fpOn = false; if (TS.Hand) TS.Hand.hide(); };
  M.inGame = function () { return M.phase !== 'lobby' && M.phase !== 'boot' && M.phase !== 'over'; };
  var tmp, tmpQ, hand;
  // ---------- บูต ----------
  M.boot = function () {
    T = THREE; STR = TS.STR; U = TS.ui; tmp = new T.Vector3(); tmpQ = new T.Quaternion(); hand = new T.Vector3();
    U.init(); TS.Arm.bind(document.getElementById('gl'), document.getElementById('pad'));
    TS.Arm.onShot = M.onShot; TS.Arm.onAim = M.onAim; TS.Arm.onBegin = function () { U.hint(null); };
    var p = pref(); M.lv = p.lv == null ? 1 : p.lv; M.nb = p.nb || 1; M.dist = p.dist || 'mid'; TS.Cam.view = p.cam === 'high' ? 'high' : 'fp';
    // ลานหน้าเริ่ม (ลานของวันนี้)
    var d = new Date(), seed = (d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate()) >>> 0;
    M.st = TOSS.init(seed, { dist: TL.DIST[M.dist] || 4, np: 2 });
    M.setYard(M.st);
    var me = M.avatar(), others = TS.Kids.ALL.filter(function (k) { return k !== me; });
    TS.boot.prog(0.86, 'กำลังพาเด็กๆ มาที่ลาน');
    return TS.Kids.make(TS.W.scene, me).then(function (K) {
      M.meKid = K; M.kidSpots(); TS.capSkin.apply();
      TS.boot.done();
      if (TS.Hand) setTimeout(function () { if (M.phase === 'lobby') TS.Hand.ensure(); }, 1500);
      M.toLobby(true);
      // เพื่อนเด็กอีก 2 คน (สตรีมทีหลัง ไม่นับโหลดแรก)
      var q = Promise.resolve();
      others.slice(0, 3).forEach(function (n, i) { q = q.then(function () { return new Promise(function (r) { setTimeout(r, i ? 60 : 400); }); }).then(function () { return TS.Kids.make(TS.W.scene, n).then(function () { M.kidSpots(); }); }).catch(function () { }); });
      if (TS.online) TS.online.init();
      return K;
    });
  };
  M.setYard = function (st) { TS.yardState = st; TS.W.yard(st); TS.r.shadowMap.needsUpdate = true; };
  // ---------- ที่ยืนของเด็ก ----------
  var SPOTS = [[-1.9, -0.25], [2.85, -1.35], [-2.75, -1.25], [3.3, -2.4]];   // คนรอทอยยืนข้างเส้นยืน หันหาเส้นเป้า
  var LOBBY = [[-0.55, -1.25, 0.25], [0.6, -1.75, -0.7], [-1.3, -2.2, 0.75], [0.1, -2.7, -0.15]];   // หน้าเริ่ม: เด็กๆ ยืนคุยกันกลางลาน (หน้าหันหากล้อง)
  function faceYaw(x, z, tx, tz) { return Math.atan2(x - tx, z - tz); }
  M.kidSpots = function () {
    var dist = -TS.W.L.lineZ, list = TS.Kids.list, used = {};
    list.forEach(function (K) { K.thrower = false; });
    var thr = M.throwerKid();
    if (thr && M.inGame()) { thr.thrower = true; M.placeThrower(thr, M.bodyYaw || 0); used[thr.name] = 1; }
    var i = 0, lob = M.phase === 'lobby' || M.phase === 'boot';
    list.forEach(function (K) {
      if (used[K.name]) return;
      var s = lob ? LOBBY[i++ % LOBBY.length] : SPOTS[i++ % SPOTS.length];
      TS.Kids.place(K, s[0], s[1], lob ? faceYaw(s[0], s[1], 1.55, 2.1) + s[2] : faceYaw(s[0], s[1], 0, -dist * 0.6));
      K.root.visible = true; K.wind = 0; K.twist = 0; K.lean = 0; K.swing = 0;
    });
  };
  M.placeThrower = function (K, yaw) {
    var rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    TS.Kids.place(K, 0 - (0.165 * rx + 0.3 * fx), -0.25 - (0.165 * rz + 0.3 * fz), yaw);
    K.root.visible = !(M.fpOn && K.thrower && M.fpHideKid);   // ตาเรามุมตาเรา: ซ่อนตัวเด็กของเรา (เห็นแต่แขน)
  };
  M.kidOf = function (pi) { var P = M.players[pi]; return P ? TS.Kids.byName(P.kid) : null; };
  M.throwerKid = function () { if (!M.st || M.st.phase !== 'play' || !M.players.length) return null; var c = M.cur(); return c >= 0 ? M.kidOf(c) : null; };
  M.cur = function () { return M.st ? TOSS.current(M.st) : -1; };
  // ---------- หน้าเริ่ม ----------
  M.toLobby = function (first) {
    M.phase = 'lobby'; M.mode = 'local'; M.endLeave = ''; M.after = null; M.wait = null; M.plan = null; M.sent = false; M.quit = null; M.players = []; M.queue = []; M.clearCaps(); TS.Caps.clearMeasure(); TS.Caps.setAimDots(false);
    U.labels([]); U.card(null); U.next(null); U.score(null); U.round(null); U.timer(null); U.hint(null); U.power(false); TS.Arm.enable(false);
    U.inGameButtons(false); U.lobby(true); TS.Cam.target('lobby', null, first);
    if (M.handCap) M.handCap.visible = false;
    M.fpOff(); M.kidSpots();
    if (TS.online) TS.online.refreshBell();
    TS.A.amb(true);
  };
  M.lobbyAct = function (a) {
    if (a === 'bots') return M.setupSheet();
    if (a === 'friends') return TS.online ? TS.online.friendsSheet() : U.toast(STR.offline);
    if (a === 'shop') return TS.capSkin.shopSheet();
    if (a === 'back') return M.backToVillage();
  };
  M.backToVillage = function () {
    var ret = '';
    try { var q = new URLSearchParams(location.search); ret = q.get('ret') || ''; } catch (e) { }
    var url = window.TOSS_CFG.hub + '#ret=village';
    try { if (ret) { var u = new URL(ret, location.href); if (u.origin === location.origin) url = u.href.split('#')[0] + '#ret=village'; } } catch (e) { }   // กัน open redirect: โดเมนเดียวกันเท่านั้น
    M.leaving = url; location.href = url;
  };
  M.setupSheet = function () {
    var p = { nb: M.nb, lv: M.lv, dist: M.dist };
    U.sheet(STR.playBots,
      '<div class="sec">' + STR.nBots + '</div>' + U.chips('nb', [[1, '1 คน'], [2, '2 คน'], [3, '3 คน']], p.nb) +
      '<div class="sec">' + STR.level + '</div>' + U.chips('lv', [[0, STR.lvS[0] + ' <small>' + STR.lv[0] + '</small>'], [1, STR.lvS[1] + ' <small>' + STR.lv[1] + '</small>'], [2, STR.lvS[2] + ' <small>' + STR.lv[2] + '</small>']], p.lv) +
      '<div class="sec">' + STR.dist + '</div>' + U.chips('dist', [['near', STR.distL.near], ['mid', STR.distL.mid], ['far', STR.distL.far]], p.dist) +
      '<div class="acts"><button class="tk" data-go="1">' + STR.start + '</button></div>',
      function (root) {
        U.bindChips(root, function (g, v) { p[g] = g === 'dist' ? v : +v; });
        root.querySelector('[data-go]').onclick = function () {
          TS.A.sfx('sfx_tok'); M.nb = p.nb; M.lv = p.lv; M.dist = p.dist;
          var o = pref(); o.nb = M.nb; o.lv = M.lv; o.dist = M.dist; pref(o);
          U.closeSheet(); M.startLocal();
        };
      });
  };
  // ---------- เริ่มแมตช์ในเครื่อง ----------
  M.startLocal = function () {
    var me = M.avatar(), bots = TS.Kids.ALL.filter(function (k) { return k !== me; });
    var players = [{ name: STR.me, kid: me, human: true, skin: TS.capSkin.mine() }];
    for (var i = 0; i < M.nb; i++) players.push({ name: TS.Kids.NAMES[bots[i]], kid: bots[i], bot: true, lv: M.lv });
    var seed = (Math.random() * 4294967295) >>> 0;
    // เลเวลความนิ่ง: เรา = lv จาก getMe (ค่าเซิร์ฟเวอร์ · ไม่มี = 1) · บอท = TOSS.botLv(ระดับ) (API.md "เลเวลกับความนิ่ง")
    var lvs = players.map(function (p) { return p.bot ? TOSS.botLv(p.lv) : Math.max(1, Math.min(TOSS.LV_MAX || 30, TS.lvMine | 0 || 1)); });
    M.begin('local', players, 0, seed, { dist: TL.DIST[M.dist] || 4, np: players.length, rounds: 5, lvs: lvs });
  };
  M.begin = function (mode, players, me, seed, cfg, snapState) {
    M.mode = mode; M.me = me; M.players = players.map(function (p, i) { p.pi = i; p.css = TS.Caps.css(i, p.skin); p.out = false; return p; });
    M.st = snapState || TOSS.init(seed, cfg); M.queue = []; M.endLeave = ''; M.shown = 0; M.bodyYaw = 0; M.aimYaw = 0; M.over = null; M.lastRound = 0;
    M.setYard(M.st); M.makeCaps(); TS.Caps.clearMeasure(); U.labels([]); U.card(null); U.next(null);
    U.lobby(false); U.closeSheet(); U.inGameButtons(true, mode === 'online');
    TS.Arm.online = mode === 'online';
    // ตัวละครที่ยังไม่โหลด → โหลดตอนนี้ (ไม่มีตัว = ฝาบินจากจุดปล่อยตามเดิม)
    M.players.forEach(function (p) { if (!TS.Kids.byName(p.kid)) TS.Kids.make(TS.W.scene, p.kid).then(function () { M.kidSpots(); }).catch(function () { }); });
    M.phase = 'intro'; M.hud();
    if (snapState) M.poseRound();
    M.kidSpots();
    TS.Cam.target('watch', { kid: M.throwerKid(), yaw: 0 });
    M.wait = 0.7; M.after = M.beginTurn;
  };
  // ---------- ฝา ----------
  M.makeCaps = function () {
    M.clearCaps();
    for (var i = 0; i < M.players.length; i++) { var c = TS.Caps.make(i, M.players[i].skin); c.visible = false; TS.W.scene.add(c); M.caps[i] = c; }
    if (!M.handCap) { M.handCap = TS.Caps.make(0); M.handCap.visible = false; TS.W.scene.add(M.handCap); }
  };
  M.clearCaps = function () { M.caps.forEach(function (c) { if (c) { TS.W.scene.remove(c); c.material[0].dispose(); } }); M.caps = []; };
  M.poseRound = function () {   // วาดฝาที่นิ่งอยู่ในลาน (กลับเข้าห้อง/ข้ามแอนิเมชัน)
    M.caps.forEach(function (c) { if (c) c.visible = false; });
    TOSS.pose(M.st).forEach(function (o) { var c = M.caps[o.p]; if (!c || o.dead === 'skip') return; c.position.set(o.x, o.y, o.z); c.quaternion.set(o.qx, o.qy, o.qz, o.qw); c.visible = true; });
  };
  M.hud = function () {
    if (!M.players.length || !M.st) return;
    var S = TOSS.score(M.st);
    M.players.forEach(function (p, i) { p.out = !!(M.quit && M.quit[i]); });
    U.score(M.players, S, S.cur, M.mode === 'online' || M.players[M.me].human ? M.me : -1);
    U.round(S.phase === 'over' ? null : STR.round(Math.min(S.round, S.rounds), S.rounds, S.tb));
  };
  // ---------- ตา ----------
  M.beginTurn = function () {
    M.after = null; U.timer(null);
    if (M.queue.length) return M.playNext();
    if (M.st.phase === 'over') return M.showOver();
    if (M.endLeave && M.mode === 'online') return M.showOver(M.endLeave);   // เหลือผู้เล่นคนเดียว / บันทึกผิดปกติ (จากบันทึก · ทุกเครื่องเหมือนกัน)
    var c = M.cur(), P = M.players[c];
    M.hud(); M.bodyYaw = 0; M.aimYaw = 0;
    M.fpOff();
    var K = M.kidOf(c); M.kidSpots();
    if (K) { K.wind = 0; K.twist = 0; K.lean = 0; K.swing = 0; M.attachHand(K, c); }
    if (M.mode === 'online' && TS.online) TS.online.turnStart(c);
    TS.Hand.win = TOSS.winOf(M.st.cfg && M.st.cfg.lvs ? M.st.cfg.lvs[c] : 1);   // แสงบอกจังหวะกว้างตามเลเวลที่นั่งนี้
    if ((M.mode === 'local' && P.human) || (M.mode === 'online' && c === M.me && !M.sent)) {
      M.phase = 'aim';
      if (M.fp()) M.fpStart(K, c); else { if (TS.Hand) TS.Hand.ensure(); TS.Cam.target('aim', { kid: K, yaw: 0 }); }
      TS.Arm.enable(true, 0); U.power(true);
      var p = pref(); if (!p.seenAim) { U.hint(STR.hintAim); p.seenAim = 1; pref(p); }
      return;
    }
    TS.Arm.enable(false);
    TS.Cam.target('watch', { kid: K, yaw: 0 });
    if (M.mode === 'local' && P.bot) { M.phase = 'bot'; M.plan = TOSS.botPlan(M.st, P.lv); M.botWait = 0; return; }
    M.phase = 'wait';   // ออนไลน์: รอช็อตของคนอื่นจากห้อง
  };
  // มุมตาเรา: แขน 3D จับฝาจีบ (js/hand.js) · ตัวเด็กของเราซ่อน · กล้องตัดเข้าตาเด็ก (แบบเกมดีด)
  M.fpStart = function (K, pi) {
    M.fpOn = true; M.fpHideKid = true; TS.Hand.show(true); TS.Hand.place(M.bodyYaw || 0); TS.Hand.aim(M.bodyYaw || 0, false, 0, 1);
    if (K) K.root.visible = false;
    var h = M.handCap; if (h) { if (h.userData.pi !== pi) { h.userData.pi = pi; h.userData.skin = null; } TS.Caps.reskin(h, M.players[pi].skin || TS.Caps.DEF); if (h.parent !== TS.W.scene) TS.W.scene.add(h); h.visible = true; }
    TS.Cam.target('fp', null, true);
  };
  // แขนตัวเต็มตามเฟสโยก: ต้นแขน 20° + 75°·cos2πφ (องศาไปหน้า) → wind (ไปหลัง · ศอกพับ) / swing (ไปหน้า) ของ kids.js
  M.kidPhase = function (K, phi, dt) {
    var th = (20 + 75 * Math.cos(2 * Math.PI * phi)) * Math.PI / 180, sw = th > 0 ? th / 1.35 : 0, wd = th < 0 ? -th / 0.85 + 0.25 : 0.25 * (1 - Math.min(1, th / 0.6));
    if (dt) { var a = Math.min(1, dt * 16); K.swing += (sw - K.swing) * a; K.wind += (wd - K.wind) * a; } else { K.swing = sw; K.wind = wd; }
  };
  M.attachHand = function (K, pi) {
    var h = M.handCap; if (!h || !K || !K.bones.PropHand) { if (h) h.visible = false; return; }
    if (h.userData.pi !== pi) { h.userData.pi = pi; h.userData.skin = null; }
    TS.Caps.reskin(h, M.players[pi].skin || TS.Caps.DEF);
    if (h.parent !== TS.W.scene) TS.W.scene.add(h);
    h.userData.kid = K; h.visible = true; M.handFollow();
  };
  // ฝาในมือ: ตามตำแหน่งมือทุกเฟรม (อยู่ในอุ้งมือ หน้าฝาขึ้น เอียงตามลำตัว)
  var hq = null, hv = null;
  M.handFollow = function () {
    var h = M.handCap; if (!h || !h.visible) return;
    if (M.fpOn && TS.Hand.on) { if (TS.Hand.ph !== 'swing') TS.Hand.grip(h.position, h.quaternion); return; }   // ปล่อยแล้ว: ฝาค้างที่จุดหลุดจากนิ้ว (ออนไลน์รอผลจากห้อง)
    if (!h.userData.kid) return;
    var K = h.userData.kid; if (!hq) { hq = new T.Quaternion(); hv = new T.Vector3(); }
    TS.Kids.handPos(K, hv);
    var yaw = K.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    h.position.set(hv.x + fx * 0.025, hv.y - 0.03, hv.z + fz * 0.025);
    hq.setFromAxisAngle(tmp.set(Math.cos(yaw), 0, -Math.sin(yaw)), 0.55); h.quaternion.copy(hq);
  };
  M.onAim = function () {
    var A = TS.Arm; if (M.phase !== 'aim') return;
    M.aimYaw = A.yaw;
  };
  M.onShot = function (s) {
    if (M.phase !== 'aim') return;
    var c = M.cur(), dx = -Math.sin(s.yaw), dz = -Math.cos(s.yaw), pw = TOSS.power22(s.p);
    U.hint(null); TS.Caps.setAimDots(false);
    // จังหวะปล่อย rel = TOSS.relFromHold(เวลากดค้าง) (API.md "ท่าโยน") · มุมตาเรา: เหรียญหลุดจากนิ้วตอนนี้
    M.lastRel = M.fpOn && TS.Hand.on ? TS.Hand.release(M.bodyYaw) : TS.Hand.relNow();
    var q = TL.quant(dx, dz, pw, M.lastRel), sh = TL.shotOf(c, q);
    if (M.mode === 'online') { M.phase = 'sent'; M.sent = true; TS.online.fire(c, q); return; }
    var res = TOSS.sim(M.st, sh, { path: true });
    if (!res.ok) { M.beginTurn(); return; }
    M.queue.push({ pi: c, shot: sh, res: res, kind: 'shot', mine: true, p01: s.p });
    M.playNext();
  };
  // ออนไลน์: ผลอ่านบันทึกใหม่ → เข้าคิวเฉพาะช็อตที่ยังไม่แสดง (ผลตรงกันทุกบิต · path คำนวณใหม่จาก state ก่อนหน้า)
  M.feed = function (R, snap) {
    var steps = R.steps; M.quit = R.quit; M.endLeave = R.ended || '';
    if (snap) { M.st = R.state; M.shown = steps.length; M.queue = []; M.poseRound(); M.hud(); return; }
    var base = M.queue.length ? M.queue[M.queue.length - 1].res.state : M.st;
    for (var i = M.shown; i < steps.length; i++) {
      var s = steps[i];
      M.shown = i + 1;
      if (s.kind === 'quit' || s.kind === 'kick') { M.queue.push({ pi: s.pi, kind: s.kind, res: { state: base, events: [] } }); continue; }
      var res = TOSS.sim(base, s.shot, { path: true });
      if (!res.ok || res.hash !== s.res.hash) { console.warn('toss feed mismatch', i, res.err); M.st = R.state; M.queue = []; M.poseRound(); M.hud(); M.shown = steps.length; return M.beginTurn(); }
      M.queue.push({ pi: s.pi, shot: s.shot, res: res, kind: s.kind, mine: s.by === (TS.online && TS.online.uid()), virt: s.virt, p01: TOSS.power01(s.shot.power) });
      base = res.state;
    }
    if (M.phase === 'wait' || M.phase === 'sent' || (M.phase === 'aim' && (M.queue.length || M.endLeave))) { if (M.phase === 'aim') TS.Arm.enable(false); M.playNext(); }
  };
  M.playNext = function () {
    var s = M.queue.shift(); if (!s) return M.beginTurn();
    M.sent = false; TS.Arm.enable(false); U.power(false); U.timer(null);
    if (M.mode === 'online' && TS.online) TS.online.turnEnd();
    if (s.kind === 'quit' || s.kind === 'kick') {
      M.quit = M.quit || {}; M.quit[s.pi] = 1; U.toast(STR.left(M.players[s.pi].name)); M.hud();
      if (M.queue.length) return M.playNext();
      M.wait = 0.4; M.after = M.beginTurn; M.phase = 'settle'; return;
    }
    M.cur_ = s; M.phase = 'throw'; M.tThrow = 0;
    var K = M.kidOf(s.pi); M.thrK = K;
    var isSkip = s.res.events.some(function (e) { return e.type === 'skip'; });
    s.skip = isSkip;
    if (isSkip) {
      if (s.kind === 'skip' || s.kind === 'self-skip') U.toast(s.pi === M.me && M.mode === 'online' ? STR.timeout : STR.skipOf(M.players[s.pi].name));
      if (M.handCap) M.handCap.visible = false;
      M.tRel = 0; M.pathT = 0; s.res.path = null; return;
    }
    var yaw = Math.atan2(-s.shot.dx, -s.shot.dz);
    s.fp = !!(s.mine && M.fpOn && TS.Hand.on);   // ช็อตเราในมุมตาเรา: แขน 3D เหวี่ยง (ตัวเด็กซ่อน)
    if (!s.fp) M.fpOff();
    if (!s.mine) { M.bodyYaw = Math.max(-0.35, Math.min(0.35, yaw)) * 0.5 + yaw * 0.5; }
    if (K) { M.placeThrower(K, M.bodyYaw); K.twist = s.fp ? 0 : yaw - M.bodyYaw; K.swing = 0; if (!M.handCap.visible) M.attachHand(K, s.pi); }
    // ปล่อยมือ: ช็อตเรา = ทันที (ปล่อยนิ้วไปแล้ว) · คนอื่น/บอท = โยกแขนให้เห็นแล้วปล่อยที่เฟสของ rel (BEST_MS + rel × 0.6 ms · rel 1000 = ครึ่งรอบ)
    var SW = TOSS.SWING; M.windT = 0;
    M.tRel = s.mine ? 0 : Math.max(0.3, (SW.BEST_MS + (s.shot.rel || 0) * SW.T_MS / 2000) / 1000);
    if (s.fp && TS.Hand.ph !== 'swing') TS.Hand.release(M.bodyYaw);
    M.pathT = -1;
    M.evI = 0;
    if (!s.mine) TS.Cam.target('watch', { kid: K, yaw: M.bodyYaw });
  };
  // ---------- ต่อเฟรม ----------
  // อุ่นแกนฟิสิกส์ + ตารางแรงของบอททั้ง 3 ระยะตอนอยู่หน้าเริ่ม (≤ 1.5 ms/เฟรม) — JIT ครั้งแรกของ sim ช้า 3–7 ms/ครั้ง ไม่ให้ไปตกตอนบอทคิดในแมตช์ (ผลตรวจ L3)
  var warm = null;
  function warmTick() {
    if (warm === true) return;
    if (!warm) warm = [3, 4, 5].map(function (d) { return TOSS.init(97, { dist: d, np: 2 }); });
    var t0 = performance.now();
    while (warm.length && performance.now() - t0 < 1.5) { if (TOSS.botWarm(warm[0], 1)) warm.shift(); }
    if (!warm.length) warm = true;
  }
  TS.frame = function (dt, now) {
    TS.Caps.tickMeasure(now);
    if (M.phase === 'lobby') warmTick();
    if (M.after && M.wait != null) { M.wait -= dt; if (M.wait <= 0) { var f = M.after; M.after = null; M.wait = null; f(); } }
    var c = M.st && M.st.phase === 'play' ? M.cur() : -1, K;
    if (M.phase === 'aim') {
      // §18.4: เล็งเกิน ±20° จากลำตัว = หันทั้งตัว (นุ่มนวล) · ลำตัวบิดตามทิศ ≤ 20° · แขนง้างตามแรง
      var lim = 0.349, d = M.aimYaw - M.bodyYaw;
      if (Math.abs(d) > lim) M.bodyYaw += (d - Math.sign(d) * lim) * Math.min(1, dt * 6);
      K = M.kidOf(c);
      if (M.fpOn) {   // มุมตาเรา: ทั้งตัว + กล้องหันไปด้วยกัน (±45° ตาม §21) · แขนง้างตามแรงลาก
        M.bodyYaw += (M.aimYaw - M.bodyYaw) * Math.min(1, dt * 12);
        if (K) M.placeThrower(K, M.bodyYaw);
        TS.Hand.aim(M.bodyYaw, TS.Arm.active, TS.Arm.p, dt);   // กดค้าง = แขนโยกขึ้นลงเป็นจังหวะ (พับ/เหยียดศอก)
        TS.Cam.target('fp');
      } else {   // มุมสูง: ตัวเต็มโยกแขนตามจังหวะเดียวกัน
        var ph = TS.Hand.rhythm(TS.Arm.active, TS.Arm.p, dt);
        if (K) { M.placeThrower(K, M.bodyYaw); K.twist += ((M.aimYaw - M.bodyYaw) - K.twist) * Math.min(1, dt * 10); M.kidPhase(K, ph, dt); K.lean = K.wind * 0.3; }
      }
      U.beat(TS.Arm.active, TS.Hand.toNext, TS.Hand.glow);   // ตัวบอกจังหวะ (ไม่มีตัวเลข)
      if (!M.fpOn) TS.Cam.target('aim', { kid: K, yaw: M.bodyYaw });
      var showDots = TS.Arm.active && TS.Arm.p > 0.02;
      TS.Caps.setAimDots(showDots, 0, -0.25, -Math.sin(M.aimYaw), -Math.cos(M.aimYaw), Math.max(0.05, TS.Arm.p), TS.Cam.cam);
    } else if (M.phase === 'bot') {
      var tb = performance.now(), done = M.plan.stepMs(2.0, function () { return performance.now(); }); M.botMs = performance.now() - tb; M.botMsMax = Math.max(M.botMsMax || 0, M.botMs); if (!done || M.botMs > 0.05) { (M.botTimes = M.botTimes || []).push(M.botMs); if (M.botTimes.length > 4000) M.botTimes.shift(); }
      M.botWait += dt;   // เวลาคิดขั้นต่ำ 0.9 วิ (เวลาเกม · เป็นธรรมชาติ)
      if (done && M.botWait > 0.9) {
        var sh = M.plan.shot, q = TL.quant(sh.dx, sh.dz, sh.power, sh.rel), bs = TL.shotOf(c, q), res = TOSS.sim(M.st, bs, { path: true });
        M.queue.push({ pi: c, shot: bs, res: res, kind: 'shot', p01: TOSS.power01(bs.power) }); M.plan = null; M.playNext();
      }
    } else if (M.phase === 'throw') M.throwFrame(dt);
    if (M.mode === 'online' && TS.online && (M.phase === 'aim' || M.phase === 'wait' || M.phase === 'sent')) TS.online.waitTick();
    if (M.phase !== 'aim') U.beat(false);
    if (TS.Hand && TS.Hand.on) TS.Hand.frame(dt);   // ส่งแขนหลังปล่อย (ออนไลน์เริ่มตั้งแต่ปล่อยนิ้ว ไม่รอผลจากห้อง)
    M.handFollow();
    if (TS.Hand && TS.Hand.ok) TS.Hand.glowAt(M.handCap ? M.handCap.position : null, M.phase === 'aim' && TS.Arm.active && !!M.handCap && M.handCap.visible);   // วงแสงจังหวะดีที่ฝา
    TS.Caps.syncShadows(M.caps, M.st);
  };
  M.throwFrame = function (dt) {
    var s = M.cur_, K = M.thrK;
    M.tThrow += dt;
    if (s.skip) { M.tThrow = 99; return M.landed(); }
    var t = M.tThrow;
    if (!s.fp && K) {   // ตัวเต็ม (คนอื่น/บอท/มุมสูง): แขนโยกตามเฟสของแกนเหมือนแขนตาเรา แล้วปล่อยที่เฟสของ rel ช็อตนั้น → ส่งแขนขึ้นไปหน้า
      if (t < M.tRel) { M.kidPhase(K, TOSS.armPhase(Math.round(t * 1000))); K.lean = 0.12; }
      else { var k3 = Math.min(1, (t - M.tRel) / 0.3); K.wind *= 1 - k3; K.swing += (1.25 - K.swing) * Math.min(1, dt * 12); if (t - M.tRel > 0.7) K.swing = Math.max(0, K.swing - dt * 2.2); K.lean *= 0.9; K.twist *= 0.95; }
    }
    if (s.fp && M.pathT > 0.3) TS.Hand.fade = true;
    if (s.fp && K) { K.root.visible = M.pathT > 0.3; if (M.pathT > 0.3) { M.fpHideKid = false; K.swing = 1.2; K.twist = 0; } }
    if (t < M.tRel) return;
    if (M.pathT < 0) { M.pathT = 0; TS.Caps.trailReset(TS.Caps.trailStyle(M.players[s.pi] && M.players[s.pi].skin)); if (s.fp) { hand.copy(M.handCap.position); M.relHand = [hand.x, hand.y, hand.z]; } else if (K) { K._thrown = false; hand.copy(TS.Kids.handPos(K)); } else hand.set(0, 0.45, -0.25); if (M.handCap) M.handCap.visible = false; TS.A.sfx('toss_throw', s.p01); }
    M.pathT += dt;
    var P = s.res.path, o = TOSS.pathAt(P, Math.min(M.pathT, P.dur)), ps = P.ps;
    var blend = Math.max(0, 1 - M.pathT / (s.fp ? 0.3 : 0.16));   // มุมตาเรา: ฝาออกจากปลายนิ้ว (ระดับสายตา) ค่อยเข้าเส้นทางแกน
    for (var i = 0; i < ps.length; i++) {
      var cap = M.caps[ps[i]]; if (!cap) continue;
      cap.visible = true;
      cap.position.set(o[i * 7], o[i * 7 + 1], o[i * 7 + 2]); cap.quaternion.set(o[i * 7 + 3], o[i * 7 + 4], o[i * 7 + 5], o[i * 7 + 6]);
      if (ps[i] === s.pi && blend > 0) { cap.position.x += (hand.x - 0) * blend * blend; cap.position.y += (hand.y - 0.45) * blend * blend; cap.position.z += (hand.z + 0.25) * blend * blend; }
    }
    // เสียงตามเหตุการณ์
    var ev = s.res.events;
    while (M.evI < ev.length && ev[M.evI].t <= M.pathT) { TS.A.event(ev[M.evI]); M.evI++; }
    // รอยบิน + กล้องตามฝา
    var mine = M.caps[s.pi];
    if (mine) TS.Caps.trailTick(dt, mine.position, mine.position.y > TS.groundY(mine.position.x, mine.position.z) + 0.03, TS.Cam.cam);
    if (mine && mine.visible) { if (s.fp && M.pathT < 0.3) TS.Cam.target('fp'); else TS.Cam.target('follow', { cap: mine.position, yaw: M.bodyYaw }); }   // ตาเรา: ค้างมุมตาให้เห็นฝาหลุดจากนิ้ว ~0.3 วิ แล้วแพนตามฝา (แบบเกมดีด)
    if (M.pathT >= P.dur + 0.05) M.landed();
  };
  M.landed = function () {
    var s = M.cur_; M.phase = 'settle'; M.fpOff(); setTimeout(function () { TS.Caps.trailReset(); }, 400);
    M.st = s.res.state;
    if (s.res.roundEnd) { M.wait = s.skip ? 0.3 : 0.55; M.after = function () { M.measure(s.res); }; return; }
    M.hud();
    M.wait = s.skip ? 0.5 : 0.75; M.after = M.beginTurn;
  };
  // ---------- วัดผลตา ----------
  M.measure = function (res) {
    M.phase = 'measure';
    var re = res.roundEnd, lineZ = TS.W.L.lineZ, rank = re.rank || [];
    var alive = rank.filter(function (e) { return !e.dead; });
    // กล้องวัดผล: ซูมคู่ที่แข่งกัน (2 อันดับแรก + ฝาที่ใกล้เส้น ≤ 35 ซม.) — ฝาไกลยังมีป้ายเมื่ออยู่ในจอ
    var near = alive.filter(function (e, k) { return k < 2 || Math.abs(e.z - lineZ) < 0.35; });
    var src = near.length ? near : alive, cx = 0, span = 0.16;
    src.forEach(function (e) { cx += e.x; }); cx = src.length ? cx / src.length : 0;
    var sx = 0.14, sz = 0.14;
    src.forEach(function (e) { sx = Math.max(sx, Math.abs(e.x - cx) + 0.1); sz = Math.max(sz, Math.abs(e.z - lineZ) + 0.12); });
    span = Math.min(Math.max(sx, sz), 1.1); sx = Math.min(sx, 1.2); sz = Math.min(sz, 1.1);
    TS.Cam.target('measure', { meas: { cx: cx, cz: lineZ, span: span, sx: sx, sz: sz } });
    TS.Caps.measure(TS.W.scene, rank, lineZ);
    // ป้ายระยะ: อันดับ 1–2 ปัดซม.แล้วเท่ากัน → แสดง มม.
    var a = alive[0], b = alive[1], mm = a && b && !a.on && !b.on && Math.round(a.d * 100) === Math.round(b.d * 100);
    var labels = [];
    rank.forEach(function (e) {
      if (e.dead === 'skip') return;
      var txt = e.dead === 'out' ? STR.out : e.dead === 'over' ? STR.over : e.on ? STR.onLine : (mm && e.rank <= 2 ? (Math.max(1, Math.round(e.d * 1000)) + ' มม.') : STR.cm(e.d));
      labels.push({ x: e.x, y: 0.01, z: e.z, text: (M.players[e.p].name === STR.me ? '' : '') + txt, cls: (e.on ? 'on ' : '') + (e.rank === 1 && re.star >= 0 ? 'win ' : '') + (e.dead ? 'dead' : ''), ox: 0, oy: -26 });
    });
    U.labels(labels);
    var name = function (p) { return p === M.me && M.players[p].human !== false && (M.mode === 'online' || M.players[p].human) ? 'เรา' : M.players[p].name; };
    var h = re.star >= 0 ? STR.win1(name(re.star), rank[0] && rank[0].on) : re.tie ? STR.tie : STR.none;
    var S = TOSS.score(M.st), sub = (re.tb ? 'ตาตัดสิน ' + re.tb : 'ตา ' + re.r + '/' + S.rounds) + (M.st.phase === 'play' ? ' · ' + STR.nextFirst(name(TOSS.current(M.st))) : '');
    U.card(h, sub); M.hud();
    TS.A.sfx(re.star >= 0 ? (rank[0] && rank[0].on ? 'toss_spark' : 'toss_star') : 'sfx_tok');
    // ท่าเด็ก: ได้ดาว = ดีใจครั้งเดียว · คนที่ใกล้รองลงมา = เกาหัวครั้งเดียว
    if (re.star >= 0) { var Kw = M.kidOf(re.star); if (Kw) Kw.playOnce('Cheer', 0, 1); }
    var r2 = alive.filter(function (e) { return e.p !== re.star; })[0]; if (r2) { var Kl = M.kidOf(r2.p); if (Kl && Kl !== M.kidOf(re.star)) Kl.playOnce('Scratch_Head', 0.2, 1); }
    if (M.handCap) M.handCap.visible = false;
    var go = function () {
      if (M.phase !== 'measure') return;
      U.labels([]); U.card(null); U.next(null); TS.Caps.clearMeasure();
      M.caps.forEach(function (c) { if (c) c.visible = false; });   // เก็บฝาขึ้น เริ่มตาใหม่
      if (M.st.phase === 'over') return M.showOver();
      var ev = res.events.filter(function (e) { return e.type === 'tiebreak'; })[0]; if (ev) U.toast(STR.tbStart);
      M.phase = 'settle'; M.wait = 0.15; M.after = M.beginTurn;
    };
    U.next(M.st.phase === 'over' ? 'ดูผล' : STR.next, go);
    if (M.mode === 'online') { M.wait = 5.5; M.after = go; }
  };
  // ---------- จบแมตช์ ----------
  M.showOver = function (why) {
    if (M.phase === 'over') return;
    M.phase = 'over'; M.fpOff(); TS.Arm.enable(false); U.power(false); U.timer(null); U.hint(null);
    var S = TOSS.score(M.st), W = M.st.winners || [];
    TS.Cam.target('over'); M.hud(); U.inGameButtons(false);
    M.players.forEach(function (p, i) { var K = M.kidOf(i); if (K && W.indexOf(i) >= 0 && !M.st.draw) K.playOnce('Cheer', 0, 1); });
    var order = M.players.map(function (p, i) { return i; }).sort(function (a, b) { return (S.stars[b] - S.stars[a]) || (S.sparks[b] - S.sparks[a]) || a - b; });
    var title = why === 'leave' ? STR.allLeft : why === 'abort' ? STR.abort : M.st.draw ? STR.draw : W.length ? STR.wins(W.map(function (w) { return w === M.me && (M.mode === 'online' || M.players[w].human) ? 'เรา' : M.players[w].name; }).join(' ')) : STR.draw;
    var rows = order.map(function (i, k) {
      var p = M.players[i], win = W.indexOf(i) >= 0 && !M.st.draw;
      return '<div class="rr' + (win ? ' win' : '') + '"><span class="k">' + (k + 1) + '</span><span class="d" style="width:14px;height:14px;border-radius:50%;background:' + p.css + ';border:2px solid #fff6d8"></span><span class="n">' + U.esc(i === M.me && (M.mode === 'online' || p.human) ? STR.me : p.name) + '</span>' + U.IC.star + ' ' + S.stars[i] + (S.sparks[i] ? ' <small style="opacity:.75">· ทับเส้น ' + S.sparks[i] + '</small>' : '') +
        (M.mode === 'online' && i !== M.me && p.uid ? '<button class="mini" data-rep="' + U.esc(p.uid) + '" data-nm="' + U.esc(p.name) + '" aria-label="รายงาน / บล็อก">รายงาน</button>' : '') + '</div>';
    }).join('');
    var rew = TS.reward ? TS.reward.after(M) : '';
    M.overRes = { title: title, winners: W.slice(), stars: S.stars.slice(), why: why || '' };
    var html = '<div id="over"><div class="res">' + rows + '</div>' + (rew ? '<div class="rew">' + rew + '</div>' : '') +
      '<div class="acts"><button class="tk" data-a="again">' + (M.mode === 'online' ? STR.toLobby : STR.again) + '</button>' + (M.mode === 'online' ? '' : '<button class="tk wood" data-a="lobby">' + STR.toLobby + '</button>') + '</div></div>';
    TS.A.sfx('toss_star');
    setTimeout(function () {
      U.sheet(title, html, function (root) {
        root.querySelector('.res').onclick = function (e) { var r = e.target.closest('[data-rep]'); if (r && TS.online) TS.online.report(r.getAttribute('data-rep'), r.getAttribute('data-nm')); };
        root.querySelector('.acts').onclick = function (e) {
          var b = e.target.closest('[data-a]'); if (!b) return; TS.A.sfx('sfx_tok');
          var a = b.getAttribute('data-a'); U.onSheetClose = null; U.closeSheet();
          if (M.mode === 'online') { TS.online.leaveRoom(true); return M.toLobby(); }
          if (a === 'again') M.startLocal(); else M.toLobby();
        };
      });
      U.onSheetClose = function () { if (M.phase === 'over') { if (M.mode === 'online') TS.online.leaveRoom(true); M.toLobby(); } };
    }, 900);
    if (M.mode === 'online' && TS.online) TS.online.matchOver(M.st, why);
  };
  // ---------- เมนู / มุมกล้อง ----------
  M.toggleCam = function () {
    TS.Cam.view = TS.Cam.view === 'high' ? 'fp' : 'high';
    var p = pref(); p.cam = TS.Cam.view; pref(p);
    if (M.phase !== 'aim') return;
    var K = M.kidOf(M.cur());
    if (M.fp()) { M.fpStart(K, M.cur()); return; }
    M.fpOff(); if (K) { K.root.visible = true; M.attachHand(K, M.cur()); }
    TS.Cam.target('aim', { kid: K, yaw: M.bodyYaw });
  };
  M.menu = function () {
    var snd = G.S.snd(), q = window.MGB_RES ? MGB_RES.quality() : 'auto';
    U.sheet(STR.menu,
      '<div class="sec">' + STR.sound + '</div>' + U.chips('snd', [['all', 'เปิด'], ['amb', 'เฉพาะเสียงฉาก'], ['off', 'ปิด']], snd) +
      '<div class="sec">' + STR.quality + '</div>' + U.chips('q', [['auto', 'อัตโนมัติ'], ['high', 'สูง'], ['mid', 'กลาง'], ['low', 'ประหยัด']], q) +
      '<div class="acts"><button class="tk wood" data-a="leave">' + STR.leave + '</button></div>',
      function (root) {
        U.bindChips(root, function (g, v) { if (g === 'snd') { G.S.snd(v); G.A.apply(); } if (g === 'q' && window.MGB_RES) MGB_RES.setQuality(v); });
        root.querySelector('[data-a=leave]').onclick = function () { M.confirmLeave(); };
      });
  };
  M.confirmLeave = function () {
    U.sheet(STR.leaveQ, (M.mode === 'online' ? '<p class="note">' + STR.leaveOnline + '</p>' : '') +
      '<div class="acts"><button class="tk" data-a="stay">' + STR.stay + '</button><button class="tk wood" data-a="go">' + STR.leave + '</button></div>',
      function (root) {
        root.querySelector('.acts').onclick = function (e) {
          var b = e.target.closest('[data-a]'); if (!b) return; U.closeSheet();
          if (b.getAttribute('data-a') !== 'go') return;
          if (M.mode === 'online' && TS.online) TS.online.quit();
          M.toLobby();
        };
      });
  };
})();


/* ==== src/js/online.js ==== */
/* ทอยเส้น · ออนไลน์ 2–4 คน (TS.online) — ใช้ระบบห้อง/เชิญ/เพื่อน/present/สติกเกอร์ของเกมดีด (Net + net_guard จาก gen/net_toss.js)
   ห้อง: rooms/<push-key>-t2-p99 · config {stage 1–9, theme:'toss', dist near|mid|far, tod:'day', maxPlayers:4} (rules v528 ไม่ต้องแก้)
   ช็อต: rooms/$rid/shots {by,pi,dx,dz,power,ts} · ผลคำนวณในเครื่องจากบันทึกทั้งหมด (toss_log.js) · post = ตรวจ desync เท่านั้น
   ออกกลางเกม: ช็อต "ออก" (0,+1,0) แล้วออกห้อง · หลุด/ปิดแอป → present:false · กลับเข้าห้อง = replay บันทึกแล้ววาดด้วย pose
   ข้ามตา: เจ้าของตาครบ 20 วิ = ข้ามตาเอง · คนอื่นค้างเกิน 45 วิ (เวลาเซิร์ฟเวอร์) = ข้ามแทน · หลุดเกิน 15 วิ + ถึงตา = ตัดออก (ตาต่อไปข้ามอัตโนมัติ) */
(function () {
  'use strict';
  var TS = window.TS = window.TS || {}, STR, U, M;
  var O = TS.online = { ready: false, inv: {}, rid: null, room: null, ctx: null, R: null, posted: {}, turn: null, off: {}, stkT: 0 };
  var TURN_SEC = 20, SKIP_PAD = 3000, LEAVE_GRACE = 15000, REJOIN_KEY = 'toss.room', TTL = 2 * 3600 * 1000;
  function N() { return window.Net; }
  O.uid = function () { return N() && N().uid; };
  O.isChild = function () { try { return N().isChild(); } catch (e) { return true; } };
  function name() { try { return localStorage.getItem('marble.online.name') || ''; } catch (e) { return ''; } }
  function log(m) { try { N()._log('toss ' + m); } catch (e) { } (O.logs = O.logs || []).push(m); }
  // ---------- เชื่อมต่อ (เบื้องหลัง · ไม่บล็อกการเล่นกับบอท) ----------
  O.init = function () {
    STR = TS.STR; U = TS.ui; M = TS.match;
    if (window.TOSS_CFG.fb === 'off' || !N()) return;
    if (window.__mock) { var n0 = N(); n0._loadScript = n0._loadSeq = n0._loadSDK = function () { return Promise.resolve(); }; }   // เทสต์ (mockfb) เท่านั้น: ไม่โหลด SDK จริง
    if (!name()) { O.noName = true; return; }
    O.connect().then(function () { O.rejoinCheck(); }).catch(function (e) { log('connect ' + (e && e.message)); });
  };
  O.connect = function () {
    if (O._cp) return O._cp;
    var n = N();
    return O._cp = n.online().then(function () {
      n.setupPresence();
      if (!n.name) return n.registerName(name());
    }).then(function (r) {
      if (r && r.ok === false) throw new Error('name');
      n.setStatus('online'); O.ready = true;
      n.watchInvites(function (id, inv) {
        if (!inv || inv.status !== 'pending') return;
        if (n.isBlocked(inv.fromUid)) { try { n.declineInvite(id); } catch (e) { } return; }   // ผลตรวจ L1: คนที่เราบล็อก → ปฏิเสธเงียบ (แบบ safety.html ของเกมดีด)
        O.inv[id] = inv; O.refreshBell();
        if (!M.inGame()) U.toast(STR.from(inv.fromName));
      });
      return true;
    }).catch(function (e) { O._cp = null; throw e; });
  };
  O.refreshBell = function () { if (U) U.bell(Object.keys(O.inv).length); };
  // ---------- เพื่อน + สร้างห้อง ----------
  O.friendsSheet = function () {
    if (O.noName) { U.toast(STR.needName, 4000); return; }
    var picked = [], dist = M.dist || 'mid', list = null, err = '';
    function body() {
      var rows = list == null ? '<p class="note">' + (err || STR.connecting) + '</p>' : !list.length ? '<p class="note">' + STR.noFriends + '</p>' :
        list.map(function (f) {
          var on = picked.some(function (p) { return p.uid === f.uid; }), busy = f.st === 'ingame';
          return '<div class="fr"><span class="dot ' + (f.st || '') + '"></span><span class="n">' + U.esc(f.name) + '</span><button class="mini' + (on ? ' on' : '') + '" data-u="' + U.esc(f.uid) + '"' + (busy && !on ? ' disabled' : '') + '>' + (on ? STR.invited : busy ? STR.ingame : STR.invite) + '</button></div>';
        }).join('');
      return '<div class="sec">' + STR.friends + '</div>' + rows +
        '<div class="sec">' + STR.dist + '</div>' + U.chips('dist', [['near', STR.distL.near], ['mid', STR.distL.mid], ['far', STR.distL.far]], dist) +
        '<div class="acts"><button class="tk" data-go="1"' + (picked.length ? '' : ' disabled') + '>' + STR.makeRoom + '</button></div>';
    }
    function draw() {
      U.sheet(STR.playFriends, body(), function (root) {
        U.bindChips(root, function (g, v) { dist = v; });
        root.addEventListener('click', function (e) {
          var b = e.target.closest('[data-u]');
          if (b) {
            var u = b.getAttribute('data-u'), f = list.filter(function (x) { return x.uid === u; })[0], i = picked.findIndex(function (p) { return p.uid === u; });
            if (i >= 0) picked.splice(i, 1); else if (picked.length < 3 && f) picked.push({ uid: f.uid, name: f.name });
            TS.A.sfx('sfx_tok'); draw(); return;
          }
          if (e.target.closest('[data-go]')) { TS.A.sfx('sfx_tok'); O.create(picked, dist); }
        });
      });
    }
    draw();
    O.connect().then(function () { return N().callFn('social', { op: 'list' }); }).then(function (r) {
      list = ((r && r.friends) || []).filter(function (f) { return f && f.uid && f.name && !N().isBlocked(f.uid); });
      if (U.sheetOpen === STR.playFriends) draw();
    }).catch(function (e) { err = STR.offline; list = null; log('friends ' + (e && (e.code || e.message))); if (U.sheetOpen === STR.playFriends) draw(); });
  };
  O.create = function (invitees, dist) {
    var cfg = { stage: 1 + Math.floor(Math.random() * 9), theme: 'toss', dist: dist, tod: 'day', maxPlayers: 4 };
    return N().createRoom(invitees.slice(0, 3), cfg).then(function (rid) { O.enter(rid, true); return rid; })
      .catch(function (e) { U.toast('สร้างห้องไม่สำเร็จ — ลองใหม่'); log('create ' + (e && (e.code || e.message))); });
  };
  // ---------- คำเชิญ ----------
  O.invitesSheet = function () {
    var ids = Object.keys(O.inv);
    U.sheet(STR.invites, ids.length ? ids.map(function (id) { var v = O.inv[id]; return '<div class="fr"><span class="n">' + U.esc(STR.from(v.fromName)) + '</span><button class="mini on" data-ok="' + id + '">' + STR.accept + '</button><button class="mini" data-no="' + id + '">' + STR.decline + '</button></div>'; }).join('') : '<p class="note">—</p>',
      function (root) {
        root.addEventListener('click', function (e) {
          var a = e.target.closest('[data-ok]'), d = e.target.closest('[data-no]');
          if (a) O.accept(a.getAttribute('data-ok')); else if (d) O.decline(d.getAttribute('data-no'));
        });
      });
  };
  O.accept = function (id) {
    var inv = O.inv[id]; if (!inv) return;
    if (!N().physRoomOk(inv.roomId)) { U.toast(N().physRoomMsg(inv.roomId, inv.fromName), 6000); O.decline(id); return; }
    N().acceptInvite(id, inv).then(function (rid) { delete O.inv[id]; O.refreshBell(); U.closeSheet(); O.enter(rid, false); })
      .catch(function (e) {
        var c = e && e.code;
        if (c === 'STARTED' || c === 'GONE') { U.toast(c === 'STARTED' ? 'เกมนี้เริ่มไปแล้ว' : 'ห้องนี้ปิดไปแล้ว'); O.decline(id); return; }
        U.toast('เข้าห้องไม่ได้ — ลองใหม่'); log('accept ' + (e && (e.code || e.message)));
      });
  };
  O.decline = function (id) { try { N().declineInvite(id); } catch (e) { } delete O.inv[id]; O.refreshBell(); if (U.sheetOpen === STR.invites) O.invitesSheet(); };
  // ---------- ห้อง ----------
  O.enter = function (rid, host) {
    var n = N();
    if (!n.physRoomOk(rid)) { U.toast(n.physRoomMsg(rid, ''), 6000); return; }
    O.rid = rid; O.host = host; O.room = null; O.started = false; O.posted = {}; O.off = {}; O.ctx = null; O.R = null; O.desync = false; O.fin = false;
    n.roomId = rid; n.markPresentInRoom(rid); n.setStatus('ingame');
    try { localStorage.setItem(REJOIN_KEY, JSON.stringify({ r: rid, t: Date.now(), u: n.uid })); } catch (e) { }
    n.watchRoom(rid, function (room) {
      if (O.rid !== rid) return;
      if (!room) { U.toast('ห้องถูกปิดแล้ว'); O.leaveRoom(true); if (M.inGame()) M.toLobby(); else U.closeSheet(); return; }
      O.room = room;
      var mm = room.members && room.members[n.uid];
      if (mm && mm.joined === true && mm.present === false && n.connected !== false && Date.now() - (n._presT || 0) > 2000) n.markPresentInRoom(rid);   // socket เก่าเขียนทับ (เกมดีด V-01)
      if (room.status === 'playing' && !O.started) { O.started = true; O.begin(room); return; }
      if (!O.started) { if (U.sheetOpen !== 'รายงาน / บล็อก') O.roomSheet(room); }   // R2-5: ไม่วาดทับแผ่นรายงาน (วาดใหม่ตอนปิดแผ่น)
      else O.members(room.members || {});
    });
  };
  O.roomSheet = function (room) {
    var n = N(), mem = room.members || {}, uids = Object.keys(mem).sort(), joined = uids.filter(function (u) { return mem[u].joined; }).length;
    var rows = uids.map(function (u) { var m = mem[u]; return '<div class="fr"><span class="dot ' + (m.joined ? 'online' : '') + '"></span><span class="n">' + U.esc(u === n.uid ? STR.me + ' (' + m.name + ')' : m.name) + '</span><small>' + (m.host ? STR.host : m.joined ? STR.ready : STR.waiting) + '</small>' +
      (u !== n.uid ? '<button class="mini" data-rep="' + U.esc(u) + '" data-nm="' + U.esc(m.name) + '" aria-label="รายงาน / บล็อก">รายงาน</button>' : '') + '</div>'; }).join('');
    var act = O.host ? '<button class="tk" data-a="start"' + (joined >= 2 ? '' : ' disabled') + '>' + STR.startGame + '</button>' : '<p class="note">' + STR.waitHost + '</p>';
    U.sheet(STR.room, '<div class="sec">' + (TS.STR.distL[(room.config || {}).dist] || '') + '</div>' + rows + '<div class="acts">' + act + '<button class="tk wood" data-a="out">' + STR.leave + '</button></div>', function (root) {
      root.addEventListener('click', function (e) { var r = e.target.closest('[data-rep]'); if (r) O.report(r.getAttribute('data-rep'), r.getAttribute('data-nm')); });
      root.querySelector('.acts').onclick = function (e) {
        var b = e.target.closest('[data-a]'); if (!b) return; TS.A.sfx('sfx_tok');
        if (b.getAttribute('data-a') === 'start') O.start(); else { U.onSheetClose = null; U.closeSheet(); O.leaveRoom(true); }
      };
    });
    U.onSheetClose = function () { if (O.rid && !O.started) O.leaveRoom(true); };
  };
  O.start = function () {
    var n = N(), rid = O.rid; if (!O.host || !rid) return;
    if (O.room && O.room.status === 'playing') return;
    n.db.ref('rooms/' + rid + '/members').once('value').then(function (s) {
      var m = s.val() || {}, j = Object.keys(m).filter(function (u) { return m[u] && m[u].joined; }).length;
      if (j < 2) { U.toast('ผู้เล่นไม่พอ'); return; }
      return n.startRoom(rid, n.now() + 3000);
    }).catch(function (e) { U.toast('เริ่มไม่สำเร็จ'); log('start ' + (e && (e.code || e.message))); });
  };
  // ---------- เริ่มแมตช์ (ทุกเครื่องได้ seed/ลำดับ/ผู้เล่นเดียวกันจากข้อมูลห้อง) ----------
  O.begin = function (room) {
    // ผลตรวจ H3: รายชื่อผู้เล่นตรึงตอนเริ่มแมตช์ (เก็บใน toss.room) · กลับเข้าห้องใช้รายชื่อที่ตรึงไว้ ไม่อ่าน joined ใหม่ (สมาชิกแก้ joined หลังเริ่มได้)
    var n = N(), mem = room.members || {}, pin = O.pinUids && O.pinUids.rid === O.rid && O.pinUids.u.indexOf(n.uid) >= 0 ? O.pinUids.u : null;
    var roster = pin ? pin.map(function (u) { return { uid: u, name: String((mem[u] && mem[u].name) || 'ผู้เล่น').slice(0, 16) }; }) : TL.roster(mem);
    var me = roster.map(function (r) { return r.uid; }).indexOf(n.uid);
    try { localStorage.setItem(REJOIN_KEY, JSON.stringify({ r: O.rid, t: Date.now(), u: n.uid, uids: roster.map(function (r) { return r.uid; }) })); } catch (e) { }
    U.onSheetClose = null; U.closeSheet();
    if (roster.length < 2 || me < 0) { U.toast('ผู้เล่นไม่พอ'); O.leaveRoom(true); M.toLobby(); return; }
    var mc = TL.matchCfg(O.rid, room.config, roster.length);
    O.ctx = { seed: mc.seed, cfg: mc.cfg, uids: roster.map(function (r) { return r.uid; }), startAt: typeof room.startAt === 'number' ? room.startAt : n.now() };
    O.roster = roster; O.me = me;
    var mine = M.avatar(), pool = TS.Kids.ALL.filter(function (k) { return k !== mine; }), pk = 0;
    var players = roster.map(function (r, i) { return { name: r.name, kid: i === me ? mine : pool[pk++ % pool.length], uid: r.uid, human: i === me, skin: i === me ? TS.capSkin.mine() : null }; });
    // ฟังช็อต/post/สติกเกอร์ของห้องนี้
    var rid = O.rid;
    O.w = [];
    O.w.push(n.watchShots(rid, function () { if (O.rid === rid) O.reconcile(); }));
    O.w.push(n.watchPost(rid, function (seq, post) { if (O.rid === rid) O.checkPost(+seq, post); }));
    O.w.push(n.watchStickers(rid, function (uid, nm, k, i) { if (O.rid === rid && !n.isBlocked(uid)) U.stkPop(nm, k, i); }));
    if (O.recT) clearInterval(O.recT);
    O.recT = setInterval(function () { if (O.rid === rid) O.reconcile(); }, 2000);   // ตาข่ายกันช็อตหลุด (เกมดีด)
    // แมตช์ใหม่หรือกลับเข้าห้อง: อ่านบันทึกทั้งหมดก่อน แล้ววาดท่าล่าสุด (ไม่เล่นแอนิเมชันย้อนหลัง)
    n.db.ref('rooms/' + rid + '/shots').once('value').then(function (s) {
      if (O.rid !== rid) return;
      var list = O.list(s), R = O.R = TL.resolve(O.ctx, list, n._pendShots || {});
      var re = list.length > 0;
      M.begin('online', players, me, O.ctx.seed, O.ctx.cfg, re ? R.state : null);
      if (re) { M.feed(R, true); U.toast(STR.rejoin); M.wait = 0.4; }
      else { var left = Math.max(0, O.ctx.startAt - n.now()) / 1000; M.wait = Math.max(0.7, left); }
      O.members(room.members || {});
      if (R.state.phase === 'over') { M.wait = null; M.after = null; M.showOver(); }
    });
  };
  O.list = function (snap) {
    var a = [];
    snap.forEach(function (c) { var v = c.val(); if (v && typeof v === 'object') { v.key = c.key; a.push(v); } else a.push({ key: c.key }); });
    return a;
  };
  // อ่านบันทึกใหม่ทั้งหมด → ส่งช็อตใหม่เข้าคิวแสดงผล
  O.reconcile = function () {
    var n = N(), rid = O.rid; if (!rid || !O.ctx || O.recBusy || M.mode !== 'online' || !M.players.length) return;   // ยังไม่เริ่มแมตช์ในเครื่อง = รอ
    O.recBusy = true;
    n.db.ref('rooms/' + rid + '/shots').once('value').then(function (s) {
      O.recBusy = false; if (O.rid !== rid) return;
      var R = O.R = TL.resolve(O.ctx, O.list(s), n._pendShots || {}, O.R);
      if (R.steps.length > M.shown || (R.state.phase === 'over' && M.st.phase !== 'over') || (R.ended && !M.endLeave)) M.feed(R);
      O.postMine(R);
    }, function () { O.recBusy = false; });
  };
  O.postMine = function (R) {
    var n = N();
    R.steps.forEach(function (s) {
      if (s.virt || !s.res || s.by !== n.uid || O.posted[s.i] || (n._pendShots || {})[s.key]) return;
      O.posted[s.i] = 1;
      n.sendPost(O.rid, s.i, TL.makePost(n.uid, s.res)).catch(function (e) { log('post ' + s.i + ' ' + (e && (e.code || e.message))); });
    });
  };
  O.checkPost = function (seq, post) {
    var R = O.R; if (!R) return;
    var st = R.steps.filter(function (s) { return s.i === seq; })[0]; if (!st) return;
    var bad = TL.checkPost(post, st);
    if (bad && bad !== 'by') { log('desync #' + seq + ' ' + bad); if (!O.desync) { O.desync = true; U.toast(STR.desync, 5000); } }
    O.lastPostCheck = { seq: seq, bad: bad };
  };
  // ---------- ช็อตของเรา ----------
  O.fire = function (pi, q) {
    var n = N();
    n.sendShot(O.rid, { by: n.uid, pi: pi, dx: q.dx, dz: q.dz, power: q.power, ts: firebase.database.ServerValue.TIMESTAMP }).then(function () { O.reconcile(); },
      function (e) { U.toast('ส่งการทอยไม่สำเร็จ — ตรวจการเชื่อมต่อ'); log('shot ' + (e && (e.code || e.message))); M.sent = false; if (M.phase === 'sent') M.beginTurn(); });
    O.reconcile();
  };
  O.sendZero = function (pi, quit) {
    var n = N();
    return n.sendShot(O.rid, { by: n.uid, pi: pi, dx: 0, dz: quit ? 1 : 0, power: 0, ts: firebase.database.ServerValue.TIMESTAMP }).then(function () { O.reconcile(); }, function (e) { log('zero ' + (e && (e.code || e.message))); });
  };
  // ---------- จับเวลาตา ----------
  O.turnStart = function (c) { O.turn = { c: c, t0: Date.now(), srv0: N().now(), sent: 0 }; };
  O.turnEnd = function () { O.turn = null; };
  O.waitTick = function () {
    var T0 = O.turn; if (!T0 || !O.ctx || !O.R || M.st.phase !== 'play') return;
    var n = N(), c = T0.c, P = M.players[c]; if (!P) return;
    var left = Math.max(0, Math.ceil(TURN_SEC - (Date.now() - T0.t0) / 1000));
    if (c === M.me) {
      U.timer(STR.yourTurn + ' · ' + left + ' วิ', left <= 5);
      if (left <= 0 && M.phase === 'aim' && !T0.sent) { T0.sent = 1; TS.Arm.enable(false); U.power(false); M.phase = 'sent'; M.sent = true; O.sendZero(c, false); }
      return;
    }
    U.timer(STR.turnOf(P.name) + (left > 0 ? ' · ' + left + ' วิ' : ''), false);
    // เจ้าของตาค้าง: ครบเวลาเซิร์ฟเวอร์ (นับจากช็อตล่าสุดที่ยืนยันแล้ว) → เขียนข้ามตา/ตัดออกแทน · คนแรกตาม uid เขียนก่อน
    var R = O.R, pend = n._pendShots || {};
    if (R.anchorKey && pend[R.anchorKey]) return;
    var me = O.ctx.uids[O.me], rank = O.ctx.uids.filter(function (u, i) { return i !== c && !(R.quit && R.quit[i]); }).sort().indexOf(me);
    var due = Math.max(R.anchorTs, T0.srv0) + TL.SKIP_MS + SKIP_PAD + Math.max(0, rank) * 1500;
    if (n.now() < due) return;
    if (T0.sent && Date.now() - T0.sent < 10000) return;
    T0.sent = Date.now();
    var m = (O.room && O.room.members || {})[P.uid], gone = !m || m.joined === false || (O.off[P.uid] && Date.now() - O.off[P.uid] > LEAVE_GRACE);
    var lastOwn = null; for (var j = R.steps.length - 1; j >= 0; j--) if (R.steps[j].pi === c && !R.steps[j].virt) { lastOwn = R.steps[j]; break; }
    gone = gone && !!lastOwn && lastOwn.kind === 'skip';   // ผลตรวจ M1: หมดเวลาครั้งแรก = ข้ามแทนเสมอ
    log((gone ? 'kick ' : 'skip ') + P.name);
    O.sendZero(c, gone);
  };
  // ---------- ใครออก/หลุด ----------
  O.members = function (mem) {
    var n = N(), now = Date.now(), alive = 0;
    (O.roster || []).forEach(function (r, i) {
      var m = mem[r.uid];
      if (r.uid === n.uid) { alive++; return; }
      if (m && m.joined && m.present === false) { if (!O.off[r.uid]) O.off[r.uid] = now; } else delete O.off[r.uid];
      var gone = !m || m.joined === false || (O.off[r.uid] && now - O.off[r.uid] > LEAVE_GRACE) || (O.R && O.R.quit && O.R.quit[i]);
      if (!gone) alive++;
    });
    if (O.offT) clearTimeout(O.offT);
    if (Object.keys(O.off).length) O.offT = setTimeout(function () { if (O.room) O.members(O.room.members || {}); }, 2000);
    // ผลตรวจ M2: ไม่ตัดสินจบเกมในเครื่อง — คนที่หลุดถูกข้าม/ตัดออกผ่านบันทึก แล้ว TL จบแบบ leave เมื่อเหลือคนเดียว (ทุกเครื่องผลเดียวกัน)
  };
  // ---------- ออก ----------
  O.quit = function () {
    var rid = O.rid; if (!rid) return;
    var p = O.started && M.st && M.st.phase === 'play' && O.me != null ? O.sendZero(O.me, true) : Promise.resolve();
    var done = false, go = function () { if (done) return; done = true; O.leaveRoom(true); };
    p.then(go, go); setTimeout(go, 1500);
  };
  // ออกห้อง: ห้องรอ = ออกแบบเกมดีด (joined:false) · เริ่มแมตช์แล้ว = present:false เท่านั้น (joined คงไว้ → รายชื่อผู้เล่นของแมตช์คงที่
  //   ให้เครื่องที่กลับเข้าห้อง/เซิร์ฟเวอร์ B8c replay ได้ผลเดียวกัน · การออกจากเกมบันทึกด้วยช็อต "ออก" ในบันทึกแทน)
  O.leaveRoom = function (forget) {
    var n = N();
    (O.w || []).forEach(function (f) { try { n._untrack(f); } catch (e) { } }); O.w = [];
    if (O.recT) { clearInterval(O.recT); O.recT = null; }
    if (O.rid && O.started) {
      var rid = O.rid;
      try { n.db.ref('rooms/' + rid + '/members/' + n.uid).update({ present: false }).catch(function () { }); n.db.ref('rooms/' + rid + '/members/' + n.uid).onDisconnect().cancel(); } catch (e) { }
      try { n._roomPresent = null; n._dropRoomListeners(rid); n.roomId = null; n.setStatus('online'); } catch (e) { }
    } else if (O.rid) { try { n.leaveRoom(); } catch (e) { } }
    O.rid = null; O.room = null; O.started = false; O.ctx = null; O.R = null; O.turn = null;
    if (forget) try { localStorage.removeItem(REJOIN_KEY); } catch (e) { }
  };
  O.matchOver = function (st, why) {
    try { localStorage.removeItem(REJOIN_KEY); } catch (e) { }
    O.fin = true;
    if (why === 'leave' || why === 'abort') O.leaveRoom(true);   // จบเพราะเหลือคนเดียว → ออกห้องด้วย (เครื่องที่หลุดแล้วกลับมาจะเห็นว่าจบ ไม่ค้างข้ามตาเรา)
    // B8c: claimMatch {g:'toss', rid, end: why||'finish'} → เซิร์ฟเวอร์ replay บันทึกเองแล้วจ่าย mc.t (ปิดไว้จนกว่าเซิร์ฟเวอร์พร้อม)
  };
  // ---------- กลับเข้าห้อง (รีโหลด/เน็ตหลุด) ----------
  O.rejoinCheck = function () {
    var o = null; try { o = JSON.parse(localStorage.getItem(REJOIN_KEY) || 'null'); } catch (e) { }
    var n = N();
    if (!o || typeof o.r !== 'string' || !n.physRoomOk(o.r) || o.u !== n.uid || Date.now() - o.t > TTL) { try { localStorage.removeItem(REJOIN_KEY); } catch (e) { } return; }
    n.db.ref('rooms/' + o.r).once('value').then(function (s) {
      var room = s.val(), m = room && room.members && room.members[n.uid];
      if (!room || !m || m.joined !== true || (room.status !== 'playing' && room.status !== 'waiting')) { try { localStorage.removeItem(REJOIN_KEY); } catch (e) { } return; }
      var sh = room.shots || {}, quit = Object.keys(sh).some(function (k) { var v = sh[k]; return v && v.by === n.uid && TL.isQuit(v); });
      if (quit) { try { localStorage.removeItem(REJOIN_KEY); } catch (e) { } return; }
      if (M.inGame()) return;
      if (Array.isArray(o.uids) && o.uids.length >= 2 && o.uids.length <= 4 && o.uids.every(function (u) { return typeof u === 'string'; })) O.pinUids = { rid: o.r, u: o.uids.slice() };
      log('rejoin ' + o.r);
      O.enter(o.r, room.host === n.uid);
    }).catch(function () { });
  };
  // ---------- รายงาน / บล็อก (ผลตรวจ L1 · แบบ safety.html ของเกมดีด: social report + block · บล็อก = ไม่เห็นคำเชิญ/สติกเกอร์) ----------
  var REASONS = [['name', 'ชื่อไม่เหมาะสม'], ['behavior', 'พฤติกรรมไม่ดี / รังแก'], ['cheat', 'โกง'], ['contact', 'ขอข้อมูลส่วนตัว / ชวนออกไปคุยนอกเกม'], ['other', 'อื่นๆ']];
  O.block = function (uid) {
    var a = []; try { a = JSON.parse(localStorage.getItem('marble.blk') || '[]'); } catch (e) { a = []; }
    if (!Array.isArray(a)) a = []; if (a.indexOf(uid) < 0) { a.push(uid); try { localStorage.setItem('marble.blk', JSON.stringify(a.slice(-100))); } catch (e) { } }
    Object.keys(O.inv).forEach(function (k) { if (O.inv[k] && O.inv[k].fromUid === uid) O.decline(k); });
    return N().callFn('social', { op: 'block', uid: uid, on: true }).catch(function () { });
  };
  O.report = function (uid, nm) {
    var n = N(); if (!uid || !n || uid === n.uid) return;
    var keep = U.onSheetClose; U.onSheetClose = null;
    U.sheet('รายงาน / บล็อก', '<p class="note">' + U.esc(nm || 'ผู้เล่น') + '</p><div class="row" style="flex-direction:column;align-items:stretch">' +
      REASONS.map(function (r) { return '<button class="chip" data-r="' + r[0] + '">' + r[1] + '</button>'; }).join('') + '</div>' +
      '<label class="note" style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="repBlk"> บล็อกผู้เล่นนี้ด้วย (ไม่เห็นคำเชิญ/สติกเกอร์ของเขา)</label>' +
      '<div class="acts"><button class="tk wood" data-b="1">บล็อกอย่างเดียว</button></div>', function (root) {
        root.addEventListener('click', function (e) {
          var r = e.target.closest('[data-r]'), b = e.target.closest('[data-b]'); if (!r && !b) return;
          var blk = b || root.querySelector('#repBlk').checked || (r && r.getAttribute('data-r') === 'contact'), jobs = [];
          if (r) jobs.push(n.callFn('social', { op: 'report', uid: uid, reason: r.getAttribute('data-r'), rid: O.rid || undefined }).catch(function () { }));
          if (blk) jobs.push(O.block(uid));
          Promise.all(jobs).then(function () { U.closeSheet(); U.toast(r ? 'ขอบคุณที่แจ้ง เราจะตรวจสอบ' + (blk ? ' · บล็อกแล้ว' : '') : 'บล็อกแล้ว'); });
        });
      });
    U.onSheetClose = function () { if (O.rid && !O.started && O.room) setTimeout(function () { if (O.room && !O.started) O.roomSheet(O.room); }, 0); else if (keep) keep(); };
  };
  // ---------- สติกเกอร์ ----------
  O.sendSticker = function (k, i) {
    if (!O.rid || Date.now() - O.stkT < 3500) return;
    if (k === 'tease' && O.isChild()) return;
    O.stkT = Date.now(); U.stkPop(STR.me, k, i);
    try { N().sendSticker(O.rid, k, i); } catch (e) { }
  };
})();


/* ==== src/js/main.js ==== */
/* ทอยเส้น · บูต + เรนเดอร์ + ระดับภาพ + กล้อง (TS.main / TS.Q / TS.Cam / TS.stats)
   three r187 ของฮับ (vendor ในเครื่อง + SRI) · mgb_res.js (ความละเอียด/ระดับกลาง) · ไม่เรียก render ที่อื่น */
(function () {
  'use strict';
  var T, TS = window.TS = window.TS || {};
  var C = window.TOSS_CFG = Object.assign({ ver: 'toss1-dev', chars: 'gen/chars/', fb: 'live', hub: '../hub/' }, window.TOSS_CFG || {});
  // ---------- ตัวโหลดนับไบต์ ----------
  var L = TS.load = { bytes: 0, files: [], _b: {},
    buf: function (url, onProg) {
      if (L._b[url]) return L._b[url];
      return L._b[url] = fetch(url).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + url);
        return r.arrayBuffer();
      }).then(function (b) { L.bytes += b.byteLength; L.files.push({ url: url, bytes: b.byteLength, t: Math.round(performance.now()) }); onProg && onProg(1); return b; })
        .catch(function (e) { L._b[url] = null; throw e; });
    } };
  TS.dev = /-dev$/.test(C.ver);
  // ---------- ระดับภาพ ----------
  var Q = TS.Q = { tier: 'high', set: 'auto', fps: 60, low: 0, hi: 0, step: 0 };
  Q.pick = function (r) {
    Q.set = window.MGB_RES ? MGB_RES.quality() : 'auto';
    var t = Q.set !== 'auto' ? Q.set : (window.MGB_RES ? MGB_RES.autoTier() : 'high');
    try {   // GPU อ่อน → ลด (เกณฑ์เดียวกับฮับ §16.3)
      var gl = r.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info'), g = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
      Q.gpu = String(g || '').slice(0, 80);
      if (Q.set === 'auto' && /Mali-4|Mali-T[67]|Adreno \(TM\) [345]\d\d|PowerVR SGX/i.test(Q.gpu)) t = t === 'high' ? 'mid' : 'low';
    } catch (e) { }
    Q.tier = Q.start = t; return t;
  };
  Q.apply = function () {
    var r = TS.r, t = Q.tier;
    r.shadowMap.enabled = t !== 'low' && Q.step < 2;
    r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false;
    var sun = TS.W.sun; sun.castShadow = r.shadowMap.enabled;
    var ms = t === 'high' ? 2048 : 1024;
    if (sun.shadow.mapSize.x !== ms) { sun.shadow.mapSize.set(ms, ms); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    sun.shadow.radius = t === 'high' ? 3 : 1;
    r.shadowMap.needsUpdate = true;
    TS.W.glow.visible = t !== 'low';
    var pr = window.MGB_RES ? MGB_RES.pixelRatio(null, { autoLow: Q.step >= 3 }) : Math.min(2, devicePixelRatio || 1);
    r.setPixelRatio(pr); Q.pr = pr; TS.resize();
    // ของทุกวัสดุต้องคอมไพล์ใหม่เมื่อเปิด/ปิดเงา
    TS.W.scene.traverse(function (o) { if (o.material) [].concat(o.material).forEach(function (m) { m.needsUpdate = true; }); });
  };
  Q.budget = function () { return Q.tier === 'high' ? { draw: 60, tris: 160000 } : Q.tier === 'mid' ? { draw: 50, tris: 110000 } : { draw: 40, tris: 70000 }; };
  // fps ต่ำต่อเนื่อง → ลดทีละขั้น (เอฟเฟกต์/ระดับ → เงา → ความละเอียด 720) · ตั้งเองแล้วไม่ลด
  Q.watch = function (fps) {
    Q.fps = fps; if (Q.set !== 'auto' || TS.hiddenT) return;
    if (fps < 30) { Q.low++; Q.hi = 0; } else if (fps > 50) { Q.hi++; Q.low = 0; } else { Q.low = 0; Q.hi = 0; }
    if (Q.low >= 2) {
      Q.low = 0;
      if (Q.tier === 'high') Q.tier = 'mid'; else if (Q.tier === 'mid') Q.tier = 'low'; else if (Q.step < 3) Q.step = Q.step < 2 ? 2 : 3; else return;
      Q.apply();
    } else if (Q.hi >= 5 && (Q.step > 0 || Q.tier !== Q.start)) {
      Q.hi = 0;
      if (Q.step >= 3) Q.step = 2; else if (Q.step >= 2) Q.step = 0; else if (Q.tier === 'low' && Q.start !== 'low') Q.tier = 'mid'; else if (Q.tier === 'mid' && Q.start === 'high') Q.tier = 'high';
      Q.apply();
    }
  };
  // ---------- กล้อง (ผูกกับตัวผู้ทอย §18.3) ----------
  var Cam = TS.Cam = { mode: 'lobby', view: 'fp', pos: null, look: null, tPos: null, tLook: null, k: 4, fov: 55,
    // มุมเล็ง (เมตร): back = หลังตัว · side = ไปทางขวามือ · up = สูง · ahead = จุดมองเป็นสัดส่วนระยะเส้น · lside/ly = เลื่อนจุดมอง
    AIM: { port: { back: 1.9, side: 0.62, up: 2.15, ahead: 0.68, lside: 0.3, ly: 0 }, land: { back: 1.45, side: 0.9, up: 1.62, ahead: 0.62, lside: 0.6, ly: 0.05 }, high: { back: 2.7, side: 0.35, up: 3.4, ahead: 0.85, lside: 0.05, ly: 0 } } };
  Cam.init = function () {
    Cam.cam = new T.PerspectiveCamera(55, 1, 0.05, 160);
    Cam.pos = new T.Vector3(2.5, 2.2, 3.2); Cam.look = new T.Vector3(0, 0.2, -3);
    Cam.tPos = Cam.pos.clone(); Cam.tLook = Cam.look.clone();
    Cam.cam.position.copy(Cam.pos); Cam.cam.lookAt(Cam.look);
  };
  Cam.land = function () { return innerWidth > innerHeight; };
  // จุดกล้องตามโหมด · o = {kid, yaw, cap(Vector3), meas:{cx, cz, span}}
  Cam.target = function (mode, o, snap) {
    Cam.mode = mode; o = o || {};
    var ld = Cam.land(), P = Cam.tPos, Lk = Cam.tLook, dist = TS.W.L ? -TS.W.L.lineZ : 4;
    var yaw = o.yaw || 0, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    var kx = o.kid ? o.kid.root.position.x : 0, kz = o.kid ? o.kid.root.position.z : 0.1;
    if (mode === 'fp' && TS.Hand && TS.Hand.ok) {   // ตาเรา (มุมเดียวกับเกมดีด): กล้องอยู่ที่ตาเด็กนั่งยอง มือจับฝาอยู่ล่างจอ (js/hand.js)
      TS.Hand.cam(ld, P, Lk, dist); Cam.k = o.k || 16;
    } else if (mode === 'aim') {
      var a = Cam.AIM[Cam.view === 'high' ? 'high' : ld ? 'land' : 'port'];
      P.set(kx - fx * a.back + rx * a.side, a.up, kz - fz * a.back + rz * a.side);
      Lk.set(kx + fx * dist * a.ahead + rx * a.lside, a.ly, kz + fz * dist * a.ahead + rz * a.lside);
      Cam.k = 5;
    } else if (mode === 'watch') {   // ตาคนอื่น: มุมข้างหลังเฉียง เห็นท่าทอย + ลาน
      P.set(kx - fx * 1.9 - rx * 1.25, 1.55, kz - fz * 1.9 - rz * 1.25); Lk.set(kx + fx * dist * 0.62, 0.1, kz + fz * dist * 0.62); Cam.k = 3;
    } else if (mode === 'follow' && o.cap) {
      var c = o.cap, toLine = Math.min(1, Math.max(0, (-c.z) / dist));
      P.set(c.x * 0.75 + 0.14, 0.42 + 0.45 * (1 - toLine) + c.y * 0.5, c.z + 0.95 - 0.3 * toLine);
      Lk.set(c.x * 0.92, c.y * 0.6, c.z - 0.2 - 0.3 * toLine); Cam.k = 9;
    } else if (mode === 'measure' && o.meas) {
      var m = o.meas, tf = Math.tan((Cam.land() ? 40 : 50) * Math.PI / 360), asp = Cam.cam.aspect;
      var need = Math.max((m.sz || m.span) / tf, (m.sx || m.span) / (tf * asp)) * 1.08;   // ครอบทั้งแนวกว้าง (จอแนวตั้งแคบ) และแนวลึก
      var h = Math.max(0.5, Math.min(4.2, need));
      P.set(m.cx, h, m.cz + h * 0.22); Lk.set(m.cx, 0, m.cz - 0.02); Cam.k = 3.2;
    } else if (mode === 'lobby') {
      P.set(ld ? 2.2 : 1.55, ld ? 1.25 : 1.35, ld ? 1.3 : 2.1); Lk.set(-0.45, 0.62, -2.6); Cam.k = 1.6;
    } else if (mode === 'over') {
      P.set(1.4, 1.5, -dist + 2.4); Lk.set(-0.2, 0.3, -dist + 0.2); Cam.k = 2;
    }
    if (snap) { Cam.pos.copy(P); Cam.look.copy(Lk); }
  };
  Cam.frame = function (dt) {
    var a = 1 - Math.exp(-Cam.k * dt);
    Cam.pos.lerp(Cam.tPos, a); Cam.look.lerp(Cam.tLook, a);
    if (Cam.mode === 'lobby') { var t = performance.now() / 1000; Cam.cam.position.set(Cam.pos.x + Math.sin(t * 0.13) * 0.25, Cam.pos.y, Cam.pos.z + Math.cos(t * 0.11) * 0.15); }
    else Cam.cam.position.copy(Cam.pos);
    var fov = Cam.land() ? 46 : 62; if (Cam.mode === 'measure') fov = Cam.land() ? 40 : 50;
    if (Cam.mode === 'fp') fov = Cam.fpFov();
    if (Math.abs(Cam.cam.fov - fov) > 0.05) { Cam.cam.fov += (fov - Cam.cam.fov) * a; Cam.cam.updateProjectionMatrix(); }
    Cam.cam.lookAt(Cam.look);
  };
  // ---------- ขนาดจอ ----------
  // มุมกว้างตาเรา = แบบเกมดีด (จอตั้ง fov เล็ง + 14 · จอนอน ≥ 60) · ไหล่ต้องไม่โผล่ในจอ (_guardShoulders ของเกมดีด)
  var fpc = null, fpv = null;
  Cam.fpFov = function () {
    var vf = Cam.land() ? 60 : 76;
    if (!fpc) { fpc = new T.PerspectiveCamera(50, 1, 0.01, 100); fpv = new T.Vector3(); }
    fpc.position.copy(Cam.cam.position); fpc.lookAt(Cam.look); fpc.aspect = Cam.cam.aspect;
    for (var it = 0; it < 12; it++) {
      fpc.fov = vf; fpc.updateProjectionMatrix(); fpc.updateMatrixWorld(true);
      TS.Hand.shoulder(fpv).project(fpc);
      if (!(fpv.z < 1 && Math.abs(fpv.x) < 1.06 && Math.abs(fpv.y) < 1.06)) break;
      vf *= 0.95;
    }
    return vf;
  };
  TS.resize = function () {
    if (!TS.r) return;
    var w = innerWidth, h = innerHeight; TS.r.setSize(w, h, false);
    Cam.cam.aspect = w / h; Cam.cam.updateProjectionMatrix();
    if (TS.ui && TS.ui.layout) TS.ui.layout();
  };
  TS.groundY = function (x, z) {
    var st = TS.yardState, L = TS.W.L; if (!st || !L) return 0;
    var y = L.yard; if (x < y.xMin || x > y.xMax || z < y.zMin || z > y.zMax) return 0;
    return TOSS.heightAt(st, x, z);
  };
  // ---------- วนเฟรม + สถิติ ----------
  var st = { calls: 0, tris: 0, cpu: 0, ren: 0, n: 0, fps: 60, f0: 0, fn: 0, maxCpu: 0 };
  TS.stats = function () {
    var i = TS.r.info;
    return { calls: st.calls, tris: st.tris, cpuMs: +st.cpu.toFixed(3), cpuMax: +st.maxCpu.toFixed(3), renderMs: +st.ren.toFixed(3), fps: Math.round(st.fps),
      tier: Q.tier, step: Q.step, pr: +(Q.pr || 1).toFixed(3), buf: [TS.r.domElement.width, TS.r.domElement.height], geo: i.memory.geometries, tex: i.memory.textures, prog: (i.programs || []).length,
      bytes: L.bytes, files: L.files.length };
  };
  var last = 0;
  // เทสต์: TS.paused = true แล้วเดินเวลาเองด้วย TS.tick(n, dt) · TS.renderNow() วาด 1 เฟรม (SwiftShader ช้า ไม่ใช่ตัวเลขมือถือ)
  TS.tick = function (n, dt) {
    dt = dt || 1 / 60; var t = performance.now() / 1000;
    for (var i = 0; i < (n || 1); i++) { TS.simT = (TS.simT || t) + dt; if (TS.frame) TS.frame(dt, TS.simT); TS.Kids.frame(dt); Cam.frame(dt); }
    if (TS.ui && TS.ui.frame) TS.ui.frame(dt);
  };
  TS.renderNow = function () { var t1 = performance.now(); TS.r.info.reset(); TS.r.render(TS.W.scene, Cam.cam); st.calls = TS.r.info.render.calls; st.tris = TS.r.info.render.triangles; st.ren = performance.now() - t1; return { calls: st.calls, tris: st.tris }; };
  function loop(now) {
    requestAnimationFrame(loop);
    if (TS.paused) { last = 0; return; }
    if (document.hidden) { TS.hiddenT = 1; return; }
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    var t0 = performance.now();
    try { if (TS.frame) TS.frame(dt, now / 1000); } catch (e) { console.error(e); }
    TS.Kids.frame(dt);
    Cam.frame(Math.min(0.1, dt));
    var t1 = performance.now();
    TS.r.info.reset();
    TS.r.render(TS.W.scene, Cam.cam);
    var t2 = performance.now();
    st.calls = TS.r.info.render.calls; st.tris = TS.r.info.render.triangles;
    st.cpu = st.cpu * 0.9 + (t1 - t0) * 0.1; st.ren = st.ren * 0.9 + (t2 - t1) * 0.1; st.maxCpu = Math.max(st.maxCpu * 0.995, t1 - t0);
    st.fn++; if (now - st.f0 > 2000) { st.fps = st.fn * 1000 / (now - st.f0); st.f0 = now; st.fn = 0; if (TS.hiddenT) TS.hiddenT = 0; else Q.watch(st.fps); }
    if (TS.ui && TS.ui.frame) TS.ui.frame(dt);
  }
  // ---------- บูต ----------
  TS.main = function () {
    T = THREE;
    var cv = document.getElementById('gl');
    var mem = navigator.deviceMemory || 0, aa = !(mem && mem <= 3 && (MGB_RES.quality() === 'low' || MGB_RES.autoTier() === 'low'));
    var r = TS.r = new T.WebGLRenderer({ canvas: cv, antialias: aa, powerPreference: 'high-performance', alpha: false, stencil: false });
    r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.0;
    r.info.autoReset = false;
    Q.pick(r);
    Cam.init();
    TS.W.build({ q: Q.tier });
    if (TS.W.envScene) { var pm = new T.PMREMGenerator(r); TS.W.scene.environment = pm.fromScene(TS.W.envScene, 0.02).texture; pm.dispose(); }
    if (TS.Hand) TS.Hand.scene = TS.W.scene;   // มือตาเรา: สร้างตอนว่างหลังโหลด (js/hand.js ensure)
    TS.Caps.shadows(TS.W.scene); TS.Caps.aimDots(TS.W.scene); TS.Caps.trail(TS.W.scene); TS.Caps.halo(TS.W.scene); TS.Caps.seatRings(TS.W.scene);
    Q.apply();
    window.addEventListener('resize', function () { TS.resize(); });
    window.addEventListener('orientationchange', function () { setTimeout(TS.resize, 200); });
    window.addEventListener('mgb-res', function () { Q.pick(r); Q.apply(); });
    requestAnimationFrame(loop);
    return TS.match.boot();
  };
})();

