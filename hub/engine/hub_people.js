/* PEOPLE (team sculpt, 23 Dec 2026): the new kids, grandma and grown-ups in the hub, town, village, farm, opening and the character page of the hub.
   Loaded after engine/world.js and BEFORE engine/life.js (life.js and wear.js wrap what is defined here).
   - G.L.charUrl('kla') gives people/kla_hi.glb instead of chars/kla_merged.glb; everything else of the loader, K.char, K.play and the scenes stays as it is. The joints in the new files carry the old names.
   - A new file that does not come, or is broken: the old character is used, for good in this session (K.PPL.dead).      Off: ?people=0 or localStorage 'hub.people' = '0'
   - The phone's data saver does not switch the new people off (lead, 23 Dec): their files are smaller than the old ones. Only the scenery (hub_env.js) goes back to today's look then.
   - life.js goes on doing steps, breathing, looking around and greeting. Taken from it here: the stoop of grandma (her own back is already bent) and the blink shader (the new faces have real eyelids; its timing is used).
   - The player wears his bought things: module OUTFITS (people/outfits/), data from K.WEAR.want(): same cache, server answer and events as before.
   Tests read K.PPL.stat() and K.PPL.log. */
(function () {
  'use strict';
  const T = THREE, K = window.K, G = window.G, C = window.H1_CFG || {}; if (!K || !G || !G.L || K.PPL) return;
  const L = G.L, WHO = { kla: 'kla', keng: 'keng', fang: 'fang', oi: 'oi', fit1_yai: 'yai', mae: 'mae', pho: 'pho', lung: 'lung', pa: 'pa', na: 'na' }, KID = { kla: 1, keng: 1, fang: 1, oi: 1 };
  let off = /[?&]people=0/.test(location.search); try { off = off || localStorage.getItem('hub.people') === '0'; } catch (e) { }
  const P = K.PPL = { on: !off, base: C.people || 'people/e25da7fc/', fits: C.outfits || 'people/outfits_094c502d/', dead: {}, lod: {}, live: [], log: [] };
  const ev = (...a) => { P.log.push(a); if (P.log.length > 60) P.log.shift(); };
  P.id = n => P.on && !P.dead[n] && Object.prototype.hasOwnProperty.call(WHO, n) ? WHO[n] : '';
  /* detail: the player hi (weak phones lo), all others npc = the light model in one mesh, one draw call as today. has()/got()/want() always mean the file that is chosen for the name at that moment. */
  const tier = () => { try { const q = MGB_RES.quality(); return q === 'auto' ? MGB_RES.autoTier() : q; } catch (e) { return 'mid'; } };
  const lod = n => P.lod[n] || (P.lod[n] = KID[n] && n === G.player ? (tier() === 'low' ? 'lo' : 'hi') : 'npc');
  const url0 = L.charUrl; L.charUrl = n => { const id = P.id(n); return id ? P.base + id + '_' + lod(n) + '.glb' : url0(n); };
  P.fail = (n, e) => { if (P.dead[n]) return; P.dead[n] = 1; ev('fail', n, String(e && e.message || e)); console.warn('people: ' + n + ' uses the old model', e && e.message || e); };
  const glb0 = L.glb; L.glb = (n, pr) => { if (!P.id(n)) return glb0(n, pr); return glb0(n, pr).then(b => { const v = new Uint8Array(b, 0, 4); if (v[0] !== 0x67 || v[1] !== 0x6c || v[2] !== 0x54 || v[3] !== 0x46) throw new Error('not a glb'); return b; }).catch(e => { P.fail(n, e); return glb0(n, pr); }); };

  const want0 = L.want; L.want = (n, pr) => { if (!P.id(n)) return want0(n, pr); L.wantUrl(L.charUrl(n), pr == null ? 2 : pr).catch(e => { P.fail(n, e); want0(n, pr); }); };          // fetched ahead: has(n) must become true for the old file too

  /* ---------- faces in the shade ----------
     The hub's tone mapping (Khronos Neutral) takes a fixed amount off dark colours, so skin in the shade of a roof or away from a lamp went almost black. The people's own material keeps a soft lower limit of light:
     what gets more light than that stays as it is, what gets less comes up towards it. Only the amount of light changes, never its colour (no hue shift, no glow); a little of the limit falls away to the sides, so that the
     faces keep their form; dark skin gets a little more than light skin (tone, toneN: 0 = the same light for all, 1 = all equally bright), the four tones keep their order and their distance; cloth and hair (everything that is not of a skin colour: red over green over blue) get about half of it, so that they do not shine at night. Limits per light mood, seen on the screen (the exposure of the scene is taken out).
     And a soft upper limit: a white shirt in the sun stays below the brightness at which the scene's bloom begins (2.0 by day, 0.9 at night), so it does not glow. Off: ?pfill=0 */
  P.fill = { on: !/[?&]pfill=0/.test(location.search), day: .66, eve: .60, night: .345, room: .28, tone: .68, toneN: .65 };
  const LU = new Map(), GL = `{ vec3 pA = max(diffuseColor.rgb, vec3(1e-4)); float pL = dot(pA, vec3(.2126, .7152, .0722)); float pE = dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3(.2126, .7152, .0722)) / pL;
   float pS = (1. - smoothstep(.72, .9, pA.g / pA.r)) * (1. - smoothstep(.9, 1.02, pA.b / pA.g)), pF = uPplF.x * mix(.55, 1., pS) * (.72 + .28 * max(0., dot(normal, normalize(vViewPosition)))) * clamp(pow(.286 / max(pL, .03), uPplF.z), .62, mix(1., 2.4, pS)) * min(1., .45 / pL), pN = pow(pE * pE * pE + pF * pF * pF, .33333), pO = pN * pL / uPplF.y; pO *= pO; pO *= pO; pN *= pow(1. + pO * pO, -.125); float pG = min(pN / max(pE, .001), 40.); reflectedLight.directDiffuse *= pG; reflectedLight.indirectDiffuse *= pG; }
`;
  /* ---------- the look of the marble yards ----------
     The hub's tone mapping (Khronos Neutral) keeps colours as strong as they are: lit skin turned orange, black hair brown. The marble page shows the same pictures through ACES with a little less colour. So the people's material works out that look (pplT: light -> ACES -> colour .9)
     and goes backwards through Neutral (pplN), and the hub's own last step gives exactly the marble look. Only people; the scenery keeps its colours. day/eve/night/room = exposure of the marble page for this mood, fitted to the yards (artdir/hub_skin).
     skin (24 Dec 20:00): ACES alone pushes skin that is bright in the shade towards pink. Skin colours (pplQ: red well over green over blue; not hair, not white cloth) get green and blue factors for shade and for light and keep part of their own hue in the shade: golden brown. [green, blue in the shade, green, blue in the light, own hue]. cap: stays under the scene's bloom. Off: ?pgrade=0 */
  P.grade = { on: !/[?&]pgrade=0/.test(location.search) && K.TM === T.NeutralToneMapping, day: .82, eve: .78, night: 1.02, room: .78, sat: .9, skin: { day: [1.13, .72, .88, .76, .75], eve: [1.13, .72, .88, .76, .70], night: [1.05, .84, 1.0, .88, .55], room: [1.13, .72, .88, .76, .70] } };
  const GT = `uniform vec4 uPplG; uniform vec4 uPplS; uniform float uPplH;
vec3 pplN( vec3 t ) { float n = min( max( t.r, max( t.g, t.b ) ), .95 ); t = min( t, vec3( n ) ); if ( n > .76 ) { float p = .0576 / ( 1. - n ) + .52, g = 1. - 1. / ( .15 * ( p - n ) + 1. ); t = max( ( t - n * g ) / ( 1. - g ), vec3( 0. ) ) * ( p / n ); } float m = min( t.r, min( t.g, t.b ) ); return t + ( m < .04 ? sqrt( max( m, 0. ) / 6.25 ) - m : .04 ); }
float pplQ( vec3 a ) { return smoothstep( .02, .06, dot( a, vec3( .2126, .7152, .0722 ) ) ) * ( 1. - smoothstep( .46, .66, a.g / max( a.r, 1e-4 ) ) ) * ( 1. - smoothstep( .72, .92, a.b / max( a.g, 1e-4 ) ) ); }
vec3 pplT( vec3 c, float q ) { const vec3 W = vec3( .2126, .7152, .0722 ); c = max( c, vec3( 0. ) ) * uPplG.y; float l = dot( c, W ), w = smoothstep( .06, .36, l ); c *= mix( vec3( 1. ), mix( vec3( 1., uPplS.xy ), vec3( 1., uPplS.zw ), w ), q ); c *= l / max( dot( c, W ), 1e-6 ); vec3 k = c; c = mat3( .59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777 ) * ( c / .6 ); c = ( c * ( c + .0245786 ) - .000090537 ) / ( c * ( .983729 * c + .432951 ) + .238081 ); c = clamp( mat3( 1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602 ) * c, 0., 1. ); l = dot( c, W ); c = mix( vec3( l ), c, uPplG.z ); c = mix( c, k * ( l / max( dot( k, W ), 1e-6 ) ), uPplH * ( 1. - w ) * q ); c = pplN( c ) / uPplG.x; return c * min( 1., uPplG.w / max( dot( c, W ), 1e-4 ) ); }
`;
  const lum = st => { let u = LU.get(st); if (!u) { u = { value: new T.Vector3(0, 1e6, .7), g: { value: new T.Vector4(1, 0, 1, 1e6) }, s: { value: new T.Vector4(1, 1, 1, 1) }, h: { value: 0 } }; LU.set(st, u); LU.forEach((v, k) => { if (k !== st && !k.scene) LU.delete(k); }); } return u; };
  function mood(st, u) { const f = P.fill, q = P.grade, c = st && st.sun && st.sun.color, m = !st ? 'day' : st.night ? 'night' : st.name === 'openRoom' ? 'room' : c && c.b / Math.max(.01, c.r) < .5 ? 'eve' : 'day'; if (q.on && st) { const k = q.skin[m]; u.s.value.set(k[0], k[1], k[2], k[3]); u.h.value = k[4]; } if (q.on && st) u.g.value.set(Math.max(.2, (st.base && st.base.exp || 1) * (K.EXP || 1)), q[m], q.sat, st.night ? .85 : 1.9); else u.g.value.set(1, 0, 1, 1e6); if (!f.on || !st) return u.value.set(0, 1e6, .7); return u.value.set(f[m] / Math.max(.2, (st.base && st.base.exp || 1) * (K.EXP || 1)), st.night ? .66 : 1.6, st.night ? f.toneN : f.tone); }
  function fill(m, st) { if (!m || m.userData.pfill || !m.isMeshStandardMaterial) return; m.userData.pfill = 1; const u = lum(st), ob = m.onBeforeCompile; mood(st, u); m.onBeforeCompile = function (sh, r) { if (ob) ob.call(this, sh, r); sh.uniforms.uPplF = u; sh.uniforms.uPplG = u.g; sh.uniforms.uPplS = u.s; sh.uniforms.uPplH = u.h; sh.fragmentShader = 'uniform vec3 uPplF;\n' + GT + sh.fragmentShader.replace('vec3 totalDiffuse = ', GL + 'vec3 totalDiffuse = ').replace('#include <opaque_fragment>', 'if ( uPplG.y > 0. ) outgoingLight = pplT( outgoingLight, pplQ( diffuseColor.rgb ) );\n#include <opaque_fragment>'); }; m.needsUpdate = true; }
  P.light = st => mood(st, lum(st));                                                              // after a change of P.fill
  /* ---------- one person ---------- */
  const Q = T.Quaternion, V = T.Vector3, _q = new Q(), _q2 = new Q(), _m = new T.Matrix4(), _m2 = new T.Matrix4(), _p = new V(), _s = new V(), ID = new Q();
  const HELP = [['hip_h_', 'thigh_'], ['knee_h_', 'shin_'], ['elbow_h_', 'forearm_'], ['shoulder_h_', 'upper_arm_']];
  function person(s, id, o, st) {
    const u = s.userData, I = u.people, B = {}, M = [], p = u.ppl = { id, I, B, st, s, play: '', w: {}, eye: 0 }; s.traverse(x => { if (x.isBone && x.userData.n && !B[x.userData.n]) B[x.userData.n] = x; if (x.isSkinnedMesh) M.push(x); });
    p.M = M; p.body = M.find(m => /msh_(body|all)/.test(m.name)); p.face = M.filter(m => m.morphTargetDictionary && Object.keys(m.morphTargetDictionary).length); M.forEach(m => { m.material.userData.life = 1; fill(m.material, st); });      // = "has its own blink"
    /* helper joints (half the turn of the next joint, the twist of the forearm): worked out right before the skin is drawn, after everybody who moves joints */
    const H = []; for (const c of ['L', 'R']) { HELP.forEach(([h, d]) => { if (B[h + c] && B[d + c]) H.push([B[h + c], B[d + c], B[h + c].quaternion.clone(), 0]); }); if (B['forearm_twist_' + c] && B['hand_' + c]) H.push([B['forearm_twist_' + c], B['hand_' + c], B['forearm_twist_' + c].quaternion.clone(), 1]); }
    /* rest turns come from the bind pose, not from the clip that already runs */
    const sk = p.body.skeleton, R = {}; sk.bones.forEach((b, i) => { R[b.uuid] = new Q().setFromRotationMatrix(_m.copy(sk.boneInverses[i]).invert()); }); const rest = b => R[b.parent.uuid] ? R[b.parent.uuid].clone().invert().multiply(R[b.uuid]) : R[b.uuid].clone(); H.forEach(h => { h[2] = rest(h[0]); h[4] = rest(h[1]).invert(); });
    const help = () => { for (let i = 0; i < H.length; i++) { const h = H[i], b = h[0]; if (h[3]) { _q.copy(h[4]).multiply(h[1].quaternion); _q.x = 0; _q.z = 0; if (_q.w < 0) { _q.y = -_q.y; _q.w = -_q.w; } _q.normalize(); b.quaternion.copy(h[2]).multiply(_q2.copy(ID).slerp(_q, .55)); } else b.quaternion.copy(h[2]).slerp(h[1].quaternion, .5); b.updateMatrix(); b.matrixWorld.multiplyMatrices(b.parent.matrixWorld, b.matrix); } };
    new Set(M.map(m => m.skeleton)).forEach(k => { const f = k.update; k.update = function () { help(); f.call(this); }; });
    /* clips that are longer than today's: they play in full, but the scenes that count repeats (K.bout) read the length they know */
    const mx = u.mx, act = mx.clipAction.bind(mx), ex = mx.existingAction.bind(mx); mx.clipAction = (c, r) => act(c && c._real || c, r); mx.existingAction = (c, r) => ex(c && c._real || c, r);
    const stand = (c, q) => { const x = Object.create(c); Object.keys(q).forEach(k => Object.defineProperty(x, k, { value: q[k], enumerable: true })); x._real = c; return x; }; p.stand = stand; Object.keys(I.as || {}).forEach(n => { const i = u.clips.findIndex(c => c.name === n); if (i >= 0) u.clips[i] = stand(u.clips[i], { duration: I.as[n] }); });
    /* life.js: no stoop on top of her own */
    if (id === 'yai') { let F; Object.defineProperty(u, 'life', { configurable: true, enumerable: true, get: () => F, set: v => { F = v; if (v) Object.defineProperty(v, 'wH', { configurable: true, get: () => 0, set() { } }); } }); }
    /* the customers' queue (village_jmg3.js) thins out the first skinned mesh it finds by a grid made for the old single mesh: give it an empty one to find */
    if (o && o.blob === false) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(0), 3)); const d = new T.SkinnedMesh(g, p.body.material); d.visible = false; d.name = 'ppl_guard'; d.frustumCulled = false; d.bind(sk, new T.Matrix4()); s.add(d); s.children.unshift(s.children.pop()); }
    /* every frame: undo own joint changes -> mixer -> skirt, hat, things in the hand -> face, things to hold */
    const up = mx.update.bind(mx); mx.update = d => { back(p); const r = up(d); if (s.parent) after(p, d); return r; };
    P.live = P.live.filter(x => x.s.parent); P.live.push(p); return p;
  }
  /* grandma, while the scene has her stand ('Idle'): she sweeps for a while, rests, and talks when the player comes close. For the scenes and for life.js she stands all the time: actName stays 'Idle', every
     Wave, Beckon or Walk of theirs starts from there and works as before. Off: K.PPL.vary = false */
  P.vary = true;
  const player = st => { const N = st && st.nav, a = N && N.agents && N.agents.find(a => a.key === 'player'); return a && a.o && a.o.parent ? a.o : null; };
  function vary(p, d) {
    const u = p.s.userData, v = p.v || (p.v = { t: 2.5 + Math.random() * 3, n: '', near: false }); if (u.actName !== 'Idle' || !P.vary) { v.n = ''; v.t = Math.min(v.t, 2.5); return; } if (v.n && u.act !== v.a) v.n = '';
    const quiet = K.LIFE && K.LIFE.quiet && K.LIFE.quiet() || p.st.name === 'hub' && G.SC.hub && G.SC.hub.view === 'shot', w = player(p.st), dd = w ? Math.hypot(w.position.x - p.s.position.x, w.position.z - p.s.position.z) : 99, sees = !w || !p.s.userData.mv || Math.abs(Math.atan2(Math.sin(Math.atan2(w.position.x - p.s.position.x, w.position.z - p.s.position.z) - p.s.rotation.y), Math.cos(Math.atan2(w.position.x - p.s.position.x, w.position.z - p.s.position.z) - p.s.rotation.y))) < 1, near = dd < (v.near ? 3.9 : 3.2) && sees; v.t -= d;
    const to = n => { const c = n && u.clips.find(c => c.name === n); v.n = c ? n : ''; if (!c) return; const a = u.mx.clipAction(c); if (u.act === a) return; if (!(u.mv && u.act && K.xf && K.xf(u, a, .5))) { a.reset(); a.setLoop(T.LoopRepeat, Infinity); a.clampWhenFinished = false; a.setEffectiveTimeScale(1); a.setEffectiveWeight(1); a.play(); if (u.act) a.crossFadeFrom(u.act, .5, false); } u.act = v.a = a; };
    if (quiet) { if (v.n) idle(p, v); v.t = 3; return; } if (v.n === 'Sweep' && dd < 2.5 && p.s.userData.mv) { idle(p, v); v.t = 2.5; return; }
    if (near !== v.near) { v.near = near; if (near) { if (v.n === 'Sweep') idle(p, v); v.t = 1.1; } else { if (v.n === 'Talk') idle(p, v); v.t = 4 + Math.random() * 4; } return; }
    if (v.t > 0) return; if (v.n) { idle(p, v); v.t = near ? 2.5 + Math.random() * 3 : 6 + Math.random() * 6; } else { to(near ? 'Talk' : p.s.userData.mv && (p.st.name === 'farm' || dd < 3.9) ? '' : 'Sweep'); v.t = near ? p.I.len.Talk : p.I.len.Sweep * (2 + Math.floor(Math.random() * 2)); }
  }
  function idle(p, v) { const u = p.s.userData, c = u.clips.find(c => c.name === 'Idle'), a = u.mx.clipAction(c); v.n = ''; if (u.act === a) return; if (!(u.mv && u.act && K.xf && K.xf(u, a, .5))) { a.reset(); a.setLoop(T.LoopRepeat, Infinity); a.setEffectiveWeight(1); a.play(); if (u.act) a.crossFadeFrom(u.act, .5, false); } u.act = a; }
  const KEEP = ['thigh_L', 'thigh_R', 'shin_L', 'shin_R', 'foot_L', 'foot_R', 'toe_L', 'toe_R', 'upper_arm_L', 'upper_arm_R', 'forearm_L', 'forearm_R', 'hand_L', 'hand_R'].concat(...['thumb', 'index', 'middle', 'ring', 'pinky'].map(f => [1, 2, 3].map(i => f + i + '_R')));
  /* the mixer writes a joint only when its value changes: what tick() changed has to be put back first, else it would add up */
  function back(p) { if (p.held) { p.held = false; p.keep.forEach(k => k[0].quaternion.copy(k[1])); } }
  function after(p, d) {
    const u = p.s.userData, n = u.actName || '';
    if (p.fit && p.fit.key && p.fit.plan) { const f = p.fit.plan; if (f.hat || f.grip || f.L.length) { p.keep = p.keep || KEEP.map(b => [p.B[b], new Q()]).filter(k => k[0]); p.keep.forEach(k => k[1].copy(k[0].quaternion)); p.held = true; p.fit.tick(); } hands(p, n, d); }
    if ((p.lt = (p.lt || 0) - d) < 0) { p.lt = 1; mood(p.st, lum(p.st)); } if (p.id === 'yai') vary(p, d); face(p, u, n, d); if (p.prop) props(p, p.v && p.v.n && u.actName === 'Idle' ? p.v.n : u.actName || n, d); if (p.job) job(p, d); if (p.st && p.st.name === 'create' && KID[p.id]) { const c = G.SC.create && G.SC.create.s, k = c && c.k; if (k !== p.ck) { p.ck = k; P.dress(p.s); } }          // the skin colour that is tapped on the character page shows on the kid
  }
  /* ---------- face: smile, laugh, surprise ... from the clip that plays; blinking from life.js ---------- */
  const val = (k, t) => { let i = 0; const n = k.length; if (t <= k[0][0]) return k[0][1]; if (t >= k[n - 1][0]) return k[n - 1][1]; while (k[i + 1][0] <= t) i++; return k[i][1] + (k[i + 1][1] - k[i][1]) * (t - k[i][0]) / (k[i + 1][0] - k[i][0]); };
  const off_ = (tr, a) => ['focus', 'sad', 'surprise'].reduce((m, x) => m + (tr && tr[x] ? val(tr[x], a.time) : 0), 0);                    // friendly by nature, except while aiming, sad or surprised
  function face(p, u, n, d) {
    const F = u.life, a = u.act, c = a && a.getClip(), tr = c && p.I.face[c.name === 'Run~life' ? 'Run' : c.name], k = Math.min(1, d * 9); for (const m of p.face) {
      const D = m.morphTargetDictionary, w = m.morphTargetInfluences; for (const x in D) { let v; if (x === 'blink') v = F ? F.U.value : tr && tr.blink ? val(tr.blink, a.time) : 0; else { let g = tr && tr[x] ? val(tr[x], a.time) : 0; if (x === 'smile') g = Math.max(g, .34 * (1 - Math.min(1, off_(tr, a)))); v = w[D[x]] + (g - w[D[x]]) * k; if (v < .002) v = 0; } w[D[x]] = v; }
    }
  }
  /* ---------- things people hold (pho: hoe, lung: bell, mae: fan). They hang below the joint Root, so the collision grid does not see them ---------- */
  let kit = null; const getKit = () => kit || (kit = L.buf(P.base + 'props.glb').then(b => new Promise((ok, no) => new T.GLTFLoader().parse(b, '', ok, no))).then(g => { const r = {}; g.scene.traverse(m => { if (m.isMesh) { r[m.name] = m; m.material.envMapIntensity = .6; } }); return r; }).catch(e => { kit = null; throw e; }));
  const m4 = (t, q, s) => new T.Matrix4().compose(new V(...t), new Q(...q), new V(s || 1, s || 1, s || 1));
  function hold(p) { const w = p.I.props; if (!w) return; getKit().then(r => { if (!p.s.parent) return; p.prop = w.filter(x => r[x.name]).map(x => { const m = new T.Mesh(r[x.name].geometry.clone(), r[x.name].material.clone()); m.name = 'ppl_' + x.name; m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.receiveShadow = true; m.material.envMapIntensity = .6; fill(m.material, p.st); p.B.root.add(m); return { m, x, on: 0, at: null, A: x.at.map(a => ({ re: new RegExp('^(' + a.clips + ')$'), b: a.bone ? p.B[a.bone] : null, m: m4(a.pos, a.quat), scene: a.scene })) }; }); }).catch(e => ev('props', p.id, String(e && e.message || e))); }
  function props(p, n, d) {
    const R = p.B.root; let up = false; for (const q of p.prop) {
      let a = p.fan && q.x.name === 'fan' && !/^(Put|Fetch)$/.test(n) ? q.A[0] : q.A.find(a => a.re.test(n) && (!a.scene || (p.st && p.st.name === a.scene))), on = !!a; if (q.x.name === 'fan') fanSeen(p); q.on = Math.max(0, Math.min(1, q.on + (on ? d : -d) / .28)); if (on) q.last = a; else a = q.last; q.m.visible = q.on > 0; if (!q.m.visible || !a) { q.at = null; q.from = null; continue; }
      if (!up) { up = true; p.s.updateWorldMatrix(true, false); } if (a.b) a.b.updateWorldMatrix(true, false); R.updateWorldMatrix(true, false); _m.copy(R.matrixWorld).invert(); a.b ? _m.multiply(a.b.matrixWorld).multiply(a.m) : _m.multiply(p.s.matrixWorld).multiply(a.m);
      if (q.at && q.at !== a) { q.from = q.m.matrix.clone(); q.mix = 0; } q.at = a; if (q.from) { q.mix = Math.min(1, q.mix + d / (p.s.userData.mv ? .5 : .3)); const e = q.mix * q.mix * (3 - 2 * q.mix); q.from.decompose(_p, _q, _s); const p2 = new V(), q2 = new Q(), s2 = new V(); _m.decompose(p2, q2, s2); _p.lerp(p2, e); if (p.s.userData.mv && a.b !== undefined && q.x.name === 'hoe') _p.y -= .30 * Math.sin(Math.PI * e); _m.compose(_p, _q.slerp(q2, e), s2); if (q.mix >= 1) q.from = null; } q.m.matrix.copy(_m); if (q.on < 1) q.m.matrix.multiply(_m2.makeScale(q.on, q.on, q.on)); q.m.matrixWorldNeedsUpdate = true;
    }
  }
  function fanSeen(p) { if (p.fan) return; const f = p.B.hand_R.getObjectByName && p.B.hand_R.children.find(x => x.name === 'mk_fan'); if (f) { f.visible = false; p.fan = f; } }      // the market gives mae a fan of its own (village_market.js): hers takes its place
  /* ---------- the player's clothes ---------- */
  let fitP = null; const lib = () => fitP || (fitP = L.script(P.fits + 'outfits.js').then(() => { if (!window.OUTFITS) throw new Error('outfits.js'); OUTFITS.init({ THREE: T, base: P.fits }); return OUTFITS.table(); }).then(() => OUTFITS).catch(e => { fitP = null; throw e; }));
  const TN = { light: 1, tan: 1, deep: 1, dark: 1 }, TONE0 = { kla: 'tan', keng: 'deep', fang: 'light', oi: 'tan' }, want = (n, p) => { if (p && p.st && p.st.name === 'create') { const k = G.SC.create && G.SC.create.s && G.SC.create.s.k; return { o: {}, k: TN[k] && k !== TONE0[n] ? k : null, q: {}, src: 'create' }; } const w = K.WEAR && K.WEAR.want ? K.WEAR.want(n) : { o: {}, k: '' }; const g = K.WEAR && K.WEAR.goldMap ? K.WEAR.goldMap() : {}, q = {}; Object.keys(w.o || {}).forEach(s => { if (g[w.o[s]] === 1) q[w.o[s]] = 1; }); return { o: w.o || {}, k: w.k && w.k !== TONE0[n] ? w.k : null, q, src: w.src }; }, bare = w => !Object.keys(w.o).length && !w.k;
  P.dress = s => {
    const p = s && s.userData && s.userData.ppl, n = s.userData.name; if (!p || !KID[n]) return Promise.resolve(false); const w = want(n, p), sig = JSON.stringify([w.o, w.k, w.q, p.mode || 'hand']); if (sig === p.sig) return p.busy || Promise.resolve(true); if (!p.fit && bare(w)) { p.sig = sig; return Promise.resolve(true); } p.sig = sig; const g0 = p.body.geometry;
    const run = () => lib().then(O => {
      if (!s.parent) return false; const m = p.mode || 'hand'; if (!p.fit) { p.g0 = g0; p.fit = O.wear(s, n, w.o, { lod: P.lod[n] || 'lo', item: m, tone: w.k, gold: w.q, half: tier() === 'low' }); } else { p.fit.eq = w.o; if (JSON.stringify(w.q) !== JSON.stringify(p.gold)) p.fit.gold(w.q); if (p.tone !== w.k) p.fit.tone(w.k); else p.fit.set(w.o); } p.tone = w.k; p.gold = w.q; return p.fit.ready;
    }).then(h => {
      if (!h) return false; if (!s.parent) { p.fit.off(); return false; } if (p.body.geometry !== p.g0) p.g0.dispose(); if (h.error || h.missing.length) { if (p.sig === sig) p.sig = ''; ev('missing', n, h.missing.slice(), h.error && h.error.message); } s.userData.wearSig = sig; ev('dress', n, h.key); return true;
    }).catch(e => { if (p.sig === sig) p.sig = ''; ev('dress-fail', n, String(e && e.message || e)); return false; });
    const q = p.busy = (p.busy || Promise.resolve()).then(run); q.then(() => { if (p.busy === q) p.busy = null; }); return q;                        // one after the other
  };
  const WORK = /^(Plant|Reap|Interact|Throw|Squat_\w+|Pluck|Shoo|JV3_\w+|Wai|Water|Put|Fetch)$/;                    // both hands at work: what he holds goes to the belt or on the back
  function hands(p, n, d) { if (!p.fit.eq || !p.fit.eq.item) return; const w = WORK.test(n) || !!(p.s.userData.mv && p.s.userData.mv.hd); p.rest = w ? 0 : (p.rest || 0) + d; const m = w ? 'carry' : p.rest > 2.5 ? 'hand' : p.mode || 'hand'; if (m !== (p.mode || 'hand') && !p.busy) { p.mode = m; const w0 = want(p.s.userData.name); p.sig = JSON.stringify([w0.o, w0.k, w0.q, m]); const q = p.busy = p.fit.hold(m).ready; q.then(() => { if (p.busy === q) p.busy = null; }); } }
  /* wear.js keeps its events (server answer, other tab, retry ...) and asks here for the new people; its own old pieces are not loaded for them */
  function patch(W) {
    if (!W || W._ppl) return; W._ppl = 1; const k0 = W.kick, l0 = W.load, p0 = W.plan, a0 = W.apply, pr0 = W.prep, is = b => KID[b] && P.id(b); W.kick = b => is(b) ? (bare(want(b)) ? undefined : void lib().catch(() => 0)) : k0(b); W.load = b => is(b) ? (bare(want(b)) ? Promise.resolve(true) : lib().then(() => true, () => false)) : l0(b); if (pr0) W.prep = b => is(b) ? W.load(b) : pr0(b);
    W.plan = b => { if (!is(b)) return p0(b); const w = want(b); return { b, k: w.k || TONE0[b], items: w.o, gold: w.q, geo: Object.keys(w.o).length > 0, tex: !bare(w), src: w.src, need: [], sig: 'ppl|' + JSON.stringify(w.o) + (w.k || '') }; }; W.apply = s => s && s.userData && s.userData.ppl ? (P.dress(s), true) : a0(s);
  }
  const scr0 = L.script; L.script = u => scr0(u).then(x => { if (u === 'engine/wear.js') patch(K.WEAR); return x; });

  /* ---------- K.char: same contract. The new file broken = the old character ---------- */
  const char0 = K.char; K.char = (n, o) => {
    const id = P.id(n), st = K.st; if (!id) return char0(n, o); if (KID[id] && st && (o && o.wear || st.name === 'create')) P.lod[n] = tier() === 'low' ? 'lo' : 'hi';          // the one the camera stays with
    return char0(n, o).then(s => {
      if (!s) { if (!P.dead[n] && st && st.scene) { P.fail(n, 'cannot be read'); const q = K.st; K.st = st; const r = char0(n, o); K.st = q; return r; } return s; } if (!s.userData.people) return s;
      let p; try { p = person(s, id, o, st); hold(p); } catch (e) { console.warn('people', n, e); return s; } if ((n === 'mae' || n === 'lung') && st.name === 'village') market(st); if (!(o && o.wear) || bare(want(n))) return s;
      return Promise.race([P.dress(s), new Promise(r => setTimeout(r, 4000))]).then(() => s);                                // seen in his own clothes from the first frame, if the files come in time
    });
  };
  /* ---------- v10b: the player himself always gets something to walk with: neither his new nor his old file came = a simple figure made here from a few round shapes (shirt, trousers to the knee, sandals). He stands, walks and runs; core/app.js asks for it ---------- */
  P.simple = (n, o, st) => {
    let k = 'tan'; try { k = localStorage.getItem('marble.av.k') || k; } catch (e) { } const s = new T.Group(), C = { skin: { light: 0xe9bd94, tan: 0xcf9868, deep: 0xa8734a, dark: 0x80523a }[k] || 0xcf9868, shirt: 0x47739c, cloth: 0x6b4c36, hair: 0x241a16, sole: 0x4a3428 }, mt = {}, m = c => mt[c] || (mt[c] = new T.MeshStandardMaterial({ color: K.col ? K.col(C[c], 0) : C[c], roughness: .9 }));
    const grp = (id, p, x, y, z) => { const g = new T.Group(); g.name = 'sf_' + id; g.position.set(x, y, z); p.add(g); return g; }, put = (p, geo, c, x, y, z, a, b, d) => { const q = new T.Mesh(geo, m(c)); q.position.set(x, y, z); q.scale.set(a || 1, b || 1, d || 1); q.receiveShadow = true; q.frustumCulled = false; p.add(q); return q; }, cyl = (a, b, h) => new T.CylinderGeometry(a, b, h, 14), ball = r => new T.SphereGeometry(r, 18, 14);
    const root = grp('root', s, 0, 0, 0), body = grp('body', root, 0, .43, 0), head = grp('head', body, 0, .43, 0); put(body, new T.CapsuleGeometry(.098, .17, 6, 16), 'shirt', 0, .18, 0, 1, 1, .78); put(body, cyl(.099, .112, .13), 'cloth', 0, .03, 0, 1, 1, .8); put(body, cyl(.036, .04, .07), 'skin', 0, .335, 0);
    put(head, ball(.122), 'skin', 0, 0, 0, .95, 1.04, .95); const h = put(head, new T.SphereGeometry(.132, 20, 14, 0, Math.PI * 2, 0, 1.75), 'hair', 0, .006, -.008, .97, 1.03, .98); h.rotation.x = -.42; for (const x of [-.043, .043]) put(head, ball(.013), 'hair', x, -.008, .112, 1, 1.25, .5);
    const J = {}; for (const [c, q] of [['L', 1], ['R', -1]]) { const l = J['leg' + c] = grp('leg' + c, root, .054 * q, .43, 0); put(l, cyl(.056, .06, .2), 'cloth', 0, -.09, 0); put(l, cyl(.036, .028, .2), 'skin', 0, -.28, 0); put(l, ball(.04), 'sole', 0, -.408, .022, .95, .55, 1.6);
      const a = J['arm' + c] = grp('arm' + c, body, .112 * q, .268, 0); put(a, new T.CapsuleGeometry(.037, .07, 4, 10), 'shirt', 0, -.04, 0); put(a, cyl(.027, .023, .17), 'skin', 0, -.155, 0); put(a, ball(.029), 'skin', 0, -.255, 0); }
    const E = new T.Euler(), qt = (id, D, f, z) => { const t = [], v = []; for (let i = 0; i <= 12; i++) { t.push(D * i / 12); new Q().setFromEuler(E.set(f(i / 12 * Math.PI * 2), 0, z || 0)).toArray(v, i * 4); } return new T.QuaternionKeyframeTrack('sf_' + id + '.quaternion', t, v); };
    const gait = (nm, D, l, a, lean) => new T.AnimationClip(nm, D, [qt('legL', D, u => -l * Math.sin(u)), qt('legR', D, u => l * Math.sin(u)), qt('armL', D, u => a * Math.sin(u), .13), qt('armR', D, u => -a * Math.sin(u), -.13), qt('body', D, () => lean)]);
    const idle = new T.AnimationClip('Idle', 4, [qt('legL', 4, () => 0), qt('legR', 4, () => 0), qt('armL', 4, u => .03 * Math.sin(u), .13), qt('armR', 4, u => .03 * Math.sin(u), -.13), qt('body', 4, u => .012 * Math.sin(u))]);
    const H = o.h || 1.5; s.scale.setScalar(H); s.position.set(o.x || 0, o.y || 0, o.z || 0); s.rotation.y = o.ry || 0; const par = o.p || st.scene; par.add(s); Object.assign(s.userData, { name: n, h: H, simple: 1, clips: [idle, gait('Walk', .95, .52, .42, .03), gait('Run', .62, .85, .75, .12)], mx: new T.AnimationMixer(s) });
    if (par === st.scene && o.blob !== false) s.userData.blob = K.addBlob(o.x || 0, o.y || 0, o.z || 0, H * .55, st); st.mixers.push(s.userData.mx); K.play(s, 'Idle', 0); ev('simple', n); return s;
  };
  const drop0 = K.dropChar; K.dropChar = (s, st) => { const p = s && s.userData && s.userData.ppl; if (p) { if (p.fit) { p.fit.off(); if (p.g0) p.g0.dispose(); } P.live = P.live.filter(x => x !== p); } return drop0(s, st); };
  /* ---------- farm: pulling, picking and chasing birds have their own movements under the names the farm uses ---------- */
  const farm = s => { const f = G.SC && G.SC.farm, p = s.userData.ppl; return !!(f && f.st && p.st === f.st); }, alias = (s, n, once) => { const p = s && s.userData && s.userData.ppl; if (!p || !KID[p.id] || !farm(s)) return ''; return n === 'Squat_Flick' ? 'Pluck' : n === 'Wave' && !once ? 'Shoo' : ''; };
  const as = (s, n, a, f) => { const u = s.userData, p = u.ppl, c = u.clips, r = c.find(x => x.name === a); if (!r) return f(); p.al = p.al || {}; const x = p.al[n] || (p.al[n] = p.stand(r, { name: n })); u.clips = [x].concat(c.filter(y => y.name !== n)); try { return f(); } finally { u.clips = c; } };
  const play0 = K.play; K.play = (s, n, f) => { const a = alias(s, n, false); return a ? as(s, n, a, () => play0(s, n, f)) : play0(s, n, f); };
  const once0 = K.once; K.once = (s, n, b, f) => { const a = alias(s, n, true); return a ? as(s, n, a, () => once0(s, n, b, f)) : once0(s, n, b, f); };
  /* ---------- two more people in the village market, behind the two counters that nobody stood at (places approved by the lead, 23 Dec): pa at the vegetables, na at the cloth.
     Inside the collision boxes of today, not in the scene's own list: no greeting, no task, no tap, no sound. Loaded when mae and lung are there. Off: K.PPL.extra = [] ---------- */
  P.extra = [{ n: 'pa', stall: 'veg', work: ['Interact', 'Interact', 'Call'] }, { n: 'na', stall: 'cloth', work: ['Interact'] }];
  async function market(st) {
    const M = window.VMK; if (!M || !M.S || !M.lw || st._ppl) return; st._ppl = 1; await new Promise(r => setTimeout(r, 1500)); const R = K.rng(71);
    for (const e of P.extra) {
      const s = M.S.find(x => x.id === e.stall && !x.v); if (!s || !P.id(e.n)) continue; try { await L.wantUrl(L.charUrl(e.n), 2); } catch (x) { ev('extra', e.n, String(x && x.message || x)); continue; } if (!st.scene) return; const q = M.lw(s, -.18, -.504), k0 = K.st; K.st = st; const w = K.char(e.n, { x: q[0], z: q[1], ry: s.ry, anim: 'Idle', h: 2.1 }); K.st = k0; const c = await w; if (!c) continue; if (!st.scene) { K.dropChar(c, st); return; }
      const p = c.userData.ppl; if (p) p.job = { t: 2 + R() * 4, on: false, R, work: e.work };
    }
  }
  function job(p, d) { const j = p.job, s = p.s; if ((j.t -= d) > 0) return; j.on = !j.on; if (j.on) { const n = j.work[Math.floor(j.R() * j.work.length)]; j.t = p.I.len[n] * (n === 'Call' ? 1 : .7 + j.R() * .8); K.play(s, n, .35); } else { j.t = 3 + j.R() * 4; K.play(s, 'Idle', .4); } }
  P.stat = () => ({ on: P.on, dead: Object.keys(P.dead), lod: Object.assign({}, P.lod), live: P.live.filter(p => p.s.parent).map(p => ({ name: p.s.userData.name, st: p.st && p.st.name, act: p.s.userData.actName, fit: p.fit ? p.fit.key : '', missing: p.fit ? p.fit.missing : [] })) });
})();
