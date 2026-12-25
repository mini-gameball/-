/* Soft shadow edges without dots (artdir, 24 Dec 2026).
   three r187 softens a shadow with 5 looks into the shadow map on a disc that is turned by noise fixed to the SCREEN. In the shade of palms and trees everything is a soft edge, so faces, white shirts, grass and earth got a dotted pattern that swims over a walking kid.
   Here: a fixed tent filter over the smooth (hardware) comparison. High (radius 3): 9 looks, 5 x 5 texels. Middle (radius 1): 4 looks, 3 x 3 texels. No noise, no sine and cosine. Bias, shadow map, who throws and who receives a shadow: unchanged. Low has hard shadows without this filter: unchanged.
   Must be loaded before the first picture is drawn. Off: ?sfix=0 */
(function () {
  'use strict';
  var T = window.THREE, C = T && T.ShaderChunk, k = 'shadowmap_pars_fragment', H = window.hubShadow = { on: 0 }; if (!C || !C[k] || /[?&]sfix=0/.test(location.search)) return;
  var s = C[k], a = s.indexOf('vec2 texelSize = vec2( 1.0 ) / shadowMapSize;'), e = s.indexOf(') * 0.2;', a), n = s.indexOf('SHADOWMAP_TYPE_VSM', a); if (a < 0 || e < 0 || n >= 0 && e > n || s.slice(a, e).indexOf('interleavedGradientNoise') < 0) return console.warn('hub_shadow: other three.js, filter left as it is');
  function look(w, u) { return w + ' * texture( shadowMap, vec3( hB + vec2( ' + u + ' ) * hT, shadowCoord.z ) )'; }
  var X = ['x', 'y', 'z'], n9 = [], n4 = []; X.forEach(function (i) { X.forEach(function (j) { n9.push(look('hP.' + i + ' * hQ.' + j, 'hX.' + i + ', hY.' + j)); if (i !== 'z' && j !== 'z') n4.push(look('hP.' + i + ' * hQ.' + j, 'hX.' + i + ', hY.' + j)); }); });
  C[k] = s.slice(0, a) + 'vec2 hT = vec2( 1.0 ) / shadowMapSize, hB = floor( shadowCoord.xy * shadowMapSize + 0.5 ), hS = shadowCoord.xy * shadowMapSize + 0.5 - hB; hB = ( hB - 0.5 ) * hT;\n' +
    'if ( shadowRadius > 2.0 ) { vec3 hP = vec3( 4.0 - 3.0 * hS.x, 7.0, 1.0 + 3.0 * hS.x ), hQ = vec3( 4.0 - 3.0 * hS.y, 7.0, 1.0 + 3.0 * hS.y ), hX = vec3( ( 3.0 - 2.0 * hS.x ) / hP.x - 2.0, ( 3.0 + hS.x ) / 7.0, hS.x / hP.z + 2.0 ), hY = vec3( ( 3.0 - 2.0 * hS.y ) / hQ.x - 2.0, ( 3.0 + hS.y ) / 7.0, hS.y / hQ.z + 2.0 );\n shadow = ( ' + n9.join(' + ') + ' ) / 144.0; }\n' +
    'else { vec2 hP = vec2( 3.0 - 2.0 * hS.x, 1.0 + 2.0 * hS.x ), hQ = vec2( 3.0 - 2.0 * hS.y, 1.0 + 2.0 * hS.y ), hX = vec2( ( 2.0 - hS.x ) / hP.x - 1.0, hS.x / hP.y + 1.0 ), hY = vec2( ( 2.0 - hS.y ) / hQ.x - 1.0, hS.y / hQ.y + 1.0 );\n shadow = ( ' + n4.join(' + ') + ' ) / 16.0; }' + s.slice(e + 8);
  H.on = 1;
})();
