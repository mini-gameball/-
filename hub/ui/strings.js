/* ตารางข้อความ ไทย/อังกฤษ (P2 เป็นเจ้าของ) — ข้อความที่ผู้เล่นเห็นทั้งหมดของ ui/* อยู่ที่นี่
   ใช้: G.T('คีย์', {พารามิเตอร์}) · ไทยเป็นค่าเริ่มต้น · ไม่มีคำแปล = ตกกลับเป็นไทย
   ภาษาเก็บใน hub.v1.lang ('th' | 'en') → G.lang() / G.setLang(l) (ยิง event 'h1-lang')
   G.tr(s) = แปลข้อความไทยที่ฉากของ P1 ส่งเข้ามาตรงๆ (toast/hint/หมุด/ฟองคำพูด/ชื่อแผ่น/ป้ายม่าน) ด้วยตาราง LIT
     → ฉากไม่ต้องแก้โค้ด · ข้อความใหม่ในฉากควรเรียก G.T แทนการใส่ไทยตรงๆ */
(function(){
var G=window.G=window.G||{};
/* ---------- ข้อความของ UI: คีย์ → [ไทย, English] ---------- */
var D={
 /* ทั่วไป */
 'ticketNo':['ชั้น 3 · 0425','Class 3 · 0425'],
 'skip':['ข้าม','Skip'],
 'ep1':['ตอนที่ 1 · ปิดเทอม','Episode 1 · School break'],
 'ep1b':['ตอนที่ 1','Episode 1'],
 /* ฉากเปิด (P4 + P4b · ใช้ใน scenes/opening.js — ตอนนี้มีค่าสำรองตาราง FB ในไฟล์นั้น · เพิ่มแล้วลบ FB ได้) */
 'op.c1':['“ปิดเทอมนี้ แม่ส่งไปอยู่บ้านยาย”','“This school break, Mum is sending me to Grandma’s.”'],
 'op.c2':['รถไฟสายสี่ภาค ข้ามทุ่ง ข้ามดอย<br>ไกลกว่าที่เคยไป','The four-region line, across fields and hills —<br>farther than I have ever been.'],
 'op.c3a':['“ยาย!”','“Grandma!”'],'op.c3':['“มาแล้วบ่ หลานยาย”','“There you are, my grandchild!”'],'op.c4':['“มาเล่นนำกันบ่”','“Wanna come play with us?”'],
 'op.yai':['ยาย','Grandma'],'op.t1':['ปิดเทอม','School Break'],'op.t2':['ที่บ้านยาย','at Grandma’s'],'op.sub':['ชุมทางสี่ภาค','The Four-Region Junction'],
 'op.start':['เริ่มเล่น','Start'],'op.startNo':['ตอนที่ 1 · เที่ยวแรก','Episode 1 · first trip'],
 'op.tap':['แตะเพื่อเริ่ม','Tap to begin'],'op.tapSnd':['เปิดเสียงเพื่อฟังเพลงประกอบ','Turn your sound on for the music'],'op.snd':['แตะเพื่อเปิดเสียง','Tap for sound'],
 /* สร้างตัวละคร */
 'cr.title':['ใครจะลงรถไฟขบวนนี้','Who is getting off this train?'],
 'cr.s1':['เลือกตัว','Pick'],'cr.s2':['หน้าตา','Look'],'cr.s3':['ชื่อ','Name'],'cr.s4':['ช่วงอายุ','Age'],
 'cr.view':['วิวนอกขบวน','View outside'],'cr.next':['ถัดไป: ','Next: '],
 'cr.tapHint':['แตะตัวละคร = ท่าประจำตัว','Tap the character for a signature move'],
 'cr.tone':['สีผิว','Skin'],'cr.nameOn':['ชื่อ<br>บนตั๋ว','Name<br>on ticket'],'cr.namePh':['ตั้งชื่อเล่น','Pick a nickname'],
 'cr.dice':['สุ่มให้','Random'],'cr.locked':['ชื่อเดิมจากเกมดีดลูกแก้ว · ใช้ต่อได้เลย','Name from the marble game · keep using it'],
 'cr.punch':['ต่อไป · ตอกตั๋ว','Next · punch ticket'],'cr.punching':['กำลังตอกตั๋ว…','Punching ticket…'],'cr.step3of4':['ขั้น 3 จาก 4','Step 3 of 4'],
 'cr.ticketOf':['ตั๋วของ','Ticket of '],
 'cr.ageQ':['ตอนนี้อายุช่วงไหน','Which age group are you?'],
 'cr.ageNote':['ถามครั้งเดียว · ใช้เลือกเพื่อนเล่นออนไลน์และของในเกมให้เหมาะกับวัย','Asked once · used to keep online play and in-game items suitable for your age'],
 'cr.a1315':['13–15 ปี','13–15'],'cr.a1315s':['มัธยมต้น','Lower secondary'],
 'cr.a1619':['16–19 ปี','16–19'],'cr.a1619s':['มัธยมปลาย','Upper secondary'],
 'cr.a20':['20 ปีขึ้นไป','20 and over'],'cr.a20s':['มหาลัย–วัยทำงาน','University · working'],
 'cr.u13':['อายุต่ำกว่า 13 ปี','I am under 13'],
 'cr.u13n':['ผู้เล่นอายุต่ำกว่า 13 ปี เล่นได้ในโหมดปลอดภัย: ไม่มีเพื่อนออนไลน์และไม่แสดงสถานะ','Players under 13 play in safe mode: no online friends and no status shown'],
 'cr.go':['ออกเดินทาง','Depart'],'cr.going':['กำลังออกเดินทาง…','Departing…'],'cr.once':['ชั้น 3 · ตั๋วเที่ยวเดียว','Class 3 · one-way ticket'],
 'kid.kla':['ต้นกล้า','Tonkla'],'kid.keng':['เก่ง','Keng'],'kid.fang':['ข้าวฟ่าง','Khaofang'],'kid.oi':['น้ำอ้อย','Namoi'],
 'tone.light':['ผิวสว่าง','Light'],'tone.tan':['ผิวแทน','Tan'],'tone.deep':['ผิวเข้ม','Deep'],'tone.dark':['ผิวเข้มมาก','Dark'],
 /* แผนที่ */
 'map.title':['อยากนั่งรถไฟไปภาคไหน','Which region by train?'],'map.sub':['แผนที่ผ้าปักบนโต๊ะช่องขายตั๋ว','An embroidered cloth map on the ticket-window desk'],
 'map.stamps':['แสตมป์ {n}/20','Stamps {n}/20'],
 'map.isan':['ภาคอีสาน','Isan'],
 'map.isanD':['ทุ่งนาฟ้ากว้าง ผ้ามัดหมี่ เสียงพิณแคน<br>บ้านยายอยู่ที่นี่ · มินิเกมแรก: ดีดลูกแก้ว','Wide skies, ikat cloth, the sound of the khaen<br>Grandma lives here · first minigame: marbles'],
 'map.go':['ขึ้นรถไฟไปอีสาน','Take the train to Isan'],'map.goNo':['ชุมทาง → บ้านยาย',"Junction → Grandma's"],
 /* HUD */
 'hud.rank':['ชั้น 1 · เด็กลานดิน','Level 1 · Dirt-yard kid'],'hud.newPlayer':['ผู้เล่นใหม่','New player'],
 'hud.coinTip':['เหรียญ (จากเซิร์ฟเวอร์)','Coins (from the server)'],
 'hud.yai':['ยายฝาก','Grandma’s errands'],
 'hud.quests':['ภารกิจ','Errands'],'hud.stamps':['สมุดสะสม','Stamps'],'hud.friends':['เพื่อน','Friends'],
 'hud.more':['เพิ่มเติม','More'],'pin.go':['ไปที่นี่','Go there'],
 'cam3.top':['มุมสูง','Top view'],'cam3.tps':['หลังไหล่','Shoulder'],'cam3.fps':['สายตา','Eye view'],'cam3.aria':['สลับมุมกล้อง','Switch camera view'],
 'cam3.hint':['ลากนิ้วเพื่อเดิน · แตะพื้นก็ได้','Drag to walk · or tap the ground'],'cam3.hinttop':['แตะพื้นเพื่อเดิน · ลากเพื่อหันกล้อง','Tap the ground to walk · drag to turn the view'],'cam3.hintpc':['WASD หรือลูกศรเพื่อเดิน · Shift วิ่ง · ลากเมาส์เพื่อเดิน · C สลับมุมกล้อง','WASD or arrow keys to walk · Shift to run · drag the mouse to steer · C switches view'],'cam3.zoomhint':['เลื่อนล้อเมาส์ซูม · กด C แล้วใช้ WASD เดิน','Scroll to zoom · press C then WASD to walk'],
 'hud.up':['ภาพรวม','Overview'],'hud.bus':['ป้ายรถ','Bus stop'],
 'hud.wave':['ทักทาย','Wave'],'hud.bag':['กระติบ','Basket'],'hud.map':['แผนที่','Map'],'hud.dress':['แต่งตัว','Dress up'],'hud.settings':['ตั้งค่า','Settings'],
 'hud.qdone':['<b>ยายฝาก</b> · {t} เสร็จแล้ว','<b>Errand done</b> · {t}'],
 /* ภารกิจ */
 'q.ticket':['ไปดูแผนที่ผ้าที่ช่องขายตั๋ว','Look at the cloth map at the ticket window'],'q.ticketH':['ฮับ → ปุ่มแผนที่','Hub → Map button'],
 'q.yai':['ไปหายายที่บ้านในหมู่บ้าน','Visit Grandma at her house in the village'],'q.yaiH':['หมู่บ้านอีสาน → บ้านยาย','Isan village → Grandma’s house'],
 'q.marble':['ไปลานดิน ชวนเพื่อนดีดลูกแก้ว','Go to the dirt yard and play marbles'],'q.marbleH':['หมู่บ้านอีสาน → ลานดิน','Isan village → Dirt yard'],
 'qs.title':['ยายฝากไว้วันนี้','Grandma’s errands today'],
 'qs.lead':['ภารกิจนำทางวันนี้ · ทำครบแล้วไปบอกยาย','Today’s guide errands · finish them and tell Grandma'],
 'qs.prog':['ทำแล้ว {n} จาก {m}','{n} of {m} done'],
 'qs.now':['ถัดไป','Next'],'qs.done':['เสร็จแล้ว','Done'],
 'qs.tix':['ตั๋วรายวัน (เร็วๆ นี้)','Daily tickets (coming soon)'],
 'qs.note':['รุ่นนี้เป็นภารกิจนำทาง ไม่มีรางวัล · เหรียญและรางวัลจะออกจากเซิร์ฟเวอร์เท่านั้น','These are guide errands with no reward · coins and rewards will only come from the server'],
 'yai.done':['“เก่งหลาย หลานยาย ช่วยยายครบแล้ว พรุ่งนี้มาใหม่เด้อ”','“Well done, grandchild! All my errands are finished. Come again tomorrow.”'],
 'yai.todo':['“มาแล้วบ่ หลานยาย กินข้าวเหนียวก่อนแล้วค่อยไปเล่น ยายฝากงานไว้ {n} อย่าง”','“You’re here, grandchild! Eat some sticky rice before you play. I left {n} errands for you.”'],
 /* สมุดสะสม */
 'sp.title':['สมุดสะสม','Stamp book'],
 'sp.head':['แสตมป์ 20 จังหวัดอีสาน','Stamps of the 20 Isan provinces'],
 'sp.count':['เก็บแล้ว {n} จาก 20','{n} of 20 collected'],
 'sp.hint':['เช็คอินที่หมู่บ้านของแต่ละจังหวัดเพื่อรับตรายาง · ตอนนี้เปิดแค่บ้านหนองบัว อุดรธานี','Check in at each province’s village to get its stamp · only Nong Bua village, Udon Thani is open for now'],
 'sp.empty':['ช่องว่าง','Empty slot'],
 /* กระติบ */
 'bg.title':['กระติบ','Basket'],
 'bg.lead':['ของที่เก็บไว้ในเครื่องนี้','Keepsakes stored on this device'],
 'bg.ticket':['ตั๋วรถไฟใบแรก','First train ticket'],'bg.ticketD':['ตั๋วเที่ยวเดียวไปบ้านยาย','One-way ticket to Grandma’s'],
 'bg.map':['แผนที่ผ้า','Cloth map'],'bg.mapD':['ดูที่ช่องขายตั๋วแล้ว','Seen at the ticket window'],
 'bg.stamp':['ตรายางเช็คอิน','Check-in stamps'],'bg.stampD':['จากสมุดสะสม','From the stamp book'],
 'bg.corn':['ข้าวโพดต้มของยาย','Grandma’s boiled corn'],'bg.cornD':['ได้จากการไปหายาย','From visiting Grandma'],
 'bg.empty':['ว่าง','Empty'],
 'bg.note':['เหรียญและลูกแก้วเก็บบนเซิร์ฟเวอร์ ไม่อยู่ในกระติบนี้ · ของจริงที่ได้จากภารกิจจะมาพร้อมระบบเซิร์ฟเวอร์','Coins and marbles live on the server, not in this basket · real item rewards will arrive with the server system'],
 /* เพื่อน */
 'fr.title':['เพื่อน','Friends'],
 'fr.empty':['ยังไม่มีเพื่อนในฮับ','No friends in the hub yet'],
 'fr.body':['รายชื่อเพื่อนใช้ชุดเดียวกับเกมดีดลูกแก้ว · เพิ่มเพื่อนและชวนเล่นออนไลน์ได้ที่นั่น','Your friend list is shared with the marble game · add friends and invite them to play there'],
 'fr.rule1':['ในฮับไม่มีแชตพิมพ์ ใช้ท่าทางทักทายเท่านั้น (ปุ่ม ทักทาย ที่แถบล่าง)','There is no typed chat in the hub · say hello with gestures only (Wave button, bottom bar)'],
 'fr.rule2':['ผู้เล่นอายุต่ำกว่า 13 ปี เล่นโหมดปลอดภัย ไม่มีเพื่อนออนไลน์','Players under 13 use safe mode with no online friends'],
 'fr.rule3':['ไม่แสดงสถานะออนไลน์ของใครในฮับ','No one’s online status is shown in the hub'],
 'fr.safeT':['โหมดปลอดภัย','Safe mode'],
 'fr.safeB':['ผู้เล่นอายุต่ำกว่า 13 ปี หรือยังไม่ได้ระบุช่วงอายุ จะไม่เห็นรายชื่อเพื่อน สถานะออนไลน์ หรือการชวนเล่นในฮับ','Players under 13, or who haven’t chosen an age range, don’t see friend lists, online status or play invites in the hub'],
 'fr.safeN':['ยังเล่นลานดินและเดินเที่ยวหมู่บ้านได้ตามปกติ','You can still play at the dirt yard and explore the village as usual'],
 'fr.go':['ไปชวนเพื่อนเล่น','Go play with friends'],'fr.goNo':['ลานดิน · มินิเกม 1','Dirt yard · minigame 1'],
 /* แต่งตัว */
 'dr.title':['แต่งตัว','Dress up'],
 'dr.you':['ตัวละครของคุณ','Your character'],
 'dr.tone':['สีผิว','Skin tone'],
 'dr.hair':['ทรงผม','Hairstyle'],'dr.soon':['เร็วๆ นี้','Coming soon'],
 'dr.hairD':['จะเลือกได้เมื่อมีชิ้นผมในหน้าตัวละคร','Selectable once hair pieces arrive in the character page'],
 'dr.open':['เปิดหน้าตัวละคร','Open character page'],'dr.openNo':['เร็วๆ นี้','Soon'],
 'dr.note':['เปลี่ยนตัวละครและสีผิวได้ในหน้าตัวละครของเกมดีดลูกแก้ว · ร้านชุดจะขายในหน้านั้น','Change your character and skin tone in the marble game’s character page · clothes will be sold there'],
 /* ตลาด/บ้านยาย/ลานดิน */
 'mk.open':['แผงรับซื้อป้าคำเปิดทั้งวัน · แผงเครื่องจักสาน · ร้านชุด/ของใช้','Aunt Kham’s buying stall is open all day · wicker stall · clothes and household shops'],
 'mk.closed':['แผงรับซื้อป้าคำเปิดทั้งวัน · แผงเครื่องจักสาน · ร้านชุด/ของใช้','Aunt Kham’s buying stall is open all day · wicker stall · clothes and household shops'],
 'mk.soon':['เร็วๆ นี้','Coming soon'],
 'mk.i1':['ผ้าขาวม้า','Checkered cloth'],'mk.i1s':['ร้านชุด','Clothes shop'],'mk.i2':['กระติบข้าว','Sticky-rice basket'],'mk.i2s':['ของใช้','Household'],
 'mk.i3':['เมล็ดผัก','Vegetable seeds'],'mk.i3s':['สวนผัก','Vegetable garden'],'mk.i4':['ลูกแก้วลาย','Patterned marbles'],'mk.i4s':['ร้านลูกแก้ว','Marble shop'],
 'mk.note':['ร้านชุด/ของแต่งตัวจะขายในหน้าตัวละคร · ร้านลูกแก้วอยู่ในเกมดีดลูกแก้ว (ไม่มีปุ่มเติมเงินในฮับ)','Clothes are sold in the character page · the marble shop is in the marble game (no top-up buttons in the hub)'],
 'mb.body':['ลานดินใต้ต้นมะขาม เก่งกับข้าวฟ่างรออยู่ · เล่นกับบอทหรือชวนเพื่อนออนไลน์ได้ในเกมดีดลูกแก้ว','The dirt yard under the tamarind tree · Keng and Khaofang are waiting · play bots or invite online friends in the marble game'],
 'mb.c1':['เหรียญออกจากเซิร์ฟเวอร์','Coins come from the server'],'mb.c2':['ลูกแก้วและร้านเดิมใช้ได้','Your marbles and shop carry over'],
 'mb.play':['เล่นดีดลูกแก้ว','Play marbles'],'mb.playNo':['ลานดิน · มินิเกม 1','Dirt yard · minigame 1'],
 'ts.body':['ลานดินหน้าโรงเรียนเล็กๆ ขีดเส้นชอล์กไว้แล้ว · ทอยเหรียญให้ใกล้เส้นที่สุด เล่นกับเด็กในหมู่บ้านหรือชวนเพื่อนได้ในเกมทอยเส้น','The packed-earth yard in front of the little school, chalk line ready · toss closest to the line · play the village kids or invite friends in the line-toss game'],   /* B8d (r2: ลานโรงเรียน) */
 'ts.noRwd':['ตอนนี้ยังไม่มีคะแนนและรางวัล เล่นสนุกก่อนได้เลย · รางวัลเปิดเร็วๆ นี้','No points or rewards yet · play for fun · rewards coming soon'], 'ts.play':['เล่นทอยเส้น','Play line toss'],'ts.playNo':['ลานทอยเส้น · มินิเกม 2','Line toss yard · minigame 2'],
 /* ตั้งค่า */
 'st.title':['ตั้งค่า','Settings'],
 'st.q':['ระดับกราฟิก','Graphics level'],
 'st.qauto':['อัตโนมัติ','Auto'],'st.qautoS':['เลือกให้เอง','Picks for you'],'st.qhigh':['สูง','High'],'st.qhighS':['สวยสุด','Best looks'],'st.qmid':['กลาง','Medium'],'st.qmidS':['สมดุล','Balanced'],'st.qlow':['ต่ำ','Low'],'st.qlowS':['ลื่นสุด','Smoothest'],
 'st.qnow':['ตอนนี้: ระดับ <b>{t}</b>{a} · เงา {s} · แสงเรือง {p}','Now: <b>{t}</b> level{a} · shadows {s} · glow {p}'],'st.qauto2':[' (อัตโนมัติเลือก)',' (picked automatically)'],
 'st.qN':['อัตโนมัติ: เลือกระดับตามเครื่อง แล้วลดเองถ้าภาพกระตุก · เลือกเองแล้วจะไม่ลดให้ · มีผลทันที ไม่ต้องรีโหลด','Auto: picks a level for your device and lowers it if the picture stutters · a level you choose is kept · applies instantly, no reload'],
 'hud.gacha':['ตู้กาชา','Gacha'],'gp.title':['เลือกตู้กาชา','Choose a box'],'gp.load':['กำลังดูตู้…','Loading boxes…'],'gp.go':['เข้าตู้','Open'],'gp.soon':['เร็วๆ นี้','Coming soon'],'gp.closed':['ปิดอยู่','Closed'],
 'gp.items':['{n} ชิ้น','{n} items'],'gp.leg':['ตำนาน {p}','Legendary {p}'],'gp.odds':['ดูโอกาส','See odds'],'gp.one':['ครั้งละ','Per pull'],'gp.ten':['10 ครั้ง','10 pulls'],'gp.yai1':['หีบผ้าของยาย','Grandma’s cloth chest'],'gp.can1':['กระป๋องเหรียญ','Coin tin'],'gp.can1s':['ตราทอยเส้น · ตำนานล้วน','Toss-coin stamps · legendary only'],
 'gp.note':['ดูของที่ได้ โอกาส และราคาของแต่ละตู้ก่อนเลือก','Check what each box gives, the odds and the price before you pick'],
 'gc.entry':['หีบผ้าของยาย · สุ่มชุด','Grandma’s chest · outfit draw'],'gc.entryNo':['ใช้เหรียญในเกม','In-game coins'],'gc.fail':['เปิดหีบไม่ได้ ลองใหม่อีกครั้ง','Could not open the chest, try again'],
 'st.res':['ความละเอียดภาพ','Picture quality'],
 'st.auto':['อัตโนมัติ','Auto'],'st.autoS':['ปรับตามความลื่น','Adjusts to stay smooth'],
 'st.hdS':['720 เส้น · ลื่นสุด','720 lines · smoothest'],'st.fhdS':['1080 เส้น · คมสุด','1080 lines · sharpest'],
 'st.now':['ตอนนี้: ภาพ {w} × {h}','Now: {w} × {h}'],
 'st.shadow':['เงา','shadows'],'st.fx':['เอฟเฟกต์','effects'],'st.on':['เปิด','On'],'st.off':['ปิด','Off'],'st.full':['ครบ','full'],'st.low':['ลดแล้ว','reduced'],
 'st.autoN':['อัตโนมัติ: ถ้าภาพกระตุก จะลด<b>เอฟเฟกต์</b> → <b>เงา</b> ก่อน แล้วจึงลดเป็น HD · มีผลกับฮับและมินิเกมทุกตัว','Auto: if the picture stutters it lowers <b>effects</b> → <b>shadows</b> first, then drops to HD · applies to the hub and every minigame'],
 'st.vib':['สั่นเมื่อกดปุ่ม','Vibrate on tap'],
 'st.snd':['เสียง','Sound'],'st.sndAll':['เสียงทั้งหมด','All sound'],'st.sndAmb':['ไม่เอาดนตรี','No music'],'st.sndOff':['ปิดเสียง','Mute'],
 'st.sndN':['เสียงไม้ กระดิ่ง ฝน และหวูดรถไฟ สร้างในเครื่อง ไม่ต้องดาวน์โหลด','Wood, bell, rain and train-whistle sounds are made on your device · nothing to download'],
 'st.lang':['ภาษา','Language'],'st.th':['ไทย','ไทย'],'st.en':['English','English'],
 'st.acct':['บัญชี','Account'],'st.name':['ชื่อ','Name'],'st.band':['ช่วงอายุ','Age group'],
 'band.u13':['ต่ำกว่า 13 ปี (โหมดปลอดภัย)','Under 13 (safe mode)'],'band.t13_19':['13–19 ปี','13–19'],'band.a20':['20 ปีขึ้นไป','20 and over'],'band.none':['ยังไม่ระบุ','Not set'],
 'ac.pending':['บันทึกในเครื่องแล้ว {n} รายการ · จะส่งขึ้นเซิร์ฟเวอร์เมื่อพร้อม','{n} item(s) saved on this device · will be sent to the server when ready'],
 'ac.authWait':['กำลังเชื่อมบัญชีเดิม · เล่นต่อได้เลย ข้อมูลจะซิงก์เอง','Connecting your account · keep playing, it will sync'],
 'ac.ready':['เชื่อมบัญชีเกมดีดลูกแก้วแล้ว','Linked to your marble-game account'],'ac.local':['เล่นแบบในเครื่อง','Playing on this device only'],
 'ac.link':['ผูกบัญชี Google / ชื่อผู้ใช้ ทำได้ในเกมดีดลูกแก้ว (ใช้บัญชีเดียวกัน)','Link a Google account / username in the marble game (same account)'],
 'hp.btn':['วิธีเล่น','How to play'],'hp.btnNo':['กติกาหมู่บ้านและอาชีพ','Village and jobs'],'hp.title':['วิธีเล่น','How to play'],
 'hp.lead':['แตะหัวข้อเพื่อเปิดอ่าน · ข้อความหน้านี้เป็นภาษาไทย','Tap a title to read · this page is in Thai'],'hp.fail':['เปิดหน้าวิธีเล่นไม่ได้ ลองใหม่อีกครั้ง','Could not open the guide, try again'],
 'st.replay':['ดูฉากเปิดเรื่อง','Watch the opening again'],
 /* ป้ายตั้งค่าความละเอียดใช้ HD/FHD ตามเดิม */
 'ac.nameBad':['ชื่อที่เคยใช้ใช้ต่อไม่ได้ ({why}) · ตั้งชื่อใหม่ได้ในหน้าสร้างตัวละคร','Your previous name can’t be kept ({why}) · pick a new one in the character page'],
 'ac.why.taken':['มีบัญชีอื่นใช้อยู่','used by another account'],'ac.why.bad':['ไม่ผ่านตัวกรองชื่อ','didn’t pass the name filter'],'ac.why.other':['ไม่ผ่านการตรวจ','not accepted'],
 'ac.recFound':['พบบัญชีเดิมของชื่อนี้ที่กู้ได้ {n} บัญชี · เหรียญและของจะย้ายมาเมื่อคุณกดยืนยันเท่านั้น','Found {n} earlier account(s) for this name · coins and items move only after you confirm'],
 'ac.recWait':['พบบัญชีเดิม แต่จะกู้ได้หลังเวลา {at}','An earlier account was found, but it can be recovered after {at}'],
 'ac.recAsk':['กู้บัญชีเดิม','Recover old account'],'ac.recAskNo':['ต้องยืนยันก่อน','Needs confirmation'],
 'rc.title':['กู้บัญชีเดิม','Recover old account'],
 'rc.body':['ระบบจะย้ายเหรียญ ของ และชื่อจากบัญชีเดิม (หลักฐาน = ชื่อ + กุญแจลับในเครื่องนี้) มาไว้กับบัญชีนี้ · ทำได้ครั้งเดียว ย้อนกลับไม่ได้','This moves the coins, items and name from the old account (proof = your name + the secret key on this device) to this account · one time only, cannot be undone'],
 'rc.go':['ยืนยันกู้บัญชี','Confirm recovery'],'rc.goNo':['ครั้งเดียว','One time'],'rc.busy':['กำลังกู้…','Recovering…'],
 'rc.cancel':['ยกเลิก','Cancel'],
 'rc.ok':['<b>กู้บัญชีแล้ว</b><br>เหรียญ {c} · ของ {i}','<b>Account recovered</b><br>Coins {c} · items {i}'],
 'rc.fail':['<b>กู้ไม่สำเร็จ</b><br>ลองใหม่ภายหลัง','<b>Recovery failed</b><br>Please try again later'],
 'sh.close':['ปิด','Close']
};
/* ---------- ข้อความไทยที่ฉากของ P1 ส่งมาตรงๆ → English (เรียงยาว→สั้นอัตโนมัติ) ---------- */
var LIT=[
 ['ชุมทางสี่ภาค','Four Regions Junction'],['ฝนทั้งเมือง','City-wide rain'],['ย่านเหนือ','North quarter'],['ย่านอีสาน','Isan quarter'],['ย่านกลาง','Central quarter'],['ย่านใต้','South quarter'],
 ['ร้านผ้า แต่งตัว','Fabric shop · dress up'],['ทางไปบ้านยาย','The way to Grandma’s'],['ตลาดริมคลอง','Canal market'],['จอหนัง มินิเกม','Shadow screen · minigames'],
 ['แตะพื้นเพื่อลงไปเดิน · ลากเพื่อหมุนดู','Tap the ground to walk there · drag to look round'],['แตะพื้น หรือกดปุ่มลงเดิน','Tap the ground, or press Walk down'],['ลงเดิน','Walk down'],
 ['ถึงชุมทางสี่ภาคแล้ว','You have reached Four Regions Junction'],['ยายรออยู่ที่บ้านในหมู่บ้านอีสาน','Grandma is waiting at her house in the Isan village'],
 ['(วันละ 1–2 ช่วง)','(1–2 times a day)'],['ทุกคนหลบใต้ชายคา','Everyone shelters under the eaves'],['อีก ','in '],['นาที','min'],[' คนรอ',' waiting'],
 ['เลื่อนล้อเมาส์ซูม · กด C แล้วใช้ WASD เดิน','Scroll to zoom · press C then WASD to walk'],['แตะพื้นหรือลากเพื่อเดิน · คลิกขวาลากเพื่อหันกล้อง','Click or drag to walk · drag with the right button to turn the view'],
 ['ชวนดีดลูกแก้ว','Invite to marbles'],['ดูแผนที่ผ้า','See the cloth map'],['คุยกับยาย','Talk to Grandma'],
 ['ตรงนั้นเดินไปไม่ได้','You can’t walk there'],['ลงไปเดินก่อน แล้วโบกมือทักเพื่อนได้','Walk down first, then you can wave to friends'],
 ['“ยายกลับไปรอที่บ้านในหมู่บ้านอีสานเด้อ ขึ้นรถไฟที่ช่องตั๋วเลย”','“I’ll wait at home in the Isan village. Take the train at the ticket window.”'],
 ['ช่องขายตั๋ว','Ticket window'],['ช่องตั๋ว','Ticket window'],['สถานี','Station'],['ลานลูกแก้ว','Marble yard'],
 ['บ้านหนองบัว · อุดรธานี','Nong Bua village · Udon Thani'],['บ้านหนองบัว','Nong Bua village'],['แดดเย็น หลังฝน','Evening sun after the rain'],
 ['แตะพื้นเพื่อเดิน · แตะป้ายเพื่อไปที่นั่น','Tap the ground to walk · tap a sign to go there'],['เช็คอินแล้ว','Checked in'],
 ['กลับมาจากลานดินแล้ว','Back from the dirt yard'],['ยายต้มข้าวโพดไว้ให้ที่บ้าน','Grandma boiled corn for you at home'],
 ['บ้านยาย','Grandma’s house'],['ลานดิน','Dirt yard'],['ดีดลูกแก้ว','Marble flick'],['ตลาดนัด','Evening market'],['ทุ่งนา','Rice fields'],['เร็วๆ นี้','Coming soon'],
 ['ป้ายรถ','Bus stop'],['กลับชุมทาง','Back to the junction'],['หลานมาแล้ว! มาหายายก่อน','You’re here! Come see me first'],['ไปเล่นลูกแก้วกับเพื่อนสิ','Go play marbles with your friends'],
 ['กินข้าวโพดก่อนไหม','Want some corn first?'],['เล่นดีดลูกแก้ว','Play marbles'],['หมู่บ้าน → ชุมทาง','Village → Junction'],[' · อาชีพแรกจะเปิดในรุ่นถัดไป',' · the first job opens in the next version'],
 ['ขึ้นรถไฟไปอีสาน','Take the train to Isan'],['แง้มดู','Peek'],['แตะแง้มดู','Tap to peek'],['ภาคเหนือ','North'],['ภาคกลาง','Central'],['ภาคใต้','South'],['ภาคอีสาน','Isan'],['ตะวันออก','East'],
 ['ดอย หมอก ผ้าตีนจก','Mountains, mist, Tin Chok cloth'],['คลอง ตลาดน้ำ ทุ่งข้าว','Canals, floating market, rice fields'],['ทะเล หนังตะลุง','Sea, shadow puppets'],['ผลไม้ ริมทะเล','Fruit, seaside'],
 ['ลมเย็น','Cool breeze'],['แดดจ้า 33°','Sunny 33°'],['เปิดแล้ว','Open'],['คุณอยู่ที่นี่','You are here'],['ไปหมู่บ้านยาย','Go to Grandma’s village'],['ชุมทาง → บ้านยาย','Junction → Grandma’s'],['ชุมทาง','Junction'],
 ['ปิดเทอม กลับบ้านยาย','School break · back to Grandma’s'],['ข้าม','Skip'],
 ['“ปิดเทอมแล้ว… รถไฟขบวนนี้<br>พาเรากลับบ้านยาย”','“School’s out… this train<br>takes us back to Grandma’s.”'],
 ['“มาแล้วบ่ หลานยาย<br>ฝนตกพอดีเลย มาหลบใต้ชายคาก่อน”','“You’re here, grandchild!<br>Perfect timing for the rain. Come shelter under the eaves.”'],
 ['“มาเล่นนำกันบ่ ขาดอีกคนพอดี”','“Come play with us! We need one more.”'],
 ['ทะเลหมอกยามเช้า','Morning sea of mist'],['ทุ่งดอกกระเจียว','Krachiao flower field'],['นาขั้นบันได','Terraced rice fields'],['สามพันโบก','Sam Phan Bok'],['ตลาดน้ำ','Floating market'],['สะพานข้ามโขง','Mekong bridge'],
 ['ชื่อต้องยาว 2–16 ตัว','Name must be 2–16 characters'],['ใช้ได้เฉพาะ ไทย อังกฤษ ตัวเลข ช่องว่าง _ -','Only Thai, English, digits, spaces, _ and - are allowed'],
 ['ชื่อนี้มีคนใช้แล้ว ลองชื่ออื่น','This name is taken · try another'],['ชื่อนี้ใช้ไม่ได้ ลองชื่ออื่น','This name can’t be used · try another'],['ตั้งชื่อบ่อยเกินไป รอสักครู่','Too many name attempts · wait a moment'],['ชื่อไม่ถูกรูปแบบ','Invalid name format'],
 ['กำลังพาตัวละครขึ้นรถไฟ…','Boarding your character…'],['ถัดไป: ','Next: '],['ออกเดินทาง','Depart'],['ไปลานดิน · ดีดลูกแก้ว','To the dirt yard · marbles'],['มินิเกม 1','Minigame 1'],['ตอกแล้ว','Punched'],
 ['ตั้งค่า','Settings'],['ยายฝากไว้วันนี้','Grandma’s errands today'],['สมุดสะสม','Stamp book'],['เพื่อน','Friends'],['กระติบ','Basket'],['แต่งตัว','Dress up'],
 ['กำลังเตรียมรถไฟ…','Getting the train ready…'],['ยายกำลังนึ่งข้าวเหนียว…','Grandma is steaming the sticky rice…'],['รถไฟกำลังเข้าชุมทาง…','The train is pulling into the junction…'],['โหลดไม่สำเร็จ · แตะเพื่อลองใหม่','Loading failed · tap to retry'],
 ['เหนือ','North'],['อีสาน','Isan'],['กลาง','Central'],['ใต้','South'],['ยาย','Grandma'],['เก่ง','Keng']
].sort(function(a,b){return b[0].length-a[0].length;});
/* ---------- ภาษา ---------- */
var lang=null;
G.lang=function(){if(lang)return lang;var h=G.S&&G.S.hub?G.S.hub():{};lang=h.lang=='en'?'en':'th';return lang;};
G.setLang=function(l){l=l=='en'?'en':'th';if(l===lang&&G.S.hub().lang===l)return;lang=l;G.S.patchHub(function(h){h.lang=l;});document.documentElement.lang=l;
 try{document.dispatchEvent(new CustomEvent('h1-lang',{detail:l}));}catch(e){}};
/* DESK2: คอม (เมาส์ละเอียด + hover) = ข้อความ "แตะ/ปัด" เป็น "คลิก/ลาก" (Click/Drag) · มือถือ/แท็บเล็ต (pointer:coarse) ไม่เปลี่ยนเลย · ตัดสินที่อุปกรณ์ ไม่ใช่ความกว้างจอ */
var PCQ=window.matchMedia?window.matchMedia('(pointer: fine)'):null,PCA=window.matchMedia?window.matchMedia('(any-pointer: coarse)'):null;
G.PC=function(){return !!(PCQ&&PCQ.matches&&!(PCA&&PCA.matches)&&!(navigator.maxTouchPoints>0)&&!('ontouchstart' in window));};   /* L8: เงื่อนไขเดียวกับ desk.html ของเกมดีด (D1) */
function pc(s){if(!G.PC())return s;if(G.lang()=='en')return s.replace(/\bTap\b/g,'Click').replace(/\btap\b/g,'click').replace(/\bSwipe\b/g,'Drag').replace(/\bswipe\b/g,'drag');
 return s.replace(/แตะ/g,'คลิก').replace(/ปัด(?=หน้าจอ)/g,'ลากเมาส์บน').replace(/ปัด/g,'ลาก');}
G.T=function(k,p){var d=D[k];if(!d){if(window.console)console.warn('T: ไม่มีคีย์',k);return k;}var s=d[G.lang()=='en'&&d[1]!=null?1:0];
 return pc(p?s.replace(/\{(\w+)\}/g,function(m,n){return p[n]==null?m:p[n];}):s);};
G.tr=function(s){if(s==null||typeof s!='string'||!/[฀-๿]/.test(s))return s;if(G.lang()!='en')return pc(s);
 for(var i=0;i<LIT.length;i++){if(s.indexOf(LIT[i][0])>=0)s=s.split(LIT[i][0]).join(LIT[i][1]);}return pc(s);};
G.STR={D:D,LIT:LIT};
/* หน้าโหลดทั้งหน้า (ตรวจ H1 ข6): หัวตอน ชื่อเกม ป้ายสาย คำแนะนำยาย ท้ายหน้า — แปลเฉพาะ text node (คงแท็ก/#ava ที่สคริปต์ใน index.html เติมทีหลัง) */
var LD_EN=[['.logo .t1','ตอนที่ 1 · กลับบ้านยาย','Episode 1 · Back to Grandma’s'],['.board h1','ปิดเทอม|ที่บ้านยาย','School Break|at Grandma’s'],['.logo .t2','รถไฟสายสี่ภาค','The Four Regions Line'],
 ['.tip b','ยายฝากบอก','Grandma says'],['.tip','ปัดหน้าจอเพื่อหมุนชุมทาง แตะธงผ้าของแต่ละย่านเพื่อลงไปเดินเล่น','swipe to turn the junction, tap a quarter’s cloth flag to walk around'],
 ['.foot','รุ่นทดลอง H1 · เหมาะกับผู้เล่นอายุ 13 ปีขึ้นไป','Preview H1 · for players aged 13 and over']];
G.trLoading=function(){var L=document.getElementById&&document.getElementById('loading');if(!L)return 0;var n=0;
 if(G.lang()!='en'){if(G.PC()){var tp=L.querySelector('.tip');if(tp)for(var c=tp.firstChild;c;c=c.nextSibling)if(c.nodeType===3&&/แตะ|ปัด/.test(c.nodeValue)){c.nodeValue=pc(c.nodeValue);n++;}}return n;}
 LD_EN.forEach(function(r){var el=L.querySelector(r[0]);if(!el)return;var th=r[1].split('|'),en=r[2].split('|'),k=0;
  for(var c=el.firstChild;c;c=c.nextSibling){if(c.nodeType!==3)continue;var t=c.nodeValue,tt=t.trim();if(!tt)continue;
   var i=th.indexOf(tt.replace(/^·\s*/,''));if(i<0)continue;c.nodeValue=pc(t.replace(th[i],en[i]));n++;k++;}});
 document.title=G.lang()=='en'?'School Break at Grandma’s':document.title;return n;};
/* หน้าโหลด (index.html/app.js ของ P1 ตั้งข้อความไทย) → ดักแล้วแปลตามภาษาที่เก็บไว้ ไม่ต้องแก้ไฟล์ของ P1 */
try{G.trLoading();}catch(e){}
(function(){var e=document.getElementById&&document.getElementById('ldLbl');if(!e||!window.MutationObserver)return;
 var fix=function(){if(G.lang()!='en')return;var t=G.tr(e.textContent);if(t!==e.textContent)e.textContent=t;};
 new MutationObserver(fix).observe(e,{childList:true,characterData:true,subtree:true});fix();document.documentElement.lang=G.lang();})();
})();
