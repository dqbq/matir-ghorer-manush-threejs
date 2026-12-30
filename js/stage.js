"use strict";
/* Cartoon pass for both sets, extra Scene 02 dressing, Scene 02 shot list */
(function () {
  var made = new Map(), inkCache = {};
  function inkFor(r) { // prop outline width follows size: houses bold, pots fine
    var w = Math.max(0.006, Math.min(0.024, r * 0.028));
    var key = Math.round(w * 1000);
    if (!inkCache[key]) {
      var m = new THREE.MeshBasicMaterial({ color: 0x3a1f12, side: THREE.BackSide });
      m.onBeforeCompile = function (s) {
        s.vertexShader = s.vertexShader.replace("#include <begin_vertex>",
          "vec3 transformed = position + normalize(normal) * " + (key / 1000).toFixed(3) + ";");
      };
      inkCache[key] = m;
    }
    return inkCache[key];
  }
  function toon(m) {
    if (!made.has(m)) {
      var t = new THREE.MeshToonMaterial({ color: m.color.clone().offsetHSL(0, 0.09, 0.025), map: m.map, gradientMap: Style.grad,
        side: m.side, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, vertexColors: m.vertexColors,
        emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity, depthWrite: m.depthWrite });
      made.set(m, t);
    }
    return made.get(m);
  }
  window.cartoon = cartoon;
  function cartoon(scene) {
    var list = [];
    scene.traverse(function (o) { if (o.isMesh && !Array.isArray(o.material) && o.material.isMeshStandardMaterial) list.push(o); });
    list.forEach(function (o) {
      o.material = toon(o.material);
      o.geometry.computeBoundingSphere();
      var r = o.geometry.boundingSphere.radius, type = o.geometry.type;
      if (!o.isInstancedMesh && o.castShadow && !o.material.transparent && o.material.side !== THREE.DoubleSide &&
          r > 0.09 && r < 3 && !/Plane|Circle|Box|Lathe/.test(type)) o.add(new THREE.Mesh(o.geometry, inkFor(r)));
    });
  }

  /* bushes and flowers around the Scene 02 yard */
  var scene = Scene02.scene, bushGeo = new THREE.SphereGeometry(0.34, 14, 10), petal = new THREE.SphereGeometry(0.06, 8, 6);
  function put(geo, color, x, y, z, sx, sy) {
    var m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: color, roughness: 0.9 }));
    m.position.set(x, y, z); m.scale.set(sx, sy, sx); m.castShadow = true; scene.add(m);
  }
  [[-0.9, -1.25], [-2.0, -1.2], [4.7, -1.2], [5.9, -1.2], [-3.6, -5.2], [6.6, -3.6], [-4.4, -2.0], [7.4, 1.6], [0.2, 2.6]].forEach(function (p, i) {
    [[0, 0, 1], [0.3, 0.05, 0.75], [-0.28, 0.08, 0.7]].forEach(function (d) { put(bushGeo, i % 2 ? 0x4f8a34 : 0x6da53c, p[0] + d[0], 0.2 * d[2], p[1] + d[1], d[2], d[2] * 0.85); });
    for (var f = 0; f < 5; f++) put(petal, [0xff5a6e, 0xffd23f, 0xffffff][(i + f) % 3], p[0] - 0.3 + f * 0.15, 0.34 + (f % 2) * 0.1, p[1] + 0.27, 1, 1);
  });
  PropPolish.apply(Scene03.scene, Scene03.cast);
  PropPolish.apply(Scene02.scene, Scene02.cast);
  PropPolish.apply(Scene01.scene, Scene01.cast);
  cartoon(Scene03.scene);
  cartoon(Scene02.scene);
  cartoon(Scene01.scene);
})();
