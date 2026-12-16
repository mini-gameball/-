/* ชั้น UI บนฉาก 3D (P2 เป็นเจ้าของ): หมุดในโลก 3D + ระบบหลบกัน · ข้อความ toast · แผ่นเลื่อนขึ้น (ซ้อน ≤2) · ม่านทอ (เปลี่ยนฉาก)
   ปุ่มทุกปุ่มส่ง "การกระทำ" ผ่าน data-act → G.act(name, el) (app.js เป็นคนรับ) — UI ไม่เรียกฉากตรงๆ */
(function(){
const G=window.G;const $=id=>document.getElementById(id);
/* ตารางข้อความ (ui/strings.js) — ถ้า index.html ยังไม่มีแท็กโหลด ให้โหลดแบบ synchronous ตรงนี้ (ก่อนสคริปต์ถัดไป) */
if(!G.T)document.write('<script src="ui/strings.js"><\/script>');
/* ตัวรับการกระทำของ UI (แผ่น ตั้งค่า ภาษา): G.UIACT[ชื่อ]=(arg,el)=>... · ดักก่อน G.act เดิมของ app.js โดยไม่ต้องแก้ app.js
   (app.js กำหนด G.act ทีหลัง → ใช้ setter ครอบไว้) */
G.UIACT=G.UIACT||{};
(function(){let base=null;const wrap=(name,el)=>{const i=name.indexOf(':'),k=i<0?name:name.slice(0,i),arg=i<0?null:name.slice(i+1),f=G.UIACT[k];
 if(f){f(arg,el);return;}if(base)return base(name,el);};
 Object.defineProperty(G,'act',{configurable:true,enumerable:true,get(){return wrap;},set(f){base=f;}});})();
/* ---------- หมุด: ป้ายไม้แขวน/ฟองคำพูด เกาะจุดในโลก · หลบกันเองและหลบ HUD ทุกเฟรม (≤12 หมุด) · เลื่อนเกิน 7px = มีเส้นประโยงกลับจุดจริง ---------- */
const P=G.P={items:[],obs:[],range:[110,0],
 fill(e,it){const tx=G.tr(it.text),sb=G.tr(it.sub),wh=G.tr(it.who);
  if(P.dots&&!it.say){e.innerHTML='<span class="pc">'+ic(it.icon||'flag',13)+'</span><span class="nm">'+tx+'</span>';return;}
  e.innerHTML=it.say?'<small>'+wh+'</small>'+tx:(it.icon?ic(it.icon,16):'')+tx+(sb?'<span class="sub">'+sb+'</span>':'');},
 /* วัดขนาดจุด (wd/hd) และป้ายชื่อเต็ม (wl/hl) */
 measure(p){const e=p.e,r=e.getBoundingClientRect();if(p.dot){e.classList.remove('foc');const a=e.getBoundingClientRect();p.wd=a.width||24;p.hd=a.height||24;e.classList.add('foc');const c=e.getBoundingClientRect();p.wl=c.width||p.wd;p.hl=c.height||p.hd;if(!p.foc)e.classList.remove('foc');}else if(r.width){p.w=r.width;p.h=r.height;}},
 set(list,o){P.clear();o=o||{};P.range=o.range||[110,0];P.dots=!!o.dots;P.far=!!o.far;P.focus=null;const L=$('pins');
  P.items=list.map(it=>{const e=document.createElement('div');const dot=P.dots&&!it.say;e.className=(it.say?'say ':'pin ')+(dot?'dot ':'')+(it.cls||'');P.fill(e,it);
   e.style.left='0px';e.style.top='0px';if(it.act){e.dataset.act=dot?'pin-tap:'+it.id:it.act;e.classList.add('tap');}if(it.id)e.dataset.pin=it.id;L.appendChild(e);
   const r=e.getBoundingClientRect();const p=Object.assign({e,w:r.width,h:r.height,x:0,y:0,dx:0,dy:0,vis:true,dot,foc:false,flip:false},it);P.measure(p);return p;});},
 /* เปลี่ยนภาษากลางฉาก: เขียนป้ายหมุดใหม่ทั้งหมด */
 relang(){P.items.forEach(p=>{P.fill(p.e,p);P.measure(p);});},
 clear(){P.items.forEach(p=>p.e.remove());P.items=[];const s=$('leaders');if(s)s.innerHTML='';},
 obstacles(){P.obs=[...document.querySelectorAll('#hud .obs,#screen .obs,#ui>.hbell.on')].map(e=>{const q=e.getBoundingClientRect();return {l:q.left,r:q.right,t:q.top,b:q.bottom};}).filter(b=>b.r>b.l);
  if(P.far){const e=document.querySelector('#hud .hcam');if(e){const q=e.getBoundingClientRect();if(q.width>0)P.obs.push({l:q.left-10,r:q.right+10,t:q.top-10,b:q.bottom+10});}}   /* MAP3 รอบ 3: หมุดเกาะขอบจอเว้นระยะจากปุ่มมุมกล้อง */
  /* FIX31: แถบคำแนะนำล่าง (ไอคอน+ข้อความ ไม่ใช่ทั้งแถว) เป็นสิ่งกีดขวางด้วย · ดันป้ายขึ้น (up) · ถ้าจางหาย (opacity 0) ไม่นับ */
  const h=document.querySelector('#hud .hint');if(h&&parseFloat(getComputedStyle(h).opacity)>.1){let l=1e9,r=-1e9,t=1e9,b=-1e9;[...h.children].forEach(c=>{const q=c.getBoundingClientRect();if(q.width>0){l=Math.min(l,q.left);r=Math.max(r,q.right);t=Math.min(t,q.top);b=Math.max(b,q.bottom);}});if(r>l)P.obs.push({l:l-6,r:r+6,t:t-2,b:b+2,up:1});}},
 /* FIX31: ป้ายลอยตามตัวจริง — ใช้เป็น at ของหมุด: P.over(()=>ตัวละครที่ป้ายลอยเหนือ,()=>ผู้เล่น) · จุดยึด = เหนือหัวตัวจริงทุกเฟรม · ตัวอยู่นอกจอ/หลังกล้อง = ซ่อน · กรอบผู้เล่นบนจอใส่ o.xo (สิ่งกีดขวางเฉพาะป้ายนี้ ดันขึ้นพ้นหัว) */
 over(who,pl,dy){return o=>{const a=who&&who();o.xo=null;if(!a||a.visible===false)return null;const h=(a.userData&&a.userData.h)||2.2,q=a.position,W=K.W,H=K.H;
   const s=K.proj(q.x,q.y+h+(dy==null?.35:dy),q.z);if(s[2]>=1||s[0]<-W*.6||s[0]>W*1.6||s[1]<-H*.5||s[1]>H*1.2)return null;   /* ออกนอกจอได้เท่า vis เดิม แล้วระบบหมุดบีบกลับเข้าจอ */
   const p=pl&&pl();if(p&&p.visible!==false){const f=K.proj(p.position.x,p.position.y,p.position.z),t=K.proj(p.position.x,p.position.y+((p.userData&&p.userData.h)||1.85)+.1,p.position.z);
    if(f[2]<1&&t[2]<1){const hw=Math.max(16,(f[1]-t[1])*.3);o.xo=[{l:f[0]-hw-6,r:f[0]+hw+6,t:t[1]-6,b:f[1]+6,up:1}];}}
   return [q.x,q.y+h+(dy==null?.35:dy),q.z];};},
 pickFocus(vis,W,cy){const d=o=>Math.hypot(o.a[0]-W/2,o.a[1]-cy),now=performance.now();let f=null;
  if(P.tapId&&now<P.tapUntil)f=vis.find(o=>o.id==P.tapId);
  if(!f){let best=null;vis.forEach(o=>{if(!best||d(o)<d(best))best=o;});const cur=vis.find(o=>o.id===P.focus);f=cur&&best&&d(cur)<=d(best)+36?cur:best;}
  P.focus=f?f.id:null;
  P.items.forEach(o=>{if(!o.dot)return;const on=o.id===P.focus;if(on!==o._f){o._f=on;o.e.classList.toggle('foc',on);}
   if(on){o.flip=!!o.a&&o.a[0]+o.wl-22>W-8;o.e.classList.toggle('flip',o.flip);o.w=o.wl;o.h=o.hl;o.ax=o.flip?o.w-22:22;}else{o.w=o.wd;o.h=o.hd;o.ax=o.w/2;}o.up=o.dn=o.tp=o.h/2;});},
 get(id){return P.items.find(p=>p.id==id);},
 frame(){if(!P.items.length||!K.cam)return;const W=K.W,H=K.H;const nw=performance.now();if(P._ow!==W||P._oh!==H||nw-(P._ot||0)>300){P._ow=W;P._oh=H;P._ot=nw;P.obstacles();}   /* จอเปลี่ยนขนาด/หมุน → วัดตำแหน่ง HUD/แผ่นใหม่ (เดิมวัดตอนเปิดฉากครั้งเดียว → แนวนอนหลบของเก่า) */
  const yMin=P.range[0],yMax=H-(W>H?Math.min(P.range[1]||150,64):(P.range[1]||150));const vis=[];
  P.items.forEach(o=>{if(!o.dot){o.ax=o.w/2;o.up=o.h+8;o.dn=0;o.tp=o.h;}else if(o.ax==null){o.w=o.wd;o.h=o.hd;o.ax=o.w/2;o.up=o.dn=o.tp=o.h/2;}});
  P.items.forEach(o=>{if(o.at){const q=o.at(o);if(q){o.xyz=q;o.hide=false;}else o.hide=true;}   /* FIX31 */
   const a=K.proj(o.xyz[0],o.xyz[1],o.xyz[2]);o.a=a;o.vis=a[2]<1&&a[0]>-W*.6&&a[0]<W*1.6&&a[1]>-H*.5&&a[1]<H*1.2&&!o.hide;
   /* MAP3 (P.far): หมุดจุดที่อยู่นอกจอ/หลังกล้อง → เกาะขอบจอตามทิศจริง (แตะแล้วเดินไปได้เหมือนเดิม) · จางลงเล็กน้อย · ป้ายคำพูดไม่เกาะขอบ */
   let ed=false;if(!o.vis&&P.far&&o.dot&&!o.hide&&K.cam){const v=P._v||(P._v=new THREE.Vector3());v.set(o.xyz[0],o.xyz[1],o.xyz[2]).applyMatrix4(K.cam.matrixWorldInverse);const L=Math.hypot(v.x,v.y)||1,ux=v.x/L,uy=-v.y/L,cx=W/2,cy=(yMin+yMax)/2,
     tx=ux>1e-6?(W-22-cx)/ux:ux<-1e-6?(22-cx)/ux:1e9,ty=uy>1e-6?(yMax-12-cy)/uy:uy<-1e-6?(yMin+12-cy)/uy:1e9,t=Math.min(tx,ty);o.a=[cx+ux*t,cy+uy*t,0];o.vis=ed=true;}
   if(ed!==!!o.edge){o.edge=ed;o.e.style.opacity=ed?'.74':'';o.dx=o.dy=0;}
   if(o.vis){o.x=o.a[0]+o.dx*.85;o.y=o.a[1]+o.dy*.85;vis.push(o);}});
  if(P.dots)P.pickFocus(vis,W,(yMin+yMax)/2);
  const box=o=>({l:o.x-o.ax,r:o.x-o.ax+o.w,t:o.y-o.up,b:o.y+o.dn});
  for(let it=0;it<14;it++){let mv=false;
   vis.forEach(o=>{o.x=Math.min(W-6-(o.w-o.ax),Math.max(6+o.ax,o.x));o.y=Math.min(yMax-o.dn,Math.max(yMin+o.up,o.y));
    (o.xo?P.obs.concat(o.xo):P.obs).forEach(b=>{const A=box(o),ox=Math.min(A.r,b.r)-Math.max(A.l,b.l)+4,oy=Math.min(A.b,b.b)-Math.max(A.t,b.t)+4;if(ox>0&&oy>0){mv=true;if(b.up)o.y-=oy+.5;else if(b.l>W*.5)o.x-=ox+.5;else if(b.r<W*.5)o.x+=ox+.5;else o.y+=oy+.5;}});});
   for(let i=0;i<vis.length;i++)for(let j=i+1;j<vis.length;j++){const A=box(vis[i]),B=box(vis[j]),ox=Math.min(A.r,B.r)-Math.max(A.l,B.l)+6,oy=Math.min(A.b,B.b)-Math.max(A.t,B.t)+6;
    if(ox>0&&oy>0){mv=true;const up=vis[i].y<vis[j].y?vis[i]:vis[j],dn=up===vis[i]?vis[j]:vis[i];if(oy<ox*1.4){up.y-=oy/2+.5;dn.y+=oy/2+.5;}else{const lf=vis[i].x<vis[j].x?vis[i]:vis[j],rt=lf===vis[i]?vis[j]:vis[i];lf.x-=ox/2+.5;rt.x+=ox/2+.5;}}}
   if(!mv)break;}
  /* ถ้าผ่อนแล้วยังซ้อนกัน (แนวนอน/จอเตี้ย พื้นที่แคบ) → วางทีละป้ายแบบละโมบ: ลองจุดเดิม แล้ววงแหวนรอบจุดจริงทีละชั้น เลือกจุดที่ไม่ชนป้ายที่วางแล้ว/HUD/แผ่น ใกล้จุดจริงที่สุด (จุดเดิมของเฟรมก่อนได้แต้มต่อ กันกะพริบ) */
  const hit=(A,B,m)=>Math.min(A.r,B.r)-Math.max(A.l,B.l)+m>0&&Math.min(A.b,B.b)-Math.max(A.t,B.t)+m>0;
  let bad=false;for(let i=0;i<vis.length&&!bad;i++){const A=box(vis[i]);if((vis[i].xo?P.obs.concat(vis[i].xo):P.obs).some(b=>hit(A,b,4)))bad=true;for(let j=i+1;j<vis.length&&!bad;j++)if(hit(A,box(vis[j]),6))bad=true;}
  if(bad){const ord=vis.slice().sort((a,b)=>a.a[1]-b.a[1]||String(a.id).localeCompare(String(b.id))),done=[];
   ord.forEach(o=>{const ax=o.a[0]+0,ay=o.a[1],px=o.px,py=o.py,xl=6+o.ax,xh=W-6-(o.w-o.ax),yl=yMin+o.up,yh=yMax-o.dn;let best=null,bc=1e9;
    const OB=o.xo?P.obs.concat(o.xo):P.obs;   /* สร้างครั้งเดียวต่อป้าย */
    const tryAt=(x,y,bonus)=>{x=Math.min(xh,Math.max(xl,x));y=Math.min(yh,Math.max(yl,y));const A={l:x-o.ax,r:x-o.ax+o.w,t:y-o.up,b:y+o.dn};
     if(OB.some(b=>hit(A,b,4))||done.some(d=>hit(A,box(d),6)))return;const c=Math.hypot(x-ax,y-ay)-bonus;if(c<bc){bc=c;best=[x,y];}};
    if(px!=null)tryAt(px,py,16);tryAt(ax,ay,0);
    for(let r=8;r<=Math.max(W,H);r+=8){const n=Math.max(12,Math.round(r/5));for(let k=0;k<n;k++){const t=k/n*6.2832;tryAt(ax+Math.cos(t)*r*1.5,ay+Math.sin(t)*r,0);}if(best&&r>Math.hypot(best[0]-ax,best[1]-ay)/1.5+8)break;}
    if(best){o.x=best[0];o.y=best[1];}done.push(o);});}
  vis.forEach(o=>{o.px=o.x;o.py=o.y;});
  let svg='';P.items.forEach(o=>{o.e.style.display=o.vis?'':'none';if(!o.vis)return;o.dx=o.x-o.a[0];o.dy=o.y-o.a[1];
   o.e.style.transform='translate('+(o.x-o.ax).toFixed(1)+'px,'+(o.y-o.tp).toFixed(1)+'px)';const far=Math.hypot(o.dx,o.dy)>7;o.e.classList.toggle('moved',far);
   if(far&&!P.dots)svg+='<path d="M'+o.x.toFixed(1)+' '+(o.y-2).toFixed(1)+' L'+o.a[0].toFixed(1)+' '+o.a[1].toFixed(1)+'" stroke="#ecd28a" stroke-width="1.6" stroke-dasharray="3 2.5" fill="none" opacity=".95"/><circle cx="'+o.a[0].toFixed(1)+'" cy="'+o.a[1].toFixed(1)+'" r="3.2" fill="#ecd28a" stroke="#3a2414" stroke-width="1.2"/>';});
  const s=$('leaders');if(s){s.setAttribute('viewBox','0 0 '+W+' '+H);if(s._last!==svg){s.innerHTML=svg;s._last=svg;}}}};
/* แตะหมุดจุด: โฟกัสชื่อเต็ม · มีคำรอง = เปิดแผ่นข้อมูล (คำรอง + ปุ่มไป) · ไม่มี = ทำการกระทำเลย */
G.UIACT['pin-tap']=id=>{const it=P.get(id);if(!it)return;P.tapId=id;P.tapUntil=performance.now()+4500;
 if(!it.sub){G.act(it.act);return;}
 const T=G.T;G.sheet.open('pin','<div class="row" style="gap:12px;margin-top:6px"><div class="swatch">'+ic(it.icon||'flag',30)+'</div><div class="t" style="flex:1;font-size:14px;line-height:1.45">'+G.tr(it.sub)+'</div></div><div style="margin-top:16px">'+tk(T('pin.go'),'train','',null,'pin-go:'+it.act)+'</div>',{title:it.text,icon:it.icon});};
G.UIACT['pin-go']=arg=>{G.sheet.close();G.act(arg);};
/* ---------- toast ---------- ถ้ามีแผ่นเปิดอยู่ ไม่ขึ้นทับหัวแผ่น: เก็บคิวไว้แล้วค่อยขึ้นหลังปิดแผ่น ---------- */
const TQ=[];
const showToast=(html,ms,icon)=>{const t=$('toasts'),e=document.createElement('div');e.className='toast h1t';e._d=[html,ms,icon];e.innerHTML=(icon?ic(icon,20):'')+'<div>'+html+'</div>';t.appendChild(e);
 requestAnimationFrame(()=>e.classList.add('on'));setTimeout(()=>{e.classList.remove('on');setTimeout(()=>e.remove(),300);},ms||2600);while(t.children.length>2)t.firstChild.remove();};
G.toast=(html,ms,icon)=>{html=G.tr(html);if(G.sheet.stack.length){if(TQ.length>=2)TQ.shift();TQ.push([html,ms,icon]);return;}showToast(html,ms,icon);};
const flushToasts=()=>{if(G.sheet.stack.length)return;const q=TQ.splice(0);q.forEach(a=>showToast(a[0],a[1],a[2]));};
/* ---------- แผ่นเลื่อนขึ้นจากล่าง: ซ้อนไม่เกิน 2 ชั้น · ปิดด้วยปุ่ม/แตะพื้นมืด/ปัดลงที่หูจับ · แนวนอน/แท็บเล็ตกว้างกลางจอ (CSS) ---------- */
const SH=G.sheet={stack:[],
 open(id,html,o){o=o||{};if(SH.stack.length>=2)SH.close();
  [...$('toasts').children].forEach(t=>{if(t._d&&TQ.length<2)TQ.push(t._d);t.remove();});   /* toast ที่กำลังขึ้นอยู่ เลื่อนไปขึ้นหลังปิดแผ่น (ไม่ซ้อนหัวแผ่น) */
  const root=$('sheets');const dim=document.createElement('div');dim.className='dim sdim';const el=document.createElement('div');el.className='set plate sheet';el.dataset.sheet=id;
  el.innerHTML='<div class="grab"></div><div class="row shead" style="justify-content:space-between"><div class="row" style="gap:8px;min-width:0"><span style="color:#ecd28a">'+ic(o.icon||'bell',26)+'</span><span class="h1">'+G.tr(o.title||'')+'</span></div>'+rb('close','',  '','','','sheet-close').replace('class="rb"','class="rb" style="width:40px;height:40px"')+'</div><div class="sbody">'+html+'</div>';
  root.appendChild(dim);root.appendChild(el);dim.addEventListener('pointerup',()=>SH.close());
  let y0=null;const g=el.querySelector('.grab');g.addEventListener('pointerdown',e=>{y0=e.clientY;g.setPointerCapture(e.pointerId);});g.addEventListener('pointermove',e=>{if(y0!=null)el.style.transform='translateY('+Math.max(0,e.clientY-y0)+'px)';});
  g.addEventListener('pointerup',e=>{if(y0!=null&&e.clientY-y0>60)SH.close();else el.style.transform='';y0=null;});
  ['pointercancel','lostpointercapture'].forEach(n=>g.addEventListener(n,()=>{if(y0!=null){el.style.transform='';y0=null;}}));
  requestAnimationFrame(()=>{el.classList.add('on');dim.classList.add('on');});SH.stack.push({id,el,dim,onClose:o.onClose});G.A&&G.A.sfx('sfx_wood');return el;},
 /* เปลี่ยนเนื้อแผ่นที่เปิดอยู่ (ตั้งค่า/เปลี่ยนภาษา) โดยคงตำแหน่งเลื่อน */
 set(id,html,title){const s=SH.stack.find(x=>x.id==id);if(!s)return;const b=s.el.querySelector('.sbody'),sc=b.scrollTop;b.innerHTML=html;if(title)s.el.querySelector('.shead .h1').textContent=G.tr(title);b.scrollTop=sc;},
 close(){const s=SH.stack.pop();if(!s)return;s.el.classList.remove('on');s.dim.classList.remove('on');setTimeout(()=>{s.el.remove();s.dim.remove();},230);s.onClose&&s.onClose();if(!SH.stack.length)setTimeout(flushToasts,380);},
 closeAll(){while(SH.stack.length)SH.close();},
 top(){return SH.stack[SH.stack.length-1];}};
/* ---------- ม่านทอ (B): ใช้เมื่อเปลี่ยนแบบต่อเนื่องไม่ได้ · ปิด 210ms → ค้างผ้า+กระสวยวิ่งระหว่างโหลด → คลาย 210ms ---------- */
const CU=G.curtain={el:null,
 mk(){if(CU.el)return CU.el;const e=document.createElement('div');e.id='curtain';e.innerHTML='<div class="rows">'+Array.from({length:12},(_,i)=>'<i style="--i:'+i+'"></i>').join('')+'</div>'+
  '<div class="cshut"><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="15" fill="#5d9fb0" stroke="#3a2414" stroke-width="2"/><path d="M12 27 q8 -12 16 -4 q6 6 10 -2" stroke="#8a3c35" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="18" cy="16" rx="4" ry="2.5" fill="#fff" opacity=".9" transform="rotate(-30 18 16)"/></svg></div><div class="cdest"></div>';
  document.getElementById('app').appendChild(e);CU.el=e;return e;},
 close(label){const e=CU.mk();e.querySelector('.cdest').innerHTML=label?tk(G.tr(label[0]),label[1]||'train','sel sm',G.tr(label[2]||'ตอกแล้ว')):'';e.classList.remove('opening');e.classList.add('on');
  return new Promise(r=>setTimeout(r,260));},
 open(){const e=CU.mk();if(!e.classList.contains('on'))return Promise.resolve();e.classList.add('opening');return new Promise(r=>setTimeout(()=>{e.classList.remove('on','opening');r();},300));},
 isOn(){return !!(CU.el&&CU.el.classList.contains('on'));}};
})();
