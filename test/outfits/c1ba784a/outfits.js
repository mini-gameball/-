/* OUTFITS: bought clothes on the new kids. Works in three r128 and r187, no build step, no other dependency. Full guide: INTEGRATION.md
   OUTFITS.init({THREE, base:'./outfits/'})                          once
   const h = OUTFITS.wear(root, 'kla', {shirt:'o_shirt_tee90_red', pants:null, ...}, options)      root = the kid's own object (bones and meshes msh_body, msh_hair ... below it)
     options: lod 'hi'|'lo' (must match the meshes) · item 'hand'|'carry' · tone 'light'|'tan'|'deep'|'dark'|null · gold {id: 1} (= marble.cosCache.q) · meshes [only these, when lo and hi hang on one rig] · half true (picture at half size) · shade false (no colour help in the shade)
   h.set({shirt:...})  swaps in place; the old look stays until the new files are there      h.ready  promise, never rejects      h.tick()  every frame, last thing after mixer.update()
   h.hold('carry')  both hands free (marble game)      h.tone('dark')  chosen skin      h.off()  back to the kid's own mesh and picture      h.missing  items whose file did not come      h.error
   eq = the same object the game keeps in marble.cosCache.o. Unknown ids and wrong slots count as empty; an empty slot shows the kid's own piece. One mesh, one material: same number of draw calls as before. */
(function (g) {
  'use strict';
  var T, B = './outfits/', J = null, P = {}, O = g.OUTFITS = {}, own = function (o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); };
  O.init = function (o) { T = o.THREE || g.THREE; if (o.base) B = o.base; if (o.table) J = o.table; return O; };
  function jn(b) { return (b.userData && b.userData.n) || b.name; }                       // joint name; the hub files carry the old hub names in `name` and ours in userData.n
  O.forget = function () { P = {}; };                                                    // drop the loaded files from memory (dressed kids are not touched)
  function once(k, f) { if (!P[k]) { P[k] = f(); P[k].catch(function () { delete P[k]; }); } return P[k]; }
  function bin(u, sig) { return fetch(B + u).then(function (r) { if (!r.ok || /text\/html/i.test(r.headers.get('content-type') || '')) throw new Error('outfits: ' + u); return r.arrayBuffer(); }).then(function (b) { var v = new Uint8Array(b, 0, 4); if (sig && sig.some(function (x, i) { return v[i] !== x; })) throw new Error('outfits: bad file ' + u); return b; }); }
  O.table = function () { return J ? Promise.resolve(J) : once('json', function () { return fetch(B + 'outfits.json').then(function (r) { if (!r.ok) throw new Error('outfits.json'); return r.json(); }).then(function (j) { if (!j || !j.items || !j.kids) throw new Error('outfits.json'); return (J = j); }); }); };
  function image(u) { return once(u, function () { return new Promise(function (ok, no) { var i = new Image(); i.crossOrigin = 'anonymous'; i.onload = function () { i.width ? ok(i) : no(new Error('outfits: ' + u)); }; i.onerror = function () { no(new Error('outfits: ' + u)); }; i.src = B + u; }); }); }
  function piece(u) { return once(u, function () { return bin(u, [0x67, 0x6c, 0x54, 0x46]).then(function (b) { var d = new DataView(b), n = d.getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))), o = 28 + n, A = [Float32Array, Int8Array, Uint16Array, Uint8Array, Uint8Array, Uint16Array], v = j.bufferViews.map(function (x, i) { return new A[i](b, o + x.byteOffset, x.byteLength / A[i].BYTES_PER_ELEMENT); }); return { runs: j.asset.extras.runs, n: j.accessors[0].count, P: v[0], N: v[1], U: v[2], J: v[3], W: v[4], I: v[5] }; }); }); }
  // which pieces and textures does this set need?
  function plan(k, eq, lod, mode, gd) {
    var K = J.kids[k], e = {}, has = function (p) { return own(K.pieces, p) && own(K.pieces[p], lod); }; J.slots.forEach(function (s) { var i = eq && eq[s]; if (typeof i === 'string' && own(J.items, i) && J.items[i].slot === s) e[s] = i; });
    var top = e.shirt ? J.items[e.shirt].mesh : 'top_own', bot = e.pants ? J.items[e.pants].mesh : 'bot_own', re = !!(e.shirt || e.pants || e.shoes || e.accb), L = [], X = [], f = function (id, fd, nrm, skin) { X.push([id, fd, nrm, skin, gd && gd[id] === 1 && own(J.items, id) && J.items[id].q ? '_q' : '']); }; if (e.shirt && !has(top)) { delete e.shirt; top = 'top_own'; } if (e.pants && !has(bot)) { delete e.pants; bot = 'bot_own'; }
    if (re) {
      L.push(top, bot); if (e.shirt && top === 'top_tank' && K.arm) f('arm', 'ARM', null, 1); f(e.shirt || 'own_top', 'SHIRT', top); f(e.pants || 'own_bottom', 'PANTS', bot); if (e.shoes || K.shoes) L.push('feet'); if (e.shoes) f(e.shoes, 'TRIM2'); if (e.accb || K.waist) { L.push(e.accb && J.items[e.accb].mesh === 'sash' ? 'sash_' + top.slice(4) : 'waist_' + top.slice(4) + (K.wide.indexOf(bot) < 0 ? '_slim' : '_wide')); f(e.accb || 'own_waist', 'ACCB'); }
    }
    if (e.acch && !has(J.items[e.acch].mesh)) delete e.acch; var hat = e.acch ? J.items[e.acch].mesh : ''; if (hat) { if (!re) L.push('*'); L.push(hat); f(e.acch, 'ACCH'); }
    var it = '', cls = K.wide.indexOf(bot) < 0 ? '_slim' : '_wide', im = e.item && J.items[e.item].mesh; mode = mode === 'carry' ? 'carry' : 'hand'; if (im) { it = [im + '_' + mode + cls, im + '_' + mode, im + '_hand'].filter(has)[0]; if (!it) delete e.item; else { if (!L.length) L.push('*'); L.push(it); f(e.item, 'ITEM'); } }
    if (e.hair && (J.items[e.hair].mesh === K.hair || !has(J.items[e.hair].mesh))) delete e.hair;                                    // his own cut
    var of = {}; L.forEach(function (x) { of[x] = x === top ? (e.shirt ? 'shirt' : '') : x === bot ? (e.pants ? 'pants' : '') : x === 'feet' ? 'shoes' : /^(waist|sash)_/.test(x) ? 'accb' : x === hat ? 'acch' : x === it ? 'item' : ''; });
    return { of: of, e: e, re: re, hat: hat, hair: e.hair ? J.items[e.hair].mesh : '', bot: bot, grip: !!it && mode === 'hand' && im !== 'item_bands', L: L, X: X, lift: !!(e.shoes && !K.shoes), under: e.pants ? J.items[e.pants].under || '#2a2a34' : K.under, key: [k, lod, re ? '1' : '0'].concat(J.slots.map(function (s) { return (e[s] || '') + (e[s] && gd && gd[e[s]] === 1 && J.items[e[s]].q ? '*' : ''); }), it).join('|') };
  }
  function merge(L, lift, k, bones) {
    var nv = 0, ni = 0, map = J.joints.map(function (n) { return bones.indexOf(n); }), q = J.kids[k].scale; L.forEach(function (g) { nv += g.n; ni += g.I.length; }); var p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), u = new Float32Array(nv * 2), j = new Uint16Array(nv * 4), w = new Float32Array(nv * 4), x = new (nv < 65536 ? Uint16Array : Uint32Array)(ni), o = 0, t = 0, i, c;
    var ft = {}; ['foot_L', 'foot_R', 'toe_L', 'toe_R'].forEach(function (b) { ft[J.joints.indexOf(b)] = 1; });
    L.forEach(function (g) {
      var S = g.raw ? [1, 1, 1] : [127, 65535, 255];
      for (i = 0; i < g.n; i++) {
        for (c = 0; c < 3; c++) { p[(o + i) * 3 + c] = g.P[i * 3 + c]; n[(o + i) * 3 + c] = g.N[i * 4 + c] / S[0]; } u[(o + i) * 2] = g.U[i * 2] / S[1]; u[(o + i) * 2 + 1] = g.U[i * 2 + 1] / S[1];
        var f = 0; for (c = 0; c < 4; c++) { var b = g.J[i * 4 + c], z = g.W[i * 4 + c] / S[2]; j[(o + i) * 4 + c] = g.raw ? b : Math.max(0, map[b]); w[(o + i) * 4 + c] = z; if (ft[b]) f += z; }
        if (lift && g.leg && f > .02) { var y = p[(o + i) * 3 + 1]; p[(o + i) * 3 + 1] = y + .008 * q * Math.min(1, Math.max(0, 1 - y / (.060 * q))); }      // barefoot kid steps onto the sole
      }
      for (i = 0; i < g.I.length; i++) x[t + i] = g.I[i] + o; o += g.n; t += g.I.length;
    });
    var G = new T.BufferGeometry(), at = function (a, s) { return new T.BufferAttribute(a, s); }; G.setAttribute('position', at(p, 3)); G.setAttribute('normal', at(n, 3)); G.setAttribute('uv', at(u, 2)); G.setAttribute('skinIndex', at(j, 4)); G.setAttribute('skinWeight', at(w, 4)); G.setIndex(at(x, 1)); G.computeBoundingBox(); G.computeBoundingSphere(); G.name = 'outfit'; return G;
  }
  // the kid's own body mesh in the layout of a piece (only a hat or a held item is added to it)
  function whole(g) {
    var A = g.attributes, n = A.position.count, i, o = { raw: true, n: n, P: new Float32Array(n * 3), N: new Float32Array(n * 4), U: new Float32Array(n * 2), J: new Uint16Array(n * 4), W: new Float32Array(n * 4), I: g.index.array, runs: [['body', g.index.count / 3]] }, k, rd = function (a) { var d = a.isInterleavedBufferAttribute, r = d ? a.data.array : a.array, s = d ? a.data.stride : a.itemSize, f = d ? a.offset : 0, z = a.normalized ? ({ Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 })[r.constructor.name] || 1 : 1; return function (i, k) { return r[i * s + f + k] / z; }; }, p = rd(A.position), m = rd(A.normal), t = rd(A.uv), a = rd(A.skinIndex), w = rd(A.skinWeight);      // read the arrays themselves: r128 and r187 treat normalized values differently
    for (i = 0; i < n; i++) { for (k = 0; k < 3; k++) { o.P[i * 3 + k] = p(i, k); o.N[i * 4 + k] = m(i, k); } o.U[i * 2] = t(i, 0); o.U[i * 2 + 1] = t(i, 1) * 1024 / J.atlas[1]; for (k = 0; k < 4; k++) { o.J[i * 4 + k] = a(i, k); o.W[i * 4 + k] = w(i, k); } } return o;
  }
  // hair under a hat or a band: pressed down onto the head, never cut off at the edge; what is fully covered is not drawn; a ponytail comes out below the edge
  function press(g, H, hat, lod) {
    var a = g.attributes.position, n = a.count, P = new Float32Array(n * 3), h = new Float32Array(n), t = H.hats[hat], i, x, y, z, R = H.R, over = t.kind === 'over', tl = (H.tail && H.tail[lod]) || [], d = t.tail, isT = new Uint8Array(n), I = [], s = g.index.array;
    tl.forEach(function (r) { for (var i = r[0]; i < r[1] && i < n; i++) isT[i] = 1; });
    for (i = 0; i < n; i++) {
      x = a.getX(i); y = a.getY(i); z = a.getZ(i); if (over && d && isT[i]) { x += d[0]; y += d[2]; z -= d[1]; }
      var X = x - H.c[0], Y = z + H.c[1], Z = y - H.c[2], r = Math.sqrt(X * X + Y * Y + Z * Z) || 1e-6, th = Math.atan2(X, Y), el = Math.asin(Z / r), u = ((th / (2 * Math.PI)) % 1 + 1) % 1, p = u * H.nt, q = Math.min(H.ne - 1.001, Math.max(0, (el - H.e0) / (Math.PI / 2 - H.e0) * (H.ne - 1))), i0 = Math.floor(p) % H.nt, i1 = (i0 + 1) % H.nt, j = Math.floor(q), f = p - Math.floor(p), e = q - j;
      var sk = ((R[i0 * H.ne + j] * (1 - f) + R[i1 * H.ne + j] * f) * (1 - e) + (R[i0 * H.ne + j + 1] * (1 - f) + R[i1 * H.ne + j + 1] * f) * e) / 1e5, m = u * 24, m0 = Math.floor(m) % 24, w = m - Math.floor(m), up = (y - H.ez) - (t.rim[m0] * (1 - w) + t.rim[(m0 + 1) % 24] * w), D = over ? Math.max(0, -up) : Math.max(0, Math.abs(up) - t.h), pe = t.pad * .8 + D + Math.pow(D / .04, 3) * .01, o = r - sk; h[i] = up;
      if (o > 0 && !(isT[i] && (!over || up < 0))) { var k = (sk + pe * (1 - Math.exp(-o / pe))) / r; x = H.c[0] + X * k; z = Y * k - H.c[1]; y = H.c[2] + Z * k; }
      P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
    }
    for (i = 0; i < s.length; i += 3) if (!over || Math.min(h[s[i]], h[s[i + 1]], h[s[i + 2]]) < .012) I.push(s[i], s[i + 1], s[i + 2]);
    var G = new T.BufferGeometry(); Object.keys(g.attributes).forEach(function (k) { G.setAttribute(k, k === 'position' ? new T.BufferAttribute(P, 3) : g.attributes[k]); }); G.setIndex(new T.BufferAttribute(n < 65536 ? new Uint16Array(I) : new Uint32Array(I), 1)); G.computeBoundingSphere(); G.name = 'hair_under_' + hat; return G;
  }
  function canvas(W, H) { var c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
  // painted skin in the tone the player chose: the same change that his body picture has against the kid's own one, measured on the hands
  var RD = { willReadFrequently: true };
  function toned(im, now, was, f) {
    if (!now || now === was) return im; var a = [now, was].map(function (s) { var c = canvas(8, 8), q = c.getContext('2d', RD), z = (s.width || 1024) / 1024; q.drawImage(s, f[0] * z, f[1] * z, f[2] * z, f[3] * z, 0, 0, 8, 8); var d = q.getImageData(0, 0, 8, 8).data, v = [0, 0, 0]; for (var i = 0; i < 256; i++) if (i % 4 < 3) v[i % 4] += d[i]; return v; });
    var c = canvas(im.width, im.height), q = c.getContext('2d', RD), d, i; q.drawImage(im, 0, 0); d = q.getImageData(0, 0, c.width, c.height); for (i = 0; i < d.data.length; i++) if (i % 4 < 3) d.data[i] = Math.min(255, d.data[i] * a[0][i % 4] / Math.max(1, a[1][i % 4])); q.putImageData(d, 0, 0); return c;
  }
  function tint(im, from, to) {                                                          // the skin fields of the kid's picture in another skin colour (gain per channel; hair and brows are dark and stay dark)
    var c = canvas(1024, 1024), q = c.getContext('2d', RD); q.drawImage(im, 0, 0, 1024, 1024); ['HEAD', 'HAND', 'FOOT', 'ARM', 'LEG'].forEach(function (f) { var r = J.skinFields[f], d = q.getImageData(r[0], r[1], r[2], r[3]), a = d.data, i, k; for (i = 0; i < a.length; i += 4) for (k = 0; k < 3; k++) a[i + k] = Math.min(255, a[i + k] * to[k] / from[k]); q.putImageData(d, r[0], r[1]); }); return c;
  }
  function tex(cv, ref) { var t = new T.CanvasTexture(cv); t.flipY = false; if ('colorSpace' in ref) t.colorSpace = ref.colorSpace; else t.encoding = ref.encoding; ['wrapS', 'wrapT', 'magFilter', 'minFilter', 'anisotropy'].forEach(function (k) { t[k] = ref[k]; }); return t; }
  /* In a skirt or a sin nobody squats with open knees: when a clip goes down to a squat (hips low, knees higher than the hips), the legs kneel instead, thighs together and shins folded under,
     and hands that lay on the knees or hung between them come to rest on the lap. Hips, back, head and every hand that works in front of the knees stay exactly as the clip has them. */
  O.kneeler = function (root, body) {
    var V = T.Vector3, Q = T.Quaternion, S = body.skeleton, B = {}, R = {}, k, up = new V(0, 1, 0), all = {}; S.bones.forEach(function (b, i) { var bn = jn(b), m = S.boneInverses[i].clone(); m = m.invert ? m.invert() : m.getInverse(S.boneInverses[i]); var p = new V(), q = new Q(), s = new V(); m.decompose(p, q, s); all[bn] = B[bn] = b; R[bn] = { p: p, q: q }; });
    Object.keys(B).forEach(function (n) { var o = B[n].parent && R[jn(B[n].parent)]; R[n].l = o ? o.q.clone().invert ? o.q.clone().invert().multiply(R[n].q) : o.q.clone().inverse().multiply(R[n].q) : R[n].q.clone(); });
    k = R.head.p.y / 1.12; var HS = R.hips.p.y, inv = function (q) { q = q.clone(); return q.invert ? q.invert() : q.inverse(); }, ss = function (a, b, x) { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    function rel(b) { var p = new V(), q = new Q(); for (; b && b !== root; b = b.parent) { p.multiply(b.scale).applyQuaternion(b.quaternion).add(b.position); q.premultiply(b.quaternion); } return { p: p, q: q }; }
    function sub(w, b) { return { p: b.position.clone().applyQuaternion(w.q).add(w.p), q: w.q.clone().multiply(b.quaternion) }; }
    function frame(a, b) { var x = a.clone().normalize(), y = b.clone().addScaledVector(x, -b.dot(x)).normalize(), z = new V().crossVectors(x, y); return new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); }
    function turn(n, a0, b0, a1, b1) { return frame(a1, b1).multiply(inv(frame(a0, b0))).multiply(R[n].q); }                   // rest orientation of a bone, carried from the axes (a0, b0) to (a1, b1)
    function half(h, d) { B[h].quaternion.copy(R[h].l); B[h].quaternion.slerp(B[d].quaternion, .5); }
    function mix(n, q, w) { B[n].quaternion.slerp(q, w); }
    function pose() {
      var H = rel(B.hips), y = H.p.y / HS; if (y > .60) return 0; var hq = H.q.clone().multiply(inv(R.hips.q)), f = new V(0, 0, 1).applyQuaternion(hq); f.y = 0; f.normalize(); var r = new V(f.z, 0, -f.x), L = {}, top = -1, hj = 0;
      ['L', 'R'].forEach(function (c) { var t = sub(H, B['thigh_' + c]), s = sub(t, B['shin_' + c]); L[c] = { t: t, s: s, h: t.p, k0: s.p.clone() }; top = Math.max(top, s.p.y); hj += t.p.y / 2; });
      var w = ss(.60, .42, y) * ss(.00, .07, (top - hj) / k); if (w <= 0) return 0; var mid = L.L.h.clone().add(L.R.h).multiplyScalar(.5), kz = 1e9;
      var arm = {}; ['L', 'R'].forEach(function (c) { var u = rel(B['upper_arm_' + c]), e = sub(u, B['forearm_' + c]), n = sub(e, B['hand_' + c]); arm[c] = { u: u, e: e, n: n }; });
      ['L', 'R'].forEach(function (c) {
        var o = L[c], g = c === 'L' ? 1 : -1, L1 = B['shin_' + c].position.length(), L2 = B['foot_' + c].position.length(), x = mid.dot(r) + g * .047 * k - o.h.dot(r), dy = .056 * k - o.h.y, z = Math.sqrt(Math.max(1e-4, L1 * L1 - x * x - dy * dy)), d1 = f.clone().multiplyScalar(z).addScaledVector(r, x).addScaledVector(up, dy);
        o.k = o.h.clone().add(d1); kz = Math.min(kz, o.k.clone().sub(mid).dot(f)); var xa = mid.dot(r) + g * .046 * k - o.k.dot(r), da = -.004 * k, d2 = f.clone().multiplyScalar(-Math.sqrt(L2 * L2 - xa * xa - da * da)).addScaledVector(r, xa).addScaledVector(up, da), down = new V(0, -1, 0), F = new V(0, 0, 1), t0 = R['shin_' + c].p.clone().sub(R['thigh_' + c].p), s0 = R['foot_' + c].p.clone().sub(R['shin_' + c].p);
        var qt = turn('thigh_' + c, t0, F, d1, up.clone().addScaledVector(f, .3)), qs = turn('shin_' + c, s0, F, d2, down), toe = f.clone().multiplyScalar(-Math.cos(.30)).addScaledVector(up, -Math.sin(.30)), qf = turn('foot_' + c, F, up, toe, down);
        mix('thigh_' + c, inv(H.q).multiply(qt), w); mix('shin_' + c, inv(qt).multiply(qs), w); mix('foot_' + c, inv(qs).multiply(qf), w); mix('toe_' + c, R['toe_' + c].l, w); half('hip_h_' + c, 'thigh_' + c); half('knee_h_' + c, 'shin_' + c);
      });
      ['L', 'R'].forEach(function (c) {
        var a = arm[c], o = L[c], ab = a.n.p.clone().sub(a.e.p), m = ['L', 'R'].reduce(function (m, s) { var q = L[s].k0, t = Math.min(1.35, Math.max(0, q.clone().sub(a.e.p).dot(ab) / ab.lengthSq())), d = a.e.p.clone().addScaledVector(ab, t).distanceTo(q); return Math.min(m, d); }, 9), p = a.n.p.clone(), cw = ss(.235 * k, .205 * k, m) * ss(.125 * k, .165 * k, p.y) * ss(.58 * k, .50 * k, p.clone().sub(mid).dot(f)), lay = function (q) { var d = q.clone().sub(o.h), t = d.dot(f) / Math.max(.05, o.k.clone().sub(o.h).dot(f)), l = Math.abs(q.clone().sub(mid).dot(r)); if (l > .150 * k || t > 1.30 || t < -.3) return -1; t = Math.min(1, Math.max(0, t)); return (o.h.y + (o.k.y - o.h.y) * t + (.092 - .022 * t) * k) * ss(1.30, 1.12, d.dot(f) / Math.max(.05, o.k.clone().sub(o.h).dot(f))); };
        if (cw > 0) { var q = o.h.clone().lerp(o.k, .60); q.addScaledVector(r, (c === 'L' ? 1 : -1) * .012 * k); q.y = lay(q) + .030 * k; p.lerp(q, cw * w); }
        var tip = new V(0, .10 * k, 0).applyQuaternion(a.n.q), need = 0; [0, 1].forEach(function (t) { var q = p.clone().addScaledVector(tip, t), y = lay(q); if (y > 0) need = Math.max(need, y + .018 * k - q.y); }); var h2 = a.e.p.clone().lerp(p, .6), y2 = lay(h2); if (y2 > 0) need = Math.max(need, (y2 + .035 * k - h2.y) / .6); p.y += need * w; if (p.distanceToSquared(a.n.p) < 1e-8) return;
        // two bones to the new place of the hand, elbow on the side where the clip has it
        var l1 = B['forearm_' + c].position.length(), l2 = B['hand_' + c].position.length(), s = a.u.p, d = p.clone().sub(s), n = Math.min(d.length(), (l1 + l2) * .995); d.normalize(); var ca = (l1 * l1 + n * n - l2 * l2) / (2 * l1 * n), pole = a.e.p.clone().sub(s); pole.normalize(); var lap = r.clone().multiplyScalar(c === 'L' ? .75 : -.75).addScaledVector(f, -.55).addScaledVector(up, -.25); pole.lerp(lap, cw * w); pole.addScaledVector(d, -pole.dot(d)); if (pole.lengthSq() < 1e-6) pole.copy(r).multiplyScalar(c === 'L' ? 1 : -1); pole.normalize(); var e = s.clone().addScaledVector(d, l1 * ca).addScaledVector(pole, l1 * Math.sqrt(Math.max(0, 1 - ca * ca))), h = s.clone().addScaledVector(d, n);
        var qu = new Q().setFromUnitVectors(a.e.p.clone().sub(s).normalize(), e.clone().sub(s).normalize()).multiply(a.u.q), ql = qu.clone().multiply(B['forearm_' + c].quaternion), v0 = new V(0, 1, 0).applyQuaternion(ql), qe = new Q().setFromUnitVectors(v0, h.clone().sub(e).normalize()).multiply(ql), par = rel(B['upper_arm_' + c].parent).q; B['upper_arm_' + c].quaternion.copy(inv(par).multiply(qu)); B['forearm_' + c].quaternion.copy(inv(qu).multiply(qe)); half('shoulder_h_' + c, 'upper_arm_' + c); half('elbow_h_' + c, 'forearm_' + c);
        if (cw > 0) {                                                                                       // palm down on the thigh
          var hr = R['hand_' + c], fr = R['middle1_' + c].p.clone().sub(hr.p), pr = new V().crossVectors(R['index1_' + c].p.clone().sub(hr.p), R['pinky1_' + c].p.clone().sub(hr.p)); if (R['thumb3_' + c].p.clone().sub(hr.p).dot(pr) < 0) pr.negate(); var fd = f.clone().multiplyScalar(.9).addScaledVector(up, -.22).addScaledVector(r, c === 'L' ? -.34 : .34), hq2 = turn('hand_' + c, fr, pr, fd, new V(0, -1, 0)), hb = B['hand_' + c], tw = B['forearm_twist_' + c], dq; hb.quaternion.slerp(inv(qe).multiply(hq2), cw * w); dq = hb.quaternion.clone().multiply(inv(R['hand_' + c].l)); dq.x = 0; dq.z = 0; dq.normalize(); if (dq.w < 0) { dq.y = -dq.y; dq.w = -dq.w; } tw.quaternion.copy(R['forearm_twist_' + c].l).multiply(new Q().slerp(dq, .55));
        }
      });
      return w;
    }
    // right hand closed round a handle
    var G = null;
    function grip() {
      if (!G) {
        G = []; var h = R.hand_R.p, P = function (n) { return R[n].p.clone(); }, a = P('index1_R').sub(P('pinky1_R')).normalize(), q = new V().crossVectors(P('index1_R').sub(h), P('pinky1_R').sub(h)).normalize(), p = P('middle1_R').sub(h).normalize(); if (P('thumb3_R').sub(h).dot(q) < 0) q.negate();
        var add = function (n, d, to, deg) { var ax = new V().crossVectors(d, to).normalize().applyQuaternion(inv(R[n].q)); G.push([n, R[n].l.clone().multiply(new Q().setFromAxisAngle(ax, deg * Math.PI / 180))]); };
        ['index', 'middle', 'ring', 'pinky'].forEach(function (f, i) { [[1, 58 + 3 * i], [2, 84], [3, 52]].forEach(function (x) { var n = f + x[0] + '_R', d = new V(0, 1, 0).applyQuaternion(R[n].q); add(n, d, q, x[1]); }); });
        var to = p.clone().multiplyScalar(.55).addScaledVector(a, -.75).addScaledVector(q, .25); [[1, 12], [2, 34], [3, 38]].forEach(function (x) { var n = 'thumb' + x[0] + '_R', d = new V(0, 1, 0).applyQuaternion(R[n].q); add(n, d, to, x[1]); });
      }
      G.forEach(function (x) { B[x[0]].quaternion.copy(x[1]); });
    }
    // a hand that goes to the head stops at the hat, and a thing in the hand stays beside the head
    function shift(c, d) {
      var u = rel(B['upper_arm_' + c]), e0 = sub(u, B['forearm_' + c]), n = sub(e0, B['hand_' + c]), l1 = B['forearm_' + c].position.length(), l2 = B['hand_' + c].position.length(), s = u.p, t = n.p.clone().add(d).sub(s), L = Math.min(t.length(), (l1 + l2) * .995); t.normalize(); var ca = (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), pole = e0.p.clone().sub(s); pole.addScaledVector(t, -pole.dot(t)); if (pole.lengthSq() < 1e-6) return; pole.normalize();
      var e = s.clone().addScaledVector(t, l1 * ca).addScaledVector(pole, l1 * Math.sqrt(Math.max(0, 1 - ca * ca))), h = s.clone().addScaledVector(t, L), qu = new Q().setFromUnitVectors(e0.p.clone().sub(s).normalize(), e.clone().sub(s).normalize()).multiply(u.q), ql = qu.clone().multiply(B['forearm_' + c].quaternion), qe = new Q().setFromUnitVectors(new V(0, 1, 0).applyQuaternion(ql), h.clone().sub(e).normalize()).multiply(ql);
      B['upper_arm_' + c].quaternion.copy(inv(rel(B['upper_arm_' + c].parent).q).multiply(qu)); B['forearm_' + c].quaternion.copy(inv(qu).multiply(qe)); B['hand_' + c].quaternion.copy(inv(qe).multiply(n.q)); half('shoulder_h_' + c, 'upper_arm_' + c); half('elbow_h_' + c, 'forearm_' + c);
    }
    function avoid(K, hat, item) {
      var H = K.head, C = hat && H && own(H.hats, hat) && H.hats[hat].C, hd = rel(B.head), back = hd.q.clone().multiply(inv(R.head.q)), ctr = new V(H.c[0], H.c[2], -H.c[1]), cw = ctr.clone().sub(R.head.p).applyQuaternion(back).add(hd.p), balls = item && own(K.balls, item) && K.balls[item];
      ['L', 'R'].forEach(function (c) {
        for (var it = 0; it < 4; it++) {
          var n = rel(B['hand_' + c]), far = n.p.distanceTo(cw), best = 0, dir = null; if (far > (balls && c === 'R' ? 1.1 : .42) * k) return; var try_ = function (v, need) { var r = v.length(), m = need - r; if (m > best) { best = m; dir = v.clone().multiplyScalar(1 / Math.max(r, 1e-5)); } };
          if (C) ['thumb3_', 'index1_', 'index3_', 'middle2_', 'ring3_', 'pinky1_', 'pinky3_', 'hand_'].forEach(function (b) {
            var j = rel(B[b + c]), q = b.charAt(b.length - 2) === '3' ? new V(0, .016 * k, 0).applyQuaternion(j.q).add(j.p) : j.p, v = q.clone().sub(cw), w = v.clone().applyQuaternion(inv(back)), r = w.length(), a = ((Math.atan2(w.x, w.z) / (Math.PI / 8)) % 16 + 16) % 16, e = (Math.asin(w.y / Math.max(r, 1e-5)) * 180 / Math.PI + 20) / 10; if (e < 0) return; e = Math.min(e, 10.999); var i = Math.floor(a), z = Math.floor(e), f = a - i, g = e - z, i1 = (i + 1) % 16, R0 = (C[i * 12 + z] * (1 - f) + C[i1 * 12 + z] * f) * (1 - g) + (C[i * 12 + z + 1] * (1 - f) + C[i1 * 12 + z + 1] * f) * g; if (R0 > 0) try_(v, R0 / 1000 + .019 * k);
          });
          if (balls && c === 'R') balls.forEach(function (b) { var q = new V(b[0], b[1], b[2]).sub(R.hand_R.p).applyQuaternion(n.q.clone().multiply(inv(R.hand_R.q))).add(n.p); try_(q.sub(cw), (hat ? .145 : .122) * k + b[3]); });
          if (best < 1e-4) return; shift(c, dir.multiplyScalar(best));
        }
      });
    }
    return { pose: pose, grip: grip, avoid: avoid };
  };
  function dupe(m) { var c = m.clone(); if (m.onBeforeCompile !== c.onBeforeCompile) c.onBeforeCompile = m.onBeforeCompile; if (m.customProgramCacheKey !== c.customProgramCacheKey) c.customProgramCacheKey = m.customProgramCacheKey; return c; }      // a copy that keeps the page's own shader changes (fading, blinking, light)
  // cloth in the shade keeps its own colour: the blue of the sky light is taken out by 60 % there (cloth fields of the picture only, never the skin); follows day and night by itself
  function shade(m, m0) {
    var v = parseInt(T.REVISION, 10) >= 151 ? 'vMapUv' : 'vUv', y0 = (J.fields.SHIRT[1] - 1) / J.atlas[1], old = m0.onBeforeCompile;
    m.onBeforeCompile = function (s, r) { if (old) old.call(this, s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#ifdef USE_MAP\nif (' + v + '.y > ' + y0.toFixed(4) + ') { vec3 oD = reflectedLight.indirectDiffuse, oC = diffuseColor.rgb; float oL = dot(oD, vec3(.3333)) / max(.02, dot(oC, vec3(.3333))); reflectedLight.indirectDiffuse = mix(oD, oC * oL, .6) * 1.12; }\n#endif'); };
    var key = m0.customProgramCacheKey; m.customProgramCacheKey = function () { return 'outfit1' + (key ? key.call(m0) : ''); };
  }
  O.wear = function (root, k, eq, o) {
    o = o || {}; var body = null, hair = null, h = { kid: k, key: '', eq: null }, lod = o.lod || 'hi', seq = 0, my = null, rig = null; var each = function (f) { if (o.meshes) o.meshes.forEach(f); else root.traverse(f); }, px = o.half ? .5 : 1; each(function (n) { if (n.isSkinnedMesh && !body && /msh_body/.test(n.name)) body = n; if (n.isSkinnedMesh && !hair && /msh_hair/.test(n.name)) hair = n; }); if (!body) throw new Error('outfits: no msh_body');
    var g0 = body.geometry, m0 = body.material, mOwn = m0, tone = o.tone || null, toneOn = null, call = 0, hg = hair && hair.geometry, hm = hair && hair.material, made = null, hx = null;
    function bald() { if (hair) { if (hair.geometry !== hg) hair.geometry.dispose(); hair.geometry = hg; hair.material = hm; } if (made) { made.parent && made.parent.remove(made); made.geometry.dispose(); made = null; } if (hx) { hx.g.dispose(); hx.m.map.dispose(); hx.m.dispose(); hx = null; } }
    // the hair of the set: his own or a bought cut (a kid without a hair mesh gets one), pressed down when a hat is on
    function tidy(p, piece, im) {
      bald(); var H = J.kids[k].head, g = hg; if (piece) {
        g = merge([piece], false, k, body.skeleton.bones.map(jn)); var hmat = hm; if (!hmat) each(function (n) { if (!hmat && n.isMesh && n.material && /hair/.test(n.material.name || '')) hmat = n.material; }); var m = dupe(hmat || m0); m.normalMap = null; m.map = tex(im, m0.map); m.side = T.DoubleSide; hx = { g: g, m: m };
        if (!hair) { made = new T.SkinnedMesh(g, m); made.name = 'msh_hair_bought'; made.castShadow = body.castShadow; made.receiveShadow = body.receiveShadow; made.frustumCulled = body.frustumCulled; made.bind(body.skeleton, body.bindMatrix); body.add(made); }
      }
      var M = hair || made; if (!M) return; if (p.hat && H && own(H.hats, p.hat)) g = press(g, H, p.hat, piece ? '' : lod); M.geometry = g; if (piece) M.material = hx.m;
    }
    function drop() { if (my) { my.g.dispose(); my.m.map && my.m.map.dispose(); my.m.normalMap && my.m.normalMap.dispose(); my.m.dispose(); my = null; } }
    h.off = function () { seq++; body.geometry = g0; body.material = m0; drop(); bald(); h.key = ''; return h; };
    // A file that does not come never undresses anybody: the item is left out and the kid's own piece takes its place; if even that is missing, the kid keeps what he has on (at first: his own finished body mesh).
    function tag(p, slot) { return p.catch(function (e) { e = e instanceof Error ? e : new Error('outfits'); if (!e.slot) e.slot = slot; throw e; }); }
    h.set = function (eq) {
      h.eq = eq; h.missing = []; h.error = null; var want = {}, id = ++call; Object.keys(eq || {}).forEach(function (s) { want[s] = eq[s]; });
      function go() { return dress(want).catch(function (e) { if (id !== call) return h; if (e && e.slot && want[e.slot]) { h.missing.push(want[e.slot]); delete want[e.slot]; return go(); } h.error = e; if (g.console) console.warn('outfits: keeps the clothes he has on', e && e.message); return h; }); }
      h.ready = go(); return h;
    };
    // chosen skin: 'light' 'tan' 'deep' 'dark', or null for the painted skin of the kid. Head, arms and legs together; eyes, teeth, hair and clothes stay
    h.tone = function (t) { tone = t || null; return h.set(h.eq); };
    function wish() { return tone && own(J.tones, tone) && tone !== J.kids[k].tone ? tone : null; }
    function skin() {
      var K = J.kids[k], t = wish(); if (t === toneOn) return; toneOn = t; var old = m0; h.off(); if (!t) m0 = mOwn; else { m0 = dupe(mOwn); m0.map = tex(tint(mOwn.map.image, J.tones[K.tone], J.tones[t]), mOwn.map); }
      each(function (n) { if (n.isMesh && n.material === old) n.material = m0; }); if (old !== mOwn) { old.map.dispose(); old.dispose(); }
    }
    function dress(eq) {
      var me = ++seq; return O.table().then(function () { if (me !== seq) return h; if (!own(J.kids, k)) throw new Error('outfits: kid ' + k); var p = plan(k, eq, lod, o.item, o.gold); if (p.key === h.key && wish() === toneOn) return h; if (!p.L.length && !p.hair) { skin(); h.off(); seq = me; h.key = p.key; h.plan = p; return h; }
        var nm = !!(m0.normalMap && m0.normalMap.image);
        return Promise.all([Promise.all(p.L.map(function (x) { return x === '*' ? whole(g0) : tag(piece('mesh/' + k + '_' + x + '_' + lod + '.glb').then(function (g) { g.leg = /^bot_/.test(x); return g; }), p.of[x]); })), Promise.all(p.X.map(function (x) { var end = (J.items[x[0]] && J.items[x[0]].one ? '' : '_' + k) + '.jpg'; return tag(x[4] ? image('tex/' + x[0] + x[4] + end).catch(function () { return image('tex/' + x[0] + end); }) : image('tex/' + x[0] + end), J.items[x[0]] ? J.items[x[0]].slot : x[3] ? 'shirt' : ''); })), nm ? Promise.all(p.X.map(function (x) { return x[2] ? image('tex/n_' + x[2] + '_' + k + '.jpg').catch(function () { return null; }) : null; })) : null, p.hair ? tag(Promise.all([piece('mesh/' + k + '_' + p.hair + '_' + lod + '.glb'), image('tex/' + p.hair + '.jpg')]), 'hair') : null]).then(function (r) {
          if (me !== seq) return h; skin(); seq = me; var F = J.fields, A = J.atlas, c = canvas(A[0] * px, A[1] * px), q = c.getContext('2d'), im = m0.map.image; q.scale(px, px); q.drawImage(im, 0, 0, 1024, 1024); if (p.re) { q.fillStyle = p.under; q.fillRect.apply(q, F.UNDER); }
          p.X.forEach(function (x, i) { var f = F[x[1]]; q.drawImage(x[3] ? toneOn ? toned(r[1][i], m0.map.image, mOwn.map.image, F.HAND) : r[1][i] : r[1][i], f[0], f[1], f[2], f[3]); }); var m = dupe(m0); m.map = tex(c, m0.map); if (o.shade !== false) shade(m, m0);
          if (r[2]) { var d = canvas(A[0] * px, A[1] * px), z = d.getContext('2d'); z.scale(px, px); z.fillStyle = 'rgb(128,128,255)'; z.fillRect(0, 0, A[0], A[1]); z.drawImage(m0.normalMap.image, 0, 0, 1024, 1024); p.X.forEach(function (x, i) { if (x[3]) return; var f = F[x[1]]; z.fillRect(f[0], f[1], f[2], f[3]); if (r[2][i]) z.drawImage(r[2][i], f[0], f[1], f[2], f[3]); }); m.normalMap = tex(d, m0.normalMap); }
          if (!p.L.length) { drop(); body.geometry = g0; body.material = m0; tidy(p, r[3][0], r[3][1]); m.map.dispose(); m.normalMap && m.normalMap !== m0.normalMap && m.normalMap.dispose(); m.dispose(); h.runs = [['body', g0.index.count / 3]]; h.key = p.key; h.plan = p; return h; }
          var G = merge(r[0], p.lift, k, body.skeleton.bones.map(jn)); drop(); body.geometry = G; body.material = m; my = { g: G, m: m }; tidy(p, r[3] && r[3][0], r[3] && r[3][1]); h.runs = [].concat.apply([], r[0].map(function (g) { return g.runs; })); h.key = p.key; h.plan = p; h.tris = G.index.count / 3; return h;
        });
      });
    }
    h.gold = function (q) { o.gold = q; return h.set(h.eq); };                             // self-woven pieces of the best quality {id: 1} (marble.cosCache.q): gold thread at the edges
    h.hold = function (mode) { o.item = mode; return h.set(h.eq); };                       // 'hand' (hub, standing) or 'carry' (both hands free: the marble game)
    h.tick = function () { if (!h.plan || !h.key) return; var c = J.kids[k].cover.indexOf(h.plan.bot) >= 0; var a = !!h.plan.hat || h.plan.grip; if (!c && !a) return; rig = rig || O.kneeler(root, body); if (c) rig.pose(); if (a) rig.avoid(J.kids[k], h.plan.hat, h.plan.grip ? J.items[h.plan.e.item].mesh : ''); if (h.plan.grip) rig.grip(); };      // after mixer.update(), every frame: only does something in a skirt and close to the ground
    h.set(eq); return h;
  };
})(typeof window !== 'undefined' ? window : globalThis);
