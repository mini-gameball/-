/* C2 · ตัวเล่นมินิเกมจับเวลาโดยเซิร์ฟเวอร์ (ใช้ร่วมทุกอาชีพ) — G.JMG.play({ev,ttl,minMs,kind}) → Promise<{h,aborted,why}>
   สัญญากับเซิร์ฟเวอร์ (h2jobs.mgJudge): h[] = เวลาแตะเป็น ms นับจาก "ตอนได้คำตอบ mgStart" (ผู้เรียกต้องเรียก play ทันทีที่ reply มาถึง)
   · ev[i]=[cue,a,b] แตะที่นับ = cue+a ≤ h ≤ cue+b · แตะได้ไม่เกิน ev.length+2 ครั้ง (เกิน = เซิร์ฟเวอร์ทิ้งทั้งชุด) · ส่งก่อน minMs ไม่ได้
   · abort (Back/Esc/ปิด/ซ่อนแท็บ/ttl) → h=[] aborted=true → ผู้เรียก "ไม่ส่ง mg" = คุณภาพฐาน (เซิร์ฟเวอร์ไม่ปฏิเสธ op)
   · ซ่อนแท็บ = abort (เวลาเซิร์ฟเวอร์เดินต่อ จึงไม่พยายามเล่นต่อ) · วงกลมหดเข้าหาเป้า ปิดตรงกลางกรอบ (cue+(a+b)/2) · แตะที่ไหนก็นับ
   · F3 o.view (ภาพในฉาก 3D · ไม่บังคับ): พื้นใส เป้า = ของในฉาก · view.pos(i,W,H,t)→[x,y,R]|null ตำแหน่งบนจอ · view.frame(t,res,c,W,H) ทุกเฟรมก่อนวาดวง · view.ti=[หัว,คำแนะนำ] · view.tag(i) ป้ายใต้วง
     เวลา/การจดแตะ/ทางออก เหมือนเดิมทุกอย่าง (ผู้เรียกปิดฉาก 3D เองหลัง play จบ) */
(function(){
'use strict';
const G=window.G=window.G||{};
const S={
 th:{close:'ออก',wait:'รอจังหวะ...',good:'ดี',miss:'พลาด',score:'ดี {n}/{m}',skip:'ข้ามได้ ผลงานปกติ',
  harvest:['เก็บผลผลิต','แตะเมื่อวงกลมหดชนเป้า'],pick:['เก็บผลไม้','แตะผลที่สุกเมื่อวงกลมชนเป้า'],cane:['ตัดอ้อย','แตะตอนวงกลมชนโคนลำ'],latex:['เก็บยาง','แตะถ้วยที่เต็มเมื่อวงกลมชนเป้า'],
  bob:['ตกปลา','ทุ่นจมแล้วแตะตอนวงกลมชนเป้า'],yo:['ยกยอ','รอแล้วแตะยกยอตามจังหวะ'],pound:['ตำส้มตำ','แตะตามจังหวะครก'],shuttle:['ทอผ้า','แตะส่งกระสวยตามจังหวะ'],tieshut:['ทอผ้ามัดหมี่','แตะส่งกระสวยตามจังหวะ'],gen:['มินิเกม','แตะเมื่อวงกลมชนเป้า']},
 en:{close:'Exit',wait:'Wait for it...',good:'Good',miss:'Miss',score:'Good {n}/{m}',skip:'You can skip, normal result',
  harvest:['Harvest','Tap when the ring meets the target'],pick:['Pick fruit','Tap ripe fruit when the ring meets it'],cane:['Cut cane','Tap when the ring meets the stalk'],latex:['Collect latex','Tap full cups when the ring meets'],
  bob:['Fishing','Float dips: tap when the ring meets'],yo:['Lift the net','Wait, then tap on cue'],pound:['Pound','Tap with the rhythm'],shuttle:['Weave','Tap to pass the shuttle'],tieshut:['Ikat weave','Tap to pass the shuttle'],gen:['Minigame','Tap when the ring meets the target']}
};
const T=(k)=>{const L=G.lang&&G.lang()==='en'?S.en:S.th;return L[k]||S.th[k]||k;};
const KT=(k)=>{const L=G.lang&&G.lang()==='en'?S.en:S.th;return L[k]||S.th[k]||L.gen;};
/* ลักษณะภาพต่อ kind: bg [บน,ล่าง] · col สีเป้า · lay รูปแบบตำแหน่ง · shape ชนิดเป้า */
const K={
 harvest:{bg:['#3d6b3a','#7a9a45'],col:'#f2d45c',lay:'row',shape:'ear'},
 pick:{bg:['#4a7d44','#9bb85a'],col:'#e8643a',lay:'scatter',shape:'fruit'},
 cane:{bg:['#4d7a3a','#a8b85a'],col:'#d9e07a',lay:'row',shape:'stalk'},
 latex:{bg:['#4a5f3a','#8a7a55'],col:'#f4efe0',lay:'row',shape:'cup'},
 bob:{bg:['#2f6f95','#5aa6b8'],col:'#e65a4a',lay:'scatter',shape:'float'},
 yo:{bg:['#2a5f82','#4f98aa'],col:'#e8d9a0',lay:'mid',shape:'net'},
 pound:{bg:['#7a4f35','#b58a5a'],col:'#e9d6b0',lay:'mid',shape:'mortar'},
 shuttle:{bg:['#6a4a3a','#a77d5a'],col:'#e8c97a',lay:'lr',shape:'shuttle'},
 tieshut:{bg:['#4a4a6a','#8a7aa0'],col:'#f0d28a',lay:'lr',shape:'shuttle'}
};
const GEN={bg:['#3a4a66','#6a7a96'],col:'#f2d45c',lay:'scatter',shape:'dot'};
let ST=null,styled=false;
function css(){if(styled)return;styled=true;const s=document.createElement('style');
 s.textContent='#jmg{position:fixed;inset:0;z-index:1000;background:#000;touch-action:none;user-select:none;-webkit-user-select:none}#jmg canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}'+
 '#jmg.v3{background:transparent}#jmg .jx{position:absolute;top:max(8px,env(safe-area-inset-top));right:max(8px,env(safe-area-inset-right));min-width:48px;min-height:48px;padding:0 16px;border:0;border-radius:24px;background:rgba(20,20,30,.72);color:#fff;font:600 16px Kanit,system-ui,sans-serif}';
 document.head.appendChild(s);}
function finish(res){const s=ST;if(!s)return;ST=null;cancelAnimationFrame(s.raf);clearTimeout(s.tm);
 document.removeEventListener('visibilitychange',s.onVis);window.removeEventListener('pagehide',s.onHide);window.removeEventListener('popstate',s.onPop);window.removeEventListener('resize',s.onSize);document.removeEventListener('keydown',s.onKey,true);
 s.root.remove();if(s.hist){try{history.back();}catch(e){}}
 res.stats={frames:s.nf,maxMs:+s.mx.toFixed(2),avgMs:s.nf?+(s.sm/s.nf).toFixed(3):0};s.done(res);}
function abort(why){if(ST)finish({h:[],aborted:true,why:why||'abort',partial:ST.h.slice()});}
/* จับคู่แบบเดียวกับเซิร์ฟเวอร์ (ตามลำดับ · แตะก่อนกรอบ = ข้าม) → เวลาตอบต่อเหตุการณ์ หรือ null */
function match(ev,h){const r=[];let k=0;for(const e of ev){while(k<h.length&&h[k]<e[0]+e[1])k++;if(k<h.length&&h[k]<=e[0]+e[2]){r.push(h[k]);k++;}else r.push(null);}return r;}
function pos(s,i,W,H){const n=s.ev.length,L=s.k.lay,m=Math.min(W,H);let x,y;
 if(L==='mid'){x=W/2;y=H*.52;}
 else if(L==='lr'){x=W*(i%2?.7:.3);y=H*.52;}
 else if(L==='row'){x=W*(n>1?.14+.72*(i/(n-1)):.5);y=H*(.5+(i%2?.06:-.06));}
 else{x=W*(.2+((i*37+11)%61)/61*.6);y=H*(.34+((i*53+7)%47)/47*.34);}
 return [x,y,Math.max(26,m*.09)];}
function shape(c,s,x,y,r,col,al){c.globalAlpha=al;c.fillStyle=col;c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=2;const sh=s.k.shape;c.beginPath();
 if(sh==='stalk'){c.rect(x-r*.28,y-r*1.2,r*.56,r*2.4);}
 else if(sh==='cup'){c.arc(x,y-r*.1,r,0,Math.PI);c.closePath();}
 else if(sh==='net'){c.arc(x,y,r,Math.PI,0);c.lineTo(x,y+r*.9);c.closePath();}
 else if(sh==='mortar'){c.moveTo(x-r,y-r*.4);c.lineTo(x+r,y-r*.4);c.lineTo(x+r*.6,y+r*.9);c.lineTo(x-r*.6,y+r*.9);c.closePath();}
 else if(sh==='shuttle'){c.moveTo(x-r*1.2,y);c.quadraticCurveTo(x,y-r*.6,x+r*1.2,y);c.quadraticCurveTo(x,y+r*.6,x-r*1.2,y);}
 else if(sh==='ear'){c.ellipse(x,y,r*.5,r,0,0,7);}
 else if(sh==='float'){c.ellipse(x,y,r*.45,r*.8,0,0,7);}
 else c.arc(x,y,r*.7,0,7);
 c.fill();c.stroke();c.globalAlpha=1;}
function draw(s,now){const c=s.c,W=s.W,H=s.H,ev=s.ev,t=now-s.t0,V=s.V;
 if(V){c.clearRect(0,0,W,H);V.frame(t,s.res,c,W,H);}
 else{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,s.k.bg[0]);g.addColorStop(1,s.k.bg[1]);c.fillStyle=g;c.fillRect(0,0,W,H);}
 c.textAlign='center';c.textBaseline='middle';
 const fs=Math.max(14,Math.min(W,H)*.045);c.font='600 '+fs+'px Kanit,system-ui,sans-serif';
 let any=false,nxt=-1;
 for(let i=0;i<ev.length;i++){const e=ev[i],cue=e[0],ctr=cue+(e[1]+e[2])/2,end=cue+e[2],p=V?V.pos(i,W,H,t):pos(s,i,W,H);if(!p)continue;const x=p[0],y=p[1],R=p[2],hit=s.res[i]!=null;
  if(t<cue){if(nxt<0)nxt=i;continue;}
  if(t>end+500)continue;
  any=true;const late=t>end;
  if(hit){if(!V)shape(c,s,x,y,R,'#7fe08a',Math.max(0,1-(t-ctr)/900));if(t-ctr<700){c.fillStyle='#fff';c.fillText(T('good'),x,y-R*1.6);}continue;}
  if(late){if(!V)shape(c,s,x,y,R,'#888',Math.max(0,1-(t-end)/500));c.fillStyle='#ffb0a0';c.fillText(T('miss'),x,y-R*1.6);continue;}
  if(!V)shape(c,s,x,y,R,s.k.col,1);else if(V.tag){const tg=V.tag(i);if(tg){c.fillStyle='#fff';c.fillText(tg,x,y+R*1.9);}}
  const q=Math.min(1,(t-cue)/(ctr-cue)),rr=R*(1+2.4*(1-q));
  c.lineWidth=Math.max(3,R*.12);c.strokeStyle=t>=cue+e[1]?'#fff':'rgba(255,255,255,.55)';c.beginPath();c.arc(x,y,rr,0,6.2832);c.stroke();
  c.lineWidth=2;c.strokeStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(x,y,R*1.05,0,6.2832);c.stroke();}
 if(!any&&t<ev[0][0]+300){c.fillStyle='rgba(255,255,255,.9)';c.font='600 '+fs*1.2+'px Kanit,system-ui,sans-serif';c.fillText(T('wait'),W/2,H*.52);}
 for(const r of s.rip){const a=1-(now-r.t)/350;if(a>0){c.strokeStyle='rgba(255,255,255,'+a*.8+')';c.lineWidth=3;c.beginPath();c.arc(r.x,r.y,10+(1-a)*30,0,6.2832);c.stroke();}}
 while(s.rip.length&&now-s.rip[0].t>350)s.rip.shift();
 if(V){c.fillStyle='rgba(20,16,10,.42)';c.fillRect(0,0,W,Math.max(26,fs*1.6)+fs*2.1);c.fillRect(0,H-Math.max(18,fs*1.3)-fs*2.1,W,fs*2.1+Math.max(18,fs*1.3));}
 const ti=V&&V.ti||KT(s.kind);c.font='700 '+fs*1.15+'px Kanit,system-ui,sans-serif';c.fillStyle='#fff';c.fillText(ti[0],W/2,Math.max(26,fs*1.6));
 c.font='400 '+fs*.85+'px Kanit,system-ui,sans-serif';c.fillStyle='rgba(255,255,255,.88)';c.fillText(ti[1],W/2,Math.max(26,fs*1.6)+fs*1.3);
 const nh=s.res.filter(v=>v!=null).length;c.fillText(T('score').replace('{n}',nh).replace('{m}',ev.length),W/2,H-Math.max(18,fs*1.3));
 c.fillStyle='rgba(255,255,255,.6)';c.fillText(T('skip'),W/2,H-Math.max(18,fs*1.3)-fs*1.2);}
function size(s){const d=Math.min(window.devicePixelRatio||1,2),W=window.innerWidth,H=window.innerHeight;s.W=W;s.H=H;s.cv.width=Math.round(W*d);s.cv.height=Math.round(H*d);s.c.setTransform(d,0,0,d,0,0);}
function play(o){
 o=o||{};
 return new Promise(function(done){
  const ev=Array.isArray(o.ev)?o.ev.filter(e=>Array.isArray(e)&&e.length>=3):[];
  if(ST||!ev.length){done({h:[],aborted:true,why:ST?'busy':'noev'});return;}
  css();
  const V=o.view&&typeof o.view.pos=='function'&&typeof o.view.frame=='function'?o.view:null,ttl=o.ttl>0?o.ttl:90000,last=ev[ev.length-1],endAt=Math.max(+o.minMs||0,last[0]+last[2])+60,cap=ev.length+2,kind=o.kind||'gen';
  const root=document.createElement('div');root.id='jmg';if(V)root.className='v3';root.setAttribute('role','dialog');
  const cv=document.createElement('canvas');cv.setAttribute('aria-label',(V&&V.ti||KT(kind))[0]);const bx=document.createElement('button');bx.type='button';bx.className='jx';bx.textContent=T('close');bx.setAttribute('aria-label',T('close'));
  root.appendChild(cv);root.appendChild(bx);document.body.appendChild(root);
  const s=ST={ev,kind,k:K[kind]||GEN,root,cv,V,c:cv.getContext('2d',{alpha:!!V}),t0:performance.now(),h:[],res:ev.map(()=>null),rip:[],done,nf:0,mx:0,sm:0,hist:false,raf:0,tm:0,W:0,H:0};
  size(s);
  const lastX=[0,0];
  cv.addEventListener('pointerdown',function(e){e.preventDefault();const now=performance.now(),ts=e.timeStamp,tt=Math.abs(ts-now)<1000?ts:now;let h=Math.round(tt-s.t0);
   const prev=s.h.length?s.h[s.h.length-1]:0;if(h<prev)h=prev;if(h<0)h=0;
   const r=cv.getBoundingClientRect();s.rip.push({x:e.clientX-r.left,y:e.clientY-r.top,t:now});
   if(s.h.length>=cap)return;s.h.push(h);s.res=match(ev,s.h).map(v=>v);});
  bx.addEventListener('click',()=>abort('close'));
  bx.addEventListener('pointerdown',e=>e.stopPropagation());
  s.onVis=()=>{if(document.hidden)abort('hidden');};s.onHide=()=>abort('hidden');s.onPop=()=>{if(ST){ST.hist=false;abort('back');}};s.onSize=()=>size(s);
  s.onKey=e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();abort('esc');}};
  document.addEventListener('visibilitychange',s.onVis);window.addEventListener('pagehide',s.onHide);window.addEventListener('popstate',s.onPop);window.addEventListener('resize',s.onSize);document.addEventListener('keydown',s.onKey,true);
  try{history.pushState({jmg:1},'');s.hist=true;}catch(e){}
  s.tm=setTimeout(()=>abort('ttl'),ttl);
  const loop=function(){if(ST!==s)return;const a=performance.now(),t=a-s.t0;
   if(t>=ttl){abort('ttl');return;}
   if(t>=endAt){const h=s.h.slice();finish({h,aborted:false,why:'ok'});return;}
   try{draw(s,a);}catch(e){if(!s.V)throw e;console.warn('jmg view',e);s.V=null;s.root.className='';}   /* F3: ภาพ 3D พัง = เล่นต่อด้วยภาพ 2D เดิม (เวลา/แตะไม่เปลี่ยน) */
   const d=performance.now()-a;s.nf++;s.sm+=d;if(d>s.mx)s.mx=d;s.raf=requestAnimationFrame(loop);};
  s.raf=requestAnimationFrame(loop);
 });}
G.JMG={play,abort,active:()=>!!ST,match,kinds:Object.keys(K)};
})();
