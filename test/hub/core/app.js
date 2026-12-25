/* แกนเกม (P1): สถานะ/ฉาก (state machine) · การโหลดทีละส่วน · อินพุตแตะ/ปัด · ตัวรับการกระทำจาก UI
   สถานะ: loading → opening → create → hub ⇄ map → village → minigame (ออกไปหน้าเกมดีดลูกแก้ว แล้วกลับมาที่ #ret=village)
   H2 (CONTRACT §17.2): village ⇄ farm (ทุ่งนา+สวนผัก เวทีเดียว 2 มุมกล้อง · scenes/farm.js) · farm → minigame (ภารกิจดีดลูกแก้ว · กลับ #ret=village เดิม) · farm → map
   ฉากลงทะเบียนที่ G.SC[ชื่อ] = { enter(p):Promise, exit(to), frame(d), tap(x,y), drag(dx,dy,phase), act(name,arg,el):bool }
   เปลี่ยนฉากด้วย G.go(ชื่อ, p) เท่านั้น — ห้ามฉากเรียก enter ของกันเอง */
(function(){
const G=window.G,C=window.H1_CFG;const $=id=>document.getElementById(id);
G.SC=G.SC||{};
const NEXT={loading:['opening','create','hub','village','map','farm'],opening:['create','hub'],create:['hub','opening'],hub:['map','minigame','opening','village'],
 map:['hub','village'],village:['map','hub','minigame','farm'],farm:['village','minigame','map'],minigame:[]};
const Q=new URLSearchParams(location.search);G.q=k=>C.dev?Q.get(k):null;   /* ทางลัดทดสอบ (?t= ?rain= ?go=) ใช้ได้เฉพาะรุ่น -dev · รุ่นเว็บคืน null เสมอ */
const app=G.app={state:'loading',busy:false,t0:performance.now(),log:[]};
app.ready=new Promise(r=>{app._ready=r;});                  /* โหลดแรกเสร็จ (ของสตรีมเริ่มหลังจากนี้ ไม่แย่งแบนด์วิดท์) */
G.go=async(name,p)=>{p=p||{};const from=app.state;
 if(app.busy){console.warn('go: กำลังเปลี่ยนฉากอยู่',name);return false;}
 if(NEXT[from].indexOf(name)<0){console.warn('go: ไม่อนุญาต',from,'→',name);return false;}
 app.busy=true;const t=performance.now();
 try{if(p.curtain!==false)await G.curtain.close(p.label);
  G.sheet.closeAll();G.P.clear();G.HUD.show('none');$('screen').innerHTML='';
  if(G.SC[from]&&G.SC[from].exit)await G.SC[from].exit(name);
  app.state=name;document.body.dataset.state=name;
  await G.SC[name].enter(p);
  app.log.push({from,to:name,ms:Math.round(performance.now()-t)});
  if(p.curtain!==false)await G.curtain.open();}
 catch(e){console.error('go '+name,e);G.stuck(1);}   /* v10b: this scene cannot be built: never a closed curtain or an empty picture without a word */
 app.busy=false;return true;};
/* v10b: nobody waits for ever.
   G.soon(p,ms): done when p is there, has failed or ms are over.
   G.guests(sc,st,A,[[key,name,o],...],bind): everybody but the player. They come into the scene when their file is there; the scene waits for them 8 s at most, who comes later is put in then (not while the player stands on that place), whose files never come is left out.
   G.stuck: the small board "ลองใหม่" (index.html #stuck). It shows when a picture of loading or the curtain is up and nothing at all has come for 40 s (it goes away when something comes), or when loading has failed. */
const nap=ms=>new Promise(r=>setTimeout(r,ms));G.soon=(p,ms)=>Promise.race([Promise.resolve(p).catch(e=>console.warn('left out',e&&e.message||e)),nap(ms)]);
G.guests=(sc,st,A,L,bind)=>{let over=0;const here=()=>sc.st===st&&!!st.scene,far=o=>!A.player||Math.hypot(A.player.position.x-o.x,A.player.position.z-o.z)>2.4;
 return G.soon(Promise.all(L.map(([k,n,o])=>G.L.glb(n).then(async()=>{while(over&&here()&&!far(o))await nap(600);if(!here()||A[k])return;const prev=K.st;K.st=st;const pr=K.char(n,o);K.st=prev;const c=await pr;if(!c)return;if(!here()||A[k]){K.dropChar(c,st);return;}A[k]=c;if(over)bind();}).catch(e=>console.warn('left out',n,e&&e.message)))),8000).then(()=>{over=1;});};
G.stuck=bad=>{const e=$('stuck');if(!e)return;const en=G.lang&&G.lang()==='en';app.bad=app.bad||bad;$('stT').textContent=app.bad?(en?'Could not load':'โหลดไม่สำเร็จ'):(en?'Loading takes longer than usual':'โหลดนานกว่าปกติ');$('stS').textContent=app.bad?(en?'Some files did not arrive. Please try again.':'บางไฟล์มาไม่ถึง กดลองใหม่ได้เลย'):(en?'The connection may be weak. You can wait or try again.':'สัญญาณอินเทอร์เน็ตอาจไม่ดี\nรอต่อได้ หรือกดลองใหม่');$('stB').textContent=en?'Try again':'ลองใหม่';e.classList.add('on');};
{const e=$('stuck');if(e){e.classList.add('js');$('stB').onclick=v=>{v.preventDefault();location.reload();};let k='',q=0,t0=performance.now();setInterval(()=>{const t=performance.now(),d=Math.min(1000,t-t0);t0=t;if(document.hidden||app.bad)return;
 const up=!!$('loading')||!!(G.curtain&&G.curtain.isOn()),n=G.L.line.n+'|'+G.L.files.length+'|'+performance.getEntriesByType('resource').filter(e=>e.encodedBodySize>0).length+'|'+app.state;if(!up||n!==k){k=n;q=0;e.classList.remove('on');return;}q+=d;if(q>=40000)G.stuck();},1000);}}
/* the player: neither his new nor his old file came = the simple figure (engine/hub_people.js); asked for again later, the next scene takes the real one when it is there */
const own=()=>{if(!window.K||!K.char||!K.PPL||!K.PPL.simple||own.on)return;own.on=1;const c0=K.char,no={};K.char=(n,o)=>{const st=K.st,me=o&&o.wear||st&&/^(create|openRoom)$/.test(st.name),mk=()=>st&&st.scene?K.PPL.simple(n,o||{},st):null;if(me&&no[n]&&!G.L.got(n))return Promise.resolve(mk());
 return c0(n,o).catch(e=>{console.warn('char',n,e&&e.message);return null;}).then(s=>{if(s||!me)return s;no[n]=1;setTimeout(()=>G.L.want(n,1),70000);return mk();});};};
/* ---------- การกระทำจาก UI (data-act) ---------- */
G.act=(name,el)=>{const i=name.indexOf(':'),k=i<0?name:name.slice(0,i),arg=i<0?null:name.slice(i+1);
 const sc=G.SC[app.state];if(sc&&sc.act&&sc.act(k,arg,el))return;
 switch(k){
  case 'sheet-close':G.sheet.close();break;
  case 'q':K.Q.setQ(arg);G.act('settings-refresh');break;   /* ระดับภาพ auto|high|mid|low (ปุ่ม/แผ่น = G.UIACT ของ P2 · ข้อความทั้งหมดอยู่ ui/strings.js) */
  case 'replay':G.sheet.closeAll();G.go('opening',{replay:true});break;
  case 'play-marble':G.go('minigame',{game:'marble',label:['ไปลานดิน · ดีดลูกแก้ว','marble','มินิเกม 1']});break;
  case 'play-toss':G.go('minigame',{game:'toss',label:['ไปลานทอยเส้น · ทอยเส้น','kids','มินิเกม 2']});break;   /* B8d: ลานทอยเส้นในหมู่บ้าน → หน้าเกมทอยเส้น */
  default:console.warn('act ไม่มีคนรับ',name);}};
/* ---------- มินิเกม: ลิงก์ไปหน้าเกมเดิมพร้อมพารามิเตอร์ แล้วกลับฮับ (CONTRACT §10) ---------- */
/* B8d: p.game='toss' → หน้าทอยเส้น (C.tossUrl · ค่าเริ่ม ../toss/ = /-/toss/ จาก /-/hub/) · พารามิเตอร์ from/ret/res ชุดเดียวกับเกมดีด · กด Back = BACKFIX pageshow ด้านล่าง (ใช้ร่วม) */
G.SC.minigame={enter(p){const ret=location.origin+location.pathname+'#ret=village';
 const u=new URL(p.game==='toss'?(C.tossUrl||'../toss/'):C.marbleUrl,location.href);u.searchParams.set('from','hub');u.searchParams.set('ret',ret);u.searchParams.set('res',MGB_RES.get());if(p.inv&&/^[A-Za-z0-9_-]{1,64}$/.test(p.inv))u.searchParams.set('inv',p.inv);   /* กระดิ่งฮับ: คำเชิญทอยเส้น → toss/?inv=<id> (ทอยเส้นเปิดแผ่นคำเชิญเอง) */
 app.leaveUrl=u.href;if(!C.noNav)setTimeout(()=>{location.href=u.href;},60);return Promise.resolve();}};
/* BACKFIX: กด Back จากหน้าเกมแล้วเบราว์เซอร์คืนหน้าฮับจาก bfcache ทั้งสภาพเดิม (ม่านปิดค้าง · state=minigame · busy) → จอค้าง ·
   พอเห็น pageshow persisted ขณะ state=minigame → โหลดฮับใหม่ตรงเข้าหมู่บ้าน (#ret=village) */
addEventListener('pageshow',e=>{if(!e.persisted||app.state!=='minigame')return;
 try{history.replaceState(null,'',location.pathname+location.search+'#ret=village');}catch(_){}
 location.reload();});
/* ---------- อินพุตบนฉาก 3D: แตะ = tap · ลากเกิน 8px = drag ---------- */
function input(){const el=$('gl');let d=null;
 el.addEventListener('pointerdown',e=>{G.A.unlock();if(d)return;d={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,drag:false,t:performance.now()};el.setPointerCapture(e.pointerId);
  const sc=G.SC[app.state],c=K.st&&K.st.cam;if(c&&!app.busy&&sc&&sc.groundTap&&sc.groundTap(d.x,d.y))d.g=[K.st,c.position.clone(),c.quaternion.clone()];});   /* v9b: free ground under the finger when it came down: that answer and that picture count */
 el.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const sc=G.SC[app.state];if(K.CAM3&&K.CAM3.two){d.lx=e.clientX;d.ly=e.clientY;return;}   /* v9: two fingers (cam3.js) */
  if(!d.drag&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>8){d.drag=true;if(G.CW)G.CW.tapShown=false;sc&&sc.drag&&sc.drag(0,0,'start',e);}
  if(d.drag){sc&&sc.drag&&sc.drag(e.clientX-d.lx,e.clientY-d.ly,'move',e);d.lx=e.clientX;d.ly=e.clientY;}});
 const up=e=>{if(!d||e.pointerId!==d.id)return;const sc=G.SC[app.state];if(!app.busy&&sc){if(d.drag)sc.drag&&sc.drag(0,0,'end',e);else if(!(K.CAM3&&K.CAM3.two)){const C=G.CW,was=!!C&&C.hidden,g=d.g&&d.g[0]===K.st?d.g:null,go=!was||!!g;if(was){C.tap();if(go)C.w=C.tapShown=true;}else if(C)C.tapShown=false;if(go&&sc.tap){if(!g)sc.tap(e.clientX,e.clientY,e);else{const c=K.st.cam,P=c.position.clone(),Q=c.quaternion.clone();c.position.copy(g[1]);c.quaternion.copy(g[2]);c.updateMatrixWorld();try{sc.tap(d.x,d.y,e);}finally{c.position.copy(P);c.quaternion.copy(Q);c.updateMatrixWorld();}}}}   /* v9: buttons hidden: a touch on the ground shows them AND walks (they stay for this walk); on the sky, a person, an animal or a plot it only shows them */}d=null;};   /* §23: ซ่อนอยู่ = แตะครั้งแรกโชว์ UI อย่างเดียว ไม่เดิน */
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 /* v9b: a button reacts only when the finger also came down on it (one that comes up under the finger does not take the touch) */
 {let dn=null;window.addEventListener('pointerdown',e=>{const a=e.target.closest&&e.target.closest('[data-act]');dn=a?a.dataset.act:'';},true);
  $('ui').addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(a&&e.isTrusted&&e.detail>0&&dn!=null&&dn!==a.dataset.act){e.stopImmediatePropagation();e.preventDefault();}},true);}
 $('ui').addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a||app.busy)return;const w=a.classList.contains('lock')||a.classList.contains('wait');if(w)return;G.act(a.dataset.act,a);});
 /* v8d: right after a quick swipe the browser swallows the click of the next touch: a touch on a HUD button that stayed in its place counts all the same (once) */
 {const u=$('ui');let q=null,wait=null,syn=-1e9;u.addEventListener('pointerdown',e=>{const a=e.pointerType!='mouse'&&e.target.closest('#hud [data-act]');q=a?{a,id:e.pointerId,x:e.clientX,y:e.clientY}:null;},true);
  u.addEventListener('pointerup',e=>{const c=q;q=null;if(!c||c.id!==e.pointerId||Math.hypot(e.clientX-c.x,e.clientY-c.y)>12)return;wait=c;c.t=setTimeout(()=>{if(wait===c)wait=null;syn=performance.now();c.a.click();},140);},true);
  u.addEventListener('click',e=>{if(!e.isTrusted)return;if(wait){clearTimeout(wait.t);wait=null;}else if(performance.now()-syn<700&&e.target.closest('#hud [data-act]')){e.stopPropagation();e.preventDefault();}},true);}
 document.addEventListener('pointerdown',()=>G.A.unlock(),{once:true});
 /* DESK2 (คอม): Esc = ปิดแผ่น/หน้าต่างบนสุด · ไม่ดักตอนพิมพ์ในช่อง (Esc ในช่องพิมพ์ = ปล่อยให้เบราว์เซอร์/ช่องจัดการ) · ปุ่มปิดเดิมของแต่ละหน้าต่างทำงานเอง (ใช้ data-act ปิดที่มีอยู่) */
 document.addEventListener('keydown',e=>{if(e.key!=='Escape'||e.ctrlKey||e.altKey||e.metaKey||app.busy)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
  const cf=[...document.querySelectorAll('.h2cfw [data-cf="no"]')].filter(b=>!b.classList.contains('wait')).pop();if(cf){e.preventDefault();cf.click();return;}   /* กล่องยืนยัน (อยู่เหนือแผ่น) = ยกเลิก */
  if(G.sheet&&G.sheet.stack.length){e.preventDefault();G.sheet.close();return;}
  if(G.HUD&&G.HUD._mOn){e.preventDefault();G.HUD.more(false);return;}   /* L7: หุบเมนู "เพิ่มเติม" */
  const bs=[...$('ui').querySelectorAll('[data-act$="close"],[data-act^="close"]')].filter(b=>b.offsetParent!==null&&!b.classList.contains('lock')&&!b.classList.contains('wait'));
  if(bs.length){e.preventDefault();bs[bs.length-1].click();}});}
/* ---------- หน้าโหลด ---------- */
const LD={set(f,label){const p=Math.round(f*100);const c=$('ldCloth');if(!c)return;c.style.width=Math.max(4,p)+'%';$('ldShut').style.left='calc('+Math.max(4,p)+'% - 22px)';$('ldPct').textContent=p+'%';if(label)$('ldLbl').textContent=label;}};
/* DESK2: ตัวคูณขนาด UI บนคอม (CSS ใน ui/h1.css ใช้เฉพาะ @media คอม) · ไม่ตรงเงื่อนไข = ล้างค่า (มือถือไม่มีตัวแปรนี้เลย) */
{const mq=window.matchMedia&&matchMedia('(min-width:1200px) and (pointer:fine)'),de=document.documentElement;
 const us=()=>{if(!mq||!mq.matches){de.style.removeProperty('--ui-scale');return;}const w=innerWidth,h=innerHeight;
  de.style.setProperty('--ui-scale',Math.max(1.15,Math.min(1.6,1.25+(w-1200)*.35/720,h/640)).toFixed(3));};
 us();addEventListener('resize',us);if(mq&&mq.addEventListener)mq.addEventListener('change',us);}
G.frame=(d,rd)=>{const sc=G.SC[app.state];if(G.CW)G.CW.tick();if(sc&&sc.frame)try{sc.frame(d,rd==null?d:rd);}catch(e){if(!app.ferr){app.ferr=1;console.error('frame '+app.state,e);}}G.P.frame();};
/* ---------- บูต ---------- */
G.boot=async()=>{input();const h=G.S.hub(),done=!!h.profile.done,ex=G.acct.existing();
 const back=/ret=village/.test(location.hash);
 const nn=G.acct.needName();                                 /* P5: ชื่อเดิมใช้ไม่ได้ (ตัวกรอง/ถูกบัญชีอื่นถือ) → ผ่านหน้าสร้างตัวเพื่อตั้งชื่อใหม่ */
 let route=back&&done&&!nn?'village':done&&!nn?'hub':(h.seenOpening||done)?'create':'opening';
 const force=C.dev&&G.q('go');if(force&&NEXT.loading.indexOf(force)>=0)route=force;
 if(back)history.replaceState(null,'',location.pathname+location.search);
 /* WEAR: ข้อมูลตัวละครรุ่นเก่า/เสีย — โปรไฟล์ฮับที่ตัวพื้นฐานไม่อยู่ในชุดปัจจุบัน = ใช้ marble.av.b / kla แทน (ไม่โหลด <ชื่อเก่า>_merged.glb ที่ไม่มีจนตัวผู้เล่นหาย) · ไม่เขียนทับค่าที่เก็บไว้ */
 const okB=b=>G.acct.AV_B.indexOf(b)>=0?b:null;if(h.profile.b&&!okB(h.profile.b))console.warn('profile.b ไม่รู้จัก ใช้ตัวสำรอง',h.profile.b);
 app.route=route;G.player=okB(h.profile.b)||ex.av.b||'kla';
 const dress=route!='opening'&&route!='create';                /* WEAR: ฉากที่มีตัวผู้เล่นเดินได้ (ชุมทาง/หมู่บ้าน/ทุ่งนา) → โหลดชุดที่ใส่ไว้มาพร้อมโหลดแรก */
 G.acct.init();                                               /* ไม่รอ: บัญชีมาทีหลังได้ */
 const kids=['keng','fang','oi','kla'].filter(k=>k!==G.player).slice(0,2);G.kids=kids;
 const needHub=route=='opening'||route=='hub';
 /* three r187 (แกน) → หลังภาพ (เฉพาะเครื่องที่น่าจะได้ระดับสูง โหลดคู่ขนานกับเอนจิน · พลาด = เล่นต่อแบบไม่มีหลังภาพ) + เอนจิน/ฉาก */
 const qs=MGB_RES.quality(),wantPost=C.post&&(qs=='high'||qs=='auto'&&MGB_RES.autoTier()=='high');
 /* v10: slow line, straight into the town: less before the first picture, the rest while he already walks. G.slowStart is read by scenes/hub.js; engine/hub_env.js asks G.L.slow() itself */
 const slowHub=G.slowStart=route=='hub'&&G.L.slow();
 /* v10: what the town needs next is asked for while the character still comes, so the line never stands idle; nobody waits for it here */
 const early=()=>{const D=K.P3&&K.P3.dir,E=window.hubEnv,l=K.P3&&K.P3.light&&K.P3.light.on&&E&&E.on&&!E.dead&&!E.off?'light/':'';if(D)['prop','veh','nat','bld','bld2'].forEach(k=>G.L.buf(D+l+k+'_lo.glb').catch(()=>{}));if(K.PPL&&K.PPL.on)G.L.buf(K.PPL.base+'props.glb').catch(()=>{});G.L.script('engine/cam3.js').catch(()=>{});G.L.script('engine/collide.js').catch(()=>{});};
 /* v10, slow line: the files of the town first, his own file when they are there. So the town is built and drawn for the first time (behind the loading picture) while his file is still on the way */
 const town=async pr=>{early();const E=window.hubEnv;let f=0;const tm=setInterval(()=>pr(Math.min(.97,.65*(E&&E.part?E.part('hub'):1)+.32*f)),200);
  const kid=(E&&E.need&&!E.dead&&E.on?Promise.race([E.need('hub'),new Promise(r=>setTimeout(r,45000))]):Promise.resolve()).then(()=>G.L.glb(G.player,q=>{f=q;}));kid.catch(()=>{});try{await G.SC.hub.ensure();}finally{clearInterval(tm);}};
 const tasks=[{w:3,run:pr=>G.L.script(C.three).then(()=>{pr(.6);return Promise.all([wantPost?G.L.script(C.post).catch(e=>console.warn('post',e.message)):null,
   G.L.seq(C.engine).then(()=>G.L.script('engine/wear.js').then(()=>{if(dress&&K.WEAR)K.WEAR.kick(G.player);},e=>console.warn('wear',e&&e.message))).then(own)]);})},   /* WEAR: หลัง life.js (ห่อ K.char ทับ) · เริ่มดาวน์โหลดชุดคู่ขนานกับตัวละคร */
  {w:2,run:pr=>{if(needHub)early();return G.L.glb(G.player,pr).catch(e=>console.warn('player',e&&e.message));}}].concat(slowHub?[]:[{w:1.6,run:pr=>G.soon(G.L.glb('fit1_yai',pr),15000)}]);   /* v10b: her file missing or hanging does not stop the start */   /* v10: on a slow line grandma comes right after the town (HC.lazyKids) */
 /* เด็ก 2 คน (ลานลูกแก้ว) ไม่อยู่ในโหลดแรกแล้ว (P1 รอบ 2 · งบ ≤6.5 MB): เริ่มโหลดทันทีหลังเข้าฉาก · ฉากเปิดใช้ตอนช็อตลาน (~14 วิ) · ฮับเติมเข้าลานเมื่อมาถึง (HC.lazyKids) */
 if(slowHub)tasks.splice(1,9,{w:.4,run:()=>new Promise(r=>{K.boot($('gl'));r();})},{w:5.5,run:pr=>town(pr)});else tasks.push({w:.4,run:()=>new Promise(r=>{K.boot($('gl'));r();})});
 if(dress&&!slowHub)tasks.push({w:.6,run:()=>K.WEAR?K.WEAR.prep(G.player):null});   /* §20 WEAR: ชุดที่ใส่พร้อมก่อนสร้างฉาก = เห็นตัวใส่ชุดตั้งแต่เฟรมแรก (ไม่มีอะไรต้องแต่ง = ผ่านทันที ไม่โหลดเพิ่ม) */
 if(route=='opening')tasks.push({w:1,run:()=>G.SC.opening.prepare()});
 if(needHub&&!slowHub)tasks.push({w:2,run:()=>G.SC.hub.ensure()});
 const labels=['กำลังเตรียมรถไฟ…','ยายกำลังนึ่งข้าวเหนียว…','รถไฟกำลังเข้าชุมทาง…'];
 try{await G.L.group(tasks,f=>LD.set(f,labels[Math.min(2,Math.floor(f*3))]));}
 catch(e){console.error('BOOT',e);$('ldLbl').textContent='โหลดไม่สำเร็จ · แตะเพื่อลองใหม่';G.stuck(1);$('loading').onclick=()=>location.reload();return;}
 app.firstBytes=G.L.bytes;app.firstMs=Math.round(performance.now()-app.t0);if(!slowHub)app._ready();   /* v10: slow line: the rest starts when the curtain is open, so the first pictures have the phone for themselves */
 K.loop(G.frame);G.A.sfx('sfx_whistle');
 /* ผ้าที่ทอเสร็จ → ม่านทอปิดทับหน้าโหลด → เผยฉากแรก */
 await G.curtain.close();$('loading').remove();
 /* สตรีมตัวที่เหลือเบื้องหลัง (ย่านถัดไป) */
 const rest=()=>(slowHub?['fit1_yai']:[]).concat(kids).forEach((k,i)=>G.L.wantUrl(G.L.charUrl(k),slowHub?.5+i*.1:0).catch(e=>console.warn('kid',k,e&&e.message)));   /* slow line: one after the other, grandma first */
 if(!slowHub)rest();G.L.want('pho',2);G.L.want('lung',2);
 app.state='loading';await G.go(route,{curtain:false,back});await G.curtain.open();if(slowHub){app._ready();rest();}};
window.H1={get state(){return app.state;},app,stats:()=>({state:app.state,calls:K.last.calls,scene:K.last.scene,tris:K.last.tris,sh:!!K.last.sh,bytes:G.L.bytes,firstBytes:app.firstBytes,firstMs:app.firstMs,q:K.Q&&K.Q.info(),files:G.L.files.slice()})};
})();
