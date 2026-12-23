/* rt_worker.js - fits the shared kid clips to one kid's own skeleton away from the game thread (motion's kid_retarget.js does the work).
   in : {mod, rt} once, then {kid, name, clip: {d, tr: [[track name, is position, times, values]]}}
   out: {kid, name, res: [{n, d, tr: [[track name, times, values]], same: [names of unchanged tracks]}]} (the clip and its mirror image, if meta has one) or {kid, name, err} */
'use strict';
var RT;
function V(n, t, v) { this.name = n; this.times = t; this.values = v; }                 // stand-ins for THREE's two track types: the module only reads name/times/values/constructor
function Q(n, t, v) { this.name = n; this.times = t; this.values = v; }
function Clip(n, d, tr) { this.name = n; this.duration = d; this.tracks = tr; }
self.onmessage = function (e) {
  var d = e.data; if (d.mod) { importScripts(d.mod); RT = d.rt; return; }
  try {
    var s = new Clip(d.name, d.clip.d, d.clip.tr.map(function (q) { return q[1] ? new V(q[0], q[2], q[3]) : new Q(q[0], q[2], q[3]); }));
    var res = KidRetarget.retarget({ clips: [s], meta: RT.meta }, d.kid, RT.table).map(function (r) {
      var out = [], same = []; r.tracks.forEach(function (t) { if (s.tracks.indexOf(t) >= 0) same.push(t.name); else out.push([t.name, t.times, t.values]); }); return { n: r.name, d: r.duration, tr: out, same: same };
    });
    self.postMessage({ kid: d.kid, name: d.name, res: res });
  } catch (x) { self.postMessage({ kid: d.kid, name: d.name, err: String(x && x.message || x) }); }
};
