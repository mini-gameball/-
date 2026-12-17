/* "พร้อมเก็บ" ในกระดิ่ง (G.RDY · 17 ธ.ค. 2026) — ผลผลิตฟาร์ม/ไร่/สวนที่ถึงกำหนด + ช่องงานอาชีพที่เสร็จแล้ว (ไซ/เบ็ดราว ปลา · กี่ทอผ้า · ส้มตำถ้ามีช่อง)
   ข้อมูล (ไม่เรียกเซิร์ฟเวอร์เพิ่มถี่ๆ · ไม่มี listener ของ RTDB):
   - ฟาร์ม: G.farm.S.plots (คำตอบ farm.state ที่ฮับมีอยู่) · ถึงกำหนด = G.farm.stage(p,now)>=5 (ตัวเดียวกับหมุดในทุ่ง) · now = G.farm.now() (นาฬิกาเซิร์ฟเวอร์ = skew จากคำตอบล่าสุด)
   - อาชีพ: G.job.view(k).slots[*].list[i] (คำตอบ job.state ล่าสุด) · พร้อม = x.ready || x.r<=now (readyOf ของ ui/job.js)
   - รีเฟรช: ถ้ายังไม่เคยโหลด หรือข้อมูลเก่ากว่า 10 นาที = เรียก op อ่านเดิม (farm.state + job.state ต่ออาชีพที่เปิด) ไม่เกินทุก 10 นาที · เฉพาะหน้าเปิดอยู่ (ไม่ทำเมื่อ document.hidden) · ล้มเหลว = รอรอบหน้า ไม่ลองซ้ำถี่
   - สวิตช์: G.farm.on() (ฟาร์ม) · G.job.on(k) (อาชีพ) ปิด = ไม่มีแถว/toast · เด็กเห็นได้ (ไม่มีเนื้อหาสังคม)
   toast: ครั้งแรกที่ว่างหลังโหลด (ตอนเปิดแอป) = สรุปครั้งเดียว "มีของพร้อมเก็บ: สวนผัก 3 · ไซปลา 2" · ต่อมา ของที่พร้อมเพิ่มรอบใหม่ = ข้อความสั้น "ผักในสวนพร้อมเก็บแล้ว" ครั้งเดียวต่อรอบ
     ว่าง = มี HUD · ไม่เปลี่ยนฉาก/ม่าน · ไม่มีแผ่น/กล่องยืนยัน/กาชา/มินิเกม · ไม่เดิน (§23) · รอป๊อปอัปประกาศ 4 อาชีพ (G.ANN) ขึ้น/ปิดก่อน (+1.2 วิ)
   จุดแดง: มีของพร้อมเก็บที่ยังไม่เคยแจ้ง (ขึ้น toast หรือเปิดแผ่นกระดิ่งแล้ว = เห็นแล้ว · จำในหน้าเท่านั้น เปิดแอปใหม่ = แจ้งใหม่ถ้ายังไม่เก็บ)
   แตะแถว = ไปที่นั่นทางเดียวกับป้ายสถานที่: หมู่บ้าน G.act('go:<k>') / G.act('farm:field|garden') · ทุ่ง G.act('farm-view:..') · ชุมทาง = ม่านเข้าหมู่บ้านก่อน */
(function(){
'use strict';
const G=window.G,$=id=>document.getElementById(id);if(!G||G.RDY)return;
const MS10=10*60*1000,AFTER_ANN=1200;
/* หมวด: id รหัสแปลง p=นา f=ไร่ o=สวนผลไม้ b=สวนผัก · ช่องงาน fish/line fish/trap weave/loom cook/* */
const CAT={
 rice:{ic:'rice',go:'farm:field',lb:['นา','Rice'],row:['ข้าวในนาพร้อมเกี่ยว {n} แปลง','Rice ready to harvest · {n} plots'],one:['ข้าวในนาพร้อมเกี่ยวแล้ว','The rice is ready to harvest']},
 field:{ic:'basket',go:'farm:field',lb:['ไร่','Field'],row:['ผลผลิตในไร่พร้อมเก็บ {n} แปลง','Field crops ready · {n} plots'],one:['ผลผลิตในไร่พร้อมเก็บแล้ว','The field crops are ready']},
 orchard:{ic:'basket',go:'farm:field',lb:['สวนผลไม้','Orchard'],row:['ผลไม้ในสวนพร้อมเก็บ {n} แปลง','Orchard fruit ready · {n} plots'],one:['ผลไม้ในสวนพร้อมเก็บแล้ว','The orchard fruit is ready']},
 veg:{ic:'basket',go:'farm:garden',lb:['สวนผัก','Garden'],row:['ผักในสวนพร้อมเก็บ {n} แปลง','Vegetables ready · {n} beds'],one:['ผักในสวนพร้อมเก็บแล้ว','The vegetables are ready to pick']},
 trap:{ic:'fish',go:'go:fish',lb:['ไซปลา','Fish traps'],row:['ปลาในไซพร้อมเก็บ {n}','Fish traps ready · {n}'],one:['ปลาในไซพร้อมเก็บแล้ว','The fish traps are ready']},
 line:{ic:'fish',go:'go:fish',lb:['เบ็ดราว','Set lines'],row:['ปลาที่เบ็ดราวพร้อมเก็บ {n}','Set lines ready · {n}'],one:['ปลาที่เบ็ดราวพร้อมเก็บแล้ว','The set lines are ready']},
 loom:{ic:'shuttle',go:'go:weave',lb:['กี่ทอผ้า','Looms'],row:['ผ้าบนกี่ทอเสร็จแล้ว {n} ผืน','Cloth finished · {n}'],one:['ผ้าบนกี่ทอเสร็จแล้ว','The cloth on the loom is finished']},
 cook:{ic:'mortar',go:'go:cook',lb:['ส้มตำ','Som tam'],row:['ส้มตำพร้อมเก็บ {n}','Som tam ready · {n}'],one:['ส้มตำพร้อมเก็บแล้ว','The som tam is ready']}};
const ORDER=['rice','field','orchard','veg','trap','line','loom','cook'],PK={p:'rice',f:'field',o:'orchard',b:'veg'};
const TX={sec:['พร้อมเก็บ','Ready to collect'],sum:['มีของพร้อมเก็บ: {x}','Ready to collect: {x}'],isNew:['ใหม่','New'],to:['ไปที่นั่น','Go there'],lab:['ไปเก็บ','Go']};
const L=()=>G.lang&&G.lang()=='en'?1:0,tx=(k,p)=>{let s=TX[k][L()];return p?s.replace(/\{(\w+)\}/g,(m,n)=>p[n]==null?m:p[n]):s;};
const cx=(c,k,p)=>{let s=CAT[c][k][L()];return p?s.replace(/\{(\w+)\}/g,(m,n)=>p[n]==null?m:p[n]):s;};
const lbl=c=>CAT[c].lb[L()];
const F=()=>G.farm,J=()=>G.job;
let hold={};
const st={last:0,loaded:false,fetching:false,seen:{},told:{},ann:{},boot:false,sig:'',idleAt:0,annClosed:0,wasAnn:false};
const numOk=v=>typeof v=='number'&&isFinite(v);
const farmOn=()=>{try{return !!(F()&&F().on&&F().on());}catch(e){return false;}};
const eligible=()=>{try{const a=G.acct;return !!(a&&a.ready&&a.uid&&farmOn());}catch(e){return false;}};
/* ---------- นับของพร้อมเก็บ ---------- */
function items(){const out=[];if(!eligible())return out;const f=F(),t=f.now&&f.now();if(!numOk(t))return out;
 try{const P=(f.S&&f.S.plots)||{};Object.keys(P).forEach(id=>{const p=P[id],c=PK[id[0]];if(!p||!p.c||!c||!numOk(p.r))return;if(f.stage(p,t)>=5)out.push({c,key:id+':'+p.r});});}catch(e){}
 try{const j=J();if(j&&j.on&&j.view)['fish','cook','weave'].forEach(k=>{if(!j.on(k))return;const v=j.view(k);if(!v||!v.slots)return;
  Object.keys(v.slots).forEach(sn=>{const S0=v.slots[sn];(S0&&S0.list||[]).forEach((x,i)=>{if(!x)return;if(!(x.ready||(numOk(x.r)&&x.r<=t)))return;
   const c=k=='cook'?'cook':sn=='trap'?'trap':sn=='line'?'line':k=='weave'?'loom':null;if(c)out.push({c,key:k+sn+i+':'+x.r});});});});}catch(e){}
 return out;}
const count=it=>{const o={};it.forEach(x=>{o[x.c]=(o[x.c]||0)+1;});return o;};
/* ---------- รีเฟรช (ไม่เกินทุก 10 นาที · เฉพาะหน้าเปิดอยู่) ---------- */
function refresh(){if(st.fetching)return;st.fetching=true;st.last=performance.now();const f=F(),j=J();
 const jobs=()=>{if(!j||!j.on)return Promise.resolve();const go=()=>Promise.all(['fish','cook','weave'].filter(k=>j.on(k)).map(k=>j.load(k).catch(()=>null)));
  return (j.S&&j.S.st?Promise.resolve():(j.refresh?j.refresh():Promise.resolve())).then(go,go);};
 Promise.resolve(f.state()).catch(()=>null).then(jobs,jobs).catch(()=>null).then(()=>{st.loaded=true;st.fetching=false;st.last=performance.now();tick(true);});}
document.addEventListener('h2-farm',e=>{const d=e&&e.detail;if(d&&d.fn=='farm'&&d.op=='state')st.last=performance.now();});   /* ทุ่ง/แผ่นโหลด state เองแล้ว = นับเป็นข้อมูลใหม่ */
/* ---------- ว่างพอขึ้น toast ---------- */
function idle(){try{const a=G.app,s=a&&a.state;if(!a||a.busy||['hub','village','farm'].indexOf(s)<0||$('loading'))return false;
 if(!G.HUD||!G.HUD.mode||G.HUD.mode=='none')return false;
 if((G.sheet&&G.sheet.stack&&G.sheet.stack.length)||(G.curtain&&G.curtain.isOn&&G.curtain.isOn()))return false;
 for(const m of [G.JMG,G.FMG,G.JV3,G.FQ3])if(m&&m.active&&m.active())return false;
 if(document.querySelector('#jmg,#screen .h2mgw,.h2cfw,#gacha.on,.annw'))return false;const l=$('h2layer');if(l&&l.childElementCount)return false;
 if(G.CW&&G.CW.hidden)return false;const sc=G.SC&&G.SC[s];if(sc&&sc.walking&&sc.walking())return false;
 if(G.SC.farm&&G.SC.farm.mgP)return false;return true;}catch(e){return false;}}
/* ป๊อปอัปประกาศ 4 อาชีพ: ขึ้นอยู่/กำลังจะขึ้น (วันนี้ยังไม่เคยขึ้นและยังไม่ปิดถาวร) = รอ · ปิดแล้วรออีก 1.2 วิ */
function annHold(){const A=G.ANN;if(!A)return false;try{if(A.isOpen()){st.wasAnn=true;return true;}
 if(st.wasAnn){st.wasAnn=false;st.annClosed=performance.now();}
 if(performance.now()-st.annClosed<AFTER_ANN)return true;
 if(!A.live())return false;let o=null;try{o=JSON.parse(G.S.raw('mgb.ann')||'null');}catch(e){}o=o&&o.id===A.cfg.id?o:{};
 return !(o.off||o.d===A._day(A._now()));}catch(e){return false;}}
/* ---------- toast ---------- */
function say(it){const fresh=it.filter(x=>!st.told[x.key]);if(!fresh.length)return;
 const cn=count(fresh),cats=ORDER.filter(c=>cn[c]);let msg;
 if(!st.boot||cats.length>1){const all=st.boot?cn:count(it);msg=tx('sum',{x:ORDER.filter(c=>all[c]).map(c=>lbl(c)+' '+all[c]).join(' · ')});}
 else msg=cx(cats[0],'one');
 st.boot=true;it.forEach(x=>{st.told[x.key]=1;});   /* บอกแล้ว (ทอสต์) · จุดแดงยังอยู่จนเปิดกระดิ่ง */
 try{G.toast(msg,4200,'basket');}catch(e){}
 const e=$('hbell');if(e&&e.classList.contains('on')){e.classList.remove('ring');void e.offsetWidth;e.classList.add('ring');}
 try{G.BELL&&G.BELL.paint();}catch(x){}}
function tick(force){try{if(!eligible()){if(st.sig){st.sig='';try{G.BELL&&G.BELL.paint();}catch(e){}}return;}
 if(!document.hidden&&(!st.fetching)&&(!st.last||performance.now()-st.last>MS10)){const s=G.app&&G.app.state;if(s&&['hub','village','farm'].indexOf(s)>=0&&!G.app.busy&&!$('loading')&&G.farm.now&&numOk(G.farm.now()))refresh();}
 if(!st.loaded)return;const it=items(),sg=it.map(x=>x.key).sort().join('|');
 if(sg!==st.sig){st.sig=sg;const live={};it.forEach(x=>{live[x.key]=1;});['seen','told'].forEach(n=>Object.keys(st[n]).forEach(k=>{if(!live[k])delete st[n][k];}));try{G.BELL&&G.BELL.paint();}catch(e){}}
 if(!st.boot&&!it.length&&idle()&&!annHold())st.boot=true;   /* เปิดแอปแล้วว่าง ไม่มีของพร้อม = รอบสรุปผ่านไปแล้ว · ต่อไปเป็นข้อความสั้นรายหมวด */
 if(it.some(x=>!st.told[x.key])){if(!idle()||annHold()){return;}
  if(!st.idleAt){st.idleAt=performance.now();return;}if(performance.now()-st.idleAt<900)return;st.idleAt=0;say(it);}else st.idleAt=0;}catch(e){console.warn('rdy',e&&e.message);}}
setInterval(tick,1000);
/* ---------- ไปที่นั่น ---------- */
function nav(c){const g=CAT[c]&&CAT[c].go;if(!g||!G.app||G.app.busy)return;const s=G.app.state,farm=g.indexOf('farm:')===0,view=farm?g.slice(5):null;
 if(s=='farm'&&farm){G.act('farm-view:'+view);return;}
 if(s=='village'){G.act(g);return;}
 if(s=='farm'||s=='hub'){const lb=s=='farm'?[G.T('h2c.back'),'home','']:['ไปหมู่บ้านยาย','home','ชุมทาง → บ้านยาย'];
  Promise.resolve(G.go('village',{label:lb})).then(ok=>{if(ok&&G.app.state=='village'&&!G.app.busy)G.act(g);});}}
G.UIACT=G.UIACT||{};G.UIACT['rdy-go']=c=>{if(G.sheet&&G.sheet.closeAll)G.sheet.closeAll();nav(c);};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
G.RDY={st,items,count,eligible,refresh,tick,nav,CAT,
 any:()=>items().length>0,
 unseen:()=>items().some(x=>!st.seen[x.key]),
 /* เปิดแผ่น: จำรายการใหม่ไว้โชว์ป้าย "ใหม่" ตลอดที่แผ่นเปิด แล้วนับว่าเห็นแล้ว (จุดแดงดับ) */
 open(){hold={};items().forEach(x=>{if(!st.seen[x.key])hold[x.key]=1;st.seen[x.key]=1;st.told[x.key]=1;});setTimeout(()=>{try{G.BELL&&G.BELL.paint();}catch(e){}},0);},
 release(){hold={};},
 /* แถวในแผ่นกระดิ่ง (ส่วน "พร้อมเก็บ") · '' = ไม่มี */
 rows(){const it=items();if(!it.length)return '';const cn=count(it),nw={};it.forEach(x=>{if(!st.seen[x.key]||hold[x.key])nw[x.c]=1;});
  return '<div class="hbs">'+esc(tx('sec'))+'</div>'+ORDER.filter(c=>cn[c]).map(c=>'<button type="button" class="hbn hban hbrd" data-act="rdy-go:'+c+'"><div class="hbnh">'+(window.ic?ic(CAT[c].ic,15):'')+' '+esc(cx(c,'row',{n:cn[c]}))+'</div><div class="hbnp">'+esc(tx('to'))+'</div>'+(nw[c]?'<span class="hbnew">'+esc(tx('isNew'))+'</span>':'')+'</button>').join('');}};
})();
