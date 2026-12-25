/* MOTION (team motion, 24 Dec 2026): how the new people stand, step, turn, look and greet in town, village, farm and film.
   Loaded after engine/life.js. Works only on the new people (userData.ppl). Off: ?motion=0 or localStorage 'hub.motion' = '0' (then everything is as in hub_v7).
   1. FEET   a foot that is on the ground stays where it is (heel or ball of the foot is held, two-joint reach for the leg). When the body turns or shifts too far over it, the person takes a step. When each foot stands comes with the clips (people extras `con`).
   2. GROUND people stand on the drawn ground, not at height 0.
   3. BODY   soft start and stop, turns with a limited speed, walking / jogging / running each at a speed that fits a child's legs (K.MAP3.pace is taken over).
   4. LOOK   grown-ups look down at the child, children look up; a small bow while passing an elder.
   5. MANNERS K.MV.greet(child, elder): the child turns, puts the palms together and bows, the elder answers.
   What is added here on top of the clips is taken away again before the mixer runs, so nothing adds up. Tests read K.MV.stat() and K.MV.log. */
(function () {
  'use strict';
  const T = THREE, K = window.K, G = window.G; if (!K || !G || !K.PPL || K.MV) return;
  let off = /[?&]motion=0/.test(location.search); try { off = off || localStorage.getItem('hub.motion') === '0'; } catch (e) { }
  const MV = K.MV = { on: !off, live: [], log: [], ms: 0, n: 0, near: 24 }; if (off) return;
  const ev = (...a) => { MV.log.push(a); if (MV.log.length > 60) MV.log.shift(); }, V = T.Vector3, Q = T.Quaternion, X = new V(1, 0, 0), Y = new V(0, 1, 0);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ss = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u), LOCO = /^(Walk|Run)$/, KID = { kla: 1, keng: 1, fang: 1, oi: 1 };
  /* height of the drawn ground. In the village the figures used to stand at 0 while the ground goes from -.04 to +.04 */
  const gy = (st, x, z) => { const N = st && st.nav || G.SC[st && st.name] && G.SC[st.name].nav, f = N && N.hf; let h = f ? f(x, z) : 0; if (st && st.name === 'farm') h = Math.max(h, ridge(x, z), soil(x, z)); if (st && st.name === 'hub') h = Math.max(0, h, track(x, z)); return h; }; MV.gy = gy;
  function ridge(x, z) { const D = window.FARMB && FARMB.DK; let h = -9; if (D) for (let i = 0; i < D.length; i++) { const r = D[i]; if (x <= r[0] || x >= r[1] || z <= r[2] || z >= r[3]) continue; const e = Math.min(x - r[0], r[1] - x, z - r[2], r[3] - z); h = Math.max(h, r[4] * Math.min(1, e / r[5])); } return h; }
  function soil(x, z) { const F = G.SC.farm && G.SC.farm.F, B = window.FARMB; let h = -9; if (F) for (const L of [F.plots, B && B._ext ? F.xplots : null]) if (L) for (let i = 0; i < L.length; i++) { const p = L[i]; if (p.c && Math.abs(x - p.x) < p.w / 2 && Math.abs(z - p.z) < p.d / 2) return p.c[1]; } return h; }      // top of the earth in rice fields, fields and orchard
  const TRK = { R: 7.6 * .86, n: 96 };                                                  // hub_build.js: rails at R -+ .48 (top .25), 96 sleepers 1.5 x .20 (top .16) on the ballast
  function track(x, z) { const r = Math.hypot(x, z), e = Math.abs(r - TRK.R); if (e > .78) return -9; if (Math.abs(e - .48) < .07) return .25; const a = Math.atan2(z, x) / (Math.PI * 2) * TRK.n, q = Math.abs(a - Math.round(a)) * Math.PI * 2 * TRK.R / TRK.n; return e < .75 && q < .13 ? .16 : -9; }
  const flat = st => !!st && (st.name === 'village' || st.name === 'farm' || st.name === 'hub');
  const sb0 = K.setBlob; K.setBlob = (i, x, y, z, s, st) => { st = st || K.st; sb0(i, x, y === 0 && flat(st) && st.name !== 'hub' ? gy(st, x, z) : y, z, s, st); };

  /* ---------- one person ---------- */
  const LEG = c => ['thigh_' + c, 'shin_' + c, 'foot_' + c], UP = ['spine1', 'spine2', 'spine3', 'neck1', 'neck2', 'head'], _m = new T.Matrix4(), _n = new T.Matrix4(), _s = new V();
  function add(s) {
    const u = s.userData, p = u.ppl; if (!p || u.mv || !u.mx) return; const B = p.B; if (!B.hips || !B.foot_L || !B.toe_L) return; const kid = !!KID[p.id];
    s.updateWorldMatrix(true, true); _m.copy(s.matrixWorld).invert().multiply(B.hips.parent.matrixWorld); const m = { s, u, p, B, kid, PP: new V(), PQ: new Q(), HP: new V(), HQ: new Q(), F: [], sv: [], on: false, wy: 0, ry: s.rotation.y, x: s.position.x, z: s.position.z, v: 0, drop: 0, bow: 0, bowT: 0, lp: 0, face: null, T: p.id === 'yai' ? .40 : kid ? .24 : .32, hx: 0, hz: 0, cl: '', still: 0 }; _m.decompose(m.PP, m.PQ, _s);
    const sk = p.body.skeleton, rest = b => { const i = sk.bones.indexOf(b), o = { p: new V(), q: new Q() }; _n.copy(sk.boneInverses[i]).invert().decompose(o.p, o.q, _s); return o; };
    m.k = rest(B.hips).p.y / .70; m.hh = B.head ? rest(B.head).p.y : 1; m.hf = B.head ? new V(0, 0, 1).applyQuaternion(rest(B.head).q.invert()) : null; const lo = {}; { const g = p.body.geometry, P = g.attributes.position, I = g.attributes.skinIndex, Wt = g.attributes.skinWeight, id = {}; for (const c of ['L', 'R']) { id[sk.bones.indexOf(B['foot_' + c])] = c; id[sk.bones.indexOf(B['toe_' + c])] = c; lo[c] = 9; } for (let i = 0; i < P.count; i++) { let b = 0, k = -1; for (let j = 0; j < 4; j++) { const w = Wt.getComponent(i, j); if (w > b) { b = w; k = I.getComponent(i, j); } } const c = id[k]; if (c) { const y = P.getY(i); if (y < lo[c]) lo[c] = y; } } for (const c of ['L', 'R']) if (!(Math.abs(lo[c]) < .03)) lo[c] = 0; }
    for (const c of ['L', 'R']) {
      const f = rest(B['foot_' + c]), t = rest(B['toe_' + c]), iq = f.q.clone().invert(); m.F.push({ c, b: LEG(c).map(n => B[n]), a: B['shin_' + c].position.length(), l: B['foot_' + c].position.length(), pt: [new V(f.p.x, lo[c], f.p.z - .040 * m.k).sub(f.p).applyQuaternion(iq), new V(t.p.x, lo[c], t.p.z).sub(f.p).applyQuaternion(iq)], A: new V(), FQ: new Q(), TP: new V(), TQ: new Q(), KP: new V(), SQ: new Q(), H: [new V(), new V()], lock: false, kind: 0, lx: 0, lz: 0, ly: 0, ox: 0, oz: 0, psi: 0, stp: null, gx: 1e9, gz: 1e9, g: 0 });
    }
    m.keep = [B.thigh_L, B.shin_L, B.foot_L, B.thigh_R, B.shin_R, B.foot_R].concat(UP.map(n => B[n])).filter(Boolean); m.sv = m.keep.map(() => new Q()); m.hs = new V(); m.kA = ['L', 'R'].reduce((o, c) => o.concat(['upper_arm_', 'forearm_', 'hand_'].map(n => B[n + c]), ['index', 'middle', 'ring', 'pinky', 'thumb'].reduce((q, f) => q.concat([1, 2, 3].map(i => B[f + i + '_' + c])), [])), []).filter(Boolean); m.sA = null; m.hl = 0; m.hw = { L: 0, R: 0 }; m.hp = { L: new V(), R: new V() };
    u.mv = m; const mx = u.mx, up = mx.update.bind(mx); mx.update = d => { undo(m); return up(d); }; MV.live = MV.live.filter(x => x.s.parent && x.p.st && x.p.st.scene); MV.live.push(m); return m;
  }
  function undo(m) { if (!m.on) return; m.on = false; for (let i = 0; i < m.keep.length; i++) m.keep[i].quaternion.copy(m.sv[i]); m.B.hips.position.copy(m.hs); if (m.onA) { m.onA = false; for (let i = 0; i < m.kA.length; i++) m.kA[i].quaternion.copy(m.sA[i]); } }
  const con = (m, f, n, t) => { const C = m.p.I.con, c = C && C[n]; if (!c || c === 1) return true; const a = c[f.c]; if (!a || a === 1) return true; const D = m.p.I.len[n] || 1; for (let i = 0; i < a.length; i++) if (t >= a[i][0] && t < a[i][1] || t + D >= a[i][0] && t + D < a[i][1]) return true; return false; };

  const q1 = new Q(), q2 = new Q(), q3 = new Q(), v1 = new V(), v2 = new V(), v3 = new V(), v4 = new V(), v5 = new V(), v6 = new V();
  function fk(m) {
    const B = m.B; m.HP.copy(B.hips.position).applyQuaternion(m.PQ).add(m.PP); m.HQ.copy(m.PQ).multiply(B.hips.quaternion);
    for (const f of m.F) { const [t, k, a] = f.b; f.TP.copy(t.position).applyQuaternion(m.HQ).add(m.HP); f.TQ.copy(m.HQ).multiply(t.quaternion); f.KP.copy(k.position).applyQuaternion(f.TQ).add(f.TP); f.SQ.copy(f.TQ).multiply(k.quaternion); f.A.copy(a.position).applyQuaternion(f.SQ).add(f.KP); f.FQ.copy(f.SQ).multiply(a.quaternion); for (let i = 0; i < 2; i++) f.H[i].copy(f.pt[i]).applyQuaternion(f.FQ).add(f.A); }
  }
  /* leg: ankle to `to` (model space), foot turned by psi about the upright axis; the knee keeps its own plane and follows the foot a little */
  function leg(m, f, to, psi) {
    const a = f.a, b = f.l; v1.copy(f.KP).sub(f.TP); v2.copy(f.A).sub(f.KP); v3.crossVectors(v1, v2); if (v3.lengthSq() < 1e-8) v3.copy(X).applyQuaternion(f.TQ); v3.normalize(); const p0 = Math.acos(clamp(v1.dot(v2) / (a * b), -1, 1)); v4.copy(to).sub(f.TP); let d = v4.length(); const d1 = clamp(d, Math.abs(a - b) + 1e-3, (a + b) * .9995), p1 = Math.PI - Math.acos(clamp((a * a + b * b - d1 * d1) / (2 * a * b), -1, 1));
    q1.setFromAxisAngle(v3, p1 - p0); v5.copy(v2).applyQuaternion(q1).add(v1).normalize(); v4.normalize(); q2.setFromUnitVectors(v5, v4); if (psi) { q3.setFromAxisAngle(v4, -psi * .55); q2.premultiply(q3); }
    f.TQ.premultiply(q2); f.SQ.premultiply(q1).premultiply(q2); if (psi) { q3.setFromAxisAngle(Y, psi); f.FQ.premultiply(q3); }
    f.b[0].quaternion.copy(m.HQ).invert().multiply(f.TQ); f.b[1].quaternion.copy(f.TQ).invert().multiply(f.SQ); f.b[2].quaternion.copy(f.SQ).invert().multiply(f.FQ);
  }
  /* trunk and head: extra pitch (own right-hand axis), shared by the joints */
  const PIT = { spine1: [.30, 0], spine2: [.28, 0], spine3: [.22, 0], neck1: [.08, .3], neck2: [.06, .3], head: [.06, .4] };
  function trunk(m, bow, look) { q1.copy(m.HQ); for (const n of UP) { const b = m.B[n]; if (!b) continue; const a = bow * PIT[n][0] + look * PIT[n][1]; q2.setFromAxisAngle(X, a); q3.copy(q1).invert().multiply(q2).multiply(q1); b.quaternion.premultiply(q3); q1.multiply(b.quaternion); } }

  function person(m, d, low) {
    const B = m.B, s = m.s, u = m.u, S = s.scale.x, st = m.p.st, ry = s.rotation.y, n = u.actName || '', P = s.position; undo(m);
    /* how the body moves over the ground */
    const vx = P.x - m.x, vz = P.z - m.z, mv = Math.hypot(vx, vz), jump = mv > .6 + 7 * d; m.wy += (wrap(ry - m.ry) / d - m.wy) * Math.min(1, d * 14); m.x = P.x; m.z = P.z; m.ry = ry; m.v += ((jump ? 0 : mv / d / S) - m.v) * Math.min(1, d * 12); if (m.s === player(st)) { const D = K.CAM3 && K.CAM3.R; m.v0 = Math.max(m.v, D && D.driving ? Math.abs(D.v) / S : 0); }
    if (/^JV3_/.test(n) || !u.act) { for (const f of m.F) { f.lock = false; f.stp = null; f.ox = f.oz = f.psi = 0; } return; }
    const G0 = gy(st, P.x, P.z), FL = flat(st) && (st.name === 'hub' ? Math.abs(P.y - G0) < .27 && !(P.y > .33) : Math.abs(P.y) < .5); if (FL) { m.y = jump || m.first == null || m.y == null || Math.abs(m.y - P.y) > .4 ? G0 : m.y + (G0 - m.y) * Math.min(1, d * 13); if (Math.abs(G0 - m.y) < .0004) m.y = G0; if (P.y !== m.y) P.y = m.y; } else m.y = null; const onG = FL || Math.abs(P.y - G0) < .06;
    fk(m); const loco = LOCO.test(n), a = u.act, D = a.getClip().duration || 1, tt = a.time % D, cs = Math.cos(ry), sn = Math.sin(ry), W = (v, o) => { o.x = P.x + S * (v.x * cs + v.z * sn); o.z = P.z + S * (v.z * cs - v.x * sn); return o; }, c0 = u.life && u.life.co, own = m.p.v && m.p.v.n || ''; let busy = false, act = false, need = 0;
    if (jump || m.first == null) { m.first = 1; for (const f of m.F) { f.lock = false; f.stp = null; f.ox = f.oz = f.psi = 0; } }
    for (const f of m.F) {
      const N = W(f.A, v1), C = [W(f.H[0], v2), W(f.H[1], v3)], h0 = f.H[0].y, h1 = f.H[1].y, cx = (i) => { const c = C[i], x = c.x - N.x, z = c.z - N.z, k = Math.cos(f.psi), q = Math.sin(f.psi); return [N.x + x * k + z * q + f.ox, N.z + z * k - x * q + f.oz]; };
      let on = con(m, f, own && n === 'Idle' ? own : n, tt); if (on && !loco && Math.min(h0, h1) > .028 * m.k) on = false;                              // still in the air from the step before
      if (f.stp) {                                                               // a small step: lift, over, down
        const q = f.stp; q.t += d; const w = Math.min(1, q.t / q.T), e = ss(w); f.ox = q.ox * (1 - e); f.oz = q.oz * (1 - e); f.psi = q.p + (q.to - q.p) * e; f.up = q.h * Math.sin(Math.PI * w); if (w >= 1 || loco) { f.stp = null; f.up = 0; f.lock = false; } act = true;
      }
      if (!f.stp) {
        f.up = 0; if (on && !f.slip) {
          let k = f.kind; if (h0 < h1 - .005) k = 0; else if (h1 < h0 - .005) k = 1; if (!f.lock || k !== f.kind) { const c = cx(k); f.kind = k; f.lx = c[0]; f.lz = c[1]; if (!f.lock) f.ly = ry + f.psi; f.lock = true; }
          f.psi = wrap(f.ly - ry); f.ox = f.oz = 0; const c = cx(f.kind); f.ox = f.lx - c[0]; f.oz = f.lz - c[1]; const e = Math.hypot(f.ox, f.oz) / S;
          if (loco && (e > .13 * m.k || Math.abs(f.psi) > .9)) { f.lock = false; f.slip = true; }
        } else { f.lock = false; if (!on) f.slip = false; const k = Math.exp(-d / (loco ? .055 : .09)); f.ox *= k; f.oz *= k; f.psi *= k; if (Math.abs(f.ox) + Math.abs(f.oz) < 5e-4) f.ox = f.oz = 0; if (Math.abs(f.psi) < .002) f.psi = 0; }
      }
      f.on = on; busy = busy || !!f.stp; { const q = on && !f.stp ? clamp(-Math.min(h0, h1), -.02, .035) : 0; f.fix = (f.fix || 0) + (q - (f.fix || 0)) * Math.min(1, d * (loco ? 22 : 12)); if (Math.abs(f.fix) < 3e-4) f.fix = 0; }
    }
    if (!loco && !busy) {                                                        // is a foot too far from where it belongs? then step, the worse one first
      let b = null, w = 0; const turning = Math.abs(m.wy) > .25; for (const f of m.F) { if (!f.lock) continue; const e = Math.hypot(f.ox, f.oz) / S / m.k, q = Math.max(e / .055, Math.abs(f.psi) / .42, m.still > 1.1 ? Math.max(e / .022, Math.abs(f.psi) / .20) : 0); if (q > 1 && q > w) { w = q; b = f; } }
      if (b) { const e = Math.hypot(b.ox, b.oz) / S; b.stp = { t: 0, T: m.T * (e > .16 ? 1.2 : 1), ox: b.ox, oz: b.oz, p: b.psi, to: turning ? clamp(m.wy * m.T * .9, -.6, .6) : 0, h: (.022 + Math.min(.05, e * .22)) * m.k }; b.lock = false; act = true; }
    }
    m.still = !loco && m.v < .03 && Math.abs(m.wy) < .1 ? m.still + d : 0;
    /* hips: follow the feet a little, over the standing foot during a step, lower when a leg would be too short */
    let tx = 0, tz = 0, rise = 9; const RS = m.kid ? UPR.test(n) : m.p.id === 'yai' && n === 'Walk'; if (!loco) { const L = m.F[0], R = m.F[1]; tx = (L.ox + R.ox) * .22; tz = (L.oz + R.oz) * .22; const o = L.stp ? R : R.stp ? L : null; if (o) { const N = W(o.A, v1); const w = Math.sin(Math.PI * Math.min(1, (L.stp || R.stp).t / (L.stp || R.stp).T)) * .16; tx += (N.x + o.ox - P.x) * w; tz += (N.z + o.oz - P.z) * w; } }
    const kh = Math.min(1, d * 12); m.hx += (tx - m.hx) * kh; m.hz += (tz - m.hz) * kh; if (Math.abs(m.hx) + Math.abs(m.hz) < 4e-4) m.hx = m.hz = 0;
    let RL = 9; const LL = [v5, v6], HX = (m.hx * cs - m.hz * sn) / S, HZ = (m.hz * cs + m.hx * sn) / S; let i = 0;
    for (const f of m.F) {
      const N = W(f.A, v1), x = N.x + f.ox, z = N.z + f.oz; let g = 0; if (onG) { if (Math.abs(x - f.gx) + Math.abs(z - f.gz) > .015) { f.gx = x; f.gz = z; const q = .13 * S * m.k; f.gt = Math.max(gy(st, x, z), gy(st, x + sn * q, z + cs * q)); if (!(Math.abs(f.gt - f.g) < .3)) f.g = f.gt; } if (f.g !== f.gt) { f.g += (f.gt - f.g) * Math.min(1, d * 18); if (Math.abs(f.g - f.gt) < 4e-4) f.g = f.gt; } g = clamp((f.g - P.y) / S, -.17, .17); }
      const o = LL[i++]; o.set(f.A.x + (f.ox * cs - f.oz * sn) / S, f.A.y + g + f.fix + (f.up || 0), f.A.z + (f.oz * cs + f.ox * sn) / S); f.dirty = Math.abs(f.ox) + Math.abs(f.oz) > 4e-4 || Math.abs(f.psi) > .003 || Math.abs(g + f.fix) > .0015 || !!f.up; if (f.dirty) act = true;
      const dx = o.x - f.TP.x - HX, dz = o.z - f.TP.z - HZ, r = (f.a + f.l) * .998, r2 = r * r - dx * dx - dz * dz, top = o.y + (r2 > 0 ? Math.sqrt(r2) : 0); need = Math.min(need, top - f.TP.y); if (RS) { const e = (f.a + f.l) * (m.kid ? .9945 : .984), e2 = e * e - dx * dx - dz * dz, t2 = o.y + (e2 > 0 ? Math.sqrt(e2) : 0) - f.TP.y; if (f.on || !loco) rise = Math.min(rise, t2); RL = Math.min(RL, top - f.TP.y); }
    }
    if (RS && need >= 0 && rise < 9) { const c = .036 * m.k, q = Math.min(rise, RL, c); if (q > 0) need = q * (1 - ss((rise - .05 * m.k) / (.03 * m.k))); }                    // the leg he stands on is nearly straight
    need = Math.max(need, -.14 * m.k); m.drop += (need - m.drop) * Math.min(1, d * (need < m.drop ? 26 : RS && loco ? 20 : 9)); if (Math.abs(m.drop) < 4e-4) m.drop = 0;
    /* look and bow */
    let lk = 0; const F = u.life, wI = F ? F.wI : 0; if (!low && F && F.lookT != null && F.near < 4.4 && wI > .3) { const o = who(m); if (o) { const h = o.userData.h * .9 - u.h * .9, dd = Math.max(.7, F.near); lk = clamp(Math.atan2(-h, dd), -.34, .42) * wI; } } if (st.name === 'create' && m.hf) { q1.copy(m.HQ); for (const b of UP) if (B[b]) q1.multiply(B[b].quaternion); lk = -clamp(Math.asin(clamp(-v1.copy(m.hf).applyQuaternion(q1).y, -1, 1)) - .07, 0, .8); } m.lp += (lk - m.lp) * Math.min(1, d * (st.name === 'create' ? 14 : 3.5)); if (Math.abs(m.lp) < .003) m.lp = 0;
    m.bow += (m.bowT - m.bow) * Math.min(1, d * (m.bowT > m.bow ? 5 : 3)); if (m.bow < .003) m.bow = 0; const tr = m.lp || m.bow || m.hl; const HD = m.hd || m.hw.L > .004 || m.hw.R > .004; if (m.touch > 0 || m.calm) { m.touch = Math.max(0, (m.touch || 0) - d); const c_ = m.calm || 0; m.calm = c_ + ((m.touch > 0 && loco ? 1 : 0) - c_) * Math.min(1, d * (m.touch > 0 ? 16 : 6)); if (m.calm < .01) m.calm = 0; } const CA = m.calm > 0 && !HD;
    if (!act && !tr && !HD && !CA && !m.hx && !m.hz && !m.drop) return;
    m.on = true; for (let j = 0; j < m.keep.length; j++) m.sv[j].copy(m.keep[j].quaternion); m.hs.copy(m.B.hips.position);
    if (m.hx || m.hz || m.drop) { v1.set(HX, m.drop, HZ); m.HP.add(v1); m.F[0].TP.add(v1); m.F[1].TP.add(v1); m.F[0].KP.add(v1); m.F[1].KP.add(v1); m.F[0].A.add(v1); m.F[1].A.add(v1); q1.copy(m.PQ).invert(); m.B.hips.position.add(v1.applyQuaternion(q1)); }
    leg(m, m.F[0], v5, m.F[0].psi); leg6(m, m.F[1], v6); if (tr) trunk(m, m.bow + m.hl, m.lp); if (HD) hands(m, d); else { m.hl = 0; if (CA) calm(m); }
  }
  /* arms towards the way they hang when he stands */
  function calm(m) {
    if (!m.sA) m.sA = m.kA.map(() => new Q()); m.onA = true; for (let i = 0; i < m.kA.length; i++) m.sA[i].copy(m.kA[i].quaternion);
    if (!m.rA) { m.rA = []; const c = (m.u.clips || []).find(q => q.name === 'Idle'), T_ = c && (c._real || c).tracks || []; for (const e of ['L', 'R']) for (const n of ['upper_arm_', 'forearm_', 'hand_']) { const b = m.B[n + e], t = b && T_.find(q => q.name.endsWith('quaternion') && (q.name.startsWith(b.name + '.') || q.name.startsWith(n + e + '.') || q.name.startsWith(b.uuid))); if (t) m.rA.push([b, new Q().fromArray(t.values, 0)]); } if (!m.rA.length) ev('no arms'); }
    for (const [b, q] of m.rA) b.quaternion.slerp(q, Math.min(1, m.calm));
  }
  const UPR = /^(Idle|Talk|Wave|Wai|Nod|Walk|Scratch_Head|Pose|Clap|Show)$/;
  const t6 = new V(); function leg6(m, f, to) { t6.copy(to); leg(m, f, t6, f.psi); }                  // leg() uses v5
  /* ---------- hands that have to be somewhere (fruit, basket, sack): two-joint reach in the world, the trunk bends when the arm is too short.  MV.hands(person, {R: {p: Vector3, w: 0..1, f: fist}, L: ...}) every frame, null = let go ---------- */
  const w1 = new V(), w2 = new V(), w3 = new V(), w4 = new V(), w5 = new V(), w6 = new V(), z1 = new Q(), z2 = new Q(), z3 = new Q();
  function swing(b, a, c) { z1.setFromUnitVectors(a.normalize(), c.normalize()); b.getWorldQuaternion(z2); z1.multiply(z2); b.parent.getWorldQuaternion(z2); b.quaternion.copy(z2.invert().multiply(z1)).normalize(); b.updateWorldMatrix(false, true); }
  function hands(m, d) {
    if (!m.sA) m.sA = m.kA.map(() => new Q()); m.onA = true; for (let i = 0; i < m.kA.length; i++) m.sA[i].copy(m.kA[i].quaternion); const s = m.s, S = s.scale.x, ry = s.rotation.y, fx = Math.sin(ry), fz = Math.cos(ry), hd = m.hd || {}; s.updateMatrixWorld(true); let over = -.2;
    for (const c of ['R', 'L']) {
      const h = hd[c], g = c === 'L' ? 1 : -1, U = m.B['upper_arm_' + c], E = m.B['forearm_' + c], W = m.B['hand_' + c], M1 = m.B['middle1_' + c]; const wt = h ? (h.w == null ? 1 : h.w) : 0; m.hw[c] += (wt - m.hw[c]) * Math.min(1, d * 9); const w = m.hw[c]; if (h) { if (w < .02 && !m.hn) { W.getWorldPosition(m.hp[c]); } m.hp[c].lerp(h.p, Math.min(1, d * (h.k || 14))); } if (w < .004) { m.hw[c] = 0; continue; }
      const T_ = m.hp[c]; U.getWorldPosition(w1); E.getWorldPosition(w2); W.getWorldPosition(w3); M1.getWorldPosition(w4); const pl = w4.distanceTo(w3) * .82, a = w1.distanceTo(w2), b = w2.distanceTo(w3); w5.copy(T_).sub(w1); const D = w5.length(); over = Math.max(over, wt > .5 ? D - (a + b + pl) * .975 : -.2); w5.multiplyScalar(1 / Math.max(D, 1e-4)); const L = clamp(D - pl, Math.abs(a - b) + .01, (a + b) * .998);
      const ca = clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1), sa = Math.sqrt(1 - ca * ca); w6.set(fz * g * .55 - fx * .25, -.75, -fx * g * .55 - fz * .25); w6.addScaledVector(w5, -w6.dot(w5)); if (w6.lengthSq() < 1e-6) w6.set(0, -1, 0); w6.normalize();
      const q0 = z3.copy(U.quaternion), e0 = E.quaternion.clone(), h0 = W.quaternion.clone(); const el = w1.clone().addScaledVector(w5, a * ca).addScaledVector(w6, a * sa); swing(U, w2.clone().sub(w1), el.sub(w1)); E.getWorldPosition(w2); W.getWorldPosition(w3); swing(E, w3.clone().sub(w2), w1.clone().addScaledVector(w5, L).sub(w2)); W.getWorldPosition(w3); M1.getWorldPosition(w4); if (h && h.along !== 0) swing(W, w4.clone().sub(w3), T_.clone().sub(w3).lengthSq() > 1e-6 ? T_.clone().sub(w3) : w5.clone());
      if (w < .996) { const u1 = U.quaternion.clone(), e1 = E.quaternion.clone(), h1 = W.quaternion.clone(); U.quaternion.copy(q0).slerp(u1, w); E.quaternion.copy(e0).slerp(e1, w); W.quaternion.copy(h0).slerp(h1, w); U.updateWorldMatrix(false, true); }
      const f = (h ? h.f || 0 : 0) * w; m.hf = m.hf || {}; m.hf[c] = (m.hf[c] || 0) + (f - (m.hf[c] || 0)) * Math.min(1, d * 12); const cf = m.hf[c]; if (cf > .02) { for (const n of ['index', 'middle', 'ring', 'pinky']) for (let i = 1; i <= 3; i++) { const o = m.B[n + i + '_' + c]; if (o) o.quaternion.multiply(z1.setFromAxisAngle(X, -cf * (i === 1 ? .9 : 1.1))); } }
    }
    m.hl = clamp(m.hl + clamp(over / (.42 * m.k * S), -.6, .8) * Math.min(1, d * 8), 0, m.hd && m.hd.lean != null ? m.hd.lean : .85); if (!m.hd && m.hl < .01) m.hl = 0;
  }
  MV.hands = (s, h) => { const m = s && s.userData && s.userData.mv; if (m) m.hd = h || null; return !!m; };
  /* a few steps straight to a point beside the ways (between the plants), then f() */
  MV.stepTo = (s, x, z, lim) => new Promise(r => {
    const m = s && s.userData && s.userData.mv; if (!m) { if (s) { s.position.x = x; s.position.z = z; } return r(); } const st0 = m.p.st, a = agent(st0, 'player'), t0 = performance.now(); if (a && a.o === s) { a.anchored = true; a.path = null; }
    let over = false; const end = () => { if (over) return; over = true; if (a && a.o === s) a.anchored = false; r(); }, g = m.go = { x, z, v: .2, done: end }; K.play(s, 'Walk', .2);
    const q = () => { if (over) return; if (m.go !== g) return end(); if (K.st !== st0 || !s.parent || performance.now() - t0 > (lim || 1500)) { m.go = null; s.position.x = x; s.position.z = z; if (m.u.actName === 'Walk') K.play(s, 'Idle', .25); return end(); } setTimeout(q, 60); }; setTimeout(q, 60);      // left the scene, or a slow phone: never waits for ever
  });
  /* every way to a job has one owner.  A new one ends the one before; it ends clean when he has arrived, when it is called off, when the scene is left, when the tab sleeps (time limits count, not pictures), and after 8 s in any case */
  MV.way = null;
  MV.wayNew = (st, p) => { const o = MV.way; if (o) MV.wayEnd(o, 'new'); const m = p && p.userData.mv; if (m && m.go) { const g = m.go; m.go = null; g.done(); } const W = MV.way = { st, p, over: '', f: [] }; W.t = setTimeout(() => MV.wayEnd(W, 'late'), 8000); return W; };
  MV.wayEnd = (W, why) => { if (!W || W.over) return; W.over = why || 'done'; clearTimeout(W.t); if (MV.way === W) MV.way = null; if (W.p) W.p.userData.mvHurry = 0; if (why) ev('way ends', why); const e = document.getElementById('mvDusk'); if (e) e.style.opacity = 0; W.f.splice(0).forEach(f => f()); };
  MV.wayOk = W => !W || !W.over && K.st === W.st;
  /* fits a waiting promise under its owner: it never outlives the way */
  MV.under = (W, q) => W ? Promise.race([q, new Promise(r => W.over ? r() : W.f.push(r))]) : q;
  /* the way to a plot (scenes/farm.js): he jogs, the camera goes to its working view at the same time.  A long way is shortened behind a fifth of a second of dusk; ends after 2.6 s at the latest, and when the scene changes */
  const dusk = () => { let e = document.getElementById('mvDusk'); if (!e) { e = document.createElement('div'); e.id = 'mvDusk'; e.style.cssText = 'position:absolute;inset:0;background:#17110b;opacity:0;pointer-events:none;z-index:4;transition:opacity .18s linear'; (document.getElementById('app') || document.body).appendChild(e); } return e; };
  /* after a job: is he on a strip without a way out (between two rows of beds)?  Then he stands on the nearest path again, behind a short dusk */
  MV.outOf = (FC, P) => {
    const st0 = FC.st, p = FC.A.player, N = FC.nav; if (!p || !N || !N.ready || !N.plan || FC.mgP) return; const c = ['garden', 'field'].map(v => FC.spawnOf(v)), o = p.position, s = Math.hypot(c[0][0] - o.x, c[0][1] - o.z) < Math.hypot(c[1][0] - o.x, c[1][1] - o.z) ? c[0] : c[1], ok = (x, z) => { const q = N.plan(x, z, s[0], s[1], .2); return !!(q && q.ok && q.reach); };
    if (ok(o.x, o.z)) return; let g = null; for (let r = .5; r < 5 && !g; r += .25) for (let i = 0; i < 24 && !g; i++) { const x = o.x + Math.sin(i * .2618) * r, z = o.z + Math.cos(i * .2618) * r; if (N.free(x, z, .24) && ok(x, z)) g = [x, z]; } if (!g) return;
    ev('out'); const v = dusk(); v.style.opacity = 1; setTimeout(() => { if (FC.st === st0 && K.st === st0 && !FC.mgP && !(MV.way && MV.way.own)) { const a = agent(st0, 'player'); if (a) N.stop(a); FC.walk = null; const m = p.userData.mv; if (m && m.go) { const q = m.go; m.go = null; q.done(); } p.position.x = g[0]; p.position.z = g[1]; if (LOCO.test(p.userData.actName || '')) K.play(p, 'Idle', 0); if (p.userData.blob != null) K.setBlob(p.userData.blob, g[0], 0, g[1], p.userData.h * .55, st0); } setTimeout(() => { v.style.opacity = 0; }, 70); }, 210);
  };
  MV.toWork = async (FC, spot, cam, W) => {
    const st0 = FC.st, p = FC.A.player, N = FC.nav, t0 = performance.now(), T_ = () => performance.now() - t0, on = () => FC.st === st0 && K.st === st0 && !(W && W.over), D = () => Math.hypot(p.position.x - spot[0], p.position.z - spot[1]), zz = (ms, f) => new Promise(r => { const q = () => !on() || T_() > ms || f && f() ? r() : setTimeout(q, 25); q(); }), ag = () => agent(st0, 'player'), rem = () => { const a = ag(); return a && a.path && N ? N.remain(a) : 0; };
    const near = () => { const k = N && N.nearest ? N.nearest(spot[0], spot[1], .23, -1, 3, true) : -1; if (k >= 0) { p.position.x = N.cx(k); p.position.z = N.cz(k); p.rotation.y = Math.atan2(spot[0] - p.position.x, spot[1] - p.position.z); } else { p.position.x = spot[0]; p.position.z = spot[1]; } }, blob = () => { if (p.userData.blob != null) K.setBlob(p.userData.blob, p.position.x, 0, p.position.z, p.userData.h * .55, st0); };
    if (cam) FC.camTo(cam); const L = rem(), far = L > 5 || !L && D() > 1.5; ev('way', +L.toFixed(1), far ? 'cut' : 'jog');
    if (far) {
      await zz(330); const v = dusk(); v.style.opacity = 1; await zz(T_() + 200);
      if (on()) {
        const a = ag(); if (a && a.path && rem() > 2.4) { const P = [[p.position.x, p.position.z]].concat(a.path.slice(a.k)); let q = 2.2, i = P.length - 1; for (; i > 0; i--) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (l >= q) { const u = q / l; p.position.x = P[i][0] + (P[i - 1][0] - P[i][0]) * u; p.position.z = P[i][1] + (P[i - 1][1] - P[i][1]) * u; break; } q -= l; } i = Math.max(1, i); a.path = P.slice(i); a.k = 0; a.stuck = 0; a.stT = 0; a.stRem = N.remain(a); p.rotation.y = Math.atan2(P[i][0] - p.position.x, P[i][1] - p.position.z); p.userData._mvv = 2.2 * p.scale.x; } else if (!(a && a.path)) near();
        blob(); if (cam) { FC.cam = { pos: cam.pos.slice(), look: cam.look.slice(), fov: cam.fov }; FC.camT = null; }
        const w = FC.yw; if (w && !w.done && w.ag && w.ag.goal) { const y = w.ag.o; y.position.x = w.ag.goal.x; y.position.z = w.ag.goal.z; y.rotation.y = w.ry; N.stop(w.ag); w.ag.anchored = true; w.done = 1; K.play(y, 'Idle', .2); if (y.userData.blob != null) K.setBlob(y.userData.blob, y.position.x, 0, y.position.z, y.userData.h * .55, st0); }      // grandma has gone aside in the meantime
      }
      setTimeout(() => { v.style.opacity = 0; }, 70);
    }
    await zz(2600, () => !FC.walk); p.userData.mvHurry = 0; if (!on()) return; if (N && ag()) N.stop(ag()); if (FC.walk) K.play(p, 'Idle', .25); FC.walk = null; if (D() > 1.1) { const v = dusk(); v.style.opacity = 1; await zz(T_() + 200); if (on()) { near(); blob(); } setTimeout(() => { v.style.opacity = 0; }, 70); } };
  function going(m, d) { const g = m.go; if (!g) return; { const a = agent(m.p.st, 'player'); if (a && a.o === m.s && a.path) { m.go = null; g.done(); return; } } const s = m.s, dx = g.x - s.position.x, dz = g.z - s.position.z, D = Math.hypot(dx, dz), S = s.scale.x; g.t = (g.t || 0) + d; if (D < .02 || g.t > 6) { s.position.x = g.x; s.position.z = g.z; m.go = null; if (m.u.actName === 'Walk') K.play(s, 'Idle', .25); g.done(); return; } g.v = Math.min(g.v + 3.6 * S * d, 1.05 * S, Math.sqrt(4.8 * S * D) + .1); const q = Math.min(D, g.v * d); s.position.x += dx / D * q; s.position.z += dz / D * q; if (D > .12) { const r = wrap(Math.atan2(dx, dz) - s.rotation.y); s.rotation.y += clamp(r * Math.min(1, d * 9), -5 * d, 5 * d); } if (s.userData.blob != null) K.setBlob(s.userData.blob, s.position.x, 0, s.position.z, s.userData.h * .55, m.p.st); }
  const agent = (st, k) => { const N = st && st.nav || G.SC[st && st.name] && G.SC[st.name].nav, A = N && N.agents; if (A) for (let i = 0; i < A.length; i++) if (A[i].key === k) return A[i]; return null; };
  const player = st => { const a = agent(st, 'player'); return a && a.o && a.o.parent ? a.o : null; };
  function who(m) { const p = player(m.p.st); if (!p) return null; if (p !== m.s) return p; let b = null, bd = 4; for (const x of MV.live) { if (x.s === m.s || x.p.st !== m.p.st || !x.s.parent || !x.s.visible) continue; const q = Math.hypot(x.s.position.x - p.position.x, x.s.position.z - p.position.z); if (q < bd) { bd = q; b = x.s; } } return b; }

  /* ---------- turning to somebody ---------- */
  MV.face = (s, ry) => { const m = s && s.userData && s.userData.mv; if (!m) { if (s) s.rotation.y = ry; return; } m.face = ry; m.fv = 0; };
  function turn(m, d) { if (m.face == null) return; const s = m.s, r = wrap(m.face - s.rotation.y), top = m.kid ? 5.2 : m.p.id === 'yai' ? 1.9 : 2.8, w = Math.sign(r) * Math.min(top, Math.sqrt(2 * top * 3 * Math.abs(r)) + .12); m.fv += (w - m.fv) * Math.min(1, d * 14); const q = m.fv * d; if (Math.abs(r) <= Math.abs(q) + .004) { s.rotation.y += r; m.face = null; const f = m.fd; m.fd = null; if (f) f(); } else s.rotation.y += q; }

  MV.go = (N, a, x, z, ring) => { const p = a.o.position, R = ring && ring[2] + a.r; if (!ring || Math.hypot(p.x - ring[0], p.z - ring[1]) < R || Math.hypot(x - ring[0], z - ring[1]) < R) return N.go(a, x, z); const g = N.go(a, x, z, true, [[ring[0], ring[1], R]]); return g && g.reach ? g : N.go(a, x, z); };
  MV.turned = s => new Promise(r => { const m = s.userData.mv; if (!m || m.face == null) return r(); const f = m.fd; m.fd = () => { if (f) f(); r(); }; setTimeout(r, 1500); });

  /* ---------- greeting ---------- */
  const has = (s, n) => s && s.userData.clips && s.userData.clips.some(c => c.name === n), at = (a, b) => Math.atan2(b.position.x - a.position.x, b.position.z - a.position.z);
  MV.rest = s => has(s, 'Show') ? 'Show' : 'Idle';
  MV.board = (CR, b) => {
    let e = document.getElementById('mvBoard'); if (!b) { if (e) e.remove(); clearTimeout(MV.bt); return; } const o = CR.ch; if (o) { o.visible = false; if (o.userData.blob != null) K.setBlob(o.userData.blob, 0, -60, 0, .01, CR.st); }
    clearTimeout(MV.bt); MV.bt = setTimeout(() => { if (!CR.st || CR.s.b !== b) return; if (!e) { e = document.createElement('div'); e.id = 'mvBoard'; e.innerHTML = '<style>@keyframes mvB{0%,100%{opacity:.45}50%{opacity:.85}}</style><i style="display:block;width:128px;height:128px;border-radius:50%;background-size:cover;background-position:center;border:3px solid rgba(255,231,168,.8);box-sizing:border-box"></i><b style="display:block;margin-top:10px;font-size:14px;color:#fff3d6;text-shadow:0 1px 3px #000;white-space:nowrap"></b>'; e.style.cssText = 'position:absolute;z-index:4;pointer-events:none;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;animation:mvB 1.5s ease-in-out infinite'; (document.getElementById('app') || document.body).appendChild(e); }
      const q = K.proj ? K.proj(0, 1.7, .4) : null, f = document.querySelector('[data-act="kid:' + b + '"] .face'); e.style.left = (q ? q[0] : K.W / 2) + 'px'; e.style.top = (q ? q[1] : K.H * .32) + 'px'; if (f) e.children[1].style.backgroundImage = getComputedStyle(f).backgroundImage; e.children[2].textContent = G.tr('กำลังพาตัวละครขึ้นรถไฟ…'); }, 160);
  };
  MV.tm = []; MV.later = (s, t, f) => MV.tm.push({ s, t, f });
  /* the child greets first. Once per elder in `again` seconds, after that a nod. Returns the seconds the greeting takes (0 = nothing to wait for) */
  MV.greet = (kid, old, o) => {
    o = o || {}; const a = kid && kid.userData.mv, b = old && old.userData.mv; if (!a || !b) return 0; const now = performance.now(), full = !b.met || now - b.met > (o.again || 90) * 1000; if (full) b.met = now; b.met0 = now; const cl = full ? 'Wai' : 'Nod'; if (!has(kid, cl)) return 0; ev('greet', kid.userData.name, old.userData.name, cl); const st = m0(a), sc = G.SC[st && st.name], bo = sc && (sc.bt && sc.bt.E ? sc.bt : sc._bt), bt = bo && bo.E && bo.E[b.p.id]; if (bt) { bt.st = 'rest'; bt.t = Math.max(bt.t || 0, 7); } if (/^(Hoe|Interact|Sweep|Call|Pose)$/.test(b.u.actName || '')) K.play(old, 'Idle', .35);
    MV.face(kid, at(kid, old)); const home = b.home == null ? old.rotation.y : b.home, to = home + clamp(wrap(at(old, kid) - home), -1.25, 1.25); if (b.home == null) b.home = home; if (o.turn !== false) MV.face(old, to); b.back = o.back || 7;
    const r = Math.abs(wrap(at(kid, old) - kid.rotation.y)), w = .12 + r / 5; MV.later(kid, w, () => { if (!walking(a)) K.once(kid, cl, 'Idle'); }); if (full && has(old, 'Wai_Take')) MV.later(old, w + .75, () => K.once(old, 'Wai_Take', 'Idle')); else MV.later(old, w + .35, () => K.once(old, 'Nod', 'Idle')); return w + (full ? 1.5 : .6);
  };
  const m0 = a => a.p.st, walking = m => { const g = agent(m.p.st, 'player'); return !!(g && g.o === m.s && g.path) || LOCO.test(m.u.actName || ''); };

  /* ---------- fading between clips: all weights together are always 1, also when a clip is called again while it still fades out ---------- */
  const fac = (a, t) => !a.enabled ? 0 : a._weightInterpolant ? clamp(a._weightInterpolant.evaluate(t)[0], 0, 1) : 1;
  K.xf = (u, a, fd, once) => { const mx = u.mx, n = mx._nActiveActions, L = mx._actions; if (n == null || !L || !a._scheduleFading) return false; const T0 = mx.time, act = L.indexOf(a) < n && L.indexOf(a) >= 0, f0 = act ? fac(a, T0) : 0, t = a.time, o = []; let sum = f0; for (let i = 0; i < n; i++) { const b = L[i]; if (b === a || b.getClip().name === 'Run~life') continue; const f = fac(b, T0); if (f > 0) { o.push([b, f]); sum += f; } }
    a.reset(); if (once) { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; } else { a.setLoop(T.LoopRepeat, Infinity); a.clampWhenFinished = false; if (f0 > .05) a.time = t % (a.getClip().duration || 1); } a.play(); if (!(sum > .01)) return true; for (const q of o) { q[0].stopFading(); q[0]._scheduleFading(fd, q[1] / sum, 0); } if (f0 / sum < .999) a._scheduleFading(fd, f0 / sum, 1); return true; };
  /* the same movement asked for again while it still runs (quick taps): in its first half it just goes on, later a second copy fades in, so the hands never jump back */
  K.again = (u, a, cl) => { if (u.act !== a || !a.isRunning()) return a; const D = a.getClip().duration || 1; if (a.time < .5 * D) return null; const tw = u._tw || (u._tw = new Map()), real = cl._real || cl; let c = tw.get(real); if (!c) { c = [real, new T.AnimationClip(real.name, real.duration, real.tracks)]; tw.set(real, c); } const o = a.getClip() === c[0] ? c[1] : c[0]; return u.mx.clipAction(o); };
  const pl0 = K.play; K.play = (s, n, f) => { const u = s && s.userData, a0 = u && u.actName; pl0(s, n, f); if (n === 'Walk' && u && u.mv && !LOCO.test(a0 || '') && u.act && u.people.pass) u.act.time = u.people.pass; };

  /* ---------- soft start, stop and three gaits for the player (instead of K.MAP3.pace) ---------- */
  MV.gait = { walk: 1.26, jog: 2.25, run: 2.95, jogAt: 4.6, runAt: 13 };                                   // own metres per second; from which distance on (hub metres)
  function pace(nav, a, p, rd, walkingNow) {
    const u = p.userData, b_ = u.mv;
    /* held by somebody for .12 s: arms and legs rest until there is way again (else his hand swings into hers) */
    if (b_ && walkingNow && a && b_.block > .12) { u._mvb = 1; if (LOCO.test(u.actName || '')) K.play(p, 'Idle', .18); if (u._wa) u._wa.idle = false; a.speed = .5 * p.scale.x; u._mvv = null; return; }
    if (u._mvb) { u._mvb = 0; if (walkingNow && u.actName === 'Idle') K.play(p, 'Walk', .22); }
    if (a && a.speed0 == null) a.speed0 = a.speed; if (!walkingNow || !a) { if (a) a.speed = a.speed0; u._mvv = null; u._mvg = 0; u._m3v = null; u._m3run = 0; return; }
    if (a._tf) { u._mvv = null; if (LOCO.test(u.actName || '')) K.play(p, 'Idle', .2); u._mvt = 1; a.speed = .2 * p.scale.x; return; } if (u._mvt) { u._mvt = 0; if (u.actName === 'Idle') K.play(p, 'Walk', .22); }
    const m = u.mv, S = p.scale.x, g = MV.gait, rem = nav && a.path ? nav.remain(a) : 0, gl = a.goal, gk = gl ? gl.tx * 1000 + gl.tz : 0; const hy = u.mvHurry; let w = u._mvk === gk ? u._mvg || 0 : 0; u._mvk = gk; if (!w) w = hy ? rem > 1.2 ? 2 : 1 : rem > g.runAt ? 3 : rem > g.jogAt ? 2 : 1; if (w > 1 && rem < (hy ? .7 : 1.5) * S) w = 1; if (w === 3 && rem < 5) w = 2; u._mvg = w; const top = (w === 3 ? g.run : w === 2 ? g.jog : g.walk) * (m && m.bowT ? .62 : 1) * S; let v = u._mvv == null ? .25 * S : u._mvv;
    const stop = Math.sqrt(2 * 2.4 * S * Math.max(0, rem)) + .16 * S, want = Math.min(top, stop); v += clamp(want - v, -9 * S * rd, 3.6 * S * rd); u._mvv = a.speed = v; const idle = u._wa && u._wa.idle, vm = v / S, cl = vm > (u.actName === 'Run' ? 1.55 : 1.75) ? 'Run' : 'Walk'; if (!idle && LOCO.test(u.actName || '') && u.actName !== cl) K.play(p, cl, .25);
  }
  const hook = () => { const M = K.MAP3; if (M && !M._mv) { M._mv = 1; const p0 = M.pace; M.pace = (n, a, p, rd, w) => p && p.userData.mv ? pace(n, a, p, rd, w) : p0(n, a, p, rd, w); } };

  /* ---------- passing an elder: slower, head and back a little down, arms stay at the side ---------- */
  function passing(st, d) {
    const p = player(st), m = p && p.userData.mv; if (!m) return; m.pt = (m.pt || 0) - d; if (m.pt > 0) return; m.pt = .12; let b = 0; if (m.v > .35 && !m.p.st.quiet) for (const x of MV.live) { if (x.kid || x.p.st !== st || !x.s.parent || !x.s.visible) continue; const dx = x.s.position.x - p.position.x, dz = x.s.position.z - p.position.z, D = Math.hypot(dx, dz) / p.scale.x; if (D > 1.75) continue; const fw = (dx * Math.sin(p.rotation.y) + dz * Math.cos(p.rotation.y)) / p.scale.x; if (fw > -.35) b = .34; } if (b && !m.bowT) ev('bow', p.userData.name); m.bowT = b;
  }

  /* ---------- people notice the player: grandma and friends who only stand turn to him before they talk; nobody gives way to a pushing child, he goes round them ---------- */
  const REACH = ['middle1_L', 'middle1_R', 'toe_L', 'toe_R'];
  const BUSY = /^(Squat_|Wai|Nod|Cheer|Clap|Hoe|Interact|Sweep)/;
  function attend(m, st, p, d) {
    if (m.s === p || !p || st.name === 'create' || G.SC.hub && st.name === 'hub' && G.SC.hub.view !== 'walk' || m.p.id === 'pho' && G.FQ3 && G.FQ3.active()) return; const s = m.s, dx = p.position.x - s.position.x, dz = p.position.z - s.position.z, D = Math.hypot(dx, dz) / S0(s), n = m.u.actName || '', ry = Math.atan2(dx, dz), counter = /^(mae|lung|pa|na)$/.test(m.p.id), work = BUSY.test(n) || BUSY.test(m.p.v && m.p.v.n || '');
    const near = Math.hypot(dx, dz); if (counter && near < (n === 'Ring_Bell' ? 2.1 : 1.5) && /^(Interact|Call|Ring_Bell)$/.test(n)) { const sc = G.SC[st.name], bo = sc && (sc.bt && sc.bt.E ? sc.bt : sc._bt), e = bo && bo.E && bo.E[m.p.id]; if (e) { e.st = 'rest'; e.t = Math.max(e.t || 0, 1.6); } K.play(s, 'Idle', .45); }
    if (m.p.id === 'pho' && near < 3.0) { const sc = G.SC[st.name], bo = sc && (sc.bt && sc.bt.E ? sc.bt : sc._bt), e = bo && bo.E && bo.E.pho; if (e) { e.st = 'rest'; e.t = Math.max(e.t || 0, 1.6); } if (n === 'Hoe' || n === 'Pose') { K.play(s, 'Idle', .4); ev('hoe down'); } }
    const tw = n === 'Hoe' || n === 'Sweep' ? n : n === 'Pose' && m.p.id === 'pho' ? 'Hoe' : m.p.v && m.p.v.n === 'Sweep' ? 'Sweep' : ''; if (tw) { m.tw = tw; m.ht = .7; } else if (m.ht > 0) m.ht -= d;
    /* how far hands and feet reach out just now (a wide step, a gesture): his room grows with it and shrinks slowly */
    if (near < 2.6 && !m.p.mvOut && m.B.hand_L) { let q = 0; for (const b of REACH) { m.B[b].getWorldPosition(v1); q = Math.max(q, Math.hypot(v1.x - s.position.x, v1.z - s.position.z)); } m.rc = Math.max(q, (m.rc || 0) - .5 * d); } else m.rc = 0;
    if (m.at) { m.at.t += d; if (D > 2.6 && !m.away) { m.at.far += d; if (m.at.far > 2.5 && m.face == null && !work) { MV.face(s, m.at.ry); m.at = null; } } else m.at.far = 0; }
    if (!counter && !work && !(m.ht > 0) && D < (m.kid ? 1.25 : 2.1) && m.face == null) { const a = Math.abs(wrap(ry - s.rotation.y)); if (a > .75) { if ((m.no = (m.no || 0) + d) > .35) { m.no = 0; m.at = m.at || { ry: s.rotation.y, t: 0, far: 0 }; MV.face(s, ry); ev('turn', m.p.id); } } else m.no = 0; }
  }
  const S0 = s => s.scale.x || 1;

  /* ---------- farm: what the child holds. One small mesh each, own colours, follows the palms ---------- */
  const COL = { tin: 0x5f9aa8, dark: 0x3f7280, leaf: 0x6fae3a, leaf2: 0x8cc24e, straw: 0xd9b45a, straw2: 0xe6c878, reed: 0xb98a4c, reed2: 0x9a6f38, red: 0xc8402e, cloth: 0x2f4f86, cord: 0xe0c060 }, geo = parts => { const P = [], N = [], C = [], c = new T.Color(); parts.forEach(q => { const g = q[0].index ? q[0].toNonIndexed() : q[0]; if (q[1]) g.applyMatrix4(q[1]); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); c.set(COL[q[2]]); for (let i = 0; i < g.attributes.position.count; i++) C.push(c.r, c.g, c.b); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; };
  const mt = (x, y, z, rx, ry, rz) => new T.Matrix4().compose(new V(x, y, z), new Q().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), new V(1, 1, 1));
  const MAKE = {
    can: () => geo([[new T.CylinderGeometry(.070, .078, .150, 14), mt(0, .075, 0), 'tin'], [new T.CylinderGeometry(.071, .071, .012, 14), mt(0, .150, 0), 'dark'], [new T.CylinderGeometry(.009, .014, .205, 8), mt(0, .105, .135, .95), 'tin'], [new T.CylinderGeometry(.026, .012, .030, 10), mt(0, .172, .228, .95), 'dark'], [new T.TorusGeometry(.078, .007, 6, 14, Math.PI), mt(0, .218, 0, 0, Math.PI / 2, 0), 'dark'], [new T.CylinderGeometry(.007, .007, .075, 6), mt(0, .183, .078), 'dark'], [new T.CylinderGeometry(.007, .007, .075, 6), mt(0, .183, -.078), 'dark']]),
    bunch: () => geo(Array.from({ length: 30 }, (_, i) => { const a = i * 2.4, r = .004 + .0052 * Math.sqrt(i); return [new T.ConeGeometry(.0085, .30 + (i % 4) * .024, 4), mt(Math.cos(a) * r * 3.2, .010, Math.sin(a) * r * 3.2, Math.sin(a) * r * 14, 0, -Math.cos(a) * r * 14), i % 3 ? 'leaf2' : 'leaf']; }).concat([[new T.CylinderGeometry(.021, .018, .030, 9), mt(0, -.070, 0), 'cord']])),
    sprig: () => geo([0, 1, 2, 3].map(i => [new T.ConeGeometry(.0065, .25, 4), mt(Math.cos(i * 2.1) * .006, .02, Math.sin(i * 2.1) * .006, Math.sin(i * 2.1) * .10, 0, -Math.cos(i * 2.1) * .10), 'leaf2'])),
    ears: () => geo(Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, r = .004 + .004 * Math.sqrt(i); return [new T.ConeGeometry(.0050, .27 + (i % 3) * .02, 4), mt(Math.cos(a) * r * 2.4, .055, Math.sin(a) * r * 2.4, Math.sin(a) * r * 14, 0, -Math.cos(a) * r * 14), i % 2 ? 'straw' : 'straw2']; })) };
  MAKE.basket = () => geo([[new T.CylinderGeometry(.098, .074, .085, 14), mt(0, .0425, 0), 'reed'], [new T.TorusGeometry(.097, .008, 6, 16), mt(0, .085, 0, Math.PI / 2), 'reed2'], [new T.SphereGeometry(.036, 8, 6), mt(.035, .095, .02), 'red'], [new T.SphereGeometry(.034, 8, 6), mt(-.035, .093, .025), 'leaf'], [new T.SphereGeometry(.036, 8, 6), mt(0, .097, -.038), 'leaf2'], [new T.SphereGeometry(.030, 8, 6), mt(-.004, .104, .012), 'red']]);
  MAKE.pouch = () => geo([[new T.SphereGeometry(.040, 10, 8), mt(0, .034, 0), 'cloth'], [new T.CylinderGeometry(.026, .013, .026, 10), mt(0, .082, 0), 'cloth'], [new T.TorusGeometry(.015, .0045, 6, 12), mt(0, .071, 0, Math.PI / 2), 'cord']]);
  let TM = null; const gm = {}, mesh = (k, st) => { gm[k] = gm[k] || MAKE[k](); TM = TM || new T.MeshStandardMaterial({ vertexColors: true, roughness: .7, metalness: 0 }); const o = new T.Mesh(gm[k], TM); o.name = 'mv_' + k; o.frustumCulled = false; o.castShadow = false; o.receiveShadow = true; o.matrixAutoUpdate = false; o.userData.keep = 1; st.scene.add(o); return o; };
  const WITH = { Water: ['can'], Plant: ['bunch', 'sprig'] }, HARV = ['ears'];
  function tools(m, d) {
    const n = m.u.actName || '', L = m.farmJob ? (n === 'Squat_Flick' && m.farmJob === 'harvest' || m.farmJob === 'harvest' ? HARV : n === 'Plant' && m.farmJob !== 'plant' ? null : WITH[n]) || [] : [], st = m.p.st; m.tl = m.tl || {}; for (const k in m.tl) if (L.indexOf(k) < 0) { const o = m.tl[k]; if (o.parent) o.parent.remove(o); delete m.tl[k]; } if (!L.length) return;
    m.s.updateMatrixWorld(true); const S = m.s.scale.x * m.k, ry = m.s.rotation.y, fw = v1.set(Math.sin(ry), 0, Math.cos(ry)), palm = (c, o) => { m.B['hand_' + c].getWorldPosition(o); m.B['middle1_' + c].getWorldPosition(v6); return o.lerp(v6, .78); }, put = (o, y, z, p) => { v4.copy(y).normalize(); v5.crossVectors(v4, z).normalize(); v3.crossVectors(v5, v4); o.matrix.makeBasis(v5, v4, v3).scale(_s.setScalar(S)).setPosition(p); o.matrixWorldNeedsUpdate = true; };
    for (const k of L) { const o = m.tl[k] || (m.tl[k] = mesh(k, st)); if (k === 'can') { const p = palm('R', v2), t = m.u.act ? m.u.act.time : 0, a = .42 + .10 * Math.sin(t * 3.9); const y = v4.set(-fw.x * -Math.sin(a), Math.cos(a), -fw.z * -Math.sin(a)); const q = new V().copy(y); p.addScaledVector(q, -.296 * S); put(o, q, new V().copy(fw), p); }
      else if (k === 'sprig') { const f = m.u.act ? m.u.act.time / (m.u.act.getClip().duration || 1) : 0; o.visible = f > .10 && f < .60; put(o, new V(fw.x * .15, 1, fw.z * .15), new V().copy(fw), palm('R', v2)); }
      else put(o, new V(fw.x * .45 + fw.z * .60, 1, fw.z * .45 - fw.x * .60), new V().copy(fw), palm('L', v2)); }
  }
  /* ---------- the stall: the child puts his basket on the counter with both hands, she takes it, puts the money (a small cloth bag) there, he takes it with both hands and thanks her ---------- */
  MV.items = [];
  const item = (k, st, S) => { const o = mesh(k, st); o.visible = false; const it = { o, S, at: null, by: null, off: 0 }; MV.items.push(it); return it; };
  function items(st, d) { for (let i = MV.items.length - 1; i >= 0; i--) { const q = MV.items[i]; if (q.done || q.o.parent !== st.scene) { if (q.o.parent) q.o.parent.remove(q.o); MV.items.splice(i, 1); continue; } if (q.by) { const m = q.by; m.s.updateMatrixWorld(true); const g = (c, o) => { m.B['hand_' + c].getWorldPosition(o); m.B['middle1_' + c].getWorldPosition(v6); return o.lerp(v6, .8); }; g('R', v1); g('L', v2); v1.add(v2).multiplyScalar(.5); v1.y -= q.off * q.S; const k = q.at ? 1 : 1; if (!q.p) q.p = v1.clone(); else q.p.lerp(v1, Math.min(1, d * 30)); q.ry = m.s.rotation.y; } else if (q.at) { q.p.lerp(q.at, Math.min(1, d * 14)); } if (!q.p) continue; q.o.visible = true; q.gr = Math.min(1, (q.gr || 0) + d * 5) * (q.hide ? 1 : 1); if (q.hide) { q.sh = (q.sh == null ? 1 : q.sh) - d * 4; if (q.sh <= .02) { q.done = true; continue; } } _q0.setFromAxisAngle(Y, q.ry || 0); q.o.matrix.compose(q.p, _q0, _s.setScalar(q.S * q.gr * (q.sh == null ? 1 : q.sh))); q.o.matrixWorldNeedsUpdate = true; } }
  const _q0 = new Q();
  MV.trade = (kid, old, top) => {
    const A = G.SC.village && G.SC.village.A || {}; kid = kid || A.player; old = old || A.mae; const a = kid && kid.userData.mv, b = old && old.userData.mv, st = a && a.p.st; if (!a || !b || st !== K.st || MV.items.length || !has(kid, 'Put') || !has(old, 'Put') || walking(a)) return false; const D = Math.hypot(kid.position.x - old.position.x, kid.position.z - old.position.z); if (D < 1.35 || D > 1.95) return false; ev('trade', kid.userData.name);
    const x = kid.position.x + (old.position.x - kid.position.x) * .42, z = kid.position.z + (old.position.z - kid.position.z) * .42, y = (top || .936) + gy(st, x, z), S = kid.scale.x; MV.face(kid, at(kid, old)); MV.face(old, at(old, kid)); const bt = G.SC.village.bt && G.SC.village.bt.E.mae; if (bt) { bt.st = 'rest'; bt.t = 11; } const go = (s, c, t, f) => MV.later(s, t, () => { if (walking(a)) return; K.once(s, c, 'Idle', .28); if (f) f(); }), all = () => MV.items.forEach(q => { q.hide = true; });
    let it, mo; go(kid, 'Put', .35, () => { it = item('basket', st, S); it.off = .055; it.by = a; }); MV.later(kid, .35 + 1.06, () => { if (it) { it.by = null; it.at = new V(x, y, z); } }); go(old, 'Fetch', 2.0); MV.later(old, 2.0 + 1.14, () => { if (it) { it.by = b; it.at = null; } }); MV.later(old, 2.0 + 2.05, () => { if (it) it.hide = true; });
    go(old, 'Put', 4.6, () => { mo = item('pouch', st, S); mo.off = .035; mo.by = b; }); MV.later(old, 4.6 + 1.06, () => { if (mo) { mo.by = null; mo.at = new V(x, y, z); } }); go(kid, 'Fetch', 6.0); MV.later(kid, 6.0 + 1.14, () => { if (mo) { mo.by = a; mo.at = null; } }); MV.later(kid, 6.0 + 2.05, () => { if (mo) mo.hide = true; }); go(kid, 'Wai', 8.3); go(old, 'Wai_Take', 9.1); MV.later(kid, 12, all); return true;
  };
  /* ---------- fields and orchard (scenes/farm_qmg.js asks here): he stands so near that his hand reaches the fruit, the fruit stays in the hand until it is over the basket on his left hip; durian: caught in a sack held with both hands; cane: only father cuts, at a distance ---------- */
  MAKE.sack = () => { const g = new T.SphereGeometry(.165, 16, 7, 0, Math.PI * 2, Math.PI * .5, Math.PI * .42), i = new T.SphereGeometry(.160, 16, 7, 0, Math.PI * 2, Math.PI * .5, Math.PI * .42), x = i.index; for (let k = 0; k < x.count; k += 3) { const a = x.getX(k); x.setX(k, x.getX(k + 2)); x.setX(k + 2, a); } const n = i.attributes.normal; for (let k = 0; k < n.count; k++) n.setXYZ(k, -n.getX(k), -n.getY(k), -n.getZ(k)); return geo([[g, null, 'reed'], [i, null, 'reed2'], [new T.TorusGeometry(.164, .008, 6, 20), mt(0, 0, 0, Math.PI / 2), 'reed2']]); };
  const HR = { R: { p: new V(), w: 1, f: .5 }, L: { p: new V(), w: 1, f: .7 }, lean: .8 };
  MV.fq = {
    ms: 1000,
    /* where he stands: arm's length from the fruits that are asked for, on the side he came from */
    spot(C, M, d, s, spot, fo, wp) { if (C.t === 'cane') { const e = d.x + s * d.w / 2; spot[0] = e + s * .80; spot[1] = d.z + 1.62; fo[0] = e - s * .25; fo[1] = d.z - .55; return 1; } if (C.t === 'durian') { spot[0] = d.x + s * (d.w / 2 + .55); return 1; } if (C.t !== 'tree' && C.t !== 'latex') return 0; const P = []; if (C.t === 'latex') M.forEach(m => P.push(wp(m, [-.07, .71, .2]))); else M.forEach(m => C.at().forEach(l => P.push(wp(m, l)))); P.sort((a, b) => Math.hypot(a.x - spot[0], a.z - spot[1]) - Math.hypot(b.x - spot[0], b.z - spot[1])); const q = P.slice(0, 4), x = q.reduce((a, b) => a + b.x, 0) / q.length, z = q.reduce((a, b) => a + b.z, 0) / q.length, y = q.reduce((a, b) => a + b.y, 0) / q.length, D = Math.hypot(spot[0] - x, spot[1] - z) || 1, r = y > 1.5 ? .44 : .60; if (D > r) { spot[0] = x + (spot[0] - x) / D * r; spot[1] = z + (spot[1] - z) / D * r; } fo[0] = x; fo[1] = z; return 1; },
    /* cane: father at the far corner of the plot, 2.4 away from the child, cuts there; the pile lies along the edge from him to the child */
    strike: .94, fallMs: 850,
    dad(d, s) { return [d.x + s * (d.w / 2 + .75), d.z - 1.65]; },
    cane(a) { const d = a.d, s = a.s, e = d.x + s * d.w / 2, D = a.dad ? [a.dad.position.x, a.dad.position.z] : MV.fq.dad(d, s), an = Math.atan2(e - s * .24 - D[0], d.z - .80 - D[1]), r = 1.36; a.clumps = [0, .13, -.13].map(o => new V(D[0] + Math.sin(an + o * s) * r, 0, D[1] + Math.cos(an + o * s) * r)); a.pile = new V(e + s * .27, .035, d.z - .62); a.LIE = new V(0, .02, 1).normalize(); a.pmid = a.pile.clone().addScaledVector(a.LIE, 1.66); a.fall = {}; a.cq = []; a._ht = -1; if (a.dad) a.dad.rotation.y = an; },
    cut(a, i, t) { a.cq.push({ i, t0: t }); K.once(a.dad, 'Hoe', 'Idle'); },
    /* one stalk: how far it is down (0 stands, 1 lies) */
    down(a, i, t) { const f = a.fall[i]; return f == null ? 0 : clamp((t - f) / MV.fq.fallMs, 0, 1); },
    /* the child bends down when the stalks before him have come to rest (0.9 s at the most) */
    tie(a, i, t) { a.tw = { i, t0: t }; a.tT = a.tT || {}; },
    tied(a, n, t, th) { let e = (a.tT && a.tT[n] != null ? a.tT[n] : th + 900) + 800; for (const i in a.fall) if (+i < n) e = Math.max(e, a.fall[i] + MV.fq.fallMs + 150); return a.cq.some(q => q.i < n) ? 0 : clamp((t - e) / 250, 0, 1); },
    /* fruit in the hand: off the plant, past the chest, over the basket, falls the last bit */
    path(a, p0, u) { const p = G.SC.farm.A.player, ry = p.rotation.y, S = p.scale.x, fx = Math.sin(ry), fz = Math.cos(ry), b = a.boxTop, m = p.userData.mv, sq = /^Squat/.test(a.C.clip || ''), c = v1.set(p.position.x + fx * .34 * S, p.position.y + (sq ? .32 : .80) * S, p.position.z + fz * .34 * S), up = .10 * S, o = new V(); if (u < .14) o.copy(p0); else if (u < .52) o.lerpVectors(p0, c, ss((u - .14) / .38)); else if (u < .86) o.lerpVectors(c, v2.set(b.x, b.y + up, b.z), ss((u - .52) / .34)); else o.set(b.x, b.y + up * (1 - ss((u - .86) / .14)), b.z); if (m) m.fr = { p: o, u, n: 2 }; return o; },
    sack(a, u) { const c = a.C0, b = a.boxTop, o = new V(); if (u < .55) o.lerpVectors(c, v1.set(b.x + (c.x - b.x) * .25, b.y + .34, b.z + (c.z - b.z) * .25), ss(u / .55)); else o.lerpVectors(v1.set(b.x + (c.x - b.x) * .25, b.y + .34, b.z + (c.z - b.z) * .25), b, ss((u - .55) / .45)); a.sk = u < .55 ? o.clone() : null; a.skT = 1; return o; },
    /* every picture of the game */
    frame(a, t, aim) {
      const F = G.SC.farm, p = F.A.player, m = p && p.userData.mv, P = F.mgP; if (!m || !P) return; const ry = p.rotation.y, S = p.scale.x, fx = Math.sin(ry), fz = Math.cos(ry), lx = fz, lz = -fx, C = a.C, stand = C.clip === 'Idle';
      if (C.t === 'durian') { const o = a.sko || (a.sko = mesh('sack', a.st)), to = a.sk || a.C0, d = .016; a.skp = a.skp || new V().copy(a.C0); a.skp.lerp(v1.copy(to).setY(to.y - .06), .25); o.visible = true; _q0.setFromAxisAngle(Y, ry); o.matrix.compose(a.skp, _q0, _s.setScalar(S)); o.matrixWorldNeedsUpdate = true; const h = .160 * S; HR.L.p.set(a.skp.x + lx * h, a.skp.y + .01, a.skp.z + lz * h); HR.R.p.set(a.skp.x - lx * h, a.skp.y + .01, a.skp.z - lz * h); HR.L.w = HR.R.w = 1; HR.L.f = HR.R.f = .8; HR.lean = .6; if (!a.sk) a.skT = 0; a.sk = null; MV.hands(p, HR); return; }
      if (C.t === 'cane') {                                                        // only father cuts; the stalks go down on the strip between them when his hoe has hit; the child ties the ends that lie before him
        const u = a.dad && a.dad.userData, ac = u && u.actName === 'Hoe' ? u.act : null, q = a.cq || (a.cq = []), ht = ac ? ac.time % 1.667 : -1; if (ac && a._ht >= 0 && a._ht < MV.fq.strike && ht >= MV.fq.strike) while (q.length) { const e = q.shift(); if (e.t0 <= t - 150) a.fall[e.i] = t; else { q.unshift(e); break; } } a._ht = ht; while (q.length && t - q[0].t0 > 2300) a.fall[q.shift().i] = t;
        const tw = a.tw; if (tw) { let r = !q.some(e => e.i < tw.i); for (const i in a.fall) if (+i < tw.i && t - a.fall[i] < MV.fq.fallMs) r = false; if (r || t - tw.t0 > 900) { a.tT[tw.i] = t; a.tw = null; K.once(p, 'Plant', C.clip); } }
        const pa = p.userData.act, w = p.userData.actName === 'Plant' && pa ? bump(pa.time, .30, .75, 1.55, 2.0) : 0; if (w > 0) { const c = a.pmid, y = .16 + .05 * Math.sin(pa.time * 9); HR.R.p.set(c.x - lx * .09, y, c.z - lz * .09); HR.L.p.set(c.x + lx * .09, y + .01, c.z + lz * .09); HR.L.w = HR.R.w = w; HR.L.f = HR.R.f = .8; HR.lean = .6; MV.hands(p, HR); } else MV.hands(p, null); return; }
      const hip = stand && a.box; if (hip) { const kl = C.t === 'latex' ? .31 : .25, kf = C.t === 'latex' ? .0 : .08, hx = p.position.x + (lx * kl + fx * kf) * S, hz = p.position.z + (lz * kl + fz * kf) * S, hy = p.position.y + (C.t === 'latex' ? .33 : .60) * S; a.box.position.set(hx, hy, hz); a.boxTop.set(hx, hy + (C.t === 'latex' ? .30 : .15), hz); }
      const f = m.fr && m.fr.n-- > 0 ? m.fr : (m.fr = null); let wish = null; const h = { R: null, L: null, lean: stand ? .75 : .5 };
      if (f && f.u < .88) { HR.R.p.copy(f.p); HR.R.w = 1; HR.R.f = .55; HR.R.k = 30; h.R = HR.R; } else if (aim) { HR.R.p.set(aim.x, aim.y, aim.z); HR.R.w = 1; HR.R.f = .12; HR.R.k = 9; h.R = HR.R; const dx = P.base[0] - aim.x, dz = P.base[1] - aim.z, D = Math.hypot(dx, dz) || 1, r = aim.y > 1.5 ? .42 : .55; wish = [aim.x + dx / D * r, aim.z + dz / D * r]; }
      if (hip) { if (C.t === 'latex') HR.L.p.set(a.box.position.x + lx * .13, a.box.position.y + .32, a.box.position.z + lz * .13); else HR.L.p.set(p.position.x + lx * .37 * S + fx * .17 * S, a.box.position.y + .10, p.position.z + lz * .37 * S + fz * .17 * S); HR.L.w = 1; HR.L.f = .7; h.L = HR.L; }
      if (stand && wish) { const e = P.e0 || (P.e0 = P.base.slice()), x = clamp(wish[0], e[0] - .5, e[0] + .5), z = clamp(wish[1], e[1] - .5, e[1] + .5); P.wish = [x, z]; } MV.hands(p, h);
    },
    end(a) { const p = G.SC.farm && G.SC.farm.A.player; if (p) MV.hands(p, null); if (a.sko && a.sko.parent) a.sko.parent.remove(a.sko); a.sko = null; }
  };
  /* rice field and beds: the hands go to the very place the game asks for (G.FMG.aim), over the ridge or the low fence */
  const FJ = { R: { p: new V(), w: 0, f: .55, k: 12 }, L: { p: new V(), w: 0, f: .5, k: 12 }, lean: .5 }, bump = (t, a, b, c, d) => ss((t - a) / (b - a)) * (1 - ss((t - c) / (d - c)));
  function field(m, st) {
    const F = G.SC.farm, P = F && F.mgP, n = m.u.actName || '', k = m.farmJob; if (!/^(plant|weed|harvest)$/.test(k || '')) { if (m.fj) { m.fj = 0; m.hd = null; } return; } const act = m.u.act, a = P && (G.FMG && G.FMG.active() ? G.FMG.aim() : F.aimFn ? F.aimFn() : null); if (!a || !act) { if (m.fj) { m.fj = 0; m.hd = null; } return; }
    const D = act.getClip().duration || 1, f = act.time % D / D, two = n === 'Squat_Flick', w = n === 'Plant' ? bump(f, .16, .42, .60, .84) : two ? bump(f, .06, .32, .50, .92) : 0, s = m.s, S = s.scale.x; let dx = a[0] - s.position.x, dz = a[2] - s.position.z; const L = Math.hypot(dx, dz) || 1, q = Math.min(L, .74 * S), pull = two ? bump(f, .36, .52, .66, .9) * .16 : 0; dx = dx / L * q; dz = dz / L * q; const x = s.position.x + dx, z = s.position.z + dz, y = gy(st, x, z) + .09 * S + pull + (1 - w) * .22, ux = dz / q, uz = -dx / q; m.fj = 1;
    FJ.R.p.set(x - ux * .05 * S, y, z - uz * .05 * S); FJ.R.w = w; FJ.L.p.set(x + ux * .05 * S, y + .02, z + uz * .05 * S); FJ.L.w = two ? w : 0; m.hd = FJ;
  }
  MV.job = (s, kind) => { const m = s && s.userData && s.userData.mv; if (m) { m.farmJob = kind || null; tools(m, 0); } };
  MV.clip = (s, kind, c) => { const n = { water: 'Water' }[kind]; return n && s && s.userData.mv && has(s, n) ? n : c; };

  /* ---------- the friends' marble game (instead of K.yard and K.marbles of world.js; same calls: tick, reset, log) ----------
     Marbles of real size (big glass marbles, 3 cm for children of this size), one draw call. One squats and flicks from his fingers, the marble rolls, hits, stops; then the friend reacts. Two or three shots, then they change: up, turn to the ring, down, put the marbles back into the middle. */
  const MR = .0200, GLASS = [0x2f7fc0, 0xd9a03a, 0x3a9a6a, 0xb8443c, 0xdfe8ea, 0x7a58b0, 0xe07a30];
  function rack(st, c, k) {                                                       // the marbles of one ring
    const r = MR * k, n = GLASS.length + 1, im = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .07, metalness: .12, envMapIntensity: 1.9 }), n), M = [], o = new T.Object3D(), ax = new V(); im.name = 'mv_marbles'; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false; st.scene.add(im); const cl = new T.Color();
    for (let i = 0; i < n; i++) { cl.set(i < GLASS.length ? GLASS[i] : 0xf4f7f8); im.setColorAt(i, cl); const a = i * 2.4, d = i ? (.030 + .021 * Math.sqrt(i)) * k : 0; M.push({ hx: c[0] + Math.cos(a) * d, hz: c[1] + Math.sin(a) * d, x: 0, z: 0, y: 0, vx: 0, vz: 0, q: new Q(), s: 1, toss: null, out: false }); const m = M[i]; m.x = m.hx; m.z = m.hz; } M[n - 1].s = 0;
    const R = { M, r, im, n, move: false, shot: M[n - 1], roll(d) { let mv = false; const N = Math.max(1, Math.ceil(d / .004)), h = d / N; for (let j = 0; j < N; j++) for (const m of M) { const v = Math.hypot(m.vx, m.vz); if (v > .02) { mv = true; const dv = Math.min(v, 2.5 * h), f = (v - dv) / v; m.x += m.vx * h; m.z += m.vz * h; ax.set(m.vz, 0, -m.vx).normalize(); q1.setFromAxisAngle(ax, v * h / r); m.q.premultiply(q1); m.vx *= f; m.vz *= f; for (const b of M) { if (b === m || b.s < .5 || m.s < .5 || b.toss || b.held || m.held) continue; const dx = b.x - m.x, dz = b.z - m.z, D = Math.hypot(dx, dz); if (D < 2 * r && D > 1e-5) { const nx = dx / D, nz = dz / D, p = (m.vx - b.vx) * nx + (m.vz - b.vz) * nz; if (p > 0) { const e = p * .93; m.vx -= e * nx; m.vz -= e * nz; b.vx += e * nx; b.vz += e * nz; R.hits++; } const g = (2 * r - D) / 2; m.x -= nx * g; m.z -= nz * g; b.x += nx * g; b.z += nz * g; } } } else m.vx = m.vz = 0; } R.move = mv; },
      hits: 0, draw() { for (let i = 0; i < n; i++) { const m = M[i], g = m.held || m.toss ? 0 : gy(st, m.x, m.z); o.position.set(m.x, m.held || m.toss ? m.y : g + r, m.z); o.quaternion.copy(m.q); o.scale.setScalar(Math.max(1e-4, r * m.s)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true; } }; return R;
  }
  const crowd1 = (s, st) => { const pl = player(st), fx = Math.sin(s.rotation.y) * .42 * s.scale.x, fz = Math.cos(s.rotation.y) * .42 * s.scale.x; return MV.live.some(o => { if (o.s === s || o.p.st !== st || !o.s.parent || !o.s.visible) return false; const dx = o.s.position.x - s.position.x, dz = o.s.position.z - s.position.z, u = o.s === pl ? clamp((dx * fx + dz * fz) / (fx * fx + fz * fz), 0, 1) : 0; return Math.hypot(dx - fx * u, dz - fz * u) < (o.s === pl ? 1.5 : 1.15); }); };
  const yard0 = K.yard, mar0 = K.marbles; K.marbles = (p, x, z, y) => K.PPL.on && K.st && (K.st.name === 'hub' || K.st.name === 'village') ? undefined : mar0(p, x, z, y);
  K.yard = o => {
    if (!K.PPL.on) return yard0(o); const R = K.rng(o.seed || 11), Y = { sh: 0, n: 0, wait: 0, log: [], cd: [0, 0], q: [] }, nm = a => a && a.userData && a.userData.actName || '', stand = a => /^(Idle|Idle_Neutral|Wave)$/.test(nm(a)), ev2 = s => { Y.log.push(s); if (Y.log.length > 40) Y.log.shift(); }; let K_ = null, tg = null, hit = false, ph = 'aim', still = 0;
    Y.reset = () => { Y.sh = 0; Y.n = 0; Y.wait = 2 + R() * 2; Y.q = []; Y.cd = [0, 0]; ph = 'aim'; tg = null; if (K_) K_.M.forEach((m, i) => { m.vx = m.vz = 0; m.toss = null; m.held = false; m.out = false; m.x = m.hx; m.z = m.hz; m.s = i < K_.n - 1 ? 1 : 0; }); }; Y.reset();
    const hand = (a, f) => { const S = a.scale.x, ry = a.rotation.y; return [a.position.x + Math.sin(ry) * f * S, a.position.z + Math.cos(ry) * f * S]; };
    const pick = a => { let b = null, w = 9; for (let i = 0; i < K_.n - 1; i++) { const m = K_.M[i]; if (m.out) continue; const d = Math.hypot(m.x - a.position.x, m.z - a.position.z) + R() * .05; if (d < w) { w = d; b = m; } } return b; };
    const shoot = a => { const b = K_.shot, p = hand(a, .345), S = a.scale.x; if (!tg) tg = pick(a); let an = a.rotation.y; if (tg) an = Math.atan2(tg.x - p[0], tg.z - p[1]); hit = R() < .58; an += hit ? (R() - .5) * .020 : (R() < .5 ? -1 : 1) * (.05 + R() * .05); an = a.rotation.y + clamp(wrap(an - a.rotation.y), -.35, .35); const v = 2.72 * S * (.92 + R() * .12); b.held = false; b.s = 1; b.x = p[0]; b.z = p[1]; b.vx = Math.sin(an) * v; b.vz = Math.cos(an) * v; K_.hits = 0; K_.move = true; ph = 'roll'; still = 0; ev2('flick' + Y.sh); };
    Y.tick = (rd, full) => {
      const ks = o.get(), st = K.st; if (!ks[0] || !ks[1] || !(rd > 0)) return; const old = !ks[0].userData.mv || !ks[1].userData.mv; if (!K_ || K_.im.parent !== st.scene) { K_ = Y.R = rack(st, o.c, ks[0].scale.x / (ks[0].userData.s0 ? ks[0].scale.x / ks[0].userData.s0 : 1)); K_.draw(); } if (old) { Y.f = Y.f || yard0(o); Y.f.tick(rd, full); return; } const M = K_.M, sh = K_.shot;   // the new files did not come: the old game, marbles lie still
      for (let i = Y.q.length - 1; i >= 0; i--) { const e = Y.q[i]; e.t -= rd; if (e.t <= 0) { Y.q.splice(i, 1); e.f(); } }
      ks.forEach((a, i) => { Y.cd[i] = Math.max(0, Y.cd[i] - rd); const u = a.userData, ac = u.act, t = ac ? ac.time : 0; if (u.actName === 'Squat_Flick' && u._ya === ac && u._yt < .55 && t >= .55) { Y.sh = full ? Y.sh : i; shoot(a); } u._ya = ac; u._yt = t; });
      /* the marble between the fingers while he aims */
      const s = ks[Y.sh], w = ks[1 - Y.sh]; if (ph === 'aim') { const on = /^Squat_(Aim|Flick)$/.test(nm(s)) && (nm(s) === 'Squat_Flick' || s.userData.act.time > .3); if (on && !sh.held) { sh.held = true; sh.s = 0; sh.vx = sh.vz = 0; } if (sh.held) { const p = hand(s, .300); sh.x = p[0]; sh.z = p[1]; sh.y = s.position.y + .0205 * s.scale.x; } } sh.s = clamp(sh.s + (sh.gone ? -rd * 4 : sh.held ? rd * 5 : 0), 0, 1);
      if (K_.move) K_.roll(Math.min(rd, .1)); M.forEach((m, i) => { if (m.toss) { const q = m.toss; q.t += rd; const u = clamp(q.t / .42, 0, 1); if (q.t > 0) { m.s = 1; m.x = q.x + (m.hx - q.x) * u; m.z = q.z + (m.hz - q.z) * u; m.y = q.y * (1 - u) + (gy(st, m.hx, m.hz) + K_.r) * u + Math.sin(Math.PI * u) * .16; } if (u >= 1) { m.toss = null; } } if (i < K_.n - 1 && !m.out && Math.hypot(m.x - o.c[0], m.z - o.c[1]) > 1.27) m.out = true; });
      if (ph === 'roll') { still = K_.move ? 0 : still + rd; if (still > .30) { ph = 'react'; const won = M.some((m, i) => i < K_.n - 1 && m.out && !m.seen), touch = K_.hits > 0; M.forEach(m => { if (m.out) m.seen = true; }); ev2((won ? 'hit' : 'miss') + Y.sh); if (stand(w) && Y.cd[1 - Y.sh] <= 0) { Y.cd[1 - Y.sh] = 4; if (won) { const big = !has(w, 'Clap') || Y.lc !== 'Cheer' && R() < .4; Y.lc = big ? 'Cheer' : 'Clap'; K.once(w, Y.lc, nm(w)); } else { const q = R(); Y.sc = (Y.sc || 0) + 1; if (q < .45) K.once(w, has(w, 'Nod') ? 'Nod' : 'Pose', nm(w)); else if (q < .60 && touch) K.once(w, 'Pose', nm(w)); else if (q < .74 && Y.sc > 4) { Y.sc = 0; K.once(w, 'Scratch_Head', nm(w)); } } } sh.gone = true; Y.wait = (won ? 2.6 : 1.3) + R() * 1.6; Y.q.push({ t: .6, f: () => { ph = 'aim'; sh.gone = false; sh.held = false; tg = null; } }); } }
      K_.draw(); if (!full) return;
      /* where they look with the whole body: at the marble they aim at, the friend at the middle */
      const mvS = s.userData.mv, face = (a, x, z, lim) => { const m = a.userData.mv, to = Math.atan2(x - a.position.x, z - a.position.z); if (m.face == null && Math.abs(wrap(to - a.rotation.y)) > lim) MV.face(a, to); };
      if (ph === 'aim' && /^Squat_Aim$/.test(nm(s)) && s.userData.act.time > .5) { if (!tg || tg.out) tg = pick(s); if (tg) { const to = Math.atan2(tg.x - s.position.x, tg.z - s.position.z), dr = wrap(to - s.rotation.y), q = dr * Math.min(1, rd * 2); s.rotation.y += clamp(q, -.35 * rd, .35 * rd); } } else if (stand(s) && !Y.down) face(s, o.c[0], o.c[1], .5);
      Y.wait -= rd; if (Y.wait > 0 || ph === 'roll') return;
      const left = M.filter((m, i) => i < K_.n - 1 && !m.out).length;
      if (Y.n < 2 + (Y.sh ? 1 : 0) && left) { if (nm(s) !== 'Squat_Aim') { if (stand(s)) { face(s, o.c[0], o.c[1], .12); if (mvS.face == null && !crowd1(s, st)) K.once(s, 'Squat_Down', 'Squat_Aim'); } Y.wait = 1; return; } if (ph !== 'aim' || !sh.held) { Y.wait = .3; return; } K.once(s, 'Squat_Flick', 'Squat_Aim', .15); Y.n++; Y.wait = 1.2; return; }
      if (!stand(w)) { Y.wait = .5; return; }
      if (/^Squat_/.test(nm(s))) K.once(s, 'Squat_Up', 'Idle'); ev2('swap' + Y.sh); const W = w; sh.gone = true; face(W, o.c[0], o.c[1], .10); Y.q.push({ t: 1.5, f: () => { if (stand(W) && !crowd1(W, st)) K.once(W, 'Squat_Down', 'Squat_Aim', .35); } }); Y.q.push({ t: 3.5, f: () => { sh.gone = false; sh.held = false; let j = 0; M.forEach((m, i) => { if (i >= K_.n - 1) return; m.seen = false; m.out = false; m.vx = m.vz = 0; if (Math.hypot(m.x - m.hx, m.z - m.hz) < .06) return; const p = hand(W, .30); m.toss = { t: -.13 * j++, x: p[0], z: p[1], y: W.position.y + .20 * W.scale.x }; }); } });
      Y.sh = 1 - Y.sh; Y.n = 0; tg = null; ph = 'aim'; Y.wait = 5.6 + R() * 1.5;
    }; return Y;
  };

  /* ---------- the child never stands in an animal: pushed out of the drawn body (a capsule along its length), a little to the side as well, so that he slides round it; never into a prop ---------- */
  /* the shape of an animal on the ground: one capsule along the body, broader when it lies or sits; the buffalo has a second one across, for the horns.  [x, z, half length x, half length z, radius] */
  const CP = Array.from({ length: 3 }, () => [0, 0, 0, 0, 0]); const cv_ = new V(), cq_ = new Q();
  function caps(A, v) {
    const R = A.root, q = R.position, M = A.M.size, s = A.s, y = R.rotation.y, fx = Math.sin(y), fz = Math.cos(y), low = /^(sit|sleep|lie)/.test(A.clip || '') || v && v.pose === 'lie', big = A.kind === 'buffalo'; let r = Math.min(M[0], M[2]) * s * (big ? .31 : .54), n = 1; if (low && M[2] * s > .4) r = Math.max(r, M[2] * s * .34);
    const h = Math.max(0, M[2] * s * .53 - r), c = CP[0]; c[0] = q.x; c[1] = q.z; c[2] = fx * h; c[3] = fz * h; c[4] = r; if (big) {                                                                      // horns and muzzle where the head really is (he turns it to the child)
      const e = CP[1], f = CP[2], b = A.bones && A.bones.head; let X_ = q.x + fx * M[2] * s * .40, Z_ = q.z + fz * M[2] * s * .40, ax = fz, az = -fx; if (b) { b.getWorldPosition(cv_); X_ = cv_.x; Z_ = cv_.z; b.getWorldQuaternion(cq_); cv_.set(1, 0, 0).applyQuaternion(cq_); const l = Math.hypot(cv_.x, cv_.z); if (l > .3) { ax = cv_.x / l; az = cv_.z / l; } }
      const w = M[0] * s * .5 - .10 * s; e[0] = X_ + az * .10 * s; e[1] = Z_ - ax * .10 * s; e[2] = ax * w; e[3] = az * w; e[4] = .20 * s; f[0] = X_ - az * .20 * s; f[1] = Z_ + ax * .20 * s; f[2] = -az * .22 * s; f[3] = ax * .22 * s; f[4] = .16 * s; n = 3;
    } return n;
  }
  const rest_ = (A, v) => !(v ? v.walk : /^(walk|run|step|turn|startle)/.test(A.clip || ''));
  function each(S, f) { const n = S.V.length; for (let i = 0; i < n + S.Z.length; i++) { const v = i < n ? S.V[i] : null, A = v ? v.A : S.Z[i - n]; if (A.root.visible && !A.fl) f(A, v); } }
  /* CHILD SAFETY: how much room a person needs.  Limits of the lead, 24 Dec: 1.0 to somebody who squats, sits or bends (measured from the middle AND from the head), .7 to somebody who stands (grown-ups .8), the whole reach of a tool plus .3.
     [x, z, half x, half z, radius]; the player's own .24 comes on top */
  const PB = Array.from({ length: 5 }, () => [0, 0, 0, 0, 0]), hd_ = new V(), t1_ = new V(), t2_ = new V(), tm_ = new T.Matrix4();
  /* the two ends of a tool and how thick it is, from its mesh (once) */
  function ends(g) { if (g._mvE) return g._mvE; g.computeBoundingBox(); const b = g.boundingBox, c = b.getCenter(new V()), h = b.getSize(new V()).multiplyScalar(.5), k = h.x >= h.y && h.x >= h.z ? 'x' : h.y >= h.z ? 'y' : 'z', o = ['x', 'y', 'z'].filter(q => q !== k), a = c.clone(), e = c.clone(); a[k] -= h[k]; e[k] += h[k]; return (g._mvE = [a, e, Math.max(h[o[0]], h[o[1]])]); }
  function body(m) {
    const s = m.s, P = s.position, y = s.rotation.y, n = m.u.actName || '', own = m.p.v && m.p.v.n || '', fx = Math.sin(y), fz = Math.cos(y), S = s.scale.x, B0 = PB[0]; let k = 1, low = /^(Squat_|Pluck|Plant)/.test(n), hx = fx * .42 * S, hz = fz * .42 * S; B0[0] = P.x; B0[1] = P.z; B0[2] = B0[3] = 0; B0[4] = /^(Cheer|Wave|Beckon|Throw|Pose)$/.test(n) ? .70 : m.kid ? .53 : .58; if (m.rc) B0[4] = Math.max(B0[4], Math.min(.90, m.rc + .20));
    if (m.p.id === 'pho' && m.p.prop && m.p.prop.some(q => q.m && q.m.visible)) B0[4] = 1.48;      // the hoe in his hand sticks out 1.2 and goes round with him when he turns
    if (m.B.head && !m.p.mvOut) { m.B.head.getWorldPosition(hd_); if (hd_.y - P.y < .90 * m.hh * S) low = true; const l = Math.hypot(hd_.x - P.x, hd_.z - P.z); if (l < 1.1 && !(n === 'Squat_Down' && l < .42 * S)) { hx = hd_.x - P.x; hz = hd_.z - P.z; } if (low && m.hd && MV.n - m.hd[2] < 3 && Math.hypot(m.hd[0], m.hd[1]) > Math.hypot(hx, hz) - .10) { hx = m.hd[0]; hz = m.hd[1]; } if (/^Squat_/.test(n)) { const f = hx * fx + hz * fz, g = .50 * S; if (f < g) { hx += fx * (g - f); hz += fz * (g - f); } } }
    if (low) { B0[0] += hx / 2; B0[1] += hz / 2; B0[2] = hx / 2; B0[3] = hz / 2; B0[4] = .88; }
    if (n === 'Hoe' || m.tw === 'Hoe' && m.ht > 0) { const c = PB[k++]; c[0] = P.x + fx * .66; c[1] = P.z + fz * .66; c[2] = fx * .52; c[3] = fz * .52; c[4] = 1.00; }      // measured: the blade comes down 1.88 in front, .73 to the side
    else if (n === 'Sweep' || own === 'Sweep' || m.tw === 'Sweep' && m.ht > 0) { const c = PB[k++]; c[0] = P.x + fx * .5 - fz * .16; c[1] = P.z + fz * .5 + fx * .16; c[2] = c[3] = 0; c[4] = 1.10; }      // broom: 1.19 in front, .87 to her left
    if (m.p.prop) for (const q of m.p.prop) { if (k > 4) break; if (!q.m || !q.m.visible || !q.m.geometry) continue; const E = ends(q.m.geometry); tm_.multiplyMatrices(m.B.root.matrixWorld, q.m.matrix); t1_.copy(E[0]).applyMatrix4(tm_); t2_.copy(E[1]).applyMatrix4(tm_); if (Math.hypot(t1_.x - P.x, t1_.z - P.z) > 3) continue; const c = PB[k++]; c[0] = (t1_.x + t2_.x) / 2; c[1] = (t1_.z + t2_.z) / 2; c[2] = (t2_.x - t1_.x) / 2; c[3] = (t2_.z - t1_.z) / 2; c[4] = E[2] * S + .44; }      // what he holds, also at rest: .3 from the tool to the child's skin
    return k;
  }
  /* a tapped way goes round people and round the bigger animals that stand or lie there */
  function berth(st, a) {
    const S = st._anm, C = []; for (const m of MV.live) { const s = m.s; if (s === a.o || m.p.st !== st || !s.parent || !s.visible || LOCO.test(m.u.actName || '')) continue; const n = body(m); for (let i = 0; i < n; i++) { const b = PB[i], R = b[4] + .36; for (const u of b[2] || b[3] ? [-1, 0, 1] : [0]) C.push([b[0] + b[2] * u, b[1] + b[3] * u, R]); } }
    if (S && S.ready) each(S, (A, v) => { if (A.M.size[2] * A.s < .5 || /^(chick|hen|rooster)$/.test(A.kind) || !rest_(A, v)) return; const n = caps(A, v); for (let i = 0; i < n; i++) { const c = CP[i], l = Math.hypot(c[2], c[3]), k = Math.ceil(l / Math.max(.18, c[4])), R = c[4] + .76; for (let j = -k; j <= k; j++) { const u = k ? j / k : 0; C.push([c[0] + c[2] * u, c[1] + c[3] * u, R]); } } }); return C;
  }
  const ways = N => { if (!N || N._mvgo || !N.go) return; N._mvgo = 1; const g0 = N.go; N.go = function (a, x, z, quiet, dyn) {
    if (!MV.on || !a || a.key !== 'player' || !N.st || !a.o) return g0.apply(this, arguments); const C = berth(N.st, a), P = a.o.position; if (!C.length) return g0.apply(this, arguments);
    /* a tap on somebody or right beside: he stops where the room of that person ends */
    let X_ = x, Z_ = z; for (let it = 0; it < 4; it++) { let w = null, o = 0; for (const c of C) { const e = c[2] - Math.hypot(X_ - c[0], Z_ - c[1]); if (e > o + .001) { o = e; w = c; } } if (!w) break; let ux = X_ - w[0], uz = Z_ - w[1], l = Math.hypot(ux, uz); if (l < .15) { ux = P.x - w[0]; uz = P.z - w[1]; l = Math.hypot(ux, uz) || 1; } X_ = w[0] + ux / l * (w[2] + .03); Z_ = w[1] + uz / l * (w[2] + .03); }
    if (!(N.free && N.free(X_, Z_, .2))) { X_ = x; Z_ = z; } const D = (dyn || []).slice(); for (const c of C) { const R = Math.min(c[2], Math.hypot(P.x - c[0], P.z - c[1]) - .04, Math.hypot(X_ - c[0], Z_ - c[1]) - .01); if (R > .3) D.push([c[0], c[1], R]); }      // he may stand closer already: then not nearer than now
    const g = g0.call(this, a, X_, Z_, true, D), e = g ? Math.hypot(g.x - X_, g.z - Z_) : 1e9; if (g && e < .5) return g; const h = g0.call(this, a, X_, Z_, quiet, dyn); if (g && h && e <= Math.hypot(h.x - X_, h.z - Z_) + .6) return g0.call(this, a, X_, Z_, true, D) || h; return h; }; };
  function solid(st, p, d) {
    const S = st._anm, P = p && p.position, N = st.nav || G.SC[st.name] && G.SC[st.name].nav, mv = p && p.userData.mv, go = mv && (mv.v0 > .1 || mv.px != null && Math.hypot(mv.px - P.x, mv.pz - P.z) > .003); if (!p) return; ways(N); const fr = (x, z) => !N || !N.free || N.free(x, z, .205);
    if (!mv) return; const mg = go ? .29 : .24, mb = go ? .69 : .61, ml = go ? .40 : .36; let hit = null, who_ = null, left = 0; const X0 = P.x, Z0 = P.z, kept = mv.kx != null && Math.hypot(mv.kx - X0, mv.kz - Z0) < .6, stay = () => { if (kept) { P.x = mv.kx; P.z = mv.kz; } };
    for (let it = 0; it < 7; it++) {
      let o = 0, nx = 0, nz = 0, K_ = null, V_ = null; const test = (cx, cz, hx, hz, w0, A, v) => { const L2 = hx * hx + hz * hz, dx = P.x - cx, dz = P.z - cz, u = L2 ? clamp((dx * hx + dz * hz) / L2, -1, 1) : 0, ex = dx - hx * u, ez = dz - hz * u, D = Math.hypot(ex, ez), w = w0 - D; if (w > o + 1e-4) { o = w; K_ = A; V_ = v; if (D > .001) { nx = ex / D; nz = ez / D; } else { const l = Math.sqrt(L2) || 1; nx = hz / l || 1; nz = -hx / l; } } };
      if (S && S.ready) each(S, (A, v) => { const q = A.root.position; if (Math.abs(P.x - q.x) + Math.abs(P.z - q.z) > 1.7 + A.M.size[2] * A.s || Math.abs(q.y - P.y) > .55) return; const n = caps(A, v); for (let i = 0; i < n; i++) { const c = CP[i]; test(c[0], c[1], c[2], c[3], c[4] + (A.M.size[2] * A.s > .75 ? mb : ml), A, v); } });
      for (const m of MV.live) { const s = m.s; if (s === p || m.p.st !== st || !s.parent || !s.visible || Math.abs(s.position.y - P.y) > .6 || Math.abs(s.position.x - P.x) + Math.abs(s.position.z - P.z) > 3.6) continue; const n = body(m); for (let i = 0; i < n; i++) { const b = PB[i]; test(b[0], b[1], b[2], b[3], b[4] + mg, m, null); } }
      if (!K_) { left = 0; break; } hit = K_; left = o;
      /* hens and chicks run out of his way (before, three chicks could hold him); only one that cannot get away stops him */
      if (K_.root && (/^(chick|hen|rooster|pigeon|sparrow|myna)$/.test(K_.kind) || go && K_.kind === 'dog' && V_ && V_.pose === 'stand') && S.free) { const q = K_.root.position; let x, z, fr_ = false; for (const w of K_.kind === 'dog' ? [0, .7, -.7, 1.4, -1.4, 2.1, -2.1] : [0, .8, -.8]) { const c = Math.cos(w), e = Math.sin(w), l = o + (w ? .03 : 0); x = q.x - (nx * c - nz * e) * l; z = q.z - (nx * e + nz * c) * l; if (S.free(x, z, .07)) { fr_ = true; break; } } if (fr_) { q.x = x; q.z = z; const w = wrap(Math.atan2(-nx, -nz) - K_.root.rotation.y); K_.root.rotation.y += clamp(w, -9 * d, 9 * d); if (it < 6) continue; left = 0; break; } }
      if (it === 6) break; const an = !!K_.root, m = go || it ? Math.min(o, .25) : Math.min(o, .9 * d), w = p.rotation.y, a = Math.sin(w) * -nz + Math.cos(w) * nx, k = go ? (a >= 0 ? 1 : -1) * m * .7 : 0, tx = -nz, tz = nx; let ok = false;
      for (const [q, t] of [[m, k], [m, 0], [m * .3, k + (k < 0 ? -m : m)], [m * .3, -k - (k < 0 ? -m : m)]]) { const x = P.x + nx * q + tx * t, z = P.z + nz * q + tz * t; if (fr(x, z)) { P.x = x; P.z = z; ok = true; break; } }
      /* no room between it and a wall: a small animal gives way, otherwise he stays where he was and the hub plans his way anew */
      if (!ok) { let gave = false; if (an && !V_ && S.free) { const q = K_.root.position, x = q.x - nx * m, z = q.z - nz * m; if (S.free(x, z, .12)) { q.x = x; q.z = z; gave = true; } } if (!gave) { stay(); who_ = K_; left = 0; break; } }
      if (!go) break;
    }
    if (go && kept && (left > .02 || hit && Math.hypot(P.x - X0, P.z - Z0) > .34)) { stay(); who_ = hit; }                                    // still too near after all tries: he waits, he never squeezes through
    if (hit) { if (!mv.anm && hit.kind) ev('animal', hit.kind); mv.anm = 1; } else mv.anm = 0; { if (hit && !hit.root && go) mv.touch = .3; const q_ = mv.px == null || !go ? 9 : Math.hypot(P.x - mv.px, P.z - mv.pz) / d / p.scale.x, C_ = K.CAM3; mv.block = hit && !hit.root && go && q_ < .45 ? (mv.block || 0) + d : hit && !hit.root && (mv.block || 0) > .12 && q_ < .75 ? mv.block : 0;
      if (mv.block > .12 && C_) { if (C_.R && C_.R.driving && C_.R.p === p) C_.R.as = -3; if (C_.D && C_.D.p === p) C_.D.as = -3; } }      // with the stick: the camera's own rule 'no way = stand' then holds
    if (!who_ && left <= .02) { mv.kx = P.x; mv.kz = P.z; } mv.px = P.x; mv.pz = P.z; MV.held = who_; if (MV.trace) MV.trace.push([+X0.toFixed(2), +Z0.toFixed(2), +P.x.toFixed(2), +P.z.toFixed(2), hit ? hit.kind || hit.p.id : 0, who_ ? 1 : 0, +left.toFixed(2)]);
  }
  /* ---------- the first meeting with an elder: he stops near one, looks at him, nobody has greeted yet -> he greets, whether a pin was tapped or not ---------- */
  function meet(st, p, d) {
    const a = p && p.userData.mv; if (!a || st.name === 'create' || st.name === 'opening' || G.SC.hub && st.name === 'hub' && G.SC.hub.view !== 'walk') return; const F = G.SC.farm; if (st.name === 'farm' && F && F.mgP || G.JV3 && G.JV3.active && G.JV3.active() || G.FQ3 && G.FQ3.active()) return;
    a.stay = a.v0 > .08 || walking(a) || a.face != null || !/^Idle/.test(a.u.actName || '') ? 0 : (a.stay || 0) + d; if (a.stay < .35) return; const now = performance.now(); let b = null, w = 2.9;
    for (const m of MV.live) { if (m.kid || m.p.st !== st || !m.s.parent || !m.s.visible || m.met && now - m.met < 90000) continue; const D = Math.hypot(m.s.position.x - p.position.x, m.s.position.z - p.position.z); if (D < w && Math.abs(wrap(at(p, m.s) - p.rotation.y)) < 1.5) { w = D; b = m; } }
    if (b) { a.stay = -4; MV.greet(p, b.s, { auto: 1 }); }
  }
  /* ---------- right before every picture, with the camera of that picture: people outside it get no bone work and are not drawn (layer), far ones only in the pictures in which they really moved.  Who comes in is worked out in the same picture ---------- */
  const FR = new T.Frustum(), PM = new T.Matrix4(), BS = new T.Sphere();
  function sight(sc, cam) {
    const st = K.st, L = K.PPL && K.PPL.live; if (!L || !st || st.scene !== sc || !cam || !/^(hub|village|farm)$/.test(st.name)) return; cam.updateMatrixWorld(); FR.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); MV.out = 0;
    for (const p of L) {
      const s = p.s; if (p.st !== st || !s.parent || !s.visible) continue; const h = s.userData.h || 1.85, P = s.position, F = s.userData.life; BS.center.set(P.x, P.y + h * .5, P.z); BS.radius = h * .62 + .9; const off = !FR.intersectsSphere(BS), k = p.body && p.body.skeleton;
      if (off !== !!p.mvOut) { p.mvOut = off; s.traverse(o => { if (!o.isMesh && !o.isSprite) return; const u = o.userData; if (off) { if (u.mvL == null) { u.mvL = o.layers.mask; o.layers.mask = 0; } } else if (u.mvL != null) { o.layers.mask = u.mvL; u.mvL = null; } }); s.userData.mvIn = !off; }
      s.userData.mvRest = off || !!(F && F.lod && F.ak) && !s.userData.mvIn; s.userData.mvIn = false; if (off) MV.out++;
      if (!s.userData.mvU) { s.userData.mvU = 1; s.updateMatrixWorld = function (f) { if (!(MV.draw && this.userData.mvRest)) T.Object3D.prototype.updateMatrixWorld.call(this, f); }; } if (k && !k.mvU) { const u0 = k.update; k.mvU = 1; k.update = function () { if (!(MV.draw && s.userData.mvRest)) u0.call(this); }; }
    }
  }
  const picture = () => { const q = K.Q; if (!q || !q.render || q.mvSight) return; q.mvSight = 1; const r0 = q.render; q.render = function (sc, cam) { try { sight(sc, cam); } catch (e) { if (!MV.sErr) { MV.sErr = 1; console.error('motion sight', e); } } MV.draw = 1; try { return r0.apply(this, arguments); } finally { MV.draw = 0; } }; };
  /* ---------- every frame, after the scene has moved everybody ---------- */
  MV.frame = d => {
    const st = K.st; if (!MV.on || !st || !st.scene || !(d > 1e-5)) return; const t0 = performance.now(), low = !!(K.Q && K.Q.tier && K.Q.tier() === 'low'); hook(); picture(); if (MV.way && MV.way.st !== st) MV.wayEnd(MV.way, 'left');
    for (let i = MV.tm.length - 1; i >= 0; i--) { const q = MV.tm[i]; if ((q.t -= d) <= 0) { MV.tm.splice(i, 1); if (q.s.parent) q.f(); } } if (st.name !== 'create') passing(st, d);
    const pl = player(st); for (let i = 0; i < MV.live.length; i++) { const m = MV.live[i], s = m.s; if (m.p.st !== st || !s.parent) continue; attend(m, st, pl, d); if (m.go) going(m, d); turn(m, d); }
    if (st.name !== 'create') { solid(st, pl, d); meet(st, pl, d); }                                                                   // after everybody has moved
    for (let i = 0; i < MV.live.length; i++) { const m = MV.live[i], s = m.s; if (m.p.st !== st || !s.parent) continue; if (m.home != null && m.back != null && m.face == null) { const w = player(st); if (!w || Math.hypot(w.position.x - s.position.x, w.position.z - s.position.z) > 4.2) { m.back -= d * 4; if (m.back <= 0 && /^Idle/.test(m.u.actName || '')) { MV.face(s, m.home); m.back = null; m.home = null; } } }
      const F = m.u.life; if (!s.visible || F && F.lod) { m.x = s.position.x; m.z = s.position.z; m.ry = s.rotation.y; if (flat(st) && st.name !== 'hub' && Math.abs(s.position.y) < .5) s.position.y = gy(st, s.position.x, s.position.z); if (m.on && F && F.lod) undo(m); continue; } try { if (m.farmJob || m.fj) field(m, st); person(m, d, low); if (s !== pl && m.B.head && /^(Squat_|Pluck|Plant)/.test(m.u.actName || '')) { m.B.head.getWorldPosition(hd_); m.hd = m.hd || [0, 0, 0]; m.hd[0] = hd_.x - s.position.x; m.hd[1] = hd_.z - s.position.z; m.hd[2] = MV.n; } if (m.farmJob) tools(m, d); } catch (e) { if (!m.err) { m.err = 1; ev('err', m.p.id, String(e && e.message || e)); console.error('motion', m.p.id, e); } } }
    if (MV.items.length) items(st, d); MV.ms += performance.now() - t0; MV.n++;
  };
  const f0 = G.frame; G.frame = (d, rd) => { f0(d, rd); MV.frame(d); };
  const char0 = K.char; K.char = (n, o) => char0(n, o).then(s => { try { if (s) add(s); } catch (e) { console.warn('motion', n, e); } return s; }); const drop0 = K.dropChar; K.dropChar = (s, st) => { MV.live = MV.live.filter(m => m.s !== s); return drop0(s, st); };
  MV.stat = () => ({ on: MV.on, ms: MV.n ? +(MV.ms / MV.n).toFixed(3) : 0, live: MV.live.filter(m => m.s.parent).map(m => ({ id: m.p.id, st: m.p.st && m.p.st.name, o: m.F.map(f => [+f.ox.toFixed(3), +f.oz.toFixed(3), +f.psi.toFixed(2), f.lock ? 1 : 0]), drop: +m.drop.toFixed(3) })) });
})();
