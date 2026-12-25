/* hub_light.js - the eight old model sets (houses, shops, trees, props, train ...) without their pictures. With the new town they are never drawn: only their names count when things are placed, and the walking grid reads the shape of some of them.
   So, while the new look is there: far + mini = names only · light versions of bld bld2 nat prop veh prop2 = positions and triangles, byte for byte today's (files in assets/p3/light/) · near versions of bld bld2 nat prop veh = the light ones once more, no file (the grid takes the light shape anyway) · near version of prop2 has its own shape file (it can be the first one the grid sees).
   Fallback 1: a scene has opened in the old look, or the new look is off or misses a pack -> load() gives today's full file.   Fallback 2: something wants to DRAW a model of a shape-only set -> its full file is fetched at that moment and the model appears with its picture (late()).
   Loaded after world.js and before hub_env.js. Off for a comparison: localStorage hub.light = 0. K.P3.light = { full, late, log } */
(function () {
  'use strict';
  var K = window.K, T = window.THREE, P3 = K && K.P3, NAMES = {"bld": ["field_hut", "house_isan", "house_north", "house_yai", "station"], "bld2": ["house_central", "shop_a", "shop_b", "shop_c", "stall_a", "stall_b", "theatre"], "nat": ["bamboo", "palm_coco", "palm_sugar", "raintree", "rock_a", "rock_b", "rock_c", "tree_pine", "tree_rubber"], "prop": ["banner", "basket", "basket_fruit", "bicycle", "bucket", "clothesline", "crate", "crate_fruit", "jar", "kratip", "sack"], "veh": ["boat_kolae", "boat_row", "car_a", "car_b", "loco"], "prop2": ["banana", "bench", "bush_chaba", "bush_khem", "cabbage", "coop", "fence_bamboo", "fence_post", "flag_pole", "haystack", "krae", "lamp_post", "platform", "rack_central", "rack_isan", "rack_north", "rack_south", "signal", "ticket_booth"], "far": ["far_boat", "far_grove", "far_hamlet", "island_a", "island_b", "island_c"], "mini": ["coins", "compass", "folded_cloth", "hoop", "lantern", "mini_base", "mini_doi", "mini_karst", "mini_pin", "mug", "pencil", "pincushion", "scissors", "spool_blue", "spool_gold", "spool_red", "thimble", "tickets"]}, SHAPE = { bld_lo: 1, bld2_lo: 1, nat_lo: 1, prop_lo: 1, veh_lo: 1, prop2_lo: 1, prop2_hi: 1 }; if (!P3 || !P3.load) return;
  var L = P3.light = { on: 1, late: 0, full: 0, log: [] }, load0 = P3.load, has0 = P3.has, put0 = P3.put, inst0 = P3.inst, C = {}; try { if (localStorage.getItem('hub.light') === '0') L.on = 0; } catch (e) { }
  function note(s) { if (L.log.length < 100) L.log.push(s); }
  /* is the new look sure to draw everything? H = hubEnv of hub_env.js; asked at every load: its scenes wait for their files first and count a scene that has to open old in H.late */
  function ok(set) { var H = window.hubEnv; return !!(L.on && NAMES[set] && H && H.on && !H.dead && !H.off && !H.late && H.scenes && H.scenes.length && !(H.miss || []).some(function (k) { return /^glb/.test(k); })); }
  function pack(set, lod, models) { return { set: set, lod: lod, key: set + '_' + lod, models: models, map: null, light: 1 }; }
  function names(set) { var m = {}; NAMES[set].forEach(function (n) { m[n] = [{ geo: dot(), glow: false, sway: false }]; }); return m; }
  var DOT = null; function dot() { if (!DOT) { DOT = new T.BufferGeometry(); DOT.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3)); DOT.computeBoundingBox(); DOT.computeBoundingSphere(); } return DOT; }
  /* v10b: neither the light nor the full file came (missing or hanging): the names alone. The scene opens: the new look draws its own houses and trees, in the old look these things are missing. The next scene asks again */
  function bare(set, lod, e) { note('bare ' + set + '_' + lod); console.warn('hub_light: only names of', set, lod, e && e.message || e); return pack(set, lod, names(set)); }
  function full(set, lod, pri) { L.full++; note('full ' + set + '_' + lod); return load0.call(P3, set, lod, pri); }
  function get(set, lod, pri) {
    var k = set + '_' + lod; if (C[k]) return C[k]; var p;
    if (SHAPE[k]) p = load0.call(P3, 'light/' + set, lod, pri).then(function (P) { NAMES[set].forEach(function (n) { if (!P.models[n]) throw new Error('light ' + k + ' without ' + n); }); return pack(set, lod, P.models); });
    else if (NAMES[set] && !SHAPE[set + '_lo']) p = Promise.resolve(pack(set, lod, names(set)));
    else p = get(set, 'lo', pri).then(function (P) { return P.light ? pack(set, lod, Object.assign({}, P.models)) : full(set, lod, pri); });   /* own list: hub_env adds solids to a pack */
    C[k] = p.catch(function (e) { C[k] = null; note('light ' + k + ': ' + (e && e.message || e)); if (e && e.hang) throw e; return full(set, lod, pri); }).catch(function (e) { if (lod === 'hi') throw e; C[k] = null; return bare(set, lod, e); }); return C[k];
  }
  P3.load = function (set, lod, pri) {
    if (!ok(set)) return NAMES[set] && lod !== 'hi' ? load0.apply(P3, arguments).catch(function (e) { return bare(set, lod, e); }) : load0.apply(P3, arguments); var p = get(set, lod, pri);
    return lod === 'hi' && K.Q && K.Q.swapGate ? p.then(function (P) { return P.light ? K.Q.swapGate().then(function () { return P; }) : P; }) : p;   /* the change from light to near is still done while nobody looks closely, as quality.js does it */
  };
  var zoo0 = P3.zoo; if (zoo0) P3.zoo = function (lod) { return zoo0.apply(P3, arguments).catch(function (e) { if (lod === 'hi') throw e; console.warn('hub_light: no old animals', e && e.message || e); return { key: 'anim_' + lod, lod: lod, roots: {}, clips: [], mat: null }; }); };   /* v10b: a scene opens without them */
  P3.has = function (set, lod) { return ok(set) || has0.call(P3, set, lod); };   /* quality.js fetches the full file by itself when the answer is no */
  /* a model of a shape-only set has to be drawn after all */
  function late(par, P, n, fn) { L.late++; note('late ' + P.key + ' ' + n); full(P.set, P.lod, 0).then(function (F) { if (par.parent || par.isScene) fn(F); if (K.r) K.r.shadowMap.needsUpdate = true; }).catch(function (e) { console.warn('hub_light:', n, e && e.message || e); }); }
  P3.put = function (par, P, name, x, y, z, ry, s, o) {
    if (!P || !P.light) return put0.apply(P3, arguments); if (!P.models[name]) { console.warn('p3: no model', name); return null; }
    var g = new T.Group(), q = Object.assign({}, o, { night: o && o.night != null ? o.night : K.night }); g.name = 'p3:' + name; g.position.set(x, y, z); g.rotation.y = ry || 0; if (s != null && s !== 1) g.scale.setScalar(s); par.add(g); late(g, P, name, function (F) { put0.call(P3, g, F, name, 0, 0, 0, 0, 1, q); }); return g;
  };
  P3.inst = function (par, P, name, list, o) {
    if (!P || !P.light) return inst0.apply(P3, arguments); if (!P.models[name] || !list || !list.length) return null;
    var q = Object.assign({}, o, { night: o && o.night != null ? o.night : K.night }), l = list.slice(); late(par, P, name, function (F) { inst0.call(P3, par, F, name, l, q); }); return [];
  };
})();
