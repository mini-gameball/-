/* H2-U — หน้าต่าง "แลกเหรียญ" (เหรียญหลัก ⇄ เหรียญลูกแก้ว) · ใช้ร่วมฮับ + เกมดีดลูกแก้ว (โดเมนเดียวกัน — เกมดีดโหลด ui.css + h2.css + icons.js + strings_h2.js + farm_ui.js + exchange.js)
   กติกา (CONTRACT §17.1/§17.3/§17.9 ข7):
   - ตัวเลขทุกตัวที่ตัดสินสิทธิ์ (ยอด · ขายคืนได้สูงสุด · แลกเข้าเหลือ · ใช้สิทธิ์แล้วหรือยัง · เพดานหลักเหลือ · เวลารีเซ็ต) มาจาก `exchange info` ของเซิร์ฟเวอร์ผ่าน G.money.info — ไฟล์นี้ไม่คำนวณสิทธิ์/ราคาเอง
     (ปุ่มลัด 25%/40% = ทางลัดกรอกจำนวนแล้วตัดด้วย sellMax ของเซิร์ฟเวอร์ · "จะได้รับ" = จำนวน × อัตราจากเซิร์ฟเวอร์ · ผลจริงตัดสินที่เซิร์ฟเวอร์เสมอ)
   - ไคลเอนต์ส่งได้แค่ g, n, rid (เจตนา) · rid คงเดิมเมื่อลองซ้ำ (เน็ตหลุด) · กดยืนยันแล้วปุ่มล็อกจนเซิร์ฟเวอร์ตอบ
   - ไม่มีปุ่ม "+" ข้างเหรียญ (ปุ่มแลกเป็นเหรียญไม้ แยกต่างหาก ไม่ใช่การเติมเงิน) · เวลาแสดง = เวลาเซิร์ฟเวอร์ + เวลาที่ผ่านไปในเครื่อง
   ── สัญญา G.money (H2-C เขียนใน acct/farm_api.js) ──
   G.money.on() → bool            สวิตช์ money (getMe.mc มี) · false = สกุลเดียวแบบ 5.26 → ซ่อนแลก
   G.money.bal() → {c, m}         ยอดล่าสุด (null = ยังไม่รู้)
   G.money.info(g='m') → Promise<info>
      info = { ok, now(ms เซิร์ฟเวอร์), c, m, rate:{buy:1, sell:0.6}, sellFrac:0.4,
               buyLeft (หลักที่แลกเข้าได้อีกวันนี้), buyOpsLeft, sellUsed (bool), sellMax (ขายคืนได้สูงสุดตอนนี้ = ผลรวมทุกเงื่อนไขจากเซิร์ฟเวอร์),
               sellMaxFrac (เฉพาะเงื่อนไข 40% — ไม่บังคับ ใช้อธิบายเหตุผลเมื่อถูกเพดานตัด), capLeft (เพดานเหรียญหลักวันนี้เหลือ), resetAt (ms เซิร์ฟเวอร์ = เที่ยงคืนไทยถัดไป),
               last:{n, back}|null (ขายคืนครั้งล่าสุดของวัน), off:{exch, sell} (killswitch) }
   G.money.buy(g, n, rid) / G.money.sell(g, n, rid) → Promise<{ok:true, got?} | {ok:false, code}> (ลองซ้ำ rid เดิม 3 ครั้งอยู่ใน G.money) · reject = เน็ตหลุดหลังลองซ้ำ
   ใช้: G.EXCH.open({dir:'buy'|'sell', need:{label,n}, onClose}) · ปุ่ม HUD: data-act="h2x:buy" / "h2x:sell" (G.UIACT.h2x ลงทะเบียนที่นี่) */
(function(){
'use strict';
const G=window.G=window.G||{};
if(G.EXCH)return;
const U=()=>G.H2UI,T=(k,p)=>G.T(k,p);
const ID='h2-exch';
const S={dir:'buy',n:0,info:null,need:null,busy:false,err:null,rid:null,cf:null,g:'m',loading:false,onClose:null,timer:null};
const N=n=>U().N(n);
const rotL=ic=>ic.replace('class="ic"','class="ic" style="transform:rotate(180deg)"');
const ARROW=()=>rotL(window.ic('back',14));
const cd=(until)=>'<span class="h2cd" data-until="'+until+'" data-fmt="hm"><span class="tx">'+(U().remain(until)==null?'–':U().fmtDur(U().remain(until)))+'</span></span>';
const mkRid=()=>'x'+Math.floor(performance.now()).toString(36)+Math.random().toString(36).slice(2,10)+Math.random().toString(36).slice(2,6);
const floor=Math.floor;
/* ขีดจำกัดจำนวนของทิศปัจจุบัน — ค่ามาจากเซิร์ฟเวอร์ทั้งหมด */
function lim(){const i=S.info;if(!i)return 0;
 if(S.dir=='sell'){if(i.sellUsed||(i.off&&(i.off.sell||i.off.exch)))return 0;return Math.max(0,floor(i.sellMax||0));}
 if(i.off&&(i.off.exch||i.off.buy))return 0;return Math.max(0,floor(Math.min(i.c==null?0:i.c,i.buyLeft==null?0:i.buyLeft,i.buyOpsLeft===0?0:Infinity)));}
/* §25: แลกเข้าได้ไม่เกินวันละ N ครั้งต่อสกุล — เหลือกี่ครั้ง = buyOpsLeft (เซิร์ฟเวอร์) · เพดาน N = buyOpsMax/buyOps ถ้าเซิร์ฟเวอร์ส่ง (ไม่ส่ง = 5 ตามกติกา) */
const opsMax=i=>{const v=i&&(i.buyOpsMax!=null?i.buyOpsMax:i.buyOps);return v>0?floor(v):5;};
const opsLeft=i=>i&&i.buyOpsLeft!=null?Math.max(0,floor(i.buyOpsLeft)):null;
const opsPill=i=>{const l=opsLeft(i);return l==null?'':'<div class="h2ops'+(l<=0?' zero':'')+'" role="status" style="margin-top:10px;padding:6px 12px;border-radius:999px;display:inline-block;font-size:12.5px;font-weight:600;background:rgba(255,255,255,.08);border:1px solid '+(l<=0?'#f0a890':'#c9a24a')+';color:'+(l<=0?'#f0a890':'#ecd28a')+'">'+T('ex.opsLeft',{n:N(l),m:N(opsMax(i))})+'</div>';};
const resetClock=i=>i.resetAt!=null?U().thClock(i.resetAt):'00:00';
const clamp=n=>Math.max(0,Math.min(lim(),floor(n||0)));
const stepOf=()=>lim()>=200?10:1;
function sellQuick(){const i=S.info,m=i.m||0,max=lim(),fr=i.sellFrac||0.4;
 const mk=(k,raw)=>{const v=clamp(raw);return {k,raw,v,cut:raw>max&&max>0};};
 return [mk('p25',floor(m*0.25)),mk('p40',floor(m*fr)),{k:'max',raw:max,v:max,cut:false}];}
function defaultN(){const i=S.info;if(!i)return 0;
 if(S.dir=='sell'){return clamp(i.sellMaxFrac!=null?Math.min(i.sellMaxFrac,lim()):lim());}
 if(S.need&&S.need.n)return clamp(S.need.n);return clamp(100);}
/* ---------- เนื้อหา ---------- */
function head(i){const sellable=i.sellUsed?0:lim2();
 return '<div class="h2row" style="gap:9px;margin-top:8px;align-items:stretch">'+
  '<div class="h2bal tap" data-h2="dir:buy"><span>'+T('h2.cMain')+'</span><b>'+U().coin(i.c)+'</b><span>'+T('ex.mainUse')+'</span></div>'+
  '<div class="h2bal tap" data-h2="dir:sell"><span>'+T('h2.cMarble')+'</span><b>'+U().mcoin(i.m)+'</b><span>'+(i.sellUsed?T('ex.sellable0'):T('ex.sellable',{n:N(sellable)}))+(i.capLeft!=null&&!i.sellUsed?' '+T('ex.capLeftShort',{n:N(i.capLeft)}):'')+'</span></div></div>'+
  '<div class="h2dirs"><span class="chip '+(S.dir=='buy'?'sel':'')+'" data-h2="dir:buy">'+T('ex.dirBuy',{a:ARROW()})+'</span><span class="chip '+(S.dir=='sell'?'sel':'')+'" data-h2="dir:sell">'+T('ex.dirSell',{a:ARROW()})+'</span></div>'+
  '<div class="h2rate"><span>'+T('ex.rate')+'</span><span>'+T('ex.rateLine',{b:'<b>'+T('ex.rb',{n:i.rate.buy})+'</b>',s:'<b>'+T('ex.rs',{n:i.rate.sell})+'</b>'})+'</span></div>';}
function lim2(){const keep=S.dir;S.dir='sell';const v=lim();S.dir=keep;return v;}
function amountBox(off,cur){const l=lim(),st=stepOf();
 return '<div class="t" style="margin:12px 0 6px;font-size:11.5px">'+T(S.dir=='sell'?'ex.amtSell':'ex.amtBuy')+'</div>'+
  '<div class="h2amt'+(off?' off':'')+'" role="group" aria-label="'+T('ex.amtAria')+'"><button data-h2step="-'+st+'" aria-label="'+T('ex.minus')+'"'+(off||S.n<=0?' disabled':'')+'>−</button><b aria-live="polite">'+cur(S.n)+'</b><button data-h2step="'+st+'" aria-label="'+T('ex.plus')+'"'+(off||S.n>=l?' disabled':'')+'>+</button></div>';}
function sellBody(i){
 const used=!!i.sellUsed,off=!!(i.off&&(i.off.sell||i.off.exch)),max=lim(),dead=used||off||max<=0,q=sellQuick();
 let stat;
 if(off)stat='<div class="h2st warn"><span class="ic">'+ic2('lock',22)+'</span><div><div class="h2s">'+T('ex.offSell')+'</div><div class="t" style="font-size:10.5px">'+T('ex.offNote')+'</div></div></div>';
 else if(used){const l=i.last;stat='<div class="h2st used"><span class="ic" style="color:#c5d2dc">'+ic2('sand',22)+'</span><div><div class="h2s">'+(l?T('ex.usedLast',{n:N(l.n),b:N(l.back)}):T('ex.used'))+'</div><div class="t" style="font-size:10.5px">'+T('ex.usedNote',{t:i.resetAt!=null?cd(i.resetAt):'–'})+'</div></div></div>';}
 else if((i.m||0)<=0)stat='<div class="h2st"><span class="ic" style="color:#ecd28a">'+ic2('marble',22)+'</span><div><div class="h2s">'+T('ex.noMarble')+'</div><div class="t" style="font-size:10.5px">'+T('ex.noMarbleNote')+'</div></div></div>';
 else if(max<=0&&i.sellWhy=='small')stat='<div class="h2st"><span class="ic" style="color:#ecd28a">'+ic2('coin',22)+'</span><div><div class="h2s">'+T('ex.err.too-small')+'</div></div></div>';
 else if(max<=0)stat='<div class="h2st warn"><span class="ic" style="color:#f0a890">'+ic2('coin',22)+'</span><div><div class="h2s">'+T('ex.capFull')+'</div><div class="t" style="font-size:10.5px">'+T('ex.capFullNote',{t:i.resetAt!=null?cd(i.resetAt):'–'})+'</div></div></div>';
 else stat='<div class="h2st"><span class="ic" style="color:#ecd28a">'+ic2('cal',22)+'</span><div><div class="h2s">'+T('ex.sellRight')+' <span class="ok">'+T('ex.unused')+'</span> '+T('ex.perDay')+'</div><div class="t" style="font-size:10.5px">'+T('ex.sellRule',{p:floor((i.sellFrac||0.4)*100),t:i.resetAt!=null?cd(i.resetAt):'–'})+'</div></div></div>';
 const ex=!dead&&i.capLeft!=null?'<div class="t" style="font-size:11px;margin-top:8px">'+T('ex.more',{n:'<b>'+N(max)+'</b>',c:N(i.capLeft)})+'</div>':'';
 const chips=q.map(x=>{const lab=x.k=='max'?T('ex.max'):(x.k=='p25'?'25%':floor((i.sellFrac||0.4)*100)+'%'),dis=dead||x.v<=0,sel=!dis&&S.n==x.v;
  return '<span class="chip '+(dis?'lock':sel?'sel':'')+(x.cut?' h2cut':'')+'" '+(dis?'':'data-h2="set:'+x.k+'"')+'>'+lab+'<small>'+(dis?'–':N(x.v)+(x.cut?' · '+T('ex.cut'):''))+'</small></span>';}).join('');
 const capCut=!dead&&i.sellMaxFrac!=null&&max<i.sellMaxFrac;
 const why=capCut?'<div class="t" style="font-size:10.5px;margin-top:9px;line-height:1.4">'+T('ex.whyCap',{p:floor((i.sellFrac||0.4)*100),m:N(i.m),a:N(i.sellMaxFrac),c:N(i.capLeft),x:N(max)})+'</div>':'';
 const back=floor(S.n*i.rate.sell);
 const tkt=dead?(used?window.tk(T('ex.tkAgain'),'sand','wait',T('ex.tkAgainSub',{t:i.resetAt!=null?U().fmtDur(U().remain(i.resetAt)||0):'–'})):window.tk(off?T('ex.offTk'):T('ex.tkNone'),off?'lock':'coin','wait','')):
  (S.n<=0?window.tk(T('ex.tkEnter'),'swap','wait',''):window.tk(T('ex.tkSell',{n:N(S.n),b:N(back)}),'swap','',T('ex.tkAsk')).replace('class="tkw','data-h2="go" class="tkw'));
 return stat+ex+amountBox(dead,U().mcoin)+'<div class="h2quick">'+chips+'</div>'+why+
  '<div class="h2recv"><span class="h2s">'+T('ex.recv')+'</span><b>'+U().coin(dead?0:back)+' <span style="font-size:13px">'+T('h2.cMainS')+'</span></b></div><div class="h2foot">'+tkt+'</div>';}
function buyBody(i){
 const off=!!(i.off&&(i.off.exch||i.off.buy)),l=lim(),need=S.need,ol=opsLeft(i),opsOut=ol===0&&!off;
 const stat=opsOut?'<div class="h2st warn"><span class="ic" style="color:#f0a890">'+ic2('sand',22)+'</span><div><div class="h2s">'+T('ex.opsUsedHd',{m:N(opsMax(i))})+'</div><div class="t" style="font-size:10.5px">'+T('ex.opsUsedNote',{t:resetClock(i),d:i.resetAt!=null?U().fmtDur(U().remain(i.resetAt)||0):'–'})+'</div></div></div>':'<div class="h2st'+(off?' warn':'')+'"><span class="ic" style="color:#ecd28a">'+ic2(off?'lock':'coin',22)+'</span><div><div class="h2s">'+(off?T('ex.offBuy'):T('ex.buyLeft',{n:N(i.buyLeft)}))+'</div><div class="t" style="font-size:10.5px">'+(off?T('ex.offNote'):T('ex.buyNote',{p:floor(i.rate.sell*100)}))+'</div></div></div>';
 const cut=need&&need.n>l&&l>0;
 const chips='<span class="chip'+(l<=0?' lock':'')+'" '+(l<=0?'':'data-h2="add:100"')+'>+100</span><span class="chip'+(l<=0?' lock':'')+'" '+(l<=0?'':'data-h2="add:500"')+'>+500</span>'+
  (need?'<span class="chip'+(l<=0?' lock':S.n==clamp(need.n)&&S.n>0?' sel':'')+(cut?' h2cut':'')+'" style="flex:1.7" '+(l<=0?'':'data-h2="set:need"')+'>'+U().E(need.label)+'<small>'+N(clamp(need.n))+(cut?' · '+T('ex.cut'):'')+'</small></span>':'');
 const rec=floor(S.n*i.rate.buy);
 const why=l<(i.c||0)&&l>0&&i.buyLeft!=null&&i.buyLeft<i.c?'<div class="t" style="font-size:10.5px;margin-top:9px">'+T('ex.whyBuy',{n:N(i.buyLeft)})+'</div>':'';
 const tkt=l<=0?window.tk(off?T('ex.offTk'):opsOut?T('ex.tkOps'):(i.c||0)<=0?T('ex.noMain'):T('ex.tkNone'),off?'lock':'coin','wait',''):
  (S.n<=0?window.tk(T('ex.tkEnter'),'swap','wait',''):window.tk(T('ex.tkBuy',{n:N(S.n),k:N(rec)}),'swap','',T('ex.tkAsk')).replace('class="tkw','data-h2="go" class="tkw'));
 return opsPill(i)+stat+amountBox(l<=0,U().coin)+'<div class="h2quick">'+chips+'</div>'+why+
  '<div class="h2recv"><span class="h2s">'+T('ex.recv')+'</span><b>'+U().mcoin(rec)+' <span style="font-size:13px">'+T('h2.cMarbleS')+'</span></b></div><div class="h2foot">'+tkt+'</div>';}
const ic2=(n,s)=>window.ic(n,s);
function body(){
 if(S.loading&&!S.info)return '<div class="t" style="padding:26px 0;text-align:center">'+T('ex.loading')+'</div>';
 if(!S.info)return '<div class="h2st warn" style="margin-top:12px"><span class="ic">'+ic2('rain',22)+'</span><div><div class="h2s">'+T('ex.netErr')+'</div><div class="t" style="font-size:10.5px">'+T('ex.netErrNote')+'</div></div></div><div class="h2row" style="justify-content:center;margin-top:14px"><span class="chip" data-h2="retry">'+T('ex.retry')+'</span></div>';
 const i=S.info;return head(i)+(S.dir=='sell'?sellBody(i):buyBody(i));}
function render(){if(!U().sheet.isOpen(ID))return;U().sheet.set(ID,body());}
/* ---------- ข้อมูลจากเซิร์ฟเวอร์ ---------- */
function load(keepN){S.loading=true;if(!U().sheet.isOpen(ID))return Promise.resolve();
 return Promise.resolve().then(()=>G.money.info(S.g)).then(i=>{S.loading=false;
  if(!i||i.ok===false||!i.rate){S.info=null;render();return;}
  i.off=Object.assign({},i.off||{});if(i.buyOn===0||i.buyOn===false)i.off.buy=true;if(i.sellOn===0||i.sellOn===false)i.off.sell=true;S.info=i;if(i.now!=null)U().sync(i.now);S.err=null;
  if(!keepN||S.n>lim())S.n=defaultN();else S.n=clamp(S.n);render();},()=>{S.loading=false;S.info=null;render();});}
/* ---------- ยืนยัน → ส่งเจตนา {g,n,rid} ---------- */
function go(){const i=S.info;if(!i||S.busy||S.cf)return;const n=clamp(S.n);if(n<=0)return;
 const sell=S.dir=='sell',back=floor(n*i.rate.sell),rec=floor(n*i.rate.buy);
 if(!S.rid||S.ridKey!==S.dir+':'+n){S.rid=mkRid();S.ridKey=S.dir+':'+n;}
 const rows=sell?[[T('ex.cfSell'),U().mcoin(N(n))+' '+T('h2.cMarbleS')],[T('ex.cfGet'),U().coin(N(back))+' '+T('h2.cMainS')],[T('ex.cfLeftM'),'<b>'+N(Math.max(0,(i.m||0)-n))+'</b>']]:
  [[T('ex.cfBuy'),U().coin(N(n))+' '+T('h2.cMainS')],[T('ex.cfGet'),U().mcoin(N(rec))+' '+T('h2.cMarbleS')],[T('ex.cfLeftC'),'<b>'+N(Math.max(0,(i.c||0)-n))+'</b>']];
 const ol=opsLeft(i),note=sell?T('ex.cfSellNote')+'<br>'+T('ex.cfCap',{n:N(back)}):T('ex.cfBuyNote',{p:floor(i.rate.sell*100)})+(ol!=null?'<br><b>'+T('ex.cfOps',{n:N(Math.max(0,ol-1)),m:N(opsMax(i))})+'</b>':'');
 S.cf=U().confirm({title:T(sell?'ex.cfTitleSell':'ex.cfTitleBuy'),icon:'swap',rows,note,ok:{text:T('h2.confirm'),icon:'check'},cancel:T('h2.cancel'),
  onCancel(){S.cf=null;},
  onOk(ctrl){S.busy=true;ctrl.lock(true,T('h2.waiting'));
   Promise.resolve().then(()=>sell?G.money.sell(S.g,n,S.rid):G.money.buy(S.g,n,S.rid)).then(res=>{S.busy=false;S.cf=null;ctrl.close();S.rid=null;S.ridKey=null;
     if(res&&res.ok){G.toast&&G.toast(sell?T('ex.okSell',{n:N(res.got!=null?res.got:back)}):T('ex.okBuy',{n:N(res.got!=null?res.got:rec)}),2600,'check');}
     else{const c=res&&res.code;G.toast&&G.toast(T('ex.err.'+(['sell-used','cap-full','too-small','over-limit','no-coins','killswitch','bad-n','busy','ops-used'].indexOf(c)>=0?c:'other')),3200,'lock');}
     try{document.dispatchEvent(new CustomEvent('h2-money'));}catch(e){}
     load(false);},()=>{S.busy=false;ctrl.lock(false);   /* เน็ตหลุดหลังลองซ้ำ: คง rid เดิม ให้กดยืนยันซ้ำได้ — เซิร์ฟเวอร์คืนผลเดิมไม่หักซ้ำ */
     G.toast&&G.toast(T('ex.err.net'),3200,'rain');});}});}
/* ---------- เหตุการณ์ ---------- */
function onClickEl(e){const b=e.target.closest('[data-h2]'),sb=e.target.closest('[data-h2step]');
 if(sb){if(sb.disabled||S.busy)return;if(e.detail===0)step(+sb.dataset.h2step);return;}   /* แป้นพิมพ์ (detail 0) · ตัวแตะใช้ pointerdown */
 if(!b||b.classList.contains('lock')||b.classList.contains('wait'))return;
 const[k,a]=b.dataset.h2.split(':');
 if(k=='dir'){if(S.dir!=a){S.dir=a;S.rid=null;S.n=defaultN();render();}}
 else if(k=='go')go();
 else if(k=='retry')load(false);
 else if(k=='add'){S.n=clamp(S.n+(+a));render();}
 else if(k=='set'&&S.info){const i=S.info;S.n=a=='max'?lim():a=='p25'?clamp(floor((i.m||0)*0.25)):a=='p40'?clamp(floor((i.m||0)*(i.sellFrac||0.4))):a=='need'&&S.need?clamp(S.need.n):S.n;render();}}
function step(d){if(!S.info)return;const n=clamp(S.n+d);if(n!==S.n){S.n=n;render();}}
let hold=null;
function onDown(e){const sb=e.target.closest('[data-h2step]');if(!sb||sb.disabled||S.busy)return;const d=+sb.dataset.h2step;step(d);
 clearTimeout(hold);let rep=0;const tick=()=>{step(d*(rep>12?5:1));rep++;hold=setTimeout(tick,rep>12?60:110);};hold=setTimeout(tick,420);}
function onUp(){clearTimeout(hold);hold=null;}
['pointerup','pointercancel','blur'].forEach(n=>window.addEventListener(n,onUp));
document.addEventListener('h2-tick-zero',()=>{if(U()&&U().sheet.isOpen(ID)&&!S.busy&&!S.cf)load(true);});
/* ---------- เปิด/ปิด ---------- */
function open(o){o=o||{};
 if(!G.money||!G.money.info||(G.money.on&&!G.money.on())){G.toast&&G.toast(T('ex.notOpen'),2600,'lock');return false;}
 if(U().sheet.isOpen(ID))return true;
 S.dir=o.dir=='sell'?'sell':'buy';S.need=o.need||null;S.n=0;S.info=null;S.err=null;S.rid=null;S.ridKey=null;S.cf=null;S.busy=false;S.onClose=o.onClose||null;S.loading=true;
 const el=U().sheet.open(ID,body(),{title:T('ex.title'),icon:'swap',onClose(){S.cf&&S.cf.close();S.cf=null;S.info=null;S.onClose&&S.onClose();}});
 el.addEventListener('click',onClickEl);el.addEventListener('pointerdown',onDown);
 load(false);return true;}
function close(){U().sheet.close(ID);}
G.EXCH={open,close,state:S,_render:render,_load:load};
/* ปุ่ม HUD: data-act="h2x:buy|sell|need" — ผ่าน G.UIACT (ไม่แก้ app.js) */
G.UIACT=G.UIACT||{};
G.UIACT.h2x=(arg)=>{if(arg=='need'){const s=G.H2UI&&G.H2UI.needState;open({dir:'buy',need:s||null});}else open({dir:arg=='sell'?'sell':'buy'});};
})();
