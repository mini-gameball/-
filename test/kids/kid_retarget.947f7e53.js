/* kid_retarget.js - puts the shared kid clips on one kid's own skeleton (rig v2). No dependencies; works on THREE.AnimationClip of three r128.
   retargetClip(clipSet, name, kidId, boneTable) -> AnimationClip      one clip, for use on first play
   start(clipSet, kidId, boneTable, names) -> { step(ms), need(name), clips }      time-sliced, for idle time
   retarget(clipSet, kidId, boneTable) -> [AnimationClip]      everything at once.   All three give identical clips; the source clips are not changed
     clipSet   { clips: all clips of the kid_clips*.glb files, meta: kid_clips.json }
     boneTable shared/rig_v2.json
   Every returned clip has clip.kid = events, release, start_line_z ... for this kid (metres, +Y up).
   Method (closed form, no iteration): legs, trunk, head and fingers keep their rotations. An arm is solved with two-bone IK only while its hand touches something
   (weight w from meta.clips[..].ik, wrist target from the track ik_hand_L/R); free swings keep their rotations. Feet are longer: with a raised heel the ankle is
   moved so that the ball of the foot stays where it was. All maths in the frame of the bone `root` (x left, -y forward, z up). */
(function (g, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else g.KidRetarget = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var FPS = 30, R_MARBLE = .008, TOE_GAP = .010, EPS = 1e-4,     // EPS: clip times are 32-bit floats and may end a hair after the interval
    abs = Math.abs, sqrt = Math.sqrt;
  // ---- small vector / quaternion kit (xyzw)
  function v3(a, b, c) { return [a, b, c]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a) { return sqrt(dot(a, a)); }
  function unit(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function qm(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
  function qc(a) { return [-a[0], -a[1], -a[2], a[3]]; }
  function qr(q, v) { var x = q[0], y = q[1], z = q[2], w = q[3], a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; }
  function qn(q) { var l = sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; }
  function slerp(a, b, t) {
    var d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; }
    var u, v; if (d > .9999995) { u = 1 - t; v = t; } else { var h = Math.acos(d), n = Math.sin(h); u = Math.sin((1 - t) * h) / n; v = Math.sin(t * h) / n; }
    v *= s; return qn([a[0] * u + b[0] * v, a[1] * u + b[1] * v, a[2] * u + b[2] * v, a[3] * u + b[3] * v]);
  }
  function frame(y, xh) {                                             // quaternion of the frame with Y = y and X nearest to xh
    var x = unit(sub(xh, mul(y, dot(xh, y)))), z = cross(x, y), a = x[0], b = y[1], c = z[2], t = a + b + c, s;
    if (t > 0) { s = sqrt(t + 1) * 2; return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; }
    if (a > b && a > c) { s = sqrt(1 + a - b - c) * 2; return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; }
    if (b > c) { s = sqrt(1 + b - a - c) * 2; return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; }
    s = sqrt(1 + c - a - b) * 2; return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
  }
  function ss(a, b, x) { if (b <= a) return x >= a ? 1 : 0; var t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  // ---- linear track sampler with a moving cursor
  function Sampler(tr, size, rest) {
    if (!tr) return function () { return rest; };
    var T = tr.times, V = tr.values, n = T.length, i = 0;
    function at(k) { k *= size; return size === 3 ? [V[k], V[k + 1], V[k + 2]] : qn([V[k], V[k + 1], V[k + 2], V[k + 3]]); }      // stored as int16: normalise
    return function (t) {
      if (t <= T[0]) return at(0); if (t >= T[n - 1]) return at(n - 1);
      if (t < T[i]) i = 0; while (T[i + 1] <= t) i++;
      var u = (t - T[i]) / (T[i + 1] - T[i]); return size === 3 ? mix(at(i), at(i + 1), u) : slerp(at(i), at(i + 1), u);
    };
  }
  /* two-bone solve that keeps the bend plane and the twist of the source limb.
     A start joint, a b bone lengths, P wanted end, qU qL source world rotations (bone = +Y), sw extra turn of the middle joint about the line A-P (rad) */
  function limb(A, a, b, P, qU, qL, sw) {
    var d1 = qr(qU, [0, 1, 0]), d2 = qr(qL, [0, 1, 0]), x1 = qr(qU, [1, 0, 0]), n = unit(add(cross(d1, d2), mul(x1, .02)));
    var d = sub(P, A), L = len(d), u = mul(d, 1 / (L || 1)), mx = (a + b) * .9995, mn = abs(a - b) * 1.02; L = L > mx ? mx : L < mn ? mn : L;
    var m = unit(sub(n, mul(u, dot(n, u)))); if (sw) { var c = Math.cos(sw), s = Math.sin(sw); m = add(mul(m, c), mul(cross(u, m), s)); }
    var x = (a * a - b * b + L * L) / (2 * L), h = sqrt(Math.max(0, a * a - x * x)), E = add(A, add(mul(u, x), mul(cross(u, m), h))), End = add(A, mul(u, L));
    var e1 = unit(sub(E, A)), e2 = unit(sub(End, E));
    return { U: qm(frame(e1, m), qm(qc(frame(d1, n)), qU)), L: qm(frame(e2, m), qm(qc(frame(d2, n)), qL)), mid: E, end: End };
  }
  function weight(iv, t) { var w = 0; for (var i = 0; i < iv.length; i++) { var k = iv[i]; if (t >= k.t0 - EPS && t <= k.t1 + EPS) w = Math.max(w, (k.fadeIn ? ss(k.t0, k.t0 + k.fadeIn, t) : 1) * (k.fadeOut ? 1 - ss(k.t1 - k.fadeOut, k.t1, t) : 1)); } return w; }

  /* one clip as a job: frame(f) for f = 0 .. N-1, then finish() */
  function job(clip, M, kid, tab) {
    var ord = tab.order, par = tab.parent, id = {}, i, tr = {}, T1 = tab.clip_translation, K = tab.kids[kid], T2 = K.translation, Q0 = tab.rest_rotation, s = K.scale, dr = (1 - s) * R_MARBLE;
    for (i = 0; i < ord.length; i++) id[ord[i]] = i;
    clip.tracks.forEach(function (x) { tr[x.name] = x; });
    var Vec, Quat; clip.tracks.forEach(function (x) { if (/quaternion$/.test(x.name)) Quat = x.constructor; else if (/position$/.test(x.name)) Vec = x.constructor; });
    function rot(n) { return Sampler(tr[n + '.quaternion'], 4, Q0[id[n]]); }
    function pos(n) { return Sampler(tr[n + '.position'], 3, T1[id[n]]); }
    // ---- sample times: 30 per second plus the denser keys of the fast releases
    var dur = clip.duration, G = [], n = Math.round(dur * FPS); for (i = 0; i <= n; i++) G.push(Math.min(dur, i / FPS));
    ['middle1_R', 'thumb2_R', 'hand_R', 'sock_coin', 'sock_marble_flick'].forEach(function (b) { [b + '.quaternion', b + '.position'].forEach(function (k) { if (tr[k]) for (var j = 0; j < tr[k].times.length; j++) G.push(tr[k].times[j]); }); });
    if (M.release) G.push(M.release.t); if (M.flight) G.push(M.flight.t, M.flight.t - 1 / 240, M.flight.land);
    G.sort(function (a, b) { return a - b; }); var ts = [G[0]]; for (i = 1; i < G.length; i++) if (G[i] - ts[ts.length - 1] > .002 && G[i] <= dur + 1e-6) ts.push(G[i]);
    var N = ts.length, S = {}, out = {}, used = { L: false, R: false }, feet = false;
    ['hips', 'spine1', 'spine2', 'spine3'].concat.apply(['hips', 'spine1', 'spine2', 'spine3'], ['L', 'R'].map(function (c) { return ['clavicle_', 'upper_arm_', 'forearm_', 'hand_', 'thigh_', 'shin_', 'foot_', 'toe_'].map(function (b) { return b + c; }); })).forEach(function (b) { S[b] = rot(b); });
    var hipP = pos('hips'), ikP = {}, ikQ = {}, IV = { L: [], R: [] }, KN = { L: [], R: [] }, RS = { L: [], R: [] }, AO = (K.arm_out || 0) * Math.PI / 180, LI = K.lift || {}, OU = M.out || []; (M.rest || []).forEach(function (v) { RS[v.hand].push(v); }); (M.knee || []).forEach(function (v) { KN[v.leg].push(v); }); (M.ik || []).forEach(function (v) { IV[v.hand].push(v); used[v.hand] = true; }); if (K.arm_out) used.L = used.R = true; OU.forEach(function (v) { used[v.hand] = true; });
    ['L', 'R'].forEach(function (c) { ikP[c] = Sampler(tr['ik_hand_' + c + '.position'], 3, null); ikQ[c] = Sampler(tr['ik_hand_' + c + '.quaternion'], 4, null); });
    var mP = tr['sock_marble_flick.position'] ? pos('sock_marble_flick') : null, hP = pos('sock_marble_hold'), cP = pos('sock_coin'), cQ = rot('sock_coin'), fit = M.fit, fl = M.flight, up = [0, 0, 1];
    function put(name, size, f, v) { if (size === 4) v = qn(v); var o = out[name] || (out[name] = { size: size, v: new Float32Array(N * size), n: name }); for (var j = 0; j < size; j++) o.v[f * size + j] = v[j]; if (size === 4 && f) { var a = f * 4, d = 0; for (j = 0; j < 4; j++) d += o.v[a + j] * o.v[a - 4 + j]; if (d < 0) for (j = 0; j < 4; j++) o.v[a + j] *= -1; } }
    function local(b, qp, q) { return qm(qc(qp), q); }                                             // local rotation of a bone under parent rotation qp
    function half(h, b, loc, k, f) { put(h + '.quaternion', 4, f, qm(Q0[id[h]], slerp([0, 0, 0, 1], qm(qc(Q0[id[b]]), loc), k))); }
    var hold = null, free = null, rest = null;                                                                   // flight state
    function chain(t, sc, T) {                                                                        // trunk: world rotations + clavicle joints
      var q = S.hips(t), p = mul(hipP(t), sc), o = { hips: [p, q] }, b = ['spine1', 'spine2', 'spine3'], k; for (k = 0; k < 3; k++) { p = add(p, qr(q, T[id[b[k]]])); q = qm(q, S[b[k]](t)); }
      o.spine3 = [p, q]; return o;
    }
    function arm(t, c, C1, C2) {
      var qs = C1.spine3[1], qcl = qm(qs, S['clavicle_' + c](t)), qu = qm(qcl, S['upper_arm_' + c](t)), qf = qm(qu, S['forearm_' + c](t)), qh = qm(qf, S['hand_' + c](t));
      var k = [id['clavicle_' + c], id['upper_arm_' + c], id['forearm_' + c], id['hand_' + c]], r = { cl: qcl, u: qu, f: qf, h: qh, q: null };
      var p1 = add(C1.spine3[0], qr(qs, T1[k[0]])); p1 = add(p1, qr(qcl, T1[k[1]])); p1 = add(p1, qr(qu, T1[k[2]])); r.src = add(p1, qr(qf, T1[k[3]]));      // wrist in the source clip
      var A = add(C2.spine3[0], qr(qs, T2[k[0]])); A = add(A, qr(qcl, T2[k[1]])); r.p = add(add(A, qr(qu, T2[k[2]])), qr(qf, T2[k[3]]));                  // wrist with unchanged rotations
      var ao = AO; OU.forEach(function (v) { if (v.hand === c) ao += v.deg * weight([v], t) * Math.PI / 180; });
      if (ao) {                                                                                      // free arms hang a little further out so that the hands clear this kid's skirt or shorts; the tossing arm keeps the same angle all the time, else the coin would drift sideways
        var hd = unit(sub(r.p, A)), th = ao * (M.coin && c === 'R' ? 1 : ss(.5, .85, -hd[2])) * (c === 'L' ? -.5 : .5), y = [0, Math.sin(th), 0, Math.cos(th)]; qu = r.u = qm(y, qu); qf = r.f = qm(y, qf); qh = r.h = qm(y, qh); r.p = add(add(A, qr(qu, T2[k[2]])), qr(qf, T2[k[3]]));
      }
      var w = weight(IV[c], t);
      if (w > 0) {
        var P = mul(ikP[c](t), s); if (c === 'R' && fit) P = add(P, mul(fit.handR, dr * fitW(t)));
        RS[c].forEach(function (v) { P = add(P, mul(v.n, (LI[v.site] || 0) * weight([v], t))); });
        var sw = 0; RS[c].forEach(function (v) { if (v.swivel) sw += v.swivel * weight([v], t) * Math.PI / 180; });
        var g = limb(A, T2[k[2]][1], T2[k[3]][1], mix(r.p, P, w), qu, qf, sw); r.u = g.U; r.f = g.L; r.h = slerp(qh, ikQ[c](t), w); r.p = g.end; r.want = P;
      }
      r.w = w; return r;
    }
    function fitW(t) { return fit ? (fit.t0 ? ss(fit.t0 - .1, fit.t0, t) : 1) * (fit.t1 < dur - 1e-4 ? 1 - ss(fit.t1, fit.t1 + .1, t) : 1) : 0; }
    function thrown(t) {                                                                              // the coin / marble socket: [source world position, new hand-carried world position, hand rotation, hand position]
      var C1 = chain(t, 1, T1), C2 = chain(t, s, T2), a = arm(t, 'R', C1, C2), coin = fl.node === 'sock_coin', l = coin ? cP(t) : hP(t), qh = qm(a.f, qm(qc(a.f), a.h));
      var src0 = qm(qm(qm(qm(C1.spine3[1], S.clavicle_R(t)), S.upper_arm_R(t)), S.forearm_R(t)), S.hand_R(t));
      return [add(a.src, qr(src0, l)), add(a.p, qr(qh, mul(l, s))), qh, a.p, src0];
    }
    function ground(p, h) { return [p[0] * s, p[1] * s, h + s * (p[2] - h)]; }                          // scale a free object, but keep its own size where it rests
    if (fl) { var x0 = thrown(fl.t), x1 = thrown(fl.t - 1 / 240), g0 = ground(x0[0], fl.rest), g1 = ground(x1[0], fl.rest); hold = { d: sub(x0[1], g0), v: mul(sub(sub(x0[1], x1[1]), sub(g0, g1)), 240) }; }
    var foot = {}; ['L', 'R'].forEach(function (c) { var q = Q0[id.hips], w = q; ['thigh_', 'shin_', 'foot_'].forEach(function (b) { w = qm(w, Q0[id[b + c]]); }); foot[c] = { rest: w, d: sub(T2[id['toe_' + c]], mul(T1[id['toe_' + c]], s)) }; foot[c].dl = len(foot[c].d); });
    var SO = K.sole || [[0, 0]], HE = K.heel || [[0, 0]];                                               // gap (m) between this kid's sole and the ground with the heel raised / with the toes raised
    function table(S_, h) { for (var i = 1; i < S_.length; i++) if (h <= S_[i][0]) return S_[i - 1][1] + (S_[i][1] - S_[i - 1][1]) * (h - S_[i - 1][0]) / (S_[i][0] - S_[i - 1][0]); return S_[S_.length - 1][1]; }

    function frame(f) {
      var t = ts[f], C1 = chain(t, 1, T1), C2 = chain(t, s, T2), hq = C2.hips[1], hp = C2.hips[0]; put('hips.position', 3, f, hp);
      ['L', 'R'].forEach(function (c) {
        var a = arm(t, c, C1, C2);
        if (used[c]) {
          var lu = local(0, a.cl, a.u), lf = local(0, a.u, a.f), lh = local(0, a.f, a.h), hb = 'hand_' + c, D = qm(qc(Q0[id[hb]]), lh), an = 2 * Math.atan2(D[1], D[3]); if (an > Math.PI) an -= 2 * Math.PI; else if (an < -Math.PI) an += 2 * Math.PI;
          put('upper_arm_' + c + '.quaternion', 4, f, lu); put('forearm_' + c + '.quaternion', 4, f, lf); put(hb + '.quaternion', 4, f, lh);
          half('shoulder_h_' + c, 'upper_arm_' + c, lu, .5, f); half('elbow_h_' + c, 'forearm_' + c, lf, .5, f); put('forearm_twist_' + c + '.quaternion', 4, f, qm(Q0[id['forearm_twist_' + c]], [0, Math.sin(an * .275), 0, Math.cos(an * .275)]));
        }
        // ---- foot: ankle correction for the longer foot (zero while the foot is flat or strikes with the heel); on a kneeling leg the knee stays where it is and the foot adapts
        var qt = qm(hq, S['thigh_' + c](t)), qs = qm(qt, S['shin_' + c](t)), qf = qm(qs, S['foot_' + c](t)), F = foot[c], m = qm(qf, qc(F.rest)), tw = qn([0, 0, m[2], m[3]]), sh = sub(qr(qm(tw, F.rest), F.d), qr(qf, F.d)), wk = weight(KN[c], t);
        var kt = id['thigh_' + c], ks = id['shin_' + c], kf = id['foot_' + c], ke = id['toe_' + c], A = add(hp, qr(hq, T2[kt])), kn = add(A, qr(qt, T2[ks])), an = add(add(kn, qr(qs, T2[kf])), sh[2] > 0 ? [sh[0], sh[1], sh[2] - table(SO, sh[2] / F.dl)] : [0, 0, -table(HE, -sh[2] / F.dl)]), qF = qf;
        if (wk > 0) { var g = limb(kn, T2[kf][1], T2[ke][1], add(an, qr(qf, T2[ke])), qs, qf, 0); an = mix(an, g.mid, wk); qF = slerp(qf, g.L, wk); }
        var L = limb(A, T2[ks][1], T2[kf][1], an, qt, qs, 0), lt = local(0, hq, L.U), ls = local(0, L.U, L.L); if (len(sub(an, add(kn, qr(qs, T2[kf])))) > 2e-4) feet = true;
        put('thigh_' + c + '.quaternion', 4, f, lt); put('shin_' + c + '.quaternion', 4, f, ls); put('foot_' + c + '.quaternion', 4, f, local(0, L.L, qF)); half('hip_h_' + c, 'thigh_' + c, lt, .5, f); half('knee_h_' + c, 'shin_' + c, ls, .5, f);
        if (KN[c].length) put('toe_' + c + '.quaternion', 4, f, qm(qc(qF), qm(qf, S['toe_' + c](t))));
      });
      if (mP) { var p = mP(t), w = fitW(t), lo = ground(p, R_MARBLE); put('sock_marble_flick.position', 3, f, w ? mix(lo, add(mul(p, s), mul(fit.marble, dr)), w) : lo); }
      if (tr['sock_marble_hold.position'] && !(fl && fl.node === 'sock_marble_hold')) put('sock_marble_hold.position', 3, f, add(mul(hP(t), s), [0, 0, dr]));
      if (tr['sock_coin.position'] && !(fl && fl.node === 'sock_coin')) put('sock_coin.position', 3, f, mul(cP(t), s));
      if (fl) {
        var y = thrown(t), W = y[1], coin = fl.node === 'sock_coin', dt = t - fl.t;
        if (dt > 0) { W = ground(y[0], fl.rest); var g_ = add(hold.d, mul(hold.v, .12 * (1 - Math.exp(-dt / .12)))), z = 1 - ss(fl.t, fl.land, t); W = [W[0] + g_[0], W[1] + g_[1], W[2] + g_[2] * z]; }
        put(fl.node + '.position', 3, f, qr(qc(y[2]), sub(W, y[3])));
        if (coin) put('sock_coin.quaternion', 4, f, dt > 0 ? qm(qc(y[2]), qm(y[4], cQ(t))) : cQ(t));
        rest = W;
      }
    }
    // ---- new clip: changed tracks replaced, all others shared with the source clip
    function finish() {
    var tracks = [], done = {}; if (!feet) ['thigh_', 'shin_', 'foot_', 'toe_', 'hip_h_', 'knee_h_'].forEach(function (b) { delete out[b + 'L.quaternion']; delete out[b + 'R.quaternion']; });
    var time = new Float32Array(ts);
    function emit(o) { var k = o.size, c = true, j; for (j = k; j < o.v.length && c; j++) if (abs(o.v[j] - o.v[j % k]) > 1e-6) c = false; tracks.push(new (k === 3 ? (Vec || Quat) : Quat)(o.n, c ? new Float32Array([0]) : time, c ? o.v.slice(0, k) : o.v)); }
    clip.tracks.forEach(function (x) { if (/^ik_hand_/.test(x.name)) return; if (out[x.name]) { emit(out[x.name]); done[x.name] = 1; } else tracks.push(x); });
    Object.keys(out).forEach(function (k) { if (!done[k]) emit(out[k]); });
    var c = new clip.constructor(clip.name, dur, tracks), I = {}; ['events', 'loop', 'pump', 'from_phase', 'marble', 'coin', 'aim_yaw_deg', 'face', 'kid', 'next', 'contact', 'mirror'].forEach(function (k) { if (M[k] !== undefined) I[k] = M[k]; });
    if (M.release) {
      var r = I.release = {}, q = M.release; r.t = q.t; r.pos = mul(q.pos, s); if (q.speed_mps) r.speed_mps = q.speed_mps * s; if (q.loft_deg !== undefined) r.loft_deg = q.loft_deg;
      if (fl) { var a = thrown(fl.t), g = function (v) { return [v[0], v[2], -v[1]]; }; r.pos = g(a[1]); r.velocity = add(mul(q.velocity, s), g(hold.v)); if (q.coin_normal) { var cq = qm(a[2], cQ(fl.t)); r.coin_normal = g(qr(cq, [0, 1, 0])); r.coin_forward = g(qr(cq, [0, 0, 1])); } I.rest = g(rest); }
    }
    ['speed_mps', 'speed_start_mps', 'speed_end_mps', 'stride_m'].forEach(function (k) { if (M[k]) I[k] = M[k] * s; }); if (M.root) I.root = M.root.map(function (k) { return [k[0], k[1] * s, k[2] * s, k[3]]; }); if (M.start_line_z !== undefined) I.start_line_z = M.start_line_z * s + TOE_GAP; if (M.target_line_z !== undefined) I.target_line_z = I.rest ? I.rest[2] : M.target_line_z * s;
    c.kid = I; return c;
    }
    return { name: clip.name, frames: N, frame: frame, finish: finish };
  }
  function check(clipSet, kidId, boneTable) { if (!boneTable.kids[kidId]) throw new Error('kid_retarget: unknown kid ' + kidId); if (!clipSet.meta || !clipSet.meta.clips) throw new Error('kid_retarget: clipSet.meta (kid_clips.json) missing'); }
  function list(clipSet, kidId) { var have = {}; clipSet.clips.forEach(function (c) { have[c.name] = 1; }); return Object.keys(clipSet.meta.clips).filter(function (n) { var m = clipSet.meta.clips[n]; return m.mirrorOf ? have[m.mirrorOf] : have[n] && mine(clipSet, n, kidId); }); }
  function mine(clipSet, n, kidId) { var m = clipSet.meta.clips[n]; return m && (!m.kid || m.kid === kidId); }      // personal clips (oi_walk_loop ...) only for their kid
  /* the left-right mirror image of a finished clip: turn_L -> turn_R */
  function mirrorClip(clip, name) {
    var sw = function (n) { return n.replace(/_([LR])(\.|$)/, function (m, a, b) { return '_' + (a === 'L' ? 'R' : 'L') + b; }); }, seen = {}, out = clip.tracks.map(function (t) {
      var v = new Float32Array(t.values), k = /quaternion$/.test(t.name) ? 4 : 3, i, one = /^(sock_marble_hold|sock_coin)\./.test(t.name); for (i = 0; i < v.length; i += k) if (k === 4) { v[i + 1] = -v[i + 1]; v[i + 2] = -v[i + 2]; } else v[i] = -v[i];
      return one ? null : new t.constructor(sw(t.name), t.times, v); }).filter(Boolean), c = new clip.constructor(name || clip.name + '_mirror', clip.duration, out), I = JSON.parse(JSON.stringify(clip.kid || {}));
    var face = I.face; if (face && (face.squint_L || face.squint_R)) { var a = face.squint_L; face.squint_L = face.squint_R; face.squint_R = a; if (!face.squint_L) delete face.squint_L; if (!face.squint_R) delete face.squint_R; }
    (I.events || []).forEach(function (e) { e.name = sw(e.name); }); if (I.root) I.root.forEach(function (r) { r[1] = -r[1]; r[3] = -r[3]; }); if (I.contact) I.contact.side = I.contact.side === 'right' ? 'left' : 'right'; c.kid = I; return c;
  }
  function make(clipSet, name, kidId, boneTable) {
    var mo = typeof name === 'string' && clipSet.meta.clips[name] && clipSet.meta.clips[name].mirrorOf; if (mo) { var j = make(clipSet, mo, kidId, boneTable); return { name: name, frames: j.frames, frame: j.frame, finish: function () { return mirrorClip(j.finish(), name); } }; }
    var c = typeof name === 'string' ? clipSet.clips.filter(function (x) { return x.name === name; })[0] : name; if (!c || !clipSet.meta.clips[c.name]) throw new Error('kid_retarget: unknown clip ' + (c ? c.name : name));
    if (clipSet.meta.clips[c.name].kid && clipSet.meta.clips[c.name].kid !== kidId) throw new Error('kid_retarget: ' + c.name + ' belongs to ' + clipSet.meta.clips[c.name].kid);
    return clipSet.meta.clips[c.name].native ? own(c, clipSet.meta.clips[c.name]) : job(c, clipSet.meta.clips[c.name], kidId, boneTable);
  }
  /* clips made directly on this kid's own body (oi_tease ...) are passed on unchanged */
  function own(clip, M) { return { name: clip.name, frames: 0, frame: function () { }, finish: function () { var c = new clip.constructor(clip.name, clip.duration, clip.tracks), I = {}; ['events', 'loop', 'face', 'kid', 'next', 'from', 'say', 'draw', 'pebbles'].forEach(function (k) { if (M[k] !== undefined) I[k] = M[k]; }); c.kid = JSON.parse(JSON.stringify(I)); return c; } }; }
  /* one clip now: retargetClip(clipSet, 'cheer', 'oi', boneTable) -> AnimationClip */
  function retargetClip(clipSet, name, kidId, boneTable) { check(clipSet, kidId, boneTable); var j = make(clipSet, name, kidId, boneTable); for (var f = 0; f < j.frames; f++) j.frame(f); return j.finish(); }
  /* all clips now */
  function retarget(clipSet, kidId, boneTable) { check(clipSet, kidId, boneTable); return list(clipSet, kidId).map(function (n) { return retargetClip(clipSet, n, kidId, boneTable); }); }
  /* a few milliseconds at a time: var q = start(clipSet, 'oi', boneTable [, names in the wanted order [, onClip]]);  q.step(3) works about 3 ms and returns true when everything is done;
     q.clips = finished clips by name; q.need('flick_release') finishes one clip at once if the game wants it before its turn; q.left = clips not done yet */
  function start(clipSet, kidId, boneTable, names, onClip) {
    check(clipSet, kidId, boneTable); var now = typeof performance !== 'undefined' ? function () { return performance.now(); } : Date.now, todo = (names || list(clipSet, kidId)).filter(function (n) { return clipSet.meta.clips[n]; }), cur = null, f = 0;
    var q = { clips: {}, left: todo.length, need: function (n) { if (!q.clips[n]) { var had = todo.indexOf(n); if (cur && cur.name === n) { while (f < cur.frames) cur.frame(f++); close(); } else { q.clips[n] = retargetClip(clipSet, n, kidId, boneTable); if (had >= 0) { todo.splice(had, 1); q.left--; } if (onClip) onClip(q.clips[n]); } } return q.clips[n]; },
      step: function (ms) { var t = now() + (ms || 3); while (q.left) { if (!cur) { cur = make(clipSet, todo.shift(), kidId, boneTable); f = 0; } while (f < cur.frames) { cur.frame(f++); if (now() >= t) return false; } close(); if (now() >= t) return !q.left; } return true; } };
    function close() { var c = cur.finish(); q.clips[c.name] = c; cur = null; q.left--; if (onClip) onClip(c); }
    return q;
  }
  return { retargetClip: retargetClip, mirrorClip: mirrorClip, start: start, retarget: retarget, version: '1.2' };
});
