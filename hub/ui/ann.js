/* ประกาศ "เปิดแล้ว! 4 อาชีพในหมู่บ้านอีสาน" (ANNOUNCE · 17 ธ.ค. 2026) — G.ANN
   ป๊อปอัปกลางจอ: ภาพปก + การ์ด 4 อาชีพ (ภาพ · ชื่อ · ทำอะไร 1 บรรทัด · ปุ่ม "ไปที่…" = ทางเดียวกับป้ายในฉาก)
     หมู่บ้าน: G.act('go:<k>') เดินไปจุดอาชีพ (ทุ่งนา: G.act('farm:field')) · ชุมทาง/ทุ่งนา: ม่านทอเข้าหมู่บ้านก่อน แล้วสั่งแบบเดียวกัน
   ช่วงเวลา: ANN.from–ANN.to (แก้ที่ค่าคงที่ ANN ที่เดียว) · เวลา = นาฬิกาเซิร์ฟเวอร์ (G.farm.now · กระดิ่ง) ไม่มี = นาฬิกาเครื่อง
   ขึ้นเอง: วันละครั้งต่อเครื่อง (วันตามเวลาไทย) · "ไม่ต้องแสดงอีก" = ไม่ขึ้นเองอีกในช่วงนี้ (เปิดจากกระดิ่งได้)
     รอจังหวะว่าง ≥ 3 วิ: มี HUD · ไม่เปลี่ยนฉาก/ม่าน · ไม่มีแผ่น/กล่องยืนยัน/กาชา/มินิเกม (JMG/FMG/JV3/FQ3/h2mgw) · ไม่เดิน (§23)
     เด็กเห็นได้ (ไม่มีเนื้อหาสังคม) · ขึ้นเฉพาะเมื่ออาชีพเปิดจริง (G.farm.on + G.job.on fish/cook/weave) ปิดสวิตช์ = ไม่ประกาศ
   กระดิ่ง (ui/bell.js): แถว "เปิดแล้ว 4 อาชีพ" + จุดแดงจนกว่าจะเคยเห็นป๊อปอัปนี้ 1 ครั้ง · แตะแถว = ป๊อปอัปเดียวกัน
   localStorage 'mgb.ann' {id, d:วันที่ขึ้นเองล่าสุด, off, seen, j} — ใช้ร่วมกับหน้าเกมดีดลูกแก้ว (ขึ้นที่ไหนก่อนก็นับวันนั้น)
     j = สวิตช์อาชีพที่ฮับเห็นล่าสุด (1 เปิดครบ · 0 มีอันปิด) → หน้าเกมดีดข้ามประกาศเมื่อ j===0 (หน้าเกมดีดไม่มีสถานะอาชีพเอง)
   ปุ่ม Back ของเครื่อง/เบราว์เซอร์ = ปิดป๊อปอัป (pushState/popstate แบบ ui/help.js) · ขึ้นเองเมื่อภาพปกโหลดสำเร็จแล้วเท่านั้น
   ภาพ: img/ann/*.webp เรนเดอร์จากฉาก 3D ของเกมเอง (ชื่อไฟล์มีแฮชเนื้อหา) · ไม่มีตัวอักษรในภาพ */
(function(){
'use strict';
const G=window.G,$=id=>document.getElementById(id);if(!G||G.ANN)return;
const ANN={id:'jobs4',from:'2026-12-17T06:00:00+07:00',to:'2026-12-24T07:00:00+07:00'};   /* ขยายเวลา = แก้ to ตรงนี้ */
const IMG={cover:'img/ann/cover.3b4e4d7a.webp',farm:'img/ann/farm.b2c7aee0.webp',fish:'img/ann/fish.bf482e57.webp',cook:'img/ann/cook.a3b573da.webp',weave:'img/ann/weave.28aef9ac.webp'};
const LS='mgb.ann',T0=Date.parse(ANN.from),T1=Date.parse(ANN.to),IDLE_MS=3000;
const TX={
 title:['เปิดแล้ว! 4 อาชีพในหมู่บ้านอีสาน','Now open: 4 jobs in the Isan village'],
 sub:['เลือกอาชีพที่ชอบ แล้วไปลองทำที่บ้านหนองบัวได้เลย','Pick a job you like and try it in Ban Nong Bua'],
 row:['เปิดแล้ว 4 อาชีพ','4 jobs are open'],rowSub:['ชาวนา · ชาวประมง · แม่ค้าส้มตำ · ช่างทอผ้า','Farmer · Fisher · Som tam vendor · Weaver'],
 close:['ปิด','Close'],never:['ไม่ต้องแสดงอีก','Don\u2019t show again'],
 farm:['ชาวนา · เกษตรกร','Farmer','ปลูกข้าวในนา ปลูกพืชในไร่และสวน แล้วเก็บผลผลิต','Grow rice, field crops and fruit, then harvest','ไปที่ทุ่งนา','Go to the fields'],
 fish:['ชาวประมง','Fisher','ตกเบ็ด ยกยอ วางไซ หาปลาที่หนองน้ำ','Fish with a rod, net and trap at the pond','ไปที่ท่าน้ำ','Go to the pond'],
 cook:['แม่ค้าส้มตำ','Som tam vendor','ตำส้มตำขายลูกค้าที่แผงหน้าตลาด','Pound som tam for customers at the stall','ไปที่แผงส้มตำ','Go to the stall'],
 weave:['ช่างทอผ้า','Weaver','ทอผ้ามัดหมี่ที่กี่ และตัดชุดที่ร้านในตลาด','Weave mudmee cloth and sew clothes','ไปที่กี่ทอผ้า','Go to the loom']};
const L=()=>G.lang&&G.lang()=='en'?1:0;
const tx=k=>TX[k][L()],cx=(k,i)=>TX[k][i*2+L()];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KS=['farm','fish','cook','weave'],ICO={farm:'rice',fish:'fish',cook:'mortar',weave:'shuttle'};
/* ---------- เวลา/สถานะ ---------- */
const now=()=>{try{const f=G.farm&&G.farm.now&&G.farm.now();if(typeof f=='number'&&isFinite(f))return f;}catch(e){}
 try{const B=G.BELL;if(B&&B.offKnown)return B.now();}catch(e){}return Date.now();};
const day=t=>new Date(t+7*3600e3).toISOString().slice(0,10);   /* วันตามเวลาไทย (UTC+7 ไม่มีเวลาออมแสง) */
const rd=()=>{let o=null;try{o=JSON.parse(G.S.raw(LS)||'null');}catch(e){}return o&&typeof o=='object'&&o.id===ANN.id?o:{id:ANN.id};};
const wr=f=>{const o=rd();f(o);try{G.S.raw(LS,JSON.stringify(o));}catch(e){}return o;};
const jobsOn=()=>{try{return !!(G.farm&&G.farm.on&&G.farm.on()&&G.job&&G.job.on&&['fish','cook','weave'].every(k=>G.job.on(k)));}catch(e){return false;}};
const inWin=t=>t>=T0&&t<T1;
const live=()=>inWin(now())&&jobsOn();
/* จังหวะว่าง: ไม่ทับมินิเกม/แผ่น/ม่าน และไม่ขึ้นตอนเดิน (§23) */
const idle=()=>{try{const a=G.app,st=a&&a.state;if(!a||a.busy||['hub','village','farm'].indexOf(st)<0||$('loading'))return false;
 if(!G.HUD||!G.HUD.mode||G.HUD.mode=='none')return false;
 if((G.sheet&&G.sheet.stack&&G.sheet.stack.length)||(G.curtain&&G.curtain.isOn&&G.curtain.isOn()))return false;
 for(const m of [G.JMG,G.FMG,G.JV3,G.FQ3])if(m&&m.active&&m.active())return false;
 if(document.querySelector('#jmg,#screen .h2mgw,.h2cfw,#gacha.on,.annw'))return false;const l=$('h2layer');if(l&&l.childElementCount)return false;
 if(G.CW&&G.CW.hidden)return false;const sc=G.SC&&G.SC[st];if(sc&&sc.walking&&sc.walking())return false;
 if(G.SC.farm&&G.SC.farm.mgP)return false;return true;}catch(e){return false;}};
/* ---------- ป๊อปอัป ---------- */
let W=null;
function html(){return '<div class="h2scrim"></div><div class="h2dlgw"><div class="h2dlg plate annd" role="dialog" aria-modal="true" aria-labelledby="annT">'+
 '<div class="ann-cv"><img src="'+IMG.cover+'" alt="" width="640" height="400" decoding="async"><div class="ann-ct"><h2 id="annT">'+esc(tx('title'))+'</h2><p>'+esc(tx('sub'))+'</p></div></div>'+
 '<div class="ann-g">'+KS.map(k=>'<div class="ann-c"><img src="'+IMG[k]+'" alt="" width="640" height="400" loading="lazy" decoding="async"><b>'+ic(ICO[k],15)+esc(cx(k,0))+'</b><p>'+esc(cx(k,1))+'</p>'+
  '<button type="button" class="ann-go" data-ann="go:'+k+'">'+esc(cx(k,2))+'</button></div>').join('')+'</div>'+
 '<div class="ann-f"><button type="button" class="ann-no" data-ann="never">'+esc(tx('never'))+'</button><button type="button" class="chip ann-x" data-ann="close" data-cf="no">'+esc(tx('close'))+'</button></div></div></div>';}
let HIST=false;
function open(){if(W)return W;const host=$('sheets');if(!host)return null;
 const w=document.createElement('div');w.className='annw h2cfw';w.innerHTML=html();host.appendChild(w);W=w;   /* h2cfw + data-cf="no" = Esc ปิดได้ (core/app.js) */
 const d=w.querySelector('.h2dlg'),s=w.querySelector('.h2scrim');requestAnimationFrame(()=>{s.classList.add('on');d.classList.add('on');});
 w.addEventListener('click',e=>{const b=e.target.closest('[data-ann]');if(!b){if(e.target===s)close();return;}const v=b.dataset.ann;
  if(v=='close')close();else if(v=='never'){wr(o=>{o.off=1;});close();}else if(v.indexOf('go:')===0)go(v.slice(3));});
 wr(o=>{o.seen=1;});try{if(G.BELL)G.BELL.paint();}catch(e){}
 const x=w.querySelector('.ann-x');if(x)try{x.focus({preventScroll:true});}catch(e){}
 try{history.pushState({ann:1},'');HIST=true;}catch(e){}   /* ปุ่ม Back = ปิดป๊อปอัป (ไม่ย้อนออกจากฮับ) */
 return w;}
function close(pop){const w=W;if(!w)return;W=null;if(HIST){HIST=false;if(!pop)try{history.back();}catch(e){}}const d=w.querySelector('.h2dlg'),s=w.querySelector('.h2scrim');d.classList.remove('on');s.classList.remove('on');setTimeout(()=>w.remove(),200);}
window.addEventListener('popstate',()=>{if(HIST){HIST=false;close(true);}});   /* ปุ่ม Back ของเครื่อง/เบราว์เซอร์ */
/* ไปที่จุดอาชีพ: ทางเดียวกับป้ายในฉาก (หมู่บ้าน go:<k> · ทุ่งนา farm:field) */
const CMD={farm:'farm:field',fish:'go:fish',cook:'go:cook',weave:'go:weave'};
function go(k){const c=CMD[k];if(!c||!G.app||G.app.busy)return;close();const st=G.app.state;
 if(st=='village'){G.act(c);return;}
 if(st=='farm'&&k=='farm')return;                                     /* อยู่ทุ่งนาแล้ว */
 const lb=st=='farm'?[G.T('h2c.back'),'home','']:['ไปหมู่บ้านยาย','home','ชุมทาง → บ้านยาย'];
 if(st=='farm'||st=='hub')Promise.resolve(G.go('village',{label:lb})).then(ok=>{if(ok&&G.app.state=='village'&&!G.app.busy)G.act(c);});}
/* ---------- ขึ้นเอง: วันละครั้ง ---------- */
let idleAt=0,cov=0,covT=0;   /* cov: 0 ยังไม่โหลด · 1 กำลังโหลด · 2 โหลดแล้ว · 3 พลาด (ลองใหม่ทุก 60 วิ) */
function cover(){if(cov==2)return true;if(cov==1||(cov==3&&performance.now()-covT<60000))return false;cov=1;const i=new Image();i.onload=()=>{cov=2;};i.onerror=()=>{cov=3;covT=performance.now();};i.src=IMG.cover;return false;}
function jflag(){try{if(!inWin(now())||!G.job||!G.job.S||!G.job.S.st||!G.farm||!G.farm.known||!G.farm.known())return;const j=jobsOn()?1:0;if(rd().j!==j)wr(o=>{o.j=j;});}catch(e){}}   /* บอกหน้าเกมดีดว่าอาชีพยังเปิดไหม */
function tick(){jflag();if(W||!live()){idleAt=0;return;}const o=rd(),t=now();if(o.off||o.d===day(t)){idleAt=0;return;}
 if(!cover()){idleAt=0;return;}
 if(!idle()){idleAt=0;return;}const n=performance.now();if(!idleAt){idleAt=n;return;}if(n-idleAt<IDLE_MS)return;
 idleAt=0;if(open())wr(q=>{q.d=day(t);});}
setInterval(tick,500);
/* ---------- กระดิ่ง ---------- */
G.UIACT=G.UIACT||{};G.UIACT['ann-open']=()=>{if(G.sheet&&G.sheet.closeAll)G.sheet.closeAll();open();};
G.ANN={cfg:ANN,img:IMG,live,open,close,isOpen:()=>!!W,unseen:()=>live()&&!rd().seen,_idle:idle,_now:now,_day:day,
 row(){return '<button type="button" class="hbn hban" data-act="ann-open"><span class="hbnh">'+ic('sparkle',14)+' '+esc(tx('row'))+'</span><span class="hbnp">'+esc(tx('rowSub'))+'</span>'+(rd().seen?'':'<span class="hbnew">'+esc(L()?'New':'ใหม่')+'</span>')+'</button>';}};
})();
