/* CAREERS C1 — ตัวควบคุมอาชีพอีสาน G.job (คนหาปลา fish · แม่ค้าส้มตำ cook · ช่างทอ weave + ร้านตัดชุด tailor)
   ไฟล์นี้ = เจ้าของสวิตช์ฝั่งไคลเอนต์ + แผ่นกรอบกลาง (stub) · แผ่น/มินิเกมเฉพาะอาชีพ (P1 K1 W1 · C2 ui/jmg.js) ต่อยอดที่นี่
   ตัวเลข/สิทธิ์/เวลา/ราคาทุกอย่างมาจากเซิร์ฟเวอร์ (job.state) — ไม่คิดเอง · เรียกผ่าน G.farm.job* (acct/farm_api.js · op 'job.*')
   G.job.on(k,'isan')  เปิดอยู่ไหม: fish|cook|weave จาก job.state (jobs[k].on ∧ on) · tailor = weave · toss = true เสมอ (เจ้าของ: หมุดลานทอยขึ้นตลอด)
   G.job.spot(k,a)     ถึงจุดในหมู่บ้าน (village_jobs.js IS.arrive) → เปิดแผ่นของอาชีพนั้น · tailor เปิดแท็บตัดชุดของ weave
   G.job.refresh()     ดึง job.state ใหม่ → emit 'job-avail' เมื่อสวิตช์เปลี่ยน (village.js วาดหมุดใหม่)
   G.job.name(id) / ico(id)  ชื่อ/ไอคอนสินค้า เครื่องมือ ชุด (ไม่มีชื่อ = คำกลาง ไม่โชว์รหัส)
   G.job.run(k,id,slot,n)  ทำงาน: act มี mg + G.JMG.play (C2) → job.mgStart → เล่น → job.start|make พร้อม mg · ไม่มีตัวเล่น/ข้าม = คุณภาพฐาน
   เหตุการณ์ (document): 'job-avail' {on:{fish,cook,weave,tailor}} · 'job-done' {op,k,res} หลัง op สำเร็จ
   replay: ทุก op เขียนใช้ rid ต่อการกด · เน็ตหลุด → จำ rid ไว้ กดซ้ำ = rid เดิม (เซิร์ฟเวอร์คืนผลเดิม ไม่ทำซ้ำ) */
(function(){
'use strict';
const G=window.G=window.G||{};
if(G.job&&G.job._c1)return;
const F=()=>G.farm,U=()=>G.H2UI,T=(k,p)=>G.T(k,p);
const KEYS=['fish','cook','weave'],ICO={fish:'fish',cook:'papaya',weave:'shuttle',tailor:'shirt'};
const S={st:null,view:{},cur:null,tab:{},busy:false,rid:{},sig:null,t:0,n:{},pv:{}};
const E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const N=n=>U()?U().N(n):String(n);
const has=k=>!!(G.STR&&G.STR.D&&G.STR.D[k]);
const emit=(n,d)=>{try{document.dispatchEvent(new CustomEvent(n,{detail:d||null}));}catch(e){}};
const jk=k=>k=='tailor'?'weave':k;
/* ---------- ชื่อ/ไอคอน (ไม่โชว์รหัสดิบ) ---------- */
function name(id){for(const p of ['h2c.t.','h2c.c.','job.a.'])if(has(p+id))return T(p+id);return T('job.unk');}
function ico(id){return (window.JOBIC&&window.JOBIC[id])||'sprout';}
function errMsg(code){const a='job.e.'+code,b='h2c.e.'+code;return T(has(a)?a:has(b)?b:'h2c.e.other');}
const toast=(txt,icon,ms)=>G.toast&&G.toast(txt,ms||2400,icon||'check');
const errToast=e=>{if(!e)return;toast(e.net?T('h2c.e.net'):errMsg(e.code),e.net?'rain':'lock',3000);};
/* ---------- สวิตช์ ---------- */
function on(k,r){if(k=='toss')return true;if(r&&r!='isan')return false;if(!F()||!F().on())return false;
 const j=S.st&&S.st.jobs&&S.st.jobs[jk(k)];return !!(j&&j.on===1&&j.data!==0&&S.st.on!==0);}
const sigOf=()=>['fish','cook','weave','tailor'].map(k=>on(k,'isan')?1:0).join('');
function setSt(r){S.st=r;const sg=sigOf();if(S.sig!==sg){const first=S.sig==null;S.sig=sg;if(!first||sg.indexOf('1')>=0)emit('job-avail',{on:{fish:on('fish'),cook:on('cook'),weave:on('weave'),tailor:on('tailor')}});}}
let rf=null;
function refresh(){if(rf)return rf;if(!F()||!F().on()){if(S.st){S.st=null;setSt(null);}return Promise.resolve(null);}
 rf=F().jobState().then(r=>{S.t=performance.now();setSt(r);return r;}).catch(e=>{if(e&&e.code=='off'&&S.st){S.st.on=0;setSt(S.st);}return null;}).finally(()=>{rf=null;});return rf;}
async function load(k){const kk=jk(k);const r=await F().jobState(kk);S.t=performance.now();if(r.job)S.view[kk]=r.job;setSt(r);return r.job||null;}
/* ---------- สถานะรอบ ---------- */
const inv=()=>(F()&&F().S.me&&F().S.me.inv)||{};
const haveN=id=>(inv()[id]&&inv()[id].n)||0,haveQ=id=>(inv()[id]&&inv()[id].q1)||0;
const maxN=a=>{let m=10;Object.keys(a.in||{}).forEach(c=>{m=Math.min(m,Math.floor(haveN(c)/a.in[c]));});return Math.max(0,m);};   /* ทำได้สูงสุดกี่ชุดจากของที่มี (≤10) */
const nowS=()=>U()&&U().now?U().now():null;
/* ---------- ทำ op เขียน (กันกดซ้ำ · rid เดิมเมื่อเน็ตหลุด) ---------- */
const mkRid=()=>{let r='j';try{const a=new Uint8Array(12);crypto.getRandomValues(a);a.forEach(b=>{r+=(b%36).toString(36);});}catch(e){for(let i=0;i<12;i++)r+=Math.floor(Math.random()*36).toString(36);}return r;};
async function go(key,fn,after){if(S.busy)return null;S.busy=true;const old=S.rid[key],rid=old&&F().pending&&F().pending.has(old)?old:mkRid();   /* rid เดิมใช้ซ้ำเฉพาะที่ยังค้างรอ heal · heal ไปแล้ว = การกดใหม่ใช้ rid ใหม่ */
 try{const r=await fn(rid);delete S.rid[key];if(after)after(r);emit('job-done',{op:key,res:r});return r;}
 catch(e){if(e&&e.net)S.rid[key]=rid;else delete S.rid[key];if(!(e&&e.quiet))errToast(e);if(e&&(e.code=='off'||e.code=='not-ready'||e.code=='slot-busy'))await refresh();return null;}
 finally{S.busy=false;if(S.cur)await reopen();}}
const gotTxt=g=>Object.keys(g||{}).map(c=>name(c)+' ×'+N(g[c])).join(' · ');
function afterMade(r){if(r&&r.sell)pT=0;const g=r&&r.got||{};if(Object.keys(g).length)toast(T('job.got',{x:gotTxt(g)}),ico(Object.keys(g)[0]));if(r&&r.q1&&Object.keys(r.q1).length)toast(T('job.gotQ'),'sparkle',2600);
 if(r&&r.sell&&r.sell.got!=null)toast(T('job.served',{n:N(r.sell.got)}),'coin');}
/* มินิเกม: มีตัวเล่น (G.JMG.play · C2) → mgStart → เล่น → ส่ง {sid,h} · ไม่มี/ล้มเหลว = null (คุณภาพฐาน)
   V3D: ภาพในฉากหมู่บ้าน = o.view ของ G.JMG (สัญญาเดียวกับ F3) จาก G.JV3.view (scenes/village_jmg3.js) · ไม่อยู่หมู่บ้าน/สร้างไม่ได้ = null → ภาพ 2D เดิม · V.end ปิดฉากเสมอ */
async function playMg(k,id,slot){const a=S.view[jk(k)]&&S.view[jk(k)].acts[id];if(!a||!a.mg||!(G.JMG&&G.JMG.play))return null;
 try{const m=await F().jobMgStart(jk(k),id,slot);const V=G.JV3&&G.JV3.view?G.JV3.view({ev:m.ev,kind:m.mg,job:jk(k)}):null;let h;try{h=await G.JMG.play({ev:m.ev,ttl:m.ttl,minMs:m.minMs,kind:m.mg,view:V?V.view:undefined});}finally{if(V)V.end(h);}const hh=Array.isArray(h)?h:h&&h.h;return Array.isArray(hh)&&hh.length?{sid:m.sid,h:hh}:null;}
 catch(e){if(e&&e.code=='no-mg')return null;errToast(e);throw Object.assign(new Error('mg'),{quiet:true,code:e&&e.code,net:!!(e&&e.net)});}}   /* mgStart พลาด = เตือนครั้งเดียวแล้วยกเลิก (ไม่เล่นต่อ/ไม่ส่งซ้ำ) */
const J=G.job=Object.assign(G.job||{},{_c1:1,S,KEYS,on,refresh,load,name,ico,errMsg,
 any:()=>['fish','cook','weave'].some(k=>on(k)),
 view:k=>S.view[jk(k)]||null,
 /* ถึงจุด (village_jobs.js IS.arrive) */
 spot(k,a,r){if(!on(k,r||'isan'))return false;J.open(k);return true;},
 async open(k){const kk=jk(k);if(!on(kk))return;try{await load(kk);}catch(e){errToast(e);return;}
  S.cur=kk;S.tab[kk]=k=='tailor'?'tailor':(S.tab[kk]&&S.tab[kk]!='tailor'?S.tab[kk]:'work');await prices();
  if(U().sheet.isOpen('h2-job'))U().set('job',vmOf(kk));else U().open('job',vmOf(kk),{onClose:()=>{if(S.cur==kk)S.cur=null;}});},
 close(){if(S.cur){U().sheet.close('h2-job');S.cur=null;}},
 /* ทำงานทั้งก้อน (เริ่มช่อง start / ทำทันที make / ส่งลูกค้า make+slot) */
 async run(k,id,slot,n){const kk=jk(k);if(!S.view[kk]){try{await load(kk);}catch(e){errToast(e);return null;}}const a=S.view[kk]&&S.view[kk].acts[id];if(!a)return null;const key=['run',kk,id,slot,n].join('|');
  const v=S.view[kk],nw=nowS(),why=!a.ok?'skill':(a.tool&&!(v.tools[a.tool]&&v.tools[a.tool].has))?'tool':(a.t=='slot'&&v.slots[a.slot]&&v.slots[a.slot].list[slot])?'slot-busy':(a.next&&nw!=null&&a.next>nw)?'cool':Object.keys(a.in||{}).some(c=>haveN(c)<a.in[c]*(a.t=='slot'?1:(n||1)))?'not-enough':null;
  if(why){errToast({code:why});return null;}   /* ตรวจก่อนเล่นมินิเกม: ไม่ให้เล่นแล้วค่อยพลาด */
  return go(key,async rid=>{const mg=await playMg(kk,id,a.t=='slot'||slot!=null?slot:null);
   return a.t=='slot'?F().jobStart(kk,id,slot,mg,rid):F().jobMake(kk,id,n||1,slot,mg,rid);},r=>{if(a.t!='slot')afterMade(r);else toast(T('job.started'),ico(id));});},
 collect(k,slot){const kk=jk(k);return go(['col',kk,slot].join('|'),rid=>F().jobCollect(kk,slot,rid),afterMade);},
 gather(k,id){const kk=jk(k);return go(['gat',kk,id].join('|'),rid=>F().jobGather(kk,id,rid),afterMade);},
 buy(k,id,n){const kk=jk(k);return go(['buy',kk,id,n||1].join('|'),rid=>F().jobBuy(kk,id,n||1,rid),()=>toast(T('job.bought'),ico(id)));},
 tailor(id){return go(['tai',id].join('|'),rid=>F().jobTailor(id,rid),()=>toast(T('job.tailored'),ico(id)));}});
let pT=0;async function prices(){if(F().S.prices&&performance.now()-pT<60000)return;try{await F().prices();pT=performance.now();}catch(e){}}   /* ราคา/ความสด/คุณภาพของสินค้า (market prices) ใช้ในแท็บของในคลัง */
async function reopen(){if(!S.cur||!U().sheet.isOpen('h2-job'))return;try{await load(S.cur);}catch(e){}if(S.cur=='cook')await prices();if(S.cur)U().set('job',vmOf(S.cur));}
/* ---------- view-model (จาก job.state ล่าสุด) ---------- */
function vmOf(kk){const v=S.view[kk];return {k:kk,v,tab:S.tab[kk]||'work',inv:inv(),now:nowS()};}
/* ---------- หน้าจอ (แผ่นของแต่ละอาชีพ · P1 ปลา · K1 ส้มตำ · W1 ทอผ้า+ตัดชุด) ---------- */
const L={
 'job.fish.catch':['จับปลาเอง','Catch by hand'],'job.catch.pool':['อาจได้ {x}','May catch {x}'],
 'job.bait':['เหยื่อปลา','Bait'],'job.baitLeft':['เก็บฟรีได้อีก {l}/{m} วันนี้','{l}/{m} free gathers left today'],
 'job.noTrap':['ยังไม่มีไซ ซื้อไซก่อนจึงดักปลาได้','No trap yet · buy one to set it'],'job.buyTrap':['ซื้อไซเพิ่ม','Buy another trap'],
 'job.min':['{m} นาที','{m} min'],'job.hr':['{h} ชม.','{h} h'],'job.hm':['{h} ชม. {m} นาที','{h} h {m} min'],'job.dur':['ใช้เวลา {t}','Takes {t}'],
 'job.setLine':['ใส่เบ็ดราว','Set line'],'job.setTrap':['ดักไซ','Set trap'],
 'job.capFull':['ขายเต็มเพดานวันนี้แล้ว ส่งลูกค้าไม่ได้จนถึงพรุ่งนี้','Sell limit reached today · no serving until tomorrow'],
 'job.capBtn':['เต็มเพดาน','Limit reached'],'job.recipes':['สูตรอาหาร','Recipes'],'job.makeN':['ทำ ×{n}','Make ×{n}'],
 'job.mgFirst':['ทำหลายจาน เล่นมินิเกมครั้งเดียว โบนัสคุณภาพดีให้จานแรก','Several dishes · one minigame, the quality bonus applies to the first dish'],
 'job.lackBtn':['ของไม่พอ','Not enough'],
 'job.season':['เครื่องปรุง','Seasoning'],'job.buyN':['ซื้อ ×{n}','Buy ×{n}'],
 'job.weaveNow':['เริ่มทอ','Weave'],'job.noLoom':['กี่เต็ม','Looms full'],'job.loomFree':['ว่าง · เลือกผ้าด้านล่าง','Free · pick a cloth below'],
 'job.cloth':['ผ้าที่ทอได้','Cloth to weave'],'job.thread':['ด้ายและสีย้อม','Thread and dye'],'job.readyN':['พร้อมเก็บ {n}','{n} ready'],
 'job.goodN':['คุณภาพดี {a}/{b}','Good quality {a}/{b}'],'job.goldNote':['ผ้าคุณภาพดีครบ = ขอบทอง (ตัดใหม่ได้ 1 ครั้ง)','All cloth good quality = gold trim (remake once)'],
 'job.preview':['ดูตัวอย่าง','Preview'],'job.pvNote':['ใส่ได้ที่หน้าตัวละคร หมวดชุดทอเอง','Wear it on the character page, handwoven group'],
 'job.sl.shirt':['เสื้อ','Shirt'],'job.sl.pants':['กางเกง/ผ้านุ่ง','Pants / skirt'],'job.sl.acch':['ผ้าโพกหัว/หมวก','Headwear'],
 'job.tailorHint':['ผ้าจากกี่ของตัวเอง + ค่าจ้างเหรียญหลัก','Your own cloth + a main-coin fee'],
 };
const WHY={day:'day',lack:'not-enough',cap:'cap-full',cool:'cool',tool:'tool',lv:'skill',busy:'slot-busy',own:'owned'};
function install(){const H=U();if(!H||!H.V)return false;
 if(G.STR&&G.STR.D)for(const k in L)if(!G.STR.D[k])G.STR.D[k]=L[k];
 if(H.V.job)return true;
 const {tg,bar,chip,lockT,coin}=H,ic=window.ic;
 if(!document.getElementById('jb-css')){const s=document.createElement('style');s.id='jb-css';
  s.textContent='.jb-h{margin-top:12px}.jb-ctl{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:5px}.jb-n{min-width:26px;text-align:center;font-weight:700;font-variant-numeric:tabular-nums}'+
  '.jb-ban{margin:8px 0 2px;padding:8px 10px;border-radius:10px;background:rgba(160,80,58,.4);border:1px solid #f3c9a0;font-size:12.5px;line-height:1.35}'+
  '.jb-pv{margin:6px 0 2px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}.jb-pv svg{width:92px;height:60px;border-radius:8px;border:1px solid rgba(236,210,138,.5);background:rgba(0,0,0,.25)}'+
  '.jb-sum .chip{white-space:nowrap}.jb-ctl .chip{font-size:12px;min-height:34px;padding:0 9px}';
  document.head.appendChild(s);}
 const btn=(txt,act,cls)=>'<span class="chip '+(cls||'')+'" data-act="'+act+'" role="button">'+txt+'</span>';
 const nop=(txt,why)=>btn(txt,'job-nop:'+why,'lock');
 const row=(ico2,title,sub,right,ctl)=>'<div class="h2mrow"><div class="h2ci" style="width:40px;height:40px">'+ic(ico2,20)+'</div><div class="nm"><b>'+E(title)+'</b><span class="sd">'+(sub||'')+'</span>'+(ctl?'<div class="jb-ctl">'+ctl+'</div>':'')+'</div><div class="sum jb-sum" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end">'+(right||'')+'</div></div>';
 const head=(t,r)=>'<div class="h2row sb jb-h"><b>'+t+'</b>'+(r||'')+'</div>';
 const qchip=id=>haveQ(id)>0?tg(T('job.q1',{n:haveQ(id)}),'ok','sparkle'):'';
 const durT=m=>m>=60?(m%60?T('job.hm',{h:Math.floor(m/60),m:m%60}):T('job.hr',{h:m/60})):T('job.min',{m:m});
 const pr0=()=>F().S.prices,capFull=()=>{const p=pr0();return !!(p&&p.cap&&p.cap.left<=0);};
 const ingr=(inn,k)=>Object.keys(inn||{}).map(c=>{const n=inn[c]*(k||1);return '<span style="'+(haveN(c)>=n?'':'color:#ffb09a')+'">'+E(name(c))+' '+N(haveN(c))+'/'+N(n)+'</span>';}).join(' · ');
 const enough=(inn,k)=>Object.keys(inn||{}).every(c=>haveN(c)>=inn[c]*(k||1));
 const toolMiss=(v,a)=>!!(a.tool&&!(v.tools[a.tool]&&v.tools[a.tool].has));
 const cooling=(a,now)=>!!(a.next&&now!=null&&a.next>now);
 const readyOf=(x,now)=>!!(x&&(x.ready||(now!=null&&x.r<=now)));
 const readyAll=(v,now)=>Object.keys(v.slots||{}).reduce((s,sn)=>s+v.slots[sn].list.filter(x=>readyOf(x,now)).length,0);
 const collectBar=(v,now)=>{const n=readyAll(v,now);return n>1?'<div class="h2row sb jb-h"><b>'+T('job.readyN',{n:n})+'</b>'+btn(T('job.collectAll'),'job-collect:all','sel')+'</div>':'';};
 const buyBtns=(v,id)=>{const s=(v.shop||{})[id];if(!s)return '';if(s.lv>v.lv)return nop(T('job.lvNeed',{n:s.lv}),'lv');
  return btn(T('job.buyN',{n:1})+' '+coin(s.p),'job-buy:'+id+':1')+btn(T('job.buyN',{n:5})+' '+coin(s.p*5),'job-buy:'+id+':5');};
 /* ช่อง (เบ็ดราว/ไซ/กี่): free(i) = ปุ่มของช่องว่าง */
 function slotRows(v,sn,now,free){const S0=v.slots[sn];if(!S0)return '';let h='';
  S0.list.forEach((x,i)=>{if(!x){h+=row('sprout',T('job.free'),free.sub||'',free.btn(i));return;}
   const rdy=readyOf(x,now),outs=Object.keys(x.out||{});
   h+=row(rdy||sn=='loom'?ico(outs[0]):ico(x.id),name(x.id),(rdy||sn=='loom'?outs.map(c=>E(name(c))+' ×'+x.out[c]).join(' · '):'')+(x.q?' '+tg(T('job.q'),'ok','sparkle'):''),rdy?btn(T('job.collect'),'job-collect:'+sn+i,'sel'):lockT(x.r,'s'+sn+i));});
  return h;}
 const instBtn=(v,id,a,now,k,mk)=>!a.ok?nop(T('job.lvNeed',{n:a.lv}),'lv'):toolMiss(v,a)?nop(E(name(a.tool)),'tool'):cooling(a,now)?lockT(a.next,'c'+id):!enough(a.in,k)?nop(T('job.lackBtn'),'lack'):btn(mk?T('job.makeN',{n:k}):E(name(id)),'job-make:'+id+':'+k,'sel');
 /* ---------- P1 คนหาปลา ---------- */
 function fish(vm){const v=vm.v,now=vm.now,A=v.acts;let h=collectBar(v,now);
  h+=head(T('job.fish.catch'));
  ['yo','rod'].forEach(id=>{const a=A[id];if(!a)return;h+=row(ico((a.pool||[])[0]||id),name(id),(a.pool?T('job.catch.pool',{x:a.pool.map(c=>E(name(c))).join(' · ')})+'<br>':'')+ingr(a.in),instBtn(v,id,a,now,1));});
  const g=(v.gather||{}).mat_bait;
  h+=head(T('job.bait'),'<span class="t" style="font-size:11px">'+T('job.have',{n:N(haveN('mat_bait'))})+'</span>');
  h+=row(ico('mat_bait'),name('mat_bait'),g?T('job.baitLeft',{l:g.left,m:g.day}):'',g&&g.left>0?btn(T('job.gather',{n:g.n,l:g.left}),'job-gather:mat_bait'):btn(T('job.gatherDone'),'job-nop:day','lock'),buyBtns(v,'mat_bait'));
  const line=v.acts.line,trap=v.acts.trap;
  if(v.slots.line)h+=head(T('job.slot.line')+' '+v.slots.line.list.length+'/'+v.slots.line.max)+slotRows(v,'line',now,{sub:line?T('job.dur',{t:durT(line.min)}):'',btn:i=>line.ok?btn(T('job.setLine'),'job-start:line:'+i):nop(T('job.lvNeed',{n:line.lv}),'lv')});
  if(v.slots.trap){const S0=v.slots.trap,ts=(v.shop||{}).f_trap;
   h+=head(T('job.slot.trap')+' '+S0.list.length+'/'+S0.max);
   if(!S0.list.length)h+=row('trap',T('job.noTrap'),'',ts&&!ts.has?btn(T('job.buy')+' '+coin(ts.p),'job-buy:f_trap:1','sel'):'');
   else h+=slotRows(v,'trap',now,{sub:trap?T('job.dur',{t:durT(trap.min)}):'',btn:i=>trap&&trap.ok?btn(T('job.setTrap'),'job-start:trap:'+i):nop(T('job.lvNeed',{n:trap?trap.lv:1}),'lv')});
   if(ts&&S0.list.length&&S0.list.length<S0.max)h+=row('trap',T('job.buyTrap'),'',btn(T('job.buy')+' '+coin(ts.p),'job-buy:f_trap:1'));}
  return h;}
 /* ---------- K1 แม่ค้าส้มตำ ---------- */
 function cook(vm){const v=vm.v,now=vm.now,q=v.queue||{o:[],max:0},cap=capFull();let h='';
  const nxt=q.next&&!(now!=null&&q.next<=now);
  h+=head(T('job.queue',{n:q.o.length,m:q.max}),nxt?'<span class="t" style="font-size:11px">'+T('job.queueNext')+' '+lockT(q.next,'q')+'</span>':q.o.length>=q.max?'<span class="t" style="font-size:11px">'+T('job.queueFull')+'</span>':'');
  if(cap)h+='<div class="jb-ban" role="status">'+T('job.capFull')+'</div>';
  h+=q.o.length?q.o.map((id,i)=>{const a=v.acts[id]||{},o=Object.keys(a.out||{})[0];
   const r=toolMiss(v,a)?nop(E(name(a.tool)),'tool'):!enough(a.in,1)?nop(T('job.lackBtn'),'lack'):cap?nop(T('job.capBtn'),'cap'):cooling(a,now)?lockT(a.next,'c'+id+i):btn(T('job.serve'),'job-serve:'+id+':'+i,'sel');
   return row(ico(o||id),name(o||id),ingr(a.in,1)+(vm.inv&&haveN(o)>0?'<br>'+T('job.have',{n:haveN(o)})+' '+qchip(o):''),r);}).join(''):'<div class="t" style="margin-top:6px">'+T('job.queueNone')+'</div>';
  h+=head(T('job.recipes'));
  Object.keys(v.acts).forEach(id=>{const a=v.acts[id],o=Object.keys(a.out||{})[0],k=Math.max(1,Math.min(S.n[id]||1,10)),can=a.ok&&!toolMiss(v,a);
   const ctl=can?btn('&minus;','job-n:'+id+':-1','')+'<span class="jb-n" aria-live="polite">'+k+'</span>'+btn('+','job-n:'+id+':1',''):'';
   h+=row(ico(o||id),name(id),ingr(a.in,k)+(haveN(o)>0?'<br>'+T('job.have',{n:haveN(o)})+' '+qchip(o):''),instBtn(v,id,a,now,k,1),ctl);});
  h+='<div class="t" style="font-size:11px;margin-top:6px">'+T('job.mgFirst')+'</div>';
  h+=head(T('job.season'),'<span class="t" style="font-size:11px">'+T('job.have',{n:N(haveN('mat_season'))})+'</span>')+row(ico('mat_season'),name('mat_season'),'',buyBtns(v,'mat_season'));
  return h;}
 /* ---------- W1 ช่างทอผ้า ---------- */
 function weave(vm){const v=vm.v,now=vm.now,S0=v.slots.loom;let h=collectBar(v,now);
  const fi=S0.list.findIndex(x=>!x);
  h+=head(T('job.slot.loom')+' '+S0.list.length+'/'+S0.max)+slotRows(v,'loom',now,{sub:T('job.loomFree'),btn:()=>''});
  h+=head(T('job.cloth'));
  Object.keys(v.acts).forEach(id=>{const a=v.acts[id],o=Object.keys(a.out||{})[0];
   const r=!a.ok?nop(T('job.lvNeed',{n:a.lv}),'lv'):toolMiss(v,a)?nop(E(name(a.tool)),'tool'):fi<0?nop(T('job.noLoom'),'busy'):!enough(a.in,1)?nop(T('job.lackBtn'),'lack'):btn(T('job.weaveNow'),'job-start:'+id+':'+fi,'sel');
   h+=row(ico(o||id),name(id),ingr(a.in,1)+'<br>'+T('job.dur',{t:durT(a.min)}),r);});
  h+=head(T('job.thread'));
  ['mat_thread','mat_dye'].forEach(id=>{if(v.shop[id])h+=row(ico(id),name(id),T('job.have',{n:N(haveN(id))}),buyBtns(v,id));});
  return h;}
 function shop(vm){const v=vm.v;let h='<div class="h2row jb-h"><b>'+T('job.goods')+'</b></div>';
  h+=Object.keys(v.shop||{}).map(id=>{const s=v.shop[id],cnt=s.max?s.has:s.have,done=s.max&&s.has>=s.max;return row(ico(id),name(id),T('job.have',{n:cnt||0}),done?tg(T('job.owned'),'ok','check'):s.lv>v.lv?nop(T('job.lvNeed',{n:s.lv}),'lv'):btn(T('job.buy')+' '+coin(s.p),'job-buy:'+id+':1'));}).join('');
  h+='<div class="h2row jb-h"><b>'+T('job.tools')+'</b></div>';
  h+=Object.keys(v.tools||{}).map(id=>{const t=v.tools[id];return row(ico(id),name(id),T('job.lvNeed',{n:t.lv}),t.has?tg(T('job.owned'),'ok','check'):t.lv>v.lv?nop(T('job.lvNeed',{n:t.lv}),'lv'):btn(T('job.buy')+' '+coin(t.cost),'job-buy:'+id+':1'));}).join('');return h;}
 function bag(vm){const v=vm.v,ids=Object.keys(v.goods||{}).filter(id=>haveN(id)>0);const pr=F().S.prices,gd=id=>pr&&pr.goods&&pr.goods[id];
  if(!ids.length)return '<div class="t" style="margin-top:10px">'+T('job.empty')+'</div>';
  return ids.map(id=>{const I=vm.inv[id],d=gd(id),fr=d&&d.fullH?(I.old>0?(I.full>0?tg(T('job.mixed',{f:I.full,o:I.old}),'old'):tg(T('job.wilt',{m:d.oldMul,o:d.oldH}),'old')):tg(T('job.fresh',{h:d.fullH}),'ok')):'';
   return row(ico(id),name(id),fr+' '+qchip(id),'<b>×'+N(I.n)+'</b>');}).join('')+(ids.some(id=>haveQ(id)>0)?'<div class="t" style="font-size:11px;margin-top:8px">'+T('job.qNote',{m:Math.max.apply(null,ids.map(id=>(gd(id)||{}).qm||1))})+'</div>':'');}
 /* ลายเรขาคณิตล้วน (ไม่ใช้ลายศักดิ์สิทธิ์) · ขอบทอง = เส้นทองรอบ */
 function swatch(id,gold){const m=/mudmee|sin/.test(id),kh=/khaoma/.test(id);let b='<rect width="92" height="60" fill="'+(m?'#3b2f5e':kh?'#c9b27a':'#e9dcc0')+'"/>';
  if(m)for(let y=0;y<4;y++)for(let x=0;x<6;x++)b+='<path d="M'+(8+x*15)+' '+(8+y*14)+' l6 6 l-6 6 l-6 -6z" fill="'+((x+y)%2?'#e8c97a':'#d9604a')+'"/>';
  else if(kh)for(let i=0;i<6;i++)b+='<rect x="'+(i*16)+'" width="8" height="60" fill="rgba(140,50,40,.55)"/><rect y="'+(i*11)+'" width="92" height="5" fill="rgba(140,50,40,.45)"/>';
  else for(let i=0;i<10;i++)b+='<rect y="'+(i*6)+'" width="92" height="2" fill="rgba(120,100,70,.25)"/>';
  if(gold)b+='<rect x="2" y="2" width="88" height="56" fill="none" stroke="#f2c94c" stroke-width="3"/>';
  return '<svg viewBox="0 0 92 60" role="img" aria-label="'+E(name(id))+'">'+b+'</svg>';}
 function tailor(vm){const v=vm.v,T0=v.tailor||{};let h='<div class="t" style="font-size:11px;margin-top:6px">'+T('job.tailorHint')+'</div>';
  h+=Object.keys(T0).map(id=>{const t=T0[id],cl=Object.keys(t.use),gold=cl.every(c=>haveQ(c)>=t.use[c]),ok=enough(t.use,1)&&(F().S.me&&F().S.me.coins!=null?F().S.me.coins>=t.fee:true),parts=Object.keys(t.parts||{});
   const needT=cl.map(c=>'<span style="'+(haveN(c)>=t.use[c]?'':'color:#ffb09a')+'">'+E(name(c))+' '+N(haveN(c))+'/'+t.use[c]+'</span> '+tg(T('job.goodN',{a:Math.min(haveQ(c),t.use[c]),b:t.use[c]}),haveQ(c)>=t.use[c]?'ok':'')).join('<br>');
   const sl=parts.map(p=>T('job.sl.'+t.parts[p])).join(' + ');
   const right=t.lv>v.lv?nop(T('job.lvNeed',{n:t.lv}),'lv'):t.own==2?tg(T('job.owned'),'ok','check'):t.own==1?(gold&&enough(t.use,1)?btn(T('job.remake')+' '+coin(t.fee),'job-tailor:'+id,'sel'):tg(T('job.owned'),'ok','check')):ok?btn(T('job.makeOut')+' '+coin(t.fee),'job-tailor:'+id,'sel'):nop(T('job.fee',{n:t.fee}),'lack');
   const pv=S.pv[id]?'<div class="jb-pv">'+parts.map(p=>swatch(p,t.own==2||gold)).join('')+'<span class="t" style="font-size:11px;flex:1 1 120px">'+T('job.pvNote')+'</span></div>':'';
   return row(ico(id),name(id),needT+'<br>'+(parts.length>1?T('job.parts',{a:E(name(parts[0])),b:E(name(parts[1]))}):E(sl))+' '+tg(T('job.selfwoven'),'')+(t.own==2?' '+tg(T('job.goldTrim'),'ok','sparkle'):'')+(t.own==1&&!gold?'<br><span style="opacity:.85">'+T('job.goldNote')+'</span>':'')+pv,right,btn(T('job.preview'),'job-pv:'+id,S.pv[id]?'sel':''));}).join('');
  return h;}
 H.V.job=vm=>{const v=vm.v,kk=vm.k,tab=vm.tab,tabs=['work','shop','bag'].concat(kk=='weave'?['tailor']:[]);
  const hd='<div class="h2row sb" style="margin-top:6px;gap:8px"><span class="h2row" style="gap:8px">'+tg(T('job.lv',{n:v.lv,m:v.max}),'ok')+'</span><span class="t" style="font-size:12px">'+T('job.xp',{x:N(v.xp),m:N(v.need)})+'</span></div>'+bar(v.need?v.xp/v.need*100:0);
  const tb='<div class="h2row wrap" style="gap:6px;margin-top:9px">'+tabs.map(t=>chip(T('job.tab.'+t),'job-tab:'+t,t==tab?'sel':'')).join('')+'</div>';
  const body=tab=='shop'?shop(vm):tab=='bag'?bag(vm):tab=='tailor'?tailor(vm):(kk=='fish'?fish:kk=='cook'?cook:weave)(vm);
  return {title:T('job.name.'+(tab=='tailor'?'tailor':kk)),icon:ICO[tab=='tailor'?'tailor':kk],html:hd+tb+'<div style="margin-top:4px">'+body+'</div>'};};
 return true;}
/* ---------- ปุ่มของแผ่น (data-act) ---------- */
const A=G.UIACT=G.UIACT||{};
const sp=a=>{const i=a.lastIndexOf(':');return i<0?[a,null]:[a.slice(0,i),a.slice(i+1)];};
A['job-tab']=async t=>{if(!S.cur)return;S.tab[S.cur]=t;if(t=='bag')await prices();if(S.cur)U().set('job',vmOf(S.cur));};
A['job-nop']=w=>{if(w&&WHY[w])toast(errMsg(WHY[w]),'lock',2200);};   /* ปุ่มล็อก: บอกเหตุผลสั้นๆ ไม่ส่งอะไรไปเซิร์ฟเวอร์ */
A['job-n']=a=>{const [id,d]=sp(a),v=S.cur&&S.view[S.cur],x=v&&v.acts[id];if(!x)return;const m=Math.max(1,Math.min(10,maxN(x)||10));S.n[id]=Math.max(1,Math.min(m,(S.n[id]||1)+(+d||0)));U().set('job',vmOf(S.cur));};
A['job-pv']=id=>{S.pv[id]=!S.pv[id];if(S.cur)U().set('job',vmOf(S.cur));};
A['job-start']=a=>{const [id,i]=sp(a);J.run(S.cur,id,i);};
A['job-make']=a=>{const [id,n]=sp(a);J.run(S.cur,id,null,Math.max(1,Math.min(10,+n||1)));};
A['job-serve']=a=>{const [id,i]=sp(a);J.run(S.cur,id,i,1);};
A['job-collect']=s=>J.collect(S.cur,s);
A['job-gather']=id=>J.gather(S.cur,id);
A['job-buy']=a=>{const [id,n]=sp(a);const k=+n;if(k>0)J.buy(S.cur,id,k);else J.buy(S.cur,a,1);};
A['job-tailor']=id=>J.tailor(id);
/* ---------- เริ่มต้น ---------- */
document.addEventListener('h2-avail',()=>{install();refresh();});
document.addEventListener('h2-healed',()=>{if(S.cur)reopen();refresh();});
document.addEventListener('h2-tick-zero',()=>{if(S.cur&&U()&&U().sheet.isOpen('h2-job'))reopen();});
setInterval(()=>{if(document.visibilityState=='visible'&&F()&&F().known()&&!S.busy&&performance.now()-S.t>(J.any()?110000:600000))refresh();},30000);   /* ไม่มีอาชีพเปิด = ถามทุก 10 นาที */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&performance.now()-S.t>30000)refresh();});
install();if(F()&&F().on())refresh();
})();
