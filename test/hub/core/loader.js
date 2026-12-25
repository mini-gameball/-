/* ตัวโหลดทีละส่วน (G.L) — สคริปต์ + ไฟล์ glb แบบนับไบต์จริง
   - script(url | {url, sri}): โหลดครั้งเดียว (ซ้ำ = คืน Promise เดิม) · sri = ตรวจ integrity (ไฟล์จาก CDN)
   - buf(url, onProg): fetch เป็น ArrayBuffer นับไบต์ + แคชในหน่วยความจำ (ตัวละครตัวเดียวกันโหลดครั้งเดียว แล้ว parse ซ้ำได้ — r187 มี THREE.SkeletonUtils.clone แล้ว แต่ยัง parse ต่อตัวเพื่อให้วัสดุแยกกัน เช่น สีผิว)
   - glb(name): ตัวละคร/พร็อพจาก H1_CFG.chars
   - want(name, pri): คิวสตรีมเบื้องหลัง (pri 0 = ต้องใช้ตอนนี้ · 1 = ย่านถัดไป · 2 = ว่างค่อยโหลด) ทีละ 1 ไฟล์ ไม่แย่งแบนด์วิดท์ของที่ต้องใช้ก่อน
   - wantUrl(url, pri) → Promise<ArrayBuffer>: คิวเดียวกันสำหรับไฟล์ใดก็ได้ (ชุด glb ของ P3 ฯลฯ) · pri 0 = โหลดทันทีคู่ขนาน · ซ้ำ = Promise เดิม · นับไบต์ใน files (stream:true)
   - streamBytes(): ไบต์ที่มาทางคิวสตรีม (ไม่นับเป็นโหลดแรก)
   งบโหลดแรก ≤ 8 MB (CONTRACT §4): ผู้เล่น + ยาย + เด็ก 2 ตัวของฉากเปิด เท่านั้น ที่เหลือสตรีมตามย่าน */
(function(){
var G=window.G=window.G||{},C=window.H1_CFG;
var sp={},bp={},q=[],busy=false,qp={},streamU={},doneU={};
var L=G.L={bytes:0,files:[],
 script:function(url){var sri=null;if(url&&typeof url=='object'){sri=url.sri;url=url.url;}if(sp[url])return sp[url];sp[url]=new Promise(function(res,rej){var s=document.createElement('script');s.src=url;s.async=false;if(sri){s.integrity=sri;s.crossOrigin='anonymous';}
   s.onload=function(){res();};s.onerror=function(){sp[url]=null;rej(new Error('โหลดไม่ได้: '+url));};document.head.appendChild(s);});return sp[url];},
 seq:function(urls){return urls.reduce(function(p,u){return p.then(function(){return L.script(u);}).catch(function(e){if(!/engine\/(hub_|env_core|gputex)/.test(typeof u=='string'?u:u&&u.url||''))throw e;console.warn('part left out',u);});},Promise.resolve());},
 /* v10: a packed copy lies beside these files (<name>.glb.gz, tools: patch_v10.py): asked for first, unpacked here; missing, broken or an old browser = the plain file */
 GZ:/^(people\/\w+|assets\/p3(\/light)?)\/[^\/?]+\.glb$/,
 buf:function(url,onProg){if(bp[url])return bp[url];
  var one=L._one,p=L.GZ&&L.GZ.test(url)&&typeof DecompressionStream==='function'?one(url+'.gz',onProg,url).then(function(b){return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}).then(function(b){if(b.byteLength<20||new DataView(b).getUint32(0,true)!==0x46546c67)throw new Error('not a glb');return b;}).catch(function(e){console.warn('packed copy',url,e&&e.message);return one(url,onProg);}):one(url,onProg);
  return bp[url]=p.catch(function(e){bp[url]=null;throw e;});},
 /* v10: a slow line = this page's own files came slower than 400 KB a second (about 3 Mbit/s), data saver, 2G/3G. Asked once, at the first question after some files are there */
 slow:function(){if(L._slow!=null)return L._slow;var c=navigator.connection||{},v=[];if(c.saveData||c.effectiveType&&c.effectiveType!=='4g')return L._slow=true;
  try{v=performance.getEntriesByType('resource').filter(function(e){return e.encodedBodySize>25000&&e.transferSize>0&&e.responseEnd>e.responseStart;}).map(function(e){return e.encodedBodySize/(e.responseEnd-e.responseStart);}).sort(function(a,b){return a-b;});}catch(e){}
  if(v.length<2)return false;return L._slow=v[Math.floor(v.length*.75)]<400;},
 drop:function(url){delete bp[url];},                                  /* v10: a picture that is on the graphics chip needs no copy here */
 _one:function(url,onProg,as){
  return fetch(url).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status+' '+url);
    var tot=+r.headers.get('content-length')||0;
    if(!r.body||!r.body.getReader)return r.arrayBuffer().then(function(b){L._count(as||url,b.byteLength);onProg&&onProg(1);return b;});
    var rd=r.body.getReader(),parts=[],got=0;
    return (function pump(){return rd.read().then(function(x){if(x.done){var out=new Uint8Array(got),o=0;parts.forEach(function(p){out.set(p,o);o+=p.length;});L._count(as||url,got);onProg&&onProg(1);return out.buffer;}
      parts.push(x.value);got+=x.value.length;L._at=performance.now();if(onProg&&tot)onProg(Math.min(.99,got/tot));return pump();});})();});},
 _count:function(url,n){doneU[url]=1;L.bytes+=n;L.files.push({url:url,bytes:n,t:Math.round(performance.now()),stream:!!streamU[url]});},
 streamBytes:function(){return L.files.reduce(function(a,f){return a+(f.stream?f.bytes:0);},0);},
 charUrl:function(name){return C.chars+name+'_merged.glb';},
 glb:function(name,onProg){return L.buf(L.charUrl(name),onProg);},
 has:function(name){return !!bp[L.charUrl(name)];},
 got:function(name){return !!doneU[L.charUrl(name)];},                 /* ดาวน์โหลดเสร็จแล้ว (has = เริ่มแล้ว) */
 want:function(name,pri){L.wantUrl(L.charUrl(name),pri==null?2:pri).catch(function(e){console.warn('stream',name,e&&e.message);});},
 wantUrl:function(url,pri){pri=pri==null?2:pri;if(bp[url])return bp[url];
  if(qp[url]){var w=qp[url];if(pri<w.p){w.p=pri;if(pri<=0){q.splice(q.indexOf(w),1);delete qp[url];L.buf(url).then(w.res,w.rej);}else q.sort(function(a,b){return a.p-b.p;});}return w.pr;}
  if(pri<=0)return L.buf(url);
  var it={u:url,p:pri};it.pr=new Promise(function(res,rej){it.res=res;it.rej=rej;});qp[url]=it;q.push(it);q.sort(function(a,b){return a.p-b.p;});L._pump();return it.pr;},
 _pump:function(){if(busy||!q.length)return;busy=true;var it=q.shift();delete qp[it.u];if(!bp[it.u])streamU[it.u]=1;
  var on=1,next=function(){if(!on)return;on=0;clearInterval(tm);busy=false;setTimeout(L._pump,30);},tm=setInterval(function(){if(performance.now()-(L._at||0)>12000)next();},1000);L._at=performance.now();   /* v10: nothing came for 12 s: the next file gets its turn, this one may still come */
  L.buf(it.u).then(it.res,function(e){it.rej(e);}).then(next);},
 /* โหลดหลายงานพร้อมรายงานความคืบหน้ารวมตามน้ำหนัก: tasks = [{w, run(prog)}] */
 group:function(tasks,onProg){var done=tasks.map(function(){return 0;}),W=tasks.reduce(function(a,t){return a+t.w;},0);
  function upd(){var s=0;tasks.forEach(function(t,i){s+=t.w*done[i];});onProg&&onProg(s/W);}
  return tasks.reduce(function(p,t,i){return p.then(function(){return t.run(function(f){done[i]=f;upd();});}).then(function(){done[i]=1;upd();});},Promise.resolve());}};
})();
