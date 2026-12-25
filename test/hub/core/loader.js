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
/* v10b: THE WATCH OVER THE LINE. Every fetch of one of our own files (relative address, known ending) goes through here; scripts, style sheets, the account and everything from elsewhere do not. The answer is handed on when the whole file is there (o.tap hears of every piece).
   - Nothing came for 12 s: the request is ended (the browser has only six lines to an old server, a hanging request keeps one for ever) and the caller gets an error with hang = 1.
   - Never cut because the line is only slow: at most 5 files at once on six lines (8 on http/2 and 3), so a file whose time runs is really on its way; the 12 s become longer, up to 40 s, when the files that do come show that each one's turn takes longer; no time runs while the page is hidden or stands still itself.
   - Two packed copies (.gz) hung and more hung than came: the others are not asked for any more. The same for the small pictures (.s.webp).
   LINE.cut = what was given up */
var F0=window.fetch,OWN=/^(?![a-z][a-z0-9+.-]*:|\/\/)[^?#]+\.(glb|gz|gtx|van|webp|jpe?g|png|json|mp3|ogg|m4a)([?#]|$)/i,LINE={n:0,cut:[],max:0,no:{},up:{},down:{},bad:{},miss:{}},on=[],wt=[],tm=0,t0=0,seen=[],codes=0,
 pre=[].slice.call(document.querySelectorAll('link[rel=preload]'));
function kind(u){return /\.gz([?#]|$)/.test(u)?'gz':/\.s\.webp([?#]|$)/.test(u)?'s':'';}
function most(){if(LINE.max)return LINE.max;var e=[];try{e=performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource'));}catch(x){}return e.some(function(x){return /^h[23]/.test(x.nextHopProtocol||'')&&x.name.indexOf(location.origin)===0;})?8:5;}
function hung(u){var e=new Error('nothing came: '+u);e.hang=1;return e;}
/* scripts still on their way (they use lines too, and are not watched) */
function code(){pre=pre.filter(function(l){return !performance.getEntriesByName(l.href).length;});return pre.length+codes>1;}
function tick(){var t=performance.now(),d=Math.min(1000,t-t0),r;t0=t;if(document.hidden)return;
 seen.push([t,LINE.n]);while(seen.length>2&&t-seen[0][0]>12000)seen.shift();r=(LINE.n-seen[0][1])/Math.max(1,t-seen[0][0]);
 on.slice().forEach(function(j){j.idle+=d;if(j.idle<j.min)return;var lim=code()?40000:r>0?Math.min(40000,196608*on.length/r):0;if(j.idle>=lim)j.cut();});}
function next(){var m=most();while(on.length<m&&wt.length)wt.shift().go();if(on.length&&!tm){t0=performance.now();seen=[];tm=setInterval(tick,500);}else if(!on.length&&tm){clearInterval(tm);tm=0;}}
function watch(u,o){return new Promise(function(ok,no){
  var ab=new AbortController(),k=kind(u),j={idle:0,min:o&&o.patience||12000,got:0},sg=o&&o.signal;
  function end(){if(j.end)return;j.end=1;var a=j.on?on:wt,i=a.indexOf(j);if(i>=0)a.splice(i,1);next();}
  j.cut=function(){if(j.end)return;j.err=hung(u);LINE.cut.push(u);if(LINE.cut.length>200)LINE.cut.shift();if(k&&!j.got){LINE.down[k]=(LINE.down[k]||0)+1;if(!LINE.no[k]&&LINE.down[k]>1&&LINE.down[k]>(LINE.up[k]||0)){LINE.no[k]=1;on.concat(wt).forEach(function(x){if(x!==j&&x.k===k&&!x.got)x.cut();});}}
   end();ab.abort();no(j.err);};
  j.k=k;j.go=function(){j.on=1;on.push(j);if(k&&LINE.no[k])return j.cut();
   F0.call(window,u,Object.assign({},o,{signal:ab.signal})).then(function(r){j.idle=0;if(!r.ok||!r.body||!r.body.getReader){end();return ok(r);}
    var rd=r.body.getReader(),parts=[],tot=+r.headers.get('content-length')||0;
    return (function pump(){return rd.read().then(function(x){if(!x.done){if(!j.got&&k)LINE.up[k]=(LINE.up[k]||0)+1;j.idle=0;parts.push(x.value);j.got+=x.value.length;LINE.n+=x.value.length;if(o&&o.tap)o.tap(j.got,tot);return pump();}
     end();var out=new Uint8Array(j.got),at=0;parts.forEach(function(p){out.set(p,at);at+=p.length;});ok(new Response(out.buffer,{status:r.status,statusText:r.statusText,headers:r.headers}));});})();
   }).catch(function(e){end();no(j.err||e);});};
  if(sg){if(sg.aborted)ab.abort();else sg.addEventListener('abort',function(){end();ab.abort();if(!j.on)no(new DOMException('aborted','AbortError'));});}
  wt.push(j);next();});}
if(F0&&window.AbortController)window.fetch=function(u,o){return typeof u==='string'&&OWN.test(u)&&!(o&&o.method&&o.method!=='GET')?watch(u,o):F0.apply(window,arguments);};
var L=G.L={bytes:0,files:[],line:LINE,
 script:function(url){var sri=null;if(url&&typeof url=='object'){sri=url.sri;url=url.url;}if(sp[url])return sp[url];sp[url]=new Promise(function(res,rej){codes++;var s=document.createElement('script');s.src=url;s.async=false;if(sri){s.integrity=sri;s.crossOrigin='anonymous';}
   s.onload=function(){codes--;res();};s.onerror=function(){codes--;sp[url]=null;rej(new Error('โหลดไม่ได้: '+url));};document.head.appendChild(s);});return sp[url];},
 seq:function(urls){return urls.reduce(function(p,u){return p.then(function(){return L.script(u);}).catch(function(e){if(!/engine\/(hub_|env_core|gputex)/.test(typeof u=='string'?u:u&&u.url||''))throw e;console.warn('part left out',u);});},Promise.resolve());},
 /* v10: a packed copy lies beside these files (<name>.glb.gz, tools: patch_v10.py): asked for first, unpacked here; missing, broken, hanging (v10b) or an old browser = the plain file */
 GZ:/^(people\/\w+|assets\/p3(\/light)?|env)\/[^\/?]+\.glb$/,
 /* v10b: a plain file that hangs is asked for once more, with a little more patience. Hangs again = given up, and for a minute nobody waits for it again */
 _plain:function(url,onProg,n,w){n=n==null?1:n;w=w||12000;return L._one(url,onProg,url,w).catch(function(e){if(e&&e.hang&&n<1)LINE.bad[url]=[performance.now()+60000,1];if(!e||!e.hang||n<1)throw e;console.warn('asked for again',url);return L._plain(url,onProg,n-1,Math.min(40000,w*1.4));});},
 /* v10b: a picture under the same watch -> Promise of the loaded <img>. small = no second try (the full picture is asked for) */
 img:function(url,small){return (small?L._one(url,null,url):L._plain(url)).then(function(b){return new Promise(function(ok,no){var i=new Image(),u=URL.createObjectURL(new Blob([b],{type:/\.jpe?g/i.test(url)?'image/jpeg':/\.png/i.test(url)?'image/png':'image/webp'}));i.decoding='async';
   i.onload=function(){var f=function(){URL.revokeObjectURL(u);ok(i);};i.decode?i.decode().then(f,f):f();};i.onerror=function(){URL.revokeObjectURL(u);no(new Error('img '+url));};i.src=u;});});},
 buf:function(url,onProg){if(bp[url])return bp[url];var no=LINE.bad[url];if(no&&performance.now()<no[0])return Promise.reject(no[1]?hung(url):new Error('missing: '+url));
  var one=L._one,p=L.GZ&&L.GZ.test(url)&&typeof DecompressionStream==='function'?one(url+'.gz',onProg,url).then(function(b){return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}).then(function(b){if(b.byteLength<20||new DataView(b).getUint32(0,true)!==0x46546c67)throw new Error('not a glb');return b;}).catch(function(e){console.warn('packed copy',url,e&&e.message);return L._plain(url,onProg);}):L._plain(url,onProg);
  return bp[url]=p.then(function(b){delete LINE.miss[url];return b;},function(e){bp[url]=null;if((LINE.miss[url]=(LINE.miss[url]||0)+1)>2&&!(e&&e.hang))LINE.bad[url]=[performance.now()+20000,0];throw e;});},   /* v10b: missing three times: not asked for again for 20 s (the change to the fine models asked in every frame) */
 /* v10: a slow line = this page's own files came slower than 400 KB a second (about 3 Mbit/s), data saver, 2G/3G. Asked once, at the first question after some files are there */
 slow:function(){if(L._slow!=null)return L._slow;var c=navigator.connection||{},v=[];if(c.saveData||c.effectiveType&&c.effectiveType!=='4g')return L._slow=true;
  try{v=performance.getEntriesByType('resource').filter(function(e){return e.encodedBodySize>25000&&e.transferSize>0&&e.responseEnd>e.responseStart;}).map(function(e){return e.encodedBodySize/(e.responseEnd-e.responseStart);}).sort(function(a,b){return a-b;});}catch(e){}
  if(v.length<2)return false;return L._slow=v[Math.floor(v.length*.75)]<400;},
 drop:function(url){delete bp[url];},                                  /* v10: a picture that is on the graphics chip needs no copy here */
 _one:function(url,onProg,as,w){
  return fetch(url,{patience:w,tap:function(got,tot){L._at=performance.now();if(onProg&&tot)onProg(Math.min(.99,got/tot));}}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status+' '+url);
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
