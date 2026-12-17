/* หน้าจอ (P2 เป็นเจ้าของ): สร้าง HTML ของแต่ละหน้า/แผ่น · ฉาก (scenes/*.js) ส่ง state มา แล้วฟัง G.act
   ข้อความทั้งหมดอยู่ใน ui/strings.js (G.T) · ข้อความไทยที่ฉากส่งมาตรงๆ ผ่าน G.tr
   ตัวรับการกระทำของแผ่น (ภารกิจ สมุดสะสม กระติบ เพื่อน แต่งตัว ตั้งค่า ภาษา) อยู่ท้ายไฟล์ → G.UIACT */
(function(){
const G=window.G;const IMG=b=>'img/face_'+b+'.png';const T=(k,p)=>G.T(k,p);
const KIDS=['kla','keng','fang','oi'];
const TONES=[['light','#e6b890'],['tan','#c98f62'],['deep','#9a6642'],['dark','#6e4630']];
/* ช่วงอายุ: map ตรงกับช่วงบนเซิร์ฟเวอร์ (safety.js: u13 · t13_19 · a20) · 20+ = เกณฑ์กาชาของเจ้าของ */
const AGES=[['t13_19','a1315'],['t13_19','a1619'],['a20','a20']];
/* 20 จังหวัดอีสาน: [คีย์แสตมป์, ไทย, English] — คีย์ udon ตรงกับที่ village.js เขียน */
const PROV=[['korat','นครราชสีมา','Nakhon Ratchasima'],['buriram','บุรีรัมย์','Buriram'],['surin','สุรินทร์','Surin'],['sisaket','ศรีสะเกษ','Sisaket'],['ubon','อุบลราชธานี','Ubon Ratchathani'],
 ['yasothon','ยโสธร','Yasothon'],['chaiyaphum','ชัยภูมิ','Chaiyaphum'],['amnat','อำนาจเจริญ','Amnat Charoen'],['buengkan','บึงกาฬ','Bueng Kan'],['nblp','หนองบัวลำภู','Nong Bua Lamphu'],
 ['khonkaen','ขอนแก่น','Khon Kaen'],['udon','อุดรธานี','Udon Thani'],['loei','เลย','Loei'],['nongkhai','หนองคาย','Nong Khai'],['msk','มหาสารคาม','Maha Sarakham'],
 ['roiet','ร้อยเอ็ด','Roi Et'],['kalasin','กาฬสินธุ์','Kalasin'],['sakon','สกลนคร','Sakon Nakhon'],['nakhonphanom','นครพนม','Nakhon Phanom'],['mukdahan','มุกดาหาร','Mukdahan']];
const pn=p=>G.lang()=='en'?p[2]:p[1];
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const steps=n=>{const L=['cr.s1','cr.s2','cr.s3','cr.s4'];return '<div class="steps">'+L.map((t,i)=>(i?'<i class="sline"></i>':'')+'<div class="stp2 '+(i<n?'on':'')+(i==n-1?' now':'')+'"><i></i>'+T(t)+'</div>').join('')+'</div>';};
const dots=(n,N)=>{let h='<div class="abs row" style="left:0;right:0;bottom:calc(22px + env(safe-area-inset-bottom));justify-content:center;gap:7px">';for(let i=1;i<=N;i++)h+='<i class="stp '+(i<=n?'on':'')+'"></i>'+(i<N?'<i class="stl"></i>':'');return h+'</div>';};
const prof=()=>{const h=G.S.hub(),ex=G.acct.existing(),p=h.profile;return {h,ex,b:p.b||ex.av.b||'kla',k:p.k||ex.av.k||'light',band:p.band||ex.band,name:ex.name||p.name||''};};
const S=G.SCR={KIDS,TONES,AGES,PROV,
 /* ฉากเปิด: แถบดำแบบหนัง + ตั๋ว "ข้าม" มุมขวาบน + คำบรรยาย + ลูกแก้วบอกตอน */
 opening(shot,N,cap){return '<div class="bar" style="top:0;height:12%"></div><div class="bar" style="bottom:0;height:17%"></div>'+
  '<div class="abs op-skip" style="right:calc(14px + env(safe-area-inset-right));top:calc(20px + env(safe-area-inset-top));width:104px">'+tk(T('skip'),'skip','sec sm','','skip')+'</div><div class="abs t" style="left:calc(18px + env(safe-area-inset-left));top:calc(32px + env(safe-area-inset-top));letter-spacing:1px">'+T('ep1')+'</div>'+
  '<div class="cap ol fadein op-cap" style="bottom:calc(9% + 18px)">'+G.tr(cap)+'</div>'+dots(shot,N);},
 createA(st){const name=st.name||'';return '<div class="shade-t" style="height:150px"></div><div class="shade-b cr-shade" style="height:52%"></div>'+
  '<div class="abs col cr-top" style="left:0;right:0;top:calc(18px + env(safe-area-inset-top));align-items:center;gap:8px"><div class="h1 ol">'+T('cr.title')+'</div>'+steps(st.step||1)+'</div>'+
  '<div class="abs paper postcard" style="right:12px;top:calc(118px + env(safe-area-inset-top))">'+T('cr.view')+'<br><b id="pcView">'+G.tr(st.view[0])+'</b><br><span id="pcNext">'+T('cr.next')+G.tr(st.view[1])+'</span></div>'+
  '<div class="abs row cr-hint" style="left:14px;bottom:calc(52% + 6px);gap:6px"><span class="pill" style="height:26px;font-size:11px">'+ic('hand',14)+T('cr.tapHint')+'</span></div>'+
  '<div class="abs plate cpanel"><div class="row" style="justify-content:space-between">'+KIDS.map(f=>'<div class="col tapx" data-act="kid:'+f+'" style="align-items:center;gap:5px"><div class="face '+(st.b==f?'sel':'')+'" style="background-image:url('+IMG(f)+')">'+(st.b==f?'<i class="gem" style="right:-5px;top:-5px">'+ic('check',11)+'</i>':'')+'</div><span class="rl" style="'+(st.b==f?'color:#ffe7a8':'')+'">'+T('kid.'+f)+'</span></div>').join('')+'</div>'+
  '<div class="row" style="margin-top:14px;gap:9px"><span class="lab">'+T('cr.tone')+'</span>'+TONES.map(t=>'<i class="sw tapx '+(st.k==t[0]?'sel':'')+'" data-act="tone:'+t[0]+'" style="background:'+t[1]+'" title="'+T('tone.'+t[0])+'"></i>').join('')+'</div>'+
  '<div class="row" style="margin-top:16px;gap:10px"><label class="paper row nameT" style="flex:1"><span class="nl">'+T('cr.nameOn')+'</span><input id="nameIn" maxlength="16" autocomplete="off" spellcheck="false" placeholder="'+T('cr.namePh')+'" value="'+esc(name)+'"'+(st.locked?' readonly':'')+'><span class="nc" id="nameCnt">'+name.length+'/16</span></label>'+(st.locked?'':rb('dice',T('cr.dice'),'','','','randname'))+'</div>'+
  '<div class="nerr" id="nameErr">'+(st.locked?T('cr.locked'):G.tr(st.err||''))+'</div>'+
  '<div style="margin-top:6px">'+tk(st.busy?T('cr.punching'):T('cr.punch'),'ticket',st.busy?'wait':'',T('cr.step3of4'),'create-next')+'</div></div>';},
 createB(st){return '<div class="shade-t" style="height:150px"></div><div class="shade-b cr-shade" style="height:46%"></div>'+
  '<div class="abs row" style="left:12px;top:calc(14px + env(safe-area-inset-top))">'+rb('back','','','','','create-back')+'</div>'+
  '<div class="abs col cr-top" style="left:0;right:0;top:calc(18px + env(safe-area-inset-top));align-items:center;gap:8px"><div class="h1 ol">'+T('cr.ticketOf')+esc(st.name)+'</div>'+steps(4)+'</div>'+
  '<div class="abs plate cpanel"><div class="h2" style="color:#ffe7a8">'+T('cr.ageQ')+'</div><div class="t" style="margin-top:2px">'+T('cr.ageNote')+'</div>'+
  '<div class="row" style="gap:9px;margin-top:12px">'+AGES.map(a=>{const id=a[1];return '<div class="age tapx '+(st.age==id?'sel':'')+'" data-act="age:'+id+'">'+T('cr.'+id)+'<small>'+T('cr.'+id+'s')+'</small>'+(st.age==id?'<i class="gem">'+ic('check',11)+'</i>':'')+'</div>';}).join('')+'</div>'+
  '<div class="row" style="justify-content:center;margin-top:12px"><span class="u13 tapx '+(st.age=='u13'?'sel':'')+'" data-act="age:u13">'+T('cr.u13')+'</span></div>'+
  (st.age=='u13'?'<div class="note" style="margin-top:8px">'+T('cr.u13n')+'</div>':'')+
  '<div style="margin-top:16px">'+tk(st.busy?T('cr.going'):T('cr.go'),'train',st.age&&!st.busy?'':'wait',T('cr.once'),'create-go')+'</div></div>';},
 map(st){return '<div class="shade-t" style="height:110px"></div><div class="abs row" style="left:12px;top:calc(14px + env(safe-area-inset-top))">'+rb('back','','','','','map-back')+'</div>'+
  '<div class="abs col map-top" style="left:0;right:0;top:calc(16px + env(safe-area-inset-top));align-items:center;gap:2px"><div class="h1 ol">'+T('map.title')+'</div><div class="t ol">'+T('map.sub')+'</div></div>'+
  '<div class="abs pill obs map-stamps" style="right:12px;top:calc(70px + env(safe-area-inset-top));height:26px;font-size:11px">'+ic('book',15)+T('map.stamps',{n:st.stamps||0})+'</div>'+
  '<div class="abs plate cpanel obs"><div class="regcard"><div class="swatch">'+ic('home',34)+'</div><div style="flex:1"><div class="row" style="justify-content:space-between"><span class="h1">'+T('map.isan')+'</span><span class="pill" style="height:24px;font-size:11px">'+ic(st.wxIcon||'sun',14)+G.tr(st.wx)+'</span></div><div class="t" style="line-height:1.35;margin-top:2px">'+T('map.isanD')+'</div></div></div>'+
  '<div style="margin-top:14px">'+tk(T('map.go'),'train','',T('map.goNo'),'map-go')+'</div></div>';},
 /* ตั้งค่า: ความละเอียด · สั่น · เสียง · ภาษา · บัญชี */
 settings(){const Q=K.Q,i=Q.info(),hd=Q.preview('hd'),fh=Q.preview('fhd'),m=Q.mode,v=G.S.vib(),s=G.S.snd(),a=G.acct.status(),ex=G.acct.existing(),lg=G.lang();
  const band=T('band.'+(ex.band||'none'));const rec=G.acct.rec||{},nbad=ex.nameIssue?'<br><b>'+T('ac.nameBad',{why:T('ac.why.'+(['taken','bad','other'].indexOf(ex.nameIssue)>=0?ex.nameIssue:'other'))})+'</b>':'';
  const recb=rec.state=='found'?'<br>'+T('ac.recFound',{n:rec.found||1})+'<div style="margin-top:8px">'+tk(T('ac.recAsk'),'sparkle','sec sm',T('ac.recAskNo'),'recover-ask')+'</div>':rec.state=='wait'?'<br>'+T('ac.recWait',{at:new Date(rec.at||Date.now()).toLocaleString(G.lang()=='en'?'en-GB':'th-TH')}):'';
  const chip=(act,on,label,sub)=>'<span class="chip '+(on?'sel':'')+'" data-act="'+act+'">'+label+(sub?'<small>'+sub+'</small>':'')+'</span>';
  const qi=i,qm=Q.q||'auto',qn=T('st.q'+qi.tier),qchip=(k)=>chip('q:'+k,qm==k,T('st.q'+k),T('st.q'+k+'S'));
  return '<div class="srow" style="margin-top:4px">'+tk(T('hp.btn'),'book','sm',T('hp.btnNo'),'help')+'</div>'+
   '<div class="srow"><div class="lab">'+ic('sparkle',17)+T('st.q')+'</div><div class="opts q4">'+qchip('auto')+qchip('high')+qchip('mid')+qchip('low')+'</div>'+
   '<div class="note" id="qNote">'+T('st.qnow',{a:qm=='auto'?T('st.qauto2'):'',t:qn,s:T(qi.shMap?'st.on':'st.off').toLowerCase(),p:T(qi.post?'st.on':'st.off').toLowerCase()})+'<br>'+T('st.qN')+'</div></div>'+
   '<div class="srow"><div class="lab">'+ic('eye',17)+T('st.res')+'</div><div class="opts">'+
   chip('res:auto',m=='auto',T('st.auto'),T('st.autoS'))+chip('res:hd',m=='hd','HD',T('st.hdS'))+chip('res:fhd',m=='fhd','FHD',T('st.fhdS'))+'</div>'+
   '<div class="note" id="resNote"><b>'+T('st.now',{w:i.w,h:i.h})+'</b> · '+T('st.shadow')+' '+T(i.shadow?'st.on':'st.off').toLowerCase()+' · '+T('st.fx')+' '+T(i.fx?'st.full':'st.low')+'<br>HD = '+hd.w+' × '+hd.h+' · FHD = '+fh.w+' × '+fh.h+'<br>'+T('st.autoN')+'</div></div>'+
   '<div class="srow"><div class="lab">'+ic('hand',17)+T('st.vib')+'</div><div class="opts sm">'+chip('vib:1',v,T('st.on'))+chip('vib:0',!v,T('st.off'))+'</div></div>'+
   '<div class="srow"><div class="lab">'+ic('horn',17)+T('st.snd')+'</div><div class="opts sm">'+chip('snd:all',s=='all',T('st.sndAll'))+chip('snd:amb',s=='amb',T('st.sndAmb'))+chip('snd:off',s=='off',T('st.sndOff'))+'</div><div class="note" style="margin-top:8px">'+T('st.sndN')+'</div></div>'+
   '<div class="srow"><div class="lab">'+ic('flag',17)+T('st.lang')+'</div><div class="opts sm">'+chip('lang:th',lg=='th','ไทย')+chip('lang:en',lg=='en','English')+'</div></div>'+
   '<div class="srow"><div class="lab">'+ic('kids',17)+T('st.acct')+'</div><div class="note" style="margin-top:6px">'+T('st.name')+' <b>'+esc(ex.name||'–')+'</b> · '+T('st.band')+' '+band+'<br>'+(a.authWait?T('ac.authWait'):a.pending?T('ac.pending',{n:a.pending}):(a.ready?T('ac.ready'):T('ac.local')))+''+nbad+recb+'<br>'+T('ac.link')+'</div></div>'+
   '<div class="row" style="gap:10px;margin-top:18px"><div style="flex:1">'+tk(T('st.replay'),'skip','sec sm',T('ep1b'),'replay')+'</div></div>';},
 /* ---------- ภารกิจ "ยายฝาก" ---------- */
 quests(){const q=G.HUD.quests(),n=q.filter(x=>x.done).length,now=q.findIndex(x=>!x.done);
  return '<div class="t" style="margin:4px 0 10px">'+T('qs.lead')+'</div>'+
   '<div class="qprog"><div class="beads">'+q.map(x=>'<i class="'+(x.done?'on':'')+'"></i>').join('<b></b>')+'</div><span>'+T('qs.prog',{n:n,m:q.length})+'</span></div>'+
   '<div class="qlist">'+q.map((x,i)=>{const c=x.done?'done':i==now?'now':'';return '<div class="qrow '+c+'"><i class="qchk">'+(x.done?ic('check',13):i==now?ic('flag',13):'')+'</i><div class="qtx"><b>'+x.t+'</b><span>'+x.h+'</span></div><em>'+(x.done?T('qs.done'):i==now?T('qs.now'):'')+'</em></div>';}).join('')+'</div>'+
   '<div class="t" style="font-size:10.5px;margin-top:12px">'+T('qs.tix')+'</div><div class="tix">'+'<i></i>'.repeat(7)+'</div>'+
   '<div class="note">'+T('qs.note')+'</div>';},
 /* ---------- สมุดสะสม: ช่องแสตมป์ 20 จังหวัดอีสาน ---------- */
 stamps(){const st=G.S.hub().stamps||{},n=PROV.filter(p=>st[p[0]]).length;
  return '<div class="row" style="justify-content:space-between;margin:4px 0 10px;gap:8px"><div class="h2" style="color:#ffe7a8">'+T('sp.head')+'</div><span class="pill" style="height:26px;font-size:11.5px;flex:none">'+ic('stamp',15)+T('sp.count',{n:n})+'</span></div>'+
   '<div class="spgrid">'+PROV.map((p,i)=>st[p[0]]?'<div class="stc on"><i class="stno2">'+(i+1)+'</i><span class="ink">'+ic('stamp',26)+'</span><b>'+pn(p)+'</b></div>':'<div class="stc" title="'+T('sp.empty')+'"><i class="stno2">'+(i+1)+'</i><span class="ink">'+ic('stamp',26)+'</span><b>'+pn(p)+'</b></div>').join('')+'</div>'+
   '<div class="note">'+T('sp.hint')+'</div>';},
 /* ---------- กระติบ: ของในเครื่อง (ได้จากความคืบหน้าในเครื่องนี้ · ไม่ใช่ของจากเซิร์ฟเวอร์) ---------- */
 bag(){const h=G.S.hub(),st=Object.keys(h.stamps||{}).length,items=[];
  if(h.profile.done)items.push(['ticket','bg.ticket','bg.ticketD',0]);if(h.quests.ticket)items.push(['map','bg.map','bg.mapD',0]);
  if(st)items.push(['stamp','bg.stamp','bg.stampD',st]);if(h.quests.yai)items.push(['sprout','bg.corn','bg.cornD',0]);
  const slots=[];for(let i=0;i<8;i++){const it=items[i];slots.push(it?'<div class="bgc on"><div class="bgi">'+ic(it[0],28)+(it[3]>1?'<i class="badge" style="background:#2f4a66">'+it[3]+'</i>':'')+'</div><b>'+T(it[1])+'</b><span>'+T(it[2])+'</span></div>':'<div class="bgc"><div class="bgi"></div><span>'+T('bg.empty')+'</span></div>');}
  return '<div class="t" style="margin:4px 0 10px">'+T('bg.lead')+' · '+items.length+'/8</div><div class="bggrid">'+slots.join('')+'</div><div class="note">'+T('bg.note')+'</div>';},
 /* ---------- เพื่อน: หน้าว่างพร้อมคำอธิบาย (ไม่มีแชตพิมพ์) ---------- */
 friends(){const sf=G.acct.safety();
  if(sf.child)return '<div class="frempty"><div class="swatch" style="width:72px;height:72px">'+ic('lock',38)+'</div><div class="h2" style="color:#ffe7a8;margin-top:10px">'+T('fr.safeT')+'</div><div class="t" style="margin-top:4px;line-height:1.45;max-width:320px">'+T('fr.safeB')+'</div></div>'+
   '<div class="note">'+ic('wave',14)+' '+T('fr.rule1')+'<br>'+T('fr.safeN')+'</div>';
  return '<div class="frempty"><div class="swatch" style="width:72px;height:72px">'+ic('kids',38)+'</div><div class="h2" style="color:#ffe7a8;margin-top:10px">'+T('fr.empty')+'</div><div class="t" style="margin-top:4px;line-height:1.45;max-width:320px">'+T('fr.body')+'</div></div>'+
   '<div class="note">'+ic('wave',14)+' '+T('fr.rule1')+'<br>'+T('fr.rule3')+'</div>'+
   '<div style="margin-top:14px">'+tk(T('fr.go'),'marble','',T('fr.goNo'),'play-marble')+'</div>';},
 /* ---------- แต่งตัว: ทางเข้าหน้าตัวละคร (ตอนนี้แสดงตัวละคร+สีผิว · ทรงผม = เร็วๆ นี้) ---------- */
 dress(){const p=prof(),url=window.H1_CFG&&H1_CFG.charpageUrl;
  return '<div class="drtop"><div class="drface" style="background-image:url('+IMG(p.b)+')"></div><div style="min-width:0"><div class="lab">'+T('dr.you')+'</div><div class="h1" style="line-height:1.15">'+esc(p.name||T('hud.newPlayer'))+'</div><div class="t">'+T('kid.'+p.b)+' · '+T('tone.'+p.k)+'</div></div></div>'+
   '<div class="srow"><div class="lab">'+T('dr.tone')+'</div><div class="row" style="gap:12px;margin-top:8px">'+TONES.map(t=>'<div class="col" style="align-items:center;gap:4px"><i class="sw '+(p.k==t[0]?'sel':'')+'" style="background:'+t[1]+'">'+(p.k==t[0]?'<i class="gem" style="right:-6px;top:-6px">'+ic('check',11)+'</i>':'')+'</i><span class="t" style="font-size:10px">'+T('tone.'+t[0])+'</span></div>').join('')+'</div></div>'+
   '<div class="srow"><div class="lab">'+T('dr.hair')+'</div><div class="row" style="gap:10px;margin-top:8px"><span class="chip wait" style="height:44px">'+ic('sand',15)+T('dr.hair')+'<small style="font-size:10px">'+T('dr.soon')+'</small></span><span class="t" style="font-size:11px;line-height:1.35">'+T('dr.hairD')+'</span></div></div>'+
   '<div class="note">'+T('dr.note')+'</div>'+
   '<div style="margin-top:14px">'+tk(T('dr.open'),'shirt',url?'':'wait',T('dr.openNo'),'dress-open')+'</div>'+
   '<div style="margin-top:12px">'+tk(T('gc.entry'),'sparkle','sec',T('gc.entryNo'),'gpick')+'</div>';},
 soon(what){return '<div class="note" style="margin-top:12px"><b>'+what+'</b> · '+T('dr.soon')+'</div>';},
 yai(){const q=G.HUD.quests(),n=q.filter(x=>x.done).length;return '<div class="row" style="gap:12px;margin-top:10px"><div class="swatch">'+ic('home',34)+'</div><div class="t" style="flex:1;font-size:13px;line-height:1.45">'+
  (n>=q.length?T('yai.done'):T('yai.todo',{n:q.length-n}))+'</div></div>'+S.quests();},
 marble(){return '<div class="t" style="margin-top:8px;font-size:13px;line-height:1.45">'+T('mb.body')+'</div>'+
  '<div class="capnote"><span>'+ic('coin',13)+T('mb.c1')+'</span><span>'+ic('marble',13)+T('mb.c2')+'</span></div>'+
  '<div style="margin-top:14px">'+tk(T('mb.play'),'marble','',T('mb.playNo'),'play-marble')+'</div>';},
 toss(){return '<div class="t" style="margin-top:8px;font-size:13px;line-height:1.45">'+T('ts.body')+'</div>'+   /* B8d: ลานทอยเส้นในหมู่บ้าน (แบบ marble()) */
  '<div style="margin-top:14px">'+tk(T('ts.play'),'kids','',T('ts.playNo'),'play-toss')+'</div>';},
 market(open){return '<div class="t" style="margin-top:8px;font-size:13px;line-height:1.45">'+T(open?'mk.open':'mk.closed')+'</div>'+
  '<div class="jobs">'+[['shirt',1],['basket',2],['sprout',3],['marble',4]].map(x=>{const on=x[1]==3&&G.farm&&G.farm.on&&G.farm.on();return '<div class="job '+(on?'tapx" data-act="mk-seed':'wait')+'">'+(on?'':'<span class="tag2">'+ic('sand',11)+T('mk.soon')+'</span>')+'<div class="ji">'+ic(x[0],24)+'</div><div><b>'+T('mk.i'+x[1])+'</b><span>'+T('mk.i'+x[1]+'s')+'</span></div></div>';}).join('')+'</div>'+
  '<div class="note">'+T('mk.note')+'</div>';}};
/* ---------- ตัวรับการกระทำ (ดักก่อน app.js) ---------- */
const U=G.UIACT,open=(id,html,title,icon)=>G.sheet.open(id,html,{title:title,icon:icon});
const refresh=()=>{const t=G.sheet.top();if(t&&t.id=='settings')G.sheet.set('settings',S.settings());else if(t&&t.id=='friends')G.sheet.set('friends',S.friends());};
U.settings=()=>{open('settings',S.settings(),T('st.title'),'bell');if(G.acct.recoverCheck)G.acct.recoverCheck();};
const recBody=(busy)=>'<div class="t" style="line-height:1.5;margin-top:8px">'+T('rc.body')+'</div><div style="margin-top:16px">'+tk(busy?T('rc.busy'):T('rc.go'),'sparkle',busy?'wait':'',T('rc.goNo'),'recover-do')+'</div><div style="margin-top:12px">'+tk(T('rc.cancel'),'back','sec sm','','sheet-close')+'</div>';
U['recover-ask']=()=>open('recover',recBody(false),T('rc.title'),'sparkle');
U['recover-do']=()=>{G.sheet.set('recover',recBody(true));G.acct.recover().then(r=>{G.sheet.close();if(r.ok){G.toast(T('rc.ok',{c:r.coins,i:r.items}),3200,'check');G.A.sfx('sfx_stamp');}else G.toast(T('rc.fail'),3200,'lock');refresh();if(G.HUD.mode!='none')G.HUD.show(G.HUD.mode);});};
let authToast=false;   /* เซสชันเดิมอ่านช้า (G.acct.authWait): แจ้งครั้งเดียว · ไม่สร้างบัญชีใหม่ทับ */
window.addEventListener('hub-acct',e=>{refresh();if(G.HUD.mode!='none')G.HUD.show(G.HUD.mode);if(e&&e.detail&&e.detail.authWait&&!authToast){authToast=true;G.toast(T('ac.authWait'),3600,'sand');}});
U['settings-refresh']=refresh;
U.help=()=>{G.L.script('ui/help.js').then(()=>G.HELP.open()).catch(()=>G.toast(T('hp.fail'),2600,'lock'));};   /* วิธีเล่น: โหลด ui/help.js ตอนกด (ไม่อยู่ในเส้นทางโหลดแรก) */
U.quests=()=>{if(G.farm&&G.farm.on&&G.farm.on()&&G.farm.openQuests)return G.farm.openQuests();open('quests',S.quests(),T('qs.title'),'slate');};   /* H2-U: แผ่นภารกิจ v2 (ฟาร์มเปิดแล้ว) — G.farm.openQuests() เรียก G.H2UI.open('yai', vm) */
U.stamps=()=>open('stamps',S.stamps(),T('sp.title'),'book');
U.friends=()=>open('friends',S.friends(),T('fr.title'),'kids');
U.bag=()=>open('bag',S.bag(),T('bg.title'),'basket');
U.dress=()=>open('dress',S.dress(),T('dr.title'),'shirt');
U['dress-open']=()=>{const u=window.H1_CFG&&H1_CFG.charpageUrl;if(u)location.href=new URL(u,location.href).href;};
/* กาชา (P6): กดแล้วค่อยโหลด ui/gacha.js — ไม่อยู่ในเส้นทางโหลดแรก · จุดเชื่อมจุดเดียวตาม p6/HOOK.md */
/* แผ่นเลือกตู้กาชา: รายการตู้/เปิด-ปิด/ราคา/โอกาส อ่านจากเซิร์ฟเวอร์ (op:info ต่อตู้) ไม่ใส่ราคาเอง · ตู้ที่ปิด (ไม่อยู่ใน info.boxes) = การ์ดเทา "เร็วๆ นี้" · ปุ่มกลับ/Back ปิดแผ่น */
const GP={hist:false,rid:0,KNOWN:['yai1','can1']};
const gpEsc=x=>String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const gpNf=n=>Number(n||0).toLocaleString(G.lang()=='en'?'en-US':'th-TH');
const gpClose=()=>{const t=G.sheet.top();if(t&&t.id=='gachapick')G.sheet.close();};
window.addEventListener('popstate',()=>{if(GP.hist){GP.hist=false;gpClose();}});   /* ปุ่ม Back ของเครื่อง/เบราว์เซอร์ */
const gpCard=(id,r)=>{const A=G.GACHA.T,b=r&&r.box,nm=b&&b.n?(b.n[G.lang()=='en'?'en':'th']||b.n.th):(T('gp.'+id)!='gp.'+id?T('gp.'+id):id);
 const ico=(b&&b.kind=='t')||id=='can1'?'coin':'gc_chest';
 if(!r)return '<div class="gpk off"><div class="gph"><span class="gpi">'+ic(ico,28)+'</span><div class="gpn"><b>'+gpEsc(nm)+'</b><small>'+(id=='can1'?T('gp.can1s'):'')+'</small></div></div><div style="margin-top:10px">'+tk(T('gp.soon'),'sand','wait sm','','')+'</div></div>';
 const cats=[...new Set((r.items||[]).map(x=>x.cat||'o'))],cur=b&&b.cur=='t'?'gc_tcoin':'coin',bp=r.bp||10000,open=r.open!==false;
 return '<div class="gpk'+(open?'':' off')+'"><div class="gph"><span class="gpi">'+ic(ico,28)+'</span><div class="gpn"><b>'+gpEsc(nm)+'</b><small>'+gpEsc(cats.map(c=>A('cat_'+c)).join(' · '))+' · '+T('gp.items',{n:gpNf((r.items||[]).length)})+'</small></div></div>'+
  '<div class="gpo"><span>'+T('gp.leg',{p:'<b>'+G.GACHA.pct(r.rates.l/bp)+'</b>'})+'</span><span class="gpl tapx" role="button" tabindex="0" data-act="gp-go:'+id+':rates">'+ic('eye',14)+T('gp.odds')+'</span></div>'+
  '<div class="gpp"><span class="pill">'+ic(cur,16)+'<b>'+gpNf(r.price)+'</b><small>'+T('gp.one')+'</small></span><span class="pill">'+ic(cur,16)+'<b>'+gpNf(r.price10)+'</b><small>'+T('gp.ten')+'</small></span></div>'+
  '<div style="margin-top:10px">'+(open?tk(T('gp.go'),ico=='coin'?'coin':'gc_chest','sm','','gp-go:'+id):tk(T('gp.closed'),'lock','lock sm','',''))+'</div></div>';};
U.gpick=()=>{const rid=++GP.rid;
 G.sheet.open('gachapick','<div class="note">'+T('gp.load')+'</div>',{title:T('gp.title'),icon:'chest',onClose:()=>{if(GP.hist){GP.hist=false;try{history.back();}catch(e){}}}});
 try{history.pushState({gp:1},'');GP.hist=true;}catch(e){}
 const set=h=>{const t=G.sheet.top();if(rid==GP.rid&&t&&t.id=='gachapick')G.sheet.set('gachapick',h);};
 G.L.script('ui/gacha.js').then(()=>G.acct.call('gacha',{op:'info'})).then(r0=>{
  if(!r0||!r0.rates)throw new Error('bad');
  const ids=(r0.boxes||[]).map(b=>b.id);GP.KNOWN.forEach(k=>{if(ids.indexOf(k)<0)ids.push(k);});
  return Promise.all(ids.map(id=>id==(r0.box&&r0.box.id)?r0:isOn(r0,id)?G.acct.call('gacha',{op:'info',box:id}).catch(()=>null):null)).then(rs=>({ids,rs}));
 }).then(o=>set('<div class="t" style="margin:2px 0 8px;font-size:12px;line-height:1.4">'+T('gp.note')+'</div>'+o.ids.map((id,i)=>gpCard(id,o.rs[i])).join('')),
  ()=>set('<div class="note">'+T('gc.fail')+'</div>'));};
const isOn=(r0,id)=>(r0.boxes||[]).some(b=>b.id==id);   /* อยู่ใน info.boxes = เปิดอยู่ */
U['gp-go']=a=>{const p=String(a||'').split(':');G.sheet.close();G.GACHA&&G.GACHA.open(p[0],p[1]);};
U.res=a=>{K.Q.set(a);refresh();};
U.vib=a=>{G.S.vib(a=='1');if(a=='1')G.A.buzz(20);refresh();};
U.snd=a=>{G.S.snd(a);G.A.apply();G.A.sfx('sfx_bell');refresh();};
U.lang=a=>{G.setLang(a);const t=G.sheet.top();if(t&&t.id=='settings')G.sheet.set('settings',S.settings(),T('st.title'));};
})();
