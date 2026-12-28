"use strict";
/* Cartoon pass for both sets, extra Scene 02 dressing, Scene 02 shot list */
(function () {
  var made = new Map();
  var ink = new THREE.MeshBasicMaterial({ color: 0x3a1f12, side: THREE.BackSide });
  ink.onBeforeCompile = function (s) {
    s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position + normalize(normal) * 0.014;");
  };
  function toon(m) {
    if (!made.has(m)) {
      var t = new THREE.MeshToonMaterial({ color: m.color.clone().offsetHSL(0, 0.09, 0.025), map: m.map, gradientMap: Style.grad,
        side: m.side, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, vertexColors: m.vertexColors,
        emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity, depthWrite: m.depthWrite });
      made.set(m, t);
    }
    return made.get(m);
  }
  function cartoon(scene) {
    var list = [];
    scene.traverse(function (o) { if (o.isMesh && !Array.isArray(o.material) && o.material.isMeshStandardMaterial) list.push(o); });
    list.forEach(function (o) {
      o.material = toon(o.material);
      o.geometry.computeBoundingSphere();
      var r = o.geometry.boundingSphere.radius, type = o.geometry.type;
      if (!o.isInstancedMesh && o.castShadow && !o.material.transparent && o.material.side !== THREE.DoubleSide &&
          r > 0.09 && r < 3 && !/Plane|Circle|Box|Lathe/.test(type)) o.add(new THREE.Mesh(o.geometry, ink));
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
  PropPolish.apply(Scene02.scene, Scene02.cast);
  PropPolish.apply(Scene01.scene, Scene01.cast);
  cartoon(Scene02.scene);
  cartoon(Scene01.scene);

  /* [start, subject, angle, frame height, end height] or [start, "fixed", position, look-at] */
  var SHOTS = [
    [0], [8, "fixed", [6.2, 4.3, 4.6], [1.6, 1.0, -3.4]],
    [12, "rafik", -0.45, 1.7, 1.45], [17.5, "kader", 0.8, 1.8, 1.55],
    [20, "road"], [28, "kader", 1.15, 2.3, 2.0], [30.5, "rahim", 3.05, 1.6, 1.45],
    [33, "fixed", [5.7, 2.1, -2.3], [1.5, 1.2, -2.6]], [36.5, "rahim", 3.0, 1.55, 1.35],
    [40, "kader", 1.15, 1.6, 1.4], [44.5, "rahim", 3.0, 1.5, 1.15],
    [50, "kader", 1.15, 1.6, 1.4], [54, "fixed", [5.2, 2.3, -2.3], [1.6, 1.15, -2.7]],
    [56, "rafik", -1.2, 1.5, 1.3], [59.5, "rahim", 2.45, 1.25, 0.9],
    [63.5, "leave"]
  ];
  var cam = Scene02.camera, cast = Scene02.cast, head = new THREE.Vector3(), update = Scene02.update;
  function headOf(c) {
    c.group.updateMatrixWorld(true); c.headInner.getWorldPosition(head);
    head.y += 0.12 * c.group.scale.y;
  }
  Scene02.update = function (t, amb) {
    update(t, amb);
    var i = 0;
    while (i < SHOTS.length - 1 && t >= SHOTS[i + 1][0]) i++;
    var s = SHOTS[i], u = Utils.seg(t, s[0], (SHOTS[i + 1] || [70])[0]);
    if (!s[1]) return; // opening pan stays
    if (s[1] === "fixed") {
      cam.position.fromArray(s[2]);
      cam.position.lerp(head.fromArray(s[3]), u * 0.08);
      cam.lookAt(head.fromArray(s[3]));
    } else if (s[1] === "road") {
      headOf(cast.rahim);
      cam.position.set(head.x - 3.4, 2.3, head.z - 1.0 + u * 0.3);
      cam.lookAt(head.x, head.y - 0.45, head.z);
    } else if (s[1] === "leave") { // high angle from the gate as he walks away
      headOf(cast.rahim);
      cam.position.set(0.4, 3.5, 0.3);
      cam.lookAt(head.x, head.y - 0.4, head.z);
    } else {
      headOf(cast[s[1]]);
      var h = Utils.lerp(s[3], s[4], u), d = h / (2 * Math.tan(cam.fov * Math.PI / 360));
      cam.position.set(head.x + Math.sin(s[2]) * d, head.y + 0.1 * d, head.z + Math.cos(s[2]) * d);
      cam.lookAt(head.x, head.y - h * 0.11, head.z);
    }
  };
})();
