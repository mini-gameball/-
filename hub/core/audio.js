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