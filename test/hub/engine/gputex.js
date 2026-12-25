/* gputex.js - one helper for all layers: pictures that stay packed in the memory of the graphics chip (0.33 instead of 5.33 MB for 1024 x 1024, ASTC). three.js r128 and r187, plain script, own work, no wasm, no worker.
   Files come from gputex/build.py. A phone without ASTC, data saver, a slow line, a missing or broken file, a file that takes too long: today's JPEG/WebP, so a layer never gets less than today and never waits for the packed file.

   GpuTex.init({ three: THREE, renderer: r })      only where window.game.renderer (marble page) or window.K.r (hub) is not the renderer
   GpuTex.load({ astc: 'a.gtx', image: 'a.webp', srgb: 1, flipY: 1, repeat: 0, aniso: 4, wait: 4000 }) -> Promise of a texture. astc and image are addresses as for fetch; wait = ms after which today's picture is asked for as well (the first one to arrive is used)
   GpuTex.hurry()     somebody is about to play: every packed file still on its way gets today's picture beside it now
   GpuTex.fill([tex, ...], { astc, image, flipY, wait }) -> Promise: the same into textures that exist already
   GpuTex.upgrade(tex, 'a.gtx') -> Promise of true/false: a texture that shows today's picture (from a model file) becomes packed in place; GpuTex.ask('a.gtx') starts that download early
   tex.pixels()       -> Promise of the picture itself; also puts it into tex.image, for layers that paint on it with drawImage(tex.image). A packed texture has only its size in tex.image before
   GpuTex.bytes(tex)  -> bytes on the chip.   The caller owns the texture: tex.dispose() when it is no longer needed.
   After a lost graphics context three.js sends the pictures again by itself: the packed bytes stay in tex.mipmaps.
   For tests: localStorage gputex = 0 (off) or 1 (also on a slow line) */
(function (W) {
  'use strict';
  var T, R, OLD, can = { astc: false }, open = [], FM = { 1: [4, 16, 37808], 2: [5, 16, 37810], 3: [6, 16, 37812], 4: [8, 16, 37815], 7: [10, 16, 37819], 8: [12, 16, 37821] };   /* block edge, bytes, number of the format in WebGL and three.js */
  var S = { astc: 0, plain: 0, late: 0, fails: [] };
  function opt() { try { return localStorage.getItem('gputex') || ''; } catch (e) { return ''; } }
  function init(o) { T = o.three; R = o.renderer; OLD = parseInt(T.REVISION, 10) < 152; try { can.astc = opt() !== '0' && !!(R.extensions && R.extensions.has ? R.extensions.has('WEBGL_compressed_texture_astc') : R.getContext().getExtension('WEBGL_compressed_texture_astc')); } catch (e) { can.astc = false; } return can; }
  /* data saver, 2G/3G, or this page's own files came slower than 250 KB a second: today's smaller files */
  function fast() {
    if (opt() === '1') return true; var c = navigator.connection || {}, v; if (c.saveData || c.effectiveType && c.effectiveType !== '4g' || c.downlink && c.downlink < 2) return false;
    try { v = performance.getEntriesByType('resource').filter(function (e) { return e.transferSize > 0 && e.encodedBodySize > 40000 && e.responseEnd > e.responseStart; }).map(function (e) { return e.encodedBodySize / (e.responseEnd - e.responseStart); }).sort(function (a, b) { return a - b; }); } catch (e) { v = []; }
    return v.length < 2 || v[Math.floor(v.length * 0.75)] > 250;   /* bytes per ms = KB per s; files that share the line look slower than it is, so take the better ones */
  }
  /* the file -> { f, w, h, flip, mips } ; throws when anything does not fit, so a broken file never reaches the chip */
  function parse(buf) {
    var d = new DataView(buf), f, n, w, h, p = 16, m = [], i, x, y, z; if (buf.byteLength < 32 || d.getUint32(0, true) !== 0x31585447) throw new Error('gtx head'); f = d.getUint8(4); n = d.getUint8(5); w = x = d.getUint16(6, true); h = y = d.getUint16(8, true); if (!FM[f] || !w || !h || n !== Math.floor(Math.log2(Math.max(w, h))) + 1) throw new Error('gtx form');
    for (i = 0; i < n; i++) { z = Math.ceil(x / FM[f][0]) * Math.ceil(y / FM[f][0]) * FM[f][1]; if (p + z > buf.byteLength) throw new Error('gtx short'); m.push({ data: new Uint8Array(buf, p, z), width: x, height: y }); p += z; x = Math.max(1, x >> 1); y = Math.max(1, y >> 1); }
    if (p !== buf.byteLength) throw new Error('gtx long'); return { f: f, w: w, h: h, flip: d.getUint16(10, true) & 1, mips: m };
  }
  function dress(t, o) { if (o.repeat) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = o.aniso || 1; if (o.srgb) { if (OLD) t.encoding = T.sRGBEncoding; else t.colorSpace = T.SRGBColorSpace; } t.needsUpdate = true; return t; }
  function image(u) { if (W.G && W.G.L && W.G.L.img) return W.G.L.img(u);   /* hub: with the watch over the line (core/loader.js): a picture that hangs does not keep a line */
    return new Promise(function (ok, no) { var i = new Image(); i.decoding = 'async'; i.onload = function () { i.decode ? i.decode().then(function () { ok(i); }, function () { ok(i); }) : ok(i); }; i.onerror = function () { no(new Error('img ' + u)); }; i.src = u; }); }
  /* the marble game must not see one extra random number (three.js makes names of objects with them) */
  var seed = 987654321; function quiet(f) { var M = Math.random; Math.random = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; try { return f(); } finally { Math.random = M; } }
  function packed(q, o) {
    var p = null, t = quiet(function () { return new T.CompressedTexture(q.mips, q.w, q.h, FM[q.f][2], T.UnsignedByteType); }); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.flipY = false; t.generateMipmaps = false;
    t.pixels = function () { return p || (p = image(o.image).then(function (im) { t.image = im; return im; }, function (e) { p = null; throw e; })); }; return dress(t, o);
  }
  /* turn a texture that is already in use into a packed one: every material keeps its reference, the old picture leaves the chip, tex.image stays for layers that paint on it */
  function turn(t, q) { t.dispose(); t.isCompressedTexture = true; t.mipmaps = q.mips; t.format = FM[q.f][2]; t.type = T.UnsignedByteType; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = false; t.flipY = false; if (!t.image) t.image = { width: q.w, height: q.h }; t.needsUpdate = true; }
  function plain(im, o) { var t = quiet(function () { return new T.Texture(im); }); t.flipY = !!o.flipY; t.pixels = function () { return Promise.resolve(im); }; return dress(t, o); }
  function bytes(t) { var n = 0, i = t && t.image; if (t && t.isCompressedTexture) t.mipmaps.forEach(function (m) { n += m.data.length; }); else if (i) n = i.width * i.height * 4 * (t.generateMipmaps ? 4 / 3 : 1); return n; }
  function file(u, ab) { var gz = typeof DecompressionStream === 'function'; return fetch(u + (gz ? '.gz' : ''), ab ? { signal: ab.signal } : {}).then(function (r) { if (!r.ok) throw new Error('gtx ' + r.status); return gz ? new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : r.arrayBuffer(); }); }
  /* marble page and hub need no init. Somebody asks before the page has its renderer (the hub's scenery does, at the very start): ask a small chip context of our own, else that first set would come as today's pictures for good */
  function ready() {
    if (T) return; var r = W.game && W.game.renderer || W.K && W.K.r, c, l; if (!W.THREE) return; if (r) return void init({ three: W.THREE, renderer: r });
    try { c = document.createElement('canvas'); c = c.getContext('webgl2') || c.getContext('webgl'); if (!c) return; T = W.THREE; OLD = parseInt(T.REVISION, 10) < 152; can.astc = opt() !== '0' && !!c.getExtension('WEBGL_compressed_texture_astc'); l = c.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } catch (e) { can.astc = false; }
  }
  /* -> { q: packed data } or { im: today's picture } */
  function get(o) {
    ready(); var ups = function (b) { var q = parse(b); if (!!q.flip !== !!o.flipY) throw new Error('gtx upside down'); return q; };
    if (!o.astc || !can.astc || !fast()) return image(o.image).then(function (im) { S.plain++; return { im: im }; });
    return new Promise(function (ok, no) {
      var over = 0, second = 0, dead = 0, ab = typeof AbortController === 'function' ? new AbortController() : null, tm = 0;
      function shut() { over = 1; clearTimeout(tm); open.splice(open.indexOf(go), 1); }
      function lost(e) { if (++dead === 2) { shut(); no(e); } }
      function go() { if (second || over) return; second = 1; image(o.image).then(function (im) { if (over) return; S.plain++; if (dead < 1) S.late++; shut(); ok({ im: im }); if (ab) ab.abort(); }, lost); }
      open.push(go); tm = setTimeout(go, o.wait === undefined ? 4000 : o.wait);
      file(o.astc, ab).then(function (b) { if (over) return; var q = ups(b); S.astc++; shut(); ok({ q: q }); }).catch(function (e) { if (over) return; note(o.astc, e); lost(e); go(); });
    });
  }
  function note(u, e) { if (S.fails.length < 20) S.fails.push(u + ': ' + (e && e.message || e)); }
  function load(o) { return get(o).then(function (r) { return r.q ? packed(r.q, o) : plain(r.im, o); }); }
  /* the same for textures that exist already (placeholders); colour space, wrapping and so on stay as they are. -> true when packed */
  function fill(list, o) { return get(o).then(function (r) { list.forEach(function (t) { if (r.q) turn(t, r.q); else { t.dispose(); t.image = r.im; t.needsUpdate = true; } }); return !!r.q; }); }
  /* a texture that already shows today's picture (it came inside a model file): packed as soon as the file is there, nobody waits, any failure leaves it as it is. ask(u) starts the download early */
  var DAT = {}; function ask(u) { ready(); if (!can.astc || !fast()) return Promise.reject(new Error('today')); return DAT[u] || (DAT[u] = file(u).then(parse).catch(function (e) { note(u, e); DAT[u] = 0; throw e; })); }
  function upgrade(t, u) { if (!t || t.isCompressedTexture) return Promise.resolve(false); return ask(u).then(function (q) { if (t.isCompressedTexture || !!q.flip !== !!t.flipY) return false; turn(t, q); S.astc++; return true; }, function () { return false; }); }
  function hurry() { open.slice().forEach(function (f) { f(); }); }
  W.GpuTex = { init: init, load: load, fill: fill, ask: function (u) { ask(u).catch(function () { }); }, upgrade: upgrade, hurry: hurry, fast: fast, bytes: bytes, can: can, stats: S };
})(window);
