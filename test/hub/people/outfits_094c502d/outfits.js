/* OUTFITS 2: bought clothes on the new kids. Works in three r128 and r187, no build step, no other dependency. Full guide: INTEGRATION.md
   OUTFITS.init({THREE, base:'./outfits/', renderer})                once; renderer is optional: with it every picture goes to the graphics card at once and its canvas is freed
   const h = OUTFITS.wear(root, 'kla', {shirt:'o_shirt_tee90_red', pants:null, ...}, options)      root = the kid's own object (bones and meshes msh_body, msh_hair ... below it)
     options: lod 'hi'|'lo' (must match the meshes) · item 'hand'|'carry' · tone 'light'|'tan'|'deep'|'dark'|null · gold {id: 1} (= marble.cosCache.q) · meshes [only these, when lo and hi hang on one rig] · shade false (no colour help in the shade)
              pictures are half size on every phone (also an iPhone, which does not tell its memory) and with half: true; full: true = full size even on a phone
   h.set({shirt:...})  swaps in place; the old look stays until the new one is complete      h.ready  promise, never rejects      h.tick()  every frame, last thing after mixer.update()
   h.hold('carry')  both hands free (marble game)      h.tone('dark')  chosen skin      h.off()  back to the kid's own mesh, picture and skin, everything of the clothes is freed      h.dispose()  the same for good
   h.missing  items whose file did not come      h.error      h.less  what was left out to stay inside the memory budget ('normal', 'half', 'clothes')
   OUTFITS.prepare([{root, kid, eq, options} or a handle, ...], {renderer, scene, camera, draw, progress, timeout})  behind the loading screen: dresses, uploads, compiles; .ready resolves with a report when the match can start (never rejects)
   OUTFITS.pause()  no work at all from now on (while somebody aims)      OUTFITS.resume()      OUTFITS.mem()  bytes in use      OUTFITS.dispose()  everything of all kids, and the loaded files
   The work is cut into small steps: one step per frame while the game runs, never two kids at a time. hi and lo of a kid share one picture; skin, clothes and head come from this one picture.
   eq = the same object the game keeps in marble.cosCache.o. Unknown ids and wrong slots count as empty; an empty slot shows the kid's own piece. One mesh, one material: same number of draw calls as before. */
(function (g) {
  'use strict';
  var T, B = './outfits/', J = null, O = g.OUTFITS = {}, REND = null, own = function (o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); };
  var now = function () { return g.performance && performance.now ? performance.now() : Date.now(); };
  function isPhone() {
    var n = g.navigator || {}, u = n.userAgent || ''; if (n.userAgentData && n.userAgentData.mobile) return true;
    return /Android|iPhone|iPad|iPod|Mobile|Silk|HarmonyOS/i.test(u) || (/Macintosh|MacIntel/.test(u + (n.platform || '')) && n.maxTouchPoints > 1) || (n.deviceMemory && n.deviceMemory <= 2) || false;      // an iPad calls itself a Mac
  }
  O.version = 2; O.phone = isPhone(); O.budget = O.phone ? 24e6 : 160e6;                    // bytes for all kids together: canvases, pictures on the graphics card with their small copies, meshes (twice: memory and card), loaded files
  O.init = function (o) { T = o.THREE || g.THREE; if (o.base) B = o.base; if (o.table) J = o.table; if (own(o, 'phone')) { O.phone = !!o.phone; O.budget = O.phone ? 24e6 : 160e6; } if (o.budget) O.budget = o.budget; if (o.renderer) use(o.renderer); return O; };
  function jn(b) { return (b.userData && b.userData.n) || b.name; }                       // joint name; the hub files carry the old hub names in `name` and ours in userData.n

  // ---------- the graphics card: known renderer = pictures are uploaded in a step of their own and the canvas is given back. After a lost context (iPhone in the background) everybody is dressed again.
  function use(r) {
    if (!r || r === REND || !r.initTexture) return; REND = r; var c = r.domElement; if (c && c.addEventListener && !c._outfits) { c._outfits = 1; c.addEventListener('webglcontextrestored', function () { LIVE.slice().forEach(function (h) { h._again(); }); }); }
  }
  O.use = use;

  // ---------- memory ----------
  var LIVE = [], PIC = {}, PB = {}, P = {}, extra = 0, peak = 0, thrift = false;          // thrift: no folds (normal pictures) for anybody, because they would not fit
  function sum(o) { var n = 0; for (var k in o) n += o[k]; return n; }
  O.mem = function () { var p = 0, m = 0, k; for (k in PIC) p += PIC[k].bytes; LIVE.forEach(function (h) { m += h._bytes; }); var f = sum(PB), t = p + m + f + extra + (WORK ? WORK.width * WORK.height * 4 : 0); if (t > peak) peak = t; return { total: t, pictures: p, meshes: m, files: f, work: extra + (WORK ? WORK.width * WORK.height * 4 : 0), budget: O.budget, peak: peak, worn: LIVE.length }; };
  function note() { O.mem(); }

  // ---------- files. Kept compressed; a picture is unpacked only in the step that draws it, one at a time ----------
  function forget() { P = {}; PB = {}; }
  var USERS = [];                                                                        // the file lists of the sets that are on their way
  function tidy() { var k = {}, u; USERS.forEach(function (L) { L.forEach(function (x) { k[x] = 1; }); }); for (u in P) if (u !== 'json' && !k[u]) { delete P[u]; delete PB[u]; } }      // drop what nobody waits for
  O.forget = forget;                                                                     // drop the loaded files from memory (dressed kids are not touched)
  function once(k, f) { if (!P[k]) { P[k] = f(); P[k].catch(function () { delete P[k]; delete PB[k]; }); } return P[k]; }
  function load(u, sig) { return fetch(B + u).then(function (r) { if (!r.ok || /text\/html/i.test(r.headers.get('content-type') || '')) throw new Error('outfits: ' + u); return r.arrayBuffer(); }).then(function (b) { var v = new Uint8Array(b, 0, Math.min(4, b.byteLength)); if (sig.some(function (x, i) { return v[i] !== x; })) throw new Error('outfits: bad file ' + u); PB[u] = b.byteLength; note(); return b; }); }
  O.table = function () { return J ? Promise.resolve(J) : once('json', function () { return fetch(B + 'outfits.json').then(function (r) { if (!r.ok) throw new Error('outfits.json'); return r.json(); }).then(function (j) { if (!j || !j.items || !j.kids) throw new Error('outfits.json'); return (J = j); }); }); };
  function image(u) { return once(u, function () { return load(u, [0xff, 0xd8]).then(function (b) { return { u: u, b: b }; }); }); }
  function open(f) {                                                                       // -> promise of the unpacked picture; f.done() afterwards
    return new Promise(function (ok, no) {
      var i = new Image(), url = null, second = false, U = g.URL, n = 0, end = function () { if (url) { U.revokeObjectURL(url); url = null; } if (n) { extra -= n; n = 0; } };
      i.onload = function () { if (!i.width) return i.onerror(); var go = function () { n = i.width * i.height * 4; extra += n; note(); ok({ im: i, done: end }); }; if (i.decode) i.decode().then(go, go); else go(); };
      i.onerror = function () { end(); if (second) return no(new Error('outfits: ' + f.u)); second = true; i.crossOrigin = 'anonymous'; i.src = B + f.u; };       // a page that forbids blob: pictures
      try { url = U.createObjectURL(new Blob([f.b], { type: 'image/jpeg' })); i.src = url; } catch (e) { i.onerror(); }
    });
  }
  function piece(u) { return once(u, function () { return load(u, [0x67, 0x6c, 0x54, 0x46]).then(function (b) { var d = new DataView(b), n = d.getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, n))), o = 28 + n, A = [Float32Array, Int8Array, Uint16Array, Uint8Array, Uint8Array, Uint16Array], v = j.bufferViews.map(function (x, i) { return new A[i](b, o + x.byteOffset, x.byteLength / A[i].BYTES_PER_ELEMENT); }); return { runs: j.asset.extras.runs, box: j.accessors[0].min ? [j.accessors[0].min, j.accessors[0].max] : null, n: j.accessors[0].count, P: v[0], N: v[1], U: v[2], J: v[3], W: v[4], I: v[5] }; }); }); }

  // ---------- work in steps ----------
  var Q = [], cur = null, armed = false, waits = false, held = false, fast = 0, pend = 0, stat = O.stat = { steps: 0, worst: 0, what: '', by: {} };
  function arm() {
    if (armed || waits || (held && !fast) || !(cur || Q.length)) return; armed = true; var done = false, t, go = function () { if (done) return; done = true; clearTimeout(t); armed = false; turn(); }; if (g.requestAnimationFrame) { g.requestAnimationFrame(go); t = setTimeout(go, 250); } else t = setTimeout(go, 0);      // a tab in the background gets no frames
  }
  function turn() {
    var t0 = now(), n = 0; if (held && !fast) return;
    while (cur || Q.length) {
      if (!cur) cur = Q.shift(); if (cur.dead()) { cur.end(null); cur = null; continue; } if (!cur.steps.length) { var c = cur; cur = null; c.end(true); continue; }
      if (n && (!fast || now() - t0 >= fast)) break; var s = cur.steps.shift(), a = now(), r = null; n++;
      try { r = s[1](); } catch (e) { var x = cur; cur = null; x.end(null, e); continue; } var d = now() - a; stat.steps++; stat.by[s[0]] = Math.max(stat.by[s[0]] || 0, d); if (d > stat.worst) { stat.worst = d; stat.what = s[0]; } note();
      if (r && r.then) { waits = true; r.then(function () { waits = false; arm(); }, function (e) { waits = false; if (cur) { var y = cur; cur = null; y.end(null, e); } arm(); }); return; }
    }
    if (cur || Q.length) arm(); else rest();
  }
  function rest() { if (O.phone && !fast && !pend) forget(); if (WORK) { WORK.width = WORK.height = 0; WORK = null; } }
  O.pause = function () { held = true; return O; }; O.resume = function () { held = false; arm(); return O; };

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

  // ---------- mesh of a set: the pieces one after the other, stored like the kids' own files (28 bytes a point) ----------
  function mesher(job, L, lift, k, bones) {
    var nv = 0, ni = 0, map = J.joints.map(function (n) { return Math.max(0, bones.indexOf(n)); }), q = J.kids[k].scale; L.forEach(function (g) { nv += g.n; ni += g.I.length; });
    var big = bones.length > 256, p = new Float32Array(nv * 3), n = new Int8Array(nv * 4), u = new Uint16Array(nv * 2), j = new (big ? Uint16Array : Uint8Array)(nv * 4), w = new Uint8Array(nv * 4), x = new (nv < 65536 ? Uint16Array : Uint32Array)(ni), o = 0, t = 0;
    var ft = {}; ['foot_L', 'foot_R', 'toe_L', 'toe_R'].forEach(function (b) { ft[J.joints.indexOf(b)] = 1; });
    var M = { bytes: 2 * (p.byteLength + n.byteLength + u.byteLength + j.byteLength + w.byteLength + x.byteLength), geo: null };
    L.forEach(function (g) {
      var o0 = o, t0 = t; o += g.n; t += g.I.length;
      job.steps.push(['mesh', function () {
        var i, c, a = g.J, m = o0 * 4, e = g.n * 4; p.set(g.P, o0 * 3); n.set(g.N, m); u.set(g.U, o0 * 2); w.set(g.W, m); if (g.raw) j.set(a, m); else for (i = 0; i < e; i++) j[m + i] = map[a[i]];
        if (lift && g.leg) for (i = 0; i < g.n; i++) { var f = 0; for (c = 0; c < 4; c++) if (ft[a[i * 4 + c]]) f += g.W[i * 4 + c] / 255; if (f > .02) { var y = p[(o0 + i) * 3 + 1]; p[(o0 + i) * 3 + 1] = y + .008 * q * Math.min(1, Math.max(0, 1 - y / (.060 * q))); } }      // barefoot kid steps onto the sole
      }], ['index', function () { var I = g.I, e = I.length, S = [], i; if (!o0) return x.set(I, t0); for (i = 0; i < e; i += 5000) (function (a, b) { S.push(['index', function () { for (var i = a; i < b; i++) x[t0 + i] = I[i] + o0; }]); })(i, Math.min(e, i + 5000)); job.add(S); }]);
    });
    job.steps.push(['bounds', function () {
      var G = new T.BufferGeometry(), A = function (a, s, z) { return new T.BufferAttribute(a, s, z); }; G.setAttribute('position', A(p, 3)); G.setAttribute('normal', A(n, 4, true)); G.setAttribute('uv', A(u, 2, true)); G.setAttribute('skinIndex', A(j, 4)); G.setAttribute('skinWeight', A(w, 4, true)); G.setIndex(A(x, 1)); G.name = 'outfit';
      var a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; L.forEach(function (g) { var B = g.box || box(g.P, g.n); for (var c = 0; c < 3; c++) { a[c] = Math.min(a[c], B[0][c]); b[c] = Math.max(b[c], B[1][c] + (lift && c === 1 ? .009 : 0)); } }); G.boundingBox = new T.Box3(new T.Vector3(a[0], a[1], a[2]), new T.Vector3(b[0], b[1], b[2]));
      G.boundingSphere = ball(a, b); G.userData.bytes = M.bytes; M.geo = G;
    }]);
    return M;
  }
  function box(p, n) { var a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], i, c, v; for (i = 0; i < n * 3; i += 3) for (c = 0; c < 3; c++) { v = p[i + c]; if (v < a[c]) a[c] = v; if (v > b[c]) b[c] = v; } return [a, b]; }
  function ball(a, b) { var x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2]; return new T.Sphere(new T.Vector3(a[0] + x / 2, a[1] + y / 2, a[2] + z / 2), Math.sqrt(x * x + y * y + z * z) / 2); }      // round the box: a little larger than needed, never smaller
  function reader(a) { var d = a.isInterleavedBufferAttribute, r = d ? a.data.array : a.array, s = d ? a.data.stride : a.itemSize, f = d ? a.offset : 0, z = a.normalized ? ({ Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 })[r.constructor.name] || 1 : 1; return function (i, k) { return r[i * s + f + k] / z; }; }      // read the arrays themselves: r128 and r187 treat normalized values differently
  // the kid's own body mesh in the layout of a piece (only a hat or a held item is added to it)
  function whole(g) {
    var A = g.attributes, n = A.position.count, i, k, p = reader(A.position), m = reader(A.normal), t = reader(A.uv), a = reader(A.skinIndex), w = reader(A.skinWeight), I = g.index.array, o = { raw: true, n: n, P: new Float32Array(n * 3), N: new Int8Array(n * 4), U: new Uint16Array(n * 2), J: new Uint16Array(n * 4), W: new Uint8Array(n * 4), I: I, runs: [['body', g.index.count / 3]] }, V = 1024 / J.atlas[1];
    for (i = 0; i < n; i++) { for (k = 0; k < 3; k++) { o.P[i * 3 + k] = p(i, k); o.N[i * 4 + k] = Math.round(m(i, k) * 127); } o.U[i * 2] = Math.round(t(i, 0) * 65535); o.U[i * 2 + 1] = Math.round(t(i, 1) * V * 65535); for (k = 0; k < 4; k++) { o.J[i * 4 + k] = a(i, k); o.W[i * 4 + k] = Math.round(w(i, k) * 255); } } return o;
  }
  // a mesh that shows the same points with other numbers in a few attributes; the shared ones are left alone when it is freed
  function alike(g, own_) { var G = new T.BufferGeometry(), k; for (k in g.attributes) if (!/^morph(Target|Normal)\d/.test(k)) G.setAttribute(k, own_[k] || g.attributes[k]); if (g.morphAttributes) { for (k in g.morphAttributes) G.morphAttributes[k] = g.morphAttributes[k]; G.morphTargetsRelative = g.morphTargetsRelative; } G.setIndex(own_.index || g.index); (g.groups || []).forEach(function (x) { G.addGroup(x.start, x.count, x.materialIndex); }); G.boundingBox = g.boundingBox; G.boundingSphere = g.boundingSphere; G.userData.mine = Object.keys(own_); return G; }
  function free(G) { var m = G.userData.mine; if (m) { for (var k in G.attributes) if (m.indexOf(k) < 0) delete G.attributes[k]; if (m.indexOf('index') < 0) G.index = null; G.morphAttributes = {}; } G.dispose(); G.attributes = {}; G.index = null; }
  // head and other skin in the big picture: it stands in the upper 1024 of 1280 rows there
  function lower(g) { var t = reader(g.attributes.uv), n = g.attributes.uv.count, a = new Uint16Array(n * 2), V = 1024 / J.atlas[1], i, q = g.attributes.uv, r = q.array; if (r && r.constructor === Uint16Array && q.normalized && q.itemSize === 2 && !q.isInterleavedBufferAttribute) for (i = 0; i < n * 2; i += 2) { a[i] = r[i]; a[i + 1] = r[i + 1] * V + .5; } else for (i = 0; i < n; i++) { a[i * 2] = Math.round(Math.min(1, Math.max(0, t(i, 0))) * 65535); a[i * 2 + 1] = Math.round(Math.min(1, Math.max(0, t(i, 1))) * V * 65535); } var G = alike(g, { uv: new T.BufferAttribute(a, 2, true) }); G.name = 'outfit_skin'; G.userData.bytes = a.byteLength * 2 + (parseInt(T.REVISION, 10) > 132 && g.morphAttributes && g.morphAttributes.position ? g.morphAttributes.position.length * g.attributes.position.count * (g.morphAttributes.normal ? 32 : 16) : 0); return G; }
  // hair under a hat or a band: pressed down onto the head, never cut off at the edge; what is fully covered is not drawn; a ponytail comes out below the edge
  function presser(job, get, H, hat, lod) {
    var g, a, n, P_, h, t = H.hats[hat], R = H.R, over = t.kind === 'over', tl = (H.tail && H.tail[lod]) || [], d = t.tail, isT, S = { geo: null }, part = 250;
    function some(i, e) {
      for (; i < e; i++) {
        var x = a.getX(i), y = a.getY(i), z = a.getZ(i); if (over && d && isT[i]) { x += d[0]; y += d[2]; z -= d[1]; }
        var X = x - H.c[0], Y = z + H.c[1], Z = y - H.c[2], r = Math.sqrt(X * X + Y * Y + Z * Z) || 1e-6, th = Math.atan2(X, Y), el = Math.asin(Z / r), u = ((th / (2 * Math.PI)) % 1 + 1) % 1, p = u * H.nt, q = Math.min(H.ne - 1.001, Math.max(0, (el - H.e0) / (Math.PI / 2 - H.e0) * (H.ne - 1))), i0 = Math.floor(p) % H.nt, i1 = (i0 + 1) % H.nt, j = Math.floor(q), f = p - Math.floor(p), v = q - j;
        var sk = ((R[i0 * H.ne + j] * (1 - f) + R[i1 * H.ne + j] * f) * (1 - v) + (R[i0 * H.ne + j + 1] * (1 - f) + R[i1 * H.ne + j + 1] * f) * v) / 1e5, m = u * 24, m0 = Math.floor(m) % 24, w = m - Math.floor(m), up = (y - H.ez) - (t.rim[m0] * (1 - w) + t.rim[(m0 + 1) % 24] * w), D = over ? Math.max(0, -up) : Math.max(0, Math.abs(up) - t.h), pe = t.pad * .8 + D + Math.pow(D / .04, 3) * .01, o = r - sk; h[i] = up;
        if (o > 0 && !(isT[i] && (!over || up < 0))) { var k = (sk + pe * (1 - Math.exp(-o / pe))) / r; x = H.c[0] + X * k; z = Y * k - H.c[1]; y = H.c[2] + Z * k; }
        P_[i * 3] = x; P_[i * 3 + 1] = y; P_[i * 3 + 2] = z;
      }
    }
    job.steps.push(['hair', function () {
      g = get(); a = g.attributes.position; n = a.count; P_ = new Float32Array(n * 3); h = new Float32Array(n); isT = new Uint8Array(n); tl.forEach(function (r) { for (var i = r[0]; i < r[1] && i < n; i++) isT[i] = 1; });
      var L = [], i; for (i = 0; i < n; i += part) (function (i) { L.push(['hair', function () { some(i, Math.min(n, i + part)); }]); })(i);
      var s = g.index.array, I = new (n < 65536 ? Uint16Array : Uint32Array)(s.length), ni = 0; for (i = 0; i < s.length; i += 4500) (function (e) { L.push(['hair', function () { for (var j = e, z = Math.min(s.length, e + 4500); j < z; j += 3) if (!over || h[s[j]] < .012 || h[s[j + 1]] < .012 || h[s[j + 2]] < .012) { I[ni++] = s[j]; I[ni++] = s[j + 1]; I[ni++] = s[j + 2]; } }]); })(i);
      L.push(['hair', function () { var G = alike(g, { position: new T.BufferAttribute(P_, 3), index: new T.BufferAttribute(I.slice(0, ni), 1) }); var B = box(P_, n); G.boundingBox = null; G.boundingSphere = ball(B[0], B[1]); G.name = 'hair_under_' + hat; G.userData.bytes = 2 * (P_.byteLength + G.index.array.byteLength); S.geo = G; }]); job.add(L);
    }]);
    return S;
  }

  // ---------- pictures: shared by everybody who shows the same one (hi and lo of a kid), freed with the last one ----------
  var WORK = null, STUB = null;
  function canvas(W, H) { var c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
  function tex(cv, ref) { var t = new T.CanvasTexture(cv); t.flipY = false; if ('colorSpace' in ref) t.colorSpace = ref.colorSpace; else t.encoding = ref.encoding; ['wrapS', 'wrapT', 'magFilter', 'minFilter', 'anisotropy'].forEach(function (k) { t[k] = ref[k]; }); return t; }
  function hold(k) { PIC[k].n++; return PIC[k]; }
  // no more folds: they go from everybody, so that all kids of a match look alike
  function lean() { if (thrift) return; thrift = true; LIVE.forEach(function (h) { h._lean(); }); }
  function drop(k) { var p = PIC[k]; if (!p || --p.n > 0) return; delete PIC[k]; if (p.t) { p.t.dispose(); p.t = null; } if (p.c) { p.c.width = p.c.height = 0; p.c = null; } }
  function card(w, h) { return Math.round(w * h * 4 * 4 / 3); }                             // bytes on the graphics card with the small copies
  // k name, w h size, ref = the kid's own picture (how it is filtered), paint(q, add) puts more steps in
  function picture(job, k, w, h, ref, paint) {
    var p = PIC[k] = { n: 0, w: w, h: h, bytes: card(w, h) + w * h * 4, t: null, c: null };
    job.steps.push(['canvas', function () { p.c = canvas(w, h); var q = p.c.getContext('2d'), L = []; paint(q, L); L.push(['upload', function () { p.t = tex(p.c, ref); if (REND) send(p); }]); job.add(L); }]);
  }
  function send(p) { REND.initTexture(p.t); if (!STUB) STUB = canvas(1, 1); p.t.image = STUB; if (p.c && p.c.getContext) p.c.width = p.c.height = 0; p.c = null; p.bytes = card(p.w, p.h); }
  /* the skin fields in another skin colour: every channel times to/from, done by the canvas itself (nothing is read back). Darker = multiply; the part above 1 is added once more. Hair and brows are dark and stay dark */
  function recolour(q, px, from, to, n) {
    var G = [0, 1, 2].map(function (i) { return to[i] / from[i]; }), rgb = function (a) { return 'rgb(' + a.map(function (v) { return Math.round(255 * Math.min(1, Math.max(0, v))); }).join(',') + ')'; }, over = Math.max(G[0], G[1], G[2]) > 1.002, F = J.skinFields;
      var r = F[n].map(function (v) { return v * px; }), w, i; if (over) { if (!WORK) WORK = canvas(Math.ceil(F.HEAD[2] * px), Math.ceil(F.HEAD[3] * px)); if (WORK.width < r[2] || WORK.height < r[3]) { WORK.width = Math.ceil(Math.max(WORK.width, r[2])); WORK.height = Math.ceil(Math.max(WORK.height, r[3])); } w = WORK.getContext('2d'); }
      if (over) { w.globalCompositeOperation = 'copy'; w.drawImage(q.canvas, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); }
      q.globalCompositeOperation = 'multiply'; q.fillStyle = rgb(G); q.fillRect(r[0], r[1], r[2], r[3]);
      if (over) for (i = 1; i < Math.max(G[0], G[1], G[2]); i++) { w.globalCompositeOperation = 'multiply'; w.fillStyle = rgb(G.map(function (v) { return v - i; })); w.fillRect(0, 0, r[2], r[3]); q.globalCompositeOperation = 'lighter'; q.drawImage(WORK, 0, 0, r[2], r[3], r[0], r[1], r[2], r[3]); }
      q.globalCompositeOperation = 'source-over';
  }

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

  // ---------- one kid (one detail level of him) ----------
  O.wear = function (root, k, eq, o) {
    o = o || {}; var body = null, hair = null, lod = o.lod || 'hi', seq = 0, call = 0, my = null, rig = null, gone = false, tone = o.tone || null, h = { kid: k, lod: lod, key: '', eq: null, missing: [], less: [], error: null, _bytes: 0 };
    var each = function (f) { if (o.meshes) o.meshes.forEach(f); else root.traverse(f); }; each(function (n) { if (n.isSkinnedMesh && !body && /msh_body/.test(n.name)) body = n; if (n.isSkinnedMesh && !hair && /msh_hair/.test(n.name)) hair = n; }); if (!body) throw new Error('outfits: no msh_body');
    var g0 = body.geometry, m0 = body.material, hg = hair && hair.geometry, hm = hair && hair.material, skin = []; each(function (n) { if (n.isMesh && n !== body && n !== hair && n.material === m0) skin.push({ n: n, g: n.geometry }); });      // head and whatever else shows the kid's own picture
    function half() { return o.half === true || (O.phone && !o.full); }
    function wish() { return tone && own(J.tones, tone) && tone !== J.kids[k].tone ? tone : ''; }
    // back to his own things; everything made here is freed
    function strip() {
      body.geometry = g0; body.material = m0; skin.forEach(function (s) { s.n.geometry = s.g; s.n.material = m0; }); if (hair) { hair.geometry = hg; hair.material = hm; } if (!my) return; var m = my; my = null; h._bytes = 0;
      if (m.made) { if (m.made.parent) m.made.parent.remove(m.made); } trash(m);
    }
    function trash(m) { m.geos.forEach(free); m.mats.forEach(function (x) { x.dispose(); }); m.pics.forEach(drop); m.geos = []; m.mats = []; m.pics = []; }
    function out() { var i = LIVE.indexOf(h); if (i >= 0) LIVE.splice(i, 1); if (!LIVE.length) thrift = false; }
    h._lean = function () { if (!my || !my.fold) return; my.mats.forEach(function (m) { if (m.normalMap && m.normalMap === my.foldT) { m.normalMap = null; m.needsUpdate = true; } }); my.pics.splice(my.pics.indexOf(my.fold), 1); drop(my.fold); my.fold = my.foldT = null; if (h.less.indexOf('normal') < 0) h.less.push('normal'); };
    h.off = function () { seq++; call++; strip(); h.key = ''; out(); return h; };
    h.dispose = function () { h.off(); gone = true; rig = null; h.plan = null; h.ready = Promise.resolve(h); if (!LIVE.length && !cur && !Q.length) { forget(); rest(); } return h; };
    h._again = function () { if (gone || !my) return; strip(); h.key = ''; h.set(h.eq); };
    // A file that does not come never undresses anybody: the item is left out and the kid's own piece takes its place; if even that is missing, the kid keeps what he has on (at first: his own finished body mesh).
    function tag(p, slot) { return p.catch(function (e) { e = e instanceof Error ? e : new Error('outfits'); if (!e.slot) e.slot = slot; throw e; }); }
    h.set = function (eq) {
      if (gone) return h; h.eq = eq; h.missing = []; h.less = []; h.error = null; var want = {}, id = ++call; Object.keys(eq || {}).forEach(function (s) { want[s] = eq[s]; });
      function go() { return dress(want).catch(function (e) { if (id !== call) return h; if (e && e.slot && want[e.slot]) { h.missing.push(want[e.slot]); delete want[e.slot]; return go(); } h.error = e; if (g.console) console.warn('outfits: keeps the clothes he has on', e && e.message); return h; }); }
      h.ready = go(); return h;
    };
    // chosen skin: 'light' 'tan' 'deep' 'dark', or null for the painted skin of the kid. Head, arms and legs together; eyes, teeth, hair and clothes stay
    h.tone = function (t) { tone = t || null; return h.set(h.eq); };
    function dress(eq) {
      var me = ++seq; return O.table().then(function () {
        if (me !== seq) return h; if (!own(J.kids, k)) throw new Error('outfits: kid ' + k); var p = plan(k, eq, lod, o.item, o.gold), t = wish(), key = p.key + (t ? '|' + t : ''); if (key === h.key) return h; if (!p.L.length && !p.hair && !t) { strip(); out(); h.key = key; h.plan = p; h.runs = [['body', g0.index.count / 3]]; return h; }
        var nm = !!(m0.normalMap && m0.normalMap.image), J1 = function (x) { return J.items[x] ? J.items[x].slot : ''; }; pend++;
        var mine = p.L.filter(function (x) { return x !== '*'; }).map(function (x) { return 'mesh/' + k + '_' + x + '_' + lod + '.glb'; }), fin = function () { var i = USERS.indexOf(mine); if (i >= 0) USERS.splice(i, 1); if (O.phone) tidy(); }; p.X.forEach(function (x) { var one = J.items[x[0]] && J.items[x[0]].one ? '' : '_' + k; mine.push('tex/' + x[0] + one + '.jpg', 'tex/' + x[0] + '_q' + one + '.jpg'); if (x[2] && nm) mine.push('tex/n_' + x[2] + '_' + k + '.jpg'); }); if (p.hair) mine.push('mesh/' + k + '_' + p.hair + '_' + lod + '.glb', 'tex/' + p.hair + '.jpg'); USERS.push(mine);
        return Promise.all([
          Promise.all(p.L.map(function (x) { return x === '*' ? null : tag(piece('mesh/' + k + '_' + x + '_' + lod + '.glb').then(function (g) { g.leg = /^bot_/.test(x); return g; }), p.of[x]); })),
          Promise.all(p.X.map(function (x) { var end = (J.items[x[0]] && J.items[x[0]].one ? '' : '_' + k) + '.jpg', n = image('tex/' + x[0] + x[4] + end); return tag(x[4] ? n.catch(function () { return image('tex/' + x[0] + end); }) : n, J1(x[0]) || (x[3] ? 'shirt' : '')); })),
          nm ? Promise.all(p.X.map(function (x) { return x[2] ? image('tex/n_' + x[2] + '_' + k + '.jpg').catch(function () { return null; }) : null; })) : null,
          p.hair ? tag(Promise.all([piece('mesh/' + k + '_' + p.hair + '_' + lod + '.glb'), image('tex/' + p.hair + '.jpg')]), 'hair') : null
        ]).then(function (r) { pend--; if (me !== seq) { fin(); return h; } return new Promise(function (ok, no) { Q.push(job(me, p, t, key, r, function (x) { fin(); ok(x); }, function (e) { fin(); no(e); })); arm(); }); }, function (e) { pend--; fin(); if (!pend && !cur && !Q.length) rest(); throw e; });
      });
    }
    // the work for one set, in steps; nothing is shown before the last one
    function job(me, p, t, key, r, ok, no) {
      var N = { geos: [], mats: [], pics: [], made: null }, geo = null, hgeo = null, hpic = null, pc = null, pn = null, low = [], px = half() ? .5 : 1, big = p.L.length > 0, A = J.atlas, F = J.fields, K = J.kids[k], ref = m0.map, nref = m0.normalMap;
      var W = { steps: [], add: function (L) { W.steps.unshift.apply(W.steps, L); }, dead: function () { return me !== seq; }, end: function (done, e) { if (done) return ok(h); trash(N); if (e) no(e); else ok(h); } };
      function take(x) { if (N.pics.indexOf(x) < 0) { hold(x); N.pics.push(x); } return PIC[x]; }
      function size() { return big ? [A[0] * px, A[1] * px] : [1024 * px, 1024 * px]; }
      function names() { var id = [ref.uuid, k, px, big ? 'A' : 'O', t].join('|'); return [id + '|' + (p.re ? p.under : '') + p.X.map(function (x) { return x[0] + x[4]; }).join(','), nref ? ['N', nref.uuid, k, px].join('|') + p.X.map(function (x) { return x[2] || ''; }).join(',') : '']; }
      // the budget first: what does not fit is left out in this order: small copies of folds (normal picture), full size, the clothes
      W.steps.push(['budget', function () {
        var nm = big && !!r[2] && !thrift, use_ = big || !!t, need = function () { var z = size(), a = names(), n = 0; if (use_ && !PIC[a[0]]) n += card(z[0], z[1]) + (REND ? 0 : z[0] * z[1] * 4); if (nm && !PIC[a[1]]) n += card(z[0], z[1]) + (REND ? 0 : z[0] * z[1] * 4); r[0].forEach(function (g) { n += g ? 2 * (g.n * 28 + g.I.byteLength) : 2 * (g0.attributes.position.count * 28 + g0.index.count * 2); }); if (hair || p.hair) n += p.hat || p.hair ? 2e5 : 0; if (use_) n += Math.round(Math.max(z[0] * z[1] * (REND ? 4 : 0), 0)) + 7e5; return n; };      // + the canvas while it is painted, + one unpacked picture
        var fits = function () { return O.mem().total + need() <= O.budget; };
        if (big && !!r[2] && thrift) h.less.push('normal'); if (!fits()) tidy(); if (!fits() && my) { strip(); out(); h.key = ''; } if (!fits() && !thrift) { lean(); if (nm) { nm = false; h.less.push('normal'); } } if (!fits() && px === 1) { px = .5; h.less.push('half'); }
        if (!fits()) { h.less.push('clothes'); throw new Error('outfits: memory budget'); }
        W.add(work(nm, use_));
      }]);
      function work(nm, use_) {
        var S = W.steps, L; W.steps = []; var a = names(), z = size(), bones = body.skeleton.bones.map(jn);
        // hi and lo of a kid, or two kids alike: the second one finds the picture ready
        if (use_) {
          if (!PIC[a[0]]) picture(W, a[0], z[0], z[1], ref, function (q, L) {
            q.scale(px, px); L.push(['picture', function () { q.drawImage(ref.image, 0, 0, 1024, 1024); if (big && p.re) { q.fillStyle = p.under; q.fillRect.apply(q, F.UNDER); } }]); if (big) p.X.forEach(function (x, i) { if (x[3]) patch(L, q, r[1][i], F[x[1]], J.items[x[0]] ? J.items[x[0]].slot : 'shirt'); });
            if (t) Object.keys(J.skinFields).forEach(function (n) { L.push(['skin', function () { q.setTransform(1, 0, 0, 1, 0, 0); recolour(q, px, J.tones[K.tone], J.tones[t], n); q.setTransform(px, 0, 0, px, 0, 0); }]); }); if (big) p.X.forEach(function (x, i) { if (!x[3]) patch(L, q, r[1][i], F[x[1]], J.items[x[0]] ? J.items[x[0]].slot : ''); });
          }); pc = take(a[0]);
        }
        if (nm) {
          if (!PIC[a[1]]) picture(W, a[1], z[0], z[1], nref, function (q, L) {
            q.scale(px, px); L.push(['picture', function () { q.fillStyle = 'rgb(128,128,255)'; q.fillRect(0, 0, A[0], A[1]); q.drawImage(nref.image, 0, 0, 1024, 1024); }]); p.X.forEach(function (x, i) { if (x[3]) return; var f = F[x[1]]; L.push(['fold', function () { q.fillStyle = 'rgb(128,128,255)'; q.fillRect(f[0], f[1], f[2], f[3]); }]); if (r[2][i]) patch(L, q, r[2][i], f, ''); });
          }); pn = take(a[1]); N.fold = a[1]; N.foldT = 1;
        }
        if (big) { if (p.L.indexOf('*') >= 0) W.steps.push(['own', function () { r[0][p.L.indexOf('*')] = whole(g0); W.add(mesh()); }]); else W.steps = W.steps.concat(mesh()); }
        function mesh() { var keep = W.steps, M, out_; W.steps = []; M = mesher(W, r[0], p.lift, k, bones); W.steps.push(['mesh', function () { geo = M.geo; N.geos.push(geo); h.tris = geo.index.count / 3; }]); out_ = W.steps; W.steps = keep; return out_; }
        if (big && t) skin.forEach(function (s) { W.steps.push(['head', function () { var G = lower(s.g); N.geos.push(G); low.push([s.n, G]); }]); });
        // the hair of the set: his own or a bought cut (a kid without a hair mesh gets one), pressed down when a hat is on
        if (p.hair) { var hk = 'H|' + p.hair + '|' + px + '|' + ref.uuid; if (!PIC[hk]) { var hp = PIC[hk] = { n: 0, w: 0, h: 0, bytes: 0, t: null, c: null }; W.steps.push(['hair', function () { return open(r[3][1]).then(function (f) { var i = f.im; hp.w = Math.round(i.width * px); hp.h = Math.round(i.height * px); hp.c = canvas(hp.w, hp.h); hp.c.getContext('2d').drawImage(i, 0, 0, hp.w, hp.h); f.done(); hp.bytes = card(hp.w, hp.h) + hp.w * hp.h * 4; hp.t = tex(hp.c, ref); if (REND) send(hp); }, function (e) { e.slot = 'hair'; throw e; }); }]); } hpic = take(hk); (function () { var M = mesher(W, [r[3][0]], false, k, bones); W.steps.push(['hair', function () { hgeo = M.geo; N.geos.push(hgeo); }]); })(); }
        if ((hair || p.hair) && p.hat && K.head && own(K.head.hats, p.hat)) { var Z = presser(W, function () { return hgeo || hg; }, K.head, p.hat, p.hair ? '' : lod); W.steps.push(['hair', function () { hgeo = Z.geo; N.geos.push(hgeo); }]); }
        W.steps.push(['swap', function () { swap(nm); }]); L = W.steps; W.steps = S; return L;
      }
      function patch(L, q, f, a, slot) { L.push(['cloth', function () { return open(f).then(function (x) { if (!W.dead()) q.drawImage(x.im, a[0], a[1], a[2], a[3]); x.done(); }, function (e) { e.slot = slot; throw e; }); }]); }
      function swap() {
        strip(); var m = m0, s = null, hmat; if (big) { m = dupe(m0); m.map = pc.t; m.normalMap = pn ? pn.t : null; if (o.shade !== false) shade(m, m0); N.mats.push(m); body.geometry = geo; body.material = m; }
        if (t) { s = dupe(m0); s.map = pc.t; if (big) s.normalMap = pn ? pn.t : null; N.mats.push(s); if (!big) { body.material = s; skin.forEach(function (x) { x.n.material = s; }); } else low.forEach(function (x) { x[0].geometry = x[1]; x[0].material = s; }); }
        if (p.hair) { hmat = hm; if (!hmat) each(function (n) { if (!hmat && n.isMesh && n.material && /hair/.test(n.material.name || '')) hmat = n.material; }); hmat = dupe(hmat || m0); hmat.normalMap = null; hmat.map = hpic.t; hmat.side = T.DoubleSide; N.mats.push(hmat); }
        if (p.hair && !hair) { var M = N.made = new T.SkinnedMesh(hgeo, hmat); M.name = 'msh_hair_bought'; M.castShadow = body.castShadow; M.receiveShadow = body.receiveShadow; M.frustumCulled = body.frustumCulled; M.bind(body.skeleton, body.bindMatrix); body.add(M); } else if (hair) { if (hgeo) hair.geometry = hgeo; if (hmat) hair.material = hmat; }
        if (N.fold) N.foldT = pn.t; my = N; N = { geos: [], mats: [], pics: [], made: null }; h._bytes = my.geos.reduce(function (n, x) { return n + (x.userData.bytes || 0); }, 0); if (LIVE.indexOf(h) < 0) LIVE.push(h);
        h.runs = big ? [].concat.apply([], r[0].map(function (g) { return g.runs; })) : [['body', g0.index.count / 3]]; h.key = key; h.plan = p; note();
      }
      return W;
    }
    h.gold = function (q) { o.gold = q; return h.set(h.eq); };                             // self-woven pieces of the best quality {id: 1} (marble.cosCache.q): gold thread at the edges
    h.hold = function (mode) { o.item = mode; return h.set(h.eq); };                       // 'hand' (hub, standing) or 'carry' (both hands free: the marble game)
    h.tick = function () { if (!h.plan || !h.key) return; var c = J.kids[k].cover.indexOf(h.plan.bot) >= 0; var a = !!h.plan.hat || h.plan.grip; if (!c && !a) return; rig = rig || O.kneeler(root, body); if (c) rig.pose(); if (a) rig.avoid(J.kids[k], h.plan.hat, h.plan.grip ? J.items[h.plan.e.item].mesh : ''); if (h.plan.grip) rig.grip(); };      // after mixer.update(), every frame: only does something in a skirt and close to the ground
    h._show = function (on) { var L = []; each(function (n) { L.push(n); }); if (my && my.made) L.push(my.made); L.push(body); for (var q = root; q; q = q.parent) L.push(q); if (on) { h._was = L.map(function (n) { return [n, n.visible, n.frustumCulled]; }); L.forEach(function (n) { n.visible = true; n.frustumCulled = false; }); } else if (h._was) { h._was.forEach(function (x) { x[0].visible = x[1]; x[0].frustumCulled = x[2]; }); h._was = null; } };
    h.set(eq); return h;
  };

  /* ---------- everything before the match ----------
     list: [{root, kid, eq, options}] or handles of wear(). o: renderer; scene + camera (compiles) or draw(handle) (your own way to draw one frame: surer, because it uses your own targets and lights); progress(done, all); timeout ms (15000); ms of work per frame (12)
     Resolves always, with {handles, ok, late, missing, less, mem, ms, worst, what}. ok false = somebody keeps his own clothes for this match. */
  O.prepare = function (list, o) {
    o = o || {}; if (o.renderer) use(o.renderer); var t0 = now(), over = false, n = 0, W0 = stat.worst, X0 = stat.what; stat.worst = 0; stat.what = ''; fast = o.ms || 12; arm(); var H = []; list.forEach(function (x) { try { H.push(x.set ? x : O.wear(x.root, x.kid, x.eq, x.options)); } catch (e) { if (g.console) console.warn('outfits', e && e.message); } });
    var tell = function () { n++; if (o.progress) try { o.progress(n, H.length); } catch (e) { } };
    var all = Promise.all(H.map(function (h) { return h.ready.then(function () { return h.key ? warm(h) : null; }).then(tell, tell); }));
    function warm(h) {
      return new Promise(function (ok) {
        Q.push({ dead: function () { return over; }, end: function () { ok(); }, steps: [['compile', function () {
          var r = o.renderer || REND, p; if (!o.draw && !(r && o.scene && o.camera)) return; h._show(true); try { if (o.draw) o.draw(h); else if (r.compileAsync) p = r.compileAsync(o.scene, o.camera); else r.compile(o.scene, o.camera); } catch (e) { if (g.console) console.warn('outfits: compile', e && e.message); } h._show(false); if (p && p.then) return p.then(null, function () { });
        }]] }); arm();
      });
    }
    var out = { handles: H }; out.ready = Promise.race([all, new Promise(function (ok) { setTimeout(ok, o.timeout || 15000); })]).then(function () {
      over = true; fast = 0; out.late = H.filter(function (h) { return !h.key; }).map(function (h) { return h.kid; }); out.late.length && H.forEach(function (h) { if (!h.key) h.off(); }); out.missing = [].concat.apply([], H.map(function (h) { return h.missing; })); out.less = [].concat.apply([], H.map(function (h) { return h.less; })); if (!cur && !Q.length) rest(); out.mem = O.mem(); out.ms = Math.round(now() - t0); out.worst = Math.round(stat.worst * 10) / 10; out.what = stat.what; if (W0 > stat.worst) { stat.worst = W0; stat.what = X0; } out.ok = !out.late.length && !out.missing.length && !out.less.length; return out;
    }); return out;
  };
  // everything of everybody: clothes, pictures, meshes, materials, loaded files
  O.dispose = function () { LIVE.slice().forEach(function (h) { h.dispose(); }); Q.forEach(function (j) { j.end(null); }); Q = []; if (cur) { var c = cur; cur = null; c.end(null); } forget(); if (WORK) { WORK.width = WORK.height = 0; WORK = null; } return O.mem(); };
})(typeof window !== 'undefined' ? window : globalThis);
