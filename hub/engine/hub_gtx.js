/* hub_gtx.js - 1 people: the picture that comes inside the model file becomes packed in place: the model shows at once with its own picture, the packed one takes over when its file is there.
   2 farm set and decorations: model and picture are two files.
   Nobody waits for a packed file; any failure, data saver, a slow line or a chip without ASTC = everything stays as it is. Needs engine/gputex.js. Loaded before hub_people.js, so it sees every model before clothes are painted on it.
   Off for a comparison: localStorage gputex = 0. K.gtx.log = what was packed */
(function () {
  'use strict';
  var K = window.K, L = window.G && G.L, Q = window.GpuTex, D = 'gtx/', F = {"people": {"fang": "fang.feded08d.gtx", "keng": "keng.1dc2ff9a.gtx", "kla": "kla.3f293116.gtx", "oi": "oi.faeb57e6.gtx", "lung": "lung.e35fb275.gtx", "mae": "mae.b59de51c.gtx", "na": "na.f5a86812.gtx", "pa": "pa.1f6d4b4e.gtx", "pho": "pho.c16aba51.gtx", "yai": "yai.25d37e72.gtx", "fang_n": "fang_n.23dc01f4.gtx", "keng_n": "keng_n.725fdf3c.gtx", "kla_n": "kla_n.5090424e.gtx", "oi_n": "oi_n.881ec39e.gtx"}, "h2": {"farm_hi": "farm_hi.2a61dd27.gtx", "farm_lo": "farm_lo.d15b1eeb.gtx", "deco_hi": "deco_hi.2fa5ec5e.gtx", "deco_lo": "deco_lo.c7d66e2a.gtx"}}; if (!K || !L || !Q || !K.char) return; var S = K.gtx = { log: [] };
  /* the new people only: people/<version>/<name>_<hi|lo|npc>.glb. Asked again after loading: when a file failed, the old model stands there and must keep its own picture */
  function person(n) { var m = /people\/[^\/]+\/([a-z]+)_(hi|lo|npc)\.glb$/.exec(L.charUrl(n) || ''), p = m && F.people && F.people[m[1]]; return p ? { map: D + p, normalMap: m[2] === 'hi' && F.people[m[1] + '_n'] ? D + F.people[m[1] + '_n'] : '' } : null; }
  function ask(n) { var p = person(n); if (p) { Q.ask(p.map); if (p.normalMap) Q.ask(p.normalMap); } }
  function up(t, u, what) { if (u && t && t.userData && t.userData.mimeType) Q.upgrade(t, u).then(function (ok) { if (ok && S.log.length < 200) S.log.push(what); }); }   /* mimeType: the texture comes from a model file, it is not a painted canvas */
  ['glb', 'want'].forEach(function (f) { var o = L[f]; L[f] = function (n) { try { ask(n); } catch (e) { } return o.apply(L, arguments); }; });
  var c0 = K.char; K.char = function (n) { return c0.apply(K, arguments).then(function (s) { var p = null, seen = []; try { p = s && person(n); if (p) s.traverse(function (m) { [].concat(m.material || []).forEach(function (a) { if (/^kid_/.test(a.name)) ['map', 'normalMap'].forEach(function (k) { var t = a[k]; if (t && seen.indexOf(t) < 0) { seen.push(t); up(t, p[k], n + ' ' + k); } }); }); }); } catch (e) { } return s; }); };
  /* farm set and decorations: the model without its picture (assets/h2/nopic/) and the picture as its own file, packed or today's, side by side: a phone loads only one of the two pictures. Anything missing = today's whole file */
  var P3 = K.P3, l0 = P3 && P3.load, h0 = P3 && P3.has, C = {}, NP = function (set) { var m = /^\.\.\/h2\/(farm|deco)$/.exec(set); return m && F.h2 && F.h2[m[1] + '_hi'] ? m[1] : ''; };
  function parts(set, n, lod, pri) {
    var k = n + '_' + lod, f = F.h2[k]; if (C[k]) { if (pri === 0 && G.L.wantUrl) G.L.wantUrl(P3.dir + '../h2/nopic/' + k + '.glb', 0).catch(function () { }); return C[k]; }   /* wanted at once now: as load() in world.js does it */
    return C[k] = Promise.all([l0.call(P3, '../h2/nopic/' + n, lod, pri), Q.load({ astc: D + f, image: 'assets/h2/nopic/' + k + '.webp', srgb: 1, flipY: 0, repeat: 1, aniso: 4, wait: 4000 })]).then(function (a) {
      var P = a[0], t = a[1]; if (P.map) throw new Error('has a picture'); t.userData.keep = true; if (K.keepT) K.keepT.add(t); P.map = t; P.set = set; P.key = set + '_' + lod; S.log.push(k + (t.isCompressedTexture ? ' packed' : ' plain')); return P;
    }).catch(function (e) { S.log.push(k + ' whole file: ' + (e && e.message || e)); return l0.call(P3, set, lod, pri); }).catch(function (e) { C[k] = null; throw e; });   /* nothing came: the next call tries again */
  }
  if (l0) {
    P3.load = function (set, lod, pri) { var n = NP(set), p; if (!n) return l0.apply(P3, arguments); p = parts(set, n, lod, pri); return lod === 'hi' && K.Q && K.Q.swapGate ? p.then(function (P) { return K.Q.swapGate().then(function () { return P; }); }) : p; };
    P3.has = function (set, lod) { return !!NP(set) || h0.call(P3, set, lod); };   /* else quality.js would fetch the whole file ahead */
  }
})();
