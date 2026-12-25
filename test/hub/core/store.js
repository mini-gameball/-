/* ที่เก็บในเครื่อง (localStorage) — ทุกคีย์ต้องลงทะเบียนในตาราง KEYS นี้ และใน CONTRACT.md §8
   กลุ่ม marble.* = คีย์เดิมของเกมดีดลูกแก้ว (โดเมนเดียวกัน ใช้ร่วมกัน ห้ามเปลี่ยนรูปแบบ)
   กลุ่ม mgb.*    = ค่าตั้งกลางทุกเกม (ฮับเป็นคนตั้ง มินิเกมอ่าน)
   กลุ่ม hub.*    = ของฮับเอง
   นอกตาราง: sessionStorage 'rdy.snap.<uid>' (ui/ready.js · ภาพถ่ายแปลง/ช่องอาชีพสำหรับกระดิ่ง "พร้อมเก็บ" · อายุ ≤10 นาที · ไม่ผ่าน G.S.raw เพราะเป็น sessionStorage + คีย์ต่อ uid) */
(function(){
var G=window.G=window.G||{};
var KEYS={
 'marble.online.name':'ชื่อผู้เล่น (เกมเดิมเขียน · ฮับเขียนเมื่อจองชื่อสำเร็จ)',
 'marble.ab':'ช่วงอายุ {b:u13|t13_19|a20, t, uid}',
 'marble.abSync':"'0' = ช่วงอายุยังไม่ได้ส่งเซิร์ฟเวอร์ (safety.html ของเกมเดิมก็ซิงก์ตามธงนี้)",
 'marble.av.b':'ตัวละครพื้นฐาน kla|keng|fang|oi (charpage v5.26)',
 'marble.av.k':'สีผิว light|tan|deep|dark',
 'marble.cosCache':'§20 ของที่ใส่ไว้ (เกมดีดเขียน · ฮับอ่าน/เขียน o และ av เท่านั้น ไม่แตะคีย์อื่น) JSON {m,ax,fx,fxLv, o:{ช่อง:id o_*}, av:{b,k}} — ภาพอย่างเดียว เซิร์ฟเวอร์ตัดสินเสมอ (engine/wear.js)',
 'marble.blk':'รายชื่อ uid ที่บล็อก JSON [uid] (เกมดีด/ทอยเส้นเขียน · ฮับอ่านอย่างเดียว: กระดิ่งปฏิเสธคำเชิญจากคนที่บล็อกเงียบๆ)',
 'marble.rank.seenWk':'ประกาศลีกสัปดาห์ที่เห็นแล้ว (เกมดีดเขียน · กระดิ่งฮับเขียนคีย์เดียวกันตอนเปิดดู)',
 'marble.rank.seenStart':'ประกาศวันเริ่มฤดูที่เห็นแล้ว (เหมือนกัน)',
 'marble.playerKey':'กุญแจเครื่อง (ทางเก่าของชื่อ)',
 'marble.nameSecret':'กุญแจลับของชื่อ v5.17',
 'marble.nk':"'1' = เขียน nameKeys สำเร็จแล้ว",
 'mgb.res':'ความละเอียด auto|hd|fhd (mgb_res.js)',
 'mgb.q':'ระดับภาพ auto|high|mid|low (mgb_res.js · CONTRACT §16)',
 'mgb.vib':"สั่นเมื่อกด '1'|'0' (ค่าเริ่มต้น '1')",
 'mgb.ann':'ประกาศในเกม JSON {id, d:วันที่ (เวลาไทย) ที่ป๊อปอัปขึ้นเองล่าสุด, off:1 = ไม่ต้องแสดงอีก, seen:1 = เคยเห็นแล้ว (จุดแดงกระดิ่งดับ)} · ฮับ (ui/ann.js) และเกมดีดลูกแก้วใช้ร่วมกัน · id เปลี่ยน = เริ่มใหม่',
 'mgb.snd':"เสียง all|amb|off (ค่าเริ่มต้น all)",
 'hub.v1':'สถานะฮับ JSON {seenOpening, lang:th|en, profile:{done,b,k,band,name,nameBad?:{n,why:bad|taken,t}}, quests, stamps}',
 'h2.v1':'H2 UI เท่านั้น JSON {seenTut, mgSeen:{plant,water,weed,bird,harvest}, lastVisit(ms เวลาเซิร์ฟเวอร์)} — ไม่มีสถานะเกม (CONTRACT §17.2)',
 'h2.deco.v1':'ของแต่งบ้านยายที่วางไว้ (ภาพอย่างเดียว · CONTRACT §20) JSON {v:1, u:uid|null, h:{slot:id}} — ไม่ใช่สิทธิ์/เหรียญ · เซิร์ฟเวอร์ตัดสินเสมอ · ปิดสวิตช์ H2/เปลี่ยนบัญชี = ล้าง (ui/deco_cache.js)',
 'hub.view':'ชุมทาง: มุมที่เลือกครั้งล่าสุด over|walk (scenes/hub.js · ค่าเริ่ม over)',
 'hub.cam':'มุมกล้องตอนเดิน top|tps|fps (engine/cam3.js · ค่าเริ่ม top = มุมสูงเดิม)',
 'hub.sync':'คิวซิงก์ JSON [{op:check|name|band|av, data, t, uid?, n?, at?, e?}] — งานที่เซิร์ฟเวอร์ยังไม่รับ (ฟังก์ชันยังไม่ deploy/ออฟไลน์) · uid = บัญชีเจ้าของ (ผูกตอนล็อกอินแรกถ้าเกิดก่อนรู้ uid) · n/at/e = ครั้งที่ล้ม/เวลาลองใหม่/รหัสผิดพลาด'
};
var mem={};
function raw(k,v){
 if(!KEYS[k])console.warn('store: คีย์ไม่ได้ลงทะเบียน',k);
 try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,String(v));}
 catch(e){if(v===undefined)return mem[k]==null?null:mem[k];if(v===null)delete mem[k];else mem[k]=String(v);}
 return v;}
G.S={KEYS:KEYS,raw:raw,
 json:function(k,v){if(v===undefined){try{return JSON.parse(raw(k)||'null');}catch(e){return null;}}return raw(k,v===null?null:JSON.stringify(v));},
 hub:function(){var h=G.S.json('hub.v1');if(!h||typeof h!='object')h={};h.profile=h.profile||{};h.quests=h.quests||{};return h;},
 saveHub:function(h){G.S.json('hub.v1',h);},
 patchHub:function(fn){var h=G.S.hub();fn(h);G.S.saveHub(h);return h;},
 vib:function(v){if(v===undefined)return raw('mgb.vib')!=='0';raw('mgb.vib',v?'1':'0');},
 snd:function(v){if(v===undefined){var s=raw('mgb.snd');return s=='amb'||s=='off'?s:'all';}raw('mgb.snd',v);}};
})();
