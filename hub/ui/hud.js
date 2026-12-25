/* HUD (P2 เป็นเจ้าของ) — ผัง C + ชิ้นส่วน A (VERDICT §3 ข้อ 8)
   ซ้ายบน: ป้ายตัวละคร + แถบประสบการณ์ · ขวาบน: เหรียญ/ลูกแก้ว (ไม่มีปุ่ม "+") · กลางบน: เวลา + อากาศแยกภาค
   ซ้าย: "ยายฝาก 0/3" พับได้ · ขวา: รางปุ่ม ภารกิจ/สมุดสะสม/เพื่อน · ล่าง: 5 ปุ่ม ปุ่มกลางใหญ่ = แผนที่ (ตั๋ว)
   ปุ่มตามบริบท (เช่น "ชวนดีดลูกแก้ว") ลอยเหนือแถบล่าง · เดินอยู่ 3 วิ แถบล่างหุบ · ไม่มีแชตพิมพ์
   ทุกชิ้นที่หมุดต้องหลบใส่ class "obs" · ตำแหน่งทั้งหมดอยู่ใน h1.css (มี media query แนวนอน/แท็บเล็ต)
   ข้อความ: G.T() ใน ui/strings.js */
(function(){
const G=window.G;const $=id=>document.getElementById(id);
const IMG=b=>'img/face_'+b+'.png';
const H=G.HUD={mode:'none',wx:'',hintRaw:'',
 show(mode){H.mode=mode;{const h=$('hud');if(h)h.classList.remove('over');}const keepM=H._mOn&&mode!='none',keepW=H._wOn&&mode!='none';if(mode=='none'){H.more(false);H.wxOpen(false);}const el=$('hud');if(mode=='none'){el.innerHTML='';el.classList.remove('hasctx');H.hintRaw='';G.P.obstacles();return;}
  const T=G.T,p=G.S.hub().profile,b=p.b||'kla',name=G.acct.existing().name||p.name||T('hud.newPlayer');
  const coins=G.acct.coins==null?'–':G.acct.coins.toLocaleString('th-TH');
  const child=G.acct.safety().child,q=H.quests(),qd=q.filter(x=>x.done).length;
  el.innerHTML='<div class="shade-t" style="height:96px"></div><div class="shade-b" style="height:96px"></div>'+
   '<div class="abs row obs hplayer"><div class="plate pplate tapx" data-act="quests"><div class="pface" style="background-image:url('+IMG(b)+')"></div><div><div class="h2" style="line-height:1.1" id="hudName"></div><div class="t hqst">'+ic('slate',12)+T('hud.yai')+' <b>'+qd+'/'+q.length+'</b></div></div></div></div>'+
   '<div class="abs col obs hcoins">'+(G.H2UI?G.H2UI.hudCoins():'<div class="pill'+(G.acct.coins==null?' dim':'')+'" id="hudCoinP" title="'+T('hud.coinTip')+'">'+ic('coin',18)+'<span id="hudCoin">'+coins+'</span></div>')+(mode=='hub'?rb('chest',T('hud.gacha'),'','','','gpick'):'')+'</div>'+   /* H2-U: สองสกุล (เหรียญหลัก + เหรียญลูกแก้ว) แตะ = หน้าต่างแลก · สวิตช์ money ปิด = ป้ายเดียวเหมือนเดิม */   /* ตรวจ H1 ข7: ช่องลูกแก้ว "–" ถาวรออก (ยังไม่มีข้อมูลใน H1) · เหรียญยังไม่รู้ = จาง */
   '<div class="abs hrow2 hq"><div class="wxc tapx obs" id="hudWx" data-act="wx-toggle"></div></div>'+
   '<div class="abs obs wxp" id="hudWxP"></div>'+
   (mode=='walk'||mode=='village'?'<div class="abs obs hback">'+rb('back',mode=='village'?T('hud.bus'):T('hud.up'),'','','',mode=='village'?'village-exit':'hub-up')+'</div>':'')+
   (window.K&&K.CAM3&&(mode=='walk'||mode=='village'||mode=='farm')?'<div class="abs obs hcam m-'+mode+'" id="hudCam">'+rb('cam',T('cam3.'+K.CAM3.mode),'','','','cam3')+'</div>':'')+   /* CAM3: ปุ่มสลับมุมกล้อง มุมสูง → หลังไหล่ → สายตา (เฉพาะฉากที่เดิน) */
   '<div class="abs hint ol" id="hudHint"></div>'+
   '<div class="abs ctx" id="hudCtx"></div>'+
   '<div class="abs obs hmi" id="hudMore">'+rb('book',T('hud.stamps'),'','','','stamps')+rb('kids',T('hud.friends'),'',child?'<i class="pad">'+ic('lock',13)+'</i>':'','','friends')+rb('wave',T('hud.wave'),'','','','wave')+'</div>'+
   '<div id="dockWrap"><div class="dock"></div><div class="dockrow obs">'+rb('basket',T('hud.bag'),'','','','bag')+rb('shirt',T('hud.dress'),'','','','dress')+'<div class="big">'+rb('ticket',T('hud.map'),'','','','map')+'</div>'+rb('bell',T('hud.settings'),'','','','settings')+rb('more',T('hud.more'),'','','','hmore')+'</div></div>';
  $('hudName').textContent=name;H.cam();if(G.CW)G.CW.sync();H.hint(H.hintRaw);H.wxBuild();if(keepM){H._mOn=false;clearTimeout(H._mT);H.more(true);}if(keepW){H._wOn=false;clearTimeout(H._wxT);H.wxOpen(true);}requestAnimationFrame(()=>G.P.obstacles());},
 /* คำใบ้: ตัดบรรทัดเฉพาะที่ " · " (แต่ละช่วงไม่ตัดกลางคำ เช่น "เดิน" ไม่ตกบรรทัดเดียว — ตรวจ H1 ข7) */
 hint(t){H.hintRaw=t||'';const e=$('hudHint');if(e)e.innerHTML=t?ic('hand',20)+'<span class="hx">'+((p=>p.length>1?p.map(x=>'<span class="nw">'+x+'</span>').join(' · '):p[0])(G.tr(t).split(' · ')))+'</span>':'';},
 weather(html){H.wx=html;H.wxBuild();},
 /* ชิปอากาศชิปเดียว (§19.3): เวลา/ชื่อที่ + ไอคอนอากาศของภาคที่อยู่ · แตะ = ขยายดูครบ ปิดเอง 4 วิ */
 wxBuild(){const e=$('hudWx'),pn=$('hudWxP');if(!e)return;const d=document.createElement('div');d.innerHTML=G.tr(H.wx||'');const w=d.querySelector('.wx');
  if(!w){e.innerHTML='';e.style.display='none';if(pn)pn.innerHTML='';return;}e.style.display='';
  const svgs=[...w.children].filter(x=>x.tagName=='svg'),rgs=[...w.querySelectorAll(':scope > .rg')];
  const txt=[...w.childNodes].filter(n=>n.nodeType==3).map(n=>n.textContent).join('').trim(),parts=txt.split(' · '),head=(parts[0]||'').trim(),extra=parts.slice(1).join(' · ').trim();
  const z=G.SC&&G.SC.hub&&G.SC.hub.zone,zi=z&&rgs.find(r=>r.dataset.z==z),ico=zi?zi.querySelector('svg'):null;
  e.innerHTML=(svgs[0]?svgs[0].outerHTML:'')+(head?'<span>'+head+'</span>':'')+(ico?ico.outerHTML:'');
  e.classList.toggle('static',!rgs.length&&!extra);e.dataset.act=(rgs.length||extra)?'wx-toggle':'';
  pn.innerHTML=(extra?'<span class="rg ex">'+extra+'</span>':'')+rgs.map(r=>r.outerHTML).join('');},
 wxOpen(on){const pn=$('hudWxP');clearTimeout(H._wxT);if(!pn)return;H._wOn=on==null?!pn.classList.contains('on'):on;pn.classList.toggle('on',H._wOn);
  if(pn.classList.contains('on')){H._wxT=setTimeout(()=>H.wxOpen(false),H.wxMs||4000);}requestAnimationFrame(()=>G.P.obstacles());},
 /* ปุ่ม "เพิ่มเติม" กางแถวสมุดสะสม/เพื่อน/ทักทาย เหนือแถบล่าง · ปิดเอง 5 วิ */
 more(on){const m=$('hudMore'),h=document.getElementById('hud');clearTimeout(H._mT);if(!m)return;const o=on==null?!m.classList.contains('on'):on;H._mOn=o;m.classList.toggle('on',o);if(h)h.classList.toggle('moreon',o);
  const b=document.querySelector('#hud [data-act=hmore]');if(b)b.classList.toggle('sel',o);if(o)H._mT=setTimeout(()=>H.more(false),H.moreMs||5000);requestAnimationFrame(()=>G.P.obstacles());},
 coins(){if(G.H2UI&&G.money&&G.money.bal){G.H2UI.hudCoinsUpdate();return;}const e=$('hudCoin');if(e)e.textContent=G.acct.coins==null?'–':G.acct.coins.toLocaleString('th-TH');const p=$('hudCoinP');if(p)p.classList.toggle('dim',G.acct.coins==null);},
 ctx(b){const e=$('hudCtx');if(!e)return;const k=b?b.act:'';if(e.dataset.k===k&&e.dataset.l===G.lang())return;e.dataset.k=k;e.dataset.l=G.lang();$('hud').classList.toggle('hasctx',!!b);e.innerHTML=b?tk(G.tr(b.text),b.icon,'sm',G.tr(b.no||''),b.act):'';requestAnimationFrame(()=>G.P.obstacles());},
 /* CAM3: ป้ายใต้ปุ่มสลับมุม = ชื่อมุมปัจจุบัน */
 cam(){const e=$('hudCam');if(!e||!window.K||!K.CAM3)return;const l=e.querySelector('.rl'),b=e.querySelector('.rb');if(l)l.textContent=G.T('cam3.'+K.CAM3.mode);if(b)b.setAttribute('aria-label',G.T('cam3.aria'));},
 dock(show){const e=$('dockWrap');if(e)e.classList.toggle('tuck',!show);},
 /* ภารกิจ "ยายฝากไว้วันนี้" — H1 เป็นภารกิจนำทางในเครื่อง (ไม่มีรางวัล) · รางวัลจริงต้องออกจากเซิร์ฟเวอร์ (H2) */
 quests(){const d=G.S.hub().quests;return [{k:'ticket'},{k:'yai'},{k:'marble'}].map(x=>Object.assign(x,{t:G.T('q.'+x.k),h:G.T('q.'+x.k+'H'),done:!!d[x.k]}));},
 questDone(k){let n=false;G.S.patchHub(h=>{if(!h.quests[k]){h.quests[k]=Date.now();n=true;}});if(n){const q=H.quests().find(x=>x.k==k);G.toast(G.T('hud.qdone',{t:q.t}),2600,'check');G.A.sfx('sfx_bell');if(H.mode!='none')H.show(H.mode);}}};
/* §23 เดินแล้วจอสะอาด (เจ้าของสั่ง 9 ธ.ค. 17:58) — เริ่มเดิน (แตะพื้น/ลากนิ้ว/คีย์บอร์ด/วิ่งอัตโนมัติไปหมุด) = ซ่อน HUD + หมุด + ป้ายยาย + คำแนะนำแบบเฟด · คงไว้เฉพาะปุ่มสลับมุมกล้อง (.hcam)
   ซ่อนอยู่: แตะ 1 ครั้ง = โชว์กลับอย่างเดียว ไม่สั่งเดิน (app.js เรียก CW.tap) · หยุดเดิน 1 วิ = โชว์เอง · ซ่อนเมื่อไร = pointer-events none + aria-hidden + inert
   ซ่อนเฉพาะตอนเดินในฉาก (ฉากมีเมธอด walking()) · แผ่น/หน้าต่าง/ม่าน/มินิเกม/กาชา เปิด = โชว์ทันที · prefers-reduced-motion = ไม่เฟด */
const CE={},ce=id=>(CE[id]&&CE[id].isConnected)?CE[id]:(CE[id]=document.getElementById(id));   /* L1: เก็บ element ไว้ ไม่ query ทุกเฟรม */
const CW=G.CW={hidden:false,tapShown:false,w:false,stopAt:0,idleMs:1000,forceRm:false,
 rm(){return !!(CW.forceRm||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches));},
 can(){const a=G.app,sc=a&&G.SC&&G.SC[a.state];if(!sc||!sc.walking||H.mode=='none'||a.busy)return false;if(G.sheet&&G.sheet.stack.length)return false;
  if(G.curtain&&G.curtain.isOn&&G.curtain.isOn())return false;const g=ce('gacha'),l=ce('h2layer'),mg=ce('screen');return !((g&&g.classList.contains('on'))||(l&&l.childElementCount)||(G.FMG&&G.FMG.active&&G.FMG.active())||(mg&&mg.getElementsByClassName('h2mgw').length>0));},
 sync(on){if(on==null)on=CW.hidden;document.querySelectorAll('#pins,#hud>*:not(.hcam),#screen>.obs').forEach(e=>{if(on){e.setAttribute('aria-hidden','true');e.setAttribute('inert','');}else{e.removeAttribute('aria-hidden');e.removeAttribute('inert');}});},
 set(on){if(on===CW.hidden)return;CW.hidden=on;CW.stopAt=0;const a=$('app');if(a){a.classList.toggle('cw-rm',CW.rm());a.classList.toggle('cw',on);}CW.sync(on);},
 tap(){if(!CW.hidden)return false;CW.tapShown=true;CW.set(false);return true;},
 tick(){let ok=false,w=false;try{ok=CW.can();w=ok&&!!G.SC[G.app.state].walking();}catch(e){}
  if(!ok){CW.w=false;CW.tapShown=false;if(CW.hidden)CW.set(false);return;}
  if(w){CW.stopAt=0;if(!CW.w){CW.w=true;CW.tapShown=false;}if(!CW.hidden&&!CW.tapShown)CW.set(true);return;}
  CW.w=false;CW.tapShown=false;if(!CW.hidden){CW.stopAt=0;return;}
  const n=performance.now();if(!CW.stopAt)CW.stopAt=n;else if(n-CW.stopAt>=CW.idleMs)CW.set(false);}};
/* เปลี่ยนภาษากลางฉาก: HUD · หมุด · ป้ายปุ่มตามบริบท เขียนใหม่ (หน้าจอเต็มของฉาก เช่น แผนที่/สร้างตัวละคร จะเปลี่ยนตอนเข้าครั้งหน้า) */
G.UIACT=G.UIACT||{};G.UIACT['wx-toggle']=()=>H.wxOpen();G.UIACT['hmore']=()=>H.more();
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#hudMore,[data-act=hmore]'))H.more(false);if(!e.target.closest('#hudWx,#hudWxP'))H.wxOpen(false);});
document.addEventListener('pointerup',e=>{if(e.target.closest('#hudMore [data-act]'))setTimeout(()=>H.more(false),220);});
document.addEventListener('h1-lang',()=>{if(H.mode!='none')H.show(H.mode);G.P.relang();});
})();
