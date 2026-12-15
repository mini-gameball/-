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
const S={st:null,view:{},cur:null,tab:{},busy:false,rid:{},sig:null,t:0};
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
const nowS=()=>U()&&U().now?U().now():null;
/* ---------- ทำ op เขียน (กันกดซ้ำ · rid เดิมเมื่อเน็ตหลุด) ---------- */
const mkRid=()=>{let r='j';try{const a=new Uint8Array(12);crypto.getRandomValues(a);a.forEach(b=>{r+=(b%36).toString(36);});}catch(e){for(let i=0;i<12;i++)r+=Math.floor(Math.random()*36).toString(36);}return r;};
async function go(key,fn,after){if(S.busy)return null;S.busy=true;const old=S.rid[key],rid=old&&F().pending&&F().pending.has(old)?old:mkRid();   /* rid เดิมใช้ซ้ำเฉพาะที่ยังค้างรอ heal · heal ไปแล้ว = การกดใหม่ใช้ rid ใหม่ */
 try{const r=await fn(rid);delete S.rid[key];if(after)after(r);emit('job-done',{op:key,res:r});return r;}
 catch(e){if(e&&e.net)S.rid[key]=rid;else delete S.rid[key];if(!(e&&e.quiet))errToast(e);if(e&&(e.code=='off'||e.code=='not-ready'||e.code=='slot-busy'))await refresh();return null;}
 finally{S.busy=false;if(S.cur)await reopen();}}
const gotTxt=g=>Object.keys(g||{}).map(c=>name(c)+' ×'+N(g[c])).join(' · ');
function afterMade(r){const g=r&&r.got||{};if(Object.keys(g).length)toast(T('job.got',{x:gotTxt(g)}),ico(Object.keys(g)[0]));if(r&&r.q1&&Object.keys(r.q1).length)toast(T('job.gotQ'),'sparkle',2600);
 if(r&&r.sell&&r.sell.got!=null)toast(T('job.served',{n:N(r.sell.got)}),'coin');}
/* มินิเกม: มีตัวเล่น (G.JMG.play · C2) → mgStart → เล่น → ส่ง {sid,h} · ไม่มี/ล้มเหลว = null (คุณภาพฐาน) */
async function playMg(k,id,slot){const a=S.view[jk(k)]&&S.view[jk(k)].acts[id];if(!a||!a.mg||!(G.JMG&&G.JMG.play))return null;
 try{const m=await F().jobMgStart(jk(k),id,slot);const h=await G.JMG.play({ev:m.ev,ttl:m.ttl,minMs:m.minMs,kind:m.mg});const hh=Array.isArray(h)?h:h&&h.h;return Array.isArray(hh)&&hh.length?{sid:m.sid,h:hh}:null;}
 catch(e){if(e&&e.code=='no-mg')return null;errToast(e);throw Object.assign(new Error('mg'),{quiet:true,code:e&&e.code,net:false});}}   /* mgStart พลาด = เตือนครั้งเดียวแล้วยกเลิก (ไม่เล่นต่อ/ไม่ส่งซ้ำ) */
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
  return go(key,async rid=>{const mg=await playMg(kk,id,a.t=='slot'||slot!=null?slot:null);
   return a.t=='slot'?F().jobStart(kk,id,slot,mg,rid):F().jobMake(kk,id,n||1,slot,mg,rid);},r=>{if(a.t!='slot')afterMade(r);else toast(T('job.started'),ico(id));});},
 collect(k,slot){const kk=jk(k);return go(['col',kk,slot].join('|'),rid=>F().jobCollect(kk,slot,rid),afterMade);},
 gather(k,id){const kk=jk(k);return go(['gat',kk,id].join('|'),rid=>F().jobGather(kk,id,rid),afterMade);},
 buy(k,id,n){const kk=jk(k);return go(['buy',kk,id,n||1].join('|'),rid=>F().jobBuy(kk,id,n||1,rid),()=>toast(T('job.bought'),ico(id)));},
 tailor(id){return go(['tai',id].join('|'),rid=>F().jobTailor(id,rid),()=>toast(T('job.tailored'),ico(id)));}});
let pT=0;async function prices(){if(F().S.prices&&performance.now()-pT<60000)return;try{await F().prices();pT=performance.now();}catch(e){}}   /* ราคา/ความสด/คุณภาพของสินค้า (market prices) ใช้ในแท็บของในคลัง */
async function reopen(){if(!S.cur||!U().sheet.isOpen('h2-job'))return;try{await load(S.cur);}catch(e){}if(S.cur)U().set('job',vmOf(S.cur));}
/* ---------- view-model (จาก job.state ล่าสุด) ---------- */
function vmOf(kk){const v=S.view[kk];return {k:kk,v,tab:S.tab[kk]||'work',inv:inv(),now:nowS()};}
/* ---------- หน้าจอ (กรอบกลาง) ---------- */
function install(){const H=U();if(!H||!H.V||H.V.job)return !!(H&&H.V&&H.V.job);
 const {tg,bar,chip,lockT,coin,fmtDur,remain}=H,ic=window.ic;
 const btn=(txt,act,cls)=>'<span class="chip '+(cls||'')+'" data-act="'+act+'" role="button">'+txt+'</span>';
 const row=(ico2,title,sub,right)=>'<div class="h2mrow"><div class="h2ci" style="width:40px;height:40px">'+ic(ico2,20)+'</div><div class="nm"><b>'+E(title)+'</b><span class="sd">'+(sub||'')+'</span></div><div class="sum" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end">'+(right||'')+'</div></div>';
 const qchip=id=>haveQ(id)>0?tg(T('job.q1',{n:haveQ(id)}),'ok','sparkle'):'';
 const lack=a=>Object.keys(a.in||{}).some(c=>haveN(c)<a.in[c]);
 const pr0=()=>F().S.prices,capFull=()=>{const p=pr0();return !!(p&&p.cap&&p.cap.left<=0);};
 const need=(a)=>Object.keys(a.in||{}).map(c=>'<span style="'+(haveN(c)>=a.in[c]?'':'color:#ffb09a')+'">'+E(name(c))+' '+haveN(c)+'/'+a.in[c]+'</span>').join(' · ');
 function work(vm){const v=vm.v,now=vm.now;let h='';
  Object.keys(v.slots||{}).forEach(sn=>{const S0=v.slots[sn],acts=Object.keys(v.acts).filter(id=>v.acts[id].t=='slot'&&v.acts[id].slot==sn),ready=S0.list.filter(x=>x&&x.ready).length;
   h+='<div class="h2row sb" style="margin-top:10px"><b>'+T('job.slot.'+sn)+' '+S0.list.length+'/'+S0.max+'</b>'+(ready>1?btn(T('job.collectAll'),'job-collect:all','sel'):'')+'</div>';
   S0.list.forEach((x,i)=>{if(!x){h+=row('sprout',T('job.free'),'',acts.map(id=>{const a=v.acts[id];return a.ok?(lack(a)?btn(E(name(id)),'job-nop','lock'):btn(E(name(id)),'job-start:'+id+':'+i)):btn(T('job.lvNeed',{n:a.lv}),'job-nop','lock');}).join(''));return;}
    const rdy=x.ready||(now!=null&&x.r<=now);h+=row(ico(Object.keys(x.out||{})[0]),name(x.id),(Object.keys(x.out||{}).map(c=>E(name(c))+' ×'+x.out[c]).join(' · '))+(x.q?' '+tg(T('job.q'),'ok','sparkle'):''),rdy?btn(T('job.collect'),'job-collect:'+sn+i,'sel'):lockT(x.r,'s'+sn+i));});});
  const inst=Object.keys(v.acts).filter(id=>v.acts[id].t=='inst');
  if(v.queue){const q=v.queue;h+='<div class="h2row sb" style="margin-top:10px"><b>'+T('job.queue',{n:q.o.length,m:q.max})+'</b>'+(q.next&&!(now!=null&&q.next<=now)?'<span class="t" style="font-size:11px">'+T('job.queueNext')+' '+lockT(q.next,'q')+'</span>':'<span class="t" style="font-size:11px">'+(q.o.length>=q.max?T('job.queueFull'):'')+'</span>')+'</div>';
   h+=q.o.length?q.o.map((id,i)=>{const a=v.acts[id]||{};return row(ico(Object.keys(a.out||{})[0]),name(id),need(a),(lack(a)||capFull()||(a.next&&now!=null&&a.next>now)||(a.tool&&!(v.tools[a.tool]&&v.tools[a.tool].has)))?btn(T('job.serve'),'job-nop','lock'):btn(T('job.serve'),'job-serve:'+id+':'+i,'sel'));}).join(''):'<div class="t" style="margin-top:6px">'+T('job.queueNone')+'</div>';}
  if(inst.length){h+='<div class="h2row" style="margin-top:10px"><b>'+T('job.acts')+'</b></div>';
   h+=inst.map(id=>{const a=v.acts[id],cd=a.next&&now!=null&&a.next>now;const right=!a.ok?btn(T('job.lvNeed',{n:a.lv}),'job-nop','lock'):a.tool&&!(v.tools[a.tool]&&v.tools[a.tool].has)?btn(E(name(a.tool)),'job-nop','lock'):cd?lockT(a.next,'c'+id):lack(a)?btn(T('job.make'),'job-nop','lock'):btn(T('job.make'),'job-make:'+id,'sel');
    return row(ico(Object.keys(a.out||{})[0]||(a.pool||[])[0]||id),name(id),need(a),right);}).join('');}
  const g=Object.keys(v.gather||{});if(g.length)h+='<div class="h2row" style="margin-top:10px"><b>'+T('job.goods')+'</b></div>'+g.map(id=>{const x=v.gather[id];return row(ico(id),name(id),T('job.have',{n:haveN(id)}),x.left>0?btn(T('job.gather',{n:x.n,l:x.left}),'job-gather:'+id):btn(T('job.gatherDone'),'job-nop','lock'));}).join('');
  return h;}
 function shop(vm){const v=vm.v;let h='<div class="h2row" style="margin-top:6px"><b>'+T('job.goods')+'</b></div>';
  h+=Object.keys(v.shop||{}).map(id=>{const s=v.shop[id],cnt=s.max?s.has:s.have,done=s.max&&s.has>=s.max;return row(ico(id),name(id),T('job.have',{n:cnt||0}),done?tg(T('job.owned'),'ok','check'):s.lv>v.lv?btn(T('job.lvNeed',{n:s.lv}),'job-nop','lock'):btn(T('job.buy')+' '+coin(s.p),'job-buy:'+id));}).join('');
  h+='<div class="h2row" style="margin-top:10px"><b>'+T('job.tools')+'</b></div>';
  h+=Object.keys(v.tools||{}).map(id=>{const t=v.tools[id];return row(ico(id),name(id),T('job.lvNeed',{n:t.lv}),t.has?tg(T('job.owned'),'ok','check'):t.lv>v.lv?btn(T('job.lvNeed',{n:t.lv}),'job-nop','lock'):btn(T('job.buy')+' '+coin(t.cost),'job-buy:'+id));}).join('');return h;}
 function bag(vm){const v=vm.v,ids=Object.keys(v.goods||{}).filter(id=>haveN(id)>0);const pr=F().S.prices,gd=id=>pr&&pr.goods&&pr.goods[id];
  if(!ids.length)return '<div class="t" style="margin-top:10px">'+T('job.empty')+'</div>';
  return ids.map(id=>{const I=vm.inv[id],d=gd(id),fr=d&&d.fullH?(I.old>0?(I.full>0?tg(T('job.mixed',{f:I.full,o:I.old}),'old'):tg(T('job.wilt',{m:d.oldMul,o:d.oldH}),'old')):tg(T('job.fresh',{h:d.fullH}),'ok')):'';
   return row(ico(id),name(id),fr+' '+qchip(id),'<b>×'+N(I.n)+'</b>');}).join('')+(ids.some(id=>haveQ(id)>0)?'<div class="t" style="font-size:11px;margin-top:8px">'+T('job.qNote',{m:Math.max.apply(null,ids.map(id=>(gd(id)||{}).qm||1))})+'</div>':'');}
 function tailor(vm){const v=vm.v,T0=v.tailor||{};
  return Object.keys(T0).map(id=>{const t=T0[id],gold=Object.keys(t.use).every(c=>haveQ(c)>=t.use[c]),ok=Object.keys(t.use).every(c=>haveN(c)>=t.use[c]),parts=Object.keys(t.parts||{});
   const needT=Object.keys(t.use).map(c=>'<span style="'+(haveN(c)>=t.use[c]?'':'color:#ffb09a')+'">'+E(name(c))+' '+haveN(c)+'/'+t.use[c]+'</span>').join(' · ');
   const right=t.lv>v.lv?btn(T('job.lvNeed',{n:t.lv}),'job-nop','lock'):t.own==2?tg(T('job.owned'),'ok','check'):t.own==1?(gold?btn(T('job.remake'),'job-tailor:'+id,'sel'):tg(T('job.owned'),'ok','check')):ok?btn(T('job.makeOut')+' '+coin(t.fee),'job-tailor:'+id,'sel'):btn(T('job.fee',{n:t.fee}),'job-nop','lock');
   return row(ico(id),name(id),needT+(parts.length==2?'<br>'+T('job.parts',{a:E(name(parts[0])),b:E(name(parts[1]))}):'')+' '+tg(T('job.selfwoven'),'')+(t.own==2?' '+tg(T('job.goldTrim'),'ok','sparkle'):''),right);}).join('');}
 H.V.job=vm=>{const v=vm.v,kk=vm.k,tab=vm.tab,tabs=['work','shop','bag'].concat(kk=='weave'?['tailor']:[]);
  const hd='<div class="h2row sb" style="margin-top:6px;gap:8px"><span class="h2row" style="gap:8px">'+tg(T('job.lv',{n:v.lv,m:v.max}),'ok')+'</span><span class="t" style="font-size:12px">'+T('job.xp',{x:N(v.xp),m:N(v.need)})+'</span></div>'+bar(v.need?v.xp/v.need*100:0);
  const tb='<div class="h2row wrap" style="gap:6px;margin-top:9px">'+tabs.map(t=>chip(T('job.tab.'+t),'job-tab:'+t,t==tab?'sel':'')).join('')+'</div>';
  const body=tab=='shop'?shop(vm):tab=='bag'?bag(vm):tab=='tailor'?tailor(vm):work(vm);
  return {title:T('job.name.'+(tab=='tailor'?'tailor':kk)),icon:ICO[tab=='tailor'?'tailor':kk],html:hd+tb+'<div style="margin-top:4px">'+body+'</div>'};};
 return true;}
/* ---------- ปุ่มของแผ่น (data-act) ---------- */
const A=G.UIACT=G.UIACT||{};
const sp=a=>{const i=a.lastIndexOf(':');return i<0?[a,null]:[a.slice(0,i),a.slice(i+1)];};
A['job-tab']=async t=>{if(!S.cur)return;S.tab[S.cur]=t;if(t=='bag')await prices();if(S.cur)U().set('job',vmOf(S.cur));};
A['job-nop']=()=>{};
A['job-start']=a=>{const [id,i]=sp(a);J.run(S.cur,id,i);};
A['job-make']=id=>J.run(S.cur,id,null,1);
A['job-serve']=a=>{const [id,i]=sp(a);J.run(S.cur,id,i,1);};
A['job-collect']=s=>J.collect(S.cur,s);
A['job-gather']=id=>J.gather(S.cur,id);
A['job-buy']=id=>J.buy(S.cur,id,1);
A['job-tailor']=id=>J.tailor(id);
/* ---------- เริ่มต้น ---------- */
document.addEventListener('h2-avail',()=>{install();refresh();});
document.addEventListener('h2-healed',()=>{if(S.cur)reopen();refresh();});
document.addEventListener('h2-tick-zero',()=>{if(S.cur&&U()&&U().sheet.isOpen('h2-job'))reopen();});
setInterval(()=>{if(document.visibilityState=='visible'&&F()&&F().known()&&!S.busy&&performance.now()-S.t>(J.any()?110000:600000))refresh();},30000);   /* ไม่มีอาชีพเปิด = ถามทุก 10 นาที */
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&performance.now()-S.t>30000)refresh();});
install();if(F()&&F().on())refresh();
})();
