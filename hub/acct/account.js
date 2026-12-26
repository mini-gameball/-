(function(){'use strict';if(window['mgbKeepLogin'])return;var a='firebaseLocalStorageDb',b='firebaseLocalStorage',c='mgb:lastLogin',d='marble.acct',e=/^firebase:authUser:[^:]+:\[DEFAULT\]$/,f=/user-token-expired|user-disabled|user-not-found/,g={'was':null,'kept':0x0,'back':0x0,'asked':0x0,'dead':''},h=null,i=null,j=0x0;function k(z){try{if(z===undefined)return localStorage['getItem'](d);if(z)localStorage['setItem'](d,z);else localStorage['removeItem'](d);}catch(A){}return null;}function l(z){return new Promise(function(A){setTimeout(A,z);});}function m(z,A){return new Promise(function(B){var C;try{C=indexedDB['open'](a,0x1);}catch(D){return B(null);}C['onupgradeneeded']=function(){try{C['result']['createObjectStore'](b,{'keyPath':'fbase_key'});}catch(E){}},C['onerror']=C['onblocked']=function(){B(null);},C['onsuccess']=function(){var E=C['result'],F=null,G;try{G=E['transaction'](b,z),A(G['objectStore'](b),function(H){F=H;}),G['oncomplete']=function(){E['close'](),B(F);},G['onerror']=G['onabort']=function(){E['close'](),B(null);};}catch(H){try{E['close']();}catch(I){}B(null);}};});}function n(){return m('readonly',function(z,A){var B=z['getAll']();B['onsuccess']=function(){var C=null,D=null;B['result']['forEach'](function(E){if(e['test'](E['fbase_key'])&&E['value']&&E['value']['uid'])C={'key':E['fbase_key'],'value':E['value']};else{if(E['fbase_key']===c&&E['value']&&E['value']['value']&&E['value']['value']['uid'])D=E['value'];}}),A({'own':C,'copy':D});};});}function p(z,A){return m('readwrite',function(B,C){B['put']({'fbase_key':z,'value':A}),C(!![]);});}function q(){return m('readwrite',function(z,A){z['delete'](c),A(!![]);});}function r(){return h=null,k(null),q();}function s(z){return h=z,k(z['value']['uid']),z['value']['isAnonymous']?p(c,z):q();}function t(){return!!h&&k()===h['value']['uid'];}var u=Promise['race']([n()['then'](function(z){if(z&&z['own'])return g['was']=z['own']['value']['isAnonymous']?'guest':'linked',s(z['own']);if(z&&z['copy']){if(z['copy']['value']['isAnonymous']&&z['copy']['value']['uid']===k())h=z['copy'],g['was']='copy';else return q();}}),l(0x1f40)]);function v(z){var A=j;return l(0x190)['then'](n)['then'](function(B){if(!B||A!==j)return;if(B['own']&&B['own']['value']['uid']===z['uid'])return g['kept']++,s(B['own']);if(!B['own'])return h=null,q();});}function w(z){if(!z||z['__keep']||typeof z['signInAnonymously']!=='function'||typeof z['onAuthStateChanged']!=='function')return z;z['__keep']=g;var A=z['signInAnonymously']['bind'](z),B=null,C=z['signOut']['bind'](z),D=![],E,F=new Promise(function(J){E=J;});(z['onIdTokenChanged']||z['onAuthStateChanged'])['call'](z,function(J){if(J)D=!![],k(J['uid']),v(J);else{if(D)D=![],l(0x7d0)['then'](function(){if(!z['currentUser']&&t())H();});else u['then'](function(){if(!z['currentUser']&&t())H();});}E();}),z['signOut']=function(){return D=![],j++,r()['then'](C);};function G(){if(!B){B=A();var J=function(){B=null;};B['then'](J,J);}return B;}function H(){if(!i){g['back']++,i=p(h['key'],h['value'])['then'](function K(L){if(z['currentUser'])return I(z['currentUser'],0x6);if(!t())return null;return L=L>0x0?L+0x1:0x1,(L%0x4b?l(0xc8):p(h['key'],h['value']))['then'](function(){return K(L);});});var J=function(){i=null;};i['then'](J,J);}return i;}function I(J,K){g['asked']++;var L=Promise['resolve'](J['reload']())['then'](function(){return J;},function(M){var O=String(M&&M['code']||M);if(f['test'](O))return g['dead']=O,r()['then'](function(){return z['currentUser']?C():null;})['then'](function(){return null;});if(K)setTimeout(function(){if(z['currentUser']===J)I(J,K-0x1);},Math['min'](0x493e0,0x7530*Math['pow'](0x2,0x6-K))*(0.8+Math['random']()*0.4));return J;});return Promise['race']([L,l(0x1388)['then'](function(){return J;})]);}return z['signInAnonymously']=function(){return Promise['all']([F,u])['then'](function(){if(z['currentUser'])return{'user':z['currentUser']};if(!t()&&!i)return G();return H()['then'](function(J){return J?{'user':z['currentUser']||J}:z['currentUser']?{'user':z['currentUser']}:G();});});},z;}window['mgbKeepLogin']=w,w['st']=g;var x=window['Net'],y=x&&x['_ensureApp'];if(y)x['_ensureApp']=function(){var z=y['apply'](this,arguments);try{w(window['firebase']['auth']());}catch(A){}return z;};}());
/* บัญชีผู้เล่น (G.acct) — ใช้โปรเจกต์ Firebase เดิมของเกมดีดลูกแก้ว ("marble-gameball") ไม่สร้างระบบบัญชีใหม่ (P5 · CONTRACT §8–§10)
   1) โดเมนเดียวกับเกมเดิม (mini-gameball.github.io/-/hub/) → ใช้เซสชัน Firebase Auth (IndexedDB) + localStorage ร่วมกัน
      ผู้เล่นเก่า = uid/ชื่อ/ช่วงอายุ/ตัวละครเดิมทันที · ผู้เล่นใหม่ = Anonymous Auth แบบเดียวกับเกมเดิม (รอ SDK อ่านเซสชันก่อน ไม่ sign-in ซ้อน)
   2) อ่านค่าจากเซสชัน/เซิร์ฟเวอร์ถ้ามี (_pull หลังล็อกอิน · ไม่บล็อกเกม): users/{uid}/name · ageBand/{uid} (rules v525) · wallet/{uid}/eq/av (5.26)
      อ่านไม่ได้ (rules v524 / ยังไม่ deploy / ออฟไลน์) = ใช้ค่าในเครื่องต่อ · ช่วงอายุ: ค่าเซิร์ฟเวอร์ชนะ (ตรงกับ safety.html ของเกมเดิม)
   3) ชื่อ: มี marble.online.name = ใช้เลย ไม่จองซ้ำ · ชื่อใหม่ = ตรวจรูปแบบ → checkName (ถ้ามี) → จอง names/{nl} แบบ Net._registerName2
      ชื่อในเครื่องอยู่กับ uid อื่น (เซสชันหลุด/ย้ายเบราว์เซอร์ด้วยลิงก์ ?mv) = กู้ด้วยกุญแจลับ marble.nameSecret เท่านั้น
        ก) nameClaims/{nl}/{uid} = กุญแจ แล้วให้ rules เทียบกับ nameKeys (ทางเดียวกับเกมเดิม) ข) recoverPreview/recoverAccount {name, secret} (recover.js)
      ไม่ใช้ dk/playerKey เป็นหลักฐาน · กู้ไม่ได้ = profile.nameBad → existing().name = null → หน้าสร้างตัวขอชื่อใหม่ (needName())
   4) ฟังก์ชันที่ยังไม่ deploy (checkName/setAgeBand 5.25 · equip {t:'av'} 5.26): เก็บคีย์เดิมของเกม + คิว hub.sync → ซิงก์ตอนบูตถัดไป
      คิว: เรียงทำ check → name → band → av · แต่ละรายการผูก uid ที่ตอบ (เกิดก่อนรู้ uid = ผูกตอนล็อกอินแรก · uid อื่น = ทิ้ง) · ล้มเหลว = ถอยเวลา (1→30 นาที) · ไม่เขียนทับรายการที่เพิ่มระหว่างซิงก์
   5) เหรียญ/รางวัลออกจากเซิร์ฟเวอร์เท่านั้น: ฮับแค่อ่าน (getMe) · ไม่มีฟังก์ชันเพิ่มเหรียญในไฟล์นี้ · รางวัลภารกิจยาย = h1/p5/server (เสนอ ยังไม่ deploy)
   6) ความปลอดภัยเด็ก: เก็บแค่ช่วงอายุ (u13/t13_19/a20) ไม่มีปีเกิด/อายุจริง · ช่วงอายุเพิ่มเองไม่ได้ (ลดได้) · ไม่ตอบ = เด็ก
      safety() บอก UI ว่าซ่อนอะไร (แชร์/ลิงก์ออก/เพื่อน/สถานะ) · ไม่มีแชตพิมพ์ในฮับเลย
   โหมด (H1_CFG.fb): 'mock' = mockfb.js (ทดสอบ ห้ามแตะ Firebase จริง) · 'live' = SDK compat 10.12.5 แบบเกมเดิม · 'off' = ในเครื่องล้วน
   อีเวนต์: window 'hub-acct' {detail: status()} เมื่อค่าจากเซิร์ฟเวอร์/คิวเปลี่ยน (UI ฟังแล้ววาดใหม่ได้) */
(function(){
var G=window.G=window.G||{},C=window.H1_CFG||{};
var FB_CFG={/* config สาธารณะเดิมของเกม (online.js) — ไม่ใช่ความลับ ไม่เพิ่ม key อื่น */
 apiKey:"AIzaSyCHYFgrIcvWONHKt7DGqq2PBdLwxWftYCU",authDomain:"marble-gameball.firebaseapp.com",
 databaseURL:"https://marble-gameball-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"marble-gameball",
 storageBucket:"marble-gameball.firebasestorage.app",messagingSenderId:"595949959968",appId:"1:595949959968:web:80689a558f97afa69ef545"};
var SDK='https://www.gstatic.com/firebasejs/10.12.5/';
var BANDS=['u13','t13_19','a20'],AV_B=['kla','keng','fang','oi'],AV_K=['light','tan','deep','dark'],OPS={check:0,name:1,band:2,av:3};
var MIN=60000,BACKOFF_MAX=30*MIN;
function cleanName(s){return (s||'').trim().replace(/\s+/g,' ').slice(0,16);}
function validName(s){return !!s&&s.length>=2&&s.length<=16&&/^[฀-๿a-zA-Z0-9 _\-]+$/.test(s);}   /* = validName ของ online.js และ NAME_RE ของ namefilter.js */
function lower(s){return (s||'').toLowerCase();}
function withTimeout(p,ms){return Promise.race([p,new Promise(function(_,rej){setTimeout(function(){rej(new Error('timeout'));},ms);})]);}
function errCode(e){return String((e&&(e.message||e.code))||e||'');}      /* HttpsError: message = รหัสจากเซิร์ฟเวอร์ (bad-slot, rate, ...) */
function denied(e){return /permission/i.test(String((e&&(e.code||e.message))||e));}
function S(){return G.S;}
function emit(){try{window.dispatchEvent(new CustomEvent('hub-acct',{detail:A.status()}));}catch(e){}}

var A=G.acct={mode:C.fb||'off',uid:null,db:null,auth:null,ready:false,coins:null,locked:null,AUTH_MS:12000,authWait:false,
 srv:{},nameState:null,rec:null,
 cfg:FB_CFG,cleanName:cleanName,validName:validName,BANDS:BANDS,AV_B:AV_B,AV_K:AV_K,

 /* ---------- เริ่มต้น (ไม่บล็อกเกม: ล้ม = ทำงานในเครื่องต่อ) ----------
    init() resolve เมื่อรู้ uid (หรือรู้ว่าออฟไลน์) · อ่านค่าเซิร์ฟเวอร์ + ซิงก์คิว + ตรวจชื่อ ทำต่อเบื้องหลัง (A.bg) */
 init:function(){if(A._initP)return A._initP;
  A._initP=(A.mode=='off'?Promise.resolve(null):A._sdk().then(function(){
    var fb=window.firebase;if(!fb.apps.length)fb.initializeApp(FB_CFG);A.auth=fb.auth();if(window.mgbKeepLogin)window.mgbKeepLogin(A.auth);A.db=fb.database();
    /* 5.28.2 AGEOFF: อ่านสวิตช์ config/safety/ageOff (อ่านได้ไม่ต้องล็อกอิน) → จำที่ marble.ageOff ร่วมกับเกมดีด */
    A.ageOffP=Promise.resolve(A.db.ref('config/safety/ageOff').once('value')).then(function(sn){var on=!!(sn&&sn.val()===true);try{localStorage.setItem('marble.ageOff',on?'1':'0');}catch(e){}return on;}).catch(function(){return A.ageOff();});
    return A._authReady().then(function(known){var cu=A.auth.currentUser;if(cu)return cu;
     /* [ตรวจ H1 ข3] SDK อ่านเซสชันเดิม (IndexedDB) ไม่เสร็จใน AUTH_MS: ห้าม sign-in นิรนามทับ (บัญชีที่ผูก Google จะถูกแทน · โดเมนเดียวกับเกม = เกมหลุดด้วย)
        → เล่นแบบในเครื่องไปก่อน (คิว hub.sync) + แจ้งผู้เล่น (status().authWait) · รอ callback แรกต่อเบื้องหลัง แล้วค่อยเริ่มบัญชี (_late) */
     if(!known){A.authWait=true;console.warn('acct: รอเซสชันเดิม (ยังไม่ sign-in ใหม่)');emit();return null;}
     return A._anon();});
   })).then(function(u){A._start(u,false);
   }).catch(function(e){console.warn('acct: ทำงานในเครื่อง',errCode(e));A.ready=false;});
  return A._initP;},
 _anon:function(){return A.auth.signInAnonymously().then(function(c){return c&&c.user||A.auth.currentUser;});},
 /* รู้ uid แล้ว: ผูกช่วงอายุ/คิวที่เกิดก่อนรู้ uid · อ่านค่าเซิร์ฟเวอร์ + ซิงก์ + ตรวจชื่อ (เบื้องหลัง) · late = มาหลังหมดเวลารอ → อ่านเหรียญด้วย */
 _start:function(u,late){if(A.ready||!u||!u.uid)return;A.uid=u.uid;A.ready=true;A.authWait=false;
  A._bindBand();A._bindQueue();
  A.bg=A._pull().then(function(){return A.sync();}).then(function(){return A._ownName();}).then(function(){return late?A.wallet():null;}).catch(function(e){console.warn('acct bg',errCode(e));}).then(emit);
  if(late)emit();},
 /* callback แรกมาหลังหมดเวลารอ: มีผู้ใช้ = บัญชีเดิม · ไม่มีจริง (SDK ตอบแล้วว่าว่าง) = นิรนามใหม่ได้อย่างปลอดภัย */
 _late:function(u){if(A.ready)return;(u?Promise.resolve(u):A._anon()).then(function(x){A._start(x,true);},function(e){A.authWait=false;console.warn('acct late',errCode(e));emit();});},
 _sdk:function(){if(A.mode=='mock')return window.firebase?Promise.resolve():G.L.script(C.mockFb);
  return G.L.seq([SDK+'firebase-app-compat.js',SDK+'firebase-auth-compat.js',SDK+'firebase-database-compat.js']);},
 /* รอ callback แรกของ onAuthStateChanged (= SDK อ่านเซสชันเดิมจาก IndexedDB เสร็จ) ก่อนตัดสินว่าต้อง sign-in ใหม่ไหม (แบบ Net v5.16b)
    คืน true = รู้ผลแล้ว · false = เกิน AUTH_MS ยังไม่รู้ (callback ที่มาทีหลังส่งต่อให้ _late — ไม่ยกเลิกการฟัง) */
 _authReady:function(){var a=A.auth;return new Promise(function(res){if(!a||typeof a.onAuthStateChanged!='function')return res(true);
  var first=true,late=false,off=null;
  var t=setTimeout(function(){if(a.currentUser)return res(true);late=true;res(false);},A.AUTH_MS);
  off=a.onAuthStateChanged(function(u){if(!first)return;first=false;clearTimeout(t);if(off){try{off();}catch(e){}off=null;}
   if(late)A._late(u);else res(true);});
  if(!first&&off){try{off();}catch(e){}off=null;}});},
 linked:function(){var u=A.auth&&A.auth.currentUser;return !!(u&&u.isAnonymous===false);},
 /* เรียก Cloud Function · ยังไม่ deploy/ออฟไลน์ = reject (ข้อความ = รหัส) */
 call:function(name,data){var n=++A._eqN;return A._call(name,data).then(function(r){A._eq(r,n);return r;});},
 _call:function(name,data){
  if(A.mode=='mock'&&A.ready){var f=window.__mockFns&&window.__mockFns[name];return f?Promise.resolve().then(function(){return f(data||{},A.uid);}):Promise.reject(new Error('not-deployed'));}
  if(A.mode!='live'||!A.ready)return Promise.reject(new Error('offline'));                 /* ยังไม่รู้ uid (ออฟไลน์/รอเซสชัน) = ไม่เรียก (mock ทำเหมือน live) */
  return G.L.script(SDK+'firebase-functions-compat.js').then(function(){
   return withTimeout(firebase.app().functions('asia-southeast1').httpsCallable(name,{timeout:8000})(data||{}),9000);}).then(function(r){return r&&r.data;});},
 /* §20 WEAR: คำตอบที่มี eq (getMe · equip · buy · กาชา ฯลฯ) = ของที่ใส่จริงจากเซิร์ฟเวอร์ → แจ้ง 'hub-eq' (engine/wear.js แต่งตัวผู้เล่นใหม่ทันที) · lastEq = มาก่อน wear.js โหลด */
 /*   ลำดับคำขอ (_eqN): คำตอบของคำขอที่ส่งก่อน (เช่น getMe เก่า) มาถึงหลังคำตอบของคำขอที่ใหม่กว่า (equip) = ไม่ทับ (ไม่ย้อนชุด/สีผิว) */
 lastEq:null,_eqN:0,_eqAt:0,
 _eq:function(r,n){if(!r||typeof r!='object'||!r.eq||typeof r.eq!='object'||Array.isArray(r.eq))return;if(n!=null){if(n<A._eqAt)return;A._eqAt=n;}A.lastEq=r.eq;
  try{window.dispatchEvent(new CustomEvent('hub-eq',{detail:{eq:r.eq}}));}catch(e){console.warn('hub-eq',e);}},
 _get:function(path){if(!A.db)return Promise.reject(new Error('offline'));return withTimeout(A.db.ref(path).once('value'),8000).then(function(s){return s.val();});},

 /* ---------- อ่าน ---------- */
 /* ช่วงอายุในเครื่องของบัญชีนี้ (ค่าของ uid อื่นในเครื่องเดียวกัน = ไม่นับ) · null = ยังไม่ตอบ */
 _abRec:function(){var ab=S().json('marble.ab');return ab&&typeof ab=='object'&&BANDS.indexOf(ab.b)>=0?ab:null;},
 band:function(){var ab=A._abRec(),cu=A.uid;if(!ab)return 'unknown';if(ab.uid&&cu&&ab.uid!==cu)return 'unknown';return ab.b;},
 ageOff:function(){try{return localStorage.getItem('marble.ageOff')==='1';}catch(e){return false;}},
 isChild:function(){try{if(localStorage.getItem('marble.ageOff')==='1')return false;}catch(e){}var b=A.band();return b!=='t13_19'&&b!=='a20';},   /* 5.28.2 AGEOFF: สวิตช์ config/safety/ageOff (เกมดีดจำไว้ที่ marble.ageOff) = ทุกคนทั่วไป */
 /* นโยบายความปลอดภัยเด็กของฮับ (เท่าเกมเดิม): ต่ำกว่า 13/ไม่ระบุ = ไม่มีแชร์ ไม่มีลิงก์ออกนอกเกม ไม่มีเพื่อน/สถานะออนไลน์ · ทุกช่วง: ไม่มีแชตพิมพ์ */
 safety:function(){var c=A.isChild();return {child:c,band:A.band(),share:!c,outLinks:!c,friends:!c,presence:!c,chat:false};},
 _nameBad:function(){var p=S().hub().profile,nb=p&&p.nameBad;if(!nb)return null;var n=S().raw('marble.online.name');
  if(nb===true)return {n:n,why:'bad'};return nb.n&&n&&nb.n!==n?null:nb;},
 existing:function(){var nb=A._nameBad(),b=S().raw('marble.av.b'),k=S().raw('marble.av.k'),bd=A.band();
  return {name:nb?null:(S().raw('marble.online.name')||null),nameIssue:nb?nb.why:null,
   band:bd=='unknown'?null:bd,
   av:{b:AV_B.indexOf(b)>=0?b:null,k:AV_K.indexOf(k)>=0?k:null}};},
 /* ต้องตั้งชื่อใหม่ไหม: null = ไม่ต้อง · 'bad' (ตัวกรองไม่ผ่าน) · 'taken' (ชื่อเป็นของบัญชีอื่น กู้ไม่ได้) */
 needName:function(){var nb=A._nameBad();return nb?nb.why||'bad':null;},
 _flagName:function(name,why){S().patchHub(function(h){h.profile.nameBad={n:name,why:why,t:Date.now()};});A.nameState=why;},
 _clearFlag:function(){var had=false;S().patchHub(function(h){if(h.profile.nameBad){delete h.profile.nameBad;had=true;}});return had;},

 /* ค่าจากเซิร์ฟเวอร์ → ในเครื่อง (ไม่เขียนเซิร์ฟเวอร์) */
 _pull:function(){var uid=A.uid,soft=function(){return null;};
  return Promise.all([A._get('users/'+uid+'/name').catch(soft),A._get('ageBand/'+uid).catch(soft),A._get('wallet/'+uid+'/eq/av').catch(soft)]).then(function(v){
   A.srv={name:typeof v[0]=='string'?v[0]:null,band:v[1]&&BANDS.indexOf(v[1].b)>=0?v[1].b:null,av:v[2]&&typeof v[2]=='object'?v[2]:null};
   if(A.srv.band)A._adoptBand(A.srv.band);
   var av=A.srv.av;if(av&&!A._pending('av')){
    var b=AV_B.indexOf(av.b)>=0?av.b:null,k=AV_K.indexOf(av.k)>=0?av.k:null;
    if(b&&S().raw('marble.av.b')!==b)S().raw('marble.av.b',b);if(k&&S().raw('marble.av.k')!==k)S().raw('marble.av.k',k);
    if(b||k)S().patchHub(function(h){if(h.profile.done){if(b)h.profile.b=b;if(k)h.profile.k=k;}});}
   /* ชื่อ: บัญชีนี้มีชื่อบนเซิร์ฟเวอร์ที่ต่างจากในเครื่อง → ใช้ชื่อเซิร์ฟเวอร์เมื่อ names/{ชื่อนั้น} เป็นของเราจริง และชื่อในเครื่องไม่ใช่ของเรา */
   var sn=A.srv.name,ln=S().raw('marble.online.name');
   if(!sn||!validName(sn)||sn===ln||A._pending('name'))return;
   return Promise.all([A._get('names/'+lower(sn)).catch(soft),ln&&validName(ln)?A._get('names/'+lower(ln)).catch(soft):null]).then(function(o){
    if(o[0]&&o[0].uid===uid&&!(o[1]&&o[1].uid===uid)){S().raw('marble.online.name',sn);A._clearFlag();A._mineCache=sn;}});});},
 /* ช่วงอายุจากเซิร์ฟเวอร์ = ค่าจริง (เหมือน safety.html: setBand(r.b,'server')) · ล้างธงรอซิงก์ + คิว band */
 _adoptBand:function(b){var rec=A._abRec();if(!rec||rec.b!==b||rec.uid!==A.uid)S().json('marble.ab',{b:b,t:Date.now(),uid:A.uid});
  S().raw('marble.abSync',null);A._dequeue('band');},
 /* ตอบช่วงอายุก่อนรู้ uid → ผูกกับบัญชีแรกที่ล็อกอิน (แบบ safety.html) */
 _bindBand:function(){var rec=A._abRec();if(rec&&!rec.uid){rec.uid=A.uid;S().json('marble.ab',rec);}},

 /* ---------- ชื่อ ---------- */
 /* ตรวจรูปแบบ → checkName (ถ้ามี) → จอง names/{nl} · คืน {ok, name, via:'server'|'local'|'secret', reason:'format'|'bad'|'taken'|'rate'} */
 claimName:function(raw){var name=cleanName(raw);if(!validName(name))return Promise.resolve({ok:false,reason:'format'});
  return A.init().then(function(){
   return A.call('checkName',{name:name}).then(function(r){
     if(r&&r.ok===false)return {ok:false,reason:r.why=='rate'?'rate':r.why=='chars'?'format':'bad'};return {checked:!!(r&&r.ok)};},
    function(){return {checked:false};});
  }).then(function(c){if(c.ok===false)return c;
   if(!A.ready||!A.db){A._queue('name',{name:name});return A._localName(name,'local',!c.checked);}
   return A._claim(name,{secret:lower(name)===lower(S().raw('marble.online.name')),stale:true}).then(function(r){if(!r.ok)return r;return A._localName(name,r.via||'server',!c.checked);},
    function(e){console.warn('claim',errCode(e));A._queue('name',{name:name});return A._localName(name,'local',!c.checked);});});},
 _localName:function(name,via,needCheck){S().raw('marble.online.name',name);A._clearFlag();A.nameState=via=='local'?'pending':'ok';A._mineCache=via=='local'?null:name;
  A._dequeueIf(function(x){return (x.op=='name'||x.op=='check')&&x.data&&x.data.name!==name;});   /* ชื่อเก่าที่ค้างคิว = ทิ้ง */
  if(via!='local')A._dequeue('name');
  if(needCheck)A._queue('check',{name:name});emit();return {ok:true,name:name,via:via};},
 _key:function(){var k=S().raw('marble.playerKey');if(!k){k='k'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);S().raw('marble.playerKey',k);}return k;},
 _secretOld:function(){var s=S().raw('marble.nameSecret')||'';return /^[0-9a-f]{32}$/.test(s)?s:null;},
 _secret:function(){var s=A._secretOld();if(!s){var a=new Uint8Array(16);crypto.getRandomValues(a);s='';for(var i=0;i<16;i++)s+=(a[i]<16?'0':'')+a[i].toString(16);S().raw('marble.nameSecret',s);}return s;},
 /* จองแบบ Net._registerName2: ว่าง = จอง · ของเราเอง = ไม่เขียนซ้ำ · ของคนอื่น → (secret) กุญแจลับผ่าน nameClaims → (stale) เจ้าของหายเกิน 30 วัน ให้ rules ตัดสิน
    คืน {ok:true, via} | {ok:false, reason:'taken'} · rules ปฏิเสธครั้งแรก (v525 ยังไม่มี nameOk) = โยน (ผู้เรียกเก็บเข้าคิว) */
 _claim:function(name,opt){opt=opt||{};var nl=lower(name),ref=A.db.ref('names/'+nl),TS=firebase.database.ServerValue.TIMESTAMP,uid=A.uid,nk=S().raw('marble.nk')==='1';
  function tx(mode,staleUid){return ref.transaction(function(cur){
    if(cur===null){var o={uid:uid,name:name,createdAt:TS};if(!nk)o.key=A._key();return o;}
    if(cur.uid===uid)return;                                                      /* ของเราอยู่แล้ว: ไม่แตะ (รักษาธง g) */
    if(mode=='secret'&&!cur.g)return {uid:uid,name:name,createdAt:cur.createdAt||TS};
    if(mode=='stale'&&cur.uid===staleUid)return {uid:uid,name:name,createdAt:TS};
    return;});}
  function mine(r){var v=r&&r.snapshot&&r.snapshot.val();return !!(v&&v.uid===uid);}
  function cur(r){return r&&r.snapshot&&r.snapshot.val();}
  var via='server';
  return tx('new').then(function(r){if(mine(r))return r;var c=cur(r);
    if(!c||c.g)return r;
    var s=opt.secret&&A._secretOld();
    var p=s?A._bySecret(nl,s,function(){return tx('secret');}).then(function(r2){if(mine(r2))via='secret';return mine(r2)?r2:r;}):Promise.resolve(r);
    return p.then(function(r3){if(mine(r3)||!opt.stale||typeof c.uid!='string')return r3;
     return tx('stale',c.uid).catch(function(){return r3;});});
  }).then(function(r){if(!mine(r))return {ok:false,reason:'taken'};var v=cur(r);
    A._syncNameKey(nl,v);
    return A.db.ref('users/'+uid).update({name:name,nameLower:nl,status:'online',lastSeen:TS,roomId:null}).then(function(){A._mineCache=name;return {ok:true,via:via};});});},
 /* คำขอกู้ชื่อด้วยกุญแจลับ: rules เทียบ nameClaims/{nl}/{uid} กับ nameKeys/{nl}.k (เราอ่านกุญแจจริงไม่ได้) · ลบคำขอเสมอ */
 _bySecret:function(nl,s,run){var cref=A.db.ref('nameClaims/'+nl+'/'+A.uid);
  return cref.set(s).then(function(){return run().catch(function(){return null;});},function(){return null;}).then(function(r){cref.remove().catch(function(){});return r;});},
 /* หลังได้ชื่อ: กุญแจลับ → nameKeys แล้วถอด key สาธารณะ (แบบ Net._syncNameKey) · ไม่สำเร็จ = คง/คืน key เดิมไว้ให้กู้ทางเก่าได้ */
 _syncNameKey:function(nl,v){var nref=A.db.ref('names/'+nl);
  return A.db.ref('nameKeys/'+nl).set({k:A._secret()}).then(function(){S().raw('marble.nk','1');if(v&&v.key)return nref.child('key').remove();})
   .catch(function(){S().raw('marble.nk',null);if(v&&!v.key)return nref.child('key').set(A._key()).catch(function(){});});},
 /* ชื่อในเครื่องยังเป็นของบัญชีนี้ไหม (เบื้องหลังหลังบูต · ไม่จองชื่อที่ว่าง: เกมเดิม/คิว name ทำ) */
 _ownName:function(){var name=S().raw('marble.online.name');if(!name||!validName(name)||A._nameBad()||A._pending('name')){A.nameState=A.nameState||(name?'pending':null);return Promise.resolve(A.nameState);}
  var nl=lower(name);
  return A._get('names/'+nl).then(function(o){
   if(!o){A.nameState='free';return A.nameState;}
   if(o.uid===A.uid){A.nameState='ok';A._mineCache=name;return A.nameState;}
   /* ชื่ออยู่กับ uid อื่น: กุญแจลับ → ชื่อกลับมา (แล้วดูว่าบัญชีเดิมมีเหรียญ/ของค้างไหม) · ไม่ได้ → ดูบัญชีเดิมที่กู้ได้ · ไม่มีจริงๆ = ขอชื่อใหม่ */
   var s=A._secretOld();
   var p=s&&!o.g?A._claim(name,{secret:true}).catch(function(){return {ok:false};}):Promise.resolve({ok:false});
   return p.then(function(r){return A.recoverCheck().then(function(rec){var st=rec&&rec.state;
    if(r.ok)A.nameState=st=='found'||st=='wait'?'recover':'ok';
    else if(st=='found'||st=='wait')A.nameState='recover';
    else if(st=='none'||st=='other')A._flagName(name,'taken');
    else A.nameState='unknown';                                                          /* เน็ต/rate: ไม่ตัดสิน รอบูตหน้า */
    return A.nameState;});});
  },function(){A.nameState='unknown';return A.nameState;});},

 /* ---------- กู้บัญชีเดิม (recover.js v5.24) — หลักฐาน = ชื่อ + marble.nameSecret เท่านั้น · ไม่ส่ง dk ----------
    recoverCheck(): ดูอย่างเดียว · recover(): ย้ายเหรียญ/ของ/ชื่อ (เซิร์ฟเวอร์ตรวจทั้งหมด) — เรียกเมื่อผู้เล่นกดยืนยันเท่านั้น */
 _recInput:function(){var n=S().raw('marble.online.name'),s=A._secretOld();return n&&s?{name:n,secret:s}:null;},
 recoverCheck:function(){if(A._recP)return A._recP;var inp=A._recInput();
  if(!inp||A.linked()||!A.ready){A.rec={state:'none'};return Promise.resolve(A.rec);}
  A._recP=A.call('recoverPreview',inp).then(function(p){
    A.rec=p&&(p.found>0||p.soon>0)?{state:p.found>0?'found':'wait',found:p.found||0,soon:p.soon||0,at:p.at||0,sum:p.sum||{}}:{state:'none',why:p&&p.why||'none'};return A.rec;},
   function(e){var c=errCode(e);A.rec={state:/bad-secret/.test(c)?'other':/not-found|NOT_FOUND|unimplemented|not-deployed/i.test(c)?'none':'unknown',why:c};return A.rec;})
   .then(function(r){emit();return r;});
  return A._recP;},
 recover:function(){var inp=A._recInput();if(!inp||!A.ready)return Promise.resolve({ok:false,reason:'bad-input'});
  return A.call('recoverAccount',inp).then(function(r){A._recP=null;A.rec={state:'done'};A._clearFlag();A.nameState=null;
    return A._ownName().then(function(){return A.wallet();}).then(function(){emit();return {ok:true,coins:r&&r.coins||0,items:r&&r.items||0};});},
   function(e){return {ok:false,reason:errCode(e)};});},

 /* ---------- ช่วงอายุ: ถามครั้งเดียว · เพิ่มเองไม่ได้ (ลดได้) · ส่ง {b} (setAgeBand v5.25) · ไม่ได้ = marble.ab + abSync '0' + คิว ---------- */
 setBand:function(b){if(BANDS.indexOf(b)<0)return Promise.resolve({ok:false,reason:'bad'});
  var cur=A.band();if(cur!='unknown'&&BANDS.indexOf(b)>BANDS.indexOf(cur))return Promise.resolve({ok:false,reason:'locked',b:cur});
  S().json('marble.ab',{b:b,t:Date.now(),uid:A.uid||undefined});S().raw('marble.abSync','0');
  return A.init().then(function(){A._bindBand();return A.call('setAgeBand',{b:b});}).then(function(r){S().raw('marble.abSync',null);A._dequeue('band');
    var sb=r&&BANDS.indexOf(r.b)>=0?r.b:b;A._adoptBand(sb);emit();return {ok:true,b:sb,via:'server'};},
   function(){A._queue('band',{b:b});return {ok:true,b:b,via:'local'};});},
 /* ---------- ตัวละคร: equip {t:'av', b, k} (v5.26) · ไม่ได้ = marble.av.b/.k + คิว ---------- */
 setAvatar:function(b,k){if(AV_B.indexOf(b)<0)return Promise.resolve({ok:false,reason:'bad'});if(AV_K.indexOf(k)<0)k=undefined;
  S().raw('marble.av.b',b);if(k)S().raw('marble.av.k',k);
  return A.init().then(function(){return A.call('equip',{t:'av',b:b,k:k});}).then(function(){A._dequeue('av');return {ok:true,via:'server'};},
   function(){A._queue('av',{b:b,k:k});return {ok:true,via:'local'};});},
 /* ---------- เหรียญ: แสดงอย่างเดียว · ไม่รู้ = null (HUD แสดง "–") ---------- */
 wallet:function(){return A.init().then(function(){return A.call('getMe');}).then(function(r){
   if(r&&r.locked){A.locked=r.locked;return A.coins=null;}
   var c=r&&(r.coins!=null?r.coins:r.w&&r.w.coins);A.coins=typeof c=='number'&&isFinite(c)&&c>=0?Math.floor(c):null;return A.coins;},function(){return A.coins=null;});},

 /* ---------- คิวซิงก์ hub.sync [{op, data, t, uid?, n?, at?}] ---------- */
 _q:function(){var q=S().json('hub.sync');return Array.isArray(q)?q.filter(function(x){return x&&OPS.hasOwnProperty(x.op)&&x.data&&typeof x.data=='object';}):[];},
 _save:function(q){S().json('hub.sync',q.length?q:null);},
 _queue:function(op,data){var q=A._q().filter(function(x){return x.op!==op;});var it={op:op,data:data,t:Date.now()};if(A.uid)it.uid=A.uid;q.push(it);A._save(q);emit();},
 /* [ตรวจ H1 ข4] รายการที่เกิดก่อนรู้ uid (บูตออฟไลน์/รอเซสชัน) → ผูกกับบัญชีแรกที่ล็อกอิน (แบบ _bindBand) ไม่ส่งแทนบัญชีอื่นที่มาทีหลัง */
 _bindQueue:function(){if(!A.uid)return;var q=A._q(),n=0;q.forEach(function(x){if(!x.uid){x.uid=A.uid;n++;}});if(n)A._save(q);},
 _dequeue:function(op){A._dequeueIf(function(x){return x.op===op;});},
 _dequeueIf:function(fn){var q=A._q(),r=q.filter(function(x){return !fn(x);});if(r.length!==q.length)A._save(r);},
 _pending:function(op){return A._q().some(function(x){return x.op===op;});},
 pending:function(){return A._q().length;},
 /* ส่งคิวขึ้นเซิร์ฟเวอร์ · คืนจำนวนที่สำเร็จ/ทิ้ง · รายการที่เพิ่มระหว่างซิงก์ไม่หาย · ซิงก์ซ้อนกัน = ใช้รอบเดิม */
 sync:function(){if(A._syncP)return A._syncP;var q=A._q();if(!q.length||!A.ready)return Promise.resolve(0);
  var now=Date.now(),todo=q.filter(function(x){return !(x.at>now);}).sort(function(a,b){return OPS[a.op]-OPS[b.op];});
  var done=0,fails=[];
  A._syncP=todo.reduce(function(p,it){return p.then(function(){return A._run(it).then(function(res){
     if(res==='retry')fails.push(it);else done++;
     var keep=res==='retry';A._dequeueIf(function(x){return x.op===it.op&&x.t===it.t&&!keep;});},
    function(e){fails.push(it);it.e=errCode(e).slice(0,40);});});},Promise.resolve())
   .then(function(){var q2=A._q();fails.forEach(function(f){q2.forEach(function(x){if(x.op===f.op&&x.t===f.t){x.n=(x.n||0)+1;x.at=Date.now()+Math.min(BACKOFF_MAX,MIN*Math.pow(2,x.n-1));if(f.e)x.e=f.e;}});});
     A._save(q2);A._syncP=null;emit();return done;},function(e){A._syncP=null;throw e;});
  return A._syncP;},
 /* งานหนึ่งรายการ → 'done' (สำเร็จ/ทิ้ง) | 'retry' (ยังไม่ได้: ฟังก์ชันยังไม่ deploy/ออฟไลน์/rate) */
 _run:function(it){var d=it.data,ln=S().raw('marble.online.name');
  if(it.uid&&A.uid&&it.uid!==A.uid)return Promise.resolve('done');                       /* ของบัญชีอื่นในเครื่องเดียวกัน = ไม่ส่งแทน */
  if(it.op=='check'){if(d.name!==ln)return Promise.resolve('done');
   return A.call('checkName',{name:d.name}).then(function(r){
    if(r&&r.ok===false){if(r.why=='rate')return 'retry';A._flagName(d.name,'bad');A._dequeueIf(function(x){return x.op=='name'&&x.data&&x.data.name===d.name;});return 'done';}
    return 'done';},function(){return 'retry';});}
  if(it.op=='name'){if(d.name!==ln||!validName(d.name))return Promise.resolve('done');
   return A._claim(d.name,{secret:true}).then(function(r){if(!r.ok){A._flagName(d.name,'taken');return 'done';}A.nameState='ok';return 'done';},
    function(){return 'retry';});}                                                       /* rules v525 ปฏิเสธ (ยังไม่มี nameOk) / ออฟไลน์ = รอรอบหน้า */
  if(it.op=='band'){if(BANDS.indexOf(d.b)<0)return Promise.resolve('done');
   var rec=A._abRec();if(rec&&rec.b!==d.b)return Promise.resolve('done');                 /* ค่าในเครื่องเปลี่ยนไปแล้ว (เกมเดิมตอบใหม่) */
   return A.call('setAgeBand',{b:d.b}).then(function(r){A._adoptBand(r&&BANDS.indexOf(r.b)>=0?r.b:d.b);return 'done';},function(){return 'retry';});}
  if(it.op=='av'){if(AV_B.indexOf(d.b)<0)return Promise.resolve('done');
   return A.call('equip',{t:'av',b:d.b,k:AV_K.indexOf(d.k)>=0?d.k:undefined}).then(function(){return 'done';},function(){return 'retry';});}   /* 5.24: bad-slot = ยังไม่รองรับ → รอ */
  return Promise.resolve('done');},
 status:function(){return {mode:A.mode,ready:A.ready,authWait:A.authWait,uid:A.uid,pending:A.pending(),band:A.band(),child:A.isChild(),nameState:A.nameState,needName:A.needName(),rec:A.rec&&A.rec.state||null,linked:A.linked(),coins:A.coins};}};
})();
