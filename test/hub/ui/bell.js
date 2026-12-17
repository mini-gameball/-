/* กระดิ่งแจ้งเตือนในฮับ (G.BELL) — เหมือนกระดิ่งของเกมดีดลูกแก้ว/ทอยเส้น: คำเชิญจากเพื่อน + ข้อมูลต่างๆ (อ่านอย่างเดียว)
   ข้อมูลมาจาก:
   - คำเชิญ: RTDB invites/{uid} (status='pending') ผ่าน G.acct.db · rules เดิม: เจ้าของอ่านได้ + เขียน status ของคำเชิญตัวเองได้ · ไม่ต้องมี rules/server ใหม่
     ทอยเส้น = roomId ตรง /^[A-Za-z0-9_-]{20}-t(\d{1,3})(-p\d{1,3})?$/ (ตรวจก่อน) · เกมดีด = 20 ตัว + -pN (ปัจจุบัน -p4) หรือ 20 ตัวล้วน (รุ่นเก่า ยังแสดง) · อย่างอื่นข้าม
     ข้ามคำเชิญค้างเกิน 2 ชม. (INV_PENDING_TTL ของเกม · ใช้เมื่อรู้เวลาเซิร์ฟเวอร์แล้วเท่านั้น) · คนที่บล็อก (marble.blk) = ปฏิเสธเงียบ แบบเกม
   - ข้อมูลต่างๆ: getMe.rank.news / rankCfg ที่ G.farm.S.getMe เก็บไว้แล้ว (ฮับเรียก getMe ตอนบูตอยู่แล้ว · ไม่เรียกเพิ่ม) · ไม่มี = ไม่แสดงส่วนนี้
   กติกา: ไม่ sign-in เอง (ไม่มีบัญชีพร้อม/ไม่มีชื่อ = ไม่มีกระดิ่ง) · ไม่เปิดแผ่นเอง · ไม่ตอบรับคำเชิญในฮับ (ปุ่ม "ไปเล่น" พาไปหน้าเกม แล้วเกมแสดงแผ่นตอบรับเอง)
   ระหว่างมินิเกม (G.JMG/G.FMG/หน้าต่าง h2mgw) = ไม่ขึ้น toast ไม่ดีดเสียง จุดแดงอัปเดตเฉยๆ (กระดิ่งอยู่ใต้ม่านของ HUD ที่ซ่อนตอนนั้น)
   §23: เดินอยู่ = ปุ่มซ่อนเหมือน HUD อื่น (กดไม่ได้ inert) เหลือจุดแดงเล็กที่กดไม่ได้ (ui/bell.css · #app.cw · CW.sync) · ตำแหน่ง: กลางบน เยื้องขวา (ระหว่างป้ายตัวละครกับป้ายเหรียญ) */
(function(){
const G=window.G,$=id=>document.getElementById(id);if(!G||!G.sheet)return;
const TTL=2*3600*1000,TOSS_RE=/^[A-Za-z0-9_-]{20}-t(\d{1,3})(-p\d{1,3})?$/,MARBLE_RE=/^[A-Za-z0-9_-]{20}(-p\d{1,3})?$/,UID_RE=/^[A-Za-z0-9_-]{1,128}$/,LS_WK='marble.rank.seenWk',LS_ST='marble.rank.seenStart';
const TX={
 title:['กระดิ่ง','Bell'],aria:['แจ้งเตือน','Notifications'],ariaN:['แจ้งเตือน มีรายการใหม่','Notifications, new items'],
 invSec:['คำเชิญเล่น','Game invites'],infoSec:['ข้อมูลต่างๆ','Notices'],none:['ยังไม่มีแจ้งเตือน','Nothing new'],noInv:['ไม่มีคำเชิญตอนนี้','No invites right now'],
 gMarble:['ชวนเล่นดีดลูกแก้ว','invites you to flick marbles'],gToss:['ชวนเล่นทอยเส้น','invites you to play Toi Sen'],
 goMarble:['ไปเล่นดีดลูกแก้ว','Go to marbles'],goToss:['ไปเล่นทอยเส้น','Go to Toi Sen'],no:['ปฏิเสธ','Decline'],friend:['เพื่อน','A friend'],
 toast:['{n} {g}','{n} {g}'],toastMany:['มีคำชวน {k} รายการ · แตะกระดิ่งเพื่อดู','{k} invites · tap the bell'],
 rkStart:['ระบบอันดับเริ่มฤดูแรก{d} — ทุกคนเริ่มจาก 0 พร้อมกัน','Ranking season one starts {d} — everyone starts at 0'],
 rkTrial:['ตอนนี้เป็นช่วงทดลอง แต้มช่วงทดลองจะเริ่มใหม่เป็น 0 ในวันเริ่มฤดู','This is a trial period. Trial points reset to 0 when the season starts.'],
 rkFirst:['ฤดูแรกเริ่มแล้ว ({r})','Season one has started ({r})'],rkNew:['ลีกสัปดาห์ใหม่เริ่มแล้ว ({r})','A new weekly league has started ({r})'],
 rkLast:['สัปดาห์ที่แล้ว: {p}','Last week: {p}'],rkNoPod:['ไม่มีผู้ได้รางวัล','no winners'],rkAnon:['ผู้เล่นไม่ระบุชื่อ','Anonymous player'],
 pl:[['เจ้าสนาม','รอง','อันดับ 3'],['Champion','2nd','3rd']],
 rkMine:['คุณได้อันดับ {n}{pt}{got}','You placed {n}{pt}{got}'],pts:[' ({p} แต้ม)',' ({p} pts)'],
 frame:[{gold:'กรอบทอง',silver:'กรอบเงิน',bronze:'กรอบสำริด'},{gold:'gold frame',silver:'silver frame',bronze:'bronze frame'}],
 got:[' · ได้{f}{t}',' · got {f}{t}'],title2:[' + ฉายา "{t}"',' + title "{t}"'],titleOnly:[' · ได้ฉายา "{t}"',' · got title "{t}"'],till:[' ใช้ได้ถึง {d}',' until {d}'],
 coin:[{m:'เหรียญลูกแก้ว',c:'เหรียญ'},{m:'marble coins',c:'coins'}],
 cnOpen:['มีเหรียญรางวัล {n} {c} รอรับ · ไปกดรับที่เกมดีดลูกแก้ว','{n} {c} prize waiting · claim it in the marble game'],
 cnPaid:['เหรียญรางวัล +{n} {c} เข้ากระเป๋าแล้ว','Prize +{n} {c} was added'],cnExp:['ไม่ได้กดรับในเวลา เหรียญ {n} เข้ากองรางวัลแล้ว','Not claimed in time; {n} coins went back to the pool'],
 cnNo:['ไม่ได้เหรียญรางวัลรอบนี้','No coin prize this round'],rkEvery:['ทุกคนเริ่มจาก 0 พร้อมกัน · เล่นให้ครบเกมเพื่อลุ้นรางวัลท้ายสัปดาห์','Everyone starts at 0 · play full games to win the weekly prize'],isNew:['ใหม่','New'],
 mo:[['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'],['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']],
 dw:[['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'],['Sun','Mon','Tue','Wed','Thu','Fri','Sat']],mon:['วันจันทร์ที่ {d}','Monday {d}']};
const L=()=>G.lang&&G.lang()=='en'?1:0;
const T=(k,p)=>{let s=TX[k][L()];if(typeof s!='string')return s;return p?s.replace(/\{(\w+)\}/g,(m,n)=>p[n]==null?m:p[n]):s;};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=(s,n)=>typeof s=='string'?s.replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,n):'';
const num=v=>typeof v=='number'&&isFinite(v);
const dkey=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof s=='string'?s:'');if(!m)return null;const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));return isNaN(d.getTime())?null:d;};
const dshort=d=>T('dw')[d.getUTCDay()]+' '+d.getUTCDate()+' '+T('mo')[d.getUTCMonth()];
const wkRange=wk=>{const d=dkey(wk);return d?dshort(d)+' – '+dshort(new Date(d.getTime()+6*864e5)):'';};
const A=()=>G.acct;
/* ชื่อผู้เล่นที่ใช้ได้ (ไม่มี/ถูกตีธง = ยังไม่มีชื่อ → ไม่มีกระดิ่ง · เหมือนเกมที่ต้องมีชื่อก่อนฟังคำเชิญ) */
const myName=()=>{try{const a=A(),n=a&&a.existing&&a.existing().name;return n&&a.validName(n)?n:null;}catch(e){return null;}};
const blocked=uid=>{try{const a=JSON.parse(G.S.raw('marble.blk')||'[]');return Array.isArray(a)&&a.indexOf(uid)>=0;}catch(e){return false;}};
/* ช่วงมินิเกม/หน้าที่ห้ามขัด: JMG (อาชีพ) · FMG (ทุ่งนา) · หน้าต่าง h2mgw · ม่าน · ฉากไม่ใช่ที่ที่มี HUD */
const busy=()=>{try{return !!((G.JMG&&G.JMG.active&&G.JMG.active())||(G.FMG&&G.FMG.active&&G.FMG.active())||document.querySelector('#screen .h2mgw')||(G.curtain&&G.curtain.isOn&&G.curtain.isOn())||(G.app&&(G.app.busy||G.app.state=='minigame'))||(($('gacha')||{}).classList||{contains:()=>false}).contains('on'));}catch(e){return false;}};

if(G.BELL)return;   /* กันโหลดซ้ำ (listener/ตัวจับเวลาซ้ำ) */
const B=G.BELL={inv:{},uid:null,ref:null,fAdd:null,fRem:null,off:0,offKnown:false,tmr:null,seen:{},burstT:0,burstN:0,defer:[],openNew:false,
 now(){return Date.now()+(B.off||0);},
 kindOf(roomId){return typeof roomId=='string'?(TOSS_RE.test(roomId)?'toss':MARBLE_RE.test(roomId)?'marble':null):null;},
 expired(v){return B.offKnown&&num(v.createdAt)&&B.now()-v.createdAt>TTL;},
 /* รายการที่ยังใช้ได้ (เรียงใหม่ก่อน) */
 list(){return Object.keys(B.inv).map(k=>Object.assign({id:k},B.inv[k])).filter(v=>!B.expired(v)).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));},
 /* ---------- ฟัง invites/{uid} ---------- */
 ensure(){const a=A();
  const cu=a&&a.auth&&a.auth.currentUser;
  if(B.hid)return;                                                                       /* หน้าถูกซ่อน/ออก = ไม่ฟัง (pageshow กลับมาค่อยต่อ) */
  if(!a||!a.ready||!a.db||!a.uid||!cu||cu.uid!==a.uid||!myName()||!a.safety||a.safety().friends===false){if(B.uid)B.stop();return;}   /* ไม่ sign-in เอง: ไม่มีบัญชีที่พร้อม/ออกจากระบบ/ไม่มีชื่อ = ไม่ฟัง */
  if(B.uid===a.uid&&B.ref)return;if(B.uid||B.ref)B.stop();
  B.uid=a.uid;const uid=a.uid,db=a.db;if(B.seenUid!==uid){B.seen={};B.defer=[];B.seenUid=uid;}   /* เห็นแล้วจำไว้ต่อบัญชี: กลับจาก bfcache/ต่อใหม่ไม่ขึ้น toast ซ้ำ */
  try{Promise.resolve(db.ref('.info/serverTimeOffset').once('value')).then(s=>{if(B.uid!==uid)return;const o=s&&s.val();if(num(o)){B.off=o;B.offKnown=true;B.paint();B.flush();}},()=>{});}catch(e){}
  clearTimeout(B.flT);B.flT=setTimeout(()=>{if(B.uid===uid)B.flush(true);},4000);   /* รู้ offset ไม่ได้ใน 4 วิ = ตัดสินด้วยข้อมูลที่มี (เหมือนเกม) */
  const ref=db.ref('invites/'+uid).orderByChild('status').equalTo('pending');
  B.fAdd=sn=>B.add(sn,uid);B.fRem=sn=>{if(B.uid!==uid||!sn)return;delete B.inv[sn.key];B.paint();};
  B.ref=ref;
  try{ref.on('child_added',B.fAdd);ref.on('child_removed',B.fRem);}catch(e){B.stop();return;}
  B.tmr=setInterval(()=>B.paint(),60000);
  try{if(a.auth.onAuthStateChanged)B.authOff=a.auth.onAuthStateChanged(u=>{if(!u||u.uid!==B.uid)setTimeout(tick,0);});}catch(e){}},   /* ออกจากระบบ/เปลี่ยนบัญชี = เลิกฟัง */
 stop(){try{if(B.ref){if(B.fAdd)B.ref.off('child_added',B.fAdd);if(B.fRem)B.ref.off('child_removed',B.fRem);}}catch(e){}
  try{if(typeof B.authOff=='function')B.authOff();}catch(e){}B.authOff=null;
  B.ref=B.fAdd=B.fRem=null;B.uid=null;clearTimeout(B.flT);   /* B.defer เก็บไว้: pageshow ต่อใหม่แล้วประเมินรายการที่รอ toast อีกครั้ง */B.offKnown=false;B.off=0;B.inv={};clearInterval(B.tmr);B.tmr=null;B.paint();},
 add(sn,uid){if(B.uid!==uid||!sn)return;const v=sn.val(),id=sn.key;
  if(!v||typeof v!='object'||v.status!=='pending'||typeof v.fromUid!='string'||!UID_RE.test(v.fromUid)||!/^[A-Za-z0-9_-]{1,64}$/.test(id||''))return;
  const game=B.kindOf(v.roomId);if(!game)return;
  if(B.expired(v))return;
  if(blocked(v.fromUid)){B.decline(id,true);return;}                                          /* คนที่เราบล็อก = ปฏิเสธเงียบ (แบบเกม) */
  B.inv[id]={fromUid:v.fromUid,name:clean(v.fromName,16)||T('friend'),game,roomId:v.roomId,createdAt:num(v.createdAt)?v.createdAt:0};
  const pend=B.defer.indexOf(id)>=0,fresh=!B.seen[id]||pend;B.seen[id]=1;B.paint();if(fresh){if(B.offKnown){B.defer=B.defer.filter(x=>x!==id);B.notify(B.inv[id]);}else if(!pend)B.defer.push(id);}},   /* ยังไม่รู้เวลาเซิร์ฟเวอร์ = เลื่อน toast ไว้ ไม่ให้คำเชิญเก่าเกิน 2 ชม. ขึ้นเตือน */
 flush(force){const d=B.defer;B.defer=[];d.forEach(id=>{const v=B.inv[id];if(v&&!B.expired(v)&&!(force&&!B.offKnown&&num(v.createdAt)&&Date.now()-v.createdAt>TTL))B.notify(v);   /* ไม่รู้ offset = ใช้นาฬิกาเครื่องตัดใบที่เก่าชัดๆ (>2 ชม.) */});},
 notify(it){if(busy()||(G.sheet.stack&&G.sheet.stack.length&&G.sheet.top&&G.sheet.top().id=='bell'))return;   /* มินิเกม = จุดแดงอย่างเดียว · แผ่นกระดิ่งเปิดอยู่ = แผ่นอัปเดตเอง */
  const n=Date.now(),burst=n-B.burstT<1500;B.burstT=n;B.burstN=burst?B.burstN+1:1;
  G.toast(B.burstN>1?esc(T('toastMany',{k:B.burstN})):esc(T('toast',{n:it.name,g:T(it.game=='toss'?'gToss':'gMarble')})),4200);
  if(!burst){try{G.A&&G.A.sfx&&G.A.sfx('sfx_bell');}catch(e){}const e=$('hbell');if(e){e.classList.remove('ring');void e.offsetWidth;e.classList.add('ring');}}},
 /* ---------- ข้อมูลต่างๆ (อ่านอย่างเดียวจาก getMe ที่ฮับมีอยู่แล้ว) ---------- */
 me(){try{return G.farm&&G.farm.S&&G.farm.S.getMe||null;}catch(e){return null;}},
 coinOf(N){const L0=N&&N.last,mi=L0&&L0.mine,cn=mi&&mi.coin;if(!cn||typeof cn!='object'||!num(cn.n)||!dkey(L0.wk))return null;
  const o={n:cn.n,st:cn.st,cur:cn.cur=='m'?'m':'c',until:num(cn.until)?cn.until:0};if(o.st=='open'&&o.until&&Date.now()>=o.until)o.st='expired';return o;},
 news(){const m=B.me(),R=m&&m.rank,N=R&&R.news;if(!m||!m.rankCfg||m.rankCfg.on!==true||!N||typeof N!='object')return null;
  if(N.pre){if(dkey(N.start))return {k:'st',ls:LS_ST,key:N.start,N,aw:R.aw};return null;}
  if(dkey(N.wk)){const co=B.coinOf(N);return {k:'wk',ls:LS_WK,key:N.wk+(N.last?':L':':-')+(co&&co.st=='open'?':C':''),N,aw:R.aw,co};}return null;},
 unseen(a){try{return !!a&&(G.S.raw(a.ls)||'')!==a.key;}catch(e){return false;}},
 markSeen(a){try{if(a)G.S.raw(a.ls,a.key);}catch(e){}},
 newsHtml(a){const N=a.N,aw=a.aw;let h='<div class="hbn">';
  if(a.k=='st'){const d=dkey(N.start);h+='<div class="hbnh">'+esc(T('rkStart',{d:T('mon',{d:d.getUTCDate()+' '+T('mo')[d.getUTCMonth()]})}))+'</div><div class="hbnp">'+esc(T('rkTrial'))+'</div>';}
  else{const first=N.start&&N.start===N.wk;h+='<div class="hbnh">'+esc(T(first?'rkFirst':'rkNew',{r:wkRange(N.wk)}))+'</div>';
   const Ls=N.last&&typeof N.last=='object'?N.last:null;
   if(Ls){const P=Array.isArray(Ls.podium)?Ls.podium.slice(0,3):[];
    h+='<div class="hbnp">'+esc(T('rkLast',{p:P.length?P.map((r,i)=>T('pl')[i]+' '+(r&&r.n!=null?clean(String(r.n),40)||T('rkAnon'):T('rkAnon'))).join(' · '):T('rkNoPod')}))+'</div>';
    const mi=Ls.mine;
    if(mi&&typeof mi=='object'&&num(mi.place)){const fr=(mi.fr=='gold'||mi.fr=='silver'||mi.fr=='bronze')?T('frame')[mi.fr]:'',ti=clean(mi.ti,60);
     const till=aw&&num(aw.until)?dshort(new Date(aw.until-1+7*3600000)):num(N.endsAt)?dshort(new Date(N.endsAt-1+7*3600000)):'';
     const got=fr?T('got',{f:fr,t:ti?T('title2',{t:ti}):''})+(till?T('till',{d:till}):''):ti?T('titleOnly',{t:ti})+(till?T('till',{d:till}):''):'';
     h+='<div class="hbnm">'+esc(T('rkMine',{n:mi.place,pt:num(mi.p)?T('pts',{p:Math.round(mi.p).toLocaleString('en-US')}):'',got}))+'</div>';
     const co=a.co;if(co){const nn=Math.round(co.n).toLocaleString('en-US'),cu=T('coin')[co.cur];
      h+='<div class="hbnc">'+esc(co.st=='open'?T('cnOpen',{n:nn,c:cu}):co.st=='paid'?T('cnPaid',{n:nn,c:cu}):co.st=='expired'?T('cnExp',{n:nn}):T('cnNo'))+'</div>';}}}
   else if(first)h+='<div class="hbnp">'+esc(T('rkEvery'))+'</div>';}
  if(B.openNew||B.unseen(a))h+='<span class="hbnew">'+esc(T('isNew'))+'</span>';return h+'</div>';},
 /* ---------- จุดแดง/ปุ่ม ---------- */
 paint(){const el=$('hbell');if(!el)return;const n=B.list().length,nw=B.news(),dot=(!!B.uid&&(n>0||B.unseen(nw)||!!(G.ANN&&G.ANN.unseen())))||!!(G.RDY&&G.RDY.unseen());   /* READY: ของพร้อมเก็บที่ยังไม่เคยแจ้ง = จุดแดง (เด็ก/ไม่มีคำเชิญก็เห็น) */   /* ANNOUNCE: ประกาศ 4 อาชีพที่ยังไม่เคยเห็น = จุดแดง */
  el.classList.toggle('dot',dot);el.firstChild&&el.firstChild.setAttribute('aria-label',dot?T('ariaN'):T('aria'));
  const sh=G.sheet.top&&G.sheet.top();if(sh&&sh.id=='bell')B.fill();B.show();},
 show(){const el=$('hbell');if(!el)return;const H=G.HUD,on=!!(H&&H.mode&&H.mode!='none'&&((B.uid&&myName())||(G.RDY&&G.RDY.any()))&&!busy());   /* READY: เด็ก/ไม่ได้ฟังคำเชิญ แต่มีของพร้อมเก็บ = ยังเห็นกระดิ่ง (ไม่มีส่วนคำเชิญ) */el.classList.toggle('on',on);},
 /* ---------- แผ่นกระดิ่ง ---------- */
 html(){const L1=B.list(),a=B.news(),an=G.ANN&&G.ANN.live()?G.ANN.row():'',rd=G.RDY?G.RDY.rows():'';let h=rd;   /* READY: "พร้อมเก็บ" อยู่บนสุด · ANNOUNCE: แถวประกาศ 4 อาชีพ */
  if(B.uid){   /* ส่วนคำเชิญ: เฉพาะคนที่ฟังคำเชิญอยู่ (เด็ก/ไม่มีชื่อ = ซ่อน) */
   if(L1.length){h+='<div class="hbs">'+esc(T('invSec'))+'</div>'+L1.map(v=>'<div class="hbr"><div class="hbt"><b>'+esc(v.name)+'</b><span>'+esc(T(v.game=='toss'?'gToss':'gMarble'))+'</span></div><div class="hbb"><button class="hbgo" data-act="hbell-go:'+esc(v.id)+'">'+esc(T(v.game=='toss'?'goToss':'goMarble'))+'</button><button class="hbno" data-act="hbell-no:'+esc(v.id)+'">'+esc(T('no'))+'</button></div></div>').join('');}
   else if(a||an)h+='<div class="hbs">'+esc(T('invSec'))+'</div><div class="hbe">'+esc(T('noInv'))+'</div>';}
  if(a||an)h+='<div class="hbs">'+esc(T('infoSec'))+'</div>'+an+(a?B.newsHtml(a):'');
  return h||'<div class="hbe">'+esc(T('none'))+'</div>';},
 fill(){const s=G.sheet.top&&G.sheet.top();if(s&&s.id=='bell')G.sheet.set('bell',B.html(),T('title'));},
 open(){if(G.sheet.top&&G.sheet.top()&&G.sheet.top().id=='bell')return;   /* กันเปิดซ้อน (R3-N2) */
  if(!(B.uid&&myName())&&!(G.RDY&&G.RDY.any()))return;B.wrapAnn();const a=B.news();B.openNew=B.unseen(a);if(G.RDY)G.RDY.open();
  G.sheet.open('bell',B.html(),{title:T('title'),icon:'bell',onClose:()=>{B.openNew=false;if(G.RDY)G.RDY.release();if(B.hist){B.hist=false;try{history.back();}catch(e){}}}});
  try{history.pushState({bl:1},'');B.hist=true;}catch(e){}   /* R-N5: ปุ่ม Back ตอนแผ่นเปิด = ปิดแผ่น (แบบ ui/help.js) */
  if(a){B.markSeen(a);setTimeout(()=>B.paint(),0);}},                       /* เปิดดู = เห็นประกาศแล้ว (คีย์เดียวกับกระดิ่งเกมดีด) · จุดแดงของข่าวหายหลังเปิด · แผ่นยังโชว์ป้าย "ใหม่" ตามที่เปิดตอนนี้ */
 /* R3-1: แตะแถว "4 อาชีพ" = ปิดแผ่นกระดิ่ง (history.back() ของกระดิ่งเป็นงาน async) → รอ popstate นั้น (≤350ms) ก่อนเปิดป๊อปอัป ไม่งั้นมันถอยชั้นที่ป๊อปอัปเพิ่ง push แล้วปิดเอง · ไม่ต้องแก้ ann.js */
 wrapAnn(){const U=G.UIACT,o=U&&U['ann-open'];if(!o||o._bw)return;
  const w=()=>{if(!B.hist)return o();G.sheet.closeAll();let d=0;const go=()=>{if(d)return;d=1;window.removeEventListener('popstate',go);o();};window.addEventListener('popstate',go);setTimeout(go,350);};
  w._bw=1;U['ann-open']=w;},
 decline(id,quiet){const it=B.inv[id];if(!quiet&&!it)return;delete B.inv[id];
  try{const a=A();if(a&&a.db&&a.uid&&B.uid===a.uid)a.db.ref('invites/'+a.uid+'/'+id).update({status:'declined'}).catch(()=>{});}catch(e){}
  B.paint();},
 /* ไปหน้าเกม (ไม่ตอบรับในฮับ): ทอยเส้น → ../toss/?inv=<id> · เกมดีด → หน้าเกมดีด (กระดิ่งของเกมแสดงคำเชิญเอง · ไม่มีพารามิเตอร์รับคำเชิญ) */
 go(id){const it=B.inv[id];if(!it||!G.go||!G.app||busy())return;
  G.sheet.closeAll();
  G.go('minigame',it.game=='toss'?{game:'toss',inv:id,label:['ไปลานทอยเส้น · ทอยเส้น','kids','มินิเกม 2']}:{game:'marble',label:['ไปลานดิน · ดีดลูกแก้ว','marble','มินิเกม 1']});}};

/* §23: ซ่อนปุ่มแบบเดียวกับ HUD อื่น (CSS + inert/aria-hidden ผ่าน CW.sync) · จุดแดงเล็กยังเห็น (pointer-events:none) · ข้อยกเว้นนี้ต้องลง CONTRACT §23 */
if(G.CW&&G.CW.sync){const o=G.CW.sync;G.CW.sync=function(on){const r=o.apply(this,arguments);const b=document.querySelector('#hbell .hbb0');if(b){const h=on==null?G.CW.hidden:on;if(h){b.setAttribute('aria-hidden','true');b.setAttribute('inert','');}else{b.removeAttribute('aria-hidden');b.removeAttribute('inert');}}return r;};}
window.addEventListener('popstate',()=>{if(B.hist){B.hist=false;const t=G.sheet&&G.sheet.top&&G.sheet.top();if(t&&t.id=='bell')G.sheet.close();}});
G.UIACT['hbell']=()=>{if(!G.app||G.app.busy)return;B.open();};
G.UIACT['hbell-go']=id=>B.go(id);
G.UIACT['hbell-no']=id=>B.decline(id);
/* สร้างปุ่มครั้งเดียวใน #ui (อยู่นอก #hud เพื่อให้ §23 ซ่อนเฉพาะปุ่ม ไม่ซ่อนจุดแดง) */
const mk=()=>{if($('hbell')||!$('ui'))return;const el=document.createElement('div');el.id='hbell';el.className='hbell obs';
 el.innerHTML='<button type="button" class="hbb0" data-act="hbell" aria-label="'+esc(T('aria'))+'"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3.2a5.2 5.2 0 0 0-5.2 5.2v3.3L4.8 15v1.3h14.4V15l-2-3.3V8.4A5.2 5.2 0 0 0 12 3.2z" fill="currentColor"/><path d="M9.8 18a2.2 2.2 0 0 0 4.4 0z" fill="currentColor"/></svg></button><i class="hbdot"></i>';
 $('ui').insertBefore(el,$('screen'));};
mk();
/* ทำงานตามจังหวะที่มีอยู่: บัญชีพร้อม (hub-acct) · HUD ขึ้น/เปลี่ยนโหมด (ห่อ HUD.show) · ออก/กลับหน้า (pagehide/pageshow) */
const tick=()=>{try{mk();B.ensure();B.paint();}catch(e){console.warn('bell',e&&e.message);}};
if(G.HUD&&G.HUD.show){const o=G.HUD.show;G.HUD.show=function(){const r=o.apply(this,arguments);tick();return r;};}
window.addEventListener('hub-acct',tick);
document.addEventListener('h1-lang',()=>B.paint());
addEventListener('pagehide',()=>{B.hid=true;B.stop();});
addEventListener('pageshow',e=>{if(e.persisted){B.hid=false;tick();}});
setInterval(()=>{if(G.HUD&&G.HUD.mode!='none'){B.ensure();B.show();}},700);   /* มินิเกมเริ่ม/จบ = ปุ่มซ่อน/โผล่ (ไม่มี event กลาง) · เบามาก */
})();
