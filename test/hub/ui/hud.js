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
 show(mode){H.mode=mode;const el=$('hud');if(mode=='none'){el.innerHTML='';el.classList.remove('hasctx');H.hintRaw='';G.P.obstacles();return;}
  const T=G.T,p=G.S.hub().profile,b=p.b||'kla',name=G.acct.existing().name||p.name||T('hud.newPlayer');
  const coins=G.acct.coins==null?'–':G.acct.coins.toLocaleString('th-TH');
  const child=G.acct.safety().child,q=H.quests(),qd=q.filter(x=>x.done).length;
  el.innerHTML='<div class="shade-t" style="height:150px"></div><div class="shade-b" style="height:170px"></div>'+
   '<div class="abs row obs hplayer"><div class="plate pplate"><div class="pface" style="background-image:url('+IMG(b)+')"></div><div><div class="h2" style="line-height:1.1" id="hudName"></div><div class="t" style="font-size:10.5px;line-height:1.2">'+T('hud.rank')+'</div><div class="xp"><i style="width:12%"></i></div></div></div></div>'+
   '<div class="abs col obs hcoins">'+(G.H2UI?G.H2UI.hudCoins():'<div class="pill'+(G.acct.coins==null?' dim':'')+'" id="hudCoinP" title="'+T('hud.coinTip')+'">'+ic('coin',18)+'<span id="hudCoin">'+coins+'</span></div>')+'</div>'+   /* H2-U: สองสกุล (เหรียญหลัก + เหรียญลูกแก้ว) แตะ = หน้าต่างแลก · สวิตช์ money ปิด = ป้ายเดียวเหมือนเดิม */   /* ตรวจ H1 ข7: ช่องลูกแก้ว "–" ถาวรออก (ยังไม่มีข้อมูลใน H1) · เหรียญยังไม่รู้ = จาง */
   '<div class="abs obs hwx" id="hudWx">'+G.tr(H.wx)+'</div>'+
   '<div class="abs obs hq"><div class="fold tapx" data-act="quests">'+ic('slate',17)+T('hud.yai')+' <b>'+qd+'/'+q.length+'</b></div></div>'+
   '<div class="rail obs">'+rb('slate',T('hud.quests'),'',q.length-qd>0?"<i class='badge'>"+(q.length-qd)+'</i>':'','','quests')+rb('book',T('hud.stamps'),'','','','stamps')+rb('kids',T('hud.friends'),'',child?'<i class="pad">'+ic('lock',13)+'</i>':'','','friends')+'</div>'+
   (mode=='walk'||mode=='village'?'<div class="abs obs hback">'+rb('back',mode=='village'?T('hud.bus'):T('hud.up'),'','','',mode=='village'?'village-exit':'hub-up')+'</div>':'')+
   '<div class="abs hint ol" id="hudHint"></div>'+
   '<div class="abs ctx" id="hudCtx"></div>'+
   '<div id="dockWrap"><div class="dock"></div><div class="dockrow obs">'+rb('wave',T('hud.wave'),'','','','wave')+rb('basket',T('hud.bag'),'','','','bag')+'<div class="big">'+rb('ticket',T('hud.map'),'','','','map')+'</div>'+rb('shirt',T('hud.dress'),'','','','dress')+rb('bell',T('hud.settings'),'','','','settings')+'</div></div>';
  $('hudName').textContent=name;H.hint(H.hintRaw);requestAnimationFrame(()=>G.P.obstacles());},
 /* คำใบ้: ตัดบรรทัดเฉพาะที่ " · " (แต่ละช่วงไม่ตัดกลางคำ เช่น "เดิน" ไม่ตกบรรทัดเดียว — ตรวจ H1 ข7) */
 hint(t){H.hintRaw=t||'';const e=$('hudHint');if(e)e.innerHTML=t?ic('hand',20)+'<span class="hx">'+((p=>p.length>1?p.map(x=>'<span class="nw">'+x+'</span>').join(' · '):p[0])(G.tr(t).split(' · ')))+'</span>':'';},
 weather(html){H.wx=html;const e=$('hudWx');if(e)e.innerHTML=G.tr(html);},
 coins(){if(G.H2UI&&G.money&&G.money.bal){G.H2UI.hudCoinsUpdate();return;}const e=$('hudCoin');if(e)e.textContent=G.acct.coins==null?'–':G.acct.coins.toLocaleString('th-TH');const p=$('hudCoinP');if(p)p.classList.toggle('dim',G.acct.coins==null);},
 ctx(b){const e=$('hudCtx');if(!e)return;const k=b?b.act:'';if(e.dataset.k===k&&e.dataset.l===G.lang())return;e.dataset.k=k;e.dataset.l=G.lang();$('hud').classList.toggle('hasctx',!!b);e.innerHTML=b?tk(G.tr(b.text),b.icon,'sm',G.tr(b.no||''),b.act):'';requestAnimationFrame(()=>G.P.obstacles());},
 dock(show){const e=$('dockWrap');if(e)e.classList.toggle('tuck',!show);},
 /* ภารกิจ "ยายฝากไว้วันนี้" — H1 เป็นภารกิจนำทางในเครื่อง (ไม่มีรางวัล) · รางวัลจริงต้องออกจากเซิร์ฟเวอร์ (H2) */
 quests(){const d=G.S.hub().quests;return [{k:'ticket'},{k:'yai'},{k:'marble'}].map(x=>Object.assign(x,{t:G.T('q.'+x.k),h:G.T('q.'+x.k+'H'),done:!!d[x.k]}));},
 questDone(k){let n=false;G.S.patchHub(h=>{if(!h.quests[k]){h.quests[k]=Date.now();n=true;}});if(n){const q=H.quests().find(x=>x.k==k);G.toast(G.T('hud.qdone',{t:q.t}),2600,'check');G.A.sfx('sfx_bell');if(H.mode!='none')H.show(H.mode);}}};
/* เปลี่ยนภาษากลางฉาก: HUD · หมุด · ป้ายปุ่มตามบริบท เขียนใหม่ (หน้าจอเต็มของฉาก เช่น แผนที่/สร้างตัวละคร จะเปลี่ยนตอนเข้าครั้งหน้า) */
document.addEventListener('h1-lang',()=>{if(H.mode!='none')H.show(H.mode);G.P.relang();});
})();
