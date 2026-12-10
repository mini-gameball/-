/* ทอยเส้น · ตัวโหลดหน้า (TS.boot) — จอโหลด HTML/CSS ขึ้นก่อน three · โหลดสคริปต์ตามลำดับพร้อมแถบความคืบหน้า
   รายการสคริปต์อยู่ใน TOSS_CFG.scripts (dev: แยกไฟล์ · dist: three + toss.js ไฟล์เดียว) · sri = ตรวจ integrity */
(function () {
  'use strict';
  var TS = window.TS = window.TS || {};
  var bar = document.querySelector('#loading .bar i'), msg = document.querySelector('#loading .msg');
  var B = TS.boot = {
    prog: function (f, m) { if (bar) bar.style.width = Math.round(Math.max(0, Math.min(1, f)) * 100) + '%'; if (m && msg) msg.textContent = m; },
    done: function () { B.prog(1); var l = document.getElementById('loading'); if (l) { l.classList.add('out'); setTimeout(function () { l.style.display = 'none'; }, 400); } B.ready = true; B.readyAt = Math.round(performance.now()); },
    fail: function (e) { if (msg) msg.textContent = 'โหลดไม่สำเร็จ — ตรวจเน็ตแล้วลองใหม่'; console.error(e); }
  };
  function load(s) {
    var url = typeof s === 'string' ? s : s.url, sri = typeof s === 'string' ? null : s.sri;
    return new Promise(function (res, rej) {
      var el = document.createElement('script'); el.src = url; el.async = false;
      if (sri) { el.integrity = sri; el.crossOrigin = 'anonymous'; }
      el.onload = res; el.onerror = function () { rej(new Error('โหลดไม่ได้: ' + url)); };
      document.head.appendChild(el);
    });
  }
  var list = (window.TOSS_CFG && window.TOSS_CFG.scripts) || [], w = list.map(function (s) { return (typeof s === 'object' && s.w) || 1; }), W = w.reduce(function (a, b) { return a + b; }, 0), done = 0;
  B.prog(0.03, 'กำลังขีดเส้นบนลานดิน');
  list.reduce(function (p, s, i) { return p.then(function () { return load(s); }).then(function () { done += w[i]; B.prog(0.05 + 0.75 * done / W); }); }, Promise.resolve())
    .then(function () { B.prog(0.82, 'กำลังกวาดลาน'); return TS.main(); })
    .catch(B.fail);
})();
