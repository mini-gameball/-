/* หีบผ้าของยาย (กาชา · P6 · v2 H2) — หน้าเต็มจอในฮับ · โหลดเมื่อกดเข้าครั้งแรก (G.L.script) ไม่นับในงบโหลดแรก
   เรียกเซิร์ฟเวอร์ทางเดียว: G.acct.call('gacha', {op: info|pull|pull10|exchange|unlock, requestId, box, id})
   v2 (SERVER_API §15 · CONTRACT §17.3): คลัง = ของทุกชิ้นที่ขายได้ (ลูกแก้ว เอฟเฟกต์ ชุด ของแต่งบ้าน) + ตำนานเฉพาะหีบ · อัตรารายชิ้นจาก info (= ที่สุ่มจริง)
   - ป้ายที่มา "ได้จากหีบผ้ายาย" ทุกการ์ด · ของใหม่รอเปิดใช้ (นับถอยหลังด้วยเวลาเซิร์ฟเวอร์ now + เวลาที่ผ่านไปในเครื่อง — ไม่ใช้นาฬิกาเครื่องตัดสิน)
   - "เปิดใช้เลย" แตะยืนยัน 2 ครั้ง · ค่าปลด/สกุลมาจากเซิร์ฟเวอร์ (ของเกมดีด = เหรียญลูกแก้ว · ของหมู่บ้าน = เหรียญหลัก) · รอครบเวลาเปิดใช้ได้ฟรี · ไม่มีแลกเหรียญอัตโนมัติ — ฮับไม่สุ่ม ไม่คิดเหรียญเอง แค่แสดงผลที่เซิร์ฟเวอร์ตอบ
   กติกาการแสดงผล (เจ้าของ 3 ธ.ค.):
   - อัตราออก/การันตี/เพดานวัน/ค่าเศษด้าย มาจาก info ทุกครั้ง (ค่าเดียวกับที่เซิร์ฟเวอร์ใช้สุ่ม) — ไม่มีตัวเลขฝังในไฟล์นี้
   - เปิดผลตามลำดับจริง · หลังการ์ดทุกใบเหมือนกัน (ไม่บอกใบ้ระดับก่อนเปิด) · เอฟเฟกต์ตามระดับที่ได้จริงเท่านั้น · ไม่มีภาพ "เกือบได้"
   - จ่ายเหรียญต้องแตะ 2 ครั้ง · ไม่มีปุ่ม "สุ่มอีก" ในหน้าผล (กลับหีบก่อน) · ไม่มีปุ่ม "+" เติมเหรียญ · ไม่มี emoji
   - เน็ตหลุดกลางทาง: ส่ง requestId เดิมซ้ำ → เซิร์ฟเวอร์คืนผลเดิม ไม่หักซ้ำ
   จุดเชื่อม (P2): ดู h1/p6/HOOK.md · เปิด: G.GACHA.open() · การกระทำ data-act="gc-…" ผ่าน G.UIACT (ไม่แก้ app.js)
   ข้อความผู้เล่นอยู่ในตาราง TX ด้านล่าง (ไทย/อังกฤษ) — P2 ย้ายเข้า ui/strings.js ได้ภายหลัง (คีย์ขึ้นต้น gc.) */
(function(){
'use strict';
const G=window.G;if(!G||G.GACHA)return;
const C=window.H1_CFG||{};
/* ---------- ข้อความ ---------- */
const TX={
 title:['หีบผ้าของยาย',"Grandma's cloth chest"],back:['กลับ','Back'],
 coins:['เหรียญ','coins'],threads:['เศษด้าย','threads'],
 loading:['กำลังเปิดหีบ…','Opening the chest…'],
 boxOpen:['เปิดถึง {d}','Open until {d}'],boxAlways:['เปิดตลอด','Always open'],
 pity:['การันตีของตำนาน','Legendary guarantee'],pityLeft:['อีก {n} ครั้ง','{n} more pulls'],pityLast:['ครั้งหน้าได้ตำนานแน่นอน','Next pull is legendary'],
 pityNote:['ครั้งที่ {at} ที่ยังไม่ได้ตำนาน ได้ตำนานแน่นอน · นับต่อเนื่องข้ามวัน · เริ่มนับใหม่เมื่อได้ตำนาน','Pull {at} without a legendary is always legendary · carries over days · resets on any legendary'],
 rates:['โอกาสได้แต่ละระดับ','Chance per tier'],ratesAll:['ดูโอกาสรายชิ้น','Chance per item'],
 tier_l:['ตำนาน','Legendary'],tier_u:['หายากพิเศษ','Ultra rare'],tier_r:['หายาก','Rare'],tier_c:['ธรรมดา','Common'],
 pull1:['สุ่ม 1 ครั้ง · {p}','Pull 1 · {p}'],pull10:['สุ่ม 10 ครั้ง · {p}','Pull 10 · {p}'],
 pull10no:['ได้หายากขึ้นไปอย่างน้อย 1','At least 1 rare or better'],pull1no:['ราคาต่อครั้ง','Per pull'],
 arm:['แตะอีกครั้ง · จ่าย {p} เหรียญ','Tap again · pay {p} coins'],
 short:['เหรียญไม่พอ · ขาด {n}','Not enough coins · {n} short'],
 capped:['วันนี้สุ่มครบแล้ว · พรุ่งนี้มาใหม่','Daily limit reached · come back tomorrow'],capFew:['วันนี้เหลือสุ่มได้ {n} ครั้ง','{n} pulls left today'],
 capLeft:['วันนี้สุ่มได้อีก {n} ครั้ง (วันละ {cap})','{n} pulls left today ({cap} a day)'],
 exchange:['แลกเศษด้าย','Trade threads'],closedTag:['ปิดอยู่','Closed'],ratesBtn:['ดูโอกาส','Odds'],
 srvNote:['สุ่มที่เซิร์ฟเวอร์ · โอกาสเท่ากันทุกคน · ของที่ได้เป็นของบัญชีนี้ถาวร แลก/โอนให้คนอื่นไม่ได้','Drawn on the server · same odds for everyone · items stay on this account, no trading or gifting'],
 coinOnly:['ใช้เหรียญในเกมเท่านั้น','In-game coins only'],
 /* หน้าอัตรา */
 rTitle:['โอกาสได้ของในหีบ','Chances in this chest'],rItem:['ชิ้น','Item'],rChance:['โอกาส','Chance'],rOwn:['มีแล้ว','Owned'],
 rSum:['รวมทุกชิ้น {p}','All items total {p}'],
 rTen:['สุ่ม 10 ครั้ง: ถ้า 9 ครั้งแรกไม่มีของหายากขึ้นไป ครั้งที่ 10 สุ่มเฉพาะ ตำนาน {l} · หายากพิเศษ {u} · หายาก {r}','Pull 10: if the first 9 have nothing rare or better, the 10th is drawn only from legendary {l} · ultra rare {u} · rare {r}'],
 rDup:['ของซ้ำเปลี่ยนเป็นเศษด้าย: ธรรมดา {c} · หายาก {r} · หายากพิเศษ {u} · ตำนาน {l}','Duplicates become threads: common {c} · rare {r} · ultra rare {u} · legendary {l}'],
 rEx:['แลกเศษด้ายเป็นชิ้นที่ยังไม่มี: ธรรมดา {c} · หายาก {r} · หายากพิเศษ {u} · ตำนาน {l}','Trade threads for items you do not have: common {c} · rare {r} · ultra rare {u} · legendary {l}'],
 rPity:['ได้ตำนานแน่นอนเมื่อสุ่มครบ {at} ครั้งโดยยังไม่ได้ตำนาน','Guaranteed legendary by pull {at} without one'],
 rEff:['รวมการันตีแล้ว โดยเฉลี่ยได้ตำนาน {p} (ประมาณ 1 ชิ้นทุก {n} ครั้ง)','Including the guarantee, legendary averages {p} (about 1 in {n} pulls)'],
 rCap:['สุ่มได้วันละ {cap} ครั้ง (เวลาไทย)','Up to {cap} pulls a day (Thai time)'],
 rPer:['ในแต่ละระดับ ทุกชิ้นมีโอกาสเท่ากัน','Within a tier, every item has the same chance'],
 /* ผล */
 opening:['เปิดหีบ…','Opening…'],skip:['เปิดทั้งหมด','Reveal all'],skipFx:['ข้าม','Skip'],fxBest:['ดีที่สุดในชุดนี้','Best in this set'],
 res_l:['ได้ของตำนาน','Legendary!'],res_u:['ได้ของหายากพิเศษ','Ultra rare!'],res_r:['ได้ของหายาก','Rare find'],res_c:['ได้ของจากหีบ','From the chest'],
 isNew:['ใหม่','New'],dupTo:['ซ้ำ · เศษด้าย +{n}','Dup · +{n} threads'],
 whyP:['การันตีครั้งที่ {at}','Pull-{at} guarantee'],whyT:['การันตีชุด 10','10-pull guarantee'],
 sumNew:['ของใหม่ {n} ชิ้น','{n} new'],sumDup:['ซ้ำ {n} ชิ้น → เศษด้าย +{t}','{n} duplicates → +{t} threads'],
 sumAfter:['เศษด้าย {t} · การันตีตำนานอีก {n} ครั้ง','{t} threads · legendary in {n} pulls'],
 doneBtn:['กลับไปที่หีบ','Back to the chest'],dressBtn:['ไปแต่งตัว','Dress up'],
 /* แลก */
 exTitle:['แลกเศษด้าย','Trade threads'],exHave:['มีเศษด้าย {t}','You have {t} threads'],
 exPick:['เลือกชิ้นที่ยังไม่มี','Pick an item you do not have'],exDo:['แลก · {n} เศษด้าย','Trade · {n} threads'],
 exArm:['แตะอีกครั้ง · ใช้ {n} เศษด้าย','Tap again · use {n} threads'],exShort:['เศษด้ายไม่พอ · ขาด {n}','Not enough · {n} short'],
 exNone:['มีครบทุกชิ้นในหีบแล้ว','You own everything in this chest'],exOk:['แลกได้ {name}','Got {name}'],
 exNote:['เศษด้ายได้จากของซ้ำ · แลกได้เฉพาะชิ้นในหีบนี้ · ไม่ใช้เหรียญ ไม่นับการันตี','Threads come from duplicates · only for items in this chest · no coins, does not affect the guarantee'],
 /* สถานะ/ข้อผิดพลาด */
 why_off:['หีบยังปิดอยู่','The chest is closed'],why_box:['หีบชุดนี้ยังไม่เปิด หรือหมดเวลาแล้ว','This chest is not open right now'],
 why_items:['ยายกำลังจัดของในหีบ','Grandma is still packing the chest'],why_locked:['บัญชีถูกระงับชั่วคราว','This account is on hold'],
 why_migrated:['บัญชีนี้ย้ายไปบัญชีใหม่แล้ว','This account has moved'],why_srv:['ยังเปิดหีบไม่ได้ · เซิร์ฟเวอร์ยังไม่พร้อม','Cannot open yet · server not ready'],
 e_coins:['เหรียญไม่พอ','Not enough coins'],e_cap:['วันนี้สุ่มครบแล้ว','Daily limit reached'],e_threads:['เศษด้ายไม่พอ','Not enough threads'],
 e_owned:['มีชิ้นนี้แล้ว','Already owned'],e_closed:['หีบปิดอยู่','The chest is closed'],e_other:['ทำไม่สำเร็จ ลองใหม่อีกครั้ง','Something went wrong, try again'],
 unsure:['ไม่แน่ใจว่าสุ่มสำเร็จไหม (เน็ตหลุด) · กดตรวจผลได้ ระบบไม่หักเหรียญซ้ำ','Not sure it went through (connection lost) · check again, you will not be charged twice'],
 retry:['ตรวจผลอีกครั้ง','Check again'],reload:['ลองอีกครั้ง','Try again'],
 waitTag:['รอผล','Waiting'],busyBack:['รอผลสุ่มก่อน แล้วค่อยกลับ','Wait for the result, then go back'],
 /* v2: หมวด คลัง ที่มา ล็อก ปลด */
 cat_m:['ลูกแก้ว','Marble'],cat_fx:['เอฟเฟกต์','Effect'],cat_o:['ชุด','Outfit'],cat_d:['ของแต่งบ้าน','Home decor'],cat_arm:['ลายแขน','Arm pattern'],cat_t:['ตราทอยเส้น','Toss-coin stamp'],inv_t:['เข้าคลังตราทอยเส้น','Goes to the toss-coin stamp book'],
 inv_m:['เข้าคลังเกมดีดลูกแก้ว','Goes to the marble-game bag'],inv_v:['เข้าคลังหมู่บ้าน','Goes to the village bag'],
 invIn_t:['เข้าคลังตราทอยเส้นแล้ว','Added to your toss-coin stamp book'],invIn_m:['เข้าคลังเกมดีดลูกแก้วแล้ว','Added to your marble-game bag'],invIn_v:['เข้าคลังหมู่บ้านแล้ว','Added to your village bag'],
 origin:['ได้จากหีบผ้ายาย',"From Grandma's chest"],excl:['เฉพาะหีบ','Chest only'],
 cur_c:['เหรียญ','coins'],cur_t:['เหรียญทอย','toss coins'],origin_t:['ได้จาก {n}','From {n}'],short_t:['เหรียญทอยไม่พอ · ขาด {n}','Not enough toss coins · {n} short'],e_coins_t:['เหรียญทอยไม่พอ','Not enough toss coins'],e_nocoin_t:['เหรียญทอยไม่พอ · รอครบเวลาเปิดใช้ได้ฟรี','Not enough toss coins · wait and it is free'],cur_c2:['เหรียญหลัก','main coins'],cur_m:['เหรียญลูกแก้ว','marble coins'],
 lockT:['รอเปิดใช้ {t}','Ready in {t}'],ready:['ใช้ได้แล้ว','Ready to use'],
 ulBtn:['เปิดใช้เลย · {n} {cur}','Use now · {n} {cur}'],ulArm:['แตะอีกครั้ง · จ่าย {n} {cur}','Tap again · pay {n} {cur}'],
 ulNo:['{p} ของราคาร้าน {sp} · ถามยืนยันก่อนจ่าย','{p} of the shop price {sp} · asks before paying'],ulNoRef:['{p} ของราคาอ้างอิง {sp} · ถามยืนยันก่อนจ่าย','{p} of the reference price {sp} · asks before paying'],
 ulSm:['เปิดใช้ ·','Use ·'],ulSmArm:['แตะอีกครั้ง · จ่าย','Tap again · pay'],
 ulWait:['หรือรอ {w}แล้วเปิดใช้ได้ฟรี · ของซ้ำกลายเป็นเศษด้ายทันที (ไม่มีล็อก)','Or wait {w} and use it for free · duplicates turn into threads right away (no wait)'],
 hr:['{n} ชั่วโมง','{n} hour'],hrs:['{n} ชั่วโมง','{n} hours'],mins:['{n} นาที','{n} min'],
 ulOk:['เปิดใช้ {name} แล้ว','{name} is ready to use'],ulAlready:['ครบเวลาแล้ว · เปิดใช้ได้ฟรี','Time is up · ready for free'],
 e_nocoin_m:['เหรียญลูกแก้วไม่พอ · รอครบเวลาเปิดใช้ได้ฟรี','Not enough marble coins · wait and it is free'],e_nocoin_c:['เหรียญไม่พอ · รอครบเวลาเปิดใช้ได้ฟรี','Not enough coins · wait and it is free'],
 e_noitem:['ไม่พบของชิ้นนี้ในกระเป๋า','This item is not in your bag'],e_unsureU:['ไม่แน่ใจว่าเปิดใช้สำเร็จไหม · แตะอีกครั้งได้ ระบบไม่หักซ้ำ','Not sure it went through · tap again, you will not be charged twice'],
 sumLock:['ของใหม่รอเปิดใช้ {w} · เปิดใช้เลยได้ที่ "ของจากหีบ"','New items are ready in {w} · or use them now in "From the chest"'],
 mineBtn:['ของจากหีบ','From the chest'],mineTitle:['ของจากหีบผ้ายาย',"From Grandma's chest"],mineGo:['ไปที่ของจากหีบ','Go to my chest items'],
 mineNone:['ยังไม่มีของจากหีบ','Nothing from the chest yet'],mineLocked:['รอเปิดใช้ {n} ชิ้น','{n} waiting'],
 mineNote:['ของใหม่จากหีบรอเปิดใช้ {w} หลังได้ · รอครบเวลาเปิดใช้ได้ฟรี · ของที่แลกด้วยเศษด้ายใช้ได้ทันที · ที่มาของทุกชิ้นบันทึกโดยระบบ','New chest items are ready {w} after you get them · waiting is free · items traded for threads are ready right away · every item\'s source is recorded by the server'],
 rLock:['ของใหม่จากหีบรอเปิดใช้ {w} (ฟรี) · เปิดใช้เลยจ่าย {p} ของราคาร้าน: ของเกมดีดลูกแก้วใช้เหรียญลูกแก้ว ของหมู่บ้านใช้เหรียญหลัก · ของเฉพาะหีบใช้ราคาอ้างอิง ธรรมดา {c} · หายาก {r} · หายากพิเศษ {u} · ตำนาน {l}','New chest items are ready in {w} (free) · using one now costs {p} of the shop price: marble-game items in marble coins, village items in main coins · chest-only items use reference prices common {c} · rare {r} · ultra rare {u} · legendary {l}'],
 rPool:['ของในหีบ = ของทุกชิ้นที่ขายในร้าน (ลูกแก้ว เอฟเฟกต์ ชุด ของแต่งบ้าน) + ของเฉพาะหีบ · รวม {n} ชิ้น','The chest holds every shop item (marbles, effects, outfits, home decor) plus chest-only items · {n} items']
};
const lang=()=>G.lang&&G.lang()=='en'?1:0;
const T=(k,p)=>{const d=TX[k];let s=d?(d[lang()]!=null?d[lang()]:d[0]):k;if(p)for(const x in p)s=s.split('{'+x+'}').join(p[x]);return s;};
const nf=n=>Number(n||0).toLocaleString(lang()?'en-US':'th-TH');
const pct=v=>{let s=(Math.round(v*1e4)/100).toFixed(2);if(s.indexOf('.')>=0)s=s.replace(/0+$/,'').replace(/\.$/,'');return s+'%';};   /* 0.02→2% · 0.0416667→4.17% · 0.005→0.5% */
const bpct=(bp,tot)=>pct(bp/(tot||10000));
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const TIERS=['l','u','r','c'];
const TOK=new Set(['l','u','r','c']);
const LAND=window.matchMedia?window.matchMedia('(orientation:landscape) and (max-height:560px)'):{matches:false};
/* ---------- ไอคอนเพิ่ม (เส้นเดียวกับชุดเดิม · ใส่ใน ICONS ด้วยชื่อ gc_ ไม่ทับของเดิม) ---------- */
Object.assign(window.ICONS||{},{
 gc_spool:'<path d="M7 4h10M7 20h10"/><path d="M8 4v16M16 4v16"/><path d="M8 8.5c3 1 5 1 8 0M8 12c3 1 5 1 8 0M8 15.5c3 1 5 1 8 0"/><path d="M16 15.5c2 .6 3.2 2 3.6 4.5"/>',/* เศษด้าย = หลอดด้าย */
 gc_chest:'<path d="M4 11h16v8.5H4z"/><path d="M4 11c0-4 2-6 8-6s8 2 8 6"/><path d="M10.5 11v3h3v-3"/><path d="M4 15h6.5M13.5 15H20"/>',/* หีบไม้ */
 gc_pants:'<path d="M7 4h10l1 16h-4l-2-10-2 10H6z"/><path d="M7 7h10"/>',gc_shoes:'<path d="M4 15c0-3 3-4 5-4l3 1c2 .6 6 1 8 2.4V17H4z"/><path d="M9 11c.5 1.5 1.5 2 3 2"/>',
 gc_hat:'<path d="M3 15c3 2 15 2 18 0"/><path d="M7 14.5c0-5 2-8 5-8s5 3 5 8"/>',gc_sash:'<path d="M6 4l12 16"/><path d="M9 4l12 16M6 4h3M18 20h3"/><path d="M5 9l3 1M8 13l3 1"/>',
 gc_tcoin:'<circle cx="12" cy="12" r="8"/><path d="M8 12h8M12 8v8"/>',gc_hand:'<path d="M5 12l4-6 4 3 3-3 3 6-4 7H9z"/>'});
const SLOT_IC={shirt:'shirt',pants:'gc_pants',shoes:'gc_shoes',acch:'gc_hat',accb:'gc_sash',hair:'kids',item:'gc_hand'};
const CAT_IC={m:'marble',fx:'sparkle',d:'home',arm:'hand',t:'coin'};
const icOf=it=>it&&it.cat&&it.cat!='o'?CAT_IC[it.cat]||'gc_chest':SLOT_IC[it&&it.s]||'shirt';
/* ---------- ภาพลายผ้า: tiles.jpg + chars.json ของหน้าตัวละคร (โดเมนเดียวกัน · โหลดเมื่อเปิดหีบครั้งแรก) ---------- */
const CH=C.gachaChars||'../chars/';
let TILE=null,TILEP=null;
function loadTiles(){if(TILEP)return TILEP;TILEP=fetch(CH+'chars.json',{credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.items){TILE={map:j.items,url:CH+'tiles.jpg'};THt=Math.max(2944,j.tilesH|0,...Object.values(j.items).map(v=>v&&v.tile&&v.tile.length==4?v.tile[1]+v.tile[3]:0));/* ความสูง tiles.jpg จริงจาก chars.json (ชุดตำนานต่อแถวท้าย · ไม่ฝังค่า) */const im=new Image();im.onload=()=>{const h=im.naturalHeight|0;if(h&&h!==THt){THt=h;if(S.el&&S.view!='result'){S.keep=true;render();}}};/* ภาพที่ได้จริงตัดสินสุดท้าย (กันแคชเก่า chars.json/tiles.jpg คนละรุ่น) */im.src=TILE.url;}return TILE;}).catch(()=>null);return TILEP;}
const TW=1024;let THt=2944;   /* 2944 = แผ่นรุ่นก่อนชุดตำนาน (ใช้เมื่อ chars.json ไม่มี tilesH) */
/* ชุดตำนาน "ทุ่งรวงทองยามเย็น": ยังไม่มีลายจริงใน tiles.jpg → วาดผ้าไหมไล่สีเย็น + รวงข้าวเรขาคณิต + ลูกแก้วเรียงแถว (ตามร่างแนวคิด m2chars) */
const DUSK=(window.FAB?FAB.enc:(s=>'url("data:image/svg+xml;utf8,'+encodeURIComponent(s)+'")'))("<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#f4c766'/><stop offset='.55' stop-color='#e0874a'/><stop offset='1' stop-color='#7d3e6e'/></linearGradient></defs><rect width='48' height='48' fill='url(#g)'/><path d='M24 6v18M24 10l-5-4M24 14l-5-4M24 18l-5-4M24 10l5-4M24 14l5-4M24 18l5-4' stroke='#fff1c4' stroke-width='1.6' fill='none' opacity='.85'/><path d='M0 34h48' stroke='#ffe3a0' stroke-width='1' opacity='.7'/><circle cx='8' cy='40' r='3' fill='#9fe0e6' stroke='#fff6d8' stroke-width='.8'/><circle cx='24' cy='40' r='3' fill='#9fe0e6' stroke='#fff6d8' stroke-width='.8'/><circle cx='40' cy='40' r='3' fill='#9fe0e6' stroke='#fff6d8' stroke-width='.8'/><path d='M0 46h48' stroke='#ffe3a0' stroke-width='1' opacity='.7'/></svg>");
/* ---------- รูปจริงของชิ้น (GACHAART · ui/item_art.js + atlas assets/gacha/) — โหลดตอนเปิดหีบครั้งแรก ไม่อยู่ในโหลดแรกของฮับ ----------
   ภาพยังไม่มา/โหลดไม่ได้/แคชเก่าไม่มีไฟล์ = ช่องเดิม (ไอคอนหมวด/ลายผ้า) · มาทีหลัง = G.ART.patch ใส่รูปทับช่องที่มี data-aid ในที่ (ไม่วาดหน้าใหม่) */
const ART_JS=(()=>{try{return new URL('item_art.js',document.currentScript&&document.currentScript.src||location.href).href;}catch(e){return 'ui/item_art.js';}})();
let ARTP=null;
function loadArt(){if(ARTP)return ARTP;
 const js=window.G.ART?Promise.resolve():(G.L&&G.L.script?G.L.script(ART_JS):new Promise((res,rej)=>{const s=document.createElement('script');s.src=ART_JS;s.onload=res;s.onerror=rej;document.head.appendChild(s);}));
 ARTP=js.then(()=>G.ART?G.ART.load():false).catch(()=>false).then(v=>{if(!v)ARTP=null;else if(S.el)G.ART.patch(S.el);return v;});return ARTP;}
const artOk=id=>!!(G.ART&&G.ART.has&&G.ART.has(id));
const aid=it=>it&&typeof it.id=='string'?' data-aid="'+esc(it.id)+'"':'';
const artIn=it=>artOk(it.id)?G.ART.html(it.id):'';
const artCls=it=>artOk(it.id)?' has-art'+(G.ART.full(it.id)?' art-full':''):'';
function swatch(it,big,dim){
 if(it.cat&&it.cat!='o')return '<i class="gsw t'+it.tr+' nt gk'+it.cat+artCls(it)+(dim?' dim':'')+'"'+aid(it)+'>'+ic(icOf(it),big?30:20)+artIn(it)+'</i>';   /* ลูกแก้ว/เอฟเฟกต์/ของแต่งบ้าน: รูปจริง · สำรอง = วงแก้ว/ป้ายไม้ + ไอคอนหมวด */
 let t=TILE&&TILE.map[it.id]&&TILE.map[it.id].tile;let st='';if(t&&(t.length!=4||t[1]+t[3]>THt))t=null;   /* tile เกินแผ่นที่มีจริง (แคชภาพรุ่นเก่า) = ใช้ภาพสำรอง */
 if(t&&t.length==4){const [x,y,w,h]=t;st='background-image:url('+TILE.url+');background-size:'+(TW/w*100).toFixed(2)+'% '+(THt/h*100).toFixed(2)+'%;background-position:'+(x/(TW-w)*100).toFixed(2)+'% '+(y/(THt-h)*100).toFixed(2)+'%';}
 else if(it.tr=='l')st='background-image:'+DUSK+';background-size:'+(big?'40px':'30px');
 return '<i class="gsw t'+it.tr+(t?'':' nt')+(it.tr=='l'?(t?' lg':' dk'):'')+artCls(it)+(dim?' dim':'')+'" style="'+st.replace(/"/g,'&quot;')+'"'+aid(it)+'>'+(t?'':ic(icOf(it),big?30:20))+'<b class="gsl">'+ic(icOf(it),big?14:11)+'</b>'+artIn(it)+'</i>';}   /* ชุดหมวดของ (ถือ/หมวก/รองเท้า) + ชุดที่ยังไม่มีลาย: รูปจริงจาก atlas ทับ · ชุดผ้า (เสื้อ/กางเกง/ผ้า) ใช้ลายผ้าเดิม */
const nameOf=it=>esc(it&&it.n?(it.n[lang()]||it.n[0]):it&&it.id||'');
/* ---------- CSS (ฉีดครั้งเดียว · CSP ฮับอนุญาต style inline) ---------- */
const CSS=`
#gacha{position:absolute;inset:0;z-index:6;pointer-events:auto;color:var(--cream);overflow:hidden;opacity:0;transition:opacity .22s}
#gacha.on{opacity:1}
#gacha .gbg{position:absolute;inset:0;background:radial-gradient(ellipse 120% 60% at 50% 22%,rgba(120,74,40,.92),rgba(40,24,14,.97) 70%),#24150c}
#gacha .gbg:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(92deg,rgba(0,0,0,.07) 0 3px,transparent 3px 13px);opacity:.6}
#gacha .gwrap{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:calc(12px + env(safe-area-inset-top)) 14px calc(20px + env(safe-area-inset-bottom))}
#gacha .gtop{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:60px}
#gacha .gtop .rbw{width:54px}#gacha .gtop .rb{width:46px;height:46px}
#gacha .gttl{flex:1;text-align:center;font-size:19px;font-weight:700;line-height:1.15;text-shadow:0 2px 0 rgba(40,20,10,.85)}
#gacha .gttl small{display:block;font-size:11px;font-weight:600;color:#ecd28a;margin-top:2px}
#gacha .gpills{display:flex;flex-direction:column;gap:5px;align-items:flex-end}
#gacha .gpills .pill{height:27px;font-size:12.5px;padding:0 10px 0 5px}
#gacha .ghero{position:relative;height:148px;margin:4px -4px 0;display:grid;place-items:center}
#gacha .ghero svg{width:236px;height:146px;filter:drop-shadow(0 8px 10px rgba(0,0,0,.45))}
#gacha .ghero .lid{transform-origin:118px 62px;transition:transform .45s cubic-bezier(.3,1.4,.5,1)}
#gacha .ghero.shut .lid{transform:rotate(0)}#gacha .ghero.shut .cloth{display:none}#gacha .ghero:not(.shut) .lid{transform:translateY(-6px) rotate(-7deg)}
#gacha .gcard0{position:relative;margin-top:10px;padding:11px 12px 12px;border-radius:14px;background:linear-gradient(rgba(96,62,36,.9),rgba(58,36,20,.94));border:2px solid rgba(201,162,74,.9);box-shadow:0 3px 0 #24140b,inset 0 1px 0 rgba(255,226,170,.3)}
#gacha .glab{font-size:12px;font-weight:600;color:#ecd28a;display:flex;align-items:center;gap:6px}
#gacha .gpity{display:flex;align-items:center;justify-content:space-between;gap:10px}
#gacha .gpity b{font-size:21px;font-weight:700;color:#ffe7a8;white-space:nowrap}
#gacha .gtrack{position:relative;display:flex;gap:2px;margin-top:9px;height:12px}
#gacha .gtrack i{flex:1;border-radius:2px;background:#2a180c;box-shadow:inset 0 1px 1px rgba(0,0,0,.6)}
#gacha .gtrack i.on{background:linear-gradient(#f6dc94,#cfa248)}
#gacha .gtrack i.last{background:linear-gradient(#f4c766,#e0874a 60%,#7d3e6e);box-shadow:0 0 0 1px #ffe7a8}
#gacha .gnote{font-size:10.5px;line-height:1.4;color:#e0cfa8;margin-top:7px}
#gacha .grates{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:9px}
#gacha .grt{position:relative;border-radius:10px;padding:7px 4px 6px;text-align:center;background:rgba(20,10,5,.35);border:1.5px solid rgba(236,210,138,.35)}
#gacha .grt b{display:block;font-size:19px;font-weight:700;line-height:1.1}
#gacha .grt span{display:block;font-size:10.5px;font-weight:600;margin-top:2px}
#gacha .grt.tl{border-color:#f4c766;background:linear-gradient(rgba(224,135,74,.28),rgba(125,62,110,.3))}#gacha .grt.tl b{color:#ffd98a}
#gacha .grt.tu{border-color:#ecd28a}#gacha .grt.tu b{color:#f6e3a8}
#gacha .grt.tr b{color:#b9cde3}#gacha .grt.tc b{color:#efe2c4}
#gacha .gbar{display:flex;height:7px;border-radius:4px;overflow:hidden;margin-top:9px;box-shadow:0 0 0 1px rgba(0,0,0,.4)}
#gacha .gbar i{display:block}#gacha .gbar .bl{background:#e0874a}#gacha .gbar .bu{background:#ecd28a}#gacha .gbar .br{background:#6f87a3}#gacha .gbar .bc{background:#a58a62}
#gacha .gbtns{margin-top:14px;display:flex;flex-direction:column;gap:12px}
#gacha .gbtns .tk{font-size:17.5px}#gacha .gbtns .tkw.sm .tk{font-size:15px}
#gacha .gbtns .tkw:not(.sm) .tk .no{font-size:10.5px;opacity:.82;letter-spacing:0;bottom:4px}
#gacha .grow{display:flex;justify-content:center;gap:26px;margin-top:14px}
#gacha .gfoot{text-align:center;font-size:11px;line-height:1.45;color:#e0cfa8;margin-top:12px}
#gacha .gfoot b{color:#ffe7a8}
#gacha .gwarn .ic{display:inline-block;vertical-align:-3px}
#gacha .gwarn{margin-top:10px;font-size:12px;line-height:1.45;color:#3a2414;background:#f0e2c2;border-radius:10px;padding:8px 10px;border:1.5px solid #a88a58}
/* ลายผ้าชิ้นของ */
#gacha .gsw{position:relative;display:grid;place-items:center;width:48px;height:48px;border-radius:9px;flex:none;background:#6a4a30 center/cover;border:2px solid #9a7a48;color:#f6ead0;box-shadow:inset 0 0 0 1px rgba(0,0,0,.35)}
#gacha .gsw.nt{background-color:#5a3a24}#gacha .gsw.tl{border-color:#f4c766}#gacha .gsw.tu{border-color:#ecd28a}#gacha .gsw.tr{border-color:#8aa2bd}
/* ลายจริงของชุดตำนาน (lg): กรอบทอง-ม่วง 2 ชั้น + แสงไหมกวาดช้าๆ */
#gacha .gsw.tl.lg{overflow:hidden;box-shadow:0 0 0 1.5px #8a4a9a,0 0 10px rgba(255,214,140,.5),inset 0 0 0 1px rgba(255,240,190,.65)}
#gacha .gsw.tl.lg:before{content:"";position:absolute;top:0;bottom:0;left:-70%;width:50%;background:linear-gradient(100deg,transparent,rgba(255,244,210,.42),transparent);animation:gcSilk 4.6s ease-in-out infinite;pointer-events:none}
#gacha .gsw.tl.lg .gsl{right:1px;bottom:1px}
@keyframes gcSilk{0%,60%{left:-70%}100%{left:140%}}
#gacha .gsw .gsl{position:absolute;right:-5px;bottom:-5px;width:19px;height:19px;border-radius:50%;display:grid;place-items:center;background:#3d2616;border:1.5px solid #c9a24a;color:#ffe7a8}
#gacha .gsw.nt .gsl{display:none}
#gacha .gsw.dk{color:#fff6d8;text-shadow:0 1px 2px rgba(60,20,30,.8)}#gacha .gsw.dk .ic{filter:drop-shadow(0 1px 1px rgba(60,20,30,.9))}
/* รูปจริง (GACHAART): จานครีมอุ่นรองรูป · กรอบสีตามระดับเดิม · เอฟเฟกต์ = ภาพฉากเต็มช่อง · ลูกแก้ว = เต็มวง */
#gacha .gsw.has-art{background:radial-gradient(circle at 50% 38%,#fffaf0,#f1e3c3 58%,#dcc394)!important;color:transparent;overflow:hidden}
#gacha .gsw.has-art>.ic,#gacha .gsw.has-art>.gsl{display:none}
#gacha .gsw .iart{position:absolute;inset:4%;pointer-events:none}
#gacha .gsw.art-full .iart{inset:0;border-radius:inherit}
#gacha .gsw.gkm.has-art{background:#6b5038!important}#gacha .gsw.gkm .iart{inset:0;border-radius:50%}
#gacha .ggrid.one .gf .gsw.has-art{width:86%}#gacha .gf .gog,#gacha .gf .glk{z-index:2}
#gacha .gc.tl .gf .gsw.has-art,#gacha .gc.tu .gf .gsw.has-art{box-shadow:inset 0 0 0 1px rgba(255,255,255,.5),0 2px 6px rgba(90,50,20,.35)}
/* หน้าอัตรา */
#gacha .gsec{margin-top:12px}
#gacha .gsech{display:flex;align-items:center;justify-content:space-between;font-size:13.5px;font-weight:700;padding:0 2px 6px;border-bottom:1.5px dashed rgba(236,210,138,.35)}
#gacha .gsech em{font-style:normal;font-size:13px}
#gacha .gli{display:flex;align-items:center;gap:10px;padding:7px 2px;border-bottom:1px solid rgba(236,210,138,.12)}
#gacha .gli .gsw{width:38px;height:38px}
#gacha .gli .gn{flex:1;min-width:0;font-size:12.5px;line-height:1.25}
#gacha .gli .gn small{display:block;font-size:10.5px;color:#c9b48a}
#gacha .gli .gp{font-size:13px;font-weight:700;color:#ffe7a8;white-space:nowrap}
#gacha .gown{display:inline-flex;align-items:center;gap:3px;font-size:10px;font-weight:600;color:#9fe0e6}
#gacha .gown .ic{stroke-width:3}
#gacha .grule{font-size:11.5px;line-height:1.5;color:#e8d8b8;padding:8px 10px;margin-top:8px;border-radius:10px;background:rgba(20,10,5,.35);border:1px dashed rgba(236,210,138,.35)}
#gacha .grule b{color:#ffe7a8}#gacha .grule .ic{display:inline-block;vertical-align:-3px}
/* ผล */
#gacha .gres{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:stretch;padding:calc(14px + env(safe-area-inset-top)) 12px calc(18px + env(safe-area-inset-bottom));background:rgba(18,10,6,.9)}
#gacha .gres:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .6s;background:radial-gradient(ellipse 80% 55% at 50% 42%,rgba(244,199,102,.42),rgba(224,135,74,.18) 45%,rgba(125,62,110,0) 75%)}
#gacha .gres.glow-l:before{opacity:1}
#gacha .gres.glow-u:before{opacity:.45;background:radial-gradient(ellipse 70% 45% at 50% 42%,rgba(236,210,138,.35),rgba(236,210,138,0) 70%)}
#gacha .grh{position:relative;text-align:center;min-height:58px}
#gacha .grh .h{font-size:23px;font-weight:800;letter-spacing:.3px;text-shadow:0 2px 0 rgba(40,20,10,.9)}
#gacha .grh .h.tl{color:#ffd98a}#gacha .grh .h.tu{color:#f6e3a8}#gacha .grh .h.tr{color:#c9dbef}
#gacha .grh .s{font-size:12px;color:#e0cfa8;margin-top:3px}
#gacha .ggrid{position:relative;display:grid;grid-template-columns:repeat(5,1fr);gap:8px 7px;margin-top:6px}
#gacha .ggrid.one{grid-template-columns:1fr;justify-items:center;margin-top:30px}
#gacha .gc{position:relative;aspect-ratio:66/104;perspective:600px}
#gacha .ggrid.one .gc{width:176px}
#gacha .gci{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .42s cubic-bezier(.3,1.25,.5,1)}
#gacha .gc.up .gci{transform:rotateY(180deg)}
#gacha .gf,#gacha .gb{position:absolute;inset:0;border-radius:10px;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}
#gacha .gb{display:grid;place-items:center;background:radial-gradient(circle at 50% 40%,#9a6a40,#5a361e 70%);border:2px solid #c9a24a;box-shadow:0 3px 0 #24140b,inset 0 0 0 3px rgba(36,20,11,.5)}
#gacha .gb:before{content:"";position:absolute;inset:5px;border:1px dashed rgba(255,226,160,.4);border-radius:6px}
#gacha .gb .ic{color:#ecd28a;opacity:.85}
#gacha .gf{transform:rotateY(180deg);display:flex;flex-direction:column;align-items:center;padding:7px 4px 5px;gap:5px;background:linear-gradient(#f3e6c8,#dfcca2);color:#2e1d12;border:2px solid #a88a58;box-shadow:0 3px 0 #24140b}
#gacha .gf .gsw{width:76%;height:auto;aspect-ratio:1}
#gacha .ggrid.one .gf .gsw{width:70%}
#gacha .gf .gnm{font-size:9.5px;font-weight:600;line-height:1.18;text-align:center;max-height:34px;overflow:hidden}
#gacha .ggrid.one .gf .gnm{font-size:14px;max-height:none}
#gacha .gf .gtg{font-size:8.5px;font-weight:700;padding:1px 5px;border-radius:6px;white-space:nowrap}
#gacha .ggrid.one .gf .gtg{font-size:12px;padding:2px 9px}
#gacha .gf .gtg.nw{background:#a0503a;color:#fff3e0}#gacha .gf .gtg.dp{background:rgba(58,36,20,.15);color:#5a3a22}
#gacha .gf .gtier{position:absolute;left:0;right:0;top:0;height:4px}
#gacha .gf .gwhy{position:absolute;left:3px;right:3px;bottom:-1px;font-size:7.5px;font-weight:700;text-align:center;color:#fff3e0;background:#2f4a66;border-radius:5px 5px 0 0;padding:1px 0}
#gacha .ggrid.one .gf .gwhy{font-size:11px}
#gacha .gc.tc .gtier{background:#a58a62}
#gacha .gc.tr .gf{background:linear-gradient(#e6ecf3,#c4d0de);border-color:#6f87a3}#gacha .gc.tr .gtier{background:#6f87a3}
#gacha .gc.tr.up .gf:after{content:"";position:absolute;inset:-40%;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.75) 50%,transparent 60%);transform:translateX(-60%);animation:gcSheen 1.1s .35s ease-out 1 forwards}
#gacha .gc.tu .gf{background:linear-gradient(#fbf0cf,#ecd28a);border-color:#c9a24a;box-shadow:0 3px 0 #6b4c1a,0 0 12px rgba(255,214,130,.75)}#gacha .gc.tu .gtier{background:#c9a24a}
#gacha .gc.tu.up .gf:after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 18% 20%,#fff 0 1.5px,transparent 2.5px),radial-gradient(circle at 82% 30%,#fff 0 1.5px,transparent 2.5px),radial-gradient(circle at 70% 78%,#fff 0 1.5px,transparent 2.5px),radial-gradient(circle at 25% 70%,#fff 0 1.2px,transparent 2px);animation:gcTw 1.6s .3s ease-in-out infinite alternate}
#gacha .gc.tl .gf{background:linear-gradient(#ffe7a8,#f4c766 40%,#e0874a 78%,#9a4a6a);border-color:#fff3c8;box-shadow:0 3px 0 #5a2a3a,0 0 18px rgba(255,200,120,.95)}#gacha .gc.tl .gtier{background:linear-gradient(90deg,#f4c766,#e0874a,#7d3e6e)}
#gacha .gc.tl .gf .gnm{color:#3a1a14}
#gacha .gc.tl .gray{position:absolute;left:50%;top:50%;width:260%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;opacity:0;pointer-events:none;background:repeating-conic-gradient(rgba(255,226,160,.38) 0 7deg,transparent 7deg 22deg);-webkit-mask:radial-gradient(circle,#000 18%,transparent 62%);mask:radial-gradient(circle,#000 18%,transparent 62%)}
#gacha .gc.tl.up .gray{opacity:1;animation:gcSpin 14s linear infinite}
#gacha .gfly{position:absolute;width:5px;height:5px;border-radius:50%;background:#fff6c8;box-shadow:0 0 8px 3px rgba(255,220,120,.85);opacity:0;pointer-events:none}
#gacha .gc.tl.up .gfly{animation:gcFly 3.2s ease-in-out infinite}
@keyframes gcSheen{to{transform:translateX(60%)}}
@keyframes gcTw{from{opacity:.25}to{opacity:1}}
@keyframes gcSpin{to{transform:translate(-50%,-50%) rotate(360deg)}}
@keyframes gcFly{0%{opacity:0;transform:translate(0,0)}25%{opacity:1}100%{opacity:0;transform:translate(var(--fx),var(--fy))}}
#gacha .gsum{position:relative;text-align:center;font-size:12.5px;line-height:1.5;margin-top:14px;color:#efe2c4;opacity:0;transition:opacity .3s}
#gacha .gsum b{color:#ffe7a8}#gacha .gsum.on{opacity:1}
#gacha .gmid{position:relative;margin:auto 0}
#gacha .gresb{position:relative;margin-top:14px;display:flex;flex-direction:column;gap:12px;align-items:stretch;opacity:0;transition:opacity .3s;pointer-events:none}
#gacha .gresb.on{opacity:1;pointer-events:auto}
#gacha .gskip{position:absolute;right:12px;bottom:calc(22px + env(safe-area-inset-bottom));z-index:3;width:176px}
/* แลก */
#gacha .gexg{display:grid;grid-template-columns:repeat(4,1fr);gap:10px 8px;margin-top:8px}
#gacha .gex{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:7px 3px 6px;border-radius:11px;background:linear-gradient(#6a4428,#472b18);border:2px solid #9a7a48;box-shadow:0 3px 0 #24140b;cursor:pointer}
#gacha .gex .gsw{width:50px;height:50px}
#gacha .gex .gn2{font-size:9.5px;line-height:1.2;text-align:center;font-weight:600;height:23px;overflow:hidden}
#gacha .gex .gc2{display:inline-flex;align-items:center;gap:2px;font-size:11px;font-weight:700;color:#ffe7a8}
#gacha .gex.own{opacity:.62;filter:saturate(.45);cursor:default}
#gacha .gex.sel{background:linear-gradient(#f4e6c6,#e0cda2);color:#2e1d12;border-color:#fff3c8;box-shadow:0 3px 0 #6b4c1a,0 0 12px rgba(255,214,130,.7)}
#gacha .gex.sel .gc2{color:#6b3a1e}
#gacha .gex.sel:after{content:"";position:absolute;left:8px;right:8px;bottom:-9px;height:6px;background:var(--teenjok);background-size:8px;border:1px solid #3a2414;border-top:0;border-radius:0 0 2px 2px}
#gacha .gex .gem{right:-6px;top:-6px;width:19px;height:19px}
#gacha .gexbar{position:sticky;bottom:0;margin:14px -14px 0;padding:12px 14px calc(6px + env(safe-area-inset-bottom));background:linear-gradient(rgba(36,21,12,0),rgba(36,21,12,.96) 26%)}
/* v2: หมวดของ · ที่มา · ล็อก · ปลด · ของจากหีบ */
#gacha .gsw.gkm{border-radius:50%;background:radial-gradient(circle at 35% 30%,#e8fbff,#9fd8e4 45%,#4f8fa6 100%);color:#16384a;border-color:#ecd28a}
#gacha .gsw.gkfx{background:radial-gradient(circle at 50% 45%,#fff3c8,#e8b65a 60%,#9a5a2a);color:#4a2410}
#gacha .gsw.gkd{background:linear-gradient(#9a6a40,#6a4428);color:#fff1d0}
#gacha .gsw.gkarm{background:linear-gradient(#e9dcc0,#c9b48a);color:#3a2414}
#gacha .gsw.tu.gkm,#gacha .gsw.tu.gkfx,#gacha .gsw.tu.gkd{box-shadow:0 0 0 1px #fff3c8,0 0 8px rgba(255,214,130,.6)}
#gacha .gsw.dim{filter:grayscale(.75) brightness(.72)}
#gacha .gtags{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;align-items:center}
#gacha .gtag{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 8px;border-radius:7px;font-size:11px;font-weight:700;white-space:nowrap;border:1.5px solid rgba(236,210,138,.55);background:rgba(36,20,11,.55);color:#f6e7c4}
#gacha .gtag .ic{flex:none}
#gacha .gtag.og{background:#8e4a66;border-color:#f0b8cc;color:#fff2f6}
#gacha .gtag.tl{border-color:#f4c766;color:#ffd98a}#gacha .gtag.tu{border-color:#ecd28a;color:#f6e3a8}#gacha .gtag.tr{border-color:#8aa2bd;color:#c9dbef}
#gacha .gtag.lk{background:#1d2a36;border:1.5px dashed #9fb8cf;color:#e3eef8;font-variant-numeric:tabular-nums}
#gacha .gtag.rd{background:#3d5a2a;border-color:#a9d48a;color:#eaf8dc}
#gacha .gtag.xs{height:18px;padding:0 6px;font-size:9.5px;border-radius:6px}
#gacha .gnote2{font-size:11.5px;line-height:1.45;color:#e0cfa8;text-align:center;margin-top:8px}
#gacha .gnote2 .ic{display:inline-block;vertical-align:-2px}
#gacha .ggrid:not(.one) .gf .gsw{width:64%;margin-top:6px}
#gacha .gdet{margin-top:12px;display:flex;flex-direction:column;align-items:center;gap:7px}
#gacha .gdet .gdn{font-size:17px;font-weight:800;color:#fff1d0;text-align:center}
#gacha .gf .gog{position:absolute;left:3px;top:6px;width:15px;height:15px;border-radius:4px;display:grid;place-items:center;background:#8e4a66;color:#fff2f6;border:1px solid #f0b8cc}
#gacha .ggrid.one .gf .gog{width:22px;height:22px;left:6px;top:9px}
#gacha .gf .glk{position:absolute;right:3px;top:6px;width:15px;height:15px;border-radius:50%;display:grid;place-items:center;background:#1d2a36;color:#e3eef8;border:1px dashed #9fb8cf}
#gacha .ggrid.one .gf .glk{display:none}
#gacha .gbadge{position:absolute;right:-4px;top:-4px;min-width:19px;height:19px;padding:0 4px;border-radius:10px;background:#a0503a;color:#fff3e0;font-size:11px;font-weight:700;font-style:normal;display:grid;place-items:center;border:1.5px solid #ffe7a8;line-height:1}
#gacha .gml{display:flex;align-items:center;gap:10px;padding:10px 2px;border-bottom:1.5px dashed rgba(236,210,138,.25)}
#gacha .gml .gsw{width:46px;height:46px}
#gacha .gml .gmn{flex:1;min-width:0}
#gacha .gml .gmn b{display:block;font-size:14px;line-height:1.25;color:#fff1d0;margin-bottom:4px}
#gacha .gml .gmn .gtags{justify-content:flex-start}
#gacha .gml .gmn small{display:block;font-size:10.5px;color:#c9b48a;margin-top:4px}
#gacha .gul{flex:none;display:inline-flex;align-items:center;gap:5px;height:40px;padding:0 12px;border-radius:12px;font-size:13.5px;font-weight:800;white-space:nowrap;cursor:pointer;color:#3a2414;
 background:linear-gradient(#ffe9a8,#e8c065);border:2px solid #fff3c8;box-shadow:0 3px 0 #6b4c1a,inset 0 1px 0 rgba(255,255,255,.6)}
#gacha .gul .ic{color:#3a2414}
#gacha .gul.arm{background:linear-gradient(#fff6d8,#f4d98a);box-shadow:0 3px 0 #6b4c1a,0 0 0 3px rgba(255,231,168,.55),0 0 14px rgba(255,214,130,.8)}
#gacha .gul.wait{filter:saturate(.2);opacity:.7;border-style:dashed;cursor:default}
#gacha .gul.press{transform:translateY(3px);box-shadow:0 0 0 #6b4c1a}
#gacha .gres{overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch}
#gacha .tkw.ul .tk{font-size:17px}#gacha .tkw.ul .tk .no{font-size:9px;opacity:.75;letter-spacing:0;bottom:4px}
@media (max-width:380px){#gacha .tkw.ul .tk{font-size:15px}#gacha .tkw.ul .tk .stub{flex-basis:48px}}
@media (max-height:700px){#gacha .ggrid.one{margin-top:6px}#gacha .ggrid.one .gc{width:124px}#gacha .grh{min-height:46px}#gacha .grh .h{font-size:20px}#gacha .gdet{margin-top:8px;gap:5px}#gacha .gresb{margin-top:8px;gap:8px}}
#gacha .gmhd{display:flex;gap:8px;align-items:center;justify-content:space-between;font-size:12.5px;color:#ecd28a;font-weight:600;margin-top:6px}
@media (prefers-reduced-motion:reduce){#gacha .gc.tl.up .gray,#gacha .gc.tl.up .gfly,#gacha .gc.tu.up .gf:after,#gacha .gsw.tl.lg:before{animation:none}#gacha .gsw.tl.lg:before{display:none}#gacha .gci{transition-duration:.01s}}
@media (orientation:landscape) and (max-height:560px){#gacha .gcols{display:grid;grid-template-columns:1fr 1fr;gap:0 16px;align-items:start}#gacha .ghero{height:96px}#gacha .ghero svg{width:156px;height:96px}#gacha .gtop{min-height:50px}#gacha .gcolB>.gcard0:first-child{margin-top:4px}
 #gacha .gbtns{margin-top:10px;gap:10px}#gacha .gcolA .grow{margin-top:10px}#gacha .gwrap{padding-bottom:calc(10px + env(safe-area-inset-bottom))}}
@media (min-width:700px) and (orientation:portrait),(min-width:700px) and (min-height:561px){#gacha .gwrap{left:50%;width:520px;margin-left:-260px}#gacha .gres{left:50%;width:560px;margin-left:-280px}}
`;
const FXCSS=`
/* ---------- เอฟเฟกต์เปิดหีบ (LEGEND528 · เจ้าของ 9 ธ.ค.) — ไล่ระดับ c < r < u < l · ระดับจากผลเซิร์ฟเวอร์เท่านั้น · transform/opacity ล้วน (ไม่มี canvas/WebGL) ---------- */
#gacha .ghero:before{content:"";position:absolute;left:50%;top:54%;width:300px;height:210px;margin:-105px 0 0 -150px;border-radius:50%;pointer-events:none;opacity:0;background:radial-gradient(closest-side,rgba(255,214,152,.55),rgba(255,180,100,.16) 60%,rgba(255,160,80,0))}
#gacha .ghero svg{position:relative}
#gacha .ghero.wait:before{animation:gcPulse 1s ease-in-out infinite}
#gacha .ghero.wait svg{--a:1.6px;--r:1.3deg;animation:gcRattle .42s ease-in-out infinite}
@keyframes gcPulse{0%,100%{opacity:.4;transform:scale(.92)}50%{opacity:1;transform:scale(1.04)}}
@keyframes gcRattle{0%,100%{transform:translate(0,0) rotate(0)}22%{transform:translate(calc(var(--a) * -1),calc(var(--a) * -.45)) rotate(calc(var(--r) * -1))}48%{transform:translate(var(--a),0) rotate(var(--r))}74%{transform:translate(calc(var(--a) * -.55),calc(var(--a) * -.6)) rotate(calc(var(--r) * -.5))}}
@keyframes gcBump{0%{transform:translateY(0) scale(1)}35%{transform:translateY(-10px) scale(1.04,.97)}70%{transform:translateY(2px) scale(.99,1.02)}100%{transform:none}}
@keyframes gcFlash{0%{opacity:0;transform:scale(.55)}18%{opacity:1}100%{opacity:0;transform:scale(1.35)}}
@keyframes gcSpk{0%{opacity:0;transform:translate(0,0) scale(.3)}14%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(1)}}
@keyframes gcRot{to{transform:rotate(360deg)}}
@keyframes gcSlit{from{opacity:.35}to{opacity:.95}}
#gacha .gfxon .grh{min-height:34px}
#gacha .gfx{--tc:255,206,140;position:relative;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:300px}
#gacha .gfx.col.kc{--tc:248,236,210}#gacha .gfx.col.kr{--tc:152,192,246}#gacha .gfx.col.ku{--tc:255,214,120}#gacha .gfx.col.kl{--tc:255,204,112}
#gacha .gfxst{position:relative;width:300px;height:250px;display:grid;place-items:center}
#gacha .gfxst>i{position:absolute;pointer-events:none;display:block}
#gacha .gfxg0,#gacha .gfxg1{left:50%;top:54%;width:340px;height:300px;margin:-150px 0 0 -170px;border-radius:50%;opacity:0;transform:scale(.7);transition:opacity .45s,transform .5s cubic-bezier(.3,1.3,.5,1)}
#gacha .gfxg0{background:radial-gradient(closest-side,rgba(255,206,140,.5),rgba(255,170,90,.15) 60%,rgba(255,160,80,0))}
#gacha .gfx.go .gfxg0{opacity:1;transform:scale(1);animation:gcPulse .9s ease-in-out infinite}
#gacha .gfx.col .gfxg0{opacity:0;animation:none}
#gacha .gfxg1{background:radial-gradient(closest-side,rgba(var(--tc),.55),rgba(var(--tc),.16) 60%,rgba(var(--tc),0))}
#gacha .gfx.kl .gfxg1{background:radial-gradient(closest-side,rgba(255,244,200,.92),rgba(244,199,102,.6) 28%,rgba(224,135,74,.36) 48%,rgba(152,80,170,.3) 68%,rgba(125,62,110,0))}
#gacha .gfx.col .gfxg1{opacity:.85;transform:scale(.95)}
#gacha .gfx.col.ku .gfxg1{opacity:1;transform:scale(1.06)}#gacha .gfx.col.kl .gfxg1{opacity:1;transform:scale(1.1)}
#gacha .gfx.hush .gfxg1{opacity:.22;transform:scale(.78);transition-duration:.35s}
#gacha .gfx.burst .gfxg1{opacity:1;transform:scale(1.12)}#gacha .gfx.ku.burst .gfxg1{transform:scale(1.28)}#gacha .gfx.kl.burst .gfxg1{transform:scale(1.5)}
#gacha .gfxbox{position:relative;width:236px;height:146px;filter:drop-shadow(0 8px 10px rgba(0,0,0,.45))}
#gacha .gfxbox svg{display:block;width:236px;height:146px}
#gacha .gfxbox .cloth{opacity:0;transition:opacity .3s}#gacha .gfx.pop .gfxbox .cloth{opacity:1}
#gacha .gfxbox .lid{transform-origin:118px 62px;transition:transform .42s cubic-bezier(.3,1.5,.5,1)}
#gacha .gfx.pop .gfxbox .lid{transform:translateY(-14px) rotate(-15deg)}
#gacha .gfx.kc{--a:1.4px;--r:1deg}#gacha .gfx.kr{--a:2.4px;--r:1.8deg}#gacha .gfx.ku{--a:3.4px;--r:2.6deg}#gacha .gfx.kl{--a:4.2px;--r:3.2deg}
#gacha .gfx.go .gfxbox{animation:gcRattle .36s ease-in-out infinite}
#gacha .gfx.go.kr .gfxbox{animation-duration:.3s}#gacha .gfx.go.ku .gfxbox{animation-duration:.25s}#gacha .gfx.go.kl .gfxbox{animation-duration:.22s}
#gacha .gfx.go.col.ku .gfxbox{--a:4.4px;--r:3.4deg}#gacha .gfx.go.col.kl .gfxbox{--a:6px;--r:4.4deg}
#gacha .gfx.still .gfxbox{animation:none}
#gacha .gfx.still.hush .gfxbox{--a:.7px;--r:.35deg;animation:gcRattle .14s linear infinite}
#gacha .gfx.still.burst .gfxbox{animation:gcBump .55s ease-out 1}
#gacha .gfxslit{position:absolute;left:12%;right:12%;top:36%;height:12px;border-radius:50%;pointer-events:none;opacity:0;background:radial-gradient(closest-side,rgba(255,250,232,.95),rgba(var(--tc),.75) 45%,rgba(var(--tc),0))}
#gacha .gfx.go .gfxslit{animation:gcSlit .45s ease-in-out infinite alternate}
#gacha .gfx.hush .gfxslit{animation:none;opacity:1}#gacha .gfx.pop .gfxslit{animation:none;opacity:0;transition:opacity .3s}
#gacha .gfxray{left:50%;top:50%;width:540px;height:540px;margin:-270px 0 0 -270px;opacity:0;transform:scale(.25);transition:opacity .45s,transform .8s cubic-bezier(.2,.9,.3,1);-webkit-mask:radial-gradient(circle,#000 10%,transparent 64%);mask:radial-gradient(circle,#000 10%,transparent 64%)}
#gacha .gfxray:before{content:"";position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(rgba(255,230,160,.34) 0 6deg,transparent 6deg 20deg);animation:gcRot 16s linear infinite}
#gacha .gfx.kl .gfxray:before{background:repeating-conic-gradient(rgba(255,228,152,.5) 0 5deg,transparent 5deg 14deg,rgba(200,140,232,.42) 14deg 19deg,transparent 19deg 28deg);animation-duration:11s}
#gacha .gfx.burst .gfxray{opacity:.75;transform:scale(.85)}#gacha .gfx.kl.burst .gfxray{opacity:1;transform:scale(1.08)}
#gacha .gfxfl{left:50%;top:50%;width:320px;height:320px;margin:-160px 0 0 -160px;border-radius:50%;opacity:0;background:radial-gradient(closest-side,rgba(255,251,238,.95),rgba(var(--tc),.5) 42%,rgba(var(--tc),0))}
#gacha .gfx.kc .gfxfl{width:200px;height:200px;margin:-100px 0 0 -100px}
#gacha .gfx.burst .gfxfl{animation:gcFlash .6s ease-out 1 forwards}#gacha .gfx.kl.burst .gfxfl{animation-duration:.9s}
#gacha .gfxs{left:50%;top:46%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;opacity:0;background:#fff6d0;box-shadow:0 0 8px 3px rgba(var(--tc),.85)}
#gacha .gfxs.pu{background:#f6e2ff;box-shadow:0 0 8px 3px rgba(196,128,236,.85)}
#gacha .gfx.burst .gfxs{animation:gcSpk 1.15s cubic-bezier(.2,.8,.3,1) 1 forwards}
#gacha .gfx.kl.pop .gfxs{animation:gcSpk 1.15s cubic-bezier(.2,.8,.3,1) 1 forwards,gcTw .5s 1.2s ease-in-out infinite alternate}
#gacha .gfxf{width:5px;height:5px;border-radius:50%;opacity:0;background:#f2f09a;box-shadow:0 0 7px 3px rgba(226,240,140,.7)}
#gacha .gfx.pop .gfxf{animation:gcFly 3.2s ease-in-out infinite}
#gacha .gfxlab{position:relative;margin-top:16px;min-height:52px;text-align:center;font-size:22px;font-weight:800;letter-spacing:.3px;color:rgb(var(--tc));text-shadow:0 2px 0 rgba(40,20,10,.9);opacity:0;transform:translateY(8px) scale(.9);transition:opacity .35s,transform .4s cubic-bezier(.3,1.5,.5,1)}
#gacha .gfxlab small{display:block;font-size:12px;font-weight:600;color:#e0cfa8;letter-spacing:0;margin-bottom:2px}
#gacha .gfx.kl .gfxlab{color:#ffd98a;text-shadow:0 2px 0 rgba(40,20,10,.9),0 0 14px rgba(196,120,220,.75)}
#gacha .gfx.lab .gfxlab{opacity:1;transform:none}
@media (max-height:620px){#gacha .gfx{min-height:0}#gacha .gfxst{transform:scale(.78);margin:-22px 0}}
@media (prefers-reduced-motion:reduce){#gacha .ghero.wait svg,#gacha .gfx .gfxbox,#gacha .gfx.still.hush .gfxbox,#gacha .gfx.still.burst .gfxbox{animation:none}
 #gacha .ghero.wait:before{animation:none;opacity:.8}#gacha .gfx.go .gfxg0{animation:none}#gacha .gfx.go .gfxslit{animation:none;opacity:.6}
 #gacha .gfxray,#gacha .gfxs,#gacha .gfxf,#gacha .gfxfl{display:none}#gacha .gfxbox .lid,#gacha .gfxlab{transition:opacity .3s}#gacha .gfxlab{transform:none}#gacha .gfxg0,#gacha .gfxg1{transition:opacity .45s}}
`;
function injectCss(){if(document.getElementById('gachaCss'))return;const s=document.createElement('style');s.id='gachaCss';s.textContent=CSS+FXCSS;document.head.appendChild(s);}
/* ---------- หีบไม้ (SVG วาดเอง) ---------- */
function chestSvg(){return '<svg viewBox="0 0 236 146" aria-hidden="true"><defs><linearGradient id="gcW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8774a"/><stop offset="1" stop-color="#5e3a20"/></linearGradient><radialGradient id="gcIn" cx=".5" cy=".9" r=".7"><stop offset="0" stop-color="#ffe2a0"/><stop offset="1" stop-color="#ffbf70" stop-opacity="0"/></radialGradient>'+
 '<pattern id="gcMud" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#36496a"/><path d="M7 1L13 7L7 13L1 7Z" fill="#e9dcc0" opacity=".9"/><path d="M7 4L10 7L7 10L4 7Z" fill="#8a3c35"/></pattern></defs>'+
 '<ellipse cx="118" cy="138" rx="96" ry="7" fill="rgba(0,0,0,.35)"/>'+
 '<rect x="30" y="62" width="176" height="72" rx="6" fill="url(#gcW)" stroke="#2e1a0c" stroke-width="2.5"/>'+
 '<path d="M30 84h176M30 108h176" stroke="#3d2616" stroke-width="1.5" opacity=".55"/>'+
 '<rect x="30" y="62" width="176" height="10" fill="#3d2616" opacity=".35"/>'+
 '<path class="cloth" d="M44 66 q30 26 74 8 q44 -16 74 6 v12 q-34 -16 -74 2 q-44 18 -74 -10z" fill="url(#gcMud)" stroke="#2e1a0c" stroke-width="1.5"/>'+
 '<rect x="26" y="58" width="16" height="16" rx="3" fill="#c9a24a" stroke="#6b4c1a" stroke-width="1.5"/><rect x="194" y="58" width="16" height="16" rx="3" fill="#c9a24a" stroke="#6b4c1a" stroke-width="1.5"/>'+
 '<rect x="26" y="120" width="16" height="16" rx="3" fill="#c9a24a" stroke="#6b4c1a" stroke-width="1.5"/><rect x="194" y="120" width="16" height="16" rx="3" fill="#c9a24a" stroke="#6b4c1a" stroke-width="1.5"/>'+
 '<rect x="106" y="70" width="24" height="26" rx="4" fill="#e8cf8a" stroke="#6b4c1a" stroke-width="1.8"/><circle cx="118" cy="80" r="3.2" fill="#3d2616"/><path d="M118 82v8" stroke="#3d2616" stroke-width="2.4" stroke-linecap="round"/>'+
 '<g class="lid"><ellipse cx="118" cy="62" rx="80" ry="10" fill="url(#gcIn)" opacity=".8"/><path d="M30 62 q0 -40 88 -42 q88 2 88 42z" fill="url(#gcW)" stroke="#2e1a0c" stroke-width="2.5"/>'+
 '<path d="M60 30 q58 -18 116 0" stroke="#3d2616" stroke-width="1.5" fill="none" opacity=".55"/><path d="M30 62 h176" stroke="#c9a24a" stroke-width="4"/>'+
 '<rect x="108" y="46" width="20" height="14" rx="3" fill="#c9a24a" stroke="#6b4c1a" stroke-width="1.5"/></g></svg>';}
/* ---------- สถานะ ---------- */
const S={el:null,info:null,view:'load',busy:false,arm:null,pend:null,res:null,exSel:null,why:null,unsure:false,timers:[],srv:null,upend:{},ubusy:null,tick:0};
const $=sel=>S.el&&S.el.querySelector(sel);
function rid(){const a=new Uint8Array(12);(window.crypto||{}).getRandomValues?crypto.getRandomValues(a):a.forEach((_,i)=>{a[i]=Math.random()*256|0;});return 'h'+Array.from(a,b=>('0'+b.toString(36)).slice(-2)).join('');}
function codeOf(e){const m=String((e&&(e.message||e.code))||e||'');const k=m.replace(/^.*?:\s*/,'').trim();return k||'error';}
const CERTAIN=new Set(['coins','day-cap','off','box-closed','no-box','locked','migrated','threads','owned','not-in-box','rid-op','bad-rid','bad-op','bad-box','bad-item','not-deployed','offline','no-coins','no-item','not-locked']);
function whyText(w){return T(w=='off'?'why_off':w=='box-off'||w=='box-time'||w=='no-box'?'why_box':w=='box-items'?'why_items':w=='locked'?'why_locked':w=='migrated'?'why_migrated':'why_srv');}
function errText(c){return T(c=='coins'?(S.info&&S.info.box&&S.info.box.cur=='t'?'e_coins_t':'e_coins'):c=='day-cap'?'e_cap':c=='threads'?'e_threads':c=='owned'?'e_owned':c=='off'||c=='box-closed'||c=='no-box'?'e_closed':c=='not-deployed'||c=='offline'?'why_srv':c=='locked'?'why_locked':c=='migrated'?'why_migrated':c=='no-item'?'e_noitem':'e_other');}
function clearTimers(){S.timers.forEach(clearTimeout);S.timers=[];}
const later=(f,ms)=>{const t=setTimeout(f,ms);S.timers.push(t);return t;};
const sfx=k=>{try{G.A&&G.A.sfx(k);}catch(e){}};
const buzz=n=>{try{G.A&&G.A.buzz(n);}catch(e){}};
function setCoins(n){if(typeof n=='number'&&isFinite(n)&&n>=0&&G.acct){G.acct.coins=Math.floor(n);try{G.HUD&&G.HUD.coins();}catch(e){}}}
/* เหรียญลูกแก้ว (เงิน 2 ชั้น): เก็บใน G.acct.mc.m ให้ HUD สองสกุล (H2-U) อ่าน · ไม่มี HUD สองสกุล = ไม่ทำอะไรเพิ่ม */
function setMc(n){if(typeof n=='number'&&isFinite(n)&&n>=0&&G.acct&&S.info&&S.info.money){G.acct.mc=Object.assign({},G.acct.mc||{},{m:Math.floor(n)});try{G.HUD&&G.HUD.mc&&G.HUD.mc();}catch(e){}try{G.HUD&&G.HUD.coins();}catch(e){}}}
/* เวลาเซิร์ฟเวอร์ (CONTRACT §17.1 ข้อ 2): now จากคำตอบล่าสุด + เวลาที่ผ่านไปในเครื่อง (performance.now) — ใช้แสดงนับถอยหลังเท่านั้น เซิร์ฟเวอร์ตัดสินเอง */
function stamp(r){if(r&&typeof r.now=='number'&&isFinite(r.now)&&!(S.srv&&r.now<nowS())){S.srv={now:r.now,pt:performance.now()};try{H2U()&&G.H2UI.sync(r.now);}catch(e){}}}   /* ไม่ถอยหลัง (คำตอบที่มาช้ากว่า) */
/* ตัวช่วยร่วม H2-U (ui/farm_ui.js · G.H2UI) ถ้าฮับโหลดไว้แล้ว: ป้ายที่มาแบบเดียวกับคลัง/ร้าน + นาฬิกาเซิร์ฟเวอร์ร่วม · ไม่มี = ป้ายของไฟล์นี้ (หน้าตาเดียวกับต้นแบบ h2_gres/h2_inv) */
const H2U=()=>!!(G.H2UI&&typeof G.H2UI.origin=='function'&&typeof G.H2UI.sync=='function');
const nowS=()=>S.srv?S.srv.now+(performance.now()-S.srv.pt):0;
function hms(ms){let x=Math.max(0,Math.ceil(ms/1000));const h=Math.floor(x/3600),m=Math.floor(x%3600/60);x%=60;return [h,m,x].map(v=>('0'+v).slice(-2)).join(':');}
const curName=c=>c=='m'?T('cur_m'):c=='t'?T('cur_t'):T(S.info&&S.info.money?'cur_c2':'cur_c');
const curIc=c=>c=='m'?'marble':c=='t'?'gc_tcoin':'coin';
const tOn=()=>!!(S.info&&S.info.box&&S.info.box.cur=='t');   /* ตู้ทอยเส้นจ่ายด้วยเหรียญทอย (info.tc) ไม่ใช่เหรียญหลัก */
const balOf=i=>tOn()?(typeof i.tc=='number'?i.tc:0):i.coins;
const waitTxt=()=>{const m=S.info&&S.info.lock?S.info.lock.min:0;return m>=60&&m%60==0?T(m==60?'hr':'hrs',{n:nf(m/60)}):T('mins',{n:nf(m)});};
const locked=x=>!!x&&typeof x.ua=='number'&&x.ua>nowS();
/* ข้อมูลของชิ้นหนึ่ง: คลังในหีบ (info.items) + ของจากหีบ (info.mine · ค่าปลดล่าสุด) + ผลสุ่ม */
const itemOf=id=>(S.info&&S.info.items||[]).find(z=>z.id==id)||(S.info&&S.info.mine||[]).find(z=>z.id==id)||null;
const mineOf=id=>(S.info&&S.info.mine||[]).find(z=>z.id==id)||null;
/* ---------- เรียกเซิร์ฟเวอร์ ---------- */
function call(data){return G.acct&&G.acct.call?G.acct.call('gacha',data):Promise.reject(new Error('offline'));}
function loadInfo(){const box=S.pick||(S.info&&S.info.box&&S.info.box.id);S.pick=null;   /* S.pick = ตู้ที่เลือกจากแผ่นเลือกตู้ (ใช้ครั้งเดียว) */
 return call(box?{op:'info',box}:{op:'info'}).then(r=>{if(!r||typeof r!='object'||!r.rates)throw new Error('bad');S.info=r;stamp(r);S.why=r.open?null:r.why;setCoins(r.coins);setMc(r.mc);syncRes();return r;});}
function syncRes(){const r=S.res;if(!r||!S.info)return;for(const x of r.got){const m=mineOf(x.id);if(m&&x.new){x.ua=m.ua;x.uc=m.uc;x.cu=m.cu;}}}   /* ค่าปลด/ล็อกล่าสุดจากเซิร์ฟเวอร์ (ราคาร้านอาจเปลี่ยน) */
/* ---------- หน้าหลัก ---------- */
function topBar(sub,act){const i=S.info,lk=S.busy&&!act;   /* [ตรวจ H1 ก5] รอผลอยู่ = ปุ่มกลับรอ (ไม่มี data-act) */
 return '<div class="gtop">'+(lk?rb('back',T('back'),'wait','',T('waitTag'),''):rb('back',T('back'),'','','',act||'gc-close'))+
 '<div class="gttl">'+(sub||(i&&i.box&&i.box.kind&&i.box.n?esc(i.box.n[lang()?'en':'th']||i.box.n.th):T('title')))+(i&&i.box&&!sub&&!i.box.kind?'<small>'+esc(i.box.n&&(i.box.n[lang()?'en':'th']||i.box.n.th)||'')+'</small>':'')+'</div>'+
 '<div class="gpills">'+(i&&i.box&&i.box.cur=='t'?'<span class="pill" title="'+T('cur_t')+'">'+ic('gc_tcoin',17)+'<span>'+nf(i.tc)+'</span></span>':'')+'<span class="pill" title="'+curName('c')+'">'+ic('coin',17)+'<span>'+(i?nf(i.coins):'–')+'</span></span>'+
 (i&&i.money?'<span class="pill" title="'+T('cur_m')+'">'+ic('marble',17)+'<span>'+nf(i.mc)+'</span></span>':'')+
 '<span class="pill" title="'+T('threads')+'">'+ic('gc_spool',17)+'<span>'+(i?nf(i.threads):'–')+'</span></span></div></div>';}
function vMain(){const i=S.info;if(!i)return vLoad();
 const R=i.rates,tot=i.bp||10000,left=i.pity.left,at=i.pity.at,n=i.pity.n,open=i.open;
 const cap=i.day,arm=S.arm&&S.arm.until>Date.now()?S.arm.k:0;
 const track=Array.from({length:at>60?60:at},(_,k)=>{const f=at>60?Math.round((k+1)*at/60):k+1;return '<i class="'+(f<=n?'on':'')+(k==(at>60?59:at-1)?' last':'')+'"></i>';}).join('');
 const btn=k=>{const p=k==10?i.price10:i.price,need=p-balOf(i),label=k==10?'pull10':'pull1';
  if(!open)return tk(T(label,{p:nf(p)}),'gc_chest',(k==10?'':'sec ')+'lock',T(k==10?'pull10no':'pull1no'),'');
  if(S.busy||S.unsure)return tk(T(label,{p:nf(p)}),'gc_chest',(k==10?'':'sec ')+'wait'+(k==10?'':' sm'),T(k==10?'pull10no':'pull1no'),'');   /* ไม่แน่ใจ: สุ่มใหม่ไม่ได้จนตรวจผลเสร็จ (ตั๋วทองใบเดียว = ตรวจผล) */
  if(cap.left<k)return tk(cap.left>0?T('capFew',{n:nf(cap.left)}):T('capped'),'sand',(k==10?'':'sec ')+'wait'+(k==10?'':' sm'),T(k==10?'pull10no':'pull1no'),'');
  if(need>0)return tk(T(tOn()?'short_t':'short',{n:nf(need)}),'coin',(k==10?'':'sec ')+'lock'+(k==10?'':' sm'),T(k==10?'pull10no':'pull1no'),'');
  if(arm===k)return tk(T('arm',{p:nf(p)}),'coin','sel'+(k==10?'':' sm'),T(k==10?'pull10no':'pull1no'),'gc-pull:'+k);
  return tk(T(label,{p:nf(p)}),k==10?'gc_chest':'coin',k==10?'':'sec sm',T(k==10?'pull10no':'pull1no'),'gc-pull:'+k);};
 const until=i.box&&i.box.to?T('boxOpen',{d:new Date(i.box.to).toLocaleDateString(lang()?'en-GB':'th-TH',{day:'numeric',month:'short'})}):T('boxAlways');
 return topBar()+'<div class="gcols"><div class="gcolA">'+
  '<div class="ghero'+(open&&!S.busy?'':' shut')+(open&&S.busy&&S.pend&&S.pend.op!='exchange'?' wait':'')+'">'+chestSvg()+'</div>'+
  (S.unsure?'<div class="gwarn">'+T('unsure')+'<div style="margin-top:8px">'+tk(T('retry'),'sparkle','sm','', 'gc-retry')+'</div></div>':'')+
  (LAND.matches?grow(open):'')+
  (!open?'<div class="gwarn">'+ic('lock',15)+' '+whyText(S.why)+'</div>':'')+
  '<div class="gcard0"><div class="gpity"><div><div class="glab">'+ic('gc_chest',15)+T('pity')+'</div></div><b>'+(left<=1?T('pityLast'):T('pityLeft',{n:nf(left)}))+'</b></div>'+
  '<div class="gtrack" title="'+n+'/'+at+'">'+track+'</div><div class="gnote">'+T('pityNote',{at:at})+'</div></div></div><div class="gcolB">'+
  '<div class="gcard0"><div class="glab" style="justify-content:space-between"><span style="display:flex;gap:6px;align-items:center">'+ic('eye',15)+T('rates')+'</span><span style="color:#e0cfa8;font-weight:400">'+until+'</span></div>'+
  '<div class="grates">'+TIERS.map(t=>'<div class="grt t'+t+'"><b>'+bpct(R[t],tot)+'</b><span>'+T('tier_'+t)+'</span></div>').join('')+'</div>'+
  '<div class="gbar">'+TIERS.map(t=>'<i class="b'+t+'" style="width:'+(R[t]/tot*100)+'%"></i>').join('')+'</div></div>'+
  '<div class="gbtns">'+btn(10)+btn(1)+'</div>'+
  (LAND.matches?'':grow(open))+
  '<div class="gfoot">'+(cap.cap?T('capLeft',{n:'<b>'+nf(cap.left)+'</b>',cap:nf(cap.cap)}):'')+'<br>'+T('coinOnly')+' · '+T('srvNote')+'</div></div></div>';}
function grow(open){const ex=!open?rb('gc_spool',T('exchange'),'lock','',T('closedTag'),''):S.unsure||S.busy?rb('gc_spool',T('exchange'),'wait','',T('waitTag'),''):rb('gc_spool',T('exchange'),'','','','gc-ex');
 const nL=(S.info&&S.info.mine||[]).filter(locked).length;
 return '<div class="grow">'+ex+rb('gc_chest',T('mineBtn'),'',nL?'<i class="gbadge">'+nf(nL)+'</i>':'','','gc-mine')+rb('eye',T('ratesBtn'),'','','','gc-rates')+'</div>';}
function vLoad(){return topBar()+'<div class="ghero shut">'+chestSvg()+'</div><div class="gfoot" style="font-size:13px">'+T('loading')+'</div>';}
function vErr(){return topBar()+'<div class="ghero shut">'+chestSvg()+'</div><div class="gwarn">'+ic('lock',15)+' '+whyText('srv')+'</div><div class="gbtns">'+tk(T('reload'),'sparkle','sec sm','','gc-reload')+'</div>';}
const catLine=x=>T('cat_'+(x.cat||'o'))+' · '+T('inv_'+(x.inv=='m'?'m':x.inv=='t'?'t':'v'));
/* ---------- หน้าโอกาสรายชิ้น ---------- */
function vRates(){const i=S.info;if(!i)return vLoad();const R=i.rates,tot=i.bp||10000,tn=i.ten,L0=i.lock||{min:0,bp:0,ref:{}};
 const sec=t=>{const L=i.items.filter(x=>x.tr==t);if(!L.length)return '';
  return '<div class="gsec"><div class="gsech"><span class="row" style="gap:8px">'+T('tier_'+t)+' <small style="font-weight:400;color:#c9b48a">'+L.length+' '+T('rItem')+'</small></span><em>'+bpct(R[t],tot)+'</em></div>'+
   L.map(x=>'<div class="gli">'+swatch(x)+'<div class="gn">'+nameOf(x)+'<small>'+catLine(x)+(x.x?' · <b style="color:#ffd98a">'+T('excl')+'</b>':'')+(x.own?' · <span class="gown">'+ic('check',11)+T('rOwn')+'</span>':'')+'</small></div><div class="gp">'+pct(x.p)+'</div></div>').join('')+'</div>';};
 const sum=i.items.reduce((s,x)=>s+x.p,0);
 return topBar(T('rTitle'),'gc-main')+
  '<div class="grule">'+T('rPool',{n:nf(i.items.length)})+'<br>'+T('rPer')+' · <b>'+T('rSum',{p:pct(Math.round(sum*1e6)/1e6)})+'</b></div>'+
  TIERS.map(sec).join('')+
  '<div class="grule"><b>'+T('rPity',{at:i.pity.at})+'</b><br>'+T('rEff',(()=>{const p=R.l/tot,e=p/(1-Math.pow(1-p,i.pity.at));return {p:pct(e),n:nf(Math.round(1/e))};})())+'<br>'+T('rTen',{l:bpct(tn.rates.l,tn.tot),u:bpct(tn.rates.u,tn.tot),r:bpct(tn.rates.r,tn.tot)})+'<br>'+
  T('rDup',{c:i.dup.c,r:i.dup.r,u:i.dup.u,l:i.dup.l})+'<br>'+T('rEx',{c:i.ex.c,r:i.ex.r,u:i.ex.u,l:i.ex.l})+'<br>'+T('rCap',{cap:i.day.cap})+'<br>'+
  (L0.min?T('rLock',{w:waitTxt(),p:pct(L0.bp/1e4),c:nf(L0.ref.c),r:nf(L0.ref.r),u:nf(L0.ref.u),l:nf(L0.ref.l)})+'<br>':'')+T('srvNote')+'</div>'+
  '<div class="gbtns">'+tk(T('back'),'back','sec sm','','gc-main')+'</div>';}
/* ---------- หน้าแลกเศษด้าย ---------- */
function vEx(){const i=S.info;if(!i)return vLoad();const th=i.threads;
 const L=TIERS.map(t=>i.items.filter(x=>x.tr==t)).reduce((a,b)=>a.concat(b),[]);
 const sel=L.find(x=>x.id==S.exSel&&!x.own)||null,armed=S.arm&&S.arm.k=='x'&&S.arm.until>Date.now();
 const none=!L.some(x=>!x.own);
 let bar;
 if(none)bar='<div class="gfoot">'+T('exNone')+'</div>';
 else if(!sel)bar=tk(T('exPick'),'gc_spool','sec wait sm','','');
 else if(sel.ex>th)bar=tk(T('exShort',{n:nf(sel.ex-th)}),'gc_spool','lock','','');
 else if(S.busy)bar=tk(T('exDo',{n:nf(sel.ex)}),'gc_spool','wait','','');
 else bar=tk(armed?T('exArm',{n:nf(sel.ex)}):T('exDo',{n:nf(sel.ex)}),'gc_spool',armed?'sel':'',nameOf(sel),'gc-exdo');
 return topBar(T('exTitle'),'gc-main')+
  '<div class="grule">'+ic('gc_spool',14)+' <b>'+T('exHave',{t:nf(th)})+'</b><br>'+T('exNote')+'</div>'+
  TIERS.map(t=>{const R=i.items.filter(x=>x.tr==t);if(!R.length)return '';
   return '<div class="gsec"><div class="gsech"><span>'+T('tier_'+t)+'</span><em class="row" style="gap:3px">'+ic('gc_spool',13)+nf(i.ex[t])+'</em></div><div class="gexg">'+
    R.map(x=>'<div class="gex'+(x.own?' own':'')+(sel&&sel.id==x.id?' sel':'')+'" '+(x.own?'':'data-act="gc-exsel:'+x.id+'"')+'>'+swatch(x)+'<div class="gn2">'+nameOf(x)+'</div>'+
     (x.own?'<span class="gown">'+ic('check',11)+T('rOwn')+'</span>':'<span class="gc2">'+ic('gc_spool',12)+nf(x.ex)+'</span>')+(sel&&sel.id==x.id?'<i class="gem">'+ic('check',11)+'</i>':'')+'</div>').join('')+'</div></div>';}).join('')+
  '<div class="gexbar">'+bar+'</div>';}
/* ---------- ป้าย/ปุ่มเปิดใช้ (ใช้ร่วม หน้าผล + ของจากหีบ) ---------- */
const tagTier=tr=>'<span class="gtag t'+tr+'">'+T('tier_'+tr)+'</span>';
const tagOrigin=(xs,x)=>{const b=S.info&&S.info.box;if(x?x.cat=='t':b&&b.kind){const n=b&&b.kind&&b.n?esc(b.n[lang()?'en':'th']||b.n.th):T('cur_t');return '<span class="gtag og'+(xs?' xs':'')+'">'+ic('gc_tcoin',xs?10:12)+T('origin_t',{n:n})+'</span>';}return tagOrigin0(xs);};
const tagOrigin0=xs=>H2U()?G.H2UI.origin('gacha'):'<span class="gtag og'+(xs?' xs':'')+'">'+ic('gc_chest',xs?10:12)+T('origin')+'</span>';
const tagLock=(x,xs)=>locked(x)?'<span class="gtag lk'+(xs?' xs':'')+'">'+ic('sand',xs?10:12)+'<span data-ua="'+x.ua+'">'+T('lockT',{t:hms(x.ua-nowS())})+'</span></span>':'<span class="gtag rd'+(xs?' xs':'')+'">'+ic('check',xs?10:12)+T('ready')+'</span>';
const armedU=id=>S.arm&&S.arm.k==='u:'+id&&S.arm.until>Date.now();
function ulBtnSm(x){if(!locked(x))return '';const a=armedU(x.id),w=!!S.ubusy||S.info&&S.info.unlock===false;
 return '<div class="gul'+(a?' arm':'')+(w?' wait':'')+'"'+(w?'':' data-act="gc-ul:'+x.id+'"')+' aria-label="'+esc(T(a?'ulArm':'ulBtn',{n:nf(x.uc),cur:curName(x.cu)}))+'">'+T(a?'ulSmArm':'ulSm')+ic(curIc(x.cu),16)+nf(x.uc)+'</div>';}
function ulTicket(x){const it=itemOf(x.id)||{},a=armedU(x.id),w=!!S.ubusy||S.info&&S.info.unlock===false,L0=S.info&&S.info.lock||{bp:0,ref:{}};
 const sp=it.sp!=null&&!it.x?it.sp:(L0.ref||{})[x.tr],no=T(it.sp!=null&&!it.x?'ulNo':'ulNoRef',{p:pct((L0.bp||0)/1e4),sp:nf(sp)});
 return tk(T(a?'ulArm':'ulBtn',{n:nf(x.uc),cur:curName(x.cu)}),'check','ul'+(a?' sel':'')+(w?' wait':''),no,w?'':'gc-ul:'+x.id);}
/* ---------- หน้าผล ---------- */
function card(x,k,one,up){const it=Object.assign({},itemOf(x.id)||{id:x.id,s:'shirt',n:[x.id,x.id],cat:x.cat},{tr:x.tr});
 const tr=TOK.has(x.tr)?x.tr:'c',fl=tr=='l'?Array.from({length:6},(_,j)=>'<i class="gfly" style="left:'+(20+j*12)+'%;top:'+(30+(j%3)*18)+'%;--fx:'+((j%2?1:-1)*(14+j*5))+'px;--fy:'+(-30-j*7)+'px;animation-delay:'+(j*.45)+'s"></i>').join(''):'';
 const why=x.why=='p'?T('whyP',{at:S.info?S.info.pity.at:50}):x.why=='t'?T('whyT'):'';
 return '<div class="gc t'+tr+(up?' up':'')+'" data-k="'+k+'">'+(tr=='l'?'<i class="gray"></i>':'')+'<div class="gci"><div class="gb">'+ic('gc_chest',one?40:22)+'</div>'+
  '<div class="gf"><i class="gtier"></i><i class="gog" title="'+T('origin')+'">'+ic('gc_chest',one?14:10)+'</i>'+(x.new&&locked(x)?'<i class="glk">'+ic('sand',10)+'</i>':'')+swatch(it,one)+'<div class="gnm">'+nameOf(it)+'</div>'+
  (x.new?'<span class="gtg nw">'+T('isNew')+'</span>':'<span class="gtg dp">'+T('dupTo',{n:nf(x.dup)})+'</span>')+(why?'<span class="gwhy">'+why+'</span>':'')+'</div></div>'+fl+'</div>';}
function best(got){return TIERS.find(t=>got.some(x=>x.tr==t))||'c';}
function vRes(){const r=S.res;if(r.ph=='chest')return vFx(r);const one=r.got.length==1,b=best(r.got),dn=!!r.done;
 const nN=r.got.filter(x=>x.new).length,dN=r.got.length-nN,left=S.info?Math.max(1,S.info.pity.at-r.pity):0,nL=r.got.filter(x=>x.new&&locked(x)).length;
 const x0=r.got[0],it0=Object.assign({},itemOf(x0.id)||{n:[x0.id,x0.id]},{tr:x0.tr}),ulOne=one&&x0.new&&locked(x0);
 const H=dn?'<div class="h t'+b+'" id="gcH">'+T('res_'+b)+'</div><div class="s" id="gcHs">'+hsub(r)+'</div>':'<div class="h" id="gcH">'+T('opening')+'</div><div class="s" id="gcHs"></div>';
 const sum=one?'<div class="gdet"><div class="gtags">'+tagTier(x0.tr)+tagOrigin(0,it0)+'</div>'+
   '<div class="gnote2">'+T('invIn_'+(x0.inv=='m'?'m':x0.inv=='t'?'t':'v'))+(x0.new?'':' · '+T('dupTo',{n:nf(x0.dup)}))+'</div>'+(x0.new?'<div class="gtags">'+tagLock(x0)+'</div>':'')+'</div>'
  :(nN?T('sumNew',{n:'<b>'+nN+'</b>'}):'')+(nN&&dN?' · ':'')+(dN?T('sumDup',{n:'<b>'+dN+'</b>',t:'<b>'+nf(r.th)+'</b>'}):'')+'<br>'+T('sumAfter',{t:'<b>'+nf(r.threads)+'</b>',n:'<b>'+nf(left)+'</b>'})+
   '<div class="gtags" style="margin-top:6px">'+tagOrigin()+'</div>'+(nL?'<div class="gnote2">'+ic('sand',12)+' '+T('sumLock',{w:waitTxt()})+'</div>':'');
 const row='<div class="row" style="justify-content:center;gap:22px">'+(ulOne?rb('back',T('doneBtn'),'','','','gc-done'):'')+rb('gc_chest',T('mineBtn'),'',nL&&!ulOne?'<i class="gbadge">'+nf(nL)+'</i>':'','','gc-mine')+rb('shirt',T('dressBtn'),'','','','gc-dress')+'</div>';
 return '<div class="gres'+(dn&&b=='l'?' glow-l':dn&&b=='u'?' glow-u':'')+'"><div class="gmid"><div class="grh">'+H+'</div>'+
  '<div class="ggrid'+(one?' one':'')+'">'+r.got.map((x,k)=>card(x,k,one,dn)).join('')+'</div>'+
  '<div class="gsum'+(dn?' on':'')+'" id="gcSum">'+sum+'</div></div>'+
  '<div class="gresb'+(dn?' on':'')+'" id="gcResB">'+(ulOne?ulTicket(x0)+'<div class="gnote2" style="margin-top:-4px">'+T('ulWait',{w:waitTxt()})+'</div>':tk(T('doneBtn'),'gc_chest','','','gc-done'))+row+'</div>'+
  (dn?'':'<div class="gskip" id="gcSkip">'+tk(T('skip'),'skip','sec sm','','gc-skip')+'</div>')+'</div>';}
/* ---------- เอฟเฟกต์เปิดหีบก่อนพลิกการ์ด (LEGEND528 · เจ้าของ 9 ธ.ค.) ----------
   ระดับ = ระดับสูงสุดของผลจากเซิร์ฟเวอร์ (best(r.got)) เท่านั้น · ไม่มีการเดา/สุ่มในเครื่อง (ตำแหน่งประกายคำนวณจากลำดับ ไม่ใช่สุ่ม)
   ไล่ระดับ c < r < u < l: เขย่านาน/แรง/ถี่ขึ้น · สีแสงบอกระดับ (ครีม · ฟ้า · ทอง · ทอง-ม่วง) · u = แสงพุ่ง + ประกายทอง ·
   l = เขย่าแรงสุด → หน่วงเงียบลุ้น (แสงหรี่ ฝาสั่น แสงลอดฝา) → แสงพุ่งทอง-ม่วง + แฟลช + ประกายทอง/ม่วง + หิ่งห้อย
   สุ่ม 10 ครั้ง: ป้าย "ดีที่สุดในชุดนี้ · <ระดับ>" ก่อนพลิกการ์ด · ปุ่ม "ข้าม" = เปิดการ์ดทั้งหมดทันที · หลังการ์ดยังเหมือนกันทุกใบ
   prefers-reduced-motion: ไม่เขย่า ไม่มีแสงพุ่ง/ประกาย เหลือแสงจางเปลี่ยนสี + ช่วงสั้นลง · เสียง = G.A.sfx เดิม (tok wood bell stamp) */
const RM=window.matchMedia?window.matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
/* มิลลิวินาที: col = แสงเปลี่ยนเป็นสีระดับ · sh = หยุดเขย่า · hush = เงียบลุ้น (ตำนาน) · burst = แสงพุ่ง/ประกาย · pop = ฝาเปิด · lab = ป้ายระดับ · end = ไปหน้าการ์ด · k = เสียงเคาะระหว่างเขย่า */
const FXT={c:{col:300,sh:560,burst:600,pop:640,lab:460,end:1100,k:1},r:{col:420,sh:860,burst:880,pop:940,lab:600,end:1500,k:2},
 u:{col:560,sh:1260,burst:1280,pop:1360,lab:760,end:2150,k:3},l:{col:700,sh:1520,hush:1560,burst:2200,pop:2260,lab:2330,end:3650,k:4}};
const FXR={c:{col:120,sh:0,burst:300,pop:340,lab:200,end:700,k:0},r:{col:160,sh:0,burst:380,pop:420,lab:240,end:850,k:0},
 u:{col:180,sh:0,burst:460,pop:500,lab:280,end:1000,k:0},l:{col:220,sh:0,burst:620,pop:660,lab:660,end:1450,k:0}};
function vFx(r){const b=best(r.got),ten=r.got.length>1,n=b=='l'?16:b=='u'?10:b=='r'?6:0,R=b=='l'?128:b=='u'?100:78;
 const sp=Array.from({length:n},(_,j)=>{const a=j/n*6.2832+(j%2?.22:0),d=R*(.72+.28*((j*5)%4)/3);
  return '<i class="gfxs'+(b=='l'&&j%3==1?' pu':'')+'" style="--x:'+Math.round(Math.cos(a)*d)+'px;--y:'+Math.round(Math.sin(a)*d*.78-18)+'px;animation-delay:'+(j%4)*45+'ms"></i>';}).join('');
 const ff=b=='l'?Array.from({length:8},(_,j)=>'<i class="gfxf" style="left:'+(10+j*11)+'%;top:'+(22+(j*37)%46)+'%;--fx:'+((j%2?1:-1)*(10+j*3))+'px;--fy:'+(-26-j*5)+'px;animation-delay:'+(j*.4).toFixed(1)+'s"></i>').join(''):'';
 return '<div class="gres gfxon"><div class="grh"><div class="h" id="gcH">'+T('opening')+'</div></div>'+
  '<div class="gfx k'+b+'" id="gcFx" data-tier="'+b+'"><div class="gfxst"><i class="gfxg0"></i><i class="gfxg1"></i>'+(b=='l'||b=='u'?'<i class="gfxray"></i>':'')+'<i class="gfxfl"></i>'+
  '<div class="gfxbox">'+chestSvg()+'<i class="gfxslit"></i></div>'+sp+ff+'</div>'+
  '<div class="gfxlab" id="gcFxLab">'+(ten?'<small>'+T('fxBest')+'</small>':'')+T('tier_'+b)+'</div></div>'+
  '<div class="gskip" id="gcSkip">'+tk(T('skipFx'),'skip','sec sm','','gc-skip')+'</div></div>';}
function fxRun(){const r=S.res;if(!r||r.ph!='chest'||!S.el||!$('#gcFx'))return;const b=best(r.got),rm=!!RM.matches,P=(rm?FXR:FXT)[b];
 const F=S.fx={tier:b,rm:rm,t0:performance.now(),ev:[],P:P};
 const st=k=>{const e=$('#gcFx');if(!e||S.fx!==F)return;e.classList.add(k);F.ev.push([k,Math.round(performance.now()-F.t0)]);};
 st('go');
 for(let j=0;j<P.k;j++)later(()=>{if(S.fx===F)sfx('sfx_tok');},Math.round(P.sh*(j+.4)/P.k));
 later(()=>st('col'),P.col);
 later(()=>st('still'),P.sh);
 if(P.hush)later(()=>st('hush'),P.hush);
 later(()=>{st('burst');const g=$('.gres');if(g&&(b=='l'||b=='u'))g.classList.add(b=='l'?'glow-l':'glow-u');
  if(b=='l'){sfx('sfx_stamp');buzz(40);later(()=>sfx('sfx_bell'),180);}else if(b=='u'){sfx('sfx_bell');buzz(15);}else if(b=='r')sfx('sfx_tok');},P.burst);
 later(()=>{st('pop');sfx('sfx_wood');},P.pop);
 later(()=>st('lab'),P.lab);
 later(()=>fxEnd(false),P.end);}
function fxEnd(skip){const r=S.res;if(!r||r.ph!='chest')return;clearTimers();r.ph='cards';if(S.fx)S.fx.ev.push([skip?'skip':'end',Math.round(performance.now()-S.fx.t0)]);
 if(S.view!='result'||!S.el)return;render();if(skip)reveal(true);else later(()=>reveal(false),r.got.length==1?160:240);}
function hsub(r){return TIERS.map(t=>[t,r.got.filter(x=>x.tr==t).length]).filter(x=>x[1]).map(x=>T('tier_'+x[0])+' '+x[1]).join(' · ');}   /* นับตามจริงทุกระดับ */
function reveal(all){const r=S.res;if(!r)return;const cs=[...S.el.querySelectorAll('.gc')];let k=cs.findIndex(c=>!c.classList.contains('up'));
 const one=c=>{c.classList.add('up');const tr=c.classList.contains('tl')?'l':c.classList.contains('tu')?'u':c.classList.contains('tr')?'r':'c';
  if(tr=='l'){S.el.querySelector('.gres').classList.add('glow-l');sfx('sfx_stamp');buzz(30);}else if(tr=='u'){const g=S.el.querySelector('.gres');if(!g.classList.contains('glow-l'))g.classList.add('glow-u');sfx('sfx_bell');}else sfx('sfx_tok');};
 if(k<0)return finish();
 if(all){clearTimers();cs.forEach(c=>{if(!c.classList.contains('up'))c.classList.add('up');});const b=best(r.got);if(b=='l')S.el.querySelector('.gres').classList.add('glow-l');else if(b=='u')S.el.querySelector('.gres').classList.add('glow-u');sfx(b=='l'?'sfx_stamp':b=='u'?'sfx_bell':'sfx_tok');return finish();}
 one(cs[k]);if(k+1<cs.length)later(()=>reveal(false),cs.length==1?0:170);else later(finish,380);}
function finish(){const r=S.res;if(!r||S.view!='result')return;r.done=1;const b=best(r.got),h=$('#gcH');if(h){h.className='h t'+b;h.textContent=T('res_'+b);}
 const s=$('#gcHs');if(s)s.textContent=hsub(r);
 const su=$('#gcSum');if(su)su.classList.add('on');const bb=$('#gcResB');if(bb)bb.classList.add('on');const sk=$('#gcSkip');if(sk)sk.remove();}
/* ---------- ของจากหีบ (คลังของที่ได้จากหีบ: ป้ายที่มา · ล็อก · เปิดใช้) ---------- */
function vMine(){const i=S.info;if(!i)return vLoad();const L=i.mine||[],nL=L.filter(locked).length;
 return topBar(T('mineTitle'),'gc-main')+
  '<div class="gmhd"><span>'+T('mineBtn')+' '+nf(L.length)+'</span>'+(nL?'<span class="gtag lk">'+ic('sand',12)+T('mineLocked',{n:nf(nL)})+'</span>':'')+'</div>'+
  (L.length?L.map(x=>'<div class="gml">'+swatch(x,false,locked(x))+'<div class="gmn"><b>'+nameOf(x)+'</b><div class="gtags">'+tagOrigin(1,x)+tagLock(x,1)+'</div><small>'+T('tier_'+x.tr)+' · '+catLine(x)+'</small></div>'+ulBtnSm(x)+'</div>').join('')
   :'<div class="gfoot" style="font-size:13px;margin:24px 0">'+T('mineNone')+'</div>')+
  '<div class="grule">'+ic('sand',14)+' '+T('mineNote',{w:waitTxt()})+'</div>'+
  '<div class="gbtns">'+tk(T('back'),'back','sec sm','','gc-main')+'</div>';}
/* ---------- นับถอยหลัง (ทุก 1 วิ เฉพาะตอนเปิดหน้าผล/ของจากหีบ · ครบเวลา = วาดใหม่ให้เป็น "ใช้ได้แล้ว") ---------- */
function tick(){if(!S.el||(S.view!='result'&&S.view!='mine'&&S.view!='main')){S.tick=0;return;}
 let flip=false;S.el.querySelectorAll('[data-ua]').forEach(e=>{const ms=+e.dataset.ua-nowS();if(ms<=0)flip=true;else e.textContent=T('lockT',{t:hms(ms)});});
 if(flip){S.keep=true;render();}
 S.tick=setTimeout(tick,1000);}
function ensureTick(){if(!S.tick)S.tick=setTimeout(tick,1000);}
/* ---------- วาด ---------- */
function render(){if(!S.el)return;const w=S.el.querySelector('.gwrap'),sc=w?w.scrollTop:0;
 if(S.view=='result'){S.el.innerHTML='<div class="gbg"></div>'+vRes();ensureTick();return;}
 const html=S.view=='rates'?vRates():S.view=='ex'?vEx():S.view=='mine'?vMine():S.view=='err'?vErr():S.view=='load'?vLoad():vMain();
 S.el.innerHTML='<div class="gbg"></div><div class="gwrap">'+html+'</div>';
 const w2=S.el.querySelector('.gwrap');if(w2&&S.keep)w2.scrollTop=sc;S.keep=false;if(S.view=='mine')ensureTick();}
function go(v,keep){S.view=v;S.keep=!!keep;S.arm=null;render();}
/* ---------- การกระทำ ---------- */
function armOrRun(k,run){const now=Date.now();if(S.arm&&S.arm.k===k&&S.arm.until>now){S.arm=null;run();return;}
 S.arm={k,until:now+4000};S.keep=true;render();buzz(10);later(()=>{if(S.arm&&S.arm.k===k&&S.arm.until<=Date.now()+50){S.arm=null;S.keep=true;render();}},4100);}
function doPull(k,retry){
 if(S.busy)return;const i=S.info;if(!i||(!i.open&&!retry))return;if(S.unsure&&!retry)return;   /* ตรวจผลซ้ำได้แม้ตู้ปิดแล้ว (เซิร์ฟเวอร์คืนผลเดิม) */
 const p=retry&&S.pend?S.pend:{op:k==10?'pull10':'pull',requestId:rid(),box:i.box&&i.box.id};
 S.pend=p;S.busy=true;S.unsure=false;S.keep=true;render();
 const tries=[0,800,2000];let n=0;
 const attempt=()=>call(p).then(r=>{S.pend=null;S.busy=false;S.res=r;stamp(r);setCoins(r.coins);setMc(r.mc);
   i.coins=r.coins;if(typeof r.mc=='number')i.mc=r.mc;if(typeof r.tc=='number')i.tc=r.tc;i.threads=r.threads;i.pity.n=Math.min(r.pity,i.pity.at-1);i.pity.left=Math.max(1,i.pity.at-r.pity);
   r.got.forEach(x=>{const it=i.items.find(z=>z.id==x.id);if(it)it.own=1;});
   S.view='result';S.resNew=!S.el;S.unsure=false;r.ph='chest';render();if(S.el)fxRun();
   loadInfo().catch(()=>{});},
  e=>{const c=codeOf(e);
   if(CERTAIN.has(c)){S.pend=null;S.busy=false;S.keep=true;render();G.toast&&G.toast(errText(c),2600,'lock');if(c=='coins'||c=='day-cap'||c=='off'||c=='box-closed')loadInfo().then(()=>{S.keep=true;render();},()=>{});return;}
   if(++n<tries.length){S.rt=setTimeout(attempt,tries[n]);return;}
   S.busy=false;S.unsure=true;S.keep=false;render();});   /* ไม่แน่ใจ: เก็บ requestId ไว้ส่งซ้ำ (ไม่หักซ้ำ) */
 attempt();}
function doEx(){const i=S.info,sel=i&&i.items.find(x=>x.id==S.exSel&&!x.own);if(!sel||S.busy)return;
 const p=S.pend&&S.pend.op=='exchange'&&S.pend.id==sel.id?S.pend:{op:'exchange',id:sel.id,requestId:rid(),box:i.box&&i.box.id};
 S.pend=p;S.busy=true;S.keep=true;render();
 call(p).then(r=>{S.pend=null;S.busy=false;stamp(r);i.threads=r.threads;sel.own=1;S.exSel=null;S.keep=true;render();sfx('sfx_stamp');
   G.toast&&G.toast(T('exOk',{name:nameOf(sel)}),2600,'check');loadInfo().then(()=>{S.keep=true;render();},()=>{});},
  e=>{const c=codeOf(e);S.busy=false;if(CERTAIN.has(c))S.pend=null;S.keep=true;render();G.toast&&G.toast(CERTAIN.has(c)?errText(c):T('unsure'),3200,'lock');});}
/* เปิดใช้เลย: ส่งแค่ op/id/requestId (เซิร์ฟเวอร์คิดค่า/สกุล/เวลาเอง) · ล้มแบบไม่แน่ใจ = ลองซ้ำ 3 ครั้ง requestId เดิม แล้วเก็บไว้ส่งซ้ำเมื่อแตะใหม่ (ไม่หักซ้ำ) */
function doUnlock(id){if(S.ubusy)return;const x=mineOf(id)||(S.res&&S.res.got.find(z=>z.id==id));if(!x)return;
 const p=S.upend[id]||(S.upend[id]={op:'unlock',id,requestId:rid()});
 S.ubusy=id;S.keep=true;render();
 const tries=[0,800,2000];let n=0;
 const done=()=>{S.ubusy=null;S.keep=true;render();};
 const attempt=()=>call(p).then(r=>{delete S.upend[id];stamp(r);setCoins(r.coins);setMc(r.mc);
   if(S.info){S.info.coins=r.coins;if(typeof r.mc=='number')S.info.mc=r.mc;if(typeof r.tc=='number')S.info.tc=r.tc;const m=mineOf(id);if(m)m.ua=0;}
   if(S.res)S.res.got.forEach(z=>{if(z.id==id)z.ua=0;});
   done();sfx(r.already?'sfx_tok':'sfx_stamp');G.toast&&G.toast(r.already?T('ulAlready'):T('ulOk',{name:nameOf(itemOf(id)||{id})}),2600,'check');
   loadInfo().then(()=>{S.keep=true;render();},()=>{});},
  e=>{const c=codeOf(e);
   if(CERTAIN.has(c)){delete S.upend[id];done();G.toast&&G.toast(c=='no-coins'?T(x.cu=='m'?'e_nocoin_m':x.cu=='t'?'e_nocoin_t':'e_nocoin_c'):c=='not-locked'?T('ready'):errText(c),3000,'lock');if(c=='no-coins'||c=='not-locked'||c=='no-item')loadInfo().then(()=>{S.keep=true;render();},()=>{});return;}
   if(++n<tries.length){later(attempt,tries[n]);return;}
   done();G.toast&&G.toast(T('e_unsureU'),3200,'lock');});
 attempt();}
function open(box,view){   /* box = id ตู้จากแผ่นเลือกตู้ (ไม่ใส่ = ตู้เดิม) · view = 'rates' เปิดหน้าโอกาสเลย */
 S.pick=null;injectCss();loadTiles().then(()=>{if(S.el&&S.view!='result'){S.keep=true;render();}});loadArt();   /* รูปจริง: มาเมื่อไรใส่ทับในที่ (ไม่รอ ไม่บล็อกหน้า) */
 try{G.sheet&&G.sheet.closeAll();}catch(e){}
 if(!S.el){S.el=document.createElement('div');S.el.id='gacha';S.el.setAttribute('role','dialog');S.el.setAttribute('aria-label',T('title'));(document.getElementById('ui')||document.body).appendChild(S.el);}
 S.exSel=null;S.arm=null;
 if(S.pend&&!S.busy&&!S.unsure&&S.pend.op!='exchange')S.unsure=true;      /* ค้างคำขอโดยไม่รู้ผล = ให้กดตรวจผล */
 if(S.res&&S.resNew){S.resNew=false;S.view='result';S.res.ph='chest';render();requestAnimationFrame(()=>S.el&&S.el.classList.add('on'));fxRun();   /* ผลที่มาตอนปิดหีบ */
  return loadInfo().then(()=>S.info,()=>S.info);}
 S.view='load';S.res=null;if(box&&!S.pend&&!S.unsure)S.pick=box;render();requestAnimationFrame(()=>S.el&&S.el.classList.add('on'));sfx('sfx_wood');
 return loadInfo().then(()=>{if(S.view!='result')go(view=='rates'?'rates':'main');ensureTick();return S.info;},e=>{const c=codeOf(e);S.why=c;if(S.view=='result')return null;if((S.busy||S.unsure)&&S.info)go('main');else go('err');return null;});}
/* ปิดหีบ: ไม่ยกเลิกคำขอที่ส่งไปแล้ว (S.busy/S.pend/การลองซ้ำ S.rt คงอยู่) → ผล/สถานะ "ไม่แน่ใจ" แสดงเมื่อเปิดใหม่ */
function close(){clearTimers();if(S.view=='result'&&S.res&&!S.res.done){S.resNew=true;S.res.ph='chest';}if(S.tick){clearTimeout(S.tick);S.tick=0;}if(!S.el)return;const el=S.el;S.el=null;el.classList.remove('on');setTimeout(()=>el.remove(),230);if(S.view!='result')S.view='load';S.arm=null;}
const U=G.UIACT=G.UIACT||{};
U.gacha=()=>{open();};
U['gc-close']=()=>{if(S.busy){buzz(20);G.toast&&G.toast(T('busyBack'),1800,'lock');return;}close();};
U['gc-main']=()=>go('main');
U['gc-rates']=()=>go('rates');
U['gc-ex']=()=>{if(S.info&&S.info.open&&!S.unsure)go('ex');};
U['gc-exsel']=a=>{S.exSel=a;S.arm=null;S.keep=true;render();};
U['gc-exdo']=()=>armOrRun('x',doEx);
U['gc-pull']=a=>{if(S.unsure||S.busy)return;const k=a=='10'?10:1;armOrRun(k,()=>doPull(k,false));};
U['gc-retry']=()=>{if(S.pend)doPull(S.pend.op=='pull10'?10:1,true);else{S.unsure=false;go('main');}};
U['gc-reload']=()=>{go('load');loadInfo().then(()=>go('main'),()=>go('err'));};
U['gc-skip']=()=>{if(S.res&&S.res.ph=='chest')fxEnd(true);else reveal(true);};   /* ช่วงหีบ: ข้ามเอฟเฟกต์ + เปิดการ์ดทั้งหมด · ช่วงการ์ด: เปิดทั้งหมด */
U['gc-done']=()=>{clearTimers();S.res=null;S.resNew=false;go('main');};
U['gc-dress']=()=>{close();setTimeout(()=>{U.dress&&U.dress();},260);};
U['gc-mine']=()=>{clearTimers();S.res=null;S.resNew=false;go('mine');loadInfo().then(()=>{if(S.view=='mine'){S.keep=true;render();}},()=>{});};
U['gc-ul']=a=>{if(S.ubusy||!a)return;const x=mineOf(a)||(S.res&&S.res.got.find(z=>z.id==a));if(!x||!locked(x))return;armOrRun('u:'+a,()=>doUnlock(a));};
document.addEventListener('h1-lang',()=>{if(S.el){S.keep=true;render();}});
const onLand=()=>{if(S.el&&S.view=='main'){S.keep=true;render();}};if(LAND.addEventListener)LAND.addEventListener('change',onLand);else if(LAND.addListener)LAND.addListener(onLand);
G.GACHA={open,close,state:S,T,pct,_render:render};
})();
