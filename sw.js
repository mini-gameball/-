// Service worker: ทำให้ติดตั้งลงหน้าจอได้ + เล่นออฟไลน์ได้ (แคชไฟล์เกม)
const VERSION = '5.35.0';
// ร3-ข4: แคชแยกตามหน้า — /test/ ใช้คำนำหน้า marble-test- เสมอ (คำนวณจาก scope · ใช้ไฟล์ sw.js เดียวกันได้ทั้งสองที่) · ลบเฉพาะแคชคำนำหน้าของตัวเอง
//   (CacheStorage แยกตาม origin ไม่ใช่ scope → เดิม /test/ กับหน้าจริงลบแคชของกันและกัน)
const PREFIX = /\/test\/$/.test(new URL(self.registration.scope).pathname) ? 'marble-test-' : 'marble-';
const CACHE = PREFIX + VERSION;
const mine = k => k.indexOf(PREFIX) === 0 && (PREFIX === 'marble-test-' || k.indexOf('marble-test-') !== 0);
const UPG = './__mgb_upgrade__';                 // ป้ายในแคชใหม่: ติดตั้งทับรุ่นก่อน (มี SW ตัวก่อนทำงานอยู่) = ต้องรีโหลดหน้าเก่าตอน activate
const ASSETS = [
  './', './index.html', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon.ico', './favicon-32.png',
  'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js',
  'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'
];
// โฮสต์ของ Firebase/Google — ต้องผ่านตรงไปเน็ตเวิร์กเสมอ (ห้ามแคช ไม่งั้นข้อมูลเรียลไทม์ค้าง)
const BYPASS = /(^|\.)(firebaseio\.com|firebasedatabase\.app|googleapis\.com|google\.com|gstatic\.com)$/i;
// เก็บลงแคชได้เฉพาะไฟล์ของเกมเอง + three.js จาก CDN · คำตอบสำเร็จเท่านั้น · ไม่เก็บ URL ที่มี ?query (เช่น ?b= ?fbclid=) กันแคชบวม/ของค้าง
const CACHE_HOSTS = [self.location.hostname, 'cdn.jsdelivr.net', 'unpkg.com'];
// H1-P5: ฮับ "ปิดเทอมที่บ้านยาย" (<scope>hub/ เช่น /-/hub/ · /-/test/hub/) — ไม่แคช ไม่ตอบแทน (ฮับอัปเดตแยกจากเกม · ออฟไลน์ต้องไม่กลายเป็นหน้าเกม)
const HUB_PATH = new URL('hub/', self.registration.scope).pathname;
// 5.28.9: มินิเกมที่อยู่ใต้ scope เดียวกัน (ทอยเส้น <scope>toss/) — ไม่แคช ไม่ตอบแทน แบบเดียวกับฮับ (เดิมแคชไว้ → เปิดได้แต่รุ่นเก่า)
// 5.32.0: หน้าทดสอบ (<scope>test/) มี sw ของตัวเอง — ตัวของหน้าจริงไม่ตอบแทนและไม่เก็บไฟล์ของหน้านั้น (ครั้งแรกที่เปิด /test/ ยังอยู่ใต้ scope ของหน้าจริง)
const SIDE_PATHS = [HUB_PATH, new URL('toss/', self.registration.scope).pathname, new URL('test/', self.registration.scope).pathname];

// ร3-ข5: index.html ที่ดึงมาต้องเป็นรุ่นเดียวกับ sw.js นี้ (<meta name="mgb-ver" content="VERSION"> ที่ build.py ใส่) — ไม่ตรง/ดึงไม่ได้
//   = ไม่ติดตั้ง (โยน) → ไม่มี skipWaiting / ไม่ขึ้นป๊อปอัพ / ไม่รีโหลด · SW ตัวเดิมทำงานต่อ · เบราว์เซอร์ลองใหม่ตอนเช็กอัพเดตรอบหน้า
//   (กันอัปโหลด sw.js ก่อน index.html / CDN ค้าง แล้วแคชรุ่นใหม่เก็บหน้าเก่าไว้ถาวร)
// ร3-ข4: "อัพเกรด" ตัดสินจาก self.registration.active ตอน install (มี SW ตัวก่อน) ไม่ใช่จากชื่อแคช
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const upgrading = !!self.registration.active;
    let page = null;
    try {
      const r = await fetch(new Request('./index.html', { cache: 'reload' }));
      if (r && r.ok && (await r.clone().text()).indexOf('<meta name="mgb-ver" content="' + VERSION + '">') >= 0) page = r;
    } catch (err) { page = null; }
    if (!page) { await caches.delete(CACHE); throw new Error('index.html ยังไม่ใช่รุ่น ' + VERSION); }
    const c = await caches.open(CACHE);
    // ร31-ข1: './' (start_url / เปิดจากโฮม) ใช้หน้าเดียวกับ index.html ที่ตรวจรุ่นแล้ว — ไม่ดึง './' แยก (กัน CDN ส่งหน้าเก่ามา)
    await c.put('./', page.clone());
    await c.put('./index.html', page);
    // v5.27.1 (FIX527): ไฟล์ที่มีเลขรุ่นใน URL (three@0.128.0 บน CDN · ไม่เปลี่ยนตลอดไป) คัดจากแคชรุ่นก่อน ไม่ดาวน์โหลดซ้ำ ~650KB → ติดตั้งเสร็จเร็วขึ้น = เห็นหน้าเก่าสั้นลง
    await Promise.allSettled(ASSETS.filter(u => u !== './index.html' && u !== './').map(async u => {
      if (/@\d+\.\d+\.\d+\//.test(u)) { const old = await caches.match(u); if (old && old.ok) return c.put(u, old); }
      return c.add(new Request(u, { cache: 'reload' }));
    }));
    if (upgrading) await c.put(UPG, new Response('1')); else await c.delete(UPG);
    await self.skipWaiting();
  })());
});
// v5.23.4 (U1): รุ่นใหม่ทำงานแล้ว → รีโหลดหน้าเกมที่ยังเปิดโค้ดเก่าค้างไว้ "เอง" ทันที (ไม่รอผู้เล่นกดปุ่ม "อัพเดตเลย" ของโค้ดเก่า
//   ซึ่งออกจากระบบบัญชีนิรนาม → เหรียญหลุด) · ทำเฉพาะตอนอัพเกรดจากรุ่นก่อน (ป้าย UPG จาก install) — เข้าเว็บครั้งแรกไม่รีโหลด
//   ทำครั้งเดียวต่อการ activate (หน้าที่โหลดใหม่ลงทะเบียน sw.js รุ่นเดิม = ไม่มี activate ซ้ำ = ไม่วน)
//   เฉพาะหน้าที่ SW ตัวนี้คุม (ไม่ใช้ includeUncontrolled → หน้า /test/ กับหน้าจริงที่ scope ต่างกันไม่รีโหลดข้ามกัน)
//   ยอมให้คนที่กำลังแข่งออนไลน์หลุดห้อง 1 ครั้ง (เจ้าของเลือก 1 ธ.ค. 2026) · แอป Android ไม่ใช้ SW (app-shell คืนการลงทะเบียนปลอม)
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    const upgrade = !!(await c.match(UPG));
    if (upgrade) await c.delete(UPG);                                         // ครั้งเดียวต่อการติดตั้ง
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k !== CACHE && mine(k)).map(k => caches.delete(k)));
    await self.clients.claim();
    if (!upgrade) return;
    // 5.35.0: ฮับ ทอยเส้น และหน้าทดสอบ (SIDE_PATHS) ไม่ใช่หน้าของเกมนี้ ไฟล์ก็ไม่ได้มาจากแคชนี้ → ไม่ถามและไม่รีโหลด (เดิม: เกมทอยเส้นที่กำลังเล่นอยู่โดนรีโหลด แล้วถูกนับว่าออกกลางเกม)
    const own = c => { try { const p = new URL(c.url).pathname; return !SIDE_PATHS.some(s => p.indexOf(s) === 0); } catch (err) { return true; } };
    const list = (await self.clients.matchAll({ type: 'window' })).filter(own);
    // v5.27.1 (FIX527): ถามหน้าก่อน — หน้า 5.27.1+ (มีประตูอัปเดต upd_gate) ตอบ "จัดการเอง" ภายใน 700 มส. → หน้ารีโหลดเองตอนว่าง (ไม่ใช่กลางแมตช์ · มีแผ่นโหลดแทนหน้าเก่า)
    //   หน้าที่ไม่ตอบ (รุ่นก่อน 5.27.1 / กำลังโหลดหนัก) = รีโหลดให้แบบเดิม (U1) · รอสั้นๆ ได้: หน้าที่รีโหลดเองรอ activate จบก่อนเท่านั้น ไม่ค้าง
    const ask = c => new Promise(res => {
      let done = false; const fin = v => { if (!done) { done = true; res(v); } };
      try { const ch = new MessageChannel(); ch.port1.onmessage = ev => fin(!!(ev.data && ev.data.handled)); c.postMessage({ type: 'mgb-upgrade', ver: VERSION }, [ch.port2]); } catch (err) { fin(false); }
      setTimeout(() => fin(false), 700);
    });
    const handled = await Promise.all(list.map(ask));
    // ห้าม await การ navigate ใน waitUntil: คำขอโหลดหน้าใหม่ต้องผ่าน fetch ของ SW ตัวนี้ ซึ่งรอให้ activate จบก่อน = ค้างตาย (deadlock)
    list.forEach((c, i) => { if (handled[i]) return; try { c.navigate(c.url).catch(() => { }); } catch (err) { } });
  })());
});
self.addEventListener('message', e => {
  if (e.data === 'skipWaiting') self.skipWaiting();
  else if (e.data && e.data.type === 'getVersion' && e.ports && e.ports[0]) e.ports[0].postMessage(VERSION);
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  let host = '', search = '';
  let path = '';
  try { const u = new URL(e.request.url); host = u.hostname; search = u.search; path = u.pathname; } catch (err) { }
  if (host === self.location.hostname && SIDE_PATHS.some(p => path.indexOf(p) === 0)) return;
  // ปล่อยคำขอ Firebase/Google ผ่านตรงทั้งหมด — รวม gstatic (SDK) ด้วย
  // (ห้ามแคช SDK: เคยทำให้ได้ของค้าง/เวอร์ชันไม่ตรงกันตอนอัพเดต แล้วต่อฐานข้อมูลไม่ได้)
  if (BYPASS.test(host)) return;
  // ตัวหน้าเกม: ถ้าเครื่องทิ้งแคชของเกมไป ให้ถามเซิร์ฟเวอร์เสมอ ไม่หยิบหน้ารุ่นก่อนจากแคชธรรมดาของเบราว์เซอร์ (อยู่ได้ ~10 นาทีหลังอัปเดต)
  const page = host === self.location.hostname && (e.request.mode === 'navigate' || /\/(index\.html)?$/.test(path));
  e.respondWith(
    // ดูแคชของตัวเองเท่านั้น: หน้าทดสอบกับหน้าจริงอยู่โดเมนเดียวกัน ถ้าค้นทุกแคชจะได้หน้าเก่าค้างตลอด (พบ 24 ธ.ค.)
    caches.match(e.request, { cacheName: CACHE }).catch(() => undefined).then(hit => hit || fetch(page ? new Request(e.request, { cache: 'no-cache' }) : e.request).then(resp => {
      if (resp && resp.ok && !search && CACHE_HOSTS.indexOf(host) >= 0) {
        const cp = resp.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)).catch(() => {});
      }
      return resp;
    }).catch(() => caches.match('./index.html', { cacheName: CACHE })))
  );
});
