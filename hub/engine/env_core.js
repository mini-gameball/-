/* env_core.js - shared by marble game (three r128) and hub (three r187). Reads the kit glb, makes the two materials
   (kit = opaque atlas, leaf = alpha-tested foliage) with wind + light through leaves. No global state except window.IsanEnv.
   Nothing in here may call Math.random (lockstep): wrap builds in E.quiet(fn). */
(function () {
  'use strict';
  var T, OLD, PI_ = 1;
  var WIND = 'uniform float uTime; uniform vec4 uWind; uniform float uAmp; attribute vec4 aC; varying vec4 vC;\n' +
    'float ieGust(vec2 p){ vec2 d=uWind.xy; float a=dot(p,d)*0.21-uTime*0.85; float b=dot(p,vec2(-d.y,d.x))*0.33+uTime*0.21; return 0.5+0.5*sin(a+1.6*sin(b)); }\n' +
    'vec3 ieWind(vec3 p,float w){ float g=ieGust(p.xz); float ph=dot(p,vec3(1.7,2.3,1.9)); float s=uWind.z*(0.25+0.75*g*g);\n' +
    '  float f=sin(uTime*2.3+ph)*0.6+sin(uTime*4.1+ph*1.7)*0.4; vec3 o=vec3(uWind.x,0.0,uWind.y)*s*(1.0+0.35*f)+vec3(-uWind.y,0.0,uWind.x)*s*0.35*f; o.y=-0.25*s*s+0.22*s*f; return o*(w*w*uAmp); }\n';
  var MOVE = '\n vC=vec4(aC.rgb*1.6,aC.a);\n #ifdef USE_INSTANCING\n vec4 ieP=modelMatrix*instanceMatrix*vec4(transformed,1.0); mat3 ieM=mat3(instanceMatrix); transformed+=(transpose(ieM)*ieWind(ieP.xyz,aC.a))/dot(ieM[0],ieM[0]);\n' +
    '' +
    ' #else\n vec4 ieP=modelMatrix*vec4(transformed,1.0); transformed+=ieWind(ieP.xyz,aC.a);\n #endif\n vAU=uv;';
  var E = {
    init: function (THREE) { T = THREE; OLD = parseInt(T.REVISION, 10) < 152; PI_ = OLD ? 1 : Math.PI; return E; },
    /* game code must not see one single extra Math.random() draw (three.js makes object ids with it) */
    quiet: function (fn) { var M = Math.random, s = 12345; Math.random = function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; try { return fn(); } finally { Math.random = M; } },
    rng: function (s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
    U: { uTime: { value: 0 }, uWind: { value: null }, uSunW: { value: null }, uSunC: { value: null }, uNear: { value: 1.5 } }   /* uNear = 1.5 m in scene units */,
    /* gzip'd glb (.gz) or plain; old browsers without DecompressionStream take the plain file */
    fetchGlb: function (u) { var gz = typeof DecompressionStream === 'function'; return fetch(u + (gz ? '.gz' : '')).then(function (r) { if (!r.ok) throw new Error('glb ' + r.status); return gz ? new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : r.arrayBuffer(); }); },
    /* small glb reader for mesh.py files -> {name:{geo,leaf}} ; positions become plain floats in scene space */
    glb: function (buf) {
      var jl = new DataView(buf).getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))), b0 = 28 + jl, out = {};
      J.nodes.forEach(function (n) {
        var p = J.meshes[n.mesh].primitives[0], at = p.attributes, A = J.accessors, N = A[at.POSITION].count, of = function (i) { return b0 + J.bufferViews[A[i].bufferView].byteOffset; }, ix = A[p.indices], iv = J.bufferViews[ix.bufferView], io = b0 + iv.byteOffset;
        var q = new Int16Array(buf, of(at.POSITION), N * 4), P = new Float32Array(N * 3), Q = new Int8Array(buf, of(at.NORMAL), N * 4), W = new Uint16Array(buf, of(at.TEXCOORD_0), N * 2), C = new Uint8Array(buf, of(at.COLOR_0), N * 4), s = n.scale[0] / 32767, t = n.translation;
        for (var i = 0; i < N; i++) for (var k = 0; k < 3; k++) P[i * 3 + k] = q[i * 4 + k] * s + t[k];
        var g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 4, true)); g.setAttribute('uv', new T.BufferAttribute(W, 2, true)); g.setAttribute('aC', new T.BufferAttribute(C, 4, true));
        g.setIndex(new T.BufferAttribute(new Uint16Array(buf, io, ix.count), 1)); g._keep = true; g.computeBoundingSphere(); g.computeBoundingBox(); out[n.name] = { geo: g, leaf: p.material === 1 };
      }); return out;
    },
    tex: function (img, srgb, rep, aniso) { var t = new T.Texture(img); t._keep = true; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = aniso || 1; if (srgb) { if (OLD) t.encoding = T.sRGBEncoding; else t.colorSpace = T.SRGBColorSpace; } t.needsUpdate = true; return t; },
    col: function (h) { var c = new T.Color(h); return OLD ? c.convertSRGBToLinear() : c; },
    /* fog colour that looks like the horizon on screen (see STYLE 4) */
    fogCol: function (hex, exposure) {
      if (!OLD) return new T.Color(hex);
      var c = new T.Color(hex).convertSRGBToLinear(), k = exposure / 0.6, r = c.r * k, g = c.g * k, b = c.b * k, A = [0.59719 * r + 0.35458 * g + 0.04823 * b, 0.076 * r + 0.90834 * g + 0.01566 * b, 0.0284 * r + 0.13383 * g + 0.83777 * b].map(function (v) { return (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081); });
      return new T.Color(Math.max(0, 1.60475 * A[0] - 0.53108 * A[1] - 0.07367 * A[2]), Math.max(0, -0.10208 * A[0] + 1.10813 * A[1] - 0.00605 * A[2]), Math.max(0, -0.00327 * A[0] - 0.07276 * A[1] + 1.07602 * A[2])).convertLinearToSRGB();
    },
    /* o: {map, normalMap, rough, amp, env, trans, clay:[u0,v0,u1,v1] = glazed region, zinc:[..], wood:{value:[20 floats]} = age of repaired wood, index in attribute aW} */
    kit: function (o) {
      var m = new T.MeshStandardMaterial({ map: o.map, normalMap: o.normalMap || null, roughness: o.rough || 0.86, metalness: 0, envMapIntensity: o.env === undefined ? 1 : o.env }), amp = { value: o.amp || 0 }; if (o.normalMap) m.normalScale.set(0.9, 0.9);
      m.userData.lin = true; var wood = o.wood, clay = o.clay && new T.Vector4(o.clay[0], o.clay[1], o.clay[2], o.clay[3]), zinc = o.zinc && new T.Vector4(o.zinc[0], o.zinc[1], o.zinc[2], o.zinc[3]);
      m.onBeforeCompile = function (s) {   /* kit */
        s.uniforms.uTime = E.U.uTime; s.uniforms.uWind = E.U.uWind; s.uniforms.uAmp = amp;
        s.vertexShader = WIND + 'varying vec2 vAU;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + MOVE);
        s.fragmentShader = 'varying vec4 vC;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=vC.rgb;');
        if (clay) { s.uniforms.uClay = { value: clay }; s.uniforms.uZinc = { value: zinc }; s.fragmentShader = 'varying vec2 vAU; uniform vec4 uClay; uniform vec4 uZinc;\n' + s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n { vec2 q=step(uClay.xy,vAU)*step(vAU,uClay.zw); vec2 z=step(uZinc.xy,vAU)*step(vAU,uZinc.zw); roughnessFactor=mix(mix(roughnessFactor,0.46,q.x*q.y),0.58,z.x*z.y); }'); }
        if (wood) { s.uniforms.uWood = wood; s.vertexShader = 'attribute float aW; uniform float uWood[20]; varying float vWd; varying vec3 vWp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n { int wi=int(aW+0.5); vWd=wi>0?uWood[wi]:-1.0; vWp=(modelMatrix*vec4(position,1.0)).xyz; }');
          s.fragmentShader = 'varying float vWd; varying vec3 vWp;\n float ieH(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float ieN(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(ieH(i),ieH(i+vec2(1.0,0.0)),f.x),mix(ieH(i+vec2(0.0,1.0)),ieH(i+vec2(1.0,1.0)),f.x),f.y); }\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if(vWd>=0.0){ float wv=vAU.y*2.0-1.0; float wm=max(step(0.625,wv),max(step(0.75,vAU.x)*step(0.125,wv)*step(wv,0.1875),step(vAU.x,0.25)*step(0.125,wv)*step(wv,0.375))); vec3 c=diffuseColor.rgb; float L=dot(c,vec3(0.3,0.55,0.15)); float od=smoothstep(0.3,1.0,vWd)*wm, nw=(1.0-smoothstep(0.0,0.6,vWd))*wm;\n' +
            ' vec2 np=vWp.xz*2.3+vWp.y*vec2(1.9,2.7); float n=ieN(np)*0.65+ieN(np*3.1)*0.35; vec3 o=mix(c,vec3(L)*vec3(1.02,1.0,0.94),0.6)*(0.62+0.24*n); o=mix(o,vec3(0.055,0.085,0.028),smoothstep(0.46,0.72,n)*(1.0-smoothstep(0.1,1.5,vWp.y))*0.75); diffuseColor.rgb=mix(mix(c,o,od),mix(vec3(L),c,1.18)*vec3(1.26,1.12,0.92),nw); }'); }
      }; if (clay || wood) m.customProgramCacheKey = function () { return 'ek' + (clay ? 'c' : '') + (wood ? 'w' : ''); }; return m;
    },
    /* like kit, but the texture is laid over the world from above (ridges, banks). r128 only */
    earth: function (o) {
      var m = E.kit(o), f = m.onBeforeCompile; m.onBeforeCompile = function (s) {   /* earth */ f(s); s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vUv=(modelMatrix*vec4(position,1.0)).xz*vec2(0.238,-0.238);'); }; return m;
    },
    leaf: function (o) {
      var m = new T.MeshStandardMaterial({ map: o.map, roughness: o.rough || 0.72, metalness: 0, alphaTest: 0.5, side: T.DoubleSide, envMapIntensity: o.env === undefined ? 1 : o.env }), amp = { value: o.amp || 0 }, tr = { value: o.trans === undefined ? 0.5 : o.trans };
      m.userData.lin = true; m.alphaToCoverage = !!o.a2c; m.color.setRGB(0.47, 0.64, 0.29); var straw = o.straw && new T.Vector4(o.straw[0], o.straw[1], o.straw[2], o.straw[3]); if (o.dim) m.color.multiplyScalar(o.dim); if (o.a2c && !OLD) { m.blending = T.CustomBlending; m.blendSrc = T.OneFactor; m.blendDst = T.ZeroFactor; m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneFactor; }   /* hub canvas has alpha: coverage must not end up in it */
      m.onBeforeCompile = function (s) {   /* leaf */
        s.uniforms.uTime = E.U.uTime; s.uniforms.uWind = E.U.uWind; s.uniforms.uAmp = amp; s.uniforms.uTr = tr; s.uniforms.uNear = E.U.uNear; s.uniforms.uSunW = E.U.uSunW; s.uniforms.uSunC = E.U.uSunC;
        s.vertexShader = WIND + 'varying vec2 vAU;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + MOVE);
        s.fragmentShader = 'varying vec4 vC; varying vec2 vAU; uniform float uTr; uniform float uNear; uniform vec3 uSunW; uniform vec3 uSunC;\n' + s.fragmentShader
          .replace('#include <map_fragment>', '#include <map_fragment>\n { vec2 dx=dFdx(vAU*1024.0), dy=dFdy(vAU*1024.0); float ml=max(0.0,0.5*log2(max(dot(dx,dx),dot(dy,dy)))); diffuseColor.a*=(1.0+ml*0.28)*smoothstep(uNear*0.62,uNear,length(vViewPosition)); }')   /* leaves dissolve before they touch the lens */
          .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb*=vC.rgb;')
          .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal=normalize(vNormal);')
          .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n { float bl=max(0.0,dot(-normalize(vViewPosition),normalize((viewMatrix*vec4(uSunW,0.0)).xyz))); float wr=0.5-0.5*dot(normal,normalize((viewMatrix*vec4(uSunW,0.0)).xyz)); reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.05,1.12,0.5)*uSunC*(uTr*(0.30*wr+0.9*pow(bl,3.0)))*vC.rgb; }');
        if (straw) { s.uniforms.uStraw = { value: straw }; s.fragmentShader = 'uniform vec4 uStraw;\n' + s.fragmentShader.replace('(uTr*(0.30*wr', '(uTr*(1.0-0.72*step(uStraw.x,vAU.x)*step(uStraw.y,vAU.y)*step(vAU.x,uStraw.z)*step(vAU.y,uStraw.w))*(0.30*wr'); }
      }; if (straw) m.customProgramCacheKey = function () { return 'els'; }; return m;
    },
    /* r128 has no alpha test in its automatic shadow material */
    leafDepth: function (o) {
      if (!OLD) return undefined; var m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: o.map, alphaTest: 0.42 }), amp = { value: o.amp || 0 }; m.userData.lin = true;
      m.onBeforeCompile = function (s) {   /* leaf depth */ s.uniforms.uTime = E.U.uTime; s.uniforms.uWind = E.U.uWind; s.uniforms.uAmp = amp; s.vertexShader = WIND + 'varying vec2 vAU;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + MOVE); }; return m;
    }
  };
  window.IsanEnv = E;
})();
